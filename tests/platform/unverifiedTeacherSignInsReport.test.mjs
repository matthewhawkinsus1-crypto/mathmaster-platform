// TEACHER SIGN-INS WHOSE ADDRESS WAS NEVER VERIFIED: THE READ-ONLY REPORT
// (scripts/report-unverified-teacher-sign-ins.mjs, scripts/lib/unverifiedTeacherSignIns.mjs;
// docs/plans/2026-12-17-live-build-against-main-rules.md, step B).
//
// What is held here, on a made-up account list and database, never a real
// project:
//   - which accounts are found: an unverified address WITH a teacher role
//     (the claim, a staff record, or the platform administrator's address),
//     and nobody else;
//   - the second count: sign-ins carrying the claim `districtAdmin` or
//     `platformAdmin`, whatever its value;
//   - IT ONLY READS. The account list and the database handed to it are
//     traps: every member but `listUsers`, `doc` and `getAll` throws. A write
//     to a sign-in account or to the database is a failed test, by name;
//   - what leaves it: for a found account its address, provider names and
//     role source. Never a uid, a password hash, a token, or an account that
//     was not found;
//   - the command: the project typed twice, a new private directory outside
//     the repository, counts only on the screen.
import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ADMIN_CLAIMS, REPORT_FILE, ROLE_SOURCES, countLines, gatherUnverifiedTeacherSignIns, listText, providersOf, roleSourcesOf,
} from '../../scripts/lib/unverifiedTeacherSignIns.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TOOL = 'scripts/report-unverified-teacher-sign-ins.mjs';
const LIBRARY = 'scripts/lib/unverifiedTeacherSignIns.mjs';

const SECRET_HASH = 'HASH-THAT-MUST-NEVER-LEAVE';
const SECRET_SALT = 'SALT-THAT-MUST-NEVER-LEAVE';
const account = (uid, email, { verified, providers = ['password'], claims = undefined }) => ({
  uid,
  email,
  emailVerified: verified,
  passwordHash: SECRET_HASH,
  passwordSalt: SECRET_SALT,
  tokensValidAfterTime: 'Thu, 01 Jan 2026 00:00:00 GMT',
  providerData: providers.map((providerId) => ({ providerId, uid: `${providerId}-uid-of-${uid}`, email })),
  ...(claims === undefined ? {} : { customClaims: claims }),
});

/** The five kinds the lead named, and the edges beside them. */
const ACCOUNTS = [
  account('uid-verified-teacher', 'proven.teacher@school.example.org', { verified: true, claims: { role: 'teacher' } }),
  account('uid-unverified-teacher', 'Unverified.Teacher@school.example.org', { verified: false, claims: { role: 'teacher' } }),
  account('uid-unverified-nobody', 'unverified.nobody@example.org', { verified: false }),
  account('uid-google-teacher', 'google.teacher@school.example.org', { verified: true, providers: ['google.com'], claims: { role: 'teacher' } }),
  account('uid-district-admin', 'district.admin@school.example.org', { verified: true, providers: ['google.com'], claims: { role: 'teacher', districtAdmin: true } }),
  // Edges: a staff record with no claim yet; a student; an account with no address; a claim that is present but false.
  account('uid-unverified-staff-record', 'unverified.staff@school.example.org', { verified: false, providers: ['google.com', 'password'] }),
  account('uid-unverified-student', 'unverified.student@example.org', { verified: false, claims: { role: 'student', studentId: 'stu-1' } }),
  { uid: 'uid-pin-student', emailVerified: false, providerData: [], customClaims: { role: 'student', studentId: 'stu-2' } },
  // A staff record switched off gives no role, so its unverified account is not a finding.
  account('uid-unverified-former', 'unverified.former@school.example.org', { verified: false }),
  account('uid-platform-admin-false', 'someone@school.example.org', { verified: true, claims: { role: 'teacher', platformAdmin: false } }),
];
const STAFF_RECORDS = new Set([
  'teacherDirectory/proven.teacher@school.example.org',
  'teacherDirectory/unverified.teacher@school.example.org',
  'teacherDirectory/unverified.staff@school.example.org',
  'teacherDirectory/google.teacher@school.example.org',
]);

const INACTIVE_STAFF = new Set(['teacherDirectory/unverified.former@school.example.org']);
STAFF_RECORDS.add('teacherDirectory/unverified.former@school.example.org');

