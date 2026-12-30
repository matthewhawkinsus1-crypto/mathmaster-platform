// "PASTE A LIST" IS OFF AS SHIPPED, OFFERED ONLY TO WHO MAY CREATE A STUDENT
// TODAY, AND IN NO FIRST LOAD
// (docs/plans/2026-12-17-pasted-list-rostering-design.md).
//
// Sign-in Access is drawn through Vite with the rerendering hook shim and a
// stubbed authService (helpers/pastedRosterLoader.mjs): once with the real
// switch, once loaded `?pasteOn` with the switch on. The button must follow
// the single form's own condition (canCreateStudents), never a copy of it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { PASTED_LIST_ROSTERING } from '../../src/platform/admin/pastedRosterSwitch.js';
import { RERENDERING_SHIM } from './helpers/rerenderingComponent.mjs';
import { AUTH_STUB, startPastedRosterLoader } from './helpers/pastedRosterLoader.mjs';
import { appGraph, chainTo, firstLoadGraph, repo, signInGraph, teacherFirstLoadGraph } from './helpers/firstLoadGraph.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const NEW_MODULES = [
  'src/components/admin/PastedRosterDialog.jsx',
  'src/platform/admin/pastedRosterModel.js',
  'src/platform/admin/pastedRosterSwitch.js',
  'src/platform/admin/newStudentAccountInput.js',
];

test('the switch is off as shipped', () => {
  assert.equal(PASTED_LIST_ROSTERING, false);
});

let loader;
let shim;
let auth;
test.before(async () => {
  loader = await startPastedRosterLoader();
  shim = await loader.ssrLoadModule(RERENDERING_SHIM);
  auth = await loader.ssrLoadModule(AUTH_STUB);
});
test.after(async () => { await loader?.close(); });

const all = (node, match, found = []) => {
  if (!node || typeof node !== 'object') return found;
  if (Array.isArray(node)) { node.forEach((child) => all(child, match, found)); return found; }
  if ('props' in node && match(node)) found.push(node);
  all(node.props?.children, match, found);
  return found;
};
const settle = async () => { for (let index = 0; index < 5; index += 1) await new Promise((resolve) => setImmediate(resolve)); };
const CLASS = { classId: 'alg1-p2', name: 'Algebra I', period: 'Period 2', teacherOfRecord: 't@example.org', status: 'active' };

/** Sign-in Access as drawn once its account list has loaded. */
const draw = async ({ switchOn, mode = 'admin', isRootAdmin = true }) => {
  auth.setAccess({ students: [], classes: [CLASS], teachers: [], bootstrapTeachers: [], authority: { isRootAdmin } });
  const { default: SignInAccess } = await loader.ssrLoadModule(`/src/SignInAccess.jsx${switchOn ? '?pasteOn' : ''}`);
  const view = shim.mount(SignInAccess, { signedInEmail: 'admin@example.org', mode });
  await settle();
  return view;
};
const pasteButton = (view) => all(view.output, (node) => node.props?.['data-action'] === 'paste-a-list')[0] || null;
const createSection = (view) => all(view.output, (node) => node.type === 'section'
  && all(node, (inner) => inner.type === 'h3' && inner.props.children === 'Create student account').length)[0] || null;

test('off: the root administrator sees the single form and no "Paste a list…" button', async () => {
  const view = await draw({ switchOn: false });
  assert.ok(createSection(view), 'the single form is drawn (the check would be meaningless without it)');
  assert.equal(pasteButton(view), null);
});

test('on: the button is drawn inside the single form\'s own section, and opening it renders the lazily loaded dialog', async () => {
  const view = await draw({ switchOn: true });
  const section = createSection(view);
  assert.ok(section);
  const button = all(section, (node) => node.props?.['data-action'] === 'paste-a-list')[0];
  assert.ok(button, 'in the Create student account section');
  button.props.onClick();
  const dialog = all(view.output, (node) => node.props?.classes && node.props?.onClose && 'students' in node.props)[0];
  assert.ok(dialog, 'the dialog is drawn with the classes, the roster and onClose');
  assert.deepEqual(dialog.props.classes.map((entry) => entry.classId), [CLASS.classId], 'the same active classes the single form offers');
});

test('on, for anyone the single form is not drawn for: no button (a teacher; an administrator without root authority)', async () => {
  for (const who of [{ mode: 'teacher', isRootAdmin: true }, { mode: 'admin', isRootAdmin: false }, { mode: 'teacher', isRootAdmin: false }]) {
    const view = await draw({ switchOn: true, ...who });
    assert.equal(createSection(view), null, `no single form for ${JSON.stringify(who)}`);
    assert.equal(pasteButton(view), null, `no button for ${JSON.stringify(who)}`);
  }
});

