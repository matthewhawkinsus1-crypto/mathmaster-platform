// THE MEASUREMENT OF WHAT FOUR READERS WOULD SHOW IF TODAY'S LESSONS CARRIED
// THEIR QUESTIONS (scripts/report-mastery-readers-v5.mjs; the owner's yes,
// 2026-12-15; docs/plans/2026-12-15-stale-flat-questions-finding.md). Read-only:
// run here against a database that throws on any write, and its source holds
// no Firestore write. Counts only on screen: no student's name, id or email.
// tests/rules/masteryReadersReportTool.test.mjs runs the real tool against the emulator.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

import {
  CLASS_FIELDS, ESTABLISHING_BASELINE, INCOMPLETE_HEADING, LESSON_SHAPE, OUT_FILE, SCRIPT_PATH, badgeMove, describeMasteryReadersReport,
  drawnBadge, exitCodeFor, honorsPeriods, lessonShape, measureHonorsPeriod, measureClass, parseMasteryReadersArgs, profilesFor, runMasteryReadersReport,
  withCurrentQuestions, writePerStudentRows,
} from '../../scripts/report-mastery-readers-v5.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import {
  ASSIGNMENTS, CLASSES, GRADES, SETTINGS, STUDENT_EMAIL, STUDENT_NAMES,
} from './helpers/masteryReadersFixture.mjs';
import { normalizeCourseProfiles } from '../../src/platform/rigor/courseProfiles.js';
import { CLASS_PERIODS } from '../../src/assignmentLifecycle.js';

const SECRETS = [...Object.keys(GRADES), ...STUDENT_NAMES, STUDENT_EMAIL, 'teacher.one@example.test'];

/**
 * A Firestore stand-in for reads only: every write method throws, and every read is noted
 * with what it returned. `refuseFor`: a filter value whose query the project refuses for want of an index.
 */
const readOnlyDatabase = ({ refuseFor = null } = {}) => {
  const reads = [];
  const refuse = (name) => () => { throw new Error(`write attempted: ${name}`); };
  const source = { assignments: ASSIGNMENTS, classes: CLASSES, grades: GRADES, settings: SETTINGS };
  const project = (data, fields) => (fields ? Object.fromEntries(fields.filter((field) => Object.hasOwn(data, field)).map((field) => [field, data[field]])) : data);
  const snapshot = (collection, id, data, fields) => ({ id, exists: data !== undefined, data: () => (data === undefined ? undefined : structuredClone(project(data, fields))), collection });
  const matches = (data, where) => where.every(([field, op, value]) => (op === 'array-contains' ? (data[field] || []).includes(value) : data[field] === value));
  const query = (collection, state = {}) => ({
    orderBy: () => query(collection, state),
    select: (...fields) => query(collection, { ...state, fields }),
    limit: (limit) => query(collection, { ...state, limit }),
    startAfter: (last) => query(collection, { ...state, after: last.id }),
    where: (field, op, value) => query(collection, { ...state, where: [...(state.where || []), [field, op, value]] }),
    get: async () => {
      if ((state.where || []).some(([, , value]) => value === refuseFor)) {
        throw Object.assign(new Error('9 FAILED_PRECONDITION: The query requires an index. You can create it here: https://console.firebase.google.com/x'), { code: 9 });
      }
      const ids = Object.keys(source[collection]).sort()
        .filter((id) => matches(source[collection][id], state.where || []))
        .filter((id) => !state.after || id > state.after).slice(0, state.limit);
      reads.push({ collection, fields: state.fields, where: state.where, returned: ids.length });
      return { docs: ids.map((id) => snapshot(collection, id, source[collection][id], state.fields)) };
    },
    doc: (id) => ({ id, collection, set: refuse('set'), update: refuse('update'), delete: refuse('delete'), create: refuse('create') }),
    add: refuse('add'),
  });
  return {
    reads,
    collection: (name) => query(name),
    getAll: async (...references) => {
      reads.push({ collection: references[0].collection, ids: references.map((reference) => reference.id), returned: references.length, byId: true });
      return references.map((reference) => snapshot(reference.collection, reference.id, source[reference.collection][reference.id]));
    },
    batch: refuse('batch'),
    bulkWriter: refuse('bulkWriter'),
    runTransaction: refuse('runTransaction'),
    recursiveDelete: refuse('recursiveDelete'),
  };
};

