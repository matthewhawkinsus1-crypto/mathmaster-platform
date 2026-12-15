#!/usr/bin/env node
/*
 * ASSIGNMENTS SAVED WITH A MODELING LAB'S ANSWER ON THE QUESTION. A READ-ONLY REPORT.
 * (The owner's decision 74; docs/plans/2026-12-13-modeling-lab-evaluation-lost.md;
 * the audit of the fix, 2026-12-15.)
 *
 *   node scripts/report-lab-answers-on-questions.mjs --project <id> [--assignment <id>]... [--page-size <n>]
 *
 * Since decision 74 a lab's answer (its `evaluation`, or the objective or
 * target criteria a lab's answer is read from) is kept only in
 * modelingLabDefinitions/<labId>, which no student reads. An assignment saved
 * before the fix can still carry it on the question itself, where a student's
 * device receives it. This lists those assignments, so the owner can decide
 * about republishing them. It changes nothing: republishing is a person's.
 *
 * For each such assignment it prints: its id, its title, its teacher (each
 * assigned class's teacher of record), how many classes it is assigned to,
 * whether it is archived, and for each lab with its answer on the question,
 * the question's number, the lab's title, where the answer sits (its
 * sections, the stale flat `questions` copy a V5 save leaves behind, or both),
 * and how many students have a recorded attempt at that lab (a grade the
 * answer was used for). IT NEVER PRINTS THE ANSWER: no value of the private
 * half is in any line.
 *
 * A COUNT THE PROJECT REFUSES (it asks for an index) never shortens the list:
 * every assignment is found before anything is counted; counting stops, the
 * counts not made say "not counted", the report says INCOMPLETE first and
 * last, and the tool exits 3. It deploys nothing; an index is the owner's.
 *
 * It has no write mode: no --execute, no repair, no output file, and no
 * Firestore write anywhere in this file (tests/platform/labAnswersReport.test.mjs
 * runs it against a database that throws on any write and reads the source;
 * tests/rules/labAnswersReportTool.test.mjs runs the real tool against a seeded
 * emulator).
 *
 * READS. `assignments`, paged by id (or the ids named with --assignment), only
 * the fields in ASSIGNMENT_FIELDS (a field mask): the per-student fields an
 * assignment can carry are never read. For a listed assignment only: its
 * classes' `teacherOfRecord` (a field mask), and a COUNT of its lab attempt
 * ledgers in `modelingLabSubmissions` (an aggregation: no attempt, and no
 * student's id, is read).
 *
 * The backend is the one opener's (scripts/lib/districtDataCli.mjs): with no
 * emulator variable, the live project, with the operator's own credentials;
 * with one, the emulator only, and a `demo-` project. Any mix is refused
 * before anything opens.
 */

import './lib/operatorLoadGuard.mjs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { labCarriesPrivateHalf } from '../src/platform/labs/privateLabDefinitions.js';
import { openDatabase, readArguments } from './lib/districtDataCli.mjs';

export const REPORT_VERSION = 2;
export const PAGE_SIZE = 200;
/** The only fields read from an assignment (a field mask on every read). */
export const ASSIGNMENT_FIELDS = Object.freeze(['title', 'assignedClassIds', 'archived', 'sections', 'questions']);
/** The only field read from a class. */
export const CLASS_FIELDS = Object.freeze(['teacherOfRecord']);
/** Where a question keeps its lab (privateLabDefinitions.js reads the same three). */
export const LAB_KEYS = Object.freeze(['labDefinition', 'lab', 'modeling']);
/** The kind of the one ledger a student's attempts at a lab keep (mathPathFunctions.js, submitModelingLab). */
export const ATTEMPT_LEDGER_KIND = 'modelingLabAttemptLedger';

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? '').trim();

/**
 * Where a lab's answer sits on a stored assignment. A V5 assignment keeps its
 * questions in `sections`; an older one in a flat `questions` list. A V5 save
 * writes `sections` and never deletes `questions`
 * (canonicalV5PersistencePatch), so an older assignment later saved as V5
 * keeps its old flat copy, which a student's device still receives with the
 * rest of the document: that copy is read too.
 */
export const ANSWER_WHERE = Object.freeze({
  SECTIONS: 'sections',
  STALE_QUESTIONS: 'stale questions',
  BOTH: 'both',
  QUESTIONS: 'questions',
});

