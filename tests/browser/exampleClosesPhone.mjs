/*
 * WHERE THE CURSOR IS WHEN THE WORKED EXAMPLE CLOSES (the owner, Q905, 2026-12-31).
 *
 * On a phone the first box opened MathMaster's keypad over half the screen before the student had read the step, and at
 * 320x568 the box was not even in sight above it. Now a phone puts the cursor on the heading of the step (or of the
 * part, where a question has no steps): nothing covers the work, a screen reader says where the student is, and the
 * next Tab or tap is the work's own. A laptop and a Chromebook keep the cursor in the first box.
 *
 *   OUT_DIR=<dir> npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs
 *   node scripts/serve-static-spa.mjs <dir> 5188 &
 *   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5188 node tests/browser/exampleClosesPhone.mjs [--sizes=360x640,…] [--shots=<dir>]
 *
 * A built copy: the dev server runs each effect twice, which can hide a keypad a student has. Every case closes the
 * example each way a student can: Skip, Escape, and "Your turn" on its last slide.
 */
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const { chromium } = await import('./guardedBrowser.mjs');

const option = (name) => process.argv.find((entry) => entry.startsWith(`--${name}=`))?.slice(name.length + 3) || null;
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const APP = '/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=910002&questions=room';
export const SIZES = Object.freeze([
  { id: '320x568', phone: true }, { id: '360x640', phone: true }, { id: '390x844', phone: true }, { id: '740x360', phone: true },
  { id: '1366x768', phone: false }, { id: '1366x768-touch', phone: false, touch: true },
]);
// Steps, parts, and a graph with nothing to type in (its heading takes the cursor on every screen, as before).
export const QUESTIONS = Object.freeze([
  { question: 'Classwork Q4', kind: 'staged', heading: /^Step 1\. / },
  { question: 'Classwork Q1', kind: 'parts', heading: /^Part 1 of / },
  { question: 'Classwork Q3', kind: 'graph', heading: /./, always: true },
]);
const WAYS = ['skip', 'escape', 'your turn'];

const readLanding = () => {
  const at = document.activeElement;
  const box = at.getBoundingClientRect();
  const hit = document.elementFromPoint(box.left + Math.min(20, box.width / 2), box.top + box.height / 2);
  const submit = [...document.querySelectorAll('.mathmaster-question-stage button')].find((button) => /^Submit/.test((button.getAttribute('aria-label') || button.textContent).trim()) && button.getBoundingClientRect().width > 0);
  const last = submit?.getBoundingClientRect();
  return {
    tag: at.tagName.toLowerCase(),
    heading: at.matches('h1, h2, h3, h4, h5, h6, [role="heading"]'),
    typing: at.matches('input, textarea, math-field'),
    work: Boolean(at.closest('.mathmaster-question-tool-workspace')),
    text: at.textContent.trim().slice(0, 60),
    seen: box.height > 0 && box.top >= 0 && box.bottom <= window.innerHeight && Boolean(hit && (at === hit || at.contains(hit))),
    where: `${Math.round(box.top)}-${Math.round(box.bottom)}`,
    keypad: Boolean(document.querySelector('.mathmaster-mobile-numeric-keypad')),
    submit: Boolean(last && last.top >= 0 && last.bottom <= window.innerHeight + 1),
  };
};

