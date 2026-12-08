// THE NEW TEACHER VIEW, PHASE 5: THE STUDENT PAGE
// (docs/plans/2026-12-07-teacher-view-redesign.md, section 3.6; audit finding 6).
//
// In the new view every student name opens one page: today's student profile
// drawn wide, with what it lacked: what is open about the student, their
// gradebook average, their family contacts and conduct records, and two
// buttons (Contact family, + Points). The classic view's drawer is unchanged.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { mergeStudentEvents } from '../../src/platform/teacher/nextView/studentPageReads.js';
import { contactToDo } from '../../src/platform/teacher/nextView/familiesModel.js';
import { seesTeamsGrades } from '../../src/platform/teacher/nextView/studentPageModel.js';
import { conductWindow, gradebookLine, studentFlags } from '../../src/platform/teacher/nextView/studentPageModel.js';
import { SUPPORT_EVENT_KIND, SUPPORT_EVENT_STAGE } from '../../src/platform/teacher/supportEventKinds.js';

const read = (file) => executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
const workspace = read('src/app/teacher/TeacherWorkspace.jsx');
// The new view's screens, and what each is given: fetched with the switch (finding C).
const screens = read('src/app/teacher/newViewScreens.jsx');
const drawer = read('src/components/teacher/StudentProfileDrawer.jsx');
const parts = read('src/components/teacher/next/StudentPageParts.jsx');

const event = (id, kind, extra = {}) => ({ id, kind, stage: SUPPORT_EVENT_STAGE.TEACHER_CONFIRMED, studentId: 's1', createdAt: '2026-12-01T15:00:00.000Z', ...extra });

test('the flags say what is open about this student, and only this student', () => {
  const events = [
    event('i1', SUPPORT_EVENT_KIND.INTEGRITY_REVIEW, { stage: SUPPORT_EVENT_STAGE.OBSERVED || 'observed', assignmentId: 'a1' }),
    event('f1', SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP),
    event('f2', SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP),
    event('r2', SUPPORT_EVENT_KIND.RESOLVED, { stage: SUPPORT_EVENT_STAGE.RESOLVED, resolvesEventId: 'f2' }),
    event('other', SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP, { studentId: 's2' }),
  ];
  const flags = studentFlags({ studentId: 's1', supportEvents: events });
  assert.deepEqual(flags.map((flag) => flag.id), ['integrity', 'family']);
  assert.equal(flags[0].label, '1 integrity review open');
  assert.equal(flags[1].label, '1 family follow-up owed', 'a resolved follow-up is not owed; another student\'s is not this student\'s');
  assert.deepEqual(studentFlags({ studentId: 's3', supportEvents: events }), []);
  assert.deepEqual(studentFlags(), []);
});

test('the gradebook line never shows an average it does not have', () => {
  assert.deepEqual(gradebookLine({ status: 'loading' }), { text: 'Checking TEAMS…', tone: 'neutral' });
  assert.equal(gradebookLine({ status: 'failed' }).text, 'TEAMS average could not be read');
  assert.equal(gradebookLine({ status: 'none' }).text, 'No TEAMS average yet');
  assert.equal(gradebookLine({ status: 'ready', grades: { average: null } }).text, 'No TEAMS average yet', 'ready with no number is not a zero');
  const passing = gradebookLine({ status: 'ready', nowValue: new Date('2026-12-08T18:00:00.000Z'), grades: { average: 77.6, markingPeriod: 'MP3', asOf: '2026-12-08T15:00:00.000Z' } });
  assert.deepEqual([passing.text, passing.tone, passing.average], ['TEAMS 77.6 · MP3', 'success', 77.6]);
  assert.equal(gradebookLine({ status: 'ready', grades: { average: 69.4 } }).tone, 'danger', 'below the pass mark');
  // The district's words, from the one place.
  const other = gradebookLine({ status: 'ready', grades: { average: 61 }, words: { gradebookName: 'Skyward', passingGrade: 60 } });
  assert.deepEqual([other.text, other.tone], ['Skyward 61', 'success']);
  assert.deepEqual(conductWindow(new Date(2026, 11, 8, 10).getTime(), 120), { fromDateKey: '2026-08-10', toDateKey: '2026-12-08' });
});

