/*
 * WHICH GOOGLE CLASSROOM TOPIC A POST LANDS IN.
 *
 * Classroom's Classwork page is organised by topic ("module section"), and
 * every MathMaster post used to land in a topic named after the assignment's
 * library folder — "Module 2 • Topic 2". That groups a unit well, but a
 * student looking for "the assignment from Tuesday" has to open every module.
 * A teacher can now choose to name topics by week instead:
 *
 *   module      Module 2 • Topic 2                       (the folder; unchanged default)
 *   week        Week of Nov 16 – 20
 *   weekModule  Week of Nov 16 – 20 • Module 2 • Topic 2
 *
 * THE WEEK IS THE WEEK STUDENTS FIRST SEE THE POST: a scheduled release
 * (`releaseAt`) when there is one, otherwise the moment it is published. That
 * is the week a student remembers doing the work, and it never changes after
 * posting — a due date can move, and a topic picked from it would leave the
 * post filed under the wrong week (the Classroom patch MathMaster uses cannot
 * move a post between topics).
 *
 * A week is named for its school days, Monday to Friday ("Week of Nov 16 –
 * 20", "Week of Nov 30 – Dec 4": the owner's choice, 2026-12-18, classroom
 * faults CF3); a Saturday or Sunday belongs to the week just ended. Weeks
 * start on Monday, as the weekly Math Path week does
 * (functions/shared/weeklyPathGrade.mjs weekKeyFor), and the day is read in
 * the DISTRICT's time zone (districtSetting('timeZone'), from the district
 * profile), not the device's: a Sunday 11 pm release is Sunday to the class,
 * whatever UTC or a travelling laptop says. The name and the matching of an
 * existing topic are functions/shared/classroomWeekTopic.mjs, which the
 * server's ensureTopic uses too, so a course that already has "Week of Nov
 * 16" (the name before CF3) files into it rather than getting a second topic
 * for the same week.
 *
 * Topic ORDER is Classroom's, not MathMaster's: nothing here sends a position.
 * What decides it is not confirmed in this repo (see the plan, fault 5).
 *
 * The choice is the teacher's, kept in teacherPreferences/{uid} so it follows
 * them from device to device (teacherTopicStyle.js, TT07), with this browser's
 * copy (localStorage) as what the screen shows first and what a publish falls
 * back to when the saved one cannot be read. It changes only the topic NAME
 * sent with a publish, which the teacher can still edit by hand in Classroom
 * Manager. Nothing about grading, the publication record or duplicate
 * protection reads it.
 */

import { schoolWeekDays, schoolWeekTopicName } from '../../../functions/shared/classroomWeekTopic.mjs';
import { districtSetting } from '../district/districtSettings.js';

export const CLASSROOM_TOPIC_STYLES = Object.freeze(['module', 'week', 'weekModule']);
export const DEFAULT_CLASSROOM_TOPIC_STYLE = 'module';
export const CLASSROOM_TOPIC_STYLE_STORAGE_KEY = 'mathmaster:classroomTopicStyle';

export const CLASSROOM_TOPIC_STYLE_OPTIONS = Object.freeze([
  Object.freeze({ id: 'module', label: 'By module (from the library folder)' }),
  Object.freeze({ id: 'week', label: 'By week — “Week of Nov 16 – 20”' }),
  Object.freeze({ id: 'weekModule', label: 'By week and module — “Week of Nov 16 – 20 • Module 2 • Topic 2”' }),
]);

const clean = (value) => String(value ?? '').trim();

export const normalizeClassroomTopicStyle = (value) => (
  CLASSROOM_TOPIC_STYLES.includes(value) ? value : DEFAULT_CLASSROOM_TOPIC_STYLE
);

/** A date from the shapes assignments carry: ISO string, millis, Date, Firestore Timestamp. */
export const classroomDateValue = (value) => {
  if (value == null || value === '') return null;
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value : null;
  if (typeof value?.toDate === 'function') return classroomDateValue(value.toDate());
  if (typeof value?.seconds === 'number') return new Date(value.seconds * 1000);
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
};

/** The Monday (a UTC calendar date) that starts `date`'s week, read in the district's time zone. */
export const classroomWeekStart = (date, { timeZone = districtSetting('timeZone') } = {}) => {
  const day = classroomDateValue(date);
  return day ? schoolWeekDays(day, timeZone)?.monday || null : null;
};

/** "Week of Nov 16 – 20" for any moment in that week, read in the district's time zone. */
export const weekOfTopicLabel = (date, { timeZone = districtSetting('timeZone') } = {}) => {
  const day = classroomDateValue(date);
  return day ? schoolWeekTopicName(day, timeZone) : '';
};

/** The moment students first see the post: its scheduled release, else now. */
export const classroomPostWeekDate = (assignment = {}, now = new Date()) => (
  classroomDateValue(assignment?.releaseAt) || classroomDateValue(now) || new Date()
);

/**
 * The topic name to publish with.
 *
 *   moduleTopic  the folder-derived name the teacher would otherwise get
 *                (classroomPackage.topic.name, or suggestClassroomTopic)
 */
export const classroomTopicNameFor = ({ style, moduleTopic = '', assignment = {}, now = new Date() } = {}) => {
  const resolved = normalizeClassroomTopicStyle(style);
  const module = clean(moduleTopic);
  if (resolved === 'module') return module;
  const week = weekOfTopicLabel(classroomPostWeekDate(assignment, now));
  if (resolved === 'week') return week;
  return module ? `${week} • ${module}` : week;
};

const storage = () => {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
};

export const readClassroomTopicStyle = () => {
  try {
    return normalizeClassroomTopicStyle(storage()?.getItem(CLASSROOM_TOPIC_STYLE_STORAGE_KEY));
  } catch {
    return DEFAULT_CLASSROOM_TOPIC_STYLE;
  }
};

/** This browser's own choice, or null when none was ever made here (unlike the read above, which falls back to the default). */
export const storedClassroomTopicStyle = () => {
  try {
    const stored = storage()?.getItem(CLASSROOM_TOPIC_STYLE_STORAGE_KEY);
    return CLASSROOM_TOPIC_STYLES.includes(stored) ? stored : null;
  } catch {
    return null;
  }
};

export const saveClassroomTopicStyle = (style) => {
  try {
    storage()?.setItem(CLASSROOM_TOPIC_STYLE_STORAGE_KEY, normalizeClassroomTopicStyle(style));
  } catch {
    // A blocked or full storage only loses the remembered choice.
  }
};

/**
 * The topic an automatic publish uses: the assignment's own folder topic,
 * renamed by the teacher's saved style. With no folder topic and the module
 * style there is no topic, exactly as before.
 */
export const automaticClassroomTopicName = (assignment = {}, { style = readClassroomTopicStyle(), now = new Date() } = {}) => (
  classroomTopicNameFor({ style, moduleTopic: assignment?.classroomPackage?.topic?.name, assignment, now })
);
