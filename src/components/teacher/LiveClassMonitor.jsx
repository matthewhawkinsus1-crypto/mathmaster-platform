import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Timestamp, collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, updateDoc,
} from 'firebase/firestore';
import { db } from '../../firebase.js';
import {
  LIVE_ACTIVITY, LIVE_FLAGS, LIVE_SEVERITY, QUESTION_STATE_CHARS, summarizeLiveClass,
} from '../../livePresence';
import StudentPerformanceBadge from '../common/StudentPerformanceBadge.jsx';
// Drawn only while a student presents (a Spotlight they accepted), with MathText and
// so MathLive: its code arrives then, or before it with the workspace's idle
// prefetch (app/teacher/teacherPanels.js, teacher's first load).
// So are Class points' award dialog and its activity panel, and Today's Live
// Attendance, drawn only once the teacher opens one.
import { ClassPointsAwardDialog, ClassPointsHistoryPanel, LiveAttendancePanel as AttendancePanel, PromptLine, StudentSpotlightView, WorthAConversationTile } from '../../app/teacher/teacherPanels.js';
import HelpAcknowledgeControls from './HelpAcknowledgeControls.jsx';
import { classPointsBalanceFor, watchClassPointAccounts } from '../../platform/classPointsClient.js';
import DOLCountdown from '../student/DOLCountdown.jsx';
import { dolExtraTimeForClass } from '../../platform/teacher/dolExtraTimeRoster.js';
import { STUDENT_NAME_UNAVAILABLE, formatStudentLabel } from '../../platform/studentName';
import { smallButtonStyle } from './liveMonitorStyles.js';
import usePhoneWidth from '../../platform/layout/usePhoneWidth.js';
import {
  assignmentIsForStudent,
  getDOLState,
  getPeriodWindow,
  getWarmupState,
} from '../../assignmentLifecycle.js';
import { buildWalkthroughMonitor, WALKTHROUGH_STATUS } from '../../platform/teacher/walkthroughMonitor.js';
import { resolveWalkthroughSelection, walkthroughAssignmentsForClass } from '../../platform/assignments/assignmentAvailability.js';
import { classworkModel, describeClassworkPace } from '../../platform/teacher/classworkModel.js';
import { tabKeyTarget } from '../../platform/interaction/tabListKeys.js';
import {
  calmWhenNothingOpen,
  LIVE_ATTENDANCE_MARK,
  attendanceByStudentForDay,
  attendanceIsAbsent,
  buildLiveAttendanceEvent,
  liveRoomCounts,
  localAttendanceDateKey,
  normalizeLiveAttendance,
  settleRows,
  testOpenLine,
} from '../../platform/teacher/liveAttendance.js';
import { studentsInClass } from '../../../functions/shared/classModel.mjs';
import { suggestMovesForClass } from '../../platform/teacher/liveCoaching.js';
import { seeNextQueue } from '../../platform/teacher/liveSeeNext.js';
import { onlyNotStarted } from '../../platform/teacher/onlyNotStarted.js';
import { liveInspectorTarget } from '../../platform/teacher/liveInspectorTarget.js';
import {
  SPOTLIGHT_FRAME_COLLECTION,
  SPOTLIGHT_REQUEST_COLLECTION,
  SPOTLIGHT_REQUEST_TTL_MS,
  SPOTLIGHT_STATUS,
  publicStudentLabel,
  scheduleSpotlightExpiry,
} from '../../platform/liveSpotlight.js';
import { activeTeacherSpotlightQueries, spotlightWatchableStudents } from '../../platform/liveSpotlightQueries.js';
import {
  SUPPORT_EVENT_KIND,
  SUPPORT_EVENT_STAGE,
  buildIntegrityReviewSignal,
  hasDismissedSignal,
  supportSessionKey,
} from '../../platform/teacher/studentSupportSignals.js';
import { buildNonInstructionalSet } from '../../platform/path/curriculumCalendar.js';
import { schoolYearNonInstructionalRanges } from '../../curriculum/calendars/schoolYear2026-2027.js';
import { classMeetsToday, buildReturnCheckInEvent, resolveReturnCheckIns } from '../../platform/attendance/returnCheckIn.js';

// The district instructional calendar does not change per class or per
// render, so it is built once at module load rather than recomputed on every
// tick — the same reason `formatStudentName`/`ATTENDANCE_LABEL` (LiveAttendancePanel.jsx) are
// module-level constants.
const SCHOOL_NON_INSTRUCTIONAL_KEYS = buildNonInstructionalSet(schoolYearNonInstructionalRanges());

// `chip` is the tile's status TEXT color (headline and flag pills), so it is a
// themed status token; the saturated border reads on both themes.
const SEVERITY_STYLE = {
  [LIVE_SEVERITY.ALERT]: { border: '#d93025', background: 'var(--mm-error-subtle)', chip: 'var(--mm-danger)' },
  [LIVE_SEVERITY.WATCH]: { border: '#f9ab00', background: 'var(--mm-warning-subtle)', chip: 'var(--mm-warning-text)' },
  [LIVE_SEVERITY.OK]: { border: 'var(--mm-border)', background: 'var(--mm-surface)', chip: 'var(--mm-success)' },
};

const FLAG_LABEL = {
  [LIVE_FLAGS.OFFLINE]: 'Offline',
  [LIVE_FLAGS.NOT_STARTED]: 'Not started',
  [LIVE_FLAGS.IDLE]: 'Idle',
  [LIVE_FLAGS.BEHIND_PACE]: 'Behind pace',
  [LIVE_FLAGS.STRUGGLING]: 'Low accuracy',
  [LIVE_FLAGS.STUCK]: 'Stuck',
  [LIVE_FLAGS.HELP_REQUESTED]: 'Hand raised',
};

const REPRESENTATION_GLYPH = {
  graph: '📈', table: '▦', numberLine: '↔', mapping: '⇉',
  orderedPairs: '⁙', symbolic: '𝑥', interactive: '✥',
};

const STATE_COLOR = {
  [QUESTION_STATE_CHARS.CORRECT]: '#188038',
  [QUESTION_STATE_CHARS.INCORRECT]: '#d93025',
  [QUESTION_STATE_CHARS.ATTEMPTED]: '#f9ab00',
  [QUESTION_STATE_CHARS.UNTOUCHED]: '#dadce0',
  // Not this student's work (reduced-item-count accommodation): a faint
  // placeholder that keeps positions aligned with the class's questions.
  [QUESTION_STATE_CHARS.NOT_REQUIRED]: 'var(--mm-divider, var(--mm-surface-control))',
};

const WALKTHROUGH_STYLE = {
  [WALKTHROUGH_STATUS.NEEDS_CHECK]: { border: '#d93025', background: 'var(--mm-error-subtle)', color: 'var(--mm-error-text)', label: 'Needs Check' },
  [WALKTHROUGH_STATUS.ON_QUESTION]: { border: '#1a73e8', background: 'var(--mm-primary-subtle)', color: 'var(--mm-primary-text)', label: 'On This Question' },
  [WALKTHROUGH_STATUS.AHEAD]: { border: '#188038', background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', label: 'Ahead' },
  [WALKTHROUGH_STATUS.DONE]: { border: '#188038', background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', label: 'Completed' },
  [WALKTHROUGH_STATUS.ELSEWHERE]: { border: 'var(--mm-border-strong)', background: 'var(--mm-surface-sunken)', color: 'var(--mm-text-muted)', label: 'Elsewhere' },
};


function ProgressStrip({ questionStates, questionIndex, conceal = false }) {
  // On the projector (Large room tiles) an omitted item is drawn exactly like
  // an untouched one: a classmate must not be able to see who has fewer items.
  const states = conceal
    ? String(questionStates || '').replaceAll(QUESTION_STATE_CHARS.NOT_REQUIRED, QUESTION_STATE_CHARS.UNTOUCHED)
    : String(questionStates || '');
  if (!states) return null;
  return (
    <div style={{ display: 'flex', gap: 2, marginTop: 8 }} aria-hidden="true">
      {[...states].map((character, index) => (
        <span
          key={index}
          // Its state, for forced colours: there the bar keeps its own colour
          // and gets an edge (theme/forcedColors.css).
          data-question-state={character}
          style={{
            flex: 1,
            height: index === questionIndex ? 10 : 6,
            alignSelf: 'center',
            borderRadius: 2,
            background: STATE_COLOR[character] || STATE_COLOR['.'],
            outline: index === questionIndex ? '2px solid #1a73e8' : 'none',
          }}
        />
      ))}
    </div>
  );
}


// "Classwork Q2": the section and question a tile shows, for a control's name.
const liveQuestionName = (live) => {
  const role = String(live?.activityRole || 'activity');
  return `${role.charAt(0).toUpperCase()}${role.slice(1)} Q${Number(live?.sectionQuestionIndex ?? live?.questionIndex ?? 0) + 1}`;
};
// maxWidth: a select is as wide as its longest option; a long lesson title
// pushed the control past a phone's right edge.
const controlStyle = { padding: '8px 10px', borderRadius: 8, border: '1px solid var(--mm-border)', background: 'var(--mm-surface)', color: 'var(--mm-text-strong)', fontSize: 'calc(14 * var(--mm-px))', maxWidth: '100%', minWidth: 0 };

// Compact, teacher-only Class Points control shown on a student tile. The
// balance shown is always the authoritative account projection handed down
// from LiveClassMonitor's live subscription — it is never computed here by
// summing history, and a read failure shows "—" rather than inventing 0.
function ClassPointsMiniControl({ balance, unavailable, onAward }) {
  return (
    <div
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
      style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}
    >
      <span
        title={unavailable ? 'Class Points balance is unavailable right now' : `${balance} Class Points`}
        style={{ fontSize: 'calc(11.5 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-warning-text)', background: 'var(--mm-warning-soft)', border: '1px solid var(--mm-warning-border-soft)', borderRadius: 999, padding: '2px 8px', whiteSpace: 'nowrap' }}
      >
        ⭐ {unavailable ? '—' : balance} pts
      </span>
      {onAward && (
        <button type="button" onClick={onAward} style={{ ...smallButtonStyle, padding: '3px 7px', borderColor: '#7a4f00', background: 'var(--mm-surface)', color: 'var(--mm-warning-text)' }}>+ Points</button>
      )}
    </div>
  );
}

// What a teacher can record about a student, under a rule; behind "More…" for one who has not started.
const SupportActions = ({ folded, style, children }) => {
  const buttons = <div onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()} style={style}>{children}</div>;
  return folded ? <details className="tw-more" onClick={(event) => event.stopPropagation()}><summary className="tw-btn tw-btn--sm" style={{ marginTop: 9 }}>More…</summary>{buttons}</details> : buttons;
};

