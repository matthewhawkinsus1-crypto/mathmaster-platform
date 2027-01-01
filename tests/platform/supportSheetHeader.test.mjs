/*
 * THE SUPPORT SHEET'S TITLE AND CLOSE BUTTON SHARE A ROW ONLY WHERE BOTH FIT (200% text on a phone).
 * What a browser draws is tests/browser/exampleHeaderLargeText.mjs; these hold the rules it rests on, and that check's own reading.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { headerProblems } from '../browser/exampleHeaderLargeText.mjs';

const sheet = readFileSync(new URL('../../src/platform/supports/SupportSheet.css', import.meta.url), 'utf8');
const rule = (name) => sheet.match(new RegExp(`^\\.mm-support-sheet__${name} \\{([^}]*)\\}`, 'm'))[1];

test('the button takes a row of its own when the title\'s longest word leaves it no room', () => {
  assert.match(rule('header'), /flex-wrap: wrap;/);
  assert.match(rule('title'), /flex: 1 1 0;\s*min-width: min-content;/, 'the title starts at its longest word, not at nothing');
  assert.match(rule('close'), /max-width: 100%;/, 'and the button never leaves the screen');
});

test('the browser check sees a button over the title, off the screen, or below it on a laptop', () => {
  const box = (left, right, top, bottom) => ({ left, right, top, bottom });
  const read = (over) => ({ words: [box(18, 160, 12, 48), box(18, 175, 108, 144)], label: [box(180, 290, 100, 140)], button: box(180, 306, 98, 150), header: box(0, 320, 0, 259), screen: 320, sideways: 0, ...over });
  assert.deepEqual(headerProblems(read()), []);
  assert.match(headerProblems(read({ button: box(30, 306, 98, 150) })).join(), /lies over 1 of the title's 2 lines/);
  assert.match(headerProblems(read({ button: box(180, 341, 98, 150) })).join(), /180 to 341 of 320/);
  assert.match(headerProblems(read({ button: box(180, 306, 160, 212), label: [] }), { beside: true }).join(), /no longer beside/);
});
