/*
 * SHAPES THE ALGEBRA I MODULE 4 TOPIC 1 LESSONS REPEAT.
 *
 * Three one-day lessons (90 minutes each) from the district's Bluebonnet
 * decks: Properties of Integer Exponents (the slides' Lessons 1 and 2,
 * merged), Geometric Sequences and Exponential Functions (Lesson 3) and
 * Rewriting Square Roots (Lesson 4).
 *
 * THE NOTES ARE THE WORKED EXAMPLES. Each new Classwork skill opens a short
 * authored example in the pop-up player, one line per slide, and the lines
 * keep one colour code across all three lessons, so a student learns it once:
 *
 *   blue    the first exponent, a (the start), the first factor
 *   purple  the second exponent, b (the ratio), what is left over
 *   green   the result: what remains, the perfect square that comes out
 *   red     what cancels, struck through
 *   amber   a value plugged in
 *
 * The colours are the theme's own text tokens (theme/tokens.css), passed to
 * MathLive as CSS variables, so each one reads at its contrast in light and in
 * dark mode. Read aloud says the mathematics only; a struck-through part is
 * read "crossed out" (speechText.js). A cancellation is never shown alone: the
 * slide after it says what is left, in green, because a strike drawn by
 * MathLive is thin.
 */
import '../../lib/operatorLoadGuard.mjs';
import { backUp, guidedNotes, teks } from '../lib/lessonKit.mjs';

export { teks };

// `\${{a}}` writes a math span that opens on a placeholder ($ then {{a}}): in a
// template literal a bare `${` would interpolate.
export const tex = (strings, ...values) => String.raw(strings, ...values).replace(/\\\$/g, '$');

const tint = (token) => (body) => `\\textcolor{var(--mm-${token})}{${body}}`;
/** The first exponent, a, the first factor. */
export const blue = tint('info-text');
/** The second exponent, b, the leftover. */
export const purple = tint('accent-text');
/** The result: what remains. */
export const green = tint('success-text');
/** A value plugged in. */
export const amber = tint('warning-text');
/** What cancels: struck through, in red. */
export const cut = (body) => `\\textcolor{var(--mm-error-text)}{\\cancel{${body}}}`;

const need = (condition, message) => { if (!condition) throw new Error(message); };

/**
 * One authored worked example: a sibling problem (the same move, other
 * numbers, never an item of the lesson) as 3 to 6 slides. `show` is the line
 * on the slide, in $…$ math with the colour code; `why` is a few words.
 */
export const example = ({ id, skill, problem, steps, fade = null }) => {
  need(id && skill && problem, `${id}: an id, a skill and a sibling problem`);
  need(Array.isArray(steps) && steps.length >= 3 && steps.length <= 6, `${id}: 3 to 6 slides`);
  steps.forEach(([show, why], index) => {
    need(show && why, `${id}: slide ${index + 1} needs what is shown and why`);
    // A LaTeX command written in a plain '…' string inside ${…} loses its
    // backslash ('\cdot' → 'cdot'): write it with String.raw.
    need(!/(?<![\\A-Za-z-])(cdot|dfrac|frac|cancel|textcolor|qquad|quad|text)\b/.test(show), `${id}: slide ${index + 1} has a LaTeX command without its backslash: ${show}`);
    need(why.split(/\s+/).length <= 12, `${id}: slide ${index + 1}'s why is more than 12 words: keep it short`);
  });
  return {
    id,
    skill,
    source: 'authored',
    problem,
    steps: steps.map(([show, why]) => ({ show, why })),
    roles: ['classwork', 'practice'],
    ...(fade ? { fade } : {}),
  };
};

// A predictable slip in one answer box, named on a miss
// (F-NO-MISCONCEPTION-FEEDBACK): missFeedback reads it in that box only, by
// that box's own grader, and never when the box is right.
export const slip = (field, match, message) => ({ field, match: [match].flat(), message });

/*
 * An audited item keeps the bank's item exactly. Its one hint is the lesson's
 * own question about the item's move (F-HINT-GIVES-STEP): the bank's hint
 * ("Look for a factoring or exponent-law relationship …") names no move.
 */
export const withOwnHint = (hint, question) => ({ ...question, supportHints: [hint] });

/**
 * One question with the supports every Warm-Up, Classwork and Practice
 * question carries: Break it down steps, hints (the first asks, only the last
 * shows a step), a "Let's back up" step and a worked solution with its usual
 * mistake. Classwork names its skill (`familyId`), so each new skill opens its
 * own example before its first question.
 */
export const item = ({
  id, alignment, actions = ['multipleResponses'], dok, band, prompt, steps, responses = null, hints, back, notes = null,
  solution, slips = null, example: exampleId = null, skill = null, generator = null, ...shape
}) => {
  need(id && alignment && prompt, `${id}: an id, an alignment and a prompt`);
  need(Array.isArray(steps) && steps.length >= 1, `${id}: Break it down steps`);
  need(Array.isArray(hints) && hints.length >= 2, `${id}: two or more hints`);
  need(Array.isArray(back) && back.length === 3, `${id}: a back-up step`);
  need(solution?.reasoning?.length >= 2 && solution.commonError, `${id}: a worked solution with its usual mistake`);
  return {
    questionId: id,
    ...alignment,
    studentActions: actions,
    dok,
    difficultyBand: band,
    prompt,
    directionSteps: steps,
    ...(skill ? { familyId: skill } : {}),
    ...shape,
    ...(responses ? { responses } : {}),
    hints,
    ...(slips ? { misconceptions: slips } : {}),
    scaffold: backUp(...back),
    ...(notes ? { guidedNotes: guidedNotes(...notes) } : {}),
    solutionReview: {
      headline: solution.headline,
      reasoning: solution.reasoning,
      ...(solution.answerSummary ? { answerSummary: solution.answerSummary } : {}),
      commonError: solution.commonError,
    },
    ...(exampleId ? { example: exampleId } : {}),
    ...(generator ? { generator, questionFamily: { scope: 'assignment' } } : {}),
  };
};

/** An Exit Ticket question: one try, no hints, no back-up step, no notes, no example. */
export const exitItem = ({ id, alignment, actions = ['multipleResponses'], dok, band, prompt, steps, responses, solution, slips = null, generator }) => ({
  questionId: id,
  ...alignment,
  studentActions: actions,
  dok,
  difficultyBand: band,
  prompt,
  directionSteps: steps,
  responses,
  ...(slips ? { misconceptions: slips } : {}),
  solutionReview: {
    headline: solution.headline,
    reasoning: solution.reasoning,
    ...(solution.answerSummary ? { answerSummary: solution.answerSummary } : {}),
    commonError: solution.commonError,
  },
  generator,
  questionFamily: { scope: 'assignment' },
});

export const VARIANT_POLICY = Object.freeze({
  mode: 'personalized',
  sectionModes: Object.freeze({ warmup: 'shared', classwork: 'shared', practice: 'personalized', dol: 'personalized' }),
});

export const clone = (value) => JSON.parse(JSON.stringify(value));
