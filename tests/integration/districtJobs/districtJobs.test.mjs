// THE FOURTEEN SCHEDULED JOBS WITH TWO DISTRICTS, MEASURED IN THE EMULATOR
// (the lead's order of 2026-12-11; docs/plans/2026-12-10-scheduled-jobs-per-district-design.md).
//
// Every scheduled job is wrapped with withEachDistrict (functions/lib/districtRequest.js) and was
// proven identical with one district. This suite runs each job, by its real code against the
// Firestore emulator, with TWO districts that each have the same work waiting, and measures:
//
//   1. it runs once per active district, and a suspended or ended district is skipped;
//   2. what each district's pass reads and writes, counted by the district guard
//      (functions/lib/districtGuard.js: a record read is this district's, another's, or unstamped),
//      and which other district's records the pass changed (the database before and after the pass);
//   3. a failure in district B's pass does not stop district A's.
//
// MEASUREMENT ONLY. No job's behaviour is changed. Where a job crosses districts, the table pins
// what happens today; the day a job is made per-district, its row fails and is turned round.
//
// THE DISTRICT LIST. The design's decision 2: a run's districts are the `districts` records whose
// status is `active`. The server's own lister reads them (functions/lib/districtRequest.js
// currentDistrictOnly, with knownDistrictsFromRecords on; the Live Challenge series, LC1/LC2), and this
// suite runs it: nothing of the wrapper is stood in, each pass is only observed as it starts and ends.
// Every measured run has knownDistrictsFromRecords on; one more run per job has every switch off as
// before R1 (the lister off too), which runs the current district alone, asking exactly what the first
// pass asks.
//
// THE SECOND DISTRICT is made up, as the two-district rehearsal makes it (standInDistrictProfilesForTest),
// with the current district's own profile under another name (every feature it has on). Its records are district A's world from
// the callable-isolation suite, copied under its own ids. A third district is suspended and a
// fourth has ended: each has a record and nothing else.
//
// Each job runs with every switch off as before R1 (stampNewWrites and dualWriteDistrictSettings off
// too: SWITCHES_OFF) but the districts listed from their records, and with
// requestDistrictFromAccount and stampNewWrites on as well (what a second district needs: the request's district decides the stamp and
// the feature switches). Google Classroom is a recording stub; any other network call is refused
// and recorded.
//
//   npm run test:district-jobs:emulator
//
// EMULATOR ONLY: a demo- project, and it stops if not pointed at the emulator.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { AsyncResource } from 'node:async_hooks';
import fs from 'node:fs';
import Module, { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DISTRICT_FIELD, DISTRICT_TENANCY, JOB_WALKED_COLLECTIONS, jobWalksReadiness, placeIsStamped, standInDistrictProfilesForTest, standInDistrictTenancyForTest,
} from '../../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from '../../../functions/shared/districtProfileData.mjs';
import { DISTRICT_SETTINGS_PLACES, sharedSettingsPath } from '../../../functions/shared/sharedSettingsDocs.mjs';
import { buildDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { districtRecordFromProfile } from '../../../functions/shared/districtRecord.mjs';
import { isEmulatorOnlyProject, seedEmulator } from '../../../scripts/lib/districtTestFixture.mjs';
import { isolationWorld } from '../callableIsolation/callableIsolationWorld.mjs';
import { OFF_PATH } from './offPathShapes.mjs';
import { CLOCK_DATE_FIELDS, datesAsDistances } from './clockDates.mjs';
import { listDeployableFunctions } from '../../../scripts/lib/functionsInventory.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-jobs';
const HOST = process.env.FIRESTORE_EMULATOR_HOST;
assert.ok(HOST, 'This test runs only inside the Firestore emulator (npm run test:district-jobs:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

/** District A is today's district; B is made up; C is suspended and D has ended. */
const A = CURRENT_DISTRICT_ID;
const B = 'rehearsal-b';
const C = 'rehearsal-c';
const D = 'rehearsal-d';
// B is A's own profile under another name: the same connectors and every feature A has on.
standInDistrictProfilesForTest({ [B]: { ...DISTRICT_PROFILE_DATA[A], name: 'Rehearsal District B', shortName: 'Rehearsal B' } });

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));

/* --- Outside every request: the suite's own reads never count in a pass ----------------------- */

// Bound here, at load, where no request is running: whatever runs through it runs outside the
// guard's request, so the suite's snapshots of the database are never counted in a job's pass.
const outsideAnyRequest = AsyncResource.bind((fn) => fn());

/* --- Google Classroom: a recording stub; every other network call refused ---------------------- */

const network = [];
const classroomPath = functionsRequire.resolve('./lib/classroom.js');
const realClassroom = functionsRequire('./lib/classroom.js');
const classroomStub = new Proxy(realClassroom, {
  get: (target, key) => (typeof target[key] === 'function'
    ? async () => { network.push(`classroom.${String(key)}`); return {}; }
    : target[key]),
});
const classroomModule = new Module(classroomPath);
classroomModule.filename = classroomPath;
classroomModule.loaded = true;
classroomModule.exports = classroomStub;
functionsRequire.cache[classroomPath] = classroomModule;
// The real fetch, kept before the suite refuses the network: the emulator is local.
const fetchEmulator = globalThis.fetch;
const FORM_PAGE = fs.readFileSync(path.join(repoRoot, 'tests/platform/fixtures/campusViolationTrackerForm.html'), 'utf8');
globalThis.fetch = async (url, options = {}) => {
  const host = new URL(String(url)).host;
  network.push(`fetch ${options.method || 'GET'} ${host}`);
  if (host === 'docs.google.com') {
    return options.method === 'POST'
      ? { status: 200, ok: true, url, text: async () => '' }
      : { status: 200, ok: true, url, text: async () => FORM_PAGE };
  }
  throw new Error(`network refused in this suite: ${host}`);
};

/* --- The wrapper, observed; the district list, stood in ---------------------------------------- */

const requestPath = functionsRequire.resolve('./lib/districtRequest.js');
const realRequest = functionsRequire('./lib/districtRequest.js');
const guard = functionsRequire('./lib/districtGuard.js');
const passes = [];
let failIn = null;

