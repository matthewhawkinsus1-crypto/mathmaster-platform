/*
 * THE WALK, ONE ENGINE AT ONE SIZE.  ENGINE=chromium|firefox|webkit SIZE=1366x768 node walk.mjs [parts regexp] [out folder]
 * Demo school (fake Firebase modules, so no real sign-in here; signin.mjs is that), its own production build, served
 * at ORIGIN. Each step writes: did it work, what it saw, page errors, a picture, and where every control stood.
 * differences.mjs then lists only what differs from the Chromium control. A step that fails never stops the next part.
 */
import fs from 'node:fs';
import { chromium, engineName } from './engine.mjs';
import { schoolTree, work } from './where.mjs';
const { newSchoolContext } = await import(`${schoolTree}/tests/browser/teacherWorkflow/schoolClock.mjs`);
const size = process.env.SIZE || '1366x768'; const [width, height] = size.split('x').map(Number); const phone = width < 500;
const [only = '.', outRoot = `${work}/walk`] = process.argv.slice(2); const out = `${outRoot}/${engineName}/${size}`; fs.mkdirSync(out, { recursive: true });
const ORIGIN = process.env.ORIGIN || 'http://127.0.0.1:5420'; const PAGE = '/tests/browser/teacherWorkflow/index.html';
const DEMO = 'fullClass=1&demo=1&questions=systems'; const REAL = 'questions=real';
// TWO SCHOOLS. The demo school's own files hold a lesson the walk was written round; main's made-up school does not, so there the same steps use main's lessons.
const DEMO_SCHOOL = fs.existsSync(`${schoolTree}/tests/browser/teacherWorkflow/demoSchoolLessons.js`);
const LESSON = DEMO_SCHOOL ? 'Two-Step Equations on the Balance' : 'Systems of Equations — Lesson 3: Elimination';
const LESSON_MENU = new RegExp(`More actions for ${DEMO_SCHOOL ? 'Two-Step Equations on' : 'Systems of Equations — Lesson 3'}`);
const browser = await chromium.launch({ args: ['--no-sandbox'] }); const rows = []; let part = '';
const context = (options = {}) => newSchoolContext(browser, { viewport: { width, height }, hasTouch: width < 1100, ...options });
const quiet = (page, ms = 500) => page.waitForTimeout(ms);
const open = async (c, query, at = PAGE) => {
  const page = await c.newPage(); page.setDefaultTimeout(9000); page.problems = [];
  page.on('pageerror', (e) => page.problems.push(`page error: ${e.message.slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_|404/.test(m.text())) page.problems.push(`console: ${m.text().slice(0, 200)}`); });
  // The demo school makes its data before it draws: about 6 s in Chromium, 8 to 9 s in Firefox, which counts that as loading.
  await page.goto(`${ORIGIN}${at}?${query}`, { timeout: 25000 }); await page.waitForFunction(() => document.body.innerText.length > 260, null, { timeout: 25000 }); await quiet(page, 700); return page;
};
const measure = (page) => page.evaluate(() => ({
  sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  controls: [...document.querySelectorAll('button,a[href],input,select,textarea,math-field,canvas,[role=slider]')].filter((e) => e.checkVisibility()).slice(0, 160).map((e) => { const b = e.getBoundingClientRect(); return [`${e.tagName.toLowerCase()}:${(e.getAttribute('aria-label') || e.innerText || e.placeholder || e.type || '').replace(/\s+/g, ' ').trim().slice(0, 50)}`, ...[b.left + scrollX, b.top + scrollY, b.width, b.height].map(Math.round)]; }),
}));
const step = async (page, name, work) => {
  const row = { part, step: name }; const began = Date.now();
  try { const said = await work(); row.ok = said !== false; if (said && said !== true) row.saw = typeof said === 'string' ? said.replace(/\s+/g, ' ').slice(0, 300) : said; } catch (e) { row.ok = false; row.saw = `STOPPED: ${e.message.split('\n')[0].slice(0, 220)}`; }
  row.ms = Date.now() - began; await quiet(page, 350);
  // Server functions the page has asked for that this build has no stand-in for: a visitor to the preview may see something else there.
  row.missing = await page.evaluate(() => [...(window.__mmHarness?.unimplementedCalls || [])].map((c) => (typeof c === 'string' ? c : c.name || JSON.stringify(c)))).catch(() => []);
  row.problems = page.problems?.splice(0) || []; row.picture = `${part}-${name}`.replace(/\W+/g, '-').slice(0, 80) + '.png';
  await page.screenshot({ path: `${out}/${row.picture}` }).catch((e) => { row.picture = `no picture: ${e.message.slice(0, 60)}`; });
  row.layout = await measure(page).catch(() => null); rows.push(row); console.log(`${row.ok ? 'ok  ' : 'FAIL'} ${part} / ${name}${row.saw ? `: ${typeof row.saw === 'string' ? row.saw.slice(0, 150) : JSON.stringify(row.saw).slice(0, 220)}` : ''}${row.missing.length ? `  NO STAND-IN: ${[...new Set(row.missing)].join(', ')}` : ''}${row.problems.length ? `  !! ${row.problems[0]}` : ''}`); return row.ok;
};
const words = async (l) => (await l.innerText()).replace(/\s+/g, ' ');
const btn = (l, name, options) => l.getByRole('button', { name, ...options }).first();
const press = (l, name, options) => btn(l, name, options).click({ timeout: 8000 });
const place = async (page, name) => { const b = page.locator('nav, aside').getByRole('button', { name: new RegExp(`${name}$`) }).first(); if (!await b.isVisible().catch(() => false)) await press(page, /menu|navigation/i).catch(() => {}); await b.click({ timeout: 8000 }); await quiet(page, 900); };
const toQuestion = async (page, text) => { // a phone shows arrows, not the question menu
  const pick = page.getByLabel('Choose a question').first(); await pick.waitFor({ state: 'attached', timeout: 12000 });
  if (await pick.evaluate((s, wanted) => s.options[s.selectedIndex]?.label.includes(wanted), text)) return; // already there: an open exit ticket locks the menu
  if (await pick.isVisible()) await pick.selectOption(await pick.locator('option', { hasText: text }).first().getAttribute('value'));
  else { const [from, to] = await pick.evaluate((s, wanted) => [s.selectedIndex, [...s.options].findIndex((o) => o.label.includes(wanted))], text); for (let i = 0; i < Math.abs(to - from); i += 1) { await press(page, to > from ? 'Next question' : 'Previous question'); await quiet(page, 700); } }
  await quiet(page, 900); };
const download = async (page, work) => { const [d] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }), work()]); const file = `${out}/${d.suggestedFilename()}`; await d.saveAs(file); const bytes = fs.readFileSync(file); return { name: d.suggestedFilename(), bytes: bytes.length, starts: bytes.subarray(0, 4).toString('latin1') }; };
const ink = (page) => page.evaluate(() => [...document.querySelectorAll('canvas')].filter((c) => c.checkVisibility()).map((c) => { try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0 && d[i] + d[i + 1] + d[i + 2] < 500) n += 1; return n; } catch { return -1; } }).reduce((a, b) => Math.max(a, b), 0));
const drag = async (page, from, to, steps = 12) => { await page.mouse.move(...from); await page.mouse.down(); await page.mouse.move(...to, { steps }); await page.mouse.up(); };
const fieldValue = (page, n = 0) => page.locator('math-field').nth(n).evaluate((f) => f.value);

const parts = {
  engine: async (c) => { const page = await open(c, `reset=1&${DEMO}`); await step(page, 'what this engine offers', () => page.evaluate(() => { const type = (t) => { const i = document.createElement('input'); i.type = t; return i.type === t; }; return { fullscreen: Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen), dateBox: type('date'), timeBox: type('time'), dateTimeBox: type('datetime-local'), clipboardRead: Boolean(navigator.clipboard?.readText), clipboardWrite: Boolean(navigator.clipboard?.writeText), audio: typeof (window.AudioContext || window.webkitAudioContext), readAloud: 'speechSynthesis' in window, voices: window.speechSynthesis?.getVoices().length ?? null, idle: 'requestIdleCallback' in window, webgl: Boolean(document.createElement('canvas').getContext('webgl2')), has: CSS.supports('selector(:has(a))'), dvh: CSS.supports('height: 1dvh'), sizing: CSS.supports('field-sizing: content') }; })); },
  teacher: async (c) => {
    const page = await open(c, `reset=1&${DEMO}`);
    await step(page, 'Home', async () => /Good (morning|afternoon|evening)/.test(await words(page.locator('body'))));
    await step(page, 'a class', async () => { await place(page, 'Classes'); return /Period 1/.test(await words(page.locator('main').first())); });
    await step(page, 'Library', async () => { await place(page, 'Library'); await btn(page, 'Assign to class').waitFor({ timeout: 8000 }); });
    await step(page, 'assign: the date and time boxes', async () => {
      await press(page, 'Assign to class'); const box = page.locator('input[type="datetime-local"]').first(); await box.waitFor({ timeout: 8000 }); await box.scrollIntoViewIfNeeded(); await box.fill('2026-12-18T15:30');
      return { boxes: await page.locator('input[type="datetime-local"], input[type="date"], input[type="time"]').evaluateAll((a) => a.map((i) => ({ type: i.type, value: i.value, width: Math.round(i.getBoundingClientRect().width), height: Math.round(i.getBoundingClientRect().height) }))) };
    });
    await step(page, 'assign: to the end', async () => { await page.getByRole('checkbox', { name: /Algebra I — Period 1/ }).first().check({ timeout: 8000 }); await press(page, 'Save Dates'); if (!DEMO_SCHOOL) { const why = page.locator('.mm-toast', { hasText: 'Could not open assignment Preflight' }).first(); await why.waitFor({ timeout: 25000 }); const said = await words(why); await page.screenshot({ path: `${out}/teacher-assign-the-message.png` }); /* on a phone the messages lie over the menu */ for (let i = 0; i < 4 && await btn(page, 'Dismiss notification').isVisible().catch(() => false); i += 1) { await press(page, 'Dismiss notification').catch(() => {}); await quiet(page, 400); } return `main's made-up lesson has no course, and the app says so: ${said}`; } const box = page.getByRole('dialog'); const give = box.getByRole('button', { name: /^(Create & )?Assign$/ }); await box.first().waitFor({ timeout: 25000 }); await quiet(page, 900); for (let i = 0; i < 4 && !await give.isVisible().catch(() => false); i += 1) { await press(box, 'Next', { exact: true }); await quiet(page, 500); } const isCovered = () => give.evaluate((b) => { b.scrollIntoView({ block: 'nearest' }); const q = b.getBoundingClientRect(); const top = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !b.contains(top); }); const covered = await isCovered(); if (covered) { await page.screenshot({ path: `${out}/teacher-assign-button-covered.png` }); for (let i = 0; i < 4 && await isCovered(); i += 1) { await press(page, 'Dismiss notification'); await quiet(page, 400); } } await give.click(); await quiet(page, 2200); const given = /Classes: Algebra I — Period 1/.test((await words(page.locator('body'))).split('Two-Step Equations — Practice')[1] || ''); return given ? `given${covered ? '; a message lay over Create & Assign until it was closed' : ''}` : false; });
    await step(page, 'preview as a student', async () => { await place(page, 'Assignments'); await press(page, LESSON_MENU); await quiet(page, 400); const [seen] = await Promise.all([c.waitForEvent('page', { timeout: 4000 }).catch(() => page), page.getByRole('menuitem', { name: 'View as Student' }).click()]); await quiet(seen, 2500); const said = await words(seen.locator('body')); return /Classwork|student view|preview/i.test(said) ? said.slice(0, 160) : false; });
  },
  grading: async (c) => {
    const page = await open(c, `reset=1&${DEMO_SCHOOL ? DEMO : 'inspector=1&fullClass=1'}`);
    await step(page, 'Students, one student', async () => { await place(page, 'Students'); if (DEMO_SCHOOL) await press(page, /Flores, Finley/); else await page.locator('tr, li').filter({ hasText: '910003' }).getByRole('button').first().click({ timeout: 8000 }); await btn(page, /^Work/).waitFor({ timeout: 10000 }); });
    await step(page, 'the student\'s work', async () => { await page.locator('li, tr, article, div').filter({ hasText: LESSON }).filter({ has: page.getByRole('button', { name: /Work/ }) }).last().getByRole('button', { name: /Work/ }).first().click({ timeout: 8000 }); await btn(page, /Inspect Response/).waitFor({ timeout: 10000 }); });
    await step(page, 'inspect an answer', async () => { await page.locator('article').filter({ hasText: DEMO_SCHOOL ? /Question 2\b/ : /Question 6\b/ }).first().getByRole('button', { name: /Inspect Response/ }).click({ timeout: 8000 }); const d = page.getByRole('dialog').first(); await d.waitFor(); await quiet(page, 1200); return (DEMO_SCHOOL ? /Subtracted 7/ : /Subtract(ed)? 3/).test(await words(d)); });
    await step(page, 'close with Escape', async () => { await page.keyboard.press('Escape'); await quiet(page); return !await page.getByRole('dialog').count(); });
    await step(page, 'export the class again', async () => { await place(page, 'Grade Export'); await press(page, 'All classes', { exact: true }); await quiet(page, 600); await btn(page, 'Download last file').waitFor({ timeout: 10000 }); return download(page, () => press(page, 'Download last file')); });
    for (const [kind, choice] of [['worksheet', /Student Worksheet/], ['answer key', /^Answer Key/]]) await step(page, `print: ${kind}`, async () => { await place(page, 'Assignments'); await press(page, LESSON_MENU); await quiet(page, 400); await page.getByRole('menuitem', { name: 'Print / Answer Key' }).click(); const d = page.getByRole('dialog').first(); await d.getByRole('radio', { name: choice }).check(); const got = await download(page, () => press(d, /^Export/)); await quiet(page, 500); if (await d.isVisible().catch(() => false)) await press(d, 'Cancel').catch(() => page.keyboard.press('Escape')); return got.starts === '%PDF' ? got : `NOT A PDF ${JSON.stringify(got)}`; });
  },
  mathInput: async (c) => {
    const page = await open(c, `reset=1&${REAL}&as=student&studentId=910002`); const first = () => page.locator('math-field').first();
    await step(page, 'open the lesson', async () => { await press(page, 'Continue'); await first().waitFor({ timeout: 12000 }); });
    await step(page, 'the box and its keypad', async () => { await first().click(); await quiet(page, 600); return { keypad: (await page.getByRole('button', { name: /^Insert|^Move the cursor/ }).evaluateAll((a) => a.filter((b) => b.checkVisibility()).map((b) => b.getAttribute('aria-label')))), ownKeyboardUp: await page.evaluate(() => Boolean(window.mathVirtualKeyboard?.visible)) }; });
    await step(page, 'the fraction key, then digits', async () => { await press(page, 'Insert stacked fraction'); await page.keyboard.type('2'); await page.keyboard.press('ArrowDown'); await page.keyboard.type('4'); return fieldValue(page); });
    await step(page, 'reload in the middle of an answer', async () => { await quiet(page, 1500); await page.goto(page.url().replace('reset=1&', '')); await page.waitForFunction(() => document.body.innerText.length > 260, null, { timeout: 25000 }); await press(page, 'Continue'); await first().waitFor({ timeout: 15000 }); await quiet(page, 1200); return `kept: ${await fieldValue(page)}`; });
    await step(page, 'select all, type 3/4 with the slash', async () => { await first().click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Backspace'); await page.keyboard.type('3/4'); return fieldValue(page); });
    await step(page, 'copy and paste in the box', async () => { await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('ControlOrMeta+c'); await page.keyboard.press('Backspace'); const emptied = await fieldValue(page); await page.keyboard.press('ControlOrMeta+v'); await quiet(page, 400); return { emptied, pasted: await fieldValue(page) }; });
    await step(page, 'submit', async () => { if (!/3.*4/.test(await fieldValue(page))) { await first().click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('3/4'); } await press(page, /^Submit/); await quiet(page, 1800); return /Correct/.test(await words(page.locator('body'))) ? 'marked Correct' : false; });
    await step(page, 'two boxes: a negative fraction', async () => { await toQuestion(page, 'Classwork Q2'); await page.locator('math-field').first().click(); await page.keyboard.type('-2/3'); const slope = await fieldValue(page); await press(page, 'Next part'); await quiet(page, 700); await page.locator('math-field').last().click(); await page.keyboard.type('4'); return `${slope} and ${await page.locator('math-field').last().evaluate((f) => f.value)}`; });
    await step(page, 'an ordered pair', async () => { await toQuestion(page, 'Practice Q2'); const box = page.locator('math-field, main input[type=text]').first(); await box.waitFor({ timeout: 8000 }); await box.click(); await page.keyboard.type('(2,3)'); return box.evaluate((e) => `${e.tagName.toLowerCase()} ${e.value}`); });
    await step(page, 'the back button', async () => { await page.goBack(); await quiet(page, 1200); return `${new URL(page.url()).pathname}: ${(await words(page.locator('main').first())).slice(0, 80)}`; });
  },
  warmUpAndExit: async (c) => {
    // one page at a time: the pretend database is shared by the tabs, and the last tab to save wins
    let student = await open(c, `reset=1&${REAL}&as=student&studentId=910002`);
    await step(student, 'the Warm-Up', async () => { await press(student, 'Continue'); await toQuestion(student, 'Warm-Up'); return (await words(student.locator('main').first())).slice(0, 200); });
    await quiet(student, 1500); await student.close(); const teacher = await open(c, REAL);
    await step(teacher, 'the teacher opens the exit ticket', async () => { const dol = teacher.locator('section[aria-labelledby="home-class-now"] [data-section="dol"]').first(); await dol.getByRole('button', { name: /open now/i }).first().click({ timeout: 8000 }); await quiet(teacher, 700); await press(teacher, 'Unlock DOL'); await quiet(teacher, 1200); return (await words(dol)).slice(0, 160); });
    await teacher.close(); student = await open(c, `${REAL}&as=student&studentId=910002`);
    await step(student, 'the exit ticket reaches the student', async () => { const on = btn(student, /^(Continue|Start the exit ticket)$/); if (await on.isVisible().catch(() => false)) { await on.click(); await quiet(student, 900); } await toQuestion(student, 'Exit ticket'); const box = student.locator('math-field, main input[type=text]').first(); await box.waitFor({ timeout: 10000 }); await box.click(); await student.keyboard.type('5'); await quiet(student, 500); return box.evaluate((e) => `box holds ${e.value}`); });
    await step(student, 'the exit ticket is turned in', async () => { await press(student, /^(Submit|Save)/); await quiet(student, 1800); return (await words(student.locator('main').first())).slice(-220); });
  },
  balance: async (c) => {
    await (await open(c, `reset=1&${DEMO}`)).close(); const page = await open(c, DEMO_SCHOOL ? `${DEMO}&as=student&studentId=910029` : 'reset=1&questions=runtime&as=student&studentId=910002');
    await step(page, 'the balance board opens', async () => { await press(page, DEMO_SCHOOL ? /^Start/ : /^(Start|Continue)/); if (!DEMO_SCHOOL) await toQuestion(page, 'Practice Q2'); await btn(page, 'Choose Subtract operation').waitFor({ timeout: 12000 }); const skip = btn(page, 'Skip to my question'); await quiet(page, 1500); if (await skip.isVisible()) { await skip.click(); await quiet(page, 600); return 'closed the worked example first, as the preview keeps it open'; } });
    await step(page, 'subtract 7: pick it up', async () => { await press(page, 'Choose Subtract operation'); await quiet(page, 400); await page.keyboard.type('7'); await press(page, /Pick up|Use subtract/); await quiet(page, 500); return (await words(page.locator('main').first())).match(/(Place|place)[^.]{0,80}/)?.[0] || 'picked up'; });
    await step(page, 'scratchpad: draw', async () => { await press(page, 'Scratchpad'); const pad = page.locator('canvas').last(); await pad.waitFor({ timeout: 8000 }); const b = await pad.boundingBox(); const before = await ink(page); await drag(page, [b.x + 60, b.y + 60], [b.x + 220, b.y + 130]); await quiet(page, 400); const after = await ink(page); return after > before ? 'ink drawn' : `NO INK (${before} to ${after})`; });
    await step(page, 'scratchpad: save, close, reopen', async () => { await press(page, 'Save & Close'); await quiet(page, 700); await press(page, 'Scratchpad'); await quiet(page, 1200); const n = await ink(page); await press(page, 'Save & Close'); return n > 0 ? 'the drawing is still there' : false; });
    await step(page, 'calculator', async () => { await press(page, 'Calculator'); await quiet(page, 1500); return (await page.locator('.mathmaster-calculator-drawer.is-open').innerText()).replace(/\s+/g, ' ').slice(0, 140); });
    if (DEMO_SCHOOL) await step(page, 'three planes in 3D', async () => { const p3 = await open(c, `${DEMO}&as=student&studentId=910002`, '/assignments/Tz8kM2hW6qRj4NcV1sPe/classwork/1'); await quiet(p3, 1500); const canvases = await p3.locator('canvas, svg').count(); await p3.screenshot({ path: `${out}/balance-three-planes-own-page.png` }); const bad = p3.problems[0]; await p3.close(); return bad ? `PROBLEM ${bad}` : canvases > 0; });
  },
  tools: async (c) => {
    const page = await open(c, `reset=1&${DEMO}`); let names = [];
    await step(page, 'Math Tools Lab', async () => { await place(page, 'Math Tools Lab'); await btn(page, 'Number Line and Intervals').waitFor({ timeout: 12000 }); names = await page.getByRole('button', { name: 'Data Modeling Lab', exact: true }).first().evaluate((b) => { let box = b.parentElement; while (box.querySelectorAll('button').length < 20) box = box.parentElement; return [...box.querySelectorAll('button')].map((x) => x.innerText.trim()); }); names = names.slice(names.indexOf('Data Modeling Lab'), names.indexOf('Answer Formats') + 1); return `${names.length} tools`; });
    const leave = async () => { const x = page.getByRole('button', { name: /Close full screen/ }).first(); if (await x.isVisible().catch(() => false)) { await x.click(); await quiet(page, 350); } };
    const [nth, of] = (process.env.TOOLS || '1/1').split('/').map(Number); names = names.filter((_, i) => i % of === nth - 1);
    for (const name of names) await step(page, name, async () => { await leave(); let covered = ''; await btn(page, name, { exact: true }).click({ timeout: 3000 }).catch(async (e) => { if (!/intercepts pointer/.test(e.message)) throw e; covered = 'the open tool lay over its name in the list'; await btn(page, name, { exact: true }).dispatchEvent('click'); }); await quiet(page, 1100); const said = await words(page.locator('main').first()); if (/could not be displayed|something went wrong|did not load/i.test(said)) return false; return { ...(covered ? { covered } : {}), boxes: await page.locator('math-field').count(), drawings: await page.locator('main svg, main canvas').count() }; });
    await step(page, 'graphing: press the grid', async () => { await leave(); await btn(page, 'Graphing', { exact: true }).click(); await quiet(page, 1200); const grid = page.locator('main svg').filter({ has: page.locator('line, path') }); let best = null; for (let i = 0; i < await grid.count(); i += 1) { const b = await grid.nth(i).boundingBox(); if (b && b.width > 140 && b.height > 90 && (!best || b.width * b.height > best.b.width * best.b.height)) best = { i, b }; } if (!best) throw new Error('no grid found'); const g = grid.nth(best.i); await g.scrollIntoViewIfNeeded(); const marks = () => g.locator('circle').count(); const before = await marks(); const b = await g.boundingBox(); await page.mouse.click(b.x + b.width * 0.62, b.y + b.height * 0.4); await quiet(page, 600); return `${before} marks, then ${await marks()}`; });
  },
  storageBlocked: async () => {
    const c = await context(); await c.addInitScript(() => { const no = () => { throw new DOMException('The operation is insecure.', 'SecurityError'); }; Object.defineProperty(window, 'sessionStorage', { get: no }); Object.defineProperty(window, 'indexedDB', { get: no }); });
    const page = await c.newPage(); page.setDefaultTimeout(9000); page.problems = []; page.on('pageerror', (e) => page.problems.push(e.message.slice(0, 200)));
    await step(page, 'a student opens a lesson with session storage and the database refused', async () => { await page.goto(`${ORIGIN}${PAGE}?reset=1&${REAL}&as=student&studentId=910002`); await page.waitForFunction(() => document.body.innerText.length > 260, null, { timeout: 20000 }); await press(page, 'Continue'); await page.locator('math-field').first().waitFor({ timeout: 12000 }); }); await c.close();
  },
};
for (const [name, run] of Object.entries(parts)) { if (!new RegExp(only).test(name)) continue; part = name; const c = await context(); try { await run(c); } catch (e) { rows.push({ part, step: '(the part stopped)', ok: false, saw: e.message.split('\n')[0].slice(0, 240), problems: [] }); console.log(`FAIL ${part} stopped: ${e.message.split('\n')[0]}`); } await c.close().catch(() => {}); }
const file = `${out}/steps${process.env.STEPS ? `-${process.env.STEPS}` : ""}.json`; const kept = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)).filter((r) => !rows.some((n) => n.part === r.part)) : [];
fs.writeFileSync(file, JSON.stringify([...kept, ...rows])); await browser.close(); console.log(`${engineName} ${browser.version()} ${size}: ${rows.filter((r) => r.ok).length} of ${rows.length} steps ok`);
