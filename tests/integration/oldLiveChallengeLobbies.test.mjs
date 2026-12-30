// THE LIST OF OLD LIVE CHALLENGE RECORDS LEFT OPEN, IN THE EMULATOR
// (scripts/list-old-live-challenge-lobbies.mjs). Run through
// `npm run test:challenge-finish`.
//
// The real command, as the owner types it, on made-up games of every state:
// some made, joined, started, closed, finished and cancelled by the real
// callables, the others in the forms older versions of the app left. It finds
// exactly the old ones, prints nothing private, and every record in the
// database is the same before and after, BYTE FOR BYTE.
//
// This suite's data is in its own demo- project of the shared emulator, so no
// other suite writes there while the bytes are compared. EMULATOR ONLY.
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { REASON, findOldLobbies } from '../../scripts/lib/oldLiveChallengeLobbies.mjs';
import { buildChallengeRewardPolicy } from '../../src/platform/rewards/challengeRewardPolicy.js';
import { standInClaimNotRequired } from '../platform/helpers/claimNotRequired.mjs';
import { standInDistrictsFromTheList } from '../platform/helpers/districtsFromTheList.mjs';

// As in liveChallengeServerSweep.test.mjs: these cases measure their own subject, not the claim or the district list.
standInClaimNotRequired();
standInDistrictsFromTheList();

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const EMULATOR = process.env.FIRESTORE_EMULATOR_HOST;
assert.ok(EMULATOR, 'Run through npm run test:challenge-finish.');
assert.match(EMULATOR, /^(127\.0\.0\.1|localhost|\[::1\]):\d+$/, 'the emulator is on this machine');
const PROJECT = 'demo-old-lobbies';
process.env.GCLOUD_PROJECT = PROJECT;
process.env.GOOGLE_CLOUD_PROJECT = PROJECT;
process.env.FIREBASE_CONFIG = JSON.stringify({ projectId: PROJECT });

const require = createRequire(import.meta.url);
const functionsIndex = require(path.join(repo, 'functions/index.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const db = admin.firestore();
const { Timestamp } = admin.firestore;
assert.equal(admin.app().options.projectId ?? process.env.GCLOUD_PROJECT, PROJECT);

const HOUR = 3_600_000;
const NOW = Date.now();
const ago = (hours) => Timestamp.fromMillis(NOW - hours * HOUR);
const room = (id) => db.collection('liveChallengeRooms').doc(id);
const half = (id) => db.collection('liveChallengePrivate').doc(id);

/* ---------- games made by the real callables ---------- */

const STANDARD = 'OLDLOBBY1';
const teacherRequest = (email, data) => ({
  auth: { uid: `${email}-uid`, token: { role: 'teacher', email, email_verified: true } }, data, rawRequest: { headers: {} },
});
const studentRequest = (studentId, data) => ({
  auth: { uid: `${studentId}-uid`, token: { role: 'student', studentId, email: `${studentId}@example.com`, email_verified: true } }, data, rawRequest: { headers: {} },
});
const call = (name, request) => functionsIndex[name].run(request);

const seedBank = async () => {
  const file = 'functions/seeds/pathQuestionBank';
  const mathPath = require(path.join(repo, 'functions/lib/mathPath.js'));
  const challenge = await import('../../functions/shared/liveChallenge.mjs');
  let kept = 0;
  for (const name of readdirSync(path.join(repo, file)).filter((entry) => entry.endsWith('.json'))) {
    const parsed = JSON.parse(readFileSync(path.join(repo, file, name), 'utf8'));
    for (const item of (Array.isArray(parsed) ? parsed : (parsed.documents || []))) {
      if (kept >= 4) return;
      if (String(item.courseId || 'algebra1') !== 'algebra1' || !item.alignmentKeys?.length) continue;
      /* eslint-disable no-await-in-loop */
      const made = await mathPath.instantiateQuestion(item, `old-lobby|${item.id}`);
      if (!made?.question || !challenge.liveChallengeEligible(made.question) || !mathPath.isChoiceOnlyPathQuestion(made.question)) continue;
      if (!(await mathPath.buildIssuePlan(made.question)).issuable) continue;
      await db.collection('pathQuestionBank').doc(item.id).set({ ...item, courseId: 'algebra1', active: true, alignmentKeys: [...item.alignmentKeys, `texas:${STANDARD}`] });
      /* eslint-enable no-await-in-loop */
      kept += 1;
    }
  }
};

/** A real game of a class of three, `joined` of them in. */
const realGame = async (tag, joined) => {
  const teacher = `secret-${tag}-teacher@example.com`;
  const classId = `secret-${tag}-class`;
  await db.collection('classes').doc(classId).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, teacherOfRecord: teacher, status: 'active', course: 'algebra1', period: '3', name: 'SECRET class' });
  const students = [1, 2, 3].map((n) => `secret-${tag}-s${n}`);
  await Promise.all(students.map((id, n) => db.collection('grades').doc(id).set({
    assignedTeacherEmail: teacher, classId, classPeriod: '3', firstName: `SECRETFIRST${n}`, lastName: 'SECRETLAST',
  })));
  const as = (data) => teacherRequest(teacher, data);
  const { roomId } = await call('createLiveChallenge', as({
    classId, courseId: 'algebra1', standardCode: STANDARD, questionStyle: 'noTools', roundCount: 3, roundSeconds: 30,
    scoringStrategyId: 'grandPrix', rewardPolicy: buildChallengeRewardPolicy({ passPlaces: 1, championBadge: true }),
  }));
  for (const studentId of students.slice(0, joined)) {
    // eslint-disable-next-line no-await-in-loop
    await call('joinLiveChallenge', studentRequest(studentId, { roomId }));
  }
  return { roomId, as };
};
/** The same game, as it stands so many hours after everyone left it. */
const leaveFor = async (roomId, hours) => {
  const stored = (await room(roomId).get()).data();
  const moved = Object.fromEntries(['createdAt', 'updatedAt', 'startsAt', 'roundStartedAt', 'roundClosedAt', 'endsAt', 'roundEndsAt', 'finishedAt']
    .filter((field) => stored[field]).map((field) => [field, ago(hours)]));
  await room(roomId).update(moved);
  for (const half_ of [room(roomId), half(roomId)]) {
    // eslint-disable-next-line no-await-in-loop
    await Promise.all((await half_.collection('players').get()).docs.map((doc) => doc.ref.update({ updatedAt: ago(hours) })));
  }
};

