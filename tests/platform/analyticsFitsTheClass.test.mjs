// ANALYTICS SHOWS ALGEBRA I'S STRANDS ONLY WHERE SOMEONE IS IN ALGEBRA I OR HAS DONE ITS WORK, AND STARTS EVERYTHING AT THE LEFT.
//
// A class in Algebra II was shown a table of Algebra I strands, all "Not enough evidence". Its row names were centred
// under headings at the left.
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

const open = async (courses, masteryProfilesByStudentId = {}) => {
  const Dashboard = (await loader.ssrLoadModule('/src/components/analytics/TeacherAnalyticsDashboard.jsx')).default;
  const { DistrictAnalyticsView } = await loader.ssrLoadModule('/src/components/analytics/DistrictAnalyticsView.jsx');
  const students = courses.map((_, index) => ({ id: `s${index}` }));
  const { output } = mount(Dashboard, { students, masteryProfilesByStudentId, learningProfilesByStudentId: Object.fromEntries(courses.map((courseId, index) => [`s${index}`, courseId ? { courseId } : undefined])) });
  const view = findElement(output, (element) => element.type === DistrictAnalyticsView);
  return { output, drawn: DistrictAnalyticsView(view.props) };
};
const strands = (drawn) => findElement(drawn, (element) => element.props['aria-label'] === 'Estimated mastery by Algebra I strand');

test('the Algebra I table is there for Algebra I, for a mix with it, and while no course is known', async () => {
  for (const courses of [['algebra1'], ['algebra2', 'algebra1'], [], [null]]) assert.ok(strands((await open(courses)).drawn), JSON.stringify(courses));
});

test('and not for a class in another course, whose other numbers stay', async () => {
  const { drawn } = await open(['algebra2', 'algebra2']);
  assert.equal(strands(drawn), null);
  assert.ok(all(drawn, (element) => element.props?.label === 'SAT Math on track').length === 1);
});

test('a class in another course that has done Algebra I work keeps the table, with its numbers', async () => {
  const { drawn } = await open(['algebra2', 'algebra2'], { s0: { teks: { 'A.5A': { mastery: { estimate: 62 } } } } });
  assert.ok(strands(drawn), 'the table is there');
  assert.match(words(strands(drawn)), /62%/);
});

test('both halves of the page start at the left', async () => {
  const { output, drawn } = await open(['algebra1']);
  assert.equal(output.props.style?.textAlign, 'left');
  assert.equal(drawn.props.style?.textAlign, 'left');
});
