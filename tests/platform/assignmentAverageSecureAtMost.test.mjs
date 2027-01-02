// THE ASSIGNMENT AVERAGE SHOWS SECURE AT MOST (the owner, "Yes to 167",
// 2026-12-22; docs/handoffs/lanes/mastered-needs-right.md), behind
// MASTERED_NEEDS_HARDER_RIGHT, OFF as shipped.
//
// Student screens show the better of two records: the evidence and the
// assignment average, which says Mastered at 90% from any number of questions.
// With the rule on, Mastered shows only when the evidence rule is met.
//
// What is held, over 600 made-up students with both records in every mix and
// every reader of the better of the two (fixtures/masteryTwoRecordStudents.mjs):
//   - OFF: byte for byte what main gives (the digest, made on main bbd2fce5a);
//   - ON: every reader says Mastered exactly when the evidence does; a skill
//     that was Mastered from the average alone is Secure; nothing else moves.
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { harderRightCount } from '../../functions/shared/masteryRule.mjs';
import { CODES, loadTwoRecordReaders, makeStudent, readersSay, twoRecordDigest, twoRecordStudents } from './fixtures/masteryTwoRecordStudents.mjs';
import { teksSkillId } from '../../src/platform/path/skillGraph.js';

const MAIN = '85063411808c352fe9db6a835a06c1b7c4644fb497ad922983d1865eb81eef58';
const readers = await loadTwoRecordReaders((path) => import(`../../${path}`));
const STUDENTS = twoRecordStudents();

const set = (record, rule) => {
  globalThis.__RECORD_RIGHT_BY_DOK__ = record;
  globalThis.__MASTERED_NEEDS_HARDER_RIGHT__ = rule;
};
const off = () => set(false, false); // after the readers have loaded
// As shipped: the recording on, the rule off.
const asShipped = () => { delete globalThis.__RECORD_RIGHT_BY_DOK__; delete globalThis.__MASTERED_NEEDS_HARDER_RIGHT__; };
afterEach(asShipped);
const say = (made, on) => { if (on) set(true, true); else off(); try { return readersSay(readers, made); } finally { off(); } };
const CODE = 'A.5A';
const item = (options = {}) => ({ code: CODE, dok: 2, tries: 1, ...options });
const times = (count, options) => Array.from({ length: count }, () => item(options));

test('OFF: every reader of the better of the two records says byte for byte what main says', () => {
  off();
  assert.equal(twoRecordDigest(readers, STUDENTS), MAIN);
});

test('the recording alone, or the rule without the recording, changes no reader', () => {
  const some = STUDENTS.slice(0, 120).map((spec) => makeStudent(readers, spec));
  const before = some.map((made) => say(made, false));
  for (const switches of [[true, false], [false, true]]) {
    set(...switches);
    assert.deepEqual(some.map((made) => readersSay(readers, made)), before);
  }
});

test('as shipped, with the recording on, every reader says what it says with it off, for every student', () => {
  let counted = 0;
  STUDENTS.forEach((spec) => {
    off();
    const before = readersSay(readers, makeStudent(readers, spec));
    asShipped();
    const made = makeStudent(readers, spec);
    assert.deepEqual(readersSay(readers, made), before, spec.id);
    if (JSON.stringify(made.serverProfiles).includes('"rightByDok":{"')) counted += 1;
  });
  assert.ok(counted > 100, `control: right answers were counted (${counted})`);
});

test('ON, over the whole table: Mastered shows exactly when the evidence rule is met; the average alone shows Secure; no score moves', () => {
  const seen = { kept: 0, dropped: 0, never: 0, ownAnswers: 0 };
  STUDENTS.forEach((spec) => {
    const made = makeStudent(readers, spec);
    const today = say(made, false);
    const now = say(made, true);
    Object.keys(today.wheel).forEach((code) => {
      const [was, wasStatus] = today.wheel[code];
      const [is, status] = now.wheel[code];
      const server = made.serverProfiles[code];
      let earned;
      if (server) earned = server.mastery.status === 'Mastered';
      else {
        const mine = spec.work.filter((entry) => entry.code === code);
        // Today's four parts met on the assignment answers themselves, and a DOK-3 one of them right.
        earned = today.card[code].masteredBy === 'evidence' && mine.some((entry) => entry.dok >= 3 && entry.tries > 0);
        if (earned) seen.ownAnswers += 1;
      }
      const where = `${spec.id} ${code}`;
      assert.equal(is, was, `${where}: the score`);
      assert.equal(status, earned ? 'Mastered' : (wasStatus === 'Mastered' ? 'Secure' : wasStatus), where);
      seen[earned ? 'kept' : wasStatus === 'Mastered' ? 'dropped' : 'never'] += 1;
      // One answer everywhere.
      const skill = teksSkillId(code);
      assert.equal(now.card[code].mastered, earned, `${where}: the card`);
      assert.equal(now.card[code].masteredBy === 'assignmentRecord', false, `${where}: never "Mastered in your assignment work"`);
      if (now.engine[skill]) {
        assert.equal(now.engine[skill].mastered, earned, `${where}: the Path engine`);
        assert.equal(now.engine[skill].status, status, `${where}: the Path engine's status`);
        assert.equal(now.engine[skill].mastery, today.engine[skill].mastery, `${where}: the Path's score`);
      } else {
        // Only modified answers: the engine has no row for the skill, off or on.
        assert.deepEqual([today.engine[skill], status], [undefined, 'Not Enough Evidence'], where);
      }
      assert.equal((now.buckets.mastered || []).includes(skill), earned && (today.buckets.mastered || []).includes(skill), `${where}: the map`);
      assert.equal(now.topics[code], status, `${where}: the topic list`);
      assert.equal(now.moved[code][1], status, `${where}: skills that moved`);
      assert.equal(Boolean(now.checks.scheduleReport?.[code] || now.checks[code]), earned && Boolean(today.checks.scheduleReport?.[code] || today.checks[code]), `${where}: the check schedule`);
      assert.equal(now.due[code], earned && today.due[code], `${where}: the retention check`);
    });
  });
  assert.ok(seen.kept > 100 && seen.dropped > 300 && seen.never > 100 && seen.ownAnswers > 3, JSON.stringify(seen));
});

