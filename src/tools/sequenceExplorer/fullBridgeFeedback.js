/*
 * WHAT "BUILD THE SEQUENCE MODEL" SAYS AFTER A WRONG CHECK (walkthrough
 * 2026-10-22, Algebra I DOL #3 Review PR 13).
 *
 * One sentence covered every miss: "Keep every representation consistent: n
 * is the table/graph input, the plotted points must match the table, and both
 * rules must generate those same outputs." A student who added 4 to n instead
 * of to the previous term (−7, 6, 7, 8, 9, 10) had plotted exactly their own
 * table, so consistency was not the problem, and the item had no rule fields,
 * so "both rules" named nothing on the screen. The message now follows the
 * parts the grader marked wrong, names that slip when the table shows it, and
 * speaks only of fields the item has. It never states the common difference
 * or ratio: on an item that asks for it, that is part of the answer.
 *
 * Shown only where the tool shows its verdict at all (useToolSubmission keeps
 * feedback null when the activity withholds outcomes).
 */
import { parseNumericAnswer } from '../../../functions/shared/toolMath/shared/toolMath.mjs';
import { A_N_WORDS } from './sequenceNotation.js';

const close = (left, right) => Math.abs(left - right) <= 0.01;

/** From n = 2 on, every term is the position n changed by d (or r), not the previous term. */
export const tableChangesPosition = (tableValues = [], spec = {}) => {
  const values = (Array.isArray(tableValues) ? tableValues : []).map(parseNumericAnswer);
  const later = values.map((value, index) => ({ n: index + 1, value })).slice(1).filter((cell) => cell.value !== null);
  if (later.length < 2) return false;
  const fromPosition = spec.kind === 'geometric'
    ? (n) => n * Number(spec.ratio)
    : (n) => n + Number(spec.difference);
  return later.every((cell) => close(cell.value, fromPosition(cell.n)));
};

/** The student's points are exactly the filled rows of the student's own table. */
export const plotMatchesTable = (plottedPoints = [], tableValues = []) => {
  const rows = (Array.isArray(tableValues) ? tableValues : [])
    .map((value, index) => ({ n: index + 1, value: parseNumericAnswer(value) }))
    .filter((row) => row.value !== null);
  const points = Array.isArray(plottedPoints) ? plottedPoints : [];
  if (!rows.length || points.length !== rows.length) return false;
  return rows.every((row) => points.some((point) => Number(point?.[0]) === row.n && close(Number(point?.[1]), row.value)));
};

// `words` is how the question writes its terms (aₙ, or f(n); TL39): the screen's own, passed in.
export const fullBridgeMissMessage = ({ parts = [], work = {}, spec = {}, targetN = 0, words = A_N_WORDS } = {}) => {
  const graded = new Set((Array.isArray(parts) ? parts : []).map((part) => part?.id));
  const wrong = new Set((Array.isArray(parts) ? parts : []).filter((part) => part?.isCorrect !== true).map((part) => part?.id));
  const geometric = spec.kind === 'geometric';
  const change = geometric ? 'multiply the previous term by the common ratio' : 'add the common difference to the previous term';
  const sentences = [];

  if (wrong.has('table')) {
    sentences.push(tableChangesPosition(work.tableValues, spec)
      ? `Each term comes from the term before it: ${change}, not ${geometric ? 'the term number n' : 'to the term number n'}.`
      : `Check your table: start from ${words.first}, then ${change} to get each next term.`);
    if (wrong.has('plot') && plotMatchesTable(work.plottedPoints, work.tableValues)) {
      sentences.push('Your graph matches your table, so once the table is right, re-plot those points.');
    } else if (wrong.has('plot')) {
      sentences.push(`Then plot each pair (n, ${words.general}) from the table as its own point.`);
    }
  } else if (wrong.has('plot')) {
    // Only a table the grader marked right is "right"; an item with no table
    // part has nothing to praise (FB22, Codex on #517).
    sentences.push(graded.has('table')
      ? `Your table is right. Plot each pair (n, ${words.general}) from it as its own point, with n across and ${words.general} up.`
      : `Plot each pair (n, ${words.general}) as its own point, with n across and ${words.general} up.`);
  }
  if (wrong.has('kind')) {
    sentences.push('Classify from the table: equal differences make a sequence arithmetic; equal ratios make it geometric.');
  } else if (wrong.has('change')) {
    // The family is right (or not asked): the slip is the number, so the
    // sentence is about the number, never its value (Thanksgiving packet tool
    // check: a right family was told how to classify).
    sentences.push(geometric
      ? 'Check the common ratio: divide a term by the term before it. It is the same for every pair.'
      : 'Check the common difference: subtract a term from the term after it. It is the same for every pair.');
  }
  const explicitWrong = wrong.has('explicit-rule');
  const recursiveWrong = wrong.has('recursive-first') || wrong.has('recursive-rule');
  if (explicitWrong && recursiveWrong) sentences.push(`Check that both of your rules give the terms in your table, starting with ${words.first}.`);
  else if (explicitWrong) sentences.push('Check that your explicit rule gives the terms in your table: try n = 1 and n = 2.');
  else if (recursiveWrong) sentences.push(`Check your recursive rule: it starts at ${words.first} and builds each term from the one before it.`);
  if (wrong.has('term') && Number(targetN) > 0) sentences.push(`Find ${words.subscripted(targetN)} by putting n = ${targetN} into your explicit rule.`);

  return sentences.length ? sentences.join(' ') : 'Not quite yet. Check each part against the sequence.';
};
