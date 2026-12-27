// WHAT AN ADMINISTRATOR TYPES FOR THE NEXT CLASS, OR A CLASS OPENED TO EDIT, IS KEPT.
//
// Saving a class ends with a reload of every class and student. Until 27 December 2026 the class form said the class
// was saved, waited for that reload, and only then emptied itself: over the next class typed meanwhile, or over
// another class just opened with Edit. It empties as soon as the class is saved, and only if it still holds what was
// sent.
//
// The page is drawn as Sign-in Access is in pastedRosterSwitch.test.mjs, with the reload held here until let go.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';
import { AUTH_STUB, startPastedRosterLoader } from './helpers/pastedRosterLoader.mjs';

let loader;
let shim;
let auth;
let ClassesAdmin;
test.before(async () => {
  loader = await startPastedRosterLoader();
  shim = await loader.ssrLoadModule(RERENDERING_SHIM);
  auth = await loader.ssrLoadModule(AUTH_STUB);
  ({ default: ClassesAdmin } = await loader.ssrLoadModule('/src/components/admin/ClassesAdmin.jsx'));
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
const OTHER = { classId: 'geo-p4', name: 'Geometry', course: 'geometry', courseLevel: 'standard', period: 'Period 4', teacherOfRecord: 't@example.org', status: 'active' };

/** The page with its classes read, a save and the next reload each held until the test answers them. */
const draw = async (t) => {
  const { teacherAdmin } = auth;
  const read = teacherAdmin.listSignInAccess;
  auth.setAccess({ students: [], classes: [OTHER], teachers: [{ email: 't@example.org', active: true }], authority: { isRootAdmin: true } });
  const view = shim.mount(ClassesAdmin, {});
  await settle();
  const held = { sent: null, reloads: 0 };
  const waiting = new Promise((resolve) => { held.letTheReloadGo = resolve; });
  teacherAdmin.listSignInAccess = async () => { held.reloads += 1; await waiting; return read(); };
  teacherAdmin.saveClass = (record) => new Promise((resolve, reject) => { held.sent = record; held.saved = () => resolve({ name: record.name }); held.refuse = reject; });
  t.after(() => { teacherAdmin.listSignInAccess = read; delete teacherAdmin.saveClass; });
  return { view, held };
};
const nameBox = (view) => all(view.output, (node) => node.type === 'input' && node.props.placeholder === 'Algebra I — 3rd Period')[0];
const typeName = (view, value) => nameBox(view).props.onChange({ target: { value } });
const button = (view, words) => all(view.output, (node) => node.type === 'button' && node.props.children === words)[0];
const title = (view) => all(view.output, (node) => node.type === 'h3' && /^(Create a|Edit) class$/.test(node.props.children))[0].props.children;
const said = (view) => all(view.output, (node) => node.props?.role === 'status').map((node) => node.props.children).join(' ');

const saveFirst = async (view, held) => {
  typeName(view, 'First class');
  button(view, 'Create class').props.onClick();
  await settle();
  assert.equal(held.sent?.name, 'First class', 'the first class was sent');
};
const answered = async (view, held) => {
  held.saved();
  await settle();
  assert.equal(held.reloads, 1, 'the classes are reloading');
  assert.match(said(view), /First class saved\./);
};

test('the class form is empty while the classes reload, and keeps the next class typed meanwhile', async (t) => {
  const { view, held } = await draw(t);
  await saveFirst(view, held);
  await answered(view, held);
  assert.equal(nameBox(view).props.value, '', 'empty as soon as it says saved');
  typeName(view, 'Second class');
  held.letTheReloadGo();
  await settle();
  assert.equal(nameBox(view).props.value, 'Second class');
});

test('another class opened with Edit while the classes reload stays open', async (t) => {
  const { view, held } = await draw(t);
  await saveFirst(view, held);
  await answered(view, held);
  button(view, 'Edit').props.onClick();
  assert.equal(title(view), 'Edit class');
  held.letTheReloadGo();
  await settle();
  assert.equal(title(view), 'Edit class');
  assert.equal(nameBox(view).props.value, 'Geometry');
});

test('a form changed before the server answered is not emptied', async (t) => {
  const { view, held } = await draw(t);
  await saveFirst(view, held);
  typeName(view, 'Second class');
  await answered(view, held);
  held.letTheReloadGo();
  await settle();
  assert.equal(nameBox(view).props.value, 'Second class');
});

test('a class the server refused stays in the form', async (t) => {
  const { view, held } = await draw(t);
  await saveFirst(view, held);
  held.refuse(Object.assign(new Error('refused'), { code: 'functions/invalid-argument' }));
  await settle();
  assert.equal(nameBox(view).props.value, 'First class');
});
