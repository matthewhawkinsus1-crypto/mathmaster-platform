// THE NEW TEACHER VIEW, PHASE 1: THE SWITCH, THE FRAME AND HOME
// (docs/plans/2026-12-07-teacher-view-redesign.md).
//
// What must stay true while the classic view is the one the teacher relies on:
//   - the switch is off until this teacher turns it on, and is theirs alone;
//   - with it off, the workspace draws the classic sidebar, header, class bar
//     and Home, and asks for none of the new view's code;
//   - the new view reaches every screen the classic one does (no address
//     added, none lost);
//   - Home says who needs the teacher, and does not call a whole class
//     "needs you" at the bell.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import path from 'node:path';
import { chainTo, firstLoadGraph, repo, teacherFirstLoadGraph } from './helpers/firstLoadGraph.mjs';
import {
  NEW_TEACHER_VIEW_STORAGE_PREFIX, newTeacherViewStorageKey, readNewTeacherView, saveNewTeacherView,
} from '../../src/platform/teacher/nextView/teacherViewPreference.js';
import {
  NEW_VIEW_TABS, PHONE_BAR_PLACES, TEACHER_PLACES, findScreens, isTestClass, landingTabFor, orderClassesForChooser, placeForTab, rememberTab,
} from '../../src/platform/teacher/nextView/teacherPlaces.js';
import {
  NEEDS_YOU_KIND, ROOM_FILTER, buildHomeDay, buildHomeJobs, buildHomeRoom, buildNeedsYou, classInSession, gradingWaiting, roomRowsFor,
} from '../../src/platform/teacher/nextView/homeModel.js';
import { LIVE_SEVERITY, summarizeLiveClass } from '../../src/livePresence.js';
import { NOT_STARTED_GRACE_MS, calmWhenNothingOpen, liveRoomCounts } from '../../src/platform/teacher/liveAttendance.js';
import { getPeriodWindow } from '../../src/assignmentLifecycle.js';
import { WAITING, waitingQuestionsReport } from '../../src/platform/supports/waitingQuestions.js';
import {
  markSupportEventsRead, noteSupportEventsReadFailed, noteSupportEventsReadStarted, subscribeSupportEventsFailure, supportEventsComplete, supportEventsReadFailed, supportEventsStatus,
} from '../../src/platform/teacher/supportEventsStatus.js';
import { FAMILIES_CARD_HOLDS, needsYouEmptyLine } from '../../src/platform/teacher/nextView/homeModel.js';
import { classicViewRequested, startingNewTeacherView } from '../../src/platform/teacher/nextView/teacherViewPreference.js';
import { ONE_CLASS_TABS, classToOpenOn } from '../../src/platform/teacher/nextView/teacherPlaces.js';
import { CLASS_SCOPED_TABS } from '../../src/app/screenScopes.js';
import { TEACHER_TABS } from '../../src/app/routes/appUrl.js';
import { SUPPORT_EVENT_KIND, SUPPORT_EVENT_STAGE } from '../../src/platform/teacher/supportEventKinds.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const workspace = executableSource(read('src/app/teacher/TeacherWorkspace.jsx'));
// The new view's screens, and what each is given: fetched with the switch (finding C).
const screens = executableSource(read('src/app/teacher/newViewScreens.jsx'));

const memoryStorage = () => {
  const map = new Map();
  return { getItem: (key) => (map.has(key) ? map.get(key) : null), setItem: (key, value) => map.set(key, String(value)), removeItem: (key) => map.delete(key), map };
};

test('the switch is off until this teacher turns it on, and is kept per teacher', () => {
  const storage = memoryStorage();
  assert.equal(readNewTeacherView('teacher-a', storage), false, 'off by default');
  assert.equal(saveNewTeacherView('teacher-a', true, storage), true);
  assert.equal(readNewTeacherView('teacher-a', storage), true);
  assert.equal(readNewTeacherView('teacher-b', storage), false, 'another teacher on the same device starts on the classic view');
  assert.equal(newTeacherViewStorageKey('teacher-a'), `${NEW_TEACHER_VIEW_STORAGE_PREFIX}teacher-a`);
  saveNewTeacherView('teacher-a', false, storage);
  assert.equal(readNewTeacherView('teacher-a', storage), false, 'the classic view again');
  assert.equal(storage.getItem(newTeacherViewStorageKey('teacher-a')), 'off', 'and it is known to be a choice');
  assert.equal(storage.getItem(newTeacherViewStorageKey('teacher-b')), null, 'nothing is written for a teacher who never chose');
  assert.equal(readNewTeacherView('', storage), false, 'no teacher, no new view');
  assert.equal(saveNewTeacherView('', true, storage), false);
});

test('a storage that throws only loses the remembered choice', () => {
  const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('full'); }, removeItem: () => { throw new Error('blocked'); } };
  assert.equal(readNewTeacherView('teacher-a', broken), false);
  assert.equal(saveNewTeacherView('teacher-a', true, broken), false);
  assert.equal(readNewTeacherView('teacher-a', null), false);
  // Full: 'off' is refused, and the classic view still comes back after a reload.
  const storage = memoryStorage();
  saveNewTeacherView('teacher-a', true, storage);
  const full = { ...storage, setItem: () => { throw new Error('full'); } };
  assert.equal(saveNewTeacherView('teacher-a', false, full), true);
  assert.equal(readNewTeacherView('teacher-a', full), false);
});

test('the new view reaches every screen the classic view has, each exactly once, in eight places', () => {
  assert.deepEqual([...NEW_VIEW_TABS].sort(), [...TEACHER_TABS].sort(), 'no address added and none lost');
  assert.equal(new Set(NEW_VIEW_TABS).size, NEW_VIEW_TABS.length, 'no screen in two places');
  assert.equal(TEACHER_PLACES.length, 8);
  assert.deepEqual(TEACHER_PLACES.map((place) => place.label), ['Home', 'Class', 'Grading', 'TEAMS', 'Families', 'Students', 'Plan', 'Setup']);
  // The four daily jobs (owner decision 2) each have a place of their own.
  assert.equal(placeForTab('home').id, 'home');
  assert.equal(placeForTab('grades').id, 'grading');
  assert.equal(placeForTab('gradeTransfer').id, 'teams');
  assert.equal(placeForTab('parentContacts').id, 'families');
  assert.equal(placeForTab('notATab').id, 'home', 'an unknown tab reads as Home');
  for (const id of PHONE_BAR_PLACES) assert.ok(TEACHER_PLACES.some((place) => place.id === id));
});

