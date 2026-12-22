// THE DISTRICT RECORD READER AGAINST THE REAL DATABASE SOFTWARE
// (functions/lib/districtRecords.js; tests/platform/districtRecords.test.mjs
// holds each decision on a fake database).
//
// Made-up districts are written with the operator's own writer
// (scripts/lib/districtRecordWriter.mjs, as the go-ahead runbook writes the
// current district's), one in each status, and read back through the reader
// over the real Admin SDK: the two documents come back as written, only the
// active ones are listed, each status gets its own answer, a record that fails
// its checks is refused, and an answer is kept until cleared.
//
// And gap 4 of the two-district rehearsal: a district the program's own list does not have, given its record by
// the real script from a profile file (scripts/write-district-record.mjs --profile): the dry run writes nothing,
// the write needs its fingerprint, a file changed since is refused, and the documents are the ones its profile
// makes; the reader then lists it (the server itself does not know it until knownDistrictsFromRecords).
//
// And audit four's F1: with the rules' flag not enforced, the real script refuses to make a second district active
// (REFUSED, the receipt "not written", nothing written); a record not active is written; with the flag enforced the
// same command writes it.
//
//   npm run test:district-records:emulator
//
// EMULATOR ONLY: a demo- project with FIRESTORE_EMULATOR_HOST set.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { READ_AGAIN_NOTE } from '../../../scripts/lib/readAgainNote.mjs';

