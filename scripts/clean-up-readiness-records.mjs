#!/usr/bin/env node
/*
 * PUT RIGHT THE RECORDS BEHIND READINESS LINE 12, 19 OR 22, where the platform's own rule gives one answer
 * (scripts/lib/readinessRecords.mjs says which, and why the rest are left for a person). It deletes nothing.
 *
 *   node scripts/clean-up-readiness-records.mjs --line 12|19|22 --project <project-id> --district <id> [--kinds <a,b>]
 *       # THE DRY RUN. READS ONLY, and writes no file. Prints each record that would change, by its id only, with
 *       # the names of the fields (never what they hold), then the count and a code. For lines 12 and 19 the ids are
 *       # student ids: do not send that list to anyone.
 *       # --kinds: only these kinds, as scripts/count-readiness-records.mjs names them. All that can be put right
 *       # without it.
 *
 *   ... the same command ... --execute --confirm-project <project-id> --count <n> --plan <code> \
 *        --operator "<your full name>" --out <new-directory> --i-understand-this-writes [--during-closing]
 *       # WRITES. ONLY THE OWNER RUNS THIS. <n> and <code> are the dry run's own, typed back: it reads everything
 *       # again and refuses if either is no longer true. Each record is judged once more as it is written.
 *       # <new-directory> gets the file scripts/undo-readiness-clean-up.mjs takes the run back from.
 *
 * --during-closing: work only while MathMaster is closed for data work (scripts/lib/duringClosing.mjs).
 */
import './lib/operatorLoadGuard.mjs';

import { keepOutputPrivate, machineUser, openAccountsAndDatabase, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { beforeStepFor } from './lib/duringClosing.mjs';
import { applyChanges } from './lib/readinessCleanUp.mjs';
import { WRITE_FLAGS, WRITE_VALUES, typedBackProblem, writeFlagProblems } from './lib/readinessCleanUpCli.mjs';
import { LINE_NUMBERS, READINESS_LINES, countText, curableKinds, districtProblem, planChanges, readReadinessRecords } from './lib/readinessRecords.mjs';

const args = readArguments(process.argv.slice(2), { flags: [...WRITE_FLAGS], values: ['--line', '--project', '--district', '--kinds', ...WRITE_VALUES] });
const execute = args.flags.has('--execute');
const project = args.values['--project'] ?? '';
const district = args.values['--district'] ?? '';
const line = args.values['--line'];
const problems = [...args.problems];
keepOutputPrivate();
if (!LINE_NUMBERS.includes(line)) problems.push(`--line is needed, one of ${LINE_NUMBERS.join(', ')}.`);
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(district)) problems.push('--district <id> is needed: lowercase letters, digits and hyphens.');
let kinds = LINE_NUMBERS.includes(line) ? curableKinds(line) : [];
if (args.values['--kinds'] !== undefined) {
  const asked = args.values['--kinds'].split(',').map((name) => name.trim());
  const unknown = asked.filter((name) => !kinds.includes(name));
  if (unknown.length) problems.push(`--kinds ${unknown.join(', ')}: the clean-up can put right only ${kinds.join(', ') || '(give --line first)'}.`);
  kinds = kinds.filter((name) => asked.includes(name));
}
problems.push(...writeFlagProblems(args, { project }));
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/clean-up-readiness-records.mjs for the two forms of this command.');
  process.exit(2);
}

let writing = false;
try {
  const { db, auth } = openAccountsAndDatabase(project);
  const problem = await districtProblem(db, district);
  if (problem) throw new Error(problem);
  const read = await readReadinessRecords({ db, auth, line, district });
  const { changes, code } = planChanges(read, { project, kinds });
  if (execute) {
    const refused = typedBackProblem(args, { count: changes.length, code });
    if (refused) throw new Error(refused);
    if (!changes.length) throw new Error('There is nothing to change.');
    const beforeStep = beforeStepFor({ db, duringClosing: args.flags.has('--during-closing') });
    if (beforeStep) await beforeStep();
    const outDir = args.values['--out'];
    writing = true;
    const receipt = await applyChanges({
      db, read, changes, project, kinds, code, outDir, beforeStep,
      operator: `${args.values['--operator']} (${machineUser() || 'unknown machine user'})`, tool: toolVersion('scripts/clean-up-readiness-records.mjs'),
    });
    const { changed, left, stoppedBecause } = receipt.result;
    console.log(`${stoppedBecause ? 'NOT COMPLETE' : 'DONE'}: line ${line}, ${changed} of ${changes.length} changed.`);
    Object.entries(left).forEach(([why, count]) => console.log(`  left as they were: ${count} (${why}). Run the dry run again for these.`));
    if (stoppedBecause) console.error(`It stopped: ${stoppedBecause}`);
    console.log(`To take this back: node scripts/undo-readiness-clean-up.mjs --from ${outDir} --project ${project}`);
    console.log(`Keep ${outDir}: it is the only way back, and it is private.`);
    process.exit(stoppedBecause ? 1 : 0);
  }
  console.log(`DRY RUN. Nothing is changed. Project ${project}, district ${district}.\n`);
  changes.forEach((change) => console.log(`WOULD CHANGE ${change.path}: ${Object.keys(change.set).join(', ')}${change.from ? ` from classes/${change.from}` : ''} (${change.kind})`));
  if (changes.length) console.log(READINESS_LINES[line].collection === 'grades' ? '\nThe list above holds student ids: keep it to yourself. What is below may be sent.\n' : '');
  console.log(countText(read));
  console.log(`\nWOULD CHANGE: ${changes.length} (kinds: ${kinds.join(', ')}). CODE: ${code}`);
  console.log('Dry run: nothing was changed, and no file was written.');
} catch (error) {
  console.error(`REFUSED or stopped: ${String(error?.message ?? error).split('\n')[0].slice(0, 300)}`);
  console.error(writing ? 'Some records may already be changed: the directory given to --out says which. Run the dry run again.' : 'No change was made by this command.');
  process.exit(1);
}