test('the button and the dialog follow the single form\'s condition itself, not a copy', () => {
  const access = executableSource(readFileSync(path.join(repo, 'src/SignInAccess.jsx'), 'utf8'));
  // And a district administrator with DISTRICT_SETUP_SCREENS on (roles/districtSetupScreens.js), who is given the form too.
  assert.match(access, /const canCreateStudents = globalThis\.__DISTRICT_SETUP_SCREENS__ \? districtView \|\| \(adminMode && isRootAdmin\) : adminMode && isRootAdmin;/);
  assert.match(access, /\{canCreateStudents && <section[^\n]*\n\s*<h3[^>]*>Create student account<\/h3>/, 'the single form is drawn under canCreateStudents');
  const sectionStart = access.indexOf('{canCreateStudents && <section');
  const sectionEnd = access.indexOf('</section>}', sectionStart);
  const button = access.indexOf("data-action=\"paste-a-list\"");
  assert.ok(button > sectionStart && button < sectionEnd, 'the button is inside that section');
  // The button asks the switch and nothing else: who may see it is decided by
  // the section it sits in. A condition of its own (a copy of the roles, or
  // anything) would turn this red.
  const buttonLine = access.slice(access.lastIndexOf('\n', button) + 1, access.indexOf('\n', button));
  assert.match(buttonLine, /^\s*\{PASTED_LIST_ROSTERING && <p style=\{\{ margin: '14px 0 0' \}\}><button type="button" onClick=\{\(\) => setPastedRosterOpen\(true\)\} disabled=\{!activeClasses\.length\} style=\{quietButton\} data-action="paste-a-list">Paste a list…<\/button><\/p>\}$/);
  assert.equal((access.match(/data-action="paste-a-list"/g) || []).length, 1, 'one button');
  assert.equal((access.match(/setPastedRosterOpen\(true\)/g) || []).length, 1, 'opened from that button only');
  assert.match(access, /\{PASTED_LIST_ROSTERING && pastedRosterOpen && canCreateStudents && \(/, 'the dialog asks the same condition');
});

test('the dialog is loaded only on demand, from Sign-in Access alone', () => {
  const access = readFileSync(path.join(repo, 'src/SignInAccess.jsx'), 'utf8');
  // Declared only while the switch is on: off, the build drops it, and Sign-in
  // Access's chunk names no dialog at all.
  assert.match(access, /^const PastedRosterDialog = PASTED_LIST_ROSTERING \? lazy\(\(\) => import\('\.\/components\/admin\/PastedRosterDialog\.jsx'\)\) : null;$/m);
  const walk = (dir) => readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
  const mentions = walk(path.join(repo, 'src'))
    .filter((file) => /\.(?:jsx?|mjs)$/.test(file))
    .filter((file) => /PastedRosterDialog|pastedRosterModel/.test(executableSource(readFileSync(file, 'utf8'))))
    .map((file) => path.relative(repo, file))
    .sort();
  assert.deepEqual(mentions, ['src/SignInAccess.jsx', 'src/components/admin/PastedRosterDialog.jsx'], 'nothing else imports the dialog or its model');
  // The single form's check is imported by Sign-in Access alone, so the build
  // keeps it in that chunk and makes no shared chunk of it (a shared chunk is
  // named in a first-load preload list: 48 bytes the audit measured).
  const checkImporters = walk(path.join(repo, 'src'))
    .filter((file) => /\.(?:jsx?|mjs)$/.test(file))
    .filter((file) => /from '[^']*newStudentAccountInput\.js'/.test(executableSource(readFileSync(file, 'utf8'))))
    .map((file) => path.relative(repo, file));
  assert.deepEqual(checkImporters, ['src/SignInAccess.jsx']);
});

test('none of the new modules is in any first load', () => {
  const graphs = { signIn: signInGraph(), student: firstLoadGraph(), teacher: teacherFirstLoadGraph(), app: appGraph() };
  for (const [name, graph] of Object.entries(graphs)) {
    assert.ok(graph.size > 20, `the ${name} graph was walked`);
    for (const modulePath of NEW_MODULES) {
      const file = path.join(repo, modulePath);
      assert.equal(graph.has(file), false, `${modulePath} is in the ${name} first load: ${graph.has(file) ? chainTo(graph, file) : ''}`);
    }
  }
  // Sign-in Access itself is in none either, so what it imports statically (the switch) adds nothing.
  for (const [name, graph] of Object.entries(graphs)) {
    assert.equal(graph.has(path.join(repo, 'src/SignInAccess.jsx')), false, `SignInAccess.jsx is in the ${name} first load`);
  }
});
