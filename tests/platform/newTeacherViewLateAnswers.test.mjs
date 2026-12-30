// THE NEW HOME SAYS WHEN LATE ANSWERS WAIT: one row, with a count and the way
// to To review; nothing when none wait; nothing asked while a class is in session.
// The Grading card counts them too.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';
import { NEEDS_YOU_KIND, buildHomeJobs, buildNeedsYou, gradingWaiting, needsYouEmptyLine } from '../../src/platform/teacher/nextView/homeModel.js';
import { groupLateAnswers, lateWorkWaiting } from '../../src/platform/teacher/lateAnswers.js';

const TEACHER = 'teacher@school.test';
const CLASSES = [
  { classId: 'c3', name: 'Algebra II', period: 'Period 3', teacherOfRecord: TEACHER },
  { classId: 'c5', name: 'Algebra I', period: 'Period 5', teacherOfRecord: TEACHER },
  { classId: 'gone', name: 'Last year', period: 'Period 1', teacherOfRecord: TEACHER, status: 'archived' },
  { classId: 'other', name: 'Another teacher', period: 'Period 2', teacherOfRecord: 'other@school.test' },
];
const answer = (receiptId, more = {}) => ({ receiptId, classId: 'c3', studentId: 's1', assignmentId: 'a1', questionIndex: 0, capturedAt: 1, arrivedAt: 2, ...more });
const WAITING = [answer('r1'), answer('r2', { questionIndex: 1 }), answer('r3', { studentId: 's2' })];

const text = (node) => (node === null || node === undefined || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node));
const all = (node, want, found = []) => {
  if (Array.isArray(node)) node.forEach((child) => all(child, want, found));
  else if (node && typeof node === 'object') { if (want(node)) found.push(node); all(node.props?.children, want, found); }
  return found;
};
const settle = () => new Promise((resolve) => { setTimeout(resolve, 20); });

test('late work is counted as To review lists it, and is the first row of "Needs you"', () => {
  assert.deepEqual(lateWorkWaiting({ answers: WAITING, truncated: false }), { count: groupLateAnswers(WAITING).length, more: false });
  assert.equal(lateWorkWaiting({ answers: WAITING }).count, 2);
  const row = (lateWork) => buildNeedsYou({ lateWork, needsAttention: [{ rule: 'missing', studentId: 's1' }], classes: CLASSES });
  const rows = row({ count: 2, more: false });
  assert.deepEqual(rows.map((entry) => entry.kind), [NEEDS_YOU_KIND.LATE, NEEDS_YOU_KIND.ATTENTION]);
  assert.equal(rows[0].title, 'Answers that arrived after the close (2)');
  assert.equal(rows[0].detail, 'Not in the grade until you count them');
  assert.equal(rows[0].action, 'Open To review');
  assert.equal(rows[0].studentId, null, 'no name: Home is often on the projector');
  assert.deepEqual(rows[0].target, { tab: 'actionCenter', allClasses: true });
  assert.equal(row({ count: 30, more: true })[0].title, 'Answers that arrived after the close (30+)');
  for (const none of [undefined, null, { status: 'loading' }, { status: 'failed' }, { status: 'ready' }, { count: 0, more: false }]) {
    assert.deepEqual(row(none).map((entry) => entry.kind), [NEEDS_YOU_KIND.ATTENTION]);
  }
  const needsYou = buildNeedsYou({ lateWork: { count: 1 }, classes: CLASSES });
  assert.equal(needsYouEmptyLine({ needsYou, grading: gradingWaiting({ needsYou, questions: { status: 'ready', count: 0 } }), academicCoverage: true }), null, 'the list is not called empty');
});

