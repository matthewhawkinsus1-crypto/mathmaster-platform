/*
 * ALGEBRA I M3 · T1 L1, T1 L3, T2 L1, T2 L2 (REGULAR AND HONORS):
 * WHAT THE 2026-12-05 AUDIT FIXED IN THE LESSON TEXT.
 *
 * The audit walked every question of the eight files: every key graded right
 * in every version it generated, so nothing here moves a key or a grade. Three
 * texts told a student something that did not fit the question in front of
 * them:
 *
 *   - L1 CW 3 (both files): hint 1 said "distribute and combine like terms"
 *     for −3x + 14 = 18 − 5x, which has nothing to distribute;
 *   - T2 L2 PR 6 and Honors PR 5: the back-up step said "a rate per hour",
 *     but the family also draws gym memberships charged per month;
 *   - T2 L1 Honors PR 14: the Watch out line named "C", a letter the item
 *     never defines.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { versionsOf } from './helpers/lessonFileChecks.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FILES = [
  'T1_L1_Solving_Linear_Equations',
  'T1_L1_Solving_Linear_Equations_Honors',
  'T1_L3_Modeling_and_Solving_Linear_Inequalities',
  'T1_L3_Modeling_and_Solving_Linear_Inequalities_Honors',
  'T2_L1_Solving_Systems_by_Graphing',
  'T2_L1_Solving_Systems_by_Graphing_Honors',
  'T2_L2_Solving_Systems_by_Substitution',
  'T2_L2_Solving_Systems_by_Substitution_Honors',
].map((name) => `teacher-import-jsons/algebra1-module3/${name}.json`);
const LESSONS = FILES.map((file) => ({ file, questions: compileTeacherImport(readFileSync(path.join(ROOT, file), 'utf8')).questions }));
const textOf = (entry) => (typeof entry === 'string' ? entry : entry?.text || '');

test('a hint that says to distribute is on an equation with something to distribute', () => {
  let checked = 0;
  LESSONS.forEach(({ file, questions }) => questions
    .filter((question) => question.type === 'stepAlgebra' && !question.questionFamily && question.equationLatex)
    .forEach((question) => (question.hints || []).map(textOf).forEach((hint) => {
      if (!/\bdistribute\b/i.test(hint) || /nothing to distribute/i.test(hint)) return;
      checked += 1;
      assert.match(question.equationLatex, /\(/, `${path.basename(file)} ${question.questionId}: "${hint}" on ${question.equationLatex}`);
    })));
  assert.ok(checked >= 3, `${checked} distribute hints checked`);
});

test('a back-up step about a rate names only the unit of time its version\'s story uses', () => {
  let checked = 0;
  LESSONS.forEach(({ file, questions }) => questions
    .filter((question) => question.questionFamily && /\b(hour|month)s?\b/.test(JSON.stringify(question.scaffold || {})))
    .forEach((question) => versionsOf(question, 60).forEach((version) => {
      const scaffold = [version.scaffold.prompt, ...(version.scaffold.options || [])].join(' ');
      ['hour', 'month'].forEach((unit) => {
        if (new RegExp(`\\b${unit}s?\\b`).test(scaffold) && !new RegExp(`\\b${unit}s?\\b`).test(version.prompt)) {
          // A step may name both, as long as one of them is the story's own.
          const other = unit === 'hour' ? 'month' : 'hour';
          assert.ok(new RegExp(`\\b${other}s?\\b`).test(scaffold) && new RegExp(`\\b${other}s?\\b`).test(version.prompt),
            `${path.basename(file)} ${question.questionId}: "${scaffold}" for "${version.prompt.slice(0, 80)}"`);
        }
      });
      checked += 1;
    })));
  assert.ok(checked >= 60, `${checked} versions checked`);
});

// "C" alone is the constant of Ax + By = C, a name these items never give.
test('a Watch out line names the constant C only where its question does', () => {
  LESSONS.forEach(({ file, questions }) => questions.forEach((question) => {
    const watchOut = question.solutionReview?.commonError || '';
    if (!/(?:^|\s)C(?=[\s.,]|$)/.test(watchOut)) return;
    const asked = JSON.stringify({ ...question, solutionReview: null });
    assert.match(asked, /(?:^|[\s="])C\b/, `${path.basename(file)} ${question.questionId}: "${watchOut}"`);
  }));
});
