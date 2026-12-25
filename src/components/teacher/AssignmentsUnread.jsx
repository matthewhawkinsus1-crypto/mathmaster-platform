/*
 * THE ASSIGNMENTS WERE NOT READ (platform/teacher/failedReads.js 'assignments'):
 * a list of them is empty then, and "No assignments yet" would not be true.
 */
import { useSyncExternalStore } from 'react';
import { failedRead, subscribeFailedReads } from '../../platform/teacher/failedReads.js';

/** How to read the assignments again; null when they were read. */
export const useAssignmentsUnread = () => useSyncExternalStore(subscribeFailedReads, () => failedRead('assignments'), () => null);

/** For the top of every screen: each of them counts or lists assignments. */
export default function AssignmentsUnread({ className }) {
  const again = useAssignmentsUnread();
  if (!again) return null;
  return (
    <p role="alert" className={className} style={{ margin: 0 }}>
      Your assignments could not be read, so none are shown.{' '}
      <button type="button" className="tw-btn tw-btn--sm" onClick={() => again()}>Try again</button>
    </p>
  );
}
