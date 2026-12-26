import { useEffect, useRef, useSyncExternalStore } from 'react';
import { isRoomProjected, subscribeRoomProjected } from '../../platform/teacher/roomProjection.js';
import Dialog from '../../ui/Dialog.jsx';
import StudentPerformanceBadge from '../common/StudentPerformanceBadge.jsx';
import StudentLearningProfileView from './StudentLearningProfileView.jsx';
import { resolveAdaptiveRigorFromProfile } from '../../platform/rigor/courseRigor.js';
import { courseLabel, courseLevelLabel } from '../../../functions/shared/classModel.mjs';
import { SUPPORT_EVENT_LABEL, SUPPORT_STAGE_LABEL, buildArchivedIntegrityReviewSignal } from '../../platform/teacher/studentSupportSignals.js';
import WorthAConversation from './WorthAConversation.jsx';
import StudentAssignmentsList from './StudentAssignmentsList.jsx';
import StudentSupportEvidencePanel from './StudentSupportEvidencePanel.jsx';
import StudentRewardsPanel, { useStudentRewards } from './rewards/StudentRewardsPanel.jsx';
import { buildTeacherRewardsView } from '../../platform/rewards/teacherRewardsModel.js';
import { DISTRICT_ID_STATUS, describeStudentDistrictId } from '../../platform/teacher/studentDistrictIdModel.js';

/*
 * ONE STUDENT, ONE ANSWER, FROM ANYWHERE.
 *
 * A student's name appears on eleven teacher surfaces. Before this drawer,
 * clicking it did something different on each one — nothing on most, a row
 * expansion on one, a full navigation away from the teacher's work on another.
 * And because each of those screens derived its own status, the answer a
 * teacher got depended on which name they happened to click.
 *
 * The drawer is the fix for both halves of that. It renders the SAME profile
 * from the SAME evidence regardless of where it was opened, and it opens over
 * the teacher's current work instead of replacing it — a teacher checking one
 * student mid-lesson should not lose the class monitor they were watching.
 *
 * Opening a student is a question, not a decision, and nothing here alters a
 * plan. The one exception is deliberate and narrow: Supports & evidence lets a
 * teacher RECORD that a support happened (append-only evidence, never an edit
 * to the plan), and changes the support profile only by saving a new, dated
 * revision in its own dialog.
 */

const OVERLAY = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(16, 24, 22, .38)',
  zIndex: 90,
  display: 'flex',
  justifyContent: 'flex-end',
};

const PANEL = {
  width: 'min(620px, 100%)',
  height: '100%',
  background: 'var(--mm-surface)',
  boxShadow: '-12px 0 40px rgba(0,0,0,.18)',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
};

// The student page: the same panel, as wide as the screen allows, centred.
const PAGE_OVERLAY = { ...OVERLAY, justifyContent: 'center' };
const PAGE_PANEL = { ...PANEL, width: 'min(1180px, 100%)', boxShadow: '0 0 40px rgba(0,0,0,.18)' };

const fact = (label, value) => (
  <div key={label}>
    <div style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--mm-text-muted)' }}>{label}</div>
    <div style={{ marginTop: 2, fontWeight: 700 }}>{value}</div>
  </div>
);

