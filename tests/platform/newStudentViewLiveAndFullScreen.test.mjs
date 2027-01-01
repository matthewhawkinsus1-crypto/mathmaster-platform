// THE NEW STUDENT VIEW'S LIVE CHIP AND FULL SCREEN, WHAT THEY DECIDE (the
// student view build, slice 1c: nextView/studentLiveSection.js and
// nextView/studentFullScreen.js). What they look like in a browser, and a real
// full screen, is tests/browser/newStudentViewFrame.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { questionRecordView } from '../../src/platform/performance/questionRecordView.js';
import { assignmentIsExcusedForStudent } from '../../src/platform/student/studentGradeCenterModel.js';
import { installMinimalDom } from './helpers/minimalDom.mjs';
import { openExitTicket, studentLiveSection } from '../../src/platform/student/nextView/studentLiveSection.js';
import { STUDENT_FULL_SCREEN_STORAGE_PREFIX, useStudentFullScreen } from '../../src/platform/student/nextView/studentFullScreen.js';

// Wednesday 16 December 2026, in the device's own time zone (as the bell schedule is read); Period 2 is 10:00 to 10:50, so the exit ticket is 10:35 to 10:45.
const at = (clock) => Date.parse(`2026-12-16T${clock}:00`);
const schedule = { version: 2, periods: {}, weeklyDayTypes: { 3: 'A' }, daySchedules: { A: { periods: { 'Period 2': { enabled: true, start: '10:00', end: '10:50' } } } }, dayTypeOverrides: {}, modifiedSchedules: {} };
const lesson = (extra = {}) => ({
  id: 'a1', schemaVersion: 5, assignmentType: 'notesClasswork', assignedClassIds: ['c1'], assignedClassPeriods: ['Period 2'],
  releaseAt: '2026-12-16T00:00:00', dueAt: '2026-12-17T23:59:00', lateDueAt: '2026-12-19T23:59:00',
  dol: { enabled: true, instructionDate: '2026-12-16', minutesBeforeEnd: 10, closeMinutesBeforeEnd: 5 },
  sections: [
    { id: 'cw', role: 'classwork', questions: [{ questionId: 'q0', type: 'literal' }] },
    { id: 'dol', role: 'dol', questions: [{ questionId: 'q1', type: 'literal' }, { questionId: 'q2', type: 'literal' }] },
  ],
  ...extra,
});
const ask = (extra = {}) => openExitTicket({ assignments: [lesson()], classContext: { classId: 'c1', classPeriod: 'Period 2' }, studentId: 's1', schedule, tracker: {}, now: at('10:40'), recordView: questionRecordView, isExcused: assignmentIsExcusedForStudent, ...extra });

test('the exit ticket is live only inside its window, for its class, with a question of the student\'s left', () => {
  const open = ask();
  assert.equal(open?.assignment.id, 'a1');
  assert.deepEqual(open.questionIndices, [1, 2]);
  assert.equal(new Date(open.state.endsAt).getTime(), at('10:45'));
  assert.equal(ask({ now: at('10:20') }), null, 'before it opens');
  assert.equal(ask({ now: at('10:47') }), null, 'after it closes');
  assert.equal(ask({ classContext: { classId: 'c2', classPeriod: 'Period 2' } }), null, 'another class');
  assert.equal(ask({ isExcused: (assignment, studentId) => assignment.id === 'a1' && studentId === 's1' }), null, 'excused for this student');
  assert.equal(ask({ tracker: { a1: { 1: { status: 'correct' }, 2: { status: 'correct' } } } }), null, 'finished');
  assert.ok(ask({ tracker: { a1: { 1: { status: 'correct' } } } }), 'one left');
  assert.deepEqual(ask({ requiredFor: () => ({ omitted: [1] }) }).questionIndices, [2], 'a question they are not required to do is not offered');
  assert.equal(ask({ requiredFor: () => ({ omitted: [1, 2] }) }), null);
});

