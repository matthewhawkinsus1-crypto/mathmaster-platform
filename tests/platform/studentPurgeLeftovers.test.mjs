// WHICH SIGN-IN ACCOUNTS A STUDENT PURGE REPORTS AS LEFT (scripts/lib/studentPurgeLeftovers.mjs). It deletes
// nothing; what must not happen is a teacher's or another district's account being counted as a student's, since the
// count is what somebody may later delete by. Made-up world.
import test from 'node:test';
import assert from 'node:assert/strict';

import { findLeftoverAccounts, leftoverAccountsLine } from '../../scripts/lib/studentPurgeLeftovers.mjs';

const DISTRICT = 'north-test';
const RULES = { DIRECTORY_COLLECTION: 'studentDirectory', ALIAS_COLLECTION: 'studentAliases', TEACHER_COLLECTION: 'teacherDirectory', bootstrapTeacherEmails: () => ['first.teacher@north.example.test'], isRootAdminEmail: (email) => email === 'root@vendor.example.test' };
const account = (uid, email = undefined, customClaims = undefined, providerData = []) => ({ uid, email, customClaims, providerData });
const run = async ({ grades = {}, directory = {}, aliases = {}, teachers = {}, accounts = [], planned = ['stu-1'], recorded = [], pageSize = 2 }) => {
  const collections = { grades, studentDirectory: directory, studentAliases: aliases, teacherDirectory: teachers };
  const db = { collection: (name) => ({ get: async () => ({ docs: Object.entries(collections[name] ?? {}).map(([id, data]) => ({ id, data: () => data })) }) }) };
  // Paged, as the sign-in service pages: every page must be read.
  const auth = {
    listUsers: async (limit, token) => {
      const from = Number(token ?? 0);
      return { users: accounts.slice(from, from + pageSize), pageToken: from + pageSize < accounts.length ? String(from + pageSize) : undefined };
    },
  };
  return findLeftoverAccounts({ db, auth, district: DISTRICT, plannedIds: planned, recorded, accountRules: RULES });
};
const ROW = { classId: 'c1', district: DISTRICT };
const uids = (list) => list.map((entry) => entry.uid);

test('the accounts the rule deletes are not reported: the ID-and-PIN one, a directory record\'s, a linkedEmail\'s', async () => {
  const found = await run({
    grades: { 'stu-1': { ...ROW, linkedEmail: 'kid@north.example.test' } },
    directory: { 'kid.two@north.example.test': { studentId: 'stu-1', uid: 'g-linked' } },
    accounts: [account('student:STU-1'), account('g-old', 'kid@north.example.test'), account('g-linked', 'kid.two@north.example.test')],
  });
  assert.deepEqual(found, { tied: [], unowned: [] });
});

test('tied to a planned student: a combined record (and a chain of them), a label, the row\'s Google address', async () => {
  const found = await run({
    grades: {
      'stu-1': { ...ROW, googleEmail: 'Never.Linked@north.example.test' },
      'old-1': { district: DISTRICT, mergedInto: 'stu-1' },
      'older-1': { district: DISTRICT, mergedInto: 'old-1', linkedEmail: 'older@north.example.test' },
    },
    directory: { 'retired@north.example.test': { studentId: 'old-1', uid: 'g-retired' } },
    accounts: [
      account('g-never', 'never.linked@north.example.test'),
      account('g-labelled', 'x@north.example.test', { role: 'student', studentId: 'stu-1' }),
      account('student:OLD-1'),
      account('g-retired', 'retired@north.example.test'),
      account('g-older', 'older@north.example.test'),
    ],
  });
  assert.deepEqual(found.tied.map((entry) => [entry.uid, entry.kind, entry.studentId]), [
    ['g-labelled', 'label', 'stu-1'], ['g-never', 'rosterAddress', 'stu-1'], ['g-older', 'combinedRecord', 'stu-1'],
    ['g-retired', 'combinedRecord', 'stu-1'], ['student:OLD-1', 'combinedRecord', 'stu-1'],
  ]);
  assert.deepEqual(found.unowned, []);
});

test('with no owner on record: never linked with no Google address, unlinked, an ID-and-PIN account whose row is gone', async () => {
  const found = await run({
    grades: { 'stu-1': ROW },
    accounts: [account('g-unlinked', 'u@north.example.test', {}), account('student:GONE-9', undefined, { role: 'student', studentId: 'gone-9' }), account('g-signed-in-once', 'o@else.example.test')],
  });
  assert.deepEqual(uids(found.unowned), ['g-signed-in-once', 'g-unlinked', 'student:GONE-9']);
  assert.deepEqual(found.tied, []);
});

