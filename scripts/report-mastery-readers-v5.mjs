#!/usr/bin/env node
/*
 * WHAT WOULD MOVE IF FOUR READERS WERE GIVEN A V5 LESSON'S CURRENT QUESTIONS.
 * A READ-ONLY MEASUREMENT. (The owner's yes, 2026-12-15, through the lead;
 * docs/plans/2026-12-15-stale-flat-questions-finding.md; the runbook is
 * docs/plans/2026-12-15-mastery-readers-measurement-runbook.md.)
 *
 *   node scripts/report-mastery-readers-v5.mjs --project <id> [--class <classId>]... [--out <new directory>]
 *
 * A lesson saved in today's editors is stored with `sections` only. Four
 * readers in the app read `assignment.questions` and nothing else, so they see
 * no questions on such a lesson. This tool measures, per class and for the
 * district, what those readers give today and what they would give if each V5
 * lesson carried its current questions. It calls the product's own functions
 * both times; "after" is the same call with
 * `questions = getStoredAssignmentQuestions(assignment)` on every V5 lesson
 * (pre-V5 lessons are unchanged).
 *
 * The four readers, each measured as the app calls it:
 *   (a) buildStudentMasteryProfile: the teacher's mastery profiles behind the
 *       Students roster and Weekly Path badges (src/App.jsx,
 *       teacherMasteryProfilesByStudentId: every student, every assignment).
 *       Measured: the badge (overall performance level) before and after.
 *   (b) collectStudentEvidence: the evidence rows of the browser-built
 *       profiles (App.jsx's student learning profile, StudentsRoster,
 *       WeeklyPathExplainer). Measured: rows before and after.
 *   (c) collectAssignmentSkillIds: My Path's skills from a student's
 *       assignments (studentPathOptions.js, the assignments the student is
 *       given, by assignmentIsForStudent). Measured: skills per lesson, and
 *       the students whose skill list would differ.
 *   (d) summarizeRigorSequence: the Honors class's core / prerequisite / CCMR
 *       balance (ClassCourseSettings.jsx). Measured: its counts before and after.
 *
 * ON SCREEN: counts and distributions only. No student name, id or email, no
 * teacher email, and no answer is printed (tests/platform/masteryReadersReport.test.mjs
 * asserts it). Classes are named by their id. With --out <directory> (a new
 * directory, outside this repository, created private: 0700, its one file
 * 0600), per-student rows keyed by student id are written for the owner's own
 * reading: see --help.
 *
 * READS, per class: the class record; its students' grade records
 * (`grades` where `classId` is the class's: one equality, no composite index);
 * the assignments assigned to it (`assignedClassIds` array-contains: one
 * filter, no composite index); and, by id, any other assignment a student has
 * a grade on. Nothing else, and nothing is written to Firestore. A query the
 * project refuses for want of an index stops the run with what was measured
 * so far marked INCOMPLETE (exit code 3); any other failure stops with no
 * figures.
 *
 * The backend is the one opener's (scripts/lib/districtDataCli.mjs): with no
 * emulator variable, the live project, with the operator's own credentials;
 * with one, the emulator only, and a `demo-` project. Any mix is refused
 * before anything opens.
 */

import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildStudentMasteryProfile, collectStudentEvidence } from '../src/masteryEngine.js';
import { collectAssignmentSkillIds } from '../src/platform/path/masteryAdapter.js';
import { summarizeRigorSequence } from '../src/platform/rigor/courseRigor.js';
import { getStoredAssignmentQuestions } from '../src/platform/contract/storedAssignmentV5.js';
import { assignmentIsForStudent } from '../src/assignmentLifecycle.js';
import { keepOutputPrivate, openDatabase, outputPlaceProblem, readArguments } from './lib/districtDataCli.mjs';

export const REPORT_VERSION = 1;
export const PAGE_SIZE = 200;
/** The fields read from a class. */
export const CLASS_FIELDS = Object.freeze(['period', 'courseLevel', 'status']);
/** The badge order, lowest first: `insufficient` is "not enough evidence to rate". */
export const PERFORMANCE_ORDER = Object.freeze(['insufficient', 'didNotMeet', 'approaches', 'meets', 'masters']);
export const OUT_FILE = 'mastery-readers-per-student.json';

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? '').trim();

