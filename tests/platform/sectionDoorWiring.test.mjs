/*
 * THE CLOSED SECTION'S TAB, WIRED TO ITS SECOND TRY — AND TO NOTHING ELSE.
 *
 * sectionRecoveryDoor.test.mjs pins what a door says. These bind the open
 * assignment's navigator (app/student/assignmentWorkspaceView.jsx) to it, and
 * render the note it draws (components/student/SectionDoorNote.js):
 *
 *   a door comes only from the list App built with the server's decision,
 *     for a student, and only while its section cannot be worked;
 *   Start and Continue go through openStudentRecovery, where the server
 *     decides again; a locked one opens nothing but its note;
 *   a locked SECTION still never opens: the tab changes to no question of it;
 *   the note says what unlocks the second try and its buttons lead to that
 *     practice, each a 44px target, in theme tokens only.
 *
 * The journeys drive it in the real App
 * (tests/browser/teacherWorkflow/sectionDoorJourneys.mjs).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { planSeatAdditions } from '../../functions/shared/questionGenerationIdentity.mjs';
import { buildStudentRecoveryDiscovery } from '../../src/platform/recovery/studentRecoveryDiscovery.js';
import SectionDoorNote from '../../src/components/student/SectionDoorNote.js';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { appFactorySeam, appFactorySource } from './helpers/appScreens.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const workspace = appFactorySource('createAssignmentWorkspaceView');
const code = executableSource(workspace);
const nav = region(workspace, '<nav ref={stickyHeightRef(ASSIGNMENT_NAV_HEIGHT_VAR)}', '</nav>', 'the navigator');
const css = read('src/App.css');

/* ---------------------------------------------------------------------------
 * Where a door comes from.
 * ------------------------------------------------------------------------- */

test('a door exists only for a Recovery App listed with the server\'s decision, for a student, while the section is closed', () => {
  for (const input of ['studentRecoveryByAssignment', 'openStudentRecovery']) {
    assert.ok(appFactorySeam('createAssignmentWorkspaceView').parameters.includes(input), `App hands ${input} to the workspace view`);
  }
  // The list is the one App builds with buildStudentRecoveryDiscovery; never a preview, never a teacher.
  assert.match(code, /const recoveryDoors = \(!preview && user\?\.role === 'student' && studentRecoveryByAssignment\[assignment\.id\]\) \|\| NO_SECTION_DOORS;/);
  const doorFor = region(code, 'const sectionDoorFor = (section) => {', '\n    };', 'sectionDoorFor');
  // An open Warm-Up or exit ticket is its own way in: no door while it can be worked.
  assert.match(doorFor, /if \(!recoveryDoors\.length \|\| !section\?\.entries\?\.length \|\| sectionAccessFor\(section\.entries\[0\]\)\.workable\) return null;/);
  assert.match(doorFor, /recoveryDoors\.find\(\(entry\) => entry\.section === section\.role && entry\.door\)/);
  assert.match(doorFor, /return \{ opportunity, door: opportunity\.door, question \};/);
});

test('nothing about a Recovery is decided in the workspace view', () => {
  // It reads the door it is handed. The states, the mastery gate and the
  // eligibility rules stay in the kit, which loads after Home.
  assert.doesNotMatch(code, /RECOVERY_STATE|canStart|canContinue|masteryPercent|masteryRequired|evaluateSectionRecoveryEligibility|buildStudentRecoverySummary/);
  for (const forbidden of ['sectionRecoveryService', 'sectionRecoveryEligibility', 'recoveryPolicy', 'studentRecoveryModel', 'studentRecoveryDiscovery', 'sectionRecoveryDoor']) {
    assert.doesNotMatch(code, new RegExp(`^import [^;]*${forbidden}[^;]*;$`, 'm'), `the workspace view imports ${forbidden}`);
  }
});

/* ---------------------------------------------------------------------------
 * What pressing one does.
 * ------------------------------------------------------------------------- */

