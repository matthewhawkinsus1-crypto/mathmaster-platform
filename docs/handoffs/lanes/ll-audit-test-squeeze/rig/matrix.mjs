// What a student can see and reach, per device case. node matrix.mjs <sat|own|lesson> <build,build> <firstStudent>
import fs from 'node:fs'; import { LAUNCH, PANEL, launch, openLesson, openTest, student } from './lib.mjs';
const [, , surface, builds = 'main,p12', first = '920001'] = process.argv; const out = `${process.env.S}/shots/${surface}`; fs.mkdirSync(out, { recursive: true });
export const CASES = [['Chromebook', 1366, 768], ['1024 wide', 1024, 768], ['upright tablet', 768, 1024], ['phone', 390, 844], ['zoom 125%', 1093, 614], ['zoom 150%', 911, 512], ['zoom 175%', 781, 439]];
const TEXT = (process.env.TEXT || '1,1.5,2').split(',').map(Number);
const SHEET = '[data-reference-sheet]';
const read = (p) => p.evaluate(async (surface) => {
  const wait = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const col = document.querySelector('[data-secure-question-column]') || document.querySelector('.mathmaster-question-stage') || document.querySelector('main'); const was = col.inert; col.inert = false;
  const panel = document.querySelector('[data-exam-tool-panel],[data-reference-sheet]'); const find = (re) => { const w = document.createTreeWalker(col, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (re.test(w.currentNode.data)) return w.currentNode; };
  const words = (node) => { const o = []; if (!node) return o; for (const m of node.data.matchAll(/\S+/g)) { const r = document.createRange(); r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length); o.push([r, node.parentElement]); } return o; };
  const task = words(find(/The table shows how far/)); const nums = ['1.5', '18.7', '2.25', '29.3', '3.5', '44.8', '4.75', '61.6'].map((t) => words(find(new RegExp(`^\\s*${t.replace('.', '\\.')}\\s*$`)))[0]).filter(Boolean);
  const answer = [...col.querySelectorAll('math-field, input:not([type=hidden])')].filter((n) => n.getBoundingClientRect().width > 20)[0]; const button = (re) => [...document.querySelectorAll('button')].find((b) => re.test(b.innerText.trim()) && b.checkVisibility());
  const seen = (el, box) => { const r = box.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; if (!r.width || x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false; const t = document.elementFromPoint(x, y); return Boolean(t && (el.contains(t) || t.contains(el) && !t.closest('[data-exam-tool-panel],[data-reference-sheet]') || el.shadowRoot?.contains(t))); };
  const T = { task: task.map(([r, e]) => () => seen(e, r)), data: nums.map(([r, e]) => () => seen(e, r)), answer: answer ? [() => seen(answer, answer)] : [], next: [button(surface === 'lesson' ? /^Submit/ : /^Next/)].filter(Boolean).map((b) => () => seen(b, b)), review: [button(/^Review and submit/)].filter(Boolean).map((b) => () => seen(b, b)), clock: [...document.querySelectorAll('[data-secure-exam-header] *')].filter((n) => !n.children.length && /\d+:\d\d/.test(n.textContent)).slice(0, 1).map((n) => () => seen(n, n)) };
  const pct = (list) => (list.length ? Math.round(100 * list.filter((f) => f()).length / list.length) : null); const home = scrollY; const at = () => Object.fromEntries(Object.entries(T).map(([k, l]) => [k, pct(l)]));
  const now = at(); const best = { ...now }; let together = 0; const max = document.documentElement.scrollHeight - innerHeight; const both = (s) => Math.min(s.task ?? 0, s.data ?? 0, s.answer ?? 0); const got = Object.fromEntries(Object.entries(T).map(([k, l]) => [k, l.map((f) => f())]));
  for (let y = 0; ; y += Math.round(innerHeight / 5)) { scrollTo({ top: Math.min(y, max), behavior: 'instant' }); await wait(); together = Math.max(together, both(at())); for (const [k, l] of Object.entries(T)) l.forEach((f, i) => { got[k][i] ||= f(); }); if (y >= max) break; }
  for (const k of Object.keys(T)) best[k] = T[k].length ? Math.round(100 * got[k].filter(Boolean).length / got[k].length) : null; scrollTo({ top: home, behavior: 'instant' }); await wait(); col.inert = was;
  const lines = new Set(task.map(([r]) => Math.round(r.getBoundingClientRect().top / 4))).size; const q = task.length ? task[0][1].getBoundingClientRect() : null; const pr = panel?.getBoundingClientRect();
  const open = [...document.querySelectorAll('[data-exam-tool-panel],[data-reference-sheet],[data-graphing-calculator]')].map((n) => n.dataset.examToolPanel || (n.dataset.referenceSheet ? `reference ${n.dataset.referenceSheet}` : `calculator ${n.dataset.graphingCalculator}`));
  return { open: [...new Set(open)], text: Number(document.documentElement.style.getPropertyValue('--mm-text-scale')), now, best, together, promptWidth: q && Math.round(q.width), wordsPerLine: +(task.length / Math.max(1, lines)).toFixed(1), panel: pr && [pr.left, pr.top, pr.right, pr.bottom].map(Math.round), inert: was, sideways: document.documentElement.scrollWidth - innerWidth };
}, surface);
const rows = [];
await Promise.all(TEXT.map(async (text, ti) => { const browser = await launch(text);
  await Promise.all(builds.split(',').map(async (build, bi) => { const id = Number(first) + ti * 2 + bi; const tag = `${build}-t${text * 100}`;
    let p; try { p = await student(browser, build, id, { deviceScaleFactor: 2 });
      if (surface === 'lesson') { await openLesson(p); await p.getByText('The table shows how far').first().waitFor({ timeout: 20000 }); } else await openTest(p, surface === 'own');
      const buttons = surface === 'lesson' ? { sheet: p.getByRole('button', { name: /References|Reference sheet/ }).first(), calc: p.getByRole('button', { name: /graphing calculator/i }).first() } : { calc: p.locator(LAUNCH.calc), sheet: p.locator(LAUNCH.sheet) };
      const panels = surface === 'lesson' ? { sheet: SHEET, calc: '[data-graphing-calculator]' } : PANEL; const tools = surface === 'own' ? ['calc'] : ['calc', 'sheet'];
      const set = async (t, want) => { if ((await p.locator(panels[t]).count() > 0) !== want) { if (!await buttons[t].count()) await p.getByRole('button', { name: /More$/ }).last().click(); await buttons[t].evaluate((b) => b.click(), null, { timeout: 5000 }); await p.waitForTimeout(350); } };
      for (const [name, width, height] of CASES) { await p.setViewportSize({ width, height }); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
        for (const [what, want] of [['none', []], ...tools.map((t) => [t, [t]]), ...(tools.length > 1 ? [['both', tools]] : [])]) { for (const t of tools) if (!want.includes(t)) await set(t, false); for (const t of want) await set(t, true);
          await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(250); const file = `${tag}-${width}x${height}-${what}.png`; await p.screenshot({ path: `${out}/${file}` }); rows.push({ surface, build, text, case: name, size: `${width}x${height}`, what, ...(await read(p)), file }); }
        for (const t of tools) await set(t, false); }
      if (p.problems.length) console.log(tag, 'page errors', p.problems);
    } catch (e) { console.log(`${tag} STOPPED ${e.message.split('\n')[0]}`); await p?.screenshot({ path: `${out}/${tag}-STOPPED.png` }); } }));
  await browser.close(); }));
fs.writeFileSync(`${process.env.S}/shots/${surface}-${builds.replace(/,/g, '_')}${process.env.PART || ''}.json`, JSON.stringify(rows)); console.log(`${surface}: ${rows.length} cells`);
