/*
 * True once `status` has been 'loading' for `timeoutMs` without a change.
 *
 * A READ THAT IS ONLY SLOW IS NOT A READ THAT FAILED (re-review, finding 11:
 * after 12 seconds a status still 'loading' was turned into 'failed', and the
 * screen said "could not be read. Reload" of a slow connection). The status
 * stays what the read says; the screen says "Still loading…" while this is
 * true, and "could not be read" only of an actual error.
 */
import { useEffect, useState } from 'react';
import { WAITING_SLOW_MS } from '../../../platform/teacher/nextView/waitingModel.js';

export default function useWaitedTooLong(status, timeoutMs = WAITING_SLOW_MS) {
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    setTimedOut(false);
    if (status !== 'loading') return undefined;
    const timer = setTimeout(() => setTimedOut(true), timeoutMs);
    return () => clearTimeout(timer);
  }, [status, timeoutMs]);
  return timedOut;
}