/** An object on which every member but the named ones throws, and is written down first. */
const trap = (name, allowed, touched) => new Proxy(allowed, {
  get(target, member) {
    if (typeof member === 'symbol' || member === 'then') return undefined;
    if (Object.hasOwn(target, member)) return target[member];
    touched.push(`${name}.${String(member)}`);
    throw new Error(`The report reached for ${name}.${String(member)}: it may only read the account list and staff records.`);
  },
  set(target, member) {
    touched.push(`${name}.${String(member)} =`);
    throw new Error(`The report assigned ${name}.${String(member)}.`);
  },
});

const world = (accounts = ACCOUNTS, { pageOf = 4 } = {}) => {
  const touched = [];
  const asked = { pages: [], records: [] };
  const auth = trap('auth', {
    listUsers: async (pageSize, token) => {
      asked.pages.push(pageSize);
      const start = token ? Number(token) : 0;
      const end = start + Math.min(pageSize, pageOf);
      return { users: accounts.slice(start, end), ...(end < accounts.length ? { pageToken: String(end) } : {}) };
    },
  }, touched);
  const db = trap('db', {
    doc: (where) => trap('reference', { path: where }, touched),
    getAll: async (...references) => references.map((reference) => {
      asked.records.push(reference.path);
      return trap('snapshot', { exists: STAFF_RECORDS.has(reference.path), data: () => (STAFF_RECORDS.has(reference.path) ? { active: !INACTIVE_STAFF.has(reference.path) } : undefined) }, touched);
    }),
  }, touched);
  return { auth, db, touched, asked };
};

test('found: an unverified address with a teacher role, and nobody else', async () => {
  const { auth, db } = world();
  const report = await gatherUnverifiedTeacherSignIns({ auth, db, pageSize: 3 });
  assert.equal(report.accounts, ACCOUNTS.length);
  assert.deepEqual(report.unverifiedTeachers, [
    { email: 'unverified.staff@school.example.org', providers: ['google.com', 'password'], roleSources: ['staffRecord'] },
    { email: 'unverified.teacher@school.example.org', providers: ['password'], roleSources: ['claim', 'staffRecord'] },
  ]);
  // The lead's five, each by name.
  const found = report.unverifiedTeachers.map((entry) => entry.email);
  assert.ok(!found.includes('proven.teacher@school.example.org'), 'a verified teacher is not listed');
  assert.ok(found.includes('unverified.teacher@school.example.org'), 'an unverified password teacher is listed');
  assert.ok(!found.includes('unverified.nobody@example.org'), 'an unverified account with no teacher role is not listed');
  assert.ok(!found.includes('google.teacher@school.example.org'), 'a Google-only teacher is not listed');
  assert.ok(!found.includes('unverified.student@example.org'), 'an unverified student is not listed');
  assert.ok(!found.includes('unverified.former@school.example.org'), 'a staff record that is switched off gives no role');
  // Unverified accounts with an address: the teacher, the nobody, the staff record, the student, the former teacher. The PIN student has no address.
  assert.equal(report.unverifiedAccounts, 5);
});

test('the second count: sign-ins carrying districtAdmin or platformAdmin, whatever the value', async () => {
  const { auth, db } = world();
  const report = await gatherUnverifiedTeacherSignIns({ auth, db });
  assert.deepEqual(ADMIN_CLAIMS, ['districtAdmin', 'platformAdmin']);
  assert.deepEqual(report.adminClaims, { districtAdmin: 1, platformAdmin: 1 });
  const none = world(ACCOUNTS.filter((entry) => !/admin/.test(entry.uid)));
  assert.deepEqual((await gatherUnverifiedTeacherSignIns(none)).adminClaims, { districtAdmin: 0, platformAdmin: 0 });
});

test('the platform administrator\'s own address, unverified, is found by its address alone', async () => {
  const { auth, db } = world([account('uid-root', ROOT_ADMIN_EMAIL.toUpperCase(), { verified: false })]);
  const report = await gatherUnverifiedTeacherSignIns({ auth, db });
  assert.deepEqual(report.unverifiedTeachers, [{ email: ROOT_ADMIN_EMAIL, providers: ['password'], roleSources: ['rootAdministrator'] }]);
});

test('it only reads: the account list page by page, and the staff record of an unverified account, nothing else', async () => {
  const { auth, db, touched, asked } = world();
  await gatherUnverifiedTeacherSignIns({ auth, db, pageSize: 3 });
  assert.deepEqual(touched, [], 'nothing but listUsers, doc and getAll was reached for');
  assert.ok(asked.pages.length >= 3 && asked.pages.every((size) => size === 3), 'every page was asked for, at the size given');
  // A staff record is read only for an account that is already unverified and has an address: never for the verified ones.
  assert.deepEqual([...asked.records].sort(), [
    'teacherDirectory/unverified.former@school.example.org',
    'teacherDirectory/unverified.nobody@example.org',
    'teacherDirectory/unverified.staff@school.example.org',
    'teacherDirectory/unverified.student@example.org',
    'teacherDirectory/unverified.teacher@school.example.org',
  ]);
});

