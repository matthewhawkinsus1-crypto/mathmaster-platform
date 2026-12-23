// Which screens lose a scratchpad drawing? Real components, made-up questions, nothing leaves localhost.
// Draw a line, "Save & Close", open again: how much ink is there?
// Needs a copy of tests/browser/hostAccessibility.html whose rich-tool scene reads its mode from the address (&mode=corrections).
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const O = process.env.O || 'http://127.0.0.1:5187'; const PAD = '[aria-label="Full-screen scratchpad"]';
const SCENES = { 'My Math Path': 'scene=path-tool&tool=dataModelingLab', Recovery: 'scene=recovery', Corrections: 'scene=rich-tool&tool=dataModelingLab&mode=corrections', 'Secure Test (known to lose it)': 'scene=rich-tool&tool=dataModelingLab' };
const browser = await chromium.launch();
await Promise.all(Object.entries(SCENES).map(async ([name, query]) => {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await context.route('**/*', (r) => (/^((https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort()));
  const page = await context.newPage(); page.setDefaultTimeout(15000);
  const ink = () => page.locator(`${PAD} canvas`).first().evaluate((c) => { const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height); let n = 0; for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 40 && data[i] + data[i + 1] + data[i + 2] < 380) n += 1; return n; });
  const open = async () => { await page.getByRole('button', { name: /Scratchpad/ }).locator('visible=true').first().click(); await page.locator(`${PAD} canvas`).first().waitFor(); await page.waitForTimeout(700); };
  try {
    await page.goto(`${O}/tests/browser/zzPad.html?${query}`, { timeout: 60000 });
    await page.getByRole('button', { name: /Scratchpad/ }).locator('visible=true').first().waitFor({ timeout: 45000 });
    await open(); const empty = await ink(); const b = await page.locator(`${PAD} canvas`).first().boundingBox();
    await page.mouse.move(b.x + 120, b.y + 120); await page.mouse.down(); await page.mouse.move(b.x + 420, b.y + 260, { steps: 12 }); await page.mouse.up();
    const drawn = await ink();
    await page.locator(PAD).getByRole('button', { name: /Save & Close/ }).click(); await page.locator(PAD).waitFor({ state: 'detached' });
    await open(); console.log(`${name}: drawn ${drawn - empty}, after Save & Close and open again ${await ink() - empty}`);
  } catch (e) { console.log(`${name}: NOT READ, ${e.message.split('\n')[0]}`); await page.screenshot({ path: `${process.env.OUT || '/tmp'}/pad-${name.slice(0, 4)}.png` }); }
}));
await browser.close();
