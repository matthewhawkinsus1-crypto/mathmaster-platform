// MY MATH PATH KEEPS WHAT A STUDENT TYPED (chromebook-day review, finding 3).
//
// An ordinary Path question's boxes lived only in the page: a refresh or "Back
// to My Math Path" emptied them, under "Your work so far is saved." Held here:
// the kept copy comes back after a reload, belongs to one question given to one
// student, keeps nothing that is not an entry, goes when the question closes,
// and is wired into the student's session and not into Demo Experience, whose
// questions have the same ids every time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource } from './helpers/sourceContract.mjs';

class Storage {
  constructor() { this.values = new Map(); }
  get length() { return this.values.size; }
  key(index) { return [...this.values.keys()][index] ?? null; }
  getItem(name) { return this.values.get(String(name)) ?? null; }
  setItem(name, value) { this.values.set(String(name), String(value)); }
  removeItem(name) { this.values.delete(String(name)); }
}
globalThis.window = { localStorage: new Storage(), addEventListener() {}, removeEventListener() {} };
const { forgetPathAnswers, pathAnswerDraftKey, readPathAnswers, savePathAnswers } = await import('../../src/platform/path/pathAnswerDraft.js');
const read = (path) => executableSource(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));

test('what was typed is there again, every box of it, for that question only', () => {
  savePathAnswers('qi_one', { x: '4', y: '\\frac{1}{2}' });
  assert.deepEqual(readPathAnswers('qi_one'), { x: '4', y: '\\frac{1}{2}' });
  // The next student on this Chromebook is given a question of their own.
  assert.deepEqual(readPathAnswers('qi_two'), {});
  assert.notEqual(pathAnswerDraftKey('qi_one'), pathAnswerDraftKey('qi_two'));
});

test('with no question there is no key, so nothing is ever shared under an empty one', () => {
  assert.equal(pathAnswerDraftKey(''), null);
  savePathAnswers('', { x: '4' });
  assert.deepEqual(readPathAnswers(''), {});
  assert.doesNotThrow(() => forgetPathAnswers(''));
});

test('a damaged copy keeps its entries and drops the rest', () => {
  window.localStorage.setItem(pathAnswerDraftKey('qi_bad'), JSON.stringify({ value: { x: '4', y: { deep: true } }, savedAt: Date.now() }));
  assert.deepEqual(readPathAnswers('qi_bad'), { x: '4' });
  window.localStorage.setItem(pathAnswerDraftKey('qi_worse'), '{not json');
  assert.deepEqual(readPathAnswers('qi_worse'), {});
});

test('a closed question leaves nothing behind', () => {
  savePathAnswers('qi_done', { x: '4' });
  forgetPathAnswers('qi_done');
  assert.equal(window.localStorage.getItem(pathAnswerDraftKey('qi_done')), null);
});

test('an old copy nobody will ask for again goes with the next question\'s first save, and nothing else does', () => {
  const DAY = 24 * 60 * 60 * 1000;
  const store = (key, days) => window.localStorage.setItem(key, JSON.stringify({ value: { x: '9' }, savedAt: Date.now() - days * DAY }));
  const held = (key) => window.localStorage.getItem(key) !== null;
  store(pathAnswerDraftKey('qi_abandoned'), 46);
  store(pathAnswerDraftKey('qi_last_month'), 44);
  store('path-qi_tool:tool', 46);
  store('mathmaster:draft:v2:s:a:0:0:graded:x', 46);
  window.localStorage.setItem('something-else:answers', 'kept');
  savePathAnswers('qi_new', { x: '4' });
  assert.equal(held(pathAnswerDraftKey('qi_abandoned')), false);
  assert.equal(held(pathAnswerDraftKey('qi_last_month')), true);
  assert.equal(held('path-qi_tool:tool'), true);
  assert.equal(held('mathmaster:draft:v2:s:a:0:0:graded:x'), true);
  assert.equal(held('something-else:answers'), true);
  assert.deepEqual(readPathAnswers('qi_new'), { x: '4' });
});

test('a full or blocked storage breaks nothing', () => {
  const working = window.localStorage;
  const full = new Storage();
  full.setItem = () => { throw new Error('QuotaExceededError'); };
  window.localStorage = full;
  assert.doesNotThrow(() => savePathAnswers('qi_full', { x: '4' }));
  Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new Error('SecurityError'); } });
  try {
    assert.doesNotThrow(() => savePathAnswers('qi_blocked', { x: '4' }));
  } finally {
    Object.defineProperty(window, 'localStorage', { configurable: true, writable: true, value: working });
  }
});

test('the student\'s session keeps answers, forgets them when the question closes, and a demo keeps none', () => {
  const player = read('src/components/student/PathSessionPlayer.jsx');
  assert.match(player, /keepAnswers = false/, 'off unless the host asks');
  assert.match(player, /if \(keepAnswers\) savePathAnswers\(instanceId, next\);/);
  assert.match(player, /responsesByQuestion\[instanceId\] \|\| keptAnswers;/, 'the boxes open with the kept copy');
  assert.match(player, /values: responsesRef\.current\[instanceId\] \|\| keptAnswers \}/, 'and a kept choice checked untouched is marked as the server marked it');
  assert.match(player, /if \(keepAnswers && gradingClosesQuestion\(lastGradingResult\)\) forgetPathAnswers\(instanceId\);/);
  assert.match(read('src/components/student/MyMathPathProductionContainer.jsx'), /<PathSessionPlayer[^>]*?\bkeepAnswers\b/);
  assert.doesNotMatch(read('src/components/demo/DemoExperience.jsx'), /keepAnswers/);
});
