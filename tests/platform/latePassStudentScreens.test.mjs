// The Late Pass on the student's screens (plan phase 3): the wallet's count,
// the closed work offered, the open window, the words, and the wiring.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildRewardWallet, celebrationMessages, describeGrantSource } from '../../src/platform/rewards/rewardWallet.js';
import { latePassCandidates, latePassErrorMessage, openLatePassWindows } from '../../src/platform/rewards/latePassCandidates.js';
import { executableSource } from './helpers/sourceContract.mjs';

const DAY = 86_400_000;
const NOW = Date.parse('2026-12-09T16:00:00Z');
const grant = (id, code, extra = {}) => ({ grantId: id, rewardCode: code, status: 'available', expiresAt: null, source: { type: 'program' }, ...extra });
const lesson = (id, extra = {}) => ({
  id,
  title: `Lesson ${id}`,
  assignedClassIds: ['c1'],
  releaseAt: new Date(NOW - 10 * DAY).toISOString(),
  dueAt: new Date(NOW - 2 * DAY).toISOString(),
  sections: [
    { id: 'wu', role: 'warmup', questions: [{ id: `${id}-w`, activityRole: 'warmup', prompt: 'w' }] },
    { id: 'cw', role: 'classwork', questions: [{ id: `${id}-c`, activityRole: 'classwork', prompt: 'c' }] },
    { id: 'pr', role: 'practice', questions: [{ id: `${id}-p`, activityRole: 'practice', prompt: 'p' }] },
  ],
  ...extra,
});

test('the wallet counts Late Passes apart from Practice Passes, soonest-expiring first', () => {
  const wallet = buildRewardWallet({
    grants: [
      grant('l1', 'latePass', { expiresAt: '2027-03-13T00:00:00Z' }),
      grant('l2', 'latePass', { expiresAt: '2027-01-01T00:00:00Z' }),
      grant('l3', 'latePass', { status: 'redeemed' }),
      grant('l4', 'latePass', { expiresAt: '2026-12-01T00:00:00Z' }),
      grant('p1', 'practicePass'),
    ],
    nowMs: NOW,
  });
  assert.equal(wallet.latePasses.count, 2);
  assert.equal(wallet.latePasses.nextExpiry, '2027-01-01T00:00:00Z');
  assert.equal(wallet.practicePasses.count, 1);
  assert.equal(buildRewardWallet({ grants: [grant('l1', 'latePass')], nowMs: NOW }).hasAnything, true);
});

test('closed work is offered; open work, tests, no due date, switched off and already used are not', () => {
  const assignments = [
    lesson('closed'),
    lesson('open', { dueAt: new Date(NOW + DAY).toISOString() }),
    lesson('quiz', { sections: [{ id: 'q', role: 'quiz', questions: [{ id: 'q1', activityRole: 'quiz' }] }, { id: 'pr', role: 'practice', questions: [{ id: 'q2', activityRole: 'practice' }] }] }),
    lesson('nodue', { dueAt: null }),
    lesson('off', { rewardPolicy: { latePassEligible: false } }),
    lesson('used'),
    lesson('other-class', { assignedClassIds: ['c9'] }),
    lesson('warmup-only', { sections: [{ id: 'wu', role: 'warmup', questions: [{ id: 'w1', activityRole: 'warmup' }] }, { id: 'dl', role: 'dol', questions: [{ id: 'd1', activityRole: 'dol' }] }] }),
    lesson('older', { dueAt: new Date(NOW - 9 * DAY).toISOString() }),
  ];
  const ids = latePassCandidates({ assignments, classId: 'c1', nowValue: NOW, studentId: 's1', uses: [{ assignmentId: 'used', status: 'redeemed' }, { assignmentId: 'older', status: 'reversed' }] })
    .map((entry) => entry.assignmentId);
  // Most recently due first; an undone use does not hide the work.
  assert.deepEqual(ids, ['closed', 'older']);
});

