/*
 * AN EQUATION WITH A POWER WRITTEN AS A FRACTION CANNOT BE FINISHED IN THE STEP SOLVER.
 *
 * x^{\frac{1}{3}} = -2: neither workspace has a tool that undoes the power, so
 * a student gets stuck. Written as a root, \sqrt[3]{x} = -2, the import opens
 * it in the relation workspace, where "Raise both sides to a power" finishes
 * it. That holds only for the one root the workspace verifies
 * (radicalEquationShape.mjs), so x^{\frac{2}{3}} = 25 is stuck either way.
 *
 * Pre-Flight (validateQuestionSemantics) warns, never refuses, as it does for
 * an equation whose variable cancels (specialCaseEquations.js). Nothing stored
 * or graded changes.
 *
 * Read from the text, as the teacher wrote it, so that the root can be quoted
 * in the same writing. Pure and light (no mathjs).
 */
import { relationSourceFromQuestion } from '../../../functions/shared/serverGrading/stepAlgebraRouting.mjs';
import { isSupportedRadicalEquation, parseRadicalEquation } from '../../../functions/shared/toolMath/algebra-relations/radicalEquationShape.mjs';

const NUMBER = String.raw`(?:\d+(?:\.\d+)?|\.\d+)`;
const FRACTION = String.raw`[-−]?\s*(?:\\[dt]?frac\s*(?:\{\s*[-−]?${NUMBER}\s*\}\s*\{\s*${NUMBER}\s*\}|\d\s*\d)|${NUMBER}(?:\s*/\s*${NUMBER})?)`;
const EXPONENT = new RegExp(String.raw`^\s*\^\s*(?:\{\s*\(?\s*(${FRACTION})\s*\)?\s*\}|\(\s*(${FRACTION})\s*\)|(\\[dt]?frac\s*\{\s*\d+\s*\}\s*\{\s*\d+\s*\}))`);

/** An exponent's value as { numerator, index } in lowest terms, or null when it is a whole number. */
const fractionOf = (text) => {
  const negative = /^[-−]|\{\s*[-−]/.test(text);
  const parts = text.replace(/\\[dt]?frac\s*(\d)\s*(\d)$/, '$1/$2').match(new RegExp(NUMBER, 'g')).map(Number);
  // A decimal is read as its fraction: 0.5 is 1/2. Thirds have no exact decimal.
  let top = Math.round(parts[0] * 1e6);
  let bottom = Math.round((parts[1] ?? 1) * 1e6);
  if (!bottom) return null;
  let [a, b] = [top, bottom];
  while (b) [a, b] = [b, a % b];
  top /= a || 1;
  bottom /= a || 1;
  return bottom === 1 ? null : { numerator: negative ? -top : top, index: bottom };
};

/** Where the base that ends just before `end` starts: a letter, or a bracket and what it holds. */
const baseStart = (text, end) => {
  const close = text[end - 1];
  if (/[A-Za-z]/.test(close || '')) return /\\[A-Za-z]*$/.test(text.slice(0, end)) ? -1 : end - 1;
  const open = { ')': '(', '}': '{' }[close];
  if (!open) return -1;
  let depth = 0;
  for (let index = end - 1; index >= 0; index -= 1) {
    if (text[index] === close) depth += 1;
    else if (text[index] === open) depth -= 1;
    if (depth === 0) return index;
  }
  return -1;
};

/** The equation with each power 1/n of `variable` written as a root, and the powers it found. */
const powersAsRoots = (source, variable) => {
  let text = source.replace(/\\left\s*\(/g, '(').replace(/\\right\s*\)/g, ')');
  const powers = [];
  for (let at = text.indexOf('^'); at >= 0; at = text.indexOf('^', at + 1)) {
    const match = EXPONENT.exec(text.slice(at));
    const power = match && fractionOf(match[1] ?? match[2] ?? match[3]);
    if (power) {
      const end = text.slice(0, at).trimEnd().length;
      const start = baseStart(text, end);
      const base = start < 0 ? '' : text.slice(start, end);
      if (base.replace(/\\[A-Za-z]+/g, '').includes(variable)) {
        powers.push(power);
        const radicand = /^[({]/.test(base) ? base.slice(1, -1).trim() : base;
        const root = `\\sqrt${power.index === 2 ? '' : `[${power.index}]`}{${radicand}}`;
        text = `${text.slice(0, start)}${root}${text.slice(at + match[0].length)}`;
        at = start;
      }
    }
  }
  return { text, powers };
};

/**
 * { equation, root } when a student could get stuck on a fraction power, else null.
 * `root` is the same equation written with a root the step solver can finish, or null when there is none.
 */
export const fractionPowerProblem = (question = {}) => {
  if (question.questionFamily || question.generator || question.mode === 'linearIntercepts' || question.targetForm) return null;
  if ((question.objective?.kind || 'isolate') !== 'isolate') return null;
  const equation = String(relationSourceFromQuestion(question) ?? '').replace(/\$/g, '').trim();
  // An inequality or an absolute value is another kind of question, and a template has no equation yet.
  if (!equation.includes('^') || /\{\{|[|<>≤≥]|\\(?:leq?|geq?|lt|gt)(?![A-Za-z])/.test(equation) || equation.split('=').length !== 2) return null;
  const letters = new Set(equation.replace(/\\[A-Za-z]+/g, ' ').match(/[A-Za-z]/g) || []);
  if (letters.size !== 1) return null;
  const [variable] = letters;
  const { text, powers } = powersAsRoots(equation, variable);
  if (!powers.length) return null;
  const asRoot = parseRadicalEquation(text, { variable });
  if (asRoot.reason === 'cancelled-radical') return null; // The power goes away by itself.
  const finishes = powers.every(({ numerator }) => numerator === 1) && isSupportedRadicalEquation(text, { variable });
  return { equation, root: finishes ? text : null };
};

/** What Pre-Flight says about it, after the question's name. */
export const fractionPowerWarning = ({ equation, root }) => `has a power written as a fraction in its equation, "${equation}". The step solver has no tool that undoes such a power, so a student can get stuck. ${root
  ? `Write it as a root instead: "${root}". Then import the lesson again, or add "relationWorkspace": true.`
  : 'Writing it as a root would not help with this one. Ask it another way, such as with an answer box.'}`;