import { buildDistrictProfile, resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { countAllCollections } from '../../../scripts/lib/districtCompleteness.mjs';
import { DISTRICT_FROM_FILE_NOTE } from '../../../scripts/lib/districtProfileFile.mjs';
import { RECORD_RECEIPT_FILE, RecordWrittenButReceiptFailed, districtRecordWrites, writeDistrictRecord, writeDistrictRecordWithReceipt } from '../../../scripts/lib/districtRecordWriter.mjs';
import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-records';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator (npm run test:district-records:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
// The default app: the reader's own default reads through it, as it would in a function.
const db = getFirestore(initializeApp({ projectId: PROJECT }));
const records = functionsRequire('./lib/districtRecords.js');

const profileOf = (id) => buildDistrictProfile(id, { name: `Records Test ${id}`, shortName: id, state: 'TX' });
// A record of another district is written only with the current district complete (gap 8): this database holds no
// district's records, so a report counted on it now says so.
const write = async (id, options = {}) => writeDistrictRecord({
  db, profile: profileOf(id), options, execute: true, project: PROJECT,
  completeness: await countAllCollections({ db, district: resolveDistrictProfile().id, project: PROJECT }),
});

const DISTRICTS = {
  'records-active-b': { status: 'active' },
  'records-active-a': { status: 'active' },
  'records-setup': { status: 'setup' },
  'records-suspended': { status: 'suspended' },
  'records-ended': { status: 'ended', endedAt: '2026-06-30' },
};

// THE RULES' FLAG, ENFORCED, for the suite's fixture: the reader is tested over two active districts (and more), and
// the writer makes a second active district only once platformFlags/districtTenancy says `enforced: true` (audit
// four's F1, scripts/lib/districtSecondActive.mjs). The reader never reads the flag. The last test takes it away.
const RULES_FLAG = 'platformFlags/districtTenancy';

test.before(async () => {
  await db.doc(RULES_FLAG).set({ enforced: true });
  for (const [id, options] of Object.entries(DISTRICTS)) assert.equal((await write(id, options)).outcome, 'written');
  // A record that fails its own checks, written around the writer (which would refuse it).
  await db.doc('districts/records-malformed').set({ id: 'records-malformed', status: 'active', version: 1 });
  await db.doc('districts/records-malformed/settings/policy').set({ version: 1, values: {} });
});

test('the two documents come back exactly as the writer wrote them', async () => {
  const reader = records.districtRecordsFor(db);
  const [recordWrite, settingsWrite] = districtRecordWrites(profileOf('records-active-a'), DISTRICTS['records-active-a']);
  assert.deepEqual(await reader.readDistrictRecord('records-active-a'), { id: 'records-active-a', record: recordWrite.data, settings: settingsWrite.data });
  assert.equal(await reader.readDistrictRecord('records-nobody'), null);
});

test('only the active, valid districts are listed, sorted; a malformed one marked active is left out, reported with why, and refused at sign-in', async () => {
  const reader = records.districtRecordsFor(db);
  assert.deepEqual([...await reader.listActiveDistrictIds()], ['records-active-a', 'records-active-b']);
  const problems = await reader.listDistrictRecordProblems();
  assert.deepEqual(problems.map(({ id, code }) => [id, code]), [['records-malformed', 'malformed']]);
  assert.ok(problems[0].problems.length > 0, 'it says why');
  assert.equal((await reader.districtAllowsSignIn('records-malformed')).code, 'malformed');
});

test('each status has its own answer, and only active is allowed', async () => {
  const reader = records.districtRecordsFor(db);
  const expected = {
    'records-active-a': 'active', 'records-setup': 'setup', 'records-suspended': 'suspended', 'records-ended': 'ended',
    'records-malformed': 'malformed', 'records-nobody': 'no-record',
  };
  for (const [id, code] of Object.entries(expected)) {
    const answer = await reader.districtAllowsSignIn(id);
    assert.equal(answer.code, code, id);
    assert.equal(answer.allowed, code === 'active', id);
  }
});

test('the reader\'s own default database is the function\'s; an answer is kept until cleared', async () => {
  records.clearDistrictRecordCache();
  assert.equal((await records.districtAllowsSignIn('records-active-b')).code, 'active');
  await db.doc('districts/records-active-b').update({ status: 'suspended' });
  assert.equal((await records.districtAllowsSignIn('records-active-b')).code, 'active', 'kept for its lifetime');
  records.clearDistrictRecordCache();
  assert.equal((await records.districtAllowsSignIn('records-active-b')).code, 'suspended', 'read again once cleared');
});

test('gap 4: a district the program\'s own list does not have, written from a profile file by the real script', async () => {
  const fixture = path.join(repoRoot, 'tests/platform/fixtures/madeUpDistrictProfile.json');
  const sound = JSON.parse(fs.readFileSync(fixture, 'utf8'));
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'district-record-from-file-'));
  const profileFile = path.join(work, 'profile.json');
  fs.copyFileSync(fixture, profileFile);
  const script = (args) => spawnSync(process.execPath, ['scripts/write-district-record.mjs', ...args], { cwd: repoRoot, encoding: 'utf8', env: process.env });
  const everything = async () => {
    const found = {};
    for (const ref of await db.collection('districts').listDocuments()) {
      const snapshot = await ref.get();
      if (snapshot.exists) found[ref.path] = snapshot.data();
      for (const sub of await ref.listCollections()) for (const doc of (await sub.get()).docs) found[doc.ref.path] = doc.data();
    }
    return found;
  };
  // The built-in route still refuses a district the program's list does not have.
  const builtIn = script(['--district', sound.id]);
  assert.notEqual(builtIn.status, 0);
  assert.match(builtIn.stderr, new RegExp(`No district profile for "${sound.id}"`));

  const before = await everything();
  const dry = script(['--profile', profileFile, '--project', PROJECT]);
  assert.equal(dry.status, 0, dry.stderr);
  const fingerprint = new RegExp(`PLAN FINGERPRINT for project ${PROJECT}: ([0-9a-f]{16})`).exec(dry.stdout)[1];
  assert.ok(dry.stdout.includes(DISTRICT_FROM_FILE_NOTE));
  assert.deepEqual(await everything(), before, 'the dry run wrote nothing');

  // Other districts have records here: the current one's completeness report, counted now (gap 8).
  const completenessFile = path.join(work, 'completeness.json');
  fs.writeFileSync(completenessFile, JSON.stringify(await countAllCollections({ db, district: resolveDistrictProfile().id, project: PROJECT })));
  let receipts = 0;
  const execute = (extra) => {
    const out = path.join(work, `receipt-${receipts += 1}`);
    return { ...script(['--profile', profileFile, '--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--completeness', completenessFile,
      '--operator', 'Test Operator', '--out', out, ...extra]), out };
  };

  // A file changed after its dry run: the old fingerprint is refused, and nothing is written.
  fs.writeFileSync(profileFile, JSON.stringify({ ...sound, name: `${sound.name}, changed` }));
  const stale = execute(['--plan', fingerprint]);
  assert.equal(stale.status, 1, stale.stdout);
  assert.match(stale.stderr, /--plan does not match what would be written now: the file or the aliases changed since the dry run/);
  assert.deepEqual(await everything(), before, 'nothing written');
  fs.copyFileSync(fixture, profileFile);

  // With the dry run's fingerprint: written, exactly the documents its profile makes; and the tool says it is inert.
  const written = execute(['--plan', fingerprint]);
  assert.equal(written.status, 0, `${written.stdout}\n${written.stderr}`);
  assert.equal(JSON.parse(written.stdout.slice(0, written.stdout.indexOf('\n\nReceipt: '))).outcome, 'written');
  assert.ok(written.stdout.includes(DISTRICT_FROM_FILE_NOTE));
  // The tool's receipt: the outcome, the plan, by whom.
  const receipt = JSON.parse(fs.readFileSync(path.join(written.out, RECORD_RECEIPT_FILE), 'utf8'));
  assert.deepEqual([receipt.status, receipt.project, receipt.plan, receipt.fromFile], ['written', PROJECT, fingerprint, true]);
  assert.match(receipt.operator, /^Test Operator \(/);
  const { id, ...overrides } = sound;
  for (const { path: docPath, data } of districtRecordWrites(buildDistrictProfile(id, overrides))) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual((await db.doc(docPath).get()).data(), data, docPath);
  }
  const after = await everything();
  assert.deepEqual(Object.keys(after).filter((docPath) => !Object.hasOwn(before, docPath)).sort(), [`districts/${id}`, `districts/${id}/settings/policy`]);
  // Again: unchanged.
  const again = execute(['--plan', fingerprint]);
  assert.equal(again.status, 0, again.stderr);
  assert.equal(JSON.parse(again.stdout.slice(0, again.stdout.indexOf('\n\nReceipt: '))).outcome, 'unchanged');
  // The reader lists it; the server's own list does not have it (knownDistrictsFromRecords is not on).
  records.clearDistrictRecordCache();
  assert.equal((await records.districtRecordsFor(db, { ttlMs: 0 }).districtAllowsSignIn(id)).code, 'active');
  assert.throws(() => resolveDistrictProfile({ districtId: id }), /No district profile/);
});

