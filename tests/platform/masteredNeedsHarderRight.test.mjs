/*
 * MASTERED NEEDS A HARDER QUESTION RIGHT (the owner, 2026-12-22), behind two
 * switches (functions/shared/learningDesignSwitches.mjs): the recording is on, the
 * rule is off.
 *
 * Off, and with only the recording on, everything a student, a teacher or the
 * server reads is what main 7410a50b033d gave, over a large table of answer
 * sequences through the real scorer. On, Mastered also needs a DOK-3 question
 * right; a skill already Mastered is kept until it slips.
 * The same through the real trigger: tests/integration/masteredNeedsHarderRight.test.mjs.
 */
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';

import {
  CALCULATOR_TECHNIQUES, MASTERED_NEEDS_HARDER_RIGHT, RECORD_RIGHT_BY_DOK, masteredNeedsHarderRightOn, recordRightByDokOn,
} from '../../functions/shared/learningDesignSwitches.mjs';
import { SKILL, answer, answerSequences, digestOf, loadReaders, scoreSequence, screensOf } from './fixtures/masteryAnswerSequences.mjs';
import { planStudentChoiceMissRemoval } from '../../scripts/lib/pathChoiceMasteryRemoval.mjs';

// digestOf over answerSequences() on main 7410a50b033d. A deliberate change to scoring moves it: make it again on
// the main that change is based on, and say so. Never re-pin it to make this branch's own switches pass.
const DIGEST_ON_MAIN = '8e66709d5e5a29fcdd173cd93181a31cb1487755b1137f6ea1d5a9a97498e852';

const readers = await loadReaders((path) => import(`../../${path}`));
const sequences = answerSequences();

const set = ({ record, rule }) => {
  globalThis.__RECORD_RIGHT_BY_DOK__ = record;
  globalThis.__MASTERED_NEEDS_HARDER_RIGHT__ = rule;
};
const OFF = { record: false, rule: false };
const RECORD = { record: true, rule: false };
const ON = { record: true, rule: true };
afterEach(() => {
  delete globalThis.__RECORD_RIGHT_BY_DOK__;
  delete globalThis.__MASTERED_NEEDS_HARDER_RIGHT__;
});

const levels = (entries) => entries.map((entry) => `${entry.mastery.estimate} ${entry.mastery.status}`);
const right = (count, options = {}) => Array.from({ length: count }, () => options);
const events = (list, from = 0) => list.map((options, index) => answer(from + index, options));
const WRONG_DOK3 = { dok: 3, right: false };
const LIVE_WRONG = { role: 'liveChallenge', dok: null, right: false };
const SIX_THEN_WRONG_DOK3 = [...right(6), WRONG_DOK3];
const HONEST = [{ dok: 3 }, ...right(6), { right: false }];

/** An entry without what the recording adds. */
const withoutRecording = (entry) => {
  const { rightByDok, ...accumulator } = entry.accumulator;
  const questions = Object.fromEntries(Object.entries(entry.questions).map(([id, { d, ...row }]) => [id, row]));
  return { ...entry, accumulator, questions };
};

test('the recording ships ON and the rule OFF, the build reads the same constants, and the rule does nothing without the recording', async () => {
  assert.equal(RECORD_RIGHT_BY_DOK, true);
  assert.equal(MASTERED_NEEDS_HARDER_RIGHT, false);
  assert.equal(recordRightByDokOn(), true);
  assert.equal(masteredNeedsHarderRightOn(), false);
  const { default: config } = await import('../../vite.config.js');
  const { define } = await config({ command: 'build', mode: 'production' });
  assert.equal(define['globalThis.__RECORD_RIGHT_BY_DOK__'], JSON.stringify(RECORD_RIGHT_BY_DOK));
  assert.equal(define['globalThis.__MASTERED_NEEDS_HARDER_RIGHT__'], JSON.stringify(MASTERED_NEEDS_HARDER_RIGHT));
  assert.equal(define['globalThis.__CALCULATOR_TECHNIQUES__'], JSON.stringify(CALCULATOR_TECHNIQUES));

  set({ record: false, rule: true });
  assert.equal(masteredNeedsHarderRightOn(), false);
  assert.equal(digestOf(readers, sequences), DIGEST_ON_MAIN, 'the rule switch alone changes nothing');
});

