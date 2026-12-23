// The real assignment screen on short phones, sheet open: how much height is left for the work, and what shows. TEXT=2: large text.  OLD=1: the sheet without the strip.
import { openLocalOnly } from './localOnly.mjs'; import { school, signIn } from './student.mjs';
const { OUT, NAME } = process.env; const T = Number(process.env.TEXT) || 1;
const rig = await openLocalOnly({ log: `${OUT}/requests-short-${NAME}.jsonl`, args: [`--blink-settings=defaultFontSize=${16 * T}`] });
const page = await rig.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await page.context().addInitScript((old) => { Object.defineProperty(Navigator.prototype, 'onLine', { get: () => true }); window.__noStrip = old; }, Boolean(process.env.OLD));
const word = page.getByText('The table shows how').first();
try {
  await signIn(page, school.students[Number(process.env.WHO) || 0]);
  await page.locator('nav[aria-label="Student navigation"]').first().getByText('Assignments', { exact: true }).click(); await page.waitForTimeout(800);
  await page.getByText(/^Upcoming/).first().click(); await page.waitForTimeout(500); await page.getByRole('button', { name: /^(Start|Continue|Resume)$/ }).first().click();
  for (let i = 0; i < 20 && !await word.isVisible().catch(() => false); i += 1) { const b = page.locator('main').getByRole('button', { name: /^(open|begin|start|classwork|go to)/i }).first(); if (i > 3 && await b.isVisible().catch(() => false)) await b.click().catch(() => {}); await page.waitForTimeout(500); }
  const button = page.getByRole('button', { name: /References/ }).locator('visible=true').first(); const sheet = page.locator('[data-reference-sheet]');
  await button.evaluate((n) => n.click()); await sheet.waitFor();
  for (const [width, height] of (process.env.SIZES || '390x844,390x700,360x740,375x667,360x640').split(',').map((s) => s.split('x').map(Number))) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(700);
    const seen = await page.evaluate(() => { const s = document.querySelector('[data-reference-sheet]'); const b = s.getBoundingClientRect(); const at = new Map(); for (let y = 0; y < innerHeight; y += 1) { const n = document.elementFromPoint(innerWidth / 2, y); let k = 'page'; for (let p = n; p; p = p.parentElement) { if (p.matches('[data-reference-sheet]')) { k = 'sheet'; break; } if (/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 1) { k = (p.className || p.tagName).toString().split(' ')[0]; break; } } at.set(k, (at.get(k) || 0) + 1); }
      const items = [...s.querySelectorAll('[data-reference-sheet-item]')]; const x = s.querySelector('button').getBoundingClientRect(); return { strip: s.hasAttribute('data-strip'), sheet: Math.round(b.height), rows: Object.fromEntries(at), whole: items.filter((n) => { const i = n.getBoundingClientRect(); return i.top >= b.top - 1 && i.bottom <= b.bottom + 1; }).length, cut: items.filter((n) => n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 1).length, of: items.length, close: [x.width, x.height].map(Math.round).join('x') }; });
    await page.screenshot({ path: `${OUT}/short-${NAME}-${width}x${height}.png` }); console.log(`${NAME} ${width}x${height} text ${T} ${JSON.stringify(seen)}`);
  }
} catch (error) { console.log(`${NAME} STOPPED ${error.message.split('\n')[0]}`); await page.screenshot({ path: `${OUT}/short-${NAME}-STOPPED.png` }); }
await rig.close();
