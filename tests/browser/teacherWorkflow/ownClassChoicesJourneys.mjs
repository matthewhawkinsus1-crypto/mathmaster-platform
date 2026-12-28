// ONLY A CLASS'S OWN TEACHER CHANGES ITS PATH, PACING AND SKILLS (Q587), SWITCHED ON.
//
//   npx vite --config tests/browser/teacherWorkflow/ownClassChoices.vite.config.mjs --host 127.0.0.1 --port 5297 --strictPort &
//   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5297 node tests/browser/teacherWorkflow/ownClassChoicesJourneys.mjs
//
//   (PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs; SHOTS=<dir> keeps the pictures.)
//
// A teacher changes a skill and the parts of the course for their class while
// a colleague's class has just changed: theirs is saved, the colleague's
// stays. Then the class is no longer theirs: the save is refused in words, and
// the screen goes back to what is stored. Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5297'}/tests/browser/teacherWorkflow/index.html`;
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? `: ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
for (const [label, width, height] of [['laptop', 1366, 900], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height }, deviceScaleFactor: SHOTS ? 2 : 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(60000);
  page.on('pageerror', (error) => check(false, `${label}: no page error`, error.message));
  const get = (at) => page.evaluate((where) => window.__mmHarnessStore.get(where), at);
  const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${label}-${name}.png`) }); };
  try {
    await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
    const item = page.locator('nav, aside').getByRole('button', { name: /Pacing/ }).first();
    if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
    await item.click();
    await page.getByLabel('Filter skills').waitFor();
    const classId = await page.getByLabel(/^Class/).last().inputValue();
    // What a colleague saved after this page was opened.
    await page.evaluate(() => {
      const store = window.__mmHarnessStore;
      store.set('settings/classPacing', { byClass: { 'c-colleague': { windowCount: 12 } } });
      store.set('settings/skillOverrides', { overrides: [{ classId: 'c-colleague', skillId: 'made-up', action: 'hide' }] });
    });
    const button = page.locator('button[aria-pressed]', { hasText: /^(Open|Recommend|Priorit|Hide)/ }).first();
    await button.scrollIntoViewIfNeeded();
    await button.click();
    await page.waitForFunction((id) => window.__mmHarnessStore.get('settings/skillOverrides').overrides.some((entry) => entry.classId === id), classId);
    const saved = (await get('settings/skillOverrides')).overrides;
    check(saved.length === 2 && saved.some((entry) => entry.classId === 'c-colleague'), `${label}: the skill is saved, and the colleague's stays`, JSON.stringify(saved));
    await page.getByLabel('Parts in the course').fill('9');
    await page.waitForFunction((id) => window.__mmHarnessStore.get('settings/classPacing').byClass[id]?.windowCount === 9, classId);
    check((await get('settings/classPacing')).byClass['c-colleague']?.windowCount === 12, `${label}: so is the pacing, and the colleague's stays`);
    await shot('saved');
    // The class is a colleague's now.
    await page.evaluate((id) => window.__mmHarnessStore.update(`classes/${id}`, { teacherOfRecord: 'colleague@example.test' }), classId);
    if (await page.getByLabel('Parts in the course').isVisible()) {
      await page.getByLabel('Parts in the course').fill('7');
      await page.getByText("Only this class's teacher can change its Path, pacing and skills.").first().waitFor();
      check((await get('settings/classPacing')).byClass[classId].windowCount === 9, `${label}: a class that is not theirs is refused, in words`);
      check(await page.getByLabel('Parts in the course').inputValue() === '9', `${label}: and the screen shows what is stored`, await page.getByLabel('Parts in the course').inputValue());
      await shot('refused');
    }
  } catch (error) {
    check(false, `${label}: the walk finished`, error.message);
    await shot('stopped');
  }
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA class\'s own teacher changes it, and no other class.');
