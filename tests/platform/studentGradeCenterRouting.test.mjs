import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  classroomLaunchTarget,
  parseClassroomLaunchSearch,
} from '../../src/platform/classroom/classroomLaunchRoute.js';
import {
  STUDENT_ROUTE_STATE_KEY,
  normalizeStudentRoute,
  readStudentRouteState,
  studentRouteKey,
} from '../../src/platform/student/browserHistory.js';
import { assertCapability, region } from './helpers/sourceContract.mjs';
import { importsComponent } from './helpers/componentImport.mjs';
import { appFactorySeam, appFactorySource, positionalHookSource, teacherControlsSource, teacherWorkspaceSource } from './helpers/appScreens.mjs';
import { asShipped } from './helpers/newStudentScreens.mjs';

const app = fs.readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8');
const lazyScreens = asShipped(fs.readFileSync(new URL('../../src/app/lazyScreens.js', import.meta.url), 'utf8'));
const gradeCenter = fs.readFileSync(
  new URL('../../src/components/student/StudentGradeCenter.jsx', import.meta.url),
  'utf8',
);
const resultScreen = fs.readFileSync(
  new URL('../../src/components/student/StudentAssignmentResult.jsx', import.meta.url),
  'utf8',
);
const dashboard = fs.readFileSync(
  new URL('../../src/components/student/StudentDashboardView.jsx', import.meta.url),
  'utf8',
);

const assignment = {
  id: 'lesson-1',
  schemaVersion: 5,
  dueAt: '2026-09-01T12:00:00.000Z',
  lateDueAt: '2026-09-02T12:00:00.000Z',
  sections: [
    { id: 'warmup', role: 'warmup', questions: [{ id: 'w1' }] },
    { id: 'classwork', role: 'classwork', questions: [{ id: 'c1' }] },
    { id: 'dol', role: 'dol', questions: [{ id: 'd1' }] },
  ],
};

const OPEN = Date.parse('2026-09-01T09:00:00.000Z');
const CLOSED = Date.parse('2026-09-05T09:00:00.000Z');

/* 4. A CLOSED CLASSROOM LINK LANDS ON THE RESULT, NOT A DEAD WORK SCREEN. */

test('a closed whole-assignment Classroom link stops on the recorded result', () => {
  const target = classroomLaunchTarget({
    assignment,
    launch: parseClassroomLaunchSearch('?launch=lesson-1&classroomCourse=course-7&classroomPublication=pub-9'),
    nowValue: CLOSED,
  });

  assert.equal(target.showFrozenReportFirst, true, 'a closed link must not open the editable workspace');
  assert.equal(target.practiceAvailable, true);
  // A whole-assignment post has no section to confine practice to.
  assert.equal(target.sectionKey, 'whole');
  assert.equal(target.isSectionLaunch, false);
  // The Classroom launch target is preserved for the result screen.
  assert.equal(target.courseId, 'course-7');
  assert.equal(target.publicationId, 'pub-9');
  assert.equal(target.assignmentId, 'lesson-1');
});

test('a closed split-section Classroom link stops on the result and keeps section-only practice', () => {
  const target = classroomLaunchTarget({
    assignment,
    launch: parseClassroomLaunchSearch('?launch=lesson-1&classroomSection=dol'),
    nowValue: CLOSED,
  });

  assert.equal(target.showFrozenReportFirst, true);
  assert.equal(target.sectionKey, 'dol');
  assert.equal(target.isSectionLaunch, true);
  assert.deepEqual(target.questionIndices, [2]);
});

/* 5. AN OPEN LINK STILL GOES STRAIGHT TO WORK. */

