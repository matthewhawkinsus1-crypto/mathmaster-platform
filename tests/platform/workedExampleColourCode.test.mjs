/*
 * A WORKED EXAMPLE'S COLOUR CODE IS HOW A STEP IS DRAWN, NOT WHAT IT SAYS.
 *
 * The Algebra I Module 4 examples colour the parts that go together
 * (\textcolor{var(--mm-info-text)}{…}) and strike out, in red, what cancels
 * (\cancel{…}). Two readers must see through that:
 *   - read aloud (speechText.js) says the mathematics, never the colour, and
 *     says a struck-out part with "crossed out" ("tachado" in Spanish), so a
 *     listener hears what the picture shows;
 *   - the example guard (authoredExampleGuard.js) reads a coloured or
 *     struck-out step as its contents, so a coloured step that writes the
 *     question's own answer is still caught and the example hidden.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mathToSpeech, speechTextFor } from '../../src/platform/language/speechText.js';
import { authoredExampleLeak } from '../../src/platform/supports/workedExample/authoredExampleGuard.js';

const colour = (token, body) => `\\textcolor{var(--mm-${token})}{${body}}`;
const cut = (body) => colour('error-text', `\\cancel{${body}}`);

test('read aloud never says a colour, and says a cancellation "crossed out"', () => {
  const step = `${colour('info-text', 'x^4')} \\cdot ${cut('x')}`;
  assert.equal(mathToSpeech(step), 'x to the power 4 times x crossed out');
  assert.equal(mathToSpeech(step, { language: 'es' }), 'x a la potencia 4 por x tachado');
  assert.equal(mathToSpeech(`\\sqrt{${cut('2 \\cdot 2')} \\cdot ${colour('accent-text', '5')}}`), 'the square root of 2 times 2 crossed out times 5 end root');
  assert.equal(mathToSpeech('{\\color{red} y} + 1'), 'y plus 1');
  assert.doesNotMatch(speechTextFor(`Simplify $${colour('success-text', '6')}\\sqrt{${colour('accent-text', '5')}}$.`), /var|mm|text|minus/);
});

test('a coloured or struck-out step that writes the question\'s answer still hides the example', () => {
  const question = { questionId: 'q', prompt: 'Simplify $x^4 \\cdot x^6$.', answerFields: [{ id: 'a', answer: 'x^10' }] };
  const exampleShowing = (show) => ({
    prompt: 'Simplify $y^2 \\cdot y^3$.',
    answer: 'y^5',
    steps: [{ show: 'Add the exponents.', why: 'Same base.' }, { show, why: 'The result.' }],
  });
  assert.equal(authoredExampleLeak(question, exampleShowing(`$${colour('success-text', 'x^{10}')}$`))?.value, 'x^10');
  assert.equal(authoredExampleLeak(question, exampleShowing(`$${cut('x^{10}')}$`))?.value, 'x^10');
  assert.equal(authoredExampleLeak(question, exampleShowing(`$${colour('success-text', 'y^{5}')}$`)), null, 'its own sibling answer, coloured, is fine');
});

// Before the guard read a colour as its contents, a number result in colour
// ("3³ = 27" with the 27 in green) was not read as a result, and an example
// that worked the question's own numbers was shown.
test('a number answer stated in colour, as a result, still hides the example', () => {
  const question = { questionId: 'q', prompt: 'Find $3^2 \\cdot 3^1$.', answerFields: [{ id: 'a', answer: '27' }] };
  const exampleShowing = (show) => ({
    prompt: 'Find $2^2 \\cdot 2^1$.',
    answer: '8',
    steps: [{ show: 'Add the exponents.', why: 'Same base.' }, { show, why: 'The result.' }],
  });
  [
    `$3^3 = ${colour('success-text', '27')}$`,
    `$${colour('info-text', '3^3')} = ${colour('success-text', '27')}$`,
    `$${colour('success-text', 'x = 27')}$`,
  ].forEach((show) => assert.equal(authoredExampleLeak(question, exampleShowing(show))?.value, '27', show));
  assert.equal(authoredExampleLeak(question, exampleShowing(`$2^3 = ${colour('success-text', '8')}$`)), null, 'its own result, coloured, is fine');
});
