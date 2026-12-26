#!/usr/bin/env node
/*
 * COUNT THE ANSWERS THAT REACHED THE SERVER AFTER THEIR WORK HAD CLOSED. READ ONLY.
 * (scripts/lib/lateArrivalsCount.mjs)
 *
 *   node scripts/count-late-arrivals.mjs --project <project-id> --confirm-project <project-id>
 *       # Prints COUNTS ONLY, by district and by kind of activity:
 *       #   - answers counted;
 *       #   - of those, how many arrived after the close, and how late;
 *       #   - of those, how many came after that student opened the solutions.
 *       # No name, student, class or assignment is printed.
 *
 *   [--page-size <n>]   receipts read at a time (default 300, at most 500)
 *
 * Most late arrivals are ordinary: finished offline, sent when the device was
 * back online. It writes nothing, to the database or to a file, and there is
 * no --execute. What to do with the numbers is the owner's decision.
 *
 * Run only by the owner, or the one person the owner names.
 */
import './lib/operatorLoadGuard.mjs';

import { openDatabase, readArguments } from './lib/districtDataCli.mjs';
import { DEFAULT_PAGE_SIZE, countLateArrivals, countLines } from './lib/lateArrivalsCount.mjs';

const HELP = 'See the top of scripts/count-late-arrivals.mjs. It only reads, and prints counts.';
if (process.argv.includes('--help')) {
  console.log(HELP);
  process.exit(0);
}
const args = readArguments(process.argv.slice(2), { values: ['--project', '--confirm-project', '--page-size'] });
const project = args.values['--project'] ?? '';
const problems = [...args.problems];
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (project && args.values['--confirm-project'] !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time. This reads every submission receipt of it.');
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
  const counted = await countLateArrivals({ db, pageSize });
  console.log(`READ ONLY. Submissions of project "${project}". Nothing was written.\n`);
  countLines(counted).forEach((line) => console.log(line));
  console.log('\nA late arrival is not a sign of anything wrong by itself.');
  process.exit(0);
} catch (error) {
  console.error(`Stopped: ${error.message}`);
  console.error('Nothing was written. No count above, if any, is complete.');
  process.exit(1);
}
