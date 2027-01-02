/*
 * A CLASS GOAL CYCLE AND ITS SETTINGS: THE RULE. Pure: no Firestore, no clock of its own.
 *
 * A teacher starts a goal cycle for one class: a few weeks in which each student sets one goal, works toward it, talks
 * it over with the teacher and looks back at the end. The cycle belongs to the class's teacher (the owner: goal setting
 * "should not be dictated by administration"): no administrator or coordinator function reads or writes one, and a
 * district setting never reaches it. The records are written only by functions/lib/goalCycleStore.js.
 *
 * Behind TWO switches, both off: the district feature studentGoals (as every goal function), and GOAL_CYCLES below.
 * With GOAL_CYCLES off every cycle function refuses before it reads or writes a goal or a cycle, no record of these
 * kinds exists, and the goal functions that were there before answer exactly as they did.
 *
 * THE SETTINGS are a list (GOAL_CYCLE_SETTINGS): each has a label, the values allowed and a default. A change is one
 * { key, value }, checked by applyCycleSettingChanges alone. A screen proposes changes that way today; the built-in
 * helper could propose the same shape later, and nothing else would need to change for it.
 */

import { weekStartInstant } from './studentGoals.mjs';
import { shiftWeekKey, weekKeyFor } from './weeklyPathGrade.mjs';

export const GOAL_CYCLES_COLLECTION = 'classGoalCycles';
export const GOAL_CYCLE_SCHEMA_VERSION = 1;

/** The switch. Off: shipped so. Read through goalCyclesOn(), never directly, so a test can stand in for it. */
export const GOAL_CYCLES = Object.freeze({ on: false });
let switchForTest = null;
export const goalCyclesOn = () => (switchForTest || GOAL_CYCLES).on === true;
/** TEST ONLY: stand in for the switch. Returns the function that puts the shipped value back. */
export const standInGoalCyclesForTest = (value) => {
  switchForTest = value && typeof value === 'object' ? { on: value.on === true } : null;
  return () => { switchForTest = null; };
};

const DAY = 24 * 60 * 60 * 1000;

/** Every kind of goal a cycle can offer, in the order a student is shown them (the figures: goalKinds.mjs). */
export const GOAL_KINDS_OFFERED = Object.freeze(['skill', 'onTime', 'pathWeeks', 'testScore']);

/**
 * The settings of a cycle, which its teacher can change. `type`: 'choice' (one of `values`), 'yesNo', or 'set' (one or
 * more of `values`, kept in the list's order).
 */
export const GOAL_CYCLE_SETTINGS = Object.freeze({
  weeks: Object.freeze({
    type: 'choice', values: Object.freeze([2, 3, 4, 5, 6, 9]), default: 4,
    label: 'How many weeks the cycle runs',
    help: 'The cycle ends on a Sunday. Changing this moves the last day of a cycle that is running.',
  }),
  kinds: Object.freeze({
    type: 'set', values: GOAL_KINDS_OFFERED, default: Object.freeze(['skill', 'onTime', 'pathWeeks']),
    label: 'The kinds of goal students may choose',
    help: 'A student picks one goal from the kinds left on. Goals already set keep their kind.',
  }),
  studentMayChangeAlone: Object.freeze({
    type: 'yesNo', default: false,
    label: 'A student may change their goal without you',
    help: 'Off: a goal changes only after you have talked it over and chosen "Set a new goal". On: a student may replace their goal once in a cycle.',
  }),
  reflectionOpensDaysBefore: Object.freeze({
    type: 'choice', values: Object.freeze([0, 3, 7]), default: 3,
    label: 'How many days before the end students may look back',
    help: 'Looking back is how a student closes their goal: what helped, how it went, what comes next.',
  }),
  conferenceNotes: Object.freeze({
    type: 'yesNo', default: true,
    label: 'You may type a short note when you talk with a student',
    help: 'Your note is yours: the student is not shown it. It is deleted with the student\'s record.',
  }),
});

const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const ordered = (values, picked) => values.filter((value) => picked.includes(value));

/** One value, checked against its setting: { ok, value } or { ok: false }. */
const checkedValue = (setting, value) => {
  if (setting.type === 'yesNo') return typeof value === 'boolean' ? { ok: true, value } : { ok: false };
  if (setting.type === 'choice') return setting.values.includes(value) ? { ok: true, value } : { ok: false };
  if (!Array.isArray(value) || !value.length || !value.every((entry) => setting.values.includes(entry))) return { ok: false };
  return { ok: true, value: ordered(setting.values, value) };
};

export const defaultCycleSettings = () => Object.fromEntries(Object.entries(GOAL_CYCLE_SETTINGS)
  .map(([key, setting]) => [key, Array.isArray(setting.default) ? [...setting.default] : setting.default]));

/** The list a screen (or the helper) is given: each setting's key, label, help, type, values and default. */
export const cycleSettingsList = () => Object.entries(GOAL_CYCLE_SETTINGS).map(([key, setting]) => ({
  key,
  label: setting.label,
  help: setting.help,
  type: setting.type,
  ...(setting.values ? { values: [...setting.values] } : {}),
  default: Array.isArray(setting.default) ? [...setting.default] : setting.default,
}));

