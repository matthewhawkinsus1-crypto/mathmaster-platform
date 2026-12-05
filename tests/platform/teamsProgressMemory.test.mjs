// "Up 4 since Monday", "Done since last time" and "Closes tomorrow" on the
// student's "My TEAMS grade" (owner 2026-12-04,
// docs/plans/2026-12-04-student-teams-gradebook-next.md, phase 5; question 19:
// kept on the device, nothing on the server).
//
//   src/platform/student/teamsProgressMemory.js   every rule, storage and clock handed in
//   src/platform/student/useTeamsProgress.js       reads and writes after drawing
//   src/components/student/MyTeamsGrade.jsx        the two lines, in the average's card
//   src/components/student/TeamsNextSteps.jsx      the chip on a step
//
// The answers are the server's own (tests/platform/fixtures/myTeamsSteps.mjs
// runs functions/shared/myTeamsGrades.mjs): Ada at 57, and the same class a
// day on with 1. Practice done, in TEAMS, and TEAMS read again at 64.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

import { normalizeMyTeamsGrades } from '../../src/platform/student/myTeamsGrades.js';
import { buildTeamsGradebook } from '../../src/platform/student/teamsGradebookModel.js';
import { TEAMS_PATH, buildTeamsNextSteps } from '../../src/platform/student/teamsNextStepsModel.js';
import {
  TEAMS_DONE_SHOWN,
  closingSoonWords, describeTeamsProgress, localDayKey, rememberTeamsProgress, teamsProgressKey, teamsProgressShown, teamsProgressSnapshot,
} from '../../src/platform/student/teamsProgressMemory.js';
import { TEAMS_STEPS_NAMES as NAMES, TEAMS_STEPS_NOW, buildMyTeamsStepsFixture } from './fixtures/myTeamsSteps.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const text = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const classOf = (payload) => normalizeMyTeamsGrades(payload).classes[0];
const BEFORE = () => classOf(buildMyTeamsStepsFixture());
const AFTER = () => classOf(buildMyTeamsStepsFixture({ later: true }));
const ADA = 'u-ada';
const PRACTICE_MOVE = 'assignment|a-lesson-1|practice';
const PRACTICE_GRADE = 'lesson|alg1-p1__a-lesson-1__practice';

// The student's own days: a Monday, and the Wednesday after it.
const MONDAY = new Date(2026, 10, 30, 15, 30);
const WEDNESDAY = new Date(2026, 11, 2, 11, 0);
const THURSDAY = new Date(2026, 11, 3, 8, 0);

// A browser's storage, in memory, counting what is written.
const memoryStorage = () => {
  const held = new Map();
  const storage = {
    writes: 0,
    getItem: (key) => (held.has(key) ? held.get(key) : null),
    setItem: (key, value) => { storage.writes += 1; held.set(key, String(value)); },
    keys: () => [...held.keys()],
    held,
  };
  return storage;
};
const look = (storage, classGrades, now, studentId = ADA) => rememberTeamsProgress({ studentId, classGrades, storage, now });
// An answer with one field changed, the way a later answer could differ.
const changed = (classGrades, change) => { const copy = structuredClone(classGrades); change(copy); return copy; };
// The step is gone from the list (its work is finished, or it closed).
const withoutStep = (classGrades, moveKey) => changed(classGrades, (copy) => {
  copy.next.moves = copy.next.moves.filter((move) => move.key !== moveKey);
});
const setScore = (classGrades, itemKey, score) => { classGrades.items.find((item) => item.key === itemKey).score = score; };

test('the fixture a day on is the server\'s own answer: Practice done, in TEAMS, average 64', () => {
  const [before, after] = [BEFORE(), AFTER()];
  assert.deepEqual([before.average, after.average], [57, 64]);
  assert.ok(Date.parse(after.asOf) > Date.parse(before.asOf), 'a later read');
  assert.ok(before.next.moves.some((move) => move.key === PRACTICE_MOVE));
  assert.ok(!after.next.moves.some((move) => move.key === PRACTICE_MOVE), 'the finished step is no longer listed');
  // The grade changed its key when it reached TEAMS; its name did not.
  assert.equal(after.items.find((item) => item.key === PRACTICE_GRADE), undefined);
  assert.equal(after.items.find((item) => item.name === NAMES.practice).score, 100);
});

