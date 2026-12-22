export * from './lib.mjs';
export { truth, db, TS } from './seed.mjs';
import { ORIGIN, text, signIn, home, tab, log } from './lib.mjs';
export const at = (section, n, a = 'a-today') => `${ORIGIN}/assignments/${a}/${section}/${n}`;
export const stage = (p) => text(p, '.mathmaster-question-stage');
export const boxes = (p) => p.evaluate(() => [...document.querySelectorAll('.mathmaster-question-stage math-field')].map((m) => m.value));
export const field = (p) => p.locator('.mathmaster-question-stage math-field').first();
export const enter = async (p, id, url) => { await signIn(p, { id, first: false }); await home(p); if (url) { await p.goto(url); await field(p).waitFor({ timeout: 60000 }); await p.waitForTimeout(1200); } };
export const type = async (p, t) => { await field(p).click(); await p.keyboard.press('Control+a'); await p.keyboard.type(t, { delay: 40 }); };
// The words that tell a student about saving, connection or a refusal.
export const said = async (p) => (await text(p)).split(' | ').filter((l) => /sav|connect|offline|sen[dt]|record|lost|wait|again|retry|tries|Not quite|Correct|internet|tab|paused|device|could|problem|error|refresh|reload/i.test(l) && l.length < 260).join(' || ');
export const short = (t) => JSON.stringify({ ...t.brief, receipts: t.receipts, keys: Object.fromEntries(Object.entries(t.raw).map(([k, r]) => [k, r?.lastResponseKey])) });