function StudentTile({
  row,
  onOpenStudent,
  profile = null,
  suggestion = null,
  roomMode = false,
  integritySignal = null,
  onSupportAction = null,
  onAdjustPath = null,
  onRecommendPath = null,
  pathInterventionBusy = false,
  onSpotlight = null,
  classPoints = null,
  showStudentId = true,
  // "Seen" / "On my way" for a raised hand (HelpAcknowledgeControls.jsx).
  teacherEmail = '',
  // "Worth a conversation" (WorthAConversation.jsx): false on the projector.
  showAttemptSignals = false,
  // Opens the Response Inspector on the question the student is on, or null:
  // no answer there yet, the question cannot be named for certain, or the
  // tiles are on the projector (liveInspectorTarget.js).
  onInspect = null,
}) {
  const style = SEVERITY_STYLE[row.severity] || SEVERITY_STYLE[LIVE_SEVERITY.OK];
  // One line for assistive tech: the name, or "Name unavailable · ID 101410".
  const tileLabel = formatStudentLabel({ studentId: row.id, displayName: row.nameMissing ? '' : row.name }, { lastFirst: false });
  const live = row.live;
  // The name row says "Not started": the lines below it do not say it again.
  const notStarted = row.flags.includes(LIVE_FLAGS.NOT_STARTED);
  const glyph = REPRESENTATION_GLYPH[live?.representation] || '';

  // The tile is a group, and its name row is the button that opens the student.
  // The whole tile used to be role="button" around the buttons below it, which a
  // screen reader cannot offer apart (axe nested-interactive, TT27), and Enter on
  // any of them also opened the student. A click anywhere on the tile still does.
  const nameRow = (
    <>
      <span style={{ fontWeight: 700, color: 'var(--mm-text-strong)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.name}</span>
      {/* With nothing to open, the line below says so; here it would only cut the name short. */}
      {!row.nothingOpen && <span style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 700, color: row.settling ? 'var(--mm-text-muted)' : style.chip, whiteSpace: 'nowrap' }}>{row.headline}</span>}
    </>
  );
  const nameRowStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 };

  return (
    <div
      role="group"
      aria-label={tileLabel}
      data-live-tile={row.id}
      onClick={() => onOpenStudent?.(row.id)}
      style={{
        textAlign: 'left', padding: roomMode ? '18px 20px' : '12px 14px',
        fontSize: roomMode ? 'calc(17 * var(--mm-px))' : 'inherit', border: `${roomMode ? 3 : 2}px solid ${style.border}`,
        borderRadius: 12, background: style.background, cursor: onOpenStudent ? 'pointer' : 'default',
        display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0,
      }}
    >
      {onOpenStudent ? (
        <button
          type="button"
          onClick={(event) => { event.stopPropagation(); onOpenStudent(row.id); }}
          aria-label={`${tileLabel}: ${row.headline}`}
          // A button does not inherit the page's letter spacing or text rendering, so they are
          // named: the row reads exactly as it did before it was a button.
          style={{ ...nameRowStyle, minHeight: 25, width: '100%', margin: 0, padding: 0, border: 0, background: 'none', font: 'inherit', letterSpacing: 'inherit', textRendering: 'inherit', color: 'inherit', textAlign: 'left', cursor: 'pointer' }}
        >
          {nameRow}
        </button>
      ) : (
        <div style={nameRowStyle}>{nameRow}</div>
      )}
      {/* No name on file: the teacher sees which student this is, labelled as
          an id. The room view may be projected to the class, so it never
          shows a student id — only "Name unavailable". */}
      {row.nameMissing && showStudentId && row.idLabel && (
        <div data-student-id-label="true" style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{row.idLabel}</div>
      )}

      {/* Home does not load the levels: with none, nothing is said, not "Establishing Baseline" (polish walk, row 477). */}
      {profile && <div style={{ marginTop: 5 }}>
        <StudentPerformanceBadge profile={profile} size="small" showEngagement={false} studentName={row.name} />
      </div>}

      {classPoints && (
        <ClassPointsMiniControl
          balance={classPoints.balance}
          unavailable={classPoints.unavailable}
          onAward={classPoints.onAward ? () => classPoints.onAward(row) : null}
        />
      )}

      {live?.assignmentId ? (
        <>
          <div style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)', overflowWrap: 'anywhere' }}>
            {glyph && <span aria-hidden="true" style={{ marginRight: 6 }}>{glyph}</span>}
            {String(live.activityRole || 'activity').toUpperCase()} Q{Number(live.sectionQuestionIndex ?? live.questionIndex ?? 0) + 1} · <PromptLine live={live} />
          </div>
          <ProgressStrip questionStates={live.questionStates} questionIndex={live.questionIndex} conceal={roomMode} />
          <div style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-subtle)', marginTop: 6 }}>
            {/* A support is the teacher's to see, never the room's: projected
                tiles count every class question and never say "fewer items". */}
            {row.counts.answered} of {roomMode
              ? (live.questionCount || row.counts.answered)
              : Math.max(0, (live.questionCount || row.counts.answered) - (row.counts.notRequired || 0))} answered
            {!roomMode && row.counts.notRequired > 0 && ' · fewer items'}
            {row.counts.accuracy !== null && ` · ${row.counts.accuracy}% correct`}
            {live.currentAttempts > 0 && ` · ${live.currentAttempts} attempt${live.currentAttempts === 1 ? '' : 's'} here`}
            {live.currentTeksCode && ` · TEKS ${live.currentTeksCode}`}
          </div>
          {onInspect && !roomMode && (
            <button
              type="button"
              data-live-inspect={row.id}
              onClick={(event) => { event.stopPropagation(); onInspect(); }}
              aria-label={`Inspect the answer to ${liveQuestionName(live)} for ${tileLabel}`}
              style={{ ...smallButtonStyle, marginTop: 8, alignSelf: 'flex-start', borderColor: '#1a73e8', background: 'var(--mm-primary-subtle)', color: 'var(--mm-primary-text)' }}
            >
              Inspect answer
            </button>
          )}
        </>
      ) : (row.leftLesson || row.nothingOpen) && (
        <div style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{row.leftLesson ? [row.leftLesson.assignmentTitle, `${row.leftLesson.answered} answered`].filter(Boolean).join(' · ') : row.headline}</div>
      )}

      {suggestion && !(notStarted && roomMode) && (
        <div onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()} style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: 'var(--mm-surface-glass)' }}>
          {!notStarted && <div style={{ fontWeight: 800, fontSize: roomMode ? 'calc(15 * var(--mm-px))' : 'calc(12.5 * var(--mm-px))', color: 'var(--mm-text-strong)', lineHeight: 1.35 }}>{suggestion.headline}</div>}
          {!roomMode && (
            <>
              <div style={{ marginTop: 3, fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)', lineHeight: 1.45 }}>{suggestion.why}</div>
              {onSupportAction && (
                <button type="button" onClick={() => onSupportAction(SUPPORT_EVENT_KIND.TEACHER_INTERVENTION, SUPPORT_EVENT_STAGE.ACTION_TAKEN, null, { coachingSuggestion: suggestion })} style={{ marginTop: 6, padding: '5px 8px', borderRadius: 7, border: '1px solid #188038', background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', fontWeight: 900, fontSize: 'calc(11.5 * var(--mm-px))', cursor: 'pointer' }}>
                  Use this move
                </button>
              )}
            </>
          )}
        </div>
      )}

      {((row.flags.length > 0 && !notStarted) || integritySignal) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
          {(row.openedOnly ? [] : row.flags).map((flag) => (
            <span key={flag} style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 600, padding: '2px 7px', borderRadius: 999, background: 'var(--mm-surface)', border: `1px solid ${style.border}`, color: style.chip }}>
              {FLAG_LABEL[flag] || flag}
            </span>
          ))}
          {integritySignal && <span style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 800, padding: '2px 7px', borderRadius: 999, background: 'var(--mm-warning-soft)', border: '1px solid #d9a400', color: 'var(--mm-warning-text)' }}>Integrity review</span>}
        </div>
      )}
      {/* Teacher signals: read only for a student whose heartbeat says there
          are some, and never on the projector (it names a student's attempt). */}
      {showAttemptSignals && !roomMode && teacherEmail && live?.assignmentId && Number(live?.attemptSignalCount) > 0 && (
        <WorthAConversationTile
          compact
          studentId={row.id}
          studentName={row.nameMissing ? '' : row.name}
          assignmentId={live.assignmentId}
          teacherEmail={teacherEmail}
        />
      )}
      {!roomMode && row.flags.includes(LIVE_FLAGS.HELP_REQUESTED) && (
        <HelpAcknowledgeControls studentId={row.id} live={live} teacherEmail={teacherEmail} />
      )}

      {onSupportAction && (row.flags.length > 0 || integritySignal) && !roomMode && (
        <SupportActions folded={notStarted} style={{ marginTop: 9, paddingTop: 8, borderTop: '1px solid rgba(95,99,104,.18)', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button type="button" onClick={() => onSupportAction(SUPPORT_EVENT_KIND.WATCH_PRACTICE, SUPPORT_EVENT_STAGE.ACTION_TAKEN)} style={smallButtonStyle}>Watch Practice</button>
          {onRecommendPath && live?.currentTeksCode && (
            <button type="button" disabled={pathInterventionBusy} onClick={() => onRecommendPath(live.currentTeksCode)} title="Put this TEKS at the front of this student's personal My Math Path recommendations for 48 hours. Normal prerequisites still apply." style={{ ...smallButtonStyle, borderColor: '#188038', background: pathInterventionBusy ? 'var(--mm-surface-control)' : 'var(--mm-success-bg)', color: 'var(--mm-success-text)', cursor: pathInterventionBusy ? 'wait' : 'pointer' }}>
              {pathInterventionBusy ? 'Updating Path…' : `Recommend ${live.currentTeksCode} in Path`}
            </button>
          )}
          {onAdjustPath && <button type="button" onClick={onAdjustPath} style={{ ...smallButtonStyle, borderColor: '#1a73e8', background: 'var(--mm-primary-subtle)', color: 'var(--mm-primary-text)' }}>Adjust Path</button>}
          <button type="button" onClick={() => onSupportAction(SUPPORT_EVENT_KIND.SMALL_GROUP, SUPPORT_EVENT_STAGE.TEACHER_CONFIRMED)} style={smallButtonStyle}>Small-group candidate</button>
          {(row.flags.includes(LIVE_FLAGS.IDLE) || row.flags.includes(LIVE_FLAGS.BEHIND_PACE)) && (
            <button type="button" onClick={() => onSupportAction(SUPPORT_EVENT_KIND.OFF_TASK_CONCERN, SUPPORT_EVENT_STAGE.TEACHER_CONFIRMED)} style={{ ...smallButtonStyle, borderColor: '#b06000', background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)' }}>Confirm off-task</button>
          )}
          <button type="button" onClick={() => onSupportAction(SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP, SUPPORT_EVENT_STAGE.TEACHER_CONFIRMED)} style={smallButtonStyle}>Parent follow-up</button>
          {integritySignal && (
            <>
              <button type="button" onClick={() => onSupportAction(SUPPORT_EVENT_KIND.INTEGRITY_REVIEW, SUPPORT_EVENT_STAGE.TEACHER_CONFIRMED, integritySignal)} style={{ ...smallButtonStyle, borderColor: '#d9a400', background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)' }}>Log integrity review</button>
              <button type="button" onClick={() => onSupportAction(SUPPORT_EVENT_KIND.SIGNAL_DISMISSED, SUPPORT_EVENT_STAGE.DISMISSED, integritySignal)} style={smallButtonStyle}>Dismiss pattern</button>
            </>
          )}
        </SupportActions>
      )}
      {onSpotlight && live?.assignmentId && (
        <button type="button" onClick={(event) => { event.stopPropagation(); onSpotlight(row); }} style={{ ...smallButtonStyle, marginTop: 8, borderColor: '#681da8', background: 'var(--mm-accent-subtle)', color: 'var(--mm-accent-text)' }}>Ask to Present</button>
      )}
    </div>
  );
}

// On a phone, a class of 26 where 22 have not started was 17 screens of one card. Each is one line there, and a press opens the card.
function NotStartedLine({ row, folded, children }) {
  if (!folded) return children;
  const style = SEVERITY_STYLE[row.severity] || SEVERITY_STYLE[LIVE_SEVERITY.OK];
  return (
    <details className="tw-disclosure" data-not-started-line={row.id} style={{ minWidth: 0, border: 0, background: 'none' }}>
      <summary style={{ flexWrap: 'nowrap', padding: '9px 14px', border: `2px solid ${style.border}`, borderRadius: 12, background: style.background }}>
        <span style={{ flex: 1, minWidth: 0, fontWeight: 700, overflowWrap: 'anywhere' }}>{row.name}{row.nameMissing && row.idLabel ? ` · ${row.idLabel}` : ''}</span>
        <span style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 700, whiteSpace: 'nowrap', color: row.severity === LIVE_SEVERITY.OK ? 'var(--mm-text-muted)' : style.chip }}>{row.headline}</span>
      </summary>
      <div style={{ marginTop: 6 }}>{children}</div>
    </details>
  );
}