test('a place opens on the tab last used there, else on its first', () => {
  assert.equal(landingTabFor('grading', {}), 'grades');
  assert.equal(landingTabFor('grading', { grading: 'exams' }), 'exams');
  assert.equal(landingTabFor('grading', { grading: 'students' }), 'grades', 'a tab of another place is not remembered here');
  assert.equal(landingTabFor('nowhere'), 'home');
  // For the visit, a place remembers the screen last shown in it, however it was reached.
  rememberTab('exams');
  assert.equal(landingTabFor('grading'), 'exams');
  rememberTab('notATab');
  assert.equal(landingTabFor('home'), 'home');
});

test('Find reaches a screen by its name, its old name, or a feature on it', () => {
  const first = (query) => findScreens(query)[0]?.tabId;
  assert.equal(first('gradebook'), 'grades');
  assert.equal(first('audit grid'), 'gradeTransfer');
  assert.equal(first('grade transfer'), 'gradeTransfer', 'the old name');
  assert.equal(first('bell'), 'classes');
  assert.equal(first('secure exams'), 'exams', 'the old name');
  assert.equal(first('failure notices'), 'parentContacts');
  assert.equal(first('tardy'), 'discipline');
  assert.equal(first('join codes'), 'access');
  assert.equal(first('late pass'), 'rewards');
  assert.equal(first('class points'), 'rewards');
  // One goal or many: the weekly goal is set on Weekly Path (polish walk, N57).
  assert.equal(first('goal'), 'weeklyPath');
  assert.equal(first('goals'), 'weeklyPath');
  assert.equal(first('weekly goals'), 'weeklyPath');
  assert.deepEqual(findScreens('q'), [], 'one letter finds nothing');
  assert.deepEqual(findScreens('zzzz'), []);
  assert.ok(findScreens('a', { limit: 2 }).length <= 2);
  // A match in the name comes before a match only in the keywords.
  assert.equal(first('attendance'), 'attendanceHistory');
});

test('the class chooser lists real classes by period and test classes last', () => {
  const classes = [
    { classId: 'qa', name: 'AI QA Class', period: 'Period 1' },
    { classId: 'p8', name: 'Algebra I — Period 8', period: 'Period 8' },
    { classId: 'p2', name: 'Algebra I Honors — Period 2', period: 'Period 2' },
    { classId: 'old', name: 'Algebra I — Period 3', period: 'Period 3', status: 'archived' },
    { classId: 'p10', name: 'Algebra II — Period 10', period: 'Period 10' },
  ];
  const ordered = orderClassesForChooser(classes);
  assert.deepEqual(ordered.classes.map((entry) => entry.classId), ['p2', 'p8', 'p10']);
  assert.deepEqual(ordered.testClasses.map((entry) => entry.classId), ['qa']);
  assert.equal(isTestClass({ name: 'Contest Prep' }), false, 'a word that only contains "test" is a real class');
});