test('Start and Continue ask the server through openStudentRecovery; a locked door opens only its note', () => {
  const open = region(code, 'const openSectionDoor = (found) => (', ');\n', 'openSectionDoor');
  assert.match(open, /found\.door\.direct\s*\? openStudentRecovery\(found\.opportunity\)\s*: setSectionLockNote\(\{ assignmentId: activeAssignmentId, role: found\.opportunity\.section, text: '' \}\)/);
  // The one door into a Recovery (studentNavigation.js): a start goes to the
  // server, which re-checks eligibility before anything is shown.
  const handler = region(appFactorySource('createStudentNavigation'), 'const openStudentRecovery = (opportunity) => {', '\n  };\n', 'openStudentRecovery');
  assert.match(handler, /if \(opportunity\.action === 'start'\) \{\s*startStudentRecovery\(assignmentId, section\);/);
});

test('the tab opens its second try at once only with nothing of the section to look over, and never a locked question', () => {
  const tab = region(nav, '<button\n                          type="button"\n                          className={`mathmaster-section-tab', '</button>', 'the section tab');
  assert.match(nav, /const found = sectionDoorFor\(section\);/);
  // Directly: a second try the server would open, and no landing question.
  assert.match(tab, /if \(found\?\.door\.direct && !targetEntry\) \{ openSectionDoor\(found\); return; \}/);
  // A closed section with work to look over still opens that work (RUN-8),
  // and its door's note comes with it.
  assert.match(tab, /if \(targetEntry\) changeQuestion\(targetEntry\.index\);\s*(\/\/[^\n]*\s*)*if \(found \|\| !targetEntry\) setSectionLockNote\(\{ assignmentId: activeAssignmentId, role: section\.role, text: access\.reason \}\);/);
  // The only question a tab ever opens is its landing question.
  assert.deepEqual([...tab.matchAll(/changeQuestion\(([^)]*)\)/g)].map((match) => match[1]), ['targetEntry.index']);
  // A tab with a door is a button like any other; one without stays aria-disabled while locked.
  assert.match(tab, /aria-disabled=\{sectionAvailable \|\| found \? undefined : 'true'\}/);
  assert.match(tab, /\$\{found \? ' has-door' : ''\}/);
  // What it will do is said to a screen reader with the reason.
  assert.match(nav, /<span id=\{reasonId\} style=\{SR_ONLY_STYLE\}>\{access\.reason\}\{found \? ` \$\{found\.door\.tabHint\}` : ''\}<\/span>/);
  // Its few words replace "Closed" on the tab, with the lock while it is locked.
  assert.match(tab, /\{found\s*\? `\$\{found\.door\.direct \? '' : '🔒 '\}\$\{found\.door\.short\}`/);
  assert.match(css, /\.mathmaster-section-tab\.has-door \{[^}]*cursor: pointer;[^}]*opacity: 1;[^}]*\}/);
});

