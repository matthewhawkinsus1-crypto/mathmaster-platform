// "With your passes" on the TEAMS card and the teacher's Outlook (owner
// 2026-12-05): the second "best" number.
//
//   functions/shared/latePass.mjs          latePassUsesPossible (how many Late Passes can really be used)
//   functions/shared/myTeamsMoves.mjs      planTeamsPassUses (where each pass goes: exact)
//   functions/shared/myTeamsGrades.mjs     finish({ passes }) and withPassesAnswer (the gains, by the card's own sum)
//   functions/shared/myTeamsPassFacts.mjs  decideTeamsPasses (each pass's own rules)
//   functions/lib/latePassSteps.js         the card's reads, and the Outlook's (decideClassPasses)
//   src/platform/student/teamsNextStepsModel.js   the words
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { latePassUsesPossible, LATE_PASS_MIN_WINDOW_MS } from '../../functions/shared/latePass.mjs';
import { latePassIsAssessment, latePassUseId } from '../../functions/shared/latePassStore.mjs';
import { planTeamsPassUses } from '../../functions/shared/myTeamsMoves.mjs';
import { withPassesAnswer } from '../../functions/shared/myTeamsGrades.mjs';
import { PASS_LESSONS_CHECKED, decideTeamsPasses, passesCanUse } from '../../functions/shared/myTeamsPassFacts.mjs';
import { practicePassRedemptionId } from '../../functions/shared/classPointRewards.mjs';
import { accountId } from '../../functions/shared/classPoints.mjs';
import { buildMyTeamsLatePassRanking, buildMyTeamsStepsFixture, TEAMS_STEPS_CLASS_ID, TEAMS_STEPS_NOW, TEAMS_STEPS_SECTION, TEAMS_STEPS_WORK } from './fixtures/myTeamsSteps.mjs';
import { normalizeMyTeamsGrades } from '../../src/platform/student/myTeamsGrades.js';
import { OUTLOOK_GROUP, compareOutlookRows, outlookRowOf } from '../../functions/shared/classTeamsOutlook.mjs';
import { buildTeamsOutlookView } from '../../src/platform/gradeTransfer/teamsOutlookModel.js';
import { buildTeamsNextSteps } from '../../src/platform/student/teamsNextStepsModel.js';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { memoryDb } from './helpers/latePassMemoryDb.mjs';

import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

const require = createRequire(import.meta.url);

// R5 (claimRequired on as shipped): these cases call the server's own code outside any request, where it has no
// district to read settings for once the read switch is on (the second settings release). Every deployed function
// runs in a request (districtRequestCoverage.test.mjs). Their subject is not the claim: it is stood in as off, by name.
test.after(standInClaimNotRequired());
const { addLatePassSteps, decideClassPasses } = require('../../functions/lib/latePassSteps.js');

const HOUR = 3_600_000;
const MP3_END_MS = Date.parse('2026-12-19T05:59:59.999Z'); // Fri Dec 18, 11:59 pm Chicago
const MP3_END = new Date(MP3_END_MS).toISOString();
const WED = Date.parse('2026-12-09T16:00:00Z'); // Wed 10:00 am Chicago

/* -------------------------------------------------- how many Late Passes */

test('Late Passes that can really be used: one window at a time, until the passes end', () => {
  const four = [MP3_END_MS, MP3_END_MS, MP3_END_MS, MP3_END_MS];
  // Wed Dec 9: Wed, Thu, Fri, Sat. Plenty of time.
  assert.equal(latePassUsesPossible({ expiries: four, nowMs: WED }), 4);
  // Thu Dec 17, 10 am: Thu, then Fri 10 am (14 hours left). Two.
  assert.equal(latePassUsesPossible({ expiries: four, nowMs: Date.parse('2026-12-17T16:00:00Z') }), 2);
  // Fri Dec 18, 10 am: one, its window cut short at 11:59 pm.
  assert.equal(latePassUsesPossible({ expiries: four, nowMs: Date.parse('2026-12-18T16:00:00Z') }), 1);
  // Under 2 hours left: none (the use itself refuses it, WINDOW_TOO_SHORT).
  assert.equal(latePassUsesPossible({ expiries: four, nowMs: MP3_END_MS - LATE_PASS_MIN_WINDOW_MS + 60_000 }), 0);
  assert.equal(latePassUsesPossible({ expiries: four, nowMs: MP3_END_MS - LATE_PASS_MIN_WINDOW_MS }), 1);
  // After they end: none. No passes: none. Never more than held.
  assert.equal(latePassUsesPossible({ expiries: four, nowMs: MP3_END_MS + 1 }), 0);
  assert.equal(latePassUsesPossible({ expiries: [], nowMs: WED }), 0);
  assert.equal(latePassUsesPossible({ expiries: [MP3_END_MS], nowMs: WED }), 1);
});

