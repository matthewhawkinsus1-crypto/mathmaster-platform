/*
 * THE LESSON "3×3 SYSTEMS: PLANES & ELIMINATION" WITH PLANE SPACE ON.
 * (docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json;
 * the owner's decisions of 22 Dec.)
 *
 * Of the lesson's four multiple-choice plane questions:
 *   - the first classwork one becomes "Build it" and the practice one becomes
 *     "Turn the planes" (each carries a `planeSpace` block, read only while
 *     the switch is on);
 *   - the other two stay as written reflection. Moving their right option
 *     off first place is the content fixes lane's change, not this patch's.
 *
 * The build constant is set before anything is imported (this file is its own
 * process). With the switch off the lesson is the one it was: that is held by
 * planeSpaceTeacherSideOff.test.mjs and by every test that already pins this
 * lesson, none of which this change touched.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.__PLANE_SPACE__ = true;

const { parseAssignmentBlueprintText } = await import('../../src/assignmentBlueprint.js');
const { buildAssignmentV5PreflightModel } = await import('../../src/platform/preflight/assignmentV5PreflightModel.js');
const { buildPreflightReviewedAssignmentV5 } = await import('../../src/components/teacher/preflightV5Review.js');
const { validateToolQuestion } = await import('../../src/tools/toolSchemas.js');
const { planeSpaceGrader } = await import('../../functions/shared/serverGrading/tools/planeSpace.mjs');
const { gradeToolCheck } = await import('../../src/tools/shared/sharedToolGrading.js');
const { PLANE_SPACE_BOX, TURN_LIMITS, commonPointExact, planeSpaceQuestionProblems, turnSystemOf } = await import('../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs');

const text = readFileSync(new URL('../../docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json', import.meta.url), 'utf8');
const authored = JSON.parse(text).sections.flatMap((section) => section.questions);
const authoredById = (id) => authored.find((question) => question.questionId === id);
const parsed = parseAssignmentBlueprintText(text);
const byId = (id) => parsed.questions.find((question) => question.questionId === id);

test('the lesson still has its thirteen questions, and two of them are now Plane Space', () => {
  assert.equal(parsed.questions.length, 13);
  assert.deepEqual(parsed.questions.filter((question) => question.type === 'planeSpace').map((question) => `${question.questionId}:${question.mode}:${question.activityRole}`), ['3x3-d1-cw-1:build:classwork', '3x3-d1-pr-4:turn:practice']);
  // Every other question is what it was.
  assert.deepEqual(parsed.questions.filter((question) => question.type !== 'planeSpace').map((question) => question.type), Array(11).fill('systemsWorkspace'));
});

test('the first classwork question is "Build it": three stacked planes to bring to one point, with no key', () => {
  const build = byId('3x3-d1-cw-1');
  assert.equal(build.goal, 'onePoint');
  assert.deepEqual(build.startPlanes, { A: [0, 0, 1, -3], B: [0, 0, 1, 0], C: [0, 0, 1, 3] });
  assert.match(build.prompt, /^Build it\. /);
  assert.deepEqual(planeSpaceQuestionProblems(build), []);
  assert.deepEqual(validateToolQuestion(build).errors, []);
  for (const key of ['answerFields', 'answer', 'equations', 'spatialModel', 'planeSpace']) assert.equal(key in build, false, key);
  // Many right answers: two quite different builds both earn everything; the start earns nothing.
  const grade = (planes) => gradeToolCheck(planeSpaceGrader(), build, { planes });
  assert.equal(grade([[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]]).isCorrect, true);
  assert.equal(grade([[1, 1, 1, 6], [1, -1, 0, 0], [0, 1, -1, 2]]).isCorrect, true);
  assert.equal(grade([[1, 0, 0, 1], [0, 1, 0, 2], [1, 1, 0, 3]]).isCorrect, false);
  assert.notEqual(grade([[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]]).isCorrect, true);
});

const add = (target, source, k) => ({ type: 'add', target, source, k });
const scale = (target, k) => ({ type: 'scale', target, k });
const divide = (target, k) => ({ type: 'divide', target, k });
test('the practice question is "Turn the planes" on the system it always had, and a student can finish it', () => {
  const turn = byId('3x3-d1-pr-4');
  // The same three equations the question was written with.
  assert.deepEqual(authoredById('3x3-d1-pr-4').equations, ['2x + 3y - z = 9', '3x - 2y + 2z = -3', 'x + 4y + 3z = 6']);
  assert.deepEqual(turn.system, { A: [2, 3, -1, 9], B: [3, -2, 2, -3], C: [1, 4, 3, 6] });
  assert.match(turn.prompt, /^Turn the planes\. /);
  // Its hint is its own: the multiple-choice form's hint (about hiding and showing planes) does not travel.
  assert.equal(turn.supportHints.length, 1);
  assert.match(turn.supportHints[0], /^Look for an equation where one letter has no number in front of it\./);
  assert.doesNotMatch(JSON.stringify(turn), /Hide and show/);
  assert.deepEqual(planeSpaceQuestionProblems(turn), []);
  assert.deepEqual(validateToolQuestion(turn).errors, []);
  for (const key of ['answerFields', 'answer', 'equations', 'spatialModel', 'planeSpace']) assert.equal(key in turn, false, key);
  // One solution, in whole numbers, inside the picture.
  const point = commonPointExact(turnSystemOf(turn));
  assert.deepEqual(point.map((coordinate) => [coordinate.numerator, coordinate.denominator]), [[1, 1], [2, 1], [-1, 1]]);
  assert.ok(point.every((coordinate) => Math.abs(coordinate.numerator) <= PLANE_SPACE_BOX));
  // It can be finished with the tool's own moves in eight, the way a student who spots the lone x in C would:
  const grade = (moves) => gradeToolCheck(planeSpaceGrader(), turn, { moves });
  const EIGHT = [add(0, 2, -2), add(1, 2, -3), divide(1, -7), add(0, 1, 7), divide(0, 9), add(1, 0, -2), add(2, 0, -4), add(2, 1, -3)];
  const eight = grade(EIGHT);
  assert.equal(eight.isCorrect, true);
  assert.deepEqual(eight.parts.filter((part) => part.graded !== false).map((part) => part.response), ['C: x = 1', 'A: y = 2', 'B: z = \u22121']);
  // and in eleven by a student who starts from A's 2x instead. (Clearing y from C there by rote would need
  // 13 times an equation, more than the dial's 12; subtracting C from B does it in one move.)
  const ELEVEN = [scale(1, 2), add(1, 0, -3), scale(2, 2), add(2, 0, -1), add(1, 2, -1), divide(1, -18), add(2, 1, -5), divide(2, 7), add(0, 1, -3), add(0, 2, 1), divide(0, 2)];
  const eleven = grade(ELEVEN);
  assert.equal(eleven.isCorrect, true);
  assert.deepEqual(eleven.parts.filter((part) => part.graded !== false).map((part) => part.response), ['A: x = 1', 'B: y = 2', 'C: z = \u22121']);
  assert.ok(ELEVEN.length <= TURN_LIMITS.moves);
  // Stopping early, or a move that is not a legal one, does not.
  const full = EIGHT;
  assert.equal(grade(full.slice(0, 3)).isCorrect, false);
  assert.equal(grade([...full.slice(0, 2), scale(0, 0), ...full.slice(2)]).isCorrect, false);
  assert.notEqual(grade([]).isCorrect, true);
});

test('the lesson as changed is one Pre-Flight passes', () => {
  const model = buildAssignmentV5PreflightModel(buildPreflightReviewedAssignmentV5(parsed.assignmentV5, {}));
  assert.deepEqual(model.errors, [], model.errors.join(' | '));
  assert.equal(model.isValid, true);
});

test('the two that stay are still the written reflection, and carry no Plane Space block', () => {
  // Where their right option sits is the content fixes lane's change, not this patch's.
  for (const id of ['3x3-d1-cw-3', '3x3-d1-dol-2']) {
    const question = byId(id);
    assert.equal(question.type, 'systemsWorkspace');
    assert.equal(question.mode, 'spatial');
    assert.equal(question.answerFields[0].type, 'choice');
    assert.ok(question.answerFields[0].options.includes(question.answerFields[0].answer));
    assert.equal('planeSpace' in authoredById(id), false);
  }
});

test('the lesson file holds only made-up content: no name, no school, nothing private', () => {
  const blocks = authored.filter((question) => question.planeSpace).map((question) => JSON.stringify(question.planeSpace));
  assert.equal(blocks.length, 2);
  for (const block of blocks) assert.doesNotMatch(block, /@|https?:|district|school/i);
});
