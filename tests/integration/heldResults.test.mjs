/*
 * HELD QUIZ AND TEST RESULTS AND THE SKILL RECORD (functions/lib/heldResults.js;
 * the owner's Q482, 24 December 2026), AGAINST REAL FIRESTORE.
 *
 * With HELD_RESULTS_WAIT on, an answer to a question whose results the teacher
 * still holds has its evidence record kept in grades/{id}/heldEvidenceEvents.
 * It moves to evidenceEvents, once, when the question is no longer held.
 *
 * This drives the REAL ingestStudentSubmissions and checkpoint sweep, the REAL
 * release trigger, and hands each record that reaches evidenceEvents to the
 * REAL skill trigger. Run through npm run test:challenge-finish. Synthetic
 * identities only.
 */
import test, { after, afterEach, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const { db, fns, repo, studentRequest, teacherRequest } = await import('./canonicalPersistenceHarness.mjs');
const { buildSubmissionEnvelope } = await import('../../functions/shared/submissionEnvelope.mjs');
const { emptyQuestionRecord } = await import('../../functions/shared/attemptPolicy.mjs');
const goals = await import('../../functions/shared/studentGoals.mjs');
const { weekKeyFor } = await import('../../functions/shared/weeklyPathGrade.mjs');
const { loadStudentMasteryState } = await import('../../src/platform/mastery/studentMasteryState.js');
const { buildStudentPathOptions } = await import('../../src/platform/path/studentPathOptions.js');
const { collectStudentEvidence } = await import('../../src/masteryEngine.js');
const { getStoredAssignmentQuestions } = await import('../../src/platform/contract/storedAssignmentV5.js');
const { deviceEntryForSkills } = await import('../../functions/shared/heldResults.mjs');
const require = createRequire(import.meta.url);
const { goalsFor } = require(path.join(repo, 'functions/lib/studentGoalStore.js'));
const heldResults = require(path.join(repo, 'functions/lib/heldResults.js'));

const PREFIX = 'heldresults';
const CLASS = `${PREFIX}-class`;
const TEACHER = 'held.results.teacher@example.test';
const SKILL = 'A.5A';
const DAY = 86_400_000;
const NOW = Date.now();
const students = new Set();
const lessons = new Set();
const switchOn = () => { globalThis.__HELD_RESULTS_WAIT__ = true; };
const switchOff = () => { delete globalThis.__HELD_RESULTS_WAIT__; };

const question = (lesson, index, role) => ({
  questionId: `${lesson}-q${index}`, id: `${lesson}-q${index}`, type: 'literal', activityRole: role,
  prompt: `Question ${index}.`, solveFor: 'y', acceptedAnswers: ['9'], teks: [SKILL],
});
/** A lesson: `roles` names each question's section, in order. */
const lessonOf = (id, roles, fields = {}) => ({
  title: `Held results ${id}`, assignedClassIds: [CLASS], schemaVersion: 5,
  releaseAt: new Date(Date.now() - DAY).toISOString(), dueAt: new Date(Date.now() + DAY).toISOString(),
  sections: roles.map((role, index) => ({ id: `${id}-s${index}`, role, title: role, questions: [question(id, index, role)] })),
  sectionAccess: Object.fromEntries(roles.map((role) => [role, { defaultState: 'open', overridesByClassId: {} }])),
  feedbackReleased: false, feedbackReleasedAt: null, ...fields,
});
const makeLesson = async (name, roles, fields) => {
  const id = `${PREFIX}-${name}`;
  lessons.add(id);
  await db.collection('assignments').doc(id).set(lessonOf(id, roles, fields));
  return id;
};
const makeStudent = async (name) => {
  const id = `${PREFIX}-${name}`;
  students.add(id);
  await db.collection('grades').doc(id).set({ classId: CLASS, classPeriod: 'Period 1', assignedTeacherEmail: TEACHER, status: 'active', gradesByAssignment: {} });
  return id;
};

const answer = async (studentId, assignmentId, questionIndex, role, value = '9') => {
  const envelope = buildSubmissionEnvelope({
    actionId: `${studentId}-${assignmentId}-${questionIndex}`, studentId, assignmentId, questionIndex,
    questionId: `${assignmentId}-q${questionIndex}`, variantIndex: 0, activityRole: role, capturedAt: Date.now(),
    kind: 'ordinarySubmission', previousTotalAttempts: 0, record: { ...emptyQuestionRecord(), totalAttempts: 1, attemptCount: 1 },
    response: { kind: 'opaque', type: 'literal', value, fields: [] },
  });
  const { receipts } = await fns.ingestStudentSubmissions.run(studentRequest(studentId, { submissions: [envelope] }));
  assert.equal(receipts[0].disposition, 'accepted', receipts[0].reason);
};
const under = async (studentId, name) => (await db.collection('grades').doc(studentId).collection(name).get()).docs
  .map((entry) => ({ id: entry.id, data: entry.data() }));
const counted = (studentId) => under(studentId, 'evidenceEvents');
const waiting = (studentId) => under(studentId, 'heldEvidenceEvents');
const sizes = async (studentId) => [(await counted(studentId)).length, (await waiting(studentId)).length];

/** Change a lesson as a teacher's page does, and deliver the change to the release trigger `deliveries` times. */
const change = async (assignmentId, fields, { deliveries = 1 } = {}) => {
  const ref = db.collection('assignments').doc(assignmentId);
  const was = await ref.get();
  await ref.update(fields);
  const event = { params: { assignmentId }, data: { before: was, after: await ref.get() } };
  for (let index = 0; index < deliveries; index += 1) {
    // eslint-disable-next-line no-await-in-loop
    await fns.countReleasedResults.run(event);
  }
  return event;
};
const RELEASED = () => ({ feedbackReleased: true, feedbackReleasedAt: new Date().toISOString() });
const HELD_AGAIN = { feedbackReleased: false, feedbackReleasedAt: null };

/** Every record in evidenceEvents, given to the real skill trigger as Firestore stored it. */
const applyAll = async (studentId) => {
  const found = await db.collection('grades').doc(studentId).collection('evidenceEvents').get();
  for (const entry of found.docs) {
    // eslint-disable-next-line no-await-in-loop
    await fns.updateMyMathPathMasteryFromEvidence.run({ params: { studentId, eventId: entry.id }, data: entry });
  }
};
const skill = async (studentId) => (await db.collection('studentMasteryProfiles').doc(studentId).get()).data()?.profiles?.[SKILL] || null;

const lessonAsLoaded = async (id) => {
  const stored = { id, ...(await db.collection('assignments').doc(id).get()).data() };
  return { ...stored, questions: getStoredAssignmentQuestions(stored) };
};
const gradesOf = async (studentId) => (await db.collection('grades').doc(studentId).get()).data();
/** A student's skills as their own pages show them: the wheel, and the Path the week's plan is made from. */
const skillsShown = async (studentId, lessonIds) => {
  const assignments = await Promise.all(lessonIds.map(lessonAsLoaded));
  const { masteryProfilesByTEKS, serverMasteryProfiles } = await loadStudentMasteryState(studentId, {
    assignments,
    reads: { grade: () => gradesOf(studentId), retention: async () => null, serverMastery: async () => (await db.collection('studentMasteryProfiles').doc(studentId).get()).data() },
  });
  const { gradesByAssignment } = await gradesOf(studentId);
  return {
    wheel: masteryProfilesByTEKS[SKILL] || null,
    path: buildStudentPathOptions({
      student: { id: studentId, gradesByAssignment }, assignments, courseId: 'algebra1', serverMasteryProfiles, nowValue: NOW,
    }),
  };
};

before(async () => {
  // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
  await db.collection('classes').doc(CLASS).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'Synthetic', course: 'algebra1', courseLevel: 'standard', period: 'Period 1', teacherOfRecord: TEACHER, status: 'active' });
});
afterEach(switchOff);
after(async () => {
  for (const studentId of students) {
    // eslint-disable-next-line no-await-in-loop
    await db.recursiveDelete(db.collection('grades').doc(studentId));
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(['studentMasteryProfiles', 'studentMasteryHistory'].map((name) => db.collection(name).doc(studentId).delete()));
    for (const name of ['masteryEvidenceApplications', 'studentSubmissionReceipts', 'studentResponseCheckpoints', goals.STUDENT_GOALS_COLLECTION]) {
      // eslint-disable-next-line no-await-in-loop
      const found = await db.collection(name).where('studentId', '==', studentId).get();
      // eslint-disable-next-line no-await-in-loop
      await Promise.all(found.docs.map((entry) => entry.ref.delete()));
    }
  }
  await Promise.all([...lessons].map((id) => db.collection('assignments').doc(id).delete()));
  await db.collection('classes').doc(CLASS).delete();
});

