// THE NEW TEACHER VIEW, PHASE 4 (THE REST): FAMILIES → CONTACT AND FAILURE NOTICES
// (docs/plans/2026-12-07-teacher-view-redesign.md, section 2 "Families and
// rewards"; audit finding 11). Points & passes is PR #754.
//
//   Contact           a list of the family follow-ups owed, above today's
//                     Parent Contact screen, which is drawn unchanged
//   Failure notices   the same screen, as its own tab, on the top bar's class
//   the creator       the family message creator (PR #760, not in main) is
//                     not imported: its buttons wait behind one flag
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { contactToDoStatus } from '../../src/platform/teacher/nextView/familiesModel.js';
import {
  PARENT_CONTACTS_LIMIT, markParentContactsRead, noteParentContactsReadFailed, noteParentContactsReadStarted, parentContactsComplete, parentContactsStatus,
} from '../../src/platform/teacher/parentContactsStatus.js';
import { resolveContactEvents } from '../../src/platform/teacher/parentContactStore.js';
import { FAMILY_MESSAGE_CREATOR_READY, contactToDo, messageFamilyAction, noticeClasses } from '../../src/platform/teacher/nextView/familiesModel.js';
import { TEACHER_ACTION_KIND, buildTeacherActionItems } from '../../src/platform/teacher/teacherActionCenter.js';
import { SUPPORT_EVENT_KIND, SUPPORT_EVENT_STAGE } from '../../src/platform/teacher/supportEventKinds.js';
import { TEACHER_PARENT_CONTACT_STREAM_TABS, TEACHER_SUPPORT_STREAM_TABS } from '../../src/app/screenScopes.js';
import { TEACHER_PLACES, findScreens } from '../../src/platform/teacher/nextView/teacherPlaces.js';

const read = (file) => executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
const workspace = read('src/app/teacher/TeacherWorkspace.jsx');
// The new view's screens, and what each is given: fetched with the switch (finding C).
const screens = read('src/app/teacher/newViewScreens.jsx');

const TEACHER = 'teacher@school.example';
const CLASSES = [
  { classId: 'qa', name: 'QA Test Class', period: 'Period 1', teacherOfRecord: TEACHER },
  { classId: 'c3', name: 'Algebra II — Period 3', period: 'Period 3', teacherOfRecord: TEACHER },
  { classId: 'c5', name: 'Algebra I — Period 5', period: 'Period 5', teacherOfRecord: TEACHER },
  { classId: 'other', name: 'Geometry — Period 2', period: 'Period 2', teacherOfRecord: 'someone.else@school.example' },
];
const STUDENTS = [{ id: 's1', classId: 'c3', firstName: 'Avery', lastName: 'Adler' }, { id: 's2', classId: 'c5', firstName: 'Blake', lastName: 'Brooks' }];
const followUp = (id, studentId, classId, dueAt, extra = {}) => ({
  id, kind: SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP, stage: SUPPORT_EVENT_STAGE.TEACHER_CONFIRMED, studentId, classId,
  authorizedTeacherEmails: [TEACHER], createdAt: '2026-12-01T15:00:00.000Z', dueAt, ...extra,
});
const EVENTS = [followUp('e1', 's1', 'c3', '2026-12-05T00:00:00.000Z'), followUp('e2', 's2', 'c5', '2026-12-10T00:00:00.000Z')];

