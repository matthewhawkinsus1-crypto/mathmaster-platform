// IN THE NEW TEACHER VIEW, A BUTTON KEEPS THE LOOK THAT TELLS IT APART.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/teacherNextButtonsJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH and VIEWPORTS as
//    in proctorSubmitJourneys.mjs beside this file.)
//
// teacherNext.css dresses the bare controls of TEKS & Mastery and Tests
// ([data-screen]). A control that wears the product's own classes (tw-...) is
// not bare, and keeps them. In both teacher views:
//
//   B1  TEKS & Mastery: the chosen tab is drawn differently from the others,
//       and the difference moves with the choice.
//   B2  Tests: "Submit" on the proctor monitor has the product's danger colour
//       in its words and its border, and "+5 min" beside it does not.
//
// Exit code 1 on any finding. Screenshots in
// tests/browser/artifacts/teacherNextButtons/ (git-ignored).

import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const ARTIFACTS = path.resolve(here, '../artifacts/teacherNextButtons');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`;
const VIEWPORTS = (process.env.VIEWPORTS || '1366x768,390x844')
  .split(',').map((entry) => entry.split('x').map(Number)).map(([width, height]) => ({ width, height }));

rmSync(ARTIFACTS, { recursive: true, force: true });
mkdirSync(ARTIFACTS, { recursive: true });

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const findings = [];
const passed = [];
// Pressed by the element, not the pointer: at phone width the classic view's menu is folded away.
const press = (locator) => locator.first().evaluate((button) => button.click());
const inPlace = (name) => async (page) => {
  const place = page.locator('nav[aria-label="Teacher places"] [data-place="grading"]');
  await place.first().waitFor({ state: 'attached', timeout: 60000 });
  await press(place);
  const tab = page.locator('nav[aria-label="Grading screens"] button').filter({ hasText: new RegExp(`^${name}$`) });
  await tab.first().waitFor({ timeout: 30000 });
  await press(tab);
};
const inMenu = (name) => async (page) => {
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await press(page.locator('nav, aside').getByRole('button', { name, includeHidden: true }));
};
const VIEWS = {
  classic: { mastery: inMenu(/TEKS & Mastery/), tests: inMenu(/Secure Exams/) },
  new: {
    before: () => window.localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'),
    mastery: inPlace('Mastery'),
    tests: inPlace('Tests'),
  },
};

const look = (locator) => locator.evaluate((node) => {
  const { color, backgroundColor, borderTopColor } = getComputedStyle(node);
  return { color, backgroundColor, borderTopColor };
});
// A token's colour as the browser draws it on this page.
const token = (page, name) => page.evaluate((variable) => {
  const probe = document.body.appendChild(document.createElement('i'));
  probe.style.color = `var(${variable})`;
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
}, name);

const STEPS = {
  mastery: async (page, expect, shot) => {
    const tab = (name) => page.locator('[data-screen="mastery"]').getByRole('button', { name, exact: true });
    await tab('Student Matrix').waitFor({ timeout: 60000 });
    const both = async () => [await look(tab('Student Matrix')), await look(tab('Item Analysis'))];
    const [chosen, other] = await both();
    expect('B1', chosen.backgroundColor !== other.backgroundColor && chosen.color !== other.color, `the chosen tab stands out (${JSON.stringify({ chosen, other })})`);
    await shot('mastery');
    await tab('Item Analysis').click();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(300);
    const [left, now] = await both();
    expect('B1', JSON.stringify([now, left]) === JSON.stringify([chosen, other]), `the look moves with the choice (${JSON.stringify({ now, left })})`);
  },
  tests: async (page, expect, shot) => {
    const create = page.getByRole('button', { name: 'Create session' });
    await create.waitFor({ timeout: 60000 });
    await page.locator('label').filter({ hasText: /^Student/ }).locator('select').first().selectOption({ index: 1 });
    await create.click();
    const row = page.locator('[aria-label="Live proctor monitor sessions"] tbody tr').first();
    await row.waitFor({ timeout: 30000 });
    const submit = await look(row.getByRole('button', { name: 'Submit', exact: true }));
    const more = await look(row.getByRole('button', { name: '+5 min', exact: true }));
    const [words, border] = [await token(page, '--mm-error-text'), await token(page, '--mm-error-border')];
    expect('B2', submit.color === words && submit.borderTopColor === border, `Submit has the danger colour (${JSON.stringify({ submit, words, border })})`);
    expect('B2', more.color !== words && more.borderTopColor !== border, `"+5 min" does not (${JSON.stringify(more)})`);
    await shot('tests');
  },
};

for (const viewport of VIEWPORTS) {
  for (const [view, { before, ...open }] of Object.entries(VIEWS)) {
    for (const [screen, step] of Object.entries(STEPS)) {
      const label = `${view} view, ${screen} @ ${viewport.width}x${viewport.height}`;
      const context = await newSchoolContext(browser, { viewport });
      if (before) await context.addInitScript(before);
      const page = await context.newPage();
      const start = findings.length;
      const expect = (journey, condition, detail) => {
        if (!condition) findings.push(`[${journey}, ${label}] ${detail}`);
        return Boolean(condition);
      };
      const shot = (name) => page.screenshot({ path: path.join(ARTIFACTS, `${name}-${view}-${viewport.width}.png`) }).catch(() => {});
      page.on('pageerror', (error) => findings.push(`[${label}] page error: ${error.message}`));
      try {
        await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 120000 });
        await open[screen](page);
        await step(page, expect, shot);
      } catch (error) {
        findings.push(`[${label}] stopped: ${error.message.split('\n')[0]}`);
        await shot('stopped');
      }
      if (findings.length === start) passed.push(label);
      await context.close();
    }
  }
}
await browser.close();

for (const label of passed) console.log(`PASS ${label}`);
for (const finding of findings) console.log(`FAIL ${finding}`);
console.log(`\n${passed.length} passed, ${findings.length} finding(s).`);
process.exit(findings.length ? 1 : 0);
