// Find, new teacher view: "TEKS & Mastery" answered "Nothing matches that",
// because the "&" was looked for as a word. A mark on its own is not a word.
import test from 'node:test';
import assert from 'node:assert/strict';
import { findScreens } from '../../src/platform/teacher/nextView/teacherPlaces.js';

const ids = (query) => findScreens(query).map((entry) => entry.tabId);

test('a page is found by its name with an "&" in it', () => {
  assert.equal(ids('TEKS & Mastery')[0], 'standards');
  assert.deepEqual(ids('TEKS & Mastery'), ids('TEKS Mastery'));
  assert.deepEqual(ids('teks - mastery'), ids('TEKS Mastery'));
});

test('every real word must still match, and marks alone find nothing', () => {
  assert.deepEqual(ids('TEKS & zzzz'), []);
  assert.deepEqual(ids('&'), []);
  assert.deepEqual(ids('& &'), []);
  assert.deepEqual(ids('a &'), [], 'one letter still finds nothing');
});