test('each lesson is sorted by the shape the readers meet; "after" gives only a V5 lesson its current questions', () => {
  assert.equal(lessonShape(ASSIGNMENTS['lesson-v5']), LESSON_SHAPE.V5_NO_COPY);
  assert.equal(lessonShape(ASSIGNMENTS['lesson-stale']), LESSON_SHAPE.V5_STALE_COPY);
  assert.equal(lessonShape(ASSIGNMENTS['lesson-old']), LESSON_SHAPE.PRE_V5);
  assert.deepEqual(withCurrentQuestions(ASSIGNMENTS['lesson-v5']).questions.map((question) => question.questionId), ['v1', 'v2']);
  assert.deepEqual(withCurrentQuestions(ASSIGNMENTS['lesson-stale']).questions.map((question) => question.questionId), ['s1'], 'the old copy is replaced by the current questions');
  assert.equal(withCurrentQuestions(ASSIGNMENTS['lesson-old']), ASSIGNMENTS['lesson-old'], 'an older lesson is unchanged');
  assert.equal(badgeMove('meets', 'meets'), 'unchanged');
  assert.equal(badgeMove('insufficient', 'meets'), 'newlyRated');
  assert.equal(badgeMove('meets', 'insufficient'), 'noLongerRated');
  assert.equal(badgeMove('approaches', 'masters'), 'up');
  assert.equal(badgeMove('masters', 'didNotMeet'), 'down');
});

test('the audit\'s case: the roster draws "Establishing Baseline" for all three of class-1 before and after, though the older profile moves', async () => {
  const report = await runMasteryReadersReport({ db: readOnlyDatabase() });
  const one = report.perClass.find((figures) => figures.classId === 'class-1');
  assert.equal(one.students, 3);
  assert.deepEqual(one.roster.badgeCounts, { before: { [ESTABLISHING_BASELINE]: 3 }, after: { [ESTABLISHING_BASELINE]: 3 } });
  assert.deepEqual(one.roster.baseline, { stayIn: 3, leave: 0, enter: 0, establishedBoth: 0 });
  assert.equal(one.roster.badgeChanged, 0);
  // The older profile does move: the TEKS & Mastery level, and the question band of the student whose two wrong answers now count.
  assert.deepEqual(one.legacy.level, { unchanged: 1, up: 0, down: 1, newlyRated: 1, noLongerRated: 0 });
  assert.deepEqual(one.legacy.generatorBand, { unchanged: 2, lower: 1, higher: 0 });
  const rows = Object.fromEntries(report.rows.map((row) => [row.studentId, row]));
  assert.deepEqual([rows['student-7731'].questionBandBefore, rows['student-7731'].questionBandAfter], [3, 1]);
  assert.deepEqual([rows['student-7731'].masteryLevelBefore, rows['student-7731'].masteryLevelAfter], ['meets', 'didNotMeet']);
  // The same students, built by hand exactly as StudentsRoster.jsx builds them: the same badge.
  const classesById = Object.fromEntries(Object.entries(CLASSES).map(([classId, data]) => [classId, { classId, ...data }]));
  const courseProfiles = normalizeCourseProfiles(SETTINGS.courseProfiles.profiles, CLASS_PERIODS);
  const assignments = Object.entries(ASSIGNMENTS).map(([id, data]) => ({ id, ...data }));
  for (const id of ['student-7731', 'student-8842', 'student-9953']) {
    for (const set of [assignments, assignments.map(withCurrentQuestions)]) {
      assert.equal(drawnBadge(profilesFor({ student: { id, ...GRADES[id] }, assignments: set, classesById, courseProfiles }).learning), ESTABLISHING_BASELINE);
    }
  }
});

