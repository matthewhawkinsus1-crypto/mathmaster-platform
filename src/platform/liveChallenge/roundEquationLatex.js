/*
 * THE EQUATION OF A ROUND SOLVED IN THE ALGEBRA WORKSPACE, as mathematics.
 *
 * A Solver Race question's prompt is "Solve for x using the algebra
 * workspace." and its equation travels beside it, written for the workspace to
 * parse (`2*(x+3)-6 = 6`, `|x-6| <= 5`). The student's workspace draws it; the
 * projector and the console had only the prompt. A question whose own prompt
 * already writes its equation gets nothing more.
 *
 * Pure: no React, no I/O.
 */
const TERM = String.raw`(?:\([^()]*\)|[A-Za-z]|\d+(?:\.\d+)?)`;
const FRACTION = new RegExp(String.raw`(${TERM}(?:\*${TERM})*)\/(${TERM})`, 'g');
const bare = (part) => (/^\([^()]*\)$/.test(part) ? part.slice(1, -1) : part);

export const plainEquationToLatex = (value) => String(value ?? '').trim()
  .replace(FRACTION, (match, top, bottom) => `\\frac{${bare(top)}}{${bare(bottom)}}`)
  .replace(/(\d)\s*\*\s*(?=\d)/g, '$1 \\cdot ')
  .replace(/\s*\*\s*/g, '')
  .replace(/<=/g, '\\le ')
  .replace(/>=/g, '\\ge ');

/** The round's equation in LaTeX, or '' when it has none or its prompt already shows one. */
export const roundEquationLatex = (question) => {
  if (question?.pathToolId !== 'stepAlgebra') return '';
  if (/[=<>≤≥]|\\(?:le|ge|lt|gt)(?![A-Za-z])/.test(String(question.prompt ?? ''))) return '';
  const written = String(question.tool?.equationLatex || question.tool?.equation || '').trim();
  if (!written) return '';
  return written.includes('\\') ? written : plainEquationToLatex(written);
};

/**
 * How many ems wide an equation can draw, never fewer than it does: a sign with
 * its spacing is at most 1.34, a bracket 0.42, a digit or letter 0.6 (the polish
 * fixes lane measured 4,363 equations against it). A screen divides its width by
 * this, so a short count would cut off a digit.
 */
export const equationEms = (latex) => Number([...String(latex).replace(/\\(?:le|ge|cdot)(?![a-z])/g, '=').replace(/\\[a-z]+|[\s{}$^]/g, '')]
  .reduce((ems, sign) => ems + (/[-+=<>]/.test(sign) ? 1.34 : /[()|]/.test(sign) ? 0.42 : 0.6), 0.5).toFixed(2));
