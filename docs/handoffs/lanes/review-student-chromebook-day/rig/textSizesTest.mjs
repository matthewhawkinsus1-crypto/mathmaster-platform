// The same for a secure Test (seedTestForAll.mjs first): is anything drawn larger for a student with large text?
import { device, tab, signIn, home, log, browser, db, shot } from './work.mjs'; import { ORIGIN } from './lib.mjs';
const none = { inclusionStatus: false, accommodations: [], modifications: [] };
for (const [id, who, profile] of [['910004', 'no supports', none], ['910007', 'large text only', { ...none, accommodations: ['large-text'] }]]) {
  await db.doc(`grades/${id}`).set({ profile }, { mergeFields: ['profile'] }); const c = await device(); const p = await tab(c); await signIn(p, { id, first: false }); await home(p); await p.goto(`${ORIGIN}/test-cycle/lane-test`);
  for (let i = 0; i < 2; i += 1) { await p.getByRole('button', { name: /^(Start Test|Resume)/ }).first().click(); await p.waitForTimeout(3000); }
  log('secure Test', who, JSON.stringify(await p.evaluate(() => { const out = {}; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const t = w.currentNode.textContent.trim(); const e = w.currentNode.parentElement; if (t.length < 3 || !e?.offsetParent || e.closest('.katex,math-field,script,style')) continue; out[t.slice(0, 30)] = Math.round(parseFloat(getComputedStyle(e).fontSize) * 10) / 10; } return out; }))); await shot(p, `lt-test-${id}`); await c.close();
}
await browser.close(); process.exit(0);
