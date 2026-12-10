/*
 * THE STUDENT'S OWN TEAMS GRADES: WHAT THE SCREENS ARE HANDED.
 *
 * getMyTeamsGrades is built in another change; the screens are built against
 * its contract (tests/platform/fixtures/myTeamsGrades.mjs). These pin the one
 * boundary between them (src/platform/student/myTeamsGrades.js,
 * useMyTeamsGrades.js, src/services/myTeamsGradesService.js):
 *
 *   the answer is read, never recomputed: what the server sent is what a
 *     screen gets, and what it did not send stays missing;
 *   a reopen is said in the owner's words, with its end date, and is never
 *     offered for a grade it cannot raise;
 *   nothing is shown, and nothing is asked for, until the callable is wired;
 *   one student's answer is never handed to the next student.
 *
 * Dates are compared with the app's own formatter, so nothing here pins a
 * clock: the suite runs in UTC (CI) and America/Chicago (the school).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  TEAMS_ITEM_STATUS,
  TEAMS_SEND_STATUS,
  describeReopenedWork,
  normalizeMyTeamsGrades,
  normalizeMyTeamsItem,
  nothingToShowReason,
  reopenedOfferFor,
  reopenedWorkByAssignment,
  replaceMyTeamsItem,
} from '../../src/platform/student/myTeamsGrades.js';
import {
  myTeamsGradesState,
  requestMyTeamsGrades,
  requestMyTeamsSend,
  requestMyTeamsWhatIf,
  resetMyTeamsGrades,
  subscribeMyTeamsGrades,
} from '../../src/platform/student/useMyTeamsGrades.js';
import { formatWhenDate, formatWhenDateTime } from '../../src/platform/student/studentWhen.js';
import { MY_TEAMS_STATUS } from '../../functions/shared/myTeamsGrades.mjs';
import {
  TEAMS_FIXTURE_NEEDS_REVIEW,
  TEAMS_FIXTURE_NOT_LINKED,
  TEAMS_FIXTURE_NOW,
  TEAMS_FIXTURE_REFUSAL,
  buildEmptyTeamsClassFixture,
  buildMyTeamsGradesFixture,
  buildNothingToShowFixture,
  buildMyTeamsWhatIfFixture,
  buildRequestedTeamsItem,
} from './fixtures/myTeamsGrades.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const NOW = new Date(TEAMS_FIXTURE_NOW);

const byKey = (grades, key) => grades.classes[0].items.find((item) => item.key === key);

/* ---------------------------------------------------------------------------
 * The answer is read, never recomputed.
 * ------------------------------------------------------------------------- */

test('what the server sent is what a screen is handed: every number, status and link', () => {
  const sent = buildMyTeamsGradesFixture();
  const grades = normalizeMyTeamsGrades(sent);
  const [got] = grades.classes;
  const [was] = sent.classes;
  assert.equal(got.classId, was.classId);
  assert.equal(got.className, was.className);
  assert.equal(got.markingPeriod, '3');
  assert.equal(got.asOf, was.asOf);
  assert.equal(got.average, 68, 'TEAMS\'s own average, as sent');
  assert.deepEqual(got.projected, was.projected);
  assert.equal(got.whatIf, null, 'no what-if was asked');
  assert.equal(got.items.length, was.items.length);
  got.items.forEach((item, index) => {
    // Field for field what was sent: nothing reordered, rounded or filled in.
    assert.deepEqual(item, was.items[index], item.key);
  });
  // (Extra credit hides the projection this class shows, decision 15: its
  // status is met in its own class, teamsExtraCreditCard.test.mjs.)
  assert.deepEqual([...new Set(got.items.map((item) => item.status))].sort(), Object.values(TEAMS_ITEM_STATUS).filter((status) => status !== TEAMS_ITEM_STATUS.EXTRA_CREDIT).sort(), 'the fixture meets every status');
});

test('nothing to show is null, not an empty gradebook', () => {
  for (const nothing of [null, undefined, {}, { classes: [] }, { classes: 'x' }, { classes: [null, { className: 'No id' }] }, 'nope', 7]) {
    assert.equal(normalizeMyTeamsGrades(nothing), null);
  }
  // A class TEAMS was read for, with nothing graded yet, is something to show.
  const empty = normalizeMyTeamsGrades(buildEmptyTeamsClassFixture());
  assert.equal(empty.classes[0].average, null);
  assert.equal(empty.classes[0].projected.shown, false);
  assert.deepEqual(empty.classes[0].items, []);
});

