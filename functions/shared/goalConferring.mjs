/*
 * CONFERRING ON A GOAL, AND LOOKING BACK ON IT. Pure: no Firestore, no clock of its own.
 *
 * In a class goal cycle (goalCycles.mjs) a teacher confers with each student about the student's goal, and the
 * student looks back on the goal when it ends. Both are records of the process, kept as it happened:
 *
 *   a conference   written by the class's teacher of record: what the two agreed (keep going, change the plan, set
 *                  a new goal), the figure as it stood that day with its source, and, only where the class's setting
 *                  keeps notes, the teacher's own short note. The note is the teacher's: it is never sent to the
 *                  student and never to anyone else.
 *   a look back    written by the student: what helped, what got in the way and what next, each picked from a fixed
 *                  list. Nothing is typed.
 *
 * Neither says why a figure is what it is. Both live in studentGoalCheckIns (server only), keyed by the goal, and
 * carry the student's id so they are deleted with the student's record like every other.
 */
import { PLAN_WHEN, PLAN_WILL, GOAL_STATUS } from './studentGoals.mjs';
import { GOAL_CYCLE_STATE } from './goalCycles.mjs';

export const GOAL_CONFERRING_SCHEMA_VERSION = 1;
export const CHECK_IN_TYPE = Object.freeze({ CONFERENCE: 'conference', REFLECTION: 'reflection' });

export const CONFERENCE_AGREED = Object.freeze(['keepGoing', 'changePlan', 'newGoal']);
export const CONFERENCE_AGREED_LABEL = Object.freeze({
  keepGoing: 'Keep going with this goal',
  changePlan: 'Change the plan',
  newGoal: 'Set a new goal',
});
export const CONFERENCE_NOTE_MAX = 200;

const refuse = (message) => ({ ok: false, message });
const isPlain = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** What the teacher sends when conferring: { agreed, plan? (only with changePlan), note? (only where notes are kept) }. */
export const validateConference = (data, { notesOn = false } = {}) => {
  if (!isPlain(data) || !CONFERENCE_AGREED.includes(data.agreed)) return refuse('Choose what you and the student agreed.');
  let plan = null;
  if (data.agreed === 'changePlan') {
    if (!isPlain(data.plan) || !PLAN_WHEN.includes(data.plan.when) || !PLAN_WILL.includes(data.plan.will)) return refuse('Choose the new plan: when, and what the student will do.');
    plan = { when: data.plan.when, will: data.plan.will };
  } else if (data.plan !== undefined && data.plan !== null) {
    return refuse('A new plan goes with "Change the plan".');
  }
  let note = null;
  if (data.note !== undefined && data.note !== null) {
    if (typeof data.note !== 'string') return refuse('The note is a short line of text.');
    const text = data.note.replace(/\s+/g, ' ').trim();
    if (text && !notesOn) return refuse('Conference notes are turned off for this class.');
    if (text.length > CONFERENCE_NOTE_MAX) return refuse(`Keep the note to ${CONFERENCE_NOTE_MAX} characters.`);
    note = text || null;
  }
  return { ok: true, conference: { agreed: data.agreed, plan, note } };
};

export const conferenceId = (goalId, number) => `${goalId}__c${number}`;
export const reflectionId = (goalId) => `${goalId}__r`;

const lower = (email) => String(email || '').trim().toLowerCase();
const whose = (goal) => ({
  studentId: goal.studentId, classId: goal.classId, cycleId: goal.cycleId,
});

export const buildConferenceRecord = ({ goalId, goal, number, conference, figure = null, teacherEmail, now }) => ({
  schemaVersion: GOAL_CONFERRING_SCHEMA_VERSION,
  type: CHECK_IN_TYPE.CONFERENCE,
  goalId,
  ...whose(goal),
  number,
  agreed: conference.agreed,
  plan: conference.plan || null,
  note: conference.note || null,
  figure: figure || null,
  teacherEmail: lower(teacherEmail),
  authorizedTeacherEmails: [...(goal.authorizedTeacherEmails || [])],
  at: now,
});

