#!/usr/bin/env node
/*
 * COUNT THE RECORDS BEHIND READINESS LINES 12, 19 AND 22, BY KIND. READ ONLY.
 * (scripts/lib/readinessRecords.mjs says what each kind is.)
 *
 *   node scripts/count-readiness-records.mjs --project <project-id> --confirm-project <project-id> --district <id>
 *       [--line 12|19|22]      # one line only; all three without it
 *
 * Prints NUMBERS ONLY: no name, no email, no student or assignment id. It writes nothing, to the database or to a
 * file, and there is no --execute.
 */
import './lib/operatorLoadGuard.mjs';

import { openAccountsAndDatabase, readArguments } from './lib/districtDataCli.mjs';
import { LINE_NUMBERS, countText, districtProblem, readReadinessRecords } from './lib/readinessRecords.mjs';

const args = readArguments(process.argv.slice(2), { values: ['--project', '--confirm-project', '--district', '--line'] });
const project = args.values['--project'] ?? '';
const district = args.values['--district'] ?? '';
const line = args.values['--line'];
const problems = [...args.problems];
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (project && args.values['--confirm-project'] !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time.');
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(district)) problems.push('--district <id> is needed: lowercase letters, digits and hyphens.');
if (line !== undefined && !LINE_NUMBERS.includes(line)) problems.push(`--line is one of ${LINE_NUMBERS.join(', ')}.`);
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/count-readiness-records.mjs.');
  process.exit(2);
}

try {
  const { db, auth } = openAccountsAndDatabase(project);
  const problem = await districtProblem(db, district);
  if (problem) throw new Error(problem);
  console.log(`READ ONLY. Project ${project}, district ${district}. Nothing was changed.`);
  for (const number of line ? [line] : LINE_NUMBERS) {
    // eslint-disable-next-line no-await-in-loop
    console.log(`\n${countText(await readReadinessRecords({ db, auth, line: number, district }))}`);
  }
} catch (error) {
  console.error(`Stopped: ${String(error?.message ?? error).split('\n')[0].slice(0, 300)}`);
  console.error('Nothing was changed.');
  process.exit(1);
}
