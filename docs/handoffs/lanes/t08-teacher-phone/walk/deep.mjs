// The states a teacher works in: one class chosen, a thing opened. Each step starts from a fresh Home so one failure stops nothing else.
import { chromium, context, fs, goClassic, goNew, measure, open, settle, slug } from './lib.mjs';
const [view, size, out, half] = process.argv.slice(2); const [w, h] = size.split('x').map(Number); const dir = `${out}/deep-${view}-${size}`; fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ args: ['--no-sandbox'] }); const N = view === 'new';
const Q = 'reset=1&weeklyPath=ok&gradeExport=scale&fullClass=1&p3StartMin=20';
const cls = async (p) => { if (N) { await p.locator('.tn-class__select').selectOption('c-alg2-p3'); await settle(p); } };
const btn = (p, name) => p.locator('.mm-dashboard-content, [role=dialog], main').getByRole('button', { name }).first();
const press = async (p, name) => { await btn(p, name).click(); await settle(p); };
const go = (p, a, b, c) => (N ? goNew(p, a, b) : goClassic(p, c));
const STEPS = {
  'gradebook, a class': async (p) => { await cls(p); await go(p, 'grading', 'Gradebook', 'Grades'); },
  'gradebook, a student\'s details': async (p) => { await cls(p); await go(p, 'grading', 'Gradebook', 'Grades'); await press(p, /^Details/); },
  'class grid': async (p) => { if (!N) throw new Error('new only'); await cls(p); await goNew(p, 'grading', 'Class grid'); },
  'class page': async (p) => { await cls(p); await go(p, 'class', 'Class page', 'Classes'); if (!N) await press(p, /Algebra II — Period 3/); },
  'attendance': async (p) => { await cls(p); await go(p, 'class', 'Attendance', 'Attendance History'); },
  'to review, a class': async (p) => { await cls(p); await go(p, 'grading', 'To review', 'Action Center'); },
  'mastery, a class': async (p) => { await cls(p); await go(p, 'grading', 'Mastery', 'TEKS & Mastery'); },
  'a student\'s page': async (p) => { await cls(p); await go(p, 'students', 'Students', 'Students'); await press(p, /Adler, Kai|Kai Adler/); },
  'students, a class': async (p) => { await cls(p); await go(p, 'students', 'Students', 'Students'); },
  'points and passes': async (p) => { if (!N) throw new Error('new only'); await cls(p); await goNew(p, 'families', 'Points & passes'); },
  'create and assign, open': async (p) => { await go(p, 'plan', 'Assignments', 'Assignments'); await p.getByText('Create and Assign').first().click(); await settle(p); },
  'library, assign to class': async (p) => { await go(p, 'plan', 'Library', 'Library'); await press(p, 'Assign to class'); },
  'assignments, a lesson\'s menu': async (p) => { await go(p, 'plan', 'Assignments', 'Assignments'); await press(p, /^More actions for/); },
  'files, one lesson': async (p) => { await cls(p); await go(p, 'teams', 'Files (CSV)', 'Grade Export'); },
  'live room': async (p) => { await press(p, N ? 'Live room' : /Live (room|view)/); },
  'home, a student opened': async (p) => { await p.locator('main, .mm-dashboard-content').getByRole('button', { name: /Casey Brooks/ }).first().click(); await settle(p); },
  'conduct': async (p) => { await cls(p); await go(p, 'class', 'Conduct', 'Discipline Tracker'); },
};
const names = Object.keys(STEPS).filter((_, i) => half === undefined || i % 2 === Number(half)); const rows = [];
for (const name of names) {
  const c = await context(browser, view, w, h); const row = { view, size, screen: name };
  try { const p = await open(c, Q); const y0 = 0; await STEPS[name](p); row.scrolledTo = await p.evaluate(() => Math.round(scrollY)); await p.screenshot({ path: `${dir}/${slug(name)}.png` }); Object.assign(row, await measure(p));
    if (!await p.getByRole('dialog').count()) { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${dir}/${slug(name)}-long.png`, fullPage: true, clip: { x: 0, y: 0, width: w, height: Math.min(h * 4, Math.ceil(row.screens * h)) } }); }
  } catch (e) { row.error = e.message.split('\n').slice(0, 2).join(' ').slice(0, 220); const p = c.pages()[0]; await p?.screenshot({ path: `${dir}/${slug(name)}-ERR.png` }).catch(() => {}); }
  rows.push(row); console.log(JSON.stringify(row)); await c.close();
}
fs.writeFileSync(`${out}/deep-${view}-${size}-${half}.json`, JSON.stringify(rows, null, 1)); await browser.close();
