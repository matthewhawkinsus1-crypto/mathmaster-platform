#!/usr/bin/env node
/*
 * COUNT THE STORED QUESTIONS A TOOL WOULD ANSWER WITH ITS OWN EXAMPLE. READ ONLY.
 * (TOOL-SAMPLE-NEVER-GRADED; scripts/lib/toolDataGapsReport.mjs)
 *
 * When a question's numbers are missing, or sit in a field the tool does not
 * read, the tool shows and marks its built-in example instead. This counts the
 * questions stored that way, and three neighbours, each by itself:
 *   WRONG    the tool does not get the question's numbers;
 *   WRONG    a number line drawn over the author's numbers;
 *   LOOK AT  one number left out, so the tool uses its agreed value (h = 0).
 *            Most are meant that way. These are not known to be wrong;
 *   CANNOT TELL  a line stored with slope 1 or intercept 0. Import writes
 *            those when the number is left out, so y = 2x is counted too.
 *
 *   node scripts/report-tool-data-gaps.mjs --project <project-id> --confirm-project <project-id>
 *       # Reads the stored lessons (assignments) and the unfinished authoring
 *       # drafts, only the fields that hold them. Prints COUNTS ONLY, by district: no
 *       # title, no id, no question text, no person. No student record is read.
 *       # NOT read: the Weekly Path bank (pathQuestionBank).
 *
 *   [--page-size <n>]   lessons read at a time (default 100, at most 500)
 *
 * It writes nothing, to the database or to a file, in any form of the command:
 * there is no --execute and no --out.
 *
 * The list of what each tool reads (functions/shared/toolQuestionData*.mjs)
 * also describes the authoring checks and the refusal built on it. Those are a
 * separate patch: this command needs neither.
 *
 * Run only by the owner, or the one person the owner names.
 */
import './lib/operatorLoadGuard.mjs';
import { firestoreValues, openDatabase, readArguments } from './lib/districtDataCli.mjs';
import { DEFAULT_PAGE_SIZE, countLines, gatherToolDataGaps } from './lib/toolDataGapsReport.mjs';

const HELP = 'See the top of scripts/report-tool-data-gaps.mjs for this command. It only reads.';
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
  const report = await gatherToolDataGaps({ db, documentIdField: firestoreValues().FieldPath.documentId(), pageSize });
  console.log(`READ ONLY. Stored lessons of project "${project}". The Weekly Path bank is not read. Nothing was written.\n`);
  countLines(report).forEach((text) => console.log(text));
  process.exit(0);
} catch (error) {
  console.error(`Stopped: ${error.message}`);
  console.error('Nothing was written. No count was finished.');
  process.exit(1);
}
