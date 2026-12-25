// THE NEW TEACHER VIEW, PHASE 6: CLASS → ATTENDANCE
// (docs/plans/2026-12-07-teacher-view-redesign.md, sections 2 and 3.3, question 5).
//
//   one vocabulary   Present, Late, Absent; excused is a detail of Absent
//   the same record  what a press stores is an event the classic screens store
//   what follows     students back today are checked in with here (parity row 2)
import test from 'node:test';
import assert from 'node:assert/strict';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM, findElement } from './helpers/rerenderingComponent.mjs';
import { DAY_MARK, dayCounts, dayMarkOf, storedMarkFor } from '../../src/platform/teacher/nextView/attendanceModel.js';
import { ATTENDANCE_HISTORY_MARK } from '../../src/platform/attendance/attendanceHistory.js';
import { buildReturnCheckInEvent } from '../../src/platform/attendance/returnCheckIn.js';

const TEACHER = 'teacher@school.example';
// Every weekday is an A day; Period 3 meets on it. 2026-12-09 is a Wednesday.
const SCHEDULE = {
  version: 2, periods: {}, daySchedules: { A: { periods: { 'Period 3': { enabled: true, start: '10:00', end: '11:00' }, 'Period 5': { enabled: true, start: '13:00', end: '14:00' } } }, B: { periods: {} } },
  weeklyDayTypes: { 0: null, 1: 'A', 2: 'A', 3: 'A', 4: 'A', 5: 'A', 6: null }, dayTypeOverrides: {}, modifiedSchedules: {},
};
const CLASSES = [{ classId: 'c3', name: 'Algebra II', period: 'Period 3' }, { classId: 'c5', name: 'Algebra I', period: 'Period 5' }];
const STUDENTS = [
  { id: 's1', firstName: 'Avery', lastName: 'Adler', classId: 'c3' }, { id: 's2', firstName: 'Blake', lastName: 'Byrne', classId: 'c3' },
  { id: 's3', firstName: 'Casey', lastName: 'Cole', classId: 'c5' },
];
const marked = (studentId, dateKey, mark, classId = 'c3', extra = {}) => ({
  id: `${studentId}-${dateKey}-${mark}`, kind: 'attendanceHistory', studentId, classId, dateKey, createdAt: `${dateKey}T15:00:00.000Z`,
  evidence: { dateKey, mark, markedAt: Date.parse(`${dateKey}T15:00:00.000Z`) }, ...extra,
});
const TODAY = '2026-12-09';
const NOW = new Date(2026, 11, 9, 12, 0).getTime();

test('one vocabulary: every stored mark reads Present, Late or Absent, and goes back to the same stored mark', () => {
  for (const stored of Object.values(ATTENDANCE_HISTORY_MARK)) {
    const said = dayMarkOf(stored);
    assert.match(said.words, /^(Present|Late|Absent)(, (not )?excused)?$/);
    assert.equal(storedMarkFor(said.mark, said.excused), stored, 'no mark changes by being read');
  }
  assert.deepEqual(dayMarkOf(null), { mark: null, excused: null, words: 'Not marked' });
  // Absent alone claims nothing about an excuse: the mark Live Class stores, which never costs points.
  assert.equal(storedMarkFor(DAY_MARK.ABSENT), ATTENDANCE_HISTORY_MARK.ABSENT_UNCLASSIFIED);
  assert.throws(() => storedMarkFor('tardy'));
});

test('the counts put every student in exactly one, and a student with no mark is not absent', () => {
  assert.deepEqual(dayCounts(['a', 'b', 'c', 'd', 'e'], { a: { mark: 'present' }, b: { mark: 'late' }, c: { mark: 'excused' }, d: { mark: 'absent' } }), { present: 1, late: 1, absent: 2, unmarked: 1 });
});

const rulesWith = async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  return (await loader.ssrLoadModule('/src/components/teacher/AttendanceHistoryPanel.jsx')).classAttendanceRules;
};

test('the day control moves by days the class met, and never past today', async (t) => {
  const rules = (await rulesWith(t))({ classRecord: CLASSES[0], classes: CLASSES, schedule: SCHEDULE, nonInstructionalKeys: new Set(['2026-12-08']) });
  const at = (dateKey) => rules.neighbours({ dateKey, todayKey: TODAY });
  assert.deepEqual(at('2026-12-07'), { before: '2026-12-04', after: '2026-12-09' }, 'over a weekend, and over a day with no school');
  assert.deepEqual(at(TODAY), { before: '2026-12-07', after: null });
  assert.deepEqual([rules.meets(TODAY), rules.meets('2026-12-08'), rules.meets('2026-12-05')], [true, false, false]);
});

