#!/usr/bin/env node
/*
 * HOW MANY RECORDS THE THREE STEP-CREDIT PATCHES WOULD MOVE. READ ONLY.
 * NOT RUN YET. COUNT-STEP-CREDIT.md beside this file says what it reads.
 *
 * Copy it into scripts/ of a clean checkout of main, then:
 *
 *   node scripts/count-step-credit.mjs --project <project-id> --confirm-project <project-id>
 *
 *   [--page-size <n>]   students read at a time (default 25, at most 100)
 *
 * It prints numbers, and the project it opened: no name, student, class, lesson
 * or district id. It writes nothing, to the database or to a file, and has no
 * --execute.
 *
 * Run only by the owner, or the one person the owner names.
 */
import './lib/operatorLoadGuard.mjs';

import { pathToFileURL } from 'node:url';
import { openDatabase, readArguments } from './lib/districtDataCli.mjs';
import { calculateStepPartialCredit } from '../functions/shared/attemptPolicy.mjs';
import { DISTRICT_FIELD } from '../functions/shared/districtScope.mjs';
import { isSplitSummary } from '../functions/shared/gradeEntryStorage.mjs';
import { projectTeacherOverridesForDisplay } from '../src/platform/grading/canonicalGradeProjection.js';
import { projectSectionRecoveryForAssignment } from '../src/platform/grading/sectionRecoveryGrades.js';
import { getStoredAssignmentQuestions } from '../src/platform/contract/storedAssignmentV5.js';

export const GRADE_FIELDS = Object.freeze([
  DISTRICT_FIELD, 'gradesByAssignment', 'teacherGradeOverridesByAssignment', 'sectionRecoveryByAssignment', 'warmupChallengeByAssignment',
]);
const DEFAULT_PAGE_SIZE = 25;
const NO_DISTRICT = '';

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const number = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
const newRow = () => ({
  students: 0, records: 0, inTwoHalves: 0, recoveryScore: 0, loweredGrade: 0, newDolNoTry: 0, newDolTried: 0, notWorkedOut: 0,
});

/** What the steps under a record are worth, stored whole or in two halves. */
const stepWorth = (record) => Math.max(calculateStepPartialCredit(record.stepGrades, record.variantIndex ?? 0), number(record.stepCredit));

/** The tracker as patch 2 reads it: a teacher's grade with no step credit under it. */
const teacherAlone = (tracker) => Object.fromEntries(Object.entries(tracker).map(([index, record]) => [
  index, record?.teacherGradeOverrideDisplay ? { ...record, stepGrades: [], stepCredit: 0 } : record,
]));
const partScore = (record) => (record?.sectionRecoveryDisplay || record?.warmupChallengeDisplay || null)?.recordedScore ?? null;

/** The counts for one student's grades document. `assignmentOf(id)` gives a lesson, or null. */
export const countStudent = (grades, assignmentOf) => {
  const row = { ...newRow(), students: 1 };
  const trackers = isObject(grades.gradesByAssignment) ? grades.gradesByAssignment : {};
  for (const [assignmentId, tracker] of Object.entries(trackers)) {
    if (!isObject(tracker)) continue;
    const recovered = isObject(grades.sectionRecoveryByAssignment?.[assignmentId]) || isObject(grades.warmupChallengeByAssignment?.[assignmentId]);
    const withTeacher = projectTeacherOverridesForDisplay({ [assignmentId]: tracker }, grades.teacherGradeOverridesByAssignment || {})[assignmentId];
    const assignment = assignmentOf(assignmentId);
    let shown = withTeacher;
    let shownPatched = withTeacher;
    let questions = [];
    try {
      questions = assignment ? getStoredAssignmentQuestions(assignment) : [];
      if (recovered && assignment) {
        const after = (from) => projectSectionRecoveryForAssignment({
          tracker: from, assignment, recoveryByAssignment: grades.sectionRecoveryByAssignment, challengeByAssignment: grades.warmupChallengeByAssignment,
        }).tracker;
        shown = after(withTeacher);
        shownPatched = after(teacherAlone(withTeacher));
      }
    } catch { questions = []; }
    for (const [index, record] of Object.entries(tracker)) {
      if (!isObject(record)) continue;
      row.records += 1;
      const split = isSplitSummary(record);
      if (split) row.inTwoHalves += 1;
      // Without the lesson, neither a Recovery nor a DOL can be told.
      if ((recovered || split) && !questions.length) row.notWorkedOut += 1;
      const recorded = partScore(shown?.[index]);
      const override = withTeacher[index]?.teacherGradeOverrideDisplay;
      const lowered = override && number(override.score) < 100 && stepWorth(record) > Math.max(0, number(override.score));
      // 1. The part's recorded score, with a higher stored step credit under it.
      if (recorded !== null && recorded < 100 && number(record.stepCredit) > recorded) row.recoveryScore += 1;
      // 2. A teacher's grade lower than the step credit. After a Recovery or a
      // Challenge it moves something only when the part's score itself moves.
      if (lowered && (recorded === null || partScore(shownPatched?.[index]) !== recorded)) row.loweredGrade += 1;
      // 3. A later DOL question with more credit than its own steps earned.
      // After a try, that credit can be honest part credit: the fields read
      // here cannot tell the two apart.
      if (split && questions[Number(index)]?.activityRole === 'dol' && number(record.variantIndex) > 0 && record.status !== 'correct'
        && number(record.bestPartialCredit) > stepWorth(record)) {
        if (number(record.totalAttempts) === 0) row.newDolNoTry += 1;
        else row.newDolTried += 1;
      }
    }
  }
  return row;
};

