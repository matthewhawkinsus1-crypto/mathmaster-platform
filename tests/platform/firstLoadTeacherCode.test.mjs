// TEACHER-ONLY CODE IS NOT IN A STUDENT'S FIRST LOAD (student pass 3, first load 2).
//
// scripts/check-first-load-budget.mjs measured these in front of every
// student's Home, although no student path runs them before it:
//   - the needs-attention queue, the Action Center's items, Assignment
//     Review's publishing intent, teacher worksheets and Classroom publishing,
//     which App imported for the teacher's screen. They now load as the
//     teacher kit (src/app/teacher/teacherKit.js) once a teacher is signed
//     in, and the teacher's screen waits for it. The Action Center's
//     grade-transfer units are not the kit's: their projection loads with the
//     Action Center's model, when it first opens, so it is in no first load;
//   - the authoring and repair logic, reached by Home only for four state
//     names (src/platform/preflight/authoringStates.js);
//   - every assessment standard reference, reached by the question navigator
//     only for "is this SAT practice" (src/platform/student/questionAssessmentFramework.js).
//
// The support-evidence store stays in the first load ON PURPOSE (last test).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { register } from 'node:module';
import { chainTo, firstLoadGraph, repo, teacherFirstLoadGraph } from './helpers/firstLoadGraph.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { appFactorySource, appModulePaths, positionalHookSeam, positionalHookSource, teacherControlPaths, teacherControlsSeam, teacherControlsSource } from './helpers/appScreens.mjs';

// Since the App split the kit also exports a teacher's control factories,
// which import src/firebase.js as App.jsx did: node imports the kit through
// helpers/teacherKitIsolation.mjs (no Firebase project is opened).
register('./helpers/teacherKitIsolation.mjs', import.meta.url);

const read = (file) => readFileSync(path.join(repo, file), 'utf8');
const app = read('src/App.jsx');
const appCode = executableSource(app);
const graph = firstLoadGraph();

test('the walker reaches the first load (so an absence below means something)', () => {
  assert.ok(graph.has(path.join(repo, 'src/App.jsx')) && graph.size > 200, `only ${graph.size} modules reached`);
  // What stays, on purpose: the loaders, and the modules Home does read.
  for (const file of [
    'src/app/teacher/teacherKitLoader.js',
    'src/platform/preflight/authoringStates.js',
    'src/platform/student/questionAssessmentFramework.js',
    'src/platform/assignments/assignmentAvailability.js',
  ]) assert.ok(graph.has(path.join(repo, file)), `${file} is no longer reached: the walk or the wiring changed`);
});

