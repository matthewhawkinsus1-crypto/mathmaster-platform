import * as A from './a11y.mjs';
export const after = async (p, { size, out }) => { const r = await A.after(p);
  // what a finger at the middle of each button touches; the focus ring of the first row button against the box that clips
  r.hit = await p.evaluate(() => [...document.querySelectorAll('[aria-label="Teacher actions"] button')].filter((b) => { b.scrollIntoView({ block: 'center' }); const q = b.getBoundingClientRect(); const h = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return !h || !b.contains(h); }).length);
  await p.locator('[aria-label="Teacher actions"]').focus(); await p.keyboard.press('Tab'); await p.waitForTimeout(150); await p.screenshot({ path: `${out}/${size}-focus.png` });
  await p.emulateMedia({ media: 'print' }); r.print = await p.evaluate(() => [...document.querySelectorAll('[aria-label="Teacher actions"] *')].map((e) => { const q = e.getBoundingClientRect(); return [e.tagName, Math.round(q.width), Math.round(q.height), getComputedStyle(e).display].join(); }).join('|')); await p.emulateMedia({ media: null }); return r; };
