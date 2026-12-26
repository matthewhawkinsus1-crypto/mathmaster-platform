import { useEffect, useMemo, useState } from 'react';
import { buildTeacherActionItems, openTeacherActionCount, resolveTeacherActionState, TEACHER_ACTION_KIND } from '../../platform/teacher/teacherActionCenter.js';
import { resolveReturnCheckIns } from '../../platform/attendance/returnCheckIn.js';
import { localDateKeyOf } from '../../platform/attendance/classMeetings.js';
import { STUDENT_NAME_UNAVAILABLE, resolveRosterStudentName, studentIdLabel, studentIdentityIndexFor } from '../../platform/studentName.js';

const kindLabels = {
  [TEACHER_ACTION_KIND.PARENT_FOLLOW_UP]: 'Parent follow-up',
  [TEACHER_ACTION_KIND.RETURN_FROM_ABSENCE]: 'Returned after absence',
  [TEACHER_ACTION_KIND.EXTENSION_RECONCILIATION]: 'Extension / reopen',
  [TEACHER_ACTION_KIND.GRADE_UPLOAD]: 'Grade export / upload',
  [TEACHER_ACTION_KIND.RETEST_RECOVERY]: 'Retest / recovery',
  [TEACHER_ACTION_KIND.DISCIPLINE_FORM]: 'District violation form',
  [TEACHER_ACTION_KIND.FAMILY_MESSAGE]: 'Family message',
  [TEACHER_ACTION_KIND.PRINCIPAL_REPORT]: 'Principal report',
};
// Where each row's own workflow is.
const workflowLabel = (item) => {
  if (item.sourceType === 'discipline') return 'Open Discipline Tracker';
  if (item.kind === TEACHER_ACTION_KIND.GRADE_UPLOAD) return 'Open Grade Transfer';
  if (item.kind === TEACHER_ACTION_KIND.RETURN_FROM_ABSENCE || item.kind === TEACHER_ACTION_KIND.EXTENSION_RECONCILIATION) return 'Open Attendance';
  if (item.kind === TEACHER_ACTION_KIND.RETEST_RECOVERY) return 'Open retest workflow';
  return 'Open Parent Contacts';
};
const cell = { padding: '10px 11px', verticalAlign: 'top' };
const button = { padding: '7px 10px', border: '1px solid var(--mm-border)', borderRadius: 7, background: 'var(--mm-surface)', fontWeight: 800, cursor: 'pointer' };
const displayActionDate = (value) => {
  if (!value) return '—';
  const raw = String(value);
  const dateKey = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateKey) {
    const [, year, month, day] = dateKey;
    return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString();
  }
  return new Date(value).toLocaleDateString();
};

