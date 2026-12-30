#!/usr/bin/env node
/*
 * LIST THE OLD LIVE CHALLENGE RECORDS THAT WERE LEFT OPEN. READ ONLY.
 * (scripts/lib/oldLiveChallengeLobbies.mjs says what makes one old)
 *
 *   node scripts/list-old-live-challenge-lobbies.mjs --project <project-id> --confirm-project <project-id>
 *       # Prints, for each: its id, its age, its state, how many players it
 *       # holds, and why the server has not ended it; then the total.
 *       # No student, class, teacher or game title is read or printed.
 *
 * It writes nothing, to the database or to a file, and NO FLAG MAKES IT: those
 * two are all it takes, and any other argument stops it before it reads.
 *
 * Run only by the owner, or the one person the owner names.
 */
import './lib/operatorLoadGuard.mjs';

import { openDatabase, readArguments } from './lib/districtDataCli.mjs';
import { findOldLobbies, reportLines } from './lib/oldLiveChallengeLobbies.mjs';

const HELP = 'See the top of scripts/list-old-live-challenge-lobbies.mjs. It only reads, and prints a list.';
if (process.argv.includes('--help')) {
  console.log(HELP);
  process.exit(0);
}
const args = readArguments(process.argv.slice(2), { values: ['--project', '--confirm-project'] });
const project = args.values['--project'] ?? '';
const problems = [...args.problems];
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (project && args.values['--confirm-project'] !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time.');
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error(`\nNothing was read or written. ${HELP}`);
  process.exit(2);
}

try {
  const { db } = openDatabase(project);
  const nowMs = Date.now();
  const found = await findOldLobbies({ db, nowMs });
  console.log(`READ ONLY. Old Live Challenge records of project "${project}". Nothing was written.\n`);
  reportLines(found, nowMs).forEach((line) => console.log(line));
  process.exit(0);
} catch (error) {
  console.error(`Stopped: ${error.message}`);
  console.error('Nothing was written, and no list was made.');
  process.exit(1);
}
