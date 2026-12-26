// THE MORNING AFTER A LESSON (polish walk row 459).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/morningAfterJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Every lesson is closed and four laptops were shut on yesterday's, which leaves
// their live records behind. Home drew yesterday's lesson on those tiles and said
// "8 need a look" under "No active assignments". Then a lesson opens, and a
// student who has not started is somebody to see again.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html`;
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
const flat = (text) => text.replace(/\s+/g, ' ');
const { buildMergedSessionSummary } = createRequire(import.meta.url)('../../../functions/lib/studentSessionSummary.js');

// Every lesson closed yesterday; every live record last heard from yesterday.
const yesterday = () => {
  const store = window.__mmHarnessStore;
  const DAY = 86_400_000;
  const now = Date.now();
  const iso = (ms) => new Date(ms).toISOString();
  ['a-today', 'a-yesterday'].forEach((id) => store.set(`assignments/${id}`, {
    ...store.get(`assignments/${id}`), releaseAt: iso(now - 3 * DAY), dueAt: iso(now - DAY), lateDueAt: iso(now - DAY),
  }));
  JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1')).filter(([key]) => key.startsWith('presence/')).forEach(([key]) => store.set(key, {
    ...store.get(key), startedAt: now - DAY - 600_000, lastInteractionAt: now - DAY, updatedAt: now - DAY,
  }));
};
const openALesson = () => {
  const store = window.__mmHarnessStore;
  const iso = (ms) => new Date(ms).toISOString();
  store.set('assignments/a-today', { ...store.get('assignments/a-today'), releaseAt: iso(Date.now() - 3_600_000), dueAt: iso(Date.now() + 86_400_000), lateDueAt: iso(Date.now() + 2 * 86_400_000) });
};

