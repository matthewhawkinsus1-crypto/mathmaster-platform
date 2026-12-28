import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LAB_FIELDS, LESSON_FIELDS, countLabsAndLessons, countLines } from '../../scripts/lib/labsNotNamedByLesson.mjs';
import { readOnlyStore } from './helpers/readOnlyFirestore.mjs';

/*
 * The read-only count of modeling labs whose lesson and criteria do not agree
 * (scripts/count-labs-not-named-by-lesson.mjs). Proven here, against a store
 * that throws on any write:
 *   - each lab question and each criteria record lands in exactly one count;
 *   - only `assignmentId` is read from the criteria (never the criteria
 *     themselves), and only the masked fields from a lesson;
 *   - nothing is written, and no id reaches the printed lines;
 *   - the script has no write in it.
 */

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lab = (labId) => ({ questionId: `q-${labId}`, type: 'modelingLab', labDefinition: { labId } });

const seeded = () => readOnlyStore(new Map([
  // Agrees: a section's question names lab-a, whose criteria name L1.
  ['assignments/L1', { schemaVersion: 5, title: 'SECRET TITLE', sections: [{ id: 's', questions: [lab('lab-a'), { questionId: 'plain' }] }], studentOverrides: { s1: {} } }],
  // The older flat list: one that agrees (a bare labId on the question), one with no criteria.
  ['assignments/L2', { questions: [{ questionId: 'q', labId: ' lab-b ' }, lab('lab-missing')] }],
  // A copy: its question names lab-a, whose criteria name L1, not L3.
  ['assignments/L3', { schemaVersion: 5, sections: [{ id: 's', questions: [lab('lab-a')] }] }],
  // No lab question; criteria name it all the same.
  ['assignments/L4', { schemaVersion: 5, sections: [{ id: 's', questions: [{ questionId: 'plain' }] }] }],
  ['modelingLabDefinitions/lab-a', { assignmentId: 'L1', evaluation: { targetParameters: { m: 2 } } }],
  ['modelingLabDefinitions/lab-b', { assignmentId: 'L2', rubric: { secret: true } }],
  ['modelingLabDefinitions/lab-stray', { assignmentId: 'L4' }],
  ['modelingLabDefinitions/lab-orphan', { assignmentId: 'gone' }],
  ['modelingLabDefinitions/lab-none', { title: 'x' }],
  ['grades/s1', { gradesByAssignment: { L1: {} } }],
]));

test('each lab question and each criteria record lands in exactly one count', async () => {
  const { db } = seeded();
  const { totals, ids, readOnly } = await countLabsAndLessons({ db, pageSize: 2 });
  assert.equal(readOnly, true);
  assert.deepEqual(totals, {
    criteriaRead: 5,
    lessonsRead: 4,
    lessonsWithALabQuestion: 3,
    labQuestions: 4,
    labQuestionsGradedAsBefore: 2,
    labQuestionsWithNoCriteria: 1,
    labQuestionsWhoseCriteriaNameAnotherLesson: 1,
    lessonsWithALabThatCannotBeGraded: 2,
    criteriaNamedByTheirLesson: 2,
    criteriaNotNamedByTheirLesson: 1,
    criteriaWhoseLessonIsMissing: 1,
    criteriaNamingNoLesson: 1,
  });
  assert.equal(totals.labQuestions, totals.labQuestionsGradedAsBefore + totals.labQuestionsWithNoCriteria + totals.labQuestionsWhoseCriteriaNameAnotherLesson);
  assert.equal(totals.criteriaRead, totals.criteriaNamedByTheirLesson + totals.criteriaNotNamedByTheirLesson + totals.criteriaWhoseLessonIsMissing + totals.criteriaNamingNoLesson);
  assert.deepEqual(ids, {
    lessonsWithALabThatCannotBeGraded: ['L2', 'L3'],
    labQuestionsWithNoCriteria: [{ lessonId: 'L2', labId: 'lab-missing' }],
    labQuestionsWhoseCriteriaNameAnotherLesson: [{ lessonId: 'L3', labId: 'lab-a', criteriaName: 'L1' }],
    criteriaNotNamedByTheirLesson: [{ labId: 'lab-stray', lessonId: 'L4' }],
    criteriaWhoseLessonIsMissing: [{ labId: 'lab-orphan', lessonId: 'gone' }],
    criteriaNamingNoLesson: ['lab-none'],
  });
});