test('Late Passes that can really be used: a window open now waits; the weekly limit waits for Monday; a class with passes off uses none', () => {
  const four = [MP3_END_MS, MP3_END_MS, MP3_END_MS, MP3_END_MS];
  // Thu Dec 17, 10 am, a window open until Fri 9 am: Fri 9 am is the only start left.
  const open = [{ usedAtMs: Date.parse('2026-12-16T15:00:00Z'), windowEndsAtMs: Date.parse('2026-12-18T15:00:00Z'), status: 'redeemed' }];
  assert.equal(latePassUsesPossible({ expiries: four, uses: open, nowMs: Date.parse('2026-12-17T16:00:00Z') }), 1);
  // One a week, Wed Dec 9: this week, then Mon Dec 14. Two.
  assert.equal(latePassUsesPossible({ expiries: four, policy: { perWeek: 1 }, nowMs: WED }), 2);
  // Four already this week (windows over): none until Monday Dec 14, then 4.
  const monday = Date.parse('2026-12-07T15:00:00Z');
  const week = [0, 1, 2, 3].map((index) => ({ usedAtMs: monday + index * HOUR, windowEndsAtMs: monday + index * HOUR + HOUR, status: 'redeemed' }));
  assert.equal(latePassUsesPossible({ expiries: four, uses: week, nowMs: WED }), 4);
  assert.equal(latePassUsesPossible({ expiries: four, uses: week, nowMs: Date.parse('2026-12-17T16:00:00Z') }), 2);
  // Four this week and the passes end Friday: none at all.
  const lastWeek = Date.parse('2026-12-14T15:00:00Z');
  const full = [0, 1, 2, 3].map((index) => ({ usedAtMs: lastWeek + index * HOUR, windowEndsAtMs: lastWeek + index * HOUR + HOUR, status: 'redeemed' }));
  assert.equal(latePassUsesPossible({ expiries: four, uses: full, nowMs: Date.parse('2026-12-16T16:00:00Z') }), 0);
  assert.equal(latePassUsesPossible({ expiries: four, policy: { enabled: false }, nowMs: WED }), 0);
});

/* ------------------------------------------- where the passes go: exact */

// Every way to place the passes, tried one by one: the true best.
const bruteForce = ({ options, latePasses, practicePasses }) => {
  let best = 0;
  const walk = (index, late, practice, gain) => {
    if (index === options.length) { best = Math.max(best, gain); return; }
    const option = options[index];
    walk(index + 1, late, practice, gain);
    if (option.late !== null && late > 0) walk(index + 1, late - 1, practice, gain + option.late);
    if (option.practice !== null && practice > 0) walk(index + 1, late, practice - 1, gain + option.practice);
    if (option.both !== null && late > 0 && practice > 0) walk(index + 1, late - 1, practice - 1, gain + option.both);
  };
  walk(0, latePasses, practicePasses, 0);
  return best;
};
// A small deterministic random source.
const randomFrom = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

test('the plan is exact: on 400 random classes it equals every way tried one by one, uses each pass once, and each lesson once', () => {
  const random = randomFrom(20261205);
  for (let round = 0; round < 400; round += 1) {
    const options = Array.from({ length: 1 + Math.floor(random() * 6) }, (unused, index) => {
      const cw = random() < 0.7 ? Math.round(random() * 80) / 10 : 0;
      const pr = random() < 0.7 ? Math.round(random() * 80) / 10 : 0;
      const lateOk = random() < 0.75;
      const practiceOk = pr > 0 && random() < 0.6;
      // A Late Pass reopens both (or only Classwork when Practice is done); a Practice Pass raises Practice.
      const late = lateOk && cw + pr > 0 ? cw + pr : null;
      return { assignmentId: `a${index}`, label: `Lesson ${index}`, late, practice: practiceOk ? pr : null, both: late !== null && practiceOk ? cw + pr : null };
    });
    const latePasses = Math.floor(random() * 5);
    const practicePasses = Math.floor(random() * 4);
    const plan = planTeamsPassUses({ options, latePasses, practicePasses });
    const truth = bruteForce({ options, latePasses, practicePasses });
    // Never above the true best, and within the card's tie (0.05 points).
    assert.ok(plan.gain <= truth + 1e-9, `round ${round}: ${plan.gain} > ${truth}`);
    assert.ok(truth - plan.gain < 0.05, `round ${round}: ${plan.gain} < ${truth}`);
    assert.ok(plan.gain >= 0);
    assert.ok(plan.uses.filter((use) => use.latePass).length <= latePasses, 'no more Late Passes than usable');
    assert.ok(plan.uses.filter((use) => use.practicePass).length <= practicePasses, 'no more Practice Passes than usable');
    assert.equal(new Set(plan.uses.map((use) => use.assignmentId)).size, plan.uses.length, 'each lesson once');
    assert.ok(Math.abs(plan.uses.reduce((sum, use) => sum + use.gain, 0) - plan.gain) < 1e-9);
  }
});

