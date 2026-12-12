/*
 * ACTIVE SECONDS ON A MY MATH PATH SESSION, COUNTED IN THE BROWSER (F7 of
 * docs/plans/2026-12-11-my-path-journey.md). A second counts only while the
 * tab is visible and the student did something in the last two minutes, the
 * rule assignment sessions use (functions/shared/pathActiveTime.mjs). The
 * count travels with the next answer; the server bounds it, and keeps it
 * only when its switch is on (functions/lib/pathActiveTime.js).
 */
import { useCallback, useEffect, useRef } from 'react';
import { countsAsActiveSecond } from '../../../functions/shared/pathActiveTime.mjs';

const INPUT_EVENTS = ['pointerdown', 'keydown', 'touchstart', 'wheel', 'click'];

/** Returns { peek, consume }: the seconds counted since the last answer the server accepted, and clearing them. */
export function usePathActiveSeconds(sessionId) {
  const counted = useRef({ sessionId: null, seconds: 0 });
  const lastInputAt = useRef(Date.now());

  useEffect(() => {
    if (!sessionId || typeof window === 'undefined') return undefined;
    if (counted.current.sessionId !== sessionId) counted.current = { sessionId, seconds: 0 };
    lastInputAt.current = Date.now();
    const mark = () => { lastInputAt.current = Date.now(); };
    const passive = { passive: true };
    INPUT_EVENTS.forEach((name) => window.addEventListener(name, mark, passive));
    const interval = window.setInterval(() => {
      if (countsAsActiveSecond({ hidden: Boolean(document.hidden), lastInputAt: lastInputAt.current, now: Date.now() })) {
        counted.current.seconds += 1;
      }
    }, 1000);
    return () => {
      INPUT_EVENTS.forEach((name) => window.removeEventListener(name, mark, passive));
      window.clearInterval(interval);
    };
  }, [sessionId]);

  const peek = useCallback(() => counted.current.seconds, []);
  // Only what was sent is cleared, so seconds counted while the answer was on its way are kept for the next.
  const consume = useCallback((seconds) => {
    counted.current.seconds = Math.max(0, counted.current.seconds - Math.max(0, Number(seconds) || 0));
  }, []);
  return { peek, consume };
}
