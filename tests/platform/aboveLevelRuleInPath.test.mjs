// MY MATH PATH: AN EXTENSION ONLY WHEN COURSE-LEVEL WORK HOLDS TOO (Q613).
//
// The rule is in one place (aboveLevelRule.js). It reaches a student's week only when that week begins on
// COURSE_LEVEL_WEEKS_FROM or later, it changes what fills a session and never how many there are, and the server's own
// planner, which is handed no answers, plans what it planned.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { executableSource } from './helpers/sourceContract.mjs';
import { COURSE_LEVEL_RULE_FILE, courseLevelStartAtBuild, courseLevelStartProblem, schoolDay } from '../../scripts/lib/courseLevelStart.mjs';
import { COURSE_LEVEL_WEEKS_FROM, courseLevelHoldsToo, profileForWeek } from '../../src/platform/mastery/aboveLevelRule.js';
import { buildWeeklyPathPlan } from '../../src/platform/path/weeklyPathPlan.js';
import { reviewInsteadOfChallenge } from '../../src/platform/path/recommendationV2.js';
import { buildWeeklyGoal, weeklyPlanClassInputs } from '../../src/platform/path/weeklyPathGoal.js';
import { buildStudentPathOptions } from '../../src/platform/path/studentPathOptions.js';
import { buildUnifiedMasteryProfiles } from '../../src/platform/mastery/unifiedMastery.js';
import { buildStudentLearningProfile } from '../../src/platform/profile/studentLearningProfile.js';

const DAY = 86400000;
const at = (date) => Date.parse(`${date}T18:00:00Z`);
const AFTER = at('2027-01-13');
const BEFORE = at('2027-01-06');

// `[difficulty, right, answers]`, finished, over three standards and two kinds of work.
const FAILING = [[2, 7, 15], [3, 12, 39], [4, 5, 7]];
const FEW = [[3, 2, 3], [4, 12, 14]];
const HOLDS = [[3, 16, 20], [4, 8, 10]];

const answersOf = (now, work) => work.flatMap(([difficultyBand, right, count], group) => Array.from({ length: count }, (_, index) => ({
  eventKey: `e${group}-${index}`,
  occurredAt: now - (12 + group) * DAY + index * 60000,
  alignmentKeys: [`A.${[2, 3, 5][index % 3]}A`],
  source: { kind: 'path', activityRole: index % 2 ? 'practice' : 'dol' },
  questionSnapshot: { questionInstanceId: `q${group}-${index}`, difficultyBand, dok: difficultyBand >= 4 ? 3 : 2 },
  performance: { isCorrect: index < right, score: index < right ? 1 : 0, status: 'finalized' },
})));
const mastered = (now, estimate, daysAgo) => ({
  mastery: { estimate },
  accumulator: { eligibleEvents: 6, effectiveWeight: 6, independentSuccesses: 6 },
  dimensions: { eligibleGradeLevelEvents: 6, dokRepresented: [2, 3], lastIndependentSuccessAt: now - daysAgo * DAY },
});

/** One student's week, put together as MyMathPathApp.jsx does: three skills just mastered, so a Challenge is on offer. */
const weekOf = ({ now, work, config = {}, honors = false, due = false, justMastered = true, unruled = false, gap = false }) => {
  const serverProfiles = {
    ...(justMastered ? { 'texas:A.2A': mastered(now, 95, 9), 'texas:A.2B': mastered(now, 94, 10), 'texas:A.2C': mastered(now, 93, 11) } : {}),
    // Mastered seven weeks ago: a retention check is due.
    ...(due ? { 'texas:A.3A': mastered(now, 92, 50) } : {}),
  };
  const evidenceEvents = answersOf(now, work);
  const masteryProfilesByTeks = buildUnifiedMasteryProfiles({ student: { id: 'S1' }, assignments: [], serverProfiles, retentionSchedulesByTEKS: {} });
  const options = buildStudentPathOptions({ student: { id: 'S1' }, assignments: [], courseId: 'algebra1', serverMasteryProfiles: serverProfiles, nowValue: now });
  const profile = buildStudentLearningProfile({ courseId: 'algebra1', masteryProfilesByTeks, evidenceEvents });
  // Strong in class, behind in the SAT's format: every skill that can be is transfer work.
  if (gap) Object.assign(profile, { courseMastery: 0.9, ccmrTransfer: { digitalSAT: { proficiency: 0.5, provisional: false } } });
  // The same student in the same week without the rule: only the figure it reads is changed.
  if (unruled) profile.difficultyProfile.byBand[3] = { attempts: 20, accuracy: 1 };
  const plan = buildWeeklyPathPlan({
    options, courseId: 'algebra1', masteryProfilesByTeks, evidenceEvents, profile,
    ...weeklyPlanClassInputs({ config, honors }), now,
  });
  return { plan, goal: buildWeeklyGoal({ plan, config, honors, studentId: 'S1', courseId: 'algebra1', now }) };
};
const purposes = ({ goal }) => goal.sessions.map((session) => session.purpose);

