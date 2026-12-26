#!/usr/bin/env node
/*
 * PUT BACK WHAT A QUESTION REPAIR EMPTIED, for a repair that should not have been run
 * (docs/plans/switch-ledger/notes/question-repair-on-the-server.md; scripts/lib/questionRepairRestore.mjs).
 *
 * *** NOT RUN against any real project. *** Its work is proven in the emulator
 * (tests/integration/repairCollapsedQuestions.test.mjs).
 *
 *   node scripts/restore-question-repair-copies.mjs --project <project-id> --assignment <id> --event <id>
 *       # DRY RUN (the default): reads, prints counts, writes nothing.
 *
 *   node scripts/restore-question-repair-copies.mjs --project <project-id> --assignment <id> --event <id> \
 *        --execute --confirm-project <project-id> --operator "<your full name>" --i-understand-this-writes
 *       # WRITES: each student's kept records back on the repaired questions.
 *
 * The event id is on the lesson (questionRepairs[].eventId) and on the server's row in assignmentVersionEvents.
 *
 * WHAT IT READS: the lesson; the records of the lesson's classes; each one's copy for that event.
 * WHAT IT WRITES, with --execute, per student in one transaction: the kept records back on the repaired questions;
 * the Classwork summary the repair dropped, unless one has been earned since; a request to reconcile a grade
 * already sent out; a mark on the copy. Then one adminAuditLog entry naming the operator.
 * WHAT IT NEVER DOES: overwrite work (a student who has answered a repaired question since is left alone and
 * counted); change the lesson (the repaired question stays as the repair left it); remove a copy.
 *
 * PRIVACY. Standard output is counts only. --out writes the student ids and outcomes (no names, no answers) to a
 * private file in a new directory outside the repository.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';

import { decideBackend, firestoreValues, keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments } from './lib/districtDataCli.mjs';
import { RestoreRefused, countLines, restoreRepairCopies } from './lib/questionRepairRestore.mjs';

const OUT_FILE = 'question-repair-copies-restored.json';
const args = readArguments(process.argv.slice(2), {
  flags: ['--execute', '--i-understand-this-writes'],
  values: ['--project', '--confirm-project', '--assignment', '--event', '--operator', '--out'],
});
const execute = args.flags.has('--execute');
const project = args.values['--project'] ?? '';
const assignmentId = args.values['--assignment'] ?? '';
const eventId = args.values['--event'] ?? '';
const out = args.values['--out'];
const problems = [...args.problems];
keepOutputPrivate();
const plainId = (value) => Boolean(value) && !value.includes('/') && value !== '.' && value !== '..';
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (!plainId(assignmentId)) problems.push('--assignment <id> is needed: the repaired lesson.');
if (!plainId(eventId)) problems.push('--event <id> is needed: the repair\'s event id, from the lesson\'s questionRepairs.');
if (out && outputPlaceProblem(out)) problems.push(outputPlaceProblem(out));
if (out && fs.existsSync(out) && fs.readdirSync(out).length) problems.push('--out is not empty: give a new directory.');
if (execute) {
  if (project && args.values['--confirm-project'] !== project) problems.push('--execute needs --confirm-project <project-id>, the same project typed a second time.');
  if (!String(args.values['--operator'] ?? '').trim()) problems.push('--execute needs --operator "<your full name>".');
  if (!args.flags.has('--i-understand-this-writes')) problems.push('--execute needs --i-understand-this-writes, typed out.');
} else if (args.values['--operator'] || args.values['--confirm-project'] || args.flags.has('--i-understand-this-writes')) {
  problems.push('--confirm-project, --operator and --i-understand-this-writes mean nothing without --execute.');
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/restore-question-repair-copies.mjs for the forms of this command.');
  process.exit(2);
}

const decision = decideBackend({ project, services: ['firestore'] });
if (decision.problems.length) {
  decision.problems.forEach((problem) => console.error(problem));
  process.exit(2);
}

try {
  // The opener says which backend it is, before anything is read.
  const { db } = openDatabase(project);
  const { FieldPath, FieldValue } = firestoreValues();
  const report = await restoreRepairCopies({
    db, FieldPath, FieldValue, assignmentId, eventId, mode: execute ? 'execute' : 'dry-run',
    operator: execute ? `${args.values['--operator']} (${machineUser() || 'unknown machine user'})` : null,
  });
  console.log(execute ? 'WRITTEN, as counted below.' : 'DRY RUN. Nothing was written.');
  countLines(report).forEach((line) => console.log(line));
  if (!execute) console.log('To write it, run the same command with --execute --confirm-project <project-id> --operator "<your full name>" --i-understand-this-writes.');
  if (out) {
    fs.mkdirSync(out, { recursive: true, mode: 0o700 });
    fs.writeFileSync(path.join(out, OUT_FILE), `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
    console.log(`The student ids behind each number are in ${path.join(out, OUT_FILE)} (private).`);
  }
  process.exit(0);
} catch (error) {
  if (error instanceof RestoreRefused) {
    console.error(`REFUSED. Nothing was written. ${error.message}`);
    process.exit(1);
  }
  console.error(`Stopped: ${String(error?.message ?? error).split('\n')[0].slice(0, 300)}`);
  process.exit(1);
}
