#!/usr/bin/env node
/*
 * DELETE every record of ONE district (priorities item 26). There is no undo.
 *
 *   node scripts/purge-district-data.mjs --district <id> --export <export-directory> [--assume-single-district] [--project <project-id>]
 *       # DRY RUN: reads the export's files. Prints what would be deleted. Writes nothing.
 *       # With --project it also reads the district's record (one document, read only) and checks it as the
 *       # real run does: status "ended", when it ended, and the retention period passed. Without --project the
 *       # record is not read, and the dry run says so: type --project, so it cannot pass where the purge refuses.
 *
 *   node scripts/purge-district-data.mjs --district <id> --export <export-directory> [--assume-single-district] \
 *        --execute --project <project-id> --i-understand-this-deletes \
 *        --operator "<your full name>" --out <new-directory-for-the-certificate>
 *
 * IT REFUSES unless: the district's record says status "ended"; its retention
 * period has passed; the export is complete, reads back clean and is of this
 * district and project; the database still holds exactly what the export
 * holds; and --execute, --project and --i-understand-this-deletes are all
 * typed. It never touches a platform collection. (scripts/lib/districtPurge.mjs)
 *
 * It writes a deletion certificate to --out. If a run is cut off, run the
 * same command again with --resume.
 *
 * The operator's steps, in order: docs/commercial/data-export-and-deletion.md
 *
 * --during-closing (with --execute): work only while MathMaster is closed for data work, and stop
 * between steps when the closing is about to end (scripts/lib/duringClosing.mjs).
 */
import './lib/operatorLoadGuard.mjs';
import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { beforeStepFor } from './lib/duringClosing.mjs';
import { keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { DistrictPurgeRefused, purgeDistrictData } from './lib/districtPurge.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--during-closing', '--execute', '--assume-single-district', '--i-understand-this-deletes', '--resume'],
  values: ['--district', '--project', '--export', '--out', '--operator'],
});
const execute = args.flags.has('--execute');
const problems = [...args.problems];
// Findings 10 and 11: what this writes names students and staff; private, and never inside the repository.
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
if (!args.values['--district']) problems.push('--district <id> is needed, typed out: the purge is of ONE district.');
if (!args.values['--export']) problems.push('--export <export-directory> is needed: nothing is deleted that was not exported first.');
if (execute && !args.values['--project']) problems.push('--execute needs --project <project-id>, typed out.');
if (execute && !args.flags.has('--i-understand-this-deletes')) problems.push('--execute needs --i-understand-this-deletes, typed out.');
if (!execute && (args.flags.has('--i-understand-this-deletes') || args.flags.has('--resume'))) problems.push('--i-understand-this-deletes and --resume mean nothing without --execute.');
if (args.flags.has('--during-closing') && !execute) problems.push('--during-closing means nothing without --execute.');
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read, written or deleted. See the top of scripts/purge-district-data.mjs for the two forms of this command.');
  process.exit(2);
}

try {
  const project = args.values['--project'] ?? '';
  // A dry run with --project reads the district's record, and nothing else from the database.
  const opened = execute || project ? openDatabase(project) : { db: null, emulator: '' };
  const beforeStep = beforeStepFor({ db: opened.db, duringClosing: args.flags.has('--during-closing') });
  if (beforeStep) await beforeStep();
  const result = await purgeDistrictData({
    db: opened.db, beforeStep, district: args.values['--district'], project, exportDir: args.values['--export'], outDir: args.values['--out'] ?? '', execute,
    confirmDeletes: args.flags.has('--i-understand-this-deletes'), resume: args.flags.has('--resume'),
    assumeSingleDistrict: args.flags.has('--assume-single-district'),
    operator: args.values['--operator'] ? `${args.values['--operator']} (${machineUser() || 'unknown machine user'})` : '',
    currentDistrictId: resolveDistrictProfile().id,
    tool: toolVersion('scripts/purge-district-data.mjs'),
    backend: execute ? (opened.emulator ? 'emulator' : 'live') : null,
    readRecord: !execute && Boolean(project),
  });
  if (!result.executed) {
    console.log(result.recordChecked
      ? `DRY RUN. Purge of district "${args.values['--district']}". The district's record was read; nothing was written.\n`
      : `DRY RUN. Purge of district "${args.values['--district']}". No database was touched.\n`);
    if (!result.recordChecked) {
      console.log('THE DISTRICT\'S RECORD WAS NOT READ (no --project): this dry run cannot say whether the district is ended and its retention period has passed, and the real run refuses if not. Add --project <project-id> to check it (read only).\n');
    }
    if (result.plan) {
      console.log(`Would DELETE ${result.plan.documents} records in ${result.plan.collections.length} collections (the records listed in the export):`);
      result.plan.collections.forEach((entry) => console.log(`  ${String(entry.documents).padStart(8)}  ${entry.collection}`));
      console.log('\nWould keep:');
      result.plan.kept.forEach((entry) => console.log(`  ${entry.path}`));
    }
    if (result.wouldRefuse.length) {
      console.log('\nAS THINGS STAND IT WOULD REFUSE:');
      result.wouldRefuse.forEach((reason) => console.log(`  - ${reason}`));
    }
    console.log('\nChecked only when it is run for real:');
    result.checkedOnlyWhenExecuting.forEach((line) => console.log(`  - ${line}`));
    console.log(result.recordChecked ? '\nDry run: only the district\'s record was read from the database; nothing was written or deleted.' : '\nDry run: nothing was read from a database, written or deleted.');
    process.exit(result.wouldRefuse.length ? 1 : 0);
  }
  const { certificate } = result;
  console.log(`Deleted ${certificate.deleted.documents} records of district "${certificate.district}" from project "${certificate.project}".`);
  console.log(`Certificate: ${args.values['--out']}/deletion-certificate.md (and .json)`);
  if (!certificate.complete) {
    console.error('\nNOT COMPLETE: records of the district are still in the database:');
    certificate.remaining.forEach((entry) => console.error(`  ${entry.collection}: ${entry.documents}`));
    certificate.remainingNotes.forEach((note) => console.error(`  ${note}`));
    if (certificate.notDeletedChangedSinceExport) console.error(`  ${certificate.notDeletedChangedSinceExport} record(s) changed after the export and were not deleted (listed in the --out directory, not here). Export the district again and purge with the new export.`);
    process.exit(1);
  }
} catch (error) {
  if (error instanceof DistrictPurgeRefused) {
    console.error('REFUSED. Nothing was deleted.');
    error.reasons.forEach((reason) => console.error(`  - ${reason}`));
    process.exit(1);
  }
  console.error(`Stopped: ${error.message}`);
  console.error('If deleting had begun, run the same command again with --resume to finish it.');
  process.exit(1);
}