/** The shape a stored lesson is in, as the four readers meet it. */
export const LESSON_SHAPE = Object.freeze({
  V5_NO_COPY: 'v5NoCopy',
  V5_STALE_COPY: 'v5StaleCopy',
  PRE_V5: 'preV5',
});

export const lessonShape = (assignment) => {
  if (Number(assignment?.schemaVersion) !== 5) return LESSON_SHAPE.PRE_V5;
  return list(assignment?.questions).length ? LESSON_SHAPE.V5_STALE_COPY : LESSON_SHAPE.V5_NO_COPY;
};

/** "After": a V5 lesson given its current questions, exactly as the measurement in the finding did. Pre-V5 unchanged. */
export const withCurrentQuestions = (assignment) => (Number(assignment?.schemaVersion) === 5
  ? { ...assignment, questions: getStoredAssignmentQuestions(assignment) }
  : assignment);

const badgeOf = (profile) => clean(profile?.overall?.performance?.key) || 'insufficient';
const rank = (badge) => {
  const at = PERFORMANCE_ORDER.indexOf(badge);
  return at < 0 ? 0 : at;
};

/** How a badge moved: unchanged, up, down, newly rated (from insufficient), or no longer rated. */
export const badgeMove = (before, after) => {
  if (before === after) return 'unchanged';
  if (before === 'insufficient') return 'newlyRated';
  if (after === 'insufficient') return 'noLongerRated';
  return rank(after) > rank(before) ? 'up' : 'down';
};

const sameSet = (a, b) => a.length === b.length && a.every((item) => b.includes(item));

/**
 * One class, measured. Pure: `students` are grade records as the app holds
 * them ({ id, ...grade }); `assignments` every assignment those students or
 * this class touch. Returns the class's figures and its per-student rows.
 */
export const measureClass = ({ classId, classRecord = {}, students = [], assignments = [] }) => {
  const after = assignments.map(withCurrentQuestions);
  const classAssignments = assignments.filter((assignment) => list(assignment.assignedClassIds).includes(classId));
  const scope = { [LESSON_SHAPE.V5_NO_COPY]: 0, [LESSON_SHAPE.V5_STALE_COPY]: 0, [LESSON_SHAPE.PRE_V5]: 0 };
  classAssignments.forEach((assignment) => { scope[lessonShape(assignment)] += 1; });

  const badges = { unchanged: 0, up: 0, down: 0, newlyRated: 0, noLongerRated: 0 };
  const badgeCounts = { before: {}, after: {} };
  const evidence = { before: 0, after: 0, studentsWithMore: 0, studentsWithFewer: 0 };
  let studentsWhoseSkillsDiffer = 0;
  const rows = students.map((student) => {
    const bandBefore = badgeOf(buildStudentMasteryProfile({ student, assignments }));
    const bandAfter = badgeOf(buildStudentMasteryProfile({ student, assignments: after }));
    badges[badgeMove(bandBefore, bandAfter)] += 1;
    badgeCounts.before[bandBefore] = (badgeCounts.before[bandBefore] || 0) + 1;
    badgeCounts.after[bandAfter] = (badgeCounts.after[bandAfter] || 0) + 1;
    const rowsBefore = collectStudentEvidence({ student, assignments }).length;
    const rowsAfter = collectStudentEvidence({ student, assignments: after }).length;
    evidence.before += rowsBefore;
    evidence.after += rowsAfter;
    if (rowsAfter > rowsBefore) evidence.studentsWithMore += 1;
    if (rowsAfter < rowsBefore) evidence.studentsWithFewer += 1;
    // My Path: the student's own assignments, as App.jsx picks them.
    const context = { classId: clean(student.classId) || null, classPeriod: student.classPeriod };
    const skillsBefore = collectAssignmentSkillIds(assignments.filter((assignment) => assignmentIsForStudent(assignment, context)));
    const skillsAfter = collectAssignmentSkillIds(after.filter((assignment) => assignmentIsForStudent(assignment, context)));
    if (!sameSet(skillsBefore, skillsAfter)) studentsWhoseSkillsDiffer += 1;
    return {
      studentId: student.id,
      classId,
      bandBefore,
      bandAfter,
      evidenceRowsBefore: rowsBefore,
      evidenceRowsAfter: rowsAfter,
      skillsBefore: skillsBefore.length,
      skillsAfter: skillsAfter.length,
    };
  });

  const lessonSkills = classAssignments.map((assignment) => ({
    before: collectAssignmentSkillIds([assignment]).length,
    after: collectAssignmentSkillIds([withCurrentQuestions(assignment)]).length,
  }));
  const honors = clean(classRecord.courseLevel) === 'honors';
  const period = clean(classRecord.period);
  const rigorOf = (set) => {
    const summary = summarizeRigorSequence(set, period);
    return { totalQuestions: summary.totalQuestions, ...summary.counts };
  };

  return {
    figures: {
      classId,
      honors,
      students: students.length,
      lessons: { assigned: classAssignments.length, ...scope },
      badges,
      badgeCounts,
      evidence,
      skills: {
        lessonsWithMoreSkills: lessonSkills.filter((entry) => entry.after > entry.before).length,
        skillsPerLessonBefore: lessonSkills.reduce((sum, entry) => sum + entry.before, 0),
        skillsPerLessonAfter: lessonSkills.reduce((sum, entry) => sum + entry.after, 0),
        studentsWhoseSkillsDiffer,
      },
      rigor: honors && period ? { before: rigorOf(assignments), after: rigorOf(after) } : null,
    },
    rows,
  };
};

