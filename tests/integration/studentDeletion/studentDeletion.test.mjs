// WHAT A PERMANENT STUDENT DELETION LEAVES BEHIND, MEASURED IN THE EMULATORS.
//
//   npm run test:student-deletion:emulator
//
// The public site says "a student's records can be deleted when the district
// asks" (docs/commercial/2026-12-11-site-claims-ledger.md, P9). This seeds ONE
// made-up student everywhere the code writes about one student
// (studentDeletionSeed.json: 106 documents, one per collection a writer stores
// a student in, built from each writer's own shape, and a second audit entry,
// targeted at a grade of the student's as `<studentId>__<assignmentId>`, the
// one shape the kept-records sweep finds by a range), and a sign-in account and
// a linked Google account. It then runs the real permanentlyDeleteStudent as
// the root administrator, and reads back everything in Firestore and Auth, and
// every line the functions logged, for any trace of that student: the id (in
// any case), the first and last name, the email, the district number, the
// Google uid and the Live Challenge player key.
//
// LEFTOVERS PINS TODAY'S FINDINGS, ranked by how identifying they are
// (docs/plans/2026-12-11-student-deletion-trace.md). It is not the target. When
// a fix closes one, this fails and names it: take it off the list, and off the
// trace document. A new leftover fails it too.
//
// EMULATOR ONLY: a demo- project, and it stops at once without the emulators.
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import { DISTRICT_PROFILE_DATA } from '../../../functions/shared/districtProfileData.mjs';
import { standInDistrictProfilesForTest } from '../../../functions/shared/districtTenancy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

import { projectionDigest } from '../../../functions/shared/liveChallengeStandingsProjection.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This suite runs only inside the Firestore emulator (npm run test:student-deletion:emulator).');
assert.ok(process.env.FIREBASE_AUTH_EMULATOR_HOST, 'This suite runs only inside the Auth emulator (npm run test:student-deletion:emulator).');
assert.match(String(process.env.GCLOUD_PROJECT || ''), /^demo-/, 'a demo- project, which no real project can be');

const SEED = JSON.parse(fs.readFileSync(path.join(here, 'studentDeletionSeed.json'), 'utf8'));
const STUDENT = 'zz-probe-7731';
const GOOGLE_UID = 'g-zzprobe7731';
const GOOGLE_EMAIL = 'quillon.vantress@student.example.test';
/** Everything that names this student: id, names, email, district number, Google uid, player key. */
const TRACES = [STUDENT, 'Quillon', 'Vantress', 'quillon.vantress', '990077311', GOOGLE_UID, 'pk-zzprobe7731'];
const tracesIn = (text) => TRACES.filter((trace) => String(text).toLowerCase().includes(trace.toLowerCase()));

/**
 * TODAY'S LEFTOVERS: each collection that still names the student after the deletion,
 * with how identifying it is. 'name': the student's name (and id) with what they did;
 * 'record': the student id with their work, grades, conduct or plans; 'id': the id
 * (or district number) in a list or a queue.
 */
export const LEFTOVERS = Object.freeze({
  // Not group 2: the outside-ids lookup, which nothing writes yet. By the lead's
  // decision (O8 of the outside-ids design) the deletion learns it in the change that
  // writes the first entry, when its lifecycle test turns red; only its store may
  // name the collection (O4).
  outsideIds: 'id',
});
// The collection path of a document: 'districts/d/pilots/p/members/current' is
// 'districts/pilots/members', the form LEFTOVERS and KEPT are keyed by.
// One rule for it, the deletion's own (functions/lib/dryRunWrites.js).
const { collectionOf } = require(path.join(repo, 'functions/lib/dryRunWrites.js'));
/**
 * KEPT BY DEFAULT (the owner's deletion rule, 2026-12-12, group 3): records about the
 * student a district may be required to keep. A deletion keeps them and says so
 * (`keptRecords`, by collection); the district's request deletes them too; the district
 * purge takes them at contract end. The audit entries are kept and counted as well, always
 * WITHOUT the student (the lead's ruling, 2026-12-23), so they are not among these.
 */
export const KEPT = Object.freeze({
  parentContactLogs: 'name',
  familyMessages: 'name',
  studentAccountMerges: 'name',
  disciplineIncidents: 'record',
  'studentAccountMerges/parts': 'record',
});
/** What `keptRecords` counts: the top-level collections of KEPT (a merge's parts go with it), and the audit entries. */
const KEPT_COUNTED = Object.freeze(['adminAuditLog', 'disciplineIncidents', 'familyMessages', 'parentContactLogs', 'studentAccountMerges']);
/** Shared documents that keep existing, with the student taken out of them: no trace may remain. */
const SCRUBBED = Object.freeze([
  'assignments', 'assignmentOverrideArchives', 'liveChallengeMatchResults', 'liveChallengeReports', 'liveChallengePrivate/rounds', 'disciplineStatus',
  // Group 1 of the owner's deletion rule (2026-12-12): the student's entry inside a record that is not theirs alone.
  'classroomGradeCheckpointState', 'classroomSectionGradeCheckpointState', 'weeklyPathClassroomSyncs', 'testCycleOperations',
  'testCycleAnswerReleases', 'teamsSyncTargets', 'teamsSyncLedger',
  // Group 2: the class's shared records. Removed from these ...
  'teamsSyncClasses', 'teamsSyncClasses/gradebook', 'teamsSyncClasses/reportCard', 'teamsSyncClasses/mirror', 'districts/status',
  // ... and anonymised in these (ANONYMISED below).
  'liveChallengeRooms/standings', 'liveChallengeRooms/rounds', 'liveChallengeRooms/hostRounds',
  'gradeTransferSnapshots', 'teamsNoticeJobs', 'disciplineSettings',
]);

/**
 * A CLASSMATE beside the student in every shared record group 1 scrubs: their entry must
 * come through the deletion exactly as it was. Added to the seed's own documents.
 */
/** The district's own record, which holds no student: written as the platform writes it, beside the seed. */
const DISTRICT_RECORD = 'districts/tx-desoto';
const CLASSMATE = 'zz-classmate-4410';
const CLASSMATE_KEY = 'pk-classmate4410';
const withJson = (text, change) => JSON.stringify(change(JSON.parse(text)));
/** An entry that also holds the classmate (a report or a lesson listing both) is a container, not the student's entry. */
const holdsClassmate = (entry) => [CLASSMATE, CLASSMATE_KEY, '880044101'].some((trace) => JSON.stringify(entry).includes(trace));
const CLASSMATE_ENTRIES = Object.freeze({
  'classroomGradeCheckpointState/zzp-assign-1': (data) => ({ ...data, pendingStudentDueAt: { ...data.pendingStudentDueAt, [CLASSMATE]: '2026-12-12T05:59:00.000Z' } }),
  'classroomSectionGradeCheckpointState/zzp-assign-1': (data) => ({ ...data, pendingStudentFinalAt: { ...data.pendingStudentFinalAt, [CLASSMATE]: '2026-12-13T05:59:00.000Z' } }),
  'weeklyPathClassroomSyncs/zzp-class-1__2026-12-07': (data) => ({ ...data, publishedByStudentId: { ...data.publishedByStudentId, [CLASSMATE]: { at: 1765400000000, points: 70, score: 0.7 } } }),
  'testCycleAnswerReleases/zzp-assign-1': (data) => ({ ...data, test: { ...data.test, coveredKeys: [...data.test.coveredKeys, `${CLASSMATE}#1.0`] } }),
  'teamsSyncLedger/zzp-class-1~SHA40': (data) => ({ ...data, entry: { ...data.entry, cells: { ...data.entry.cells, [CLASSMATE]: { pending: null, written: { value: 77 } } } } }),
  'teamsSyncTargets/zzp-class-1~SHA40': (data) => ({ ...data, target: { ...data.target, rows: [...data.target.rows, { grade: 77, sisStudentId: '880044101', studentId: CLASSMATE }] } }),
  // Group 2: the class's shared records.
  'liveChallengeRooms/zzp-room-1/standings/current': (data) => ({ ...data, count: data.count + 1, top: [...data.top, { alias: 'Brisk Otter', playerKey: CLASSMATE_KEY, rank: 2, score: 700, tied: false }] }),
  'liveChallengeRooms/zzp-room-1/rounds/0': (data) => ({ ...data, participantCount: data.participantCount + 1, standings: [...data.standings, { alias: 'Brisk Otter', matchPointsAwarded: 8, participated: true, playerKey: CLASSMATE_KEY, position: 2, rank: 2, roundPoints: 150, tied: false }] }),
  'liveChallengeRooms/zzp-room-1/hostRounds/0': (data) => ({ ...data, participantCount: data.participantCount + 1, standings: [...data.standings, { alias: 'Brisk Otter', finished: true, matchPointsAwarded: 8, participated: true, playerKey: CLASSMATE_KEY, position: 2, rank: 2, roundPoints: 150, tied: false }] }),
  'gradeTransferSnapshots/h157622fd7e470a819146': (data) => ({
    ...data,
    rows: [...data.rows, { grade: 77, gradeVersion: 'v-classmate', sisStudentId: '880044101', studentId: CLASSMATE }],
    withheld: [...data.withheld, { deadline: null, name: 'Brisk Otterly', reason: 'Not finalized', studentId: CLASSMATE }],
  }),
  'teamsNoticeJobs/JOBHASH32': (data) => ({ ...data, students: [...data.students, { average: 55, name: 'Brisk Otterly', readAt: '2026-12-10T15:00:00.000Z', sis: '880044101', studentId: CLASSMATE }] }),
  'teamsNoticeJobs/JOBSENT32': (data) => ({
    ...data,
    students: [...data.students, { average: 55, name: 'Brisk Otterly', readAt: '2026-12-10T15:00:00.000Z', sis: '880044101', studentId: CLASSMATE }],
    recipients: [...data.recipients, CLASSMATE],
    confirmation: { ...data.confirmation, selectedAtSend: [...data.confirmation.selectedAtSend, '880044101'], familyCount: 2 },
  }),
  'disciplineSettings/zzp.teacher@district.example.test': (data) => ({
    ...data,
    principalReports: data.principalReports.map((report) => ({ ...report, studentIds: [...report.studentIds, CLASSMATE], students: [...report.students, { coveredThroughMs: 1765390000000, studentId: CLASSMATE }] })),
  }),
  'teamsSyncClasses/zzp-class-1': (data) => ({
    ...data,
    passRaised: { 'zzp-class-1__zzp-assign-1__practice': { ...data.passRaised['zzp-class-1__zzp-assign-1__practice'], [CLASSMATE]: { at: '2026-12-10T15:00:00.000Z', b: 60, g: 90 } } },
    makeupRaised: { 'zzp-class-1__zzp-assign-1': { ...data.makeupRaised['zzp-class-1__zzp-assign-1'], [CLASSMATE]: 80 } },
    sendRequests: [...data.sendRequests, { at: '2026-12-10T15:00:00.000Z', studentId: CLASSMATE, targetKey: 'zzp-class-1__zzp-assign-1', until: '2026-12-10T16:00:00.000Z' }],
    lastStep: { ...data.lastStep, exceptions: [...data.lastStep.exceptions, { sisStudentId: '880044101', studentId: CLASSMATE }] },
  }),
  'teamsSyncClasses/zzp-class-1/gradebook/zzp-class-1~SHA40': (data) => ({ ...data, copy: withJson(data.copy, (copy) => ({ ...copy, students: [...copy.students, { sis: '880044101', average: 77, grades: { COL1: 70 } }] })) }),
  'teamsSyncClasses/zzp-class-1/reportCard/zzp-class-1~SHA40': (data) => ({ ...data, copy: withJson(data.copy, (copy) => ({ ...copy, students: [...copy.students, { sis: '880044101', grades: { MP1: 77 } }] })) }),
  'teamsSyncClasses/zzp-class-1/mirror/zzp-class-1~SHA40': (data) => ({
    ...data,
    mirror: withJson(data.mirror, (mirror) => ({ ...mirror, lessons: mirror.lessons.map((lesson) => ({ ...lesson, cells: [...lesson.cells, ['880044101', CLASSMATE, 'verified', '70', 70, '']] })) })),
  }),
  'districts/tx-desoto/status/familyMessaging': (data) => ({ ...data, testDistrictIds: [...data.testDistrictIds, '880044101'] }),
});
/** The copies of TEAMS's page hold JSON text: compared parsed. */
const JSON_FIELDS = Object.freeze(['copy', 'mirror']);

/**
 * ANONYMISED IN PLACE (group 2, the lead's rule of 2026-12-12): where a number a teacher
 * or a class saw counts the student, their entry stays as a placeholder. Every list keeps
 * its length; every other entry and field is as it was, except the fields named here.
 * A placeholder names nobody and holds no grade: in a standings table only the numbers
 * the table shows (below), anywhere else no number at all.
 */
const ANONYMISED = Object.freeze({
  'liveChallengeRooms/zzp-room-1/standings/current': ['digest'],
  'liveChallengeRooms/zzp-room-1/rounds/0': [],
  'liveChallengeRooms/zzp-room-1/hostRounds/0': [],
  'gradeTransferSnapshots/h157622fd7e470a819146': [],
  // A job not sent yet is cancelled, as a teacher would (with a line in its history); one with nobody else in it loses its text.
  'teamsNoticeJobs/JOBHASH32': ['state', 'attempt', 'reason', 'history'],
  // Who TEAMS had selected leaves the confirmation; a reason that names them is replaced.
  'teamsNoticeJobs/JOBSENT32': ['reason', 'confirmation.selectedAtSend'],
  'disciplineSettings/zzp.teacher@district.example.test': [],
});
const STANDINGS_TOTALS = Object.freeze(['rank', 'position', 'tied', 'participated', 'finished', 'roundPoints', 'matchPointsAwarded', 'completed', 'accuracyPercent', 'score', 'correctCount', 'roundsAnswered', 'roundWins']);
const operationPath = (seed) => Object.keys(seed).find((place) => place.startsWith('testCycleOperations/'));

const logged = [];
for (const level of ['log', 'info', 'warn', 'error', 'debug']) {
  const original = console[level].bind(console);
  console[level] = (...args) => { logged.push(args.map((arg) => (typeof arg === 'string' ? arg : JSON.stringify(arg))).join(' ')); original(...args); };
}

