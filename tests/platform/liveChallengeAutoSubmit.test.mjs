// Live Challenge step algebra, speed: the moment the variable is isolated the
// round sends the answer by itself (after a short visible "sending" moment);
// the student does not also have to find and press Submit. Node cannot render
// .jsx, so the decision is a pure function, tested directly, and the screens
// are read for being wired to it. The browser proof is
// tests/browser/liveChallengeAutoSubmit.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { AUTO_SUBMIT_DELAY_MS, AUTO_SUBMIT_TOOLS, shouldAutoSubmitWhenSolved, submitIsBlocked } from '../../src/platform/interaction/autoSubmitWhenSolved.js';
import { SOLVER_RACE_CATALOG } from '../../functions/shared/solverRace.mjs';
import { relationWorkspaceWork, stepAlgebraWorkGrader } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { parseRelationSource } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import { gradeToolCheck } from '../../src/tools/shared/sharedToolGrading.js';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const engine = read('../../src/QuestionEngine.jsx');
const student = read('../../src/components/liveChallenge/LiveChallengeStudent.jsx');

const ready = { enabled: true, toolId: 'stepAlgebra', isComplete: true, isCorrect: true, responseKey: 'x=5', submittedKey: null };

test('a solved step algebra round is sent once, and only when everything allows it', () => {
  assert.equal(shouldAutoSubmitWhenSolved(ready), true);
  assert.equal(shouldAutoSubmitWhenSolved({ ...ready, enabled: false }), false, 'a host that did not ask for it never gets it');
  assert.equal(shouldAutoSubmitWhenSolved({ ...ready, isComplete: false }), false, 'not isolated yet');
  assert.equal(shouldAutoSubmitWhenSolved({ ...ready, submittedKey: 'x=5' }), false, 'the same finished work is not sent twice');
  assert.equal(shouldAutoSubmitWhenSolved({ ...ready, responseKey: 'x=6', submittedKey: 'x=5' }), true, 'different finished work is');
  assert.equal(shouldAutoSubmitWhenSolved({ ...ready, responseKey: '' }), true, 'an empty key still counts as one piece of work');
});

test('a positive verdict is required: complete with no verdict, or a wrong one, is never sent', () => {
  for (const verdict of [false, null, undefined, 'true', 1]) {
    assert.equal(shouldAutoSubmitWhenSolved({ ...ready, isCorrect: verdict }), false, `isCorrect ${JSON.stringify(verdict)}`);
  }
});

test('only the listed tools are sent for the student; a fake tool that reports complete and correct is not', () => {
  assert.deepEqual([...AUTO_SUBMIT_TOOLS], ['stepAlgebra'], 'step algebra only, for now');
  for (const toolId of ['fakeTool', 'multipleChoice', 'graphing2', 'functionInvestigation', null, undefined, '']) {
    assert.equal(shouldAutoSubmitWhenSolved({ ...ready, toolId }), false, `toolId ${JSON.stringify(toolId)}`);
  }
});

test('auto-submit refuses whatever the Submit button refuses: one shared predicate', () => {
  const none = { isComplete: true };
  assert.equal(submitIsBlocked(none), false);
  for (const guard of ['followThroughLoading', 'submitting', 'locked', 'scaffoldRequired', 'contextScaffoldRequired', 'pausedByAnotherTab']) {
    assert.equal(submitIsBlocked({ ...none, [guard]: true }), true, `the button refuses on ${guard}`);
    assert.equal(shouldAutoSubmitWhenSolved({ ...ready, [guard]: true }), false, `auto-submit refuses on ${guard}`);
  }
  assert.equal(submitIsBlocked({ isComplete: false }), true);
  // The button is disabled by that same function, and the engine hands the effect every guard.
  assert.match(executableSource(engine), /const submitDisabled = submitIsBlocked\(\{ isComplete: answerState\.isComplete, followThroughLoading, submitting, locked, scaffoldRequired, contextScaffoldRequired, pausedByAnotherTab \}\);/);
  const wanted = region(executableSource(engine), 'const autoSubmitWanted = shouldAutoSubmitWhenSolved({', '});', 'the auto-submit decision');
  for (const guard of ['followThroughLoading', 'locked', 'scaffoldRequired', 'contextScaffoldRequired', 'pausedByAnotherTab', 'serverGraded', 'serverGradingToolId']) {
    assert.match(wanted, new RegExp(`\\b${guard}\\b`), `the engine passes ${guard}`);
  }
});

test('an unisolated inequality, and a wrong or unfinished solve, are not sent', () => {
  const question = { ...SOLVER_RACE_CATALOG.find((entry) => entry.id.endsWith('linearInequality_two_step')), questionId: 'ineq-auto', representSolution: false };
  const verdict = (text) => {
    const result = gradeToolCheck(stepAlgebraWorkGrader, question, relationWorkspaceWork({ relationState: parseRelationSource(text, 'x'), representation: null }));
    return shouldAutoSubmitWhenSolved({ ...ready, isComplete: result.isComplete, isCorrect: result.isCorrect, responseKey: text });
  };
  assert.equal(verdict('2*x > 8'), false, '2x > 8 is equivalent but not solved');
  assert.equal(verdict('x > 4'), true, 'x > 4 is');
  assert.equal(verdict('x > 5'), false, 'a wrong solve');
});

test('the engine sends through its one submit path, after a short visible moment a new edit cancels', () => {
  const code = executableSource(engine);
  assert.match(code, /autoSubmitWhenSolved\s*=\s*false/, 'off by default: no other screen changes');
  const effect = region(code, 'if (!autoSubmitWanted) return undefined;', '[autoSubmitWanted, autoSubmitKey]', 'the auto-submit effect');
  assert.match(effect, /performSubmitRef\.current\(\)/, 'it goes through performSubmit, the path the button uses');
  assert.match(effect, /AUTO_SUBMIT_DELAY_MS/);
  assert.match(effect, /clearTimeout\(timer\)/, 'a change before the moment is up cancels the send');
  assert.match(effect, /autoSubmittedKeyRef\.current = autoSubmitKey/, 'the finished work is recorded when it is sent, so it is sent once');
  assert.match(code, /data-auto-send=""[^>]*>Solved — sending your answer…/, 'the student sees that it is being sent');
  assert.ok(AUTO_SUBMIT_DELAY_MS >= 300 && AUTO_SUBMIT_DELAY_MS <= 800, `the moment is ${AUTO_SUBMIT_DELAY_MS} ms`);
});

test('auto-submit is set in exactly one place outside the engine and its rule: the Live Challenge round', () => {
  const files = [];
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(path);
    else if (/\.(jsx?|mjs)$/.test(entry.name) && readFileSync(path, 'utf8').includes('autoSubmitWhenSolved')) files.push(path.replace(/^.*\/src\//, 'src/'));
  });
  walk(fileURLToPath(new URL('../../src', import.meta.url)));
  assert.deepEqual(files.sort(), [
    'src/QuestionEngine.jsx',
    'src/components/liveChallenge/LiveChallengeStudent.jsx',
    'src/platform/interaction/autoSubmitWhenSolved.js',
  ]);
  const view = executableSource(region(student, 'const engine = useMemo(() => (', '), [question,', 'the engine view'));
  assert.match(view, /autoSubmitWhenSolved/, 'the Live Challenge round turns it on');
});
