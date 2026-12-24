// THE RECORDS NO SCHEDULED JOB'S PASS WALKS (the audit of 2026-12-12, item 5).
//
// With scopeJobWalks on, each pass of a scheduled job walks only the records stamped with its own district
// (functions/lib/jobWalkScope.js), and passes run only for the active districts. A record stamped with any
// other value is walked by no pass:
//
//   ended / suspended   a district whose record says so (no pass runs for it);
//   unknown             a district with no record at all;
//   letter case         the id of an active district in another letter case ("TX-DeSoto"): Firestore's
//                       equality is exact, so its own district's pass does not find it either.
//
// countUnwalkedRecords READS ONLY and REPORTS ONLY: it counts, per walked collection, the records each such
// value holds, the value normalised (trimmed, lower case) and its spellings kept. Nothing here expires,
// restamps or deletes anything; what to do for an ended district is decided with the lead first. Records with
// no district at all are counted apart (`none`): the backfill's own count says what to do with them.
//
// The standing count (`overdue`, per collection and in all): records with no district, or an unknown one,
// created longer ago than their job's period (JOB_WALK_PERIOD_MS). Stamped as they are created (the creation
// stamp, the record triggers), there are none; any is a record its scoped job has already missed.
//
// NO PERSON IN ANY OUTPUT: collection names, district ids and counts only.

import { DISTRICT_FIELD, JOB_WALKED_COLLECTIONS } from '../../functions/shared/districtTenancy.mjs';

export const UNWALKED_REPORT_KIND = 'mathmaster-unwalked-records-report';

const MINUTE = 60 * 1000;
/**
 * How often the job that walks each collection runs (its schedule; the shortest when two walk it). A record
 * with no district, or an unknown one, older than this was not stamped in time for its job's next pass: with
 * scopeJobWalks on, that pass did not see it (the standing count, the lead's order of 2026-12-12).
 */
export const JOB_WALK_PERIOD_MS = Object.freeze({
  classroomLinks: 5 * MINUTE, // queueClassroomGradeCheckpoints, queueClassroomSectionGradeCheckpoints
  liveChallengeMatchResults: 15 * MINUTE, // retryLiveChallengeAchievementJobs
  liveChallengeRooms: 15 * MINUTE,
  liveChallengeAchievementJobs: 15 * MINUTE,
  disciplineIncidents: 10 * MINUTE, // submitDisciplineFormsOnSchedule
  weeklyPathClassroomConfig: 7 * 24 * 60 * MINUTE, // publishWeeklyPathGrades
  teamsSyncClasses: 30 * MINUTE, // publishTeamsSyncTargetsOnSchedule
  studentResponseCheckpoints: MINUTE, // finalizeStudentResponseCheckpoints
  classroomPushQueue: MINUTE, // drainClassroomPushQueue
  examSessions: 5 * MINUTE, // finalizeAbandonedSecureExams
  liveChallengePrivate: MINUTE, // closeOverdueLiveChallengeRounds
  presence: 5 * MINUTE, // expireStaleStudentPresence
  liveSpotlightFrames: 5 * MINUTE, // deleteExpiredStudentSpotlightFrames
  askTeacherQuestions: 24 * 60 * MINUTE, // expireAskTeacherQuestions
  accessMoves: 5 * MINUTE, // finishAccessMoves
});
export const UNWALKED = Object.freeze({ ENDED: 'ended', SUSPENDED: 'suspended', UNKNOWN: 'unknown', LETTER_CASE: 'letter case' });

const normal = (value) => String(value).trim().toLowerCase();

/**
 * Why no pass walks a record stamped `value`, or null when its district's pass does. `statusById` is each
 * district record's status by its id ({ 'tx-desoto': 'active', ... }).
 */
