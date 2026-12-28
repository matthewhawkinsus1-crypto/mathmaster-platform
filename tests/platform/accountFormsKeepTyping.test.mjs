// WHAT AN ADMINISTRATOR TYPES FOR THE NEXT ACCOUNT IS KEPT.
//
// Making an account ends with a reload of the whole account list. Until 27 December 2026 the "Create student account"
// form and the "Teacher email" box said it was done, waited for that reload, and only then emptied themselves, over
// whatever had been typed for the next person meanwhile. They empty as soon as the account is made, and only if they
// still hold what was sent.
// "Permanently delete" closed its window the same way, over one opened for another student.
//
// Sign-in Access is drawn as in pastedRosterSwitch.test.mjs, with the reload held here until the test lets it go.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';
import { AUTH_STUB, startPastedRosterLoader } from './helpers/pastedRosterLoader.mjs';

let loader;
let shim;
let auth;
let SignInAccess;
test.before(async () => {
  loader = await startPastedRosterLoader();
  shim = await loader.ssrLoadModule(RERENDERING_SHIM);
  auth = await loader.ssrLoadModule(AUTH_STUB);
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
const settle = async () => { for (let index = 0; index < 5; index += 1) await new Promise((resolve) => { setImmediate(resolve); }); };
const CLASS = { classId: 'alg1-p2', name: 'Algebra I', period: 'Period 2', teacherOfRecord: 't@example.org', status: 'active' };
const words = (view, role) => all(view.output, (node) => node.props?.role === role).flatMap((node) => [node.props.children].flat(3)).filter((part) => typeof part === 'string').join(' ');

const draw = async () => {
  auth.resetCalls();
  auth.setAccess({ students: [], classes: [CLASS], teachers: [], bootstrapTeachers: [], authority: { isRootAdmin: true } });
  const view = shim.mount(SignInAccess, { signedInEmail: 'admin@example.org', mode: 'admin' });
  await settle();
  return view;
};
/** The next reload of the account list waits until the returned function is called. */
const holdTheReload = (t) => {
  let letGo;
  const waiting = new Promise((resolve) => { letGo = resolve; });
  const read = auth.teacherAdmin.listSignInAccess;
  let reloads = 0;
  auth.teacherAdmin.listSignInAccess = async () => { reloads += 1; await waiting; return read(); };
  t.after(() => { auth.teacherAdmin.listSignInAccess = read; });
  return { letGo, reloads: () => reloads };
};
const submit = (form) => form.props.onSubmit({ preventDefault() {} });

const studentForm = (view) => all(view.output, (node) => node.type === 'form' && all(node, (inner) => inner.props?.placeholder === 'Marlowe').length)[0];
const box = (view, placeholder) => all(studentForm(view), (node) => node.props?.placeholder === placeholder)[0];
const typed = (view) => [box(view, '1500123'), box(view, 'Marlowe'), box(view, 'Exampleton'), all(studentForm(view), (node) => node.type === 'select')[0]].map((node) => node.props.value);
const fillStudent = (view, id, first, last) => {
  box(view, '1500123').props.onChange({ target: { value: id } });
  box(view, 'Marlowe').props.onChange({ target: { value: first } });
  box(view, 'Exampleton').props.onChange({ target: { value: last } });
  all(studentForm(view), (node) => node.type === 'select')[0].props.onChange({ target: { value: CLASS.classId } });
};
const sendFirstStudent = async (view) => {
  fillStudent(view, '1500001', 'Avery', 'Stone');
  submit(studentForm(view));
  await settle();
  assert.equal(auth.createCalls().length, 1, 'the first student was sent');
  return auth.createCalls()[0];
};

test('the student form is empty while the list reloads, and keeps the next student typed meanwhile', async (t) => {
  const view = await draw();
  const reload = holdTheReload(t);
  const call = await sendFirstStudent(view);
  call.resolve({ studentId: '1500001', firstName: 'Avery', lastName: 'Stone' });
  await settle();
  assert.equal(reload.reloads(), 1, 'the list is reloading');
  assert.match(words(view, 'status'), /was created/);
  assert.deepEqual(typed(view), ['', '', '', ''], 'empty as soon as it says created');
  fillStudent(view, '1500002', 'Blake', 'Reed');
  reload.letGo();
  await settle();
  assert.deepEqual(typed(view), ['1500002', 'Blake', 'Reed', CLASS.classId]);
});

test('a form changed before the server answered is not emptied', async () => {
  const view = await draw();
  const call = await sendFirstStudent(view);
  fillStudent(view, '1500002', 'Blake', 'Reed');
  call.resolve({ studentId: '1500001', firstName: 'Avery', lastName: 'Stone' });
  await settle();
  assert.deepEqual(typed(view), ['1500002', 'Blake', 'Reed', CLASS.classId]);
});

test('a student the server refused stays in the form', async () => {
  const view = await draw();
  const call = await sendFirstStudent(view);
  call.reject(Object.assign(new Error('refused'), { code: 'functions/already-exists' }));
  await settle();
  assert.deepEqual(typed(view), ['1500001', 'Avery', 'Stone', CLASS.classId]);
});

test('the teacher email box is empty while the list reloads, and keeps the next address typed meanwhile', async (t) => {
  const view = await draw();
  const reload = holdTheReload(t);
  auth.teacherAdmin.setTeacherAccess = async (email) => ({ email });
  t.after(() => { delete auth.teacherAdmin.setTeacherAccess; });
  const email = () => all(view.output, (node) => node.props?.['aria-label'] === 'Teacher email to grant access')[0];
  const form = () => all(view.output, (node) => node.type === 'form' && all(node, (inner) => inner.props?.['aria-label'] === 'Teacher email to grant access').length)[0];
  email().props.onChange({ target: { value: 'first@example.org' } });
  submit(form());
  await settle();
  assert.equal(reload.reloads(), 1, 'the list is reloading');
  assert.equal(email().props.value, '');
  email().props.onChange({ target: { value: 'second@example.org' } });
  reload.letGo();
  await settle();
  assert.equal(email().props.value, 'second@example.org');
});

test('a second "Permanently delete" window opened while the list reloads stays open, with what was typed', async (t) => {
  const pupil = (studentId, firstName) => ({ studentId, firstName, lastName: 'Stone', classId: CLASS.classId, sisStudentId: studentId });
  auth.setAccess({ students: [pupil('1500001', 'Avery'), pupil('1500002', 'Blake')], classes: [CLASS], teachers: [], bootstrapTeachers: [], authority: { isRootAdmin: true } });
  const view = shim.mount(SignInAccess, { signedInEmail: 'admin@example.org', mode: 'admin' });
  await settle();
  const reload = holdTheReload(t);
  auth.teacherAdmin.permanentlyDeleteStudent = async () => ({ deleted: true });
  t.after(() => { delete auth.teacherAdmin.permanentlyDeleteStudent; });
  const windowOpen = () => all(view.output, (node) => node.props?.['aria-label'] === 'Permanent student deletion')[0];
  const confirmation = () => all(windowOpen(), (node) => node.type === 'input')[0];
  const buttons = (node) => all(node, (inner) => inner.type === 'button');
  const openFor = (studentId) => {
    // Behind each row's own "More…" (deleteBehindMore.test.mjs).
    const more = () => buttons(view.output).filter((node) => /^More for /.test(node.props['aria-label'] || ''));
    assert.equal(more().length, 2, 'one for each student');
    for (const row of [0, 1]) {
      if (!more()[row].props['aria-expanded']) more()[row].props.onClick();
      const opener = buttons(view.output).filter((node) => /setDeleteTarget\(student\)/.test(String(node.props.onClick)));
      assert.equal(opener.length, 1, 'its own row only');
      opener[0].props.onClick();
      if (JSON.stringify(windowOpen().props.children).includes(`"${studentId}"`)) return;
    }
    assert.fail(`no window for ${studentId}`);
  };
  openFor('1500001');
  confirmation().props.onChange({ target: { value: 'DELETE 1500001' } });
  buttons(windowOpen()).at(-1).props.onClick();
  await settle();
  assert.equal(reload.reloads(), 1, 'the list is reloading');
  assert.equal(windowOpen(), undefined, 'closed as soon as the student is deleted');
  openFor('1500002');
  confirmation().props.onChange({ target: { value: 'DELETE 15' } });
  reload.letGo();
  await settle();
  assert.ok(windowOpen(), 'the second window is still open');
  assert.equal(confirmation().props.value, 'DELETE 15');
});
