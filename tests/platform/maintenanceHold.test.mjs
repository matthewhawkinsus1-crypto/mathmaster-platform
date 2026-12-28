// CLOSING MATHMASTER FOR MAINTENANCE, ON THE SERVER
// (docs/plans/2026-12-28-maintenance-mode.md; functions/shared/maintenance.mjs,
// functions/lib/maintenance.js and the three request wrappers).
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  LAST_CALL_MS, LONGEST_CLOSING_MS, PHASE, believedFlag, clockText, closedSentence, maintenanceFlagProblems, maintenanceStateOf,
} from '../../functions/shared/maintenance.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { FakeFirestore, fakeAdminAuth, runServerCallable } from './helpers/serverCallableHarness.mjs';
import { standInDistrictsFromTheList } from './helpers/districtsFromTheList.mjs';
import { WRAPPED } from './districtRequestCoverage.test.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(path.join(root, 'functions/index.js'));
const hold = require('./lib/maintenance.js');
const { withCallerDistrict, withEachDistrict, withRecordDistrict, standInActiveRecordIdsForTest } = require('./lib/districtRequest.js');
const { withRequestBeforeSignIn } = require('./lib/districtHttpRequest.js');
const logger = require('firebase-functions/logger');
standInActiveRecordIdsForTest(async () => []);
// Release R7: a job told no list reads the districts from their records. None is held here, so the program's own list is stood in.
test.after(standInDistrictsFromTheList());

const MIN = 60_000;
const HOUR = 60 * MIN;
const CLOSES = Date.parse('2027-01-12T04:30:00Z'); // 10:30 PM in Texas
const at = (ms) => ({ toMillis: () => ms });
const closing = (changes = {}) => ({
  closed: true, kind: 'release', setAt: at(CLOSES - 25 * HOUR), noticeFrom: at(CLOSES - 24 * HOUR), closesAt: at(CLOSES), reopensAt: at(CLOSES + 2 * HOUR), confirmedAt: at(CLOSES - 5 * MIN), ...changes,
});
const phaseAt = (data, ms) => maintenanceStateOf(data, ms).phase;

let restore = null;
let reads = [];
/** The hold as it runs with this flag at `now`; `documents` can also hold the private list. */
const standIn = ({ data = closing(), now = CLOSES + MIN, uids = undefined, on = true, read = null } = {}) => {
  restore?.();
  reads = [];
  const time = { now };
  restore = hold.standInMaintenanceForTest({
    on, now: () => time.now,
    read: read ?? (async (where) => { reads.push(where); return where === 'platformFlags/maintenance' ? data : uids && { uids }; }),
  });
  return time;
};
afterEach(() => { restore?.(); restore = null; });

const teacher = (token = {}) => ({ uid: 'teacher-1', token: { role: 'teacher', auth_time: (CLOSES - HOUR) / 1000, ...token } });
const student = { uid: 'student:S1', token: { role: 'student', studentId: 'S1', auth_time: (CLOSES - HOUR) / 1000 } };
const DISTRICT = resolveDistrictProfile().id;
/** One callable, asked by `auth` (null: nobody signed in). A label on the sign-in, so the wrapper has no account to look up. */
const call = async (name, auth = student, data = {}) => {
  let ran = 0;
  const labelled = auth ? { ...auth, token: { ...auth.token, district: DISTRICT } } : undefined;
  const outcome = await withCallerDistrict(name, async () => { ran += 1; return 'answered'; })({ auth: labelled, data }).then((value) => ({ value }), (error) => ({ error }));
  return { ...outcome, ran };
};

