/*
 * NAV-12 (student pass 3): Home's timed "Do this next" card names the lesson
 * and says when the Warm-Up or exit ticket (DOL) closes — read from the
 * window's own state, so a student's extended DOL window is the one named —
 * instead of the lesson's due date.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describeClosesAt, resolveNextAction } from '../../src/studentDashboardModel.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const NOW = new Date(2026, 9, 16, 14, 40).getTime(); // local 2:40 PM
const CLOSES = new Date(2026, 9, 16, 14, 45).getTime();
const lesson = { id: 'a1', title: 'Systems of Equations — Lesson 3', dueAt: '2026-10-17T23:59:00', lateDueAt: '2026-10-20T23:59:00' };
// The navigator's and Home's default date words print the year when it is not the
// machine's: every caller hands in the machine's clock, so the defaults read it
// themselves (no instant is threaded through them). A fixed 2026 day therefore
// reads with ", 2026" when the run is in another year, and exactly so.
const IN_2026 = new Date().getFullYear() === 2026 ? '' : ', 2026';
const fixedTime = (date) => `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')} ${date.getHours() < 12 ? 'AM' : 'PM'}`;

test('NAV-12: the DOL card names its lesson and closes when the DOL window does', () => {
  const action = resolveNextAction({
    dashboard: { activeDols: [{ assignment: lesson, state: { endsAt: new Date(CLOSES) }, openQuestionIndices: [4] }] },
  });
  assert.equal(action.kind, 'dol');
  assert.equal(action.headline, 'Your exit ticket (DOL) is open');
  assert.match(action.detail, /^Systems of Equations — Lesson 3 — it is timed/);
  assert.equal(action.closesAt, CLOSES);
  assert.equal(action.questionIndex, 4);
});

test('NAV-12: the Warm-Up card names its lesson and its close too', () => {
  const action = resolveNextAction({
    dashboard: { activeWarmups: [{ assignment: lesson, state: { endsAt: CLOSES }, questionIndices: [0], records: [] }] },
  });
  assert.equal(action.kind, 'warmup');
  assert.match(action.detail, /^Systems of Equations — Lesson 3 — /);
  assert.equal(action.closesAt, CLOSES);
});

test('NAV-12: "Closes at 2:45 PM" today; the day as well when it is another day; nothing without a close', () => {
  assert.equal(describeClosesAt(CLOSES, { nowValue: NOW, formatTime: fixedTime }), 'Closes at 2:45 PM');
  const tomorrow = new Date(2026, 9, 17, 9, 5).getTime();
  assert.equal(describeClosesAt(tomorrow, { nowValue: NOW, formatTime: fixedTime, formatDay: () => 'Sat, Oct 17, 9:05 AM' }), 'Closes Sat, Oct 17, 9:05 AM');
  assert.equal(describeClosesAt(null, { nowValue: NOW }), null);
  assert.equal(describeClosesAt('soon', { nowValue: NOW }), null);
});

test('NAV-12: the card prints the close line instead of the due date for a timed kind', () => {
  const card = executableSource(readFileSync(new URL('../../src/components/student/WhatShouldIDoNow.jsx', import.meta.url), 'utf8'));
  assert.match(card, /^import \{ describeClosesAt \} from '\.\.\/\.\.\/studentDashboardModel\.js';$/m);
  assert.equal((card.match(/const TIMED_KINDS = new Set\(\['dol', 'warmup'\]\);/g) || []).length, 1);
  const lines = region(card, '{nextAction.assignment && TIMED_KINDS.has(nextAction.kind) && describeClosesAt(nextAction.closesAt) ? (', '{nextAction.actionLabel && (');
  // The close line comes first; the late and due lines are only the else branches.
  assert.ok(lines.indexOf('data-next-action-closes') < lines.indexOf('nextAction.lateLine ? ('));
  assert.ok(lines.indexOf('data-next-action-closes') < lines.indexOf("'Your due date: ' : 'Due: '"));
});

test('P3: a wait line names the class day as a student reads it, never the raw date key', async () => {
  const { describeSectionWait, SECTION_STATE } = await import('../../src/platform/student/lessonSections.js');
  const line = describeSectionWait({ role: 'dol', label: 'DOL', state: SECTION_STATE.OPENS_LATER, opensOn: '2026-10-21' }, { nowValue: NOW });
  assert.doesNotMatch(line, /2026-10-21/);
  assert.equal(line, `DOL opens in class on Wed, Oct 21${IN_2026}`);
  assert.equal(describeSectionWait({ label: 'DOL', state: SECTION_STATE.OPENS_LATER, opensOn: '2026-10-21' }, { formatDateKey: () => 'Wednesday' }), 'DOL opens in class on Wednesday');
});

test('P3: Home names the class period as "Period 3", and its empty state never prints a raw period', async () => {
  const { studentPeriodLabel } = await import('../../src/platform/student/studentWords.js');
  assert.equal(studentPeriodLabel('3'), 'Period 3');
  assert.equal(studentPeriodLabel('Period 3'), 'Period 3');
  assert.equal(studentPeriodLabel('Unassigned'), '');
  assert.equal(studentPeriodLabel(null), '');
  const home = executableSource(readFileSync(new URL('../../src/components/student/StudentDashboardView.jsx', import.meta.url), 'utf8'));
  assert.doesNotMatch(home, /\{student\.classPeriod\}|given to \$\{student\.classPeriod\}/);
  assert.match(home, /\{studentPeriodLabel\(student\.classPeriod\)\}/);
});
