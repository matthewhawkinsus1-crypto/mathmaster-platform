/*
 * GRADING → TESTS, "CREATE A PRACTICE TEST": THE STUDENT BOX FOLLOWS THE CLASS AT THE TOP.
 *
 * It listed every student of every class and started on the first, whichever
 * class was chosen, so a test could be made for a student of another class.
 */
import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

let loader;
let mount;
let Tests;
let made;
before(async () => {
  globalThis.practiceTestMade = async (input) => { made.push(input.studentId); return { session: { examSessionId: 'x1' } }; };
  loader = await startRerenderingLoader({ plugins: [{
    name: 'practice-test-answer',
    enforce: 'pre',
    // Making one is answered here: a test never reaches a server.
    transform: (code, id) => (id.endsWith('/assessment/TeacherSecureExamDashboard.jsx')
      ? code.replace('await createSecureExamSession(', 'await globalThis.practiceTestMade(') : null),
  }] });
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
  Tests = (await loader.ssrLoadModule('/src/components/assessment/TeacherSecureExamDashboard.jsx')).default;
});
after(async () => { delete globalThis.practiceTestMade; await loader?.close(); });

const CLASSES = ['c1', 'c2', 'c3'].map((classId, index) => ({ classId, name: classId, period: `Period ${index + 1}`, status: 'active' }));
const student = (id, lastName, classId, period) => ({ id, firstName: 'A', lastName, classId, classPeriod: period });
const STUDENTS = [student('s3', 'Adler', 'c2', 'Period 2'), student('s1', 'Reed', 'c1', 'Period 1'), student('s2', 'Baker', 'c1', 'Period 1')];
const page = (classId) => ({ students: STUDENTS, classes: CLASSES, classId, testCycleAssignments: [] });
const box = (view) => findElement(view.output, (node) => node.type === 'select');
const listed = (view) => box(view).props.children.flat().map((option) => option.props.value).filter(Boolean);
const make = (view) => findElement(view.output, (node) => node.type === 'form').props.onSubmit({ preventDefault: () => {} });

test('with a class chosen the box lists and starts on that class\'s students, and the test is made for them', async () => {
  made = [];
  const view = mount(Tests, page('c1'));
  assert.deepEqual(listed(view), ['s2', 's1']);
  assert.equal(box(view).props.value, 's1');
  await make(view);
  assert.deepEqual(made, ['s1']);
});

test('another class: another list, and the last choice is not carried into it', async () => {
  made = [];
  const view = mount(Tests, page('c1'));
  box(view).props.onChange({ target: { value: 's2' } });
  assert.equal(box(view).props.value, 's2');
  view.update(page('c2'));
  assert.deepEqual(listed(view), ['s3']);
  await make(view);
  assert.deepEqual(made, ['s3']);
});

test('a class with no students offers none, and makes nothing', async () => {
  made = [];
  const view = mount(Tests, page('c3'));
  assert.deepEqual(listed(view), []);
  assert.equal(box(view).props.value, '');
  await make(view);
  assert.deepEqual(made, []);
});

test('all classes, and "Choose student…", work as before', async () => {
  made = [];
  const view = mount(Tests, page(null));
  assert.deepEqual(listed(view), ['s3', 's2', 's1']);
  assert.equal(box(view).props.value, 's3');
  box(view).props.onChange({ target: { value: '' } });
  assert.equal(box(view).props.value, '');
  await make(view);
  assert.deepEqual(made, []);
});