/** The labs among `questions` that carry their answer, numbered in that list. */
const labsAmong = (questions) => questions.flatMap((question, index) => {
  if (!isObject(question)) return [];
  const lab = LAB_KEYS.map((key) => question[key]).find(labCarriesPrivateHalf);
  if (!lab) return [];
  return [{ questionNumber: index + 1, labId: clean(lab.labId) || null, labTitle: clean(lab.title) || null }];
});

/** One lab, in either list: its id, else its title; a lab with neither is never taken for another. */
const sameLab = (a, b) => {
  const of = (lab) => lab.labId || (lab.labTitle ? `title:${lab.labTitle}` : null);
  return of(a) !== null && of(a) === of(b);
};

/**
 * The labs of one stored assignment that carry their answer on a question,
 * as { questionNumber, labId, labTitle, where }. Both lists are read and
 * joined: `where` is ANSWER_WHERE.SECTIONS, STALE_QUESTIONS (only in the flat
 * copy a V5 save left behind), BOTH, or QUESTIONS (an older assignment with no
 * sections). A question's number is its place in the list it was found in
 * (in sections, numbered across them). Pure. Carries nothing of the answer.
 */
export const labsWithAnswerOnQuestion = (assignment) => {
  const inFlat = labsAmong(list(assignment?.questions));
  if (!list(assignment?.sections).length) return inFlat.map((lab) => ({ ...lab, where: ANSWER_WHERE.QUESTIONS }));
  const labs = labsAmong(list(assignment.sections).flatMap((section) => list(section?.questions)))
    .map((lab) => ({ ...lab, where: ANSWER_WHERE.SECTIONS }));
  inFlat.forEach((lab) => {
    const same = labs.find((entry) => entry.where === ANSWER_WHERE.SECTIONS && sameLab(entry, lab));
    if (same) same.where = ANSWER_WHERE.BOTH;
    else labs.push({ ...lab, where: ANSWER_WHERE.STALE_QUESTIONS });
  });
  return labs;
};

/** An assignment with sections that also keeps a (non-empty) flat questions list: the copy a V5 save left behind. */
export const hasStaleFlatCopy = (assignment) => list(assignment?.sections).length > 0 && list(assignment?.questions).length > 0;

/** The words for where a lab's answer sits. */
export const answerWhereWords = (where) => ({
  [ANSWER_WHERE.SECTIONS]: 'in its sections',
  [ANSWER_WHERE.STALE_QUESTIONS]: 'in the stale flat questions copy only',
  [ANSWER_WHERE.BOTH]: 'in its sections and in the stale flat questions copy',
  [ANSWER_WHERE.QUESTIONS]: 'in its flat questions list (an assignment from before sections)',
})[where] || where;

async function* pagedDocuments(query, pageSize) {
  let last = null;
  for (;;) {
    let page = query.limit(pageSize);
    if (last) page = page.startAfter(last);
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await page.get();
    for (const doc of snapshot.docs) yield doc;
    if (snapshot.docs.length < pageSize) return;
    last = snapshot.docs[snapshot.docs.length - 1];
  }
}

/** The teachers of record of the classes named, sorted, each once. */
const teachersOf = async (db, classIds) => {
  if (!classIds.length) return [];
  const snapshots = await db.getAll(...classIds.map((id) => db.collection('classes').doc(id)), { fieldMask: [...CLASS_FIELDS] });
  return [...new Set(snapshots.filter((snapshot) => snapshot.exists).map((snapshot) => clean(snapshot.data()?.teacherOfRecord)).filter(Boolean))].sort();
};

/**
 * A count the project refused because it wants an index for it (Firestore's
 * FAILED_PRECONDITION, "The query requires an index", with a link to create
 * it). The three equality filters below are normally served without one; a
 * project may still answer this way.
 */
export const isMissingIndexError = (error) => Number(error?.code) === 9
  || /FAILED_PRECONDITION/.test(String(error?.code ?? ''))
  || /requires an index/i.test(String(error?.message ?? ''));

/** How many students have a recorded attempt at one lab of one assignment: a count, no attempt read. */
const studentsWithAttempts = async (db, assignmentId, labId) => {
  if (!labId) return 0;
  const counted = await db.collection('modelingLabSubmissions')
    .where('kind', '==', ATTEMPT_LEDGER_KIND)
    .where('assignmentId', '==', assignmentId)
    .where('labId', '==', labId)
    .count()
    .get();
  return Number(counted.data()?.count) || 0;
};

/**
 * The report. `db` is a Firestore (Admin SDK); only collection/doc/where/
 * orderBy/select/limit/startAfter/get, count and getAll (with a fieldMask)
 * are used. Nothing is written.
 */
