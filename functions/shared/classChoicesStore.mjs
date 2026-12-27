/*
 * ONE CLASS'S PACING, WEEKLY PATH GOAL OR SKILL CHOICES, SAVED BY ITS TEACHER
 * (Q587, the owner's T15). The three live in shared documents that hold every
 * class (settings/classPacing, weeklyPathGoals, skillOverrides), and a browser
 * that saves writes the whole document: any teacher could change any class,
 * and one with an old page put back what a colleague had just changed.
 *
 * Here the class's teacher of record is checked, and only that class's part of
 * the document is changed, in the transaction that read it. What a screen
 * reads is the same document in the same shape.
 */
import { sharedSettingsDocs } from './sharedSettingsDocs.mjs';
import { TeachingSettingsError } from './teachingSettingsStore.mjs';

const fail = (code, message) => { throw new TeachingSettingsError(code, message); };
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const lower = (value) => String(value ?? '').trim().toLowerCase();
const MOST_CHARACTERS = 20_000;
const MOST_SKILLS = 500;
const SKILL_ACTIONS = ['open', 'recommend', 'priority', 'hide'];

const byClass = (stored, classId, value) => {
  const { [classId]: _before, ...others } = isObject(stored?.byClass) ? stored.byClass : {};
  return { ...stored, byClass: value === null ? others : { ...others, [classId]: value } };
};
const oneClass = (value) => (value === null || isObject(value) ? value : fail('invalid-argument', 'That is not something this class can save.'));
const skills = (value, classId) => {
  if (!Array.isArray(value) || value.length > MOST_SKILLS) fail('invalid-argument', 'That is not a list of skill choices.');
  return value.map((entry) => {
    const skillId = typeof entry?.skillId === 'string' ? entry.skillId.trim() : '';
    if (!skillId || !SKILL_ACTIONS.includes(entry.action)) fail('invalid-argument', 'That is not a skill choice.');
    return {
      classId,
      skillId,
      action: entry.action,
      expiresAt: entry.expiresAt ? String(entry.expiresAt) : null,
      note: entry.note ? String(entry.note).slice(0, 200) : '',
      createdAt: String(entry.createdAt || new Date().toISOString()),
    };
  });
};
/** What each kind is kept in, what it may be, and that document with one class changed. */
const KINDS = Object.freeze({
  pacing: { name: 'classPacing', read: oneClass, change: byClass },
  weeklyGoal: { name: 'weeklyPathGoals', read: oneClass, change: byClass },
  skills: {
    name: 'skillOverrides',
    read: skills,
    change: (stored, classId, value) => ({
      ...stored,
      overrides: [...(Array.isArray(stored?.overrides) ? stored.overrides : []).filter((entry) => String(entry?.classId || '') !== classId), ...value],
    }),
  },
});

export const saveClassChoice = async (db, { kind, classId, value, teacher = {} } = {}) => {
  if (typeof kind !== 'string' || !Object.hasOwn(KINDS, kind)) fail('invalid-argument', 'Say what to save.');
  const id = typeof classId === 'string' ? classId.trim() : '';
  if (!id || id.length > 200 || id.includes('/') || /^(\.\.?|__.*__)$/.test(id)) fail('invalid-argument', 'Choose a class.');
  const email = lower(teacher.email);
  if (!email) fail('permission-denied', 'Sign in with your school email to change these.');
  const { name, read, change } = KINDS[kind];
  const kept = read(value === undefined ? null : value, id);
  if (JSON.stringify(kept).length > MOST_CHARACTERS) fail('invalid-argument', 'That is too much to save for one class.');
  await db.runTransaction(async (transaction) => {
    const classSnapshot = await transaction.get(db.collection('classes').doc(id));
    // The same words for a class that is not there: whether it exists is not this caller's to learn.
    if (!classSnapshot.exists || lower(classSnapshot.data()?.teacherOfRecord) !== email) {
      fail('permission-denied', "Only this class's teacher can change its Path, pacing and skills.");
    }
    if (classSnapshot.data()?.status === 'archived') fail('failed-precondition', 'That class is archived. Its settings can no longer be changed.');
    await sharedSettingsDocs(db).txChange(transaction, name, (stored) => change(stored, id, kept));
  });
  return { saved: true };
};
