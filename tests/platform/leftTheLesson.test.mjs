/*
 * A student who worked in this class and left the lesson is not "Not started"
 * (leftTheLesson.js; livePresence.js, homeModel.js, walkthroughMonitor.js).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyLiveStudent, LIVE_FLAGS, LIVE_SEVERITY, summarizeLiveClass } from '../../src/livePresence.js';
import { withLeftLessons } from '../../src/platform/teacher/leftTheLesson.js';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';
import { suggestMove } from '../../src/platform/teacher/liveCoaching.js';
import { buildWalkthroughMonitor } from '../../src/platform/teacher/walkthroughMonitor.js';

const START = Date.parse('2026-12-16T17:00:00Z');
const MIN = 60_000;
const student = { id: 's1', firstName: 'Sample', lastName: 'Student', liveStatus: null };
const visit = (changes = {}) => ({ studentId: 's1', assignmentId: 'a1', assignmentTitle: 'Lesson 3', endedAt: START + 20 * MIN, answered: 3, ...changes });
const read = (visits, one = student) => classifyLiveStudent(withLeftLessons([one], visits, START)[0], { nowValue: START + 30 * MIN });

test('work in this class, then nothing open: said so, in amber, with no advice about the device', () => {
  const row = read([visit(), visit({ endedAt: START + 5 * MIN, answered: 2 }), visit({ assignmentId: 'a0', endedAt: START + MIN, answered: 9 })]);
  assert.equal(row.headline, 'No assignment open');
  assert.equal(row.severity, LIVE_SEVERITY.WATCH);
  assert.deepEqual(row.leftLesson, { assignmentTitle: 'Lesson 3', answered: 5 });
  assert.equal(row.isOnline, false);
  assert.equal(suggestMove({ row }), null);
});

test('opened, and no question finished: still red and still counted as not started, but not sent to check a device that works', () => {
  const visits = [visit({ answered: 0 })];
  const row = read(visits);
  assert.deepEqual([row.headline, row.severity, row.flags, row.leftLesson], ['Opened, then left', LIVE_SEVERITY.ALERT, [LIVE_FLAGS.NOT_STARTED], undefined]);
  assert.equal(suggestMove({ row }), null);
  assert.match(suggestMove({ row: read([]) }).why, /Check the device/, 'one who never came: as before');
  assert.equal(read([visit({ answered: 0 }), visit()]).leftLesson.answered, 3, 'an answer in any visit wins');
  assert.equal(read([visit({ answered: 0, endedAt: START - 3 * 60 * MIN })]).headline, 'Not started', 'this morning is not this class');
});

test('the card of one who opened a lesson and left says that, and not "Not started" beside it', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const LiveClassMonitor = (await loader.ssrLoadModule('/src/components/teacher/LiveClassMonitor.jsx')).default;
  const find = (node, want) => (Array.isArray(node) ? node : [node?.props?.children]).reduce((found, child) => found || (child && typeof child === 'object' ? (want(child) ? child : find(child, want)) : null), null);
  const words = (node) => (node === null || node === undefined || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(words).join(' ') : typeof node === 'object' ? words(node.props?.children) : String(node));
  const card = (visits) => {
    const { output } = mount(LiveClassMonitor, {
      students: withLeftLessons([{ ...student, classId: 'c3', classPeriod: 'Period 3' }], visits, START), activeClassId: 'c3', classes: [{ classId: 'c3', name: 'Algebra I', period: 'Period 3' }], classPeriods: ['Period 3'],
      assignments: [{ id: 'a1', title: 'Lesson 3', assignedClassIds: ['c3'], dueAt: '2026-12-20T23:59:00', questions: [] }], nowValue: START + 30 * MIN,
    });
    const tile = find(output, (node) => node.props?.row?.id === 's1' && 'suggestion' in node.props);
    return words(mount(tile.type, tile.props).output);
  };
  const left = card([visit({ answered: 0 })]);
  assert.match(left, /Opened, then left/);
  assert.doesNotMatch(left, /Not started|Check the device/i);
  assert.match(card([]), /Not started/, 'one who never came: as before');
});

test('still "Not started": work before class, or no visit at all', () => {
  for (const visits of [[], [visit({ endedAt: START - 3 * 60 * MIN })], [visit({ studentId: 's2' })]]) {
    const row = read(visits);
    assert.equal(row.headline, 'Not started');
    assert.deepEqual(row.flags, [LIVE_FLAGS.NOT_STARTED]);
    assert.equal(suggestMove({ row }).headline, 'Has not started');
  }
  assert.equal(read([visit({ endedAt: START - 5 * MIN })]).headline, 'No assignment open', 'the Warm-Up opens before the bell');
});

test('a lesson that is open wins over a visit that ended', () => {
  const live = { assignmentId: 'a2', updatedAt: START + 30 * MIN, lastInteractionAt: START + 30 * MIN, questionStates: '...', questionIndex: 0 };
  assert.match(read([visit()], { ...student, liveStatus: live }).headline, /^Working/);
});

test('the class count of students to look at leaves them out, and the walkthrough says the same', () => {
  const students = withLeftLessons([student, { ...student, id: 's2' }], [visit()], START);
  assert.equal(summarizeLiveClass(students, { nowValue: START + 30 * MIN }).counts.needsAttention, 1);
  const monitor = buildWalkthroughMonitor({ students, assignmentId: 'a1', nowValue: START + 30 * MIN });
  const reasons = JSON.stringify(monitor);
  assert.ok(reasons.includes('No assignment open') && reasons.includes('Not started'));
});
