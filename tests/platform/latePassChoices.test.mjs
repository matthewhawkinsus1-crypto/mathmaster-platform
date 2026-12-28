// WHAT A CLASS'S LATE PASS DOES (functions/shared/latePassChoices.mjs; teacher
// settings, step 5): what it does, for how long, and in which sections.
process.env.TZ = 'America/Chicago';
import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the store is called here outside any request, with nothing that names a district.
// These cases measure what a pass does, not the claim: it is stood in as off, by name (helpers/claimNotRequired.mjs).
test.after(standInClaimNotRequired());

const SWITCHES = ['__LESSON_RULES__', '__LATE_POINTS__', '__LATE_PASS_CHOICES__'];
const switchOn = () => SWITCHES.forEach((name) => { globalThis[name] = true; });
switchOn();
const { LATE_PASS_CHOICES } = await import('../../functions/shared/teachingSettingsSwitch.mjs');
const choice = await import('../../functions/shared/latePassChoices.mjs');
const { latePassUseId, setLatePassClassPolicy, spendLatePass, describeLatePassUseForTeacher } = await import('../../functions/shared/latePassStore.mjs');
const { latePassUsesPossible } = await import('../../functions/shared/latePass.mjs');
const { LATE_PASS_FINISHED_CHANGE, planStudentOverrideChange, studentAssignmentOverrideId, studentAssignmentView } = await import('../../functions/shared/studentAssignmentOverrides.mjs');
const { cutoffForSection, resolveAuthoritativeClose } = await import('../../functions/shared/sectionDeadline.mjs');
const { latePointsForAnswer } = await import('../../functions/shared/latePoints.mjs');
const { TODAY_RULES } = await import('../../functions/shared/lessonRules.mjs');
const { getSectionAccessState } = await import('../../src/assignmentLifecycle.js');
const { latePassCandidates } = await import('../../src/platform/rewards/latePassCandidates.js');
beforeEach(switchOn);
afterEach(() => SWITCHES.forEach((name) => { delete globalThis[name]; }));

const HOUR = 3_600_000;
const NOW = Date.parse('2027-01-20T10:00:00-06:00'); // Wednesday
const TEACHER = 'teacher@school.org';
const iso = (ms) => new Date(ms).toISOString();
// Due last Thursday. OPEN is late and still open until Friday; CLOSED shut on Tuesday.
const lesson = (closes, extra = {}) => ({
  schemaVersion: 5, title: 'Lesson 5.2', assignedClassIds: ['c1'], releaseAt: '2027-01-11', dueAt: '2027-01-14T23:59:00-06:00', lateDueAt: closes,
  sections: ['warmup', 'classwork', 'practice', 'dol'].map((role) => ({ id: role, role, questions: [{ id: role, activityRole: role }] })),
  questions: ['warmup', 'classwork', 'practice', 'dol'].map((activityRole) => ({ activityRole })),
  lessonRules: { byClassId: { c1: { version: 1, givenAt: '2027-01-11T15:00:00.000Z', rules: { ...TODAY_RULES, latePointsEachDay: 10, lateLowestCredit: 50 } } } },
  ...extra,
});
const OPEN = lesson('2027-01-22T23:59:00-06:00');
const CLOSED = lesson('2027-01-19T23:59:00-06:00');
const right = (more = {}) => ({ status: 'correct', attemptCount: 1, totalAttempts: 1, partialCredit: 100, bestPartialCredit: 100, lastAttemptAt: '2027-01-19T16:00:00.000Z', ...more });
const LATE = { days: 2, keeps: 80, floor: 0, answeredAt: '2027-01-19T16:00:00.000Z', classId: 'c1', role: 'classwork' };
const assess = () => ({ assignedToClass: true, isAssessment: false, indicesByRole: { warmup: [0], classwork: [1], practice: [2], dol: [3] }, manuallyClosedRoles: [] });

