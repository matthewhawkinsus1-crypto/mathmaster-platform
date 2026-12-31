// functions/entry.js AND functions/classroomSectionEntry.js UNDER THE REQUEST
// WRAPPER behave exactly as before (functions/lib/districtRequest.js; the
// lead's standard: each module run wrapped and as it was, on the same inputs,
// tests/platform/helpers/wrappedFunctionsProof.mjs).
//
// entry.js: getLiveChallengeExperience, configureLiveChallengeExperience,
// authorHonorsAssignmentWithGemini (Gemini stood in for: no call leaves the
// test) and the answer-key shadow trigger. classroomSectionEntry.js: the
// reconcile callable, the section grade trigger (Google Classroom stood in
// for at its HTTP layer, tests/platform/helpers/sectionPassbackHarness.mjs),
// and the two scheduled jobs. resolveClassroomSectionLaunchToken is an http
// function and is not wrapped.

import { SECOND_DISTRICT_ACTIVE } from './helpers/knownDistricts.mjs';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { AS_SHIPPED_DIFFERENCES, AS_SHIPPED_RUNS, CURRENT, RAN, TEACHER, WROTE, asShippedSummaryOf, compareCase, modulesOf, proveIdentical, runAsShipped, standInR2SwitchesOff, stateAfter, tableOf, uidOf, expectClaimRequiredFindings, OWN_SETTINGS_RUNS } from './helpers/wrappedFunctionsProof.mjs';
import { fakeGoogle, passbackFirestore, requireFromFunctions } from './helpers/sectionPassbackHarness.mjs';

// "Exactly as before" is the module before R2: R2's two switches (issueDistrictClaim, requestDistrictFromAccount)
// stood in as off for every test here, whatever ships. Each case is also run once more, wrapped, with them as
// shipped; the last test pins what that changes (wrappedFunctionsProof.mjs AS_SHIPPED_DIFFERENCES).
let restoreR2Switches = () => {};
before(() => { restoreR2Switches = standInR2SwitchesOff(); });
after(() => { restoreR2Switches(); });

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const DAY = 86_400_000;
const OTHER_DISTRICT = 'north-district';

/* --- functions/entry.js ---------------------------------------------------- */

const geminiCalls = [];
const ENTRY = {
  file: 'entry.js',
  nowMs: NOW,
  load: {
    standIns: {
      // The key is configured, and Gemini answers (or fails, for a prompt that asks it to): nothing leaves the test.
      './lib/config': (real) => ({ ...real, readGeminiApiKey: () => 'test-key' }),
      './lib/geminiAssignmentAi': (real) => ({
        ...real,
        callGeminiAssignmentAuthor: async ({ prompt, model }) => {
          geminiCalls.push({ model, promptCharacters: prompt.length });
          if (prompt.includes('FAIL')) throw new Error('upstream broke');
          return { model, responseId: 'response-1', text: '{"ok":true}', usage: { totalTokens: 10 }, diagnostics: null };
        },
      }),
    },
  },
};
const room = (extra = {}) => ({ teacherEmail: TEACHER, status: 'lobby', ...extra });
const liveChallengeDb = () => documentDb({
  'liveChallengeRooms/r1': room(),
  'liveChallengeRooms/r-done': room({ status: 'finished' }),
  'liveChallengeExperience/r1': { roomId: 'r1', speedInfluencePercent: 30, playerDisplayMode: 'codeName' },
  'liveChallengePrivate/r1/players/u-ada': { studentId: 'u-ada', codeAlias: 'Swift Fox', playerKey: 'k1' },
  'liveChallengeRooms/r1/players/k1': { alias: 'Swift Fox', score: 0 },
  'liveChallengeInvites/u-ada': { roomId: 'r1', alias: 'Swift Fox' },
  'grades/u-ada': { firstName: 'Ada', lastName: 'Lovelace', classId: 'c1' },
});
const PROMPT = '# MathMaster Honors-depth repair\n\nRepair the depth of this assignment.';
// The builder ships off (honorsAiBuilderOff.test.mjs); these cases are about what it does when an operator has turned it on.
const HONORS_ON = { 'platformSettings/honorsAiBuilder': { allowed: true } };

// With the database down the wrapper's read of which districts' records are active (claimRequired on) fails too and
// is logged; the job's own failure is the same.
expectClaimRequiredFindings({
  'drainClassroomPushQueue, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'shadowAssignmentKeys, the database down (logged, not thrown)': 'Answered. Wrote nothing. Differs: log, requests.',
});

