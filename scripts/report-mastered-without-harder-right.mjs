#!/usr/bin/env node
/*
 * COUNT THE STORED "MASTERED" SKILLS WITH NO RIGHT ANSWER TO A HARDER QUESTION
 * (DOK 3). READ ONLY. (scripts/lib/masteredWithoutHarderRight.mjs;
 * docs/handoffs/lanes/mastered-needs-right.md.)
 *
 *   node scripts/report-mastered-without-harder-right.mjs --project <project-id> --confirm-project <project-id>
 *       # Reads every stored mastery record; for a student with a Mastered
 *       # skill, their evidence; and every student's grades and assignments,
 *       # to build their screens with the rule off and on.
 *       # Counts (1) stored Mastered skills with and without a right harder
 *       # answer, and (2) skills that will stop showing as Mastered on the
 *       # day the rule is switched on.
 *       # Prints COUNTS ONLY: no student, no skill, no name.
 *
 *   [--page-size <n>]   records read at a time (default 100, at most 500)
 *
 * It writes nothing to the database and no file, in any form of the command:
 * there is no --execute and no --out.
 *
 * Run only by the owner, or the one person the owner names.
 */
import './lib/operatorLoadGuard.mjs';
import { createRequire } from 'node:module';

import { firestoreValues, openDatabase, readArguments } from './lib/districtDataCli.mjs';
import { DEFAULT_PAGE_SIZE, countLines, gatherMasteredWithoutHarderRight, gatherSwitchOnDay, switchOnLines } from './lib/masteredWithoutHarderRight.mjs';

const HELP = 'See the top of scripts/report-mastered-without-harder-right.mjs for the form of this command. It only reads.';
if (process.argv.includes('--help')) {
  console.log(HELP);
  process.exit(0);
}
const args = readArguments(process.argv.slice(2), { values: ['--project', '--confirm-project', '--page-size'] });
const project = args.values['--project'] ?? '';
const problems = [...args.problems];
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (project && args.values['--confirm-project'] !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time. This reads every mastery record of it.');
const pageSize = args.values['--page-size'] === undefined ? DEFAULT_PAGE_SIZE : Number(args.values['--page-size']);
if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 500) problems.push('--page-size must be a whole number from 1 to 500.');
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error(`\nNothing was read or written. ${HELP}`);
  process.exit(2);
}

try {
  const functionsRequire = createRequire(new URL('../functions/package.json', import.meta.url));
  const helpers = functionsRequire('./lib/mathPath.js');
  const { db } = openDatabase(project);
  const reading = { db, documentId: firestoreValues().FieldPath.documentId(), pageSize };
  const report = await gatherMasteredWithoutHarderRight({ ...reading, helpers });
  const switchOn = await gatherSwitchOnDay(reading);
  console.log(`READ ONLY. Stored mastery records of project "${project}". Nothing was written.\n`);
  [...countLines(report), '', ...switchOnLines(switchOn)].forEach((line) => console.log(line));
  process.exit(0);
} catch (error) {
  console.error(`Stopped: ${error.message}`);
  console.error('Nothing was written, and no count is given: not every record was read.');
  process.exit(1);
}
