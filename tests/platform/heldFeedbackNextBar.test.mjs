// A HELD QUIZ'S WAY ON MUST NOT SAY WHETHER THE ANSWER WAS RIGHT.
//
// Found by job G2 in the teacher harness (?server=1): once a one-try quiz item
// closed, a big "Next Question" card read "You got it — keep going" after a
// right answer and "This question is closed — keep going" after a wrong one,
// while the same screen said "Your teacher will release correctness feedback".
// Product decision 3 and the feedback policy hold correctness until release.
//
// That card is gone (polish walk, row 415): the action bar's button is the one
// way on. So the rule is held on the whole screen: with feedback held, a right
// and a wrong answer leave the same way on, and nothing says "You got it".
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { closeEngine, decode, renderEngine } from './helpers/actionBarRender.mjs';

after(closeEngine);

const closed = async (status, showOutcomeFeedback) => decode((await renderEngine({
  role: 'quiz',
  record: { status, attemptCount: 1, totalAttempts: 1 },
  props: { onNextQuestion: () => {}, showOutcomeFeedback, sectionLabel: 'Quiz' },
})).html);
const wayOn = (html) => (html.match(/<button[^>]*data-way-on[\s\S]*?<\/button>/g) || []);

test('feedback held: a right and a wrong answer leave the same one way on, with no verdict in it', async () => {
  const right = await closed('correct', false);
  const wrong = await closed('expired', false);
  assert.equal(wayOn(right).length, 1);
  assert.deepEqual(wayOn(wrong), wayOn(right), 'the button carries no verdict');
  assert.equal(wrong, right, 'the whole held screen is the same');
  for (const html of [right, wrong]) assert.doesNotMatch(html, /You got it|keep going/);
});

test('feedback shown (practice, or released): still one way on, the same button', async () => {
  const right = await closed('correct', true);
  assert.equal(wayOn(right).length, 1);
  assert.deepEqual(wayOn(await closed('expired', true)), wayOn(right));
});