const fns = require(path.join(repo, 'functions/index.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const db = admin.firestore();
const auth = admin.auth();
const { studentIdKey } = require(path.join(repo, 'functions/lib/auth.js'));
const deletionStages = require(path.join(repo, 'functions/lib/studentDeletionStages.js'));

/**
 * NOTHING COMPUTABLE FROM THE STUDENT'S ID IS KEPT (the lead's decision, 2026-12-12):
 * a digest of the id, in any of the forms the code ever hashed it, can be recomputed
 * by anyone who holds the id. The first 12 hex digits of each are looked for.
 */
const ID_DIGESTS = [...new Set([STUDENT, studentIdKey(STUDENT), STUDENT.toUpperCase(), STUDENT.toLowerCase()])]
  .flatMap((form) => ['sha256', 'sha1', 'md5'].map((algorithm) => crypto.createHash(algorithm).update(form).digest('hex').slice(0, 12)));
const rootRequest = (data) => ({
  auth: { uid: 'student-deletion-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});

const everything = async () => {
  const found = {};
  const walk = async (collection) => {
    for (const ref of await collection.listDocuments()) {
      const snapshot = await ref.get();
      if (snapshot.exists) found[ref.path] = snapshot.data();
      for (const sub of await ref.listCollections()) await walk(sub);
    }
  };
  for (const collection of await db.listCollections()) await walk(collection);
  return found;
};

const clearEmulators = async () => {
  const project = process.env.GCLOUD_PROJECT;
  assert.equal((await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${project}/databases/(default)/documents`, { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/emulator/v1/projects/${project}/accounts`, { method: 'DELETE' })).status, 200);
};

/**
 * An anonymised record (ANONYMISED): walked side by side with what was seeded. Every
 * list keeps its length and every entry that did not name the student is as it was;
 * the entry that did is a placeholder that names nobody and holds no grade (in a
 * standings table, only the numbers the table showed, unchanged). Every other field
 * is as it was, except the ones `changes` names.
 */
const assertAnonymised = (place, before, after, changes) => {
  const placeholders = [];
  const walk = (was, now, at) => {
    if (changes.includes(at)) return;
    if (Array.isArray(was)) {
      assert.ok(Array.isArray(now) && now.length === was.length, `${place}: ${at} keeps its ${was.length} entries (every count stays true)`);
      was.forEach((entry, index) => {
        // An entry that also holds the classmate is a container (a report listing both): walked into.
        if (tracesIn(JSON.stringify(entry)).length && !holdsClassmate(entry)) placeholders.push({ was: entry, now: now[index], list: at.split('.').at(-1) });
        else walk(entry, now[index], `${at}[]`);
      });
      return;
    }
    if (was && typeof was === 'object') {
      for (const name of new Set([...Object.keys(was), ...Object.keys(now || {})])) walk(was[name], now?.[name], at ? `${at}.${name}` : name);
      return;
    }
    assert.deepEqual(now, was, `${place}: ${at} is as it was`);
  };
  walk(before, after, '');
  assert.ok(placeholders.length >= 1, `${place}: the student had an entry to anonymise`);
  for (const { was, now, list } of placeholders) {
    assert.deepEqual(tracesIn(JSON.stringify(now)), [], `${place}: the placeholder in ${list} names nobody`);
    if (typeof now === 'string') continue;
    if (['standings', 'top', 'standingsAfterRound'].includes(list)) {
      assert.equal(now.alias, 'A deleted student');
      assert.deepEqual(Object.keys(now).filter((name) => !['alias', 'playerKey', ...STANDINGS_TOTALS].includes(name)), [], `${place}: only what the table shows`);
      STANDINGS_TOTALS.filter((name) => Object.hasOwn(was, name)).forEach((name) => assert.equal(now[name], was[name], `${place}: ${name} unchanged`));
    } else {
      assert.deepEqual(Object.entries(now).filter(([, value]) => typeof value === 'number' || (value && typeof value === 'object')), [], `${place}: the placeholder in ${list} holds no grade or record`);
    }
  }
};

/** Seeds the student and the classmate, runs the real deletion with `request`, and checks what every deletion must hold. */
/**
 * WAYS A FIRST ATTEMPT CAN STOP PART-WAY. Each installs the failure and returns what undoes it; the deletion
 * is then run again and held to every check a deletion that ran once is held to.
 */
const FIRST_ATTEMPT_FAILURES = Object.freeze({
  // After the Live Challenge clean-up took what names the student's rooms and player keys (the lead's case).
  atTheAccount: () => {
    const deleteUser = auth.deleteUser;
    auth.deleteUser = async () => { throw new Error('made to fail: the sign-in service did not answer'); };
    return () => { auth.deleteUser = deleteUser; };
  },
  // Late: at the student's own per-student collections, after the scrubs.
  atThePerStudentCollections: () => {
    const proto = Object.getPrototypeOf(db);
    const recursiveDelete = proto.recursiveDelete;
    proto.recursiveDelete = function failing(ref, ...rest) {
      if (String(ref?.path || '').startsWith('latePassUses/')) return Promise.reject(new Error('made to fail: the database did not answer'));
      return recursiveDelete.call(this, ref, ...rest);
    };
    return () => { proto.recursiveDelete = recursiveDelete; };
  },
  // HALF-WAY THROUGH the largest stage, the class's shared records: the Live Challenge tables and the grade
  // exports are already rewritten when the notice jobs' write is refused.
  halfwayThroughTheSharedRecords: () => {
    const { Transaction } = admin.firestore;
    const update = Transaction.prototype.update;
    Transaction.prototype.update = function failing(ref, ...rest) {
      if (String(ref?.path || '').startsWith('teamsNoticeJobs/')) throw new Error('made to fail: the database refused a write half-way through the shared records');
      return update.call(this, ref, ...rest);
    };
    return () => { Transaction.prototype.update = update; };
  },
  // Last of all: at the identity records, after the audit entry was written.
  atTheIdentityRecords: () => {
    const proto = Object.getPrototypeOf(db);
    const recursiveDelete = proto.recursiveDelete;
    proto.recursiveDelete = function failing(ref, ...rest) {
      if (String(ref?.path || '').startsWith('studentDirectory/')) return Promise.reject(new Error('made to fail: the database did not answer'));
      return recursiveDelete.call(this, ref, ...rest);
    };
    return () => { proto.recursiveDelete = recursiveDelete; };
  },
});

/** Seeds the student and the classmate (and the student's sign-in accounts) in empty emulators; gives everything stored. */
const seedWorld = async () => {
  await clearEmulators();
  const operation = operationPath(SEED);
  const withClassmate = (place, data) => {
    if (CLASSMATE_ENTRIES[place]) return CLASSMATE_ENTRIES[place](data);
    if (place === operation) return { ...data, targetStudentIds: [...data.targetStudentIds, CLASSMATE], results: { ...data.results, [CLASSMATE]: { at: 1765400000000, outcome: 'applied' } } };
    return data;
  };
  await db.doc(DISTRICT_RECORD).set({ name: 'A made-up district' });
  for (const [documentPath, { data }] of Object.entries(SEED)) await db.doc(documentPath).set(withClassmate(documentPath, data));
  const studentUid = `student:${STUDENT.toUpperCase()}`;
  await auth.createUser({ uid: studentUid });
  await auth.setCustomUserClaims(studentUid, { role: 'student', studentId: STUDENT });
  await auth.createUser({ uid: GOOGLE_UID, email: GOOGLE_EMAIL, displayName: 'Quillon Vantress' });
  const before = await everything();
  assert.equal(Object.keys(SEED).filter((place) => Object.hasOwn(before, place)).length, Object.keys(SEED).length, 'every seeded document is there');
  return { before, withClassmate, operation };
};

const deleteAndRead = async (request, { firstAttemptFails = null, firstAttemptFailsAtTheAccount = false } = {}) => {
  if (firstAttemptFailsAtTheAccount) firstAttemptFails = FIRST_ATTEMPT_FAILURES.atTheAccount;
  const { before, withClassmate, operation } = await seedWorld();

  if (firstAttemptFails) {
    const restore = firstAttemptFails();
    try {
      await assert.rejects(
        fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}`, ...request })),
        /made to fail/,
      );
    } finally {
      restore();
    }
  }
  logged.length = 0;
  const result = await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}`, ...request }));
  assert.equal(result.success, true);
  const after = await everything();

  // The sign-in account and the linked Google account are gone, and nothing the functions logged names the student.
  const accountsLeft = (await auth.listUsers(1000)).users.filter((user) => tracesIn(`${user.uid} ${user.email ?? ''} ${user.displayName ?? ''}`).length);
  assert.deepEqual(accountsLeft.map((user) => user.uid), [], 'no sign-in account of the student is left');
  assert.deepEqual(logged.filter((line) => tracesIn(line).length), [], 'the deletion logs no trace of the student');

  // What the deletion itself writes: one audit entry, with a hashed receipt and no trace.
  const written = Object.keys(after).filter((place) => !Object.hasOwn(before, place));
  assert.equal(written.length, 1, `the deletion writes one record (${written.join(', ')})`);
  assert.match(written[0], /^adminAuditLog\//);
  assert.deepEqual(tracesIn(JSON.stringify(after[written[0]])), [], 'the deletion receipt names nobody');

  // Shared documents that stay: the student is taken out of each.
  for (const [place, { collection }] of Object.entries(SEED)) {
    if (SCRUBBED.includes(collection)) {
      assert.ok(Object.hasOwn(after, place), `${collection} is shared and stays`);
      assert.deepEqual(tracesIn(place + JSON.stringify(after[place])), [], `${collection}: the student is taken out of it`);
    }
  }

  // The classmate beside them in each shared record is untouched: entry for entry, field for field.
  const parsed = (data) => Object.fromEntries(Object.entries(data).map(([name, value]) => [name, JSON_FIELDS.includes(name) && typeof value === 'string' ? JSON.parse(value) : value]));
  for (const place of [...Object.keys(CLASSMATE_ENTRIES), operation]) {
    const kept = JSON.stringify(after[place]);
    assert.ok([CLASSMATE, CLASSMATE_KEY, '880044101'].some((trace) => kept.includes(trace)), `${place}: the classmate's entry is still there`);
    const expected = withClassmate(place, SEED[place].data);
    if (Object.hasOwn(ANONYMISED, place)) {
      assertAnonymised(place, expected, after[place], ANONYMISED[place]);
      continue;
    }
    const strip = (value) => JSON.parse(JSON.stringify(value, (key, item) => {
      if (Array.isArray(item)) return item.filter((entry) => !tracesIn(JSON.stringify(entry)).length || holdsClassmate(entry));
      if (item && typeof item === 'object') return Object.fromEntries(Object.entries(item).filter(([name]) => !tracesIn(name).length));
      return item;
    }));
    assert.deepEqual(parsed(after[place]), strip(parsed(expected)), `${place}: only the student's entry is gone; everything else is as it was`);
  }

  // A notice not sent yet is not sent to a deleted student's family: it is cancelled, as a teacher would.
  assert.equal(after['teamsNoticeJobs/JOBHASH32'].state, 'cancelled', 'the unsent notice is cancelled');
  assert.equal(after['teamsNoticeJobs/JOBHASH32'].history.at(-1).by, 'student deletion');
  assert.equal(after['teamsNoticeJobs/JOBSENT32'].state, 'sent', 'a sent notice stays sent');

  // One deletion, one receipt: the audit entry and every placeholder it wrote carry the receipt it returns,
  // however many runs it took (the receipt is kept on the roster row and read back).
  const receipts = [...new Set((JSON.stringify(after).match(/deleted-student:[0-9a-f]{16}/g) || []))];
  assert.deepEqual(receipts, [`deleted-student:${result.receipt}`], 'every placeholder and the audit entry carry one receipt');

  // Nothing in the database is computable from the student's id.
  const everywhere = JSON.stringify(Object.entries(after)).toLowerCase();
  assert.deepEqual(ID_DIGESTS.filter((digest) => everywhere.includes(digest)), [], 'no digest of the student id is kept');
  assert.match(result.receipt, /^[0-9a-f]{16}$/);

  // Every document left that still names the student, by collection.
  const left = {};
  for (const [place, data] of Object.entries(after)) {
    const traces = tracesIn(place + JSON.stringify(data));
    if (!traces.length) continue;
    const collection = SEED[place]?.collection ?? `(not seeded) ${place}`;
    left[collection] = [...new Set([...(left[collection] ?? []), ...traces])];
  }
  return { result, left, before, after };
};

/** The collections still naming the student are exactly `expected`, each ranked as it says. */
const assertLeft = (left, expected) => {
  const found = Object.keys(left).sort();
  const pinned = Object.keys(expected).sort();
  assert.deepEqual(found.filter((collection) => !pinned.includes(collection)), [], 'a NEW leftover: the deletion leaves a trace in a collection not on the list');
  assert.deepEqual(pinned.filter((collection) => !found.includes(collection)), [], 'a leftover is FIXED: take it off LEFTOVERS and off the deletion trace document');
  // One ranked 'name' still holds the student's name; one ranked lower does not.
  for (const [collection, rank] of Object.entries(expected)) {
    const named = left[collection].some((trace) => ['Quillon', 'Vantress', 'quillon.vantress'].includes(trace));
    assert.equal(named, rank === 'name', `${collection}: ranked "${rank}", and it ${named ? 'does' : 'does not'} hold the name (${left[collection].join(', ')})`);
  }
};

test('a permanent deletion of a student who used everything: what is left, ranked, and what is kept and said to be kept', async () => {
  const { result, left, before, after } = await deleteAndRead({});
  assertLeft(left, { ...KEPT, ...LEFTOVERS });
  assert.deepEqual(Object.keys(result.keptRecords).sort(), KEPT_COUNTED, 'the result says what was kept, by collection');
  Object.values(result.keptRecords).forEach((count) => assert.ok(count >= 1));
  // The audit entries about them stay, each without who they were, and with everything else it said.
  const audits = Object.entries(SEED).filter(([, { collection }]) => collection === 'adminAuditLog');
  assert.equal(result.keptRecords.adminAuditLog, audits.length);
  const gone = `deleted-student:${result.receipt}`;
  for (const [place, { data }] of audits) {
    const said = JSON.stringify(data).replaceAll('Quillon Vantress', gone).replaceAll('Quillon', gone).replaceAll('Vantress', gone).replaceAll(STUDENT, gone);
    assert.deepEqual(after[place], JSON.parse(said), place);
  }
  // Every collection cleared by the student's id is in what the answer and the audit entry say was deleted, with the number that went.
  const { STUDENT_DIRECT_COLLECTIONS, STUDENT_QUERY_COLLECTIONS } = require(path.join(repo, 'functions/lib/admin.js'));
  const entry = Object.entries(after).find(([place]) => !Object.hasOwn(before, place))[1];
  for (const [list, names] of Object.entries({ STUDENT_DIRECT_COLLECTIONS, STUDENT_QUERY_COLLECTIONS })) {
    const went = Object.fromEntries(names.map((name) => [name, Object.keys(before).filter((place) => place.split('/').length === 2 && place.startsWith(`${name}/`) && !Object.hasOwn(after, place)).length]).filter(([, number]) => number));
    assert.ok(Object.keys(went).length >= 5, `${list}: the seed fills several`);
    for (const said of [result.deletedRecords, entry.details.deletedRecords]) assert.deepEqual(Object.fromEntries(Object.keys(went).map((name) => [name, said[name]])), went, list);
  }
});

test('the district asks for the kept records too: they go, and the audit entries stay without the student', async () => {
  // A wrong confirmation is refused before anything is written.
  await clearEmulators();
  await db.doc(DISTRICT_RECORD).set({ name: 'A made-up district' });
  for (const [documentPath, { data }] of Object.entries(SEED)) await db.doc(documentPath).set(data);
  const seeded = await everything();
  await assert.rejects(
    fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}`, deleteKeptRecords: true, keptRecordsConfirmation: `DELETE ${STUDENT}` })),
    /Deleting the kept records too requires the exact confirmation/,
  );
  assert.deepEqual(await everything(), seeded, 'a refused request writes nothing');

  const { result, left, after } = await deleteAndRead({ deleteKeptRecords: true, keptRecordsConfirmation: `DELETE THE KEPT RECORDS OF ${STUDENT}` });
  assertLeft(left, LEFTOVERS);
  assert.deepEqual(result.keptRecords, {}, 'nothing kept');
  const audits = Object.entries(SEED).filter(([, { collection }]) => collection === 'adminAuditLog').map(([place]) => place);
  assert.ok(audits.length >= 1);
  audits.forEach((place) => {
    assert.ok(Object.hasOwn(after, place), 'the audit entry itself stays');
    assert.equal(after[place].action, SEED[place].data.action, 'what was done stays');
    assert.match(after[place].target, /^deleted-student:[0-9a-f]{16}$/, 'the student is replaced by the deletion receipt');
  });
});

test('the deletion receipt is random: the same student deleted in two fresh worlds gets two receipts', async () => {
  const first = await deleteAndRead({});
  const second = await deleteAndRead({});
  assert.notEqual(first.result.receipt, second.result.receipt);
  const target = (after) => Object.entries(after).find(([place, data]) => place.startsWith('adminAuditLog/') && data.action === 'student_permanently_deleted')[1].target;
  assert.equal(target(first.after), `deleted-student:${first.result.receipt}`);
  assert.equal(target(second.after), `deleted-student:${second.result.receipt}`);
});

test('a deletion that failed part-way and is run again still takes the student out of the class\'s Live Challenge tables', async () => {
  // deleteAndRead holds every shared record to the same checks as a deletion that ran once: the student's rows in
  // the public rounds, host rounds and standings are anonymised, and the classmate's are as they were.
  const { left } = await deleteAndRead({}, { firstAttemptFailsAtTheAccount: true });
  assertLeft(left, { ...KEPT, ...LEFTOVERS });
});

test('a deletion that failed late, at the per-student collections, is finished by running it again', async () => {
  // The identity records go last (the roster row the very last), so the second run still finds the student.
  const { left } = await deleteAndRead({}, { firstAttemptFails: FIRST_ATTEMPT_FAILURES.atThePerStudentCollections });
  assertLeft(left, { ...KEPT, ...LEFTOVERS });
});

test('a deletion that failed after its audit entry is finished by running it again, with one audit entry and one receipt', async () => {
  // The first run wrote the audit entry and stopped at the identity records; the second reads the receipt back
  // from the roster row and finds the entry by it, so it writes no second one (deleteAndRead: one record written).
  const { left, result } = await deleteAndRead({}, { firstAttemptFails: FIRST_ATTEMPT_FAILURES.atTheIdentityRecords });
  assertLeft(left, { ...KEPT, ...LEFTOVERS });
  // The entry the first run wrote is the deletion's own: it is not one of the student's.
  const { result: unstopped } = await deleteAndRead({});
  assert.deepEqual(result.keptRecords, unstopped.keptRecords, 'kept, and counted, as by a deletion that never stopped');
});

/*
 * A DELETION STOPPED AT EVERY STAGE, AND RUN AGAIN (the lead's decision of 2026-12-12).
 * Generated from the deletion's own list of stages (functions/lib/studentDeletionStages.js),
 * not listed here: each case fails the first run just before one stage (everything before
 * it written, nothing after), runs the deletion again, and holds the result to every check
 * a deletion that ran once is held to. The first case proves the list is the code's.
 */
test('a deletion passes through every stage of its list, in order, once', async () => {
  const stop = deletionStages.recordStagesForTest();
  let passed;
  try {
    await deleteAndRead({});
  } finally {
    passed = stop();
  }
  assert.deepEqual(passed, [...deletionStages.PERMANENT_DELETION_STAGES]);
});
for (const name of deletionStages.PERMANENT_DELETION_STAGES) {
  test(`a deletion that stopped just before the stage "${name}" is finished by running it again`, async () => {
    const { left } = await deleteAndRead({}, { firstAttemptFails: () => deletionStages.standInStageFailureForTest(name) });
    assertLeft(left, { ...KEPT, ...LEFTOVERS });
  });
}

test('a dry run writes nothing and says what a deletion would do, collection by collection', async () => {
  const { before } = await seedWorld();
  const usersBefore = (await auth.listUsers(1000)).users.map((user) => user.uid).sort();
  // Root only, as the deletion itself.
  await assert.rejects(
    fns.permanentlyDeleteStudent.run({ ...rootRequest({ studentId: STUDENT, dryRun: true }), auth: { uid: 'teacher-1', token: { role: 'teacher', email: 'teacher.a@example.test', email_verified: true } } }),
    (error) => ['permission-denied', 'unauthenticated'].includes(error.code),
  );
  const dry = await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, dryRun: true }));
  assert.deepEqual(await everything(), before, 'not one document written, changed or deleted');
  assert.deepEqual((await auth.listUsers(1000)).users.map((user) => user.uid).sort(), usersBefore, 'no sign-in account deleted');
  assert.equal(dry.dryRun, true);
  assert.equal(dry.signInAccounts, 2, 'the student account and the linked Google account');

  // What a real deletion then does, collection by collection, is what the dry run said it would.
  const { result, after } = await deleteAndRead({});
  const touched = { wouldDelete: {}, wouldRewrite: {} };
  for (const place of Object.keys(before)) {
    const name = SEED[place]?.collection ?? (place.startsWith('districts/') && place.split('/').length === 2 ? 'districts' : null);
    if (!name) continue;
    if (!Object.hasOwn(after, place)) touched.wouldDelete[name] = (touched.wouldDelete[name] || 0) + 1;
    else if (JSON.stringify(after[place]) !== JSON.stringify(before[place])) touched.wouldRewrite[name] = (touched.wouldRewrite[name] || 0) + 1;
  }
  assert.deepEqual(dry.wouldDelete, touched.wouldDelete, 'deleted, by collection, as the dry run said');
  assert.deepEqual(Object.keys(dry.wouldRewrite).filter((name) => name !== 'grades').sort(), Object.keys(touched.wouldRewrite).sort(), 'rewritten in place, by collection, as the dry run said');
  assert.deepEqual(dry.keptRecords, result.keptRecords, 'kept, as the dry run said');
});

/*
 * A REAL RUN COUNTS AS ITS DRY RUN COUNTS (the lead's request of 2026-12-13, the audit's
 * P3): by collection, each document once, deleted or rewritten (or written). So the
 * purge's "the receipt equals the dry run" is literal. The deletion's own labels
 * (deletedRecords) are kept beside it. Also held to the database itself: what is gone,
 * changed or new after the run, by collection.
 */
const measuredByCollection = (before, after) => {
  const out = { deleted: {}, rewritten: {} };
  const add = (target, place) => { const name = collectionOf(place); target[name] = (target[name] || 0) + 1; };
  for (const place of Object.keys(before)) {
    if (!Object.hasOwn(after, place)) add(out.deleted, place);
    else if (JSON.stringify(after[place]) !== JSON.stringify(before[place])) add(out.rewritten, place);
  }
  for (const place of Object.keys(after)) if (!Object.hasOwn(before, place)) add(out.rewritten, place);
  return out;
};
const KEPT_TOO = Object.freeze({ deleteKeptRecords: true, keptRecordsConfirmation: `DELETE THE KEPT RECORDS OF ${STUDENT}` });
for (const deleteKept of [false, true]) {
  test(`a real deletion reports, by collection, exactly what its dry run said (kept records ${deleteKept ? 'deleted too' : 'kept'})`, async () => {
    const { before } = await seedWorld();
    const kept = deleteKept ? KEPT_TOO : {};
    const dry = await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, dryRun: true, ...kept }));
    assert.deepEqual(dry.byCollection, { deleted: dry.wouldDelete, rewritten: dry.wouldRewrite }, 'the dry run says it in both shapes');
    const real = await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}`, ...kept }));
    assert.deepEqual(real.byCollection, dry.byCollection, 'the real run, by collection, is the dry run');
    assert.deepEqual(real.byCollection, measuredByCollection(before, await everything()), 'and it is what happened to the database');
    assert.equal(real.deletedRecords.gradesWithSubcollections > 0, true, "the deletion's own labels are kept");
  });
}

