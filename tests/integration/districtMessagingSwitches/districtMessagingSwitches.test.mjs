// A4 SCRIPT 2 ON THE FIRESTORE EMULATOR (scripts/set-district-messaging-switches.mjs,
// scripts/lib/districtMessagingSwitches.mjs). Run through `npm run test:district-messaging-switches:emulator`.
//
// The audit's "What its test must hold" (the option A work list, "A4 script 2, on paper"), each a test below:
//   (1) a second district's run: every write recorded, and none is the shared document or another district's copy;
//       the shared document and A's copy byte-identical;
//   (2) B's copy and log line carry district B;
//   (3) refusal with either settings switch off, each alone;
//   (4) refusal for feature off, and for `setup` with live, test and TEAMS on;
//   (5) the way back never leaves the district reading a more permissive value than before the run;
//   (6) the pure validation gives the callable's value for the same input, bad input included;
//   (7) a dry run writes nothing, the log line included;
//   (8) the current district's run equals the callable's writes with dualWrite off and on.
// Also: each other refusal (no record, an ended district, a test student of another district), the way back's own
// refusal after a change, and that it never deletes a copy.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const host = process.env.FIRESTORE_EMULATOR_HOST ?? '';
if (!/^(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(host) || !String(process.env.GCLOUD_PROJECT ?? '').startsWith('demo-')) {
  throw new Error('This suite runs only on the local Firestore emulator with a demo- project: npm run test:district-messaging-switches:emulator. Nothing was opened.');
}

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(import.meta.url);
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const PROJECT = process.env.GCLOUD_PROJECT;
admin.initializeApp({ projectId: PROJECT });
const db = admin.firestore();
const { FieldValue } = admin.firestore;

const { DISTRICT_FIELD, districtTenancy, standInDistrictTenancyForTest } = await import('../../../functions/shared/districtTenancy.mjs');
const { resolveDistrictProfile } = await import('../../../functions/shared/districtProfile.mjs');
const { districtRecordWrites } = await import('../../../scripts/lib/districtRecordWriter.mjs');
const {
  AUDIT_COLLECTION, MessagingSwitchesRefused, readRequest, reachOf, runMessagingSwitches, turnBack, canonicalText,
} = await import('../../../scripts/lib/districtMessagingSwitches.mjs');
const familyOutbox = require(path.join(repo, 'functions/lib/familyMessageOutbox.js'));
const noticeOutbox = require(path.join(repo, 'functions/lib/teamsNoticeOutbox.js'));
// The district helper the command line hands in (scripts/set-district-messaging-switches.mjs): the current
// district's writes go through the libraries inside a run of the district named (R5-PRE4).
const { withEachDistrict } = require(path.join(repo, 'functions/lib/districtRequest.js'));
const runInDistrict = (district, work) => withEachDistrict('set-district-messaging-switches', async () => [district], () => work())();
const libraries = { familyOutbox, noticeOutbox, runInDistrict };

const A = resolveDistrictProfile().id;
const B = 'district-b';
const OPERATOR = 'operator@example.org';
const NOW = Date.parse('2026-12-17T12:00:00Z');
const OFF = Object.freeze({
  stampNewWrites: false, issueDistrictClaim: false, claimRequired: false, requestDistrictFromAccount: false, knownDistrictsFromRecords: false,
  refuseInactiveDistrict: false, readDistrictSettings: false, dualWriteDistrictSettings: false, scopeJobWalks: false,
});
const BOTH = Object.freeze({ ...OFF, readDistrictSettings: true, dualWriteDistrictSettings: true });
const tmp = (name) => fs.mkdtempSync(path.join(os.tmpdir(), `messaging-switches-${name}-`));

/** Every document a run could touch, as canonical text: the two shared documents, every district's copies and records, the audit log. */
const dump = async () => {
  const found = {};
  for (const name of ['disciplineStatus', AUDIT_COLLECTION, 'districts']) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collection(name).get();
    snapshot.docs.forEach((doc) => { found[doc.ref.path] = canonicalText(doc.data()); });
  }
  for (const group of ['status', 'settings']) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collectionGroup(group).get();
    snapshot.docs.forEach((doc) => { found[doc.ref.path] = canonicalText(doc.data()); });
  }
  return found;
};
const changes = (before, after) => Object.keys({ ...before, ...after }).filter((where) => before[where] !== after[where]).sort();

