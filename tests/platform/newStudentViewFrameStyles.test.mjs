// THE NEW STUDENT VIEW'S STYLESHEET (the student view build, slice 1b:
// src/components/student/next/studentNext.css). Nothing here lays a page out,
// so the sheet is held by its rules (helpers/cssRules.mjs):
//   - it cannot reach today's page: every selector is a frame class (`sv-`)
//     or sits under html[data-student-view='new'], which only the mounted
//     chrome sets;
//   - every layer stays below 1000, the restroom pass timer's, so a timer is
//     always drawn over the frame (the design check, section 4);
//   - the layouts it draws are the three studentFrameLayout.js chooses;
//   - today's two support classes reach the frame's own sizes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCss } from './helpers/cssRules.mjs';
import { STUDENT_LAYOUT } from '../../src/platform/student/nextView/studentFrameLayout.js';
import { STUDENT_FRAME_SUPPORT_CLASS } from '../../src/platform/student/nextView/studentFrameSupport.js';

const sheet = readFileSync(new URL('../../src/components/student/next/studentNext.css', import.meta.url), 'utf8');
const rules = parseCss(sheet);
const selectors = rules.flatMap((rule) => rule.selectors);

test('every selector is the frame\'s own or under html[data-student-view=\'new\']', () => {
  assert.ok(selectors.length > 20);
  for (const selector of selectors) {
    const scoped = selector.startsWith("html[data-student-view='new']") || /^(\.mathmaster-support-[a-z-]+ )?\.sv-[a-z]/.test(selector)
      || /^\.sv-[a-z_-]+\.mathmaster-support-/.test(selector) || /^html\[data-student-layout='[a-z]+'\] \.sv-/.test(selector);
    assert.ok(scoped, selector);
  }
});

test('every layer of the frame is below the restroom pass timer\'s 1000', () => {
  const layers = rules.filter((rule) => rule.declarations['z-index']);
  assert.ok(layers.length >= 4);
  for (const rule of layers) {
    const value = Number(rule.declarations['z-index'].value);
    assert.ok(Number.isFinite(value) && value < 1000, `${rule.selectors.join(', ')}: z-index ${rule.declarations['z-index'].value}`);
  }
});

test('the sheet draws the layouts studentFrameLayout.js chooses, and no width of its own', () => {
  const named = [...sheet.matchAll(/data-student-layout='([a-z]+)'/g)].map((match) => match[1]);
  assert.ok(named.length > 0);
  for (const layout of named) assert.ok(Object.values(STUDENT_LAYOUT).includes(layout), layout);
  // The layout is chosen once, in script: a width query here could disagree with it.
  for (const rule of rules) {
    for (const atRule of rule.atRules) assert.doesNotMatch(atRule, /width/, `${rule.selectors.join(', ')} sits in ${atRule}`);
  }
});

test('large text and high contrast reach the frame\'s own sizes and edges', () => {
  const under = (cls) => rules.filter((rule) => rule.selectors.some((selector) => selector.includes(`.${cls}`)));
  const large = under(STUDENT_FRAME_SUPPORT_CLASS.largeText);
  for (const part of ['.sv-place', '.sv-up', '.sv-crumbs ol']) {
    assert.ok(large.some((rule) => rule.selectors.some((selector) => selector.endsWith(part)) && rule.declarations['font-size']), part);
  }
  const contrast = under(STUDENT_FRAME_SUPPORT_CLASS.highContrast);
  for (const part of ['.sv-rail', '.sv-top', '.sv-bar']) {
    assert.ok(contrast.some((rule) => rule.selectors.includes(`${part}.${STUDENT_FRAME_SUPPORT_CLASS.highContrast}`) && rule.declarations['border-color']), part);
  }
});

test('the top bar is not pinned: today\'s identity bar stays the one pinned bar (the lead\'s ruling A for 1b)', () => {
  const topRules = rules.filter((rule) => rule.selectors.some((selector) => /\.sv-top\b(?![-_])/.test(selector)));
  assert.ok(topRules.length > 0);
  for (const rule of topRules) {
    const position = rule.declarations.position?.value;
    assert.ok(!position || !/sticky|fixed/.test(position), `${rule.selectors.join(', ')}: position ${position}`);
  }
});

test('an icon has no colour of its own: it takes its words\' colour, so under forced colours the current place\'s icon is HighlightText', () => {
  // src/theme/forcedColors.css paints a current place Highlight with HighlightText words and lets an <svg> inherit;
  // a colour on .sv-icon (it was CanvasText) drew the current place's icon at 1.1:1 to 1.5:1 (SV-1b's forced-colours check).
  const iconRules = rules.filter((rule) => rule.selectors.some((selector) => /\.sv-icon\b(?![-_])/.test(selector)));
  assert.ok(iconRules.length > 0);
  for (const rule of iconRules) {
    for (const name of ['color', 'stroke', 'fill', 'forced-color-adjust']) assert.equal(rule.declarations[name], undefined, `${rule.selectors.join(', ')} ${rule.atRules.join(' ')}: ${name}`);
  }
});

test('the phone\'s bottom bar follows its content, and the page\'s bottom padding follows the bar (the builder audit\'s C1)', () => {
  // At 125% browser text and above a 64px bar held labels that grew past it: at 200% on a 360 phone they overlapped and
  // "My Path" fell off the screen. The measurement in a browser is tests/browser/newStudentViewBarText.mjs.
  const of = (pattern) => rules.filter((rule) => rule.selectors.some((selector) => pattern.test(selector)));
  const barRules = of(/^\.sv-bar(\.[a-z-]+)?$/);
  assert.ok(barRules.length > 0);
  for (const rule of barRules) {
    assert.equal(rule.declarations.height, undefined, `${rule.selectors.join(', ')}: a fixed height`);
    assert.equal(rule.declarations['max-height'], undefined, `${rule.selectors.join(', ')}: a maximum height`);
  }
  const bar = of(/^\.sv-bar$/).find((rule) => rule.declarations.display);
  assert.match(bar.declarations['flex-wrap']?.value || '', /^wrap$/, 'the bar wraps its places onto a second row');
  const barPlace = of(/^\.sv-bar \.sv-place$/);
  assert.ok(barPlace.length > 0);
  for (const rule of barPlace) {
    assert.equal(rule.declarations['min-width']?.value, 'max-content', 'a place in the bar is never narrower than its label');
    for (const name of ['height', 'max-height', 'max-width', 'overflow']) assert.equal(rule.declarations[name], undefined, `${rule.selectors.join(', ')}: ${name}`);
  }
  const padded = of(/data-student-layout='phone'\] \[data-student-frame-slot\]:has\(> \.sv-top\) > \[data-authenticated-student-shell\]$/);
  assert.ok(padded.some((rule) => (rule.declarations['padding-bottom']?.value || '').startsWith('var(--sv-bar-height,')), 'the page\'s bottom padding is the bar\'s measured height');
  // The chrome is what measures the bar and writes that height, under the same name.
  const chrome = readFileSync(new URL('../../src/app/student/next/StudentFrameChrome.js', import.meta.url), 'utf8');
  assert.match(chrome, /^export const STUDENT_BAR_HEIGHT = '--sv-bar-height';$/m);
  assert.match(chrome, /new ResizeObserver\(write\)/);
  assert.match(chrome, /root\.style\.setProperty\(STUDENT_BAR_HEIGHT, `\$\{Math\.ceil\(bar\.getBoundingClientRect\(\)\.height\)\}px`\)/);
});
