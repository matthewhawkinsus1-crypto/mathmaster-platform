/*
 * MY PROGRESS (student push D, item 6): this week against four weeks ago, past
 * weeks with the grades their gradebook received, and the "weeks hit" streak.
 *
 * The numbers come from the shared readers (masteryHistory.mjs,
 * weeklyPathHistory.mjs); these tests pin the words the student reads and the
 * wiring that hands each surface only what it can actually read.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  describeGrowthForStudent,
  describeWeeklyHistoryForStudent,
  weekOfLabel,
} from '../../src/platform/mastery/progressPresentation.js';
import { studentLabelForTeks } from '../../src/platform/path/skillLabels.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const NOW = Date.parse('2026-10-07T15:00:00Z');
const history = (weeks) => ({ weeks: Object.fromEntries(Object.entries(weeks).map(([key, skills]) => [key, { skills, updatedAt: 1 }])) });

test('no snapshot yet: an honest empty state, not a chart of zeroes', () => {
  const growth = describeGrowthForStudent({ history: null, now: NOW });
  assert.equal(growth.state, 'empty');
  assert.match(growth.message, /starts with your next answer/);
  assert.equal(growth.tiles, undefined);
});

test('only this week on record: today\'s numbers, and no invented comparison', () => {
  const growth = describeGrowthForStudent({ history: history({ '2026-10-05': { 'A.5A': [88, 4], 'A.2C': [60, 2] } }), now: NOW });
  assert.equal(growth.state, 'starting');
  assert.deepEqual(growth.tiles.map((tile) => [tile.key, tile.now, tile.changeLabel]), [
    ['mastered', '1', null], ['average', '74%', null], ['practised', '2', null],
  ]);
  assert.equal(growth.baselineLabel, undefined);
});

test('four weeks of history: the tiles, the like-for-like note and the movers, in student words', () => {
  const growth = describeGrowthForStudent({
    now: NOW,
    history: history({
      '2026-09-07': { 'A.5A': [58, 2], 'A.2C': [80, 3] },
      // A.7A was opened but has no score yet: not a skill practised.
      '2026-10-05': { 'A.5A': [88, 4], 'A.2C': [74, 3], 'A.6A': [40, 1], 'A.7A': [null, 0] },
    }),
  });
  assert.equal(growth.state, 'ready');
  assert.equal(growth.title, 'This week vs 4 weeks ago');
  assert.equal(growth.baselineLabel, '4 weeks ago');
  const [mastered, average, practised] = growth.tiles;
  assert.deepEqual([mastered.now, mastered.previous, mastered.changeLabel, mastered.direction], ['1', '0', '+1', 'up']);
  assert.deepEqual([average.now, average.previous, average.changeLabel], ['81%', '69%', '+12']);
  assert.equal(average.note, 'On the 2 skills you had started by then');
  assert.deepEqual([practised.now, practised.previous, practised.changeLabel], ['3', '2', '+1']);
  assert.deepEqual(growth.movers.map((entry) => [entry.label, entry.changeLabel, entry.direction]), [
    [studentLabelForTeks('A.5A'), '+30', 'up'], [studentLabelForTeks('A.2C'), '−6', 'down'],
  ]);
  assert.deepEqual(growth.newlyMastered.map((entry) => entry.code), ['A.5A']);
  assert.equal(growth.message, null);
});

test('a younger history says "since" its first week; an idle one says nothing was recorded', () => {
  const young = describeGrowthForStudent({ now: NOW, history: history({ '2026-09-21': { 'A.5A': [50, 2] }, '2026-10-05': { 'A.5A': [70, 3] } }) });
  assert.equal(young.title, 'This week vs the week of Sep 21');
  assert.equal(young.baselineLabel, 'Week of Sep 21');
  const idle = describeGrowthForStudent({ now: NOW, history: history({ '2026-08-03': { 'A.5A': [40, 1] }, '2026-08-24': { 'A.5A': [70, 3] } }) });
  assert.equal(idle.noRecentPractice, true);
  assert.match(idle.message, /No practice has been recorded in the last 4 weeks/);
  assert.equal(weekOfLabel('2026-10-05'), 'Week of Oct 5');
});

const week = (weekKey, fields) => ({
  weekKey, current: false, hasGoal: true, closed: true, hit: false, required: 4, completed: 0, completedOnTime: 0,
  lateCompletions: 0, grade: null, score: null, passing: null, ...fields,
});

test('past weeks: a grade only for a closed week, the deadline in the words, empty weeks before the first goal left out', () => {
  const view = describeWeeklyHistoryForStudent({
    weeks: [
      week('2026-10-05', { current: true, closed: false, completed: 1, completedOnTime: 1 }),
      week('2026-09-28', { hit: true, completed: 4, completedOnTime: 4, grade: 96.67, score: 97, passing: true }),
      week('2026-09-21', { hasGoal: false, required: 0 }),
      week('2026-09-14', { completed: 3, completedOnTime: 2, lateCompletions: 1, grade: 61.2, score: 61, passing: false }),
      week('2026-09-07', { hasGoal: false, required: 0 }),
      week('2026-08-31', { hasGoal: false, required: 0 }),
    ],
    streak: { weeks: 1, includesOpenWeek: false, atLeast: false, endedBy: '2026-09-21' },
    weeksHit: 1,
    weeksWithGoal: 3,
  });
  assert.deepEqual(view.rows.map((row) => [row.label, row.status.key, row.grade]), [
    ['This week', 'open', null],
    ['Week of Sep 28', 'hit', '97'],
    ['Week of Sep 21', 'noGoal', null],
    ['Week of Sep 14', 'missed', '61'],
  ]);
  assert.equal(view.rows[0].progress, '1 of 4 done so far');
  assert.equal(view.rows[0].current, true);
  assert.equal(view.rows[3].progress, '2 of 4 done by the deadline · 1 finished late');
  assert.equal(view.rows[2].progress, 'No weekly goal was set this week.');
  assert.deepEqual(view.streak, { count: 1, value: '1', label: 'week in a row', detail: 'Finish this week’s goal to make it one more.' });
  assert.equal(view.weeksHit, 1);
  // An older server response without weeksCounted reads its weeksWithGoal.
  assert.equal(view.weeksCounted, 3);
  assert.equal(describeWeeklyHistoryForStudent({ weeks: [], weeksWithGoal: 3, weeksCounted: 2 }).weeksCounted, 2);
});

test('an open week shows no grade, even if a score arrives for it', () => {
  const view = describeWeeklyHistoryForStudent({
    weeks: [week('2026-10-05', { current: true, closed: false, completed: 2, completedOnTime: 2, grade: 80, score: 80, gradeSource: null })],
    streak: { weeks: 0 },
  });
  assert.equal(view.rows[0].grade, null);
  assert.equal(view.rows[0].gradeNote, null);
});

test('"N of M recent weeks hit" never counts the week in progress as a miss', () => {
  const screen = executableSource(read('src/components/student/MyMathPathProgress.jsx'));
  assert.match(screen, /\{weekly\.weeksHit\} of \{weekly\.weeksCounted\} recent/);
  assert.doesNotMatch(screen, /of \{weekly\.weeksWithGoal\}/);
});

test('the streak in words: none yet, including this week, and "at least" past the window', () => {
  assert.match(describeWeeklyHistoryForStudent({ weeks: [], streak: { weeks: 0 } }).streak.detail, /to start a streak/);
  const thisWeekHit = [week('2026-10-05', { current: true, closed: false, hit: true, completed: 4, completedOnTime: 4 })];
  const open = describeWeeklyHistoryForStudent({ weeks: thisWeekHit, streak: { weeks: 3, includesOpenWeek: true } }).streak;
  assert.deepEqual([open.value, open.label], ['3', 'weeks in a row']);
  assert.match(open.detail, /Including this week/);
  // A week other than this one can still be open: the new week has begun (not
  // set yet) while last week, already hit, runs to its due day. That was every
  // Sunday evening until MP06 moved the week's turnover from 7pm to midnight, and
  // the wording stays as a defence. The open week counted is LAST week.
  const sundayEvening = describeWeeklyHistoryForStudent({
    weeks: [
      week('2026-10-12', { current: true, hasGoal: false, required: 0, closed: false }),
      week('2026-10-05', { closed: false, hit: true, completed: 4, completedOnTime: 4 }),
    ],
    streak: { weeks: 2, includesOpenWeek: true },
  });
  assert.equal(sundayEvening.rows[0].status.label, 'Not set yet');
  assert.match(sundayEvening.streak.detail, /^Including last week\./);
  assert.doesNotMatch(sundayEvening.streak.detail, /this week\. Keep/);
  assert.equal(describeWeeklyHistoryForStudent({ weeks: [], streak: { weeks: 12, atLeast: true } }).streak.value, '12+');
  assert.equal(describeWeeklyHistoryForStudent(null).rows.length, 0);
});

// ------------------------------------------------------------------ wiring

const app = executableSource(read('src/components/student/MyMathPathApp.jsx'));

test('My Progress is its own tab in My Math Path, and App imports what it renders', () => {
  const tabs = region(app, 'const TABS = [', '];', 'tabs');
  assert.match(tabs, /\['progress', 'My Progress'\]/);
  assert.match(app, /import MyMathPathProgress from '\.\/MyMathPathProgress\.jsx';/);
  const render = region(app, "{activeTab === 'progress' && (", '/>', 'progress render');
  assert.match(render, /<MyMathPathProgress/);
  assert.match(render, /loadMasteryHistory=\{loadMasteryHistory\}/);
  assert.match(render, /loadWeeklyHistory=\{loadWeeklyHistory\}/);
  assert.match(render, /onOpenPath=\{readOnly \? null : \(\) => setActiveTab\('path'\)\}/);
});

test('each surface gets only what it can read: student, read-only teacher, simulator', () => {
  const mastery = region(app, 'const loadMasteryHistory = useMemo(() => {', '}, [sessionProvider, readOnly, studentId]);', 'mastery loader');
  assert.match(mastery, /if \(sessionProvider\) return null;/, 'the simulator never reads a real student\'s history');
  assert.match(mastery, /if \(!readOnly\) return \(\) => fetchStudentMasteryHistory\(studentId\);/);
  // Read-only: a refused read of a not-yet-written history is "none yet", and
  // only that — any other failure still surfaces.
  assert.match(mastery, /if \(caught\?\.code === 'permission-denied'\) return null;\s*throw caught;/);
  assert.match(app, /import \{ fetchStudentMasteryHistory \} from '\.\.\/\.\.\/platform\/mastery\/masteryHistoryStore\.js';/);

  const weekly = region(app, 'const loadWeeklyHistory = useMemo(() => {', '}, [sessionProvider, readOnly, assignedWeeklyGoal, liveWeek]);', 'weekly loader');
  // A teacher cannot call a student-only callable; the screen says so instead.
  // The live student's recent weeks are the page's (studentWeeklyPath.js),
  // asked for once a minute and again after Path work, not on every visit.
  assert.match(weekly, /if \(readOnly\) return null;\s*return liveWeek \? liveWeek\.history : fetchMyWeeklyPathHistory;/);
  // The simulator grades its synthetic week with the callable's own builder.
  assert.match(weekly, /buildWeeklyPathHistory\(\{[\s\S]*sessions: sessionProvider\.listPathSessions\?\.\(\) \|\| \[\]/);
  assert.match(app, /import \{[^}]*\bfetchMyWeeklyPathHistory\b[^}]*\} from '\.\.\/\.\.\/platform\/path\/pathStore\.js';/);
  assert.match(app, /import \{ buildWeeklyPathHistory \} from '\.\.\/\.\.\/\.\.\/functions\/shared\/weeklyPathHistory\.mjs';/);
});

test('the history reader is a single read of the student\'s own document, never a write', () => {
  const store = executableSource(read('src/platform/mastery/masteryHistoryStore.js'));
  assert.match(store, /getDoc\(doc\(db, MASTERY_HISTORY_COLLECTION, id\)\)/);
  assert.doesNotMatch(store, /setDoc|updateDoc|deleteDoc|addDoc|writeBatch/);
});

test('the screen renders the shared descriptions and keeps the Path vocabulary', () => {
  const screen = executableSource(read('src/components/student/MyMathPathProgress.jsx'));
  assert.match(screen, /describeGrowthForStudent\(\{ history: state\.data, now \}\)/);
  assert.match(screen, /describeWeeklyHistoryForStudent\(state\.data\)/);
  // The grade cell shows only the row's grade, which exists only for a closed week.
  assert.match(screen, /\{row\.grade !== null && \(/);
  assert.match(screen, /Skills that moved most/);
  assert.match(screen, /onClick=\{onRetry\}/);
  assert.doesNotMatch(screen, /Path Pass|Mastery challenge/);
  assert.doesNotMatch(read('src/platform/mastery/progressPresentation.js'), /Path Pass|Mastery challenge/);
});

test('past weeks say whether their grade is the one Classroom received, and no deadline day is assumed', () => {
  // A class due on Friday: 23:59 Friday 9 October 2026 in Central time.
  const fridayDue = Date.parse('2026-10-10T04:59:59Z');
  const described = describeWeeklyHistoryForStudent({
    weeks: [
      { weekKey: '2026-10-05', current: true, hasGoal: true, closed: false, hit: false, required: 3, completed: 1, completedOnTime: 1, score: null, gradeSource: null, dueAt: fridayDue },
      { weekKey: '2026-09-28', current: false, hasGoal: true, closed: true, hit: true, required: 3, completed: 3, completedOnTime: 3, score: 85, gradeSource: 'classroom', passing: true, dueAt: fridayDue - 7 * 86400000 },
      { weekKey: '2026-09-21', current: false, hasGoal: true, closed: true, hit: false, required: 3, completed: 2, completedOnTime: 2, score: 61.33, gradeSource: 'mathmaster', passing: false, dueAt: fridayDue - 14 * 86400000 },
    ],
    streak: { weeks: 0, includesOpenWeek: false, atLeast: false },
  });
  const [open, sent, notSent] = described.rows;
  assert.match(open.progress, /due Friday night/);
  assert.equal(open.grade, null);
  assert.equal(sent.grade, '85');
  assert.equal(sent.gradeNote, 'Sent to Google Classroom');
  assert.equal(notSent.grade, '61.33');
  assert.equal(notSent.gradeNote, 'Not sent to Google Classroom');
  // Sent, then changed by the teacher in Classroom (F6): the number sent, and that the teacher's grade is the one.
  const [changed] = describeWeeklyHistoryForStudent({
    weeks: [{ weekKey: '2026-09-28', current: false, hasGoal: true, closed: true, hit: true, required: 3, completed: 3, completedOnTime: 3, score: 85, gradeSource: 'classroomChangedByTeacher', passing: null, dueAt: fridayDue - 7 * 86400000 }],
    streak: { weeks: 0, includesOpenWeek: false, atLeast: false },
  }).rows;
  assert.equal(changed.grade, '85');
  assert.equal(changed.gradeNote, 'Sent to Google Classroom, then changed by your teacher there. Your grade is the one in Google Classroom.');
  assert.doesNotMatch(described.streak.detail, /Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday/);
  for (const file of ['src/platform/mastery/progressPresentation.js', 'src/components/student/MyMathPathProgress.jsx']) {
    assert.doesNotMatch(executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')), /Sunday/, `${file} assumes a Sunday deadline`);
  }
});

// F2 (decision 65; the owner, 2026-12-12): a student who joined their class during a week is not graded for
// it, and the history says so in the owner's words, with no status chip of new wording.
test('a week the student joined their class in: not graded, and the row says why in the owner\'s sentence', () => {
  const view = describeWeeklyHistoryForStudent({
    weeks: [
      { weekKey: '2026-10-05', current: true, hasGoal: true, closed: false, hit: false, required: 3, completed: 0, completedOnTime: 0, score: null, gradeSource: null },
      { weekKey: '2026-09-28', current: false, hasGoal: true, closed: true, hit: false, joinedThisWeek: true, required: 3, completed: 1, completedOnTime: 1, score: null, gradeSource: null },
    ],
  });
  const joined = view.rows.find((row) => row.weekKey === '2026-09-28');
  assert.equal(joined.progress, 'You joined this class during this week, so this week is not graded.');
  assert.equal(joined.status.label, null, 'no chip: the sentence says it');
  assert.equal(joined.grade, null);
  assert.equal(joined.gradeNote, null);
});