/* ---------- games in the forms older versions left ---------- */

const PRIVATE_THINGS = { title: 'SECRET title', teacherEmail: 'secret-teacher@example.com', className: 'SECRET class', classId: 'SECRET-class', standardCode: 'SECRET-standard' };
const stored = async (id, fields, { privateFields = {}, joined = 0, invited = 0 } = {}) => {
  await room(id).set({ schemaVersion: 2, ...PRIVATE_THINGS, roundCount: 5, ...fields });
  if (privateFields) await half(id).set({ roomId: id, teacherEmail: PRIVATE_THINGS.teacherEmail, questionIds: ['SECRET-question'], ...privateFields });
  await Promise.all(Array.from({ length: joined }, (_, n) => room(id).collection('players').doc(`SECRET-key-${n}`).set({ alias: `SECRET alias ${n}`, joined: true, score: 77123, updatedAt: ago(24 * 100) })));
  await Promise.all(Array.from({ length: invited }, (_, n) => half(id).collection('players').doc(`SECRET-student-${n}`).set({ alias: `SECRET alias ${n}`, joined: n < joined, score: 77123, updatedAt: ago(24 * 100) })));
};
const lobby = (hours, extra = {}) => ({ status: 'lobby', currentRound: -1, createdAt: ago(hours), updatedAt: ago(hours), ...extra });
const running = (hours, extra = {}) => ({ status: 'running', currentRound: 1, createdAt: ago(hours + 1), updatedAt: ago(hours), roundStartedAt: ago(hours), ...extra });

const LISTED = {}; // id -> [state, players, why]: exactly what must be found
const real = {};
let sweepOutcomes;

