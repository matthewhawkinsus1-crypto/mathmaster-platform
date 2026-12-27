// CREATE FROM MY LESSON, FIRST SLICE, PATCH A: the three functions that call no model, the kill switch, the budget
// and the spend ledger (functions/lessonImportFunctions.js, lib/lessonImportStore.js, lib/aiSpend.js). No network,
// no key, no real Storage: Cloud Storage is stood in for, the database is the harness's in-memory one.
// The same decisions against the real database software, and the budget under concurrency:
// tests/integration/lessonImport (npm run test:lesson-import:emulator).

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { standInDistrictFeaturesForTest } from '../../functions/shared/districtFeatureGate.mjs';
import { DISTRICT_FEATURE_IDS } from '../../functions/shared/districtFeatures.mjs';
import { LESSON_IMPORT_LIMITS, monthDocId } from '../../functions/shared/aiLessonImportPolicy.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';
import { standInDistrictsFromTheList } from './helpers/districtsFromTheList.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

// R7 (knownDistrictsFromRecords on as shipped): nothing here holds a district's record, and these cases measure
// their own subject, not which districts are known: knownDistrictsFromRecords is stood in as off, by name, and
// every assertion is as it was (tests/platform/helpers/districtsFromTheList.mjs says where R7 as shipped is
// measured).
test.after(standInDistrictsFromTheList());

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));

const live = { db: null };
const Module = require('node:module');
const adminFirestore = functionsRequire('firebase-admin/firestore');
const loadModule = Module._load;
Module._load = function load(request, ...rest) {
  if (request === 'firebase-admin/firestore') return { ...adminFirestore, getFirestore: () => live.db };
  return loadModule.call(this, request, ...rest);
};
const backend = functionsRequire('./lessonImportFunctions.js');
const store = functionsRequire('./lib/lessonImportStore.js');
const spend = functionsRequire('./lib/aiSpend.js');
const { standInFilesForTest } = functionsRequire('./lib/lessonImportFiles.js');
// With requestDistrictFromAccount on (R2), the request wrapper reads a caller with no district label's own record
// (a teacher's staff record; a student's roster row and its class) through firebase-admin before the handler runs.
// Here it reads them from this test's database without counting them, as the shared harness does
// (helpers/wrappedFunctionsHarness.mjs, runOnce). With the switch off it reads nothing and these readers are never asked.
const { standInAccountRecordReaderForTest, standInRecordAnchorReaderForTest } = functionsRequire('./lib/districtRequest.js');
const standInWrapperReaders = (db) => {
  const restores = [
    standInAccountRecordReaderForTest(async (place) => db.peek(String(place))),
    standInRecordAnchorReaderForTest(async (place) => db.peek(String(place))),
  ];
  return () => restores.reverse().forEach((restore) => restore());
};
Module._load = loadModule;

const CURRENT = 'tx-desoto';
const NOW = Date.parse('2026-12-19T12:00:00Z');
const teacherAuth = { uid: 'uid-teacher', token: { role: 'teacher', email: 'teacher@example.org', email_verified: true } };
const otherTeacherAuth = { uid: 'uid-other', token: { role: 'teacher', email: 'other@example.org', email_verified: true } };
const studentAuth = { uid: 'uid-student', token: { role: 'student', studentId: 'u-ada' } };
const START = { course: 'algebra1', kind: 'classwork', contentType: 'application/pdf', sizeBytes: 5000, fileName: 'Unit 3.pdf', note: 'keep the word problems' };