test('greedy would be wrong here; the plan is not: the biggest Late Pass lesson is the only Practice Pass lesson', () => {
  // Greedy (biggest gain first) puts the Late Pass on A (5) and has nowhere
  // for the Practice Pass (B takes none): 5. Best: Practice Pass on A (4),
  // Late Pass on B (3): 7.
  const options = [
    { assignmentId: 'A', label: 'A', late: 5, practice: 4, both: 5 },
    { assignmentId: 'B', label: 'B', late: 3, practice: null, both: null },
  ];
  const plan = planTeamsPassUses({ options, latePasses: 1, practicePasses: 1 });
  assert.equal(plan.gain, 7);
  assert.deepEqual(plan.uses.map((use) => [use.assignmentId, use.latePass, use.practicePass]), [['A', false, true], ['B', true, false]]);
});

test('no double counting: a Late Pass and a Practice Pass on the same Practice count once, at the better gain, and the spare pass is kept', () => {
  const options = [{ assignmentId: 'A', label: 'A', late: 9, practice: 4, both: 9 }];
  const plan = planTeamsPassUses({ options, latePasses: 1, practicePasses: 1 });
  assert.equal(plan.gain, 9);
  assert.deepEqual(plan.uses.map((use) => [use.latePass, use.practicePass]), [[true, false]], 'one pass, not two');
  // No passes: nothing.
  assert.deepEqual(planTeamsPassUses({ options, latePasses: 0, practicePasses: 0 }), { gain: 0, uses: [] });
});

/* --------------------------------------- the card's own sum (myTeamsGrades) */

const lesson3 = TEAMS_STEPS_WORK.lesson3;
const cardWithPlan = () => buildMyTeamsLatePassRanking();

test('the gains are the card\'s own average: a Late Pass raises the lesson\'s Classwork and Practice to full marks on top of "best"; a Practice Pass its Practice only', () => {
  const card = cardWithPlan();
  const answer = card.classes[0];
  assert.equal(answer.possible.best, 69);
  assert.deepEqual(card.passes.lessons.map((lesson) => [lesson.assignmentId, lesson.sections]), [[lesson3, ['classwork', 'practice']]]);
  const plan = (rule, latePasses, practicePasses) => card.passes.plan({ allowed: new Map([[lesson3, { label: 'Lesson 3', ...rule }]]), latePasses, practicePasses });
  const late = plan({ late: ['classwork', 'practice'], practice: false }, 1, 0);
  const practice = plan({ late: null, practice: true }, 0, 1);
  const classworkOnly = plan({ late: ['classwork'], practice: false }, 1, 0);
  // Three Daily grades of 100 among others: each full grade adds the same.
  assert.ok(late.gain > practice.gain && practice.gain > 0 && classworkOnly.gain > 0);
  assert.ok(Math.abs(late.gain - (practice.gain + classworkOnly.gain)) < 1e-9, 'the gains add: every grade a pass raises is already in the average');
  // Both passes on the one lesson: counted once, one pass used.
  const both = plan({ late: ['classwork', 'practice'], practice: true }, 1, 1);
  assert.ok(Math.abs(both.best - late.best) < 1e-9);
  assert.equal(both.uses.length, 1);
  // Classwork only reopens (Practice done) and a Practice Pass: both, no overlap.
  const split = plan({ late: ['classwork'], practice: true }, 1, 1);
  assert.ok(Math.abs(split.gain - late.gain) < 1e-9);
  assert.deepEqual(split.uses.map((use) => [use.latePass, use.practicePass]), [[true, true]]);
  // Nothing allowed, or no pass: exactly "best".
  assert.equal(card.passes.plan({ allowed: new Map(), latePasses: 4, practicePasses: 4 }).gain, 0);
  assert.equal(plan({ late: ['classwork', 'practice'], practice: true }, 0, 0).gain, 0);
});