test('a first visit says nothing, and the same read seen again says nothing', () => {
  const storage = memoryStorage();
  assert.deepEqual(look(storage, BEFORE(), MONDAY), { up: null, done: null });
  assert.equal(storage.writes, 1);
  assert.deepEqual(look(storage, BEFORE(), MONDAY), { up: null, done: null });
  assert.equal(storage.writes, 1, 'the same answer on the same day writes nothing');
  assert.deepEqual(look(storage, BEFORE(), WEDNESDAY), { up: null, done: null }, 'nor on a later day');
});

test('a higher average at a later read: up by that much, since the day the student last looked', () => {
  const storage = memoryStorage();
  look(storage, BEFORE(), MONDAY);
  const seen = look(storage, AFTER(), WEDNESDAY);
  assert.deepEqual(seen.up, { points: 7, line: 'Up 7 since Monday. Nice work.' });
  // Drawn again, or the page reloaded, that day: the same line, nothing new written.
  const writes = storage.writes;
  assert.deepEqual(look(storage, AFTER(), new Date(2026, 11, 2, 14, 0)), seen);
  assert.equal(storage.writes, writes);
  // The next day it is no longer news.
  assert.deepEqual(look(storage, AFTER(), THURSDAY), { up: null, done: null });
});

test('the day is said the way a student would say it', () => {
  const sinceFor = (lastLooked, now) => {
    const storage = memoryStorage();
    look(storage, BEFORE(), lastLooked);
    return look(storage, AFTER(), now).up.line;
  };
  assert.equal(sinceFor(new Date(2026, 11, 2, 8, 0), WEDNESDAY), 'Up 7 since earlier today. Nice work.');
  assert.equal(sinceFor(new Date(2026, 11, 1, 23, 50), WEDNESDAY), 'Up 7 since yesterday. Nice work.');
  assert.equal(sinceFor(new Date(2026, 10, 26, 9, 0), WEDNESDAY), 'Up 7 since Thursday. Nice work.');
  assert.equal(sinceFor(new Date(2026, 10, 25, 9, 0), WEDNESDAY), 'Up 7 since Nov 25. Nice work.', 'a week or more: the date');
  // The day is the last day the lower number was SEEN, not the first.
  const storage = memoryStorage();
  look(storage, BEFORE(), new Date(2026, 10, 25, 9, 0));
  look(storage, BEFORE(), MONDAY);
  assert.equal(look(storage, AFTER(), WEDNESDAY).up.line, 'Up 7 since Monday. Nice work.');
  // A part of a point is said as one decimal; a rise that rounds to nothing is not said.
  const half = memoryStorage();
  look(half, BEFORE(), MONDAY);
  assert.equal(look(half, changed(AFTER(), (copy) => { copy.average = 57.5; }), WEDNESDAY).up.line, 'Up 0.5 since Monday. Nice work.');
  const hair = memoryStorage();
  look(hair, BEFORE(), MONDAY);
  assert.equal(look(hair, changed(AFTER(), (copy) => { copy.average = 57.04; }), WEDNESDAY).up, null);
});

test('a lower or equal average says nothing about it, ever', () => {
  for (const average of [57, 56, 12, 0]) {
    const storage = memoryStorage();
    look(storage, BEFORE(), MONDAY);
    const seen = look(storage, changed(AFTER(), (copy) => { copy.average = average; }), WEDNESDAY);
    assert.equal(seen.up, null, `${average} after 57`);
    assert.doesNotMatch(JSON.stringify(seen), /down|lower|fell|drop/i);
  }
  // After a fall, the next rise is measured from the fall, not from before it.
  const storage = memoryStorage();
  look(storage, BEFORE(), MONDAY);
  look(storage, changed(AFTER(), (copy) => { copy.average = 50; }), new Date(2026, 11, 1, 9, 0));
  const third = changed(AFTER(), (copy) => { copy.average = 55; copy.asOf = new Date(Date.parse(copy.asOf) + 3600000).toISOString(); });
  assert.equal(look(storage, third, WEDNESDAY).up.line, 'Up 5 since yesterday. Nice work.');
});

