// Decision 65's two sentences, rendered (the owner asked to see the final student-facing text): the student's
// history row for the week they joined their class in, and the teacher's weekly table row for a student who
// joined this week, from tests/browser/weeklyJoinedThisWeek.html with made-up students. Needs the Vite dev server
// (AUDIT_ORIGIN, default http://127.0.0.1:5197). Checks each sentence exactly, that nothing scrolls the page
// sideways, and that the teacher's note does not widen the table. Screenshots:
// tests/browser/artifacts/weeklyJoinedThisWeek (ARTIFACTS_DIR to change), named by width.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5197';
const ARTIFACTS = process.env.ARTIFACTS_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/weeklyJoinedThisWeek');
mkdirSync(ARTIFACTS, { recursive: true });
const { chromium } = process.env.PLAYWRIGHT_MODULE ? await import(process.env.PLAYWRIGHT_MODULE) : createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const PREFIX = process.env.SHOT_PREFIX || 'after';
try {
  for (const [label, viewport] of [['laptop', { width: 1366, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
    await page.goto(`${ORIGIN}/tests/browser/weeklyJoinedThisWeek.html${process.env.QUERY || ''}`);
    await page.getByText('You joined this class during this week, so this week is not graded.').waitFor();
    await page.waitForTimeout(400);
    const student = await page.locator('[data-student-view]').innerText();
    check(student.includes('You joined this class during this week, so this week is not graded.'), `${label}: the student's sentence`);
    const teacher = await page.locator('[data-joined-this-week]').allTextContents();
    check(teacher.length === 1 && teacher[0] === 'Joined this class this week: not graded until next week.', `${label}: the teacher's sentence (${JSON.stringify(teacher)})`);
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    check(!sideways, `${label}: the page scrolls sideways`);
    await page.screenshot({ path: path.join(ARTIFACTS, `${PREFIX}-${label}.png`), fullPage: true });
    // The teacher's note never widens the table: it is exactly as wide with the joined row's note as without it
    // (main's rows). At phone width the note wraps inside the Student cell, so that column does not widen either (the
    // lead, 2026-12-13: at 390px the note's own minimum width pushed Complete out of view). At laptop width there is
    // room, so the column may take the note on one line.
    const table = () => page.evaluate(() => {
      const region = document.querySelector('[role=region][aria-label="Weekly path goals by student"]');
      const t = region.querySelector('table');
      return { width: t.scrollWidth, student: Math.round(t.querySelector('th').getBoundingClientRect().width) };
    });
    const withNote = await table();
    await page.evaluate(() => document.querySelectorAll('[data-joined-this-week]').forEach((note) => note.remove()));
    await page.waitForTimeout(100);
    const withoutNote = await table();
    check(withNote.width === withoutNote.width, `${label}: the note widens the table (${withNote.width}px with it, ${withoutNote.width}px without)`);
    if (label === 'phone') check(withNote.student === withoutNote.student, `${label}: the note widens the Student column (${withNote.student}px with it, ${withoutNote.student}px without)`);
    await page.close();
  }
} finally {
  await browser.close();
}
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`ok: ${PREFIX} screenshots in ${ARTIFACTS}`);