test('the course is the screens\': the class\'s own, else the period\'s course setting; today it moves no badge (the profile only records it)', () => {
  const classesById = Object.fromEntries(Object.entries(CLASSES).map(([classId, data]) => [classId, { classId, ...data }]));
  const courseProfiles = normalizeCourseProfiles({ 'Period 6': { course: 'algebra2' } }, CLASS_PERIODS);
  const assignments = Object.entries(ASSIGNMENTS).map(([id, data]) => ({ id, ...data }));
  const inClass = profilesFor({ student: { id: 's', classId: 'class-4a', classPeriod: 'Period 4', gradesByAssignment: {} }, assignments, classesById, courseProfiles });
  assert.equal(inClass.learning.courseId, 'algebra2', 'the class\'s own course');
  const byPeriod = profilesFor({ student: { id: 's', classPeriod: 'Period 6', gradesByAssignment: {} }, assignments, classesById, courseProfiles });
  assert.equal(byPeriod.learning.courseId, 'algebra2', 'the period\'s course setting, for a student with no class');
});

test('the measurement: exact figures for every class, the students in no class, and the Honors period, read-only', async () => {
  const db = readOnlyDatabase();
  const report = await runMasteryReadersReport({ db, pageSize: 1 });
  assert.equal(report.complete, true);
  assert.equal(exitCodeFor(report), 0);
  assert.deepEqual(report.perClass.map((figures) => figures.classId), ['class-1', 'class-3', 'class-4a', 'class-4b', 'class-h']);
  const byClass = Object.fromEntries(report.perClass.map((figures) => [figures.classId, figures]));
  const [one, three] = [byClass['class-1'], byClass['class-3']];

  assert.deepEqual(one.lessons, { assigned: 3, v5NoCopy: 1, v5StaleCopy: 1, preV5: 1 });
  // (b) evidence rows. Before: the stale copy's one (A.2A) and the old lesson's one for the first
  // student, the old lesson's one for the second, none for the third: 3. After: the V5 lesson's two,
  // the stale lesson's current one (A.3B) and the old one for the first; one for the second; the V5
  // lesson's two for the third: 7.
  assert.deepEqual(one.evidence, { before: 3, after: 7, studentsWithMore: 2, studentsWithFewer: 0 });
  // (c) My Path skills per lesson: V5 0 -> 1 (A.5A), stale 1 (A.2A) -> 1 (A.3B), old 1 -> 1.
  assert.deepEqual(one.skills, { lessonsWithMoreSkills: 1, skillsPerLessonBefore: 2, skillsPerLessonAfter: 3, studentsWhoseSkillsDiffer: 3 });

  // class-3: its own student, and one placed by period (no class of their own).
  assert.equal(three.students, 2);
  assert.deepEqual(three.lessons, { assigned: 1, v5NoCopy: 1, v5StaleCopy: 0, preV5: 0 });
  // Twelve right on today's lesson over three skills and two sections: baseline established once it counts.
  assert.deepEqual(three.roster.baseline, { stayIn: 1, leave: 1, enter: 0, establishedBoth: 0 });
  assert.deepEqual(three.roster.badgeCounts, { before: { [ESTABLISHING_BASELINE]: 2 }, after: { [ESTABLISHING_BASELINE]: 1, 'On Level / Masters': 1 } });
  assert.deepEqual(three.evidence, { before: 1, after: 14, studentsWithMore: 2, studentsWithFewer: 0 });
  // The student placed by period has no class of their own, so My Path gives them no lessons (assignmentIsForStudent).
  assert.equal(three.skills.studentsWhoseSkillsDiffer, 1);
  assert.equal(byClass['class-h'].students, 0);
  assert.equal(byClass['class-4a'].students + byClass['class-4b'].students, 0, 'a period two classes share places nobody');

  assert.equal(report.total.students, 5);
  assert.deepEqual(report.total.lessons, { assigned: 5, v5NoCopy: 3, v5StaleCopy: 1, preV5: 1 });
  assert.deepEqual(report.total.roster.baseline, { stayIn: 4, leave: 1, enter: 0, establishedBoth: 0 });
  assert.deepEqual(report.unplaced, { students: 2, periodShared: 1, noClassForPeriod: 1 });

  // (d) from the period's course setting, not a class's own level: Period 2 only, not class-3's Period 3;
  // its lessons by `assignedClassPeriods` and by the older `classPeriods` (the flat one counts before and after).
  assert.deepEqual(report.honorsPeriods, ['Period 2']);
  assert.deepEqual(report.honors, [{
    period: 'Period 2',
    lessons: 2,
    before: { totalQuestions: 1, core: 1, prerequisite: 0, ccmr: 0 },
    after: { totalQuestions: 3, core: 3, prerequisite: 0, ccmr: 0 },
  }]);

  // Reads: classes with their field mask; every query with at most one filter; nothing written.
  db.reads.filter((read) => read.collection === 'classes').forEach((read) => assert.deepEqual(read.fields, [...CLASS_FIELDS]));
  db.reads.filter((read) => read.where).forEach((read) => assert.equal(read.where.length, 1));
  // What Firestore bills: every document returned, and at least one per query, an empty one included.
  assert.equal(report.reads, db.reads.reduce((sum, read) => sum + (read.byId ? read.returned : Math.max(1, read.returned)), 0));
  assert.ok(db.reads.some((read) => !read.byId && read.returned === 0), 'the run has empty queries, and each is billed 1');
});