test('students back today: absent the last class day and here now, until checked in with', async (t) => {
  const rulesFor = await rulesWith(t);
  const supportEvents = [marked('s1', '2026-12-08', 'excused'), marked('s1', TODAY, 'late'), marked('s2', '2026-12-08', 'absent'), marked('s2', TODAY, 'absent'), marked('s3', '2026-12-08', 'absent', 'c5'), marked('s3', TODAY, 'present', 'c5')];
  const back = (classRecord, events = supportEvents, nonInstructionalKeys = null) => rulesFor({ classRecord, classes: CLASSES, schedule: SCHEDULE, nonInstructionalKeys })
    .returns({ students: STUDENTS, supportEvents: events, todayKey: TODAY });
  assert.deepEqual(back(CLASSES[0]).map((row) => [row.studentId, row.className]), [['s1', 'Algebra II']], 's2 is still out');
  assert.deepEqual(back(CLASSES[1]).map((row) => row.studentId), ['s3']);
  const done = { ...buildReturnCheckInEvent({ candidate: back(CLASSES[0])[0], actorEmail: TEACHER, nowValue: NOW }), createdAt: '2026-12-09T18:00:00.000Z' };
  assert.deepEqual(back(CLASSES[0], [...supportEvents, done]), [], 'checked in: gone');
  assert.deepEqual(back(CLASSES[0], supportEvents, new Set([TODAY])), [], 'no class today, nobody is back');
});

const text = (node) => (node === null || node === undefined || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node));
const button = (view, label, within = () => true) => findElement(view.output, (node) => node.type === 'button' && text(node).trim() === label && within(node));
// The buttons of one student's row.
const inRow = (view, name, label) => {
  const row = findElement(view.output, (node) => node.type === 'li' && node.props.className === 'tn-att__row' && text(node).includes(name));
  return findElement(row, (node) => node.type === 'button' && text(node).trim() === label);
};

test('the screen: it follows the top bar\'s class, a press stores the classic event, and a failed save is said', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const ClassAttendance = (await loader.ssrLoadModule('/src/components/teacher/next/ClassAttendance.jsx')).default;
  const rulesFor = (await loader.ssrLoadModule('/src/components/teacher/AttendanceHistoryPanel.jsx')).classAttendanceRules;
  const recorded = [];
  const listeners = [];
  const shown = [];
  let refuse = false;
  const props = {
    rulesFor, db: {}, classes: CLASSES, allStudents: STUDENTS, classSchedule: SCHEDULE, teacherEmail: TEACHER, nowValue: NOW,
    recentSupportEvents: [marked('s3', '2026-12-08', 'absent', 'c5'), marked('s3', TODAY, 'present', 'c5')],
    onRecordCorrection: async (event) => { if (refuse) throw new Error('offline'); recorded.push(event); },
    onClassChange: (classId) => shown.push(classId),
    subscribe: (options) => { listeners.push(options); return () => { options.stopped = true; }; },
    nv: { activeClass: { classId: null }, setProfileDrawerStudentId: () => {} },
  };
  const view = mount(ClassAttendance, props);
  assert.equal(listeners.length, 0, 'no class chosen: no class is read');
  // All classes: who is back is still listed, with their class, and one press checks in.
  await button(view, 'Checked in').props.onClick();
  assert.equal(recorded.at(-1).kind, 'returnFromAbsence');
  assert.equal(recorded.at(-1).stage, 'actionTaken', 'talked to, not dismissed');
  assert.equal(recorded.at(-1).classId, 'c5');

  view.update({ ...props, nv: { ...props.nv, activeClass: { classId: 'c3' } } });
  assert.equal(shown.at(-1), 'c3', 'the students\' own extensions are read for the class shown');
  assert.deepEqual([listeners[0].classId, listeners[0].dateKey], ['c3', TODAY]);
  assert.match(text(view.output), /Reading the marks/, 'not "not marked" before the answer');
  listeners[0].onChange([marked('s1', TODAY, 'absent', 'c3', { source: 'teams' })]);
  assert.match(text(view.output), /Absent · from TEAMS/);
  assert.equal(inRow(view, 'Byrne', 'Excused'), null, 'excused is asked only of an absence');

  await inRow(view, 'Adler', 'Excused').props.onClick();
  assert.deepEqual([recorded.at(-1).evidence.mark, recorded.at(-1).evidence.priorMark, recorded.at(-1).dateKey, recorded.at(-1).classPeriod], ['excused', 'absent', TODAY, 'Period 3']);
  await inRow(view, 'Byrne', 'Absent').props.onClick();
  assert.equal(recorded.at(-1).evidence.mark, 'absent', 'nothing is claimed about an excuse');
  // Not excused is its own mark; the typed reason goes with the next mark pressed, then clears.
  const reason = () => findElement(findElement(view.output, (node) => node.type === 'li' && node.props.className === 'tn-att__row' && text(node).includes('Adler')), (node) => node.type === 'input' && node.props.maxLength === 500);
  reason().props.onChange({ target: { value: 'Note from the office' } });
  await inRow(view, 'Adler', 'Not excused').props.onClick();
  assert.equal(recorded.at(-1).evidence.mark, 'unexcused');
  assert.match(JSON.stringify(recorded.at(-1)), /Note from the office/);
  assert.equal(reason().props.value, '');
  const before = recorded.length;
  await inRow(view, 'Adler', 'Absent').props.onClick();
  assert.equal(recorded.length, before, 'pressing the mark already held records nothing');

  listeners[0].onChange([marked('s1', TODAY, 'excused')]);
  await inRow(view, 'Adler', 'Excused').props.onClick();
  assert.equal(recorded.length, before, 'nor does pressing Excused again');

  refuse = true;
  await inRow(view, 'Byrne', 'Late').props.onClick();
  assert.match(text(findElement(view.output, (node) => node.props?.role === 'alert')), /Byrne, Blake was not saved/);

  button(view, '← Class day before').props.onClick();
  assert.equal(listeners[0].stopped, true);
  assert.equal(listeners.at(-1).dateKey, '2026-12-08');
  assert.match(text(view.output), /Reading the marks/, 'today\'s marks are not shown under another day');
  listeners.at(-1).onError(new Error('denied'));
  assert.match(text(view.output), /The marks could not be read/);
});