test('OFF: every stored entry and every screen is byte for byte what main gives', () => {
  assert.ok(sequences.flat().length > 25_000);
  set(OFF);
  assert.equal(digestOf(readers, sequences), DIGEST_ON_MAIN);
});

test('RECORD ONLY, as shipped: the entry gains the count of right answers by DOK and nothing else, and no screen changes', () => {
  let counted = 0;
  sequences.forEach((sequence) => {
    set(OFF);
    const before = scoreSequence(readers, sequence).map((entry) => [entry, screensOf(readers, entry)]);
    set({}); // as shipped
    scoreSequence(readers, sequence).forEach((entry, index) => {
      assert.ok(entry.accumulator.rightByDok, 'the count is kept');
      assert.equal(JSON.stringify(withoutRecording(entry)), JSON.stringify(before[index][0]));
      assert.equal(JSON.stringify(screensOf(readers, entry)), JSON.stringify(before[index][1]));
      assert.equal(entry.accumulator.harderRight, undefined, 'no mark while the rule is off');
      if (Object.keys(entry.accumulator.rightByDok).length) counted += 1;
    });
  });
  assert.ok(counted > 20_000, `right answers were counted (${counted})`);
});

test('the count is the questions whose final attempt is right, by level', () => {
  set(RECORD);
  sequences.forEach((sequence) => {
    const [entry] = scoreSequence(readers, sequence).slice(-1);
    // Worked out from the events alone: the final attempt is the higher number, or a lower one later in time.
    const final = new Map();
    sequence.forEach((event) => {
      const q = event.questionSnapshot.questionInstanceId;
      const held = final.get(q);
      const n = event.performance.attemptNumber;
      const wins = !held || n > held.performance.attemptNumber
        || (n === held.performance.attemptNumber ? event.occurredAt >= held.occurredAt : event.occurredAt > held.occurredAt);
      if (wins) final.set(q, event);
    });
    const expected = {};
    final.forEach(({ questionSnapshot: { dok }, performance }) => {
      if (performance.isCorrect && dok) expected[dok] = (expected[dok] || 0) + 1;
    });
    assert.deepEqual(entry.accumulator.rightByDok, expected);
  });
});

test('ON, over the whole table: Mastered exactly when main says Mastered AND a DOK-3 question is right; every other level and every number is unchanged', () => {
  let withheld = 0;
  let mastered = 0;
  sequences.forEach((sequence) => {
    set(OFF);
    const before = scoreSequence(readers, sequence);
    set(ON);
    scoreSequence(readers, sequence).forEach((entry, index) => {
      const was = before[index].mastery;
      const hasRight = Object.entries(entry.accumulator.rightByDok).some(([dok, count]) => Number(dok) >= 3 && count > 0);
      const expected = was.status === 'Mastered' && !hasRight ? 'Secure' : was.status;
      assert.deepEqual(entry.mastery, { ...was, status: expected });
      const screens = screensOf(readers, entry);
      assert.equal(screens.shown.status, expected, 'the wheel');
      assert.equal(Boolean(screens.path?.mastered), expected === 'Mastered', 'the Path map');
      assert.equal(screens.topic, expected, 'the topic browser');
      assert.equal(screens.checklist.status, expected, 'the skill card');
      assert.equal(screens.checklist.items.every((item) => item.met), expected === 'Mastered', 'the ticks agree with the level');
      assert.equal(screens.history[SKILL][1] === 4, expected === 'Mastered', 'the weekly history');
      assert.equal(screens.goal[0], expected, 'goals');
      assert.equal(screens.paid.length === 1, expected === 'Mastered', 'Class Points');
      if (expected !== 'Mastered') assert.equal(screens.retentionDue, false, 'no 14, 30 or 60 day check');
      if (was.status !== expected) withheld += 1;
      if (expected === 'Mastered') mastered += 1;
    });
  });
  assert.ok(withheld > 200 && mastered > 2000, `both happen in the table (${withheld} withheld, ${mastered} Mastered)`);
});

