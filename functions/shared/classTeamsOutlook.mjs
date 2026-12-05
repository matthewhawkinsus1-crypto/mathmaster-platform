// THE CLASS'S TEAMS OUTLOOK, FOR THE TEACHER (owner 2026-12-04, plan phase 6).
//
// "Who is 1 to 3 steps from passing?" One small row per student on the
// class's TEAMS lists: the TEAMS average, the projected average, the best the
// student can still reach, the best with their passes (owner 2026-12-05), how
// many steps reach 70, what is missing, and the first step.
//
// EVERY NUMBER IS THE STUDENT'S OWN CARD'S. Each row is read off the answer
// planMyTeamsGrades gives that student (myTeamsGrades.mjs, with the steps of
// myTeamsMoves.mjs). Nothing is added up here, so the teacher's list and the
// student's "My TEAMS grade" cannot disagree. Where the student's card
// withholds the projected average, the row withholds it too.
//
// WHOSE ROW IT IS. A TEAMS row is shown only for a student on this class's
// MathMaster roster whose district ID no other student carries, in the class
// or anywhere on the teacher's roster (teamsRosterIndex: the rule that decides
// whether a grade may be sent to TEAMS for that student). A row that might be
// someone else's is counted, never shown.
//
// Pure: no Firestore, no clock of its own.

import { MY_TEAMS_STATUS, planMyTeamsGrades, withPassesAnswer } from './myTeamsGrades.mjs';
import { DEFAULT_PASSING_SCORE } from './testCyclePolicy.mjs';
import { teamsRosterIndex } from './teamsSyncServer.mjs';
import { studentNameForStorage } from './studentIdentity.mjs';
import { canonicalDistrictStudentId, effectiveDistrictStudentId, isMergedStudentRecord } from './studentDistrictId.mjs';

const text = (value) => String(value ?? '').trim();
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

/** Passing (the goal the list is about). */
export const OUTLOOK_PASSING = DEFAULT_PASSING_SCORE;
/** "Close": this many steps or fewer reach passing. */
export const OUTLOOK_NEAR_STEPS = 3;

/** Where a student stands, in the order the list shows them. */
export const OUTLOOK_GROUP = Object.freeze({
  // Below passing, and 1 to 3 steps reach it.
  NEAR: 'near',
  // Below passing, and it can be reached: with more steps, or with the
  // teacher's own coming assignments as well.
  REACHABLE: 'reachable',
  // Below passing, the open work cannot reach it, and the student's passes
  // can ("With your passes", owner 2026-12-05).
  WITH_PASSES: 'withPasses',
  // Below passing, and the open work cannot reach it.
  OUT_OF_REACH: 'outOfReach',
  // No estimate to go by (TEAMS shows no average, or its numbers do not add
  // up the way MathMaster expects).
  NO_ESTIMATE: 'noEstimate',
  // At or above passing.
  PASSING: 'passing',
});
const GROUP_ORDER = [OUTLOOK_GROUP.NEAR, OUTLOOK_GROUP.REACHABLE, OUTLOOK_GROUP.WITH_PASSES, OUTLOOK_GROUP.OUT_OF_REACH, OUTLOOK_GROUP.NO_ESTIMATE, OUTLOOK_GROUP.PASSING];

/** Why the class has no list. Sentences a teacher can read. */
export const OUTLOOK_NOTHING = Object.freeze({
  NOT_LINKED: 'This class is not linked to a TEAMS section yet.',
  NOT_READ: 'TEAMS has not been read for this class yet. Press Preview in the MathMaster TEAMS extension; it changes nothing in TEAMS.',
});

/**
 * One student's row, read off the answer their own card gets
 * (`planMyTeamsGrades(...).finish(...).classes[0]`).
 */
