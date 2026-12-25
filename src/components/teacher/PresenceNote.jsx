/*
 * WHO IS WORKING NOW COULD NOT BE READ. Refused, the students' presence is
 * simply absent, and a screen that counts it said "8 not started" and "not
 * active" of students at work (platform/teacher/failedReads.js 'presence').
 */
import { useSyncExternalStore } from 'react';
import { failedRead, subscribeFailedReads } from '../../platform/teacher/failedReads.js';

/** How to ask again who is working; null while it is read. */
export const usePresenceFailed = () => useSyncExternalStore(subscribeFailedReads, () => failedRead('presence'), () => null);

/** Not every student's status has arrived yet, so nobody can be called "not started". */
export const usePresenceWaiting = () => useSyncExternalStore(subscribeFailedReads, () => Boolean(failedRead('presence:waiting')), () => false);

export default function PresenceNote({ again }) {
  return (
    <p role="alert" className="tw-notice" data-tone="danger">
      Who is working right now could not be read.{' '}
      <button type="button" className="tw-btn tw-btn--sm" onClick={() => again()}>Try again</button>
    </p>
  );
}
