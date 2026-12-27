// MY PROGRESS, IN WORDS A STUDENT CAN READ.
//
// The numbers are not computed here. Growth comes from compareMasteryGrowth
// over the weekly mastery snapshots (functions/shared/masteryHistory.mjs); the
// past weeks, their grades and the streak come from the server's
// getMyWeeklyPathHistory, which grades with the Classroom publisher's own
// functions (functions/shared/weeklyPathHistory.mjs). This module only turns
// those facts into labels, so the screen cannot invent a number of its own.
//
// Vocabulary: "Mastered" is only ever the shared rule's verdict, carried in the
// snapshot. Nothing here decides it.

import { compareMasteryGrowth } from '../../../functions/shared/masteryHistory.mjs';
import { studentLabelForTeks } from '../path/skillLabels.js';
import { weeklyDueDayName } from '../../../functions/shared/weeklyPathGrade.mjs';
import { lacksClassroom } from '../rewards/practicePassWords.js';

const dateLabel = (weekKey) => {
  const parsed = Date.parse(`${weekKey}T00:00:00Z`);
  return Number.isFinite(parsed)
    ? new Date(parsed).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
    : '';
};

/** "Week of Oct 5" — the week's Monday, which is what its key names. */
export const weekOfLabel = (weekKey) => `Week of ${dateLabel(weekKey)}`;

const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

const changeTile = ({ key, label, now, previous, change, unit = '', note = null }) => ({
  key,
  label,
  now: now === null || now === undefined ? '—' : `${now}${unit}`,
  previous: previous === null || previous === undefined ? '—' : `${previous}${unit}`,
  change: change === null || change === undefined ? null : change,
  changeLabel: change === null || change === undefined
    ? null
    // Points, like the movers' "+30": a change in a percentage is not a percent.
    : change > 0 ? `+${change}` : change < 0 ? `−${Math.abs(change)}` : 'No change',
  direction: !change ? 'flat' : change > 0 ? 'up' : 'down',
  note,
});

/**
 * This week against four weeks ago, ready to render.
 *
 * WHERE THE HISTORY STARTS (MP11; the owner accepted this limit on 2026-10-23).
 * Mastery profiles were never time-indexed: a profile says where a student is
 * now, so there is no stored past to read, and nothing retroactive is built.
 * The history is the weekly snapshots the mastery trigger has written since it
 * shipped. That is why 'empty' and 'starting' say plainly that it begins with
 * the student's next answer, rather than showing empty weeks or a past that no
 * screen ever showed them.
 *
 * state: 'empty'    — no snapshot yet (nothing has been recorded)
 *        'starting' — only this week on record: current numbers, no comparison
 *        'ready'    — a comparison, with the baseline it was made against
 */
export const describeGrowthForStudent = ({ history = null, now = Date.now(), weeksBack = 4, audience = 'student' } = {}) => {
  // A teacher reading the student's progress is told the same, about the student (Q459).
  const teacher = audience === 'teacher';
  const growth = compareMasteryGrowth({ history, now, weeksBack });
  if (!growth.available) {
    if (growth.reason === 'no_history') {
      return {
        state: 'empty',
        title: teacher ? 'Progress over time' : 'Your progress over time',
        message: teacher
          ? 'Progress starts with the student\'s next answer. Each week MathMaster keeps a snapshot of their skills, which shows how far they have come.'
          : 'Your progress starts with your next answer. Each week MathMaster keeps a snapshot of your skills, so you can see how far you have come.',
      };
    }
    const current = growth.current || {};
    return {
      state: 'starting',
      title: teacher ? 'Progress so far' : 'Your progress so far',
      message: 'Check back next week to see how this week compares.',
      tiles: [
        changeTile({ key: 'mastered', label: 'Skills mastered', now: current.mastered ?? 0, previous: null, change: null }),
        changeTile({ key: 'average', label: 'Average score', now: current.averageScore, previous: null, change: null, unit: '%' }),
        changeTile({ key: 'practised', label: 'Skills practised', now: current.scored ?? 0, previous: null, change: null }),
      ],
    };
  }

  const baselineLabel = growth.baselineKind === 'weeksAgo'
    ? `${growth.weeksBack} weeks ago`
    : weekOfLabel(growth.baselineWeekKey);
  return {
    state: 'ready',
    title: growth.baselineKind === 'weeksAgo'
      ? `This week vs ${growth.weeksBack} weeks ago`
      : `This week vs the week of ${dateLabel(growth.baselineWeekKey)}`,
    baselineLabel,
    noRecentPractice: growth.noRecentPractice,
    // Only possible against a weeks-ago baseline: the newest snapshot is that old.
    message: growth.noRecentPractice
      ? `No practice has been recorded in the last ${growth.weeksBack} weeks. ${teacher ? 'The student\'s' : 'Your'} next session picks up from here.`
      : null,
    tiles: [
      changeTile({
        key: 'mastered', label: 'Skills mastered',
        now: growth.mastered.after, previous: growth.mastered.before, change: growth.mastered.change,
      }),
      changeTile({
        key: 'average', label: 'Average score',
        now: growth.sameSkills.after, previous: growth.sameSkills.before, change: growth.sameSkills.change, unit: '%',
        // Like for like, and saying so: a skill started since then begins low
        // and would otherwise read as going backwards.
        note: growth.sameSkills.count
          ? `On the ${plural(growth.sameSkills.count, 'skill')} ${teacher ? 'the student' : 'you'} had started by then`
          : null,
      }),
      changeTile({
        key: 'practised', label: 'Skills practised',
        now: growth.current.scored, previous: growth.baseline.scored, change: growth.current.scored - growth.baseline.scored,
      }),
    ],
    movers: growth.movers.map((entry) => ({
      ...entry,
      label: studentLabelForTeks(entry.code),
      direction: entry.change > 0 ? 'up' : 'down',
      changeLabel: entry.change > 0 ? `+${entry.change}` : `−${Math.abs(entry.change)}`,
    })),
    newlyMastered: growth.newlyMastered.map((code) => ({ code, label: studentLabelForTeks(code) })),
    newSkills: growth.newSkills.map((code) => ({ code, label: studentLabelForTeks(code) })),
  };
};

