// Student goals against a real Firestore (functions/lib/studentGoalStore.js; the goal-setting design, 5.1 to 5.4).
// Run through `npm run test:challenge-finish` (every tests/integration/*.test.mjs, in the Firestore emulator).
//
// The rule is unit tested in tests/platform/studentGoals.test.mjs and the callables' gates in
// tests/platform/studentGoalsCallables.test.mjs. This suite holds what the records do:
//   * a goal is written with its district from its first write (the real stamp, stamping on), and its words,
//     where allowed, in a record of their own whose expireAt is a date equal to the goal's end;
//   * one running goal per class: a second is refused and nothing is written;
//   * a goal whose end has passed is settled by the next read (its verdict from the history at its end) and its
//     words deleted in the same transaction, and it is settled the same whatever day it is read;
//   * setting a new goal settles an ended one in the same transaction;
//   * the reads are bounded: at most 200 evidence events, from the last six weeks.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');

const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
if (!admin.apps.length) admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'mathmaster-finish-harness' });
const db = admin.firestore();
const { Timestamp } = admin.firestore;
const store = require(path.join(repo, 'functions/lib/studentGoalStore.js'));
const tenancy = await import(path.join(repo, 'functions/shared/districtTenancy.mjs'));
const { resolveDistrictProfile } = await import(path.join(repo, 'functions/shared/districtProfile.mjs'));
const { MASTERY_STATUS_CODE } = await import(path.join(repo, 'functions/shared/masteryHistory.mjs'));

const DISTRICT = resolveDistrictProfile().id;
const DAY = 86_400_000;
const NOW = Date.parse('2027-01-12T15:00:00.000Z');
let counter = 0;

/** The real stamp with stamping on, as the callable gets it for a sign-in labelled with the district. */
const stampOn = () => {
  const restore = tenancy.standInDistrictTenancyForTest({ ...tenancy.DISTRICT_TENANCY, stampNewWrites: true });
  try {
    return tenancy.districtStamper({ uid: 'student', token: { role: 'student', [tenancy.DISTRICT_FIELD]: DISTRICT } });
  } finally {
    restore();
  }
};
const stampWith = (stamp) => (place, record) => {
  const restore = tenancy.standInDistrictTenancyForTest({ ...tenancy.DISTRICT_TENANCY, stampNewWrites: true });
  try { return stamp(place, record); } finally { restore(); }
};

/** A student with a Developing 8.5I (and a Secure 8.8C a DOK-3 success makes Mastered reachable on) and recent work. */
const seedStudent = async ({ events = 4, oldEvents = 0 } = {}) => {
  counter += 1;
  const studentId = `sg-student-${counter}`;
  await db.collection('studentMasteryProfiles').doc(studentId).set({ profiles: {
    '8.5I': { mastery: { estimate: 60 }, dimensions: { eligibleGradeLevelEvents: 4, independentSuccesses: 1, dokRepresented: [1, 2] }, accumulator: { effectiveWeight: 4 } },
    '8.8C': { mastery: { estimate: 75 }, dimensions: { eligibleGradeLevelEvents: 4, independentSuccesses: 2, dokRepresented: [2, 3] }, accumulator: { effectiveWeight: 4 } },
  } });
  const batch = db.batch();
  for (let n = 0; n < events + oldEvents; n += 1) {
    const old = n >= events;
    batch.set(db.collection('grades').doc(studentId).collection('evidenceEvents').doc(`e${n}`), {
      eventKey: `e${n}`, occurredAt: NOW - (old ? 50 : 1) * DAY - n, alignmentKeys: [n % 2 ? 'texas:8.8C' : 'texas:8.5I'],
      performance: { score: 1, isCorrect: true, attemptNumber: 1 }, source: { kind: 'assignment', activityRole: 'practice' }, supportUsage: {},
    });
  }
  await batch.commit();
  return studentId;
};
const setHistory = (studentId, weeks) => db.collection('studentMasteryHistory').doc(studentId).set({
  weeks: Object.fromEntries(Object.entries(weeks).map(([key, status]) => [key, { skills: { '8.5I': [70, MASTERY_STATUS_CODE[status]] }, updatedAt: NOW }])),
});

const GOAL = { standard: '8.5I', kind: 'skill', target: 'oneLevel', plan: { when: 'getOneWrong', will: 'workedExampleBeforeNext' } };
const set = (studentId, data, { now = NOW, ownWordsAllowed = false, stamp = stampWith(stampOn()) } = {}) => store.setGoal(db, {
  studentId, classId: 'sg-class', teacherEmails: ['sg.teacher@example.test'], data, ownWordsAllowed, stamp, now, Timestamp,
});
const goalsOf = async (studentId) => (await db.collection('studentGoals').where('studentId', '==', studentId).get()).docs.map((doc) => ({ id: doc.id, ...doc.data() }));
const wordsOf = async (goalId) => db.collection('studentGoalWords').doc(goalId).get();

