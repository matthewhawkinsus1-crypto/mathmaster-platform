/*
 * THE STUDENT PAGE'S ADDITIONS (plan section 3.6; audit finding 6).
 *
 * The page is today's student profile drawn wide (StudentProfileDrawer with
 * `page`). These two parts are what it lacked:
 *
 *   StudentPageActions    Contact family, + Points
 *   StudentPageSections   what is open about the student, their gradebook
 *                         average, and their family contacts and conduct
 *                         records
 *
 * Each read is made when its section opens (the gradebook line: when the page
 * opens), through a callable the classic screens already use, and a failed
 * read says so. Nothing here writes.
 *
 * MOUNT POINT (family message creator, PR #760): "Contact family" hands
 * Parent Contact the student. When FAMILY_MESSAGE_CREATOR_READY is true it
 * hands the creator's own action (messageFamilyAction) instead.
 */
import { useEffect, useState } from 'react';
import { db, functions } from '../../../firebase.js';
import { ClassPointsAwardDialog } from '../../../app/teacher/teacherPanels.js';
import { getStudentTeamsGrades } from '../../../platform/gradeTransfer/teamsSyncStore.js';
import { normalizeMyTeamsGrades } from '../../../platform/student/myTeamsGrades.js';
import { loadConductEvidence } from '../../../platform/caseReview/caseReviewStore.js';
import { buildConductRecords } from '../../../platform/caseReview/conductRecords.js';
import { FAMILY_MESSAGE_CREATOR_READY, messageFamilyAction } from '../../../platform/teacher/nextView/familiesModel.js';
import { conductWindow, gradebookLine, studentFlags, teamsGradesFailure, teamsGradesPlan } from '../../../platform/teacher/nextView/studentPageModel.js';
import { formatStudentName } from '../../../platform/studentName.js';
import useWaitedTooLong from './useWaitedTooLong.js';
import { loadStudentFollowUpSources, mergeStudentEvents } from '../../../platform/teacher/nextView/studentPageReads.js';
import '../teacherWorkspace.css';
import './teacherNext.css';

export function StudentPageActions({ student, teacherEmail = '', onContactFamily }) {
  const [awarding, setAwarding] = useState(false);
  if (!student) return null;
  const contact = () => onContactFamily(
    FAMILY_MESSAGE_CREATOR_READY ? messageFamilyAction({ studentId: student.id, classId: student.classId || null }) : { studentId: student.id },
  );
  return (
    <span className="tw-row tn-student__actions">
      <button type="button" className="tw-btn tw-btn--sm tw-btn--primary" onClick={contact}>Contact family</button>
      {student.classId && <button type="button" className="tw-btn tw-btn--sm" onClick={() => setAwarding(true)}>+ Points</button>}
      {awarding && <ClassPointsAwardDialog student={{ ...student, name: formatStudentName(student, { lastFirst: false }) }} classId={student.classId} teacherEmail={teacherEmail} onClose={() => setAwarding(false)} />}
    </span>
  );
}

function GradebookLine({ student, plan, nowValue, onOpenOutlook }) {
  const [read, setRead] = useState({ status: 'loading', grades: null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setRead({ status: 'loading', grades: null });
    // Who the server answers, and about which class, is its own rule (studentPageModel.js teamsGradesPlan):
    // anyone else is told why, and nothing is asked.
    if (plan.status !== 'ask') { setRead({ status: plan.status, grades: null }); return undefined; }
    getStudentTeamsGrades({ classId: plan.classId, studentId: student.id })
      .then((answer) => {
        if (!live) return;
        const grades = normalizeMyTeamsGrades(answer)?.classes?.[0] || null;
        setRead({ status: grades ? 'ready' : 'none', grades });
      })
      .catch((error) => { if (live) setRead({ status: teamsGradesFailure(error), grades: null }); });
    return () => { live = false; };
  }, [student.id, plan.status, plan.classId, attempt]);
  const line = gradebookLine({ ...read, nowValue });
  return (
    <span className="tw-row">
      <span className="tw-pill" data-tone={line.tone} role={read.status === 'failed' ? 'alert' : 'status'}>{line.text}</span>
      {read.status === 'failed' && <button type="button" className="tw-btn tw-btn--sm" onClick={() => setAttempt((value) => value + 1)}>Try again</button>}
      {read.status === 'ready' && onOpenOutlook && <button type="button" className="tw-link tw-small" onClick={onOpenOutlook}>Outlook for this class</button>}
    </span>
  );
}

