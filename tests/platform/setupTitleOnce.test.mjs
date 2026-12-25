// Review / Edit Setup names the lesson once (polish walk, row 525). The review's
// heading is the title, then where the lesson came from. "Where" held the title
// again: "Two-Step Equations · Existing · Two-Step Equations". Driven in the
// real app by tests/browser/teacherWorkflow/setupTitleOnceJourneys.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

test('Review / Edit Setup gives the review a source without the title', () => {
  const workspace = read('src/app/teacher/TeacherWorkspace.jsx');
  assert.match(workspace, /openAssignmentPreflight\(\s*\{[^}]*\},\s*'Existing',\s*currentDraft,\s*\{\s*mode: 'update',/);
});

test('the review puts the title first itself', () => {
  const review = read('src/components/teacher/LessonPreflightModal.jsx');
  assert.match(review, /\{draft\.title \|\| 'Untitled assignment'\}\{sourceLabel \? ` · \$\{sourceLabel\}` : ''\}/);
});
