#!/usr/bin/env node
/*
 * COUNT THE STORED "SOLVE FOR A LETTER" QUESTIONS WITH NO KEY. READ ONLY.
 * (SOLVELITERAL-KEEPS-ITS-KEY; scripts/lib/literalKeysReport.mjs)
 *
 * The V5 import stored the author's answer where no grader looks, so every
 * answer to such a question was marked wrong. New imports are right; this
 * counts the questions already stored. It repairs nothing.
 *
 *   node scripts/report-literal-questions-without-a-key.mjs --project <project-id> --confirm-project <project-id>
 *       # Reads the stored lessons (assignments), only the fields that hold
 *       # their questions. Prints COUNTS ONLY, by district: no title, no id,
 *       # no question text, no person. No student record is read.
 *
 *   [--page-size <n>]   lessons read at a time (default 100, at most 500)
 *
 * It writes nothing, to the database or to a file, in any form of the command:
 * there is no --execute and no --out.
 *
 * Run only by the owner, or the one person the owner names.
 */
import './lib/operatorLoadGuard.mjs';
import { firestoreValues, openDatabase, readArguments } from './lib/districtDataCli.mjs';
import { DEFAULT_PAGE_SIZE, countLines, gatherLiteralKeys } from './lib/literalKeysReport.mjs';

const HELP = 'See the top of scripts/report-literal-questions-without-a-key.mjs for this command. It only reads.';
if (process.argv.includes('--help')) {
  console.log(HELP);
  process.exit(0);
}
const args = readArguments(process.argv.slice(2), { values: ['--project', '--confirm-project', '--page-size'] });
const project = args.values['--project'] ?? '';
const problems = [...args.problems];
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (project && args.values['--confirm-project'] !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time. This reads every stored lesson of it.');
let pageSize = DEFAULT_PAGE_SIZE;
if (args.values['--page-size'] !== undefined) {
  if (!/^\d+$/.test(args.values['--page-size']) || Number(args.values['--page-size']) < 1 || Number(args.values['--page-size']) > 500) problems.push('--page-size must be a whole number from 1 to 500.');
  else pageSize = Number(args.values['--page-size']);
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error(`\nNothing was read or written. ${HELP}`);
  process.exit(2);
}

try {
  const { db } = openDatabase(project);
  const report = await gatherLiteralKeys({ db, documentIdField: firestoreValues().FieldPath.documentId(), pageSize });
  console.log(`READ ONLY. Stored lessons of project "${project}". Nothing was written.\n`);
  countLines(report).forEach((text) => console.log(text));
  process.exit(0);
} catch (error) {
  console.error(`Stopped: ${error.message}`);
  console.error('Nothing was written. No count was finished.');
  process.exit(1);
}