test('a goal the open work cannot reach, reached with passes, says how many: "Reach 70 with 1 Late Pass"', () => {
  const card = cardWithPlan();
  const result = card.passes.plan({ allowed: new Map([[lesson3, { label: 'Lesson 3', late: ['classwork', 'practice'], practice: true }]]), latePasses: 1, practicePasses: 1 });
  assert.deepEqual(result.goals, [{ target: 70, latePasses: 1, practicePasses: 0 }, { target: 80, latePasses: 1, practicePasses: 0 }]);
  const practiceOnly = card.passes.plan({ allowed: new Map([[lesson3, { label: 'Lesson 3', late: null, practice: true }]]), latePasses: 0, practicePasses: 1 });
  // 69 → 75: 70 yes, 80 no.
  assert.deepEqual(practiceOnly.goals, [{ target: 70, latePasses: 0, practicePasses: 1 }]);
});

test('the second number is never below the first, and is hidden when it is not higher', () => {
  const answer = buildMyTeamsStepsFixture({ latePass: true }).classes[0];
  assert.equal(answer.possible.best, 69);
  const shown = withPassesAnswer(answer, { best: 75.4, uses: [{ assignmentId: lesson3, label: 'Lesson 3', latePass: true, practicePass: false, gain: 6.4 }], goals: [{ target: 70, latePasses: 1, practicePasses: 0 }], practiceToBuy: 0 });
  assert.equal(shown.possible.withPasses.best, 75);
  assert.equal(shown.possible.best, 69, 'the first number is unchanged');
  assert.deepEqual(shown.goals.find((goal) => goal.target === 70).withPasses, { latePasses: 1, practicePasses: 0 });
  // Equal once rounded (69.4 → 69): hidden. Lower: hidden. Nothing decided: hidden.
  for (const best of [69.4, 69, 50]) {
    assert.equal(withPassesAnswer(answer, { best, uses: [], goals: [] }).possible.withPasses, undefined, String(best));
  }
  assert.equal(withPassesAnswer(answer, null), answer);
  // No "best" on the card (no estimate): never a second one.
  const none = { ...answer, possible: { shown: false, best: null } };
  assert.equal(withPassesAnswer(none, { best: 90, uses: [], goals: [] }), none);
});

/* ------------------------------------------------ each pass's own rules */

const CID = TEAMS_STEPS_CLASS_ID;
const TEACHER = 'teacher@school.org';
const NOW = TEAMS_STEPS_NOW; // Wed Dec 2, 11 am Chicago
const CLASS_STATE = { sections: [{ sectionRef: TEAMS_STEPS_SECTION }] };
const LESSON3 = { title: 'Lesson 3', assignedClassIds: [CID], dueAt: '2026-11-29T23:59:00-06:00' };
const assess = ({ assignment }) => ({
  assignedToClass: (assignment.assignedClassIds || []).includes(CID),
  isAssessment: latePassIsAssessment(assignment),
  isTestCycleAssignment: assignment.secure === true,
  indicesByRole: { warmup: [0], classwork: [1], practice: [2], dol: [3] },
  questions: [{ activityRole: 'warmup' }, { activityRole: 'classwork' }, { activityRole: 'practice' }, { activityRole: 'dol' }],
  manuallyClosedRoles: [],
});
const grant = (id, code, extra = {}) => ({
  [`rewardGrants/${id}`]: {
    rewardCode: code, category: 'pass', studentId: 's1', classId: CID, status: 'available',
    source: { type: code === 'latePass' ? 'program' : 'teacher', id: 'late-pass-2026-27-mp3' }, expiresAt: code === 'latePass' ? MP3_END : null,
    awardedAt: '2026-11-30T15:00:00.000Z', history: [], ...extra,
  },
});
const ACCOUNT = `classPointAccounts/${accountId('s1', CID)}`;
const world = (extra = {}) => ({
  'grades/s1': { classId: CID, assignedTeacherEmail: TEACHER, gradesByAssignment: {} },
  // The marking periods, saved both ways as every teacher's save is: the district's own copy is the one read.
  'settings/gradingPeriods': {},
  [`districts/${CURRENT_DISTRICT_ID}/settings/gradingPeriods`]: {},
  [`classes/${CID}`]: { teacherOfRecord: TEACHER, status: 'active' },
  [`assignments/${lesson3}`]: LESSON3,
  ...grant('lp1', 'latePass'),
  ...grant('lp2', 'latePass'),
  [ACCOUNT]: { balance: 40 },
  ...extra,
});
const redemption = (extra = {}) => ({
  [`classPointRewardRedemptions/${practicePassRedemptionId({ studentId: 's1', classId: CID, assignmentId: lesson3 })}`]: {
    status: 'redeemed', studentId: 's1', classId: CID, assignmentId: lesson3, rewardCode: 'practicePass', redeemedAt: '2026-12-01T15:00:00.000Z', ...extra,
  },
});

