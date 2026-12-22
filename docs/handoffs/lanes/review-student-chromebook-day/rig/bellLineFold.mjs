// BELL-OFFLINE-ANSWER-WORDS: does the line above the question push the answer box or its controls below the fold at 1366 by 768?
//   node bellLineFold.mjs warmup|dol     (seeds its own school). The same page is measured with the line, then with the line hidden.
import { device, tab, enter, at, log, browser, shot } from './work.mjs'; import { seed } from './seed.mjs';
const role = process.argv[2]; await seed(role === 'dol' ? 'questions=real&p3StartMin=30&p3EndMin=14' : 'questions=real&p3StartMin=0');
for (const [id, who] of [['910007', 'no supports'], ['910005', 'large text']]) {
  const c = await device(); const p = await tab(c); await enter(p, id, at(role, 1)); await p.waitForTimeout(6000);
  const measure = (hide) => p.evaluate((off) => {
    const line = [...document.querySelectorAll('div,span')].filter((e) => /^\s*If you are offline when time ends/.test(e.textContent) && e.children.length === 0)[0]; if (!line) return 'no line'; line.style.display = off ? 'none' : ''; scrollTo(0, 0);
    const box = document.querySelector('.mathmaster-question-stage math-field').getBoundingClientRect(); const submit = [...document.querySelectorAll('button')].find((b) => /^Submit/.test(b.innerText.trim())); const bar = submit.closest('[class*="action"],[class*="bar"]')?.getBoundingClientRect();
    const covers = [...Array(40)].map((_, i) => 768 - i * 10).filter((y) => { const e = document.elementFromPoint(683, y - 1); return e && getComputedStyle(e.closest('[class*="bar"]') || e).position !== 'static' && e.closest('.mathmaster-question-stage')?.contains(e); });
    return { boxTop: Math.round(box.top), boxBottom: Math.round(box.bottom), barTop: bar ? Math.round(bar.top) : null, page: document.documentElement.scrollHeight };
  }, hide);
  log(role, who, 'with the line', JSON.stringify(await measure(false))); await shot(p, `fold-${role}-${id}-with`);
  log(role, who, 'without', JSON.stringify(await measure(true))); await shot(p, `fold-${role}-${id}-without`); await c.close();
}
await browser.close(); process.exit(0);