test('switch off, as shipped: a Quiz answer is recorded where it always was, and a release moves nothing', async () => {
  const studentId = await makeStudent('off');
  const lesson = await makeLesson('off', ['quiz']);
  await answer(studentId, lesson, 0, 'quiz');
  assert.deepEqual(await sizes(studentId), [1, 0]);
  const [was] = await counted(studentId);
  await change(lesson, RELEASED());
  assert.deepEqual(await counted(studentId), [was]);
});

for (const role of ['quiz', 'test']) {
  test(`a held ${role} answer waits; open Classwork in the same lesson counts at once; the grade is recorded either way`, async () => {
    switchOn();
    const studentId = await makeStudent(`mixed-${role}`);
    // The lesson's own type says quiz or test: the question's own section decides.
    const lesson = await makeLesson(`mixed-${role}`, [role, 'classwork'], { activityRole: role, assignmentType: role });
    await answer(studentId, lesson, 0, role, '5');
    assert.deepEqual(await sizes(studentId), [0, 1]);
    assert.equal(await skill(studentId), null, 'nothing reached the skill record');
    await answer(studentId, lesson, 1, 'classwork');
    assert.deepEqual(await sizes(studentId), [1, 1]);
    assert.equal((await counted(studentId))[0].data.source.activityRole, 'classwork');
    const grade = (await db.collection('grades').doc(studentId).get()).data();
    assert.deepEqual(Object.keys(grade.gradesByAssignment[lesson]).sort(), ['0', '1']);
  });
}

