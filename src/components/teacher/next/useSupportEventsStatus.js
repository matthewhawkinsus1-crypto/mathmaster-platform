/*
 * The support history's status, for a screen of the new view: 'loading' |
 * 'ready' | 'failed' (platform/teacher/supportEventsStatus.js), and
 * `complete` (false when the list came back full, so "none" may not be said).
 *
 * A read that never answers (no teacher e-mail, the teacher preview) becomes
 * 'failed' after WAITING_TIMEOUT_MS: "Checking…" is not left up for ever.
 */
import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  subscribeSupportEventsFailure, supportEventsComplete, supportEventsReadFailed, supportEventsStatus,
} from '../../../platform/teacher/supportEventsStatus.js';
import {
  parentContactsComplete, parentContactsReadFailed, parentContactsStatus, subscribeParentContactsFailure,
} from '../../../platform/teacher/parentContactsStatus.js';

/*
 * A source that never answers (no teacher e-mail on the account, the teacher
 * preview, a stream this screen does not open) must not say "Checking…" for
 * ever (finding 5). After `timedOut` a status still 'loading' is 'failed':
 * the screen says it could not be read, which is true.
 */
export const settledWaitingStatus = (status, timedOut) => (status === 'loading' && timedOut ? 'failed' : status);

export const WAITING_TIMEOUT_MS = 12000;

/** True once `status` has been 'loading' for `timeoutMs` without a change. */
export function useWaitedTooLong(status, timeoutMs = WAITING_TIMEOUT_MS) {
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    setTimedOut(false);
    if (status !== 'loading') return undefined;
    const timer = setTimeout(() => setTimedOut(true), timeoutMs);
    return () => clearTimeout(timer);
  }, [status, timeoutMs]);
  return timedOut;
}

export default function useSupportEventsStatus(events) {
  const readFailed = useSyncExternalStore(subscribeSupportEventsFailure, supportEventsReadFailed, supportEventsReadFailed);
  const raw = supportEventsStatus(events, { readFailed });
  const status = settledWaitingStatus(raw, useWaitedTooLong(raw));
  return { status, complete: supportEventsComplete(events) };
}

/**
 * The questions panel's report ("Ask my teacher": { status, count, more }),
 * settled the same way: a panel that never answers (no teacher e-mail: it
 * never subscribes) is 'failed' after the wait. Returns [report, onWaiting].
 */
export function useSettledQuestions() {
  const [reported, setReported] = useState(null);
  const raw = reported?.status || 'loading';
  const status = settledWaitingStatus(raw, useWaitedTooLong(raw));
  return [status === raw ? reported : { status, count: null, more: false }, setReported];
}

/** The Parent Contact log's status, the same way (platform/teacher/parentContactsStatus.js). */
export function useParentContactsStatus(rows) {
  const readFailed = useSyncExternalStore(subscribeParentContactsFailure, parentContactsReadFailed, parentContactsReadFailed);
  const raw = parentContactsStatus(rows, { readFailed });
  const status = settledWaitingStatus(raw, useWaitedTooLong(raw));
  return { status, complete: parentContactsComplete(rows) };
}