test('the page size does not change a count', async () => {
  const one = await countLabsAndLessons({ db: seeded().db, pageSize: 1 });
  const many = await countLabsAndLessons({ db: seeded().db, pageSize: 500 });
  assert.deepEqual(one, many);
});

test('nothing is written, two collections are read, and only the masked fields', async () => {
  const { db, attempts, reads, masks } = seeded();
  const found = await countLabsAndLessons({ db });
  assert.deepEqual(attempts, []);
  assert.deepEqual([...new Set(reads)].sort(), ['assignments', 'modelingLabDefinitions']);
  assert.ok(masks.length >= 2);
  masks.forEach(([label, fields]) => assert.deepEqual(fields, label === 'modelingLabDefinitions' ? [...LAB_FIELDS] : [...LESSON_FIELDS], label));
  assert.deepEqual([...LAB_FIELDS], ['assignmentId'], 'the criteria themselves are never read');
  assert.ok(!LESSON_FIELDS.includes('studentOverrides') && !LESSON_FIELDS.includes('title'));
  const everything = JSON.stringify(found);
  assert.doesNotMatch(everything, /SECRET TITLE|targetParameters|rubric|secret/);
});

test('the printed lines are numbers: no lesson or lab id is in them', async () => {
  const found = await countLabsAndLessons({ db: seeded().db });
  const lines = countLines(found);
  assert.equal(lines.length, 6);
  const printed = lines.join('\n');
  ['L1', 'L2', 'L3', 'L4', 'lab-a', 'lab-b', 'lab-missing', 'lab-stray', 'lab-orphan', 'lab-none', 'gone'].forEach((id) => assert.ok(!printed.includes(id), id));
  assert.match(lines[0], /^4 lesson\(s\) read; 3 have a modeling lab question \(4 lab question\(s\) in all\)\.$/);
  assert.match(lines[4], /^1 criteria record\(s\) name a lesson none of whose questions names them/);
});

test('a store that is empty counts nothing and does not throw', async () => {
  const { totals } = await countLabsAndLessons({ db: readOnlyStore(new Map()).db });
  assert.ok(Object.values(totals).every((value) => value === 0));
});

test('the script and its library have no write in them, and the script goes through the one opener', () => {
  const tool = readFileSync(path.join(repo, 'scripts/count-labs-not-named-by-lesson.mjs'), 'utf8');
  const library = readFileSync(path.join(repo, 'scripts/lib/labsNotNamedByLesson.mjs'), 'utf8');
  // The database is asked for two collections and nothing else; no document is addressed, so none can be written.
  // (`.set(` and `.add(` in the library are its own Map and Set.)
  [tool, library].forEach((source) => assert.doesNotMatch(source, /\.(update|delete|create)\(|\.doc\(|batch\(|runTransaction|bulkWriter|recursiveDelete/));
  assert.deepEqual([...new Set(library.match(/\bdb\.\w+/g))], ['db.collection']);
  assert.deepEqual(library.match(/db\.collection\('[^']+'\)\.orderBy\(documentIdField\)\.select\(/g), ["db.collection('modelingLabDefinitions').orderBy(documentIdField).select(", "db.collection('assignments').orderBy(documentIdField).select("]);
  assert.doesNotMatch(tool, /\bdb\.\w+/);
  assert.match(tool, /^import '\.\/lib\/operatorLoadGuard\.mjs';$/m);
  assert.match(tool, /openDatabase\(project\)/);
  assert.match(tool, /--confirm-project/);
  assert.doesNotMatch(tool, /firebase-admin/);
  // The only file it writes is the private one, when --out is given.
  assert.equal(tool.match(/writeFileSync\(/g).length, 1);
  assert.match(tool, /flag: 'wx', mode: 0o600/);
});
