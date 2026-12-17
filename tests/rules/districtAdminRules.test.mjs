import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection, doc, getDoc, getDocs, query, setDoc, setLogLevel, updateDoc, where,
} from 'firebase/firestore';

// A DISTRICT'S ADMINISTRATOR IN THE RULES (slice R of
// docs/plans/2026-12-17-district-admin-build-plan.md). Wherever today's
// administrator is let in to a district's records (rootAdmin()), a district
// administrator is let in too, but only to records of their own district: the
// record read and the record written must both carry the caller's district,
// whatever the enforcement flag says, and beneath a record (a subcollection,
// which carries no district of its own) the parent's district decides. A
// sign-in with no district label, an expired staff entry, and an administrator
// of another district are refused. On the platform's own collections a
// platform administrator stands where today's administrator does, and the
// list of their addresses is empty as shipped.
//
// Nobody holds either label until the owner's step 5 (the server gives them
// only behind ROLE_SWITCHES.issueRoleClaims, off). In firestore.rules and the
// district draft alike, and in the draft with the flag absent and on.
//
// Synthetic identities only. Its own projectId: rules suites run in parallel
// against one emulator.

const PROJECT = 'mathmaster-district-admin-rules';
const T_A = 'teacher.a@example.test';
const NOW_SECONDS = () => Math.floor(Date.now() / 1000);
let envs = [];

// assertSucceeds and assertFails take no message: these name the case that failed.
const allowed = (promise, label) => assertSucceeds(promise).catch((error) => { throw new Error(`${label}: expected allowed (${error.message})`); });
const refused = (promise, label) => assertFails(promise).catch((error) => { throw new Error(`${label}: expected refused (${error.message})`); });

const claims = {
  adminA: { role: 'teacher', districtAdmin: true, district: 'district-a', email: 'admin.a@example.test' },
  adminB: { role: 'teacher', districtAdmin: true, district: 'district-b', email: 'admin.b@example.test' },
  adminNoDistrict: { role: 'teacher', districtAdmin: true, email: 'admin.x@example.test' },
  entryLive: () => ({ districtAdmin: true, district: 'district-a', districtEntryUntil: NOW_SECONDS() + 3600, entryId: 'entry-1' }),
  entryExpired: () => ({ districtAdmin: true, district: 'district-a', districtEntryUntil: NOW_SECONDS() - 60, entryId: 'entry-2' }),
  teacherA: { role: 'teacher', email: T_A, district: 'district-a' },
  platform: { platformAdmin: true, email: 'platform@company.example', email_verified: true },
  root: { role: 'teacher', admin: true, rootAdmin: true, email: 'root.admin@example.test', district: 'district-a' },
};

const as = (env, who) => env.authenticatedContext(`uid-${who}`, typeof claims[who] === 'function' ? claims[who]() : claims[who]).firestore();

const ROW_A = { classId: 'class-a', classPeriod: '1', assignedTeacherEmail: T_A, status: 'active', gradesByAssignment: {}, district: 'district-a' };
const ROW_B = { classId: 'class-b', classPeriod: '1', assignedTeacherEmail: 'teacher.b@example.test', status: 'active', gradesByAssignment: {}, district: 'district-b' };
const ROW_NONE = { classId: 'class-a', classPeriod: '1', assignedTeacherEmail: T_A, status: 'active', gradesByAssignment: {} };

before(async () => {
  setLogLevel('silent');
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  // Whichever rules files exist (two today; one once the draft is promoted into firestore.rules). A file that reads
  // the rules' district switch is run with the switch absent and on; one that does not, as it is. The cases below
  // are keyed by the switch, not by a file's name, so they hold unchanged on either side of the promotion.
  const runs = [];
  for (const file of ['../../firestore.rules', '../../firestore.rules.district-draft']) {
    const url = new URL(file, import.meta.url);
    if (!existsSync(url)) continue;
    // eslint-disable-next-line no-await-in-loop
    const rules = await readFile(url, 'utf8');
    const label = file.split('/').pop();
    if (rules.includes('/platformFlags/districtTenancy')) runs.push([`${label}, flag absent`, rules, undefined], [`${label}, flag on`, rules, true]);
    else runs.push([label, rules, undefined]);
  }
  assert.ok(runs.some(([, , flag]) => flag === true), 'some rules file reads the district switch');
  for (const [name, rules, flag] of runs) {
    // eslint-disable-next-line no-await-in-loop
    const env = await initializeTestEnvironment({
      projectId: `${PROJECT}-${name.replace(/[^a-z]+/g, '-')}`,
      firestore: { rules, host, port: Number(port) },
    });
    envs.push({ name, env, flag });
  }
});

after(async () => { await Promise.all(envs.map(({ env }) => env.cleanup())); envs = []; });

const seed = (env, flag, docs) => env.withSecurityRulesDisabled(async (context) => {
  const db = context.firestore();
  if (flag !== undefined) await setDoc(doc(db, 'platformFlags/districtTenancy'), { enforced: flag });
  for (const [path, data] of Object.entries(docs)) await setDoc(doc(db, path), data);
});

const world = {
  'grades/S_A': ROW_A,
  'grades/S_B': ROW_B,
  'grades/S_NONE': ROW_NONE,
  'grades/S_A/supportEvidence/e-1': { studentId: 'S_A', authorizedTeacherEmails: [T_A] },
  'grades/S_B/supportEvidence/e-1': { studentId: 'S_B', authorizedTeacherEmails: ['teacher.b@example.test'] },
  'platformMigrations/m-1': { status: 'done' },
};