export default function StudentProfileDrawer({
  open = false,
  studentName = '',
  studentId = null,
  profile = null,
  plan = null,
  classRecord = null,
  courseContext = null,
  isRootAdmin = false,
  supportEvents = [],
  sessionSummaries = [],
  onClose = null,
  onOpenFullRecord = null,
  onOpenGradebook = null,
  // The new teacher view's student page (plan 2026-12-07, section 3.6): the same profile, drawn as a wide page,
  // with `actions` beside Close and `sections` at the top of the body. null: the drawer, as always.
  page = null,
  // Student -> Assignment -> Work, from wherever the name was clicked.
  studentRecord = null,
  assignments = [],
  gradingPeriodSettings = null,
  onOpenAssignment = null,
  onOpenStudentWork = null,
  // Supports & evidence (IEP / student support). Absent in contexts that do
  // not pass a teacher email, where the section is not shown.
  teacherEmail = '',
  studentSupportProfile = null,
  onOpenSupportReport = null,
  onSupportProfileSaved = null,
  // Student Case Review / Academic Evidence Deep Dive. Only an entry point:
  // the case review's code and records load when it is opened.
  onOpenCaseReview = null,
}) {
  // The live tiles are on the projector and this drawer opened over them:
  // what the room must not read about the student is withheld (TT26).
  const roomProjected = useSyncExternalStore(subscribeRoomProjected, isRoomProjected, isRoomProjected);
  const closeRef = useRef(null);
  const panelRef = useRef(null);
  // One authorized read of this student's rewards per opening: it feeds the
  // Rewards section and tells the Assignments list where Practice is excused.
  const rewardsClassId = studentRecord?.classId || classRecord?.classId || null;
  const rewards = useStudentRewards({ studentId, classId: rewardsClassId, enabled: Boolean(open && teacherEmail && studentId && rewardsClassId) });
  const excusedAssignmentIds = rewards.data ? buildTeacherRewardsView(rewards.data).excusedAssignmentIds : null;

  // Keyed on `open` (and the student), not on onClose: the parent passes a new
  // onClose every render, which during class is about once a second, and each
  // one pulled focus back to Close.
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; });
  // Escape (via Dialog) closes only the top layer: a service log or profile
  // dialog opened from this drawer closes first (Dialog's stack), and a modal
  // that is not a Dialog (a Toast confirmation) by DOM order.
  const closeIfTopLayer = () => {
    const modals = [...document.querySelectorAll('[aria-modal="true"]')];
    if (modals.length && modals[modals.length - 1] !== panelRef.current) return;
    onCloseRef.current?.();
  };
  useEffect(() => {
    // Focus lands on the close control so a keyboard user is inside the drawer,
    // not still tabbing through the page behind it.
    if (open) closeRef.current?.focus();
  }, [open, studentId]);

  if (!open) return null;

  // Today's fast-and-right signal, from the sessions already loaded here: the
  // same rule the Live view and the archive use (studentSupportSignals.js).
  const fastAndRight = sessionSummaries.slice(0, 8).map((summary) => {
    const signal = buildArchivedIntegrityReviewSignal(summary);
    if (!signal) return null;
    const ended = new Date(Number(summary.endedAt) || 0);
    return {
      key: `fast-${summary.id}`,
      where: [summary.assignmentTitle || 'Assignment session', Number.isNaN(ended.getTime()) || !Number(summary.endedAt) ? '' : ended.toLocaleDateString()].filter(Boolean).join(' · '),
      facts: `${signal.evidence.rapidCorrect} of ${signal.evidence.timedIndependentCorrect} independent correct answers came faster than the question's expected time; ${signal.evidence.rapidDeepCorrect} were on higher-demand questions.`,
    };
  }).filter(Boolean);

  // Which of the student's two numbers is which (studentDistrictIdModel.js).
  const district = describeStudentDistrictId({ ...studentRecord, id: studentId || studentRecord?.id });
  const level = courseContext?.courseLevel || classRecord?.courseLevel || 'standard';
  const course = courseContext?.courseId || classRecord?.course || 'algebra1';
  const posture = resolveAdaptiveRigorFromProfile({ courseLevel: level, profile });

  return (
    <div
      style={page ? PAGE_OVERLAY : OVERLAY}
      role="presentation"
      onClick={(event) => { if (event.target === event.currentTarget) onClose?.(); }}
    >
      <Dialog as="aside" ref={panelRef} style={page ? PAGE_PANEL : PANEL} onClose={closeIfTopLayer} initialFocusRef={closeRef} aria-label={page ? `Student page for ${studentName}` : `Learning profile for ${studentName}`} data-student-profile-drawer={studentId || ''} data-student-page={page ? '' : undefined}>
        {/* role="none": the top of a dialog, not the page's banner (a page has one; the app's own header is it). */}
        <header role="none" style={{ padding: '18px 22px 14px', borderBottom: '1px solid var(--mm-border-soft)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'flex-start' }}>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ margin: 0, fontSize: 'calc(20 * var(--mm-px))' }}>{studentName}</h2>
              <div style={{ marginTop: 5, color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>
                {classRecord?.name || courseContext?.classPeriod || 'No class'} · {courseLabel(course)} · {courseLevelLabel(level)}
                {studentId ? ` · MathMaster ID ${studentId}` : ''}
                {district.status === DISTRICT_ID_STATUS.DIFFERS ? ` · District ID ${district.districtId}` : ''}
              </div>
              {/* Read-only here: a district ID is managed in Student Access. */}
              {district.status === DISTRICT_ID_STATUS.DIFFERS && (
                <div style={{ marginTop: 3, color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>{district.note}</div>
              )}
            </div>
            {page?.actions}
            <button
              type="button"
              ref={closeRef}
              onClick={() => onClose?.()}
              aria-label="Close student profile"
              style={{ padding: '7px 12px', border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-surface)', fontWeight: 900, cursor: 'pointer' }}
            >
              Close
            </button>
          </div>

          <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <StudentPerformanceBadge profile={profile} studentName={studentName} />
          </div>

          {courseContext?.source === 'periodFallback' && (
            <p style={{ margin: '12px 0 0', padding: '8px 10px', borderRadius: 8, background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)', fontSize: 'calc(12.5 * var(--mm-px))' }}>
              This student has no class record, so their course was inferred from their class period. {isRootAdmin ? 'Give them a class in Administration' : 'Ask your administrator to give them a class'} and this becomes authoritative.
            </p>
          )}
        </header>

        <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px 26px' }}>
          {page?.sections}
          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 14, marginBottom: 20 }}>
            {fact('Adaptive posture', posture.label)}
            {fact('Skills with evidence', profile?.skillsWithEvidence ?? 0)}
            {fact('Classifying evidence', profile?.baseline?.events ?? 0)}
          </section>

          {studentRecord && assignments.length > 0 && (
            <details className="tw-disclosure" style={{ marginBottom: 20 }} open>
              <summary>Assignments <span className="tw-small tw-muted" style={{ fontWeight: 600 }}>where this student stands · open one for its grades and work</span></summary>
              <div className="tw-disclosure__body">
                <StudentAssignmentsList
                  student={studentRecord}
                  assignments={assignments}
                  gradingPeriodSettings={gradingPeriodSettings}
                  onOpenAssignment={onOpenAssignment}
                  onOpenStudentWork={onOpenStudentWork}
                  excusedAssignmentIds={excusedAssignmentIds}
                />
              </div>
            </details>
          )}

          {/* Teacher signals: facts about this student's attempts, beside the
              fast-and-right pattern of their archived sessions. Teachers only. */}
          {teacherEmail && studentId && roomProjected && (
            <p data-worth-a-conversation-withheld="" style={{ margin: '0 0 20px', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--mm-border)', color: 'var(--mm-text-muted)', fontSize: 'calc(12.5 * var(--mm-px))' }}>
              Worth a conversation is hidden while the room tiles are projected.
            </p>
          )}
          {teacherEmail && studentId && !roomProjected && (
            <WorthAConversation
              studentId={studentId}
              studentName={studentName}
              assignments={assignments}
              teacherEmail={teacherEmail}
              fastAndRight={fastAndRight}
            />
          )}

          {onOpenCaseReview && studentId && (
            <section
              data-case-review-entry={studentId}
              style={{ marginBottom: 20, padding: '12px 14px', borderRadius: 10, border: '1px solid var(--mm-border)', background: 'var(--mm-surface-raised, var(--mm-surface))', textAlign: 'left' }}
            >
              <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ minWidth: 0, flex: '1 1 260px' }}>
                  <h3 style={{ margin: 0, fontSize: 'calc(15 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>Academic evidence deep dive</h3>
                  <p style={{ margin: '3px 0 0', fontSize: 'calc(12.5 * var(--mm-px))', lineHeight: 1.45, color: 'var(--mm-text-muted)' }}>
                    One case file for a marking period or date range: every question and attempt, grade contributions, skills, DOL vs instruction,
                    completion, support evidence, and facts for a parent, administrator or ARD narrative.
                  </p>
                </div>
                <button type="button" className="tw-btn tw-btn--sm" onClick={() => onOpenCaseReview(studentId)}>Open case review</button>
              </div>
            </section>
          )}

          {teacherEmail && studentId && rewardsClassId && (
            <details className="tw-disclosure" style={{ marginBottom: 20 }}>
              <summary>Rewards <span className="tw-small tw-muted" style={{ fontWeight: 600 }}>passes, badges, Class Points · what was used and why</span></summary>
              <div className="tw-disclosure__body">
                <StudentRewardsPanel studentId={studentId} classId={rewardsClassId} studentName={studentName || 'This student'} rewards={rewards} />
              </div>
            </details>
          )}

          {teacherEmail && studentId && (
            <StudentSupportEvidencePanel
              student={{
                id: studentId,
                name: studentName,
                classId: studentRecord?.classId || classRecord?.classId || null,
                profile: studentSupportProfile || studentRecord?.profile || {},
              }}
              assignments={assignments}
              teacherEmail={teacherEmail}
              onOpenReport={onOpenSupportReport}
              onSupportProfileSaved={onSupportProfileSaved}
            />
          )}

          <StudentLearningProfileView studentName={studentName} profile={profile} plan={plan} />

          <section style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--mm-border-soft)' }}>
            <h3 style={{ margin: '0 0 5px', fontSize: 'calc(16 * var(--mm-px))' }}>Support & intervention history</h3>
            <p style={{ margin: '0 0 10px', color: 'var(--mm-text-muted)', fontSize: 'calc(12.5 * var(--mm-px))' }}>
              System signals, teacher confirmations, dismissals and actions remain separate in this append-only history.
            </p>
            {supportEvents.length ? (
              <div style={{ display: 'grid', gap: 7 }}>
                {supportEvents.slice(0, 20).map((event) => {
                  const date = new Date(event.createdAt || '');
                  const when = Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
                  return (
                    <div key={event.id} style={{ padding: '9px 10px', borderRadius: 8, background: 'var(--mm-surface-sunken)', border: '1px solid var(--mm-border-soft)' }}>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 'calc(12.5 * var(--mm-px))' }}>{SUPPORT_EVENT_LABEL[event.kind] || event.kind}</strong>
                        <span style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-subtle)' }}>{when}</span>
                      </div>
                      <div style={{ marginTop: 2, fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
                        {SUPPORT_STAGE_LABEL[event.stage] || event.stage}{event.source ? ` · ${event.source}` : ''}
                      </div>
                      {event.summary && <div style={{ marginTop: 4, fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text)', lineHeight: 1.4 }}>{event.summary}</div>}
                      {event.note && <div style={{ marginTop: 4, fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text)', lineHeight: 1.4 }}><strong>Teacher note:</strong> {event.note}</div>}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ color: 'var(--mm-text-subtle)', fontSize: 'calc(12.5 * var(--mm-px))' }}>No stored support/intervention events for this student yet.</div>
            )}
          </section>

          <section style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--mm-border-soft)' }}>
            <h3 style={{ margin: '0 0 5px', fontSize: 'calc(16 * var(--mm-px))' }}>Recent class-session summaries</h3>
            <p style={{ margin: '0 0 10px', color: 'var(--mm-text-muted)', fontSize: 'calc(12.5 * var(--mm-px))' }}>
              Objective platform counts only. These summaries are supporting context, not behavior or integrity findings unless a teacher separately confirms a concern above.
            </p>
            {sessionSummaries.length ? (
              <div style={{ display: 'grid', gap: 7 }}>
                {sessionSummaries.slice(0, 8).map((summary) => {
                  const ended = new Date(Number(summary.endedAt) || 0);
                  const when = Number.isNaN(ended.getTime()) ? '' : ended.toLocaleString();
                  const elapsedMinutes = Math.max(0, Math.round(((Number(summary.endedAt) || 0) - (Number(summary.startedAt) || 0)) / 60000));
                  const activeMinutes = Math.max(0, Math.round((Number(summary.activeSeconds) || 0) / 60));
                  return (
                    <div key={summary.id} style={{ padding: '9px 10px', borderRadius: 8, background: 'var(--mm-surface)', border: '1px solid var(--mm-border-soft)' }}>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 'calc(12.5 * var(--mm-px))' }}>{summary.assignmentTitle || 'Assignment session'}</strong>
                        <span style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-subtle)' }}>{when}</span>
                      </div>
                      <div style={{ marginTop: 3, fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)', lineHeight: 1.45 }}>
                        {activeMinutes} active min of {elapsedMinutes} elapsed · {Number(summary.answered) || 0} answered
                        {summary.accuracy != null ? ` · ${summary.accuracy}% correct` : ''}
                        {Number(summary.focusLossCount) > 0 ? ` · ${summary.focusLossCount} focus-loss event${Number(summary.focusLossCount) === 1 ? '' : 's'}` : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ color: 'var(--mm-text-subtle)', fontSize: 'calc(12.5 * var(--mm-px))' }}>No archived class-session summaries yet.</div>
            )}
          </section>
        </div>

        <footer style={{ display: 'flex', gap: 9, padding: '13px 22px', borderTop: '1px solid var(--mm-border-soft)', background: 'var(--mm-surface-sunken)', flexWrap: 'wrap' }}>
          {/*
            Ways OUT of the drawer, not actions taken inside it. Opening an alert
            or a name must never change a student's plan by itself.
          */}
          {onOpenFullRecord && (
            <button
              type="button"
              onClick={() => onOpenFullRecord(studentId)}
              style={{ padding: '9px 13px', border: '1px solid #1a73e8', borderRadius: 8, background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 900, cursor: 'pointer' }}
            >
              Open full student record
            </button>
          )}
          {onOpenGradebook && (
            <button
              type="button"
              onClick={() => onOpenGradebook(studentId)}
              style={{ padding: '9px 13px', border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-surface)', color: 'var(--mm-text)', fontWeight: 900, cursor: 'pointer' }}
            >
              Open grades
            </button>
          )}
          <span style={{ marginLeft: 'auto', alignSelf: 'center', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>
            Recording support evidence never changes this student&apos;s plan.
          </span>
        </footer>
      </Dialog>
    </div>
  );
}
