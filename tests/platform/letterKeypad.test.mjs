/*
 * THE LETTER LAYER (letterKeypad.js): an "abc" key swaps a math keypad for the
 * whole alphabet, "⇧" switches case, "123" comes back. On a phone the keypad
 * is the keyboard (the math field opens none), so without it a secure
 * expression or equation could not take a letter the field never names.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LETTER_LAYER_ACTIONS, LETTER_LAYER_CASES, LETTER_LAYER_LETTERS, SHOW_LETTERS_KEY,
  isLetterLayerAction, letterLayerKeys, nextLetterLayer, withShowLettersKey,
} from '../../src/platform/interaction/letterKeypad.js';

const BACKSPACE = { label: '⌫', action: 'deleteBackward', ariaLabel: 'Delete previous character' };

test('the layer has every letter in the case shown, then the case switch and the way back', () => {
  const lower = letterLayerKeys(LETTER_LAYER_CASES.LOWER);
  assert.deepEqual(lower.slice(0, 26).map((key) => key.command).join(''), 'abcdefghijklmnopqrstuvwxyz');
  assert.deepEqual(lower.slice(26).map((key) => key.action), [LETTER_LAYER_ACTIONS.TOGGLE_CASE, LETTER_LAYER_ACTIONS.SHOW_MATH]);
  const upper = letterLayerKeys(LETTER_LAYER_CASES.UPPER);
  assert.deepEqual(upper.slice(0, 26).map((key) => key.command).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.equal(upper.find((key) => key.command === 'P').ariaLabel, 'Insert capital P', 'a screen reader hears the case');
  assert.equal(lower.find((key) => key.command === 'p').ariaLabel, 'Insert p');
  assert.equal(LETTER_LAYER_LETTERS.length, 52);
  // Every key on a layer has its own name: MathInput keys its buttons by it.
  for (const keys of [lower, upper]) assert.equal(new Set(keys.map((key) => key.ariaLabel)).size, keys.length);
});

test('"abc" joins the math keys before backspace, which stays last, and only once', () => {
  const pad = [{ label: '1', command: '1', ariaLabel: 'Insert 1' }, BACKSPACE];
  assert.deepEqual(withShowLettersKey(pad).map((key) => key.label), ['1', 'abc', '⌫']);
  assert.deepEqual(withShowLettersKey(withShowLettersKey(pad)).map((key) => key.label), ['1', 'abc', '⌫']);
  assert.deepEqual(withShowLettersKey([{ label: 'x', command: 'x', ariaLabel: 'Insert x' }]).map((key) => key.label), ['x', 'abc']);
  assert.equal(SHOW_LETTERS_KEY.command, undefined, 'the key types nothing');
});

test('the switch keys move between the layers and type nothing', () => {
  assert.equal(nextLetterLayer(null, LETTER_LAYER_ACTIONS.SHOW_LETTERS), LETTER_LAYER_CASES.LOWER);
  assert.equal(nextLetterLayer(LETTER_LAYER_CASES.LOWER, LETTER_LAYER_ACTIONS.TOGGLE_CASE), LETTER_LAYER_CASES.UPPER);
  assert.equal(nextLetterLayer(LETTER_LAYER_CASES.UPPER, LETTER_LAYER_ACTIONS.TOGGLE_CASE), LETTER_LAYER_CASES.LOWER);
  assert.equal(nextLetterLayer(LETTER_LAYER_CASES.UPPER, LETTER_LAYER_ACTIONS.SHOW_MATH), null);
  assert.equal(nextLetterLayer(LETTER_LAYER_CASES.LOWER, 'deleteBackward'), LETTER_LAYER_CASES.LOWER);
  for (const action of Object.values(LETTER_LAYER_ACTIONS)) assert.equal(isLetterLayerAction(action), true, action);
  assert.equal(isLetterLayerAction('deleteBackward'), false, 'MathLive actions still reach the field');
  assert.equal(isLetterLayerAction('moveAfterParent'), false);
});

test('MathInput draws the layer it is on and hands a switch key to the layer, every other key to the field', () => {
  const source = readFileSync('src/MathInput.jsx', 'utf8');
  // The keypad grid draws `shownTools`: the layer on screen.
  const grid = source.slice(source.indexOf('role="toolbar"\n          aria-label="Math tools"'));
  assert.match(grid, /\{shownTools\.map\(\(tool, index\) => \(/);
  assert.match(grid.slice(0, grid.indexOf('</button>')), /onClick=\{\(\) => pressTool\(tool\)\}/);
  // A switch key changes the layer and returns before anything is inserted.
  const press = source.slice(source.indexOf('const pressTool = (tool) => {'), source.indexOf('};', source.indexOf('const pressTool = (tool) => {')));
  assert.match(press, /if \(isLetterLayerAction\(tool\.action\)\) \{\s*setLetterLayerCase\(\(current\) => nextLetterLayer\(current, tool\.action\)\);\s*return;\s*\}\s*insert\(tool\.command, tool\.action\);/);
  // Only a field that asks for it gets the layer.
  const shown = source.slice(source.indexOf('const shownTools = useMemo(() => {'), source.indexOf('}, [tools, letterLayer, letterLayerCase, isMobile]);'));
  assert.match(shown, /if \(!letterLayer\) return tools;/);
  assert.match(shown, /if \(!letterLayerCase\) return withShowLettersKey\(tools\);/);
});
