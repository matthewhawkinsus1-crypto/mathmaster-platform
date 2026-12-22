// Plane Space in the demo school's own 3x3 Systems lesson, new student view, by mouse: Build it (Classwork 1) and Turn the planes (Practice 4).
import { check, done, school, settle, shot, student, words } from './lib.mjs';
import { goTo, onScreen, submitButton } from './studentTools.mjs';
const ROOT = '[data-plane-space-mode]';
export const openPlanes = async (page) => { await page.getByRole('button', { name: /^(Start|Resume|Continue): 3×3/ }).first().click(); await settle(page, 2500); };
export const room = (page) => page.evaluate((root) => { const tool = document.querySelector(root); const bars = 169; const out = [...tool.querySelectorAll('canvas, button, [data-plane-space-description]')].filter((e) => e.checkVisibility()).map((e) => ({ n: (e.getAttribute('aria-label') || e.innerText || e.tagName).slice(0, 34).replace(/\n/g, ' '), b: e.getBoundingClientRect() })).filter(({ b }) => b.bottom > innerHeight || b.top < bars); const c = tool.querySelector('canvas').getBoundingClientRect(); return { canvas: `${Math.round(c.width)}x${Math.round(c.height)} at ${Math.round(c.top)}-${Math.round(c.bottom)}`, offScreen: out.map(({ n, b }) => `${n} ${Math.round(b.top)}-${Math.round(b.bottom)}`) }; }, ROOT);
const click = (page, s) => page.locator(s).first().click({ timeout: 8000 });
export const build = async (page) => { const step = async (l, d, n = 1) => { for (let i = 0; i < n; i += 1) await click(page, `[data-plane-space-stepper="${l}"] [data-step="${d}"]`); }; await click(page, '[data-plane-space-choose="A"]'); await step('x', 'up'); await step('z', 'down'); await step('d', 'up', 4); await click(page, '[data-plane-space-choose="B"]'); await step('y', 'up'); await step('z', 'down'); await step('d', 'up', 2); };
export const turn = async (page) => { const add = async (t, s, k) => { await click(page, `[data-plane-space-choose="${t}"]`); await click(page, `[data-plane-space-partner="${s}"]`); for (let i = 0; i < Math.abs(k); i += 1) await click(page, `[data-plane-space-dial="${k < 0 ? 'down' : 'up'}"]`); await click(page, '[data-plane-space-lock]'); await settle(page, 200); }; const div = async (t) => { await click(page, `[data-plane-space-choose="${t}"]`); await click(page, '[data-plane-space-divide]'); await settle(page, 200); }; await add('A', 'C', -2); await add('B', 'C', -3); await div('B'); await add('A', 'B', 7); await div('A'); await add('B', 'A', -2); await add('C', 'A', -4); await add('C', 'B', -3); };
if (process.argv[1].endsWith('studentPlanes.mjs')) {
  const page = await student(await school(), process.env.WHO || '910122', { view: process.env.VIEW || 'new' }); await openPlanes(page);
  for (const [q, name, work] of [['Classwork Q1', 'Build it', build], ['Practice Q4', 'Turn the planes', turn]]) {
    try {
      await goTo(page, q); await page.locator(ROOT).waitFor({ timeout: 15000 }); await settle(page, 800); await shot(page, `${name}-open`); const r = await room(page); console.log(`  ${name}: canvas ${r.canvas}; off the screen as opened: ${r.offScreen.join('; ') || 'nothing'}`);
      await work(page); await shot(page, `${name}-made`); console.log('  meeting:', await page.locator(ROOT).getAttribute('data-plane-space-meeting'), 'moves', await page.locator(ROOT).getAttribute('data-plane-space-moves'), JSON.stringify(await onScreen(page.locator('[data-plane-space-submit]'))));
      await click(page, '[data-plane-space-submit]'); await settle(page, 1800); await shot(page, `${name}-submitted`); check(/Correct!/.test(await words(page)), `${name}: marked correct`, (await words(page)).match(/(Correct!|Not quite)[^.]{0,80}/)?.[0]);
    } catch (error) { check(false, name, error.message.split('\n')[0]); await shot(page, `${name}-stopped`); }
  }
  if (process.env.SAVE) await page.context().storageState({ path: process.env.SAVE });
  await done();
}
