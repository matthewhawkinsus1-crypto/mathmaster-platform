// src/App.jsx wiring for rules that wave-2 jobs left for App: J's DOL reminder
// rule (#464, QA m13) and H's closed-DOL copy (#463, QA R2-m4). Nothing imports
// App.jsx, so a call with no import would be a runtime ReferenceError that
// passes every other gate (AGENTS.md): each call is asserted beside its import.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { appFactorySeam, appFactorySource, appHookSource, appSurfaceSource, teacherControlsSource } from './helpers/appScreens.mjs';
import { describeDolClose } from '../../src/platform/assessment/dolCloseCopy.js';

const app = readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8');
const code = executableSource(app);
// The module's import block: everything before the first top-level component.
const imports = region(app, 'import ', '\nfunction ', 'App.jsx imports');

test('m13: the DOL reminder is not shown while the student is on that DOL', () => {
  // Since the App split, app/student/useTimedSectionReminders.js owns the
  // reminder effect, so the rule's import is that module's: App hands the
  // hook the view state the rule reads.
  const reminders = appHookSource('useTimedSectionReminders');
  assert.match(code, /useTimedSectionReminders\(\{\s*toastSuccess, toastWarning, user, studentRequiredFor, activeView, assignments, activeAssignmentId, tracker,\s*currentQuestionIndex, now, classSchedule,/);
  const reminderImports = region(reminders, 'import ', '\nexport function ', 'the hook\'s imports');
  assert.match(reminderImports, /import \{ shouldShowDolOpenReminder \} from '\.\.\/\.\.\/platform\/student\/dolReminder\.js';/);
  const effect = region(reminders, 'const activeKeys = new Set();', '// A REOPENED DOL OR AN EXTRA ATTEMPT', 'the DOL reminder effect');
  const gate = effect.indexOf('if (!shouldShowDolOpenReminder({');
  assert.ok(gate > 0, 'the reminder asks the rule');
  // Asked after the key is kept (so leaving the DOL does not restart the
  // "first reminder") and before the reminder is stamped or shown.
  assert.ok(effect.indexOf('activeKeys.add(key);') < gate);
  assert.ok(gate < effect.indexOf('dolOpenAnnouncedRef.current[key] = now;'));
  assert.ok(gate < effect.indexOf('toastWarning('));
  // On that DOL the effect stops there, closing the reminder raised on the way in.
  const call = region(effect, 'if (!shouldShowDolOpenReminder({', 'return;', 'the rule call');
  assert.match(call, /\}\)\) \{\s*closeNotice\(key\);\s*$/);
  assert.match(call, /assignmentId: assignment\.id,/);
  assert.match(call, /dolQuestionIndices: dolState\.questionIndices \|\| \[dolState\.questionIndex\],/);
  assert.match(call, /activeView,/);
  assert.match(call, /activeAssignmentId,/);
  assert.match(call, /currentQuestionIndex,/);
  // The view state the rule reads re-runs the effect when it changes.
  assert.match(effect, /\}, \[now, user, assignments, classSchedule, tracker, toastWarning, activeView, activeAssignmentId, currentQuestionIndex, dismissToast, showsTimeLeft\]\);/);
});

