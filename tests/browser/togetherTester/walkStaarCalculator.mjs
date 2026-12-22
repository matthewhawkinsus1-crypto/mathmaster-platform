// TOGETHER TESTER, WALK 2. Where the calculator cut and the STAAR colour set meet: the graphing calculator opened, closed and
// reopened in a colour choice, the choice changed while it is shut and while it is open. Emulator rig, a real student.
// Nothing is scrolled or resized. Prints, for each state, how many curves are drawn and each one's colour against the graph's page.
import { device, tab, enter, log, browser, shot, ORIGIN } from '../../../docs/handoffs/lanes/review-student-chromebook-day/rig/work.mjs';
import { seed } from '../../../docs/handoffs/lanes/review-student-chromebook-day/rig/seed.mjs';
import { checker } from './people.mjs';
const { check, bad } = checker(); await seed('questions=staar');
const c = await device(); const p = await tab(c); await enter(p, '910004'); await p.goto(`${ORIGIN}/assignments/a-today/practice/1`);
await p.locator('[data-staar-shell]').waitFor({ timeout: 40000 }); await p.waitForTimeout(2000);
const panel = p.locator('[data-graphing-calculator]');
const open = async () => { await p.locator('[data-staar-shell] [data-staar-tool="calculator"]').click(); await p.locator('[data-staar-calculator-choice="graphing"]').click(); await panel.waitFor(); await p.locator('[data-graphing-board="ready"]').waitFor(); await p.waitForTimeout(900); };
const close = async () => { await panel.getByRole('button', { name: /^Close/ }).first().click(); await panel.waitFor({ state: 'detached' }).catch(() => {}); };
const scheme = async (id) => { await p.locator('[data-staar-tool="settings"]').first().evaluate((b) => b.click()); await p.locator('.staar-modal').waitFor(); await p.locator(`.staar-scheme-option input[value="${id}"]`).check({ force: true }); await p.keyboard.press('Escape'); await p.locator('.staar-modal').waitFor({ state: 'detached' }).catch(() => {}); await p.waitForTimeout(500); };
const see = () => p.evaluate(() => {
  const rgb = (v) => (v.match(/[\d.]+/g) || []).slice(0, 3).map(Number); const lum = (v) => v.map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
  const board = document.querySelector('[data-graphing-board]'); let at = board; while (at && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(at).backgroundColor)) at = at.parentElement; const page = rgb(getComputedStyle(at).backgroundColor);
  const ratio = (v) => { const [a, b] = [lum(rgb(v)), lum(page)].sort((x, y) => y - x); return Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100; };
  const of = (part) => [...board.querySelectorAll(`[data-mm-plane-part="${part}"]`)].map((l) => ratio(getComputedStyle(l).stroke));
  return { page, curves: of('line'), axes: [...new Set(of('axis'))], said: board.getAttribute('aria-label')?.slice(0, 90) };
});
const first = await (async () => { await open(); await panel.locator('[aria-label="Line 1"]').first().focus(); await p.keyboard.type('y=x^2', { delay: 50 }); await p.keyboard.press('ArrowRight'); await p.keyboard.type('-3', { delay: 50 }); await p.waitForTimeout(900); return see(); })();
check(first.curves.length === 1, 'drawn when first typed, Default', first); await shot(p, 'w2-default');
for (const id of ['whiteOnBlack', 'yellowOnBlue', 'lightMagenta']) {
  await close(); await scheme(id); await open(); let now = await see(); await shot(p, `w2-reopened-${id}`);
  check(now.curves.length === 1 && now.curves[0] >= 3 && now.axes.every((r) => r >= 3), `${id}, picked while shut, then reopened: drawn, 3:1 or better`, now);
  await close(); await open(); now = await see(); check(now.curves.length === 1 && now.curves[0] >= 3, `${id}, shut and reopened again`, now);
}
await scheme('whiteOnRed'); let now = await see(); check(now.curves.length === 1 && now.curves[0] >= 3, 'White on Red, picked with it open', now); await shot(p, 'w2-changed-open');
await close(); await open(); now = await see(); check(now.curves.length === 1 && now.curves[0] >= 3, 'White on Red, reopened', now);
await p.reload(); await p.locator('[data-staar-shell]').waitFor({ timeout: 40000 }); await p.waitForTimeout(2000); await open(); now = await see(); log('after a refresh', JSON.stringify(now)); await shot(p, 'w2-after-refresh');
await browser.close(); console.log(bad() ? `${bad()} FAILED` : 'ALL OK'); process.exit(bad() ? 1 : 0);
