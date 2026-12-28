// A RECOVERY THAT HAS CLOSED ASKS NOTHING MORE AND SENDS NOTHING.
//
// Pressing Submit waits: for the saved answers, and for the student's answer to a
// question. The screen can close during a wait (the student leaves it, or their sign-in
// ends). It then holds no answers of theirs, so it must neither ask again nor turn in.
//
// The screen itself runs here (SectionRecoveryRunner.jsx), with stand-ins for its saved
// answers, its server call and its question box. Synthetic identities only.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

const STAND_INS = {
  '/src/QuestionEngine.jsx': 'export default function QuestionEngine() { return null; }',
  '/src/components/student/useRecoveryAnswerDrafts.js': 'export const page = {}; export default () => page.drafts;',
  '/src/services/sectionRecoveryService.js': 'export const sent = []; export const submitSectionRecovery = async (submission) => { sent.push(submission); return {}; }; export const recoveryErrorCode = () => null; export const fetchSectionRecoveryStatus = async () => null; export const submitRecoveryPracticeItem = async () => null;',
  '/src/ui/Toast.jsx': 'export const asks = []; const confirm = (words) => new Promise((answer) => { asks.push({ ...words, answer }); }); export const useToast = () => ({ confirm });',
};
let loader = null;
before(async () => {
  loader = await startRerenderingLoader({ plugins: [{
    name: 'stand-ins',
    enforce: 'pre',
    load(id) { return STAND_INS[Object.keys(STAND_INS).find((path) => id.split('?')[0].endsWith(path))]; },
  }] });
});
after(async () => { await loader?.close(); });
const settle = () => new Promise((resolve) => { setTimeout(resolve, 5); });

/** One question's Recovery, open, with `prepared` what each look at the saved answers finds. */
const openRecovery = async (prepared) => {
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const { default: SectionRecoveryRunner } = await loader.ssrLoadModule('/src/components/student/SectionRecoveryRunner.jsx');
  const { page } = await loader.ssrLoadModule('/src/components/student/useRecoveryAnswerDrafts.js');
  const { sent } = await loader.ssrLoadModule('/src/services/sectionRecoveryService.js');
  const { asks } = await loader.ssrLoadModule('/src/ui/Toast.jsx');
  sent.length = 0;
  asks.length = 0;
  const nothing = { responses: {}, closed: {}, savedWhere: {}, fromAccount: {} };
  page.drafts = { ...nothing, serverRead: true, saveAnswer: () => true, closeItem: () => true, clearLocal: () => {}, prepareSubmit: async () => ({ ...nothing, ...await prepared() }) };
  const entry = { section: 'dol', label: 'Exit ticket Recovery', state: 'assessment', plan: { opportunity: 1, items: [{ itemId: 'r1', pin: { fingerprint: 'f1' }, question: { type: 'text', prompt: 'One' } }] } };
  const outer = mount(SectionRecoveryRunner, { mode: 'assessment', assignment: { id: 'a-one', title: 'One' }, entry, studentId: 'S_ONE', studentProfile: {}, onExit() {}, onRecord() {}, onStartAssessment() {} });
  const assessment = findElement(outer.output, ({ type }) => type?.name === 'AssessmentRunner');
  const view = mount(assessment.type, assessment.props);
  const submit = findElement(view.output, ({ type, props }) => type === 'button' && /^Submit /.test([props.children].flat(Infinity).join('')));
  return { asks, sent, view, submit: () => { submit.props.onClick(); return settle(); } };
};
const answered = { checkedAccount: true, responses: { r1: { value: '5' } } };

test('open, it asks again on Try again, and turns the answers in', async () => {
  const looks = [{ checkedAccount: false }, answered];
  const { asks, sent, submit } = await openRecovery(() => looks.shift());
  await submit();
  assert.equal(asks.length, 1);
  asks[0].answer(false);
  await settle();
  assert.equal(asks.length, 1, 'the account was read this time');
  assert.deepEqual(sent.map(({ responses }) => responses), [answered.responses]);
});

test('closed while it asks about the account, it does not ask again or turn in, whatever the answer', async () => {
  for (const answer of [false, true]) {
    const { asks, sent, view, submit } = await openRecovery(() => ({ checkedAccount: false }));
    await submit();
    view.unmount();
    asks[0].answer(answer);
    await settle();
    assert.deepEqual([asks.length, sent.length], [1, 0], `answered ${answer}`);
  }
});

test('closed while it asks about unanswered questions, it does not turn in', async () => {
  const { asks, sent, view, submit } = await openRecovery(() => ({ checkedAccount: true }));
  await submit();
  assert.match(asks[0].message, /no saved answer/);
  view.unmount();
  asks[0].answer(true);
  await settle();
  assert.deepEqual([asks.length, sent.length], [1, 0]);
});

test('closed while the saved answers are read, it asks nothing and does not turn in', async () => {
  for (const found of [{ checkedAccount: false }, answered]) {
    let read = null;
    const { asks, sent, view, submit } = await openRecovery(() => new Promise((resolve) => { read = () => resolve(found); }));
    await submit();
    view.unmount();
    read();
    await settle();
    assert.deepEqual([asks.length, sent.length], [0, 0]);
  }
});
