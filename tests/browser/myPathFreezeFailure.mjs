// My Math Path when the week cannot be frozen: resolveWeeklyPathGoalSnapshot rejects, in a real browser
// (tests/browser/myPathFreezeFailure.html, the REAL MyMathPathExperience on the REAL page-wide week object).
//
// HOW TO RUN:
//
//   npx vite --port 5231 --strictPort --host 127.0.0.1 &
//   AUDIT_ORIGIN=http://127.0.0.1:5231 node tests/browser/myPathFreezeFailure.mjs
//
// WHAT IT CHECKS, for a freeze that answers and one that fails, with the parent still and with it rendering
// again every 300ms with new prop objects (as App does when a subscription answers):
//
//   1. The freeze is asked for ONCE in the 6 seconds watched. Before weeklyFreezeAttempts.js a failing freeze
//      was asked for again on every render that rebuilt the proposal (22 times in 6 seconds), and failed again.
//   2. The failure is reported once, and nothing else is: no "Maximum update depth exceeded", no page error.
//   3. The page shows its normal week: "Your Weekly Math Path", unfrozen when the freeze failed.
//   4. A failing freeze makes the page render no more often than an answering one. With the parent rendering
//      again, the two pages are compared at the same tick of the parent (the page records its commits when tick
//      15 begins), not after the same wall-clock wait: a slow machine fits a different number of 300ms ticks
//      into 6 seconds on each page, and each tick is two commits.
//
// NO PRODUCTION CONTACT: every request off this origin is aborted.
import { createRequire } from 'node:module';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5231';
const WATCH_MS = 6000;
const { chromium } = process.env.PLAYWRIGHT_MODULE ? await import(process.env.PLAYWRIGHT_MODULE) : createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const commitsByScene = {};
try {
  for (const churn of [false, true]) {
    for (const mode of ['ok', 'fails']) {
      const scene = `${mode}${churn ? ', parent rendering again' : ''}`;
      const page = await browser.newPage();
      const errors = [];
      page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
      page.on('pageerror', (error) => errors.push(`page error: ${error}`));
      await page.route((url) => !url.href.startsWith(ORIGIN), (route) => route.abort());
      await page.goto(`${ORIGIN}/tests/browser/myPathFreezeFailure.html?resolve=${mode}${churn ? '&churn=1' : ''}`);
      await page.getByText('Your Weekly Math Path').waitFor({ timeout: 60000 });
      await page.waitForTimeout(WATCH_MS);
      // A machine too slow to reach the snapshot tick inside the watch is waited for, not failed: the comparison
      // is by tick. One that never reaches it fails below.
      if (churn) await page.waitForFunction(() => window.__mmFreeze.commitsAtTick !== null, null, { timeout: 30000 }).catch(() => {});
      const counts = await page.evaluate(() => ({ ...window.__mmFreeze }));
      if (churn) check(Number.isInteger(counts.commitsAtTick), `${scene}: the parent did not reach tick ${counts.snapshotTick} (${counts.ticks} ticks)`);
      commitsByScene[scene] = churn ? counts.commitsAtTick : counts.commits;
      check(counts.resolve === 1, `${scene}: the freeze was asked for ${counts.resolve} times in ${WATCH_MS}ms, not once`);
      check(!errors.some((text) => /Maximum update depth/.test(text)), `${scene}: React reported "Maximum update depth exceeded"`);
      const expected = mode === 'fails' ? ['Could not freeze Weekly Path goal'] : [];
      const unexpected = errors.filter((text) => !expected.some((start) => text.startsWith(start)));
      check(unexpected.length === 0, `${scene}: unexpected errors: ${unexpected.map((text) => text.slice(0, 120)).join(' | ')}`);
      const reported = errors.length - unexpected.length;
      check(reported === expected.length, `${scene}: the failure was reported ${reported} times, not ${expected.length}`);
      check(await page.getByText('Your Weekly Math Path').isVisible(), `${scene}: the week is not shown`);
      console.log(`${scene}: ${JSON.stringify(counts)}`);
      await page.close();
    }
  }
  // An answering page and a failing one render alike: at rest over the whole watch, and at the same tick when the parent churns.
  for (const churn of ['', ', parent rendering again']) {
    const ok = commitsByScene[`ok${churn}`];
    const fails = commitsByScene[`fails${churn}`];
    check(fails <= ok + 3, `fails${churn}: ${fails} renders against ${ok} when the freeze answers`);
  }
} finally {
  await browser.close();
}
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log('ok: a failing freeze is asked for once, and the page renders as when it answers');
