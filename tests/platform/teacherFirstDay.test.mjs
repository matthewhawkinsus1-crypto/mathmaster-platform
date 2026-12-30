/*
 * A NEW TEACHER'S FIRST DAY (src/platform/teacher/firstDay/firstDaySwitch.js; Q684, piece 2): off as shipped,
 * and on, one next step in place of alarms about work that cannot exist yet.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';
import { teacherWorkspaceSource } from './helpers/appScreens.mjs';
import { TEACHER_FIRST_DAY } from '../../src/platform/teacher/firstDay/firstDaySwitch.js';
import { FIRST_DAY_STEP, firstDayStep, withoutNoClassAlert } from '../../src/platform/teacher/firstDay/firstDayModel.js';

const text = (node) => (node === null || node === undefined || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node));
const all = (node, want, found = []) => {
  if (Array.isArray(node)) node.forEach((child) => all(child, want, found));
  else if (node && typeof node === 'object') { if (want(node)) found.push(node); all(node.props?.children, want, found); }
  return found;
};
const named = (node, name) => all(node, (entry) => entry.type?.name === name);

const CLASS = { classId: 'c3', name: 'Algebra I', period: 'Period 3', teacherEmails: ['t@example.test'] };
const LESSON = { id: 'a1', title: 'Lines', assignedClassIds: ['c3'], dueAt: '2026-12-17T23:59:00' };
const NO_CLASSES = { id: 'noClasses', rule: 'noClasses', kind: 'system', urgency: 'today', headline: 'No classes have been created yet', studentId: null };
const OTHER = { ...NO_CLASSES, id: 'weeklyProgressTruncated', rule: 'weeklyProgressTruncated' };
const NOON = new Date(2026, 11, 9, 12).getTime();

test('it ships off', () => {
  assert.equal(TEACHER_FIRST_DAY, false, 'turning it on is the owner\'s decision, asked by the integrator');
});

test('the step is the first thing missing, and none once any lesson was theirs', () => {
  assert.equal(firstDayStep({}), FIRST_DAY_STEP.CLASS);
  const lastYear = { ...CLASS, status: 'archived' };
  assert.equal(firstDayStep({ classes: [lastYear] }), FIRST_DAY_STEP.CLASS);
  assert.equal(firstDayStep({ classes: [lastYear], assignments: [LESSON] }), null, 'a teacher who taught last year is not new, with no class yet');
  assert.equal(firstDayStep({ classes: [lastYear, { ...CLASS, classId: 'c9' }], assignments: [LESSON] }), null, 'nor with this year\'s class and no lesson yet');
  assert.equal(firstDayStep({ classes: [CLASS] }), FIRST_DAY_STEP.LESSON);
  assert.equal(firstDayStep({ classes: [CLASS], assignments: [{ ...LESSON, assignedClassIds: [] }] }), FIRST_DAY_STEP.LESSON, 'a Library lesson no class has');
  assert.equal(firstDayStep({ classes: [CLASS], assignments: [{ ...LESSON, assignedClassIds: ['another'] }] }), FIRST_DAY_STEP.LESSON);
  assert.equal(firstDayStep({ classes: [{ ...CLASS, classId: 'c1' }, CLASS], assignments: [LESSON] }), null);
  assert.equal(firstDayStep({ classes: [CLASS], assignments: [{ ...LESSON, archived: true }] }), null, 'an old lesson is not a first day');
  assert.deepEqual(withoutNoClassAlert([NO_CLASSES, OTHER]), [OTHER], 'only the alert the step repeats goes');
});

// `on` for the length of `run`: the screens ask the constant when they draw.
const withSwitch = async (on, run) => {
  if (on) globalThis.__TEACHER_FIRST_DAY__ = true;
  try { return await run(); } finally { delete globalThis.__TEACHER_FIRST_DAY__; }
};

/** One screen, loaded and drawn with the switch on or off: it names its lazy part when it is loaded. */
const withScreen = (on, file, run) => withSwitch(on, async () => {
  const loader = await startAppModuleLoader({ components: true });
  try {
    const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
    const Screen = (await loader.ssrLoadModule(file)).default;
    return await run((props) => mount(Screen, props).output);
  } finally { await loader.close(); }
});
const steps = (output) => all(output, (node) => node.props?.step && 'onOpenLibrary' in node.props);

