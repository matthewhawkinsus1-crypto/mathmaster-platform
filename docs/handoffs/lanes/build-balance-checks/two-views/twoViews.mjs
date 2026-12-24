// The Balance on each screen a TEACHER meets it on, in the classic view and the new one, switch on, 1366 by 768, against
// the made-up test school. It reads what the screen says and how each part of the tool is drawn, and lists every difference.
import { mkdirSync, writeFileSync } from 'node:fs';
import { newSchoolContext } from '/tmp/claude-0/s/915640444664/scratchpad/base/tests/browser/teacherWorkflow/schoolClock.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const OUT = process.env.TV_OUT; mkdirSync(OUT, { recursive: true });
const PAGE = 'http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html?reset=1&inspector=1';
const KEY = 'mathmaster:newTeacherView:harness-teacher-uid';
const only = process.env.TV_ONLY?.split(',');
const lesson = (role) => JSON.stringify({ schemaVersion: 5,
  assignment: { title: 'Equations on the scale', courseId: 'algebra1', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
  sections: [{ id: 'one', role, title: 'Section', questions: [{ questionId: 'eq-1', dok: 2, alignments: [{ framework: 'teks', code: 'A.5A', role: 'primary', evidenceLevel: 'assessed' }], studentActions: ['solveAlgebraically'], equation: '5x - 3 = 2x + 9', prompt: 'Solve.', balanceScale: { equation: '5x - 3 = 2x + 9', prompt: 'Solve it on the scale.' } }] }] });
const press = (locator) => locator.first().evaluate((element) => element.click());
const goClassic = async (page, title) => { await press(page.locator('nav[aria-label="Teacher dashboard navigation"]').locator(`button[title="${title}"]`)); await page.waitForTimeout(900); };
const goNew = async (page, place, tab) => { await press(page.locator(`nav[aria-label="Teacher places"] button[data-place="${place}"]`)); await page.waitForTimeout(600); if (tab) await page.locator('.tn-tabs').getByRole('button', { name: tab, exact: true }).click(); await page.waitForTimeout(900); };
const go = (page, view, title, place, tab) => (view === 'new' ? goNew(page, place, tab) : goClassic(page, title));
const importLesson = async (page, view, role) => {
  await go(page, view, 'Assignments', 'plan', 'Assignments');
  const creator = page.locator('summary', { hasText: 'Create and Assign' }).first(); await creator.waitFor({ timeout: 30_000 });
  if (!(await creator.evaluate((s) => s.parentElement.open))) await press(creator);
  await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: 'lesson.json', mimeType: 'application/json', buffer: Buffer.from(lesson(role)) });
};
const TOOL = '.mm-balance-scale';
// Each: opens one screen and returns the selector of the part to read.
const SCREENS = {
  async 'tools-lab'(page, view) {
    await go(page, view, 'Math Tools Lab', 'setup', 'Math Tools');
    const close = page.getByRole('button', { name: /Close full screen/ }); if (await close.count()) { await press(close); await page.waitForTimeout(700); }
    await press(page.locator('aside.mm-tools-lab-list').getByRole('button', { name: 'The Balance', exact: true }));
    await page.locator(TOOL).waitFor({ timeout: 30_000 }); return '.mm-tools-lab-tool'; },
  async 'preflight-refuses-exit-ticket'(page, view) {
    await importLesson(page, view, 'dol'); await page.getByText(/is a Balance item in an Exit Ticket section/).first().waitFor({ timeout: 60_000 });
    return (await page.locator('[aria-label="Lesson pre-flight review"]').count()) ? '[aria-label="Lesson pre-flight review"]' : 'main'; },
  async preflight(page, view) { await importLesson(page, view, 'classwork'); await page.locator('[aria-label="Lesson pre-flight review"]').waitFor({ timeout: 60_000 }); return '[aria-label="Lesson pre-flight review"]'; },
  async 'preflight-preview'(page, view) { await SCREENS.preflight(page, view); await page.locator('[aria-label="Lesson pre-flight review"]').getByRole('button', { name: /Open the student preview/ }).click(); await page.locator(TOOL).waitFor({ timeout: 60_000 }); return '[aria-label="Lesson pre-flight review"]'; },
  async 'student-work'(page, view) {
    await go(page, view, 'Home', 'home');
    if (view === 'new') await page.getByRole('main').getByRole('button', { name: /Val Jensen/ }).first().click();
    else { const tile = page.locator('[data-live-tile="910003"]'); await tile.waitFor({ timeout: 60_000 }); await tile.getByRole('button').first().click(); }
    const drawer = page; await page.locator('li', { hasText: 'Systems of Equations — Lesson 3: Elimination' }).getByRole('button', { name: 'Work' }).first().waitFor({ timeout: 30_000 });
    await drawer.locator('li', { hasText: 'Systems of Equations — Lesson 3: Elimination' }).getByRole('button', { name: 'Work' }).click();
    await page.getByRole('button', { name: 'Inspect Response / Override Grade' }).first().waitFor({ timeout: 60_000 });
    await page.evaluate(() => { document.querySelectorAll('article').forEach((a) => { if (/Question 3 /.test(a.textContent)) a.setAttribute('data-tv', 'work'); }); });
    return '[data-tv="work"]'; },
  async 'inspector'(page, view) { await SCREENS['student-work'](page, view); await page.locator('[data-tv="work"]').getByRole('button', { name: 'Inspect Response / Override Grade' }).click(); await page.locator('[data-response-inspector] [data-inspector-field-view]').waitFor({ timeout: 60_000 }); return '[data-response-inspector]'; },
  async 'edit-questions'(page, view) {
    await go(page, view, 'Assignments', 'plan', 'Assignments');
    const card = page.locator('[data-assignment-card="a-today"], [id*="a-today"]').first(); await card.waitFor({ timeout: 30_000 });
    await card.locator('button[aria-haspopup="menu"]').first().click(); await page.getByRole('menuitem', { name: /Edit Questions/ }).or(page.getByRole('button', { name: /Repair Center \/ Edit Questions/ })).first().click();
    const said = []; for (let n = 0; n < 40 && !(await page.locator('section[aria-label="Edit assignment questions"]').count()); n += 1) { said.push(...await page.evaluate(() => document.body.innerText.split('\n').filter((l) => /could not|cannot|Loading/i.test(l)))); await page.waitForTimeout(500); }
    if (!(await page.locator('section[aria-label="Edit assignment questions"]').count())) throw new Error(`no editor; the page said: ${JSON.stringify([...new Set(said)].filter(Boolean))}`);
    await page.waitForTimeout(1500); return 'section[aria-label="Edit assignment questions"]'; },
  async 'view-as-student'(page, view) {
    await go(page, view, 'Assignments', 'plan', 'Assignments');
    const card = page.locator('[data-assignment-card="a-today"], [id*="a-today"]').first(); await card.waitFor({ timeout: 30_000 });
    await card.locator('button[aria-haspopup="menu"]').first().click(); await page.getByText('View as Student', { exact: true }).first().click(); await page.waitForTimeout(3000);
    for (let n = 0; n < 7 && !(await page.locator(TOOL).count()); n += 1) { await press(page.getByRole('button', { name: /^Next/ })); await page.waitForTimeout(1500); }
    await page.locator(TOOL).waitFor({ timeout: 10_000 }); return 'body'; },
};
const read = (page, selector) => page.locator(selector).first().evaluate((root) => {
  const tool = root.matches('.mm-balance-scale') ? root : root.querySelector('.mm-balance-scale');
  const parts = {};
  const PROPS = ['color', 'background-color', 'border-top-color', 'border-top-width', 'border-top-left-radius', 'font-size', 'font-weight', 'font-family', 'text-align', 'padding-top', 'padding-left', 'line-height', 'fill', 'stroke', 'text-transform', 'letter-spacing', 'cursor', 'display'];
  const all = tool ? [tool, ...tool.querySelectorAll('*')] : [root, ...root.querySelectorAll('*')].slice(0, 1500);
  all.forEach((el, i) => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); parts[`${i} ${el.tagName.toLowerCase()} "${(el.textContent || '').trim().slice(0, 24)}"`] = [...PROPS.map((p) => `${p}:${s.getPropertyValue(p)}`), `w:${Math.round(r.width)}`, `h:${Math.round(r.height)}`]; });
  return { tool: Boolean(tool), text: root.innerText.replace(/\s+\n/g, '\n'), parts, sideways: document.documentElement.scrollWidth - innerWidth, cut: tool ? [...tool.querySelectorAll('button')].filter((b) => { const e = b.getBoundingClientRect(); for (let q = b.parentElement; q; q = q.parentElement) { if (getComputedStyle(q).overflowX !== 'visible' && e.right > q.getBoundingClientRect().right + 1) return true; } return e.right > innerWidth; }).map((b) => b.textContent.trim()) : [] };
});
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
let stuck = 0, differ = 0;
for (const [name, open] of Object.entries(SCREENS)) {
  if (only && !only.includes(name)) continue;
  const got = {};
  for (const view of ['classic', 'new']) {
    const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
    if (view === 'new') await context.addInitScript((key) => { try { localStorage.setItem(key, 'on'); } catch { /* none */ } }, KEY);
    const page = await context.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(e.message));
    try {
      await page.goto(PAGE, { timeout: 180_000 });
      await page.locator(view === 'new' ? 'nav[aria-label="Teacher places"]' : 'nav[aria-label="Teacher dashboard navigation"]').first().waitFor({ timeout: 180_000 }); await page.waitForTimeout(1500);
      if ((await page.evaluate(() => document.documentElement.dataset.teacherView || 'classic')) !== view) throw new Error('not in the view asked for');
      const selector = await open(page, view); await page.waitForTimeout(1500);
      got[view] = await read(page, selector); await page.locator(selector).first().scrollIntoViewIfNeeded(); await page.screenshot({ path: `${OUT}/${name}-${view}.png` });
      if (got[view].tool) { await page.locator(TOOL).first().evaluate((e) => e.scrollIntoView({ block: 'start' })); await page.screenshot({ path: `${OUT}/${name}-${view}-tool.png` }); }
      console.log(`opened ${name}, ${view}: tool ${got[view].tool}, page errors ${errors.length}, sideways ${got[view].sideways}, buttons cut off ${JSON.stringify(got[view].cut)}`);
    } catch (error) { stuck += 1; console.log(`STUCK ${name}, ${view}: ${String(error.message).split('\n').slice(0, 3).join(' | ')}`); await page.screenshot({ path: `${OUT}/${name}-${view}-STUCK.png` }).catch(() => {}); }
    await context.close();
  }
  if (!got.classic || !got.new) continue;
  const words = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean); const [a, b] = [words(got.classic.text), words(got.new.text)];
  const lost = a.filter((l) => !b.includes(l)), gained = b.filter((l) => !a.includes(l));
  const [pa, pb] = [Object.entries(got.classic.parts), Object.entries(got.new.parts)]; const drawn = [];
  if (pa.length !== pb.length) drawn.push(`${pa.length} parts against ${pb.length}`);
  else pa.forEach(([k, v], i) => { const d = v.filter((x, n) => x !== pb[i][1][n]); if (d.length) drawn.push(`${k}: ${d.map((x) => `${x} -> ${pb[i][1][v.indexOf(x)]}`).join('; ')}`); });
  differ += (lost.length || gained.length || drawn.length) ? 1 : 0;
  console.log(`${name}: words only in classic ${JSON.stringify(lost.slice(0, 12))}, only in new ${JSON.stringify(gained.slice(0, 12))}; ${drawn.length} parts drawn differently`); drawn.slice(0, 12).forEach((d) => console.log(`   ${d.slice(0, 260)}`));
  writeFileSync(`${OUT}/${name}.json`, JSON.stringify({ got, drawn }, null, 1));
}
await browser.close(); console.log(`screens that differ: ${differ}; stuck: ${stuck}`); process.exit(stuck ? 1 : 0);