export const describeGrowthForTeacher = (input) => describeGrowthForStudent({ ...input, audience: 'teacher' });

const weekStatus = (week) => {
  if (!week.hasGoal) return { key: 'noGoal', label: week.current ? 'Not set yet' : 'No goal' };
  if (week.hit) return { key: 'hit', label: 'Goal hit' };
  if (!week.closed) return { key: 'open', label: 'In progress' };
  return { key: 'missed', label: 'Not finished' };
};

const weekProgress = (week) => {
  if (!week.hasGoal) {
    return week.current ? 'Open your Path to set this week’s goal.' : 'No weekly goal was set this week.';
  }
  // The goal's own deadline: teachers choose the due day, so no day is assumed.
  const dueDay = weeklyDueDayName({ dueAt: week.dueAt });
  if (!week.closed) return `${week.completed} of ${week.required} done so far${dueDay ? ` · due ${dueDay} night` : ''}`;
  const late = Number(week.lateCompletions) || 0;
  // Finished after the week was graded (F5): in no number, and said so.
  const after = Number(week.finishedAfterGrading) || 0;
  return `${week.completedOnTime} of ${week.required} done by the deadline${late ? ` · ${late} finished late` : ''}${after ? ` · ${after} finished after this week was graded` : ''}`;
};

/**
 * Past weeks and the streak, ready to render. Weeks before the first goal on
 * record are left out — a new student should not open a list of empty weeks —
 * but this week always shows.
 */
export const describeWeeklyHistoryForStudent = (history = null) => {
  const weeks = Array.isArray(history?.weeks) ? history.weeks : [];
  const lastGoalIndex = weeks.reduce((last, week, index) => (week?.hasGoal ? index : last), -1);
  const rows = weeks
    .filter((week, index) => week?.current || index <= lastGoalIndex)
    .map((week) => ({
      weekKey: week.weekKey,
      current: Boolean(week.current),
      label: week.current ? 'This week' : weekOfLabel(week.weekKey),
      status: weekStatus(week),
      progress: weekProgress(week),
      // The number Classroom was sent when it was sent; otherwise, once the week
      // is closed, the MathMaster weekly grade — and the row says which.
      grade: week.score !== null && week.score !== undefined && (week.closed || week.gradeSource === 'classroom' || week.gradeSource === 'classroomChangedByTeacher') ? `${week.score}` : null,
      gradeNote: week.gradeSource === 'classroomChangedByTeacher'
        ? 'Sent to Google Classroom, then changed by your teacher there. Your grade is the one in Google Classroom.'
        : week.gradeSource === 'classroom'
        ? 'Sent to Google Classroom'
        : week.gradeSource === 'mathmaster' && !(globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom()) ? 'Not sent to Google Classroom' : null,
      passing: week.passing ?? null,
    }));

  const streak = history?.streak || { weeks: 0, includesOpenWeek: false, atLeast: false };
  const count = Number(streak.weeks) || 0;
  // The open week the streak counted may be LAST week, not this one. That was
  // every Sunday evening while week keys turned over at 7pm Central, with last
  // week still running to its due day (MP06 moved the turnover to midnight, so
  // it no longer happens in practice; the wording stays as a defence). Then
  // "this week" would name a week the rows show as not set yet.
  const currentHit = weeks.some((week) => week?.current && week?.hit);
  return {
    rows,
    streak: {
      count,
      value: streak.atLeast ? `${count}+` : `${count}`,
      label: count === 1 ? 'week in a row' : 'weeks in a row',
      detail: count === 0
        ? 'Finish every session in a week’s goal by its due day to start a streak.'
        : streak.includesOpenWeek && currentHit
          ? 'Including this week. Keep it going next week.'
          : streak.includesOpenWeek
            ? 'Including last week. Finish this week’s goal to make it one more.'
            : 'Finish this week’s goal to make it one more.',
    },
    weeksHit: Number(history?.weeksHit) || 0,
    weeksWithGoal: Number(history?.weeksWithGoal) || 0,
    // What "N of M recent weeks hit" divides by: the week in progress is not
    // counted as a miss (weeklyPathHistory.mjs weeksCounted).
    weeksCounted: Number(history?.weeksCounted ?? history?.weeksWithGoal) || 0,
    truncated: history?.truncated === true,
  };
};
