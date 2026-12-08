// Review fixes on the graphing-calculator stack (#742–#747): π beside a letter, letters given other letters'
// numbers, a·sin(x) with a slider for a, a slider's range while it is dragged, where the panel opens on an
// ordinary assignment and a focused answer box it covers.
//
// Lines are TYPED here, key by key, through applyMathKey (what MathLine.jsx and the on-screen keys call) and the
// list reducer, then read by parseCalculatorRows, as the panel does: typing p, i makes π, so a test that only
// passes the text "pi" would miss the bug these fix.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENTRY_KINDS, letterDefinedBy, parseCalculatorRows } from '../../src/platform/assessment/graphingCalculatorModel.js';
import { applyMathKey, canonicalMathText, evaluationText } from '../../src/platform/assessment/graphingMathText.js';
import { calculatorReducer, createCalculatorState, sliderReach } from '../../src/platform/assessment/graphingCalculatorState.js';
import { calculatorCornerPosition, calculatorScrollToUncover, uncoveringCalculatorPosition } from '../../src/components/calculatorPanelGeometry.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

// Type each key into an empty line, as a student does ('π' is the keypad's π key).
const typed = (keys) => [...keys].reduce((line, key) => applyMathKey(line.text, line.caret, key), { text: '', caret: 0 }).text;
// Type several lines into the calculator's list, then read the list as the panel does.
const list = (...lines) => {
  let state = createCalculatorState();
  lines.forEach((keys, index) => {
    if (index > 0) state = calculatorReducer(state, { type: 'add' });
    state = calculatorReducer(state, { type: 'setText', id: state.rows[index].id, text: typed(keys) });
  });
  return { texts: state.rows.map((row) => row.text), entries: parseCalculatorRows(state.rows) };
};
const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-9, `${message}: ${actual} is not ${expected}`);

test('π typed beside a letter is π times that letter (typed p, i or with the π key)', () => {
  assert.equal(typed('y=pix'), 'y=πx', 'typing p, i stores π');
  for (const keys of ['y=pix', 'y=πx']) {
    const [line] = list(keys).entries;
    assert.equal(line.kind, ENTRY_KINDS.FUNCTION, `${keys}: ${line.error}`);
    close(line.evaluate(2), 2 * Math.PI, keys);
  }
  close(list('y=2πx').entries[0].evaluate(1), 2 * Math.PI, 'y = 2πx');
  close(list('y=xπ').entries[0].evaluate(3), 3 * Math.PI, 'y = xπ');
  close(list('y=sin(πx)').entries[0].evaluate(0.5), 1, 'y = sin(πx)');
  // 2π(x) is 2·π·x: π is never a function to call.
  const call = list('y=2π(x)').entries[0];
  assert.equal(call.kind, ENTRY_KINDS.FUNCTION, call.error);
  close(call.evaluate(1), 2 * Math.PI, 'y = 2π(x)');
  close(list('y=π(x+1)').entries[0].evaluate(1), 2 * Math.PI, 'y = π(x + 1)');
  // A = πr² with r on another line: A is r's circle's area.
  const { entries: [area] } = list('A=πr^2', 'r=3');
  assert.deepEqual([area.kind, area.name], [ENTRY_KINDS.SLIDER, 'a'], area.error);
  close(area.value, 9 * Math.PI, 'A = πr²');
  // A line saved or pasted with the word pi is rewritten to π, and means the same.
  assert.equal(canonicalMathText('y = 2pix'), 'y=2πx');
  assert.equal(evaluationText('y=2πx'), 'y=2pi*x');
  assert.equal(evaluationText('y=xπ'), 'y=x*pi');
  assert.equal(evaluationText('y=2π(x)'), 'y=2pi*(x)');
  // Still whole: sin(x) is a call, x(x + 1) is read by the model, and pi alone is pi.
  assert.equal(evaluationText('y=sin(x)+π'), 'y=sin(x)+pi');
});

