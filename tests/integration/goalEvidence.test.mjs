// The teacher's goal evidence report against a real Firestore (getGoalEvidenceReport; the owner's Q140).
// Run through `npm run test:challenge-finish` (every tests/integration/*.test.mjs, in the Firestore emulator).
//
// The deployed callables, a made-up class, and every kind of goal. The rule is unit tested in
// tests/platform/goalEvidence.test.mjs and who may ask in tests/platform/goalEvidenceCallable.test.mjs. This suite holds:
//   * reached, moved up, not yet, running and ended by a combine; and a student who moved, was turned off, was combined
//     and was deleted, none of whom is shown;
//   * a report sends the database only reads, and every document of this suite is the same before and after it (the
//     other suites run beside this one on the same database, so theirs change on their own);
//   * each result is the one getMyGoal then saves for the same goal;
//   * in a class that names no district, the goal a student is served is the one their teacher is shown, while one district is
//     known; once a second is, both are refused;
//   * 200 full-size lessons (87 KB each, about 17 MB) are read, with the time and memory it took said in the output; 201
//     say the class work may be incomplete.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withActiveRecords, withSecondDistrict } from '../platform/helpers/knownDistricts.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');
const functionsRequire = createRequire(path.join(repo, 'functions/index.js'));
// The backend starts the admin app itself, on the emulator's project (GCLOUD_PROJECT).
const backend = functionsRequire('./platformEntry.js');
const { getFirestore, Timestamp } = functionsRequire('firebase-admin/firestore');
const db = getFirestore();
const tenancy = await import('../../functions/shared/districtTenancy.mjs');
const { standInDistrictFeaturesForTest } = await import('../../functions/shared/districtFeatureGate.mjs');
const { currentDistrictFeatures } = await import('../../functions/shared/districtFeatures.mjs');
const { resolveDistrictProfile } = await import('../../functions/shared/districtProfile.mjs');
const { goalEndsAt, goalLastWeek } = await import('../../functions/shared/studentGoals.mjs');
const { MASTERY_STATUS_CODE, shiftWeekKey } = await import('../../functions/shared/masteryHistory.mjs');

const DISTRICT = resolveDistrictProfile().id;
const DAY = 86_400_000;
const NOW = Date.now();
const TEACHER = 'goal.evidence@example.test';
const CLASS = 'ge-class';
const BIG_CLASS = 'ge-big-class';

const turnedOn = async (run) => {
  const restoreFeatures = standInDistrictFeaturesForTest({ ...currentDistrictFeatures(), studentGoals: true });
  const restoreTenancy = tenancy.standInDistrictTenancyForTest({ ...tenancy.DISTRICT_TENANCY, stampNewWrites: true });
  try { return await run(); } finally { restoreTenancy(); restoreFeatures(); }
};
const teacherAuth = { uid: 'ge-teacher', token: { role: 'teacher', email: TEACHER, email_verified: true, [tenancy.DISTRICT_FIELD]: DISTRICT } };
const reportFor = (classId) => turnedOn(() => backend.getGoalEvidenceReport.run({ auth: teacherAuth, data: { classId } }));
const myGoal = (studentId) => turnedOn(() => backend.getMyGoal.run({
  auth: { uid: `student:${studentId}`, token: { role: 'student', studentId, [tenancy.DISTRICT_FIELD]: DISTRICT } }, data: {},
}));
/**
 * What a run asks of Firestore, by request name: every request of the server library, read or write, goes through
 * db.request or db.requestStream. This process runs one suite, so the requests are the report's own.
 */
