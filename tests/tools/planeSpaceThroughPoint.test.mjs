/*
 * planeSpace, "Build it" through a point: EACH PLANE IS CHECKED, NOT TWO OF THREE.
 *
 * A fault that skipped one plane when asking "does it pass through the point"
 * would mark a wrong build right. So the point is missed on each plane in
 * turn, by the judge, by the browser path and by the server path, and each
 * time that plane's own part is the one that is wrong.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.__PLANE_SPACE__ = true;

const { planeSpaceGrader } = await import('../../functions/shared/serverGrading/tools/planeSpace.mjs');
const { gradeServerResponse } = await import('../../functions/shared/serverGrading/serverResponseGrading.mjs');
const { gradeToolCheck } = await import('../../src/tools/shared/sharedToolGrading.js');
const { judgeBuild, planeThroughPoint, describeMeeting } = await import('../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs');

const POINT = [2, 1, 3];
const QUESTION = { questionId: 'q-through', type: 'planeSpace', toolId: 'planeSpace', mode: 'build', goal: 'throughPoint', throughPoint: POINT, prompt: 'Build it.', startPlanes: [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]] };
const NAMES = ['A', 'B', 'C'];
// Three planes through (2, 1, 3) that meet only there.
const RIGHT = [[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 1, 6]];
// The same build with one plane slid off the point. The three still meet in exactly one point, so only "passes through" can catch it.
const missOn = (index) => RIGHT.map((plane, at) => (at === index ? [plane[0], plane[1], plane[2], plane[3] + 1] : plane.slice()));

test('the right build passes through the point on every plane', () => {
  assert.deepEqual(RIGHT.map((plane) => planeThroughPoint(plane, POINT)), [true, true, true]);
  assert.deepEqual(judgeBuild(QUESTION, RIGHT).map((requirement) => requirement.met), [true, true, true, true]);
});

test('missing the point on plane A, then B, then C: that plane\'s part is wrong each time, and the build is not right', () => {
  for (const index of [0, 1, 2]) {
    const planes = missOn(index);
    assert.equal(describeMeeting(planes).all, 'point', 'the planes still meet in one point, so nothing else gives the miss away');
    const expected = [0, 1, 2].map((at) => at !== index);
    assert.deepEqual(planes.map((plane) => planeThroughPoint(plane, POINT)), expected, `plane ${NAMES[index]}`);
    const judged = judgeBuild(QUESTION, planes);
    assert.deepEqual(judged.slice(0, 3).map((requirement) => requirement.met), expected, `judge, plane ${NAMES[index]}`);
    assert.match(judged[index].words, /misses the point\.$/);

    const browser = gradeToolCheck(planeSpaceGrader(), QUESTION, { planes });
    const server = gradeServerResponse({ question: QUESTION, response: JSON.parse(JSON.stringify(browser.toolResponse)) });
    for (const [path, result] of [['browser', browser], ['server', server]]) {
      assert.equal(result.graded, true, path);
      assert.equal(result.isCorrect, false, `${path}: a build that misses the point on plane ${NAMES[index]} is not right`);
      assert.deepEqual(NAMES.map((name) => result.parts.find((entry) => entry.id === `through-${name}`).isCorrect), expected, `${path}, plane ${NAMES[index]}`);
      assert.equal(result.score, 0.75, path);
    }
  }
});

test('missing the point on two planes, or on all three, is caught plane by plane', () => {
  for (const missed of [[0, 1], [0, 2], [1, 2], [0, 1, 2]]) {
    const planes = RIGHT.map((plane, at) => (missed.includes(at) ? [plane[0], plane[1], plane[2], plane[3] - 2] : plane.slice()));
    const server = gradeServerResponse({ question: QUESTION, response: JSON.parse(JSON.stringify(gradeToolCheck(planeSpaceGrader(), QUESTION, { planes }).toolResponse)) });
    assert.deepEqual(NAMES.map((name) => server.parts.find((entry) => entry.id === `through-${name}`).isCorrect), [0, 1, 2].map((at) => !missed.includes(at)), missed.join(','));
    assert.equal(server.isCorrect, false);
  }
});
