/*
 * THE SHEET IS WHITE PAPER IN EVERY THEME. It is laid out inside the page, so
 * the site's stylesheet reaches it: a heading took the theme's colour, and in
 * the dark theme the title printed almost white on white.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PRINT_OUTPUT_MODES } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { openPrinter } from './helpers/printedPages.mjs';

let printer;
before(async () => { printer = await openPrinter(); });
after(async () => { await printer?.close(); });

const model = (outputMode, question = {}) => ({
  title: 'A made-up lesson', outputMode, documentLabel: 'Printable Assignment', dueAt: '2027-01-05T15:00:00Z',
  sections: [{ label: 'Practice', questions: [{ number: 1, type: 'multiAnswer', prompt: 'Find x.', directions: 'Show each step.', scenario: 'A story.', givens: ['Equation: x + 1 = 2'], choices: [{ label: 'A', text: 'one' }], parts: [{ mark: 'a.', label: { text: 'x' } }], visuals: [{ kind: 'table', table: { columns: [{ key: 'x', label: 'x' }], rows: [{ x: '1' }] } }], answerLines: ['x = 1'], solutionLines: ['Take 1 away.'], ...question }] }],
});

// The elements the site's stylesheet colours by their tag alone.
const COLOURED = new Set(['index.css', 'App.css'].flatMap((file) => {
  const css = readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  return [...css.matchAll(/(?:^|\})\s*((?:[a-z][a-z0-9]*\s*,\s*)*[a-z][a-z0-9]*)\s*\{([^{}]*)/g)].filter(([, , rules]) => /(?:^|;)\s*color\s*:/.test(rules)).flatMap(([, tags]) => tags.split(',').map((tag) => tag.trim()));
}));

// Black on white is 21; 7 is the strictest rule for reading on a screen. The sheet's ink stands at 16.
const contrastOnWhite = (hex) => {
  const [red, green, blue] = (/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex ?? '')?.slice(1) ?? ['ff', 'ff', 'ff']).map((part) => parseInt(part, 16) / 255).map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * red + 0.7152 * green + 0.0722 * blue + 0.05);
};

test('every element the theme would colour sets its own colour on the sheet, and the page itself does', async () => {
  assert.ok(COLOURED.has('h1') && COLOURED.has('h2'), [...COLOURED].join());
  for (const mode of Object.values(PRINT_OUTPUT_MODES)) {
    const { nodes } = await printer.print(model(mode));
    const themed = nodes.filter(({ localName }) => COLOURED.has(localName) && localName !== 'body');
    assert.ok(themed.some(({ localName }) => localName === 'h1') && themed.some(({ localName }) => localName === 'h2'));
    // The title by name the page's; any other its own, dark enough to read.
    themed.forEach((node) => {
      const what = `${mode}: ${node.localName} "${node.textContent}" ${node.style.color}`;
      if (node.localName === 'h1') assert.equal(node.style.color, 'inherit', what);
      else assert.ok(contrastOnWhite(node.style.color) >= 4.5, what);
    });
    // Everything else takes the page's own ink, and nothing on the sheet names a colour of the theme.
    assert.ok(contrastOnWhite(nodes[0].style.color) >= 12, `${mode}: the page's ink is ${nodes[0].style.color}`);
    assert.equal(nodes[0].style.background, '#fff');
    nodes.forEach(({ style }) => Object.values(style ?? {}).forEach((value) => assert.doesNotMatch(String(value), /var\(--/)));
  }
});

test('an exponent to find is raised', async () => {
  const drawn = async (text) => {
    const { nodes } = await printer.print(model(PRINT_OUTPUT_MODES.STUDENT, { parts: [{ label: { text, format: 'ascii-math' } }] }));
    return nodes.map(({ html }) => html).filter(Boolean).join('');
  };
  // As the same power written with a group, which MathLive raises.
  assert.equal(await drawn('x^5 · x^3 = x^?'), await drawn('x^5 · x^3 = x^(?)'));
  assert.match(await drawn('x^5 · x^3 = x^?'), /class="ML__msubsup|vlist/);
});
