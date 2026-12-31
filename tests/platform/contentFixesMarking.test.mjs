/*
 * The marking fixes of the content quality review (docs/plans/content-fixes-1-marking.md),
 * each checked with the graders students meet: the lesson screen's and the server's.
 *
 * One line a box: right answers a student may write, then wrong ones. The
 * first right answer is the key as this version of the question states it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { lessonFiles } from '../../scripts/lib/gradingParityAudit/realItems.mjs';
import { typedBoxesOf, screenVerdict, serverVerdict } from '../../scripts/lib/gradingParityAudit/audit.mjs';
import { resolveFamilyPreviewInstance } from '../../functions/shared/questionFamilyInstance.mjs';
import { gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { gradeComposedWorkflowWork } from '../../functions/shared/serverGrading/questionGraders/composedWorkflow.mjs';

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

const DOL2 = 'District_DOL2_Absolute_Value_and_3x3_Systems_Review';
const PACKET = 'Algebra2_Honors_Thanksgiving_Packet';
const CASES = [
  ['L1_nth_Roots', 'a2r1-cw-11', 'radicand', ['144a^4', '(144a^4)', 'a^4*144'], ['12a^2*12a^2', '8a^2*18a^2', '144a^2', '-144a^4']],
  ['L2_Operations_with_Radical_Expressions', 'a2r2-wu-3', 'binomials', ['x^2-64', '(x^2-64)', '-64+x^2'], ['(x+8)(x-8)', 'x^2+8x-8x-64', 'x^2+64', 'x^2-16']],
  ['L2_Operations_with_Radical_Expressions', 'a2r2-cw-8', 'radicand', ['1000a^3', '1000*a^3'], ['100a^2*10a', '(10a)^3', '1000a^2', '110a^3']],
  ['T1_L1-2_Properties_of_Integer_Exponents', 'm4t1l1-dol-3', 'zero', ['8', '8.0', '(8)'], ['8x^0', '16/2', '1', '0', '8x']],
  ['T1_L4_Rewriting_Square_Roots', 'm4t1l4-wu-1', 'square', ['121', '121.0'], ['11^2', '242/2', '22', '112']],
  [PACKET, 'tgp-u3-7', 'inside', ['2x^2-1', '-1+2x^2'], ['2x^2+2-3', '2(x^2+1)-3', '2x^2+1', '2x^2-3']],
  [PACKET, 'tgp-u3-7', 'square', ['4x^2-12x+9', '9-12x+4x^2'], ['4x^2-6x-6x+9', '(2x-3)^2', '4x^2+9', '4x^2-9']],
  [PACKET, 'tgp-u3-7', 'outside', ['4x^2-12x+10'], ['4x^2-12x+9+1', '(2x-3)^2+1', '4x^2+10', '4x^2-12x+8']],
  [PACKET, 'tgp-u10-5', 'sum', ['2/3'], ['4/6', '1/3', '2/8', '0']],
  [PACKET, 'tgp-u10-4', 'product', ['x^(3/2)', 'x^{\\frac{3}{2}}'], ['x^(6/4)', 'x^(5/4)', 'x^(5/16)', 'x^(1/2)']],
  [PACKET, 'tgp-u4-5', 'equation', ['|T-37|=3', '|-37+T|=3', '|37-T|=3'], ['|T-3|=37', '|T+37|=3', '|37+T|=3']],
  ['L3_Rational_Exponents', 'a2r3-cw-8', 'power16', ['2^(2/3)'], ['2^(4/6)', '2^(1/3)', '2/3', '2^(3/2)']],
  ['4_Rational_Exponents', 're-cw-7', 'power', ['2/3', '4/6', '2^(2/3)', '2^(4/6)'], ['1/3', '2^(1/3)', '3/2', '4']],
  [DOL2, 'dol2r-cw-5', 'eqA', ['|c-69|=1', '|69-c|=1', '|-69+c|=1'], ['|c+69|=1', '|c-1|=69', '|69+c|=1']],
  [DOL2, 'dol2r-cw-5', 'eqB', ['|x+2|=5', '|2+x|=5', '|-x-2|=5'], ['|x-2|=5', '|2-x|=5', '|x+5|=2']],
  ['2_Remainder_and_Factor_Theorems_Honors', 'rfh-cw-4', 'quotient', ['2x^2+3x-2', '(2x-1)(x+2)'], ['2x^2+3x+2', '2x^2-3x-2', '(2x-1)(x-2)']],
  ['6_Unit_Test_Polynomials_Radicals_Honors', 'a2h-prt-review-7', 'quotient', ['2x^2+x-1', '(2x-1)(x+1)'], ['2x^2-x-1', '2x^2+x+1', '(2x+1)(x-1)']],
  ['T1_L3_Geometric_Sequences_and_Exponential_Functions', 'm4t1l3-cw-5', 'after7', ['0.078125', '0.078'], ['0.079', '0.077', '0.08']],
  ['L1_nth_Roots', 'a2r1-cw-13', 'diameter', ['1.237', '1.2369'], ['1.238', '1.236', '1.24']],
  ['L1_nth_Roots', 'a2r1-cw-13', 'energy', ['23.9', '23.94'], ['23.8', '24', '24.1']],
  ['L1_nth_Roots', 'a2r1-cw-14', 'length', ['20.3', '20.26'], ['20.2', '20.4', '20']],
  ['L2_Operations_with_Radical_Expressions', 'a2r2-p-15', 'mass', ['82.2', '82.19'], ['82.1', '82.3', '82']],
  ['L3_Rational_Exponents', 'a2r3-cw-6', 'mass', ['472', '471.8'], ['471', '473', '470']],
  ['L3_Rational_Exponents', 'a2r3-cw-6', 'power', ['3635', '3634.9'], ['3634', '3636', '3600']],
  ['T2_L5_Systems_of_Linear_Inequalities_Honors', 'm3t2l5h-p-15', 'yCal', ['38.46', '38.4615'], ['38.47', '38.45', '38.5']],
  ['Algebra1_DOL5_Review_Honors', 'dol5-honors-q30', 'line', ['x+4y=-19', '2x+8y=-38', '4y+x=-19'], ['y=-1/4x-19/4', '4y=-x-19', 'x+4y+19=0', 'x+4y=19']],
  ['T1_L3_Modeling_and_Solving_Linear_Inequalities', 'm3l3-cw-8', 'b', ['b<540', '0<=b<540', '540>b'], ['b<=540', '0<b<540', 'b>540']],
  ['T1_L3_Modeling_and_Solving_Linear_Inequalities_Honors', 'm3l3h-cw-5', 'b', ['b<540', '0<=b<540'], ['b<=540', '0<=b<=540', 'b>540']],
  ['T1_L3_Modeling_and_Solving_Linear_Inequalities', 'm3l3-cw-6', 'ineq', ['b>420', 'b>=421'], ['b>=420', 'b>421', 'b<420']],
  ['T1_L3_Modeling_and_Solving_Linear_Inequalities_Honors', 'm3l3h-cw-6', 'more', ['b>20', 'b>=21'], ['b>=20', 'b>21', 'b<20']],
  ['T1_L3_Modeling_and_Solving_Linear_Inequalities_Honors', 'm3l3h-pr-12', 'sol', ['x<=8', '0<x<=8'], ['x<8', 'x>=8', '0<x<8']],
  ['T2_L2_Solving_Systems_by_Substitution', 'm3t2l2-cw-3', 'potatoes', ['25', '24', '26'], ['23', '27', '20']],
  ['T2_L2_Solving_Systems_by_Substitution_Honors', 'm3t2l2h-pr-10', 'value', ['8x+12y=190', '8x+12y=9.5(x+y)', '9.5(x+y)=8x+12y'], ['8x+12y=9.5', '12x+8y=9.5(x+y)', 'x+y=20']],
  ['T1_L1-2_Properties_of_Integer_Exponents', 'm4t1l1-pr-8', 'simplified', ['x/2', '0.5x'], ['2x', '0.5x^2', 'x']],
  ['Polynomial_Division', 'polydiv-pr-8', 'remainder', ['15', '15/(3w+2)'], ['5', '5/(3w+2)', '45']],
  [DOL2, 'dol2r-wu-4', 'compare', ['s=3c', 's/c=3'], ['s/c=2', 'c/s=3', 'c=3s']],
  [DOL2, 'dol2r-pr-15', 'angleB', ['y=3x', 'y/x=3'], ['y/x=2', 'x/y=3', 'x=3y']],
  ['L3_Rational_Exponents', 'a2r3-p-10', 'reduced', ['√(2xy^3)', '√(2y^3x)', 'y√(2xy)'], ['√(2x^3y)', '√(2xy)', '√(2xy^2)']],
  ['1_Factoring_Polynomials', 'fp-p-15', 'grouped', ['y^3+z^3', 'z^3+y^3', '(x^2-3x+2)(y^3+z^3)'], ['y^3-z^3', '(y+z)^3', 'x^2-3x+2']],
  ['1_Factoring_Polynomials_Honors', 'fph-cw-2', 'grouped', ['x^2-5x+6', '(a+b)(x^2-5x+6)'], ['x^2+5x+6', 'x^2-5x-6', 'a+b']],
  ['1_Factoring_Polynomials_Honors', 'fph-cw-6', 'factored', ['(x-1)(x^2+4x+7)', '(x^2+4x+7)(x-1)', '(1-x)(-x^2-4x-7)'], ['(x-1)((x+1)^2+2(x+1)+4)', 'x^3+3x^2+3x-7', '(x+1)^3-8', '(x-1)(x^2+4x+4)']],
  ['1_Factoring_Polynomials_Honors', 'fph-cw-7', 'square', ['2a', '-2a'], ['4a^2', '4a', 'a']],
];

for (const [lesson, id, box, right, wrong] of CASES) {
  test(`${lesson} ${id} ${box}: right answers are right and wrong ones are not`, () => {
    const question = questionOf(lesson, id);
    for (const value of right) assert.equal(verdictOf(question, box, value), 'right/right', `${value} is right`);
    for (const value of wrong) assert.doesNotMatch(verdictOf(question, box, value), /right/, `${value} is not right`);
  });
}

// A family's versions: every form its own question lists is right in each one.
const FAMILY_BOXES = [
  [DOL2, 'dol2r-pr-5', 'equation', 3],
  [DOL2, 'dol2r-pr-6', 'equation', 3],
  [DOL2, 'dol2r-wu-4', 'compare', 3],
  [DOL2, 'dol2r-pr-15', 'angleB', 2],
];
for (const [lesson, id, box, forms] of FAMILY_BOXES) {
  test(`${lesson} ${id} ${box}: every listed form is right in five versions`, () => {
    for (let index = 0; index < 5; index += 1) {
      const question = questionOf(lesson, id, index);
      const field = question.answerFields.find((entry) => entry.id === box);
      assert.ok(field.acceptedAnswers.length >= forms);
      for (const value of [field.answer, ...field.acceptedAnswers]) {
        assert.equal(verdictOf(question, box, String(value)), 'right/right', `${value}, version ${index}`);
      }
    }
  });
}

/*
 * A box that says "nearest tenth" takes the nearest tenth, not the next one.
 * The student rounds twice, as the steps ask: every version must round to the
 * key that way too (the two generators' constraints).
 */
