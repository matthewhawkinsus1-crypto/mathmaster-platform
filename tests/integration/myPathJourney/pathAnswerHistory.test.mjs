/*
 * EVERY ATTEMPT'S ANSWER ON MY MATH PATH (capture C2), against the Firestore
 * emulator, through the real callables (journeyHarness.mjs).
 *
 * 1. OFF IS BYTE FOR BYTE TODAY'S. The same session (a wrong answer, then
 *    right ones) is worked twice from an empty project: once with this code
 *    with nothing captured, and once with the answer history writer replaced by a
 *    function that does nothing, which is exactly the code before the capture
 *    (its only change to submitPathResponse is to call the writer after its
 *    own transaction). Every document in the project and every answer the
 *    callables gave must be identical, apart from clock values and the ids the
 *    server makes up. Held for each of the two switches the capture needs:
 *    district stamping off with the capture's switch on in the database, and
 *    as shipped since R1, stamping on with the capture's switch off.
 * 2. Stamping on and the switch on: each attempt is kept, the first one first,
 *    with its district; a resent submission adds nothing.
 */
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';

const h = await import('./journeyHarness.mjs');
const { standInDistrictTenancyForTest } = await import('../../../functions/shared/districtTenancy.mjs');
const require = createRequire(path.join(h.repo, 'functions/package.json'));
const store = require('./lib/studentAnswerHistoryStore.js');

const STUDENT = { id: 'ah-path-student' };
const FLAG = 'platformFlags/studentDataCapture';
const world = async (captureOn = true) => {
  await h.emptyProject();
  h.forgetApplied();
  await h.writeAll([...h.classWorld([STUDENT]), [FLAG, { assignmentAnswerHistory: captureOn, pathAnswerHistory: captureOn }]]);
};
const WORK = [false, true, true, true, true, true];

