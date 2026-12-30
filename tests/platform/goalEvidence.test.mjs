// THE TEACHER'S GOAL EVIDENCE REPORT: THE RULE (functions/shared/goalEvidence.mjs; the owner's Q140).
//
// Pure. Who may ask, and what is read, is tests/platform/goalEvidenceCallable.test.mjs; the real records are
// tests/integration/goalEvidence.test.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assignmentEvidence, buildGoalEvidence, evidenceDates, evidenceGoals, evidenceOutcome, evidenceRecordsNeeded, evidenceStudents,
} from '../../functions/shared/goalEvidence.mjs';
import { MASTERY_STATUS_CODE } from '../../functions/shared/masteryHistory.mjs';
import { goalEndsAt, goalLastWeek, goalVerdict } from '../../functions/shared/studentGoals.mjs';

const at = (iso) => Date.parse(iso);
const NOW = at('2027-03-03T18:00:00Z');
const TEACHER = 't@example.test';

let n = 0;
/** A goal set at `startsAt` that ends as the build ends one. */
const goalOf = (studentId, { startsAt = at('2027-01-12T15:00:00Z'), standard = '8.5I', target = 'oneLevel', start = 'Developing', status = 'active', id = null } = {}) => {
  n += 1;
  return {
    id: id || `g${String(n).padStart(3, '0')}`, studentId, classId: 'c1', standard, target, start: { status: start, estimate: 61 }, startsAt, endsAt: goalEndsAt(startsAt), status,
    authorizedTeacherEmails: ['secret@example.test'], hasOwnWords: true,
  };
};
const historyAt = (goal, status) => ({ weeks: { [goalLastWeek(goal)]: { skills: { [goal.standard]: [72, MASTERY_STATUS_CODE[status]] } } } });
const profile = (standard, { estimate = 60, independent = 1 } = {}) => ({
  [standard]: { mastery: { estimate }, dimensions: { eligibleGradeLevelEvents: 4, independentSuccesses: independent, dokRepresented: [1, 2] }, accumulator: { effectiveWeight: 4 } },
});
const student = (id, extra = {}) => ({ id, status: 'active', firstName: `First${id}`, lastName: `Last${id}`, ...extra });
const recommendation = (studentId, iso, { teksCode = '8.5I', teacherEmail = TEACHER, action = 'recommend' } = {}) => ({
  studentId, teacherEmail, action, createdAt: at(iso), ...(action === 'recommend' ? { teksCode } : {}),
});
const lesson = (id, { codes = ['8.5I'], ...assignment } = {}) => assignmentEvidence({
  id, assignment: { title: `Lesson ${id}`, sections: [{ questions: codes.map((code) => ({ standards: { primary: [code] } })) }], ...assignment },
});
const report = (over = {}) => buildGoalEvidence({ now: NOW, students: ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => student(id)), teacherEmail: TEACHER, ...over });

test('the four numbers add up to the students who set a goal; a goal ended by a combine is in none of them, and has no skill entry', () => {
  const reached = goalOf('a');
  const movedUp = goalOf('b', { target: 'mastered' });
  const notYet = goalOf('c');
  const running = goalOf('d', { startsAt: at('2027-02-24T15:00:00Z') });
  const combined = goalOf('e', { status: 'switched', standard: '8.7C' });
  const goals = [reached, movedUp, notYet, combined, running];
  const result = report({
    goals,
    histories: { a: historyAt(reached, 'Secure'), b: historyAt(movedUp, 'Secure'), c: historyAt(notYet, 'Developing') },
    profiles: { d: profile('8.5I') },
  });
  assert.deepEqual(result.totals, { students: 4, reached: 1, movedUp: 1, notYet: 1, running: 1 });
  assert.equal(result.studentsInClass, 6);
  assert.deepEqual(result.skills.map((skill) => [skill.standard, skill.students]), [['8.5I', 4]], 'no entry for the combined goal');
  assert.deepEqual(result.skills[0].started, [{ level: 'Developing', students: 4 }]);
  assert.deepEqual(result.skills[0].now, [{ level: 'Developing', students: 2 }, { level: 'Secure', students: 2 }]);
  assert.deepEqual(result.students.map((row) => [row.studentId, row.status, row.now]), [
    ['a', 'reached', 'Secure'], ['b', 'movedUp', 'Secure'], ['c', 'notYet', 'Developing'], ['e', 'switched', null], ['d', 'active', 'Developing'],
  ]);
});