test('a record write leaves a receipt: pending before the write, then its outcome, or "not written" and why; a failure after the write says so (audit finding 8, with finding 7)', async () => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'record-receipts-'));
  const current = resolveDistrictProfile().id;
  const completeness = await countAllCollections({ db, district: current, project: PROJECT });
  const fields = { project: PROJECT, plan: 'p', operator: 'Test Operator', tool: { name: 'test' } };
  const read = (outDir) => JSON.parse(fs.readFileSync(path.join(outDir, RECORD_RECEIPT_FILE), 'utf8'));
  const watching = (outDir, after = () => {}) => {
    const seen = [];
    const proxy = new Proxy(db, {
      get(target, property) {
        if (property === 'batch') {
          return () => {
            const batch = target.batch();
            const commit = batch.commit.bind(batch);
            batch.commit = async () => {
              seen.push(read(outDir).status);
              const answer = await commit();
              after();
              return answer;
            };
            return batch;
          };
        }
        const value = target[property];
        return typeof value === 'function' ? value.bind(target) : value;
      },
    });
    return { proxy, seen };
  };
  // Written: pending during the write, "written" after; the directory and file are the operator's alone; no person in it.
  const out = path.join(work, 'written');
  const { proxy, seen } = watching(out);
  const written = await writeDistrictRecordWithReceipt({ outDir: out, db: proxy, profile: profileOf('receipt-isd'), project: PROJECT, completeness, fields });
  assert.equal(written.outcome, 'written');
  assert.deepEqual(seen, ['pending'], 'the receipt was there, pending, when the write was committed');
  const receipt = read(out);
  assert.deepEqual([receipt.kind, receipt.status, receipt.district, receipt.project, receipt.operator, receipt.documents],
    ['mathmaster-district-record-receipt', 'written', 'receipt-isd', PROJECT, 'Test Operator', ['districts/receipt-isd', 'districts/receipt-isd/settings/policy']]);
  assert.equal(fs.statSync(path.join(out, RECORD_RECEIPT_FILE)).mode & 0o777, 0o600);
  assert.equal(fs.statSync(out).mode & 0o777, 0o700);
  // Again: unchanged.
  const again = path.join(work, 'again');
  assert.equal((await writeDistrictRecordWithReceipt({ outDir: again, db, profile: profileOf('receipt-isd'), project: PROJECT, completeness, fields })).outcome, 'unchanged');
  assert.equal(read(again).status, 'unchanged');
  // Refused (another district has a record, and no completeness report): "not written", and why.
  const refused = path.join(work, 'refused');
  await assert.rejects(writeDistrictRecordWithReceipt({ outDir: refused, db, profile: profileOf('receipt-other-isd'), project: PROJECT, fields }), /Another district already has a record/);
  assert.deepEqual([read(refused).status, /No completeness report was given/.test(read(refused).why)], ['not written', true]);
  assert.equal((await db.doc('districts/receipt-other-isd').get()).exists, false);
  // Written, then the receipt cannot be completed: the error says it WAS written, and the receipt still says pending.
  const broken = path.join(work, 'broken');
  const failing = watching(broken, () => {
    fs.rmSync(path.join(broken, RECORD_RECEIPT_FILE));
    fs.mkdirSync(path.join(broken, RECORD_RECEIPT_FILE));
  });
  await assert.rejects(writeDistrictRecordWithReceipt({ outDir: broken, db: failing.proxy, profile: profileOf('receipt-third-isd'), project: PROJECT, completeness, fields }),
    (error) => error instanceof RecordWrittenButReceiptFailed && /The record was written, but its receipt could not be completed/.test(error.message));
  assert.equal((await db.doc('districts/receipt-third-isd').get()).exists, true, 'it was written');
  // The audit's N5: a write that lands and then answers DEADLINE_EXCEEDED is "written", read again, never "not written".
  const deadline = () => Object.assign(new Error('4 DEADLINE_EXCEEDED: Deadline exceeded'), { code: 4 });
  let committed = false;
  const ambiguous = (failReadsAfter) => new Proxy(db, {
    get(target, property) {
      if (property === 'batch') {
        return () => {
          const batch = target.batch();
          const commit = batch.commit.bind(batch);
          batch.commit = async () => { await commit(); committed = true; throw deadline(); };
          return batch;
        };
      }
      if (property === 'doc' && failReadsAfter) {
        return (place) => {
          const ref = target.doc(place);
          return new Proxy(ref, { get: (refTarget, key) => (key === 'get' ? async () => { if (committed) throw new Error('14 UNAVAILABLE'); return refTarget.get(); } : (typeof refTarget[key] === 'function' ? refTarget[key].bind(refTarget) : refTarget[key])) });
        };
      }
      const value = target[property];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  const landed = path.join(work, 'ambiguous-written');
  await assert.rejects(writeDistrictRecordWithReceipt({ outDir: landed, db: ambiguous(false), profile: profileOf('receipt-fourth-isd'), project: PROJECT, completeness, fields }),
    (error) => error instanceof RecordWrittenButReceiptFailed && /The record WAS written[\s\S]*DEADLINE_EXCEEDED/.test(error.message));
  assert.equal(read(landed).status, 'written');
  // Read again after the error: the receipt says what a comparison of values cannot tell (the re-attack of 6e60d81b).
  assert.equal(read(landed).decidedBy, READ_AGAIN_NOTE);
  committed = false;
  const blind = path.join(work, 'ambiguous-unknown');
  await assert.rejects(writeDistrictRecordWithReceipt({ outDir: blind, db: ambiguous(true), profile: profileOf('receipt-fifth-isd'), project: PROJECT, completeness, fields }),
    (error) => error instanceof RecordWrittenButReceiptFailed && /It is NOT KNOWN whether the record was written/.test(error.message));
  assert.equal(read(blind).status, 'unknown');
  // The re-check of c64d500b: not committed, DEADLINE_EXCEEDED, and something ELSE creates one of the two documents
  // before they are read again (neither written nor absent): "unknown", never "not written".
  const othersWrite = new Proxy(db, {
    get(target, property) {
      if (property === 'batch') {
        return () => {
          const batch = target.batch();
          batch.commit = async () => { await target.doc('districts/receipt-sixth-isd').set({ madeUp: 'by someone else' }); throw deadline(); };
          return batch;
        };
      }
      const value = target[property];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  // Not committed, DEADLINE_EXCEEDED, and both documents still absent, as they were: read again, "not written".
  const neverLanded = new Proxy(db, {
    get(target, property) {
      if (property === 'batch') {
        return () => {
          const batch = target.batch();
          batch.commit = async () => { throw deadline(); };
          return batch;
        };
      }
      const value = target[property];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  const notLanded = path.join(work, 'ambiguous-not-written');
  await assert.rejects(writeDistrictRecordWithReceipt({ outDir: notLanded, db: neverLanded, profile: profileOf('receipt-sixth-isd'), project: PROJECT, completeness, fields }), /DEADLINE_EXCEEDED/);
  assert.equal(read(notLanded).status, 'not written');
  assert.equal(read(notLanded).decidedBy, READ_AGAIN_NOTE);
  assert.equal((await db.doc('districts/receipt-sixth-isd').get()).exists, false);
  const meanwhile = path.join(work, 'ambiguous-changed-meanwhile');
  await assert.rejects(writeDistrictRecordWithReceipt({ outDir: meanwhile, db: othersWrite, profile: profileOf('receipt-sixth-isd'), project: PROJECT, completeness, fields }),
    (error) => error instanceof RecordWrittenButReceiptFailed && /neither written nor absent/.test(error.message));
  assert.equal(read(meanwhile).status, 'unknown');
  await db.doc('districts/receipt-sixth-isd').delete();
  // A refusal is certain: "not written", whatever the documents now hold.
  const refusedOut = path.join(work, 'refused-certain');
  await db.doc('districts/receipt-sixth-isd').set({ madeUp: 'differs from the profile' });
  await assert.rejects(writeDistrictRecordWithReceipt({ outDir: refusedOut, db, profile: profileOf('receipt-sixth-isd'), project: PROJECT, completeness, fields }), /A record is already there and differs/);
  assert.equal(read(refusedOut).status, 'not written');
  assert.equal(read(refusedOut).decidedBy, undefined, 'a refusal is certain: nothing was read again');
  await db.doc('districts/receipt-sixth-isd').delete();
  fs.rmSync(work, { recursive: true, force: true });
});

test('F1: with the rules\' flag not enforced, the real script refuses a second ACTIVE district (nothing written, the receipt "not written"); with it enforced, the same command writes it', async () => {
  const fixture = path.join(repoRoot, 'tests/platform/fixtures/madeUpDistrictProfile.json');
  const sound = { ...JSON.parse(fs.readFileSync(fixture, 'utf8')), id: 'records-f1-isd', name: 'Records F1 ISD' };
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'district-record-f1-'));
  const profileFile = path.join(work, 'profile.json');
  fs.writeFileSync(profileFile, JSON.stringify(sound));
  const script = (args) => spawnSync(process.execPath, ['scripts/write-district-record.mjs', ...args], { cwd: repoRoot, encoding: 'utf8', env: process.env });
  const completenessFile = path.join(work, 'completeness.json');
  fs.writeFileSync(completenessFile, JSON.stringify(await countAllCollections({ db, district: resolveDistrictProfile().id, project: PROJECT })));
  const dry = script(['--profile', profileFile, '--project', PROJECT]);
  assert.equal(dry.status, 0, dry.stderr);
  const fingerprint = new RegExp(`PLAN FINGERPRINT for project ${PROJECT}: ([0-9a-f]{16})`).exec(dry.stdout)[1];
  let receipts = 0;
  const execute = () => {
    const out = path.join(work, `receipt-${receipts += 1}`);
    return { ...script(['--profile', profileFile, '--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--plan', fingerprint, '--completeness', completenessFile,
      '--operator', 'Test Operator', '--out', out]), out };
  };
  const exists = async () => [(await db.doc(`districts/${sound.id}`).get()).exists, (await db.doc(`districts/${sound.id}/settings/policy`).get()).exists];
  try {
    for (const flag of [null, { enforced: false }, { enforced: 'true' }]) {
      if (flag === null) await db.doc(RULES_FLAG).delete(); // eslint-disable-line no-await-in-loop
      else await db.doc(RULES_FLAG).set(flag); // eslint-disable-line no-await-in-loop
      const refused = execute();
      assert.equal(refused.status, 1, `${JSON.stringify(flag)}: ${refused.stdout}`);
      assert.match(refused.stderr, /^REFUSED\. A second active district is refused while the rules do not keep districts apart: [^\n]*records-active-a, records-malformed already have active records, and /m);
      // records-active-b is suspended by the test above; a record marked active that fails its checks counts as active here.
      assert.doesNotMatch(refused.stderr, /records-active-b|records-setup|records-suspended|records-ended/);
      assert.match(refused.stderr, flag === null ? /platformFlags\/districtTenancy does not exist\./ : new RegExp(`platformFlags/districtTenancy\\.enforced is ${JSON.stringify(JSON.stringify(flag.enforced)).slice(1, -1)}\\.`));
      assert.match(refused.stderr, /The record of "records-f1-isd" is made active only once the rules' flag reads enforced \(scripts\/set-district-rules-flag\.mjs, step 6 of the January switch order\)\. Nothing was written\./);
      const receipt = JSON.parse(fs.readFileSync(path.join(refused.out, RECORD_RECEIPT_FILE), 'utf8'));
      assert.equal(receipt.status, 'not written');
      assert.deepEqual(await exists(), [false, false], 'nothing written'); // eslint-disable-line no-await-in-loop
    }
    // A record that is not active is written with the flag off (through the writer: the script writes active only).
    const setup = await writeDistrictRecord({
      db, profile: profileOf('records-f1-setup'), options: { status: 'setup' }, execute: true, project: PROJECT,
      completeness: await countAllCollections({ db, district: resolveDistrictProfile().id, project: PROJECT }),
    });
    assert.equal(setup.outcome, 'written');
    // The flag enforced: the same command writes it.
    await db.doc(RULES_FLAG).set({ enforced: true });
    const written = execute();
    assert.equal(written.status, 0, `${written.stdout}\n${written.stderr}`);
    assert.equal(JSON.parse(fs.readFileSync(path.join(written.out, RECORD_RECEIPT_FILE), 'utf8')).status, 'written');
    assert.deepEqual(await exists(), [true, true]);
  } finally {
    await db.doc(RULES_FLAG).set({ enforced: true });
    fs.rmSync(work, { recursive: true, force: true });
  }
});
