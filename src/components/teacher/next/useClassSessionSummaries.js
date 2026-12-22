/*
 * ONE CLASS'S SESSION SUMMARIES, FOR GRADING → TO REVIEW.
 *
 * The Productivity Review inside To review is drawn from session summaries,
 * and the workspace streams those only on Home, the Class page and Families
 * (app/screenScopes.js TEACHER_SESSION_SUMMARY_TABS). On this tab the list
 * was therefore always empty, and the panel said "No recent session meets
 * the productivity-review threshold" about sessions nobody had read.
 *
 * So the screen reads them itself: the same listener, for the one class the
 * tools work on, and only while the fold that holds them is open.
 *
 * `subscribe`: the listener; a test passes its own.
 * Returns { status: 'idle' | 'loading' | 'ready' | 'failed', summaries, reload }.
 */
import { useEffect, useState } from 'react';
import { db } from '../../../firebase.js';
import { subscribeStudentSessionSummaries } from '../../../platform/teacher/studentSupportStore.js';

const NONE = Object.freeze([]);
const IDLE = Object.freeze({ status: 'idle', summaries: NONE });

export default function useClassSessionSummaries({ teacherEmail = '', classId = null, open = false, subscribe = subscribeStudentSessionSummaries } = {}) {
  const [state, setState] = useState(IDLE);
  const [asked, setAsked] = useState(0);
  useEffect(() => {
    if (!open || !classId) { setState(IDLE); return undefined; }
    // No teacher e-mail: the listener would never answer. That is a failure, not "none".
    if (!teacherEmail) { setState({ status: 'failed', summaries: NONE }); return undefined; }
    setState({ status: 'loading', summaries: NONE });
    return subscribe({
      db,
      teacherEmail,
      classIds: [classId],
      onChange: (summaries) => setState({ status: 'ready', summaries }),
      onError: () => setState({ status: 'failed', summaries: NONE }),
    });
  }, [teacherEmail, classId, open, asked, subscribe]);
  return { ...state, reload: () => setAsked((value) => value + 1) };
}