const withSwitches = async (switches, work) => {
  const restore = standInDistrictTenancyForTest(switches);
  try {
    return await work();
  } finally {
    restore();
  }
};
const requestOf = (options) => {
  const read = readRequest(options);
  assert.deepEqual(read.problems, []);
  return read.request;
};
const run = (request, options = {}) => runMessagingSwitches({
  db, project: PROJECT, request, switches: districtTenancy(), currentDistrict: A, libraries, operatorEmail: OPERATOR, nowMs: NOW,
  serverTime: FieldValue.serverTimestamp(), operator: 'Test Operator', tool: { name: 'test' }, ...options,
});
const execute = async (request, options = {}) => {
  const dry = await run(request);
  return run(request, { execute: true, planGiven: dry.plan.fingerprint, outDir: tmp('run'), ...options });
};
const back = (options) => turnBack({
  db, project: PROJECT, switches: districtTenancy(), currentDistrict: A, operatorEmail: OPERATOR, serverTime: FieldValue.serverTimestamp(), execute: true, ...options,
});
const refusalOf = (promise) => promise.then(() => null, (error) => {
  if (!(error instanceof MessagingSwitchesRefused)) throw error;
  return error.message;
});

const writeRecord = async (profile, overrides = {}) => {
  const batch = db.batch();
  for (const write of districtRecordWrites(profile, overrides.options ?? {})) {
    batch.set(db.doc(write.path), write.path.split('/').length === 2 ? { ...write.data, ...overrides.record } : write.data);
  }
  await batch.commit();
};
const profileB = () => ({ ...resolveDistrictProfile(), id: B, name: 'District B', shortName: 'B' });

const reset = async () => {
  for (const name of ['disciplineStatus', AUDIT_COLLECTION, 'districts', 'grades']) {
    // eslint-disable-next-line no-await-in-loop
    await db.recursiveDelete(db.collection(name));
  }
  await writeRecord(resolveDistrictProfile());
  await writeRecord(profileB());
  // The shared documents (read by A, and by any district with no copy) and A's own copies, each saying something.
  await db.doc('disciplineStatus/familyMessaging').set({ mode: 'live', testDistrictIds: [], updatedByEmail: 'admin@a.org', updatedAtMs: 1 });
  await db.doc('disciplineStatus/teamsNotices').set({ mode: 'on', updatedByEmail: 'admin@a.org', updatedAtMs: 1 });
  await db.doc(`districts/${A}/status/familyMessaging`).set({ mode: 'live', testDistrictIds: [], updatedByEmail: 'admin@a.org', updatedAtMs: 1, district: A });
  await db.doc(`districts/${A}/status/teamsNotices`).set({ mode: 'on', updatedByEmail: 'admin@a.org', updatedAtMs: 1, district: A });
  // B's test student, and A's student.
  await db.doc('grades/700001').set({ sisStudentId: '700001', district: B });
  await db.doc('grades/600001').set({ sisStudentId: '600001', district: A });
};

test.beforeEach(reset);

test('(7) a dry run writes nothing, the audit line included, on either route', async () => {
  for (const [switches, district] of [[BOTH, B], [OFF, A], [BOTH, A]]) {
    // eslint-disable-next-line no-await-in-loop
    await withSwitches(switches, async () => {
      const before = await dump();
      const result = await run(requestOf({ district, family: 'off', teams: 'off' }));
      assert.equal(result.written, false);
      assert.match(result.plan.fingerprint, /^[0-9a-f]{16}$/);
      assert.equal(result.report.switchesOfThisCheckout.note, 'This is the code in this checkout, NOT necessarily the deployed code.');
      assert.deepEqual(await dump(), before, `${district}: nothing written`);
    });
  }
});

