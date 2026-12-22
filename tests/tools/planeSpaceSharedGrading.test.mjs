/*
 * planeSpace, "Build it": SERVER-AUTHORITATIVE GRADING.
 *
 * The work is twelve whole numbers. The shared grader
 * (functions/shared/serverGrading/tools/planeSpace.mjs) works out how the
 * planes meet from those numbers and nothing else. These tests pin:
 *
 *   - that there is no key: the question holds no answer, and many different
 *     builds are each marked right;
 *   - each goal, right and wrong, part by part;
 *   - that the planes the question opened on are not an answer (no try spent);
 *   - that planes the controls cannot reach, or anything that is not three
 *     planes, are never marked;
 *   - that a verdict or key sent with the work is ignored;
 *   - that the browser path (gradeToolCheck) and the server path
 *     (gradeServerResponse over the serialized response) agree exactly;
 *   - that the component grades and reports through the grader.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.__PLANE_SPACE__ = true;

const { planeSpaceGrader, PLANE_SPACE_EVIDENCE_PART } = await import('../../functions/shared/serverGrading/tools/planeSpace.mjs');
const { gradeServerResponse } = await import('../../functions/shared/serverGrading/serverResponseGrading.mjs');
const { attemptInputsFromGrading } = await import('../../functions/shared/serverGrading/gradingResult.mjs');
const { gradeToolCheck } = await import('../../src/tools/shared/sharedToolGrading.js');
const { describeMeeting, isBuildablePlane } = await import('../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs');

const FLOORS = [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]];
const item = (goal, extra = {}) => ({ questionId: `q-${goal}`, type: 'planeSpace', toolId: 'planeSpace', mode: 'build', goal, prompt: 'Build it.', startPlanes: FLOORS, ...extra });

/** Grade through the browser path and the server path; they must agree exactly. */
const grade = (question, work) => {
  const browser = gradeToolCheck(planeSpaceGrader(), question, work);
  assert.ok(browser.toolResponse, 'the browser path always produces the response it would send');
  const server = gradeServerResponse({ question, response: JSON.parse(JSON.stringify(browser.toolResponse)) });
  assert.equal(server.graded, browser.graded, 'graded');
  assert.equal(server.isComplete === true, browser.isComplete, 'isComplete');
  assert.equal(server.isCorrect === true, browser.isCorrect, 'isCorrect');
  assert.equal(server.graded ? server.score : 0, browser.score, 'score');
  assert.deepEqual(server.graded ? server.parts : [], browser.parts, 'parts');
  return browser;
};
const part = (result, id) => result.parts.find((entry) => entry.id === id);

test('there is no key: the question holds no answer, and many different builds are each right', () => {
  const question = item('onePoint');
  assert.deepEqual(Object.keys(question).filter((key) => /answer|solution|expected|correct|key/i.test(key)), []);
  const builds = [
    [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]],
    [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]],
    [[3, -2, 1, 15], [-1, 3, 2, -15], [2, 2, -3, 0]],
    [[0, 0, 1, -3], [1, 0, 1, 0], [0, 1, 1, 3]],
  ];
  for (const planes of builds) {
    const result = grade(question, { planes });
    assert.equal(result.isCorrect, true, JSON.stringify(planes));
    assert.equal(result.score, 1);
  }
  // A seeded sweep: the verdict is exactly "the planes meet in one point", whatever the planes.
  let seed = 7;
  const next = (limit) => { seed = (seed * 1103515245 + 12345) % 2147483648; return (seed % (2 * limit + 1)) - limit; };
  let right = 0;
  let wrong = 0;
  for (let run = 0; run < 400; run += 1) {
    const planes = [0, 1, 2].map(() => [next(3), next(3), next(3), next(15)]);
    if (!planes.every(isBuildablePlane)) continue;
    const result = grade(question, { planes });
    assert.equal(result.isCorrect, describeMeeting(planes).all === 'point', JSON.stringify(planes));
    if (result.isCorrect) right += 1; else wrong += 1;
  }
  assert.ok(right > 50 && wrong > 5, `the sweep met both verdicts (${right} right, ${wrong} wrong)`);
});

test('one point: planes that do not meet in one point are complete and wrong, and the picture is said in words', () => {
  const result = grade(item('onePoint'), { planes: [[1, 0, 0, 1], [1, 0, 0, 3], [0, 0, 1, 3]] });
  assert.equal(result.isComplete, true);
  assert.equal(result.isCorrect, false);
  assert.equal(result.score, 0);
  assert.match(part(result, 'one-point').response, /A and B are parallel and never meet\..*No point is on all three\./);
});

test('through a point: each plane is its own part, and the planes must meet only there', () => {
  const question = item('throughPoint', { throughPoint: [2, 1, 3] });
  const right = grade(question, { planes: [[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 1, 6]] });
  assert.equal(right.isCorrect, true);
  assert.deepEqual(right.parts.filter((entry) => entry.graded !== false).map((entry) => entry.id), ['through-A', 'through-B', 'through-C', 'only-point']);
  // Two of three planes pass through it: two parts right, and partial credit is recorded.
  const partly = grade(question, { planes: [[1, 0, 0, 2], [0, 1, 0, 1], [0, 0, 1, 0]] });
  assert.equal(partly.isCorrect, false);
  assert.deepEqual(['through-A', 'through-B', 'through-C', 'only-point'].map((id) => part(partly, id).isCorrect), [true, true, false, true]);
  assert.equal(partly.score, 0.75);
  assert.equal(attemptInputsFromGrading(partly).partialCreditPercent, 75);
  // All three through the point but sharing a whole line: the last part is wrong.
  const line = grade(question, { planes: [[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 0, 3]] });
  assert.deepEqual(['through-A', 'through-B', 'through-C', 'only-point'].map((id) => part(line, id).isCorrect), [true, true, true, false]);
});

