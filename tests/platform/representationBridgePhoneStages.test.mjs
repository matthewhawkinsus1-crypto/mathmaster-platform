/*
 * THE CLASSIC REPRESENTATION BRIDGE ON A PHONE: ONE STAGE AT A TIME.
 *
 * At 390px the bridge was four screens tall and drew every locked stage greyed
 * out under "Check the … stage first". A phone now draws the one stage in hand
 * under a row of numbered steps (src/tools/representationBridge/bridgeStageSteps.js).
 *
 * What is checked here: which stage that is, what each step is called, and that
 * the component draws it that way. Nothing about grading moved: what is locked
 * and what passed are still the stage gate's answers
 * (representationBridgeOutcomePolicy.test.mjs). The journey itself, in a
 * browser at 390x844, is tests/browser/representationBridgePhoneStages.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  REPRESENTATION_BRIDGE_STAGES,
  resolveRepresentationBridgeStageGate,
} from '../../functions/shared/toolMath/representationBridge/representationBridgeMath.mjs';
import {
  BRIDGE_STAGE_STEPS,
  bridgeFrontierStage,
  bridgeNextOpenStage,
  bridgeShownStage,
  bridgeStageSteps,
} from '../../src/tools/representationBridge/bridgeStageSteps.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const ALL_RIGHT = Object.fromEntries(REPRESENTATION_BRIDGE_STAGES.map((stage) => [stage, true]));
// The gate a practice student has after passing the check of each stage named.
const practice = (...passed) => {
  const gate = resolveRepresentationBridgeStageGate({ stageChecks: Object.fromEntries(passed.map((stage) => [stage, true])), parts: ALL_RIGHT });
  return { stageBlocked: gate.stageBlocked, stageDone: (stage) => gate.checkReport(stage)?.passed === true };
};

test('the steps are the bridge\'s five stages, in the bridge\'s order', () => {
  assert.deepEqual(BRIDGE_STAGE_STEPS.map((step) => step.id), [...REPRESENTATION_BRIDGE_STAGES]);
});

test('a student starts on the first stage that is not done, and never on a locked one', () => {
  assert.equal(bridgeFrontierStage(practice()), 'rateEvidence');
  assert.equal(bridgeFrontierStage(practice('rateEvidence')), 'generalForm');
  assert.equal(bridgeFrontierStage(practice('rateEvidence', 'generalForm', 'factoredForm')), 'graph');
  assert.equal(bridgeFrontierStage(practice(...REPRESENTATION_BRIDGE_STAGES)), 'meaning', 'all done: the last stage, where Submit is used');
  // A bridge that asks only for the two equations starts on the first of them.
  const equations = ['generalForm', 'factoredForm'];
  const gate = resolveRepresentationBridgeStageGate({ requiredStages: equations, stageChecks: {}, parts: ALL_RIGHT });
  assert.equal(bridgeFrontierStage({ requiredStages: equations, stageBlocked: gate.stageBlocked, stageDone: () => false }), 'generalForm');
});

test('the student\'s chosen stage stands while it is open, and gives way when it locks again', () => {
  const two = practice('rateEvidence');
  assert.equal(bridgeShownStage({ chosenStage: 'rateEvidence', ...two }), 'rateEvidence', 'looking back at a done stage');
  assert.equal(bridgeShownStage({ chosenStage: 'generalForm', ...two }), 'generalForm');
  assert.equal(bridgeShownStage({ chosenStage: 'graph', ...two }), 'generalForm', 'a locked stage is never drawn');
  assert.equal(bridgeShownStage({ chosenStage: 'graph', ...practice() }), 'rateEvidence', 'an Undo that takes back stage 1 brings the student back to it');
  assert.equal(bridgeShownStage({ chosenStage: 'nonsense', ...two }), 'generalForm');
  // Where nothing locks (outcomes withheld, guided, submit-only) a filled-in
  // stage does not move the student on: the choice stands.
  const open = { stageBlocked: () => false, stageDone: (stage) => stage === 'rateEvidence' || stage === 'generalForm' };
  assert.equal(bridgeShownStage({ chosenStage: 'generalForm', ...open }), 'generalForm');
});

test('Next is offered only to a stage that is open', () => {
  assert.equal(bridgeNextOpenStage('rateEvidence', practice()), null);
  assert.equal(bridgeNextOpenStage('rateEvidence', practice('rateEvidence')), 'generalForm');
  assert.equal(bridgeNextOpenStage('meaning', practice(...REPRESENTATION_BRIDGE_STAGES)), null, 'nothing after the last stage');
  assert.equal(bridgeNextOpenStage('graph'), 'meaning', 'nothing locks: the next stage');
});

test('each step is named for its stage and its state, in words', () => {
  const steps = bridgeStageSteps({ shownStage: 'generalForm', ...practice('rateEvidence') });
  assert.deepEqual(steps.map((step) => step.label), [
    'Step 1: Table, correct',
    'Step 2: General form, current step',
    'Step 3: Factored form, locked',
    'Step 4: Graph, locked',
    'Step 5: Meaning, locked',
  ]);
  assert.deepEqual(steps.map((step) => step.locked), [false, false, true, true, true]);
  assert.deepEqual(steps.filter((step) => step.current).map((step) => step.id), ['generalForm']);
  // Where outcomes are withheld a done step says only that it is filled in.
  const withheld = bridgeStageSteps({ shownStage: 'rateEvidence', stageDone: (stage) => stage === 'rateEvidence', doneWord: 'filled in' });
  assert.equal(withheld[0].label, 'Step 1: Table, filled in, current step');
  assert.ok(withheld.every((step) => !/correct/.test(step.label)), 'no step names a verdict');
  assert.ok(withheld.every((step) => !step.locked), 'and none is locked');
});

const bridge = executableSource(read('src/tools/representationBridge/RepresentationBridge.jsx'));

test('a phone draws the one stage in hand, and nothing of a stage that is waiting', () => {
  const phoneLayout = region(bridge, '<div data-bridge-layout="phone"', '<div data-bridge-layout="wide">', 'the phone layout');
  assert.match(phoneLayout, /<BridgeStageSteps steps=\{stageSteps\} onSelect=\{showStage\} \/>/);
  assert.equal((phoneLayout.match(/\{stageBodies\[shownStep\.id\]\}/g) || []).length, 1, 'one stage body, the shown one');
  assert.doesNotMatch(phoneLayout, /waitsFor\(|stage first|\{\w+Body\}/, 'no waiting notice and no other stage');
  // The stage's name takes focus when the stage changes, and is not a Tab stop.
  assert.match(phoneLayout, /<h3 ref=\{stageHeadingRef\} id=\{stageHeadingId\} tabIndex=\{-1\}/);
  // The stage shown comes from the gate's own locks.
  assert.match(bridge, /const shownStage = bridgeShownStage\(\{ chosenStage, requiredStages, stageDone, stageBlocked \}\);/);
  assert.match(bridge, /const stageSteps = bridgeStageSteps\(\{ shownStage, stageDone, stageBlocked, doneWord: checksAreVerdicts \? 'correct' : 'filled in' \}\);/);
  // Both layouts draw the same five bodies.
  assert.match(bridge, /const stageBodies = \{ rateEvidence: rateEvidenceBody, generalForm: generalFormBody, factoredForm: factoredFormBody, graph: graphBody, meaning: meaningBody \};/);
  const wideLayout = region(bridge, '<div data-bridge-layout="wide">', 'className="representation-bridge-submit"', 'the wide layout');
  for (const body of ['rateEvidenceBody', 'generalFormBody', 'factoredFormBody', 'graphBody', 'meaningBody']) {
    assert.equal((wideLayout.match(new RegExp(`\\{${body}\\}`, 'g')) || []).length, 1, `the wide layout draws ${body} once`);
  }
});

test('only a verdict moves a phone student on to the next stage', () => {
  const checkStage = region(bridge, 'const checkStage', 'const stageBlocked', 'the stage check handler');
  const advance = region(checkStage, 'if (phone', '\n    }\n', 'the hand-over to the next stage');
  assert.match(advance, /^if \(phone && stageGate\.verdictsShown && recorded && !stageGate\.stageBlocked\(stage\)\) \{/, 'never where outcomes are withheld, and never from a wrong check');
  assert.match(advance, /showStage\(next\)/);
  // Which stage is shown is not work: it is in neither the undo history nor the response.
  assert.doesNotMatch(region(bridge, 'const mathematicalState = useMemo(', '\n  }), [', 'the undo snapshot'), /chosenStage|shownStage/);
  assert.doesNotMatch(region(bridge, 'const work = useMemo(', '\n  }), [', 'the response'), /chosenStage|shownStage/);
  assert.match(bridge, /const \[chosenStage, setChosenStage\] = useState\(/, 'plain component state, not the saved draft');
});

test('the steps are real buttons a finger can hit, told apart without colour', () => {
  const steps = executableSource(read('src/tools/representationBridge/BridgeStageSteps.jsx'));
  const buttonStyle = region(steps, 'const stepButton = {', '};', 'the step button');
  assert.match(buttonStyle, /minWidth: 44,/);
  assert.match(buttonStyle, /minHeight: 44,/);
  const button = region(steps, '<button', '</button>', 'a step');
  assert.match(button, /aria-label=\{step\.label\}/);
  assert.match(button, /aria-current=\{step\.current \? 'step' : undefined\}/);
  assert.match(button, /disabled=\{step\.locked\}/);
  assert.match(button, /\{step\.locked \? <Padlock \/> : null\}/, 'a locked step has a padlock');
  assert.match(button, /\{step\.done \? <span aria-hidden="true">✓<\/span> : null\}/, 'a done step has a tick');
  assert.match(button, /border: step\.current \? '3px solid/, 'the current step has a heavier border');
  // A closed <details> around controls trapped the keyboard once; the stages are a conditional render.
  assert.doesNotMatch(steps, /<details/);
  assert.doesNotMatch(bridge, /<details/);
});

test('phone width is the platform\'s 600px, read during the first render', () => {
  const hook = executableSource(read('src/platform/layout/usePhoneWidth.js'));
  assert.match(hook, /export const PHONE_WIDTH_QUERY = '\(max-width: 600px\)';/);
  assert.match(hook, /const \[phone, setPhone\] = useState\(matchesPhoneWidth\);/);
  assert.match(hook, /query\.addEventListener\?\.\('change', update\);/);
  assert.match(bridge, /\n\s*const phone = usePhoneWidth\(\);/);
});
