// RESOURCES A LONG SESSION MUST GIVE BACK.
//
// A Chromebook keeps MathMaster open all day. Each of these held something
// for the rest of the session that it only needed for a moment; each is now
// released. Behaviour tests run the real code where node can; the two React
// sites are pinned to the statement that does the releasing.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { positionalHookSource } from './helpers/appScreens.mjs';
import { keypadBoxes } from '../../src/platform/interaction/numberEntry.js';

const read = (path) => executableSource(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));

test('the walkthrough timer closes the AudioContext it opens for its beep', () => {
  // The timer's expiry effect is useLiveTeachingTimer since the App split.
  const app = executableSource(positionalHookSource('useLiveTeachingTimer'));
  const beep = region(app, 'const audio = new window.AudioContext();', 'oscillator.stop(', 'walkthrough beep');
  // A running AudioContext is never collected; the close is wired before start.
  assert.match(beep, /oscillator\.onended = \(\) => \{ audio\.close\?\.\(\)/);
});

test('the mobile keypad container forgets inputs that left the page', () => {
  const container = read('src/components/student/MobileViewportContainer.jsx');
  assert.match(container, /mutation\.addedNodes\]\.forEach\(\(node\) => node\.nodeType === 1 && boxes\.take\(node\)\)/, 'each arrival goes through take()');
  const input = () => { const held = new Map(); return { isConnected: true, matches: () => true, getAttribute: (name) => held.get(name) ?? null, hasAttribute: (name) => held.has(name), setAttribute: (name, value) => held.set(name, value), removeAttribute: (name) => held.delete(name) }; };
  const [left, stays] = [input(), input()];
  const boxes = keypadBoxes('input');
  boxes.take(left);
  left.isConnected = false;
  boxes.take(stays);
  // Were it still held, giving back would reach it now that it is on the page.
  left.isConnected = true;
  boxes.giveBack();
  assert.equal(left.getAttribute('inputmode'), 'none', 'the input that left was dropped when the next one arrived');
  assert.equal(stays.getAttribute('inputmode'), null, 'the one on the page is given back');
});
