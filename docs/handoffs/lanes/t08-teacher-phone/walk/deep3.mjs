import { chromium, context, fs, goClassic, goNew, measure, open, settle, slug } from './lib.mjs';
const [size, out, half] = process.argv.slice(2); const [w, h] = size.split('x').map(Number); const dir = `${out}/deep3-${size}`; fs.mkdirSync(dir, { recursive: true });
const LESSON = `${process.env.RIG_SCHOOL_TREE}/docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json`;
const browser = await chromium.launch({ args: ['--no-sandbox'] }); const Q = 'reset=1&weeklyPath=ok&gradeExport=scale&fullClass=1&p3StartMin=20';
const main = (p) => p.locator('.mm-dashboard-content'); const press = async (l, name) => { await l.getByRole('button', { name }).first().click(); await settle(l.page()); };
const review = async (p, v) => { if (v === 'new') await goNew(p, 'plan', 'Assignments'); else await goClassic(p, 'Assignments'); await p.locator('summary', { hasText: 'Create and Assign' }).first().click(); await p.locator('input[type="file"][accept="application/json,.json"]').setInputFiles(LESSON); const r = p.locator('[aria-label="Lesson pre-flight review"]'); await r.waitFor({ timeout: 40000 }); await settle(p); return r; };
const stepTo = async (r, n) => { const b = r.getByRole('navigation', { name: 'Review steps' }).getByRole('button'); await b.nth(n).evaluate((e) => e.click()); await settle(r.page()); };
const P3 = async (p) => { await p.locator('.tn-class__select').selectOption('c-alg2-p3'); await settle(p); };
const S = {};
for (const n of [0, 1, 2, 3]) S[`new: review, step ${n + 1}`] = ['new', 'reset=1', async (p) => stepTo(await review(p, 'new'), n)];
S['new: question editor'] = ['new', 'reset=1&questions=real', async (p) => { await goNew(p, 'plan', 'Assignments'); await press(main(p), /^More actions for/); await p.getByRole('menuitem', { name: 'Edit Questions' }).click(); await p.waitForTimeout(1500); await settle(p); }];
for (const t of ['Sync', 'Differences', 'Routes & make-ups', 'Outlook', 'TEAMS gradebook']) S[`new: TEAMS linked, ${t}`] = ['new', 'reset=1', async (p) => { await P3(p); await goNew(p, 'teams', t); }];
S['new: tests, item analysis'] = ['new', Q, async (p) => { await P3(p); await goNew(p, 'grading', 'Mastery'); await press(main(p), 'Item Analysis'); }];
S['new: gradebook, the table'] = ['new', Q, async (p) => { await P3(p); await goNew(p, 'grading', 'Gradebook'); await main(p).locator('#gradebook-scores').evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 130)); }];
S['new: students, slid to the end'] = ['new', Q, async (p) => { await P3(p); await goNew(p, 'students', 'Students'); await main(p).getByRole('region', { name: 'Students' }).evaluate((e) => { e.scrollLeft = 9999; }); }];
S['new: schedule'] = ['new', Q, async (p) => { await goNew(p, 'setup', 'Schedule'); }];
S['new: dates form'] = ['new', Q, async (p) => { await goNew(p, 'plan', 'Library'); await press(main(p), 'Assign to class'); await p.getByRole('button', { name: 'Dismiss notification' }).first().click(); await settle(p); }];
S['usual: gradebook'] = ['classic', 'reset=1&fullClass=1', async (p) => { await goClassic(p, 'Grades'); }];
S['usual: home, foot'] = ['classic', Q, async (p) => { await p.evaluate(() => scrollTo(0, 1500)); }];
S['usual: review, step 1'] = ['classic', 'reset=1', async (p) => { await review(p, 'classic'); }];
S['usual: menu'] = ['classic', Q, async (p) => { await p.locator('nav[aria-label="Teacher dashboard navigation"]').evaluate((e) => { e.scrollLeft = 900; }); }];
const rows = []; for (const name of Object.keys(S).filter((_, i) => i % 3 === Number(half))) {
  const [v, q, run] = S[name]; const c = await context(browser, v, w, h); const row = { view: v, size, screen: name };
  try { const p = await open(c, q); await run(p); row.scrolledTo = await p.evaluate(() => Math.round(scrollY)); await p.screenshot({ path: `${dir}/${slug(name)}.png` }); Object.assign(row, await measure(p)); }
  catch (e) { row.error = e.message.split('\n').slice(0, 2).join(' ').slice(0, 200); await c.pages()[0]?.screenshot({ path: `${dir}/${slug(name)}-ERR.png` }).catch(() => {}); }
  rows.push(row); console.log(JSON.stringify(row)); await c.close();
}
fs.writeFileSync(`${out}/deep3-${size}-${half}.json`, JSON.stringify(rows, null, 1)); await browser.close();
