import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { offersAdministration } from '../../src/auth/administrator.js';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

// WHO THE BROWSER OFFERS ADMINISTRATION TO. The server's answer at sign-in
// decides, and the app that every visitor downloads holds no administrator's
// address. Two things must hold: the administrator is never left without the
// way in, and nobody else is offered it.

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

/** toSession as AuthProvider.jsx has it, run on its own, then what App.jsx asks of the session. */
const offered = (claims, resolution) => {
  const source = read('src/auth/AuthProvider.jsx');
  const start = source.indexOf('function toSession(firebaseUser, claims, resolution) {');
  assert.ok(start >= 0);
  const toSession = new Function('sessionDisplayName', `${source.slice(start, source.indexOf('\n}\n', start) + 2)}\nreturn toSession;`)(() => 'A Name');
  return offersAdministration(toSession({ uid: 'u1', email: 'someone@example.com' }, claims, resolution));
};

const ADMIN = { role: 'teacher', admin: true, rootAdmin: true };
const TEACHER = { role: 'teacher' };

test('NEVER LOCKED OUT: the administrator is offered Administration from the labels, and from the server\'s answer while the labels are out of date', () => {
  assert.equal(offered(ADMIN, { role: 'teacher', rootAdmin: true }), true);
  assert.equal(offered(TEACHER, { role: 'teacher', rootAdmin: true }), true, 'labels out of date: the server\'s answer is enough to show the way in');
  assert.equal(offered(ADMIN, undefined), true, 'the labels alone are enough');
});

test('NOBODY ELSE: an account the server does not name is not offered Administration', () => {
  const no = [
    [TEACHER, { role: 'teacher', rootAdmin: false }],
    [TEACHER, { role: 'teacher' }],
    [TEACHER, undefined],
    [{ ...TEACHER, admin: true }, undefined],
    [{ ...TEACHER, rootAdmin: true }, undefined],
    [{ ...TEACHER, admin: 'true', rootAdmin: 'true' }, undefined],
    [TEACHER, { rootAdmin: 'true' }],
    [{ role: 'student', studentId: 's1' }, { rootAdmin: true }],
    [{ role: 'student', admin: true, rootAdmin: true }, undefined],
    [{}, { rootAdmin: true }],
  ];
  no.forEach(([claims, resolution]) => assert.equal(offered(claims, resolution), false, JSON.stringify([claims, resolution])));
  assert.equal(offersAdministration(null), false, 'no session');
});

/**
 * The sign-in itself, from AuthProvider.jsx: applyFirebaseUser with its
 * neighbours stood in for, ending in the session the app is given.
 */
const signIn = async ({ labels, answer }) => {
  const source = read('src/auth/AuthProvider.jsx');
  const opening = 'const applyFirebaseUser = useCallback(';
  const start = source.indexOf(opening);
  const end = source.indexOf('\n  }, []);', start);
  assert.ok(start >= 0 && end > start, 'the sign-in is found');
  const toSessionStart = source.indexOf('function toSession(');
  const toSession = source.slice(toSessionStart, source.indexOf('\n}\n', toSessionStart) + 2);
  const states = [];
  const errors = [];
  const nothing = () => {};
  const world = {
    markStartupStage: nothing, clearAccountTabStorage: nothing, clearTeamsProgressRecords: nothing, clearLiveChallengeWork: nothing,
    hasExpiredTemporaryClassroomStudentSession: () => false, shouldPromoteClassroomStudentSession: () => false,
    promoteTemporaryClassroomStudentSession: nothing, readRememberDevice: () => false, writeLoginHints: nothing,
    signOutSession: async () => { errors.push('signed out'); }, describeAuthError: (caught) => caught.message,
    resolveSignedInRole: async () => answer, sessionDisplayName: () => 'A Name',
    resolvingRef: { current: null }, sessionUidRef: { current: null },
    setState: (next) => states.push(next), setError: (message) => errors.push(message), window: undefined,
    console: { error: (...words) => errors.push(words.join(' ')) },
  };
  const run = new Function(...Object.keys(world), `${toSession}\nreturn (${source.slice(start + opening.length, end)}\n  });`)(...Object.values(world));
  await run({ uid: 'u1', email: 'someone@example.com', getIdTokenResult: async () => ({ claims: labels }) });
  assert.deepEqual(errors, []);
  assert.equal(states.at(-1)?.status, 'ready');
  return states.at(-1).session;
};

test('SIGNED IN, NOT LOCKED OUT: the sign-in keeps the server\'s answer for the session it builds', async () => {
  const answered = { role: 'teacher', rootAdmin: true };
  assert.equal(offersAdministration(await signIn({ labels: TEACHER, answer: answered })), true, 'labels out of date');
  assert.equal(offersAdministration(await signIn({ labels: ADMIN, answer: answered })), true);
  assert.equal(offersAdministration(await signIn({ labels: TEACHER, answer: { role: 'teacher', rootAdmin: false } })), false, 'an ordinary teacher');
  assert.equal(offersAdministration(await signIn({ labels: { role: 'student', studentId: 's1' }, answer: answered })), false, 'a student');
});

