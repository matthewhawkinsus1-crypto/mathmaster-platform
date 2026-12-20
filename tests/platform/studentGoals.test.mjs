// STUDENT GOALS: THE RULE (functions/shared/studentGoals.mjs; the goal-setting design, 3.1 to 3.3 and 5.1).
//
// Pure, no database. Proves: what is suggested (close skills, most-tried first, at most three, and "a skill I
// keep missing"); what a student may choose (a recent, not-Mastered skill; Mastered only where reachable; the
// plan only from its lists; typed words refused unless the district allows them, and capped); the records a
// goal writes (no words on the goal; the words record expires at the goal's end); and the verdict, read from
// the history's latest week on or before the end, whatever day it is read.

import assert from 'node:assert/strict';
import test from 'node:test';

import {
  GOAL_RULES, GOAL_STATUS, GOAL_TARGET, PLAN_WILL, buildGoalRecord, buildGoalWordsRecord, goalChoiceProblem,
  goalEventFacts, goalHasEnded, goalVerdict, goalWeekFacts, historyWeekOnOrBefore, publicGoal, suggestGoals, validateGoalInput,
} from '../../functions/shared/studentGoals.mjs';
import { MASTERY_STATUS } from '../../functions/shared/masteryRule.mjs';
import { MASTERY_STATUS_CODE } from '../../functions/shared/masteryHistory.mjs';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse('2027-01-12T15:00:00Z');

// Profile entries as the mastery trigger writes them (masteryScoring.mjs), with the facts the rule reads.
const entry = ({ estimate, events = 4, independent = 2, dok = [1, 2] }) => ({
  mastery: { estimate, status: 'x' },
  dimensions: { eligibleGradeLevelEvents: events, independentSuccesses: independent, dokRepresented: dok },
  accumulator: { effectiveWeight: events },
});
const PROFILES = {
  '8.5I': entry({ estimate: 60 }), // Developing
  '8.8C': entry({ estimate: 75, dok: [1, 2, 3] }), // Secure, Mastered reachable
  '8.7C': entry({ estimate: 55 }), // Developing
  '8.4C': entry({ estimate: 40 }), // Needs Attention
  '8.2D': entry({ estimate: 92, events: 6, independent: 3, dok: [2, 3] }), // Mastered
  '8.3C': entry({ estimate: 65 }), // Developing, but no recent tries
};
const fact = (code, { correct = true, onOwn = correct, source = 'assignment', at = NOW - DAY } = {}) => ({ codes: [code], correct, onOwn, source, occurredAt: at });
const FACTS = [
  ...Array.from({ length: 5 }, (_, i) => fact('8.5I', { correct: i < 3 })),
  ...Array.from({ length: 3 }, () => fact('8.8C')),
  ...Array.from({ length: 2 }, () => fact('8.7C', { correct: false })),
  ...Array.from({ length: 4 }, () => fact('8.4C', { correct: false })),
  fact('8.2D'),
  fact('8.2D', { correct: false }),
];

test('the profile statuses used here are the one rule\'s', async () => {
  const { skillStatus } = await import('../../functions/shared/studentGoals.mjs');
  assert.deepEqual(Object.fromEntries(Object.entries(PROFILES).map(([code, value]) => [code, skillStatus(value)])), {
    '8.5I': MASTERY_STATUS.DEVELOPING, '8.8C': MASTERY_STATUS.SECURE, '8.7C': MASTERY_STATUS.DEVELOPING,
    '8.4C': MASTERY_STATUS.NEEDS_ATTENTION, '8.2D': MASTERY_STATUS.MASTERED, '8.3C': MASTERY_STATUS.DEVELOPING,
  });
});

