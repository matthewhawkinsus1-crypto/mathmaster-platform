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
import { conductWindow, gradebookLine, studentFlags } from '../../src/platform/teacher/nextView/studentPageModel.js';
import { SUPPORT_EVENT_KIND, SUPPORT_EVENT_STAGE } from '../../src/platform/teacher/supportEventKinds.js';

const read = (file) => executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
const workspace = read('src/app/teacher/TeacherWorkspace.jsx');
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
  const passing = gradebookLine({ status: 'ready', grades: { average: 77.6, markingPeriod: 'MP3', asOf: '2026-12-08T15:00:00.000Z' } });
  assert.deepEqual([passing.text, passing.tone, passing.average], ['TEAMS 78 · MP3', 'success', 78]);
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
  assert.match(workspace, /const studentPage = newView\.on && profileDrawerStudent \? \{[\s\S]*?\} : null;/);
});

test('every read on the page is made when asked for, a failed read says so, and nothing is written', () => {
  // The gradebook average: the read the class Outlook makes for a student's card.
  assert.match(parts, /getStudentTeamsGrades\(\{ classId: student\.classId, studentId: student\.id \}\)/);
  assert.match(parts, /\.catch\(\(\) => \{ if \(live\) setRead\(\{ status: 'failed', grades: null \}\); \}\)/);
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
  assert.match(workspace, /onContactFamily=\{\(action\) => \{ setProfileDrawerStudentId\(null\); setParentContactSourceAction\(action\); selectTeacherTab\('parentContacts'\); \}\}/);
  assert.doesNotMatch(parts, /FamilyMessageCreator|familyOutreach/, 'the creator\'s files are not imported');
  // + Points is the class's own award dialog, for a student who has a class.
  assert.match(parts, /\{student\.classId && <button[^>]*onClick=\{\(\) => setAwarding\(true\)\}>\+ Points<\/button>\}/);
  assert.match(parts, /<ClassPointsAwardDialog student=\{student\} classId=\{student\.classId\}/);
});