test('a letter given other letters\' numbers shows its value, not a slider, and never an undefined line number', () => {
  const { entries: [h, c] } = list('h=1', 'C=5h+20');
  assert.deepEqual([h.kind, h.value, h.adjustable], [ENTRY_KINDS.SLIDER, 1, true], 'h = 1 is a plain number: a slider');
  assert.deepEqual([c.kind, c.name, c.value, c.adjustable], [ENTRY_KINDS.SLIDER, 'c', 25, false], c.error);
  // Above the letters it uses, or through a chain of them.
  const chain = list('b=a+1', 'y=bx', 'a=2').entries;
  assert.deepEqual([chain[0].value, chain[0].adjustable, chain[1].evaluate(2)], [3, false, 6]);
  const deep = list('d=c+1', 'c=b+1', 'b=a+1', 'a=1').entries;
  assert.deepEqual(deep.map((entry) => entry.value), [4, 3, 2, 1]);
  // A sum or a fraction is not a slider either: a drag would overwrite what was typed.
  assert.equal(list('a=1/2').entries[0].adjustable, false);
  assert.equal(list('a=2+3').entries[0].adjustable, false);
  assert.equal(list('a=-2.5').entries[0].adjustable, true, 'a signed number is plain');
  // A letter with no number yet says so; a loop never gets one; a letter cannot be its own value.
  assert.equal(list('C=5h+20').entries[0].error, '"h" has no value yet. Give it one on its own line, like h = 1.');
  const loop = list('a=b+1', 'b=a+1').entries;
  assert.deepEqual(loop.map((entry) => entry.kind), [ENTRY_KINDS.ERROR, ENTRY_KINDS.ERROR]);
  assert.equal(list('a=a+1').entries[0].code, 'self');
  // Set twice: the first line keeps it, and the second says which line, a real line number.
  const twice = list('C=5h+20', 'h=1', 'c=4').entries;
  assert.equal(twice[0].value, 25);
  assert.equal(twice[2].error, 'c already has a value on line 1.');
  const pending = list('C=5h+20', 'c=4').entries;
  assert.equal(pending[1].error, 'c is already set on line 1.');
  for (const entries of [twice, pending, loop, list('h=1', 'C=5h+20', 'b=a+1', 'a=2').entries]) {
    entries.forEach((entry) => assert.doesNotMatch(String(entry.error || ''), /NaN|undefined/));
  }
  // The letter a line defines, known from its text before anything has a value.
  assert.deepEqual(['C=5h+20', 'm=2', 'y=mx', 'f(x)=x', 'x=3', 'a<2', 'y1~mx1+b', 'e=1'].map(letterDefinedBy), ['c', 'm', null, null, null, null, null, null]);
});

