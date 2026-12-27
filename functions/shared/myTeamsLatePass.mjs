// "USE A LATE PASS ON LESSON 4.3: UP TO +3" (Late Pass plan, phase 5;
// docs/plans/2026-12-04-late-pass.md, section 2, Q7).
//
// A student's next steps (myTeamsMoves.mjs) list free work: open lessons,
// Recovery, retests, the teacher's make-ups. A Late Pass is not free: each
// student has 4 for marking period 3, and a used one is gone. So a Late Pass
// step is shown only where a pass is worth spending, by these rules, in order:
//
//   1. It must add at least LATE_PASS_STEP_MIN_GAIN (1 point) to the average.
//   2. FREE PATHS COME FIRST. Where a free step raises the same TEAMS grade (a
//      make-up capped at 70, a Recovery), the pass must add at least
//      LATE_PASS_STEP_MARGIN (1 point) more than the best of them, or it is
//      not shown: the free step gives as much.
//   3. ONE OF THE BIGGEST GAINS. Fewer than LATE_PASS_STEP_RANK (3, the steps
//      the card shows before "Show more", teamsNextStepsModel.js
//      TEAMS_STEPS_SHOWN) free steps may gain as much as it does. A free step
//      wins every tie.
//   4. At most min(passes the student can use, LATE_PASS_STEPS_MAX = 2) Late
//      Pass steps, biggest first, then the one that reopens Practice (it can
//      open the Warm-Up and exit ticket's Recovery too).
//
// THE GAIN IS THE SAME PROJECTION AS EVERY OTHER STEP (myTeamsGrades.mjs
// `averageWith`): the lesson's Classwork and Practice grades at full marks,
// every other grade where it stands. Only the sections the pass would really
// reopen count: the server's decision (latePassStore.mjs decideLatePassUse)
// says which, and the gain is worked out again with only those. The Warm-Up
// and exit ticket never reopen, so they stay at their scores.
//
// WHETHER A PASS CAN BE USED AT ALL is never decided here. This file only
// ranks. functions/lib/latePassSteps.js reads the facts and asks
// decideLatePassUse, the function checkLatePassUse and useLatePass run, for
// the few lessons these rules keep.
//
// "The best you can still reach" and the goals leave Late Passes out (plan
// Q7): using one is a choice, not a certainty.
//
// Pure: no Firestore, no clock.

import { TEAMS_MOVE_EFFORT, teamsMoveKey } from './myTeamsMoves.mjs';

const text = (value) => String(value ?? '').trim();
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

export const LATE_PASS_STEP_KIND = 'latePass';
/** Points of average a Late Pass step must add to be shown. */
export const LATE_PASS_STEP_MIN_GAIN = 1;
/** Points of average a Late Pass must add beyond the best free step on the same grade. */
export const LATE_PASS_STEP_MARGIN = 1;
/** A Late Pass step must be one of this many biggest steps (the card shows 3 before "Show more"). */
export const LATE_PASS_STEP_RANK = 3;
/** At most this many Late Pass steps, and never more than the passes the student can use. */
export const LATE_PASS_STEPS_MAX = 2;
/** Lessons checked against the server's rules per card: the ranking's best few. */
export const LATE_PASS_LESSONS_CHECKED = 3;
/** The sections a Late Pass reopens (latePass.mjs LATE_PASS_REOPENS, restated so this file stays light). */
export const LATE_PASS_STEP_SECTIONS = Object.freeze(['classwork', 'practice']);

// Gains closer than this are a tie (myTeamsMoves.mjs uses the same).
const TIE = 0.05;
const gainRank = (value) => Math.round(value / TIE);

export const latePassStepKey = (assignmentId) => teamsMoveKey(LATE_PASS_STEP_KIND, { assignmentId });

export const LATE_PASS_STEP_DROPPED = Object.freeze({
  SMALL: 'small-gain',
  FREE_GIVES_AS_MUCH: 'free-step-gives-as-much',
  NOT_AMONG_BIGGEST: 'not-among-biggest',
});

/**
 * Rank the lessons a Late Pass could reopen.
 *
 *   candidates   one per TEAMS grade a pass could raise:
 *                { itemKey, name, floor, ceiling, max, assignmentId, section }
 *   floors       Map<itemKey, score>: every grade where it stands (planTeamsMoves)
 *   averageWith  myTeamsGrades.mjs's own sum
 *   ifNothing    the average with nothing more done
 *   moves        the free steps (planTeamsMoves's moves: { key, raises, gain, unlockGain })
 *
 * Answers `{ prospects, dropped }`: prospects best first,
 * `{ key, assignmentId, raises, gain, reopens, freeOnSameGrade }`, and every
 * lesson left out with why.
 */