/** Firestore's answer to a query it wants an index for (the Admin SDK's FAILED_PRECONDITION). */
export const isMissingIndexError = (error) => Number(error?.code) === 9
  || /FAILED_PRECONDITION/.test(String(error?.code ?? ''))
  || /requires an index/i.test(String(error?.message ?? ''));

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

const allOf = async (query, pageSize) => {
  const found = [];
  for await (const doc of pagedDocuments(query, pageSize)) found.push(doc);
  return found;
};

const addTo = (total, figures) => {
  total.classes += 1;
  total.students += figures.students;
  Object.entries(figures.lessons).forEach(([key, value]) => { total.lessons[key] = (total.lessons[key] || 0) + value; });
  Object.entries(figures.badges).forEach(([key, value]) => { total.badges[key] = (total.badges[key] || 0) + value; });
  Object.entries(figures.evidence).forEach(([key, value]) => { total.evidence[key] = (total.evidence[key] || 0) + value; });
  Object.entries(figures.skills).forEach(([key, value]) => { total.skills[key] = (total.skills[key] || 0) + value; });
  if (figures.rigor) total.honorsClassesMeasured += 1;
};

/**
 * The measurement. `db` is a Firestore (Admin SDK); only collection/doc/where/
 * orderBy/limit/startAfter/get and getAll are used. Nothing is written.
 */
