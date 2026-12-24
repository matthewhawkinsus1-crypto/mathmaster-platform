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
  const base = `${origins.app}/tests/browser/teacherWorkflow/index.html?weeklyPath=ok`;
  await step('seed and reload', async () => {
    const cfg = (sel) => ({ sessions: 4, honors: false, selectionMode: sel, ccmrExpectation: 'none', framework: 'auto', pinnedSkills: [], dueDayOfWeek: 0, weekStartsOn: 1, interventionMode: false, grading: { completionWeight: 0.8, qualityWeight: 0.2, passingGrade: 70, fullCompletionFloor: 80 } });
    await store(page, 'importDoc', SETTINGS, { byClass: { 'c-alg2-p3': cfg('teacherSelected'), 'c-alg1-p1': cfg('automatic') } });
    const rec = (skillId, classId) => ({ id: `${classId}__${skillId}`, skillId, classId, action: 'recommend', createdAt: new Date().toISOString(), expiresAt: null });
    await store(page, 'importDoc', 'settings/skillOverrides', { overrides: [rec('teks:A2.8A', 'c-alg2-p3'), rec('teks:A.12A', 'c-alg1-p1')] });
    const ready = (codes) => ({ skills: Object.fromEntries(codes.map((c) => [c, { studentReady: true }])) });
    await store(page, 'importDoc', 'pathCoverage/algebra1', ready(['A.2A', 'A.3B', 'A.3C', 'A.5B', 'A.6A', 'A.10E']));
    await store(page, 'importDoc', 'pathCoverage/algebra2', ready(['A2.2A', 'A2.3A', 'A2.4B', 'A2.5B', 'A2.6A', 'A2.7A']));
    await page.waitForTimeout(1500); await page.goto(base, { timeout: 180000 });
    await page.locator(view === 'new' ? 'nav[aria-label="Teacher places"]' : 'nav[aria-label="Teacher dashboard navigation"]').first().waitFor({ timeout: 180000 }); await page.waitForTimeout(2500);
    return `stored ${await stored(page)} coverage ${Object.keys((await store(page, 'exportDoc', 'pathCoverage/algebra2'))?.skills || {}).length}`; });
  await weekly(page, view);
  const sel = page.getByLabel(/Who selects the standards/);
  const choose = async (name) => { if (view === 'new') await page.locator('.tn-class__select').selectOption({ label: name }); else { await page.getByRole('button', { name: /Period \d/ }).first().click(); await page.waitForTimeout(700); await page.getByText(name, { exact: true }).last().click(); } await page.waitForTimeout(2500); };
  await step('417 class saved with it', async () => { await choose('Algebra II \u2014 Period 3'); const f = page.locator('label', { has: sel }); await f.scrollIntoViewIfNeeded(); await snap('417'); return `list ${JSON.stringify(await sel.locator('option').allInnerTexts())} chosen ${await sel.inputValue()} says ${JSON.stringify(await f.locator('span').last().innerText())} LOOK ${await look(f.locator('span').last())}`; });
  const left = page.locator('[data-left-out-without-practice]');
  for (const n of ['Algebra I \u2014 Period 1', 'Algebra II \u2014 Period 3']) await step(`26 Weekly Path, ${n}`, async () => { await choose(n); if (!await left.count()) return 'no sentence'; await left.scrollIntoViewIfNeeded(); await snap(`26-weekly-${n.slice(-1)}`); return JSON.stringify(await left.innerText()) + ' LOOK ' + await look(left); });
  await step('26 Learning Profile', async () => { await nav[view](page, 'Students', 'students'); await page.getByRole('button', { name: 'Open', exact: true }).first().click(); await page.waitForTimeout(1500); await page.getByRole('tab', { name: 'Learning Profile' }).or(page.getByRole('button', { name: 'Learning Profile', exact: true })).first().click(); await page.waitForTimeout(2500); for (const s of await page.locator('.mm-dashboard-content details summary, main details summary').all()) await s.evaluate((e) => { e.parentElement.open = true; }); await page.waitForTimeout(400); await snap('26-profile'); const t = await page.locator('main, .mm-dashboard-content').first().innerText(); return JSON.stringify(t.split('\n').filter((l) => /no practice yet|held back|Held back|Planned from/i.test(l)).slice(0, 6)); });
  await step('26 Path Simulator', async () => { await nav[view](page, 'Path Simulator', 'setup'); await page.getByRole('group', { name: 'Simulator mode' }).getByRole('button', { name: 'Weekly Path', exact: true }).evaluate((b) => b.click()); await page.waitForTimeout(800); await page.getByRole('button', { name: /Start a simulated student/ }).first().evaluate((b) => b.click()); await page.waitForTimeout(3000); for (const s of await page.locator('.mm-dashboard-content details summary, main details summary').all()) await s.evaluate((e) => { e.parentElement.open = true; }); await snap('26-simulator'); const t = await page.locator('main, .mm-dashboard-content').first().innerText(); return JSON.stringify(t.split('\n').filter((l) => /no practice yet|held back/i.test(l)).slice(0, 6)); });
  console.log(`  page errors ${errors.length} ${errors.slice(0, 2).join(' / ')}; outside requests ${outside.length} ${[...new Set(outside)].slice(0, 3).join(' ')}`);
  await ctx.close();
}
await browser.close();