// The harness's database makes ids like auto-1 and has no `create`; the real one makes 20 letters and digits and refuses to overwrite.
const realistic = (db) => {
  let drawn = 0;
  const ref = (docRef) => ({ ...docRef, create: async (data) => { if ((await docRef.get()).exists) throw new Error('ALREADY_EXISTS'); return docRef.set(data); } });
  return {
    ...db,
    collection: (name) => {
      const collection = db.collection(name);
      return { ...collection, doc: (id) => ref(collection.doc(id === undefined ? `Id${String((drawn += 1)).padStart(18, '0')}` : id)) };
    },
  };
};
const makeDb = (seed = {}) => {
  const base = documentDb(seed);
  const wrapped = realistic(base);
  wrapped.touches = base.touches;
  wrapped.dump = base.dump;
  return wrapped;
};
const stored = (db, docPath) => Object.fromEntries(db.dump())[docPath];
const storedPaths = (db) => db.dump().map(([docPath]) => docPath);
const record = (id, extra = {}) => ({
  district: CURRENT, teacherUid: 'uid-teacher', status: 'created', course: 'algebra1', kind: 'classwork', note: 'n',
  file: { path: `lessonImports/${CURRENT}/${id}/lesson.pdf`, contentType: 'application/pdf', maxBytes: 10485760 }, createdAtMs: NOW - 1000, expiresAtMs: NOW + 1000000, ...extra,
});
const ID = (n) => `import${String(n).padStart(14, '0')}`;

const fileLog = { signed: [], deleted: [], failDeleteFor: null };
const stand = {
  signUpload: async ({ path: objectPath, options }) => { fileLog.signed.push({ path: objectPath, options }); return `https://storage.example/upload/${objectPath}?sig=test`; },
  deleteObject: async (objectPath) => { if (fileLog.failDeleteFor === objectPath) throw new Error('storage is down'); fileLog.deleted.push(objectPath); },
};
const run = async (name, auth, data, { db = makeDb(), switchOn = true } = {}) => {
  live.db = db;
  fileLog.signed.length = 0; fileLog.deleted.length = 0; fileLog.failDeleteFor = null;
  const restoreFiles = standInFilesForTest(stand);
  const restoreSwitch = standInDistrictFeaturesForTest(switchOn ? { aiLessonImport: true } : { aiLessonImport: false });
  const restoreReaders = standInWrapperReaders(db);
  const before = { ...db.touches };
  try {
    const answered = await backend[name].run({ auth, data });
    return { answered, error: null, db, touched: { reads: db.touches.reads - before.reads, writes: db.touches.writes - before.writes } };
  } catch (error) {
    return { answered: null, error, db, touched: { reads: db.touches.reads - before.reads, writes: db.touches.writes - before.writes } };
  } finally {
    restoreReaders(); restoreFiles(); restoreSwitch();
  }
};

test('startLessonImport: a teacher gets one signed URL for one object under the district and the import id, and the record is made with the district and no email', async () => {
  const result = await run('startLessonImport', teacherAuth, START);
  assert.equal(result.error, null, result.error?.message);
  const { importId, uploadUrl, uploadExpiresAtMs, expiresAtMs } = result.answered;
  assert.match(importId, /^[A-Za-z0-9]{20}$/);
  assert.deepEqual(Object.keys(result.answered).sort(), ['expiresAtMs', 'importId', 'uploadExpiresAtMs', 'uploadUrl']);
  assert.equal(fileLog.signed.length, 1);
  assert.equal(fileLog.signed[0].path, `lessonImports/${CURRENT}/${importId}/lesson.pdf`);
  assert.equal(uploadUrl.includes(fileLog.signed[0].path), true);
  assert.equal(fileLog.signed[0].options.action, 'write');
  assert.equal(fileLog.signed[0].options.contentType, 'application/pdf');
  assert.equal(fileLog.signed[0].options.extensionHeaders['x-goog-content-length-range'], `0,${LESSON_IMPORT_LIMITS.maxFileBytes}`);
  assert.equal(uploadExpiresAtMs - Date.now() <= LESSON_IMPORT_LIMITS.signedUrlMs && uploadExpiresAtMs - Date.now() > LESSON_IMPORT_LIMITS.signedUrlMs - 60000, true, 'ten minutes');
  assert.equal(expiresAtMs - Date.now() > LESSON_IMPORT_LIMITS.retentionMs - 60000, true, 'kept thirty days');
  const saved = stored(result.db, `aiLessonImports/${importId}`);
  assert.equal(saved.district, CURRENT);
  assert.equal(saved.teacherUid, 'uid-teacher');
  assert.equal(saved.status, 'created');
  assert.deepEqual(saved.file, { path: fileLog.signed[0].path, contentType: 'application/pdf', maxBytes: LESSON_IMPORT_LIMITS.maxFileBytes });
  assert.doesNotMatch(JSON.stringify(saved), /@|teacher@example/, 'no email is kept');
});