// What differs between two runs by design: the clock, and ids the server makes up.
const CLOCK_KEY = /(At|Ms|Time|time|timestamp|Seconds|Key)$/;
// A document id Firestore makes up: 20 letters and digits.
const AUTO_ID = /^[A-Za-z0-9]{20}$/;
// `madeUp`: the ids Firestore made up in the run (madeUpIds). Each is masked
// wherever it stands, whatever its letters: one with no digit (about 3 in 100)
// was missed by the pattern below, so that run's session id differed from the
// other's (main's run on fb879ab89). The pattern still masks the ids the code
// makes up itself (ev_…, qi_…, submission_…, pathlock_…: hex, never a fixed word).
const canonical = (madeUp = new Set()) => {
  // Every made-up id reads the same: their random order would otherwise decide
  // the numbering. The documents are then compared as sorted lists.
  const id = () => '<id>';
  const MADE_UP = /\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[a-z])[A-Za-z0-9_-]{16,}\b/g;
  const FIRESTORE_MADE_UP = madeUp.size ? new RegExp(`\\b(?:${[...madeUp].join('|')})\\b`, 'g') : null;
  const fix = (value, key = '') => {
    if (value === null || value === undefined) return value;
    if (typeof value?.toMillis === 'function' || value instanceof Date) return '<time>';
    if (typeof value === 'string') {
      if (/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(value) || CLOCK_KEY.test(key)) return '<time>';
      if (/^[{[]/.test(value)) {
        // A document's stored JSON (a recap entry): its clock values too.
        try { return JSON.stringify(fix(JSON.parse(value))); } catch { /* not JSON */ }
      }
      return (FIRESTORE_MADE_UP ? value.replace(FIRESTORE_MADE_UP, id) : value).replace(MADE_UP, id);
    }
    if (typeof value === 'number' && CLOCK_KEY.test(key)) return '<time>';
    if (typeof value === 'number' && value > 1_600_000_000_000) return '<time>';
    if (Array.isArray(value)) return value.map((entry) => fix(entry));
    if (typeof value === 'object') {
      return Object.fromEntries(Object.keys(value).sort().map((name) => [fix(name), fix(value[name], name)]));
    }
    return value;
  };
  return fix;
};
const everything = async () => {
  const out = [];
  const walk = async (collections) => {
    for (const collection of collections.sort((a, b) => a.id.localeCompare(b.id))) {
      // eslint-disable-next-line no-await-in-loop
      const docs = (await collection.get()).docs;
      for (const doc of docs) {
        out.push([doc.ref.path, doc.data()]);
        // eslint-disable-next-line no-await-in-loop
        await walk(await doc.ref.listCollections());
      }
    }
  };
  await walk(await h.db.listCollections());
  return out;
};
/*
 * One session worked through the real callables: start, then for each answer
 * (false wrong, true right) issue and submit. Not the harness's workSession,
 * which also applies the mastery trigger: that is not submitPathResponse, and
 * it applies the evidence in the random order of its ids, so two runs differ.
 */
const { readStoredItem } = require('./lib/secureItemStorage.js');
const workSession = async (answers, prefix) => {
  const started = await h.asStudent(STUDENT.id, 'startMyMathPathSession', { targetAlignmentKey: `texas:${h.SKILL}` });
  const sessionId = started.sessionId || started.session?.sessionId;
  assert.ok(sessionId, `the session started: ${JSON.stringify(started)}`);
  const results = [];
  let issued = null;
  for (const [index, right] of answers.entries()) {
    // eslint-disable-next-line no-await-in-loop
    const session = (await h.db.collection('pathSessions').doc(sessionId).get()).data();
    if (session.status !== 'active') break;
    if (!session.currentQuestion) {
      // eslint-disable-next-line no-await-in-loop
      issued = await h.asStudent(STUDENT.id, 'issueNextQuestion', { sessionId });
      assert.ok(!issued.refused, JSON.stringify(issued));
    }
    // eslint-disable-next-line no-await-in-loop
    const stored = readStoredItem((await h.db.collection('pathSessions').doc(sessionId).get()).data().currentQuestion) || {};
    const key = Object.fromEntries((stored.privateGrading?.fields || []).map((field) => [field.id || field.fieldId, String(field.expected ?? '')]));
    const responses = right ? key : Object.fromEntries(Object.keys(key).map((fieldId) => [fieldId, '999']));
    // eslint-disable-next-line no-await-in-loop
    const submitted = await h.asStudent(STUDENT.id, 'submitPathResponse', {
      sessionId, questionInstanceId: issued.questionInstance?.questionInstanceId, submissionId: `${prefix}-${index}`, responsePayload: { responses },
    });
    results.push({ right, submitted });
  }
  return { sessionId, results };
};

// The ids Firestore made up in a run: every document id of Firestore's shape
// that was not in the world before the run. A fixed id (a class, a student)
// was there before, so it is never masked.
const madeUpIds = (before, now) => {
  const seeded = new Set(before.flatMap(([docPath]) => docPath.split('/')));
  return new Set(now.flatMap(([docPath]) => docPath.split('/')).filter((segment) => AUTO_ID.test(segment) && !seeded.has(segment)));
};

const run = async (captureOn = true) => {
  await world(captureOn);
  const seeded = await everything();
  const worked = await workSession(WORK, 'ah-sub');
  const all = await everything();
  const fix = canonical(madeUpIds(seeded, all));
  const answers = fix(worked.results.map((entry) => entry.submitted));
  const docs = all.map(([docPath, data]) => [fix(docPath), fix(data)])
    .sort((a, b) => a[0].localeCompare(b[0]) || JSON.stringify(a[1]).localeCompare(JSON.stringify(b[1])));
  return { answers, docs, worked };
};

const REAL = store.recordPathAttempt;
after(() => { store.recordPathAttempt = REAL; });

const sameAsBeforeTheCapture = async (captureOn) => {
  store.resetCaptureSwitchCache();
  const shipped = await run(captureOn);
  store.recordPathAttempt = async () => 'stubbed';
  let before;
  try {
    before = await run(captureOn);
  } finally {
    store.recordPathAttempt = REAL;
  }
  assert.ok(shipped.worked.results.length >= 2, 'the session was worked');
  assert.equal(shipped.worked.results[0].submitted.grading?.isCorrect, false, 'the first answer was wrong');
  assert.deepEqual(shipped.answers, before.answers, 'every answer the callable gave is the same');
  assert.deepEqual(shipped.docs.map(([docPath]) => docPath), before.docs.map(([docPath]) => docPath), 'the same documents');
  assert.deepEqual(shipped.docs, before.docs, 'every document is the same');
  assert.equal(shipped.docs.filter(([docPath]) => docPath.startsWith('studentAnswerHistory/')).length, 0, 'no history is written');
};

test('stamping off, the switch on in the database: every document and every answer is exactly what the code before the capture gives', async () => {
  const restore = standInDistrictTenancyForTest({ stampNewWrites: false });
  try {
    await sameAsBeforeTheCapture(true);
  } finally {
    restore();
    store.resetCaptureSwitchCache();
  }
});

test('as shipped (R1, stamping on), the switch off in the database: the same, and nothing is kept', async () => {
  await sameAsBeforeTheCapture(false);
  store.resetCaptureSwitchCache();
});

test('stamping and the switch on: each attempt is kept, the wrong one first, with its district; a resent submission adds nothing', async () => {
  const restore = standInDistrictTenancyForTest({ stampNewWrites: true });
  try {
    store.resetCaptureSwitchCache();
    await world();
    const worked = await workSession([false, true], 'ah-on');
    const found = await h.db.collection('studentAnswerHistory').where('studentId', '==', STUDENT.id).get();
    assert.equal(found.size, 1, 'one question, one record');
    const record = found.docs[0].data();
    assert.equal(found.docs[0].id, `${STUDENT.id}__path__${worked.sessionId}__${record.questionInstanceId}`);
    assert.equal(record.kind, 'path');
    assert.equal(typeof record.district, 'string', 'stamped at its first write');
    assert.equal(record.pathSessionId, worked.sessionId);
    assert.deepEqual(record.attempts.map((entry) => [entry.attemptNumber, entry.isCorrect, entry.source]), [[1, false, 'path'], [2, true, 'path']]);
    assert.deepEqual(JSON.parse(record.attempts[0].response), { responses: { answer: '999' } });
    // A device retrying the last submission gets its stored answer and adds nothing.
    const last = worked.results.at(-1).submitted;
    const again = await h.asStudent(STUDENT.id, 'submitPathResponse', {
      sessionId: worked.sessionId, questionInstanceId: record.questionInstanceId, submissionId: last.submissionId, responsePayload: { responses: { answer: '0' } },
    });
    assert.deepEqual(again.grading, last.grading);
    assert.equal((await found.docs[0].ref.get()).data().attempts.length, 2);
  } finally {
    restore();
    store.resetCaptureSwitchCache();
  }
});