before(async () => {
  await seedBank();
  // Real games, one of each state, each left alone for days.
  real.lobby = await realGame('lobby', 2);
  real.running = await realGame('running', 3);
  real.results = await realGame('results', 1);
  real.finished = await realGame('finished', 1);
  real.cancelled = await realGame('cancelled', 1);
  real.swept = await realGame('swept', 1);
  real.today = await realGame('today', 1);
  // A lobby and a game each left for days, in which only a student has done anything since: joined, and answered.
  real.joinedNow = await realGame('joined-now', 0);
  real.answeredNow = await realGame('answered-now', 1);
  for (const key of ['running', 'results', 'finished', 'answeredNow']) {
    const { roomId, as } = real[key];
    // eslint-disable-next-line no-await-in-loop
    await call('startLiveChallenge', as({ roomId }));
  }
  await call('closeLiveChallengeRound', real.results.as({ roomId: real.results.roomId, force: true }));
  await call('finishLiveChallenge', real.finished.as({ roomId: real.finished.roomId }));
  await call('cancelLiveChallenge', real.cancelled.as({ roomId: real.cancelled.roomId }));
  await Promise.all(['lobby', 'running', 'results', 'finished', 'cancelled', 'swept', 'joinedNow', 'answeredNow'].map((key) => leaveFor(real[key].roomId, 24 * 60)));
  await call('joinLiveChallenge', studentRequest('secret-joined-now-s1', { roomId: real.joinedNow.roomId }));
  // An answer, by the two writes one makes: the student's own record, and not yet the class's row.
  await half(real.answeredNow.roomId).collection('players').doc('secret-answered-now-s1').update({ answeredRound: 0, updatedAt: ago(1) });
  // As in a game made before the server ended games: never on its list, no teacher's screen heard.
  const { FieldValue } = admin.firestore;
  await Promise.all(['lobby', 'running', 'results', 'joinedNow', 'answeredNow'].map((key) => half(real[key].roomId).update({ serverSweepDueAt: FieldValue.delete() })));
  // The one the server DOES look after: on its list, its teacher's screen heard, both long ago.
  await half(real.swept.roomId).update({ serverSweepDueAt: ago(24 * 59), hostHeardAt: ago(24 * 60) });
  // The server's own pass, for real: it ends that one and never looks at the others.
  await functionsIndex.closeOverdueLiveChallengeRounds.run({ scheduleTime: new Date().toISOString() });
  sweepOutcomes = Object.fromEntries(await Promise.all(Object.entries(real).map(async ([key, { roomId }]) => [key, (await room(roomId).get()).data().status])));

  LISTED[real.lobby.roomId] = ['lobby, never started', '2 joined, 3 invited', REASON.NEVER_HEARD];
  LISTED[real.running.roomId] = ['started, never finished: round 1 of 3', '3 joined, 3 invited', REASON.NEVER_HEARD];
  LISTED[real.results.roomId] = ['started, never finished: round 1 of 3, its results showing', '1 joined, 3 invited', REASON.NEVER_HEARD];

  const old = async (id, fields, options, expected) => {
    await stored(id, fields, options);
    LISTED[id] = expected;
  };
  await old('OldLobbyNobodyJoined', lobby(24 * 120), { invited: 4 }, ['lobby, never started', '0 joined, 4 invited', REASON.NEVER_HEARD]);
  await old('OldRunningNoRoundState', running(24 * 130), { joined: 2, invited: 2 }, ['started, never finished: round 2 of 5', '2 joined, 2 invited', REASON.NEVER_HEARD]);
  await old('OldWarmUp', lobby(24 * 20, { assignmentId: 'SECRET-assignment' }), { privateFields: { hostHeardAt: ago(24 * 20) } }, ['lobby, never started', '0 joined, 0 invited', REASON.WARM_UP]);
  await old('OldPaused', running(24 * 9, { roundState: 'open', pausedAt: ago(24 * 9) }), { privateFields: { hostHeardAt: ago(24 * 9) } }, ['started, never finished: round 2 of 5, paused', '0 joined, 0 invited', REASON.PAUSED]);
  // Both still on the server's list, which only ever takes them off it.
  await old('OldWarmUpStillListed', lobby(24 * 21, { assignmentId: 'SECRET-assignment' }), { privateFields: { hostHeardAt: ago(24 * 21), serverSweepDueAt: ago(24 * 20) } }, ['lobby, never started', '0 joined, 0 invited', REASON.WARM_UP]);
  await old('OldPausedStillListed', running(24 * 8, { roundState: 'open', pausedAt: ago(24 * 8) }), { privateFields: { hostHeardAt: ago(24 * 8), serverSweepDueAt: ago(24 * 7) } }, ['started, never finished: round 2 of 5, paused', '0 joined, 0 invited', REASON.PAUSED]);
  await old('OldPrivateHalfGone', lobby(24 * 90), { privateFields: null }, ['lobby, never started', '0 joined, 0 invited', REASON.NO_PRIVATE_HALF]);
  await old('OldOnTheServersList', lobby(24 * 3), { privateFields: { serverSweepDueAt: ago(24 * 2), hostHeardAt: ago(24 * 3) } }, ['lobby, never started', '0 joined, 0 invited', REASON.ON_THE_LIST]);
  await old('OldOffTheList', lobby(24 * 4), { privateFields: { hostHeardAt: ago(24 * 4) } }, ['lobby, never started', '0 joined, 0 invited', REASON.OFF_THE_LIST]);
  await old('OldUnknownState', { ...lobby(24 * 5), status: 'SECRET-odd-status' }, {}, ['a state the app does not know', '0 joined, 0 invited', REASON.NEVER_HEARD]);
  await old('OldNoStatus', { currentRound: -1, createdAt: ago(24 * 6) }, {}, ['a state the app does not know', '0 joined, 0 invited', REASON.NEVER_HEARD]);
  await old('OldMadeTimeUnreadable', { ...lobby(24 * 10), createdAt: 'not a time' }, {}, ['lobby, never started', '0 joined, 0 invited', REASON.NEVER_HEARD]);
  await old('OldBy13Hours', lobby(13), {}, ['lobby, never started', '0 joined, 0 invited', REASON.NEVER_HEARD]);

  // Not old: in use within 12 hours, whichever of its times says so; or ended.
  await stored('RecentBy11Hours', lobby(11));
  await stored('RecentMadeLastWeekStartedToday', running(24 * 7, { roundStartedAt: ago(1) }));
  await stored('RecentTeacherStillThere', lobby(24 * 7), { privateFields: { hostHeardAt: ago(0.1) } });
  await stored('RecentStudentThereNoPrivateHalf', lobby(24 * 7), { privateFields: null, joined: 2 });
  await room('RecentStudentThereNoPrivateHalf').collection('players').doc('SECRET-key-1').update({ updatedAt: ago(2) });
  await stored('EndedFinishedLongAgo', { ...running(24 * 200), status: 'finished' }, { joined: 2, invited: 2 });
  await stored('EndedCancelledLongAgo', { ...lobby(24 * 200), status: 'cancelled' }, { privateFields: { serverSweepDueAt: ago(24 * 200) } });
});
const RECENT = 7; // the four above, the real game of today, and the two where only a student did anything
const ENDED = 5; // the two above; the real finished, cancelled and swept ones