test('the Grading card counts the late answers, and says so when they could not be read', () => {
  const card = (late) => buildHomeJobs({ day: { inSession: [], next: null }, questions: { status: 'ready', count: 1 }, late, heldKnown: false }).find((job) => job.id === 'grading');
  assert.deepEqual([card({ status: 'ready', count: 2 }).line, card({ status: 'ready', count: 2 }).count], ['1 question from students · Late answers: 2', 3]);
  assert.match(card({ status: 'ready', count: 30, more: true }).line, /Late answers: 30\+$/);
  assert.deepEqual([card({ status: 'failed' }).line, card({ status: 'failed' }).status], ['1 question from students · Late answers could not be read', 'failed']);
  assert.match(card({ status: 'loading' }).line, /Checking late answers…$/);
  assert.match(card({ status: 'loading', slow: true }).line, /Late answers: still loading…$/);
  assert.equal(card({ status: 'ready' }).line, '1 question from students', 'not asked, as in class: not mentioned');
  const inClass = card({ status: 'ready', afterClass: true });
  assert.deepEqual([inClass.line, inClass.count, inClass.status], ['1 question from students · Late answers are checked after class', 1, 'ready']);
  assert.equal(gradingWaiting({ questions: { status: 'ready', count: 0 }, late: { status: 'ready', afterClass: true }, heldKnown: false }).line, 'No review, question or retest waiting · Late answers are checked after class');
  assert.equal(gradingWaiting({ questions: { status: 'ready', count: 0 }, late: { status: 'ready', afterClass: true } }).nothingWaiting, false);
  const nothing = (late) => gradingWaiting({ questions: { status: 'ready', count: 0 }, late }).nothingWaiting;
  assert.deepEqual([nothing({ status: 'ready', count: 0 }), nothing({ status: 'ready', count: 1 }), nothing({ status: 'failed' }), nothing({ status: 'loading' })], [true, false, false, false]);
});