test('a correction on a past day is stored under that day, with the mark that day held', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const ClassAttendance = (await loader.ssrLoadModule('/src/components/teacher/next/ClassAttendance.jsx')).default;
  const rulesFor = (await loader.ssrLoadModule('/src/components/teacher/AttendanceHistoryPanel.jsx')).classAttendanceRules;
  const recorded = [];
  const listeners = [];
  const view = mount(ClassAttendance, {
    rulesFor, db: {}, classes: CLASSES, allStudents: STUDENTS, classSchedule: SCHEDULE, teacherEmail: TEACHER, nowValue: NOW,
    onRecordCorrection: async (event) => { recorded.push(event); },
    subscribe: (options) => { listeners.push(options); return () => {}; },
    nv: { activeClass: { classId: 'c3' }, setProfileDrawerStudentId: () => {} },
  });
  listeners.at(-1).onChange([marked('s1', TODAY, 'late')]);
  button(view, '← Class day before').props.onClick();
  listeners.at(-1).onChange([marked('s1', '2026-12-08', 'absent')]);
  await inRow(view, 'Adler', 'Present').props.onClick();
  assert.equal(recorded.length, 1);
  assert.deepEqual([recorded[0].dateKey, recorded[0].evidence.dateKey], ['2026-12-08', '2026-12-08'], 'not today');
  assert.deepEqual([recorded[0].studentId, recorded[0].classId, recorded[0].evidence.mark, recorded[0].evidence.priorMark], ['s1', 'c3', 'present', 'absent']);
});

test('a day to come takes no marks, however the day box was given it', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const ClassAttendance = (await loader.ssrLoadModule('/src/components/teacher/next/ClassAttendance.jsx')).default;
  const rulesFor = (await loader.ssrLoadModule('/src/components/teacher/AttendanceHistoryPanel.jsx')).classAttendanceRules;
  const listeners = [];
  const view = mount(ClassAttendance, {
    rulesFor, db: {}, classes: CLASSES, allStudents: STUDENTS, classSchedule: SCHEDULE, teacherEmail: TEACHER, nowValue: NOW,
    onRecordCorrection: async () => {}, subscribe: (options) => { listeners.push(options); return () => {}; },
    nv: { activeClass: { classId: 'c3' }, setProfileDrawerStudentId: () => {} },
  });
  const choose = (value) => { findElement(view.output, (node) => node.type === 'input' && node.props.type === 'date').props.onChange({ target: { value } }); listeners.at(-1).onChange([]); };
  const marks = () => /Adler/.test(text(view.output));
  // The box's `max` does not stop a typed day, or an iPhone's picker. 2026-12-10 is a Thursday the class meets.
  choose('2026-12-10');
  assert.equal(marks(), false, 'no student to mark tomorrow');
  assert.match(text(view.output), /This day has not come yet\./);
  choose('2026-12-08');
  assert.equal(marks(), true, 'a past day is as it was');
  choose('2026-12-05');
  assert.match(text(view.output), /This class does not meet on /);
  choose('');
  assert.equal(marks(), true, 'cleared: today');
});