test('only an earlier READ is compared: the same read, an older one, or one with no average says nothing', () => {
  // The same read with a different number (it cannot happen; it must not be news).
  const same = memoryStorage();
  look(same, BEFORE(), MONDAY);
  assert.equal(look(same, changed(BEFORE(), (copy) => { copy.average = 90; }), WEDNESDAY).up, null);
  // An answer older than the one remembered.
  const older = memoryStorage();
  look(older, changed(AFTER(), (copy) => { copy.average = 40; }), MONDAY);
  assert.equal(look(older, BEFORE(), WEDNESDAY).up, null);
  // TEAMS shows no average: nothing to compare, before or after.
  const none = memoryStorage();
  look(none, changed(BEFORE(), (copy) => { copy.average = null; }), MONDAY);
  assert.equal(look(none, AFTER(), WEDNESDAY).up, null);
  const gone = memoryStorage();
  look(gone, BEFORE(), MONDAY);
  assert.equal(look(gone, changed(AFTER(), (copy) => { copy.average = null; }), WEDNESDAY).up, null);
  // No read time: nothing is remembered at all.
  const undated = memoryStorage();
  assert.deepEqual(look(undated, changed(BEFORE(), (copy) => { copy.asOf = null; }), MONDAY), { up: null, done: null });
  assert.equal(undated.writes, 0);
});

test('"Hide grade" hides the average\'s line, on the card too', async () => {
  const storage = memoryStorage();
  look(storage, BEFORE(), MONDAY);
  const progress = look(storage, AFTER(), WEDNESDAY);
  assert.equal(teamsProgressShown(progress, { hidden: true }).up, null);
  assert.deepEqual(teamsProgressShown(progress, { hidden: false }), progress);
  assert.deepEqual(teamsProgressShown(null, { hidden: false }), { up: null, done: null });

  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: MyTeamsGrade } = await server.ssrLoadModule('/src/components/student/MyTeamsGrade.jsx');
    const grades = AFTER();
    const draw = (props) => renderToStaticMarkup(React.createElement(MyTeamsGrade, { gradebook: buildTeamsGradebook(grades, { now: WEDNESDAY }), classGrades: grades, ...props }));
    const shown = draw({ progress });
    assert.match(shown, /<p data-teams-up="true"[^>]*>Up 7 since Monday\. Nice work\.<\/p>/);
    assert.match(shown, new RegExp(`<p data-teams-done="true"[^>]*>Done since last time: ${NAMES.practice}</p>`));
    const hidden = draw({ progress, hidden: true });
    assert.doesNotMatch(hidden, /data-teams-up|Up 7|Nice work/);
    assert.match(hidden, /data-teams-done/, 'what was finished is not a number');
    // Nothing remembered: nothing drawn, not even an empty box.
    assert.doesNotMatch(draw({ progress: null }), /data-teams-progress/);
    assert.doesNotMatch(draw({ progress: { up: null, done: null } }), /data-teams-progress/);
  } finally {
    await server.close();
  }
});

test('another student on the same device, another class or another marking period sees nothing', () => {
  const storage = memoryStorage();
  look(storage, BEFORE(), MONDAY);
  assert.deepEqual(look(storage, AFTER(), WEDNESDAY, 'u-ben'), { up: null, done: null }, 'another student');
  assert.deepEqual(look(storage, changed(AFTER(), (copy) => { copy.classId = 'alg1-p2'; }), WEDNESDAY), { up: null, done: null }, 'another class');
  assert.deepEqual(look(storage, changed(AFTER(), (copy) => { copy.markingPeriod = '4'; }), WEDNESDAY), { up: null, done: null }, 'another marking period');
  // Ada's own record was not disturbed by any of them.
  assert.equal(look(storage, AFTER(), WEDNESDAY).up.line, 'Up 7 since Monday. Nice work.');
  assert.equal(storage.keys().length, 4);
  assert.ok(storage.keys().every((key) => key.startsWith('mm-teams-progress|')));
  assert.equal(teamsProgressKey({ studentId: ADA, classId: 'alg1-p1', markingPeriod: '3' }), 'mm-teams-progress|u-ada|alg1-p1|3');
  // Ids that hold the separator cannot be read as someone else's.
  assert.notEqual(teamsProgressKey({ studentId: 'a|b', classId: 'c', markingPeriod: '3' }), teamsProgressKey({ studentId: 'a', classId: 'b|c', markingPeriod: '3' }));
  // No student, class or marking period: nothing is kept, so nothing can cross.
  for (const [studentId, grades] of [['', BEFORE()], [null, BEFORE()], [ADA, changed(BEFORE(), (copy) => { copy.markingPeriod = null; })], [ADA, null]]) {
    const empty = memoryStorage();
    assert.deepEqual(rememberTeamsProgress({ studentId, classGrades: grades, storage: empty, now: MONDAY }), { up: null, done: null });
    assert.equal(empty.writes, 0);
  }
});