/*
 * THE STATUS COPIES, BY THE STUDENT'S OWN DISTRICT (the lead's request of 2026-12-13, after the audit's review of
 * the collection-group scrub, K1 and K2). A district number is unique only within its district, so a status copy is
 * scrubbed only in the student's own district (the roster row's, or the default one when the row carries none), read
 * by its path, so a district with no record document is still found (the break rehearsal's KG3). The top-level
 * disciplineStatus/* copies are the default district's (shared settings, singletons): scrubbed only for its students.
 * Nothing else called "status" is touched, and the counts are the real scrubs.
 */
const DEFAULT_DISTRICT = DISTRICT_RECORD.split('/')[1];
const OTHER_DISTRICT = 'zz-district-b';
const DISTRICT_NUMBER = '990077311';
const { ANOTHER_DISTRICTS_RECORD } = require(path.join(repo, 'functions/lib/administratorDistrict.js'));
for (const [label, rosterDistrict] of [['a row with no district: the default one', null], ['a row stamped for another district', OTHER_DISTRICT]]) {
  test(`the status copies are scrubbed in the student's own district only (${label})`, async () => {
    await seedWorld();
    const own = rosterDistrict ?? DEFAULT_DISTRICT;
    const elsewhere = rosterDistrict ? DEFAULT_DISTRICT : OTHER_DISTRICT;
    if (rosterDistrict) await db.doc(`grades/${STUDENT}`).update({ district: rosterDistrict });
    // KG3: neither district has a record document; their status copies are paths only.
    await db.doc(DISTRICT_RECORD).delete();
    const places = {
      own: `districts/${own}/status/familyMessaging`,
      elsewhere: `districts/${elsewhere}/status/familyMessaging`,
      legacy: 'disciplineStatus/familyMessaging',
      notADistrict: 'zzPilots/p1/status/current',
    };
    await db.doc(places.own).set({ mode: 'test', testDistrictIds: [DISTRICT_NUMBER, STUDENT, 'zz-keep-own'] });
    await db.doc(places.elsewhere).set({ mode: 'test', testDistrictIds: [DISTRICT_NUMBER, 'zz-keep-elsewhere'] });
    await db.doc(places.legacy).set({ mode: 'test', testDistrictIds: [DISTRICT_NUMBER, 'zz-keep-legacy'] });
    await db.doc(places.notADistrict).set({ testDistrictIds: [DISTRICT_NUMBER] });
    // A second copy of the student's own district that names nobody deleted: read, not scrubbed, not counted.
    await db.doc(`districts/${own}/status/teamsNotices`).set({ testDistrictIds: ['zz-keep-notices'] });
    const request = rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}` });
    let restoreProfiles = () => {};
    if (rosterDistrict) {
      // An administrator is held to their own district (functions/lib/administratorDistrict.js): the default district's
      // is refused with nothing changed, and the student is deleted by their own district's.
      const before = await everything();
      await assert.rejects(fns.permanentlyDeleteStudent.run(request), { code: 'permission-denied', message: ANOTHER_DISTRICTS_RECORD });
      assert.deepEqual(await everything(), before, 'refused: nothing changed');
      restoreProfiles = standInDistrictProfilesForTest({ [OTHER_DISTRICT]: { ...DISTRICT_PROFILE_DATA[DEFAULT_DISTRICT], name: 'District B', shortName: 'B' } });
      request.auth = { ...request.auth, token: { ...request.auth.token, district: rosterDistrict } };
    }
    const result = await fns.permanentlyDeleteStudent.run(request).finally(restoreProfiles);
    const listOf = async (place) => (await db.doc(place).get()).data()?.testDistrictIds;
    assert.deepEqual(await listOf(places.own), ['zz-keep-own'], "the student's own district's copy: their number and id taken out");
    assert.deepEqual(await listOf(places.elsewhere), [DISTRICT_NUMBER, 'zz-keep-elsewhere'], "another district's copy keeps its own student's number");
    assert.deepEqual(await listOf(places.legacy), own === DEFAULT_DISTRICT ? ['zz-keep-legacy'] : [DISTRICT_NUMBER, 'zz-keep-legacy'], "the shared copy is the default district's");
    assert.deepEqual(await listOf(places.notADistrict), [DISTRICT_NUMBER], 'nothing else called status is touched');
    assert.deepEqual(await listOf(`districts/${own}/status/teamsNotices`), ['zz-keep-notices']);
    assert.equal(result.deletedRecords.districtStatusScrubbed, 1, 'one district copy scrubbed');
    assert.equal(result.deletedRecords.disciplineStatusScrubbed, own === DEFAULT_DISTRICT ? 1 : undefined, 'the shared copy, counted only when scrubbed');
  });
}

test('a status list that keeps district numbers as numbers loses the student\'s, in either form, and no longer or other one', async () => {
  await seedWorld();
  const [number, place] = [Number(DISTRICT_NUMBER), `districts/${DEFAULT_DISTRICT}/status/familyMessaging`];
  const others = [String(number + 1), Number(`1${DISTRICT_NUMBER}`)];
  await db.doc(place).set({ testDistrictIds: [number, `0${DISTRICT_NUMBER}`, ...others] });
  await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}` }));
  assert.deepEqual((await db.doc(place).get()).data().testDistrictIds, others);
});

/*
 * WHERE THE STUDENT IS STILL NAMED, AS A LIBRARY (functions/lib/studentTraces.js, for the purge's --verify step):
 * it finds what this suite's own search finds, before and after a deletion, documents under a missing parent included.
 */
const { findStudentTraces } = require(path.join(repo, 'functions/lib/studentTraces.js'));
const SEARCHED = [STUDENT, '990077311', GOOGLE_UID, GOOGLE_EMAIL, 'pk-zzprobe7731'];
/** This suite's own answer: every stored document naming the student, the kept records left out unless asked. */
const suiteSearch = (stored, includeKept) => Object.keys(stored)
  .filter((place) => (includeKept || !Object.keys(KEPT).includes(place.split('/')[0])) && SEARCHED.some((trace) => `${place} ${JSON.stringify(stored[place])}`.toLowerCase().includes(trace.toLowerCase())))
  .sort();
