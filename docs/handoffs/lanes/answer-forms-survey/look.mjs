// The findings again, at a person's typing speed, in the app's own question.
//   bash in.sh node look.mjs <cases.json> <out folder>
// cases.json: [{ name, surface: 'lesson'|'path', question, fieldId, label, typed }]
import fs from 'node:fs';
import path from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const cases = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const out = process.argv[3];
const SHIFTED = { '~': 'Backquote', '^': 'Digit6', '*': 'Digit8', '(': 'Digit9', ')': 'Digit0', _: 'Minus', '+': 'Equal', '{': 'BracketLeft', '}': 'BracketRight', '|': 'Backslash', '<': 'Comma', '>': 'Period', $: 'Digit4', '%': 'Digit5' };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 2 })).newPage();
await page.goto('http://127.0.0.1:5199/tests/browser/answerFormsQuestion.html', { timeout: 120000 }); await page.waitForSelector('[data-ready]', { timeout: 120000 });
const results = []; let turn = 0;
for (const one of cases) {
  turn += 1; await page.evaluate((item) => window.__ask(item), { ...one, turn });
  await page.waitForSelector(`[data-turn="${turn}"] math-field`, { timeout: 30000 }); await page.waitForTimeout(1200);
  const at = one.index ?? 0; const box = page.locator(`[data-turn="${turn}"] math-field`).nth(at);
  await box.click(); await page.waitForTimeout(400);
  for (const character of one.typed) {
    const code = SHIFTED[character] || (/[A-Z]/.test(character) ? `Key${character}` : null);
    if (code) { await page.keyboard.down('Shift'); await page.keyboard.press(code); await page.keyboard.up('Shift'); } else await page.keyboard.press(character === ' ' ? 'Space' : character);
    await page.waitForTimeout(110);
  }
  await page.waitForTimeout(500);
  const sent = await box.evaluate((field) => field.value);
  await box.scrollIntoViewIfNeeded(); await page.screenshot({ path: path.join(out, `${one.name}.png`) });
  results.push({ name: one.name, typed: one.typed, sent }); console.log(JSON.stringify(results.at(-1)));
}
fs.writeFileSync(path.join(out, 'looked.json'), JSON.stringify(results, null, 1));
await browser.close();