/** `db` is a Firestore; only collection, doc, get, getAll, orderBy, select, limit and startAfter are used. */
export const countStepCredit = async ({ db, pageSize = DEFAULT_PAGE_SIZE, documentIdField = '__name__' } = {}) => {
  const setting = (await db.collection('settings').doc('serverGrading').get()).data() || {};
  const lessons = new Map();
  const districts = new Map();
  let last = null;
  for (;;) {
    let page = db.collection('grades').orderBy(documentIdField).select(...GRADE_FIELDS).limit(pageSize);
    if (last) page = page.startAfter(last);
    // eslint-disable-next-line no-await-in-loop
    const { docs } = await page.get();
    const students = docs.map((doc) => doc.data() || {});
    const missing = [...new Set(students.flatMap((grades) => Object.keys(isObject(grades.gradesByAssignment) ? grades.gradesByAssignment : {})))]
      .filter((id) => !lessons.has(id));
    if (missing.length) {
      // eslint-disable-next-line no-await-in-loop
      const snapshots = await db.getAll(...missing.map((id) => db.collection('assignments').doc(id)));
      snapshots.forEach((snapshot, index) => lessons.set(missing[index], snapshot.exists ? { ...snapshot.data(), id: missing[index] } : null));
    }
    for (const grades of students) {
      const district = String(grades[DISTRICT_FIELD] || NO_DISTRICT);
      const total = districts.get(district) || newRow();
      for (const [name, value] of Object.entries(countStudent(grades, (id) => lessons.get(id) || null))) total[name] += value;
      districts.set(district, total);
    }
    if (docs.length < pageSize) break;
    last = docs.at(-1);
  }
  // A district's id can be its name, so it is numbered, the largest first.
  const named = [...districts].filter(([id]) => id !== NO_DISTRICT).sort(([, a], [, b]) => b.students - a.students);
  return {
    splitGradeRecords: setting.splitGradeRecords === true ? 'on' : (setting.splitGradeRecords === undefined ? 'off (never set)' : 'off'),
    rows: [
      ...named.map(([, row], index) => [`District ${index + 1}`, row]),
      ...(districts.has(NO_DISTRICT) ? [['No district on the record', districts.get(NO_DISTRICT)]] : []),
    ],
  };
};

export const lines = ({ splitGradeRecords, rows }) => [
  `splitGradeRecords is ${splitGradeRecords}.`,
  ...rows.flatMap(([label, row]) => [
    '', `${label}: ${row.students} students, ${row.records} question records, ${row.inTwoHalves} of them stored in two halves`,
    `  1. a Recovery or Warm-Up score and step credit: ${row.recoveryScore}`,
    `  2. a teacher's lowered grade and step credit:   ${row.loweredGrade}`,
    `  3. a new question on a DOL and step credit:     ${row.newDolNoTry} certain (no try yet), ${row.newDolTried} possible (tried: honest part credit is in this number too)`,
    `  UNKNOWN for 1 and 3, and for 2 after a Recovery (the lesson is gone or unreadable): ${row.notWorkedOut}`,
  ]),
];

const main = async () => {
  const args = readArguments(process.argv.slice(2), { values: ['--project', '--confirm-project', '--page-size'] });
  const project = args.values['--project'] ?? '';
  const problems = [...args.problems];
  if (!project) problems.push('--project <project-id> is needed, typed out.');
  if (project && args.values['--confirm-project'] !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time.');
  const pageSize = args.values['--page-size'] === undefined ? DEFAULT_PAGE_SIZE : Number(args.values['--page-size']);
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) problems.push('--page-size must be a whole number from 1 to 100.');
  if (problems.length) {
    problems.forEach((problem) => console.error(problem));
    console.error('\nNothing was read or written.');
    process.exit(2);
  }
  try {
    const { db } = openDatabase(project);
    const counted = await countStepCredit({ db, pageSize });
    console.log('READ ONLY. Nothing was written.\n');
    lines(counted).forEach((line) => console.log(line));
    process.exit(0);
  } catch (error) {
    console.error(`Stopped: ${error.message}`);
    console.error('Nothing was written. No count is complete.');
    process.exit(1);
  }
};
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
