// SETTING UP A NEW DISTRICT ON SCREEN (docs/plans/2026-12-29-new-district-setup.md; the switch
// src/platform/roles/districtSetupScreens.js).
//
// Off as shipped, and refused without the district administrator's tabs. The real Classes and Accounts screens are drawn
// here with it on and off; tests/browser/teacherWorkflow/districtSetupJourneys.mjs sets up a made-up district in a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { DISTRICT_SETUP_SCREENS, districtSetupConstant } from '../../src/platform/roles/districtSetupScreens.js';
import { districtSetupSteps } from '../../src/platform/roles/districtSetup.js';
import { openSetupForm } from '../../src/platform/roles/openSetupForm.js';
import { RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';
import { AUTH_STUB, startPastedRosterLoader } from './helpers/pastedRosterLoader.mjs';

const ADMIN = { email: 'lead@example.org', active: true, accessLevel: 'districtAdmin' };
const TEACHER = { email: 't@example.org', active: true, accessLevel: 'teacher' };
const CLASS = { classId: 'c1', name: 'Algebra I', course: 'algebra1', courseLevel: 'standard', period: 'Period 2', teacherOfRecord: TEACHER.email, status: 'active' };
const STUDENT = { studentId: '1500001', firstName: 'Avery', lastName: 'Stone', displayName: 'Avery Stone', classId: 'c1', status: 'active' };
const state = (given) => districtSetupSteps(given)?.map((step) => (step.done ? 'done' : step.waits || 'ready'));

test('the switch is off as shipped, the build defines it, and it cannot be on without the tabs it stands on', () => {
  assert.equal(DISTRICT_SETUP_SCREENS, false);
  assert.equal(globalThis.__DISTRICT_SETUP_SCREENS__, undefined, 'in node, off as well');
  assert.match(readFileSync('vite.config.js', 'utf8'), /'globalThis\.__DISTRICT_SETUP_SCREENS__': districtSetupConstant\(\{ tabs: DISTRICT_ADMIN_SCREENS \}\),/);
  assert.equal(districtSetupConstant({ tabs: false }), 'false');
  assert.equal(districtSetupConstant({ setup: true, tabs: true }), 'true');
  assert.throws(() => districtSetupConstant({ setup: true, tabs: false }), /DISTRICT_ADMIN_SCREENS is off/);
});

test('the steps come in the order that works, and go once there is a teacher, a class with one, and a student', () => {
  assert.deepEqual(state({ teachers: [ADMIN] }), ['ready', 'Add a teacher first.', 'Create a class first.']);
  assert.deepEqual(state({ teachers: [ADMIN, { ...TEACHER, active: false }] }), ['ready', 'Add a teacher first.', 'Create a class first.'], 'a teacher turned off is no teacher');
  assert.deepEqual(state({ teachers: [ADMIN, TEACHER] }), ['done', 'ready', 'Create a class first.']);
  assert.deepEqual(state({ teachers: [ADMIN, TEACHER], classes: [{ ...CLASS, teacherOfRecord: null }] }), ['done', 'ready', 'Create a class first.'], 'a class with no teacher is not done');
  assert.deepEqual(state({ teachers: [ADMIN, TEACHER], classes: [{ ...CLASS, status: 'archived' }] }), ['done', 'ready', 'Create a class first.'], 'nor is an archived one');
  assert.deepEqual(state({ teachers: [ADMIN, TEACHER], classes: [CLASS] }), ['done', 'done', 'ready']);
  assert.deepEqual(state({ teachers: [ADMIN], classes: [{ ...CLASS, teacherOfRecord: ADMIN.email }] }), ['done', 'done', 'ready'], 'an administrator may teach');
  assert.equal(state({ teachers: [ADMIN, TEACHER], classes: [CLASS], students: [STUDENT] }), undefined);
});

test('a step puts the person in the first field of its form, and says when the form is not there yet', () => {
  const did = [];
  const field = { scrollIntoView: () => did.push('scroll'), focus: () => did.push('focus') };
  const root = { querySelector: (selector) => (selector === '[data-setup-form="student"] :is(input, select)' ? field : null) };
  assert.equal(openSetupForm('student', root), true);
  assert.deepEqual(did, ['scroll', 'focus']);
  assert.equal(openSetupForm('teacher', root), false);
});

// --- The two screens, drawn --------------------------------------------------------------------------------------
let loader; let shim; let auth; let ClassesAdmin; let SignInAccess;
test.before(async () => {
  loader = await startPastedRosterLoader();
  shim = await loader.ssrLoadModule(RERENDERING_SHIM);
  auth = await loader.ssrLoadModule(AUTH_STUB);
  auth.teacherAdmin.listAdminAuditLog ||= async () => ({ events: [] });
  ({ default: ClassesAdmin } = await loader.ssrLoadModule('/src/components/admin/ClassesAdmin.jsx'));
  ({ default: SignInAccess } = await loader.ssrLoadModule('/src/SignInAccess.jsx'));
});
test.after(async () => { await loader?.close(); });

const all = (node, match, found = []) => {
  if (!node || typeof node !== 'object') return found;
  if (Array.isArray(node)) { node.forEach((child) => all(child, match, found)); return found; }
  if ('props' in node && match(node)) found.push(node);
  all(node.props?.children, match, found);
  return found;
};
const text = (node) => (node === null || node === undefined || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node));
const settle = async () => { for (let index = 0; index < 5; index += 1) await new Promise((resolve) => { setImmediate(resolve); }); };
const form = (view, name) => all(view.output, (node) => node.props?.['data-setup-form'] === name)[0] || null;
const button = (view, words) => all(view.output, (node) => node.type === 'button' && text(node).trim() === words)[0] || null;

