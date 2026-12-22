// The exit ticket closed by the teacher while a student is on it. RIG_ORIGIN picks the build.
import { tab, device, enter, at, type, shot, log, browser, text, db } from '../work.mjs';
import { seed } from '../seed.mjs';
await seed('questions=real&p3StartMin=30&p3EndMin=14');
const c = await device(); const p = await tab(c); await enter(p, '910001', at('dol', 1)); await type(p, '4'); await p.waitForTimeout(500);
const tag = process.argv[2] || 'after'; const show = async (re, name) => { await p.locator(`text=${re}`).first().scrollIntoViewIfNeeded().catch(() => log('not found', String(re))); await p.waitForTimeout(400); await shot(p, name); };
await show(/^Exit ticket · this question counts/, `words-dol-open-${tag}`); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await shot(p, `words-dol-open-top-${tag}`);
await db.doc('assignments/a-today').update({ 'dol.closedByClassId': { 'c-alg2-p3': { closedAt: new Date().toISOString() } } });
await p.waitForTimeout(6000); log(JSON.stringify((await text(p)).split(' | ').filter((l) => /closed|teacher/i.test(l)))); await show(/^Your teacher closed this exit/, `words-dol-closed-teacher-${tag}`); await browser.close(); process.exit(0);