const requestsOf = async (run) => {
  const names = new Set();
  const own = { request: db.request, requestStream: db.requestStream };
  for (const [method, send] of Object.entries(own)) db[method] = function record(name, ...rest) { names.add(name); return send.call(this, name, ...rest); };
  try { return { result: await run(), names: [...names].sort() }; } finally { for (const method of Object.keys(own)) delete db[method]; }
};
/** Every document of this suite (a made-up id starts with ge-), subcollections included, as text. */
const ours = (at, text) => /(^|\/)ge-/.test(at) || text.includes('"ge-') || text.includes(TEACHER);
const everything = async () => {
  const seen = {};
  const walk = async (collection) => {
    const { docs } = await collection.get();
    for (const doc of docs) {
      const text = JSON.stringify(doc.data());
      if (ours(doc.ref.path, text)) seen[doc.ref.path] = text;
      for (const child of await doc.ref.listCollections()) await walk(child); // eslint-disable-line no-await-in-loop
    }
  };
  for (const collection of await db.listCollections()) await walk(collection); // eslint-disable-line no-await-in-loop
  return seen;
};
const put = (at, data) => db.doc(at).set({ [tenancy.DISTRICT_FIELD]: DISTRICT, ...data });
const goalRecord = ({ studentId, classId = CLASS, daysAgo = 45, target = 'oneLevel', status = 'active', standard = 'A.3C' }) => ({
  studentId, classId, standard, kind: 'skill', target, start: { status: 'Developing', estimate: 61 }, plan: { when: 'feelStuck', will: 'askMyTeacher' },
  startsAt: NOW - daysAgo * DAY, endsAt: goalEndsAt(NOW - daysAgo * DAY), status, verdictWeek: null, hasOwnWords: true,
  authorizedTeacherEmails: [TEACHER], suggestedBy: 'student', createdAt: NOW - daysAgo * DAY, updatedAt: NOW - daysAgo * DAY,
});
/** A student with one goal, their words on it, and (ended) the levels of its last whole week and of the week after. */
const seedStudent = async (name, { endLevel = null, goal = {}, record = {} } = {}) => {
  const studentId = `ge-${name}`;
  const goalData = goalRecord({ studentId, ...goal });
  await Promise.all([
    put(`grades/${studentId}`, { classId: CLASS, status: 'active', firstName: name, lastName: 'Madeup', assignedTeacherEmail: TEACHER, ...record }),
    put(`studentGoals/${studentId}-goal`, goalData),
    put(`studentGoalWords/${studentId}-goal`, { studentId, classId: CLASS, text: `typed-by-${name}`, expireAt: Timestamp.fromMillis(NOW + DAY) }),
    put(`studentMasteryProfiles/${studentId}`, { profiles: {
      'A.3C': { mastery: { estimate: 60 }, dimensions: { eligibleGradeLevelEvents: 4, independentSuccesses: 1, dokRepresented: [1, 2] }, accumulator: { effectiveWeight: 4 } },
    } }),
    ...(endLevel ? [put(`studentMasteryHistory/${studentId}`, { weeks: {
      [goalLastWeek(goalData)]: { skills: { 'A.3C': [72, MASTERY_STATUS_CODE[endLevel]] }, updatedAt: NOW },
      [shiftWeekKey(goalLastWeek(goalData), 1)]: { skills: { 'A.3C': [12, MASTERY_STATUS_CODE['Needs Attention']] }, updatedAt: NOW },
    } })] : []),
  ]);
  return studentId;
};

