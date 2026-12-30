/*
 * EVERY ATTEMPT'S ANSWER, THE YEARLY REDUCTION (reduceStudentAnswerHistory),
 * against the Firestore emulator: the job's own query, with a clock.
 *
 * - The scheduled job, on the real clock, reduces only a year that has ended
 *   by today: its own 2001-02, nothing of another file's.
 * - Up to and including the year's last day, nothing is reduced.
 * - The day after, each of that year's records keeps its first attempt only;
 *   a later year's record and an already-reduced one are left alone.
 *
 * ITS OWN RECORDS ONLY. `npm run test:challenge-finish` runs every file in
 * tests/integration at once on one emulator, and the reduction reaches every
 * record of a year in the collection: another file's record of this school
 * year (studentAnswerHistoryCapture.test.mjs writes them) was counted here, and
 * cut to its first attempt under that file. Every record this file writes
 * carries a district no other file uses, and each reduction it runs walks that
 * district only (`walkDistrict`, the scoped job walk's own filter), so every
 * count stays exact and no other file's record is touched. The scheduled job
 * (the first test) runs as shipped on the real clock: since release R6
 * (scopeJobWalks on) its pass is scoped to the current district, so it reduces
 * every ended year's records of that district; before R6 it was unscoped.
 * It runs under a year table
 * of this process only (each file is its own process under node --test)
 * whose one year, 2001-02, no other file writes and which ended long ago: so
 * on any day it reduces this file's record of that year and nothing of
 * another file's, while this file's records of 2026-27 and 2027-28, years
 * that table does not know, are left as they are.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { standInClaimNotRequired, standInOver } from '../platform/helpers/claimNotRequired.mjs';
import { standInDistrictsFromTheList } from '../platform/helpers/districtsFromTheList.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();
// R7 (knownDistrictsFromRecords on as shipped): the scheduled jobs run here have no district record in this
// file's database, and as shipped a job told no list fails before any pass when the current district has no
// active, valid record. These cases measure their own subject, not which districts are known, so they stand
// knownDistrictsFromRecords in as off, by name: release R7's undo, with every assertion as it was
// (tests/platform/helpers/districtsFromTheList.mjs says where R7 as shipped is measured). Not undone, as above.
standInDistrictsFromTheList();

const { db, fns, repo } = await import('./canonicalPersistenceHarness.mjs');
const require = createRequire(import.meta.url);
const store = require(path.join(repo, 'functions/lib/studentAnswerHistoryStore.js'));
const history = await import('../../functions/shared/studentAnswerHistory.mjs');
const { CURRENT_DISTRICT_ID } = await import('../../functions/shared/districtProfileData.mjs');
// Stamping (stampNewWrites) has shipped on since R1; this file's records carry a district of their own, which
// stamping would refuse to write over, so stamping is named off for the whole file (its own process).
let restoreTenancy;

const HISTORY = db.collection('studentAnswerHistory');
// A district no other file writes: this file's records, and its reductions' walk.
const DISTRICT = 'answer-history-reduction-test';
const own = { walkDistrict: DISTRICT };
// The first test's year table: one year no other file writes, ended long ago.
const JOB_ONLY_YEAR = '2001-02';
const JOB_YEAR_ENDS = { [JOB_ONLY_YEAR]: '2002-05-24' };
const IDS = ['ahreduce-ended', 'ahreduce-later', 'ahreduce-done'];
const record = (studentId, { schoolYear, attempts, reducedAt = null }) => {
  let next = history.newHistoryRecord({ kind: 'assignment', studentId, assignmentId: 'a1', questionIndex: 0, variantIndex: 0, schoolYear });
  for (let n = 1; n <= attempts; n += 1) {
    next = history.appendHistoryAttempt(next, history.buildHistoryAttempt({ attemptNumber: n, submissionId: `s${n}`, response: { value: String(n) } }));
  }
  return { ...next, reducedAt, district: DISTRICT };
};
const snapshot = async () => Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, (await HISTORY.doc(id).get()).data()])));

before(async () => {
  // Over the file's own stand-in (claimRequired off, above), which standInDistrictTenancyForTest alone would replace.
  restoreTenancy = standInOver({ stampNewWrites: false });
  await HISTORY.doc('ahreduce-ended').set(record('ahreduce-ended', { schoolYear: '2026-27', attempts: 5 }));
  await HISTORY.doc('ahreduce-later').set(record('ahreduce-later', { schoolYear: '2027-28', attempts: 3 }));
  await HISTORY.doc('ahreduce-done').set(record('ahreduce-done', { schoolYear: '2026-27', attempts: 1, reducedAt: new Date('2027-05-23T00:00:00Z') }));
});
after(async () => {
  restoreTenancy?.();
  await Promise.all(IDS.map((id) => HISTORY.doc(id).delete()));
});

test('the scheduled job, run on the real clock, reduces only a year that has ended by today: its own 2001-02, nothing of another file\'s', async () => {
  const restore = history.standInSchoolYearEndsForTest(JOB_YEAR_ENDS);
  const jobRecord = HISTORY.doc('ahreduce-job-year');
  const otherDistrictRecord = HISTORY.doc('ahreduce-job-year-other');
  try {
    // R6 (scopeJobWalks on as shipped): the job's pass asks only for the current district's records, so the one
    // record the job is to reduce carries the current district, not this file's own. Its year, 2001-02, is still
    // written by no other file, so the count stays exact; this file's other records keep this file's district and
    // the job, scoped, does not reach them.
    await jobRecord.set({ ...record('ahreduce-job-year', { schoolYear: JOB_ONLY_YEAR, attempts: 4 }), district: CURRENT_DISTRICT_ID });
    // THE JOB IS HELD SCOPED (audit four, on R6): a record of the SAME ended year in another district (this file's
    // own) is left whole by the job's pass. Without the district in the job's first query it would be cut to its
    // first attempt, and nothing else in this file or in the district-jobs suite would say so.
    await otherDistrictRecord.set(record('ahreduce-job-year-other', { schoolYear: JOB_ONLY_YEAR, attempts: 4 }));
    const otherBefore = (await otherDistrictRecord.get()).data();
    assert.notEqual(otherBefore.district, CURRENT_DISTRICT_ID);
    const before = await snapshot();
    await fns.reduceStudentAnswerHistory.run({});
    assert.deepEqual((await otherDistrictRecord.get()).data(), otherBefore, 'another district\'s record of the same ended year: the scoped job does not reach it');
    const after = await snapshot();
    assert.deepEqual(after['ahreduce-later'], before['ahreduce-later']);
    assert.deepEqual(after['ahreduce-done'], before['ahreduce-done']);
    // 2026-27 is not in the stand-in table, so on any day its record is left as it is.
    assert.deepEqual(after['ahreduce-ended'], before['ahreduce-ended'], '2026-27 is unknown to the stand-in table: untouched');
    // 2001-02, ended on any real clock: its record keeps its first attempt only.
    assert.deepEqual((await jobRecord.get()).data().attempts.map((entry) => entry.attemptNumber), [1]);
  } finally {
    restore();
    await jobRecord.delete();
    await otherDistrictRecord.delete();
  }
  // Put the record back for the clock test.
  await HISTORY.doc('ahreduce-ended').set(record('ahreduce-ended', { schoolYear: '2026-27', attempts: 5 }));
});

test('with a clock: nothing before the year has ended; the day after, that year keeps its first attempt only', async () => {
  const before = await snapshot();
  assert.deepEqual(await store.reduceEndedAnswerHistory(db, { ...own, nowMs: Date.parse('2027-05-21T23:59:00Z') }), { reduced: 0, years: [] });
  assert.deepEqual(await snapshot(), before);

  const reduced = await store.reduceEndedAnswerHistory(db, { ...own, nowMs: Date.parse('2027-05-22T09:23:00Z') });
  assert.equal(reduced.reduced, 1);
  const after = await snapshot();
  assert.deepEqual(after['ahreduce-ended'].attempts.map((entry) => entry.attemptNumber), [1]);
  assert.equal(after['ahreduce-ended'].attemptsSeen, 5);
  assert.ok(after['ahreduce-ended'].reducedAt);
  assert.deepEqual(after['ahreduce-later'], before['ahreduce-later'], 'a year that has not ended');
  assert.deepEqual(after['ahreduce-done'], before['ahreduce-done'], 'already reduced');
  assert.equal((await store.reduceEndedAnswerHistory(db, { ...own, nowMs: Date.parse('2027-05-23T09:23:00Z') })).reduced, 0, 'a second night changes nothing');
});

test('a record made after the last known year end: left whole while no year covers it, then dated and reduced once its year is added and has ended', async () => {
  const id = 'ahreduce-late';
  let late = history.newHistoryRecord({ kind: 'assignment', studentId: id, assignmentId: 'a1', questionIndex: 0, variantIndex: 0, schoolYear: null, now: new Date('2027-06-10T15:00:00Z') });
  for (const [n, at] of [[1, '2027-06-10T15:00:00Z'], [2, '2027-09-01T15:00:00Z']]) {
    late = history.appendHistoryAttempt(late, history.buildHistoryAttempt({ attemptNumber: n, submissionId: `s${n}`, occurredAt: at, response: { value: String(n) } }));
  }
  await HISTORY.doc(id).set({ ...late, district: DISTRICT });
  try {
    const kept = await store.reduceEndedAnswerHistory(db, { ...own, nowMs: Date.parse('2030-01-10T09:23:00Z') });
    assert.equal(kept.unknown, 1);
    assert.equal((await HISTORY.doc(id).get()).data().attempts.length, 2);
    const restore = history.standInSchoolYearEndsForTest({ '2026-27': '2027-05-21', '2027-28': '2028-05-26' });
    try {
      const reduced = await store.reduceEndedAnswerHistory(db, { ...own, nowMs: Date.parse('2030-01-10T09:23:00Z') });
      assert.ok(reduced.reduced >= 1);
      const after = (await HISTORY.doc(id).get()).data();
      assert.equal(after.schoolYear, '2027-28');
      assert.deepEqual(after.attempts.map((entry) => entry.attemptNumber), [1]);
    } finally {
      restore();
    }
  } finally {
    await HISTORY.doc(id).delete();
  }
});

test('more than one page of records with no school year: a record behind a full page of ones no year covers is still reached', async () => {
  const at = (when) => {
    let next = history.newHistoryRecord({ kind: 'assignment', studentId: 'ahpage', assignmentId: 'a1', questionIndex: 0, variantIndex: 0, schoolYear: null, now: new Date(when) });
    for (const n of [1, 2]) next = history.appendHistoryAttempt(next, history.buildHistoryAttempt({ attemptNumber: n, submissionId: `s${n}`, occurredAt: when, response: { value: String(n) } }));
    return { ...next, district: DISTRICT };
  };
  // Ordered by id: two that no year covers (2031), then one whose year (2027-28) has ended.
  const docs = { 'ahpage-0': at('2031-02-01T15:00:00Z'), 'ahpage-1': at('2031-02-02T15:00:00Z'), 'ahpage-2': at('2027-06-10T15:00:00Z') };
  await Promise.all(Object.entries(docs).map(([id, data]) => HISTORY.doc(id).set(data)));
  const restore = history.standInSchoolYearEndsForTest({ '2026-27': '2027-05-21', '2027-28': '2028-05-26' });
  try {
    const result = await store.reduceEndedAnswerHistory(db, { ...own, nowMs: Date.parse('2030-01-10T09:23:00Z'), pageSize: 2, maxRounds: 3 });
    assert.equal(result.unknown, 2);
    const third = (await HISTORY.doc('ahpage-2').get()).data();
    assert.equal(third.schoolYear, '2027-28', 'the record on the second page was reached');
    assert.equal(third.attempts.length, 1);
    assert.equal((await HISTORY.doc('ahpage-0').get()).data().attempts.length, 2, 'no year covers it: kept whole');
  } finally {
    restore();
    await Promise.all(Object.keys(docs).map((id) => HISTORY.doc(id).delete()));
  }
});
