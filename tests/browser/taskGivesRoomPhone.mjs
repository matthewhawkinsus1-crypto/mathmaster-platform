/*
 * ON THE SMALLEST PHONES THE TASK GIVES ITS SPACE TO THE WORK WHILE THE KEYPAD IS UP (the owner, Q911, 2026-12-31).
 *
 * At 320x568 the task ended at y 282 and the keys began at 294: 12px, so the box being typed into was behind the task
 * and nothing a student did could show it. Now the task's area folds while the keypad is up and a box has no room, and
 * comes back with Done. A phone where a box fits is not changed at all: --shots on a build without this and --compare
 * on one with it hold the same scenes at 360x640 and up byte for byte.
 *
 *   OUT_DIR=<dir> npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs
 *   node scripts/serve-static-spa.mjs <dir> 5188 &
 *   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5188 node tests/browser/taskGivesRoomPhone.mjs [--sizes=320x568,…] [--shots=<dir>] [--compare=<dir>]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const { chromium } = await import('./guardedBrowser.mjs');
const option = (name) => process.argv.find((entry) => entry.startsWith(`--${name}=`))?.slice(name.length + 3) || null;
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const APP = '/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=910002&questions=room';
export const SIZES = Object.freeze([
  { id: '320x568', small: true }, { id: '320x568@200%', small: true },
  { id: '360x640' }, { id: '360x640@200%' }, { id: '375x667' }, { id: '390x844' }, { id: '390x844@200%' }, { id: '412x915' }, { id: '740x360' },
]);

const read = () => {
  const round = (element) => { const box = element?.getBoundingClientRect(); return box ? [Math.round(box.top), Math.round(box.bottom)] : null; };
  const keypad = document.querySelector('.mathmaster-mobile-numeric-keypad');
  const box = document.activeElement?.matches?.('input') ? document.activeElement : null;
  const at = box?.getBoundingClientRect();
  const over = (x, y) => { const hit = document.elementFromPoint(x, y); return hit === box; };
  return {
    keys: round(keypad), task: round(document.querySelector('.question-prompt-panel')), box: round(box), value: box?.value ?? null,
    // Whole: its top edge, middle and bottom edge are the box itself.
    seen: Boolean(at && [at.top + 3, (at.top + at.bottom) / 2, at.bottom - 3].every((y) => over(at.left + at.width / 2, y))),
  };
};
// What a screen reader is given, in its order: every named thing of the question.
const spoken = async (context, page) => {
  const cdp = await context.newCDPSession(page);
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const byId = new Map(nodes.map((node) => [node.nodeId, node]));
  const out = [];
  const walk = (node) => {
    if (!node) return;
    if (!node.ignored && ['StaticText', 'button', 'textbox', 'heading'].includes(node.role?.value) && node.name?.value) out.push(`${node.role.value} ${node.name.value.trim()}`);
    (node.childIds || []).forEach((id) => walk(byId.get(id)));
  };
  walk(nodes[0]);
  await cdp.detach();
  return out;
};
const tapBox = async (page, index) => {
  const box = page.locator('.mathmaster-question-stage .workflow-focus input:visible:enabled').nth(index);
  const spot = await box.evaluate((node) => {
    const work = node.closest('.math-tool-workspace');
    const place = () => node.getBoundingClientRect();
    const room = work.getBoundingClientRect();
    const covers = ['.portrait-action-bar', '.mathmaster-mobile-numeric-keypad'].map((selector) => document.querySelector(selector)?.getBoundingClientRect()).filter((rect) => rect?.height && rect.left < place().right);
    const bottom = Math.min(room.bottom, ...covers.map((rect) => rect.top));
    work.scrollBy(0, (place().top + place().bottom) / 2 - (room.top + bottom) / 2);
    return { x: place().left + place().width / 2, y: place().top + place().height / 2 };
  });
  await page.touchscreen.tap(spot.x, spot.y);
  await page.waitForTimeout(900);
};

const run = async (browser, size) => {
  const [, width, height, percent] = size.id.match(/^(\d+)x(\d+)(?:@(\d+)%)?$/).map(Number);
  const context = await newSchoolContext(browser, { viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', colorScheme: 'light' });
  const page = await context.newPage();
  const problems = [];
  const notes = [];
  const shot = async (name) => {
    if (size.small || !(option('shots') || option('compare'))) return;
    const file = `${size.id.replace(/[@%]/g, '_')}-${name}.png`;
    const image = await page.screenshot({ animations: 'disabled' });
    if (option('shots')) { mkdirSync(option('shots'), { recursive: true }); writeFileSync(`${option('shots')}/${file}`, image); }
    if (option('compare')) {
      const before = `${option('compare')}/${file}`;
      if (!existsSync(before)) problems.push(`no earlier picture ${file}`);
      else if (!readFileSync(before).equals(image)) problems.push(`${name}: not the same picture as before`);
    }
  };
  try {
    if (percent) {
      const cdp = await context.newCDPSession(page);
      await cdp.send('Page.enable');
      await cdp.send('Page.setFontSizes', { fontSizes: { standard: Math.round(0.16 * percent), fixed: Math.round(0.13 * percent) } });
    }
    await page.goto(ORIGIN + APP, { timeout: 120_000 });
    await page.locator('nav[aria-label="Student navigation"]').first().waitFor({ timeout: 60_000 });
    await page.getByRole('button', { name: /^(Continue|Start Warm-Up)/ }).first().evaluate((button) => button.click());
    const choose = page.locator('select[aria-label="Choose a question"]').first();
    await choose.waitFor({ state: 'attached', timeout: 60_000 });
    await choose.evaluate((select) => { select.value = [...select.options].find((entry) => entry.textContent.trim().startsWith('Classwork Q4')).value; select.dispatchEvent(new Event('change', { bubbles: true })); });
    await page.locator('.mathmaster-question-stage .workflow-focus input:visible').first().waitFor({ timeout: 30_000 });
    await page.waitForTimeout(2500);
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.waitForTimeout(500);
    const open = await page.evaluate(read);
    const before = await spoken(context, page);
    await shot('open');
    if (open.keys) problems.push('a keypad is up before the student asked to type');
    for (const index of [0, 1, 2]) {
      await tapBox(page, index);
      const typing = await page.evaluate(read);
      if (!typing.keys) { problems.push(`box ${index + 1}: no keypad`); continue; }
      if (size.small && !typing.seen) problems.push(`box ${index + 1}: not in sight as the keypad opens (${typing.box?.join(' to ')}, the task to ${typing.task[1]}, keys from ${typing.keys[0]})`);
      if (!size.small && typing.task.join() !== open.task.join()) problems.push(`box ${index + 1}: the task moved (${open.task.join(' to ')}, now ${typing.task.join(' to ')})`);
      if (!size.small && !typing.seen) notes.push(`box ${index + 1} not whole in sight (${typing.box?.join(' to ')}, task to ${typing.task[1]}, keys ${typing.keys[0]})`);
      await shot(`box-${index + 1}`);
      await page.locator('.mathmaster-mobile-numeric-keypad button', { hasText: /^3$/ }).tap();
      await page.waitForTimeout(400);
      const typed = await page.evaluate(read);
      if (!String(typed.value || '').includes('3')) problems.push(`box ${index + 1}: the 3 was not typed`);
      if (size.small && !typed.seen) problems.push(`box ${index + 1}: not in sight as it is typed in (${typed.box?.join(' to ')})`);
      await shot(`typed-${index + 1}`);
      if (index === 0) {
        // The task and its tools are still read, before the work, in the order they had.
        const now = await spoken(context, page);
        const words = (list) => list.slice(list.findIndex((line) => /YOUR TASK/.test(line)), list.findIndex((line) => line.startsWith('textbox'))).filter((line) => !/^StaticText 3$/.test(line));
        if (words(before).length < 4 || words(now).join('|') !== words(before).join('|')) problems.push(`a screen reader is given another order: ${words(now).join(' | ').slice(0, 200)} — it was: ${words(before).join(' | ').slice(0, 200)}`);
        if (size.small) {
          // By keyboard into the task: it opens for what has focus, and closes again with the box.
          await page.evaluate(() => document.querySelector('.question-prompt-panel button').focus());
          await page.waitForTimeout(400);
          const inTask = await page.evaluate(() => { const at = document.activeElement.getBoundingClientRect(); const hit = document.elementFromPoint(at.left + at.width / 2, at.top + at.height / 2); return hit === document.activeElement || document.activeElement.contains(hit); });
          if (!inTask) problems.push('a control of the task that takes focus is not in sight');
        }
      }
    }
    await page.locator('.mathmaster-mobile-numeric-keypad .mathmaster-keypad-done').tap();
    await page.waitForTimeout(700);
    const done = await page.evaluate(read);
    await shot('done');
    if (done.keys) problems.push('after Done the keypad is still up');
    if (done.task.join() !== open.task.join()) problems.push(`after Done the task is not back (${open.task.join(' to ')}, now ${done.task.join(' to ')})`);
    // Every control of the task, the language tools with it, can be reached by scrolling the task.
    const lost = await page.evaluate(() => [...document.querySelectorAll('.question-prompt-panel button')].filter((button) => {
      if (!button.getClientRects().length) return false;
      const panel = button.closest('.question-prompt-panel');
      const room = panel.getBoundingClientRect();
      panel.scrollBy(0, button.getBoundingClientRect().top - room.top - 4);
      const at = button.getBoundingClientRect();
      const hit = document.elementFromPoint(at.left + at.width / 2, Math.min(at.top + at.height / 2, room.bottom - 6));
      return !(hit === button || button.contains(hit));
    }).map((button) => button.textContent.trim()));
    const tools = await page.locator('.question-prompt-panel .mathmaster-question-support-tray button, .question-prompt-panel .mathmaster-support-tray button').count();
    if (!tools) problems.push('no language tools in the task');
    if (lost.length) problems.push(`after Done not reachable: ${lost.join(', ')}`);
  } catch (error) {
    problems.push(`did not finish: ${String(error.message).split('\n')[0]}`);
  }
  await context.close();
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${size.id.padEnd(13)}${problems.length ? ` ${problems.join('; ')}` : ''}${notes.length ? ` (${notes.join('; ')})` : ''}`);
  return problems.length === 0;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const sizes = option('sizes')?.split(',');
  const browser = await chromium.launch();
  const results = [];
  for (const size of SIZES.filter(({ id }) => !sizes || sizes.includes(id))) results.push(await run(browser, size));
  await browser.close();
  console.log(`${results.filter(Boolean).length} ok, ${results.filter((passed) => !passed).length} failed`);
  process.exit(results.length && results.every(Boolean) ? 0 : 1);
}
