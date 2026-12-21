/*
 * listClassTechniqueStages: HOW A CLASS DID ON EACH STAGE (T5).
 *
 * The counting (functions/shared/calculatorTechniques/classStageCounts.mjs)
 * is run with the switch on over records the real grader produced; the
 * callable itself is read as source, as the other gates of
 * functions/gradingFunctions.js are: it refuses while the switch is off before
 * it reads anything, checks the caller teaches the class, writes nothing and
 * returns no student's id, name or answer.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

globalThis.__CALCULATOR_TECHNIQUES__ = true;

const { classTechniqueStageCounts, recordWasAttempted } = await import('../../functions/shared/calculatorTechniques/classStageCounts.mjs');
const { calculatorTechniqueGrader } = await import('../../functions/shared/serverGrading/tools/calculatorTechnique.mjs');
const { readSolveByGraphingItem, solveByGraphingReferenceWork } = await import('../../functions/shared/calculatorTechniques/solveByGraphingEachSide.mjs');

const ITEM = Object.freeze({
  questionId: 'q-tech',
  type: 'calculatorTechnique',
  toolId: 'calculatorTechnique',
  calculatorPolicy: 'graphing',
  prompt: 'A phone plan charges $15 plus $0.40 per GB. The bill was $55. How many GB?',
  calculatorTechnique: { id: 'solveByGraphingEachSide', mode: 'learn', equation: '0.4x + 15 = 55', units: 'GB' },
});
const ORDINARY = Object.freeze({ questionId: 'q-plain', type: 'numeric', prompt: 'What is 2 + 3?', correctAnswer: '5' });
const A = 'assignment-1';

const reference = () => structuredClone(solveByGraphingReferenceWork(readSolveByGraphingItem(ITEM)));
const serverRecord = (work, extra = {}) => {
  const result = calculatorTechniqueGrader().grade(ITEM, work);
  return {
    status: result.isCorrect ? 'correct' : 'attempted',
    attemptCount: 1,
    totalAttempts: 1,
    gradedBy: 'server',
    partGrades: result.parts.map((part) => ({ id: part.id, label: part.label, isComplete: part.isComplete, isCorrect: part.isCorrect, graded: true, weight: part.weight, credit: part.isCorrect ? 1 : 0 })),
    ...extra,
  };
};
const gradeDoc = (records, overrides = null) => ({
  studentId: 'should-not-be-returned',
  displayName: 'Should Not Be Returned',
  gradesByAssignment: { [A]: records },
  ...(overrides ? { teacherGradeOverridesByAssignment: { [A]: overrides } } : {}),
});

test('counts each stage across the class from the server\'s own stage verdicts', () => {
  const answerOnly = { answer: '100', techniqueRecord: null };
  const docs = [
    gradeDoc({ 1: serverRecord(reference()) }),
    gradeDoc({ 1: serverRecord(reference()) }),
    gradeDoc({ 1: serverRecord(answerOnly) }),
    gradeDoc({}),
  ];
  const { items, students } = classTechniqueStageCounts({ assignmentId: A, questions: [ORDINARY, ITEM], gradeDocs: docs });
  assert.equal(students, 4);
  assert.equal(items.length, 1, 'only the technique item is listed');
  const [item] = items;
  assert.equal(item.questionIndex, 1);
  assert.equal(item.number, 2);
  assert.equal(item.catalogNumber, 'G1');
  assert.equal(item.mode, 'learn');
  assert.equal(item.attempted, 3);
  assert.equal(item.allStagesPassed, 2);
  assert.deepEqual(Object.fromEntries(item.stages.map((stage) => [stage.id, [stage.passed, stage.notPassed]])), {
    'left-graphed': [2, 1],
    'right-graphed': [2, 1],
    'window-shows-crossing': [2, 1],
    'crossing-read': [2, 1],
    'answer-from-point': [3, 0],
  });
});

test('an attempt the server did not grade is not counted as a stage verdict, only as not server-graded', () => {
  const claimed = serverRecord(reference(), { gradedBy: 'client' });
  const { items: [item] } = classTechniqueStageCounts({ assignmentId: A, questions: [ITEM], gradeDocs: [gradeDoc({ 0: claimed })] });
  assert.equal(item.attempted, 0);
  assert.equal(item.notServerGraded, 1);
  assert.ok(item.stages.every((stage) => stage.passed === 0 && stage.notPassed === 0));
});

test('a forged record is counted as the server graded it: a claimed point that is not on the lines passes nothing', () => {
  const work = reference();
  const tap = work.techniqueRecord.actions.find((action) => action.type === 'point-tapped');
  tap.x = 90;
  tap.y = 51;
  const { items: [item] } = classTechniqueStageCounts({ assignmentId: A, questions: [ITEM], gradeDocs: [gradeDoc({ 0: serverRecord(work) })] });
  assert.equal(item.stages.find((stage) => stage.id === 'crossing-read').passed, 0);
  assert.equal(item.allStagesPassed, 0);
});

test('a teacher override is counted beside the server\'s verdict, which stays as graded', () => {
  const { items: [item] } = classTechniqueStageCounts({
    assignmentId: A,
    questions: [ITEM],
    gradeDocs: [gradeDoc({ 0: serverRecord({ answer: '100', techniqueRecord: null }) }, { 0: { score: 100, reason: 'Did it on paper' } })],
  });
  assert.equal(item.overridden, 1);
  assert.equal(item.allStagesPassed, 0);
});

test('nothing about a student is returned: no id, no name, no answer', () => {
  const result = classTechniqueStageCounts({ assignmentId: A, questions: [ITEM], gradeDocs: [gradeDoc({ 0: serverRecord(reference()) })] });
  const text = JSON.stringify(result);
  assert.doesNotMatch(text, /should-not-be-returned|Should Not Be Returned/);
  assert.doesNotMatch(text, /"response"|"answer"|by tap/);
});

test('teacher-excluded questions are skipped and renumber like Review My Work; unattempted records are not counted', () => {
  assert.equal(recordWasAttempted(null), false);
  assert.equal(recordWasAttempted({ status: 'not-started' }), false);
  const { items: [item] } = classTechniqueStageCounts({
    assignmentId: A,
    questions: [{ ...ORDINARY, teacherExcluded: true }, ITEM],
    gradeDocs: [gradeDoc({ 1: { status: 'not-started', gradedBy: 'server' } })],
  });
  assert.equal(item.number, 1);
  assert.equal(item.attempted, 0);
});

const SOURCE = fs.readFileSync(new URL('../../functions/gradingFunctions.js', import.meta.url), 'utf8');
const body = (() => {
  const start = SOURCE.indexOf('exports.listClassTechniqueStages = onCall(');
  assert.ok(start > 0, 'the callable is declared');
  const end = SOURCE.indexOf('\n}));', start);
  return SOURCE.slice(start, end);
})();

test('the callable: district-wrapped, refuses while off before any read, then checks the teacher of the class', () => {
  assert.match(body, /withCallerDistrict\("listClassTechniqueStages"/);
  const signIn = body.indexOf('if (!request.auth?.uid) throw new HttpsError("unauthenticated"');
  const off = body.indexOf('if (!calculatorTechniquesOn()) throw new HttpsError("failed-precondition"');
  assert.ok(signIn > 0 && off > signIn, 'a signed-out caller is asked to sign in first');
  const teacher = body.indexOf('await requireClassTeacher(request, classId)');
  const firstRead = body.indexOf('getFirestore()');
  assert.ok(off > 0 && teacher > off && firstRead > teacher, 'switch, then teacher of record, then the first read');
  assert.match(body, /studentMatchesAssignmentAudience\(\{ assignment, classId \}\)/);
});

test('the callable writes nothing, reads no draft, and returns only counts', () => {
  assert.doesNotMatch(body, /\.(set|update|add|delete|create)\(|runTransaction|batch\(\)/);
  assert.doesNotMatch(body, /studentWorkspaceDrafts/);
  assert.doesNotMatch(body, /studentId|displayName|studentName/);
  assert.match(body, /items: counts\.items/);
});

test('the class\'s students are asked as a list would be: through rosterMembership, never a classId query of its own', async () => {
  // singleClassGuard.test.mjs: new code does not add a grades query by classId.
  assert.match(body, /const \{ studentsOfClassFilter \} = await import\("\.\/shared\/rosterMembership\.mjs"\);/);
  assert.match(body, /db\.collection\("grades"\)\.where\(\.\.\.studentsOfClassFilter\(classId\)\)/);
  assert.doesNotMatch(body, /where\(\s*["'](?:classId|classPeriod|assignedTeacherEmail)["']/);
  const { studentsOfClassFilter, classIdsOfStudent } = await import('../../functions/shared/rosterMembership.mjs');
  // Today the one class on the student's record: the same students classIdsOfStudent places in the class.
  assert.deepEqual(studentsOfClassFilter(' class-1 '), ['classId', '==', 'class-1']);
  assert.deepEqual(classIdsOfStudent({ classId: 'class-1' }), ['class-1']);
});