/** A screen drawn for `mode`, with the tabs' switch on and the setup switch as asked; both are put back after. */
const draw = async (t, Screen, { setup, mode = 'districtAdmin', access = {}, ...props }) => {
  globalThis.__DISTRICT_ADMIN_SCREENS__ = true;
  if (setup) globalThis.__DISTRICT_SETUP_SCREENS__ = true;
  t.after(() => { delete globalThis.__DISTRICT_ADMIN_SCREENS__; delete globalThis.__DISTRICT_SETUP_SCREENS__; });
  auth.resetCalls();
  auth.setAccess({ students: [], classes: [], teachers: [ADMIN], bootstrapTeachers: [], authority: { isRootAdmin: mode === 'admin' }, ...access });
  const view = shim.mount(Screen, { signedInEmail: ADMIN.email, mode, ...props });
  await settle();
  return view;
};
const stepsOf = (view) => all(view.output, (node) => typeof node.type === 'function' && node.type.name === 'DistrictSetupSteps')[0] || null;

test('Classes: with the switch on, the steps from the lists the tab holds and today\'s form; off, neither', async (t) => {
  const asked = [];
  const on = await draw(t, ClassesAdmin, { setup: true, access: { teachers: [ADMIN, TEACHER] }, onOpenForm: (id) => asked.push(id) });
  const steps = stepsOf(on);
  assert.ok(steps, '"Set up your district" is drawn');
  assert.deepEqual(steps.props.teachers, [ADMIN, TEACHER], 'the rows as the server answered them, so an administrator is known from a teacher');
  steps.props.onOpenForm('student');
  assert.deepEqual(asked, ['student']);
  assert.ok(form(on, 'class') && button(on, 'Create class'), 'the form is there to use');
  assert.doesNotMatch(text(on.output), /added by the MathMaster administrator|Roster migration check|No classes exist yet|Evidence & mastery access|Student privacy on assignments/);
  delete globalThis.__DISTRICT_SETUP_SCREENS__;
  const off = await draw(t, ClassesAdmin, { setup: false });
  assert.equal(stepsOf(off), null);
  assert.equal(button(off, 'Create class'), null);
  assert.equal(button(off, 'Add a class').props.disabled, true, 'the approved page stands');
});

test('Classes: today\'s administrator gets no steps, whatever is on', async (t) => {
  const view = await draw(t, ClassesAdmin, { setup: true, mode: 'root', access: { authority: { isRootAdmin: true } } });
  assert.equal(stepsOf(view), null);
  assert.match(text(view.output), /No classes exist yet/);
});

test('Accounts: with the switch on, a district administrator has the two forms, and a student is sent as today\'s form sends one', async (t) => {
  const on = await draw(t, SignInAccess, { setup: true, access: { teachers: [ADMIN, TEACHER], classes: [CLASS] } });
  assert.ok(form(on, 'teacher') && form(on, 'student'));
  assert.equal(button(on, 'Add a student'), null, 'the disabled button is gone');
  const box = (placeholder) => all(form(on, 'student'), (node) => node.props?.placeholder === placeholder)[0];
  box('1500123').props.onChange({ target: { value: STUDENT.studentId } });
  box('Marlowe').props.onChange({ target: { value: STUDENT.firstName } });
  box('Exampleton').props.onChange({ target: { value: STUDENT.lastName } });
  assert.equal(button(on, 'Create Student Account').props.disabled, true, 'not without a class');
  all(form(on, 'student'), (node) => node.type === 'select')[0].props.onChange({ target: { value: CLASS.classId } });
  assert.equal(button(on, 'Create Student Account').props.disabled, false);
  all(form(on, 'student'), (node) => node.type === 'form')[0].props.onSubmit({ preventDefault() {} });
  await settle();
  assert.deepEqual(auth.createCalls().map((call) => ({ ...call.payload })), [{ studentId: STUDENT.studentId, firstName: STUDENT.firstName, lastName: STUDENT.lastName, classId: CLASS.classId }], 'no district and no teacher from the browser: the server decides both');
});

