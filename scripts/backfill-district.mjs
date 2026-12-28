#!/usr/bin/env node
/*
 * ADD THE DISTRICT to records that already exist and have none, ONE
 * collection at a time (priorities item 9; scripts/lib/districtBackfill.mjs).
 *
 *   node scripts/backfill-district.mjs
 *       # THE PLAN: every collection that may be backfilled, in order, with
 *       # its pacing. Opens no database.
 *
 *   node scripts/backfill-district.mjs --count --project <project-id> --collection <name> [--district <id>]
 *       # READS ONLY: how many records, how many already carry the district.
 *
 *   node scripts/backfill-district.mjs --count-all --project <project-id> --district <id> --out <new-file.json>
 *       # READS ONLY: every collection the plan lists, counted, written as a
 *       # completeness report (scripts/lib/districtCompleteness.mjs). The record
 *       # script asks for it before it writes a second district's record (gap 8).
 *
 *   node scripts/backfill-district.mjs --execute --project <project-id> --district <id> --collection <name> \
 *        --operator "<your full name>" --out <new-directory> --i-understand-this-writes \
 *        [--batch-size <n>] [--pause-ms <ms>] [--browser-carries-district] [--resume]
 *       # WRITES. Refuses unless stamping of new records is on, the district's
 *       # record is the only one and says "active", and the collection is one
 *       # whose records the writers stamp. It never touches a record of
 *       # another district: it stops there.
 *
 * ONCE A SECOND DISTRICT HAS A RECORD the typed --district run refuses (it would stamp the other district's
 * unstamped records too). Each record's district then comes from its anchors, records the browser cannot write
 * (its class, its teacher's staff record, its student's class; scripts/lib/districtBackfillAnchors.mjs):
 *
 *   node scripts/backfill-district.mjs --count --district-from-anchors --project <project-id> --collection <name> \
 *        --out <new-directory> [--expect-districts <a,b>]
 *       # THE DRY RUN. READS ONLY: per district, what it would stamp and what is already stamped; every record
 *       # it would leave (no anchor, anchors that disagree, a record that disagrees with its anchors, a district
 *       # with no sound record), the first 20 of each on screen and every one in the directory; the reads.
 *
 *   node scripts/backfill-district.mjs --execute --district-from-anchors --expect-districts <a,b> \
 *        --project <project-id> --confirm-project <project-id> --collection <name> --operator "<your full name>" \
 *        --out <new-directory> --i-understand-this-writes [--batch-size <n>] [--pause-ms <ms>] \
 *        [--browser-carries-district] [--resume]
 *       # WRITES. Takes no --district. Stamps a record only with a district named in --expect-districts.
 *       # Its list names each record's district, for scripts/undo-district-backfill.mjs.
 *
 * Run `grades` and `assignments` last and outside class hours: each has
 * triggers that run on every write (the plan says so).
 *
 * --during-closing (with --execute): work only while MathMaster is closed for data work, and stop
 * between steps when the closing is about to end (scripts/lib/duringClosing.mjs).
 */
import './lib/operatorLoadGuard.mjs';
import path from 'node:path';

import fs from 'node:fs';