test('an ended goal shows the level of its last whole week, never today\'s, and the result getMyGoal would save; a saved result stands', () => {
  const goal = goalOf('a');
  const history = historyAt(goal, 'Secure');
  const today = { '8.5I': profile('8.5I', { estimate: 10, independent: 0 })['8.5I'] };
  const outcome = evidenceOutcome({ goal, profiles: today, history, now: NOW });
  assert.deepEqual(outcome, { status: 'reached', level: 'Secure' });
  assert.equal(outcome.status, goalVerdict({ goal, history }).status);
  assert.deepEqual(evidenceOutcome({ goal: { ...goal, status: 'reached' }, profiles: today, history, now: NOW }), { status: 'reached', level: 'Secure' });
  // The history keeps sixty weeks: past them the saved result stands, and no level is claimed.
  assert.deepEqual(evidenceOutcome({ goal: { ...goal, status: 'reached' }, history: null, now: NOW }), { status: 'reached', level: null });
  // The instant it ends it is ended; the millisecond before it is running, at today's level.
  assert.equal(evidenceOutcome({ goal, profiles: today, history, now: goal.endsAt }).status, 'reached');
  assert.deepEqual(evidenceOutcome({ goal, profiles: profile('8.5I'), history, now: goal.endsAt - 1 }), { status: 'active', level: 'Developing' });
});

test('a student with two goals counts once, by the newest; the student list shows both; on one skill they count once too', () => {
  const first = goalOf('a');
  const second = goalOf('a', { startsAt: at('2027-02-24T15:00:00Z') });
  const result = report({ goals: [first, second], histories: { a: historyAt(first, 'Secure') }, profiles: { a: profile('8.5I') } });
  assert.deepEqual(result.totals, { students: 1, reached: 0, movedUp: 0, notYet: 0, running: 1 });
  assert.equal(result.skills[0].students, 1);
  assert.deepEqual(result.skills[0].now, [{ level: 'Developing', students: 1 }]);
  assert.deepEqual(result.students.map((row) => row.status), ['reached', 'active']);
  // A newer goal ended by a combine does not hide the earlier one's result.
  const switched = report({ goals: [first, { ...second, status: 'switched' }], histories: { a: historyAt(first, 'Secure') } });
  assert.deepEqual(switched.totals, { students: 1, reached: 1, movedUp: 0, notYet: 0, running: 0 });
});

test('only students in the class now, not turned off, not combined; and only goals set in the dates, by the day in Central time', () => {
  const roster = [student('a'), student('off', { status: 'disabled' }), student('merged', { mergedInto: 'a' })];
  const students = evidenceStudents(roster);
  assert.deepEqual(students.map((entry) => entry.id), ['a']);
  // 04:30 UTC on Jan 13 is 10:30 PM on Jan 12 in Texas.
  const late = goalOf('a', { startsAt: at('2027-01-13T04:30:00Z') });
  const goals = [late, goalOf('off'), goalOf('merged'), goalOf('moved')];
  assert.deepEqual(evidenceGoals({ goals, students }).map((goal) => goal.id), [late.id]);
  assert.equal(evidenceGoals({ goals, students, dates: { from: '2027-01-12', to: '2027-01-12' } }).length, 1);
  assert.equal(evidenceGoals({ goals, students, dates: { from: '2027-01-13', to: null } }).length, 0);
  assert.equal(evidenceGoals({ goals, students, dates: { from: null, to: '2027-01-11' } }).length, 0);
});