const sentinel = (value) => /Transform|Sentinel/.test(value?.constructor?.name || '');
const plain = (value) => (value === null || typeof value !== 'object' ? value : sentinel(value) ? 'SERVER' : Array.isArray(value) ? value.map(plain) : Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, plain(entry)])));
const memoryDb = (seed) => {
  const store = new Map(Object.entries(seed).map(([path, data]) => [path, plain(data)]));
  const snap = (path) => ({ id: path.split('/').pop(), exists: store.has(path), data: () => structuredClone(store.get(path)) });
  const doc = (path) => ({ path, id: path.split('/').pop(), collection: (name) => collection(`${path}/${name}`), get: async () => snap(path) });
  const collection = (base, filters = []) => ({ doc: (id) => doc(`${base}/${id}`), where: (field, _op, value) => collection(base, [...filters, [field, value]]), query: { base, filters } });
  const find = ({ base, filters }) => ({ docs: [...store.keys()].filter((path) => path.startsWith(`${base}/`) && !path.slice(base.length + 1).includes('/')).map(snap).filter((entry) => filters.every(([field, value]) => entry.data()[field] === value)) });
  const update = (path, args) => {
    const next = structuredClone(store.get(path));
    for (let index = 0; index < args.length; index += 2) {
      const segments = args[index].segments;
      const target = segments.slice(0, -1).reduce((at, key) => (at[key] ??= {}), next);
      if (/Delete/.test(args[index + 1]?.constructor?.name)) delete target[segments.at(-1)];
      else target[segments.at(-1)] = plain(args[index + 1]);
    }
    store.set(path, next);
  };
  return {
    store,
    collection,
    runTransaction: async (run) => {
      const writes = [];
      const result = await run({ get: async (ref) => (ref.query ? find(ref.query) : snap(ref.path)), set: (ref, data) => writes.push(() => store.set(ref.path, plain(data))), update: (ref, ...args) => writes.push(() => update(ref.path, args)) });
      writes.forEach((write) => write());
      return result;
    },
  };
};
const world = ({ assignment, policy = null, tracker = {} }) => memoryDb({
  'grades/s1': { classId: 'c1', assignedTeacherEmail: TEACHER, gradesByAssignment: { a1: tracker } },
  'classes/c1': { teacherOfRecord: TEACHER, status: 'active' },
  'assignments/a1': assignment,
  'rewardGrants/lp1': { grantId: 'lp1', rewardCode: 'latePass', category: 'pass', studentId: 's1', classId: 'c1', status: 'available', expiresAt: '2027-03-13T05:59:59.999Z', awardedAt: '2027-01-07T15:00:00.000Z', history: [] },
  ...(policy ? { 'latePassClassPolicies/c1': { enabled: true, ...policy } } : {}),
});
const spend = (db, options = {}) => spendLatePass(db, { studentId: 's1', assignmentId: 'a1', assess, nowMs: NOW, ...options });
const overrideOf = (db) => db.store.get(`studentAssignmentOverrides/${studentAssignmentOverrideId('s1', 'a1')}`);
const recordOf = (db, index) => db.store.get('grades/s1').gradesByAssignment.a1[index];
const lostAt = (db, role, when, assignment = OPEN) => latePointsForAnswer({ assignment, role, classId: 'c1', studentId: 's1', profile: null, privateOverride: overrideOf(db), previous: null, answeredAtMs: when })?.days ?? 0;
const refusedFor = (reason) => (error) => error.name === 'LatePassError' && error.detail?.reason === reason;

test('late points are never on without what a Late Pass gives back', async () => {
  const { LATE_POINTS } = await import('../../functions/shared/teachingSettingsSwitch.mjs');
  assert.ok(!LATE_POINTS || LATE_PASS_CHOICES, 'turn LATE_POINTS and LATE_PASS_CHOICES on together');
});

test('OFF as shipped: a pass does what it does today, whatever the class stored', async () => {
  assert.equal(LATE_PASS_CHOICES, false);
  delete globalThis.__LATE_PASS_CHOICES__;
  const stored = { does: 'both', hours: 72, opens: 'practice' };
  assert.deepEqual(choice.latePassChoicesFor(stored), choice.LATE_PASS_TODAY);
  await assert.rejects(spend(world({ assignment: OPEN, policy: stored })), refusedFor('still-open'));
  const [withStored, without] = [world({ assignment: CLOSED, policy: stored }), world({ assignment: CLOSED })];
  assert.deepEqual(await spend(withStored), await spend(without));
  assert.deepEqual(overrideOf(withStored), overrideOf(without));
  assert.deepEqual(Object.keys(overrideOf(without).latePass), ['lateDueAt', 'cutoffBefore']);
  // Nothing is saved either.
  const saved = await setLatePassClassPolicy(world({ assignment: OPEN }), { classId: 'c1', enabled: true, openAtOnce: 1, perWeek: 2, choices: { hours: 72 }, teacher: { email: TEACHER }, nowMs: NOW });
  assert.ok(!('hours' in saved.policy));
});