test('entry.js: the Honors repair names the teacher on its audit rows by account id only: no email is written, verified or not (the audit, 2026-12-19)', async () => {
  const run = async (token) => {
    const { outcome, seed } = await stateAfter(ENTRY, 'authorHonorsAssignmentWithGemini', { auth: { uid: 'u-teacher', token: { role: 'teacher', ...token } }, data: { prompt: PROMPT } }, HONORS_ON);
    assert.equal(outcome.ok ?? !outcome.error, true, JSON.stringify(outcome));
    const audits = Object.entries(seed).filter(([path]) => path.startsWith('assignmentAiAudit/')).map(([, data]) => data);
    assert.ok(audits.length > 0, 'an audit row is written');
    return audits;
  };
  for (const token of [{ email: TEACHER, email_verified: true }, { email: 'Mallory@Example.org', email_verified: false }]) {
    // eslint-disable-next-line no-await-in-loop
    const audits = await run(token);
    assert.ok(audits.every((row) => row.teacherUid === 'u-teacher' && !Object.keys(row).some((key) => /email/i.test(key))), 'the account id is there and no email field is');
    assert.doesNotMatch(JSON.stringify(audits), /@/);
  }
});

test('entry.js: the three callables, wrapped, behave exactly as before', async () => {
  // Per input, one letter per caller in the order of CALLERS: no sign-in,
  // student, student unknown district, teacher, teacher unknown district,
  // teacher this district, another teacher, root administrator, root unknown
  // district. A answered; U unauthenticated; P permission-denied; I
  // invalid-argument; N not-found; F failed-precondition; R resource-exhausted;
  // X internal. Reading a room never reads the district, so an unknown one is
  // answered as before; changing a room or reserving Gemini stamps what it
  // writes, and the stamp refuses an unknown district, as before.
  const cases = [
    ['getLiveChallengeExperience', { 'their room': { roomId: 'r1' }, 'no room': {}, 'a missing room': { roomId: 'nope' } }, liveChallengeDb,
      { 'their room': 'U P P A A A P P P', 'no room': 'U P P I I I I I I', 'a missing room': 'U P P N N N N N N' }],
    ['configureLiveChallengeExperience', { 'real names': { roomId: 'r1', speedInfluencePercent: 40, playerDisplayMode: 'realName' }, 'a finished game': { roomId: 'r-done', speedInfluencePercent: 40 } }, liveChallengeDb,
      { 'real names': 'U P P A P A P P P', 'a finished game': 'U P P F F F P P P' }],
    ['authorHonorsAssignmentWithGemini', { 'a repair': { prompt: PROMPT }, 'Gemini fails': { prompt: `${PROMPT} FAIL` }, 'another prompt': { prompt: 'Write me an essay.' } }, () => documentDb(HONORS_ON),
      { 'a repair': 'U P P A P A A A P', 'Gemini fails': 'U P P X P X X X P', 'another prompt': 'U P P I P I I I P' }],
    ['authorHonorsAssignmentWithGemini', { 'too soon after the last': { prompt: PROMPT } }, () => documentDb({ ...HONORS_ON, [`assignmentAiUsage/${uidOf('teacher')}`]: { dayKey: '2026-12-04', dayCount: 1, lastStartedAt: NOW - 1000 } }),
      { 'too soon after the last': 'U P P R P R A A P' }],
  ];
  for (const [name, inputs, setup, expected] of cases) {
    geminiCalls.length = 0;
    // What reached Gemini is compared too, side by side.
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(tableOf(inputs, await proveIdentical(ENTRY, name, inputs, setup, { extra: () => geminiCalls.splice(0) })), expected, name);
  }
});

