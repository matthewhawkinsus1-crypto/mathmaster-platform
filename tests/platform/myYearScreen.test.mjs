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
  // MP3 is still open: the exam alone can't do it with MP3 at 55, but raising
  // MP3 can, so it is never "not reachable" (review of #733, round 2).
  assert.equal(view.semesters[0].needs.find((n) => n.target === 70).text, 'Raise MP3 first');
  assert.equal(view.semesters[0].needLabel, 'EX1 (semester exam) to pass');
  assert.equal(view.year.text, 'Semester 2: about 82');
  assert.match(view.year.rule, /credit for both/);
  assert.equal(view.mood, 'winnable');
  assert.equal(view.headline, 'The year is still winnable.');
  assert.match(view.notice.text, /still winnable/);
  assert.equal(myYearView(passing).notice, null);
  assert.equal(myYearView(passing).semesters[0].needs.find((n) => n.target === 70).text, 'About 35 if MP3 holds');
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
  assert.deepEqual(view.rows[0].longGame, { read: true, s1Text: '58', s1Note: 'projected', examText: 'Raise MP3 first', yearText: 'SM2 82', notice: true });
  assert.equal(view.reportCardRead, true);
  assert.equal(view.longGameNotices, false);
  assert.deepEqual(outlookLongGame(null), { s1Text: '—', s1Note: null, examText: '—', yearText: '—', notice: false, read: false });
  assert.equal(outlookLongGame(longGameColumns(passing)).examText, '35 if MP3 holds');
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

// ROUND 2 OF REVIEW (#734).

test('grades hidden: no headline and a neutral tone, so nothing hints at how the student is doing', () => {
  const shown = myYearView(winnable);
  assert.equal(shown.headline, 'The year is still winnable.');
  assert.equal(shown.tone, 'info');
  const hidden = myYearView(winnable, { hidden: true });
  assert.equal(hidden.headline, null);
  assert.equal(hidden.tone, 'neutral');
  assert.equal(hidden.mood, null);
  const passingHidden = myYearView(passing, { hidden: true });
  assert.equal(passingHidden.tone, 'neutral', 'not the green of "on track"');
  // The screen asks the view for the hidden form and draws a headline only when there is one.
  const year = executableSource(readFileSync('src/components/student/MyYear.jsx', 'utf8'));
  assert.match(year, /myYearView\(longGame, \{ hidden \}\)/);
  assert.match(year, /\{view\.headline && <p data-my-year-headline/);
  assert.doesNotMatch(year, /<p data-my-year-headline[^>]*>\{view\.headline\}<\/p>\s*\n\s*\{view\.line/, 'never an unconditional headline');
});

test('before the report card is read for the class: "My year" is not drawn (no false "not posted yet")', () => {
  const unread = buildLongGame({ row: null, currentMp: '3', current: { projected: 75 } });
  assert.equal(unread.read, false);
  assert.equal(myYearView(unread), null);
  assert.equal(myYearView(unread, { hidden: true }), null);
  assert.notEqual(myYearView(passing), null);
});

test('exam week (EX1 posted, MP3 open): the tile asks for MP3, and the Outlook says the exam is taken', () => {
  const game = buildLongGame({ row: { MP1: 60, MP2: 62, EX1: 70 }, currentMp: '3', current: { projected: 63 } });
  const view = myYearView(game);
  assert.equal(view.semesters[0].needLabel, 'MP3 to pass');
  assert.equal(view.semesters[0].needs.find((n) => n.target === 70).text, 'About 87');
  assert.equal(outlookLongGame(longGameColumns(game)).examText, 'Taken');
});