test('Honors comes from the period\'s course setting, and the balance counts the screen\'s 10 most recent lessons given to the period', () => {
  assert.deepEqual(honorsPeriods(normalizeCourseProfiles({}, CLASS_PERIODS)), []);
  assert.deepEqual(honorsPeriods(normalizeCourseProfiles({ 'Period 5': { courseLevel: 'Honors' } }, CLASS_PERIODS)), ['Period 5']);
  // Eleven one-question lessons saved today, given to Period 5: the screen counts the 10 most recent.
  const eleven = Array.from({ length: 11 }, (_, index) => ({
    id: `l${index}`, schemaVersion: 5, assignedClassPeriods: ['Period 5'], dueAt: `2027-01-${String(index + 1).padStart(2, '0')}T00:00:00Z`,
    sections: [{ role: 'classwork', questions: [{ questionId: `q${index}`, type: 'numeric', prompt: '?', teks: 'A.5A' }] }],
  }));
  const measured = measureHonorsPeriod({ period: 'Period 5', assignments: eleven });
  assert.equal(measured.lessons, 11);
  assert.equal(measured.before.totalQuestions, 0);
  assert.equal(measured.after.totalQuestions, 10);
});

test('on screen: counts only, never a student\'s name, id or email, nor a teacher\'s email', async () => {
  const report = await runMasteryReadersReport({ db: readOnlyDatabase() });
  const text = describeMasteryReadersReport(report).join('\n');
  for (const secret of SECRETS) assert.ok(!text.includes(secret), `${secret} is not on screen`);
  assert.doesNotMatch(text, /student-\d|@/);
  assert.match(text, /District \(5 classes measured\)/);
  assert.match(text, /\(a\) Students roster and Weekly Path badge: 1 students' badge would change; "Establishing Baseline": 4 stay in it, 1 leave it, 0 enter it, 0 past it before and after/);
  assert.match(text, /\(a2\) TEKS & Mastery level \(older profile\): unchanged 2, up 0, down 1, newlyRated 2, noLongerRated 0; My Math Path question difficulty band: unchanged 4, lower 1, higher 0; 4 students' per-skill bands differ/);
  assert.match(text, /\(b\) evidence rows: 4 before, 21 after; 4 students with more, 0 with fewer/);
  assert.match(text, /students in no class \(no class of their own, and their period is not one active class's alone\): 2; 1 share a period with two or more classes, 1 have a period no active class has/);
  assert.match(text, /Honors period Period 2 \(its course setting says Honors; 2 lessons given to it, the 10 most recent counted\)\n {2}\(d\) Honors balance: 1 questions \(core 1, prerequisite 0, CCMR 0\) before; 3 questions \(core 3, prerequisite 0, CCMR 0\) after/);
  assert.match(text, /Class class-1\n[\s\S]*?\(a\) badges before: Establishing Baseline 3; after: Establishing Baseline 3/);
  assert.match(text, /Approximation, \(a2\) only/);
});

test('one class first: --class reads that class\'s students by class and by its period; one not found is counted, not named', async () => {
  const db = readOnlyDatabase();
  const report = await runMasteryReadersReport({ db, classIds: ['class-3', 'class-gone'] });
  assert.deepEqual(report.perClass.map((figures) => figures.classId), ['class-3']);
  assert.equal(report.perClass[0].students, 2, 'the student with no class of their own is placed by period');
  assert.deepEqual(report.missingClasses, ['class-gone']);
  assert.equal(report.unplaced, null);
  assert.deepEqual(report.honors, [], 'Period 3 is not Honors by its course setting');
  assert.deepEqual(db.reads.filter((read) => read.collection === 'grades').map((read) => read.where), [[['classId', '==', 'class-3']], [['classPeriod', '==', 'Period 3']]]);
  const text = describeMasteryReadersReport(report).join('\n');
  assert.match(text, /Named but not found: 1 class\./);
  assert.match(text, /students in no class: not counted with --class/);
  // A period two classes share is not read by period: nobody is placed by it.
  const shared = readOnlyDatabase();
  await runMasteryReadersReport({ db: shared, classIds: ['class-4a'] });
  assert.deepEqual(shared.reads.filter((read) => read.collection === 'grades').map((read) => read.where), [[['classId', '==', 'class-4a']]]);
});

test('a query the project refuses for want of an index stops the run: INCOMPLETE first and last, exit 3, what was measured kept', async () => {
  const report = await runMasteryReadersReport({ db: readOnlyDatabase({ refuseFor: 'class-h' }) });
  assert.equal(report.complete, false);
  assert.equal(exitCodeFor(report), 3);
  assert.deepEqual(report.perClass.map((figures) => figures.classId), ['class-1', 'class-3', 'class-4a', 'class-4b']);
  assert.equal(report.stopped.at, 'class class-h');
  const lines = describeMasteryReadersReport(report);
  assert.equal(lines[0], INCOMPLETE_HEADING);
  assert.equal(lines.at(-1), INCOMPLETE_HEADING);
  const honors = await runMasteryReadersReport({ db: readOnlyDatabase({ refuseFor: 'Period 2' }) });
  assert.equal(honors.complete, false);
  assert.equal(honors.stopped.at, 'Honors Period 2');
  assert.equal(honors.perClass.length, 5);
  // Any other failure is not this: no figures at all.
  const broken = readOnlyDatabase();
  const original = broken.collection;
  broken.collection = (name) => (name === 'grades' ? { orderBy: () => { throw new Error('14 UNAVAILABLE'); } } : original(name));
  await assert.rejects(runMasteryReadersReport({ db: broken }), /UNAVAILABLE/);
});

test('--out: a new private directory outside the repository with one 0600 file of per-student rows, keyed by id, no names', async () => {
  const report = await runMasteryReadersReport({ db: readOnlyDatabase() });
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'mastery-readers-'));
  try {
    const out = path.join(base, 'rows');
    assert.deepEqual(parseMasteryReadersArgs(['--project', 'p', '--out', out]).problems, []);
    const file = writePerStudentRows(out, report);
    assert.equal(fs.statSync(out).mode & 0o777, 0o700);
    assert.equal(fs.statSync(file).mode & 0o777, 0o600);
    assert.equal(path.basename(file), OUT_FILE);
    const written = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.deepEqual(written.rows.map((row) => row.studentId).sort(), ['student-5520', 'student-6614', 'student-7731', 'student-8842', 'student-9953']);
    for (const secret of [...STUDENT_NAMES, STUDENT_EMAIL]) assert.ok(!JSON.stringify(written).includes(secret));
    assert.match(parseMasteryReadersArgs(['--project', 'p', '--out', out]).problems.join('\n'), /exists/, 'an existing place is refused');
    assert.match(parseMasteryReadersArgs(['--project', 'p', '--out', path.join(path.dirname(SCRIPT_PATH), 'x')]).problems.join('\n'), /inside the repository/);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test('the command line: a project is always typed out, an unknown flag stops it, and --help says the cost, the file and the index', () => {
  assert.deepEqual(parseMasteryReadersArgs([]).problems, ['--project is required: the project is always typed out.']);
  assert.match(parseMasteryReadersArgs(['--project', 'p', '--execute']).problems.join('\n'), /Unknown argument "--execute"/);
  assert.match(parseMasteryReadersArgs(['--project', 'p', '--page-size', '0']).problems.join('\n'), /--page-size/);
  assert.deepEqual(parseMasteryReadersArgs(['--project', 'p', '--class', 'a', '--class', 'a', '--class', 'b']).classIds, ['a', 'b']);
  const help = spawnSync(process.execPath, [SCRIPT_PATH, '--help'], { encoding: 'utf8', env: { PATH: process.env.PATH, HOME: process.env.HOME } });
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /at least 1 for every query,\s+even an empty one/);
  assert.match(help.stdout, /the class list: one per class/);
  assert.match(help.stdout, /0600/);
  assert.match(help.stdout, /keyed by student id/);
  assert.match(help.stdout, /requires an index/);
  assert.match(help.stdout, /exits with code 3/);
});

test('the source: no Firestore write, one file write only under --out, the load guard first, one opener, the product\'s own readers', () => {
  const source = executableSource(fs.readFileSync(SCRIPT_PATH, 'utf8'));
  assert.doesNotMatch(source, /\.(?:set|update|delete|create|add|commit|recursiveDelete)\s*\(|\b(?:batch|bulkWriter|runTransaction)\s*\(/);
  assert.equal((source.match(/writeFileSync\(/g) || []).length, 1, 'one file write');
  assert.doesNotMatch(source, /appendFile|createWriteStream/);
  assert.match(source, /^import '\.\/lib\/operatorLoadGuard\.mjs';/m, 'the load guard first');
  assert.doesNotMatch(source, /firebase-admin/, 'opened only through scripts/lib/districtDataCli.mjs');
  for (const reader of ['buildStudentMasteryProfile', 'collectStudentEvidence', 'evidenceRowsToEvents', 'buildStudentLearningProfile', 'adaptLegacyMasteryToPhase5', 'collectAssignmentSkillIds', 'summarizeRigorSequence', 'normalizeCourseProfiles', 'getStoredAssignmentQuestions', 'assignmentIsForStudent', 'resolveStudentCourseContext', 'studentsInClass', 'unplaceableStudents', 'sharedSettingsPath']) {
    assert.match(source, new RegExp(`import \\{[^}]*\\b${reader}\\b[^}]*\\} from '\\.\\./(?:src|functions/shared)/`), `${reader} is the product's own, imported`);
  }
});

test('measureClass is pure: the same figures twice, and its inputs untouched', () => {
  const assignments = structuredClone(Object.entries(ASSIGNMENTS).map(([id, data]) => ({ id, ...data })));
  const students = structuredClone(Object.entries(GRADES).map(([id, data]) => ({ id, ...data })));
  const before = JSON.stringify({ assignments, students });
  const first = measureClass({ classId: 'class-1', classRecord: CLASSES['class-1'], students, assignments });
  const second = measureClass({ classId: 'class-1', classRecord: CLASSES['class-1'], students, assignments });
  assert.deepEqual(first, second);
  assert.equal(JSON.stringify({ assignments, students }), before);
});