test('six right at DOK 2, then ONE WRONG at DOK 3: Mastered today, Secure with the rule on, Mastered once a DOK-3 question is right', () => {
  assert.equal(levels(scoreSequence(readers, events(SIX_THEN_WRONG_DOK3))).at(-1), '86 Mastered');
  set(ON);
  const entries = scoreSequence(readers, events([...SIX_THEN_WRONG_DOK3, { dok: 3 }]));
  assert.deepEqual(levels(entries).slice(-3), ['100 Secure', '86 Secure', '88 Mastered']);
  assert.equal(entries.at(-2).masteredEvidence, undefined, 'nothing for a reward to pay on');
  assert.ok(entries.at(-1).masteredEvidence);
});

test('INTENDED: right at DOK 3, right, right, then a wrong Live Challenge answer is Mastered with the rule on too', () => {
  // The owner ruled on the harder question only. This student got it right; the fourth question need only be answered.
  const list = events([{ role: 'test', dok: 3 }, ...right(2, { role: 'test' }), LIVE_WRONG]);
  const today = levels(scoreSequence(readers, list));
  assert.equal(today.at(-1), '86 Mastered');
  set(ON);
  assert.deepEqual(levels(scoreSequence(readers, list)), today);
});

test('wrong then right at DOK 3 counts, right with a hint counts, and a right answer replaced by a wrong final attempt does not', () => {
  set(ON);
  const status = (list) => scoreSequence(readers, events(list)).at(-1).mastery.status;
  assert.equal(status([...right(6), { q: 'hard', dok: 3, right: false }, { q: 'hard', dok: 3, n: 2 }]), 'Mastered');
  assert.equal(status([...right(6), { dok: 3, help: true }]), 'Mastered');
  assert.equal(status([...right(7), { q: 'hard', dok: 3 }, { q: 'hard', dok: 3, right: false, n: 2 }]), 'Secure');
  assert.equal(status([...right(6), { dok: 3, modified: true }]), 'Mastered', 'a changed question counts as it does today');
});

for (const [when, earlier] of [['nothing recorded', OFF], ['the recording on first', RECORD]]) {
  test(`a skill already Mastered when the rule comes on is kept until it slips (${when})`, () => {
    const start = (list) => { set(earlier); return scoreSequence(readers, events(list)).at(-1); };
    const honest = start(HONEST);
    const byWrong = start(SIX_THEN_WRONG_DOK3);
    assert.deepEqual(levels([honest, byWrong]), ['88 Mastered', '86 Mastered']);

    set(ON);
    // Untouched since the switch: read as Mastered everywhere.
    [honest, byWrong].forEach((entry) => {
      const screens = screensOf(readers, entry);
      assert.equal(screens.shown.status, 'Mastered');
      assert.equal(screens.checklist.remaining, 0);
    });
    // The honest student is not lowered by getting the next one right.
    assert.equal(levels(scoreSequence(readers, events([{}], 20), honest)).at(-1), '89 Mastered');
    // The label earned by a wrong DOK-3 answer survives a right answer too; only a slip (or a rescoring) removes it...
    const later = scoreSequence(readers, events([{}, { right: false }, { right: false }, ...right(12)], 20), byWrong);
    assert.deepEqual(levels(later).slice(0, 3), ['88 Mastered', '78 Secure', '70 Secure']);
    assert.equal(later[0].accumulator.harderRight, 'kept');
    // ...and after that the new rule applies in full: back over 85%, and still Secure without a DOK-3 right.
    assert.equal(levels(later).at(-1), '86 Secure');
    assert.equal(levels(scoreSequence(readers, events([{ dok: 3 }], 50), later.at(-1))).at(-1), '87 Mastered');
  });
}

test('a skill not yet Mastered needs a DOK-3 right RECORDED: one from before the recording does not count, one recorded before the rule does', () => {
  const list = [{ dok: 3 }, ...right(2)];
  set(OFF);
  const unrecorded = scoreSequence(readers, events(list)).at(-1);
  set(RECORD);
  const recorded = scoreSequence(readers, events(list)).at(-1);
  set(ON);
  const next = (entry) => levels(scoreSequence(readers, events([{}], 20), entry)).at(-1);
  assert.equal(next(unrecorded), '100 Secure');
  assert.equal(next(recorded), '100 Mastered');
});

