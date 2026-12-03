import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ASSIGNMENT_NAV_HEIGHT_VAR, STICKY_TASK_HEIGHT_VAR, stickyHeightRef } from '../../src/platform/layout/stickyHeightRef.js';
import { region } from './helpers/sourceContract.mjs';
import { appFactorySource, appHookSource, appSurfaceSource } from './helpers/appScreens.mjs';
import { workViewCapabilityWord } from '../../src/platform/student/studentWords.js';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

// Live QA, 1536×900, systems substitution: the two given equations took a
// 300px column with ~750px of blank space beneath them, while the Step Algebra
// balance board got 165px per side and cancellation terms were clipped.
test('an active systems solver gets the full width; the givens become a strip above it', () => {
  const css = read('src/tools/systemsWorkspace/AlgebraicSystemMode.css');
  const rule = (selector) => {
    const start = css.indexOf(`${selector} {`);
    assert.ok(start >= 0, selector);
    return css.slice(start, css.indexOf('}', start));
  };
  assert.match(rule('.mathmaster-algebraic-system-layout.has-active-solver'), /grid-template-columns:\s*minmax\(0, 1fr\);/);
  assert.match(rule('.mathmaster-work-view-host[data-open="true"] .mathmaster-algebraic-system-layout.has-active-solver'), /grid-template-columns:\s*minmax\(0, 1fr\);/);
  assert.match(rule('.mathmaster-algebraic-system-layout.has-active-solver .mathmaster-algebraic-system-givens > .mathmaster-tool-panel'), /display:\s*flex;/);
  assert.doesNotMatch(css, /algebraic-system-layout\.has-active-solver \{\s*grid-template-columns:\s*minmax\(2\d0px/, 'no fixed side column while solving');
});

// Q-24 (student pass 3): the 3×3 substitution kept a 220–280px column of the
// originals while Step Algebra was open — at 1366×768 the solver had 722px and
// each equation side ~250px. The 2×2 fix above, applied to the 3×3 layout.
test('an active 3×3 substitution solver gets the full width; the originals become a strip above it', () => {
  const css = read('src/tools/systemsWorkspace/AlgebraicSystemMode.css');
  const rule = (selector) => {
    const start = css.indexOf(`\n${selector} {`);
    assert.ok(start >= 0, selector);
    return css.slice(start, css.indexOf('}', start));
  };
  assert.match(rule('.mathmaster-reduction-layout.has-active-solver'), /grid-template-columns:\s*minmax\(0, 1fr\);/, 'one column while solving');
  const strip = rule('.mathmaster-reduction-layout.has-active-solver .mathmaster-reduction-reference');
  assert.match(strip, /position:\s*static;/, 'the strip scrolls with the work instead of sticking over it');
  // In em, so a track grows with the text; whether each equation shows whole
  // is measured in a browser (algebraicSystems3x3.mjs, strip-fit-*).
  assert.match(strip, /grid-template-columns:\s*repeat\(auto-fit, minmax\(min\(100%, \d+(\.\d+)?em\), 1fr\)\);/, 'the equations sit side by side in text-sized tracks');
  // The class is set exactly while the embedded solver is open.
  const source = read('src/tools/systemsWorkspace/SubstitutionReductionMode.jsx');
  assert.match(source, /className=\{`mathmaster-reduction-layout\$\{embeddedSolverActive \? ' has-active-solver' : ''\}`\}/);
});

// Live QA, 1536×900: the navigator (top: 8px) sat 30px under the identity bar,
// hiding the section tabs; the task card's Hide button sat under the navigator
// (fixed top: 118px); the TEKS/CCMR chips rode in the sticky area over the
// tool's own buttons.
test('the sticky stack is offset by measured heights, not guesses', () => {
  const css = read('src/App.css');
  const nav = css.slice(css.indexOf('.mathmaster-assignment-unified-nav {'), css.indexOf('}', css.indexOf('.mathmaster-assignment-unified-nav {')));
  assert.match(nav, /top: calc\(var\(--mm-student-identity-stack-offset, 0px\) \+ 6px\);/);
  assert.match(css, /--mm-sticky-task-top: calc\(var\(--mm-student-identity-stack-offset, 0px\) \+ 6px \+ var\(--mm-assignment-nav-height, 112px\) \+ 4px\);/);
  assert.equal(ASSIGNMENT_NAV_HEIGHT_VAR, '--mm-assignment-nav-height');

  // App.jsx is never imported by a test, so assert the import next to the call.
  // Since the App split (slice 7) createAssignmentWorkspaceView draws the
  // navigator, so the import and the call are both in its module.
  const workspace = appFactorySource('createAssignmentWorkspaceView');
  assert.match(workspace, /import \{ ASSIGNMENT_NAV_HEIGHT_VAR, stickyHeightRef \} from '\.\.\/\.\.\/platform\/layout\/stickyHeightRef\.js';/);
  assert.match(workspace, /<nav ref=\{stickyHeightRef\(ASSIGNMENT_NAV_HEIGHT_VAR\)\} className=\{`mathmaster-assignment-unified-nav/);
});

test('the navigator height ref is stable across renders and publishes the height', async () => {
  assert.equal(stickyHeightRef('--x-test'), stickyHeightRef('--x-test'), 'same function every render');
  const values = new Map();
  const set = [];
  const removed = [];
  const style = {
    getPropertyValue: (k) => values.get(k) || '',
    setProperty: (k, v) => { values.set(k, v); set.push([k, v]); },
    removeProperty: (k) => { values.delete(k); removed.push(k); },
  };
  globalThis.document = { documentElement: { style } };
  // Written with the commit's other measured writes, in a microtask before the
  // next frame (layoutWrites.js; measuredWritesAfterReads.test.mjs has the rest).
  const commitWritten = () => new Promise((resolve) => queueMicrotask(resolve));
  try {
    const ref = stickyHeightRef('--x-publish');
    ref({ offsetHeight: 143 });
    await commitWritten();
    assert.deepEqual(set.at(-1), ['--x-publish', '143px']);
    ref(null);
    await commitWritten();
    assert.deepEqual(removed, ['--x-publish']);
  } finally {
    delete globalThis.document;
  }
});

test('reference chips scroll with the page; the Hide task control sits on the card', () => {
  const container = read('src/components/student/MobileViewportContainer.jsx');
  const anchorStart = container.lastIndexOf('<div', container.indexOf('className={`mathmaster-desktop-question-anchor'));
  // The anchor ends where the rows under the task begin (their own comment
  // says why they are not in it).
  const anchorEnd = container.indexOf('Standards and CCMR links are reference, not the task');
  assert.ok(anchorStart > 0 && anchorEnd > anchorStart);
  assert.doesNotMatch(container.slice(anchorStart, anchorEnd), /taskMeta/, 'chips are not inside the sticky anchor');
  // They are drawn after it, in the row they share with the Support tools (PH03),
  // where the page scrolls them.
  const extras = container.indexOf('<div className="mathmaster-desktop-task-extras">');
  assert.ok(extras > anchorEnd, 'after the anchor');
  assert.match(container.slice(extras, extras + 700), /<div className="mathmaster-question-task-meta mathmaster-desktop-task-meta">\{taskMeta\}<\/div>/);
  const css = read('src/App.css');
  assert.match(css, /\.mathmaster-desktop-question-anchor:not\(\.is-collapsed\) \.mathmaster-desktop-task-toggle-row \{\s*position: absolute;/);
  assert.match(css, /\.mathmaster-desktop-question-anchor:not\(\.is-collapsed\) > \.mathmaster-question-prompt \{\s*padding-right: 104px !important;/);
  assert.match(read('src/index.css'), /\.mathmaster-desktop-question-anchor,\s*\.mathmaster-desktop-task-meta \{\s*display: none;/);
});

// Live QA, Work View at 1536×900: the surface opened at its top and the balance
// board the student was working on started ~620px down, half below the fold.
test('Work View opens on the region the tool marks as the student\'s current work', async () => {
  const shell = read('src/components/common/EnlargeableFigure.jsx');
  const effect = shell.slice(shell.indexOf('OPEN ON THE STUDENT\'S CURRENT WORK'), shell.indexOf('// Focus goes back where it came from'));
  assert.match(effect, /if \(!enlarged \|\| typeof window === 'undefined'\) return undefined;/);
  // The geometry moved to workViewReveal.js (it now scrolls whichever element
  // actually scrolls; see workViewReveal.test.mjs for the staged phone case).
  assert.match(effect, /revealWorkViewTarget\(hostRef\.current\?\.querySelector\?\.\('\.mathmaster-work-view-surface'\)\)/);
  const { workViewRevealDelta } = await import('../../src/platform/workView/workViewReveal.js');
  const scrollerBox = { top: 0, bottom: 900 };
  assert.equal(workViewRevealDelta({ targetBox: { top: 100, bottom: 500 }, scrollerBox, align: 'start' }), 0, 'an already visible region is not moved');
  assert.equal(workViewRevealDelta({ targetBox: { top: 620, bottom: 1100 }, scrollerBox, align: 'start' }), 612, 'live work lands 8px under the top');
  assert.match(shell, /<div\s+ref=\{hostRef\}\s+className=\{`mathmaster-work-view-host/);

  const systems = read('src/tools/systemsWorkspace/AlgebraicSystemMode.jsx');
  assert.match(systems, /className="mathmaster-systems-embedded-step-algebra" data-work-view-focus="true"/);
});

// Live QA round 2, 1536×900: opening Work View pinned the tool to the viewport,
// the document shrank by the tool's height and the browser clamped scrollY
// 294 → 0. After a correct answer closed Work View the student sat at the top
// of the assignment header, with the feedback and Next Question ~1600px below.
test('Work View holds the tool’s place and restores the scroll position on close', async () => {
  const { captureWorkViewScrollHold, restoreWorkViewScrollHold } = await import('../../src/platform/workView/workViewScrollHold.js');
  const calls = [];
  const win = { scrollX: 0, scrollY: 294, scrollTo: (options) => { calls.push(options); win.scrollY = options.top; } };
  const hold = captureWorkViewScrollHold({ getBoundingClientRect: () => ({ height: 1180.4 }) }, win);
  assert.deepEqual(hold, { scrollX: 0, scrollY: 294, height: 1180 });

  win.scrollY = 0; // clamped while the page was locked
  assert.equal(restoreWorkViewScrollHold(hold, win), true);
  assert.equal(win.scrollY, 294);
  assert.equal(restoreWorkViewScrollHold(hold, win), false, 'no scroll when already in place');
  assert.equal(calls.length, 1);

  const source = read('src/components/common/EnlargeableFigure.jsx');
  const open = source.slice(source.indexOf('const openWorkView = () => {'), source.indexOf('// Focus goes back where it came from'));
  assert.match(open, /const hold = captureWorkViewScrollHold\(hostRef\.current\?\.querySelector\?\.\('\.mathmaster-work-view-surface'\)\);\s*scrollHoldRef\.current = hold;\s*setPlaceholderHeight\(hold\?\.height \|\| 0\);\s*setEnlarged\(true\);/, 'captured before the tool leaves the flow');
  assert.match(source, /onClick=\{openWorkView\}/);
  const restore = source.slice(source.indexOf('useLayoutEffect(() => {'), source.indexOf('const openWorkView'));
  assert.match(restore, /restoreWorkViewScrollHold\(hold\);\s*const frame = window\.requestAnimationFrame\(\(\) => restoreWorkViewScrollHold\(hold\)\);/, 'restored before paint and again after scroll anchoring');
  assert.match(source, /\{enlarged && placeholderHeight \? \(\s*<div className="mathmaster-work-view-placeholder" aria-hidden="true" style=\{\{ height: placeholderHeight \}\} \/>/);
  // The panel opens on Close through the shared modal dialog, which focuses
  // its initial target with preventScroll.
  assert.match(source, /useModalDialog\(hostRef, \{[^}]*initialFocusRef: closeRef[^}]*\}\)/);
  const dialog = read('src/ui/Dialog.jsx');
  assert.match(region(dialog, 'const focusInitial = (opening) => {', 'focusInitial(true);', 'initial focus'), /target\?\.focus\?\.\(\{ preventScroll: true \}\);/, 'focusing the panel must not scroll the page behind it');
});

// Live QA round 2, Connect the Line in Work View: the header showed "Your task:
// …" and the instruction banner under it repeated the same prompt; the rail
// chips read "numeric Controls" and "table Data" (then "Numeric controls" and
// "Table data": the key split into words, VH-32).
test('registered-tool Work View shows the task once and names what it carries in the student\'s words', () => {
  const source = read('src/tools/shared/RegisteredToolWorkView.jsx');
  const describe = source.slice(source.indexOf('const capabilityDescriptor'), source.indexOf('// Final-registry safety net'));
  assert.match(describe, /if \(key === 'instruction'\) return descriptor\(key\);/);
  assert.doesNotMatch(describe, /'instruction'\) return \{[^}]*content: taskText/);

  // The caption's words come from the student word list, not from splitting
  // the capability key.
  assert.match(source, /const descriptor = \(key\) => \(\{\s*label: workViewCapabilityWord\(key\),/);
  assert.equal(workViewCapabilityWord('numericControls'), 'Number boxes');
  assert.equal(workViewCapabilityWord('equationInput'), 'Equation boxes');
  assert.equal(workViewCapabilityWord('tableData'), 'Tables');
  assert.equal(workViewCapabilityWord('pointEditing'), 'Things you can move or change');
});

// Live QA round 2, 1536×900 Work View: twelve line cards in a 540px column with
// "Check groups" below the fold while reference text took the other half.
test('line card sets take the full width; graph cards are never squeezed below a readable width', () => {
  const source = read('src/tools/representationMatch/RepresentationMatch.jsx');
  assert.match(source, /const cardSetLayout = mode === 'linearConnections';\s*const Layout = cardSetLayout \? CardSetStack : ToolGrid;/);
  assert.match(source, /<Layout min=\{330\}>[\s\S]*<Panel title="Representation reasoning" collapsible defaultOpen=\{false\}>[\s\S]*<\/Layout>/);
  assert.match(source, /const CardSetStack = [\s\S]{0,120}gridTemplateColumns: 'minmax\(0, 1fr\)'/);
  const css = read('src/tools/representationMatch/RepresentationMatch.css');
  // Graphs sit in their own band whose columns are at least 260px (a 160px
  // graph overlapped its axis labels) — or the full width on a phone.
  assert.match(source, /\{ id: 'graphs', kinds: \['graph'\] \}/);
  assert.match(css, /\.mathmaster-line-card-grid-graphs \{\s*grid-template-columns: repeat\(auto-fill, minmax\(min\(100%, 260px\), 1fr\)\);/);
  assert.match(source, /import '\.\/RepresentationMatch\.css';/);
  // Short cards keep their height beside a taller one, and the graph's
  // proportions leave its axis labels apart.
  assert.match(css, /\.mathmaster-line-card-grid \{\s*display: grid;\s*gap: 10px;\s*align-items: start;/);
  assert.match(source, /<CoordinatePlane enlargeable=\{false\} width=\{320\} height=\{240\}/);
});

// Live QA round 2, 1536×900: Start landed on a Warm-Up closed for the period.
// Every control was disabled under "3 of 3 tries left"; the reason was ~1470px
// below the landing position, past the tool.
test('a locked question says why in the attempt strip, not only below the tool', () => {
  const source = read('src/QuestionEngine.jsx');
  const strip = source.slice(source.indexOf('className="mathmaster-question-attempt-strip"'), source.indexOf('{dolMode && <div'));
  const lockedAt = strip.search(/: assignmentLocked\s*\?\s*\(assignmentLockedMessage \|\|/);
  const triesAt = strip.indexOf(': triesLeftText({');
  assert.ok(lockedAt > 0, 'the strip shows the lock message');
  assert.ok(triesAt > lockedAt, 'the lock message wins over the tries count');
});

// Live QA round 2: the substitution token "Solved value 20/9" and the step chip
// "x = 20/9" showed scrollbar arrows under a clipped fraction.
test('inline math never becomes a scroll container', () => {
  const source = read('src/MathDisplay.jsx');
  const style = source.slice(source.indexOf('style={{', source.indexOf('<Element')), source.indexOf('...style,', source.indexOf('<Element')));
  assert.match(style, /overflowX: inline \? 'visible' : 'auto',/);
  assert.match(style, /overflowY: inline \? 'visible' : 'hidden',/);
  // Block math keeps its vertical clip, so a stacked fraction gets room inside it.
  assert.match(style, /\.\.\.\(!inline && cleanValue\.includes\('\\\\frac'\) \? \{ paddingTop: '0\.1em', paddingBottom: '0\.4em' \} : null\),/);
});

// Live QA round 2: finishing a simplification left the page clamped at its
// bottom with the equation under the sticky task card.
test('a committed step reveals the equation when it is under the sticky chrome', async () => {
  const { workspaceNeedsReveal } = await import('../../src/platform/layout/workspaceReveal.js');
  assert.equal(workspaceNeedsReveal({ top: 120, bottom: 170 }, 900), true, 'under the task card');
  assert.equal(workspaceNeedsReveal({ top: 850, bottom: 900 }, 900), true, 'under the action bar');
  assert.equal(workspaceNeedsReveal({ top: 430, bottom: 480 }, 900), false);
  const core = read('src/StepByStepAlgebraCore.jsx');
  assert.match(core, /import \{ workspaceNeedsReveal \} from '\.\/platform\/layout\/workspaceReveal\.js';/);
  const commit = core.slice(core.indexOf('setBalancePulse(true);'), core.indexOf("'Balanced step complete. Continue from the equation shown.'"));
  assert.match(commit, /if \(equals && workspaceNeedsReveal\(equals\.getBoundingClientRect\(\), window\.innerHeight\)\) \{\s*equals\.scrollIntoView\?\.\(\{ block: 'center'/);
});

// Live QA round 2, 1536×900: the back-substitution solver opened with its
// equation behind the action bar; only the reduce solver revealed itself.
test('every embedded systems solver reveals itself when it opens', () => {
  const source = read('src/tools/systemsWorkspace/AlgebraicSystemMode.jsx');
  const solvers = source.split('<EmbeddedStepAlgebra').slice(1).map((chunk) => chunk.slice(0, chunk.indexOf('/>')));
  // Isolate, reduce, back-substitute, and a separated row's solve (TL43).
  assert.equal(solvers.length, 4);
  solvers.forEach((solver) => assert.match(solver, /\n\s*autoReveal\n/, solver.slice(0, 80)));
});

test('opening a question lands on its live work when a tool marks one', () => {
  const app = read('src/App.jsx');
  // Since the App split, app/student/useQuestionReveal.js owns the reveal
  // effect: App hands it the open question and the stage it scrolls to.
  assert.match(app, /^\s*useQuestionReveal\(\{ activeView, activeAssignmentId, currentQuestionIndex, assignmentQuestionStageRef \}\);$/m);
  const reveal = appHookSource('useQuestionReveal');
  const effect = region(reveal, "const liveWork = stage?.querySelectorAll?.('[data-work-view-focus=\"true\"]');", '}, [activeView, activeAssignmentId, currentQuestionIndex]);', 'the question reveal effect');
  assert.match(effect, /if \(target\) target\.scrollIntoView\?\.\(\{ behavior, block: 'start' \}\);\s*else stage\?\.scrollIntoView\?\.\(\{ behavior, block: 'start' \}\);/);
  // Re-aims while the next question renders (the page is briefly short and the
  // scroll clamps), and stops as soon as the student scrolls, types or touches.
  assert.match(effect, /new ResizeObserver\(\(\) => \{ if \(!settled\) reveal\('auto'\); \}\)/);
  assert.match(effect, /const settleEvents = \['wheel', 'touchstart', 'keydown', 'pointerdown'\];/);

  // ...with its top just under the sticky task, whose height is measured.
  const css = read('src/App.css');
  assert.match(css, /\.mathmaster-desktop-question-content \[data-work-view-focus="true"\] \{\s*scroll-margin-top: calc\(var\(--mm-sticky-task-top, 0px\) \+ var\(--mm-sticky-task-height, 0px\) \+ 8px\);/);
  const container = read('src/components/student/MobileViewportContainer.jsx');
  const stickyImport = container.match(/import \{([^}]*)\} from '\.\.\/\.\.\/platform\/layout\/stickyHeightRef\.js';/)?.[1] || '';
  assert.match(stickyImport, /\bSTICKY_TASK_HEIGHT_VAR\b/);
  assert.match(stickyImport, /\bstickyHeightRef\b/);
  assert.match(container, /<div ref=\{stickyHeightRef\(STICKY_TASK_HEIGHT_VAR\)\} className=\{`mathmaster-desktop-question-anchor/);
  assert.equal(STICKY_TASK_HEIGHT_VAR, '--mm-sticky-task-height');
});

// Live QA round 2: subtracting 40/9 showed "⠿ Pick up − \frac{40}{9}" — the
// math field's LaTeX printed as text, and read aloud as such.
test('operation chips typeset the operand instead of printing its LaTeX', () => {
  const core = read('src/StepByStepAlgebraCore.jsx');
  const chip = core.slice(core.indexOf('function OperationChip'), core.indexOf('export default function StepByStepAlgebra'));
  assert.match(chip, /<MathDisplay value=\{latex\} format="latex" inline ariaLabel=\{token\.operand\} \/>/);
  assert.doesNotMatch(core, /describeOperationToken\(armedTile\.operation, operand\)/, 'tokens are described from the parsed operand');
  assert.match(core, /<OperationChip token=\{describeOperationToken\(armedTile\.operation, operandLabel\)\} latex=\{operand\} \/>/);
  assert.match(core, /<OperationChip token=\{heldToken\.label\} latex=\{heldToken\.latex\} \/>/);
});

// Live QA round 2: idle for two minutes with Work View open, the overlay
// (z-index 9999) rendered behind Work View (2147483000) — the timer paused and
// the student was never told. It was also an unlabelled div without focus.
test('the inactivity overlay sits above Work View and is a focused, labelled dialog', () => {
  // Since the App split (slice 7) createStudentShellViews draws the overlay
  // (src/app/student/studentShellViews.jsx); it ends where the next view starts.
  const overlay = region(appFactorySource('createStudentShellViews'), 'const renderIdleOverlay = () => {', 'const renderWhatChangedPanel', 'the inactivity overlay');
  const zIndex = Number(overlay.match(/zIndex: (\d+),/)?.[1]);
  const workView = read('src/components/common/WorkViewShell.css');
  const workViewZ = Number(workView.match(/\.mathmaster-work-view-host\[data-open="true"\] \{[\s\S]*?z-index: (\d+);/)?.[1]);
  assert.ok(workViewZ > 0 && zIndex > workViewZ, `${zIndex} must exceed Work View ${workViewZ}`);
  // The shared Dialog renders aria-modal="true" (src/ui/Dialog.jsx).
  assert.match(overlay, /<Dialog\s*role="alertdialog"\s*onClose=\{[^\n]*\}\s*aria-labelledby="mathmaster-idle-title"/);
  assert.match(overlay, /ref=\{\(element\) => element\?\.focus\?\.\(\{ preventScroll: true \}\)\}/);
});

// Live QA round 2: once the overlay was on top, the browser's synthetic
// mousemove (content appearing under a resting cursor) dismissed it instantly
// and restarted the timer.
test('only a pointer that actually moved counts as activity', () => {
  const app = read('src/App.jsx');
  // Since the App split, app/student/useActiveTimeClock.js owns the activity
  // listeners: App hands it the last-activity ref they stamp.
  assert.match(app, /useActiveTimeClock\(\{\s*user, activeView, activeAssignmentId, currentQuestionIndex, lastActivityRef, liveSessionActiveSecondsRef,\s*activeTimeRef, pendingAssignmentSecondsRef, getModuleTime, activeSupportPresentation, activeWorkingTracker,\s*\}\);/);
  const clock = appHookSource('useActiveTimeClock');
  assert.match(clock, /const lastPointerRef = useRef\(null\);/);
  const effect = region(clock, 'const resetOnPointerMove = (event) => {', "window.addEventListener('keydown', resetActivity);", 'the pointer-move listener');
  assert.match(effect, /if \(point === lastPointerRef\.current\) return;/);
  assert.match(effect, /window\.addEventListener\('mousemove', resetOnPointerMove\);/);
  // Refused in App, the teacher workspace and every hook App calls.
  assert.doesNotMatch(appSurfaceSource(), /addEventListener\('mousemove', resetActivity\)/);
  // Touch reading, wheel scrolling and drags are activity too.
  for (const type of ['pointerdown', 'touchstart', 'wheel']) {
    assert.match(clock, new RegExp(`window\\.addEventListener\\('${type}', resetActivity, passive\\);`), type);
    assert.match(clock, new RegExp(`window\\.removeEventListener\\('${type}', resetActivity, passive\\);`), type);
  }
});

// Live QA round 2: the floating Enlarge button covered "About this tool" on
// desktop and the tool's title on a phone.
test('the tool header leaves room for the floating Work View opener', () => {
  const css = read('src/components/common/WorkViewShell.css');
  // The room is the button's measured width (EnlargeableFigure publishes it; 176px is what a phone at
  // 100% text measures and the fallback before it does). It was the fixed 176px, which held until the
  // text grew: at 200% the title ended under the 257px button (PH01).
  assert.match(css, /\.mathmaster-question-container \.mathmaster-work-view-surface\[data-enlarged="false"\] \.mathmaster-tool-shell-header \{[^}]*padding-right: var\(--mm-work-view-opener-space, 176px\) !important;/);
  const opener = read('src/components/common/EnlargeableFigure.jsx');
  assert.match(opener, /const CONTROL = \{\s*position: 'absolute',\s*top: 8,\s*right: 8,/, 'the opener still floats at the top-right corner');
});

// Live QA round 2, 390×844: the four work-bar pills (446px) wrapped into a
// 105px two-row bar.
test('the phone work bar is one flexible row, with Start question over behind More', () => {
  const css = read('src/components/student/MathToolMobileLayout.css');
  assert.match(css, /\.mathmaster-question-container\.mode-portrait \.portrait-action-bar \{\s*display: flex;\s*flex-wrap: wrap;\s*gap: 6px;/);
  assert.match(css, /\.mathmaster-question-container\.mode-portrait \.mathmaster-action-label-long \{\s*display: none;/);
  const engine = read('src/QuestionEngine.jsx');
  assert.match(engine, /aria-label=\{resettingQuestion \? STARTING_OVER : START_QUESTION_OVER\}/);
  // On the bar it is one "More" button (an icon on a phone, its word in a label span); the action itself is in the
  // menu that opens, under its whole name (2026-12-02).
  assert.match(engine, /data-work-bar-more-toggle=""[\s\S]{0,900}<span aria-hidden="true">⋯<\/span><span className="mathmaster-action-label"> \{MORE_ACTIONS_LABEL\}<\/span>/);
  assert.match(engine, /data-start-question-over=""/);
});

// Student UX pass (R-1), 390×844: with "Submit Answer" in the bar the four
// tools wrapped it onto a second row — 111px of an 844px screen.
test('with Submit in the phone bar it is still one row: the tools show icons, keeping their names', () => {
  const css = read('src/components/student/MathToolMobileLayout.css');
  const primary = '\\.portrait-action-bar\\[data-has-primary="true"\\]';
  // One row wherever its controls fit at their narrowest (each tool its 28px basis or what it shows), which at 100%
  // text is every phone from 320px; more rows only where they do not, at a large text size
  // (phoneActionBarReflow.test.mjs; the arithmetic is workBarPrimaryLabel.test.mjs's).
  assert.match(css, new RegExp(`${primary} \\{\\s*flex-wrap: wrap;`));
  assert.match(css, new RegExp(`${primary} > \\.mathmaster-work-bar-tool \\{\\s*flex: 1000 0 28px;`));
  // Hidden visually, not removed: the word is the button's accessible name.
  assert.match(css, new RegExp(`${primary} \\.mathmaster-action-label \\{\\s*position: absolute;[\\s\\S]*?clip: rect\\(0 0 0 0\\);`));
  assert.doesNotMatch(css, new RegExp(`${primary} \\.mathmaster-action-label \\{\\s*display: none`));
  assert.match(css, new RegExp(`${primary} > \\.mathmaster-bar-submit`));
  const container = read('src/components/student/MobileViewportContainer.jsx');
  assert.match(container, /className="portrait-action-bar" data-has-primary=\{actionButtons \? 'true' : undefined\}/);
  const engine = read('src/QuestionEngine.jsx');
  // Every tool in the bar: icon hidden from assistive tech, word in a label span.
  const bar = engine.slice(engine.indexOf('const questionWorkBar = ('), engine.indexOf('return (\n    <QuestionLifecycleProvider'));
  assert.equal((bar.match(/mathmaster-work-bar-tool/g) || []).length >= 5, true, 'undo, reset, scratchpad, calculator, read');
  // Glyph icons in aria-hidden spans; the calculator is a drawn icon (an
  // aria-hidden SVG, CalculatorIcon.jsx) since 🧮 is a box without an emoji font.
  assert.equal((bar.match(/<span aria-hidden="true">|<CalculatorIcon( unavailable)? \/>/g) || []).length >= 4, true);
  assert.match(read('src/components/common/CalculatorIcon.jsx'), /aria-hidden="true"/);
  assert.match(read('src/components/common/UniversalUndoButton.jsx'), /<span aria-hidden="true">↶<\/span><span className="mathmaster-action-label(?: [\w-]+)*"> Undo<\/span>/);
  // The number keypad covers the bar: the bar yields its row and the work pads for the keys.
  assert.match(css, /\.numeric-keypad-open \.portrait-action-bar \{\s*display: none;/);
  // Platform quirks audit: without Submit the labelled tools wrapped to two rows
  // (111px) below 385px. There the icons show too, names kept as labels.
  const narrow = css.slice(css.indexOf('@media (max-width: 384px) {'));
  assert.match(narrow, /\.portrait-action-bar \{\s*flex-wrap: nowrap;/);
  assert.match(narrow, /\.portrait-action-bar \.mathmaster-action-label \{\s*position: absolute;[\s\S]*?clip: rect\(0 0 0 0\);/);
  assert.match(css, /\.numeric-keypad-open \.math-tool-workspace \{\s*padding-bottom: calc\(var\(--mm-mobile-keypad, 0px\) \+ 12px\);/);
});

// Live QA round 2, 390×844 Work View: the numeric keypad (z 13000) opened
// behind Work View (z 2147483000) while its height was still reserved.
test('the numeric keypad stacks above Work View and below the inactivity dialog', () => {
  const shell = read('src/components/common/WorkViewShell.css');
  const z = (pattern) => Number(shell.match(pattern)?.[1]);
  const workView = z(/\.mathmaster-work-view-host\[data-open="true"\] \{[\s\S]*?z-index: (\d+);/);
  const keypad = z(/html\[data-work-view-open="true"\] \.mathmaster-mobile-numeric-keypad \{\s*z-index: (\d+) !important;/);
  // The overlay is drawn by createStudentShellViews since the App split (slice 7).
  const idle = Number(appFactorySource('createStudentShellViews').match(/className="mathmaster-idle-overlay"[\s\S]*?zIndex: (\d+),/)?.[1]);
  assert.ok(keypad > workView, `${keypad} > ${workView}`);
  assert.ok(idle > keypad, `${idle} > ${keypad}`);
});

// Live QA round 2, 390×844: Work View's four controls wrapped to ~107px.
test('Work View phone controls use short labels and share one row', () => {
  const figure = read('src/components/common/EnlargeableFigure.jsx');
  assert.match(figure, /aria-label=\{action\.shortLabel && typeof action\.label === 'string' \? action\.label : undefined\}/);
  assert.match(figure, /<span className="mathmaster-work-view-action-short" aria-hidden="true">\{action\.shortLabel\}<\/span>/);
  const css = read('src/components/common/WorkViewShell.css');
  assert.match(css, /\[data-open="true"\]\[data-layout="mobile"\] \.mathmaster-work-view-action-full \{ display: none; \}/);
  assert.match(css, /\[data-open="true"\]\[data-layout="mobile"\]\[data-controls="bottom"\] \.mathmaster-work-view-actions button \{\s*flex: 1 1 auto;/);
  assert.match(read('src/QuestionEngine.jsx'), /shortLabel: resettingQuestion \? STARTING_OVER : `↺ \$\{START_OVER\}`,/);
});

// iPhone landscape, 844×390: seven full-size actions need the side rail's
// vertical space, not smaller touch targets. With the default 8px flex gap the
// final 44px action began at y=375 and was clipped by the viewport.
test('Work View landscape rail fits seven full-size controls', () => {
  const css = read('src/components/common/WorkViewShell.css');
  assert.match(css, /\[data-open="true"\]\[data-layout="mobile"\]\[data-controls="side"\] \.mathmaster-work-view-actions \{[\s\S]*?gap: 2px;[\s\S]*?padding: 6px/);
  assert.match(css, /\.mathmaster-work-view-header button, \.mathmaster-work-view-actions button \{ min-height: 44px;/);
});

// Live QA round 2, 390×844: after a correct answer "Next Question" was at
// y=939, clipped by the fixed-height question container — unreachable.
test('a finished question puts its next step in the action bar', () => {
  const engine = read('src/QuestionEngine.jsx');
  // One rule for the way on since student pass 3 (closedQuestionWayOn): the
  // bar, the Enter shortcut and the focus after a closed question all read it.
  assert.match(engine, /const barContinueAction = closedQuestionWayOn;/);
  const decide = region(engine, 'const closedQuestionWayOn = !locked', '          : null;', 'the way on');
  assert.match(decide, /sectionComplete && typeof onContinueSection === 'function'\s*\? \{ kind: 'continue', label: `Continue to \$\{continueSectionLabel \|\| 'next section'\} →`, onClick: onContinueSection \}/);
  assert.match(decide, /!sectionComplete && typeof onNextQuestion === 'function'\s*\? \{ kind: 'next', label: 'Next question →', onClick: onNextQuestion \}/);
  assert.match(engine, /\) : barContinueAction \? \(\s*\/\/[\s\S]*?<button\s*ref=\{continueButtonRef\}\s*type="button"\s*className="mathmaster-bar-continue"\s*data-way-on=\{barContinueAction\.kind\}\s*onClick=\{barContinueAction\.onClick\}/);
});

// Live QA round 2, 1180×820: a multi-part question's table sat centred with
// ~370px blank either side and every answer field below the fold; scrolling to
// the fields slid the table under the sticky task card.
test('a multi-part data table sits beside its fields where there is room', () => {
  const grader = read('src/MultiAnswerGrader.jsx');
  assert.match(grader, /import '\.\/MultiAnswerGrader\.css';/);
  assert.match(grader, /data-side-table=\{Boolean\(question\?\.table\) && !question\?\.graph && !question\?\.visual && !question\?\.mathDisplay && !question\?\.supportingMath && !candidateGraphs\.length \? 'true' : 'false'\}/);
  assert.match(grader, /<div className="mathmaster-multipart-body">\s*<QuestionVisual question=\{question\} \/>/);
  const css = read('src/MultiAnswerGrader.css');
  assert.match(css, /@container multipart \(min-width: 900px\) \{\s*\.mathmaster-multipart-layout\[data-side-table="true"\] > \.mathmaster-multipart-body \{\s*display: grid;\s*grid-template-columns: max-content minmax\(0, 1fr\);/);
  assert.match(css, /html:not\(\[data-work-view-open="true"\]\) \.mathmaster-multipart-layout\[data-side-table="true"\] > \.mathmaster-multipart-body > :first-child \{\s*position: sticky;/);
});

// Live QA round 2, 1536×900: focusing E(2)'s field scrolled it to just under
// the sticky task card, with its label hidden beneath the card.
test('a focused answer field keeps its label clear of the sticky task', () => {
  const css = read('src/App.css');
  assert.match(css, /\.mathmaster-desktop-question-content math-field,\s*\.mathmaster-desktop-question-content input,\s*\.mathmaster-desktop-question-content select,\s*\.mathmaster-desktop-question-content textarea \{\s*scroll-margin-top: calc\(var\(--mm-sticky-task-top, 0px\) \+ var\(--mm-sticky-task-height, 0px\) \+ 56px\);/);
});

// Live QA round 2: seven elimination steps in a 612px panel scrolled sideways,
// hiding Back-substitute and Verify behind a scrollbar.
test('the systems step trail wraps instead of scrolling sideways', () => {
  const css = read('src/tools/systemsWorkspace/AlgebraicSystemMode.css');
  const rule = css.slice(css.indexOf('.mathmaster-systems-work-trail-steps {'), css.indexOf('}', css.indexOf('.mathmaster-systems-work-trail-steps {')));
  assert.match(rule, /flex-wrap: wrap;/);
  assert.doesNotMatch(rule, /overflow-x: auto/);
});

// Live QA round 2: the elimination Prepare/Combine cards were squeezed beside
// a 380px column of the given equations.
test('systems work gets the full width once a route is under way', () => {
  const source = read('src/tools/systemsWorkspace/AlgebraicSystemMode.jsx');
  assert.match(source, /className=\{`mathmaster-algebraic-system-layout\$\{embeddedSolverActive \|\| Boolean\(selection\.variable\) \? ' has-active-solver' : ''\}`\}/);
});

// Live QA round 2: each new elimination stage opened below the fold with
// nothing bringing it into view.
test('new elimination stages come into view when they appear', () => {
  const source = read('src/tools/systemsWorkspace/AlgebraicSystemMode.jsx');
  assert.match(source, /const revealStageOnAppear = useCallback\(\(element\) => \{\s*if \(!element \|\| !stagesMountedRef\.current/);
  // The distribution and the combination line are the shared board's stages;
  // each is handed the reveal callback and puts it on its own root element.
  assert.match(source, /<EliminationDistribution\s*revealRef=\{revealStageOnAppear\}/);
  assert.match(source, /<EliminationCombinationEntry\s*revealRef=\{revealStageOnAppear\}/);
  const stack = read('src/tools/systemsWorkspace/EliminationStack.jsx');
  assert.match(stack, /<div ref=\{revealRef\} className="mathmaster-elim-distribution"/);
  assert.match(stack, /<div ref=\{revealRef\} className="mathmaster-elim-row mathmaster-elim-entry-row mathmaster-elim-result-entry"/);
  assert.match(source, /<div ref=\{revealStageOnAppear\} className="mathmaster-systems-student-combination"/, 'substituted-statement stage');
  const css = read('src/tools/systemsWorkspace/AlgebraicSystemMode.css');
  assert.match(css, /\.mathmaster-elim-distribution,\s*\.mathmaster-elim-result-entry,\s*\.mathmaster-systems-student-combination \{\s*scroll-margin-bottom: 96px;/, 'clears the sticky action bar');
});

// Live QA round 2, 390×844: the phone operation palette's labels read
// "Subt…", "Multi…", "Divi…" — the tiles were pinned to 44px by App.css.
test('phone operation palette tiles fill their column', () => {
  const css = read('src/StepByStepAlgebra.css');
  assert.match(css, /\.algebra-mobile-operation-palette \.algebra-rail-tile \{\s*width: 100% !important;\s*height: auto !important;/);
  const small = css.slice(css.indexOf('.algebra-mobile-operation-palette .algebra-rail-tile small {'), css.indexOf('}', css.indexOf('.algebra-mobile-operation-palette .algebra-rail-tile small {')));
  assert.match(small, /white-space: normal;/);
  assert.doesNotMatch(small, /text-overflow: ellipsis/);
});

// Live QA round 2, 390×844 Work View: nested padding left the board 267px.
// #369: the embedded solver is no longer its own card, so its phone padding is
// top-only ("6px 0 0") — what matters is that no layer pads the sides by more
// than a few pixels.
test('phone Work View trims nested padding around the math', () => {
  const css = read('src/components/common/WorkViewShell.css');
  for (const layer of ['mathmaster-work-view-surface', 'mathmaster-tool-shell-body', 'mathmaster-tool-panel', 'mathmaster-systems-embedded-step-algebra']) {
    const rule = css.match(new RegExp(`\\[data-open="true"\\]\\[data-layout="mobile"\\] \\.${layer} \\{ padding: (\\d+)px(?: (\\d+)(?:px)? (\\d+)(?:px)?)? !important; \\}`));
    assert.ok(rule, layer);
    const sidePadding = Number(rule[2] ?? rule[1]);
    assert.ok(sidePadding <= 8, `${layer} pads the sides by ${sidePadding}px`);
  }
});

// Live QA round 2: multiple-choice radios were announced only as
// "Mathematical expression".
test('multi-part choices are named by their own text', () => {
  const grader = read('src/MultiAnswerGrader.jsx');
  // (A dimensions field names "2 × 3" as "2 by 3": AX30, choiceAccessibleLabel.test.mjs.)
  assert.match(grader, /format=\{format\} inline ariaLabel=\{choiceAccessibleLabel\(text, \{ dimensions \}\)\} \/>/);
  // Role and checked state come from the shared choice group; the name, given
  // after them, is the choice's own text.
  const options = region(grader, 'function ChoiceFieldOptions(', '\n}\n', 'ChoiceFieldOptions');
  assert.match(options, /\{\.\.\.optionProps\(index\)\}\s*aria-label=\{choiceAccessibleLabel\(raw, \{ dimensions \}\)\}/);
});

// PR #357 CI: the typeset operand made the placed marker's innerText MathLive
// markup ("✓ − placed"). Its name carries operation, operand and side.
test('a one-sided placement is named by operation, operand and side', async () => {
  const { describePlacedOperation } = await import('../../src/algebraAstEngine.js');
  assert.equal(describePlacedOperation('subtract', '21', 'left'), 'Subtract 21 placed on the left side');
  assert.equal(describePlacedOperation('divide', '-2', 'right'), 'Divide by -2 placed on the right side');
  const core = read('src/StepByStepAlgebraCore.jsx');
  assert.match(core, /className="algebra-placement-marker"\s*role="status"\s*aria-label=\{describePlacedOperation\(armedTile\.operation, operandLabel, side\)\}\s*data-placed-operation=\{armedTile\.operation\}\s*data-placed-operand=\{operandLabel\}\s*data-placed-side=\{side\}/);
});

// PR #357 CI (workViewTerminalTransition): the lock reason appeared twice —
// in the attempt strip and again below the tool. The strip keeps it; the lower
// notice renders only when the strip is not showing it.
test('a lock reason appears once', () => {
  const engine = read('src/QuestionEngine.jsx');
  assert.match(engine, /const lockReasonInAttemptStrip = Boolean\(\s*assignmentLocked && !supportPresentation\.declutter && !terminalFeedbackHidden\s*&& record\.status !== 'correct' && !isExpired,\s*\);/);
  assert.match(engine, /\{assignmentLocked && !isCorrect && !isExpired && !lockReasonInAttemptStrip && \(/);
  const strip = engine.slice(engine.indexOf('className="mathmaster-question-attempt-strip"'), engine.indexOf('{dolMode && <div'));
  assert.match(strip, /: assignmentLocked\s*\?\s*\(assignmentLockedMessage \|\|/, 'the strip still states the reason');
});


test('short desktop viewports compact shared assignment chrome instead of shrinking the math workspace', () => {
  const css = read('src/App.css');
  const mediaStart = css.lastIndexOf('@media (min-width: 769px) and (max-height: 1050px)');
  assert.ok(mediaStart >= 0, 'short-height desktop budget exists');
  const compact = css.slice(mediaStart);
  assert.match(compact, /\.mathmaster-assignment-unified-nav \{\s*gap: 4px;\s*margin-bottom: 8px;\s*padding: 5px 7px;/);
  assert.match(compact, /\.mathmaster-section-tab \{\s*min-height: 32px;\s*padding: 3px 7px;/);
  assert.match(compact, /\.mathmaster-current-question \{\s*margin-top: 3px;\s*padding: 5px 10px 6px;/);
  assert.doesNotMatch(compact, /display:\s*none[^}]*mathmaster-current-question/, 'task context is compacted, not removed');
});
