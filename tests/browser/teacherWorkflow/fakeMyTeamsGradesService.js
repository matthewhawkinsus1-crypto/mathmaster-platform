/*
 * src/services/myTeamsGradesService.js for the teacher harness (vite.config.mjs
 * swaps it in): what getMyTeamsGrades would answer, from the contract's own
 * synthetic fixture (tests/platform/fixtures/myTeamsGrades.mjs). The harness
 * has no Functions, so a page shows "My TEAMS grade" only when asked:
 *
 *   &teamsGrades=1        one class, in every state a student can meet, with
 *                         the reopen window open (plan step 6: the server
 *                         does not send it yet)
 *   &teamsGrades=closed   the same class with no reopen window: what the
 *                         live server answers today
 *   &teamsGrades=empty    a class TEAMS has been read for, nothing graded yet
 *   &teamsGrades=ng       TEAMS shows no average for the student: no
 *                         projected average, no what-if, missing work listed
 *   &teamsGrades=none     nothing to show, with the server's sentence for why
 *   &teamsGrades=error    the call fails
 *   &teamsGrades=steps    a student with next steps, answered by the server's
 *                         own rules (tests/platform/fixtures/myTeamsSteps.mjs):
 *                         one make-up that raises two grades, a Practice that
 *                         opens a Recovery, and every what-if worked out for real
 *   &teamsGrades=stepsLater  the same student a day on: 1. Practice done at
 *                         100 and in TEAMS, TEAMS read again, average 64
 *   &teamsGrades=progress `steps` for the first answer of a page, `stepsLater`
 *                         for every answer after it ("Check again")
 *   &teamsGrades=makeupSet  make-ups with several options (make-up rules
 *                         phase 3, tests/platform/fixtures/myTeamsMakeupSet.mjs):
 *                         "any one" of two on Quiz 3, "all" of three on Quiz 4,
 *                         answered by the server's own rules
 *   &teamsGrades=passes   `latePass` with "With your passes"; `passesBuy`: a
 *                         Practice Pass to buy with Class Points instead
 *   &teamsGrades=latePass `steps` with a lesson that closed three days ago
 *                         (Classwork missing, Practice 40): the server's
 *                         ranking puts "Use a Late Pass" on it while the
 *                         student holds a pass and has used none
 *                         (latePassStepJourneys.mjs). The harness stands in
 *                         for the server's decision; once a pass is used the
 *                         step is gone, as the server would answer.
 *   &teamsGrades=refuse   as `closed`, and every "lock it in" request is refused
 *   &teamsGrades=extra    a class with extra credit, answered by the server's
 *                         own rules (tests/platform/fixtures/myTeamsExtraCredit.mjs):
 *                         "Extra credit" grades, never missing, and the
 *                         projected average (decision 15 lifted, 2026-12-06)
 *   (absent)              no answer at all: the screens draw nothing
 *
 * A what-if answers a fixed average per request, as a server would answer its
 * own: 74 when two or more scores are typed, 70 for one.
 * Nothing here adds grades up. Every call is recorded in
 * window.__mmTeamsGradesCalls for the journeys.
 */
import {
  TEAMS_FIXTURE_REFUSAL,
  buildEmptyTeamsClassFixture,
  buildMyTeamsGradesFixture,
  buildMyTeamsWhatIfFixture,
  buildNoAverageTeamsFixture,
  buildNothingToShowFixture,
  buildRequestedTeamsItem,
} from '../../platform/fixtures/myTeamsGrades.mjs';

import { buildMyTeamsMakeupSetFixture, buildMyTeamsMakeupSetWhatIfFixture } from '../../platform/fixtures/myTeamsMakeupSet.mjs';
import { buildMyTeamsExtraCreditFixture } from '../../platform/fixtures/myTeamsExtraCredit.mjs';
import { buildMyTeamsLatePassRanking, buildMyTeamsStepsFixture, buildMyTeamsStepsWhatIfFixture } from '../../platform/fixtures/myTeamsSteps.mjs';
import { withLatePassSteps } from '../../../functions/shared/myTeamsLatePass.mjs';
import { withPassesAnswer } from '../../../functions/shared/myTeamsGrades.mjs';
import { latePassTimeWords } from '../../../functions/shared/latePass.mjs';
// The long game (plan 2026-12-05): `&longGame=winnable|close|passing|unread`
// adds the server's own `longGame` to the answer (fixtures/longGame.mjs).
import { withLongGame } from '../../platform/fixtures/longGame.mjs';

import { harnessStore } from './fakeFirestore.js';
import { TEAMS_LATE_PASS_ENDS, TEAMS_SLOPE_LESSON_ID, TEAMS_SLOPE_LESSON_TITLE, TEAMS_UNIT3_LESSON_ID } from './teamsGradesFixture.js';

