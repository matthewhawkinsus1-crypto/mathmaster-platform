import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getExamPolicy } from '../../platform/policies/examPolicyResolver.js';
import { UNFINISHED_WORK_LINE, takeDueTimeAlert } from '../../platform/student/timeLeftAlerts.js';
import { SR_ONLY_STYLE } from '../../ui/srOnly.js';

const formatTime = (seconds) => {
  if (seconds == null) return 'Untimed';
  const safe = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
};

// Exported so the exam's tool launchers (reference sheet, graphing
// calculator) sit in the toolbar looking like its own controls.
export const EXAM_HEADER_CONTROL = Object.freeze({
  minHeight: 44, padding: '7px 11px', borderRadius: 7, border: '1px solid #5f6368',
  background: '#303134', color: '#fff', fontWeight: 800, cursor: 'pointer',
});
const control = EXAM_HEADER_CONTROL;

export const ExamPrepHeader = ({
  examType,
  title = null,
  // The number of the question on screen (1-based), not how many are answered.
  questionOrdinal = 1,
  totalQuestions = null,
  expiresAt = null,
  // A teacher's pause: the server stopped the clock at this much time left.
  clockPaused = false,
  pausedRemainingSeconds = null,
  onTimeExpired,
  reviewFlagged = false,
  onToggleReviewFlag,
  // Opens the question list. Without it the position is plain text.
  onOpenNavigator = null,
  navigatorOpen = false,
  // The id of the question list panel this button expands.
  navigatorId = null,
  // The exam's own tools (reference sheet, graphing calculator), when it
  // offers any. They replace the static reference-sheet note.
  tools = null,
  // The session's time includes the student's extended-time accommodation.
  extendedTime = false,
  // The timer shows a module's own time (moduleClock, TS03): { module: 1 }.
  // At its end `onTimeExpired` is the module's, never the test's.
  timeScope = null,
}) => {
  const policy = getExamPolicy(examType);
  /*
   * THE SERVER'S DEADLINE IS THE ONLY CLOCK.
   *
   * This used to invent one when the session carried none: `Date.now()` plus
   * the policy's limit, restarted on every mount. For a course test (whose
   * policy fell back to the SAT's) that was a 70-minute countdown on an
   * UNTIMED test, which then tried to end the exam at 0:00 and was refused by
   * the server. A timed session always carries `expiresAt`; a session without
   * one is untimed, and says so.
   */
  const initialDeadline = useMemo(() => (expiresAt ? Number(expiresAt) : null), [expiresAt]);
  const [secondsRemaining, setSecondsRemaining] = useState(() => initialDeadline == null ? null : Math.max(0, (initialDeadline - Date.now()) / 1000));
  const [timerHidden, setTimerHidden] = useState(false);
  const firedRef = useRef(false);
  // The container hands a new callback on every render. The countdown must
  // not restart (and re-fire at 0:00) because of that, only for a new deadline.
  const onTimeExpiredRef = useRef(onTimeExpired);
  onTimeExpiredRef.current = onTimeExpired;

  useEffect(() => {
    firedRef.current = false;
    if (initialDeadline == null) { setSecondsRemaining(null); return undefined; }
    // Stopped, not counting: the time left is the server's, and nothing ends the test.
    if (clockPaused) {
      const frozen = Number(pausedRemainingSeconds);
      setSecondsRemaining(Number.isFinite(frozen) ? Math.max(0, frozen) : Math.max(0, (initialDeadline - Date.now()) / 1000));
      return undefined;
    }
    const tick = () => {
      const next = Math.max(0, (initialDeadline - Date.now()) / 1000);
      setSecondsRemaining(next);
      if (next <= 0 && !firedRef.current) { firedRef.current = true; onTimeExpiredRef.current?.(); }
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [initialDeadline, clockPaused, pausedRemainingSeconds]);

  /*
   * WARNED BEFORE THE END (pass 3, RUN-10). At 2:00 and 0:30 — once each per
   * deadline, never while the teacher has the clock stopped — an assertive
   * region says how long is left and what happens to the answers, and the
   * same words stay on screen. The region is always mounted, so the words are
   * a change a screen reader reads, not a region that arrives already filled.
   *
   * A warning belongs to its deadline: when the teacher adds time the old words
   * go, and the new end is warned of afresh. The time left is worked out here
   * from the deadline itself. `secondsRemaining` is still the old deadline's on
   * the first look at a new one, and it used the new one's warnings up.
   */
  const [timeAlert, setTimeAlert] = useState(null);
  const previousRemainingMsRef = useRef(null);
  // A module's own time says so, and nothing is turned in when it ends (TS03).
  const scopeModule = Number.isInteger(timeScope?.module) ? timeScope.module : null;
  useEffect(() => {
    if (secondsRemaining == null || clockPaused) { previousRemainingMsRef.current = null; return; }
    const remainingMs = initialDeadline - Date.now();
    const due = takeDueTimeAlert({ key: `${scopeModule ? `module${scopeModule}` : 'test'}|${initialDeadline}`, remainingMs, previousRemainingMs: previousRemainingMsRef.current });
    previousRemainingMsRef.current = remainingMs;
    if (due) setTimeAlert({ ...due, deadline: initialDeadline });
  }, [secondsRemaining, clockPaused, initialDeadline, scopeModule]);
  const timeAlertText = timeAlert?.deadline === initialDeadline
    ? (scopeModule ? `${timeAlert.words} of module ${scopeModule}'s time.` : `${timeAlert.words} on this test. ${UNFINISHED_WORK_LINE.test}`)
    : '';

  const forceVisible = secondsRemaining != null && secondsRemaining <= 5 * 60;
  // The timer button's name says what it shows and what pressing it does.
  const timerLabel = secondsRemaining == null
    ? 'Untimed test'
    : timerHidden && !forceVisible
      ? 'Show the timer'
      : `${scopeModule ? `Module ${scopeModule} time` : 'Time'} left ${formatTime(secondsRemaining)}${clockPaused ? ', stopped while your teacher has the test paused' : ''}. ${forceVisible ? 'Shown for the last five minutes' : 'Hide the timer'}`;
  const total = totalQuestions || policy.totalQuestions;
  const position = `Question ${questionOrdinal} of ${total}`;
  return (
    <header data-secure-exam-header="" style={{ minHeight: 60, padding: '10px 16px', boxSizing: 'border-box', background: '#202124', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <div style={{ minWidth: 0, display: 'grid', gap: 4, justifyItems: 'start' }}>
        <strong style={{ overflowWrap: 'anywhere' }}>{title || policy.title}</strong>
        {onOpenNavigator
          ? (
            <button
              type="button"
              onClick={onOpenNavigator}
              // Escape on the button closes the list it opened, as Escape inside the list does.
              onKeyDown={(event) => { if (event.key === 'Escape' && navigatorOpen) { event.preventDefault(); onOpenNavigator(); } }}
              aria-expanded={navigatorOpen}
              aria-controls={navigatorOpen && navigatorId ? navigatorId : undefined}
              data-secure-navigator-toggle=""
              style={{ ...control, padding: '6px 11px', fontSize: 'calc(14 * var(--mm-px))' }}
            >
              {position} <span aria-hidden="true">▾</span>
            </button>
          )
          : <div style={{ fontSize: 'calc(12 * var(--mm-px))', color: '#bdc1c6' }}>{position}</div>}
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="button" data-secure-timer="" aria-label={timerLabel} onClick={() => setTimerHidden((value) => !value)} disabled={forceVisible || secondsRemaining == null} style={{ ...control, fontWeight: 700, cursor: forceVisible || secondsRemaining == null ? 'default' : 'pointer' }}>
          {secondsRemaining == null ? 'Untimed' : timerHidden && !forceVisible ? 'Show timer' : `${scopeModule ? `Module ${scopeModule} · ` : ''}${formatTime(secondsRemaining)}${clockPaused ? ' · stopped' : ''}`}
        </button>
        {extendedTime && secondsRemaining != null && <span style={{ padding: '7px 10px', borderRadius: 7, background: '#303134', color: '#e8eaed', fontSize: 'calc(12 * var(--mm-px))' }}>Includes your extended time</span>}
        {onToggleReviewFlag && (
          <button type="button" onClick={onToggleReviewFlag} aria-pressed={reviewFlagged} style={{ ...control, background: reviewFlagged ? 'var(--mm-warning-soft)' : '#303134', color: reviewFlagged ? 'var(--mm-warning-text)' : '#fff' }}>
            {reviewFlagged ? '★ Marked for review' : '☆ Mark for review'}
          </button>
        )}
        {tools}
        {!tools && policy.examType !== 'courseTest' && policy.formulaSheet === 'none' && <span style={{ padding: '7px 10px', borderRadius: 7, background: '#303134', color: '#e8eaed', fontSize: 'calc(12 * var(--mm-px))' }}>No formula sheet</span>}
      </div>
      {timeAlertText && (
        <div data-secure-time-warning="" aria-hidden="true" style={{ flexBasis: '100%', padding: '6px 10px', borderRadius: 7, background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)', fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))' }}>
          ⏰ {timeAlertText}
        </div>
      )}
      <span role="alert" style={SR_ONLY_STYLE}>{timeAlertText}</span>
    </header>
  );
};

export default ExamPrepHeader;
