/*
 * THE HELP PANEL, BY KEYBOARD, ON A LAPTOP AND A PHONE, LIGHT AND DARK.
 *
 *   npx vite --config tests/browser/teacherGuides/vite.config.mjs      (port 5190)
 *   node tests/browser/teacherGuides/panel.mjs            SHOTS=<folder> keeps pictures
 *
 * What holds: nothing of the guides is fetched until help is opened or Find is
 * typed in; every guide is reached, read and left with the keys alone; the
 * panel covers nothing at 1366 and fits at 390; axe finds nothing in it, in
 * either colour scheme; what is typed goes to no address and into no storage.
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { newSchoolContext } from '../teacherWorkflow/schoolClock.mjs';
import { GUIDES } from '../../../src/platform/teacher/guides/guides.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const base = process.env.TEACHER_GUIDES_URL || `http://127.0.0.1:${process.env.TEACHER_GUIDES_PORT || 5190}`;
const SECRET = 'zqxsecret';
const failures = [];
const browser = await chromium.launch();

const run = async (name, { width, height, dark }) => {
  const check = (holds, says) => { if (!holds) failures.push(`${name}: ${says}`); };
  const context = await newSchoolContext(browser, { viewport: { width, height }, colorScheme: dark ? 'dark' : 'light' });
  await context.addInitScript(() => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'));
  const asked = [];
  context.on('request', (request) => asked.push(`${request.url()} ${request.postData() || ''}`));
  const page = await context.newPage();
  page.setDefaultTimeout(9000);
  page.on('pageerror', (error) => failures.push(`${name}: the page failed: ${error.message}`));
  const focused = () => page.evaluate(() => ({ tag: document.activeElement?.tagName, text: document.activeElement?.getAttribute('aria-label') || document.activeElement?.innerText || '', inHelp: Boolean(document.activeElement?.closest('.tg-panel')) }));
  const shot = (label) => (process.env.SHOTS ? page.screenshot({ path: path.join(process.env.SHOTS, `panel-${name}-${label}.png`) }) : null);
  const axeClean = async (label) => {
    const found = await page.evaluate(async () => (await window.axe.run('.tg-panel', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((entry) => `${entry.id}: ${entry.nodes[0].target}`));
    check(!found.length, `axe, ${label}: ${found.join('; ')}`);
  };
  const guidePieces = () => asked.filter((url) => /TeacherHelpPanel|guideSearch|guides\/guides\.js|teacherWords|\.webp/.test(url));

  try {
    await page.goto(`${base}/tests/browser/teacherWorkflow/index.html?reset=1`);
    await page.locator('.tg-button').waitFor({ timeout: 45000 });
    if (dark) await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    await page.addScriptTag({ path: axe });
    await page.waitForTimeout(1200);
    check(!guidePieces().length, `fetched before help was opened: ${guidePieces().slice(0, 3).join(', ')}`);

    // Tab goes Find, ?, account: the order they are seen in.
    await page.locator('.tn-find').focus();
    await page.keyboard.press('Tab');
    check((await focused()).text === 'Help', `Tab after Find reaches "${(await focused()).text}", not Help`);
    await page.keyboard.press('Enter');
    await page.locator('.tg-ask input').waitFor();
    await page.waitForTimeout(200);
    check((await focused()).tag === 'INPUT', 'help opens with the search box ready');
    check((await page.locator('.tg-list button').count()) >= GUIDES.length, 'every guide is listed');
    await axeClean('the front');
    await shot('front');

    await page.keyboard.type(SECRET);
    await page.getByText('I do not have a guide for that.').waitFor();
    await axeClean('no guide');
    await shot('none');
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('reopen the exit ticket');
    await page.getByRole('heading', { name: 'This guide should help' }).waitFor();
    await page.keyboard.press('Tab');
    check(/DOL/.test((await focused()).text), 'Tab from the box reaches the first answer');
    await page.keyboard.press('Enter');
    await page.locator('[data-guide="dol-open-close"]').waitFor();
    await page.waitForTimeout(200);
    check((await focused()).tag === 'H2', 'a guide opens at its title');
    await axeClean('a guide');
    await shot('guide');
    if (width >= 1180) {
      const { main, panel } = await page.evaluate(() => ({ main: document.querySelector('.tn-top').getBoundingClientRect().right, panel: document.querySelector('.tg-panel').getBoundingClientRect().left }));
      check(main <= panel + 1, `help covers the screen: it starts at ${panel} and the screen ends at ${main}`);
    }
    check((await page.evaluate(() => document.documentElement.scrollWidth)) <= width, 'the page scrolls sideways');
    const wide = await page.evaluate(() => [...document.querySelectorAll('.tg-panel *')].filter((element) => element.getBoundingClientRect().right > innerWidth + 1).length);
    check(!wide, `${wide} things stick out of the panel`);
    const small = await page.evaluate(() => [...document.querySelectorAll('.tg-panel button, .tg-button')].filter((element) => { const box = element.getBoundingClientRect(); return box.height < 38 || box.width < 38; }).map((element) => element.innerText));
    check(!small.length, `too small to press: ${small.join(', ')}`);

    // "Take me there" opens the screen and presses nothing on it.
    await page.locator('.tg-go').focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(700);
    check((await page.locator('.tn-top__place').innerText()) === 'Class', 'Take me there opens the screen');
    if (width >= 1180) check(await page.locator('.tg-panel').isVisible(), 'the guide stays while the teacher follows it');
    else {
      check(!(await page.locator('.tg-panel').count()), 'on a phone help steps aside');
      await page.locator('.tg-button').press('Enter');
    }
    await page.locator('[data-guide="dol-open-close"]').waitFor();
    await page.waitForTimeout(150);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    check(!(await page.locator('.tg-panel').count()), 'Escape closes help');
    check((await focused()).text === 'Help', `after Escape the keys are on "${(await focused()).text}", not Help`);

    // Find offers a guide and opens it.
    await page.keyboard.press('ControlOrMeta+k');
    await page.locator('[role=dialog] input').waitFor();
    await page.keyboard.type('reset a pin');
    const offered = page.locator('[role=dialog]').getByText("Reset a student's PIN");
    await offered.waitFor();
    await shot('find');
    await offered.click();
    await page.locator('[data-guide="reset-pin"]').waitFor();
    await page.waitForTimeout(200);
    check((await focused()).inHelp, `from Find the keys are on "${(await focused()).text}", not in help`);

    // Every guide draws, with a picture for every step.
    for (const guide of GUIDES) {
      /* eslint-disable no-await-in-loop */
      await page.locator('.tg-back').click();
      await page.locator('.tg-list button', { hasText: guide.title }).last().click();
      await page.locator(`[data-guide="${guide.id}"]`).waitFor();
      check((await page.locator('.tg-steps img').count()) === guide.steps.length, `${guide.id}: a step has no picture`);
      check(!/[{}]|undefined/.test(await page.locator('.tg-scroll').innerText()), `${guide.id}: a name is not filled in`);
      check(await page.getByText('This guide has not been checked by a teacher yet.').isVisible(), `${guide.id}: the draft is not marked`);
      /* eslint-enable no-await-in-loop */
    }
    check(!asked.some((entry) => entry.includes(SECRET)), 'what was typed was sent');
    check(!(await page.evaluate((secret) => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, location.href, document.cookie]).includes(secret), SECRET)), 'what was typed was kept');
  } catch (error) {
    failures.push(`${name}: ${error.message.split('\n').slice(0, 2).join(' ')}`);
    await shot('fail');
  }
  console.log(`done ${name}`);
  await context.close();
};

await Promise.all([
  run('laptop-light', { width: 1366, height: 768 }),
  run('laptop-dark', { width: 1366, height: 768, dark: true }),
  run('phone-light', { width: 390, height: 844 }),
  run('phone-dark', { width: 390, height: 844, dark: true }),
]);
await browser.close();
failures.forEach((failure) => console.log(`  - ${failure}`));
console.log(`${failures.length} problems.`);
process.exit(failures.length ? 1 : 0);