test('findStudentTraces finds what this suite finds, before and after a deletion, kept records left out unless asked', async () => {
  await seedWorld();
  await db.doc(`zzNoParent/missing/notes/${STUDENT}`).set({ note: 'a document under a parent that does not exist' });
  const before = await everything();
  for (const includeKept of [false, true]) {
    const found = await findStudentTraces({ db, traces: SEARCHED, includeKept });
    assert.deepEqual(found.places, suiteSearch(before, includeKept), `before, includeKept ${includeKept}`);
    if (includeKept) assert.equal(found.read >= Object.keys(before).length, true, 'every stored document read');
    assert.equal(Object.values(found.byCollection).reduce((sum, count) => sum + count, 0), found.places.length);
  }
  assert.ok((await findStudentTraces({ db, traces: SEARCHED })).places.includes(`zzNoParent/missing/notes/${STUDENT}`), 'under a missing parent');
  assert.equal(Object.keys((await findStudentTraces({ db, traces: SEARCHED })).byCollection).some((name) => Object.keys(KEPT).includes(name)), false, 'no kept record unless asked');
  // After a deletion that deletes the kept records too: only the pinned leftover (and the note this test wrote).
  await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}`, ...KEPT_TOO }));
  const after = await findStudentTraces({ db, traces: SEARCHED, includeKept: true });
  assert.deepEqual(after.places, suiteSearch(await everything(), true));
  assert.deepEqual(Object.keys(after.byCollection).sort(), [...Object.keys(LEFTOVERS), 'zzNoParent/notes'].sort());
  // Only the collections asked for.
  assert.deepEqual((await findStudentTraces({ db, traces: SEARCHED, collections: ['zzNoParent'] })).places, [`zzNoParent/missing/notes/${STUDENT}`]);
});

test('findStudentTraces refuses what cannot be searched safely', async () => {
  for (const traces of [undefined, [], ['ab'], [STUDENT, ' xy ']]) {
    await assert.rejects(findStudentTraces({ db, traces }), /trace/, JSON.stringify(traces));
  }
  await assert.rejects(findStudentTraces({ db, traces: [STUDENT], collections: ['a/b'] }), /collections/);
  await assert.rejects(findStudentTraces({ traces: [STUDENT] }), /Firestore/);
});

/*
 * A BATCH OF THREE EQUALS THREE SINGLE DELETIONS (the lead's decision of 2026-12-12).
 * Three worlds made from the seed by renaming every id in it (the student, their names,
 * the classes, rooms, assignments and documents), all in the one district and with one
 * teacher, so the district's own records and the teacher's (their principal reports)
 * hold all three students. Deleted one at a time through
 * the callable, then (in empty emulators, seeded again) together through
 * functions/lib/studentDeletionBatch.js: the two databases are the same, receipts and
 * the moment of the deletion aside, and so is each student's result.
 */
const WORLDS = 3;
const worldStudent = (k) => (k === 0 ? STUDENT : `zz-probe-773${k + 1}`);
const renameForWorld = (k) => (text) => (k === 0 ? text : text
  .replace(/zz-probe-7731/g, worldStudent(k))
  .replace(/(pk|g)-zzprobe7731/g, `$1-zzprobe773${k + 1}`)
  .replace(/Quillon/g, `Quillon${'XYZ'[k]}`).replace(/quillon/g, `quillon${'xyz'[k]}`)
  .replace(/Vantress/g, `Vantress${'XYZ'[k]}`).replace(/vantress/g, `vantress${'xyz'[k]}`)
  .replace(/990077311/g, `99007731${k + 1}`)
  .replace(/zz-classmate-4410/g, `zz-classmate-441${k}`).replace(/pk-classmate4410/g, `pk-classmate441${k}`).replace(/880044101/g, `88004410${k + 1}`)
  .replace(/zzp-/g, `zzp${k + 1}-`)
  .replace(/h[0-9a-f]{20}/g, (hash) => `${hash}w${k}`).replace(/x[0-9a-f]{12}/g, (id) => `${id}w${k}`)
  .replace(/JOBHASH32|JOBSENT32|BATCH_UUID|SECTION_REF|SHA40|TEACHER_UID/g, (id) => `${id}_w${k}`));
const mergeWorlds = (left, right) => {
  if (Array.isArray(left) && Array.isArray(right)) {
    const seen = new Set(left.map((entry) => JSON.stringify(entry)));
    return [...left, ...right.filter((entry) => !seen.has(JSON.stringify(entry)))];
  }
  if (left && right && typeof left === 'object' && typeof right === 'object') {
    const out = { ...left };
    for (const [key, value] of Object.entries(right)) out[key] = Object.hasOwn(out, key) ? mergeWorlds(out[key], value) : value;
    return out;
  }
  return left;
};
const seedWorlds = async () => {
  await clearEmulators();
  const operation = operationPath(SEED);
  const withClassmate = (place, data) => {
    if (CLASSMATE_ENTRIES[place]) return CLASSMATE_ENTRIES[place](data);
    if (place === operation) return { ...data, targetStudentIds: [...data.targetStudentIds, CLASSMATE], results: { ...data.results, [CLASSMATE]: { at: 1765400000000, outcome: 'applied' } } };
    return data;
  };
  const documents = {};
  for (let k = 0; k < WORLDS; k += 1) {
    const rename = renameForWorld(k);
    for (const [place, { data }] of Object.entries(SEED)) {
      const renamedPlace = rename(place);
      const renamed = JSON.parse(rename(JSON.stringify(withClassmate(place, data))));
      documents[renamedPlace] = Object.hasOwn(documents, renamedPlace) ? mergeWorlds(documents[renamedPlace], renamed) : renamed;
    }
  }
  await db.doc(DISTRICT_RECORD).set({ name: 'A made-up district' });
  for (const [place, data] of Object.entries(documents)) await db.doc(place).set(data);
  for (let k = 0; k < WORLDS; k += 1) {
    const rename = renameForWorld(k);
    const studentUid = `student:${worldStudent(k).toUpperCase()}`;
    await auth.createUser({ uid: studentUid });
    await auth.setCustomUserClaims(studentUid, { role: 'student', studentId: worldStudent(k) });
    await auth.createUser({ uid: rename(GOOGLE_UID), email: rename(GOOGLE_EMAIL), displayName: rename('Quillon Vantress') });
  }
  return documents;
};
/** The database as compared: each receipt as the student it is for, the moment of the deletion taken out, audit entries by what they say. */
const comparable = (stored, receipts) => {
  const audits = [];
  const rest = {};
  for (const [place, data] of Object.entries(stored)) {
    const text = JSON.stringify(data).replace(/deleted-student:([0-9a-f]{16})/g, (match, receipt) => `deleted-student:of-student-${receipts.indexOf(receipt)}`);
    const value = JSON.parse(text, (key, item) => (item && typeof item === 'object' && item.by === 'student deletion' ? { ...item, atMs: 0 } : item));
    // The class's standings snapshot carries a digest of its rows, and a placeholder's key carries the receipt.
    if (place.includes('/standings/')) delete value.digest;
    if (place.startsWith('adminAuditLog/') && value.action === 'student_permanently_deleted') {
      delete value.createdAt;
      audits.push(JSON.stringify(value));
    } else rest[place] = value;
  }
  return { rest, audits: audits.sort() };
};
const resultOf = ({ deletedAuthUsers, deletedRecords, keptRecords }) => ({ deletedAuthUsers, deletedRecords, keptRecords });
const BATCH_ACTOR = Object.freeze({ uid: 'student-deletion-root', email: ROOT_ADMIN_EMAIL });
/** The collections a deletion can only read whole (functions/lib/studentDeletionBatch.js). */
const READ_WHOLE = Object.freeze(['teamsSyncTargets', 'teamsSyncLedger', 'gradeTransferSnapshots', 'teamsNoticeJobs', 'disciplineSettings', 'teamsSyncClasses']);
/** Counts the first page of each whole-collection read (`orderBy('__name__')` with no filter) while `fn` runs. */
const countWholeReads = async (fn) => {
  const proto = Object.getPrototypeOf(db.collection('x').orderBy('__name__'));
  const get = proto.get;
  const reads = {};
  proto.get = function counted(...args) {
    const options = this._queryOptions;
    const first = !options?.startAt && !options?.fieldFilters?.length && !options?.filters?.length;
    if (first && READ_WHOLE.includes(options?.collectionId) && options?.parentPath?.relativeName === '') reads[options.collectionId] = (reads[options.collectionId] || 0) + 1;
    return get.apply(this, args);
  };
  try {
    const result = await fn();
    return { result, reads };
  } finally {
    proto.get = get;
  }
};

test('a batch of three students equals three single deletions: the same database, the same result for each', async () => {
  const students = Array.from({ length: WORLDS }, (unused, k) => worldStudent(k));
  await seedWorlds();
  const singles = [];
  const singleReads = (await countWholeReads(async () => {
    for (const studentId of students) singles.push(await fns.permanentlyDeleteStudent.run(rootRequest({ studentId, confirmation: `DELETE ${studentId}` })));
  })).reads;
  const afterSingles = comparable(await everything(), singles.map((result) => result.receipt));
  const accountsAfterSingles = (await auth.listUsers(1000)).users.map((user) => user.uid).sort();

  await seedWorlds();
  const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
  const { result: batch, reads: batchReads } = await countWholeReads(() => permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: students }));
  // Each collection that can only be read whole: three times one at a time, once in the batch.
  assert.deepEqual(singleReads, Object.fromEntries(READ_WHOLE.map((name) => [name, WORLDS])), 'one at a time: each read whole once per student');
  assert.deepEqual(batchReads, Object.fromEntries(READ_WHOLE.map((name) => [name, 1])), 'the batch: each read whole once');
  const afterBatch = comparable(await everything(), batch.results.map((result) => result.receipt));

  assert.deepEqual(batch.results.map((result) => result.status), students.map(() => 'done'));
  assert.deepEqual(batch.results.map(({ counts, keptRecords, deletedAuthUsers }) => ({ deletedAuthUsers, deletedRecords: counts, keptRecords })), singles.map(resultOf), 'each student: the same counts, kept records and accounts');
  assert.equal(new Set(batch.results.map((result) => result.receipt)).size, WORLDS, 'each student their own receipt');
  assert.deepEqual(Object.keys(afterBatch.rest).sort(), Object.keys(afterSingles.rest).sort(), 'the same documents left');
  assert.deepEqual(afterBatch.rest, afterSingles.rest, 'each document the same');
  assert.deepEqual(afterBatch.audits, afterSingles.audits, 'the same audit entries');
  assert.deepEqual((await auth.listUsers(1000)).users.map((user) => user.uid).sort(), accountsAfterSingles);
  assert.ok(Object.keys(afterBatch.rest).some((place) => /zzp2-|zzp3-/.test(place)), 'the three worlds were there');
  const reports = afterBatch.rest['disciplineSettings/zzp.teacher@district.example.test'].principalReports;
  assert.equal(reports.flatMap((report) => report.studentIds).filter((id) => String(id).startsWith('deleted-student:')).length, WORLDS, 'one document held all three, each anonymised');
});

test('a deletion that failed half-way through its largest stage is finished by running it again', async () => {
  const { left } = await deleteAndRead({}, { firstAttemptFails: FIRST_ATTEMPT_FAILURES.halfwayThroughTheSharedRecords });
  assertLeft(left, { ...KEPT, ...LEFTOVERS });
});

/*
 * THE BATCH'S CONTRACT (functions/lib/studentDeletionBatch.js), clause by clause, for the
 * operator tool that is built against it.
 */
test('the batch contract: a student is reported done only once fully done, and only then', async () => {
  const students = Array.from({ length: WORLDS }, (unused, k) => worldStudent(k));
  await seedWorlds();
  const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
  const reported = [];
  const { results, totals } = await permanentlyDeleteStudents({
    db, auth, actor: BATCH_ACTOR, studentIds: [...students, students[0]],
    onStudentDone: async (studentId, { receipt, counts }) => {
      // Fully done: the roster row (deleted last) is gone, and the audit entry carries the receipt.
      assert.equal((await db.doc(`grades/${studentId}`).get()).exists, false, `${studentId}: the roster row is gone before it is reported`);
      const audit = await db.collection('adminAuditLog').where('target', '==', `deleted-student:${receipt}`).where('action', '==', 'student_permanently_deleted').get();
      assert.equal(audit.size, 1, `${studentId}: its one audit entry is written before it is reported`);
      reported.push({ studentId, receipt, counts });
    },
  });
  assert.deepEqual(reported.map((entry) => entry.studentId), students, 'each student reported once, a repeated id counted once');
  assert.deepEqual(results.map((result) => [result.studentId, result.status]), students.map((id) => [id, 'done']));
  results.forEach((result, index) => {
    assert.equal(result.receipt, reported[index].receipt);
    assert.deepEqual(result.counts, reported[index].counts);
  });
  const sum = {};
  results.forEach((result) => Object.entries(result.counts).forEach(([name, value]) => { sum[name] = (sum[name] || 0) + value; }));
  assert.deepEqual(totals.deleted, sum, 'the totals are the sums');
  // Run again: every student is already gone.
  const again = await permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: students });
  assert.deepEqual(again.results.map((result) => result.status), students.map(() => 'notFound'));
});

test('the batch contract: one student\'s failure does not stop the others, and running again finishes them', async () => {
  const students = Array.from({ length: WORLDS }, (unused, k) => worldStudent(k));
  await seedWorlds();
  const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
  const proto = Object.getPrototypeOf(db);
  const recursiveDelete = proto.recursiveDelete;
  proto.recursiveDelete = function failing(ref, ...rest) {
    if (/^latePassUses\/.*w1$/.test(String(ref?.path || ''))) return Promise.reject(new Error('made to fail: the database did not answer'));
    return recursiveDelete.call(this, ref, ...rest);
  };
  const reported = [];
  let first;
  try {
    first = await permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: students, onStudentDone: (studentId) => { reported.push(studentId); } });
  } finally {
    proto.recursiveDelete = recursiveDelete;
  }
  assert.deepEqual(first.results.map((result) => result.status), ['done', 'failed', 'done'], 'the others go on');
  assert.match(first.results[1].error.message, /made to fail/, 'the error is kept on that student');
  assert.deepEqual(reported, [students[0], students[2]], 'a failed student is not reported done');
  const again = await permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: students, onStudentDone: (studentId) => { reported.push(studentId); } });
  assert.deepEqual(again.results.map((result) => result.status), ['notFound', 'done', 'notFound'], 'running again finishes the one that failed');
  assert.equal(again.results[1].receipt.length, 16);
  const audits = await db.collection('adminAuditLog').where('action', '==', 'student_permanently_deleted').get();
  assert.equal(audits.size, WORLDS, 'one audit entry per student, however many runs');
  // A document's collection, without the document ids: districts/x/pilots/y/members/z → districts/pilots/members.
  const allowed = new Set([...Object.keys(KEPT), ...Object.keys(LEFTOVERS)]);
  const left = Object.entries(await everything()).filter(([place, data]) => students.some((id) => (place + JSON.stringify(data)).includes(id)) && !allowed.has(collectionOf(place)));
  assert.deepEqual(left.map(([place]) => place), [], 'nothing names any of them but the kept records and the pinned leftover');
});

test('the batch contract: a failure in the shared phase stops the batch, and running again finishes it', async () => {
  const students = Array.from({ length: WORLDS }, (unused, k) => worldStudent(k));
  await seedWorlds();
  const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
  const restore = FIRST_ATTEMPT_FAILURES.halfwayThroughTheSharedRecords();
  const reported = [];
  let first;
  try {
    first = await permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: students, onStudentDone: (studentId) => { reported.push(studentId); } });
  } finally {
    restore();
  }
  assert.deepEqual(first.results.map((result) => result.status), students.map(() => 'failed'), 'the shared phase stops the batch');
  assert.deepEqual(reported, [], 'nobody reported done');
  const again = await permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: students });
  assert.deepEqual(again.results.map((result) => result.status), students.map(() => 'done'));
});

test('the batch contract: a dry run writes nothing and counts each student and the total', async () => {
  const students = Array.from({ length: WORLDS }, (unused, k) => worldStudent(k));
  await seedWorlds();
  const before = await everything();
  const usersBefore = (await auth.listUsers(1000)).users.map((user) => user.uid).sort();
  const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
  const reported = [];
  const { results, totals } = await permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: students, dryRun: true, onStudentDone: (studentId) => { reported.push(studentId); } });
  assert.deepEqual(await everything(), before, 'not one document written, changed or deleted');
  assert.deepEqual((await auth.listUsers(1000)).users.map((user) => user.uid).sort(), usersBefore, 'no sign-in account deleted');
  assert.deepEqual(reported, [], 'a dry run reports nobody done');
  assert.deepEqual(results.map((result) => result.status), students.map(() => 'planned'));
  const sum = (key) => {
    const out = {};
    results.forEach((result) => Object.entries(key === 'kept' ? result.keptRecords : result.counts[key]).forEach(([name, value]) => { out[name] = (out[name] || 0) + value; }));
    return out;
  };
  assert.deepEqual(totals, { wouldDelete: sum('wouldDelete'), wouldRewrite: sum('wouldRewrite'), kept: sum('kept') });
  assert.ok(results.every((result) => result.counts.wouldDelete.grades === 1), "each student's own roster row");
});

for (const deleteKeptRecords of [false, true]) {
  test(`the batch contract: a real run reports, by collection, the documents its dry run said (kept records ${deleteKeptRecords ? 'deleted too' : 'kept'})`, async () => {
    const students = Array.from({ length: WORLDS }, (unused, k) => worldStudent(k));
    await seedWorlds();
    const before = await everything();
    const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
    const dry = await permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: students, deleteKeptRecords, dryRun: true });
    // The caller's own work when a student is done (the purge keeps its journal) is not the deletion's.
    const onStudentDone = (studentId) => db.doc(`zzCallersOwnNotes/${studentId}`).set({ done: true });
    const real = await permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: students, deleteKeptRecords, onStudentDone });
    assert.deepEqual(real.results.map((result) => result.status), students.map(() => 'done'));
    assert.deepEqual(real.results.filter((result) => result.onStudentDoneError), [], "the caller's own work went through");
    assert.deepEqual(real.byCollection, dry.byCollection, 'the real run, by collection, is the dry run: each document once');
    const after = Object.fromEntries(Object.entries(await everything()).filter(([place]) => !place.startsWith('zzCallersOwnNotes/')));
    assert.deepEqual(real.byCollection, measuredByCollection(before, after), 'and it is what happened to the database');
    assert.equal(real.totals.deleted.gradesWithSubcollections, WORLDS, "the deletion's own labels are kept");
    assert.deepEqual(Object.keys(dry.totals).sort(), ['kept', 'wouldDelete', 'wouldRewrite'], 'totals keep their shape (the purge adds them up group by group)');
    assert.deepEqual(Object.keys(real.totals).sort(), ['deleted', 'kept'], 'a real run\'s totals keep their shape too');
  });
}

test('the batch contract: students of two districts, each scrubbed out of their own district\'s status copies only', async () => {
  // World 0's student has no district (the default one); world 1's is stamped for another district. Every list names both
  // district numbers: in each district, the other's number is that district's own student, and stays.
  const [first, second] = [worldStudent(0), worldStudent(1)];
  const [firstNumber, secondNumber] = ['990077311', '990077312'];
  await seedWorlds();
  await db.doc(`grades/${second}`).update({ district: OTHER_DISTRICT });
  const lists = {
    [`districts/${DEFAULT_DISTRICT}/status/familyMessaging`]: [firstNumber],
    [`districts/${OTHER_DISTRICT}/status/familyMessaging`]: [secondNumber],
    'disciplineStatus/familyMessaging': [firstNumber],
  };
  for (const place of Object.keys(lists)) await db.doc(place).set({ mode: 'test', testDistrictIds: [firstNumber, secondNumber, 'zz-keep'] });
  const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
  const { results } = await permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: [first, second] });
  assert.deepEqual(results.map((result) => result.status), ['done', 'done']);
  for (const [place, takenOut] of Object.entries(lists)) {
    const expected = [firstNumber, secondNumber, 'zz-keep'].filter((value) => !takenOut.includes(value));
    assert.deepEqual((await db.doc(place).get()).data().testDistrictIds, expected, place);
  }
  assert.deepEqual(results.map((result) => [result.counts.districtStatusScrubbed, result.counts.disciplineStatusScrubbed]), [[1, 1], [1, undefined]], 'each counts its own scrubs');
});

/*
 * THE EXPECTED SCOPE (the connectors lane's P1b, approved by the lead, 2026-12-13): a caller that planned a set of
 * students in one district (and one class) passes it, and a student whose roster row says otherwise now is refused,
 * with nothing written for them; a student with no row goes through as before (the row is deleted last).
 */
/** Where a student is named, and how many times in each document: a shared document may change for another student. */
const namesOf = (stored, id) => Object.fromEntries(Object.entries(stored)
  .map(([place, data]) => [place, (place + JSON.stringify(data)).split(id).length - 1])
  .filter(([, times]) => times > 0));
for (const dryRun of [false, true]) {
  test(`the batch contract: a student outside the expected scope is refused, nothing written for them (${dryRun ? 'dry run' : 'real run'})`, async () => {
    const students = Array.from({ length: WORLDS }, (unused, k) => worldStudent(k));
    await seedWorlds();
    await db.doc(`grades/${students[1]}`).update({ district: OTHER_DISTRICT });
    await db.doc(`grades/${students[2]}`).update({ classId: 'zz-another-class' });
    const before = await everything();
    const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
    const run = (expectedScope) => permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: [...students, 'zz-nobody-0000'], dryRun, expectedScope });
    // In the default district, unstamped rows taken as its own, class 1 of world 0.
    const { results } = await run({ district: DEFAULT_DISTRICT, noDistrictIsThisDistrict: true, classId: 'zzp-class-1' });
    assert.deepEqual(results.map((result) => [result.studentId, result.status, result.reason ?? null]), [
      [students[0], dryRun ? 'planned' : 'done', null],
      [students[1], 'outOfScope', 'district'],
      [students[2], 'outOfScope', 'class'],
      ['zz-nobody-0000', 'notFound', null],
    ]);
    const after = await everything();
    for (const id of [students[1], students[2]]) assert.deepEqual(namesOf(after, id), namesOf(before, id), `nothing written for ${id}`);
    if (!dryRun) {
      // Unstamped rows are refused when the caller does not take them as this district's.
      const again = await permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: [students[2]], expectedScope: { district: DEFAULT_DISTRICT, noDistrictIsThisDistrict: false, classId: null } });
      assert.deepEqual(again.results.map((result) => [result.status, result.reason]), [['outOfScope', 'no district']]);
    }
  });
}

/*
 * THE ROW THE PLAN SAW (the lead's P1c, the connectors lane's ask, 2026-12-13): expectedScope.rowCreateTimes gives each
 * planned row's createTime; a row that exists with another one was re-created since (a returning student, the same
 * id) and is refused, nothing written for them. A student not named there, or with no row, goes through as before.
 */
const createTimeOf = (snapshot) => `${snapshot.createTime.seconds}.${String(snapshot.createTime.nanoseconds).padStart(9, '0')}`;
for (const dryRun of [false, true]) {
  test(`the batch contract: a row re-created since the plan is refused, nothing written for it (${dryRun ? 'dry run' : 'real run'})`, async () => {
    const students = Array.from({ length: WORLDS }, (unused, k) => worldStudent(k));
    await seedWorlds();
    const planned = Object.fromEntries((await db.getAll(...students.map((id) => db.doc(`grades/${id}`)))).map((snapshot) => [snapshot.id, createTimeOf(snapshot)]));
    // The returning student: the same id, its row deleted and made again (the same fields), after the plan.
    const row = (await db.doc(`grades/${students[1]}`).get()).data();
    await db.doc(`grades/${students[1]}`).delete();
    await db.doc(`grades/${students[1]}`).set(row);
    const before = await everything();
    const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
    const { results } = await permanentlyDeleteStudents({
      db, auth, actor: BATCH_ACTOR, studentIds: [...students, 'zz-nobody-0000'], dryRun,
      expectedScope: {
        district: DEFAULT_DISTRICT, noDistrictIsThisDistrict: true, classId: null,
        // students[2] is not named: not checked. A time for a student with no row: not checked either.
        rowCreateTimes: { [students[0]]: planned[students[0]], [students[1]]: planned[students[1]], 'zz-nobody-0000': '1.000000000' },
      },
    });
    assert.deepEqual(results.map((result) => [result.studentId, result.status, result.reason ?? null]), [
      [students[0], dryRun ? 'planned' : 'done', null],
      [students[1], 'outOfScope', 're-created'],
      [students[2], dryRun ? 'planned' : 'done', null],
      ['zz-nobody-0000', 'notFound', null],
    ]);
    assert.deepEqual(namesOf(await everything(), students[1]), namesOf(before, students[1]), 'nothing written for the returning student');
  });
}

test('the batch contract: an expected scope that cannot be used is refused before anything is read or written', async () => {
  const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
  for (const expectedScope of [{}, { district: '' }, { district: 'Not An Id' }, { district: DEFAULT_DISTRICT, noDistrictIsThisDistrict: 'yes' }, { district: DEFAULT_DISTRICT, classId: 7 }, 'tx-desoto',
    { district: DEFAULT_DISTRICT, rowCreateTimes: [] }, { district: DEFAULT_DISTRICT, rowCreateTimes: 'x' },
    { district: DEFAULT_DISTRICT, rowCreateTimes: { [STUDENT]: 1765400000.5 } }, { district: DEFAULT_DISTRICT, rowCreateTimes: { [STUDENT]: '1765400000.5' } },
    { district: DEFAULT_DISTRICT, rowCreateTimes: { [STUDENT]: '1765400000.5000000000' } }, { district: DEFAULT_DISTRICT, rowCreateTimes: new Map() }]) {
    await assert.rejects(permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: [STUDENT], expectedScope }), /expectedScope/, JSON.stringify(expectedScope));
  }
});

test('the batch contract: bad input is refused before anything is read or written', async () => {
  const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
  await assert.rejects(permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: [] }), /needs the students/);
  await assert.rejects(permanentlyDeleteStudents({ db, auth, studentIds: [STUDENT] }), /needs the actor/);
  await assert.rejects(permanentlyDeleteStudents({ db, actor: BATCH_ACTOR, studentIds: [STUDENT] }), /needs an Auth instance/);
  await assert.rejects(permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: ['test_connection'] }), /connection-test/);
});

test('the batch contract: the actor is recorded in each audit entry as given, a missing email as null', async () => {
  await seedWorld();
  const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
  const { results } = await permanentlyDeleteStudents({ db, auth, actor: { uid: 'operator-tool:purge-students' }, studentIds: [STUDENT] });
  assert.equal(results[0].status, 'done');
  const audit = (await db.collection('adminAuditLog').where('target', '==', `deleted-student:${results[0].receipt}`).where('action', '==', 'student_permanently_deleted').get()).docs[0].data();
  assert.equal(audit.actorUid, 'operator-tool:purge-students');
  assert.equal(audit.actorEmail, null);
});

test('the fresh-start purge: a batch that deletes the kept records too leaves no contact, message, conduct record or audit entry naming a student', async () => {
  // The owner's decision for the fresh start: the batch runs with deleteKeptRecords
  // for every student. Three worlds, so a record found for one student but not the
  // next, or a query that finds none of them, shows.
  const students = Array.from({ length: WORLDS }, (unused, k) => worldStudent(k));
  const everyTrace = [...new Set(students.flatMap((unused, k) => TRACES.map(renameForWorld(k))))];
  const namesAStudent = (text) => everyTrace.some((trace) => String(text).toLowerCase().includes(trace.toLowerCase()));
  const seeded = await seedWorlds();
  const keptPlaces = Object.keys(seeded).filter((place) => ['adminAuditLog', ...Object.keys(KEPT)].includes(place.split('/')[0]));
  // Every kind of kept record is there for each student before: one of each per world, two audit entries.
  for (const name of ['parentContactLogs', 'familyMessages', 'disciplineIncidents', 'studentAccountMerges']) {
    assert.equal(keptPlaces.filter((place) => place.split('/').length === 2 && place.startsWith(`${name}/`)).length, WORLDS, `${name}: one per student seeded`);
  }
  const audits = keptPlaces.filter((place) => place.startsWith('adminAuditLog/'));
  assert.equal(audits.length, 2 * WORLDS, 'two audit entries per student seeded, one targeted at the student and one at a grade of theirs');

  const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
  const { results, totals } = await permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: students, deleteKeptRecords: true });
  assert.deepEqual(results.map((result) => result.status), students.map(() => 'done'));
  results.forEach((result) => assert.deepEqual(result.keptRecords, {}, `${result.studentId}: nothing kept`));
  assert.equal(totals.deleted['kept.adminAuditLog.redacted'], 2 * WORLDS, 'both audit entries of each student taken out of');
  for (const name of ['parentContactLogs', 'familyMessages', 'disciplineIncidents', 'studentAccountMerges']) {
    assert.equal(totals.deleted[`kept.${name}`], WORLDS, `${name}: each student's deleted`);
  }

  const after = await everything();
  for (const name of ['parentContactLogs', 'familyMessages', 'disciplineIncidents', 'studentAccountMerges']) {
    assert.deepEqual(Object.keys(after).filter((place) => place.startsWith(`${name}/`)), [], `${name}: none left`);
  }
  // The audit entries stay, as events, each naming no student: the seeded ones and the batch's own.
  const auditsAfter = Object.entries(after).filter(([place]) => place.startsWith('adminAuditLog/'));
  assert.equal(auditsAfter.length, 2 * WORLDS + WORLDS, 'each seeded entry stays, and one deletion entry per student is added');
  assert.deepEqual(auditsAfter.filter(([place, data]) => namesAStudent(place + JSON.stringify(data))).map(([place]) => place), [], 'no audit entry names a student');
  // Anything else that still names one of them is only what LEFTOVERS pins.
  const left = [...new Set(Object.entries(after).filter(([place, data]) => namesAStudent(place + JSON.stringify(data))).map(([place]) => (place.split('/')[0] in KEPT ? place.split('/')[0] : collectionOf(place))))].sort();
  assert.deepEqual(left, Object.keys(LEFTOVERS).filter((name) => left.includes(name)).sort(), `left naming a student, beyond LEFTOVERS: ${left.join(', ')}`);
});

