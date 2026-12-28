// WCAG 2.1 2.2.2: what blinks or pulses on its own for more than five seconds needs a way to stop it. Nothing of ours
// has one, so nothing of ours pulses without end (2026-12-23: eight marks did).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('../../src/', import.meta.url);
// Shown only while something loads, and the caret of a text box: neither is content beside other content.
const ALLOWED = ['LoginScreen.css mm-auth-spin', 'components/calculator/graphing/graphingCalculator.css gc-blink'];
const files = readdirSync(root, { recursive: true }).filter((file) => /\.(css|jsx?)$/.test(file));
const animations = files.flatMap((file) => [...readFileSync(new URL(file, root), 'utf8')
  .matchAll(/([\w-]+) (\d*\.?\d+)(m?s)\b([^;'"`\n]*)/g)]
  .filter(([, name]) => /pulse|blink|spin|flash|bump/i.test(name))
  .map(([, name, time, unit, rest]) => ({ at: `${file} ${name}`, seconds: Number(time) / (unit === 'ms' ? 1000 : 1), rest })));

test('nothing pulses without end', () => {
  assert.ok(animations.length >= 8, `${animations.length} read`);
  assert.deepEqual(animations.filter(({ at, rest }) => /\binfinite\b/.test(rest) && !ALLOWED.includes(at)).map(({ at }) => at), []);
  const endless = files.filter((file) => /animation[^;\n]*\binfinite\b|iterations:\s*Infinity/.test(readFileSync(new URL(file, root), 'utf8')));
  assert.deepEqual(endless.sort(), ALLOWED.map((entry) => entry.split(' ')[0]).sort());
});

test('and each that repeats is done within five seconds', () => {
  const long = animations.map(({ at, seconds, rest }) => ({ at, total: seconds * Number(rest.match(/(?:^|\s)(\d+)(?=\s|$)/)?.[1] || 1) }))
    .filter(({ total }) => total > 5);
  assert.deepEqual(long, []);
});
