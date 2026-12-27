// RULES THE CODE ALREADY HAD, CHOSEN BY A CLASS (functions/shared/classRules.mjs;
// teacher settings, step 3; Q599 to Q602): Recovery and the most it can earn,
// unlimited tries, the mix of the weekly Path grade, and a new Test's retest.
process.env.TZ = 'America/Chicago';
import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const SWITCHES = ['__LESSON_RULES__', '__CLASS_RULES__'];
const switchOn = () => SWITCHES.forEach((name) => { globalThis[name] = true; });
switchOn();
const { CLASS_RULES, classRulesOn } = await import('../../functions/shared/teachingSettingsSwitch.mjs');
const { lessonWithClassRules, lessonsWithClassRules } = await import('../../functions/shared/classRules.mjs');
const { withClassRules } = await import('../../functions/shared/classRulesOnLesson.mjs');
const { LESSON_RULES_LIST, TODAY_RULES } = await import('../../functions/shared/lessonRules.mjs');
const { attemptIsBeyondRolePolicy, attemptsAreUnlimited, getEffectiveActivityPolicy } = await import('../../functions/shared/activityPolicies.mjs');
const recoveryPolicy = await import('../../functions/shared/recoveryPolicy.mjs');
const testCyclePolicy = await import('../../functions/shared/testCyclePolicy.mjs');
const { evaluateSectionRecoveryEligibility } = await import('../../functions/shared/sectionRecoveryEligibility.mjs');
const { weeklyPathMixAt } = await import('../../functions/shared/weeklyPathMix.mjs');
const { describeWeeklyGradeForStudent, gradeWeeklyGoal, publishedWeeklyGoal, weeklyMixWords } = await import('../../functions/shared/weeklyPathGrade.mjs');
const { freezeWeeklyPathGoalProposal } = await import('../../functions/shared/weeklyPathSlotAuthority.mjs');
const settings = await import('../../functions/shared/teachingSettings.mjs');
const { RETEST_TODAY, fillRetest, retestFilling } = await import('../../src/platform/assignments/startingValues.js');
const { controlsWithClass, EMPTY_STUDENT_CONTROLS, projectStudentAssignments } = await import('../../src/platform/assignments/studentAssignmentControls.js');
const { prepareClassroomSync } = await import('../../src/platform/path/weeklyPathGradebook.js');
const { mergeWeeklyGoalSnapshot } = await import('../../src/platform/path/weeklyPathChoice.js');
const { capsOfAssignment, loadTeamsCaps } = createRequire(import.meta.url)('../../functions/lib/myTeamsGrades.js');
beforeEach(switchOn);
afterEach(() => SWITCHES.forEach((name) => { delete globalThis[name]; }));

const ROLES = ['warmup', 'classwork', 'practice', 'dol', 'quiz', 'test', 'review', 'corrections'];
const lesson = (rules, extra = {}) => ({
  id: 'a1', assignedClassIds: ['c1', 'c2'], sections: [{ role: 'warmup' }, { role: 'classwork' }, { role: 'practice' }, { role: 'dol' }],
  gradingPolicy: { attemptPolicy: 'rolePolicy', scoring: 'platformDefault' },
  lessonRules: { byClassId: { c1: { version: 1, givenAt: '2027-01-11T15:00:00.000Z', rules: { ...TODAY_RULES, ...rules } } } },
  ...extra,
});
const student = (given) => lessonsWithClassRules([given], 'c1')[0];
const both = (given) => [withClassRules(given, 'c1'), student(given)];

test('off, as shipped: the same lesson back, no choice in the list, and today’s rules', () => {
  assert.equal(CLASS_RULES, false);
  SWITCHES.forEach((name) => { delete globalThis[name]; });
  assert.equal(classRulesOn(), false);
  const given = lesson({ recoveryOffered: false, classworkPracticeTries: 'unlimited' });
  assert.equal(withClassRules(given, 'c1'), given);
  globalThis.__CLASS_RULES__ = true;
  assert.equal(classRulesOn(), false, 'it needs the rules on the lesson');
});