test('entry.js: the answer-key shadow trigger, wrapped, behaves exactly as before, as the assignment\'s own district', async () => {
  const name = 'shadowAssignmentKeys';
  const v5 = (extra = {}) => ({
    schemaVersion: 5,
    title: 'Lines',
    sections: [{ role: 'classwork', questions: [{ id: 'q1', type: 'numeric', prompt: '2 + 2', answer: '4', acceptedAnswers: ['4'], solution: 'Add.' }] }],
    ...extra,
  });
  const snapshot = (data) => ({ exists: data !== null, data: () => (data === null ? undefined : structuredClone(data)) });
  const written = (before, after) => ({ params: { assignmentId: 'a1' }, data: { before: snapshot(before), after: snapshot(after) } });
  const outcomes = [];
  const cases = [
    ['a new unstamped assignment', written(null, v5()), () => documentDb({ 'assignments/a1': v5() }), CURRENT],
    ['an assignment of this district', written(null, v5({ [DISTRICT_FIELD]: CURRENT })), () => documentDb({ 'assignments/a1': v5({ [DISTRICT_FIELD]: CURRENT }) }), CURRENT],
    ['an assignment of another district', written(v5({ [DISTRICT_FIELD]: OTHER_DISTRICT }), v5({ [DISTRICT_FIELD]: OTHER_DISTRICT, title: 'Lines 2' })), () => documentDb({ 'assignments/a1': v5({ [DISTRICT_FIELD]: OTHER_DISTRICT, title: 'Lines 2' }) }), OTHER_DISTRICT],
    ['moved to this district (the district after)', written(v5({ [DISTRICT_FIELD]: OTHER_DISTRICT }), v5({ [DISTRICT_FIELD]: CURRENT })), () => documentDb({ 'assignments/a1': v5({ [DISTRICT_FIELD]: CURRENT }) }), CURRENT],
    ['deleted (the district from before)', written(v5({ [DISTRICT_FIELD]: OTHER_DISTRICT }), null), () => documentDb({ 'assignmentKeys/a1': { assignmentId: 'a1' } }), OTHER_DISTRICT],
    ['the database down (logged, not thrown)', written(null, v5()), () => documentDb({}, { failing: true }), CURRENT],
  ];
  for (const [label, event, setup, district] of cases) {
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(ENTRY, name, event, setup, { district, name, unknownDistrict: false }, `${name}, ${label}`);
    outcomes.push([label, ran.outcome.failed ? 'failed' : ran.after.some(([path]) => path === 'assignmentKeys/a1') ? 'keys stored' : 'no keys', ran.logged.map(([level]) => level).join(',')]);
  }
  // Stored, or removed with the assignment; a failure is the trigger's own log line, never thrown.
  assert.deepEqual(outcomes, [
    ['a new unstamped assignment', 'keys stored', 'info'],
    ['an assignment of this district', 'keys stored', 'info'],
    ['an assignment of another district', 'keys stored', 'info'],
    ['moved to this district (the district after)', 'keys stored', 'info'],
    ['deleted (the district from before)', 'no keys', 'info'],
    ['the database down (logged, not thrown)', 'no keys', 'error'],
  ]);
});

/* --- functions/classroomSectionEntry.js ------------------------------------- */

// Google's Classroom API for the run now going (set by each case's database).
let google = null;
const SECTION = {
  file: 'classroomSectionEntry.js',
  nowMs: NOW,
  pick: (loaded) => loaded.cloudFunctions,
  load: {
    realFieldValue: true,
    standIns: {
      // Only the client is stood in for; every Classroom step is the real module's.
      './lib/classroom': (real) => ({ ...real, getClassroomClient: async (teacherUid) => { google.clients.push(teacherUid); return google.client; } }),
    },
  },
};
const { rosterLinkDocumentId } = requireFromFunctions('./lib/publication.js');
const STUDENT = 's1';
const COURSE = 'course-1';
const assignment = (extra = {}) => ({
  schemaVersion: 5, assignedClassIds: ['c1'], dueAt: new Date(NOW + 7 * DAY).toISOString(),
  sections: [{ role: 'warmup', questions: [{ id: 'w1' }] }, { role: 'classwork', questions: [{ id: 'c1' }, { id: 'c2' }] }],
  ...extra,
});
const sectionLink = (sectionKey, extra = {}) => ({
  assignmentId: 'a1', status: 'published', publicationKind: 'section', sectionKey, sectionLabel: `${sectionKey} column`,
  courseId: COURSE, courseworkId: `a1-${sectionKey}`, teacherUid: uidOf('teacher'), maxPoints: 50,
  gradePassbackEnabled: false, sectionGradePassbackEnabled: true, title: 'Lesson',
  ...extra,
});
/** A class with one student, an assignment published as two section columns, Google accepting every call. */
const classroomDb = ({ grade = {}, states = 'TURNED_IN', refuse, dueAt = null } = {}) => {
  google = fakeGoogle({ states: { 'a1-warmup': states, 'a1-classwork': states }, ...(refuse ? { refuse } : {}) });
  return passbackFirestore({
    assignments: { a1: assignment(dueAt ? { dueAt } : {}) },
    classroomLinks: { 'link-warmup': sectionLink('warmup'), 'link-classwork': sectionLink('classwork') },
    classroomRosterLinks: { [rosterLinkDocumentId(COURSE, STUDENT)]: { googleUserId: 'g-s1' } },
    grades: { [STUDENT]: { classId: 'c1', profile: {}, gradesByAssignment: {}, ...grade } },
    classes: { c1: { name: 'Period 1' } },
  });
};
const classroomCalls = () => ({ clients: google.clients.slice(), calls: google.calls.map(({ step, courseWorkId, refused, body }) => ({ step, courseWorkId, refused, body: body ?? null })) });
const passbackDump = (db) => [...db.store.entries()].sort(([left], [right]) => left.localeCompare(right)).map(([path, data]) => [path, JSON.parse(JSON.stringify(data))]);

