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

/**
 * Remember the choice, the classic view's too ('off'): it reads as before, and
 * is told apart from "never chosen" if the new view becomes the standard.
 */
export const saveNewTeacherView = (teacherUid, on, storage = defaultStorage()) => {
  const key = newTeacherViewStorageKey(teacherUid);
  if (!key) return false;
  try {
    storage?.setItem(key, on === true ? 'on' : 'off');
    return true;
  } catch {
    if (on === true) return false;
  }
  // A full storage may refuse 'off' and still let the key go: the classic view either way.
  try {
    storage?.removeItem(key);
    return true;
  } catch {
    return false;
  }
};

/*
 * THE WAY BACK WHEN THE NEW VIEW IS BROKEN (review of #750, finding E). The
 * switch back lived only in the new view's own account menu: a new frame
 * that crashed took the switch with it, and the saved choice crashed it
 * again on every reload.
 *
 *   ?classic=1   in the address turns the new view off for this teacher on
 *                this device, before anything of it is drawn;
 *   the new view's error boundary (app/teacher/NewViewBoundary.js) offers
 *                "Back to the classic view", which saves that choice.
 *
 * The boundary is fetched with the new view's screens, so it reaches the
 * workspace's switch through here: the switch says how to turn itself off
 * (onLeaveNewTeacherView), and the boundary's button calls leaveNewTeacherView.
 */
let leave = null;
export const onLeaveNewTeacherView = (run) => {
  leave = typeof run === 'function' ? run : null;
  return () => { if (leave === run) leave = null; };
};
export const leaveNewTeacherView = () => { if (leave) leave(); };

export const classicViewRequested = (search) => /(^|[?&])classic(=(?!0|false|off|no)[^&]*)?(&|$)/i.test(String(search ?? ''));

const currentSearch = () => {
  try {
    return typeof window !== 'undefined' ? window.location.search : '';
  } catch {
    return '';
  }
};

/** The address's query without its `classic` parameter: '?a=1&classic=1' is '?a=1', '?classic=1' is ''. */
export const withoutClassic = (search) => String(search ?? '').replace(/([?&])classic(=[^&]*)?(&|$)/i, (_match, lead, _value, tail) => (tail ? lead : ''));

const replaceSearch = (search) => {
  try {
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${search}${window.location.hash}`);
  } catch { /* no address to tidy (a test, a blocked history): the choice is cleared all the same */ }
};

/**
 * What the workspace starts from: the saved choice, unless the address asks
 * for the classic view (which also clears it). Once it has been applied to
 * this teacher the parameter is taken out of the address (`replace`): left
 * there, every reload cleared the choice again, so the new view could not be
 * turned back on for longer than a visit.
 */
export const startingNewTeacherView = (teacherUid, { search = currentSearch(), storage = defaultStorage(), replace = replaceSearch } = {}) => {
  if (classicViewRequested(search)) {
    // Not applied yet when no teacher is known (no key to clear): the parameter stays until one is.
    if (saveNewTeacherView(teacherUid, false, storage)) replace(withoutClassic(search));
    return false;
  }
  return readNewTeacherView(teacherUid, storage);
};