test('the records read are only the ones a goal needs: a profile for a running goal, a history for an ended one, neither for a combined one', () => {
  const goals = [goalOf('a'), goalOf('b', { startsAt: at('2027-02-24T15:00:00Z') }), goalOf('c', { status: 'switched' }), goalOf('d', { status: 'notYet' })];
  assert.deepEqual(evidenceRecordsNeeded({ goals, now: NOW }), { profiles: ['b'], histories: ['a', 'd'] });
});

test('the dates asked for are real days or left out', () => {
  assert.deepEqual(evidenceDates({}), { ok: true, from: null, to: null });
  assert.deepEqual(evidenceDates({ from: '2027-01-12', to: '' }), { ok: true, from: '2027-01-12', to: null });
  for (const bad of [{ from: '2027-02-31' }, { to: 'soon' }, { from: 20270112 }, { from: ['2027-01-12'] }, { from: '2027-03-01', to: '2027-02-01' }]) {
    assert.equal(evidenceDates(bad).ok, false, JSON.stringify(bad));
  }
});

test('class work: the assignments with questions on the skill, "opened" or "created", in the order they happened, in the dates and not in the future', () => {
  const goal = goalOf('a');
  const assignments = [
    lesson('later', { releaseAt: '2027-01-20T15:00:00Z', codes: ['8.5I', '8.5I', '8.7C'] }),
    lesson('made', { createdAt: { toMillis: () => at('2027-01-14T15:00:00Z') }, codes: ['8.5(I)'] }),
    lesson('other', { releaseAt: '2027-01-15T15:00:00Z', codes: ['8.7C'] }),
    lesson('before', { releaseAt: '2027-01-11T15:00:00Z' }),
    lesson('future', { releaseAt: '2027-03-04T15:00:00Z' }),
    lesson('bare', { releaseAt: '2027-01-21' }),
  ];
  const work = report({ goals: [goal], histories: { a: null }, assignments }).skills[0].classWork;
  assert.deepEqual(work, [
    { kind: 'assignment', day: '2027-01-14', dated: 'created', title: 'Lesson made', questions: 1, of: 1 },
    { kind: 'assignment', day: '2027-01-20', dated: 'opened', title: 'Lesson later', questions: 2, of: 3 },
    { kind: 'assignment', day: '2027-01-21', dated: 'opened', title: 'Lesson bare', questions: 1, of: 1 },
  ]);
  // A release date wins over the day it was made, even one that has not come yet.
  const scheduled = lesson('scheduled', { releaseAt: '2027-04-01T15:00:00Z', createdAt: at('2027-01-14T15:00:00Z') });
  assert.deepEqual(report({ goals: [goal], histories: { a: null }, assignments: [scheduled] }).skills[0].classWork, []);
  // Not later today either, nor when the dates asked for run past today.
  const tonight = lesson('tonight', { releaseAt: '2027-03-03T23:00:00Z' });
  assert.deepEqual(report({ goals: [goal], histories: { a: null }, assignments: [tonight, assignments[4]], dates: { to: '2027-03-31' } }).skills[0].classWork, []);
  assert.deepEqual(report({ goals: [goal], histories: { a: null } }).skills[0].classWork, [], 'nothing recorded is an empty list, never a guess');
});

test('an assignment counts by the codes that move mastery; one students cannot see is left out; one with no date is said, not dated', () => {
  assert.deepEqual(assignmentEvidence({ id: 'x', assignment: { sections: [{ questions: [{ masteryEvidenceKeys: ['texas:A.5A'], standards: { primary: ['A.5A'] } }, {}] }, {}] } }).bySkill, { 'A.5A': 1 }, 'a question counts once');
  assert.equal(assignmentEvidence({ id: 'x', assignment: { sections: [{ questions: [{}] }] } }), null);
  assert.equal(lesson('hidden', { unpublished: true }), null);
  assert.notEqual(lesson('archived', { archived: true }), null, 'archived work did happen');
  const goal = goalOf('a');
  const undated = report({ goals: [goal], assignments: [lesson('undated')] });
  assert.deepEqual([undated.undatedClassWork, undated.skills[0].classWork], [true, []]);
  assert.equal(report({ goals: [goal], assignments: [lesson('undated', { codes: ['8.7C'] })] }).undatedClassWork, false, 'only on a chosen skill');
});

