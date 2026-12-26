/*
 * FILLING A NEW LESSON WITH A TEACHER'S STARTING VALUES
 * (docs/plans/teacher-settings-design.md, step 1; behind TEACHING_SETTINGS).
 *
 * The values come from functions/shared/teachingSettings.mjs, already
 * combined. This says where each goes in the two places a new lesson begins:
 * Create and Assign's plan, and Assignment Review's draft.
 *
 * ONLY A BOX NOBODY HAS TOUCHED IS FILLED. What was filled last is remembered;
 * a box that no longer holds it was changed by the teacher, and is theirs.
 * Nothing chosen gives today's own objects back.
 *
 * Pure: no React, no Firebase.
 */
import { TODAY } from '../../../functions/shared/teachingSettings.mjs';
import { CREATOR_SECTION_DEFAULTS } from '../../components/teacher/assignmentCreatorPlan.js';
import { defaultAssignmentDateInputs, toLocalDateTimeInput } from './assignmentDateDefaults.js';

const endOfDay = (nowValue, days) => {
  const at = new Date(nowValue);
  at.setDate(at.getDate() + days);
  at.setHours(23, 59, 0, 0);
  return toLocalDateTimeInput(at);
};

/**
 * The values for this lesson. A Test Cycle keeps the usual late date: its
 * Corrections and Retest end then (testCycleAvailability.mjs), so "no late
 * work" would close them on the due date, and a long one months later.
 */
export const startingValuesForLesson = (values, { testCycle = false } = {}) => {
  const lateDays = Math.max(TODAY.lateDays, values.dueDays + 1);
  return !testCycle || values.lateDays === lateDays ? values : { ...values, lateDays };
};

/** The two dates of a lesson made at `nowValue`. No late work is a blank last late day, as it is on a lesson. */
export const startingDateInputs = (values, nowValue = Date.now()) => (values === TODAY
  ? defaultAssignmentDateInputs(nowValue)
  : { dueAt: endOfDay(nowValue, values.dueDays), lateDueAt: values.lateDays === 0 ? '' : endOfDay(nowValue, values.lateDays) });

/** The sections of a new plan. */
export const startingCreatorSections = (values) => (values === TODAY
  ? CREATOR_SECTION_DEFAULTS
  : Object.fromEntries(Object.entries(CREATOR_SECTION_DEFAULTS).map(([role, section]) => [role, {
    ...section, enabled: values[`${role}On`], count: values[`${role}Questions`], mode: values[`${role}Version`],
  }])));

/* Each box: where it is, and the setting that fills it. */
const PLAN_BOXES = Object.freeze(Object.keys(CREATOR_SECTION_DEFAULTS).flatMap((role) => [
  { path: ['sections', role, 'enabled'], setting: `${role}On` },
  { path: ['sections', role, 'count'], setting: `${role}Questions` },
  { path: ['sections', role, 'mode'], setting: `${role}Version` },
]));
const REVIEW_BOXES = Object.freeze([
  { path: ['dueAt'], setting: 'dueDays' },
  { path: ['lateDueAt'], setting: 'lateDays' },
  { path: ['sectionAccessDefaults', 'classwork'], setting: 'classworkDoor', role: 'classwork' },
  { path: ['sectionAccessDefaults', 'practice'], setting: 'practiceDoor', role: 'practice' },
  { path: ['guidedNotesBySection', 'classwork'], setting: 'classworkTips', role: 'classwork' },
  { path: ['guidedNotesBySection', 'practice'], setting: 'practiceTips', role: 'practice' },
  { path: ['warmupMinutesBeforeStart'], setting: 'warmupOpensBefore', role: 'warmup' },
  { path: ['warmupCloseMinutesAfterStart'], setting: 'warmupClosesAfter', role: 'warmup' },
  { path: ['dolMinutesBeforeEnd'], setting: 'exitTicketMinutes', role: 'dol' },
  { path: ['dolCloseMinutesBeforeEnd'], setting: 'exitTicketClosesBefore', role: 'dol' },
]);

const boxValue = ({ setting }, values, dates) => {
  if (setting === 'dueDays') return dates.dueAt;
  if (setting === 'lateDays') return dates.lateDueAt;
  return values[setting];
};
const filling = (boxes, values, nowValue) => {
  const dates = startingDateInputs(values, nowValue);
  return Object.fromEntries(boxes.map((box) => [box.setting, boxValue(box, values, dates)]));
};
/** What each box of a plan, or of a review, starts with. */
export const planFilling = (values) => filling(PLAN_BOXES, values, 0);
export const reviewFilling = (values, nowValue) => filling(REVIEW_BOXES, values, nowValue);

const at = (record, path) => path.reduce((value, key) => value?.[key], record);
const withAt = (record, [key, ...rest], value) => ({ ...record, [key]: rest.length ? withAt(record?.[key], rest, value) : value });

const fill = (boxes, record, last, next) => {
  let filled = record;
  const remembered = { ...last };
  boxes.forEach(({ path, setting }) => {
    const held = at(record, path);
    // A box not on the draft yet (the Warm-Up's close) holds what it was filled with last. A number box holds text once typed in.
    if (held !== undefined && String(held) !== String(last[setting])) return;
    remembered[setting] = next[setting];
    if (held !== next[setting]) filled = withAt(filled, path, next[setting]);
  });
  return { record: filled, last: remembered };
};
/**
 * Fill the boxes the teacher has not changed. `last` is what they were filled
 * with before (planFilling or reviewFilling of TODAY, to begin with). Answers
 * the plan or draft, the same object when nothing changed, and the new `last`.
 */
export const fillPlan = (plan, last, next) => fill(PLAN_BOXES, plan, last, next);
export const fillReview = (draft, last, next) => fill(REVIEW_BOXES, draft, last, next);

/** The settings that filled a box differently from today, where the box still holds it, for the sections the lesson has. */
export const filledSettings = (draft, last, today, roles = []) => REVIEW_BOXES
  .filter(({ path, setting, role }) => (!role || roles.includes(role)) && last[setting] !== today[setting] && String(at(draft, path)) === String(last[setting]))
  .map(({ setting }) => setting);

/** The classes on a lesson that start differently from the first, in the boxes this lesson has. */
export const classesStartingDifferently = (classIds, valuesOf, roles = []) => {
  const [first, ...others] = classIds;
  if (!first) return [];
  const own = valuesOf(first);
  return others.filter((classId) => {
    const values = valuesOf(classId);
    return REVIEW_BOXES.some(({ setting, role }) => (!role || roles.includes(role)) && values[setting] !== own[setting]);
  });
};
