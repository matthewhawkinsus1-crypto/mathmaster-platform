#!/usr/bin/env node
/*
 * WHAT A ROSTER FILE WOULD CHANGE. A READ-ONLY REPORT.
 * (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, sections 3.5
 * and 3.6; docs/handoffs/lanes/connectors-rostering.md, "Next", item 4.)
 *
 *   node scripts/report-roster-file.mjs --folder <dir> [--district <id>]
 *       read the files only: what was read, and every row that could not be.
 *       NOTHING IS READ FROM THE DATABASE.
 *   node scripts/report-roster-file.mjs --folder <dir> --district <id> --project <project-id>
 *       [--today YYYY-MM-DD] [--scope teachers|all] [--out <file.json>]
 *       also read the district's students, classes and teachers, and print
 *       what the roster would change.
 *
 * It goes through the district's own rostering connector, so a district whose
 * profile does not name `roster-file` is refused: which connector fills a
 * district's slot is its profile's to say, not this script's.
 *
 * It has no write mode: no --execute, no apply, and no Firestore write
 * anywhere in this file (tests/platform/rosterFileReportScript.test.mjs runs
 * it against a database that throws on any write, and reads the source).
 *
 * READS. The .csv files directly inside --folder (unzipping is a person's
 * job). With --project: `grades`, `classes` and `teacherDirectory`, through
 * the district's scope (functions/shared/districtScope.mjs, report mode), and
 * only the fields in RECORD_FIELDS (a field mask), so nothing else about a
 * student enters this process. A record stamped with another district is left
 * out and counted. No outside-id entry is read: no such collection exists yet.
 *
 * WRITES. Standard output is counts only, with no student's name or number
 * (rosterReport.mjs describeRosterReport). --out writes the whole report to
 * one local file, which DOES name students: it is for the person who reads it
 * before anything is built on it, and the script says so when it writes it.
 *
 * Running it against real records reads student records: it needs the
 * owner's go-ahead, and a profile that names `roster-file` for that district.
 */

import './lib/operatorLoadGuard.mjs';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { districtConnector } from '../functions/shared/districtConnectorCatalog.mjs';
import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { DISTRICT_FIELD, DISTRICT_MATCH, districtMatch, districtScope } from '../functions/shared/districtScope.mjs';
import { ROSTER_LISTS } from '../functions/shared/rosterContract.mjs';
import { ROSTER_REPORT_SCOPES, describeRosterReport, planRosterReport } from '../functions/shared/rosterReport.mjs';
import { MERGED_INTO_FIELD } from '../functions/shared/studentDistrictId.mjs';
// The tenancy inventory sits beside the tests until the server reads it (its own header says why).
import { tenancyScopeOf } from '../tests/platform/tenancy/tenancyInventory.mjs';
import { keepOutputPrivate, openDatabase, outputPlaceProblem } from './lib/districtDataCli.mjs';

export const REPORT_VERSION = 1;
export const PAGE_SIZE = 500;

/*
 * The only fields read, per collection (a field mask on every read). A
 * student's record carries much more (PINs, accommodations, contacts): the
 * mask keeps it out of this process. A document's id is read as its id.
 */
export const RECORD_FIELDS = Object.freeze({
  grades: Object.freeze(['firstName', 'lastName', 'sisStudentId', 'studentId', 'classId', 'status', MERGED_INTO_FIELD, DISTRICT_FIELD]),
  classes: Object.freeze(['name', 'period', 'teacherOfRecord', 'status', DISTRICT_FIELD]),
  teacherDirectory: Object.freeze([DISTRICT_FIELD]),
});

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** The text of each .csv file directly inside a folder, by its file name. Nothing else is opened. */
export const readRosterFolder = (folder) => Object.fromEntries(readdirSync(folder)
  .filter((name) => name.toLowerCase().endsWith('.csv') && statSync(path.join(folder, name)).isFile())
  .sort()
  .map((name) => [name, readFileSync(path.join(folder, name), 'utf8')]));

