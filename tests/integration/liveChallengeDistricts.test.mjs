// LIVE CHALLENGE IN TWO DISTRICTS, through the real callables against a real Firestore.
// Run through `npm run test:challenge-finish` (the integration files share one emulator, so this suite
// touches only its own ids: every class, student and room here carries LCD in its name).
//
// District A is today's district; district B is made up, as the district-jobs suite makes it
// (standInDistrictProfilesForTest). Both run with requestDistrictFromAccount and stampNewWrites on, so a
// request is its caller's district's and every write carries it. Each person's sign-in names their
// district. The platform's one administrator is signed in as district B's (decision 40: the administrator
// sees only the district on its own sign-in).
//
// What is held (the Live Challenge series):
//   LC3  launching a game and controlling a room check the district, not only the email: the administrator
//        signed in for B can neither launch a game for A's class, nor control A's room, nor open A's
//        teacher's dry run, nor be heard as its host, and A's records are unchanged. In its own district the
//        administrator still can.
//   LC4  the roster a game invites is the request's district's: a roster row of another district that names
//        the host's email is left out (no invite, no player, its records unchanged).
//   LC5  an invitation of another district is never written over: a launch whose roster holds a student with
//        one is refused before anything is written.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD, standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');

const A = CURRENT_DISTRICT_ID;
const B = 'lcd-district-b';
standInDistrictProfilesForTest({ [B]: { ...DISTRICT_PROFILE_DATA[A], name: 'Made-up District B', shortName: 'Made-up B' } });
standInDistrictTenancyForTest({ requestDistrictFromAccount: true, stampNewWrites: true });

