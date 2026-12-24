// Scratch. A made-up teacher tries answers in View as Student and in the review's preview, classic view then new.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './schoolClock.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const ART = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../artifacts/bothViews'); mkdirSync(ART, { recursive: true });
const URL_ = 'http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html?reset=1&questions=real';
const KEY = 'mathmaster:newTeacherView:harness-teacher-uid';
const TITLE = 'Systems of Equations — Lesson 3: Elimination';
const TYPED = ['(0,4)', '2x<10', '7x+5y=2,768'];
const out = {}; let bad = 0;
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const read = (scope) => scope.evaluate((root) => {
  const notes = [...root.querySelectorAll('p[role="status"]')].filter((p) => p.innerText.trim()).map((p) => { const c = getComputedStyle(p); const r = p.getBoundingClientRect(); return { text: p.innerText.trim(), font: c.fontSize, weight: c.fontWeight, colour: c.color, back: c.backgroundColor, pad: c.padding, align: c.textAlign, width: Math.round(r.width), height: Math.round(r.height) }; });
  const submit = [...root.querySelectorAll('button')].find((b) => /^Submit/.test(b.innerText)); const c = submit && getComputedStyle(submit);
  return { notes, submit: submit && { text: submit.innerText, off: submit.disabled, font: c.fontSize, back: c.backgroundColor, pad: c.padding } };
});
for (const [width, height] of [[1366, 768], [390, 844]]) for (const scheme of ['light', 'dark']) for (const view of ['classic', 'new']) {
  const at = `${width}-${scheme}-${view}`; out[at] = {};
  const context = await newSchoolContext(browser, { viewport: { width, height }, colorScheme: scheme, deviceScaleFactor: 2, hasTouch: width < 600 });
  await context.addInitScript(([key, on]) => { try { localStorage.setItem(key, on); } catch { /* nothing */ } }, [KEY, view === 'new' ? 'on' : 'off']);
  const page = await context.newPage(); page.on('pageerror', (e) => { bad += 1; console.log(`FAIL ${at}: page error ${e.message}`); });
  const shot = (name) => page.screenshot({ path: path.join(ART, `${at}-${name}.png`) });
  const menuTo = async (item) => {
    const menu = page.getByRole('button', { name: `More actions for ${TITLE}` }).first(); await menu.waitFor({ timeout: 60000 }); await menu.scrollIntoViewIfNeeded(); await menu.click();
    await page.getByRole('menuitem', { name: item }).click();
  };
  const toLessons = async () => {
    await page.goto(URL_, { waitUntil: 'load' }); await page.waitForFunction(() => /IN SESSION NOW|Good (morning|afternoon|evening)/i.test(document.body.innerText), null, { timeout: 90000 });
    const isNew = await page.locator('.tn-tabs, nav[aria-label="Teacher places"]').count(); if (Boolean(isNew) !== (view === 'new')) throw new Error(`the view is not ${view}`);
    if (view === 'new') await page.locator('nav[aria-label="Teacher places"] button[data-place="plan"]').first().evaluate((b) => b.click()).then(() => page.locator('.tn-tabs').getByRole('button', { name: 'Assignments', exact: true }).click());
    else await page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first().evaluate((b) => b.click());
  };
  try {
    await toLessons(); await menuTo('View as Student');
    for (let n = 0; n < 3; n += 1) {
      const stage = page.locator('.mathmaster-question-stage'); await stage.locator('math-field').first().waitFor({ timeout: 60000 });
      const field = stage.locator('math-field').first(); await field.click(); await page.keyboard.type(TYPED[n]); await page.waitForTimeout(900);
      const main = page.locator('body'); const typed = await read(main);
      await page.locator('p[role="status"]').first().scrollIntoViewIfNeeded().catch(() => {}); await shot(`student-q${n + 1}-typed`);
      const go = page.getByRole('button', { name: /^Submit/ }).first(); let after = null;
      if (await go.isEnabled().catch(() => false)) { await go.click(); await page.waitForTimeout(1500); after = await stage.evaluate((e) => (e.innerText.match(/Correct|Not quite|Incorrect|Not yet|Write only one number[^\n]*|Solve it: get[^\n]*/g) || []).join(' | ')); await shot(`student-q${n + 1}-submitted`); }
      out[at][`student${n + 1}`] = { typed, after };
      if (n < 2) { await page.getByRole('button', { name: new RegExp(`^(Next|Question ${n + 2}\\b)`) }).first().click(); await page.waitForTimeout(900); }
    }
    out[at].sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  } catch (e) { bad += 1; console.log(`FAIL ${at} student: ${e.message.split('\n').slice(0, 3).join(' ')}`); await shot('student-failed'); console.log((await page.locator('body').innerText()).slice(0, 900)); }
  try {
    await toLessons(); await menuTo('Review / Edit Setup');
    const dialog = page.getByRole('dialog', { name: 'Lesson pre-flight review' }); await dialog.waitFor({ timeout: 90000 });
    await dialog.getByRole('navigation', { name: 'Review steps' }).getByRole('button').last().click();
    const box = dialog.locator('#preflight-student-preview'); await box.getByRole('button', { name: /Open the student preview/ }).click();
    const field = box.locator('math-field').first(); await field.waitFor({ timeout: 90000 }); await field.scrollIntoViewIfNeeded(); await field.click(); await page.keyboard.type(TYPED[0]); await page.waitForTimeout(900);
    out[at].review = await read(box); await box.locator('p[role="status"]').first().scrollIntoViewIfNeeded().catch(() => {}); await shot('review-typed');
  } catch (e) { bad += 1; console.log(`FAIL ${at} review: ${e.message.split('\n').slice(0, 3).join(' ')}`); await shot('review-failed'); }
  await context.close();
}
await browser.close();
for (const k of Object.keys(out).filter((x) => x.endsWith('classic'))) {
  const c = JSON.stringify(out[k]); const n = JSON.stringify(out[k.replace('classic', 'new')]);
  console.log(`${c === n ? 'SAME' : 'DIFFERENT'} ${k}`); console.log(`  classic ${c}`); if (c !== n) { console.log(`  new     ${n}`); bad += 1; }
}
console.log(bad ? `${bad} finding(s)` : 'the two views agree'); process.exit(bad ? 1 : 0);
