/*
 * THE SHARED RICH QUESTION RUNTIME IS WHAT EVERY SECURE SURFACE RENDERS.
 *
 * Node cannot render React, so the wiring between screens is asserted on their
 * source — bound to the region that must do the work (SOURCE_CONTRACT_PLAYBOOK)
 * — and everything that IS importable is tested by behaviour: the integrity
 * logger, the assessment support profile, the calculator rule, the review
 * summary, and the draft key the browser and server must agree on.
 *
 * What is protected, in words:
 *   - a secure exam item, a correction item and a teacher's preview item all
 *     render through RichQuestionRuntime; a Rich Tool item there is the real
 *     tool in QuestionEngine, lazy-loaded, server-graded, under the mode the
 *     server stamped on the payload — never a practice mode;
 *   - every secure callable on the server grades through secureItems and
 *     checks certification before issuing;
 *   - a registry tool's live work reaches the secure autosave;
 *   - tools name their final action "Record answer" on a secure item, and the
 *     self-checks that worked as answer checks are gone where help is withheld;
 *   - Rich Tool work survives on the device and travels with the server draft.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { executableSource, region } from './helpers/sourceContract.mjs';
import { lineReadoutShown } from '../../src/tools/graphing2/lineReadoutPolicy.js';
import { MODEL_CHOICE_NOTE, PREDICTION_NOTE, RESIDUAL_NOTE, withTeachingNotes } from '../../src/tools/dataModeling/dataModelingTeachingNotes.js';
import { DATA_MODELING_MODES } from '../../functions/shared/toolMath/dataModeling/dataModelingPlan.mjs';
import { ExamIntegrityLogger, INTEGRITY_EVENT_TYPES } from '../../src/platform/assessment/examIntegrityLogger.js';
import { assessmentSupportProfile } from '../../src/studentSupport.js';
import { resolveExamCalculatorPolicy } from '../../src/platform/policies/examPolicyResolver.js';
import { describeToolWork, rawToolWorkOf, toolWorkLabel } from '../../src/platform/assessment/secureToolWorkSummary.js';
import { secureItemDraftKey } from '../../src/platform/assessment/questionRuntimePolicy.js';
import { createToolWorkGate } from '../../src/components/question/toolWorkGate.js';
import { functionsBackendSource, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';

const require = createRequire(import.meta.url);
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const runtime = read('src/components/question/RichQuestionRuntime.jsx');
const player = read('src/components/assessment/SecureExamQuestionPlayer.jsx');
const container = read('src/components/assessment/SecureExamContainer.jsx');
const corrections = read('src/components/student/TestCycleCorrections.jsx');
const preview = read('src/components/teacher/TestCyclePreview.jsx');
const engine = read('src/QuestionEngine.jsx');
const functionsIndex = functionsBackendSource();

test('the secure player is an adapter over the shared runtime, in a secure mode only', () => {
  assert.match(player, /import RichQuestionRuntime from '\.\.\/question\/RichQuestionRuntime\.jsx';/);
  // The mode is chosen by secureShellRuntimeMode (questionRuntimePolicy.test.mjs
  // pins its behaviour, including before the first item arrives).
  assert.match(player, /mode=\{secureShellRuntimeMode\(question\)\}/);
  // It renders nothing of its own any more: no inputs, no choices.
  assert.doesNotMatch(executableSource(player), /<input|<form|<MathText/);
});

test('the runtime lazy-loads QuestionEngine and routes a tool item to it', () => {
  assert.match(runtime, /const QuestionEngine = lazy\(\(\) => import\('\.\.\/\.\.\/QuestionEngine\.jsx'\)\);/);
  assert.doesNotMatch(executableSource(runtime), /import QuestionEngine from/, 'a field-only Test must never download the engine');
  const router = region(runtime, 'export default function RichQuestionRuntime(', null, 'the router');
  assert.match(router, /if \(question\.pathToolId\) \{\s*return \(\s*<ToolItem/);
  assert.match(router, /return \(\s*<FieldItem/);
});

test('a tool item runs the real engine server-graded, under the server-stamped mode policy', () => {
  const toolItem = region(runtime, 'const ToolItem = (', 'export default function RichQuestionRuntime(', 'tool item');
  assert.match(toolItem, /questionFromToolPayload\(question\)/);
  assert.match(toolItem, /serverGrading=\{serverGrading\}/);
  assert.match(toolItem, /pathToolId: question\.pathToolId,/);
  assert.match(toolItem, /activityPolicy=\{activityPolicy\}/);
  assert.match(toolItem, /engineActivityPolicyForMode\(policy\.mode\)/);
  assert.match(toolItem, /onResponseStateChange=\{handleRawWork\}/);
  // A secure item's final action never says "Check": it records the answer —
  // or, in a test the student moves around in, saves it as a draft.
  assert.match(toolItem, /submitLabel=\{policy\.secure \? \(navigationMode \? 'Save answer' : 'Record answer'\) : null\}/);
  assert.match(toolItem, /showStandardBadge=\{false\}/);
  assert.match(toolItem, /assessmentContext=\{assessmentContext\}/);
  // The submit carries the raw construction, never a verdict.
  const submit = region(toolItem, 'submit: async (rawWork, engineSupportUsage) => {', '}), [question.questionInstanceId', 'server submit');
  assert.match(submit, /\{ responses: \{\}, raw \}/);
  assert.doesNotMatch(submit, /isCorrect/);
  const resolve = region(runtime, 'export default function RichQuestionRuntime(', 'if (!question) return', 'mode resolution');
  assert.match(resolve, /resolveQuestionRuntimePolicy\(mode \|\| question\?\.runtimeMode\)/);
  assert.match(resolve, /policy\.secure && studentSupportProfile \? assessmentSupportProfile\(studentSupportProfile\)/);
});

test('Rich Tool work survives: device drafts restored before mount, and sent with every autosave', () => {
  const toolItem = region(runtime, 'const ToolItem = (', 'export default function RichQuestionRuntime(', 'tool item');
  // Restored in the state initializer — before QuestionEngine mounts and reads.
  assert.match(toolItem, /useState\(\(\) => \{[\s\S]{0,400}restoreQuestionDrafts\(own\)/);
  const emit = region(toolItem, 'const emitDraft = useCallback(', '}, [draftKey]);', 'draft emission');
  // Every draft of the item, less this device's Undo history (pass 3 review;
  // tests/tools/persistedUndoNotSent.test.mjs).
  assert.match(emit, /workspaceDrafts: draftKey \? withoutPersistedUndo\(readQuestionDraftFamily\(draftKey\)\) : \[\]/);
  assert.match(emit, /raw: latestRawRef\.current/);
  // Only the student's own edits go up, not a workspace writing back on mount.
  assert.match(toolItem, /if \(!edit \|\| !belongsToDraft\(key, draftKey\)\) return;/);
});

test('the secure container gives each item its draft key and cleans up when the test is finished', () => {
  assert.match(container, /secureItemDraftKey\(\{ surface: 'exam', sessionId: examSessionId, questionInstanceId \}\)/);
  assert.match(container, /draftKey=\{itemDraftKey\(session\.examSessionId, question\?\.questionInstanceId\)\}/);
  // Nothing is recorded question by question any more: every item's work stays
  // until the test is finished, and finishing removes the whole session's.
  const finish = region(container, 'const finish = useCallback(', 'finishRef.current = finish;', 'finish');
  assert.match(finish, /await finalizeSecureExam\(\{ examSessionId: active\.examSessionId, reason \}\);[\s\S]{0,200}\n\s*clearLocalDrafts\(active\.examSessionId\);/);
  const clear = region(container, 'const clearLocalDrafts = (', 'const SAVE_LABEL', 'session cleanup');
  assert.match(clear, /removeQuestionDraftFamily\(sessionDraftFamily\(examSessionId\)\)/);
});

test('finishing a Test leaves no Rich Tool work on the device, even what a tool wrote on its way out', () => {
  // Finishing clears while the item is still mounted; the finished view clears
  // again after the unmounting tool's own cleanups have run.
  const afterFinish = region(container, 'Once the finished view is committed', 'const finish = useCallback(', 'post-finish clear');
  assert.match(afterFinish, /if \(session\?\.examSessionId && terminal\.has\(session\.status\)\) clearLocalDrafts\(session\.examSessionId\);/);
  // (The device QA found a Guided Notes panel's collapsed state left behind
  // under the item's key after a Test on iPad: it is written while the item
  // unmounts, after the first clear.)
});

test('the engine\'s disabled final action is readable in both themes ("Record answer" before work is complete)', () => {
  const tokens = read('src/theme/tokens.css');
  const block = (selector) => {
    const start = tokens.indexOf(selector);
    assert.notEqual(start, -1, selector);
    return tokens.slice(start, tokens.indexOf('}', start));
  };
  const token = (css, name) => {
    const found = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
    assert.ok(found, name);
    return found[1];
  };
  const luminance = (hex) => {
    const channels = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const ratio = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

  const submitButton = region(engine, 'className={`mathmaster-bar-submit', '</button>', 'bar submit');
  const background = submitButton.match(/background: submitDisabled \? 'var\(--([\w-]+)\)'/);
  const color = submitButton.match(/color: submitDisabled \? 'var\(--([\w-]+)\)'/);
  assert.ok(background && color, 'the disabled state takes its colours from theme tokens');
  [[':root {', 'light'], [":root[data-theme='dark'] {", 'dark']].forEach(([selector, theme]) => {
    const css = block(selector);
    const contrast = ratio(token(css, color[1]), token(css, background[1]));
    assert.ok(contrast >= 4.5, `${theme}: ${contrast.toFixed(2)}:1`);
  });
});

test('the browser and the server build the same draft key (the server accepts drafts only inside it)', async () => {
  const secureItems = require('../../functions/lib/secureItems.js');
  assert.equal(
    secureItemDraftKey({ surface: 'exam', sessionId: 'sess/1', questionInstanceId: 'examq_9' }),
    await secureItems.examItemDraftKey('sess/1', 'examq_9'),
  );
});

test('Corrections and the teacher preview render through the same runtime', () => {
  assert.match(corrections, /import RichQuestionRuntime from '\.\.\/question\/RichQuestionRuntime\.jsx';/);
  assert.doesNotMatch(executableSource(corrections), /<input|type="radio"/, 'no second field renderer');
  assert.match(preview, /<SecureExamQuestionPlayer[\s\S]{0,700}executionScope="teacherPreview"/);
  assert.match(preview, /<RichQuestionRuntime[\s\S]{0,200}mode="corrections"/);
  // The preview asks the server for the stage's real policy — for a saved
  // Test Cycle and for the unsaved one on the review screen alike.
  assert.match(preview, /previewTestCycleSecureItems\(\{ assignmentId: assignment\.id, draw: nextDraw, stage \}\)/);
  assert.match(preview, /previewTestCycleSecureItems\(\{ candidate, (?:sourceAssignmentId, )?draw: nextDraw, stage \}\)/);
  // And keeps nothing: when it closes it clears its drafts under the SAME key
  // every draft was written with. (An unsaved candidate has no assignment id,
  // so the key is not always the id; what matters is that the two agree.)
  const cleanup = preview.match(/useEffect\(\(\) => \(\) => clearPreviewDrafts\((\w+)\), \[\1\]\);/);
  assert.ok(cleanup, 'the preview clears its drafts when it closes');
  const written = [...preview.matchAll(/sessionId: previewDraftSession\((\w+)\)/g)].map((match) => match[1]);
  assert.ok(written.length >= 2, 'both the Test and the Corrections players write preview drafts');
  assert.ok(written.every((key) => key === cleanup[1]), `drafts are written under ${written.join(', ')} but cleared under ${cleanup[1]}`);
});

test('QuestionEngine publishes a registry tool\'s live work under server grading, ungraded', () => {
  const handler = region(engine, 'const handleToolWork = useCallback((work) => {', 'const handleMissingToolAction = async', 'tool work handler');
  const serverBranch = region(handler, 'if (serverGrading) {', 'return;\n    }', 'server branch');
  assert.match(serverBranch, /onResponseStateChangeRef\.current\?\.\(work \?\? null\)/);
  assert.doesNotMatch(serverBranch, /gradeRegistryToolWork|setAnswerState/);
  // And the host's label reaches every registry tool: the provider of the
  // registry mount (the one that carries the tool's attempt outcome), however
  // many attributes it has.
  const registryMount = region(engine, 'if (missingToolDefinition) {', '</ToolRuntimeProvider>', 'the registry tool mount');
  const registryProvider = (registryMount.match(/<ToolRuntimeProvider\b[^>]*>/) || [''])[0];
  assert.match(registryProvider, /\sattemptOutcome=\{toolAttemptOutcome\}/, 'this is the registry provider');
  assert.match(registryProvider, /\ssubmitLabel=\{hostSubmitLabel\}/);
});

test('every certified registry tool names its final action through the runtime label', () => {
  [
    'src/tools/graphing2/Graphing2.jsx',
    'src/tools/systemsWorkspace/SystemsWorkspace.jsx',
    'src/tools/systemsWorkspace/StudentBuildInequalityMode.jsx',
    'src/tools/relationMapping/RelationMapping.jsx',
    'src/tools/intervalNumberLine/IntervalNumberLine.jsx',
    'src/tools/dataModeling/DataModelingLab.jsx',
    'src/tools/regressionCalculator/RegressionCalculator.jsx',
  ].forEach((path) => {
    const source = executableSource(read(path));
    assert.match(source, /useSubmitLabel\(/, `${path} reads the host's label`);
    // No final action is hard-coded "Check …" in a primaryActions entry any more.
    assert.doesNotMatch(source, /primaryActions: \[\{ id: '[^']+', label: '(Check|Submit)[^']*'/, `${path} hard-codes its final action`);
  });
  // The Number Line titles the panel holding that action; on a secure item the
  // title follows the host label too (the device QA read "Check your graph"
  // above "Record answer").
  const numberLine = executableSource(read('src/tools/intervalNumberLine/IntervalNumberLine.jsx'));
  assert.match(numberLine, /const hostSubmitLabel = useHostSubmitLabel\(\);/);
  assert.match(numberLine, /responsePanelTitle = asksNotation \? 'Write it in notation' : hostSubmitLabel \? 'Your graph' : 'Check your graph'/);
});

test('Graphing\'s "Your line" readout is a self-check, withheld where help is', () => {
  const graphing = read('src/tools/graphing2/Graphing2.jsx');
  // The tool asks the readout policy with the activity's hint permission
  // (lineReadoutPolicy.js: since the Thanksgiving packet check it also waits
  // for the first Check where the task states the line)…
  assert.match(graphing, /const hintsAllowed = useHintsAllowed\(\);/);
  assert.match(graphing, /const showLineReadout = lineReadoutShown\(\{ hintsAllowed, /);
  // …and the policy never shows it where help is withheld, whatever the item
  // or the Checks so far.
  for (const question of [{ mode: 'slopeIntercept', prompt: 'Graph y = 2x + 1.' }, { mode: 'throughPoints', givenPoints: [[0, 1], [2, 5]] }]) {
    assert.equal(lineReadoutShown({ hintsAllowed: false, question, checked: true }), false, question.mode);
    assert.equal(lineReadoutShown({ hintsAllowed: true, question, checked: true }), true, question.mode);
  }
  assert.match(graphing, /\{showLineReadout \? \(\s*<>\s*<dt[^>]*>Your line<\/dt>/);
  // Pass 3 (TOOL-7): the readout is written by lineReadoutText; still gated the same way.
  assert.match(graphing, /label: studentLine && showLineReadout \? `Your line: \$\{lineReadoutText\(studentLine\)\}` : 'Your line'/);
});

test('the Data Modeling Lab\'s teaching notes are hints: withheld where help is', () => {
  // "It does not, by itself, prove causation" sat under "What can this
  // observational data justify?" — the answer to that part, on every secure
  // item that asks it. The same for reading r and residual plots, and for
  // choosing between models.
  const lab = executableSource(read('src/tools/dataModeling/DataModelingLab.jsx'));
  // Since W6-4 (review N3) the notes follow the method gate: withheld where
  // hints are, and also where verdicts are withheld with hints on.
  assert.match(lab, /const methodWithheld = useMethodWithheld\(\);\s*const teachingNotes = !methodWithheld;/);
  // Since 2026-12-03 the notes are not paragraphs under the panels: they are
  // rungs of the hint ladder (dataModelingTeachingNotes.js), or gone where
  // the ladder already said them. What this test protects is unchanged: a
  // host that withholds the method is never given one.
  //
  // 1. No note is drawn by the lab itself, under any policy.
  const render = region(lab, '<ToolShell', '</ToolShell>', 'what the lab draws');
  [
    'Interpret r by its sign',
    'by itself, prove causation',
    'residual plot should look',
    'Pick the model with the smaller',
    // Stood directly above "This prediction is…", which the server grades.
    'Interpolation predicts inside',
    'RESIDUAL_NOTE', 'MODEL_CHOICE_NOTE', 'PREDICTION_NOTE',
  ].forEach((sentence) => assert.ok(!lab.includes(sentence), `the lab draws no teaching note: ${sentence}`));
  // 2. The ladder the lab publishes is built with the method gate, and is the
  //    only ladder it hands the hint panel.
  assert.match(lab, /const hintRungs = withTeachingNotes\(HINTS\[mode\] \|\| HINTS\.full, mode, \{\s*teachingNotes,/);
  assert.deepEqual(render.match(/<HintPanel hints=\{[^}]*\}/g), ['<HintPanel hints={hintRungs}']);
  // 3. The rule itself, run: every mode, with the method withheld, gets its
  //    ladder back untouched; with it allowed, the notes are added at the end.
  const ladder = ['a rung'];
  const notes = [RESIDUAL_NOTE, MODEL_CHOICE_NOTE, PREDICTION_NOTE];
  for (const mode of [...DATA_MODELING_MODES, 'someUnknownMode']) {
    for (const classifiesPrediction of [true, false]) {
      assert.deepEqual(withTeachingNotes(ladder, mode, { teachingNotes: false, classifiesPrediction }), ladder, `${mode}: withheld`);
      const shown = withTeachingNotes(ladder, mode, { teachingNotes: true, classifiesPrediction });
      assert.deepEqual(shown.slice(0, 1), ladder, `${mode}: the mode's own rungs come first`);
      shown.slice(1).forEach((rung) => assert.ok(notes.includes(rung), `${mode}: ${rung}`));
    }
  }
  // Withheld is the default: a caller that forgets the gate adds nothing.
  assert.deepEqual(withTeachingNotes(ladder, 'full'), ladder);
  // Each note reaches the modes whose panel carried it and whose ladder did
  // not already say it.
  const added = (mode) => withTeachingNotes([], mode, { teachingNotes: true, classifiesPrediction: true });
  assert.deepEqual(added('full'), [MODEL_CHOICE_NOTE, PREDICTION_NOTE]);
  assert.deepEqual(added('linearFit'), [RESIDUAL_NOTE]);
  assert.deepEqual(added('quadraticFitPrediction'), [RESIDUAL_NOTE, PREDICTION_NOTE]);
  for (const mode of ['lineFit', 'association', 'correlation', 'prediction', 'modelCompare', 'someUnknownMode']) assert.deepEqual(added(mode), [], mode);
});

test('Data Modeling: the guide steps on a secure item repeat no withheld teaching note, and invite no "check"', () => {
  // The "How to do this" steps render for every policy. In correlation mode
  // they said "Use the sign and magnitude of r to interpret direction and
  // strength" — the withheld r-note, aimed at the two graded parts — and
  // modelCompare repeated the model-choice note and ended "…and check".
  const source = read('src/tools/dataModeling/DataModelingLab.jsx');
  const constant = (name) => {
    const start = `const ${name} = `;
    const body = region(source, start, '};\n', name).slice(start.length);
    return Function(`return (${body}});`)();
  };
  const practice = constant('MODE_STEPS');
  const secure = constant('SECURE_MODE_STEPS');
  const withheld = /sign and magnitude|scattered|no pattern|inside or outside|residual error of each|shape is reasonable|\bcheck\b/i;
  const practiceRepeats = Object.keys(practice).filter((mode) => practice[mode].some((step) => withheld.test(step)));
  assert.deepEqual(practiceRepeats.sort(), ['correlation', 'full', 'lineFit', 'modelCompare', 'prediction'], 'the practice steps that teach what a secure item grades');
  practiceRepeats.forEach((mode) => {
    assert.ok(Array.isArray(secure[mode]) && secure[mode].length, `${mode} has secure steps`);
    secure[mode].forEach((step) => assert.doesNotMatch(step, withheld, `${mode}: ${step}`));
  });
  // Chosen by the hint permission; an unknown mode falls back to secure steps.
  assert.match(source, /const guideSteps = teachingNotes\s*\? \(MODE_STEPS\[mode\] \|\| MODE_STEPS\.full\)\s*: \(SECURE_MODE_STEPS\[mode\] \|\| MODE_STEPS\[mode\] \|\| SECURE_MODE_STEPS\.full\);/);
  assert.match(source, /const wordedSteps = hostSubmitLabel \? withoutCheckInvitation\(guideSteps\) : guideSteps;/);
  assert.match(source, /<TaskCard question=\{questionData\} task=\{MODE_TASKS\[mode\] \|\| MODE_TASKS\.full\} steps=\{taskSteps\}[^>]*\/>/);
  // The secure lists say what to do, not how to judge it, so the card shows
  // them where the method is withheld (R-10). Since W6-4 each secure step is a
  // control step rather than the whole list `stepsAreControls`, so the
  // directions sentence ("Use … regression technology", the route) does not
  // come back beside them; a mode with no secure list falls back to teaching
  // steps and is withheld. Rendered per mode in toolDirectionsSplit.test.mjs.
  assert.match(source, /const secureSteps = !teachingNotes && Boolean\(SECURE_MODE_STEPS\[mode\]\);/);
  assert.match(source, /const taskSteps = secureSteps \? wordedSteps\.map\(controlStep\) : wordedSteps;/);
  assert.doesNotMatch(source, /<TaskCard [^>]*stepsAreControls/);
});

test('only the student\'s own work is autosaved, and only a host that keeps live tool work is sent it', () => {
  const toolItem = region(runtime, 'const ToolItem = (', 'export default function RichQuestionRuntime(', 'tool item');
  assert.match(toolItem, /const \[toolWorkGate\] = useState\(\(\) => createToolWorkGate\(\{ serverRaw: initialResponsePayload\?\.raw \|\| null \}\)\);/);
  assert.match(toolItem, /if \(toolWorkGate\(latestRawRef\.current\)\) emitDraft\(\);/);
  assert.match(toolItem, /publishToolWork: true,/);
  // The engine sends registry tool work to a server-graded host only on that
  // opt-in: Live Challenge's buzzer submitted half-built graphs.
  const handleToolWork = region(engine, 'const handleToolWork = useCallback((work) => {', '}, [registryToolId, registryToolLabel, serverGrading, toolWorkHoldsNothing, blankToolQuestionKey]);', 'handleToolWork');
  assert.match(handleToolWork, /if \(serverGrading\.publishToolWork !== true \|\| !onResponseStateChangeRef\.current\) return;/);
  const live = read('src/components/liveChallenge/LiveChallengeStudent.jsx');
  assert.doesNotMatch(executableSource(live), /publishToolWork/);
});

test('the tool-work gate: a starting state is not work, the student\'s input is, and so is work the server lacks', () => {
  let input = 0;
  const gate = (serverRaw) => createToolWorkGate({ serverRaw, inputMark: () => input, inputSince: (mark) => input > mark });
  const defaults = { prediction: { x: 4 } };
  const built = { prediction: { x: 7 } };

  // A fresh item: the tool's mounted default is not sent, even after input
  // that came BEFORE the tool reported (a tap while the workspace loaded).
  input = 3;
  let fresh = gate(null);
  assert.equal(fresh(defaults), false, 'the mounted starting state');
  assert.equal(fresh(defaults), false, 'a re-render with no input');
  input += 1;
  assert.equal(fresh(built), true, 'the student changed it');
  assert.equal(fresh({}), false, 'an empty construction is never sent');

  // The first report counts as the baseline even when the input mark moves
  // between mount and that report.
  input = 0;
  fresh = gate(null);
  input = 5;
  assert.equal(fresh(defaults), false, 'input before the first report is not work');

  // The engine reports `null` before a lazy tool mounts (seen in the device
  // QA): that is not the tool's state, so a tap between it and the tool's
  // mount does not turn the mounted default into work.
  input = 0;
  fresh = gate(null);
  assert.equal(fresh(null), false);
  input = 2;
  assert.equal(fresh(defaults), false, 'the mounted default after a pre-mount null report');
  input = 3;
  assert.equal(fresh(built), true);

  // A reload: the device restored a newer construction than the server holds.
  const stale = gate({ prediction: { x: 2 } });
  assert.equal(stale(built), true, 'the server copy is stale: send the screen\'s work');
  assert.equal(stale(built), false, 'once sent, the same work is not resent');

  // A reload of work the server already holds sends nothing.
  const current = gate({ prediction: { x: 7 } });
  assert.equal(current({ prediction: { x: 7 } }), false);
});

test('a reload sends the server the device\'s answer WITH the Rich Tool drafts it restored', () => {
  // A save replaces the server's draft whole: the bare device mirror has no
  // workspace drafts, so sending it deleted another device's construction.
  // Opening (or reopening) a question is where the device copy goes back up.
  const refresh = region(container, 'const openPosition = useCallback(', 'const move = useCallback(', 'open a question');
  assert.match(refresh, /setQuestion\(\{ \.\.\.instance, _draftResponse: restored \}\);/);
  assert.match(refresh, /request: \{ examSessionId: activeSessionId, questionInstanceId: instance\.questionInstanceId, responsePayload: restored, supportUsage: \{\}, \.\.\.nextDraftStamp\(\) \}/);
  assert.match(refresh, /pendingDraftRef\.current = resend;\s*runAutosave\(\);/);
  assert.doesNotMatch(refresh, /responsePayload: local\b/);
});

test('the intercept route renders under the solver runtime like every other algebra route', () => {
  const intercepts = region(engine, 'if (algebraWorkspaceRoute.route === ALGEBRA_WORKSPACE_ROUTES.LINEAR_INTERCEPTS) {', '// StepByStepAlgebra hands a prompt-only inequality', 'intercept route');
  assert.match(intercepts, /return withSolverRuntime\(\s*<LinearInterceptsOrchestrator/);
});

test('Step Algebra judges no committed move where verdicts are withheld', () => {
  const core = read('src/StepByStepAlgebraCore.jsx');
  assert.match(core, /const verdictsShown = useToolRuntimeContext\(\)\.verdictsWithheld !== true;/);
  const commit = region(core, 'if (!verdictsShown) {', 'setMessage({\n        tone: nextSolved', 'withheld commit message');
  assert.match(commit, /tone: 'neutral'/);
  // What the student reads: the message strings, not the variable names.
  const shown = (commit.match(/'[^']*'/g) || []).join(' ');
  assert.match(shown, /Move applied/);
  assert.doesNotMatch(shown, /solved|longer way|Look for|correct/i);
  // The status box drops correctness colour; a genuine error stays red.
  assert.match(core, /const tone = !verdictsShown && message\.tone !== 'error' \? 'neutral' : message\.tone;/);
  // Before a move is committed nothing judges it: decision D1 removed the
  // attempt charge for a longer route, which was the one place attemptMove
  // showed evaluateMove's verdict (and it was gated on verdictsShown).
  const attempt = executableSource(region(core, 'const attemptMove = async', 'const localPoint =', 'attemptMove'));
  assert.doesNotMatch(attempt, /verdict\.message|evaluateMove\(/);
});

test('no tool invites a "check" beside the action that records a secure item\'s only answer', () => {
  const graphing = read('src/tools/graphing2/Graphing2.jsx');
  assert.match(graphing, /const hostSubmitLabel = useHostSubmitLabel\(\);/);
  assert.match(graphing, /nextInstruction\(points\.length, requiredPointCount, hostSubmitLabel\)[\s\S]*nextInstruction\(points\.length, requiredPointCount, hostSubmitLabel\)/);
  assert.match(graphing, /`Press \$\{checkLabel\} when all/);
  assert.doesNotMatch(executableSource(graphing), /'Press Check construction|`Press Check construction/);
  const systems = read('src/tools/systemsWorkspace/SystemsWorkspace.jsx');
  assert.match(systems, /steps=\{hostSubmitLabel \? withoutCheckInvitation\(/);
});

test('My Math Path stores an issued item through the storage codec and reads it back decoded', () => {
  // Data Modeling, Mapping, reflection and 3×3 RREF items nest arrays; the
  // issue transaction failed and the session could never issue its next
  // question (seven TEKS could not issue a first one).
  const issue = region(functionsIndex, 'if (freshData.currentQuestion) return secureItems.readStoredItem(freshData.currentQuestion);', 'return currentQuestion;\n  });', 'path issue write');
  assert.match(issue, /currentQuestion: secureItems\.storableItem\(currentQuestion\),/);
  assert.match(functionsIndex, /const openQuestion = secureItems\.readStoredItem\(session\.currentQuestion\);/);
  assert.match(functionsIndex, /const openQuestion = secureItems\.readStoredItem\(freshData\.currentQuestion\);/);
  const submit = region(functionsIndex, 'const currentQuestion = secureItems.readStoredItem(session.currentQuestion);', 'currentQuestion: secureItems.storableItem(nextCurrentQuestion),', 'path submit');
  assert.match(submit, /mathPath\.gradePathToolResponse\(currentQuestion\.privateGrading/);
});

test('certification samples every variant a target can be issued, not four random draws', () => {
  const issuability = region(functionsIndex, 'async function testCycleFamilyIssuability(families) {', 'return verdicts;', 'issuability');
  assert.match(issuability, /generation\.effectivePathVariants\(family\)\.map\(\(variant, index\) => generation\.generatePathInstance\(variant\.template, `certify-variant-\$\{index\}`\)\.question\)/);
  assert.match(issuability, /\[\.\.\.generation\.samplePathInstances\(family, 4\)\.map\(\(entry\) => entry\.question\), \.\.\.perVariant\]/);
});

test('the Retest and Corrections are given the tool the student met each standard with', () => {
  // The behaviour is tested in secureRichToolPreflight; this binds the
  // callables to it.
  const retest = region(functionsIndex, 'async function ensureRetestSession(', 'if (shared.issuance.planRequiresLiveGeneration(plan)) return null;', 'retest plan');
  assert.match(retest, /preferredToolsByTarget: shared\.retest\.retestToolPreferences\(\{ profile, retestBlueprint: generated\.blueprint \}\),/);
  const correction = region(functionsIndex, 'const declaredFamilies = await resolveBlueprintFamilies(db, target.practiceFamilyIds || []);', 'let issued = null;', 'correction families');
  assert.match(correction, /const families = shared\.corrections\.orderCorrectionFamilies\(\{\s*families: declaredFamilies,\s*testToolIds: target\.testToolIds \|\| \[\],\s*toolOf: \(family\) => correctionTools\.resolveSecureToolId\(family\) \|\| "fields",\s*attemptIndex,\s*\}\);/);
  const issueLoop = region(topLevelDeclaration(functionsIndex, 'exports.issueTestCycleCorrectionQuestion'), 'let issued = null;', 'issued = secureItems.storableItem({', 'correction issue loop');
  assert.match(issueLoop, /const family = families\[offset\];/);
});

test('Step Algebra: cue toggle and a draft-borne support level both follow the hint permission', () => {
  const algebra = read('src/StepByStepAlgebraCore.jsx');
  assert.match(algebra, /\(hintsAllowed \? \(savedDraft\?\.supportLevel \?\? savedDraft\?\.mode\) : null\) \?\? question\.workspaceDifficulty/);
  assert.match(algebra, /\(\) => hintsAllowed && getSupportPolicy\(/);
  assert.match(algebra, /\{hintsAllowed \? \(\s*<label[\s\S]{0,400}Cancellation hints/);
  const relation = read('src/MultiRelationAlgebraCore.jsx');
  // (TL34: a host that does not teach cancelling drops it as well —
  // relationSolverCancellationCues.test.mjs renders both.)
  assert.match(relation, /const cancellationHintsOffered = showCancellationCues && contextHintsAllowed !== false;/);
  assert.match(relation, /\{cancellationHintsOffered \? \(\s*<label[\s\S]{0,900}Cancellation hints/);
  assert.match(relation, /\{stepCreditPercent > 0 && showImmediateFeedback && \(/);
});

test('every secure callable grades through secureItems; the field grader is not called directly', () => {
  assert.doesNotMatch(executableSource(functionsIndex), /mathPath\.gradeResponse\(/, 'a secure path still calls the field grader directly');
  const submit = region(functionsIndex, 'exports.submitSecureExamResponse = onCall(', 'exports.recordSecureExamIntegrityEvent', 'submit');
  assert.match(submit, /const grading = await secureItems\.gradeIssuedItem\(itemData\.item, request\.data\?\.responsePayload \|\| \{\}\);\s*\/\/[\s\S]{0,400}if \(grading\.rejected\) \{\s*throw new HttpsError\("invalid-argument"/);
  // Finalize (student submit, timer, proctor force-submit) grades every open
  // draft through the same authority, in secureExamItems.buildResponseRecord.
  assert.match(region(functionsIndex, 'async function finalizeSecureSessionInTransaction(', 'exports.finalizeSecureExam', 'finalize'), /secureExamItems\.finalizeOpenItems\(/);
  const items = read('functions/lib/secureExamItems.js');
  assert.match(region(items, 'async function buildResponseRecord(', 'function recordedPayloadOf(', 'response record'), /: await secureItems\.gradeIssuedItem\(storedItem, responsePayload \|\| \{\}\);/);
  assert.doesNotMatch(executableSource(items), /mathPath\.gradeResponse\(/);
  assert.match(region(functionsIndex, 'exports.submitTestCycleCorrectionResponse = onCall(', 'async function ensureRetestSession', 'corrections submit'), /secureItems\.gradeIssuedItem\(openForGrading,/);
  assert.match(topLevelDeclaration(functionsIndex, 'exports.gradeTestCyclePreviewItem'), /secureItems\.gradeItem\(issuePlan\.privateGrading/);
});

test('an issued Rich Tool item is stored with its tool fields encoded (Firestore holds no array inside an array)', () => {
  const storage = require('../../functions/lib/secureItemStorage.js');
  const item = { questionInstanceId: 'q', privateGrading: { pathToolId: 'relationMapping', definition: { arrows: [[1, 2], [3, 4]] } }, tool: { points: [[0, 1]] }, prompt: 'p' };
  const stored = storage.storableItem(item);
  assert.equal(typeof stored.privateGradingJson, 'string');
  assert.equal(typeof stored.toolJson, 'string');
  // In its place, a stand-in no grader accepts (an older function instance refuses, never scores 0).
  assert.deepEqual(stored.privateGrading, { pathToolId: '__stored_as_json__', fields: [null] });
  assert.equal(stored.prompt, 'p');
  assert.deepEqual(storage.readStoredItem(stored), item);
  assert.deepEqual(storage.readStoredItem(item), item, 'a document written before the encoding reads back unchanged');
  // Every write of an issued item goes through it.
  assert.match(topLevelDeclaration(functionsIndex, 'function buildCourseTestExamItem'), /const storedItem = secureItems\.storableItem\(\{/);
  assert.match(topLevelDeclaration(functionsIndex, 'function buildSimulationExamItem'), /storedItem: secureItems\.storableItem\(\{/);
  assert.match(topLevelDeclaration(functionsIndex, 'exports.issueTestCycleCorrectionQuestion'), /issued = secureItems\.storableItem\(\{/);
  // Every recorded response's snapshot too (secureExamItems.buildResponseRecord).
  assert.match(region(read('functions/lib/secureExamItems.js'), 'async function buildResponseRecord(', 'function recordedPayloadOf(', 'response record'), /questionSnapshot: secureItems\.storableItem\(snapshot\)/);
});

test('every secure issue path checks the item\'s certification and sends the mode-aware payload', () => {
  assert.match(topLevelDeclaration(functionsIndex, 'function buildCourseTestExamItem'), /secureItems\.certifyItem\(instantiated\.question, \{ mode: runtimeMode \}\)[\s\S]{0,120}if \(!certification\.compatible\)/);
  assert.match(topLevelDeclaration(functionsIndex, 'exports.issueTestCycleCorrectionQuestion'), /secureItems\.certifyItem\(instantiated\.question, \{ mode: "corrections" \}\);\s*if \(!certification\.compatible\) continue;/);
  assert.match(topLevelDeclaration(functionsIndex, 'exports.previewTestCycleSecureItems'), /secureItems\.certifyItem\(instantiated\.question, \{ mode: runtimeMode \}\)/);
  assert.match(topLevelDeclaration(functionsIndex, 'function secureExamPublicQuestion'), /secureItems\.publicItem\(question, \{ mode: mode \|\| "secureTest" \}\)/);
  const draft = topLevelDeclaration(functionsIndex, 'exports.saveSecureExamDraft');
  assert.match(draft, /draftKey: await secureItems\.examItemDraftKey\(examSessionId, questionInstanceId\),\s*includeWorkspaceDrafts: true,/);
});

test('a context menu the page already suppressed is not an integrity event; any other still is', () => {
  const events = [];
  const logger = new ExamIntegrityLogger({ examSessionId: 's1', onEvent: (event) => events.push(event) });
  let prevented = 0;
  logger.handleContextMenu({ defaultPrevented: true, preventDefault: () => { prevented += 1; } });
  assert.equal(events.length, 0, 'a long press the math editor consumed opened no menu');
  logger.handleContextMenu({ defaultPrevented: false, preventDefault: () => { prevented += 1; } });
  assert.equal(events.length, 1);
  assert.equal(events[0].type, INTEGRITY_EVENT_TYPES.CONTEXT_MENU);
  assert.equal(prevented, 1, 'the real menu is still cancelled');
});

test('on a secure item a student keeps access accommodations and loses construct changes', () => {
  const profile = assessmentSupportProfile({
    accommodations: ['calculator-scientific', 'text-to-speech', 'large-text', 'algebra-auto-apply'],
    modifications: ['prefill-first-step', 'reduce-complexity'],
  });
  assert.deepEqual(profile.accommodations, ['calculator-scientific', 'text-to-speech', 'large-text']);
  assert.deepEqual(profile.modifications, []);
});

test('a course Test honours an item\'s own calculator requirement under questionSpecific', () => {
  const scientific = resolveExamCalculatorPolicy({ examType: 'courseTest', questionSpec: { calculatorPolicy: 'scientific', sessionCalculatorMode: 'questionSpecific' } });
  assert.equal(scientific.available, true);
  assert.equal(scientific.mode, 'scientific');
  const none = resolveExamCalculatorPolicy({ examType: 'courseTest', questionSpec: { calculatorPolicy: 'none', sessionCalculatorMode: 'questionSpecific' } });
  assert.equal(none.available, false);
  // A session-wide blueprint setting still wins over the item.
  const session = resolveExamCalculatorPolicy({ examType: 'courseTest', questionSpec: { calculatorPolicy: 'scientific', sessionCalculatorMode: 'none' } });
  assert.equal(session.available, false);
});

test('released review reads a tool answer back in the student\'s own values', () => {
  assert.deepEqual(describeToolWork('graphing2', { points: [[1, 2], [3, 4]] }), [{ id: 'points', label: 'Points plotted', value: '(1, 2), (3, 4)' }]);
  assert.deepEqual(describeToolWork('stepAlgebra', { finalEquation: 'x = 4' })[0].value, 'x = 4');
  assert.equal(describeToolWork('intervalNumberLine', { intervals: [{ min: null, max: -3, minClosed: false, maxClosed: true }] })[0].value, '(-∞, -3]');
  assert.deepEqual(rawToolWorkOf({ rawJson: '{"points":[[0,1],[1,3]]}' }), { points: [[0, 1], [1, 3]] });
  assert.equal(toolWorkLabel('graphing2'), 'Graphing');
  const review = read('src/components/assessment/SecureExamReview.jsx');
  assert.match(region(review, 'const responseRows = (item, followThrough = null) => {', 'export default function', 'review rows'), /describeToolWork\(toolId, rawToolWorkOf\(item\?\.responsePayload\)\)/);
});
