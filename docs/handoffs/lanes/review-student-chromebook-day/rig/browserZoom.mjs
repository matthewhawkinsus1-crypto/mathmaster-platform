// (submitInView and submit are not to be relied on: a disabled Submit takes no pointer, and its words are smaller parts. Read the pictures.)
// Finding 23: what Chrome's own zoom does to a question at 1366 by 768. Zoom z is a window of 1366/z by 768/z CSS pixels drawn z times larger.
//   node browserZoom.mjs     (seeds its own school; nothing is scrolled, focused or resized before measuring)
import { guard } from './block.mjs';
import { tab, enter, at, log, browser, db } from './work.mjs'; import { seed } from './seed.mjs';
await seed('questions=real'); const none = { inclusionStatus: false, accommodations: [], modifications: [] };
for (const [who, profile] of [['no supports', none], ['large text', { ...none, accommodations: ['large-text'] }]]) for (const z of [1, 1.25, 1.5]) for (const role of z === 1.5 ? ['classwork'] : ['classwork', 'practice']) {
  await db.doc('grades/910007').set({ profile }, { mergeFields: ['profile'] });
  const c = await browser.newContext({ viewport: { width: Math.round(1366 / z), height: Math.round(768 / z) }, deviceScaleFactor: z, timezoneId: 'America/Chicago', locale: 'en-US' }); await guard(c); const p = await tab(c); await enter(p, '910007', at(role, 1)); await p.waitForTimeout(3000);
  log(who, `${z * 100}%`, role, JSON.stringify(await p.evaluate((k) => {
    const px = (e) => (e ? Math.round(parseFloat(getComputedStyle(e).fontSize) * k * 10) / 10 : null); const words = (re) => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const e = w.currentNode.parentElement; if (re.test(w.currentNode.textContent.trim()) && e.offsetParent && !e.closest('select')) return e; } return null; };
    const box = document.querySelector('.mathmaster-question-stage math-field'); const b = box.getBoundingClientRect(); let seen = 0; for (let y = Math.ceil(b.top); y < b.bottom; y += 1) { const e = document.elementFromPoint(b.left + b.width / 2, y); if (e && (e === box || box.contains(e))) seen += 1; }
    const s = [...document.querySelectorAll('button')].find((e) => /^Submit/.test(e.innerText.trim())); const r = s.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { task: px(words(/in lowest terms|^Solve|^Write|^Find|^What/)), box: px(box), tools: px(words(/^Scratchpad/)), submit: px(s), boxSeen: `${seen} of ${Math.round(b.height)}`, submitInView: Boolean(top && s.contains(top)), sideways: document.documentElement.scrollWidth - innerWidth }; }, z)));
  await p.screenshot({ path: `/tmp/chromebook-day-shots/zoom-${who.replace(' ', '-')}-${z * 100}-${role}.png` }); await c.close();
}
await browser.close(); process.exit(0);
