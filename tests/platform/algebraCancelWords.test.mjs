import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// With hints off, a student read "Cancellation is active directly on the
// equation." over a grey line that looked like a stuck scroll bar (polish
// walk, row 454).
const core = readFileSync('src/StepByStepAlgebraCore.jsx', 'utf8');
const css = readFileSync('src/StepByStepAlgebra.css', 'utf8');

test('with hints off the line says what to do, and never what cancels', () => {
  assert.doesNotMatch(core, /Cancellation is active/);
  const line = core.match(/: `(You can cross out[^`]+)`\}/)[1];
  assert.equal(line, 'You can cross out parts of the equation that cancel. Click, tap or slash one, or ${CANCEL_KEYS}.');
  assert.doesNotMatch(line, /opposite|factor|term|pair|cancellationModel/);
});

test('the balance beam is drawn only while it has something to show', () => {
  assert.match(css.match(/\n\.algebra-balance-beam \{[^}]*\}/)[0], /opacity: 0;/);
  assert.match(css, /\.algebra-balance-beam\.tilt-left,\n\.algebra-balance-beam\.tilt-right,\n\.algebra-balance-beam\.algebra-balance-pulse \{\n {2}opacity: 1;/);
});