test('startLessonImport: who is calling is checked first, then the district switch (with nothing read), then the kill switch', async () => {
  assert.equal((await run('startLessonImport', null, START)).error.code, 'unauthenticated');
  assert.equal((await run('startLessonImport', studentAuth, START)).error.code, 'permission-denied');
  const off = await run('startLessonImport', teacherAuth, START, { switchOn: false, db: makeDb({ 'platformSettings/aiKillSwitch': { allowed: false } }) });
  assert.equal(off.error.code, 'failed-precondition');
  assert.equal(off.error.message, 'This is not turned on for your district.', 'the district switch answers before the platform one');
  assert.deepEqual(off.touched, { reads: 0, writes: 0 });
  assert.equal(fileLog.signed.length, 0);
});

test('the kill switch: absent allows; false pauses; one that cannot be read, or is not true or false, refuses as unavailable (fails closed); nothing is written or signed on a refusal', async () => {
  const cases = [
    ['absent', makeDb(), null],
    ['allowed true', makeDb({ 'platformSettings/aiKillSwitch': { allowed: true } }), null],
    ['allowed false', makeDb({ 'platformSettings/aiKillSwitch': { allowed: false } }), 'failed-precondition'],
    ['not a boolean', makeDb({ 'platformSettings/aiKillSwitch': { allowed: 'yes' } }), 'unavailable'],
    ['no allowed field', makeDb({ 'platformSettings/aiKillSwitch': { note: 'x' } }), 'unavailable'],
  ];
  const unreadable = makeDb();
  const realCollection = unreadable.collection;
  unreadable.collection = (name) => {
    const collection = realCollection(name);
    return name === 'platformSettings' ? { ...collection, doc: () => ({ get: async () => { throw new Error('the database is unavailable'); } }) } : collection;
  };
  cases.push(['unreadable', unreadable, 'unavailable']);
  for (const [label, db, code] of cases) {
    const result = await run('startLessonImport', teacherAuth, START, { db });
    if (code === null) { assert.equal(result.error, null, `${label}: ${result.error?.message}`); continue; }
    assert.equal(result.error?.code, code, `${label}: ${result.error?.message}`);
    assert.equal(fileLog.signed.length, 0, label);
    assert.equal(result.touched.writes, 0, label);
  }
});

test('startLessonImport: a request that is not what it should be is refused before anything is read; a teacher holds at most five open imports', async () => {
  const bad = await run('startLessonImport', teacherAuth, { ...START, contentType: 'text/html' });
  assert.equal(bad.error.code, 'invalid-argument');
  assert.equal(bad.touched.reads, 0);
  const open = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`aiLessonImports/${ID(n)}`, record(ID(n))]));
  const full = await run('startLessonImport', teacherAuth, START, { db: makeDb(open) });
  assert.equal(full.error.code, 'failed-precondition');
  assert.match(full.error.message, /five lesson imports/);
  assert.equal(fileLog.signed.length, 0);
  // Discarded ones, other teachers' and other districts' do not count.
  const room = {
    ...Object.fromEntries([1, 2, 3, 4].map((n) => [`aiLessonImports/${ID(n)}`, record(ID(n))])),
    [`aiLessonImports/${ID(5)}`]: record(ID(5), { status: 'discarded' }),
    [`aiLessonImports/${ID(6)}`]: record(ID(6), { teacherUid: 'uid-other' }),
    [`aiLessonImports/${ID(7)}`]: record(ID(7), { district: 'another-district' }),
  };
  assert.equal((await run('startLessonImport', teacherAuth, START, { db: makeDb(room) })).error, null);
});

