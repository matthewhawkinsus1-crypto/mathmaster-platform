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
 * the question's number, the lab's title, and how many students have a
 * recorded attempt at that lab (a grade the answer was used for). IT NEVER
 * PRINTS THE ANSWER: no value of the private half is in any line.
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

export const REPORT_VERSION = 1;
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

/** A stored assignment's questions in the order a teacher numbers them: V5 sections, else the flat list of an older one. */
const questionsOf = (assignment) => (list(assignment?.sections).length
  ? list(assignment.sections).flatMap((section) => list(section?.questions))
  : list(assignment?.questions));

/**
 * The labs of one stored assignment that carry their answer on the question,
 * as { questionNumber, labId, labTitle }. Pure. Carries nothing of the answer.
 */
export const labsWithAnswerOnQuestion = (assignment) => questionsOf(assignment).flatMap((question, index) => {
  if (!isObject(question)) return [];
  const lab = LAB_KEYS.map((key) => question[key]).find(labCarriesPrivateHalf);
  if (!lab) return [];
  return [{ questionNumber: index + 1, labId: clean(lab.labId) || null, labTitle: clean(lab.title) || null }];
});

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
  const consider = (id, data) => {
    read += 1;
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
  const assignments = [];
  for (const { id, data, labs } of found) {
    const classIds = [...new Set(list(data.assignedClassIds).map(clean).filter(Boolean))];
    // eslint-disable-next-line no-await-in-loop
    const teachers = await teachersOf(db, classIds);
    const withCounts = [];
    for (const lab of labs) {
      // eslint-disable-next-line no-await-in-loop
      withCounts.push({ ...lab, studentsWithAttempts: await studentsWithAttempts(db, id, lab.labId) });
    }
    assignments.push({
      assignmentId: id,
      title: clean(data.title) || null,
      teachers,
      classCount: classIds.length,
      archived: data.archived === true,
      anyStudentGraded: withCounts.some((lab) => lab.studentsWithAttempts > 0),
      labs: withCounts,
    });
  }
  assignments.sort((a, b) => (a.assignmentId < b.assignmentId ? -1 : a.assignmentId > b.assignmentId ? 1 : 0));
  return {
    tool: 'report-lab-answers-on-questions',
    version: REPORT_VERSION,
    readOnly: true,
    assignmentsRead: read,
    missingAssignments: missing,
    assignments,
  };
};

/** The report in lines, for a person. No answer is in any of them. */
export const describeLabAnswersReport = (report) => {
  const lines = [`Assignments read: ${report.assignmentsRead}.`];
  if (report.missingAssignments.length) lines.push(`Named but not found: ${report.missingAssignments.join(', ')}.`);
  if (!report.assignments.length) {
    lines.push('None carries a modeling lab\'s answer on a question.');
    return lines;
  }
  const graded = report.assignments.filter((entry) => entry.anyStudentGraded).length;
  lines.push(`${report.assignments.length} carry a modeling lab's answer on a question, where students' devices receive it; ${graded} of them have students with a recorded lab grade.`);
  report.assignments.forEach((entry) => {
    lines.push('');
    lines.push(`${entry.assignmentId}  "${entry.title ?? '(no title)'}"${entry.archived ? '  (archived)' : ''}`);
    lines.push(`  teacher: ${entry.teachers.length ? entry.teachers.join(', ') : '(no class with a teacher of record)'}`);
    lines.push(`  classes: ${entry.classCount}`);
    lines.push(`  students with a recorded lab grade: ${entry.anyStudentGraded ? 'yes' : 'no'}`);
    entry.labs.forEach((lab) => {
      lines.push(`  Question ${lab.questionNumber}: lab "${lab.labTitle ?? '(no title)'}", ${lab.studentsWithAttempts} student${lab.studentsWithAttempts === 1 ? '' : 's'} with a recorded attempt`);
    });
  });
  return lines;
};

// --- the command ----------------------------------------------------------------

const USAGE = `Usage: node scripts/report-lab-answers-on-questions.mjs --project <id> [options]

Read-only. Lists the assignments saved with a modeling lab's answer on a
question (before decision 74), with each one's teacher, class count and
whether any student has a recorded lab grade. It never prints the answer and
writes nothing: no Firestore write and no file.

  --project <id>      Firebase project (your own Google credentials; a viewer role is enough)
  --assignment <id>   only this assignment (repeatable; default every assignment)
  --page-size <n>     assignments per read (default ${PAGE_SIZE})`;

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
};

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(`report-lab-answers-on-questions: ${error?.message || error}`);
    process.exitCode = 1;
  });
}

export const SCRIPT_PATH = fileURLToPath(import.meta.url);