test('ON, a class that chose nothing: the same answer, window and record as today', async () => {
  const [on, off] = [world({ assignment: CLOSED }), world({ assignment: CLOSED })];
  const { windowHours, gives, ...answer } = await spend(on);
  assert.deepEqual([windowHours, gives], [24, 'reopen']);
  delete globalThis.__LATE_PASS_CHOICES__;
  const today = await spend(off);
  delete answer.use.gives;
  assert.deepEqual(answer, today);
  assert.deepEqual(overrideOf(on), overrideOf(off));
});

test('full credit on late work still open: what was done late gets its points back, and work done in the window loses none', async () => {
  const db = world({ assignment: OPEN, policy: { does: 'fullCredit' }, tracker: { 1: right({ latePoints: LATE }) } });
  const check = await spend(db, { check: true });
  assert.equal(check.sentence, 'Full credit on Classwork and Practice: the late work you did, and what you do by Thu 10:00 am.');
  assert.deepEqual([check.allowed, check.gives, check.recoveryMayOpen], [true, 'fullCredit', false]);
  assert.deepEqual(recordOf(db, 1).latePoints, LATE, 'asking changes nothing');
  await spend(db);
  assert.ok(!('latePoints' in recordOf(db, 1)));
  // The lesson still closes on Friday; full credit ends with the 24 hours, and the count starts from there.
  assert.equal(overrideOf(db).lateDueAt, iso(Date.parse(OPEN.lateDueAt)));
  assert.equal(lostAt(db, 'practice', NOW + 23 * HOUR), 0);
  assert.equal(lostAt(db, 'practice', NOW + 40 * HOUR), 1);
  // The teacher reads it as worth something, though nothing new was answered.
  const useDoc = db.store.get(`latePassUses/${latePassUseId({ studentId: 's1', classId: 'c1', assignmentId: 'a1' })}`);
  assert.deepEqual(useDoc.creditBefore, { 1: 80, 2: 0 });
  assert.equal(describeLatePassUseForTeacher(useDoc, db.store.get('grades/s1'), NOW + 30 * HOUR).afterPercent, 50);
});

test('one section only: the other keeps its late points and its own count', async () => {
  const db = world({ assignment: OPEN, policy: { does: 'both', opens: 'practice' }, tracker: { 1: right({ latePoints: LATE }), 2: right({ latePoints: LATE }) } });
  await spend(db);
  assert.deepEqual(recordOf(db, 1).latePoints, LATE);
  assert.ok(!('latePoints' in recordOf(db, 2)));
  assert.equal(lostAt(db, 'practice', NOW + HOUR), 0);
  assert.equal(lostAt(db, 'classwork', NOW + HOUR), 3, 'Friday, Tuesday, Wednesday');
});

test('a second pass never takes away what the first gave, whichever section came first', async () => {
  const LONG = lesson('2027-01-29T23:59:00-06:00');
  for (const [first, second] of [['practice', 'classwork'], ['classwork', 'practice']]) {
    const db = world({ assignment: LONG, policy: { does: 'fullCredit', perAssignment: 2, opens: first } });
    db.store.set('rewardGrants/lp2', { ...db.store.get('rewardGrants/lp1'), grantId: 'lp2' });
    await spend(db);
    const friday = NOW + 56 * HOUR; // the first pass ended Thursday
    assert.equal(lostAt(db, first, friday, LONG), 1);
    db.store.set('latePassClassPolicies/c1', { ...db.store.get('latePassClassPolicies/c1'), opens: second });
    await spend(db, { nowMs: NOW + 30 * HOUR });
    assert.equal(lostAt(db, first, friday, LONG), 1, `${first} keeps its first pass`);
    assert.equal(lostAt(db, second, NOW + 53 * HOUR, LONG), 0);
    assert.equal(lostAt(db, 'quiz', friday, LONG), 5, 'no pass was for this one');
  }
});

