import { readFileSync } from 'node:fs';
import { compileAuthoringIntentV5 } from '../../../src/platform/contract/authoringIntentV5.js';
import { linearEquationCoefficients } from '../../../functions/shared/toolMath/systemsWorkspace/algebraicSystemsEngine.mjs';
import { resolveFamilyPreviewInstance } from '../../../functions/shared/questionFamilyInstance.mjs';
import { canGenerateDistinctVariants } from '../../../functions/shared/questionVariability.mjs';

/*
 * A SECOND READING OF WHAT A QUESTION STATES, for the tests of lessonLines.js and
 * fixedExample.js. It shares none of their code: the platform's own equation
 * reader on a version's prompt and answers, and the numbers its tool holds.
 */
export const LESSON_FILES = new URL('../../../teacher-import-jsons/', import.meta.url);
export const questionsOf = (file) => compileAuthoringIntentV5(JSON.parse(readFileSync(new URL(file, LESSON_FILES), 'utf8'))).package
  .sections.flatMap((section) => section.questions.map((question) => ({ ...question, activityRole: section.role })));

export const key = (a, b, c) => { const lead = a || b; return [a / lead, b / lead, c / lead].map((value) => value.toFixed(9).replace('-0.000000000', '0.000000000')).join(' '); };
const asText = (text) => String(text).replace(/\$/g, '').replace(/[−–]/g, '-').replace(/\\[dt]?frac\s*\{\s*([^{}]*)\}\s*\{\s*([^{}]*)\}/g, '(($1)/($2))')
  .replace(/\\leq?|\\geq?|<=|>=|[<>≤≥]/g, '=').replace(/f\(x\)/g, 'y');
const LINE = /[-+(\d./)\s]*[xy]?[-+(\d./)\sxy]*=[-+(\d./)\sxy]+/g;
export const readAgain = (question) => {
  const lines = new Set();
  const raw = [];
  const points = new Set();
  const keep = (a, b, c) => { raw.push({ a, b, c }); lines.add(key(a, b, c)); };
  const add = (m, b) => { if (Number.isFinite(Number(m)) && Number.isFinite(Number(b))) keep(Number(m), -1, Number(b)); };
  for (const text of [question.prompt, ...(question.answerFields || []).flatMap((field) => [field.label, field.answer])]) {
    for (const { 0: piece, index, input } of asText(text ?? '').matchAll(LINE)) {
      // "kx + 3y = 27": the k belongs to it, and is not told.
      if (/[a-z^}]/i.test(input[index - 1] || '') || /[\\^*·|√]/.test(input[index + piece.length] || '')) continue;
      const read = /[xy]/.test(piece) ? linearEquationCoefficients(piece.trim().replace(/[-+.(\s]+$/, '').replace(/(\d|\))\s*(?=[xy(])/g, '$1*')) : null;
      if (read && (read.a || read.b)) keep(read.a, read.b, -read.c);
    }
  }
  if (question.line) add(question.line.m, question.line.b);
  if (question.system) {
    const { m1, b1, m2, b2 } = question.system;
    add(m1, b1); add(m2, b2);
    if (m1 !== m2) { const x = (b2 - b1) / (m1 - m2); points.add(`${x.toFixed(5)} ${(m1 * x + b1).toFixed(5)}`); }
  }
  for (const entry of question.expectedConstraints || []) if (entry.m !== undefined) add(entry.m, entry.b);
  return { lines, raw, points };
};
export const versionsOf = (question, count) => {
  if (!canGenerateDistinctVariants(question)) return [question];
  return Array.from({ length: count }, (_, index) => resolveFamilyPreviewInstance(question, { index }).question).filter(Boolean);
};