test('what is kept is numbers, dates and the titles of the class\'s work: no student', () => {
  const storage = memoryStorage();
  look(storage, BEFORE(), MONDAY);
  look(storage, AFTER(), WEDNESDAY);
  const [[key, value]] = [...storage.held];
  assert.equal(key, 'mm-teams-progress|u-ada|alg1-p1|3');
  assert.doesNotMatch(value, /u-ada|150001|Ada|Algebra/);
  const record = JSON.parse(value);
  assert.deepEqual(Object.keys(record).sort(), ['base', 'finished', 'listed', 'read', 'v']);
  assert.deepEqual(record.read, { asOf: AFTER().asOf, average: 64, on: '2026-12-02' });
  assert.deepEqual(record.base, { day: '2026-12-02', average: 57, since: '2026-11-30' });
  assert.deepEqual(Object.keys(record.listed).sort(), ['average', 'mark', 'projected', 'steps']);
  assert.deepEqual(record.finished, { day: '2026-12-02', steps: [{ key: PRACTICE_MOVE, label: NAMES.practice }] });
  const first = memoryStorage();
  look(first, BEFORE(), MONDAY);
  assert.deepEqual(JSON.parse([...first.held.values()][0]).listed.steps.find((step) => step.key === PRACTICE_MOVE), {
    key: PRACTICE_MOVE, label: NAMES.practice, raises: [{ key: PRACTICE_GRADE, name: NAMES.practice, score: 0 }],
  });
});

test('storage that is missing, throws or holds rubbish is harmless', () => {
  const quiet = { up: null, done: null };
  assert.deepEqual(rememberTeamsProgress({ studentId: ADA, classGrades: AFTER(), storage: null, now: WEDNESDAY }), quiet);
  assert.deepEqual(rememberTeamsProgress({ studentId: ADA, classGrades: AFTER(), now: WEDNESDAY }), quiet);
  const blocked = { getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('SecurityError'); } };
  assert.deepEqual(look(blocked, BEFORE(), MONDAY), quiet);
  assert.deepEqual(look(blocked, AFTER(), WEDNESDAY), quiet);
  // Full: it can be read, never written. Nothing is claimed and nothing throws.
  const full = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); } };
  assert.deepEqual(look(full, BEFORE(), MONDAY), quiet);
  assert.deepEqual(look(full, AFTER(), WEDNESDAY), quiet);
  // Rubbish, another version, or half a record: a first visit, not a comparison.
  for (const rubbish of ['{not json', '"text"', '[]', 'null', JSON.stringify({ v: 99, read: { asOf: BEFORE().asOf, average: 1, on: '2026-11-30' } }),
    JSON.stringify({ v: 1, read: { asOf: BEFORE().asOf, average: 'low', on: '2026-11-30' }, listed: { mark: 'x', steps: [{ key: PRACTICE_MOVE, raises: [{ key: PRACTICE_GRADE }] }] } })]) {
    const storage = memoryStorage();
    storage.held.set('mm-teams-progress|u-ada|alg1-p1|3', rubbish);
    assert.deepEqual(look(storage, AFTER(), WEDNESDAY), quiet, rubbish);
    assert.equal(look(storage, AFTER(), WEDNESDAY).up, null);
  }
});

test('a finished step is named when its grade rose: at the next read, and before TEAMS has it', () => {
  // A day on: the step is gone and its grade, now in TEAMS under another key, is 100.
  const storage = memoryStorage();
  look(storage, BEFORE(), MONDAY);
  assert.deepEqual(look(storage, AFTER(), WEDNESDAY).done, { labels: [NAMES.practice], more: 0, line: `Done since last time: ${NAMES.practice}` });
  // The same afternoon: MathMaster has the grade, TEAMS has not been read again.
  const sameRead = changed(withoutStep(BEFORE(), PRACTICE_MOVE), (copy) => { setScore(copy, PRACTICE_GRADE, 90); });
  const early = memoryStorage();
  look(early, BEFORE(), MONDAY);
  const seen = look(early, sameRead, new Date(2026, 10, 30, 16, 0));
  assert.equal(seen.done.line, `Done since last time: ${NAMES.practice}`);
  assert.equal(seen.up, null, 'TEAMS has not been read again: the average is not news');
  // Still said on a reload that day; not the next day; and not twice for one step.
  assert.equal(look(early, sameRead, new Date(2026, 10, 30, 18, 0)).done.line, seen.done.line);
  assert.equal(look(early, sameRead, new Date(2026, 11, 1, 9, 0)).done, null);
  assert.equal(look(early, AFTER(), WEDNESDAY).done, null, 'it was not listed last time, so it is not finished again');
});