test('discardLessonImport: the owner deletes the file and the content; another teacher\'s, another district\'s and a missing import all answer the same not-found, and delete nothing', async () => {
  const seed = {
    [`aiLessonImports/${ID(1)}`]: record(ID(1)),
    [`aiLessonImports/${ID(2)}`]: record(ID(2), { district: 'another-district', file: { path: `lessonImports/another-district/${ID(2)}/lesson.pdf` } }),
  };
  for (const [label, auth, importId] of [['another teacher', otherTeacherAuth, ID(1)], ['another district', teacherAuth, ID(2)], ['missing', teacherAuth, ID(9)]]) {
    const result = await run('discardLessonImport', auth, { importId }, { db: makeDb(seed) });
    assert.equal(result.error?.code, 'not-found', label);
    assert.equal(result.error.message, 'That import was not found.', label);
    assert.deepEqual(fileLog.deleted, [], label);
    assert.equal(result.touched.writes, 0, label);
  }
  assert.equal((await run('discardLessonImport', teacherAuth, { importId: '../x' })).error.code, 'invalid-argument');
  assert.equal((await run('discardLessonImport', null, { importId: ID(1) })).error.code, 'unauthenticated');
  assert.equal((await run('discardLessonImport', studentAuth, { importId: ID(1) })).error.code, 'permission-denied');
  const done = await run('discardLessonImport', teacherAuth, { importId: ID(1) }, { db: makeDb(seed) });
  assert.deepEqual(done.answered, { discarded: true });
  assert.deepEqual(fileLog.deleted, [`lessonImports/${CURRENT}/${ID(1)}/lesson.pdf`]);
  const tombstone = stored(done.db, `aiLessonImports/${ID(1)}`);
  assert.equal(tombstone.status, 'discarded');
  assert.equal(tombstone.district, CURRENT);
  assert.doesNotMatch(JSON.stringify(tombstone), /note|file|course|kind|algebra/, 'none of the teacher\'s words or the file is left');
  // Twice is fine, and deletes nothing more.
  const again = await run('discardLessonImport', teacherAuth, { importId: ID(1) }, { db: done.db });
  assert.deepEqual(again.answered, { discarded: true });
  assert.deepEqual(fileLog.deleted, []);
});

test('discardLessonImport: a file that cannot be deleted leaves the import as it was, so the teacher can try again; and it does not wait for the district\'s switch', async () => {
  const db = makeDb({ [`aiLessonImports/${ID(1)}`]: record(ID(1)) });
  live.db = db;
  fileLog.failDeleteFor = `lessonImports/${CURRENT}/${ID(1)}/lesson.pdf`;
  const restoreFiles = standInFilesForTest(stand);
  const restoreSwitch = standInDistrictFeaturesForTest({ aiLessonImport: false });
  const restoreReaders = standInWrapperReaders(db);
  try {
    await assert.rejects(backend.discardLessonImport.run({ auth: teacherAuth, data: { importId: ID(1) } }), /storage is down/);
    assert.equal(stored(db, `aiLessonImports/${ID(1)}`).status, 'created');
    fileLog.failDeleteFor = null;
    const retried = await backend.discardLessonImport.run({ auth: teacherAuth, data: { importId: ID(1) } });
    assert.deepEqual(retried, { discarded: true }, 'with the switch off');
  } finally { restoreReaders(); restoreFiles(); restoreSwitch(); }
});

test('purge: only the district\'s own expired imports go, file then record; one that fails is counted and does not stop the rest', async () => {
  const expired = (id, extra = {}) => record(id, { expiresAtMs: NOW - 5000, ...extra });
  const seed = {
    [`aiLessonImports/${ID(1)}`]: expired(ID(1)),
    [`aiLessonImports/${ID(2)}`]: expired(ID(2)),
    [`aiLessonImports/${ID(3)}`]: record(ID(3)),
    [`aiLessonImports/${ID(4)}`]: expired(ID(4), { district: 'another-district', file: { path: `lessonImports/another-district/${ID(4)}/lesson.pdf` } }),
    [`aiLessonImports/${ID(5)}`]: expired(ID(5), { status: 'discarded', file: undefined }),
  };
  const db = makeDb(seed);
  const deleted = [];
  const files = { deleteObject: async (objectPath) => { if (objectPath.includes(ID(2))) throw new Error('gone wrong'); deleted.push(objectPath); } };
  const summary = await store.purgeExpiredImports({ db, files, district: CURRENT, nowMs: NOW });
  assert.deepEqual(summary, { purged: 2, failed: 1 });
  assert.deepEqual(deleted, [`lessonImports/${CURRENT}/${ID(1)}/lesson.pdf`]);
  assert.deepEqual(storedPaths(db).sort(), [`aiLessonImports/${ID(2)}`, `aiLessonImports/${ID(3)}`, `aiLessonImports/${ID(4)}`].sort());
});