test('the chip shows the section that closes first, sends to its first question, and knows when the student is on it', () => {
  const section = (id, minutes, indices) => ({ assignment: { id }, state: { endsAt: new Date(at('10:00') + minutes * 60000) }, questionIndices: indices });
  assert.equal(studentLiveSection(), null);
  const both = { warmup: section('w', 30, [0, 1]), exitTicket: section('d', 10, [6]) };
  assert.deepEqual([studentLiveSection(both).kind, studentLiveSection(both).assignmentId, studentLiveSection(both).questionIndex], ['dol', 'd', 6]);
  const warm = { warmup: both.warmup };
  assert.equal(studentLiveSection(warm).label, 'Warm-Up');
  assert.equal(studentLiveSection({ ...warm, activeView: 'assignment', activeAssignmentId: 'w', currentQuestionIndex: 1 }).here, true);
  assert.equal(studentLiveSection({ ...warm, activeView: 'assignment', activeAssignmentId: 'w', currentQuestionIndex: 4 }).here, false, 'another question of the same lesson');
  assert.equal(studentLiveSection({ ...warm, activeView: 'dashboard', activeAssignmentId: 'w', currentQuestionIndex: 1 }).here, false, 'left open behind another screen');
  // With no end time (a teacher opened it with no timer) it is still live, after any that closes.
  assert.equal(studentLiveSection({ warmup: { ...both.warmup, state: {} }, exitTicket: both.exitTicket }).kind, 'dol');
  assert.equal(studentLiveSection({ warmup: { ...both.warmup, state: {} } }).endsAt, null);
});

// A page whose browser has a full screen: requestFullscreen and exitFullscreen move it, and say so, as a browser's do.
const withFullScreen = async (run, { refuse = false, offered = true, saved = {} } = {}) => {
  const values = new Map(Object.entries(saved));
  const localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key) };
  const restoreDom = installMinimalDom({ localStorage });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const React = (await import('react')).default;
  const { createRoot } = await import('react-dom/client');
  const listeners = new Map();
  document.addEventListener = (type, fn) => listeners.set(type, new Set([...(listeners.get(type) || []), fn]));
  document.removeEventListener = (type, fn) => listeners.get(type)?.delete(fn);
  const say = async (type, event = {}) => { await React.act(async () => { for (const fn of Array.from(listeners.get(type) || [])) fn({ type, target: document.documentElement, ...event }); }); };
  let asked = 0;
  document.fullscreenElement = null;
  document.fullscreenEnabled = offered;
  document.documentElement.requestFullscreen = async () => { asked += 1; if (refuse) throw new Error('refused'); await Promise.resolve(); document.fullscreenElement = document.documentElement; };
  document.exitFullscreen = async () => { document.fullscreenElement = null; };
  let hook = null;
  // The top bar's caller and, as on a question, a second one.
  let other = null;
  const Other = (props) => { other = useStudentFullScreen(props); return null; };
  const Probe = ({ two = false, ...props }) => { hook = useStudentFullScreen(props); return two ? React.createElement(Other, props) : null; };
  // Its own root element, outside `document`: React listens there, not on the page's stand-in listeners.
  const reactRoot = createRoot(document.createElement('div'));
  const draw = async (props = {}) => { await React.act(async () => { reactRoot.render(React.createElement(Probe, { studentId: 's1', ...props })); }); };
  try {
    await draw();
    await run({
      draw, say, hook: () => hook, other: () => other, asked: () => asked, saved: () => values.get(`${STUDENT_FULL_SCREEN_STORAGE_PREFIX}s1`) ?? null,
      toggle: async () => { let answer; await React.act(async () => { answer = await hook.toggle(); }); await say('fullscreenchange'); return answer; },
      toggleOther: async () => { await React.act(async () => { await other.toggle(); }); await say('fullscreenchange'); },
      leave: async (options) => { await React.act(async () => { hook.leave(options); }); await say('fullscreenchange'); },
      escape: async () => { document.fullscreenElement = null; await say('fullscreenchange'); },
    });
  } finally {
    await React.act(async () => { reactRoot.unmount(); });
    restoreDom();
  }
};
const REMEMBERED = { [`${STUDENT_FULL_SCREEN_STORAGE_PREFIX}s1`]: 'on' };

