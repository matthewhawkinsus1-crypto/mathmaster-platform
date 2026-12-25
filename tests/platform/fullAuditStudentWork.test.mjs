/*
 * THE FULL AUDIT ASKS WHETHER STUDENTS HAVE WORKED ON THE LESSON.
 *
 * Its page holds the short roster, with no grades in it, so the audit always
 * said "Student activity status unavailable", also for a lesson seven students
 * had worked on. It asks the server now, once its answer is open.
 */
import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

let loader;
let mount;
let Audit;
const realNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
before(async () => {
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard: { writeText: async () => {} } } });
  loader = await startRerenderingLoader();
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
  Audit = (await loader.ssrLoadModule('/src/components/teacher/FullAssignmentAudit.jsx')).default;
});
after(async () => {
  if (realNavigator) Object.defineProperty(globalThis, 'navigator', realNavigator);
  await loader?.close();
});

const words = (node) => {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (Array.isArray(node)) return node.map(words).join('');
  if (typeof node === 'object') return words(node.props?.children);
  return String(node);
};
const settle = () => new Promise((resolve) => { setTimeout(resolve, 10); });
const WORKED = /Students have already worked on this assignment/;
const UNKNOWN = /Student activity status unavailable/;
const REPLY = {
  repairPacketVersion: 2, repairScope: 'fullAssignmentAudit', assignmentId: 'a1', baseRevision: 7, replacements: [],
  auditResults: [{ questionId: 'q1', classification: 'passed', reason: 'ok' }],
};

/** The audit with its answer imported; `ask` answers for the server (every test gives one: the real call never runs). */
const reviewed = async (ask, props = {}) => {
  const asked = [];
  const given = {
    assignmentV5: { sections: [{ questions: [{ questionId: 'q1' }] }] }, assignmentId: 'a1', baseRevision: 7, authorized: true,
    askForWork: (input) => { asked.push(input); return ask(input); }, ...props,
  };
  const view = mount(Audit, given);
  const press = (label) => findElement(view.output, (node) => node.type === 'button' && words(node).startsWith(label)).props.onClick();
  press('Full Assignment Audit');
  // It copies the audit package first.
  await press('Continue to Full Audit');
  assert.deepEqual(asked, [], 'nothing is asked before there is an answer to review');
  await findElement(view.output, (node) => node.type === 'input' && node.props.type === 'file')
    .props.onChange({ target: { files: [{ text: async () => JSON.stringify(REPLY) }], value: 'x' } });
  await settle();
  assert.match(words(view.output), /1 audited/);
  return { said: words(view.output), asked, saidOf: (assignmentId) => { view.update({ ...given, assignmentId }); return words(view.output); } };
};

test('the server says students have worked: the audit says so', async () => {
  const { said, asked } = await reviewed(async () => ({ everyStudent: true, hasStudentWork: true }));
  assert.deepEqual(asked, [{ assignmentId: 'a1' }], 'one question');
  assert.match(said, WORKED);
  assert.doesNotMatch(said, UNKNOWN);
});

test('the server says no student has: neither warning', async () => {
  const { said } = await reviewed(async () => ({ everyStudent: true, hasStudentWork: false }));
  assert.doesNotMatch(said, WORKED);
  assert.doesNotMatch(said, UNKNOWN);
});

test('refused, failed, still asking, or an answer about some students only: the caution stays', async () => {
  for (const ask of [
    async () => { throw Object.assign(new Error('no'), { code: 'functions/permission-denied' }); },
    () => new Promise(() => {}),
    async () => ({ hasStudentWork: false }),
  ]) {
    // eslint-disable-next-line no-await-in-loop
    assert.match((await reviewed(ask)).said, UNKNOWN);
  }
});

test('a page that already holds the grades is an answer: nothing is asked', async () => {
  const { said, asked } = await reviewed(async () => { throw new Error('not needed'); }, { activityStatus: 'present' });
  assert.deepEqual(asked, []);
  assert.match(said, WORKED);
});

test('the answer is about its own lesson: another lesson in the same place gets the caution', async () => {
  const { said, saidOf } = await reviewed(async () => ({ everyStudent: true, hasStudentWork: false }));
  assert.doesNotMatch(said, UNKNOWN);
  assert.match(saidOf('a2'), UNKNOWN);
});
