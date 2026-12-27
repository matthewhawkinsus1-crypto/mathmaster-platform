// EVERY ATTEMPT'S ANSWER (captures C1 and C2): the record's limits, its
// switches and its writer (functions/shared/studentAnswerHistory.mjs,
// functions/lib/studentAnswerHistoryStore.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import * as history from '../../functions/shared/studentAnswerHistory.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { standInClaimNotRequired, standInOver } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const require = createRequire(import.meta.url);
const store = require('../../functions/lib/studentAnswerHistoryStore.js');

/* A database that records every call made to it. */
const fakeDb = ({ flag = undefined, failFlagRead = false, failTransaction = false } = {}) => {
  const docs = new Map();
  if (flag !== undefined) docs.set('platformFlags/studentDataCapture', flag);
  const calls = [];
  const ref = (collection, id) => ({
    id,
    path: `${collection}/${id}`,
    parent: { id: collection },
    async get() {
      calls.push(['get', `${collection}/${id}`]);
      if (failFlagRead && collection === 'platformFlags') throw Object.assign(new Error('unavailable'), { code: 'unavailable' });
      const data = docs.get(`${collection}/${id}`);
      return { id, exists: data !== undefined, data: () => (data === undefined ? undefined : structuredClone(data)) };
    },
  });
  const query = (collection, filters = []) => ({
    where: (field, op, value) => query(collection, [...filters, [field, op, value]]),
    limit: () => query(collection, filters),
    orderBy: () => query(collection, filters),
    startAfter: () => query(collection, filters),
    async get() {
      calls.push(['query', collection, filters]);
      const found = [...docs.entries()]
        .filter(([path]) => path.startsWith(`${collection}/`))
        .filter(([, data]) => filters.every(([field, , value]) => (data[field] ?? null) === value))
        .map(([path, data]) => ({ id: path.slice(collection.length + 1), ref: ref(collection, path.slice(collection.length + 1)), data: () => structuredClone(data) }));
      return { empty: found.length === 0, size: found.length, docs: found };
    },
  });
  return {
    docs,
    calls,
    collection: (collection) => ({ doc: (id) => ref(collection, id), ...query(collection) }),
    batch() {
      const writes = [];
      return {
        set: (target, data) => writes.push([target.path, data]),
        async commit() { calls.push(['batch', writes.length]); writes.forEach(([path, data]) => docs.set(path, structuredClone(data))); },
      };
    },
    async runTransaction(fn) {
      calls.push(['transaction']);
      if (failTransaction) throw Object.assign(new Error('aborted'), { code: 'aborted' });
      const writes = [];
      const result = await fn({
        get: (target) => target.get(),
        set: (target, data) => writes.push([target.path, data]),
      });
      writes.forEach(([path, data]) => { calls.push(['set', path]); docs.set(path, structuredClone(data)); });
      return result;
    },
  };
};

const attempt = (overrides = {}) => ({
  attemptNumber: 1, occurredAt: '2026-12-01T15:00:00Z', source: 'submission', submissionId: 's1',
  response: { value: 'x=3' }, isCorrect: false, score: 0, ...overrides,
});
const base = { kind: 'assignment', studentId: 'stu-1', assignmentId: 'a1', questionIndex: 0, variantIndex: 0, questionId: 'q0' };

test('the ids name the student, the question and its variant; a Recovery item and a Path question have their own', () => {
  assert.equal(history.assignmentHistoryId({ studentId: 'stu-1', assignmentId: 'a1', questionIndex: 2, variantIndex: 1 }), 'stu-1__a1__q2__v1');
  assert.notEqual(
    history.assignmentHistoryId({ studentId: 'stu-1', assignmentId: 'a1', questionIndex: 2, variantIndex: 0 }),
    history.assignmentHistoryId({ studentId: 'stu-1', assignmentId: 'a1', questionIndex: 2, variantIndex: 1 }),
    'two variants of one question are two records',
  );
  assert.equal(history.recoveryHistoryId({ studentId: 'stu-1', assignmentId: 'a1', section: 'dol', itemId: 'p0' }), 'stu-1__a1__rec-dol__p0');
  assert.equal(history.pathHistoryId({ studentId: 'stu-1', sessionId: 'ps1', questionInstanceId: 'qi1' }), 'stu-1__path__ps1__qi1');
  assert.equal(history.assignmentHistoryId({ studentId: '', assignmentId: 'a1', questionIndex: 0 }), null);
  assert.equal(history.historyIdForStudent('old__a1__q0__v0', 'old', 'new'), 'new__a1__q0__v0');
  assert.equal(history.historyIdForStudent('other__a1__q0__v0', 'old', 'new'), null);
});

