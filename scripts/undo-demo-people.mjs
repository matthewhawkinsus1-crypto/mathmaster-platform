#!/usr/bin/env node
/*
 * TAKES BACK ONE `write-demo-people.mjs --add` RUN, while nobody has used the people it added
 * (scripts/lib/demoPeopleUndo.mjs says what is checked).
 *
 *   node scripts/undo-demo-people.mjs --run <the --out of that run> --project <project-id>
 *       # THE DRY RUN. Reads the project, writes nothing. Prints the counts, or every refusal at once, and an
 *       # UNDO FINGERPRINT.
 *
 *   ... the same command ... --execute --confirm-project <project-id> --plan <fingerprint> \
 *        --operator-email <your email> --operator "<your full name>" --confirm "REMOVE <n> DEMO PEOPLE FROM mathmaster-demo" \
 *        --out <new-directory>
 *       # DELETES exactly the records that run wrote, one batch per class. The administrators' log keeps the run's
 *       # entries and gains one for each class taken back. Cut off? Start again from the dry run.
 *
 * IT REFUSES once any of them has signed in, changed, or is named by another record of the demo district. Then the
 * way back is the whole district's: the end mark, export and the purges.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';

import { firestoreValues, keepOutputPrivate, machineUser, openAccountsAndDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { normalizeEmail } from './lib/demoPeopleWriter.mjs';
import { UNDO_RECEIPT_FILE, planUndo, readAddRun, runUndo } from './lib/demoPeopleUndo.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--execute'],
  values: ['--run', '--project', '--confirm-project', '--plan', '--operator-email', '--operator', '--confirm', '--out'],
});
const execute = args.flags.has('--execute');
const value = (flag) => args.values[flag] ?? '';
const project = value('--project');
const outDir = value('--out');
const EXECUTION = ['--confirm-project', '--plan', '--operator-email', '--operator', '--confirm', '--out'];

const problems = [...args.problems];
keepOutputPrivate();
for (const flag of ['--run', '--project', ...(execute ? EXECUTION : [])]) if (!value(flag)) problems.push(`${flag} is needed.`);
if (execute) {
  if (value('--confirm-project') && value('--confirm-project') !== project) problems.push('--confirm-project must be the same project as --project, typed a second time.');
  if (value('--operator-email') && !normalizeEmail(value('--operator-email'))) problems.push('--operator-email is not an email address.');
  if (outDir && outputPlaceProblem(outDir)) problems.push(outputPlaceProblem(outDir));
  if (outDir && fs.existsSync(outDir)) problems.push(`--out ${outDir} is there already: give a new directory.`);
} else {
  const meaningless = EXECUTION.filter((flag) => Object.hasOwn(args.values, flag));
  if (meaningless.length) problems.push(`${meaningless.join(', ')} mean nothing without --execute.`);
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/undo-demo-people.mjs for the forms of this command.');
  process.exit(2);
}
const refuse = (reasons) => {
  console.error(`REFUSED. Nothing was deleted:\n  - ${reasons.join('\n  - ')}`);
  process.exit(1);
};

const run = readAddRun(value('--run'), project);
if (run.problems.length) refuse(run.problems);
const { db, auth } = openAccountsAndDatabase(project);
const undo = await planUndo({ db, auth, plan: run.plan });
console.log(JSON.stringify({ project, district: run.plan.district, plan: run.plan.fingerprint, counts: undo.counts }, null, 2));
if (undo.problems.length) refuse(undo.problems);
if (!undo.batches.length) {
  console.log('Nothing of that run is there: there is nothing to take back.');
  process.exit(0);
}
const confirmation = `REMOVE ${undo.counts.teachers + undo.counts.students} DEMO PEOPLE FROM ${run.plan.district}`;
if (!execute) {
  console.log(`\nUNDO FINGERPRINT for project ${project}: ${undo.fingerprint}`);
  console.log(`Dry run: nothing was deleted. To take them back, add --execute --confirm-project ${project} --plan ${undo.fingerprint} --operator-email <your email> --operator "<your full name>" --confirm "${confirmation}" --out <new-directory>.`);
  process.exit(0);
}
if (value('--plan') !== undo.fingerprint) refuse(['--plan does not match what would be taken back now: run the dry run again and read it.']);
if (value('--confirm') !== confirmation) refuse([`--confirm must be typed exactly: "${confirmation}".`]);
fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
let receipt;
try {
  receipt = await runUndo({
    db, auth, plan: run.plan, undo, outDir, operatorEmail: normalizeEmail(value('--operator-email')), serverTime: firestoreValues().FieldValue.serverTimestamp(),
    operator: `${value('--operator')} (${machineUser() || 'unknown machine user'})`, tool: toolVersion('scripts/undo-demo-people.mjs'),
  });
} catch (error) {
  console.error(`STOPPED: ${error.message}\nThe classes already taken back stay taken back. Run the dry run again to see what is left.`);
  process.exit(1);
}
console.log(JSON.stringify(receipt, null, 2));
console.log(`\nTAKEN BACK. Receipt in ${path.join(outDir, UNDO_RECEIPT_FILE)}.`);
if (Object.keys(receipt.namedMeanwhile).length) console.log('NOTE: a record written while this ran names one of them (namedMeanwhile above). Look at it by hand.');
if (receipt.accountsMeanwhile) console.log(`NOTE: ${receipt.accountsMeanwhile} of them were given a sign-in account while this ran, and it is still there: remove it by hand.`);