/** The day, YYYY-MM-DD, in a time zone. */
export const dayIn = (timeZone, now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

/** The files read through the district's own rostering connector: { snapshot, problems }. Refuses a district not on roster files. */
export const readDistrictRoster = ({ files, profile }) => {
  const connector = districtConnector('rostering', profile);
  // The contract: a connector with no outside source to read answers null (manual, none).
  const read = connector.operations.readRoster({ files }, profile.rostering);
  if (read === null) {
    throw new Error(`${profile.id}'s rostering is "${connector.id}", which reads no outside source. A district's profile names roster-file before its roster files are read.`);
  }
  return read;
};

/** What was read from the files, in sentences: counts and the rows that could not be read. No name, no number. */
export const describeRosterRead = ({ snapshot, problems }) => {
  const lines = [];
  if (!snapshot) lines.push('The files could not be read as a roster.');
  else {
    lines.push(`Read as ${snapshot.source.format}${snapshot.source.version ? ` ${snapshot.source.version}` : ''}, ids issued by "${snapshot.source.system}".`);
    ROSTER_LISTS.forEach((list) => lines.push(`${list}: ${snapshot.source.modes[list] === 'absent' ? 'not sent' : `${snapshot[list].length} (${snapshot.source.modes[list]})`}.`));
  }
  problems.forEach((problem) => lines.push(`${problem.fatal ? 'Could not use' : 'Left out'}: ${[problem.file, problem.row ? `row ${problem.row}` : ''].filter(Boolean).join(', ')}${problem.file || problem.row ? ': ' : ''}${problem.message}`));
  return lines;
};

/**
 * The district's students, classes and teachers, as planRosterReport takes
 * them, read through the district's scope in report mode and masked to
 * RECORD_FIELDS. A record stamped with another district is left out.
 * Answers { records, tally }: tally counts each collection's documents as the
 * district's, unstamped or another district's.
 */
export const readDistrictRecords = async (db, districtId, { pageSize = PAGE_SIZE } = {}) => {
  const scope = districtScope(db, districtId, { scopeOf: tenancyScopeOf });
  const tally = {};
  const readAll = async (collection) => {
    const rows = [];
    tally[collection] = { [DISTRICT_MATCH.SAME]: 0, [DISTRICT_MATCH.UNSTAMPED]: 0, [DISTRICT_MATCH.OTHER]: 0 };
    let after = null;
    for (;;) {
      let query = scope.query(collection).orderBy('__name__').select(...RECORD_FIELDS[collection]).limit(pageSize);
      if (after) query = query.startAfter(after);
      const page = await query.get();
      page.docs.forEach((doc) => {
        const data = doc.data() ?? {};
        const kind = districtMatch(data, districtId);
        tally[collection][kind] += 1;
        if (kind !== DISTRICT_MATCH.OTHER) rows.push({ id: doc.id, data });
      });
      if (page.docs.length < pageSize) return rows;
      after = page.docs.at(-1);
    }
  };
  const students = (await readAll('grades')).map(({ id, data }) => ({ ...data, id }));
  const classes = (await readAll('classes')).map(({ id, data }) => ({ ...data, classId: id }));
  const teachers = (await readAll('teacherDirectory')).map(({ id }) => ({ email: id }));
  return { records: { students, classes, teachers }, tally };
};

/**
 * The whole report. Without `db`, the files are read and nothing else
 * (`report` is null). With it, the district's records are read too.
 */
export const runRosterFileReport = async ({ db = null, files, profile, today, scope = 'teachers' }) => {
  if (!isObject(profile)) throw new Error('A roster report is for one district: give its profile.');
  if (!ROSTER_REPORT_SCOPES.includes(scope)) throw new Error(`--scope must be one of: ${ROSTER_REPORT_SCOPES.join(', ')}.`);
  const read = readDistrictRoster({ files, profile });
  const result = { reportVersion: REPORT_VERSION, district: profile.id, files: Object.keys(files).sort(), read: describeRosterRead(read), report: null, tally: null, lines: [] };
  if (!db) return result;
  if (!read.snapshot) throw new Error('The files could not be read as a roster, so there is nothing to compare.');
  const { records, tally } = await readDistrictRecords(db, profile.id);
  result.tally = tally;
  result.report = planRosterReport({ snapshot: read.snapshot, problems: read.problems, records, links: [], district: profile.id, today, scope });
  result.lines = describeRosterReport(result.report);
  return result;
};

/* ------------------------------------------------------------- the command */

const main = async () => {
  const args = process.argv.slice(2);
  const valueOf = (flag) => { const index = args.indexOf(flag); return index >= 0 ? args[index + 1] ?? '' : null; };
  const folder = valueOf('--folder');
  // Findings 10 and 11: --out names students; private, and never inside the repository.
  keepOutputPrivate();
  const outProblem = outputPlaceProblem(valueOf('--out'))
    || (valueOf('--out') && existsSync(valueOf('--out')) ? `--out ${valueOf('--out')} already exists: the report is written to a new file, never over another (finding 13).` : '');
  if (outProblem) {
    console.error(outProblem);
    process.exit(2);
  }
  if (!folder) {
    console.error('Usage: node scripts/report-roster-file.mjs --folder <dir> [--district <id>] [--project <project-id> [--today YYYY-MM-DD] [--scope teachers|all] [--out <file.json>]]');
    process.exit(2);
  }
  const profile = resolveDistrictProfile({ districtId: valueOf('--district') || null });
  const project = valueOf('--project');
  const today = valueOf('--today') || dayIn(profile.settings.timeZone);
  let db = null;
  if (project) {
    ({ db } = openDatabase(project));
  }
  const result = await runRosterFileReport({ db, files: readRosterFolder(folder), profile, today, scope: valueOf('--scope') || 'teachers' });
  console.log(result.read.join('\n'));
  if (!db) {
    console.log('\nOnly the files were read: no student, class or teacher record. Add --project <project-id> to compare them with the district\'s records (it reads student records).');
    return;
  }
  console.log(`\n${result.lines.join('\n')}`);
  Object.entries(result.tally).forEach(([collection, counts]) => console.log(`${collection}: ${counts.same} the district's, ${counts.unstamped} not yet stamped, ${counts.other} another district's (left out).`));
  const out = valueOf('--out');
  if (out) {
    writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' }); // never over an existing file (finding 13)
    console.log(`\nThe whole report, which names students, is in ${out}. Keep it off shared drives and delete it when it has been read.`);
  }
  console.log('\nNothing was written to the database.');
};

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error.message); process.exit(1); });
}

export const SCRIPT_PATH = fileURLToPath(import.meta.url);
