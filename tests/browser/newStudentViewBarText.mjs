/*
 * THE NEW STUDENT VIEW'S PHONE BOTTOM BAR AT LARGE BROWSER TEXT (slice 1b; the
 * builder audit's C1, the integrator's ruling of 20 December).
 *
 * With the build switch on (the harness config below defines it; the app's own
 * switch stays false), a phone student on the new view, at the browser text
 * sizes 100, 125, 150 and 200 percent (Chromium's default font size, what the
 * text-size setting changes: Page.setFontSizes), on 360 and 430 wide phones:
 *   - every place is on the screen and inside the bar's box;
 *   - no label is cut (wider than its own box or its place) and no two labels
 *     overlap;
 *   - the page's bottom padding is at least the bar's real height, so nothing
 *     of the page is hidden behind the bar;
 *   - the page does not scroll sideways.
 * Also for a student with the large-text accommodation (the page's root at 120%:
 * largerText.js), at 150 and 200 percent. --shots=<dir> keeps a picture of each.
 *
 *   node tests/browser/newStudentViewBarText.mjs [--shots=<dir>]
 *
 * It starts its own harness (tests/browser/teacherWorkflow/newStudentView.vite.config.mjs, the switch forced on
 * for this test only) on port 5289 and stops it at the end, as secureResults.mjs does. With
 * NEW_STUDENT_VIEW_HARNESS_ORIGIN set, it uses that server instead. CI runs it in
 * student-runtime-browser-gates / pass3-student-screens-2.
 *
 * Fonts: CI draws system-ui in DejaVu Sans, wider than Inter. Where system-ui is Inter, run with
 * FONTCONFIG_FILE="$PWD/tests/browser/support/ciFonts.conf" (an absolute path) to measure what CI measures.
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5289;
const ORIGIN = process.env.NEW_STUDENT_VIEW_HARNESS_ORIGIN || `http://127.0.0.1:${PORT}`;
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const arg = (name) => process.argv.find((entry) => entry.startsWith(`--${name}=`))?.slice(name.length + 3) || null;
const SHOTS = arg('shots');
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

// The harness with the switch forced on, started here unless a server was named.
if (!process.env.NEW_STUDENT_VIEW_HARNESS_ORIGIN) {
  const server = spawn('npx', ['vite', '--config', 'tests/browser/teacherWorkflow/newStudentView.vite.config.mjs', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    cwd: repo, stdio: 'ignore', detached: true,
  });
  // Stopped at the end, on a failure and on a signal: the server is its own process group.
  process.on('exit', () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
  let up = false;
  for (let attempt = 0; attempt < 240 && !up; attempt += 1) {
    try { up = (await fetch(`${ORIGIN}/tests/browser/teacherWorkflow/index.html`)).ok; } catch { /* not up yet */ }
    if (!up) await wait(500);
  }
  if (!up) { console.error(`the harness did not start on ${ORIGIN}`); process.exit(1); }
}

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

// The harness's synthetic students: 910002 has no accommodation; 910005 has all six (large text among them).
const STUDENTS = [['default', '910002', [1, 1.25, 1.5, 2]], ['large-text', '910005', [1.5, 2]]];
const PHONES = [[360, 740], [430, 932]];
const failures = [];

const measure = () => {
  const bar = document.querySelector('[data-student-frame-places="bar"]');
  const shell = document.querySelector('[data-authenticated-student-shell]');
  if (!bar || !shell) return { missing: !bar ? 'the bottom bar' : "today's screen" };
  const b = bar.getBoundingClientRect();
  const inside = (r, o) => r.left >= o.left - 0.5 && r.right <= o.right + 0.5 && r.top >= o.top - 0.5 && r.bottom <= o.bottom + 0.5;
  const screen = { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
  const places = [...bar.querySelectorAll('.sv-place')].map((place) => {
    const r = place.getBoundingClientRect();
    const label = place.querySelector('.sv-place__label');
    const l = label.getBoundingClientRect();
    return {
      label: label.textContent,
      inBar: inside(r, b),
      onScreen: inside(r, screen),
      labelInPlace: inside(l, r),
      cut: label.scrollWidth > label.clientWidth + 0.5 || place.scrollWidth > place.clientWidth + 0.5,
      box: [l.left, l.right, l.top, l.bottom],
    };
  });
  const overlaps = [];
  places.forEach((one, i) => places.slice(i + 1).forEach((two) => {
    const [a, c] = [one.box, two.box];
    if (a[0] < c[1] - 0.5 && c[0] < a[1] - 0.5 && a[2] < c[3] - 0.5 && c[2] < a[3] - 0.5) overlaps.push(`${one.label} / ${two.label}`);
  }));
  return {
    root: getComputedStyle(document.documentElement).fontSize,
    barHeight: b.height,
    padding: parseFloat(getComputedStyle(shell).paddingBottom),
    places,
    overlaps,
    sideways: document.documentElement.scrollWidth > window.innerWidth,
  };
};

for (const [who, studentId, scales] of STUDENTS) for (const [width, height] of PHONES) for (const scale of scales) {
  const name = `${who} ${width}x${height} at ${scale * 100}%`;
  const context = await newSchoolContext(browser, { viewport: { width, height }, isMobile: true, hasTouch: true, colorScheme: 'light', reducedMotion: 'reduce', deviceScaleFactor: SHOTS ? 2 : 1 });
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (/^(https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]/.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    return route.abort();
  });
  const page = await context.newPage();
  if (scale !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Page.setFontSizes', { fontSizes: { standard: 16 * scale, fixed: Math.round(13 * scale) } });
  }
  // The first page waits for the harness to bundle the app.
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=${studentId}&studentView=new`, { waitUntil: 'load', timeout: 180000 });
  await page.waitForSelector('[data-student-frame-places="bar"] .sv-place', { timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  const m = await page.evaluate(measure);
  const problems = [];
  if (m.missing) problems.push(`no ${m.missing}`);
  else {
    // The large-text accommodation makes the page's root 20% larger, once (platform/layout/largerText.js).
    const root = `${Math.round(160 * scale * (who === 'large-text' ? 1.2 : 1)) / 10}px`;
    if (m.root !== root) problems.push(`the root font size is ${m.root}, not ${root}: the text size did not apply`);
    if (m.places.length !== 5) problems.push(`${m.places.length} places in the bar, not its four and More`);
    for (const p of m.places) {
      if (!p.onScreen) problems.push(`"${p.label}" is off the screen`);
      if (!p.inBar) problems.push(`"${p.label}" is outside the bar`);
      if (!p.labelInPlace) problems.push(`"${p.label}"'s label is outside its place`);
      if (p.cut) problems.push(`"${p.label}" is cut`);
    }
    if (m.overlaps.length) problems.push(`labels overlap: ${m.overlaps.join(', ')}`);
    if (m.padding < m.barHeight - 0.5) problems.push(`the page's bottom padding ${m.padding}px is less than the bar's ${m.barHeight}px`);
    if (m.sideways) problems.push('the page scrolls sideways');
  }
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `bar-${who}-phone${width}-${scale * 100}.png`) });
  console.log(`${problems.length ? '✗' : '✓'} ${name}: bar ${m.barHeight?.toFixed(1)}px, bottom padding ${m.padding?.toFixed(1)}px${problems.length ? ` — ${problems.join('; ')}` : ''}`);
  if (problems.length) failures.push(`${name}: ${problems.join('; ')}`);
  await context.close();
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n${failures.map((f) => `  ${f}`).join('\n')}`);
  process.exit(1);
}
console.log('\nThe bottom bar holds at every text size measured.');
process.exit(0);