test('classic Home: on, one step and no live room, alert box or recovery; off, or with a lesson, all of them', async () => {
  const pressed = [];
  const props = {
    nowValue: NOON, classes: [CLASS], allStudents: [{ id: '1', classId: 'c3', classPeriod: 'Period 3' }], classSchedule: { version: 2, periods: {} }, teacherEmail: 't@example.test',
    onOpenLibrary: () => pressed.push('library'),
  };
  const drawn = (output) => ({ step: steps(output).map((node) => node.props.step), room: named(output, 'LiveClassMonitor').length, alerts: named(output, 'NeedsAttentionQueue').map((node) => node.props.queue), recovery: /Submission recovery/.test(text(output)), noSession: /No class is in session/.test(text(output)) });
  const usual = { step: [], room: 1, alerts: [[]], recovery: true, noSession: true };
  const none = { classes: [], allStudents: [] };

  await withScreen(false, '/src/TeacherHome.jsx', (draw) => {
    assert.deepEqual(drawn(draw({ ...props, firstStep: 'lesson' })), usual, 'off, nothing asks for the step');
    assert.deepEqual(drawn(draw({ ...props, ...none, needsAttention: [NO_CLASSES] })), { ...usual, room: 0, alerts: [[NO_CLASSES]], noSession: false }, 'off, no class: as before');
  });
  await withScreen(true, '/src/TeacherHome.jsx', (draw) => {
    const quiet = { room: 0, alerts: [], recovery: false, noSession: false };
    assert.deepEqual(drawn(draw({ ...props, firstStep: 'lesson' })), { step: ['lesson'], ...quiet });
    assert.deepEqual(drawn(draw({ ...props, ...none, firstStep: 'class' })), { step: ['class'], ...quiet });
    assert.deepEqual(drawn(draw({ ...props, ...none, firstStep: 'class', noClassOfTheirs: true })), { step: ['class'], ...quiet }, 'no class of their own');
    assert.deepEqual(drawn(draw({ ...props, firstStep: 'lesson', needsAttention: [OTHER] })).alerts, [[OTHER]], 'any other alert stays');
    assert.deepEqual(drawn(draw(props)), usual, 'on, no step: as before');
    // In session: attendance is taken in the live room.
    const bell = { version: 2, periods: { 'Period 3': { enabled: true, start: '11:30', end: '12:30' } } };
    const inSession = drawn(draw({ ...props, firstStep: 'lesson', classSchedule: bell }));
    assert.deepEqual([inSession.step, inSession.room], [['lesson'], 1]);
    assert.deepEqual(steps(draw({ ...props, firstStep: 'lesson', classSchedule: bell }))[0].props.attendanceFor, [], 'the room of the class in session is there: no second way to it');
    steps(draw({ ...props, firstStep: 'lesson' }))[0].props.onOpenLibrary();
    assert.deepEqual(pressed, ['library']);
  });
});

