/*
 * LATE POINTS IN WORDS (latePoints.mjs decides them): what a student, and a
 * family looking with them, reads before the work and after it (the owner's
 * T8, Q580). Apart from the marking so a student's page loads no calendar.
 * '' whenever there is nothing to say: a lesson with today's rules shows nothing.
 */
import { beforeLatePoints, getQuestionCredit } from './attemptPolicy.mjs';
import { lessonRulesFor, storedLessonRules } from './lessonRules.mjs';
import { latePointsOn } from './teachingSettingsSwitch.mjs';

/** The rule, before the work. */
export const latePointsRuleWords = (rules) => {
  const points = rules?.latePointsEachDay;
  if (!points) return '';
  const day = rules.lateDaysCounted === 'calendar' ? 'Each day late, weekends too' : 'Each school day late';
  return `${day}, an answer keeps ${points}% less of the credit it earned. ${rules.lateLowestCredit ? `It always keeps at least ${rules.lateLowestCredit}% of that credit.` : 'It can go down to 0%.'}`;
};

/** The same, for one lesson as its class was given it. */
export const lessonLateRuleWords = (assignment, classId) => (latePointsOn() ? latePointsRuleWords(lessonRulesFor(assignment, classId)) : '');

/** When the lesson was given with it: "Your teacher's rules when this lesson was given on Jan 12." */
export const lessonRulesGivenWords = (assignment, classId) => {
  const at = Date.parse(storedLessonRules(assignment, classId)?.givenAt || '');
  return Number.isFinite(at)
    ? `Your teacher’s rules when this lesson was given on ${new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/Chicago' })}.`
    : '';
};

/** One question, after it is marked: what being late left it with. */
export const latePointsAnswerWords = (record) => {
  const late = record?.latePoints;
  if (!latePointsOn() || !late || record.trackerStatusBeforeOverride !== undefined) return '';
  const credit = Math.round(getQuestionCredit(record) * 100);
  const days = `${late.days} ${late.days === 1 ? 'day' : 'days'} late`;
  if (!credit && record.status !== 'correct' && !Number(record.bestPartialCredit)) return '';
  if (late.floor && credit <= Math.round(late.floor)) return `${days}. You keep the ${credit}% you had already earned.`;
  const earned = Math.round(getQuestionCredit(beforeLatePoints(record)) * 100);
  return earned === 100 ? `${days}: ${credit}% credit.` : `${days}: ${credit}% credit, from the ${earned}% it earned.`;
};