/** What is sent of a conference. The student is never sent the teacher's note; nobody is sent an address. */
export const publicConference = (record, { forTeacher = false } = {}) => ({
  number: record.number,
  at: record.at,
  agreed: record.agreed,
  agreedLabel: CONFERENCE_AGREED_LABEL[record.agreed] || '',
  plan: record.plan || null,
  ...(forTeacher ? { note: record.note || null, figure: record.figure || null } : {}),
});

const REFLECTION = Object.freeze({
  helped: Object.freeze({
    question: 'What helped?',
    options: Object.freeze([
      ['workedExamples', 'Looking at worked examples'],
      ['corrections', 'Doing my corrections'],
      ['askedMyTeacher', 'Asking my teacher'],
      ['pathSessions', 'Doing my Path sessions'],
      ['startedEarly', 'Starting my work early'],
      ['checkedMyProgress', 'Checking my progress'],
      ['notSure', 'I am not sure yet'],
    ]),
  }),
  gotInTheWay: Object.freeze({
    question: 'What got in the way?',
    options: Object.freeze([
      ['ranOutOfTime', 'I ran out of time'],
      ['gotStuck', 'I got stuck'],
      ['forgot', 'I forgot'],
      ['wasAbsent', 'I was absent'],
      ['nothing', 'Nothing got in the way'],
      ['wantTeacherHelp', 'I want help from my teacher'],
    ]),
  }),
  next: Object.freeze({
    question: 'What next?',
    options: Object.freeze([
      ['keepWorkingOnIt', 'Keep working on this'],
      ['newGoal', 'Set a new goal'],
      ['talkWithMyTeacher', 'Talk with my teacher first'],
    ]),
  }),
});
const REFLECTION_KEYS = Object.freeze(Object.keys(REFLECTION));
const labelOf = (key, value) => (REFLECTION[key].options.find(([option]) => option === value) || [])[1] || '';

/** The three questions with their choices, for the screens and for anything else that offers them. */
export const reflectionChoices = () => Object.fromEntries(REFLECTION_KEYS.map((key) => [key, {
  question: REFLECTION[key].question,
  options: REFLECTION[key].options.map(([value, label]) => ({ value, label })),
}]));

/** What the student sends: exactly one choice for each question, and nothing else. */
export const validateReflection = (data) => {
  if (!isPlain(data)) return refuse('Choose one answer for each question.');
  if (Object.keys(data).some((key) => !REFLECTION_KEYS.includes(key))) return refuse('A look back is three choices.');
  for (const key of REFLECTION_KEYS) {
    if (!REFLECTION[key].options.some(([value]) => value === data[key])) return refuse('Choose one answer for each question.');
  }
  return { ok: true, reflection: Object.fromEntries(REFLECTION_KEYS.map((key) => [key, data[key]])) };
};

/** A student may look back once the goal has ended, or once the cycle is in its looking-back days or over. */
export const reflectionOpen = ({ goal, cycleState }) => (
  goal.status !== GOAL_STATUS.ACTIVE || cycleState === GOAL_CYCLE_STATE.LOOKING_BACK || cycleState === GOAL_CYCLE_STATE.ENDED
);

export const buildReflectionRecord = ({ goalId, goal, reflection, now }) => ({
  schemaVersion: GOAL_CONFERRING_SCHEMA_VERSION,
  type: CHECK_IN_TYPE.REFLECTION,
  goalId,
  ...whose(goal),
  ...Object.fromEntries(REFLECTION_KEYS.map((key) => [key, reflection[key]])),
  authorizedTeacherEmails: [...(goal.authorizedTeacherEmails || [])],
  at: now,
});

export const publicReflection = (record) => ({
  at: record.at,
  ...Object.fromEntries(REFLECTION_KEYS.map((key) => [key, { value: record[key], label: labelOf(key, record[key]) }])),
});
