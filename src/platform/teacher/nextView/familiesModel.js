/*
 * FAMILIES → CONTACT AND FAILURE NOTICES
 * (docs/plans/2026-12-07-teacher-view-redesign.md, section 2 "Families and
 * rewards"; audit finding 11: family contact had six entry points and no
 * list of what is owed).
 *
 *   the to-do     the family follow-ups still owed, across classes or for the
 *                 top bar's class. They are the classic Action Center's own
 *                 "Parent follow-up" items (./waitingModel.js openFollowUps:
 *                 buildTeacherActionItems, with its de-duplication and its
 *                 rule for what counts as done), built from the waiting
 *                 reads (./waitingReads.js): every follow-up, of any age,
 *                 asked of the server by its own query. Home's card and the
 *                 student page count with the same rule from the same reads.
 *   the notices   which class Failure notices opens on: the top bar's class;
 *                 with none chosen, the teacher's real classes before test
 *                 classes (the classic screen opened on the first class in
 *                 the list, a test class, and the server refused it).
 *
 * THE FAMILY MESSAGE CREATOR (docs/plans/2026-12-08-family-message-creator.md,
 * PRs #758 to #760, another session's) is not in main yet. It is opened by
 * handing Parent Contact a source action with `intent: 'message'`
 * (messageFamilyAction below is that action). FAMILY_MESSAGE_CREATOR_READY
 * turns the "Message family" buttons on; it stays false until #760 merges,
 * because before then the action would only open "Record contact".
 *
 * Pure: no React, no Firebase.
 */
import { openFollowUps } from './waitingModel.js';
import { classIdsForTeacher } from '../../../../functions/shared/classModel.mjs';
import { isTestClass, orderClassesForChooser } from './teacherPlaces.js';

// MOUNT POINT (family message creator): set true in the PR that follows #760's merge.
export const FAMILY_MESSAGE_CREATOR_READY = false;

/** The source action that opens the creator on one student (ParentContactCenter reads `intent`, #760). */
export const messageFamilyAction = ({ studentId, classId = null, purpose = null } = {}) => ({
  studentId: String(studentId ?? ''), classId, intent: 'message', ...(purpose ? { purpose } : {}),
});

const list = (value) => (Array.isArray(value) ? value : []);
const dayOf = (value) => String(value ?? '').slice(0, 10);

/**
 * The family follow-ups still owed. `todayKey` ("2026-12-08") marks a row
 * overdue. Returns rows soonest due first; a row with no date last.
 */
export const contactToDo = ({ supportEvents = [], parentContacts = [], students = [], classes = [], classId = null, todayKey = '' } = {}) => (
  openFollowUps({ events: supportEvents, contacts: parentContacts, students, classes, classId })
    .map((item) => {
      const due = dayOf(item.dueAt);
      return {
        id: item.id,
        item,
        studentId: item.studentId,
        studentName: item.studentName || '',
        classLabel: item.classLabel || '',
        reason: list(item.context)[0] || item.summary || 'Family follow-up',
        urgent: item.priority === 'high',
        due,
        overdue: Boolean(due && todayKey && due < todayKey),
        // What "Record contact" hands Parent Contact. A follow-up raised by a support event is resolved by
        // the contact recorded for it (the classic Action Center's own hand-off). One that is a date on an
        // earlier contact names that contact (`completesContactId`): Parent Contact then ASKS, when the new
        // contact is saved, whether it completes that follow-up, and marks it complete only on a yes
        // (re-review, finding 6: it was closed without a word).
        recordAction: item.sourceType === 'studentSupportEvent' ? item
          : { studentId: item.studentId, classId: item.classId || null, ...(item.sourceType === 'parentContact' && item.sourceId ? { completesContactId: item.sourceId } : {}) },
        // The earlier contact whose date this is, when it is one: "Mark complete" is offered on the row.
        contactId: item.sourceType === 'parentContact' ? item.sourceId || null : null,
      };
    })
    .sort((a, b) => Number(b.urgent) - Number(a.urgent) || (a.due || '9999').localeCompare(b.due || '9999') || a.studentName.localeCompare(b.studentName))
);

/*
 * THE HAND-OFF FOR A DATED FOLLOW-UP ENDS (re-review, finding 6). It stayed
 * in the workspace after the contact was saved, and after the teacher left,
 * so an unrelated later contact for that student (even back in the classic
 * view) closed the follow-up. The action a row hands over carries `done`,
 * which clears it; Parent Contact calls it after one save and on "Not for
 * this follow-up", and the to-do clears it when it is left
 * (clearDatedHandOff, as a state update: only a dated hand-off is cleared,
 * and only the one named when `contactId` is given).
 */
export const clearDatedHandOff = (contactId = null) => (current) => (
  current?.completesContactId && (!contactId || current.completesContactId === contactId) ? null : current
);
export const withHandOffEnd = (action, setSourceAction, after = null) => (
  action?.completesContactId
    ? { ...action, done: () => { setSourceAction(clearDatedHandOff(action.completesContactId)); if (after) after(); } }
    : action
);

/**
 * The classes Failure notices offers, the one it opens on first. Only classes
 * this teacher is the teacher of record for (the server refuses any other).
 */
export const noticeClasses = ({ classes = [], activeClassId = null, teacherEmail = '', isRootAdmin = false } = {}) => {
  const active = list(classes).filter((entry) => entry?.classId && entry.status !== 'archived');
  const own = new Set(classIdsForTeacher(active, teacherEmail));
  const mine = active.filter((entry) => isRootAdmin || own.has(entry.classId));
  const ordered = orderClassesForChooser(mine);
  const all = [...ordered.classes, ...ordered.testClasses];
  const chosen = all.find((entry) => entry.classId === activeClassId) || null;
  return {
    classes: chosen ? [chosen, ...all.filter((entry) => entry !== chosen)] : all,
    opensOn: chosen || all[0] || null,
    // The top bar's class is not one this teacher may send for: said, not silently swapped.
    notYours: Boolean(activeClassId) && !chosen,
    opensOnTestClass: Boolean((chosen || all[0]) && isTestClass(chosen || all[0])),
  };
};
