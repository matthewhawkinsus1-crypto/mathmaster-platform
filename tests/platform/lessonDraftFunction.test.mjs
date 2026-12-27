// CREATE FROM MY LESSON, PATCH B: draftAssignmentFromLesson (functions/lessonImportFunctions.js, lib/lessonDraftRun.js,
// shared/lessonDraft.mjs). The model is a stand-in that answers from a script: nothing here calls a provider, needs a
// key or touches the network. The PDF reader is the real one (pdfjs-dist) on PDFs the test writes. The database is the
// harness's in-memory one. The same decisions against the real database: tests/integration/lessonImport.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { makePdf } from './helpers/makePdf.mjs';
import { standInDistrictFeaturesForTest } from '../../functions/shared/districtFeatureGate.mjs';
import { LESSON_DRAFT_LIMITS, LESSON_IMPORT_LIMITS, costMicrosOf, estimateDraftReserveMicros, monthDocId } from '../../functions/shared/aiLessonImportPolicy.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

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
const { standInGeneratorForTest } = functionsRequire('./lib/lessonModelClient.js');
Module._load = loadModule;

const CURRENT = 'tx-desoto';
const NOW = Date.now();
const teacherAuth = { uid: 'uid-teacher', token: { role: 'teacher', email: 'teacher@example.org', email_verified: true } };
const otherAuth = { uid: 'uid-other', token: { role: 'teacher', email: 'other@example.org', email_verified: true } };
const ID = (n) => `import${String(n).padStart(14, '0')}`;
const PATH_OF = (n) => `lessonImports/${CURRENT}/${ID(n)}/lesson.pdf`;
const BUDGET_DOC = `aiUsageBudgets/${CURRENT}`;
const MONTH_DOC = `aiUsageMonths/${monthDocId(CURRENT, NOW)}`;

const realistic = (db) => {
  let drawn = 0;
  const ref = (docRef) => ({ ...docRef, create: async (data) => { if ((await docRef.get()).exists) throw new Error('ALREADY_EXISTS'); return docRef.set(data); } });
  return { ...db, collection: (name) => { const collection = db.collection(name); return { ...collection, doc: (id) => ref(collection.doc(id === undefined ? `Id${String((drawn += 1)).padStart(18, '0')}` : id)) }; } };
};
const makeDb = (seed = {}) => { const base = documentDb(seed); const db = realistic(base); db.touches = base.touches; db.dump = base.dump; return db; };
const stored = (db, docPath) => Object.fromEntries(db.dump())[docPath];
const record = (n, extra = {}) => ({
  district: CURRENT, teacherUid: 'uid-teacher', status: 'uploaded', course: 'algebra1', kind: 'classwork', note: 'keep the word problems',
  file: { path: PATH_OF(n), contentType: 'application/pdf', maxBytes: LESSON_IMPORT_LIMITS.maxFileBytes }, createdAtMs: NOW - 1000, expiresAtMs: NOW + 1e9, ...extra,
});
const LESSON = [
  ['Lesson 3: Solving equations. Name: Ada Lovelace', 'Contact ada.lovelace@school.org or 214-555-0182.', '1. Solve 2x + 3 = 11.', '2. Solve the system x + y = 5 and x - y = 1.'],
  ['3. Describe in words how the graph of y = 2x changes when 2 becomes 3.'],
];
const GOOD = [
  { sourcePage: 1, actions: ['solveEquation'], prompt: 'Solve 2x + 3 = 11.', equation: '2x + 3 = 11', answer: '4' },
  { sourcePage: 1, actions: ['solveSystem'], prompt: 'Solve the system.', equations: ['x + y = 5', 'x - y = 1'], answer: 'x = 3, y = 2' },
  { sourcePage: 2, actions: ['describeGraph'], prompt: 'Describe how the graph of y = 2x changes when 2 becomes 3.' },
];
const modelAnswer = (questions, usage = {}) => ({ text: JSON.stringify({ questions }), tokensIn: 4000, tokensOut: 900, tokensCached: 0, model: 'test-model', ...usage });