test('purgeExpiredLessonImports is a scheduled job that runs whatever the district\'s switch says', async () => {
  const db = makeDb({ [`aiLessonImports/${ID(1)}`]: record(ID(1), { expiresAtMs: 1 }) });
  live.db = db;
  fileLog.deleted.length = 0;
  const restoreFiles = standInFilesForTest(stand);
  const restoreSwitch = standInDistrictFeaturesForTest({ aiLessonImport: false });
  try {
    await backend.purgeExpiredLessonImports.run({});
    assert.equal(storedPaths(db).length, 0);
    assert.deepEqual(fileLog.deleted, [`lessonImports/${CURRENT}/${ID(1)}/lesson.pdf`]);
  } finally { restoreFiles(); restoreSwitch(); }
});

test('the budget: absent is the fixed default; a document that cannot be read or is not a whole number refuses as unavailable (fails closed)', async () => {
  const { DEFAULT_MONTHLY_BUDGET_MICROS } = await import('../../functions/shared/aiLessonImportPolicy.mjs');
  assert.equal(await spend.readMonthlyBudgetMicros(makeDb(), CURRENT), DEFAULT_MONTHLY_BUDGET_MICROS);
  assert.equal(await spend.readMonthlyBudgetMicros(makeDb({ [`aiUsageBudgets/${CURRENT}`]: { monthlyBudgetMicros: 1234 } }), CURRENT), 1234);
  assert.equal(await spend.readMonthlyBudgetMicros(makeDb({ [`aiUsageBudgets/${CURRENT}`]: { monthlyBudgetMicros: 0 } }), CURRENT), 0);
  for (const bad of ['10', -1, 1.5, null, undefined, Number.NaN]) {
    await assert.rejects(spend.readMonthlyBudgetMicros(makeDb({ [`aiUsageBudgets/${CURRENT}`]: { monthlyBudgetMicros: bad } }), CURRENT), (error) => error.code === 'unavailable', String(bad));
  }
  const unreadable = makeDb();
  const realCollection = unreadable.collection;
  unreadable.collection = (name) => (name === 'aiUsageBudgets' ? { doc: () => ({ get: async () => { throw new Error('down'); } }) } : realCollection(name));
  await assert.rejects(spend.readMonthlyBudgetMicros(unreadable, CURRENT), (error) => error.code === 'unavailable');
});

test('reserve then settle: a reservation that does not fit is refused and changes nothing; settling moves it to what was spent and writes one ledger line with the district and no email', async () => {
  const db = makeDb({ [`aiUsageBudgets/${CURRENT}`]: { monthlyBudgetMicros: 1000 } });
  const stamp = (place, data) => data;
  const first = await spend.reserveAiSpend({ db, stamp, district: CURRENT, uid: 'uid-teacher', part: 'import', maxMicros: 600, nowMs: NOW });
  const monthPath = `aiUsageMonths/${monthDocId(CURRENT, NOW)}`;
  assert.deepEqual(stored(db, monthPath), { district: CURRENT, reservedMicros: 600, settledMicros: 0 });
  await assert.rejects(spend.reserveAiSpend({ db, stamp, district: CURRENT, uid: 'uid-teacher', part: 'import', maxMicros: 401, nowMs: NOW }), (error) => error.code === 'resource-exhausted');
  assert.equal(stored(db, monthPath).reservedMicros, 600, 'a refusal changes nothing');
  await spend.reserveAiSpend({ db, stamp, district: CURRENT, uid: 'uid-teacher', part: 'import', maxMicros: 400, nowMs: NOW });
  assert.equal(stored(db, monthPath).reservedMicros, 1000);
  await spend.settleAiSpend({ db, stamp, reservation: first, actualMicros: 250, outcome: 'ok', tier: 'large', tokensIn: 100, tokensOut: 50 });
  assert.deepEqual(stored(db, monthPath), { district: CURRENT, reservedMicros: 400, settledMicros: 250 });
  const line = stored(db, `aiUsageLedger/${first.ledgerId}`);
  assert.deepEqual(line, {
    district: CURRENT, part: 'import', tier: 'large', tokensIn: 100, tokensOut: 50, tokensCached: 0, costMicros: 250, reservedMicros: 600, outcome: 'ok', teacherUid: 'uid-teacher', monthId: monthDocId(CURRENT, NOW), atMs: NOW,
  });
  assert.doesNotMatch(JSON.stringify(line), /@/);
  // 250 spent and 400 still held leave 350 of the 1000: 351 is refused, 350 fits.
  await assert.rejects(spend.reserveAiSpend({ db, stamp, district: CURRENT, uid: 'uid-teacher', part: 'import', maxMicros: 351, nowMs: NOW }), (error) => error.code === 'resource-exhausted');
  const last = await spend.reserveAiSpend({ db, stamp, district: CURRENT, uid: 'uid-teacher', part: 'import', maxMicros: 350, nowMs: NOW });
  // A failure that never reached the provider settles to nothing, and the room it held comes back.
  await spend.settleAiSpend({ db, stamp, reservation: last, actualMicros: 0, outcome: 'failed' });
  assert.deepEqual(stored(db, monthPath), { district: CURRENT, reservedMicros: 400, settledMicros: 250 });
  assert.equal(stored(db, `aiUsageLedger/${last.ledgerId}`).costMicros, 0);
});

