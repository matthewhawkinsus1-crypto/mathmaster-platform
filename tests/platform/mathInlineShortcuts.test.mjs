// CF1 (docs/plans/2026-12-18-five-classroom-faults.md, fault 4b/4c): a
// variable typed twice stays xx and + then - stays +-, in every math field a
// student types in. The real keyboard proof is tests/browser/mathEntryContract.mjs
// (its "TYPING SHORTCUTS" cases); this holds the table and the wiring.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DROPPED_INLINE_SHORTCUTS, dropTypingTraps, withoutTypingTraps } from '../../src/platform/math/mathInlineShortcuts.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

// The part of MathLive 0.110's default table this change is about, as the field reports it.
const DEFAULTS = Object.freeze({
  xx: '\\times', '+-': '\\pm', '*': '\\cdot', '<=': '\\le', '>=': '\\ge', '!=': '\\ne', pi: '\\pi', sqrt: '\\sqrt{#0}', oo: '\\infty',
});

test('xx and +- are taken out; every other shortcut, the owner kept, stays as it was', () => {
  assert.deepEqual([...DROPPED_INLINE_SHORTCUTS], ['xx', '+-']);
  const kept = withoutTypingTraps(DEFAULTS);
  assert.equal('xx' in kept, false);
  assert.equal('+-' in kept, false);
  for (const trigger of ['*', '<=', '>=', '!=', 'pi', 'sqrt', 'oo']) assert.equal(kept[trigger], DEFAULTS[trigger], trigger);
  // The table given is not changed in place: MathLive hands back its own.
  assert.equal(DEFAULTS.xx, '\\times');
});

test('a field\'s own additions survive, in either order (the secure field\'s "and" and "or")', () => {
  const secure = { ...withoutTypingTraps(DEFAULTS), and: '\\operatorname{and}', or: '\\operatorname{or}' };
  assert.equal(withoutTypingTraps(secure), secure, 'a table with nothing to drop comes back as it was');
  const other = withoutTypingTraps({ ...DEFAULTS, and: '\\operatorname{and}' });
  assert.equal(other.and, '\\operatorname{and}');
  assert.equal('xx' in other, false);
  assert.equal(withoutTypingTraps(null), null);
  assert.equal(withoutTypingTraps(undefined), undefined);
});

test('dropTypingTraps writes the field\'s table once, and only when something changes', () => {
  let writes = 0;
  let table = { ...DEFAULTS };
  const field = {
    get inlineShortcuts() { return table; },
    set inlineShortcuts(next) { writes += 1; table = next; },
  };
  dropTypingTraps(field);
  assert.equal(writes, 1);
  assert.equal('xx' in table, false);
  assert.equal('+-' in table, false);
  dropTypingTraps(field);
  assert.equal(writes, 1, 'nothing to drop: no second write');
  dropTypingTraps(null);
});

test('every math field a student types in drops them: MathInput, the calculator, the secure field', () => {
  const mathInput = executableSource(read('src/MathInput.jsx'));
  const setup = region(mathInput, "mathField.mathVirtualKeyboardPolicy = 'manual';", 'const handleInput', 'MathInput field setup');
  assert.match(setup, /dropTypingTraps\(mathField\)/, 'MathInput sets its field up without the two pairs');

  const calculator = executableSource(read('src/components/CalculatorPanel.jsx'));
  const calculatorSetup = region(calculator, "mathField.mathVirtualKeyboardPolicy = 'manual';", 'const handleInput', 'calculator field setup');
  assert.match(calculatorSetup, /dropTypingTraps\(mathField\)/, 'the calculator sets its field up without the two pairs');

  const secure = executableSource(read('src/components/assessment/SecureMathAnswerField.jsx'));
  const words = region(secure, 'const applyWordShortcuts', 'applyWordShortcuts();', 'secure word shortcuts');
  assert.match(words, /inlineShortcuts\s*=\s*\{\s*\.\.\.withoutTypingTraps\(mathField\.inlineShortcuts\)/, 'the secure field rebuilds its table without the two pairs');
});
