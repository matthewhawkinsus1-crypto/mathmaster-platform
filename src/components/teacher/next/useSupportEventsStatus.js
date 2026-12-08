/*
 * The support history's status, for a screen of the new view: 'loading' |
 * 'ready' | 'failed' (platform/teacher/supportEventsStatus.js), and
 * `complete` (false when the list came back full, so "none" may not be said).
 *
 * `slow`: still 'loading' after a wait (./useWaitedTooLong.js). It is said as
 * "Still loading…"; the status is never turned into a failure by the clock.
 *
 * What waits for the teacher (open reviews, follow-ups owed) is not counted
 * from this list: ./useWaitingRead.js reads that with its own queries.
 */
import { useSyncExternalStore } from 'react';
import useWaitedTooLong from './useWaitedTooLong.js';
import {
  subscribeSupportEventsFailure, supportEventsComplete, supportEventsReadFailed, supportEventsStatus,
} from '../../../platform/teacher/supportEventsStatus.js';
import {
  parentContactsComplete, parentContactsReadFailed, parentContactsStatus, subscribeParentContactsFailure,
} from '../../../platform/teacher/parentContactsStatus.js';

export default function useSupportEventsStatus(events) {
  const readFailed = useSyncExternalStore(subscribeSupportEventsFailure, supportEventsReadFailed, supportEventsReadFailed);
  const raw = supportEventsStatus(events, { readFailed });
  return { status: raw, slow: useWaitedTooLong(raw), complete: supportEventsComplete(events) };
}

/** The Parent Contact log's status, the same way (platform/teacher/parentContactsStatus.js). */
export function useParentContactsStatus(rows) {
  const readFailed = useSyncExternalStore(subscribeParentContactsFailure, parentContactsReadFailed, parentContactsReadFailed);
  const raw = parentContactsStatus(rows, { readFailed });
  const status = settledWaitingStatus(raw, useWaitedTooLong(raw));
  return { status, complete: parentContactsComplete(rows) };
}