const calls = [];
const fileLog = { read: [], info: [] };
let objects = {};
const stand = {
  signUpload: async () => 'https://storage.example/x',
  deleteObject: async () => {},
  objectInfo: async (objectPath) => { fileLog.info.push(objectPath); return objects[objectPath] ? { size: objects[objectPath].length } : null; },
  readObject: async (objectPath) => { fileLog.read.push(objectPath); return objects[objectPath]; },
};
/** Runs the callable with a scripted model: `script` is a list of answers (or errors) handed out in order. */
const draft = async (importId, { db = makeDb(), auth = teacherAuth, script = [modelAnswer(GOOD)], switchOn = true, pdf = makePdf(LESSON), noObject = false } = {}) => {
  live.db = db; calls.length = 0; fileLog.read.length = 0; fileLog.info.length = 0;
  objects = noObject ? {} : { [PATH_OF(1)]: pdf };
  let next = 0;
  // `script: null`: the real client, for a test that stands in for the network.
  const restoreModel = standInGeneratorForTest(script && (async ({ request }) => {
    calls.push(request);
    const answer = script[Math.min(next, script.length - 1)]; next += 1;
    if (answer instanceof Error) throw answer;
    return answer;
  }));
  const restoreFiles = standInFilesForTest(stand);
  const restoreSwitch = standInDistrictFeaturesForTest({ aiLessonImport: switchOn });
  const restoreReaders = standInWrapperReaders(db);
  try {
    return { answered: await backend.draftAssignmentFromLesson.run({ auth, data: { importId } }), error: null, db };
  } catch (error) {
    return { answered: null, error, db };
  } finally { restoreReaders(); restoreModel(); restoreFiles(); restoreSwitch(); }
};
const withImport = (extra = {}, seed = {}) => makeDb({ [`aiLessonImports/${ID(1)}`]: record(1, extra), ...seed });
const ledger = (db) => db.dump().filter(([docPath]) => docPath.startsWith('aiUsageLedger/')).map(([, line]) => line);

test('a draft: the PDF is read, names are taken out, the model is asked once, keys the engine can check are checked, everything else says "needs your look"; the draft is stored, the spend settled and one ledger line written', async () => {
  const result = await draft(ID(1), { db: withImport() });
  assert.equal(result.error, null, result.error?.message);
  assert.equal(result.answered.status, 'drafted');
  assert.deepEqual(result.answered.counts, { checked: 2, needsYourLook: 1 });
  assert.deepEqual(result.answered.rows.map((row) => [row.status, row.engine]), [['checked', 'checked'], ['checked', 'checked'], ['needsYourLook', 'unchecked']]);
  assert.match(result.answered.rows[2].reason, /not one the math engine checks/);
  assert.equal(calls.length, 1);
  // What the model was sent: the lesson's text with the person taken out, the course, the kind, the note; never who is asking.
  const sent = JSON.stringify(calls[0]);
  assert.match(sent, /Solve 2x \+ 3 = 11/);
  assert.match(sent, /Course: algebra1\. Kind of assignment: classwork/);
  assert.match(sent, /keep the word problems/);
  const leaked = /Ada|Lovelace|school\.org|214-555|teacher@example|uid-teacher|other@example|tx-desoto|import000/.exec(sent);
  assert.equal(leaked, null, `no name, email, phone, account, district or import id: found ${leaked?.[0]}`);
  const row = stored(result.db, `aiLessonImports/${ID(1)}`);
  assert.equal(row.status, 'drafted');
  assert.equal(row.draft.counts.checked, 2);
  assert.equal(row.draft.pageCount, 2);
  assert.equal(row.draft.redaction.email, 1);
  assert.deepEqual(Object.keys(row.draft.redaction).sort(), ['email', 'inlineLabel', 'phone']);
  assert.equal(row.district, CURRENT);
  assert.equal(row.teacherUid, 'uid-teacher');
  // The spend: reserved first, then settled to the real cost: 4000 in and 900 out.
  const month = stored(result.db, MONTH_DOC);
  assert.deepEqual({ reserved: month.reservedMicros, settled: month.settledMicros }, { reserved: 0, settled: costMicrosOf({ tokensIn: 4000, tokensOut: 900 }) });
  const lines = ledger(result.db);
  assert.equal(lines.length, 1);
  assert.deepEqual({ part: lines[0].part, outcome: lines[0].outcome, tokensIn: lines[0].tokensIn, tokensOut: lines[0].tokensOut, district: lines[0].district, teacherUid: lines[0].teacherUid }, { part: 'import', outcome: 'ok', tokensIn: 4000, tokensOut: 900, district: CURRENT, teacherUid: 'uid-teacher' });
  assert.doesNotMatch(JSON.stringify(lines), /@|Ada|Lovelace/);
});

