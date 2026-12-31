// A STEP NEVER LOSES THE CURSOR TO THE BOX IT OPENS (polish row 522).
//
// On a secure Test a part's answer box opens by itself, on the digit that
// finishes its step. It used to take the cursor as it opened, so "125" typed
// in the step left 1 in the step and 25 in the answer. The box that opens
// under the student's typing now leaves the cursor where it is. Every box
// that is on the screen from the start, or that a press opens, takes the
// cursor as before.
//
// The real RichQuestionRuntime is mounted (helpers/toolUndoRender.mjs). Real
// keys in a real browser: tests/browser/secureExamNavigation.mjs, journey "step".
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { openToolUndoRenderer, errorText } from './helpers/toolUndoRender.mjs';

let rendererPromise = null;
const renderer = () => { rendererPromise ||= openToolUndoRenderer({ cacheName: 'secure-step-cursor' }); return rendererPromise; };
after(async () => { if (rendererPromise) await (await rendererPromise).close(); });

const STEP = { kind: 'factorPair', of: 'x^2 + 5x + 6' };
const field = (checkpoint = STEP) => ({ id: 'factors', label: 'Factored form', inputProfile: 'text', ...(checkpoint ? { checkpoint } : {}) });
const OTHER = { id: 'root', label: 'One zero', inputProfile: 'text' };

/** Opens the item and lists, in order, each answer box told to take the cursor. */
const open = async (fields, props = {}) => {
  const { openModule, load } = await renderer();
  // The step loads lazily, through the engine: here already, so it is drawn at once.
  await load('/src/QuestionEngine.jsx');
  await load('/src/platform/supports/showTheStep/ShowTheStep.jsx');
  const taken = [];
  const proto = Object.getPrototypeOf(document.createElement('input'));
  const own = Object.getOwnPropertyDescriptor(proto, 'focus');
  Object.defineProperty(proto, 'focus', { configurable: true, writable: true, value() { if (this.getAttribute?.('data-secure-answer-editor')) taken.push(this.getAttribute('aria-label')); } });
  const opened = await openModule('/src/components/question/RichQuestionRuntime.jsx', {
    render: ({ Module, h }) => h(Module, {
      question: { questionInstanceId: 'row-522', prompt: 'Factor.', responseFields: fields },
      mode: 'secureTest', draftKey: null, initialResponsePayload: null, onSubmit: async () => ({}), onDraftChange() {}, ...props,
    }),
  });
  const box = (name) => opened.interact.boxes().findIndex((node) => node.getAttribute(name === 'answer' ? 'data-secure-answer-editor' : 'data-step-entry') === (name === 'answer' ? 'text' : name));
  return {
    ...opened,
    taken,
    has: (name) => box(name) >= 0,
    type: async (name, value) => { assert.ok(box(name) >= 0, `the ${name} box is on the screen`); await opened.interact.type(value, box(name)); },
    close: async () => {
      await opened.close();
      if (own) Object.defineProperty(proto, 'focus', own); else delete proto.focus;
    },
  };
};
const run = async (fields, props, work) => {
  const opened = await open(fields, props);
  try {
    await work(opened);
    assert.deepEqual(errorText(opened), []);
  } finally { await opened.close(); }
};

for (const [name, fields, props] of [
  ['an item of one field', [field()], {}],
  ['an item of two fields, one part at a time', [field(), OTHER], { partByPart: true }],
]) {
  test(`secure Test, ${name}: the box opens under the typing and does not take the cursor`, async () => {
    await run(fields, props, async (item) => {
      await item.type('pair-0', '2');
      assert.equal(item.has('answer'), false, 'no answer box before the step is done');
      await item.type('pair-1', '1');
      assert.equal(item.has('answer'), true, 'the first digit that finishes the step opens the box');
      assert.deepEqual(item.taken, [], 'and the cursor stays in the step');
      // Emptied and typed again, the box closes and opens again.
      await item.type('pair-1', '');
      assert.equal(item.has('answer'), false);
      await item.type('pair-1', '3');
      assert.equal(item.has('answer'), true);
      assert.deepEqual(item.taken, [], 'still in the step');
    });
  });
}

test('a box on the screen from the start takes the cursor as before', async () => {
  await run([field(null)], {}, async (item) => { assert.deepEqual(item.taken, ['Factored form'], 'a field with no step'); });
  await run([field()], { initialResponsePayload: { responses: { factors: '(x+2)(x+3)' } } }, async (item) => { assert.deepEqual(item.taken, ['Factored form'], 'a field answered before the item opened'); });
  await run([field()], { studentSupportProfile: { accommodations: ['every-part-at-once'] } }, async (item) => { assert.equal(item.taken.length, 1, 'See every part at once'); });
});

test('Corrections: "Check my step" opens the box and moves the cursor to it, as before', async () => {
  await run([field()], { mode: 'corrections' }, async (item) => {
    await item.type('pair-0', '2');
    await item.type('pair-1', '3');
    assert.equal(item.has('answer'), false, 'typing opens nothing there');
    assert.deepEqual(item.taken, []);
    await item.interact.press(item.interact.buttons().find((node) => /^Check my step/.test(node.textContent)));
    assert.equal(item.has('answer'), true);
    assert.deepEqual(item.taken, ['Factored form']);
  });
});
