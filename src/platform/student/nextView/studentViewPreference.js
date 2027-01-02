/*
 * EVERY STUDENT HAS THE NEW STUDENT VIEW, UNLESS IT WAS TURNED OFF ON THIS DEVICE.
 *
 * Read only while the build's switch is on (globalThis.__NEW_STUDENT_VIEW__,
 * src/platform/student/newStudentViewSwitch.js): the student shell's one
 * folded call reaches it (studentViewOptedIn in
 * src/app/student/next/studentFrameSlot.js), so with the switch off nothing
 * calls it and the build leaves it out.
 *
 * It is the teacher view's pattern (teacherViewPreference.js): remembered per
 * student on this device, in localStorage, because that needs no Firestore
 * rule and no function. The key carries the student's id, so a second student
 * on the same Chromebook is not taken back to today's view by the first one's
 * choice. Blocked or full storage reads as "on", as for a new device.
 *
 * It is changed by a person who has the link, not chosen by the student:
 *
 *   ?classic=1         gives this student today's view on this device (and
 *                      wins when both are there);
 *   ?studentView=new   gives the new view back.
 *
 * The link is read on the load it is opened on, by the first load's own code:
 * a device on today's view never fetches the new view's later files, so
 * the link cannot be read there. Once applied for a known student, the
 * parameter is taken out of the address, so a reload reads the saved value.
 */
export const NEW_STUDENT_VIEW_STORAGE_PREFIX = 'mathmaster:newStudentView:';

export const newStudentViewStorageKey = (studentId) => {
  const id = String(studentId ?? '').trim();
  return id ? `${NEW_STUDENT_VIEW_STORAGE_PREFIX}${id}` : null;
};

const defaultStorage = () => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
};

/** True unless this device was sent back to today's view for this student. */
export const readNewStudentView = (studentId, storage = defaultStorage()) => {
  const key = newStudentViewStorageKey(studentId);
  if (!key) return false;
  try {
    return storage?.getItem(key) !== 'off';
  } catch {
    return true;
  }
};

/** The new view (on), or back to today's. Both are written: no key means a device that has not opened it yet. */
export const saveNewStudentView = (studentId, on, storage = defaultStorage()) => {
  const key = newStudentViewStorageKey(studentId);
  if (!key) return false;
  try {
    storage?.setItem(key, on === true ? 'on' : 'off');
    return true;
  } catch {
    return false;
  }
};

const CLASSIC = /(^|[?&])classic(=(?!0|false|off|no)[^&]*)?(&|$)/i;
const NEW_VIEW = /(^|[?&])studentView=new(&|$)/i;

/** What the address asks of this device: 'off' (?classic=1), 'on' (?studentView=new), or null. */
export const studentViewLinkRequest = (search) => {
  const text = String(search ?? '');
  if (CLASSIC.test(text)) return 'off';
  if (NEW_VIEW.test(text)) return 'on';
  return null;
};

/** The address's query without `classic` and `studentView`: '?a=1&studentView=new' is '?a=1'. */
export const withoutStudentViewLink = (search) => {
  const kept = String(search ?? '').replace(/^\?/, '').split('&')
    .filter((part) => part && !/^(classic|studentView)(=|$)/i.test(part));
  return kept.length ? `?${kept.join('&')}` : '';
};

const currentSearch = () => {
  try {
    return typeof window !== 'undefined' ? window.location.search : '';
  } catch {
    return '';
  }
};

const replaceSearch = (search) => {
  try {
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${search}${window.location.hash}`);
  } catch { /* no address to tidy (a test, a blocked history): the choice is saved all the same */ }
};

/**
 * Whether this page load draws the new view for this student: the link,
 * applied and taken out of the address, else the saved value. With no
 * student known the link is left where it is, for when one is.
 */
export const startingNewStudentView = (studentId, { search = currentSearch(), storage = defaultStorage(), replace = replaceSearch } = {}) => {
  const asked = studentViewLinkRequest(search);
  if (asked && saveNewStudentView(studentId, asked === 'on', storage)) replace(withoutStudentViewLink(search));
  if (asked === 'off') return false;
  if (asked === 'on' && newStudentViewStorageKey(studentId)) return true;
  const on = readNewStudentView(studentId, storage);
  // Written the first time, so that this device asks for the files early from now on (studentViewMayOpen).
  if (on) saveNewStudentView(studentId, true, storage);
  return on;
};

/** Whether this device may be about to open the new view, before anyone's sign-in is read: the link asks, or a student here has had it. A teacher's own computer never asks. */
export const studentViewMayOpen = ({ search = currentSearch(), storage = defaultStorage() } = {}) => {
  const asked = studentViewLinkRequest(search);
  if (asked) return asked === 'on';
  try {
    return Array.from({ length: storage?.length || 0 }, (_, index) => storage.key(index)).some((key) => key?.startsWith(NEW_STUDENT_VIEW_STORAGE_PREFIX) && storage.getItem?.(key) !== 'off');
  } catch {
    return false;
  }
};
