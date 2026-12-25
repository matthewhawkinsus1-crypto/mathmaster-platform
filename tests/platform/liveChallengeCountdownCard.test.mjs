// THE STUDENT'S 3 · 2 · 1 CARD HOLDS WHAT IT SAYS.
//
// The countdown was laid over an empty box 220 pixels tall; its lights, number and line of words need more, and spilled
// over the card's edges. While it counts it now shares one grid cell with that box, so the taller sets the height. GO
// is laid over the question as before and moves nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync('src/components/liveChallenge/LiveChallengeStudent.jsx', 'utf8');
const theme = readFileSync('src/components/liveChallenge/grandPrixTheme.js', 'utf8');

test('the countdown is in the flow while it counts, and laid over the question only at GO', () => {
  const card = page.match(/<div data-mm-round-countdown=[^\n]*/)?.[0] || '';
  assert.match(card, /roundStarted \? \{ position: 'absolute', inset: 0 \} : \{ position: 'relative' \}/);
  assert.match(page, /className=\{roundStarted \? undefined : 'mm-gp-count-stack'\}/);
  assert.match(page, /data-mm-question-at-go="1" style=\{\{ minHeight: 220 \}\}/, 'never shorter than it was');
  assert.match(theme, /\.mm-gp-count-stack \{ display: grid; \}/);
  assert.match(theme, /\.mm-gp-count-stack > \* \{ grid-area: 1 \/ 1; min-width: 0; \}/);
});