const to = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
test('rounding on the way gives the key in every version drawn', () => {
  for (let index = 0; index < 40; index += 1) {
    const dust = questionOf('L1_nth_Roots', 'a2r1-p-10', index).answerFields;
    const at = (fields, id) => Number(fields.find((field) => field.id === id).answer);
    assert.equal(to(at(dust, 'cubeRoot') ** 3, 1), at(dust, 'energy'));
    const swing = questionOf('L1_nth_Roots', 'a2r1-dol-3', index).answerFields;
    assert.equal(to(2 * Math.PI * at(swing, 'root'), 2), at(swing, 'period'));
    assert.equal(to(6.28 * at(swing, 'root'), 2), at(swing, 'period'));
  }
});
test('the next tenth or hundredth is not the nearest one', () => {
  for (let index = 0; index < 5; index += 1) {
    for (const [id, box, step] of [['a2r1-p-10', 'energy', 0.1], ['a2r1-p-9', 'radius', 0.1], ['a2r1-dol-3', 'period', 0.01]]) {
      const question = questionOf('L1_nth_Roots', id, index);
      const key = Number(question.answerFields.find((field) => field.id === box).answer);
      assert.equal(verdictOf(question, box, String(key)), 'right/right');
      for (const other of [key + step, key - step]) assert.doesNotMatch(verdictOf(question, box, other.toFixed(3)), /right/, `${id} ${other}`);
    }
  }
});