test('"Shorten it" ends the extension on the day the corrected mark earns: the review is recorded, then the shorter cutoff is sent', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  const sent = [];
  const order = [];
  globalThis.__appModuleCallables = { applyStudentAttendanceExtension: async (data) => { order.push('extension'); sent.push(data); return { data: { applied: true } }; } };
  t.after(() => { delete globalThis.__appModuleCallables; return loader.close(); });
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const ClassAttendance = (await loader.ssrLoadModule('/src/components/teacher/next/ClassAttendance.jsx')).default;
  const rulesFor = (await loader.ssrLoadModule('/src/components/teacher/AttendanceHistoryPanel.jsx')).classAttendanceRules;
  const { createAttendanceExtensionControls } = await loader.ssrLoadModule('/src/app/teacher/controls/attendanceExtensionControls.js');
  const { buildAttendanceCorrectionReviewEvent } = await loader.ssrLoadModule('/src/platform/attendance/returnCheckIn.js');
  const events = [];
  const said = [];
  const busy = [];
  // Two absences once earned Friday; one of them is corrected, so one meeting is earned: Wednesday.
  const existingCutoff = new Date(2026, 11, 11, 23, 59);
  const assignment = {
    id: 'a1', title: 'Slope', assignedClassIds: ['c3'], releaseAt: new Date(2026, 11, 7).toISOString(), dueAt: new Date(2026, 11, 8, 23, 59).toISOString(),
    studentOverrides: { s1: { lateDueAt: existingCutoff.toISOString(), extension: { dateKey: '2026-12-11', meetingsGranted: 3 } } },
  };
  const [keep, shorten] = createAttendanceExtensionControls(
    (...words) => said.push(['error', ...words]), (...words) => said.push(['info', ...words]), (...words) => said.push(['success', ...words]), { role: 'teacher', email: TEACHER }, CLASSES, [assignment],
    () => ({ buildAttendanceCorrectionReviewEvent, recordStudentSupportEvent: async ({ event }) => { order.push('review'); events.push(event); } }),
    SCHEDULE, null, (key) => busy.push(key),
  );
  const view = mount(ClassAttendance, {
    rulesFor, db: {}, classes: CLASSES, allStudents: STUDENTS, assignments: [assignment], classSchedule: SCHEDULE, teacherEmail: TEACHER, nowValue: NOW,
    recentSupportEvents: [marked('s1', '2026-12-07', 'absent'), marked('s1', '2026-12-07', 'present', 'c3', { createdAt: '2026-12-08T15:00:00.000Z', evidence: { dateKey: '2026-12-07', mark: 'present', markedAt: Date.parse('2026-12-08T15:00:00.000Z') } }), marked('s1', '2026-12-08', 'excused')],
    onRecordCorrection: async () => {}, onKeepExtension: keep, onApplyShorterExtension: shorten, subscribe: () => () => {},
    nv: { activeClass: { classId: 'c3' }, setProfileDrawerStudentId: () => {} },
  });
  assert.match(text(view.output), /Slope · a corrected mark would end the extension on Dec 9, not Dec 11/);
  await button(view, 'Shorten it').props.onClick();
  assert.deepEqual(order, ['review', 'extension'], 'the server asks for the recorded decision first');
  assert.equal(events[0].evidence.resolution, 'shortened');
  assert.deepEqual([sent[0].studentId, sent[0].assignmentId, sent[0].classId, sent[0].allowShorten], ['s1', 'a1', 'c3', true]);
  assert.deepEqual([sent[0].existingDateKey, sent[0].proposedDateKey, sent[0].extension.dateKey], ['2026-12-11', '2026-12-09', '2026-12-09']);
  const cutoff = new Date(sent[0].proposedLateDueAtMs);
  assert.deepEqual([cutoff.getMonth(), cutoff.getDate()], [11, 9]);
  assert.ok(sent[0].proposedLateDueAtMs < existingCutoff.getTime());
  assert.equal(said.at(-1)[0], 'success');
  assert.equal(busy.at(-1), null);
});

test('the classic view keeps its own Attendance History; the new view\'s screen is drawn only when it is given `nv`', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const Panel = (await loader.ssrLoadModule('/src/components/teacher/AttendanceHistoryPanel.jsx')).default;
  const classic = Panel({ classes: CLASSES, nv: null });
  assert.equal(classic.type.name, 'ClassicAttendanceHistory');
  assert.deepEqual(classic.props, { classes: CLASSES }, 'given exactly what it was given');
  const next = Panel({ classes: CLASSES, nv: { activeClass: {} } }).props.children;
  assert.notEqual(next.type.name, 'ClassicAttendanceHistory');
  assert.equal(next.props.part, 'attendance');
  assert.equal(next.props.given.classes, CLASSES);
  const Screens = (await loader.ssrLoadModule('/src/app/teacher/newViewScreens.jsx')).default;
  const drawn = Screens(next.props).props.children.props;
  assert.deepEqual([drawn.classes, drawn.nv], [CLASSES, next.props.w], 'the new screen is given all of it, and the workspace\'s own values');
});
