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
import { FAMILY_MESSAGE_CREATOR_READY, contactToDo, messageFamilyAction, noticeClasses } from '../../src/platform/teacher/nextView/familiesModel.js';
import { TEACHER_ACTION_KIND, buildTeacherActionItems } from '../../src/platform/teacher/teacherActionCenter.js';
import { SUPPORT_EVENT_KIND, SUPPORT_EVENT_STAGE } from '../../src/platform/teacher/supportEventKinds.js';
import { TEACHER_PARENT_CONTACT_STREAM_TABS, TEACHER_SUPPORT_STREAM_TABS } from '../../src/app/screenScopes.js';
import { TEACHER_PLACES, findScreens } from '../../src/platform/teacher/nextView/teacherPlaces.js';

const read = (file) => executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
const workspace = read('src/app/teacher/TeacherWorkspace.jsx');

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

test('"Record contact" hands Parent Contact what the classic Action Center hands it; a dated follow-up on a contact hands only the student', () => {
  const [fromEvent] = contactToDo({ supportEvents: EVENTS, students: STUDENTS, classes: CLASSES });
  assert.equal(fromEvent.recordAction, fromEvent.item, 'the item itself: its sourceId is the event the recorded contact resolves');
  assert.equal(fromEvent.recordAction.sourceType, 'studentSupportEvent');
  const contacts = [{ id: 'pc1', studentId: 's2', classId: 'c5', followUpDate: '2026-12-09', authorizedTeacherEmails: [TEACHER], occurredAt: '2026-12-01T15:00:00.000Z' }];
  const fromContact = contactToDo({ parentContacts: contacts, students: STUDENTS, classes: CLASSES });
  assert.equal(fromContact.length, 1);
  assert.deepEqual(fromContact[0].recordAction, { studentId: 's2' }, 'no sourceId: a contact id must not be resolved as a support event');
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
  assert.match(workspace, /\{teacherTab === 'parentContacts' && newView\.on && !familiesNotices && \(\s*<FamiliesContact\b/);
  assert.match(workspace, /\{teacherTab === 'parentContacts' && !familiesNotices && \(\s*<ParentContactCenter\b/, 'today\'s screen, whichever view is on');
  const todo = region(workspace, '<FamiliesContact', '/>', 'the to-do');
  assert.match(todo, /onContact=\{setParentContactSourceAction\}/, 'the hand-off the classic Action Center uses');
  // Outlook → Failure notices, and back.
  assert.match(workspace, /onOpenFailureNotices=\{\(\) => selectTeacherTab\('parentContacts', 'failureNotices'\)\}/);
  assert.match(read('src/components/teacher/GradeTransferCenter.jsx'), /\{view === 'outlook' && onOpenFailureNotices && <button[^>]*onClick=\{onOpenFailureNotices\}>Send failure notices for this class<\/button>\}/);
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