test('a made-up class: every kind of goal, the students who are not shown, nothing written, and the results getMyGoal then saves', async () => {
  await put(`classes/${CLASS}`, { teacherOfRecord: TEACHER, status: 'active' });
  await seedStudent('reached', { endLevel: 'Secure' });
  await seedStudent('movedUp', { endLevel: 'Secure', goal: { target: 'mastered' } });
  await seedStudent('notYet', { endLevel: 'Developing' });
  await seedStudent('running', { goal: { daysAgo: 6 } });
  await seedStudent('returned', { goal: { status: 'switched' } });
  await seedStudent('moved', { endLevel: 'Secure', record: { classId: 'ge-another-class' } });
  await seedStudent('off', { endLevel: 'Secure', record: { status: 'disabled' } });
  await seedStudent('combined', { goal: { status: 'switched' }, record: { mergedInto: 'ge-reached' } });
  const deleted = await seedStudent('deleted', { endLevel: 'Secure' });
  await db.doc(`grades/${deleted}`).delete();
  await put('assignments/ge-lesson', { title: 'Slope from tables', assignedClassIds: [CLASS], releaseAt: new Date(NOW - 30 * DAY).toISOString(), sections: [{ questions: [
    { alignments: [{ framework: 'teks', code: 'A.3C', role: 'primary' }] }, { alignments: [{ framework: 'teks', code: 'A.2B', role: 'primary' }] }] }] });
  const recommend = (id, studentId, daysAgo, extra = {}) => put(`studentPathInterventionAudit/${id}`, {
    studentId, classId: CLASS, teacherEmail: TEACHER, teksCode: 'A.3C', action: 'recommend', createdAt: Timestamp.fromMillis(NOW - daysAgo * DAY), ...extra });
  await recommend('ge-r1', 'ge-reached', 20);
  await recommend('ge-r2', 'ge-notYet', 19);
  await recommend('ge-r3', 'ge-notYet', 18, { action: 'clear', teksCode: null });
  await recommend('ge-r4', 'ge-movedUp', 20, { teacherEmail: 'another@example.test' });

  const before = await everything();
  assert.ok(Object.keys(before).length > 30, 'the suite finds its own documents');
  const { result: report, names } = await requestsOf(() => reportFor(CLASS));
  assert.deepEqual(names, ['batchGetDocuments', 'runQuery'], 'reads, and nothing else');
  assert.deepEqual(await everything(), before, 'every document is the same');
  assert.ok((await requestsOf(() => db.doc('ge-check/write').set({ a: 1 }))).names.includes('commit'), 'a write would have been seen');

  assert.equal(report.studentsInClass, 5);
  assert.deepEqual(report.totals, { students: 4, reached: 1, movedUp: 1, notYet: 1, running: 1 });
  assert.deepEqual(report.limits, { goals: false, recommendations: false, assignments: false });
  const rows = Object.fromEntries(report.students.map((row) => [row.name, [row.started, row.now, row.status]]));
  assert.deepEqual(rows, {
    'reached Madeup': ['Developing', 'Secure', 'reached'],
    'movedUp Madeup': ['Developing', 'Secure', 'movedUp'],
    'notYet Madeup': ['Developing', 'Developing', 'notYet'],
    'running Madeup': ['Developing', 'Developing', 'active'],
    'returned Madeup': ['Developing', null, 'switched'],
  });
  assert.deepEqual(report.skills.map(({ standard, students, started, now }) => ({ standard, students, started, now })), [{
    standard: 'A.3C', students: 4, started: [{ level: 'Developing', students: 4 }], now: [{ level: 'Developing', students: 2 }, { level: 'Secure', students: 2 }],
  }]);
  assert.deepEqual(report.skills[0].classWork.map(({ day: _day, ...entry }) => entry), [
    { kind: 'assignment', dated: 'opened', title: 'Slope from tables', questions: 1, of: 2 },
    { kind: 'myRecommendation', students: 1 },
  ]);
  const answer = JSON.stringify(report);
  assert.equal(/typed-by|@|estimate|percent|average/i.test(answer), false, answer);

  // The student opens their goals: getMyGoal settles and saves. It saves what the report had said, and the report stays the same.
  for (const row of report.students.filter((entry) => !['active', 'switched'].includes(entry.status))) {
    await myGoal(row.studentId); // eslint-disable-line no-await-in-loop
    const saved = (await db.doc(`studentGoals/${row.studentId}-goal`).get()).data(); // eslint-disable-line no-await-in-loop
    assert.equal(saved.status, row.status, row.name);
  }
  assert.deepEqual(await reportFor(CLASS), report, 'the same report once the results are saved');
});