export const rankLatePassProspects = ({ candidates = [], floors = new Map(), averageWith = () => null, ifNothing = null, moves = [] } = {}) => {
  if (!isNumber(ifNothing)) return { prospects: [], dropped: [] };
  const usable = (candidates || []).filter((entry) => text(entry?.itemKey) && text(entry?.assignmentId)
    && LATE_PASS_STEP_SECTIONS.includes(text(entry.section))
    && isNumber(entry.floor) && isNumber(entry.ceiling) && entry.ceiling > entry.floor);
  const byLesson = new Map();
  usable.forEach((entry) => {
    const list = byLesson.get(entry.assignmentId) || byLesson.set(entry.assignmentId, []).get(entry.assignmentId);
    list.push(entry);
  });
  const free = (moves || []).filter((move) => text(move?.key) && Array.isArray(move.raises));
  const prospects = [];
  const dropped = [];
  byLesson.forEach((list, assignmentId) => {
    const reached = averageWith(new Map([...floors, ...list.map((entry) => [entry.itemKey, entry.ceiling])]));
    const gain = isNumber(reached) ? Math.max(0, reached - ifNothing) : 0;
    const keys = new Set(list.map((entry) => entry.itemKey));
    // The best free step on any grade this pass would raise.
    const sameGrade = free.filter((move) => move.raises.some((raise) => keys.has(text(raise?.key))));
    const freeOnSameGrade = sameGrade.reduce((best, move) => Math.max(best, Number(move.gain) || 0), 0);
    const entry = {
      key: latePassStepKey(assignmentId),
      assignmentId,
      raises: list.map((item) => ({ key: item.itemKey, name: text(item.name) || 'Assignment', from: item.floor, to: item.ceiling, max: item.max })),
      gain,
      reopens: [...new Set(list.map((item) => text(item.section)))].sort(),
      freeOnSameGrade,
    };
    if (gain < LATE_PASS_STEP_MIN_GAIN) return dropped.push({ assignmentId, why: LATE_PASS_STEP_DROPPED.SMALL, gain });
    if (sameGrade.length && gain - freeOnSameGrade < LATE_PASS_STEP_MARGIN) {
      return dropped.push({ assignmentId, why: LATE_PASS_STEP_DROPPED.FREE_GIVES_AS_MUCH, gain });
    }
    // Free steps that gain at least as much (a tie goes to the free step).
    const asBig = free.filter((move) => gainRank((Number(move.gain) || 0) + (Number(move.unlockGain) || 0)) >= gainRank(gain)).length;
    if (asBig >= LATE_PASS_STEP_RANK) return dropped.push({ assignmentId, why: LATE_PASS_STEP_DROPPED.NOT_AMONG_BIGGEST, gain });
    return prospects.push(entry);
  });
  prospects.sort((left, right) => gainRank(right.gain) - gainRank(left.gain)
    || Number(right.reopens.includes('practice')) - Number(left.reopens.includes('practice'))
    || left.key.localeCompare(right.key));
  return { prospects, dropped };
};

// A step placed in a path after every free step that should come first.
const placed = (keys, passes, comesBefore, movesByKey) => {
  const out = [...keys];
  const earlier = new Set();
  passes.forEach((pass) => {
    let at = 0;
    out.forEach((key, index) => {
      const move = movesByKey.get(key);
      // A better Late Pass step, placed already, stays ahead of this one.
      if (earlier.has(key) || (move && comesBefore(move, pass))) at = index + 1;
    });
    earlier.add(pass.key);
    out.splice(at, 0, pass.key);
  });
  return out;
};

/**
 * The class's answer with its Late Pass steps added. `steps`: the prospects
 * the server allowed, best first, each with `{ label, closes, passesHeld,
 * windowEndsWords, windowCutShort, recoveryMayOpen }`. Each step is a piece of
 * work like any other (`kind: 'latePass'`), opened by the Late Pass confirm
 * dialog, never by a button that spends. Goals and "the best you can still
 * reach" are left as they were.
 */
export const withLatePassSteps = (answer, steps = []) => {
  if (!answer || !steps.length) return answer;
  const moves = steps.map((step) => ({
    key: step.key,
    kind: LATE_PASS_STEP_KIND,
    label: text(step.label) || 'Assignment',
    open: { assignmentId: step.assignmentId, section: null, kind: LATE_PASS_STEP_KIND },
    raises: step.raises,
    cap: null,
    gain: step.gain,
    // When the student's passes end: the last day this step can be taken.
    closes: text(step.closes) || null,
    effort: TEAMS_MOVE_EFFORT.LONG,
    unlocks: [],
    unlockGain: 0,
    latePass: {
      passesHeld: Math.max(0, Math.floor(Number(step.passesHeld) || 0)),
      reopens: step.reopens,
      windowEndsWords: text(step.windowEndsWords) || null,
      windowCutShort: step.windowCutShort === true,
      recoveryMayOpen: step.recoveryMayOpen === true,
      ...(step.windowHours ? { windowHours: step.windowHours } : {}),
    },
  }));
  const movesByKey = new Map((answer.moves || []).map((move) => [move.key, move]));
  const worth = (move) => gainRank((Number(move.gain) || 0) + (Number(move.unlockGain) || 0));
  // A free step comes first when it gains at least as much (Biggest boost),
  // is quicker or as long and gains as much (Quickest), or closes on or
  // before the day the passes end (Closing soon).
  const rules = {
    impact: (move, pass) => worth(move) >= worth(pass),
    fast: (move, pass) => move.effort < pass.effort || (move.effort === pass.effort && worth(move) >= worth(pass)),
    soon: (move, pass) => !pass.closes || (Boolean(move.closes) && move.closes <= pass.closes),
  };
  const paths = Object.fromEntries(Object.entries(answer.paths || {}).map(([path, keys]) => [
    path, placed(keys || [], moves, rules[path] || rules.impact, movesByKey),
  ]));
  return { ...answer, moves: [...(answer.moves || []), ...moves], paths };
};