// The student's card: the real planner, the real loader, the real decision.
const card = async (db, { now = NOW, reviews = [], classState = CLASS_STATE } = {}) => {
  const built = cardWithPlan();
  return addLatePassSteps({
    db, studentId: 's1', classId: CID, gradeData: db.store.get('grades/s1'), classState, answer: built.classes[0],
    ranking: built.latePass, passes: built.passes, now, cache: {}, assess, readOpenReviews: async () => reviews,
  });
};
// The teacher's Outlook for the same student: the class's reads, the same decision.
const outlook = async (db, { now = NOW, reviews = [], classState = CLASS_STATE } = {}) => {
  const built = cardWithPlan();
  const decided = await decideClassPasses({
    db, classId: CID, classState, students: [{ studentId: 's1', passPlan: built.passes }], now, cache: {}, assess, readOpenReviews: async () => reviews,
  });
  return withPassesAnswer(built.classes[0], decided.get('s1') || null);
};
const second = (answer) => answer.possible.withPasses || null;
// Every case below is asked of both, and both must say the same.
const both = async (makeWorld, options = {}) => {
  const fromCard = second(await card(memoryDb(makeWorld()), options));
  const fromOutlook = second(await outlook(memoryDb(makeWorld()), options));
  assert.deepEqual(fromOutlook, fromCard, 'the Outlook and the student\'s card agree');
  return fromCard;
};

test('with 2 Late Passes and a closed lesson: "With your passes: 85", the Late Pass on Lesson 3; the card and the Outlook agree', async () => {
  const shown = await both(() => world());
  assert.equal(shown.best, 85);
  assert.deepEqual(shown.uses, [{ assignmentId: lesson3, label: 'Lesson 3', latePass: true, practicePass: false }]);
  assert.equal(shown.latePasses, 1);
  assert.equal(shown.buy, 0);
});

test('eligibility is the use\'s own: a quiz, a make-up, solutions opened, an integrity review, a teacher\'s grade, an earlier marking period, still open: no Late Pass counted', async () => {
  const refused = {
    quiz: () => world({ [`assignments/${lesson3}`]: { ...LESSON3, sections: [{ role: 'quiz' }] } }),
    turnedOff: () => world({ [`assignments/${lesson3}`]: { ...LESSON3, rewardPolicy: { latePassEligible: false } } }),
    solutions: () => world({ [`grades/s1/reviewMyWorkOpens/${lesson3}`]: { at: '2026-12-01T00:00:00Z' } }),
    teacherGrade: () => world({ 'grades/s1': { classId: CID, assignedTeacherEmail: TEACHER, gradesByAssignment: {}, teacherGradeOverridesByAssignment: { [lesson3]: { __assignment: { active: true, score: 55 } } } } }),
    earlierPeriod: () => world({ [`assignments/${lesson3}`]: { ...LESSON3, dueAt: '2026-10-20T23:59:00-05:00' } }),
    stillOpen: () => world({ [`assignments/${lesson3}`]: { ...LESSON3, dueAt: '2026-12-09T23:59:00-06:00' } }),
    classOff: () => world({ [`latePassClassPolicies/${CID}`]: { enabled: false } }),
    noRoster: () => world({ [`classes/${CID}`]: { status: 'active' } }),
    // The roster check the uses make (review of #732): another teacher on the student's record, an archived class.
    otherTeacher: () => world({ 'grades/s1': { classId: CID, assignedTeacherEmail: 'someone.else@school.org', gradesByAssignment: {} } }),
    archived: () => world({ [`classes/${CID}`]: { teacherOfRecord: TEACHER, status: 'archived', archived: true } }),
  };
  for (const [name, makeWorld] of Object.entries(refused)) {
    assert.equal(await both(makeWorld), null, name);
  }
  assert.equal(await both(() => world(), { reviews: [{ studentId: 's1', assignmentId: lesson3 }] }), null, 'under review');
});