test('the to-do is the Action Center\'s own open family follow-ups, soonest first, overdue marked', () => {
  const rows = contactToDo({ supportEvents: EVENTS, students: STUDENTS, classes: CLASSES, todayKey: '2026-12-08' });
  const classic = buildTeacherActionItems({ students: STUDENTS, classes: CLASSES, supportEvents: EVENTS })
    .filter((item) => item.kind === TEACHER_ACTION_KIND.PARENT_FOLLOW_UP && item.status === 'open');
  assert.ok(classic.length === 2, 'the fixture has two open follow-ups by the classic rule');
  assert.deepEqual(rows.map((row) => row.id).sort(), classic.map((item) => item.id).sort(), 'the same items: no second rule for what is owed');
  assert.deepEqual(rows.map((row) => [row.studentId, row.due, row.overdue]), [['s1', '2026-12-05', true], ['s2', '2026-12-10', false]]);
  // The top bar's class narrows it.
  assert.deepEqual(contactToDo({ supportEvents: EVENTS, students: STUDENTS, classes: CLASSES, classId: 'c5' }).map((row) => row.studentId), ['s2']);
  // A follow-up resolved by a recorded contact leaves the list (the classic rule decides).
  const resolved = [...EVENTS, { id: 'r1', kind: SUPPORT_EVENT_KIND.RESOLVED, stage: SUPPORT_EVENT_STAGE.RESOLVED, studentId: 's1', classId: 'c3', resolvesEventId: 'e1', sourceEventId: 'e1', authorizedTeacherEmails: [TEACHER], createdAt: '2026-12-06T15:00:00.000Z' }];
  assert.deepEqual(contactToDo({ supportEvents: resolved, students: STUDENTS, classes: CLASSES }).map((row) => row.studentId), ['s2']);
  assert.deepEqual(contactToDo(), []);
});

test('"Record contact" hands Parent Contact what the classic Action Center hands it; a dated follow-up on a contact names that contact', () => {
  const [fromEvent] = contactToDo({ supportEvents: EVENTS, students: STUDENTS, classes: CLASSES });
  assert.equal(fromEvent.recordAction, fromEvent.item, 'the item itself: its sourceId is the event the recorded contact resolves');
  assert.equal(fromEvent.recordAction.sourceType, 'studentSupportEvent');
  const contacts = [{ id: 'pc1', studentId: 's2', classId: 'c5', followUpDate: '2026-12-09', authorizedTeacherEmails: [TEACHER], occurredAt: '2026-12-01T15:00:00.000Z' }];
  const fromContact = contactToDo({ parentContacts: contacts, students: STUDENTS, classes: CLASSES });
  assert.equal(fromContact.length, 1);
  assert.deepEqual(fromContact[0].recordAction, { studentId: 's2', classId: 'c5', completesContactId: 'pc1' }, 'no sourceId: a contact id must not be resolved as a support event');
  assert.equal(fromContact[0].contactId, 'pc1');
});

test('Failure notices opens on the top bar\'s class; with none, a real class before a test class; never a class that is not the teacher\'s', () => {
  const none = noticeClasses({ classes: CLASSES, teacherEmail: TEACHER });
  assert.deepEqual(none.classes.map((entry) => entry.classId), ['c3', 'c5', 'qa'], 'own classes; the test class last');
  assert.equal(none.opensOn.classId, 'c3');
  assert.equal(none.opensOnTestClass, false, 'the classic screen opened on the test class and the server refused it');
  const chosen = noticeClasses({ classes: CLASSES, teacherEmail: TEACHER, activeClassId: 'c5' });
  assert.deepEqual(chosen.classes.map((entry) => entry.classId), ['c5', 'c3', 'qa']);
  assert.equal(chosen.opensOn.classId, 'c5');
  const notMine = noticeClasses({ classes: CLASSES, teacherEmail: TEACHER, activeClassId: 'other' });
  assert.equal(notMine.notYours, true);
  assert.ok(!notMine.classes.some((entry) => entry.classId === 'other'));
  assert.equal(noticeClasses({ classes: [], teacherEmail: TEACHER }).opensOn, null);
  const screen = read('src/components/teacher/next/FamiliesFailureNotices.jsx');
  assert.match(screen, /<TeamsFailureNotices key=\{offered\.opensOn\.classId\} classes=\{offered\.classes\} contacts=\{contacts\} nowValue=\{nowValue\} \/>/, 'the classic screen, given the classes in that order');
  assert.match(screen, /const TeamsFailureNotices = lazy\(\(\) => import\('\.\.\/TeamsFailureNotices\.jsx'\)\);/);
});

