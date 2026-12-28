/*
 * THE FIRST WEEK OF A PATH RULE MUST BE AHEAD OF THE RELEASE THAT BRINGS IT (Q613).
 *
 * COURSE_LEVEL_WEEKS_FROM (src/platform/mastery/aboveLevelRule.js) is the first week My Math Path plans by the course-level
 * rule. Released on that day or later, the rule would change a week students are already in. Two ask this:
 * release-firebase.mjs before it prints a plan, and build-firebase-hosting.mjs, which every way of putting the site up runs.
 * Once that date is live neither says anything about it again.
 */
export const COURSE_LEVEL_RULE_FILE = 'src/platform/mastery/aboveLevelRule.js';

const startIn = (source) => /COURSE_LEVEL_WEEKS_FROM = '(\d{4}-\d{2}-\d{2})'/.exec(source || '')?.[1] || null;

/**
 * What is wrong, in words, or null. `live` and `next`: the rule's file as the live build has it and as this release has it
 * (null: no such file). `today`: the school's day, as YYYY-MM-DD.
 */
export const courseLevelStartProblem = ({ live, next, today }) => {
  const start = startIn(next);
  if (!start || start === startIn(live)) return null;
  if (new Date(`${start}T12:00:00Z`).getUTCDay() !== 0) return `COURSE_LEVEL_WEEKS_FROM in ${COURSE_LEVEL_RULE_FILE} is ${start}, which is not a Sunday.`;
  if (start > today) return null;
  return `COURSE_LEVEL_WEEKS_FROM in ${COURSE_LEVEL_RULE_FILE} is ${start}, and today is ${today}: the rule would change a week students are already in. Move it to a later Sunday.`;
};

/** The school's day, as YYYY-MM-DD. */
export const schoolDay = (now = new Date()) => now.toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });

/**
 * The same question for a build: { problem } stops it, { unknown } is a warning. The live build is asked for only when the
 * answer rests on it: not while the date is ahead, and not in CI, which puts nothing up. If it cannot be read, or its commit
 * is not in this checkout, the build goes on: an old date is usually a rule that is live already.
 */
export const courseLevelStartAtBuild = async ({ next, today, ci = false, liveSha, fileAt }) => {
  if (!courseLevelStartProblem({ live: null, next, today })) return {};
  if (ci) return {};
  const sha = await liveSha().catch(() => null);
  const live = sha ? fileAt(sha, COURSE_LEVEL_RULE_FILE) : { error: 'the live build could not be read' };
  if (live?.error) return { unknown: `COURSE_LEVEL_WEEKS_FROM in ${COURSE_LEVEL_RULE_FILE} is ${startIn(next)}, and ${live.error}. If that rule is not live yet, stop and move the date to a later Sunday.` };
  return { problem: courseLevelStartProblem({ live, next, today }) };
};