test('closed only between its times; a release opens by itself, a data closing stays until its limit', () => {
  const flag = closing();
  assert.equal(phaseAt(flag, CLOSES - 25 * HOUR), PHASE.OPEN);
  assert.equal(phaseAt(flag, CLOSES - 24 * HOUR), PHASE.ANNOUNCED);
  assert.equal(phaseAt(flag, CLOSES - LAST_CALL_MS - 1), PHASE.ANNOUNCED);
  assert.equal(phaseAt(flag, CLOSES - LAST_CALL_MS), PHASE.LAST_CALL);
  assert.equal(phaseAt(flag, CLOSES - 1), PHASE.LAST_CALL);
  assert.equal(phaseAt(flag, CLOSES), PHASE.CLOSED);
  assert.equal(phaseAt(flag, CLOSES + 2 * HOUR - 1), PHASE.CLOSED);
  assert.equal(phaseAt(flag, CLOSES + 2 * HOUR), PHASE.OPEN);

  const data = closing({ kind: 'data' });
  const late = maintenanceStateOf(data, CLOSES + 3 * HOUR);
  assert.equal(late.phase, PHASE.CLOSED);
  assert.equal(late.overdue, true);
  assert.equal(phaseAt(data, CLOSES + 12 * HOUR - 1), PHASE.CLOSED);
  assert.equal(phaseAt(data, CLOSES + 12 * HOUR), PHASE.OPEN);
});

test('anything missing, mistyped or too long leaves MathMaster open', () => {
  const during = CLOSES + MIN;
  const wrong = {
    'no record': null,
    'closed as a text': closing({ closed: 'true' }),
    'closed false': closing({ closed: false }),
    'an unknown kind': closing({ kind: 'anything' }),
    'a return time as a text': closing({ reopensAt: '2027-01-12T06:30:00Z' }),
    'a return time as a number': closing({ reopensAt: CLOSES + HOUR }),
    'a closing time as a text': closing({ closesAt: 'now' }),
    'no return time': closing({ reopensAt: undefined }),
    'no set time': closing({ setAt: undefined }),
    'a return a year away': closing({ reopensAt: at(CLOSES + 365 * 24 * HOUR) }),
    'a release of over 4 hours': closing({ reopensAt: at(CLOSES + LONGEST_CLOSING_MS.release + 1) }),
    'a data closing of over 12 hours': closing({ kind: 'data', reopensAt: at(CLOSES + LONGEST_CLOSING_MS.data + 1) }),
    'a return before the closing': closing({ reopensAt: at(CLOSES - 1) }),
    'announced after it closes': closing({ noticeFrom: at(CLOSES + 1) }),
  };
  for (const [what, data] of Object.entries(wrong)) {
    assert.equal(phaseAt(data, during), PHASE.OPEN, what);
    assert.notDeepEqual(maintenanceFlagProblems(data), [], what);
  }
  for (const [what, confirmedAt] of Object.entries({
    'nobody looked again': undefined, 'the last look as a text': '2027-01-12T04:25:00Z', 'a last look too early': at(CLOSES - LAST_CALL_MS - 1), 'a last look after closing': at(CLOSES + 1),
  })) {
    assert.equal(phaseAt(closing({ confirmedAt }), during), PHASE.OPEN, what);
    assert.equal(phaseAt(closing({ confirmedAt }), CLOSES - MIN), PHASE.LAST_CALL, `${what}: the notice still shows before`);
  }
  assert.equal(phaseAt(closing(), Number.NaN), PHASE.OPEN, 'no clock');
  assert.equal(phaseAt(closing({ reopensAt: at(CLOSES + LONGEST_CLOSING_MS.release) }), during), PHASE.CLOSED, 'the limit itself is allowed');
});

test('an older closing put back by a restore is not believed while a closing runs; opening by hand is', () => {
  const now = CLOSES + MIN;
  const today = closing({ kind: 'data' });
  const old = closing({ setAt: at(CLOSES - 900 * HOUR), noticeFrom: at(CLOSES - 899 * HOUR), closesAt: at(CLOSES - 898 * HOUR), reopensAt: at(CLOSES - 897 * HOUR) });
  assert.equal(believedFlag(today, old, now), today);
  assert.equal(believedFlag(today, null, now), null, 'deleted');
  const byHand = { ...today, closed: false };
  assert.equal(believedFlag(today, byHand, now), byHand);
  const longer = { ...today, reopensAt: at(CLOSES + 5 * HOUR) };
  assert.equal(believedFlag(today, longer, now), longer);
  assert.equal(believedFlag(today, old, CLOSES + 13 * HOUR), old, 'today\'s closing is over');
  assert.equal(believedFlag(null, old, now), old);
});