/*
 * THE BATCH RULE WITH NO DISTRICT, ONCE claimRequired IS ON (R5-PRE3; the lanes lead's audit of 2026-12-21).
 * The rule stamps what it writes through districtStampFor(), with no caller: its district is the one its run was
 * started for (the request wrapper's helper, as scripts/purge-students.mjs starts it). Started with none, and
 * with claimRequired on, the first stamp is refused, and that stamp came AFTER the deletion mark: the student's
 * row was left marked, with both sign-in accounts alive. Now the rule asks first, and refuses before anything
 * is read or written. With claimRequired off nothing is asked, as before.
 */
test('the batch contract: with claimRequired on, a run started for no district is refused before the deletion mark, nothing changed; started for its district, it finishes', async () => {
  const { standInDistrictTenancyForTest } = await import('../../../functions/shared/districtTenancy.mjs');
  const { permanentlyDeleteStudents } = require(path.join(repo, 'functions/lib/studentDeletionBatch.js'));
  const { withEachDistrict } = require(path.join(repo, 'functions/lib/districtRequest.js'));
  const accounts = async () => (await auth.listUsers(1000)).users.map((user) => user.uid).sort();
  const NO_DISTRICT = (error) => error?.code === 'permission-denied' && error?.message === 'This account is not assigned to a district.';
  await seedWorlds();
  const before = await everything();
  const accountsBefore = await accounts();
  assert.ok(accountsBefore.includes(`student:${STUDENT.toUpperCase()}`) && accountsBefore.includes(GOOGLE_UID), 'both of the student\'s sign-in accounts are seeded');
  const required = standInDistrictTenancyForTest({ stampNewWrites: true, issueDistrictClaim: true, requestDistrictFromAccount: true, claimRequired: true });
  try {
    for (const dryRun of [true, false]) {
      await assert.rejects(permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: [STUDENT], dryRun }), NO_DISTRICT, `${dryRun ? 'a dry run' : 'a real run'} started for no district is refused`);
      assert.deepEqual(await everything(), before, `${dryRun ? 'a dry run' : 'a real run'}: nothing was written; the row is not marked`);
      assert.deepEqual(await accounts(), accountsBefore, `${dryRun ? 'a dry run' : 'a real run'}: every sign-in account is still there`);
    }
    // Started for its district, as the operator's tool starts it: it finishes.
    const { results } = await withEachDistrict('student-deletion-suite', async () => [DEFAULT_DISTRICT], () => permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: [STUDENT] }))();
    assert.deepEqual(results.map((result) => [result.studentId, result.status]), [[STUDENT, 'done']]);
    assert.equal((await db.doc(`grades/${STUDENT}`).get()).exists, false, 'the roster row is gone');
    const accountsAfter = await accounts();
    assert.ok(!accountsAfter.includes(`student:${STUDENT.toUpperCase()}`) && !accountsAfter.includes(GOOGLE_UID), 'both sign-in accounts are gone');
  } finally {
    required();
  }
  // claimRequired off, the other switches on as release R2 ships them: nothing is asked, and a run started for no
  // district finishes as the current district's, as before.
  await seedWorlds();
  const notRequired = standInDistrictTenancyForTest({ stampNewWrites: true, issueDistrictClaim: true, requestDistrictFromAccount: true, claimRequired: false });
  try {
    const { results } = await permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: [STUDENT] });
    assert.deepEqual(results.map((result) => [result.studentId, result.status]), [[STUDENT, 'done']]);
  } finally {
    notRequired();
  }
});

/*
 * WHAT THE PLANNED STUDENTS SHARE (the scratch rehearsal of 2026-12-23: the plan said 1 rewards job deleted and 32
 * rewritten, the run deleted 33). A dry run previews one student at a time; the last one out decides what becomes of
 * a shared rewards job or a copy of TEAMS's page, so the plan judges those for every planned student together.
 */
const OUTSIDER = 'zz-outsider-6604';
const award = (studentId, code = 'finisher') => ({ id: `lca_${studentId}_${code}`, studentId, achievementCode: code, ruleId: code, processed: true, outcome: 'awarded' });
const rewardsJob = (awards, studentIds = [...new Set(awards.map((entry) => entry.studentId))]) => ({ roomId: 'zz-room', classId: 'zz-class-shared', status: 'completed', awards, awardsCount: awards.length, studentIds });
const JOBS = 'liveChallengeAchievementJobs';
const seedStudents = async (ids, more = {}) => {
  await clearEmulators();
  for (const id of ids) {
    await db.doc(`grades/${id}`).set({ classId: 'zz-class-shared', firstName: 'Made', lastName: 'Up', studentId: id, sisStudentId: `55${id.slice(-4)}`, ...(more[id] || {}) });
    await auth.createUser({ uid: `student:${id.toUpperCase()}` });
  }
};
const A = 'zz-shared-1101';
const B = 'zz-shared-1102';
const C = 'zz-shared-1103';
const batchOf = (options) => require(path.join(repo, 'functions/lib/studentDeletionBatch.js')).permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, ...options });
const collectionsOf = (byCollection, name) => [byCollection.deleted[name] ?? 0, byCollection.rewritten[name] ?? 0];
/** Plan, then run, the same students on the same database: the two byCollections, and the run's is what happened. */
const planThenRun = async (studentIds, options = {}) => {
  const before = await everything();
  const dry = await batchOf({ studentIds, ...options, dryRun: true });
  assert.deepEqual(await everything(), before, 'the plan wrote nothing');
  const real = await batchOf({ studentIds, ...options });
  assert.deepEqual(real.results.map((result) => result.status), studentIds.map(() => 'done'));
  assert.deepEqual(real.byCollection, measuredByCollection(before, await everything()), 'the run says what happened to the database');
  return { dry, real };
};

test('a student deleted while their records still wait to move to a new teacher: the waiting job goes too, planned and counted, and nobody else\'s', async () => {
  await seedStudents([A, OUTSIDER]);
  const { accessMoveJob, runAccessMove } = require(path.join(repo, 'functions/lib/accessMoves.js'));
  for (const id of [A, OUTSIDER]) await db.doc(`accessMoves/${id}`).set(accessMoveJob(id));
  const { dry, real } = await planThenRun([A]);
  assert.deepEqual(collectionsOf(real.byCollection, 'accessMoves'), [1, 0]);
  assert.deepEqual(dry.byCollection, real.byCollection);
  assert.equal((await db.doc(`accessMoves/${A}`).get()).exists, false);
  assert.equal((await db.doc(`accessMoves/${OUTSIDER}`).get()).exists, true);
  // The scheduled job that had already picked the student up finds no job and writes nothing.
  assert.equal((await runAccessMove(db, A, { rewrite: () => assert.fail('nothing to move') })).outcome, 'none');
});

test('a rewards job several planned students share: the plan says what the run does, deleted or rewritten', async () => {
  await seedStudents([A, B, C, OUTSIDER]);
  await db.doc(`${JOBS}/only-planned`).set(rewardsJob([award(A), award(B), award(C), award(A, 'podium1')]));
  await db.doc(`${JOBS}/two-planned`).set(rewardsJob([award(B), award(C)]));
  await db.doc(`${JOBS}/one-planned`).set(rewardsJob([award(A)]));
  await db.doc(`${JOBS}/with-an-outsider`).set(rewardsJob([award(A), award(B), award(C), award(OUTSIDER)]));
  await db.doc(`${JOBS}/names-nobody`).set(rewardsJob([]));
  const { dry, real } = await planThenRun([A, B, C]);
  assert.deepEqual(collectionsOf(real.byCollection, JOBS), [3, 1], 'the run: three deleted, the outsider\'s rewritten');
  assert.deepEqual(collectionsOf(dry.byCollection, JOBS), [3, 1], 'and the plan said so');
  assert.deepEqual(dry.byCollection, real.byCollection);
  // Each student's own counts stay their own: alone, each would leave the shared jobs to the others.
  assert.deepEqual(dry.results.map((result) => [result.counts.wouldDelete[JOBS] ?? 0, result.counts.wouldRewrite[JOBS] ?? 0]), [[1, 2], [0, 3], [0, 3]]);
});

test('three share a job and one\'s preview fails: the other two are settled without them, so the job is rewritten, not deleted', async () => {
  await seedStudents([A, B, C]);
  await db.doc(`${JOBS}/only-planned`).set(rewardsJob([award(A), award(B), award(C)]));
  const proto = Object.getPrototypeOf(Object.getPrototypeOf(db.collection('x')));
  const original = proto.where;
  let failed = 0;
  proto.where = function failing(field, op, value) {
    if (this._queryOptions?.collectionId === 'latePassUses' && value === C) { failed += 1; throw new Error('made to fail: the database did not answer'); }
    return original.call(this, field, op, value);
  };
  let dry;
  try {
    dry = await batchOf({ studentIds: [A, B, C], dryRun: true });
  } finally {
    proto.where = original;
  }
  assert.ok(failed > 0, 'the failure was reached, after the job was previewed');
  assert.equal(dry.results.filter((result) => result.status === 'failed').length, 1);
  assert.deepEqual(collectionsOf(dry.byCollection, JOBS), [0, 1], 'C\'s award is still in it');
});

test('no award of a student outside the plan is lost: the job is rewritten, and every one of theirs is kept as it was', async () => {
  await seedStudents([A, B, OUTSIDER]);
  const theirs = [award(OUTSIDER), award(OUTSIDER, 'podium1')];
  const mixes = {
    'the-outsider-first': [...theirs, award(A), award(B)],
    'the-outsider-last': [award(A), award(B), ...theirs],
    'the-outsider-between': [award(A), theirs[0], award(B), theirs[1]],
    'one-planned': [award(A), ...theirs],
  };
  for (const [id, awards] of Object.entries(mixes)) await db.doc(`${JOBS}/${id}`).set(rewardsJob(awards));
  // An award the outsider holds though the list does not name them (an older writer's job).
  await db.doc(`${JOBS}/the-outsider-unlisted`).set(rewardsJob([award(A), award(B), ...theirs], [A, B]));
  const { dry, real } = await planThenRun([A, B]);
  for (const id of [...Object.keys(mixes), 'the-outsider-unlisted']) {
    const left = (await db.doc(`${JOBS}/${id}`).get()).data();
    assert.deepEqual(left?.awards, theirs, `${id}: only the outsider's, unchanged`);
    assert.deepEqual([left.studentIds, left.awardsCount], [[OUTSIDER], 2], id);
  }
  assert.deepEqual(collectionsOf(dry.byCollection, JOBS), [0, 5]);
  assert.deepEqual(dry.byCollection, real.byCollection);
});

test('a rewards job changed while the deletion reads it: the change is kept, not written over', async () => {
  await seedStudents([A, OUTSIDER]);
  const ref = db.doc(`${JOBS}/changing`);
  await ref.set(rewardsJob([award(A)]));
  // The match's own writer stages the outsider's award after the deletion found the job and before it writes.
  const proto = Object.getPrototypeOf(db.collection('x').where('studentIds', 'array-contains', 'x'));
  const get = proto.get;
  let staged = false;
  proto.get = async function between(...args) {
    const found = await get.apply(this, args);
    if (!staged && this._queryOptions?.collectionId === JOBS) {
      staged = true;
      await ref.set(rewardsJob([award(A), award(OUTSIDER)]));
    }
    return found;
  };
  let real;
  try {
    real = await batchOf({ studentIds: [A] });
  } finally {
    proto.get = get;
  }
  assert.ok(staged, 'the write landed in between');
  assert.deepEqual(real.results.map((result) => result.status), ['done']);
  assert.deepEqual((await ref.get()).data()?.awards, [award(OUTSIDER)], 'the award staged in between is there');
});

test('a copy of TEAMS\'s page where one planned student\'s row names another: the plan says what the run does, for all three copies', async () => {
  await seedStudents([A, B, OUTSIDER]);
  const page = 'teamsSyncClasses/zz-class-shared';
  await db.doc(page).set({ classId: 'zz-class-shared' });
  const rows = [{ sis: '551101', partner: '551102' }, { sis: '551102' }, { sis: '556604', average: 91 }];
  const stored = {
    gradebook: { copy: JSON.stringify({ version: 1, students: rows }) },
    reportCard: { copy: JSON.stringify({ version: 1, students: rows }) },
    mirror: { mirror: JSON.stringify({ version: 1, lessons: [{ key: 'k', cells: [[A, '551101', B], [B, '551102', ''], [OUTSIDER, '556604', '']] }] }) },
  };
  for (const [name, data] of Object.entries(stored)) await db.doc(`${page}/${name}/one`).set(data);
  // Names a planned student outside any row: deleted, whoever is planned.
  await db.doc(`${page}/gradebook/two`).set({ copy: JSON.stringify({ version: 1, students: [{ sis: '551101' }, { sis: '556604' }], note: '551102' }) });
  await db.doc(`${page}/gradebook/three`).set({ copy: 'not JSON 551101 551102' });
  const { dry, real } = await planThenRun([A, B]);
  for (const [name, expected] of Object.entries({ gradebook: [2, 1], reportCard: [0, 1], mirror: [0, 1] })) {
    assert.deepEqual(collectionsOf(real.byCollection, `teamsSyncClasses/${name}`), expected, `the run, ${name}`);
  }
  assert.deepEqual(dry.byCollection, real.byCollection, 'the plan said so');
  assert.deepEqual(JSON.parse((await db.doc(`${page}/gradebook/one`).get()).data().copy).students, [rows[2]], 'the outsider\'s row kept');
});

test('two planned students whose rows name one Google account with no directory entry: the plan counts it once, as the run deletes it once', async () => {
  const linkedEmail = 'shared.account@student.example.test';
  await seedStudents([A, B], { [A]: { linkedEmail }, [B]: { linkedEmail } });
  await auth.createUser({ uid: 'g-shared-account', email: linkedEmail });
  const { dry, real } = await planThenRun([A, B]);
  const accounts = (answer) => answer.results.map((result) => result.deletedAuthUsers);
  assert.deepEqual(accounts(real), [2, 1], 'the run: each their own, the shared one with the first');
  assert.deepEqual(accounts(dry), [2, 1], 'and the plan said so');
});

test('a real run says, for each shared record it deleted, how many in it were outside the plan: numbers, no names', async () => {
  await seedStudents([A, B, OUTSIDER]);
  await db.doc(`${JOBS}/only-planned`).set(rewardsJob([award(A), award(B)]));
  await db.doc(`${JOBS}/with-an-outsider`).set(rewardsJob([award(A), award(OUTSIDER)]));
  await db.doc('teamsSyncClasses/zz-class-shared').set({ classId: 'zz-class-shared' });
  await db.doc('teamsSyncClasses/zz-class-shared/gradebook/one').set({ copy: JSON.stringify({ students: [{ sis: '551101' }, { sis: '556604' }], note: '551101' }) });
  const { real } = await planThenRun([A, B]);
  assert.deepEqual(real.sharedDeleted, [
    { collection: JOBS, holders: 2, holdersOutsideThePlan: 0 },
    { collection: 'teamsSyncClasses/gradebook', holders: 2, holdersOutsideThePlan: 1 },
  ]);
});

test('two batches planned before either ran: the second\'s plan is short where they share a job; planned after the first ran, it is not', async () => {
  const seedShared = async () => {
    await seedStudents([A, B]);
    await db.doc(`${JOBS}/across-two-plans`).set(rewardsJob([award(A), award(B)]));
  };
  await seedShared();
  const early = await batchOf({ studentIds: [B], dryRun: true });
  await batchOf({ studentIds: [A] });
  const second = await batchOf({ studentIds: [B] });
  assert.deepEqual([collectionsOf(early.byCollection, JOBS), collectionsOf(second.byCollection, JOBS)], [[0, 1], [1, 0]], 'the limit the contract states');
  await seedShared();
  await batchOf({ studentIds: [A] });
  const { dry, real } = await planThenRun([B]);
  assert.deepEqual(dry.byCollection, real.byCollection, 'planned after the first ran: equal');
});

/*
 * WHAT THE SCRATCH REHEARSAL FOUND LEFT BEHIND (2026-12-23), and what the sweep after it added. A student has ONE
 * invite, replaced by each new game, and the deletion used to clean only the game it names.
 */