for (const [file, why] of [
  ['src/app/teacher/teacherKit.js', 'the teacher kit loads for a teacher (app/teacher/teacherKitLoader.js)'],
  ['src/platform/teacher/needsAttention.js', 'only Teacher Home shows the queue'],
  ['src/platform/teacher/teacherActionCenter.js', 'only the Action Center shows its items'],
  ['src/platform/gradeTransfer/gradeTransferProjection.js', 'only the Action Center projects grade-transfer units'],
  ['src/platform/assessment/dolAttemptGrantClient.js', 'only a teacher grants DOL attempts or writes a class\'s DOL fields'],
  ['src/platform/attendance/returnCheckIn.js', 'only the Action Center resolves return check-ins, and only a teacher resolves an attendance correction'],
  ['src/platform/attendance/extensionReconciliation.js', 'only a teacher\'s attendance correction reconciles extensions'],
  ['src/platform/authoring/lessonPublishingIntent.js', 'only Assignment Review reads it'],
  ['src/platform/resources/teacherWorksheetEligibility.js', 'only a teacher\'s worksheet export reads it'],
  ['src/platform/classroom/automaticClassroomPublishing.js', 'only a teacher publishes to Classroom'],
  ['src/platform/preflight/assignmentAuthoringState.js', 'Home reads only the state names (preflight/authoringStates.js)'],
  ['src/platform/student/questionAlignmentInfo.js', 'the navigator reads only questionAssessmentFramework'],
  ['src/platform/ccmr/assessmentStandardReferences.js', 'the standard references belong to the alignment panel'],
  // Operations on polynomials: the Recovery families joined the first load,
  // so more teacher-only modules left it.
  ['src/services/testCycleService.js', 'only the Action Center lists Test Cycle records (teacher kit)'],
  ['src/platform/teacher/testCycleActionProjection.js', 'only the Action Center projects Test Cycle actions (teacher kit)'],
  ['src/platform/teacher/studentSupportStore.js', 'only a teacher reads or records support history (teacher kit)'],
  ['src/platform/teacher/liveAttendance.js', 'App reads only the event kind (teacher/liveAttendanceEventKind.js)'],
  ['src/platform/attendance/attendanceHistory.js', 'App reads only the event kind (functions/shared/attendanceDay.mjs)'],
  ['src/platform/assessment/assessmentRecovery.js', 'the DOL recovery builders are teacher actions (teacher kit); a student reads assessment/studentRecoverySummary.js'],
  // Dividing polynomials: its Recovery families joined the first load too.
  ['src/app/teacher/feedbackReleaseHold.js', 'only a teacher releases assessment feedback (teacher kit)'],
  ['src/app/teacher/feedbackReleaseControls.js', 'only a teacher releases assessment feedback (teacher kit)'],
  ['src/platform/attendance/absencePolicy.js', 'only the teacher\'s attendance tools read it (attendanceHistory.js, extensionReconciliation.js)'],
  ['src/platform/classroom/classroomTopicNaming.js', 'only a teacher publishes to Classroom (teacher kit); the Classroom Manager loads its own'],
  ['src/platform/classroom/teacherTopicStyle.js', 'a teacher\'s saved Classroom topic style is read by the teacher kit and the Classroom Manager only (TT07)'],
  ['src/platform/teacher/studentSupportSignals.js', 'App reads only the event kinds (teacher/supportEventKinds.js) and the live rapid-correct summary (teacher/rapidCorrectness.js)'],
  ['src/platform/path/weeklyPathProgressRefresh.js', 'only a teacher\'s screens keep weekly Path completion fresh (teacher kit)'],
  ['src/app/teacher/needsAttentionInputs.js', 'only a teacher\'s Home builds the needs-attention queue (teacher kit)'],
  ['src/app/teacher/weeklyPathProgress.js', 'only a teacher\'s screens follow weekly Path completion (teacher kit)'],
]) {
  test(`${path.basename(file)} is not in the first load: ${why}`, () => {
    const key = path.join(repo, file);
    assert.ok(!graph.has(key), `${file} is in the first load: ${graph.has(key) ? chainTo(graph, key) : ''}`);
  });
}

// The names App reads from small modules of their own are the values the full
// modules (and, for live attendance, the server's day rules) use.
test('the event kinds and the rapid-correct summary are the same from their own modules', async () => {
  const [liveKind, attendanceDay, liveAttendance, kinds, rapid, signals] = await Promise.all([
    import('../../src/platform/teacher/liveAttendanceEventKind.js'),
    import('../../functions/shared/attendanceDay.mjs'),
    import('../../src/platform/teacher/liveAttendance.js'),
    import('../../src/platform/teacher/supportEventKinds.js'),
    import('../../src/platform/teacher/rapidCorrectness.js'),
    import('../../src/platform/teacher/studentSupportSignals.js'),
  ]);
  assert.equal(liveKind.LIVE_ATTENDANCE_EVENT_KIND, attendanceDay.LIVE_ATTENDANCE_EVENT_KIND, 'the server\'s live-attendance kind');
  assert.equal(liveKind.LIVE_ATTENDANCE_EVENT_KIND, liveAttendance.LIVE_ATTENDANCE_EVENT_KIND);
  assert.equal(signals.SUPPORT_EVENT_KIND, kinds.SUPPORT_EVENT_KIND);
  assert.equal(signals.SUPPORT_EVENT_STAGE, kinds.SUPPORT_EVENT_STAGE);
  assert.equal(signals.summarizeRapidCorrectness, rapid.summarizeRapidCorrectness);
  assert.equal(signals.rapidCorrectThresholdSeconds, rapid.rapidCorrectThresholdSeconds);
  // Since the App split the code that names an event kind is in a teacher's
  // controls (createPathPacingControls, createAttendanceExtensionControls):
  // every module of App's that names one still takes it from the small module.
  const kindReaders = ['src/App.jsx', ...appModulePaths()].filter((file) => /\bSUPPORT_EVENT_(?:KIND|STAGE)\b/.test(executableSource(read(file))));
  for (const factory of ['createPathPacingControls', 'createAttendanceExtensionControls']) {
    assert.ok(kindReaders.includes(teacherControlPaths()[factory]), `${factory} no longer names an event kind`);
    assert.match(teacherControlsSource(factory), /^import \{ SUPPORT_EVENT_KIND, SUPPORT_EVENT_STAGE \} from '\.\.\/\.\.\/\.\.\/platform\/teacher\/supportEventKinds\.js';$/m);
  }
  for (const file of kindReaders) {
    assert.match(read(file), /^import \{ SUPPORT_EVENT_KIND, SUPPORT_EVENT_STAGE \} from '(?:\.\/|(?:\.\.\/)+)platform\/teacher\/supportEventKinds\.js';$/m, file);
    assert.doesNotMatch(executableSource(read(file)), /studentSupportSignals/, file);
  }
  assert.match(app, /^import \{ summarizeRapidCorrectness \} from '\.\/platform\/teacher\/rapidCorrectness\.js';$/m);
});