test('release: each waiting record moves once, unchanged, and counts once, however often the release is delivered', async () => {
  switchOn();
  const studentId = await makeStudent('release');
  const other = await makeStudent('release-other');
  const lesson = await makeLesson('release', ['quiz', 'quiz']);
  const elsewhere = await makeLesson('release-elsewhere', ['quiz']);
  await answer(studentId, lesson, 0, 'quiz');
  await answer(studentId, lesson, 1, 'quiz', '5');
  await answer(studentId, elsewhere, 0, 'quiz');
  await answer(other, lesson, 0, 'quiz');
  const held = (await waiting(studentId)).filter(({ data }) => data.source.assignmentId === lesson);
  assert.equal(held.length, 2);
  const event = await change(lesson, RELEASED(), { deliveries: 2 });
  assert.deepEqual(await counted(studentId), held, 'the same ids, the same fields, the time the student answered');
  assert.deepEqual((await waiting(studentId)).map(({ data }) => data.source.assignmentId), [elsewhere], 'another held lesson still waits');
  assert.deepEqual(await sizes(other), [1, 0]);
  await applyAll(studentId);
  const once = await skill(studentId);
  assert.equal(once.accumulator.eligibleEvents, 2);
  await fns.countReleasedResults.run(event);
  await applyAll(studentId);
  assert.deepEqual(await skill(studentId), once);
});

