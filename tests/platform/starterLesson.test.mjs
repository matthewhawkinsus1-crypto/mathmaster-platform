/*
 * THE STARTER LESSON (src/platform/teacher/firstDay/starterLesson.js), as a teacher creates it.
 *
 * Every key is worked out here, from what the student is shown, and marked by the server's grader; so is a
 * plausible wrong answer. What Create saves is handed to the real Firestore client's own check (no network).
 */
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { deleteApp, initializeApp } from 'firebase/app';
import { doc, getFirestore, terminate, writeBatch } from 'firebase/firestore';
import { STARTER_LESSON, starterLessonSummary, starterLessonText } from '../../src/platform/teacher/firstDay/starterLesson.js';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { backUpQuestion, workedSolution } from '../../src/platform/supports/families/linearEquations.js';
import { buildQuestionHints } from '../../src/platform/supports/hints/questionHints.js';
import { canonicalV5PersistencePatch } from '../../src/platform/contract/storedAssignmentV5.js';
import { isFamilyBackedQuestion, resolveQuestionFamilyDefinition } from '../../functions/shared/questionFamilyInstance.mjs';
import { buildFamilyQuestion, createFamilyInstanceSequence, measureFamilyCapacity } from '../../functions/shared/questionFamilyEngine.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { equationWorkspaceWork, STEP_ALGEBRA_CONTRACT_VERSION, STEP_ALGEBRA_TOOL_ID } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';

const { model, questions, semantic } = compileTeacherImport(starterLessonText());
const byId = new Map(questions.map((question) => [question.questionId, question]));

const app = initializeApp({ projectId: 'demo-starter-lesson', apiKey: 'none' }, 'starter-lesson');
const db = getFirestore(app);
after(async () => { await terminate(db); await deleteApp(app); });

const right = (question, answers) => gradeServerResponse({ question, response: { kind: 'fields', fields: Object.entries(answers).map(([id, value]) => ({ id, value: String(value) })) } }).isCorrect;

/** Twenty-four students' versions of a question with changing numbers. */
const versionsOf = (question) => Array.from({ length: 24 }, (_, student) => {
  const definition = resolveQuestionFamilyDefinition(question, { slotKey: `test|${question.questionId}` });
  assert.ok(!definition.error, `${question.questionId}: ${definition.error}`);
  const instance = createFamilyInstanceSequence(definition.family, definition.constraintValues, `student-${student}`).instanceAt(0);
  return buildFamilyQuestion({ family: definition.family, instance, constraintValues: definition.constraintValues, authored: question, tool: definition.tool });
});

/** Every version a question can ever show, to a student with or without smaller numbers (the reduce-complexity support). */
const everyVersionOf = (question, support) => {
  const { family, constraintValues, tool } = resolveQuestionFamilyDefinition(question, { slotKey: `test|${question.questionId}`, support });
  const { capacity, exact } = measureFamilyCapacity(family, constraintValues);
  assert.ok(exact && capacity > 100, `${question.questionId}: ${capacity} versions, each counted`);
  const sequence = createFamilyInstanceSequence(family, constraintValues, 'every');
  return Array.from({ length: capacity }, (_, index) => buildFamilyQuestion({ family, instance: sequence.instanceAt(index), constraintValues, authored: question, tool }));
};

/** What the step solver sends when a student's last line is x = `value`, marked by the server. */
const solvedAs = (question, value) => gradeServerResponse({ question, response: buildToolResponse({
  question, toolId: STEP_ALGEBRA_TOOL_ID, contractVersion: STEP_ALGEBRA_CONTRACT_VERSION, work: equationWorkspaceWork({ equation: { left: 'x', right: String(value) } }),
}) });

