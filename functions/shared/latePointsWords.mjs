/*
 * LATE POINTS IN WORDS (latePoints.mjs decides them): what a student, and a
 * family looking with them, reads before the work and after it (the owner's
 * T8, Q580). Apart from the marking so a student's page loads no calendar.
 * '' whenever there is nothing to say: a lesson with today's rules shows nothing.
 */
import { getQuestionCredit } from './attemptPolicy.mjs';
import { lessonRulesFor, storedLessonRules } from './lessonRules.mjs';
import { latePointsOn } from './teachingSettingsSwitch.mjs';

/** The rule, before the work. */
export const latePointsRuleWords = (rules) => {
  const points = rules?.latePointsEachDay;
  if (!points) return '';
  const day = rules.lateDaysCounted === 'calendar' ? 'Each day late, weekends too,' : 'Each school day late';
  return `${day} takes ${points} ${points === 1 ? 'point' : 'points'} off a late answer. ${rules.lateLowestCredit ? `It never goes below ${rules.lateLowestCredit}.` : 'It can go down to 0.'}`;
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
  return late.floor && credit <= Math.round(late.floor) ? `${days}. You keep the ${credit}% you had already earned.` : `${days}: ${credit}% credit.`;
};

/** The rule under the lesson's dates (assignmentLifecycle.js studentDueDateLines). A lesson that takes no late work names no rule. */
export const lateRuleUnderDates = (dates, assignment, classId) => (dates?.finalLine ? lessonLateRuleWords(assignment, classId) : '');