test('failing course-level work: review in place of the Challenge, and as many sessions', () => {
  const before = weekOf({ now: BEFORE, work: FAILING });
  const after = weekOf({ now: AFTER, work: FAILING });
  assert.ok(purposes(before).includes('extension'), 'the case can show it: a week begun before has the Challenge');
  assert.deepEqual(purposes(after), ['currentLearning', 'currentLearning', 'responsiveReview', 'responsiveReview']);
  assert.equal(after.goal.goalSessions, before.goal.goalSessions);
  assert.ok(!after.plan.requestedMix.includes('extension'));
  // The level handed in is handed back: a screen's own level is not this file's to change.
  assert.equal(after.plan.profile.instructionalBand, 'above');
});

// Current learning and review that were there already: the same session, asked at course level (Q634, Q619). Its key says so.
const atCourseLevel = (session) => (['currentLearning', 'responsiveReview'].includes(session.purpose)
  ? { ...session, difficultyBand: 3, ...('targetReason' in session ? { targetReason: 'course_level_until_it_holds' } : {}), ...(session.weeklySlotKey ? { weeklySlotKey: session.weeklySlotKey.replace(/\|4(?=\D*$)/, '|3') } : {}) } : session);

// The owner's yes is "review instead of an extension", and no more.
test('only the Challenge and the exam session become review: every other session, retention checks too, is the same', () => {
  const MOVED = ['extension', 'transfer'];
  let [moved, untouched, checks, exams] = [0, 0, 0, 0];
  for (const honors of [false, true]) for (const sessions of [3, 4, 5, 6]) for (const due of [false, true]) for (const justMastered of [false, true]) for (const gap of [false, true]) {
    const week = (unruled) => weekOf({ now: AFTER, work: FAILING, honors, config: { sessions, ccmrExpectation: gap ? 'recommended' : 'none' }, due, justMastered, unruled, gap }).goal.sessions;
    const [today, ruled] = [week(true), week(false)];
    const label = JSON.stringify({ honors, sessions, due, justMastered, gap });
    assert.equal(ruled.length, today.length, label);
    assert.equal(new Set(ruled.map(({ skillId }) => skillId)).size, ruled.length, `${label}: no skill twice`);
    // The options a student may swap in follow what is seated, so they may differ.
    const seated = ({ alternatives, ...session }) => session;
    ruled.forEach((session, index) => {
      if (!MOVED.includes(today[index].purpose)) { assert.deepEqual(seated(session), seated(atCourseLevel(today[index])), label); return; }
      assert.deepEqual([session.purpose, session.context], ['responsiveReview', 'course'], label);
      assert.match(session.purposeLabel, /^(Review|Extra practice)$/);
      assert.match(session.studentExplanation, /Extra practice with a skill from your course/);
      assert.ok(session.alternatives.every(({ purpose }) => purpose === 'responsiveReview'), label);
      assert.equal(session.difficultyBand, 3, label);
    });
    if (today.some(({ purpose }) => purpose === 'transfer')) exams += 1;
    if (today.some(({ purpose }) => purpose === 'retention')) checks += 1;
    if (today.some(({ purpose }) => MOVED.includes(purpose))) moved += 1; else untouched += 1;
  }
  for (const count of [moved, untouched, checks, exams]) assert.ok(count >= 8, JSON.stringify({ moved, untouched, checks, exams }));
});

test('a standard week of three sessions with a check due keeps the check, and is the week it was, its new skills at course level', () => {
  const week = (unruled) => weekOf({ now: AFTER, work: FAILING, config: { sessions: 3 }, due: true, unruled }).goal.sessions;
  assert.deepEqual(week(false).map(({ purpose }) => purpose), ['currentLearning', 'currentLearning', 'retention']);
  assert.deepEqual(week(false), week(true).map((session) => ({ ...atCourseLevel(session), alternatives: session.alternatives.map(atCourseLevel) })));
});