test('the open window reads in plain words, soonest first, and an ended or undone one is gone', () => {
  const windows = openLatePassWindows({
    uses: [
      { assignmentId: 'a', windowEndsAt: new Date(NOW + 5 * 3_600_000).toISOString() },
      { assignmentId: 'b', windowEndsAt: new Date(NOW - 1).toISOString() },
      { assignmentId: 'c', windowEndsAt: new Date(NOW + 20 * 3_600_000).toISOString(), status: 'reversed' },
    ],
    assignments: [{ id: 'a', title: 'Lesson 4.3' }],
    nowValue: NOW,
  });
  assert.deepEqual(windows.map((entry) => [entry.title, entry.hoursLeft, entry.endsWords]), [['Lesson 4.3', 5, 'Wed 3:00 pm']]);
});

test('a grant every student got says so, and four of them are one toast', () => {
  assert.equal(describeGrantSource(grant('l', 'latePass')), 'Given to every student');
  const messages = celebrationMessages(['a', 'b', 'c', 'd'].map((id) => grant(id, 'latePass'))).map((entry) => entry.message);
  assert.deepEqual(messages, ['⏰ You have 4 new Late Passes.']);
  assert.deepEqual(celebrationMessages([grant('a', 'latePass')]).map((entry) => entry.message), ['⏰ You have a new Late Pass. Every student got one.']);
  // Every other reward keeps a toast of its own, as before.
  const teacher = (id) => grant(id, 'practicePass', { source: { type: 'teacher' } });
  assert.equal(celebrationMessages([teacher('x'), teacher('y')]).length, 2);
});

test('a failure always says nothing was used', () => {
  assert.equal(latePassErrorMessage({ code: 'functions/unavailable' }), 'MathMaster could not be reached. Nothing was used. Try again.');
  assert.equal(latePassErrorMessage({ code: 'functions/failed-precondition', message: 'You have no Late Passes left.' }), 'You have no Late Passes left. Nothing was used.');
});

test('My Rewards shows the card only to a student holding a pass or with a window open, and loads the dialog on demand', () => {
  const source = executableSource(readFileSync(new URL('../../src/components/student/rewards/StudentRewardsCenter.jsx', import.meta.url), 'utf8'));
  assert.match(source, /const UseLatePassDialog = lazy\(\(\) => import\('\.\/UseLatePassDialog\.jsx'\)\);/);
  assert.doesNotMatch(source, /^import UseLatePassDialog/m);
  assert.match(source, /const showLatePass = Boolean\(latePass\) && \(\(wallet\.latePasses\?\.count \|\| 0\) > 0 \|\| latePassWindows\.length > 0\);/);
  assert.match(source, /\{showLatePass && \(\s*<LatePassCard/);
  // The uses are read once, not on every render of a caller that rebuilds `latePass`.
  assert.match(source, /useEffect\(\(\) => \{ if \(hasLatePass\) refreshLatePassUses\(\); \}, \[hasLatePass, refreshLatePassUses\]\);/);
  assert.match(source, /const refreshLatePassUses = useCallback\(\(\) => \{[\s\S]*?\}, \[\]\);/);
});

test('the dialog asks the server before it offers to spend, and holds a double press', () => {
  const source = executableSource(readFileSync(new URL('../../src/components/student/rewards/UseLatePassDialog.jsx', import.meta.url), 'utf8'));
  assert.match(source, /const result = await onCheck\(\{ assignmentId: selected\.assignmentId \}\);\s*setAnswer\(result\);\s*setStep\('confirm'\);/);
  assert.match(source, /if \(inFlight\.current \|\| !chosen \|\| !answer\?\.allowed\) return;\s*inFlight\.current = true;/);
  // No spend button on a refusal.
  assert.match(source, /\{answer\.allowed && \(\s*<button[^>]*onClick=\{use\}/);
});

test('App gives My Rewards the Late Pass, through the callables, from the student\'s own class', () => {
  const source = executableSource(readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8'));
  assert.match(source, /onCheck: \(\{ assignmentId \}\) => checkLatePassUseCallable\(\{ assignmentId \}\)/);
  assert.match(source, /onUse: \(\{ assignmentId \}\) => spendLatePassCallable\(\{ assignmentId \}\)/);
  assert.match(source, /loadUses: \(\) => loadMyLatePassUses\(\{ db, studentId: user\?\.id, classId: user\?\.classId \}\)/);
  assert.match(source, /<StudentRewardsCenter[\s\S]{0,600}latePass=\{studentLatePass\}/);
});