test('a question the teacher has excluded is in neither number, and a skill left with none is not listed', () => {
  const question = (code, extra = {}) => ({ standards: { primary: [code] }, ...extra });
  const work = (questions) => report({ goals: [goalOf('a')], assignments: [
    assignmentEvidence({ id: 'x', assignment: { title: 'x', releaseAt: '2027-01-20T15:00:00Z', sections: [{ questions }] } })].filter(Boolean) })
    .skills[0].classWork.map(({ questions: on, of }) => [on, of]);
  const code = goalOf('a').standard;
  assert.deepEqual(work([question(code), question(code, { teacherExcluded: true }), question('8.7C')]), [[1, 2]], 'one of two on the skill excluded');
  assert.deepEqual(work([question(code, { teacherExcluded: true }), question('8.7C')]), [], 'the only one on the skill excluded');
  assert.deepEqual(work([question(code), question('8.7C', { teacherExcluded: false })]), [[1, 2]], 'only true excludes');
});

test('My Path recommendations: only this teacher\'s own, not one that was cleared, students counted once a day, and no student outside the class', () => {
  const goal = goalOf('a');
  const recommendations = [
    recommendation('a', '2027-01-20T15:00:00Z'), recommendation('a', '2027-01-20T16:00:00Z'), recommendation('b', '2027-01-20T17:00:00Z'),
    recommendation('c', '2027-01-20T17:00:00Z', { teacherEmail: 'another@example.test' }),
    recommendation('moved', '2027-01-20T17:00:00Z'),
    recommendation('d', '2027-01-20T17:00:00Z', { teksCode: '8.7C' }),
    // e: an earlier one replaced by a later one, which was cleared. The earlier stands.
    recommendation('e', '2027-01-21T15:00:00Z'), recommendation('e', '2027-01-22T15:00:00Z'), recommendation('e', '2027-01-22T16:00:00Z', { action: 'clear' }),
    // f: cleared by someone else. It was still taken back.
    recommendation('f', '2027-01-23T15:00:00Z'), recommendation('f', '2027-01-23T16:00:00Z', { action: 'clear', teacherEmail: 'another@example.test' }),
  ];
  assert.deepEqual(report({ goals: [goal], recommendations }).skills[0].classWork, [
    { kind: 'myRecommendation', day: '2027-01-20', students: 2 },
    { kind: 'myRecommendation', day: '2027-01-21', students: 1 },
  ]);
  const past = report({ goals: [goal], recommendations, tooMany: { recommendations: true } });
  assert.deepEqual([past.limits.recommendations, past.skills[0].classWork], [true, []], 'past the limit none is listed, never a part of them');
});

test('past the goals\' limit: no totals, no skills and no students, whatever is passed in', () => {
  const result = report({ goals: [goalOf('a')], tooMany: { goals: true } });
  assert.deepEqual([result.limits.goals, result.totals, result.skills, result.students], [true, null, null, null]);
});

test('the answer holds no estimate, no typed words, no email and no percentage or average', () => {
  const ended = goalOf('a');
  const running = goalOf('b', { startsAt: at('2027-02-24T15:00:00Z') });
  const answer = JSON.stringify(report({
    goals: [ended, running], histories: { a: historyAt(ended, 'Secure') }, profiles: { b: profile('8.5I') },
    recommendations: [recommendation('a', '2027-01-20T15:00:00Z')], assignments: [lesson('one', { releaseAt: '2027-01-20T15:00:00Z' })],
  }));
  assert.equal(/estimate|words|@|percent|average|authorized|"6[01]"|:6[01]\b|:72\b/i.test(answer), false, answer);
});

test('a student with no usable name is null, never their id or email', () => {
  const nameless = report({ students: [{ id: 'a', status: 'active', displayName: 'someone@example.test' }], goals: [goalOf('a')] });
  assert.equal(nameless.students[0].name, null);
});
