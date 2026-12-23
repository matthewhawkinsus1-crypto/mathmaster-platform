// Finding 20: does the graphing calculator draw its line again after closing and reopening? No emulator: the
// teacher-workflow harness (production build), today's STAAR review.
//   node calculatorReopen.mjs <origin> <staar|ordinary> [cpu slowdown] [reopens]
import { chromium } from './lib.mjs';
import { guard } from './block.mjs';
const [origin, screen, cpu = '1', reopens = '10'] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1366, height: 768 }, timezoneId: 'America/Chicago' }); await guard(context);
const page = await context.newPage();
const AS = 'as=student&studentId=910004&questions=staar&p3StartMin=30&reset=1';
const H = `${origin}/tests/browser/teacherWorkflow/index.html`;
await page.goto(`${H}?${AS}`); await page.getByText('Log Out').first().waitFor();
await page.goto(`${origin}/assignments/a-today/${screen === 'staar' ? 'practice' : 'classwork'}/1?${AS.replace('&reset=1', '')}`); // copy the harness's index.html to the root of the build first
await page.waitForTimeout(3000);
const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(cpu) });
const panel = page.locator('[data-graphing-calculator]');
const press = async () => { if (screen === 'staar') { await page.locator('[data-staar-shell] [data-staar-tool="calculator"]').click(); await page.waitForTimeout(400); const pick = page.locator('[data-staar-calculator-choice="graphing"]'); if (await pick.count()) await pick.click(); } else await page.locator('button.mathmaster-work-bar-tool[aria-label="Graphing calculator"]').click(); };
const close = async () => { await panel.locator('button[aria-label^="Close"]').first().click(); await panel.waitFor({ state: 'detached' }).catch(() => {}); };
const state = async () => { await page.locator('[data-graphing-board="ready"]').waitFor({ timeout: 15000 }); await page.waitForTimeout(900); return page.evaluate(() => { const b = document.querySelector('[data-graphing-board]'); return { lines: b.querySelectorAll('[data-mm-plane-part="line"]').length, said: b.getAttribute('aria-label').slice(0, 150), typed: [...document.querySelectorAll('[data-graphing-calculator] math-field, [data-graphing-calculator] input')].map((x) => x.value).filter(Boolean) }; }); };
await press(); await panel.waitFor(); await page.waitForTimeout(1500);
await page.locator('[data-graphing-calculator] [aria-label="Line 1"]').first().focus(); await page.keyboard.type('y=2x+1', { delay: 60 });
console.log(screen, `cpu ${cpu}x`, 'first', JSON.stringify(await state()));
const got = {}; let last;
for (let i = 0; i < Number(reopens); i += 1) { await close(); await page.waitForTimeout(300); await press(); last = await state(); const k = `lines drawn ${last.lines}`; got[k] = (got[k] || 0) + 1; }
console.log('after reopening', JSON.stringify(got), JSON.stringify(last)); await page.screenshot({ path: `${process.env.RIG_SHOTS || '/tmp'}/calculator-reopen-${screen}.png` });
await page.locator('[data-graphing-calculator] [aria-label="Line 1"]').first().focus(); await page.keyboard.press('End'); await page.keyboard.type('5'); console.log('after an edit', JSON.stringify(await state()));
await browser.close(); process.exit(0);