test('(1) and (2) a second district\'s run writes only its own copies and one log line, each carrying B; the shared documents and A\'s copies are byte-identical', async () => {
  await withSwitches(BOTH, async () => {
    const before = await dump();
    const result = await execute(requestOf({ district: B, family: 'test', testStudents: '700001', teams: 'on' }));
    const after = await dump();
    const changed = changes(before, after);
    const audit = changed.filter((where) => where.startsWith(`${AUDIT_COLLECTION}/`));
    assert.equal(audit.length, 1, 'one log line');
    assert.deepEqual(changed.filter((where) => !audit.includes(where)), [`districts/${B}/status/familyMessaging`, `districts/${B}/status/teamsNotices`], 'only B\'s own copies');
    for (const where of ['disciplineStatus/familyMessaging', 'disciplineStatus/teamsNotices', `districts/${A}/status/familyMessaging`, `districts/${A}/status/teamsNotices`]) {
      assert.equal(after[where], before[where], `${where} byte-identical`);
    }
    const copy = (await db.doc(`districts/${B}/status/familyMessaging`).get()).data();
    assert.equal(copy[DISTRICT_FIELD], B);
    assert.deepEqual([copy.mode, copy.testDistrictIds], ['test', ['700001']]);
    assert.equal((await db.doc(`districts/${B}/status/teamsNotices`).get()).data()[DISTRICT_FIELD], B);
    const line = (await db.doc(audit[0]).get()).data();
    assert.equal(line[DISTRICT_FIELD], B);
    assert.equal(line.actorEmail, OPERATOR);
    assert.equal(line.details.plan, result.plan.fingerprint);
    assert.deepEqual(result.receipt.written, ['familyMessaging', 'teamsNotices']);
  });
});

test('(3) another district is refused with either settings switch off, each alone, and nothing is written', async () => {
  for (const switches of [{ ...BOTH, readDistrictSettings: false }, { ...BOTH, dualWriteDistrictSettings: false }]) {
    // eslint-disable-next-line no-await-in-loop
    await withSwitches(switches, async () => {
      const before = await dump();
      const refusal = await refusalOf(run(requestOf({ district: B, family: 'off' })));
      assert.match(refusal, /refusal 3/);
      assert.match(refusal, switches.readDistrictSettings ? /dualWriteDistrictSettings is off/ : /readDistrictSettings is off/);
      assert.deepEqual(await dump(), before);
    });
  }
});

test('(4) refused for a feature that is off, and for a district being set up with family test or live, or TEAMS on', async () => {
  await withSwitches(BOTH, async () => {
    await writeRecord(profileB(), { record: { features: { ...profileB().features, familyMessaging: false, failureNotices: false } } });
    assert.match(await refusalOf(run(requestOf({ district: B, family: 'off' }))), /needs the feature "familyMessaging"/);
    assert.match(await refusalOf(run(requestOf({ district: B, teams: 'off' }))), /needs the feature "failureNotices"/);
    await writeRecord(profileB(), { record: { status: 'setup' } });
    for (const options of [{ family: 'live' }, { family: 'test', testStudents: '700001' }, { teams: 'on' }]) {
      // eslint-disable-next-line no-await-in-loop
      assert.match(await refusalOf(run(requestOf({ district: B, ...options }))), /being set up/, JSON.stringify(options));
    }
    // Off is allowed for a district being set up.
    assert.equal((await run(requestOf({ district: B, family: 'off', teams: 'off' }))).written, false);
  });
});

test('the other refusals: no record, an ended district, a test student of another district', async () => {
  await withSwitches(BOTH, async () => {
    assert.match(await refusalOf(run(requestOf({ district: 'district-z', family: 'off' }))), /has no district record/);
    assert.match(await refusalOf(run(requestOf({ district: B, family: 'test', testStudents: '600001' }))), /not of "district-b"/);
    assert.equal(await refusalOf(run(requestOf({ district: B, family: 'test', testStudents: '0700001' }))), null, 'the same student with a leading zero is B\'s (districtStudentIdVariants)');
    await writeRecord(profileB(), { record: { status: 'ended', endedAt: '2026-12-01' } });
    assert.match(await refusalOf(run(requestOf({ district: B, family: 'off' }))), /has ended/);
  });
});

