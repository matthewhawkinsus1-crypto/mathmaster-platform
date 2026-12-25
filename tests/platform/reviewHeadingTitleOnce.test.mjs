/*
 * THE REVIEW SAYS A LIBRARY LESSON'S TITLE ONCE.
 *
 * Its heading is the lesson's title, then where the lesson came from. For a
 * Library lesson "where" held the title again: "Two-Step Equations · Library ·
 * Two-Step Equations". It is "Two-Step Equations · Library" now.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (path) => executableSource(readFileSync(path, 'utf8'));

test('a lesson opened from the Library is named by its title, then "Library", and nothing more', () => {
  const opener = region(read('src/app/teacher/workspaceAssignmentActions.js'), 'const openStoredAssignmentForPreflight = async', '\n  };', 'the Library lesson\'s way into the review');
  assert.match(opener, /openAssignmentPreflight\(\s*\{[^}]*\},\s*'Library',\s*draftOverrides,/, 'the source is "Library", without the title');

  const controls = read('src/app/teacher/controls/assignmentPreflightControls.js');
  assert.match(controls, /sourceLabel: `\$\{sourceName \|\| 'Imported assignment'\}`/, 'the source reaches the review as it is given');
  const review = read('src/components/teacher/LessonPreflightModal.jsx');
  assert.match(review, /\{draft\.title \|\| 'Untitled assignment'\}\{sourceLabel \? ` · \$\{sourceLabel\}` : ''\}/, 'the heading puts the title first, so the source must not repeat it');
});
