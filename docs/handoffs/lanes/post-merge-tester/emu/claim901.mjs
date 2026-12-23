// What a teacher can still do with another teacher's lesson, and which classes each screen offers (after #901).
//   node claim901.mjs <shotsDir>     with round6.sh running (emulators, app on 8090, seeded)
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const shots = process.argv[2]; fs.mkdirSync(shots, { recursive: true });
const WHO = { a: ['enavarro@walk.example.com', 'Walk Lesson Alpha', 'Walk Lesson Bravo', 'Algebra I — Period 1', 'Algebra II — Period 2'], b: ['mbellamy@walk.example.com', 'Walk Lesson Bravo', 'Walk Lesson Alpha', 'Algebra II — Period 2', 'Algebra I — Period 1'] };
const browser = await chromium.launch();
for (const [who, [email, mine, theirs, myClass, theirClass]] of Object.entries(WHO)) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  context.setDefaultTimeout(15000);
  await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => route.abort());
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:8090/', { waitUntil: 'networkidle', timeout: 180000 });
  await page.getByRole('button', { name: /I'm a teacher/ }).click();
  await page.getByRole('button', { name: /email and password/i }).click();
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill('walk-only-password');
  await page.locator('input[type="password"]').press('Enter');
  await page.getByText(/Instructor Dashboard/).waitFor({ timeout: 90000 });
  await page.waitForTimeout(5000);
  const go = async (name) => { await page.locator('button', { hasText: new RegExp(`^\\W*${name}$`) }).first().click(); await page.waitForTimeout(3000); };
  const say = (...text) => console.log(who, ...text);
  const body = async () => `${await page.locator('body').innerText()}\n${(await page.locator('option').allInnerTexts()).join('\n')}`;
  const shot = (name) => page.screenshot({ path: path.join(shots, `${who}-${name}.png`) });
  const step = async (name, run) => { try { await run(); } catch (error) { say(name, 'STUCK', error.message.split('\n')[0]); await shot(`${name}-stuck`); } };
  for (const screen of ['Home', 'Classes', 'Students', 'Grades', 'Library', 'Assignments']) {
    await step(screen, async () => { await go(screen); const text = await body(); say(screen, '| other class named:', text.includes(theirClass), '| other lesson named:', text.includes(theirs)); });
  }
  await step('menu', async () => {
    await go('Assignments');
    // The row menu (⋮) of the other teacher's lesson: the second or first of the two.
    const titles = await page.locator('body').innerText();
    const index = titles.indexOf(theirs) < titles.indexOf(mine) ? 0 : 1;
    await page.getByRole('button', { name: /⋮|More|actions/i }).nth(index).click();
    await page.waitForTimeout(800);
    say('menu on the other lesson:', JSON.stringify(await page.locator('[role="menu"] [role="menuitem"], [role="menu"] button').allInnerTexts()));
    await shot('menu');
    await page.keyboard.press('Escape');
  });
  await step('open', async () => {
    await page.getByText(theirs, { exact: true }).first().click(); await page.waitForTimeout(3000);
    say('opened the other lesson; buttons:', JSON.stringify((await page.locator('main button, [role="dialog"] button').allInnerTexts()).map((t) => t.trim()).filter(Boolean).slice(0, 30)));
    await shot('open');
  });
  await context.close();
}
await browser.close();
