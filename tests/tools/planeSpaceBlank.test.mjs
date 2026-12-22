/*
 * WHAT A BLANK PLANE SPACE ANSWER IS.
 * (functions/shared/serverGrading/declarations/planeSpace.mjs `blank`.)
 *
 * Build it: the three planes exactly as the question opened them. Turn the
 * planes: no moves. The declaration carries the rule in the shape the
 * blank-submit lane's blankWork.mjs reads ({ ignore, opening }); that module
 * is not on main at this base, so its one function this depends on is
 * restated below, word for word in behaviour, and the rule is held against it.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { planeSpaceBlankRule, planeSpaceDeclaration } = await import('../../functions/shared/serverGrading/declarations/planeSpace.mjs');
const { buildStartOf } = await import('../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs');

// blankWork.mjs `workIsBlank`, as the blank-submit lane wrote it.
const holdsAnswer = (value, ignored, opening) => {
  if (Array.isArray(value)) return value.some((entry, index) => holdsAnswer(entry, ignored, opening?.[index]));
  if (value && typeof value === 'object') return Object.entries(value).some(([key, entry]) => !ignored.has(key) && holdsAnswer(entry, ignored, opening?.[key]));
  if (opening !== undefined && opening !== null && String(value ?? '').trim() === String(opening).trim()) return false;
  if (typeof value === 'string') return value.trim() !== '';
  if (typeof value === 'number') return Number.isFinite(value);
  return value === true;
};
const workIsBlank = ({ rule, question = {}, mode = null, work }) => {
  if (work === null || work === undefined) return true;
  if (typeof work !== 'object' || Array.isArray(work)) return false;
  return !holdsAnswer(work, new Set(rule.ignore), rule.opening?.(question, mode, work) || {});
};

const rule = planeSpaceBlankRule();
const FLOORS = [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]];
const BUILD = { mode: 'build', goal: 'onePoint', startPlanes: { A: [1, 0, 1, 2], B: [0, 1, 0, 0], C: [0, 0, 1, 3] } };
const TURN = { mode: 'turn', system: { A: [1, 1, 1, 6], B: [2, -1, 1, 3], C: [1, 2, -1, 2] } };

test('the declaration carries the rule in the shape the blank-submit rule reads', () => {
  assert.deepEqual(rule.ignore, []);
  assert.equal(typeof rule.opening, 'function');
  // declareTool at this base does not read `blank`; the declaration still builds, with both modes.
  assert.deepEqual(Object.keys(planeSpaceDeclaration().modes), ['build', 'turn']);
});

test('the opening planes are the ones the tool opens on, however the question writes them', () => {
  const questions = [
    BUILD,
    { mode: 'build', startPlanes: [[1, 0, 1, 2], [0, 1, 0, 0], [0, 0, 1, 3]] },
    { mode: 'build' },
    { mode: 'build', startPlanes: 'nonsense' },
    { mode: 'build', startPlanes: { A: [9, 0, 0, 1], B: [0, 1, 0, 0], C: [0, 0, 1, 3] } },
    { mode: 'build', startPlanes: { A: [0, 0, 0, 1], B: [0, 1, 0, 0], C: [0, 0, 1, 3] } },
    { mode: 'build', startPlanes: { A: [1, 0, 0, 16], B: [0, 1, 0, 0], C: [0, 0, 1, 3] } },
    { mode: 'build', startPlanes: [[1, 0, 0, 1], [0, 1, 0, 0]] },
    {},
  ];
  for (const question of questions) assert.deepEqual(rule.opening(question, 'build').planes, buildStartOf(question), JSON.stringify(question));
  assert.equal(rule.opening(TURN, 'turn'), null);
});

test('Build it: the planes as they opened are blank; one number changed is an answer', () => {
  const blank = (question, planes) => workIsBlank({ rule, question, mode: 'build', work: { planes } });
  assert.equal(blank(BUILD, [[1, 0, 1, 2], [0, 1, 0, 0], [0, 0, 1, 3]]), true);
  assert.equal(blank(BUILD, [[1, 0, 1, 2], [0, 1, 0, 0], [0, 0, 1, 4]]), false);
  assert.equal(blank(BUILD, [[1, 0, 1, 2], [0, 1, 0, 1], [0, 0, 1, 3]]), false);
  assert.equal(blank({ mode: 'build' }, FLOORS), true);
  assert.equal(blank({ mode: 'build' }, [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]]), false);
  // The same planes in another order are a change the student made.
  assert.equal(blank({ mode: 'build' }, [FLOORS[1], FLOORS[0], FLOORS[2]]), false);
  assert.equal(workIsBlank({ rule, question: BUILD, mode: 'build', work: null }), true);
  assert.equal(workIsBlank({ rule, question: BUILD, mode: 'build', work: {} }), true);
});

test('Turn the planes: no moves is blank; one move is an answer, legal or not', () => {
  const blank = (moves) => workIsBlank({ rule, question: TURN, mode: 'turn', work: { moves } });
  assert.equal(blank([]), true);
  assert.equal(blank([{ type: 'add', target: 1, source: 0, k: -2 }]), false);
  assert.equal(blank([{ type: 'scale', target: 0, k: 0 }]), false);
  assert.equal(workIsBlank({ rule, question: TURN, mode: 'turn', work: null }), true);
});