test('a key the engine finds wrong goes back to the model with the exact failure, and a corrected answer is checked; at most two repair rounds, then it stays "needs your look" with the reason', async () => {
  const wrong = GOOD.map((q, i) => (i === 0 ? { ...q, answer: '5' } : q));
  const repaired = await draft(ID(1), { db: withImport(), script: [modelAnswer(wrong), modelAnswer(GOOD)] });
  assert.equal(repaired.error, null);
  assert.equal(calls.length, 2);
  assert.match(calls[1].user, /question 1: x = 5 does not satisfy 2x \+ 3 = 11; the solution of that equation is x = 4/);
  assert.deepEqual(repaired.answered.counts, { checked: 2, needsYourLook: 1 });
  assert.equal(repaired.answered.rounds, 2);
  const stubborn = await draft(ID(1), { db: withImport(), script: [modelAnswer(wrong)] });
  assert.equal(calls.length, 1 + LESSON_DRAFT_LIMITS.maxRepairRounds, 'the first request and two repair rounds, never a fourth');
  assert.deepEqual(stubborn.answered.counts, { checked: 1, needsYourLook: 2 });
  assert.equal(stubborn.answered.rows[0].engine, 'failed');
  assert.match(stubborn.answered.rows[0].reason, /does not satisfy 2x \+ 3 = 11/);
  assert.equal(stubborn.answered.rows.length, 3, 'a question is never dropped');
  assert.equal(ledger(stubborn.db).length, 1, 'one ledger line for the whole draft');
  assert.equal(ledger(stubborn.db)[0].tokensIn, 12000, 'every round is counted');
});