test('an excused student keeps their pass', async () => {
  const db = world({ assignment: { ...OPEN, excusedStudentIds: ['s1'] }, policy: { does: 'both' } });
  assert.equal((await spend(db, { check: true })).message, choice.LATE_PASS_EXCUSED.message);
  await assert.rejects(spend(db), refusedFor('excused'));
  assert.equal(db.store.get('rewardGrants/lp1').status, 'available');
});

test('reopening one section leaves the other closed, on the server and on the student’s screen', async () => {
  const db = world({ assignment: CLOSED, policy: { opens: 'practice', hours: 48 } });
  const answer = await spend(db);
  assert.equal(answer.sentence, 'Practice opens. The Warm-Up and exit ticket stay closed. Classwork stays closed.');
  assert.equal(answer.windowEndsAt, iso(NOW + 48 * HOUR));
  const privateOverride = overrideOf(db);
  const closes = (role) => resolveAuthoritativeClose({ assignment: CLOSED, activityRole: role, classId: 'c1', nowValue: NOW, studentId: 's1', privateOverride }).closesAtMs;
  const [before, after] = [Date.parse(CLOSED.lateDueAt), NOW + 48 * HOUR];
  assert.deepEqual(['classwork', 'practice'].map(closes), [before, after]);
  assert.deepEqual(['classwork', 'practice'].map((role) => cutoffForSection({ finalCloseAtMs: after, privateOverride, role })), [before, after]);
  const view = studentAssignmentView({ id: 'a1', ...CLOSED }, { studentId: 's1', privateOverride });
  const open = (role) => getSectionAccessState({ assignment: view, activityRole: role, classId: 'c1', nowValue: NOW + HOUR, studentId: 's1' }).isOpen;
  assert.deepEqual([open('classwork'), open('practice')], [false, true]);
  // The teacher gives more time afterwards: that is for every section, as today.
  const given = planStudentOverrideChange({ assignmentId: 'a1', assignment: CLOSED, studentId: 's1', existingPrivate: privateOverride, change: { kind: 'teacherExtension', lateDueAt: iso(NOW + 90 * HOUR) }, authorization: {}, nowMs: NOW }).record;
  assert.ok(!('latePass' in given));
});

test('what the class chose is what it does: neither kind stands in for the other', async () => {
  await assert.rejects(spend(world({ assignment: CLOSED, policy: { does: 'fullCredit' } })), refusedFor('closed-not-reopened'));
  await assert.rejects(spend(world({ assignment: OPEN, policy: { does: 'reopen' } })), refusedFor('still-open'));
  assert.equal((await spend(world({ assignment: CLOSED, policy: { does: 'both' } }))).gives, 'reopen');
  assert.equal((await spend(world({ assignment: OPEN, policy: { does: 'both' } }))).gives, 'fullCredit');
});

test('no pass is spent on open work that lost nothing', async () => {
  const policy = { does: 'both' };
  await assert.rejects(spend(world({ assignment: lesson(OPEN.lateDueAt, { lessonRules: null }), policy })), refusedFor('still-open'), 'no points come off in this lesson');
  await assert.rejects(spend(world({ assignment: lesson(OPEN.lateDueAt, { dueAt: '2027-01-21T23:59:00-06:00' }), policy })), refusedFor('still-open'), 'not late yet');
  await assert.rejects(spend(world({ assignment: OPEN, policy, tracker: { 1: right(), 2: right() } })), (error) => refusedFor('nothing-reopens')(error) && error.message === choice.LATE_PASS_NOTHING_LOST);
  globalThis.__LATE_POINTS__ = false;
  await assert.rejects(spend(world({ assignment: OPEN, policy })), refusedFor('still-open'));
});

test('a closed lesson done late, all of it right: a pass still gives its points back', async () => {
  const tracker = { 1: right({ latePoints: LATE }), 2: right() };
  const db = world({ assignment: CLOSED, tracker });
  assert.deepEqual((await spend(db)).reopens, ['classwork']);
  assert.ok(!('latePoints' in recordOf(db, 1)));
});

