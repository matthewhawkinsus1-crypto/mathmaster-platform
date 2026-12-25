// THE TEKS DASHBOARD WITH THE MATHMASTER RECORD (F4 of docs/plans/2026-12-11-my-path-journey.md), at laptop and
// phone width, with made-up students.
//
//   npx vite --host 127.0.0.1 --port 5197 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5197 node tests/browser/teksMathMasterRecord.mjs
//
// Checks: the note naming the record's sources is shown; a student with My Path practice and no assignment work reads
// "No assignment evidence · MathMaster record on 1 standard", not an empty row; each cell keeps the assignment number
// above and the record on its own line below; nothing scrolls the page sideways. Screenshots:
// tests/browser/artifacts/teksMathMasterRecord (ARTIFACTS_DIR to change), named by width.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5197';
const ARTIFACTS = process.env.ARTIFACTS_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/teksMathMasterRecord');
mkdirSync(ARTIFACTS, { recursive: true });
const { chromium } = process.env.PLAYWRIGHT_MODULE ? await import(process.env.PLAYWRIGHT_MODULE) : createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const PREFIX = process.env.SHOT_PREFIX || 'after';
try {
  for (const [label, viewport] of [['laptop', { width: 1366, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
    await page.goto(`${ORIGIN}/tests/browser/teksMathMasterRecord.html${process.env.QUERY || ''}`);
    await page.getByRole('region', { name: 'Student mastery matrix' }).waitFor();
    await page.waitForTimeout(400);
    if (PREFIX === 'after') {
      check(await page.locator('[data-mathmaster-record-note]').isVisible(), `${label}: the note`);
      check((await page.locator('[data-record-only]').allTextContents()).some((text) => /No assignment evidence · MathMaster record on 1 standard/.test(text)), `${label}: the record-only student`);
      check(await page.locator('[data-mathmaster-record]').count() >= 3, `${label}: record lines`);
      check((await page.locator('[data-mathmaster-record]').allTextContents()).every((text) => /^With My Path and tests: \d+% · \S/.test(text)), `${label}: each record line names its work`);
      const spill = await page.locator('[data-mathmaster-record]').evaluateAll((lines) => lines.filter((line) => line.scrollWidth > line.clientWidth + 1).length);
      check(spill === 0, `${label}: the words stay inside their box`);
    }
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    check(!sideways, `${label}: the page scrolls sideways`);
    await page.screenshot({ path: path.join(ARTIFACTS, `${PREFIX}-${label}.png`), fullPage: true });
    await page.close();
  }
} finally {
  await browser.close();
}
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`ok: ${PREFIX} screenshots in ${ARTIFACTS}`);
