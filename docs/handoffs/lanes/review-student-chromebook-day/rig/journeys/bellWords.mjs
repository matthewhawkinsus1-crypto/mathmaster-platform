// BELL-OFFLINE-ANSWER-WORDS on the real backend, and what the words promise.
//   node bellWords.mjs warmup|dol   (seeds its own school; RIG_ORIGIN picks the build; closes about 80 s after seeding)
import { device, tab, enter, at, stage, field, type, said, truth, shot, log, browser, text } from '../work.mjs';
import { seed } from '../seed.mjs';
const role = process.argv[2]; const mark = Date.now();
await seed(role === 'dol' ? 'questions=real&p3StartMin=30&p3EndMin=7' : 'questions=real&p3StartMin=8'); // minutes are whole: 60 to 120 s
const quick = async (id, act) => { const c = await device(); const p = await tab(c, id); await enter(p, id, at(role, 1)); return act(p, c); };
const lines = async (p) => (await text(p)).split(' | ').filter((l) => /time ends|time is up|closed|offline|turned in|left|open now/i.test(l) && l.length > 25 && l.length < 420);
const upTo = async (p) => { for (let i = 0; i < 160; i += 1) { if (/no new submission is allowed|is closed|not open right now|Time is up/i.test(await text(p))) return true; await p.waitForTimeout(1000); } return false; };
await Promise.all([
  quick('910005', async (p, c) => { // submitted offline, before the close; back online after it
    log('open:', JSON.stringify(await lines(p))); await p.locator('text=/When time ends, your latest/').first().scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(300); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); await shot(p, `words-${role}-open`);
    await c.setOffline(true); await type(p, '5'); await p.keyboard.press('Enter'); await p.waitForTimeout(500); if (role === 'dol') await p.keyboard.press('Enter'); await p.waitForTimeout(1000); log('submitted offline', ((Date.now() - mark) / 1000).toFixed(0), await said(p));
    await upTo(p); await p.waitForTimeout(Math.max(8000, mark + 128000 - Date.now())); await c.setOffline(false); await p.waitForTimeout(12000); const t = await truth('910005'); const k = role === 'dol' ? '5' : '0'; log('SUBMITTED OFFLINE, after the close:', t.raw[k]?.status, t.raw[k]?.attemptCount, t.receipts); }),
  quick('910007', async (p, c) => { // typed, not submitted, offline through the close
    await c.setOffline(true); await type(p, '5'); await upTo(p); await p.waitForTimeout(1500); log('at the close:', JSON.stringify(await lines(p))); await p.evaluate(() => scrollTo(0, 0)); await shot(p, `words-${role}-closed-timer`); await p.waitForTimeout(Math.max(5000, mark + 128000 - Date.now())); await c.setOffline(false); await p.waitForTimeout(5000); log('back online:', JSON.stringify(await lines(p))); }),
]);
await browser.close(); process.exit(0);
