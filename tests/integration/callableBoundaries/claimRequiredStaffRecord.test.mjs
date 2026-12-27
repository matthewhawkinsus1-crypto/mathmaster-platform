// IS A STAFF RECORD STAMPED WITH ITS DISTRICT WHERE claimRequired IS ON? MEASURED.
//
// HOW TO RUN: npm run test:callable-boundaries:emulator (Firestore and Auth
// emulators; this file is one of that suite's).
//
// The question release R5 (claimRequired) had to settle first. Two pages said
// two things: "with claimRequired on, a staff record that names no district
// means its teacher cannot sign in, refused before anything is written" (the
// January order), and "it is stamped only when the stored record or the record
// written names a district, or claimRequired is on" (functions/lib/districtStamp.js,
// storedDecides), which reads as if the sign-in stamps such a record.
//
// Since the ruling of 2026-12-27 both refusals below happen once a SECOND district is
// known. While one district is known such a teacher is served; the record is stamped
// only by a sign-in that carries the label, never from the guess.
//
// MEASURED HERE, A SECOND DISTRICT KNOWN: IT IS NOT STAMPED. A real account in the Auth emulator calls
// the real resolveSignedInRole over the callable protocol, and the staff record
// is read back from Firestore, with the earlier releases' switches on.
//
//   - a staff record that names no district: the teacher's sign-in is REFUSED
//     ("This account is not assigned to a district."), whether the account
//     carries no label at all (a first sign-in), its role only (a returning
//     teacher never labelled), or the role and the district label. Nothing is
//     written anywhere: the staff record is left exactly as it was, and the
//     account's labels are as they were;
//   - a staff record that names its district: every sign-in is served, the
//     record keeps its district, and an unlabelled account is given the label;
//   - a teacher the administrator adds after stamping went on (R1) has a staff
//     record created with its district, and signs in;
//   - the root administrator is a teacher like any other here: no staff
//     record, or one with no district, and the sign-in is refused (KG13).
//
// So the January order is right, and the stamp rule's "or claimRequired is on"
// never fires at a sign-in in the order the releases go: with
// issueDistrictClaim on (R2, before R5) the sign-in asks the staff record for
// the account's district first (signInClaims), and a record that names none is
// refused there, before the stamp is used. The last test finds the one
// arrangement where that branch does stamp: claimRequired on with
// issueDistrictClaim OFF, which no release order has.
//
// WHAT THAT MEANS BEFORE A SECOND DISTRICT IS MADE ACTIVE: every staff record (teacherDirectory),
// the root administrator's included, carries its district already, from the
// backfill. A staff record without one is a teacher locked out, not a record
// about to be stamped.
//
// The earlier releases' server switches (R1: stampNewWrites,
// dualWriteDistrictSettings; R2: issueDistrictClaim, requestDistrictFromAccount)
// are stood in as on, and claimRequired as on or off, through the one door
// there is, the test hook: so this file measures the same thing whatever the
// checkout ships.

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';

import { signInWithEmailAndPassword } from 'firebase/auth';
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';

import { adminAuth, browser, db, projectSnapshot, changesBetween, NOTHING_CHANGED, refusalOf, repo, shutdown } from './callableHost.mjs';
import { DISTRICT_FIELD, standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';

const requireFunctions = createRequire(path.join(repo, 'functions/package.json'));
const { clearAccountRecordCache } = requireFunctions('./lib/districtRequest.js');
const { clearDistrictRecordCache } = requireFunctions('./lib/districtRecords.js');

const A = CURRENT_DISTRICT_ID;
const PASSWORD = 'emulator-only-password';
const NOT_ASSIGNED = { code: 'functions/permission-denied', message: 'This account is not assigned to a district.' };

/** The earlier releases' server switches, on; claimRequired as the case says. */
const EARLIER = Object.freeze({ stampNewWrites: true, dualWriteDistrictSettings: true, issueDistrictClaim: true, requestDistrictFromAccount: true });
const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try { return await run(); } finally { restore(); }
};

/** `run()` with a second district's record active in this database, so that two districts are known. */
const withSecondDistrictRecord = async (run) => {
  const record = db.doc('districts/a-second-district');
  await record.set({ status: 'active' });
  clearDistrictRecordCache();
  try { return await run(); } finally { await record.delete(); clearDistrictRecordCache(); }
};