test('a step that only vanished is not called done', () => {
  const doneAfter = (after) => {
    const storage = memoryStorage();
    look(storage, BEFORE(), MONDAY);
    return look(storage, after, WEDNESDAY).done;
  };
  // It closed undone: gone from the list, its grade no higher (nothing answered, or a 0).
  assert.equal(doneAfter(withoutStep(BEFORE(), PRACTICE_MOVE)), null, 'gone, grade unknown');
  assert.equal(doneAfter(changed(withoutStep(BEFORE(), PRACTICE_MOVE), (copy) => { setScore(copy, PRACTICE_GRADE, 0); })), null, 'gone, grade 0');
  // Its grade is no longer in the answer at all.
  assert.equal(doneAfter(changed(withoutStep(BEFORE(), PRACTICE_MOVE), (copy) => { copy.items = copy.items.filter((item) => item.key !== PRACTICE_GRADE); })), null);
  // Two grades with its name: which one is not known.
  assert.equal(doneAfter(changed(AFTER(), (copy) => { copy.items.push({ ...copy.items.find((item) => item.name === NAMES.practice), key: 'teams|x|PR2', score: 100 }); })), null);
  // Still listed, however much its grade rose: not finished.
  assert.equal(doneAfter(changed(BEFORE(), (copy) => { setScore(copy, PRACTICE_GRADE, 60); })), null);
  // The average, or the projected average, fell or went missing: nothing is celebrated.
  assert.equal(doneAfter(changed(AFTER(), (copy) => { copy.average = 56; })), null, 'the average fell');
  assert.equal(doneAfter(changed(AFTER(), (copy) => { copy.projected.value = 56; })), null, 'the projected average fell');
  assert.equal(doneAfter(changed(AFTER(), (copy) => { copy.projected.shown = false; })), null, 'the projected average is withheld');
  assert.equal(doneAfter(changed(AFTER(), (copy) => { copy.average = null; })), null, 'TEAMS shows no average now');
  // A make-up that raises two grades: one rose and the other FELL is not a clean finish.
  const MAKEUP = 'assignment|a-unit3-makeup|';
  const [T1, T2] = ['teams|15001/05|T1', 'teams|15001/05|T2'];
  assert.equal(doneAfter(changed(withoutStep(BEFORE(), MAKEUP), (copy) => { setScore(copy, T1, 70); setScore(copy, T2, 45); })), null);
  // One rose, the other held: finished, and named by the work, once.
  assert.deepEqual(doneAfter(changed(withoutStep(BEFORE(), MAKEUP), (copy) => { setScore(copy, T1, 70); })).labels, [NAMES.makeup]);
});

test('at most three finished steps are named, then "+N more"', () => {
  assert.equal(TEAMS_DONE_SHOWN, 3);
  const step = (index) => ({ key: `assignment|w${index}|`, kind: 'assignment', label: `Work ${index}`, open: { assignmentId: `w${index}` }, raises: [{ key: `g${index}`, name: `Work ${index}`, from: 0, to: 100, max: 100 }], gain: 1 });
  const grade = (index, score) => ({ key: `g${index}`, name: `Work ${index}`, score });
  const answer = (count, scores) => ({
    classId: 'c', markingPeriod: '2', asOf: scores ? '2026-12-02T12:00:00Z' : '2026-12-01T12:00:00Z', average: scores ? 70 : 60,
    projected: { shown: true, value: scores ? 70 : 60 }, next: { moves: scores ? [] : Array.from({ length: count }, (_, index) => step(index + 1)) },
    items: Array.from({ length: count }, (_, index) => grade(index + 1, scores ? 100 : null)),
  });
  const lineFor = (count) => {
    const storage = memoryStorage();
    look(storage, answer(count, false), MONDAY);
    return look(storage, answer(count, true), WEDNESDAY).done.line;
  };
  assert.equal(lineFor(2), 'Done since last time: Work 1, Work 2');
  assert.equal(lineFor(3), 'Done since last time: Work 1, Work 2, Work 3');
  assert.equal(lineFor(5), 'Done since last time: Work 1, Work 2, Work 3, +2 more');
});