test('--plan that differs from the plan made now is refused, and nothing is written', async () => {
  await withSwitches(BOTH, async () => {
    const before = await dump();
    assert.match(await refusalOf(run(requestOf({ district: B, family: 'off' }), { execute: true, planGiven: '0000000000000000', outDir: tmp('wrong') })), /--plan does not match/);
    assert.deepEqual(await dump(), before);
  });
});

test('(5) the way back never deletes a copy, never reads more permissive than before, and refuses after a change', async () => {
  await withSwitches(BOTH, async () => {
    // B had no copy, so it read the shared document: live. The run gives it a `test` copy; the way back writes an explicit `off`.
    const first = await execute(requestOf({ district: B, family: 'test', testStudents: '700001' }));
    const turned = await back({ receipt: first.receipt, operatorEmail: OPERATOR, serverTime: FieldValue.serverTimestamp(), execute: true });
    assert.equal(turned.written, true);
    const copy = (await db.doc(`districts/${B}/status/familyMessaging`).get());
    assert.equal(copy.exists, true, 'never deleted');
    assert.equal(copy.data().mode, 'off');
    assert.equal(copy.data()[DISTRICT_FIELD], B);
    // What B read before the run (no copy: the shared document) against what it reads after the way back (its copy).
    const readBefore = first.receipt.before.familyMessaging.copy ?? first.receipt.before.familyMessaging.shared;
    assert.ok(reachOf('familyMessaging', copy.data()) <= reachOf('familyMessaging', readBefore));
    // B had an `off` copy; the run sets live; the way back restores `off` exactly.
    const second = await execute(requestOf({ district: B, family: 'live' }));
    await back({ receipt: second.receipt, operatorEmail: OPERATOR, serverTime: FieldValue.serverTimestamp(), execute: true });
    assert.equal(canonicalText((await db.doc(`districts/${B}/status/familyMessaging`).get()).data()), canonicalText(second.receipt.before.familyMessaging.copy));
    // A change after the run: the way back refuses, and writes nothing.
    const third = await execute(requestOf({ district: B, teams: 'off' }));
    await db.doc(`districts/${B}/status/teamsNotices`).set({ mode: 'on', district: B });
    const before = await dump();
    assert.match(await refusalOf(back({ receipt: third.receipt, operatorEmail: OPERATOR, serverTime: FieldValue.serverTimestamp(), execute: true })), /has changed since the run/);
    assert.deepEqual(await dump(), before);
  });
});

test('(6) the pure value is the callable\'s for the same input, bad input included', async () => {
  const inputs = [
    { mode: 'off', testDistrictIds: [] },
    { mode: 'test', testDistrictIds: ['700001', '700001', ' 700002 '] },
    { mode: 'live' },
    { mode: 'loud' },
    { mode: 'test', testDistrictIds: [] },
    { mode: 'test', testDistrictIds: ['not-an-id'] },
  ];
  await withSwitches(OFF, async () => {
    for (const input of inputs) {
      let pure;
      let pureError = null;
      try {
        // eslint-disable-next-line no-await-in-loop
        pure = (await familyOutbox.messagingSettingsRecord({ input, byEmail: OPERATOR, nowMs: NOW })).record;
      } catch (error) {
        pureError = error.message;
      }
      let callableError = null;
      try {
        // eslint-disable-next-line no-await-in-loop
        await familyOutbox.saveMessagingSettings({ db, input, byEmail: OPERATOR, nowMs: NOW });
      } catch (error) {
        callableError = error.message;
      }
      assert.equal(pureError, callableError, JSON.stringify(input));
      if (!pureError) {
        // eslint-disable-next-line no-await-in-loop
        const written = (await db.doc('disciplineStatus/familyMessaging').get()).data();
        for (const [key, value] of Object.entries(pure)) assert.deepEqual(written[key], value, `${JSON.stringify(input)}: ${key}`);
      }
    }
    for (const mode of ['on', 'off', 'loud']) {
      let pure;
      let pureError = null;
      try {
        // eslint-disable-next-line no-await-in-loop
        pure = (await noticeOutbox.teamsNoticeSwitchRecord({ mode, byEmail: OPERATOR, nowMs: NOW })).record;
      } catch (error) {
        pureError = error.message;
      }
      let callableError = null;
      try {
        // eslint-disable-next-line no-await-in-loop
        await noticeOutbox.setTeamsNoticeSwitch({ db, mode, byEmail: OPERATOR, nowMs: NOW });
      } catch (error) {
        callableError = error.message;
      }
      assert.equal(pureError, callableError, mode);
      // eslint-disable-next-line no-await-in-loop
      if (!pureError) assert.equal(canonicalText((await db.doc('disciplineStatus/teamsNotices').get()).data()), canonicalText(pure));
    }
  });
});