const { initializeApp } = functionsRequire('firebase-admin/app');
const { FieldValue, getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore(initializeApp({ projectId: PROJECT }, 'district-jobs-test'));

// Each run reads the district records afresh (the reader keeps its answer a minute per server instance).
const districtRecords = functionsRequire('./lib/districtRecords.js');

const standIn = new Module(requestPath);
standIn.filename = requestPath;
standIn.loaded = true;
standIn.exports = {
  ...realRequest,
  withEachDistrict: (name, list, handler) => realRequest.withEachDistrict(name, list, async function observedPass(...args) {
    const { district } = realRequest.currentDistrictRequest();
    const networkFrom = network.length;
    const before = await outsideAnyRequest(() => everyDocument());
    let error = null;
    const queries = [];
    passQueries = queries;
    try {
      if (failIn === district) throw new Error(`an injected failure in ${district}'s pass`);
      return await handler.apply(this, args);
    } catch (caught) {
      error = caught;
      throw caught;
    } finally {
      passQueries = null;
      const summary = guard.currentRequestSummary();
      const afterPass = await outsideAnyRequest(() => everyDocument());
      passes.push({ name, district, summary, queries, changed: changedBetween(before, afterPass), network: network.slice(networkFrom), error: error ? String(error.message) : null });
    }
  }),
};
functionsRequire.cache[requestPath] = standIn;

/* --- The real functions, and the guard on the real library -------------------------------------- */

const fns = functionsRequire('./index.js');
const { publicationDocumentId } = functionsRequire('./lib/publication.js');
const sectionJobs = functionsRequire('./classroomSectionEntry.js').cloudFunctions;
const library = functionsRequire('@google-cloud/firestore');
guard.installDistrictGuard({ firestore: library, classify: await guard.loadDistrictClassify(), aggregateQuery: db.collection('grades').count().constructor });
after(() => guard.uninstallDistrictGuardForTest());

/*
 * THE SHAPE OF EVERY QUERY A PASS ASKS (the audit of 2026-12-12, item 7): its collection, its filters (field,
 * operator and value, with district ids and the world's id prefixes named, times and numbers left out), its
 * order, its limit and its selection; and each getAll's collection, size and field mask. Recorded on top of
 * the guard, only while a pass runs, so that "identical when off" is held to every read's shape, not only
 * to what crossed.
 */
let passQueries = null;
const named = (text) => String(text).replace(/iso-(a|bb)/g, '{p}').replace(new RegExp(`\\b${CURRENT_DISTRICT_ID}\\b`, 'g'), 'A').replace(/\brehearsal-b\b/g, 'B');
const valueShape = (value) => {
  if (typeof value === 'string') return JSON.stringify(named(value));
  if (typeof value === 'boolean' || value === null) return String(value);
  if (Array.isArray(value)) return `[${value.length}]`;
  if (typeof value === 'number') return '<number>';
  return '<time>';
};
const filterShape = (filter) => (Array.isArray(filter.filters)
  ? `(${filter.filters.map(filterShape).join(` ${filter.operator} `)})`
  : `${filter.field.formattedName} ${filter.op} ${valueShape(filter.value)}`);
const queryShape = (options) => [
  options.allDescendants ? `group ${options.collectionId}` : named(options.parentPath.relativeName ? `${options.parentPath.relativeName}/${options.collectionId}` : options.collectionId),
  ...options.filters.map((filter) => `where ${filterShape(filter)}`),
  ...options.fieldOrders.map((order) => `orderBy ${order.field.formattedName}${order.direction === 'DESCENDING' ? ' desc' : ''}`),
  ...(options.startAt ? ['startAfter'] : []),
  ...(options.limit !== undefined ? [`limit ${options.limit}`] : []),
  ...(options.projection ? [`select ${options.projection.fields.map((field) => field.fieldPath).join(',') || '(none)'}`] : []),
].join(' ');
const libraryGet = library.Query.prototype.get;
// The queries a run asks outside its passes (the district list), recorded while a run is measured.
let runQueries = null;
library.Query.prototype.get = function recordedGet(...args) {
  if (passQueries && this._queryOptions) passQueries.push(queryShape(this._queryOptions));
  else if (runQueries && this._queryOptions) runQueries.push(queryShape(this._queryOptions));
  return libraryGet.apply(this, args);
};
const libraryGetAll = library.Firestore.prototype.getAll;
library.Firestore.prototype.getAll = function recordedGetAll(...args) {
  if (passQueries) {
    const refs = args.filter((entry) => entry && typeof entry.path === 'string');
    const mask = args.find((entry) => entry && !entry.path && Array.isArray(entry.fieldMask))?.fieldMask;
    passQueries.push(`getAll ${[...new Set(refs.map((ref) => ref.path.split('/')[0]))].join(',')} x${refs.length}${mask ? ` mask ${mask.map(String).join(',') || '(none)'}` : ''}`);
  }
  return libraryGetAll.apply(this, args);
};
after(() => {
  library.Query.prototype.get = libraryGet;
  library.Firestore.prototype.getAll = libraryGetAll;
});

const JOBS = Object.freeze({
  finalizeStudentResponseCheckpoints: fns.finalizeStudentResponseCheckpoints,
  closeOverdueLiveChallengeRounds: fns.closeOverdueLiveChallengeRounds,
  drainClassroomPushQueue: sectionJobs.drainClassroomPushQueue,
  queueClassroomGradeCheckpoints: fns.queueClassroomGradeCheckpoints,
  queueClassroomSectionGradeCheckpoints: sectionJobs.queueClassroomSectionGradeCheckpoints,
  expireStaleStudentPresence: fns.expireStaleStudentPresence,
  deleteExpiredStudentSpotlightFrames: fns.deleteExpiredStudentSpotlightFrames,
  finalizeAbandonedSecureExams: fns.finalizeAbandonedSecureExams,
  submitDisciplineFormsOnSchedule: fns.submitDisciplineFormsOnSchedule,
  retryLiveChallengeAchievementJobs: fns.retryLiveChallengeAchievementJobs,
  publishTeamsSyncTargetsOnSchedule: fns.publishTeamsSyncTargetsOnSchedule,
  expireAskTeacherQuestions: fns.expireAskTeacherQuestions,
  prunePlatformHealth: fns.prunePlatformHealth,
  publishWeeklyPathGrades: fns.publishWeeklyPathGrades,
});

/* --- The database: every document, and what a pass changed -------------------------------------- */

// Each document's own collections, 50 documents at a time (as callableBoundaries/callableHost.mjs projectSnapshot): one at a time, a walk took seconds.
const documentsUnder = async (collections, into) => {
  await Promise.all(collections.map(async (collection) => {
    const refs = await collection.listDocuments();
    const snapshots = refs.length ? await db.getAll(...refs) : [];
    for (const snapshot of snapshots) if (snapshot.exists) into.set(snapshot.ref.path, snapshot.data());
    for (let start = 0; start < snapshots.length; start += 50) {
      // eslint-disable-next-line no-await-in-loop
      await Promise.all(snapshots.slice(start, start + 50).map(async (snapshot) => documentsUnder(await snapshot.ref.listCollections(), into)));
    }
  }));
  return into;
};
const everyDocument = async () => documentsUnder(await db.listCollections(), new Map());
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
/** Whose a record is: by its id (A's ids carry iso-a, B's iso-bb), else the district it carried before, else after. */
const ownerOf = (where, before, afterPass) => {
  if (where.includes('iso-bb')) return B;
  if (where.includes('iso-a')) return A;
  return before?.[DISTRICT_FIELD] ?? afterPass?.[DISTRICT_FIELD] ?? null;
};
/** The documents a pass created, changed or deleted: whose each is, and the district it carries after. */
const changedBetween = (before, afterPass) => {
  const paths = new Set([...before.keys(), ...afterPass.keys()]);
  return [...paths].filter((where) => !same(before.get(where), afterPass.get(where))).sort().map((where) => ({
    where,
    owner: ownerOf(where, before.get(where), afterPass.get(where)),
    stampedAfter: afterPass.get(where)?.[DISTRICT_FIELD] ?? null,
    how: !before.has(where) ? 'created' : !afterPass.has(where) ? 'deleted' : 'changed',
  }));
};

const clearEmulator = async () => {
  const response = await fetchEmulator(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.equal(response.ok, true, 'the emulator cleared');
};

/* --- Two districts with the same work waiting --------------------------------------------------- */

const MINUTE = 60_000;
const DAY = 86_400_000;

/** District A's world from the isolation suite: A's records only (its own B is replaced below). */
const worldOf = (nowMs) => isolationWorld({ nowMs }).filter(([where]) => !where.includes('iso-b') && !where.includes('district-b'));

/** A copy of A's world under B's ids: every id and email changed, the district B. */
const MIRROR = [[/iso-a/g, 'iso-bb'], [/district-a\.test/g, 'district-bb.test'], [/ISOA23/g, 'ISOBB3'], [/\ba([1-4])(?:a\1){15}\b/g, 'b$1b$1b$1b$1b$1b$1b$1b$1b$1b$1b$1b$1b$1b$1b$1b$1']];
const mirrorText = (text) => MIRROR.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text);
const mirrorValue = (value) => {
  if (typeof value === 'string') return mirrorText(value);
  if (Array.isArray(value)) return value.map(mirrorValue);
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [mirrorText(key), mirrorValue(entry)]));
  }
  return value;
};
const inDistrict = (record, district) => (record && Object.hasOwn(record, DISTRICT_FIELD) ? { ...record, [DISTRICT_FIELD]: district } : record);

/** Each job's own work, for the district whose ids start with `p`: one item due in each. */
const jobWork = (p, district, nowMs) => ({
  [`studentResponseCheckpoints/${p}-student__${p}-assignment__w1`]: {
    schemaVersion: 2, documentId: `${p}-student__${p}-assignment__w1`, studentId: `${p}-student`, assignmentId: `${p}-assignment`, classId: `${p}-class`,
    questionIndex: 0, questionId: 'w1', variantIndex: 0, activityRole: 'warmup', revision: 1,
    response: { kind: 'scalar', type: 'literal', value: '3/4', fields: [] }, isComplete: true, previousTotalAttempts: 0,
    candidateFinalizeAt: new Date(nowMs - MINUTE), serverAcknowledgedAt: new Date(nowMs - 2 * MINUTE), status: 'active', secure: false,
    [DISTRICT_FIELD]: district,
  },
  [`presence/${p}-student`]: { studentId: `${p}-student`, classId: `${p}-class`, updatedAt: nowMs - 10 * MINUTE, [DISTRICT_FIELD]: district },
  [`liveSpotlightFrames/${p}-frame`]: { studentId: `${p}-student`, classId: `${p}-class`, expiresAt: new Date(nowMs - MINUTE), [DISTRICT_FIELD]: district },
  [`examSessions/${p}-exam`]: {
    studentId: `${p}-student`, assignmentId: `${p}-test-cycle`, classId: `${p}-class`, status: 'in_progress',
    autoFinalizeAt: nowMs - MINUTE, startedAtMs: nowMs - 2 * 3_600_000, [DISTRICT_FIELD]: district,
  },
  [`askTeacherQuestions/${p}-question`]: { studentId: `${p}-student`, classId: `${p}-class`, updatedAt: new Date(nowMs - 400 * DAY), [DISTRICT_FIELD]: district },
  [`classroomPushQueue/${p}-push`]: {
    assignmentId: `${p}-classroom-assignment`, studentId: `${p}-student`, reason: 'due-checkpoint', source: 'due-checkpoint',
    notBefore: new Date(nowMs - MINUTE), requestedAt: new Date(nowMs - MINUTE).toISOString(), [DISTRICT_FIELD]: district,
  },
});

/** Yesterday's date in the district's zone, as the tracker keys a day. */
const dayBefore = (nowMs) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(nowMs - DAY));

/** The world; with `oneDistrict`, A's alone: no B record and no record of B's (C and D stay, not active). */
const worldFor = async (nowMs, { oneDistrict = false } = {}) => {
  const records = {};
  // A district's record and its settings, the two documents the server's reader checks (districtRecords.js).
  const recordOf = (district, profile, options) => {
    const { record, settings } = districtRecordFromProfile(buildDistrictProfile(district, profile), options);
    records[`districts/${district}`] = record;
    records[`districts/${district}/settings/policy`] = settings;
  };
  for (const [where, data] of worldOf(nowMs)) {
    records[where] = inDistrict(data, A);
    if (oneDistrict) continue;
    // A Classroom post's id is made from its assignment and course: B's is made from B's.
    if (where.startsWith('classroomLinks/pub_')) {
      const copy = mirrorValue(data);
      const id = publicationDocumentId(copy.assignmentId, copy.courseId);
      records[`classroomLinks/${id}`] = inDistrict({ ...copy, publicationId: id }, B);
      continue;
    }
    const shared = !where.includes('iso-a') && !/district-a\.test|ISOA23|a[1-4]a[1-4]/.test(where);
    if (!shared) records[mirrorText(where)] = inDistrict(mirrorValue(data), B);
  }
  Object.assign(records, jobWork('iso-a', A, nowMs), ...(oneDistrict ? [] : [jobWork('iso-bb', B, nowMs)]));
  // The live game due a server sweep, and the finished match whose effects are pending, in both.
  for (const [p, district] of [['iso-a', A], ...(oneDistrict ? [] : [['iso-bb', B]])]) {
    // (Stamped as createLiveChallenge's writers stamp it: the isolation fixture writes no district on it.)
    records[`liveChallengePrivate/${p}-room`] = { ...records[`liveChallengePrivate/${p}-room`], serverSweepDueAt: new Date(nowMs - MINUTE), hostHeardAt: new Date(nowMs - 10 * MINUTE), [DISTRICT_FIELD]: district };
    records[`liveChallengeMatchResults/${p}-room-finished`] = { ...records[`liveChallengeMatchResults/${p}-room-finished`], effectsPending: true, finalizedAtMs: nowMs - 10 * MINUTE };
    records[`liveChallengeRooms/${p}-room-finished`] = { ...records[`liveChallengeRooms/${p}-room-finished`], classPointsRecoveryPending: true };
    records[`platformHealthDaily/old-${district}`] = { day: '2025-01-01', counts: {} };
    // The class's violations were recorded yesterday in Period 1 (the form's own name for it): due today at any hour.
    for (const incident of ['tap-unknown', 'tap-pending']) {
      const where = `disciplineIncidents/${p}-class_${p}-${incident}`;
      records[where] = { ...records[where], classPeriod: 'Period 1', dateKey: dayBefore(nowMs), occurredAtMs: records[where].occurredAtMs - DAY, occurredAt: new Date(records[where].occurredAtMs - DAY).toISOString() };
    }
    // The class's Classroom posts with grade passback on, and its course linked for Weekly Path grades.
    const wholeLink = publicationDocumentId(`${p}-classroom-assignment`, `${p}-course`);
    records[`classroomLinks/${wholeLink}`] = { ...records[`classroomLinks/${wholeLink}`], publicationId: wholeLink, gradePassbackEnabled: true };
    records[`classroomLinks/${p}-section-link`] = { ...records[`classroomLinks/${p}-section-link`], sectionGradePassbackEnabled: true };
    // Released an hour ago: the section checkpoints' release wake-up is due (the whole post's reconcile is due regardless).
    records[`assignments/${p}-classroom-assignment`] = { ...records[`assignments/${p}-classroom-assignment`], releaseAt: new Date(nowMs - 60 * MINUTE).toISOString() };
    records[`classroomCourseMappings/${p}-course`] = { classId: `${p}-class`, courseId: `${p}-course`, teacherUid: `${p}-teacher-uid`, [DISTRICT_FIELD]: district };
    recordOf(district, { name: `District ${district}`, shortName: district, state: 'TX' }, { status: 'active' });
  }
  recordOf(C, { name: 'Rehearsal District C', shortName: 'C', state: 'TX' }, { status: 'suspended' });
  recordOf(D, { name: 'Rehearsal District D', shortName: 'D', state: 'TX' }, { status: 'ended', endedAt: new Date(nowMs - 40 * DAY) });
  return records;
};