const LINE_SHAPES = [
  ['Algebra1_DOL5_Review', 'dol5-review-q02', 'function'], ['Algebra1_DOL5_Review_Honors', 'dol5-review-q02', 'function'],
  ['Algebra1_DOL5_Review', 'dol5-review-q03', 'line1'], ['Algebra1_DOL5_Review', 'dol5-review-q16', 'line2'],
  ['Algebra1_DOL5_Review_Honors', 'dol5-honors-q29', 'line'],
];
for (const [lesson, id, box] of LINE_SHAPES) {
  test(`${lesson} ${id} ${box}: a line in another form is not the form asked for`, () => {
    for (let index = 0; index < 5; index += 1) {
      const question = questionOf(lesson, id, index);
      const key = String(question.answerFields.find((field) => field.id === box).answer);
      assert.equal(verdictOf(question, box, key), 'right/right', key);
      const doubled = `2y = 2(${key.split('=')[1]})`;
      assert.doesNotMatch(verdictOf(question, box, doubled), /right/, doubled);
    }
  });
}

test('a prediction to the nearest whole unit is within half a unit of the regression line', () => {
  for (const [lesson, id] of [
    ['Algebra1_Thanksgiving_Packet', 'tg-u3-q4'], ['Algebra1_Thanksgiving_Packet_Honors', 'tg-u3-q4'],
    ['Algebra1_DOL3_Review', 'dol3-review-q11'], ['Algebra1_DOL3_Review_Honors', 'dol3-review-q11'],
  ]) {
    const question = questionOf(lesson, id);
    const { points, predictionX } = question;
    const mean = (key) => points.reduce((sum, point) => sum + Number(point[key]), 0) / points.length;
    const [mx, my] = [mean('x'), mean('y')];
    const slope = points.reduce((sum, { x, y }) => sum + (x - mx) * (y - my), 0) / points.reduce((sum, { x }) => sum + (x - mx) ** 2, 0);
    const value = my + slope * (predictionX - mx);
    const marked = (predictionY) => gradeToolWork({ toolId: 'dataModelingLab', question, work: { predictionX, predictionY: String(predictionY) } })
      .parts.find((part) => part.id === 'prediction').isCorrect;
    assert.equal(marked(Math.round(value)), true, `${id} ${Math.round(value)}`);
    assert.equal(marked(to(value, 1)), true, `${id} ${to(value, 1)}`);
    for (const off of [-2, -1, 1, 2]) assert.equal(marked(Math.round(value) + off), false, `${id} ${Math.round(value) + off}`);
  }
});

