/*
 * THE WRITING STANDARD: HOW LONG A SHORT EXPLANATION MAY BE
 * (docs/plans/2026-12-22-moving-mini-explanations-design.md, section 5; the
 * owner accepted these numbers on 22 December 2026).
 *
 * Pure: a text and its kind in, what is too long out. It counts; it does not
 * judge the writing, and it uses no AI. A formula written between dollar signs
 * is one word however long it is, so the limits are about reading, not about
 * the size of the mathematics. A reading grade is not here on purpose: the
 * formula is unreliable on one short line, so it can never fail a build.
 *
 * What gathers the texts is writingStandardSurvey.mjs; what holds the
 * platform to them is tests/platform/writingStandard.test.mjs.
 */
import { isMathSegment, splitMathSegments } from '../../src/components/common/mathSegments.js';

export const WRITING_KIND = Object.freeze({
  STEP: 'step',
  WHY: 'why',
  HINT: 'hint',
  FEEDBACK: 'feedback',
  TIP: 'tip',
  SCREEN: 'screen',
  EXAMPLE: 'example',
});

/** The most words each kind may have; `sentence` is the longest single sentence, `screens` the longest example. */
export const WRITING_LIMITS = Object.freeze({
  [WRITING_KIND.STEP]: Object.freeze({ words: 15 }),
  [WRITING_KIND.WHY]: Object.freeze({ words: 12 }),
  [WRITING_KIND.HINT]: Object.freeze({ words: 20, sentence: 15, sentences: 2 }),
  [WRITING_KIND.FEEDBACK]: Object.freeze({ words: 20, sentence: 15 }),
  [WRITING_KIND.TIP]: Object.freeze({ words: 25, sentence: 15 }),
  // Not counting the problem, which stays in sight above every step.
  [WRITING_KIND.SCREEN]: Object.freeze({ words: 30 }),
  [WRITING_KIND.EXAMPLE]: Object.freeze({ screens: 8 }),
});

const text = (value) => (typeof value === 'string' ? value.trim() : '');
/** A text with each formula replaced. The student's screen says what is a formula, so "$5" and "$9" are money and the words between them count. */
export const formulasAs = (value, mark) => splitMathSegments(value).map((part) => (isMathSegment(part) ? mark : part)).join('');
const formulaAsOneWord = (value) => formulasAs(value, ' M ');

/** The words of a text: runs between spaces or dashes that hold a letter or a digit; a formula is one. */
export const wordCount = (value) => formulaAsOneWord(text(value))
  .split(/[\s\u2014]+/)
  .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

/** The sentences of a text. A line break ends one, and so do . ! and ? before a space. */
export const sentencesOf = (value) => formulaAsOneWord(text(value))
  .split(/\n+|(?<=[.!?][”"’)]?)\s+/)
  .map((sentence) => sentence.trim())
  .filter((sentence) => wordCount(sentence) > 0);

/**
 * What is too long about a text of this kind: [{ measure, is, limit }], empty
 * where it fits. An example is measured by its number of screens.
 */
export const writingFaults = (kind, value, { screens = null } = {}) => {
  const limits = WRITING_LIMITS[kind];
  if (!limits) throw new Error(`"${kind}" is not a kind the writing standard knows.`);
  const faults = [];
  const over = (measure, is, limit) => { if (limit !== undefined && is > limit) faults.push({ measure, is, limit }); };
  if (limits.screens !== undefined) over('screens', Number(screens) || 0, limits.screens);
  if (limits.words === undefined) return faults;
  const sentences = sentencesOf(value);
  over('words', wordCount(value), limits.words);
  over('sentences', sentences.length, limits.sentences);
  over('sentence', Math.max(0, ...sentences.map(wordCount)), limits.sentence);
  return faults;
};

/** A fault in words, for a test or a teacher. */
export const faultInWords = ({ measure, is, limit }) => ({
  words: `${is} words, limit ${limit}`,
  sentence: `a sentence of ${is} words, limit ${limit}`,
  sentences: `${is} sentences, limit ${limit}`,
  screens: `${is} screens, limit ${limit}`,
}[measure]);