/* --- Running a job ------------------------------------------------------------------------------ */

// The two switches R1 turned on, and the two R2 turned on, off: the two-district pins below were measured
// before R1, and stay that measurement. As shipped, R1 stamps new writes, and stamping with two or more active districts
// while scopeJobWalks is off is not ready (jobWalksReadiness, the readiness rule for scopeJobWalks, R6):
// every pass walks both districts' records and stamps what it writes as the current district's, so
// records of B are left stamped A, and A's pass can find nothing left to do. The test of that rule,
// and each job's one-district pass as shipped, are at the end of this file.
// Since release R5 claimRequired is on as shipped. Every set below that is "before R5" names it off: the worlds
// here hold records that name no district (as before the backfill), which R5 refuses, and with R2's switches
// off a job's pass has no district to be asked for at all. What R5 ships is the last test of this file.
// Since release R6 scopeJobWalks is on as shipped. Every set below that is "before R6" names it off too: SCOPED
// turns it on by name over two districts, and what R6 ships over one district is the last test of this file.
// Since release R7 knownDistrictsFromRecords is on as shipped. Every set below that is "before R7" names it off
// too; every measured run turns it on by name (SWITCHES_OFF), as it always did. What R7 ships over one district
// is the last test of this file.
const R1_OFF = Object.freeze({ stampNewWrites: false, dualWriteDistrictSettings: false, issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false, scopeJobWalks: false, knownDistrictsFromRecords: false });
// R2's two switches off, R1's on: the switches as R1 shipped them.
const AS_R1_SHIPPED = Object.freeze({ issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false, scopeJobWalks: false, knownDistrictsFromRecords: false, readDistrictSettings: false });
// R5's switch off, R1's and R2's on: the switches as R2 shipped them.
const AS_R2_SHIPPED = Object.freeze({ claimRequired: false, scopeJobWalks: false, knownDistrictsFromRecords: false, readDistrictSettings: false });
// R6's switch off, the earlier releases' on: the switches as R5 shipped them.
const AS_R5_SHIPPED = Object.freeze({ scopeJobWalks: false, knownDistrictsFromRecords: false, readDistrictSettings: false });
// R7's switch off, the earlier releases' on: the switches as R6 shipped them.
const AS_R6_SHIPPED = Object.freeze({ knownDistrictsFromRecords: false, readDistrictSettings: false });
// The second settings release's switch off, the earlier releases' on: the switches as R7 shipped them.
const AS_R7_SHIPPED = Object.freeze({ readDistrictSettings: false });
// Every measured run lists the districts from their records (the lister's switch); BEFORE_R1 is every switch off.
const BEFORE_R1 = R1_OFF;
const SWITCHES_OFF = { ...R1_OFF, knownDistrictsFromRecords: true };
const TWO_DISTRICTS = { ...SWITCHES_OFF, requestDistrictFromAccount: true, stampNewWrites: true };
// Every switch as shipped (R1: stampNewWrites and dualWriteDistrictSettings on; R2: issueDistrictClaim and
// requestDistrictFromAccount on; R5: claimRequired on; R6: scopeJobWalks on; R7: knownDistrictsFromRecords on;
// the second settings release: readDistrictSettings on).
const AS_SHIPPED = null;
// The lead's decision of 2026-12-11 (docs/plans/2026-12-11-jobs-walk-their-own-district.md): under
// scopeJobWalks each walk takes only its own district's records. The key is the rehearsal lane's to add;
// until a job is scoped it changes nothing, and the job's scoped row is pinned as still crossing.
const SCOPED = { ...TWO_DISTRICTS, scopeJobWalks: true };

/** One run of a job on a fresh world: the passes it made, and what the run itself answered. */
const runJob = async (name, { switches = SWITCHES_OFF, failing = null, prepare = null, oneDistrict = false } = {}) => {
  await clearEmulator();
  const nowMs = Date.now();
  await seedEmulator(db, await worldFor(nowMs, { oneDistrict }), { project: PROJECT });
  // Anything a case does to the world before the job runs (outside every request).
  if (prepare) await outsideAnyRequest(() => prepare(nowMs));
  passes.length = 0;
  network.length = 0;
  failIn = failing;
  districtRecords.clearDistrictRecordCache();
  const listing = [];
  runQueries = listing;
  const restore = standInDistrictTenancyForTest(switches);
  // What the run logged as errors (the logger the request wrapper requires).
  const logged = [];
  const logger = functionsRequire('firebase-functions/logger');
  const loggerError = logger.error;
  logger.error = (...args) => { logged.push(args); };
  let outcome;
  try {
    await JOBS[name].run({ scheduleTime: new Date(nowMs).toISOString() });
    outcome = 'done';
  } catch (error) {
    outcome = `failed: ${String(error.message).slice(0, 200)}`;
  } finally {
    logger.error = loggerError;
    restore();
    runQueries = null;
    failIn = null;
  }
  return { nowMs, outcome, passes: passes.map((entry) => ({ ...entry })), listing, network: [...network], logged };
};

const sum = (table, field) => Object.values(table || {}).reduce((total, entry) => total + (Number(entry?.[field]) || 0), 0);
/** What a pass did, in the measure the lead asked for. */
const measured = (pass) => {
  const other = pass.district === A ? B : A;
  return {
    district: pass.district,
    readThisDistrict: sum(pass.summary?.reads?.byCollection, 'sameDistrict'),
    readOtherDistrict: sum(pass.summary?.reads?.byCollection, 'otherDistrict'),
    readUnstamped: sum(pass.summary?.reads?.byCollection, 'unstamped'),
    otherDistrictCollections: Object.entries(pass.summary?.reads?.byCollection || {}).filter(([, entry]) => entry?.otherDistrict).map(([collection]) => collection).sort(),
    changedThisDistrict: pass.changed.filter((entry) => entry.owner === pass.district).length,
    changedOtherDistrict: pass.changed.filter((entry) => entry.owner === other).map((entry) => `${entry.how} ${entry.where.replace(/iso-(a|bb)/g, '{p}')}`),
    changedNoOwner: pass.changed.filter((entry) => entry.owner === null).map((entry) => `${entry.how} ${entry.where.replace(/iso-(a|bb)/g, '{p}')}`),
    // A record of one district left carrying another's district (a stamp from the pass's district).
    stampedWrong: pass.changed.filter((entry) => entry.how !== 'deleted' && entry.owner && entry.stampedAfter && entry.stampedAfter !== entry.owner)
      .map((entry) => `${entry.where.replace(/iso-(a|bb)/g, '{p}')} (of ${entry.owner === A ? 'A' : 'B'}, stamped ${entry.stampedAfter === A ? 'A' : 'B'})`),
    // Calls outside the database this pass made (Google Classroom, the district form), as recorded.
    network: pass.network,
    error: pass.error,
  };
};

const RESULTS = {};
before(async () => {
  for (const name of Object.keys(JOBS)) {
    RESULTS[name] = {
      switchesOff: await runJob(name, { switches: SWITCHES_OFF }),
      twoDistricts: await runJob(name, { switches: TWO_DISTRICTS }),
      bFails: await runJob(name, { switches: SWITCHES_OFF, failing: B }),
      scoped: await runJob(name, { switches: SCOPED }),
      beforeR1: await runJob(name, { switches: BEFORE_R1 }),
      // The current district's record gone while B's is active (the audit of 2026-12-14).
      aMissing: await runJob(name, { switches: SWITCHES_OFF, prepare: () => db.doc(`districts/${A}`).delete() }),
    };
  }
  if (process.env.PRINT_JOB_MEASURE) {
    const printed = Object.fromEntries(Object.entries(RESULTS).map(([name, runs]) => [name, Object.fromEntries(Object.entries(runs).map(([mode, run]) => [mode, {
      outcome: run.outcome, listing: run.listing, network: run.network, passes: run.passes.map(measured), pinned: run.passes.map(asPinned),
    }]))]));
    fs.writeFileSync(process.env.PRINT_JOB_MEASURE, JSON.stringify(printed, null, 2));
  }  if (process.env.PRINT_OFF_PATH) fs.writeFileSync(process.env.PRINT_OFF_PATH, JSON.stringify(Object.fromEntries(Object.entries(RESULTS).map(([name, runs]) => [name, offPathOf(runs.switchesOff)])), null, 2));
});

/*
 * WHAT EACH JOB'S PASSES DID, MEASURED (2026-12-11). B's pass runs first (the list is in id order).
 * Per pass: the collections it read records of the OTHER district from (the guard's otherDistrict
 * count), the collections it read with the district left out of the selection (unplaced: the guard's
 * notSelected count, records that may be either district's; added 2026-12-12, when the audit found
 * the section checkpoints' link read crossing unseen), the other district's records it wrote ({p} is that district's id prefix), the records it
 * left carrying the wrong district, how many calls it made outside the database, and its error.
 *
 * "switchesOff": every switch off as before R1, the list aside. "twoDistricts": requestDistrictFromAccount and
 * stampNewWrites on, so the stamp and the feature switches follow the pass's district, and the stamp
 * refuses to write over a record stored in another district (piece 4).
 *
 * Every job but prunePlatformHealth (whose records belong to no district) walks its whole collection
 * in every pass: the first pass does both districts' work. This is the finding, pinned; a job made
 * per-district turns its rows round.
 */