test('a reservation settles once: a second settle changes nothing, neither the month\'s totals nor the ledger', async () => {
  const db = makeDb({ [`aiUsageBudgets/${CURRENT}`]: { monthlyBudgetMicros: 10000 } });
  const stamp = (place, data) => data;
  const reservation = await spend.reserveAiSpend({ db, stamp, district: CURRENT, uid: 'uid-teacher', part: 'import', maxMicros: 600, nowMs: NOW });
  const monthPath = `aiUsageMonths/${monthDocId(CURRENT, NOW)}`;
  await spend.settleAiSpend({ db, stamp, reservation, actualMicros: 250, outcome: 'ok', tier: 'large', tokensIn: 10, tokensOut: 5 });
  const after = JSON.stringify(db.dump());
  assert.deepEqual(stored(db, monthPath), { district: CURRENT, reservedMicros: 0, settledMicros: 250 });
  await assert.rejects(spend.settleAiSpend({ db, stamp, reservation, actualMicros: 250, outcome: 'ok' }), (error) => error.code === 'failed-precondition' && /already settled/.test(error.message));
  assert.equal(JSON.stringify(db.dump()), after, 'the database is exactly as it was after the first settle');
  // And a second reservation held at the same time is not given back by the first one\'s repeat.
  const other = await spend.reserveAiSpend({ db, stamp, district: CURRENT, uid: 'uid-teacher', part: 'import', maxMicros: 400, nowMs: NOW });
  await assert.rejects(spend.settleAiSpend({ db, stamp, reservation, actualMicros: 1, outcome: 'ok' }));
  assert.deepEqual(stored(db, monthPath), { district: CURRENT, reservedMicros: 400, settledMicros: 250 }, `what ${other.ledgerId} holds is still held`);
});

test('nothing in this slice reaches an AI provider or the network, and nothing in src/ can see the server-only switch', () => {
  for (const file of ['functions/lessonImportFunctions.js', 'functions/lib/lessonImportStore.js', 'functions/lib/aiSpend.js', 'functions/lib/lessonImportFiles.js', 'functions/shared/aiLessonImportPolicy.mjs']) {
    const source = readFileSync(path.join(repoRoot, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(source, /assignmentAi|openai|gemini|\bfetch\(|require\(["']https?["']\)|api\.openai/i, file);
  }
  assert.ok(!DISTRICT_FEATURE_IDS.includes('aiLessonImport'), 'the browser\'s switch table does not carry it');
  const walk = (dir) => readdirSync(path.join(repoRoot, dir), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`]));
  const offenders = walk('src').filter((file) => /\.(jsx?|mjs)$/.test(file) && /districtServerFeatures|aiLessonImport/.test(readFileSync(path.join(repoRoot, file), 'utf8')));
  assert.deepEqual(offenders, []);
});
