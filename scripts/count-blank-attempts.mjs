#!/usr/bin/env node
/*
 * COUNT THE STORED ATTEMPTS THAT ARE AN EMPTY RESPONSE MARKED WRONG. READ ONLY.
 * (scripts/lib/blankAttemptsCount.mjs; docs/handoffs/lanes/blank-submit.md)
 *
 *   node scripts/count-blank-attempts.mjs --project <project-id> --confirm-project <project-id>
 *       # Prints COUNTS ONLY, by district and by kind of activity:
 *       #   - attempts read;
 *       #   - empty responses that were marked wrong;
 *       #   - empty responses that were given some credit;
 *       #   - of those, Step Algebra rewrites submitted untouched (75%).
 *       # No name, student, class or assignment is printed.
 *
 *   [--page-size <n>]   records read at a time (default 300, at most 500)
 *
 * Every number is a floor: only the last counted attempt of a question is
 * stored (the library says what each activity keeps). It writes nothing, to the
 * database or to a file, and there is no --execute. Nothing is repaired or
 * marked again: what to do with the numbers is the owner's decision.
 *
 * Run only by the owner, or the one person the owner names.
 */
import './lib/operatorLoadGuard.mjs';

import { openDatabase, readArguments } from './lib/districtDataCli.mjs';
import { DEFAULT_PAGE_SIZE, countBlankAttempts, countLines } from './lib/blankAttemptsCount.mjs';

const HELP = 'See the top of scripts/count-blank-attempts.mjs. It only reads, and prints counts.';
if (process.argv.includes('--help')) {
  console.log(HELP);
  process.exit(0);
}
const args = readArguments(process.argv.slice(2), { values: ['--project', '--confirm-project', '--page-size'] });
const project = args.values['--project'] ?? '';
const problems = [...args.problems];
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (project && args.values['--confirm-project'] !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time. This reads every stored attempt of it.');
let pageSize = DEFAULT_PAGE_SIZE;
if (args.values['--page-size'] !== undefined) {
  pageSize = Number(args.values['--page-size']);
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 500) problems.push('--page-size must be a whole number from 1 to 500.');
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error(`\nNothing was read or written. ${HELP}`);
  process.exit(2);
}

try {
  const { db } = openDatabase(project);
  const counted = await countBlankAttempts({ db, pageSize });
  console.log(`READ ONLY. Stored attempts of project "${project}". Nothing was written.\n`);
  countLines(counted).forEach((line) => console.log(line));
  console.log('\nEach number is a floor: only the last counted attempt of a question is stored.');
  process.exit(0);
} catch (error) {
  console.error(`Stopped: ${error.message}`);
  console.error('Nothing was written. No count above, if any, is complete.');
  process.exit(1);
}
