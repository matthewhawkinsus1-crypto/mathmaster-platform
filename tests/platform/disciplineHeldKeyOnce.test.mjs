// A KEY HELD DOWN ON A VIOLATION BUTTON RECORDS ONCE (accessibility review, F62).
//
// A browser presses a button on every repeat of a held Enter, so one held key put several violations on a student's
// record. The keyboard is stood in for here as a browser does it: each Enter keydown presses the button that has it,
// unless the page prevents it; Space presses once, when let go.
import test, { after, afterEach, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';
import { disciplineDateKey } from '../../functions/shared/disciplineTracker.mjs';

const calls = [];
const saved = (sent, more = {}) => ({ id: sent.incidentId || `c1_${sent.tapId}`, classId: 'c1', studentId: 'u-ada', type: 'tardy', detail: '', occurredAtMs: Date.now(), dateKey: disciplineDateKey(Date.now()), form: { state: 'pending' }, ...more });
globalThis.__heldKeyStore = {
  listDisciplineIncidents: async () => ({ incidents: [], hasDistrictForm: true }),
  getDisciplineSettings: async () => ({}),
  recordDisciplineIncident: async (sent) => { calls.push('record'); return saved(sent); },
  voidDisciplineIncident: async (sent) => { calls.push('undo'); return saved(sent, { voidedAtMs: Date.now() }); },
};

let loader;
let Tracker;
let mount;
let screen;
before(async () => {
  loader = await createServer({
    configFile: false, root: path.resolve(import.meta.dirname, '../..'), appType: 'custom', logLevel: 'silent',
    server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' },
    resolve: { alias: [{ find: /^react(?:\/jsx-(?:dev-)?runtime)?$/, replacement: RERENDERING_SHIM }] },
    // The browser's calls to the server, and nothing else, are stood in for.
    plugins: [{
      name: 'discipline-store', enforce: 'pre',
      load: (id) => (id.endsWith('/platform/teacher/disciplineStore.js')
        ? [...readFileSync(id, 'utf8').matchAll(/export const (\w+)/g)].map(([, name]) => `export const ${name} = (...args) => globalThis.__heldKeyStore.${name}(...args);`).join('\n')
        : null),
    }],
  });
  Tracker = (await loader.ssrLoadModule('/src/components/teacher/DisciplineTracker.jsx')).default;
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(async () => { await loader?.close(); delete globalThis.__heldKeyStore; });
const settle = () => new Promise((resolve) => { setTimeout(resolve, 5); });
beforeEach(async () => {
  calls.length = 0;
  screen = mount(Tracker, {
    classes: [{ classId: 'c1', name: 'Algebra I', period: 'Period 1', teacherOfRecord: 'pat@school.example' }],
    students: [{ id: 'u-ada', classId: 'c1', firstName: 'Ada', lastName: 'Rivera' }],
    teacherEmail: 'pat@school.example',
  });
  await settle();
});
// The screen looks again every minute while a violation waits: closed, or a failed test would never end.
afterEach(() => screen.unmount());

/** The way down from the screen to the first button whose text begins so, the button last. */
const wayTo = (node, words, above = []) => {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = wayTo(child, words, above);
      if (found) return found;
    }
    return null;
  }
  if (!node || typeof node !== 'object') return null;
  const way = [...above, node];
  if (node.type === 'button' && [].concat(node.props.children)[0] === words) return way;
  return wayTo(node.props?.children, words, way);
};
/** One keydown on that button, as a browser gives it. `on`: what kind of control has the keyboard. */
const press = (way, key, repeat, on = 'button') => {
  let prevented = false;
  const event = { key, repeat, preventDefault: () => { prevented = true; }, target: { closest: (what) => (what === on ? {} : null) } };
  [...way].reverse().forEach((node) => node.props.onKeyDown?.(event)); // it bubbles
  if (key === 'Enter' && on === 'button' && !prevented) way.at(-1).props.onClick({ currentTarget: { parentElement: null, closest: () => null } });
  return prevented;
};
const hold = async (words, repeats) => {
  press(wayTo(screen.output, words), 'Enter', false);
  for (let times = 0; times < repeats; times += 1) press(wayTo(screen.output, words), 'Enter', true);
  await settle();
};

test('one press held for several repeats records one violation', async () => {
  await hold('Tardy', 4);
  assert.deepEqual(calls, ['record']);
});

test('two presses record two, and one held after them one more', async () => {
  await hold('Tardy', 0);
  await hold('Tardy', 0);
  assert.deepEqual(calls, ['record', 'record']);
  await hold('Tardy', 3);
  assert.equal(calls.length, 3);
});

test('a key held on Undo asks the server once', async () => {
  await hold('Tardy', 0);
  calls.length = 0;
  await hold('Undo', 4);
  assert.deepEqual(calls, ['undo']);
});

test('no other key, and nothing but a button, is held back', () => {
  const way = wayTo(screen.output, 'Tardy');
  assert.equal(press(way, ' ', true), false, 'Space presses when it is let go, so once already');
  assert.equal(press(way, 'Tab', true), false);
  assert.equal(press(way, 'Enter', true, 'select'), false, 'the detail list');
});