test('Home asks for this teacher\'s own classes, draws the row, opens To review on every class, and asks nothing in class', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  const asked = [];
  let answers = () => ({ answers: WAITING, truncated: false });
  globalThis.__appModuleCallables = { ...globalThis.__appModuleCallables, reviewLateAnswers: async (data) => { asked.push(data); return { data: answers() }; } };
  const views = [];
  Object.assign(globalThis, { window: new EventTarget(), document: new EventTarget() });
  t.after(async () => {
    views.forEach((view) => view.unmount());
    delete globalThis.__appModuleCallables.reviewLateAnswers;
    delete globalThis.window;
    delete globalThis.document;
    await loader.close();
  });
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const NewTeacherHome = (await loader.ssrLoadModule('/src/components/teacher/next/NewTeacherHome.jsx')).default;
  const at = (hour) => new Date(2026, 11, 9, hour, 30).getTime();
  const classSchedule = { version: 2, periods: { 'Period 3': { enabled: true, start: '10:00', end: '11:00' } } };
  const opened = [];
  const props = (nowValue, classes = CLASSES, more = {}) => ({ homeProps: { classes, classSchedule, teacherEmail: TEACHER, nowValue, ...more }, onOpenTab: (...args) => opened.push(args) });
  const home = (...given) => { views.push(mount(NewTeacherHome, props(...given))); return views.at(-1); };
  const grading = (view) => text(all(view.output, (node) => node.props?.['data-job'] === 'grading'));
  const row = (view) => all(view.output, (node) => node.type === 'li' && /arrived after the close/.test(text(node)));

  const before = home(at(8));
  await settle();
  assert.deepEqual(asked, [{ action: 'list', classIds: ['c3', 'c5'], studentIds: [], noClass: false }]);
  assert.equal(row(before).length, 1);
  assert.match(text(row(before)), /Answers that arrived after the close \(2\) · Not in the grade until you count them/);
  assert.match(grading(before), /Late answers: 2/);
  all(row(before), (node) => node.type === 'button')[0].props.onClick();
  assert.deepEqual(opened, [['actionCenter', { classId: null, classPeriod: null }, null]]);

  const during = home(at(10));
  await settle();
  assert.equal(asked.length, 1, 'nothing is asked while a class is in session');
  assert.equal(row(during).length, 0);

  // One Home left open from before the class until after it.
  before.update(props(at(10)));
  await settle();
  assert.equal(asked.length, 1);
  assert.equal(row(before).length, 0, 'the row leaves when the class begins');
  assert.match(grading(before), / · Late answers are checked after class/, 'nothing found is not nothing waiting: the card says when it asks');
  assert.doesNotMatch(grading(before), /Late answers: \d/, 'and gives no count it did not read');
  before.update(props(at(11)));
  await settle();
  assert.equal(asked.length, 2, 'asked again once the class is over');
  assert.doesNotMatch(grading(before), /checked after class/);
  assert.equal(row(before).length, 1);

  // No more classes than the server and To review take.
  home(at(8), Array.from({ length: 34 }, (_, index) => ({ classId: `m${index}`, name: `Class ${index}`, period: `Period ${index + 10}`, teacherOfRecord: TEACHER })));
  await settle();
  assert.equal(asked.at(-1).classIds.length, 30);

  // Its students are named, because an answer can have come with one from another class; the administrator's Home
  // asks for the students in no class too, teaching or not.
  const allStudents = [{ id: 's1', classId: 'c3' }, { id: 's2', classId: 'c5' }, { id: 's3', classId: 'other' }, { id: 's4', classId: null }];
  home(at(8), CLASSES, { allStudents });
  await settle();
  assert.deepEqual(asked.at(-1), { action: 'list', classIds: ['c3', 'c5'], studentIds: ['s1', 's2'], noClass: false });
  // Drawn before the roster is there, it asks again when the roster names a student, and not for the same students again.
  const early = home(at(8), CLASSES, { allStudents: [] });
  await settle();
  const first = asked.length;
  assert.deepEqual(asked.at(-1).studentIds, []);
  early.update(props(at(8), CLASSES, { allStudents: [{ id: 's1', classId: 'c3' }] }));
  await settle();
  assert.equal(asked.length, first + 1);
  assert.deepEqual(asked.at(-1).studentIds, ['s1']);
  early.update(props(at(8), CLASSES, { allStudents: [{ id: 's1', classId: 'c3' }] }));
  await settle();
  assert.equal(asked.length, first + 1, 'the same students in a new list are not asked for again');
  const administrator = home(at(8), CLASSES, { allStudents, isRootAdmin: true, teacherEmail: 'administrator@school.test' });
  await settle();
  assert.deepEqual(asked.at(-1), { action: 'list', classIds: [], studentIds: ['s4'], noClass: true });
  assert.equal(row(administrator).length, 1);
  const without = asked.length;
  home(at(8), CLASSES, { allStudents, teacherEmail: 'nobody@school.test' });
  await settle();
  assert.equal(asked.length, without, 'a teacher with no class asks nothing');
  const visitor = home(at(10), CLASSES, { allStudents, teacherEmail: 'nobody@school.test' });
  await settle();
  assert.equal(asked.length, without);
  assert.ok(grading(visitor));
  assert.doesNotMatch(grading(visitor), /checked after class/, 'in a class that is not theirs: no check is promised that never comes');

  answers = () => ({ answers: [], truncated: false });
  const none = home(at(8));
  await settle();
  assert.equal(row(none).length, 0);
  assert.doesNotMatch(text(none.output), /[Ll]ate answers/);

  answers = () => { throw new Error('unavailable'); };
  const failed = home(at(8));
  await settle();
  assert.match(text(failed.output), /Late answers could not be read\. Try again/);
  assert.match(grading(failed), /Late answers could not be read/);
  answers = () => ({ answers: WAITING, truncated: true });
  const count = asked.length;
  all(all(failed.output, (node) => node.props?.role === 'alert' && /Late answers/.test(text(node))), (node) => node.type === 'button')[0].props.onClick();
  await settle();
  assert.equal(asked.length, count + 1);
  assert.match(text(row(failed)), /\(2\+\)/);
});