const run = async (browser, size, scene, way) => {
  const [width, height] = size.id.split('-')[0].split('x').map(Number);
  const context = await newSchoolContext(browser, { viewport: { width, height }, isMobile: size.phone, hasTouch: size.phone || Boolean(size.touch) });
  const page = await context.newPage();
  const problems = [];
  let landed = {};
  let said = '';
  try {
    await page.addInitScript(() => { window.__mmKeepExample = true; });
    await page.goto(ORIGIN + APP, { timeout: 120_000 });
    await page.locator('nav[aria-label="Student navigation"]').first().waitFor({ timeout: 60_000 });
    await page.getByRole('button', { name: /^(Continue|Start Warm-Up)/ }).first().evaluate((button) => button.click());
    const choose = page.locator('select[aria-label="Choose a question"]').first();
    await choose.waitFor({ state: 'attached', timeout: 60_000 });
    await choose.evaluate((select, label) => { select.value = [...select.options].find((entry) => entry.textContent.trim().startsWith(label)).value; select.dispatchEvent(new Event('change', { bubbles: true })); }, scene.question);
    const example = page.locator('[data-example-dialog]');
    await example.waitFor({ timeout: 20_000 });
    await page.locator('[data-worked-example-player]').first().waitFor({ timeout: 20_000 });
    // The question under it has drawn, and has said what it says on opening.
    await page.waitForFunction(() => document.querySelector('.mathmaster-question-tool-workspace')?.querySelector('input, math-field, svg[role="application"], svg.mathmaster-responsive-canvas'), null, { timeout: 20_000 });
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      window.__said = [];
      new MutationObserver((changes) => changes.forEach(({ target }) => {
        const live = (target.nodeType === 1 ? target : target.parentElement)?.closest?.('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"]');
        if (live && !live.closest('[data-example-dialog]') && live.textContent.trim()) window.__said.push(live.textContent.trim());
      })).observe(document.body, { childList: true, characterData: true, subtree: true });
    });
    if (way === 'skip') await example.locator('[data-support-sheet-close]').click();
    else if (way === 'escape') await page.keyboard.press('Escape');
    else {
      const yourTurn = page.locator('[data-example-your-turn]');
      for (let slide = 0; slide < 40 && !(await yourTurn.count()); slide += 1) {
        await page.locator('[data-worked-example-player] button', { hasText: /^Next/ }).first().click();
        await page.waitForTimeout(100);
      }
      await yourTurn.click();
    }
    await example.waitFor({ state: 'detached', timeout: 10_000 });
    await page.waitForTimeout(700);
    landed = await page.evaluate(readLanding);
    const onHeading = size.phone || scene.always;
    if (onHeading) {
      if (!landed.heading || !landed.work) problems.push(`the cursor is on ${landed.tag} "${landed.text}", not on the heading of the work`);
      else if (!scene.heading.test(landed.text)) problems.push(`the cursor is on "${landed.text}", not on the step's own heading`);
      if (!landed.seen) problems.push(`what has the cursor is not in sight (${landed.where})`);
      if (landed.keypad) problems.push('the keypad is up before the student asked to type');
      // What a screen reader is given: a heading with its level and its words, once, and nothing else talking over it.
      const cdp = await context.newCDPSession(page);
      const { nodes } = await cdp.send('Accessibility.getFullAXTree');
      const node = nodes.find((entry) => entry.role?.value !== 'RootWebArea' && entry.properties?.some(({ name, value }) => name === 'focused' && value.value === true));
      const level = node?.properties?.find(({ name }) => name === 'level')?.value?.value;
      said = `${node?.role?.value || 'nothing'} ${level ?? '?'} "${node?.name?.value || ''}"`;
      if (node?.ignored !== false || node?.role?.value !== 'heading' || !level) problems.push(`a screen reader is given ${said}, not a heading with its level`);
      else if (node.name.value.replace(/\s+/g, ' ').trim().slice(0, 60) !== landed.text.replace(/\s+/g, ' ').trim()) problems.push(`a screen reader is given "${node.name.value}" for "${landed.text}"`);
      const over = await page.evaluate(() => window.__said);
      if (over.length) problems.push(`and is told at the same time: ${[...new Set(over)].join(' / ').slice(0, 160)}`);
      // The work follows: the next Tab is one of its own controls.
      if (option('shots')) await page.screenshot({ path: `${option('shots')}/${size.id}-${scene.kind}-${way.replace(' ', '-')}.png` });
      await page.keyboard.press('Tab');
      const next = await page.evaluate(readLanding);
      if (!next.work || next.heading) problems.push(`the next Tab goes to ${next.tag} "${next.text}", not into the work`);
      if (scene.kind === 'staged') {
        // And a tap on the first box still opens the keypad.
        const box = page.locator('.workflow-focus input:visible:enabled').first();
        await box.evaluate((node) => { const work = node.closest('.math-tool-workspace').getBoundingClientRect(); const bar = document.querySelector('.portrait-action-bar')?.getBoundingClientRect(); const at = node.getBoundingClientRect(); node.closest('.math-tool-workspace').scrollBy(0, (at.top + at.bottom) / 2 - (work.top + Math.min(work.bottom, bar?.top || Infinity)) / 2); });
        const at = await box.boundingBox();
        await page.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2);
        await page.locator('.mathmaster-mobile-numeric-keypad').waitFor({ timeout: 5000 }).catch(() => problems.push('a tap on the first box does not open the keypad'));
      }
    } else if (!landed.typing || !landed.work) problems.push(`the cursor is on ${landed.tag} "${landed.text}", not in the first box as before`);
  } catch (error) {
    problems.push(`did not finish: ${String(error.message).split('\n')[0]}`);
  }
  await context.close();
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${size.id.padEnd(14)} ${scene.kind.padEnd(6)} ${way.padEnd(9)} ${landed.tag || '-'} ${landed.where || ''}${said ? `, said: ${said}` : ''}${problems.length ? `: ${problems.join('; ')}` : ''}`);
  return problems.length === 0;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const sizes = option('sizes')?.split(',');
  const browser = await chromium.launch();
  const results = [];
  for (const size of SIZES.filter(({ id }) => !sizes || sizes.includes(id))) {
    for (const scene of QUESTIONS) for (const way of WAYS) results.push(await run(browser, size, scene, way));
  }
  await browser.close();
  console.log(`${results.filter(Boolean).length} ok, ${results.filter((passed) => !passed).length} failed`);
  process.exit(results.length && results.every(Boolean) ? 0 : 1);
}