test('a value the server did not send stays missing: never a zero, never a guess', () => {
  const grades = normalizeMyTeamsGrades({ classes: [{
    classId: 'c1',
    average: '68',
    projected: { value: 'x', shown: true },
    items: [
      { key: 'a', name: 'No numbers', score: undefined, impact: 'big', max: '100', status: 'somethingNew', counts: 'yes', whatIf: { min: 5 }, reopened: { capPercent: 50 }, makeup: { assignmentId: 'm1', kind: 'teleport' }, open: { section: 'dol' } },
      { key: 'b', name: 'A code', score: 'EX', impact: -3 },
      { key: '', name: 'No key' },
      { key: 'd' },
      null,
    ],
  }] });
  const [only] = grades.classes;
  assert.equal(only.average, null, 'a string is not an average');
  assert.deepEqual(only.projected, { value: null, shown: false, disclaimer: null }, 'no number, so nothing is shown whatever the flag says');
  assert.deepEqual(only.items.map((item) => item.key), ['a', 'b'], 'an item with no key or no name cannot be drawn');
  const [a, b] = only.items;
  assert.equal(a.score, null);
  assert.equal(a.max, null);
  assert.equal(a.impact, 0);
  assert.equal(a.status, null, 'a status this build does not know is not guessed at');
  assert.equal(a.counts, false);
  assert.equal(a.whatIf, null, 'half a range is no range');
  assert.equal(a.reopened, null, 'a reopen with no end date cannot be said');
  assert.equal(a.makeup, null, 'a make-up of an unknown kind is not offered');
  assert.equal(a.open, null, 'no assignment to open');
  assert.equal(a.category, null);
  assert.equal(b.score, 'EX', 'a code the teacher typed is kept as typed');
  assert.equal(b.impact, 0, 'an impact is never negative');
  assert.equal(b.source, 'mathmaster');
});

test('a projected number is shown only when the server says so and sent one', () => {
  const sent = buildMyTeamsGradesFixture();
  sent.classes[0].projected = { value: 61, shown: false, disclaimer: 'x' };
  assert.equal(normalizeMyTeamsGrades(sent).classes[0].projected.shown, false);
  sent.classes[0].projected = { value: null, shown: true, disclaimer: 'x' };
  assert.equal(normalizeMyTeamsGrades(sent).classes[0].projected.shown, false);
  sent.classes[0].projected = { value: 61, shown: true, disclaimer: 'x' };
  assert.equal(normalizeMyTeamsGrades(sent).classes[0].projected.shown, true);
});

