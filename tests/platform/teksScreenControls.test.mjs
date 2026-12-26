// TEKS & MASTERY'S BUTTONS ARE THE PRODUCT'S OWN, AND ITS CLASS LIST DOES NOT CONTRADICT THE CLASS BAR.
//
// The four exports and the six views were the browser's grey boxes, and a list reading "All classes" stood under a
// class already chosen. The screen is kept from render to render here (helpers/rerenderingComponent.mjs) with made-up
// classes: another class chosen in the class bar arrives as new props.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

let loader;
let Dashboard;
let mount;
before(async () => {
  loader = await startRerenderingLoader();
  Dashboard = (await loader.ssrLoadModule('/src/TexasStandardsDashboard.jsx')).default;
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(async () => { await loader?.close(); });

const loadServerMastery = async () => [];
const propsFor = (...classIds) => ({
  loadServerMastery,
  classes: classIds.map((classId) => ({ classId, course: 'algebra1', name: `Class ${classId}`, period: 'Period 1' })),
  allStudents: classIds.map((classId) => ({ id: `s-${classId}`, classId })),
});
const open = (props) => {
  const mounted = mount(Dashboard, props);
  const find = (match) => findElement(mounted.output, match)?.props;
  return {
    update: mounted.update,
    button: (label) => find((element) => element.type === 'button' && element.props.children === label),
    classList: () => find((element) => element.type === 'select' && element.props['aria-label'] === 'Class'),
    shown: () => find((element) => Array.isArray(element.props?.students) && 'profilesByStudentId' in element.props).students.map((student) => student.id),
  };
};
const VIEWS = ['Student Matrix', 'Demand & Complexity', 'CCMR Readiness', 'Item Analysis', 'TEKS Registry', 'TEKS Pathway'];

test('every export and every view is a styled button, and the view on the screen is the pressed one', () => {
  const screen = open(propsFor('a', 'b'));
  for (const label of ['Export TEKS CSV', 'Export Matrix', 'Export Items', 'Full JSON']) {
    assert.match(screen.button(label)?.className || '', /\btw-btn\b/, label);
  }
  const pressed = () => VIEWS.filter((label) => screen.button(label)['aria-pressed'] === true);
  for (const label of VIEWS) assert.match(screen.button(label)?.className || '', /\btw-chip\b/, label);
  assert.deepEqual(pressed(), ['Student Matrix']);
  screen.button('Item Analysis').onClick();
  assert.deepEqual(pressed(), ['Item Analysis']);
});

test('the class list is there to choose among classes, and not when one class is already chosen', () => {
  assert.equal(open(propsFor('a', 'b')).classList()?.value, 'All');
  assert.equal(open(propsFor('a')).classList(), undefined);
});

test('a class picked in the screen\'s own list does not empty the screen after the class bar moves on', () => {
  const screen = open(propsFor('a', 'b'));
  screen.button('Demand & Complexity').onClick();
  screen.classList().onChange({ target: { value: 'b' } });
  assert.deepEqual(screen.shown(), ['s-b']);
  screen.update(propsFor('a'));
  assert.deepEqual(screen.shown(), ['s-a'], 'class b was picked here, and the class bar has since chosen class a');
});
