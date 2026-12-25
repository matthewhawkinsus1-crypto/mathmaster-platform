/*
 * CLASS → CLASS PAGE, IN A SCHOOL WITH NO CLASSES.
 *
 * It drew eight cards, "Period 1" to "Period 8", each with no students: classes
 * that do not exist. A school whose students have a period but no class record
 * yet still needs the cards of those periods.
 */
import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { RERENDERING_SHIM, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

let loader;
let mount;
let ClassPage;
before(async () => {
  loader = await startRerenderingLoader();
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
  ClassPage = (await loader.ssrLoadModule('/src/ClassesWorkspace.jsx')).default;
});
after(async () => { await loader?.close(); });

const words = (node) => {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (Array.isArray(node)) return node.map(words).join(' ');
  if (typeof node === 'object') return words(node.props?.children);
  return String(node);
};
const cards = (node, found = []) => {
  if (Array.isArray(node)) node.forEach((child) => cards(child, found));
  else if (node && typeof node === 'object') {
    if (node.type === 'button') found.push(words(node));
    cards(node.props?.children, found);
  }
  return found;
};
const page = (props) => mount(ClassPage, { nowValue: 0, ...props }).output;
const NONE = /No classes yet\. Rosters, pacing, grades and weekly goals all belong to a class\./;

test('no classes and no students: it says so, and draws no card', () => {
  const output = page({});
  assert.match(words(output).replace(/\s+/g, ' '), NONE);
  assert.deepEqual(cards(output), []);
});

test('students with a period and no class record: only the periods they are in', () => {
  const output = page({ allStudents: [{ id: 's1', classPeriod: 'Period 3' }, { id: 's2', classPeriod: 'Period 3' }, { id: 's3', classPeriod: 'Period 5' }] });
  assert.deepEqual(cards(output).map((card) => card.match(/Period \d/)[0]), ['Period 3', 'Period 5']);
  assert.match(cards(output)[0], /2\s+student\s*s/);
  assert.doesNotMatch(words(output), NONE);
});

test('a school with classes is unchanged: every class, also one with no students', () => {
  const output = page({ classes: [{ classId: 'c1', name: 'Algebra I', period: 'Period 1', status: 'active' }] });
  assert.equal(cards(output).length, 1);
  assert.doesNotMatch(words(output), NONE);
});
