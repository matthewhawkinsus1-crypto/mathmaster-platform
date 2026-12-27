/*
 * ONE ASSIGNMENT, FROM ANYWHERE — AND EVERY ROUTE OUT ARRIVES WITH ITS CONTEXT.
 *
 * The Assignment Hub (components/teacher/AssignmentHub.jsx) is the teacher's
 * way into an assignment's world from every screen an assignment appears on.
 * Nothing renders React here, so these are source contracts: they pin that the
 * screens are wired to the hub, that the hub's controls go through the same
 * App.jsx handlers every other surface uses (which confirm before writing),
 * and that each hand-off carries the class and assignment it came from.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { importsComponent } from './helpers/componentImport.mjs';
import { teacherControlsSource, teacherWorkspaceSource } from './helpers/appScreens.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const app = read('src/App.jsx');
// Every screen below is the teacher's screen, its own module since G2. App
// keeps the handlers and hands each to it by name.
const teacherWorkspace = teacherWorkspaceSource();
const hub = executableSource(read('src/components/teacher/AssignmentHub.jsx'));

test('App renders the hub, imported, with the shared audited handlers', () => {
  // (G2: a teacher-only panel may come from lazyScreens.js, loaded on demand)
  assert.ok(importsComponent('src/app/teacher/TeacherWorkspace.jsx', 'AssignmentHub', 'src/components/teacher/AssignmentHub.jsx'));
  const mount = executableSource(region(teacherWorkspace, '<AssignmentHub', '/>', 'AssignmentHub mount'));
  for (const [prop, handler] of [
    ['onToggleWarmup', 'handleToggleWarmupForClass'],
    ['onToggleSectionAccess', 'handleToggleSectionAccessForClass'],
    ['onUnlockDOL', 'handleUnlockDOLForClass'],
    ['onGrantDOLAttempt', 'handleGrantDOLAttemptForClass'],
    ['onDolControl', 'handleDolControlForClass'],
  ]) {
    assert.match(mount, new RegExp(`${prop}: ${handler}`), `${prop} goes through ${handler}`);
    assert.match(app, new RegExp(`\\n {8}${handler}=\\{${handler}\\}\\n`), `App hands ${handler} over`);
  }
  assert.match(mount, /onOpenExport=\{\(scope\) => (?:handOff\.)?openGradeExport\(scope\)\}/);
  assert.match(mount, /onOpenGrades=\{\(classId, assignmentId\) => (?:handOff\.)?openGradebookFor\(classId, assignmentId\)\}/);
  assert.match(mount, /onOpenLive=\{\(classContext, assignmentId\) => openLiveFor\(classContext, assignmentId\)\}/);
});

test('every screen an assignment appears on can open its hub', () => {
  // Assignment cards: the title and the ⋮ menu.
  assert.match(teacherWorkspace, /onClick=\{\(\) => openAssignmentHub\(assignment\.id\)\}>\{assignment\.title\}<\/button>/);
  assert.match(teacherWorkspace, /\{ key: 'details', label: 'Open assignment details', onClick: \(\) => openAssignmentHub\(assignment\.id\) \}/);
  // Find palette: an assignment result opens the hub for its class.
  assert.match(teacherWorkspace, /openAssignmentHub\(result\.payload\.assignmentId, result\.payload\.classId \|\| null\)/);
  // Home, the class page, the student page, the gradebook bar and Grade Export.
  for (const [screen, wiring] of [
    ['TeacherHome', /onOpenAssignment=\{openAssignmentHub\}/],
    ['StudentsRoster', /onOpenAssignment=\{openAssignmentHub\}/],
    ['GradebookAssignmentBar', /onOpenAssignment=\{\(assignmentId\) => openAssignmentHub\(assignmentId, gradebookFilter\.classId \|\| null\)\}/],
    ['GradeTransferCenter', /onOpenAssignment=\{\(assignmentId, classId\) => openAssignmentHub\(assignmentId, classId\)\}/],
  ]) {
    const mount = region(teacherWorkspace, `<${screen}`, '/>', `${screen} mount`);
    assert.match(mount, wiring, `${screen} opens the hub`);
  }
});

test('Export grades from the hub arrives scoped to this class and this assignment', () => {
  assert.match(hub, /onOpenExport\(\{ classIds: classContext \? \[classContext\.classId\] : \[\], assignmentId: assignment\.id \}\)/);
  // Since the App split, createGradebookNavigation (the teacher kit) owns openGradeExport;
  // teacherControlsSource checks App calls it and takes its handlers by name.
  const openExport = executableSource(region(teacherControlsSource('createGradebookNavigation'), 'const openGradeExport = (', 'const openGradebookFor', 'openGradeExport'));
  assert.match(openExport, /setGradeExportScope\(\{ classIds: \(classIds \|\| \[\]\)\.filter\(Boolean\), assignmentId: assignmentId \|\| null, nonce: Date\.now\(\) \}\)/);
  assert.match(openExport, /setTeacherTab\('gradeTransfer'\)/);
});

test('on the live screens the hub loads this class\'s progress on request instead of showing zeros', () => {
  // Without grade records the hub never reports a class of zeros…
  // (hasPracticePass: a student excused from Practice by a Practice Pass is not "not finished".)
  assert.match(hub, /hasGradeRecords\s*\?\s*classGradeProgress\(\{ assignment, roster, hasGradeRecords, nameOf(, hasPracticePass)? \}\)\s*:\s*fetched\?\.students\s*\?\s*classGradeProgress\(\{ assignment, roster: fetched\.students, hasGradeRecords: true, nameOf(, hasPracticePass)? \}\)\s*:\s*null/);
  // …it offers to load them, and says how fresh they are once loaded.
  assert.match(hub, /onClick=\{loadGrades\}/);
  assert.match(hub, /const \{ students, notOpened \} = await onLoadClassGrades\(key\);/);
  assert.match(hub, /As of \{clock\(fetched\.at\)\}/);
});

test('a closed lesson leads with its grades; opening it again today is folded, not removed', () => {
  assert.match(hub, /const pastLesson = lifecycle\.isClosed;/);
  // The three core layers keep their order (a closed lesson leads with its
  // grades; a current one with today's controls). Layers added after them —
  // Supports & evidence — do not change what the hub leads with.
  assert.match(hub, /return pastLesson\s*\?\s*<>\{progressSection\}\{liveSection\}\{controls\}(\{\w+\})*<\/>\s*:\s*<>\{controls\}\{liveSection\}\{progressSection\}(\{\w+\})*<\/>;/);
  const controls = region(hub, 'const controls = classContext && (pastLesson ? (', 'const liveSection', 'hub controls');
  assert.match(controls, /<details className="tw-disclosure"[\s\S]*<AssignmentLessonRows[\s\S]*<\/details>/);
});

test('a student opened from the hub stacks on top of it, and Escape closes one layer at a time', () => {
  // Same z-index, so DOM order decides: the student drawer must come after.
  assert.ok(teacherWorkspace.indexOf('<StudentProfileDrawer') > teacherWorkspace.indexOf('<AssignmentHub'), 'student drawer renders after the hub');
  // The hub is the shared modal Dialog: Escape reaches it only when nothing
  // above handled the key and it is the topmost Dialog (a student drawer, also
  // a Dialog, closes first)…
  const dialog = read('src/ui/Dialog.jsx');
  // Topmost Dialog, not covered by a later non-Dialog modal, key not handled.
  assert.match(dialog, /const onTop = \(\) => isTopDialog\(token\) && !coveredByForeignModal\(dialog\);/);
  assert.match(dialog, /if \(handledInside \|\| !onTop\(\)\) return;/);
  const shell = region(hub, '<Dialog as="aside"', '\n', 'hub dialog');
  assert.match(shell, /ref=\{panelRef\}/);
  assert.match(shell, /onClose=\{closeIfTopLayer\}/);
  // …and a confirmation that is not a Dialog ("Close the DOL now?") is above it
  // by DOM order, so the hub stays open while the confirmation closes.
  const guard = region(hub, 'const closeIfTopLayer = () => {', '\n  };', 'hub top-layer guard');
  assert.match(guard, /if \(modals\.length && modals\[modals\.length - 1\] !== panelRef\.current\) return;\n\s*onCloseRef\.current\?\.\(\);/);
});

test('student -> assignment -> work, from the Students page and from the student drawer alike', () => {
  const list = executableSource(read('src/components/teacher/StudentAssignmentsList.jsx'));
  // The waiver for this student's Practice Pass rides along (see rewardsWiring).
  assert.match(list, /studentAssignmentProgress\(\{ student, assignment(, practicePassRedeemed: [^}]+)? \}\)/);
  assert.match(list, /onOpenAssignment\(assignment\.id, classId\)/);
  assert.match(list, /onOpenStudentWork\(classId, assignment\.id, student\.id\)/);
  const roster = read('src/components/teacher/StudentsRoster.jsx');
  const drawer = read('src/components/teacher/StudentProfileDrawer.jsx');
  for (const [name, source] of [['StudentsRoster', roster], ['StudentProfileDrawer', drawer]]) {
    assert.match(source, /import StudentAssignmentsList from '\.\/StudentAssignmentsList\.jsx';/, `${name} imports the shared list`);
    assert.match(executableSource(source), /<StudentAssignmentsList[\s\S]*?onOpenStudentWork=\{onOpenStudentWork\}/, `${name} renders it with the work route`);
  }
  const mount = executableSource(region(teacherWorkspace, '<StudentProfileDrawer', '/>', 'StudentProfileDrawer mount'));
  assert.match(mount, /studentRecord=\{profileDrawerStudent\}/);
  assert.match(mount, /onOpenStudentWork=\{\(classId, assignmentId, studentId\) => \{ setProfileDrawerStudentId\(null\); (?:handOff\.)?openGradebookFor\(classId, assignmentId, studentId\); \}\}/);
});
