// "THESE FILTERS" IS FOR A TEACHER WHO SET ONE.
//
// Opened with nothing in it, it said "No open actions match these filters." to someone who had chosen no filter.
// The new sentence says only what is on the screen: it cannot promise that nothing is waiting, because the screen is
// not told when family follow-ups, support events, discipline rows or retests are late or could not be read.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RERENDERING_SHIM, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

let loader;
let mount;
before(async () => {
  loader = await startRerenderingLoader();
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(async () => { await loader?.close(); });

// Every element `match` accepts, in the order drawn; and the words an element draws itself.
const all = (node, match, found = []) => {
  if (Array.isArray(node)) node.forEach((child) => all(child, match, found));
  else if (node && typeof node === 'object' && 'props' in node) {
    if (match(node)) found.push(node);
    all(node.props?.children, match, found);
  }
  return found;
};
const words = (node) => (Array.isArray(node) ? node.map(words).join('') : node && typeof node === 'object' ? words(node.props?.children) : typeof node === 'string' || typeof node === 'number' ? String(node) : '');

const NOTHING = 'No open actions to show right now.';
const open = async (props = {}) => {
  const ActionCenter = (await loader.ssrLoadModule('/src/components/teacher/TeacherActionCenter.jsx')).default;
  const screen = mount(ActionCenter, { nowValue: Date.parse('2026-12-22T15:00:00Z'), classes: [{ classId: 'c1', name: 'Class A' }], projectedItems: [], ...props });
  const said = () => all(screen.output, (element) => element.type === 'p').slice(1).map(words);
  const choose = (list, value) => { all(screen.output, (element) => element.type === 'select')[list].props.onChange({ target: { value } }); screen.rerender?.(); };
  return { said, choose };
};

test('with no filter chosen, it does not speak of filters', async () => {
  assert.deepEqual((await open()).said(), [NOTHING]);
});

test('with any one filter chosen it says none match; taken off again, it does not', async () => {
  for (const [list, value, off, sentence] of [
    [0, 'c1', '', 'No open actions match these filters.'],
    [1, 'gradeUpload', '', 'No open actions match these filters.'],
    [2, 'completed', 'open', 'No completed actions match these filters.'],
  ]) {
    const { said, choose } = await open();
    choose(list, value);
    assert.deepEqual(said(), [sentence]);
    choose(list, off);
    assert.deepEqual(said(), [NOTHING]);
  }
});

test('while grade exports are still being checked it says neither', async () => {
  assert.deepEqual((await open({ gradeExportsLoading: true })).said(), ['Checking grade exports…']);
});

test('the browser journey that watches for an empty screen knows both sentences', () => {
  const journey = readFileSync(new URL('../browser/teacherWorkflow/actionCenterReopenJourneys.mjs', import.meta.url), 'utf8');
  const looksFor = new RegExp(journey.match(/const none = .*\/(.+)\/\.test\(p\.textContent\)/)[1]);
  for (const sentence of [NOTHING, 'No open actions match these filters.']) assert.match(sentence, looksFor);
});