test('the trap is real: a report that set a claim, or wrote a record, fails by name', async () => {
  const claims = world();
  await assert.rejects(async () => claims.auth.setCustomUserClaims('uid', {}), /auth\.setCustomUserClaims/);
  await assert.rejects(async () => claims.auth.updateUser('uid', { emailVerified: true }), /auth\.updateUser/);
  await assert.rejects(async () => claims.db.batch(), /db\.batch/);
  await assert.rejects(async () => claims.db.doc('teacherDirectory/x').set({}), /reference\.set/);
  await assert.rejects(async () => claims.db.collection('teacherDirectory'), /db\.collection/);
  assert.deepEqual(claims.touched, ['auth.setCustomUserClaims', 'auth.updateUser', 'db.batch', 'reference.set', 'db.collection']);
});

test('the code names no call on the accounts or the database but listUsers, doc and getAll', () => {
  const library = executableSource(fs.readFileSync(path.join(repoRoot, LIBRARY), 'utf8'));
  const calls = [...library.matchAll(/\b(auth|db)\.([A-Za-z]+)\b/g)].map((match) => `${match[1]}.${match[2]}`);
  assert.deepEqual([...new Set(calls)].sort(), ['auth.listUsers', 'db.doc', 'db.getAll']);
  const tool = executableSource(fs.readFileSync(path.join(repoRoot, TOOL), 'utf8'));
  assert.deepEqual([...tool.matchAll(/\b(auth|db)\.([A-Za-z]+)\b/g)].map((match) => match[0]), [], 'the command hands both to the library and calls nothing on them');
  for (const source of [library, tool]) {
    assert.doesNotMatch(source, /setCustomUserClaims|updateUser|deleteUsers?\b|createUser|importUsers|revokeRefreshTokens|generate[A-Za-z]*Link/);
    assert.doesNotMatch(source, /passwordHash|passwordSalt|tokensValidAfterTime|\.uid\b/);
  }
  assert.doesNotMatch(tool, /--execute/, 'there is no writing form of the command');
});

test('what leaves it: addresses, provider names and role sources of the found accounts only', async () => {
  const { auth, db } = world();
  const report = await gatherUnverifiedTeacherSignIns({ auth, db });
  const everything = `${JSON.stringify(report)}\n${countLines(report).join('\n')}\n${listText(report, { project: 'demo-x', checkedAt: '2026-12-17T00:00:00.000Z' })}`;
  for (const secret of [SECRET_HASH, SECRET_SALT, 'uid-', 'tokensValidAfterTime', 'Thu, 01 Jan 2026']) assert.ok(!everything.includes(secret), `${secret} left the report`);
  for (const notFound of ['unverified.former@', 'proven.teacher@', 'google.teacher@', 'unverified.nobody@', 'unverified.student@', 'district.admin@', 'someone@']) {
    assert.ok(!everything.includes(notFound), `${notFound} is not a finding and must not be kept`);
  }
  // The screen: counts, no address at all.
  const screen = countLines(report).join('\n');
  assert.doesNotMatch(screen, /@/);
  assert.match(screen, /Teacher sign-ins whose address is NOT verified: 2\./);
  assert.match(screen, /with a password sign-in: 2;/);
  assert.match(screen, /carrying the teacher role on the sign-in itself \(the ones the rules will refuse\): 1\./);
  assert.match(screen, /"districtAdmin": 1 \(expected 0\)/);
  assert.match(screen, /"platformAdmin": 1 \(expected 0\)/);
  // The private list: one line for each found account, and what each line holds.
  const list = listText(report, { project: 'demo-x', checkedAt: '2026-12-17T00:00:00.000Z' });
  assert.match(list, /^unverified\.teacher@school\.example\.org \| sign-in: password \| teacher because: the sign-in carries the teacher role; a staff record names this address$/m);
  assert.match(list, /^unverified\.staff@school\.example\.org \| sign-in: google\.com, password \| teacher because: a staff record names this address$/m);
  assert.equal(list.split('\n').filter((line) => line.includes(' | sign-in: ')).length, 2);
});

