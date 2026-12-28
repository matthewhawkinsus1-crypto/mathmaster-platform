// Pass 3, Batches 5 and 7: the assignment chrome is wired to the navigator
// model and the time-left warnings. The behaviour itself is unit-tested
// (assignmentNavigator, timeLeftAlerts) and driven in a browser
// (tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs); these bind the
// screens to it. App.jsx is .jsx: a call with no import passes every other
// check, so each import is asserted beside its use.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { appFactorySeam, appFactorySource, appHookSource, appSurfaceSource } from './helpers/appScreens.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const app = read('src/App.jsx');
// Since the App split (slice 7) the assignment chrome is drawn by createAssignmentWorkspaceView
// (src/app/student/assignmentWorkspaceView.jsx) and the Warm-Up banner by createStudentShellViews; App calls each
// once and hands them what they read, name for name (appFactorySource checks that seam). The imports the chrome
// calls are that module's now.
const workspace = appFactorySource('createAssignmentWorkspaceView');
const workspaceCode = executableSource(workspace);
const timeLeft = read('src/components/student/SectionTimeLeft.jsx');
const examHeader = read('src/components/assessment/ExamPrepHeader.jsx');
const engine = read('src/QuestionEngine.jsx');
const css = read('src/App.css');
const nav = region(workspace, '<nav ref={stickyHeightRef(ASSIGNMENT_NAV_HEIGHT_VAR)}', '</nav>', 'the navigator');

test('App imports what the navigator calls', () => {
  assert.match(workspace, /import SectionTimeLeft from '\.\.\/\.\.\/components\/student\/SectionTimeLeft\.jsx';/);
  const navigatorImport = region(workspace, 'import {\n  outcomeWithheld,', "} from '../../platform/student/assignmentNavigator.js';", 'the navigator import');
  for (const name of ['QUESTION_STATUS', 'SECTION_ACCESS', 'NAVIGATOR_PENDING_LABEL', 'describeNavigatorQuestion', 'describeNavigatorSectionProgress', 'describeSectionAccess', 'sectionLandingEntry']) {
    // (The moved import lists several names on a line.)
    assert.match(navigatorImport, new RegExp(`[{,\\s]${name},`), name);
    assert.match(workspaceCode.replace(/^import [\s\S]*?;$/gm, ''), new RegExp(`\\b${name}\\b[.(]?`), `${name} is used`);
  }
  assert.match(workspace, /import \{ SR_ONLY_STYLE \} from '\.\.\/\.\.\/ui\/srOnly\.js';/);
});

