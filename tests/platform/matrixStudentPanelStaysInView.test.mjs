// THE STUDENT'S CARD STAYS BESIDE THE NAME THE TEACHER PRESSED (polish row 665).
//
// TEKS & Mastery, Student Matrix: one row a student, and the pressed student's card beside the table. In a long
// class the card sat beside the top of the table, so pressing a name low in the list turned the row blue and
// opened the card screens above. The card now sticks to the top of the screen while the list scrolls past it.
//
// This holds the four things the fix is made of, in the one place they are written. That a teacher then sees the
// card and the pressed row together, by mouse and by keyboard, on two laptop sizes, with the page not moving, is
// tests/browser/matrixStudentPanel.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../../src/TexasStandardsDashboard.jsx', import.meta.url), 'utf8');
const cards = [...source.matchAll(/<aside data-selected-student-card style=\{\{([^}]*)\}\}>/g)];

test('the matrix has one card for the pressed student', () => {
  assert.equal(cards.length, 1);
  assert.equal((source.match(/<aside\b/g) || []).length, 1, 'a second panel beside the matrix needs its own decision');
});

test('the card sticks to the top of the screen while the list scrolls', () => {
  const style = cards[0][1];
  assert.match(style, /position: 'sticky'/);
  assert.match(style, /top: '12px'/);
});

test('a card taller than the screen ends on the screen and scrolls inside itself', () => {
  const style = cards[0][1];
  assert.match(style, /maxHeight: 'calc\(100vh - 24px\)'/, 'the screen less the gap above and the same below');
  assert.match(style, /overflowY: 'auto'/);
});

test('the row of the matrix and its card start level, or sticking would have nothing to hold to', () => {
  const start = source.lastIndexOf('<div style={{ display: \'flex\', flexWrap: \'wrap\'', source.indexOf('data-selected-student-card'));
  assert.ok(start > 0, 'the matrix and its card are one wrapping row');
  assert.match(source.slice(start, start + 140), /alignItems: 'flex-start'/, 'stretched to the table\'s height the card could not move');
});

test('pressing a name does not scroll the page under the teacher', () => {
  assert.doesNotMatch(source, /scrollIntoView|scrollTo\(/);
});
