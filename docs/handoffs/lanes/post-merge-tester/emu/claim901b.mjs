// Teacher B presses Dates & Classes, Pause and Archive on teacher A's lesson, and Dates & Classes on their own.
//   node claim901b.mjs <shotsDir>     with round6.sh running
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const shots = process.argv[2]; fs.mkdirSync(shots, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
context.setDefaultTimeout(15000);
await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => route.abort());
const page = await context.newPage();
const dialogs = []; page.on('dialog', async (d) => { dialogs.push(d.message()); await d.accept(); });
await page.goto('http://127.0.0.1:8090/', { waitUntil: 'networkidle', timeout: 180000 });
await page.getByRole('button', { name: /I'm a teacher/ }).click();
await page.getByRole('button', { name: /email and password/i }).click();
await page.locator('input[type="email"]').fill('mbellamy@walk.example.com');
await page.locator('input[type="password"]').fill('walk-only-password');
await page.locator('input[type="password"]').press('Enter');
await page.getByText(/Instructor Dashboard/).waitFor({ timeout: 90000 });
await page.waitForTimeout(5000);
const act = async (lesson, item, name) => {
  try {
    await page.goto('http://127.0.0.1:8090/', { waitUntil: 'load', timeout: 90000 }); await page.getByText(/Instructor Dashboard/).waitFor({ timeout: 90000 });
    await page.locator('button', { hasText: /^\W*Assignments$/ }).first().click(); await page.waitForTimeout(2500);
    const titles = await page.locator('body').innerText();
    const other = lesson === 'Walk Lesson Alpha' ? 'Walk Lesson Bravo' : 'Walk Lesson Alpha';
    await page.getByRole('button', { name: /⋮|More|actions/i }).nth(titles.indexOf(lesson) < titles.indexOf(other) ? 0 : 1).click();
    await page.getByRole('menuitem', { name: item, exact: true }).or(page.locator('[role="menu"] button', { hasText: item })).first().click();
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(shots, `${name}-1.png`) });
    const modal = page.locator('[role="dialog"], [role="alertdialog"]').last();
    const text = (await modal.count()) ? await modal.innerText() : '';
    console.log(name, '| dialog:', text.replace(/\n+/g, ' / ').slice(0, 600));
    const confirm = modal.getByRole('button', { name: /^(Save|Save changes|Pause|Archive|Hide|Confirm)/i }).last();
    if (await confirm.count() && item !== 'Dates & Classes') { await confirm.click(); await page.waitForTimeout(3500); }
    else if (await confirm.count()) { const due = modal.locator('input[type="datetime-local"]').first(); if (await due.count()) await due.fill('2027-01-15T12:00'); await confirm.click(); await page.waitForTimeout(3500); }
    const said = await page.locator('[role="status"], [role="alert"], .mm-toast, [role="dialog"]').allInnerTexts();
    await page.screenshot({ path: path.join(shots, `${name}-2.png`) });
    console.log(name, '| after:', said.join(' // ').replace(/\n+/g, ' ').slice(0, 500), dialogs.splice(0).join(' // '));
  } catch (error) { console.log(name, 'STUCK', error.message.split('\n')[0]); await page.screenshot({ path: path.join(shots, `${name}-stuck.png`) }); }
};
await act('Walk Lesson Bravo', 'Dates & Classes', 'own-dates');
await act('Walk Lesson Alpha', 'Dates & Classes', 'other-dates');
await act('Walk Lesson Alpha', 'Pause (hide from students)', 'other-pause');
await act('Walk Lesson Alpha', 'Archive', 'other-archive');
await browser.close();