test('"Closes today" and "Closes tomorrow", by the student\'s own calendar', () => {
  const now = new Date(2026, 11, 2, 23, 30); // late on the 2nd, where the student is
  assert.equal(closingSoonWords('2026-12-02', { now }), 'Closes today');
  assert.equal(closingSoonWords('2026-12-03', { now }), 'Closes tomorrow');
  assert.equal(closingSoonWords('2026-12-04', { now }), null);
  // Review of #688: a past day is said plainly, never as "Closes Dec 1".
  assert.equal(closingSoonWords('2026-12-01', { now }), 'Past due', 'already past');
  assert.equal(closingSoonWords(null, { now }), null);
  assert.equal(closingSoonWords('soon', { now }), null);
  // Across a month, a year and a clock change.
  assert.equal(closingSoonWords('2027-01-01', { now: new Date(2026, 11, 31, 9, 0) }), 'Closes tomorrow');
  assert.equal(closingSoonWords('2027-03-14', { now: new Date(2027, 2, 13, 23, 59) }), 'Closes tomorrow');
  assert.equal(closingSoonWords('2026-11-01', { now: new Date(2026, 10, 1, 0, 5) }), 'Closes today');
  assert.equal(localDayKey(new Date(2026, 0, 5, 0, 0)), '2026-01-05');
});

test('a step that closes today or tomorrow carries the chip in every order, and the order is the server\'s', async () => {
  const grades = BEFORE();
  // The fixture's exit ticket closes the day after its "now"; its Practice the day after that.
  const exitTicket = grades.next.moves.find((move) => move.label === NAMES.exitTicket);
  const practice = grades.next.moves.find((move) => move.label === NAMES.practice);
  const day = (key, hour = 9) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d, hour); };
  const dayBefore = (key) => { const at = day(key); at.setDate(at.getDate() - 1); return at; };
  const cases = [
    [dayBefore(exitTicket.closes), { [NAMES.exitTicket]: 'Closes tomorrow' }],
    [day(exitTicket.closes, 22), { [NAMES.exitTicket]: 'Closes today', [NAMES.practice]: 'Closes tomorrow' }],
    // (A day already gone is said plainly: review of #688.)
    [day(practice.closes), { [NAMES.exitTicket]: 'Past due', [NAMES.practice]: 'Closes today' }],
  ];
  for (const [now, expected] of cases) {
    const steps = buildTeamsNextSteps(grades, { now });
    for (const pathId of Object.values(TEAMS_PATH)) {
      const ordered = steps.stepsFor(pathId);
      assert.deepEqual(Object.fromEntries(ordered.filter((step) => step.urgentLabel).map((step) => [step.label, step.urgentLabel])), expected, `${pathId} on ${localDayKey(now)}`);
      // The chip moves nothing: the order is the server's list for that path.
      assert.deepEqual(ordered.map((step) => step.key), grades.next.paths[pathId]);
    }
  }
  assert.ok(new Date(TEAMS_STEPS_NOW) < day(practice.closes), 'the fixture has not closed');

  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: TeamsNextSteps } = await server.ssrLoadModule('/src/components/student/TeamsNextSteps.jsx');
    const markup = renderToStaticMarkup(React.createElement(TeamsNextSteps, { steps: buildTeamsNextSteps(grades, { now: dayBefore(exitTicket.closes) }), onAction: () => {} }));
    const chips = [...markup.matchAll(/<span data-teams-step-urgent="true"[^>]*>([^<]*)<\/span>/g)].map((match) => match[1]);
    assert.deepEqual(chips, ['Closes tomorrow']);
    const card = text(markup.slice(markup.indexOf(`<article data-teams-step="${exitTicket.key}"`)).split('</article>')[0]);
    assert.match(card, /Closes tomorrow Quick /, 'the chip, then how long it takes');
    assert.equal([...card.matchAll(/Closes/g)].length, 1, 'the date is not said as well');
    // A step that closes later keeps its date and has no chip.
    const later = text(markup.slice(markup.indexOf(`<article data-teams-step="${practice.key}"`)).split('</article>')[0]);
    assert.match(later, /Medium · Closes \w{3}, \w{3} \d+/);
  } finally {
    await server.close();
  }
});