test('the question list and the Overview lead to the same door', () => {
  // Both lists: the door after the questions, chosen through one handler.
  assert.equal([...nav.matchAll(/onChange=\{\(event\) => chooseNavigatorOption\(event\.target\.value\)\}/g)].length, 2);
  assert.equal([...nav.matchAll(/<option key=\{`door-\$\{found\.opportunity\.section\}`\} value=\{`door:\$\{found\.opportunity\.section\}`\} data-section-door=\{found\.door\.kind\}>\{found\.door\.optionLabel\}<\/option>/g)].length, 2);
  const choose = region(code, 'const chooseNavigatorOption = (value) => {', '\n    };', 'chooseNavigatorOption');
  assert.match(choose, /return door \? openSectionDoor\(door\) : changeQuestion\(Number\(value\)\);/);
  assert.match(choose, /String\(value\)\.startsWith\('door:'\) \? navigatorDoors\.find\(/);
  const overview = region(workspace, '{assignmentOverviewExpanded && (', '<QuestionAnnouncer', 'the Overview');
  assert.match(overview, /const overviewDoor = sectionDoorFor\(section\);/);
  assert.match(overview, /onClick=\{\(\) => \{ setAssignmentOverviewExpanded\(false\); openSectionDoor\(overviewDoor\); \}\}/);
});

test('on a phone the status chip speaks for the doors while the tabs are folded away', () => {
  const lines = region(workspace, 'const assignmentStatusLines = preview ? [] : [', '].filter(Boolean);', 'the status lines');
  const door = region(lines, '...(assignmentNavigationCollapsed ? navigatorDoors : NO_SECTION_DOORS).map((found) => ({', '})),', 'the door lines');
  assert.match(door, /key: `recovery-\$\{found\.opportunity\.section\}`/);
  assert.match(door, /chip: found\.door\.chip,/);
  assert.match(door, /text: found\.door\.summary,/);
  assert.match(door, /label: found\.door\.direct \? found\.door\.actionLabel : 'See how to unlock it'/);
  assert.match(door, /onClick: \(\) => \{ setAssignmentStatusOpenFor\(null\); openSectionDoor\(found\); \}/);
  // After the timed windows (open now, on a clock), before "late".
  assert.ok(lines.indexOf("key: 'warmup'") < lines.indexOf('navigatorDoors') && lines.indexOf('navigatorDoors') < lines.indexOf("key: 'late'"));
  assert.match(css, /\.mathmaster-assignment-status-chip\.is-recovery \{/);
});

/* ---------------------------------------------------------------------------
 * The note.
 * ------------------------------------------------------------------------- */

test('the note is the kit\'s, drawn under the tabs for the pressed section while it still has a door', () => {
  assert.match(code, /^import \{ loadedStudentRecoveryKit \} from '\.\/studentRecoveryKitLoader\.js';$/m);
  assert.match(code, /const sectionDoorNote = lockNoteSection \? sectionDoorFor\(lockNoteSection\) : null;/);
  assert.match(code, /const SectionDoorNote = sectionDoorNote \? loadedStudentRecoveryKit\(\)\?\.SectionDoorNote : null;/);
  // The plain reason is not shown as well.
  assert.match(code, /const visibleSectionLockNote = lockNoteSection && !sectionDoorNote && !sectionNavigationTarget\(lockNoteSection\) \? sectionLockNote\.text : '';/);
  const note = region(nav, '{SectionDoorNote && (', '\n            )}\n', 'the door note');
  assert.match(note, /door=\{sectionDoorNote\.door\}/);
  assert.match(note, /practiceQuestion=\{sectionDoorNote\.question\}/);
  assert.match(note, /onGoToPractice=\{\(\) => \{ setSectionLockNote\(null\); changeQuestion\(sectionDoorNote\.question\.storageIndex\); \}\}/);
  assert.match(note, /onOpenRecovery=\{\(\) => \{ setSectionLockNote\(null\); openStudentRecovery\(sectionDoorNote\.opportunity\); \}\}/);
  // Right under the tabs' row, before the question strip: the next stop after the tabs.
  assert.ok(nav.indexOf('{SectionDoorNote && (') < nav.indexOf('className="mathmaster-assignment-unified-bottom"'));
  // The Practice question it leads to is one the student can answer this minute.
  const doorFor = region(code, 'const sectionDoorFor = (section) => {', '\n    };', 'sectionDoorFor');
  assert.match(doorFor, /return entry && entryIsWorkableNow\(entry\) && !sectionQuestionIsComplete\(entry\.index\);/);
});

const CLASS = 'class-A';
const ROSTER = Array.from({ length: 12 }, (_, index) => `student-${String(index).padStart(2, '0')}`);
const family = (questionId, familyId) => ({ questionId, type: 'multiAnswer', prompt: 'Synthetic.', questionFamily: { id: familyId } });
const opportunitiesFor = (records = {}) => {
  const assignment = {
    id: 'asg-doors',
    schemaVersion: 5,
    title: 'Zeros and two-step equations',
    assignedClassIds: [CLASS],
    dueAt: '2026-09-01T20:00:00Z',
    lateDueAt: '2026-10-10T23:00:00Z',
    dol: { instructionDate: '2026-09-01' },
    sections: [
      { id: 'practice', role: 'practice', title: 'Practice', questions: [family('p1', 'linear.twoStepEquation'), family('p2', 'functions.identifyZeros')] },
      { id: 'dol', role: 'dol', title: 'DOL', questions: [family('d1', 'linear.twoStepEquation'), family('d2', 'functions.identifyZeros')] },
    ],
  };
  assignment.generationSeats = { byClassId: { [CLASS]: planSeatAdditions({ assignment, classId: CLASS, studentIds: ROSTER }) } };
  const missed = { status: 'expired', attemptCount: 1, totalAttempts: 1, variantIndex: 0 };
  return buildStudentRecoveryDiscovery({
    assignments: [assignment],
    trackerByAssignment: { 'asg-doors': { 0: { status: 'correct', attemptCount: 1, totalAttempts: 1, variantIndex: 0, gradedBy: 'server', lastAttemptAt: '2026-09-28T15:00:00Z' }, 2: missed, 3: missed } },
    sectionRecoveryByAssignment: { 'asg-doors': records },
    studentId: 'student-07',
    classId: CLASS,
    classPeriod: 'Period 1',
    nowValue: Date.parse('2026-10-01T15:00:00Z'),
  });
};
const render = (props) => renderToStaticMarkup(React.createElement(SectionDoorNote, { onOpenRecovery: () => {}, onGoToPractice: () => {}, onClose: () => {}, ...props }));
const text = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const buttons = (markup) => [...markup.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map((match) => match[1]);

test('rendered, a locked door says what unlocks it and leads to the Practice that counts', () => {
  const [dol] = opportunitiesFor();
  const markup = render({ door: dol.door, practiceQuestion: dol.door.practiceQuestions[0] });
  const shown = text(markup);
  assert.match(shown, /^Unlock Exit ticket Recovery Your exit ticket was given in class on [A-Z][a-z]{2}, Sep 1 and is now closed\. You can earn a second try with new questions\./);
  assert.match(shown, /1 of 7 right Get 7 of your last 8 practice questions right on your own to unlock it\. So far you have 1 right of your last 1\. That is at least 7 more practice questions to answer\./);
  assert.match(shown, /Practice Q1 and Q2 in this assignment count when you answer them without a hint or help/);
  assert.match(shown, /Open until [A-Z][a-z]{2}, Oct 10, \d{1,2}:\d{2}\s[AP]M/);
  // The assignment's own counting question first, then the Recovery's practice, then nothing else.
  assert.deepEqual(buttons(markup), ['×', 'Go to Practice Q2', 'Practice for Exit ticket Recovery']);
  assert.match(markup, /<button type="button" data-section-door-action="question"[^>]*background:var\(--mm-primary\)/, 'the Practice that counts is the primary button');
  // The meter is the summary's count, named for a screen reader.
  assert.match(markup, /role="meter" aria-label="Right answers toward unlocking" aria-valuemin="0" aria-valuemax="7" aria-valuenow="1" aria-valuetext="1 of 7 right"/);
  // The words are announced when the tab is pressed; the tab keeps focus.
  assert.match(markup, /<div role="status"[^>]*><strong[^>]*>Unlock Exit ticket Recovery<\/strong>/);
  assert.match(markup, /<section data-section-door-note="practice" aria-label="Unlock Exit ticket Recovery"/);
});

test('rendered with no Practice question open now, the Recovery\'s own practice is the one primary button', () => {
  const [dol] = opportunitiesFor();
  const markup = render({ door: dol.door, practiceQuestion: null });
  assert.deepEqual(buttons(markup), ['×', 'Practice for Exit ticket Recovery']);
  assert.match(markup, /<button type="button" data-section-door-action="practice"[^>]*background:var\(--mm-primary\)/);
});

test('rendered, a door that can start or continue offers that one button and no meter', () => {
  const [ready] = opportunitiesFor({ dol: { section: 'dol', status: 'unlocked' } });
  const start = render({ door: ready.door, practiceQuestion: { storageIndex: 1, number: 2 } });
  assert.deepEqual(buttons(start), ['×', 'Start Exit ticket Recovery'], 'never a Practice button on a second try that is ready');
  assert.doesNotMatch(start, /role="meter"/);
  assert.match(text(start), /^Exit ticket Recovery is unlocked Your practice unlocked a second try at the exit ticket, with new questions\. It can only raise your score\./);
  const [started] = opportunitiesFor({ dol: { section: 'dol', status: 'inProgress', opportunitiesUsed: 1 } });
  assert.deepEqual(buttons(render({ door: started.door })), ['×', 'Continue Exit ticket Recovery']);
  // Nothing to draw without a door; no dead buttons without handlers.
  assert.equal(renderToStaticMarkup(React.createElement(SectionDoorNote, { door: null })), '');
  assert.deepEqual(buttons(renderToStaticMarkup(React.createElement(SectionDoorNote, { door: ready.door }))), []);
});

test('every button is a 44px target, and every colour is a theme token', () => {
  const [dol] = opportunitiesFor();
  const markup = render({ door: dol.door, practiceQuestion: dol.door.practiceQuestions[0] });
  const styles = [...markup.matchAll(/<button[^>]*style="([^"]*)"/g)].map((match) => match[1]);
  assert.equal(styles.length, 3);
  styles.forEach((style) => assert.match(style, /min-height:44px/));
  assert.match(styles[0], /min-width:44px/, 'the close button is 44px wide too');
  // Light and dark come from the tokens: no raw colour anywhere in the note.
  const source = executableSource(read('src/components/student/SectionDoorNote.js'));
  assert.doesNotMatch(source, /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
  assert.doesNotMatch(markup, /#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  for (const colour of [...markup.matchAll(/(?:background|color|border(?:-color)?):([^;"]+)/g)].map((match) => match[1])) {
    assert.match(colour, /var\(--mm-[a-z-]+\)/, colour);
  }
});
