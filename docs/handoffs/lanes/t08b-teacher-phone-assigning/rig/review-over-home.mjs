import { chromium, openHome, STATES, quiet } from './states.mjs';
const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await openHome(b, 5298, 390, 844, {});
await p.locator('.tn-find').first().click(); await p.waitForTimeout(400); await p.keyboard.type('Quadratics'); await p.waitForTimeout(700);
await p.locator('[role="listbox"]').getByRole('option', { name: /Quadratics — Lesson 1/ }).first().click();
const hub = p.locator('[data-assignment-hub]'); await hub.waitFor(); await p.waitForTimeout(500);
let e = hub.getByRole('button', { name: 'Review / edit setup' }); if (!await e.isVisible().catch(() => false)) { for (const s of await hub.locator('summary').all()) await s.click().catch(() => {}); }
await e.first().click(); const r = p.getByRole('dialog', { name: 'Lesson pre-flight review' }); await r.waitFor(); await p.waitForTimeout(1200);
console.log(process.argv[2], 'over', await p.evaluate(() => document.querySelector('nav[aria-label="Teacher places"] [aria-current]')?.textContent), '| steps wrap:', await r.locator('nav').first().evaluate((n) => getComputedStyle(n).flexWrap), '| sheet there:', await p.evaluate(() => [...document.styleSheets].some((s) => { try { return [...s.cssRules].some((x) => x.cssText.includes('Lesson pre-flight review') && x.cssText.includes('600px')); } catch { return false; } })));
await b.close();