test('the sentence gives the time in the school\'s zone, the day when it is another, and promises nothing about the device', () => {
  assert.equal(clockText(CLOSES, CLOSES), '10:30 PM');
  assert.equal(clockText(CLOSES + 2 * HOUR, CLOSES), '12:30 AM on Tuesday, January 12');
  const sentence = closedSentence(maintenanceStateOf(closing(), CLOSES + MIN), CLOSES + 2 * HOUR - MIN);
  assert.equal(sentence, 'MathMaster is closed for an update. It should be back by 12:30 AM. Nothing was changed.');
  assert.match(closedSentence(maintenanceStateOf(closing({ kind: 'data' }), CLOSES + 3 * HOUR), CLOSES + 3 * HOUR), /taking longer than planned/);
});

test('AS SHIPPED the hold is off: nothing is read and nobody is refused, whatever the flag says', async () => {
  assert.equal(hold.MAINTENANCE_SWITCHES.holdWhileClosed, false);
  standIn({ on: false });
  assert.equal((await call('loadStudentThing')).value, 'answered');
  assert.equal((await call('createLiveChallenge', teacher())).value, 'answered');
  let ran = 0;
  await withEachDistrict('aJob', undefined, async () => { ran += 1; })({});
  await withRequestBeforeSignIn('oauthCallback', () => { ran += 1; })({}, {});
  await hold.refuseStartBeforeClosing('a Test');
  assert.equal(await hold.onlyToldWhoTheyAre({ auth: teacher() }), false);
  assert.equal((await hold.maintenanceStatusFor({})).phase, PHASE.OPEN);
  assert.equal(ran, 2);
  assert.deepEqual(reads, []);
});

test('closed: EVERY callable by name is refused as unavailable, before its handler, except the two that stay open', async () => {
  standIn();
  assert.ok(WRAPPED.length > 250);
  const answered = [];
  for (const name of WRAPPED) {
    const { error, ran } = await call(name); // eslint-disable-line no-await-in-loop
    if (!error) { answered.push(name); continue; }
    assert.equal(error.code, 'unavailable', name);
    assert.equal(ran, 0, name);
    assert.equal(error.details.reason, 'maintenance', name);
    assert.equal(error.details.reopensAtMs, CLOSES + 2 * HOUR, name);
    assert.match(error.message, /It should be back by 12:30 AM on Tuesday, January 12\. Nothing was changed\.$/, name);
  }
  assert.deepEqual(answered.sort(), ['maintenanceStatus', 'platformBuildInfo']);
  assert.equal(reads.filter((where) => where === 'platformFlags/maintenance').length, 1, 'the flag is read once, not once a call');
});

