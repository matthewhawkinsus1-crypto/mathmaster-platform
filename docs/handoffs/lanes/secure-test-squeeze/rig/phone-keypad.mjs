// Phone, by touch: with the reference sheet open, press a box that opens the app's own number keypad (lesson.mjs KEYPAD=1), type, press Done.
import { openLocalOnly } from './localOnly.mjs';
import { school, signIn } from './student.mjs';
const OUT = process.env.OUT; const rig = await openLocalOnly({ log: `${OUT}/requests-keypad.jsonl` }); const page = await rig.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await page.context().addInitScript(() => Object.defineProperty(Navigator.prototype, 'onLine', { get: () => true })); const word = page.getByText('Run a linear regression').first();
try {
  await signIn(page, school.students[Number(process.env.WHO) || 0]); await page.locator('nav[aria-label="Student navigation"]').first().getByText('Assignments', { exact: true }).click(); await page.waitForTimeout(800);
  await page.getByText(/^Upcoming/).first().click(); await page.waitForTimeout(500); await page.getByRole('button', { name: /^(Start|Continue|Resume)$/ }).first().click();
  for (let i = 0; i < 20 && !await word.isVisible().catch(() => false); i += 1) { const b = page.locator('main').getByRole('button', { name: /^(open|begin|start|classwork|go to)/i }).first(); if (i > 3 && await b.isVisible().catch(() => false)) await b.click().catch(() => {}); await page.waitForTimeout(500); }
  for (const [width, height] of [[390, 844], [667, 375], [844, 390], [768, 1024]]) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(500); if (!await page.locator('[data-reference-sheet]').count()) await page.getByRole('button', { name: /References/ }).first().evaluate((n) => n.click()); await page.waitForTimeout(600);
    const box = page.locator('.mathmaster-question-engine input[data-mathmaster-mobile-keypad]').first(); await box.evaluate((n) => n.scrollIntoView({ block: 'center' })); await page.waitForTimeout(300); const how = await box.tap({ timeout: 4000 }).then(() => 'tapped', () => 'could not be tapped'); await page.waitForTimeout(500);
    const keys = await page.evaluate(() => { const k = document.querySelector('.mathmaster-mobile-numeric-keypad'); if (!k) return 'no keypad'; const all = [...k.querySelectorAll('button')]; return `${all.filter((n) => { const r = n.getBoundingClientRect(); return n.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }).length} of ${all.length} keys free`; });
    const four = await page.locator('.mathmaster-mobile-numeric-keypad button', { hasText: /^4$/ }).tap({ timeout: 3000 }).then(() => 'typed', () => 'blocked'); const value = await box.inputValue().catch(() => '?'); await page.screenshot({ path: `${OUT}/keypad-${process.env.NAME}-${width}.png` });
    await page.locator('.mathmaster-keypad-done').tap({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(400);
    console.log(`${process.env.NAME} ${width}x${height}: box ${how}, ${keys}, 4 ${four} (box holds "${value}"), after Done the sheet is ${await page.locator('[data-reference-sheet]').count() ? 'there' : 'gone'}`);
  }
} catch (error) { console.log(`STOPPED ${error.message.split('\n')[0]}`); await page.screenshot({ path: `${OUT}/keypad-STOPPED.png` }); }
await rig.close();
