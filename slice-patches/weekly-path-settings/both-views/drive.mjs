import { mkdirSync } from 'node:fs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { openTeacherApp, openNewTeacherView } = await import('./accessibilityTeacherScreens.mjs');
const origins = { app: process.env.TEACHER_HARNESS_ORIGIN };
const OUT = 'tests/browser/artifacts/accessibility'; mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const SETTINGS = 'settings/weeklyPathGoals';
const store = (page, f, ...a) => page.evaluate(([n, args]) => window.__mmHarnessStore[n](...args), [f, a]);
const nav = {
  classic: async (page, title) => { await page.locator('nav[aria-label="Teacher dashboard navigation"]').locator(`button[title="${title}"]`).evaluate((b) => b.click()); await page.waitForTimeout(2000); },
  new: async (page, title, place) => {
    await page.locator(`nav[aria-label="Teacher places"] [data-place="${place}"]`).first().evaluate((b) => b.click()); await page.waitForTimeout(900);
    const tab = page.locator('nav.tn-tabs button').filter({ hasText: new RegExp(`^${title}$`) }); if (await tab.count()) await tab.first().evaluate((b) => b.click());
    await page.waitForTimeout(2200);
  },
};
const weekly = (page, view) => nav[view](page, 'Weekly Path', 'plan');
const pick = { classic: async (page, n) => { await page.getByRole('button', { name: /Period \d/ }).first().click(); await page.waitForTimeout(600); await page.getByText(new RegExp(`Period ${n}`)).last().click(); await page.waitForTimeout(1500); },
  new: async (page, n) => { const s = page.locator('.tn-class__select'); const v = await s.locator('option').evaluateAll((os, k) => os.find((o) => new RegExp(`Period ${k}`).test(o.textContent))?.value, String(n)); await s.selectOption(v); await page.waitForTimeout(1500); } };
