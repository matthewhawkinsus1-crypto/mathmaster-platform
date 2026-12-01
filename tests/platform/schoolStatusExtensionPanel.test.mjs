// The SchoolStatus extension's panel, run as it is (extensions/schoolstatus-messages/panel.js)
// against a stand-in page and a stand-in chrome.*: opening it must never throw,
// and when MathMaster cannot be reached it must say why.
import assert from 'node:assert/strict';
import test from 'node:test';

const IDS = ['#banner', '#counts', '#refresh', '#send', '#stop', '#confirm', '#c-student', '#c-id', '#c-recipients', '#c-body', '#c-yes', '#c-no', '#log'];
let opened = 0;

/** Opens the panel; `answer` is what MathMaster's bridge returns (or throws) for status(). */
const openPanel = async ({ tabs = [{ id: 1 }], answer = { value: null } } = {}) => {
  const nodes = Object.fromEntries(IDS.map((id) => [id, { textContent: '', className: '', dataset: {}, disabled: false, hidden: false, focus() {}, scrollIntoView() {} }]));
  nodes['#banner'].textContent = 'Checking MathMaster…';
  const before = { document: globalThis.document, chrome: globalThis.chrome };
  globalThis.document = { querySelector: (selector) => nodes[selector] };
  globalThis.chrome = {
    tabs: { query: async () => tabs },
    scripting: { executeScript: async () => { if (answer instanceof Error) throw answer; return [{ result: answer }]; } },
    storage: { local: { get: async () => ({}), set: async () => {} } },
  };
  const uncaught = [];
  const note = (error) => uncaught.push(String(error?.message || error));
  // The test runner fails a test for an unhandled rejection by itself; taken here to read it.
  const listeners = process.listeners('unhandledRejection');
  process.removeAllListeners('unhandledRejection');
  process.on('unhandledRejection', note);
  try {
    opened += 1;
    await import(`../../extensions/schoolstatus-messages/panel.js?opened=${opened}`);
    for (let i = 0; i < 5; i += 1) await new Promise((resolve) => { setImmediate(resolve); });
    return { nodes, uncaught };
  } finally {
    process.off('unhandledRejection', note);
    listeners.forEach((listener) => process.on('unhandledRejection', listener));
    Object.assign(globalThis, before);
  }
};

const unreachable = [
  ['MathMaster is not open', { tabs: [] }, /^Open MathMaster in a tab first\.$/],
  ['MathMaster is open twice', { tabs: [{ id: 1 }, { id: 2 }] }, /^Close all but one MathMaster tab/],
  ['the Discipline Tracker is not open', { answer: { missing: true } }, /^Open the Discipline Tracker in MathMaster/],
  ['the tracker answers with an error', { answer: { error: 'You are signed out.' } }, /^You are signed out\.$/],
  ['the page is still loading', { answer: new Error('The frame was removed.') }, /^MathMaster is still loading\. Wait a moment, then press Refresh\.$/],
];

for (const [name, setup, says] of unreachable) {
  test(`${name}: the panel says so, throws nothing, and Send stays off`, async () => {
    const { nodes, uncaught } = await openPanel(setup);
    assert.deepEqual(uncaught, []);
    assert.match(nodes['#banner'].textContent, says);
    assert.notEqual(nodes['#banner'].textContent, 'Checking MathMaster…');
    assert.equal(nodes['#counts'].textContent, '—');
    assert.equal(nodes['#send'].disabled, true);
    assert.equal(nodes['#refresh'].disabled, false);
  });
}

const counts = { queued: 2, inFlight: 0, needsTeacher: 1 };
test('off: says so, and Send stays off whatever is queued', async () => {
  const { nodes, uncaught } = await openPanel({ answer: { value: { mode: 'off', ...counts } } });
  assert.deepEqual(uncaught, []);
  assert.match(nodes['#banner'].textContent, /turned off in MathMaster/);
  assert.match(nodes['#counts'].textContent, /^2 queued · 0 sending now · 1 need you/);
  assert.equal(nodes['#send'].disabled, true);
});

test('test mode: names the test students, or says none are listed, and Send is on', async () => {
  const listed = await openPanel({ answer: { value: { mode: 'test', testDistrictIds: ['T1', 'T2'], ...counts } } });
  assert.match(listed.nodes['#banner'].textContent, /^TEST MODE: only test students \(T1, T2\)/);
  assert.equal(listed.nodes['#send'].disabled, false);
  const none = await openPanel({ answer: { value: { mode: 'test', ...counts } } });
  assert.deepEqual([...listed.uncaught, ...none.uncaught], []);
  assert.match(none.nodes['#banner'].textContent, /none listed/);
});

test('live: says so in so many words; with nothing queued Send is off', async () => {
  const { nodes, uncaught } = await openPanel({ answer: { value: { mode: 'live', ...counts, queued: 0 } } });
  assert.deepEqual(uncaught, []);
  assert.equal(nodes['#banner'].textContent, 'LIVE: messages go to families.');
  assert.equal(nodes['#send'].disabled, true);
});
