#!/usr/bin/env node
/*
 * PUT RIGHT THE STUDENT RECORDS WHOSE LIST OF READERS IS NOT THE STUDENT'S
 * CURRENT TEACHER. (scripts/lib/recordReadersRewrite.mjs)
 *
 * RUN ONLY AFTER the release that carries this rule is live, and only with the
 * owner's yes to the numbers the dry run printed. Against a live project
 * --execute is refused unless the deployed functions are exactly this checkout
 * (scripts/lib/deploymentVouches.mjs): it queues jobs that only they can run.
 *
 *   node scripts/rewrite-record-readers.mjs --project <project-id>
 *       # DRY RUN: the counts, what would be written, and a plan code.
 *       # Numbers only. Writes nothing.
 *
 *   node scripts/rewrite-record-readers.mjs --project <project-id> --confirm-project <project-id> \
 *        --execute --plan <code> --operator "<your full name>" --out <new-directory> --i-understand-this-rewrites-readers
 *       # Counts again. If what would be written is not exactly what the plan
 *       # code names, in the project it was made on, it stops: make a new plan.
 *       # Otherwise it queues the server's own move job for each student, sets
 *       # the list to nobody on records of students no longer on the roster,
 *       # and prints the counts before and after. The receipt (numbers only)
 *       # is <new-directory>/record-readers-receipt.json.
 *
 *   [--page-size <n>]   records read at a time (default 500, at most 1000)
 *
 * THE SERVER THEN DOES THE REWRITING, in its own scheduled job, so the counts
 * printed at the end still show the queued students' records as they were.
 * When no job is waiting, scripts/report-record-readers.mjs shows the result.
 * There is no undo: an earlier list is not kept. Run twice, it writes nothing
 * new.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { decideBackend, keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { deploymentVouches, readCheckout } from './lib/deploymentVouches.mjs';
import { DEFAULT_PAGE_SIZE, countRecordReaders, reportLines } from './lib/recordReaders.mjs';
import { applyRewrite, jobsWaiting, planRewrite } from './lib/recordReadersRewrite.mjs';

const UNDERSTOOD = '--i-understand-this-rewrites-readers';
const args = readArguments(process.argv.slice(2), {
  flags: ['--execute', UNDERSTOOD],
  values: ['--project', '--confirm-project', '--plan', '--operator', '--out', '--page-size'],
});
const execute = args.flags.has('--execute');
const project = args.values['--project'] ?? '';
const outDir = args.values['--out'] ?? '';
const problems = [...args.problems];
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
if (!project) problems.push('--project <project-id> is needed, typed out.');
const pageSize = Number(args.values['--page-size'] ?? DEFAULT_PAGE_SIZE);
if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 1000) problems.push('--page-size must be a whole number from 1 to 1000.');
if (execute) {
  if (project && args.values['--confirm-project'] !== project) problems.push('--execute needs --confirm-project <project-id>, the same project typed a second time.');
  if (!args.values['--plan']) problems.push('--execute needs --plan <code>, from the dry run whose numbers were approved.');
  if (!args.values['--operator']) problems.push('--execute needs --operator "<your full name>".');
  if (!outDir) problems.push('--execute needs --out <new-directory> for the receipt.');
  else if (fs.existsSync(outDir)) problems.push(`--out ${outDir} already exists: give a new directory, so no receipt is overwritten.`);
  if (!args.flags.has(UNDERSTOOD)) problems.push(`--execute needs ${UNDERSTOOD}, typed out.`);
} else {
  const meaningless = ['--confirm-project', '--plan', '--operator', '--out'].filter((flag) => Object.hasOwn(args.values, flag));
  if (args.flags.has(UNDERSTOOD)) meaningless.push(UNDERSTOOD);
  if (meaningless.length) problems.push(`Without --execute, leave out ${meaningless.join(', ')}.`);
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/rewrite-record-readers.mjs for the two forms of this command.');
  process.exit(2);
}
const refuse = (problem) => {
  console.error('REFUSED. Nothing was written.');
  console.error(`  - ${problem}`);
  process.exit(1);
};
if (execute && decideBackend({ project, services: ['firestore'] }).backend === 'live') {
  const vouched = await deploymentVouches({ project, ...readCheckout(fileURLToPath(new URL('..', import.meta.url))) });
  if (!vouched.vouches) refuse(vouched.problem);
}

const receiptFile = outDir ? path.join(outDir, 'record-readers-receipt.json') : '';
const writeReceipt = (receipt, flag) => fs.writeFileSync(receiptFile, `${JSON.stringify(receipt, null, 2)}\n`, { flag, mode: 0o600 });
let receipt = null;
try {
  const { db } = openDatabase(project);
  const plan = await planRewrite(db, { project, pageSize });
  console.log(`Project "${project}", as stored now:\n`);
  reportLines(plan.report).forEach((line) => console.log(line));
  if (!execute) {
    console.log(`\nDRY RUN. Would queue the move job for ${plan.students.length} students and set ${plan.offRoster.length} records of students no longer on the roster to nobody.`);
    console.log(`Jobs already waiting: ${await jobsWaiting(db)}. Plan code: ${plan.code}. Nothing was written.`);
    process.exit(0);
  }
  if (args.values['--plan'] !== plan.code) refuse('What would be written now is not what that plan code names: another project, or records or the roster have changed since. Make a new plan.');
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  receipt = {
    kind: 'mathmaster-record-readers-receipt', status: 'pending', project, plan: plan.code, operator: args.values['--operator'],
    machineUser: machineUser(), tool: toolVersion('rewrite-record-readers'), startedAt: new Date().toISOString(), finishedAt: null, before: plan.report, written: null, after: null,
  };
  writeReceipt(receipt, 'wx');
  const written = await applyRewrite(db, plan);
  receipt = { ...receipt, written };
  const after = await countRecordReaders(db, { pageSize });
  const waiting = await jobsWaiting(db);
  receipt = { ...receipt, status: 'done', finishedAt: new Date().toISOString(), after, jobsWaiting: waiting };
  writeReceipt(receipt, 'w');
  console.log(`\nQueued ${written.queued} students' jobs (${written.alreadyWaiting} were already waiting, ${written.leftSince} left the roster since). Set ${written.emptied} records to nobody.\n\nAfter:\n`);
  reportLines(after).forEach((line) => console.log(line));
  console.log(`\nJobs waiting: ${waiting}. The server does the queued ones in its scheduled job; when none is waiting, run scripts/report-record-readers.mjs.`);
  console.log(`Receipt: ${receiptFile}`);
  process.exit(0);
} catch (error) {
  if (receipt) {
    try {
      writeReceipt({ ...receipt, status: 'failed', finishedAt: new Date().toISOString(), failure: error.message }, 'w');
    } catch {
      console.error(`The receipt ${receiptFile} could not be completed: it still says "pending".`);
    }
    console.error(`Stopped: ${error.message}\nSome jobs may already be queued. Make a new plan to see what is left; running again is safe.`);
  } else {
    console.error(`Stopped: ${error.message}\nNothing was written.`);
  }
  process.exit(1);
}
