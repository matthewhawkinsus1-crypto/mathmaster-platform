/*
 * FAMILIES → CONTACT: WHAT IS OWED, THEN THE LOG (plan section 2; audit
 * finding 11).
 *
 * This is the list above today's Parent Contact screen, which the workspace
 * draws right under it, unchanged: the record form, the history, and its own
 * switch to Failure notices (and to "Message a family" once the family
 * message creator, PR #760, is merged: that screen is where it appears).
 *
 * A row hands Parent Contact the student: "Record contact" is the classic
 * Action Center's own hand-off, so a contact recorded for a follow-up closes
 * it as it always has.
 *
 * MOUNT POINT (family message creator): the "Message family" button on each
 * row is drawn when FAMILY_MESSAGE_CREATOR_READY is true (familiesModel.js).
 */
import { useEffect, useMemo, useState } from 'react';
import { FAMILY_MESSAGE_CREATOR_READY, clearDatedHandOff, contactToDo, messageFamilyAction, withHandOffEnd } from '../../../platform/teacher/nextView/familiesModel.js';
import { hasScreen } from '../../../platform/teacher/nextView/teacherPlaces.js';
import useWaitingRead from './useWaitingRead.js';
import { localDateKeyOf } from '../../../platform/attendance/classMeetings.js';
import { teacherErrorSentence } from '../../../platform/teacher/teacherErrorWords.js';
import '../teacherWorkspace.css';
import './teacherNext.css';

const SHOWN = 8;
const dueText = (row) => (!row.due ? '' : row.overdue ? `was due ${row.due}` : `due ${row.due}`);

export default function FamiliesContact({
  students = [], classes = [], supportEvents = [], parentContacts = [], activeClassId = null, nowValue = Date.now(), teacherEmail = '',
  onContact, onOpenStudent, onOpenTab, onCompleteFollowUp = null,
}) {
  const classRecord = classes.find((entry) => entry.classId === activeClassId) || null;
  // The follow-ups owed are read with their own queries, answered by the server (useWaitingRead.js): every
  // one, of any age, as Home's card and the student page read them. The lists the Contact screen streams
  // are laid over the answer, so a contact recorded below shows at once.
  const read = useWaitingRead({ teacherEmail, liveEvents: supportEvents, liveContacts: parentContacts });
  const { status } = read;
  // A dated hand-off this list made does not outlive it: left behind, a later contact for that student
  // (even in the classic view) would be asked about a follow-up the teacher walked away from.
  useEffect(() => () => onContact(clearDatedHandOff()), [onContact]);
  const [completing, setCompleting] = useState('');
  const [completeError, setCompleteError] = useState('');
  // "Mark complete": the Parent Contact screen's own action on the earlier contact (an appended resolution).
  const markComplete = async (row) => {
    const contact = read.contacts.find((entry) => entry.id === row.contactId);
    if (!contact || !onCompleteFollowUp || completing) return;
    setCompleting(row.id);
    setCompleteError('');
    try {
      await onCompleteFollowUp(contact);
      // The resolution is a new record; the dated contact may be older than the live list, so ask again.
      read.reload();
    } catch (error) {
      setCompleteError(`The follow-up was not marked complete. ${teacherErrorSentence(error, 'Try again.')}`);
    } finally {
      setCompleting('');
    }
  };
  const rows = useMemo(
    () => contactToDo({ supportEvents: read.events, parentContacts: read.contacts, students, classes, classId: activeClassId, todayKey: localDateKeyOf(nowValue) }),
    [read.events, read.contacts, students, classes, activeClassId, nowValue],
  );
  const start = (action) => {
    // A dated follow-up's hand-off carries its own end (`done`): cleared after one save, or when declined.
    onContact(withHandOffEnd(action, onContact, read.reload));
    // The form is the classic screen's, just below: take the teacher to it.
    window.requestAnimationFrame(() => document.getElementById('contact-center-heading')?.scrollIntoView({ block: 'start' }));
  };

  return (
    <section aria-labelledby="tn-contact-todo" className="tn-needs tn-contact">
      <div className="tn-home__head">
        <h2 id="tn-contact-todo" className="tn-home__title">
          Families to contact {status === 'ready' && <span className="tw-muted">({rows.length}{read.complete ? '' : '+'})</span>}
        </h2>
        <span className="tw-row">
          <span className="tw-muted tw-small">{classRecord ? classRecord.name : 'All classes'}</span>
          {hasScreen('parentContacts', 'failureNotices') && <button type="button" className="tw-link tw-small" onClick={() => onOpenTab('parentContacts', 'failureNotices')}>Failure notices</button>}
          <button type="button" className="tw-link tw-small" onClick={() => onOpenTab('attendanceHistory')}>Back from an absence</button>
        </span>
      </div>
      <details className="tn-help">
        <summary>How this works</summary>
        <p>A follow-up you owe a family: one you set a date for when you recorded a contact, or one a confirmed integrity incident needs. Record the contact and it leaves this list; if you already made the contact, Mark complete does the same for a follow-up you dated. Students back from an absence are checked in on Attendance; conduct messages are on Conduct.</p>
      </details>
      {status === 'loading' && <p role="status" className="tn-empty">{read.slow ? 'Still loading…' : 'Checking follow-ups…'}</p>}
      {status === 'failed' && <p role="alert" className="tn-empty">Follow-ups are not listed: they could not be read. <button type="button" className="tw-link" onClick={read.reload}>Try again</button></p>}
      {/* "None owed" only when the server answered and no read was cut at its limit. */}
      {status === 'ready' && read.complete && rows.length === 0 && <p className="tn-empty">No family follow-up is owed{classRecord ? ' in this class' : ''}.</p>}
      {status === 'ready' && !read.complete && <p className="tn-empty">{rows.length === 0 ? 'No family follow-up is owed among the records read. ' : ''}The oldest records were not read here, so an older follow-up may be missing.</p>}
      {completeError && <p role="alert" className="tw-notice" data-tone="danger">{completeError}</p>}
      {status === 'ready' && rows.length > 0 && (
        <ul className="tn-needs__list">
          {rows.slice(0, SHOWN).map((row) => (
            <li key={row.id} className="tn-needs__row">
              <span className="tn-needs__what">
                <button type="button" className="tw-link" onClick={() => onOpenStudent && onOpenStudent(row.studentId)}><strong>{row.studentName || 'Student'}</strong></button>
                <span> · {row.reason}</span>
                <span className="tw-muted">{row.classLabel ? ` · ${row.classLabel}` : ''}</span>
                {row.due && <span className={row.overdue ? 'tn-overdue' : 'tw-muted'}> · {dueText(row)}</span>}
              </span>
              <span className="tw-row">
                {FAMILY_MESSAGE_CREATOR_READY && (
                  <button type="button" className="tw-btn tw-btn--sm tw-btn--primary" onClick={() => start(messageFamilyAction({ studentId: row.studentId, classId: row.item.classId }))}>Message family</button>
                )}
                <button type="button" className="tw-btn tw-btn--sm" onClick={() => start(row.recordAction)}>Record contact</button>
                {row.contactId && onCompleteFollowUp && (
                  <button type="button" className="tw-btn tw-btn--sm" disabled={Boolean(completing)} onClick={() => markComplete(row)}>{completing === row.id ? 'Marking…' : 'Mark complete'}</button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      {status === 'ready' && rows.length > SHOWN && <p className="tw-small tw-muted" style={{ margin: 0 }}>Showing the {SHOWN} most urgent of {rows.length}. Record these to see the rest.</p>}
    </section>
  );
}
