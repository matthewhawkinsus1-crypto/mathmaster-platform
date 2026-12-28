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
 * THE RULES OF THE EARLIEST GIVING ARE THE LESSON'S, AS THEY STOOD THEN. Events
 * come late, twice and out of order (they are retried for days): each is told
 * by its own time, leaves out what a teacher changed after it, and replaces a
 * copy only when it is the earlier one. A class taken off since still gets its
 * copy, for when it is given the lesson again.
 *
 * The lesson's own `district` is not touched, and a class of another district
 * gives a lesson no rules. A lesson or a class that names no district is the one
 * known district's (districtTenancy.mjs accountDistrictId); once a second
 * district is known it is no district's, and gives or gets no rules.
 */
import { FieldPath } from 'firebase-admin/firestore';
import { DistrictTenancyError, accountDistrictId, storedDistrictOf } from './districtTenancy.mjs';
import { LESSON_RULES_FIELD, LESSON_RULES_VERSION, TODAY_RULES, lessonKeepsTodaysRules, lessonRulesInForce } from './lessonRules.mjs';
import { CLASS_TEACHING_SETTINGS, TEACHER_TEACHING_SETTINGS, TEACHING_SETTINGS_CHANGES } from './teachingSettingsStore.mjs';

const classesOf = (assignment) => new Set((Array.isArray(assignment?.assignedClassIds) ? assignment.assignedClassIds : [])
  // An id no document can have would fail the whole event, and the other classes with it.
  .filter((id) => typeof id === 'string' && id.trim() && !id.includes('/') && !/^(\.\.?|__.*__)$/.test(id)));
/** The district of a record that names none: the one known district, or null once a second is known. */
const districtOfNoLabel = () => {
  try {
    return accountDistrictId(null);
  } catch (error) {
    // The districts could not be read just now: the event fails, and is tried again.
    if (error instanceof DistrictTenancyError && error.code !== 'unavailable') return null;
    throw error;
  }
};
const sameDistrict = (one, other) => {
  if (one !== undefined && other !== undefined) return one === other;
  const only = districtOfNoLabel();
  return only !== null && (one ?? only) === only && (other ?? only) === only;
};

/** Which classes a write gave the lesson to, and which it took it from. */
export const classesGivenAndTaken = (before, after) => {
  const had = classesOf(before);
  const has = classesOf(after);
  return { given: [...has].filter((id) => !had.has(id)), taken: [...had].filter((id) => !has.has(id)) };
};

/** One settings record's values as they stood at a moment: what was changed after it is put back, the newest first. */
export const valuesAt = async (transaction, ref, at) => {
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
    const without = (ids) => ids.filter((id) => !Object.hasOwn(held, id) || held[id]?.givenAt > at);
    const copies = [
      ...without(taken).map((classId) => ({ classId, rules: TODAY_RULES })),
      ...(await Promise.all(without(given)
        .map(async (classId) => ({ classId, rules: await rulesOfClass(db, transaction, { classId, lessonDistrict: storedDistrictOf(lesson), at }) }))))
        // Today's rules need no copy, but one from a later giving is not left standing in their place.
        .filter(({ classId, rules }) => rules !== TODAY_RULES || Object.hasOwn(held, classId)),
    ];
    if (!copies.length) return { written: [] };
    transaction.update(ref, ...copies.flatMap(({ classId, rules }) => [
      new FieldPath(LESSON_RULES_FIELD, 'byClassId', classId), { version: LESSON_RULES_VERSION, givenAt: at, rules: { ...rules } },
    ]));
    return { written: copies.map(({ classId }) => classId) };
  });
}
