/*
 * A SCREEN'S OWN LEVEL BELOW ITS PLACE, TOLD TO THE FRAME (the build's 2b).
 *
 * Read only by the new view's later files, so with the build's switch off
 * nothing imports this.
 *
 * App knows a student is on Grades; only Grades knows that one assignment's
 * grade is open in it. The frame draws the one Up place, so the screen says
 * what is open (`title`) and how to leave it (`onUp`), and the frame draws
 * "‹ Grades" and "Grades › Unit 3 Review". The screen takes it back when it
 * closes that, or leaves the page. One at a time: the screen on the page.
 *
 * A screen with a way out of its own (a Test Cycle card) hands it over the
 * same way. `upLabel` names where Up goes when that is not the place: a
 * Recovery run goes back to its assignment.
 */
import { useEffect, useRef, useSyncExternalStore } from 'react';

let inside = null;
const listeners = new Set();
const subscribe = (listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const put = (next) => { inside = next; listeners.forEach((listener) => listener()); };

export const studentFrameInside = () => inside;

/** The frame's side: `{ level, title, upLabel, onUp }`, or null. */
export const useStudentFrameInside = () => useSyncExternalStore(subscribe, studentFrameInside, () => null);

/** The screen's side. `title` null: nothing is open below the place. */
export const useTellFrameInside = ({ level, title, upLabel = null, onUp }) => {
  const latest = useRef(onUp);
  latest.current = onUp;
  useEffect(() => {
    if (!title) return undefined;
    const mine = { level, title, upLabel, onUp: () => latest.current?.() };
    put(mine);
    return () => { if (inside === mine) put(null); };
  }, [level, title, upLabel]);
};
