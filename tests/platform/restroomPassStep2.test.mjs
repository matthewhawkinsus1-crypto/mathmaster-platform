// THE RESTROOM PASS, STEP 2: THE SERVER'S RECORDS AND RULES OF CHANGE
// (docs/plans/2026-12-16-restroom-pass-district-design.md, section 12, step 2; approved by the owner on 2026-12-17).
//
// functions/lib/restroomPassStore.js against a small in-memory database that behaves as Firestore does where it
// matters here: a transaction reads nothing once it has written, a create over a record that exists fails, an
// update of one that does not fails, and two transactions never interleave. Two made-up districts are stood in
// (district-a in Chicago, district-b in Honolulu), with the pass's feature on for both; the tenancy switches are
// stood in per test. The emulator checks of the same records are tests/rules/restroomPassRules.test.mjs; the
// switch checks of the deployed callables are tests/platform/districtFeatureGate.test.mjs.
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { classPolicyProblems, RESTROOM_PASS_BOUNDS, zonedMoment } from '../../functions/shared/restroomPass.mjs';
import { rosterRow } from '../integration/breakRehearsal/realShapes.mjs';

const require = createRequire(import.meta.url);
const store = require('../../functions/lib/restroomPassStore.js');

/* ------------------------------------------------------------------ the database */

const READ_AFTER_WRITE = 'Firestore transactions require all reads to be executed before all writes.';

const memoryDb = (seed = {}) => {
  const docs = new Map(Object.entries(seed).map(([path, data]) => [path, structuredClone(data)]));
  const writes = [];
  let lock = Promise.resolve();
  const snapOf = (path) => {
    const value = docs.has(path) ? structuredClone(docs.get(path)) : undefined;
    // eslint-disable-next-line no-use-before-define
    return { id: path.split('/').pop(), ref: refOf(path), exists: value !== undefined, data: () => (value === undefined ? undefined : structuredClone(value)) };
  };
  const compare = (actual, op, value) => {
    if (op === '==') return actual === value;
    if (op === '<') return actual !== undefined && actual !== null && actual < value;
    throw new Error(`memoryDb: unsupported operator ${op}`);
  };
  const queryOf = (base, filters = [], max = Infinity) => ({
    where: (field, op, value) => queryOf(base, [...filters, { field, op, value }], max),
    limit: (count) => queryOf(base, filters, count),
    async get() { return this.run(); },
    run() {
      const found = [...docs.keys()].sort()
        .filter((path) => path.startsWith(`${base}/`) && !path.slice(base.length + 1).includes('/'))
        .map(snapOf)
        .filter((snap) => filters.every(({ field, op, value }) => compare(snap.data()[field], op, value)))
        .slice(0, max);
      return { docs: found, empty: found.length === 0, size: found.length };
    },
  });
  const put = (path, data) => { writes.push(path); docs.set(path, structuredClone(data)); };
  const merge = (path, data) => {
    if (!docs.has(path)) throw Object.assign(new Error(`No document to update: ${path}`), { code: 5 });
    put(path, { ...docs.get(path), ...data });
  };
  const remove = (path) => { writes.push(path); docs.delete(path); };
  const refOf = (path) => ({
    id: path.split('/').pop(),
    path,
    get: async () => snapOf(path),
    set: async (data, options) => put(path, options?.merge ? { ...docs.get(path), ...data } : data),
    update: async (data) => merge(path, data),
    delete: async () => remove(path),
  });
  const db = {
    docs,
    writes,
    collection: (name) => ({ doc: (id) => refOf(`${name}/${id}`), ...queryOf(name) }),
    getAll: async (...refs) => refs.map((ref) => snapOf(ref.path)),
    batch() {
      const pending = [];
      return {
        delete: (ref) => pending.push(() => remove(ref.path)),
        set: (ref, data) => pending.push(() => put(ref.path, data)),
        update: (ref, data) => pending.push(() => merge(ref.path, data)),
        commit: async () => pending.forEach((apply) => apply()),
      };
    },
    // One transaction at a time: its writes apply only when the function returns; a throw writes nothing.
    runTransaction(run) {
      const result = lock.then(async () => {
        const pending = [];
        const transaction = {
          async get(target) {
            if (pending.length) throw new Error(READ_AFTER_WRITE);
            return target.run ? target.run() : snapOf(target.path);
          },
          create: (ref, data) => pending.push(() => {
            if (docs.has(ref.path)) throw Object.assign(new Error(`Already exists: ${ref.path}`), { code: 6 });
            put(ref.path, data);
          }),
          set: (ref, data) => pending.push(() => put(ref.path, data)),
          update: (ref, data) => pending.push(() => merge(ref.path, data)),
          delete: (ref) => pending.push(() => remove(ref.path)),
        };
        const answer = await run(transaction);
        pending.forEach((apply) => apply());
        return answer;
      });
      lock = result.catch(() => {});
      return result;
    },
  };
  return db;
};

/* ------------------------------------------------------------------ the world */

const CHICAGO = 'America/Chicago';
const HONOLULU = 'Pacific/Honolulu';
const TEACHER = 'rp.teacher@example.org';
const OTHER_TEACHER = 'rp.other@example.org';

const PROFILES = Object.freeze({
  'district-a': { name: 'District A', shortName: 'A', state: 'TX', settings: { timeZone: CHICAGO, restroomPass: { schoolsOn: 'all' } }, features: { restroomPass: true } },
  'district-b': { name: 'District B', shortName: 'B', state: 'TX', settings: { timeZone: HONOLULU, restroomPass: { schoolsOn: 'all' } }, features: { restroomPass: true } },
  'district-late': { name: 'District Late', shortName: 'L', state: 'TX', settings: { timeZone: CHICAGO, restroomPass: { schoolsOn: 'all', noPassStartMinutes: 20 } }, features: { restroomPass: true } },
  // T1 and T2: one school on, no weekly limit allowed, passes (tiers) allowed, five no-pass minutes and a lunch period.
  'district-s': {
    name: 'District S', shortName: 'S', state: 'TX', features: { restroomPass: true },
    settings: { timeZone: CHICAGO, restroomPass: { schoolsOn: ['sch-000000000001'], weeklyLimitAllowed: false, passTiersAllowed: true, noPassStartMinutes: 5, noPassPeriods: ['Period 5'] } },
  },
});
standInDistrictProfilesForTest(PROFILES);

const ALL_ON = Object.freeze({ stampNewWrites: true, claimRequired: true });
let restoreTenancy = standInDistrictTenancyForTest(ALL_ON);
const tenancy = (switches) => { restoreTenancy(); restoreTenancy = standInDistrictTenancyForTest(switches); };
afterEach(() => tenancy(ALL_ON));

// Monday 11 January 2027 is an A day; Period 2 meets 09:00 to 10:30 (tests/platform/restroomPassStep1.test.mjs).
const SCHEDULE = {
  version: 2,
  daySchedules: {
    A: { periods: { 'Period 2': { enabled: true, start: '09:00', end: '10:30' } } },
    B: { periods: { 'Period 2': { enabled: true, start: '09:00', end: '10:30' } } },
  },
};
const MONDAY = '2027-01-11';
const at = (clock, day = MONDAY, timeZone = CHICAGO) => zonedMoment(day, clock, timeZone);

const student = (studentId, district = 'district-a') => ({ uid: `uid-${studentId}`, token: { role: 'student', studentId, district } });
const teacher = (email = TEACHER, district = 'district-a') => ({ uid: `uid-${email}`, token: { role: 'teacher', email, email_verified: true, district } });

// Roster rows in the shape createStudentAccount writes them (tests/integration/breakRehearsal/realShapes.mjs), stamped.
const ROSTER_AT = new Date('2026-12-01T15:00:00.000Z');
const row = (studentId, firstName, lastName, district) => ({
  ...rosterRow({ studentId, firstName, lastName, klass: { classId: 'C1', name: 'Algebra I', period: 'Period 2', teacherOfRecord: TEACHER } }, { at: ROSTER_AT, by: 'uid-admin', byEmail: 'admin@example.org' }),
  district,
});
const world = ({ district = 'district-a', policy = {}, marks = [], extra = {} } = {}) => memoryDb({
  'settings/classSchedule': SCHEDULE,
  'classes/C1': { teacherOfRecord: TEACHER, school: 'sch-1', period: 'Period 2', district },
  'grades/S1': row('S1', 'Ada', 'Lovelace', district),
  'grades/S2': row('S2', 'Ben', 'Okafor', district),
  'grades/S3': row('S3', 'Cy', 'Young', district),
  'restroomPassClassPolicies/C1': { classId: 'C1', enabled: true, weeklyLimit: 2, maxOutAtOnce: 1, district, ...policy },
  ...Object.fromEntries(marks.map((sid) => [`restroomPassMarks/C1__${sid}`, { classId: 'C1', studentId: sid, district, setAt: '2027-01-04T15:00:00.000Z', setBy: TEACHER }])),
  ...extra,
});