test('either release mark is a release', async () => {
  switchOn();
  for (const [name, mark] of [['flag', { feedbackReleased: true }], ['time', { feedbackReleasedAt: new Date().toISOString() }]]) {
    // eslint-disable-next-line no-await-in-loop
    const studentId = await makeStudent(`mark-${name}`);
    // eslint-disable-next-line no-await-in-loop
    const lesson = await makeLesson(`mark-${name}`, ['quiz', 'quiz']);
    // eslint-disable-next-line no-await-in-loop
    await answer(studentId, lesson, 0, 'quiz');
    // eslint-disable-next-line no-await-in-loop
    await change(lesson, mark);
    // eslint-disable-next-line no-await-in-loop
    await answer(studentId, lesson, 1, 'quiz');
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(await sizes(studentId), [2, 0], name);
  }
});

test('never released: it never counts, and an unrelated change to the lesson moves nothing', async () => {
  switchOn();
  const studentId = await makeStudent('never');
  const lesson = await makeLesson('never', ['test', 'classwork']);
  await answer(studentId, lesson, 0, 'test');
  await change(lesson, { title: 'A new title', dueAt: new Date(Date.now() + 2 * DAY).toISOString() });
  await change(lesson, { sectionAccess: { test: { defaultState: 'closed', overridesByClassId: {} } } });
  assert.deepEqual(await sizes(studentId), [0, 1]);
});

test('answers that cross with the release: every one ends in evidenceEvents, once', async () => {
  switchOn();
  const lesson = await makeLesson('crossing', ['quiz']);
  const crossing = await Promise.all(Array.from({ length: 12 }, (_, index) => makeStudent(`crossing-${index}`)));
  const [event] = await Promise.all([
    new Promise((resolve) => { setTimeout(resolve, 60); }).then(() => change(lesson, RELEASED(), { deliveries: 0 })),
    ...crossing.map((studentId, index) => new Promise((resolve) => { setTimeout(resolve, index * 12); }).then(() => answer(studentId, lesson, 0, 'quiz'))),
  ]);
  // The delivery comes after the release commits; every answer that saw "held" committed before it.
  await fns.countReleasedResults.run(event);
  for (const studentId of crossing) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(await sizes(studentId), [1, 0], studentId);
  }
});

test('released, held again, released again: counted answers stay counted, new ones wait, then count', async () => {
  switchOn();
  const studentId = await makeStudent('again');
  const lesson = await makeLesson('again', ['quiz', 'quiz']);
  await answer(studentId, lesson, 0, 'quiz');
  const release = await change(lesson, RELEASED());
  await change(lesson, HELD_AGAIN);
  assert.deepEqual(await sizes(studentId), [1, 0]);
  await answer(studentId, lesson, 1, 'quiz');
  assert.deepEqual(await sizes(studentId), [1, 1]);
  // The first release delivered again, late: the lesson is held NOW, so the new answer still waits.
  await fns.countReleasedResults.run(release);
  assert.deepEqual(await sizes(studentId), [1, 1]);
  await change(lesson, RELEASED());
  assert.deepEqual(await sizes(studentId), [2, 0]);
});

test('a Quiz section turned into Classwork is no longer held: its answers count, and the other Quiz still waits', async () => {
  switchOn();
  const studentId = await makeStudent('section');
  const lesson = await makeLesson('section', ['quiz', 'quiz']);
  await answer(studentId, lesson, 0, 'quiz');
  await answer(studentId, lesson, 1, 'quiz');
  const { sections } = lessonOf(lesson, ['classwork', 'quiz']);
  await change(lesson, { sections });
  assert.deepEqual((await counted(studentId)).map(({ data }) => data.source.questionIndex), [0]);
  assert.deepEqual((await waiting(studentId)).map(({ data }) => data.source.questionIndex), [1]);
});

