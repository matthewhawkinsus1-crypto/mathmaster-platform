// A check that bans words in what a student is sent leaves out the values of
// session ids, and nothing else (tests/integration/support/wordsSentToStudent.mjs).
//
// testCycleFewerItems bans /fewer|reduc|accommodat|excus|support plan|skipp/i.
// A random session id, `9pi-sKiPP-…`, matched "skipp" and failed three tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sessionIdsIn, wordsSentToStudent } from '../integration/support/wordsSentToStudent.mjs';

const source = readFileSync(new URL('../integration/testCycleFewerItems.test.mjs', import.meta.url), 'utf8');
const NAMES_IT = new RegExp(source.match(/^const NAMES_IT = \/(.+)\/i;$/m)[1], 'i');
const ID = '9pi-sKiPP-x7Qm2LrT';
const card = (more = {}) => ({ stage: 'test', delivery: { questionCount: 20, examSessionId: ID }, test: { sessionId: ID, retestExamSessionId: null }, draftKey: `corrections:${ID}:q1`, ...more });

test('the words banned are the ones the file bans: none was taken off the list', () => {
  assert.equal(String(NAMES_IT), '/fewer|reduc|accommodat|excus|support plan|skipp/i');
});

test('the id that failed on draft #999 fails the bare check and passes this one', () => {
  assert.match(JSON.stringify(card()), NAMES_IT, 'the fault, as it was');
  assert.doesNotMatch(wordsSentToStudent(card()), NAMES_IT);
  assert.deepEqual(sessionIdsIn(card()), [ID]);
  // Out wherever it stands, also inside another string.
  assert.equal(wordsSentToStudent(card()).includes(ID), false);
});

test('a real banned word is still caught, wherever it is', () => {
  for (const [where, payload] of Object.entries({
    'a plain field': card({ note: 'You have fewer questions.' }),
    'each banned word': null,
    'beside the id in one string': card({ draftKey: `skipped:${ID}:q1` }),
    'a key name': card({ reducedItems: { questions: 20 } }),
    'the name of an id key': { accommodationSessionId: ID },
    'a nested list': card({ skills: [{ label: 'ok' }, { label: 'Excused from 5' }] }),
    'an id-like value under another key': card({ questionInstanceId: 'qi-skipp-123' }),
    'a number-bearing sentence': card({ message: 'Your support plan applies.' }),
  })) {
    if (payload) assert.match(wordsSentToStudent(payload), NAMES_IT, where);
  }
  for (const word of ['fewer', 'reduced', 'accommodation', 'excused', 'support plan', 'skipped', 'SKIPPED']) {
    assert.match(wordsSentToStudent(card({ message: `This is ${word}.` })), NAMES_IT, word);
  }
});

test('only strings under a key ending in "sessionId" are ids; an empty or missing one changes nothing', () => {
  assert.deepEqual(sessionIdsIn({ sessionId: 'a', examSessionId: 'b', deep: [{ retestExamSessionId: 'c' }], sessionIdea: 'skipp', session: 'skipp', id: 'skipp', sessionIds: ['skipp'], x: { sessionId: 7 }, y: { sessionId: '' }, z: { sessionId: null } }).sort(), ['a', 'b', 'c']);
  assert.equal(wordsSentToStudent({ a: 1 }), '{"a":1}');
  assert.equal(wordsSentToStudent(undefined), 'null');
  assert.equal(wordsSentToStudent(null), 'null');
});

test('an id that begins another, or needs escaping in JSON, is taken out whole', () => {
  const text = wordsSentToStudent({ sessionId: 'skipp', examSessionId: 'skipp-long', other: 'x"skipp' });
  assert.match(text, /"other":"x\\"/);
  assert.doesNotMatch(wordsSentToStudent({ sessionId: 'skipp', examSessionId: 'skipp-long' }), NAMES_IT);
  // The shorter one met first must not leave the rest of the longer one behind.
  assert.equal(wordsSentToStudent({ sessionId: 'x9', examSessionId: 'x9skipp' }), '{"sessionId":"","examSessionId":""}');
  assert.doesNotMatch(wordsSentToStudent({ sessionId: 'ski"pp\\excus' }), NAMES_IT);
});

test('the file checks what the student is sent through it, at all four places, and with its own list', () => {
  assert.match(source, /^import \{ wordsSentToStudent \} from '\.\/support\/wordsSentToStudent\.mjs';$/m);
  assert.equal((source.match(/assert\.doesNotMatch\(wordsSentToStudent\([^\n]+, NAMES_IT\);/g) || []).length, 3);
  assert.match(source, /const sessionWords = \(session\) => \{\n[^\n]+\n[^\n]+\n {2}return wordsSentToStudent\(rest\);\n\};/);
  assert.equal((source.match(/assert\.doesNotMatch\(sessionWords\(started\.session\), NAMES_IT\);/g) || []).length, 1);
  assert.equal((source.match(/NAMES_IT\)/g) || []).length, 4, 'four checks, as before');
  assert.doesNotMatch(source, /JSON\.stringify\([^\n]*NAMES_IT/, 'none left on the bare text');
});
