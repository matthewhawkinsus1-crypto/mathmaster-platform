import { chromium, context, fs, goClassic, goNew, open, settle } from './lib.mjs'; import crypto from 'node:crypto';
const out = process.argv[2]; const tag = process.argv[3]; fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: ['--no-sandbox'] });
for (const [view, w, h] of [['new', 390, 844], ['new', 360, 740], ['new', 601, 844], ['new', 768, 1024], ['new', 1366, 768], ['new', 1366, 600]]) {
  const c = await context(b, view, w, h, { isMobile: false, hasTouch: w < 1100, reducedMotion: 'reduce' }); const p = await open(c, 'reset=1&gradeExport=scale&fullClass=1&p3StartMin=20'); const css = []; p.on('response', (r) => /Phone/.test(r.url()) && css.push(r.url().split('/').pop()));
  if (view === 'new') { await p.locator('.tn-class__select').selectOption('c-alg2-p3'); await goNew(p, 'grading', 'Class grid'); } else { await goClassic(p, 'Grades'); await p.locator('#gradebook-choose-class').count() && await p.locator('.mm-dashboard-content').getByRole('button', { name: /Algebra II — Period 3/ }).first().click(); await settle(p); }
  await p.locator('.tn-grid__table').waitFor({ state: 'attached' }); await settle(p); await p.waitForTimeout(500);
  const full = await p.screenshot({ fullPage: true, path: `${out}/${view}-${w}x${h}-${tag}.png` });
 console.log(tag, w, h, crypto.createHash('sha256').update(full).digest('hex').slice(0, 16)); await c.close(); continue;
  const m = await p.evaluate(() => { const t = document.querySelector('#gradebook-scores'); const r = t.querySelector('tbody tr').getBoundingClientRect(); const btn = t.querySelector('tbody tr td:last-child button').getBoundingClientRect(); return { screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(1), slides: t.scrollWidth - t.clientWidth, side: document.documentElement.scrollWidth - innerWidth, row: Math.round(r.height), btn: [Math.round(btn.width), Math.round(btn.height)] }; });
  console.log(tag, view, w, h, crypto.createHash('sha256').update(full).digest('hex').slice(0, 16), JSON.stringify(m), css.join());
  if (view === 'new' && w === 390) { console.log((await p.locator('#gradebook-scores').ariaSnapshot()).split('\n').slice(0, 16).join('\n')); const r = p.locator('#gradebook-scores tbody tr').nth(1); const bb = await r.boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height - 12); await settle(p); console.log('PRESS', await p.getByRole('button', { name: 'Back to class list' }).count(), (await p.locator('.mm-dashboard-content h3, .mm-dashboard-content h2').allInnerTexts()).slice(0, 3)); }
  await c.close();
} await b.close();
