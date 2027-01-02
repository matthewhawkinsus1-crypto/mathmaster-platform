/*
 * MASTERED NEEDS A HARDER QUESTION RIGHT, THROUGH THE REAL TRIGGER.
 *
 *   firebase emulators:exec --only firestore --project mathmaster-harder-right \
 *     --config tests/browser/emulator/firebase.json \
 *     "node --import ./tests/integration/support/emulatorTransactions.mjs --test tests/integration/masteredNeedsHarderRight.test.mjs"
 * (`npm run test:challenge-finish` globs this folder and runs it too.)
 *
 * Each answer is a real evidence event in Firestore, delivered once to the real
 * updateMyMathPathMasteryFromEvidence. Read back: the stored mastery profile
 * and the weekly history. The rule itself, over a large table, is
 * tests/platform/masteredNeedsHarderRight.test.mjs.
 */
import test, { after, afterEach } from 'node:test';
import assert from 'node:assert/strict';

const { db, fns } = await import('./canonicalPersistenceHarness.mjs');
const { SKILL, answer } = await import('../platform/fixtures/masteryAnswerSequences.mjs');
const { buildChallengeEvidenceEvents } = await import('../../functions/shared/liveChallengeEvidence.mjs');

const PREFIX = 'harderright';
const used = new Set();
const set = (record, rule) => {
  globalThis.__RECORD_RIGHT_BY_DOK__ = record;
  globalThis.__MASTERED_NEEDS_HARDER_RIGHT__ = rule;
};
afterEach(() => {
  delete globalThis.__RECORD_RIGHT_BY_DOK__;
  delete globalThis.__MASTERED_NEEDS_HARDER_RIGHT__;
});
after(async () => {
  for (const id of used) {
    // eslint-disable-next-line no-await-in-loop
    await db.recursiveDelete(db.collection('grades').doc(id));
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(['studentMasteryProfiles', 'studentMasteryHistory'].map((name) => db.collection(name).doc(id).delete()));
    // eslint-disable-next-line no-await-in-loop
    const applied = await db.collection('masteryEvidenceApplications').where('studentId', '==', id).get();
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(applied.docs.map((entry) => entry.ref.delete()));
  }
});

const student = (name) => {
  const studentId = `${PREFIX}-${name}`;
  used.add(studentId);
  let index = 0;
  const deliver = async (event) => {
    const ref = db.collection('grades').doc(studentId).collection('evidenceEvents').doc(event.eventKey);
    await ref.set({ ...event, studentId, classId: `${PREFIX}-class` });
    await fns.updateMyMathPathMasteryFromEvidence.run({ params: { studentId, eventId: ref.id }, data: await ref.get() });
    const [profile, history] = await Promise.all(['studentMasteryProfiles', 'studentMasteryHistory'].map((name) => db.collection(name).doc(studentId).get()));
    const entry = profile.data().profiles[SKILL];
    const weeks = history.data().weeks;
    const week = weeks[Object.keys(weeks).sort().at(-1)].skills[SKILL];
    assert.equal(week[1] === 4, entry.mastery.status === 'Mastered', 'the weekly history agrees with the profile');
    return entry;
  };
  return {
    studentId,
    answers: async (list) => {
      let entry;
      const said = [];
      for (const options of list) {
        // eslint-disable-next-line no-await-in-loop
        entry = await deliver(answer(index, options));
        index += 1;
        said.push(`${entry.mastery.estimate} ${entry.mastery.status}`);
      }
      return { entry, said };
    },
    // The event the finished game writes, from its own builder.
    liveChallengeWrong: async () => {
      const [event] = buildChallengeEvidenceEvents({
        roomId: `${studentId}-room`, roundStandards: { 0: `texas:${SKILL}` },
        players: [{ studentId, joined: true, answeredRounds: [0], missedRounds: [0] }],
        occurredAt: answer(index).occurredAt,
      });
      const entry = await deliver(event);
      return `${entry.mastery.estimate} ${entry.mastery.status}`;
    },
  };
};

const SIX = Array.from({ length: 6 }, () => ({}));
const WRONG_DOK3 = { dok: 3, right: false };

test('six right at DOK 2 then one WRONG at DOK 3: with neither, Mastered with nothing new stored; as shipped (recording only), the same and the count; the rule on, Secure', async () => {
  set(false); // the rule is left as shipped: masteryRule.mjs asks for it as it loads
  const neither = await student('neither').answers([...SIX, WRONG_DOK3]);
  assert.deepEqual(neither.said.slice(-2), ['100 Secure', '86 Mastered']);
  assert.equal('rightByDok' in neither.entry.accumulator || 'harderRight' in neither.entry.accumulator, false);

  set();
  const recording = await student('recording').answers([...SIX, WRONG_DOK3]);
  assert.deepEqual(recording.said, neither.said);
  assert.equal('harderRight' in recording.entry.accumulator, false);
  assert.deepEqual(recording.entry.accumulator.rightByDok, { 2: 6 });

  set(true, true);
  const ruled = student('ruled');
  const first = await ruled.answers([...SIX, WRONG_DOK3]);
  assert.deepEqual(first.said.slice(-2), ['100 Secure', '86 Secure']);
  const then = await ruled.answers([{ dok: 3 }]);
  assert.deepEqual(then.said, ['88 Mastered']);
  assert.deepEqual(then.entry.accumulator.rightByDok, { 2: 6, 3: 1 });
});

test('INTENDED: right at DOK 3, right, right, then a wrong Live Challenge answer is Mastered with the rule on', async () => {
  set(true, true);
  const one = student('live');
  await one.answers([{ role: 'test', dok: 3 }, { role: 'test' }, { role: 'test' }]);
  assert.equal(await one.liveChallengeWrong(), '86 Mastered');
});

test('Mastered before the rule: the honest student keeps it on a right answer; the wrong-DOK-3 label survives until it slips, then needs a DOK-3 right', async () => {
  const honest = student('honest');
  assert.equal((await honest.answers([{ dok: 3 }, ...SIX, { right: false }])).said.at(-1), '88 Mastered');
  const label = student('label');
  assert.equal((await label.answers([...SIX, WRONG_DOK3])).said.at(-1), '86 Mastered');

  set(true, true);
  assert.deepEqual((await honest.answers([{}])).said, ['89 Mastered']);
  assert.deepEqual((await label.answers([{}, { right: false }])).said, ['88 Mastered', '78 Secure']);
  const back = await label.answers(Array.from({ length: 5 }, () => ({})));
  assert.equal(back.said.at(-1), '86 Secure');
  assert.deepEqual((await label.answers([{ dok: 3 }])).said, ['87 Mastered']);
});
