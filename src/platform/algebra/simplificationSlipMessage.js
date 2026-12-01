/*
 * WHAT A WRONG SIMPLIFICATION IS TOLD (thanksgiving packet tool check).
 *
 * After a balanced move, Step Algebra asks for each side's simpler form. A
 * wrong one used to get "The balanced move remains available. Revise the right
 * side expression; equivalent algebraic forms are accepted.", which a
 * struggling student could not act on. It now names the expression the student
 * was simplifying — the one already on the board, e.g. 7 + 12 — and asks for
 * the arithmetic again. It never names the simplified value (TL41: that is
 * usually the answer itself), nor guesses at the slip.
 */

/** The board's expression (its LaTeX, as drawn) in plain text: 7 + 12, 15/3, −1(8). */
export const plainExpression = (latex) => {
  let text = String(latex ?? '').replace(/\\left|\\right/g, '');
  // \frac{a}{b} → a/b, innermost first; a numerator or denominator of more than one term keeps brackets.
  const group = (part) => (/^[\w.]+$/.test(part.trim()) ? part.trim() : `(${part.trim()})`);
  for (let guard = 0; guard < 10 && /\\frac\{([^{}]*)\}\{([^{}]*)\}/.test(text); guard += 1) {
    text = text.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (match, top, bottom) => `${group(top)}/${group(bottom)}`);
  }
  return text
    .replace(/\\cdot|\\times/g, ' · ')
    .replace(/\\,|\\ /g, ' ')
    .replace(/[{}]/g, '')
    .replace(/-/g, '−')
    .replace(/\s+/g, ' ')
    .trim();
};

/** targets: the move's simplification targets that were wrong ({ side, latex }: the side as drawn after the move). */
export const simplificationSlipMessage = (targets = []) => {
  if (targets.length === 1) {
    return `That is not equal to ${plainExpression(targets[0].latex)}. Try the arithmetic again.`;
  }
  const bySide = Object.fromEntries(targets.map((target) => [target.side, plainExpression(target.latex)]));
  return `Your left side is not equal to ${bySide.left}, and your right side is not equal to ${bySide.right}. Try the arithmetic again.`;
};