test('the memory is read and written after drawing, by the hook, and nowhere else', () => {
  const hook = executableSource(read('src/platform/student/useTeamsProgress.js'));
  // In an effect: drawing the card never touches storage.
  assert.match(hook, /useEffect\(\(\) => \{\s*if \(!studentId \|\| !classGrades\) return;\s*setHeld\(\{ studentId, classGrades, progress: rememberTeamsProgress\(\{ studentId, classGrades, storage: deviceStorage\(\), now: new Date\(\) \}\) \}\);\s*\}, \[studentId, classGrades\]\);/);
  // What is returned is for the student and the answer on screen, never the last one's.
  assert.match(hook, /return held && held\.studentId === studentId && held\.classGrades === classGrades \? held\.progress : null;/);
  assert.match(hook, /try \{ return window\.localStorage; \} catch \{ return null; \}/);
  // The rules hold no storage or clock of their own, and nothing is sent anywhere.
  const rules = executableSource(read('src/platform/student/teamsProgressMemory.js'));
  assert.doesNotMatch(rules, /localStorage|sessionStorage|window\.|document\.|Date\.now\(\)|fetch\(|firebase|firestore|httpsCallable/i);
  assert.doesNotMatch(rules, /^import /m, 'it loads nothing');
  // The Grades screen hands the signed-in student and the class on screen to it.
  const center = executableSource(read('src/components/student/StudentGradeCenter.jsx'));
  assert.match(center, /const progress = useTeamsProgress\(\{ studentId, classGrades: shown \}\);/);
  assert.match(center, /<TeamsGrades teams=\{teams\} hidden=\{hidden\} onAction=\{openTeamsWork\} studentId=\{studentId\} \/>/);
  assert.match(center, /classGrades=\{shown\}\s*progress=\{progress\}/);
  // The card draws what it is handed, through the one rule about "Hide grade".
  const card = executableSource(read('src/components/student/MyTeamsGrade.jsx'));
  assert.match(card, /const news = teamsProgressShown\(progress, \{ hidden \}\);/);
  assert.match(card, /\{news\.up && <p data-teams-up[^>]*>\{news\.up\.line\}<\/p>\}/);
  assert.match(card, /\{news\.done && <p data-teams-done[^>]*>\{news\.done\.line\}<\/p>\}/);
  assert.doesNotMatch(card, /localStorage/);
});

test('describeTeamsProgress reads and writes nothing, and a snapshot is whole or absent', () => {
  const first = describeTeamsProgress(null, BEFORE(), { now: MONDAY });
  assert.deepEqual([first.up, first.done], [null, null]);
  const second = describeTeamsProgress(first.memory, AFTER(), { now: WEDNESDAY });
  assert.equal(second.up.points, 7);
  assert.equal(JSON.stringify(first.memory), JSON.stringify(describeTeamsProgress(null, BEFORE(), { now: MONDAY }).memory), 'the same in, the same out');
  assert.equal(teamsProgressSnapshot(null), null);
  assert.equal(teamsProgressSnapshot({ classId: 'c', asOf: 'not a time' }), null);
  // A step with a grade whose score is unknown is not remembered in part.
  const partial = changed(BEFORE(), (copy) => { copy.next.moves[0].raises[0].from = null; copy.items = []; });
  assert.ok(!teamsProgressSnapshot(partial).steps.some((step) => step.key === partial.next.moves[0].key));
});

test('what was said today stays said when TEAMS is read again, or another step changes, later that day', () => {
  const later = (hours, change = () => {}) => changed(AFTER(), (copy) => { copy.asOf = new Date(Date.parse(copy.asOf) + hours * 3600000).toISOString(); change(copy); });
  const storage = memoryStorage();
  look(storage, BEFORE(), MONDAY);
  const first = look(storage, AFTER(), WEDNESDAY);
  assert.equal(first.up.line, 'Up 7 since Monday. Nice work.');
  assert.equal(first.done.line, `Done since last time: ${NAMES.practice}`);
  // TEAMS is read again that afternoon and nothing else changed: both lines stand.
  assert.deepEqual(look(storage, later(2), new Date(2026, 11, 2, 13, 0)), first);
  // Another step's grade moves (the make-up raised the test, and is still listed): still both.
  const moved = later(2, (copy) => { setScore(copy, 'teams|15001/05|T1', 45); });
  assert.deepEqual(look(storage, moved, new Date(2026, 11, 2, 14, 0)).done, first.done);
  // A further rise that day is measured from the same Monday, and a second finished step joins the first.
  const more = later(3, (copy) => {
    copy.average = 66;
    copy.projected.value = 66;
    copy.next.moves = copy.next.moves.filter((move) => move.label !== NAMES.exitTicket);
    copy.items.find((item) => item.name === NAMES.exitTicket).score = 80;
  });
  const third = look(storage, more, new Date(2026, 11, 2, 15, 0));
  assert.equal(third.up.line, 'Up 9 since Monday. Nice work.');
  assert.equal(third.done.line, `Done since last time: ${NAMES.practice}, ${NAMES.exitTicket}`);
  // The average falls back below where the day began: nothing is celebrated any more.
  const fell = look(storage, later(4, (copy) => { copy.average = 56; copy.projected.value = 56; }), new Date(2026, 11, 2, 16, 0));
  assert.deepEqual(fell, { up: null, done: null });
  // The next day nothing of yesterday is said.
  const fresh = memoryStorage();
  look(fresh, BEFORE(), MONDAY);
  look(fresh, AFTER(), WEDNESDAY);
  assert.deepEqual(look(fresh, later(20), THURSDAY), { up: null, done: null });
  // A step said done that is listed again is no longer said.
  const back = memoryStorage();
  look(back, BEFORE(), MONDAY);
  look(back, AFTER(), WEDNESDAY);
  const relisted = later(2, (copy) => { copy.next.moves.push(BEFORE().next.moves.find((move) => move.label === NAMES.practice)); });
  assert.equal(look(back, relisted, new Date(2026, 11, 2, 13, 0)).done, null);
});

/* ───────────── a shared Chromebook (review of #688, 2026-12-04) ───────────── */

test('signing out clears every student\'s TEAMS progress record from the device, and nothing else', async () => {
  const { clearTeamsProgressRecords, TEAMS_PROGRESS_STORAGE_PREFIX } = await import('../../src/auth/deviceProgressStorage.js');
  const store = new Map([
    [teamsProgressKey({ studentId: 'u-ada', classId: 'c1', markingPeriod: 'MP2' }), '{}'],
    [teamsProgressKey({ studentId: 'u-ben', classId: 'c1', markingPeriod: 'MP2' }), '{}'],
    ['mathmaster.theme', 'dark'],
  ]);
  const storage = {
    get length() { return store.size; },
    key: (index) => [...store.keys()][index] ?? null,
    removeItem: (key) => store.delete(key),
  };
  assert.ok(teamsProgressKey({ studentId: 'u', classId: 'c', markingPeriod: 'm' }).startsWith(TEAMS_PROGRESS_STORAGE_PREFIX), 'the records are under the prefix sign-out clears');
  assert.equal(clearTeamsProgressRecords({ storage }), 2);
  assert.deepEqual([...store.keys()], ['mathmaster.theme'], 'a device setting is not a student\'s record');
  assert.equal(clearTeamsProgressRecords({ storage: null }), 0, 'no storage: nothing to do');
  assert.equal(clearTeamsProgressRecords({ storage: { get length() { throw new Error('blocked'); } } }), 0, 'never throws');
  // Every way a session ends clears it: signing out, and the auth listener
  // when the account goes or another replaces it.
  const service = executableSource(readFileSync('src/auth/authService.js', 'utf8'));
  assert.match(service, /export async function signOutSession\(\) \{[^}]*clearTeamsProgressRecords\(\);[^}]*await signOut\(auth\);/);
  const provider = executableSource(readFileSync('src/auth/AuthProvider.jsx', 'utf8'));
  assert.match(provider, /if \(!firebaseUser\) \{[^}]*clearTeamsProgressRecords\(\);[^}]*status: 'signedOut'/);
  assert.match(provider, /sessionUidRef\.current !== firebaseUser\.uid\) \{[^}]*clearTeamsProgressRecords\(\);/);
});