test('expiry and the limits: after the passes end, or with a week\'s uses spent before they end, no Late Pass is counted', async () => {
  assert.equal(await both(() => world(), { now: MP3_END_MS + 1 }), null);
  assert.equal(await both(() => world(), { now: MP3_END_MS - HOUR }), null);
  // Mon Dec 14 to Wed Dec 16, four uses: the weekly limit holds until Monday Dec 21, after the passes end.
  const monday = Date.parse('2026-12-14T15:00:00Z');
  const uses = Object.assign({}, ...['b1', 'b2', 'b3', 'b4'].map((assignmentId, index) => ({
    [`latePassUses/${latePassUseId({ studentId: 's1', classId: CID, assignmentId })}`]: {
      studentId: 's1', classId: CID, assignmentId, status: 'redeemed', usedAt: new Date(monday + index * HOUR).toISOString(), windowEndsAt: new Date(monday + index * HOUR + HOUR).toISOString(),
    },
  })));
  const wed = Date.parse('2026-12-16T16:00:00Z');
  assert.equal(await both(() => world(uses), { now: wed }), null);
  // Four uses a week earlier (Mon Dec 7): Monday Dec 14 comes before the passes end, so the pass still counts.
  const earlier = Date.parse('2026-12-07T15:00:00Z');
  const lastWeek = Object.assign({}, ...['b1', 'b2', 'b3', 'b4'].map((assignmentId, index) => ({
    [`latePassUses/${latePassUseId({ studentId: 's1', classId: CID, assignmentId })}`]: {
      studentId: 's1', classId: CID, assignmentId, status: 'redeemed', usedAt: new Date(earlier + index * HOUR).toISOString(), windowEndsAt: new Date(earlier + index * HOUR + HOUR).toISOString(),
    },
  })));
  assert.equal((await both(() => world({ ...lastWeek, ...grant('lp3', 'latePass') }), { now: Date.parse('2026-12-09T16:00:00Z') }))?.best, 85);
});

test('Practice Passes: held, or bought with Class Points (100 each), within the class\'s limit; said plainly when one must be bought', async () => {
  const noLate = { ...grant('lp1', 'latePass', { status: 'redeemed' }), ...grant('lp2', 'latePass', { status: 'redeemed' }) };
  // No Late Pass, no Practice Pass, 40 points: nothing.
  assert.equal(await both(() => world(noLate)), null);
  // 150 points: one Practice Pass to buy: Practice to 100.
  const bought = await both(() => world({ ...noLate, [ACCOUNT]: { balance: 150 } }));
  assert.equal(bought.best, 75);
  assert.deepEqual(bought.uses, [{ assignmentId: lesson3, label: 'Lesson 3', latePass: false, practicePass: true }]);
  assert.equal(bought.buy, 1);
  // One held: none to buy.
  const held = await both(() => world({ ...noLate, ...grant('pp1', 'practicePass') }));
  assert.equal(held.best, 75);
  assert.equal(held.buy, 0);
  // The class's limit (3 a marking period) already used: none.
  const used = Object.assign({}, ...['x1', 'x2', 'x3'].map((assignmentId) => ({
    [`classPointRewardRedemptions/${practicePassRedemptionId({ studentId: 's1', classId: CID, assignmentId })}`]: {
      status: 'redeemed', studentId: 's1', classId: CID, assignmentId, rewardCode: 'practicePass', redeemedAt: '2026-11-25T15:00:00.000Z',
    },
  })));
  assert.equal(await both(() => world({ ...noLate, ...used, [ACCOUNT]: { balance: 500 } })), null);
  // A class where a pass excuses (no 100 in TEAMS), or not linked: none.
  assert.equal(await both(() => world({ ...noLate, [ACCOUNT]: { balance: 150 } }), { classState: { ...CLASS_STATE, practicePassGrade: 'excused' } }), null);
  assert.equal(await both(() => world({ ...noLate, [ACCOUNT]: { balance: 150 } }), { classState: {} }), null);
  // Under the teacher's open integrity review: the 100 waits, so none.
  assert.equal(await both(() => world({ ...noLate, [ACCOUNT]: { balance: 150 } }), { reviews: [{ studentId: 's1', assignmentId: lesson3 }] }), null);
  // Already used on this Practice: none.
  assert.equal(await both(() => world({ ...noLate, ...redemption(), [ACCOUNT]: { balance: 150 } })), null);
});