test('a Challenge the teacher pinned stays; with no review left, the same skill is practised as review', () => {
  const pinned = weekOf({ now: AFTER, work: FAILING, config: { pinnedSkills: ['A.2A'] } }).goal.sessions;
  assert.equal(pinned.find(({ teksCode }) => teksCode === 'A.2A').purpose, 'extension');
  const challenge = { skillId: 'a', purpose: 'extension', strand: 'S' };
  const asReview = (session) => ({ ...session, purpose: 'responsiveReview' });
  assert.deepEqual(reviewInsteadOfChallenge({ sessions: [challenge], candidates: [challenge], asReview }), [{ ...challenge, purpose: 'responsiveReview', slotPurpose: 'responsiveReview' }]);
  const resting = { skillId: 'b', purpose: 'responsiveReview', score: 1, eligibility: { eligible: false } };
  assert.equal(reviewInsteadOfChallenge({ sessions: [challenge], candidates: [resting], asReview })[0].skillId, 'a');
});

test('the review that takes a Challenge\'s place is never a skill already in the week', () => {
  const session = (skillId, purpose) => ({ skillId, purpose });
  const review = (skillId, score) => ({ skillId, purpose: 'responsiveReview', score, eligibility: { eligible: true } });
  const week = reviewInsteadOfChallenge({
    sessions: [session('a', 'currentLearning'), session('b', 'retention'), session('c', 'extension'), session('d', 'transfer')],
    candidates: [review('a', 9), review('b', 8), review('d', 7), review('e', 6), review('f', 5)],
    asReview: (entry) => ({ ...entry, purpose: 'responsiveReview' }),
  });
  assert.deepEqual(week.map(({ skillId }) => skillId), ['a', 'b', 'e', 'f']);
});

test('too few course-level answers to say: no Challenge in a standard class; Honors keeps its own', () => {
  assert.ok(!purposes(weekOf({ now: AFTER, work: FEW })).includes('extension'));
  assert.ok(purposes(weekOf({ now: AFTER, work: FEW, honors: true })).includes('extension'), 'as every Honors week at On Level');
  assert.ok(!purposes(weekOf({ now: AFTER, work: FAILING, honors: true })).includes('extension'));
});

// Q619: review at the level a student is failing, not at the hardest questions they get right.
test('failing course-level work: new skills and review are asked at course level, and nothing else in the week moves', () => {
  const bands = (week) => week.goal.sessions.map(({ purpose, difficultyBand }) => [purpose, difficultyBand]);
  const failing = weekOf({ now: AFTER, work: FAILING });
  assert.deepEqual(bands(failing), [['currentLearning', 3], ['currentLearning', 3], ['responsiveReview', 3], ['responsiveReview', 3]]);
  for (const session of failing.goal.sessions) assert.equal(session.targetReason, 'course_level_until_it_holds');
  for (const session of failing.goal.sessions.slice(2)) assert.ok(session.alternatives.length > 0);
  // The same skills, for the same purposes, at the same depth.
  const same = (week) => week.goal.sessions.map(({ skillId, purpose, dok }) => [skillId, purpose, dok]);
  const at4 = weekOf({ now: AFTER, work: FEW });
  assert.deepEqual(same(failing).slice(0, 2), same(at4).slice(0, 2));
  // Every such session the week could offer, so the one a student swaps in as well; a retention check and a Challenge are not.
  const offered = weekOf({ now: AFTER, work: FAILING, due: true }).plan.considered;
  assert.deepEqual([...new Set(offered.map(({ purpose }) => purpose))].sort(), ['currentLearning', 'extension', 'responsiveReview', 'retention']);
  for (const { purpose, difficultyBand } of offered) assert.equal(difficultyBand, ['currentLearning', 'responsiveReview'].includes(purpose) ? 3 : 4, purpose);
  // Before the date, with too few course-level answers to say, and where course-level work holds: as it was.
  for (const week of [weekOf({ now: BEFORE, work: FAILING }), weekOf({ now: AFTER, work: FEW }), weekOf({ now: AFTER, work: HOLDS })]) {
    for (const asked of ['currentLearning', 'responsiveReview']) {
      const sessions = bands(week).filter(([purpose]) => purpose === asked);
      assert.ok(sessions.length > 0);
      for (const [, difficultyBand] of sessions) assert.equal(difficultyBand, 4);
    }
  }
  // Easier than course level already: not raised.
  assert.ok(weekOf({ now: AFTER, work: [[2, 14, 15], [3, 12, 39]] }).plan.considered.filter(({ purpose }) => ['currentLearning', 'responsiveReview'].includes(purpose)).every(({ difficultyBand }) => difficultyBand === 2));
  assert.match(readFileSync(new URL('../../src/components/teacher/StudentLearningProfileView.jsx', import.meta.url), 'utf8'), /course_level_until_it_holds: 'course level, until that work holds',/);
});

