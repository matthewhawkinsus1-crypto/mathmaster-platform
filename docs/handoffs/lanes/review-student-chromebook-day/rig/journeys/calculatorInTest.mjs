// Finding 20 on a real secure Test: open the graphing calculator, y=2x+1, close, open again. RIG_ORIGIN picks the build.
import { device, tab, enter, log, browser, db, shot } from '../work.mjs';
import { seedTest } from '../extras.mjs';
import { teacherToken, callAs } from '../teacher.mjs';
const id = '910001'; await seedTest({ students: [id] });
for (const d of (await db.collection('pathQuestionBank').get()).docs) if (d.id.startsWith('cert_')) await d.ref.update({ calculatorPolicy: 'graphing', calculatorMode: 'graphing' });
await (callAs(await teacherToken()))('assignTestCycleSessions', { assignmentId: 'lane-test', classId: 'c-alg2-p3' });
const c = await device(); const p = await tab(c); await enter(p, id);
await p.goto(`${process.env.RIG_ORIGIN}/test-cycle/lane-test`); for (let i = 0; i < 2; i += 1) { await p.getByRole('button', { name: /^(Start Test|Resume)/ }).first().click(); await p.waitForTimeout(3500); }
const panel = p.locator('[data-graphing-calculator]'); const openIt = async () => { await p.getByRole('button', { name: /Graphing calculator/i }).first().click(); await panel.waitFor({ timeout: 8000 }); await p.locator('[data-graphing-board="ready"]').waitFor(); await p.waitForTimeout(900); };
const see = () => p.evaluate(() => { const b = document.querySelector('[data-graphing-board]'); return { drawn: b.querySelectorAll('[data-mm-plane-part="line"]').length, said: b.getAttribute('aria-label').slice(0, 60) }; });
await openIt(); await panel.locator('[aria-label="Line 1"]').first().focus(); await p.keyboard.type('y=2x+1', { delay: 50 }); await p.waitForTimeout(700); log('first', JSON.stringify(await see()));
for (let i = 0; i < 5; i += 1) { await panel.getByRole('button', { name: /^Close/ }).first().click(); await panel.waitFor({ state: 'hidden' }); await openIt(); log('reopened', JSON.stringify(await see())); }
await shot(p, 'calculator-in-test'); await browser.close(); process.exit(0);