// The kit is one request per page; once here, every later reader gets it at
// once; a failed load is forgotten (a reload is what recovers: the browser
// caches a failed dynamic import per URL).
test('the teacher kit loads once, is handed out at once after that, and exports what App calls', async () => {
  const loader = await import('../../src/app/teacher/teacherKitLoader.js');
  assert.equal(loader.loadedTeacherKit(), null, 'nothing is loaded until someone asks');
  const first = loader.loadTeacherKit();
  assert.equal(loader.loadTeacherKit(), first, 'a second caller shares the first request');
  const kit = await first;
  assert.equal(loader.loadedTeacherKit(), kit);
  const loaderSource = executableSource(read('src/app/teacher/teacherKitLoader.js'));
  assert.match(loaderSource, /pending = import\('\.\/teacherKit\.js'\)\.then\(\s*\(kit\) => \{ loaded = kit; return kit; \},\s*\(error\) => \{ pending = null; throw error; \},\s*\);/);
  // Every kit member App uses is called through the kit, never as a bare name
  // (App.jsx is .jsx: no test imports it, and a call with no import is a
  // ReferenceError that passes every other check).
  // Since the App split a teacher's controls (src/app/teacher/controls) call
  // the kit too, with the teacherKit / requireTeacherKit App hands them: App's
  // uses are counted across App and those modules.
  const callerCode = [appCode, ...appModulePaths().map((file) => executableSource(read(file)))].join('\n');
  const used = [...callerCode.matchAll(/(?:teacherKit\.|requireTeacherKit\(\)\.)(\w+)\(/g)].map((match) => match[1]);
  // Every destructuring of the kit, not only the first: from requireTeacherKit(),
  // or from teacherKit after a handler has checked it loaded.
  const destructured = [...callerCode.matchAll(/const \{ ([\w, ]+) \} = (?:requireTeacherKit\(\)|teacherKit);/g)].flatMap((match) => match[1].split(', '));
  const members = [...new Set([...used, ...destructured])].sort();
  assert.deepEqual(members, Object.keys(kit).sort(), 'App uses exactly the kit\'s members, through the kit');
  for (const name of members) {
    assert.equal(typeof kit[name], 'function', `${name} is a function of the kit`);
    assert.doesNotMatch(callerCode, new RegExp(`^import [^;]*\\b${name}\\b[^;]*;$`, 'm'), `App imports ${name} statically again`);
  }
});

test('App loads the kit for a teacher, never hands it to one who has left, and says a failed load', () => {
  assert.match(app, /^import \{ loadTeacherKit, loadedTeacherKit, prefetchTeacherWorkspace \} from '\.\/app\/teacher\/teacherKitLoader\.js';$/m);
  assert.match(appCode, /const \[teacherKit, setTeacherKit\] = useState\(loadedTeacherKit\);/);
  const effect = region(appCode, 'const [teacherKitError, setTeacherKitError] = useState(null);', '}, [user?.role, teacherKit]);', 'teacher kit effect');
  assert.match(effect, /if \(user\?\.role !== 'teacher' \|\| teacherKit\) return undefined;/, 'only a teacher loads it');
  assert.match(effect, /let stopped = false;[\s\S]*loadTeacherKit\(\)\s*\.then\(\(kit\) => \{ if \(!stopped\) setTeacherKit\(kit\); \}\)/);
  assert.match(effect, /\.catch\(\(error\) => \{\s*console\.error\('The teacher workspace could not load:', error\);\s*if \(!stopped\) setTeacherKitError\(error\);\s*\}\);/);
  assert.match(effect, /return \(\) => \{ stopped = true; \};/);
  assert.match(effect, /prefetchTeacherWorkspace\(\);/, 'the screen\'s chunk is fetched alongside the kit, not after it');
  // The screen renders only with the kit; a failure reaches AppErrorBoundary
  // (the shape is pinned in appShellSplit.test.mjs).
  const branch = region(appCode, "if (user.role === 'teacher') {", '<TeacherWorkspace', 'teacher branch');
  assert.match(branch, /if \(teacherKitError\) throw teacherKitError;\s*if \(!teacherKit\) \{\s*return <SessionGate authStatus="loading"/);
  // A call that somehow comes without the kit says so, inside the caller's own
  // error handling, instead of a bare TypeError.
  assert.match(appCode, /const requireTeacherKit = \(\) => \{\s*if \(!teacherKit\) throw new Error\('The teacher workspace has not finished loading\. Try again in a moment\.'\);\s*return teacherKit;\s*\};/);
});

// Both projections are computed with the kit, and recomputed when it arrives.
test('the needs-attention queue and the Action Center wait for the kit (and the Action Center for its model), and rebuild when they arrive', () => {
  // Since the App split the queue is a memo of useTeacherAnalytics and the
  // Action Center's three are memos of useTeacherActionCenterData; App hands
  // each hook the kit it holds in state (and the Action Center its model).
  const analyticsCode = executableSource(positionalHookSource('useTeacherAnalytics'));
  const actionCenterCode = executableSource(positionalHookSource('useTeacherActionCenterData'));
  assert.ok(positionalHookSeam('useTeacherAnalytics').passed.includes('teacherKit'));
  assert.ok(positionalHookSeam('useTeacherActionCenterData').passed.includes('teacherKit'));
  const queue = region(analyticsCode, 'const needsAttentionQueue = useMemo(() => {', '\n  ]);', 'needs-attention memo');
  assert.match(queue, /if \(!teacherKit \|\| !\['home', 'classesWorkspace', 'actionCenter'\]\.includes\(teacherTab\)\) return \[\];/);
  assert.match(queue, /return teacherKit\.buildNeedsAttentionQueue\(\{/);
  assert.match(queue, /\bteacherKit,\s*$/, 'the memo depends on the kit');
  // The Action Center's own items are not the kit's: its model
  // (platform/teacher/teacherActionCenter.js) is used only while the Action
  // Center is open, so it loads then, not before a teacher's Home draws. App
  // holds it in state; the items wait for it and rebuild when it arrives.
  const items = region(actionCenterCode, 'const teacherActionItems = useMemo(() => {', '\n  const currentTeacherActionOpenCount', 'action items memo');
  assert.match(items, /if \(!actionCenterModel \|\| teacherWorkspaceMode !== 'teacher' \|\| teacherTab !== 'actionCenter'\) return \[\];/);
  assert.match(items, /return actionCenterModel\.buildTeacherActionItems\(\{/);
  assert.match(items, /\}, \[actionCenterModel, /, 'the memo depends on the model');
  assert.match(actionCenterCode, /if \(actionCenterModel \|\| teacherWorkspaceMode !== 'teacher' \|\| teacherTab !== 'actionCenter'\) return undefined;\s*let cancelled = false;\s*import\('\.\.\/\.\.\/platform\/teacher\/teacherActionCenter\.js'\)\s*\.then\(\(model\) => \{ if \(!cancelled\) setActionCenterModel\(model\); \}\)/, 'loaded when the Action Center opens');
  assert.match(actionCenterCode, /const currentTeacherActionOpenCount = actionCenterModel \? actionCenterModel\.openTeacherActionCount\(teacherActionItems\) : 0;/);
  assert.doesNotMatch(executableSource(readFileSync(path.join(repo, 'src/app/teacher/teacherKit.js'), 'utf8')), /teacherActionCenter\.js/, 'the kit does not carry it');
  // The Action Center's grade-transfer units (their saved state loads with the
  // first load's grade-transfer store, which rewards use too). The projection
  // is not the kit's either: it rides with the model (next test), so the memo
  // waits for the model, says grade exports are still being checked until it
  // is here, and rebuilds when it arrives.
  const scope = region(actionCenterCode, 'const actionGradeScope = useMemo(() => {', '\n  const actionReturnCheckIns', 'grade-transfer scope memo');
  assert.match(scope, /if \(teacherWorkspaceMode !== 'teacher' \|\| teacherTab !== 'actionCenter'\) \{\s*return \{ units: \[\], authorizedClassIds: \[\] \};/);
  assert.match(scope, /if \(!actionCenterModel\) return \{ units: \[\], authorizedClassIds: \[\], loading: true \};/, 'still being checked while the code loads');
  assert.match(scope, /return actionCenterModel\.projectGradeTransferUnits\(\{/);
  assert.doesNotMatch(scope, /teacherKit/, 'the kit no longer carries the projection');
  assert.match(scope, /\}, \[actionCenterModel, /, 'the memo depends on the model');
  // "No classes" is an answer only once the projection that names them has
  // loaded: before that the export history stays not-loaded (null), so the
  // rows are never projected without their history when the classes arrive.
  const history = region(actionCenterCode, 'const classIds = actionGradeScope.authorizedClassIds;', 'loadTeacherGradeTransferState({ classIds })', 'history load');
  const notLoaded = history.indexOf('if (!actionCenterModel) { setActionGradeSnapshots(null); setActionPracticePasses(null); return undefined; }');
  const noClasses = history.indexOf('if (!classIds.length) { setActionGradeSnapshots([]); setActionPracticePasses(new Set()); return undefined; }');
  assert.ok(notLoaded > 0 && noClasses > notLoaded, 'the history waits for the model before it reads "no classes" as an answer');
  assert.match(actionCenterCode, /actionGradeScope\.authorizedClassIds\.join\('\|'\), teacherWorkspaceMode, teacherPreviewRuntimeActive, teacherTab, Boolean\(actionCenterModel\)\]\);/, 'and asks again when the model arrives');
  // Its return check-ins are the kit's too.
  const returns = region(actionCenterCode, 'const actionReturnCheckIns = useMemo(() => {', '\n  const teacherActionItems', 'return check-ins memo');
  assert.match(returns, /if \(!teacherKit \|\| teacherWorkspaceMode !== 'teacher' \|\| teacherTab !== 'actionCenter'\) return \[\];/);
  assert.match(returns, /teacherKit\.resolveReturnCheckIns\(\{/);
  assert.match(returns, /\}, \[teacherKit, /, 'the memo depends on the kit');
  // Since the App split the correction is createAttendanceExtensionControls',
  // which App hands requireTeacherKit. Its two reconciliation helpers are
  // loaded by the correction itself, not with a teacher's first page either.
  const attendance = executableSource(teacherControlsSource('createAttendanceExtensionControls'));
  assert.ok(teacherControlsSeam('createAttendanceExtensionControls').parameters.includes('requireTeacherKit'));
  const reconcile = region(attendance, 'const reconcileAttendanceExtensions = async (event, record) => {', 'const handleKeepAttendanceExtension', 'the correction');
  const load = reconcile.indexOf("const { buildStudentExtensionPatch, reconcileAssignmentExtensionsForCorrection } = await import('../../../platform/attendance/extensionReconciliation.js');");
  assert.ok(load >= 0, 'the correction imports the helpers when it runs');
  assert.ok(load < reconcile.indexOf('reconcileAssignmentExtensionsForCorrection({') && load < reconcile.indexOf('buildStudentExtensionPatch({'), 'before either is called');
  assert.doesNotMatch(read('src/app/teacher/teacherKit.js'), /extensionReconciliation/, 'the kit no longer carries them');
});

test('the grade-export projection is not in a teacher\'s first load: it rides with the Action Center\'s model', async () => {
  const teacherGraph = teacherFirstLoadGraph();
  assert.ok(teacherGraph.has(path.join(repo, 'src/app/teacher/teacherKit.js')) && teacherGraph.has(path.join(repo, 'src/TeacherHome.jsx')), 'the walk reaches a teacher\'s Home (so an absence means something)');
  for (const file of [
    'src/platform/gradeTransfer/gradeTransferProjection.js',
    'src/platform/gradeTransfer/gradeTransferModel.js',
    'functions/shared/teamsImportFile.mjs',
    'src/platform/teacher/teacherActionCenter.js',
  ]) {
    const full = path.join(repo, file);
    assert.ok(!teacherGraph.has(full), `${file} is in a teacher's first load again: ${chainTo(teacherGraph, full)}`);
  }
  // The model hands on the one projection, not a copy.
  const projection = await import('../../src/platform/gradeTransfer/gradeTransferProjection.js');
  const model = await import('../../src/platform/teacher/teacherActionCenter.js');
  assert.equal(model.projectGradeTransferUnits, projection.projectGradeTransferUnits);
  const kit = await (await import('../../src/app/teacher/teacherKitLoader.js')).loadTeacherKit();
  assert.equal(kit.projectGradeTransferUnits, undefined, 'the kit no longer carries it');
});

test('the authoring states and the exam-practice rule are the same values from their new homes', async () => {
  const { AUTHORING_STATES } = await import('../../src/platform/preflight/authoringStates.js');
  const authoring = await import('../../src/platform/preflight/assignmentAuthoringState.js');
  assert.equal(authoring.AUTHORING_STATES, AUTHORING_STATES, 'one frozen object, re-exported');
  assert.match(read('src/platform/assignments/assignmentAvailability.js'), /^import \{ AUTHORING_STATES \} from '\.\.\/preflight\/authoringStates\.js';$/m);

  const framework = await import('../../src/platform/student/questionAssessmentFramework.js');
  const alignment = await import('../../src/platform/student/questionAlignmentInfo.js');
  assert.equal(alignment.questionAssessmentFramework, framework.questionAssessmentFramework, 'one function, re-exported');
  // The caller is the open assignment's workspace, createAssignmentWorkspaceView's
  // (src/app/student/assignmentWorkspaceView.jsx) since the App split (slice 7):
  // it imports the small module, never the alignment panel's.
  const workspace = appFactorySource('createAssignmentWorkspaceView');
  assert.match(workspace, /^import \{ questionAssessmentFramework \} from '\.\.\/\.\.\/platform\/student\/questionAssessmentFramework\.js';$/m);
  assert.match(executableSource(workspace), /\bquestionAssessmentFramework\(questions\[index\] \|\| \{\}\)/);
  const sat = { assessmentContext: { examStyle: true, framework: 'digitalSAT' }, alignments: [{ framework: 'digitalSAT', domainId: 'algebra' }] };
  assert.deepEqual(framework.questionAssessmentFramework(sat), { framework: 'digitalSAT', domainId: 'algebra', examStyle: true });
  assert.deepEqual(framework.questionAssessmentFramework({ assessmentContext: { examStyle: true, framework: 'digitalSAT' } }), { framework: null, domainId: '', examStyle: false });
});

// Support evidence is a student record. Imported with App, every write goes
// straight into Firestore's durable queue (src/firebase.js persistentLocalCache),
// offline or in a tab older than the last deploy. Loaded on demand, a write
// made before the chunk arrived was dropped instead (tried in first load 2 and
// reverted). It stays static in App and in the engagement ledger.
test('the support-evidence store stays in the first load, so evidence is never dropped before it loads', () => {
  const key = path.join(repo, 'src/platform/supportEvidence/supportEvidenceStore.js');
  assert.ok(graph.has(key), 'the support-evidence store left the first load: a write before its chunk arrives would be dropped');
  assert.match(app, /^import \{ recordStudentSupportEvidence as saveStudentSupportEvidence \} from '\.\/platform\/supportEvidence\/supportEvidenceStore\.js';$/m);
  const hook = executableSource(read('src/platform/supportEvidence/useEngagementLedger.js'));
  assert.match(hook, /^import \{ recordEngagementMinute \} from '\.\/supportEvidenceStore\.js';$/m);
  assert.doesNotMatch(appCode + hook, /import\(['"][^'"]*supportEvidenceStore/, 'no on-demand load of the store');
});