test('closed: who gets in', async () => {
  standIn({ uids: ['student:TEST1', 'made-up-teacher'] });
  const gets = async (name, auth, data) => (await call(name, auth, data)).ran === 1;
  assert.equal(await gets('anything', teacher({ rootAdmin: true })), true, 'the administrator');
  assert.equal(await gets('anything', teacher({ admin: true })), false, 'another administrator');
  assert.equal(await gets('anything', { uid: 'made-up-teacher', token: { role: 'teacher' } }), true, 'a made-up account');
  assert.equal(await gets('studentSignIn', null, { studentId: ' test1 ' }), true, 'a made-up student signing in with a PIN');
  assert.equal(await gets('studentSignIn', null, { studentId: 'S1' }), false);
  assert.equal(await gets('studentSignIn', null, {}), false);
  assert.equal(await gets('anything', null, { studentId: 'TEST1' }), false, 'only a sign-in may be known by what was typed');
  assert.equal(await gets('resolveSignedInRole', teacher()), true, 'a teacher who reloads');
  assert.equal(await gets('resolveSignedInRole', teacher({ auth_time: (CLOSES + 1000) / 1000 })), false, 'a teacher signing in now');
  assert.equal(await gets('resolveSignedInRole', teacher({ auth_time: undefined })), false);
  assert.equal(await gets('resolveSignedInRole', { uid: 'new', token: { auth_time: (CLOSES - HOUR) / 1000 } }), false, 'nobody yet');
  assert.equal(await gets('saveLesson', teacher()), false, 'and that teacher may do nothing else');
  assert.equal(await hold.onlyToldWhoTheyAre({ auth: teacher() }), true);
  assert.equal(await hold.onlyToldWhoTheyAre({ auth: teacher({ rootAdmin: true }) }), false);
  assert.equal(await hold.onlyToldWhoTheyAre({ auth: { uid: 'made-up-teacher', token: { role: 'teacher' } } }), false);

  standIn({ uids: Array.from({ length: 11 }, (_, index) => `made-up-${index}`) });
  assert.equal(await gets('anything', { uid: 'made-up-1', token: {} }), false, 'a list that is too long lets nobody in');
});

test('the last minutes: no new Test and no new Live Challenge; everything else goes on', async () => {
  standIn({ now: CLOSES - 5 * MIN });
  for (const name of ['createSecureExamSession', 'createLiveChallenge', 'startLiveChallenge']) {
    const { error, ran } = await call(name, teacher()); // eslint-disable-line no-await-in-loop
    assert.equal(error?.code, 'unavailable', name);
    assert.match(error.message, /closes for an update at 10:30 PM, so a (new )?(Test|Live Challenge) cannot start now/, name);
    assert.equal(ran, 0);
  }
  await assert.rejects(hold.refuseStartBeforeClosing('a Test'), { code: 'unavailable' });
  for (const name of ['startSecureExamSession', 'saveSecureExamDraft', 'finalizeSecureExam', 'ingestStudentSubmissions', 'studentSignIn', 'joinLiveChallenge']) {
    assert.equal((await call(name)).value, 'answered', name); // eslint-disable-line no-await-in-loop
  }
  standIn({ now: CLOSES - LAST_CALL_MS - 1 });
  assert.equal((await call('createLiveChallenge', teacher())).value, 'answered');
  await hold.refuseStartBeforeClosing('a Test');
});

test('jobs wait and say so; a saved record\'s program always runs; Google\'s return gets a page', async () => {
  const time = standIn();
  const said = [];
  const info = logger.info;
  logger.info = (...args) => said.push(args);
  try {
    let ran = 0;
    const job = withEachDistrict('aJob', undefined, async () => { ran += 1; return 'worked'; });
    assert.equal(await job({}), undefined);
    assert.equal(ran, 0);
    assert.deepEqual(said.map(([, fields]) => [fields.name, fields.held]), [['aJob', true]]);
    // An operator's tool runs its work through the same wrapper, with no event: it may work while closed (--during-closing).
    assert.equal(await job(), 'worked');
    ran = 0;
    assert.equal(await withRecordDistrict('aTrigger', async () => 'ran')({ data: null }), 'ran');
    const sent = {};
    const res = { status(code) { sent.code = code; return this; }, type() { return this; }, send(body) { sent.body = body; } };
    const back = withRequestBeforeSignIn('oauthCallback', async () => { ran += 1; });
    await back({}, res);
    assert.equal(sent.code, 503);
    assert.match(sent.body, /closed for an update/);
    assert.equal(ran, 0);
    time.now = CLOSES + 2 * HOUR;
    assert.equal(await job({}), 'worked');
    await back({}, res);
    assert.equal(ran, 2);
  } finally {
    logger.info = info;
  }
});