test('RUN-5: the number strip and its spoken names read the masked state', () => {
  const strip = region(nav, 'className="mathmaster-question-number-strip"', '</div>', 'the number strip');
  assert.match(strip, /const shown = navigatorQuestionFor\(entry\);/);
  assert.match(strip, /aria-label=\{`\$\{compactSectionLabel\(entry\)\} question \$\{entry\.sectionPosition \+ 1\}: \$\{shown\.spoken\}/);
  assert.doesNotMatch(strip, /record\.status|needs another try/);
  // navigatorQuestionFor passes the held mask and whether a new version is offered.
  const question = region(workspace, 'const navigatorQuestionFor = (entry) => {', '\n    };', 'navigatorQuestionFor');
  assert.match(question, /feedbackHeld: entryFeedbackHeld\(entry\)/);
  assert.match(question, /sectionClosed: access\.state === SECTION_ACCESS\.READ_ONLY/);
  assert.match(question, /replacementAvailable: resolveQuestionReplacementAllowed\(\{\s*question: questions\[entry\.index\],\s*activityPolicy: policy,/);
  // Held wherever the question withholds its outcome — the engine's own rule,
  // every feedback mode (a DOL's afterAssignmentSubmit included).
  const held = region(workspace, 'const entryFeedbackHeld = (entry) =>', '});\n', 'entryFeedbackHeld');
  assert.match(held, /outcomeWithheld\(\{\s*feedbackMode: entryRuntimePolicy\(entry\)\.feedback,/);
  assert.match(held, /released: lifecycle\.isPracticeOnly \|\| assignmentFeedbackWasReleased\(assignment\),/);
  assert.match(held, /record: workingTracker\?\.\[entry\.index\],/);
});

test('RUN-9: the Overview speaks the same state, never "tries left" for a closed section', () => {
  const overview = region(workspace, '{assignmentOverviewExpanded && (', '<QuestionAnnouncer', 'the Overview');
  assert.match(overview, /const shown = navigatorQuestionFor\(entry\);/);
  assert.match(overview, />\{shown\.label\}<\/div>/, 'the card shows the state\'s words');
  assert.doesNotMatch(overview, /getQuestionCardState/);
});

test('RUN-8: a closed section is viewable, and a locked one says why', () => {
  const available = region(workspace, 'const entryIsAvailable = (entry) =>', ';\n', 'entryIsAvailable');
  assert.match(available, /sectionAccessFor\(entry\)\.viewable/);
  const access = region(workspace, 'const sectionAccessFor = (entry) => {', 'sectionAccessCache.set(', 'sectionAccessFor');
  for (const input of ['warmupState,', 'dolState,', 'unrestricted: preview || lifecycle.isPracticeOnly,']) {
    assert.ok(access.includes(input), input);
  }
  // The section's own work, for the section's role (kept with it: the
  // navigator's lines are worked out once per change, appRenderWork.test.mjs).
  assert.match(access, /const hasWork = sectionHasWork\(entry\?\.role\);[\s\S]*\n\s*hasWork,\n/);
  // A locked section never opens: viewable is the only gate, the tab opens
  // only its landing question, and every other way in asks the same gate.
  assert.match(workspace, /const entryIsAvailable = \(entry\) => sectionAccessFor\(entry\)\.viewable;\n/);
  const tab = region(nav, '<button\n                          type="button"\n                          className={`mathmaster-section-tab', '</button>', 'the section tab');
  assert.equal([...tab.matchAll(/changeQuestion\(/g)].length, 1, 'the tab opens one question');
  // Its landing question only, and never without one; with none (locked) its
  // reason goes on screen. (A closed section's second try is the one other
  // thing a tab opens: sectionDoorWiring.test.mjs.)
  assert.match(tab, /if \(targetEntry\) changeQuestion\(targetEntry\.index\);/);
  assert.match(tab, /if \(found \|\| !targetEntry\) setSectionLockNote\(/);
  const target = region(workspace, 'const sectionNavigationTarget = (section) => sectionLandingEntry({', 'currentIndex: currentQuestionIndex,', 'the tab target');
  assert.match(target, /viewable: entryIsAvailable\(entry\),/);
  assert.match(workspace, /if \(entryIsAvailable\(visibleQuestionEntries\[position\]\)\) return visibleQuestionEntries\[position\];/);
  assert.equal([...nav.matchAll(/<option key=\{entry\.index\} value=\{entry\.index\} disabled=\{!entryIsAvailable\(entry\)\} data-locked=\{entryIsAvailable\(entry\) \? undefined : 'true'\}>/g)].length, 2, 'both question lists disable a locked question, and mark it for drivers');
  // Pressing a locked tab puts its reason on screen, in a status line.
  assert.match(nav, /setSectionLockNote\(\{ assignmentId: activeAssignmentId, role: section\.role, text: access\.reason \}\)/);
  assert.match(nav, /<p className="mathmaster-section-lock-note" role="status">/);
});

test('RUN-10: the DOL and the Warm-Up count down to the lifecycle state\'s own end', () => {
  // Never an end computed here: extra time (D7) moves the lifecycle state's.
  assert.match(nav, /<SectionTimeLeft label=\{EXIT_TICKET\} labelInSentence=\{exitTicketInSentence\} endsAt=\{dolState\.endsAt\}/);
  assert.match(nav, /<SectionTimeLeft compact label="Warm-Up" endsAt=\{warmupState\.endsAt\}/);
  // In both navigator states: not inside the compact-only branch (review of
  // 6955c74: with "Show progress" open the Warm-Up's warnings were gone).
  const compactOnly = region(nav, '{!assignmentNavigationCollapsed ? (', '\n              )}\n', 'the tabs / compact branch');
  assert.doesNotMatch(compactOnly, /<SectionTimeLeft/);
  assert.match(nav, /\{!preview && currentIsWarmup && warmupState\.status === 'active' && \(\s*<SectionTimeLeft compact label="Warm-Up"/, 'shown whatever the navigator state');
  assert.doesNotMatch(nav, /formatRemainingTime\(dolState/);
});

test('RUN-10: SectionTimeLeft announces through a region that is always mounted', () => {
  const code = executableSource(timeLeft);
  assert.match(code, /import \{ UNFINISHED_WORK_LINE, formatTimeLeft, takeDueTimeAlert \} from '\.\.\/\.\.\/platform\/student\/timeLeftAlerts\.js';/);
  assert.match(code, /const windowKey = `\$\{label\}\|\$\{endMs\}`;/);
  assert.match(code, /takeDueTimeAlert\(\{ key: windowKey, remainingMs, previousRemainingMs: previousRef\.current \}\)/);
  // A warning is never cleared on a mount (React's development double mount
  // erased one already taken for good); it is shown for its own window only.
  assert.doesNotMatch(code, /setAlert\(null\)/);
  assert.match(code, /const shownAlert = alert\?\.windowKey === windowKey \? alert : null;/);
  // The region is rendered whether or not there is a warning yet.
  assert.match(code, /<span role="alert" style=\{SR_ONLY_STYLE\}>\s*\{shownAlert \? `\$\{shownAlert\.words\} on the \$\{labelInSentence\}\. \$\{UNFINISHED_WORK_LINE\.section\}` : ''\}/);
  assert.doesNotMatch(code, /\{(shownAlert|alert) && <span role="alert"/);
});

test('RUN-10: a secure test warns at 2:00 and 0:30, never while its clock is stopped', () => {
  const code = executableSource(examHeader);
  assert.match(code, /import \{ UNFINISHED_WORK_LINE, takeDueTimeAlert \} from '\.\.\/\.\.\/platform\/student\/timeLeftAlerts\.js';/);
  const effect = region(code, 'const [timeAlert, setTimeAlert] = useState(null);', 'const timeAlertText', 'the warning effect');
  assert.match(effect, /if \(secondsRemaining == null \|\| clockPaused\) \{ previousRemainingMsRef\.current = null; return; \}/);
  // Once per deadline: the test's own, or a module's own time (TS03), each its
  // own window, and only the test's end says what is turned in.
  assert.match(effect, /takeDueTimeAlert\(\{ key: `\$\{scopeModule \? `module\$\{scopeModule\}` : 'test'\}\|\$\{initialDeadline\}`/);
  // Added time is a new deadline (tests/browser/secureTimeWarningAddedTime.mjs): the old warning goes, and the time
  // left is the new deadline's own, not the seconds still held from the old one, which used its warnings up.
  assert.match(effect, /const remainingMs = initialDeadline - Date\.now\(\);/);
  assert.match(effect, /if \(due\) setTimeAlert\(\{ \.\.\.due, deadline: initialDeadline \}\);/);
  assert.match(code, /const timeAlertText = timeAlert\?\.deadline === initialDeadline\n/);
  assert.match(code, /\(scopeModule \? `\$\{timeAlert\.words\} of module \$\{scopeModule\}'s time\.` : `\$\{timeAlert\.words\} on this test\. \$\{UNFINISHED_WORK_LINE\.test\}`\)/);
  assert.match(code, /<span role="alert" style=\{SR_ONLY_STYLE\}>\{timeAlertText\}<\/span>/);
});

test('RUN-14: inside its lesson the Warm-Up is not a toast, and not a banner on a phone', () => {
  // Since the App split the Warm-Up reminder is useTimedSectionReminders',
  // which App calls with the screen and the assignment that is open.
  const remindersCall = region(app, 'useTimedSectionReminders({', '});', "App's call of the reminders hook");
  for (const input of ['toastWarning', 'activeView', 'activeAssignmentId']) {
    assert.match(remindersCall, new RegExp(`[{,\\s]${input},`), input);
  }
  const reminder = region(appHookSource('useTimedSectionReminders'), 'const key = `${assignment.id}:${user.classId || user.classPeriod}:${warmupState.instructionDateKey || localDateKey(now)}`;', 'toastWarning(', 'the Warm-Up reminder');
  // It is not raised there, and one raised on the way in (on Home) closes.
  assert.match(reminder, /if \(activeView === 'assignment' && activeAssignmentId === assignment\.id\) \{\s*closeNotice\(key\);\s*return;\s*\}/);
  // The banner is renderStudentWarmupBanner's, which createStudentShellViews
  // builds. In the open assignment the shell pins it under the identity bar, so
  // the navigator sits below it; the Warm-Up itself does not show it.
  const shellViews = appFactorySource('createStudentShellViews');
  const banner = region(shellViews, 'const renderStudentWarmupBanner = () => {', 'const renderStudentPinnedNotice = () => {', 'the Warm-Up banner');
  assert.match(banner, /if \(alreadyInThisWarmup\) return null;/);
  assert.match(banner, /mathmaster-warmup-banner\$\{inAssignment \? ' is-in-assignment' : ''\}/);
  assert.match(banner, /position: inAssignment \? 'static' : 'sticky',/);
  assert.match(region(shellViews, 'const renderStudentPinnedNotice = () => {', 'const renderIdleOverlay = () => {', 'the pinned notice'), /activeView === 'assignment' \? renderStudentWarmupBanner\(\) : null;/);
  assert.match(shellViews, /notice=\{preview \? null : renderStudentPinnedNotice\(\)\}/, 'the shell draws it in the open assignment');
  assert.doesNotMatch(workspaceCode, /renderStudentWarmupBanner/, 'and the workspace does not draw a second one');
  const phone = region(css, '@media (max-width: 768px) and (orientation: portrait), (orientation: landscape) and (max-height: 500px) {', '\n}\n', 'the phone rules');
  assert.match(phone, /\.mathmaster-warmup-banner\.is-in-assignment \{\s*display: none !important;/);
  assert.match(phone, /\.mathmaster-assignment-screen \.mathmaster-assignment-status-chip \{\s*display: block;/);
});

test('NAV-5: the phone status chip opens the full lines, and only phones show it', () => {
  assert.match(nav, /aria-expanded=\{assignmentStatusOpen\}/);
  assert.match(nav, /\$\{assignmentStatusLines\[0\]\.chip\}/);
  assert.match(nav, /assignmentStatusLines\.map\(\(line\) => \(/);
  const lines = region(workspace, 'const assignmentStatusLines = preview ? [] : [', '].filter(Boolean);', 'the status lines');
  for (const key of ['liveChallenge', 'dol', 'warmup', 'late', 'practice']) assert.match(lines, new RegExp(`key: '${key}'`), key);
  // Another lesson's Warm-Up, which the hidden banner would have offered.
  const other = region(workspace, 'const otherWarmup = preview ? null : studentActiveWarmup();', 'const gradeSoFarLine', 'another lesson\'s Warm-Up');
  assert.match(other, /otherWarmup\.assignment\.id !== activeAssignmentId/);
  assert.match(other, /key: 'otherWarmup'/);
  assert.match(other, /startAssignment\(otherWarmup\.assignment\.id, otherWarmup\.questionIndices\[0\]\)/);
  // With nothing urgent the chip is "More": the grade and Support tools.
  assert.match(workspace, /const assignmentChipShown = !preview && user\?\.role === 'student';/);
  assert.match(nav, /\{assignmentChipShown && \(/);
  const panel = region(nav, '<div id="mathmaster-assignment-status-panel"', '{/* The DOL', 'the chip panel');
  assert.match(panel, /<strong>\{gradeSoFarLine\}<\/strong>/);
  assert.match(panel, /<StudentSupportTools\s+className="mathmaster-narrow-support-tools"/);
  // Hidden by default (wider screens keep the banners).
  assert.match(css, /\.mathmaster-assignment-status-chip,\n\.mathmaster-assignment-status-panel \{\n {2}display: none;/);
});

test('RUN-16: no program words in the assignment chrome', () => {
  const header = region(workspace, '<header className="mathmaster-assignment-header"', '</header>', 'the assignment header');
  // On time needs no badge; which version a section hands out is for a preview.
  assert.match(workspace, /: \{ label: '', background: 'transparent', color: 'var\(--mm-text\)' \};/);
  assert.match(header, /\{lifecycleBadge\.label && <span/);
  assert.match(header, /\{preview && <span[^\n]*PERSONALIZED VERSIONS/);
  assert.doesNotMatch(executableSource(app), /'On-time access'|if submitted now/i);
});

test('D9: the enlarged workspace is called Work View where a student opens it', () => {
  // The word is the figure's own (studentWords OPEN_WORK_VIEW; workViewOpenerWord.test.mjs
  // renders the opener), so the question's shell hands it no label (TL35) — and
  // never the old "Enlarge question".
  const figure = region(engine, '<EnlargeableFigure\n        label="Question Work View"', '>', 'the question Work View');
  assert.doesNotMatch(figure, /enlargeLabel/);
  assert.doesNotMatch(executableSource(engine), /Enlarge question/);
});

test('a toast never covers the action bar: it rises above where the bar actually is', () => {
  // With the compact navigator a short question no longer fills the page, so
  // the bar can sit above the bottom of the screen; lifting toasts by the
  // bar's height alone put one on Submit at 1366×768. Where the bar is, is
  // followed while a toast is shown (toastClearance.test.mjs runs it).
  // Since the App split the effect is useAssignmentNavigatorToggle's, which
  // App calls with the screen it is on.
  assert.match(region(app, 'useAssignmentNavigatorToggle({', '});', "App's call of the navigator hook"), /[{,\s]activeView,/);
  const navigatorHook = appHookSource('useAssignmentNavigatorToggle');
  const effect = region(navigatorHook, '  useEffect(() => {\n    if (activeView !== \'assignment\' && activeView !== \'teacherPreview\') return undefined;\n    return followActionBarClearance();', '}, [activeView]);', 'the clearance effect');
  assert.ok(effect.length > 0);
  assert.match(navigatorHook, /import \{ followActionBarClearance \} from '\.\.\/\.\.\/platform\/layout\/toastClearance\.js';/);
  // Measured on a scroll, a resize or the page's own size, it went stale.
  // (Refused in App and every hook it calls, so it cannot return by moving.)
  assert.doesNotMatch(executableSource(appSurfaceSource()), /--mm-action-bar-clearance/);
  const rule = region(css, '@media (min-width: 641px) {\n  body:has(.mathmaster-assignment-screen) .mm-toast-viewport {', '}\n}', 'the toast rule');
  assert.match(rule, /bottom: calc\(max\(18px, env\(safe-area-inset-bottom\)\) \+ var\(--mm-action-bar-clearance, var\(--mm-action-bar-height, 0px\)\)\);/);
});

/*
 * THE LATE AND CLOSED NOTICES CAN BE PUT AWAY (2026-12-02). They were two-line
 * banners above every question with nothing to close them: a student showed
 * about a fifth of the screen taken by one. Each is one strip with a button
 * that hides it for this assignment; the phone rules that hide every banner
 * above the work still reach it (it keeps the banner's class).
 */
test('the late and closed notices are one strip each, with a button that puts it away', () => {
  const view = executableSource(readFileSync(new URL('../../src/app/student/assignmentWorkspaceView.jsx', import.meta.url), 'utf8'));
  for (const [gate, kind] of [['lifecycle.isLate && !preview && (', 'late'], ['lifecycle.isPracticeOnly && !preview && (', 'practice']]) {
    const drawn = region(view, `{${gate}`, '</AssignmentNotice>', `the ${kind} notice`);
    assert.match(drawn, new RegExp(`<AssignmentNotice studentId=\\{user\\?\\.id\\} assignmentId=\\{assignment\\.id\\} kind="${kind}"`));
  }
  assert.doesNotMatch(view, /<section className="mathmaster-assignment-banner"[^>]*>\s*<strong[^>]*>(Late|\{CLOSED_WORK)/, 'neither is drawn as a banner that cannot be closed');
  const notice = executableSource(readFileSync(new URL('../../src/components/student/AssignmentNotice.jsx', import.meta.url), 'utf8'));
  assert.match(notice, /className="mathmaster-assignment-banner"/, 'still hidden where a phone hides the banners');
  assert.match(notice, /if \(hidden\) return null;/);
  const hide = region(notice, 'const hide = () => {', '};', 'putting it away');
  assert.match(hide, /sessionStorage\.setItem\(key, '1'\)/);
  assert.match(hide, /setState\(\{ key, hidden: true \}\)/);
  assert.match(notice, /<button[\s\S]{0,200}onClick=\{hide\}/);
  // Kept per student, per assignment and per notice: putting one away hides no other.
  assert.match(notice, /const storageKey = \(studentId, assignmentId, kind\) => `mm:assignment-notice-hidden:\$\{studentId\}:\$\{assignmentId\}:\$\{kind\}`;/);
  // The phone's status panel is closed from inside it too.
  assert.match(region(view, '<div id="mathmaster-assignment-status-panel"', '</div>\n            )}', 'the chip panel'), /data-status-panel-close="" onClick=\{\(\) => setAssignmentStatusOpenFor\(null\)\}/);
});
