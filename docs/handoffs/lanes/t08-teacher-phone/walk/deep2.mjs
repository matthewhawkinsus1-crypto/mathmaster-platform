// The making of a lesson, the live tools, linked TEAMS, and what a keyboard covers. A keyboard is stood in for by a shorter window (844 -> 508, 740 -> 440).
import { chromium, context, fs, goNew, measure, open, settle, slug } from './lib.mjs';
const [size, out, half] = process.argv.slice(2); const [w, h] = size.split('x').map(Number); const dir = `${out}/deep-new-${size}`; fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const Q = 'reset=1&weeklyPath=ok&gradeExport=scale&fullClass=1&p3StartMin=20'; const KB = h > 800 ? 336 : 300;
const main = (p) => p.locator('.mm-dashboard-content'); const box = (p) => p.getByRole('dialog').last();
const press = async (l, name) => { await l.getByRole('button', { name }).first().click(); await settle(l.page()); };
const kb = async (p, field) => { await field.click(); await p.setViewportSize({ width: w, height: h - KB }); await p.waitForTimeout(400); await field.evaluate((e) => e.scrollIntoView({ block: 'nearest' }));
  return field.evaluate((e) => { const b = e.getBoundingClientRect(); const at = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); const bars = [...document.querySelectorAll('*')].filter((n) => /fixed|sticky/.test(getComputedStyle(n).position) && n.checkVisibility()).map((n) => n.getBoundingClientRect()).filter((r) => r.width > 250 && r.height > 20 && r.bottom > 0 && r.top < innerHeight); return { boxTop: Math.round(b.top), boxBottom: Math.round(b.bottom), window: innerHeight, covered: !(at === e || e.contains(at) || at?.contains(e) && at.tagName === 'LABEL'), roomLeft: Math.round(innerHeight - bars.reduce((s, r) => s + Math.min(r.bottom, innerHeight) - Math.max(r.top, 0), 0)) }; }); };
const STEPS = {
  'assign, the dates': [Q, async (p) => { await goNew(p, 'plan', 'Library'); await press(main(p), 'Assign to class'); }],
  'assign, preflight': ['reset=1&weeklyPath=ok', async (p) => { await goNew(p, 'plan', 'Library'); await press(main(p), 'Assign to class'); await main(p).getByRole('checkbox', { name: /Period 1/ }).first().check(); await press(main(p), 'Save Dates'); await p.waitForTimeout(2500); }],
  'lesson, edit': [Q, async (p) => { await goNew(p, 'plan', 'Assignments'); await press(main(p), /^More actions for/); await p.getByRole('menuitem', { name: /Edit/ }).first().click(); await settle(p); }],
  'lesson, print': [Q, async (p) => { await goNew(p, 'plan', 'Assignments'); await press(main(p), /^More actions for/); await p.getByRole('menuitem', { name: /Print/ }).first().click(); await settle(p); }],
  'keyboard, conduct find': [Q, async (p) => { await goNew(p, 'class', 'Conduct'); return kb(p, main(p).getByPlaceholder('Find a student…')); }],
  'keyboard, record a contact': [Q, async (p) => { await goNew(p, 'families', 'Contact'); return kb(p, main(p).locator('textarea').first()); }],
  'keyboard, attendance reason': [Q, async (p) => { await p.locator('.tn-class__select').selectOption('c-alg2-p3'); await goNew(p, 'class', 'Attendance'); return kb(p, main(p).locator('input:not([type=date]),textarea').first()); }],
  'keyboard, points': [Q, async (p) => { await press(main(p), '+ Points'); const f = box(p).locator('input,textarea').last(); return kb(p, f); }],
  'award points': [Q, async (p) => { await press(main(p), /\+ Points|Points/); }],
  'find': [Q, async (p) => { await p.locator('.tn-find').click(); await settle(p); await box(p).locator('input').first().fill('adler'); await settle(p); }],
  'gradebook, override': [Q, async (p) => { await p.locator('.tn-class__select').selectOption('c-alg2-p3'); await goNew(p, 'grading', 'Gradebook'); await press(main(p), /^Details/); const more = main(p).getByRole('button', { name: /override|Change grade|Adjust/i }).first(); await more.click(); await settle(p); }],
  'live room, a student': [Q, async (p) => { await press(main(p), 'Live room'); await main(p).getByRole('button', { name: /Adler/ }).first().click(); await settle(p); }],
  'live challenge, foot': [Q, async (p) => { await goNew(p, 'class', 'Live Challenge'); await p.evaluate(() => scrollTo(0, 1e6)); await settle(p); }],
  'teams linked, differences': ['reset=1&teamsGrades=1&teamsSync=1', async (p) => { await goNew(p, 'teams', 'Differences'); }],
  'teams linked, gradebook': ['reset=1&teamsGrades=1&teamsSync=1', async (p) => { await goNew(p, 'teams', 'TEAMS gradebook'); }],
  'math tool': [Q, async (p) => { await goNew(p, 'setup', 'Math Tools'); await press(main(p), 'Regression Calculator'); }],
};
const rows = []; for (const name of Object.keys(STEPS).filter((_, i) => i % 3 === Number(half))) {
  const c = await context(browser, 'new', w, h); const row = { view: 'new', size, screen: name };
  try { const p = await open(c, STEPS[name][0]); row.keyboard = await STEPS[name][1](p) || undefined; row.scrolledTo = await p.evaluate(() => Math.round(scrollY)); await p.screenshot({ path: `${dir}/x-${slug(name)}.png` }); Object.assign(row, await measure(p)); if (row.keyboard) console.log('KEYBOARD', name, JSON.stringify(row.keyboard)); }
  catch (e) { row.error = e.message.split('\n').slice(0, 2).join(' ').slice(0, 200); await c.pages()[0]?.screenshot({ path: `${dir}/x-${slug(name)}-ERR.png` }).catch(() => {}); }
  rows.push(row); console.log(JSON.stringify(row)); await c.close();
}
fs.writeFileSync(`${out}/deep2-${size}-${half}.json`, JSON.stringify(rows, null, 1)); await browser.close();