test('course-level work that holds keeps the Challenge', () => {
  const week = weekOf({ now: AFTER, work: HOLDS });
  assert.ok(purposes(week).includes('extension'));
  assert.ok(week.plan.requestedMix.includes('extension'));
});

test('only a week that begins on the first one or later, whichever day the class\'s week begins', () => {
  const planned = (now, weekStartsOn) => weekOf({ now, work: FAILING, config: { weekStartsOn } }).plan.requestedMix.includes('extension') ? 'above' : 'below';
  assert.equal(new Date(`${COURSE_LEVEL_WEEKS_FROM}T00:00:00Z`).getUTCDay(), 0, 'a Sunday, so Sunday and Monday classes both start whole');
  // Sunday 10 January, at noon in Texas: new for a class whose week began that day, the old week's last day for a Monday class.
  assert.equal(planned(at('2027-01-10'), 0), 'below');
  assert.equal(planned(at('2027-01-10'), 1), 'above');
  assert.equal(planned(at('2027-01-11'), 1), 'below');
  // A class whose week began on Wednesday the 6th finishes that week as it was.
  assert.equal(planned(at('2027-01-12'), 3), 'above');
  assert.equal(planned(at('2027-01-13'), 3), 'below');
  // Saturday the 9th is before, for everyone.
  for (const day of [0, 1, 2, 3, 4, 5, 6]) assert.equal(planned(at('2027-01-08'), day), 'above', `week begins on ${day}`);
});

test('the same rule as the teacher\'s levels, and nothing for the server\'s planner, which is handed no answers', () => {
  const profile = buildStudentLearningProfile({ evidenceEvents: answersOf(AFTER, FAILING) });
  assert.deepEqual(profileForWeek(profile, COURSE_LEVEL_WEEKS_FROM), courseLevelHoldsToo(profile));
  assert.equal(profileForWeek(profile, '2027-01-09'), profile);
  assert.equal(profileForWeek(null, '2027-02-01'), null);
  const unread = buildStudentLearningProfile({ evidenceEvents: [] });
  assert.equal(profileForWeek(unread, '2027-02-01'), unread);
});

test('a week never comes out shorter for it, so the server never refuses one', () => {
  for (const honors of [false, true]) {
    for (const sessions of [3, 4, 5, 6]) {
      const count = (work) => weekOf({ now: AFTER, work, honors, config: { sessions } }).goal.sessions.length;
      const server = count([]);
      for (const work of [FAILING, FEW, HOLDS]) assert.equal(count(work), server, `${honors} ${sessions}`);
    }
  }
});

test('a release that brings the rule is refused when its first week is not still ahead', () => {
  const next = readFileSync(new URL(`../../${COURSE_LEVEL_RULE_FILE}`, import.meta.url), 'utf8');
  const problem = (today, live = null, source = next) => courseLevelStartProblem({ live, next: source, today });
  const dayBefore = new Date(Date.parse(`${COURSE_LEVEL_WEEKS_FROM}T12:00:00Z`) - DAY).toISOString().slice(0, 10);
  assert.equal(problem(dayBefore), null);
  assert.match(problem(COURSE_LEVEL_WEEKS_FROM), /Move it to a later Sunday/);
  assert.match(problem('2027-03-01'), /Move it to a later Sunday/);
  // The file without the rule's date is live today: still a first release. With this date live: released already.
  assert.match(problem('2027-03-01', 'export const COURSE_LEVEL = 3;'), /Move it/);
  assert.equal(problem('2027-03-01', next), null);
  assert.match(problem('2027-03-01', next, next.replace(COURSE_LEVEL_WEEKS_FROM, '2027-02-21')), /Move it/);
  assert.match(problem('2027-01-01', null, next.replace(COURSE_LEVEL_WEEKS_FROM, '2027-01-11')), /not a Sunday/);
  assert.equal(problem('2027-03-01', next, null), null, 'a release that takes the rule out');

  const release = readFileSync(new URL('../../scripts/release-firebase.mjs', import.meta.url), 'utf8');
  assert.ok(release.includes('\nif (startProblem) fail(startProblem);\n'));
  assert.ok(release.indexOf('if (startProblem) fail(startProblem);') < release.indexOf('MathMaster release plan for'), 'asked before the plan is printed');
});