test('each screen uses the server\'s answer', () => {
  // The workspace hands it to the two screens that offer more to the administrator.
  const workspace = executableSource(read('src/app/teacher/TeacherWorkspace.jsx'));
  assert.match(workspace, /const rootAdminUiEligible = user\.canAdminister === true;/);
  for (const screen of ['LiveChallengeTeacher', 'TeacherSecureExamDashboard']) {
    assert.match(workspace, new RegExp(`<${screen}\\b(?:(?!/>)[\\s\\S])*?\\bcanAdminister=\\{rootAdminUiEligible\\}`), screen);
  }
  const app = executableSource(read('src/App.jsx'));
  assert.match(app, /canAdminister: offersAdministration\(session\),/);
  assert.match(app, /canAdminister: user\?\.canAdminister === true,/);
  assert.match(executableSource(read('src/app/teacher/useTeacherBrowserHistory.js')), /teacherWorkspaceMode === 'administration'\s*&& user\.canAdminister === true;/);
});

/* ------------------------ the Test panel ------------------------ */

// Drawing the panel makes it ask for the Test's records: Firebase is a stand-in here, never the real project.
const FIREBASE_STAND_IN = fileURLToPath(new URL('./helpers/firestoreClientStub.mjs', import.meta.url));
let loader = null;
before(async () => {
  loader = await startRerenderingLoader({ standIns: [
    { find: /^firebase\/(?:firestore|functions)$/, replacement: FIREBASE_STAND_IN },
    { find: /^.*\/firebase(?:App)?(?:\.js)?$/, replacement: FIREBASE_STAND_IN },
  ] });
});
after(async () => { await loader?.close(); });

test('the Test panel offers the administrator every class, and a teacher only their own', async () => {
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const { TeacherSecureExamDashboard } = await loader.ssrLoadModule('/src/components/assessment/TeacherSecureExamDashboard.jsx');
  const classes = [
    { id: 'c1', name: 'Has the Test', teacherOfRecord: 'someone@example.com' },
    { id: 'c2', name: 'Their other class', teacherOfRecord: 'someone@example.com' },
    { id: 'c3', name: 'Another teacher\'s class', teacherOfRecord: 'another@example.com' },
  ];
  const offeredClasses = (canAdminister) => {
    const child = (view, name) => {
      const element = findElement(view.output, ({ type }) => type?.name === name);
      assert.ok(element, `${name} is drawn`);
      return mount(element.type, element.props);
    };
    // The panels as the screen draws them, each from what its parent hands it.
    const dashboard = mount(TeacherSecureExamDashboard, {
      classes, teacherEmail: 'someone@example.com', canAdminister, testCycleAssignments: [{ id: 'a1', title: 'A Test', assignedClassIds: ['c1'] }],
    });
    const controls = child(dashboard, 'TestCycleControls');
    findElement(controls.output, ({ type, props }) => type === 'button' && /^Who is assigned/.test([].concat(props.children).join(''))).props.onClick();
    const element = findElement(controls.output, ({ type }) => type?.name === 'TestCycleAudiencePanel');
    assert.ok(element, 'Who is assigned is open');
    // Only the server's listing is stood in for: the panel draws nothing until it answers.
    const panel = mount(element.type, { ...element.props, listing: { audience: { classIds: ['c1'], studentCount: 0, individualStudentIds: [] } } });
    const names = [];
    const walk = (node) => {
      if (Array.isArray(node)) { node.forEach(walk); return; }
      if (!node?.props) return;
      if (node.type === 'label') {
        const text = [].concat(node.props.children).filter((entry) => typeof entry === 'string').join('').trim();
        if (classes.some(({ name }) => name === text)) names.push(text);
      }
      walk(node.props.children);
    };
    walk(panel.output);
    [panel, controls, dashboard].forEach((view) => view.unmount());
    return names;
  };
  const loaded = [...loader.moduleGraph.idToModuleMap.keys()];
  assert.ok(loaded.some((id) => id.endsWith('/firestoreClientStub.mjs')) && !loaded.some((id) => /\/src\/firebase(?:App)?\.js$/.test(id)), 'the real project is not loaded');
  assert.deepEqual(offeredClasses(true), ['Their other class', 'Another teacher\'s class']);
  assert.deepEqual(offeredClasses(false), ['Their other class']);
});

/* ------------------------ no address in the app ------------------------ */

const filesUnder = (folder) => readdirSync(new URL(`../../${folder}/`, import.meta.url), { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.(?:js|jsx|mjs|ts|tsx)$/.test(entry.name) && !entry.parentPath.includes('node_modules'))
  .map((entry) => `${entry.parentPath}/${entry.name}`);

test('nothing the browser loads reaches the module that names the administrator', () => {
  const names = /rolePolicy(?:Identity)?\.(?:mjs|cjs)['"]/;
  const loads = (file) => names.test(executableSource(readFileSync(file, 'utf8')));
  const src = filesUnder('src');
  const shared = filesUnder('functions/shared');
  assert.ok(src.length > 200 && shared.length > 50, 'the folders are read');
  // The browser imports from functions/shared, so nothing there may pass it on.
  // rolePolicy.mjs itself answers from rolePolicyIdentity.cjs.
  assert.deepEqual([...src, ...shared].filter(loads).map((file) => file.replace(/^.*\//, '')), ['rolePolicy.mjs']);
  assert.equal(names.test("import { isTeacher } from '../functions/shared/rolePolicy.mjs';"), true, 'and such an import would be seen');
});