test('Accounts: a district administrator turns an account off and is not offered permanent deletion (question 5 of the design); today\'s administrator is', async (t) => {
  const words = (view) => all(view.output, (node) => node.type === 'button').map((node) => text(node).trim());
  const theirs = words(await draw(t, SignInAccess, { setup: true, access: { classes: [CLASS], students: [STUDENT] } }));
  assert.ok(theirs.includes('Turn off'));
  assert.ok(!theirs.includes('Permanently delete') && !theirs.includes('More…'), 'nor what it is kept behind');
  const today = await draw(t, SignInAccess, { setup: true, mode: 'admin', access: { classes: [CLASS], students: [STUDENT] } });
  button(today, 'More…').props.onClick();
  assert.ok(words(today).includes('Permanently delete'));
});

test('Accounts: with set-up codes on or off, a district administrator is offered no code for a class and no switch for them; a teacher and today\'s administrator are', async (t) => {
  const HEADINGS = /Set-up codes|Class join codes/;
  const headings = async (mode, setupCodesOn) => {
    const view = await draw(t, SignInAccess, { setup: true, mode, access: { classes: [CLASS], students: [STUDENT], setupCodesOn } });
    return all(view.output, (node) => node.type === 'h3').map((node) => text(node)).filter((words) => HEADINGS.test(words));
  };
  for (const on of [true, false]) assert.deepEqual(await headings('districtAdmin', on), [], `set-up codes ${on ? 'on' : 'off'}`);
  assert.deepEqual(await headings('teacher', true), ['Set-up codes']);
  assert.deepEqual(await headings('teacher', false), ['Class join codes']);
  assert.deepEqual(await headings('admin', true), ['Set-up codes: on']);
});

const EMPTY = /Set up your district|no (?:students|teachers|classes) yet|\b0 students|No changes recorded|Create a class under Classes|Add a teacher under Accounts/;

test('a load that failed says so, and calls nothing empty; one that worked says what is there', async (t) => {
  const read = auth.teacherAdmin.listSignInAccess;
  t.after(() => { auth.teacherAdmin.listSignInAccess = read; });
  for (const setup of [true, false]) {
    for (const Screen of [SignInAccess, ClassesAdmin]) {
      auth.teacherAdmin.listSignInAccess = async () => { throw new Error('out of reach'); };
      const view = await draw(t, Screen, { setup });
      assert.match(text(view.output), /Loading your district failed\. Try again in a moment\./);
      assert.doesNotMatch(text(view.output), EMPTY, `${Screen.name}, setup ${setup}`);
      assert.equal(stepsOf(view), null);
      auth.teacherAdmin.listSignInAccess = read;
      all(view.output, (node) => node.type === 'button' && text(node).trim() === 'Refresh')[0].props.onClick();
      await settle();
      assert.match(text(view.output), EMPTY, `${Screen.name}: once read, an empty district is called empty`);
      delete globalThis.__DISTRICT_SETUP_SCREENS__;
    }
  }
});

test('Accounts: the audit log that could not be read is not called empty', async (t) => {
  const read = auth.teacherAdmin.listAdminAuditLog;
  t.after(() => { auth.teacherAdmin.listAdminAuditLog = read; });
  auth.teacherAdmin.listAdminAuditLog = async () => { throw new Error('out of reach'); };
  const view = await draw(t, SignInAccess, { setup: true });
  assert.match(text(view.output), /The changes could not be loaded/);
  assert.doesNotMatch(text(view.output), /No changes recorded/);
});

test('Accounts: a district administrator moves a student to a class, never out of every class', async (t) => {
  const old = { ...CLASS, classId: 'old', name: 'Last year', status: 'archived' };
  const rowOf = async (mode, classId) => {
    const view = await draw(t, SignInAccess, { setup: true, mode, access: { classes: [CLASS, old], students: [{ ...STUDENT, classId }] } });
    const select = all(view.output, (node) => node.type === 'select' && !text(node).includes('Course')).at(-1);
    return { select, options: all(select, (node) => node.type === 'option'), save: button(view, 'Save class') };
  };
  const theirs = await rowOf('districtAdmin', CLASS.classId);
  assert.ok(!theirs.options.some((option) => /No class/.test(text(option))));
  assert.equal(theirs.options[0].props.disabled, true, 'the empty line cannot be chosen');
  assert.equal(theirs.save.props.disabled, false);
  // In a class that is archived: no class is shown as chosen, and nothing can be saved until one is.
  const archived = await rowOf('districtAdmin', old.classId);
  assert.equal(archived.select.props.value, '');
  assert.equal(archived.save.props.disabled, true);
  assert.ok((await rowOf('admin', CLASS.classId)).options.some((option) => text(option) === 'No class'), 'today\'s administrator still may');
});

test('Accounts: off, or for a teacher, neither form is drawn', async (t) => {
  const off = await draw(t, SignInAccess, { setup: false, access: { classes: [CLASS] } });
  assert.equal(button(off, 'Create Student Account'), null);
  assert.equal(button(off, 'Grant teacher access'), null);
  assert.equal(button(off, 'Add a student').props.disabled, true);
  const teacher = await draw(t, SignInAccess, { setup: true, mode: 'teacher', access: { classes: [CLASS] } });
  assert.equal(button(teacher, 'Create Student Account'), null);
  assert.equal(button(teacher, 'Grant teacher access'), null);
});