const shown = async (page) => `sessions ${(await page.locator('button[aria-pressed=true]').allInnerTexts()).join()} | intervention ${await page.getByLabel(/Intervention mode/).isChecked()}`;
const stored = async (page) => { const d = await store(page, 'exportDoc', SETTINGS); return JSON.stringify(Object.fromEntries(Object.entries(d?.byClass || d?.value?.byClass || {}).map(([k, v]) => [k, `${v.sessions}/${v.interventionMode}/${v.selectionMode}`]))); };
const look = (loc) => loc.evaluate((e) => { const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return `${c.color} on ${c.backgroundColor}, ${c.fontSize}, ${c.fontFamily.slice(0, 20)}, border ${c.borderTopWidth} ${c.borderTopColor}, ${Math.round(r.width)}x${Math.round(r.height)}`; });
const step = async (name, f) => { try { console.log(`  ${name}: ${await f()}`); } catch (e) { console.log(`  ${name}: COULD NOT: ${e.message.split('\n')[0]}`); } };
for (const size of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) for (const view of ['classic', 'new']) {
  console.log(`\n=== ${view} ${size.width}`);
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2 }); const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); 
  const outside = []; page.on('request', (r) => { if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) outside.push(r.url()); });
  const snap = (n) => page.screenshot({ path: `${OUT}/${view}-${size.width}-${n}.png` });
  const open = async () => { if (view === 'new') await openNewTeacherView(page, origins); else await openTeacherApp(page, origins, '&weeklyPath=ok'); };
  await open();
  // 437
  await step('to Weekly Path', async () => { await weekly(page, view); await page.getByLabel(/Intervention mode/).waitFor({ timeout: 20000 }); return shown(page); });
  await step('437 Period 3 chosen', async () => { await pick[view](page, 3); return shown(page); });
  await step('437 intervention on', async () => { await page.getByLabel(/Intervention mode/).click(); await page.waitForTimeout(1200); return `${await shown(page)} stored ${await stored(page)}`; });
  await step('437 then Period 1 shows', async () => { await pick[view](page, 1); await snap('437-period1'); return shown(page); });
  await step('437 press 5', async () => { await page.getByRole('button', { name: /(^|\D)5$/ }).last().click(); await page.waitForTimeout(1200); return `${await shown(page)} stored ${await stored(page)}`; });
  await step('437 back to Period 3 shows', async () => { await pick[view](page, 3); return shown(page); });
  // 417
  const sel = page.getByLabel(/Who selects the standards/);
  await step('417 list', async () => JSON.stringify(await sel.locator('option').allInnerTexts()));
  await step('417 a class saved with it', async () => {
    const d = await store(page, 'exportDoc', SETTINGS); const b = d.byClass || d.value.byClass; for (const k of Object.keys(b)) b[k].selectionMode = 'teacherSelected';
    await store(page, 'importDoc', SETTINGS, d); await page.waitForTimeout(500);
    return `stored ${await stored(page)}`; });
  await page.evaluate(() => 0);
  await step('417 as main lets it be chosen', async () => { const has = await sel.locator('option', { hasText: 'You select every session' }).count(); if (!has) return 'not offered'; await sel.selectOption({ label: 'You select every session' }); await page.waitForTimeout(1200); return 'chosen'; });
  await step('417 says', async () => { const f = page.locator('label', { has: sel }); await snap('417'); return JSON.stringify(await f.innerText()) + ' LOOK ' + await look(f.locator('span').last()); });
  // 26: an index in which only a few skills are ready
  await step('26 index', async () => { for (const c of ['algebra1', 'algebra2', 'grade8', 'geometry']) await store(page, 'importDoc', `pathCoverage/${c}`, { skills: { 'A2.4B': { studentReady: true }, 'A2.2A': { studentReady: true }, 'A.2A': { studentReady: true } } }); await nav[view](page, 'Students', 'students'); await weekly(page, view); await page.waitForTimeout(2500); return 'set'; });
  const left = page.locator('[data-left-out-without-practice]');
  for (const n of [1, 3]) await step(`26 Weekly Path, Period ${n}`, async () => { await pick[view](page, n); if (!await left.count()) return 'no sentence'; await left.scrollIntoViewIfNeeded(); await snap(`26-weekly-${n}`); return JSON.stringify(await left.innerText()) + ' LOOK ' + await look(left); });
  await step('26 Learning Profile', async () => { await nav[view](page, 'Students', 'students'); await page.getByRole('button', { name: 'Open', exact: true }).first().click(); await page.waitForTimeout(1500); await page.getByRole('tab', { name: 'Learning Profile' }).or(page.getByRole('button', { name: 'Learning Profile', exact: true })).first().click(); await page.waitForTimeout(2500); for (const s of await page.locator('details summary').all()) await s.evaluate((e) => { e.parentElement.open = true; }); await page.waitForTimeout(400); await snap('26-profile'); const t = await page.locator('main, .mm-dashboard-content').first().innerText(); return JSON.stringify(t.split('\n').filter((l) => /no practice yet|held back|Held back|Planned from/i.test(l)).slice(0, 6)); });
  await step('26 Path Simulator', async () => { await nav[view](page, 'Path Simulator', 'setup'); await page.getByRole('button', { name: 'Weekly Path', exact: true }).or(page.getByRole('tab', { name: 'Weekly Path', exact: true })).last().click(); await page.waitForTimeout(2500); for (const s of await page.locator('details summary').all()) await s.evaluate((e) => { e.parentElement.open = true; }); await snap('26-simulator'); const t = await page.locator('main, .mm-dashboard-content').first().innerText(); return JSON.stringify(t.split('\n').filter((l) => /no practice yet|held back/i.test(l)).slice(0, 6)); });
  console.log(`  page errors ${errors.length} ${errors.slice(0, 2).join(' / ')}; outside requests ${outside.length} ${[...new Set(outside)].slice(0, 3).join(' ')}`);
  await ctx.close();
}
await browser.close();
