import fs from 'node:fs';
const RIG = `${process.env.RIG_DIR}`;
export const { chromium } = await import(`${RIG}/engine.mjs`);
const tree = process.env.RIG_SCHOOL_TREE;
export const { newSchoolContext } = await import(`${tree}/tests/browser/teacherWorkflow/schoolClock.mjs`);
export const ORIGIN = process.env.ORIGIN || 'http://127.0.0.1:5420';
export const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html`;
export const KEY = 'mathmaster:newTeacherView:harness-teacher-uid';
export const context = async (browser, view, width, height, more = {}) => {
  const c = await newSchoolContext(browser, { viewport: { width, height }, hasTouch: width < 1100, isMobile: width < 1100, deviceScaleFactor: 1, ...more });
  if (view === 'new') await c.addInitScript((k) => { try { localStorage.setItem(k, 'on'); } catch {} }, KEY);
  return c;
};
export const settle = async (page, max = 12000) => {
  const began = Date.now(); let last = ''; let since = Date.now();
  while (Date.now() - began < max) {
    const t = await page.evaluate(() => document.body.innerText);
    if (t !== last) { last = t; since = Date.now(); } else if (Date.now() - since > 700 && !/Loading|Opening…/.test(t)) break;
    await page.waitForTimeout(150);
  }
};
export const open = async (c, query) => {
  const page = await c.newPage(); page.setDefaultTimeout(9000);
  await page.goto(`${PAGE}?${query}`, { timeout: 40000 });
  await page.getByRole('heading', { name: /^Good (morning|afternoon|evening)/ }).first().waitFor({ timeout: 30000 });
  await settle(page); return page;
};
// What a thumb meets, on the page as it stands.
export const measure = (page) => page.evaluate(() => {
  const vw = document.documentElement.clientWidth; const vh = innerHeight;
  const seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getClientRects().length;
  const name = (e) => `${e.tagName.toLowerCase()}:${(e.getAttribute('aria-label') || e.innerText || e.placeholder || e.type || '').replace(/\s+/g, ' ').trim().slice(0, 40)}`;
  const root = document.querySelector('[role=dialog]') || document.querySelector('.mm-dashboard-content') || document.body;
  const all = [...root.querySelectorAll('button,a[href],input,select,textarea,summary,[role=button],[role=tab],[role=radio],[role=checkbox]')].filter(seen);
  const hit = (e) => { let b = e.getBoundingClientRect(); const l = e.closest('label') || (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`)); if (l && /checkbox|radio/.test(e.type)) { const k = l.getBoundingClientRect(); b = { width: Math.max(b.width, k.width), height: Math.max(b.height, k.height) }; } return b; };
  const small = all.filter((e) => { const b = hit(e); return Math.min(b.width, b.height) < 32; });
  const under44 = all.filter((e) => { const b = hit(e); return Math.min(b.width, b.height) < 44; });
  // Boxes that slide sideways, and the controls whose place is past the edge until they are slid.
  const slides = [...root.querySelectorAll('*')].filter((e) => seen(e) && e.scrollWidth - e.clientWidth > 4 && /auto|scroll/.test(getComputedStyle(e).overflowX)).map((e) => {
    const box = e.getBoundingClientRect(); const edge = Math.min(box.right, vw);
    const heads = [...(e.querySelector('table')?.querySelectorAll('thead th') || [])]; const off = (n) => n.getBoundingClientRect().right > edge + 2;
    return { what: e.getAttribute('aria-label') || e.className?.toString().slice(0, 40) || e.tagName.toLowerCase(), shows: Math.round(e.clientWidth), of: e.scrollWidth, cols: heads.length, colsOff: heads.filter(off).map((h) => h.innerText.trim().slice(0, 24)), controlsOff: [...new Set([...e.querySelectorAll('button,input,select,a[href]')].filter((n) => seen(n) && off(n)).map(name))].slice(0, 5), hint: /gradient/.test(getComputedStyle(e).backgroundImage) };
  }).slice(0, 8);
  const cut = [...root.querySelectorAll('*')].filter((e) => seen(e) && !e.children.length && e.innerText?.trim() && e.scrollWidth - e.clientWidth > 3 && e.clientWidth > 0 && getComputedStyle(e).overflowX !== 'visible').map((e) => e.innerText.trim().slice(0, 50));
  const past = all.filter((e) => { const b = e.getBoundingClientRect(); return b.right > vw + 2 || b.left < -2; }).length;
  const fixed = [...document.querySelectorAll('*')].filter((e) => /fixed|sticky/.test(getComputedStyle(e).position) && seen(e)).map((e) => { const b = e.getBoundingClientRect(); return [name(e).slice(0, 26), Math.round(b.top), Math.round(b.height), Math.round(b.width)]; }).filter((x) => x[2] > 20 && x[3] > 100).slice(0, 5);
  const tinyText = [...root.querySelectorAll('*')].filter((e) => seen(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).length;
  const heights = {}; 
  return { screens: +(document.documentElement.scrollHeight / vh).toFixed(1), sideways: document.documentElement.scrollWidth - vw, contentTop: Math.round(root.getBoundingClientRect().top + scrollY), contentWidth: Math.round(root.getBoundingClientRect().width), controls: all.length, small: small.length, smallNames: [...new Set(small.map((e) => { const b = hit(e); return `${name(e)} ${Math.round(b.width)}x${Math.round(b.height)}`; }))].slice(0, 6), under44: under44.length, slides, cut: cut.length, cutNames: [...new Set(cut)].slice(0, 4), past, fixed, tinyText, h: (root.querySelector('h1,h2,h3')?.innerText || '').slice(0, 50) };
});
export const NEW = [['home', 'Home'], ['class', 'Class page'], ['class', 'Attendance'], ['class', 'Conduct'], ['class', 'Live Challenge'], ['grading', 'Gradebook'], ['grading', 'Class grid'], ['grading', 'To review'], ['grading', 'Tests'], ['grading', 'Mastery'], ['grading', 'Readiness'], ['teams', 'Sync'], ['teams', 'Differences'], ['teams', 'Routes & make-ups'], ['teams', 'Outlook'], ['teams', 'TEAMS gradebook'], ['teams', 'Files (CSV)'], ['families', 'Contact'], ['families', 'Failure notices'], ['families', 'Points & passes'], ['students', 'Students'], ['plan', 'Assignments'], ['plan', 'Library'], ['plan', 'Weekly Path'], ['plan', 'Pacing'], ['setup', 'Schedule'], ['setup', 'Class settings'], ['setup', 'Accounts'], ['setup', 'Google Classroom'], ['setup', 'Math Tools'], ['setup', 'Path Simulator'], ['setup', 'Demo']];
export const goNew = async (page, place, tab) => {
  await page.locator(`nav[aria-label="Teacher places"] button[data-place="${place}"]`).first().evaluate((b) => b.click());
  const t = page.locator('.tn-tabs').getByRole('button', { name: tab, exact: true });
  if (place !== 'home' && place !== 'students') { await t.waitFor({ state: 'attached' }); await t.evaluate((b) => b.click()); }
  await settle(page);
};
export const classicTabs = (page) => page.locator('nav[aria-label="Teacher dashboard navigation"] button[title]').evaluateAll((a) => a.map((b) => b.title).filter((t) => !/sidebar/.test(t)));
export const goClassic = async (page, title) => { await page.locator(`nav[aria-label="Teacher dashboard navigation"] button[title="${title}"]`).evaluate((b) => b.click()); await settle(page); };
export const slug = (s) => s.replace(/\W+/g, '-').toLowerCase();
export { fs };