test('nothing found says so, in both places', async () => {
  const { auth, db } = world(ACCOUNTS.filter((entry) => entry.emailVerified !== false));
  const report = await gatherUnverifiedTeacherSignIns({ auth, db });
  assert.deepEqual(report.unverifiedTeachers, []);
  assert.match(countLines(report).join('\n'), /NOT verified: 0\./);
  assert.match(listText(report, { project: 'demo-x', checkedAt: 'now' }), /^None found\.$/m);
});

test('the small readers', () => {
  assert.deepEqual(providersOf({ providerData: [{ providerId: 'password' }, { providerId: 'google.com' }, { providerId: 'password' }, {}] }), ['google.com', 'password']);
  assert.deepEqual(providersOf({}), []);
  assert.deepEqual(roleSourcesOf({ email: 'a@example.org', customClaims: { role: 'student' } }, false), []);
  assert.deepEqual(roleSourcesOf({ email: 'a@example.org', customClaims: { role: 'teacher' } }, true), ['claim', 'staffRecord']);
  assert.deepEqual(Object.keys(ROLE_SOURCES), ['claim', 'staffRecord', 'rootAdministrator']);
});

/* --- the command itself: it refuses before it opens anything ---------------- */

const run = (args, env = {}) => spawnSync(process.execPath, [TOOL, ...args], {
  cwd: repoRoot, encoding: 'utf8',
  env: { PATH: process.env.PATH, HOME: process.env.HOME, ...env },
});

test('the command: the project typed twice, or nothing is read', () => {
  const none = run([]);
  assert.equal(none.status, 2);
  assert.match(none.stderr, /--project <project-id> is needed/);
  assert.match(none.stderr, /Nothing was read or written/);
  const once = run(['--project', 'demo-unverified']);
  assert.equal(once.status, 2);
  assert.match(once.stderr, /--confirm-project <project-id> is needed: the same project typed a second time/);
  const other = run(['--project', 'demo-unverified', '--confirm-project', 'demo-other']);
  assert.equal(other.status, 2);
  const unknown = run(['--project', 'demo-unverified', '--confirm-project', 'demo-unverified', '--execute']);
  assert.equal(unknown.status, 2, 'there is no --execute');
  const size = run(['--project', 'demo-unverified', '--confirm-project', 'demo-unverified', '--page-size', '5000']);
  assert.equal(size.status, 2);
  assert.match(size.stderr, /--page-size must be a whole number from 1 to 1000/);
});

test('the command: the list goes only to a new directory outside the repository', () => {
  const inside = run(['--project', 'demo-unverified', '--confirm-project', 'demo-unverified', '--out', path.join(repoRoot, 'unverified-out')]);
  assert.equal(inside.status, 2);
  assert.ok(!fs.existsSync(path.join(repoRoot, 'unverified-out')));
  const existing = fs.mkdtempSync(path.join(os.tmpdir(), 'unverified-teacher-test-'));
  try {
    const again = run(['--project', 'demo-unverified', '--confirm-project', 'demo-unverified', '--out', existing]);
    assert.equal(again.status, 2);
    assert.match(again.stderr, /already exists\. Give a new directory/);
    assert.deepEqual(fs.readdirSync(existing), []);
  } finally {
    fs.rmSync(existing, { recursive: true, force: true });
  }
});

test('the command: --help reads nothing, and a demo project with no emulator is refused before anything is opened', () => {
  const help = run(['--help']);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /It only reads\./);
  const refused = run(['--project', 'demo-unverified', '--confirm-project', 'demo-unverified']);
  assert.notEqual(refused.status, 0);
  assert.match(`${refused.stdout}${refused.stderr}`, /nothing was opened/i);
  assert.equal(REPORT_FILE, 'unverified-teacher-sign-ins.txt');
});

/* --- why an account this finds cannot use the teacher screens today ---------- */

test('the browser re-asks a teacher\'s role at every start, and on "link an account" goes to linking before it reads any claim', () => {
  // The server answers an unverified address "no role, link an account" even when the sign-in still carries an
  // old teacher claim (tests/integration/callableBoundaries/unverifiedTeacherSignIn.test.mjs). What that means
  // for the person depends on this: the app asks again for a sign-in that says teacher, and leaves on that answer.
  const source = executableSource(fs.readFileSync(path.join(repoRoot, 'src/auth/AuthProvider.jsx'), 'utf8'));
  const asked = region(source, "if (!claims.role || claims.role === 'teacher') {", 'if (!claims.role) {', 'the role resolution');
  assert.match(asked, /resolution = await resolveSignedInRole\(\);\s*if \(hasLeft\(\)\) return;\s*if \(resolution\.needsLink\) \{[\s\S]*?status: 'linking',[\s\S]*?session: null,[\s\S]*?\}\);\s*return;\s*\}/);
});
