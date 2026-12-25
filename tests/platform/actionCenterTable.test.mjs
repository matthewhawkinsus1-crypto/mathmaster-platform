// THE ACTION CENTER'S TABLE READS AS A TABLE: ITS HEADINGS STAND OVER THEIR COLUMNS.
//
// Everything was centred with no space between columns. Headings and cells share one left edge and one padding.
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

test('every heading and every cell has the same space round it, the headings start where the cells do, and the lists are styled', async () => {
  const ActionCenter = (await loader.ssrLoadModule('/src/components/teacher/TeacherActionCenter.jsx')).default;
  const { output } = mount(ActionCenter, {
    nowValue: Date.parse('2026-12-22T15:00:00Z'),
    projectedItems: [{ id: 'i1', kind: 'gradeUpload', status: 'open', title: 'Prepare grade export', summary: 'Ready.', classLabel: 'Class A', createdAt: '2026-12-18', availableActions: [] }],
  });
  assert.equal(output.props.style.textAlign, 'left', 'the app\'s root centres text');
  const heads = all(output, (element) => element.type === 'th');
  const cells = all(output, (element) => element.type === 'td');
  assert.equal(heads.length, 6);
  assert.equal(cells.length, 6);
  for (const head of heads) assert.equal(head.props.style.textAlign, 'left', words(head));
  const [padding] = new Set([...heads, ...cells].map((element) => element.props.style?.padding));
  assert.match(padding, /^\d+px \d+px$/);
  for (const element of [...heads, ...cells]) assert.equal(element.props.style?.padding, padding, words(element));
  const lists = all(output, (element) => element.type === 'select');
  assert.equal(lists.length, 3);
  for (const list of lists) assert.equal(list.props.className, 'tw-select');
});