/* ---------- every record in the database, as the emulator's own bytes ---------- */

const documentsRoot = `http://${EMULATOR}/v1/projects/${PROJECT}/databases/(default)/documents`;
const ask = async (url, init = {}) => {
  const response = await fetch(url, { ...init, headers: { authorization: 'Bearer owner', 'content-type': 'application/json' } });
  assert.equal(response.status, 200, url);
  return response.text();
};
/** Each page of each collection exactly as the emulator sent it: fields, createTime and updateTime. */
const everyByte = async (parent = documentsRoot) => {
  const { collectionIds = [], nextPageToken } = JSON.parse(await ask(`${parent}:listCollectionIds`, { method: 'POST', body: JSON.stringify({ pageSize: 300 }) }));
  assert.equal(nextPageToken || '', '', 'every collection was named');
  const pages = [];
  for (const collection of collectionIds.sort()) {
    let token = '';
    do {
      // eslint-disable-next-line no-await-in-loop
      const text = await ask(`${parent}/${encodeURIComponent(collection)}?pageSize=300&showMissing=true${token ? `&pageToken=${encodeURIComponent(token)}` : ''}`);
      const parsed = JSON.parse(text);
      pages.push(text);
      token = parsed.nextPageToken || '';
      // eslint-disable-next-line no-await-in-loop
      for (const { name } of parsed.documents || []) pages.push(...await everyByte(`http://${EMULATOR}/v1/${name.split('/').map(encodeURIComponent).join('/').replace('%28default%29', '(default)')}`));
    } while (token);
  }
  return pages;
};
const digest = (pages) => createHash('sha256').update(pages.join('\n')).digest('hex');

const run = (args) => spawnSync(process.execPath, ['scripts/list-old-live-challenge-lobbies.mjs', ...args], { cwd: repo, encoding: 'utf8', env: process.env });
const TYPED = ['--project', PROJECT, '--confirm-project', PROJECT];

test('the server really leaves these open: its own pass ended only the game on its list', () => {
  assert.deepEqual(sweepOutcomes, {
    lobby: 'lobby', running: 'running', results: 'running', finished: 'finished', cancelled: 'cancelled', swept: 'cancelled', today: 'lobby', joinedNow: 'lobby', answeredNow: 'running',
  });
});