function withClassworkStates(roster, selectedAssignment, progressPositions) {
  if (!selectedAssignment) return roster;
  return roster.map((student) => {
    const live = student?.liveStatus;
    if (!live || String(live.assignmentId || '') !== String(selectedAssignment.id || '')) return student;
    const progress = String(live.questionStates || '');
    const classworkQuestionStates = progressPositions.map((position) => progress[position] || '.').join('');
    return { ...student, liveStatus: { ...live, classworkQuestionStates } };
  });
}

function WalkthroughCard({ row, onChecked, onOpenStudent, classPoints = null, teacherEmail = '', onInspect = null }) {
  const style = WALKTHROUGH_STYLE[row.status] || WALKTHROUGH_STYLE[WALKTHROUGH_STATUS.ELSEWHERE];
  const attendanceMark = normalizeLiveAttendance(row.attendance).mark;
  return (
    <div style={{ padding: '12px 14px', borderRadius: 12, border: `2px solid ${style.border}`, background: style.background, display: 'grid', gap: 7 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <strong style={{ color: 'var(--mm-text-strong)' }}>
          {row.name}
          {row.nameMissing && row.idLabel && <span data-student-id-label="true" style={{ marginLeft: 6, fontSize: 'calc(11 * var(--mm-px))', fontWeight: 600, color: 'var(--mm-text-muted)' }}>{row.idLabel}</span>}
        </strong>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {attendanceMark === LIVE_ATTENDANCE_MARK.LATE && <span style={{ fontSize: 'calc(10.5 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-warning-text)', background: 'var(--mm-warning-soft)', borderRadius: 999, padding: '2px 6px' }}>Late arrival</span>}
          <span style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, color: style.color }}>{style.label}</span>
        </div>
      </div>
      {classPoints && (
        <ClassPointsMiniControl
          balance={classPoints.balance}
          unavailable={classPoints.unavailable}
          onAward={classPoints.onAward ? () => classPoints.onAward(row) : null}
        />
      )}
      <div style={{ fontSize: 'calc(12.5 * var(--mm-px))', fontWeight: 800, color: style.color }}>{row.reason}</div>
      {row.live?.assignmentId && (
        <div style={{ fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
          {String(row.live.activityRole || 'activity').toUpperCase()} Q{Number(row.live.sectionQuestionIndex ?? 0) + 1}
          {row.live.currentAttempts > 0 && ` · ${row.live.currentAttempts} attempt${row.live.currentAttempts === 1 ? '' : 's'}`}
          {' · '}{({
            [LIVE_ACTIVITY.WORKING]: 'Working',
            [LIVE_ACTIVITY.VIEWING]: 'Viewing',
            [LIVE_ACTIVITY.RECENT]: 'Recently active',
            [LIVE_ACTIVITY.AWAY]: 'Away',
            [LIVE_ACTIVITY.DISCONNECTED]: 'Disconnected',
            [LIVE_ACTIVITY.NOT_STARTED]: 'Not started',
          })[row.activityState] || 'Viewing'}
        </div>
      )}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {onOpenStudent && <button type="button" onClick={() => onOpenStudent(row.id)} style={smallButtonStyle}>View work</button>}
        {onInspect && (
          <button
            type="button"
            data-live-inspect={row.id}
            onClick={onInspect}
            aria-label={`Inspect the answer to ${liveQuestionName(row.live)} for ${formatStudentLabel({ studentId: row.id, displayName: row.nameMissing ? '' : row.name }, { lastFirst: false })}`}
            style={{ ...smallButtonStyle, borderColor: '#1a73e8', background: 'var(--mm-primary-subtle)', color: 'var(--mm-primary-text)' }}
          >
            Inspect answer
          </button>
        )}
        {row.status === WALKTHROUGH_STATUS.NEEDS_CHECK && !row.checked && (
          <button type="button" onClick={() => onChecked(row.id)} style={{ ...smallButtonStyle, borderColor: '#188038', background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' }}>Checked</button>
        )}
      </div>
      {row.helpRequested && <HelpAcknowledgeControls studentId={row.id} live={row.live} teacherEmail={teacherEmail} />}
    </div>
  );
}

// Phase 2 of Classroom Live: teach the actual assignment from the existing
// student-preview runtime, and let the teacher's real position there become
// the room's pace reference. This panel only ever shows lessons assigned to
// the active class and never a library assignment the class was not given.
function LiveTeachingPanel({
  activeClassId,
  activeClassLabel = '',
  teachableAssignments,
  liveTeachingActive,
  liveTeachingAssignmentId,
  teachingAssignmentTitle,
  classworkPositionLabel,
  onTeach,
  onResume,
  onEndTeaching,
}) {
  const [requestedChoiceId, setChoiceId] = useState('');
  // A choice made for another class (or a lesson that has since closed) is
  // not offered, so it is not selected either.
  const choiceId = resolveWalkthroughSelection({ eligibleAssignments: teachableAssignments, selectedId: requestedChoiceId }) || '';

  if (!activeClassId) {
    return (
      <div style={{ margin: '-4px 0 14px', padding: '12px 14px', borderRadius: 12, border: '1px dashed var(--mm-border)', color: 'var(--mm-text-muted)', fontSize: 'calc(12.5 * var(--mm-px))' }}>
        Choose an active class above to teach a lesson live.
      </div>
    );
  }

  if (liveTeachingActive) {
    return (
      <div style={{ margin: '-4px 0 14px', padding: '12px 14px', borderRadius: 12, border: '2px solid #188038', background: 'var(--mm-success-bg)', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontWeight: 900, color: 'var(--mm-success-text)' }}>Teaching: {teachingAssignmentTitle || 'Untitled'}</div>
          <div style={{ marginTop: 2, fontSize: 'calc(12.5 * var(--mm-px))', color: 'var(--mm-success-text)' }}>Teacher exemplar: {classworkPositionLabel}</div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" onClick={onResume} style={{ ...smallButtonStyle, borderColor: '#188038', background: 'var(--mm-surface)', color: 'var(--mm-success-text)' }}>Resume Teaching</button>
          <button type="button" onClick={() => onTeach(liveTeachingAssignmentId, { forceRestart: true, classId: activeClassId })} style={smallButtonStyle}>Restart Fresh</button>
          <button type="button" onClick={onEndTeaching} style={{ ...smallButtonStyle, borderColor: '#d93025', background: 'var(--mm-surface)', color: 'var(--mm-error-text)' }}>End Teaching</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ margin: '-4px 0 14px', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface-tint)', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ fontWeight: 900, color: 'var(--mm-primary-text)' }}>Live Teaching</div>
      {teachableAssignments.length === 0 ? (
        <span style={{ fontSize: 'calc(12.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>No active assignments for {activeClassLabel || 'this class'}.</span>
      ) : (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', minWidth: 0, maxWidth: '100%' }}>
          <select value={choiceId} onChange={(event) => setChoiceId(event.target.value)} style={controlStyle} aria-label="Lesson to teach">
            <option value="">Choose a lesson…</option>
            {teachableAssignments.map((assignment) => <option key={assignment.id} value={assignment.id}>{assignment.title || 'Untitled'}</option>)}
          </select>
          <button
            type="button"
            disabled={!choiceId}
            onClick={() => onTeach(choiceId, { classId: activeClassId })}
            style={{ ...smallButtonStyle, borderColor: '#1a73e8', background: choiceId ? 'var(--mm-primary-soft)' : 'var(--mm-surface-control)', color: 'var(--mm-primary-text)', cursor: choiceId ? 'pointer' : 'not-allowed' }}
          >
            Teach This Lesson
          </button>
        </div>
      )}
    </div>
  );
}


// A prominent-but-compact "welcome back" banner. It lives here, not behind a
// settings toggle, because the whole point is that a teacher taking
// attendance sees it at the moment the student is standing in front of them.
function ReturnCheckInPanel({ candidates, onCheckIn, onCheckInAll, onOpenStudent, busyKey, showStudentId = true }) {
  const open = candidates.filter((candidate) => candidate.status === 'open');
  if (!open.length) return null;

  return (
    <div style={{ margin: '-4px 0 14px', padding: '12px 14px', borderRadius: 12, border: '2px solid #1a73e8', background: 'var(--mm-primary-subtle)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
        <div style={{ fontWeight: 900, color: 'var(--mm-primary-text)' }}>Welcome back · {open.length} returning today</div>
        {open.length > 1 && <button type="button" onClick={onCheckInAll} style={{ ...smallButtonStyle, borderColor: '#1a73e8', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)' }}>Check in all</button>}
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        {open.map((candidate) => {
          const missedLabel = candidate.missedWork.length
            ? candidate.missedWork.map((entry) => entry.title).join(', ')
            : 'No MathMaster lesson/assignment linked to this meeting';
          const extensionLabel = candidate.extensions[0]
            ? `Extension through ${candidate.extensions[0].dateKey}`
            : null;
          const busy = busyKey === candidate.key;
          return (
            <div key={candidate.key} style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-tint-border)', borderRadius: 9, padding: '9px 11px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <strong style={{ fontSize: 'calc(13 * var(--mm-px))' }}>{showStudentId ? candidate.studentLabel : candidate.studentName || STUDENT_NAME_UNAVAILABLE} is back today</strong>
                <div style={{ fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)', marginTop: 2 }}>
                  {candidate.meetingsMissed > 1 ? `Back after ${candidate.meetingsMissed} missed class meetings` : 'Absent last class'}
                  {' · '}Missed: {missedLabel}
                  {candidate.missedWork.length > 0 && ` · ${candidate.missedWork.length} assignment${candidate.missedWork.length === 1 ? '' : 's'} affected`}
                  {extensionLabel && ` · ${extensionLabel}`}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {onOpenStudent && candidate.missedWork.length > 0 && (
                  <button type="button" onClick={() => onOpenStudent(candidate.studentId)} style={smallButtonStyle}>View Missed Work</button>
                )}
                {onOpenStudent && extensionLabel && (
                  <button type="button" onClick={() => onOpenStudent(candidate.studentId)} style={smallButtonStyle}>Review Extension</button>
                )}
                <button type="button" disabled={busy} onClick={() => onCheckIn(candidate)} style={{ ...smallButtonStyle, borderColor: '#188038', background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', opacity: busy ? 0.6 : 1 }}>
                  {busy ? 'Checking in…' : 'Check In'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Room, Walkthrough and Attention are the tabs of one panel (TT27): the ids that
// tie each tab to the panel and the panel back to the selected tab.
const LIVE_CLASS_MODES = ['room', 'walkthrough', 'attention'];
const LIVE_CLASS_PANEL_ID = 'live-class-panel';
const liveClassTabId = (mode) => `live-class-tab-${mode}`;

export default function LiveClassMonitor({
  students = [],
  assignments = [],
  timerAssignments = null,
  classPeriods = [],
  initialClassPeriod = 'all',
  nowValue = Date.now(),
  onOpenStudent = null,
  learningProfilesByStudentId = {},
  activeClassId = null,
  classes = [],
  classSchedule = null,
  supportEvents = [],
  onRecordSupportEvent = null,
  onRecommendPersonalPath = null,
  pathInterventionBusyStudentId = null,
  onOpenWeeklyPath = null,
  attendanceByStudentId = {},
  teacherUid = '',
  teacherEmail = '',
  teacherLabel = 'Your teacher',
  liveTeachingSession = null,
  onTeachAssignment = null,
  onResumeTeaching = null,
  onEndLiveTeaching = null,
  // "Live view" from an assignment: focus the room on that assignment. A new
  // focusKey re-applies it even when the same assignment is chosen again.
  focusAssignmentId = null,
  focusKey = null,
  // Marking periods decide whether an assignment is current work
  // (assignmentAvailability.js). Missing settings resolve to the single
  // default "current" bucket, exactly as the Grade Center reads them.
  gradingPeriodSettings = null,
  // Told whether the Large room tiles are on (the view a teacher projects),
  // so Teacher Home can keep students' private questions off it (TT26).
  onProjectingChange = null,
  // Opens the Response Inspector (#249) — the gradebook's own screen and
  // callable — on a student's current question: { studentId, assignmentId,
  // questionIndex }.
  onInspectResponse = null,
}) {
  const [classPeriod, setClassPeriod] = useState(initialClassPeriod || 'all');
  const [assignmentId, setAssignmentId] = useState(() => focusAssignmentId || 'all');
  const [mode, setMode] = useState('room');
  const [roomMode, setRoomMode] = useState(false);
  // Large room tiles are what a teacher puts on the projector: no student id
  // is shown there. The ordinary Room view is the teacher's own screen, so a
  // nameless student keeps the labelled 'ID x' line that tells them apart.
  const projecting = mode === 'room' && roomMode;
  const phone = usePhoneWidth();
  useEffect(() => {
    onProjectingChange?.(projecting);
  }, [projecting, onProjectingChange]);
  useEffect(() => () => onProjectingChange?.(false), [onProjectingChange]);
  const [teacherQuestionIndex, setTeacherQuestionIndex] = useState(0);
  const [walkthroughFilter, setWalkthroughFilter] = useState('needsCheck');
  const [checkedStudentIds, setCheckedStudentIds] = useState([]);
  const [showAttendance, setShowAttendance] = useState(false);
  const [attendanceOverrides, setAttendanceOverrides] = useState({});
  const [attendanceBusyStudentId, setAttendanceBusyStudentId] = useState(null);
  const [returnCheckInBusyKey, setReturnCheckInBusyKey] = useState(null);

  const [spotlightRequests, setSpotlightRequests] = useState([]);
  const [spotlightFrame, setSpotlightFrame] = useState(null);
  const [spotlightMessage, setSpotlightMessage] = useState('');
  const [spotlightClock, setSpotlightClock] = useState(() => Date.now());

  // Class Points: a live projection of the authoritative classPointAccounts
  // balances for THIS class, scoped by the same authorizedTeacherEmails +
  // classId shape the Firestore rules and index already use (see
  // classPointsClient.js). A read failure never breaks Live Classroom — it
  // just marks balances unavailable rather than throwing.
  const [classPointBalances, setClassPointBalances] = useState({});
  const [classPointsUnavailable, setClassPointsUnavailable] = useState(false);
  const [showClassPoints, setShowClassPoints] = useState(false);
  const [awardDialogStudent, setAwardDialogStudent] = useState(null);

  useEffect(() => {
    setClassPointBalances({});
    setClassPointsUnavailable(false);
    if (!teacherEmail || !activeClassId) return undefined;
    return watchClassPointAccounts(
      db,
      { teacherEmail, classId: activeClassId },
      (balances) => { setClassPointsUnavailable(false); setClassPointBalances(balances); },
      () => setClassPointsUnavailable(true),
    );
  }, [teacherEmail, activeClassId]);

  // WHO THE SPOTLIGHT LISTENERS COVER, AS A VALUE. `students` is a new array
  // every time presence flushes (up to once a second while a class works), with
  // the same students in it. Keyed on that array, the listeners below were torn
  // down and opened again on every flush: one new query per eight students, each
  // with a fresh `expiresAt > now` (so never one Firestore could resume), and
  // the requests and the presented frame emptied until the new ones answered.
  // They follow the class's roster now, and only a change in who is in it.
  const spotlightRosterKey = useMemo(() => (activeClassId ? JSON.stringify([...new Set(
    spotlightWatchableStudents(studentsInClass({ students, classes, classId: activeClassId }), activeClassId)
      .map((student) => String(student?.id || student?.studentId || '').trim())
      .filter(Boolean),
  )]) : '[]'), [students, classes, activeClassId]);
  const spotlightStudentIds = useMemo(() => JSON.parse(spotlightRosterKey), [spotlightRosterKey]);

  useEffect(() => {
    setSpotlightRequests([]);
    setSpotlightFrame(null);
    if (!teacherEmail || !activeClassId || spotlightStudentIds.length === 0) return undefined;

    const requestsByQuery = new Map();
    const unsubscribers = activeTeacherSpotlightQueries(db, {
      teacherEmail, classId: activeClassId, studentIds: spotlightStudentIds,
    }).map((spotlightQuery, index) => onSnapshot(
      spotlightQuery,
      (snapshot) => {
        requestsByQuery.set(index, snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })));
        const merged = new Map(
          [...requestsByQuery.values()].flat().map((entry) => [entry.id, entry]),
        );
        setSpotlightClock(Date.now());
        setSpotlightRequests([...merged.values()]);
      },
      () => setSpotlightMessage('Spotlight connection is unavailable. Student work is unaffected.'),
    ));

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [teacherEmail, activeClassId, spotlightStudentIds]);

  const activeSpotlight = useMemo(() => spotlightRequests
    .filter((entry) => [SPOTLIGHT_STATUS.REQUESTED, SPOTLIGHT_STATUS.ACCEPTED].includes(entry.status))
    .filter((entry) => entry.classId === activeClassId)
    .filter((entry) => (entry.expiresAt?.toMillis?.() || 0) > spotlightClock)
    .sort((a, b) => (b.requestedAt?.toMillis?.() || 0) - (a.requestedAt?.toMillis?.() || 0))[0] || null, [spotlightRequests, activeClassId, spotlightClock]);

  useEffect(() => {
    if (!activeSpotlight) return undefined;
    return scheduleSpotlightExpiry({
      request: activeSpotlight,
      onExpire: () => {
        setSpotlightFrame(null);
        setSpotlightClock(activeSpotlight.expiresAt?.toMillis?.() || Date.now());
      },
    });
  }, [activeSpotlight?.id, activeSpotlight?.expiresAt]);

  useEffect(() => {
    setSpotlightFrame(null);
    if (activeSpotlight?.status !== SPOTLIGHT_STATUS.ACCEPTED) return undefined;
    return onSnapshot(doc(db, SPOTLIGHT_FRAME_COLLECTION, activeSpotlight.id), (snapshot) => {
      setSpotlightFrame(snapshot.exists() ? snapshot.data() : null);
    }, () => setSpotlightMessage('Spotlight connection is unavailable. Student work is unaffected.'));
  }, [activeSpotlight?.id, activeSpotlight?.status]);

  const requestSpotlight = async (row) => {
    if (!row.live?.assignmentId) {
      setSpotlightMessage('Student must have a MathMaster assignment open to present.');
      return;
    }
    if (!activeClassId || !teacherEmail || !teacherUid) {
      setSpotlightMessage('Choose an authoritative class before requesting Spotlight.');
      return;
    }
    const requestRef = doc(collection(db, SPOTLIGHT_REQUEST_COLLECTION));
    // The public label is built from the ROSTER record only. The live row's
    // name is a teacher-screen display string ("Name unavailable"), and this
    // label is shown to the class — never fall back to it, or to the id.
    const student = roster.find((entry) => String(entry.id || entry.studentId) === String(row.id)) || null;
    try {
      if (globalThis.__BROWSER_CARRIES_DISTRICT__) await db.callerDistrictReady();
      await setDoc(requestRef, {
        schemaVersion: 1, requestId: requestRef.id, classId: activeClassId,
        studentId: row.id, studentLabel: publicStudentLabel(student || {}),
        teacherUid, teacherEmail,
        teacherLabel: String(teacherLabel || 'Your teacher').slice(0, 80),
        status: SPOTLIGHT_STATUS.REQUESTED, assignmentId: row.live.assignmentId,
        questionIndex: Number(row.live?.questionIndex) || 0,
        requestedAt: serverTimestamp(),
        expiresAt: Timestamp.fromMillis(Date.now() + SPOTLIGHT_REQUEST_TTL_MS),
        ...(globalThis.__BROWSER_CARRIES_DISTRICT__ ? db.callerDistrictField() : null),
      });
      setSpotlightMessage('Request sent. Nothing is visible until the student chooses Present Now.');
    } catch {
      setSpotlightMessage('Could not send the Spotlight request. Student work remains private.');
    }
  };

  const stopSpotlight = async () => {
    if (!activeSpotlight) return;
    try {
      await deleteDoc(doc(db, SPOTLIGHT_FRAME_COLLECTION, activeSpotlight.id)).catch(() => {});
      await updateDoc(doc(db, SPOTLIGHT_REQUEST_COLLECTION, activeSpotlight.id), { status: SPOTLIGHT_STATUS.STOPPED, stoppedAt: serverTimestamp(), stoppedBy: 'teacher' });
      setSpotlightFrame(null);
    } catch {
      setSpotlightMessage('Could not stop Spotlight yet. The short-lived session will expire automatically.');
    }
  };

  const roster = useMemo(() => {
    if (activeClassId) return studentsInClass({ students, classes, classId: activeClassId });
    return students.filter((student) => classPeriod === 'all' || (student?.classPeriod || student?.profile?.classPeriod) === classPeriod);
  }, [students, classes, activeClassId, classPeriod]);

  // THE ONE LIST OF ASSIGNMENTS THIS ROOM MAY OFFER — Walkthrough, Live
  // Teaching and the room's assignment filter all read it. It is the selected
  // class's live work only: assigned to THIS class id, current marking period,
  // published, not archived, released, and not past its final cutoff — the
  // same availability rule the student dashboard uses, so anything listed is
  // something every student in this class can open. No class, no list: there
  // is deliberately no fallback to the teacher's whole library.
  const activeClassEntry = useMemo(() => (
    activeClassId ? classes.find((entry) => String(entry?.classId || '') === String(activeClassId)) || null : null
  ), [activeClassId, classes]);
  const activeClassPeriodLabel = activeClassEntry?.period || null;
  // The class name first: two classes can share a period label.
  const activeClassLabel = activeClassEntry?.name || activeClassEntry?.period || '';
  // Availability changes on the minute (release, final cutoff), not on every
  // clock tick, so the list is recomputed once a minute rather than per tick.
  const eligibilityMinute = Math.floor(Number(nowValue) / 60_000);
  const eligibleAssignments = useMemo(() => walkthroughAssignmentsForClass({
    assignments,
    classId: activeClassId,
    classPeriod: activeClassPeriodLabel,
    nowValue: eligibilityMinute * 60_000,
    gradingPeriodSettings,
  }), [assignments, activeClassId, activeClassPeriodLabel, eligibilityMinute, gradingPeriodSettings]);
  const eligibleAssignmentIds = useMemo(() => new Set(eligibleAssignments.map((assignment) => String(assignment.id))), [eligibleAssignments]);
  const teachableAssignments = eligibleAssignments;
  // The class has nothing it can open, or is sitting a Test, so nobody in it is late (liveAttendance.js).
  const bell = getPeriodWindow(classSchedule, activeClassId ? activeClassPeriodLabel : classPeriod, nowValue);
  const testLine = testOpenLine(eligibleAssignments, activeClassId, bell, nowValue);
  // Nor is anybody late with no class in session: every period together, or the period of a bell that has rung. A period
  // picked by hand that has no bell times is watched as before: no clock can say it is over.
  const nothingOpen = testLine ? 'test' : activeClassId ? eligibleAssignments.length === 0 : !(bell ? nowValue >= bell.start && nowValue <= bell.end : classPeriod !== 'all') && 'between';

  // Switching class starts the room over: no assignment, question position or
  // "checked" mark from the previous class may carry into this one. The
  // derived guards below also hold during the render before this runs.
  //
  // One effect, because an assignment's "Live view" changes the class AND asks
  // for an assignment in the same commit: the focus must win over the reset.
  // A focused assignment is still only shown if it is live work for the class.
  const previousClassIdRef = useRef(activeClassId);
  const appliedFocusKeyRef = useRef(focusKey);
  useEffect(() => {
    const classChanged = previousClassIdRef.current !== activeClassId;
    previousClassIdRef.current = activeClassId;
    const newFocus = Boolean(focusKey && focusAssignmentId && focusKey !== appliedFocusKeyRef.current);
    if (newFocus) appliedFocusKeyRef.current = focusKey;
    if (classChanged) {
      setTeacherQuestionIndex(0);
      setCheckedStudentIds([]);
      setAttendanceOverrides({});
    }
    if (newFocus) setAssignmentId(focusAssignmentId);
    else if (classChanged) setAssignmentId('all');
  }, [activeClassId, focusKey, focusAssignmentId]);

  // Pace must follow the teacher's REAL exemplar position while Live
  // Teaching is active for this class, not a disconnected manual counter.
  // A saved session is followed only while its assignment is still live work
  // for THIS class. A stale one (archived, closed, last marking period, never
  // assigned here) is not restored into the room; App retires the record.
  const liveTeachingSessionForClass = Boolean(liveTeachingSession?.active)
    && String(liveTeachingSession.classId || '') === String(activeClassId || '');
  const liveTeachingActiveForClass = liveTeachingSessionForClass
    && eligibleAssignmentIds.has(String(liveTeachingSession.assignmentId || ''));
  const liveTeachingStale = liveTeachingSessionForClass && !liveTeachingActiveForClass;

  // The manual choice survives only while it is still offered for this class.
  // With no choice, Walkthrough follows this class's most relevant live
  // assignment (the list is already in teacher order), so switching class
  // mid-Walkthrough lands on that class's lesson, never the previous one's.
  const manualAssignmentId = resolveWalkthroughSelection({ eligibleAssignments, selectedId: assignmentId === 'all' ? null : assignmentId })
    || (mode === 'walkthrough' ? eligibleAssignments[0]?.id : null)
    || 'all';
  const displayAssignmentId = liveTeachingActiveForClass ? liveTeachingSession.assignmentId : manualAssignmentId;
  const selectedAssignment = useMemo(() => eligibleAssignments.find((assignment) => String(assignment.id) === String(displayAssignmentId)) || null, [eligibleAssignments, displayAssignmentId]);
  const selectedClasswork = useMemo(() => classworkModel(selectedAssignment), [selectedAssignment]);

  // A Live Teaching session has NO Classwork pace until the teacher actually
  // reaches Classwork. Do not let the legacy manual counter silently become
  // the room's pace reference during an opening Warm-Up.
  const liveTeachingPaceReady = !liveTeachingActiveForClass
    || Number.isInteger(liveTeachingSession?.classworkQuestionPosition);
  const effectiveTeacherQuestionIndex = liveTeachingActiveForClass
    ? (Number.isInteger(liveTeachingSession?.classworkQuestionPosition)
      ? liveTeachingSession.classworkQuestionPosition
      : null)
    : teacherQuestionIndex;

  // Jump the room into Walkthrough, once per session (a fresh start or a
  // restart), so the exemplar the teacher just opened is what the room sees.
  // After that a teacher is free to switch to Room/Attention without being
  // fought back into Walkthrough on every render.
  const liveTeachingSessionKey = liveTeachingActiveForClass
    ? `${liveTeachingSession.classId}:${liveTeachingSession.assignmentId}:${liveTeachingSession.startedAt}`
    : null;
  const seenLiveTeachingSessionKey = useRef(null);
  useEffect(() => {
    if (liveTeachingSessionKey && liveTeachingSessionKey !== seenLiveTeachingSessionKey.current) {
      setMode('walkthrough');
      setCheckedStudentIds([]);
    }
    seenLiveTeachingSessionKey.current = liveTeachingSessionKey;
  }, [liveTeachingSessionKey]);
  const attendanceDateKey = useMemo(() => localAttendanceDateKey(nowValue), [nowValue]);
  const activeClassRecord = useMemo(() => (
    activeClassId ? classes.find((entry) => String(entry?.classId || '') === String(activeClassId)) || null : null
  ), [activeClassId, classes]);
  const attendanceClassPeriod = activeClassRecord?.period || (classPeriod !== 'all' ? classPeriod : null);

  const eventAttendance = useMemo(() => attendanceByStudentForDay({
    supportEvents,
    classId: activeClassId || null,
    classPeriod: activeClassId ? null : attendanceClassPeriod,
    dateKey: attendanceDateKey,
  }), [supportEvents, activeClassId, attendanceClassPeriod, attendanceDateKey]);

  const effectiveAttendance = useMemo(() => {
    const result = {};
    roster.forEach((student) => {
      const id = String(student?.id || student?.studentId || '');
      if (!id) return;
      const embedded = student?.attendanceToday || student?.currentAttendance || null;
      if (embedded) result[id] = embedded;
    });
    Object.assign(result, attendanceByStudentId || {}, eventAttendance, attendanceOverrides);
    return result;
  }, [attendanceByStudentId, attendanceOverrides, eventAttendance, roster]);

  // Missed-instruction linking must be able to see a lesson that has since
  // CLOSED — a student back after two missed meetings needs to see what
  // those meetings covered even though the assignment's deadline has passed.
  // `assignments` here is already filtered to "currently open"; `timerAssignments`
  // is the unfiltered list (see activeSectionTimers below for the same pattern).
  const returnCheckInSourceAssignments = Array.isArray(timerAssignments) ? timerAssignments : assignments;

  const todayClassMeets = useMemo(() => (
    Boolean(attendanceClassPeriod) && classMeetsToday({
      schedule: classSchedule, classPeriod: attendanceClassPeriod, dateKey: attendanceDateKey, nonInstructionalKeys: SCHOOL_NON_INSTRUCTIONAL_KEYS,
    })
  ), [classSchedule, attendanceClassPeriod, attendanceDateKey]);

  const returnCheckIns = useMemo(() => {
    if (!todayClassMeets) return [];
    return resolveReturnCheckIns({
      roster,
      supportEvents,
      assignments: returnCheckInSourceAssignments,
      classId: activeClassId || null,
      classPeriod: attendanceClassPeriod,
      schedule: classSchedule,
      nonInstructionalKeys: SCHOOL_NON_INSTRUCTIONAL_KEYS,
      todayDateKey: attendanceDateKey,
    });
  }, [todayClassMeets, roster, supportEvents, returnCheckInSourceAssignments, activeClassId, attendanceClassPeriod, classSchedule, attendanceDateKey]);

  const handleReturnCheckIn = async (candidate, { dismissed = false } = {}) => {
    if (!onRecordSupportEvent) return;
    setReturnCheckInBusyKey(candidate.key);
    try {
      await onRecordSupportEvent(buildReturnCheckInEvent({ candidate, actorEmail: teacherEmail, nowValue, dismissed }));
    } catch (error) {
      console.error('Could not record the return check-in:', error);
    } finally {
      setReturnCheckInBusyKey(null);
    }
  };

  // Sequential rather than Promise.all: each write reuses the same
  // optimistic busy-key state handleReturnCheckIn manages one at a time.
  const handleCheckInAllReturns = async () => {
    const open = returnCheckIns.filter((candidate) => candidate.status === 'open');
    await open.reduce((chain, candidate) => chain.then(() => handleReturnCheckIn(candidate)), Promise.resolve());
  };

  const monitoredRoster = useMemo(() => roster.filter((student) => {
    const id = String(student?.id || student?.studentId || '');
    return !attendanceIsAbsent(effectiveAttendance[id]);
  }), [roster, effectiveAttendance]);

  const walkthroughRoster = useMemo(() => withClassworkStates(monitoredRoster, selectedAssignment, selectedClasswork.progressPositions), [monitoredRoster, selectedAssignment, selectedClasswork]);

  const walkthrough = useMemo(() => {
    if (!liveTeachingPaceReady) {
      return {
        all: [],
        needsCheck: [],
        onQuestion: [],
        aheadDone: [],
        elsewhere: [],
        visitNext: null,
        bottlenecks: [],
        counts: { present: 0, needsCheck: 0, onQuestion: 0, aheadDone: 0, helpRequests: 0 },
      };
    }
    return buildWalkthroughMonitor({
      students: walkthroughRoster,
      assignmentId: selectedAssignment?.id || null,
      teacherQuestionIndex: effectiveTeacherQuestionIndex,
      checkedStudentIds,
      attendanceByStudentId: effectiveAttendance,
      nowValue,
    });
  }, [walkthroughRoster, selectedAssignment, effectiveTeacherQuestionIndex, liveTeachingPaceReady, checkedStudentIds, effectiveAttendance, nowValue]);

  const { rows, classStats, counts } = useMemo(() => calmWhenNothingOpen(summarizeLiveClass(monitoredRoster, {
    nowValue,
    assignmentId: displayAssignmentId === 'all' ? null : displayAssignmentId,
  }), nothingOpen), [monitoredRoster, nowValue, displayAssignmentId, nothingOpen]);

  const absentCount = Math.max(0, roster.length - monitoredRoster.length);
  // TT16: who to see next, from the rows above (no new data). It names
  // students, so it is a teacher's list and never shown while projecting.
  const seeNext = useMemo(() => seeNextQueue({ rows, classStats, nowValue }), [rows, classStats, nowValue]);

  const timerContext = useMemo(() => {
    if (activeClassId) {
      const classRecord = classes.find((entry) => String(entry?.classId || '') === String(activeClassId)) || null;
      return classRecord?.period ? { classId: activeClassId, classPeriod: classRecord.period } : null;
    }
    return classPeriod !== 'all' ? { classId: null, classPeriod } : null;
  }, [activeClassId, classes, classPeriod]);

  // Counted by the new Home's rule, with the bell of the class shown: all periods together have none.
  const { working: workingCount, needsYou: needLookCount } = liveRoomCounts(rows, timerContext && classSchedule && getPeriodWindow(classSchedule, timerContext.classPeriod, nowValue), nowValue);
  // Shown by the same rule: whoever it excuses in a class's first minutes has a calm card.
  const shownRows = useMemo(() => settleRows(rows, timerContext && classSchedule && getPeriodWindow(classSchedule, timerContext.classPeriod, nowValue), nowValue), [rows, timerContext, classSchedule, nowValue]);
  const visibleRows = mode === 'attention' ? shownRows.filter((row) => row.severity !== LIVE_SEVERITY.OK) : shownRows;

  const activeSectionTimers = useMemo(() => {
    if (!timerContext || !classSchedule) return [];
    const sourceAssignments = Array.isArray(timerAssignments) ? timerAssignments : assignments;
    return sourceAssignments
      .filter((assignment) => assignmentIsForStudent(assignment, timerContext))
      .flatMap((assignment) => {
        const warmup = getWarmupState({ assignment, schedule: classSchedule, ...timerContext, nowValue });
        const dol = getDOLState({ assignment, schedule: classSchedule, ...timerContext, nowValue });
        const timers = [];
        if (warmup.status === 'active' && warmup.endsAt) timers.push({ kind: 'Warm-Up', assignment, endsAt: warmup.endsAt, remaining: warmup.millisecondsRemaining });
        if (dol.status === 'active' && dol.endsAt) timers.push({ kind: 'DOL', assignment, endsAt: dol.endsAt, remaining: dol.millisecondsRemaining });
        // Students whose extra time (decision D7) keeps their DOL open past the
        // class's. Never on the projector: it would tell the room who has an
        // accommodation.
        const extraTime = projecting ? null : dolExtraTimeForClass({ assignment, schedule: classSchedule, classContext: timerContext, roster: monitoredRoster, nowValue });
        if (extraTime) {
          timers.push({ kind: 'DOL extra time', assignment, endsAt: extraTime.endsAt, remaining: extraTime.millisecondsRemaining, students: extraTime.students });
        }
        return timers;
      })
      .sort((left, right) => Number(left.remaining || 0) - Number(right.remaining || 0));
  }, [assignments, timerAssignments, classSchedule, timerContext, nowValue, projecting, monitoredRoster]);

  const suggestions = useMemo(() => suggestMovesForClass({ rows: visibleRows, profilesByStudentId: learningProfilesByStudentId }), [visibleRows, learningProfilesByStudentId]);
  const integrityByStudentId = useMemo(() => Object.fromEntries(
    visibleRows
      .filter((row) => !hasDismissedSignal({
        supportEvents,
        studentId: row.id,
        assignmentId: row.live?.assignmentId || null,
        sessionKey: supportSessionKey({ studentId: row.id, assignmentId: row.live?.assignmentId, startedAt: row.live?.startedAt }),
        afterMs: Number(row.live?.startedAt) || 0,
      }))
      .map((row) => [row.id, buildIntegrityReviewSignal({ row, profile: learningProfilesByStudentId[row.id] || null })])
      .filter(([, signal]) => Boolean(signal)),
  ), [visibleRows, learningProfilesByStudentId, supportEvents]);

  const handleAttendanceMark = async (student, mark) => {
    if (!onRecordSupportEvent) return;
    const id = String(student?.id || student?.studentId || '');
    if (!id) return;
    const previous = attendanceOverrides[id];
    const arrivedAt = mark === LIVE_ATTENDANCE_MARK.ABSENT ? null : Number(nowValue);
    setAttendanceOverrides((current) => ({ ...current, [id]: { mark, arrivedAt, markedAt: Number(nowValue) } }));
    setAttendanceBusyStudentId(id);
    try {
      await onRecordSupportEvent(buildLiveAttendanceEvent({
        student,
        mark,
        classId: activeClassId || null,
        classPeriod: attendanceClassPeriod,
        nowValue,
        dateKey: attendanceDateKey,
      }));
    } catch (error) {
      setAttendanceOverrides((current) => {
        const next = { ...current };
        if (previous === undefined) delete next[id];
        else next[id] = previous;
        return next;
      });
      console.error('Could not update live attendance:', error);
    } finally {
      setAttendanceBusyStudentId(null);
    }
  };

  const handleSupportAction = (row, kind, stage, integritySignal = null, extra = {}) => {
    if (!onRecordSupportEvent) return;
    const live = row.live || {};
    const coachingSuggestion = extra?.coachingSuggestion || null;
    const evidence = {
      flags: row.flags,
      severity: row.severity,
      answered: row.counts?.answered ?? 0,
      accuracy: row.counts?.accuracy,
      idleMs: row.idleMs,
      currentAttempts: live.currentAttempts,
      focusLossCount: live.focusLossCount,
      rapidCorrectCount: live.rapidCorrectCount,
      rapidDeepCorrectCount: live.rapidDeepCorrectCount,
      timedIndependentCorrectCount: live.timedIndependentCorrectCount,
      sessionActiveSeconds: live.sessionActiveSeconds,
      ...(coachingSuggestion ? { coachingMove: coachingSuggestion.move, coachingHeadline: coachingSuggestion.headline, coachingWhy: coachingSuggestion.why } : {}),
      ...(integritySignal?.evidence || {}),
    };
    const summary = coachingSuggestion
      ? `Teacher used the live coaching move: ${coachingSuggestion.headline}`
      : kind === SUPPORT_EVENT_KIND.SIGNAL_DISMISSED ? 'Teacher reviewed and dismissed the unusual-response signal.'
      : kind === SUPPORT_EVENT_KIND.INTEGRITY_REVIEW ? 'Teacher marked the unusual response pattern for integrity review. This is not a cheating finding.'
      : kind === SUPPORT_EVENT_KIND.OFF_TASK_CONCERN ? 'Teacher confirmed an off-task/productivity concern after reviewing the live signal.'
      : kind === SUPPORT_EVENT_KIND.WATCH_PRACTICE ? 'Teacher added the student to the live Watch Practice list.'
      : kind === SUPPORT_EVENT_KIND.SMALL_GROUP ? 'Teacher added the student as a small-group candidate.'
      : 'Teacher added the student to Parent Follow-Up for review.';

    onRecordSupportEvent({
      // A name only when one is on file; readers resolve null by studentId.
      kind, stage, studentId: row.id, studentName: row.nameMissing ? null : row.name,
      classId: activeClassId || live.classId || null,
      classPeriod: row.classPeriod || live.classPeriod || null,
      assignmentId: live.assignmentId || null,
      assignmentTitle: live.assignmentTitle || null,
      sessionKey: supportSessionKey({ studentId: row.id, assignmentId: live.assignmentId, startedAt: live.startedAt }),
      source: 'liveMonitor', confidence: integritySignal?.confidence || null, summary, evidence,
    });
  };

  // Class Points only appears against an authoritative active class — the
  // same scope the account/history subscriptions above are keyed to — never
  // against the legacy period-only view where no classId exists to award or
  // read against.
  const classPointsForRow = (row) => (activeClassId ? {
    balance: classPointsBalanceFor(classPointBalances, row.id),
    unavailable: classPointsUnavailable,
    onAward: (studentRow) => setAwardDialogStudent({
      id: studentRow.id,
      name: studentRow.nameMissing ? null : studentRow.name,
      // The award dialog opened from the room view may be on the projector.
      showStudentId: !projecting,
    }),
  } : null);

  // THE INSPECTOR FOR THE QUESTION A STUDENT IS ON. The heartbeat names a
  // position; liveInspectorTarget rebuilds the storage index the callable
  // takes, from the assignment as this class has it (closed ones included:
  // a student can still be on one). Offered only once the question has an
  // answer, and never on the projector: it shows a student's answers and the
  // key to the whole room.
  const inspectorAssignments = Array.isArray(timerAssignments) ? timerAssignments : assignments;
  const inspectFor = (row) => {
    if (!onInspectResponse || projecting || !row?.live?.assignmentId) return null;
    const assignment = inspectorAssignments.find((entry) => String(entry?.id || '') === String(row.live.assignmentId)) || null;
    const target = liveInspectorTarget({ studentId: row.id, live: row.live, assignment });
    if (!target?.attempted) return null;
    return () => onInspectResponse({ studentId: target.studentId, assignmentId: target.assignmentId, questionIndex: target.questionIndex });
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    // Entering Walkthrough with nothing chosen picks this class's most
    // relevant live assignment — never another class's, and nothing at all
    // when the class has no live work (the empty state says so).
    if (nextMode === 'walkthrough' && manualAssignmentId === 'all' && eligibleAssignments.length) {
      setAssignmentId(eligibleAssignments[0].id);
      setTeacherQuestionIndex(0);
      setCheckedStudentIds([]);
    }
  };

  // The tab list's keys (platform/interaction/tabListKeys.js): the arrow keys,
  // Home and End move focus between the tabs and select nothing, because
  // Walkthrough picks an assignment on the way in and a click on Attention does
  // not. Enter or Space on a tab is its click, which selects it.
  const tabRefs = useRef({});
  const moveBetweenModes = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const from = LIVE_CLASS_MODES.findIndex((id) => tabRefs.current[id] === event.target);
    if (from < 0) return;
    const to = tabKeyTarget(event.key, from, LIVE_CLASS_MODES.length);
    if (to === null) return;
    event.preventDefault();
    const next = LIVE_CLASS_MODES[to];
    tabRefs.current[next]?.focus();
  };

  const changeAssignment = (nextId) => {
    setAssignmentId(nextId);
    setTeacherQuestionIndex(0);
    setCheckedStudentIds([]);
  };

  const currentQuestion = liveTeachingPaceReady
    ? selectedClasswork.questions[effectiveTeacherQuestionIndex]?.question || null
    : null;
  const bottleneck = walkthrough.bottlenecks.find((entry) => entry.count >= 3) || null;
  const walkRows = walkthroughFilter === 'needsCheck' ? walkthrough.needsCheck
    : walkthroughFilter === 'onQuestion' ? walkthrough.onQuestion
    : walkthroughFilter === 'aheadDone' ? walkthrough.aheadDone
    : walkthrough.all;

  return (
    <section style={{ marginBottom: 28 }}>
      {activeSpotlight?.status === SPOTLIGHT_STATUS.ACCEPTED && <StudentSpotlightView request={activeSpotlight} frame={spotlightFrame} onStop={stopSpotlight} />}
      {activeSpotlight?.status === SPOTLIGHT_STATUS.REQUESTED && <div style={{ marginBottom: 12, padding: '10px 12px', borderRadius: 9, background: 'var(--mm-accent-subtle)', color: 'var(--mm-text)' }}>Waiting for {activeSpotlight.studentLabel || 'the student'} to choose <strong>Present Now</strong>. No work is visible.</div>}
      {spotlightMessage && <div role="status" style={{ marginBottom: 10, fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{spotlightMessage}</div>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 'calc(20 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>Live Class</h2>
        <span style={{ fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
          {workingCount} of {monitoredRoster.length} present students working
          {/* With one lesson chosen, a student in another has no tile: say so, or they are in no number. */}
          {monitoredRoster.length > counts.total && ` · ${monitoredRoster.length - counts.total} on another lesson`}
          {absentCount > 0 && <span> · {absentCount} absent</span>}
          {counts.helpRequests > 0 && <strong data-live-help-count="" style={{ color: 'var(--mm-danger)' }}> · {counts.helpRequests} asked for help</strong>}
          {needLookCount > 0 && <strong style={{ color: 'var(--mm-danger)' }}> · {needLookCount} need a look</strong>}
          {classStats.meanAccuracy !== null && ` · class average ${classStats.meanAccuracy}%`}
        </span>
      </div>

      {testLine && <p className="tw-notice" style={{ marginBottom: 12 }}>{testLine}</p>}

      {/* One Tab stop, the selected tab; the panel below is what the tabs control. */}
      <div role="tablist" aria-label="Live monitoring mode" onKeyDown={moveBetweenModes} style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 12 }}>
        {[
          ['room', 'Room'],
          ['walkthrough', `Walkthrough${!nothingOpen && walkthrough.counts.needsCheck ? ` · ${walkthrough.counts.needsCheck}` : ''}`],
          ['attention', `Attention${needLookCount ? ` · ${needLookCount}` : ''}`],
        ].map(([id, label]) => (
          <button key={id} ref={(node) => { tabRefs.current[id] = node; }} id={liveClassTabId(id)} type="button" role="tab" aria-selected={mode === id} aria-controls={LIVE_CLASS_PANEL_ID} tabIndex={mode === id ? 0 : -1} onClick={() => switchMode(id)} style={{ ...controlStyle, cursor: 'pointer', fontWeight: 900, background: mode === id ? 'var(--mm-primary-soft)' : 'var(--mm-surface)', borderColor: mode === id ? '#1a73e8' : 'var(--mm-border)', color: mode === id ? 'var(--mm-primary-text)' : 'var(--mm-text)' }}>{label}</button>
        ))}
      </div>

      {/* The panel is everything the mode changes: the controls, who to see next and the room or the
          walkthrough. It is not re-indented, so as to leave the lines under it as they were. */}
      <div id={LIVE_CLASS_PANEL_ID} role="tabpanel" aria-labelledby={liveClassTabId(mode)}>
      {liveTeachingStale && (
        <div role="status" data-walkthrough-stale-session style={{ margin: '-4px 0 10px', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--mm-warning-border)', background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)', fontSize: 'calc(12.5 * var(--mm-px))', fontWeight: 700 }}>
          The saved Live Teaching lesson is no longer available to this class, so it was not restored.
        </div>
      )}

      <LiveTeachingPanel
        activeClassId={activeClassId}
        activeClassLabel={activeClassLabel}
        teachableAssignments={teachableAssignments}
        liveTeachingActive={liveTeachingActiveForClass}
        liveTeachingAssignmentId={liveTeachingSession?.assignmentId || null}
        teachingAssignmentTitle={selectedAssignment?.title}
        classworkPositionLabel={liveTeachingActiveForClass ? describeClassworkPace({ assignment: selectedAssignment, classworkQuestionPosition: liveTeachingSession?.classworkQuestionPosition ?? null }) : ''}
        onTeach={onTeachAssignment}
        onResume={onResumeTeaching}
        onEndTeaching={onEndLiveTeaching}
      />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 14 }}>
        {!activeClassId && (
          <select value={classPeriod} onChange={(event) => setClassPeriod(event.target.value)} style={controlStyle} aria-label="Class period">
            <option value="all">All periods</option>
            {classPeriods.map((period) => <option key={period} value={period}>{period}</option>)}
          </select>
        )}
        <select
          value={displayAssignmentId}
          disabled={liveTeachingActiveForClass}
          onChange={(event) => changeAssignment(event.target.value)}
          style={{ ...controlStyle, opacity: liveTeachingActiveForClass ? 0.7 : 1 }}
          aria-label="Assignment"
          title={liveTeachingActiveForClass ? 'Following the Live Teaching exemplar assignment' : undefined}
        >
          <option value="all">{mode === 'walkthrough' ? 'Choose an assignment…' : 'Any assignment'}</option>
          {/* This class's live work only (eligibleAssignments): never every
              open copy for every class, never last marking period, and a
              selection from a previous class is not kept in the list. */}
          {eligibleAssignments.map((assignment) => <option key={assignment.id} value={assignment.id}>{assignment.title || 'Untitled'}</option>)}
        </select>
        {mode === 'room' && <button type="button" onClick={() => setRoomMode((current) => !current)} aria-pressed={roomMode} style={{ ...controlStyle, cursor: 'pointer', fontWeight: 700, background: roomMode ? 'var(--mm-primary-soft)' : 'var(--mm-surface)', borderColor: roomMode ? '#1a73e8' : 'var(--mm-border)', color: roomMode ? 'var(--mm-primary-text)' : 'var(--mm-text-strong)' }}>Large room tiles</button>}
        <button type="button" onClick={() => setShowAttendance((current) => !current)} aria-expanded={showAttendance} style={{ ...controlStyle, cursor: 'pointer', fontWeight: 800, background: showAttendance ? 'var(--mm-warning-soft)' : 'var(--mm-surface)', borderColor: showAttendance ? '#d9a400' : 'var(--mm-border)', color: showAttendance ? 'var(--mm-warning-text)' : 'var(--mm-text-strong)' }}>
          Attendance{absentCount > 0 ? ` · ${absentCount} absent` : ''}
        </button>
        {activeClassId && (
          <button type="button" onClick={() => setShowClassPoints((current) => !current)} aria-expanded={showClassPoints} style={{ ...controlStyle, cursor: 'pointer', fontWeight: 800, background: showClassPoints ? 'var(--mm-warning-soft)' : 'var(--mm-surface)', borderColor: showClassPoints ? '#d9a400' : 'var(--mm-border)', color: showClassPoints ? 'var(--mm-warning-text)' : 'var(--mm-text-strong)' }}>
            ⭐ Class Points
          </button>
        )}
      </div>

      <ReturnCheckInPanel
        candidates={returnCheckIns}
        onCheckIn={handleReturnCheckIn}
        onCheckInAll={handleCheckInAllReturns}
        onOpenStudent={onOpenStudent}
        busyKey={returnCheckInBusyKey}
        showStudentId={!projecting}
      />

      {showAttendance && (
        <AttendancePanel
          roster={roster}
          attendanceByStudentId={effectiveAttendance}
          onMark={handleAttendanceMark}
          busyStudentId={attendanceBusyStudentId}
          buttonStyle={smallButtonStyle}
        />
      )}

      {showClassPoints && activeClassId && (
        <ClassPointsHistoryPanel classId={activeClassId} teacherEmail={teacherEmail} roster={roster} showStudentId={!projecting} />
      )}

      {activeSectionTimers.length > 0 && (
        <div role="group" aria-label="Active class timers" style={{ margin: '-2px 0 14px', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--mm-border)', background: 'var(--mm-surface-tint)', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text)', marginRight: 2 }}>ACTIVE TIMERS</strong>
          {activeSectionTimers.map(({ kind, assignment, endsAt, students: extraTimeStudents }) => {
            const isDol = kind !== 'Warm-Up';
            const label = extraTimeStudents
              ? `${kind} · ${extraTimeStudents.length} ${extraTimeStudents.length === 1 ? 'student' : 'students'}`
              : kind;
            const title = extraTimeStudents
              ? `${assignment.title || 'DOL'}: still working with extra time — ${extraTimeStudents.map((student) => student.name).join(', ')}`
              : assignment.title || kind;
            return <span key={`${assignment.id}:${kind}`} data-dol-extra-time={extraTimeStudents ? extraTimeStudents.length : undefined} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 9px', borderRadius: 999, background: isDol ? 'var(--mm-accent-soft)' : 'var(--mm-warning-soft)', color: isDol ? 'var(--mm-accent-text)' : 'var(--mm-warning-text)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, border: `1px solid ${isDol ? 'var(--mm-accent-border)' : '#f9c74f'}` }} title={title}>{label} · <DOLCountdown endsAt={endsAt} /></span>;
          })}
        </div>
      )}

      {/* WHO TO SEE NEXT (TT16, liveSeeNext.js): raised hands first, then whoever has gone
          longest without moving on. Not in Walkthrough (it has its own Visit Next) and never
          on the projector: it names students. */}
      {mode !== 'walkthrough' && !projecting && (seeNext.items.length > 0 || seeNext.classwideQuiet) && (
        <div role="group" aria-label="Who to see next" data-see-next={seeNext.items.length} style={{ margin: '0 0 14px', padding: '10px 12px', borderRadius: 12, border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface-tint)', display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '2px 10px' }}>
            <strong style={{ color: 'var(--mm-primary-text)' }}>See next</strong>
            <span style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>Raised hands first, then whoever has gone longest without answering or moving on.</span>
          </div>
          {seeNext.items.length > 0 && (
            <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {seeNext.items.map((entry) => (
                <li key={entry.id} data-see-next-kind={entry.kind}>
                  <button
                    type="button"
                    disabled={!onOpenStudent}
                    onClick={() => onOpenStudent?.(entry.id)}
                    style={{ ...smallButtonStyle, padding: '7px 10px', textAlign: 'left', borderColor: entry.kind === 'help' ? 'var(--mm-danger)' : 'var(--mm-border-strong)', cursor: onOpenStudent ? 'pointer' : 'default' }}
                  >
                    <strong style={{ color: 'var(--mm-text-strong)' }}>{entry.name}</strong>
                    {entry.nameMissing && entry.idLabel && <span data-student-id-label="true" style={{ marginLeft: 6, fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{entry.idLabel}</span>}
                    <span style={{ display: 'block', fontWeight: 600, fontSize: 'calc(11.5 * var(--mm-px))', color: entry.kind === 'help' ? 'var(--mm-danger)' : 'var(--mm-text-muted)' }}>{entry.reason}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
          {seeNext.total > seeNext.items.length && (
            <span style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>and {seeNext.total - seeNext.items.length} more in the room below</span>
          )}
          {seeNext.classwideQuiet && (
            <span role="status" data-see-next-quiet="" style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
              Most of the room is quiet at once, which is usually you talking or paper work, so quiet time is not used to rank anyone right now.
            </span>
          )}
        </div>
      )}

      {mode === 'walkthrough' ? (
        !activeClassId ? (
          <div data-walkthrough-empty="no-class" style={{ padding: 20, border: '1px dashed var(--mm-border)', borderRadius: 12, color: 'var(--mm-text-muted)' }}>Choose a class to walk through its active assignment.</div>
        ) : eligibleAssignments.length === 0 ? (
          // Intentional: an empty list is the truth for this class. Showing
          // the teacher's other assignments here would recreate the bug.
          <div role="status" data-walkthrough-empty="no-active-work" style={{ padding: 20, border: '1px dashed var(--mm-border)', borderRadius: 12, color: 'var(--mm-text-muted)' }}>
            <strong style={{ color: 'var(--mm-text-strong)' }}>No active assignments for {activeClassLabel || 'this class'}.</strong>
            <div style={{ marginTop: 4, fontSize: 'calc(12.5 * var(--mm-px))' }}>Walkthrough lists only work assigned to this class that its students can open right now, in the current marking period.</div>
          </div>
        ) : !selectedAssignment ? (
          <div style={{ padding: 20, border: '1px dashed var(--mm-border)', borderRadius: 12, color: 'var(--mm-text-muted)' }}>Choose the classwork assignment you are walking through.</div>
        ) : selectedClasswork.questions.length === 0 ? (
          <div style={{ padding: 20, border: '1px dashed var(--mm-border)', borderRadius: 12, color: 'var(--mm-text-muted)' }}>This assignment has no Classwork questions to walk through.</div>
        ) : liveTeachingActiveForClass && !liveTeachingPaceReady ? (
          <div style={{ padding: 20, border: '1px dashed var(--mm-tint-border)', borderRadius: 12, background: 'var(--mm-surface-tint)', color: 'var(--mm-text)' }}>
            <strong style={{ color: 'var(--mm-primary-text)' }}>Classwork pace has not started yet.</strong>
            <div style={{ marginTop: 5, fontSize: 'calc(13 * var(--mm-px))' }}>
              The teacher exemplar is currently in {String(liveTeachingSession?.activityRole || 'another section').replace(/^./, (letter) => letter.toUpperCase())}. Pace monitoring will begin when the teacher enters the first Classwork question.
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface-tint)', borderRadius: 14, padding: '12px 14px', display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <div>
                  <strong style={{ color: 'var(--mm-primary-text)' }}>Teacher is on Classwork Q{effectiveTeacherQuestionIndex + 1} of {selectedClasswork.questions.length}</strong>
                  <div style={{ marginTop: 4, maxWidth: 760, color: 'var(--mm-text)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.45 }}><PromptLine question={currentQuestion} /></div>
                </div>
                {liveTeachingActiveForClass ? (
                  <span style={{ fontSize: 'calc(11.5 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-success-text)', background: 'var(--mm-success-bg)', padding: '5px 9px', borderRadius: 999 }}>Following the live teaching exemplar</span>
                ) : (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" disabled={teacherQuestionIndex === 0} onClick={() => setTeacherQuestionIndex((value) => Math.max(0, value - 1))} style={smallButtonStyle}>← Previous</button>
                    <button type="button" disabled={teacherQuestionIndex >= selectedClasswork.questions.length - 1} onClick={() => setTeacherQuestionIndex((value) => Math.min(selectedClasswork.questions.length - 1, value + 1))} style={{ ...smallButtonStyle, borderColor: '#1a73e8', background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)' }}>Next →</button>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800 }}>
                <span>{walkthrough.counts.present} present students monitored</span>
                <span style={{ color: 'var(--mm-error-text)' }}>· {walkthrough.counts.needsCheck} need check</span>
                <span style={{ color: 'var(--mm-primary-text)' }}>· {walkthrough.counts.onQuestion} here</span>
                <span style={{ color: 'var(--mm-success-text)' }}>· {walkthrough.counts.aheadDone} ahead/done</span>
                {walkthrough.counts.helpRequests > 0 && <span style={{ color: 'var(--mm-accent-text)' }}>· {walkthrough.counts.helpRequests} asked for help</span>}
              </div>
            </div>

            {walkthrough.visitNext && (
              <div style={{ padding: '12px 14px', borderRadius: 12, border: '2px solid #d93025', background: 'var(--mm-error-subtle)', display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <div><strong style={{ color: 'var(--mm-error-text)' }}>Visit Next → {walkthrough.visitNext.name}</strong>{walkthrough.visitNext.nameMissing && walkthrough.visitNext.idLabel && <span data-student-id-label="true" style={{ marginLeft: 6, fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{walkthrough.visitNext.idLabel}</span>}<div style={{ marginTop: 3, fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{walkthrough.visitNext.reason}</div></div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {onOpenStudent && <button type="button" onClick={() => onOpenStudent(walkthrough.visitNext.id)} style={smallButtonStyle}>View work</button>}
                  <button type="button" onClick={() => setCheckedStudentIds((ids) => ids.includes(walkthrough.visitNext.id) ? ids : [...ids, walkthrough.visitNext.id])} style={{ ...smallButtonStyle, borderColor: '#188038', background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' }}>Checked</button>
                </div>
              </div>
            )}

            {bottleneck && (
              <div style={{ padding: '9px 12px', borderRadius: 10, background: 'var(--mm-warning-soft)', border: '1px solid #f9c74f', color: 'var(--mm-warning-text)', fontSize: 'calc(12.5 * var(--mm-px))' }}>
                <strong>Possible class bottleneck:</strong> {bottleneck.count} students are currently on Classwork Q{bottleneck.questionIndex + 1}. Consider a quick whole-class clarification or small group.
              </div>
            )}

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[
                ['needsCheck', `Needs Check (${walkthrough.needsCheck.length})`],
                ['onQuestion', `On This Question (${walkthrough.onQuestion.length})`],
                ['aheadDone', `Ahead / Done (${walkthrough.aheadDone.length})`],
                ['all', `All (${walkthrough.all.length})`],
              ].map(([id, label]) => <button key={id} type="button" aria-pressed={walkthroughFilter === id} onClick={() => setWalkthroughFilter(id)} style={{ ...smallButtonStyle, background: walkthroughFilter === id ? 'var(--mm-primary-soft)' : 'var(--mm-surface)', borderColor: walkthroughFilter === id ? '#1a73e8' : 'var(--mm-border)', color: walkthroughFilter === id ? 'var(--mm-primary-text)' : 'var(--mm-text)' }}>{label}</button>)}
              {checkedStudentIds.length > 0 && <button type="button" onClick={() => setCheckedStudentIds([])} style={{ ...smallButtonStyle, marginLeft: 'auto' }}>Reset checks ({checkedStudentIds.length})</button>}
            </div>

            {walkRows.length === 0 ? (
              <div style={{ padding: 18, border: '1px dashed var(--mm-border)', borderRadius: 12, color: 'var(--mm-text-muted)' }}>Nobody is in this group right now.</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))', gap: 10 }}>
                {walkRows.map((row) => <WalkthroughCard key={row.id} row={row} onChecked={(studentId) => setCheckedStudentIds((ids) => ids.includes(studentId) ? ids : [...ids, studentId])} onOpenStudent={onOpenStudent} classPoints={classPointsForRow(row)} onInspect={inspectFor(row)} teacherEmail={teacherEmail} />)}
              </div>
            )}
          </div>
        )
      ) : visibleRows.length === 0 ? (
        <div style={{ padding: 20, border: '1px dashed var(--mm-border)', borderRadius: 12, color: 'var(--mm-text-muted)', fontSize: 'calc(14 * var(--mm-px))' }}>
          {rows.length === 0 ? (absentCount === roster.length && roster.length ? 'All students in this class are marked absent for today.' : 'No present students in this period have an assignment open yet.') : 'Nobody needs attention right now.'}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${roomMode ? 330 : 230}px, 1fr))`, gap: roomMode ? 16 : 12 }}>
          {visibleRows.map((row) => (
            <NotStartedLine key={row.id} row={row} folded={phone && !projecting && onlyNotStarted(row, integrityByStudentId[row.id])}><StudentTile
              row={row}
              onOpenStudent={onOpenStudent}
              profile={learningProfilesByStudentId[row.id] || null}
              suggestion={suggestions[row.id] || null}
              roomMode={roomMode && mode === 'room'}
              showStudentId={!projecting}
              integritySignal={integrityByStudentId[row.id] || null}
              onSupportAction={(kind, stage, signal, extra) => handleSupportAction(row, kind, stage, signal, extra)}
              onRecommendPath={onRecommendPersonalPath ? (teksCode) => onRecommendPersonalPath({ studentId: row.id, studentName: row.nameMissing ? null : row.name, teksCode, classId: activeClassId || row.live?.classId || null, classPeriod: row.classPeriod || row.live?.classPeriod || null, assignmentId: row.live?.assignmentId || null, assignmentTitle: row.live?.assignmentTitle || null }) : null}
              pathInterventionBusy={pathInterventionBusyStudentId === row.id}
              onAdjustPath={onOpenWeeklyPath ? () => onOpenWeeklyPath(row.id) : null}
              onSpotlight={activeClassId && !activeSpotlight ? requestSpotlight : null}
              classPoints={classPointsForRow(row)}
              teacherEmail={teacherEmail}
              showAttemptSignals={!projecting}
              onInspect={inspectFor(row)}
            /></NotStartedLine>
          ))}
        </div>
      )}

      </div>

      {awardDialogStudent && activeClassId && (
        <ClassPointsAwardDialog
          student={awardDialogStudent}
          classId={activeClassId}
          teacherEmail={teacherEmail}
          onClose={() => setAwardDialogStudent(null)}
        />
      )}
    </section>
  );
}
