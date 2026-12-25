/*
 * "GIVE EXTRA TIME" IN THE GRADEBOOK'S STUDENT DETAIL.
 *
 * The teacher picks a date and this one student may work on this one
 * assignment for full credit until then — a closed make-up, a Late Pass the
 * rules refuse (the solutions were opened), anything the teacher decides. It
 * spends no Late Pass. The server (setStudentAssignmentControls, kind
 * `teacherExtension`) checks the teacher is this class's teacher of record,
 * that the date is in the future and later than the student's current
 * deadline, and records who gave it. The date shown updates by itself when
 * the record changes (teacherClassControls.js listens to it).
 */
import { useRef, useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase.js';
import {
  defaultExtraTimeUntilMs,
  extraTimeProblem,
  extraTimeRequest,
  extraTimeWhen,
  instantFromLocalInput,
  localInputValue,
  studentFinalCutoffMs,
} from '../../platform/teacher/teacherExtraTimeModel.js';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';

export default function StudentExtraTimeControl({ assignment, student, classId = null, studentName = 'This student', now = Date.now }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const inFlight = useRef(false);
  if (!assignment?.id || !student?.id) return null;

  const nowMs = now();
  const currentCutoffMs = studentFinalCutoffMs({ assignment, studentId: student.id });
  const closed = Number.isFinite(currentCutoffMs) && currentCutoffMs <= nowMs;
  const proposedMs = instantFromLocalInput(value);
  const problem = value ? extraTimeProblem({ proposedMs, currentCutoffMs, nowMs }) : null;

  const start = () => {
    setValue(localInputValue(defaultExtraTimeUntilMs({ currentCutoffMs, nowMs })));
    setFeedback(null);
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    if (inFlight.current) return;
    const checked = extraTimeProblem({ proposedMs, currentCutoffMs, nowMs: now() });
    if (checked) {
      setFeedback({ tone: 'bad', text: checked });
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      // The callable directly, not services/studentAssignmentControlsService.js:
      // sharing that module with the teacher's first load would split it into a
      // file of its own there (check:first-load).
      await httpsCallable(functions, 'setStudentAssignmentControls')(extraTimeRequest({
        assignmentId: assignment.id, classId: classId || student.classId || null, studentId: student.id, lateDueAtMs: proposedMs,
      }));
      setFeedback({ tone: 'ok', text: `Done. ${studentName} can work on this assignment for full credit until ${extraTimeWhen(proposedMs)}.` });
      setOpen(false);
    } catch (error) {
      setFeedback({ tone: 'bad', text: teacherErrorSentence(error, 'The extra time could not be saved. Nothing was changed; try again.') });
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  return (
    <div data-extra-time={student.id} style={{ marginTop: 8, display: 'grid', gap: 6, fontSize: 'calc(12.5 * var(--mm-px))', color: 'var(--mm-text)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
        <span data-extra-time-deadline>
          {Number.isFinite(currentCutoffMs)
            ? <>{closed ? 'Closed for this student since' : 'Open for this student until'} <strong>{extraTimeWhen(currentCutoffMs)}</strong></>
            : 'This assignment has no deadline.'}
        </span>
        {!open && (
          <button type="button" className="tw-btn tw-btn--sm" data-extra-time-start onClick={start}>Give extra time</button>
        )}
      </div>
      {open && (
        <form onSubmit={save} data-extra-time-form style={{ display: 'grid', gap: 6, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--mm-border)', background: 'var(--mm-surface)' }}>
          <label style={{ display: 'grid', gap: 3 }}>
            <span style={{ fontWeight: 800 }}>{studentName} may work on it until</span>
            <input
              type="datetime-local"
              className="tw-input"
              value={value}
              onChange={(event) => { setValue(event.target.value); setFeedback(null); }}
              disabled={busy}
              required
              aria-invalid={problem ? 'true' : 'false'}
              aria-describedby={`extra-time-help-${student.id}`}
            />
          </label>
          <div id={`extra-time-help-${student.id}`} style={{ color: problem ? 'var(--mm-error-text)' : 'var(--mm-text-muted)', lineHeight: 1.45 }}>
            {problem || 'Full credit until then, for this student only. No Late Pass is used. It reopens the assignment even if they already opened the worked solutions.'}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="submit" className="tw-btn tw-btn--sm tw-btn--primary" disabled={busy || Boolean(problem) || !value}>
              {busy ? 'Saving…' : 'Give extra time'}
            </button>
            <button type="button" className="tw-btn tw-btn--sm" onClick={() => { setOpen(false); setFeedback(null); }} disabled={busy}>Cancel</button>
          </div>
        </form>
      )}
      {feedback && (
        <div role={feedback.tone === 'bad' ? 'alert' : 'status'} style={{ color: feedback.tone === 'bad' ? 'var(--mm-error-text)' : 'var(--mm-success-text)', fontWeight: 700 }}>
          {feedback.text}
        </div>
      )}
    </div>
  );
}