test('a question found by its own id when questions have moved', async () => {
  switchOn();
  const studentId = await makeStudent('moved');
  const lesson = await makeLesson('moved', ['quiz', 'classwork']);
  await answer(studentId, lesson, 0, 'quiz');
  const { sections } = lessonOf(lesson, ['quiz', 'classwork']);
  await change(lesson, { sections: [sections[1], sections[0]] });
  assert.deepEqual(await sizes(studentId), [0, 1], 'still a Quiz question, now second');
});

test('a release stopped part-way is finished by its next delivery, and nothing counts twice', async () => {
  switchOn();
  const lesson = await makeLesson('stopped', ['quiz', 'quiz', 'quiz']);
  const both = [await makeStudent('stopped-a'), await makeStudent('stopped-b')];
  for (const studentId of both) for (const index of [0, 1, 2]) {
    // eslint-disable-next-line no-await-in-loop
    await answer(studentId, lesson, index, 'quiz');
  }
  await change(lesson, RELEASED(), { deliveries: 0 });
  const stamp = (ref, data) => data;
  let groups = 0;
  await assert.rejects(heldResults.countWaitingResults(db, lesson, {
    stamp, atOnce: 1, afterGroup: () => { groups += 1; if (groups === 2) throw new Error('stopped'); },
  }), /stopped/);
  const partly = await Promise.all(both.map(sizes));
  // One record per student before any student's second: the skill trigger is not given a student's whole Quiz at once.
  assert.deepEqual(partly, [[1, 2], [1, 2]]);
  assert.deepEqual(await heldResults.countWaitingResults(db, lesson, { stamp, atOnce: 1 }), { found: 4, counted: 4 });
  assert.deepEqual(await Promise.all(both.map(sizes)), [[3, 0], [3, 0]]);
});

test('an answer already counted under the same id is never replaced; its waiting copy is only removed', async () => {
  switchOn();
  const studentId = await makeStudent('present');
  const lesson = await makeLesson('present', ['quiz']);
  await answer(studentId, lesson, 0, 'quiz');
  const [held] = await waiting(studentId);
  const already = { ...held.data, performance: { ...held.data.performance, score: 0.25 } };
  await db.collection('grades').doc(studentId).collection('evidenceEvents').doc(held.id).set(already);
  await change(lesson, RELEASED());
  assert.deepEqual(await counted(studentId), [{ id: held.id, data: already }]);
  assert.deepEqual(await waiting(studentId), []);
});

test('switched off again with answers waiting: new answers count at once, and a release still counts what waited', async () => {
  switchOn();
  const studentId = await makeStudent('rollback');
  const lesson = await makeLesson('rollback', ['quiz', 'quiz']);
  await answer(studentId, lesson, 0, 'quiz');
  switchOff();
  await answer(studentId, lesson, 1, 'quiz');
  assert.deepEqual(await sizes(studentId), [1, 1]);
  await change(lesson, RELEASED());
  assert.deepEqual(await sizes(studentId), [2, 0]);
});

test('before the index exists: off, a release is not retried for ever; on, it is retried until it can look', async () => {
  const lesson = await makeLesson('index', ['quiz']);
  const event = await change(lesson, RELEASED(), { deliveries: 0 });
  const query = Object.assign(new Error('The query requires an index.'), { code: 9 });
  const refuse = (error) => ({ where: () => ({ select: () => ({ get: async () => { throw error; } }) }) });
  db.collectionGroup = () => refuse(query);
  try {
    await fns.countReleasedResults.run(event);
    switchOn();
    await assert.rejects(fns.countReleasedResults.run(event), /requires an index/);
    switchOff();
    db.collectionGroup = () => refuse(Object.assign(new Error('unavailable'), { code: 14 }));
    await assert.rejects(fns.countReleasedResults.run(event), /unavailable/);
  } finally {
    delete db.collectionGroup;
  }
});