test('opens by itself with nothing written, and at once when the record is removed (within the cache)', async () => {
  let data = closing();
  const time = standIn({ read: async (where) => (where === 'platformFlags/maintenance' ? data : null) });
  assert.equal((await call('anything')).ran, 0);
  time.now = CLOSES + 2 * HOUR;
  assert.equal((await call('anything')).ran, 1);
  time.now = CLOSES + MIN + hold.FLAG_CACHE_MS;
  data = closing();
  const again = standIn({ read: async (where) => (where === 'platformFlags/maintenance' ? data : null) });
  assert.equal((await call('anything')).ran, 0);
  data = null;
  again.now += hold.FLAG_CACHE_MS;
  assert.equal((await call('anything')).ran, 1);
});

test('a read that fails or hangs keeps the last answer, and an instance that never had one is open', async () => {
  let behave = async () => { throw new Error('down'); };
  const time = standIn({ read: (where) => behave(where) });
  const warn = logger.warn;
  logger.warn = () => {};
  try {
    assert.equal((await call('anything')).ran, 1, 'never read: open');
    behave = async (where) => (where === 'platformFlags/maintenance' ? closing() : null);
    time.now += hold.FLAG_CACHE_MS;
    assert.equal((await call('anything')).ran, 0);
    behave = async () => { throw new Error('down'); };
    time.now += hold.FLAG_CACHE_MS;
    assert.equal((await call('anything')).ran, 0, 'the last answer');
    behave = () => new Promise(() => {});
    time.now += hold.FLAG_CACHE_MS;
    const before = Date.now();
    assert.equal((await call('anything')).ran, 0, 'slow: the last answer');
    // The flag and the private list, one after the other.
    assert.ok(Date.now() - before < 2 * hold.READ_WAIT_MS + 1500);
    time.now = CLOSES + 2 * HOUR;
    assert.equal((await call('anything')).ran, 1, 'and its own time still ends it');
  } finally {
    logger.warn = warn;
  }
});

test('the closed screen\'s question: where it stands, the server\'s time, and whether this caller is let in', async () => {
  standIn({ uids: ['made-up'] });
  const ask = (auth) => hold.maintenanceStatusFor({ auth });
  const answer = await ask(student);
  assert.deepEqual([answer.phase, answer.letIn, answer.serverNowMs, answer.reopensAtMs], [PHASE.CLOSED, false, CLOSES + MIN, CLOSES + 2 * HOUR]);
  assert.equal((await ask(undefined)).letIn, false);
  assert.equal((await ask({ uid: 'made-up', token: {} })).letIn, true);
  assert.equal((await ask(teacher({ rootAdmin: true }))).letIn, true);
  standIn({ now: CLOSES - MIN });
  assert.equal((await ask(student)).letIn, true);
});

test('resolveSignedInRole while closed: a teacher who reloads is told who they are and nothing is written; one no longer on the list is not', async () => {
  const EMAIL = 'a.teacher@school.example';
  const auth = { uid: 'teacher-1', token: { role: 'teacher', email: EMAIL, email_verified: true, district: DISTRICT, auth_time: (CLOSES - HOUR) / 1000 } };
  const ask = async (active) => {
    const db = new FakeFirestore({ teacherDirectory: { [EMAIL]: { email: EMAIL, active, accessLevel: 'teacher', district: DISTRICT } } });
    const before = JSON.stringify([...db.docsOf('teacherDirectory')]);
    const accounts = fakeAdminAuth();
    const outcome = await runServerCallable('resolveSignedInRole', { db, auth: accounts, request: { auth, data: {} } }).then((value) => ({ value }), (error) => ({ error }));
    return { ...outcome, wrote: JSON.stringify([...db.docsOf('teacherDirectory')]) !== before };
  };
  standIn({ now: CLOSES - HOUR });
  const open = await ask(true);
  assert.equal(open.wrote, true, 'on an open day the sign-in is written down');
  standIn();
  const closed = await ask(true);
  assert.deepEqual(closed.value, open.value, 'the same answer');
  assert.equal(closed.wrote, false);
  const removed = await ask(false);
  assert.equal(removed.error?.code, 'unavailable');
  assert.equal(removed.wrote, false);
});
