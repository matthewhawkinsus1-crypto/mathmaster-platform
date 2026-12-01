// Worked solution review for radicalWorkshop (contract: ../toolSolutionReview.js, textOnlyReview).
//
// Every mode has one simplest answer, which the shared grader
// (functions/shared/serverGrading/tools/radicalWorkshop.mjs) recomputes from
// the question's own radicand, base, index and power. The review writes the
// steps that reach it, then GRADES THE ANSWER IT STATES with that grader: if
// the grader would not accept it exactly as written, the review is null —
// never a guess. Null too for a question the grader cannot read.
import radicalWorkshopGrader, { radicalWorkshopAnswer } from '../../../../functions/shared/serverGrading/tools/radicalWorkshop.mjs';
import { readRadicalWorkshopQuestion } from '../../../../functions/shared/toolMath/radicalWorkshop/radicalWorkshopModel.mjs';
import { rootLatex, rootWord } from '../../../../functions/shared/toolMath/radicalWorkshop/radicalMath.mjs';

export const implemented = true;

const typedLatex = (text) => String(text).replace(/\^(\d+)/g, '^{$1}').replace(/\|([^|]+)\|/g, '\\left|$1\\right|');

export const buildRadicalWorkshopReview = (question = {}) => {
  const model = readRadicalWorkshopQuestion(question);
  if (model.errors.length) return null;
  const answer = radicalWorkshopAnswer(question);
  if (!answer) return null;
  let work;
  let steps;
  let items;
  let why;
  if (model.mode === 'simplify') {
    work = { perfect: answer.perfect, leftover: answer.leftover, outside: answer.outside, inside: answer.inside };
    const word = rootWord(model.index);
    steps = [
      `Factor the radicand: $${typedLatex(model.radicandText)} = ${typedLatex(answer.perfect)} \\cdot ${typedLatex(answer.leftover)}$, where $${typedLatex(answer.perfect)}$ is the largest perfect ${word}.`,
      `Take the ${word} root of the perfect ${word}${model.coefficient === 1 ? '' : ` and multiply by the $${model.coefficient}$ already outside`}: that goes outside the root.`,
      `What is left, $${typedLatex(answer.inside)}$, stays inside: it has no perfect ${word} factor.`,
    ];
    items = [{ label: 'Simplest form', value: `$${model.givenLatex} = ${answer.latex}$` }];
    why = model.expected.absVars.length
      ? 'An even root is never negative, so an odd power of a variable that comes out is written in absolute value bars.'
      : null;
  } else if (model.mode === 'toExponent') {
    work = { coefficient: String(model.coefficient), base: answer.base, numerator: String(answer.numerator), denominator: String(answer.denominator) };
    steps = [
      `The index of the root, $${model.index}$, is the denominator of the exponent.`,
      `The power, $${model.power}$, is the numerator.`,
      ...(answer.numerator !== model.power ? [`Write the exponent in lowest terms: $\\frac{${model.power}}{${model.index}} = \\frac{${answer.numerator}}{${answer.denominator}}$.`] : []),
    ];
    items = [{ label: 'Rational exponent form', value: `$${model.givenLatex} = ${answer.latex.replace(/\^\{(\d+)\/(\d+)\}/, '^{\\frac{$1}{$2}}')}$` }];
    why = model.coefficient === 1 ? null : `The $${model.coefficient}$ is outside the root, so it is not raised to the power.`;
  } else {
    work = { coefficient: String(model.coefficient), index: String(answer.index), base: answer.base, power: String(answer.power), placement: model.radicalForm === 'outside' ? 'outside' : 'inside' };
    steps = [
      `The denominator of the exponent, $${model.denominator}$, is the index of the root.`,
      `The numerator, $${model.numerator}$, is the power.`,
    ];
    const inner = model.numerator === 1 ? model.base.text : `${model.base.text}^{${model.numerator}}`;
    const outsideForm = `\\left(${rootLatex(model.denominator, model.base.text)}\\right)^{${model.numerator}}`;
    const c = model.coefficient === 1 ? '' : String(model.coefficient);
    items = [{
      label: 'Radical form',
      value: model.radicalForm === 'outside' ? `$${c}${outsideForm}$` : `$${c}${rootLatex(model.denominator, inner)}$${model.radicalForm === 'any' && model.numerator > 1 ? `, or $${c}${outsideForm}$` : ''}`,
    }];
    why = null;
  }
  const result = radicalWorkshopGrader.grade(question, work);
  if (!result.graded || !result.isCorrect) return null;
  return { title: 'Solution review', items, steps, why };
};