test('turning the switches off puts today\'s levels back at once, and on again counts from the rows', () => {
  set(ON);
  const withheld = scoreSequence(readers, events(SIX_THEN_WRONG_DOK3)).at(-1);
  const hard = scoreSequence(readers, events([...right(2), { dok: 3 }])).at(-1);
  set(OFF);
  assert.equal(screensOf(readers, withheld).shown.status, 'Mastered');
  const next = scoreSequence(readers, events([{ right: false }], 20), hard).at(-1);
  assert.deepEqual([next.accumulator.rightByDok, next.accumulator.harderRight], [undefined, undefined]);
  set(ON);
  // Another attempt at the same right DOK-3 question must not take away the count it already holds.
  const again = scoreSequence(readers, events([{ q: 'q2', dok: 3, n: 2 }], 30), next).at(-1);
  assert.deepEqual(again.accumulator.rightByDok, { 2: 2, 3: 1 });
});

test('the student\'s checklist: the new words only with the rule on, ticked by a right answer and never called wrong', () => {
  const line = (entry) => { const { label, met, progress } = screensOf(readers, entry).checklist.items.find((item) => item.key === 'dok3'); return [label, met, progress]; };
  const list = [{}, {}, WRONG_DOK3];
  assert.deepEqual(line(scoreSequence(readers, events(list)).at(-1)), ['Work a harder, multi-step question (DOK 3)', true, 'Hardest so far: DOK 3']);
  set(ON);
  const label = 'Get a harder, multi-step question right (DOK 3)';
  assert.deepEqual(line(scoreSequence(readers, events(list)).at(-1)), [label, false, 'Not yet']);
  assert.deepEqual(line(scoreSequence(readers, events([{}, {}, { dok: 3 }])).at(-1)), [label, true, 'Done']);
});

test('the operator tools do not hand Mastered back: the kept-evidence snapshot, the rescoring and the answer removal', () => {
  set(ON);
  const list = events(SIX_THEN_WRONG_DOK3);
  const { masteredEvidenceSnapshot, rescoreProfilesFromEvidence } = readers.scoring;
  const withheld = scoreSequence(readers, list).at(-1);
  assert.equal(masteredEvidenceSnapshot(withheld), null);
  // A rescoring applies the rule to the whole history, so it does remove a label a wrong DOK-3 answer earned.
  const rescored = rescoreProfilesFromEvidence(list.map((evidence) => ({ id: evidence.eventKey, evidence })), readers.helpers, { now: 1 });
  assert.equal(rescored[SKILL].mastery.status, 'Secure');

  // Taking one wrong DOK-2 answer out of a withheld record leaves it withheld; out of a kept one, kept.
  const list2 = events([...SIX_THEN_WRONG_DOK3, ...right(6), { right: false }]);
  const last = list2.at(-1).eventKey;
  const removeLast = (entry) => planStudentChoiceMissRemoval({
    studentId: 's', stored: { profiles: { [SKILL]: entry } }, helpers: readers.helpers, now: 1,
    events: list2.map((evidence) => ({ id: evidence.eventKey, evidence })),
    listed: [{ eventId: last, eventKey: last, applied: true }],
  }).document.profiles[SKILL];
  const start = scoreSequence(readers, list2).at(-1);
  assert.equal(start.mastery.status, 'Secure');
  const after = removeLast(start);
  assert.deepEqual([after.mastery.status, after.accumulator.harderRight, after.accumulator.rightByDok], ['Secure', 'required', { 2: 12 }]);
  set(OFF);
  const old = scoreSequence(readers, list2).at(-1);
  assert.equal(old.mastery.status, 'Mastered');
  set(ON);
  const kept = removeLast(old);
  assert.deepEqual([kept.mastery.status, kept.accumulator.harderRight], ['Mastered', 'kept']);
});