test('passesCanUse: buyable is balance / 100 (whole), held + buyable within the limit left, Late Passes by the rules', () => {
  const base = { nowMs: NOW, classState: CLASS_STATE };
  assert.equal(passesCanUse({ ...base, account: { balance: 99 } }).buyable, 0);
  assert.equal(passesCanUse({ ...base, account: { balance: 100 } }).buyable, 1);
  assert.equal(passesCanUse({ ...base, account: { balance: 399 } }).buyable, 3);
  assert.equal(passesCanUse({ ...base, account: { balance: 399 } }).practicePasses, 3);
  assert.equal(passesCanUse({ ...base, account: { balance: 1000 } }).practicePasses, 3, 'the class limit, 3 a marking period');
  assert.equal(passesCanUse({ ...base, classState: { ...CLASS_STATE, practicePassLimit: 0 }, account: { balance: 1000 } }).practicePasses, 10, '0 is no limit');
  assert.equal(passesCanUse({ ...base, account: null }).practicePasses, 0);
  assert.equal(passesCanUse({ ...base, account: { balance: -50 } }).buyable, 0);
});

test('each pass once across lessons, and never more lessons checked than PASS_LESSONS_CHECKED', async () => {
  // A synthetic plan: six lessons, 2 Late Passes. Only the biggest 4 are checked.
  const lessons = Array.from({ length: 6 }, (unused, index) => ({ assignmentId: `L${index}`, sections: ['classwork'], potential: 10 - index }));
  const asked = [];
  const passPlan = {
    lessons,
    plan: ({ allowed, latePasses, practicePasses }) => {
      asked.push([...allowed.keys()]);
      const result = planTeamsPassUses({ options: [...allowed.entries()].map(([assignmentId]) => ({ assignmentId, late: 10 - Number(assignmentId.slice(1)), practice: null, both: null })), latePasses, practicePasses });
      return { best: 60 + result.gain, gain: result.gain, uses: result.uses, goals: [] };
    },
  };
  const perLesson = new Map(lessons.map(({ assignmentId }) => [assignmentId, { assignment: { ...LESSON3, id: assignmentId }, override: null, practicePass: null, opened: false }]));
  const grants = [{ grantId: 'lp1', ...world()['rewardGrants/lp1'] }, { grantId: 'lp2', ...world()['rewardGrants/lp2'] }];
  const decided = await decideTeamsPasses({
    passPlan, studentId: 's1', classId: CID, gradeData: world()['grades/s1'], classState: CLASS_STATE,
    classFacts: { classRecord: { teacherOfRecord: TEACHER }, reviews: [] }, grants, perLesson, assess, nowMs: NOW,
  });
  assert.equal(asked[0].length, PASS_LESSONS_CHECKED);
  assert.deepEqual(decided.uses.map((use) => use.assignmentId), ['L0', 'L1']);
  assert.equal(decided.gain, 19);
});

/* --------------------------------------------------------------- reads */

test('reads: a student with no pass to use costs 1 or 2 reads; a lesson with nothing to raise costs none', async () => {
  const noLate = { ...grant('lp1', 'latePass', { status: 'redeemed' }), ...grant('lp2', 'latePass', { status: 'redeemed' }) };
  const db = memoryDb(world(noLate));
  await card(db);
  // The passes (one query) and the balance: nothing usable, nothing to buy.
  assert.equal(db.log.reads, 2);
  // Nothing a pass could raise: no read at all.
  const quiet = memoryDb(world());
  const plain = buildMyTeamsStepsFixture({ latePass: true });
  await addLatePassSteps({ db: quiet, studentId: 's1', classId: CID, gradeData: {}, classState: CLASS_STATE, answer: plain.classes[0], ranking: null, passes: null, now: NOW, cache: {}, assess, readOpenReviews: async () => [] });
  assert.equal(quiet.log.reads, 0);
});

test('reads: the card with passes reads the passes, balance, uses, Practice Pass uses, the class facts and assignment (cached), and 3 documents a lesson', async () => {
  const db = memoryDb(world());
  const cache = {};
  const built = cardWithPlan();
  const run = (now) => addLatePassSteps({
    db, studentId: 's1', classId: CID, gradeData: db.store.get('grades/s1'), classState: CLASS_STATE, answer: built.classes[0],
    ranking: built.latePass, passes: built.passes, now, cache, assess, readOpenReviews: async () => [],
  });
  await run(NOW);
  // passes 1 + balance 1 + uses 1 + Practice Pass uses 0 (none held, 40 points)
  // + policy, marking periods, class 3 + assignment 1 + override, Practice Pass, solutions 3
  assert.equal(db.log.reads, 10);
  await run(NOW + 1000);
  assert.equal(db.log.reads - 10, 6, 'warm: the student\'s own documents only');
  assert.equal(db.log.writes.length, 0, 'nothing is written');
});

