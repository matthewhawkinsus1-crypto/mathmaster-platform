// The real assignment screen on phones, by touch: the sheet open, each part of the question reached and pressed, a number typed on the
// app's own keypad with the sheet open, the sheet back after Done, and one press to close it.   TEXT=2 for the browser's text at 200%.
import { openLocalOnly } from './localOnly.mjs';
import { school, signIn } from './student.mjs';
const OUT = process.env.OUT; const NAME = process.env.NAME; const T = Number(process.env.TEXT) || 1;
const rig = await openLocalOnly({ log: `${OUT}/requests-phone-${NAME}.jsonl`, args: [`--blink-settings=defaultFontSize=${16 * T}`] });
const page = await rig.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await page.context().addInitScript(() => Object.defineProperty(Navigator.prototype, 'onLine', { get: () => true }));
const word = page.getByText('The table shows how').first();
try {
  await signIn(page, school.students[Number(process.env.WHO) || 0]);
  await page.locator('nav[aria-label="Student navigation"]').first().getByText('Assignments', { exact: true }).click(); await page.waitForTimeout(800);
  await page.getByText(/^Upcoming/).first().click(); await page.waitForTimeout(500); await page.getByRole('button', { name: /^(Start|Continue|Resume)$/ }).first().click();
  for (let i = 0; i < 20 && !await word.isVisible().catch(() => false); i += 1) { const b = page.locator('main').getByRole('button', { name: /^(open|begin|start|classwork|go to)/i }).first(); if (i > 3 && await b.isVisible().catch(() => false)) await b.click().catch(() => {}); await page.waitForTimeout(500); }
  const button = page.getByRole('button', { name: /References/ }).locator('visible=true').first(); const sheet = page.locator('[data-reference-sheet]');
  for (const [width, height] of (process.env.SIZES || '390x844,360x640,412x915,667x375,844x390').split(',').map((s) => s.split('x').map(Number))) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(600); const wide = () => page.evaluate(() => { const b = document.querySelector('.mathmaster-question-engine').getBoundingClientRect(); return `${Math.round(b.width)}x${Math.round(b.height)}`; }); const before = await wide();
    if (!await sheet.count()) await button.evaluate((n) => n.click()); await sheet.waitFor(); await page.waitForTimeout(600); await page.screenshot({ path: `${OUT}/phone-${NAME}-${width}.png` });
    const seen = await page.evaluate(async () => {
      const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const whole = async (node, range = node) => { if (!node) return 'none'; let best = 0; for (const block of ['center', 'start', 'end']) { node.scrollIntoView({ block, behavior: 'instant' }); await frames(); const b = range.getBoundingClientRect(); best = Math.max(best, [0.05, 0.5, 0.95].filter((f) => { const top = document.elementFromPoint(b.left + b.width * f, b.top + b.height / 2); return top && (node.contains(top) || top.contains(node)) && !top.closest('[data-reference-sheet]'); }).length); } return best === 3 ? 'yes' : `${best}/3`; };
      const text = [...document.querySelectorAll('*')].filter((n) => !n.children.length && /The table shows how/.test(n.textContent) && n.checkVisibility()).pop();
      const cells = [...document.querySelectorAll('td')].filter((n) => /^\d/.test(n.textContent.trim())); let ok = 0; for (const cell of cells) { const r = document.createRange(); r.selectNodeContents(cell); if (await whole(cell, r) === 'yes') ok += 1; }
      const box = [...document.querySelectorAll('.mathmaster-question-engine math-field, .mathmaster-question-engine input')].find((n) => n.getBoundingClientRect().width > 20); const submit = [...document.querySelectorAll('button')].filter((n) => /^Submit/.test(n.innerText.trim()) && n.checkVisibility()).pop();
      const s = document.querySelector('[data-reference-sheet]'); const b = s.getBoundingClientRect(); const x = s.querySelector('button').getBoundingClientRect();
      return { sheet: `${Math.round(b.width)}x${Math.round(b.height)}`, formulas: [...s.querySelectorAll('[data-reference-sheet-item]')].filter((n) => { const i = n.getBoundingClientRect(); return i.top >= b.top && i.bottom <= b.bottom + 1; }).length, close: x.right <= b.right && x.width >= 44 && x.height >= 44 ? 'yes' : 'no', task: await whole(text), numbers: `${ok}/${cells.length}`, answer: await whole(box), submit: await whole(submit) };
    });
    // Type with the sheet open, on whatever keypad the app gives.
    const box = page.locator('.mathmaster-question-engine math-field, .mathmaster-question-engine input').locator('visible=true').first(); await box.scrollIntoViewIfNeeded(); await box.tap({ timeout: 4000 }).catch((e) => { seen.tap = e.message.split('\n')[0].slice(0, 60); }); await page.waitForTimeout(600);
    seen.keypad = await page.evaluate(() => { const k = document.querySelector('.mathmaster-mobile-numeric-keypad, .ML__keyboard.is-visible'); if (!k) return 'none (the phone\'s own)'; const keys = [...k.querySelectorAll('button, .ML__keycap')].filter((n) => n.getBoundingClientRect().width > 0); const free = keys.filter((n) => { const r = n.getBoundingClientRect(); return n.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }).length; return `${k.className.split(' ')[0]}: ${free} of ${keys.length} keys free`; });
    if (width === 390) await page.screenshot({ path: `${OUT}/phone-${NAME}-typing.png` });
    const done = page.locator('.mathmaster-keypad-done'); if (await done.count()) await done.tap({ timeout: 3000 }).catch(() => { seen.done = 'blocked'; }); await page.evaluate(() => document.activeElement?.blur?.()); await page.waitForTimeout(400);
    seen.still = await sheet.count() ? 'open' : 'closed'; if (await sheet.count()) await sheet.getByRole('button', { name: 'Close reference sheet' }).tap({ timeout: 4000 }).catch(() => { seen.close = 'blocked'; }); await page.waitForTimeout(400); const after = await wide();
    console.log(`${NAME} ${width}x${height} text ${T}: ${JSON.stringify(seen)}${after === before ? '' : ` | after closing ${after}, was ${before}`}`);
    if (await sheet.count()) await page.keyboard.press('Escape');
  }
} catch (error) { console.log(`${NAME} STOPPED ${error.message.split('\n')[0]}`); await page.screenshot({ path: `${OUT}/phone-${NAME}-STOPPED.png` }); }
await rig.close();