const functionsIndex = require(path.join(repo, 'functions/index.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const mathPath = require(path.join(repo, 'functions/lib/mathPath.js'));
const { ROOT_ADMIN_EMAIL } = require(path.join(repo, 'functions/lib/auth.js'));
const challenge = await import(path.join(repo, 'functions/shared/liveChallenge.mjs'));
const db = admin.firestore();

const SUITE_STANDARD = 'LCDSUITE1';
const SUITE_SUFFIX = '--lcd-suite';
const PEOPLE = {
  [A]: { teacher: 'lcd-teacher-a@example.com', classId: 'lcd-class-a', students: ['lcd-a1', 'lcd-a2'] },
  [B]: { teacher: 'lcd-teacher-b@example.com', classId: 'lcd-class-b', students: ['lcd-b1', 'lcd-b2'] },
};

const signedIn = (token, data) => ({ auth: { uid: `${token.email || token.studentId}-uid`, token }, data, rawRequest: { headers: {} } });
const teacherOf = (district, data) => signedIn({ role: 'teacher', email: PEOPLE[district].teacher, email_verified: true, [DISTRICT_FIELD]: district }, data);
const administratorOf = (district, data) => signedIn({ role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true, [DISTRICT_FIELD]: district }, data);
const call = (name, request) => functionsIndex[name].run(request);
const failureOf = (promise) => promise.then(() => null, (error) => error);

/* ---------- each district's class and roster; a bank of choice questions only this suite draws ---------- */

const bank = [];
for (const file of readdirSync(path.join(repo, 'functions/seeds/pathQuestionBank')).filter((name) => name.endsWith('.json'))) {
  const parsed = JSON.parse(readFileSync(path.join(repo, 'functions/seeds/pathQuestionBank', file), 'utf8'));
  for (const item of (Array.isArray(parsed) ? parsed : (parsed.documents || []))) {
    if (String(item.courseId || 'algebra1') !== 'algebra1') continue;
    const instantiated = await mathPath.instantiateQuestion(item, `lcd-probe|${item.id}`);
    if (!instantiated?.question || !challenge.liveChallengeEligible(instantiated.question)) continue;
    if (!mathPath.isChoiceOnlyPathQuestion(instantiated.question)) continue;
    if (!Array.isArray(item.alignmentKeys) || !item.alignmentKeys.length) continue;
    if ((await mathPath.buildIssuePlan(instantiated.question)).issuable) bank.push(item);
    if (bank.length >= 4) break;
  }
  if (bank.length >= 4) break;
}
assert.ok(bank.length >= 3, 'the seed bank must hold at least three gradable choice questions');
await Promise.all(bank.map((item) => {
  const id = `${item.id}${SUITE_SUFFIX}`;
  return db.collection('pathQuestionBank').doc(id).set({ ...item, id, courseId: 'algebra1', active: true, alignmentKeys: [...item.alignmentKeys, `texas:${SUITE_STANDARD}`] });
}));
for (const [district, { teacher, classId, students }] of Object.entries(PEOPLE)) {
  // eslint-disable-next-line no-await-in-loop
  await db.doc(`teacherDirectory/${teacher}`).set({ email: teacher, active: true, [DISTRICT_FIELD]: district });
  // eslint-disable-next-line no-await-in-loop
  await db.doc(`classes/${classId}`).set({ teacherOfRecord: teacher, status: 'active', course: 'algebra1', period: '2', name: `Made-up Period 2 (${district})`, [DISTRICT_FIELD]: district });
  for (const [index, studentId] of students.entries()) {
    // eslint-disable-next-line no-await-in-loop
    await db.doc(`grades/${studentId}`).set({ assignedTeacherEmail: teacher, classId, classPeriod: '2', firstName: `Made${index + 1}`, lastName: `Up ${district}`, [DISTRICT_FIELD]: district });
  }
}

// A roster row of district A that names district B's teacher and class (a row moved by hand, or a mistake in
// an import): it is A's student, and no game of B may invite it.
const STRAY = 'lcd-a-stray';
await db.doc(`grades/${STRAY}`).set({ assignedTeacherEmail: PEOPLE[B].teacher, classId: PEOPLE[B].classId, classPeriod: '2', firstName: 'Stray', lastName: `Up ${A}`, [DISTRICT_FIELD]: A });

const settings = { courseId: 'algebra1', standardCode: SUITE_STANDARD, questionStyle: 'noTools', roundCount: 3, roundSeconds: 120, secondChanceMode: 'off' };
const launch = async (request) => (await call('createLiveChallenge', request)).roomId;

/** Every document under these paths (and their subcollections), as text: what "unchanged" is compared on. */
const snapshotOf = async (paths) => {
  const found = {};
  const walk = async (ref) => {
    const snapshot = await ref.get();
    if (snapshot.exists) found[ref.path] = JSON.stringify(snapshot.data());
    for (const sub of await ref.listCollections()) {
      // eslint-disable-next-line no-await-in-loop
      for (const child of await sub.listDocuments()) await walk(child);
    }
  };
  for (const docPath of paths) {
    // eslint-disable-next-line no-await-in-loop
    await walk(db.doc(docPath));
  }
  return found;
};

/* ---------- LC3: launch and room control check the district ---------- */

const roomA = await launch(teacherOf(A, { classId: PEOPLE[A].classId, ...settings }));
const recordsOfA = () => snapshotOf([
  `classes/${PEOPLE[A].classId}`, `liveChallengeRooms/${roomA}`, `liveChallengePrivate/${roomA}`,
  ...PEOPLE[A].students.flatMap((studentId) => [`grades/${studentId}`, `liveChallengeInvites/${studentId}`]),
]);

test('LC3: A\'s teacher launches a game for A\'s class, and it carries district A', async () => {
  const room = (await db.doc(`liveChallengeRooms/${roomA}`).get()).data();
  assert.equal(room[DISTRICT_FIELD], A);
  assert.equal(room.teacherEmail, PEOPLE[A].teacher);
});

test('LC3: the administrator signed in for district B cannot launch a game for district A\'s class', async () => {
  const before = await recordsOfA();
  const refused = await failureOf(launch(administratorOf(B, { classId: PEOPLE[A].classId, ...settings })));
  assert.equal(refused?.code, 'permission-denied', `refused, not ${refused?.code || 'accepted'}`);
  assert.deepEqual(await recordsOfA(), before, 'district A\'s class, room, roster and invites are unchanged');
});

test('LC3: the administrator signed in for district B cannot control district A\'s room', async () => {
  const before = await recordsOfA();
  for (const name of ['getLiveChallengeHostRoster', 'updateLiveChallengePacing', 'cancelLiveChallenge']) {
    // eslint-disable-next-line no-await-in-loop
    const refused = await failureOf(call(name, administratorOf(B, { roomId: roomA, roundClosingThreshold: 80 })));
    assert.equal(refused?.code, 'permission-denied', `${name}: refused, not ${refused?.code || 'accepted'}`);
  }
  assert.deepEqual(await recordsOfA(), before, 'district A\'s room is unchanged');
  assert.equal((await db.doc(`liveChallengeRooms/${roomA}`).get()).data().status, 'lobby', 'A\'s game is still open');
});

test('LC3: the administrator signed in for district B is not heard as the host of district A\'s room', async () => {
  // A host last heard an hour ago: a calibration from the host now would record it.
  await db.doc(`liveChallengePrivate/${roomA}`).update({ hostHeardAt: new Date(Date.now() - 3_600_000) });
  const before = await recordsOfA();
  await call('calibrateLiveChallengeClock', administratorOf(B, { roomId: roomA }));
  assert.deepEqual(await recordsOfA(), before, 'A\'s room\'s private state is unchanged');
  await call('calibrateLiveChallengeClock', teacherOf(A, { roomId: roomA }));
  assert.notDeepEqual(await recordsOfA(), before, 'the control: A\'s own teacher is heard');
});

test('LC3: the administrator signed in for district B cannot open district A\'s teacher\'s dry run', async () => {
  const { dryRunId } = await call('createChallengeDryRun', teacherOf(A, settings));
  assert.ok(dryRunId, 'A\'s teacher made a dry run');
  const refused = await failureOf(call('discardChallengeDryRun', administratorOf(B, { dryRunId })));
  assert.equal(refused?.code, 'permission-denied', `refused, not ${refused?.code || 'accepted'}`);
  assert.equal((await db.doc(`liveChallengeDryRuns/${dryRunId}`).get()).exists, true, 'A\'s dry run is still there');
  await call('discardChallengeDryRun', teacherOf(A, { dryRunId }));
});

test('LC3: in its own district the administrator still controls another teacher\'s room', async () => {
  const roomB = await launch(teacherOf(B, { classId: PEOPLE[B].classId, ...settings }));
  assert.equal((await db.doc(`liveChallengeRooms/${roomB}`).get()).data()[DISTRICT_FIELD], B);
  const roster = await call('getLiveChallengeHostRoster', administratorOf(B, { roomId: roomB }));
  assert.ok(roster, 'the administrator reads the roster of a room of its own district');
  await call('cancelLiveChallenge', administratorOf(B, { roomId: roomB }));
  assert.equal((await db.doc(`liveChallengeRooms/${roomB}`).get()).data().status, 'cancelled');
  // And signed in for A, A's room (the last use of it here).
  await call('cancelLiveChallenge', administratorOf(A, { roomId: roomA }));
  assert.equal((await db.doc(`liveChallengeRooms/${roomA}`).get()).data().status, 'cancelled');
});

/* ---------- LC4: the roster a game invites is the request's district's ---------- */

test('LC4: a game of district B leaves out a roster row of district A that names B\'s teacher', async () => {
  const strayBefore = await snapshotOf([`grades/${STRAY}`, `liveChallengeInvites/${STRAY}`]);
  const roomB = await launch(teacherOf(B, { classId: PEOPLE[B].classId, ...settings }));
  const players = (await db.collection(`liveChallengePrivate/${roomB}/players`).get()).docs.map((entry) => entry.id).sort();
  assert.deepEqual(players, [...PEOPLE[B].students].sort(), 'only district B\'s students are players');
  for (const studentId of PEOPLE[B].students) {
    // eslint-disable-next-line no-await-in-loop
    assert.equal((await db.doc(`liveChallengeInvites/${studentId}`).get()).data()?.roomId, roomB, `${studentId} is invited`);
  }
  assert.deepEqual(await snapshotOf([`grades/${STRAY}`, `liveChallengeInvites/${STRAY}`]), strayBefore, 'district A\'s student is not invited, and their records are unchanged');
  const roster = await call('getLiveChallengeHostRoster', teacherOf(B, { roomId: roomB }));
  assert.equal(roster.players.length, PEOPLE[B].students.length, 'the host sees district B\'s students only');
  await call('cancelLiveChallenge', teacherOf(B, { roomId: roomB }));
});

/* ---------- LC5: an invitation of another district is never written over ---------- */

test('LC5: a launch is refused, before anything is written, when a student\'s invitation is another district\'s', async () => {
  const [held] = PEOPLE[B].students;
  // An invitation stamped district A under a district B student's id: never written over by B's game.
  await db.doc(`liveChallengeInvites/${held}`).set({ roomId: 'lcd-room-of-a', teacherEmail: PEOPLE[A].teacher, status: 'invited', [DISTRICT_FIELD]: A });
  const before = await snapshotOf([`liveChallengeInvites/${held}`, `liveChallengeInvites/${PEOPLE[B].students[1]}`]);
  const roomsBefore = (await db.collection('liveChallengeRooms').where('teacherEmail', '==', PEOPLE[B].teacher).get()).size;
  const refused = await failureOf(launch(teacherOf(B, { classId: PEOPLE[B].classId, ...settings })));
  assert.equal(refused?.code, 'permission-denied', `refused, not ${refused?.code || 'accepted'}`);
  assert.deepEqual(await snapshotOf([`liveChallengeInvites/${held}`, `liveChallengeInvites/${PEOPLE[B].students[1]}`]), before, 'no invitation is written');
  assert.equal((await db.collection('liveChallengeRooms').where('teacherEmail', '==', PEOPLE[B].teacher).get()).size, roomsBefore, 'no room is made');
  // The stale invitation gone, B's game launches again.
  await db.doc(`liveChallengeInvites/${held}`).delete();
  const roomB = await launch(teacherOf(B, { classId: PEOPLE[B].classId, ...settings }));
  assert.equal((await db.doc(`liveChallengeInvites/${held}`).get()).data()[DISTRICT_FIELD], B);
  await call('cancelLiveChallenge', teacherOf(B, { roomId: roomB }));
});
