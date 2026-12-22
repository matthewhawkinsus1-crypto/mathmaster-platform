/*
 * "HIDE GRADE", ONCE FOR EVERY SCREEN OF THE NEW STUDENT VIEW (the owner's
 * answer 1 on the design: "hidden once, hidden everywhere"; the build's 2b).
 *
 * Read only by the new view's later files, so with the build's switch off
 * nothing imports this.
 *
 * Kept in memory for the visit and by student: a reload shows the grades
 * again, as today's screen does, and the next student on a shared Chromebook
 * starts with their own. Whether it should survive a reload is an open
 * question to the owner (the design check, section 9, question 2); nothing is
 * written to the device until that is answered.
 */
import { useCallback, useSyncExternalStore } from 'react';

let hiddenFor = null;
const listeners = new Set();
const subscribe = (listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const idOf = (studentId) => String(studentId ?? '').trim();

export const gradesHiddenFor = (studentId) => hiddenFor !== null && hiddenFor === idOf(studentId);

export const setGradesHidden = (studentId, hidden) => {
  hiddenFor = hidden ? idOf(studentId) : null;
  listeners.forEach((listener) => listener());
};

/** `[hidden, toggle]` for this student, the same on every screen that asks. */
export const useGradesHidden = (studentId) => {
  const hidden = useSyncExternalStore(subscribe, () => gradesHiddenFor(studentId), () => false);
  const toggle = useCallback(() => setGradesHidden(studentId, !gradesHiddenFor(studentId)), [studentId]);
  return [hidden, toggle];
};
