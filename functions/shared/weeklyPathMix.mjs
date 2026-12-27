/*
 * THE MIX OF ONE WEEK'S PATH GRADE (docs/plans/teacher-settings-design.md,
 * step 3; the owner's yes: Q601): how much is for finishing, and the rest, at
 * most half, for how well the student does. Written on the week when the server
 * freezes it (functions/lib/weeklyPathFreezeInputs.js), so a week in progress
 * and a week already graded never move.
 *
 * THE CHOICE AS IT STOOD WHEN THE WEEK BEGAN: students open the same week on
 * different days, and one class's week is graded one way.
 */
import { zonedInstant } from './instructionalCalendar.mjs';
import { CLASS_TEACHING_SETTINGS, TEACHER_TEACHING_SETTINGS } from './teachingSettingsStore.mjs';
import { valuesAt } from './lessonRulesStore.mjs';
import { TODAY, combineTeachingSettings } from './teachingSettings.mjs';
import { classRulesOn } from './teachingSettingsSwitch.mjs';
import { WEEK_TIME_ZONE } from './weeklyPathGrade.mjs';

/** `{ completionWeight }` for a class that chose another mix, or null for today's. */
export const weeklyPathMixAt = async (db, { classId, teacher, weekKey } = {}) => {
  if (!classRulesOn() || !classId || !/^\d{4}-\d{2}-\d{2}$/.test(String(weekKey || ''))) return null;
  const [year, month, day] = weekKey.split('-').map(Number);
  const began = new Date(zonedInstant({ year, month, day }, WEEK_TIME_ZONE)).toISOString();
  const email = String(teacher || '').trim().toLowerCase();
  const reader = { get: (ref) => ref.get() };
  const [classValues, teacherValues] = await Promise.all([
    valuesAt(reader, db.collection(CLASS_TEACHING_SETTINGS).doc(classId), began),
    email && !email.includes('/') ? valuesAt(reader, db.collection(TEACHER_TEACHING_SETTINGS).doc(email), began) : null,
  ]);
  const { weeklyPathFinishing } = combineTeachingSettings({ class: classValues, teacher: teacherValues });
  return weeklyPathFinishing === TODAY.weeklyPathFinishing ? null : { completionWeight: weeklyPathFinishing / 100 };
};
