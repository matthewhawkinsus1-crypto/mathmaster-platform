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
  CLASS_FIELDS, INCOMPLETE_HEADING, LESSON_SHAPE, OUT_FILE, SCRIPT_PATH, badgeMove, describeMasteryReadersReport, exitCodeFor,
  lessonShape, measureClass, parseMasteryReadersArgs, runMasteryReadersReport, withCurrentQuestions, writePerStudentRows,
} from '../../scripts/report-mastery-readers-v5.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { ASSIGNMENTS, CLASSES, GRADES, STUDENT_EMAIL, STUDENT_NAME } from './helpers/masteryReadersFixture.mjs';

/**
 * A Firestore stand-in for reads only: every write method throws, and every read is noted.
 * `refuseFor`: the class id whose grade query the project refuses for want of an index.
 */
const readOnlyDatabase = ({ refuseFor = null } = {}) => {
  const reads = [];
  const refuse = (name) => () => { throw new Error(`write attempted: ${name}`); };
  const source = { assignments: ASSIGNMENTS, classes: CLASSES, grades: GRADES };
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
      reads.push({ collection, fields: state.fields, where: state.where });
      if (collection === 'grades' && (state.where || []).some(([, , value]) => value === refuseFor)) {
        throw Object.assign(new Error('9 FAILED_PRECONDITION: The query requires an index. You can create it here: https://console.firebase.google.com/x'), { code: 9 });
      }
      const ids = Object.keys(source[collection]).sort()
        .filter((id) => matches(source[collection][id], state.where || []))
        .filter((id) => !state.after || id > state.after).slice(0, state.limit);
      return { docs: ids.map((id) => snapshot(collection, id, source[collection][id], state.fields)) };
    },
    doc: (id) => ({ id, collection, set: refuse('set'), update: refuse('update'), delete: refuse('delete'), create: refuse('create') }),
    add: refuse('add'),
  });
  return {
    reads,
    collection: (name) => query(name),
    getAll: async (...args) => {
      const last = args.at(-1);
      const options = last && !last.collection ? last : {};
      const references = options === last ? args.slice(0, -1) : args;
      reads.push({ collection: references[0].collection, fields: options.fieldMask, ids: references.map((reference) => reference.id) });
      return references.map((reference) => snapshot(reference.collection, reference.id, source[reference.collection][reference.id], options.fieldMask));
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

test('the measurement: exact figures for a class with each lesson shape and an Honors class, read-only', async () => {
  const db = readOnlyDatabase();
  const report = await runMasteryReadersReport({ db, pageSize: 1 });
  assert.equal(report.complete, true);
  assert.equal(exitCodeFor(report), 0);
  assert.deepEqual(report.perClass.map((figures) => figures.classId), ['class-1', 'class-h']);
  const [one, honors] = report.perClass;

  assert.deepEqual(one.lessons, { assigned: 3, v5NoCopy: 1, v5StaleCopy: 1, preV5: 1 });
  assert.equal(one.students, 3);
  // (b) evidence rows. Before: the stale copy's one (A.2A) and the old lesson's one for the first
  // student, the old lesson's one for the second, none for the third: 3. After: the V5 lesson's two,
  // the stale lesson's current one (A.3B) and the old one for the first; one for the second; the V5
  // lesson's two for the third: 7.
  assert.deepEqual(one.evidence, { before: 3, after: 7, studentsWithMore: 2, studentsWithFewer: 0 });
  // (a) the teacher badge, from the product's own profile: the first student, two wrong answers on
  // today's lesson now counted, goes down from meets; the second is unchanged (not enough evidence
  // either way); the third, with work only on today's lesson, is rated for the first time.
  assert.deepEqual(one.badges, { unchanged: 1, up: 0, down: 1, newlyRated: 1, noLongerRated: 0 });
  assert.deepEqual(one.badgeCounts.before, { meets: 1, insufficient: 2 });
  assert.equal(one.badgeCounts.after.insufficient, 1);
  // (c) My Path skills per lesson: V5 0 -> 1 (A.5A), stale 1 (A.2A) -> 1 (A.3B), old 1 -> 1.
  // All three students are given all three lessons: before {A.2A, A.6A}, after {A.5A, A.3B, A.6A}.
  assert.deepEqual(one.skills, { lessonsWithMoreSkills: 1, skillsPerLessonBefore: 2, skillsPerLessonAfter: 3, studentsWhoseSkillsDiffer: 3 });
  assert.equal(one.rigor, null, 'a standard class has no Honors balance');

  // (d) the Honors class: the V5 lesson is its only lesson for period 2: 0 questions counted before, 2 after.
  assert.equal(honors.honors, true);
  assert.deepEqual(honors.lessons, { assigned: 1, v5NoCopy: 1, v5StaleCopy: 0, preV5: 0 });
  assert.equal(honors.rigor.before.totalQuestions, 0);
  assert.equal(honors.rigor.after.totalQuestions, 2);
  assert.equal(honors.students, 0);

  assert.deepEqual(report.total.lessons, { assigned: 4, v5NoCopy: 2, v5StaleCopy: 1, preV5: 1 });
  assert.equal(report.total.students, 3);
  assert.equal(report.total.honorsClassesMeasured, 1);

  // Reads: classes with their field mask; grades and assignments only by one filter; nothing written.
  db.reads.filter((read) => read.collection === 'classes').forEach((read) => assert.deepEqual(read.fields, [...CLASS_FIELDS]));
  db.reads.filter((read) => read.collection === 'grades').forEach((read) => assert.deepEqual(read.where, [['classId', '==', read.where[0][2]]]));
  db.reads.filter((read) => read.collection === 'assignments' && read.where).forEach((read) => assert.equal(read.where.length, 1));
});

test('on screen: counts only, never a student\'s name, id or email, nor a teacher\'s email', async () => {
  const report = await runMasteryReadersReport({ db: readOnlyDatabase() });
  const text = describeMasteryReadersReport(report).join('\n');
  for (const secret of [...Object.keys(GRADES), STUDENT_NAME, STUDENT_EMAIL, 'Bartholomew Oxley', 'Cordelia Vantwest', 'teacher.one@example.test']) {
    assert.ok(!text.includes(secret), `${secret} is not on screen`);
  }
  assert.doesNotMatch(text, /student-\d|@/);
  assert.match(text, /District \(2 classes measured\)/);
  assert.match(text, /\(b\) evidence rows: 3 before, 7 after; 2 students with more, 0 with fewer/);
  assert.match(text, /\(a\) teacher mastery badge: unchanged 1, up 0, down 1, newlyRated 1, noLongerRated 0/);
  assert.match(text, /lessons: 1 saved today with sections only \(the readers see no questions\), 1 with an old flat copy \(read in its old form\), 1 older flat lessons/);
  assert.match(text, /\(d\) Honors balance: 0 questions \(core 0, prerequisite 0, CCMR 0\) before; 2 questions/);
});

test('one class first: --class reads only that class; one not found is counted, not named', async () => {
  const db = readOnlyDatabase();
  const report = await runMasteryReadersReport({ db, classIds: ['class-h', 'class-gone'] });
  assert.deepEqual(report.perClass.map((figures) => figures.classId), ['class-h']);
  assert.deepEqual(report.missingClasses, ['class-gone']);
  assert.ok(db.reads.filter((read) => read.collection === 'grades').every((read) => read.where[0][2] === 'class-h'));
  assert.match(describeMasteryReadersReport(report).join('\n'), /Named but not found: 1 class\./);
});

test('a query the project refuses for want of an index stops the run: INCOMPLETE first and last, exit 3, the classes measured so far kept', async () => {
  const report = await runMasteryReadersReport({ db: readOnlyDatabase({ refuseFor: 'class-h' }) });
  assert.equal(report.complete, false);
  assert.equal(exitCodeFor(report), 3);
  assert.deepEqual(report.perClass.map((figures) => figures.classId), ['class-1']);
  const lines = describeMasteryReadersReport(report);
  assert.equal(lines[0], INCOMPLETE_HEADING);
  assert.equal(lines.at(-1), INCOMPLETE_HEADING);
  // Any other failure is not this: no figures at all.
  const broken = readOnlyDatabase();
  const original = broken.collection;
  broken.collection = (name) => (name === 'grades' ? { where: () => { throw new Error('14 UNAVAILABLE'); } } : original(name));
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
    assert.deepEqual(written.rows.map((row) => row.studentId).sort(), ['student-7731', 'student-8842', 'student-9953']);
    assert.ok(!JSON.stringify(written).includes(STUDENT_NAME) && !JSON.stringify(written).includes(STUDENT_EMAIL));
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
  assert.match(help.stdout, /Reads, roughly, per class/);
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
  for (const reader of ['buildStudentMasteryProfile', 'collectStudentEvidence', 'collectAssignmentSkillIds', 'summarizeRigorSequence', 'getStoredAssignmentQuestions', 'assignmentIsForStudent']) {
    assert.match(source, new RegExp(`import \\{[^}]*\\b${reader}\\b[^}]*\\} from '\\.\\./src/`), `${reader} is the product's own, imported`);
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