test('usual view, no bell times: attendance is one press away, in that class\'s own live room, which calls nobody late', async () => {
  const student = { id: '1', classId: 'c3', classPeriod: 'Period 3' };
  await withSwitch(true, async () => {
    const loader = await startAppModuleLoader({ components: true });
    try {
      const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
      const TeacherHome = (await loader.ssrLoadModule('/src/TeacherHome.jsx')).default;
      const view = mount(TeacherHome, { nowValue: NOON, classes: [CLASS, { classId: 'c4', name: 'Nobody yet', period: 'Period 4' }], allStudents: [student], classSchedule: { version: 2, periods: {} }, firstStep: 'lesson', onOpenLibrary: () => {} });
      const card = () => steps(view.output)[0].props;
      assert.deepEqual(card().attendanceFor.map(({ classId }) => classId), ['c3'], 'a class with students');
      assert.equal(named(view.output, 'LiveClassMonitor').length, 0);
      card().onOpenRoom('c3');
      assert.deepEqual(named(view.output, 'LiveClassMonitor').map((node) => node.props.activeClassId), ['c3'], 'a chosen class: nothing open calls nobody late');
      card().onOpenRoom(null);
      assert.equal(named(view.output, 'LiveClassMonitor').length, 0);
      const FirstDayStep = (await loader.ssrLoadModule('/src/components/teacher/firstDay/FirstDayStep.jsx')).default;
      const asked = [];
      const chip = (openRoom) => all(mount(FirstDayStep, { step: 'lesson', attendanceFor: [CLASS], openRoom, onOpenRoom: (id) => asked.push(id) }).output, (node) => node.type === 'button' && text(node) === 'Algebra I')[0].props;
      chip(null).onClick();
      assert.equal(chip('c3')['aria-pressed'], true);
      chip('c3').onClick();
      assert.deepEqual(asked, ['c3', null]);
    } finally { await loader.close(); }
  });
});

test('the workspace works the step out once, for both Homes, and takes the class bar and the alert the step repeats away', () => {
  const workspace = teacherWorkspaceSource();
  const on = String.raw`globalThis\.__TEACHER_FIRST_DAY__`;
  assert.match(workspace, new RegExp(`const firstStep = ${on} && navigator\\.onLine !== false \\? firstDayStep\\(\\{ classes, assignments \\}\\) : null;`));
  assert.match(workspace, new RegExp(`needsAttention=\\{${on} && firstStep \\? withoutNoClassAlert\\(needsAttentionQueue\\) : needsAttentionQueue\\}`));
  assert.match(workspace, new RegExp(`${on} \\? \\{ firstStep, onOpenLibrary: \\(\\) => setTeacherTab\\('library'\\), onOpenDemo: \\(\\) => setTeacherTab\\('demo'\\) \\} : null`));
  assert.match(workspace, new RegExp(`const barHidden = ${on} && teacherTab === 'home' && firstStep === FIRST_DAY_STEP\\.CLASS \\? \\{ hidden: true \\} : null;`));
  assert.match(workspace, /<div \{\.\.\.barHidden\}[^>]*>\s*<ClassContextBar/);
});

test('the step\'s card: whom to ask, with a button only for who can use it', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const FirstDayStep = (await loader.ssrLoadModule('/src/components/teacher/firstDay/FirstDayStep.jsx')).default;
  const card = (props) => { const { output } = mount(FirstDayStep, props); return [text(output), all(output, (node) => node.type === 'button').map(text)]; };
  const open = () => {};
  const [teacher, none] = card({ step: 'class', onOpenAdministration: open, onOpenLibrary: open });
  assert.match(teacher, /No classes yet.*Only an administrator can create one\..*ask your administrator/);
  assert.deepEqual(none, []);
  const [root, buttons] = card({ step: 'class', isRootAdmin: true, onOpenAdministration: open });
  assert.doesNotMatch(root, /ask your administrator/);
  assert.deepEqual(buttons, ['Open Administration']);
  assert.deepEqual(card({ step: 'lesson', onOpenLibrary: open, onOpenDemo: open })[1], ['Open the Library'], 'with a class, one step and no detour');
});

test('no class: two places that need none, for a new teacher and for a coordinator, who is not told to wait for one', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const FirstDayStep = (await loader.ssrLoadModule('/src/components/teacher/firstDay/FirstDayStep.jsx')).default;
  const opened = [];
  const { output } = mount(FirstDayStep, { step: 'class', onOpenLibrary: () => opened.push('library'), onOpenDemo: () => opened.push('demo') });
  assert.match(text(output), /You do not need a class to look around: try a made-up class in Demo Experience, or see the lessons in the Library\./);
  all(output, (node) => node.type === 'button').forEach((node) => node.props.onClick());
  assert.deepEqual(opened, ['demo', 'library']);
});

