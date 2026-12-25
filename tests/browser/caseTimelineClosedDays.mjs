// A CLOSED DAY ON THE CASE REVIEW TIMELINE SAYS WHAT HAPPENED ON IT (polish row 659), with a made-up marking period.
//
//   npx vite --host 127.0.0.1 --port 5198 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5198 node tests/browser/caseTimelineClosedDays.mjs
//
// Over twenty days the Timeline shows every day closed, and each bar said only the date and "1 event": a whole
// marking period read as a column of dates. Checks, at 1366 by 768 and 390 by 844:
// - with twenty-five days every day is closed, and each bar shows what happened: the one event in its own words,
//   or the first and "and 2 more";
// - opened, a day does not say it twice: the words on the bar go and the day's list shows;
// - with five days every day is open, as before, and no bar repeats its list;
// - a filter still narrows the days, and the bars say the filtered events;
// - nothing scrolls the page sideways.
// Screenshots: tests/browser/artifacts/caseTimelineClosedDays (ARTIFACTS_DIR to change).
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5198';
const ARTIFACTS = process.env.ARTIFACTS_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/caseTimelineClosedDays');
mkdirSync(ARTIFACTS, { recursive: true });
const { chromium } = process.env.PLAYWRIGHT_MODULE ? await import(process.env.PLAYWRIGHT_MODULE) : createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const failures = [];
let passed = 0;
const check = (ok, message) => { if (ok) passed += 1; else failures.push(message); };

// What a person sees on each day's bar: the text of its visible parts only.
const bars = (page) => page.evaluate(() => [...document.querySelectorAll('details.tw-disclosure')].map((day) => ({
  open: day.open,
  bar: [...day.querySelector('summary').childNodes].filter((node) => node.nodeType === 3 || getComputedStyle(node).display !== 'none').map((node) => node.textContent).join(''),
})));

try {
  for (const [label, viewport] of [['laptop', { width: 1366, height: 768 }], ['phone', { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport });
    await page.goto(`${ORIGIN}/tests/browser/caseTimelineClosedDays.html`);
    await page.getByRole('heading', { name: /Timeline \(\d+ events on 25 days\)/ }).waitFor();
    let days = await bars(page);
    check(days.length === 25 && days.every((day) => !day.open), `${label}: twenty-five days, all closed (${days.length}, ${days.filter((day) => day.open).length} open)`);
    check(days.every((day) => /event(s)?: \S/.test(day.bar)), `${label}: a closed bar says only a date and a count: "${days.find((day) => !/event(s)?: \S/.test(day.bar))?.bar}"`);
    check(/· 1 event: Lesson 4\.2 Practice: 8 of 10$/.test(days[0].bar), `${label}: a day with one event says it ("${days[0].bar}")`);
    check(/· 3 events: Lesson 4\.2 Practice: 8 of 10, and 2 more$/.test(days[2].bar), `${label}: a day with three says the first and how many more ("${days[2].bar}")`);
    await page.screenshot({ path: path.join(ARTIFACTS, `${label}-closed.png`) });

    await page.locator('details.tw-disclosure > summary').nth(2).click();
    days = await bars(page);
    check(days[2].open && /· 3 events$/.test(days[2].bar), `${label}: opened, the bar does not repeat the list ("${days[2].bar}")`);
    check(await page.locator('details.tw-disclosure').nth(2).getByText('Family contacted by phone').isVisible(), `${label}: opened, the day's list shows`);

    await page.getByRole('button', { name: 'Conduct & family contact' }).click();
    days = await bars(page);
    check(days.length > 0 && days.length < 25 && days.every((day) => /Family contacted by phone/.test(day.bar) || day.open), `${label}: filtered, the bars say the filtered events (${days.length} days, "${days[0]?.bar}")`);
    check(!(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)), `${label}: the page scrolls sideways`);

    await page.goto(`${ORIGIN}/tests/browser/caseTimelineClosedDays.html?days=5`);
    await page.getByRole('heading', { name: /on 5 days\)/ }).waitFor();
    days = await bars(page);
    check(days.length === 5 && days.every((day) => day.open && /events?$/.test(day.bar)), `${label}: five days are all open and say nothing twice ("${days[0]?.bar}")`);
    await page.close();
  }
} finally {
  await browser.close();
}
if (failures.length) { console.error(`${passed} passed, ${failures.length} FAILED\n${failures.join('\n')}`); process.exit(1); }
console.log(`ok: ${passed} checks passed; screenshots in ${ARTIFACTS}`);
