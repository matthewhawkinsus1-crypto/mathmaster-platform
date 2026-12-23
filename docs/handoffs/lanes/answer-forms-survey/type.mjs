// The survey of answer forms, step 2 of 3: type each form into the real box.
//
//   bash in.sh node type.mjs <out folder>        (inside the shared rig, README.md)
//
// Reads typing.json, writes typed.jsonl: [toolProfile, answerFormat, typed, sent].
// Goes on where it stopped. A page answer is read twice, 60 ms apart, and typed
// again (three tries) when the two differ or keys went missing.
//
// Shift is really held for a character that needs it. Playwright's own type()
// sends "|" without Shift, and the math editor reads that key as "\\": the bar
// and all after it vanish. No student meets that; a survey would call it a fault.
import fs from 'node:fs';
import path from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const out = path.resolve(process.argv[2]);
const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const PAGES = Number(process.env.PAGES || 3);
const file = path.join(out, 'typed.jsonl');
const done = new Set(fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((line) => JSON.stringify(JSON.parse(line).slice(0, 3))) : []);
const waiting = JSON.parse(fs.readFileSync(path.join(out, 'typing.json'), 'utf8')).filter((entry) => !done.has(JSON.stringify(entry)));
const LIMIT = Number(process.env.LIMIT || waiting.length);
waiting.length = Math.min(waiting.length, LIMIT);
console.log(`${done.size} typed before, ${waiting.length} to type`);

const SHIFTED = { '~': 'Backquote', '!': 'Digit1', '@': 'Digit2', '#': 'Digit3', $: 'Digit4', '%': 'Digit5', '^': 'Digit6', '&': 'Digit7', '*': 'Digit8', '(': 'Digit9', ')': 'Digit0', _: 'Minus', '+': 'Equal', '{': 'BracketLeft', '}': 'BracketRight', '|': 'Backslash', ':': 'Semicolon', '"': 'Quote', '<': 'Comma', '>': 'Period', '?': 'Slash' };
const press = async (page, typed, delay) => {
  for (const character of typed) {
    const code = SHIFTED[character] || (/[A-Z]/.test(character) ? `Key${character}` : null);
    if (code) { await page.keyboard.down('Shift'); await page.keyboard.press(code); await page.keyboard.up('Shift'); } else await page.keyboard.type(character);
    await page.waitForTimeout(delay);
  }
};

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
let turn = 0;
let written = 0;
let unsettled = 0;
const worker = async () => {
  const context = await browser.newContext({ viewport: { width: 1000, height: 700 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.error('page error:', error.message));
  await page.goto(`${ORIGIN}/tests/browser/answerForms.html`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForSelector('[data-ready]', { timeout: 120000 });
  while (waiting.length) {
    const [toolProfile, answerFormat, typed] = waiting.shift();
    let sent = null;
    for (let attempt = 0; attempt < 3 && sent === null; attempt += 1) {
      const id = (turn += 1);
      await page.evaluate((box) => window.__open(box), { toolProfile, answerFormat, turn: id });
      await page.waitForSelector(`[data-turn="${id}"] math-field`, { timeout: 20000 });
      await page.locator(`[data-turn="${id}"] math-field`).click();
      // On a busy machine the box can be late to take the cursor: open it again.
      const ready = await page.waitForFunction(() => document.activeElement?.tagName === 'MATH-FIELD', null, { timeout: 5000 }).catch(() => null);
      if (!ready && attempt < 2) continue;
      await page.waitForTimeout(40 + attempt * 200);
      await press(page, typed, 4 + attempt * 20);
      await page.waitForTimeout(40);
      const first = await page.evaluate(() => window.__sent());
      await page.waitForTimeout(60);
      const second = await page.evaluate(() => window.__sent());
      const digits = (value) => (String(value).match(/\d/g) || []).length;
      if (first === second && second !== '' && digits(second) >= digits(typed)) sent = second;
      else if (attempt === 2) { sent = second; unsettled += 1; console.log('unsettled', JSON.stringify([toolProfile, typed, first, second])); }
    }
    fs.appendFileSync(file, `${JSON.stringify([toolProfile, answerFormat, typed, sent])}\n`);
    written += 1;
    if (written % 1000 === 0) console.log(`${written} typed, ${waiting.length} left`);
  }
  await context.close();
};
await Promise.all(Array.from({ length: PAGES }, worker));
await browser.close();
console.log(`${written} typed, ${unsettled} unsettled`);
