// ITEM ANALYSIS SHOWS A DASH, NOT 0%, WHERE NOBODY HAS ANSWERED (TEKS & Mastery).
//
// "0%" on the first attempt read as everyone wrong. A question everyone did miss still says 0%.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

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

const question = (questionId) => ({
  questionId, type: 'stepAlgebra', activityRole: 'practice', prompt: 'Solve.', dok: 2,
  alignments: [{ framework: 'teks', code: 'A.5A', role: 'primary', evidenceLevel: 'assessed' }],
});

test('a question nobody answered has no rate and no average; one that was missed has its real 0%', async () => {
  const Dashboard = (await loader.ssrLoadModule('/src/TexasStandardsDashboard.jsx')).default;
  const missed = { status: 'incorrect', attemptCount: 2, totalAttempts: 2, lastAttemptAt: '2026-12-01T15:00:00.000Z' };
  const screen = mount(Dashboard, {
    classes: [], loadServerMastery: async () => [],
    assignments: [{ id: 'one', title: 'One', evidencePolicy: { masteryEligible: true }, questions: [question('q1'), question('q2')] }],
    allStudents: [{ id: 's1', classId: 'a', gradesByAssignment: { one: { 0: missed } } }],
  });
  findElement(screen.output, (element) => element.type === 'button' && element.props.children === 'Item Analysis').props.onClick();
  const region = findElement(screen.output, (element) => element.props['aria-label'] === 'Question item analysis');
  const [heads, first, second] = all(region, (element) => element.type === 'tr');
  const labels = all(heads, (element) => element.type === 'th').map(words);
  const cells = (row) => Object.fromEntries(all(row, (element) => element.type === 'td').map((cell, index) => [labels[index], words(cell)]));
  const { Responses, '1st attempt': firstTry, Eventual, 'Avg attempts': average } = cells(first);
  assert.deepEqual([Responses, firstTry, Eventual, average], ['1', '0%', '0%', '2']);
  const empty = cells(second);
  assert.deepEqual([empty.Responses, empty['1st attempt'], empty.Eventual, empty['Avg attempts']], ['0', '—', '—', '—']);
});
