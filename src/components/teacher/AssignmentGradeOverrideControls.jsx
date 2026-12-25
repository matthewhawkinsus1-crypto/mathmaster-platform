import { useEffect, useMemo, useState } from 'react';
import { assignmentGradeOverrideFor } from '../../platform/grading/canonicalGradeProjection.js';
import { overrideStudentAssignmentGrade } from '../../services/responseInspectorService.js';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';

const INTEGRITY_REASONS = [
  { code: 'cellPhoneUse', label: 'Prohibited cellphone use' },
  { code: 'academicDishonesty', label: 'Unauthorized assistance / cheating' },
  { code: 'accountSwitching', label: 'Account or laptop switching' },
];

const PARTICIPANT_ROLES = [
  { code: 'individual', label: 'Direct / individual conduct' },
  { code: 'received', label: 'Received assistance' },
  { code: 'supplied', label: 'Supplied assistance' },
];

// A label beside its list: every label starts on one edge and every list on the next.
const row = { display: 'grid', gridTemplateColumns: 'minmax(0, 9.5em) minmax(0, max-content)', alignItems: 'center', gap: 8, marginTop: 8 };

export default function AssignmentGradeOverrideControls({ student, assignment, onChanged }) {
  // Drawn folded (closed until asked for) in the new teacher view only
  // (docs/plans/2026-12-07-teacher-view-redesign.md, section 3.4). The new view
  // marks the page while it is on (<html data-teacher-view="new">,
  // app/teacher/useNewTeacherView.js); the classic view never does, and draws
  // the form open, as it always has. The form, its checks and its callable are
  // the same either way.
  const folded = typeof document !== 'undefined' && document.documentElement.dataset.teacherView === 'new';
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [note, setNote] = useState('');
  const [scope, setScope] = useState('assignment');
  const [sectionRole, setSectionRole] = useState('classwork');
  const [reasonCode, setReasonCode] = useState('cellPhoneUse');
  const [participantRole, setParticipantRole] = useState('individual');
  const [teacherConfirmed, setTeacherConfirmed] = useState(false);
  const [override, setOverride] = useState(() => assignmentGradeOverrideFor(student, assignment?.id));
  const sectionRoles = useMemo(() => [...new Set((assignment?.sections || []).map((section) => section?.role).filter(Boolean))], [assignment]);

  useEffect(() => {
    setOverride(assignmentGradeOverrideFor(student, assignment?.id));
  }, [student, assignment?.id]);

  useEffect(() => {
    if (sectionRoles.length && !sectionRoles.includes(sectionRole)) setSectionRole(sectionRoles[0]);
  }, [sectionRole, sectionRoles]);

  const act = async ({ action }) => {
    if (!teacherConfirmed) return setMessage('Confirm that you personally verified this incident.');
    setBusy(true);
    setMessage('');
    try {
      const academicIntegrityConsequence = {
        scope,
        sectionRole: scope === 'section' ? sectionRole : null,
        participantRole,
        incidentReason: reasonCode,
        teacherConfirmed,
      };
      const result = await overrideStudentAssignmentGrade({
        studentId: student?.id || student?.studentId,
        assignmentId: assignment?.id,
        action,
        reasonCode,
        note: note.trim(),
        academicIntegrityConsequence,
      });
      setOverride(result?.override || null);
      setNote('');
      setTeacherConfirmed(false);
      setMessage(action === 'issueZero' ? '0% integrity consequence recorded.' : 'Integrity consequence restored.');
      onChanged?.();
    } catch (error) {
      setMessage(teacherErrorSentence(error, 'The assignment grade could not be changed.'));
    } finally {
      setBusy(false);
    }
  };

  const form = <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 8, background: 'var(--mm-surface)', border: '1px solid var(--mm-border)', textAlign: 'left' }}>
    <div style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900 }}>Academic integrity consequence</div>
    {override && <div style={{ marginTop: 6, color: 'var(--mm-error-text)', fontWeight: 800 }}>Teacher assignment override · {override.score}%</div>}
    <label style={row}><span>Scope</span><select className="tw-select" value={scope} onChange={(event) => setScope(event.target.value)}><option value="assignment">Whole assignment</option><option value="section">This section</option></select></label>
    {scope === 'section' && <label style={row}><span>Affected section</span><select className="tw-select" value={sectionRole} onChange={(event) => setSectionRole(event.target.value)}>{sectionRoles.map((role) => <option key={role} value={role}>{role}</option>)}</select></label>}
    <label style={row}><span>Incident</span><select className="tw-select" value={reasonCode} onChange={(event) => setReasonCode(event.target.value)}>{INTEGRITY_REASONS.map((reason) => <option key={reason.code} value={reason.code}>{reason.label}</option>)}</select></label>
    <label style={row}><span>Participant role</span><select className="tw-select" value={participantRole} onChange={(event) => setParticipantRole(event.target.value)}>{PARTICIPANT_ROLES.map((role) => <option key={role.code} value={role.code}>{role.label}</option>)}</select></label>
    <label style={{ display: 'block', marginTop: 8 }}><input type="checkbox" checked={teacherConfirmed} onChange={(event) => setTeacherConfirmed(event.target.checked)} /> I personally confirm this incident</label>
    <label style={{ display: 'block', marginTop: 8, fontSize: 'calc(12 * var(--mm-px))' }}>Optional note<input className="tw-input" value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 4 }} /></label>
    <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <button type="button" className="tw-btn tw-btn--sm" disabled={busy || !teacherConfirmed} onClick={() => act({ action: 'issueZero' })}>Apply 0% Integrity Consequence</button>
      <button type="button" className="tw-btn tw-btn--sm" disabled={busy || !teacherConfirmed} onClick={() => act({ action: scope === 'section' ? 'restoreSectionZero' : 'restoreAutomatic' })}>Restore {scope === 'section' ? 'section' : 'assignment'}</button>
    </div>
    {message && <div role="status" style={{ marginTop: 6, fontSize: 'calc(12 * var(--mm-px))' }}>{message}</div>}
  </div>;
  // The new teacher view: the same form, closed until asked for. A consequence
  // already applied is said on the closed fold, so folding hides nothing.
  if (!folded) return form;
  return <details className="tn-fold tn-fold--inline" data-consequence-fold="">
    <summary>Apply or restore a 0{override && <span className="tw-pill" data-tone="danger">Teacher override · {override.score}%</span>}</summary>
    {form}
  </details>;
}
