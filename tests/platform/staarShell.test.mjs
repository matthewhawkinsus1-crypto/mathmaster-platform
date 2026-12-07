/*
 * THE STAAR TEST SCREEN (src/components/staar/StaarShell.jsx) AND HOW THE
 * STUDENT WORKSPACE HANDS IT A SECTION (STAAR mode, run B).
 *
 * What these protect:
 *   - the screen draws the spec's top bar, toolbar (in the test's order) and
 *     question header around the student's ORDINARY question stage, which it
 *     is handed unchanged (so feedback, hints and tries stay the section's);
 *   - only a section in STAAR mode is handed to it; every other section, and
 *     every assignment without the option, is drawn exactly as before;
 *   - the screen is its own lazy chunk, never on a first load;
 *   - on the STAAR screen the question's work bar does not draw a second
 *     calculator, scratchpad or reference sheet, and tells the toolbar what
 *     its own can do;
 *   - the measured look: TestShell font stack at 17px / 1.4, the #216E8B badge,
 *     34px green-glyph circles with 9px labels, the 400px graph with a blue
 *     border, magenta axes and #1E6264 points.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { staarPresentationProps } from '../../src/platform/staar/staarHostContext.js';

const VITE_CACHE = join(tmpdir(), 'mathmaster-vite-ssr');
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const ENTRIES = [
  { index: 10, status: 'correct' },
  { index: 11, status: 'notStarted' },
  { index: 12, status: 'tryAgain' },
];

test('the screen draws the test\'s chrome around the question it is handed', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', cacheDir: VITE_CACHE });
  try {
    const { default: StaarShell } = await server.ssrLoadModule('/src/components/staar/StaarShell.jsx');
    const markup = renderToStaticMarkup(React.createElement(StaarShell, {
      title: 'DOL #5 Review', sectionLabel: 'Practice', studentName: 'Ana Lopez', entries: ENTRIES, currentIndex: 11,
      onGoTo: () => {}, onPause: () => {}, questionType: 'graphing2', storageKey: 'test',
    }, React.createElement('main', { 'data-the-question': '' }, 'THE ORDINARY QUESTION STAGE')));
    // The question stage is inside, unchanged.
    assert.match(markup, /<div class="staar-question" data-staar-question-type="graphing2"><main data-the-question="">THE ORDINARY QUESTION STAGE<\/main><\/div>/);
    // Top bar: Items, progress (1 of 3 answered … 2 of 3: correct and tryAgain), names, Help, Pause.
    assert.match(markup, /class="staar-items-button"[^>]*>Items /);
    assert.match(markup, /role="progressbar"[^>]*aria-valuenow="67"/);
    assert.match(markup, /<span class="staar-test-name">DOL #5 Review<\/span><span class="staar-student-name">Ana Lopez<\/span><span class="staar-section-name">Practice<\/span>/);
    assert.match(markup, /class="staar-help-button" aria-label="Help">\?<\/button>/);
    assert.match(markup, /class="staar-pause-button"/);
    // Toolbar: Back, Next, Save, then the tools in the test's order.
    assert.deepEqual([...markup.matchAll(/data-staar-tool="([^"]+)"/g)].map((match) => match[1]), [
      'back', 'next', 'save', 'references', 'calculator', 'notepad', 'graphDraw', 'lineReader', 'zoomOut', 'zoomIn', 'settings',
    ]);
    assert.deepEqual([...markup.matchAll(/<span class="staar-tool-label">([^<]+)<\/span>/g)].map((match) => match[1]), [
      'Back', 'Next', 'Save', 'References', 'Calculator', 'Notepad', 'Graph/Draw', 'Line Reader', 'Zoom Out', 'Zoom In', 'System Settings',
    ]);
    // Zoom Out is faded at 1X; the calculator until the question says it has one.
    assert.match(markup, /data-staar-tool="zoomOut"[^>]*disabled=""/);
    assert.match(markup, /data-staar-tool="calculator"[^>]*disabled=""/);
    assert.doesNotMatch(markup, /data-staar-tool="back"[^>]*disabled=""/, 'question 2 has a question before it');
    // Question header: number badge, the student's name, the question menu.
    assert.match(markup, /<span class="staar-badge"><span style="[^"]*">Question <\/span>2<\/span>/, 'the number, read as "Question 2"');
    assert.match(markup, /<span class="staar-name-tab">Ana Lopez<\/span>/);
    assert.match(markup, /aria-label="Question menu"/);
    // The font and size the test uses, on the screen itself.
    const css = read('src/components/staar/StaarShell.css');
    assert.match(css, /\.staar-shell \{[^}]*font-family: Verdana, Arial, Helvetica, sans-serif;[^}]*font-size: calc\(17 \* var\(--mm-px\)\);[^}]*line-height: 1\.4;/);
  } finally {
    await server.close();
  }
});

test('Back is faded on the first question', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', cacheDir: VITE_CACHE });
  try {
    const { default: StaarShell } = await server.ssrLoadModule('/src/components/staar/StaarShell.jsx');
    const markup = renderToStaticMarkup(React.createElement(StaarShell, { entries: ENTRIES, currentIndex: 10, onGoTo: () => {}, onPause: () => {} }, null));
    assert.match(markup, /data-staar-tool="back"[^>]*disabled=""/);
    assert.match(markup, /<span class="staar-badge"><span style="[^"]*">Question <\/span>1<\/span>/);
  } finally {
    await server.close();
  }
});

test('the measured look: badge, toolbar circles, top bar controls, the STAAR graph', () => {
  const css = read('src/components/staar/StaarShell.css');
  // Every rule written for exactly this selector, together.
  const rule = (selector) => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const bodies = [...css.matchAll(new RegExp(`\\n${escaped} \\{([^}]*)\\}`, 'g'))].map((match) => match[1]);
    assert.ok(bodies.length, `${selector} is styled`);
    return bodies.join('\n');
  };

  assert.match(css, /--staar-teal: #216e8b;/);
  // The Items button's #EBEBEB, through a variable that has a dark-theme value (audit-theme-colors).
  assert.match(css, /--staar-control: #ebebeb;/);
  assert.match(rule('.staar-badge'), /min-width: 35px;[^]*height: 45px;[^]*background: var\(--staar-teal\);[^]*font-size: calc\(20\.4 \* var\(--mm-px\)\);[^]*font-weight: bold;/);
  assert.match(rule('.staar-qheader'), /position: sticky;[^]*border-bottom: 1px solid var\(--staar-teal\);/);
  assert.match(rule('.staar-tool-ring'), /width: 34px;[^]*height: 34px;[^]*border: 1\.8px solid var\(--staar-ring\);[^]*color: var\(--staar-green\);/);
  assert.match(css, /--staar-green: #00a651;/);
  assert.match(rule('.staar-tool-label'), /font-size: calc\(9 \* var\(--mm-px\)\);/);
  assert.match(rule('.staar-items-button'), /width: 46px;[^]*height: 20px;[^]*border: 1px solid #666;[^]*border-radius: 5px;[^]*background: var\(--staar-control\);[^]*font-size: calc\(11 \* var\(--mm-px\)\);/);
  assert.match(rule('.staar-progress-track'), /width: 165px;[^]*height: 18px;/);
  assert.match(css, /--staar-progress: #1b5391;/);
  assert.match(rule('.staar-pause-button'), /background: #ffe0ba;[^]*border: 1px solid #f7941d;/);
  assert.match(rule('.staar-qmenu-button'), /width: 40px;[^]*height: 40px;[^]*border: 1px solid var\(--staar-teal\);[^]*border-radius: 50%;/);
  // The STAAR graph, for graphing2 and systemsWorkspace only.
  assert.match(css, /\.staar-question\[data-staar-question-type='graphing2'\],\n\.staar-question\[data-staar-question-type='systemsWorkspace'\] \{\n  --mm-graph-grid: #cccccc;\n  --mm-graph-grid-minor: #eeeeee;\n  --mm-graph-axis: #e41674;\n\}/);
  assert.match(css, /svg\[data-mm-plane\] \{\n  max-width: 400px !important;\n  height: auto !important;\n  border: 2px solid #0000ff !important;/);
  assert.match(css, /\[data-mm-plane-part='held'\] \{\n  fill: #1e6264;\n[^}]*stroke-width: 48px;/);
  assert.match(css, /\[data-mm-plane-part='line'\]\[stroke='#1a73e8'\] \{\n  stroke: #1e6264;\n  stroke-width: 4px;/);
  // Nothing above reaches a plane outside the STAAR screen.
  css.split('\n').filter((line) => /data-mm-plane/.test(line)).forEach((line) => assert.match(line, /^\.staar-question\[data-staar-question-type=|^\s*$/, line));
});

test('the workspace hands only a STAAR section to the screen, its question stage unchanged', () => {
  const view = executableSource(read('src/app/student/assignmentWorkspaceView.jsx'));
  // Which section: its own presentation, else the assignment's.
  assert.match(view, /const staarSectionShown = Boolean\(currentNavigationSection\) && isStaarPresentation\(assignment, \{\s*sectionId: projectedEntries\.find\(\(entry\) => entry\.storageIndex === currentQuestionIndex\)\?\.logicalSectionId,\s*role: currentNavigationSection\?\.role,\s*\}\);/);
  // Not STAAR: the stage itself, exactly as before.
  assert.match(view, /const placeQuestionStage = \(stage\) => \(!staarSectionShown \? stage : \(/);
  const place = region(view, 'const placeQuestionStage = (stage) => (', '    ));', 'the STAAR wrapper');
  assert.match(place, /<Suspense fallback=/, 'its own boundary while its chunk loads');
  assert.match(place, /<StaarSection host=\{\{[^]*\}\}\s*>\s*\{stage\}\s*<\/StaarSection>/);
  assert.match(place, /statusOf: navigatorQuestionFor,/, 'answered is what the navigator says');
  assert.match(place, /goTo: changeQuestion, leave: leaveAssignment,/);
  assert.match(place, /nextTarget: nextAvailableSectionTarget,/);
  assert.match(place, /save: \(\) => flushAssignmentActivity\(activeAssignmentId\),/);
  assert.match(place, /persistence: studentPersistenceStatus,/);
  // The stage, with the QuestionEngine in it, is what is wrapped.
  const stage = region(view, '{placeQuestionStage(', '\n          )}\n        </div>', 'the wrapped stage');
  assert.match(stage, /^\{placeQuestionStage\(\n\s*<main ref=\{assignmentQuestionStageRef\} className="mathmaster-question-stage"/);
  assert.match(stage, /<QuestionEngine\n/);
  assert.ok(stage.trimEnd().endsWith('</main>'), 'and ends with the stage');
  // The adapter: Submit Test finishes the section as the ordinary hand-off does, and a preview saves nothing.
  const section = executableSource(read('src/components/staar/StaarSection.jsx'));
  const finish = region(section, 'const finish = () => {', '  };', 'Submit Test');
  assert.match(finish, /if \(nextTarget\) goTo\(nextTarget\.index\);\s*else if \(preview\) leave\(\);\s*else openResults\(\);/);
  // Each item is the entry's index, its navigator status and whether it can be
  // opened (and, from the record, whether it was answered: staarScreenReviewFixes).
  const items = region(section, 'entries={section.entries.map((entry) => ({', '}))}', 'the items');
  assert.match(items, /index: entry\.index,/);
  assert.match(items, /status: statusOf\(entry\)\.status,/);
  assert.match(items, /available: availableOf\(entry\),/);
  assert.match(section, /onSave=\{preview \? null : save\}/);
  assert.match(section, /persistenceStatus=\{preview \? 'idle' : persistence\}/);
  assert.match(section, /<StaarShell[^]*>\s*\{children\}\s*<\/StaarShell>/);
});

test('the screen is its own lazy chunk; nothing of it is on a first load', () => {
  const lazy = read('src/app/lazyScreens.js');
  assert.match(lazy, /export const StaarSection = lazy\(\(\) => import\('\.\.\/components\/staar\/StaarSection\.jsx'\)\);/);
  const view = read('src/app/student/assignmentWorkspaceView.jsx');
  assert.doesNotMatch(view, /^import [^\n]*(StaarShell|StaarSection\.jsx|staarTestModel|staarSessionKey)[^\n]*$/m);
  assert.match(view, /^import \{ QuestionEngine, StaarSection, TeacherQuestionReviewPanel, WarmupChallengeGate \} from '\.\.\/lazyScreens\.js';$/m);
  assert.match(view, /^import \{ isStaarPresentation \} from '\.\.\/\.\.\/platform\/staar\/staarPresentation\.js';$/m);
  // What the workspace does import is one tiny rule module, importing nothing.
  assert.doesNotMatch(read('src/platform/staar/staarPresentation.js'), /^import /m);
  // The authoring words are not on the student's load: the schema does not import them.
  assert.doesNotMatch(read('src/platform/contract/assignmentSchemaV5.js'), /staarPresentationRules/);
  // The engine reads the screen's context from a module with no weight of its own.
  assert.doesNotMatch(executableSource(read('src/platform/staar/staarHostContext.js')), /staarTestModel|StaarShell/);
});

test('on the STAAR screen the work bar draws no second calculator, scratchpad or sheet, and the toolbar is told', () => {
  const engine = executableSource(read('src/QuestionEngine.jsx'));
  assert.match(engine, /const hostToolbar = presentation === 'staar';/);
  const bar = region(engine, 'const questionWorkBar = (', '    </>\n  );', 'the work bar');
  assert.match(bar, /\{!hostToolbar && <button className="mm-button-neutral mathmaster-work-bar-tool" type="button" onClick=\{openScratchpad\}/);
  assert.match(bar, /\{!calculatorInToolbar && !hostToolbar && <button/);
  assert.match(bar, /\{referenceSheet && !hostToolbar \? \(/);
  // Its hint, undo and read-aloud stay: the section's own help is untouched.
  assert.match(bar, /\{helpControlAvailable && \(/);
  // The calculator itself is still the question's (its policy, key points and lines), floated by the screen.
  assert.match(engine, /gridBackground=\{supportPresentation\.graphPaper === true \|\| hostToolbar\}/);
  assert.match(read('src/components/staar/StaarShell.css'), /\.staar-question \.mathmaster-question-engine \{ padding-right: 0 !important; padding-left: 0 !important; \}/, 'floating, it makes no room');
  const report = region(engine, 'const hostCalculatorAvailable = Boolean(calculatorPolicy?.available);', 'const questionWorkBar = (', 'the report to the toolbar');
  assert.match(report, /calculator: \{ available: hostCalculatorAvailable, open: calculatorOpen/);
  // Phase 7: the screen's "Choose a calculator" step. The question says whether it has two to offer (the
  // graphing calculator is its policy's), and opens the one chosen; the policy is not the screen's to change.
  assert.match(report, /choice: calculatorShowsGraphing \},/);
  assert.match(report, /openCalculator: \(kind\) => hostToolHandlersRef\.current\?\.openCalculator\(kind\)/);
  const open = region(engine, 'const openCalculatorOfKind = (kind) => {', '\n  };', 'openCalculatorOfKind');
  assert.match(open, /if \(!calculatorPolicy\?\.available\) return;/, 'nothing opens where the policy offers no calculator');
  const shellSource = read('src/components/staar/StaarShell.jsx');
  const tool = region(shellSource, "id: 'calculator',", "{ id: 'notepad'", 'the Calculator tool');
  assert.match(tool, /else if \(!calculator\?\.open && calculator\?\.choice\) setPanel\('calculatorChooser'\);\s*else hostTools\?\.toggleCalculator\(\);/);
  const chooser = region(shellSource, 'function CalculatorChooser(', '\n}\n', 'the chooser');
  assert.match(chooser, /<h2 id=\{titleId\}>Choose a Calculator<\/h2>/);
  assert.match(chooser, /data-staar-calculator-choice="graphing" onClick=\{\(\) => onChoose\('graphing'\)\}>Graphing Calculator</);
  assert.match(chooser, /data-staar-calculator-choice="keypad" onClick=\{\(\) => onChoose\('keypad'\)\}>Keypad Calculator</);
  // Answered or closed, focus goes back to the toolbar button first: never left on nothing, and the calculator that
  // opens next returns focus there when it closes.
  const mounted = region(shellSource, '<CalculatorChooser\n', '/>', 'the mounted chooser');
  assert.match(mounted, /onClose=\{\(\) => \{ focusCalculatorButton\(\); setPanel\(null\); \}\}/);
  assert.match(mounted, /onChoose=\{\(kind\) => \{ focusCalculatorButton\(\); setPanel\(null\); hostTools\?\.openCalculator\?\.\(kind\); \}\}/);
  const focusBack = region(shellSource, 'const focusCalculatorButton = () => {', '\n  };', 'focusCalculatorButton');
  assert.match(focusBack, /\.staar-tool\[data-staar-tool="calculator"\]:not\(\[disabled\]\)/);
  assert.match(focusBack, /\[data-staar-tool="toolsMenu"\]/);
  assert.doesNotMatch(executableSource(shellSource), /desmos|TI Graphing/i, 'our own names, no one else\'s');
  // A fixed colour scheme reaches the calculator, which is drawn outside the screen's own element: its two
  // colours go on the body while the scheme is on, and come off with it.
  const scheme = region(shellSource, "if (!shell || !settings.colorScheme || settings.colorScheme === 'default') return undefined;", '}, [settings.colorScheme]);', 'the scheme on the body');
  assert.match(scheme, /body\.setAttribute\('data-staar-scheme', settings\.colorScheme\);/);
  assert.match(scheme, /body\.removeAttribute\('data-staar-scheme'\);\s*body\.style\.removeProperty\('--staar-bg'\);\s*body\.style\.removeProperty\('--staar-fg'\);/);
  assert.match(read('src/components/staar/StaarShell.css'), /body\[data-staar-scheme\]:not\(\[data-staar-scheme='default'\]\) \[data-graphing-calculator\] \{\s*--mm-surface: var\(--staar-bg\);/);
  assert.match(report, /toggleCalculator: \(\) => hostToolHandlersRef\.current\?\.toggleCalculator\(\)/);
  assert.match(report, /openScratchpad: \(\) => hostToolHandlersRef\.current\?\.openScratchpad\(\)/);
  assert.match(report, /useEffect\(\(\) => \(\) => onHostTools\?\.\(null\), \[onHostTools\]\);/);
  // Inside the screen the context says so; nowhere else does anything change.
  const wrapper = region(engine, 'export default function QuestionEngine(props) {', '</QuestionResolutionBoundary>', 'the outer wrapper');
  assert.match(wrapper, /const staarHost = useContext\(StaarHostContext\);/);
  assert.match(wrapper, /<QuestionEngineBody key=\{resolutionAttempt\} \{\.\.\.props\} explicitActivityRole=\{activityRole \?\? null\} onResolutionRetry=\{retry\} \{\.\.\.staarPresentationProps\(staarHost, props\)\} \/>/);
  // What the question is told: STAAR, the host's tool report, its Next and
  // (review of 2026-12-05) where to say whether its answer is checked.
  // Asserted by calling it, not by its text: the record gains fields.
  const host = { onHostTools: () => 'tools', onNext: () => 'next', onDraftState: () => 'draft' };
  const told = staarPresentationProps(host, { onNextQuestion: () => 'own next' });
  assert.equal(told.presentation, 'staar');
  assert.equal(told.onHostTools, host.onHostTools);
  assert.equal(told.onNextQuestion, host.onNext, 'the question\'s Next goes the toolbar\'s way');
  assert.equal(told.onDraftState, host.onDraftState);
  assert.equal(staarPresentationProps(null, {}), null, 'nothing changes off the STAAR screen');
  // The screen provides it around the stage.
  const shell = read('src/components/staar/StaarShell.jsx');
  assert.match(shell, /<StaarHostContext\.Provider value=\{hostContext\}>\{children\}<\/StaarHostContext\.Provider>/);
});
