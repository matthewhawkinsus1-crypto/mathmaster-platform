/*
 * A SCREEN MADE FROM EVERY STUDENT'S GRADES WAITS FOR THEM.
 *
 * Until the grades are read the workspace holds the roster only, and a screen
 * drawn from it said something false of the whole class: "0/6 answered" on
 * every row of the Gradebook, "Insufficient" for everyone in Mastery, 0% in
 * Weekly Path. It said the same, and went on saying it, when the read was
 * refused. So such a screen is drawn once the grades are here, and says until
 * then that they are on their way, or that they could not be read.
 *
 * `mode`: the workspace's teacherStudentDataMode (app/teacher/useTeacherRosterData.js).
 */
import { useEffect, useState } from 'react';
import { failedRead } from '../../platform/teacher/failedReads.js';

export const STUDENT_RECORDS_SLOW_MS = 12_000;

/** What is said in the screen's place: the grades are being read, slowly, with no connection, or could not be. */
export function StudentRecordsNote({ mode }) {
  const [slow, setSlow] = useState(false);
  const failed = mode === 'failed';
  useEffect(() => {
    setSlow(false);
    if (failed) return undefined;
    const timer = setTimeout(() => setSlow(true), STUDENT_RECORDS_SLOW_MS);
    return () => clearTimeout(timer);
  }, [failed]);
  if (failed) {
    return (
      <p role="alert" className="tw-notice" data-tone="danger">
        Students&apos; grades could not be read, so they are not shown here.{' '}
        <button type="button" className="tw-btn tw-btn--sm" onClick={() => failedRead('studentRecords')?.()}>Try again</button>
      </p>
    );
  }
  return (
    <p role="status" className="tw-notice">
      {window.navigator?.onLine === false ? 'This device is offline. Students\u2019 grades show here when it is back online.' : slow ? 'Still reading students\u2019 grades\u2026' : 'Reading students\u2019 grades\u2026'}
    </p>
  );
}

export default function StudentRecordsGate({ mode, children }) {
  return mode === 'full' ? children : <StudentRecordsNote mode={mode} />;
}