test('suggestions: close skills with recent tries, most-tried first, at most three; and the skill most missed on assignments', () => {
  const { skills, keepMissing } = suggestGoals({ profiles: PROFILES, facts: FACTS });
  assert.deepEqual(skills.map((s) => [s.standard, s.status, s.tries, s.right, s.masteredReachable]), [
    ['8.5I', 'Developing', 5, 3, false],
    ['8.8C', 'Secure', 3, 3, true],
    ['8.7C', 'Developing', 2, 0, false],
  ]);
  assert.ok(!skills.some((s) => s.standard === '8.3C'), 'a close skill with no recent tries is not offered');
  assert.ok(!skills.some((s) => s.standard === '8.2D'), 'a Mastered skill is never offered');
  assert.deepEqual([keepMissing.standard, keepMissing.misses, keepMissing.status], ['8.4C', 4, 'Needs Attention']);
  const many = Array.from({ length: 6 }, (_, i) => `7.${i}A`);
  const capped = suggestGoals({ profiles: Object.fromEntries(many.map((c) => [c, entry({ estimate: 60 })])), facts: many.flatMap((c) => [fact(c), fact(c)]) });
  assert.equal(capped.skills.length, GOAL_RULES.suggestionCount);
  assert.equal(suggestGoals({ profiles: {}, facts: [] }).keepMissing, null);
  // Misses on My Path do not make "a skill I keep missing": it is the assignments' most-missed skill.
  assert.equal(suggestGoals({ profiles: PROFILES, facts: [fact('8.4C', { correct: false, source: 'myMathPath' }), fact('8.4C', { correct: false, source: 'myMathPath' })] }).keepMissing, null);
});

test('an evidence event is read as the profile reads it: its codes, right or not, and on their own only when right without help', () => {
  const event = { performance: { isCorrect: true, isMathematicallyIndependent: false }, source: { kind: 'assignment' }, occurredAt: 5 };
  assert.deepEqual(goalEventFacts({ codes: ['8.5I', '8.5I'], event }), { codes: ['8.5I'], correct: true, onOwn: false, source: 'assignment', occurredAt: 5 });
  assert.equal(goalEventFacts({ codes: [], event: { performance: { isCorrect: false } } }).onOwn, false);
});

const INPUT = { standard: '8.5I', kind: 'skill', target: 'oneLevel', plan: { when: 'getOneWrong', will: 'workedExampleBeforeNext' } };

test('a student\'s choices: only from the lists; typed words refused unless the district allows them, then cleaned and capped', () => {
  assert.deepEqual(validateGoalInput(INPUT), { ok: true, choice: { ...INPUT, ownWords: '' } });
  assert.equal(validateGoalInput({ ...INPUT, standard: '' }).ok, false);
  assert.equal(validateGoalInput({ ...INPUT, standard: '8.5I; drop' }).ok, false);
  assert.equal(validateGoalInput({ ...INPUT, kind: 'score' }).ok, false, 'no score goals');
  assert.equal(validateGoalInput({ ...INPUT, target: 'ninety' }).ok, false);
  assert.equal(validateGoalInput({ ...INPUT, plan: { when: 'getOneWrong', will: 'checkMyWork' } }).ok, false, 'nothing records "check my work"');
  assert.ok(!PLAN_WILL.includes('checkMyWork'));
  assert.deepEqual(validateGoalInput({ ...INPUT, ownWords: 'I want to stop guessing b.' }), { ok: false, message: 'Your school has not turned on writing your own words.' });
  assert.equal(validateGoalInput({ ...INPUT, ownWords: '   ' }).ok, true, 'blank words are no words');
  const allowed = validateGoalInput({ ...INPUT, ownWords: '  stop\u0007 guessing\n b  ' }, { ownWordsAllowed: true });
  assert.equal(allowed.choice.ownWords, 'stop  guessing  b');
  assert.equal(validateGoalInput({ ...INPUT, ownWords: 'x'.repeat(GOAL_RULES.ownWordsMaxLength + 1) }, { ownWordsAllowed: true }).ok, false);
  assert.equal(validateGoalInput({ ...INPUT, ownWords: 'x'.repeat(GOAL_RULES.ownWordsMaxLength) }, { ownWordsAllowed: true }).ok, true);
  assert.equal(validateGoalInput({ ...INPUT, ownWords: 7 }, { ownWordsAllowed: true }).ok, false);
});

test('a choice may become a goal only for a recent, not-Mastered skill of the student\'s own; Mastered only where reachable', () => {
  const choice = validateGoalInput(INPUT).choice;
  assert.equal(goalChoiceProblem({ choice, profiles: PROFILES, facts: FACTS }), null);
  assert.equal(goalChoiceProblem({ choice: { ...choice, standard: '8.3C' }, profiles: PROFILES, facts: FACTS }), 'Choose a skill you have worked on recently.');
  assert.equal(goalChoiceProblem({ choice: { ...choice, standard: '8.2D' }, profiles: PROFILES, facts: FACTS }), 'You have already mastered that skill: choose another.');
  assert.match(goalChoiceProblem({ choice: { ...choice, target: GOAL_TARGET.MASTERED }, profiles: PROFILES, facts: FACTS }), /aim for one level up/);
  assert.equal(goalChoiceProblem({ choice: { ...choice, standard: '8.8C', target: GOAL_TARGET.MASTERED }, profiles: PROFILES, facts: FACTS }), null);
  // A fair pick that is not one of the three suggested is taken (an answer between the two calls never refuses it).
  assert.equal(goalChoiceProblem({ choice: { ...choice, standard: '8.4C' }, profiles: PROFILES, facts: FACTS }), null);
});

