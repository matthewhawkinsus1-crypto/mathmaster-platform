// Is the answer graded the answer on screen? A saved draft, typed over, then Enter after `gap` ms.
//   node staleAnswer.mjs <student> <cpu slowdown> <ms between keys> <gap ms> [fresh]
import { device, tab, enter, at, boxes, field, said, log, browser, db } from './work.mjs';
const [id, cpu, key, gap, mode] = process.argv.slice(2);
const c = await device(); const p = await tab(c); await enter(p, id, at('classwork', 1));
const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(cpu) });
const tries = (process.env.TRIES || '3/5,3/8,3/4').split(',');
for (const answer of tries) {
  if (mode !== 'fresh') { await field(p).click(); await p.keyboard.press('Control+a'); await p.keyboard.type('1/9', { delay: 120 }); await p.waitForTimeout(Number(process.env.SETTLE || 3000)); }
  await field(p).click(); await p.keyboard.press('Control+a'); await p.waitForTimeout(150);
  await p.keyboard.type(answer, { delay: Number(key) }); await p.waitForTimeout(Number(gap)); await p.keyboard.press('Enter');
  await p.waitForTimeout(2500);
  const r = (await db.doc(`grades/${id}`).get()).data()?.gradesByAssignment?.['a-today']?.['1'];
  const graded = JSON.parse(r?.lastResponseKey || '[{}]')[0].value; const shown = (await boxes(p))[0];
  log(`cpu ${cpu}x key ${key}ms gap ${gap}ms: typed ${answer} shown ${shown} graded ${graded} tries ${r?.attemptCount} ${shown === graded ? 'ok' : '*** GRADED ANOTHER ANSWER'}`);
}
await browser.close(); process.exit(0);
