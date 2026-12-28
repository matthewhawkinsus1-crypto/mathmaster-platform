// GIVING EXISTING SIGN-IN ACCOUNTS THEIR DISTRICT (scripts/lib/districtClaimsBackfill.mjs,
// scripts/backfill-district-claims.mjs; the claims design, step b; the lead's
// decisions C1-C6). On the fake account list and database only: never run
// against a real project.

import test from 'node:test';
import assert from 'node:assert/strict';
import { stepsAllowed } from './helpers/stepsAllowed.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD, DISTRICT_TENANCY, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import {
  CLAIMS_COUNTERS, CLAIMS_JOURNAL_FILE, CLAIMS_REPORT_FILE, CLAIMS_REPORT_TEXT_FILE, DistrictClaimsRefused, EMULATOR_CLAIMS_VARIABLE,
  accountClaimVerdict, backfillClaims, claimSwitchForRun, countClaims, isExactMerge, recordPathFor,
} from '../../scripts/lib/districtClaimsBackfill.mjs';
import { FakeAuth, FakeDistrictDatabase } from './helpers/fakeDistrictDatabase.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CURRENT = resolveDistrictProfile().id;
const PROJECT = 'demo-claims-test';

const temporary = [];
const newDirectory = (name = 'out') => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'district-claims-test-'));
  temporary.push(directory);
  return path.join(directory, name);
};
test.after(() => temporary.forEach((directory) => fs.rmSync(directory, { recursive: true, force: true })));

const school = (record = { id: CURRENT, status: 'active' }) => new FakeDistrictDatabase({
  ...(record ? { [`districts/${CURRENT}`]: record } : {}),
  'teacherDirectory/teacher.one@school.example.org': { email: 'teacher.one@school.example.org', uid: 'g-teacher-1' },
  'grades/stu-1': { name: 'Ada' },
  'grades/stu-2': { name: 'Ben' },
  'grades/stu-3': { name: 'Cy', [DISTRICT_FIELD]: 'no-such-district' },
});
/** Every kind of account. Uids sort in this order. */
const accounts = () => new FakeAuth([
  { uid: 'a-teacher', email: 'Teacher.One@school.example.org', customClaims: { role: 'teacher', assignmentRepairer: false, someFutureClaim: { nested: [1, 2] } } },
  { uid: 'b-student', customClaims: { role: 'student', studentId: 'stu-1' } },
  { uid: 'c-cleared', email: 'unlinked@example.org', customClaims: {} },
  { uid: 'd-none', email: 'nobody@example.org' },
  { uid: 'e-no-role', customClaims: { admin: false } },
  { uid: 'f-already', customClaims: { role: 'student', studentId: 'stu-2', [DISTRICT_FIELD]: CURRENT } },
  { uid: 'g-no-teacher-record', email: 'gone@school.example.org', customClaims: { role: 'teacher' } },
  { uid: 'h-no-student-record', customClaims: { role: 'student', studentId: 'stu-404' } },
  { uid: 'i-unknown-district', customClaims: { role: 'student', studentId: 'stu-3' } },
]);
const CLAIMED = ['a-teacher', 'b-student'];

const run = (auth, db, options = {}) => backfillClaims({
  auth, db, district: CURRENT, project: PROJECT, operator: 'Pat Operator', outDir: newDirectory(), confirmWrites: true, claimSwitchOn: true,
  sleep: async () => {}, ...options,
});
/**
 * With the switch stood in as on, as a real run would have it. claimRequired (on as shipped since release R5) is
 * stood in as off: the records of this school name no district, as before the records' backfill, and the tool is
 * run to label accounts before R5. What the tool does from a checkout of R5 is the last test.
 */
const withSwitchOn = async (work) => {
  const restore = standInDistrictTenancyForTest({ issueDistrictClaim: true, claimRequired: false });
  try {
    return await work();
  } finally {
    restore();
  }
};
const refused = async (auth, db, options, expected) => {
  const before = auth.dump();
  const writesBefore = auth.writes().length;
  const outDir = options.outDir ?? newDirectory();
  const entriesBefore = fs.existsSync(outDir) ? fs.readdirSync(outDir).sort() : null;
  await assert.rejects(withSwitchOn(() => run(auth, db, { ...options, outDir })), (error) => {
    assert.ok(error instanceof DistrictClaimsRefused, `${error.name}: ${error.message}`);
    assert.match(error.reasons.join('\n'), expected);
    return true;
  });
  assert.equal(auth.writes().length, writesBefore, 'no account was written');
  assert.deepEqual(auth.dump(), before);
  assert.deepEqual(fs.existsSync(outDir) ? fs.readdirSync(outDir).sort() : null, entriesBefore, 'no journal and no report');
};

