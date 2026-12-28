// PATH CONTENT COVERAGE'S COUNTS AND TABLE SPEAK AN ADMINISTRATOR'S WORDS
// (docs/plans/switch-ledger/notes/path-coverage-table-plain-words.md).
// The table is drawn only once the server's index has been read, so what is
// drawn is read from the statement that draws it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONTENT_STATE } from '../../functions/shared/pathStandardQuality.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const page = executableSource(readFileSync(new URL('../../src/components/teacher/PathCoverageAudit.jsx', import.meta.url), 'utf8'));
const between = (from, to) => {
  const start = page.indexOf(from);
  const end = page.indexOf(to, start);
  assert.ok(start > 0 && end > start, from);
  return page.slice(start, end);
};

test('the counts, the table and the mismatches carry none of the program\'s own names', () => {
  const counts = between('Standards in this course', 'Last computed');
  const heads = between('aria-label="Path coverage by standard"', '<tbody>');
  const tests = between('assessmentCoverageAudit.rows.length === 0', 'My Math Path content coverage');
  for (const text of [counts, heads]) assert.doesNotMatch(text, /Wheel|canonical|launchable|Issuable|Production<|Bands \/|> production|candidate<|operational placeholders|text boxes/);
  assert.doesNotMatch(tests, /crosswalk relationship|authored-bank|family\/families|publication defects|item\(s\)/i);
});

test('every state a standard\'s questions can be in has its words', () => {
  const words = between('const FINISHED_WORDS', '});');
  const named = Object.entries(CONTENT_STATE).filter(([key]) => words.includes(`[CONTENT_STATE.${key}]: '`));
  assert.equal(named.length, Object.keys(CONTENT_STATE).length);
  assert.match(page, /FINISHED_WORDS\[row\.contentState\]/);
});

test('the table does not break a word in half; it scrolls in its own box when it is too wide', () => {
  const table = between('aria-label="Path coverage by standard"', '<thead>');
  assert.match(table, /overflowX: 'auto'/);
  assert.match(table, /overflowWrap: 'normal'/);
});