test('a lesson with no copy, another class’s, or a Test is the lesson itself', () => {
  const given = lesson({ recoveryWarmupMost: 60 });
  assert.equal(withClassRules(given, 'c2'), given);
  assert.equal(withClassRules(given, null), given);
  for (const extra of [{ assessmentPolicy: { mode: 'testCycle' } }, { sections: [{ role: 'practice' }, { role: 'test' }] }]) {
    const test_ = lesson({ recoveryWarmupMost: 60, classworkPracticeTries: 'unlimited' }, extra);
    both(test_).forEach((seen) => assert.equal(seen, test_));
  }
  const today = lesson({});
  assert.equal(withClassRules(today, 'c1'), today);
  assert.deepEqual(recoveryPolicy.normalizeRecoveryPolicy(student(today)), recoveryPolicy.normalizeRecoveryPolicy(today));
});

test('no lesson, or a student in no class, is what it was', () => {
  assert.deepEqual(lessonsWithClassRules([null, undefined], 'class-a'), [null, undefined]);
  const plain = { id: 'a', lessonRules: { byClassId: { 'class-a': { rules: { classworkPracticeTries: 'unlimited' } } } } };
  assert.equal(lessonsWithClassRules([plain], null)[0], plain);
});

test('unlimited tries: Classwork and Practice, and nothing else', () => {
  const given = lesson({ classworkPracticeTries: 'unlimited' });
  for (const seen of both(given)) {
    assert.deepEqual(ROLES.filter((role) => attemptsAreUnlimited(getEffectiveActivityPolicy(role, seen).attempts)), ['classwork', 'practice']);
    ROLES.filter((role) => !['classwork', 'practice'].includes(role)).forEach((role) => assert.equal(getEffectiveActivityPolicy(role, seen), getEffectiveActivityPolicy(role)));
    // The same policy object as a file that says so: one count everywhere.
    assert.equal(getEffectiveActivityPolicy('practice', seen), getEffectiveActivityPolicy('practice', { gradingPolicy: { attemptPolicy: 'unlimited' } }));
    // A fourth try is full credit, and not proof of mastery on their own.
    const tried = (attemptCount) => attemptIsBeyondRolePolicy({ assignment: seen, activityRole: 'practice', record: { attemptCount } });
    assert.deepEqual([tried(3), tried(4)], [false, true]);
  }
  // The lesson's own file says unlimited: its Warm-Up keeps that.
  const own = lesson({ classworkPracticeTries: 'unlimited' }, { gradingPolicy: { attemptPolicy: 'unlimited' } });
  both(own).forEach((seen) => assert.ok(attemptsAreUnlimited(getEffectiveActivityPolicy('warmup', seen).attempts)));
  assert.deepEqual(given.gradingPolicy, { attemptPolicy: 'rolePolicy', scoring: 'platformDefault' }, 'the lesson itself is not changed');
});

test('the most a Recovery can earn is the class’s; after an excused absence it is 100, whatever was chosen', () => {
  for (const seen of both(lesson({ recoveryWarmupMost: 60, recoveryExitTicketMost: 75 }))) {
    const caps = (type) => ['warmup', 'dol'].map((section) => recoveryPolicy.recoveryCapFor(recoveryPolicy.normalizeRecoveryPolicy(seen), section, type));
    assert.deepEqual([caps('recovery'), caps('excusedMakeUp')], [[60, 75], [100, 100]]);
  }
  // What the lesson's own file says comes first, wherever it says it.
  for (const own of [{ gradingPolicy: { recovery: { dol: { maxRecordedScore: 95 } } } }, { gradingPolicy: null, recoveryPolicy: { dol: { maxRecordedScore: 95 } } }]) {
    both(lesson({ recoveryWarmupMost: 60, recoveryExitTicketMost: 75 }, own)).forEach((seen) => {
      const policy = recoveryPolicy.normalizeRecoveryPolicy(seen);
      assert.deepEqual([policy.warmup.maxRecordedScore, policy.dol.maxRecordedScore], [60, 95]);
    });
  }
  const warmup = student(lesson({ recoveryWarmupMost: 60, recoveryExitTicketMost: 75 }, { gradingPolicy: { recovery: { warmup: { maxRecordedScore: 95 } } } }));
  assert.deepEqual(['warmup', 'dol'].map((section) => recoveryPolicy.normalizeRecoveryPolicy(warmup)[section].maxRecordedScore), [95, 75]);
});

