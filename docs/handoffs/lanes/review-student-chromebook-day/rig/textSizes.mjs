// What the large-text support changes: the drawn size of the words on a question, by support. Run after any seed (largeTextFold.mjs classwork).
//   node textSizes.mjs warmup|dol|classwork
import { device, tab, enter, at, log, browser, db, shot } from './work.mjs';
const none = { inclusionStatus: false, accommodations: [], modifications: [] };
for (const [who, profile] of [['no supports', none], ['large text only', { ...none, accommodations: ['large-text'] }], ['inclusion, nothing ticked', { ...none, inclusionStatus: true }]]) {
  await db.doc('grades/910007').set({ profile }, { mergeFields: ['profile'] }); const c = await device(); const p = await tab(c); await enter(p, '910007', at(process.argv[2], 1)); await p.waitForTimeout(3000);
  log(process.argv[2], who, JSON.stringify(await p.evaluate(() => {
    const out = {}; const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) { const t = walk.currentNode.textContent.trim(); const e = walk.currentNode.parentElement; if (t.length < 3 || !e?.offsetParent || e.closest('.katex,math-field,script,style')) continue; const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; out[t.slice(0, 34)] = Math.round(parseFloat(getComputedStyle(e).fontSize) * 10) / 10; }
    out['(answer box)'] = parseFloat(getComputedStyle(document.querySelector('.mathmaster-question-stage math-field')).fontSize); const k = document.querySelector('.mathmaster-question-stage .katex'); if (k) out['(math in the question)'] = parseFloat(getComputedStyle(k).fontSize); return out; })))
  ; await c.close();
}
await browser.close(); process.exit(0);