test('never a Warm-Up, an exit ticket or a Test, whatever is stored', async () => {
  assert.deepEqual(choice.latePassChoicesFor({ does: 'everything', hours: 999, opens: 'warmup' }), choice.LATE_PASS_TODAY);
  for (const does of ['reopen', 'fullCredit', 'both']) {
    for (const assignment of [OPEN, CLOSED]) {
      const db = world({ assignment, policy: { does, opens: 'dol' } });
      const reopens = await spend(db).then((answer) => answer.reopens, () => []);
      assert.ok(reopens.every((role) => ['classwork', 'practice'].includes(role)));
      await assert.rejects(spendLatePass(world({ assignment, policy: { does } }), { studentId: 's1', assignmentId: 'a1', nowMs: NOW, assess: () => ({ ...assess(), isAssessment: true }) }), refusedFor('test-assignment'));
    }
  }
});

test('ended early, full credit ends then, though the lesson stays open', async () => {
  const db = world({ assignment: OPEN, policy: { does: 'fullCredit', hours: 72 } });
  await spend(db);
  const { record } = planStudentOverrideChange({ assignmentId: 'a1', assignment: OPEN, studentId: 's1', existingPrivate: overrideOf(db), change: { kind: LATE_PASS_FINISHED_CHANGE, lateDueAt: iso(Date.parse(OPEN.lateDueAt)) }, authorization: {}, nowMs: NOW + HOUR });
  db.store.set(`studentAssignmentOverrides/${studentAssignmentOverrideId('s1', 'a1')}`, record);
  assert.equal(lostAt(db, 'practice', NOW + 30 * HOUR), 1);
});

test('the class’s teacher saves the choices; one left out is kept; nothing else is taken', async () => {
  const db = world({ assignment: OPEN });
  const save = (choices, email = TEACHER) => setLatePassClassPolicy(db, { classId: 'c1', enabled: true, openAtOnce: 1, perWeek: 2, choices, teacher: { email }, nowMs: NOW });
  await save({ does: 'both', hours: 48 });
  const { policy } = await save({ opens: 'practice' });
  assert.deepEqual([policy.does, policy.hours, policy.opens], ['both', 48, 'practice']);
  await save({});
  assert.equal(db.store.get('latePassClassPolicies/c1').hours, 48);
  for (const bad of [{ hours: 12 }, { hours: '48' }, { does: 'all' }, { opens: 'warmup' }]) await assert.rejects(save(bad), /not one of the Late Pass choices/);
  await assert.rejects(save({ hours: 72 }, 'other@school.org'), /teacher of record/);
  assert.equal(db.store.get('latePassClassPolicies/c1').hours, 48);
});

test('longer passes fit fewer in the time left', () => {
  const input = { expiries: [NOW + 100 * HOUR, NOW + 100 * HOUR, NOW + 100 * HOUR, NOW + 100 * HOUR], policy: { perWeek: 7 }, nowMs: NOW };
  assert.equal(latePassUsesPossible(input), 4);
  assert.equal(latePassUsesPossible({ ...input, windowMs: 72 * HOUR }), 2);
});

test('My Rewards lists late work that is open only where a pass gives it full credit', () => {
  const list = (policy, assignment = OPEN) => latePassCandidates({ assignments: [{ id: 'a1', ...assignment }], classId: 'c1', nowValue: NOW, studentId: 's1', policy }).length;
  assert.deepEqual([list(null), list({ does: 'both' }), list({ does: 'fullCredit' })], [0, 1, 1]);
  assert.deepEqual([list(null, CLOSED), list({ does: 'both' }, CLOSED), list({ does: 'fullCredit' }, CLOSED)], [1, 1, 0]);
  assert.equal(list({ does: 'both' }, lesson(OPEN.lateDueAt, { lessonRules: null })), 0);
});

test('every answer is held to its own section\'s close', () => {
  const source = readFileSync(new URL('../../functions/gradingFunctions.js', import.meta.url), 'utf8');
  assert.match(source, /const sectionCloseAtMs = cutoffForSection\(\{ finalCloseAtMs, privateOverride, role: activityRole \}\);/);
  assert.match(source, /assignmentClosedAtCapture: sectionCloseAtMs === null\s*\? null\s*: Number\(envelope\.capturedAt \|\| now\) > Number\(sectionCloseAtMs\),/);
});
