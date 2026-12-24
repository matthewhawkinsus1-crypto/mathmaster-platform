// The forced-colours self-test proves the formula rule on a page of its own
// making, not only on one that needs a certain browser.
//
// 'math-fixed-colour' has no defect in its markup: it shows one only where the
// browser leaves a typeset formula's colour behind when the contrast theme
// switches. The browser CI pins does; a newer one does not, and there the page
// finds nothing though nothing is broken. 'math-part-fixed-colour' makes the
// same defect in the page's own style, so the rule stays proven on any browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mathColourKept } from '../../scripts/lib/forcedColors.mjs';
import { MATHLIVE_RENDER_PART_SELECTOR } from '../../src/platform/math/mathLiveCompat.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const selfTest = read('tests/browser/forcedColorsSelfTest.mjs');
const page = (name) => {
  const at = selfTest.indexOf(`  '${name}': {`);
  assert.ok(at > 0, name);
  return selfTest.slice(at, selfTest.indexOf('\n  },', at));
};

test('the browser-dependent page is unchanged and still a must-find', () => {
  const old = page('math-fixed-colour');
  assert.match(old, /css: THEMED,\n/);
  assert.match(old, /html: '<p style="color: #fff">Solve <math-span id="planted">2x\+5=17<\/math-span>\.<\/p>',/);
  assert.match(old, /expect: \{ dark: \[\], light: \['mm-forced-math-colour-kept'\] \},/);
});

test('the new page makes the defect itself: the formula\'s part a fixed white, kept out of forced colours', () => {
  const made = page('math-part-fixed-colour');
  assert.match(made, /css: `\$\{THEMED\} math-span::part\(render\) \{ color: #fff; forced-color-adjust: none; \}`,/);
  assert.match(made, /math: true,/);
  assert.match(made, /expect: \{ dark: \[\], light: \['mm-forced-math-colour-kept'\] \},/);
  // The words around it are the theme's own, so only the formula is wrong.
  assert.match(made, /html: '<p>Solve <math-span id="planted">2x\+5=17<\/math-span>\.<\/p>',/);
  // The part it styles is the one the walk reads the formula from.
  assert.equal(MATHLIVE_RENDER_PART_SELECTOR, '[part="render"]');
});

test('white on the light theme is judged kept, white on the dark theme is not: what the page expects of each', () => {
  assert.equal(mathColourKept({ colour: 'rgb(0, 0, 0)', formulaColour: 'rgb(255, 255, 255)' }), true);
  assert.equal(mathColourKept({ colour: 'rgb(255, 255, 255)', formulaColour: 'rgb(255, 255, 255)' }), false);
});

test('both pages are walked: every page in the list is, in both themes', () => {
  assert.match(selfTest, /for \(const name of Object\.keys\(PAGES\)\) \{\n\s+for \(const scheme of THEMES\) \{/);
  assert.ok(selfTest.indexOf("'math-fixed-colour': {") < selfTest.indexOf("'math-part-fixed-colour': {"));
});

test('the note says what to expect when the browser pin moves, and the CI page tells whoever moves it', () => {
  const note = selfTest.slice(selfTest.indexOf('// The same defect made by the page itself'), selfTest.indexOf("  'math-part-fixed-colour': {"));
  for (const words of ['Playwright 1.55', '.github/actions/setup/action.yml', 'the walk is\n  // not broken', "the owner's decision", 'docs/ci.md']) assert.ok(note.includes(words), words);
  // The version the note and the page name is the version CI installs.
  const pinned = read('.github/actions/setup/action.yml').match(/npm install --no-save playwright@(\d+\.\d+)\.\d+/);
  assert.ok(pinned, 'the setup action pins a Playwright version');
  assert.ok(note.includes(`Playwright ${pinned[1]},`), `the note names Playwright ${pinned[1]}`);
  const docs = read('docs/ci.md');
  const section = docs.slice(docs.indexOf('## Before you move the Playwright version'), docs.indexOf('## The longest jobs are split'));
  for (const words of [`playwright@${pinned[0].split('@')[1]}`, 'tests/browser/forcedColorsSelfTest.mjs', 'math-fixed-colour', 'math-part-fixed-colour', "owner's\ndecision", 'must-find']) assert.ok(section.includes(words), words);
});