export const runLabAnswersReport = async ({
  db, assignmentIds = [], pageSize = PAGE_SIZE, documentIdField = '__name__',
} = {}) => {
  const found = [];
  const missing = [];
  let read = 0;
  // Assignments with sections that still keep a flat questions copy, answer or
  // not: today's mastery, late-pass, path and rigor readers read that copy
  // (docs/plans/2026-12-15-stale-flat-questions-finding.md). Counted only.
  let staleFlatCopies = 0;
  const consider = (id, data) => {
    read += 1;
    if (hasStaleFlatCopy(data)) staleFlatCopies += 1;
    const labs = labsWithAnswerOnQuestion(data || {});
    if (labs.length) found.push({ id, data: data || {}, labs });
  };
  if (assignmentIds.length) {
    const snapshots = await db.getAll(...assignmentIds.map((id) => db.collection('assignments').doc(id)), { fieldMask: [...ASSIGNMENT_FIELDS] });
    snapshots.forEach((snapshot, index) => {
      if (snapshot.exists) consider(snapshot.id, snapshot.data());
      else missing.push(assignmentIds[index]);
    });
  } else {
    const ordered = db.collection('assignments').orderBy(documentIdField).select(...ASSIGNMENT_FIELDS);
    for await (const doc of pagedDocuments(ordered, pageSize)) consider(doc.id, doc.data());
  }
  found.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  // Every assignment carrying an answer is found before anything is counted,
  // so a count the project refuses never shortens the list: counting stops,
  // and what was not counted says so (`studentsWithAttempts: null`).
  let countRefused = null;
  const assignments = [];
  for (const { id, data, labs } of found) {
    const classIds = [...new Set(list(data.assignedClassIds).map(clean).filter(Boolean))];
    // eslint-disable-next-line no-await-in-loop
    const teachers = await teachersOf(db, classIds);
    const withCounts = [];
    for (const lab of labs) {
      let studentsWithAttemptsCount = null;
      if (!countRefused) {
        try {
          // eslint-disable-next-line no-await-in-loop
          studentsWithAttemptsCount = await studentsWithAttempts(db, id, lab.labId);
        } catch (error) {
          if (!isMissingIndexError(error)) throw error;
          countRefused = { assignmentId: id, message: String(error?.message || error) };
        }
      }
      withCounts.push({ ...lab, studentsWithAttempts: studentsWithAttemptsCount });
    }
    const counted = withCounts.every((lab) => lab.studentsWithAttempts !== null);
    assignments.push({
      assignmentId: id,
      title: clean(data.title) || null,
      teachers,
      classCount: classIds.length,
      archived: data.archived === true,
      // true or false once every lab is counted; null when a count is missing.
      anyStudentGraded: withCounts.some((lab) => lab.studentsWithAttempts > 0) ? true : (counted ? false : null),
      labs: withCounts,
    });
  }
  return {
    tool: 'report-lab-answers-on-questions',
    version: REPORT_VERSION,
    readOnly: true,
    // false when the project refused a count: the list of assignments is whole, their counts are not.
    complete: !countRefused,
    countRefused,
    assignmentsRead: read,
    staleFlatCopies,
    missingAssignments: missing,
    assignments,
  };
};

/** The words a report that is not complete starts and ends with. */
export const INCOMPLETE_HEADING = 'INCOMPLETE: the project refused to count students\' lab attempts (it asks for an index). Every assignment below was found, but the student counts after the refusal are missing. Nothing was deployed or changed; see --help.';