test('the panel: sliders only for plain numbers, a definition shows "= value", the left-side letter is never offered', () => {
  const PANEL = executableSource(readFileSync(new URL('../../src/components/assessment/GraphingCalculatorPanel.jsx', import.meta.url), 'utf8'));
  // The range input is drawn only for an adjustable letter.
  assert.match(PANEL, /\{entry\?\.kind === ENTRY_KINDS\.SLIDER && entry\.adjustable && \(\s*<input\s+type="range"/);
  // Its caption is the value, shown under the row.
  assert.match(PANEL, /if \(entry\.kind === ENTRY_KINDS\.SLIDER && !entry\.adjustable\) return `= \$\{formatNumber\(entry\.value\)\}`;/);
  assert.match(PANEL, /const statusShown = isError \|\| entry\?\.kind === ENTRY_KINDS\.EQUATION \|\| \(entry\?\.kind === ENTRY_KINDS\.SLIDER && !entry\.adjustable\);/);
  // "Add sliders" leaves out the letter the line defines, and every letter another line defines.
  const wanted = region(PANEL, 'const ownName =', ': [];', 'the letters offered a slider');
  assert.match(wanted, /letterDefinedBy\(line\.text\)/);
  assert.match(wanted, /name !== ownName && !definedLetters\.has\(name\)/);
  assert.match(PANEL, /isTable\(lines\[index\]\) \? null : letterDefinedBy\(lines\[index\]\?\.text\)/);
});

test('with a slider for a, asin(x) is a times sin(x); with no a, asin is the inverse sine, and arcsin always is', () => {
  const [, withA] = list('a=2', 'y=asin(x)').entries;
  close(withA.evaluate(Math.PI / 2), 2, 'a·sin(π/2)');
  close(list('a=3', 'y=acos(x)').entries[1].evaluate(0), 3, 'a·cos(0)');
  close(list('a=2', 'y=arcsin(x)').entries[1].evaluate(1), Math.PI / 2, 'arcsin stays the inverse');
  close(list('y=asin(x)').entries[0].evaluate(1), Math.PI / 2, 'no a: asin is the inverse sine');
});

test('a slider\'s range does not jump while it is held after a number typed past it', () => {
  assert.equal(sliderReach(3), 10);
  assert.equal(sliderReach(25), 30, 'typed past 10: wider');
  // Held from 25 and dragged back to 15: still −30 to 30, not −20 to 20 under the thumb.
  assert.equal(sliderReach(15, sliderReach(25)), 30);
  assert.equal(sliderReach(15), 20, 'let go of, it fits the number again');
  const PANEL = executableSource(readFileSync(new URL('../../src/components/assessment/GraphingCalculatorPanel.jsx', import.meta.url), 'utf8'));
  const slider = region(PANEL, 'type="range"', '/>', 'the slider');
  assert.match(slider, /\{\.\.\.sliderRange\(entry\.value, heldSlider\?\.id === line\.id \? heldSlider\.reach : 0\)\}/);
  assert.match(slider, /onPointerDown=\{\(\) => setHeldSlider\(\{ id: line\.id, reach: sliderReach\(entry\.value\) \}\)\}/);
  assert.match(slider, /setHeldSlider\(null\);/);
});

test('placement: lower-left on the STAAR screen, lower-right on an ordinary assignment, never over a focused box', () => {
  const read = (path) => executableSource(readFileSync(new URL(`../../src/${path}`, import.meta.url), 'utf8'));
  const host = read('components/calculator/AssignmentGraphingCalculator.jsx');
  assert.match(host, /openCorner=\{staar \? 'bottom-left' : 'bottom-right'\}/);
  const engine = read('QuestionEngine.jsx');
  const mount = region(engine, '<AssignmentGraphingCalculator', '/>', 'the assignment calculator');
  assert.match(mount, /staar=\{hostToolbar\}/, 'the STAAR screen (hostToolbar) is the only lower-left host');
  const PANEL = read('components/assessment/GraphingCalculatorPanel.jsx');
  assert.match(PANEL, /calculatorCornerPosition\(expanded \? 'bottom-left' : firstCorner,/);
  assert.match(PANEL, /document\.addEventListener\('focusin', onFocusIn\);/);
  // Only an answer box moves it: not a button (the STAAR chooser's button is focused as the panel opens over it).
  const uncover = region(PANEL, 'uncoverRef.current = (target) => {', '\n  };', 'what focus outside the panel does');
  assert.match(uncover, /if \(!isAnswerEntry\(target\)\) return;/);

  // The geometry: a box under the panel sends it to the other side; a box it does not cover leaves it be.
  const dims = { panelWidth: 604, panelHeight: 604, viewportWidth: 1366, viewportHeight: 768, margin: 16 };
  const right = calculatorCornerPosition('bottom-right', dims);
  assert.deepEqual(right, { x: 1366 - 604 - 16, y: 768 - 604 - 16 });
  const answerBox = { left: 900, top: 400, right: 1100, bottom: 440 };
  const moved = uncoveringCalculatorPosition(answerBox, right, dims);
  assert.equal(moved.corner, 'bottom-left');
  assert.ok(moved.x + 604 <= answerBox.left, 'the box is clear of the moved panel');
  assert.equal(uncoveringCalculatorPosition({ left: 20, top: 20, right: 200, bottom: 60 }, right, dims), null);
  // A box no side corner leaves clear (too wide), but a place above or below it does.
  const band = { left: 100, top: 700, right: 1300, bottom: 740 };
  const tall = { ...dims, viewportHeight: 1400 };
  const clearOf = uncoveringCalculatorPosition(band, { x: 746, y: 400 }, tall);
  assert.equal(clearOf.clear, true);
  assert.ok(clearOf.y + 604 <= band.top || clearOf.y >= band.bottom, `the panel at y = ${clearOf.y} is clear of the box`);
  // Nowhere clear (wide box, short window): where it covers least, and the page is scrolled to put the box in the
  // strip above the panel.
  const wide = { left: 413, top: 214, right: 903, bottom: 283 };
  const least = uncoveringCalculatorPosition(wide, { x: 290, y: 156 }, dims);
  assert.equal(least.clear, false);
  assert.equal(least.corner, 'bottom-right', 'the corner that covers least of it');
  const by = calculatorScrollToUncover(wide, least, dims);
  assert.ok(by > 0 && wide.bottom - by <= least.y - 16, `scrolled down ${by} so the box is above the panel`);
  assert.equal(calculatorScrollToUncover({ left: 20, top: 20, right: 200, bottom: 60 }, least, dims), 0, 'already clear');
});
