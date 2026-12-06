import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { parseCanonicalIntervalNotation, sameIntervalNotation } from '../../functions/shared/answerEquivalence.mjs';
import { pathAnalysisTextMatches } from '../../functions/shared/pathToolContracts.mjs';
import { notationMatchesFlexible, normalizeIntervals } from '../../functions/shared/toolMath/intervalNumberLine/intervalMath.mjs';
import { gradeStage } from '../../functions/shared/toolMath/workflow/workflowGrading.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';

/*
 * `+∞` IS ∞, AND A LOWERCASE `u` IS A UNION, IN EVERY INTERVAL READER
 * (content audit of Algebra II Honors Module 1, 2026-12-05).
 *
 * Interval notation is read by two readers: the canonical one
 * (answerEquivalence.parseCanonicalIntervalNotation), behind every graph
 * analysis domain, range, increasing, decreasing, positive and negative box,
 * and the number-line tool's own reader (intervalMath.mjs).
 *
 *   - The canonical reader refused `+∞`. A student who wrote the domain of
 *     √(x + 2) + 1 as `[-2, +∞)` — the way many textbooks and calculators
 *     print it — lost the part, in all 30 graph-analysis questions of the
 *     lessons students reach through Recovery, retests and make-ups. The
 *     number-line tool already read `+∞`.
 *   - The number-line tool refused a lowercase `u` for ∪, which the canonical
 *     reader (and every authored key, `(-inf,-5]u(1,inf)`) has always taken.
 *
 * Nothing wrong is let in: `+∞` on the left end, a square bracket on `+∞`,
 * and a missing piece of a union stay wrong.
 */

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

test('the canonical reader reads +∞ as ∞ on the upper end, and nowhere else', () => {
  assert.equal(sameIntervalNotation('[-2, +∞)', '[-2,inf)'), true);
  assert.equal(sameIntervalNotation('(-∞, +∞)', '(-inf,inf)'), true);
  assert.equal(sameIntervalNotation('[0, +\\infty)', '[0,inf)'), true);
  assert.equal(sameIntervalNotation('(-∞, -1) ∪ (-1, +∞)', '(-inf,-1)u(-1,inf)'), true);
  // Still wrong: a square bracket on ∞, +∞ as a left end, and a different set.
  assert.equal(parseCanonicalIntervalNotation('[0, +∞]'), null);
  assert.equal(parseCanonicalIntervalNotation('(+∞, 3)'), null);
  assert.equal(sameIntervalNotation('(-2, +∞)', '[-2,inf)'), false);
  assert.equal(sameIntervalNotation('(-∞, +∞)', '(-inf,-1)u(-1,inf)'), false);
});

test('a graph-analysis box takes +∞ for every interval kind, and still refuses a wrong interval', () => {
  assert.equal(pathAnalysisTextMatches('[1, +∞)', ['[1,inf)'], { kind: 'range', notation: 'interval' }), true);
  assert.equal(pathAnalysisTextMatches('(0, +∞)', ['(0,inf)'], { kind: 'decreasing', notation: 'interval' }), true);
  assert.equal(pathAnalysisTextMatches('(-∞, 0) and (0, +∞)', ['(-inf,0)u(0,inf)'], { kind: 'decreasing', notation: 'interval' }), true);
  assert.equal(pathAnalysisTextMatches('[1, +∞]', ['[1,inf)'], { kind: 'range', notation: 'interval' }), false);
  assert.equal(pathAnalysisTextMatches('(1, +∞)', ['[1,inf)'], { kind: 'range', notation: 'interval' }), false);
});

test('a composed-workflow domain or range box (the DOL #2 review graph analysis) takes +∞ too', () => {
  const stage = { id: 'range', kind: 'rangeInput', notation: 'interval' };
  assert.equal(gradeStage({ stage, rule: '[-4, inf)', responses: { range: '[-4, +\\infty)' } }).isCorrect, true);
  assert.equal(gradeStage({ stage, rule: '[-4, inf)', responses: { range: '[-4, +\\infty]' } }).isCorrect, false);
  assert.equal(gradeStage({ stage, rule: '[-4, inf)', responses: { range: '(-4, +\\infty)' } }).isCorrect, false);
});

test('the real lesson item: L1 Day 1 classwork 5 (f(x) = √(x + 2) + 1) is right with +∞, through the server grader', () => {
  const { questions } = compileTeacherImport(read('teacher-import-jsons/algebra2-honors-module1/L1_Day1_Interval_Domain_Range.json'));
  const question = questions.find((q) => q.questionId === 'q_classwork-2_2_5');
  assert.match(question.prompt, /√\(x \+ 2\) \+ 1/);
  const grade = (domain, range) => gradeServerResponse({
    question,
    response: JSON.parse(JSON.stringify(buildToolResponse({ question, toolId: 'graphWorkspace', work: { construction: {}, analysis: { answers: { domain, range } } } }))),
  });
  assert.equal(grade('[-2, ∞)', '[1, ∞)').isCorrect, true, 'the key');
  assert.equal(grade('[-2, +∞)', '[1, +∞)').isCorrect, true, '+∞');
  assert.equal(grade('[-2, +∞)', '(1, +∞)').isCorrect, false, 'an open end at the minimum');
  assert.equal(grade('[2, +∞)', '[1, +∞)').isCorrect, false, 'the sign of the shift');
});

test('the number-line tool reads a lowercase u as ∪, and still needs every piece', () => {
  const key = normalizeIntervals([{ min: null, max: -5, minClosed: false, maxClosed: true }, { min: 1, max: null, minClosed: false, maxClosed: false }]);
  assert.equal(notationMatchesFlexible('(-∞, -5] u (1, ∞)', key), true);
  assert.equal(notationMatchesFlexible('(-inf,-5]u(1,inf)', key), true);
  assert.equal(notationMatchesFlexible('(-∞, -5] U (1, +∞)', key), true);
  assert.equal(notationMatchesFlexible('(-∞, -5) u (1, ∞)', key), false);
  assert.equal(notationMatchesFlexible('(-∞, -5] u', key), false);
  assert.equal(notationMatchesFlexible('(1, ∞)', key), false);
});
