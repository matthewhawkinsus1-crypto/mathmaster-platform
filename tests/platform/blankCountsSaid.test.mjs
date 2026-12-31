import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// One student read "Meets", confidence "High", in TEKS & Mastery and a red 26 in
// the class grid: a grade counts a blank as 0, mastery does not look at it, and
// neither screen said so (polish walk, row N69).
test('the class grid and TEKS & Mastery each say what a blank question does there', () => {
  const grid = readFileSync('src/components/teacher/next/GradebookGrid.jsx', 'utf8');
  assert.match(grid.slice(grid.indexOf('</details>')), /<p className="tw-small">A question left blank counts as 0 in these grades\. TEKS &amp; Mastery looks only at the questions a student answered\.<\/p>/);
  assert.match(readFileSync('src/TexasStandardsDashboard.jsx', 'utf8'), /Only questions a student answered count here\. A grade also counts a question left blank as 0\./);
});