export const runMasteryReadersReport = async ({
  db, classIds = [], pageSize = PAGE_SIZE, documentIdField = '__name__',
} = {}) => {
  const classes = [];
  const missingClasses = [];
  if (classIds.length) {
    const snapshots = await db.getAll(...classIds.map((id) => db.collection('classes').doc(id)), { fieldMask: [...CLASS_FIELDS] });
    snapshots.forEach((snapshot, index) => {
      if (snapshot.exists) classes.push({ id: snapshot.id, data: snapshot.data() || {} });
      else missingClasses.push(classIds[index]);
    });
  } else {
    for await (const doc of pagedDocuments(db.collection('classes').orderBy(documentIdField).select(...CLASS_FIELDS), pageSize)) {
      classes.push({ id: doc.id, data: doc.data() || {} });
    }
  }
  classes.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  const total = { classes: 0, students: 0, lessons: {}, badges: {}, evidence: {}, skills: {}, honorsClassesMeasured: 0 };
  const perClass = [];
  const rows = [];
  let stopped = null;
  const assignmentCache = {};
  let reads = 0;
  for (const { id: classId, data: classRecord } of classes) {
    try {
      /* eslint-disable no-await-in-loop */
      const gradeDocs = await allOf(db.collection('grades').where('classId', '==', classId).orderBy(documentIdField), pageSize);
      const students = gradeDocs.filter((doc) => doc.id !== 'test_connection').map((doc) => ({ id: doc.id, ...doc.data() }));
      const assignedDocs = await allOf(db.collection('assignments').where('assignedClassIds', 'array-contains', classId).orderBy(documentIdField), pageSize);
      reads += 1 + gradeDocs.length + assignedDocs.length;
      assignedDocs.forEach((doc) => { assignmentCache[doc.id] = { id: doc.id, ...doc.data() }; });
      const graded = [...new Set(students.flatMap((student) => Object.keys(student.gradesByAssignment || {})))]
        .filter((id) => id && !Object.hasOwn(assignmentCache, id));
      if (graded.length) {
        const snapshots = await db.getAll(...graded.map((id) => db.collection('assignments').doc(id)));
        reads += snapshots.length;
        snapshots.filter((snapshot) => snapshot.exists).forEach((snapshot) => { assignmentCache[snapshot.id] = { id: snapshot.id, ...snapshot.data() }; });
      }
      /* eslint-enable no-await-in-loop */
      const wanted = new Set([...assignedDocs.map((doc) => doc.id), ...students.flatMap((student) => Object.keys(student.gradesByAssignment || {}))]);
      const assignments = [...wanted].filter((id) => Object.hasOwn(assignmentCache, id)).map((id) => assignmentCache[id])
        .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
      const measured = measureClass({ classId, classRecord, students, assignments });
      perClass.push(measured.figures);
      rows.push(...measured.rows);
      addTo(total, measured.figures);
    } catch (error) {
      if (!isMissingIndexError(error)) throw error;
      stopped = { classId, message: String(error?.message || error) };
      break;
    }
  }
  return {
    tool: 'report-mastery-readers-v5',
    version: REPORT_VERSION,
    readOnly: true,
    complete: !stopped,
    stopped,
    classesListed: classes.length,
    missingClasses,
    reads,
    total,
    perClass,
    rows,
  };
};

const fmt = (counts) => Object.entries(counts).map(([key, value]) => `${key} ${value}`).join(', ') || 'none';

export const INCOMPLETE_HEADING = 'INCOMPLETE: the project refused a query (it asks for an index). The classes below were measured; the rest were not. Nothing was deployed or changed; see --help.';

/** The report in lines, for a person: counts only, never a student's name, id or email. */
export const describeMasteryReadersReport = (report) => {
  const lines = [];
  if (report.complete === false) {
    lines.push(INCOMPLETE_HEADING);
    lines.push(`  The project said: ${report.stopped?.message ?? '(no message)'}`);
  }
  if (report.missingClasses.length) lines.push(`Named but not found: ${report.missingClasses.length} class${report.missingClasses.length === 1 ? '' : 'es'}.`);
  const block = (title, figures) => {
    lines.push('');
    lines.push(title);
    lines.push(`  students: ${figures.students}`);
    lines.push(`  lessons: ${figures.lessons.v5NoCopy || 0} saved today with sections only (the readers see no questions), ${figures.lessons.v5StaleCopy || 0} with an old flat copy (read in its old form), ${figures.lessons.preV5 || 0} older flat lessons (read as they are)`);
    lines.push(`  (a) teacher mastery badge: ${fmt(figures.badges)}`);
    lines.push(`  (b) evidence rows: ${figures.evidence.before} before, ${figures.evidence.after} after; ${figures.evidence.studentsWithMore} students with more, ${figures.evidence.studentsWithFewer} with fewer`);
    lines.push(`  (c) My Path skills from lessons: ${figures.skills.skillsPerLessonBefore} before, ${figures.skills.skillsPerLessonAfter} after (summed over lessons); ${figures.skills.lessonsWithMoreSkills} lessons gain skills; ${figures.skills.studentsWhoseSkillsDiffer} students' skill lists differ`);
  };
  block(`District (${report.total.classes} class${report.total.classes === 1 ? '' : 'es'} measured)`, report.total);
  lines.push(`  (d) Honors balance: measured in ${report.total.honorsClassesMeasured} Honors class${report.total.honorsClassesMeasured === 1 ? '' : 'es'}, below`);
  report.perClass.forEach((figures) => {
    block(`Class ${figures.classId}${figures.honors ? ' (Honors)' : ''}`, figures);
    lines.push(`  (a) badges before: ${fmt(figures.badgeCounts.before)}; after: ${fmt(figures.badgeCounts.after)}`);
    if (figures.rigor) {
      const side = (r) => `${r.totalQuestions} questions (core ${r.core}, prerequisite ${r.prerequisite}, CCMR ${r.ccmr})`;
      lines.push(`  (d) Honors balance: ${side(figures.rigor.before)} before; ${side(figures.rigor.after)} after`);
    }
  });
  if (report.complete === false) {
    lines.push('');
    lines.push(INCOMPLETE_HEADING);
  }
  return lines;
};