test('an open Classroom link still routes into the work screen at the requested section', () => {
  const whole = classroomLaunchTarget({
    assignment,
    launch: parseClassroomLaunchSearch('?launch=lesson-1'),
    nowValue: OPEN,
  });
  assert.equal(whole.showFrozenReportFirst, false);
  assert.equal(whole.practiceAvailable, false);

  const section = classroomLaunchTarget({
    assignment,
    launch: parseClassroomLaunchSearch('?launch=lesson-1&classroomSection=dol'),
    nowValue: OPEN,
  });
  assert.equal(section.showFrozenReportFirst, false);
  assert.equal(section.questionIndex, 2, 'the link still opens at its own section');
  // An open section link is an entrance, not a cage: the workspace is not
  // hard-filtered while the assignment is still live.
  assert.equal(section.isSectionLaunch, false);
});

test('App routes by the launch decision rather than re-deciding it at the call site', () => {
  const launchEffect = region(
    app,
    'const target = classroomLaunchTarget({',
    'setPendingClassroomLaunch(null)',
    'Classroom launch effect',
  );
  assert.match(launchEffect, /if \(target\.showFrozenReportFirst\)/);
  assert.match(launchEffect, /setActiveView\('assignmentResult'\)/);
  assert.match(launchEffect, /startAssignment\(target\.assignmentId/);
});

/* 6. THE BACK STACK: HOME -> GRADES -> RESULT -> PRACTICE. */

test('every student grade surface is its own browser history entry', () => {
  const home = { surface: 'dashboard', dashboardMode: 'assignments' };
  const grades = { surface: 'dashboard', dashboardMode: 'grades' };
  const result = { surface: 'assignmentResult', assignmentId: 'lesson-1', sectionKey: 'dol', origin: 'grades' };
  const practice = { surface: 'assignment', assignmentId: 'lesson-1', questionIndex: 2 };

  const keys = [home, grades, result, practice].map(studentRouteKey);
  assert.equal(new Set(keys).size, 4, 'four screens must produce four distinct history entries');
  assert.deepEqual(keys, [
    'dashboard:assignments',
    'dashboard:grades',
    'assignmentResult:lesson-1:dol:grades',
    'assignment:lesson-1:2',
  ]);
});

test('an assignment-result history entry round-trips its assignment and Classroom section', () => {
  // The entry gained `origin` when the Assignments Center landed: the same
  // result is reachable from two lists and the entry has to remember which.
  assert.deepEqual(
    normalizeStudentRoute({ surface: 'assignmentResult', assignmentId: ' lesson-1 ', sectionKey: 'DOL', origin: 'grades' }),
    { surface: 'assignmentResult', assignmentId: 'lesson-1', sectionKey: 'DOL', origin: 'grades' },
  );
  // An entry written before origins existed still restores, as Assignments.
  assert.deepEqual(
    readStudentRouteState({
      [STUDENT_ROUTE_STATE_KEY]: { surface: 'assignmentResult', assignmentId: 'lesson-1', sectionKey: '' },
    }),
    { surface: 'assignmentResult', assignmentId: 'lesson-1', sectionKey: '', origin: 'assignments' },
  );
  // An unknown surface must degrade to the dashboard rather than throwing a
  // student out of the app on a stale history entry.
  assert.equal(normalizeStudentRoute({ surface: 'nonsense' }).surface, 'dashboard');
});

test('App pushes and restores the assignment-result entry on Back and Forward', () => {
  // Since the App split the route memo and the popstate restore are
  // useStudentBrowserHistory's, which App calls once, by position.
  const history = positionalHookSource('useStudentBrowserHistory');
  const routeMemo = region(history, 'const studentBrowserRoute = useMemo(', 'useEffect(', 'student browser route');
  assert.match(routeMemo, /surface: 'assignmentResult'/);
  assert.match(routeMemo, /activeView === 'assignmentResult'/);

  const restore = region(history, 'const restoreFromBrowserHistory', "window.addEventListener('popstate'", 'popstate restore');
  assert.match(restore, /route\.surface === 'assignmentResult'/);
  assert.match(restore, /setActiveView\('assignmentResult'\)/);
  assert.match(restore, /setActiveClassroomSectionKey\(route\.sectionKey/);
});

test('the visible in-app Back control returns result-launched practice to Assignment Result', () => {
  // Since the App split startAssignment is createStudentNavigation's, which
  // App hands the result route's setter.
  assert.ok(appFactorySeam('createStudentNavigation').parameters.includes('setAssignmentResultRoute'), 'App hands the start the result route\'s setter');
  const start = region(appFactorySource('createStudentNavigation'), 'const startAssignment = ', 'const openStudentGradeCenter', 'startAssignment');
  assert.match(start, /if \(!options\?\.returnToResult\) setAssignmentResultRoute\(null\)/);

  // Since the App split (slice 7), createAssignmentWorkspaceView owns the
  // workspace's leave control; App hands it the result route.
  assert.ok(appFactorySeam('createAssignmentWorkspaceView').parameters.includes('assignmentResultRoute'), 'App hands the workspace view the result route');
  const leave = region(appFactorySource('createAssignmentWorkspaceView'), 'const returnsToAssignmentResult = ', '// While the Warm-Up challenge is live', 'assignment leave routing');
  assert.match(leave, /assignmentResultRoute\?\.assignmentId === activeAssignmentId/);
  assert.match(leave, /setActiveView\('assignmentResult'\)/);
  assert.match(leave, /Back to Results/);

  const resultRender = region(app, '<StudentAssignmentResult', '/>', 'Assignment Result render');
  assert.match(resultRender, /returnToResult: true/);
});

test('Grades is reachable from Home, and Home is reachable from Grades', () => {
  // Home's per-destination buttons became one shared StudentGlobalNav, so the
  // capability is now "Home renders the nav, and the nav offers Grades" rather
  // than a hand-written onOpenGrades handler on the dashboard.
  assertCapability(
    dashboard,
    [/<StudentGlobalNav/],
    'Home must render the shared student navigation.',
  );
  assert.match(app, /onNavigate=\{navigateStudent\}/);

  // Since the App split navigateStudent and the openers are
  // createStudentNavigation's; App takes navigateStudent from its one call.
  const navigation = appFactorySource('createStudentNavigation');
  assert.ok(appFactorySeam('createStudentNavigation').taken.includes('navigateStudent'), 'App takes navigateStudent from the factory');
  const navigate = region(navigation, 'const navigateStudent = ', 'const openStudentAssignmentResult', 'navigateStudent');
  assert.match(navigate, /STUDENT_DESTINATION\.GRADES.*openStudentGradeCenter/s);

  const openGradeCenter = region(navigation, 'const openStudentDashboardMode = ', 'const navigateStudent', 'openStudentDashboardMode');
  assert.match(openGradeCenter, /setStudentDashboardMode\(mode\)/);
  assert.match(openGradeCenter, /setActiveView\('dashboard'\)/);

  // The way back to Home is the shared nav (NAV-20): Grades renders it with
  // App's navigateStudent, Home is one of its phone-primary places, and
  // navigateStudent opens Home for it.
  assertCapability(
    gradeCenter,
    [/<StudentGlobalNav\s+current=\{STUDENT_DESTINATION\.GRADES\}\s+onNavigate=\{onNavigate\}/],
    'The Grade Center must offer a route back to Home.',
  );
  const phonePrimary = region(fs.readFileSync(new URL('../../src/platform/student/navigationModel.js', import.meta.url), 'utf8'), 'export const STUDENT_PHONE_PRIMARY = Object.freeze([', ']);', 'phone primary');
  assert.match(phonePrimary, /STUDENT_DESTINATION\.HOME/);
  // Home is navigateStudent's last case: every other destination returned earlier.
  assert.match(navigate, /\n\s*return openStudentDashboardMode\('assignments'\);\s*\n\s*\};/);
});

test('the Assignment Result screen can always reach the full Grade Center', () => {
  assertCapability(
    resultScreen,
    [/View All Grades/],
    'A closed Classroom deep link must not strand a student on one assignment.',
  );
  assert.match(resultScreen, /onViewAllGrades\?\.\(\)/);
  const appResult = region(app, '<StudentAssignmentResult', '/>', 'Assignment Result render');
  assert.match(appResult, /onViewAllGrades=\{openStudentGradeCenter\}/);
});

test('the result screen reads the Grade Center entry rather than recomputing a grade', () => {
  // The student result route itself: `activeView === 'assignmentResult'` alone
  // first matches an unrelated effect near the top of App.jsx.
  const appResult = region(app, "if (user.role === 'student' && activeView === 'assignmentResult' && assignmentResultRoute) {", '<StudentAssignmentResult', 'result branch');
  assert.match(appResult, /findGradeCenterEntry\(studentGradeCenterNow\(\), assignmentResultRoute\.assignmentId\)/);
  // The screen renders what it was handed; it imports no grade math.
  assert.doesNotMatch(resultScreen, /splitGrade|calculateGrade|weightedQuestionTotals/);
});

test('App imports every student grade module it calls', () => {
  // A free identifier in App.jsx is a runtime ReferenceError that lint, the
  // build and every other test in this suite would miss.
  for (const [identifier, from, controls] of [
    ['buildStudentGradeCenter', 'platform/student/studentGradeCenterModel.js'],
    ['findGradeCenterEntry', 'platform/student/studentGradeCenterModel.js'],
    ['normalizeGradingPeriodSettings', 'platform/student/gradingPeriods.js'],
    // Since the App split the bulk move that calls it is
    // createAssignmentLibraryControls' (the teacher kit): imported where it is called.
    ['gradingPeriodAssignmentPatch', 'platform/student/gradingPeriods.js', 'createAssignmentLibraryControls'],
    ['GRADING_PERIOD_SETTINGS_DOC', 'platform/student/gradingPeriods.js'],
    ['StudentGradeCenter', 'components/student/StudentGradeCenter.jsx'],
    ['StudentAssignmentResult', 'components/student/StudentAssignmentResult.jsx'],
  ]) {
    const escapedFrom = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (controls) {
      const owner = teacherControlsSource(controls);
      assert.match(owner, new RegExp(`^import \\{[^}]*\\b${identifier}\\b[^}]*\\} from '\\.\\.\\/\\.\\.\\/\\.\\.\\/${escapedFrom}';$`, 'm'), `${identifier} must be imported from ${from} by ${controls}`);
      assert.match(owner.replace(/^import [^;]*;$/gm, ''), new RegExp(`${identifier}\\(`), `${identifier} must actually be used`);
      assert.doesNotMatch(app, new RegExp(`\\b${identifier}\\b`), `${identifier} is called in App.jsx, which no longer imports it`);
      continue;
    }
    const staticImport = new RegExp(`${identifier}[\\s\\S]{0,400}?from '\\.\\/${escapedFrom}'`);
    // Lazily: declared in app/lazyScreens.js (the App split; a student screen
    // since PF01, `studentScreen`, with its own boundary) and imported from
    // there by App.
    const lazyImport = new RegExp(`export const ${identifier} = (?:lazy|studentScreen)\\(\\(\\) => import\\('\\.\\.\\/${escapedFrom}'\\)[,)]`);
    const fromLazyScreens = new RegExp(`\\b${identifier},\\n[\\s\\S]*?\\} from '\\.\\/app\\/lazyScreens\\.js'`);
    assert.ok(staticImport.test(app) || (lazyImport.test(lazyScreens) && fromLazyScreens.test(app)), `${identifier} must be statically or lazily imported from ${from}`);
    assert.match(app, new RegExp(`<${identifier}[\\s>]|${identifier}\\(|${identifier}\\)`), `${identifier} must actually be used`);
  }
  // Marking periods are set on the teacher's screen, its own module since G2.
  assert.ok(importsComponent('src/app/teacher/TeacherWorkspace.jsx', 'MarkingPeriodSettings', 'src/components/teacher/MarkingPeriodSettings.jsx'));
  assert.match(teacherWorkspaceSource(), /<MarkingPeriodSettings[\s>]/);
});