test('a response is stable JSON, NFC, without control characters, at most 2,048 bytes and never cut inside a character', () => {
  const one = history.normalizeHistoryResponse({ b: 'e\u0301', a: 'x\u0007=3' });
  const two = history.normalizeHistoryResponse({ a: 'x=3', b: '\u00e9' });
  assert.equal(one.response, two.response, 'key order, decomposed accents and a bell character do not change it');
  assert.equal(one.response, '{"a":"x=3","b":"\u00e9"}');
  const long = history.normalizeHistoryResponse({ value: '\u00e9'.repeat(3000) });
  assert.ok(new TextEncoder().encode(long.response).length <= history.MAX_RESPONSE_BYTES);
  assert.ok(new TextEncoder().encode(long.response).length >= history.MAX_RESPONSE_BYTES - 1);
  assert.equal(long.responseTruncated, true);
  assert.doesNotThrow(() => decodeURIComponent(encodeURIComponent(long.response)), 'no broken character');
  assert.deepEqual(history.normalizeHistoryResponse('x', { oversize: true }), { response: null, responseTruncated: false, oversize: true });
});

test('the first attempt is always kept, then the latest nine; the same submission is recorded once', () => {
  let record = history.newHistoryRecord({ ...base, schoolYear: '2026-27', now: new Date(0) });
  for (let index = 1; index <= 14; index += 1) {
    record = history.appendHistoryAttempt(record, history.buildHistoryAttempt(attempt({ attemptNumber: index, submissionId: `s${index}` })));
  }
  assert.equal(record.attempts.length, 10);
  assert.equal(record.attemptsSeen, 14);
  assert.deepEqual(record.attempts.map((entry) => entry.attemptNumber), [1, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  assert.equal(history.appendHistoryAttempt(record, history.buildHistoryAttempt(attempt({ submissionId: 's14' }))), null);
});

test('an attempt carries exactly the fields of the plan, bounded', () => {
  const built = history.buildHistoryAttempt(attempt({ misconceptionCodes: Array.from({ length: 20 }, (_, i) => `M${i}`), chosenOption: 'B', hintUsed: true, score: 140 }));
  assert.deepEqual(Object.keys(built).sort(), ['attemptNumber', 'chosenOption', 'elapsedSeconds', 'hintUsed', 'isCorrect', 'misconceptionCodes', 'occurredAt', 'oversize', 'response', 'responseTruncated', 'score', 'source', 'submissionId']);
  assert.equal(built.misconceptionCodes.length, history.MAX_MISCONCEPTION_CODES);
  assert.equal(built.score, 100);
  assert.equal(built.chosenOption, 'B');
});

test('turning a capture ON is refused while district stamping is off; OFF is never refused', () => {
  assert.throws(
    () => history.decideCaptureSwitchChange({ capture: 'assignmentAnswerHistory', on: true, stampNewWrites: false }),
    (error) => error.code === 'failed-precondition' && /stamping is off/i.test(error.message),
  );
  const off = history.decideCaptureSwitchChange({ current: { assignmentAnswerHistory: true }, capture: 'assignmentAnswerHistory', on: false, stampNewWrites: false });
  assert.equal(off.changed, true);
  assert.equal(off.after.assignmentAnswerHistory, false);
  const on = history.decideCaptureSwitchChange({ capture: 'pathAnswerHistory', on: true, stampNewWrites: true });
  assert.deepEqual(on.after, { assignmentAnswerHistory: false, pathAnswerHistory: true });
  assert.throws(() => history.decideCaptureSwitchChange({ capture: 'everything', on: true, stampNewWrites: true }), (error) => error.code === 'invalid-argument');
  assert.throws(() => history.decideCaptureSwitchChange({ capture: 'pathAnswerHistory', on: 'yes', stampNewWrites: true }), (error) => error.code === 'invalid-argument');
});

test('a switch is on only when it is exactly true', () => {
  assert.deepEqual(history.captureSwitchesFromFlag({ assignmentAnswerHistory: 'true', pathAnswerHistory: 1 }), history.CAPTURES_ALL_OFF);
  assert.deepEqual(history.captureSwitchesFromFlag(null), history.CAPTURES_ALL_OFF);
});

// Stamping (stampNewWrites) ships on since R1; "off" is named here, as it shipped before R1.
const STAMPING_OFF = Object.freeze({ stampNewWrites: false });

test('stamping off (as shipped before R1): the writer reads nothing and writes nothing, not even the switch', async () => {
  store.resetCaptureSwitchCache();
  const restore = standInOver(STAMPING_OFF);
  try {
    const db = fakeDb({ flag: { assignmentAnswerHistory: true, pathAnswerHistory: true } });
    const outcome = await store.recordAnswerAttempt(db, { capture: 'assignmentAnswerHistory', recordId: 'stu-1__a1__q0__v0', base, attempt: attempt() });
    assert.equal(outcome, 'off');
    assert.deepEqual(db.calls, []);
    assert.equal(await store.recordAnswerOverride(db, { capture: 'assignmentAnswerHistory', recordId: 'stu-1__a1__q0__v0', override: {} }), 'off');
    assert.deepEqual(db.calls, []);
  } finally { restore(); store.resetCaptureSwitchCache(); }
});

test('stamping on, switch off: one read of the switch and no write', async () => {
  store.resetCaptureSwitchCache();
  const restore = standInOver({ stampNewWrites: true });
  try {
    const db = fakeDb({ flag: { assignmentAnswerHistory: false } });
    assert.equal(await store.recordAnswerAttempt(db, { capture: 'assignmentAnswerHistory', recordId: 'stu-1__a1__q0__v0', base, attempt: attempt() }), 'off');
    assert.deepEqual(db.calls, [['get', 'platformFlags/studentDataCapture']]);
  } finally { restore(); }
});

test('stamping and the switch on: the attempt is recorded with its district; the switch is read once a minute, and OFF takes effect within that minute', async () => {
  store.resetCaptureSwitchCache();
  const restore = standInOver({ stampNewWrites: true });
  try {
    const db = fakeDb({ flag: { assignmentAnswerHistory: true } });
    const t0 = Date.parse('2026-12-01T15:00:00Z');
    assert.equal(await store.recordAnswerAttempt(db, { capture: 'assignmentAnswerHistory', recordId: 'stu-1__a1__q0__v0', base, attempt: attempt(), nowMs: t0 }), 'recorded');
    const stored = db.docs.get('studentAnswerHistory/stu-1__a1__q0__v0');
    assert.equal(typeof stored.district, 'string', 'stamped at its first write');
    assert.equal(stored.schoolYear, '2026-27');
    assert.equal(stored.attempts.length, 1);
    assert.equal(await store.recordAnswerAttempt(db, { capture: 'assignmentAnswerHistory', recordId: 'stu-1__a1__q0__v0', base, attempt: attempt(), nowMs: t0 + 1000 }), 'unchanged');
    // The owner turns it off. Within the minute this instance may still record; after it, never.
    db.docs.set('platformFlags/studentDataCapture', { assignmentAnswerHistory: false });
    const flagReads = () => db.calls.filter(([kind, path]) => kind === 'get' && path === 'platformFlags/studentDataCapture').length;
    assert.equal(flagReads(), 1, 'read once for both answers');
    assert.equal(await store.recordAnswerAttempt(db, { capture: 'assignmentAnswerHistory', recordId: 'stu-1__a1__q1__v0', base, attempt: attempt({ submissionId: 's9' }), nowMs: t0 + store.CAPTURE_SWITCH_TTL_MS }), 'off');
    assert.equal(flagReads(), 2);
    assert.equal(db.docs.has('studentAnswerHistory/stu-1__a1__q1__v0'), false);
  } finally { restore(); store.resetCaptureSwitchCache(); }
});

test('a switch that cannot be read is OFF (fail closed), and nothing is thrown to the student', async () => {
  store.resetCaptureSwitchCache();
  const restore = standInOver({ stampNewWrites: true });
  try {
    const db = fakeDb({ flag: { assignmentAnswerHistory: true }, failFlagRead: true });
    assert.equal(await store.recordAnswerAttempt(db, { capture: 'assignmentAnswerHistory', recordId: 'stu-1__a1__q0__v0', base, attempt: attempt() }), 'off');
    assert.equal(db.calls.some(([kind]) => kind === 'transaction'), false);
  } finally { restore(); store.resetCaptureSwitchCache(); }
});

test('a history write that fails is logged as missed and never thrown', async () => {
  store.resetCaptureSwitchCache();
  const restore = standInOver({ stampNewWrites: true });
  try {
    const db = fakeDb({ flag: { assignmentAnswerHistory: true }, failTransaction: true });
    assert.equal(await store.recordAnswerAttempt(db, { capture: 'assignmentAnswerHistory', recordId: 'stu-1__a1__q0__v0', base, attempt: attempt() }), 'missed');
  } finally { restore(); store.resetCaptureSwitchCache(); }
});

test('an override is recorded only beside an existing record; it never starts one', async () => {
  store.resetCaptureSwitchCache();
  const restore = standInOver({ stampNewWrites: true });
  try {
    const db = fakeDb({ flag: { assignmentAnswerHistory: true } });
    assert.equal(await store.recordAnswerOverride(db, { capture: 'assignmentAnswerHistory', recordId: 'stu-1__a1__q0__v0', override: { kind: 'response-grade', credit: 1 } }), 'none');
    assert.equal(db.docs.has('studentAnswerHistory/stu-1__a1__q0__v0'), false);
    await store.recordAnswerAttempt(db, { capture: 'assignmentAnswerHistory', recordId: 'stu-1__a1__q0__v0', base, attempt: attempt() });
    assert.equal(await store.recordAnswerOverride(db, { capture: 'assignmentAnswerHistory', recordId: 'stu-1__a1__q0__v0', override: { kind: 'response-grade', credit: 1, byUid: 't1' } }), 'recorded');
    const stored = db.docs.get('studentAnswerHistory/stu-1__a1__q0__v0');
    assert.equal(stored.overrides.length, 1);
    assert.equal(stored.attempts[0].response, '{"value":"x=3"}', 'the answer is unchanged');
  } finally { restore(); store.resetCaptureSwitchCache(); }
});

test('combining accounts copies the retired history into the kept account, in time order, once', async () => {
  // The records are the current district's: stamping is on as shipped (R1), and a write never moves a record
  // between districts (districtTenancy.mjs stampDistrict), so the copy is written in the district they name.
  const D1 = resolveDistrictProfile().id;
  const db = fakeDb();
  const retired = history.appendHistoryAttempt(
    history.newHistoryRecord({ ...base, studentId: 'old', schoolYear: '2026-27', now: new Date(0) }),
    history.buildHistoryAttempt(attempt({ submissionId: 'r1', occurredAt: '2026-11-01T10:00:00Z' })),
  );
  const kept = history.appendHistoryAttempt(
    history.newHistoryRecord({ ...base, studentId: 'new', schoolYear: '2026-27', now: new Date(0) }),
    history.buildHistoryAttempt(attempt({ submissionId: 'k1', occurredAt: '2026-12-01T10:00:00Z', attemptNumber: 1 })),
  );
  db.docs.set('studentAnswerHistory/old__a1__q0__v0', { ...retired, district: D1 });
  db.docs.set('studentAnswerHistory/new__a1__q0__v0', { ...kept, district: D1 });
  db.docs.set('studentAnswerHistory/old__path__ps1__qi1', { ...history.newHistoryRecord({ kind: 'path', studentId: 'old', pathSessionId: 'ps1', questionInstanceId: 'qi1' }), district: D1 });
  const first = await store.copyAnswerHistoryToKeptAccount(db, { keepStudentId: 'new', retireStudentId: 'old' });
  assert.deepEqual(first, { copied: 2, alreadyCopied: 0 });
  const combined = db.docs.get('studentAnswerHistory/new__a1__q0__v0');
  assert.deepEqual(combined.attempts.map((entry) => entry.submissionId), ['r1', 'k1'], 'the earliest attempt first');
  assert.equal(combined.studentId, 'new');
  assert.equal(combined.district, D1);
  assert.ok(db.docs.has('studentAnswerHistory/new__path__ps1__qi1'), 'Path history is copied too');
  assert.ok(db.docs.has('studentAnswerHistory/old__a1__q0__v0'), 'the retired record is left as it is');
  assert.deepEqual(await store.copyAnswerHistoryToKeptAccount(db, { keepStudentId: 'new', retireStudentId: 'old' }), { copied: 0, alreadyCopied: 2 });
  assert.equal(db.docs.get('studentAnswerHistory/new__a1__q0__v0').attempts.length, 2, 'nothing is copied twice');
});

test('combining accounts with no history is one empty query and no write', async () => {
  const db = fakeDb();
  assert.deepEqual(await store.copyAnswerHistoryToKeptAccount(db, { keepStudentId: 'new', retireStudentId: 'old' }), { copied: 0, alreadyCopied: 0 });
  assert.deepEqual(db.calls.map(([kind]) => kind), ['query']);
});

/* ------------------------------------------------ C1: what each path records */

const built = (overrides = {}) => ({
  record: { totalAttempts: 2, attemptCount: 2, status: 'incorrect', variantIndex: 1, lastSubmissionId: 'action-2', timeSpent: 95, ...overrides.record },
  result: { isCorrect: false, ...overrides.result },
  evidenceEvent: { performance: { score: 0.5, misconceptionCodes: ['sign-error'] }, ...overrides.evidenceEvent },
  academicAt: 1_700_000_000_000,
  ...overrides.top,
});

test('an assignment attempt: its id, its number, the grade, the answer and the hint, from what the grading built', () => {
  const entry = history.assignmentAttemptForHistory({
    studentId: 's1', assignmentId: 'a1', questionIndex: 3,
    question: { questionId: 'q-3', type: 'literal' },
    built: built(),
    response: { value: '-4', fields: [] },
    supportUsage: { hintUsed: true },
  });
  assert.equal(entry.capture, 'assignmentAnswerHistory');
  assert.equal(entry.recordId, 's1__a1__q3__v1');
  assert.deepEqual(entry.base, { kind: 'assignment', studentId: 's1', assignmentId: 'a1', questionIndex: 3, variantIndex: 1, questionId: 'q-3' });
  assert.equal(entry.attempt.attemptNumber, 2);
  assert.equal(entry.attempt.submissionId, 'action-2');
  assert.equal(entry.attempt.source, 'submission');
  assert.equal(entry.attempt.isCorrect, false);
  assert.equal(entry.attempt.score, 50);
  assert.deepEqual(entry.attempt.misconceptionCodes, ['sign-error']);
  assert.equal(entry.attempt.hintUsed, true);
  assert.equal(entry.attempt.elapsedSeconds, 95, 'the server\'s bounded time on the question');
  assert.equal(history.buildHistoryAttempt(entry.attempt).elapsedSeconds, 95);
  assert.equal(history.buildHistoryAttempt({ ...entry.attempt, elapsedSeconds: null }).elapsedSeconds, null, 'unknown stays unknown');
  assert.equal(entry.attempt.chosenOption, null, 'not a choice question');
});

test('not an attempt: a step, work held for review, a finished question, a Modeling Lab, nothing built', () => {
  const base = { studentId: 's1', assignmentId: 'a1', questionIndex: 0, question: { type: 'literal' }, built: built(), response: { value: '1' } };
  assert.ok(history.assignmentAttemptForHistory(base));
  assert.equal(history.assignmentAttemptForHistory({ ...base, kind: 'stepSubmission' }), null);
  assert.equal(history.assignmentAttemptForHistory({ ...base, built: built({ top: { blocked: true } }) }), null);
  assert.equal(history.assignmentAttemptForHistory({ ...base, built: built({ top: { final: true } }) }), null);
  assert.equal(history.assignmentAttemptForHistory({ ...base, question: { type: 'modelingLab' } }), null);
  assert.equal(history.assignmentAttemptForHistory({ ...base, built: null }), null);
});

test('a deadline auto-submit and a draft recovery name themselves', () => {
  const base = { studentId: 's1', assignmentId: 'a1', questionIndex: 0, built: built(), response: { value: '1' } };
  assert.equal(history.assignmentAttemptForHistory({ ...base, source: 'deadline-auto-submit' }).attempt.source, 'deadline-auto-submit');
  assert.equal(history.assignmentAttemptForHistory({ ...base, source: 'draft-recovery' }).attempt.source, 'draft-recovery');
});

test('Recovery Practice: one item, never a forfeit; Recovery: each item graded now, and only those', () => {
  const practice = history.recoveryAttemptsForHistory({
    studentId: 's1', assignmentId: 'a1', section: 'classwork', action: 'practice',
    payload: { practiceIndex: 2, response: { value: '5' } },
    outcome: { changed: true, response: { isCorrect: true }, misconceptionEvidence: [] },
    at: 5,
  });
  assert.equal(practice.length, 1);
  assert.equal(practice[0].recordId, 's1__a1__rec-classwork__p2');
  assert.equal(practice[0].attempt.source, 'recovery-practice');
  assert.equal(practice[0].attempt.isCorrect, true);
  assert.deepEqual(history.recoveryAttemptsForHistory({
    studentId: 's1', assignmentId: 'a1', section: 'classwork', action: 'practice',
    payload: { practiceIndex: 2, forfeit: true }, outcome: { changed: true },
  }), []);
  assert.deepEqual(history.recoveryAttemptsForHistory({
    studentId: 's1', assignmentId: 'a1', section: 'classwork', action: 'practice',
    payload: { practiceIndex: 2, response: { value: '5' } }, outcome: { changed: false },
  }), [], 'nothing changed: nothing recorded');

  const submitted = history.recoveryAttemptsForHistory({
    studentId: 's1', assignmentId: 'a1', section: 'classwork', action: 'submit',
    payload: { responses: { r0: { value: '1' }, r1: { value: '2' }, r3: { value: '4' } } },
    outcome: {
      changed: true,
      record: {
        plan: { opportunity: 2, items: [{ itemId: 'r0', storageIndex: 0 }, { itemId: 'r1' }, { itemId: 'r2' }, { itemId: 'r3' }] },
        results: { r0: { status: 'correct' }, r1: { status: 'incorrect' }, r2: { status: 'correct' }, r3: { status: 'ungradable' } },
      },
      misconceptionEvidence: [{ itemId: 'r1', misconceptionEvidence: { findings: [{ code: 'dropped-negative' }] } }],
    },
  });
  assert.deepEqual(submitted.map((entry) => [entry.base.itemId, entry.attempt.isCorrect, entry.attempt.attemptNumber, entry.attempt.submissionId]), [
    ['r0', true, 2, 'recovery-submit:r0:2'],
    ['r1', false, 2, 'recovery-submit:r1:2'],
  ], 'r2 carried from earlier (no answer now), r3 could not be graded');
  assert.equal(submitted[0].base.questionIndex, 0);
  assert.deepEqual(submitted[1].attempt.misconceptionCodes, ['dropped-negative']);
});

test('the C1 writers do nothing, and read nothing, while stamping is off', async () => {
  const db = fakeDb({ flag: { assignmentAnswerHistory: true } });
  const { calls } = db;
  store.resetCaptureSwitchCache();
  const restore = standInOver(STAMPING_OFF);
  try {
    assert.equal(await store.recordAssignmentAttempt(db, {
      studentId: 's1', assignmentId: 'a1', questionIndex: 0, built: built(), response: { value: '1' },
    }), 'off');
    assert.equal(await store.recordRecoveryAttempts(db, {
      studentId: 's1', assignmentId: 'a1', section: 'classwork', action: 'practice',
      payload: { practiceIndex: 0, response: { value: '1' } }, outcome: { changed: true, response: { isCorrect: true } },
    }), 'off');
    assert.equal(await store.recordAssignmentOverride(db, { studentId: 's1', assignmentId: 'a1', questionIndex: 0, override: { kind: 'x' } }), 'off');
    assert.deepEqual(calls, []);
  } finally { restore(); store.resetCaptureSwitchCache(); }
});

/* ---------------------------------------------- C2: a My Math Path attempt */

test('a My Math Path attempt: its id, its number, the grade and the answer, from what the student was told', () => {
  const entry = history.pathAttemptForHistory({
    studentId: 's1', sessionId: 'sess-1', questionInstanceId: 'qi-1', submissionId: 'sub-1',
    questionId: 'bank-1', skillCode: 'A.5A',
    grading: { isCorrect: false, score: 0.25, attemptNumber: 1 },
    response: { responses: { answer: '999' } }, hintUsed: true, at: 7,
  });
  assert.equal(entry.capture, 'pathAnswerHistory');
  assert.equal(entry.recordId, 's1__path__sess-1__qi-1');
  assert.deepEqual(entry.base, { kind: 'path', studentId: 's1', pathSessionId: 'sess-1', questionInstanceId: 'qi-1', questionId: 'bank-1', itemId: 'A.5A' });
  assert.deepEqual(
    [entry.attempt.attemptNumber, entry.attempt.isCorrect, entry.attempt.score, entry.attempt.source, entry.attempt.submissionId, entry.attempt.hintUsed],
    [1, false, 25, 'path', 'sub-1', true],
  );
  const record = history.appendHistoryAttempt(history.newHistoryRecord(entry.base), history.buildHistoryAttempt(entry.attempt));
  assert.equal(record.attempts[0].response, '{"responses":{"answer":"999"}}');
  assert.equal(history.pathAttemptForHistory({ ...entry.base, studentId: 's1', sessionId: 'sess-1', questionInstanceId: 'qi-1', submissionId: '', grading: {} }), null, 'no submission id');
  assert.equal(history.pathAttemptForHistory({ studentId: 's1', sessionId: 'sess-1', questionInstanceId: 'qi-1', submissionId: 's', grading: null }), null, 'nothing graded');
});

test('the C2 writer does nothing, and reads nothing, while stamping is off; with stamping on it reads its own switch', async () => {
  const input = { studentId: 's1', sessionId: 'sess-1', questionInstanceId: 'qi-1', submissionId: 'sub-1', grading: { isCorrect: true, score: 1, attemptNumber: 1 }, response: {} };
  store.resetCaptureSwitchCache();
  const db = fakeDb({ flag: { pathAnswerHistory: true } });
  const restoreOff = standInOver(STAMPING_OFF);
  try {
    assert.equal(await store.recordPathAttempt(db, input), 'off');
    assert.deepEqual(db.calls, []);
  } finally { restoreOff(); store.resetCaptureSwitchCache(); }
  const restore = standInOver({ stampNewWrites: true });
  try {
    store.resetCaptureSwitchCache();
    const assignmentOnly = fakeDb({ flag: { assignmentAnswerHistory: true, pathAnswerHistory: false } });
    assert.equal(await store.recordPathAttempt(assignmentOnly, input), 'off', 'the assignment switch does not turn on the path capture');
    store.resetCaptureSwitchCache();
    const on = fakeDb({ flag: { pathAnswerHistory: true } });
    assert.equal(await store.recordPathAttempt(on, input), 'recorded');
    assert.equal(on.docs.get('studentAnswerHistory/s1__path__sess-1__qi-1').attempts.length, 1);
  } finally {
    restore();
    store.resetCaptureSwitchCache();
  }
});

/* ------------------------------------------------- D: the yearly reduction */

const yearRecord = (studentId, { schoolYear = '2026-27', attempts = 4, reducedAt = null } = {}) => {
  let record = history.newHistoryRecord({ kind: 'assignment', studentId, assignmentId: 'a1', questionIndex: 0, variantIndex: 0, schoolYear });
  for (let n = 1; n <= attempts; n += 1) {
    record = history.appendHistoryAttempt(record, history.buildHistoryAttempt({ attemptNumber: n, submissionId: `s${n}`, response: { value: String(n) }, isCorrect: n === attempts }));
  }
  record = history.appendHistoryOverride(record, { kind: 'response-grade:grantFullCredit', credit: 100 }) || record;
  return { ...record, reducedAt };
};
const reductionDb = () => {
  const db = fakeDb();
  db.docs.set('studentAnswerHistory/ended', yearRecord('ended'));
  db.docs.set('studentAnswerHistory/later', yearRecord('later', { schoolYear: '2027-28' }));
  db.docs.set('studentAnswerHistory/done', yearRecord('done', { attempts: 1, reducedAt: new Date('2027-05-23T00:00:00Z') }));
  return db;
};

test('the reduction never touches a year that has not ended: up to and including its last day it reads nothing', async () => {
  for (const now of ['2026-12-19T12:00:00Z', '2027-05-20T23:59:59Z', '2027-05-21T23:59:59Z']) {
    const db = reductionDb();
    const before = structuredClone([...db.docs.entries()]);
    // eslint-disable-next-line no-await-in-loop
    const result = await store.reduceEndedAnswerHistory(db, { nowMs: Date.parse(now) });
    assert.deepEqual(result, { reduced: 0, years: [] }, now);
    assert.deepEqual(db.calls, [], `${now}: no read, no write`);
    assert.deepEqual([...db.docs.entries()], before);
  }
});

test('the day after the year ends: each record of that year keeps its first attempt only; other years and reduced records are left; a second night changes nothing', async () => {
  const db = reductionDb();
  const now = Date.parse('2027-05-22T09:23:00Z');
  const result = await store.reduceEndedAnswerHistory(db, { nowMs: now });
  assert.deepEqual(result, { reduced: 1, years: ['2026-27'] });
  const ended = db.docs.get('studentAnswerHistory/ended');
  assert.deepEqual(ended.attempts.map((entry) => entry.attemptNumber), [1], 'the first attempt only');
  assert.deepEqual(ended.overrides, []);
  assert.equal(ended.reducedAt.toISOString(), '2027-05-22T09:23:00.000Z');
  assert.equal(ended.attemptsSeen, 4, 'how many there were is kept');
  assert.equal(db.docs.get('studentAnswerHistory/later').attempts.length, 4, 'a year that has not ended is untouched');
  assert.equal(db.docs.get('studentAnswerHistory/done').reducedAt.toISOString(), '2027-05-23T00:00:00.000Z', 'already reduced: untouched');
  const again = await store.reduceEndedAnswerHistory(db, { nowMs: now + 86_400_000 });
  assert.equal(again.reduced, 0);
});

test('a year\'s end date is read through one function, and it is the same for every district (there is no per-district year end)', async () => {
  const fs = await import('node:fs/promises');
  const source = await fs.readFile(new URL('../../functions/shared/studentAnswerHistory.mjs', import.meta.url), 'utf8');
  const reads = source.split('\n').filter((line) => /yearEnds\[/.test(line));
  assert.equal(reads.length, 1, 'one place reads a year\'s end date');
  assert.equal(source.split('\n').filter((line) => /\byearEnds\b/.test(line) && !/^let yearEnds = SCHOOL_YEAR_ENDS;$|^const before = yearEnds;$|^yearEnds = |^return \(\) => \{ yearEnds = before; \};$|Object\.hasOwn\(yearEnds|Object\.keys\(yearEnds\)/.test(line.trim())).length, 0, 'nothing else reads the table\'s dates');
  assert.match(source, /export const schoolYearEndDate = [^]*?yearEnds\[/);
  assert.equal(history.schoolYearEndDate({ schoolYear: '2026-27' }), '2027-05-21');
  assert.equal(history.schoolYearEndDate({ schoolYear: '2026-27', district: 'any-other-district' }), '2027-05-21');
  assert.equal(history.schoolYearEndDate({ schoolYear: '2030-31' }), null, 'an unknown year is never reduced');
  assert.deepEqual(history.endedSchoolYears({ now: Date.parse('2027-05-22T00:00:00Z'), district: 'x' }), ['2026-27']);
  assert.equal(history.schoolYearOf(Date.parse('2027-05-21T12:00:00Z')), '2026-27');
  // A record made after the last known year end has no school year, and is kept whole until a year is added.
  assert.equal(history.schoolYearOf(Date.parse('2027-05-22T12:00:00Z')), null);
});

/* --------------------------- a record made when no known year covered its date */

test('a record made after the last known year end is picked up once its year is added: dated, then reduced when that year ends', async () => {
  const late = { ...yearRecord('late', { schoolYear: null, attempts: 3 }) };
  late.attempts = late.attempts.map((entry, index) => ({ ...entry, occurredAt: new Date(index === 0 ? '2027-06-10T15:00:00Z' : '2027-09-01T15:00:00Z') }));
  late.createdAt = new Date('2027-06-10T15:00:00Z');
  assert.equal(history.schoolYearOf(Date.parse('2027-06-10T15:00:00Z')), null, 'the table today has no year for that date');
  const db = fakeDb();
  db.docs.set('studentAnswerHistory/late', late);

  // The table as shipped: no year covers it, so it is left as it is (and counted).
  const today = await store.reduceEndedAnswerHistory(db, { nowMs: Date.parse('2030-01-10T09:23:00Z') });
  assert.deepEqual(today, { reduced: 0, years: ['2026-27'], filled: 0, unknown: 1 });
  assert.equal(db.docs.get('studentAnswerHistory/late').attempts.length, 3);
  assert.equal(db.docs.get('studentAnswerHistory/late').schoolYear, null);

  const restore = history.standInSchoolYearEndsForTest({ '2026-27': '2027-05-21', '2027-28': '2028-05-26' });
  try {
    assert.equal(history.schoolYearForRecord(late), '2027-28', 'the year of its first attempt');
    // 2027-28 added, not yet ended: the record is dated and kept whole.
    const dated = await store.reduceEndedAnswerHistory(db, { nowMs: Date.parse('2028-03-01T09:23:00Z') });
    assert.deepEqual(dated, { reduced: 0, years: ['2026-27'], filled: 1, unknown: 0 });
    assert.equal(db.docs.get('studentAnswerHistory/late').schoolYear, '2027-28');
    assert.equal(db.docs.get('studentAnswerHistory/late').attempts.length, 3);
    // The day after 2027-28 ends: reduced to its first attempt.
    const ended = await store.reduceEndedAnswerHistory(db, { nowMs: Date.parse('2028-05-27T09:23:00Z') });
    assert.equal(ended.reduced, 1);
    assert.deepEqual(db.docs.get('studentAnswerHistory/late').attempts.map((entry) => entry.attemptNumber), [1]);

    // A late record found only once its year has already ended is dated and reduced the same night.
    const db2 = fakeDb();
    db2.docs.set('studentAnswerHistory/late', late);
    const once = await store.reduceEndedAnswerHistory(db2, { nowMs: Date.parse('2030-01-10T09:23:00Z') });
    assert.equal(once.reduced, 1);
    assert.equal(db2.docs.get('studentAnswerHistory/late').schoolYear, '2027-28');
    assert.equal(db2.docs.get('studentAnswerHistory/late').attempts.length, 1);
  } finally {
    restore();
  }
});

/* ------------------------------------------------------- the limits, as numbers */

test('the limits are the plan\'s numbers: 2,048 bytes a response, 10 attempts a question (first, then the latest nine)', () => {
  assert.equal(history.MAX_RESPONSE_BYTES, 2048);
  assert.equal(history.MAX_ATTEMPTS_KEPT, 10);
  // By behaviour, with literal numbers rather than the module's constants.
  const fits = history.normalizeHistoryResponse({ value: 'x'.repeat(2048 - JSON.stringify({ value: '' }).length) });
  assert.equal(Buffer.byteLength(fits.response, 'utf8'), 2048);
  assert.equal(fits.responseTruncated, false);
  const over = history.normalizeHistoryResponse({ value: 'x'.repeat(5000) });
  assert.equal(Buffer.byteLength(over.response, 'utf8'), 2048);
  assert.equal(over.responseTruncated, true);
  let record = history.newHistoryRecord({ kind: 'assignment', studentId: 's', assignmentId: 'a', questionIndex: 0, variantIndex: 0 });
  for (let n = 1; n <= 25; n += 1) {
    record = history.appendHistoryAttempt(record, history.buildHistoryAttempt({ attemptNumber: n, submissionId: `n${n}` }));
  }
  assert.deepEqual(record.attempts.map((entry) => entry.attemptNumber), [1, 17, 18, 19, 20, 21, 22, 23, 24, 25]);
  assert.equal(record.attemptsSeen, 25);
});
