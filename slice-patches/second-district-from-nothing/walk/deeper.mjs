// Deeper: the student's whole first sitting (both sizes), a family message, the new view's inner pages, what the coordinator can open.
import fs from 'node:fs';
import { browserOf, walker, db, TEACHER, DA, W } from './lib.mjs';
const only = new RegExp(process.argv[2] || '.'); const b = await browserOf();
const calls = (w, who) => { const seen = new Set(); w.p.on('response', async (r) => { if (r.status() >= 400 && !/favicon|\.png|\.json$/.test(r.url())) seen.add(`${r.status()} ${r.url().split('/').pop().split('?')[0]} ${(await r.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160)}`); }); return () => { if (seen.size) console.log(`${who} REFUSED: ${[...seen].join('\n   ')}`); }; };
const item = (p, name) => p.locator('nav a, nav button, [role="tab"], header a, header button').filter({ hasText: name }).first();
const student = async (size, id) => {
  const who = `g-student-${size[0]}`; const w = await walker(b, who, size); const { p, step, must, role } = w; const tell = calls(w, who); p.setDefaultTimeout(4000);
  await must('sign in', async () => { await w.open(); await role(/student/i); await p.locator('input[name=studentId]').fill(id); await p.locator('input[name=passcode]').fill('4826'); await p.locator('.mm-login__submit').click(); await w.inside(); await p.waitForTimeout(1500); });
  for (const place of ['Assignments', 'Grades', 'My Rewards', 'My Math Path', 'Tests & Exams', 'More', 'Home']) await step(place, async () => { await item(p, place).click(); await p.waitForTimeout(1200); });
  for (const tab of ['CCMR', 'My Progress', 'Practice History', 'Mastery Overview']) await step(`Path > ${tab}`, async () => { if (tab === 'CCMR') { await item(p, 'My Math Path').click(); await p.waitForTimeout(1500); } await p.getByRole('button', { name: tab }).or(p.getByRole('tab', { name: tab })).first().click(); await p.waitForTimeout(1000); });
  await step('opens the lesson', async () => { await item(p, 'Assignments').click(); await p.waitForTimeout(1000); await p.getByRole('button', { name: /start|open|begin|continue|Solving One-Step/i }).first().click(); await p.waitForTimeout(2500); });
  await w.done(); tell();
};
const family = async () => {
  const w = await walker(b, 'h-family'); const { p, step, must } = w; const tell = calls(w, 'family'); await must('Home', () => w.staff(TEACHER));
  await step('Parent Contacts', async () => { await item(p, 'Parent Contacts').click(); await p.waitForTimeout(1200); }, 'main');
  await step('Message a family', async () => { await p.getByRole('button', { name: 'Message a family' }).or(p.getByRole('tab', { name: 'Message a family' })).first().click(); await p.waitForTimeout(2000); }, 'main');
  await step('choose the student', async () => { const s = p.locator('main select').first(); await s.selectOption({ index: 1 }); await p.waitForTimeout(2000); }, 'main');
  await step('a student page', async () => { await item(p, 'Students').click(); await p.waitForTimeout(1000); await p.locator('main').getByRole('button', { name: /^Open/ }).first().click(); await p.waitForTimeout(1500); }, 'main');
  for (const t of await p.locator('main [role=tab]').allInnerTexts()) await step(`student > ${t.trim()}`, async () => { await p.getByRole('tab', { name: t.trim(), exact: true }).first().click(); await p.waitForTimeout(900); }, 'main');
  await w.done(); tell();
};
const inner = async (which) => {
  const w = await walker(b, `i-new-inner-${which.join('-').replace(/\W+/g, '')}`); const { p, step, must } = w; const tell = calls(w, `new ${which}`); p.setDefaultTimeout(4000);
  await must('Home', async () => { await w.staff(TEACHER); await w.press('Try the new teacher view'); await p.waitForTimeout(2000); });
  for (const place of which) {
    await step(place, async () => { await item(p, new RegExp(`${place}$`)).click(); await p.waitForTimeout(1200); });
    const names = [...new Set((await p.locator('nav').nth(1).locator('button, a').allInnerTexts().catch(() => [])).concat(await p.locator('[role=tab]').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 40))]; w.out(`INNER ${place}: ${names.join(' / ')}`);
    for (const name of names.filter((n) => !which.includes(n) && !/^(Home|Class|Grading|Grade export|Families|Students|Plan|Setup)$/.test(n)).slice(0, 12)) await step(`${place} > ${name}`, async () => { await p.locator('nav button, nav a, [role=tab]').filter({ hasText: name }).first().click(); await p.waitForTimeout(900); }, 'main');
  }
  await w.done(); tell();
};
const jobs = { s1: () => student([1366, 768], '5500101'), family, n1: () => inner(['Class', 'Grading']), n2: () => inner(['Families', 'Setup']), n3: () => inner(['Plan', 'Grade export', 'Students']) };
for (const r of await Promise.allSettled(Object.entries(jobs).filter(([k]) => only.test(k)).map(([, go]) => go()))) if (r.reason) console.log(r.reason.message.split('\n')[0]);
await b.close(); process.exit(0);
