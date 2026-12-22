// Row 12, second part: a unit word typed in the real editor, in boxes whose label ALREADY takes that unit; and `|` as a keyboard sends it.
import { everyBox, tryBox, verdictText } from './lib.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const words = 'dollars|hours|minutes|months|weeks|days|years|seconds|feet|inches|miles|centimeters|meters|pounds|gallons|tickets|shirts|people|students|degrees|bacteria|cubic units|square units|cookies|squares|miles per hour|fish|cells'.split('|');
const picked = new Map();
for (const { name, question, field } of everyBox()) { if (field.options?.length || !/^-?[\d,]*\.?\d+$/.test(String(field.answer)) || Number(field.answer) === 0) continue; for (const word of words) { if (picked.has(word)) continue; const r = tryBox(question, field.id, `${field.answer} ${word}`); if (!r.held && r.screen === 'right' && r.server === 'right') picked.set(word, { name, question, field }); } }
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
await page.goto(`${process.env.AUDIT_ORIGIN || 'http://localhost:5199'}/tests/browser/answerRoundTrip.html`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => typeof window.__mmSetProfile === 'function');
const fresh = async (profile) => { await page.evaluate((p) => window.__mmSetProfile(p), profile); await page.evaluate(() => window.__mmReset()); await page.waitForTimeout(200); await page.click('math-field'); await page.waitForTimeout(80); };
const sent = () => page.evaluate(() => window.__mmValue());
for (const word of words) {
  const box = picked.get(word); if (!box) { console.log(`${word}: no box takes it as plain text`); continue; }
  await fresh('number'); await page.keyboard.type(`${box.field.answer} ${word}`, { delay: 30 }); await page.waitForTimeout(100); const value = await sent();
  console.log(`${word} | ${box.question.questionId} ${box.field.id} "${box.field.label}" | as text: right | from the editor: ${value} -> ${verdictText(tryBox(box.question, box.field.id, value))}`);
}
await fresh('equation'); await page.keyboard.press('Shift+Backslash'); await page.keyboard.type('2+x'); await page.keyboard.press('Shift+Backslash'); await page.keyboard.type('=5'); await page.waitForTimeout(100); console.log('| typed with Shift, closed with |:', await sent());
await fresh('equation'); await page.keyboard.press('Shift+Backslash'); await page.keyboard.type('2+x'); await page.keyboard.press('ArrowRight'); await page.keyboard.type('=5'); await page.waitForTimeout(100); console.log('| typed with Shift, closed with the arrow:', await sent());
await browser.close();
