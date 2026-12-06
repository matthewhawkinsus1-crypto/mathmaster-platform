/*
 * TWO SMALL PLATFORM FIXES FROM THE 2026-12-05 CONTENT AUDIT.
 *
 * 1. `\dots` on screen. MathLive does not know the command: a prompt written
 *    "$12, 24, 48, \dots$" showed "\dots" in red as an error. MathDisplay now
 *    writes it as `\ldots`, which MathLive draws as the same ellipsis.
 * 2. Sequence Explorer and thousands separators. Its own worked solution prints
 *    "a₈ = 10,935", and a student who typed "10,935" was marked wrong. The
 *    shared grader (browser feedback and the server's verdict) now reads a
 *    number with well-formed groups of three as that number.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { latexEllipsis, resolveMathDisplayFormat } from '../../src/mathDisplayFormat.js';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { withoutThousandsSeparators } from '../../functions/shared/serverGrading/tools/sequenceExplorer.mjs';

test('\\dots is typeset as \\ldots, and only the bare command is rewritten', () => {
  const prompt = '12, 24, 48, \\dots';
  assert.equal(resolveMathDisplayFormat(prompt), 'latex');
  assert.equal(latexEllipsis(prompt, 'latex'), '12, 24, 48, \\ldots');
  assert.equal(latexEllipsis('a_1, a_2, \\dots, a_n', 'latex'), 'a_1, a_2, \\ldots, a_n');
  ['1 + 2 + \\dotsb', '\\cdots', '\\ldots', 'x \\dotsc y'].forEach((kept) => assert.equal(latexEllipsis(kept, 'latex'), kept));
  assert.equal(latexEllipsis('3, 6, \\dots', 'ascii-math'), '3, 6, \\dots', 'not LaTeX: left alone');
});

test('MathDisplay passes what it typesets through latexEllipsis', () => {
  const source = readFileSync(new URL('../../src/MathDisplay.jsx', import.meta.url), 'utf8');
  const line = source.split('\n').find((entry) => /const typesetValue =/.test(entry));
  assert.ok(line, 'MathDisplay builds a typesetValue');
  assert.match(line, /latexEllipsis\(/);
});

const explorer = {
  type: 'sequenceExplorer',
  mode: 'analyze',
  sequence: { kind: 'geometric', first: 5, ratio: 3 },
  targetN: 8,
  questionId: 'thousands',
};
const verdict = (termAnswer) => {
  const response = buildToolResponse({ question: explorer, toolId: 'sequenceExplorer', work: { kindAnswer: 'geometric', changeAnswer: '3', termAnswer } });
  return gradeServerResponse({ question: explorer, response }).parts.find((part) => part.id === 'term').isCorrect;
};

test('a Sequence Explorer term takes thousands separators, and refuses a malformed or wrong one', () => {
  // a₈ = 5 · 3⁷ = 10,935
  ['10935', '10,935', ' 10,935 ', '10,935.0'].forEach((typed) => assert.equal(verdict(typed), true, typed));
  ['10,93', '1,0935', '10,936', '3,645', '10.935'].forEach((typed) => assert.equal(verdict(typed), false, typed));
  assert.equal(withoutThousandsSeparators('-1,024'), '-1024');
  assert.equal(withoutThousandsSeparators('1,5'), '1,5');
});