test('the module works no grade out: it names no weight and does no arithmetic on a score', () => {
  const source = executableSource(read('src/platform/student/myTeamsGrades.js'));
  // No category weight, no averaging, no rounding of a score, no sum over items.
  assert.doesNotMatch(source, /\b(0\.6|0\.4|60|40)\b/);
  assert.doesNotMatch(source, /\.reduce\(/);
  assert.doesNotMatch(source, /score\s*[-+*/]|[-+*/]\s*score\b/);
  assert.equal([...source.matchAll(/Math\.\w+/g)].map((match) => match[0]).join(), 'Math.max,Math.round', 'only: an impact is never negative; a cap is said as a whole number');
});

/* ---------------------------------------------------------------------------
 * The reopen window.
 * ------------------------------------------------------------------------- */

test('a reopen is offered exactly where the server sent one: nothing here decides it again', () => {
  const grades = normalizeMyTeamsGrades(buildMyTeamsGradesFixture());
  const until = byKey(grades, 'col-test-1').reopened.until;
  // Below the cap, and missing (which counts as 0): offered.
  assert.deepEqual(reopenedOfferFor(byKey(grades, 'col-test-1')), { capPercent: 50, until });
  assert.deepEqual(reopenedOfferFor(byKey(grades, 'col-daily-4')), { capPercent: 50, until });
  // Not reopened by the server: nothing, whatever the score.
  assert.equal(reopenedOfferFor(byKey(grades, 'col-daily-2')), null);
  assert.equal(reopenedOfferFor(byKey(grades, 'col-daily-6')), null);
  // Which grades a reopen can raise is the server's to decide: whatever the
  // score, the offer is the one it sent.
  const reopened = { capPercent: 50, until };
  for (const score of [69, 50, 49, null, 'I']) assert.equal(reopenedOfferFor({ score, reopened }), reopened);
  assert.equal(reopenedOfferFor(null), null);
  assert.equal(reopenedOfferFor({ score: 10 }), null);
});

test('with the window closed nothing about a reopen is said anywhere', () => {
  const grades = normalizeMyTeamsGrades(buildMyTeamsGradesFixture({ reopenWindow: false }));
  assert.ok(grades.classes[0].items.every((item) => item.reopened === null && reopenedOfferFor(item) === null));
  assert.deepEqual(reopenedWorkByAssignment(grades), {});
  assert.equal(describeReopenedWork(null), null);
});

test('a reopen is said in the owner\'s words, with its end date, and never as a percentage or a penalty', () => {
  const grades = normalizeMyTeamsGrades(buildMyTeamsGradesFixture());
  const offer = reopenedOfferFor(byKey(grades, 'col-daily-4'));
  const words = describeReopenedWork(offer, { now: NOW });
  // The window's last day, as that day in any time zone.
  assert.equal(offer.until, '2026-12-11');
  const untilLabel = formatWhenDate(new Date(2026, 11, 11, 12), { now: NOW });
  assert.match(untilLabel, /^Fri, Dec 11$/);
  assert.equal(words.line, `Reopened: earn up to 50 until ${untilLabel}`);
  assert.equal(words.chip, 'Reopened');
  assert.equal(words.untilLabel, untilLabel);
  assert.equal(words.capPercent, 50);
  assert.equal(words.explanation, 'You can earn up to 50 on reopened work. Your higher grade counts, so trying again cannot lower it.');
  assert.doesNotMatch(`${words.chip} ${words.line} ${words.explanation}`, /%|percent|half|penalt|late work/i);
  // An instant says its day and its time, in the viewer's own zone.
  const instant = '2026-12-18T23:59:00-06:00';
  const timed = describeReopenedWork({ capPercent: 50, until: instant }, { now: NOW });
  assert.equal(timed.line, `Reopened: earn up to 50 until ${formatWhenDateTime(new Date(instant), { now: NOW })}`);
  assert.match(timed.line, /\d{1,2}:\d{2}\s[AP]M$/);
  // A cap is said as a whole number.
  assert.match(describeReopenedWork({ capPercent: 49.6, until: '2026-12-18' }, { now: NOW }).line, /^Reopened: earn up to 50 until /);
  // A date that cannot be read says nothing rather than "Invalid Date".
  assert.equal(describeReopenedWork({ capPercent: 50, until: 'soon' }), null);
});

test('a reopen whose last day has passed says nothing, even on a page read before it ended', () => {
  const grades = normalizeMyTeamsGrades(buildMyTeamsGradesFixture());
  const offer = reopenedOfferFor(byKey(grades, 'col-daily-4'));
  // Its last day, to the last minute, where the student is.
  assert.ok(describeReopenedWork(offer, { now: new Date(2026, 11, 11, 23, 59) }));
  assert.equal(describeReopenedWork(offer, { now: new Date(2026, 11, 12, 0, 0) }), null);
  assert.equal(describeReopenedWork(offer, { now: new Date(2027, 0, 4, 8, 0) }), null);
  // An instant ends at that instant.
  const instant = '2026-12-18T23:59:00-06:00';
  const end = new Date(instant).getTime();
  assert.ok(describeReopenedWork({ capPercent: 50, until: instant }, { now: new Date(end) }));
  assert.equal(describeReopenedWork({ capPercent: 50, until: instant }, { now: new Date(end + 1000) }), null);
  // So the list by assignment empties too: no screen is handed a line to draw.
  assert.deepEqual(Object.keys(reopenedWorkByAssignment(grades, { now: new Date(2026, 11, 11, 23, 59) })).sort(), ['a-slope-lesson', 'a-unit3-test']);
  assert.deepEqual(reopenedWorkByAssignment(grades, { now: new Date(2026, 11, 12, 0, 0) }), {});
});

test('the reopen offers are listed by the MathMaster assignment they open', () => {
  const grades = normalizeMyTeamsGrades(buildMyTeamsGradesFixture());
  const until = byKey(grades, 'col-test-1').reopened.until;
  // Each with its words ready to draw: a list prints `line` and nothing else.
  const words = describeReopenedWork({ capPercent: 50, until }, { now: NOW });
  assert.deepEqual(reopenedWorkByAssignment(grades, { now: NOW }), {
    'a-unit3-test': [{ section: null, itemKey: 'col-test-1', itemName: 'Unit 3 Test: Linear Functions', until, ...words }],
    'a-slope-lesson': [{ section: 'practice', itemKey: 'col-daily-4', itemName: '4. Practice: Slope from two points', until, ...words }],
  });
  assert.match(reopenedWorkByAssignment(grades, { now: NOW })['a-slope-lesson'][0].line, /^Reopened: earn up to 50 until Fri, Dec 11$/);
  assert.deepEqual(reopenedWorkByAssignment(null), {});
  // Reopened in TEAMS with no MathMaster work to open: nothing for a list to say.
  const paper = normalizeMyTeamsGrades({ classes: [{ classId: 'c', items: [{ key: 'k', name: 'Paper', status: 'missing', reopened: { capPercent: 50, until } }] }] });
  assert.deepEqual(reopenedWorkByAssignment(paper), {});
});

/* ---------------------------------------------------------------------------
 * Asking: once, for this student only, and not at all until it is wired.
 * ------------------------------------------------------------------------- */

const serviceFor = (answers) => {
  const calls = [];
  const module = {
    loadMyTeamsGrades: async () => { calls.push('grades'); return typeof answers.grades === 'function' ? answers.grades() : answers.grades; },
    loadMyTeamsWhatIf: async (request) => { calls.push(request); return answers.whatIf; },
  };
  const service = async () => module;
  return { service, calls };
};

test('one request per student, shared by every screen, and announced when it answers', async () => {
  resetMyTeamsGrades();
  const { service, calls } = serviceFor({ grades: buildMyTeamsGradesFixture() });
  let announced = 0;
  const unsubscribe = subscribeMyTeamsGrades(() => { announced += 1; });
  assert.deepEqual(myTeamsGradesState('s1'), { status: 'idle', grades: null, reason: null });
  const first = requestMyTeamsGrades('s1', { service });
  assert.equal(requestMyTeamsGrades('s1', { service }), first, 'a second screen shares the request');
  assert.equal(myTeamsGradesState('s1').status, 'loading');
  await first;
  assert.deepEqual(calls, ['grades']);
  const ready = myTeamsGradesState('s1');
  assert.equal(ready.status, 'ready');
  assert.equal(ready.grades.classes[0].average, 68);
  assert.equal(myTeamsGradesState('s1'), ready, 'the same object until something changes (useSyncExternalStore)');
  assert.ok(announced >= 2, 'asked, then answered');
  // Asking again keeps what is on screen until the fresh answer lands.
  const again = requestMyTeamsGrades('s1', { service, again: true });
  assert.equal(myTeamsGradesState('s1').status, 'ready');
  await again;
  assert.deepEqual(calls, ['grades', 'grades']);
  unsubscribe();
  resetMyTeamsGrades();
});

test('the next student on the same Chromebook is never handed the last one\'s grades', async () => {
  resetMyTeamsGrades();
  let release;
  const slow = new Promise((resolve) => { release = resolve; });
  const first = serviceFor({ grades: () => slow });
  const mine = requestMyTeamsGrades('s1', { service: first.service });
  // s1 signs out before the answer; s2 signs in.
  const second = serviceFor({ grades: null });
  const theirs = requestMyTeamsGrades('s2', { service: second.service });
  assert.deepEqual(myTeamsGradesState('s1'), { status: 'idle', grades: null, reason: null });
  release(buildMyTeamsGradesFixture());
  await Promise.all([mine, theirs]);
  assert.equal(myTeamsGradesState('s2').status, 'none', 's2 had nothing to show');
  assert.equal(myTeamsGradesState('s2').grades, null, 's1\'s late answer was dropped');
  assert.equal(myTeamsGradesState('s1').status, 'idle');
  assert.equal(myTeamsGradesState('').status, 'idle');
  assert.equal(await requestMyTeamsGrades('', { service: first.service }), undefined, 'nobody signed in: nothing is asked');
  resetMyTeamsGrades();
});

test('nothing to show: the server\'s own sentence is kept word for word, and no class is invented', async () => {
  const payload = buildNothingToShowFixture();
  assert.deepEqual(payload, { classes: [], reason: TEAMS_FIXTURE_NOT_LINKED });
  assert.equal(normalizeMyTeamsGrades(payload), null);
  assert.equal(nothingToShowReason(payload), 'Your class is not connected to TEAMS yet.');
  for (const none of [null, undefined, {}, { classes: [] }, { reason: '   ' }, { reason: 7 }]) assert.equal(nothingToShowReason(none), null);
  resetMyTeamsGrades();
  await requestMyTeamsGrades('s1', { service: async () => ({ loadMyTeamsGrades: async () => payload }) });
  assert.deepEqual(myTeamsGradesState('s1'), { status: 'none', grades: null, reason: TEAMS_FIXTURE_NOT_LINKED });
  // No answer at all (the switch off): nothing to say either.
  resetMyTeamsGrades();
  await requestMyTeamsGrades('s1', { service: async () => ({ loadMyTeamsGrades: async () => null }) });
  assert.deepEqual(myTeamsGradesState('s1'), { status: 'none', grades: null, reason: null });
  resetMyTeamsGrades();
});

test('every status the server can send is one the screens know', () => {
  assert.deepEqual(Object.values(TEAMS_ITEM_STATUS).sort(), Object.values(MY_TEAMS_STATUS).sort());
  const code = normalizeMyTeamsGrades(buildMyTeamsGradesFixture()).classes[0].items.find((item) => item.key === 'col-daily-11');
  assert.deepEqual([code.status, code.score], ['teacherCode', 'INC']);
});

test('a failed call is an error state, not a crash and not an empty gradebook', async () => {
  resetMyTeamsGrades();
  const warn = console.warn;
  console.warn = () => {};
  try {
    await requestMyTeamsGrades('s1', { service: async () => ({ loadMyTeamsGrades: async () => { throw new Error('unavailable'); } }) });
  } finally {
    console.warn = warn;
  }
  assert.deepEqual(myTeamsGradesState('s1'), { status: 'error', grades: null, reason: null });
  resetMyTeamsGrades();
});

test('a what-if sends the typed scores to the server and returns its answer, unchanged', async () => {
  const { service, calls } = serviceFor({ whatIf: buildMyTeamsWhatIfFixture({ average: 74 }) });
  const answer = await requestMyTeamsWhatIf({ classId: 'c-alg1-p1', scores: { 'col-daily-4': 90 } }, { service });
  assert.deepEqual(calls, [{ classId: 'c-alg1-p1', scores: { 'col-daily-4': 90 } }]);
  assert.deepEqual(answer.classes[0].whatIf, { average: 74, disclaimer: buildMyTeamsWhatIfFixture().classes[0].whatIf.disclaimer });
  assert.equal(answer.classes[0].average, 68, 'TEAMS\'s own average is still TEAMS\'s own');
});

/* ---------------------------------------------------------------------------
 * "Lock it in": asking for a grade to go first in the next TEAMS sync.
 * ------------------------------------------------------------------------- */

test('what the server says about sending a grade is handed on as it came, in each of its states', () => {
  const grades = normalizeMyTeamsGrades(buildMyTeamsGradesFixture());
  const sent = buildMyTeamsGradesFixture().classes[0].items;
  const raw = (key) => sent.find((item) => item.key === key).sendRequest;
  // Something to ask for; asked for; sent; cannot be asked for, with the server's reason.
  assert.deepEqual(byKey(grades, 'col-daily-7').sendRequest, { canRequest: true, status: 'none', requestedAt: null, sentAt: null, reason: null });
  assert.deepEqual(byKey(grades, 'col-daily-3').sendRequest, raw('col-daily-3'));
  assert.equal(byKey(grades, 'col-daily-3').sendRequest.status, TEAMS_SEND_STATUS.REQUESTED);
  assert.deepEqual(byKey(grades, 'col-daily-1').sendRequest, raw('col-daily-1'));
  assert.equal(byKey(grades, 'col-daily-1').sendRequest.status, TEAMS_SEND_STATUS.SENT);
  assert.equal(byKey(grades, 'col-daily-1').sendRequest.reason, null);
  assert.deepEqual(byKey(grades, 'col-daily-10').sendRequest, { canRequest: false, status: 'none', requestedAt: null, sentAt: null, reason: TEAMS_FIXTURE_NEEDS_REVIEW });
  // Every item of the fixture carries one, and each is the server's own.
  grades.classes[0].items.forEach((item) => assert.deepEqual(item.sendRequest, raw(item.key), item.key));

  // A server that does not send the field yet: null, and a screen draws nothing.
  const older = normalizeMyTeamsGrades(buildMyTeamsGradesFixture({ sendRequests: false }));
  assert.ok(older.classes[0].items.every((item) => item.sendRequest === null));
  // Only `true` can be asked for; an unknown status is "none"; a reason is never reworded.
  const odd = (sendRequest) => normalizeMyTeamsItem({ key: 'k', name: 'n', sendRequest }).sendRequest;
  assert.equal(odd({ canRequest: 'yes', status: 'none' }).canRequest, false);
  assert.equal(odd({ canRequest: 1, status: 'none' }).canRequest, false);
  assert.equal(odd({ canRequest: true, status: 'queued' }).status, 'none');
  assert.equal(odd({ status: 'none', reason: '  Ask Mr. Example.  ' }).reason, '  Ask Mr. Example.  ');
  assert.equal(odd({ status: 'none', reason: '   ' }).reason, null);
  assert.equal(odd({ status: 'none', reason: 7 }).reason, null);
  assert.equal(odd('requested'), null);
  // Nothing in the module decides whether there is something to send.
  const source = executableSource(read('src/platform/student/myTeamsGrades.js'));
  assert.match(source, /canRequest: value\.canRequest === true,/);
  assert.equal([...source.matchAll(/canRequest/g)].length, 2, 'read once, written once');
});

test('an item the server sends back replaces the old one in place, and nothing else moves', () => {
  const grades = normalizeMyTeamsGrades(buildMyTeamsGradesFixture());
  const before = byKey(grades, 'col-daily-7');
  const newer = normalizeMyTeamsItem(buildRequestedTeamsItem(buildMyTeamsGradesFixture().classes[0].items.find((item) => item.key === 'col-daily-7')));
  const after = replaceMyTeamsItem(grades, 'c-alg1-p1', newer);
  assert.notEqual(after, grades);
  assert.deepEqual(after.classes[0].items.map((item) => item.key), grades.classes[0].items.map((item) => item.key), 'the same order');
  assert.equal(byKey(after, 'col-daily-7'), newer);
  assert.equal(byKey(after, 'col-daily-7').sendRequest.status, 'requested');
  after.classes[0].items.forEach((item, index) => { if (item.key !== 'col-daily-7') assert.equal(item, grades.classes[0].items[index]); });
  assert.equal(after.classes[0].average, 68);
  assert.equal(before.sendRequest.status, 'none', 'what was held is not changed in place');
  // Another class, an item that is not there, or nothing: the grades as they were.
  assert.equal(replaceMyTeamsItem(grades, 'c-other', newer), grades);
  assert.equal(replaceMyTeamsItem(grades, 'c-alg1-p1', { ...newer, key: 'col-nowhere' }), grades);
  assert.equal(replaceMyTeamsItem(grades, 'c-alg1-p1', null), grades);
  assert.equal(replaceMyTeamsItem(null, 'c-alg1-p1', newer), null);
  // Two classes that each hold a grade with that key: only the class named is touched.
  const both = { classes: [grades.classes[0], { ...grades.classes[0], classId: 'c-lab' }] };
  const inLab = replaceMyTeamsItem(both, 'c-lab', newer);
  assert.equal(inLab.classes[0], both.classes[0]);
  assert.equal(inLab.classes[1].items.find((item) => item.key === 'col-daily-7'), newer);
  assert.equal(inLab.classes[0].items.find((item) => item.key === 'col-daily-7').sendRequest.status, 'none');
});

const sendService = (answer) => {
  const calls = [];
  return {
    calls,
    service: async () => ({
      loadMyTeamsGrades: async () => buildMyTeamsGradesFixture(),
      requestMyTeamsSend: async (request) => { calls.push(request); return typeof answer === 'function' ? answer(request) : answer; },
    }),
  };
};
const quietly = async (run) => {
  const warn = console.warn;
  console.warn = () => {};
  try { return await run(); } finally { console.warn = warn; }
};

test('asking for a grade to be sent asks the server once, and puts its answer in place of the item for every screen', async () => {
  resetMyTeamsGrades();
  const requested = buildRequestedTeamsItem(buildMyTeamsGradesFixture().classes[0].items.find((item) => item.key === 'col-daily-7'));
  let release;
  const slow = new Promise((resolve) => { release = resolve; });
  const { service, calls } = sendService(() => slow);
  await requestMyTeamsGrades('s1', { service });
  let announced = 0;
  const unsubscribe = subscribeMyTeamsGrades(() => { announced += 1; });
  const first = requestMyTeamsSend('s1', { classId: 'c-alg1-p1', key: 'col-daily-7' }, { service });
  // A second press while the first is on its way: the same request, not another.
  assert.equal(requestMyTeamsSend('s1', { classId: 'c-alg1-p1', key: 'col-daily-7' }, { service }), first);
  release({ item: requested });
  const outcome = await first;
  assert.deepEqual(calls, [{ classId: 'c-alg1-p1', key: 'col-daily-7' }], 'exactly the class and the item, once');
  assert.equal(outcome.ok, true);
  assert.equal(outcome.refused, null);
  assert.equal(outcome.item.sendRequest.status, 'requested');
  // In place for every screen that reads the store, and announced.
  const held = myTeamsGradesState('s1').grades.classes[0].items.find((item) => item.key === 'col-daily-7');
  assert.equal(held, outcome.item);
  assert.equal(held.sendRequest.requestedAt, requested.sendRequest.requestedAt);
  assert.equal(announced, 1);
  assert.equal(myTeamsGradesState('s1').grades.classes[0].average, 68, 'no grade moved');
  // Done: a later press asks again (the server answers that it is already asked for).
  await requestMyTeamsSend('s1', { classId: 'c-alg1-p1', key: 'col-daily-7' }, { service: sendService({ item: requested }).service });
  unsubscribe();
  resetMyTeamsGrades();
});

test('a refusal is the server\'s own sentence; any other failure has no words of the server\'s; neither changes what is on screen', async () => {
  resetMyTeamsGrades();
  const refusing = sendService(() => { throw Object.assign(new Error(TEAMS_FIXTURE_REFUSAL), { code: 'functions/failed-precondition' }); });
  await requestMyTeamsGrades('s1', { service: refusing.service });
  const before = myTeamsGradesState('s1');
  assert.deepEqual(await requestMyTeamsSend('s1', { classId: 'c-alg1-p1', key: 'col-daily-7' }, { service: refusing.service }), { ok: false, item: null, refused: TEAMS_FIXTURE_REFUSAL });
  assert.equal(myTeamsGradesState('s1'), before, 'nothing replaced');
  // The bare code, as a test double or an older SDK names it.
  const bare = sendService(() => { throw Object.assign(new Error('Not yet.'), { code: 'failed-precondition' }); });
  assert.equal((await requestMyTeamsSend('s1', { classId: 'c-alg1-p1', key: 'col-daily-7' }, { service: bare.service })).refused, 'Not yet.');
  // Anything else (offline, an internal error): no server text is shown to a student.
  for (const code of ['functions/internal', 'functions/unavailable', undefined]) {
    const failing = sendService(() => { throw Object.assign(new Error('INTERNAL: stack trace'), { code }); });
    assert.deepEqual(await quietly(() => requestMyTeamsSend('s1', { classId: 'c-alg1-p1', key: 'col-daily-7' }, { service: failing.service })), { ok: false, item: null, refused: null }, String(code));
  }
  // The callable not wired (the service answers null), or an answer with no item: not ok, nothing replaced.
  assert.deepEqual(await requestMyTeamsSend('s1', { classId: 'c-alg1-p1', key: 'col-daily-7' }, { service: sendService(null).service }), { ok: false, item: null, refused: null });
  assert.deepEqual(await requestMyTeamsSend('s1', { classId: 'c-alg1-p1', key: 'col-daily-7' }, { service: sendService({}).service }), { ok: false, item: null, refused: null });
  assert.equal(myTeamsGradesState('s1'), before);
  // Nobody signed in, or nothing named: the server is not asked.
  const unasked = sendService({ item: null });
  assert.equal((await requestMyTeamsSend('', { classId: 'c-alg1-p1', key: 'col-daily-7' }, { service: unasked.service })).ok, false);
  assert.equal((await requestMyTeamsSend('s1', { classId: '', key: 'col-daily-7' }, { service: unasked.service })).ok, false);
  assert.equal((await requestMyTeamsSend('s1', { classId: 'c-alg1-p1' }, { service: unasked.service })).ok, false);
  assert.deepEqual(unasked.calls, []);
  resetMyTeamsGrades();
});

test('the answer for a student who has left is not put on the next student\'s screen', async () => {
  resetMyTeamsGrades();
  const requested = buildRequestedTeamsItem(buildMyTeamsGradesFixture().classes[0].items.find((item) => item.key === 'col-daily-7'));
  let release;
  const slow = new Promise((resolve) => { release = resolve; });
  const first = sendService(() => slow);
  await requestMyTeamsGrades('s1', { service: first.service });
  const mine = requestMyTeamsSend('s1', { classId: 'c-alg1-p1', key: 'col-daily-7' }, { service: first.service });
  // s1 signs out; s2, in the same class, signs in on the same Chromebook.
  await requestMyTeamsGrades('s2', { service: sendService(null).service });
  const theirs = myTeamsGradesState('s2');
  release({ item: requested });
  assert.equal((await mine).ok, true);
  assert.equal(myTeamsGradesState('s2'), theirs);
  assert.equal(myTeamsGradesState('s2').grades.classes[0].items.find((item) => item.key === 'col-daily-7').sendRequest.status, 'none');
  resetMyTeamsGrades();
});

test('asking the server is behind one switch, and every call obeys it', () => {
  const service = executableSource(read('src/services/myTeamsGradesService.js'));
  // One switch, a plain true or false (which, is the change that turns the card on).
  assert.equal([...service.matchAll(/^export const MY_TEAMS_GRADES_WIRED = (true|false);$/gm)].length, 1);
  // (Off, nothing is asked: the return comes before the call. The call's own `.catch` is the district's answer, tested below.)
  assert.match(service, /if \(!MY_TEAMS_GRADES_WIRED\) return null;\s*const response = await httpsCallable\(functions, 'getMyTeamsGrades'\)\(payload\)/);
  // One callable for the grades and for a what-if, and one for "lock it in": behind the same switch.
  assert.equal([...service.matchAll(/httpsCallable\(/g)].length, 2);
  assert.match(service, /export const requestMyTeamsSend = async \(\{ classId, key \}\) => \{\s*if \(!MY_TEAMS_GRADES_WIRED\) return null;\s*const response = await httpsCallable\(functions, 'requestMyTeamsSend'\)\(\{ classId, key \}\);\s*return response\?\.data \|\| null;\s*\};/);
  assert.equal([...service.matchAll(/MY_TEAMS_GRADES_WIRED\) return null;/g)].length, 2);
  assert.match(service, /export const loadMyTeamsGrades = \(\) => call\(\{\}\);/);
  // (A what-if also carries a score for a piece of work and the sandbox,
  // tests/platform/teamsNextStepsModel.test.mjs: still the one callable.)
  assert.match(service, /export const loadMyTeamsWhatIf = \(\{ classId, scores, moves, sandbox \}\) => call\(\{\s*whatIf: \{\s*classId,\s*scores: scores \|\| \{\},/);
  // The hook loads the service on demand, and is the screens' one way to it.
  const hook = executableSource(read('src/platform/student/useMyTeamsGrades.js'));
  assert.match(hook, /const defaultService = \(\) => import\('\.\.\/\.\.\/services\/myTeamsGradesService\.js'\);/);
  assert.doesNotMatch(hook, /^import [^;]*myTeamsGradesService[^;]*;$/m);
  assert.match(hook, /useSyncExternalStore\(subscribeMyTeamsGrades, snapshot, snapshot\)/);
  assert.match(hook, /if \(owner\) requestMyTeamsGrades\(owner, \{ service \}\);/);
});

// A DISTRICT WITH NO GRADEBOOK READ-BACK (priorities item 19): its
// `studentGradebookView` switch is off, the server refuses and says the
// refusal is the district's switch, and the student's screens draw exactly
// what they draw when there is nothing to show: MathMaster's own grades, no
// card, no "did not load", no gradebook's name
// (myTeamsGradeRender.test.mjs renders that state and finds no "TEAMS" in it).
test('a district without the student gradebook view: the server\'s refusal is "nothing to show", not a failure', async () => {
  const { districtFeatureOffIn, nothingWhenDistrictHasNone } = await import('../../src/services/districtFeatureRefusal.js');
  // What a callable's refusal looks like in the browser (functions/functionsCommon.js requireDistrictFeature).
  const refusal = Object.assign(new Error('This is not turned on for your district.'), { code: 'functions/failed-precondition', details: { districtFeatureOff: 'studentGradebookView' } });
  assert.equal(districtFeatureOffIn(refusal), 'studentGradebookView');
  for (const other of [null, new Error('x'), { code: 'functions/failed-precondition' }, { details: null }, { details: { districtFeatureOff: '' } }, { details: { districtFeatureOff: true } }]) {
    assert.equal(districtFeatureOffIn(other), null);
  }
  assert.equal(nothingWhenDistrictHasNone(null)(refusal), null);
  assert.deepEqual(nothingWhenDistrictHasNone({ classes: [] })(refusal), { classes: [] });
  const failure = Object.assign(new Error('internal'), { code: 'functions/internal' });
  assert.throws(() => nothingWhenDistrictHasNone(null)(failure), (error) => error === failure, 'any other failure is thrown on, unchanged');
  // A refusal that is the server's sentence about a student's own class is not the district's switch.
  const sentence = Object.assign(new Error('Ask your teacher.'), { code: 'functions/failed-precondition' });
  assert.throws(() => nothingWhenDistrictHasNone(null)(sentence), (error) => error === sentence);

  // The service answers the grades call through it…
  const service = executableSource(read('src/services/myTeamsGradesService.js'));
  assert.match(service, /import \{ nothingWhenDistrictHasNone \} from '\.\/districtFeatureRefusal\.js';/);
  assert.match(service, /const response = await httpsCallable\(functions, 'getMyTeamsGrades'\)\(payload\)\.catch\(nothingWhenDistrictHasNone\(null\)\);\s*return response\?\.data \|\| null;/);
  // …so through the screens' one boundary a refusing district is `none` with no sentence, which every screen draws as nothing…
  const asService = (outcome) => async () => ({ loadMyTeamsGrades: () => Promise.reject(outcome).catch(nothingWhenDistrictHasNone(null)).then((response) => response?.data || null) });
  resetMyTeamsGrades();
  await requestMyTeamsGrades('s1', { service: asService(refusal) });
  assert.deepEqual(myTeamsGradesState('s1'), { status: 'none', grades: null, reason: null });
  // …and a real failure is still the one quiet "did not load" line with Try again.
  resetMyTeamsGrades();
  const warn = console.warn;
  console.warn = () => {};
  try {
    await requestMyTeamsGrades('s1', { service: asService(failure) });
  } finally {
    console.warn = warn;
  }
  assert.equal(myTeamsGradesState('s1').status, 'error');
  resetMyTeamsGrades();
});