/* --------------------------------------------------------------- words */

const screenFor = (answer) => buildTeamsNextSteps(normalizeMyTeamsGrades({ classes: [answer] }).classes[0], { now: new Date(NOW) });

test('the words: "Best with open work: 69", "With your passes: 85", how, and the goal "Reach 70 with 1 Late Pass"', async () => {
  const answer = await card(memoryDb(world()));
  const steps = screenFor(answer);
  assert.equal(steps.best.line, 'Best with open work: 69');
  assert.equal(steps.best.passes.line, 'With your passes: 85');
  assert.equal(steps.best.passes.how, 'Use a Late Pass on Lesson 3 and finish the work.');
  assert.equal(steps.best.passes.buy, null);
  const goal70 = steps.goals.find((goal) => goal.target === 70);
  assert.equal(goal70.line, 'Reach 70 with 1 Late Pass');
  assert.equal(goal70.withPasses, true);
  assert.doesNotMatch(JSON.stringify(steps), /turns? into[^.]*Class Points|Unused Late Pass/i);
});

test('the words: a pass to buy is said plainly; several passes are named together; nothing when it is not higher', () => {
  const base = buildMyTeamsStepsFixture({ latePass: true }).classes[0];
  const withPasses = (uses, buy = 0, best = 81) => screenFor({ ...base, possible: { ...base.possible, withPasses: { best, uses, buy } } }).best;
  const late = (label) => ({ label, latePass: true, practicePass: false });
  const practice = (label) => ({ label, latePass: false, practicePass: true });
  assert.equal(withPasses([late('Lesson 4.3'), late('Lesson 4.5')]).passes.how, 'Use your Late Passes on Lesson 4.3 and Lesson 4.5 and finish the work.');
  const mixed = withPasses([late('Lesson 4.3'), practice('Lesson 4.1')], 1);
  assert.equal(mixed.passes.how, 'Use a Late Pass on Lesson 4.3 and a Practice Pass on Lesson 4.1. Finish the work a Late Pass reopens.');
  assert.equal(mixed.passes.buy, 'You have enough Class Points for 1 Practice Pass.');
  assert.equal(withPasses([practice('Lesson 4.1'), practice('Lesson 4.2')], 2).passes.how, 'Use Practice Passes on Lesson 4.1 and Lesson 4.2.');
  assert.equal(withPasses([practice('Lesson 4.1'), practice('Lesson 4.2')], 2).passes.buy, 'You have enough Class Points for 2 Practice Passes.');
  // Not higher than the first: not drawn, and the first line reads as before.
  const same = withPasses([late('Lesson 4.3')], 0, 69);
  assert.equal(same.passes, null);
  assert.equal(same.line, 'You can still reach 69.');
});

/* ------------------------------------------------------------- Outlook */

test('the Outlook: "With passes" is the student\'s own number, and a student who passes only with passes is shown as such, after those who can with open work', async () => {
  const answer = await card(memoryDb(world()));
  const row = outlookRowOf(answer, { studentId: 's1', name: 'Ada' });
  assert.equal(row.best, 69);
  assert.equal(row.bestWithPasses, 85);
  assert.equal(row.group, OUTLOOK_GROUP.WITH_PASSES);
  assert.deepEqual(row.passesTo70, { latePasses: 1, practicePasses: 0 });
  // Without passes the same student is out of reach.
  const plain = outlookRowOf(cardWithPlan().classes[0], { studentId: 's1', name: 'Ada' });
  assert.equal(plain.group, OUTLOOK_GROUP.OUT_OF_REACH);
  assert.equal(plain.bestWithPasses, null);
  // Sorted: reachable with open work, then with passes, then out of reach.
  const reachable = { ...plain, studentId: 's2', name: 'Bo', group: OUTLOOK_GROUP.REACHABLE, stepsTo70: 4 };
  assert.deepEqual([plain, row, reachable].sort(compareOutlookRows).map((entry) => entry.group), [OUTLOOK_GROUP.REACHABLE, OUTLOOK_GROUP.WITH_PASSES, OUTLOOK_GROUP.OUT_OF_REACH]);
  // On the teacher's screen: the column, and the pill.
  const view = buildTeamsOutlookView({ passing: 70, rows: [row, plain] });
  assert.deepEqual(view.rows.map((entry) => [entry.bestText, entry.bestWithPassesText, entry.stepsToText]), [['69', '85', 'Only with 1 Late Pass'], ['69', '—', 'Out of reach']]);
  assert.equal(view.rows[0].canReach, true);
});