test('a class that names no district: the goal its student is served is the one its teacher is shown; once a second district is known both are refused', async () => {
  await db.doc('classes/ge-no-label').set({ teacherOfRecord: TEACHER, status: 'active' });
  const studentId = await seedStudent('nolabel', { goal: { classId: 'ge-no-label', daysAgo: 6 }, record: { classId: 'ge-no-label' } });
  // The other suites write district records on this database, so how many are active is stood in; the rest is read here.
  await withActiveRecords([], async () => {
    assert.equal((await myGoal(studentId)).active?.standard, 'A.3C');
    const { students, totals } = await reportFor('ge-no-label');
    assert.deepEqual([students.map((row) => [row.studentId, row.standard, row.status]), totals.running], [[[studentId, 'A.3C', 'active']], 1]);
  });
  await withSecondDistrict(async () => {
    for (const ask of [() => myGoal(studentId), () => reportFor('ge-no-label')]) await assert.rejects(ask, { code: 'failed-precondition' }); // eslint-disable-line no-await-in-loop
  });
});

test('200 full-size lessons are read and counted; 201 say the class work may be incomplete', async (t) => {
  await put(`classes/${BIG_CLASS}`, { teacherOfRecord: TEACHER, status: 'active' });
  await seedStudent('big', { record: { classId: BIG_CLASS }, goal: { classId: BIG_CLASS, daysAgo: 6 } });
  // A real lesson's questions, repeated to 87 KB: what the built-in lessons average.
  const lesson = JSON.parse(fs.readFileSync(path.join(repo, 'docs/assignments/Algebra1_Linear_Multiple_Representations_V5_FAMILY_UPDATED.json'), 'utf8'));
  const questions = lesson.sections.flatMap((section) => section.questions);
  // Firestore holds no list inside a list; the size is what matters here, so such a value is kept as its text.
  const storable = (value, inList = false) => {
    if (Array.isArray(value)) return inList ? JSON.stringify(value) : value.map((entry) => storable(entry, true));
    return value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, storable(entry)])) : value;
  };
  const sections = [];
  while (JSON.stringify(sections).length < 87 * 1024) sections.push({ questions: questions.map((question) => storable(question)) });
  const bytes = JSON.stringify(sections).length;
  const addLessons = async (from, to) => {
    for (let start = from; start < to; start += 20) {
      const batch = db.batch();
      for (let i = start; i < Math.min(to, start + 20); i += 1) {
        batch.set(db.doc(`assignments/ge-big-${String(i).padStart(3, '0')}`), { title: `Lesson ${i}`, assignedClassIds: [BIG_CLASS], createdAt: Timestamp.fromMillis(NOW - DAY), sections, [tenancy.DISTRICT_FIELD]: DISTRICT });
      }
      await batch.commit(); // eslint-disable-line no-await-in-loop
    }
  };
  const onSkill = questions.filter((question) => question.alignments?.some((entry) => entry.code === 'A.3C' && entry.role === 'primary')).length * sections.length;
  assert.ok(onSkill > 0);
  await addLessons(0, 200);

  const start = { at: performance.now(), rss: process.memoryUsage().rss };
  let peak = start.rss;
  const watch = setInterval(() => { peak = Math.max(peak, process.memoryUsage().rss); }, 10);
  const whole = await reportFor(BIG_CLASS);
  clearInterval(watch);
  t.diagnostic(`200 lessons of ${bytes} bytes (${(200 * bytes / 1e6).toFixed(1)} MB): ${Math.round(performance.now() - start.at)} ms; memory ${Math.round(start.rss / 1e6)} MB before, ${Math.round(peak / 1e6)} MB at the most`);
  assert.equal(whole.limits.assignments, false);
  assert.equal(whole.skills[0].classWork.length, 200);
  assert.ok(whole.skills[0].classWork.every((entry) => entry.questions === onSkill && entry.dated === 'created'));

  await addLessons(200, 201);
  const past = await reportFor(BIG_CLASS);
  assert.deepEqual([past.limits.assignments, past.skills[0].classWork.length], [true, 200]);
});