export const outlookRowOf = (answer, { studentId = '', name = null } = {}) => {
  const estimated = answer?.projected?.shown === true && isNumber(answer.projected.value);
  const moves = Array.isArray(answer?.moves) ? answer.moves : [];
  const goal = estimated ? (answer.goals || []).find((entry) => entry?.target === OUTLOOK_PASSING) || null : null;
  // The server's own first step ("Biggest boost").
  const first = moves.find((move) => move.key === answer?.paths?.impact?.[0]) || null;
  // How many of the teacher's own coming assignments the goal also needs.
  const comingWork = goal?.reachable ? Math.max(0, Number(goal.withOther) || 0) : 0;
  const stepsTo70 = goal?.reachable ? goal.steps.length : null;
  let group = OUTLOOK_GROUP.PASSING;
  if (!estimated) group = OUTLOOK_GROUP.NO_ESTIMATE;
  else if (goal && !goal.reachable) group = goal.withPasses ? OUTLOOK_GROUP.WITH_PASSES : OUTLOOK_GROUP.OUT_OF_REACH;
  else if (goal) group = !comingWork && stepsTo70 >= 1 && stepsTo70 <= OUTLOOK_NEAR_STEPS ? OUTLOOK_GROUP.NEAR : OUTLOOK_GROUP.REACHABLE;
  return {
    studentId: text(studentId),
    name: text(name) || null,
    average: isNumber(answer?.average) ? answer.average : null,
    // Null exactly when the student's card shows no projected average.
    projected: estimated ? answer.projected.value : null,
    best: estimated && answer.possible?.shown === true && isNumber(answer.possible.best) ? answer.possible.best : null,
    // "With your passes": the student's own second number, or null exactly
    // when their card shows none (not higher than "best").
    bestWithPasses: estimated && answer.possible?.shown === true && isNumber(answer.possible?.withPasses?.best) ? answer.possible.withPasses.best : null,
    // Passing only with passes: how many of each it takes.
    passesTo70: group === OUTLOOK_GROUP.WITH_PASSES
      ? { latePasses: Number(goal.withPasses.latePasses) || 0, practicePasses: Number(goal.withPasses.practicePasses) || 0 }
      : null,
    group,
    // The fewest steps that reach 70, or null: already there, out of reach, or no estimate.
    stepsTo70,
    outOfReach: group === OUTLOOK_GROUP.OUT_OF_REACH,
    comingWork,
    missing: (answer?.items || []).filter((item) => item.status === MY_TEAMS_STATUS.MISSING).length,
    steps: moves.length,
    // (A gain is the average's points, to one decimal: "up to 6.4".)
    topStep: first ? { label: text(first.label), gain: Math.round((Number(first.gain) || 0) * 10) / 10 } : null,
  };
};

const nullsLast = (left, right) => (left === null ? (right === null ? 0 : 1) : (right === null ? -1 : left - right));

/** The list's order: closest to passing first, then by how few steps, then the lower grade. */
export const compareOutlookRows = (left, right) => GROUP_ORDER.indexOf(left.group) - GROUP_ORDER.indexOf(right.group)
  || nullsLast(left.stepsTo70, right.stepsTo70)
  || nullsLast(left.projected ?? left.average, right.projected ?? right.average)
  || text(left.name).localeCompare(text(right.name))
  || left.studentId.localeCompare(right.studentId);

/**
 * The first half: every student's own plan drafted. Answers `{ nothing }` (a
 * sentence) or `{ capAssignmentIds, finish }`; `finish(caps)` answers the
 * outlook. `caps` is what a student's own load hands its plan
 * (functions/lib/myTeamsGrades.js capsOfAssignment), read once per assignment.
 *
 * `roster`: the class's grades/{id} records, `{ id, sisStudentId, mergedInto,
 * createdAt, …name fields }`. `sharedWith`: every student of the class's
 * teacher, `{ id, sisStudentId, mergedInto }`, for the shared-ID rule.
 * `copies`: [{ sectionRef, copy }] for the class's linked sections.
 */
