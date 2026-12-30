#!/usr/bin/env node
/*
 * TAKE BACK ONE RUN of scripts/clean-up-readiness-records.mjs, from the file it wrote. A field is put back only where
 * it still holds exactly what that run wrote; a record someone has changed since is left, and counted.
 *
 *   node scripts/undo-readiness-clean-up.mjs --from <the run's --out> --project <project-id>
 *       # THE DRY RUN. READS ONLY, and writes no file. Record ids only, then the count and a code.
 *
 *   ... the same command ... --execute --confirm-project <project-id> --count <n> --plan <code> \
 *        --operator "<your full name>" --out <new-directory> --i-understand-this-writes [--during-closing]
 *       # WRITES. ONLY THE OWNER RUNS THIS. <n> and <code> are the dry run's own, typed back.
 *
 * Line 22: the server writes the district on an assignment again when it next saves one itself, so an undone record
 * may carry it again later.
 */
import './lib/operatorLoadGuard.mjs';

import { firestoreValues, keepOutputPrivate, machineUser, openDatabase, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { beforeStepFor } from './lib/duringClosing.mjs';
import { UNDO_STATES, applyUndo, planUndo, readRun } from './lib/readinessCleanUp.mjs';
import { WRITE_FLAGS, WRITE_VALUES, typedBackProblem, writeFlagProblems } from './lib/readinessCleanUpCli.mjs';

const args = readArguments(process.argv.slice(2), { flags: [...WRITE_FLAGS], values: ['--from', '--project', ...WRITE_VALUES] });
const project = args.values['--project'] ?? '';
const problems = [...args.problems];
keepOutputPrivate();
if (!args.values['--from']) problems.push('--from <directory> is needed: the --out of the run to take back.');
if (!project) problems.push('--project <project-id> is needed, typed out.');
problems.push(...writeFlagProblems(args, { project }));
const run = args.values['--from'] ? readRun(args.values['--from']) : { problems: [] };
problems.push(...run.problems);
if (run.receipt && project && run.receipt.project !== project) problems.push(`That run was for project "${run.receipt.project}": the same must be typed.`);
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read from the database or written. See the top of scripts/undo-readiness-clean-up.mjs for the two forms of this command.');
  process.exit(2);
}

let writing = false;
try {
  const { db } = openDatabase(project);
  const plan = await planUndo({ db, run });
  if (args.flags.has('--execute')) {
    const refused = typedBackProblem(args, { count: plan.restore.length, code: plan.code });
    if (refused) throw new Error(refused);
    if (!plan.restore.length) throw new Error('There is nothing to put back.');
    const beforeStep = beforeStepFor({ db, duringClosing: args.flags.has('--during-closing') });
    if (beforeStep) await beforeStep();
    writing = true;
    const receipt = await applyUndo({
      db, run, plan, beforeStep, outDir: args.values['--out'], deleteField: firestoreValues().FieldValue.delete(),
      operator: `${args.values['--operator']} (${machineUser() || 'unknown machine user'})`, tool: toolVersion('scripts/undo-readiness-clean-up.mjs'),
    });
    const { changed, left, stoppedBecause } = receipt.result;
    console.log(`${stoppedBecause ? 'NOT COMPLETE' : 'DONE'}: line ${run.receipt.line}, ${changed} of ${plan.restore.length} put back.`);
    Object.entries(left).forEach(([why, count]) => console.log(`  left as they are: ${count} (${why}).`));
    if (stoppedBecause) console.error(`It stopped: ${stoppedBecause}`);
    process.exit(stoppedBecause ? 1 : 0);
  }
  console.log(`DRY RUN. Nothing is changed. Project ${project}, readiness line ${run.receipt.line}.\n`);
  plan.entries.forEach((entry) => console.log(`${entry.state === 'restore' ? 'WOULD PUT BACK' : 'LEFT'} ${entry.path}: ${Object.keys(entry.set).join(', ')} (${UNDO_STATES[entry.state]})`));
  console.log('');
  Object.entries(UNDO_STATES).forEach(([state, words]) => {
    const count = plan.entries.filter((entry) => entry.state === state).length;
    if (count) console.log(`${String(count).padStart(6)}  ${words}`);
  });
  console.log(`\nWOULD PUT BACK: ${plan.restore.length}. CODE: ${plan.code}`);
  console.log('Dry run: nothing was changed, and no file was written.');
} catch (error) {
  console.error(`REFUSED or stopped: ${String(error?.message ?? error).split('\n')[0].slice(0, 300)}`);
  console.error(writing ? 'Some records may already be changed: the directory given to --out says which. Run the dry run again.' : 'No change was made by this command.');
  process.exit(1);
}