test('(8) the current district\'s run writes exactly what the callable\'s library writes, with dualWrite off and on', async () => {
  for (const switches of [OFF, BOTH]) {
    // eslint-disable-next-line no-await-in-loop
    const byScript = await withSwitches(switches, async () => {
      await reset();
      const before = await dump();
      await execute(requestOf({ district: A, family: 'test', testStudents: '600001', teams: 'off' }));
      const after = await dump();
      return Object.fromEntries(changes(before, after).filter((where) => !where.startsWith(`${AUDIT_COLLECTION}/`)).map((where) => [where, after[where]]));
    });
    // eslint-disable-next-line no-await-in-loop
    const byLibrary = await withSwitches(switches, async () => {
      await reset();
      const before = await dump();
      await familyOutbox.saveMessagingSettings({ db, input: { mode: 'test', testDistrictIds: ['600001'] }, byEmail: OPERATOR, nowMs: NOW });
      await noticeOutbox.setTeamsNoticeSwitch({ db, mode: 'off', byEmail: OPERATOR, nowMs: NOW });
      const after = await dump();
      return Object.fromEntries(changes(before, after).map((where) => [where, after[where]]));
    });
    assert.deepEqual(byScript, byLibrary, `dualWrite ${switches.dualWriteDistrictSettings ? 'on' : 'off'}`);
    assert.ok(Object.keys(byScript).length >= 2);
    if (switches.dualWriteDistrictSettings) assert.ok(Object.keys(byScript).some((where) => where.startsWith(`districts/${A}/`)), 'dualWrite on: A\'s copy too');
  }
});

test('the receipt\'s folder and what was there before are written BEFORE any database write (the first audit\'s change 1)', async () => {
  await withSwitches(BOTH, async () => {
    // A folder that does not exist yet: made, and the receipt is there after the run.
    const outDir = path.join(tmp('made'), 'not-there-yet', 'run');
    const result = await execute(requestOf({ district: B, family: 'off' }), { outDir });
    assert.equal(JSON.parse(fs.readFileSync(path.join(outDir, 'messaging-switches-receipt.json'), 'utf8')).state, 'written');
    assert.equal(result.receipt.state, 'written');
    // A folder that cannot be made (under a file): refused before any database write.
    const file = path.join(tmp('blocked'), 'a-file');
    fs.writeFileSync(file, 'x');
    const before = await dump();
    const dry = await run(requestOf({ district: B, teams: 'off' }));
    await assert.rejects(run(requestOf({ district: B, teams: 'off' }), { execute: true, planGiven: dry.plan.fingerprint, outDir: path.join(file, 'run') }), /ENOTDIR|EEXIST|not a directory/i);
    assert.deepEqual(await dump(), before, 'nothing written without a receipt');
  });
});

test('a way back that would switch real families on needs the families flag and passes the run\'s own refusals (the first audit\'s change 2)', async () => {
  await withSwitches(BOTH, async () => {
    await db.doc(`districts/${B}/status/familyMessaging`).set({ mode: 'live', testDistrictIds: [], updatedByEmail: 'b@b.org', updatedAtMs: 1, district: B });
    const off = await execute(requestOf({ district: B, family: 'off' }));
    assert.match(await refusalOf(back({ receipt: off.receipt })), /needs --i-understand-this-reaches-real-families/);
    await db.doc(`districts/${B}`).update({ status: 'ended', endedAt: '2026-12-01' });
    assert.match(await refusalOf(back({ receipt: off.receipt, reachingFamiliesConfirmed: true })), /has ended/);
    await db.doc(`districts/${B}`).update({ status: 'setup', endedAt: null });
    assert.match(await refusalOf(back({ receipt: off.receipt, reachingFamiliesConfirmed: true })), /being set up/);
    await db.doc(`districts/${B}`).update({ status: 'active', 'features.familyMessaging': false });
    assert.match(await refusalOf(back({ receipt: off.receipt, reachingFamiliesConfirmed: true })), /needs the feature "familyMessaging"/);
    await db.doc(`districts/${B}`).update({ 'features.familyMessaging': true });
    // Active, feature on, the flag typed: the live copy comes back.
    await back({ receipt: off.receipt, reachingFamiliesConfirmed: true });
    assert.equal((await db.doc(`districts/${B}/status/familyMessaging`).get()).data().mode, 'live');
  });
});

