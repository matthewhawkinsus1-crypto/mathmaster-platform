// THE NEW TEACHER VIEW, A TEACHER'S FIRST CLICKS: with "All classes" chosen, a
// one-class screen offers the classes on the page, and a teacher with no class
// is told whom to ask.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM, findElement } from './helpers/rerenderingComponent.mjs';

const text = (node) => (node === null || node === undefined || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node));
const all = (node, want, found = []) => {
  if (Array.isArray(node)) node.forEach((child) => all(child, want, found));
  else if (node && typeof node === 'object') { if (want(node)) found.push(node); all(node.props?.children, want, found); }
  return found;
};

test('a one-class screen offers the teacher\'s own classes in the top bar\'s order, and choosing one chooses it at the top', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const ChooseClass = (await loader.ssrLoadModule('/src/components/teacher/next/ChooseClass.jsx')).default;
  const chosen = [];
  const classes = [
    { classId: 'c5', name: 'Algebra I', period: 'Period 5' }, { classId: 'gone', name: 'Last year', period: 'Period 1', status: 'archived' }, { classId: 'c3', name: 'Algebra II', period: 'Period 3' },
  ];
  const view = mount(ChooseClass, { classes, onSelectClass: (entry) => chosen.push(entry), children: 'Choose a class.' });
  const buttons = all(view.output, (node) => node.type === 'button');
  assert.deepEqual(buttons.map((entry) => text(entry).trim()), ['Algebra II', 'Algebra I'], 'by period, no archived class');
  buttons[0].props.onClick();
  assert.deepEqual(chosen, [{ classId: 'c3', classPeriod: 'Period 3' }]);
  assert.match(text(view.output), /Choose a class\./);

  for (const none of [[], [classes[1]]]) {
    const empty = mount(ChooseClass, { classes: none, onSelectClass: () => {}, children: 'Choose a class.' });
    assert.match(text(empty.output), /ask your administrator to give you a class/);
    assert.equal(findElement(empty.output, (node) => node.type === 'button'), null);
  }
});

test('Home says a day has no classes only to a teacher who has a class', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const NewTeacherHome = (await loader.ssrLoadModule('/src/components/teacher/next/NewTeacherHome.jsx')).default;
  const says = (classes) => text(mount(NewTeacherHome, { homeProps: { classes, nowValue: new Date(2026, 11, 12, 12).getTime() }, onOpenTab: () => {} }).output);
  assert.match(says([]), /ask your administrator to give you a class/);
  assert.doesNotMatch(says([]), /No classes meet today/);
  assert.match(says([{ classId: 'c3', name: 'Algebra II', period: 'Period 3' }]), /No classes meet today/);
});
