/*
 * FULL SCREEN IN THE NEW STUDENT VIEW (docs/plans/2026-12-14-student-view-design.md,
 * "Full screen"; the owner's answer 6; the build's slice 1c).
 *
 * Read only by the new view's later files, so with the build's switch off
 * nothing imports this.
 *
 * - Only when the student presses it, then remembered on that device, per
 *   student. A browser goes full screen only on a press, so a remembered
 *   choice is taken up on the student's first press after the page loads.
 * - It is asked of the whole page (document.documentElement), never of the
 *   frame's own element: a dialog or a timer outside an element that is full
 *   screen is not drawn.
 * - Leaving by the button or by Esc forgets the choice. Leaving because the
 *   student logs out does not: they did not ask for that.
 * - Never during a secure exam: that screen has its own locked full screen
 *   (SecureExamContainer.jsx). While one is in progress this asks for
 *   nothing, and what the exam's full screen does changes no saved choice.
 * - A browser that has no full screen gets no button; the page still uses the
 *   whole window. One that refuses a press (a district's device policy) keeps
 *   it: a button that goes away when pressed drops the student's focus. The
 *   top bar's says so in words, and the next press asks again.
 * - THE ONE OWNER of full screen in the new view: the top bar's button and the
 *   question's (slice 5) both use this hook, so there is one saved choice, and
 *   what one of them asked for the other can end.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export const STUDENT_FULL_SCREEN_STORAGE_PREFIX = 'mathmaster:studentView:fullScreen:';

const keyFor = (studentId) => {
  const id = String(studentId ?? '').trim();
  return id ? `${STUDENT_FULL_SCREEN_STORAGE_PREFIX}${id}` : null;
};

const defaultStorage = () => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
};

export const readStudentFullScreen = (studentId, storage = defaultStorage()) => {
  const key = keyFor(studentId);
  if (!key) return false;
  try {
    return storage?.getItem(key) === 'on';
  } catch {
    return false;
  }
};

export const saveStudentFullScreen = (studentId, on, storage = defaultStorage()) => {
  const key = keyFor(studentId);
  if (!key) return;
  try {
    if (on === true) storage?.setItem(key, 'on');
    else storage?.removeItem(key);
  } catch { /* blocked storage: the choice lasts this page only */ }
};

const page = () => (typeof document !== 'undefined' ? document : null);
export const fullScreenOffered = (doc = page()) => Boolean(doc && doc.fullscreenEnabled === true && typeof doc.documentElement?.requestFullscreen === 'function');
const isFullScreen = () => Boolean(page()?.fullscreenElement);

// Keys that are not a press of anything: Escape means "leave", and a browser does not count the others as a press.
const NOT_A_PRESS = new Set(['Escape', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab']);

// This file asked for the full screen the page is in, so leaving it is the student's choice to save. Kept here and not in
// each caller: Up in the top bar must keep the choice made on the question's button.
let ours = false;
// A press that two callers hear asks the browser once.
let entering = null;

/**
 * { offered, on, toggle, leave }
 *
 * `blocked`: a secure exam is in progress. `leave({ keep })` leaves full
 * screen; with `keep` the saved choice stays. `toggle` answers false when the
 * browser refused.
 */
export const useStudentFullScreen = ({ studentId = null, blocked = false } = {}) => {
  const [on, setOn] = useState(isFullScreen);
  const blockedRef = useRef(blocked);
  blockedRef.current = blocked;
  if (blocked) ours = false;

  const enter = useCallback(() => {
    const doc = page();
    if (!fullScreenOffered(doc) || blockedRef.current) return Promise.resolve(false);
    entering ??= (async () => {
      try {
        await doc.documentElement.requestFullscreen();
        ours = !blockedRef.current;
        return true;
      } catch {
        return false;
      } finally {
        entering = null;
      }
    })();
    return entering;
  }, []);

  const leave = useCallback(({ keep = false } = {}) => {
    const doc = page();
    if (!doc?.fullscreenElement) return;
    if (keep) ours = false;
    doc.exitFullscreen?.()?.catch?.(() => { /* already left */ });
  }, []);

  const toggle = useCallback(async () => {
    if (isFullScreen()) {
      ours = false;
      saveStudentFullScreen(studentId, false);
      leave();
      return true;
    }
    if (await enter()) {
      saveStudentFullScreen(studentId, true);
      return true;
    }
    return blockedRef.current;
  }, [enter, leave, studentId]);

  useEffect(() => {
    const doc = page();
    if (!doc) return undefined;
    const changed = () => {
      const now = isFullScreen();
      setOn(now);
      if (now || !ours) return;
      ours = false;
      saveStudentFullScreen(studentId, false);
    };
    doc.addEventListener('fullscreenchange', changed);
    return () => doc.removeEventListener('fullscreenchange', changed);
  }, [studentId]);

  // A remembered choice, taken up once, on the first press.
  useEffect(() => {
    const doc = page();
    if (!doc || blocked || !fullScreenOffered(doc) || isFullScreen() || !readStudentFullScreen(studentId)) return undefined;
    const stop = () => {
      doc.removeEventListener('click', press, true);
      doc.removeEventListener('keydown', press, true);
    };
    const press = (event) => {
      if (event.type === 'keydown' && NOT_A_PRESS.has(event.key)) return;
      stop();
      // The full-screen button answers its own press.
      if (event.target?.closest?.('[data-student-full-screen]')) return;
      if (!isFullScreen()) enter();
    };
    doc.addEventListener('click', press, true);
    doc.addEventListener('keydown', press, true);
    return stop;
  }, [blocked, enter, studentId]);

  return { offered: fullScreenOffered() && !blocked, on, toggle, leave };
};
