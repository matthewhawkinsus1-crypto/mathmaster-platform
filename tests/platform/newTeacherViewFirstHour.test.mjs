// THE NEW TEACHER VIEW, A TEACHER'S FIRST CLICKS: with "All classes" chosen, a
// one-class screen offers the classes on the page, and a teacher with no class
// is told whom to ask.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM, findElement } from './helpers/rerenderingComponent.mjs';
import { teacherWorkspaceSource } from './helpers/appScreens.mjs';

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
    assert.match(text(empty.output), /No classes to show\. If you should have one, reload this page\./, 'a failed read arrives as no classes: it is not said that none exist');
    assert.equal(findElement(empty.output, (node) => node.type === 'button'), null);
  }
});

test('a teacher with no class is told so, once, and only a root administrator is given the button', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const NewTeacherHome = (await loader.ssrLoadModule('/src/components/teacher/next/NewTeacherHome.jsx')).default;
  const alert = { id: 'noClasses', rule: 'noClasses', kind: 'system', headline: 'No classes have been created yet', studentId: null };
  const opened = [];
  const home = (props) => mount(NewTeacherHome, { homeProps: { classes: [], needsAttention: [alert], nowValue: new Date(2026, 11, 9, 12).getTime(), onOpenAdministration: () => opened.push('admin'), ...props }, onOpenTab: (...args) => opened.push(args) }).output;
  const plain = home({});
  assert.match(text(plain), /No classes yet.*Only an administrator can create one\./);
  assert.doesNotMatch(text(plain), /No classes meet today|No more classes today|to check on|Something to check|Needs you|Waiting for you/);
  assert.equal(all(plain, (node) => node.type === 'button' && /Administration/.test(text(node))).length, 0);
  all(home({ isRootAdmin: true }), (node) => node.type === 'button' && /Open Administration/.test(text(node)))[0].props.onClick();
  assert.deepEqual(opened, ['admin']);

  // A class with no bell times: named, with its page and the bell times one press away.
  const classes = [{ classId: 'c3', name: 'Algebra II', period: 'Period 3' }];
  const unbelled = home({ classes, needsAttention: [], classSchedule: { version: 2, periods: {} } });
  assert.match(text(unbelled), /no bell times yet/);
  for (const name of ['Algebra II', 'Set bell times']) all(unbelled, (node) => node.type === 'button' && text(node).trim() === name)[0].props.onClick();
  assert.deepEqual(opened.slice(1), [['classesWorkspace', { classId: 'c3', classPeriod: 'Period 3' }], ['classes']]);
  const belled = home({ classes, needsAttention: [], classSchedule: { version: 2, daySchedules: { B: { periods: { 'Period 3': { enabled: true, start: '10:00', end: '11:00' } } } } } });
  assert.doesNotMatch(text(belled), /no bell times/, 'a class that does not meet today has bell times');
  assert.match(text(belled), /No classes meet today/);
  // Not "Needs you": the students in the class now on who "need you" are another count, in the boxes above it.
  assert.equal(text(all(belled, (node) => node.props?.id === 'tn-needs')[0]).trim(), 'Waiting for you');
});

test('the classic Home offers "Open Administration" only to someone who has it: for anyone else the button did nothing', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const NeedsAttentionQueue = (await loader.ssrLoadModule('/src/components/teacher/NeedsAttentionQueue.jsx')).default;
  const alerts = ['noClasses', 'unplaceableStudents'].map((rule) => ({ id: rule, rule, kind: 'system', urgency: 'today', headline: rule, detail: 'Why.', studentId: null }));
  const buttons = (onOpenAdministration) => all(mount(NeedsAttentionQueue, { queue: alerts, onOpenAdministration }).output, (node) => node.type === 'button' && /Administration/.test(text(node)));
  assert.equal(buttons(null).length, 0);
  const opened = [];
  const offered = buttons(() => opened.push('admin'));
  assert.equal(offered.length, 2);
  offered[0].props.onClick();
  assert.deepEqual(opened, ['admin']);
  // Home's own, the classic and the new: Administration opens only for a root administrator (TeacherWorkspace), and,
  // with DISTRICT_ADMIN_SCREENS on, for a district administrator, who has it too: without the second half their button goes.
  const workspace = teacherWorkspaceSource();
  assert.match(workspace, /onOpenWeeklyPath=\{\(\) => setTeacherTab\('weeklyPath'\)\}\s*onOpenAdministration=\{\(globalThis\.__DISTRICT_ADMIN_SCREENS__ \? \(rootAdminUiEligible \|\| user\.districtAdmin === true\) : rootAdminUiEligible\) \? \(\) => setTeacherWorkspaceMode\('administration'\) : null\}/);
});