test('"Plot its y-intercept" is marked on the y-intercept', () => {
  for (const [lesson, id, right, wrong] of [
    ['T2_L1_Solving_Systems_by_Graphing', 'm3t2l1-wu-2', [[0, -2], [3, 1]], [[[2, 0], [3, 1]], [[0, 2], [1, 3]], [[0, -2], [1, 1]]]],
    ['T2_L1_Solving_Systems_by_Graphing_Honors', 'm3t2l1h-wu-2', [[0, -3], [4, 0]], [[[4, 0], [8, 3]], [[0, 3], [4, 0]], [[0, -3], [3, 1]]]],
  ]) {
    const question = questionOf(lesson, id);
    const marked = (points) => gradeToolWork({ toolId: 'graphing2', question, work: { points } }).isCorrect;
    assert.equal(marked(right), true);
    for (const points of wrong) assert.equal(marked(points), false, JSON.stringify(points));
  }
});

test('DOL 1: −∞ < x < ∞ is all real numbers', () => {
  const asked = questionsOf('District_DOL1_Technology_Graph_Analysis_Review').filter((question) => question.correctDomain?.includes?.('-∞<x<∞'));
  assert.equal(asked.length, 7);
  for (const question of asked) {
    const marked = (domain) => gradeComposedWorkflowWork(question, { responses: { domain, range: question.correctRange } }).isCorrect;
    for (const domain of ['all real numbers', '-∞<x<∞', '−∞ < x < ∞']) assert.equal(marked(domain), true, `${question.questionId} ${domain}`);
    for (const domain of ['x>=-4', 'x>=1', 'x<=0']) assert.equal(marked(domain), false, `${question.questionId} ${domain}`);
  }
});
