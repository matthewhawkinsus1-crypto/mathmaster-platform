/*
 * A CLASS'S GOAL CYCLE, FOR ITS TEACHER: THE WORDS. Pure: no React and no network.
 *
 * What may be chosen (the settings with their labels, what a conference may say) comes from the server with each
 * answer; this file puts the rows and the choices into words. It imports only the record's rule
 * (functions/shared/goalCycleRecord.mjs, which imports nothing), so nothing here can reach a first load.
 */
import { KIND_NAME, figureSentence, goalSentence, progressTotals, recordDay, resultLabel } from '../../../../functions/shared/goalCycleRecord.mjs';

export const INCLUDE_CHOICES = Object.freeze([['no', 'No'], ['initials', 'Initials'], ['names', 'Names']]);
export const NO_CYCLE_RUNNING = 'No goal cycle is running for this class.';
export const START_HELP = 'Starting a cycle lets each student set one goal. You can change the settings at any time.';
export const CLOSE_HELP = 'Closing ends the cycle today. Each goal keeps its figure as it stands, and students can look back.';
export const RECORD_NOT_SAVED = 'Not saved in MathMaster. Leave out students\' names if you will share this copy.';
export const NOTE_IS_YOURS = 'Your note is yours: the student is not shown it.';

const many = (count, one, more = `${one}s`) => `${count} ${count === 1 ? one : more}`;
const sentenceCase = (text) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

/** One value of a setting, in words. */
export const settingValueWords = (setting, value) => {
  if (setting.type === 'yesNo') return value ? 'Yes' : 'No';
  if (setting.key === 'kinds') return sentenceCase(KIND_NAME[value] || String(value));
  if (setting.key === 'weeks') return many(value, 'week');
  if (setting.key === 'reflectionOpensDaysBefore') return value === 0 ? 'On the last day only' : `${many(value, 'day')} before`;
  return String(value);
};

/** Each setting with its value in words, for the summary a teacher reads before starting. */
export const settingsSummary = (settingsList = [], settings = {}) => settingsList.map((setting) => ({
  key: setting.key,
  label: setting.label,
  value: setting.type === 'set'
    ? (settings[setting.key] || []).map((value) => settingValueWords(setting, value)).join(', ')
    : settingValueWords(setting, settings[setting.key]),
}));

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** What to send: only the settings that differ, as [{ key, value }]. */
export const settingChanges = (settingsList = [], before = {}, after = {}) => settingsList
  .filter((setting) => !same(before[setting.key], after[setting.key]))
  .map((setting) => ({ key: setting.key, value: after[setting.key] }));

/** A 'set' setting with one value switched; it never goes empty (the server refuses an empty set). */
export const toggledSet = (setting, current = [], value) => {
  const next = current.includes(value) ? current.filter((entry) => entry !== value) : [...current, value];
  return next.length ? setting.values.filter((entry) => next.includes(entry)) : current;
};

/** The cycle in one line. */
export const cycleHeading = (cycle) => {
  const last = recordDay(Number(cycle.closedAt) || Number(cycle.endsAt) - 60 * 1000);
  if (cycle.state === 'ended') return `Goal cycle ${cycle.number}: ${recordDay(cycle.startsAt)} to ${last}. It has ended.`;
  if (cycle.state === 'lookingBack') return `Goal cycle ${cycle.number}: started ${recordDay(cycle.startsAt)}. Last day ${last}. Students may look back now.`;
  return `Goal cycle ${cycle.number}: started ${recordDay(cycle.startsAt)}. Last day ${last}.`;
};

/** What stands above the rows. */
export const totalsLines = (progress) => {
  const totals = progressTotals(progress);
  return [
    `${totals.withGoal} of ${many(totals.studentsInClass, 'student')} ${totals.withGoal === 1 ? 'has' : 'have'} set a goal.`,
    totals.conferences ? `${many(totals.conferences, 'conference')} with ${many(totals.studentsConferred, 'student')}.` : 'No conferences yet.',
    totals.lookBacks ? `${many(totals.lookBacks, 'student')} ${totals.lookBacks === 1 ? 'has' : 'have'} looked back.` : 'No look backs yet.',
  ];
};

/** One student's row: their newest goal, with what has happened on it. */
export const studentRow = (student) => {
  const goal = student.goals[student.goals.length - 1] || null;
  const conferences = student.goals.flatMap((entry) => entry.conferences || []);
  const last = conferences[conferences.length - 1] || null;
  return {
    studentId: student.studentId,
    name: student.name || 'No name on file',
    goal: goal ? goalSentence(goal) : 'No goal yet',
    figure: goal ? figureSentence(goal.figure) : '',
    result: goal ? resultLabel(goal) : '',
    conferred: last ? `${recordDay(last.at)}${conferences.length > 1 ? ` (${conferences.length} in all)` : ''}` : 'Not yet',
    lookedBack: student.goals.some((entry) => entry.lookBack) ? 'Yes' : 'No',
    mayConfer: goal?.status === 'active',
    earlier: student.goals.length > 1 ? `${many(student.goals.length - 1, 'earlier goal')} in this cycle` : null,
  };
};

/** What the conference form sends, or null while it is not whole. */
export const conferenceRequest = ({ agreed, when, will, note }, { notesOn }) => {
  if (!agreed) return null;
  if (agreed === 'changePlan' && !(when && will)) return null;
  return { agreed, ...(agreed === 'changePlan' ? { plan: { when, will } } : {}), ...(notesOn && String(note || '').trim() ? { note: String(note).trim() } : {}) };
};

/** A file name for the saved text: letters, digits and dashes only. */
export const recordFileName = (title) => `${String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'goal-cycle'}.txt`;
