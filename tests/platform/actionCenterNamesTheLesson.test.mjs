// EACH ROW OF THE ACTION CENTER NAMES ITS LESSON.
//
// "Prepare grade export" for one class read the same on every row, eighteen of them on one school: which lesson was
// known and not shown.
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

const item = (id, assignmentId) => ({ id, kind: 'gradeUpload', status: 'open', title: 'Prepare grade export', summary: 'Ready.', classLabel: 'Class A', assignmentId, createdAt: '2026-12-18', availableActions: [] });

test('two exports for one class can be told apart, and a row about no lesson, or one that is gone, names none', async () => {
  const ActionCenter = (await loader.ssrLoadModule('/src/components/teacher/TeacherActionCenter.jsx')).default;
  const { output } = mount(ActionCenter, {
    nowValue: Date.parse('2026-12-22T15:00:00Z'),
    assignments: [{ id: 'a1', title: 'Slope Foundations' }, { id: 'a2', title: 'Linear Functions' }],
    projectedItems: [item('i1', 'a1'), item('i2', 'a2'), item('i3', null), item('i4', 'gone')],
  });
  const rows = all(output, (element) => element.type === 'tr').slice(1);
  const lessons = rows.map((row) => all(row, (element) => 'data-action-lesson' in element.props).map(words));
  assert.deepEqual(lessons.flat().sort(), ['Linear Functions', 'Slope Foundations']);
  assert.equal(lessons.filter((names) => names.length === 0).length, 2);
});
