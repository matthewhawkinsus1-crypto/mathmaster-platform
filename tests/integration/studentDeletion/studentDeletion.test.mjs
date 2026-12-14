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
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
 * (`keptRecords`, by collection); the district's request deletes them too (and takes
 * the student out of the audit entries); the district purge takes them at contract end.
 */
export const KEPT = Object.freeze({
  parentContactLogs: 'name',
  familyMessages: 'name',
  adminAuditLog: 'name',
  studentAccountMerges: 'name',
  disciplineIncidents: 'record',
  'studentAccountMerges/parts': 'record',
});
/** What `keptRecords` counts: the top-level collections of KEPT (a merge's parts go with it). */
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
const { ROOT_ADMIN_EMAIL } = require(path.join(repo, 'functions/shared/rolePolicyIdentity.cjs'));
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
  const { result, left } = await deleteAndRead({});
  assertLeft(left, { ...KEPT, ...LEFTOVERS });
  assert.deepEqual(Object.keys(result.keptRecords).sort(), KEPT_COUNTED, 'the result says what was kept, by collection');
  Object.values(result.keptRecords).forEach((count) => assert.ok(count >= 1));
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
  const { left } = await deleteAndRead({}, { firstAttemptFails: FIRST_ATTEMPT_FAILURES.atTheIdentityRecords });
  assertLeft(left, { ...KEPT, ...LEFTOVERS });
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
  assert.deepEqual(Object.keys(dry.wouldRewrite).filter((name) => name !== 'adminAuditLog' && name !== 'grades').sort(), Object.keys(touched.wouldRewrite).sort(), 'rewritten in place, by collection, as the dry run said');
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
    const result = await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}` }));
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
      const audit = await db.collection('adminAuditLog').where('target', '==', `deleted-student:${receipt}`).get();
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
  const audit = (await db.collection('adminAuditLog').where('target', '==', `deleted-student:${results[0].receipt}`).get()).docs[0].data();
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
  const keptPlaces = Object.keys(seeded).filter((place) => Object.keys(KEPT).includes(place.split('/')[0]));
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

test('the deletion forgets the student in the pilots\' rolling records AFTER it writes its mark, alone and in a batch (pilot report design, section 16)', async () => {
  const store = require(path.join(repo, 'functions/lib/pilotSnapshotStore.js'));
  const original = store.forgetStudent;
  const runs = [
    ['permanentlyDeleteStudent', () => fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}` }))],
    ['the batch', () => require(path.join(repo, 'functions/lib/studentDeletionBatch.js')).permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: [STUDENT] })],
  ];
  for (const [name, run] of runs) {
    await seedWorld();
    const members = 'districts/tx-desoto/pilots/zzp-pilot-1/members/current';
    assert.ok(JSON.stringify((await db.doc(members).get()).data()).includes(STUDENT), `${name}: the pilot's rolling record holds the student before`);
    // Each time the deletion forgets the student, what its roster row says then.
    const seen = [];
    store.forgetStudent = async (args) => {
      const row = await db.doc(`grades/${args.studentId}`).get();
      seen.push({ district: args.district, marked: Boolean(row.data()?.permanentDeletionStartedAt) });
      return original(args);
    };
    try {
      await run();
    } finally {
      store.forgetStudent = original;
    }
    assert.ok(seen.some((entry) => entry.district === 'tx-desoto'), `${name}: forgetStudent ran for the student's district`);
    assert.ok(seen.every((entry) => entry.marked), `${name}: forgetStudent ran only after the mark was written`);
    assert.ok(!JSON.stringify((await db.doc(members).get()).data() || {}).includes(STUDENT), `${name}: the id is gone from the rolling record`);
  }
});

test('the deletion forgets the student in EVERY district\'s pilots, whatever the roster row or the request says, alone and in a batch (audit Z4)', async () => {
  // With requestDistrictFromAccount off (as shipped) the request's district is always the default one; a roster row
  // may be unstamped, or name another district. The student's id may be in any district's pilot: every one forgets it.
  const runs = [
    ['permanentlyDeleteStudent', () => fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}` }))],
    ['the batch', () => require(path.join(repo, 'functions/lib/studentDeletionBatch.js')).permanentlyDeleteStudents({ db, auth, actor: BATCH_ACTOR, studentIds: [STUDENT] })],
  ];
  const seeded = 'districts/tx-desoto/pilots/zzp-pilot-1/members/current';
  // An unstamped row, and a row stamped with a district that has no pilot of the student's.
  const rows = [['unstamped', null], ['stamped with a third district', 'zz-third-district']];
  for (const [name, run] of runs) {
    for (const [label, rowDistrict] of rows) {
      await seedWorld();
      const members = (await db.doc(seeded).get()).data();
      const elsewhere = ['zz-elsewhere-a/pilots/zzp-pilot-9', 'zz-elsewhere-b/pilots/zzp-pilot-1'].map((place) => `districts/${place}/members/current`);
      for (const place of elsewhere) await db.doc(place).set(members);
      if (rowDistrict) await db.doc(`grades/${STUDENT}`).update({ district: rowDistrict });
      else assert.equal((await db.doc(`grades/${STUDENT}`).get()).data().district, undefined, 'the seeded row is unstamped');
      await run();
      for (const place of [seeded, ...elsewhere]) {
        assert.ok(!JSON.stringify((await db.doc(place).get()).data() || {}).includes(STUDENT), `${name}, a row ${label}: the id is gone from ${place}`);
      }
    }
  }
});

test('the deletion stops if forgetting the student in a pilot fails, and running it again finishes (audit D6)', async () => {
  const store = require(path.join(repo, 'functions/lib/pilotSnapshotStore.js'));
  const original = store.forgetStudent;
  const members = 'districts/tx-desoto/pilots/zzp-pilot-1/members/current';
  await seedWorld();
  const failure = new Error('made-up failure while forgetting a pilot member');
  store.forgetStudent = async () => { throw failure; };
  try {
    await assert.rejects(fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}` })), (error) => error === failure || String(error?.message).includes(failure.message));
  } finally {
    store.forgetStudent = original;
  }
  assert.ok((await db.doc(`grades/${STUDENT}`).get()).exists, 'the deletion stopped: the roster row is still there for a second run');
  assert.ok(JSON.stringify((await db.doc(members).get()).data()).includes(STUDENT), 'the pilot still holds the id');
  await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}` }));
  assert.ok(!(await db.doc(`grades/${STUDENT}`).get()).exists, 'the second run finished the deletion');
  assert.ok(!JSON.stringify((await db.doc(members).get()).data() || {}).includes(STUDENT), 'and forgot the student in the pilot');
});