test('the classic drawer is the default: `page` is null unless the new view gives it, and adds two slots and a width', () => {
  assert.match(drawer, /onOpenGradebook = null,\s*page = null,/);
  assert.match(drawer, /style=\{page \? PAGE_OVERLAY : OVERLAY\}/);
  assert.match(drawer, /style=\{page \? PAGE_PANEL : PANEL\}/);
  assert.match(drawer, /aria-label=\{page \? `Student page for \$\{studentName\}` : `Learning profile for \$\{studentName\}`\}/);
  assert.match(drawer, /\{page\?\.actions\}/);
  assert.match(drawer, /\{page\?\.sections\}/);
  assert.equal(drawer.split(/\bpage\b/).length - 1, 9, 'the prop, three styles or labels, the page marker, two slots, two constants\' comment-free uses: nothing else in the drawer depends on it');
  assert.match(region(workspace, '<StudentProfileDrawer', '/>', 'the drawer in the workspace'), /page=\{studentPage\}/);
  assert.match(workspace, /const studentPage = nv && profileDrawerStudent \? \{ actions: <NewViewScreens w=\{nv\} part="studentActions" \/>, sections: <NewViewScreens w=\{nv\} part="studentSections" \/> \} : null;/);
  assert.match(workspace, /const nv = newView\.on \? \{/, 'null with the switch off: the classic drawer');
});

test('every read on the page is made when asked for, a failed read says so, and nothing is written', () => {
  // The gradebook average: the read the class Outlook makes for a student's card.
  assert.match(parts, /getStudentTeamsGrades\(\{ classId: student\.classId, studentId: student\.id \}\)/);
  assert.match(parts, /\.catch\(\(error\) => \{ if \(live\) setRead\(\{ status: \/permission-denied\/\.test\(String\(error\?\.code \|\| ''\)\) \? 'notYours' : 'failed', grades: null \}\); \}\)/);
  // Family contacts and conduct: only once the section is opened.
  const section = region(parts, 'function FamilyAndConduct', 'export function StudentPageSections', 'the family and conduct section');
  assert.match(section, /if \(!open\) return undefined;[\s\S]*loadConductEvidence\(\{ functions, studentId: student\.id, \.\.\.window \}\)/);
  assert.match(section, /<details className="tn-fold" onToggle=\{\(event\) => setOpen\(event\.currentTarget\.open\)\}>/);
  assert.match(section, /read\.status === 'failed' && \(\s*<div role="alert"[\s\S]{0,300}?Try again<\/button>/);
  assert.match(section, /buildConductRecords\(\{ conductEvidence, \.\.\.window \}\)/, 'the Case Review\'s own reading of the records');
  assert.doesNotMatch(parts, /setDoc|updateDoc|addDoc|deleteDoc|recordParentContact|recordStudentSupportEvent/);
});

test('"Contact family" hands Parent Contact the student; the family message creator waits behind its flag', () => {
  assert.match(parts, /FAMILY_MESSAGE_CREATOR_READY \? messageFamilyAction\(\{ studentId: student\.id, classId: student\.classId \|\| null \}\) : \{ studentId: student\.id \}/);
  assert.match(screens, /onContactFamily=\{\(action\) => \{ w\.setProfileDrawerStudentId\(null\); w\.setParentContactSourceAction\(action\); selectTeacherTab\('parentContacts'\); \}\}/);
  assert.doesNotMatch(parts, /FamilyMessageCreator|familyOutreach/, 'the creator\'s files are not imported');
  // + Points is the class's own award dialog, for a student who has a class.
  assert.match(parts, /\{student\.classId && <button[^>]*onClick=\{\(\) => setAwarding\(true\)\}>\+ Points<\/button>\}/);
  assert.match(parts, /<ClassPointsAwardDialog student=\{student\} classId=\{student\.classId\}/);
});

// ---------------------------------------------------------------- the review of the whole stack (2026-12-08)
// 24. A 69.5 read as a green "TEAMS 70".
test('finding 24: the gradebook line shows the server\'s number, colours it from that number, and says when a copy is not today\'s', () => {
  const now = new Date(2026, 11, 8, 13, 0);
  const sameDay = new Date(2026, 11, 8, 7, 30).toISOString();
  const failing = gradebookLine({ status: 'ready', nowValue: now, grades: { average: 69.5, markingPeriod: 'MP3', asOf: sameDay } });
  assert.deepEqual([failing.text, failing.tone, failing.average, failing.stale], ['TEAMS 69.5 · MP3', 'danger', 69.5, false], 'below passing, as the Outlook, the notices and the student\'s card read it');
  assert.equal(gradebookLine({ status: 'ready', nowValue: now, grades: { average: 69.96 } }).tone, 'danger', 'no rounding up over the pass mark');
  assert.equal(gradebookLine({ status: 'ready', nowValue: now, grades: { average: 70 } }).text, 'TEAMS 70');
  assert.equal(gradebookLine({ status: 'ready', nowValue: now, grades: { average: 70 } }).tone, 'success');
  assert.equal(gradebookLine({ status: 'ready', nowValue: now, grades: { average: '84.333333' } }).text, 'TEAMS 84.33');
  // A copy read on another day says so.
  const old = gradebookLine({ status: 'ready', nowValue: now, grades: { average: 81, markingPeriod: 'MP3', asOf: new Date(2026, 11, 4, 15, 0).toISOString() } });
  assert.equal(old.stale, true);
  assert.match(old.text, /^TEAMS 81 · MP3 · as of .*\b4\b/);
  assert.equal(gradebookLine({ status: 'ready', nowValue: now, grades: { average: 81 } }).stale, false, 'no time on the copy: nothing is claimed about its age');
  assert.doesNotMatch(read('src/platform/teacher/nextView/studentPageModel.js'), /Math\.round\(average\)/);
  assert.match(parts, /const line = gradebookLine\(\{ \.\.\.read, nowValue \}\);/);
});

// 25. The flags counted one kind of follow-up, closed one way, and a failed read showed no flag.
const CLASSES_25 = [{ classId: 'c3', name: 'Algebra II', period: 'Period 3', teacherOfRecord: 'teacher@example.test' }];
const STUDENT_25 = { id: 's1', classId: 'c3' };
const owed = (id, extra = {}) => ({ id, studentId: 's1', classId: 'c3', authorizedTeacherEmails: ['teacher@example.test'], createdAt: '2026-12-01T15:00:00.000Z', ...extra });
test('finding 25: the page counts family follow-ups by Families\' own rule, and a read that failed is said', () => {
  const supportEvents = [
    owed('f1', { kind: SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP }),
    // Closed by a link the page did not accept before (the Action Center's evidence.parentFollowUpId).
    owed('f2', { kind: SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP }),
    owed('r2', { kind: SUPPORT_EVENT_KIND.RESOLVED, stage: SUPPORT_EVENT_STAGE.RESOLVED, evidence: { parentFollowUpId: 'f2' } }),
    // A confirmed integrity incident needs a follow-up of its own.
    owed('inc1', { kind: SUPPORT_EVENT_KIND.ACADEMIC_INTEGRITY_INCIDENT, stage: SUPPORT_EVENT_STAGE.TEACHER_CONFIRMED, assignmentId: 'a1' }),
  ];
  const parentContacts = [
    owed('pc1', { followUpDate: '2026-12-09', occurredAt: '2026-12-01T15:00:00.000Z' }),
    owed('pc2', { followUpDate: '2026-12-05', followUpCompleted: true, occurredAt: '2026-11-30T15:00:00.000Z' }),
    owed('other', { studentId: 's2', followUpDate: '2026-12-09' }),
  ];
  const input = { student: STUDENT_25, supportEvents, parentContacts, classes: CLASSES_25 };
  const flags = studentFlags(input);
  const family = flags.find((flag) => flag.id === 'family');
  // The same items the Families to-do lists for this student: one rule.
  const toDo = contactToDo({ supportEvents, parentContacts, students: [STUDENT_25], classes: CLASSES_25 }).filter((row) => row.studentId === 's1');
  assert.equal(toDo.length, 3, 'the support-event follow-up still open, the incident\'s, and the dated contact\'s');
  assert.equal(family.label, '3 family follow-ups owed');
  assert.match(read('src/platform/teacher/nextView/studentPageModel.js'), /const followUps = contactToDo\(\{/);
  // Not read yet, and unreadable, are said: never an empty row of flags.
  assert.deepEqual(studentFlags({ ...input, status: 'loading' }).map((flag) => flag.id), ['checking']);
  const failed = studentFlags({ ...input, status: 'failed', hasSupportPlan: true });
  assert.deepEqual(failed.map((flag) => [flag.id, flag.tone]), [['unread', 'warning'], ['plan', 'primary']]);
  assert.equal(failed[0].failed, true);
  // The page reads both lists itself, for this student, and holds the answer as loading, ready or failed.
  assert.match(parts, /loadStudentFollowUpSources\(\{ db, teacherEmail, studentId: student\.id \}\)\s*\.then\(\(answer\) => \{ if \(live\) setRead\(\{ status: 'ready', \.\.\.answer \}\); \}\)\s*\.catch\(\(\) => \{ if \(live\) setRead\(\{ status: 'failed', events: \[\], contacts: \[\] \}\); \}\)/);
  assert.match(parts, /\{read\.status === 'failed' && <button[^>]*onClick=\{\(\) => setAttempt\(\(value\) => value \+ 1\)\}>Try again<\/button>\}/);
  assert.deepEqual(mergeStudentEvents([{ id: 'a' }, { id: 'b' }], [{ id: 'b', studentId: 's1' }, { id: 'c', studentId: 's1' }, { id: 'z', studentId: 's2' }], 's1').map((event) => event.id), ['a', 'b', 'c'], 'the page\'s read and the live list, each event once, this student only');
  const reads = read('src/platform/teacher/nextView/studentPageReads.js');
  assert.doesNotMatch(reads, /setDoc|addDoc|updateDoc|deleteDoc/, 'read-only');
  assert.match(reads, /return \{ events: rows\(events\), contacts: resolveContactEvents\(rows\(contacts\)\) \};/);
});

// 26. A co-teacher or an administrator saw a lasting red "could not be read".
test('finding 26: someone who is not the class\'s teacher of record is told why there is no TEAMS average, and nothing is asked', () => {
  assert.equal(seesTeamsGrades({ classes: CLASSES_25, classId: 'c3', teacherEmail: 'teacher@example.test' }), true);
  assert.equal(seesTeamsGrades({ classes: CLASSES_25, classId: 'c3', teacherEmail: 'co.teacher@example.test' }), false);
  assert.equal(seesTeamsGrades({ classes: CLASSES_25, classId: null, teacherEmail: 'teacher@example.test' }), false);
  const line = gradebookLine({ status: 'notYours' });
  assert.deepEqual([line.text, line.tone], ['TEAMS average: shown to the class\'s teacher of record only', 'neutral']);
  assert.doesNotMatch(line.text, /could not be read/);
  assert.match(parts, /if \(!teacherOfRecord\) \{ setRead\(\{ status: 'notYours', grades: null \}\); return undefined; \}/);
  assert.ok(parts.indexOf("status: 'notYours', grades: null }); return undefined;") < parts.indexOf('getStudentTeamsGrades({ classId: student.classId'), 'before the callable');
  assert.match(parts, /role=\{read\.status === 'failed' \? 'alert' : 'status'\}/, 'an alert only for a real failure');
  assert.match(parts, /\{read\.status === 'failed' && <button[\s\S]{0,120}?>Try again<\/button>\}/);
});

// 27. "Outlook for this class" set the tab bare.
test('finding 27: the student page\'s Outlook link goes through the navigation\'s own way in, then scopes TEAMS to the student\'s class', () => {
  const outlook = region(screens, 'onOpenOutlook={() => {', '}}', 'the Outlook hand-off');
  assert.match(outlook, /selectTeacherTab\('gradeTransfer', 'outlook'\);/);
  assert.doesNotMatch(outlook, /setTeacherTab\(/, 'not the bare tab setter');
  assert.ok(outlook.indexOf('setActiveClass(') < outlook.indexOf('selectTeacherTab('), 'the class first');
  assert.ok(outlook.indexOf('selectTeacherTab(') < outlook.indexOf('w.setGradeExportScope({ classIds: [student.classId]'), 'then the screen\'s own scope, after the reset');
  // selectTeacherTab is what resets the gradebook's filter and the live focus.
  const select = region(workspace, 'const selectTeacherTab = (tab', '\n  };', 'selectTeacherTab');
  assert.match(select, /setGradebookFilter\(/);
  assert.match(select, /setLiveFocus\(null\);/);
  assert.doesNotMatch(workspace, /newView\.setView\('gradeTransfer', 'outlook'\)/);
});
