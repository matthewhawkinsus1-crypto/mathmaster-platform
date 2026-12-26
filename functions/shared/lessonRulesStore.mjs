/*
 * WRITING A CLASS'S RULES ONTO A LESSON GIVEN TO IT (lessonRules.mjs).
 *
 * Asked after every write of an assignment (functions/teachingSettingsFunctions.js,
 * writeLessonRules). Browsers give lessons to classes by writing the assignment
 * themselves, so the copy is written just after.
 *
 *   A class was added          its rules now, unless they are today's: then nothing
 *   A class was taken off      today's rules, if it had no copy. Given to it
 *                              again later, the lesson keeps the rules its
 *                              work was done under
 *   Anything else              nothing, and nothing is read
 *
 * A COPY IS WRITTEN ONCE, AS THE RULES STOOD WHEN THE LESSON WAS GIVEN. One that
 * is there is never replaced, and an event delivered late (they are retried for
 * days) leaves out what a teacher changed after it.
 *
 * The lesson's own `district` is not touched, and a class of another district
 * gives a lesson no rules.
 */
import { FieldPath } from 'firebase-admin/firestore';
import { storedDistrictOf } from './districtTenancy.mjs';
import { LESSON_RULES_FIELD, LESSON_RULES_VERSION, TODAY_RULES, lessonKeepsTodaysRules, lessonRulesInForce } from './lessonRules.mjs';
import { CLASS_TEACHING_SETTINGS, TEACHER_TEACHING_SETTINGS, TEACHING_SETTINGS_CHANGES } from './teachingSettingsStore.mjs';

const classesOf = (assignment) => new Set((Array.isArray(assignment?.assignedClassIds) ? assignment.assignedClassIds : [])
  .filter((id) => typeof id === 'string' && id.trim() && !id.includes('/')));
const sameDistrict = (one, other) => one === undefined || other === undefined || one === other;

/** Which classes a write gave the lesson to, and which it took it from. */
export const classesGivenAndTaken = (before, after) => {
  const had = classesOf(before);
  const has = classesOf(after);
  return { given: [...has].filter((id) => !had.has(id)), taken: [...had].filter((id) => !has.has(id)) };
};

/** One settings record's values as they stood at a moment: what was changed after it is put back, the newest first. */
const valuesAt = async (transaction, ref, at) => {
  const snapshot = await transaction.get(ref);
  const record = snapshot.exists ? snapshot.data() || {} : {};
  if (!record.updatedAt || record.updatedAt <= at) return record.values;
  const later = await transaction.get(ref.collection(TEACHING_SETTINGS_CHANGES).where('at', '>', at));
  const values = { ...record.values };
  later.docs.map((entry) => entry.data()).sort((one, other) => other.revision - one.revision)
    .forEach(({ changes = [] }) => changes.forEach(({ id, from }) => { if (from === null) delete values[id]; else values[id] = from; }));
  return values;
};

const rulesOfClass = async (db, transaction, { classId, lessonDistrict, at }) => {
  const classSnapshot = await transaction.get(db.collection('classes').doc(classId));
  if (!classSnapshot.exists || !sameDistrict(storedDistrictOf(classSnapshot), lessonDistrict)) return TODAY_RULES;
  const teacher = String(classSnapshot.data()?.teacherOfRecord || '').trim().toLowerCase();
  const [classValues, teacherValues] = await Promise.all([
    valuesAt(transaction, db.collection(CLASS_TEACHING_SETTINGS).doc(classId), at),
    teacher && !teacher.includes('/') ? valuesAt(transaction, db.collection(TEACHER_TEACHING_SETTINGS).doc(teacher), at) : null,
  ]);
  return lessonRulesInForce({ classValues, teacherValues });
};

/** `before` and `after` are the assignment's data as the event tells it (null when there was none), `givenAt` the event's own time. */
export async function writeLessonRules(db, { assignmentId, before = null, after = null, givenAt } = {}) {
  if (!assignmentId || !after) return { written: [] };
  const { given, taken } = classesGivenAndTaken(before, after);
  if (!given.length && !taken.length) return { written: [] };
  const at = new Date(givenAt).toISOString();
  const ref = db.collection('assignments').doc(assignmentId);
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists) return { written: [] };
    const lesson = snapshot.data() || {};
    if (lessonKeepsTodaysRules(lesson)) return { written: [] };
    const held = lesson[LESSON_RULES_FIELD]?.byClassId || {};
    const has = classesOf(lesson);
    const without = (ids) => ids.filter((id) => !Object.hasOwn(held, id));
    const copies = [
      ...without(taken).map((classId) => ({ classId, rules: TODAY_RULES })),
      // Taken off again since: nothing to say about it.
      ...(await Promise.all(without(given).filter((id) => has.has(id))
        .map(async (classId) => ({ classId, rules: await rulesOfClass(db, transaction, { classId, lessonDistrict: storedDistrictOf(lesson), at }) }))))
        .filter(({ rules }) => rules !== TODAY_RULES),
    ];
    if (!copies.length) return { written: [] };
    transaction.update(ref, ...copies.flatMap(({ classId, rules }) => [
      new FieldPath(LESSON_RULES_FIELD, 'byClassId', classId), { version: LESSON_RULES_VERSION, givenAt: at, rules: { ...rules } },
    ]));
    return { written: copies.map(({ classId }) => classId) };
  });
}