const mode = () => (typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('teamsGrades'));
// The signed-in student's own class, and lessons of the harness's synthetic
// school for the items to open: the two the reopen window has open again
// (teamsGradesFixture.js), and today's, yesterday's and last week's (fixture.js).
const school = () => {
  const studentId = typeof window !== 'undefined' ? window.__mmHarnessAuth?.currentStudentId?.() || null : null;
  const classId = harnessStore.get(`grades/${studentId}`)?.classId || 'c-alg2-p3';
  return {
    now: Date.now(),
    classId,
    className: harnessStore.get(`classes/${classId}`)?.name || 'Algebra II — Period 3',
    work: { slopeLesson: TEAMS_SLOPE_LESSON_ID, unit3Test: TEAMS_UNIT3_LESSON_ID, equationsLesson: 'a-lastweek', zerosLesson: 'a-today', unit4Test: 'a-today', notebookMakeup: 'a-yesterday' },
  };
};
// The steps fixture's lessons, as lessons of the harness's school to open.
const stepsSchool = () => {
  const { now, classId, className } = school();
  return { now, classId, className, work: { lesson1: 'a-lastweek', lesson2: 'a-today', makeup: 'a-yesterday' } };
};
// The make-up set fixture's work, as lessons of the harness's school to open.
const setSchool = () => {
  const { now, classId, className } = school();
  return { now, classId, className, work: { quiz3: TEAMS_UNIT3_LESSON_ID, quiz4: TEAMS_SLOPE_LESSON_ID, practiceA: 'a-today', practiceB: 'a-lastweek', practiceC: 'a-yesterday' } };
};
// TEAMS is read about once a day, so a read has one time however often the
// page asks: yesterday afternoon, and (a day on) this morning.
const STEPS_MODES = new Set(['steps', 'stepsLater', 'progress']);
const HOUR = 60 * 60 * 1000;
let stepsAnswers = 0;
const stepsRead = ({ counts = false } = {}) => {
  const asked = mode();
  if (counts) stepsAnswers += 1;
  const later = asked === 'stepsLater' || (asked === 'progress' && stepsAnswers > 1);
  const school = stepsSchool();
  const midnight = Math.floor(school.now / (24 * HOUR)) * 24 * HOUR;
  return { ...school, later, readAt: later ? Math.min(school.now - HOUR, midnight + 16 * HOUR) : midnight - 3 * HOUR };
};
const record = (call) => {
  if (typeof window === 'undefined') return;
  (window.__mmTeamsGradesCalls ||= []).push(call);
};
// The reopen window is open only where a page asks for it.
const reopenWindow = () => mode() === '1';
const answer = (value) => new Promise((resolve) => { setTimeout(() => resolve(value), 40); });

// The card with its Late Pass step, as getMyTeamsGrades answers it
// (functions/lib/latePassSteps.js): the ranking is the server's own; whether a
// pass can be used stands in for the server's check (fakeFunctions.js).
const latePassCard = () => {
  const read = stepsRead({ counts: true });
  const { classes, latePass } = buildMyTeamsLatePassRanking({ ...read, work: { ...read.work, lesson3: TEAMS_SLOPE_LESSON_ID } });
  const student = typeof window !== 'undefined' ? window.__mmHarnessAuth?.currentStudentId?.() : null;
  const held = harnessStore.paths('rewardGrants/').map((path) => harnessStore.get(path))
    .filter((grant) => grant?.studentId === student && grant.rewardCode === 'latePass' && grant.status === 'available').length;
  const used = harnessStore.paths('latePassUses/').some((path) => harnessStore.get(path)?.studentId === student);
  if (!held || used || !latePass.lessons.length) return { classes };
  const ends = TEAMS_LATE_PASS_ENDS(read.now);
  const step = {
    ...latePass.lessons[0], label: TEAMS_SLOPE_LESSON_TITLE,
    closes: new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ends)),
    passesHeld: held, windowEndsWords: latePassTimeWords(Date.now() + 24 * HOUR), windowCutShort: false, recoveryMayOpen: true,
  };
  return { classes: [withLatePassSteps(classes[0], [step])] };
};

