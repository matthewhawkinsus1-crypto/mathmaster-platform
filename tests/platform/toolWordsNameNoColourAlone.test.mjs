// WCAG 2.1 1.3.3: a tool's words do not send a student to a part of the figure by its colour alone. The accessibility
// report said one tool did (Systems Workspace); Graphing 2 and the area model did too (2026-12-23).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('../../src/tools/', import.meta.url);
const COLOUR_ALONE = /\b(?:red|green|blue|purple|orange|yellow|gr[ae]y)\s+(?:points?|cells?|overlap|region|area|shaded)\b/gi;
// The point's coordinates follow at once, so the colour is not what names it.
const ALSO_NAMED = /^purple point \$\{formatPoint\(/i;

const spoken = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const found = (source) => [...spoken(source).matchAll(COLOUR_ALONE)]
  .filter((match) => !ALSO_NAMED.test(spoken(source).slice(match.index)))
  .map(([words]) => words);

test('no tool names a point, a cell or a region by its colour alone', () => {
  const files = readdirSync(root, { recursive: true }).filter((file) => /\.jsx?$/.test(file));
  assert.ok(files.length > 100, `${files.length} tool files read`);
  const named = files.flatMap((file) => found(readFileSync(new URL(file, root), 'utf8')).map((words) => `${file}: "${words}"`));
  assert.deepEqual(named, []);
});

test('the check sees the words it is for', () => {
  assert.deepEqual(found("'Check each red cell: multiply' // the green overlap"), ['red cell']);
  assert.deepEqual(found('`Is the purple point ${formatPoint(x, y)} in it?`'), []);
});