test('R2-m4: a closed DOL says who closed it, and only an open one promises "when time ends"', () => {
  // Since the App split (slice 7) the workspace is drawn by createAssignmentWorkspaceView
  // (src/app/student/assignmentWorkspaceView.jsx), which App calls once: the copy's import is that module's, and
  // the workspace runs to the module's closing return.
  const workspaceView = appFactorySource('createAssignmentWorkspaceView');
  const workspaceImports = region(workspaceView, 'import ', '\nexport function ', 'the workspace view\'s imports');
  assert.match(workspaceImports, /import \{ describeDolClose, DOL_OPEN_NOTICE \} from '\.\.\/\.\.\/platform\/assessment\/dolCloseCopy\.js';/);
  const workspace = region(workspaceView, 'const renderAssignmentWorkspace = (preview = false) => {', '\n  return [renderAssignmentWorkspace];', 'the assignment workspace');
  // The copy is the DOL state's: who closed it and the server's receipt. (D7
  // added the student's own extra-time close to the same call; any further
  // arguments are allowed, these three are required.)
  assert.match(workspace, /const currentDolCopy = currentIsDOL && !preview\s*\? describeDolClose\(\{ status: dolState\.status, teacherClosed: dolState\.teacherClosed, outcome: currentCheckpointOutcome(?:, [^}]*)? \}\)\s*: null;/);
  assert.notEqual(workspace.indexOf('const currentCheckpointOutcome ='), -1, 'the receipt is read in the workspace');
  assert.ok(workspace.indexOf('const currentCheckpointOutcome =') < workspace.indexOf('const currentDolCopy ='), 'the receipt is read before the copy');
  // The lock message: the same condition, the wording from the copy module.
  assert.match(workspace, /assignmentLockedMessage=\{!preview && currentIsDOL && dolState\.status === 'ended'\s*\? currentDolCopy\.lockMessage/);
  assert.doesNotMatch(code, /The DOL timer has ended/);
  // "When time ends": a DOL only from the copy (open only); a Warm-Up only while active.
  assert.doesNotMatch(workspace, /completed answers are turned in|will be submitted automatically/, 'no literal promise: both come from the copy module (RT10)');
  assert.match(workspace, /\{!preview && runtimeActivityRole === 'dol' && currentDolCopy\?\.openNotice && \(/);
  assert.match(workspace, /\{!preview && runtimeActivityRole === 'warmup' && warmupState\.status === 'active' && \(\s*<p[^>]*>\{DOL_OPEN_NOTICE\}<\/p>/);
  // The receipt: only once the server wrote one (receipts are read when the
  // assignment opens, and an untouched question never gets one, so a
  // "checking" line could stand forever); the copy's words when it has them,
  // else the earlier receipt.
  assert.match(workspace, /\{!preview && currentCheckpointOutcome && !currentSectionOpenNow && \(\s*<p role="status"[^>]*>\s*\{currentDolCopy\?\.closeReceipt \|\| \(currentCheckpointOutcome === 'auto-submitted'/);
  assert.doesNotMatch(workspace, /\{!preview && \(?currentDolCopy\?\.closeReceipt/, 'the copy alone never opens the receipt line');
});

test('R2-m4: the copy the workspace now shows for each DOL state', () => {
  const open = describeDolClose({ status: 'active' });
  assert.match(open.openNotice, /^When time ends/);
  assert.equal(open.closeReceipt, '');
  const closedByTeacher = describeDolClose({ status: 'ended', teacherClosed: true, outcome: 'auto-submitted' });
  assert.match(closedByTeacher.lockMessage, /Your teacher closed this exit ticket/);
  assert.doesNotMatch(`${closedByTeacher.lockMessage} ${closedByTeacher.closeReceipt}`, /timer|when time ends/i);
  const timeUp = describeDolClose({ status: 'ended', outcome: 'incomplete-at-close' });
  assert.match(timeUp.lockMessage, /Time is up/);
  assert.match(timeUp.closeReceipt, /^Time is up\. No completed response was available to submit\.$/);
  // No receipt: the copy would say "checking", but the workspace shows no
  // receipt line until the server's receipt exists (asserted above).
  assert.doesNotMatch(describeDolClose({ status: 'ended', outcome: null }).closeReceipt, /submitted/);
  // Another day: nothing pending, so the workspace keeps the earlier receipt.
  // extraTimeNotice (D7): the student's own extra-time close, only while open.
  assert.deepEqual(describeDolClose({ status: 'notToday', outcome: 'auto-submitted' }), { state: 'not-open', lockMessage: '', openNotice: '', closeReceipt: '', extraTimeNotice: '' });
});

/*
 * I item 4: a lesson whose prerequisite the student met opens Classwork and
 * Practice early. assignmentLifecycle's sectionAccessForStudent binds the
 * student's own Classwork grades once; App binds `getSectionAccessState` to it
 * so every call (Home's providers, entry, the worksheet PDF, the workspace's
 * locks and the capture proofs a submission carries to the server) sees them.
 * The browser proof (the server accepting an early Classwork answer; DOL and
 * Warm-Up staying shut; a student without the prerequisite still "opens
 * later") is tests/browser/teacherWorkflow/prerequisiteEarlyJourneys.mjs.
 */
test('I item 4: getSectionAccessState is the signed-in student\'s binding everywhere in App', () => {
  // Both imports, beside the binding that calls them.
  const lifecycleImport = region(imports, 'import {\n  CLASS_PERIODS,', "} from './assignmentLifecycle';", 'the assignmentLifecycle import');
  // Since the App split the plain function's one caller, the teacher's section toggle, is
  // createWarmupSectionControls' (the teacher kit), so its import is that module's;
  // teacherControlsSource checks App calls the factory and takes the toggle by name.
  const sectionControls = executableSource(teacherControlsSource('createWarmupSectionControls'));
  assert.match(sectionControls, /import \{[^}]*\bgetSectionAccessState as getSectionAccessStateForAnyone,[^}]*\} from '\.\.\/\.\.\/\.\.\/assignmentLifecycle';/);
  assert.match(lifecycleImport, /\n {2}sectionAccessForStudent,\n/);
  assert.doesNotMatch(lifecycleImport, /\n {2}getSectionAccessState,\n/, 'the plain name is never imported: it would shadow the binding');
  const binding = code.match(/const getSectionAccessState = useMemo\(\s*\(\) => sectionAccessForStudent\(user\?\.role === 'student' \? classworkGradesByAssignment : null\),\s*\[user\?\.role, classworkGradesByAssignment\],\s*\);/);
  assert.ok(binding, 'the binding: the student\'s grades, re-bound when they or the role change');
  // Declared after the state it reads and before its first use.
  const at = binding.index;
  assert.ok(code.indexOf('const [classworkGradesByAssignment, setClassworkGradesByAssignment] = useState(') < at);
  assert.ok(code.indexOf('const [user, setUser] = useState(') < at);
  const calls = [...code.matchAll(/\bgetSectionAccessState\(/g)].map((match) => match.index);
  // Six since pass 3: the Overview's own lock lookup became the navigator's
  // shared sectionAccessFor (assignmentNavigator.js), which asks the binding.
  // Since the App split, entry's two calls (startAssignment) are
  // createStudentNavigation's. They are counted with App's, and they ask the
  // same binding: App hands it to the factory by name, below where it is bound.
  const navigationCalls = [...executableSource(appFactorySource('createStudentNavigation')).matchAll(/\bgetSectionAccessState\(/g)];
  assert.equal(navigationCalls.length, 2, 'entry asks twice: is the section open, and why a Classroom launch was detoured');
  assert.ok(appFactorySeam('createStudentNavigation').parameters.includes('getSectionAccessState'), 'App hands createStudentNavigation the binding');
  const navigationBuiltAt = code.indexOf('] = createStudentNavigation(');
  assert.notEqual(navigationBuiltAt, -1, 'App builds the student navigation');
  assert.ok(navigationBuiltAt > at, 'the navigation is built after the binding it is handed');
  // Since slice 6 of the App split the student's PDF asks once in
  // createStudentWorksheetExport, and Submit and a counted step ask in
  // createGradingControls. They are counted with App's too, and each factory
  // is handed the same binding by name, below where it is bound.
  const grading = executableSource(appFactorySource('createGradingControls'));
  // Since slice 7 the workspace's two (the current section's lock and the navigator's sectionAccessFor) are
  // createAssignmentWorkspaceView's, counted and handed the binding the same way.
  const movedCalls = { createStudentWorksheetExport: 1, createGradingControls: 2, createAssignmentWorkspaceView: 2 };
  let movedCallCount = 0;
  for (const [factory, expected] of Object.entries(movedCalls)) {
    const factoryCalls = [...executableSource(appFactorySource(factory)).matchAll(/\bgetSectionAccessState\(/g)];
    assert.equal(factoryCalls.length, expected, `${factory} asks the binding ${expected} time(s)`);
    assert.ok(appFactorySeam(factory).parameters.includes('getSectionAccessState'), `App hands ${factory} the binding`);
    const builtAt = code.indexOf(`] = ${factory}(`);
    assert.notEqual(builtAt, -1, `App builds ${factory}`);
    assert.ok(builtAt > at, `${factory} is built after the binding it is handed`);
    movedCallCount += factoryCalls.length;
  }
  // No other module App's code moved into calls it: one would not be asking the binding.
  assert.equal(
    [...executableSource(appSurfaceSource()).matchAll(/\bgetSectionAccessState\(/g)].length,
    calls.length + navigationCalls.length + movedCallCount,
    'every section-access call is App\'s, the student navigation\'s, the worksheet export\'s, the grading controls\' or the workspace view\'s',
  );
  assert.ok(calls.length + navigationCalls.length + movedCallCount >= 6, `every section-access call (found ${calls.length + navigationCalls.length + movedCallCount})`);
  const navigatorAccess = region(executableSource(appFactorySource('createAssignmentWorkspaceView')), 'const sectionAccessFor = (entry) => {', 'sectionAccessCache.set(', 'the navigator\'s section access');
  assert.match(navigatorAccess, /manualState: getSectionAccessState\(\{/);
  assert.ok(calls.every((index) => index > at), 'no call before the binding');
  // Home's dashboard model receives the binding, not the plain function.
  const providers = region(code, 'function buildStudentDashboardNow() {', 'function studentUpNextDashboard() {', 'the dashboard providers');
  assert.match(providers, /\n\s+getSectionAccessState,\n/);
  // Both capture proofs (Submit and a counted step) record the bound state.
  // (Both are createGradingControls' since the App split: handleGradeSubmit and handleStepGrade.)
  const proofs = [...grading.matchAll(/captureSectionAccessProof\(\{\s*sectionAccess: getSectionAccessState\(\{/g)];
  assert.equal(proofs.length, 2, 'both capture proofs ask the binding');
  // The plain function is used exactly once: the teacher's own section
  // toggle, which must never read a student's grades.
  // Counted across App and every module its code moved into, so a second use cannot hide.
  const plain = [...executableSource(appSurfaceSource()).matchAll(/\bgetSectionAccessStateForAnyone\(/g)];
  assert.equal(plain.length, 1);
  const toggle = region(sectionControls, 'const handleToggleSectionAccessForClass = async', 'if (!state.enabled)', 'the teacher section toggle');
  assert.match(toggle, /const state = getSectionAccessStateForAnyone\(\{ assignment, activityRole, classId, classPeriod, nowValue: Date\.now\(\) \}\);/);
});

test('I item 4: what the binding gives a student, a teacher and a preview', async () => {
  const { getSectionAccessState, sectionAccessForStudent } = await import('../../src/assignmentLifecycle.js');
  // A teacher, View as Student, or no grades loaded: the plain function.
  assert.equal(sectionAccessForStudent(null), getSectionAccessState);
  const NOW = Date.parse('2026-09-23T15:00:00Z');
  const lesson = {
    id: 'B1', schemaVersion: 5, assignedClassIds: ['class-a'], prerequisiteAssignmentId: 'A1',
    releaseAt: '2026-09-30T13:00:00Z', dueAt: '2026-10-07T22:00:00Z', lateDueAt: '2026-10-14T22:00:00Z',
    sections: [
      { id: 'classwork', role: 'classwork', questions: [{ type: 'algebra', prompt: 'CW', equationLatex: 'x=1', activityRole: 'classwork' }] },
      { id: 'practice', role: 'practice', questions: [{ type: 'algebra', prompt: 'P', equationLatex: 'x=2', activityRole: 'practice' }] },
      { id: 'dol', role: 'dol', questions: [{ type: 'algebra', prompt: 'D', equationLatex: 'x=3', activityRole: 'dol' }] },
    ],
  };
  const ask = (bound, role) => bound({ assignment: lesson, activityRole: role, classId: 'class-a', nowValue: NOW });
  const met = sectionAccessForStudent({ A1: { score: 100 } });
  const unmet = sectionAccessForStudent({ A1: { score: 60 } });
  for (const role of ['classwork', 'practice']) {
    assert.equal(ask(met, role).isOpen, true, `${role} opens early for the student who met it`);
    assert.equal(ask(unmet, role).status, 'scheduled', `${role} still opens later without it`);
    assert.equal(ask(getSectionAccessState, role).status, 'scheduled', `${role}: the teacher's plain view is unchanged`);
  }
  // A DOL is never a manual section: the binding cannot open it.
  assert.equal(ask(met, 'dol').enabled, false);
});