test('no solution with no two parallel: a prism is right; parallel planes are not, though they also never meet', () => {
  const question = item('noSolutionNoParallel');
  const prism = grade(question, { planes: [[1, 0, 0, 0], [0, 1, 0, 0], [1, 1, 0, 3]] });
  assert.equal(prism.isCorrect, true);
  const parallel = grade(question, { planes: [[0, 0, 1, -3], [0, 0, 1, 0], [1, 0, 0, 3]] });
  assert.equal(part(parallel, 'no-parallel').isCorrect, false);
  assert.equal(part(parallel, 'no-point').isCorrect, true);
  assert.equal(parallel.isCorrect, false);
  assert.equal(parallel.score, 0.5);
});

test('a shared line: three different planes through one line are right; the same plane twice is not', () => {
  const question = item('sharedLine');
  assert.equal(grade(question, { planes: [[1, 0, 0, 0], [0, 1, 0, 0], [1, 1, 0, 0]] }).isCorrect, true);
  const twice = grade(question, { planes: [[1, 0, 0, 0], [2, 0, 0, 0], [0, 1, 0, 0]] });
  assert.equal(twice.isCorrect, false);
  assert.equal(part(twice, 'three-planes').isCorrect, false);
});

test('the planes the question opened on are not an answer: nothing is complete, so no try is spent', () => {
  const result = grade(item('noSolutionNoParallel'), { planes: FLOORS.map((plane) => plane.slice()) });
  assert.equal(result.graded, true);
  assert.equal(result.isComplete, false);
  assert.equal(result.isCorrect, false);
  assert.ok(result.parts.every((entry) => entry.isComplete === false && entry.isCorrect === false && entry.response === ''));
});

test('what the controls cannot reach, or is not three planes, is never marked', () => {
  const question = item('onePoint');
  const refused = [
    { planes: [[4, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]] }, // a number with x beyond 3
    { planes: [[1, 0, 0, 16], [0, 1, 0, 2], [0, 0, 1, 3]] }, // "equals" beyond 15
    { planes: [[0.5, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]] }, // not a whole number
    { planes: [[0, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]] }, // no x, y or z: not a plane
    { planes: [[1, 0, 0, 1], [0, 1, 0, 2]] },
    { planes: [['1', 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]] },
    { planes: 'x = 1' },
    {},
    null,
  ];
  for (const work of refused) {
    const result = grade(question, work);
    assert.equal(result.isComplete, false, JSON.stringify(work));
    assert.equal(result.isCorrect, false, JSON.stringify(work));
    assert.equal(result.score, 0, JSON.stringify(work));
  }
});

test('a verdict or a key sent with the work changes nothing', () => {
  const question = item('onePoint');
  const wrong = [[1, 0, 0, 1], [1, 0, 0, 3], [0, 0, 1, 3]];
  const plain = grade(question, { planes: wrong });
  const dressed = grade(question, { planes: wrong, isCorrect: true, score: 1, solution: [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]], meeting: 'point', parts: [{ id: 'one-point', isCorrect: true }] });
  assert.equal(dressed.isCorrect, false);
  assert.deepEqual(dressed.parts, plain.parts);
});

test('View Student Work is given what the student built, as a part that earns no credit', () => {
  const result = grade(item('onePoint'), { planes: [[2, -1, 1, 3], [1, 0, 0, 1], [0, 1, 0, 2]] });
  const built = part(result, PLANE_SPACE_EVIDENCE_PART);
  assert.equal(built.graded, false);
  assert.equal(built.response, 'A: 2x \u2212 y + z = 3; B: x = 1; C: y = 2');
  assert.ok(result.parts.every((entry) => entry.response.length <= 240));
});

test('a question that cannot be given is not marked, and says why', () => {
  const result = gradeToolCheck(planeSpaceGrader(), item('throughPoint'), { planes: [[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 1, 6]] });
  assert.equal(result.graded, false);
  assert.equal(result.reason, 'invalid-question');
});

test('the component grades and reports through the shared grader, and judges nothing itself', () => {
  const component = readFileSync(new URL('../../src/tools/planeSpace/PlaneSpace.jsx', import.meta.url), 'utf8');
  assert.match(component, /gradeToolCheck\(planeSpaceGrader\(\), questionData, work\)/);
  assert.match(component, /useReportToolWork\(work/);
  assert.match(component, /submit\(\{ isCorrect: result\.isCorrect, score: result\.score \}, work,/);
  assert.doesNotMatch(component, /judgeBuild|isSolvedForm|replayMoves/, 'the verdict is the grader\'s alone');
  // The meeting point is a dot with no numbers: the component never asks for its coordinates.
  assert.doesNotMatch(component, /commonPointExact/);
});
