// THE NEW TEACHER VIEW: TEAMS → ROUTES & MAKE-UPS, ONE LINE A LESSON
// (docs/plans/2026-12-07-teacher-view-redesign.md, section 12). The lines come
// from the real buildTeamsRouting; the controls and saves are TeamsRoutingScreen's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTeamsRouting } from '../../src/platform/gradeTransfer/teamsRoutingModel.js';
import { ROUTE_FILTERS, filterRoutes, routeFacts } from '../../src/platform/teacher/nextView/routesModel.js';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM, findElement } from './helpers/rerenderingComponent.mjs';

const SECTION = '15001/01';
const target = (id, name, more = {}) => ({ key: `c1__${id}__classwork`, name, dueDate: '2026-11-10', closed: true, rows: [], ...more });
const targets = [target('roots', 'Roots - Classwork'), target('quiz', 'Quiz 3 - DOL', { category: 'Test' }), target('mu', 'Roots Make-Up - Classwork'), target('new', 'Curves - Classwork')];
const routing = buildTeamsRouting({
  targets,
  sections: [{ sectionRef: SECTION }],
  teamsColumns: { [SECTION]: { readAt: 'x', columns: [{ id: 'A1', name: 'Sq. roots (paper)', dueDate: '2026-11-10' }, { id: 'A2', name: 'Quiz 3', dueDate: '2026-11-10' }] } },
  matches: { [`${targets[0].key}@${SECTION}`]: { columnId: 'A1' }, [`${targets[1].key}@${SECTION}`]: { columnId: 'A2' } },
  routes: { [targets[2].key]: { post: 'none' } },
});
const names = (lines) => lines.map((line) => line.name);

test('a lesson is found by its name or by the TEAMS assignment it goes to, and by kind', () => {
  assert.deepEqual(names(filterRoutes(routing.lines)), names(routing.lines), 'everything, in the routing\'s own order');
  assert.deepEqual(names(filterRoutes(routing.lines, { search: ' paper  SQ ' })), ['Roots - Classwork']);
  assert.deepEqual(names(filterRoutes(routing.lines, { only: 'unmatched' })), ['Curves - Classwork']);
  assert.deepEqual(names(filterRoutes(routing.lines, { only: 'notSent' })), ['Roots Make-Up - Classwork']);
  assert.deepEqual(names(filterRoutes(routing.lines, { only: 'test' })), ['Quiz 3 - DOL']);
  assert.deepEqual(names(filterRoutes(routing.lines, { only: 'notSent', search: 'quiz' })), []);
  const own = { kind: 'teams', name: 'District Benchmark', category: 'Test', unmatched: true, makeup: { current: { assignmentId: 'm1' } } };
  assert.deepEqual(ROUTE_FILTERS.filter((entry) => entry.keeps(own)).map((entry) => entry.id), ['all', 'test', 'makeups', 'teams'], 'a TEAMS assignment of the teacher\'s own is not an unmatched lesson');
});

test('a closed line says the route, the category and what is wrong, and never says Counted of a route it does not know', () => {
  const says = (name) => routeFacts(routing.lines.find((line) => line.name === name)).map((fact) => fact.text);
  assert.deepEqual(says('Roots - Classwork'), ['Counted', 'Daily']);
  assert.deepEqual(says('Quiz 3 - DOL'), ['Counted', 'Test']);
  assert.deepEqual(says('Roots Make-Up - Classwork'), ['Not sent']);
  assert.deepEqual(says('Curves - Classwork'), ['Counted', 'Daily', 'Unmatched']);
  assert.deepEqual(routeFacts({ kind: 'lesson', route: 'later', category: 'Daily' }).map((fact) => fact.text), ['later', 'Daily']);
});

test('one line opens at a time, on the screen\'s own controls; a long class shows 30 until asked', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const RoutesList = (await loader.ssrLoadModule('/src/components/teacher/next/RoutesList.jsx')).default;
  const lines = Array.from({ length: 45 }, (_, index) => ({ key: `k${index}`, kind: 'lesson', name: `Lesson ${index}`, due: '2026-11-04', route: '', category: 'Daily', sections: [], unmatched: false }));
  const drawn = [];
  const view = mount(RoutesList, { lines, counts: { unmatched: 0 }, className: 'Period 1', drawLine: (line) => { drawn.push(line.key); return `controls of ${line.name}`; }, onRefresh: () => {} });
  const all = (node, keeps, found = []) => {
    if (Array.isArray(node)) node.forEach((child) => all(child, keeps, found));
    else if (node && typeof node === 'object') { if (keeps(node)) found.push(node); all(node.props?.children, keeps, found); }
    return found;
  };
  const toggles = () => all(view.output, (node) => node.props?.className === 'tn-routes__line');
  assert.equal(toggles().length, 30);
  assert.deepEqual(drawn, [], 'no lesson\'s controls are built until its line is pressed');
  toggles()[2].props.onClick();
  toggles()[4].props.onClick();
  assert.deepEqual(toggles().map((node, index) => (node.props['aria-expanded'] ? index : null)).filter((index) => index !== null), [4]);
  assert.equal(drawn.at(-1), 'k4');
  findElement(view.output, (node) => node.type === 'button' && all([node], () => true)[0].props.children?.[0] === 'Show all ').props.onClick();
  assert.equal(toggles().length, 45);
});