export const planClassTeamsOutlook = ({
  classId = '', className = '', classState = {}, copies = [], targets = [], roster = [], sharedWith = [], now = Date.now(), timeZone = 'America/Chicago',
} = {}) => {
  const linked = new Set((classState?.sections || []).map((entry) => text(entry?.sectionRef)));
  if (!linked.size) return { nothing: OUTLOOK_NOTHING.NOT_LINKED };
  const read = (copies || []).filter((entry) => entry?.copy && linked.has(text(entry.sectionRef)));
  if (!read.length) return { nothing: OUTLOOK_NOTHING.NOT_READ };

  const members = (roster || []).filter((record) => record && typeof record === 'object' && text(record.id));
  // studentId -> district ID, for the students whose number is theirs alone.
  const index = teamsRosterIndex(members, { sharedWith });
  const onTeams = new Set(read.flatMap(({ copy }) => (copy.students || []).map((row) => text(row?.sis)).filter(Boolean)));

  const plans = [];
  // The numbers of the class's students that another student also carries.
  const sharedNumbers = new Set();
  members.forEach((record) => {
    const studentId = text(record.id);
    const sis = index.get(studentId);
    if (!sis) {
      const own = isMergedStudentRecord(record) ? '' : canonicalDistrictStudentId(effectiveDistrictStudentId(record));
      if (own) sharedNumbers.add(own);
      return;
    }
    const plan = planMyTeamsGrades({
      student: { studentId, sisStudentId: sis, createdAt: record.createdAt }, classId, className, classState, copies, targets, now, timeZone,
    });
    // Not on a TEAMS list, or on two: no row, as the student's card has none.
    if (plan.nothing) return;
    plans.push({ studentId, sis, name: studentNameForStorage({ studentId, ...record }), plan });
  });

  const readAts = read.map(({ copy }) => text(copy.readAt)).filter(Boolean).sort();
  return {
    capAssignmentIds: [...new Set(plans.flatMap(({ plan }) => plan.capAssignmentIds))],
    /**
     * Each student's lessons a pass could raise (myTeamsGrades.mjs
     * finish({ passes })), for the caller to decide through the passes' own
     * rules (myTeamsPassFacts.mjs decideTeamsPasses): [{ studentId, passPlan }].
     */
    passPlans: (caps = {}) => plans.flatMap(({ studentId, plan }) => {
      const passPlan = plan.finish(caps, { passes: true }).passes;
      return passPlan?.lessons?.length ? [{ studentId, passPlan }] : [];
    }),
    /** `passes`: Map<studentId, decided>, the same decision the student's own card makes. */
    finish: (caps = {}, { passes = null } = {}) => {
      const rows = plans
        .map(({ studentId, name, plan }) => {
          const answer = plan.finish(caps).classes[0];
          return outlookRowOf(passes ? withPassesAnswer(answer, passes.get(studentId) || null) : answer, { studentId, name });
        })
        .sort(compareOutlookRows);
      const shown = new Set(plans.map(({ sis }) => sis));
      // TEAMS rows left out: under a number two students carry, or under one
      // no student of this MathMaster class has.
      const left = [...onTeams].filter((sis) => !shown.has(sis));
      const sharedDistrictId = left.filter((sis) => sharedNumbers.has(canonicalDistrictStudentId(sis))).length;
      return {
        classId: text(classId),
        className: text(className) || null,
        // The oldest reading among the class's sections: the list is no newer than that.
        asOf: readAts[0] || null,
        sections: read.map(({ sectionRef, copy }) => ({ sectionRef: text(sectionRef), readAt: text(copy.readAt) || null })),
        passing: OUTLOOK_PASSING,
        nearSteps: OUTLOOK_NEAR_STEPS,
        rows,
        // TEAMS rows with no line here, and why (counts only).
        notShown: {
          sharedDistrictId,
          notInClass: left.length - sharedDistrictId,
        },
      };
    },
  };
};
