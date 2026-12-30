/*
 * THE LIVE ROOM WITH NO CLASS IN SESSION (src/components/teacher/LiveClassMonitor.jsx). Left open past the bell, or
 * opened outside class time, it called every student in no lesson "Not started", in red, and said to check their
 * device, beside "No class is in session right now".
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';
import { LIVE_SEVERITY, summarizeLiveClass } from '../../src/livePresence.js';
import { calmWhenNothingOpen } from '../../src/platform/teacher/liveAttendance.js';

const at = (hour, minute = 0) => new Date(2026, 11, 9, hour, minute).getTime();
const all = (node, want, found = []) => {
  if (Array.isArray(node)) node.forEach((child) => all(child, want, found));
  else if (node && typeof node === 'object') { if (want(node)) found.push(node); all(node.props?.children, want, found); }
  return found;
};
const words = (node) => (node === null || node === undefined || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(words).join('') : typeof node === 'object' ? words(node.props?.children) : String(node));

const CLASSES = [{ classId: 'c3', name: 'Algebra I', period: 'Period 3' }];
const BELLS = { version: 2, periods: { 'Period 3': { enabled: true, start: '10:00', end: '11:00' } } };
const LESSON = { id: 'a1', title: 'Lines', assignedClassIds: ['c3'], dueAt: '2026-12-10T23:59:00', questions: [] };
const working = (now) => ({ assignmentId: 'a1', assignmentTitle: 'Lines', activityRole: 'classwork', questionIndex: 0, questionCount: 4, questionStates: '....', updatedAt: now, lastInteractionAt: now, startedAt: now, pageVisible: true, helpRequestedAt: now });
const student = (id, liveStatus = null) => ({ id, firstName: `S${id}`, lastName: 'Test', classId: 'c3', classPeriod: 'Period 3', liveStatus });

test('between classes nobody is late: "Not in a lesson", no flag and no alarm; a raised hand stays', () => {
  const now = at(11, 30);
  const before = summarizeLiveClass([student('1'), student('2', working(now))], { nowValue: now });
  assert.equal(before.counts.needsAttention, 2);
  const after = calmWhenNothingOpen(before, 'between');
  assert.equal(after.counts.needsAttention, 1);
  const [hand, idle] = after.rows;
  assert.equal(hand.id, '2');
  assert.deepEqual([idle.headline, idle.severity, idle.flags], ['Not in a lesson', LIVE_SEVERITY.OK, []]);
});

test('the room calls nobody late once the bell has rung, and does while the class is on', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const LiveClassMonitor = (await loader.ssrLoadModule('/src/components/teacher/LiveClassMonitor.jsx')).default;
  const room = (props) => {
    const { output } = mount(LiveClassMonitor, { students: [student('1')], assignments: [LESSON], timerAssignments: [LESSON], classPeriods: ['Period 3', 'Period 5'], classes: CLASSES, classSchedule: BELLS, ...props });
    return { late: all(output, (node) => node.props?.row?.id === '1').some((node) => node.props.row.severity === LIVE_SEVERITY.ALERT), said: words(output) };
  };
  const late = (props) => room(props).late;

  const between = room({ activeClassId: null, initialClassPeriod: 'all', nowValue: at(11, 30) });
  assert.equal(between.late, false, 'every period together, after the bell');
  assert.doesNotMatch(between.said, /need a look/);
  assert.equal(late({ activeClassId: null, initialClassPeriod: 'Period 3', nowValue: at(11, 30) }), false, 'left open past its own bell');
  assert.equal(late({ activeClassId: null, initialClassPeriod: 'Period 3', nowValue: at(9, 30) }), false, 'before it');
  const noBells = { version: 2, periods: {} };
  assert.equal(late({ activeClassId: null, initialClassPeriod: 'all', classSchedule: noBells, nowValue: at(10, 30) }), false, 'no bell times, every period together: no class is ever in session');
  assert.equal(late({ activeClassId: null, initialClassPeriod: 'Period 3', classSchedule: noBells, nowValue: at(10, 30) }), true, 'no bell times, a period picked by hand: watched as before');

  assert.equal(late({ activeClassId: 'c3', initialClassPeriod: 'Period 3', nowValue: at(10, 30) }), true, 'in class, with a lesson open');
  assert.equal(late({ activeClassId: null, initialClassPeriod: 'Period 3', nowValue: at(10, 30) }), true, 'in session, in a school that has periods and no classes');
  assert.equal(late({ activeClassId: 'c3', initialClassPeriod: 'Period 3', nowValue: at(18) }), true, 'a class the teacher chose to watch (Live view), whatever the hour');
});
