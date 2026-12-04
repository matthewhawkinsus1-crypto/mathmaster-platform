// The teacher's TEAMS outlook, on the screen (owner 2026-12-04, plan phase 6).
//
//   src/platform/gradeTransfer/teamsOutlookModel.js   the answer, in words
//   src/components/teacher/TeamsClassOutlook.jsx      the panel and "View as student"
//
// The answer it reads is the server's own (fixtures/classTeamsOutlook.mjs runs
// the server's planners on a synthetic class).
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

import {
  OUTLOOK_FILTER, OUTLOOK_GROUP, buildTeamsOutlookView, outlookRowsFor, studentWhatIfRequest,
} from '../../src/platform/gradeTransfer/teamsOutlookModel.js';
import { OUTLOOK_GROUP as SERVER_GROUP, OUTLOOK_NOTHING } from '../../functions/shared/classTeamsOutlook.mjs';
import { OUTLOOK_NAMES, OUTLOOK_NOW, buildClassTeamsOutlookFixture } from './fixtures/classTeamsOutlook.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const answer = buildClassTeamsOutlookFixture();
const view = buildTeamsOutlookView(answer, { now: OUTLOOK_NOW });
const names = (rows) => rows.map((row) => row.name);

test('the screen keeps the server\'s rows, order and numbers', () => {
  assert.deepEqual(OUTLOOK_GROUP, SERVER_GROUP, 'the screen knows every group the server sends');
  assert.deepEqual(view.rows.map((row) => row.studentId), answer.rows.map((row) => row.studentId));
  assert.deepEqual(
    view.rows.map((row) => [row.name, row.averageText, row.projectedText, row.bestText, row.stepsToText, row.stepsToTone, row.missingText, row.stepsText]),
    [
      ['Cara Nguyen', '69', '69', '80', '1 step', 'success', '0', '2'],
      ['Hugo Diaz', '65', '65', '75', '2 steps', 'success', '0', '3'],
      ['Ada Lovelace', '60', '60', '81', '3 steps', 'success', '0', '4'],
      ['Gia Russo', '37', '37', '72', '4 steps', 'warning', '0', '4'],
      ['Dev Patel', '37', '30', '66', 'Out of reach', 'danger', '1', '4'],
      ['Eli Brooks', 'None yet', 'Not shown', '—', 'No estimate', 'neutral', '4', '0'],
      ['Ben Ortiz', '90', '90', '92', 'At 70 or above', 'neutral', '0', '2'],
    ],
  );
  assert.equal(view.rows[0].topStepText, `${OUTLOOK_NAMES.practice} (up to 12 points)`);
  assert.equal(view.rows.find((row) => row.name === 'Eli Brooks').topStepText, '—');
  assert.equal(view.readLine, 'TEAMS was last read 20 hours ago.');
  assert.equal(view.notShownLine, 'Not listed: 1 student whose district ID another student also has (fix it in Student Access); 1 student who is in TEAMS but not in this MathMaster class.');
  assert.equal(view.reason, null);
});

test('"Can reach 70" shows the students who can, and is first when anyone can', () => {
  assert.deepEqual(view.filters, [{ id: 'reach', label: 'Can reach 70', count: 4 }, { id: 'all', label: 'All', count: 7 }]);
  assert.equal(view.defaultFilter, OUTLOOK_FILTER.REACH);
  assert.deepEqual(names(outlookRowsFor(view, OUTLOOK_FILTER.REACH)), ['Cara Nguyen', 'Hugo Diaz', 'Ada Lovelace', 'Gia Russo']);
  assert.deepEqual(names(outlookRowsFor(view, OUTLOOK_FILTER.ALL)), names(view.rows));
  assert.equal(outlookRowsFor(view, OUTLOOK_FILTER.ALL).length, 7);
  // Nobody below 70 who can reach it: the list opens on everyone.
  const others = buildTeamsOutlookView({ ...answer, rows: answer.rows.filter((row) => !['near', 'reachable'].includes(row.group)) }, { now: OUTLOOK_NOW });
  assert.equal(others.defaultFilter, OUTLOOK_FILTER.ALL);
  assert.deepEqual(outlookRowsFor(others, OUTLOOK_FILTER.REACH), []);
  assert.equal(outlookRowsFor(null, OUTLOOK_FILTER.ALL).length, 0);
});

test('a goal that also needs the teacher\'s coming assignments says so', () => {
  const row = (extra) => ({ studentId: 'u-x', name: 'X', group: 'reachable', average: 60, projected: 60, best: 75, stepsTo70: 2, comingWork: 0, missing: 0, steps: 2, topStep: null, ...extra });
  const text = (extra) => buildTeamsOutlookView({ classId: 'c', rows: [row(extra)] }).rows[0].stepsToText;
  assert.equal(text({ comingWork: 2 }), '2 steps and your coming assignments');
  assert.equal(text({ comingWork: 1, stepsTo70: 0 }), 'Your coming assignments');
  assert.equal(text({ stepsTo70: 5 }), '5 steps');
  assert.equal(text({ group: 'near', stepsTo70: 1 }), '1 step');
});

