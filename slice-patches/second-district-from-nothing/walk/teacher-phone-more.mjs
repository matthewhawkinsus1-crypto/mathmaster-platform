import { browserOf, walker, TEACHER } from './lib.mjs'; const b = await browserOf(); const w = await walker(b, 't-phone-more', [390, 844]); const { p, step, must } = w;
const side = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
await must('Home', () => w.staff(TEACHER)); await must('new view', async () => { await w.press('Try the new teacher view'); await p.waitForTimeout(2500); });
const more = p.getByText('More', { exact: true }).last(); await must('More', async () => { await more.click(); await p.waitForTimeout(1200); });
for (const t of ['Families', 'Students', 'Plan', 'Setup']) { await step(`more ${t}`, async () => { if (t !== 'Families') { await more.click(); await p.waitForTimeout(500); } await p.getByText(t, { exact: true }).last().click(); await p.waitForTimeout(1800); }); console.log(t, 'side', await side()); }
for (const t of ['Class', 'Grading', 'Grade export']) { await step(`bar ${t}`, async () => { await p.locator('nav button, nav a').filter({ hasText: new RegExp(`^\\s*${t}\\s*$`) }).last().click(); await p.waitForTimeout(1800); }); console.log(t, 'side', await side()); }
await w.done(); await b.close(); process.exit(0);