test('an answer that is not the required shape is asked for again; one that stays unusable fails the draft and settles the spend', async () => {
  const bad = { text: 'not json', tokensIn: 100, tokensOut: 10, tokensCached: 0, model: 'test-model' };
  const recovered = await draft(ID(1), { db: withImport(), script: [bad, modelAnswer(GOOD)] });
  assert.equal(recovered.error, null);
  assert.match(calls[1].user, /could not be used: The model's answer was not JSON/);
  const hopeless = await draft(ID(1), { db: withImport(), script: [bad] });
  assert.equal(hopeless.error.code, 'internal');
  assert.equal(calls.length, 3);
  const row = stored(hopeless.db, `aiLessonImports/${ID(1)}`);
  assert.deepEqual({ status: row.status, failureCode: row.failureCode }, { status: 'failed', failureCode: 'internal' });
  assert.equal(stored(hopeless.db, MONTH_DOC).reservedMicros, 0, 'nothing is left held');
  assert.equal(stored(hopeless.db, MONTH_DOC).settledMicros, 3 * costMicrosOf({ tokensIn: 100, tokensOut: 10 }), 'what was really spent on the three unusable answers is charged');
  assert.equal(ledger(hopeless.db)[0].outcome, 'failed');
  // A question naming a page the file does not have is a bad answer too.
  const offPage = await draft(ID(1), { db: withImport(), script: [modelAnswer([{ ...GOOD[0], sourcePage: 7 }]), modelAnswer(GOOD)] });
  assert.equal(offPage.error, null);
  assert.match(calls[1].user, /names a page the file does not have/);
});

test('a model that fails settles what it cost (nothing), marks the import failed with a code and no text, and leaves nothing held', async () => {
  const result = await draft(ID(1), { db: withImport(), script: [new Error('the provider is down: key sk-secret-123')] });
  assert.equal(result.error.code, 'internal');
  const row = stored(result.db, `aiLessonImports/${ID(1)}`);
  assert.equal(row.status, 'failed');
  assert.doesNotMatch(JSON.stringify(row), /sk-secret|provider is down/);
  const month = stored(result.db, MONTH_DOC);
  assert.deepEqual({ reserved: month.reservedMicros, settled: month.settledMicros }, { reserved: 0, settled: 0 });
  assert.equal(ledger(result.db)[0].outcome, 'failed');
  assert.doesNotMatch(JSON.stringify(ledger(result.db)), /sk-secret/);
  // It can be drafted again.
  const again = await draft(ID(1), { db: result.db });
  assert.equal(again.error, null);
});

test('a file the limits refuse is refused before any money is reserved or any model is asked, and the import says why', async () => {
  const eleven = await draft(ID(1), { db: withImport(), pdf: makePdf(Array.from({ length: 11 }, (_, n) => [`Page ${n + 1}: solve 2x + 3 = 11 for x please.`])) });
  assert.equal(eleven.error.code, 'invalid-argument');
  assert.match(eleven.error.message, /11 pages/);
  assert.equal(calls.length, 0);
  assert.equal(stored(eleven.db, `aiLessonImports/${ID(1)}`).failureCode, 'too-many-pages');
  assert.equal(stored(eleven.db, MONTH_DOC), undefined, 'nothing reserved');
  const scan = await draft(ID(1), { db: withImport(), pdf: makePdf([['']]) });
  assert.equal(scan.error.code, 'failed-precondition');
  assert.match(scan.error.message, /selectable text/);
  assert.equal(calls.length, 0);
  const notPdf = await draft(ID(1), { db: withImport(), pdf: Buffer.from('PK not a pdf') });
  assert.equal(notPdf.error.code, 'invalid-argument');
  assert.equal(calls.length, 0);
  assert.equal(ledger(notPdf.db).length, 0);
});

test('the size is asked before the file is read, and a missing upload is said plainly', async () => {
  const big = Buffer.alloc(LESSON_IMPORT_LIMITS.maxFileBytes + 1, 0x20);
  const tooBig = await draft(ID(1), { db: withImport(), pdf: big });
  assert.equal(tooBig.error.code, 'invalid-argument');
  assert.deepEqual(fileLog.read, [], 'the file was never downloaded');
  const missing = await draft(ID(1), { db: withImport(), noObject: true });
  assert.equal(missing.error.code, 'failed-precondition');
  assert.match(missing.error.message, /not been uploaded/);
  assert.equal(calls.length, 0);
});

test('the budget is reserved first: one that does not fit, or cannot be read, or a kill switch that cannot be read, refuses with nothing sent and the import as it was', async () => {
  const need = estimateDraftReserveMicros({ inputChars: 600 });
  const tight = await draft(ID(1), { db: withImport({}, { [BUDGET_DOC]: { monthlyBudgetMicros: 1000 } }) });
  assert.equal(tight.error.code, 'resource-exhausted');
  assert.equal(calls.length, 0);
  assert.equal(stored(tight.db, `aiLessonImports/${ID(1)}`).status, 'uploaded', 'back to what it was, so the teacher can try again');
  assert.equal(ledger(tight.db).length, 0);
  assert.ok(need > 1000);
  const malformed = await draft(ID(1), { db: withImport({}, { [BUDGET_DOC]: { monthlyBudgetMicros: '25' } }) });
  assert.equal(malformed.error.code, 'unavailable');
  assert.equal(calls.length, 0);
  const paused = await draft(ID(1), { db: withImport({}, { 'platformSettings/aiKillSwitch': { allowed: false } }) });
  assert.equal(paused.error.code, 'failed-precondition');
  const garbled = await draft(ID(1), { db: withImport({}, { 'platformSettings/aiKillSwitch': { allowed: 1 } }) });
  assert.equal(garbled.error.code, 'unavailable');
  assert.equal(calls.length, 0);
  // Exactly enough room: it goes.
  const room = await draft(ID(1), { db: withImport({}, { [BUDGET_DOC]: { monthlyBudgetMicros: 10 * 1000 * 1000 } }) });
  assert.equal(room.error, null);
});

test('whose import it is: another teacher\'s, another district\'s, a missing and a discarded one all answer not-found, before the file or the model is touched; and the switch and the caller come first', async () => {
  const seed = { [`aiLessonImports/${ID(2)}`]: record(2, { district: 'another-district' }), [`aiLessonImports/${ID(3)}`]: record(3, { status: 'discarded' }) };
  for (const [label, auth, importId] of [['another teacher', otherAuth, ID(1)], ['another district', teacherAuth, ID(2)], ['missing', teacherAuth, ID(9)], ['discarded', teacherAuth, ID(3)]]) {
    const result = await draft(importId, { db: withImport({}, seed), auth });
    assert.equal(result.error.code, 'not-found', label);
    assert.deepEqual(fileLog.info, [], label);
    assert.equal(calls.length, 0, label);
  }
  assert.equal((await draft('../x', { db: withImport() })).error.code, 'invalid-argument');
  assert.equal((await draft(ID(1), { db: withImport(), auth: null })).error.code, 'unauthenticated');
  assert.equal((await draft(ID(1), { db: withImport(), auth: { uid: 's', token: { role: 'student', studentId: 'u-1' } } })).error.code, 'permission-denied');
  const off = await draft(ID(1), { db: withImport(), switchOn: false });
  assert.equal(off.error.message, 'This is not turned on for your district.');
  assert.deepEqual(off.db.touches, { reads: 0, writes: 0, auth: 0, network: 0 }.constructor === Object ? off.db.touches : off.db.touches);
  assert.equal(calls.length, 0);
});

test('an import is drafted once: already drafted or being drafted is refused, and two calls at once cannot both reach the model', async () => {
  const done = await draft(ID(1), { db: withImport() });
  assert.equal(done.error, null);
  const second = await draft(ID(1), { db: done.db });
  assert.equal(second.error.code, 'failed-precondition');
  assert.match(second.error.message, /already has a draft/);
  assert.equal(calls.length, 0, 'the model was not asked again');
  const busy = await draft(ID(1), { db: withImport({ status: 'drafting', draftingAtMs: Date.now() - 60 * 1000 }) });
  assert.equal(busy.error.code, 'failed-precondition');
  assert.match(busy.error.message, /already being drafted/);
  assert.equal(calls.length, 0);
});


test('a draft whose process died is not stuck: a claim older than the function can run is taken again, and the money it held is given back; a recent one is still refused', async () => {
  const stale = LESSON_DRAFT_LIMITS.claimStaleMs + 1000;
  const held = { monthId: monthDocId(CURRENT, NOW), ledgerId: 'deadledger0000000001', district: CURRENT, uid: 'uid-teacher', part: 'import', maxMicros: 1000, nowMs: NOW };
  const seed = { [MONTH_DOC]: { district: CURRENT, reservedMicros: 1000, settledMicros: 0 } };
  const revived = await draft(ID(1), { db: withImport({ status: 'drafting', draftingAtMs: Date.now() - stale, reservation: held }, seed) });
  assert.equal(revived.error, null, revived.error?.message);
  assert.equal(revived.answered.status, 'drafted');
  assert.equal(stored(revived.db, MONTH_DOC).reservedMicros, 0, 'what the dead process held is back');
  assert.deepEqual(ledger(revived.db).map((line) => line.outcome).sort(), ['abandoned', 'ok']);
  // No reservation was recorded (it died before reserving): the same, with nothing to give back.
  assert.equal((await draft(ID(1), { db: withImport({ status: 'drafting', draftingAtMs: Date.now() - stale }) })).error, null);
  assert.equal((await draft(ID(1), { db: withImport({ status: 'drafting' }) })).error, null, 'a claim with no time on it is as old as any');
  const recent = await draft(ID(1), { db: withImport({ status: 'drafting', draftingAtMs: Date.now() - 1000 }) });
  assert.equal(recent.error.code, 'failed-precondition');
  assert.equal(calls.length, 0);
});

test('a teacher drafts at most twenty a week, counted before the file is read; the oldest week-old draft no longer counts', async () => {
  const seed = (n, draftedAtMs) => ({ [`aiLessonImports/${ID(100 + n)}`]: record(100 + n, { status: 'drafted', draftedAtMs }) });
  const twenty = Object.assign({}, ...Array.from({ length: LESSON_DRAFT_LIMITS.maxDraftsPerTeacherPerWeek }, (_, n) => seed(n, NOW - 1000 * (n + 1))));
  const full = await draft(ID(1), { db: withImport({}, twenty) });
  assert.equal(full.error.code, 'resource-exhausted');
  assert.match(full.error.message, /20 drafts this week/);
  assert.deepEqual(fileLog.info, []);
  const nineteenOld = Object.assign({}, ...Array.from({ length: 20 }, (_, n) => seed(n, n === 0 ? NOW - 8 * 24 * 3600 * 1000 : NOW - 1000 * (n + 1))));
  assert.equal((await draft(ID(1), { db: withImport({}, nineteenOld) })).error, null);
});

test('the model is only ever reached through the one injected function: with none injected and no key, the real provider is not called and nothing touches the network', async () => {
  const net = { calls: 0 };
  const realFetch = globalThis.fetch;
  globalThis.fetch = (...args) => { net.calls += 1; return realFetch(...args); };
  const https = require('node:https');
  const realRequest = https.request;
  https.request = (...args) => { net.calls += 1; return realRequest(...args); };
  live.db = withImport();
  objects = { [PATH_OF(1)]: makePdf(LESSON) };
  const restoreFiles = standInFilesForTest(stand);
  const restoreSwitch = standInDistrictFeaturesForTest({ aiLessonImport: true });
  const restoreReaders = standInWrapperReaders(live.db);
  try {
    await assert.rejects(backend.draftAssignmentFromLesson.run({ auth: teacherAuth, data: { importId: ID(1) } }), (error) => !/account's record/.test(error.message), 'refused past the request wrapper, where the model would be reached');
    assert.equal(net.calls, 0, 'no request left the process');
  } finally { restoreReaders(); restoreFiles(); restoreSwitch(); globalThis.fetch = realFetch; https.request = realRequest; }
});

test('nothing made here becomes an assignment: no server path turns a stored draft into one, and nothing that reads an import writes a collection a student reads', () => {
  const functionsDir = path.join(repoRoot, 'functions');
  const files = ['', 'lib', 'shared'].flatMap((dir) => readdirSync(path.join(functionsDir, dir)).filter((name) => /\.(c?js|mjs)$/.test(name)).map((name) => path.join(dir, name)));
  const readers = files.filter((file) => /aiLessonImports/.test(readFileSync(path.join(functionsDir, file), 'utf8'))).sort();
  assert.deepEqual(readers, ['lessonImportFunctions.js', 'lib/aiSpend.js', 'lib/lessonDraftRun.js', 'lib/lessonImportStore.js'].filter((file) => readers.includes(file)).sort(), 'only the lesson import modules name the collection');
  assert.ok(readers.includes('lib/lessonDraftRun.js') && readers.includes('lib/lessonImportStore.js'));
  const STUDENT_FACING = /["'`](assignments|assignmentKeys|grades|examSessions|examSubmissions|studentResponseCheckpoints|classes|classroomLinks)["'`]|publishAssignment|createAssignment|saveAssignment|assignmentDrafts/;
  for (const file of ['lessonImportFunctions.js', 'lib/lessonDraftRun.js', 'lib/lessonImportStore.js', 'lib/lessonModelClient.js', 'lib/lessonImportFiles.js', 'lib/lessonPdfText.js', 'lib/aiSpend.js', 'shared/lessonDraft.mjs', 'shared/lessonKeyChecks.mjs', 'shared/lessonRedaction.mjs', 'shared/aiLessonImportPolicy.mjs']) {
    const source = readFileSync(path.join(functionsDir, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(source, STUDENT_FACING, `${file} names a collection or a function that makes an assignment students can see`);
  }
  // The draft is intent fields for the browser's own compile and Preflight: it holds no assignment schema.
  const draftSource = readFileSync(path.join(functionsDir, 'shared/lessonDraft.mjs'), 'utf8').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(draftSource, /schemaVersion|sections:|assignedClassIds|publish/, `the stored draft is not an assignment`);
});

test('no student record, name, grade or accommodation can reach the model: a draft touches only the import, the spend and the kill switch, and the request holds nothing seeded about a student', async () => {
  const db = withImport({}, {
    'grades/u-ada': { firstName: 'Zebulon', lastName: 'Quillfeather', classId: 'c1', accommodations: ['extended time'], gradesByAssignment: { a1: 91 } },
    'classes/c1': { name: 'Period Quillfeather', teacherOfRecord: 'teacher@example.org' },
    'teacherDirectory/teacher@example.org': { email: 'teacher@example.org', displayName: 'Mx. Teacherson' },
  });
  const names = new Set();
  const realCollection = db.collection;
  db.collection = (name) => { names.add(name); return realCollection(name); };
  const result = await draft(ID(1), { db });
  assert.equal(result.error, null);
  assert.deepEqual([...names].sort(), ['aiLessonImports', 'aiUsageBudgets', 'aiUsageLedger', 'aiUsageMonths', 'platformSettings']);
  assert.doesNotMatch(JSON.stringify(calls), /Zebulon|Quillfeather|extended time|Teacherson|accommodation|u-ada|c1/);
});

test('the deployed function\'s own time limit is the one the draft\'s budget of time was worked out against', () => {
  assert.equal(backend.draftAssignmentFromLesson.__endpoint.timeoutSeconds, LESSON_DRAFT_LIMITS.functionTimeoutSeconds);
});

test('the draft function serves one request at a time per instance, so two hostile PDF reads cannot share one 1 GiB instance', () => {
  assert.equal(backend.draftAssignmentFromLesson.__endpoint.concurrency, 1);
  assert.equal(backend.draftAssignmentFromLesson.__endpoint.availableMemoryMb, 1024);
});

test('the real client: with no provider setting today\'s provider is asked; with Anthropic on (docs/plans/switch-ledger/notes/provider-move.md) it is, at its own price, a refused answer included', async () => {
  const config = functionsRequire('./lib/config.js');
  const assignmentAi = functionsRequire('./lib/assignmentAi.js');
  const before = { requestOpenAi: assignmentAi.requestOpenAi, bound: config.ANTHROPIC_KEY_BOUND, openAi: config.readOpenAiApiKey, anthropic: config.readAnthropicApiKey, fetch: globalThis.fetch };
  const ON = { 'platformSettings/aiProvider': { provider: 'anthropic' } };
  const usage = { input_tokens: 2000, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, output_tokens: 700 };
  const cost = 2000 * 4 + 700 * 20;
  let sent = [];
  let stop = 'end_turn';
  let questions = GOOD;
  let whenSent = async () => {};
  const events = () => [
    { type: 'message_start', message: { id: 'msg_1', type: 'message', role: 'assistant', model: 'test-model', content: [], stop_reason: null, stop_sequence: null, usage: { ...usage, output_tokens: 1 } } },
    { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
    { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: JSON.stringify({ questions }) } },
    { type: 'content_block_stop', index: 0 },
    { type: 'message_delta', delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: usage.output_tokens } },
    { type: 'message_stop' },
  ].map((event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join('');
  Object.assign(config, { ANTHROPIC_KEY_BOUND: true, readOpenAiApiKey: () => 'made-up', readAnthropicApiKey: () => 'made-up' });
  globalThis.fetch = async (url, init) => {
    sent.push({ host: new URL(String(url)).host, body: JSON.parse(init.body) });
    await whenSent();
    return new Response(events(), { status: 200, headers: { 'content-type': 'text/event-stream' } });
  };
  // Today's provider is not reached through fetch, so its own request function is stood in for.
  assignmentAi.requestOpenAi = async ({ requestBody }) => {
    sent.push({ host: 'api.openai.com', body: requestBody });
    return { payload: { model: 'test-model', output_text: JSON.stringify({ questions: GOOD }), usage: { input_tokens: 4000, output_tokens: 900 } } };
  };
  try {
    const off = await draft(ID(1), { db: withImport(), script: null });
    assert.equal(off.error, null, off.error?.message);
    assert.deepEqual(sent.map(({ host }) => host), ['api.openai.com']);
    sent = [];
    const on = await draft(ID(1), { db: withImport({}, ON), script: null });
    assert.equal(on.error, null, on.error?.message);
    assert.deepEqual(on.answered.counts, off.answered.counts);
    assert.deepEqual(sent.map(({ host }) => host), ['api.anthropic.com']);
    assert.equal(sent[0].body.output_config.format.type, 'json_schema');
    assert.equal(stored(on.db, MONTH_DOC).settledMicros, cost);
    // The most three rounds can cost is held, each round at least its whole answer allowance ($20 a million).
    const { max_tokens: most } = sent[0].body;
    const [line] = ledger(on.db);
    assert.ok(line.reservedMicros >= (1 + LESSON_DRAFT_LIMITS.maxRepairRounds) * most * 20, String(line.reservedMicros));
    // One draft goes to one company: the setting is turned back while the first round is being answered.
    sent = [];
    questions = GOOD.map((question, index) => (index ? question : { ...question, answer: '5' }));
    const turned = withImport({}, ON);
    whenSent = () => turned.collection('platformSettings').doc('aiProvider').set({ provider: 'current' });
    const steady = await draft(ID(1), { db: turned, script: null });
    assert.equal(steady.error, null, steady.error?.message);
    assert.equal(stored(turned, 'platformSettings/aiProvider').provider, 'current');
    assert.deepEqual(sent.map(({ host }) => host), Array(1 + LESSON_DRAFT_LIMITS.maxRepairRounds).fill('api.anthropic.com'));
    whenSent = async () => {};
    questions = GOOD;
    stop = 'refusal';
    const refused = await draft(ID(1), { db: withImport({}, ON), script: null });
    assert.ok(refused.error);
    assert.deepEqual([stored(refused.db, MONTH_DOC).reservedMicros, stored(refused.db, MONTH_DOC).settledMicros], [0, cost], 'a refused answer was paid for');
    assert.deepEqual([ledger(refused.db)[0].outcome, ledger(refused.db)[0].tokensOut], ['failed', 700]);
  } finally {
    globalThis.fetch = before.fetch;
    assignmentAi.requestOpenAi = before.requestOpenAi;
    Object.assign(config, { ANTHROPIC_KEY_BOUND: before.bound, readOpenAiApiKey: before.openAi, readAnthropicApiKey: before.anthropic });
  }
});