test('nothing malformed is drawn, and no number is made up', () => {
  assert.equal(buildTeamsOutlookView(null), null);
  const odd = buildTeamsOutlookView({
    classId: 'c',
    rows: [
      null, 'row', { name: 'No id', group: 'near', stepsTo70: 1 }, { studentId: 'u-1', group: 'somewhere' },
      // "Can reach 70" with no count of steps is not a row.
      { studentId: 'u-2', name: 'Two', group: 'near', stepsTo70: null },
      { studentId: 'u-3', group: 'passing', average: 'ninety', projected: Number.NaN, best: undefined, missing: -2, steps: 1.9, stepsTo70: 3, topStep: { label: '  ', gain: 4 } },
    ],
  });
  assert.equal(odd.rows.length, 1);
  const [row] = odd.rows;
  assert.deepEqual([row.name, row.averageText, row.projectedText, row.bestText, row.missingText, row.stepsText, row.topStepText, row.stepsTo70], ['u-3', 'None yet', 'Not shown', '—', '0', '1', '—', null]);
  assert.equal(odd.readLine, null);
  assert.equal(odd.notShownLine, null);
  // The server's sentence for a class with no list is drawn as it came.
  const none = buildTeamsOutlookView({ classId: 'c', rows: [], reason: OUTLOOK_NOTHING.NOT_READ });
  assert.equal(none.reason, OUTLOOK_NOTHING.NOT_READ);
  assert.deepEqual(none.rows, []);
});

test('"View as student" asks its what-if the way the student\'s own app does', () => {
  assert.deepEqual(studentWhatIfRequest({ classId: 'c', scores: { a: 1 } }), { classId: 'c', scores: { a: 1 } });
  assert.deepEqual(studentWhatIfRequest({ classId: 'c', moves: { m: 95 }, sandbox: true }), { classId: 'c', scores: {}, moves: { m: 95 }, sandbox: true });
  assert.deepEqual(studentWhatIfRequest({ classId: 'c', scores: {}, moves: {}, sandbox: false }), { classId: 'c', scores: {} });
  // The same fields the student's service sends (src/services/myTeamsGradesService.js).
  const service = executableSource(region(read('src/services/myTeamsGradesService.js'), 'export const loadMyTeamsWhatIf', 'export const requestMyTeamsSend', 'the student\'s what-if'));
  for (const field of ['classId', 'scores', 'moves', 'sandbox']) assert.match(service, new RegExp(`\\b${field}\\b`), field);
});

const panel = executableSource(read('src/components/teacher/TeamsClassOutlook.jsx'));
const card = executableSource(read('src/components/teacher/TeamsSyncClassCard.jsx'));

test('"View as student" draws the student\'s own card, read-only', () => {
  const drawn = region(panel, '<MyTeamsGrade', '/>', 'the student\'s card');
  assert.match(panel, /import MyTeamsGrade from '\.\.\/student\/MyTeamsGrade\.jsx';/, 'the student\'s own component');
  // No "lock it in" and no button that opens the student's work: neither handler is handed over,
  // and the card draws neither without one.
  assert.doesNotMatch(panel, /onRequestSend|onAction|requestMyTeamsSend/, 'the teacher cannot press "Lock it in" for the student');
  const studentCard = executableSource(read('src/components/student/MyTeamsGrade.jsx'));
  assert.match(studentCard, /\{send\.button && onRequestSend && \(/, 'the card draws "Lock it in" only with a handler');
  assert.match(studentCard, /\{item\.actions\.length > 0 && onAction && \(/, 'and a button that opens work only with a handler');
  // The card is built by the student's own models, from the server's answer for that student.
  assert.match(drawn, /gradebook=\{gradebook\}/);
  assert.match(drawn, /nextSteps=\{nextSteps\}/);
  assert.match(panel, /buildTeamsGradebook\(shown, /);
  assert.match(panel, /buildTeamsNextSteps\(shown, /);
  assert.match(panel, /normalizeMyTeamsGrades\(answer\)/);
  // The what-if asks the teacher's read-only callable for that student, and nothing else.
  assert.match(panel, /getStudentTeamsGrades\(\{ classId, studentId: student\.studentId, whatIf: studentWhatIfRequest\(request\) \}\)/);
  assert.doesNotMatch(panel, /myTeamsGradesService|useMyTeamsGrades|getMyTeamsGrades/, 'never the signed-in student\'s own callable');
});

test('the panel loads only when a teacher opens it', () => {
  assert.match(card, /const TeamsClassOutlook = lazy\(\(\) => import\('\.\/TeamsClassOutlook\.jsx'\)\);/, 'its own chunk');
  assert.doesNotMatch(card, /import TeamsClassOutlook from/);
  // Drawn only once its disclosure is open, in a class linked to TEAMS.
  const disclosure = region(card, '<details data-teams-sync-outlook', '</details>', 'the outlook\'s disclosure');
  assert.match(disclosure, /\{outlookOpen && \(\s*<Suspense/);
  assert.match(disclosure, /<TeamsClassOutlook classId=\{classId\} className=\{name\} \/>/);
  // Nothing else in the app imports the panel.
  const store = executableSource(read('src/platform/gradeTransfer/teamsSyncStore.js'));
  assert.match(store, /export const getClassTeamsOutlook = \(\{ classId \}\) => call\('getClassTeamsOutlook', \{ classId \}\);/);
  assert.match(store, /call\('getStudentTeamsGrades', \{ classId, studentId, \.\.\.\(whatIf \? \{ whatIf \} : \{\}\) \}\)/);
});