const made = { docs: new Set(), uids: [] };
let count = 0;
/** A staff record as setTeacherAccess wrote it before any switch (no district), or carrying one. */
const staffRecord = async (email, district) => {
  const record = { email, active: true, accessLevel: 'teacher', updatedBy: 'uid-administrator', ...(district ? { [DISTRICT_FIELD]: district } : {}) };
  await db.doc(`teacherDirectory/${email}`).set(record);
  made.docs.add(`teacherDirectory/${email}`);
  return record;
};
/** An account, with the labels the case gives it (null: none, a first sign-in), signed in; then the app's own call. */
const signIn = async (email, claims) => {
  const user = await adminAuth.createUser({ email, password: PASSWORD, emailVerified: true });
  made.uids.push(user.uid);
  if (claims) await adminAuth.setCustomUserClaims(user.uid, claims);
  const client = browser(`staff-${count += 1}`);
  const credential = await signInWithEmailAndPassword(client.auth, email, PASSWORD);
  clearAccountRecordCache?.();
  const before = await projectSnapshot();
  const refusal = await refusalOf(client.call('resolveSignedInRole', {}));
  const wrote = changesBetween(before, await projectSnapshot());
  const account = (await adminAuth.getUser(user.uid)).customClaims ?? {};
  const stored = (await db.doc(`teacherDirectory/${email}`).get()).data() ?? null;
  await credential.user.getIdToken(true).catch(() => {});
  return { refusal, wrote, account, stored, uid: user.uid };
};
const TEACHER_LABELS = Object.freeze({ role: 'teacher', assignmentRepairer: false });

after(async () => {
  await Promise.all([...made.docs].map((docPath) => db.doc(docPath).delete()));
  await Promise.all(made.uids.map((uid) => adminAuth.deleteUser(uid).catch(() => {})));
  await shutdown();
});

const measured = {};

test('claimRequired ON, a second district known, a staff record that names no district: the sign-in is refused, labelled or not, and the record is NOT stamped: nothing is written', async () => {
  await withSwitches({ ...EARLIER, claimRequired: true }, () => withSecondDistrictRecord(async () => {
    const seen = {};
    // A first sign-in (no label of any kind); a returning teacher whose account has its role but was never given
    // the district label; and one whose account already carries the label (from the operator's claims tool).
    for (const [name, claims] of [['first', null], ['returning', TEACHER_LABELS], ['labelled', { ...TEACHER_LABELS, [DISTRICT_FIELD]: A }]]) {
      const email = `${name}.unstamped@claim-required.test`;
      // eslint-disable-next-line no-await-in-loop
      const written = await staffRecord(email);
      // eslint-disable-next-line no-await-in-loop
      const result = await signIn(email, claims);
      assert.deepEqual(result.refusal, NOT_ASSIGNED, name);
      assert.deepEqual(result.wrote, NOTHING_CHANGED, `${name}: refused before anything is written`);
      assert.deepEqual(result.stored, written, `${name}: the staff record is as it was, with no district`);
      assert.deepEqual(result.account, claims ?? {}, `${name}: the account's labels are as they were`);
      seen[name] = { refused: true, recordDistrict: result.stored[DISTRICT_FIELD] ?? null };
    }
    measured.claimRequiredUnstamped = seen;
  }));
});

test('claimRequired ON, while one district is known, a staff record that names no district: the sign-in is served, and only a labelled one stamps the record', async () => {
  await withSwitches({ ...EARLIER, claimRequired: true }, async () => {
    const seen = {};
    for (const [name, claims] of [['first', null], ['returning', TEACHER_LABELS], ['labelled', { ...TEACHER_LABELS, [DISTRICT_FIELD]: A }]]) {
      const email = `${name}.unstamped@one-district.test`;
      // eslint-disable-next-line no-await-in-loop
      const written = await staffRecord(email);
      // eslint-disable-next-line no-await-in-loop
      const result = await signIn(email, claims);
      assert.equal(result.refusal, null, `${name}: ${JSON.stringify(result.refusal)}`);
      assert.deepEqual(result.account, { ...TEACHER_LABELS, [DISTRICT_FIELD]: A }, `${name}: the account is given the one district's label`);
      // An unlabelled sign-in is counted as the one district's on a guess, and nothing is stamped from a guess.
      assert.equal(result.stored[DISTRICT_FIELD], claims?.[DISTRICT_FIELD], `${name}: stamped only from a label the sign-in carried`);
      assert.equal(result.stored.accessLevel, written.accessLevel, name);
      seen[name] = { recordDistrict: result.stored[DISTRICT_FIELD] ?? null };
    }
    measured.claimRequiredOneDistrict = seen;
  });
});

