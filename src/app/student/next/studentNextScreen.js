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
 * other. When the chrome's code is already here (App's sign-in step waits for
 * it, withNextHome) the two are drawn together, with no such moment. With no
 * chrome (not opted in, or it could not load, or it failed) the student has
 * today's screen, with its own way around.
 *
 * Plain JS (createElement, no JSX), so a node test can draw it.
 */
import { createElement, useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { loadStudentFrame, studentFrameIsHere, studentViewMayBeNext, studentViewOptedIn } from './studentFrameSlot.js';

const FRAME_WAIT_MS = 4000;

/** Sign-in waits for the new view's code no longer than a screen waits for its frame: a slow file never holds a student out. */
export const withinFrameWait = (ready, waitMs = FRAME_WAIT_MS) => {
  let timer = null;
  const limit = new Promise((done) => { timer = setTimeout(done, waitMs); });
  return Promise.race([ready, limit]).finally(() => clearTimeout(timer));
};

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
  // The chrome's code is here, so it is drawn in this same draw, just above: no wait. Looked at before the page is
  // painted: if it could not draw after all, the student has today's screen, as below.
  const [together, setTogether] = useState(() => waiting && studentFrameIsHere());
  useLayoutEffect(() => {
    if (!together) return;
    // Only then: a state change here is a whole redraw of the app before the student sees anything.
    if (!frameIsDrawn()) { setTogether(false); setWaiting(false); setSettled(true); }
  }, [together]);
  const screen = useMemo(() => createElement(next, props), [next, props]);
  useEffect(() => {
    if (!waiting) return undefined;
    if (drawn) { setWaiting(false); setTogether(false); return undefined; }
    const timer = setTimeout(() => { setWaiting(false); setSettled(true); }, waitMs);
    return () => clearTimeout(timer);
  }, [waiting, drawn, waitMs]);
  const opening = createElement('div', { 'aria-busy': 'true', 'data-student-screen-opening': '', style: { minHeight: '100vh' } }, createElement('p', { role: 'status', style: { margin: 0, padding: 20 } }, 'Opening…'));
  // The page was opened at another place's address, which App opens in a moment (`next.arriving`): Home is not drawn on
  // the way there, and asks for nothing.
  if ((drawn || together) && !settled) return props.next?.arriving ? opening : screen;
  if (waiting) return opening;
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
 * for, so App asks for its code as soon as sign-in names the student, beside
 * their record, and sign-in waits for it (withinFrameWait): the one Home this
 * device will draw, never both, and the frame with the new one. What only
 * today's Home reads, App works out when today's is drawn (`next.forToday`).
 */
export function withNextHome(today, next) {
  const { prefetch } = today;
  const prefetchNew = () => Promise.all([loadStudentFrame().catch(() => { /* the slot asks again, and says so */ }), next.prefetch()]);
  const here = new Set();
  Object.assign(next, { isHome: true });
  return Object.assign(today, {
    next,
    isHome: true,
    // Before anyone's sign-in is read, on a device that may be about to open the new view.
    prefetchEarly: () => { if (studentViewMayBeNext()) prefetchNew(); },
    // Nothing to wait for once it is here: a second sign-in on the page (another account, a refreshed session) then
    // makes its state changes together, as today.
    prefetchFor: (studentId) => {
      const load = studentViewOptedIn(studentId) ? prefetchNew : prefetch;
      return here.has(load) ? null : withinFrameWait(load().then(() => { here.add(load); }));
    },
    forToday: (props) => ({ ...props, recommended: { ...props.recommended, ...props.next?.forToday?.() } }),
  });
}