test('an answer the server hands in at the deadline waits too', async () => {
  switchOn();
  const studentId = await makeStudent('deadline');
  const lesson = await makeLesson('deadline', ['quiz'], { dueAt: new Date(Date.now() - 60_000).toISOString() });
  const documentId = `${studentId}-checkpoint`;
  await db.collection('studentResponseCheckpoints').doc(documentId).set({
    schemaVersion: 2, documentId, studentId, assignmentId: lesson, classId: CLASS, questionIndex: 0, questionId: `${lesson}-q0`,
    variantIndex: 0, activityRole: 'quiz', revision: 1, response: { kind: 'scalar', type: 'literal', value: '9', fields: [] },
    isComplete: true, previousTotalAttempts: 0, candidateFinalizeAt: new Date(Date.now() - 60_000),
    serverAcknowledgedAt: new Date(Date.now() - 120_000), status: 'active', secure: false,
  });
  await fns.sweepStudentResponseCheckpoints.run(teacherRequest({ assignmentId: lesson, classId: CLASS }, TEACHER));
  const checkpoint = (await db.collection('studentResponseCheckpoints').doc(documentId).get()).data();
  assert.equal(checkpoint.status, 'auto-submitted', checkpoint.reason);
  assert.deepEqual((await gradesOf(studentId)).gradesByAssignment[lesson][0].waitsForRelease, { questionId: `${lesson}-q0`, questionIndex: 0, before: null });
  assert.deepEqual(await sizes(studentId), [0, 1]);
  await change(lesson, RELEASED());
  assert.deepEqual(await sizes(studentId), [1, 0]);
});

test('the case review shows the teacher a held answer before the release and the same one after it', async () => {
  switchOn();
  const studentId = await makeStudent('review');
  const lesson = await makeLesson('review', ['quiz', 'classwork']);
  await answer(studentId, lesson, 0, 'quiz', '5');
  await answer(studentId, lesson, 1, 'classwork');
  const load = async () => (await fns.loadStudentCaseEvidence.run(teacherRequest({
    studentId, assignmentIds: [lesson], fromMs: Date.now() - DAY, toMs: Date.now() + DAY,
  }, TEACHER))).attemptEvents.sort((a, b) => a.source.questionIndex - b.source.questionIndex);
  const beforeRelease = await load();
  assert.deepEqual(beforeRelease.map((entry) => [entry.source.activityRole, entry.performance.isCorrect]), [['quiz', false], ['classwork', true]]);
  await change(lesson, RELEASED());
  assert.deepEqual(await load(), beforeRelease);
});

test('a goal already finished is not reopened by a later release, and the release adds no earlier week', async () => {
  switchOn();
  const studentId = await makeStudent('goal');
  const lesson = await makeLesson('goal', ['quiz']);
  await answer(studentId, lesson, 0, 'quiz');
  const goalRef = db.collection(goals.STUDENT_GOALS_COLLECTION).doc(`${studentId}-goal`);
  await goalRef.set({ studentId, classId: CLASS, standard: SKILL, status: goals.GOAL_STATUS.ACTIVE, startsAt: Date.now() - 21 * DAY, endsAt: Date.now() - DAY, target: 'secure', hasOwnWords: false });
  await goalsFor(db, { studentId, classId: CLASS, now: Date.now() });
  const finished = (await goalRef.get()).data();
  assert.notEqual(finished.status, goals.GOAL_STATUS.ACTIVE);
  await change(lesson, RELEASED());
  await applyAll(studentId);
  await goalsFor(db, { studentId, classId: CLASS, now: Date.now() });
  assert.deepEqual((await goalRef.get()).data(), finished);
  const history = (await db.collection('studentMasteryHistory').doc(studentId).get()).data();
  assert.deepEqual(Object.keys(history.weeks), [weekKeyFor(Date.now())]);
});

