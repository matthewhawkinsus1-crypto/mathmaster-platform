import { useEffect, useRef } from 'react';
import { retryDelayMs } from '../../platform/assessment/saveAttempt.js';

/**
 * Tries a failed save again while `failed` holds (saveAttempt.js says when), one
 * try at a time. `trySave` resolves when that try has its answer. A save that
 * gets through ends `failed`, and the next failure starts again at the first wait.
 */
export function useSaveRetry({ failed, endsAt, trySave }) {
  const tryRef = useRef(trySave);
  tryRef.current = trySave;
  const triesRef = useRef(0);
  useEffect(() => {
    if (!failed) { triesRef.current = 0; return undefined; }
    let open = true;
    let timer = null;
    const next = () => {
      timer = window.setTimeout(async () => {
        await tryRef.current();
        triesRef.current += 1;
        if (open) next();
      }, retryDelayMs({ tries: triesRef.current, endsAt }));
    };
    next();
    return () => { open = false; window.clearTimeout(timer); };
  }, [failed, endsAt]);
}
