/*
 * A STEP ALGEBRA STEP IS COMMITTED ONCE, HOWEVER OFTEN ITS COMMIT IS PRESSED
 * (src/StepByStepAlgebraCore.jsx; a review after #386).
 *
 * A balanced step settles for 620 ms (its animation) before it is saved, and
 * Check my simplification was disabled only while the save ran, its handler
 * guarded only by the save. A second press in between committed the step again:
 * measured in Chromium (tests/browser/stepAlgebraFirstOperand.mjs `double`), two
 * clicks, a double click, Enter twice in the simplification box or on the
 * button, the number pad's Enter, Space twice and a phone's two taps each gave
 * 2 step grades and 2 work steps "Divided both sides by 5", and a composed
 * question's step 2 work steps; Keep as written and a pair cancelled with no
 * operation in hand already refused the second press. The browser driver
 * presses every way; these pin the board's wiring. Each was broken once and
 * went red.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { draftAfterStep, rehydrateAlgebraDraft } from '../../src/algebraDraftState.js';
import { createStableCallbacks } from '../../src/platform/performance/renderStability.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const board = executableSource(readFileSync(new URL('../../src/StepByStepAlgebraCore.jsx', import.meta.url), 'utf8'));

test('the board keeps one mark for a step being committed, a ref, so a press in the same frame sees it', () => {
  assert.match(board, /const stepCommitInFlightRef = useRef\(false\);/);
  // Taken and given back only where a step's commit begins and ends.
  const taken = board.match(/stepCommitInFlightRef\.current = true;/g) || [];
  const released = board.match(/stepCommitInFlightRef\.current = false;/g) || [];
  assert.equal(taken.length, 2, 'commitMove and a pair cancelled with no operation in hand');
  assert.equal(released.length, 2, 'each gives it back once, when its step is committed, held or failed');
});

test('a balanced step\'s commit refuses a second commit until the first has settled', () => {
  const commit = region(board, 'const commitMove = async', 'const hasPartialCancellationSelection', 'commitMove');
  // First thing: refused while a step is being committed, then marked.
  assert.match(commit, /^const commitMove = async \(move, \{ resolution = 'normal', crossedSidesOverride = null \} = \{\}\) => \{\s*if \(stepCommitInFlightRef\.current\) return;\s*stepCommitInFlightRef\.current = true;/);
  // Given back only once the step has settled: committed, held or failed.
  const timer = commit.slice(commit.lastIndexOf('settleStep('));
  assert.match(timer, /^settleStep\(\(\) => \{ settle\(\)\.finally\(\(\) => \{ stepCommitInFlightRef\.current = false; \}\); \}, motionDuration\(620, reducedMotion, \{ floor: 40 \}\)\);\s*\};\s*$/);
  const settle = region(commit, 'const settle = async () => {', 'settleStep(', 'the step settling');
  assert.match(settle, /const saved = await saveStep\(/, 'the save is inside what the mark covers');
  assert.match(settle, /if \(holdUnsavedStep\(saved, \(\) => commitMove\(/, 'and so is a held step, whose "Apply the step again" commits anew');
});

test('a pair cancelled with no operation in hand is one commit too', () => {
  const cancel = region(board, 'const commitStandaloneCancellation = async (side, model) => {', 'const registerCancellationHits = async', 'commitStandaloneCancellation');
  assert.match(cancel, /^const commitStandaloneCancellation = async \(side, model\) => \{\s*if \(!model\?\.resultExpression \|\| savingStep \|\| cancelAnimating \|\| stepCommitInFlightRef\.current\) return;\s*stepCommitInFlightRef\.current = true;/);
  assert.match(cancel, /\} finally \{\s*setSavingStep\(false\);\s*setCancelAnimating\(false\);\s*stepCommitInFlightRef\.current = false;\s*\}/);
});

test('Check my simplification waits for the step to settle, from the button and from Enter in its box', () => {
  const check = region(board, 'const checkSimplifications = async () => {', 'const targets =', 'checkSimplifications');
  assert.match(check, /if \(!pendingMove \|\| savingStep \|\| cancelAnimating\) return;/, 'Enter in the box and the button both call it');
  assert.match(board, /onSubmit=\{checkSimplifications\}/, 'the simplification box submits through it');
  const panel = region(board, '<div className="algebra-simplification-actions">', '</div>', 'the simplification actions');
  assert.match(panel, /className="algebra-keep-written" onClick=\{keepPendingMoveAsWritten\} disabled=\{savingStep \|\| cancelAnimating\}/);
  assert.match(panel, /className="algebra-check-simplification" onClick=\{checkSimplifications\} disabled=\{savingStep \|\| cancelAnimating\}/, 'as Keep as written does');
});

/*
 * A STEP TAKEN AS THE STUDENT LEAVES (27 December) is saved once, for its own
 * question, and is on the board when they come back. The whole App, by Next
 * and by Back: tests/browser/teacherWorkflow/stepAlgebraOperandDraftJourneys.mjs
 * `leftsaving`.
 */
