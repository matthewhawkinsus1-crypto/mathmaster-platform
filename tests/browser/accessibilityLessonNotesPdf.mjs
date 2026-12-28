/*
 * THE LESSON-NOTES PDF CAN BE READ, AND NOT ONLY SEEN (WCAG 2.1 1.1.1, 1.3.1, 1.3.2, 2.4.2, 3.1.1, 1.4.3).
 *
 * It was a picture of each page: a screen reader opened it and found nothing. This makes the notes as the teacher's
 * browser does, and reads the PDF back as a reader does, down its structure tree: its title and language, headings,
 * paragraphs, lists and formulas, in the order the page shows them, across both pages. The footer, which repeats, is
 * not in the tree; its text is 4.5:1 or more.
 *
 *   AUDIT_ORIGIN (default http://127.0.0.1:5199), PLAYWRIGHT_MODULE / CHROMIUM_PATH as the certification.
 */
import assert from 'node:assert/strict';
import { outlineLines, pdfOutline } from '../platform/helpers/pdfOutline.mjs';

const origin = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const launch = {};
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';

const LONG = 'Graph each line by plotting the y-intercept, then use the slope to find a second point. '.repeat(2).trim();
const NOTES = {
  title: 'Slope & Intercept', subtitle: 'Algebra I', targetPages: 2, learningGoal: 'Write the equation of a line.',
  sections: [
    { heading: 'What slope tells you', content: ['Slope is “rise over run”.'], bullets: ['Positive: the line goes up.', 'x² ≤ 9'], equations: ['m=\\frac{y_2-y_1}{x_2-x_1}'], callout: 'Watch out for the sign.' },
    { heading: 'From two points', content: [], workedExample: { problem: 'Through (2, 3) and (4, 7).', steps: ['Slope: 2.', 'So b = −1.'], answerLatex: 'y=2x-1' } },
    { heading: 'Practice', content: Array(12).fill(LONG) },
    { heading: 'On the second page', content: Array(6).fill(LONG) },
  ],
};
const EXPECTED = [
  'P MathMaster Student Notes', 'H1 Slope & Intercept', 'P Algebra I', 'P Learning goal: Write the equation of a line.',
  'H2 What slope tells you', 'P Slope is “rise over run”.',
  'L', '  LI', '    Lbl •', '    LBody Positive: the line goes up.', '  LI', '    Lbl •', '    LBody x² ≤ 9',
  'Formula m equals the fraction y sub 2 minus y sub 1 over x sub 2 minus x sub 1 end fraction', 'P Watch out for the sign.',
  'H2 From two points', 'H3 Worked Example', 'P Through (2, 3) and (4, 7).',
  'L', '  LI', '    Lbl 1.', '    LBody Slope: 2.', '  LI', '    Lbl 2.', '    LBody So b = −1.',
  'P Result:', '  Formula y equals 2x minus 1',
  'H2 Practice', ...Array(12).fill(`P ${LONG}`), 'H2 On the second page', ...Array(6).fill(`P ${LONG}`),
];

const luminance = (rgb) => rgb.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, index) => sum + v * [0.2126, 0.7152, 0.0722][index], 0);

const browser = await chromium.launch(launch);
let failed = 0;
const check = (name, run) => {
  try { run(); console.log(`ok   ${name}`); } catch (error) { failed += 1; console.log(`FAIL ${name}\n     ${error.message.slice(0, 1200)}`); }
};
try {
  const page = await browser.newPage();
  await page.goto(`${origin}/tests/browser/accessibilityLessonNotesPdf.html`, { timeout: 180_000 });
  await page.waitForFunction(() => window.lessonNotesPdf, null, { timeout: 180_000 });
  await page.evaluate(() => {
    // The footer's colour, read off the page the picture is taken of, which is gone once the PDF is made.
    new MutationObserver(() => { const footer = document.querySelector('footer'); if (footer) window.footerColour = getComputedStyle(footer).color; })
      .observe(document.body, { childList: true, subtree: true });
  });
  const pdf = Buffer.from(await page.evaluate((notesPdf) => window.lessonNotesPdf({ assignment: { title: 'Lesson 3' }, notesPdf }), NOTES), 'base64');
  const read = pdfOutline(pdf);
  check('the PDF names itself and its language (2.4.2, 3.1.1)', () => assert.deepEqual([read.title, read.language, read.marked], ['Slope & Intercept', 'en-US', true]));
  check('its text is there, in reading order, each part as what it is (1.1.1, 1.3.1, 1.3.2)', () => assert.deepEqual(outlineLines(read.tree), EXPECTED));
  const footer = (await page.evaluate(() => window.footerColour)).match(/\d+/g).slice(0, 3).map(Number);
  check('its footer is 4.5:1 or more on the page (1.4.3)', () => assert.ok(1.05 / (luminance(footer) + 0.05) >= 4.5, `rgb(${footer}) is ${(1.05 / (luminance(footer) + 0.05)).toFixed(2)}:1`));
} finally {
  await browser.close();
}
if (failed) process.exitCode = 1;
else console.log('accessibilityLessonNotesPdf: all checks passed');