test('C1: the dry run reads the accounts and their records and writes nothing; it prints counts', async () => {
  const auth = accounts();
  const db = school();
  // (claimRequired, on as shipped since release R5, is stood in as off here and below: these records name no
  // district yet. From a checkout of R5 the count is different; the last test.)
  const counts = await withSwitchOn(() => countClaims({ auth, db, district: CURRENT }));
  assert.deepEqual(counts, { accounts: 9, wouldClaim: 2, alreadyThisDistrict: 1, anotherDistrict: 0, noRole: 3, noRecord: 2, noRecordDisabled: 0, recordNamesNone: 2, couldNotBeClaimed: 1 });
  // Of those with no record, the disabled ones apart (nobody can sign in with one); a disabled account with a record is not among them.
  const all = accounts();
  const list = all.listUsers.bind(all);
  all.listUsers = async (...args) => { const page = await list(...args); return { ...page, users: page.users.map((user) => (['h-no-student-record', 'b-student'].includes(user.uid) ? { ...user, disabled: true } : user)) }; };
  const apart = await withSwitchOn(() => countClaims({ auth: all, db: school(), district: CURRENT }));
  assert.deepEqual([apart.noRecord, apart.noRecordDisabled], [2, 1]);
  assert.deepEqual(auth.writes(), []);
  assert.deepEqual([...new Set(db.calls.map((call) => call.op))], ['getAll'], 'the database is only read');
  // The dry run counts the same with the switch off: it is not a write. Since release R2 the switch is on as
  // shipped, so off is stood in here.
  assert.equal(DISTRICT_TENANCY.issueDistrictClaim, true, 'on as shipped (release R2)');
  const restore = standInDistrictTenancyForTest({ issueDistrictClaim: false, claimRequired: false });
  try {
    assert.deepEqual(await countClaims({ auth: accounts(), db: school(), district: CURRENT }), counts, 'the switch off: the same counts');
  } finally {
    restore();
  }
});

test('C1, C2: it refuses, before anything is written, unless every confirmation was typed and the switch is on', async () => {
  await refused(accounts(), school(), { confirmWrites: false }, /--i-understand-this-writes/);
  await refused(accounts(), school(), { project: '' }, /project id is needed/);
  await refused(accounts(), school(), { district: '' }, /district is needed/);
  await refused(accounts(), school(), { operator: '' }, /name of the person running it/);
  await refused(accounts(), school(), { outDir: '' }, /directory for the journal and the report/);
  await refused(accounts(), school(), { claimSwitchOn: false }, /switched off \(DISTRICT_TENANCY\.issueDistrictClaim\)/);
  await refused(accounts(), school(), { pageSize: 0 }, /page size/);
  // A run missing a typed confirmation does not even read the database.
  const db = school();
  db.calls = [];
  await refused(accounts(), db, { confirmWrites: false }, /--i-understand-this-writes/);
  assert.deepEqual(db.calls, []);
});

test('C2: it refuses unless the district\'s one record exists and says active', async () => {
  await refused(accounts(), school(null), {}, /There is no record for the district/);
  await refused(accounts(), school({ id: CURRENT, status: 'ended' }), {}, /status "ended"/);
  const two = school();
  two.put('districts/north-district', { id: 'north-district', status: 'active' });
  await refused(accounts(), two, {}, /Other districts have records \(north-district\)/);
});

