// The keyboard link "Skip to main content" is for the screen: it was printed at the foot of every sheet (polish walk row 153).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../../src/index.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

test('the link is left out on paper, by a rule after the one that draws it', () => {
  const drawn = css.indexOf('.mm-skip-link {');
  const paper = css.indexOf('@media print { .mm-skip-link { display: none; } }');
  assert.ok(drawn >= 0 && paper > drawn);
});

test('on screen nothing changes: it waits above the page and a keyboard brings it to the top left', () => {
  const rule = css.match(/\.mm-skip-link \{([^}]*)\}/)[1];
  assert.match(rule, /position: fixed;\s*left: 8px;\s*top: -200px;/);
  assert.match(css, /\.mm-skip-link:focus \{ top: 8px; \}/);
});