test('classroomSectionEntry.js: the reconcile callable, wrapped, behaves exactly as before', async () => {
  const name = 'reconcileClassroomSectionGrades';
  const inputs = { 'the assignment': { assignmentId: 'a1' }, 'no assignment': {}, 'a missing assignment': { assignmentId: 'nope' } };
  const outcomes = await proveIdentical(SECTION, name, inputs, () => classroomDb(), { dump: passbackDump, extra: classroomCalls });
  // The class's own teacher of the posts queues the repair; the root administrator owns none of them; an unknown district is refused by the district's switch, after the teacher check, as before.
  assert.deepEqual(tableOf(inputs, outcomes), { 'the assignment': 'U P P A P A F F P', 'no assignment': 'U P P I P I I I P', 'a missing assignment': 'U P P N P N N N P' });
});

const warmupDone = (grades) => ({ ...grades, gradesByAssignment: { a1: { 0: { status: 'correct', totalAttempts: 1 } } } });
// The write Firestore delivers: the grade document before and after, the after with its reference into this run's database.
const delivered = (change) => (db) => {
  const before = db.data(`grades/${STUDENT}`);
  const after = change(structuredClone(before));
  db.store.set(`grades/${STUDENT}`, structuredClone(after));
  return {
    params: { studentId: STUDENT },
    data: {
      before: { exists: true, data: () => structuredClone(before) },
      after: { exists: true, ref: db.doc(`grades/${STUDENT}`), data: () => structuredClone(after) },
    },
  };
};
const stamped = (district) => (grades) => ({ ...warmupDone(grades), [DISTRICT_FIELD]: district });

test('classroomSectionEntry.js: the section grade trigger, wrapped, behaves exactly as before, as the student\'s own district', async () => {
  const name = 'syncSectionGradeToClassroom';
  const cases = [
    ['a finished warm-up: its column sent', delivered(warmupDone), () => classroomDb(), CURRENT],
    // The warm-up was already finished before this write: only the before record says so.
    ['nothing that counts changed', delivered((grades) => ({ ...grades, lastSeenAt: 'now' })), () => classroomDb({ grade: warmupDone({}) }), CURRENT],
    ['a student of this district', delivered(stamped(CURRENT)), () => classroomDb(), CURRENT],
    ['a student of another district', delivered(stamped(OTHER_DISTRICT)), () => classroomDb(), OTHER_DISTRICT],
    ['Google refuses the return', delivered(warmupDone), () => classroomDb({ states: 'CREATED', refuse: (step, courseWorkId, state) => (step === 'return' && state !== 'TURNED_IN' ? new Error('Precondition check failed.') : null) }), CURRENT],
  ];
  const outcomes = [];
  for (const [label, event, setup, district] of cases) {
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(SECTION, name, event, setup, { district, name, unknownDistrict: false }, `${name}, ${label}`, { dump: passbackDump, extra: classroomCalls });
    outcomes.push([label, ran.outcome.failed ? `failed: ${ran.outcome.failed.message}` : ran.extra.calls.map(({ step, courseWorkId }) => `${step} ${courseWorkId}`).join(', ') || 'no Classroom call']);
  }
  // The same Classroom calls, side by side (with Google's refusals); the trigger runs as the student's own district.
  assert.deepEqual(outcomes, [
    ['a finished warm-up: its column sent', 'list a1-warmup, patch a1-warmup, return a1-warmup'],
    ['nothing that counts changed', 'no Classroom call'],
    ['a student of this district', 'list a1-warmup, patch a1-warmup, return a1-warmup'],
    ['a student of another district', 'list a1-warmup, patch a1-warmup, return a1-warmup'],
    ['Google refuses the return', 'list a1-warmup, patch a1-warmup, return a1-warmup'],
  ]);
});