function FamilyAndConduct({ student, nowValue }) {
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState({ status: 'idle', conduct: null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!open) return undefined;
    let live = true;
    setRead({ status: 'loading', conduct: null });
    const window = conductWindow(nowValue instanceof Date ? nowValue.getTime() : Number(nowValue) || Date.now());
    loadConductEvidence({ functions, studentId: student.id, ...window })
      .then((conductEvidence) => { if (live) setRead({ status: 'ready', conduct: buildConductRecords({ conductEvidence, ...window }) }); })
      .catch(() => { if (live) setRead({ status: 'failed', conduct: null }); });
    return () => { live = false; };
    // Asked when the section opens, and again on Try again; not on every clock tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, student.id, attempt]);
  const conduct = read.conduct;
  return (
    <details className="tn-fold" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Family contacts and conduct <span className="tw-small tw-muted tn-fold__rule">the last 120 days</span></summary>
      {read.status === 'loading' && <p role="status" className="tn-empty">Loading…</p>}
      {read.status === 'failed' && (
        <div role="alert" className="tw-notice" data-tone="danger">
          <span>These records could not be read. </span>
          <button type="button" className="tw-btn tw-btn--sm" onClick={() => setAttempt((value) => value + 1)}>Try again</button>
        </div>
      )}
      {read.status === 'ready' && conduct && !conduct.loaded && <p role="alert" className="tn-empty">These records are not available for this student.</p>}
      {read.status === 'ready' && conduct?.loaded && (
        <div className="tn-student__records">
          {conduct.lines.map((line) => <p key={line} className="tw-small" style={{ margin: 0 }}>{line}</p>)}
          {conduct.contacts.length > 0 && (
            <ul className="tn-needs__list" aria-label="Family contacts">
              {conduct.contacts.slice().reverse().map((row) => (
                <li key={`${row.atMs}-${row.category}`} className="tn-needs__row">
                  <span className="tn-needs__what">
                    <strong>{row.dateKey}</strong> · {row.methodLabel} · {row.categoryLabel}
                    {row.outcome && <span className="tw-muted"> · {row.outcome}</span>}
                    {row.followUpDate && <span className="tw-muted"> · follow-up {row.followUpDate}{row.followUpCompleted ? ' (done)' : ''}</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {conduct.incidents.length > 0 && (
            <ul className="tn-needs__list" aria-label="Conduct records">
              {conduct.incidents.slice().reverse().map((row) => (
                <li key={`${row.atMs}-${row.type}`} className="tn-needs__row">
                  <span className="tn-needs__what"><strong>{row.dateKey}</strong> · {row.label}<span className="tw-muted">{row.classLabel ? ` · ${row.classLabel}` : ''} · {row.formLabel}</span></span>
                </li>
              ))}
            </ul>
          )}
          {(conduct.truncated.contacts || conduct.truncated.incidents) && <p className="tw-small tw-muted" style={{ margin: 0 }}>More records exist than were loaded.</p>}
        </div>
      )}
    </details>
  );
}

// What is open about the student: the page's own read of their support events and Parent Contact
// records (studentPageReads.js), loading, ready or failed, counted by Families' own rule.
function OpenAbout({ student, supportEvents, classes, teacherEmail }) {
  const [read, setRead] = useState({ status: 'loading', events: [], contacts: [] });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setRead({ status: 'loading', events: [], contacts: [] });
    loadStudentFollowUpSources({ db, teacherEmail, studentId: student.id })
      .then((answer) => { if (live) setRead({ status: 'ready', ...answer }); })
      .catch(() => { if (live) setRead({ status: 'failed', events: [], contacts: [] }); });
    return () => { live = false; };
  }, [student.id, teacherEmail, attempt]);
  const slow = useWaitedTooLong(read.status);
  const flags = studentFlags({
    student, status: read.status, slow, complete: read.complete !== false, classes, parentContacts: read.contacts,
    supportEvents: mergeStudentEvents(read.events, supportEvents, student.id),
  });
  return (
    <>
      {flags.map((flag) => <span key={flag.id} className="tw-pill" data-tone={flag.tone} role={flag.failed ? 'alert' : undefined}>{flag.label}</span>)}
      {read.status === 'failed' && <button type="button" className="tw-btn tw-btn--sm" onClick={() => setAttempt((value) => value + 1)}>Try again</button>}
    </>
  );
}

export function StudentPageSections({ student, supportEvents = [], classes = [], teacherEmail = '', isRootAdmin = false, nowValue = Date.now(), onOpenOutlook = null }) {
  if (!student) return null;
  return (
    <div className="tn-student">
      <div className="tw-row tn-student__head">
        {/* The average in the district's gradebook: only where the district's gradebook is read (SCREENS_FOLLOW_DISTRICT). */}
        {!(globalThis.__SCREENS_FOLLOW_DISTRICT__ && globalThis.mathmasterDistrict?.features.gradebookSync === false) && <GradebookLine key={`${student.id}:${student.classId || ''}`} student={student} plan={teamsGradesPlan({ student, classes, teacherEmail, isRootAdmin })} nowValue={nowValue} onOpenOutlook={onOpenOutlook} />}
        <OpenAbout key={student.id} student={student} supportEvents={supportEvents} classes={classes} teacherEmail={teacherEmail} />
      </div>
      <FamilyAndConduct key={student.id} student={student} nowValue={nowValue} />
    </div>
  );
}