export const unwalkedBecause = (value, statusById) => {
  if (typeof value !== 'string') return UNWALKED.UNKNOWN;
  if (statusById[value] === 'active') return null;
  const ids = Object.keys(statusById);
  const sameLetters = ids.filter((id) => normal(id) === normal(value));
  if (sameLetters.some((id) => statusById[id] === 'active')) return UNWALKED.LETTER_CASE;
  const status = statusById[value] ?? statusById[sameLetters[0]];
  if (status === 'ended') return UNWALKED.ENDED;
  if (status === 'suspended') return UNWALKED.SUSPENDED;
  return UNWALKED.UNKNOWN;
};

/** READS ONLY: one collection, a page at a time, the district field only. */
const countCollection = async ({ db, collection, statusById, pageSize, nowMs }) => {
  const counted = { collection, records: 0, none: 0, unwalked: {}, overdue: 0 };
  // Created longer ago than its job's period (a record whose creation time is not known counts as overdue).
  const overdue = (doc) => {
    const createdMs = doc.createTime?.toMillis?.();
    return !Number.isFinite(createdMs) || nowMs - createdMs > (JOB_WALK_PERIOD_MS[collection] ?? 0);
  };
  let cursor = null;
  for (;;) {
    let query = db.collection(collection).select(DISTRICT_FIELD).orderBy('__name__').limit(pageSize);
    if (cursor) query = query.startAfter(cursor);
    // eslint-disable-next-line no-await-in-loop
    const { docs } = await query.get();
    for (const doc of docs) {
      counted.records += 1;
      const value = doc.data()?.[DISTRICT_FIELD];
      if (value === undefined || value === null) {
        counted.none += 1;
        if (overdue(doc)) counted.overdue += 1;
        continue;
      }
      const why = unwalkedBecause(value, statusById);
      if (!why) continue;
      if ((why === UNWALKED.UNKNOWN || why === UNWALKED.LETTER_CASE) && overdue(doc)) counted.overdue += 1;
      const key = typeof value === 'string' ? normal(value) : JSON.stringify(value);
      const entry = (counted.unwalked[key] ||= { why, records: 0, spellings: [] });
      entry.records += 1;
      if (!entry.spellings.includes(String(value))) entry.spellings.push(String(value));
    }
    if (docs.length < pageSize) return counted;
    cursor = docs.at(-1).id;
  }
};

/**
 * READS ONLY, REPORTS ONLY: every walked collection, counted. `statusById` is each district record's status
 * by id. Returns the report: per collection, its records, those with no district, and those no pass walks by
 * normalised district value (why, how many, which spellings); and the totals by why.
 */
export const countUnwalkedRecords = async ({ db, statusById, collections = JOB_WALKED_COLLECTIONS, pageSize = 500, now = () => new Date() }) => {
  const counted = [];
  for (const collection of collections) {
    // eslint-disable-next-line no-await-in-loop
    counted.push(await countCollection({ db, collection, statusById, pageSize, nowMs: now().getTime() }));
  }
  const byWhy = Object.fromEntries(Object.values(UNWALKED).map((why) => [why, 0]));
  counted.forEach((entry) => Object.values(entry.unwalked).forEach(({ why, records }) => { byWhy[why] += records; }));
  return {
    kind: UNWALKED_REPORT_KIND, countedAt: now().toISOString(), collections: counted, byWhy, unwalked: Object.values(byWhy).reduce((sum, count) => sum + count, 0),
    overdue: counted.reduce((sum, entry) => sum + entry.overdue, 0),
  };
};

/** One line per collection with records no pass walks, as an operator reads them; nothing when there are none. */
export const unwalkedSummary = (report) => report.collections
  .filter((entry) => Object.keys(entry.unwalked).length)
  .map((entry) => `${entry.collection}: ${Object.entries(entry.unwalked).sort(([a], [b]) => a.localeCompare(b))
    .map(([district, { why, records, spellings }]) => `${records} of "${district}" (${why}${spellings.length > 1 || spellings[0] !== district ? `; written ${spellings.map((spelling) => `"${spelling}"`).join(', ')}` : ''})`).join(', ')}`);