test('classroomSectionEntry.js: the two scheduled jobs, wrapped, behave exactly as before', async () => {
  const outcomes = [];
  const asJob = (name) => ({ district: CURRENT, name, unknownDistrict: false });
  const queueDue = () => {
    google = fakeGoogle();
    return documentDb({
      'classroomPushQueue/e1': { assignmentId: 'a1', studentId: STUDENT, notBefore: requireFromFunctions('firebase-admin/firestore').Timestamp.fromMillis(NOW - 60_000), quotaRetry: 0 },
      'classroomLinks/link-warmup': sectionLink('warmup'),
      [`grades/${STUDENT}`]: { classId: 'c1' },
    });
  };
  const cases = [
    ['queueClassroomSectionGradeCheckpoints', 'two columns past due: final pushes queued', () => classroomDb({ dueAt: new Date(NOW - 3_600_000).toISOString() }), passbackDump],
    ['queueClassroomSectionGradeCheckpoints', 'nothing published', () => { google = fakeGoogle(); return passbackFirestore({}); }, passbackDump],
    ['drainClassroomPushQueue', 'one push due', queueDue, undefined],
    ['drainClassroomPushQueue', 'nothing due', () => { google = fakeGoogle(); return documentDb(); }, undefined],
    ['drainClassroomPushQueue', 'the database down', () => { google = fakeGoogle(); return documentDb({}, { failing: true }); }, undefined],
  ];
  for (const [name, label, setup, dump] of cases) {
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(SECTION, name, { scheduleTime: '2026-12-04T15:00:00.000Z' }, setup, asJob(name), `${name}, ${label}`, { ...(dump ? { dump } : {}), extra: classroomCalls });
    if (label.includes('queued')) assert.ok(ran.after.some(([path]) => path.startsWith('classroomPushQueue/')), `${label}: it queued`);
    outcomes.push([name, label, ran.outcome.failed ? (ran.outcome.failed.theSharedFailure ? 'the database\'s own error' : ran.outcome.failed.message) : 'done', ran.logged.length]);
  }
  // One district (the current one): nothing caught, nothing logged by the wrapper; the database's own error reaches the platform.
  assert.deepEqual(outcomes, [
    ['queueClassroomSectionGradeCheckpoints', 'two columns past due: final pushes queued', 'done', 0],
    ['queueClassroomSectionGradeCheckpoints', 'nothing published', 'done', 0],
    ['drainClassroomPushQueue', 'one push due', 'done', 1],
    ['drainClassroomPushQueue', 'nothing due', 'done', 0],
    ['drainClassroomPushQueue', 'the database down', 'the database\'s own error', 0],
  ]);
});

test('which functions reached a write in this proof, and why the others do not write (the lead, 2026-12-10)', () => {
  // A read by design: reading a room's experience settings answers, which its table shows.
  assert.deepEqual([...RAN].filter((name) => !WROTE.has(name)).sort(), ['getLiveChallengeExperience']);
});