for (const [width, height] of [[1366, 768], [390, 844]]) {
  for (const [view, began] of [['usual', 20], ['usual', 0], ['new', 20]]) {
    // Twenty minutes in, and as class begins, when "Not started" is no alarm yet.
    const label = `${width > 640 ? 'laptop' : 'phone'}, ${view} view${began ? '' : ', as class begins'}`;
    const context = await newSchoolContext(browser, { viewport: { width, height }, deviceScaleFactor: SHOTS ? 2 : 1 });
    if (view === 'new') await context.addInitScript(() => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'));
    const page = await context.newPage();
    page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
    await page.goto(`${PAGE}?reset=1&presenceBeat=manual&p3StartMin=${began}`, { waitUntil: 'domcontentloaded', timeout: 180_000 });
    const room = page.locator(view === 'new' ? '.tn-now__room' : '#home-live-class');
    await room.waitFor({ timeout: 60_000 });
    await page.waitForFunction(() => Boolean(window.__mmHarnessStore?.get?.('assignments/a-today')));
    await page.waitForTimeout(1500);
    // One who will also have worked today and left: their visit, as the server keeps it (used at the end).
    const db = await page.evaluate(() => Object.fromEntries(JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1'))));
    const [where, live] = Object.entries(db).find(([key, data]) => key.startsWith('presence/') && data.answeredCount === 2 && !data.currentAttempts && db[`grades/${key.split('/')[1]}`]?.classId === 'c-alg2-p3');
    const id = where.split('/')[1];
    const visit = { ...buildMergedSessionSummary({ live, gradeData: db[`grades/${id}`], studentId: id, observedAt: live.updatedAt }), authorizedTeacherEmails: Object.values(db).map((data) => data?.teacherOfRecord).filter(Boolean).slice(0, 1) };
    await page.evaluate(yesterday);
    await page.waitForTimeout(1500);
    const count = async (name) => Number(await room.locator('.tn-count').filter({ hasText: name }).locator('.tn-count__value').innerText());

    if (view === 'usual') {
      const said = flat(await room.innerText());
      check(/No active assignments for/.test(said), `${label}: the class has no lesson open`, said.slice(0, 200));
      check(!/need a look/.test(said), `${label}: nobody "needs a look"`, said.slice(0, 200));
      check(/\b0 of 8 present students working/.test(said), `${label}: and nobody is working`, said.slice(0, 200));
      check(!/Lesson [23]|Disconnected|Ask to Present/.test(said), `${label}: no tile shows yesterday's lesson`, said.slice(0, 600));
      check(!/Not started|Check the device/.test(said), `${label}: nobody is late for a lesson that is not there`, said.slice(0, 600));
      const tiles = await room.locator('[data-live-tile]').count();
      check(tiles === 8 && (said.match(/No assignment open/g) || []).length === 8, `${label}: all eight are there, and say it once each`, `${tiles} tiles`);
      const cut = await room.locator('[data-live-tile] button span').evaluateAll((spans) => spans.filter((span) => span.scrollWidth > span.clientWidth + 1 && getComputedStyle(span).textOverflow === 'ellipsis').map((span) => span.textContent));
      check(cut.length === 0, `${label}: every name is whole`, cut.join(', '));
      const low = await room.locator('[data-live-tile] > button').evaluateAll((names) => names.map((name) => name.getBoundingClientRect().height).filter((height) => height < 24));
      check(low.length === 0, `${label}: every student's name is at least 24 pixels tall to press`, low.join(', '));
      check(/Walkthrough Attention/.test(said), `${label}: no number on Walkthrough or Attention`, said.slice(0, 200));
    } else {
      check(await count('need you') === 0 && await count('not started') === 0 && await count('working') === 0, `${label}: 0 need you, 0 working, 0 not started`, flat(await room.innerText()).slice(0, 300));
      check(/Nobody needs you right now/.test(await room.innerText()), `${label}: and it says so`);
    }
    if (SHOTS) {
      await room.scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(SHOTS, `morning-${view}${began ? '' : '-class-begins'}-${width}.png`) });
    }
    if (view === 'new') {
      await room.locator('.tn-count').filter({ hasText: 'all here' }).click();
      const all = flat(await room.innerText());
      check((all.match(/No assignment open/g) || []).length === 8 && !/Disconnected|Not started/.test(all), `${label}: "all here" lists the eight`, all.slice(0, 300));
    }

    if (!began) { await context.close(); continue; }
    await page.evaluate(openALesson);
    await page.waitForTimeout(1500);
    if (view === 'usual') {
      // On a phone each of them is one line; a press opens the card.
      const lines = room.locator('[data-not-started-line] > summary');
      check(await lines.count() === (label.startsWith('phone') ? 8 : 0), `${label}: one line each on a phone, the whole card on a laptop`, String(await lines.count()));
      for (const line of await lines.all()) await line.click();
      const said = flat(await room.innerText());
      check(/8 need a look/.test(said) && (said.match(/Has not started/g) || []).length === 8, `${label}: a lesson opens, and a student who has not started is somebody to see`, said.slice(0, 300));
      check(!/Disconnected/.test(said), `${label}: yesterday's record is still not today's`, said.slice(0, 300));
    } else {
      // Home counts a student who has not started in both boxes, once the first minutes are over.
      check(await count('need you') === 8 && await count('not started') === 8, `${label}: a lesson opens, and the eight have not started`, flat(await room.innerText()).slice(0, 300));
    }
    // Yesterday's record is still on file, and the student has worked today and left.
    await page.evaluate((summary) => window.__mmHarnessStore.set('studentSessionSummaries/today', summary), visit);
    await page.waitForTimeout(1500);
    if (view === 'usual') {
      const tile = flat(await room.locator(`[data-live-tile="${id}"]`).innerText());
      check(/No assignment open/.test(tile) && /2 answered/.test(tile) && !/Not started/.test(tile), `${label}: one who worked today and left says so, with yesterday's record still on file`, tile);
      check(/7 need a look/.test(flat(await room.innerText())), `${label}: and is not somebody to see`);
    } else {
      check(await count('need you') === 7 && await count('working') === 0, `${label}: one who worked today and left does not need you, with yesterday's record still on file`, flat(await room.innerText()).slice(0, 300));
      await room.locator('.tn-count').filter({ hasText: 'all here' }).click();
      const all = flat(await room.innerText());
      check((all.match(/No assignment open · 2 answered/g) || []).length === 1, `${label}: and "all here" says what they did`, all.slice(0, 300));
    }
    await context.close();
  }
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe morning after a lesson, Home is calm until there is a lesson to open.');