const KEY = (id) => `pk-${id.slice(-4)}-0000`;
const FULL_NAME = Object.freeze({ [A]: 'Quillon Vantress', [B]: 'Ormsby Kettleworth', [OUTSIDER]: 'Tamsin Wrexlow' });
const nameParts = (id) => ({ firstName: FULL_NAME[id].split(' ')[0], lastName: FULL_NAME[id].split(' ')[1] });
const seedNamed = () => seedStudents([A, B, OUTSIDER], Object.fromEntries([A, B, OUTSIDER].map((id) => [id, nameParts(id)])));
/** One game that showed real names, everything a game writes about its players. `ids` played; `result`, `report`, `seats` as asked. */
const seedGame = async (room, ids, { result = null, report = null, seats = true, mode = 'fullName', shown = FULL_NAME } = {}) => {
  const rowOf = (id, index) => ({ alias: shown[id], playerKey: `${KEY(id)}-${room}`, rank: index + 1, position: index + 1, tied: false, participated: true, roundPoints: 100 - index, score: 100 - index });
  const rows = ids.map(rowOf);
  const named = ids.map((id, index) => ({ ...rowOf(id, index), studentId: id, joined: true }));
  const recognitions = [{ id: 'steadiest', label: 'Steadiest', detail: 'Never missed two in a row', aliases: ids.map((id) => shown[id]), playerKeys: rows.map((row) => row.playerKey), classWide: false }];
  const at = `liveChallengeRooms/${room}`;
  await db.doc(at).set({ classId: 'zz-class-shared', teacherEmail: 'zz.teacher@district.example.test', status: 'finished', playerDisplayMode: mode, recognitions });
  await db.doc(`${at}/rounds/0`).set({ participantCount: ids.length, standings: rows });
  await db.doc(`${at}/hostRounds/0`).set({ participantCount: ids.length, standings: rows });
  await db.doc(`${at}/standings/current`).set({ count: ids.length, digest: 'a', top: rows });
  for (const [index, id] of ids.entries()) {
    const key = rows[index].playerKey;
    await db.doc(`${at}/players/${key}`).set({ alias: shown[id], playerKey: key, score: 100 - index, joined: true });
    await db.doc(`${at}/diagnostics/${key}`).set({ quality: 'good' });
    if (!seats) continue;
    await db.doc(`${at}/playerSummaries/${id}`).set({ alias: shown[id], playerKey: key, final: { rank: index + 1 } });
    await db.doc(`liveChallengePrivate/${room}/players/${id}`).set({ alias: shown[id], playerKey: key, joined: true });
  }
  if (seats) await db.doc(`liveChallengePrivate/${room}/rounds/0`).set({ standings: named });
  if (result) await db.doc(`liveChallengeMatchResults/${room}`).set({ roomId: room, status: 'finished', standings: named, recognitions, ...result });
  if (report) await db.doc(`liveChallengeReports/${room}`).set({ roomId: room, players: named.slice(0, 2), neverJoined: named.slice(2).map(({ studentId }) => ({ studentId })), lineGraph: { players: named, items: 4 }, ...report });
};
test('games with several private rounds: the student leaves every one of them, and each classmate stays in each', async () => {
  await seedNamed();
  // One game with a result that lists who played, and one that stopped before it had a result: a different step clears each.
  await seedGame('game-rounds', [A, OUTSIDER], { result: { studentIds: [A, OUTSIDER] } });
  await seedGame('game-stopped', [A, OUTSIDER]);
  for (const room of ['game-rounds', 'game-stopped']) {
    const first = await db.doc(`liveChallengePrivate/${room}/rounds/0`).get();
    for (const round of ['1', '2', '3']) await db.doc(`liveChallengePrivate/${room}/rounds/${round}`).set(first.data());
  }
  const { real } = await planThenRun([A]);
  assert.equal(real.results[0].status, 'done');
  for (const room of ['game-rounds', 'game-stopped']) {
    const rounds = (await db.collection(`liveChallengePrivate/${room}/rounds`).get()).docs;
    assert.deepEqual(rounds.map((round) => [round.id, round.data().standings.map((row) => row.studentId)]), ['0', '1', '2', '3'].map((round) => [round, [OUTSIDER]]), room);
  }
  assert.equal(real.byCollection.rewritten['liveChallengePrivate/rounds'], 8);
});

/** Every document that holds any of `words` (an id, a player key's stem, a name), as it is stored now. */
const holding = async (words) => Object.entries(await everything()).filter(([place, data]) => words.some((word) => `${place} ${JSON.stringify(data)}`.includes(word))).map(([place]) => place).sort();
const wordsOf = (...ids) => ids.flatMap((id) => [id, KEY(id), ...FULL_NAME[id].split(' ')]);
/** What each document says of the outsider: their rows and entries, in order. */
const theOutsiders = async () => {
  const out = {};
  const walk = (value, at) => {
    if (Array.isArray(value)) value.forEach((entry) => walk(entry, at));
    else if (value && typeof value === 'object') {
      if ([value.studentId, value.playerKey, value.alias].some((entry) => wordsOf(OUTSIDER).some((word) => String(entry ?? '').includes(word)))) (out[at] ??= []).push(value);
      else Object.values(value).forEach((entry) => walk(entry, at));
    }
  };
  Object.entries(await everything()).forEach(([place, data]) => walk(data, place));
  return out;
};
const invite = (id, room) => db.doc(`liveChallengeInvites/${id}`).set({ roomId: room, alias: FULL_NAME[id], playerKey: `${KEY(id)}-${room}`, classId: 'zz-class-shared' });
const TIES = Object.freeze(['players', 'playerSummaries', 'rounds']);
const seedGames = async () => {
  await seedNamed();
  // Finished, with and without the lists the deletion used to query; retired with no result; the one the invite names; one nobody left played in.
  await seedGame('game-listed', [A, OUTSIDER, B], { result: { studentIds: [A, OUTSIDER, B] }, report: { studentIds: [A, OUTSIDER, B] } });
  await seedGame('game-unlisted', [OUTSIDER, A, B], { result: {}, report: {} });
  await seedGame('game-cleaned-up', [B, OUTSIDER, A], { result: {}, seats: false });
  await seedGame('game-no-result', [A, B, OUTSIDER]);
  // One record alone still ties each player to their key: the private player, the summary, or the private round.
  for (const tie of TIES) {
    await seedGame(`game-only-${tie}`, [A, OUTSIDER, B]);
    for (const [name, ids] of [['players', [A, B, OUTSIDER]], ['playerSummaries', [A, B, OUTSIDER]], ['rounds', ['0']]].filter(([other]) => other !== tie)) {
      for (const id of ids) await db.doc(`${name === 'playerSummaries' ? 'liveChallengeRooms' : 'liveChallengePrivate'}/game-only-${tie}/${name}/${id}`).delete();
    }
  }
  await seedGame('game-now', [A, B, OUTSIDER], { mode: 'codeName' });
  await seedGame('game-of-others', [OUTSIDER], { result: { studentIds: [OUTSIDER] }, report: { studentIds: [OUTSIDER] } });
  // What is left of a game whose room is gone: only its private players, or only its result.
  for (const id of [A, B, OUTSIDER]) await db.doc(`liveChallengePrivate/game-room-gone/players/${id}`).set({ alias: FULL_NAME[id], playerKey: `${KEY(id)}-gone` });
  await db.doc('liveChallengeMatchResults/game-result-only').set({ roomId: 'game-result-only', standings: [A, OUTSIDER, B].map((id) => ({ studentId: id, playerKey: `${KEY(id)}-only`, alias: FULL_NAME[id], score: 1 })) });
  await db.doc(`${JOBS}/unlisted`).set({ ...rewardsJob([award(A), award(B), award(OUTSIDER)]), studentIds: null });
  await db.doc(`${JOBS}/unlisted-planned-only`).set({ ...rewardsJob([award(A), award(B)]), studentIds: null });
  for (const id of [A, B, OUTSIDER]) await invite(id, 'game-now');
};

test('every Live Challenge a student was ever in is cleaned, not only the one their invite names: ids, player keys and real names', async () => {
  await seedGames();
  const outsiders = await theOutsiders();
  const others = Object.fromEntries(Object.entries(await everything()).filter(([place]) => place.includes('game-of-others')));
  const { dry, real } = await planThenRun([A, B]);
  assert.deepEqual(await holding(wordsOf(A, B)), [], 'nothing names either of them');
  assert.deepEqual(dry.byCollection, real.byCollection, 'and the plan said so');
  assert.deepEqual(await theOutsiders(), outsiders, 'every row of the student who stays is as it was');
  assert.deepEqual(Object.fromEntries(Object.entries(await everything()).filter(([place]) => place.includes('game-of-others'))), others, 'a game neither was in is not written');
  const table = (await db.doc('liveChallengeRooms/game-unlisted/rounds/0').get()).data();
  assert.deepEqual([table.standings.length, table.standings.map((row) => row.roundPoints)], [3, [100, 99, 98]], 'what the class saw still adds up');
  // The standings carry a digest of their rows: made again for the rows as they now are, and left alone in a game of others.
  const standings = (await db.doc('liveChallengeRooms/game-unlisted/standings/current').get()).data();
  assert.equal(standings.digest, projectionDigest(standings));
  assert.equal(others['liveChallengeRooms/game-of-others/standings/current'].digest, 'a');
  const recognised = (await db.doc('liveChallengeMatchResults/game-cleaned-up').get()).data().recognitions[0];
  assert.deepEqual(recognised.aliases, ['A deleted student', FULL_NAME[OUTSIDER], 'A deleted student']);
  assert.equal((await db.doc(`${JOBS}/unlisted-planned-only`).get()).exists, false);
});

test('one student deleted from the app leaves every game too: the same code, the same end', async () => {
  await seedGames();
  await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: A, confirmation: `DELETE ${A}` }));
  assert.deepEqual(await holding(wordsOf(A)), []);
  assert.ok((await holding([B])).includes(`liveChallengePrivate/game-no-result/players/${B}`), 'and the classmate stays where they were');
});

test('a run that stops while a game is being cleaned is finished by running it again: the player keys are still there to be found', async () => {
  const proto = admin.firestore.DocumentReference.prototype;
  const original = proto.delete;
  for (const stopAt of ['liveChallengeRooms/game-no-result/diagnostics/', 'liveChallengeRooms/game-unlisted/playerSummaries/', 'liveChallengePrivate/game-no-result/players/', ...TIES.map((tie) => `liveChallengeRooms/game-only-${tie}/diagnostics/`)]) {
    await seedGames();
    proto.delete = function failing(...args) {
      if (this.path.startsWith(stopAt)) return Promise.reject(new Error('made to fail: the database did not answer'));
      return original.apply(this, args);
    };
    try {
      assert.deepEqual((await batchOf({ studentIds: [A, B] })).results.map((result) => result.status), ['failed', 'failed'], stopAt);
    } finally {
      proto.delete = original;
    }
    assert.deepEqual((await batchOf({ studentIds: [A, B] })).results.map((result) => result.status), ['done', 'done'], stopAt);
    assert.deepEqual(await holding(wordsOf(A, B)), [], stopAt);
  }
});

test('a row in an old game that no record ties to a student is left exactly as it is, whatever name it shows, and is counted the same before and after', async () => {
  const { rowsTiedToNobody } = require(path.join(repo, 'functions/lib/studentLiveChallengeErasure.js'));
  const shown = { fullName: 'Quillon Vantress', firstName: 'Quillon', firstLastInitial: 'Quillon V.', codeName: 'Swift Falcon' };
  const moved = { classId: 'zz-class-elsewhere', assignedTeacherEmail: 'another@district.example.test' };
  // Nobody of the same name; one in the class; one who has since moved to another class and teacher.
  for (const namesake of [null, {}, moved]) {
    await seedStudents([A, B, OUTSIDER], { [A]: nameParts(A), [B]: nameParts(B), [OUTSIDER]: namesake ? { ...nameParts(A), ...namesake } : nameParts(OUTSIDER) });
    for (const [mode, name] of Object.entries(shown)) await seedGame(`old-${mode}`, [A], { seats: false, mode, shown: { [A]: name } });
    // A game some of whose rows are known: only the unknown one is left.
    await seedGame('old-half', [B, A], { seats: false, result: { standings: [{ studentId: B, playerKey: `${KEY(B)}-old-half`, alias: FULL_NAME[B] }], recognitions: [] } });
    const old = async () => Object.fromEntries(Object.entries(await everything()).filter(([place]) => /\/old-(?!half)/.test(place)));
    const before = await old();
    assert.equal(Object.keys(before).length, 6 * Object.keys(shown).length, 'the four old games are there');
    const counted = await rowsTiedToNobody({ db });
    assert.deepEqual(counted, { rows: 5, games: 5 });
    const { dry, real } = await planThenRun([A, B]);
    assert.deepEqual(dry.byCollection, real.byCollection);
    assert.deepEqual(await old(), before, `nobody's rows: as they were (namesake: ${JSON.stringify(namesake)})`);
    const half = (await db.doc('liveChallengeRooms/old-half/rounds/0').get()).data().standings;
    assert.deepEqual(half.map((row) => row.alias), ['A deleted student', FULL_NAME[A]]);
    assert.deepEqual(await rowsTiedToNobody({ db }), counted, 'counted the same after');
  }
});

test('the TEAMS class record: which make-up raised a grade, a pass undone and the step last sent lose the student; everyone else\'s stay', async () => {
  await seedStudents([A, B, OUTSIDER]);
  const lesson = 'period-3__zz-lesson__practice';
  const lists = (ids) => ({
    makeupRaised: { [lesson]: Object.fromEntries(ids.map((id) => [id, 85])) },
    makeupRaisedBy: { [lesson]: Object.fromEntries(ids.map((id) => [id, ['zz-option']])), 'zz-older-lesson': ['zz-option'] },
    passUndone: { [lesson]: Object.fromEntries(ids.map((id) => [id, '2026-12-10T15:00:00.000Z'])) },
    issued: {
      stepId: 4, runnerId: 'zz-runner', leaseUntil: 1,
      ops: [
        { opId: '4-0', op: { type: 'importScores', key: lesson, columnId: 'c1', rows: ids.map((id) => ({ studentId: id, sisStudentId: `55${id.slice(-4)}`, grade: 85 })) } },
        { opId: '4-1', op: { type: 'clearScores', key: lesson, columnId: 'c1', sisStudentIds: ids.map((id) => `55${id.slice(-4)}`) } },
        { opId: '4-2', op: { type: 'setWeight', key: lesson, columnId: 'c1', weight: 1 } },
      ],
    },
  });
  const rest = { classId: 'zz-class-shared', columnMap: { [lesson]: '551101' }, stepCounter: 4 };
  await db.doc('teamsSyncClasses/zz-class-shared').set({ ...rest, ...lists([A, OUTSIDER, B]) });
  const { dry, real } = await planThenRun([A, B]);
  // A TEAMS column whose number happens to be a student's district number is not the student.
  assert.deepEqual((await db.doc('teamsSyncClasses/zz-class-shared').get()).data(), { ...rest, ...lists([OUTSIDER]) });
  assert.deepEqual(dry.byCollection, real.byCollection);
});

test('audit entries that list several students lose only the ones deleted, whether or not the kept records go too', async () => {
  const entries = {
    'adminAuditLog/zz-migrated': {
      action: 'classes_migrated_from_periods', target: 'classes', actorUid: 'zz-admin',
      details: { activeStudentsScanned: 3, unresolvedStudents: [A, OUTSIDER, B].map((id) => ({ studentId: id, reason: `No teacher for ${id}`, name: 'Made Up' })), activeStudentsMissingTeacherAfterMigration: [A, OUTSIDER] },
    },
    'adminAuditLog/zz-backfilled': { action: 'record_authorization_backfilled', target: 'children', details: { studentsWithNoTeacher: [OUTSIDER, B], recordsScanned: 551101 } },
    'adminAuditLog/zz-linked': { action: 'outsideIdLinked', key: 'zz-key', recordBefore: null, recordAfter: { kind: 'student', id: A } },
    'adminAuditLog/zz-of-others': { action: 'class_created', target: 'zz-class', details: { name: `${A}0 is a longer id` } },
  };
  const seedAudit = async () => {
    await seedStudents([A, B, OUTSIDER]);
    for (const [place, data] of Object.entries(entries)) await db.doc(place).set(data);
  };
  for (const deleteKeptRecords of [false, true]) {
    await seedAudit();
    const dry = await batchOf({ studentIds: [A, B], deleteKeptRecords, dryRun: true });
    const real = await batchOf({ studentIds: [A, B], deleteKeptRecords });
    assert.deepEqual(dry.byCollection, real.byCollection);
    assert.equal(real.byCollection.rewritten.adminAuditLog, 3 + 2, 'three entries that list them, and one new entry for each deletion');
    const mentions = deleteKeptRecords ? {} : { adminAuditLog: 2 };
    for (const answer of [dry, real]) assert.deepEqual(answer.results.map((result) => result.keptRecords), [mentions, mentions], 'kept without them, and counted');
    const [a, b] = real.results.map((result) => `deleted-student:${result.receipt}`);
    const gone = (placeholder) => ({ studentId: placeholder, deletedStudent: true });
    const stored = async (place) => (await db.doc(place).get()).data();
    const [migrated, backfilled] = [entries['adminAuditLog/zz-migrated'], entries['adminAuditLog/zz-backfilled']];
    assert.deepEqual(await stored('adminAuditLog/zz-migrated'), { ...migrated, details: { ...migrated.details, unresolvedStudents: [gone(a), migrated.details.unresolvedStudents[1], gone(b)], activeStudentsMissingTeacherAfterMigration: [a, OUTSIDER] } });
    assert.deepEqual(await stored('adminAuditLog/zz-backfilled'), { ...backfilled, details: { ...backfilled.details, studentsWithNoTeacher: [OUTSIDER, b] } });
    assert.deepEqual((await stored('adminAuditLog/zz-linked')).recordAfter, { kind: 'student', id: a });
    assert.deepEqual(await stored('adminAuditLog/zz-of-others'), entries['adminAuditLog/zz-of-others']);
  }
});

test('audit entries about one student alone lose who they were, an earlier name included, and nothing about anybody else', async () => {
  const about = (target, details) => ({ action: 'student_name_set', actorEmail: 'made.up@district.example.test', target, details });
  const details = (id, number) => ({
    previous: { firstName: 'Earliername', lastName: 'Before', displayName: null }, next: { firstName: 'Zebedee', lastName: 'Quince' },
    linkedEmail: 'zebedee.quince@student.example.test', sisStudentId: number, reason: `Zebedee Quince (${number}) asked; the Quincey family agreed.`, classId: 'zz-class', for: id,
  });
  const number = { [A]: '880011223', [OUTSIDER]: '880011224' };
  await seedStudents([A, OUTSIDER], Object.fromEntries([A, OUTSIDER].map((id) => [id, { firstName: 'Zebedee', lastName: 'Quince', sisStudentId: number[id] }])));
  const theirs = about(A, details(A, number[A]));
  const another = about(OUTSIDER, details(OUTSIDER, number[OUTSIDER]));
  await db.doc('adminAuditLog/zz-theirs').set(theirs);
  await db.doc('adminAuditLog/zz-another').set(another);
  const { dry, real } = await planThenRun([A]);
  assert.deepEqual(dry.byCollection, real.byCollection);
  assert.deepEqual(real.results[0].keptRecords, { adminAuditLog: 1 });
  const gone = `deleted-student:${real.results[0].receipt}`;
  assert.deepEqual((await db.doc('adminAuditLog/zz-theirs').get()).data(), {
    ...theirs, target: gone,
    details: {
      previous: { firstName: gone, lastName: gone, displayName: null }, next: { firstName: gone, lastName: gone },
      linkedEmail: gone, sisStudentId: gone, reason: `${gone} (${gone}) asked; the Quincey family agreed.`, classId: 'zz-class', for: gone,
    },
  });
  assert.deepEqual((await db.doc('adminAuditLog/zz-another').get()).data(), another, 'a namesake who stays: as it was');
});

