// THE NEW STUDENT VIEW'S SCREENS' STYLESHEET (slice 3:
// src/components/student/next/studentNextScreens.css), held by the same rules
// as the frame's (newStudentViewFrameStyles.test.mjs): it cannot reach today's
// screens, it draws no width of its own, nothing sits over the bottom bar, its
// colours are the theme's, and today's two support classes reach its sizes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCss } from './helpers/cssRules.mjs';
import { STUDENT_LAYOUT } from '../../src/platform/student/nextView/studentFrameLayout.js';

const sheet = readFileSync(new URL('../../src/components/student/next/studentNextScreens.css', import.meta.url), 'utf8');
const rules = parseCss(sheet);
const selectors = rules.flatMap((rule) => rule.selectors);
const FRAME_BAR_LAYER = 30;

test('every selector ends in a class these screens draw', () => {
  assert.ok(selectors.length > 60);
  for (const selector of selectors) assert.match(selector, /^(html\[data-student-layout(='[a-z]+')?\] )?(\.mathmaster-support-[a-z-]+ )?(button)?\.svn-[a-z]/, selector);
});

test('no width query, only the frame\'s layouts, and every layer is under the bottom bar', () => {
  const named = [...sheet.matchAll(/data-student-layout='([a-z]+)'/g)].map((match) => match[1]);
  assert.ok(named.length > 0);
  for (const layout of named) assert.ok(Object.values(STUDENT_LAYOUT).includes(layout), layout);
  for (const rule of rules) for (const atRule of rule.atRules) assert.doesNotMatch(atRule, /width/);
  const layers = rules.filter((rule) => rule.declarations['z-index']);
  assert.deepEqual(layers.map((rule) => rule.selectors.join(', ')), ['.svn-dock']);
  for (const rule of layers) assert.ok(Number(rule.declarations['z-index'].value) < FRAME_BAR_LAYER, rule.selectors.join(', '));
});

test('colours are the theme\'s tokens', () => {
  const colours = rules.flatMap((rule) => Object.entries(rule.declarations).filter(([name]) => /color|^background|^border|shadow/.test(name)).map(([name, { value }]) => [rule.selectors[0], name, value]));
  assert.ok(colours.length > 40);
  for (const [selector, name, value] of colours) assert.doesNotMatch(value, /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i, `${selector} ${name}: ${value}`);
});

test('the phone\'s docked button sits on the bar\'s measured height, and the page leaves room for it', () => {
  const of = (selector) => rules.filter((rule) => rule.selectors.includes(selector));
  assert.match(of('.svn-dock')[0].declarations.bottom.value, /^var\(--sv-bar-height,/);
  assert.ok(of("html[data-student-layout='phone'] .svn-page[data-docked]")[0].declarations['padding-bottom']);
  assert.equal(of("html[data-student-layout='phone'] .svn-page .svn-button")[0].declarations['min-height'].value, '44px');
});

test('large text reaches every size the page sets for reading, and high contrast still shows the chosen tab', () => {
  const large = rules.filter((rule) => rule.selectors.some((selector) => selector.includes('mathmaster-support-large-text')) && rule.declarations['font-size']).flatMap((rule) => rule.selectors);
  for (const part of ['.svn-page.mathmaster-support-large-text', '.svn-button', '.svn-tab', '.svn-chip', '.svn-prow', '.svn-h1', '.svn-h2']) assert.ok(large.some((selector) => selector.endsWith(part)), part);
  const chosen = rules.find((rule) => rule.selectors.some((selector) => selector === ".mathmaster-support-high-contrast .svn-tab[aria-selected='true']"));
  assert.ok(chosen.declarations.background && chosen.declarations.color, 'that class gives every button one dark edge, so an underline alone would not tell the chosen tab');
});

test('with high contrast, a button\'s edge is the theme\'s, not the black App.css gives it, which a dark page hides', () => {
  const app = parseCss(readFileSync(new URL('../../src/App.css', import.meta.url), 'utf8'));
  const black = app.find((rule) => rule.selectors.includes('.mathmaster-support-high-contrast button') && rule.declarations['border-color']);
  assert.ok(black.declarations['border-color'].important, 'only an important rule can answer it');
  const ours = rules.find((rule) => rule.selectors.includes('.mathmaster-support-high-contrast .svn-button') && rule.declarations['border-color']);
  assert.equal(ours?.declarations['border-color'].value, 'var(--mm-text-strong)');
  assert.ok(ours.declarations['border-color'].important);
});