/** Stored settings as they are read: only listed keys; a missing or broken value reads as its default. */
export const normalizeCycleSettings = (raw) => {
  const settings = defaultCycleSettings();
  if (!raw || typeof raw !== 'object') return settings;
  Object.entries(GOAL_CYCLE_SETTINGS).forEach(([key, setting]) => {
    if (!own(raw, key)) return;
    const value = setting.type === 'set' && Array.isArray(raw[key]) ? raw[key].filter((entry) => setting.values.includes(entry)) : raw[key];
    const checked = checkedValue(setting, value);
    if (checked.ok) settings[key] = checked.value;
  });
  return settings;
};

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Changes proposed to a cycle's settings: [{ key, value }]. All or nothing: { ok: true, settings, changed: [keys] }, or
 * { ok: false, message } and nothing changed. `current` is never altered.
 */
export const applyCycleSettingChanges = (current, changes) => {
  const refuse = (message) => ({ ok: false, message });
  if (!Array.isArray(changes) || !changes.length || changes.length > Object.keys(GOAL_CYCLE_SETTINGS).length) return refuse('Choose a setting to change.');
  const settings = normalizeCycleSettings(current);
  const changed = [];
  for (const change of changes) {
    const key = change && typeof change === 'object' ? change.key : null;
    if (typeof key !== 'string' || !own(GOAL_CYCLE_SETTINGS, key)) return refuse('That is not a goal setting.');
    const checked = checkedValue(GOAL_CYCLE_SETTINGS[key], change.value);
    if (!checked.ok) return refuse(`"${GOAL_CYCLE_SETTINGS[key].label}" cannot be set to that.`);
    if (!same(settings[key], checked.value) && !changed.includes(key)) changed.push(key);
    settings[key] = checked.value;
  }
  return { ok: true, settings, changed };
};

/**
 * A cycle's end: the start of the week after its last whole week. Started on the first three days of a week (Monday to
 * Wednesday), that week is its first; later, the next week is. So a cycle of N weeks runs N weeks, give or take a few
 * days, and its last day is always a Sunday. Ending where a week starts, a skill goal's result is read from whole
 * weeks of the mastery history, as studentGoals.mjs goalVerdict reads it.
 */
export const cycleEndsAt = (startsAt, weeks) => {
  const week = weekKeyFor(startsAt);
  const early = startsAt - weekStartInstant(week) < 3 * DAY;
  return weekStartInstant(shiftWeekKey(week, weeks + (early ? 0 : 1)));
};

export const GOAL_CYCLE_STATUS = Object.freeze({ OPEN: 'open', CLOSED: 'closed' });
export const GOAL_CYCLE_STATE = Object.freeze({ RUNNING: 'running', LOOKING_BACK: 'lookingBack', ENDED: 'ended' });

/** The record of a new cycle. `number` counts the class's cycles from 1. */
export const buildCycleRecord = ({ classId, teacherEmail, number, settings, now }) => {
  const kept = normalizeCycleSettings(settings);
  return {
    schemaVersion: GOAL_CYCLE_SCHEMA_VERSION,
    classId,
    teacherEmail: String(teacherEmail || '').trim().toLowerCase(),
    number,
    settings: kept,
    startsAt: now,
    endsAt: cycleEndsAt(now, kept.weeks),
    status: GOAL_CYCLE_STATUS.OPEN,
    closedAt: null,
    createdAt: now,
    updatedAt: now,
  };
};

/** When a cycle stops: its end, or the moment its teacher closed it if that came first. */
export const cycleStopsAt = (cycle) => (cycle.status === GOAL_CYCLE_STATUS.CLOSED && Number(cycle.closedAt)
  ? Math.min(Number(cycle.closedAt), Number(cycle.endsAt)) : Number(cycle.endsAt));

/** Where a cycle is at `now`: running, open for looking back (its last days), or ended. */
export const cycleState = (cycle, now) => {
  if (cycle.status === GOAL_CYCLE_STATUS.CLOSED || now >= Number(cycle.endsAt)) return GOAL_CYCLE_STATE.ENDED;
  const opens = Number(cycle.endsAt) - normalizeCycleSettings(cycle.settings).reflectionOpensDaysBefore * DAY;
  return now >= opens ? GOAL_CYCLE_STATE.LOOKING_BACK : GOAL_CYCLE_STATE.RUNNING;
};

/** What a student is sent of their class's cycle: never the teacher's address, never the teacher's own settings. */
export const publicCycle = ({ id, cycle, now }) => {
  const settings = normalizeCycleSettings(cycle.settings);
  return {
    id,
    number: cycle.number,
    startsAt: cycle.startsAt,
    endsAt: cycle.endsAt,
    state: cycleState(cycle, now),
    kinds: [...settings.kinds],
    studentMayChangeAlone: settings.studentMayChangeAlone,
  };
};