test('the command lists exactly the old records, says nothing private, and leaves every byte as it was', async () => {
  const start = await everyByte();
  const records = start.join('').match(/"createTime"/g).length;
  assert.ok(records > 60, `the whole database is compared, players included (${records} records)`);
  const { status, stdout, stderr } = run(TYPED);
  assert.equal(status, 0, stderr);
  const end = await everyByte();
  assert.equal(digest(end), digest(start), 'the database is byte for byte what it was');

  const found = Object.fromEntries([...stdout.matchAll(/^\d+\. (\S+)\n {3}Age: +(.+)\n {3}State: +(.+)\n {3}Players: +(.+)\n {3}Why open: (.+)$/gm)]
    .map(([, id, , state, players, why]) => [id, [state, players, why]]));
  assert.deepEqual(found, LISTED);
  const count = Object.keys(LISTED).length;
  assert.equal(count, 16, 'a number of its own: the command assumes none');
  assert.match(stdout, new RegExp(`^TOTAL OLD RECORDS LEFT OPEN: ${count}$`, 'm'));
  assert.match(stdout, /never started: 9 · started, never finished: 5 · a state the app does not know: 2$/m);
  assert.match(stdout, new RegExp(`^Not listed: ${RECENT} open and used in the last 12 hours · ${ENDED} that ended$`, 'm'));
  // The maintenance check's own question, asked of the same database (scripts/lib/maintenanceMode.mjs, readFacts).
  const asked = (await db.collection('liveChallengeRooms').where('status', 'in', ['lobby', 'running']).select('status').get()).size;
  assert.equal(asked, 21, 'the 16 less the two in no state the app knows, and the 7 in use');
  assert.match(stdout, new RegExp(`^Every record in lobby or running, old or not: ${asked} \\(`, 'm'));
  assert.match(stdout, new RegExp(`^Live Challenge records read: ${count + RECENT + ENDED}$`, 'm'));
  assert.match(stdout, /^1\. OldRunningNoRoundState\n {3}Age: +130 days /m, 'the oldest first, with its age');
  assert.match(stdout, /^\d+\. OldMadeTimeUnreadable\n {3}Age: +10 days /m, 'as old as its last use, never made after it (this record itself was made just now)');
  assert.match(stdout, /OldBy13Hours\n {3}Age: +13 hours /);
  assert.doesNotMatch(`${stdout}${stderr}`, /secret|77123|@/i, 'no name, alias, student, teacher, class, title, question or score');
});

test('the comparison of bytes would see one changed field, and one changed and put back', async () => {
  // (Firestore does not count the same value written again as a change; that the list has no way to write at all is
  // tests/platform/oldLiveChallengeLobbies.test.mjs.)
  const start = digest(await everyByte());
  const probe = db.doc('liveChallengePrivate/OldLobbyNobodyJoined/players/SECRET-student-0');
  await probe.update({ joined: true });
  const changed = digest(await everyByte());
  assert.notEqual(changed, start);
  await probe.update({ joined: false });
  const putBack = digest(await everyByte());
  assert.ok(putBack !== start && putBack !== changed, 'the record\'s own updateTime tells');
});

test('read a few at a time, no record is missed or listed twice', async () => {
  for (const pageSize of [2, 9, 28]) {
    // eslint-disable-next-line no-await-in-loop
    const found = await findOldLobbies({ db, pageSize });
    assert.deepEqual(found.old.map(({ id }) => id).sort(), Object.keys(LISTED).sort(), `pages of ${pageSize}`);
    assert.deepEqual([found.read, found.recent, found.ended], [28, RECENT, ENDED]);
  }
});

test('it refuses without the project typed twice, and no flag makes it do anything else', async () => {
  const start = digest(await everyByte());
  for (const args of [[], ['--project', PROJECT], ['--project', PROJECT, '--confirm-project', 'other'],
    ...['--execute', '--apply', '--delete', '--fix', '--clean-up', '--yes', '--force'].map((flag) => [...TYPED, flag])]) {
    const { status, stdout, stderr } = run(args);
    assert.equal(status, 2, args.join(' '));
    assert.equal(stdout, '');
    assert.match(stderr, /Nothing was read or written/);
  }
  assert.equal(digest(await everyByte()), start);
});
