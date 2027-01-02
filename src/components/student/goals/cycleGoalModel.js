/*
 * "MY GOAL" IN A CLASS GOAL CYCLE: THE WORDS AND THE CHOICES. Pure: no React and no network.
 *
 * What the cycle goal panel says and offers. What a student may choose (the kinds their teacher left on, the aims,
 * the skills, the look back's answers) comes from the server with each answer; this file only puts it into words.
 * The sentence of a goal and of its figure are this panel's own copies of the teacher's record's
 * (functions/shared/goalCycleRecord.mjs), so the student and the teacher read the same words: held equal by
 * tests/platform/cycleGoalModel.test.mjs. Copies, because a file both the student's and the teacher's screens import
 * becomes a file of its own, and a first-load file then has to name it.
 *
 * NOTHING HERE MAY REACH A FIRST LOAD (see studentGoalModel.js): it imports only what the earlier goal panel
 * already brings with it.
 */
import { goalDay, planSentence, skillChoices } from '../../../platform/student/studentGoalModel.js';
import { studentLabelForTeks } from '../../../platform/path/skillLabels.js';

const counted = (count, one, more = `${one}s`) => `${count} ${count === 1 ? one : more}`;

/** A goal as the student chose it (goalCycleRecord.mjs goalSentence). */
export const goalSentence = (goal) => {
  if (goal.kind === 'onTime') return goal.aim === 'allButOne' ? 'Turn in all my work on time, except one piece' : 'Turn in all my work on time';
  if (goal.kind === 'pathWeeks') return goal.aim === 'allButOne' ? 'Finish my weekly Path every week but one' : 'Finish my weekly Path every week';
  if (goal.kind === 'testScore') return `Score ${goal.aim} or more on my next Test`;
  return goal.target === 'mastered' ? `Reach Mastered on ${goal.standard}` : `Move up one level on ${goal.standard}`;
};

/** A figure in one plain sentence: what the records hold, never why (goalCycleRecord.mjs figureSentence). */
export const figureSentence = (figure) => {
  if (!figure) return '';
  if (figure.incomplete) return 'There is more work on record than this page counts, so no figure is shown.';
  if (figure.kind === 'onTime') {
    if (!figure.due) return 'No work has come due yet.';
    return `${figure.onTime} of ${counted(figure.due, 'piece')} of work due ${figure.due === 1 ? 'was' : 'were'} turned in on time.`;
  }
  if (figure.kind === 'pathWeeks') {
    if (!figure.weeks) return 'No weekly Path has come due yet.';
    return `${figure.hit} of ${counted(figure.weeks, 'weekly Path')} ${figure.weeks === 1 ? 'was' : 'were'} finished.`;
  }
  if (figure.kind === 'testScore') {
    return figure.score === null || figure.score === undefined ? 'No Test has been given back yet.' : `Scored ${figure.score} on the next Test.`;
  }
  return `Started at ${figure.started || 'no level'}. Now at ${figure.now || 'no level'}.`;
};

export const NO_CYCLE_YET = 'Your class has not started a goal cycle yet. Your teacher starts it.';
export const ONE_GOAL = 'You set one goal for this cycle. To change it, talk with your teacher.';
export const ONE_CHANGE = 'You can change your goal once in this cycle. After that, talk with your teacher.';
export const LOOK_BACK_INTRO = 'Look back on your goal. Pick one answer for each question.';

export const KIND_WORDS = Object.freeze({
  skill: { label: 'Get better at one skill', note: 'Move up a level on a skill you have been working on.' },
  onTime: { label: 'Turn in my work on time', note: 'Counted from the due dates of your assignments.' },
  pathWeeks: { label: 'Finish my weekly Path', note: 'Counted from your weekly Path sessions.' },
  testScore: { label: 'Score well on my next Test', note: 'Counted from the score your teacher gives back.' },
});

/** The kinds a student may pick now: the ones the teacher left on; a skill only where one can be suggested. */
export const kindChoices = (choices) => (choices?.kinds || [])
  .filter((kind) => KIND_WORDS[kind] && (kind !== 'skill' || skillsOffered(choices).length > 0))
  .map((kind) => ({ kind, ...KIND_WORDS[kind] }));

/** The skills offered for a skill goal, in the earlier panel's own words. */
export const skillsOffered = (choices) => skillChoices({ skills: choices?.skills || [], keepMissing: choices?.keepMissing || null });

/** What to aim for, for a kind that is not a skill. */
export const aimChoices = (kind, choices) => (choices?.aims?.[kind] || []).map((aim) => ({ aim, label: goalSentence({ kind, aim }) }));

/** What is sent to setMyCycleGoal. */
export const cycleGoalRequest = ({ kind, aim, skill, target, when, will }) => (
  kind === 'skill' ? { kind, standard: skill.standard, target, plan: { when, will } } : { kind, aim, plan: { when, will } }
);

/** A goal in the student's words; a skill is named as the student knows it. */
export const cycleGoalSentence = (goal) => goalSentence(goal.kind === 'skill' ? { ...goal, standard: studentLabelForTeks(goal.standard) } : goal);

const day = (instant) => goalDay(instant, { weekday: false });

/** The cycle's line under the heading. */
export const cycleLine = (cycle) => {
  const lastDay = goalDay(Number(cycle.endsAt) - 1);
  if (cycle.state === 'ended') return `Goal cycle ${cycle.number} has ended.`;
  if (cycle.state === 'lookingBack') return `Goal cycle ${cycle.number} is almost over. Last day: ${lastDay}.`;
  return `Goal cycle ${cycle.number}. Last day: ${lastDay}.`;
};

export const RESULT_WORDS = Object.freeze({
  reached: 'Reached',
  notYet: 'Not yet',
  nothingToCount: 'Nothing to count yet',
  ended: 'Ended before the cycle did',
  switched: 'Ended when two accounts were combined',
});

/** A goal as the card says it: running (no result) or ended (with one). */
export const describeCycleGoal = (goal) => ({
  id: goal.id,
  standard: goal.kind === 'skill' ? goal.standard : null,
  sentence: cycleGoalSentence(goal),
  running: goal.status === 'active',
  result: goal.status === 'active' ? null : RESULT_WORDS[goal.status] || 'Ended',
  figure: figureSentence(goal.figure),
  source: goal.figure?.source || null,
  plan: planSentence(goal.plan),
  setOn: day(goal.startsAt),
  conferences: (goal.conferences || []).map((conference) => ({
    number: conference.number,
    line: `${day(conference.at)}: you and your teacher agreed: ${conference.agreedLabel}.${conference.plan ? ` New plan: ${planSentence(conference.plan)}` : ''}`,
  })),
  lookBack: goal.lookBack || { open: false, mine: null, choices: null },
});

/** The student's look back in one line. */
export const lookBackLine = (mine) => `What helped: ${mine.helped.label}. What got in the way: ${mine.gotInTheWay.label}. What next: ${mine.next.label}.`;

/** The answers already given, as the form's starting choice. */
export const lookBackStart = (mine) => ({ helped: mine?.helped?.value || null, gotInTheWay: mine?.gotInTheWay?.value || null, next: mine?.next?.value || null });
export const lookBackComplete = (answers) => Boolean(answers.helped && answers.gotInTheWay && answers.next);
