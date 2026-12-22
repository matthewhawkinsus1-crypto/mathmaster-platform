// THE ROLE-WIDE LISTS ASK BY DISTRICT, BEHIND THEIR OWN SWITCH, OFF AS SHIPPED.
//
// docs/plans/2026-12-13-district-queries-plan.md, decision B: under the draft
// rules a list a role may run over a whole collection (the root
// administrator, any teacher), and a student's class list (an owner field any
// district's browser can write), are accepted only when they ask
// `where('district', '==', <the caller's claim>)`. Seven queries in src/ are
// such lists: the plan's rows 1-5, 7 and 8, which are the rows the rules lane's
// inventory marks `asksByDistrict` (tests/rules/helpers/districtListQueries.mjs).
//
// QUERIES_ASK_BY_DISTRICT (src/platform/district/browserCarriesDistrict.js) is
// their switch. Each site asks it in one form,
//
//   `ON ? query(collection(db, NAME), ...today's filters, ...db.callerDistrictWhere()) : today's expression`
//
// so off it builds to exactly today's query (the exact first-load bytes are
// measured by the gate). This file holds the switch, the seven sites, that the
// on branch is today's query plus the district and nothing else, that rows 1-3
// are one query, the one wait on the sign-in path, and the helper.
// tests/rules/queriesAskByDistrict.test.mjs runs the built queries against the
// enforced draft rules.
//
// This file and tests/rules/districtListQueries.test.mjs depend on each other:
// that file counts two references per asksByDistrict row, which holds only
// while this one pins each switched site's exact form and the sites as exactly
// rows 1-5, 7 and 8, so neither may be dropped or narrowed alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, deleteApp } from 'firebase/app';
import { collection, getFirestore, query, queryEqual, where } from 'firebase/firestore';

import {
  BROWSER_CARRIES_DISTRICT, QUERIES_ASK_BY_DISTRICT, carryCallerDistrict,
} from '../../src/platform/district/browserCarriesDistrict.js';
import { LIST_QUERIES } from '../rules/helpers/districtListQueries.mjs';
import { studentClassAssignmentsQuery } from '../../src/platform/assignments/studentAssignmentScope.js';
import { teacherClassControlsQuery } from '../../src/platform/teacher/teacherClassControls.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');
const ON = 'globalThis.__QUERIES_ASK_BY_DISTRICT__';
const ON_RE = 'globalThis\\.__QUERIES_ASK_BY_DISTRICT__';

const srcFiles = (dir = 'src') => readdirSync(path.join(ROOT, dir)).flatMap((name) => {
  const rel = `${dir}/${name}`;
  if (statSync(path.join(ROOT, rel)).isDirectory()) return srcFiles(rel);
  return /\.(m?js|jsx)$/.test(name) ? [rel] : [];
});

/** Every `ON ? A : B` site of the switch in `text`, as [A, B] with whitespace collapsed. */
const switchedSites = (text) => {
  const sites = [];
  // `if (ON) await ...` (the wait, held below) is not a site: only `ON ?`.
  for (const m of text.matchAll(new RegExp(`${ON_RE}\\s*\\?`, 'g'))) {
    // Split the conditional's two branches by bracket depth.
    const parts = [''];
    let depth = 0;
    for (let i = m.index + m[0].length; i < text.length; i += 1) {
      const c = text[i];
      if ('([{'.includes(c)) depth += 1;
      if (')]}'.includes(c)) { if (depth === 0) break; depth -= 1; }
      if (depth === 0 && (c === ';' || c === ',')) break;
      if (depth === 0 && c === ':' && parts.length === 1) { parts.push(''); continue; }
      parts[parts.length - 1] += c;
    }
    sites.push(parts.map((part) => part.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/,? \)/g, ')').trim()));
  }
  return sites;
};

