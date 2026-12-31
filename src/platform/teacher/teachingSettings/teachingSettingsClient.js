/*
 * TEACHER SETTINGS: THE CALLABLE, AND WHAT THE SCREENS READ
 * (functions/teachingSettingsFunctions.js; behind TEACHING_SETTINGS).
 *
 * No browser reads these records from the database (firestore.rules): the
 * callable answers the caller's own choices, and those of the classes asked
 * about that they teach.
 */
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../../firebase.js';
import { TODAY, resolveTeachingSettings } from '../../../../functions/shared/teachingSettings.mjs';

const call = async (payload) => (await httpsCallable(functions, 'teachingSettings')(payload)).data || {};

/** The teacher's classes that are still going. */
export const currentClasses = (classes) => (Array.isArray(classes) ? classes : []).filter((entry) => entry?.classId && entry.status !== 'archived');
export const className = (entry) => (entry ? entry.name || entry.period || 'This class' : '');

export const openTeachingSettings = (classes) => call({ action: 'open', classIds: currentClasses(classes).map((entry) => entry.classId) });
export const listTeachingSettingsChanges = ({ level, classId = null }) => call({ action: 'changes', level, classId });
export const saveTeachingSettings = ({ level, classId = null, values, baseRevision }) => call({ action: 'save', level, classId, values, baseRevision });
/** Step 6, behind TEACHING_SETTINGS_AI: a teacher's words become a list of changes, and nothing is saved ... */
export const proposeTeachingSettings = async (words) => (await httpsCallable(functions, 'proposeTeachingSettings', { timeout: 95_000 })({ words })).data || {};
/** ... until the teacher presses the button: every class named changes, or none does. */
export const saveProposedTeachingSettings = ({ targets, teacherRevision, values }) => call({ action: 'saveProposed', targets, teacherRevision, values });
export const undoTeachingSettings = ({ level, classId = null, changeId }) => call({ action: 'undo', level, classId, changeId });

/**
 * What a new lesson starts with: for one class, or for no class yet (null). A
 * class the server left out is another teacher's: this teacher's choices do
 * not reach it.
 */
export const startingValuesFor = (settings, classId = null) => {
  if (!classId) return resolveTeachingSettings({ teacher: settings.teacher?.values });
  const own = settings.classes?.[classId];
  return own ? resolveTeachingSettings({ class: own.values, teacher: settings.teacher?.values }) : TODAY;
};

/** Lessons given to a class after a change was made: they keep what they started with. */
export const lessonsGivenSince = (assignments, classIds, at) => {
  const since = Date.parse(at);
  const ids = new Set(classIds);
  const millis = (value) => (typeof value?.toMillis === 'function' ? value.toMillis() : new Date(value ?? NaN).getTime());
  return (Array.isArray(assignments) ? assignments : [])
    .filter((lesson) => (lesson?.assignedClassIds || []).some((id) => ids.has(id)) && millis(lesson.createdAt) > since).length;
};