/** The value of a side such as "3(x - 4)", "-2x + 7" or "5 - 3x" at x = `at`. */
const valueOf = (side, letter, at) => {
  const text = side.replace(/[−–]/g, '-').replace(/\\left|\\right|\$|\s/g, '')
    .replace(new RegExp(`(\\d)(?=[${letter}(])`, 'g'), '$1*').replaceAll(letter, `(${at})`).replace(/-\(/g, '-1*(');
  assert.match(text, /^[-+*().\d]+$/, side);
  return Function(`"use strict"; return (${text});`)();
};

test('it passes review with no error and nothing to warn of, in four parts and twelve questions', () => {
  assert.equal(model.isValid, true, model.errors.join('\n'));
  assert.deepEqual([...semantic.errors, ...semantic.warnings, ...(model.warnings || [])], []);
  assert.deepEqual([model.hiddenHints, model.hiddenExamples].flatMap((advice) => advice?.warnings || []), [], 'every hint reaches the student');
  assert.deepEqual(STARTER_LESSON.sections.map(({ role, questions: list }) => [role, list.length]), [['warmup', 2], ['classwork', 4], ['practice', 4], ['dol', 2]]);
  assert.deepEqual(starterLessonSummary(), { title: 'Two-Step Equations: Undo, Then Check', questions: 12, minutes: 45 });
  assert.equal(questions.length, 12);
});

test('an Algebra I lesson: solving counts toward A.5A first; the Warm-Up is grade 7 review', () => {
  assert.equal(STARTER_LESSON.assignment.courseId, 'algebra1');
  const named = Object.fromEntries(questions.map(({ questionId, standard, alignments }) => {
    assert.deepEqual(alignments.filter(({ role }) => role === 'primary').map(({ code }) => code), [standard], `${questionId}: one first standard, and it is the one credited`);
    return [questionId.slice(8), [standard, ...alignments.filter(({ role }) => role === 'secondary').map(({ code }) => code)].join(' ')];
  }));
  assert.deepEqual(named, {
    'wu-1': '7.11B 7.11A', 'wu-2': '7.10A', 'cw-1': 'A.5A 7.11A', 'cw-2': 'A.5A 7.11A', 'cw-3': 'A.5A 7.11A 7.10A', 'cw-4': 'A.5A 7.11A',
    'pr-1': 'A.5A 7.11A', 'pr-2': 'A.5A 7.11A', 'pr-3': 'A.5A 7.11A', 'pr-4': 'A.5A 7.11A 7.10A', 'dol-1': 'A.5A 7.11A', 'dol-2': 'A.5A 7.11A',
  });
});

test('nothing is asked that the lesson does not teach: the variable is on one side only', () => {
  for (const question of questions.filter(isFamilyBackedQuestion)) for (const { rightExpression } of versionsOf(question)) assert.match(String(rightExpression), /^-?\d+$/, question.questionId);
});

test('what Create saves has no field the database refuses, and names no district', () => {
  const saved = canonicalV5PersistencePatch(model.assignmentV5);
  assert.doesNotThrow(() => writeBatch(db).set(doc(db, 'assignments', 'starter'), saved));
  assert.doesNotThrow(() => writeBatch(db).set(doc(db, 'assignments', 'starter'), { questions }));
  assert.throws(() => writeBatch(db).set(doc(db, 'assignments', 'starter'), { a: undefined }), /undefined/, 'the check would see one');
  assert.doesNotMatch(starterLessonText(), /district|school year|https?:|©/i);
});

test('the five questions with the same numbers for everyone: the key is right, a usual slip is not', () => {
  const cases = {
    'starter-wu-1': [{ four: 3 * 4 + 4, five: 3 * 5 + 4, which: 'x = 5' }, { four: 34 + 4 }],
    'starter-wu-2': [{ equation: '5h + 7 = 27', meaning: 'The cost of the climbing without the shoes' }, { equation: '7h + 5 = 27' }],
    'starter-cw-2': [{ where: 'Step 1', fixed: 22 + 6, solution: (22 + 6) / 4 }, { solution: 4 }],
    'starter-cw-3': [{ equation: '6b + 18 = 78', blocks: (78 - 18) / 6, minutes: ((78 - 18) / 6) * 5 }, { minutes: 10 }],
    'starter-pr-4': [{ solution: (62 - 6) / 7, fewer: 62 - 7 * ((62 - 6) / 7 - 1) }, { fewer: 7 }],
  };
  assert.deepEqual(questions.filter((question) => !isFamilyBackedQuestion(question)).map(({ questionId }) => questionId), Object.keys(cases));
  for (const [id, [key, slip]] of Object.entries(cases)) {
    assert.equal(right(byId.get(id), key), true, `${id}: the key`);
    assert.equal(right(byId.get(id), { ...key, ...slip }), false, `${id}: the slip`);
  }
});

test('the equations with their own numbers: each version\'s answer makes its equation true, and is a whole number', () => {
  const ids = ['starter-cw-1', 'starter-cw-4', 'starter-pr-1', 'starter-pr-2', 'starter-pr-3', 'starter-dol-1', 'starter-dol-2'];
  for (const id of ids) {
    const versions = versionsOf(byId.get(id));
    assert.ok(new Set(versions.map(({ prompt }) => prompt)).size > 12, `${id}: students get different equations`);
    for (const version of versions) {
      const { prompt, leftExpression: left, rightExpression: other } = version;
      // The lesson's own numbers carry no key: worked out here, from what the student is shown.
      const at = (value) => valueOf(String(left), 'x', value);
      const answer = Number(version.generatedAnswer ?? (Number(other) - at(0)) / (at(1) - at(0)));
      assert.deepEqual([answer, answer + 1].map((value) => { const mark = solvedAs(version, value); return [mark.graded, mark.isCorrect]; }), [[true, true], [true, false]], `${id}: the server marks ${prompt}`);
      assert.ok(Number.isInteger(answer), `${id}: ${prompt}`);
      assert.equal(valueOf(String(left), 'x', answer), valueOf(String(other), 'x', answer), `${id}: ${prompt} at ${answer}`);
      assert.notEqual(valueOf(String(left), 'x', answer + 1), valueOf(String(other), 'x', answer + 1), `${id}: only that answer`);
      assert.doesNotMatch(prompt, /\{\{/);
      if (id === 'starter-cw-4' || id === 'starter-pr-3' || id === 'starter-dol-2') assert.match(String(left), /\(/, `${id} has parentheses`);
    }
  }
});

test('"Watch the signs" is true: every version, for every student, has a negative number in it', () => {
  const asked = questions.filter(({ prompt }) => /watch the signs/i.test(prompt));
  assert.deepEqual(asked.map(({ questionId }) => questionId), ['starter-pr-2']);
  const versions = [null, 'reduce-complexity'].flatMap((support) => everyVersionOf(asked[0], support).map((version) => ({ ...version, support })));
  for (const { support, prompt, leftExpression, rightExpression } of versions) {
    // A negative number begins a side; "3x - 5 = 10" only takes away.
    assert.ok([leftExpression, rightExpression].some((side) => /^\s*[-−–]\s*\d/.test(String(side))), `no negative (${support || 'no support'}): ${prompt}`);
  }
  for (const { prompt, leftExpression, rightExpression } of versions) {
    assert.match(prompt, /^Solve \$\dx [+-] \d = -\d+\$\. Watch the signs\.$/, 'written as a person would');
    // Within the platform's own limits for a student with smaller numbers, so nobody loses that support here.
    const [, a, sign, b] = /^(\d)x ([+-]) (\d)$/.exec(leftExpression);
    const x = (Number(rightExpression) - Number(`${sign}${b}`)) / Number(a);
    assert.ok(a >= 2 && a <= 6 && b <= 8 && Number.isInteger(x) && Math.abs(x) <= 6, prompt);
  }
});

test('a student stuck on any equation gets help about its own numbers: hints, Back up and the worked solution', () => {
  for (const question of questions.filter(isFamilyBackedQuestion)) for (const version of versionsOf(question)) {
    const said = `${question.questionId}: ${version.prompt}`;
    assert.ok(buildQuestionHints(version).some(({ source }) => source === 'family'), `${said}: hints`);
    assert.ok(backUpQuestion(version), `${said}: Back up`);
    assert.ok(workedSolution(version), `${said}: the worked solution`);
  }
});
