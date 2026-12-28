/*
 * "ABOVE LEVEL" ONLY WHEN COURSE-LEVEL WORK HOLDS TOO (Q605).
 *
 * A student's level starts from the hardest questions they get right 70% of the time, on three answers or more
 * (studentLearningProfile.js). What they did at course level is not looked at: in the made-up school a student with 5 of 7
 * hard questions right, and 12 of 39 at course level, reads "Above Level".
 *
 * Here "Above Level" needs course-level work that holds as well: difficulty 3 ("the normal independent course
 * expectation"), four answers or more, 70% right. Four is what the profile already asks before it trusts a figure.
 *   - under 70% at course level: "Below Level", which is what the same work gives today without the harder answers;
 *   - fewer than four answers there: "On Level", because nothing says the course level is out of reach.
 * No other level moves.
 *
 * Written once, here, and asked for by the week My Math Path plans (weeklyPathPlan.js; the owner's yes, Q613, 27 December
 * 2026), only for weeks that begin on COURSE_LEVEL_WEEKS_FROM or later. The teacher's explainer of a simulated week
 * (WeeklyPathExplainer.jsx) shows the level that week was planned from. The levels a teacher reads elsewhere do not ask it
 * yet.
 */
import { BAND_LABEL, INSTRUCTIONAL_BAND } from '../profile/studentLearningProfile.js';

export const COURSE_LEVEL = Object.freeze({ difficulty: 3, answers: 4, right: 0.7 });

/**
 * The first week My Math Path plans by this rule, as a week key: the day a class's week begins. A week that began earlier
 * is planned as it was, even when the student first opens it later; a week already made is never made again.
 * IT MUST BE LATER THAN THE DAY THIS IS RELEASED. Released later than that, move it: a Sunday covers classes whose week
 * begins on Sunday and on Monday.
 */
export const COURSE_LEVEL_WEEKS_FROM = '2027-01-10';

/** The same profile, unless it says "Above Level" and the student's course-level work does not. */
export const courseLevelHoldsToo = (profile) => {
  if (profile.instructionalBand !== INSTRUCTIONAL_BAND.ABOVE) return profile;
  const { attempts = 0, accuracy = 0 } = profile.difficultyProfile.byBand[COURSE_LEVEL.difficulty] || {};
  if (attempts >= COURSE_LEVEL.answers && accuracy >= COURSE_LEVEL.right) return profile;
  const band = attempts >= COURSE_LEVEL.answers ? INSTRUCTIONAL_BAND.BELOW : INSTRUCTIONAL_BAND.ON;
  return { ...profile, instructionalBand: band, instructionalBandLabel: BAND_LABEL[band], bandStability: { ...profile.bandStability, band } };
};

/** The profile one week is planned from: with the rule for a week that begins on or after the first one, else as it is. */
export const profileForWeek = (profile, weekKey) => (
  profile && weekKey >= COURSE_LEVEL_WEEKS_FROM ? courseLevelHoldsToo(profile) : profile
);

/**
 * The hardest a week's current learning and review are asked at: course level, for a student that rule finds failing there
 * (Q634 and Q619, the owner's yes, 27 December 2026); null for everyone else, who are asked at the hardest questions they get
 * right.
 */
export const askedNoHarderThan = (profile, ruled) => (
  ruled !== profile && ruled.instructionalBand === INSTRUCTIONAL_BAND.BELOW ? COURSE_LEVEL.difficulty : null
);