test('the switch is on as shipped (R4), and the build defines it', () => {
  assert.equal(QUERIES_ASK_BY_DISTRICT, true, 'R4: the role-wide lists ask by district (cut on the lead\'s order, 2026-12-19)');
  assert.match(read('vite.config.js'), /import \{ BROWSER_CARRIES_DISTRICT, QUERIES_ASK_BY_DISTRICT \} from '\.\/src\/platform\/district\/browserCarriesDistrict\.js'/);
  assert.match(read('vite.config.js'), /'globalThis\.__QUERIES_ASK_BY_DISTRICT__': JSON\.stringify\(QUERIES_ASK_BY_DISTRICT\),/);
  assert.equal(globalThis.__QUERIES_ASK_BY_DISTRICT__, undefined, 'nothing defines it in node: every site reads it as off');
  assert.match(read('src/firebase.js'),
    /\nif \(globalThis\.__BROWSER_CARRIES_DISTRICT__ \|\| globalThis\.__QUERIES_ASK_BY_DISTRICT__\) carryCallerDistrict\(db, auth, onIdTokenChanged, where\);\n/,
    'either switch wires the helpers onto db');
});

// Its own test, so it stays when January step 5 turns the lists' switch on and the test above changes.
test('the lists\' switch is never on while the writes switch is off', () => {
  assert.ok(!QUERIES_ASK_BY_DISTRICT || BROWSER_CARRIES_DISTRICT,
    'the lists may ask by district only once the browser carries it on what it writes');
});

test('the seven sites: exactly the inventory\'s lists that must ask by district, and nothing else in src/ asks', () => {
  const expected = {};
  LIST_QUERIES.filter((entry) => entry.asksByDistrict).forEach(({ site }) => { expected[site] = (expected[site] ?? 0) + 1; });
  assert.deepEqual(Object.keys(expected).length && LIST_QUERIES.filter((entry) => entry.asksByDistrict).map(({ row }) => row), [1, 2, 3, 4, 5, 7, 8]);
  const found = {};
  for (const file of srcFiles()) {
    const sites = switchedSites(read(file));
    if (sites.length) found[file] = sites.length;
  }
  assert.deepEqual(found, expected);
});

test('each site\'s on branch is today\'s query, the same filters, plus the district, and nothing else', () => {
  const sites = Object.fromEntries(srcFiles().map((file) => [file, switchedSites(read(file))]).filter(([, list]) => list.length));
  for (const [file, list] of Object.entries(sites)) {
    for (const [on, off] of list) {
      const asked = on.match(/^query\((collection\(db, [^)]+\))((?:, .+?)?), \.\.\.db\.callerDistrictWhere\(\)\)$/);
      assert.ok(asked, `${file}: the on branch must be query(collection(db, NAME), ...today's filters, ...db.callerDistrictWhere()): ${on}`);
      const [, reference, filters] = asked;
      const today = filters ? `query(${reference}${filters})` : reference;
      assert.equal(off.replace(/^\((.*)\)$/, '$1'), today, `${file}: off must be today's query exactly`);
    }
  }
});

test('rows 1-3 are one query: fetchAssignments, the held sign-in listener and the live list', () => {
  const app = switchedSites(read('src/App.jsx'));
  const live = switchedSites(read('src/app/shell/useAssignmentListeners.js'));
  const assignments = [...app, ...live].filter(([, off]) => /collection\(db, 'assignments'\)\)?$/.test(off));
  assert.equal(assignments.length, 3);
  assert.equal(new Set(assignments.map((site) => JSON.stringify(site))).size, 1, 'the cache the held listener warms is the one the reads use');
  assert.match(read('src/App.jsx'), new RegExp(`holdSignInTarget\\(\\(${ON_RE} \\? query\\(collection\\(db, 'assignments'\\)`));
  assert.match(read('src/App.jsx'), new RegExp(`const querySnapshot = await getDocs\\(\\(${ON_RE} \\? query\\(collection\\(db, 'assignments'\\)`));
});