test('Recovery off: nobody is offered one, except after an excused absence', () => {
  const ask = (seen, excused) => evaluateSectionRecoveryEligibility({
    section: 'dol', policy: recoveryPolicy.normalizeRecoveryPolicy(seen), original: { score: 40, attempted: 2, total: 2 },
    opportunity: { status: 'closed' }, attendance: { excused }, readiness: { ready: true }, mastery: { met: true },
  });
  const given = lesson({ recoveryOffered: false });
  for (const seen of both(given)) {
    assert.deepEqual([ask(seen, false).state, ask(seen, false).reason], ['unavailable', 'policy-disabled']);
    assert.deepEqual([ask(seen, true).state, ask(seen, true).cap, ask(seen, true).type], ['unlocked', 100, 'excusedMakeUp']);
  }
  assert.equal(ask(given, false).state, 'unlocked', 'without the class’s rule');
  // A file that turns Recovery off itself turns off all of it, as today; one that turns it on keeps it.
  const file = (enabled) => withClassRules(lesson({ recoveryOffered: false }, { gradingPolicy: { recovery: { enabled } } }), 'c1');
  assert.deepEqual([ask(file(false), true).reason, ask(file(true), false).state], ['policy-disabled', 'unlocked']);
  // Only the server knows of an absence. A student given time for one keeps seeing it, and the server decides.
  const away = student({ ...given, studentOverrides: { s1: { extension: { lateDueAt: '2027-02-01' } } } });
  assert.equal(recoveryPolicy.normalizeRecoveryPolicy(away).enabled, true);
});

test('a student’s screens get the lesson with their class’s rules on it, and with the switch off as it was', () => {
  const given = lesson({ classworkPracticeTries: 'unlimited' });
  const seen = (classId) => projectStudentAssignments({ assignments: [given], studentId: 's1', controls: { ...EMPTY_STUDENT_CONTROLS, classId } })[0].gradingPolicy.attemptPolicy;
  assert.deepEqual([seen('c1'), seen('c2'), seen(undefined)], ['classworkPracticeUnlimited', 'rolePolicy', 'rolePolicy']);
  const held = controlsWithClass(EMPTY_STUDENT_CONTROLS, 'c1');
  assert.equal(held.classId, 'c1');
  assert.equal(controlsWithClass(EMPTY_STUDENT_CONTROLS, 'c1'), held, 'the same object, so the screens are not worked out again');
  assert.notEqual(controlsWithClass(EMPTY_STUDENT_CONTROLS, 'c2'), held);
  assert.equal(controlsWithClass(EMPTY_STUDENT_CONTROLS), EMPTY_STUDENT_CONTROLS);
  delete globalThis.__CLASS_RULES__;
  assert.equal(seen('c1'), 'rolePolicy');
});

test('one student away does not turn Recovery back on in the teacher’s table for the class', () => {
  const everyones = lesson({ recoveryOffered: false }, { studentOverrides: { s1: { extension: { lateDueAt: '2027-02-01' } } } });
  assert.equal(recoveryPolicy.normalizeRecoveryPolicy(lessonWithClassRules(everyones, 'c1')).enabled, false);
  assert.match(readFileSync(new URL('../../src/components/teacher/AssignmentHub.jsx', import.meta.url), 'utf8'), /lessonWithClassRules\(assignment, classContext\.classId\)/);
});