const ask = (db, sid, clock = '09:30', options = {}) => store.requestPass(db, { auth: student(sid, options.district), studentId: sid, nowMs: at(clock), ...options });
const decide = (db, action, fields = {}, clock = '09:35') => store.decide(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', action, nowMs: at(clock), ...fields });
const refusal = (code, detail) => (error) => {
  assert.ok(error instanceof store.RestroomPassRefusal, `a refusal, not ${error?.name}: ${error?.message}`);
  assert.equal(error.code, code, error.message);
  if (detail) assert.ok(error.details && Object.hasOwn(error.details, detail), `${detail} in ${JSON.stringify(error.details)}`);
  return true;
};
const record = (db, path) => db.docs.get(path);
const passRecords = (db) => [...db.docs.keys()].filter((path) => path.startsWith('restroomPass') || path.startsWith('hallPassOutbox'));

// The teacher's answer with T1 to T3 (the owner's yes of 2026-12-18): district-a's pass rules, and class C1 as world() seeds it.
const ALLOWED_A = Object.freeze({
  weeklyLimitAllowed: true, passTiersAllowed: false,
  bounds: { weeklyLimit: [1, 10], maxOutAtOnce: [1, 5], reminderMinutes: [3, 10], longAbsenceMinutes: [8, 20] },
  noPassStartMinutes: 0, noPassEndMinutes: 0, noPassPeriods: [],
});
const policyOf = (own = {}) => ({ enabled: true, weeklyLimit: 2, maxOutAtOnce: 1, reminderMinutes: 5, longAbsenceMinutes: 10, nudgeWaiting: false, passTiers: false, today: null, ...own });
const c1State = (own = {}) => ({ classId: 'C1', enabled: own.enabled ?? true, mayTurnOn: true, why: null, policy: policyOf(own) });
const iso = (ms) => new Date(ms).toISOString();

/* ------------------------------------------------------------------ availability */

test('anything that starts something is refused with the feature, stamping or the claim check off, and nothing is written', async () => {
  const cases = [
    ['stamping off', { stampNewWrites: false, claimRequired: true }],
    ['the claim check off', { stampNewWrites: true, claimRequired: false }],
  ];
  for (const [label, switches] of cases) {
    tenancy(switches);
    const db = world();
    const before = passRecords(db).length;
    await assert.rejects(ask(db, 'S1'), refusal('failed-precondition', 'restroomPassUnavailable'), label);
    await assert.rejects(ask(db, 'S1', '09:30', { kind: 'emergency' }), refusal('failed-precondition', 'restroomPassUnavailable'), `Emergency, ${label}`);
    await assert.rejects(decide(db, 'givePass', { studentId: 'S2' }), refusal('failed-precondition', 'restroomPassUnavailable'), label);
    await assert.rejects(store.saveClassPolicy(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', policy: { enabled: true } }), refusal('failed-precondition', 'restroomPassUnavailable'), label);
    await assert.rejects(store.setStudentStatus(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', studentId: 'S2', action: 'mark' }), refusal('failed-precondition', 'restroomPassUnavailable'), label);
    assert.equal(passRecords(db).length, before, `${label}: nothing written`);
    assert.deepEqual(db.writes, [], label);
    // The screens' question answers "not on", reading nothing.
    assert.deepEqual(await store.studentState(db, { auth: student('S1'), studentId: 'S1', nowMs: at('09:30') }), { on: false });
    assert.deepEqual(await store.teacherState(db, { auth: teacher(), teacherEmail: TEACHER }), { on: false, classes: [] });
  }
  // The feature off for the district (a profile without it, and so with no pass settings: step 1's check).
  tenancy(ALL_ON);
  standInDistrictProfilesForTest({ ...PROFILES, 'district-a': { name: 'District A', shortName: 'A', state: 'TX', settings: { timeZone: CHICAGO } } });
  try {
    const db = world();
    await assert.rejects(ask(db, 'S1'), (error) => refusal('failed-precondition', 'restroomPassUnavailable')(error) && error.details.restroomPassUnavailable.includes('features.restroomPass'));
    assert.deepEqual(db.writes, []);
  } finally {
    standInDistrictProfilesForTest(PROFILES);
  }
});

test('a district setting that fails its full check makes the pass unavailable: nothing starts, nothing is written', async () => {
  // The profile checks only the setting's shape (it reaches the browser); the full check is the record's and the
  // store's (audit two's X1). A stood-in profile can carry a setting the full check refuses.
  standInDistrictProfilesForTest({ ...PROFILES, 'district-a': { ...PROFILES['district-a'], settings: { timeZone: CHICAGO, restroomPass: { schoolsOn: 'all', noPassStartMinutes: 90 } } } });
  try {
    const db = world();
    await assert.rejects(ask(db, 'S1'), (error) => refusal('failed-precondition', 'restroomPassUnavailable')(error) && error.details.restroomPassUnavailable.includes('settings.restroomPass'));
    await assert.rejects(ask(db, 'S1', '09:30', { kind: 'emergency' }), refusal('failed-precondition', 'restroomPassUnavailable'));
    await assert.rejects(decide(db, 'givePass', { studentId: 'S2' }), refusal('failed-precondition', 'restroomPassUnavailable'));
    await assert.rejects(store.saveClassPolicy(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', policy: { enabled: true } }), refusal('failed-precondition', 'restroomPassUnavailable'));
    assert.deepEqual(db.writes, []);
    assert.deepEqual(await store.studentState(db, { auth: student('S1'), studentId: 'S1', nowMs: at('09:30') }), { on: false });
    assert.deepEqual(await store.teacherState(db, { auth: teacher(), teacherEmail: TEACHER }), { on: false, classes: [] });
  } finally {
    standInDistrictProfilesForTest(PROFILES);
  }
});

test('closing keeps working with stamping or the claim check off: leave the line, I\'m back, Back, Clear, Not back yet', async () => {
  for (const switches of [{ stampNewWrites: false, claimRequired: true }, { stampNewWrites: true, claimRequired: false }, { stampNewWrites: false, claimRequired: false }]) {
    tenancy(ALL_ON);
    const db = world({ policy: { maxOutAtOnce: 3 } });
    const one = await ask(db, 'S1');
    const two = await ask(db, 'S2');
    const three = await ask(db, 'S3');
    await decide(db, 'approve', { requestId: two.requestId });
    await decide(db, 'approve', { requestId: three.requestId });
    await store.markBack(db, { studentId: 'S3', requestId: three.requestId, nowMs: at('09:40') });
    tenancy(switches);
    const label = JSON.stringify(switches);
    await store.leaveLine(db, { studentId: 'S1', requestId: one.requestId, nowMs: at('09:41') });
    assert.equal(record(db, `restroomPassRequests/${one.requestId}`).status, 'left', label);
    assert.equal(db.docs.has(`restroomPassTickets/${one.requestId}`), false, label);
    await decide(db, 'notBackYet', { requestId: three.requestId }, '09:42');
    assert.equal(record(db, `restroomPassRequests/${three.requestId}`).status, 'out', label);
    await store.markBack(db, { studentId: 'S3', requestId: three.requestId, nowMs: at('09:43') });
    await decide(db, 'clear', { requestId: three.requestId }, '09:44');
    await decide(db, 'back', { requestId: two.requestId }, '09:45');
    for (const id of [two.requestId, three.requestId]) {
      assert.equal(record(db, `restroomPassRequests/${id}`).open, false, label);
      assert.equal(db.docs.has(`restroomPassTickets/${id}`), false, label);
    }
    assert.equal(record(db, 'restroomPassBoards/C1').outCount, 0, label);
    assert.deepEqual(record(db, 'restroomPassBoards/C1').waiting, [], label);
    // Closing never stamps: the district the records carry is the one they were written with.
    assert.equal(record(db, `restroomPassRequests/${two.requestId}`).district, 'district-a');
  }
});

/* ------------------------------------------------------------------ the three districts */

test('every writer refuses a caller with no district, and three districts that disagree; nothing is written', async () => {
  const db = world();
  const noClaim = { uid: 'uid-S1', token: { role: 'student', studentId: 'S1' } };
  await assert.rejects(store.requestPass(db, { auth: noClaim, studentId: 'S1', nowMs: at('09:30') }), refusal('permission-denied'));
  await assert.rejects(store.saveClassPolicy(db, { auth: { uid: 'u', token: { role: 'teacher', email: TEACHER } }, teacherEmail: TEACHER, classId: 'C1', policy: { enabled: true } }), refusal('permission-denied'));
  assert.deepEqual(db.writes, []);
  // The class in another district than the request.
  const classElsewhere = world({ extra: { 'classes/C1': { teacherOfRecord: TEACHER, school: 'sch-1', period: 'Period 2', district: 'district-b' } } });
  await assert.rejects(ask(classElsewhere, 'S1'), refusal('failed-precondition', 'restroomPassDistrictsDiffer'));
  await assert.rejects(store.saveClassPolicy(classElsewhere, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', policy: { enabled: true } }), refusal('failed-precondition', 'restroomPassDistrictsDiffer'));
  await assert.rejects(decide(classElsewhere, 'givePass', { studentId: 'S2' }), refusal('failed-precondition', 'restroomPassDistrictsDiffer'));
  assert.deepEqual(classElsewhere.writes, []);
  // The roster row in another district, or in none.
  for (const row of [{ classId: 'C1', district: 'district-b' }, { classId: 'C1' }]) {
    const rowElsewhere = world({ extra: { 'grades/S1': row } });
    await assert.rejects(ask(rowElsewhere, 'S1'), refusal('failed-precondition', 'restroomPassDistrictsDiffer'));
    await assert.rejects(decide(rowElsewhere, 'givePass', { studentId: 'S1' }), refusal('failed-precondition', 'restroomPassDistrictsDiffer'));
    await assert.rejects(store.setStudentStatus(rowElsewhere, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', studentId: 'S1', action: 'mark' }), refusal('failed-precondition', 'restroomPassDistrictsDiffer'));
    assert.deepEqual(rowElsewhere.writes, []);
    // The student's screen says so in its own words, and starts nothing.
    const state = await store.studentState(rowElsewhere, { auth: student('S1'), studentId: 'S1', nowMs: at('09:30') });
    assert.equal(state.state, 'S20');
  }
  // A district B caller cannot reach district A's class.
  await assert.rejects(ask(world(), 'S1', '09:30', { district: 'district-b' }), refusal('failed-precondition', 'restroomPassDistrictsDiffer'));
});

test('the strict stamper on its own: a record the district writer hands back without a district is refused (guard 3)', async () => {
  // With stamping off the district writer hands every record back as it was given, without a district. The pass's
  // writer refuses it before any write, whatever the availability check would say (audit two's S03).
  tenancy({ stampNewWrites: false, claimRequired: true });
  const stamp = await store.strictStampFor(teacher());
  const place = { path: 'restroomPassRequests/rp_1', id: 'rp_1' };
  assert.throws(() => stamp(place, { classId: 'C1', studentId: 'S1' }), refusal('failed-precondition'));
  assert.throws(() => stamp(place, { classId: 'C1', studentId: 'S1', district: '' }), refusal('failed-precondition'));
  tenancy(ALL_ON);
  const stamped = (await store.strictStampFor(teacher()))(place, { classId: 'C1', studentId: 'S1' });
  assert.equal(stamped.district, 'district-a');
});

test('a teacher handed a class does not see the passes taken under the teacher before them', async () => {
  const db = world();
  const one = await ask(db, 'S1');
  await decide(db, 'approve', { requestId: one.requestId });
  await decide(db, 'back', { requestId: one.requestId }, '09:40');
  db.docs.set('classes/C1', { ...record(db, 'classes/C1'), teacherOfRecord: OTHER_TEACHER });
  const handedOver = await store.classPasses(db, { auth: teacher(OTHER_TEACHER), teacherEmail: OTHER_TEACHER, classId: 'C1', nowMs: at('09:45') });
  assert.deepEqual(handedOver, { shared: false, passes: [] }, 'design 7.1 (the audit\'s F6): only passes taken under the caller');
  // The new teacher's own passes are theirs.
  const two = await store.decide(db, { auth: teacher(OTHER_TEACHER), teacherEmail: OTHER_TEACHER, classId: 'C1', action: 'givePass', studentId: 'S2', nowMs: at('09:50') });
  await store.decide(db, { auth: teacher(OTHER_TEACHER), teacherEmail: OTHER_TEACHER, classId: 'C1', action: 'back', requestId: two.requestIds[0], nowMs: at('09:55') });
  assert.equal((await store.classPasses(db, { auth: teacher(OTHER_TEACHER), teacherEmail: OTHER_TEACHER, classId: 'C1', nowMs: at('10:00') })).passes.length, 1);
});

test('every record written carries its district', async () => {
  const db = world();
  const first = await ask(db, 'S1');
  await decide(db, 'approve', { requestId: first.requestId });
  await store.saveClassPolicy(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', policy: { enabled: true, weeklyLimit: 3 }, nowMs: at('09:40') });
  await store.setStudentStatus(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', studentId: 'S2', action: 'mark', nowMs: at('09:40') });
  await decide(db, 'givePass', { studentId: 'S3' }, '09:41');
  const written = [...new Set(db.writes)].filter((path) => db.docs.has(path));
  assert.ok(written.length >= 7, written.join(', '));
  written.forEach((path) => assert.equal(db.docs.get(path).district, 'district-a', path));
});

/* ------------------------------------------------------------------ asking and the window */

test('the window is the server\'s clock: asking is refused outside it; Emergency is accepted in every state', async () => {
  const states = [['08:30', 'notInSession'], ['10:45', 'notInSession']];
  for (const [clock, state] of states) {
    const db = world();
    await assert.rejects(ask(db, 'S1', clock), (error) => refusal('failed-precondition', 'restroomPassWindow')(error) && error.details.restroomPassWindow === state);
    const emergency = await ask(db, 'S1', clock, { kind: 'emergency' });
    assert.equal(emergency.ticket.status, 'out', `Emergency at ${clock}`);
  }
  // A closed day, a weekend, a used-up week and a closed class period.
  const saturday = world();
  const out = await store.requestPass(saturday, { auth: student('S1'), studentId: 'S1', kind: 'emergency', nowMs: at('09:30', '2027-01-16') });
  assert.equal(out.window, 'notInSession');
  const closedToday = world({ policy: { today: { dateKey: MONDAY, period: 'Period 2', mode: 'closed' } } });
  await assert.rejects(ask(closedToday, 'S1'), refusal('failed-precondition', 'restroomPassWindow'));
  assert.equal((await ask(closedToday, 'S1', '09:31', { kind: 'emergency' })).ticket.status, 'out');
  const usedUp = world({ extra: { 'restroomPassStudentStatus/C1__S1': { classId: 'C1', studentId: 'S1', district: 'district-a', weekKey: '2027-01-11', usedThisWeek: 2, thisWeek: {} } } });
  await assert.rejects(ask(usedUp, 'S1'), refusal('failed-precondition', 'restroomPassLimit'));
  const emergency = await ask(usedUp, 'S1', '09:31', { kind: 'emergency' });
  assert.equal(emergency.ticket.status, 'out');
  assert.equal(record(usedUp, 'restroomPassStudentStatus/C1__S1').usedThisWeek, 2, 'an Emergency is never counted');
  // Before passes open, a student waits in line; the teacher cannot approve until they open.
  const late = world({ district: 'district-late' });
  const waiting = await store.requestPass(late, { auth: student('S1', 'district-late'), studentId: 'S1', nowMs: at('09:05') });
  assert.equal(waiting.window, 'beforeOpen');
  assert.equal(waiting.ticket.status, 'waiting');
  await assert.rejects(store.decide(late, { auth: teacher(TEACHER, 'district-late'), teacherEmail: TEACHER, classId: 'C1', action: 'approve', requestId: waiting.requestId, nowMs: at('09:10') }), refusal('failed-precondition', 'restroomPassWindow'));
  await store.decide(late, { auth: teacher(TEACHER, 'district-late'), teacherEmail: TEACHER, classId: 'C1', action: 'approve', requestId: waiting.requestId, nowMs: at('09:21') });
  assert.equal(record(late, `restroomPassRequests/${waiting.requestId}`).status, 'out');
});

test('a student has one request open at a time; Emergency is refused only then', async () => {
  const db = world();
  await ask(db, 'S1');
  await assert.rejects(ask(db, 'S1', '09:31'), refusal('already-exists'));
  await assert.rejects(ask(db, 'S1', '09:31', { kind: 'emergency' }), refusal('already-exists'));
  await assert.rejects(ask(db, 'S1', '09:31', { kind: 'other' }), refusal('invalid-argument'));
});

test('two requests at one instant keep one order: the line, the sequence and the board agree', async () => {
  const db = world({ policy: { maxOutAtOnce: 1 } });
  const [first, second, third] = await Promise.all(['S1', 'S2', 'S3'].map((sid) => ask(db, sid, '09:30')));
  const requests = [first, second, third].map(({ requestId }) => record(db, `restroomPassRequests/${requestId}`));
  assert.deepEqual(requests.map((request) => request.sequence).sort(), [1, 2, 3], 'one sequence each, none shared');
  const board = record(db, 'restroomPassBoards/C1');
  const bySequence = [...requests].sort((left, right) => left.sequence - right.sequence).map((request) => request.lineToken);
  assert.deepEqual(board.waiting, bySequence, 'the board\'s line is the order the server took them in');
  assert.equal(board.nextSequence, 3);
  // The board holds tokens and a count: no name, no student id, no time out.
  assert.deepEqual(Object.keys(board).sort(), ['dateKey', 'district', 'maxOutAtOnce', 'nextSequence', 'outCount', 'period', 'updatedAt', 'waiting']);
  assert.ok(!JSON.stringify(board).includes('S1'));
});

/* ------------------------------------------------------------------ the teacher's decisions */

test('Approve spends a pass and checks the limit again; Not now spends nothing; the maximum out is asked about', async () => {
  const db = world({ policy: { weeklyLimit: 1, maxOutAtOnce: 1 } });
  const one = await ask(db, 'S1');
  const two = await ask(db, 'S2');
  await decide(db, 'notNow', { requestId: two.requestId });
  assert.equal(record(db, `restroomPassTickets/${two.requestId}`).status, 'notNow');
  assert.equal(record(db, 'restroomPassStudentStatus/C1__S2').usedThisWeek, 0, 'Not now spends nothing');
  await decide(db, 'approve', { requestId: one.requestId });
  assert.equal(record(db, 'restroomPassStudentStatus/C1__S1').usedThisWeek, 1, 'spent on Approve');
  await assert.rejects(decide(db, 'approve', { requestId: two.requestId }), refusal('failed-precondition', 'restroomPassOverMax'));
  await decide(db, 'approve', { requestId: two.requestId, approveOverMax: true });
  assert.equal(record(db, 'restroomPassBoards/C1').outCount, 1, 'the board never shows more out than the class\'s maximum');
  // Two asked on one pass: the second Approve is refused when the week is used up.
  const twice = world({ policy: { weeklyLimit: 1, maxOutAtOnce: 3 }, extra: { 'restroomPassStudentStatus/C1__S1': { classId: 'C1', studentId: 'S1', district: 'district-a', weekKey: '2027-01-11', usedThisWeek: 0, thisWeek: {} } } });
  const asked = await ask(twice, 'S1');
  twice.docs.set('restroomPassStudentStatus/C1__S1', { ...record(twice, 'restroomPassStudentStatus/C1__S1'), usedThisWeek: 1 });
  await assert.rejects(decide(twice, 'approve', { requestId: asked.requestId }), refusal('failed-precondition', 'restroomPassLimit'));
});

test('Clear and approve next closes the pass and approves the first in line, in one transaction', async () => {
  const db = world({ policy: { maxOutAtOnce: 1 } });
  const one = await ask(db, 'S1', '09:30');
  const two = await ask(db, 'S2', '09:31');
  const three = await ask(db, 'S3', '09:32');
  await decide(db, 'approve', { requestId: one.requestId }, '09:33');
  await store.markBack(db, { studentId: 'S1', requestId: one.requestId, nowMs: at('09:38') });
  const done = await decide(db, 'clearAndApproveNext', { requestId: one.requestId }, '09:40');
  assert.deepEqual(done.requestIds, [one.requestId, two.requestId]);
  const closed = record(db, `restroomPassRequests/${one.requestId}`);
  assert.equal(closed.status, 'back');
  assert.equal(closed.outSeconds, 5 * 60, 'the student\'s own press is the time back');
  assert.equal(record(db, `restroomPassRequests/${two.requestId}`).status, 'out');
  assert.equal(record(db, `restroomPassRequests/${three.requestId}`).status, 'waiting');
  const board = record(db, 'restroomPassBoards/C1');
  assert.equal(board.outCount, 1);
  assert.deepEqual(board.waiting, [record(db, `restroomPassRequests/${three.requestId}`).lineToken]);
});

test('only the class\'s current teacher decides; a pass handed over mid-way is cleared by the new teacher', async () => {
  const db = world();
  const one = await ask(db, 'S1');
  await decide(db, 'approve', { requestId: one.requestId });
  await assert.rejects(store.decide(db, { auth: teacher(OTHER_TEACHER), teacherEmail: OTHER_TEACHER, classId: 'C1', action: 'back', requestId: one.requestId, nowMs: at('09:40') }), refusal('permission-denied'));
  db.docs.set('classes/C1', { ...record(db, 'classes/C1'), teacherOfRecord: OTHER_TEACHER });
  await store.decide(db, { auth: teacher(OTHER_TEACHER), teacherEmail: OTHER_TEACHER, classId: 'C1', action: 'back', requestId: one.requestId, nowMs: at('09:40') });
  assert.equal(record(db, `restroomPassRequests/${one.requestId}`).clearedBy, OTHER_TEACHER);
});

test('Give a pass records an in-person ask, never blocked by the window or the limit, and counts only when chosen', async () => {
  const db = world({ policy: { weeklyLimit: 1 }, extra: { 'restroomPassStudentStatus/C1__S1': { classId: 'C1', studentId: 'S1', district: 'district-a', weekKey: '2027-01-11', usedThisWeek: 1, thisWeek: {} } } });
  const given = await decide(db, 'givePass', { studentId: 'S1' }, '10:45');
  assert.equal(record(db, `restroomPassRequests/${given.requestIds[0]}`).kind, 'teacherGiven');
  assert.equal(record(db, 'restroomPassStudentStatus/C1__S1').usedThisWeek, 1, 'not counted unless chosen');
  const counted = world();
  const chosen = await decide(counted, 'givePass', { studentId: 'S2', countToLimit: true });
  assert.equal(record(counted, 'restroomPassStudentStatus/C1__S2').usedThisWeek, 1);
  await assert.rejects(decide(counted, 'givePass', { studentId: 'S2' }), refusal('already-exists'));
  await assert.rejects(decide(counted, 'givePass', { studentId: 'nobody' }), (error) => error instanceof store.RestroomPassRefusal);
  // A pass recorded by mistake is deleted, and its count given back.
  await decide(counted, 'back', { requestId: chosen.requestIds[0] }, '09:50');
  await store.setStudentStatus(counted, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', studentId: 'S2', action: 'removeRecord', requestId: chosen.requestIds[0], nowMs: at('09:55') });
  assert.equal(counted.docs.has(`restroomPassRequests/${chosen.requestIds[0]}`), false);
  assert.equal(record(counted, 'restroomPassStudentStatus/C1__S2').usedThisWeek, 0);
});

/* ------------------------------------------------------------------ the mark */

test('a marked and an unmarked student\'s answers are identical (functions 1, 5 and 9); the mark changes only what is counted', async () => {
  // The unmarked student is in a class with no limit; the marked one in a class with a limit. Same answers.
  const plain = world({ policy: { weeklyLimit: null } });
  const marked = world({ policy: { weeklyLimit: 2 }, marks: ['S1'] });
  const stateOf = (db) => store.studentState(db, { auth: student('S1'), studentId: 'S1', nowMs: at('09:30') });
  assert.deepEqual(await stateOf(marked), await stateOf(plain), 'the state before asking');
  const plainAsk = await ask(plain, 'S1');
  const markedAsk = await ask(marked, 'S1');
  // A marked student goes at once while passes are open; the ticket's shape is the same as anyone's.
  assert.deepEqual(Object.keys(markedAsk.ticket).sort(), Object.keys(plainAsk.ticket).sort());
  assert.equal(markedAsk.ticket.status, 'out');
  await decide(plain, 'approve', { requestId: plainAsk.requestId });
  for (const db of [plain, marked]) {
    const requestId = db === plain ? plainAsk.requestId : markedAsk.requestId;
    await store.markBack(db, { studentId: 'S1', requestId, nowMs: at('09:40') });
    await decide(db, 'clear', { requestId }, '09:41');
  }
  const strip = (answer) => JSON.parse(JSON.stringify(answer).replace(/"start":"[^"]+"/g, '"start":"T"').replace(/"minutes":\d+/g, '"minutes":0'));
  const mine = (db) => store.myPasses(db, { auth: student('S1'), studentId: 'S1', nowMs: at('09:45') });
  assert.deepEqual(strip(await mine(marked)), strip(await mine(plain)), 'function 5');
  const theirs = (db) => store.classPasses(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', nowMs: at('09:45') });
  assert.deepEqual(strip(await theirs(marked)), strip(await theirs(plain)), 'function 9');
  assert.deepEqual(strip(await stateOf(marked)), strip(await stateOf(plain)), 'function 1, after a pass');
  // Nothing anyone reads names the mark.
  for (const answer of [await mine(marked), await theirs(marked), await stateOf(marked)]) assert.doesNotMatch(JSON.stringify(answer), /mark|noLimit|count|tier/i);
  // What the mark changes: nothing was counted.
  assert.equal(record(marked, 'restroomPassStudentStatus/C1__S1').usedThisWeek, 0);
  // A marked student who asks before passes open waits in line, and is not counted when approved.
  const late = world({ district: 'district-late', marks: ['S1'] });
  const waiting = await store.requestPass(late, { auth: student('S1', 'district-late'), studentId: 'S1', nowMs: at('09:05') });
  assert.equal(waiting.ticket.status, 'waiting');
  await store.decide(late, { auth: teacher(TEACHER, 'district-late'), teacherEmail: TEACHER, classId: 'C1', action: 'approve', requestId: waiting.requestId, nowMs: at('09:21') });
  assert.equal(record(late, 'restroomPassStudentStatus/C1__S1').usedThisWeek, 0);
});

test('the mark is set and confirmed with no reason, and removed; only for a student of the class', async () => {
  const db = world();
  const set = (action, sid = 'S2', email = TEACHER) => store.setStudentStatus(db, { auth: teacher(email), teacherEmail: email, classId: 'C1', studentId: sid, action, nowMs: at('09:30') });
  await set('mark');
  const mark = record(db, 'restroomPassMarks/C1__S2');
  assert.deepEqual(Object.keys(mark).sort(), ['classId', 'confirmedForYear', 'district', 'flaggedNotInClassAt', 'setAt', 'setBy', 'studentId']);
  await set('confirmMark');
  assert.equal(record(db, 'restroomPassMarks/C1__S2').setAt, mark.setAt, 'confirming keeps when it was set');
  await assert.rejects(set('mark', 'S2', OTHER_TEACHER), refusal('permission-denied'));
  await assert.rejects(set('mark', 'nobody'), refusal('not-found'));
  await assert.rejects(set('explain'), refusal('invalid-argument'));
  await set('unmark');
  assert.equal(db.docs.has('restroomPassMarks/C1__S2'), false);
});

/* ------------------------------------------------------------------ history */

test('a class\'s history is its teacher\'s, or a teacher\'s it is shared with until a date', async () => {
  const db = world({ extra: { 'restroomPassShares/share-1': { district: 'district-a', classId: 'C1', teacherEmail: OTHER_TEACHER, endsOn: '2027-01-31', grantedAt: '2027-01-04T15:00:00.000Z' } } });
  const one = await ask(db, 'S1');
  await decide(db, 'approve', { requestId: one.requestId });
  await decide(db, 'back', { requestId: one.requestId }, '09:40');
  const own = await store.classPasses(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', nowMs: at('09:45') });
  assert.equal(own.passes.length, 1);
  assert.deepEqual(Object.keys(own.passes[0]).sort(), ['date', 'end', 'kind', 'minutes', 'period', 'start', 'studentName']);
  assert.equal(own.passes[0].studentName, 'Ada Lovelace', 'the roster row\'s name, as every teacher screen shows it');
  const shared = await store.classPasses(db, { auth: teacher(OTHER_TEACHER), teacherEmail: OTHER_TEACHER, classId: 'C1', nowMs: at('09:45') });
  assert.equal(shared.shared, true);
  assert.equal(shared.passes.length, 1);
  await assert.rejects(store.classPasses(db, { auth: teacher(OTHER_TEACHER), teacherEmail: OTHER_TEACHER, classId: 'C1', nowMs: at('09:45', '2027-02-01') }), refusal('permission-denied'));
  await assert.rejects(store.classPasses(db, { auth: teacher('stranger@example.org'), teacherEmail: 'stranger@example.org', classId: 'C1', nowMs: at('09:45') }), refusal('permission-denied'));
  // A district B caller reads none of district A's passes, even naming the class.
  const asB = await store.classPasses(db, { auth: teacher(TEACHER, 'district-b'), teacherEmail: TEACHER, classId: 'C1', nowMs: at('09:45') });
  assert.deepEqual(asB.passes, []);
  assert.deepEqual(await store.myPasses(db, { auth: student('S1', 'district-b'), studentId: 'S1', nowMs: at('09:45') }), []);
});

/* ------------------------------------------------------------------ the nightly job */

const passOn = (district, studentId, requestedAt, extra = {}) => ({
  classId: 'C1', studentId, district, teacherEmail: TEACHER, requestedAt, approvedAt: requestedAt, dateKey: requestedAt.slice(0, 10),
  status: 'back', open: false, kind: 'regular', ...extra,
});

// EVERY RECORD THE BROWSER MAY READ CARRIES ITS DISTRICT FROM ITS FIRST WRITE (the owner's condition; the lead's
// ruling that the rules compare the reader's district with the record's for these collections, build step 4).
test('every pass record a browser may read carries its district from its first write, through every writer', async () => {
  const db = world({ policy: { maxOutAtOnce: 3 }, extra: {} });
  delete db.docs.get('restroomPassClassPolicies/C1').district;
  // The class's settings, written again by its teacher: the writer stamps it.
  await store.saveClassPolicy(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', policy: { enabled: true, maxOutAtOnce: 3, weeklyLimit: 2 }, nowMs: at('09:20') });
  const one = await ask(db, 'S1');
  const two = await ask(db, 'S2');
  await ask(db, 'S3', '09:31', { kind: 'emergency' });
  await decide(db, 'approve', { requestId: one.requestId });
  await decide(db, 'notNow', { requestId: two.requestId });
  await store.markBack(db, { studentId: 'S1', requestId: one.requestId, nowMs: at('09:40') });
  await decide(db, 'clearAndApproveNext', { requestId: one.requestId }, '09:41');
  await store.setStudentStatus(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', studentId: 'S1', action: 'mark', nowMs: at('09:42') });
  await store.tidyDistrict(db, { district: 'district-a', nowMs: at('02:41', '2027-01-12') });
  for (const collection of ['restroomPassClassPolicies', 'restroomPassBoards', 'restroomPassStudentStatus', 'restroomPassMarks', 'restroomPassRequests', 'restroomPassTickets']) {
    const records = [...db.docs.entries()].filter(([path]) => path.startsWith(`${collection}/`));
    if (collection !== 'restroomPassTickets') assert.ok(records.length > 0, `${collection}: written in this day`);
    for (const [path, record] of records) assert.equal(record.district, 'district-a', path);
  }
});

// T4 (the owner's yes of 2026-12-18): the teacher's answer names the school year the marks are confirmed for, the
// one the server writes when the teacher confirms a mark, so "Still applies?" asks exactly the server's question.
test('T4: the teacher\'s answer names the marks\' school year, the one confirmMark writes; off and the student\'s answer unchanged', async () => {
  for (const [label, nowMs, year] of [['January', at('09:30'), '2026-07-01'], ['the day before the summer date', zonedMoment('2027-06-30', '12:00', CHICAGO), '2026-07-01'], ['the summer date', zonedMoment('2027-07-01', '12:00', CHICAGO), '2027-07-01']]) {
    const db = world();
    const answer = await store.teacherState(db, { auth: teacher(), teacherEmail: TEACHER, nowMs });
    assert.deepEqual(answer, { on: true, classes: ['C1'], classStates: [c1State()], allowed: ALLOWED_A, at: iso(nowMs), schoolYear: year }, label);
    // The same moment, the mark confirmed: the year written is the year the answer names.
    await store.setStudentStatus(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', studentId: 'S1', action: 'confirmMark', nowMs });
    assert.equal(record(db, 'restroomPassMarks/C1__S1').confirmedForYear, answer.schoolYear, label);
  }
  // The class turned off: no class on, so no year; the class may be turned on again, so T1 to T3 stay (the form).
  const off = world({ policy: { enabled: false } });
  assert.deepEqual(await store.teacherState(off, { auth: teacher(), teacherEmail: TEACHER, nowMs: at('09:30') }), {
    on: false, classes: [], classStates: [c1State({ enabled: false })], allowed: ALLOWED_A, at: iso(at('09:30')),
  });
  // The student's answer is unchanged: no year in it.
  assert.equal('schoolYear' in await store.studentState(world(), { auth: student('S1'), studentId: 'S1', nowMs: at('09:30') }), false);
});

// THE DISTRICT'S OWN SWITCH TURNED OFF WITH PASSES OPEN (the lane's turning-on page, "the way back"; the lead's ask of
// 2026-12-18). districtFeatureGate.test.mjs holds that the closing callables get past the switch; this holds what
// they then do, in the store, with the district's own switch off: nobody is left in line or out.
const SWITCHED_OFF = Object.freeze({ ...PROFILES, 'district-a': { name: 'District A', shortName: 'A', state: 'TX', settings: { timeZone: CHICAGO } } });
const requestCount = (db) => [...db.docs.keys()].filter((path) => path.startsWith('restroomPassRequests/')).length;

test('with the district\'s own switch off, every closing action still works, and a student out with no card is sent Back by the teacher', async () => {
  const db = world({ policy: { maxOutAtOnce: 3 } });
  const waiting = await ask(db, 'S1');
  const out = await ask(db, 'S2');
  const claimed = await ask(db, 'S3');
  await decide(db, 'approve', { requestId: out.requestId });
  await decide(db, 'approve', { requestId: claimed.requestId });
  await store.markBack(db, { studentId: 'S3', requestId: claimed.requestId, nowMs: at('09:36') });
  standInDistrictProfilesForTest(SWITCHED_OFF);
  try {
    const before = requestCount(db);
    // The screens' question answers "off": the student's card is gone at the next Home.
    assert.deepEqual(await store.studentState(db, { auth: student('S2'), studentId: 'S2', nowMs: at('09:40') }), { on: false });
    // Nothing starts.
    await assert.rejects(decide(db, 'givePass', { studentId: 'S1' }, '09:40'), refusal('failed-precondition', 'restroomPassUnavailable'));
    // The student in line leaves it.
    await store.leaveLine(db, { studentId: 'S1', requestId: waiting.requestId, nowMs: at('09:41') });
    assert.equal(record(db, `restroomPassRequests/${waiting.requestId}`).status, 'left');
    assert.equal(db.docs.has(`restroomPassTickets/${waiting.requestId}`), false);
    // Not back yet, then Back, for the student who had pressed "I'm back".
    await decide(db, 'notBackYet', { requestId: claimed.requestId }, '09:42');
    assert.equal(record(db, `restroomPassRequests/${claimed.requestId}`).status, 'out');
    await store.markBack(db, { studentId: 'S3', requestId: claimed.requestId, nowMs: at('09:43') });
    await decide(db, 'clear', { requestId: claimed.requestId }, '09:44');
    // The student out whose card is gone: the teacher presses Back.
    await decide(db, 'back', { requestId: out.requestId }, '09:45');
    for (const id of [out.requestId, claimed.requestId]) {
      assert.equal(record(db, `restroomPassRequests/${id}`).open, false, id);
      assert.equal(db.docs.has(`restroomPassTickets/${id}`), false, id);
    }
    assert.equal(record(db, 'restroomPassBoards/C1').outCount, 0);
    assert.deepEqual(record(db, 'restroomPassBoards/C1').waiting, []);
    assert.equal(requestCount(db), before, 'no pass record was created with the switch off');
  } finally {
    standInDistrictProfilesForTest(PROFILES);
  }
});

test('with the district\'s own switch off, a pass nobody closed is closed by the nightly job as not marked back', async () => {
  const db = world();
  const out = await ask(db, 'S1');
  await decide(db, 'approve', { requestId: out.requestId });
  standInDistrictProfilesForTest(SWITCHED_OFF);
  try {
    assert.deepEqual(await store.studentState(db, { auth: student('S1'), studentId: 'S1', nowMs: at('09:40') }), { on: false });
    // The nightly job runs for the district with its pass off (districtFeatureGate.mjs exempts it).
    const night = await store.tidyDistrict(db, { district: 'district-a', nowMs: at('02:41', '2027-01-12') });
    assert.equal(night.closed, 1);
    assert.equal(record(db, `restroomPassRequests/${out.requestId}`).status, 'notMarkedBack');
    assert.equal(record(db, `restroomPassRequests/${out.requestId}`).open, false);
    assert.equal(db.docs.has(`restroomPassTickets/${out.requestId}`), false);
    assert.equal(record(db, 'restroomPassBoards/C1').outCount, 0);
  } finally {
    standInDistrictProfilesForTest(PROFILES);
  }
});

// "CLOSED AT THE BELL" AS IT IS TODAY (S18 and S27 are not reachable; the proposal is
// docs/plans/2026-12-18-restroom-pass-closed-at-the-bell-proposal.md, audit three's point 3). These pin today's
// behaviour, so the proposal's change shows as a deliberate change of these tests: nothing closes a waiting request
// when passes stop; Approve refuses it; the nightly job closes it.
const waitingStill = async (db, requestId, nowMs, label) => {
  const state = await store.studentState(db, { auth: student('S1'), studentId: 'S1', nowMs });
  assert.equal(state.requestId, requestId, label);
  assert.equal(state.ticket.status, 'waiting', label);
  assert.equal(record(db, `restroomPassRequests/${requestId}`).open, true, label);
  return state;
};

test('today: a request waiting when the period ends stays waiting (notInSession, a weekend), Approve refuses it, and the nightly job closes it', async () => {
  const db = world();
  const asked = await ask(db, 'S1', '09:30');
  assert.equal((await waitingStill(db, asked.requestId, at('10:31'), 'after the period')).window, 'notInSession');
  await assert.rejects(decide(db, 'approve', { requestId: asked.requestId }, '10:31'), refusal('failed-precondition'));
  assert.equal(record(db, `restroomPassRequests/${asked.requestId}`).status, 'waiting');
  // The same evening the job leaves today's requests alone.
  assert.equal((await store.tidyDistrict(db, { district: 'district-a', nowMs: at('20:00') })).closed, 0);
  // A weekend: still the student's waiting request until a night closes it.
  assert.equal((await waitingStill(db, asked.requestId, at('09:30', '2027-01-16'), 'Saturday')).window, 'notInSession');
  await store.tidyDistrict(db, { district: 'district-a', nowMs: at('02:41', '2027-01-12') });
  assert.equal(record(db, `restroomPassRequests/${asked.requestId}`).status, 'closedAtBell');
  assert.equal(db.docs.has(`restroomPassTickets/${asked.requestId}`), false);
});

test('today: a request waiting into the last no-pass minutes (afterClose) stays waiting, and Approve refuses it', async () => {
  standInDistrictProfilesForTest({ ...PROFILES, 'district-a': { ...PROFILES['district-a'], settings: { timeZone: CHICAGO, restroomPass: { schoolsOn: 'all', noPassEndMinutes: 20 } } } });
  try {
    const db = world();
    const asked = await ask(db, 'S1', '09:30');
    assert.equal((await waitingStill(db, asked.requestId, at('10:15'), 'afterClose')).window, 'afterClose');
    await assert.rejects(decide(db, 'approve', { requestId: asked.requestId }, '10:15'), refusal('failed-precondition'));
  } finally {
    standInDistrictProfilesForTest(PROFILES);
  }
});

test('today: when the bell times are unknown (timesUnknown) nothing closes, and Approve is allowed', async () => {
  const friday = '2027-01-15';
  const db = world();
  const asked = await store.requestPass(db, { auth: student('S1'), studentId: 'S1', nowMs: at('09:30', friday) });
  assert.equal((await waitingStill(db, asked.requestId, at('11:30', friday), 'timesUnknown, after the usual end')).window, 'timesUnknown');
  await store.decide(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', action: 'approve', requestId: asked.requestId, nowMs: at('11:31', friday) });
  assert.equal(record(db, `restroomPassRequests/${asked.requestId}`).status, 'out');
});

test('today: a class turned off while a student waits answers "off" to the student, and the nightly job closes the request', async () => {
  const db = world();
  const asked = await ask(db, 'S1', '09:30');
  await store.saveClassPolicy(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', policy: { enabled: false }, nowMs: at('09:35') });
  assert.deepEqual(await store.studentState(db, { auth: student('S1'), studentId: 'S1', nowMs: at('09:36') }), { on: false });
  assert.equal(record(db, `restroomPassRequests/${asked.requestId}`).open, true, 'not closed by the class turning off');
  await store.tidyDistrict(db, { district: 'district-a', nowMs: at('02:41', '2027-01-12') });
  assert.equal(record(db, `restroomPassRequests/${asked.requestId}`).status, 'closedAtBell');
});

test('the nightly job closes what an earlier day left open, and only its own district\'s', async () => {
  const db = world({ policy: { maxOutAtOnce: 3 } });
  const one = await ask(db, 'S1');
  const two = await ask(db, 'S2');
  await decide(db, 'approve', { requestId: two.requestId });
  db.docs.set('restroomPassRequests/b-open', passOn('district-b', 'S9', '2027-01-11T15:00:00.000Z', { classId: 'CB', status: 'out', open: true }));
  // The same evening: nothing from today is closed.
  assert.equal((await store.tidyDistrict(db, { district: 'district-a', nowMs: at('20:00') })).closed, 0);
  const night = await store.tidyDistrict(db, { district: 'district-a', nowMs: at('02:41', '2027-01-12') });
  assert.equal(night.closed, 2);
  assert.equal(record(db, `restroomPassRequests/${one.requestId}`).status, 'closedAtBell');
  assert.equal(record(db, `restroomPassRequests/${two.requestId}`).status, 'notMarkedBack');
  assert.equal(db.docs.has(`restroomPassTickets/${one.requestId}`), false);
  assert.equal(record(db, 'restroomPassBoards/C1').outCount, 0);
  assert.equal(record(db, 'restroomPassRequests/b-open').open, true, 'district B\'s pass is district B\'s night');
});

for (const [district, timeZone] of [['district-a', CHICAGO], ['district-b', HONOLULU]]) {
  test(`retention: the school year's records are deleted on its summer date in the district's own zone, not before (${timeZone})`, async () => {
    const seed = {
      'restroomPassRequests/old': passOn(district, 'S1', '2027-05-20T15:00:00.000Z'),
      'restroomPassRequests/new': passOn(district, 'S1', '2027-08-20T15:00:00.000Z'),
      'restroomPassRequests/other': passOn(district === 'district-a' ? 'district-b' : 'district-a', 'S1', '2027-05-20T15:00:00.000Z'),
      'restroomPassStudentStatus/C1__S1': { classId: 'C1', studentId: 'S1', district, updatedAt: '2027-05-20T15:00:00.000Z' },
      'restroomPassShares/s1': { classId: 'C1', district, teacherEmail: OTHER_TEACHER, endsOn: '2027-05-30', grantedAt: '2027-05-01T15:00:00.000Z' },
      'restroomPassMarks/C1__S1': { classId: 'C1', studentId: 'S1', district, setAt: '2026-09-01T15:00:00.000Z' },
    };
    const db = world({ district, extra: seed });
    // A minute before midnight on 30 June in the district's zone: nothing is deleted.
    const before = await store.tidyDistrict(db, { district, nowMs: zonedMoment('2027-06-30', '23:59', timeZone) });
    assert.deepEqual(before.deleted, { requests: 0, status: 0, shares: 0 });
    // Midnight on 1 July there: the year's records go; the other district's stay; the mark stays.
    const after = await store.tidyDistrict(db, { district, nowMs: zonedMoment('2027-07-01', '00:01', timeZone) });
    assert.deepEqual(after.deleted, { requests: 1, status: 1, shares: 1 });
    assert.equal(db.docs.has('restroomPassRequests/old'), false);
    assert.equal(db.docs.has('restroomPassRequests/new'), true);
    assert.equal(db.docs.has('restroomPassRequests/other'), true, 'another district\'s records are its own night\'s');
    assert.equal(db.docs.has('restroomPassMarks/C1__S1'), true, 'the mark survives retention');
  });
}

test('retention runs with the pass, stamping and the claim check off', async () => {
  tenancy({ stampNewWrites: false, claimRequired: false });
  const db = world({ extra: { 'restroomPassRequests/old': passOn('district-a', 'S1', '2026-05-20T15:00:00.000Z') } });
  const report = await store.tidyDistrict(db, { district: 'district-a', nowMs: at('02:41', '2027-01-12') });
  assert.equal(report.deleted.requests, 1);
});

test('a mark whose student has left the class is flagged first, and deleted only after 14 days out', async () => {
  const db = world({ marks: ['S1'] });
  db.docs.set('grades/S1', { classId: 'C2', studentName: 'Ada', district: 'district-a' });
  const first = await store.tidyDistrict(db, { district: 'district-a', nowMs: at('02:41', '2027-01-12') });
  assert.equal(first.marksFlagged, 1);
  assert.ok(record(db, 'restroomPassMarks/C1__S1').flaggedNotInClassAt);
  await store.tidyDistrict(db, { district: 'district-a', nowMs: at('02:41', '2027-01-25') });
  assert.equal(db.docs.has('restroomPassMarks/C1__S1'), true, 'thirteen days: kept');
  // Back in the class: the flag clears.
  db.docs.set('grades/S1', { classId: 'C1', studentName: 'Ada', district: 'district-a' });
  await store.tidyDistrict(db, { district: 'district-a', nowMs: at('02:41', '2027-01-25') });
  assert.equal(record(db, 'restroomPassMarks/C1__S1').flaggedNotInClassAt, null);
  db.docs.set('grades/S1', { classId: 'C2', studentName: 'Ada', district: 'district-a' });
  await store.tidyDistrict(db, { district: 'district-a', nowMs: at('02:41', '2027-01-26') });
  const gone = await store.tidyDistrict(db, { district: 'district-a', nowMs: at('02:41', '2027-02-09') });
  assert.equal(gone.marksDeleted, 1);
  assert.equal(db.docs.has('restroomPassMarks/C1__S1'), false);
});

test('the nightly job writes nothing where there is no pass record, whatever the switches (today, everywhere)', async () => {
  for (const switches of [ALL_ON, { stampNewWrites: false, claimRequired: false }]) {
    tenancy(switches);
    const db = world();
    const report = await store.tidyDistrict(db, { district: 'district-a', nowMs: at('02:41', '2027-07-02') });
    assert.deepEqual(report, { district: 'district-a', closed: 0, deleted: { requests: 0, status: 0, shares: 0 }, marksFlagged: 0, marksDeleted: 0 });
    assert.deepEqual(db.writes, [], JSON.stringify(switches));
  }
});

test('the nightly job runs only as one district\'s pass, never the current district by default', async () => {
  await assert.rejects(store.tidyThisDistrictsPass(world()), /only as one district's pass/);
});

/* ------------------------------------------------------------------ the class's settings */

test('a class\'s settings: its teacher only, within the district\'s bounds', async () => {
  const db = world();
  await assert.rejects(store.saveClassPolicy(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', policy: { enabled: true, sneaky: 'x' } }), refusal('invalid-argument'), 'a setting the pass does not have');
  const saved = await store.saveClassPolicy(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', policy: { enabled: true, weeklyLimit: 4, maxOutAtOnce: 2 }, nowMs: at('09:30') });
  assert.deepEqual(saved.policy, { enabled: true, weeklyLimit: 4, maxOutAtOnce: 2 });
  await assert.rejects(store.saveClassPolicy(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', policy: { enabled: true, maxOutAtOnce: 9 } }), refusal('invalid-argument'));
  await assert.rejects(store.saveClassPolicy(db, { auth: teacher(OTHER_TEACHER), teacherEmail: OTHER_TEACHER, classId: 'C1', policy: { enabled: true } }), refusal('permission-denied'));
  assert.deepEqual(await store.teacherState(db, { auth: teacher(), teacherEmail: TEACHER, nowMs: at('09:30') }), {
    on: true, classes: ['C1'], classStates: [c1State({ weeklyLimit: 4, maxOutAtOnce: 2 })], allowed: ALLOWED_A, at: iso(at('09:30')), schoolYear: '2026-07-01',
  });
  await store.saveClassPolicy(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', policy: { enabled: false }, nowMs: at('09:31') });
  // Off, and saved with only the switch: the district's own values (no weekly limit by default, one out at once).
  assert.deepEqual(await store.teacherState(db, { auth: teacher(), teacherEmail: TEACHER, nowMs: at('09:32') }), {
    on: false, classes: [], classStates: [c1State({ enabled: false, weeklyLimit: null })], allowed: ALLOWED_A, at: iso(at('09:32')),
  });
  await assert.rejects(ask(db, 'S1'), refusal('failed-precondition', 'restroomPassClassOff'));
  assert.deepEqual(await store.studentState(db, { auth: student('S1'), studentId: 'S1', nowMs: at('09:30') }), { on: false });
});

/* ------------------------------------------------------------------ T1 to T3: the teacher's answer for the class settings */

// The owner's yes of 2026-12-18 ("All four T1 to T4"): the teacher's restroomPassState answer only. A teacher learns
// only about their own classes and their own district's pass rules, never a student's data; off is today's answer.
const SCHOOL_ON = 'sch-000000000001';
const SCHOOL_OFF = 'sch-000000000002';
const sWorld = () => world({
  district: 'district-s',
  policy: { enabled: true, weeklyLimit: null },
  marks: ['S1'],
  extra: {
    'classes/C2': { teacherOfRecord: TEACHER, school: SCHOOL_ON, period: 'Period 3', district: 'district-s' },
    'restroomPassClassPolicies/C2': { classId: 'C2', enabled: true, passTiers: true, weeklyLimit: null, district: 'district-s' },
    'classes/C3': { teacherOfRecord: TEACHER, school: SCHOOL_OFF, period: 'Period 4', district: 'district-s' },
    'classes/C4': { teacherOfRecord: TEACHER, school: SCHOOL_ON, period: 'Period 6', district: 'district-b' },
    'restroomPassClassPolicies/C4': { classId: 'C4', enabled: true, district: 'district-b' },
    'classes/C5': { teacherOfRecord: OTHER_TEACHER, school: SCHOOL_ON, period: 'Period 7', district: 'district-s' },
    'restroomPassClassPolicies/C5': { classId: 'C5', enabled: true, district: 'district-s' },
    // Saved when the district allowed a weekly limit; it no longer does.
    'classes/C6': { teacherOfRecord: TEACHER, school: SCHOOL_ON, period: 'Period 8', district: 'district-s' },
    'restroomPassClassPolicies/C6': { classId: 'C6', enabled: true, weeklyLimit: 3, district: 'district-s' },
    'classes/C7': { teacherOfRecord: TEACHER, school: SCHOOL_ON, period: 'Period 1' },
  },
});
const S_DEFAULTS = { enabled: false, weeklyLimit: null, maxOutAtOnce: 1, reminderMinutes: 5, longAbsenceMinutes: 10, nudgeWaiting: false, passTiers: false, today: null };

test('T1 to T3: the teacher\'s answer names each of their own classes in their district, the district\'s pass rules and the server\'s time', async () => {
  const nowMs = at('09:30');
  const answer = await store.teacherState(sWorld(), { auth: teacher(TEACHER, 'district-s'), teacherEmail: TEACHER, nowMs });
  assert.deepEqual(answer, {
    on: true,
    classes: ['C2'],
    classStates: [
      { classId: 'C1', enabled: false, mayTurnOn: false, why: 'The restroom pass is not on for this school.', policy: { ...S_DEFAULTS, enabled: true } },
      { classId: 'C2', enabled: true, mayTurnOn: true, why: null, policy: { ...S_DEFAULTS, enabled: true, passTiers: true } },
      { classId: 'C3', enabled: false, mayTurnOn: false, why: 'The restroom pass is not on for this school.', policy: S_DEFAULTS },
      { classId: 'C6', enabled: false, mayTurnOn: true, why: 'The district\'s pass rules changed. Choose this class\'s settings again to turn it on.', policy: S_DEFAULTS },
    ],
    allowed: {
      weeklyLimitAllowed: false, passTiersAllowed: true,
      bounds: { weeklyLimit: [1, 10], maxOutAtOnce: [1, 5], reminderMinutes: [3, 10], longAbsenceMinutes: [8, 20] },
      noPassStartMinutes: 5, noPassEndMinutes: 0, noPassPeriods: ['Period 5'],
    },
    at: iso(nowMs),
    schoolYear: '2026-07-01',
  });
  // Never another teacher's class (C5), another district's (C4) or a class with no district (C7).
  const named = JSON.stringify(answer);
  for (const classId of ['C4', 'C5', 'C7']) assert.equal(named.includes(`"${classId}"`), false, classId);
  // Never a student's data: no student id, name or mark, though S1 is marked and all three are in C1.
  for (const fact of ['S1', 'S2', 'S3', 'Ada', 'Lovelace', 'Okafor', 'Young', 'no limits', 'mark']) assert.equal(named.includes(fact), false, fact);
});

test('T1 to T3: the key sets of the teacher\'s answer are pinned; the student\'s answer is unchanged', async () => {
  const answer = await store.teacherState(sWorld(), { auth: teacher(TEACHER, 'district-s'), teacherEmail: TEACHER, nowMs: at('09:30') });
  assert.deepEqual(Object.keys(answer).sort(), ['allowed', 'at', 'classStates', 'classes', 'on', 'schoolYear']);
  for (const state of answer.classStates) {
    assert.deepEqual(Object.keys(state).sort(), ['classId', 'enabled', 'mayTurnOn', 'policy', 'why'], state.classId);
    assert.deepEqual(Object.keys(state.policy).sort(), ['enabled', 'longAbsenceMinutes', 'maxOutAtOnce', 'nudgeWaiting', 'passTiers', 'reminderMinutes', 'today', 'weeklyLimit'], state.classId);
  }
  assert.deepEqual(Object.keys(answer.allowed).sort(), ['bounds', 'noPassEndMinutes', 'noPassPeriods', 'noPassStartMinutes', 'passTiersAllowed', 'weeklyLimitAllowed']);
  assert.deepEqual(Object.keys(answer.allowed.bounds).sort(), ['longAbsenceMinutes', 'maxOutAtOnce', 'reminderMinutes', 'weeklyLimit']);
  // With no class on: the same, without the school year.
  const off = await store.teacherState(world({ policy: { enabled: false } }), { auth: teacher(), teacherEmail: TEACHER, nowMs: at('09:30') });
  assert.deepEqual(Object.keys(off).sort(), ['allowed', 'at', 'classStates', 'classes', 'on']);
  // The student's answer: exactly the keys it had before T1 to T4 (plain, in a class with a weekly limit).
  const studentAnswer = await store.studentState(world(), { auth: student('S1'), studentId: 'S1', nowMs: at('09:30') });
  assert.deepEqual(Object.keys(studentAnswer).sort(), [
    'at', 'classId', 'closesAt', 'endsAt', 'nextWeekStarts', 'noPassEndMinutes', 'noPassStartMinutes', 'on', 'opensAt', 'passesLeftThisWeek', 'waiting', 'weeklyLimit', 'window',
  ]);
  for (const key of ['classStates', 'allowed', 'schoolYear']) assert.equal(key in studentAnswer, false, key);
});

test('T1 to T3: another teacher, or a teacher of another district, learns nothing of these classes; off is today\'s answer', async () => {
  const db = sWorld();
  // The other teacher of the district: only their own class (C5), never C1, C2, C3 or C6.
  const other = await store.teacherState(db, { auth: teacher(OTHER_TEACHER, 'district-s'), teacherEmail: OTHER_TEACHER, nowMs: at('09:30') });
  assert.deepEqual(other.classStates.map((state) => state.classId), ['C5']);
  // The same teacher signed in to another district: only that district's class (C4), never a district-s class or its rules.
  const elsewhere = await store.teacherState(db, { auth: teacher(TEACHER, 'district-b'), teacherEmail: TEACHER, nowMs: at('09:30') });
  assert.deepEqual(elsewhere.classStates.map((state) => state.classId), ['C4']);
  assert.equal(elsewhere.allowed.noPassStartMinutes, 0);
  // A teacher of another district with no class there: today's answer, exactly.
  assert.deepEqual(await store.teacherState(world(), { auth: teacher(TEACHER, 'district-b'), teacherEmail: TEACHER, nowMs: at('09:30') }), { on: false, classes: [] });
  // A teacher with no class at all: today's answer.
  assert.deepEqual(await store.teacherState(world(), { auth: teacher(OTHER_TEACHER), teacherEmail: OTHER_TEACHER, nowMs: at('09:30') }), { on: false, classes: [] });
  // None of the teacher's classes may be turned on (their schools are not on): today's answer.
  const noSchool = world({ district: 'district-s' });
  assert.deepEqual(await store.teacherState(noSchool, { auth: teacher(TEACHER, 'district-s'), teacherEmail: TEACHER, nowMs: at('09:30') }), { on: false, classes: [] });
  // The district's pass unavailable (stamping off): today's answer.
  tenancy({ stampNewWrites: false, claimRequired: true });
  assert.deepEqual(await store.teacherState(db, { auth: teacher(TEACHER, 'district-s'), teacherEmail: TEACHER, nowMs: at('09:30') }), { on: false, classes: [] });
});

test('T2: the form offers only what the server accepts: each class\'s settings save back unchanged, and every number within the bounds is accepted', async () => {
  for (const [auth, db] of [[teacher(TEACHER, 'district-s'), sWorld()], [teacher(), world({ policy: { nudgeWaiting: true, today: { dateKey: MONDAY, period: 'Period 2', mode: 'closed' } } })]]) {
    const before = await store.teacherState(db, { auth, teacherEmail: TEACHER, nowMs: at('09:30') });
    for (const state of before.classStates.filter((entry) => entry.mayTurnOn)) {
      // eslint-disable-next-line no-await-in-loop
      const saved = await store.saveClassPolicy(db, { auth, teacherEmail: TEACHER, classId: state.classId, policy: state.policy, nowMs: at('09:31') });
      assert.deepEqual(saved.policy, state.policy, state.classId);
    }
    const after = await store.teacherState(db, { auth, teacherEmail: TEACHER, nowMs: at('09:30') });
    for (const state of after.classStates.filter((entry) => entry.mayTurnOn)) {
      const was = before.classStates.find((entry) => entry.classId === state.classId);
      // A setting the rules no longer allowed reads as the district's own values; saved, it is simply in force.
      assert.deepEqual(state.policy, was.policy, state.classId);
      assert.equal(state.why, null, state.classId);
    }
  }
  // The bounds in the answer are the server's own, and exactly what it accepts: each end in, one past each end out.
  const { allowed } = await store.teacherState(world({ policy: { enabled: false } }), { auth: teacher(), teacherEmail: TEACHER, nowMs: at('09:30') });
  const district = { schoolsOn: 'all' };
  for (const [key, [low, high]] of Object.entries(allowed.bounds)) {
    assert.deepEqual([low, high], [...RESTROOM_PASS_BOUNDS[key]], key);
    for (const value of [low, high]) assert.deepEqual(classPolicyProblems({ [key]: value }, district), [], `${key} ${value}`);
    for (const value of [low - 1, high + 1]) assert.equal(classPolicyProblems({ [key]: value }, district).length, 1, `${key} ${value}`);
  }
  // Passes (tiers) are offered only where allowed; where they are not, the server refuses them.
  assert.equal(allowed.passTiersAllowed, false);
  await assert.rejects(store.saveClassPolicy(world(), { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', policy: { enabled: true, passTiers: true } }), refusal('invalid-argument'));
});

/* ------------------------------------------------------------------ the deletion seed */

// The student-deletion suites seed one record of each collection the deletion removes
// (tests/integration/studentDeletion/studentDeletionSeed.json). The pass's four are held here to what the store
// writes: the same fields at every depth (the seed's values are the seed's own student, class and pass id).
const fieldPaths = (value, prefix = '') => {
  if (Array.isArray(value)) return [...new Set(value.flatMap((entry) => fieldPaths(entry, `${prefix}[]`)))].sort();
  if (!value || typeof value !== 'object') return [];
  return [...new Set(Object.entries(value).flatMap(([key, inner]) => [`${prefix}.${key}`, ...fieldPaths(inner, `${prefix}.${key}`)]))].sort();
};

test('the deletion seed\'s pass records have exactly the fields the store writes', async () => {
  const { readFileSync } = await import('node:fs');
  const seed = JSON.parse(readFileSync(new URL('../integration/studentDeletion/studentDeletionSeed.json', import.meta.url), 'utf8'));
  const seeded = (collection) => {
    const found = Object.values(seed).filter((entry) => entry.collection === collection);
    assert.equal(found.length, 1, `the seed holds one record of ${collection}`);
    assert.equal(found[0].data.studentId, 'zz-probe-7731', `${collection}: the seed's student, as a field the deletion queries`);
    return found[0].data;
  };
  const db = world();
  const asked = await ask(db, 'S1');
  await decide(db, 'approve', { requestId: asked.requestId });
  await store.setStudentStatus(db, { auth: teacher(), teacherEmail: TEACHER, classId: 'C1', studentId: 'S1', action: 'mark', nowMs: at('09:40') });
  const written = {
    restroomPassRequests: record(db, `restroomPassRequests/${asked.requestId}`),
    restroomPassTickets: record(db, `restroomPassTickets/${asked.requestId}`),
    restroomPassStudentStatus: record(db, 'restroomPassStudentStatus/C1__S1'),
    restroomPassMarks: record(db, 'restroomPassMarks/C1__S1'),
  };
  for (const [collection, built] of Object.entries(written)) {
    // The week's entry is keyed by the pass's id: compared as one entry.
    const shape = (data) => fieldPaths(data).map((field) => field.replace(/^\.thisWeek\.[^.]+/, '.thisWeek.<pass>'));
    assert.deepEqual(shape(seeded(collection)), shape(built), collection);
  }
});

/* ------------------------------------------------------------------ the student's answer (build step 3) */

test('the student\'s answer carries the times, the class and its own request the card needs; never a count for a marked student', async () => {
  const db = world({ district: 'district-late', policy: { weeklyLimit: 2 } });
  const before = await store.studentState(db, { auth: student('S1', 'district-late'), studentId: 'S1', nowMs: at('09:05') });
  assert.equal(before.window, 'beforeOpen');
  assert.equal(before.opensAt, new Date(at('09:20')).toISOString());
  assert.equal(before.endsAt, new Date(at('10:30')).toISOString());
  assert.equal(before.noPassStartMinutes, 20);
  assert.equal(before.noPassEndMinutes, 0);
  assert.equal(before.nextWeekStarts, '2027-01-18');
  assert.equal(before.classId, 'C1');
  assert.equal(before.at, new Date(at('09:05')).toISOString());
  assert.equal(before.passesLeftThisWeek, 2);
  assert.equal(before.weeklyLimit, 2);
  assert.equal(before.requestId, undefined);
  const asked = await store.requestPass(db, { auth: student('S1', 'district-late'), studentId: 'S1', nowMs: at('09:06') });
  const inLine = await store.studentState(db, { auth: student('S1', 'district-late'), studentId: 'S1', nowMs: at('09:07') });
  assert.equal(inLine.requestId, asked.requestId);
  assert.equal(inLine.ticket.status, 'waiting');
  // A marked student: no limit, no count, the same keys as an unmarked student in a class with no limit (S2).
  const marked = await store.studentState(world({ policy: { weeklyLimit: 2 }, marks: ['S1'] }), { auth: student('S1'), studentId: 'S1', nowMs: at('09:30') });
  const noLimit = await store.studentState(world({ policy: { weeklyLimit: null } }), { auth: student('S1'), studentId: 'S1', nowMs: at('09:30') });
  assert.deepEqual(Object.keys(marked).sort(), Object.keys(noLimit).sort());
  assert.equal(marked.weeklyLimit, undefined);
  assert.equal(marked.passesLeftThisWeek, undefined);
});

test('the answer says whether the student\'s own open pass is an Emergency pass, so a reload still shows it (the lead\'s ruling on audit two\'s note)', async () => {
  const db = world({ policy: { weeklyLimit: 2 } });
  const none = await store.studentState(db, { auth: student('S1'), studentId: 'S1', nowMs: at('09:30') });
  assert.equal(none.emergency, undefined, 'no open pass, no field');
  const emergency = await ask(db, 'S1', '09:31', { kind: 'emergency' });
  const out = await store.studentState(db, { auth: student('S1'), studentId: 'S1', nowMs: at('09:32') });
  assert.equal(out.requestId, emergency.requestId);
  assert.equal(out.ticket.status, 'out');
  assert.equal(out.emergency, true);
  // A regular pass says false; and the ticket the device reads is unchanged (no kind on it).
  const other = world({ policy: { weeklyLimit: 2 } });
  await ask(other, 'S1', '09:31');
  const waiting = await store.studentState(other, { auth: student('S1'), studentId: 'S1', nowMs: at('09:32') });
  assert.equal(waiting.emergency, false);
  assert.deepEqual(Object.keys(out.ticket).sort(), ['classId', 'goAt', 'lineToken', 'status', 'studentId']);
  // A marked student's Emergency pass says the same.
  const marked = world({ policy: { weeklyLimit: 2 }, marks: ['S1'] });
  await ask(marked, 'S1', '09:31', { kind: 'emergency' });
  assert.equal((await store.studentState(marked, { auth: student('S1'), studentId: 'S1', nowMs: at('09:32') })).emergency, true);
  // A pass the teacher gave ("Give a pass") is out, and is not an Emergency pass (audit two's pin).
  const given = world({ policy: { weeklyLimit: 2 } });
  await decide(given, 'givePass', { studentId: 'S1' }, '09:31');
  const givenState = await store.studentState(given, { auth: student('S1'), studentId: 'S1', nowMs: at('09:32') });
  assert.equal(givenState.ticket.status, 'out');
  assert.equal(givenState.emergency, false);
});

test('in a class with passes, the answer says which passes the student holds and may use now', async () => {
  standInDistrictProfilesForTest({ ...PROFILES, 'district-a': { ...PROFILES['district-a'], settings: { timeZone: CHICAGO, restroomPass: { schoolsOn: 'all', passTiersAllowed: true } } } });
  try {
    const status = (extra) => ({ 'restroomPassStudentStatus/C1__S1': { classId: 'C1', studentId: 'S1', district: 'district-a', weekKey: '2027-01-11', usedThisWeek: 0, thisWeek: {}, noUpgradeThisWeek: false, ...extra } });
    const state = (extra) => store.studentState(world({ policy: { passTiers: true, weeklyLimit: null }, extra: status(extra) }), { auth: student('S1'), studentId: 'S1', nowMs: at('09:30') });
    const two = await state({ passes: ['silver', 'bronze'], usedTiersThisWeek: [] });
    assert.deepEqual(two.passes, ['silver', 'bronze']);
    assert.deepEqual([...two.usableTiers].sort(), ['bronze', 'silver']);
    const usedOne = await state({ passes: ['bronze'], usedTiersThisWeek: ['bronze'] });
    assert.deepEqual(usedOne.usableTiers, [], 'one pass a week below Gold');
    const gold = await state({ passes: ['gold'], usedTiersThisWeek: ['bronze'] });
    assert.deepEqual(gold.usableTiers, ['gold'], 'Gold may be used after another this week');
  } finally {
    standInDistrictProfilesForTest(PROFILES);
  }
});