test('Families is Contact, Failure notices and Points & passes; Parent Contact itself is drawn unchanged under the to-do', () => {
  const families = TEACHER_PLACES.find((place) => place.id === 'families');
  assert.deepEqual(families.tabs.map((entry) => [entry.key, entry.label]), [['parentContacts', 'Contact'], ['parentContacts:failureNotices', 'Failure notices'], ['rewards', 'Points & passes']]);
  assert.equal(findScreens('failure notices')[0].key, 'parentContacts:failureNotices');
  assert.equal(findScreens('parent contacts')[0].key, 'parentContacts');
  // The lists the to-do reads are streamed on this tab.
  assert.ok(TEACHER_SUPPORT_STREAM_TABS.has('parentContacts') && TEACHER_PARENT_CONTACT_STREAM_TABS.has('parentContacts'));
  assert.match(workspace, /const familiesNotices = newView\.on && teacherTab === 'parentContacts' && newView\.viewOf\('parentContacts'\) === 'failureNotices';/);
  assert.match(screens, /if \(teacherTab === 'parentContacts'\) return view === 'failureNotices' \? 'failureNotices' : 'contact';/);
  assert.match(screens, /\{screen === 'contact' && \(\s*<FamiliesContact\b/);
  assert.ok(workspace.indexOf('<NewViewScreens') < workspace.indexOf('<ParentContactCenter'), 'the to-do stands above Parent Contact');
  assert.match(workspace, /\{teacherTab === 'parentContacts' && !familiesNotices && \(\s*<ParentContactCenter\b/, 'today\'s screen, whichever view is on');
  const todo = region(screens, '<FamiliesContact', '/>', 'the to-do');
  assert.match(todo, /onContact=\{w\.setParentContactSourceAction\}/, 'the hand-off the classic Action Center uses');
  assert.match(workspace, /const nv = newView\.on \? \{[^}]*\bsetParentContactSourceAction\b/);
  // Outlook → Failure notices, and back.
  assert.match(workspace, /onOpenFailureNotices=\{\(classId\) => \{[^\n]*selectTeacherTab\('parentContacts', 'failureNotices'\); \}\}/);
  assert.match(read('src/components/teacher/GradeTransferCenter.jsx'), /\{view === 'outlook' && onOpenFailureNotices && <button[\s\S]{0,200}?>Send failure notices for this class<\/button>\}/);
  assert.match(read('src/components/teacher/next/FamiliesFailureNotices.jsx'), /onClick=\{\(\) => onOpenTab\('gradeTransfer', 'outlook'\)\}/);
});

test('the family message creator is not imported; its buttons wait behind one flag, and its action is the one PR #760 reads', () => {
  assert.equal(FAMILY_MESSAGE_CREATOR_READY, false, 'until #760 is merged: before then the action would only open "Record contact"');
  assert.deepEqual(messageFamilyAction({ studentId: 42, classId: 'c3' }), { studentId: '42', classId: 'c3', intent: 'message' });
  assert.deepEqual(messageFamilyAction({ studentId: 's1', purpose: 'plan' }), { studentId: 's1', classId: null, intent: 'message', purpose: 'plan' });
  const todo = read('src/components/teacher/next/FamiliesContact.jsx');
  assert.match(todo, /\{FAMILY_MESSAGE_CREATOR_READY && \(\s*<button[^>]*onClick=\{\(\) => start\(messageFamilyAction\(/);
  for (const file of ['src/components/teacher/next/FamiliesContact.jsx', 'src/components/teacher/next/FamiliesFailureNotices.jsx', 'src/platform/teacher/nextView/familiesModel.js', 'src/app/teacher/teacherPanels.js']) {
    assert.doesNotMatch(read(file), /FamilyMessageCreator|familyOutreach/, `${file} does not reach into the creator's files`);
  }
  // Neither new screen writes: recording and sending stay the classic screens' own.
  assert.doesNotMatch(todo, /firebase|httpsCallable|recordParentContact/);
});

// ---------------------------------------------------------------- the review of the whole stack (2026-12-08)
// 19. "No family follow-up is owed" was said from the support history alone.
test('finding 19: the to-do says "none owed" only when the support history and the Parent Contact log were both read whole', () => {
  const ready = { status: 'ready', complete: true };
  assert.deepEqual(contactToDoStatus({ support: ready, contacts: ready }), { status: 'ready', failed: [], complete: true });
  assert.equal(contactToDoStatus({ support: ready, contacts: { status: 'loading', complete: false } }).status, 'loading', 'the contact log not read: no rows, no claim');
  const failed = contactToDoStatus({ support: ready, contacts: { status: 'failed', complete: false } });
  assert.deepEqual([failed.status, failed.failed, failed.complete], ['failed', ['the Parent Contact log'], false]);
  assert.deepEqual(contactToDoStatus({ support: { status: 'failed' }, contacts: { status: 'failed' } }).failed, ['the support history', 'the Parent Contact log']);
  assert.equal(contactToDoStatus({ support: { status: 'ready', complete: false }, contacts: ready }).complete, false, 'a list that came back full is not whole');
  assert.equal(contactToDoStatus().status, 'loading');
  // The store marks what it delivers, and delivers nothing on a failure (the classic screens see what they always saw).
  noteParentContactsReadStarted();
  const own = [];
  assert.equal(parentContactsStatus(own), 'loading', 'the workspace\'s own empty array has not been read');
  noteParentContactsReadFailed();
  assert.equal(parentContactsStatus(own), 'failed');
  const rows = markParentContactsRead(resolveContactEvents([{ id: 'pc1', recordType: 'contact' }]));
  assert.deepEqual([parentContactsStatus(rows), parentContactsComplete(rows), parentContactsStatus(own)], ['ready', true, 'loading']);
  assert.equal(parentContactsComplete(markParentContactsRead([], { complete: false })), false);
  assert.equal(PARENT_CONTACTS_LIMIT, 2000);
  const store = read('src/platform/teacher/parentContactStore.js');
  assert.match(store, /onChange\(markParentContactsRead\(resolveContactEvents\([^\n]*\), \{ complete: snapshot\.size < PARENT_CONTACTS_LIMIT \}\)\);/);
  const onError = region(store, '(error) => {', '});', 'the list\'s error handler');
  assert.match(onError, /if \(!arrived\) noteParentContactsReadFailed\(\);\s*if \(typeof onError === 'function'\) onError\(error\);/);
  assert.doesNotMatch(onError, /onChange\(/, 'nothing is delivered on a failure');
  assert.match(store, /limit\(PARENT_CONTACTS_LIMIT\)/);
  const todo = read('src/components/teacher/next/FamiliesContact.jsx');
  assert.match(todo, /contactToDoStatus\(\{ support: useSupportEventsStatus\(supportEvents\), contacts: useParentContactsStatus\(parentContacts\) \}\)/);
  assert.match(todo, /\{status === 'ready' && read\.complete && rows\.length === 0 && <p className="tn-empty">No family follow-up is owed/);
  assert.equal(todo.split('No family follow-up is owed{').length, 2, 'said in one place, under that condition');
  assert.match(todo, /\{status === 'failed' && <p role="alert"[^>]*>Follow-ups are not listed: \{read\.failed\.join\(' and '\)\} could not be read/);
});

// 20. Recording a contact did not close a follow-up that is a date on an earlier contact.
test('finding 20: a contact recorded for a dated follow-up marks that follow-up complete, by Parent Contact\'s own "Mark complete"', () => {
  const contact = { id: 'pc1', studentId: 's2', classId: 'c5', followUpDate: '2026-12-09', authorizedTeacherEmails: [TEACHER], occurredAt: '2026-12-01T15:00:00.000Z' };
  const [row] = contactToDo({ parentContacts: [contact], students: STUDENTS, classes: CLASSES });
  assert.equal(row.recordAction.completesContactId, 'pc1');
  assert.equal(row.recordAction.sourceId, undefined, 'not a support event: the workspace appends no support resolution for it');
  // The resolution Parent Contact appends is what the classic rule reads as done: the row leaves the list.
  const resolution = { id: 'pr1', recordType: 'followUpResolution', parentContactId: 'pc1', studentId: 's2', classId: 'c5', authorizedTeacherEmails: [TEACHER] };
  assert.deepEqual(contactToDo({ parentContacts: resolveContactEvents([contact, resolution]), students: STUDENTS, classes: CLASSES }), []);
  assert.deepEqual(buildTeacherActionItems({ students: STUDENTS, classes: CLASSES, parentContacts: [contact, resolution] }).filter((item) => item.status === 'open'), []);
  const form = read('src/components/teacher/ParentContactCenter.jsx');
  const save = region(form, 'const save = async (event) => {', '\n  };', 'the record form\'s save');
  assert.match(save, /try \{ await onRecordContact\(payload\);[^\n]*\} catch \(reason\) \{ setError\(reason\.message\); return; \}/, 'only after the contact was recorded');
  assert.match(save, /sourceAction\?\.completesContactId && String\(sourceAction\.studentId\) === studentId && !completedFor\.current\.has\(sourceAction\.completesContactId\)/, 'for that student, once per hand-off');
  assert.match(save, /contacts\.find\(\(entry\) => entry\.id === sourceAction\.completesContactId && !entry\.followUpCompleted\)/);
  assert.match(save, /await onCompleteFollowUp\(earlier\);/);
  assert.match(save, /The contact was recorded\. The earlier follow-up could not be marked complete/, 'a failure of the second write is said');
  // And the row itself offers Mark complete, for a contact already made.
  const todo = read('src/components/teacher/next/FamiliesContact.jsx');
  assert.match(todo, /\{row\.contactId && onCompleteFollowUp && \(\s*<button[^>]*onClick=\{\(\) => markComplete\(row\)\}>/);
  assert.match(todo, /const contact = parentContacts\.find\(\(entry\) => entry\.id === row\.contactId\);[\s\S]{0,200}?await onCompleteFollowUp\(contact\);/);
  assert.match(read('src/app/teacher/newViewScreens.jsx'), /<FamiliesContact\b[\s\S]{0,500}?onCompleteFollowUp=\{w\.completeParentFollowUp\}/);
  assert.match(workspace, /const completeParentFollowUp = \(contact\) => parentContactStore\(\)\.then\(\(store\) => store\.recordParentContactResolution\(\{ db, teacherEmail: user\.email, contact \}\)\);/);
  assert.match(workspace, /onCompleteFollowUp=\{completeParentFollowUp\}/, 'the classic screen\'s own Mark complete is the same function');
});

// 21. A "Parent follow-up" row opened Parent Contact's tab on whichever view was last open there.
test('finding 21: an Action Center row opens its tab on the tab\'s own first screen, where its form is', () => {
  const open = region(workspace, 'const openActionWorkflow = (item) => {', '\n  };', 'openActionWorkflow');
  assert.match(open, /const tab = item\.sourceType === 'returnCheckIn' \? 'attendanceHistory' : item\.sourceType === 'testCycle' \? 'exams' : 'parentContacts';[\s\S]{0,400}?newView\.setView\(tab, null\);\s*setTeacherTab\(tab\);/);
  assert.match(open, /handOff\.openGradeExport\(/, 'a grade-export row goes through the hand-off that names its view');
});

// 22. "Record contact" with Parent Contact's own "Failure notices" showing led to no form.
test('finding 22: a hand-off to Parent Contact shows the record form, whichever of its views was showing', () => {
  const form = read('src/components/teacher/ParentContactCenter.jsx');
  const effect = region(form, 'if (!sourceAction?.studentId) return;', '}, [sourceAction]);', 'the hand-off effect');
  assert.match(effect, /setView\('contacts'\);/);
  assert.ok(effect.indexOf("setView('contacts')") < effect.indexOf('setStudentId('), 'before the student is chosen');
});

// 23. "Send failure notices for this class" opened on the top bar's class, not the TEAMS screen's.
test('finding 23: "Send failure notices for this class" opens on the class the TEAMS screen shows', () => {
  const center = read('src/components/teacher/GradeTransferCenter.jsx');
  assert.match(center, /onClick=\{\(\) => onOpenFailureNotices\(syncClasses\.length === 1 \? syncClasses\[0\]\.classId : null\)\}>Send failure notices for this class<\/button>/);
  assert.match(workspace, /onOpenFailureNotices=\{\(classId\) => \{ if \(classesById\[classId\]\) setActiveClass\(\{ classId, classPeriod: classesById\[classId\]\.period \|\| null \}\); selectTeacherTab\('parentContacts', 'failureNotices'\); \}\}/);
  // Failure notices opens on the workspace's class (noticeClasses), which is now that class.
  assert.equal(noticeClasses({ classes: CLASSES, teacherEmail: TEACHER, activeClassId: 'c5' }).opensOn.classId, 'c5');
});
