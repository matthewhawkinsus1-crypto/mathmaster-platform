// TELL MATHMASTER WHAT TO CHANGE (docs/plans/teacher-settings-design.md, step 6), SWITCHED ON.
//
//   npx vite --config tests/browser/teacherWorkflow/teachingSettingsAi.vite.config.mjs --host 127.0.0.1 --port 5299 --strictPort &
//   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5299 node tests/browser/teacherWorkflow/teachingSettingsAiJourneys.mjs
//
//   (PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs; SHOTS=<dir> keeps the pictures; ONLY=laptop|phone.)
//
// NO AI IS ASKED: the harness answers with the list this file gives it, read by the server's own code
// (fakeTeachingSettings.js), and the settings are the server's own store. On a laptop in light and a phone in dark:
//
//   - by keyboard, words become "Now" and "New", with the focus on the answer, and nothing is saved;
//   - Cancel saves nothing; "Make these changes" saves for each class named, the record says it was made with the AI, and Undo works;
//   - changed somewhere else since: nothing is saved, and the new "Now" is shown;
//   - a student's name is not sent; one student, a plan, or a value out of range is answered in words;
//   - no control is under 44px, nothing scrolls sideways, and axe finds nothing.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5299';
if (!['127.0.0.1', 'localhost'].includes(new URL(ORIGIN).hostname)) throw new Error('The harness is on this computer only.');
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
const LIST = { answer: 'changes', classes: ['all'], changes: [], about: 'none', settings: [], reason: 'none' };