test('a build that would put the rule up late is refused too, however it is started', async () => {
  const next = readFileSync(new URL(`../../${COURSE_LEVEL_RULE_FILE}`, import.meta.url), 'utf8');
  let asked = 0;
  const build = (today, live, more = {}) => courseLevelStartAtBuild({
    next, today, liveSha: async () => { asked += 1; return 'abc'; }, fileAt: (sha, file) => (sha === 'abc' && file === COURSE_LEVEL_RULE_FILE ? live : assert.fail(file)), ...more,
  });
  // Ahead of the date nothing is asked, and nothing in CI, which puts nothing up.
  assert.deepEqual(await build('2027-01-02', null), {});
  assert.deepEqual(await build('2027-01-12', null, { ci: true }), {});
  assert.equal(asked, 0);
  assert.match((await build(COURSE_LEVEL_WEEKS_FROM, null)).problem, /Move it to a later Sunday/);
  assert.equal((await build('2027-03-01', next)).problem, null, 'live already');
  // Not known: said, and the build goes on.
  for (const more of [{ liveSha: async () => { throw new Error('offline'); } }, { fileAt: () => ({ error: 'the live build\'s commit is not in this checkout' }) }]) {
    const { problem, unknown } = await build('2027-03-01', null, more);
    assert.equal(problem, undefined);
    assert.match(unknown, /If that rule is not live yet, stop/);
  }
  // Late on Saturday evening in Texas it is still Saturday.
  assert.equal(schoolDay(new Date('2027-01-10T03:00:00Z')), '2027-01-09');
  const script = readFileSync(new URL('../../scripts/build-firebase-hosting.mjs', import.meta.url), 'utf8');
  const stop = /\nif \(start\.problem\) \{\n {2}console\.error\([^\n]*\n {2}process\.exit\(1\);\n\}\n/.exec(script);
  assert.ok(stop && stop.index < script.indexOf("spawnSync(process.execPath, [viteBin, 'build']"), 'asked before anything is built');
  assert.ok(readFileSync(new URL('../../firebase.json', import.meta.url), 'utf8').includes('"npm run build:firebase"'));
});

// On the first day of a new week the two would otherwise use different rules for a class whose week does not begin on Monday.
test('the Learning Profile tab plans by the class\'s own first day, as the student\'s week does', () => {
  const source = (path) => executableSource(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
  const roster = source('src/components/teacher/StudentsRoster.jsx');
  const start = roster.indexOf('plan={buildWeeklyPathPlan({');
  assert.match(roster.slice(start, roster.indexOf('\n            })}', start)), /weekStartsOn: weekStartsOnFor\(storedWeeklyGoalForClassContext\(weeklyGoalsByClass, \{ classId: selected\.classId, classPeriod: selected\.classPeriod \}\)\),/);
  const workspace = source('src/app/teacher/TeacherWorkspace.jsx');
  const opened = workspace.indexOf('<StudentsRoster\n');
  assert.ok(workspace.slice(opened, workspace.indexOf('\n            />', opened)).includes('weeklyGoalsByClass={weeklyGoalsByClass}'));
});

test('a simulated student\'s week is explained with the level the rule gives, from the first week on', async (t) => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' } });
  t.after(() => server.close());
  const { default: Explainer } = await server.ssrLoadModule('/src/components/teacher/WeeklyPathExplainer.jsx');
  // Twelve questions at course level, three right; nine harder, all right.
  const question = (index, dok, band) => ({
    questionId: `q${index}`, activityRole: index % 2 ? 'practice' : 'classwork', type: 'literal', dok, difficulty: { generatorBand: band }, generatorBand: band,
    standard: `A.${[2, 3, 5][index % 3]}A`, alignments: [{ framework: 'teks', code: `A.${[2, 3, 5][index % 3]}A`, role: 'primary' }],
  });
  const lesson = (id, assignmentType) => ({ id, title: id, assignmentType, questions: [...Array.from({ length: 12 }, (_, index) => question(index, 2, 3)), ...Array.from({ length: 9 }, (_, index) => question(12 + index, 3, 4))] });
  const answer = (right) => ({ status: right ? 'correct' : 'expired', totalAttempts: 1, attemptCount: 1, partialCredit: right ? 100 : 0, bestPartialCredit: right ? 100 : 0, lastAttemptAt: '2027-01-02T16:00:00.000Z' });
  const grades = Object.fromEntries(Array.from({ length: 21 }, (_, index) => [index, answer(index >= 12 || index < 3)]));
  const learner = { id: 'S1', gradesByAssignment: { one: grades, two: grades } };
  const level = (now) => renderToStaticMarkup(React.createElement(Explainer, { learner, assignments: [lesson('one', 'practice'), lesson('two', 'quiz')], now })).match(/(Above|Below|On) Level|Not enough work yet/)?.[0];
  assert.equal(level(BEFORE), 'Above Level');
  assert.equal(level(AFTER), 'Below Level');
});
