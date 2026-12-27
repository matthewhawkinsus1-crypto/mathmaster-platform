// ON A SMALL PHONE IN A TEST, THE LINE BEING TYPED IS IN SIGHT.
//
// The graph kept 150px and the keypad its own height, so on a 360 or 375 wide phone the list between them had none: the
// student typed a line they could not see. secureExamNavigation.mjs looks at it in a real browser (CI runs it). This holds
// the three things the layout must not lose: the list's room, a graph that is never nothing, and a way to scroll the rest.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../../src/components/calculator/graphing/graphingCalculator.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const rule = css.match(/\.gc-work\[data-stacked='true'\]:not\(\[data-list='hidden'\]\):has\(> \.gc-keys\)\s*\{([^}]*)\}/)?.[1] || '';

test('with the keys up, the list keeps its bar and a line, and the graph gives the room but never all of it', () => {
  const [, graph, list] = rule.match(/grid-template-rows:\s*minmax\((\d+)px, max\(150px, [^;]*?\)\)\s+minmax\(calc\((\d+)px \+ 0\.75rem\), 1fr\) auto;/) || [];
  assert.ok(Number(graph) >= 4, `the graph may shrink to ${graph}px`);
  // The list's bar is 51px and a line 49px beside its text, which grows with the reader's text size.
  assert.ok(Number(list) >= 100, `the list may shrink to ${list}px`);
});

test('what still does not fit is scrolled to, not cut off', () => {
  assert.match(rule, /overflow-y: auto;/);
});
