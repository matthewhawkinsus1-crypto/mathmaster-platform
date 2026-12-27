// THE REQUEST'S DISTRICT SURVIVES WHAT THE CALLABLES DO, AGAINST THE REAL
// DATABASE LIBRARY (docs/plans/2026-12-11-callers-district-design.md, piece 1).
//
// ask() reads the district the request wrapper decided, kept in
// the guard's AsyncLocalStorage, with the switch on through the test hook.
// Inside a request it is asked after each pattern the platform's code uses:
// plain awaits, a Firestore transaction (every attempt, including one the
// library retries), a batched write, Promise.all, setTimeout and setImmediate,
// a BulkWriter's callbacks, an event listener, and a nested wrapped call.
//
// So the answer cannot be today's by accident, two kinds of request carry
// something today's answer never is:
//   - a callable whose caller's own record names a district the platform does
//     not know: inside the request every ask is REFUSED (outside, today's
//     answer is the current district);
//   - triggers of two made-up districts at once: each keeps its own.
// And the one way the request is lost: work started before it (a timer set
// outside any request) runs as no request, with today's answer.
//
//   npm run test:district-guard:emulator

import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD, requestDistrict, standInDistrictProfilesForTest } from '../../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { standInClaimNotRequired, standInOver } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured). Every switch a case here
// stands in is stood in over that (standInOver), so "as shipped" in this file is as release R2 shipped.
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-guard';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator (npm run test:district-guard:emulator).');
assert.match(PROJECT, /^demo-/);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore(initializeApp({ projectId: PROJECT }, 'request-district-context'));
const { standInAccountRecordReaderForTest, withCallerDistrict, withRecordDistrict } = functionsRequire('./lib/districtRequest.js');

const CURRENT = resolveDistrictProfile().id;
// Districts only the records name: the request's district can come from nowhere else.
const MINE = 'context-district-mine';
const THEIRS = 'context-district-theirs';
const REFUSED = 'refused';
/** ask(), or "refused". */
const ask = () => {
  try {
    return requestDistrict();
  } catch (error) {
    assert.equal(error.code, 'permission-denied');
    return REFUSED;
  }
};
const snapshot = (data) => ({ exists: true, data: () => data });
/** A trigger's event on a record of `district`, running `handler` under withRecordDistrict. */
// A trigger of a record naming a district runs, with the switch on, only for a district the server knows:
// for the triggers (and only for them: the callable's caller names a district the server does not know),
// the made-up districts are stood in.
const KNOWN_FOR_TRIGGERS = Object.fromEntries([MINE, THEIRS].map((id) => [id, { name: id, shortName: id, state: 'TX' }]));
let triggersRunning = 0;
const asTrigger = async (district, handler) => {
  if (triggersRunning === 0) standInDistrictProfilesForTest(KNOWN_FOR_TRIGGERS);
  triggersRunning += 1;
  try {
    return await withRecordDistrict('probe', handler)({ data: { before: snapshot({}), after: snapshot({ [DISTRICT_FIELD]: district }) } });
  } finally {
    triggersRunning -= 1;
    if (triggersRunning === 0) standInDistrictProfilesForTest(null);
  }
};
const teacher = (email) => ({ uid: email, token: { role: 'teacher', email } });
const later = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const loadTimeEmitter = new EventEmitter();
const heardByLoadTimeListener = [];
loadTimeEmitter.on('ping', () => { heardByLoadTimeListener.push(ask()); });

let restore = () => {};
test.before(async () => {
  const response = await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.equal(response.status, 200);
  // A staff record naming a district the platform does not know: the request is flagged, and every ask in it refused.
  const records = { 'teacherDirectory/unknown@context.test': { [DISTRICT_FIELD]: MINE } };
  const restoreSwitches = standInOver({ requestDistrictFromAccount: true });
  const restoreReader = standInAccountRecordReaderForTest(async (documentPath) => records[documentPath] ?? null);
  restore = () => { restoreReader(); restoreSwitches(); };
});
test.after(() => restore());

/** The patterns, each asking ask() where it ends up running. */
const patterns = async () => {
  const seen = { start: ask() };
  await later(5);
  seen.afterAwait = ask();

  const ref = db.doc(`contextProbe/${seen.start}-${Math.random().toString(36).slice(2)}`);
  const attempts = [];
  await db.runTransaction(async (transaction) => {
    attempts.push(ask());
    await transaction.get(ref);
    if (attempts.length === 1) {
      const retry = new Error('made-up contention: the library retries this attempt');
      retry.code = 10;
      throw retry;
    }
    transaction.set(ref, { by: ask() });
  });
  seen.committedBy = (await ref.get()).data().by;
  seen.transactionAttempts = attempts;
  seen.afterTransaction = ask();

  const batch = db.batch();
  batch.set(db.doc(`contextProbe/${seen.start}-batch`), { n: 1 });
  await batch.commit();
  seen.afterBatch = ask();

  seen.promiseAll = await Promise.all([1, 2, 3].map(async (n) => { await db.doc(`contextProbe/${seen.start}`).get(); await later(n); return ask(); }));
  seen.setTimeout = await new Promise((resolve) => { setTimeout(() => resolve(ask()), 3); });
  seen.setImmediate = await new Promise((resolve) => { setImmediate(() => resolve(ask())); });

  const bulkSeen = [];
  const writer = db.bulkWriter();
  writer.onWriteResult(() => { bulkSeen.push(ask()); });
  writer.set(db.doc(`contextProbe/${seen.start}-bulk`), { n: 1 });
  await writer.close();
  seen.bulkWriterCallback = bulkSeen;

  seen.nested = await withCallerDistrict('inner', () => ask())({ auth: teacher('someone@context.test'), data: {} });
  seen.afterNested = ask();

  loadTimeEmitter.emit('ping');
  seen.loadTimeListener = heardByLoadTimeListener.pop();
  return seen;
};

const everywhere = (value) => ({
  start: value,
  afterAwait: value,
  transactionAttempts: [value, value],
  committedBy: value,
  afterTransaction: value,
  afterBatch: value,
  promiseAll: [value, value, value],
  setTimeout: value,
  setImmediate: value,
  bulkWriterCallback: [value],
  // A wrapped call inside a request keeps the OUTER request (runWithDistrictRequest).
  nested: value,
  afterNested: value,
  // An event listener runs in the context of whoever emits, even one registered at load time.
  loadTimeListener: value,
});

test('a callable: inside the request every pattern still carries it (here: a caller whose own record names an unknown district, refused at every ask)', async () => {
  assert.notEqual(ask(), REFUSED, 'outside the request, today\'s answer');
  const seen = await withCallerDistrict('probe', patterns)({ auth: teacher('unknown@context.test'), data: {} });
  assert.deepEqual(seen, everywhere(REFUSED));
});

test('two triggers of two districts at once: each keeps its own district through every pattern, including a retried transaction', async () => {
  const [mine, theirs] = await Promise.all([asTrigger(MINE, patterns), asTrigger(THEIRS, patterns)]);
  assert.deepEqual(mine, everywhere(MINE));
  assert.deepEqual(theirs, everywhere(THEIRS));
});

test('where the request is LOST: a timer set outside any request runs as no request, with today\'s answer, even while a request is running', async () => {
  let heardByOutsideTimer = null;
  const outsideTimer = new Promise((resolve) => { setTimeout(() => { heardByOutsideTimer = ask(); resolve(); }, 20); });
  const inside = await asTrigger(MINE, async () => { await outsideTimer; return ask(); });
  assert.equal(inside, MINE);
  assert.equal(heardByOutsideTimer, CURRENT);
});