test('the records: the goal carries no words and no access to anyone but its class\'s teachers; the words expire at the goal\'s end', () => {
  const choice = validateGoalInput({ ...INPUT, ownWords: 'mine' }, { ownWordsAllowed: true }).choice;
  const goal = buildGoalRecord({ studentId: 'S1', classId: 'c1', choice, profiles: PROFILES, now: NOW, teacherEmails: ['T@School.test', null, 't@school.test'] });
  assert.deepEqual(goal, {
    schemaVersion: 1, studentId: 'S1', classId: 'c1', authorizedTeacherEmails: ['t@school.test'], standard: '8.5I', kind: 'skill',
    start: { status: 'Developing', estimate: 60 }, target: 'oneLevel', plan: { when: 'getOneWrong', will: 'workedExampleBeforeNext' },
    hasOwnWords: true, suggestedBy: 'student', startsAt: NOW, endsAt: NOW + 21 * DAY, status: 'active', verdictWeek: null, createdAt: NOW, updatedAt: NOW,
  });
  assert.ok(!JSON.stringify(goal).includes('mine'), 'the words are never on the goal');
  const words = buildGoalWordsRecord({ goalId: 'g1', goal, text: 'mine' });
  assert.deepEqual(words, { schemaVersion: 1, goalId: 'g1', studentId: 'S1', classId: 'c1', authorizedTeacherEmails: ['t@school.test'], text: 'mine', hidden: null, expireAt: goal.endsAt });
  assert.equal(goalHasEnded(goal, NOW + 21 * DAY - 1), false);
  assert.equal(goalHasEnded(goal, NOW + 21 * DAY), true);
  assert.equal(goalHasEnded({ ...goal, status: GOAL_STATUS.REACHED }, NOW), true);
  assert.ok(!('authorizedTeacherEmails' in publicGoal({ id: 'g1', goal })), 'the student is never shown the access list');
});

test('the verdict: from the history\'s latest week on or before the end, the same whatever day it is read', () => {
  const goal = { standard: '8.5I', start: { status: 'Developing' }, target: 'oneLevel', endsAt: Date.parse('2027-02-02T15:00:00Z') };
  const at = (weeks) => ({ weeks: Object.fromEntries(Object.entries(weeks).map(([key, status]) => [key, { skills: { '8.5I': [70, MASTERY_STATUS_CODE[status]] } }])) });
  // The week after the end does not count, however it reads.
  const history = at({ '2027-01-18': 'Developing', '2027-01-25': 'Secure', '2027-02-08': 'Needs Attention' });
  assert.equal(historyWeekOnOrBefore(history, goal.endsAt), '2027-01-25');
  assert.deepEqual(goalVerdict({ goal, history }), { status: 'reached', endStatus: 'Secure', verdictWeek: '2027-01-25' });
  assert.equal(goalVerdict({ goal: { ...goal, target: 'mastered' }, history }).status, 'movedUp', 'up, but short of Mastered');
  assert.equal(goalVerdict({ goal, history: at({ '2027-01-25': 'Developing' }) }).status, 'notYet');
  assert.deepEqual(goalVerdict({ goal, history: null }), { status: 'notYet', endStatus: 'Not Enough Evidence', verdictWeek: null }, 'no week of work: not yet');
  assert.equal(goalVerdict({ goal, history: at({ '2027-02-01': 'Mastered' }) }).status, 'reached');
});

test('the week\'s facts: tries and right answers on the goal\'s skill since the week began, on their own and with help', () => {
  const since = NOW - 3 * DAY;
  const facts = [fact('8.5I'), fact('8.5I', { onOwn: false }), fact('8.5I', { correct: false }), fact('8.5I', { at: since - 1 }), fact('8.8C')];
  assert.deepEqual(goalWeekFacts({ facts, standard: '8.5I', since }), { tries: 3, right: 2, onOwn: 1, withHelp: 1 });
});