test('as shipped (R2 on), one district: every case above answers the same, but for records naming a district the platform does not have', async () => {
  const UNLABELLED = ['a finished warm-up: its column sent', 'nothing that counts changed', 'a student of this district', 'Google refuses the return'];
  // Every case above was also run wrapped with R2's switches as shipped, on the same database, and compared with
  // its wrapped run as before (wrappedFunctionsProof.mjs compareCase). The callables and the two jobs: nothing
  // differs. The two triggers, as shipped, run only as a district a record only the server writes gives:
  assert.deepEqual(Object.fromEntries(AS_SHIPPED_DIFFERENCES), {
    'shadowAssignmentKeys, an assignment of another district': ['database', 'log', 'requests', 'touches'],
    'shadowAssignmentKeys, deleted (the district from before)': ['database', 'log', 'requests', 'touches'],
    ...Object.fromEntries(UNLABELLED.map((label) => [`syncSectionGradeToClassroom, ${label}`, ['log', 'requests']])),
    'syncSectionGradeToClassroom, a student of another district': ['database', 'log', 'outside calls', 'requests', 'touches'],
  });
  // An assignment stamped with a district the platform does not have: refused and logged, its keys left as they were.
  ['shadowAssignmentKeys, an assignment of another district', 'shadowAssignmentKeys, deleted (the district from before)'].forEach((where) => {
    assert.deepEqual(asShippedSummaryOf(where), {
      answer: 'answered',
      wrote: false,
      logged: [['error', 'shadowAssignmentKeys: the record names "north-district", which is not a known active district; the trigger did not run.']],
      districts: [null],
    }, where);
  });
  // A grade whose class (classes/c1) names no district: while one district is known, that district's (functions/lib/
  // oneKnownDistrict.js, the integrator's ruling of 2026-12-27): the same database, the same Classroom calls, the same
  // log but for the class, named once.
  UNLABELLED.forEach((label) => {
    const where = `syncSectionGradeToClassroom, ${label}`;
    const { before, shipped } = AS_SHIPPED_RUNS.get(where);
    assert.deepEqual([shipped.after, shipped.extra, shipped.touched], [before.after, before.extra, before.touched], where);
    assert.deepEqual(asShippedSummaryOf(where).logged[0], ['warn', `classes/c1 names no district: taken as ${CURRENT}'s, the only district known. Give it its district (the backfill) before a second district is known.`], where);
    assert.deepEqual(shipped.logged.slice(1).map(([level, message]) => [level, message]), before.logged.map(([level, message]) => [level, message]), where);
  });
  // Once a second district is known: refused and logged, no Classroom call, nothing written.
  const besideASecond = () => { const db = classroomDb(); Object.entries(SECOND_DISTRICT_ACTIVE).forEach(([place, record]) => db.store.set(place, record)); return db; };
  classroomCalls();
  const refused = await runAsShipped(SECTION, 'syncSectionGradeToClassroom', delivered(warmupDone), { makeDb: besideASecond, dump: passbackDump, nowMs: NOW });
  assert.deepEqual([refused.touched.writes, refused.logged.map(([level, message]) => [level, message])], [0, [['error', 'syncSectionGradeToClassroom: nothing the browser cannot write gives this record\'s district (classes/c1); the trigger did not run.']]]);
  assert.deepEqual(refused.requests, [null], 'the handler never ran, so no Classroom call: only the refusal\'s own log line');
  assert.deepEqual(asShippedSummaryOf('syncSectionGradeToClassroom, a student of another district').logged, [['error', 'syncSectionGradeToClassroom: the record names "north-district", which is not a known active district; the trigger did not run.']]);
  // The class stamped with the district, as the backfill leaves it: as shipped, the same as before. The column is
  // sent, the same database after, the same Classroom calls, as a request of the student's district.
  const name = 'syncSectionGradeToClassroom';
  const stampedClass = () => { const db = classroomDb(); db.store.set('classes/c1', { name: 'Period 1', [DISTRICT_FIELD]: CURRENT }); return db; };
  for (const [label, change] of [['a finished warm-up', warmupDone], ['a student of this district', stamped(CURRENT)]]) {
    const options = { makeDb: stampedClass, dump: passbackDump, nowMs: NOW };
    // eslint-disable-next-line no-await-in-loop
    const wasRun = await runOnce(modulesOf(SECTION).wrapped, name, delivered(change), options);
    const was = { ...wasRun, extra: classroomCalls() };
    // eslint-disable-next-line no-await-in-loop
    const nowRun = await runAsShipped(SECTION, name, delivered(change), options);
    const now = { ...nowRun, extra: classroomCalls() };
    assert.deepEqual(now.extra.calls.map(({ step, courseWorkId }) => `${step} ${courseWorkId}`), ['list a1-warmup', 'patch a1-warmup', 'return a1-warmup'], `${label}: its column sent`);
    assert.deepEqual([now.outcome, now.after, now.logged, now.extra], [was.outcome, was.after, was.logged, was.extra], `${label}: the same as before`);
    assert.ok(now.requests.length > 0);
    now.requests.forEach((seen) => assert.deepEqual(seen, { district: CURRENT, name, unknownDistrict: false }, label));
  }
});

test('the same cases with the district\'s own settings read (the second settings release): each the same, and nobody is newly refused', () => {
  // compareCase holds each case to it (wrappedFunctionsProof.mjs sameWithTheDistrictsOwnSettings).
  assert.ok(OWN_SETTINGS_RUNS.same > 0);
  assert.deepEqual([...OWN_SETTINGS_RUNS.refused].sort(), []);
});
