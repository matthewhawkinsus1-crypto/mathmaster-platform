// "My year" (the long game, plan 2026-12-05): what the student's Grades and
// the teacher's Outlook draw from the server's `longGame`
// (src/platform/student/longGameModel.js), the once-a-day notice, and that
// the screen is wired to it without growing a student's first load.
// Synthetic numbers only; every `longGame` here is the server's own
// buildLongGame, so the screens are tested against what the server sends.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

import { buildLongGame, longGameColumns } from '../../functions/shared/teamsLongGame.mjs';
import { myYearView, noticeDue, noticeSeen, outlookLongGame } from '../../src/platform/student/longGameModel.js';
import { normalizeMyTeamsGrades } from '../../src/platform/student/myTeamsGrades.js';
import { buildTeamsOutlookView } from '../../src/platform/gradeTransfer/teamsOutlookModel.js';
import { executableSource } from './helpers/sourceContract.mjs';

const winnable = buildLongGame({ row: { MP1: 58, MP2: 61 }, currentMp: '3', current: { projected: 55, average: 57 }, asOf: '2026-12-05T15:00:00Z' });
const passing = buildLongGame({ row: { MP1: 82, MP2: 78 }, currentMp: '3', current: { projected: 75 } });

test('the student\'s answer keeps the long game the server sent', () => {
  const grades = normalizeMyTeamsGrades({ classes: [{ classId: 'c1', items: [], longGame: winnable }] });
  assert.deepEqual(grades.classes[0].longGame, winnable);
  assert.equal(normalizeMyTeamsGrades({ classes: [{ classId: 'c1', items: [] }] }).classes[0].longGame, null);
});

test('"My year" draws the six marking periods, S1, the exam and the year, each labelled', () => {
  const view = myYearView(winnable);
  assert.deepEqual(view.periods.map((p) => [p.id, p.text, p.note]), [
    ['MP1', '58', 'posted'], ['MP2', '61', 'posted'], ['MP3', '55', 'projected'], ['MP4', '—', 'later'], ['MP5', '—', 'later'], ['MP6', '—', 'later'],
  ]);
  assert.equal(view.periods[2].current, true);
  assert.equal(view.semesters[0].valueText, 'About 58');
  assert.equal(view.semesters[0].note, 'if your exam matches your class average');
  assert.equal(view.semesters[0].needs.find((n) => n.target === 70).text, 'Not reachable, even with 100');
  assert.equal(view.year.text, 'Semester 2: about 82');
  assert.match(view.year.rule, /credit for both/);
  assert.equal(view.mood, 'winnable');
  assert.equal(view.headline, 'The year is still winnable.');
  assert.match(view.notice.text, /still winnable/);
  assert.equal(myYearView(passing).notice, null);
  assert.equal(myYearView(passing).semesters[0].needs.find((n) => n.target === 70).text, 'About 35');
  assert.equal(myYearView(null), null);
});

test('the notice: once a day per student on a device, and storage that fails still shows it', () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const notice = myYearView(winnable).notice;
  const morning = new Date(2026, 11, 7, 8);
  assert.equal(noticeDue({ studentId: 's1', notice, storage, now: morning }), true);
  noticeSeen({ studentId: 's1', storage, now: morning });
  assert.equal(noticeDue({ studentId: 's1', notice, storage, now: new Date(2026, 11, 7, 15) }), false, 'not again the same day');
  assert.equal(noticeDue({ studentId: 's2', notice, storage, now: morning }), true, 'another student on the same Chromebook');
  assert.equal(noticeDue({ studentId: 's1', notice, storage, now: new Date(2026, 11, 8, 8) }), true, 'the next day, while still true');
  const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
  assert.equal(noticeDue({ studentId: 's1', notice, storage: broken }), true);
  assert.doesNotThrow(() => noticeSeen({ studentId: 's1', storage: broken }));
  assert.equal(noticeDue({ studentId: 's1', notice: null, storage }), false);
});

test('the teacher\'s Outlook cells come from the same long game', () => {
  const view = buildTeamsOutlookView({
    classId: 'c1', passing: 70, reportCardRead: true, longGameNotices: false,
    rows: [{ studentId: 'u1', name: 'A', group: 'passing', average: 75, projected: 74, longGame: longGameColumns(winnable) }],
  });
  assert.deepEqual(view.rows[0].longGame, { read: true, s1Text: '58', s1Note: 'projected', examText: 'Not reachable', yearText: 'SM2 82', notice: true });
  assert.equal(view.reportCardRead, true);
  assert.equal(view.longGameNotices, false);
  assert.deepEqual(outlookLongGame(null), { s1Text: '—', s1Note: null, examText: '—', yearText: '—', notice: false, read: false });
  assert.equal(outlookLongGame(longGameColumns(passing)).examText, '35');
});

test('Grades lazy-loads "My year" from the answer it already holds: no new call, no first-load weight', () => {
  const center = executableSource(readFileSync('src/components/student/StudentGradeCenter.jsx', 'utf8'));
  assert.match(center, /const MyYear = lazy\(\(\) => import\('\.\/MyYear\.jsx'\)/);
  assert.doesNotMatch(center, /import MyYear from/, 'never a static import');
  assert.match(center, /<MyYear longGame=\{shown\.longGame\}/, 'drawn from the TEAMS answer already on the page');
  const year = executableSource(readFileSync('src/components/student/MyYear.jsx', 'utf8'));
  assert.doesNotMatch(year, /services\/|httpsCallable|useMyTeamsGrades|firebase/, 'My year asks the server for nothing');
  const words = JSON.stringify([winnable, passing, buildLongGame({ row: { MP1: 30, MP2: 35 }, currentMp: '3', current: { projected: 28 } })]);
  assert.doesNotMatch(words, /\bfail(ed|ing|ure)?\b|hopeless|too late|lazy/i, 'never shaming');
});

test('the teacher can turn the notice off, and View as student shows "My year"', () => {
  const outlook = executableSource(readFileSync('src/components/teacher/TeamsClassOutlook.jsx', 'utf8'));
  assert.match(outlook, /setTeamsLongGameNotices\(\{ classId, on \}\)/);
  assert.match(outlook, /<MyYear longGame=\{shown\.longGame\}/);
  assert.match(outlook, /data-teams-outlook-s1/);
  assert.match(outlook, /data-teams-outlook-exam/);
  assert.match(outlook, /data-teams-outlook-year/);
});