// "With your passes" (owner 2026-12-05), as getMyTeamsGrades answers it: the
// plan and every number are the server's own (finish({ passes }),
// withPassesAnswer); which passes the rules allow stands in for the server's
// reads (functions/lib/latePassSteps.js, unit-tested in
// tests/platform/teamsBestWithPasses.test.mjs).
//   passes     2 Late Passes: the Late Pass step, and "With your passes"
//   passesBuy  no Late Pass, 150 Class Points: one Practice Pass to buy
const passesCard = (buy) => {
  const read = stepsRead({ counts: true });
  const built = buildMyTeamsLatePassRanking({ ...read, work: { ...read.work, lesson3: TEAMS_SLOPE_LESSON_ID } });
  const allowed = new Map([[TEAMS_SLOPE_LESSON_ID, { label: TEAMS_SLOPE_LESSON_TITLE, late: buy ? null : ['classwork', 'practice'], practice: true }]]);
  const decided = { ...built.passes.plan({ allowed, latePasses: buy ? 0 : 2, practicePasses: 1 }), practiceToBuy: buy ? 1 : 0 };
  const card = buy ? { classes: built.classes } : latePassCard();
  return { classes: [withPassesAnswer(card.classes[0], decided)] };
};

export const MY_TEAMS_GRADES_WIRED = true;

export const loadMyTeamsGrades = () => {
  record({ kind: 'grades' });
  const asked = mode();
  if (asked === 'error') return Promise.reject(new Error('unavailable'));
  if (asked === 'empty') return answer(buildEmptyTeamsClassFixture(school()));
  if (asked === 'ng') return answer(buildNoAverageTeamsFixture(school()));
  if (asked === 'none') return answer(buildNothingToShowFixture());
  if (STEPS_MODES.has(asked)) return answer(buildMyTeamsStepsFixture(stepsRead({ counts: true })));
  if (asked === 'makeupSet') return answer(buildMyTeamsMakeupSetFixture(setSchool()));
  if (asked === 'extra') {
    const { now, classId, className } = school();
    return answer(buildMyTeamsExtraCreditFixture({ now, classId, className, work: { challenge: 'a-lastweek', slope: 'a-yesterday', graphing: 'a-today', unit3: 'a-today' } }));
  }
  // The long game rides on every answer, as on the server (`&longGame=...`).
  const longGame = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('longGame');
  const withYear = (payload) => (payload && longGame ? withLongGame(payload, longGame) : payload);
  if (asked === 'latePass') return answer(withYear(latePassCard()));
  if (asked === 'passes' || asked === 'passesBuy') return answer(withYear(passesCard(asked === 'passesBuy')));
  return answer(withYear(asked ? withRequests(buildMyTeamsGradesFixture({ ...school(), reopenWindow: reopenWindow() })) : null));
};

/*
 * "Lock it in". As the server would: the item comes back requested, and is
 * still requested when the grades are read again; `&teamsGrades=refuse`
 * answers every request with the server's refusal (failed-precondition and a
 * sentence a student can read). An item with nothing to send, or one already
 * asked for, is answered as it stands: pressing again does nothing.
 */
const requested = new Map();
const withRequests = (payload) => {
  if (!payload) return payload;
  payload.classes.forEach((entry) => {
    entry.items = entry.items.map((item) => requested.get(`${entry.classId}|${item.key}`) || item);
  });
  return payload;
};

export const requestMyTeamsSend = ({ classId, key }) => {
  record({ kind: 'send', classId, key });
  const asked = mode();
  if (!asked) return answer(null);
  if (asked === 'refuse') {
    return new Promise((resolve, reject) => {
      setTimeout(() => reject(Object.assign(new Error(TEAMS_FIXTURE_REFUSAL), { code: 'functions/failed-precondition' })), 40);
    });
  }
  const now = school();
  const item = withRequests(buildMyTeamsGradesFixture({ ...now, reopenWindow: reopenWindow() })).classes.find((entry) => entry.classId === classId)?.items.find((entry) => entry.key === key);
  if (!item) return Promise.reject(Object.assign(new Error('That grade was not found.'), { code: 'functions/not-found' }));
  if (!item.sendRequest?.canRequest || item.sendRequest.status === 'requested') return answer({ item });
  const next = buildRequestedTeamsItem(item, { now: now.now });
  requested.set(`${classId}|${key}`, next);
  return answer({ item: next });
};

export const loadMyTeamsWhatIf = ({ classId, scores, moves, sandbox }) => {
  record({ kind: 'whatIf', classId, scores, ...(moves ? { moves } : null), ...(sandbox ? { sandbox } : null) });
  if (!mode()) return answer(null);
  if (STEPS_MODES.has(mode())) return answer(buildMyTeamsStepsWhatIfFixture({ ...stepsRead(), whatIf: { scores, moves, sandbox } }));
  if (mode() === 'makeupSet') return answer(buildMyTeamsMakeupSetWhatIfFixture({ ...setSchool(), whatIf: { scores, moves, sandbox } }));
  return answer(buildMyTeamsWhatIfFixture({ ...school(), reopenWindow: reopenWindow(), average: Object.keys(scores || {}).length > 1 ? 74 : 70 }));
};