test('ONE question right at DOK 2: Mastered on every screen today, Secure with the rule on, and the card then says what is left', () => {
  const made = makeStudent(readers, { work: [item()] });
  const today = say(made, false);
  assert.deepEqual([today.wheel[CODE], today.card[CODE].masteredBy], [[100, 'Mastered'], 'assignmentRecord']);
  const now = say(made, true);
  assert.deepEqual(now.wheel[CODE], [100, 'Secure']);
  assert.equal(now.card[CODE].mastered, false);
  assert.deepEqual(now.card[CODE].items.filter((entry) => !entry.met).map((entry) => entry.key), ['questions', 'independent', 'dok3']);
  assert.ok(!now.buckets.mastered.includes(teksSkillId(CODE)));
});

test('a skill the server has no record of is judged on its assignment answers by the same rule', () => {
  const only = (work) => say(makeStudent(readers, { work, inAssignmentOnly: true }), true);
  const wrong = only([...times(14), item({ dok: 3, tries: 0 })]);
  const right = only([...times(14), item({ dok: 3 })]);
  assert.deepEqual([wrong.wheel[CODE][1], wrong.alone[CODE][1]], ['Secure', 'Secure']);
  assert.deepEqual([right.wheel[CODE][1], right.alone[CODE][1]], ['Mastered', 'Mastered']);
  assert.equal(say(makeStudent(readers, { work: [...times(14), item({ dok: 3, tries: 0 })], inAssignmentOnly: true }), false).alone[CODE][1], 'Mastered', 'today a wrong one is enough');
});

test('a skill with an assignment record and no unified profile is told not Mastered, not left to the engine\'s own 0.9', () => {
  const legacy = { x: { mastery: 0.95, attempts: 1 }, y: { mastery: 0.6, attempts: 5 } };
  assert.equal('mastered' in readers.adapter.favourableMasteryBySkill({ legacy }).x, false);
  set(true, true);
  const on = readers.adapter.favourableMasteryBySkill({ legacy });
  assert.deepEqual([on.x.mastered, on.x.status, on.x.mastery], [false, 'Secure', 0.95]);
  assert.deepEqual(on.y, legacy.y);
  // One question at 95% beside weaker evidence: the higher number, and the evidence's own level.
  const both = readers.adapter.favourableMasteryBySkill({ legacy: { x: legacy.x }, unified: { x: { mastery: 0.75, attempts: 6, mastered: false, status: 'Secure' } } });
  assert.deepEqual([both.x.mastered, both.x.status, both.x.mastery], [false, 'Secure', 0.95]);
});

test('an old server record with no counts of its own keeps its Mastered: the assignment count is never laid over it', () => {
  const made = makeStudent(readers, { work: times(6) });
  made.serverProfiles = { [CODE]: {
    mastery: { estimate: 92, status: 'Mastered' }, dimensions: { eligibleGradeLevelEvents: 6, effectiveWeight: 6, independentSuccesses: 6, dokRepresented: [2, 3] },
  } };
  assert.deepEqual([say(made, false).wheel[CODE][1], say(made, true).wheel[CODE][1]], ['Mastered', 'Mastered']);
});

test('the average never lowers what the evidence earned, and still raises a lower level', () => {
  const made = makeStudent(readers, { work: times(5), path: [{ code: CODE, dok: 3, right: true }] });
  assert.equal(say(made, true).wheel[CODE][1], 'Mastered');
  const low = makeStudent(readers, { work: times(2), path: Array.from({ length: 6 }, () => ({ code: CODE, dok: 2, right: false })) });
  assert.equal(low.serverProfiles[CODE].mastery.status, 'Needs Attention');
  assert.equal(say(low, true).wheel[CODE][1], 'Secure');
  assert.equal(harderRightCount({ 3: 1, 2: 4 }), 1);
  assert.ok(CODES.includes(CODE));
});

test('a build made with the switch off keeps today\'s classifier alone; made with it on, the rule', async () => {
  const facts = { estimate: 86, eligibleEvents: 7, effectiveWeight: 7, independentSuccesses: 6, dokRepresented: [2, 3], rightByDok: { 2: 6 }, harderRight: 'required' };
  // vite.config.js writes the switch's value where the module reads it, before the module runs.
  set(false, false);
  const off = await import('../../functions/shared/masteryRule.mjs?built-off');
  set(true, true);
  const on = await import('../../functions/shared/masteryRule.mjs?built-on');
  assert.equal(on.classifyMasteryStatus(facts), 'Secure');
  assert.equal(off.classifyMasteryStatus(facts), 'Mastered', 'nothing of the rule is there to run');
});
