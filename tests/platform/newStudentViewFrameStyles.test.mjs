// THE NEW STUDENT VIEW'S STYLESHEET (the student view build, slice 1b:
// src/components/student/next/studentNext.css). Nothing here lays a page out,
// so the sheet is held by its rules (helpers/cssRules.mjs):
//   - it cannot reach today's page: every selector is a frame class (`sv-`)
//     or sits under html[data-student-view='new'], which only the mounted
//     chrome sets;
//   - every layer stays below 1000, the restroom pass timer's, so a timer is
//     always drawn over the frame (the design check, section 4);
//   - the layouts it draws are the three studentFrameLayout.js chooses;
//   - high contrast reaches the frame's edges, and larger text its sizes, once.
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

test('larger text makes every word of the frame, Home, Assignments and Grades a fifth larger, once', () => {
  const read = (path) => readFileSync(new URL(`../../src/${path}`, import.meta.url), 'utf8');
  // The setting is on the page's root, 1.2 times its size at either width, and --mm-px is in rem.
  const index = read('index.css');
  const rootSizes = (selector) => {
    const start = index.indexOf(`${selector} {`);
    assert.ok(start >= 0, selector);
    return [...index.slice(start, index.indexOf('\n}', start)).matchAll(/font(?:-size)?: ([\d.]+)%/g)].map((match) => Number(match[1]));
  };
  const usual = rootSizes(':root');
  assert.equal(usual.length, 2, 'a laptop and a narrow window');
  assert.deepEqual(rootSizes(":root[data-mm-larger-text='true']").map((size, place) => size / usual[place]), [1.2, 1.2]);
  for (const path of ['components/student/next/studentNext.css', 'components/student/next/studentGradesNext.css', 'components/student/next/studentNextScreens.css']) {
    const sized = parseCss(read(path)).filter((rule) => rule.declarations['font-size']);
    assert.ok(sized.length > 10, path);
    for (const rule of sized) {
      const size = rule.declarations['font-size'].value;
      // A size that followed nothing would not grow; one written for the setting would grow twice.
      assert.match(size, /var\(--mm-px\)|^[\d.]+r?em$|^inherit$/, `${path} ${rule.selectors}: ${size}`);
      assert.doesNotMatch(rule.selectors.join(), /large-text|larger-text/, `${path}: a size of its own for larger text`);
    }
  }
});

test('high contrast reaches the frame\'s own edges', () => {
  const under = (cls) => rules.filter((rule) => rule.selectors.some((selector) => selector.includes(`.${cls}`)));
  const contrast = under(STUDENT_FRAME_SUPPORT_CLASS.highContrast);
  for (const part of ['.sv-rail', '.sv-top', '.sv-bar']) {
    assert.ok(contrast.some((rule) => rule.selectors.includes(`${part}.${STUDENT_FRAME_SUPPORT_CLASS.highContrast}`) && rule.declarations['border-color']), part);
  }
});

test('the top bar is the one pinned bar, and today\'s bar, navigation and Warm-Up banner are hidden only where it is drawn (slice 1c)', () => {
  const top = rules.find((rule) => rule.selectors.length === 1 && rule.selectors[0] === '.sv-top');
  assert.equal(top.declarations.position?.value, 'sticky');
  assert.equal(top.declarations.top?.value, '0');
  for (const name of ['height', 'max-height', 'overflow']) assert.equal(top.declarations[name], undefined, `${name}: the bar grows with its words`);
  // Whatever hides something of today's needs the drawn top bar: a frame that could not draw, or a secure exam, has today's.
  const hides = rules.filter((rule) => rule.declarations.display?.value === 'none').flatMap((rule) => rule.selectors).filter((selector) => !/\.sv-(?!top)/.test(selector));
  for (const part of ['.mm-identity-bar', '.mm-student-nav', '.mathmaster-warmup-banner', '.mm-skip-link']) {
    assert.ok(hides.some((selector) => selector.includes(part)), part);
  }
  for (const selector of hides) assert.ok(selector.includes("[data-student-frame-slot]:has(> .sv-top)") || selector.includes("[data-student-notices='one']"), selector);
});

test('today\'s sticky things read the top bar\'s height, by the names the chrome writes, and only while it is drawn', async () => {
  const today = readFileSync(new URL('../../src/components/student/StudentIdentityBar.jsx', import.meta.url), 'utf8');
  const chrome = readFileSync(new URL('../../src/app/student/next/StudentFrameChrome.js', import.meta.url), 'utf8');
  const named = (source, name) => source.match(new RegExp(`${name} = '(--[a-z-]+)'`))[1];
  const pairs = [[named(today, 'STUDENT_IDENTITY_BAR_HEIGHT'), named(chrome, 'STUDENT_TOP_HEIGHT')], [named(today, 'STUDENT_IDENTITY_STACK_OFFSET'), named(chrome, 'STUDENT_STACK_HEIGHT')]];
  for (const [theirs, ours] of pairs) {
    const setting = rules.filter((rule) => rule.declarations[theirs]);
    assert.equal(setting.length, 1, theirs);
    assert.deepEqual(setting[0].selectors, ["html[data-student-view='new'][data-student-frame='drawn']"]);
    assert.equal(setting[0].declarations[theirs].value, `var(${ours})`);
    // Today's bar writes its own as an inline style, still, while it is hidden.
    assert.equal(setting[0].declarations[theirs].important, true, `${theirs} is !important`);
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

test('a Live Challenge round hides the places it covers, and sits under the top bar and the account menu', () => {
  const under = rules.filter((rule) => rule.selectors.some((selector) => /mm-rush-shell/.test(selector) && /mm-line-shell/.test(selector)));
  const covered = under.find((rule) => rule.declarations.visibility?.value === 'hidden');
  assert.ok(covered && ['.sv-rail', '.sv-bar'].every((part) => covered.selectors.join().includes(part)));
  const layer = Number(under.find((rule) => rule.declarations['z-index'])?.declarations['z-index'].value);
  const layerOf = (part) => Number(rules.find((rule) => rule.selectors.includes(part)).declarations['z-index'].value);
  assert.ok(layer > layerOf('.sv-bar') && layer > layerOf('.sv-rail') && layer < layerOf('.sv-top'), String(layer));
  // The game's own layer, which the frame's bar is under without that rule.
  for (const file of ['GraphFeatureRushRound', 'LineGraphRound']) {
    assert.match(readFileSync(new URL(`../../src/components/liveChallenge/${file}.jsx`, import.meta.url), 'utf8'), /\.mm-(rush|line)-shell \{/);
  }
});
