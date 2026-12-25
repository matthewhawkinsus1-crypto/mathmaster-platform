import { districtScreenOn } from '../../platform/district/districtProfile.js';
import { Suspense, lazy, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { studentNameForStorage } from '../../../functions/shared/studentIdentity.mjs';
import { overrideEntryFor, resolveStudentOverride } from '../../../functions/shared/studentAssignmentOverrides.mjs';
import {
  STUDENT_NAME_UNAVAILABLE, compareStudentsByName, formatStudentLabel, resolveRosterStudentName, studentIdentityIndexFor,
} from '../../platform/studentName.js';
import {
  CONTACT_CATEGORIES, CONTACT_METHODS, buildStudentProgressBrief, contactsCsv, groupContactsByStudent, progressBriefText, projectProgressBriefGrades, validateContactDraft,
} from '../../platform/teacher/parentContactCenter.js';
import { resolveReturnCheckIns } from '../../platform/attendance/returnCheckIn.js';
import { loadClassPracticePassKeys } from '../../platform/rewards/rewardsClient.js';
import { localDateKeyOf } from '../../platform/attendance/classMeetings.js';
import { parentContactsReadFailed, parentContactsStatus, subscribeParentContactsFailure } from '../../platform/teacher/parentContactsStatus.js';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';

// Failure notices through TEAMS: its own chunk, loaded when the teacher opens it.
const TeamsFailureNotices = lazy(() => import('./TeamsFailureNotices.jsx'));
// Message a family: a quick text or email with the student's plan. Its own chunk too.
// (docs/plans/2026-12-08-family-message-creator.md)
const FamilyMessageCreator = lazy(() => import('./FamilyMessageCreator.jsx'));
// The Failure notices view exists only for a district that sends them (district profile).
const VIEWS = [['contacts', 'Contacts'], ['message', 'Message a family'], ...(districtScreenOn('teacher.parentContacts.failureNotices') ? [['failureNotices', 'Failure notices']] : [])];

const labels = { failingGrade: 'Failing grade', missingWork: 'Missing work', academicIntegrity: 'Academic integrity', positiveContact: 'Positive contact', cellphone: 'Cellphone' };
const label = (value) => labels[value] || value.charAt(0).toUpperCase() + value.slice(1);
const localNow = () => { const d = new Date(Date.now() - new Date().getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
const button = { padding: '9px 12px', border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-surface)', fontWeight: 800, cursor: 'pointer' };
// The form: each name over its box, and each box as wide as its card and no wider.
const field = { display: 'block', marginBottom: 12, fontWeight: 700, fontSize: 'calc(13 * var(--mm-px))' };
const box = { display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 4, padding: 8, border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-input-bg)', color: 'var(--mm-input-text)', fontFamily: 'inherit', fontSize: 'calc(14 * var(--mm-px))', fontWeight: 400 };

export default function ParentContactCenter({ students = [], classes = [], assignments = [], contacts = [], supportEvents = [], sessionSummaries = [], masteryProfilesByStudentId = {}, classSchedule = null, nonInstructionalKeys = null, nowValue = Date.now(), sourceAction = null, teamsNoticeApi = null, familyOutreachApi = null, onRecordContact, onCompleteFollowUp, onExportContacts }) {
  const [view, setView] = useState('contacts');
  const [studentId, setStudentId] = useState('');
  const [draft, setDraft] = useState({ occurredAt: localNow(), method: 'phone', category: 'academics', notes: '', outcome: '', followUpDate: '' });
  const [error, setError] = useState('');
  const [briefText, setBriefText] = useState('');
  // The contact waiting on the teacher's answer to "does this complete the follow-up?" (null: not asking).
  const [asking, setAsking] = useState(null);
  // Pressed again while it was being saved, one call home became two.
  const [saving, setSaving] = useState(false);
  // "None recorded" is said only of a history that was read.
  const readFailed = useSyncExternalStore(subscribeParentContactsFailure, parentContactsReadFailed, parentContactsReadFailed);
  const historyRead = parentContactsStatus(contacts, { readFailed });
  const groups = useMemo(() => groupContactsByStudent({ contacts, students }), [contacts, students]);
  // Picker: named students by last name, then students with no name on file,
  // each shown as "Name unavailable · ID x" so two of them are told apart.
  const pickerStudents = useMemo(() => [...students].sort(compareStudentsByName), [students]);
  const identityIndex = useMemo(() => studentIdentityIndexFor(students), [students]);
  // A record that only carries a studentId is named from the roster at display
  // time; with no name on file it reads "Name unavailable · ID x".
  const nameLabel = (studentIdValue, historicalName) => {
    const name = resolveRosterStudentName({ studentId: studentIdValue, index: identityIndex, historicalName });
    return name === STUDENT_NAME_UNAVAILABLE ? formatStudentLabel(String(studentIdValue ?? '')) : name;
  };
  const student = students.find((entry) => String(entry.id || entry.studentId) === studentId) || null;
  useEffect(() => {
    if (!sourceAction?.studentId) return;
    // "Message this family" from another screen opens the creator on that student. Any other
    // hand-off opens the record form, which is on the contacts view: one that arrives while
    // "Failure notices" is showing would otherwise lead to no form (review of the stack, finding 22).
    if (sourceAction.intent === 'message') setView('message');
    else setView('contacts');
    setStudentId(String(sourceAction.studentId));
    const integrityFollowUp = sourceAction.context?.includes('Confirmed academic-integrity incident');
    setDraft((current) => ({
      ...current,
      category: integrityFollowUp ? 'academicIntegrity' : current.category,
      outcome: current.outcome || 'Parent contact completed.',
    }));
  }, [sourceAction]);
  // This is the PR 263 attendance authority, not a second reminder engine.
  const returnCheckIns = useMemo(() => classes.flatMap((classRecord) => resolveReturnCheckIns({
    roster: students.filter((entry) => entry.classId === (classRecord.classId || classRecord.id)), supportEvents, assignments,
    classId: classRecord.classId || classRecord.id, classPeriod: classRecord.period || classRecord.classPeriod,
    schedule: classSchedule, nonInstructionalKeys, todayDateKey: localDateKeyOf(nowValue),
  })), [classes, students, supportEvents, assignments, classSchedule, nonInstructionalKeys, nowValue]);

  // THE NEW TEACHER VIEW'S DATED HAND-OFF (re-review, finding 6). Its to-do hands over a follow-up that is a
  // date on an earlier contact (`completesContactId`); `owed` is that contact while its follow-up is still
  // open, for this student. Saving then ASKS whether the new contact completes it (it was marked complete
  // without a word), and one save or "Not for this follow-up" ends the hand-off (`sourceAction.done`). The
  // classic view makes no such hand-off: `owed` is null there and saving is exactly what it was.
  const owed = sourceAction?.completesContactId && String(sourceAction.studentId) === studentId && onCompleteFollowUp
    ? contacts.find((entry) => entry.id === sourceAction.completesContactId && !entry.followUpCompleted) || null : null;
  const record = async (payload, completes = null) => {
    setAsking(null);
    setSaving(true);
    try {
      await onRecordContact(payload);
      setDraft((current) => ({ ...current, notes: '', outcome: '', followUpDate: '' }));
    } catch (reason) {
      setError(teacherErrorSentence(reason, 'The contact was not saved. What you typed is still here; try again.'));
      return;
    } finally { setSaving(false); }
    if (completes) {
      try { await onCompleteFollowUp(completes); } catch (reason) {
        setError(`The contact was recorded. The earlier follow-up was not marked complete. ${teacherErrorSentence(reason, 'Try again.')} Press Mark complete on it in the history.`);
      }
    }
    // One save, whatever the answer: the hand-off is over.
    sourceAction?.done?.();
  };
  const save = async (event) => {
    event.preventDefault();
    const payload = { ...draft, studentId, studentName: student ? studentNameForStorage(student) || '' : '', classId: student?.classId || null, classPeriod: student?.classPeriod || null, sourceEventId: sourceAction?.sourceId || null };
    const errors = validateContactDraft(payload);
    if (errors.length) return setError(errors.join(' '));
    setError('');
    if (owed) return setAsking(payload);
    return record(payload);
  };

  const buildBrief = async () => {
    if (!student) return setError('Choose a student first.');
    // The grades sent home are the gradebook's, Practice Pass waivers
    // included (TT20): without them a brief could show a lower grade.
    let practicePassKeys = null;
    try {
      practicePassKeys = student.classId ? await loadClassPracticePassKeys(student.classId) : null;
    } catch (reason) {
      console.error('Practice Pass waivers could not be loaded for the progress brief', reason);
      return setError('Practice Pass waivers could not be loaded, so the brief was not made. Try again.');
    }
    setError('');
    const gradeMap = student.gradesByAssignment || {};
    const gradeEntries = projectProgressBriefGrades({ student, assignments, practicePassKeys });
    const mine = (rows) => rows.filter((entry) => String(entry.studentId) === studentId);
    const brief = buildStudentProgressBrief({
      student, gradeEntries, attendance: mine(supportEvents).filter((event) => /Attendance/i.test(event.kind)),
      extensions: assignments.flatMap((assignment) => {
        const controls = overrideEntryFor(resolveStudentOverride({ assignment, studentId }));
        return controls?.extension ? [{ assignment: assignment.title, ...controls }] : [];
      }),
      overrideActions: Object.values(gradeMap).filter((entry) => entry?.teacherOverride || entry?.academicIntegrityAction), supportHistory: mine(supportEvents), contacts: mine(contacts),
      masteryEvidence: Object.values(masteryProfilesByStudentId[studentId]?.profiles || {}).slice(0, 12), returnCheckIns,
      sessionSummaries: mine(sessionSummaries),
    });
    setBriefText(progressBriefText(brief));
  };

  const exportAll = async () => {
    setError('');
    let completeHistory;
    try { completeHistory = await onExportContacts(); } catch (reason) { setError(teacherErrorSentence(reason, 'The contact history could not be read, so no file was made. Try again.')); return; }
    const blob = new Blob([contactsCsv({ contacts: completeHistory, students, classes })], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob); const anchor = document.createElement('a');
    anchor.href = url; anchor.download = `parent-contact-history-${new Date().toISOString().slice(0, 10)}.csv`; anchor.click(); URL.revokeObjectURL(url);
  };

  const viewTabs = <div role="group" aria-label="Parent Contact" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '0 0 16px' }}>
    {VIEWS.map(([value, text]) => <button key={value} type="button" aria-pressed={view === value} onClick={() => setView(value)} style={{ ...button, ...(view === value ? { background: 'var(--mm-primary)', borderColor: 'var(--mm-primary)', color: 'var(--mm-on-primary)' } : {}) }}>{text}</button>)}
  </div>;
  if (view === 'message') {
    return <section aria-labelledby="contact-center-heading" style={{ padding: 22, textAlign: 'left' }}>
      <h2 id="contact-center-heading" style={{ margin: '0 0 12px' }}>Parent Contact Center</h2>
      {viewTabs}
      {/* Keyed by the student it was opened for, so a new "Message this family" starts fresh. */}
      <Suspense fallback={<p>Loading…</p>}><FamilyMessageCreator key={sourceAction?.intent === 'message' ? String(sourceAction.studentId) : 'pick'} classes={classes} students={students} api={familyOutreachApi} initialStudentIds={sourceAction?.intent === 'message' ? [String(sourceAction.studentId)] : null} /></Suspense>
    </section>;
  }
  if (view === 'failureNotices' && districtScreenOn('teacher.parentContacts.failureNotices')) {
    return <section aria-labelledby="contact-center-heading" style={{ padding: 22, textAlign: 'left' }}>
      <h2 id="contact-center-heading" style={{ margin: '0 0 12px' }}>Parent Contact Center</h2>
      {viewTabs}
      <Suspense fallback={<p>Loading…</p>}><TeamsFailureNotices classes={classes} contacts={contacts} nowValue={nowValue} api={teamsNoticeApi} /></Suspense>
    </section>;
  }

  return <section aria-labelledby="contact-center-heading" style={{ padding: 22, textAlign: 'left' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}><div><h2 id="contact-center-heading" style={{ margin: 0 }}>Parent Contact Center</h2><p style={{ color: 'var(--mm-text-muted)' }}>All classes · records stay connected by canonical student ID.</p></div><button type="button" style={button} onClick={exportAll}>Export all contact history (CSV)</button></div>
    {viewTabs}
    {returnCheckIns.length > 0 && <aside style={{ padding: 12, marginBottom: 16, borderRadius: 9, background: 'var(--mm-warning-bg)' }}><strong>Return-from-absence follow-up</strong><div>{returnCheckIns.map((item) => `${nameLabel(item.studentId, item.studentName)} (${item.classPeriod})`).join(', ')}</div></aside>}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 18 }}>
      <form onSubmit={save} style={{ padding: 16, border: '1px solid var(--mm-border)', borderRadius: 12 }}><h3 style={{ marginTop: 0 }}>Record contact</h3>
        <label style={field}>Student<select required value={studentId} onChange={(e) => setStudentId(e.target.value)} style={box}><option value="">Choose student</option>{pickerStudents.map((entry) => <option key={entry.id} value={entry.id}>{formatStudentLabel(entry)} — {entry.classPeriod || entry.classId}</option>)}</select></label>
        <label style={field}>Date and time<input required type="datetime-local" value={draft.occurredAt} onChange={(e) => setDraft({ ...draft, occurredAt: e.target.value })} style={box} /></label>
        <label style={field}>Method<select value={draft.method} onChange={(e) => setDraft({ ...draft, method: e.target.value })} style={box}>{CONTACT_METHODS.map((item) => <option key={item} value={item}>{label(item)}</option>)}</select></label>
        <label style={field}>Reason<select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} style={box}>{CONTACT_CATEGORIES.map((item) => <option key={item} value={item}>{label(item)}</option>)}</select></label>
        <label style={field}>Notes (do not include student answer content)<textarea value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} maxLength={2000} style={{ ...box, minHeight: 70 }} /></label>
        <label style={field}>Outcome<textarea required value={draft.outcome} onChange={(e) => setDraft({ ...draft, outcome: e.target.value })} maxLength={1000} style={{ ...box, minHeight: 55 }} /></label>
        <label style={field}>Optional follow-up date<input type="date" value={draft.followUpDate} onChange={(e) => setDraft({ ...draft, followUpDate: e.target.value })} style={box} /></label>
        {error && <p role="alert" style={{ color: 'var(--mm-error-text)' }}>{error}</p>}
        {owed && !asking && <p data-contact-hand-off style={{ margin: '10px 0 0' }}>For the follow-up due {owed.followUpDate}. <button type="button" style={button} onClick={() => sourceAction.done?.()}>Not for this follow-up</button></p>}
        {asking && <div role="group" aria-label="Complete the follow-up?" data-contact-completes style={{ marginTop: 12, padding: 10, borderRadius: 9, background: 'var(--mm-warning-bg)' }}>
          <strong>Does this contact complete the follow-up due {owed?.followUpDate || 'earlier'}?</strong>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            <button type="button" style={button} onClick={() => record(asking, owed)}>Yes, it is complete</button>
            <button type="button" style={button} onClick={() => record(asking)}>No, it is still owed</button>
            <button type="button" style={button} onClick={() => setAsking(null)}>Back</button>
          </div>
        </div>}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}><button disabled={saving || Boolean(asking)} style={{ ...button, background: '#1a73e8', color: '#fff' }}>{saving ? 'Saving…' : 'Save contact'}</button><button type="button" style={button} onClick={buildBrief}>Generate progress brief</button></div>
        <p style={{ color: 'var(--mm-text-muted)', marginBottom: 0 }}>To text or email a family now, with the student's plan, use <button type="button" className="tw-link" onClick={() => setView('message')}>Message a family</button>. It records the contact for you.</p>
      </form>
      <div><h3 style={{ marginTop: 0 }}>History by student</h3>{!groups.length && (historyRead === 'failed' ? <p role="alert">The contact history could not be read. Reload this page to try again.</p> : <p>{historyRead === 'loading' ? 'Reading the contact history…' : 'No contacts recorded yet.'}</p>)}{groups.map((group) => <details key={group.studentId} open={group.studentId === studentId} style={{ borderBottom: '1px solid var(--mm-border-soft)', padding: 10 }}><summary><strong>{group.nameMissing ? formatStudentLabel(group.studentId) : group.studentName}</strong> · {group.contacts.length} contact{group.contacts.length === 1 ? '' : 's'}</summary>{group.contacts.map((entry) => <article key={entry.id || `${entry.occurredAt}:${entry.method}`} style={{ margin: '10px 0', paddingLeft: 12, borderLeft: '3px solid var(--mm-tint-border)' }}><strong>{new Date(entry.occurredAt).toLocaleString()} · {label(entry.method)} · {label(entry.category)}</strong><div>{entry.outcome}</div>{entry.notes && <div>{entry.notes}</div>}{entry.followUpDate && <div>Follow up: {entry.followUpDate} {entry.followUpCompleted ? '· Completed' : <button type="button" style={button} onClick={() => onCompleteFollowUp(entry)}>Mark complete</button>}</div>}</article>)}</details>)}</div>
    </div>
    {briefText && <div style={{ marginTop: 20 }}><h3>Student Progress Brief</h3><p style={{ color: 'var(--mm-text-muted)' }}>Clear factual context for the teacher to review or copy into a drafting tool.</p><textarea readOnly value={briefText} aria-label="Student progress brief" style={{ width: '100%', minHeight: 260, padding: 12, boxSizing: 'border-box' }} /><button type="button" style={button} onClick={() => navigator.clipboard.writeText(briefText)}>Copy brief</button></div>}
  </section>;
}
