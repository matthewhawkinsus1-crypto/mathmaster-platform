/*
 * GRADES IN THE NEW STUDENT VIEW, IN A REAL BROWSER (the student view build, slice 2b). Two pages:
 *   qa   tests/browser/newStudentGradesQa.html: the real screen in the real frame, on a week with a held grade, a Recovery,
 *        missing work and a TEAMS answer: laptop, tablet, phone, dark, large text, the keyboard, axe-like target sizes;
 *   app  the whole app as a harness student: one Grades is on the page, the TEAMS answer is asked for once, "Hide grade"
 *        lasts from screen to screen, and a question opens and comes back.
 *
 *   node tests/browser/newStudentViewGrades.mjs [--only=laptop,app] [--shots=DIR]
 */
import path from 'node:path';
import { arg, startNewStudentView } from './support/newStudentViewHarness.mjs';

const ONLY = arg('only')?.split(',');
const SHOTS = arg('shots');
const { browser, origin, openStudent } = await startNewStudentView();
const failures = [];
let checks = 0;
const check = (ok, what, detail = '') => {
  checks += 1;
  if (!ok) failures.push(what);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok || detail === '' ? '' : ` ${JSON.stringify(detail)}`}`);
};
const LAPTOP = { viewport: { width: 1366, height: 768 } };
const TABLET = { viewport: { width: 800, height: 1000 } };
const PHONE = { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true };
const openQa = async (size, { support = false, passes = '', late = false, scale = 1, ...options } = {}) => {
  const context = await browser.newContext({ deviceScaleFactor: SHOTS ? 2 : 1, colorScheme: 'light', reducedMotion: 'reduce', ...size, ...options });
  await context.route('**/*', (route) => (route.request().url().startsWith(origin) || /^(data|blob):/.test(route.request().url()) ? route.continue() : route.abort()));
  const page = await context.newPage();
  // The fixture's week (studentTodayScreens.mjs) is the page's now.
  await page.clock.setFixedTime(new Date('2026-10-26T15:00:00Z'));
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${origin}/tests/browser/newStudentGradesQa.html?${support ? 'support=1&' : ''}${late ? 'late=1&' : ''}${passes ? `passes=${passes}` : ''}`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForSelector('.sv-top', { timeout: 60000 });
  await page.waitForSelector('[data-grades-tab]');
  if (scale !== 1) await page.evaluate((times) => { document.documentElement.style.fontSize = `${16 * times}px`; }, scale);
  await page.waitForTimeout(400);
  return { context, page, errors };
};
const shot = (page, name) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${name}.png`) }) : null);
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const cut = (page) => page.evaluate(() => [...document.querySelectorAll('.sv-g :is(button, td, th, dd, .sv-g-chip)')]
  .filter((node) => node.getClientRects().length && !node.closest('.mm-visually-hidden') && node.scrollWidth > node.clientWidth + 1 && getComputedStyle(node).display !== 'inline').map((node) => node.textContent.slice(0, 40)));
const small = (page) => page.evaluate(() => [...document.querySelectorAll('.sv-g button, .sv-g summary')].filter((node) => node.getClientRects().length)
  .map((node) => ({ words: node.textContent.slice(0, 40), box: node.getBoundingClientRect() })).filter(({ box }) => box.height < 43.5).map(({ words, box }) => [words, Math.round(box.height)]));
const went = (page) => page.evaluate(() => window.__went.splice(0));
const wholePage = async (page, name) => {
  check(await sideways(page) <= 0, `${name}: no sideways scroll`, await sideways(page));
  const words = await cut(page);
  check(words.length === 0, `${name}: no words run out of their place`, words);
  const targets = await small(page);
  check(targets.length === 0, `${name}: every target is at least 44 px high`, targets);
};

const scenes = {
  laptop: async () => {
    const { context, page, errors } = await openQa(LAPTOP);
    await wholePage(page, 'laptop');
    check(await page.locator('.sv-g-table tbody tr').count() === 11 && await page.locator('.sv-g-table tbody tr').nth(10).evaluate((row) => row.getBoundingClientRect().bottom <= innerHeight), 'laptop: all 11 grades with their sections are on one screen');
    check(await page.locator('[data-place="grades"] [data-place-count]').getAttribute('data-place-count') === '3', 'laptop: the rail counts the ways to raise the grade');
    check(!/\d%/.test(await page.locator('tr[data-grade-status="pendingGrade"]').innerText()), 'laptop: the held row has no number');
    await shot(page, 'laptop-grades-light');
    // Keyboard only: to a grade, into its panel, and back to the row.
    await page.locator('[data-open-grade="recovery"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('[data-grade-panel="recovery"]');
    check(await page.evaluate(() => document.activeElement?.textContent) === 'Graphing Lines', 'laptop: opening a grade puts focus on its name');
    check(await page.locator('.sv-up').innerText() === 'Grades' && /Graphing Lines/.test(await page.locator('.sv-crumbs').innerText()), 'laptop: Up says Grades, and the breadcrumb names the assignment');
    await wholePage(page, 'laptop, a grade open');
    await shot(page, 'laptop-grade-light');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    check(await page.evaluate(() => document.activeElement?.getAttribute('data-open-grade')) === 'recovery', 'laptop: Escape closes it and goes back to its row');
    await page.locator('[data-open-grade="held"]').click();
    check(!/100%|73%/.test(await page.locator('[data-grade-panel]').innerText()), 'laptop: the held grade, open, has no score');
    await page.locator('button.sv-up').click();
    check(await page.locator('[data-grade-panel]').count() === 0 && (await went(page)).length === 0, 'laptop: Up closes it and leaves Grades nowhere');
    // The tabs by arrow keys.
    await page.locator('[data-grades-tab="all"]').focus();
    await page.keyboard.press('ArrowRight');
    check(await page.evaluate(() => document.activeElement?.dataset.gradesTab) === 'raise', 'laptop: the arrow keys move between tabs');
    await wholePage(page, 'laptop, Raise my grade');
    await shot(page, 'laptop-raise-light');
    await page.locator('[data-recovery] .sv-g-button').click();
    check(JSON.stringify(await went(page)) === '[["recovery","recovery|dol"]]', 'laptop: Start opens the Recovery');
    await page.locator('[data-grades-tab="teams"]').click();
    await page.waitForSelector('[data-teams-average]', { timeout: 30000 });
    check(await sideways(page) <= 0, 'laptop, Report card: no sideways scroll');
    await shot(page, 'laptop-report-card-light');
    await page.locator('[data-hide-grade]').click();
    check(!/\b68\b/.test(await page.locator('[data-teams-average]').innerText()), 'laptop: Hide grade masks the report card');
    check(errors.length === 0, 'laptop: no page error', errors);
    await context.close();
  },
  phone: async () => {
    const { context, page, errors } = await openQa(PHONE);
    await wholePage(page, 'phone');
    const numbers = await page.evaluate(() => [...document.querySelectorAll('[data-number] dd, [data-hide-grade]')].map((node) => Math.round(node.getBoundingClientRect().top)));
    check(numbers.length === 4 && Math.max(...numbers.slice(0, 3)) - Math.min(...numbers.slice(0, 3)) <= 1, 'phone: the three numbers are one line', numbers);
    const list = await page.evaluate(() => [...document.querySelectorAll('.sv-g-list__row')].filter((row) => row.getBoundingClientRect().bottom <= document.querySelector('.sv-bar').getBoundingClientRect().top).length);
    check(list >= 3, 'phone: three grades are on the first screen', list);
    await shot(page, 'phone-grades-light');
    await page.locator('[data-open-grade="recovery"]').click();
    await wholePage(page, 'phone, a grade open');
    check(await page.locator('.sv-up--place').count() === 1, 'phone: a grade opens in place, so Up still names Grades');
    await page.locator('[data-open-grade="recovery"]').evaluate((row) => row.scrollIntoView({ block: 'start' }));
    check(await page.evaluate(() => document.querySelector('[data-open-grade="recovery"]').getBoundingClientRect().top >= document.querySelector('.sv-top').getBoundingClientRect().bottom - 1), 'phone: a row brought into view is not under the bar');
    await shot(page, 'phone-grade-light');
    await page.locator('[data-grades-tab="raise"]').click();
    await wholePage(page, 'phone, Raise my grade');
    await page.locator('[data-grades-tab="teams"]').click();
    await page.waitForSelector('[data-teams-average]', { timeout: 30000 });
    check(await sideways(page) <= 0, 'phone, Report card: no sideways scroll');
    check(errors.length === 0, 'phone: no page error', errors);
    await context.close();
  },
  tablet: async () => {
    const { context, page } = await openQa(TABLET);
    await wholePage(page, 'tablet');
    check(await page.evaluate(() => document.querySelector('.sv-g-numbers').getBoundingClientRect().bottom <= document.querySelector('.sv-g-table').getBoundingClientRect().top), 'tablet: the numbers are above the table');
    await page.locator('[data-open-grade="closed"]').click();
    await page.waitForTimeout(100);
    check(await page.locator('[data-grade-panel] h2').evaluate((name) => name.getBoundingClientRect().top > 0 && name.getBoundingClientRect().bottom < innerHeight), 'tablet: the grade that opened is on the screen');
    await wholePage(page, 'tablet, a grade open');
    await context.close();
  },
  dark: async () => {
    for (const [name, size] of [['laptop', LAPTOP], ['phone', PHONE]]) {
      const { context, page } = await openQa(size, { colorScheme: 'dark' });
      await page.locator('[data-open-grade="recovery"]').click();
      await page.waitForTimeout(100);
      await shot(page, `${name}-grade-dark`);
      await context.close();
      const second = await openQa(size, { colorScheme: 'dark' });
      check(await second.page.evaluate(() => getComputedStyle(document.querySelector('.sv-g-card')).backgroundColor) !== 'rgb(255, 255, 255)', `${name} dark: the cards are dark`);
      await shot(second.page, `${name}-grades-dark`);
      await second.context.close();
    }
  },
  text: async () => {
    for (const [name, size, scale] of [['laptop', LAPTOP, 1], ['laptop', LAPTOP, 1.5], ['phone', PHONE, 1.5], ['phone', PHONE, 2]]) {
      const { context, page } = await openQa(size, { support: true, scale });
      await wholePage(page, `text, ${name} at ${scale * 100}% with large text and high contrast`);
      await page.locator('[data-open-grade="held"]').click();
      await wholePage(page, `text, ${name} at ${scale * 100}%, a grade open`);
      await context.close();
    }
  },
  passes: async () => {
    const { context, page, errors } = await openQa(LAPTOP, { passes: 'open' });
    await page.locator('[data-grades-tab="passes"]').click();
    await page.waitForSelector('[data-late-pass-window]', { timeout: 30000 });
    await wholePage(page, 'laptop, Late Passes');
    check(await page.locator('[data-late-pass-candidate] button').first().isDisabled(), 'passes: one is open, so no other can be used yet');
    await shot(page, 'laptop-late-passes-light');
    await context.close();
    const free = await openQa(LAPTOP, { passes: '1', colorScheme: 'dark' });
    await free.page.locator('[data-grades-tab="passes"]').click();
    await free.page.locator('[data-late-pass-candidate="closed"] button').focus();
    await free.page.keyboard.press('Enter');
    await free.page.waitForSelector('.rw-dialog');
    await free.page.getByRole('button', { name: 'Use my Late Pass' }).waitFor();
    check(await free.page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.rw-dialog h2')).marginBottom)) === 6, 'passes: the confirm step has its own styles, not this page\'s');
    check((await went(free.page)).length === 0, 'passes: the button asks, and spends nothing');
    await shot(free.page, 'laptop-late-pass-confirm-dark');
    await free.page.keyboard.press('Escape');
    await free.page.waitForSelector('.rw-dialog', { state: 'detached' });
    check(await free.page.evaluate(() => Boolean(document.activeElement?.closest('[data-late-pass-candidate="closed"]'))), 'passes: Escape leaves it unused and goes back to its button');
    await shot(free.page, 'laptop-late-passes-dark');
    await free.context.close();
    for (const [name, colorScheme] of [['light', 'light'], ['dark', 'dark']]) {
      const phone = await openQa(PHONE, { passes: 'open', colorScheme });
      await phone.page.locator('[data-grades-tab="raise"]').click();
      await phone.page.waitForSelector('[data-late-pass-window]');
      if (name === 'light') await wholePage(phone.page, 'phone, Late Passes');
      await phone.page.locator('[data-late-passes]').evaluate((node) => window.scrollTo(0, node.getBoundingClientRect().top + window.scrollY - 60));
      await shot(phone.page, `phone-late-passes-${name}`);
      await phone.context.close();
    }
    const large = await openQa(PHONE, { passes: 'open', support: true, scale: 2 });
    await large.page.locator('[data-grades-tab="raise"]').click();
    await large.page.waitForSelector('[data-late-pass-window]');
    await wholePage(large.page, 'phone at 200%, Late Passes');
    await large.context.close();
    check(errors.length === 0, 'passes: no page error', errors);
  },
  late: async () => {
    const WAITING = 'Waiting for your teacher';
    for (const [name, size, options] of [['laptop', LAPTOP], ['tablet', TABLET], ['phone', PHONE], ['phone dark', PHONE, { colorScheme: 'dark' }], ['phone at 200%', PHONE, { support: true, scale: 2 }]]) {
      const { context, page, errors } = await openQa(size, { late: true, ...options });
      const row = page.locator('[data-grade-status]', { has: page.locator('[data-open-grade="closed-too"]') });
      const chip = row.locator('.sv-g-chip').first();
      check((await chip.innerText()).includes(WAITING), `${name}: missed work with late answers says they wait`);
      check(await page.locator('.sv-g-chip', { hasText: WAITING }).count() === 1, `${name}: no other row says so`);
      await wholePage(page, `${name}, late answers wait`);
      await chip.scrollIntoViewIfNeeded();
      await shot(page, `late-${name.replaceAll(/[ %]+/g, '-')}`);
      await page.locator('[data-open-grade="closed-too"]').click();
      const said = page.locator('[data-late-answers]');
      check(await said.innerText() === '3 of your answers arrived after this assignment closed. Your teacher will decide if they count.', `${name}: opened, it says how many`);
      await wholePage(page, `${name}, that grade open`);
      await said.scrollIntoViewIfNeeded();
      await shot(page, `late-${name.replaceAll(/[ %]+/g, '-')}-open`);
      check(errors.length === 0, `${name}, late answers wait: no page error`, errors);
      await context.close();
    }
  },
  app: async () => {
    const { context, page, errors } = await openStudent({ studentId: '910002', params: { teamsGrades: '1' }, ...LAPTOP });
    await page.locator('[data-place="grades"]').click();
    await page.waitForSelector('[data-student-grades-next]', { timeout: 60000 });
    check(await page.evaluate(() => document.querySelectorAll('h1').length) === 1 && await page.locator('[data-student-grades-next]').count() === 1, 'app: one Grades on the page');
    await page.waitForSelector('[data-number="teams"]', { timeout: 30000 });
    check(await page.evaluate(() => !performance.getEntriesByType('resource').some((entry) => /StudentGradeCenter\.jsx/.test(entry.name))), 'app: today\'s Grades is not even fetched');
    await page.locator('[data-hide-grade]').click();
    await page.locator('[data-place="home"]').click();
    await page.waitForSelector('[data-student-grades-next]', { state: 'detached' });
    await page.locator('[data-place="grades"]').click();
    await page.waitForSelector('[data-hide-grade]');
    check(/Show grade/.test(await page.locator('[data-hide-grade]').innerText()) && !/\d%/.test(await page.locator('.sv-g-table').innerText()), 'app: hidden grades stay hidden after leaving Grades');
    await page.locator('[data-open-grade]').first().click();
    await page.locator('[data-grade-panel] .sv-g-button--main').first().click();
    await page.waitForSelector('.mathmaster-question-stage', { timeout: 60000 });
    check(await page.locator('.sv-rail').count() === 1 && errors.length === 0, 'app: Continue opens the question, with the frame and no page error', errors);
    await context.close();
  },
};

for (const [name, scene] of Object.entries(scenes)) {
  if (ONLY && !ONLY.includes(name)) continue;
  try { await scene(); } catch (error) { check(false, `${name}: the scene ran to its end`, String(error.message).split('\n').slice(0, 3)); }
}
await browser.close();
if (failures.length) { console.error(`\n${failures.length} of ${checks} failed.`); process.exit(1); }
console.log(`\n${checks} checks passed.`);
process.exit(0);