const walk = async (device) => {
  const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height }, colorScheme: device.dark ? 'dark' : 'light', isMobile: device.name === 'phone', hasTouch: device.name === 'phone', deviceScaleFactor: SHOTS ? 2 : 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(60_000);
  const say = (label) => `${device.name}: ${label}`;
  page.on('pageerror', (error) => check(false, say('no page error'), error.message));
  const dialog = page.getByRole('dialog', { name: 'How new lessons start' });
  const box = dialog.locator('.nls-ask');
  const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${device.name}-${name}.png`) }); };
  const records = () => page.evaluate(() => { const store = window.__mmHarnessStore; return ['classTeachingSettings/', 'teacherTeachingSettings/'].flatMap((at) => store.paths(at)).filter((at) => at.split('/').length === 2).map((at) => [at, store.get(at)]); });
  const answers = (answer) => page.evaluate((value) => { window.__mmHarness.settingsAiAnswer = value; window.__mmHarness.settingsAiSent = null; }, { ...LIST, ...answer });
  const words = box.getByLabel('What do you want to change?');
  const ask = async (text, answer) => { await answers(answer); await words.fill(text); await words.press('Tab'); await page.keyboard.press('Enter'); };
  const make = box.getByRole('button', { name: 'Make these changes' });
  const passes = async (where) => {
    const small = await dialog.locator('button, input, select, summary, textarea').evaluateAll((nodes) => nodes.filter((node) => node.getClientRects().length && node.getBoundingClientRect().height < 44).map((node) => node.innerText || node.id));
    check(!small.length, say(`${where}: every control is at least 44px tall`), small.join(', '));
    check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1) && await dialog.locator('.nls-body').evaluate((node) => node.scrollWidth <= node.clientWidth + 1), say(`${where}: no sideways scroll`));
    if (!await page.evaluate(() => Boolean(window.axe))) await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
    const found = await page.evaluate(async () => (await window.axe.run('.nls-page')).violations.map((entry) => `${entry.id} ${entry.nodes[0].target}`));
    check(!found.length, say(`${where}: axe finds nothing`), found.join('; '));
  };
  try {
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 90_000 });
    await page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first().click();
    const summary = page.locator('summary', { hasText: 'Create and Assign' }).first();
    await summary.waitFor();
    if (!(await summary.evaluate((node) => node.parentElement.open))) await summary.click();
    await page.locator('[data-starting-values="creator"]').getByRole('button', { name: 'Change how new lessons start' }).click();
    await words.waitFor();
    await box.scrollIntoViewIfNeeded();
    await passes('before asking');
    await shot('1-asking');

    // One class or more, by keyboard; nothing is saved by asking.
    const two = { classes: ['c1', 'c2'], changes: [{ setting: 'lateDays', value: '14' }, { setting: 'latePointsEachDay', value: '5' }, { setting: 'dueDays', value: '1' }] };
    await ask('Two weeks for late work and 5 points off each day.', two);
    await make.waitFor();
    await page.waitForTimeout(100);
    check(await box.getByRole('heading', { name: /^What would change for / }).evaluate((node) => node === document.activeElement), say('the focus is on the answer'));
    const table = await box.locator('table').innerText();
    check(/Late work is taken for[\s\S]*7 days[\s\S]*14 days/.test(table) && /Credit taken off for each day late[\s\S]*nothing off[\s\S]*5 percent/.test(table), say('Now and New are shown'), table);
    check(/Already that way: Days until it is due\./.test(await box.innerText()), say('and what is already so is said'));
    check(!(await records()).length, say('asking saved nothing'));
    const sent = await page.evaluate(() => JSON.stringify(window.__mmHarness.settingsAiSent));
    check(!/harness\.example|studentId/.test(sent), say('no address and no student was sent'));
    await box.locator('.nls-ask__answer').scrollIntoViewIfNeeded();
    await passes('the answer');
    await shot('2-answer');
    await box.getByRole('button', { name: 'Cancel' }).click();
    check(!(await records()).length && await words.inputValue() === '' && await box.locator('table').count() === 0, say('Cancel saves nothing'));

    // Made, for both classes, with a line in the record, and undone.
    await ask('Two weeks for late work and 5 points off each day.', two);
    await make.click();
    await box.getByText(/^Saved for /).waitFor();
    check((await records()).length === 2 && (await records()).every(([, record]) => record.values.lateDays === 14 && record.values.latePointsEachDay === 5 && record.values.dueDays === undefined), say('it is saved for each class, and only what changes'), JSON.stringify(await records()));
    await shot('3-saved');
    const first = (await records())[0][0].split('/')[1];
    await dialog.getByLabel('These are for').selectOption(first);
    await dialog.locator('summary', { hasText: 'What changed, and undo' }).click();
    await dialog.getByText('You, with MathMaster’s AI').first().waitFor();
    await dialog.locator('.nls-changes').scrollIntoViewIfNeeded();
    await shot('4-record');
    await dialog.getByRole('button', { name: /^Undo the change/ }).first().click();
    await dialog.getByText(/^Undone\. /).waitFor();
    check(!Object.keys((await records()).find(([at]) => at.endsWith(first))[1].values).length, say('Undo puts it back'));

    // Changed somewhere else in between.
    await ask('Ten days for late work everywhere.', { changes: [{ setting: 'lateDays', value: '10' }] });
    await make.waitFor();
    check(/keeps its own choice/.test(await box.innerText()), say('a class with its own choice is named'));
    await page.evaluate(() => window.__mmHarnessStore.set('teacherTeachingSettings/teacher@harness.example', { values: { lateDays: 5 }, revision: 1 }));
    await make.click();
    await box.getByText(/changed somewhere else after you opened them\. Nothing was saved/).waitFor();
    check(/5 days/.test(await box.locator('table').innerText()), say('changed since: nothing is saved, and the new Now is shown'));
    await make.click();
    await box.getByText(/^Saved for all your classes\./).waitFor();

    // Not sent, or answered in words.
    const name = await page.evaluate(() => { const store = window.__mmHarnessStore; const mine = new Set(store.paths('classes/').filter((at) => store.get(at).teacherOfRecord === 'teacher@harness.example').map((at) => at.split('/')[1])); return store.paths('grades/').filter((at) => at.split('/').length === 2).map((at) => store.get(at)).find((entry) => mine.has(entry.classId) && entry.firstName)?.firstName; });
    await ask(`Give ${name} two more days.`, { answer: 'cannot', reason: 'student' });
    await box.getByText(/is the name of a student in your classes, so nothing was sent/).waitFor();
    check(await page.evaluate(() => window.__mmHarness.settingsAiSent === null), say('a student’s name is not sent'));
    await shot('5-name');
    for (const [answer, sentence] of [
      [{ answer: 'cannot', reason: 'student' }, /never for one student/], [{ answer: 'cannot', reason: 'plan' }, /plan is never changed from here/],
      [{ changes: [{ setting: 'lateDays', value: '999' }] }, /What should “Late work is taken for” be\? Choose a whole number from 0 to 180\./],
    ]) {
      await ask('Something it cannot do.', answer);
      await box.getByText(sentence).waitFor();
      check(await make.count() === 0, say(`answered in words: ${sentence}`));
    }
    await passes('an answer in words');
    // A change by hand that is not saved closes the box.
    await dialog.locator('[data-setting="dueDays"] input').fill('4');
    check(await words.isDisabled(), say('while a change by hand is not saved, the box waits'));
  } catch (error) {
    check(false, say('the walk ran to the end'), error.message.split('\n').slice(0, 3).join(' '));
    await shot('stopped');
  }
  await context.close();
};
await Promise.all([{ name: 'laptop', width: 1366, height: 768 }, { name: 'phone', width: 390, height: 844, dark: true }]
  .filter((device) => !process.env.ONLY || device.name === process.env.ONLY).map(walk));
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe AI proposed, the teacher decided, and nothing else changed.');
