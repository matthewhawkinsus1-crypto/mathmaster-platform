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
import { queryFirestore } from './helpers/queryFirestore.mjs';
import { RERENDERING_SHIM, findElement } from './helpers/rerenderingComponent.mjs';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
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
  // The Failure notices view opens Failure notices and any other opens Contact. (That the district
  // must have failure notices for it: newTeacherViewDistrict.test.mjs.)
  assert.match(screens, /if \(teacherTab === 'parentContacts'\) return view === 'failureNotices'[^?;\n]* \? 'failureNotices' : 'contact';/);
  assert.match(screens, /\{screen === 'contact' && \(\s*<FamiliesContact\b/);
  assert.ok(workspace.indexOf('<NewViewScreens') < workspace.indexOf('<ParentContactCenter'), 'the to-do stands above Parent Contact');
  assert.match(workspace, /\{teacherTab === 'parentContacts' && !familiesNotices && \(\s*<ParentContactCenter\b/, 'today\'s screen, whichever view is on');
  const todo = region(screens, '<FamiliesContact', '/>', 'the to-do');
  assert.match(todo, /onContact=\{w\.setParentContactSourceAction\}/, 'the hand-off the classic Action Center uses');
  assert.match(workspace, /const nv = newView\.on \? \{[^}]*\bsetParentContactSourceAction\b/);
  // Outlook → Failure notices, and back.
  assert.match(workspace, /onOpenFailureNotices=\{\(classId\) => \{[^\n]*selectTeacherTab\('parentContacts', 'failureNotices'\); \}\}/);
  assert.match(read('src/components/teacher/GradeTransferCenter.jsx'), /\{view === 'outlook' && onOpenFailureNotices && <button[\s\S]{0,200}?>Send failure notices for this class<\/button>\}/);
  assert.match(read('src/components/teacher/next/FamiliesFailureNotices.jsx'), /onClick=\{\(\) => onOpenTab\('gradeTransfer', 'outlook', outlookClass\(offered\)\)\}/);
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
// 19 (and re-review 7 and 9). "No family follow-up is owed" was said from the support history alone, then
// from the newest 750 support events: an older follow-up was missing, and the to-do could disagree with
// the student page. The to-do now reads every follow-up with its own queries, answered by the server.
test('finding 19 and re-review 7: the to-do reads every follow-up owed by its own query, old ones too, and says "none owed" only from a whole answer', async () => {
  const { readWaiting } = await import('../../src/platform/teacher/nextView/waitingReads.js');
  const { openFollowUps, waitingSources } = await import('../../src/platform/teacher/nextView/waitingModel.js');
  const mine = (row) => ({ authorizedTeacherEmails: [TEACHER], ...row });
  const data = {
    studentSupportEvents: [
      mine(followUp('old', 's1', 'c3', '2026-10-01T00:00:00.000Z', { createdAt: '2026-09-28T15:00:00.000Z' })),
      ...Array.from({ length: 800 }, (_, index) => mine({ id: `att-${index}`, kind: 'liveAttendance', studentId: 's1', classId: 'c3', createdAt: `2026-12-07T10:00:${String(index % 60).padStart(2, '0')}.000Z` })),
    ],
    parentContactLogs: [mine({ id: 'pc1', recordType: 'contact', studentId: 's2', classId: 'c5', followUpDate: '2026-12-09', occurredAt: '2026-12-01T15:00:00.000Z' })],
  };
  // The workspace's live list: the newest 750 of every kind. The September follow-up is not in it.
  const live = [...data.studentSupportEvents].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 750);
  assert.deepEqual(contactToDo({ supportEvents: live, parentContacts: [], students: STUDENTS, classes: CLASSES }), [], 'from the live list, nothing is owed');
  const answer = await readWaiting({ db: {}, teacherEmail: TEACHER, fs: queryFirestore(data) });
  const waiting = waitingSources({ read: { status: 'ready', ...answer }, liveEvents: live, liveContacts: [] });
  const rows = contactToDo({ supportEvents: waiting.events, parentContacts: waiting.contacts, students: STUDENTS, classes: CLASSES, todayKey: '2026-12-08' });
  assert.deepEqual(rows.map((row) => [row.studentId, row.due, row.overdue]), [['s1', '2026-10-01', true], ['s2', '2026-12-09', false]]);
  // One rule, three screens: the to-do's rows are openFollowUps', which Home's card and the student page count.
  assert.deepEqual(rows.map((row) => row.id).sort(), openFollowUps({ events: waiting.events, contacts: waiting.contacts, students: STUDENTS, classes: CLASSES }).map((item) => item.id).sort());
  // The student page asks for one student by its own query; the to-do, given the same records, says the same.
  const forS1 = contactToDo({ supportEvents: waiting.events.filter((event) => event.studentId === 's1'), parentContacts: [], students: STUDENTS, classes: CLASSES }).length;
  assert.equal(forS1, rows.filter((row) => row.studentId === 's1').length);
  // "None owed" needs the server's answer, whole.
  assert.equal(waiting.complete, true);
  assert.equal(waitingSources({ read: { status: 'ready', ...answer, contactsComplete: false } }).complete, false);
  assert.equal(waitingSources({ read: { status: 'loading' }, liveEvents: live }).status, 'loading', 're-review 9: the live list (it may be the cache\'s) is not an answer');
  const todo = read('src/components/teacher/next/FamiliesContact.jsx');
  assert.match(todo, /\{status === 'ready' && read\.complete && rows\.length === 0 && <p className="tn-empty">No family follow-up is owed/);
  assert.equal(todo.split('No family follow-up is owed{').length, 2, 'said in one place, under that condition');
  assert.doesNotMatch(todo, /could not be read\. Reload/, 're-review 11: a failure offers Try again; a slow read says "Still loading…"');
});

// 20 (and re-review 6). Recording a contact did not close a follow-up that is a date on an earlier contact;
// then it closed it without a word, and the hand-off outlived the save.
test('finding 20 and re-review 6: a contact recorded from a dated follow-up asks before completing it, and the hand-off ends after one save, on "Not for this follow-up", and when the to-do is left', async (t) => {
  const { clearDatedHandOff, withHandOffEnd } = await import('../../src/platform/teacher/nextView/familiesModel.js');
  const contact = { id: 'pc1', studentId: 's2', classId: 'c5', followUpDate: '2026-12-09', authorizedTeacherEmails: [TEACHER], occurredAt: '2026-12-01T15:00:00.000Z', recordType: 'contact', method: 'phone', category: 'academics', outcome: 'Left a message.' };
  const [row] = contactToDo({ parentContacts: [contact], students: STUDENTS, classes: CLASSES });
  assert.equal(row.recordAction.completesContactId, 'pc1');
  assert.equal(row.recordAction.sourceId, undefined, 'not a support event: the workspace appends no support resolution for it');
  // The resolution Parent Contact appends is what the classic rule reads as done: the row leaves the list.
  const resolution = { id: 'pr1', recordType: 'followUpResolution', parentContactId: 'pc1', studentId: 's2', classId: 'c5', authorizedTeacherEmails: [TEACHER] };
  assert.deepEqual(contactToDo({ parentContacts: resolveContactEvents([contact, resolution]), students: STUDENTS, classes: CLASSES }), []);
  assert.deepEqual(buildTeacherActionItems({ students: STUDENTS, classes: CLASSES, parentContacts: [contact, resolution] }).filter((item) => item.status === 'open'), []);

  // THE SCREEN ITSELF, DRAWN: Parent Contact with the hand-off the to-do makes.
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const ParentContactCenter = (await loader.ssrLoadModule('/src/components/teacher/ParentContactCenter.jsx')).default;
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  // The workspace's hand-off, as App holds it (a state setter that takes a value or an update).
  const held = { action: null };
  const setSourceAction = (next) => { held.action = typeof next === 'function' ? next(held.action) : next; };
  const drawn = (sourceAction) => {
    const calls = { recorded: [], completed: [] };
    const view = mount(ParentContactCenter, {
      students: STUDENTS, classes: CLASSES, contacts: resolveContactEvents([contact]), sourceAction,
      onRecordContact: async (payload) => { calls.recorded.push(payload); return { id: 'new' }; },
      onCompleteFollowUp: async (earlier) => { calls.completed.push(earlier.id); },
      onExportContacts: async () => [],
    });
    const button = (text) => findElement(view.output, (node) => node.type === 'button' && [].concat(node.props.children).join('') === text);
    const field = (label) => findElement(view.output, (node) => node.type === 'label' && [].concat(node.props.children)[0] === label);
    const fill = () => findElement(field('Outcome'), (node) => node.type === 'textarea').props.onChange({ target: { value: 'Spoke with a parent.' } });
    const submit = () => findElement(view.output, (node) => node.type === 'form').props.onSubmit({ preventDefault() {} });
    const question = () => findElement(view.output, (node) => node.props?.['data-contact-completes'] !== undefined);
    return { view, calls, button, fill, submit, question };
  };

  // Yes: the contact is saved, the earlier follow-up is marked complete, and the hand-off is over.
  setSourceAction(withHandOffEnd(row.recordAction, setSourceAction));
  let screen = drawn(held.action);
  screen.fill();
  await screen.submit();
  assert.deepEqual([screen.calls.recorded.length, screen.calls.completed.length], [0, 0], 'nothing is written before the teacher answers');
  assert.match(JSON.stringify(screen.question()), /Does this contact complete the follow-up due /);
  assert.match(JSON.stringify(screen.question()), /2026-12-09/);
  await screen.button('Yes, it is complete').props.onClick();
  assert.deepEqual([screen.calls.recorded.length, screen.calls.completed], [1, ['pc1']]);
  assert.equal(held.action, null, 'cleared after one save');

  // No: the contact is saved, the follow-up stays owed, and the hand-off is over all the same.
  setSourceAction(withHandOffEnd(row.recordAction, setSourceAction));
  screen = drawn(held.action);
  screen.fill();
  await screen.submit();
  await screen.button('No, it is still owed').props.onClick();
  assert.deepEqual([screen.calls.recorded.length, screen.calls.completed], [1, []]);
  assert.equal(held.action, null);

  // "Not for this follow-up": the hand-off ends, and the next save asks nothing and completes nothing.
  setSourceAction(withHandOffEnd(row.recordAction, setSourceAction));
  screen = drawn(held.action);
  screen.button('Not for this follow-up').props.onClick();
  assert.equal(held.action, null);
  // Leaving the to-do (another tab, the classic view) ends a dated hand-off too; any other hand-off is left alone.
  held.action = { studentId: 's2', completesContactId: 'pc1' };
  setSourceAction(clearDatedHandOff());
  assert.equal(held.action, null);
  const fromSupportEvent = { sourceType: 'studentSupportEvent', sourceId: 'e1', studentId: 's1' };
  held.action = fromSupportEvent;
  setSourceAction(clearDatedHandOff());
  assert.equal(held.action, fromSupportEvent);
  const todo = read('src/components/teacher/next/FamiliesContact.jsx');
  assert.match(todo, /useEffect\(\(\) => \(\) => onContact\(clearDatedHandOff\(\)\), \[onContact\]\);/, 'the to-do clears it when it is left');
  assert.match(todo, /onContact\(withHandOffEnd\(action, onContact, read\.reload\)\);/);

  // THE CLASSIC VIEW (no dated hand-off exists there): saving is one write and no question, as on main,
  // with no hand-off and with the classic Action Center's own (a support-event follow-up).
  for (const classicAction of [null, { ...fromSupportEvent, studentId: 's2' }]) {
    screen = drawn(classicAction);
    if (!classicAction) findElement(screen.view.output, (node) => node.type === 'select' && node.props.required).props.onChange({ target: { value: 's2' } });
    screen.fill();
    await screen.submit();
    assert.equal(screen.question(), null);
    assert.equal(screen.button('Not for this follow-up'), null);
    assert.deepEqual([screen.calls.recorded.length, screen.calls.completed], [1, []]);
    assert.equal(screen.calls.recorded[0].sourceEventId, classicAction?.sourceId || null, 'the classic resolution of a support-event follow-up is the workspace\'s, unchanged');
  }

  // And the row itself offers Mark complete, for a contact already made.
  assert.match(todo, /\{row\.contactId && onCompleteFollowUp && \(\s*<button[^>]*onClick=\{\(\) => markComplete\(row\)\}>/);
  assert.match(read('src/app/teacher/newViewScreens.jsx'), /<FamiliesContact\b[\s\S]{0,700}?onCompleteFollowUp=\{w\.completeParentFollowUp\}/);
  assert.match(workspace, /const completeParentFollowUp = \(contact\) => parentContactStore\(\)\.then\(\(store\) => store\.recordParentContactResolution\(\{ db, teacherEmail: user\.email, contact \}\)\);/);
  assert.match(workspace, /onCompleteFollowUp=\{completeParentFollowUp\}/, 'the classic screen\'s own Mark complete is the same function');
});

// Re-review 14: the Outlook link on Failure notices opened on the top bar's class.
test('re-review 14: the Outlook link on Failure notices opens the Outlook of the class the notices are on', async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  const { outlookClass } = await loader.ssrLoadModule('/src/components/teacher/next/FamiliesFailureNotices.jsx');
  // The top bar holds a class that is not this teacher's: the notices open on one that is, and so does the link.
  const offered = noticeClasses({ classes: CLASSES, teacherEmail: TEACHER, activeClassId: 'other' });
  assert.equal(offered.notYours, true);
  assert.deepEqual(outlookClass(offered), { classId: offered.opensOn.classId, classPeriod: offered.opensOn.period });
  assert.notEqual(outlookClass(offered).classId, 'other');
  assert.deepEqual(outlookClass(noticeClasses({ classes: CLASSES, teacherEmail: TEACHER, activeClassId: 'c5' })), { classId: 'c5', classPeriod: 'Period 5' });
  assert.equal(outlookClass(noticeClasses({ classes: [], teacherEmail: TEACHER })), null);
  const FamiliesFailureNotices = (await loader.ssrLoadModule('/src/components/teacher/next/FamiliesFailureNotices.jsx')).default;
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const opened = [];
  const view = mount(FamiliesFailureNotices, { classes: CLASSES, activeClassId: 'other', teacherEmail: TEACHER, onOpenTab: (...args) => opened.push(args) });
  findElement(view.output, (node) => node.type === 'button' && [].concat(node.props.children).join('') === 'Outlook: who can still pass').props.onClick();
  assert.deepEqual(opened, [['gradeTransfer', 'outlook', { classId: offered.opensOn.classId, classPeriod: offered.opensOn.period }]]);
  // The screens hand the class on to the workspace, which opens the tab on it.
  assert.match(screens, /onOpenTab=\{\(tab, tabView = null, classContext = null\) => \{ if \(classContext\) setActiveClass\(classContext\); selectTeacherTab\(tab, tabView, classContext \|\| undefined\); \}\}/);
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