test('full screen is entered on a press, remembered, and forgotten when the student ends it, by the button or by Escape', async () => {
  await withFullScreen(async (page) => {
    assert.deepEqual([page.hook().offered, page.hook().on, page.asked()], [true, false, 0]);
    await page.toggle();
    assert.deepEqual([page.hook().on, page.saved()], [true, 'on']);
    await page.toggle();
    assert.deepEqual([page.hook().on, page.saved()], [false, null]);
    await page.toggle();
    await page.escape();
    assert.deepEqual([page.hook().on, page.saved()], [false, null], 'Escape');
    await page.toggle();
    await page.leave({ keep: true });
    assert.deepEqual([page.hook().on, page.saved()], [false, 'on'], 'Up or logging out leaves it and keeps the choice');
  });
});

test('the top bar and the question share one full screen and one saved choice', async () => {
  await withFullScreen(async (page) => {
    await page.draw({ two: true });
    await page.toggleOther();
    assert.deepEqual([page.hook().on, page.other().on, page.saved()], [true, true, 'on'], 'both buttons say so');
    await page.leave({ keep: true });
    assert.deepEqual([page.other().on, page.saved()], [false, 'on'], 'Up in the top bar keeps the choice made on the question');
    await page.toggleOther();
    await page.toggle();
    assert.deepEqual([page.other().on, page.saved()], [false, null], 'one ends what the other began, and it is forgotten');
    await page.toggle();
    await page.escape();
    assert.equal(page.saved(), null, 'Escape');
  });
  await withFullScreen(async (page) => {
    await page.draw({ two: true });
    await page.say('click');
    assert.equal(page.asked(), 1, 'one press asks the browser once');
  }, { saved: REMEMBERED });
});

test('a remembered choice is taken up on the first press after the page loads, once, and never without one', async () => {
  await withFullScreen(async (page) => {
    assert.equal(page.asked(), 0, 'not by itself');
    await page.say('keydown', { key: 'Escape' });
    await page.say('keydown', { key: 'Tab' });
    assert.equal(page.asked(), 0, 'Escape and Tab are not a press');
    await page.say('click');
    assert.equal(page.asked(), 1);
    await page.escape();
    await page.say('click');
    assert.equal(page.asked(), 1, 'once');
  }, { saved: REMEMBERED });
  await withFullScreen(async (page) => {
    await page.say('click');
    assert.equal(page.asked(), 0, 'no choice saved, nothing asked');
  });
});

test('a secure exam has its own full screen: this one asks for nothing, offers nothing and saves nothing while it runs', async () => {
  await withFullScreen(async (page) => {
    await page.draw({ blocked: true });
    assert.equal(page.hook().offered, false);
    await page.say('click');
    assert.equal(page.asked(), 0);
    // Nor for a caller that asks anyway: a button drawn before the exam began, pressed after.
    await page.toggle();
    assert.deepEqual([page.asked(), document.fullscreenElement === null], [0, true]);
    // The exam's own full screen comes and goes.
    document.fullscreenElement = document.documentElement;
    await page.say('fullscreenchange');
    await page.escape();
    assert.equal(page.saved(), 'on', 'the student\'s choice is as it was');
  }, { saved: REMEMBERED });
});

test('a browser with no full screen gets no button; one that refuses the press keeps it, says so, and is asked again', async () => {
  await withFullScreen(async (page) => { assert.equal(page.hook().offered, false); }, { offered: false });
  await withFullScreen(async (page) => {
    assert.equal(page.hook().offered, true);
    for (const presses of [1, 2]) {
      assert.equal(await page.toggle(), false);
      assert.deepEqual([page.hook().offered, page.hook().on, page.saved(), page.asked()], [true, false, null, presses]);
    }
  }, { refuse: true });
  // Only a refusal is told: not a press that worked, either way.
  await withFullScreen(async (page) => { assert.deepEqual([await page.toggle(), await page.toggle()], [true, true]); });
});