test('a student who stays and whose id holds the planned one, or is only a period or a seat, keeps every word of every audit entry', async () => {
  const { findStudentTraces } = require(path.join(repo, 'functions/lib/studentTraces.js'));
  const id = 'zz-probe-7731';
  const longer = [`${id}-2`, `${id}.b`, `${id}_x`, `x-${id}`, `${id}__b`];
  const entries = Object.fromEntries(longer.map((other, index) => [`adminAuditLog/zz-longer-${index}`, {
    action: 'student_class_assigned', target: other, details: { studentId: other, students: [other], rows: [{ studentId: other, note: `Moved ${other}.` }], byStudent: { [other]: 1 }, note: `Moved ${other}, then ${other}`, key: `a%7C${other}%7C0` },
  }]));
  entries['adminAuditLog/zz-seat'] = { action: 'student_class_assigned', target: OUTSIDER, details: { classPeriod: '10', note: 'Seat 10', byPeriod: { 10: 3 }, columns: [{ id: '10' }], students: ['100'] } };
  const theirs = { action: 'student_overrides', target: 'assignments', details: {
    students: ['10', id, `${id}__zz-lesson`, `x-${id}`], links: [{ kind: 'student', id: '10' }], byStudent: { [id]: 1, [`${id}-2`]: 2 }, uid: `student:${id.toUpperCase()}`,
    failures: [{ assignmentId: 'zz-lesson', reason: `No document to update: projects/p/databases/(default)/documents/grades/${id}/overrides/1, nor /documents/studentAssignmentOverrides/${id}__zz-lesson or /documents/grades/${id}-2/overrides/1` }],
  } };
  // Longer ids that are on no roster now (a student who left long ago): not the planned student's either.
  entries['adminAuditLog/zz-not-here'] = { action: 'student_overrides', target: 'assignments', details: { students: [`${id}-gone`, `gone-${id}`] } };
  await seedStudents([id, '10', OUTSIDER, ...longer]);
  // Named only by the sign-in name, which is the id in capitals.
  await db.doc('adminAuditLog/zz-capitals').set({ action: 'student_overrides', target: 'assignments', details: { uid: `student:${id.toUpperCase()}` } });
  for (const [place, data] of Object.entries({ ...entries, 'adminAuditLog/zz-theirs': theirs })) await db.doc(place).set(data);
  const { dry, real } = await planThenRun([id, '10']);
  assert.deepEqual(dry.byCollection, real.byCollection);
  const [a, b] = real.results.map((result) => `deleted-student:${result.receipt}`);
  for (const [place, data] of Object.entries(entries)) assert.deepEqual((await db.doc(place).get()).data(), data, place);
  assert.equal((await db.doc('adminAuditLog/zz-capitals').get()).data().details.uid, `student:${a}`);
  assert.deepEqual((await db.doc('adminAuditLog/zz-theirs').get()).data().details, {
    students: [b, a, `${a}__zz-lesson`, `x-${id}`], links: [{ kind: 'student', id: b }], byStudent: { [a]: 1, [`${id}-2`]: 2 }, uid: `student:${a}`,
    failures: [{ assignmentId: 'zz-lesson', reason: `No document to update: projects/p/databases/(default)/documents/grades/${a}/overrides/1, nor /documents/studentAssignmentOverrides/${a}__zz-lesson or /documents/grades/${id}-2/overrides/1` }],
  });
  // The check cannot tell whose a longer id is when it is on no roster, so it says where one is.
  assert.deepEqual((await findStudentTraces({ db, traces: [id] })).places, ['adminAuditLog/zz-not-here']);
  await db.doc('adminAuditLog/zz-not-here').delete();
  assert.deepEqual((await findStudentTraces({ db, traces: [id] })).places, [], 'the check after a purge does not take them for the planned student');
  // A longer word that is nobody's id is still looked at.
  await db.doc('zzLeft/one').set({ key: `${id}-9` });
  assert.deepEqual((await findStudentTraces({ db, traces: [id] })).places, ['zzLeft/one']);
});

test('an id that is also a word, a name, a year or a class\'s id: another student\'s entries keep every word, and the check lists them to be looked at', async () => {
  const { findStudentTraces } = require(path.join(repo, 'functions/lib/studentTraces.js'));
  const ids = ['maria', '2026', '1200', 'algebra-1', 'practice'];
  const entries = {
    'adminAuditLog/zz-name': { action: 'student_name_set', target: OUTSIDER, details: { previous: { firstName: 'maria', lastName: 'Lopez', displayName: null }, next: { firstName: 'Maria', lastName: 'Lopez', displayName: 'Maria Lopez' }, studentName: 'maria', note: 'Maria asked; maria, she said.' } },
    'adminAuditLog/zz-number': { action: 'student_account_created', target: OUTSIDER, details: { schoolYear: '2026', sisStudentId: '1200', previousSisStudentId: '2026', reason: 'gave 1200 points, 1200/2026', classPeriod: '1200', byYear: { 2026: 1 }, key: 'period-3__2026__practice', lessons: ['practice', 'period-3|maria|1'] } },
    'adminAuditLog/zz-class': { action: 'class_created', target: 'algebra-1', details: { classId: 'algebra-1', name: 'algebra-1' } },
    'adminAuditLog/zz-class-joined': { action: 'class_deleted', target: 'algebra-1__spring', details: { name: null } },
    'adminAuditLog/zz-path': { action: 'student_assignment_overrides_strip', target: 'assignments', details: { failures: [{ assignmentId: 'practice', reason: 'No document to update: projects/p/databases/(default)/documents/assignments/practice' }] } },
    'adminAuditLog/zz-turkish': { action: 'student_name_set', target: 'maria__b', details: { note: '\u0130\u0130 maria__b' } },
  };
  for (const deleteKeptRecords of [false, true]) {
    await seedStudents([...ids, OUTSIDER, 'maria__b']);
    for (const [place, data] of Object.entries(entries)) await db.doc(place).set(data);
    await db.doc('adminAuditLog/zz-hers').set({ action: 'student_class_assigned', target: 'maria', details: { studentId: 'maria', note: '\u0130\u0130 maria moved; maria__b stays.' } });
    const dry = await batchOf({ studentIds: ids, deleteKeptRecords, dryRun: true });
    const real = await batchOf({ studentIds: ids, deleteKeptRecords });
    assert.deepEqual(dry.byCollection, real.byCollection);
    for (const [place, data] of Object.entries(entries)) assert.deepEqual((await db.doc(place).get()).data(), data, place);
    const texts = (answer) => answer.results.map((result) => result.auditTexts);
    assert.deepEqual(texts(real), [2, 1, 1, 2, 2], 'how many entries about somebody else still hold each id, said in the result');
    assert.deepEqual(texts(dry), texts(real));
    const hers = `deleted-student:${real.results[0].receipt}`;
    const { target, details } = (await db.doc('adminAuditLog/zz-hers').get()).data();
    assert.deepEqual([target, details], [hers, deleteKeptRecords ? { redactedForDeletion: real.results[0].receipt } : { studentId: hers, note: `\u0130\u0130 ${hers} moved; maria__b stays.` }]);
    const found = await findStudentTraces({ db, traces: ids, ids, collections: ['adminAuditLog'] });
    assert.deepEqual([found.places, found.textPlaces], [[], ['class', 'class-joined', 'name', 'number', 'path'].map((name) => `adminAuditLog/zz-${name}`)]);
  }
  // Where ids are kept, the same words are the students: found, they are not only to be looked at.
  for (const details of [{ studentId: 'maria' }, { students: ['2026'] }, { rows: [{ studentId: '1200', note: 'x' }] }, { uid: 'student:MARIA' }]) {
    await db.doc('adminAuditLog/zz-kept').set({ action: 'student_overrides', target: 'assignments', details });
    assert.deepEqual((await findStudentTraces({ db, traces: ids, ids, collections: ['adminAuditLog'] })).places, ['adminAuditLog/zz-kept'], JSON.stringify(details));
  }
});

test('two planned students, one\'s id inside the other\'s, together or one after the other: each entry gets its own receipt, kept records deleted or not', async () => {
  const [short, long] = ['zz-probe-7731', 'zz-probe-7731__b'];
  for (const deleteKeptRecords of [false, true]) {
    for (const together of [true, false]) {
      await seedStudents([short, long, OUTSIDER]);
      for (const [name, id] of [['short', short], ['long', long]]) {
        await db.doc(`adminAuditLog/zz-${name}`).set({ action: 'student_class_assigned', target: id, details: { classId: 'zz-class' } });
        await db.doc(`adminAuditLog/zz-${name}-joined`).set({ action: 'support_access_changed', target: `${id}__zz-lesson`, details: {} });
      }
      const results = [];
      for (const studentIds of together ? [[short, long]] : [[short], [long]]) {
        const dry = await batchOf({ studentIds, deleteKeptRecords, dryRun: true });
        const real = await batchOf({ studentIds, deleteKeptRecords });
        assert.deepEqual(dry.byCollection, real.byCollection);
        results.push(...real.results);
      }
      const [a, b] = results.map((result) => `deleted-student:${result.receipt}`);
      const target = async (name) => (await db.doc(`adminAuditLog/zz-${name}`).get()).data().target;
      const joined = (receipt) => (deleteKeptRecords ? receipt : `${receipt}__zz-lesson`);
      assert.deepEqual([await target('short'), await target('short-joined'), await target('long'), await target('long-joined')], [a, joined(a), b, joined(b)]);
    }
  }
});

test('an audit entry keeps who did it, whole, when the administrator\'s address holds the same word as the student\'s id', async () => {
  const id = 'zz-qvantress';
  await seedStudents([id]);
  const entry = { action: 'student_class_assigned', actorUid: `teacher:${id}`, actorEmail: `${id}@district.example.test`, target: id, details: { classId: 'zz-class', assignedTeacherEmail: `${id}@district.example.test`, note: `Moved ${id}.` } };
  await db.doc('adminAuditLog/zz-same-word').set(entry);
  const { findStudentTraces } = require(path.join(repo, 'functions/lib/studentTraces.js'));
  const { real } = await planThenRun([id]);
  const placeholder = `deleted-student:${real.results[0].receipt}`;
  assert.deepEqual((await db.doc('adminAuditLog/zz-same-word').get()).data(), { ...entry, target: placeholder, details: { ...entry.details, note: `Moved ${placeholder}.` } });
  assert.deepEqual((await findStudentTraces({ db, traces: [id] })).places, [], 'and the check after a purge does not take the address for the student');
  await db.doc('adminAuditLog/zz-same-word').set(entry);
  assert.deepEqual((await findStudentTraces({ db, traces: [id] })).places, ['adminAuditLog/zz-same-word'], 'it does find the entry that still names them');
});

test('an older account combined into the student, and a Classroom reconcile\'s hash of them, no longer lead to the student', async () => {
  const { reconcileStudentKey } = require(path.join(repo, 'functions/lib/classroomReconcileRuns.js'));
  await seedStudents([A, B, OUTSIDER], { [OUTSIDER]: { mergedInto: A, active: false } });
  const counts = { sent: 2, failed: 0 };
  const results = (ids) => ({ 'run-1': Object.fromEntries(ids.map((id) => [reconcileStudentKey('run-1', id), counts])) });
  await db.doc('classroomReconcileRuns/zz-run').set({ runId: 'run-1', queuedStudents: 2, results: results([A, OUTSIDER]) });
  const { dry, real } = await planThenRun([A, B]);
  assert.deepEqual(dry.byCollection, real.byCollection);
  const account = (await db.doc(`grades/${OUTSIDER}`).get()).data();
  assert.deepEqual([account.mergedInto, account.active], [`deleted-student:${real.results[0].receipt}`, false], 'still a combined account, of nobody named');
  const left = (await db.doc('classroomReconcileRuns/zz-run').get()).data().results['run-1'];
  assert.deepEqual(Object.values(left), [counts, counts], 'the teacher\'s counts still add up');
  assert.deepEqual([reconcileStudentKey('run-1', A), reconcileStudentKey('run-1', OUTSIDER)].map((key) => Object.hasOwn(left, key)), [false, true]);
});

test('a district number that a student who stays has too: their rows, and every row or list that holds only the number, stay as they are', async () => {
  const { findStudentTraces } = require(path.join(repo, 'functions/lib/studentTraces.js'));
  const number = '990077319';
  const spelled = `00${number}`;
  const lesson = 'period-3__zz-lesson__practice';
  const page = (rows) => JSON.stringify({ students: rows, lessons: [{ key: lesson, cells: rows.map((row) => ({ ...row, value: '85' })) }] });
  // `ids`: whose rows are there, each with the number.
  const world = (ids) => {
    const rows = ids.map((id) => ({ studentId: id, sis: number, grade: 85 }));
    const alone = { sis: number, grade: 70 };
    return {
      'teamsNoticeJobs/zz-job': {
        classId: 'zz-class-shared', state: 'sent', body: 'Hello', reason: `Sent to ${number}`, students: [...ids.map((id) => ({ studentId: id, sis: number, name: 'Someone', average: 71 })), { studentId: 'zz-shared-1102', sis: '551102', name: 'Other', average: 80 }],
        recipients: [...ids, 'zz-shared-1102'], confirmation: { selectedAtSend: [number, '551102'], sentTo: [number], note: null },
        skippedStudents: [], unexpectedDistrictIds: [number], history: [{ state: 'sent', reason: `Sent to ${number}` }],
      },
      'gradeTransferSnapshots/zz-transfer': { classId: 'zz-class-shared', rows: [...rows, alone], withheld: [], excused: rows },
      'teamsSyncTargets/zz-target': { classId: 'zz-class-shared', target: { key: lesson, rows: [...rows, alone], withheld: rows } },
      'teamsSyncLedger/zz-ledger': { classId: 'zz-class-shared', entry: { cells: { [number]: { value: 85 }, 551102: { value: 80 } } } },
      'disciplineSettings/zz-settings': { principalReports: [{ studentIds: ids, students: rows }] },
      'districts/zz-made-up/status/form': { testDistrictIds: [number, '551102'] },
      'teamsSyncClasses/zz-class-shared': {
        classId: 'zz-class-shared', makeupRaised: { [lesson]: Object.fromEntries(ids.map((id) => [id, 85])) }, sendRequests: rows,
        issued: { stepId: 1, ops: [{ opId: '1', op: { type: 'importScores', rows: rows.map(({ studentId, grade }) => ({ studentId, sisStudentId: number, grade })), sisStudentIds: [number, '551102'] } }] },
      },
      'teamsSyncClasses/zz-class-shared/gradebook/zz-copy': { copy: page([...rows, { sis: number, name: 'As TEAMS shows it' }]) },
    };
  };
  const numbered = (id, more = {}) => ({ [id]: { sisStudentId: number, district: 'zz-made-up', ...more } });
  const cases = [
    { name: 'a double account, combined into the one that stays', planned: 'zz-old-9', roster: { ...numbered('zz-old-9', { mergedInto: 'zz-stays-1' }), ...numbered('zz-stays-1') } },
    { name: 'two accounts with one number', planned: 'zz-old-9', roster: { ...numbered('zz-old-9'), ...numbered('zz-stays-1') } },
    { name: 'one number in two spellings', planned: 'zz-old-9', roster: { ...numbered('zz-old-9'), ...numbered('zz-stays-1', { sisStudentId: spelled }) } },
    { name: 'the same the other way round', planned: 'zz-old-9', roster: { ...numbered('zz-old-9', { sisStudentId: spelled }), ...numbered('zz-stays-1', { sisStudentId: Number(number) }) } },
    { name: 'the number is another spelling of an id that stays', planned: 'zz-old-9', roster: { ...numbered('zz-old-9'), ...numbered('zz-stays-1', { sisStudentId: '' }), [spelled]: { sisStudentId: '', district: 'zz-made-up' } } },
    { name: 'a student whose id is the other\'s number', planned: number, roster: { [number]: { sisStudentId: '', district: 'zz-made-up' }, ...numbered('zz-stays-1') } },
  ];
  for (const { name, planned, roster } of cases) {
    await seedStudents([...new Set([planned, 'zz-stays-1', B, ...Object.keys(roster)])], roster);
    const theirs = world(['zz-stays-1']);
    // The planned student's own rows beside them (in the third case the rows carry their id, and the other's number is not theirs).
    const both = world([planned, 'zz-stays-1']);
    for (const [place, data] of Object.entries(both)) await db.doc(place).set(data);
    const before = (await db.doc('grades/zz-stays-1').get()).data();
    const { dry, real } = await planThenRun([planned]);
    assert.deepEqual(dry.byCollection, real.byCollection, name);
    const now = async (place) => (await db.doc(place).get()).data();
    const gone = `deleted-student:${real.results[0].receipt}`;
    const lost = { studentId: gone, deletedStudent: true };
    const job = theirs['teamsNoticeJobs/zz-job'];
    assert.deepEqual(await now('teamsNoticeJobs/zz-job'), {
      ...job, students: [{ studentId: gone, name: 'A deleted student', sis: '', average: null, deletedStudent: true }, ...job.students], recipients: [gone, ...job.recipients],
    }, name);
    const transfer = theirs['gradeTransferSnapshots/zz-transfer'];
    assert.deepEqual(await now('gradeTransferSnapshots/zz-transfer'), { ...transfer, rows: [lost, ...transfer.rows], excused: [lost, ...transfer.excused] }, name);
    const [report] = theirs['disciplineSettings/zz-settings'].principalReports;
    assert.deepEqual(await now('disciplineSettings/zz-settings'), { principalReports: [{ studentIds: [gone, ...report.studentIds], students: [lost, ...report.students] }] }, name);
    for (const place of ['teamsSyncTargets/zz-target', 'teamsSyncLedger/zz-ledger', 'districts/zz-made-up/status/form', 'teamsSyncClasses/zz-class-shared', 'teamsSyncClasses/zz-class-shared/gradebook/zz-copy']) {
      assert.deepEqual(await now(place), theirs[place], `${name}: ${place}`);
    }
    assert.deepEqual(await now('grades/zz-stays-1'), before, name);
    // An id that is the other's number: only in that student's own places, or where nobody is named, and listed apart.
    const search = { db, traces: [planned], ids: [planned], ...(planned === number ? { numbersOfOthers: { [number]: ['zz-stays-1'] } } : {}) };
    const found = await findStudentTraces(search);
    assert.deepEqual(found.places, planned === number ? ['teamsNoticeJobs/zz-job'] : [], `${name}: the notice's free text is a hard trace`);
    if (planned === number) {
      assert.deepEqual(found.numberPlaces, ['districts/zz-made-up/status/form', 'gradeTransferSnapshots/zz-transfer', 'grades/zz-stays-1', 'disciplineSettings/zz-settings', 'teamsSyncClasses/zz-class-shared', 'teamsSyncClasses/zz-class-shared/gradebook/zz-copy', 'teamsSyncLedger/zz-ledger', 'teamsSyncTargets/zz-target'].sort());
      // Whose number it is not, and a field of ids: hard.
      await db.doc('teamsSyncTargets/zz-target').set({ target: { rows: [{ studentId: B, sis: number }] } });
      await db.doc('gradeTransferSnapshots/zz-transfer').set({ rows: [{ studentId: number, sis: '' }] });
      const hard = (await findStudentTraces(search)).places;
      assert.deepEqual(hard, ['gradeTransferSnapshots/zz-transfer', 'teamsNoticeJobs/zz-job', 'teamsSyncTargets/zz-target']);
    }
  }
  // Both planned, with one number: nobody who stays has it, so it goes, and the plan says what the run does.
  await seedStudents(['zz-old-9', 'zz-stays-1', B], { ...numbered('zz-old-9'), ...numbered('zz-stays-1') });
  for (const [place, data] of Object.entries(world(['zz-old-9', 'zz-stays-1']))) await db.doc(place).set(data);
  const { dry, real } = await planThenRun(['zz-old-9', 'zz-stays-1']);
  assert.deepEqual(dry.byCollection, real.byCollection);
  assert.deepEqual((await findStudentTraces({ db, traces: ['zz-old-9', 'zz-stays-1', number] })).places, []);
  // The same with the number written in two ways, and the TEAMS records in a third; then one student, whose stored number has zeros the records dropped.
  for (const [ids, more] of [
    [['zz-old-9', 'zz-stays-1'], { ...numbered('zz-old-9', { sisStudentId: `0${number}` }), ...numbered('zz-stays-1', { sisStudentId: spelled }) }],
    [['zz-old-9'], numbered('zz-old-9', { sisStudentId: spelled })],
  ]) {
    await seedStudents([...ids, B], more);
    const seeded = world(ids);
    const copy = seeded['teamsSyncClasses/zz-class-shared/gradebook/zz-copy'];
    // A copy may hold the number as a number.
    seeded['teamsSyncClasses/zz-class-shared/gradebook/zz-digits'] = { copy: copy.copy.replaceAll(`"sis":"${number}"`, `"sis":${number}`) };
    for (const [place, data] of Object.entries(seeded)) await db.doc(place).set(data);
    assert.ok((await findStudentTraces({ db, traces: [number], numbers: [number] })).places.length >= 9);
    const both = await planThenRun(ids);
    assert.deepEqual(both.dry.byCollection, both.real.byCollection);
    assert.deepEqual((await findStudentTraces({ db, traces: [...ids, number], numbers: [number] })).places, [], ids.join());
    assert.deepEqual((await db.doc('districts/zz-made-up/status/form').get()).data(), { testDistrictIds: ['551102'] });
    assert.deepEqual((await db.doc('teamsSyncLedger/zz-ledger').get()).data().entry.cells, { 551102: { value: 80 } });
  }
});

