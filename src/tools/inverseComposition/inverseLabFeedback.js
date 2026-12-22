/*
 * WHAT THE INVERSE AND COMPOSITION LAB SAYS ABOUT A MISS.
 *
 * It said "The arithmetic is right, but the domain restriction is not"
 * whenever the restriction was wrong, with the number box empty or wrong
 * beside it. Nothing is called right here unless the shared grader marked that
 * part right, an empty box is called empty, and every part that missed is
 * named. One hint follows, for the first part that holds a wrong answer. No
 * line states a value.
 */
const NAMES = Object.freeze({
  fog: '(f ∘ g)',
  gof: '(g ∘ f)',
  inverse: 'the inverse value',
  restriction: 'the domain restriction',
});

const joined = (ids) => {
  const names = ids.map((id) => NAMES[id]);
  return names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
};
const sentence = (ids, one, many) => {
  const line = `${joined(ids)} ${ids.length === 1 ? one : many}`;
  return line.charAt(0).toUpperCase() + line.slice(1);
};

const HINTS = Object.freeze({
  compositions: 'Work the inside function first, then put its output into the outside function.',
  fog: 'In (f ∘ g), g acts first.',
  gof: 'In (g ∘ f), f acts first.',
  inverse: 'f⁻¹ undoes f, so f⁻¹(f(x)) has to give you back the x you started with.',
  // An x off the side of the vertex that f keeps: f⁻¹ returns its mirror image.
  inverseOffBranch: 'f⁻¹ only returns inputs from the side of the vertex that f keeps.',
  parabola: 'A parabola only becomes one-to-one when you keep a single side of its vertex.',
  otherFunction: 'Ask whether two different inputs of f ever give the same output.',
});

/**
 * @param parts            the shared grader's parts for this view
 * @param quadratic        f is a quadratic
 * @param inverseAvailable the screen shows a box for the inverse value
 * @param returnsX         f⁻¹(f(x)) is the x the question gave
 */
export const inverseLabMissMessage = ({ parts = [], quadratic = false, inverseAvailable = true, returnsX = true } = {}) => {
  const asked = (Array.isArray(parts) ? parts : []).filter((part) => Object.hasOwn(NAMES, part?.id))
    .filter((part) => part.id !== 'inverse' || inverseAvailable);
  const ids = (test) => asked.filter(test).map((part) => part.id);
  const right = ids((part) => part.isCorrect === true);
  const empty = ids((part) => part.isCorrect !== true && part.isComplete !== true);
  const wrong = ids((part) => part.isCorrect !== true && part.isComplete === true);
  const hint = wrong.includes('fog') && wrong.includes('gof') ? HINTS.compositions
    : wrong[0] === 'inverse' && !returnsX ? HINTS.inverseOffBranch
      : wrong[0] === 'restriction' ? (quadratic ? HINTS.parabola : HINTS.otherFunction)
        : HINTS[wrong[0]];
  return [
    right.length ? `${sentence(right, 'is right', 'are right')}.` : '',
    wrong.length ? `${sentence(wrong, 'is not right yet', 'are not right yet')}.` : '',
    empty.length ? `${sentence(empty, 'is still empty', 'are still empty')}.` : '',
    hint || '',
  ].filter(Boolean).join(' ') || 'Not yet. Compare your work with the question.';
};
