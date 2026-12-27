/*
 * One right answer, and one way to read the question (content review, group 2).
 * Every row is graded with the graders students meet: the lesson screen's and
 * the server's. A box that two different answers fitted now takes one of them,
 * and its words say which.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { lessonFiles } from '../../scripts/lib/gradingParityAudit/realItems.mjs';
import { typedBoxesOf, screenVerdict, serverVerdict } from '../../scripts/lib/gradingParityAudit/audit.mjs';
import { resolveFamilyPreviewInstance } from '../../functions/shared/questionFamilyInstance.mjs';

const files = lessonFiles();
const lessons = new Map();
const questionsOf = (lesson) => {
  if (!lessons.has(lesson)) {
    const file = files.find((path) => path.endsWith(`/${lesson}.json`));
    assert.ok(file, `no lesson ${lesson}`);
    lessons.set(lesson, parseAssignmentBlueprintText(readFileSync(file, 'utf8')).questions);
  }
  return lessons.get(lesson);
};
const questionOf = (lesson, id, index = 0) => {
  const authored = questionsOf(lesson).find((question) => String(question.questionId) === id);
  assert.ok(authored, `no question ${id} in ${lesson}`);
  return authored.questionFamily ? resolveFamilyPreviewInstance(authored, { index }).question : authored;
};
const verdictOf = (question, boxId, value) => {
  const keyed = Object.fromEntries(question.answerFields.map((field) => [field.id, String(field.answer)]));
  const field = question.answerFields.find((entry) => entry.id === boxId);
  assert.ok(field, `no box ${boxId}`);
  const box = typedBoxesOf(question).find((entry) => entry.id === boxId) || { id: boxId, field, others: keyed };
  const screen = screenVerdict(question, box, value);
  return `${screen.verdict}/${serverVerdict(question, screen, box).verdict}`;
};

const SUBSTITUTION = 'T2_L2_Solving_Systems_by_Substitution';
const LINES = 'L2_Vertical_and_Horizontal_Transformations_of_Linear_Functions';
const CASES = [
  // 4x + 4y = 20 and x + y = 5 are one line, so each box asks for the side that holds x and y.
  ...[[SUBSTITUTION, 'm3t2l2-cw-9'], [`${SUBSTITUTION}_Honors`, 'm3t2l2h-cw-9']].flatMap(([lesson, id]) => [
    [lesson, id, 'money', ['4x+4y', '4y+4x', '4(x+y)'], ['x+y', '4x+y', '4xy', '20']],
    [lesson, id, 'tickets', ['x+y', 'y+x'], ['4x+4y', 'x-y', 'xy', '5']],
  ]),
  // 261 adults and 188 children: 261 + 188 = 449 and 7(261) + 5(188) = 2767.
  ...[[SUBSTITUTION, 'm3t2l2-cw-12'], [`${SUBSTITUTION}_Honors`, 'm3t2l2h-cw-12']].map(([lesson, id]) => (
    [lesson, id, 'fees', ['7x+5y=2767', '5y+7x=2767'], ['7x+5y=2768', '5x+7y=2767', '7x+5y=449']])),
  ['T1_L3_Modeling_and_Solving_Linear_Inequalities', 'm3l3-cw-8', 'c', ['180'], ['240', '540', '700']],
  ['T1_L3_Modeling_and_Solving_Linear_Inequalities_Honors', 'm3l3h-cw-5', 'c', ['180'], ['240', '540', '700']],
  ['T1_L3_Modeling_and_Solving_Linear_Inequalities_Honors', 'm3l3h-pr-14', 'less', ['h>10', '10<h'], ['h<10', 'h>=10', 'h>20']],
  ['T1_L1_Solving_Linear_Equations_Honors', 'm3l1h-cw-17', 'never', ['12'], ['13', '6', '10']],
  ['L2_Operations_with_Radical_Expressions', 'a2r2-p-11', 'perimeterC', ['8√3'], ['13.86', '4√3', '2√12+4√3', '16√3']],
];

for (const [lesson, id, box, right, wrong] of CASES) {
  test(`${lesson} ${id} ${box}: one right answer`, () => {
    const question = questionOf(lesson, id);
    for (const value of right) assert.equal(verdictOf(question, box, value), 'right/right', `${value} is right`);
    for (const value of wrong) assert.doesNotMatch(verdictOf(question, box, value), /right/, `${value} is not right`);
  });
}

const labelOf = (question, box) => question.answerFields.find((field) => field.id === box).label;

test('a move of f(x) = x is asked about the form, for any function f', () => {
  // f(x + 3) and f(x) + 3 are the same line when f(x) = x; the words must choose between them.
  assert.match(labelOf(questionOf(LINES, 'l2-cw-3'), 'tTerms'), /any function f.*left 3/);
  assert.match(labelOf(questionOf(LINES, 'l2-cw-3'), 'wTerms'), /any function f.*up 3/);
  assert.match(questionOf(LINES, 'l2-pr-7').prompt, /any function f/);
  assert.match(questionOf(LINES, 'l2-pr-12').prompt, /any function f/);
});

test('the fair has a whole number of adults and children', () => {
  const [people, dollars] = [449, 2767];
  const adults = (dollars - 5 * people) / 2;
  assert.deepEqual([adults, people - adults], [261, 188]);
  for (const lesson of [SUBSTITUTION, `${SUBSTITUTION}_Honors`]) {
    const text = JSON.stringify(questionOf(lesson, lesson === SUBSTITUTION ? 'm3t2l2-cw-12' : 'm3t2l2h-cw-12'));
    assert.match(text, /\$2,767/);
    assert.doesNotMatch(text, /2,?768/);
  }
});

test('the words say what the answer box, the graph or the card needs', () => {
  assert.match(questionOf('T1_L3_Modeling_and_Solving_Linear_Inequalities', 'm3l3-cw-8').prompt, /a number for the third/);
  assert.match(questionsOf('District_DOL1_Technology_Graph_Analysis_Review').find((question) => /sign-up fee/.test(question.prompt)).prompt, /per hour.*including parts of an hour/);
  assert.match(questionOf('5_Solving_Radical_Equations', 'sr-p-9').prompt, /Square both sides anyway/);
  for (const packet of ['Algebra1_Thanksgiving_Packet', 'Algebra1_Thanksgiving_Packet_Honors']) {
    assert.match(JSON.stringify(questionOf(packet, 'tg-u1-q2')), /Two of the people are 15\./);
  }
  const { options, answer } = questionOf('T2_L1_Solving_Systems_by_Graphing', 'm3t2l1-cw-5').answerFields.find((field) => field.id === 'money');
  assert.equal(options.filter((option) => /3,000/.test(option.label ?? option)).length, 1);
  assert.match(String(answer), /raises exactly \$3,000/);
});