test('the Classroom review names the week’s own mix', () => {
  const words = (more) => prepareClassroomSync({ classId: 'c1', weekKey: '2027-01-11', rows: [], ...more }).policy.description;
  assert.match(words({ policy: { completionWeight: 0.5 } }), /^50% completion and 50% quality\./);
  assert.match(words({}), /^80% completion and 20% quality\./);
  assert.match(readFileSync(new URL('../../src/components/teacher/WeeklyPathGradePanel.jsx', import.meta.url), 'utf8'), /prepareClassroomSync\(\{[^}]*\.\.\.\(ownGoal \? \{ policy: ownGoal\.grading \} : null\)/);
});

test('My Grades and the class’s outlook read the class’s limits, each class its own', async () => {
  const modules = { recoveryPolicy, testCyclePolicy };
  assert.deepEqual(capsOfAssignment(withClassRules(lesson({ recoveryOffered: false }), 'c1'), modules).recovery, { warmup: null, dol: null });
  let reads = 0;
  const db = { collection: () => ({ doc: () => ({ get: async () => { reads += 1; return { exists: true, data: () => lesson({ recoveryExitTicketMost: 75 }) }; } }) }) };
  const cache = { caps: new Map() };
  const ask = async (classId) => (await loadTeamsCaps({ db, assignmentIds: ['a1'], classId, now: 1, cache, modules })).a1.recovery.dol;
  assert.deepEqual([await ask('c1'), await ask('c2'), await ask('c1'), reads], [75, 90, 75, 2]);
});

// ---- the weekly Path -------------------------------------------------------

const WEEK = '2027-01-11'; // a Monday
const settingsDb = ({ classRecord = null, teacherRecord = null, changes = [] }) => {
  const record = (data, log) => ({ get: async () => ({ exists: Boolean(data), data: () => data }), collection: () => ({ where: (_field, _op, at) => ({ get: async () => ({ docs: log.filter((entry) => entry.at > at).map((entry) => ({ data: () => entry })) }) }) }) });
  return { collection: (name) => ({ doc: () => (name === 'classTeachingSettings' ? record(classRecord, changes) : record(teacherRecord, [])) }) };
};
const mix = (records, weekKey = WEEK) => weeklyPathMixAt(settingsDb(records), { classId: 'c1', teacher: 'Teacher@school.org', weekKey });

test('a week is made with the mix chosen before it began; a change counts from the next', async () => {
  assert.equal(await mix({}), null);
  assert.deepEqual(await mix({ classRecord: { values: { weeklyPathFinishing: 60 } }, teacherRecord: { values: { weeklyPathFinishing: 70 } } }), { completionWeight: 0.6 });
  assert.deepEqual(await mix({ teacherRecord: { values: { weeklyPathFinishing: 70 } } }), { completionWeight: 0.7 });
  assert.equal(await mix({ classRecord: { values: { weeklyPathFinishing: 20 } } }), null, 'never less than half for finishing');
  const changed = (at) => ({ classRecord: { values: { weeklyPathFinishing: 50 }, updatedAt: at }, changes: [{ at, revision: 1, changes: [{ id: 'weeklyPathFinishing', from: null, to: 50 }] }] });
  // Midnight in Chicago is 06:00 in UTC.
  assert.deepEqual(await mix(changed('2027-01-11T05:59:00.000Z')), { completionWeight: 0.5 });
  assert.equal(await mix(changed('2027-01-11T06:01:00.000Z')), null);
  assert.deepEqual(await mix(changed('2027-01-13T15:00:00.000Z'), '2027-01-18'), { completionWeight: 0.5 });
  delete globalThis.__CLASS_RULES__;
  assert.equal(await mix({ classRecord: { values: { weeklyPathFinishing: 60 } } }), null);
});

test('the mix is frozen on the week, graded the same everywhere, and finishing it all is still at least 80', () => {
  const proposal = { weekKey: WEEK, dueAt: Date.parse('2027-01-18T05:59:00Z'), sessions: [1, 2, 3, 4].map((slot) => ({ slot, skillId: `s${slot}`, teksCode: `A.${slot}A`, purpose: 'practice', context: 'course', dok: 2, difficultyBand: 3 })), grading: { completionWeight: 0 } };
  const freeze = (options) => freezeWeeklyPathGoalProposal(proposal, { studentId: 's1', classId: 'c1', courseId: 'algebra1', now: Date.parse('2027-01-13T15:00:00Z'), requestedSessions: 4, ...options });
  assert.equal(Object.hasOwn(freeze({}), 'grading'), false, 'a browser cannot send one');
  const goal = { ...freeze({ grading: { completionWeight: 0.5 } }), assignmentState: 'assigned' };
  assert.deepEqual(goal.grading, { completionWeight: 0.5 });
  const seen = mergeWeeklyGoalSnapshot({ proposed: { settings: { grading: { completionWeight: 1 } } }, snapshot: goal });
  const done = (count, accuracy) => goal.sessions.slice(0, count).map((slot, index) => ({ status: 'completed', weeklySlotKey: slot.weeklySlotKey, weekKey: WEEK, completedAt: proposal.dueAt - 9_000_000 - index, accuracy }));
  const now = proposal.dueAt + 1;
  const grade = (which, completions) => gradeWeeklyGoal({ goal: which, completions, now }).grade;
  const plain = { ...goal, grading: undefined };
  assert.deepEqual([grade(goal, done(2, 0.6)), grade(plain, done(2, 0.6))], [55, 52]);
  assert.deepEqual([grade(goal, done(4, 0.4)), grade(goal, done(4, 0.9))], [80, 95]);
  assert.equal(grade(publishedWeeklyGoal(seen), done(2, 0.6)), 55, 'the screen grades what Classroom gets');
  const words = describeWeeklyGradeForStudent({ goal: publishedWeeklyGoal(seen), completions: done(2, 0.6), now: proposal.dueAt - 1 });
  assert.equal(words.score, 55);
  assert.equal(words.nextStep, 'Finish 2 more sessions to earn at least 80.');
  assert.equal(words.teacherNote, 'This goes to your teacher when the week closes on Sunday night. Finishing your sessions is 50% of it, and how well you do is 50%.');
  assert.equal(weeklyMixWords({ grading: { completionWeight: 1 } }), 'All of it is for finishing your sessions.');
  assert.equal(weeklyMixWords(plain), null);
});

// ---- a new Test, and the list ----------------------------------------------

test('a new Test starts with the class’s retest, unless the file or the teacher says another', () => {
  const cycle = (passingScore, maxRecordedGrade) => ({ assessmentPolicy: { mode: 'testCycle', passingScore, retest: { maxRecordedGrade, secure: true } } });
  const chosen = retestFilling({ retestBelow: 75, retestMost: 85 });
  const first = fillRetest(cycle(70, 70), RETEST_TODAY, chosen);
  assert.deepEqual(first, { assignment: cycle(75, 85), last: { below: 75, most: 85 } });
  assert.equal(fillRetest(first.assignment, first.last, chosen).assignment, first.assignment, 'it settles');
  assert.deepEqual(fillRetest(first.assignment, first.last, RETEST_TODAY).assignment, cycle(70, 70), 'back to the usual values');
  assert.deepEqual(fillRetest(cycle(60, 70), RETEST_TODAY, chosen).assignment, cycle(60, 85), 'the file’s own passing score stays');
  assert.deepEqual(testCyclePolicy.normalizeTestCyclePolicy(first.assignment.assessmentPolicy).retest.maxRecordedGrade, 85);
  const plain = lesson({});
  assert.equal(fillRetest(plain, RETEST_TODAY, chosen).assignment, plain);
  assert.deepEqual(retestFilling(settings.TODAY), RETEST_TODAY);
});

test('the choices: today’s values are the code’s own, and a lesson’s rules say the same as the list', () => {
  const ids = ['recoveryOffered', 'recoveryWarmupMost', 'recoveryExitTicketMost', 'classworkPracticeTries', 'weeklyPathFinishing', 'retestBelow', 'retestMost'];
  assert.deepEqual(settings.TEACHING_SETTINGS_LIST.filter(({ group }) => ['chances', 'path', 'retest'].includes(group)).map(({ id }) => id), ids);
  assert.ok(ids.every((id) => settings.teachingSetting(id).touchesGrade));
  const { DEFAULT_RECOVERY_POLICY: recovery } = recoveryPolicy;
  assert.deepEqual(ids.map((id) => settings.TODAY[id]), [recovery.enabled, recovery.warmup.maxRecordedScore, recovery.dol.maxRecordedScore, 'three', 80, testCyclePolicy.DEFAULT_PASSING_SCORE, testCyclePolicy.DEFAULT_MAX_RECORDED_RETEST_GRADE]);
  for (const id of ids.slice(0, 4)) {
    const { today, allows } = LESSON_RULES_LIST.find((entry) => entry.id === id);
    assert.equal(today, settings.TODAY[id]);
    for (const value of [true, false, 'three', 'unlimited', 0, 49, 50, 77, 100, 101, '90']) assert.equal(allows(value), settings.teachingSettingAllows(id, value), `${id} ${value}`);
  }
  assert.equal(settings.teachingSettingAllows('weeklyPathFinishing', 49), false);
});
