/*
 * WHO IS SIGNED IN, AND THE WAY TO LOG OUT, FOR WHAT IS DRAWN IN THE FRAME'S
 * PLACE (the student view build). In a short window the open question's strip
 * stands in for the rail and the bars, so its More has Log Out too
 * (StudentLogOut, StudentFrameParts.jsx), with the frame's own rules: it asks
 * first while work is unsent, and leaves full screen.
 *
 * `{ name, onLogout, logoutRisk }`, or null while the frame is not drawn: a
 * secure exam has no Log Out of ours.
 *
 * Nothing here runs when the file loads (questionFrameStore.js says why).
 */
import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';

let shown = null;
let listeners = [];
const put = (next) => { shown = next; listeners.forEach((listener) => listener()); };
const now = () => shown;
const subscribe = (listener) => {
  listeners = [...listeners, listener];
  return () => { listeners = listeners.filter((entry) => entry !== listener); };
};

export const useStudentFrameAccount = () => useSyncExternalStore(subscribe, now, now);

/** The frame's side: `onLogout` null says there is nothing to log out of. */
export const useTellFrameAccount = ({ name = '', onLogout = null, logoutRisk = null }) => {
  const latest = useRef(onLogout);
  useLayoutEffect(() => { latest.current = onLogout; });
  const offered = Boolean(onLogout);
  const message = logoutRisk?.message || null;
  useLayoutEffect(() => {
    if (!offered) return undefined;
    put({ name, onLogout: () => latest.current?.(), logoutRisk: message ? { message } : null });
    return () => put(null);
  }, [name, offered, message]);
};