test('the new view\'s Home: the step, on, until the first lesson, in place of its own no-class card', async () => {
  const opened = [];
  const home = (props) => ({ homeProps: { classes: [CLASS], needsAttention: [], nowValue: NOON, firstStep: 'lesson', ...props }, onOpenTab: (tab) => opened.push(tab) });
  const FILE = '/src/components/teacher/next/NewTeacherHome.jsx';
  await withScreen(false, FILE, (draw) => {
    assert.equal(steps(draw(home({}))).length, 0, 'off');
    assert.match(text(draw(home({ classes: [], firstStep: 'class' }))), /No classes yet/, 'off: the usual card');
  });
  await withScreen(true, FILE, (draw) => {
    const [step] = steps(draw(home({})));
    assert.equal(step.props.step, 'lesson');
    step.props.onOpenLibrary();
    assert.deepEqual(opened, ['library']);
    const none = draw(home({ classes: [], firstStep: 'class' }));
    assert.deepEqual(steps(none).map((node) => node.props.step), ['class']);
    assert.doesNotMatch(text(none), /No classes yet/, 'the step says it, and nothing else does');
    steps(none)[0].props.onOpenDemo();
    assert.deepEqual(opened, ['library', 'demo']);
    const root = draw(home({ classes: [], firstStep: 'class', isRootAdmin: true, onOpenAdministration: () => opened.push('administration') }));
    assert.equal(steps(root)[0].props.isRootAdmin, true, 'an administrator with no class keeps their button');
    steps(root)[0].props.onOpenAdministration();
    assert.deepEqual(opened, ['library', 'demo', 'administration']);
    assert.match(text(draw(home({ classes: [], firstStep: null }))), /No classes yet/, 'a teacher who taught before, with no class now: the usual card');
    assert.equal(steps(draw(home({ firstStep: null }))).length, 0);
  });
});

test('the empty Library: "Look it over" hands the starter lesson to the ordinary review and saves nothing', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const EmptyLibrary = (await loader.ssrLoadModule('/src/components/teacher/firstDay/EmptyLibrary.jsx')).default;
  const handed = [];
  let answer = { ok: true };
  const view = mount(EmptyLibrary, { onJsonReady: async (lesson) => { handed.push(lesson); return answer; }, onOpenAssignments: () => handed.push('assignments') });
  const button = (name) => all(view.output, (node) => node.type === 'button' && text(node) === name)[0];
  assert.match(text(view.output), /Two-Step Equations: Undo, Then Check.*Algebra I · 12 questions · about 45 minutes/);
  await button('Look it over').props.onClick();
  assert.equal(handed[0].sourceName, 'Starter lesson');
  assert.equal(JSON.parse(handed[0].text).schemaVersion, 5);
  assert.doesNotMatch(text(view.output), /could not be opened/);
  answer = { ok: false };
  await button('Look it over').props.onClick();
  assert.match(text(view.output), /The lesson could not be opened\. Try again\./);
  button('Open Assignments').props.onClick();
  assert.equal(handed.at(-1), 'assignments');
});

test('the Library offers it only with no lesson at all, a connection, and the switch', async () => {
  const draws = async (on, props, onLine = true) => {
    const before = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
    Object.defineProperty(globalThis, 'navigator', { value: { onLine }, configurable: true });
    try {
      return await withScreen(on, '/src/AssignmentLibrary.jsx', (draw) => (named(draw({ assignments: [], onJsonReady: () => {}, ...props }), 'AssignmentLibrary').length ? 'usual' : 'starter'));
    } finally { Object.defineProperty(globalThis, 'navigator', before); }
  };
  assert.equal(await draws(false, {}), 'usual');
  assert.equal(await draws(true, {}), 'starter');
  assert.equal(await draws(true, { assignments: [LESSON] }), 'usual');
  assert.equal(await draws(true, {}, false), 'usual', 'offline, an empty list may be an unread one');
  const workspace = teacherWorkspaceSource();
  assert.match(workspace, /<AssignmentLibrary[\s\S]{0,900}globalThis\.__TEACHER_FIRST_DAY__ \? \{ onJsonReady: handleAssignmentJsonReady \} : null/);
});
