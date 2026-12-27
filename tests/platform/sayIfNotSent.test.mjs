// A CHANGE THAT WAITS FOR THE INTERNET SAYS SO, AND ONE THAT IS SENT SAYS NOTHING MORE.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const load = () => import(`../../src/app/teacher/sayIfNotSent.js?${Math.random()}`);
const SAID = ['Not sent yet.', 'It will be sent when the internet is back. Keep this page open.'];
const online = (t, value) => {
  const before = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { onLine: value } });
  t.after(() => { if (before) Object.defineProperty(globalThis, 'navigator', before); else delete globalThis.navigator; });
};
const settle = () => new Promise((resolve) => { setImmediate(resolve); });

test('offline: said at once, and the change still lands when the connection returns', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  online(t, false);
  const { sayIfNotSent } = await load();
  const said = [];
  let send;
  const saving = sayIfNotSent((...words) => said.push(words), new Promise((resolve) => { send = resolve; }));
  t.mock.timers.tick(1);
  assert.deepEqual(said, [SAID]);
  send('saved');
  assert.equal(await saving, 'saved');
  t.mock.timers.tick(60000);
  assert.equal(said.length, 1, 'once');
});

test('Wi-Fi with nothing behind it: said after eight seconds', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  online(t, true);
  const { sayIfNotSent } = await load();
  const said = [];
  sayIfNotSent((...words) => said.push(words), new Promise(() => {}));
  t.mock.timers.tick(7999);
  assert.deepEqual(said, []);
  t.mock.timers.tick(1);
  assert.deepEqual(said, [SAID]);
});

test('a change that is sent, or refused, is never called waiting; the refusal goes on to the pop-up', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  online(t, true);
  const { sayIfNotSent } = await load();
  const said = [];
  assert.equal(await sayIfNotSent((...words) => said.push(words), Promise.resolve(7)), 7);
  await assert.rejects(sayIfNotSent((...words) => said.push(words), Promise.reject(new Error('no'))), /^Error: no$/);
  await settle();
  t.mock.timers.tick(60000);
  assert.deepEqual(said, []);
});

test('a whole class marked at once is one notice; a change later on is another', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  online(t, false);
  const { sayIfNotSent } = await load();
  const said = [];
  for (let student = 0; student < 30; student += 1) sayIfNotSent((...words) => said.push(words), new Promise(() => {}));
  t.mock.timers.tick(1);
  assert.equal(said.length, 1);
  t.mock.timers.tick(10000);
  sayIfNotSent((...words) => said.push(words), new Promise(() => {}));
  t.mock.timers.tick(1);
  assert.equal(said.length, 2);
});

test('every change a class, attendance or library control writes itself is watched', () => {
  const EXPECTED = { assignmentLibrary: 6, attendanceExtension: 3, classSettings: 2, dolClass: 4, warmupSection: 2 };
  for (const [name, count] of Object.entries(EXPECTED)) {
    const text = readFileSync(new URL(`../../src/app/teacher/controls/${name}Controls.js`, import.meta.url), 'utf8');
    assert.equal(text.match(/await sayIfNotSent\(toastInfo, /g)?.length, count, name);
    assert.doesNotMatch(text, /await (?:updateDoc|setDoc|addDoc|writeSharedSetting|batch\.commit)\(/, `${name}: none is left out`);
  }
});