const MEASURED = {
  finalizeStudentResponseCheckpoints: {
    switchesOff: [
      { pass: 'B', readOther: ['assignments','classes','grades','studentResponseCheckpoints'], unplaced: [], wroteOther: ['changed studentResponseCheckpoints/{p}-student__{p}-assignment__w1'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
    twoDistricts: [
      { pass: 'B', readOther: ['assignments','classes','grades','studentResponseCheckpoints'], unplaced: [], wroteOther: ['changed studentResponseCheckpoints/{p}-student__{p}-assignment__w1'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
  },
  closeOverdueLiveChallengeRounds: {
    switchesOff: [
      { pass: 'B', readOther: ['liveChallengePrivate','liveChallengeRooms'], unplaced: ['liveChallengePrivate'], wroteOther: ['changed liveChallengePrivate/{p}-room'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
    twoDistricts: [
      { pass: 'B', readOther: ['liveChallengePrivate','liveChallengeRooms'], unplaced: ['liveChallengePrivate'], wroteOther: ['changed liveChallengePrivate/{p}-room'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
  },
  drainClassroomPushQueue: {
    switchesOff: [
      { pass: 'B', readOther: ['classroomPushQueue'], unplaced: ['classroomLinks','grades'], wroteOther: ['deleted classroomPushQueue/{p}-push','changed grades/{p}-student'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
    twoDistricts: [
      { pass: 'B', readOther: ['classroomPushQueue'], unplaced: ['classroomLinks','grades'], wroteOther: ['deleted classroomPushQueue/{p}-push','changed grades/{p}-student'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
  },
  queueClassroomGradeCheckpoints: {
    switchesOff: [
      { pass: 'B', readOther: [], unplaced: ['assignments','classroomLinks','grades'], wroteOther: ['created classroomGradeCheckpointState/{p}-classroom-assignment','created classroomPushQueue/{p}-classroom-assignment__{p}-student__initial-reconcile'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: ['assignments','classroomLinks'], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
    twoDistricts: [
      { pass: 'B', readOther: [], unplaced: ['assignments','classroomLinks','grades'], wroteOther: ['created classroomGradeCheckpointState/{p}-classroom-assignment','created classroomPushQueue/{p}-classroom-assignment__{p}-student__initial-reconcile'], stampedWrong: ['classroomGradeCheckpointState/{p}-classroom-assignment (of A, stamped B)','classroomPushQueue/{p}-classroom-assignment__{p}-student__initial-reconcile (of A, stamped B)'], network: 0, error: null },
      { pass: 'A', readOther: ['classroomGradeCheckpointState'], unplaced: ['assignments','classroomLinks'], wroteOther: [], stampedWrong: [], network: 0, error: 'queueClassroomGradeCheckpoints: not checkpointed: iso-a-clas' },
    ],
  },
  queueClassroomSectionGradeCheckpoints: {
    switchesOff: [
      { pass: 'B', readOther: [], unplaced: ['assignments','classroomLinks','grades'], wroteOther: ['created classroomPushQueue/{p}-classroom-assignment__{p}-student__initial-reconcile','created classroomSectionGradeCheckpointState/{p}-classroom-assignment'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: ['assignments','classroomLinks'], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
    twoDistricts: [
      { pass: 'B', readOther: [], unplaced: ['assignments','classroomLinks','grades'], wroteOther: ['created classroomPushQueue/{p}-classroom-assignment__{p}-student__initial-reconcile','created classroomSectionGradeCheckpointState/{p}-classroom-assignment'], stampedWrong: ['classroomPushQueue/{p}-classroom-assignment__{p}-student__initial-reconcile (of A, stamped B)','classroomSectionGradeCheckpointState/{p}-classroom-assignment (of A, stamped B)'], network: 0, error: null },
      { pass: 'A', readOther: ['classroomSectionGradeCheckpointState'], unplaced: ['assignments','classroomLinks'], wroteOther: [], stampedWrong: [], network: 0, error: 'queueClassroomSectionGradeCheckpoints: not checkpointed: iso' },
    ],
  },
  expireStaleStudentPresence: {
    switchesOff: [
      { pass: 'B', readOther: ['presence'], unplaced: [], wroteOther: ['deleted presence/{p}-student'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
    twoDistricts: [
      { pass: 'B', readOther: ['presence'], unplaced: [], wroteOther: ['deleted presence/{p}-student'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
  },
  deleteExpiredStudentSpotlightFrames: {
    switchesOff: [
      { pass: 'B', readOther: ['liveSpotlightFrames'], unplaced: [], wroteOther: ['deleted liveSpotlightFrames/{p}-frame'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
    twoDistricts: [
      { pass: 'B', readOther: ['liveSpotlightFrames'], unplaced: [], wroteOther: ['deleted liveSpotlightFrames/{p}-frame'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
  },
  finalizeAbandonedSecureExams: {
    switchesOff: [
      { pass: 'B', readOther: ['examSessions'], unplaced: [], wroteOther: ['changed examSessions/{p}-exam'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: ['examSessions'], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
    twoDistricts: [
      { pass: 'B', readOther: ['examSessions'], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: ['examSessions'], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
  },
  submitDisciplineFormsOnSchedule: {
    switchesOff: [
      { pass: 'B', readOther: ['classes','disciplineIncidents'], unplaced: ['grades'], wroteOther: ['changed disciplineIncidents/{p}-class_{p}-tap-pending'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
    twoDistricts: [
      { pass: 'B', readOther: ['classes','disciplineIncidents'], unplaced: ['grades'], wroteOther: ['changed disciplineIncidents/{p}-class_{p}-tap-pending'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
  },
  retryLiveChallengeAchievementJobs: {
    switchesOff: [
      { pass: 'B', readOther: ['classes','grades','liveChallengeInvites','liveChallengeMatchResults','liveChallengeRooms'], unplaced: [], wroteOther: ['created liveChallengeAchievementJobs/{p}-room-finished','changed liveChallengeMatchResults/{p}-room-finished','created liveChallengeReports/{p}-room-finished','changed liveChallengeRooms/{p}-room-finished'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
    twoDistricts: [
      { pass: 'B', readOther: ['classes','grades','liveChallengeInvites','liveChallengeMatchResults','liveChallengeRooms'], unplaced: [], wroteOther: ['created liveChallengeAchievementJobs/{p}-room-finished','created liveChallengeReports/{p}-room-finished'], stampedWrong: ['liveChallengeAchievementJobs/{p}-room-finished (of A, stamped B)','liveChallengeReports/{p}-room-finished (of A, stamped B)'], network: 0, error: 'That record belongs to another district.' },
      { pass: 'A', readOther: ['liveChallengeAchievementJobs','liveChallengeRooms'], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: 'That record belongs to another district.' },
    ],
  },
  publishTeamsSyncTargetsOnSchedule: {
    switchesOff: [
      { pass: 'B', readOther: ['assignments','classes','grades','teamsSyncClasses'], unplaced: ['grades'], wroteOther: ['changed teamsSyncClasses/{p}-class','created teamsSyncTargets/{p}-class~06c6f4746a79b635ef68501719fe931e550cfc92','created teamsSyncTargets/{p}-class~7f63d99ca1e3605ef8e2be6e87517a47db3efa5d'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: ['assignments','classes','grades','teamsSyncClasses'], unplaced: ['grades'], wroteOther: ['changed teamsSyncClasses/{p}-class'], stampedWrong: [], network: 0, error: null },
    ],
    twoDistricts: [
      { pass: 'B', readOther: ['assignments','classes','grades','teamsSyncClasses'], unplaced: ['grades'], wroteOther: [], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: ['assignments','classes','grades','teamsSyncClasses','teamsSyncTargets'], unplaced: ['grades'], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
  },
  expireAskTeacherQuestions: {
    switchesOff: [
      { pass: 'B', readOther: ['askTeacherQuestions'], unplaced: [], wroteOther: ['deleted askTeacherQuestions/{p}-question'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
    twoDistricts: [
      { pass: 'B', readOther: ['askTeacherQuestions'], unplaced: [], wroteOther: ['deleted askTeacherQuestions/{p}-question'], stampedWrong: [], network: 0, error: null },
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
  },
  // Runs once, as the current district (its records are the platform's).
  prunePlatformHealth: {
    switchesOff: [
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
    twoDistricts: [
      { pass: 'A', readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], network: 0, error: null },
    ],
  },
  // 'classes' (2026-12-11, the My Path journey's F9, docs/plans/2026-12-11-my-path-journey.md): the job now names
  // each class's closed week by the class's own week start, reading its period when its settings are kept by period
  // (none here), in the same loop over every enabled class that already reads the rest.
  publishWeeklyPathGrades: {
    switchesOff: [
      { pass: 'B', readOther: ['classes','classroomCourseMappings','grades','weeklyPathClassroomConfig'], unplaced: [], wroteOther: [], stampedWrong: [], network: 4, error: null },
      { pass: 'A', readOther: ['classes','classroomCourseMappings','grades','weeklyPathClassroomConfig'], unplaced: [], wroteOther: [], stampedWrong: [], network: 4, error: null },
    ],
    twoDistricts: [
      { pass: 'B', readOther: ['classes','classroomCourseMappings','grades','weeklyPathClassroomConfig'], unplaced: [], wroteOther: [], stampedWrong: [], network: 4, error: null },
      { pass: 'A', readOther: ['classes','classroomCourseMappings','grades','weeklyPathClassroomConfig'], unplaced: [], wroteOther: [], stampedWrong: [], network: 4, error: null },
    ],
  },
};

// A read that leaves the district out of its selection is one the guard cannot place (notSelected): it
// may be of either district. A scoped walk names the district in every selection (decision 6).
// A run's passes as the off-path pin holds them: the queries each asked (sorted) and every record it changed.
// A date the job works out from its clock is pinned as its distance from the run's day (clockDates.mjs).
const offPathOf = (run) => run.passes.map((pass) => ({
  pass: pass.district === A ? 'A' : 'B',
  queries: pass.queries.map((query) => datesAsDistances(query, run.nowMs)).sort(),
  writes: pass.changed.map((entry) => `${entry.how} ${named(entry.where)}`).sort(),
}));
const unplacedReads = (pass) => Object.entries(pass.summary?.reads?.byCollection || {}).filter(([, entry]) => entry?.notSelected).map(([collection]) => collection).sort();
const asPinned = (pass) => {
  const seen = measured(pass);
  return {
    pass: seen.district === A ? 'A' : 'B', readOther: seen.otherDistrictCollections, unplaced: unplacedReads(pass), wroteOther: seen.changedOtherDistrict,
    stampedWrong: seen.stampedWrong, network: seen.network.length, error: seen.error ? seen.error.slice(0, 60) : null,
  };
};

test('what each job\'s pass reads and writes of the other district, counted, with R1\'s and R2\'s switches off', () => {
  assert.deepEqual(Object.keys(MEASURED).sort(), Object.keys(JOBS).sort(), 'all fourteen are measured');
  for (const [name, runs] of Object.entries(RESULTS)) {
    assert.deepEqual(runs.switchesOff.passes.map(asPinned), MEASURED[name].switchesOff, `${name}, with R1's and R2's switches off`);
    assert.deepEqual(runs.twoDistricts.passes.map(asPinned), MEASURED[name].twoDistricts, `${name}, with the request's district and stamping on`);
  }
});

/*
 * WITH scopeJobWalks ON, A PASS SEES ONLY ITS OWN DISTRICT. A scoped job's row: in each pass nothing
 * read or written of the other district, nothing stamped wrong, no error, and each pass doing its own
 * district's work. A job not yet scoped is listed below and pinned as STILL CROSSING (an expected
 * failure, the finding); scoping it takes it off the list in the same commit, and its row then holds.
 * A job on neither list is scoped.
 */
const NOT_YET_SCOPED = new Set([]);
// Crosses nothing already, and why, with the only collections it writes: a job is here only with the
// test below proving it reads no district's collection and writes nothing else ("not measured" is no
// reason).
const NOTHING_TO_CROSS = Object.freeze({
  prunePlatformHealth: { why: 'its records are the platform\'s, no district\'s', touches: ['platformHealthDaily'] },
});
const crossingOf = (run) => run.passes.map((pass) => {
  const seen = asPinned(pass);
  return { pass: seen.pass, readOther: seen.readOther, unplaced: seen.unplaced, wroteOther: seen.wroteOther, stampedWrong: seen.stampedWrong, error: seen.error };
});
const NO_CROSSING = ['B', 'A'].map((pass) => ({ pass, readOther: [], unplaced: [], wroteOther: [], stampedWrong: [], error: null }));

test('with scopeJobWalks on, a scoped job\'s passes cross nothing and each does its own district\'s work; a job not yet scoped still crosses (pinned)', () => {
  // A job on neither list is a scoped job. The lists name real jobs, and no job twice.
  [...NOT_YET_SCOPED, ...Object.keys(NOTHING_TO_CROSS)].forEach((name) => assert.ok(Object.hasOwn(JOBS, name), `${name} is a job`));
  assert.equal(new Set([...NOT_YET_SCOPED, ...Object.keys(NOTHING_TO_CROSS)]).size, NOT_YET_SCOPED.size + Object.keys(NOTHING_TO_CROSS).length, 'no job on both lists');
  for (const [name, runs] of Object.entries(RESULTS)) {
    const seen = crossingOf(runs.scoped);
    const expected = ONCE.has(name) ? NO_CROSSING.filter((entry) => entry.pass === 'A') : NO_CROSSING;
    const clean = JSON.stringify(seen) === JSON.stringify(expected);
    if (NOT_YET_SCOPED.has(name)) {
      assert.equal(clean, false, `${name} crosses nothing with scopeJobWalks on: it is scoped, take it off NOT_YET_SCOPED`);
      continue;
    }
    assert.deepEqual(seen, expected, `${name}: no pass crosses into the other district`);
    if (Object.hasOwn(NOTHING_TO_CROSS, name)) continue;
    // A scoped job still does every district's work, each in its own pass.
    // (Its own records changed, or its own calls made: weekly Path's work here is its call to Classroom.)
    runs.scoped.passes.forEach((pass) => assert.ok(measured(pass).changedThisDistrict > 0 || pass.network.length > 0, `${name}: ${pass.district}'s pass does ${pass.district}'s work`));
  }
});

test('a job said to cross nothing reads no district\'s collection and writes only the platform collections it names, in every run', () => {
  for (const [name, { touches }] of Object.entries(NOTHING_TO_CROSS)) {
    for (const [runName, run] of Object.entries(RESULTS[name])) {
      for (const pass of run.passes) {
        // The guard counts a read of a collection that is no district's (the tenancy inventory's) apart.
        assert.deepEqual(Object.keys(pass.summary?.reads?.byCollection || {}), [], `${name} (${runName}): it reads no district's collection`);
        assert.ok(pass.summary.notADistricts > 0, `${name} (${runName}): it did read, the platform's records`);
        const written = [...new Set(pass.changed.map((entry) => entry.where.split('/')[0]))];
        assert.deepEqual(written.filter((collection) => !touches.includes(collection)), [], `${name} (${runName}): it writes only ${touches.join(', ')}`);
      }
    }
  }
});

/*
 * WITH scopeJobWalks OFF, EVERY READ AND WRITE IS PINNED (the audit of 2026-12-12, item 7). "Identical when
 * off" was held only to what crossed: a walk filtered by district with the switch off, or a limit dropped,
 * crossed nothing new and went unseen. Each pass's queries (their shape: offPathShapes.mjs) and every record
 * it changed are pinned with R1's and R2's switches off, and the run with the request's district and stamping on asks
 * no kind of query it does not ask with them off (only the stamp, and how much is left to do, may differ).
 */
test('with scopeJobWalks off, each pass asks exactly the pinned queries and changes exactly the pinned records', () => {
  assert.deepEqual(Object.keys(OFF_PATH).sort(), Object.keys(JOBS).sort(), 'every job is pinned');
  // The pins hold distances, never a calendar date, wherever the job works the date out from its clock.
  for (const [name, passes] of Object.entries(OFF_PATH)) {
    for (const query of passes.flatMap((pass) => pass.queries)) {
      for (const { collection, field } of CLOCK_DATE_FIELDS) {
        if (query.startsWith(`${collection} `)) assert.doesNotMatch(query, new RegExp(`where ${field} [A-Z_]+ "\\d{4}-`), `${name}: ${query}`);
      }
    }
  }
  for (const [name, runs] of Object.entries(RESULTS)) {
    assert.deepEqual(offPathOf(runs.switchesOff), OFF_PATH[name], `${name}, with R1's and R2's switches off: its queries and writes`);
    // No kind of query the job does not ask with the switches off. (Which pass asks which, and how often, follows what is
    // left to do: with stamping on, B's pass is refused A's records, so A's pass still finds its own.)
    const shippedKinds = new Set(OFF_PATH[name].flatMap((pass) => pass.queries));
    const newKinds = [...new Set(runs.twoDistricts.passes.flatMap((pass) => pass.queries.map((query) => datesAsDistances(query, runs.twoDistricts.nowMs))))]
      .filter((shape) => !shippedKinds.has(shape));
    assert.deepEqual(newKinds, [], `${name}, with the request's district and stamping on: no query it does not ask with the switches off`);
  }
});

// The one job that runs once, as the current district, whatever the districts (its records are the
// platform's: the jobs design). It asks for no list, so none is read.
const ONCE = new Set(['prunePlatformHealth']);
// The two singletons a job keeps for itself go per district under scopeJobWalks (the jobs design,
// decision 1): each pass writes its own; the current district keeps today's id.
const OWN_SINGLETONS = Object.freeze({
  drainClassroomPushQueue: { [B]: `created classroomPushQueueState/drain-${B}`, [A]: 'created classroomPushQueueState/drain' },
  finalizeAbandonedSecureExams: { [B]: `created platformMigrations/secureExamAutoFinalizeDeadlines-${B}`, [A]: 'created platformMigrations/secureExamAutoFinalizeDeadlines' },
});

test('with scopeJobWalks on, the drain lease and the exam sweep cursor are each district\'s own; the current district keeps today\'s', () => {
  for (const [name, own] of Object.entries(OWN_SINGLETONS)) {
    for (const pass of RESULTS[name].scoped.passes) {
      assert.deepEqual(measured(pass).changedNoOwner, [own[pass.district]], `${name}: ${pass.district}'s pass keeps its own`);
    }
  }
  // With R1's and R2's switches off and scopeJobWalks off, one for the platform: the drain's first pass takes the one lease (the second pass finds
  // it held and drains nothing); both exam passes move the one cursor.
  assert.deepEqual(RESULTS.drainClassroomPushQueue.switchesOff.passes.map((pass) => measured(pass).changedNoOwner), [['created classroomPushQueueState/drain'], []]);
  assert.deepEqual(RESULTS.finalizeAbandonedSecureExams.switchesOff.passes.map((pass) => measured(pass).changedNoOwner),
    [['created platformMigrations/secureExamAutoFinalizeDeadlines'], ['changed platformMigrations/secureExamAutoFinalizeDeadlines']]);
});

// The one query the district list asks: the records marked active (functions/lib/districtRecords.js). Each
// record is then read by its path, which is not a query.
const LISTING = 'districts where status EQUAL "active"';

test('every job runs once per active district, A and B, listed by the server from the records; the suspended and the ended district are skipped (the platform\'s own job once)', () => {
  for (const [name, runs] of Object.entries(RESULTS)) {
    for (const [mode, run] of Object.entries(runs)) {
      if (mode === 'beforeR1' || mode === 'aMissing') continue;
      // The records are read once per run, before any pass, never inside one.
      assert.deepEqual(run.listing, [LISTING], `${name} (${mode}): the active records were asked for once, outside the passes`);
      run.passes.forEach((pass) => assert.ok(!pass.queries.some((query) => query.startsWith('districts ')), `${name} (${mode}): no pass asks for the district records`));
      if (ONCE.has(name)) {
        assert.deepEqual(run.passes.map((entry) => entry.district), [A], `${name} (${mode}): one pass, the current district's`);
        run.passes.forEach((entry) => assert.equal(entry.name, name));
        continue;
      }
      assert.deepEqual(run.passes.map((entry) => entry.district), [B, A], `${name} (${mode}): one pass for B, then one for A (sorted); none for C or D`);
      run.passes.forEach((entry) => assert.equal(entry.name, name, `${name} (${mode}): each pass is a request of the job`));
    }
  }
});

test('every switch off, as before R1 (no district listed from the records): one pass, the current district\'s, asking and changing exactly what the first pass asks and changes with the list', () => {
  for (const [name, runs] of Object.entries(RESULTS)) {
    const run = runs.beforeR1;
    assert.equal(run.outcome, 'done', `${name}: done`);
    assert.deepEqual(run.listing, [], `${name}: the district records are not read`);
    assert.deepEqual(run.passes.map((entry) => entry.district), [A], `${name}: one pass, the current district's`);
    // With scopeJobWalks off a pass walks every district's records, so the one pass does what the first pass
    // of the listed run does (B's): the same queries and the same records changed, both districts' work.
    const [first] = OFF_PATH[name];
    const [only] = offPathOf(run);
    assert.deepEqual({ queries: only.queries, writes: only.writes }, { queries: first.queries, writes: first.writes }, `${name}: as the listed run's first pass`);
  }
});

test('the current district\'s record missing while B\'s is active: every listed job\'s run fails, logged, before any pass; B\'s does not run alone', () => {
  const missing = `No active, valid district record for ${A}, of the program's own list; no district's pass was run.`;
  for (const [name, runs] of Object.entries(RESULTS)) {
    const run = runs.aMissing;
    if (ONCE.has(name)) {
      assert.deepEqual([run.outcome, run.passes.map((entry) => entry.district)], ['done', [A]], `${name}: the platform's own job runs once, as before`);
      continue;
    }
    assert.equal(run.outcome, `failed: ${missing}`, `${name}: the run fails`);
    assert.deepEqual(run.passes, [], `${name}: no pass ran, not even B's`);
    assert.deepEqual(run.listing, [LISTING], `${name}: the records were read once`);
    assert.deepEqual(run.logged, [[`${name}: the list of districts could not be read; nothing was done.`, { name, message: missing }]], `${name}: logged`);
  }
});

test('a failure in district B\'s pass does not stop district A\'s: A still runs, and the job fails at the end naming B', () => {
  for (const [name, runs] of Object.entries(RESULTS)) {
    const run = runs.bFails;
    if (ONCE.has(name)) {
      assert.deepEqual([run.outcome, run.passes.map((entry) => entry.district)], ['done', [A]], `${name}: no pass of B to fail`);
      continue;
    }
    assert.equal(run.passes[0].district, B);
    assert.match(String(run.passes[0].error), /injected failure in rehearsal-b/, `${name}: B's pass failed`);
    assert.equal(run.passes[1].district, A, `${name}: A's pass still ran`);
    assert.equal(run.passes[1].error, null, `${name}: and finished`);
    assert.match(run.outcome, new RegExp(`${name} failed for 1 of 2 district\\(s\\): ${B}`), `${name}: the job fails at the end, naming B`);
    // A's pass, after B's failed, did what it does when B's pass succeeds first.
    assert.deepEqual(measured(run.passes[1]).readThisDistrict > 0 || measured(runs.switchesOff.passes[1]).readThisDistrict === 0, true, `${name}: A's pass did its work`);
  }
});

test('no job leaves the emulator for the network but through the Classroom stub and the district form', () => {
  for (const [name, runs] of Object.entries(RESULTS)) {
    for (const [mode, run] of Object.entries(runs)) {
      run.network.forEach((call) => assert.match(call, /^classroom\.|^fetch (GET|POST) docs\.google\.com$/, `${name} (${mode}): ${call}`));
    }
  }
});

test('the discipline form is the pass\'s own district\'s: with the request\'s district on, B\'s pass reads B\'s form; with it off, both read the current district\'s (jobs design, decision 4)', async () => {
  const batch = functionsRequire('./lib/disciplineFormBatch.js');
  const formOfB = { ...DISTRICT_PROFILE_DATA[A].settings.disciplineForm, formId: 'made-up-form-of-district-b', title: 'District B Tracker' };
  const restoreProfiles = standInDistrictProfilesForTest({
    [B]: { ...DISTRICT_PROFILE_DATA[A], name: 'Rehearsal District B', shortName: 'Rehearsal B', settings: { ...DISTRICT_PROFILE_DATA[A].settings, disciplineForm: formOfB } },
  });
  const formsSeen = async (switches) => {
    const seen = [];
    const restore = standInDistrictTenancyForTest(switches);
    try {
      const job = realRequest.withEachDistrict('disciplineFormProbe', async () => [A, B], async () => {
        seen.push([realRequest.currentDistrictRequest().district, (await batch.districtDisciplineForm())?.formId ?? null]);
      });
      await job({ scheduleTime: new Date().toISOString() });
    } finally {
      restore();
    }
    return seen;
  };
  try {
    const formOfA = DISTRICT_PROFILE_DATA[A].settings.disciplineForm.formId;
    assert.deepEqual(await formsSeen(TWO_DISTRICTS), [[A, formOfA], [B, 'made-up-form-of-district-b']], 'each pass, its own district\'s form');
    assert.deepEqual(await formsSeen(SWITCHES_OFF), [[A, formOfA], [B, formOfA]], 'with the request\'s district off, nothing changes: the current district\'s form, as before');
    // The re-check of c64d500b: with the request's district on, a send OUTSIDE any request (no callable, no pass)
    // is refused, never the current district's form; with it off it is the current district's, as before.
    const outside = async (switches) => {
      const restore = standInDistrictTenancyForTest(switches);
      try {
        return (await batch.districtDisciplineForm())?.formId ?? null;
      } finally {
        restore();
      }
    };
    await assert.rejects(outside(TWO_DISTRICTS), /read only inside a district's request[\s\S]*Nothing was sent\./);
    assert.equal(await outside(SWITCHES_OFF), formOfA);
  } finally {
    restoreProfiles();
    standInDistrictProfilesForTest({ [B]: { ...DISTRICT_PROFILE_DATA[A], name: 'Rehearsal District B', shortName: 'Rehearsal B' } });
  }
});

/*
 * A RECORD THE BROWSER CREATES, AS THE APP CREATES IT TODAY (no district), WITH scopeJobWalks ON (the lead's
 * order of 2026-12-12; cut to ask-teacher questions by the lead's decision of 2026-12-16).
 *
 * An ask-teacher question is created once and then only updated (src/platform/supports/askTeacherStore.js), so
 * the creation stamp (functions/lib/creationStamp.js, deployed as stampCreatedAskTeacherQuestion) lasts: it is
 * stamped from the student's class, the job's pass of that district expires it, and the other district's pass
 * leaves it alone. A question a student wrote with another district is restamped first.
 *
 * Checkpoints, presence and spotlight frames are rewritten whole by the browser (studentOutbox.js
 * transaction.set, App.jsx's heartbeat setDoc, useStudentSpotlight.js setDoc), with no district while the
 * browser does not carry it, so they have no creation stamp: one would be gone at the next save. Pinned below as
 * what scopeJobWalks would do to them today: no pass acts on them. That is why the switch waits for the browser to
 * carry its district (the switches lane's readiness rule and January order).
 */
const creationStamp = functionsRequire('./lib/creationStamp.js');

test('with scopeJobWalks on, expireAskTeacherQuestions: a question the browser creates with no district (or another) is stamped from its student\'s class, and only its own district\'s pass acts on it', async () => {
  const name = 'expireAskTeacherQuestions';
  const outcomes = [];
  const run = await runJob(name, {
    switches: SCOPED,
    prepare: async () => {
      for (const [p, written] of [['iso-a', undefined], ['iso-bb', A]]) {
        const id = `${p}-question`;
        // As the app creates it: no district (A's), or a district the student wrote that is not theirs (B's).
        // eslint-disable-next-line no-await-in-loop
        await db.collection('askTeacherQuestions').doc(id).update({ [DISTRICT_FIELD]: written === undefined ? FieldValue.delete() : written });
        const restore = standInDistrictTenancyForTest(SCOPED);
        try {
          // eslint-disable-next-line no-await-in-loop
          outcomes.push([p, (await creationStamp.stampCreatedRecord({ db, collection: 'askTeacherQuestions', id })).outcome]);
        } finally {
          restore();
        }
      }
    },
  });
  assert.deepEqual(outcomes, [['iso-a', 'stamped'], ['iso-bb', 'corrected']]);
  assert.deepEqual(crossingOf(run), NO_CROSSING, `${name}: no pass acts on the other district's record`);
  run.passes.forEach((pass) => assert.ok(measured(pass).changedThisDistrict > 0, `${name}: ${pass.district}'s pass acts on its own record`));
});

const REWRITTEN_WHOLE = Object.freeze({
  finalizeStudentResponseCheckpoints: (p) => ['studentResponseCheckpoints', `${p}-student__${p}-assignment__w1`],
  expireStaleStudentPresence: (p) => ['presence', `${p}-student`],
  deleteExpiredStudentSpotlightFrames: (p) => ['liveSpotlightFrames', `${p}-frame`],
});

for (const [name, recordOf] of Object.entries(REWRITTEN_WHOLE)) {
  test(`with scopeJobWalks on, ${name}: a record the browser has rewritten whole (no district, and no creation stamp) is acted on by no pass, so the switch waits for the browser to carry its district`, async () => {
    const run = await runJob(name, {
      switches: SCOPED,
      prepare: async () => {
        for (const p of ['iso-a', 'iso-bb']) {
          const [collection, id] = recordOf(p);
          // As the browser leaves it after its next whole save: the same record, with no district.
          // eslint-disable-next-line no-await-in-loop
          await db.collection(collection).doc(id).update({ [DISTRICT_FIELD]: FieldValue.delete() });
        }
      },
    });
    assert.deepEqual(crossingOf(run), NO_CROSSING, `${name}: no pass acts on another district's record`);
    run.passes.forEach((pass) => assert.equal(measured(pass).changedThisDistrict, 0, `${name}: ${pass.district}'s pass finds nothing of its own to act on`));
    for (const p of ['iso-a', 'iso-bb']) {
      const [collection, id] = recordOf(p);
      // eslint-disable-next-line no-await-in-loop
      const left = await db.collection(collection).doc(id).get();
      assert.equal(left.exists && left.get(DISTRICT_FIELD) === undefined, true, `${name}: ${collection}/${id} is left as it was, unstamped`);
    }
  });
}

/*
 * AS SHIPPED (R1: stampNewWrites and dualWriteDistrictSettings on; R2: issueDistrictClaim and
 * requestDistrictFromAccount on), the other runs' switches aside.
 *
 * Two active districts: not ready. The readiness rule for scopeJobWalks (jobWalksReadiness, the jobs
 * design's decision 3; R6) says stamping with two or more active districts needs scopeJobWalks on, and
 * the two-district world above is that case. With one active district the rule raises nothing.
 */
test('as R5 shipped it (R6\'s switch stood in as off), two active districts with scopeJobWalks off are not ready (jobWalksReadiness); one is', () => {
  const asR5Shipped = { ...DISTRICT_TENANCY, ...AS_R5_SHIPPED };
  assert.deepEqual([asR5Shipped.stampNewWrites, asR5Shipped.scopeJobWalks], [true, false], 'as R5 shipped: stamping on, scopeJobWalks off');
  const two = jobWalksReadiness({ switches: asR5Shipped, activeDistricts: 2 });
  assert.equal(two.ready, false);
  assert.ok(two.problems.includes('Stamping is on with 2 active districts, and scopeJobWalks is off: every job\'s pass walks every district\'s records.'), 'the rule names it');
  assert.deepEqual(jobWalksReadiness({ switches: asR5Shipped, activeDistricts: 1 }), { ready: true, problems: [] }, 'one active district: ready');
});

// As release R6 shipped (R7's switch stood in as off): the walks are scoped. The rule is the R6 guard: one district is ready only with the
// browser carrying its district and every walked collection counted at zero records without a district; with
// no count it is not ready. Two districts no longer cross, and still need the districts listed from their
// records (knownDistrictsFromRecords, release R7).
test('as R6 shipped it (R7\'s switch stood in as off), scopeJobWalks is on: one district is ready only with the browser\'s switch on and every walked collection counted at zero; two still need the districts listed from their records', () => {
  const asR6Shipped = { ...DISTRICT_TENANCY, ...AS_R6_SHIPPED };
  assert.deepEqual([asR6Shipped.stampNewWrites, asR6Shipped.requestDistrictFromAccount, asR6Shipped.scopeJobWalks, asR6Shipped.knownDistrictsFromRecords], [true, true, true, false], 'as R6 shipped: stamping, the request\'s district and scopeJobWalks on; the districts not yet listed from records');
  const counted = Object.fromEntries(JOB_WALKED_COLLECTIONS.map((collection) => [collection, 0]));
  const shipped = { ...asR6Shipped, BROWSER_CARRIES_DISTRICT: true };
  assert.deepEqual(jobWalksReadiness({ switches: shipped, activeDistricts: 1, unstamped: counted }), { ready: true, problems: [] }, 'one district, every walked record stamped: ready');
  const uncounted = jobWalksReadiness({ switches: shipped, activeDistricts: 1 });
  assert.equal(uncounted.ready, false, 'no count of records without a district: not ready');
  assert.match(uncounted.problems.join(' '), /these walked collections have no count of records without a district/);
  const one = jobWalksReadiness({ switches: shipped, activeDistricts: 1, unstamped: { ...counted, presence: 1 } });
  assert.equal(one.ready, false, 'one walked record without a district: not ready');
  const browserOff = jobWalksReadiness({ switches: { ...shipped, BROWSER_CARRIES_DISTRICT: false }, activeDistricts: 1, unstamped: counted });
  assert.match(browserOff.problems.join(' '), /scopeJobWalks is on, and BROWSER_CARRIES_DISTRICT is off/);
  assert.deepEqual(jobWalksReadiness({ switches: shipped, activeDistricts: 2, unstamped: counted }).problems, ['2 districts are active, and knownDistrictsFromRecords is off: every scheduled job runs for the current district only, and no other district\'s pass is run.']);
});

// As shipped (release R7): the districts are listed from their records, so the rule's last reason is gone.
test('as shipped (R7), knownDistrictsFromRecords is on: two active districts are ready with the browser\'s switch on and every walked collection counted at zero; one walked record without a district is still not ready', () => {
  assert.deepEqual([DISTRICT_TENANCY.stampNewWrites, DISTRICT_TENANCY.requestDistrictFromAccount, DISTRICT_TENANCY.scopeJobWalks, DISTRICT_TENANCY.knownDistrictsFromRecords], [true, true, true, true], 'as shipped: stamping, the request\'s district, scopeJobWalks and the districts from their records');
  const counted = Object.fromEntries(JOB_WALKED_COLLECTIONS.map((collection) => [collection, 0]));
  const shipped = { ...DISTRICT_TENANCY, BROWSER_CARRIES_DISTRICT: true };
  assert.deepEqual(jobWalksReadiness({ switches: shipped, activeDistricts: 1, unstamped: counted }), { ready: true, problems: [] }, 'one district: ready');
  assert.deepEqual(jobWalksReadiness({ switches: shipped, activeDistricts: 2, unstamped: counted }), { ready: true, problems: [] }, 'two districts: ready');
  assert.equal(jobWalksReadiness({ switches: shipped, activeDistricts: 2, unstamped: { ...counted, presence: 1 } }).ready, false, 'one walked record without a district: not ready');
  assert.equal(jobWalksReadiness({ switches: shipped, activeDistricts: 2 }).ready, false, 'no count: not ready');
});

/*
 * One active district, as production has it: A's records alone (some carry A, some no district), and
 * no record of B. Every job, as R1 shipped it and as shipped (R2), runs one pass, the current district's, and
 * does its work; what it creates or changes in a district's collection carries A; and it asks the same queries
 * and changes the same records as with every switch off (only the stamp differs). With R2 on, a pass's request
 * is the district the job passes it, A, so nothing changes in one district.
 */
const onlyA = (run) => ({
  queries: run.passes.flatMap((pass) => pass.queries.map((query) => datesAsDistances(query, run.nowMs))).sort(),
  writes: run.passes.flatMap((pass) => pass.changed.map((entry) => `${entry.how} ${named(entry.where)}`)).sort(),
});

// The second settings release. In both runs every shared settings document is stored (an empty one where this world
// has none: a document nobody stored has no copy, and is asked for in both places). As shipped, each has the current
// district's own copy, equal to it, as the copy tool leaves them. Reading either is one read of a settings document.
const storeSettings = async () => {
  for (const name of Object.keys(DISTRICT_SETTINGS_PLACES)) {
    const shared = db.doc(sharedSettingsPath(name).join('/'));
    // eslint-disable-next-line no-await-in-loop
    if (!(await shared.get()).exists) await shared.set({});
  }
};
const copySettings = async () => {
  await storeSettings();
  for (const [name, place] of Object.entries(DISTRICT_SETTINGS_PLACES)) {
    // eslint-disable-next-line no-await-in-loop
    const shared = await db.doc(sharedSettingsPath(name).join('/')).get();
    // eslint-disable-next-line no-await-in-loop
    await db.doc(`districts/${A}/${place}/${name}`).set(shared.data());
  }
};
const settingsReadAlike = ({ queries, writes }) => ({ writes, queries: queries.map((query) => query.replace(/^getAll (settings|disciplineStatus|districts) x1$/, 'a settings document')).sort() });

const oneDistrictAsShipped = async (switches, { prepare = null } = {}) => {
  // The records a pass created carrying A as shipped and no district with every switch off: the stamp at work.
  const stampedOnlyAsShipped = [];
  for (const name of Object.keys(JOBS)) {
    // eslint-disable-next-line no-await-in-loop
    const shipped = await runJob(name, { switches, oneDistrict: true, prepare });
    // eslint-disable-next-line no-await-in-loop
    const off = await runJob(name, { switches: BEFORE_R1, oneDistrict: true, prepare });
    assert.equal(shipped.outcome, 'done', `${name}: done`);
    assert.deepEqual(shipped.passes.map((pass) => [pass.district, pass.error]), [[A, null]], `${name}: one pass, the current district's, with no error`);
    const [pass] = shipped.passes;
    assert.ok(pass.changed.length > 0 || pass.network.length > 0, `${name}: the pass does its work`);
    const unstampedWrites = pass.changed.filter((entry) => entry.how !== 'deleted' && placeIsStamped(entry.where) && entry.stampedAfter !== A);
    assert.deepEqual(unstampedWrites.filter((entry) => entry.how === 'created').map((entry) => entry.where), [], `${name}: what it creates carries the current district`);
    assert.deepEqual(pass.changed.filter((entry) => entry.stampedAfter !== null && entry.stampedAfter !== A).map((entry) => entry.where), [], `${name}: nothing is left carrying another district`);
    assert.deepEqual(onlyA(shipped), onlyA(off), `${name}: the same queries and the same records changed as with every switch off`);
    const offCreated = new Map(off.passes[0].changed.filter((entry) => entry.how === 'created').map((entry) => [entry.where, entry.stampedAfter]));
    pass.changed.filter((entry) => entry.how === 'created' && entry.stampedAfter === A && offCreated.get(entry.where) === null)
      .forEach((entry) => stampedOnlyAsShipped.push(`${name}: ${named(entry.where)}`));
  }
  assert.ok(stampedOnlyAsShipped.length > 0, 'the stamp is on: some pass created a record carrying A that it creates with no district with the switches off');
};

test('as R1 shipped it (R2\'s switches stood in as off), one active district: every job\'s one pass does its work, stamps what it writes as the current district\'s, and changes what it changes with every switch off', async () => {
  await oneDistrictAsShipped(AS_R1_SHIPPED);
});

test('as R2 shipped it (R5\'s switch stood in as off), one active district: the same; every job\'s one pass does its work, stamps what it writes as the current district\'s, and changes what it changes with every switch off', async () => {
  await oneDistrictAsShipped(AS_R2_SHIPPED);
});

/*
 * AS SHIPPED (release R5: claimRequired on). A record that names no district is refused where the server asks
 * whose it is, so R5 goes on only after the backfill has stamped every record (the readiness report's line 3).
 * The world here is that one: one active district, and every record of a district's collections carries A
 * before the job runs. Every job then does what it does with every switch off over the same world.
 */
const stampEveryRecord = async () => {
  const documents = await everyDocument();
  for (const [where, record] of documents) {
    // eslint-disable-next-line no-await-in-loop
    if (placeIsStamped(where) && record[DISTRICT_FIELD] === undefined) await db.doc(where).update({ [DISTRICT_FIELD]: A });
  }
};

test('as R5 shipped it (R6\'s switch stood in as off), one active district, every record stamped as the backfill leaves it: every job\'s one pass does its work and changes what it changes with every switch off', async () => {
  await oneDistrictAsShipped(AS_R5_SHIPPED, { prepare: stampEveryRecord });
});

/*
 * AS RELEASE R6 SHIPPED (scopeJobWalks on; R7's switch stood in as off). The same world: one active district, every record stamped. Each
 * job's one pass is the current district's, does its work with no error, and changes exactly the records it
 * changes with the walks not scoped (as R5 shipped). Its queries are the same queries, each walk asking for its
 * own district by a where and reading the district field with what it selects: with that taken out they are
 * the unscoped run's, one for one.
 */
const withoutScope = (query) => query
  .replace(/ where district EQUAL "A"/g, '')
  // A read that selected no field (only the ids) selects the district alone when scoped.
  .replace(/ select district$/, ' select __name__')
  .replace(/( select [^ ]*?),district$/, '$1');
const getAllOf = (query) => query.startsWith('getAll ');

test('as R6 shipped it (R7\'s switch stood in as off), one active district, every record stamped: every job\'s one pass changes exactly what it changes with the walks not scoped, and asks the same queries with its own district added', async () => {
  assert.deepEqual([DISTRICT_TENANCY.stampNewWrites, DISTRICT_TENANCY.issueDistrictClaim, DISTRICT_TENANCY.requestDistrictFromAccount, DISTRICT_TENANCY.claimRequired, DISTRICT_TENANCY.scopeJobWalks], [true, true, true, true, true], 'as R6 shipped: stamping, R2, the claim and scopeJobWalks on');
  const scopedSomewhere = [];
  for (const name of Object.keys(JOBS)) {
    // eslint-disable-next-line no-await-in-loop
    const shipped = await runJob(name, { switches: AS_R6_SHIPPED, oneDistrict: true, prepare: stampEveryRecord });
    // eslint-disable-next-line no-await-in-loop
    const unscoped = await runJob(name, { switches: AS_R5_SHIPPED, oneDistrict: true, prepare: stampEveryRecord });
    assert.equal(shipped.outcome, 'done', `${name}: done`);
    assert.deepEqual(shipped.passes.map((pass) => [pass.district, pass.error]), [[A, null]], `${name}: one pass, the current district's, with no error`);
    const [pass] = shipped.passes;
    assert.ok(pass.changed.length > 0 || pass.network.length > 0, `${name}: the pass does its work`);
    assert.deepEqual(onlyA(shipped).writes, onlyA(unscoped).writes, `${name}: the same records changed as with the walks not scoped`);
    assert.deepEqual(pass.changed.filter((entry) => entry.stampedAfter !== null && entry.stampedAfter !== A).map((entry) => entry.where), [], `${name}: nothing is left carrying another district`);
    assert.deepEqual(shipped.network, unscoped.network, `${name}: the same calls outside the database`);
    const asked = onlyA(shipped).queries;
    assert.deepEqual(asked.filter((query) => !getAllOf(query)).map(withoutScope).sort(), onlyA(unscoped).queries.filter((query) => !getAllOf(query)).sort(), `${name}: the same queries, its own district added`);
    assert.deepEqual(asked.filter(getAllOf).length, onlyA(unscoped).queries.filter(getAllOf).length, `${name}: as many reads by id`);
    if (asked.some((query) => / where district EQUAL "A"/.test(query))) scopedSomewhere.push(name);
  }
  assert.ok(scopedSomewhere.length > 0, 'the scope is on: some job asked for its own district\'s records by a where');
  // eslint-disable-next-line no-console
  console.log(`# jobs whose walk asked for its own district: ${scopedSomewhere.join(', ')}`);
});

/*
 * AS RELEASE R7 SHIPPED (knownDistrictsFromRecords on; the read switch of the second settings release stood in as off). The same world: one active
 * district, its record active and valid, every record stamped. Before its pass each job asks the district
 * records for the active ones, once, outside the pass; then its one pass, the current district's, asks the
 * same queries, changes the same records and makes the same calls outside the database as R6 shipped. R6 asks
 * the records for the active ones once too: with claimRequired on (release R5) the server reads them to learn
 * whether one district is known (functions/lib/oneKnownDistrict.js), with this switch on or off.
 */
test('as R7 shipped it, one active district, every record stamped: every job lists the districts from their records once, before its pass, and its one pass asks and changes exactly what it did as R6 shipped', async () => {
  assert.deepEqual([DISTRICT_TENANCY.stampNewWrites, DISTRICT_TENANCY.issueDistrictClaim, DISTRICT_TENANCY.requestDistrictFromAccount, DISTRICT_TENANCY.claimRequired, DISTRICT_TENANCY.scopeJobWalks, DISTRICT_TENANCY.knownDistrictsFromRecords], [true, true, true, true, true, true], 'as R7 shipped: every switch of R1 to R7 on');
  for (const name of Object.keys(JOBS)) {
    // eslint-disable-next-line no-await-in-loop
    const shipped = await runJob(name, { switches: AS_R7_SHIPPED, oneDistrict: true, prepare: stampEveryRecord });
    // eslint-disable-next-line no-await-in-loop
    const fromTheList = await runJob(name, { switches: AS_R6_SHIPPED, oneDistrict: true, prepare: stampEveryRecord });
    assert.equal(shipped.outcome, 'done', `${name}: done`);
    assert.deepEqual(shipped.passes.map((pass) => [pass.district, pass.error]), [[A, null]], `${name}: one pass, the current district's, with no error`);
    assert.deepEqual(shipped.listing, [LISTING], `${name}: the active records were asked for once, outside the pass`);
    assert.deepEqual(fromTheList.listing, [LISTING], `${name}: as R6 shipped, the active records are asked for once, outside the pass, to learn whether one district is known`);
    shipped.passes.forEach((pass) => assert.ok(!pass.queries.some((query) => query.startsWith('districts ')), `${name}: the pass does not ask for the district records`));
    assert.deepEqual(onlyA(shipped), onlyA(fromTheList), `${name}: the same queries and the same records changed as R6 shipped`);
    assert.deepEqual(shipped.network, fromTheList.network, `${name}: the same calls outside the database`);
  }
});

/*
 * AS SHIPPED (the second settings release: readDistrictSettings on, no switch stood in). The same world, with every
 * shared settings document stored, and the district's own copy of each beside it.
 */
test('as shipped (the second settings release), one active district, every record stamped: every job asks and changes exactly what it did as R7 shipped; each settings document it reads is the district\'s own copy, one read as before', async () => {
  assert.deepEqual([DISTRICT_TENANCY.readDistrictSettings, DISTRICT_TENANCY.dualWriteDistrictSettings], [true, true]);
  for (const name of Object.keys(JOBS)) {
    // eslint-disable-next-line no-await-in-loop
    const shipped = await runJob(name, { switches: AS_SHIPPED, oneDistrict: true, prepare: async () => { await copySettings(); await stampEveryRecord(); } });
    // eslint-disable-next-line no-await-in-loop
    const fromTheShared = await runJob(name, { switches: AS_R7_SHIPPED, oneDistrict: true, prepare: async () => { await storeSettings(); await stampEveryRecord(); } });
    assert.equal(shipped.outcome, 'done', `${name}: done`);
    assert.deepEqual(shipped.passes.map((pass) => [pass.district, pass.error]), [[A, null]], `${name}: one pass, the current district's, with no error`);
    assert.deepEqual(settingsReadAlike(onlyA(shipped)), settingsReadAlike(onlyA(fromTheShared)), `${name}: the same queries and the same records changed as R7 shipped`);
    assert.deepEqual(shipped.network, fromTheShared.network, `${name}: the same calls outside the database`);
  }
});

/*
 * CLOSED FOR MAINTENANCE (docs/plans/2026-12-28-maintenance-mode.md; functions/lib/maintenance.js, the hold stood in as
 * on). The closing is the real record in the emulator. Every job, with its work waiting: closed, its run makes no pass,
 * changes nothing in the whole database and calls nobody; open again, its next run, on the same world, changes exactly
 * what it changes with no closing at all. So what waited is late, never lost.
 */
const { standInMaintenanceForTest } = functionsRequire('./lib/maintenance.js');
const FLAG = 'platformFlags/maintenance';
const heldWorld = async () => { await copySettings(); await stampEveryRecord(); };
const writeClosing = () => {
  const at = (minutes) => new Date(Date.now() + minutes * MINUTE);
  return db.doc(FLAG).set({ closed: true, kind: 'release', setAt: at(-1500), noticeFrom: at(-1500), confirmedAt: at(-6), closesAt: at(-1), reopensAt: at(60) });
};
/** Run a job's deployed handler on the world as it stands: what it answered, its passes, its calls outside. */
const runAsItStands = async (job) => {
  passes.length = 0;
  network.length = 0;
  districtRecords.clearDistrictRecordCache();
  await job.run({ scheduleTime: new Date().toISOString() });
  return { passes: passes.map((entry) => ({ ...entry })), network: [...network] };
};
// The three jobs this file does not measure: each has its own suite, and here only that it waits.
const OTHER_JOBS = Object.freeze({
  finishAccessMoves: fns.finishAccessMoves,
  purgeExpiredLessonImports: fns.purgeExpiredLessonImports,
  reduceStudentAnswerHistory: fns.reduceStudentAnswerHistory,
});

test('closed for maintenance: every scheduled job waits and changes nothing; open again, its next run does the work that waited', async () => {
  assert.deepEqual([...Object.keys(JOBS), ...Object.keys(OTHER_JOBS)].sort(), listDeployableFunctions().functions.filter((entry) => entry.trigger === 'schedule').map((entry) => entry.name).sort(), 'every deployed job is here');
  const logger = functionsRequire('firebase-functions/logger');
  const info = logger.info;
  const waited = [];
  logger.info = (message, fields, ...rest) => { if (fields?.held === true) waited.push(fields.name); else info(message, fields, ...rest); };
  let restore = () => {};
  const hold = () => { restore(); restore = standInMaintenanceForTest({ on: true }); };
  try {
    for (const [name, job] of Object.entries({ ...JOBS, ...OTHER_JOBS })) {
      restore();
      restore = () => {};
      const measured = Object.hasOwn(JOBS, name);
      // With no closing: what the job does on this world.
      const usual = measured ? await runJob(name, { switches: AS_SHIPPED, oneDistrict: true, prepare: heldWorld }) : null; // eslint-disable-line no-await-in-loop
      if (usual) assert.ok(usual.passes[0].changed.length > 0 || usual.network.length > 0, `${name}: it has work waiting`);

      await clearEmulator(); // eslint-disable-line no-await-in-loop
      const nowMs = Date.now();
      await seedEmulator(db, await worldFor(nowMs, { oneDistrict: true }), { project: PROJECT }); // eslint-disable-line no-await-in-loop
      await heldWorld(); // eslint-disable-line no-await-in-loop
      await writeClosing(); // eslint-disable-line no-await-in-loop
      hold();
      const before = await everyDocument(); // eslint-disable-line no-await-in-loop
      const held = await runAsItStands(job); // eslint-disable-line no-await-in-loop
      assert.deepEqual(held, { passes: [], network: [] }, `${name}: closed, no pass and no call outside`);
      assert.deepEqual(changedBetween(before, await everyDocument()), [], `${name}: closed, nothing changed`); // eslint-disable-line no-await-in-loop
      assert.equal(waited.at(-1), name, `${name}: it says it was held`);
      if (!measured) continue;

      await db.doc(FLAG).delete(); // eslint-disable-line no-await-in-loop
      hold();
      const caughtUp = await runAsItStands(job); // eslint-disable-line no-await-in-loop
      assert.deepEqual(caughtUp.passes.map((pass) => [pass.district, pass.error]), [[A, null]], `${name}: open again, one pass with no error`);
      assert.deepEqual(onlyA({ ...caughtUp, nowMs }).writes, onlyA(usual).writes, `${name}: open again, exactly the work it does with no closing`);
      assert.deepEqual(caughtUp.network, usual.network, `${name}: open again, the same calls outside`);
    }
  } finally {
    logger.info = info;
    restore();
  }
  assert.equal(waited.length, 17);
});
