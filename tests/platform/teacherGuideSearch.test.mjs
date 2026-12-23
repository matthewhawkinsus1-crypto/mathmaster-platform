// THE HELP SEARCH: NO AI, NOTHING LEAVES THE COMPUTER, AND ITS SCORE
// (docs/plans/2026-12-22-built-in-ai-design.md, B3; decision AI-7).
//
// tests/platform/fixtures/teacherGuideQuestions.json holds 150 made-up teacher
// questions, each with the guide that should answer it, or null for none:
//   open      50 the search was written against
//   sealed 1  50 kept unread and scored once: 42 right
//   sealed 2  50 written after that and scored once: 43 right
// So the honest score, on 100 questions the search had never met, is 85. The
// misses were then learned from, so all three sets are open now and every one
// passes. That is a guard against going backwards and NOT a measure: a new
// claim about how good the search is needs new questions, scored once.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { GUIDES } from '../../src/platform/teacher/guides/guides.js';
import { saysPhrase, searchGuides, wordsOf } from '../../src/platform/teacher/guides/guideSearch.js';
import { NOT_COVERED, TEACHER_WORDS } from '../../src/platform/teacher/guides/teacherWords.js';

const root = new URL('../../', import.meta.url);
const QUESTIONS = JSON.parse(readFileSync(new URL('fixtures/teacherGuideQuestions.json', import.meta.url), 'utf8'));
const first = (question) => searchGuides(question).found[0]?.id ?? null;

test('150 questions a teacher might ask: the right guide first, or none', () => {
  assert.equal(QUESTIONS.length, 150);
  assert.equal(new Set(QUESTIONS.map((entry) => entry.question)).size, 150);
  ['open', 'sealed 1', 'sealed 2'].forEach((set) => {
    const own = QUESTIONS.filter((entry) => entry.set === set);
    assert.equal(own.length, 50);
    assert.equal(own.filter((entry) => entry.guide === null).length, 10);
    GUIDES.forEach((guide) => assert.ok(own.some((entry) => entry.guide === guide.id), `${set} asks for ${guide.id}`));
  });
  const wrong = QUESTIONS.filter((entry) => first(entry.question) !== entry.guide)
    .map((entry) => `"${entry.question}": wanted ${entry.guide}, got ${first(entry.question)}`);
  assert.deepEqual(wrong, []);
});

test('nothing it does not know is answered: no guide, and the nearest are offered as near, not found', () => {
  for (const question of ['zebra', 'what is for lunch', 'print the exit ticket on paper', 'excuse a student from an assignment']) {
    const answer = searchGuides(question);
    assert.equal(answer.asked, true);
    assert.deepEqual(answer.found, [], question);
    assert.ok(answer.near.length <= 2);
  }
  assert.ok(searchGuides('print the exit ticket on paper').near.length > 0);
  for (const empty of ['', ' ', 'a', null, undefined, '???', '🙂']) assert.deepEqual(searchGuides(empty), { asked: false, found: [], near: [] });
});

test('what the audit asked and the search missed', () => {
  assert.equal(first('absent yesterday needs to take the exit ticket'), 'dol-open-close');
  assert.equal(first('move a student to another period'), null);
});

test('it finds only the guides it is given: an unchecked guide is not found and not offered', () => {
  const without = GUIDES.filter((guide) => guide.id !== 'reset-pin');
  const answer = searchGuides('reset a pin', without);
  assert.ok(![...answer.found, ...answer.near].some((guide) => guide.id === 'reset-pin'));
  assert.deepEqual(searchGuides('reset a pin', []), { asked: true, found: [], near: [] });
});

test('teachers\' words, endings and a slip of the finger all reach the guide', () => {
  for (const typed of ['reopen the exit ticket', 'Reopen DOL', 'exit slip needs re-opened', 'repoen the exit ticket']) assert.equal(first(typed), 'dol-open-close', typed);
  assert.equal(first("can't remember her pin"), first('cannot remember her pin'));
  assert.equal(saysPhrase(wordsOf('logging him in'), wordsOf('log in')), true);
  assert.equal(saysPhrase(wordsOf('in the log'), wordsOf('log in')), false, 'words in another order are not the phrase');
  assert.equal(saysPhrase(wordsOf('changing answers'), wordsOf('chance')), false, 'a short word one letter off is another word');
  assert.equal(saysPhrase(wordsOf('create a lesson'), wordsOf('cheating')), false);
});

test('a long paste is answered at once', () => {
  const before = performance.now();
  searchGuides('how do i reopen the exit ticket for my third period '.repeat(200));
  assert.ok(performance.now() - before < 2000);
});

test('every phrase belongs to a guide that exists', () => {
  assert.deepEqual(Object.keys(TEACHER_WORDS).sort(), GUIDES.map((guide) => guide.id).sort());
  Object.entries(TEACHER_WORDS).forEach(([id, lists]) => ['sure', 'maybe', 'not'].forEach((kind) => assert.equal(new Set(lists[kind]).size, lists[kind].length, `${id}: a ${kind} phrase is there twice`)));
  assert.equal(new Set(NOT_COVERED).size, NOT_COVERED.length);
});

test('what is typed cannot leave: the search, the panel and Find\'s guides hold no way to send, keep or log it', () => {
  const seen = new Set();
  const read = (url) => {
    if (seen.has(url.href)) return;
    seen.add(url.href);
    const source = readFileSync(url, 'utf8');
    for (const [, from] of source.matchAll(/(?:from|import)\s*\(?\s*'(\.[^']+)'/g)) {
      const next = new URL(from, url);
      if (/\.m?jsx?$/.test(next.pathname) && existsSync(next)) read(next);
    }
  };
  read(new URL('src/platform/teacher/guides/guideSearch.js', root));
  read(new URL('src/components/teacher/guides/TeacherHelp.jsx', root));
  read(new URL('src/components/teacher/guides/useGuidesInFind.js', root));
  assert.ok(seen.size >= 10, `${seen.size} files read`);
  const ways = /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|httpsCallable|firebase|localStorage|sessionStorage|indexedDB|document\.cookie|console\.|history\.(push|replace)State|new Image\b/;
  const found = [...seen].filter((href) => ways.test(readFileSync(new URL(href), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')));
  assert.deepEqual(found.map((href) => href.slice(root.href.length)), []);
});
