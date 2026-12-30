// The student's "My goal" panel in a real browser: phone (375), desk, light and dark, the keyboard, and who sees it.
//
// HOW TO RUN:
//
//   npx vite --config tests/browser/studentGoalPanel.vite.config.mjs --host 127.0.0.1 --port 5231 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5231 node tests/browser/studentGoalPanel.mjs [folder for pictures]
//
// WHAT IT CHECKS:
//   1. A teacher's read-only view and the Path Simulator draw no panel and make no goal call.
//   2. A goal is set with the keyboard alone, focus going to each step's heading; Set pressed twice sets one.
//   3. "Not now" for one student does not put the panel away for the next on the same device, and lasts a reload.
//   4. A dropped connection shows one message, and nothing is asked for again until Try again.
//   5. No sideways scroll and no control under 44 px, at each size and theme; text on every surface at 4.5 to 1.
//   6. Where the district turned typed words on: the box has the owner's sentence beside it, read with it by a screen reader.
//   7. No page error, and no error or warning in the console.
// NO PRODUCTION CONTACT: the service is a stand-in and every request that is not local is aborted.
import path from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5231';
const pictures = process.argv[2] || null;
// Word for word the owner's (Q232), typed here so a change to the screen's copy is caught.
const OWN_WORDS_ARE_READ = 'Your teacher can read this. Your parent or your school can ask to see it too. If something is worrying you, talk to your teacher or school counselor; this box is not watched all the time.';
const problems = [];
// Said on purpose: the network is shut (so Firestore and the other cards cannot load), and one scene makes the goal fail to load.
const EXPECTED = /^Failed to load resource|@firebase\/firestore|^My (?:goal|Progress) could not load:/;
const check = (ok, words) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${words}`); if (!ok) problems.push(words); };

const measure = (page) => page.evaluate(() => {
  const panel = document.querySelector('[data-goal-panel]');
  const rgb = (value) => (value.match(/[\d.]+/g) || []).map(Number);
  const light = ([r, g, b]) => [r, g, b].map((part) => part / 255).map((part) => (part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4)).reduce((sum, part, index) => sum + part * [0.2126, 0.7152, 0.0722][index], 0);
  const behind = (node) => { for (let at = node; at; at = at.parentElement) { const color = rgb(getComputedStyle(at).backgroundColor); if (color.length === 3 || color[3] === 1) return color; } return [255, 255, 255]; };
  const dim = [];
  for (const node of panel.querySelectorAll('*')) {
    if (![...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim())) continue;
    const [a, b] = [light(rgb(getComputedStyle(node).color)), light(behind(node))].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    if (ratio < 4.5) dim.push(`${ratio.toFixed(2)} ${node.textContent.trim().slice(0, 40)}`);
  }
  const small = [...panel.querySelectorAll('button, input, textarea')].map((node) => (node.type === 'radio' ? node.closest('label') : node))
    .map((node) => [node.getBoundingClientRect(), node.textContent.slice(0, 30)]).filter(([box]) => box.height < 43.5 || box.width < 43.5).map(([, words]) => words);
  return { sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, small, dim };
});

const browser = await chromium.launch({ args: ['--no-sandbox'] });
try {
  for (const [name, viewport, colorScheme] of [['phone light', { width: 375, height: 812 }, 'light'], ['phone dark', { width: 375, height: 812 }, 'dark'], ['desk light', { width: 1366, height: 768 }, 'light'], ['desk dark', { width: 1366, height: 768 }, 'dark']]) {
    const context = await browser.newContext({ viewport, colorScheme, deviceScaleFactor: 2 });
    await context.route('**/*', (route) => (route.request().url().startsWith(ORIGIN) || route.request().url().startsWith('data:') ? route.continue() : route.abort()));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    // The network is shut (above): Firestore's own lines about it are expected.
    page.on('console', (message) => { if (['error', 'warning'].includes(message.type()) && !EXPECTED.test(message.text())) errors.push(message.text().slice(0, 200)); });
    const load = async () => { await page.goto(`${ORIGIN}/tests/browser/studentGoalPanel.html`); await page.waitForFunction(() => window.__mmGoalReady && true); await page.evaluate((theme) => { document.documentElement.dataset.theme = theme; }, colorScheme); };
    const view = (who, student) => page.evaluate(([w, s]) => window.__mmGoalView(w, s), [who, student]);
    const calls = () => page.evaluate(() => window.__mmGoals?.calls || []);
    const panel = page.locator('[data-goal-panel]');
    const looks = async (state) => {
      const seen = await measure(page);
      check(seen.sideways <= 0 && !seen.small.length && !seen.dim.length, `${name}, ${state}: fits, 44 px, readable ${JSON.stringify(seen)}`);
      if (pictures) await panel.screenshot({ path: path.join(pictures, `${name} ${state}.png`.replace(/ /g, '-')) });
    };
    await load();

    for (const teacher of ['readOnly', 'simulator']) {
      await view(teacher);
      await page.getByRole('heading', { name: 'This week vs 4 weeks ago' }).waitFor();
      await page.waitForTimeout(400);
      check(await panel.count() === 0 && (await calls()).length === 0, `${name}: ${teacher} draws no goal panel and makes no goal call`);
    }

    await view('student', 's1');
    await page.getByRole('button', { name: 'Set a goal' }).waitFor();
    await looks('before a goal');
    // By keyboard alone.
    await page.getByRole('button', { name: 'Set a goal' }).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('heading', { name: 'Step 1 of 3' }).waitFor();
    const focused = () => page.evaluate(() => document.activeElement.textContent);
    check(/Step 1 of 3/.test(await focused()), `${name}: focus is on step 1's heading`);
    await looks('step 1');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    check(/Step 2 of 3/.test(await focused()), `${name}: focus is on step 2's heading`);
    await looks('step 2');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    check(/Step 3 of 3/.test(await focused()), `${name}: focus is on step 3's heading`);
    for (let list = 0; list < 2; list += 1) { await page.keyboard.press('Tab'); await page.keyboard.press('Space'); }
    await looks('step 3');
    await page.evaluate(() => { const button = [...document.querySelectorAll('button')].find((node) => node.textContent === 'Set my goal'); button.click(); button.click(); });
    await page.locator('[data-goal-running]').waitFor();
    check((await calls()).filter((call) => call === 'setMyGoal').length === 1, `${name}: Set pressed twice sets one goal`);
    check(await focused() === 'My goal', `${name}: focus is on the panel's heading once the goal is set`);
    await page.evaluate(() => { window.__mmGoals.runGoal(); window.__mmGoals.pastGoals(); });
    await view('student', 's1');
    await page.locator('[data-goal-past]').waitFor();
    await looks('running and past goals');

    // Not now: this student, this week, across a reload; the next student is asked.
    await view('student', 's2');
    await page.getByRole('button', { name: 'Not now' }).click();
    check(await page.locator('[data-goal-offer]').count() === 0, `${name}: Not now puts the offer away`);
    await view('student', 's3');
    await page.locator('[data-goal-offer]').waitFor();
    check(true, `${name}: the next student on the device is still asked`);
    await load();
    await view('student', 's2');
    await page.getByRole('button', { name: 'Set a goal' }).waitFor();
    check(await page.locator('[data-goal-offer]').count() === 0, `${name}: Not now lasts a reload`);

    await page.evaluate(() => { window.__mmGoals.ownWordsAllowed = true; });
    await view('student', 's5');
    await page.getByRole('button', { name: 'Set a goal' }).click();
    for (const step of [2, 3]) {
      await panel.locator('input[type=radio]').first().check();
      await panel.getByRole('button', { name: 'Next' }).click();
      await page.getByRole('heading', { name: `Step ${step} of 3` }).waitFor();
    }
    check(await panel.getByRole('textbox', { name: 'Why this matters to me (you can leave this empty)', description: OWN_WORDS_ARE_READ }).count() === 1
      && await panel.getByText(OWN_WORDS_ARE_READ).isVisible(), `${name}: the box for typed words has the owner's sentence, on the screen and for a screen reader`);
    await looks('step 3 with typed words');
    await page.evaluate(() => { window.__mmGoals.ownWordsAllowed = false; });

    await page.evaluate(() => { window.__mmGoals.calls.length = 0; window.__mmGoals.failNext = { code: 'internal', message: 'internal' }; });
    await view('student', 's4');
    await panel.getByRole('alert').waitFor();
    await page.waitForTimeout(1500);
    check((await calls()).length === 1, `${name}: a dropped connection is not tried again by itself`);
    await looks('could not load');
    await panel.getByRole('button', { name: 'Try again' }).click();
    await page.locator('[data-goal-offer]').waitFor();
    check(errors.length === 0, `${name}: no page error ${errors.join(' | ')}`);
    await context.close();
  }
} finally {
  await browser.close();
}
console.log(problems.length ? `\n${problems.length} problem(s)` : '\nAll checks passed.');
process.exit(problems.length ? 1 : 0);
