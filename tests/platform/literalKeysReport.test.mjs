// What scripts/report-literal-questions-without-a-key.mjs counts
// (scripts/lib/literalKeysReport.mjs). The command itself runs against the
// Firestore emulator in tests/integration/literalKeysReport.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { countLines, gatherLiteralKeys, literalKeyState } from '../../scripts/lib/literalKeysReport.mjs';
import { gradeLiteralResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';

const BOX = { type: 'literal', solveFor: 'w', equationLatex: 'A = l*w', answer: 'A/l' };
const SOUND = { type: 'literal', solveFor: 'w', formula: 'A = l*w', answer: 'A/l', acceptedAnswers: ['A/l'] };

test('a question whose right answer is marked wrong is counted, and one marked right is not', () => {
  assert.equal(gradeLiteralResponse(BOX, 'A/l').isCorrect, false);
  assert.deepEqual(literalKeyState(BOX), { onBalance: false, drawn: false, everyAnswerWrong: true, answerWritten: true, formulaNotShown: true });
  assert.equal(gradeLiteralResponse(SOUND, 'A/l').isCorrect, true);
  assert.deepEqual(literalKeyState(SOUND), { onBalance: false, drawn: false, everyAnswerWrong: false, answerWritten: false, formulaNotShown: false });
  assert.equal(literalKeyState({ ...BOX, answer: undefined }).answerWritten, false);
  assert.equal(literalKeyState({ ...SOUND, acceptedAnswers: [] }).everyAnswerWrong, true);
  assert.equal(literalKeyState({ type: 'multiAnswer', answer: 'x' }), null);
});

test('the balance needs no key, and falls back to the box when it cannot be built', () => {
  assert.deepEqual(literalKeyState({ ...BOX, workspace: true }), { onBalance: true, drawn: false, everyAnswerWrong: false, answerWritten: false, formulaNotShown: false });
  assert.equal(literalKeyState({ ...BOX, workspace: true, solveFor: undefined }).everyAnswerWrong, true);
});

test('a question drawn for each student writes its own key', () => {
  for (const drawn of [{ generator: { kind: 'literalLinear' } }, { questionFamily: { id: 'f' } }]) {
    assert.deepEqual(literalKeyState({ type: 'literal', ...drawn }), { onBalance: false, drawn: true, everyAnswerWrong: false, answerWritten: false, formulaNotShown: false });
  }
});

test('a question given as variants is judged by them', () => {
  assert.equal(literalKeyState({ ...BOX, variants: [{ formula: 'A = l*w', acceptedAnswers: ['A/l'] }] }).everyAnswerWrong, false);
  assert.equal(literalKeyState({ ...SOUND, variants: [{ acceptedAnswers: ['A/l'] }, { acceptedAnswers: [], answer: 'A/l' }] }).everyAnswerWrong, true);
});

test('lessons are read in pages, by district, and an excluded question is left out', async () => {
  const lessons = [
    { district: 'north', assignedClassIds: ['c'], sections: [{ questions: [BOX, BOX, SOUND] }], questions: [BOX, BOX, SOUND] },
    { district: 'north', assignedClassIds: ['c'], archived: true, questions: [BOX] },
    { district: 'south', sections: [{ questions: [{ ...BOX, teacherExcluded: true }, null] }] },
    { questions: [{ ...BOX, workspace: true }] },
  ];
  const docs = lessons.map((lesson) => ({ data: () => lesson }));
  const page = (from, size) => ({ limit: (n) => page(from, n), startAfter: (doc) => page(docs.indexOf(doc) + 1, size), get: async () => ({ docs: docs.slice(from, from + size) }) });
  const db = { collection: (name) => { assert.equal(name, 'assignments'); return { orderBy: () => ({ select: () => page(0, 0) }) }; } };
  for (const pageSize of [1, 2, 3, 100]) {
    // eslint-disable-next-line no-await-in-loop
    const districts = await gatherLiteralKeys({ db, pageSize });
    assert.deepEqual(Object.keys(districts).sort(), ['(no district on the record)', 'north', 'south']);
    const { north, south } = districts;
    assert.deepEqual([north.lessons, north.literal, north.everyAnswerWrong, north.lessonsWithNoKey, north.assignedLessonsWithNoKey, north.assignedWithNoKey], [2, 4, 3, 2, 1, 2], `pages of ${pageSize}`);
    assert.deepEqual([south.literal, south.lessonsWithNoKey, south.assignedLessonsWithNoKey], [0, 0, 0]);
    assert.equal(districts['(no district on the record)'].onBalance, 1);
    const printed = countLines(districts).join('\n');
    assert.match(printed, /every answer is marked wrong +3/);
    assert.doesNotMatch(printed, /A = l|A\/l/);
  }
  assert.deepEqual(countLines({}), ['No stored lesson was found.']);
});