test('closing the board settles the step at once, and the accepted step is written to its draft', () => {
  const settleStep = region(board, 'const settleStep = (settle, wait) => {', 'const pushCommittedEquation', 'settleStep');
  assert.match(settleStep, /const run = \(\) => \{ settleNowRef\.current = null; settle\(\); \};/, 'a step settles once: by its timer or by the board closing');
  assert.match(settleStep, /settleNowRef\.current = \(\) => \{ window\.clearTimeout\(timer\); run\(\); \};/);
  const closing = region(board, 'afterClosingRef.current = null;', '}, []);', 'the board closing');
  const draftWritten = closing.indexOf('writeQuestionDraft(key, draftAfterStep(draft, after, workStep), { edit: true })');
  assert.ok(draftWritten > 0 && draftWritten < closing.indexOf('settleNowRef.current?.()'), 'ready to write the draft before the step settles');
  const push = region(board, 'const pushCommittedEquation = (snapshot, step = null) => {', '  };', 'an accepted step');
  assert.match(push, /afterClosingRef\.current\?\.\(step\.after, workStep\);/, 'every kind of step passes here, once the save has accepted it');
  assert.equal((board.match(/settleStep\(/g) || []).length, 2, 'a balanced step and a pair cancelled with no operation in hand');
});

test('the draft after a step reopens on the new equation, with the step in its history and nothing half-done', () => {
  const before = { left: '3*x-5', right: '10', variable: 'x' };
  const after = { left: '3*x', right: '10+5', variable: 'x' };
  const earlier = { kind: 'step', description: 'Earlier', parts: ['Earlier'], before, after: before };
  const step = { kind: 'balanced-operation', description: 'Added 5 to both sides', parts: ['Added 5 to both sides'], before, after };
  const draft = draftAfterStep({ supportLevel: 'guided', promptAnswers: { a: '1' }, workSteps: [earlier] }, after, step);
  const reopened = rehydrateAlgebraDraft({ draft, initialEquation: before });
  assert.equal(reopened.equation.left, after.left);
  assert.equal(reopened.equation.right, after.right);
  assert.equal(reopened.pendingMove, null);
  assert.equal(reopened.operand, '');
  assert.deepEqual(reopened.workSteps.map((entry) => entry.description), ['Earlier', 'Added 5 to both sides']);
  assert.deepEqual(reopened.promptAnswers, { a: '1' }, 'what the student typed elsewhere stays');
  assert.equal(reopened.supportLevel, 'guided');
});

test('a step saved as its board closes reaches its own question\'s handler, not the next question\'s', () => {
  const stableCallbacks = createStableCallbacks();
  const render = (index, note = '') => {
    const handler = () => `question ${index}${note}`;
    handler.stableFor = `a1 ${index}`;
    return stableCallbacks({ onStepGrade: handler, onGrade: () => `question ${index}` });
  };
  const third = render(3);
  const again = render(3, ', latest');
  assert.equal(again.onStepGrade, third.onStepGrade, 'the same function while its question is on screen');
  const fourth = render(4);
  assert.equal(third.onStepGrade(), 'question 3, latest');
  assert.equal(fourth.onStepGrade(), 'question 4');
  assert.equal(third.onGrade, fourth.onGrade, 'a handler with no mark is one function, as before');
  const controls = executableSource(readFileSync(new URL('../../src/app/student/gradingControls.js', import.meta.url), 'utf8'));
  assert.match(controls, /handleStepGrade\.stableFor = `\$\{activeAssignmentId\} \$\{currentQuestionIndex\}`;/);
});
