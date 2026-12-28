#!/usr/bin/env node
/*
 * UNDO ONE BACKFILL RUN: take the district off the records that run stamped, where each is still exactly as
 * the backfill left it (scripts/lib/districtBackfillUndo.mjs says every rule;
 * docs/plans/2026-12-11-backfill-undo-note.md why).
 *
 *   node scripts/undo-district-backfill.mjs --from <the run's directory> --project <project-id> \
 *        --district <id> --collection <name>
 *       # THE DRY RUN. READS ONLY: for each record the run stamped, whether it would lose the field, or is
 *       # gone, no longer this district's, or saved since (left).
 *
 *   node scripts/undo-district-backfill.mjs --execute --from <the run's directory> --project <project-id> \
 *        --confirm-project <project-id> --district <id> --collection <name> --operator "<your full name>" \
 *        --out <new-directory> --i-understand-this-writes [--batch-size <n>] [--pause-ms <ms>]
 *       # WRITES. Refuses while stamping of new records is on (the field would come straight back), and for a
 *       # list that is not the one the run's report describes.
 *
 * A run made with --district-from-anchors is undone the same way with NO --district: each line of its list
 * names the district that record was given, and a record is undone only while it still names that one.
 *
 * The run's directory holds document ids (for grades, student numbers): keep it, and destroy it, as an export.
 *
 * --during-closing (with --execute): work only while MathMaster is closed for data work, and stop
 * between steps when the closing is about to end (scripts/lib/duringClosing.mjs).
 */
import './lib/operatorLoadGuard.mjs';
import path from 'node:path';

import { DISTRICT_TENANCY } from '../functions/shared/districtTenancy.mjs';
import { beforeStepFor } from './lib/duringClosing.mjs';
import { firestoreValues, keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { stampingForRun } from './lib/districtBackfill.mjs';
import { BackfillUndoRefused, UNDO_COUNTERS, UNDO_REPORT_FILE, UNDO_REPORT_TEXT_FILE, readRunForUndo, typedUndoProblems, undoBackfill } from './lib/districtBackfillUndo.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--during-closing', '--execute', '--i-understand-this-writes'],
  values: ['--from', '--project', '--confirm-project', '--district', '--collection', '--operator', '--out', '--batch-size', '--pause-ms'],
});
const execute = args.flags.has('--execute');
const project = args.values['--project'] ?? '';
const problems = [...args.problems];
// Findings 10 and 11: what this writes names students and staff; private, and never inside the repository.
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
const wholeNumber = (name) => {
  const text = args.values[name];
  if (text === undefined) return null;
  if (!/^\d+$/.test(text) || (name === '--batch-size' && (Number(text) < 1 || Number(text) > 500))) problems.push(`${name} must be a whole number${name === '--batch-size' ? ' from 1 to 500' : ''}.`);
  return Number(text);
};
const batchSize = wholeNumber('--batch-size');
const pauseMs = wholeNumber('--pause-ms');
if (!execute) {
  const onlyWithExecute = ['--confirm-project', '--operator', '--out', '--batch-size', '--pause-ms'].filter((name) => args.values[name] !== undefined);
  if (args.flags.has('--i-understand-this-writes')) onlyWithExecute.push('--i-understand-this-writes');
  if (onlyWithExecute.length) problems.push(`${onlyWithExecute.join(', ')}: only with --execute.`);
}
const stamping = stampingForRun({ shipped: DISTRICT_TENANCY.stampNewWrites, env: process.env, project });
if (stamping.problem) problems.push(stamping.problem);
const typed = {
  project, district: args.values['--district'], collection: args.values['--collection'], execute,
  confirmProject: args.values['--confirm-project'], operator: args.values['--operator'], outDir: args.values['--out'],
  confirmWrites: args.flags.has('--i-understand-this-writes'), stampingOn: stamping.on,
};
if (!problems.length) {
  // The run's report and list are read and checked before any database is opened.
  try {
    problems.push(...typedUndoProblems({ report: readRunForUndo(args.values['--from']).report, ...typed }));
  } catch (error) {
    if (!(error instanceof BackfillUndoRefused)) throw error;
    problems.push(...error.reasons);
  }
}
if (args.flags.has('--during-closing') && !execute) problems.push('--during-closing means nothing without --execute.');
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read from the database or written. See the top of scripts/undo-district-backfill.mjs for the two forms of this command.');
  process.exit(2);
}

try {
  const { db } = openDatabase(project);
  const beforeStep = beforeStepFor({ db, duringClosing: args.flags.has('--during-closing') });
  if (beforeStep) await beforeStep();
  const report = await undoBackfill({
    db, runDir: args.values['--from'], ...typed,
    beforeStep, operator: typed.operator ? `${typed.operator} (${machineUser() || 'unknown machine user'})` : '',
    deleteField: firestoreValues().FieldValue.delete(), batchSize, pauseMs,
    tool: toolVersion('scripts/undo-district-backfill.mjs'),
  });
  if (report.stoppedBecause) console.error(`NOT COMPLETE. ${report.stoppedBecause} Run the same command again with a new --out to go on.`);
  console.log(`${report.stoppedBecause ? 'UNDONE SO FAR' : execute ? 'UNDONE' : 'DRY RUN. READ ONLY'}: ${report.collection}. ${UNDO_COUNTERS.map((name) => `${name} ${report.counters[name]}`).join(', ')}.`);
  // Finding 11: reasons and counts on the terminal; which records, only in the report (0600).
  const leftBecause = new Map();
  report.left.forEach((entry) => leftBecause.set(entry.reason, (leftBecause.get(entry.reason) ?? 0) + 1));
  leftBecause.forEach((count, reason) => console.log(`  left: ${count} record(s): ${reason}`));
  if (report.left.length) console.log(`  Which records: ${execute ? path.join(args.values['--out'], UNDO_REPORT_FILE) : 'in the report an execution writes'}.`);
  if (execute) console.log(`Report: ${path.join(args.values['--out'], UNDO_REPORT_TEXT_FILE)} (and .json)`);
  process.exit(report.counters.couldNotBeRemoved || report.stoppedBecause ? 1 : 0);
} catch (error) {
  if (error instanceof BackfillUndoRefused) {
    console.error('REFUSED. Nothing was written.');
    error.reasons.forEach((reason) => console.error(`  - ${reason}`));
    process.exit(1);
  }
  console.error(`Stopped: ${error.message}`);
  console.error('Records already done keep the field removed; run the dry run again to see what is left.');
  process.exit(1);
}