export default function TeacherActionCenter({ students = [], classes = [], assignments = [], supportEvents = [], parentContacts = [], gradeTransferUnits = [], gradeExportsLoading = false, gradeExportsStale = false, retestRecoveryActions = [], projectedItems = null, classSchedule = null, nonInstructionalKeys = null, nowValue = Date.now(), onResolveReturnCheckIn, onOpenWorkflow, onOpenCountChange }) {
  const [classId, setClassId] = useState('');
  const [kind, setKind] = useState('');
  const [status, setStatus] = useState('open');
  const returnCheckIns = useMemo(() => classes.flatMap((classRecord) => resolveReturnCheckIns({
    roster: students.filter((student) => student.classId === (classRecord.classId || classRecord.id)), supportEvents, assignments,
    classId: classRecord.classId || classRecord.id, classPeriod: classRecord.period || classRecord.classPeriod,
    schedule: classSchedule, nonInstructionalKeys, todayDateKey: localDateKeyOf(nowValue),
  })), [classes, students, supportEvents, assignments, classSchedule, nonInstructionalKeys, nowValue]);
  const todayDateKey = localDateKeyOf(nowValue);
  const derivedItems = useMemo(() => buildTeacherActionItems({ students, classes, supportEvents, parentContacts, returnCheckIns, gradeTransferUnits, retestRecoveryActions, now: nowValue, todayDateKey }), [students, classes, supportEvents, parentContacts, returnCheckIns, gradeTransferUnits, retestRecoveryActions, nowValue, todayDateKey]);
  const items = projectedItems || derivedItems;
  useEffect(() => { onOpenCountChange?.(openTeacherActionCount(items)); }, [items, onOpenCountChange]);
  const visible = resolveTeacherActionState(items, { classId, kind, status });
  // A row is about a student (studentId) or about a class. A student row is
  // named from the roster by id — projected items may carry no name — and a
  // student with no name on file reads "Name unavailable" with the id beneath.
  const identityIndex = useMemo(() => studentIdentityIndexFor(students), [students]);
  // Which lesson a row is about: without it, every grade export of a class read the same.
  const lessonTitles = useMemo(() => new Map(assignments.map((assignment) => [String(assignment.id), assignment.title])), [assignments]);
  const studentCell = (item) => {
    if (!item.studentId) return <strong>{item.studentName || 'Class-wide'}</strong>;
    const name = resolveRosterStudentName({ studentId: item.studentId, index: identityIndex, historicalName: item.studentName });
    return <>
      <strong>{name}</strong>
      {name === STUDENT_NAME_UNAVAILABLE && <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>{studentIdLabel(String(item.studentId))}</div>}
    </>;
  };

  return <section aria-labelledby="teacher-action-heading" style={{ padding: 22, textAlign: 'left' }}>
    <h2 id="teacher-action-heading" style={{ margin: 0 }}>Action Center</h2>
    <p style={{ color: 'var(--mm-text-muted)' }}>What needs attention across your classes. Each row links back to its authoritative workflow.</p>
    {/* The other rows are here at once; grade exports follow when every
        student's records and the export history have loaded. Reopened, the
        grade exports from last time show until then (gradeExportsStale). */}
    {gradeExportsLoading && <p role="status" data-action-grade-exports-loading style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', marginTop: 0 }}>{gradeExportsStale ? 'Updating grade exports…' : 'Checking grade exports…'}</p>}
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
      <label style={{ maxWidth: '100%' }}>Class <select className="tw-select" style={{ maxWidth: '100%' }} value={classId} onChange={(event) => setClassId(event.target.value)}><option value="">All classes</option>{classes.map((record) => <option key={record.classId || record.id} value={record.classId || record.id}>{record.name || record.period || record.classId}</option>)}</select></label>
      <label style={{ maxWidth: '100%' }}>Action type <select className="tw-select" style={{ maxWidth: '100%' }} value={kind} onChange={(event) => setKind(event.target.value)}><option value="">All action types</option>{Object.entries(kindLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label style={{ maxWidth: '100%' }}>Status <select className="tw-select" style={{ maxWidth: '100%' }} value={status} onChange={(event) => setStatus(event.target.value)}><option value="open">Open</option><option value="completed">Completed</option></select></label>
    </div>
    {/* Not "none" while grade exports may still add rows to these filters. */}
    {!visible.length ? (gradeExportsLoading && status === 'open' && (!kind || kind === TEACHER_ACTION_KIND.GRADE_UPLOAD) ? null : !classId && !kind && status === 'open' ? <p>No open actions to show right now.</p> : <p>No {status} actions match these filters.</p>) : <div role="region" aria-label="Teacher actions" tabIndex={0} style={{ overflowX: 'auto', border: '1px solid var(--mm-border)', borderRadius: 10 }}><table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'calc(14 * var(--mm-px))' }}>
      <thead><tr style={{ background: 'var(--mm-surface-sunken)' }}>{['Student', 'Class / period', 'Reason', 'Date / due', 'Status', 'Authoritative workflow'].map((label) => <th key={label} style={{ ...cell, textAlign: 'left', fontSize: 'calc(13 * var(--mm-px))' }}>{label}</th>)}</tr></thead>
      <tbody>{visible.map((item) => <tr key={item.id} style={{ borderTop: '1px solid var(--mm-border)' }}>
        <td style={cell}>{studentCell(item)}</td><td style={cell}>{item.classLabel || '—'}</td>
        <td style={cell}><strong>{item.title}</strong>{item.assignmentId && lessonTitles.get(String(item.assignmentId)) ? <div data-action-lesson>{lessonTitles.get(String(item.assignmentId))}</div> : null}<div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>{item.summary}</div>{item.context?.map((entry) => <div key={entry} style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-warning-text)' }}>{entry}</div>)}</td>
        <td style={cell}>{displayActionDate(item.dueAt || item.createdAt)}</td><td style={cell}>{item.status}</td>
        <td style={cell}><button type="button" style={button} onClick={() => onOpenWorkflow?.(item)}>{workflowLabel(item)}</button>{item.availableActions.includes('resolveReturnCheckIn') && <button type="button" style={{ ...button, marginLeft: 6, background: 'var(--mm-success-bg)' }} onClick={() => onResolveReturnCheckIn?.(returnCheckIns.find((candidate) => candidate.key === item.sourceId))}>Resolve check-in</button>}</td>
      </tr>)}</tbody>
    </table></div>}
  </section>;
}