/** The report in lines, for a person. No answer is in any of them. */
export const describeLabAnswersReport = (report) => {
  const lines = [];
  if (report.complete === false) {
    lines.push(INCOMPLETE_HEADING);
    lines.push(`  The project said: ${report.countRefused?.message ?? '(no message)'}`);
  }
  lines.push(`Assignments read: ${report.assignmentsRead}.`);
  if (Number.isInteger(report.staleFlatCopies)) {
    lines.push(`Of them, with sections that still keep an older flat questions copy (with or without a lab's answer): ${report.staleFlatCopies}. Today's mastery, late-pass, path and rigor screens read that copy; see the owner finding of 2026-12-15.`);
  }
  if (report.missingAssignments.length) lines.push(`Named but not found: ${report.missingAssignments.join(', ')}.`);
  if (!report.assignments.length) {
    lines.push('None carries a modeling lab\'s answer on a question.');
    return lines;
  }
  const graded = report.assignments.filter((entry) => entry.anyStudentGraded === true).length;
  const unknown = report.assignments.filter((entry) => entry.anyStudentGraded === null).length;
  lines.push(`${report.assignments.length} carry a modeling lab's answer on a question, where students' devices receive it; ${graded} of them have students with a recorded lab grade${unknown ? `, and for ${unknown} that is not known (not counted)` : ''}.`);
  report.assignments.forEach((entry) => {
    lines.push('');
    lines.push(`${entry.assignmentId}  "${entry.title ?? '(no title)'}"${entry.archived ? '  (archived)' : ''}`);
    lines.push(`  teacher: ${entry.teachers.length ? entry.teachers.join(', ') : '(no class with a teacher of record)'}`);
    lines.push(`  classes: ${entry.classCount}`);
    lines.push(`  students with a recorded lab grade: ${entry.anyStudentGraded === null ? 'not known (not counted)' : (entry.anyStudentGraded ? 'yes' : 'no')}`);
    entry.labs.forEach((lab) => {
      const attempts = lab.studentsWithAttempts === null
        ? 'students with a recorded attempt not counted'
        : `${lab.studentsWithAttempts} student${lab.studentsWithAttempts === 1 ? '' : 's'} with a recorded attempt`;
      lines.push(`  Question ${lab.questionNumber}: lab "${lab.labTitle ?? '(no title)'}", answer ${answerWhereWords(lab.where)}, ${attempts}`);
    });
  });
  if (report.complete === false) {
    lines.push('');
    lines.push(INCOMPLETE_HEADING);
  }
  return lines;
};

/** 0 for a whole report; 3 for one the project refused to count: an incomplete report never exits as a whole one. */
export const exitCodeFor = (report) => (report?.complete === false ? 3 : 0);

// --- the command ----------------------------------------------------------------

const USAGE = `Usage: node scripts/report-lab-answers-on-questions.mjs --project <id> [options]

Read-only. Lists the assignments saved with a modeling lab's answer on a
question (before decision 74), with each one's teacher, class count and
whether any student has a recorded lab grade. It never prints the answer and
writes nothing: no Firestore write and no file.

  --project <id>      Firebase project (your own Google credentials; a viewer role is enough)
  --assignment <id>   only this assignment (repeatable; default every assignment)
  --page-size <n>     assignments per read (default ${PAGE_SIZE})

Each lab says where its answer sits: in the assignment's sections, in the
stale flat questions copy an older assignment kept when it was saved as V5,
in both, or in the flat list of an assignment from before sections.

If the project answers the student count with "The query requires an index"
and a link: the report still lists every assignment it found, marks the
counts it could not make "not counted", says INCOMPLETE at the top and the
bottom, and exits with code 3. This tool deploys nothing and creates no index.
Whether to create that index (the link, or firestore.indexes.json and a
deploy) is the owner's decision; run the report again afterwards for the
counts. The list of assignments is whole either way.`;

export const parseLabAnswersArgs = (argv) => {
  if (argv.includes('--help') || argv.includes('-h')) return { help: true, problems: [] };
  const found = readArguments(argv, { values: ['--project', '--page-size'], repeated: ['--assignment'] });
  const problems = [...found.problems];
  const project = found.values['--project'];
  if (!project) problems.push('--project is required: the project is always typed out.');
  const pageSize = found.values['--page-size'] === undefined ? PAGE_SIZE : Number(found.values['--page-size']);
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 500) problems.push('--page-size must be a whole number from 1 to 500.');
  return { help: false, problems, project, pageSize, assignmentIds: [...new Set(found.lists['--assignment'])] };
};

const main = async () => {
  const options = parseLabAnswersArgs(process.argv.slice(2));
  if (options.help) {
    console.log(USAGE);
    return;
  }
  if (options.problems.length) {
    console.error(`${options.problems.join('\n')}\n\n${USAGE}`);
    process.exitCode = 2;
    return;
  }
  const { db } = openDatabase(options.project);
  console.log('Modeling labs with their answer on the question (decision 74) — READ ONLY: nothing is written.');
  const report = await runLabAnswersReport({ db, assignmentIds: options.assignmentIds, pageSize: options.pageSize });
  console.log(describeLabAnswersReport(report).join('\n'));
  console.log('\nNothing was written to the database, and no file was written.');
  process.exitCode = exitCodeFor(report);
};

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(`report-lab-answers-on-questions: ${error?.message || error}`);
    process.exitCode = 1;
  });
}

export const SCRIPT_PATH = fileURLToPath(import.meta.url);
