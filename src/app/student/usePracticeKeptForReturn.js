/*
 * PRACTICE LEFT ON A SHARED DEVICE IS KEPT FOR THE STUDENT WHOSE IT IS.
 *
 * A session can end without Log Out: in another tab, or when its time is up. What the
 * student had in Practice Mode (their latest marked answers, and scratch pages, which
 * are never saved to the server) is only in App's memory then, and the next person's
 * sign-in starts a new App (app/shell/AppShell.jsx). So the App that ends leaves it
 * here under that student's id, and the App they come back to takes it. Nobody else's
 * App can: it is only ever asked for by the id of the student signed in.
 *
 * In memory, on this page: never on the device's storage, and gone when the page is.
 * Log Out empties the practice before the App ends (App.jsx), so it leaves nothing.
 */
import { useEffect, useRef } from 'react';
import { EMPTY_SCRATCHPAD_CACHE, SCRATCHPAD_CACHE_BUDGET_BYTES, cachedScratchpadBytes, returnCachedScratchpads } from '../../platform/student/practiceScratchpadCache.js';

// A page nobody reloads all day would otherwise carry every student's drawings: past
// this, the scratch pages left longest ago go first. The marked answers all stay.
const BUDGET_BYTES = 3 * SCRATCHPAD_CACHE_BUDGET_BYTES;

const kept = new Map(); // studentId -> { tracker, scratchpads }, the longest left first

const leave = (studentId, { tracker, scratchpads }) => {
  if (!Object.keys(tracker).length && !cachedScratchpadBytes(scratchpads)) return;
  kept.delete(studentId);
  kept.set(studentId, { tracker, scratchpads });
  let bytes = [...kept.values()].reduce((sum, entry) => sum + cachedScratchpadBytes(entry.scratchpads), 0);
  for (const [id, entry] of kept) {
    if (bytes <= BUDGET_BYTES) break;
    bytes -= cachedScratchpadBytes(entry.scratchpads);
    kept.set(id, { ...entry, scratchpads: EMPTY_SCRATCHPAD_CACHE });
  }
};

export function usePracticeKeptForReturn(user, practiceTracker, setPracticeTracker, practiceScratchpads, setPracticeScratchpads) {
  const studentId = user?.role === 'student' ? user.id : null;
  // Whose practice App holds: the last student signed in, signed out or not.
  const ownerRef = useRef(null);
  const practiceRef = useRef(null);
  useEffect(() => { practiceRef.current = { tracker: practiceTracker, scratchpads: practiceScratchpads }; });

  useEffect(() => {
    if (!studentId) return;
    ownerRef.current = studentId;
    const mine = kept.get(studentId);
    if (!mine) return;
    kept.delete(studentId);
    setPracticeTracker((current) => ({ ...mine.tracker, ...current }));
    setPracticeScratchpads((current) => returnCachedScratchpads(current, mine.scratchpads));
  }, [studentId, setPracticeTracker, setPracticeScratchpads]);

  useEffect(() => () => {
    if (ownerRef.current && practiceRef.current) leave(ownerRef.current, practiceRef.current);
  }, []);
}