// ---------------------------------------------------------------- Home
const HOUR = 3600_000;
const at = (hour, minute = 0) => new Date(2026, 11, 9, hour, minute).getTime(); // a Wednesday
const hhmm = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const scheduleFor = (now, periods) => {
  const key = (() => { const d = new Date(now); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  return {
    version: 2, periods: {}, daySchedules: { A: { periods: {} }, B: { periods: {} } },
    weeklyDayTypes: { 0: null, 1: 'A', 2: 'B', 3: 'A', 4: 'B', 5: 'A', 6: null }, dayTypeOverrides: {},
    modifiedSchedules: { [key]: { label: 'Test day', periods: Object.fromEntries(Object.entries(periods).map(([period, [start, end]]) => [period, { enabled: true, start: hhmm(start), end: hhmm(end) }])) } },
  };
};
const CLASSES = [
  { classId: 'c1', name: 'Algebra I — Period 1', period: 'Period 1', status: 'active' },
  { classId: 'c3', name: 'Algebra II — Period 3', period: 'Period 3', status: 'active' },
  { classId: 'qa', name: 'QA Class', period: 'Period 3', status: 'active' },
  { classId: 'c5', name: 'Algebra I — Period 5', period: 'Period 5', status: 'active' },
];
const student = (id, classId, live = null) => ({ id, classId, classPeriod: CLASSES.find((entry) => entry.classId === classId).period, firstName: `First${id}`, lastName: `Last${id}`, liveStatus: live });

test('the day lists today\'s real classes in bell order, with the one on and the one next', () => {
  const now = at(10, 30);
  const schedule = scheduleFor(now, { 'Period 1': [at(8), at(9)], 'Period 3': [at(10), at(11)], 'Period 5': [at(13), at(14)] });
  const day = buildHomeDay({ classes: CLASSES, students: [student('1', 'c3'), student('2', 'c3'), student('3', 'c5')], classSchedule: schedule, nowValue: now });
  assert.deepEqual(day.classes.map((entry) => entry.classId), ['c1', 'c3', 'c5'], 'the test class sharing Period 3 is left out');
  assert.deepEqual(day.inSession.map((entry) => entry.classId), ['c3']);
  assert.equal(day.next.classId, 'c5');
  assert.equal(day.minutesToNext, 150);
  assert.equal(day.classes[0].isOver, true);
  assert.equal(day.classes[1].studentCount, 2);
  assert.equal(classInSession(day, 'c5').classId, 'c3', 'a class that is not on is not "in session" because it was chosen');
  // Outside every period nothing is in session.
  const evening = buildHomeDay({ classes: CLASSES, students: [], classSchedule: schedule, nowValue: at(18) });
  assert.deepEqual(evening.inSession, []);
  assert.equal(evening.next, null);
  assert.equal(classInSession(evening), null);
});

const liveRow = (now, overrides = {}) => ({ assignmentId: 'a1', updatedAt: now - 5000, lastInteractionAt: now - 5000, questionIndex: 1, questionStates: 'cc--', currentAttempts: 0, ...overrides });

test('the room counts who needs the teacher; at the bell "not started" is a count, not thirty alerts', () => {
  const start = at(10);
  const classEntry = { classId: 'c3', classPeriod: 'Period 3', name: 'Algebra II — Period 3', startMs: start, endMs: start + HOUR };
  const roster = (now) => [
    student('1', 'c3', liveRow(now)),
    student('2', 'c3', liveRow(now, { currentAttempts: 4 })),
    student('3', 'c3', liveRow(now, { helpRequestedAt: now - 1000 })),
    student('4', 'c3'),
    student('5', 'c3'),
    student('6', 'c1'),
  ];
  const absent = (now) => [{ kind: 'liveAttendance', studentId: '5', classId: 'c3', classPeriod: 'Period 3', createdAt: new Date(now).toISOString(), evidence: { dateKey: '2026-12-09', attendanceMark: 'absent' } }];

  const early = start + 60_000;
  assert.ok(early - start < NOT_STARTED_GRACE_MS);
  const atBell = buildHomeRoom({ students: roster(early), classes: CLASSES, classEntry, supportEvents: absent(early), nowValue: early, dateKey: '2026-12-09' });
  assert.equal(atBell.counts.total, 5, 'only this class');
  assert.equal(atBell.counts.absent, 1);
  assert.equal(atBell.counts.notStarted, 1, 'the student who has not started is counted');
  assert.equal(atBell.counts.needsYou, 2, 'stuck, and asked for help: not the student who has not started yet');
  assert.equal(atBell.inGrace, true);
  assert.equal(roomRowsFor(atBell, ROOM_FILTER.NEEDS_YOU)[0].id, '3', 'a raised hand first');
  assert.equal(roomRowsFor(atBell, ROOM_FILTER.NEEDS_YOU)[0].status, 'Asked for help');
  assert.deepEqual(roomRowsFor(atBell, ROOM_FILTER.ABSENT).map((row) => row.id), ['5']);
  assert.equal(roomRowsFor(atBell, ROOM_FILTER.ALL).length, 4, 'everyone here');
  assert.equal(atBell.minutesLeft, 59);

  const later = start + 20 * 60_000;
  const midClass = buildHomeRoom({ students: roster(later), classes: CLASSES, classEntry, supportEvents: absent(later), nowValue: later, dateKey: '2026-12-09' });
  assert.equal(midClass.inGrace, false);
  assert.equal(midClass.counts.needsYou, 3, 'twenty minutes in, not started needs the teacher');
  // The box counts every row that reads "Not started", and opens to them (first-hour review, row 45).
  assert.equal(midClass.counts.notStarted, 1);
  assert.deepEqual(roomRowsFor(midClass, ROOM_FILTER.NOT_STARTED).map((row) => row.status), ['Not started']);
  assert.equal(buildHomeRoom({ classEntry: null }), null);
  assert.deepEqual(roomRowsFor(null, ROOM_FILTER.ALL), []);
});

// Polish walk, row 638: the same class at the same minute read "4 working, 22 need a look" in the classic
// Live Class and "3 working, 23 need you" here, because a stuck student was counted by two rules.
test('the classic Live Class and the new Home give one count of who is working and who needs the teacher', () => {
  const start = at(10);
  const schedule = scheduleFor(start, { 'Period 1': [at(8), at(9)], 'Period 3': [start, start + HOUR] });
  const classEntry = { classId: 'c3', classPeriod: 'Period 3', startMs: start, endMs: start + HOUR };
  const room = (now) => [
    student('working', 'c3', liveRow(now)),
    student('stuck', 'c3', liveRow(now, { currentAttempts: 4 })),
    student('asked', 'c3', liveRow(now, { helpRequestedAt: now - 60_000 })),
    student('away', 'c3', liveRow(now, { pageVisible: false })),
    student('closed', 'c3', liveRow(now, { updatedAt: now - 10 * 60_000 })),
    { ...student('left', 'c3'), leftRow: { flags: [], severity: LIVE_SEVERITY.OK, leftLesson: { answered: 4 } } },
    student('notStarted', 'c3'),
  ];
  const classicAt = (now, { classPeriod = 'Period 3', nothingOpen = false } = {}) => liveRoomCounts(
    calmWhenNothingOpen(summarizeLiveClass(room(now), { nowValue: now }), nothingOpen).rows, classPeriod && getPeriodWindow(schedule, classPeriod, now), now,
  );
  const both = (now, nothingOpen = false) => {
    const classic = classicAt(now, { nothingOpen });
    const next = buildHomeRoom({ students: room(now), classes: CLASSES, classEntry, nowValue: now, dateKey: '2026-12-09', nothingOpen }).counts;
    assert.deepEqual(classic, { working: next.working, needsYou: next.needsYou }, `minute ${(now - start) / 60_000}, nothing open: ${nothingOpen}`);
    return classic;
  };
  assert.deepEqual(both(start + 20 * 60_000), { working: 1, needsYou: 5 }, 'needs a look: stuck, asked, away, closed, and not started twenty minutes in');
  assert.equal(both(start).needsYou, 4, 'at the bell nobody is late to start');
  assert.equal(both(start + NOT_STARTED_GRACE_MS - 1).needsYou, 4);
  assert.equal(both(start + NOT_STARTED_GRACE_MS).needsYou, 5, 'five minutes in, not started needs the teacher');
  // Nothing for the class to open, or a Test open: a calmed row is neither working nor in need.
  assert.deepEqual(both(start + 20 * 60_000, true), { working: 1, needsYou: 4 });
  assert.deepEqual(both(start + 20 * 60_000, 'test'), { working: 1, needsYou: 4 });
  // No bell: all periods together, a class with no time of its own, or before the bell.
  assert.equal(classicAt(start + 60_000, { classPeriod: null }).needsYou, 5, 'all periods together: not started is counted');
  assert.equal(classicAt(start + 60_000, { classPeriod: 'Study hall' }).needsYou, 5);
  assert.equal(classicAt(start - 60_000).needsYou, 5, 'before the bell, as before');
  assert.equal(classicAt(at(8) + 60_000, { classPeriod: null }).needsYou, 5, 'and in Period 1\'s first minutes, all periods together take no bell from it');
});

test('the classic Live Class shows those counts, with the bell of the class shown and no other', () => {
  const monitor = executableSource(read('src/components/teacher/LiveClassMonitor.jsx'));
  assert.match(monitor, /working: workingCount, needsYou: needLookCount \} = liveRoomCounts\(rows, timerContext && classSchedule && getPeriodWindow\(classSchedule, timerContext\.classPeriod, nowValue\), nowValue\)/);
  assert.match(monitor, /return classPeriod !== 'all' \? \{ classId: null, classPeriod \} : null;/, 'all periods together: no class, so no bell');
  // Rows 639 and 94: out of everyone present, and a student in another lesson is said, not dropped.
  assert.match(monitor, /\{workingCount\} of \{monitoredRoster\.length\} present students working/);
  assert.match(monitor, /monitoredRoster\.length > counts\.total && ` · \$\{monitoredRoster\.length - counts\.total\} on another lesson`/);
  assert.equal(monitor.match(/\bneedLookCount\b/g).length, 5, 'named once, and read by the line and by the Attention tab');
  assert.doesNotMatch(monitor, /counts\.needsAttention|counts\.online/, 'no second count');
});

// The rule is the new Home's, and stays out of the file every student's page loads.
test('the room rule is not in livePresence.js', () => {
  assert.doesNotMatch(executableSource(read('src/livePresence.js')), /liveRowGroup|liveRoomCounts/);
});

test('Needs you lists what a person must act on, each with where one click goes', () => {
  const events = [
    { id: 'e1', kind: SUPPORT_EVENT_KIND.INTEGRITY_REVIEW, stage: SUPPORT_EVENT_STAGE.TEACHER_CONFIRMED, studentId: '1', assignmentId: 'a1', assignmentTitle: 'Lesson 3', createdAt: '2026-12-08T10:00:00Z' },
    { id: 'e2', kind: SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP, stage: SUPPORT_EVENT_STAGE.ACTION_TAKEN, studentId: '2', classId: 'c3', createdAt: '2026-12-08T11:00:00Z' },
    { id: 'e3', kind: SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP, stage: SUPPORT_EVENT_STAGE.ACTION_TAKEN, studentId: '3', classId: 'c3', createdAt: '2026-12-08T11:00:00Z' },
    { id: 'e4', kind: SUPPORT_EVENT_KIND.RESOLVED, stage: SUPPORT_EVENT_STAGE.RESOLVED, studentId: '3', resolvesEventId: 'e3', createdAt: '2026-12-08T12:00:00Z' },
  ];
  const rows = buildNeedsYou({ supportEvents: events, needsAttention: [{ studentId: '1' }, { studentId: '2' }], students: [student('1', 'c3'), student('2', 'c3')], classes: CLASSES });
  const integrity = rows.find((row) => row.kind === NEEDS_YOU_KIND.INTEGRITY);
  assert.deepEqual(integrity.target, { assignmentId: 'a1', classId: 'c3', studentId: '1' }, 'straight to that student\'s work on that assignment');
  assert.match(integrity.detail, /Lesson 3/);
  const family = rows.filter((row) => row.kind === NEEDS_YOU_KIND.FAMILY);
  assert.deepEqual(family.map((row) => row.studentId), ['2'], 'a follow-up already resolved is not listed');
  assert.equal(family[0].target.tab, 'parentContacts');
  assert.equal(rows.find((row) => row.kind === NEEDS_YOU_KIND.ATTENTION).title, '2 students to check on');
  // Alerts are not students: a class alert names several, two alerts can be about one, a platform alert about none.
  const attentionRow = (needsAttention) => buildNeedsYou({ needsAttention }).find((row) => row.kind === NEEDS_YOU_KIND.ATTENTION);
  assert.equal(attentionRow([{ studentId: null, students: [{ studentId: '1' }, { studentId: '2' }, { studentId: '3' }] }, { studentId: '3' }, { studentId: '3' }, { studentId: null }]).title, '3 students to check on');
  assert.deepEqual([attentionRow([{ studentId: null }]).title, attentionRow([{ studentId: null }]).action], ['Something to check', 'See what']);
  assert.equal(attentionRow([{ rule: 'unplaceableStudents', studentId: null }]), undefined, 'the students on no roster have their own line');
  assert.deepEqual(buildNeedsYou(), []);

  const day = { inSession: [], next: { classId: 'c5', classPeriod: 'Period 5', name: 'Algebra I — Period 5' } };
  const READ_NONE = { status: 'ready', count: 0, more: false };
  const jobs = buildHomeJobs({ day, needsYou: rows, questions: READ_NONE });
  assert.deepEqual(jobs.map((job) => job.id), ['class', 'grading', 'teams', 'families'], 'the four daily jobs, each one click from Home');
  assert.equal(jobs[0].line, 'Next: Algebra I — Period 5');
  assert.equal(jobs[1].count, 1);
  assert.equal(jobs[3].line, '1 follow-up');
  assert.equal(jobs[2].target.tab, 'gradeTransfer');
  const teaching = buildHomeJobs({ day: { inSession: [{ classId: 'c3', classPeriod: 'Period 3', name: 'Algebra II — Period 3' }], next: null }, needsYou: [], questions: READ_NONE });
  assert.equal(teaching[0].target.live, true, 'in class, Run class is the live room');
  assert.equal(teaching[1].line, 'Nothing waiting');
});

// ---------------------------------------------------------------- the review of the whole stack (2026-12-08)
// D. With the switch off the support store must behave as on main: a read
// that fails delivers nothing, so the list a screen holds stays what it was.
test('finding D: a failed read of the support history delivers nothing to the workspace; the new view learns of it out of band', () => {
  const store = executableSource(read('src/platform/teacher/studentSupportStore.js'));
  const onError = region(store, '(error) => {', '},', 'the store\'s error handler');
  assert.doesNotMatch(onError, /onChange\(/, 'main delivered nothing on a failure; a frozen [] here replaced the list every screen holds');
  assert.match(onError, /if \(typeof onError === 'function'\) onError\(error\);/);
  // The status is a note beside the list, not a special list.
  noteSupportEventsReadStarted();
  const workspaceOwn = [];
  let told = 0;
  const stop = subscribeSupportEventsFailure(() => { told += 1; });
  assert.equal(supportEventsStatus(workspaceOwn), 'loading');
  noteSupportEventsReadFailed();
  assert.deepEqual([supportEventsReadFailed(), supportEventsStatus(workspaceOwn), told], [true, 'failed', 1]);
  const answer = markSupportEventsRead([{ id: 'e1' }]);
  assert.deepEqual([supportEventsStatus(answer), supportEventsReadFailed(), told], ['ready', false, 2], 'an answer ends the failure');
  noteSupportEventsReadFailed();
  noteSupportEventsReadStarted();
  assert.equal(supportEventsStatus(workspaceOwn), 'loading', 'a new read starts clean');
  stop();
});

// E. Stuck on: a new frame that crashes took the only switch back with it.
test('finding E: ?classic=1 turns the new view off and clears the saved choice', () => {
  const storage = memoryStorage();
  saveNewTeacherView('teacher-a', true, storage);
  assert.equal(startingNewTeacherView('teacher-a', { search: '', storage }), true);
  assert.equal(startingNewTeacherView('teacher-a', { search: '?tab=grades', storage }), true);
  assert.equal(startingNewTeacherView('teacher-a', { search: '?classic=1', storage }), false);
  assert.equal(startingNewTeacherView('teacher-a', { search: '', storage }), false, 'the next plain reload is classic too');
  assert.deepEqual(['?classic', '?classic=1', 'classic=true&x=1', '?classic=0', '?classic=off', '?x=classic', ''].map(classicViewRequested), [true, true, true, false, false, false, false]);
  const hook = executableSource(read('src/app/teacher/useNewTeacherView.js'));
  assert.match(hook, /useState\(\(\) => startingNewTeacherView\(teacherUid\)\)/);
  assert.doesNotMatch(hook, /readNewTeacherView/, 'every start goes through the address check');
});

test('finding E: every piece of the new view is drawn inside a boundary that offers "Back to the classic view"', async () => {
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { default: NewViewBoundary, insideNewViewBoundary } = await import('../../src/app/teacher/NewViewBoundary.js');
  const { onLeaveNewTeacherView } = await import('../../src/platform/teacher/nextView/teacherViewPreference.js');
  // Drawn: its children, untouched.
  assert.equal(renderToStaticMarkup(createElement(NewViewBoundary, null, createElement('b', null, 'rail'))), '<b>rail</b>');
  // A piece that threw: the message and the button; the button turns the switch off.
  let left = 0;
  const unregister = onLeaveNewTeacherView(() => { left += 1; });
  const boundary = new NewViewBoundary({ children: null });
  boundary.setState = (next) => { boundary.state = { ...boundary.state, ...next }; };
  boundary.state = NewViewBoundary.getDerivedStateFromError(new Error('rail broke'));
  const shown = boundary.render();
  const markup = renderToStaticMarkup(shown);
  assert.match(markup, /role="alert"/);
  assert.match(markup, /<button[^>]*>Back to the classic view<\/button>/);
  boundary.backToClassic();
  assert.equal(left, 1, 'the workspace\'s switch is turned off (which clears the saved choice)');
  assert.equal(boundary.state.error, null);
  unregister();
  // Code that could not be downloaded is AppErrorBoundary's, not this one's.
  boundary.state = NewViewBoundary.getDerivedStateFromError(new TypeError('Failed to fetch dynamically imported module: /assets/x.js'));
  assert.throws(() => boundary.render(), /dynamically imported module/);
  // The hook registers the way out; turning off removes the key.
  const hook = executableSource(read('src/app/teacher/useNewTeacherView.js'));
  assert.match(hook, /useEffect\(\(\) => onLeaveNewTeacherView\(\(\) => setOn\(false\)\), \[setOn\]\);/);
  // Every screen of the new view is handed over inside the boundary, by the one module that names where each is fetched from.
  const lists = executableSource(read('src/app/teacher/nextViewPanels.js'));
  const screens = [...lists.matchAll(/^export const (\w+) = (\w+)\(/gm)];
  assert.ok(screens.length >= 3);
  for (const [, name, maker] of screens) assert.equal(maker, 'bounded', `${name} is drawn inside the boundary`);
  assert.match(lists, /const bounded = \(load, pick = \(module\) => module\.default\) => \(\) => load\(\)\.then\(\(module\) => \(\{ default: insideNewViewBoundary\(pick\(module\)\) \}\)\);/);
  // And the workspace's panels reach a new-view screen only through that module.
  const panels = executableSource(read('src/app/teacher/teacherPanels.js'));
  assert.doesNotMatch(panels, /import\('[^']*\/next\/[^']*'\)/, 'no new-view screen is fetched from teacherPanels.js itself');
  const named = [...panels.matchAll(/^export const (\w+) = nextScreen\('(\w+)'/gm)];
  assert.ok(named.length >= 3);
  for (const [, exported, name] of named) {
    assert.equal(exported, name);
    assert.ok(screens.some(([, screen]) => screen === name), `${name} is in nextViewPanels.js`);
  }
  const Wrapped = insideNewViewBoundary(Object.assign(() => createElement('i', null, 'home'), { prefetch: () => 'p' }));
  assert.equal(renderToStaticMarkup(createElement(Wrapped)), '<i>home</i>');
  assert.equal(Wrapped.prefetch(), 'p');
});

// 1. "Nothing is waiting for you." was said from a list Home cannot complete.
test('finding 1: Home says "Nothing is waiting for you." only when every source of the list was read whole', () => {
  const none = waitingQuestionsReport({ arrived: true, count: 0 });
  const ready = gradingWaiting({ needsYou: [], questions: none, reviews: 'ready', reviewsComplete: true });
  assert.equal(needsYouEmptyLine({ needsYou: [], grading: ready, academicCoverage: true }), 'Nothing is waiting for you.');
  // Home's own case: the light roster, so who is falling behind is not known.
  const onHome = needsYouEmptyLine({ needsYou: [], grading: ready, academicCoverage: false });
  assert.doesNotMatch(onHome, /Nothing is waiting/);
  assert.match(onHome, /not checked on Home: open Students/);
  assert.doesNotMatch(needsYouEmptyLine({ needsYou: [], grading: ready }), /Nothing is waiting/, 'unknown coverage is not coverage');
  // A history that came back full: older reviews and follow-ups are not in it.
  const cut = gradingWaiting({ needsYou: [], questions: none, reviews: 'ready', reviewsComplete: false });
  assert.doesNotMatch(needsYouEmptyLine({ needsYou: [], grading: cut, academicCoverage: true }), /Nothing is waiting/);
  // Rows, loading and failed are said elsewhere on the screen.
  assert.equal(needsYouEmptyLine({ needsYou: [{}], grading: ready, academicCoverage: true }), null);
  assert.equal(needsYouEmptyLine({ needsYou: [], grading: gradingWaiting({ needsYou: [], questions: null }), academicCoverage: true }), null);
  assert.equal(needsYouEmptyLine({ needsYou: [], grading: gradingWaiting({ needsYou: [], questions: none, reviews: 'failed' }), academicCoverage: true }), null);
  assert.equal(needsYouEmptyLine({ needsYou: [], grading: gradingWaiting({ needsYou: [], questions: waitingQuestionsReport({ arrived: true, count: 2 }) }), academicCoverage: true }), null);
  // The workspace tells Home what it tells the classic list.
  assert.match(workspace, /needsAttentionAcademicCoverage=\{teacherStudentDataMode === 'full'\}/);
});

// 2. The Families & rewards card counted follow-ups only and said "Nothing waiting".
test('finding 2: the Families & rewards card never says "Nothing waiting": reward requests and failure notices are not read on Home', () => {
  const day = { inSession: [], next: null };
  const none = waitingQuestionsReport({ arrived: true, count: 0 });
  const card = (input) => buildHomeJobs({ day, questions: none, ...input }).find((job) => job.id === 'families');
  for (const reviewsComplete of [true, false]) {
    const empty = card({ needsYou: [], reviews: 'ready', reviewsComplete });
    assert.doesNotMatch(empty.line, /nothing|none|no /i);
    assert.equal(empty.line, FAMILIES_CARD_HOLDS);
    assert.equal(empty.count, 0);
  }
  const family = { kind: NEEDS_YOU_KIND.FAMILY };
  assert.equal(card({ needsYou: [family, family], reviews: 'ready', reviewsComplete: true }).line, '2 follow-ups');
  assert.equal(card({ needsYou: [family], reviews: 'ready', followUpsComplete: false }).line, '1+ follow-up', 'a read cut at its limit may have left older ones out');
});

// 3. The integrity count is read from the newest 750 events of every kind.
test('finding 3: the Grading card does not say "Nothing waiting" from a support history that came back full', () => {
  const none = waitingQuestionsReport({ arrived: true, count: 0 });
  const whole = markSupportEventsRead([]);
  const full = markSupportEventsRead([], { complete: false });
  assert.deepEqual([supportEventsComplete(whole), supportEventsComplete(full), supportEventsComplete([])], [true, false, false]);
  assert.equal(supportEventsStatus(full), 'ready');
  const cut = gradingWaiting({ needsYou: [], questions: none, reviews: 'ready', reviewsComplete: false });
  assert.equal(cut.nothingWaiting, false);
  assert.doesNotMatch(cut.line, /Nothing waiting/);
  assert.match(cut.line, /No open integrity review among the newest records/);
  const some = gradingWaiting({ needsYou: [{ kind: NEEDS_YOU_KIND.INTEGRITY }, { kind: NEEDS_YOU_KIND.INTEGRITY }], questions: none, reviews: 'ready', reviewsComplete: false });
  assert.equal(some.line, '2+ integrity reviews');
  assert.equal(gradingWaiting({ needsYou: [], questions: none, reviews: 'ready', reviewsComplete: true }).line, 'Nothing waiting');
  // The store says when the list came back full.
  const store = executableSource(read('src/platform/teacher/studentSupportStore.js'));
  assert.match(store, /limit\(SUPPORT_EVENTS_LIMIT\)/);
  assert.match(store, /markSupportEventsRead\(events, \{ complete: snapshot\.size < SUPPORT_EVENTS_LIMIT \}\)/);
});

// 4. "All classes" on a screen that answers for one class only.
test('finding 4: the top bar offers "All classes" only where the screen can answer for all, and a one-class screen opens on a real class', () => {
  assert.equal(CLASS_SCOPED_TABS.weeklyPath.allowAllClasses, false);
  assert.match(workspace, /<TeacherTopBar\b[\s\S]{0,400}?allowAllClasses=\{CLASS_SCOPED_TABS\[teacherTab\]\?\.allowAllClasses !== false\}/);
  const bar = executableSource(read('src/components/teacher/next/TeacherTopBar.jsx'));
  assert.match(bar, /\{allowAllClasses \? <option value=\{ALL\}>All classes<\/option> : !activeClassId && <option value=\{ALL\} disabled>Choose a class<\/option>\}/);
  assert.equal([...bar.matchAll(/>All classes</g)].length, 1, 'offered in one place, under the condition');
  // The class it opens on: real classes by period before any test class.
  const classes = [
    { classId: 'qa', name: 'QA Test Class', period: 'Period 1' },
    { classId: 'old', name: 'Algebra I', period: 'Period 1', status: 'archived' },
    { classId: 'c5', name: 'Algebra I', period: 'Period 5' },
    { classId: 'c3', name: 'Algebra II', period: 'Period 3' },
  ];
  assert.deepEqual(classToOpenOn('weeklyPath', classes, null), { classId: 'c3', classPeriod: 'Period 3' });
  assert.equal(classToOpenOn('pacing', classes, null).classId, orderClassesForChooser(classes).classes[0].classId, 'the chooser\'s own first class');
  assert.deepEqual(classToOpenOn('weeklyPath', [classes[0]], null), { classId: 'qa', classPeriod: 'Period 1' }, 'a test class only when there is no other');
  assert.equal(classToOpenOn('weeklyPath', [], null), null);
  assert.equal(classToOpenOn('weeklyPath', classes, 'c5'), null, 'a class already chosen stays');
  assert.equal(classToOpenOn('grades', classes, null), null, 'a screen that takes "All classes" is left on it');
  assert.deepEqual([...ONE_CLASS_TABS].sort(), Object.keys(CLASS_SCOPED_TABS).filter((tab) => CLASS_SCOPED_TABS[tab].allowAllClasses === false).sort(), 'the one-class screens are the workspace\'s own');
  assert.doesNotMatch(executableSource(read('src/platform/teacher/nextView/teacherPlaces.js')), /screenScopes/);
  // The navigation chooses it as it opens the screen: both the rail and the top bar's tabs.
  const rail = executableSource(read('src/components/teacher/next/TeacherRail.jsx'));
  assert.match(rail, /const scopedClass = classToOpenOn\(tab, classes, activeClassId\);\s*if \(scopedClass && onSelectClass\) onSelectClass\(scopedClass\);\s*onSelectTab\(tab/);
  assert.match(bar, /const scopedClass = classToOpenOn\(tabId, classes, activeClassId\);\s*if \(scopedClass\) onSelectClass\(scopedClass\);\s*onSelectTab\(tabId/);
  assert.match(bar, /onClick=\{\(\) => openTab\(entry\.id/);
  assert.match(workspace, /<TeacherRail\b[^>]*classes=\{classes\} activeClassId=\{activeClass\.classId\} onSelectClass=\{/);
});

// 5. "Checking…" for ever when a source never answers. (Re-review, finding 11: the cure, a 12-second
// timeout that turned 'loading' into 'failed', called a slow read a failed one. See
// newTeacherViewWaiting.test.mjs: slow is "still loading"; a source that cannot answer fails at once.)

// REVIEW FINDING (#750): the Grading card was built without the questions
// students left, so it said "Nothing waiting" with questions waiting in the
// panel below it. It counts them now, and says "Nothing waiting" only when
// they were read and none wait.
test('Home\'s Grading card counts the questions students left, and never says "Nothing waiting" before they are read or after a failed read', () => {
  const day = { inSession: [], next: null };
  const gradingJob = (input) => buildHomeJobs({ day, ...input }).find((job) => job.id === 'grading');
  const integrityRow = { kind: NEEDS_YOU_KIND.INTEGRITY };

  // Questions waiting, no integrity review: the case the review found.
  const three = gradingJob({ needsYou: [], questions: waitingQuestionsReport({ arrived: true, count: 3 }) });
  assert.equal(three.count, 3);
  assert.equal(three.line, '3 questions from students');
  const both = gradingJob({ needsYou: [integrityRow], questions: waitingQuestionsReport({ arrived: true, count: 1 }) });
  assert.equal(both.count, 2);
  assert.equal(both.line, '1 integrity review · 1 question from students');

  // Not read yet: loading, with what is already known.
  for (const questions of [null, undefined, waitingQuestionsReport({ arrived: false })]) {
    const loading = gradingJob({ needsYou: [], questions });
    assert.equal(loading.status, WAITING.LOADING);
    assert.doesNotMatch(loading.line, /Nothing waiting/);
    assert.match(loading.line, /Checking/);
  }
  assert.equal(gradingJob({ needsYou: [integrityRow] }).line, '1 integrity review · Checking questions…');

  // Could not be read: said, not hidden.
  const failed = gradingJob({ needsYou: [], questions: waitingQuestionsReport({ arrived: true, unavailable: true, count: 0 }) });
  assert.equal(failed.status, WAITING.FAILED);
  assert.equal(failed.line, 'Questions could not be read');
  assert.equal(gradingWaiting({ needsYou: [], questions: { status: WAITING.FAILED } }).nothingWaiting, false);

  // Read, and none: only now.
  const none = gradingWaiting({ needsYou: [], questions: waitingQuestionsReport({ arrived: true, count: 0 }) });
  assert.equal(none.line, 'Nothing waiting');
  assert.equal(none.nothingWaiting, true);
  assert.equal(waitingQuestionsReport({ arrived: true, count: 100 }).more, true, 'the list is capped: "100+"');
  assert.equal(gradingJob({ needsYou: [], questions: waitingQuestionsReport({ arrived: true, count: 100 }) }).line, '100+ questions from students');

  // The other source: the support history the integrity reviews (and family follow-ups) are read from.
  const noQuestions = waitingQuestionsReport({ arrived: true, count: 0 });
  const unread = gradingJob({ needsYou: [], questions: noQuestions, reviews: supportEventsStatus([]) });
  assert.equal(unread.status, WAITING.LOADING, 'the workspace\'s own empty array has not been read');
  assert.equal(unread.line, 'Checking reviews…');
  noteSupportEventsReadFailed();
  const unreadable = gradingJob({ needsYou: [], questions: noQuestions, reviews: supportEventsStatus([]) });
  noteSupportEventsReadStarted();
  assert.equal(unreadable.status, WAITING.FAILED);
  assert.equal(unreadable.line, 'Reviews could not be read');
  assert.equal(gradingWaiting({ needsYou: [], questions: noQuestions, reviews: 'loading' }).nothingWaiting, false);
  const readEmpty = markSupportEventsRead([]);
  assert.equal(gradingWaiting({ needsYou: [], questions: noQuestions, reviews: supportEventsStatus(readEmpty) }).nothingWaiting, true, 'read, and empty');
  assert.equal(supportEventsStatus(markSupportEventsRead([{ id: 'e1' }])), 'ready');
  assert.equal(supportEventsStatus([{ id: 'e1' }]), 'loading', 'only the store\'s own answer counts as read');
  // Nothing is added to a list.
  assert.equal(Object.keys(readEmpty).length, 0);
  const families = (reviews) => buildHomeJobs({ day, needsYou: [], questions: noQuestions, reviews }).find((job) => job.id === 'families').line;
  assert.deepEqual([families('loading'), families('failed'), families('ready')], ['Checking…', 'Follow-ups could not be read', FAMILIES_CARD_HOLDS]);
  // The store that reads the list says which it is; the shell's hook is not touched (a student's page loads that hook).
  const store = executableSource(read('src/platform/teacher/studentSupportStore.js'));
  assert.match(store, /arrived = true;\s*onChange\(markSupportEventsRead\(events, \{ complete: snapshot\.size < SUPPORT_EVENTS_LIMIT \}\)\);/);
  assert.match(store, /if \(!arrived\) noteSupportEventsReadFailed\(\);/, 'a list that never arrived is noted as failed; one already shown stays');
  assert.doesNotMatch(executableSource(read('src/app/teacher/useTeacherActionCenterData.js')), /supportEventsStatus/);

  // The card's count is Home's own live one (newTeacherViewWaiting.test.mjs runs it); the panel reports to any screen that asks.
  const home = executableSource(read('src/components/teacher/next/NewTeacherHome.jsx'));
  assert.match(home, /watchWaitingQuestions\(\{ db, teacherEmail, onReport: setQuestions \}\)/);
  assert.match(home, /const questions = waiting\.questions\(reported\);/);
  assert.match(home, /\{emptyLine && <p className="tn-empty">\{emptyLine\}<\/p>\}/);
  assert.doesNotMatch(home, /Nothing is waiting for you/, 'the sentence is the model\'s to say, and only from complete data');
  const panel = executableSource(read('src/components/teacher/StudentQuestionsPanel.jsx'));
  assert.match(panel, /onWaiting\(waitingQuestionsReport\(\{ arrived, unavailable, count: waitingCount \}\)\);/);
  assert.match(panel, /\(next\) => \{ setQuestions\(next\); setArrived\(true\); \}/, 'arrived only on an answer from the server');
});

// ---------------------------------------------------------------- the workspace
test('with the switch off the workspace draws the classic frame and Home, and none of the new view', () => {
  assert.match(workspace, /const newView = useNewTeacherView\(auth\.session\?\.uid \|\| user\.uid \|\| '', teacherTab, setTeacherTab\);/, 'this teacher\'s own switch');
  // The navigation: one or the other.
  const nav = region(workspace, '<div className="mm-dashboard-shell"', "<div style={{ flex: 1, minWidth: 0 }}>", 'the navigation');
  assert.match(nav, /\{newView\.on \? \([\s\S]*<TeacherRail\b[\s\S]*\) : \(\s*<TeacherSidebar\b/);
  // The header and its class bar: classic only when the switch is off.
  assert.match(workspace, /\{!newView\.on && \(\s*<header style=/);
  assert.match(workspace, /\{newView\.on && \(\s*<TeacherTopBar\b/);
  assert.match(workspace, /\{!newView\.on && CLASS_SCOPED_TABS\[teacherTab\] && \(/);
  // Home: one or the other.
  assert.match(workspace, /const classicHome = teacherTab === 'home'(?: \|\| toReview)? \? \(\s*<TeacherHome\b/);
  assert.match(workspace, /\{!newView\.on && classicHome\}/);
  assert.match(workspace, /\{nv && <NewViewScreens w=\{nv\} \/>\}/, 'the new view\'s screens: one piece, drawn only with the switch on');
  assert.match(screens, /\{screen === 'home' && w\.home && \(\s*<NewTeacherHome\b/);
  assert.doesNotMatch(workspace, /<(NewTeacherHome|ToReview|GradebookGrid|PointsAndPasses|FamiliesContact|FamiliesFailureNotices)\b/, 'no screen of the new view is wired in the workspace itself');
  // The switch itself, both ways.
  assert.match(workspace, /onClick=\{\(\) => newView\.setOn\(true\)\}[^\n]*>Try the new teacher view<\/button>/);
  assert.match(workspace, /onClassicView=\{\(\) => newView\.setOn\(false\)\}/);
  // Every other screen is untouched by the switch: it is read in no other condition.
  const uses = [...workspace.matchAll(/newView\.on\b/g)].length;
  // The new view's own screens are one piece (newViewScreens.jsx decides which). The rest are the classic
  // screens that stand aside for one of them, each unchanged with the switch off: the classic Home, the
  // classic Action Center (To review is at its address), the gradebook (the class grid), Parent Contact
  // (Failure notices), and which part of Grade Export to draw. (The student page is two more pieces of newViewScreens.jsx.)
  assert.equal(uses, 12, 'the navigation, the top bar, the header, the class bar, Find, the new view\'s screens, the classic Home; To review and the classic Action Center, the grid, Failure notices, Grade Export\'s view');
  // The workspace itself carries none of the new view's model: only the switch.
  assert.doesNotMatch(workspace, /nextView\/(teacherPlaces|homeModel)/);
});

test('the new Home is given exactly what the classic Home is given', () => {
  // One list, written once: the classic Home's element. The new Home is handed that element's props.
  const classic = region(workspace, "const classicHome = teacherTab === 'home'", ') : null;', 'the classic Home');
  const classicProps = [...classic.matchAll(/^\s+(\w+)=\{/gm)].map((match) => match[1]);
  assert.ok(classicProps.length > 30, 'the classic Home\'s props were read');
  assert.match(workspace, /const nv = newView\.on \? \{[^}]*\bhome: classicHome\?\.props\b/, 'a prop added to the classic Home reaches the Live room in the new view too');
  assert.match(screens, /<NewTeacherHome\s+homeProps=\{w\.home\}/);
  assert.equal([...workspace.matchAll(/<TeacherHome\b/g)].length, 1, 'the classic Home is written once');
});

test('the new view\'s code is fetched on demand: not on a student\'s page, not on a teacher\'s first load', () => {
  const panels = read('src/app/teacher/teacherPanels.js');
  for (const name of ['TeacherRail', 'TeacherTopBar', 'NewViewScreens']) {
    assert.match(panels, new RegExp(`^export const ${name} = nextScreen\\('${name}'`, 'm'));
    assert.match(read('src/app/teacher/nextViewPanels.js'), new RegExp(`^export const ${name} = bounded\\(\\(\\) => import\\('[^']+'\\)\\);`, 'm'));
  }
  // Each screen is fetched when it is first drawn, from the module that wires them.
  for (const name of ['NewTeacherHome']) assert.match(read('src/app/teacher/newViewScreens.jsx'), new RegExp(`^const ${name} = lazy\\(\\(\\) => import\\('\\.\\./\\.\\./components/teacher/next/${name}\\.jsx'\\)\\);`, 'm'));
  assert.match(panels, /const nextScreen = \(name, offlineNote = ''\) => drawnPanel\(\(\) => import\('\.\/nextViewPanels\.js'\)\.then\(\(panels\) => panels\[name\]\(\)\), offlineNote\);/);
  for (const graph of [firstLoadGraph(), teacherFirstLoadGraph()]) assert.ok(!graph.has(path.join(repo, 'src/app/teacher/nextViewPanels.js')), 'the list itself is fetched on demand');
  // Named with the teacher's panels, so app/lazyScreens.js (part of a student's page) carries no line of it.
  assert.doesNotMatch(read('src/app/lazyScreens.js'), /teacher\/next\//);
  for (const graph of [firstLoadGraph(), teacherFirstLoadGraph()]) {
    for (const file of ['src/app/teacher/nextViewPanels.js', 'src/app/teacher/newViewScreens.jsx', 'src/app/teacher/NewViewBoundary.js', 'src/components/teacher/next/TeacherRail.jsx', 'src/components/teacher/next/TeacherTopBar.jsx', 'src/components/teacher/next/NewTeacherHome.jsx', 'src/components/teacher/next/teacherNext.css', 'src/platform/teacher/nextView/homeModel.js']) {
      const target = path.join(repo, file);
      assert.ok(!graph.has(target), `${file} is in a first load: ${graph.has(target) ? chainTo(graph, target) : ''}`);
    }
  }
});

test('the new view\'s stylesheet cannot restyle the classic view', () => {
  const css = read('src/components/teacher/next/teacherNext.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const selectors = [...css.matchAll(/(^|\})\s*([^{}@]+)\{/g)].flatMap((match) => match[2].split(',')).map((selector) => selector.trim()).filter(Boolean);
  assert.ok(selectors.length > 60);
  const stray = selectors.filter((selector) => !selector.startsWith('.tn-') && !selector.startsWith("html[data-teacher-view='new']"));
  assert.deepEqual(stray, [], 'every rule is a tn- class or sits under the new view\'s own attribute');
  // Theme tokens only: a colour written here would not follow dark mode.
  assert.doesNotMatch(css.replace(/url\("data:[^"]*"\)/g, ''), /#[0-9a-fA-F]{3,8}\b|rgba?\(/);
});

// A. A screen the classic view draws must never be fetched through the new view's list.
test('finding A: with the switch off nothing is fetched through nextViewPanels.js: every piece it lists is drawn only by the new view', () => {
  const panels = executableSource(read('src/app/teacher/teacherPanels.js'));
  const listed = [...panels.matchAll(/^export const (\w+) = nextScreen\('(\w+)'/gm)].map((match) => match[1]);
  assert.deepEqual(listed.sort(), ['NewViewScreens', 'TeacherRail', 'TeacherTopBar']);
  // Each is drawn under the switch: the rail in the switch's own branch, the top bar under it, the screens from `nv` (null with the switch off).
  assert.match(workspace, /\{newView\.on \? \(\s*<TeacherRail\b/);
  assert.match(workspace, /\{newView\.on && \(\s*<TeacherTopBar\b/);
  assert.match(workspace, /const nv = newView\.on \? \{/);
  for (const draw of workspace.matchAll(/<NewViewScreens\b[^>]*>/g)) assert.match(draw[0], /^<NewViewScreens w=\{nv\}/);
  assert.match(workspace, /\{nv && <NewViewScreens w=\{nv\} \/>\}/);
  assert.match(workspace, /const studentPage = nv && profileDrawerStudent \? \{/);
  assert.equal([...workspace.matchAll(/<(TeacherRail|TeacherTopBar)\b/g)].length, 2);
  // Points & passes, which both views could reach before (finding B), is the new view's alone, and no classic
  // screen's code is in the list.
  const lists = executableSource(read('src/app/teacher/nextViewPanels.js'));
  assert.doesNotMatch(lists, /components\/(rewards|teacher\/(?!next\/))/, 'only the new view\'s own files');
  assert.doesNotMatch(panels, /nextScreen\('PointsAndPasses'/);
  // What the classic view draws on its own tabs is fetched exactly as on main: straight from lazyScreens.js and teacherPanels.js.
  const classicPanels = [...panels.matchAll(/^export const (\w+) = (closedPanel|drawnPanel|onDemandCode)\(\(\) => import\('([^']+)'\)/gm)];
  assert.ok(classicPanels.length >= 15);
  for (const [, name, , file] of classicPanels) assert.doesNotMatch(file, /nextViewPanels|\/next\//, `${name} is fetched directly`);
});