test('claimRequired ON, a staff record that names its district: every sign-in is served, the record keeps its district, and an unlabelled account is given the label from it', async () => {
  await withSwitches({ ...EARLIER, claimRequired: true }, async () => {
    for (const [name, claims] of [['first', null], ['returning', TEACHER_LABELS], ['labelled', { ...TEACHER_LABELS, [DISTRICT_FIELD]: A }]]) {
      const email = `${name}.stamped@claim-required.test`;
      // eslint-disable-next-line no-await-in-loop
      await staffRecord(email, A);
      // eslint-disable-next-line no-await-in-loop
      const seen = await signIn(email, claims);
      assert.equal(seen.refusal, null, `${name}: ${JSON.stringify(seen.refusal)}`);
      assert.equal(seen.stored[DISTRICT_FIELD], A, name);
      assert.deepEqual(seen.account, { ...TEACHER_LABELS, [DISTRICT_FIELD]: A }, `${name}: the account carries the record's district`);
      assert.deepEqual(seen.wrote, { added: [], removed: [], changed: [`teacherDirectory/${email}`] }, name);
    }
  });
});

test('claimRequired ON, a teacher the administrator adds now: the staff record is created with the administrator\'s district, and the teacher\'s first sign-in is served', async () => {
  await withSwitches({ ...EARLIER, claimRequired: true }, async () => {
    // The administrator, as they are after the earlier releases: a stamped staff record and a labelled account.
    await staffRecord(ROOT_ADMIN_EMAIL, A);
    const admin = await adminAuth.createUser({ email: ROOT_ADMIN_EMAIL, password: PASSWORD, emailVerified: true });
    made.uids.push(admin.uid);
    const adminBrowser = browser('administrator');
    await signInWithEmailAndPassword(adminBrowser.auth, ROOT_ADMIN_EMAIL, PASSWORD);
    assert.equal(await refusalOf(adminBrowser.call('resolveSignedInRole', {})), null);
    await adminBrowser.auth.currentUser.getIdToken(true);

    const added = 'added.now@claim-required.test';
    made.docs.add(`teacherDirectory/${added}`);
    assert.equal(await refusalOf(adminBrowser.call('setTeacherAccess', { email: added, active: true })), null);
    assert.equal((await db.doc(`teacherDirectory/${added}`).get()).data()[DISTRICT_FIELD], A, 'created with its district');

    const user = await adminAuth.createUser({ email: added, password: PASSWORD, emailVerified: true });
    made.uids.push(user.uid);
    const client = browser('added-teacher');
    await signInWithEmailAndPassword(client.auth, added, PASSWORD);
    assert.equal(await refusalOf(client.call('resolveSignedInRole', {})), null);
    assert.equal((await adminAuth.getUser(user.uid)).customClaims[DISTRICT_FIELD], A);
  });
});

test('claimRequired ON, a second district known, the root administrator: with no staff record, or one that names no district, an unlabelled sign-in is refused (KG13: the record is what says their district)', async () => {
  await withSwitches({ ...EARLIER, claimRequired: true }, () => withSecondDistrictRecord(async () => {
    // The administrator of the test above is removed first: this one has never signed in.
    const existing = await adminAuth.getUserByEmail(ROOT_ADMIN_EMAIL).catch(() => null);
    if (existing) await adminAuth.deleteUser(existing.uid);
    await db.doc(`teacherDirectory/${ROOT_ADMIN_EMAIL}`).delete();
    const none = await signIn(ROOT_ADMIN_EMAIL, null);
    assert.deepEqual(none.refusal, NOT_ASSIGNED);
    assert.deepEqual(none.wrote, NOTHING_CHANGED);
    assert.equal(none.stored, null, 'no staff record is created for them');
    await adminAuth.deleteUser(none.uid);

    await db.doc(`teacherDirectory/${ROOT_ADMIN_EMAIL}`).set({ email: ROOT_ADMIN_EMAIL, active: true, accessLevel: 'rootAdmin' });
    made.docs.add(`teacherDirectory/${ROOT_ADMIN_EMAIL}`);
    const unstamped = await signIn(ROOT_ADMIN_EMAIL, null);
    assert.deepEqual(unstamped.refusal, NOT_ASSIGNED);
    assert.deepEqual(unstamped.wrote, NOTHING_CHANGED);
    assert.equal(Object.hasOwn(unstamped.stored, DISTRICT_FIELD), false);
  }));
});

