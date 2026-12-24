import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { leaveForClosingBrace, placeholderLatex, stayInList } from '../../src/platform/math/typedSetEntry.js';

// A right set typed the way the box shows it, {3, 1/2, -2}, was marked wrong,
// and the box showed its example without the braces (polish rows 533 and 534).
// The typing itself is pinned against real MathLive in
// tests/browser/mathEntryContract.mjs; this pins the rules it goes by.

// A field reduced to the groups the caret climbs out of, innermost first.
const fieldIn = (groups, { top = '' } = {}) => ({
  position: groups.length ? 10 : 0,
  executeCommand() { if (this.position && this.left().length) this.position -= 1; },
  left() { return groups.slice(10 - this.position); },
  getElementInfo(position) { return { latex: position === 10 ? '' : groups[9 - position] }; },
  getValue() { return top; },
});

// `typed` is what the innermost group holds before the caret, `upTo` what is
// written up to the end of that group.
const spaceIn = (groups, typed, upTo = groups[0]) => {
  const field = fieldIn(groups);
  field.getValue = (from, to) => (to === 10 ? typed : upTo);
  field.position = 9;
  const list = stayInList(field, 10);
  assert.equal(field.position, list ? 10 : 9, 'the caret goes back only to stay');
  return list;
};
const BRACES = '\\left\\lbrace3,\\left(x\\right)\\right\\rbrace';

test('a space stays in braces, and in a bracket only where the item cannot be over', () => {
  assert.deepEqual(spaceIn(['\\left\\lbrace3\\right\\rbrace'], '3'), { typed: '3', commaLeaves: false });
  assert.deepEqual(spaceIn(['\\left\\{3\\right\\}'], '3'), { typed: '3', commaLeaves: false });
  for (const typed of ['3,', 'x+', '-', '2\\cdot', 'x\\le']) assert.ok(spaceIn([`\\left(${typed}\\right)`], typed), `(${typed}`);
  for (const typed of ['1,2', 'x', '3', 'x+1', '']) assert.equal(spaceIn([`\\left(${typed}\\right)`], typed), null, `(${typed} leaves, as it always has`);
  for (const other of ['\\frac{3}{4}', 'x^{2}', '\\sqrt{2,}']) assert.equal(spaceIn([other], '3,'), null, other);
  assert.equal(stayInList(fieldIn([]), 0), null, 'the caret did not move: nothing was left');
});

test('in a bracket inside braces a space stays, and a comma next ends the bracket unless it is a point with one coordinate', () => {
  const comma = (bracket, upTo) => spaceIn([bracket, BRACES], 'x', upTo).commaLeaves;
  assert.equal(comma('\\left(1\\right)', '\\left(1\\right)'), false, '{(1 , 2)}');
  assert.equal(comma('\\left(3\\right)', '\\left(1,2\\right),\\left(3\\right)'), false, '{(1,2), (3 , 4)}');
  assert.equal(comma('\\left(1,2\\right)', '\\left(1,2\\right)'), true, '{(1,2 , (3,4}');
  assert.equal(comma('\\left(x+1\\right)', '3,2\\left(x+1\\right)'), true, '{3, 2(x+1 , 5}');
});

test('a closing brace leaves the fraction, power or root typed inside its own braces, and nothing else', () => {
  const caretAfter = (groups, options) => { const field = fieldIn(groups, options); leaveForClosingBrace(field); return field.position; };
  const braces = '\\left\\lbrace1,\\right\\rbrace';
  assert.equal(caretAfter([braces]), 10, 'already in the braces');
  assert.equal(leaveForClosingBrace(fieldIn(['\\frac12', braces])), true, 'the box draws this brace’s other side');
  assert.equal(leaveForClosingBrace(fieldIn(['\\frac12'], { top: '\\lbrace3,\\frac12' })), false, 'a plain brace needs one');
  assert.equal(caretAfter(['\\frac12', braces]), 9, 'out of a fraction');
  assert.equal(caretAfter(['x^{2}', '\\frac{x^2}{3}', braces]), 8, 'out of a power in a fraction');
  assert.equal(caretAfter(['\\frac12'], { top: '\\lbrace3,\\frac12' }), 9, 'a brace from the keypad is a plain character');
  assert.equal(caretAfter(['\\frac12'], { top: '3,\\frac12' }), 10, 'no brace is open: left as it was');
  assert.equal(caretAfter(['\\frac12'], { top: '\\lbrace3\\rbrace,\\frac12' }), 10, 'the only brace is closed: left as it was');
});

test('an example keeps its braces; words that are already LaTeX are not touched', () => {
  assert.equal(placeholderLatex('{1, 2, 3}'), '\\text{\\{1, 2, 3\\}}');
  assert.equal(placeholderLatex('{value, value, …}'), '\\text{\\{value, value, …\\}}');
  assert.equal(placeholderLatex('(x, y)'), '\\text{(x, y)}');
  assert.equal(placeholderLatex('x^{2}'), '\\text{x^{2}}');
  assert.equal(placeholderLatex(''), '');
  assert.equal(placeholderLatex(undefined), '');
});

test('the answer box uses all of them, for a key and for the on-screen keypad', () => {
  const box = readFileSync(new URL('../../src/MathInput.jsx', import.meta.url), 'utf8');
  assert.match(box, /mathField\.placeholder = placeholderLatex\(placeholder\);/);
  assert.match(box, /if \(event\.key === '\}' && !event\.isComposing\) leaveForClosingBrace\(mathField\);/);
  assert.match(box, /if \(command === '\\\\rbrace' && leaveForClosingBrace\(mathField\)\) mathField\.executeCommand\('moveAfterParent'\);\s+else mathField\.insert\(command/);
  assert.match(box, /const list = stayInList\(mathField, before\);\s+if \(list\) mixedNumberRef\.current = mixedNumberSpaceStep\(list\.typed\);\s+commaLeavesRef\.current = Boolean\(list\?\.commaLeaves\);/);
  assert.match(box, /if \(event\.key === ',' && commaLeavesRef\.current\) mathField\.executeCommand\('moveAfterParent'\);/);
  assert.ok((box.match(/commaLeavesRef\.current = false;/g) || []).length >= 5, 'a click, a keypad press and a reset forget it');
});