test('A\'s district administrator reads A\'s roster row and what sits beneath it; never B\'s, never a row with no district', async () => {
  for (const { name, env, flag } of envs) {
    await env.clearFirestore();
    await seed(env, flag, world);
    const db = as(env, 'adminA');
    await allowed(getDoc(doc(db, 'grades/S_A')), `${name}: own district's row`);
    await allowed(getDoc(doc(db, 'grades/S_A/supportEvidence/e-1')), `${name}: beneath own district's row (the parent decides)`);
    await refused(getDoc(doc(db, 'grades/S_B')), `${name}: another district's row`);
    await refused(getDoc(doc(db, 'grades/S_B/supportEvidence/e-1')), `${name}: beneath another district's row`);
    await refused(getDoc(doc(db, 'grades/S_NONE')), `${name}: a row with no district`);
  }
});

test('B\'s district administrator against A\'s records: refused, read and write', async () => {
  for (const { name, env, flag } of envs) {
    await env.clearFirestore();
    await seed(env, flag, world);
    const db = as(env, 'adminB');
    await refused(getDoc(doc(db, 'grades/S_A')), `${name}: read`);
    await refused(getDoc(doc(db, 'grades/S_A/supportEvidence/e-1')), `${name}: beneath`);
    await refused(updateDoc(doc(db, 'grades/S_A'), { status: 'inactive' }), `${name}: update`);
    await refused(getDocs(query(collection(db, 'grades'), where('district', '==', 'district-a'))), `${name}: a list of A's rows`);
    await allowed(getDoc(doc(db, 'grades/S_B')), `${name}: and their own district's row is theirs`);
  }
});

test('a write may not move a record into or out of the caller\'s district', async () => {
  for (const { name, env, flag } of envs) {
    await env.clearFirestore();
    await seed(env, flag, world);
    const db = as(env, 'adminA');
    await refused(updateDoc(doc(db, 'grades/S_A'), { district: 'district-b' }), `${name}: out of A`);
    // Creating a roster row is open to any teacher today (a district administrator is a teacher); only the
    // enforced rules keep a created row's district the caller's own. Slice R adds no way to it.
    if (flag === true) await refused(setDoc(doc(db, 'grades/S_NEW'), { ...ROW_B }), `${name}: a create in B`);
  }
});

test('no district label, or an expired staff entry: refused outright; a live entry is A\'s administrator', async () => {
  for (const { name, env, flag } of envs) {
    await env.clearFirestore();
    await seed(env, flag, world);
    await refused(getDoc(doc(as(env, 'adminNoDistrict'), 'grades/S_A')), `${name}: no district label`);
    await refused(getDoc(doc(as(env, 'adminNoDistrict'), 'grades/S_NONE')), `${name}: no district label, a row with none`);
    await refused(getDoc(doc(as(env, 'entryExpired'), 'grades/S_A')), `${name}: an expired entry`);
    await refused(getDoc(doc(as(env, 'entryExpired'), 'grades/S_NONE')), `${name}: an expired entry is not "no district"`);
    await allowed(getDoc(doc(as(env, 'entryLive'), 'grades/S_A')), `${name}: a live entry`);
  }
});

test('the platform\'s own collections: a platform administrator is let in only with an address on the list, which is empty as shipped', async () => {
  for (const { name, env, flag } of envs) {
    await env.clearFirestore();
    await seed(env, flag, world);
    await refused(getDoc(doc(as(env, 'platform'), 'platformMigrations/m-1')), `${name}: the list is empty`);
    await refused(getDoc(doc(as(env, 'platform'), 'grades/S_A')), `${name}: and never a district's records`);
    await refused(getDoc(doc(as(env, 'adminA'), 'platformMigrations/m-1')), `${name}: a district administrator is not the platform's`);
    await allowed(getDoc(doc(as(env, 'root'), 'platformMigrations/m-1')), `${name}: today's administrator, as today`);
  }
});

test('today\'s administrator and an ordinary teacher decide exactly as before', async () => {
  for (const { name, env, flag } of envs) {
    await env.clearFirestore();
    await seed(env, flag, world);
    // With the flag on, the enforced rules check today's administrator like anyone else: a row with no district is refused.
    if (flag !== true) await allowed(getDoc(doc(as(env, 'root'), 'grades/S_NONE')), `${name}: the administrator reads a row with no district`);
    await allowed(getDoc(doc(as(env, 'root'), 'grades/S_A')), `${name}: the administrator reads district A's row`);
    await refused(getDoc(doc(as(env, 'teacherA'), 'grades/S_B/supportEvidence/e-1')), `${name}: a teacher does not read another teacher's evidence`);
    await allowed(getDoc(doc(as(env, 'teacherA'), 'grades/S_A/supportEvidence/e-1')), `${name}: and reads their own, as today`);
  }
});

test('the platform\'s own log (step 2) is server only: refused to everyone, the administrators included', async () => {
  for (const { name, env, flag } of envs) {
    await env.clearFirestore();
    await seed(env, flag, { ...world, 'platformAuditLog/line-1': { action: 'course_path_bank_refreshed' } });
    for (const who of ['root', 'adminA', 'platform', 'teacherA']) {
      await refused(getDoc(doc(as(env, who), 'platformAuditLog/line-1')), `${name}: ${who} reads it`);
      await refused(setDoc(doc(as(env, who), 'platformAuditLog/line-2'), { action: 'made up' }), `${name}: ${who} writes it`);
    }
  }
});