test('a goal is written with its district from its first write; its words, where allowed, in their own record expiring at its end', async () => {
  const studentId = await seedStudent();
  const goal = await set(studentId, { ...GOAL, ownWords: 'I want to stop guessing b.' }, { ownWordsAllowed: true });
  const [stored] = await goalsOf(studentId);
  assert.equal(stored.id, goal.id);
  assert.equal(stored[tenancy.DISTRICT_FIELD], DISTRICT, 'stamped at the first write');
  assert.deepEqual([stored.standard, stored.status, stored.hasOwnWords, stored.start.status, stored.endsAt], ['8.5I', 'active', true, 'Developing', NOW + 21 * DAY]);
  assert.equal(JSON.stringify(stored).includes('guessing'), false, 'the words are never on the goal');
  const words = await wordsOf(goal.id);
  assert.equal(words.data().text, 'I want to stop guessing b.');
  assert.equal(words.data()[tenancy.DISTRICT_FIELD], DISTRICT, 'the words are stamped too');
  assert.ok(words.data().expireAt instanceof Timestamp, 'the time-to-live field is a date');
  assert.equal(words.data().expireAt.toMillis(), stored.endsAt, 'and it is the goal\'s end');
  assert.equal(goal.ownWords, 'I want to stop guessing b.');
});

test('typed words refused where the district has not turned them on: nothing is written', async () => {
  const studentId = await seedStudent();
  await assert.rejects(set(studentId, { ...GOAL, ownWords: 'mine' }, { ownWordsAllowed: false }), (error) => error.code === 'invalid-argument');
  assert.deepEqual(await goalsOf(studentId), []);
});

test('one running goal per class: a second is refused and nothing is written', async () => {
  const studentId = await seedStudent();
  await set(studentId, GOAL);
  await assert.rejects(set(studentId, { ...GOAL, standard: '8.8C' }, { now: NOW + DAY }), (error) => error.code === 'failed-precondition' && /already have a goal/.test(error.message));
  assert.equal((await goalsOf(studentId)).length, 1);
});

test('an ended goal is settled by the next read, its words deleted in the same transaction, the same whatever day it is read', async () => {
  const verdicts = [];
  for (const readAfter of [1, 30]) {
    // eslint-disable-next-line no-await-in-loop
    const studentId = await seedStudent();
    // eslint-disable-next-line no-await-in-loop
    const goal = await set(studentId, { ...GOAL, ownWords: 'mine' }, { ownWordsAllowed: true });
    // The week of the end reads Secure; a later week (after the end) reads Needs Attention and must not count.
    // eslint-disable-next-line no-await-in-loop
    await setHistory(studentId, { '2027-01-25': 'Secure', '2027-02-15': 'Needs Attention' });
    // eslint-disable-next-line no-await-in-loop
    const before = await store.goalsFor(db, { studentId, classId: 'sg-class', now: NOW + DAY });
    assert.equal(before.active?.id, goal.id, 'running before its end');
    assert.equal(before.active.ownWords, 'mine');
    assert.deepEqual(before.active.week, { tries: 2, right: 2, onOwn: 2, withHelp: 0 }, 'this week\'s tries on its skill');
    // eslint-disable-next-line no-await-in-loop
    const after = await store.goalsFor(db, { studentId, classId: 'sg-class', now: NOW + (21 + readAfter) * DAY });
    assert.equal(after.active, null);
    verdicts.push(after.past.map((entry) => [entry.id === goal.id, entry.status]));
    // eslint-disable-next-line no-await-in-loop
    const [stored] = await goalsOf(studentId);
    assert.deepEqual([stored.status, stored.verdictWeek], ['reached', '2027-01-25']);
    // eslint-disable-next-line no-await-in-loop
    assert.equal((await wordsOf(goal.id)).exists, false, 'the words went with the settling');
  }
  assert.deepEqual(verdicts, [[[true, 'reached']], [[true, 'reached']]], 'a day after the end or a month after: the same verdict');
});

test('setting a new goal after one has ended settles the old one in the same transaction', async () => {
  const studentId = await seedStudent();
  const first = await set(studentId, { ...GOAL, ownWords: 'old words' }, { ownWordsAllowed: true });
  const second = await set(studentId, { ...GOAL, standard: '8.8C' }, { now: NOW + 22 * DAY });
  const stored = Object.fromEntries((await goalsOf(studentId)).map((goal) => [goal.id, goal.status]));
  assert.deepEqual(stored, { [first.id]: 'notYet', [second.id]: 'active' }, 'no history week: not yet');
  assert.equal((await wordsOf(first.id)).exists, false);
});

test('Mastered is a target only where the student has met the harder question it needs', async () => {
  const studentId = await seedStudent();
  await assert.rejects(set(studentId, { ...GOAL, target: 'mastered' }), (error) => error.code === 'invalid-argument' && /one level up/.test(error.message));
  const goal = await set(studentId, { ...GOAL, standard: '8.8C', target: 'mastered' });
  assert.equal(goal.target, 'mastered');
});

test('the reads are bounded: at most 200 evidence events, from the last six weeks', async () => {
  const studentId = await seedStudent({ events: 230, oldEvents: 5 });
  const facts = await store.readGoalFacts(db, studentId, { now: NOW });
  assert.equal(facts.facts.length, 200);
  assert.ok(facts.facts.every((fact) => fact.occurredAt >= NOW - 42 * DAY));
  const suggestions = await store.suggestGoals(db, { studentId, classId: 'sg-class', now: NOW });
  assert.deepEqual(suggestions.skills.map((skill) => skill.standard).sort(), ['8.5I', '8.8C']);
});
