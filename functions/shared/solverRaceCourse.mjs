/*
 * THE COURSE OF A SOLVER RACE FOCUS (SOLVER-RACE-AV-LABEL, the owner's Q82).
 *
 * The absolute-value focuses stay available to every class and are labelled
 * Algebra II. Each family names its TEKS student expectation here; the course
 * and its name come only from the repository's TEKS mapping
 * (texasStandards.mjs), never from a second list of courses.
 *
 * Display only: nothing here is stored, sent to the server or compared with a
 * stored value. It lives apart from solverRace.mjs and liveChallengeClassMemory.mjs,
 * which the student shell and the first load reach, so the TEKS mapping is
 * loaded only where a label is drawn: the teacher's launch screen, projector,
 * dry run and class memory card.
 */
import { getTexasCourse, getTexasStandard } from './texasStandards.mjs';
import { solverRaceFamilyPlan } from './solverRace.mjs';

export const SOLVER_RACE_FAMILY_TEKS = Object.freeze({
  linearEquation: 'A.5A',
  literalEquation: 'A.12E',
  linearInequality: 'A.5B',
  absoluteValueEquation: 'A2.6E',
  absoluteValueInequality: 'A2.6F',
});

const FAMILY_NAME = Object.freeze({
  linearEquation: 'Linear Equations',
  literalEquation: 'Literal Equations',
  linearInequality: 'Linear Inequalities',
  absoluteValueEquation: 'Absolute Value Equations',
  absoluteValueInequality: 'Absolute Value Inequalities',
});

/** Solver Race is an Algebra I game: a focus of any other course says so. */
const HOME_COURSE = 'algebra1';

/** { teks, courseId, label } for a family, or null (mixed, or unknown). */
export const solverRaceFocusCourse = (focus) => {
  const code = Object.hasOwn(SOLVER_RACE_FAMILY_TEKS, String(focus || '')) ? SOLVER_RACE_FAMILY_TEKS[focus] : null;
  const standard = code ? getTexasStandard(code) : null;
  const course = standard ? getTexasCourse(standard.courseId) : null;
  return course ? { teks: standard.code, courseId: course.id, label: course.label } : null;
};

/** " · Algebra II" after a family of another course; '' otherwise. */
export const solverRaceCourseSuffix = (focus) => {
  const course = solverRaceFocusCourse(focus);
  return course && course.courseId !== HOME_COURSE ? ` · ${course.label}` : '';
};

/** A family's name with its course when it is not Algebra I; null if unknown. */
export const solverRaceFamilyLabel = (family) => (
  Object.hasOwn(FAMILY_NAME, String(family || '')) ? `${FAMILY_NAME[family]}${solverRaceCourseSuffix(family)}` : null
);

/**
 * The hint under the focus picker for a mixed race of `roundCount` rounds:
 * which rounds come from another course, from the race's own family plan.
 * '' when none does.
 */
export const solverRaceMixedCourseHint = (roundCount) => {
  const plan = solverRaceFamilyPlan(roundCount, 'mixed');
  const rounds = plan.map((family, index) => ({ family, round: index + 1 })).filter(({ family }) => solverRaceCourseSuffix(family));
  if (!rounds.length) return '';
  const families = [...new Set(rounds.map(({ family }) => family))];
  const courses = [...new Set(families.map((family) => solverRaceFocusCourse(family).label))];
  const names = families.map((family) => FAMILY_NAME[family]).join(' and ');
  const first = rounds[0].round, last = rounds[rounds.length - 1].round, total = plan.length;
  const contiguous = last - first + 1 === rounds.length;
  const where = contiguous && last === total
    ? (rounds.length === 1 ? `the last round of ${total}` : `the last ${rounds.length} of ${total} rounds`)
    : `rounds ${rounds.map(({ round }) => round).join(', ')} of ${total}`;
  return `Mixed includes ${names} (${courses.join(', ')}): ${where}.`;
};

/**
 * The projector's suffix for the round on screen: the round's own family (a
 * mixed race moves through families), else a single-family room's focus.
 */
export const solverRaceRoundCourseSuffix = (room = {}) => solverRaceCourseSuffix(
  room?.currentQuestion?.challengeFamily
    || room?.currentQuestion?.tool?.challengeFamily
    || (room?.challengeMode === 'solverRace' ? room?.solverRaceFocus : ''),
);

/**
 * The line under the launch screen's focus picker: for Mixed, the rounds that
 * come from another course (solverRaceMixedCourseHint); for a focus of another
 * course, its course and TEKS (the picker's group heading is out of sight once
 * the list closes); '' otherwise.
 */
export const solverRaceFocusCourseHint = (focus, roundCount) => {
  if (focus === 'mixed') return solverRaceMixedCourseHint(roundCount);
  const course = solverRaceCourseSuffix(focus) ? solverRaceFocusCourse(focus) : null;
  return course ? `${FAMILY_NAME[focus]}: ${course.label} (TEKS ${course.teks}).` : '';
};

/**
 * The class memory card's second line (`detail`, from classMemoryDetail), with
 * a Solver Race focus of another course named with it. The card's text only:
 * the memory's stored settings and liveChallengeClassMemory.mjs are untouched
 * (that module is on the first load, and importing it here would split it into
 * a chunk of its own).
 */
export const solverRaceMemoryDetail = (memory, detail = '') => {
  const focus = memory?.game === 'solverRace' ? String(memory?.settings?.focus || '') : '';
  const label = Object.hasOwn(FAMILY_NAME, focus) ? FAMILY_NAME[focus] : null;
  const suffix = label ? solverRaceCourseSuffix(focus) : '';
  return suffix && String(detail).startsWith(label) ? `${label}${suffix}${String(detail).slice(label.length)}` : detail;
};
