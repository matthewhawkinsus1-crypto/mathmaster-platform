// Inspect Response and View Student Work on each new tool's answer, then Mastery. STATE = the school with that work in it.
import { check, done, newTeacher, press, rail, school, settle, shot, teacher, words } from './lib.mjs';
const page = await teacher(await school(), { reset: false }); await newTeacher(page).catch(() => {});
const openWork = async (lesson) => { await rail(page, 'Students'); await settle(page); await page.getByPlaceholder('Search student or class').fill('Adler'); await settle(page); await press(page, /Adler, Kai/); await settle(page, 1500); await page.locator('li, tr, article, div').filter({ hasText: lesson }).filter({ has: page.getByRole('button', { name: /Work/ }) }).last().getByRole('button', { name: /Work/ }).first().click({ timeout: 10000 }); await settle(page, 2000); };
const run = async (name, work) => { try { await work(); } catch (error) { check(false, name, error.message.split('\n')[0]); await shot(page, `${name.replace(/\W+/g, '-')}-stopped`); } };
const close = async () => { await page.keyboard.press('Escape'); await settle(page, 600); if (await page.getByRole('dialog').count()) await page.getByRole('dialog').getByRole('button', { name: /close|×/i }).first().click().catch(() => {}); await settle(page, 400); };
for (const [lesson, questions] of [['New Tools Tour', [1, 2, 3, 4]], ['3×3 Systems: Planes & Elimination', [3, 9]]]) {
  await run(lesson, async () => openWork(lesson));
  for (const q of questions) await run(`${lesson} Q${q}`, async () => {
    const card = page.locator('article').filter({ hasText: new RegExp(`Question ${q}\\b`) }).first();
    await card.getByRole('button', { name: /Inspect Response/ }).click({ timeout: 8000 }); const dialog = page.getByRole('dialog').first(); await dialog.waitFor({ timeout: 10000 }); await settle(page, 1200);
    console.log(`\n== ${lesson} Q${q} inspector:`, (await dialog.innerText()).replace(/\s+/g, ' ').slice(0, 1100)); await shot(page, `inspect-${lesson.slice(0, 3)}-${q}`); await close();
    if (q === 1 || q === 3) { await card.getByRole('button', { name: 'View Student Work' }).click({ timeout: 8000 }); await settle(page, 2000); await shot(page, `work-${lesson.slice(0, 3)}-${q}`); console.log(`== view work:`, (await page.getByRole('dialog').first().innerText().catch(() => 'no dialog')).replace(/\s+/g, ' ').slice(0, 500)); await close(); }
  });
}
await run('Mastery', async () => { await rail(page, 'Grading'); await settle(page, 600); await press(page, 'Mastery', { exact: true }); await settle(page, 2000); await shot(page, 'mastery'); console.log('\n== mastery', (await words(page)).slice(200, 1800)); });
await done();