test('C2: the stand-in is for the emulators alone; as shipped (release R2, the switch on) the real script gets past the switch, and a demo- project with no emulator is refused before anything is opened', () => {
  assert.deepEqual(claimSwitchForRun({ shipped: false, env: {}, project: 'mathmaster-aleks' }), { on: false, standIn: false, problem: null });
  assert.deepEqual(claimSwitchForRun({ shipped: true, env: {}, project: 'mathmaster-aleks' }), { on: true, standIn: false, problem: null });
  const emulators = { [EMULATOR_CLAIMS_VARIABLE]: 'on', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' };
  assert.deepEqual(claimSwitchForRun({ shipped: false, env: emulators, project: 'demo-claims' }), { on: true, standIn: true, problem: null });
  for (const [env, project] of [
    [{ ...emulators, FIREBASE_AUTH_EMULATOR_HOST: '' }, 'demo-claims'],
    [{ ...emulators, FIRESTORE_EMULATOR_HOST: '' }, 'demo-claims'],
    [emulators, 'mathmaster-aleks'],
    [{ ...emulators, [EMULATOR_CLAIMS_VARIABLE]: 'yes' }, 'demo-claims'],
  ]) {
    const answer = claimSwitchForRun({ shipped: false, env, project });
    assert.equal(answer.on, false);
    assert.match(answer.problem, new RegExp(EMULATOR_CLAIMS_VARIABLE));
  }
  const env = { ...process.env, GOOGLE_APPLICATION_CREDENTIALS: '/nonexistent' };
  ['FIREBASE_AUTH_EMULATOR_HOST', 'FIRESTORE_EMULATOR_HOST', EMULATOR_CLAIMS_VARIABLE].forEach((name) => delete env[name]);
  const out = newDirectory();
  const full = ['--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--district', CURRENT, '--operator', 'Pat', '--out', out, '--i-understand-this-writes'];
  const command = (args, extra = {}) => spawnSync(process.execPath, ['scripts/backfill-district-claims.mjs', ...args], { cwd: repoRoot, encoding: 'utf8', env: { ...env, ...extra } });
  // Before release R2 the switch was off as shipped, and this run was refused by it (status 1, "REFUSED. Nothing was
  // read or written.", naming issueDistrictClaim). The script reads the shipped switch itself, so that refusal is
  // held above by claimSwitchForRun({ shipped: false }). With the switch on it goes on to open the project: a demo-
  // project with no emulator variable set is refused there, before anything is opened. This test never names a
  // project that is not demo-, and sets no emulator variable, so it can reach nothing.
  assert.equal(DISTRICT_TENANCY.issueDistrictClaim, true, 'on as shipped (release R2)');
  const result = command(full);
  assert.equal(result.status, 2, result.stderr);
  assert.match(result.stderr, /Project demo-claims-test is a demo- project, which exists only in the emulators, and no emulator variable is set .*Refused: nothing was opened\./);
  assert.doesNotMatch(result.stderr, /issueDistrictClaim/, 'not refused by the switch');
  assert.equal(result.stdout, '', 'no count, no report');
  assert.equal(fs.existsSync(out), false);
  const standIn = command(full, { [EMULATOR_CLAIMS_VARIABLE]: 'on' });
  assert.equal(standIn.status, 2);
  assert.match(standIn.stderr, /works only against the Auth and Firestore emulators/);
  for (const [args, expected] of [
    [[], /--project <project-id> is needed/],
    [full.filter((arg) => arg !== '--i-understand-this-writes'), /--execute needs --i-understand-this-writes/],
    [['--project', PROJECT, '--resume'], /mean nothing without --execute/],
    [['--project', PROJECT, '--exeucte'], /Unknown argument/],
    [full.filter((arg, index) => arg !== '--confirm-project' && full[index - 1] !== '--confirm-project'), /--execute needs --confirm-project <project-id>, the same project typed a second time/],
  ]) {
    const refusedRun = command(args);
    assert.equal(refusedRun.status, 2, args.join(' '));
    assert.match(refusedRun.stderr, expected);
  }
});

test('C3: each kind of account; only those with a role, no district and a record are given one, from their record', async () => {
  const auth = accounts();
  const db = school();
  const before = auth.dump();
  const report = await withSwitchOn(() => run(auth, db));
  assert.deepEqual(report.counters, { seen: 9, claimed: 2, alreadyThisDistrict: 1, noRole: 3, noRecord: 2, couldNotBeClaimed: 1 });
  assert.equal(report.outcome, 'not-complete');
  const after = auth.dump();
  Object.keys(before).forEach((uid) => {
    const expected = CLAIMED.includes(uid) ? { ...before[uid], customClaims: { ...before[uid].customClaims, [DISTRICT_FIELD]: CURRENT } } : before[uid];
    assert.deepEqual(after[uid], expected, uid);
  });
  assert.deepEqual(auth.calls.filter((call) => call.op === 'setCustomUserClaims').map((call) => call.uid), CLAIMED);
  assert.deepEqual(report.left.map((entry) => [entry.uid, entry.counter]), [
    ['g-no-teacher-record', 'noRecord'], ['h-no-student-record', 'noRecord'], ['i-unknown-district', 'couldNotBeClaimed'],
  ]);
  // Where each record is read from: a teacher's by email (any case), a student's by the studentId claim.
  assert.equal(recordPathFor({ email: ' Teacher.One@school.example.org ', customClaims: { role: 'teacher' } }), 'teacherDirectory/teacher.one@school.example.org');
  assert.equal(recordPathFor({ customClaims: { role: 'student', studentId: 'stu-1' } }), 'grades/stu-1');
  assert.equal(recordPathFor({ customClaims: { role: 'student', studentId: 'a/b' } }), null);
  assert.equal(recordPathFor({ customClaims: { role: 'parent' } }), null);
  assert.equal(accountClaimVerdict({ customClaims: { role: 'teacher' } }, null, CURRENT).verdict, 'noRecord');
});

test('C3: an account that already names another district stops the run with its uid; nothing after it is written', async () => {
  const auth = accounts();
  auth.users.set('c-cleared', { uid: 'c-cleared', customClaims: { role: 'student', studentId: 'stu-2', [DISTRICT_FIELD]: 'north-district' } });
  const outDir = newDirectory();
  const report = await withSwitchOn(() => run(auth, school(), { outDir, pageSize: 1000 }));
  assert.deepEqual([report.outcome, report.stoppedAt], ['stopped', 'c-cleared']);
  assert.match(report.stoppedBecause, /north-district/);
  assert.deepEqual(auth.calls.filter((call) => call.op === 'setCustomUserClaims').map((call) => call.uid), CLAIMED, 'only those before it');
  assert.match(fs.readFileSync(path.join(outDir, CLAIMS_REPORT_TEXT_FILE), 'utf8'), /STOPPED\*\* at the account `c-cleared`/);
});

test('C4: merging only: every claim kept exactly, a claim it has never heard of included; only `district` added', async () => {
  const auth = accounts();
  await withSwitchOn(() => run(auth, school()));
  assert.deepEqual(auth.users.get('a-teacher').customClaims, { role: 'teacher', assignmentRepairer: false, someFutureClaim: { nested: [1, 2] }, [DISTRICT_FIELD]: CURRENT });
  // An account whose claims were cleared stays cleared.
  assert.deepEqual(auth.users.get('c-cleared').customClaims, {});
  assert.equal(auth.users.get('d-none').customClaims, undefined);
});

test('C3: each account is worked out again just before it is written', async () => {
  const auth = accounts();
  auth.onGetUser = (uid, fake) => {
    if (uid === 'b-student') fake.users.set(uid, { uid, customClaims: {} });
  };
  const report = await withSwitchOn(() => run(auth, school()));
  assert.deepEqual(auth.users.get('b-student').customClaims, {}, 'its claims were cleared after it was listed: it is left');
  assert.equal(report.counters.claimed, 1);
  assert.equal(report.counters.noRole, 4);
});

test('C4: a write the sign-in service refuses is left with its uid and reason; the rest go on', async () => {
  const auth = accounts();
  auth.rejectClaims = { 'b-student': 'Claims too large.' };
  const report = await withSwitchOn(() => run(auth, school()));
  assert.ok(report.left.some((entry) => entry.uid === 'b-student' && entry.counter === 'couldNotBeClaimed' && entry.reason === 'Claims too large.'));
  assert.equal(auth.users.get('a-teacher').customClaims[DISTRICT_FIELD], CURRENT);
});

test('C5: page by page with a pause, a journal after each page, --resume from it; a report naming only uids, never an email', async () => {
  const auth = accounts();
  const outDir = newDirectory();
  const pauses = [];
  const tokens = [];
  await assert.rejects(withSwitchOn(() => run(auth, school(), {
    outDir, pageSize: 2, pauseMs: 300,
    sleep: async (ms) => {
      pauses.push(ms);
      tokens.push(JSON.parse(fs.readFileSync(path.join(outDir, CLAIMS_JOURNAL_FILE), 'utf8')).pageToken);
      if (pauses.length === 2) throw new Error('The connection was lost.');
    },
  })), /connection was lost/);
  assert.deepEqual(pauses, [300, 300]);
  assert.deepEqual(tokens, ['2', '4'], 'the journal holds where the next page starts');
  await refused(auth, school(), { outDir }, /journal of a run that did not finish/);
  auth.calls = [];
  const report = await withSwitchOn(() => run(auth, school(), { outDir, pageSize: 2, resume: true }));
  assert.equal(report.resumed, true);
  assert.deepEqual(auth.calls.filter((call) => call.op === 'listUsers').map((call) => call.pageToken), ['4', '6', '8'], 'continues from the journal');
  assert.deepEqual(report.counters, { seen: 9, claimed: 2, alreadyThisDistrict: 1, noRole: 3, noRecord: 2, couldNotBeClaimed: 1 });
  assert.deepEqual(Object.keys(report.counters).sort(), [...CLAIMS_COUNTERS].sort());
  for (const file of [CLAIMS_JOURNAL_FILE, CLAIMS_REPORT_FILE, CLAIMS_REPORT_TEXT_FILE]) {
    assert.doesNotMatch(fs.readFileSync(path.join(outDir, file), 'utf8'), /@/, `${file} names no email`);
  }
  assert.match(fs.readFileSync(path.join(outDir, CLAIMS_REPORT_TEXT_FILE), 'utf8'), /`g-no-teacher-record` \(noRecord\)/);
  await refused(auth, school(), { outDir, resume: true }, /already holds a report/);
});

test('C3: an account whose record belongs to a district other than the run\'s stops the run', (t) => {
  // A record with no district belongs to the current district; a run for another district must not claim it.
  // (With claimRequired off: R5's undo. As shipped since R5 such a record belongs to no district; the last test.)
  t.after(standInDistrictTenancyForTest({ claimRequired: false }));
  const verdict = accountClaimVerdict({ uid: 'x', customClaims: { role: 'student', studentId: 'stu-1' } }, { name: 'Ada' }, 'north-district');
  assert.equal(verdict.verdict, 'stop');
  assert.match(verdict.why, new RegExp(`belongs to the district "${CURRENT}"`));
  assert.equal(accountClaimVerdict({ uid: 'x', customClaims: { role: 'student', studentId: 'stu-1' } }, { name: 'Ada' }, CURRENT).verdict, 'claim');
});

test('C4: if the claims it would write are not exactly the old ones plus this district, nothing is written', async () => {
  // Told the switch is on while the shared switch is in fact off (stood in: it is on as shipped since release R2):
  // signInClaims hands the claims back unchanged.
  const auth = accounts();
  const before = auth.dump();
  const restore = standInDistrictTenancyForTest({ issueDistrictClaim: false, claimRequired: false });
  let report;
  try {
    report = await run(auth, school());
  } finally {
    restore();
  }
  assert.equal(report.counters.claimed, 0);
  assert.deepEqual(report.left.filter((entry) => CLAIMED.includes(entry.uid)).map((entry) => entry.reason), [
    'Its claims would not have been exactly its old ones plus this district.', 'Its claims would not have been exactly its old ones plus this district.',
  ]);
  assert.deepEqual(auth.calls.filter((call) => call.op === 'setCustomUserClaims'), []);
  assert.deepEqual(auth.dump(), before);
});

test('C4: with R5 off (release R2, the shared switch on; only claimRequired stood in as off) the claims are the old ones plus this district, and are written', async () => {
  const auth = accounts();
  const restore = standInDistrictTenancyForTest({ claimRequired: false });
  let report;
  try {
    report = await run(auth, school());
  } finally {
    restore();
  }
  assert.equal(report.counters.claimed, 2);
  assert.deepEqual(auth.calls.filter((call) => call.op === 'setCustomUserClaims').map((call) => call.uid), CLAIMED);
  assert.deepEqual(auth.users.get('b-student').customClaims, { role: 'student', studentId: 'stu-1', [DISTRICT_FIELD]: CURRENT });
});

test('AS SHIPPED (release R5, claimRequired on, no stand-in): the tool labels an account only from a record that names its district', async () => {
  // Records that name no district (before the records' backfill): no account is labelled, and each is counted
  // as one that could not be. The tool run from a checkout of R5 does not guess the current district.
  const bare = accounts();
  const before = bare.dump();
  assert.deepEqual(await countClaims({ auth: accounts(), db: school(), district: CURRENT }),
    // (The two counts beside them, of the mend to readiness line 6: no disabled account; and none "would be labelled
    // from a record naming no district", because each such account is one that could not be.)
    { accounts: 9, wouldClaim: 0, alreadyThisDistrict: 1, anotherDistrict: 0, noRole: 3, noRecord: 2, noRecordDisabled: 0, recordNamesNone: 0, couldNotBeClaimed: 3 });
  const nothing = await run(bare, school());
  assert.equal(nothing.counters.claimed, 0);
  assert.deepEqual(bare.calls.filter((call) => call.op === 'setCustomUserClaims'), []);
  assert.deepEqual(bare.dump(), before);
  assert.equal(accountClaimVerdict({ uid: 'x', customClaims: { role: 'student', studentId: 'stu-1' } }, { name: 'Ada' }, CURRENT).verdict === 'claim', false);
  // The same school with its records stamped (after the records' backfill): labelled exactly as before R5.
  const stampedSchool = () => new FakeDistrictDatabase({
    [`districts/${CURRENT}`]: { id: CURRENT, status: 'active' },
    'teacherDirectory/teacher.one@school.example.org': { email: 'teacher.one@school.example.org', uid: 'g-teacher-1', [DISTRICT_FIELD]: CURRENT },
    'grades/stu-1': { name: 'Ada', [DISTRICT_FIELD]: CURRENT },
    'grades/stu-2': { name: 'Ben', [DISTRICT_FIELD]: CURRENT },
    'grades/stu-3': { name: 'Cy', [DISTRICT_FIELD]: 'no-such-district' },
  });
  assert.deepEqual(await countClaims({ auth: accounts(), db: stampedSchool(), district: CURRENT }),
    { accounts: 9, wouldClaim: 2, alreadyThisDistrict: 1, anotherDistrict: 0, noRole: 3, noRecord: 2, noRecordDisabled: 0, recordNamesNone: 0, couldNotBeClaimed: 1 });
  const auth = accounts();
  const report = await run(auth, stampedSchool());
  assert.equal(report.counters.claimed, 2);
  assert.deepEqual(auth.calls.filter((call) => call.op === 'setCustomUserClaims').map((call) => call.uid), CLAIMED);
  assert.deepEqual(auth.users.get('b-student').customClaims, { role: 'student', studentId: 'stu-1', [DISTRICT_FIELD]: CURRENT });
});

test('C4: what counts as merging only', () => {
  const claims = { role: 'teacher', assignmentRepairer: false, someFutureClaim: { nested: [1, 2] } };
  assert.equal(isExactMerge(claims, { ...claims, [DISTRICT_FIELD]: CURRENT }, CURRENT), true);
  assert.equal(isExactMerge(claims, { ...claims, [DISTRICT_FIELD]: 'another' }, CURRENT), false, 'another district');
  assert.equal(isExactMerge(claims, { ...claims }, CURRENT), false, 'no district');
  const { someFutureClaim: _dropped, ...withoutOne } = claims;
  assert.equal(isExactMerge(claims, { ...withoutOne, [DISTRICT_FIELD]: CURRENT }, CURRENT), false, 'a claim dropped');
  assert.equal(isExactMerge(claims, { ...claims, someFutureClaim: { nested: [1] }, [DISTRICT_FIELD]: CURRENT }, CURRENT), false, 'a claim changed');
  assert.equal(isExactMerge(claims, { ...claims, admin: true, [DISTRICT_FIELD]: CURRENT }, CURRENT), false, 'a claim added besides the district');
  assert.equal(isExactMerge({ assignmentRepairer: undefined, role: 'teacher' }, { role: 'teacher', [DISTRICT_FIELD]: CURRENT }, CURRENT), false, 'a claim that was there is still there');
});

test('--during-closing: when the closing runs out it stops before the next page of accounts, and --resume finishes it', async () => {
  const auth = accounts();
  const outDir = newDirectory();
  await assert.rejects(withSwitchOn(() => run(auth, school(), { outDir, pageSize: 2, beforeStep: stepsAllowed(2) })), /Stopped before the next step/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(outDir, CLAIMS_JOURNAL_FILE), 'utf8')).pageToken, '4');
  const report = await withSwitchOn(() => run(auth, school(), { outDir, pageSize: 2, resume: true, beforeStep: stepsAllowed(99) }));
  assert.deepEqual(report.counters, { seen: 9, claimed: 2, alreadyThisDistrict: 1, noRole: 3, noRecord: 2, couldNotBeClaimed: 1 }, 'as a run never stopped');
});