test('claimRequired ON, while one district is known, the root administrator: with no staff record, or one that names no district, an unlabelled sign-in is served and no district is stamped', async () => {
  await withSwitches({ ...EARLIER, claimRequired: true }, async () => {
    for (const record of [null, { email: ROOT_ADMIN_EMAIL, active: true, accessLevel: 'rootAdmin' }]) {
      // eslint-disable-next-line no-await-in-loop
      const existing = await adminAuth.getUserByEmail(ROOT_ADMIN_EMAIL).catch(() => null);
      // eslint-disable-next-line no-await-in-loop
      if (existing) await adminAuth.deleteUser(existing.uid);
      // eslint-disable-next-line no-await-in-loop
      await db.doc(`teacherDirectory/${ROOT_ADMIN_EMAIL}`).delete();
      // eslint-disable-next-line no-await-in-loop
      if (record) await db.doc(`teacherDirectory/${ROOT_ADMIN_EMAIL}`).set(record);
      made.docs.add(`teacherDirectory/${ROOT_ADMIN_EMAIL}`);
      // eslint-disable-next-line no-await-in-loop
      const seen = await signIn(ROOT_ADMIN_EMAIL, null);
      assert.equal(seen.refusal, null, JSON.stringify(seen.refusal));
      assert.equal(seen.account[DISTRICT_FIELD], A);
      assert.equal(Object.hasOwn(seen.stored, DISTRICT_FIELD), false, 'no district is stamped from a guess');
    }
  });
});

test('the control, claimRequired OFF with the same earlier switches: every one of those sign-ins is served, and a staff record that names no district is left without one, labelled or not (finding A2)', async () => {
  await withSwitches({ ...EARLIER, claimRequired: false }, async () => {
    const seen = {};
    for (const [name, claims] of [['first', null], ['returning', TEACHER_LABELS], ['labelled', { ...TEACHER_LABELS, [DISTRICT_FIELD]: A }]]) {
      const email = `${name}.unstamped@claim-off.test`;
      // eslint-disable-next-line no-await-in-loop
      await staffRecord(email);
      // eslint-disable-next-line no-await-in-loop
      const result = await signIn(email, claims);
      seen[name] = { refusal: result.refusal, recordDistrict: result.stored?.[DISTRICT_FIELD] ?? null, accountDistrict: result.account[DISTRICT_FIELD] ?? null };
    }
    measured.claimOff = seen;
    assert.deepEqual(seen, {
      first: { refusal: null, recordDistrict: null, accountDistrict: A },
      returning: { refusal: null, recordDistrict: null, accountDistrict: A },
      labelled: { refusal: null, recordDistrict: null, accountDistrict: A },
    });
  });
});

test('where the stamp rule\'s claimRequired branch does stamp: claimRequired on with issueDistrictClaim OFF (no release order has it), a labelled sign-in over a staff record that names no district', async () => {
  await withSwitches({ stampNewWrites: true, dualWriteDistrictSettings: true, requestDistrictFromAccount: true, issueDistrictClaim: false, claimRequired: true }, async () => {
    const email = 'labelled.unstamped@no-label-issued.test';
    await staffRecord(email);
    const result = await signIn(email, { ...TEACHER_LABELS, [DISTRICT_FIELD]: A });
    measured.claimRequiredWithoutIssuing = { refusal: result.refusal, recordDistrict: result.stored?.[DISTRICT_FIELD] ?? null };
    assert.equal(result.refusal, null);
    assert.equal(result.stored[DISTRICT_FIELD], A, 'stamped with the district the sign-in carries');
    assert.deepEqual(result.wrote, { added: [], removed: [], changed: [`teacherDirectory/${email}`] });
  });
});

after(() => { console.log(`MEASURED ${JSON.stringify(measured)}`); });