for (const [what, value] of [['right', '9'], ['wrong', '5']]) {
  test(`five ${what} answers in a held Quiz leave the student's own skills as they were; the release counts them`, async () => {
    switchOn();
    const studentId = await makeStudent(`skills-${what}`);
    const open = await makeLesson(`skills-open-${what}`, ['classwork']);
    const quiz = await makeLesson(`skills-quiz-${what}`, ['quiz', 'quiz', 'quiz', 'quiz', 'quiz']);
    await answer(studentId, open, 0, 'classwork', value === '9' ? '5' : '9');
    await applyAll(studentId);
    const was = await skillsShown(studentId, [open, quiz]);
    assert.ok(was.wheel, 'the open Classwork answer shows');
    for (let index = 0; index < 5; index += 1) {
      // eslint-disable-next-line no-await-in-loop
      await answer(studentId, quiz, index, 'quiz', value);
    }
    await applyAll(studentId);
    assert.deepEqual(await sizes(studentId), [1, 5]);
    assert.deepEqual(await skillsShown(studentId, [open, quiz]), was);

    // The grade, and what a teacher's page builds from it, have the answers at once.
    const { gradesByAssignment } = await gradesOf(studentId);
    assert.deepEqual(Object.values(gradesByAssignment[quiz]).map((entry) => entry.status === 'correct'), Array(5).fill(value === '9'));
    assert.equal(collectStudentEvidence({ student: { id: studentId, gradesByAssignment }, assignments: [await lessonAsLoaded(quiz)] }).length, 5);

    await change(quiz, RELEASED());
    await applyAll(studentId);
    const now = await skillsShown(studentId, [open, quiz]);
    assert.notDeepEqual(now.wheel, was.wheel);
    assert.equal(now.wheel.mastery.estimate > was.wheel.mastery.estimate, value === '9');
    assert.notDeepEqual(now.path, was.path);
  });
}

test('an answer from before the switch keeps showing in the skills when it is turned on', async () => {
  const studentId = await makeStudent('earlier');
  const lesson = await makeLesson('earlier', ['quiz', 'quiz']);
  await answer(studentId, lesson, 0, 'quiz', '9');
  await answer(studentId, lesson, 1, 'quiz', '5');
  await applyAll(studentId);
  const was = await skillsShown(studentId, [lesson]);
  switchOn();
  assert.ok(was.wheel);
  assert.deepEqual(await skillsShown(studentId, [lesson]), was);
});

test('a Quiz question deleted from the lesson: its answer waits for the release, though Classwork now stands in its place', async () => {
  switchOn();
  const studentId = await makeStudent('deleted');
  const lesson = await makeLesson('deleted', ['quiz', 'classwork', 'quiz']);
  await answer(studentId, lesson, 0, 'quiz');
  const none = (await skillsShown(studentId, [lesson])).wheel;
  const { sections } = lessonOf(lesson, ['quiz', 'classwork', 'quiz']);
  await change(lesson, { sections: sections.slice(1) });
  assert.deepEqual(await sizes(studentId), [0, 1]);
  assert.deepEqual((await skillsShown(studentId, [lesson])).wheel, none, 'nor is it read as the new question\'s');
  await change(lesson, RELEASED());
  assert.deepEqual(await sizes(studentId), [1, 0]);
});

test('the student\'s own device marks the answer as the server does', async () => {
  switchOn();
  const studentId = await makeStudent('device');
  const lesson = await makeLesson('device', ['quiz', 'classwork']);
  await answer(studentId, lesson, 0, 'quiz');
  await answer(studentId, lesson, 1, 'classwork');
  const assignment = await lessonAsLoaded(lesson);
  const { [lesson]: entries } = (await gradesOf(studentId)).gradesByAssignment;
  [0, 1].forEach((questionIndex) => {
    const { waitsForRelease, ...record } = entries[questionIndex];
    assert.deepEqual(deviceEntryForSkills({ assignment, questionIndex, record, previous: undefined }).waitsForRelease, waitsForRelease);
    assert.equal(Boolean(waitsForRelease), questionIndex === 0);
  });
});