import { DISTRICT_TENANCY } from '../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { beforeStepFor } from './lib/duringClosing.mjs';
import { firestoreValues, keepOutputPrivate, machineUser, openAccountsAndDatabase, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import {
  BACKFILL_REPORT_TEXT_FILE, COUNTERS, DistrictBackfillRefused, backfillCollection, backfillPlan, collectionProblem, countCollection, stampingForRun,
} from './lib/districtBackfill.mjs';
import { EXPECTED_WITHOUT_DISTRICT, countAllCollections } from './lib/districtCompleteness.mjs';
import { anchorsDryRun, anchorsSummaryLines, backfillFromAnchors, parseExpectedDistricts } from './lib/districtBackfillAnchors.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--during-closing', '--count', '--count-all', '--execute', '--i-understand-this-writes', '--browser-carries-district', '--resume', '--district-from-anchors'],
  values: ['--project', '--confirm-project', '--district', '--collection', '--operator', '--out', '--batch-size', '--pause-ms', '--expect-districts'],
});
const fromAnchors = args.flags.has('--district-from-anchors');
const expectDistricts = parseExpectedDistricts(args.values['--expect-districts']);
const execute = args.flags.has('--execute');
const count = args.flags.has('--count');
const countAll = args.flags.has('--count-all');
const project = args.values['--project'] ?? '';
const problems = [...args.problems];
// Findings 10 and 11: what this writes names students and staff; private, and never inside the repository.
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
const wholeNumber = (name) => {
  const text = args.values[name];
  if (text === undefined) return null;
  if (!/^\d+$/.test(text)) problems.push(`${name} must be a whole number.`);
  return Number(text);
};
const batchSize = wholeNumber('--batch-size');
const pauseMs = wholeNumber('--pause-ms');
if (execute && count) problems.push('--count reads and --execute writes: give one of them.');
if (countAll) {
  if (execute || count || args.values['--collection']) problems.push('--count-all counts every collection, reads only, and takes no --execute, --count or --collection.');
  if (!project) problems.push('--count-all needs --project <project-id>, typed out.');
  if (!args.values['--district']) problems.push('--count-all needs --district <id>, typed out.');
  if (!args.values['--out']) problems.push('--count-all needs --out <new-file.json> for the completeness report.');
  else if (fs.existsSync(args.values['--out'])) problems.push(`--out ${args.values['--out']} already exists: the report is written to a new file.`);
}
if ((execute || count) && !project) problems.push('--project <project-id> is needed, typed out.');
if ((execute || count) && !args.values['--collection']) problems.push('--collection <name> is needed: one collection per run. There is no "all".');
if (fromAnchors) {
  if (!execute && !count) problems.push('--district-from-anchors goes with --count (the dry run, reading only) or --execute.');
  if (countAll) problems.push('--count-all takes no --district-from-anchors.');
  if (args.values['--district'] !== undefined) problems.push('--district-from-anchors takes no --district: each record\'s district comes from its anchors.');
  if (!args.values['--out']) problems.push('--district-from-anchors needs --out <new-directory>: what it finds names records by id, kept and destroyed as an export.');
  if (execute && !expectDistricts.length) problems.push('--execute --district-from-anchors needs --expect-districts <a,b>, the districts it may stamp, typed out (the dry run shows them).');
} else if (args.values['--expect-districts'] !== undefined) {
  problems.push('--expect-districts goes only with --district-from-anchors.');
}
if (execute) {
  if (project && args.values['--confirm-project'] !== project) problems.push('--execute needs --confirm-project <project-id>, the same project typed a second time.');
  if (!fromAnchors && !args.values['--district']) problems.push('--execute needs --district <id>, typed out.');
  if (!args.values['--operator']) problems.push('--execute needs --operator "<your full name>".');
  if (!args.values['--out']) problems.push('--execute needs --out <new-directory> for the journal and the report.');
  if (!args.flags.has('--i-understand-this-writes')) problems.push('--execute needs --i-understand-this-writes, typed out.');
} else if (['--i-understand-this-writes', '--resume', '--browser-carries-district'].some((flag) => args.flags.has(flag)) || batchSize !== null || pauseMs !== null) {
  problems.push('--i-understand-this-writes, --resume, --browser-carries-district, --batch-size and --pause-ms mean nothing without --execute.');
}
if (args.flags.has('--during-closing') && !execute) problems.push('--during-closing means nothing without --execute.');
// The stamping environment is checked before anything opens, for --count-all too (operator tools safety audit, finding 13).
const stamping = stampingForRun({ shipped: DISTRICT_TENANCY.stampNewWrites, env: process.env, project });
if (stamping.problem) problems.push(stamping.problem);
if (countAll && !problems.length) {
  const { db } = openDatabase(project);
  const report = await countAllCollections({ db, district: args.values['--district'], project, documentId: firestoreValues().FieldPath.documentId() });
  fs.writeFileSync(args.values['--out'], `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx' });
  console.log(`READ ONLY. Every collection the backfill plans, for "${report.district}" (project "${project}"), counted at ${report.countedAt}:`);
  report.collections.forEach((entry) => console.log(`  ${entry.collection.padEnd(36)} ${String(entry.records).padStart(7)} records, ${entry.none} without a district${entry.emptyDistrict ? ` (${entry.emptyDistrict} with the field empty)` : ''}, ${entry.anotherDistrict} another district's${entry.notText ? `, ${entry.notText} of them no text` : ''}${entry.unknownDistrict ? `, ${entry.unknownDistrict} of a district with no record` : ''}${entry.inactiveDistrict ? `, ${entry.inactiveDistrict} of one not active` : ''}`));
  const left = [report.withoutDistrict ? `${report.withoutDistrict} records without a district` : '', report.districtNotText ? `${report.districtNotText} whose district is no text (the backfill stops at each: correct it first)` : ''].filter(Boolean);
  const unknown = report.collections.reduce((sum, entry) => sum + entry.unknownDistrict, 0);
  if (unknown) console.log(`\n${unknown} records name a district that has no record: not one of this district's own, and readiness line 3 is NOT READY until each is corrected or that district's record is written.`);
  console.log(left.length ? `\nNOT COMPLETE: ${left.join('; ')}.` : '\nCOMPLETE: no record without a district in any collection.');
  // Counted apart, never making the count incomplete (districtCompleteness.mjs EXPECTED_WITHOUT_DISTRICT).
  if (report.expectedWithoutDistrict) console.log(`Expected without a district, not counted against completeness: ${report.expectedWithoutDistrict} (${Object.keys(EXPECTED_WITHOUT_DISTRICT).join(', ')}).`);
  console.log(`Report: ${args.values['--out']} (fingerprint ${report.fingerprint})`);
  process.exit(left.length ? 1 : 0);
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/backfill-district.mjs for the forms of this command.');
  process.exit(2);
}

if (!execute && !count) {
  console.log('THE BACKFILL PLAN. One collection per run, in this order. No database was opened.\n');
  backfillPlan().forEach((entry) => console.log(`  ${entry.collection.padEnd(36)} batches of ${String(entry.batchSize).padStart(3)}, ${entry.pauseMs} ms apart${entry.note ? `\n  ${''.padEnd(36)} ${entry.note}` : ''}`));
  console.log(`\nStamping of new records is ${DISTRICT_TENANCY.stampNewWrites ? 'ON' : 'OFF: every --execute is refused until it is turned on'}.`);
  process.exit(0);
}

if (execute && !stamping.on) {
  // Before any database is opened: with stamping off this script cannot write anywhere.
  console.error('REFUSED. Nothing was read or written.');
  console.error('  - Stamping of new records is off (DISTRICT_TENANCY.stampNewWrites). Backfilling now would leave every record written afterwards without a district: turn stamping on first.');
  process.exit(1);
}

try {
  const collection = args.values['--collection'];
  if (fromAnchors) {
    // Auth is read for the anchors that are accounts (a uid -> its email -> the staff record).
    const { db, auth } = openAccountsAndDatabase(project);
    const beforeStep = beforeStepFor({ db, duringClosing: args.flags.has('--during-closing') });
    if (beforeStep) await beforeStep();
    const documentId = firestoreValues().FieldPath.documentId();
    if (count) {
      const found = await anchorsDryRun({ db, auth, collection, project, outDir: args.values['--out'], expectDistricts, documentId });
      console.log(`READ ONLY (the dry run): ${collection}, each record's district from its anchors. ${found.counters.seen} records; districts with a sound, active record: ${found.soundActiveDistricts.join(', ') || 'none'}.`);
      anchorsSummaryLines(found).forEach((line) => console.log(line));
      console.log(`${found.outcome === 'complete' ? 'Nothing would be left.' : 'NOT COMPLETE: the records listed would be left.'} Every record: ${path.join(args.values['--out'], 'anchors-dry-run.json')}`);
      process.exit(found.outcome === 'complete' ? 0 : 1);
    }
    const report = await backfillFromAnchors({
      db, auth, collection, project, outDir: args.values['--out'], expectDistricts,
      beforeStep, operator: `${args.values['--operator']} (${machineUser() || 'unknown machine user'})`,
      confirmWrites: args.flags.has('--i-understand-this-writes'), stampingOn: stamping.on,
      browserCarriesDistrict: args.flags.has('--browser-carries-district'), resume: args.flags.has('--resume'),
      batchSize, pauseMs, documentId, tool: toolVersion('scripts/backfill-district.mjs'),
    });
    console.log(`${report.outcome.toUpperCase()}: ${collection}, from anchors. ${Object.entries(report.counters).map(([name, number]) => `${name} ${number}`).join(', ')}.`);
    anchorsSummaryLines(report).forEach((line) => console.log(line));
    console.log(`Report: ${path.join(args.values['--out'], BACKFILL_REPORT_TEXT_FILE)} (and .json)`);
    process.exit(report.outcome === 'complete' ? 0 : 1);
  }
  const { db } = openDatabase(project);
  const beforeStep = beforeStepFor({ db, duringClosing: args.flags.has('--during-closing') });
  if (beforeStep) await beforeStep();
  const documentId = firestoreValues().FieldPath.documentId();
  if (count) {
    const counts = await countCollection({ db, collection, district: args.values['--district'] ?? resolveDistrictProfile().id, documentId });
    console.log(`READ ONLY. ${collection}: ${counts.records} records; ${counts.alreadyThisDistrict} already carry the district, ${counts.none} carry none${counts.emptyDistrict ? ` (${counts.emptyDistrict} with the field empty)` : ''}, ${counts.anotherDistrict} carry another district${counts.notText ? ` (${counts.notText} a value that is no text)` : ''}.`);
    if (counts.legacyAssignments !== undefined) console.log(`  ${counts.legacyAssignments} are legacy (not version 5): a stamp costs the answer-key shadow a transaction for each, and rewrites a stale copy.`);
    process.exit(counts.anotherDistrict ? 1 : 0);
  }
  const problem = collectionProblem(collection, { browserCarriesDistrict: args.flags.has('--browser-carries-district') });
  if (problem) throw new DistrictBackfillRefused([problem]);
  const report = await backfillCollection({
    db, collection, district: args.values['--district'], project, outDir: args.values['--out'],
    beforeStep, operator: `${args.values['--operator']} (${machineUser() || 'unknown machine user'})`,
    confirmWrites: args.flags.has('--i-understand-this-writes'), stampingOn: stamping.on,
    browserCarriesDistrict: args.flags.has('--browser-carries-district'), resume: args.flags.has('--resume'),
    batchSize, pauseMs, documentId, tool: toolVersion('scripts/backfill-district.mjs'),
  });
  console.log(`${report.outcome.toUpperCase()}: ${collection}. ${COUNTERS.map((name) => `${name} ${report.counters[name]}`).join(', ')}.`);
  if (report.stoppedAt) console.error(`Stopped at ${report.stoppedAt}: a record of another district.`);
  report.couldNotBeStamped.forEach((entry) => console.error(`  could not be stamped: ${entry.path}: ${entry.reason}`));
  console.log(`Report: ${path.join(args.values['--out'], BACKFILL_REPORT_TEXT_FILE)} (and .json)`);
  process.exit(report.outcome === 'complete' ? 0 : 1);
} catch (error) {
  if (error instanceof DistrictBackfillRefused) {
    console.error('REFUSED. Nothing was written.');
    error.reasons.forEach((reason) => console.error(`  - ${reason}`));
    process.exit(1);
  }
  console.error(`Stopped: ${error.message}`);
  console.error('If writing had begun, run the same command again with --resume to continue from the journal.');
  process.exit(1);
}
