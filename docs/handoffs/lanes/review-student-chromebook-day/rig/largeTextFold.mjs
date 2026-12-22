// Finding 18: on opening, can a student with large text see the answer box, and answer from the keyboard?
//   node largeTextFold.mjs warmup|dol|classwork     (seeds its own school; student 910007, given each support in turn)
import { device, tab, enter, at, log, browser, shot, db } from './work.mjs'; import { seed } from './seed.mjs';
const role = process.argv[2]; await seed({ warmup: 'questions=real&p3StartMin=0', dol: 'questions=real&p3StartMin=30&p3EndMin=14', classwork: 'questions=real' }[role]);
const none = { inclusionStatus: false, accommodations: [], modifications: [] };
const WHO = [['no supports', none], ['large text only', { ...none, accommodations: ['large-text'] }], ['inclusion, nothing ticked', { ...none, inclusionStatus: true }]];
const look = (p) => p.evaluate(() => {
  const box = document.querySelector('.mathmaster-question-stage math-field'); const b = box.getBoundingClientRect(); const x = b.left + b.width / 2;
  let seen = 0; for (let y = Math.ceil(b.top); y < b.bottom; y += 1) { const e = y >= 0 && y < innerHeight && document.elementFromPoint(x, y); if (e && (e === box || box.contains(e))) seen += 1; }
  const s = [...document.querySelectorAll('button')].find((e) => /^Submit/.test(e.innerText.trim())); let bar = s; while (bar && !['sticky', 'fixed'].includes(getComputedStyle(bar).position)) bar = bar.parentElement; const r = bar?.getBoundingClientRect(); const a = document.activeElement;
  return { box: `${Math.round(b.top)}-${Math.round(b.bottom)}`, visible: `${seen} of ${Math.round(b.height)} px`, toolbar: r ? `${Math.round(r.top)}-${Math.round(r.bottom)}` : null, bar: bar?.className?.slice?.(0, 60), focus: a === box ? 'answer box' : a?.tagName, scrollY: Math.round(scrollY), toolText: getComputedStyle([...document.querySelectorAll('button')].find((e) => /Scratchpad/.test(e.innerText)) || s).fontSize };
});
for (const [who, profile] of WHO) for (const height of [768, 633]) {
  await db.doc('grades/910007').set({ profile }, { mergeFields: ['profile'] });
  const c = await device(); const p = await tab(c); await p.setViewportSize({ width: 1366, height }); await enter(p, '910007', at(role, 1)); await p.waitForTimeout(3500);
  log(role, who, height, 'on opening', JSON.stringify(await look(p))); await shot(p, `lt-${role}-${who.split(',')[0].replace(/ /g, '-')}-${height}`);
  let tabs = 0; if ((await look(p)).focus !== 'answer box') { for (; tabs < 40 && (await look(p)).focus !== 'answer box'; tabs += 1) await p.keyboard.press('Tab'); }
  await p.keyboard.type('9', { delay: 40 }); await p.waitForTimeout(700); log(role, who, height, `after ${tabs} Tabs and one key`, JSON.stringify(await look(p)));
  if (height === 768) { await shot(p, `lt-${role}-${who.split(',')[0].replace(/ /g, '-')}-typed`); }
  await c.close();
}
await browser.close(); process.exit(0);
