/*
 * HELD QUIZ AND TEST RESULTS AND THE SKILL RECORD: which questions are held,
 * which changes to a lesson can end that, and that the switch is off as
 * shipped. The writers, the move and the goals run against real Firestore in
 * tests/integration/heldResults.test.mjs; who may read the waiting records in
 * tests/rules/heldResultsRules.test.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

import { HELD_RESULTS_WAIT, heldResultsWaitOn } from '../../functions/shared/learningDesignSwitches.mjs';
import { ACTIVITY_POLICIES } from '../../functions/shared/activityPolicies.mjs';
import { deviceEntryForSkills, gradesForSkills, pageGradesForSkills } from '../../functions/shared/heldResults.mjs';
import { getQuestionCredit, normalizeQuestionRecord, recordQuestionAttempt } from '../../functions/shared/attemptPolicy.mjs';
import { teacherHistory } from '../../src/platform/history/teacherHistory.js';
import { buildUnifiedMasteryProfiles } from '../../src/platform/mastery/unifiedMastery.js';

const require = createRequire(import.meta.url);
const { evidenceCollectionFor, questionIsHeld, resultsMayHaveBeenReleased } = require('../../functions/lib/heldResults.js');
const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const lesson = (roles, fields = {}) => ({
  schemaVersion: 5, sections: roles.map((role, index) => ({ id: `s${index}`, role, questions: [{ questionId: `q${index}-${role}` }] })), ...fields,
});
const withSwitch = async (value, run) => {
  globalThis.__HELD_RESULTS_WAIT__ = value;
  try { return await run(); } finally { delete globalThis.__HELD_RESULTS_WAIT__; }
};

test('the switch is off as shipped, for the server and the build', async () => {
  assert.equal(HELD_RESULTS_WAIT, false);
  assert.equal(heldResultsWaitOn(), false);
  const { default: config } = await import('../../vite.config.js');
  const built = await config({ command: 'build', mode: 'production' });
  assert.equal(built.define['globalThis.__HELD_RESULTS_WAIT__'], JSON.stringify(HELD_RESULTS_WAIT));
  assert.equal(await evidenceCollectionFor({ assignment: lesson(['quiz']), question: { activityRole: 'quiz' } }), 'evidenceEvents');
});

test('switched on, exactly the sections that keep results for the teacher wait, whatever the lesson\'s own type says', async () => {
  await withSwitch(true, async () => {
    const waits = [];
    for (const role of Object.keys(ACTIVITY_POLICIES)) {
      for (const assignment of [lesson([role]), lesson([role], { activityRole: 'quiz', assignmentType: 'test' })]) {
        // eslint-disable-next-line no-await-in-loop
        if (await evidenceCollectionFor({ assignment, question: { activityRole: role } }) === 'heldEvidenceEvents') waits.push(role);
      }
    }
    assert.deepEqual(waits.sort(), ['quiz', 'quiz', 'test', 'test']);
    for (const mark of [{ feedbackReleased: true }, { feedbackReleasedAt: '2026-12-24T12:00:00.000Z' }]) {
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await evidenceCollectionFor({ assignment: lesson(['quiz'], mark), question: { activityRole: 'quiz' } }), 'evidenceEvents');
    }
  });
  assert.equal(await questionIsHeld({ assignment: lesson(['quiz']), question: null }), false);
});

test('the move is asked for by a release and by any change that ends a hold, and by nothing else', async () => {
  const held = lesson(['quiz', 'classwork']);
  const released = { ...held, feedbackReleased: true };
  const cases = [
    ['released', held, released, true],
    ['released by its time alone', held, { ...held, feedbackReleasedAt: '2026-12-24T12:00:00.000Z' }, true],
    ['the Quiz section made Classwork', held, lesson(['classwork', 'classwork']), true],
    ['one of two Quiz sections made Practice', lesson(['quiz', 'quiz']), lesson(['quiz', 'practice']), true],
    ['released after the question was taken out', lesson(['classwork']), lesson(['classwork'], { feedbackReleased: true }), true],
    ['a new title', held, { ...held, title: 'New' }, false],
    ['still released', released, { ...released, title: 'New' }, false],
    ['held again', released, held, false],
    ['Classwork made a Quiz', lesson(['classwork']), lesson(['quiz']), false],
    ['a lesson with nothing held', lesson(['classwork']), lesson(['practice']), false],
  ];
  for (const [label, before, after, expected] of cases) {
    // eslint-disable-next-line no-await-in-loop
    assert.equal(await resultsMayHaveBeenReleased(before, after), expected, label);
  }
});

test('a teacher\'s history lists waiting and counted answers together, newest first, each once', () => {
  const waiting = [{ eventKey: 'a', occurredAt: 30 }, { eventKey: 'b', occurredAt: 10 }];
  const counted = [{ eventKey: 'c', occurredAt: 20 }, { eventKey: 'b', occurredAt: 10 }];
  assert.deepEqual(teacherHistory({ waiting, counted, maxEvents: 300 }), [
    { eventKey: 'a', occurredAt: 30, waitsForRelease: true }, { eventKey: 'c', occurredAt: 20 }, { eventKey: 'b', occurredAt: 10 },
  ]);
  assert.deepEqual(teacherHistory({ waiting, counted, maxEvents: 1 }).map(({ eventKey }) => eventKey), ['a']);
});

test('only a teacher\'s page asks for waiting records, and only with the switch on', () => {
  const persistence = read('src/platform/history/evidencePersistence.js');
  assert.match(persistence, /fetchEvidenceEventsForTeacher = async [^\n]+\n {2}if \(!globalThis\.__HELD_RESULTS_WAIT__\) return fetchStudentEvidenceEvents\(/);
  assert.match(read('src/components/student/MyMathPathApp.jsx'), /globalThis\.__HELD_RESULTS_WAIT__ && readOnly\s+\? fetchEvidenceEventsForTeacher\(/);
  // My Math Path as a teacher sees it: Practice History shows the teacher's list, and nothing else on the page reads it.
  const path = read('src/components/student/MyMathPathApp.jsx');
  assert.match(path, /<StudentPracticeHistory evidenceEvents=\{historyEvents\}/);
  assert.match(path, /historyEvents=\{globalThis\.__HELD_RESULTS_WAIT__ && teacherHistoryEvents \? teacherHistoryEvents : evidenceEvents\}/);
  assert.equal(path.match(/=\{historyEvents\}/g).length, 1);
  for (const page of ['src/components/teacher/StudentsRoster.jsx', 'src/app/teacher/controls/gradebookNavigation.js']) {
    assert.match(read(page), /fetchEvidenceEventsForTeacher\(/, page);
    assert.doesNotMatch(read(page), /fetchStudentEvidenceEvents/, page);
  }
});

test('the index the release reads by is declared', () => {
  const { fieldOverrides } = JSON.parse(read('firestore.indexes.json'));
  const mine = fieldOverrides.filter((entry) => entry.collectionGroup === 'heldEvidenceEvents');
  assert.deepEqual(mine.map(({ fieldPath, indexes }) => [fieldPath, indexes.map(({ queryScope }) => queryScope).sort()]), [
    ['source.assignmentId', ['COLLECTION', 'COLLECTION_GROUP']],
  ]);
});

test('a grade entry that waits is read for skills as it was before, until its question is no longer held', () => {
  const held = { id: 'a', ...lesson(['quiz', 'classwork']) };
  const attempt = (record, isCorrect) => recordQuestionAttempt({ record, isCorrect, maximumAttempts: 5, supportUsage: { hintUsed: true } }).record;
  const read = (entry, assignment = held) => gradesForSkills({ a: { 0: entry } }, [assignment]).a[0];
  const store = (record, previous) => deviceEntryForSkills({ assignment: held, questionIndex: 0, record, previous });

  // From before the switch: no mark, read as it is.
  const old = attempt(undefined, false);
  assert.equal(read(old), old);
  // A new try, and another: the skills still read the old answer, whole; the grade reads the new one.
  const second = store(attempt(old, false), old);
  const third = store(attempt(second, true), second);
  for (const entry of [second, third]) {
    const seen = normalizeQuestionRecord(read(entry));
    const was = normalizeQuestionRecord(old);
    for (const field of ['status', 'attemptCount', 'totalAttempts', 'lastAttemptAt', 'bestPartialCredit', 'supportUsage']) assert.deepEqual(seen[field], was[field], field);
  }
  assert.equal(getQuestionCredit(third), 1);
  // A first answer: nothing to read.
  const first = store(attempt(undefined, true), undefined);
  assert.equal(read(first), null);

  for (const [label, assignment, waits] of [
    ['released', { ...held, feedbackReleased: true }, false],
    ['released by its time alone', { ...held, feedbackReleasedAt: '2026-12-24T12:00:00.000Z' }, false],
    ['its section made Classwork', { ...held, sections: held.sections.map((section) => ({ ...section, role: 'classwork' })) }, false],
    ['its section moved', { ...held, sections: [...held.sections].reverse() }, true],
    ['deleted, with Classwork in its place', { ...held, sections: held.sections.slice(1) }, true],
  ]) assert.equal(read(first, assignment), waits ? null : first, label);
  // An answer to a question that is not held takes no mark, and loses one it had.
  assert.equal(deviceEntryForSkills({ assignment: { ...held, feedbackReleased: true }, questionIndex: 0, record: third }).waitsForRelease, undefined);
  assert.equal(deviceEntryForSkills({ assignment: held, questionIndex: 1, record: old }).waitsForRelease, undefined);
  // Nothing waiting: the very same grade record, so nothing on the page is worked out again.
  const grades = { a: { 0: old } };
  assert.equal(gradesForSkills(grades, [held]), grades);
  // A page asks on every render: the same answer until the grades or the lessons change.
  const waiting = { a: { 0: first } };
  const lessons = [held];
  assert.equal(pageGradesForSkills(waiting, lessons), pageGradesForSkills(waiting, lessons));
  assert.equal(pageGradesForSkills(waiting, lessons).a[0], null);
  assert.equal(pageGradesForSkills(waiting, [{ ...held, feedbackReleased: true }]).a[0], first);
});

test('questions without ids are matched by their place', () => {
  const plain = { id: 'a', schemaVersion: 5, sections: [{ role: 'quiz', questions: [{}] }] };
  const entry = deviceEntryForSkills({ assignment: plain, questionIndex: 0, record: { status: 'correct' } });
  assert.equal(gradesForSkills({ a: { 0: entry } }, [plain]).a[0], null);
  assert.equal(gradesForSkills({ a: { 0: entry } }, [{ ...plain, sections: [{ role: 'classwork', questions: [{}] }] }]).a[0], entry);
});

test('every way a student\'s own page builds skills reads the grade record through the rule', () => {
  const app = read('src/App.jsx');
  assert.match(app, /const skillTracker = globalThis\.__HELD_RESULTS_WAIT__ \? pageGradesForSkills\(tracker, assignments\) : tracker;/);
  for (const memo of ['currentStudentMasteryProfile', 'studentLearningProfile']) {
    const body = app.slice(app.indexOf(`const ${memo} = useMemo`)).split('useMemo(')[1];
    assert.match(body, /gradesByAssignment: skillTracker,/, memo);
    assert.match(body, /\[user, skillTracker,/, memo);
  }
  const device = read('src/app/student/gradingControls.js');
  const marks = [...device.matchAll(/deviceEntryForSkills\(\{ assignment(: localAssignment)?, questionIndex: currentQuestionIndex, record: (\S+), previous: (\S+) \}\)/g)];
  assert.deepEqual(marks.map(([, , record, previous]) => [record, previous]), [
    ['outcome.record', 'currentAssignmentGrades[currentQuestionIndex]'], // an answer
    ['outcome.record', 'priorRecord'], // a step
    ['replacement', 'currentAssignmentGrades[currentQuestionIndex]'], // a new question
  ]);
});

test('with the harder-question rule on too, a held harder question is not in its count until the release', () => {
  const question = (id, dok) => ({ questionId: id, type: 'algebra', dok, alignments: [{ framework: 'teks', code: 'A.5A', role: 'primary', evidenceLevel: 'assessed' }] });
  // Fourteen easier questions right, a harder one tried and missed, and in the Quiz a harder one right.
  const classwork = [...Array.from({ length: 14 }, (_, index) => question(`c${index}`, 2)), question('c14', 3)];
  const quiz = [question('z0', 3)];
  const held = {
    id: 'a', schemaVersion: 5, sections: [{ role: 'classwork', questions: classwork }, { role: 'quiz', questions: quiz }],
    questions: [...classwork.map((entry) => ({ ...entry, activityRole: 'classwork' })), ...quiz.map((entry) => ({ ...entry, activityRole: 'quiz' }))],
  };
  const answer = (isCorrect) => recordQuestionAttempt({ record: undefined, isCorrect, maximumAttempts: 5 }).record;
  const grades = Object.fromEntries(held.questions.map((_, index) => [index, deviceEntryForSkills({ assignment: held, questionIndex: index, record: answer(index !== 14) })]));
  const switches = ['__HELD_RESULTS_WAIT__', '__RECORD_RIGHT_BY_DOK__', '__MASTERED_NEEDS_HARDER_RIGHT__'];
  const skill = (assignment) => buildUnifiedMasteryProfiles({ student: { id: 's', gradesByAssignment: { a: grades } }, assignments: [assignment] })['A.5A'];
  switches.forEach((name) => { globalThis[name] = true; });
  try {
    const before = skill(held);
    assert.deepEqual([before.accumulator.rightByDok, before.mastery.status], [{ 2: 14 }, 'Secure']);
    const after = skill({ ...held, feedbackReleased: true });
    assert.deepEqual([after.accumulator.rightByDok, after.mastery.status], [{ 2: 14, 3: 1 }, 'Mastered']);
  } finally { switches.forEach((name) => { delete globalThis[name]; }); }
});
