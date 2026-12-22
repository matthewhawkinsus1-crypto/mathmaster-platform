/*
 * WHERE THE NEW STUDENT VIEW'S SCREENS MEET TODAY'S (the student view build,
 * slice 3).
 *
 * A student screen of src/app/lazyScreens.js that has a new one draws it
 * through here, inside a folded test of the build's switch, so with the switch
 * off nothing calls this and the build leaves it out. The rules of the shell's
 * slot (studentFrameSlot.js) hold here too: nothing at the top level but plain
 * declarations.
 *
 * The new screens have no way to move around of their own: that is the
 * frame's. So a new screen is drawn only while the frame's chrome is really on
 * the page (<html data-student-view="new">, which the chrome sets while it is
 * mounted). On a device opted in whose chrome is still on its way this waits a
 * moment, marked busy, so the student does not see one screen turn into the
 * other. With no chrome (not opted in, or it could not load, or it failed)
 * the student has today's screen, with its own way around.
 *
 * Plain JS (createElement, no JSX), so a node test can draw it.
 */
import { createElement, useEffect, useState, useSyncExternalStore } from 'react';
import { studentViewOptedIn } from './studentFrameSlot.js';

const FRAME_WAIT_MS = 4000;

const frameIsDrawn = () => typeof document !== 'undefined' && document.documentElement?.dataset?.studentView === 'new';
const watchFrame = (onChange) => {
  if (typeof MutationObserver !== 'function') return () => {};
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-student-view'] });
  return () => observer.disconnect();
};

/** `next` and `today` are the two screens; `props` is what App handed today's, with its `next` (App.jsx). */
export function StudentNextScreen({ next, today, props, waitMs = FRAME_WAIT_MS }) {
  const drawn = useSyncExternalStore(watchFrame, frameIsDrawn, () => false);
  const [waiting, setWaiting] = useState(() => !drawn && studentViewOptedIn(props.next?.student?.id));
  // Once today's screen is drawn it stays for this visit: a screen never changes under a student.
  const [settled, setSettled] = useState(() => !drawn && !waiting);
  useEffect(() => {
    if (!waiting) return undefined;
    if (drawn) { setWaiting(false); return undefined; }
    const timer = setTimeout(() => { setWaiting(false); setSettled(true); }, waitMs);
    return () => clearTimeout(timer);
  }, [waiting, drawn, waitMs]);
  if (drawn && !settled) return createElement(next, props);
  if (waiting) return createElement('div', { 'aria-busy': 'true', 'data-student-screen-opening': '', style: { minHeight: '100vh' } }, createElement('p', { role: 'status', style: { margin: 0, padding: 20 } }, 'Opening…'));
  return today();
}

/**
 * Gives a screen of today's its new one (lazyScreens.js, folded). Home's idle
 * prefetch then fetches the new screen's code as well, on a page that draws
 * the frame.
 */
export function withNextScreen(screen, next) {
  const { prefetch } = screen;
  return Object.assign(screen, { next, prefetch: () => Promise.all([prefetch(), frameIsDrawn() ? next.prefetch() : null]) });
}

/**
 * Home's pair. Unlike the other screens Home is what the student is waiting
 * for, so App asks for its code as soon as sign-in names the student, while
 * their class and work are still being read: the one Home this device will
 * draw, never both.
 */
export function withNextHome(today, next) {
  Object.assign(next, { isHome: true });
  return Object.assign(today, { next, isHome: true, prefetchFor: (studentId) => (studentViewOptedIn(studentId) ? next : today).prefetch() });
}
