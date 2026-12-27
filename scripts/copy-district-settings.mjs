#!/usr/bin/env node
/*
 * COPY THE SHARED SETTINGS TO THE DISTRICT'S OWN PLACE: ten documents, each
 * from settings/... or disciplineStatus/... to districts/{id}/settings/... or
 * districts/{id}/status/... (the settings design, migration step 5;
 * scripts/lib/districtSettingsCopy.mjs says every rule).
 *
 *   node scripts/copy-district-settings.mjs [--district <id>]
 *       # THE TEN COPIES, from and to. Opens no database.
 *
 *   node scripts/copy-district-settings.mjs --project <project-id> --district <id>
 *       # THE DRY RUN. READS ONLY: each document's state (to copy, already
 *       # equal, differs, no source), its hash, and the plan's fingerprint.
 *
 *   node scripts/copy-district-settings.mjs --execute --project <project-id> --confirm-project <project-id> \
 *        --district <id> --plan <fingerprint from the dry run> --operator "<your full name>" \
 *        --out <new-directory> [--overwrite]
 *       # WRITES, in one transaction. Refuses unless the district's record is
 *       # the only one and active, and every document is as the dry run read
 *       # it. A district's copy that differs refuses the run, its differing
 *       # fields listed, unless --overwrite. Never alters or deletes a source.
 *       # Run again: every document "already equal", nothing written.
 */
import './lib/operatorLoadGuard.mjs';
import path from 'node:path';

import { keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import {
  COPY_STATUS, SETTINGS_COPY_REPORT_TEXT_FILE, SettingsCopyRefused, WrittenButReportFailed, copySettings, compareSentence, differenceLines, readSettingsCopyPlan, settingsCopyDocuments, typedProblems,
} from './lib/districtSettingsCopy.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--execute', '--overwrite'],
  values: ['--project', '--confirm-project', '--district', '--plan', '--operator', '--out'],
});
const execute = args.flags.has('--execute');
const project = args.values['--project'] ?? '';
const district = args.values['--district'] ?? '';
const problems = [...args.problems];
// Findings 10 and 11: what this writes names students and staff; private, and never inside the repository.
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
if (district) {
  try { settingsCopyDocuments(district); } catch (error) { problems.push(error.message); }
}
if (execute) {
  problems.push(...typedProblems({
    project, confirmProject: args.values['--confirm-project'], district, plan: args.values['--plan'],
    operator: args.values['--operator'], outDir: args.values['--out'],
  }).filter((problem) => !problems.includes(problem)));
} else {
  const onlyWithExecute = ['--confirm-project', '--plan', '--operator', '--out'].filter((name) => args.values[name] !== undefined);
  if (args.flags.has('--overwrite')) onlyWithExecute.push('--overwrite');
  if (onlyWithExecute.length) problems.push(`${onlyWithExecute.join(', ')}: only with --execute.`);
  if (project && !district) problems.push('--district <id> is needed with --project: the dry run reads one district\'s copies.');
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/copy-district-settings.mjs for the three forms of this command.');
  process.exit(2);
}

if (!execute && !project) {
  console.log('THE TEN COPIES. No database was opened.\n');
  // With no --district typed, the paths are shown with {district} in its place.
  settingsCopyDocuments(district || 'placeholder').forEach(({ from, to }) => console.log(`  ${from.padEnd(36)} -> ${district ? to : to.replace(/^districts\/placeholder\//, 'districts/{district}/')}`));
  console.log('\nsettings/serverGrading is not copied: it stays the platform\'s.');
  process.exit(0);
}

try {
  const { db } = openDatabase(project);
  if (!execute) {
    const plan = await readSettingsCopyPlan({ db, district, project });
    console.log(`DRY RUN. READ ONLY. Project ${project}, district ${district}.\n`);
    plan.entries.forEach((entry) => console.log(`  ${entry.status.padEnd(14)} ${entry.from.padEnd(36)} -> ${entry.to}\n  ${''.padEnd(14)} source ${entry.sourceHash ?? '(none)'}\n  ${''.padEnd(14)} copy   ${entry.targetHash ?? '(none)'}`));
    differenceLines(plan.entries).forEach((line) => console.log(`\n  DIFFERS: ${line}`));
    const toCopy = plan.entries.filter((entry) => entry.status === COPY_STATUS.TO_COPY).length;
    console.log(`\n${toCopy} to copy, ${plan.entries.filter((entry) => entry.status === COPY_STATUS.EQUAL).length} already equal, ${plan.entries.filter((entry) => entry.status === COPY_STATUS.DIFFERS).length} differ, ${plan.entries.filter((entry) => entry.status === COPY_STATUS.NO_SOURCE).length} with no source.`);
    console.log(compareSentence(plan.entries));
    console.log(`Plan fingerprint: ${plan.fingerprint}`);
    console.log('An --execute must repeat this fingerprint; it refuses if any document changes before it runs.');
    process.exit(0);
  }
  const report = await copySettings({
    db, district, project, confirmProject: args.values['--confirm-project'], plan: args.values['--plan'],
    overwrite: args.flags.has('--overwrite'), outDir: args.values['--out'],
    operator: args.values['--operator'] ? `${args.values['--operator']} (${machineUser() || 'unknown machine user'})` : '',
    tool: toolVersion('scripts/copy-district-settings.mjs'),
  });
  console.log(`${report.outcome.toUpperCase()}. ${report.documents.map((entry) => `${entry.name}: ${entry.outcome}`).join('; ')}.`);
  console.log(`Report: ${path.join(args.values['--out'], SETTINGS_COPY_REPORT_TEXT_FILE)} (and .json)`);
  process.exit(0);
} catch (error) {
  if (error instanceof SettingsCopyRefused) {
    console.error('REFUSED. Nothing was written.');
    error.reasons.forEach((reason) => console.error(`  - ${reason}`));
    process.exit(1);
  }
  if (error instanceof WrittenButReportFailed) {
    console.error(`WRITTEN. ${error.message}`);
    process.exit(1);
  }
  console.error(`Stopped: ${error.message}`);
  console.error('The copy is one transaction and it did not commit: nothing was written. Run the dry run again.');
  process.exit(1);
}