test('an audit entry about two accounts combined loses only the one that is deleted, the kept records deleted or not; a corrected district number goes from the log', async () => {
  const combined = {
    action: 'student_accounts_combined', actorEmail: 'zz.admin@example.test', target: 'zz-stays-1',
    details: { retireStudentId: 'zz-old-9', mergeId: 'zz-merge', sisStudentId: 'zz-old-9', previousSisStudentId: '880011', nameCarried: false, copiedAssignments: ['zz-lesson'] },
  };
  const corrected = {
    action: 'sis_student_id_set', actorEmail: 'zz.admin@example.test', target: 'zz-old-9',
    details: { previous: { sisStudentId: '770022', exportId: '770022' }, next: { sisStudentId: '990077319' }, classId: 'zz-class-shared' },
  };
  // The retired account's id is the other one's number, as ids often are, and the snapshot's text is cut in the middle of it.
  const snapshot = {
    format: 1, keepId: 'zz-stays-1', retireId: 'zz-old-9', districtId: 'zz-old-9', keepRootBefore: [{ path: ['grades', 'zz-lesson'], value: 70 }], keepDocsBefore: [{ id: 'zz-stays-1__zz-lesson', data: { studentId: 'zz-stays-1', at: { $type: 'timestamp', seconds: 1, nanoseconds: 0 } } }],
    keepFieldsBefore: { sisStudentId: { value: 'zz-old-9' }, firstName: { absent: true } }, retireFieldsBefore: { assignedTeacherEmail: { value: 'maria@example.test' }, classId: { value: 'zz-class-shared' }, status: { value: 'active' } },
  };
  const whole = JSON.stringify(snapshot);
  const cut = whole.indexOf('zz-old-9') + 4;
  const mergeRecord = {
    'studentAccountMerges/zz-merge': { keepStudentId: 'zz-stays-1', retireStudentId: 'zz-old-9', districtId: 'zz-old-9', previousKeepSisStudentId: 'zz-old-9', nameCarried: { fromStudentId: 'zz-old-9', firstName: 'maria', lastName: 'Up' }, mergedBy: 'maria@example.test', createdBy: 'maria@example.test', assignments: [{ assignmentId: 'zz-lesson', winner: 'retire' }], partCount: 2 },
    'studentAccountMerges/zz-merge/parts/0': { index: 0, text: whole.slice(0, cut) },
    'studentAccountMerges/zz-merge/parts/1': { index: 1, text: whole.slice(cut) },
  };
  const { snapshotFromParts } = await import('../../../functions/shared/studentAccountMerge.mjs');
  const snapshotNow = async () => {
    const parts = (await db.collection('studentAccountMerges/zz-merge/parts').get()).docs.map((part) => part.data()).sort((a, b) => a.index - b.index);
    const count = (await db.doc('studentAccountMerges/zz-merge').get()).data()?.partCount;
    if (count !== undefined) assert.equal(parts.length, count);
    if (parts.length) snapshotFromParts(parts.map((part) => part.text));
    return parts.length ? JSON.parse(parts.map((part) => part.text).join('')) : null;
  };
  const deletion = async (studentId, deleteKeptRecords) => {
    await seedStudents(['zz-old-9', 'zz-stays-1'], { 'zz-old-9': { mergedInto: 'zz-stays-1', sisStudentId: '' }, 'zz-stays-1': { sisStudentId: 'zz-old-9', firstName: 'maria', lastName: 'Up' } });
    await db.doc('adminAuditLog/zz-combined').set(combined);
    await db.doc('adminAuditLog/zz-corrected').set(corrected);
    for (const [place, data] of Object.entries(mergeRecord)) await db.doc(place).set(data);
    const { dry, real } = await planThenRun([studentId], deleteKeptRecords ? { deleteKeptRecords } : {});
    assert.deepEqual(dry.byCollection, real.byCollection);
    const read = async (place) => (await db.doc(place).get()).data();
    return { gone: `deleted-student:${real.results[0].receipt}`, both: await read('adminAuditLog/zz-combined'), one: await read('adminAuditLog/zz-corrected'), record: await read('studentAccountMerges/zz-merge'), snapshot: await snapshotNow() };
  };
  for (const kept of [false, true]) {
    // The retired account: the staying one keeps the entry, its own id and its own numbers.
    const retired = await deletion('zz-old-9', kept);
    assert.deepEqual(retired.both, { ...combined, details: { ...combined.details, retireStudentId: retired.gone } });
    assert.deepEqual(retired.one, {
      ...corrected, target: retired.gone,
      details: kept ? { redactedForDeletion: retired.gone.slice('deleted-student:'.length) }
        : { ...corrected.details, previous: { sisStudentId: retired.gone, exportId: retired.gone }, next: { sisStudentId: retired.gone } },
    });
    const was = mergeRecord['studentAccountMerges/zz-merge'];
    const { partCount, ...record } = retired.record;
    if (kept) {
      const { partCount: before, ...rest } = was;
      assert.deepEqual(record, { ...rest, retireStudentId: retired.gone, nameCarried: { ...was.nameCarried, fromStudentId: retired.gone } });
      assert.deepEqual(retired.snapshot, { ...snapshot, retireId: retired.gone });
      assert.ok(partCount >= 1 && before === 2);
    } else assert.deepEqual([retired.record, retired.snapshot], [was, snapshot], 'a kept record is kept as it is');
    // The kept account: the retired one's id stays.
    const stayed = await deletion('zz-stays-1', kept);
    assert.deepEqual(stayed.both, { ...combined, target: stayed.gone, details: { ...combined.details, sisStudentId: stayed.gone, previousSisStudentId: stayed.gone } });
    assert.deepEqual(stayed.one, corrected);
    if (kept) {
      const { partCount: now, ...left } = stayed.record;
      const { partCount: before, ...rest } = was;
      assert.deepEqual(left, { ...rest, keepStudentId: stayed.gone, districtId: stayed.gone, previousKeepSisStudentId: stayed.gone, nameCarried: { fromStudentId: 'zz-old-9', firstName: stayed.gone, lastName: stayed.gone } });
      assert.deepEqual(stayed.snapshot, { ...snapshot, keepId: stayed.gone, districtId: stayed.gone, keepRootBefore: [], keepDocsBefore: [], keepFieldsBefore: {} });
      assert.ok(now >= 1 && before === 2);
    } else assert.deepEqual([stayed.record, stayed.snapshot], [was, snapshot]);
  }
  // Both: nobody is left whose record it is.
  await seedStudents(['zz-old-9', 'zz-stays-1'], { 'zz-old-9': { mergedInto: 'zz-stays-1' } });
  for (const [place, data] of Object.entries(mergeRecord)) await db.doc(place).set(data);
  const { dry, real } = await planThenRun(['zz-old-9', 'zz-stays-1'], { deleteKeptRecords: true });
  assert.deepEqual(dry.byCollection, real.byCollection);
  assert.deepEqual([(await db.collectionGroup('parts').get()).size, (await db.collection('studentAccountMerges').get()).size], [0, 0]);
});

test('a merge record whose snapshot no longer fits its one part, the receipt being longer than the id, gets another; the text reads back whole', async () => {
  const { SNAPSHOT_PART_MAX_BYTES, snapshotFromParts } = await import('../../../functions/shared/studentAccountMerge.mjs');
  await seedStudents(['zz-7', 'zz-stays-1'], { 'zz-7': { mergedInto: 'zz-stays-1' } });
  const snapshot = { format: 1, keepId: 'zz-stays-1', retireId: 'zz-7', keepFieldsBefore: { note: { value: '' } }, retireFieldsBefore: { classId: { value: 'zz-class' } } };
  snapshot.keepFieldsBefore.note.value = 'x'.repeat(SNAPSHOT_PART_MAX_BYTES - JSON.stringify(snapshot).length);
  const text = JSON.stringify(snapshot);
  assert.equal(text.length, SNAPSHOT_PART_MAX_BYTES, 'it fills the part');
  await db.doc('studentAccountMerges/zz-full').set({ keepStudentId: 'zz-stays-1', retireStudentId: 'zz-7', partCount: 1 });
  await db.doc('studentAccountMerges/zz-full/parts/0').set({ index: 0, text, district: 'zz-district' });
  const { real } = await planThenRun(['zz-7'], { deleteKeptRecords: true });
  const gone = `deleted-student:${real.results[0].receipt}`;
  assert.deepEqual((await db.doc('studentAccountMerges/zz-full').get()).data(), { keepStudentId: 'zz-stays-1', retireStudentId: gone, partCount: 2 });
  const parts = (await db.collection('studentAccountMerges/zz-full/parts').get()).docs.map((part) => ({ id: part.id, ...part.data() }));
  assert.deepEqual(parts.map(({ id, index, district }) => [id, index, district]), [['0', 0, 'zz-district'], ['1', 1, 'zz-district']]);
  assert.ok(parts.every((part) => part.text.length > 0 && part.text.length <= SNAPSHOT_PART_MAX_BYTES));
  assert.deepEqual(snapshotFromParts(parts.map((part) => part.text)), { ...snapshot, retireId: gone });
});

test('two ids that differ only in capitals: the student who stays keeps the password, the alias and the sign-in they share', async () => {
  await seedStudents(['ZZ-PAIR-7739'], {});
  await db.doc('grades/zz-pair-7739').set({ studentId: 'zz-pair-7739', firstName: 'Other', lastName: 'One', sisStudentId: '551109' });
  const shared = { 'studentCredentials/ZZ-PAIR-7739': { hash: 'zz' }, 'studentAliases/ZZ-PAIR-7739': { key: 'ZZ-PAIR-7739', studentId: 'zz-pair-7739' }, 'authThrottle/student_ZZ-PAIR-7739': { failures: 1 } };
  for (const [place, data] of Object.entries(shared)) await db.doc(place).set(data);
  await db.doc('adminAuditLog/zz-seat').set({ action: 'student_name_set', target: 'ZZ-PAIR-7739', details: { note: 'ZZ-PAIR-7739, not zz-pair-7739', uid: 'student:ZZ-PAIR-7739' } });
  const { dry, real } = await planThenRun(['ZZ-PAIR-7739']);
  assert.deepEqual([dry.byCollection, dry.results[0].deletedAuthUsers], [real.byCollection, 0]);
  for (const [place, data] of Object.entries(shared)) assert.deepEqual((await db.doc(place).get()).data(), data, place);
  await auth.getUser('student:ZZ-PAIR-7739');
  assert.equal((await db.doc('grades/zz-pair-7739').get()).data().firstName, 'Other');
  assert.equal((await db.doc('grades/ZZ-PAIR-7739').get()).exists, false);
  const { note } = (await db.doc('adminAuditLog/zz-seat').get()).data().details;
  assert.equal(note, `deleted-student:${real.results[0].receipt}, not zz-pair-7739`);
});

test('an address on the rows of a planned student and of one who stays: the sign-in goes only when the directory says it is the planned student\'s', async () => {
  const email = 'zz.both@students.example.test';
  for (const [names, field, goes] of [[B, 'linkedEmail', false], [B, 'googleEmail', false], [null, 'linkedEmail', false], [A, 'linkedEmail', true]]) {
    await seedStudents([A, B], { [A]: { linkedEmail: email }, [B]: { [field]: field === 'googleEmail' ? email.toUpperCase() : email } });
    await auth.createUser({ uid: 'zz-google', email });
    if (names) await db.doc(`studentDirectory/${email}`).set({ studentId: names, uid: 'zz-google' });
    const { dry, real } = await planThenRun([A]);
    const said = `${names} ${field}`;
    assert.deepEqual([dry.byCollection, dry.results[0].deletedAuthUsers], [real.byCollection, goes ? 2 : 1], said);
    assert.equal(await auth.getUser('zz-google').then(() => false, () => true), goes, said);
    assert.equal((await db.doc(`studentDirectory/${email}`).get()).exists, names === B, said);
  }
});

test('a copy of TEAMS\'s page that holds a short id only as part of something else is not written', async () => {
  await seedStudents(['zz-90', B]);
  const place = 'teamsSyncClasses/zz-class-shared/gradebook/zz-copy';
  await db.doc('teamsSyncClasses/zz-class-shared').set({ classId: 'zz-class-shared' });
  await db.doc(place).set({ copy: JSON.stringify({ students: [{ sis: '551102', name: 'Of zz-9000' }] }) });
  const { dry, real } = await planThenRun(['zz-90']);
  assert.deepEqual(dry.byCollection, real.byCollection);
  assert.deepEqual(collectionsOf(real.byCollection, 'teamsSyncClasses/gradebook'), [0, 0]);
});

test('findStudentTraces matches a whole id: not one inside a longer number, a time, a decimal or a hash', async () => {
  await clearEmulators();
  const at = (id) => db.doc(`zzTraces/${id}`);
  const id = '51234';
  const finds = {
    [`path-${id}`]: {}, key: { byStudent: { [id]: 1 } }, 'in-a-list': { ids: ['9', id] }, text: { note: `Seen with ${id}, at noon.` }, joined: { target: `${id}__lesson` },
    'as-a-number': { sisStudentId: 51234 }, json: { copy: `{"students":[{"sis":"${id}"}]}` },
  };
  const passes = {
    longer: { a: '512345', b: '951234' }, time: { at: '2026-12-10T15:00:00.51234Z' }, hash: { sha: 'ab51234cd' }, decimal: { note: '0.51234 and 51234.5' }, 'a-score': { totalMs: 51234, points: [51234] },
    moment: { at: new admin.firestore.Timestamp(1765451234, 51234000) },
  };
  for (const [name, data] of Object.entries({ ...finds, ...passes })) await at(name).set(data);
  const found = await findStudentTraces({ db, traces: [id] });
  assert.deepEqual(found.places, Object.keys(finds).map((name) => `zzTraces/${name}`).sort());
  // Names are counted apart, whole and in any case.
  await at('named').set({ rows: [{ alias: 'quillon VANTRESS' }] });
  await at('not-named').set({ rows: [{ alias: 'Quillon Vantressa' }] });
  const byName = await findStudentTraces({ db, traces: [id], names: ['Quillon Vantress'] });
  assert.deepEqual([byName.places, byName.namePlaces, byName.byName], [found.places, ['zzTraces/named'], { zzTraces: 1 }]);
});
