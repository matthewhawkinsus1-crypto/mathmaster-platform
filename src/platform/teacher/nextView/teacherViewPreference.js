/*
 * "TRY THE NEW TEACHER VIEW": the switch (docs/plans/2026-12-07-teacher-view-
 * redesign.md, section 1).
 *
 * Off by default. Remembered per teacher account on this device: the key
 * carries the teacher's uid, so a second teacher who signs in on the same
 * Chromebook starts on the classic view. It is kept in localStorage because
 * that needs no Firestore rule and no function (the one per-teacher document,
 * teacherPreferences/{uid}, accepts two named fields only).
 *
 * A blocked or full storage only loses the remembered choice: the switch
 * still works for the visit.
 */
export const NEW_TEACHER_VIEW_STORAGE_PREFIX = 'mathmaster:newTeacherView:';

export const newTeacherViewStorageKey = (teacherUid) => {
  const uid = String(teacherUid ?? '').trim();
  return uid ? `${NEW_TEACHER_VIEW_STORAGE_PREFIX}${uid}` : null;
};

const defaultStorage = () => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
};

/** True only when this teacher turned the new view on, on this device. */
export const readNewTeacherView = (teacherUid, storage = defaultStorage()) => {
  const key = newTeacherViewStorageKey(teacherUid);
  if (!key) return false;
  try {
    return storage?.getItem(key) === 'on';
  } catch {
    return false;
  }
};

/** Remember the choice. Off removes the key, so "never chosen" and "off" are the same. */
export const saveNewTeacherView = (teacherUid, on, storage = defaultStorage()) => {
  const key = newTeacherViewStorageKey(teacherUid);
  if (!key) return false;
  try {
    if (on === true) storage?.setItem(key, 'on');
    else storage?.removeItem(key);
    return true;
  } catch {
    return false;
  }
};
