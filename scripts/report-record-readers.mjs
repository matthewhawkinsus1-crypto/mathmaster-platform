#!/usr/bin/env node
/*
 * COUNT THE STUDENT RECORDS WHOSE LIST OF READERS IS NOT THE STUDENT'S CURRENT
 * TEACHER. READ ONLY. (scripts/lib/recordReaders.mjs)
 *
 *   node scripts/report-record-readers.mjs --project <project-id> --confirm-project <project-id> --sizes
 *       # First: how many records the count would read, collection by
 *       # collection. Reads none of them.
 *
 *   node scripts/report-record-readers.mjs --project <project-id> --confirm-project <project-id>
 *       # The count. Reads every such record once (its list and whose it is,
 *       # not what it says). Prints NUMBERS ONLY: no student, teacher, class
 *       # or record is named.
 *
 *   [--page-size <n>]   records read at a time (default 500, at most 1000)
 *
 * It writes nothing, in any form of the command: there is no --execute.
 * Rewriting the lists is a separate step, after the owner has seen the counts.
 *
 * Run only by the owner, or the one person the owner names.
 */
import './lib/operatorLoadGuard.mjs';
import { openAccountsAndDatabase, readArguments } from './lib/districtDataCli.mjs';
import { DEFAULT_PAGE_SIZE, countRecordReaders, reportLines, sizesOf } from './lib/recordReaders.mjs';

const HELP = 'See the top of scripts/report-record-readers.mjs for the two forms of this command. It only reads.';
if (process.argv.includes('--help')) {
  console.log(HELP);
  process.exit(0);
}
const args = readArguments(process.argv.slice(2), { flags: ['--sizes'], values: ['--project', '--confirm-project', '--page-size'] });
const sizesOnly = args.flags.has('--sizes');
const project = args.values['--project'] ?? '';
const problems = [...args.problems];
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (project && args.values['--confirm-project'] !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time.');
const pageSize = Number(args.values['--page-size'] ?? DEFAULT_PAGE_SIZE);
if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 1000) problems.push('--page-size must be a whole number from 1 to 1000.');
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error(`\nNothing was read or written. ${HELP}`);
  process.exit(2);
}

try {
  const { db } = openAccountsAndDatabase(project);
  console.log(`READ ONLY. Project "${project}". Nothing is written.\n`);
  if (sizesOnly) {
    const sizes = await sizesOf(db);
    Object.entries(sizes).forEach(([name, count]) => console.log(`${name.padEnd(28)}${String(count).padStart(13)}`));
    console.log(`${'ALL, read once each'.padEnd(28)}${String(Object.values(sizes).reduce((sum, count) => sum + count, 0)).padStart(13)}`);
  } else {
    reportLines(await countRecordReaders(db, { pageSize })).forEach((line) => console.log(line));
  }
  process.exit(0);
} catch (error) {
  console.error(`Stopped: ${error.message}`);
  console.error('Nothing was written. Counts above, if any, are not complete.');
  process.exit(1);
}