/** 0 for a whole measurement; 3 for one the project stopped: an incomplete report never exits as a whole one. */
export const exitCodeFor = (report) => (report?.complete === false ? 3 : 0);

// --- the command ----------------------------------------------------------------

const USAGE = `Usage: node scripts/report-mastery-readers-v5.mjs --project <id> [options]

Read-only. Measures what four readers in the app (the teacher's mastery
badges, the browser's mastery evidence, My Path's skills from lessons, the
Honors balance) give today, and what they would give if each lesson saved in
today's editors carried its current questions. Counts and distributions only:
no student's name, id or email is printed. It writes nothing to the database.

  --project <id>     Firebase project (your own Google credentials; a viewer role is enough)
  --class <id>       only this class (repeatable): try one class first
  --out <dir>        a NEW directory, outside this repository, created private
                     (0700); it gets one file, ${OUT_FILE} (0600), holding one
                     row per student, keyed by student id: the class id, the
                     badge before and after, evidence rows before and after,
                     and My Path skill counts before and after. No names,
                     emails or answers. For your own reading; do not share it.
  --page-size <n>    records per read (default ${PAGE_SIZE})

Reads, roughly, per class: 1 + its students + its assigned lessons + any other
lesson a student has a grade on (read once for the whole run). A class of 30
students with 40 lessons is about 70 to 100 reads.

No composite index is needed (each query has one filter). If the project
still answers "The query requires an index": the classes measured so far are
printed, INCOMPLETE is the first and last line, and it exits with code 3. It
deploys nothing and creates no index; that is the owner's decision.`;

export const parseMasteryReadersArgs = (argv) => {
  if (argv.includes('--help') || argv.includes('-h')) return { help: true, problems: [] };
  const found = readArguments(argv, { values: ['--project', '--page-size', '--out'], repeated: ['--class'] });
  const problems = [...found.problems];
  const project = found.values['--project'];
  if (!project) problems.push('--project is required: the project is always typed out.');
  const pageSize = found.values['--page-size'] === undefined ? PAGE_SIZE : Number(found.values['--page-size']);
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 500) problems.push('--page-size must be a whole number from 1 to 500.');
  const out = found.values['--out'];
  if (out !== undefined) {
    if (fs.existsSync(out)) problems.push(`--out ${out} exists: name a new directory, so nothing already there is written over.`);
    const place = outputPlaceProblem(out);
    if (place) problems.push(place);
  }
  return { help: false, problems, project, pageSize, out, classIds: [...new Set(found.lists['--class'])] };
};

/** The private file of per-student rows: a new directory (0700), one file (0600). */
export const writePerStudentRows = (out, report) => {
  keepOutputPrivate();
  fs.mkdirSync(out, { recursive: false, mode: 0o700 });
  const file = path.join(out, OUT_FILE);
  fs.writeFileSync(file, `${JSON.stringify({ tool: report.tool, version: report.version, complete: report.complete, rows: report.rows }, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  return file;
};

const main = async () => {
  const options = parseMasteryReadersArgs(process.argv.slice(2));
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
  console.log('What four readers would show if today\'s lessons carried their questions — READ ONLY: nothing is written to the database.');
  const report = await runMasteryReadersReport({ db, classIds: options.classIds, pageSize: options.pageSize });
  console.log(describeMasteryReadersReport(report).join('\n'));
  console.log(`\nReads made: about ${report.reads}.`);
  if (options.out) console.log(`Per-student rows (private, keyed by student id): ${writePerStudentRows(options.out, report)}`);
  console.log('Nothing was written to the database.');
  process.exitCode = exitCodeFor(report);
};

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(`report-mastery-readers-v5: ${error?.message || error}`);
    process.exitCode = 1;
  });
}

export const SCRIPT_PATH = fileURLToPath(import.meta.url);