test('a teacher\'s, an administrator\'s, another district\'s and another student\'s account are never counted, even when a planned row carries the address', async () => {
  const shared = 'shared@north.example.test';
  const found = await run({
    grades: {
      'stu-1': { ...ROW, googleEmail: shared },
      'stu-2': { ...ROW, classId: 'c2', linkedEmail: 'classmate@north.example.test' },
      'far-1': { district: 'south-test', googleEmail: 'far@south.example.test' },
      'far-old': { district: 'south-test', mergedInto: 'stu-1' },
    },
    directory: { 'far.linked@south.example.test': { studentId: 'far-1', uid: 'g-far-linked' } },
    teachers: { 'teacher@north.example.test': { uid: 'g-teacher-renamed' }, 'other.teacher@south.example.test': {} },
    accounts: [
      account('g-teacher', 'teacher@north.example.test'),
      account('g-teacher-2', 'other.teacher@south.example.test', { role: 'student', studentId: 'stu-1' }),
      account('g-teacher-renamed', 'new.name@north.example.test'),
      account('g-teacher-by-provider', undefined, {}, [{ email: 'Teacher@north.example.test' }]),
      account('g-labelled-teacher', 'lt@north.example.test', { role: 'teacher' }),
      account('g-district-admin', 'da@north.example.test', { districtAdmin: true }),
      account('g-root', 'root@vendor.example.test'),
      account('g-south', 'nobody@south.example.test', { district: 'south-test', role: 'student', studentId: 'stu-1' }),
      account('g-far', 'far@south.example.test'),
      account('g-far-linked', 'far.linked@south.example.test'),
      account('student:FAR-OLD'),
      account('g-classmate', 'classmate@north.example.test'),
      account('student:STU-2'),
    ],
  });
  assert.deepEqual(found.tied, []);
  // The one thing left to say of far-old's account is that nothing of this district's names it: it is another
  // district's record, and its account is not counted at all.
  assert.deepEqual(uids(found.unowned), []);
});

test('an account the plan tied to a student stays tied after the purge has removed the row, and is gone once deleted', async () => {
  const recorded = [{ uid: 'g-never', kind: 'rosterAddress', studentId: 'stu-1' }];
  const after = await run({ accounts: [account('g-never', 'never@north.example.test')], recorded });
  assert.deepEqual(after, { tied: recorded, unowned: [] });
  assert.deepEqual(await run({ accounts: [], recorded }), { tied: [], unowned: [] });
  // Since taken up by a teacher: no longer counted, whatever the plan said.
  const taken = await run({ accounts: [account('g-never', 'never@north.example.test')], teachers: { 'never@north.example.test': {} }, recorded });
  assert.deepEqual(taken, { tied: [], unowned: [] });
});

test('a planned student\'s own ID-and-PIN account is reached only while the rule would still find the student', async () => {
  const accounts = [account('student:STU-1')];
  for (const world of [{ grades: { 'stu-1': ROW } }, { directory: { 'k@north.example.test': { studentId: 'stu-1' } } }, { aliases: { OLDKEY: { studentId: 'stu-1' } } }]) {
    assert.deepEqual(await run({ ...world, accounts }), { tied: [], unowned: [] }, JSON.stringify(world));
  }
  assert.deepEqual(await run({ accounts }), { tied: [{ uid: 'student:STU-1', kind: 'ownSignIn', studentId: 'stu-1' }], unowned: [] });
});

test('a directory record naming a student with no roster row, or no student, owns nothing: the account is reported', async () => {
  const found = await run({
    grades: { 'stu-1': ROW },
    directory: { 'gone@north.example.test': { studentId: 'gone-9', uid: 'g-gone' }, 'blank@north.example.test': { uid: 'g-blank' } },
    accounts: [account('g-gone', 'gone@north.example.test'), account('g-blank', 'blank@north.example.test')],
  });
  assert.deepEqual(found, { tied: [], unowned: [{ uid: 'g-blank', kind: 'recordOfNoStudent' }, { uid: 'g-gone', kind: 'recordOfNoStudent' }] });
});

test('the rule finds an account by its own address only, and not by a linkedEmail another record claims: both are counted', async () => {
  const provider = await run({
    grades: { 'stu-1': { ...ROW, linkedEmail: 'kid@north.example.test' } },
    accounts: [account('g-provider', 'other@north.example.test', {}, [{ email: 'kid@north.example.test' }])],
  });
  assert.deepEqual(uids(provider.tied), ['g-provider']);
  const claimedElsewhere = await run({
    grades: { 'stu-1': { ...ROW, linkedEmail: 'kid@north.example.test' } },
    directory: { 'kid@north.example.test': { studentId: 'gone-9' } },
    accounts: [account('g-kid', 'kid@north.example.test')],
  });
  assert.deepEqual(uids(claimedElsewhere.tied), ['g-kid']);
});

test('a teacher the environment names to start with is never counted', async () => {
  const found = await run({ grades: { 'stu-1': ROW }, accounts: [account('g-first', 'first.teacher@north.example.test')] });
  assert.deepEqual(found, { tied: [], unowned: [] });
});

test('an account labelled with another rostered student\'s id is that student\'s, not a leftover', async () => {
  const found = await run({ grades: { 'stu-1': ROW, 'stu-2': { ...ROW, classId: 'c2' } }, accounts: [account('g-two', 'two@north.example.test', { role: 'student', studentId: 'stu-2' })] });
  assert.deepEqual(found, { tied: [], unowned: [] });
});

test('the screen line gives counts and names no account', () => {
  const line = leftoverAccountsLine({ tied: [{ uid: 'g-1', kind: 'label', studentId: 'stu-1' }], unowned: [{ uid: 'g-2' }] });
  assert.match(line, /1 tied to a planned student \(0 of a combined record, 1 labelled with their id, 0 with their Google address\); 1 with no owner on record/);
  assert.doesNotMatch(line, /g-1|g-2|stu-1/);
});

test('the screen line counts a planned student\'s own account only when there is one', () => {
  assert.match(leftoverAccountsLine({ tied: [{ uid: 'student:STU-1', kind: 'ownSignIn', studentId: 'stu-1' }], unowned: [] }), /0 with their Google address, 1 their own ID-and-PIN account\);/);
});
