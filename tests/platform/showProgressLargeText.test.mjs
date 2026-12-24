import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// At 200% text a phone's "Show progress" was cut at the edge of the screen: its
// frame stayed 76px while its words grew (polish walk, row 412).
test('a phone\'s "Show progress" button grows with its words', () => {
  const rules = [...readFileSync('src/App.css', 'utf8').matchAll(/\.mathmaster-focus-view-button \{([^}]*)\}/g)].map((rule) => rule[1]);
  const capped = rules.filter((rule) => /max-width/.test(rule));
  assert.ok(capped.length > 0);
  capped.forEach((rule) => assert.match(rule, /max-width: calc\(76 \* var\(--mm-px\)\);/));
});
