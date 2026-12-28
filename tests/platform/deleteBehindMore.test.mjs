// A STUDENT'S PERMANENT DELETION IS BEHIND "MORE…"
// (docs/plans/switch-ledger/notes/delete-behind-more.md).
//
// It stood in every student's row beside "Edit name" and "Reset PIN". The page
// is drawn through Vite with the rerendering hook shim and pressed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';
import { AUTH_STUB, startPastedRosterLoader } from './helpers/pastedRosterLoader.mjs';

let loader;
let shim;
let auth;
test.before(async () => {
  loader = await startPastedRosterLoader();
  shim = await loader.ssrLoadModule(RERENDERING_SHIM);
  auth = await loader.ssrLoadModule(AUTH_STUB);
});
test.after(async () => { await loader?.close(); });

const buttons = (node, found = []) => {
  if (!node || typeof node !== 'object') return found;
  if (Array.isArray(node)) { node.forEach((child) => buttons(child, found)); return found; }
  if (node.type === 'button') found.push(node);
  buttons(node.props?.children, found);
  return found;
};
const deletions = (view) => buttons(view.output).filter((node) => node.props.children === 'Permanently delete');
const more = (view) => buttons(view.output).filter((node) => /^More for /.test(node.props['aria-label'] || ''));

const STUDENTS = [
  { studentId: '900101', firstName: 'Ana', lastName: 'Example', hasPasscode: true, status: 'active' },
  { studentId: '900102', firstName: 'Ben', lastName: 'Example', hasPasscode: true, status: 'active' },
];
const draw = async ({ mode = 'admin', isRootAdmin = true } = {}) => {
  auth.setAccess({ students: STUDENTS, classes: [], teachers: [], bootstrapTeachers: [], authority: { isRootAdmin } });
  const { default: SignInAccess } = await loader.ssrLoadModule('/src/SignInAccess.jsx');
  const view = shim.mount(SignInAccess, { signedInEmail: 'admin@example.org', mode });
  for (let index = 0; index < 5; index += 1) await new Promise((resolve) => setImmediate(resolve));
  return view;
};

test('no row offers a permanent deletion until its own "More…" is pressed, and only one row at a time', async () => {
  const view = await draw();
  assert.equal(more(view).length, STUDENTS.length);
  assert.equal(deletions(view).length, 0);
  more(view)[0].props.onClick();
  assert.equal(more(view)[0].props['aria-expanded'], true);
  assert.equal(deletions(view).length, 1);
  more(view)[1].props.onClick();
  assert.deepEqual(more(view).map((node) => node.props['aria-expanded']), [false, true]);
  assert.equal(deletions(view).length, 1);
  more(view)[1].props.onClick();
  assert.equal(deletions(view).length, 0, 'the same press closes it');
});

test('the deletion still asks for the student ID to be typed', async () => {
  const view = await draw();
  more(view)[0].props.onClick();
  deletions(view)[0].props.onClick();
  const erase = buttons(view.output).find((node) => node.props.children === 'Permanently Delete Student');
  assert.equal(erase.props.disabled, true);
});

test('nobody but the root administrator is shown "More…"', async () => {
  for (const who of [{ mode: 'teacher' }, { isRootAdmin: false }]) {
    const view = await draw(who);
    assert.equal(more(view).length, 0, JSON.stringify(who));
    assert.equal(deletions(view).length, 0, JSON.stringify(who));
  }
});
