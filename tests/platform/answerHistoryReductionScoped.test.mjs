// THE YEARLY REDUCTION OF THE ANSWER HISTORY ASKS ONLY FOR ITS OWN DISTRICT'S RECORDS, IN BOTH ITS QUERIES.
//
// Audit four, on release R6 (scopeJobWalks): with the district taken out of the reduction's first query, every
// platform test, the job's own emulator file and the district-jobs suite stayed green. The job
// (reduceStudentAnswerHistory, functions/platformFunctions.js) reads nothing before the first school year has
// ended, so the suites that run every job on the real clock never see its queries. This file gives it a clock
// after a year's end and a database that records what is asked:
//
//   - told a district to walk (jobWalkDistrict's answer when scopeJobWalks is on), each query on the collection,
//     the ended year's and the one for records with no school year, carries `district == <that district>`;
//   - told none (the switch off, the undo), no query names the district: the walk is the one before R6;
//   - the scheduled job hands the reduction jobWalkDistrict's own answer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const store = require('../../functions/lib/studentAnswerHistoryStore.js');
const history = await import('../../functions/shared/studentAnswerHistory.mjs');
const { jobWalkDistrict } = require('../../functions/lib/jobWalkScope.js');
const { withEachDistrict } = require('../../functions/lib/districtRequest.js');
const { DISTRICT_TENANCY } = await import('../../functions/shared/districtTenancy.mjs');

/** A database that answers every query with nothing, and keeps what each one asked. */
const recordingDb = () => {
  const asked = [];
  const query = (collection, wheres) => ({
    where: (field, op, value) => query(collection, [...wheres, [field, op, value]]),
    orderBy: () => query(collection, wheres),
    limit: () => query(collection, wheres),
    startAfter: () => query(collection, wheres),
    get: async () => { asked.push({ collection, wheres }); return { empty: true, docs: [], size: 0 }; },
  });
  return { asked, collection: (name) => query(name, []), batch: () => ({ set() {}, commit: async () => {} }) };
};

// The day after the first known school year's last day: the earliest moment the job reads anything.
const AFTER_A_YEAR_END = Date.parse('2027-05-22T09:23:00Z');
// The pass's district: the current one, the only district a pass runs for without a stand-in.
const { CURRENT_DISTRICT_ID: WALKED } = await import('../../functions/shared/districtProfileData.mjs');
/** The reduction run as the job runs it: inside one district's pass (the store stamps its writes for the pass's district). */
const inAPass = async (run) => {
  let result;
  await withEachDistrict('reduceStudentAnswerHistory', async () => [WALKED], async () => { result = await run(await jobWalkDistrict()); })();
  return result;
};
const districtOf = (entry) => entry.wheres.filter(([field]) => field === 'district');

test('told a district to walk: the ended year\'s query and the no-school-year query each ask for that district only', async () => {
  assert.equal(DISTRICT_TENANCY.scopeJobWalks, true, 'release R6 ships the scoped walks on');
  const db = recordingDb();
  // No switch stood in: the walk's district is what jobWalkDistrict answers inside the pass, as shipped.
  const result = await inAPass((walkDistrict) => {
    assert.equal(walkDistrict, WALKED, 'as shipped, the pass is told its own district to walk');
    return store.reduceEndedAnswerHistory(db, { nowMs: AFTER_A_YEAR_END, walkDistrict });
  });
  assert.ok(result.years.length >= 1, 'a school year has ended by this clock, so the job reads');
  const byYear = db.asked.filter((entry) => entry.wheres.some(([field, , value]) => field === 'schoolYear' && value !== null));
  const noYear = db.asked.filter((entry) => entry.wheres.some(([field, , value]) => field === 'schoolYear' && value === null));
  assert.equal(byYear.length, result.years.length, 'one query for each ended year');
  assert.equal(noYear.length, 1, 'one query for the records with no school year');
  assert.equal(db.asked.length, byYear.length + noYear.length, 'and no other query');
  for (const entry of db.asked) {
    assert.equal(entry.collection, history.STUDENT_ANSWER_HISTORY_COLLECTION);
    assert.deepEqual(districtOf(entry), [['district', '==', WALKED]], `asked for ${WALKED} only: ${JSON.stringify(entry.wheres)}`);
  }
});

test('told no district (scopeJobWalks off, the undo): the same queries, and none names a district', async () => {
  const scopedDb = recordingDb();
  await inAPass((walkDistrict) => store.reduceEndedAnswerHistory(scopedDb, { nowMs: AFTER_A_YEAR_END, walkDistrict }));
  const db = recordingDb();
  await inAPass(() => store.reduceEndedAnswerHistory(db, { nowMs: AFTER_A_YEAR_END, walkDistrict: null }));
  assert.ok(db.asked.length >= 2);
  assert.equal(db.asked.length, scopedDb.asked.length);
  for (const entry of db.asked) assert.deepEqual(districtOf(entry), []);
  assert.deepEqual(db.asked.map((entry) => entry.wheres), scopedDb.asked.map((entry) => entry.wheres.filter(([field]) => field !== 'district')),
    'scoped, each query is the unscoped one with the district added and nothing else');
});

test('before the first year has ended the job asks nothing, scoped or not (why the every-job suites cannot hold this)', async () => {
  for (const walkDistrict of [null, WALKED]) {
    const db = recordingDb();
    assert.deepEqual(await store.reduceEndedAnswerHistory(db, { nowMs: Date.parse('2027-05-21T23:59:00Z'), walkDistrict }), { reduced: 0, years: [] });
    assert.deepEqual(db.asked, []);
  }
});

test('the scheduled job hands the reduction jobWalkDistrict\'s own answer as its walk', () => {
  const source = readFileSync(new URL('../../functions/platformFunctions.js', import.meta.url), 'utf8');
  const job = source.slice(source.indexOf('exports.reduceStudentAnswerHistory = onSchedule('));
  const body = job.slice(0, job.indexOf('\n}));') + 1);
  assert.match(body, /withEachDistrict\("reduceStudentAnswerHistory"/, 'one pass for each district');
  assert.match(body, /const walkDistrict = await jobWalkDistrict\(\);/);
  assert.match(body, /reduceEndedAnswerHistory\(getFirestore\(\), \{\s*walkDistrict,/, 'the pass\'s district is the reduction\'s walk');
});
