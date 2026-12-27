// CREATE STUDENT ACCOUNT'S LOCK: THE SIGN-IN KEY IS CREATED, NEVER MERGED
// (docs/plans/switch-ledger/notes/create-student-account-lock.md).
//
// The function as written, against the stand-in database
// (helpers/serverCallableHarness.mjs). The emulator suite
// (tests/integration/callableBoundaries/createStudentAccountRace.test.mjs)
// races two real calls; this file holds what a race cannot show by itself:
// that no path through the function legitimately writes onto an existing
// sign-in key, and that a call which loses the race writes nothing and sends
// no Live Challenge invite.
import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeFirestore, runServerCallable, teacherRequest } from './helpers/serverCallableHarness.mjs';
import { functionsBackendSourceAsWritten, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const TAKEN = 'That student ID already exists in MathMaster. Refresh the account list before creating it again.';
const STUDENT = '104512';
const seed = (extra = {}) => new FakeFirestore({
  classes: { 'class-alg1': { name: 'Algebra 1', period: 'Period 3', teacherOfRecord: 'teacher@example.org', status: 'active' } },
  teacherDirectory: { 'teacher@example.org': { email: 'teacher@example.org', active: true } },
  grades: {},
  ...extra,
});
const create = (db) => runServerCallable('createStudentAccount', {
  db,
  request: teacherRequest(ROOT_ADMIN_EMAIL, { studentId: STUDENT, firstName: 'Ada', lastName: 'Student', classId: 'class-alg1' }, { rootAdmin: true }),
});
const refusalOf = async (promise) => {
  try {
    await promise;
    return null;
  } catch (error) {
    return { code: error.code, message: error.message };
  }
};
// The harness records each late invite the function asks for (serverCallableHarness.mjs).
const invitesSent = (db) => db.liveChallengeLateInvites || [];
// Collections a read touched but nothing was written to are left out.
const contents = (db) => Object.fromEntries(Object.entries(db.dump()).filter(([, docs]) => Object.keys(docs).length));

test('the only write to the sign-in key is a create, after the refusal of an existing key or roster record', () => {
  const body = executableSource(topLevelDeclaration(functionsBackendSourceAsWritten(), 'exports.createStudentAccount'));
  const refusal = body.indexOf('if (aliasSnapshot.exists || caseInsensitiveExisting) {');
  const write = body.indexOf('batch.create(aliasRef,');
  assert.ok(refusal > 0, 'the existing key or record is refused');
  assert.ok(write > refusal, 'the key is created after that refusal');
  assert.equal((body.match(/aliasRef/g) || []).length, 3, 'aliasRef: declared, stamped and created; nothing else writes it');
  assert.doesNotMatch(body, /\.(set|update)\(aliasRef|merge: true/, 'no merge anywhere in the function');
  assert.equal((body.match(/ALIAS_COLLECTION/g) || []).length, 2, 'the key is read once and its ref made once');
});

test('no path writes onto an existing sign-in key: an existing key, or a roster record without one, is refused and nothing is written', async () => {
  for (const [label, extra] of [
    ['a key with no roster record', { studentAliases: { [STUDENT]: { key: STUDENT, studentId: STUDENT } } }],
    ['a key pointing at another student', { studentAliases: { [STUDENT]: { key: STUDENT, studentId: 'someone-else' } } }],
    ['a roster record with no key', { grades: { [STUDENT]: { firstName: 'Old', lastName: 'Record' } } }],
  ]) {
    const db = seed(extra);
    const before = contents(db);
    assert.deepEqual(await refusalOf(create(db)), { code: 'already-exists', message: TAKEN }, label);
    assert.deepEqual(db.writes, [], `${label}: nothing written`);
    assert.deepEqual(contents(db), before, `${label}: nothing changed`);
    assert.deepEqual(invitesSent(db), [], `${label}: no invite`);
  }
});

test('a call that loses the race (the key is created after its checks) writes none of its three documents and sends no invite', async () => {
  const db = seed();
  // The other call's commit lands between this call's checks and its own commit.
  const batch = db.batch.bind(db);
  db.batch = () => {
    const inner = batch();
    const commit = inner.commit;
    inner.commit = async () => {
      db.docsOf('studentAliases').set(STUDENT, { key: STUDENT, studentId: STUDENT, by: 'the other call' });
      db.docsOf('grades').set(STUDENT, { firstName: 'Other', lastName: 'Call' });
      return commit();
    };
    return inner;
  };
  assert.deepEqual(await refusalOf(create(db)), { code: 'already-exists', message: TAKEN }, 'the checks\' own code and words');
  assert.deepEqual(db.writes, [], 'no roster record, no key, no audit line');
  assert.deepEqual(db.data('studentAliases', STUDENT), { key: STUDENT, studentId: STUDENT, by: 'the other call' }, 'the winner\'s key, untouched');
  assert.deepEqual(db.data('grades', STUDENT), { firstName: 'Other', lastName: 'Call' }, 'the winner\'s record, untouched');
  assert.deepEqual([...db.docsOf('adminAuditLog').keys()], [], 'no audit line');
  assert.deepEqual(invitesSent(db), [], 'no Live Challenge invite: the invite is never reached');
});

test('the control: a call that wins writes the three documents in one commit and goes on to the invite', async () => {
  const db = seed();
  assert.equal(await refusalOf(create(db)), null);
  const written = db.writes.map((write) => `${write.op} ${write.collection}${write.collection === 'adminAuditLog' ? '' : `/${write.id}`}`);
  assert.deepEqual(written, [`set grades/${STUDENT}`, `create studentAliases/${STUDENT}`, 'set adminAuditLog']);
  assert.equal(new Set(db.writes.map((write) => write.group)).size, 1, 'one commit');
  assert.deepEqual(invitesSent(db), [STUDENT], 'the winner is invited to the class\'s game, if one is on');
});
