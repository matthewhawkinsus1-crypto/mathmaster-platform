// THE BALANCE BOARD'S WORK HISTORY (src/platform/algebra/committedWorkSteps.js).
//
// What each committed step did, in words around classroom-notation math, and
// the entry the board keeps for it in its draft: the entries "Steps the
// student took" reads back (responseInspectorView.mjs savedWorkSteps). The
// board (StepByStepAlgebraCore.jsx) and the demo school's seed
// (tests/browser/teacherWorkflow/demoSchoolSeed.js) both write through these
// functions; the board's own behaviour is driven in the browser by
// tests/browser/teacherWorkflow/demoSchoolJourneys.mjs and the inspector's
// journeys.
import test from 'node:test';
import assert from 'node:assert/strict';

import { appendCommittedWorkStep, balancedStep, describedStep, mathPart } from '../../src/platform/algebra/committedWorkSteps.js';
import { MAX_WORK_STEPS } from '../../src/algebraDraftState.js';
import { makePendingMove } from '../../src/algebraDraftState.js';
import { parseEquationInput } from '../../src/algebraAstEngine.js';
import { savedWorkSteps } from '../../functions/shared/responseInspectorView.mjs';

const after = { left: 'x', right: '6' };
const moveOf = (operation, operand) => makePendingMove({ equation: parseEquationInput({ equation: '4x + 7 = 31' }), operation, operand });

test('a balanced step is said the way a teacher narrates the board', () => {
  assert.equal(balancedStep(moveOf('add', '3'), after).description, 'Added 3 to both sides');
  assert.equal(balancedStep(moveOf('subtract', '7'), after).description, 'Subtracted 7 from both sides');
  assert.equal(balancedStep(moveOf('multiply', '2'), after).description, 'Multiplied both sides by 2');
  assert.equal(balancedStep(moveOf('divide', '4'), after).description, 'Divided both sides by 4');
  const step = balancedStep(moveOf('subtract', '7'), after);
  assert.equal(step.kind, 'balanced-operation');
  assert.deepEqual(step.parts, ['Subtracted ', { latex: '7' }, ' from both sides']);
  assert.deepEqual(step.after, after);
  // A divisor with no trailing words keeps no empty part.
  assert.deepEqual(balancedStep(moveOf('divide', '4'), after).parts, ['Divided both sides by ', { latex: '4' }]);
});

test('a described step reads its parts as text, math as its LaTeX', () => {
  const step = describedStep('distribution', ['Distributed ', { latex: '3' }, ' on the left side'], after);
  assert.equal(step.description, 'Distributed 3 on the left side');
  assert.equal(mathPart('2 * x').latex, '2x');
});

test('a committed step joins the history with the equation it was made on', () => {
  const before = { left: '4 x + 7', right: '31', variable: 'x' };
  const history = appendCommittedWorkStep([], before, balancedStep(moveOf('subtract', '7'), { left: '4 x', right: '24', variable: 'x' }));
  assert.deepEqual(history, [{
    kind: 'balanced-operation',
    description: 'Subtracted 7 from both sides',
    parts: ['Subtracted ', { latex: '7' }, ' from both sides'],
    before: { left: '4 x + 7', right: '31' },
    after: { left: '4 x', right: '24' },
  }]);
  // What the Response Inspector reads back from a saved workspace holding it.
  assert.deepEqual(savedWorkSteps({ entries: [{ value: { workSteps: history } }] }).map((step) => step.description), ['Subtracted 7 from both sides']);
});

test('a step without a complete equation after it is not history, and the history keeps its last entries', () => {
  const before = { left: '4 x + 7', right: '31' };
  const current = [];
  assert.equal(appendCommittedWorkStep(current, before, null), current);
  assert.equal(appendCommittedWorkStep(current, before, { description: 'x', after: { left: 'x' } }), current);
  const unnamed = appendCommittedWorkStep([], before, { after: { left: 'x', right: '6' } });
  assert.deepEqual([unnamed[0].kind, unnamed[0].description, unnamed[0].parts], ['step', 'Algebra step', ['Algebra step']]);
  let long = [];
  for (let index = 0; index < MAX_WORK_STEPS + 5; index += 1) long = appendCommittedWorkStep(long, before, { description: `step ${index}`, after: { left: 'x', right: String(index) } });
  assert.equal(long.length, MAX_WORK_STEPS);
  assert.equal(long[0].description, 'step 5');
});