test('the sign-in path waits once for the token before its first list, and nothing else waits on this switch', () => {
  const app = read('src/App.jsx');
  // The wait, and then nothing sent by a session left while it waited.
  const wait = new RegExp(`if \\(${ON_RE}\\) \\{\\s*await db\\.callerDistrictReady\\(\\);\\s*if \\(cancelled\\) return;\\s*\\}`, 'g');
  assert.equal((app.match(wait) || []).length, 1);
  assert.equal(app.split('await db.callerDistrictReady();').length - 1, 1);
  const hydrate = app.indexOf('const hydrateSession = async () => {');
  const waitAt = app.search(wait);
  const firstList = app.indexOf('holdSignInTarget(', hydrate);
  assert.ok(hydrate >= 0 && hydrate < waitAt && waitAt < firstList, 'the wait opens hydrateSession, before any list it sends');
  assert.equal(srcFiles().filter((file) => read(file).includes(`if (${ON})`)).join(), 'src/App.jsx');
});

test('the helper: no district asked before the token is read or when it carries none; the claim once read', async () => {
  const listeners = [];
  const auth = { currentUser: null };
  const db = {};
  const recordWhere = (...args) => ({ where: args });
  carryCallerDistrict(db, auth, (_auth, listener) => listeners.push(listener), recordWhere);
  const signIn = (uid, claims) => {
    const user = { uid, getIdTokenResult: async () => ({ claims }) };
    auth.currentUser = user;
    listeners.forEach((listener) => listener(user));
  };
  assert.deepEqual(db.callerDistrictWhere(), []);
  signIn('teacher-a', { district: 'district-a' });
  assert.deepEqual(db.callerDistrictWhere(), [], 'not yet read: today\'s query, never a guess');
  await db.callerDistrictReady();
  assert.deepEqual(db.callerDistrictWhere(), [{ where: ['district', '==', 'district-a'] }]);
  signIn('teacher-b', {});
  await db.callerDistrictReady();
  assert.deepEqual(db.callerDistrictWhere(), [], 'a token with no district asks as today');
});

test('the real builders, rows 7 and 8: off today\'s query exactly; on, today\'s plus the district', async (t) => {
  const app = initializeApp({ projectId: 'queries-ask-by-district' }, 'queries-ask-by-district');
  t.after(() => deleteApp(app));
  const db = getFirestore(app);
  db.callerDistrictWhere = () => [where('district', '==', 'district-a')];
  const overrides = 'studentAssignmentOverrides';
  const scopes = [{ isRootAdmin: true, classIds: ['class-a'] }, { isRootAdmin: true, classIds: ['class-a', 'class-b'] }];
  try {
    for (const on of [undefined, true]) {
      globalThis.__QUERIES_ASK_BY_DISTRICT__ = on;
      const extra = on ? [where('district', '==', 'district-a')] : [];
      assert.ok(queryEqual(studentClassAssignmentsQuery(db, 'class-a'),
        query(collection(db, 'assignments'), where('assignedClassIds', 'array-contains', 'class-a'), ...extra)), `row 8, switch ${on}`);
      assert.ok(queryEqual(teacherClassControlsQuery(db, scopes[0]), query(collection(db, overrides), where('classId', '==', 'class-a'), ...extra)), `row 7 one class, switch ${on}`);
      assert.ok(queryEqual(teacherClassControlsQuery(db, scopes[1]), query(collection(db, overrides), where('classId', 'in', ['class-a', 'class-b']), ...extra)), `row 7 classes, switch ${on}`);
      // The teacher's branch is owner-tied (row 38): it never asks.
      assert.ok(queryEqual(teacherClassControlsQuery(db, { email: 'teacher.a@example.test', classIds: ['class-a'] }),
        query(collection(db, overrides), where('authorizedTeacherEmails', 'array-contains', 'teacher.a@example.test'), where('classId', '==', 'class-a'))), `row 38, switch ${on}`);
    }
  } finally {
    delete globalThis.__QUERIES_ASK_BY_DISTRICT__;
  }
});
