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
import './lib/operatorLoadGuard.mjs';
import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { openDatabase } from './lib/districtDataCli.mjs';
import { NIGHT_HOURS, PLATFORM_JOBS, SCHEDULED_JOBS, scheduledRunRows, scheduledRunText } from './lib/scheduledRunReport.mjs';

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
const FIELDS = ['job', 'district', 'startedAt', 'durationMs', 'outcome', 'counts', 'errorCode'];
const runs = db.collection('scheduledJobRuns');
const read = async (query) => (await query.select(...FIELDS).get()).docs.map((doc) => doc.data());
// The last 26 hours of every job; the weekly job's runs by name (14 days are kept, so there are one or two).
const night = (await read(runs.where('startedAt', '>=', new Date(nowMs - NIGHT_HOURS * 60 * 60 * 1000))))
  .filter((record) => record.job !== 'publishWeeklyPathGrades');
const week = await read(runs.where('job', '==', 'publishWeeklyPathGrades'));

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