test('the way back works out its documents itself, and refuses a receipt that names others, is not this tool\'s, did not finish, or is another project\'s (changes 3 and 4)', async () => {
  await withSwitches(BOTH, async () => {
    const result = await execute(requestOf({ district: B, teams: 'off' }));
    const before = await dump();
    const tampered = { ...result.receipt, targets: { teamsNotices: ['grades/600001'] } };
    assert.match(await refusalOf(back({ receipt: tampered })), /not the ones this tool writes/);
    assert.match(await refusalOf(back({ receipt: { ...result.receipt, kind: 'something-else' } })), /not a receipt of this tool/);
    assert.match(await refusalOf(back({ receipt: { ...result.receipt, toolName: 'another-tool' } })), /not a receipt of this tool/);
    assert.match(await refusalOf(back({ receipt: { ...result.receipt, state: 'pending: written before the run\'s first database write' } })), /did not finish/);
    assert.match(await refusalOf(back({ receipt: result.receipt, project: 'demo-another-project' })), /is for the project/);
    assert.match(await refusalOf(back({ receipt: { ...result.receipt, written: ['classSchedule'] } })), /names no setting this tool writes/);
    assert.deepEqual(await dump(), before, 'nothing written, grades/600001 included');
    assert.equal(canonicalText((await db.doc('grades/600001').get()).data()), canonicalText({ sisStudentId: '600001', district: A }));
  });
});

test('a run whose database write fails has already kept its receipt, marked pending, with what was there before (the first audit\'s pin)', async () => {
  await withSwitches(BOTH, async () => {
    const outDir = path.join(tmp('failing'), 'run');
    const failing = {
      collection: (name) => db.collection(name),
      doc: (where) => db.doc(where),
      getAll: (...refs) => db.getAll(...refs),
      batch: () => {
        const batch = db.batch();
        batch.commit = async () => { throw new Error('the write failed'); };
        return batch;
      },
    };
    const request = requestOf({ district: B, family: 'off' });
    const dry = await run(request);
    const before = await dump();
    await assert.rejects(run(request, { db: failing, execute: true, planGiven: dry.plan.fingerprint, outDir }), /the write failed/);
    const receipt = JSON.parse(fs.readFileSync(path.join(outDir, 'messaging-switches-receipt.json'), 'utf8'));
    assert.match(receipt.state, /^pending/);
    assert.equal(canonicalText(receipt.before.familyMessaging), canonicalText({ copy: dry.plan.before.familyMessaging.copy, shared: dry.plan.before.familyMessaging.shared }));
    assert.deepEqual(await dump(), before, 'nothing was written');
    // A pending receipt is not one the way back accepts.
    assert.match(await refusalOf(back({ receipt })), /did not finish/);
  });
});

test('the way back refuses a route that does not fit the district (the first audit\'s last read)', async () => {
  await withSwitches(BOTH, async () => {
    const result = await execute(requestOf({ district: B, teams: 'off' }));
    assert.match(await refusalOf(back({ receipt: { ...result.receipt, district: A, targets: { teamsNotices: [`districts/${A}/status/teamsNotices`] } } })), /does not fit/);
    assert.match(await refusalOf(back({ receipt: { ...result.receipt, route: 'current' } })), /does not fit/);
  });
});

// R5-PRE4. The libraries' writers stamp as a writer handed no caller does: with claimRequired on (release R5), a
// refusal outside any district's run. So the current district's run is started for the district it names.
const R2_ON = Object.freeze({ ...BOTH, stampNewWrites: true, issueDistrictClaim: true, requestDistrictFromAccount: true });
const R5_ON = Object.freeze({ ...R2_ON, claimRequired: true });
const auditLines = async () => (await db.collection(AUDIT_COLLECTION).get()).size;

