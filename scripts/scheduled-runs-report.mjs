#!/usr/bin/env node
/**
 * THE LAST NIGHT'S SCHEDULED JOBS, IN A TABLE. Reads only.
 *
 *   node scripts/scheduled-runs-report.mjs --project <project-id> --district <id> [--district <id> ...]
 *
 * One line a job: how many times it ran against what its schedule gives, what
 * it counted, and MISSING, FAILED or TOO FEW by name. It needs
 * recordScheduledRuns on (functions/lib/scheduledRunRecord.js): while it is
 * off no job leaves a record and every one reads MISSING. Exit 0 when every
 * job is OK, 1 otherwise, 2 for a mistake in the command.
 */
import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { openDatabase } from './lib/districtDataCli.mjs';
import { PLATFORM_JOBS, SCHEDULED_JOBS, WEEK_HOURS, scheduledRunRows, scheduledRunText } from './lib/scheduledRunReport.mjs';

const args = process.argv.slice(2);
const valuesOf = (flag) => args.flatMap((arg, index) => (arg === flag && args[index + 1] ? [args[index + 1]] : []));
const refuse = (message) => {
  console.error(message);
  process.exit(2);
};
const project = valuesOf('--project')[0] ?? '';
const districts = valuesOf('--district');
if (args.includes('--execute')) refuse('This tool only reads: there is no --execute.');
if (!project) refuse('--project <project-id> is needed, typed out: the tool reads that project.');
if (!districts.length) refuse('--district <id> is needed: a district with no record at all must still read MISSING.');

const { db } = openDatabase(project);
const nowMs = Date.now();
const read = async (job, hours) => (await db.collection('scheduledJobRuns')
  .where('startedAt', '>=', new Date(nowMs - hours * 60 * 60 * 1000))
  .orderBy('startedAt')
  .select('job', 'district', 'startedAt', 'outcome', 'counts', 'errorCode')
  .get()).docs.map((doc) => doc.data()).filter(job);
// One day or so of every job; the weekly job's run is looked for over its own window.
const night = await read((record) => record.job !== 'publishWeeklyPathGrades', 26);
const week = await read((record) => record.job === 'publishWeeklyPathGrades', WEEK_HOURS);

let allOk = true;
const platformDistrict = resolveDistrictProfile().id;
districts.forEach((district) => {
  // A job run once for the whole platform leaves its record under the program's own district.
  const jobs = Object.fromEntries(Object.entries(SCHEDULED_JOBS).filter(([job]) => district === platformDistrict || !PLATFORM_JOBS.includes(job)));
  const rows = scheduledRunRows({ records: [...night, ...week], district, nowMs, jobs });
  allOk = allOk && rows.every((row) => row.status === 'OK');
  process.stdout.write(`${scheduledRunText(district, rows)}\n`);
});
process.exit(allOk ? 0 : 1);
