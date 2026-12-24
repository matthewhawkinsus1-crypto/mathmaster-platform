// WORDS TYPED IN A NUMBER BOX STAY WORDS (polish walk row 335), typed on a real
// keyboard into the real boxes.
//
//   npx vite --port 5199 --strictPort &
//   node tests/browser/numberBoxWords.mjs
//
// tests/fixtures/numberBoxTyping.json holds what the box sent for each thing
// typed: `before` (main 870b3d781) and `now`. This types all of it again and
// compares. It types into every OTHER kind of box as well, which must send
// exactly what main's sent, and into the lesson, My Math Path, secure Test and
// Live Challenge fields. tests/platform/numberBoxTypedWords.test.mjs marks
// every pair in the fixture. Exits non-zero on any mismatch.
//
//   RECORD=before|now writes that column instead of checking it.
import { readFileSync, writeFileSync } from 'node:fs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.AUDIT_ORIGIN || 'http://localhost:5199';
const FILE = process.env.FIXTURE || new URL('../fixtures/numberBoxTyping.json', import.meta.url);
const RECORD = process.env.RECORD || '';
const fixture = JSON.parse(readFileSync(FILE, 'utf8'));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
const failures = [];
page.on('pageerror', (error) => failures.push(`page error: ${error.message}`));
await page.goto(`${ORIGIN}/tests/browser/numberBoxWords.html`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => typeof window.__open === 'function');

const held = () => page.evaluate(() => document.querySelector('math-field')?.value ?? null);
const open = async (screen, inputProfile, { start = '', keep = false } = {}) => {
  await page.evaluate((box) => window.__open(box), { screen, inputProfile, start, keep });
  await page.waitForSelector('math-field');
  await page.waitForTimeout(60);
};
const type = async (screen, inputProfile, text, options) => {
  await open(screen, inputProfile, options);
  await page.click('math-field');
  await page.keyboard.type(text, { delay: 6 });
  await page.waitForTimeout(50);
  return held();
};
const same = (what, actual, expected) => { if (actual !== expected) failures.push(`${what}: expected ${expected}, got ${actual}`); };

let typed = 0;
// Every word and every number, in a number box.
for (const row of [...fixture.words, ...fixture.numbers]) {
  const sent = await type('input', 'number', row.typed);
  typed += 1;
  if (RECORD) row[RECORD] = sent; else same(`number box "${row.typed}"`, sent, row.now);
}
// Every other kind of box: what main sent, to the character.
for (const [profile, rows] of Object.entries(fixture.otherBoxes)) {
  for (const text of Object.keys(rows)) {
    const sent = await type('input', profile, text);
    typed += 1;
    if (RECORD === 'before') rows[text] = sent; else same(`${profile} box "${text}"`, sent, rows[text]);
  }
}
if (RECORD) {
  writeFileSync(FILE, `${JSON.stringify(fixture, null, 1)}\n`);
} else {
  const now = Object.fromEntries([...fixture.words, ...fixture.numbers].map((row) => [row.typed, row.now]));
  for (const screen of ['lesson', 'path', 'secure', 'live']) {
    for (const text of ['40 visitors', '40 candles', '40 points', '40 pies', '2pi', 'sqrt(2)', '1/2', '1.5 times 10^3']) same(`${screen}, number: "${text}"`, await type(screen, 'number', text), now[text]);
    // The same screen's inequality and expression boxes. A secure Test writes "or" as the word; the others as the sign.
    const or = screen === 'secure' ? '\\operatorname{\\mathrm{or}}' : '\\lor ';
    same(`${screen}, inequality: "x<3orx>5"`, await type(screen, 'inequality', 'x<3orx>5'), `x<3${or}x>5`);
    same(`${screen}, expression: "2pir"`, await type(screen, 'expression', '2pir'), '2\\pi r');
    typed += 10;
  }
  // An answer stored before this change opens as it was stored, and nothing is sent.
  for (const screen of ['path', 'secure']) {
    for (const stored of ['40visit\\lor s', '40visit\\operatorname{\\mathrm{or}}s', '40po\\int_{\\placeholder{}}^{s}', '5\\operatorname{\\mathrm{cm}}', '2\\sqrt3', '\\frac34']) {
      await open(screen, 'number', { start: stored });
      same(`${screen}: the stored answer ${stored}`, await held(), stored);
      const { count } = await page.evaluate(() => window.__sent());
      if (count) failures.push(`${screen}: opening the stored answer ${stored} sent ${count} change(s)`);
    }
  }
  // One box that changes kind keeps the right rules each time.
  for (const [screen, or] of [['input', '\\lor '], ['path', '\\lor '], ['secure', '\\operatorname{\\mathrm{or}}']]) {
    for (const [profile, text, expected] of [['number', '40 visitors', '40visitors'], ['inequality', 'x<3orx>5', `x<3${or}x>5`], ['number', '40 visitors', '40visitors'], ['inequality', 'x<3orx>5', `x<3${or}x>5`]]) {
      await open(screen, profile, { keep: true });
      await page.click('math-field');
      await page.keyboard.press('Control+A');
      await page.keyboard.press('Backspace');
      await page.keyboard.type(text, { delay: 6 });
      await page.waitForTimeout(50);
      same(`${screen}, a box that became ${profile}: "${text}"`, await held(), expected);
    }
  }
}
await browser.close();
if (failures.length) {
  console.error(`${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(RECORD ? `recorded "${RECORD}": ${typed} typed` : `number box words: every case holds (${typed} typed)`);