test('R5-PRE4: with claimRequired on, the current district\'s run is started for the district it names, and writes exactly what it writes with claimRequired off', async () => {
  const written = async (switches) => withSwitches(switches, async () => {
    await reset();
    const before = await dump();
    const outDir = path.join(tmp('claim'), 'run');
    const result = await execute(requestOf({ district: A, family: 'test', testStudents: '600001', teams: 'off' }), { outDir });
    assert.equal(result.receipt.state, 'written');
    assert.equal(JSON.parse(fs.readFileSync(path.join(outDir, 'messaging-switches-receipt.json'), 'utf8')).state, 'written');
    const after = await dump();
    return Object.fromEntries(changes(before, after).filter((where) => !where.startsWith(`${AUDIT_COLLECTION}/`)).map((where) => [where, after[where]]));
  });
  const withClaim = await written(R5_ON);
  assert.equal(JSON.parse(withClaim['disciplineStatus/familyMessaging']).mode, 'test');
  assert.equal(JSON.parse(withClaim['disciplineStatus/teamsNotices']).mode, 'off');
  assert.equal(JSON.parse(withClaim[`districts/${A}/status/familyMessaging`])[DISTRICT_FIELD], A, 'A\'s copy carries A');
  assert.equal(await auditLines(), 1, 'one audit line');
  assert.deepEqual(withClaim, await written(R2_ON), 'the same documents, byte for byte, with claimRequired off');
});

test('R5-PRE4: a run started for no district is refused by the library before any database write once claimRequired is on; its receipt stays pending and the way back refuses it', async () => {
  await withSwitches(R5_ON, async () => {
    const outDir = path.join(tmp('no-district'), 'run');
    const request = requestOf({ district: A, family: 'test', testStudents: '600001', teams: 'off' });
    const dry = await run(request);
    const before = await dump();
    // What the command did before R5-PRE4: the libraries' writers called outside any district's run.
    const outside = { familyOutbox, noticeOutbox, runInDistrict: (district, work) => work() };
    await assert.rejects(
      run(request, { libraries: outside, execute: true, planGiven: dry.plan.fingerprint, outDir }),
      (error) => error?.code === 'permission-denied' && error.message === 'This account is not assigned to a district.',
    );
    assert.deepEqual(await dump(), before, 'nothing was written: no setting, no copy, no audit line');
    const receipt = JSON.parse(fs.readFileSync(path.join(outDir, 'messaging-switches-receipt.json'), 'utf8'));
    assert.match(receipt.state, /^pending/);
    assert.match(await refusalOf(back({ receipt })), /did not finish/);
  });
  // With claimRequired off the same run, outside any district's run, writes as it always did.
  await withSwitches(R2_ON, async () => {
    const outside = { familyOutbox, noticeOutbox, runInDistrict: (district, work) => work() };
    const result = await execute(requestOf({ district: A, teams: 'off' }), { libraries: outside });
    assert.equal(result.receipt.state, 'written');
  });
});

test('R5-PRE4: the current district\'s run handed no district helper is refused before the receipt\'s folder is made or anything is written; another district\'s run needs none', async () => {
  await withSwitches(BOTH, async () => {
    const outDir = path.join(tmp('no-helper'), 'run');
    const request = requestOf({ district: A, teams: 'off' });
    const dry = await run(request);
    const before = await dump();
    assert.match(await refusalOf(run(request, { libraries: { familyOutbox, noticeOutbox }, execute: true, planGiven: dry.plan.fingerprint, outDir })), /No district helper was handed in/);
    assert.equal(fs.existsSync(outDir), false);
    assert.deepEqual(await dump(), before);
    // A dry run needs none, and neither does another district's run (it writes its copies itself, each carrying the district).
    assert.equal((await run(request, { libraries: { familyOutbox, noticeOutbox } })).written, false);
    assert.equal((await execute(requestOf({ district: B, teams: 'off' }), { libraries: { familyOutbox, noticeOutbox } })).receipt.state, 'written');
  });
});
