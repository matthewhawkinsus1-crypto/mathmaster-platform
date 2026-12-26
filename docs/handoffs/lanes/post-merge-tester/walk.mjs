// The post-merge walk over the made-up demo school. See ../post-merge-tester.md.
//   node walk.mjs <checkout> <shotsDir> [onlyIdPrefix,...]
// Needs serve.mjs on 8080 (today) and 8081 (--new). Writes <shotsDir>/results.json.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';

const [checkout, shots, only] = process.argv.slice(2);
const { newSchoolContext } = await import(pathToFileURL(path.resolve(checkout, 'tests/browser/teacherWorkflow/schoolClock.mjs')).href);
const outside = [];
const hosts = {};
fs.mkdirSync(shots, { recursive: true });
const TODAY = 'http://127.0.0.1:8080';
const NEW = 'http://127.0.0.1:8081';
const PAGE = '/tests/browser/teacherWorkflow/index.html?fullClass=1&demo=1&questions=systems';
// Tabs share one school only with this (fakeFirestore.js): needed wherever a teacher and a student act together.
const TOGETHER = '&together=1';
const results = [];
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const wanted = (id) => !only || only.split(',').some((prefix) => id.startsWith(prefix));

// Counts every sound a window starts, so "music on the teacher's screen only" can be read.
const soundProbe = () => {
  window.__mmSounds = { osc: 0, buffer: 0, media: [], speech: 0 };
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (Ctx) {
    const proto = (window.BaseAudioContext || Ctx).prototype;
    const osc = proto.createOscillator; const buf = proto.createBufferSource;
    proto.createOscillator = function () { window.__mmSounds.osc += 1; return osc.call(this); };
    proto.createBufferSource = function () { window.__mmSounds.buffer += 1; return buf.call(this); };
  }
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { window.__mmSounds.media.push((this.currentSrc || this.src || '').split('/').pop().slice(0, 40)); return play.call(this); };
  if (window.speechSynthesis) { const speak = window.speechSynthesis.speak.bind(window.speechSynthesis); window.speechSynthesis.speak = (u) => { window.__mmSounds.speech += 1; return speak(u); }; }
};

const school = async (width = 1366) => {
  const context = await newSchoolContext(browser, { viewport: { width, height: width < 500 ? 844 : 768 } });
  // Local only: anything addressed elsewhere is refused, and recorded.
  await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => { outside.push(route.request().url().slice(0, 120)); return route.abort(); });
  context.on('request', (request) => { const u = new URL(request.url()); if (/^https?:$/.test(u.protocol)) hosts[u.host] = (hosts[u.host] || 0) + 1; });
  await context.addInitScript(soundProbe);
  context.setDefaultTimeout(12000);
  return context;
};
const errorsOf = new WeakMap();
const open = async (context, { origin = TODAY, query = '', reset = false, pathname = null } = {}) => {
  const page = await context.newPage();
  const errors = []; errorsOf.set(page, errors);
  page.on('pageerror', (e) => errors.push(`page error: ${String(e).slice(0, 300)}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  await page.goto(origin + (pathname || PAGE) + (reset ? '&reset=1' : '') + query, { waitUntil: 'networkidle', timeout: 180000 });
  await page.waitForTimeout(2000);
  return page;
};

const button = (page, name) => page.getByRole('button', { name }).first();
const see = async (page, pattern, timeout = 12000) => page.getByText(pattern).filter({ visible: true }).first().waitFor({ timeout });
const settle = (page, ms = 1200) => page.waitForTimeout(ms);
// Keyboard only: Tab until the focused control's name matches, then press `key`.
const byKeyboard = async (page, pattern, { key = 'Enter', max = 120 } = {}) => {
  for (let i = 0; i < max; i += 1) {
    await page.keyboard.press('Tab');
    const name = await page.evaluate(() => { const el = document.activeElement; return el ? (el.getAttribute('aria-label') || el.innerText || el.value || '').replace(/\s+/g, ' ').trim() : ''; });
    if (pattern.test(name)) { await page.keyboard.press(key); return; }
  }
  throw new Error(`Tab never reached ${pattern} in ${max} presses`);
};
const sideways = (page) => page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
const clip = (s) => { const text = String(s?.message || s); return `${text.split('\n')[0]} ${text.match(/waiting for [^\n]*/)?.[0] || ''} ${text.match(/[^\n]*intercepts pointer[^\n]*/)?.[0]?.trim() || ''}`.slice(0, 400); };

// One step: PASS, or FAULT with a picture and what the page logged.
const step = async (id, name, page, run) => {
  if (!wanted(id)) return false;
  const before = errorsOf.get(page)?.length || 0;
  const entry = { id, name, result: 'PASS', notes: [] };
  try {
    await page.bringToFront();
    await run(entry.notes);
    await settle(page, 600);
    const over = await sideways(page);
    if (over > 2) entry.notes.push(`page scrolls sideways by ${over}px`);
  } catch (error) {
    entry.result = 'FAULT';
    entry.error = clip(error);
  }
  const all = (errorsOf.get(page) || []).slice(before);
  // A server function the stand-ins do not have is the harness's gap, not the product's: noted, not a fault.
  const gaps = all.filter((e) => e.startsWith('[teacher harness] callable'));
  if (gaps.length) entry.notes.push(`not covered by the stand-ins: ${[...new Set(gaps.map((e) => e.match(/"(\w+)"/)?.[1]))].join(', ')}`);
  // T205 makes a read fail on purpose, and the app logs it.
  const errors = all.filter((e) => !gaps.includes(e) && !/harness: read failed/.test(e));
  if (errors.length) { entry.consoleErrors = [...new Set(errors)].slice(0, 6); if (entry.result === 'PASS') entry.result = 'FAULT'; }
  await page.screenshot({ path: path.join(shots, `${id}.png`) }).catch(() => {});
  results.push(entry);
  console.log(entry.result, id, name, entry.error || '', entry.notes.join(' | '), entry.consoleErrors ? `ERRS ${entry.consoleErrors.join(' / ')}` : '');
  return entry.result === 'PASS';
};
const group = async (prefix, run) => {
  if (only && !only.split(',').some((p) => prefix.startsWith(p) || p.startsWith(prefix))) return;
  const contexts = [];
  try { await run(async (w) => { const c = await school(w); contexts.push(c); return c; }); } catch (error) {
    results.push({ id: `${prefix}-setup`, name: 'group did not finish', result: 'FAULT', error: clip(error), notes: [] });
    console.log('FAULT', prefix, 'group', clip(error));
  }
  for (const c of contexts) await c.close().catch(() => {});
};

const nav = async (page, label) => { await page.locator('button', { hasText: new RegExp(`^\\W*${label}$`) }).first().click(); await settle(page); };

// ------------------------------------------------------------------ teacher
await group('T1', async (context) => {
  const page = await open(await context(), { reset: true });
  await step('T101', 'sign out, then sign in by keyboard', page, async () => {
    await button(page, /Log Out/).click();
    await see(page, /Choose how you are signing in/);
    await page.locator('body').click({ position: { x: 5, y: 5 } });
    await byKeyboard(page, /I'm a teacher/);
    await settle(page, 500);
    await byKeyboard(page, /Continue with Google/);
    await see(page, /Instructor Dashboard/, 30000);
  });
  await step('T102', 'Home shows today and the class in session', page, async () => {
    await see(page, /In session now/i);
    await see(page, /Algebra II — Period 3/);
    await see(page, /Live Class/);
  });
  await step('T111', 'teacher guides are switched off: no help button or guide on Home', page, async () => {
    const help = await page.getByRole('button', { name: /^(\?|Help|Guides?)$|Teacher help|How do I/i }).count();
    if (help) throw new Error(`${help} help control(s) on screen`);
  });
  await step('T103', 'open a class by keyboard (Classes, then Algebra I Period 1)', page, async () => {
    await nav(page, 'Classes');
    await byKeyboard(page, /^Algebra I — Period 1( Period 1)? ?12 students/);
    await see(page, /Today's lessons/);
  });
  await step('T104', 'class hub shows 12 students, lessons and roster', page, async () => {
    await see(page, /Two-Step Equations on the Balance/);
    await see(page, /Flores, Finley/);
    const roster = await page.getByRole('button', { name: /View Grades/ }).count();
    if (roster !== 12) throw new Error(`roster has ${roster} View Grades buttons, expected 12`);
  });
  await step('T105', 'class grades (View Full Gradebook, pick the balance lesson)', page, async () => {
    await button(page, /View Full Gradebook/).click();
    await settle(page, 2000);
    const pick = page.getByRole('combobox', { name: /assignment/i }).first();
    if (await pick.count()) {
      const value = await pick.locator('option', { hasText: 'Two-Step Equations on the Balance' }).first().getAttribute('value');
      await pick.selectOption(value);
    }
    await see(page, /Below 70%/);
    await see(page, /Flores/);
  });
  await step('T110', 'Library "Assign to class" with a class already chosen shows the class and date boxes', page, async () => {
    await nav(page, 'Library');
    await button(page, /^Assign to class$/).click();
    await settle(page, 2500);
    if (!(await page.getByRole('button', { name: /^Save Dates$/ }).count())) throw new Error('no class or date boxes opened; the list is filtered to the chosen class and the lesson is not in it');
  });
  await step('T106', 'assign the saved practice lesson from the Library to Algebra I Period 1', page, async (notes) => {
    await page.reload({ waitUntil: 'networkidle' });
    await settle(page, 2000);
    const chip = page.getByRole('button', { name: /▾$/ }).first();
    if (await chip.count() && !/All classes/.test(await chip.innerText())) { await chip.click(); await page.getByText('All classes', { exact: true }).last().click(); await settle(page); }
    await nav(page, 'Library');
    await button(page, /^Assign to class$/).click();
    await settle(page, 2500);
    const box = page.getByRole('checkbox', { name: /Algebra I — Period 1|Period 1/ }).first();
    await box.check();
    await button(page, /^Save Dates$/).click();
    await settle(page, 3000);
    const create = button(page, /Create & Assign|Save Setup/);
    notes.push(`after Save Dates the button offered is "${(await create.innerText()).trim()}"`);
    for (let i = 0; i < 4 && !(await create.isEnabled()); i += 1) await settle(page, 2000);
    await create.click();
    await settle(page, 4000);
    await nav(page, 'Assignments');
    const row = page.locator('main').getByText(/Classes: .*Algebra I — Period 1/);
    const count = await row.count();
    if (count < 3) throw new Error(`${count} lessons list Algebra I Period 1 after assigning, expected 3`);
  });
  await step('T107', 'Review / Edit Setup opens and Cancel leaves it', page, async () => {
    await nav(page, 'Assignments');
    await button(page, /More actions for Two-Step Equations on the Balance/).click();
    await page.getByText('Review / Edit Setup').first().click();
    await see(page, /Who receives it/);
    await button(page, /^Save Setup$/).waitFor();
    await button(page, /^Cancel$/).click();
    await see(page, /Search assignments|Create and Assign/i).catch(() => {});
    if (await page.getByRole('button', { name: /^Save Setup$/ }).count()) throw new Error('setup is still open after Cancel');
  });
  await step('T108', 'TEKS and Mastery for Algebra I Period 1, Student Matrix and Item Analysis', page, async () => {
    await nav(page, 'TEKS & Mastery');
    const pick = page.locator('main select').filter({ has: page.locator('option', { hasText: 'Algebra I — Period 1' }) }).first();
    const value = await pick.locator('option', { hasText: 'Algebra I — Period 1' }).first().getAttribute('value');
    await pick.selectOption(value);
    await settle(page, 2000);
    await see(page, /A\.5A/);
    await see(page, /Flores/);
    await button(page, /^Item Analysis$/).click();
    await see(page, /DOK 2/);
  });
  await step('T109', "a student's page: Finley Flores, work and a question's steps", page, async () => {
    await nav(page, 'Students');
    await page.locator('tr', { hasText: 'Flores, Finley' }).getByRole('button').first().click();
    await see(page, /Support evidence report/);
    await button(page, /^Work$/).click();
    await settle(page, 2500);
    await button(page, /Inspect Response \/ Override Grade/).click();
    await see(page, /Steps the student took|Submitted answer/i);
  });
});

// Spotlight and the student's scratchpad: a teacher window and a student window.
await group('T2', async (context) => {
  const c = await context();
  const teacher = await open(c, { reset: true, query: TOGETHER });
  const student = await open(c, { query: `${TOGETHER}&as=student&studentId=910002` });
  const writer = await open(c, { query: `${TOGETHER}&as=student&studentId=910029` });
  await step('T201', 'a student writes on the scratchpad, saves, then submits that question', writer, async (notes) => {
    const student = writer;
    await student.locator('article, li, section, div').filter({ hasText: /STAAR Review/ }).filter({ has: student.getByRole('button', { name: /^(Start|Continue)$/ }) }).last().getByRole('button', { name: /^(Start|Continue)$/ }).click();
    await settle(student, 4000);
    const skip = async () => { const x = button(student, /Skip to my question/); if (await x.count()) { await x.click(); await settle(student, 800); } };
    await skip();
    for (let i = 0; i < 8 && !/Classwork (Question 1 of|Q1 of)/.test((await student.locator('body').innerText()).replace(/\s+/g, ' ')); i += 1) {
      await button(student, /^Next question$/).click(); await settle(student, 2000); await skip();
    }
    await button(student, /Scratchpad/).click();
    await settle(student, 2000);
    await student.screenshot({ path: path.join(shots, 'T201-pad.png') });
    const canvas = student.locator('canvas').filter({ visible: true }).last();
    const box = await canvas.boundingBox();
    await student.mouse.move(box.x + 80, box.y + 80); await student.mouse.down();
    await student.mouse.move(box.x + 240, box.y + 160, { steps: 12 }); await student.mouse.move(box.x + 300, box.y + 90, { steps: 12 });
    await student.mouse.up();
    await settle(student, 1500);
    const names = await student.getByRole('button').filter({ visible: true }).allInnerTexts();
    notes.push(`scratchpad buttons: ${names.filter((n) => /save|close|done|clear|undo/i.test(n)).join(', ')}`);
    const save = button(student, /save/i);
    if (await save.count()) await save.click();
    await settle(student, 1500);
    const close = button(student, /close|done|back to question/i);
    if (await close.count()) await close.click(); else await student.keyboard.press('Escape');
    await settle(student, 2000);
    await student.locator('main math-field, main input[type="text"], main input:not([type])').filter({ visible: true }).first().click();
    await student.keyboard.type('3');
    await button(student, /^Submit/).click();
    await settle(student, 4000);
  });
  await step('T202', 'Spotlight: teacher asks, student accepts, teacher sees the work, teacher stops', teacher, async () => {
    await student.bringToFront();
    await button(student, /Start Warm-Up/).click();
    await settle(student, 4000);
    await teacher.bringToFront();
    await nav(teacher, 'Home');
    await teacher.getByRole('button', { name: /Algebra II — Period 3/ }).last().click();
    await settle(teacher);
    await teacher.getByText('Oakley Garza', { exact: true }).filter({ visible: true }).first()
      .locator('xpath=ancestor::*[.//button[contains(., "Ask to Present")]][1]').getByRole('button', { name: /Ask to Present/ }).click();
    await see(teacher, /Request sent/);
    await student.bringToFront();
    await button(student, /Present Now/i).click({ timeout: 15000 });
    await settle(student, 4000);
    await teacher.bringToFront();
    await teacher.locator('section[aria-label="Student Spotlight projector view"]').waitFor({ timeout: 15000 });
    await settle(teacher, 3000);
    await teacher.screenshot({ path: path.join(shots, 'T202-presenting.png') });
    await teacher.locator('section[aria-label="Student Spotlight projector view"] button').first().click();
  });
  await step('T203', "teacher opens that student's saved scratchpad", teacher, async () => {
    await nav(teacher, 'Students');
    await teacher.locator('main button').filter({ hasText: /Algebra II — Period 3/ }).first().click();
    await teacher.getByText('Algebra I — Period 1').filter({ visible: true }).last().click();
    await settle(teacher);
    await teacher.locator('tr', { hasText: 'Hale, Devon' }).getByRole('button').first().click();
    await settle(teacher, 2000);
    await button(teacher, /^Work$/).click();
    await settle(teacher, 2500);
    // The classwork question written on is Question 2.
    await teacher.getByRole('button', { name: /View Student Work/ }).nth(1).click();
    await settle(teacher, 2500);
    const dialog = teacher.getByRole('dialog').last();
    const text = await dialog.innerText();
    if (!(await dialog.locator('img, canvas').count())) throw new Error(`the scratchpad dialog has no picture; it says: ${text.replace(/\s+/g, ' ').slice(0, 160)}`);
  });
  const openScratchpad = async (index) => {
    await teacher.keyboard.press('Escape');
    const close = teacher.getByRole('dialog').last().getByRole('button', { name: /^(Close|×|✕)/ });
    if (await close.count()) await close.first().click().catch(() => {});
    await settle(teacher, 800);
    await teacher.getByRole('button', { name: /View Student Work/ }).nth(index).click();
    await settle(teacher, 2500);
    return (await teacher.getByRole('dialog').last().innerText()).replace(/\s+/g, ' ');
  };
  await step('T204', 'scratchpad dialog: a question with no saved scratchpad says so', teacher, async () => {
    const text = await openScratchpad(0);
    if (!/No saved scratchpad is available/.test(text)) throw new Error(`the dialog says: ${text.slice(0, 160)}`);
  });
  await step('T205', 'scratchpad dialog: a read that fails says it is not known whether work was saved', teacher, async () => {
    await teacher.evaluate(() => { window.__mmFailRead = '/scratchpads/'; });
    const text = await openScratchpad(1);
    await teacher.evaluate(() => { window.__mmFailRead = null; });
    if (!/could not be opened, so it is not known whether/.test(text)) throw new Error(`the dialog says: ${text.slice(0, 160)}`);
    await teacher.screenshot({ path: path.join(shots, 'T205-read-failed.png') });
  });
});

// One round of Live Challenge.
await group('T3', async (context) => {
  const c = await context();
  const teacher = await open(c, { reset: true, query: TOGETHER });
  const student = await open(c, { query: `${TOGETHER}&as=student&studentId=910029` });
  await step('T301', 'teacher creates a Live Challenge lobby', teacher, async () => {
    await teacher.bringToFront();
    await nav(teacher, 'Live Challenge');
    await button(teacher, /^Create Lobby$/).click();
    await see(teacher, /Lobby|Start/i, 30000);
    await button(teacher, /^Start|Begin/i).waitFor({ timeout: 30000 });
  });
  await step('T302', 'student joins from their dashboard', student, async () => {
    await student.bringToFront();
    await button(student, /Enter Challenge Lobby|Join/i).click({ timeout: 30000 });
    await settle(student, 4000);
  });
  await step('T303', 'teacher starts, the student answers one round, the standings show', teacher, async (notes) => {
    await teacher.bringToFront();
    await button(teacher, /Enable Audio/i).click().catch(() => {});
    await button(teacher, /^Start|Begin/i).click();
    await settle(teacher, 8000);
    await student.bringToFront();
    await settle(student, 3000);
    await student.screenshot({ path: path.join(shots, 'T303-student-round.png') });
    const choices = student.getByRole('radio').filter({ visible: true });
    if (await choices.count()) await choices.first().click();
    const box = student.locator('math-field, input[type="text"], input:not([type])').filter({ visible: true }).first();
    if (await box.count()) { await box.click(); await student.keyboard.type('3'); }
    const submit = button(student, /^(Submit|Lock in|Check)/i);
    if (await submit.count() && await submit.isEnabled()) { await submit.click(); notes.push('student submitted'); } else notes.push('no Submit button could be pressed (tool question)');
    await settle(student, 3000);
    await teacher.bringToFront();
    await settle(teacher, 2000);
    await teacher.screenshot({ path: path.join(shots, 'T303-teacher-round.png') });
    const end = button(teacher, /Close round|End round|Reveal|Show results|Skip/i);
    if (await end.count()) await end.click().catch(() => {});
    const sure = teacher.getByRole('alertdialog').getByRole('button', { name: /^End Round Now$/ });
    await settle(teacher, 1000);
    if (await sure.count()) await sure.click();
    await settle(teacher, 5000);
    await see(teacher, /standings|leaderboard|answered|results/i);
    const [ts, ss] = [await teacher.evaluate(() => window.__mmSounds), await student.evaluate(() => window.__mmSounds)];
    const music = (heard) => heard.media.some((name) => /_loop/.test(name));
    if (!music(ts)) throw new Error("no music on the teacher's screen");
    if (music(ss)) throw new Error("music is playing on the student's screen");
    notes.push(`sounds started — teacher: ${JSON.stringify(ts)}; student: ${JSON.stringify(ss)}`);
  });
  await step('T304', 'teacher ends the game', teacher, async () => {
    const end = button(teacher, /End (game|challenge)|Finish|Cancel (game|challenge)/i);
    await end.click({ timeout: 10000 });
    await settle(teacher, 1000);
    const confirm = teacher.getByRole('dialog').getByRole('button', { name: /End|Finish|Cancel game|Yes|Confirm/i }).first();
    if (await confirm.count()) await confirm.click();
    await settle(teacher, 4000);
  });
});

await group('T4', async (context) => {
  const page = await open(await context(), { reset: true, query: '&innerScreens=1' });
  await step('T401', 'grade monitor (Google Classroom screen, grade passback monitor)', page, async () => {
    await nav(page, 'Google Classroom');
    await see(page, /Grade passback monitor|Grades sent to Google Classroom/); // renamed by #925
    await see(page, /No grade-sync events yet|No grades have been sent yet|Synced|Queued|Failed/i);
  });
  await step('T402', 'Test Cycle: Secure Exams screen', page, async (notes) => {
    await nav(page, 'Secure Exams');
    await settle(page, 2500);
    await see(page, /Test Cycle/i);
    notes.push((await page.locator('main').innerText()).replace(/\s+/g, ' ').match(/.{0,60}Test Cycle.{0,80}/i)?.[0] || '');
  });
  await step('T403', 'Test Cycle: open its details from Assignments', page, async () => {
    await nav(page, 'Assignments');
    const row = page.getByRole('button', { name: /Test Cycle|Unit .*Test|Corrections/i }).first();
    await row.click();
    await settle(page, 3000);
    await see(page, /Test Cycle|Corrections|Retest/i);
  });
});

// ------------------------------------------------------- second teacher (screen only; rules are walked on emulators)
await group('B1', async (context) => {
  const page = await open(await context(), { reset: true, query: '&teacherUid=walk-second-teacher' });
  await step('B101', 'second teacher account on the same school (stand-in: screens only)', page, async (notes) => {
    await nav(page, 'Classes');
    notes.push((await page.locator('main').innerText()).replace(/\s+/g, ' ').slice(0, 200));
  });
});

// ------------------------------------------------------------------ student
const studentWalk = async (prefix, origin, extra, width) => group(prefix, async (context) => {
  const c = await context(width);
  const q = (id) => `${TOGETHER}&as=student&studentId=${id}${extra}`;
  const teacher = await open(c, { origin, reset: true, query: TOGETHER });
  const page = await open(c, { origin, query: q('910002') });
  await step(`${prefix}01`, 'Home offers the open Warm-Up', page, async () => {
    await see(page, /Welcome, Oakley Garza|Oakley|DO THIS NEXT|My grade/i);
    await see(page, /Warm-?Up/i);
  });
  await step(`${prefix}02`, 'Warm-Up opens and a typed step can be taken by keyboard', page, async () => {
    await button(page, /Start Warm-?Up/i).click();
    await see(page, /Systems Workspace|Question 1 of/i, 30000);
    // The workspace is a lazy chunk; the dev server can take a while to build it the first time.
    await page.getByText('Opening Work View…').first().waitFor({ state: 'hidden', timeout: 60000 });
    await byKeyboard(page, /Eliminate y/);
    await settle(page, 800);
  });
  // A notice can sit over the arrows on a phone until it is closed.
  const closeNotices = async (p, notes) => {
    const x = p.getByRole('button', { name: /^Dismiss notification$/ }).filter({ visible: true });
    while (await x.count()) {
      try { await x.first().click({ timeout: 4000 }); } catch {
        notes?.push('a notice is on screen and its close button is covered, so it cannot be closed');
        return false;
      }
      notes?.push('a notice was over the question arrows and was closed');
      await settle(p, 500);
    }
    return true;
  };
  // The arrows are on every width; the question menu is not on a phone.
  const goTo = async (pattern, forward = true) => {
    for (let i = 0; i < 16; i += 1) {
      const header = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
      if (pattern.test(header)) return;
      await closeNotices(page);
      await button(page, forward ? /^Next( question)?( ›)?$/ : /^(‹ )?Previous( question)?$/).click();
      await settle(page, 1500);
    }
    throw new Error(`the arrows never reached ${pattern}`);
  };
  await step(`${prefix}03`, 'Classwork question opens', page, async () => { await goTo(/Classwork( \d+ of \d+ done · \d+ left)? (Question 1 of|Q1 of)/i); await see(page, /elimination|system/i); });
  await step(`${prefix}04`, 'Practice question opens', page, async () => { await goTo(/Practice( \d+ of \d+ done · \d+ left)? (Question 1 of|Q1 of)/i); });
  await step(`${prefix}05`, 'teacher opens the exit ticket (DOL) now; the student opens it', page, async (notes) => {
    await teacher.bringToFront();
    await nav(teacher, 'Home');
    await teacher.getByRole('button', { name: /Algebra II — Period 3/ }).last().click();
    await settle(teacher);
    await button(teacher, /^Open now$/).click();
    await settle(teacher, 1500);
    await button(teacher, /^Unlock DOL$/).click();
    await settle(teacher, 2500);
    await page.bringToFront();
    await settle(page, 3000);
    if (!(await closeNotices(page, notes))) throw new Error('the "exit ticket is open" notice cannot be closed: the name bar is drawn over its close button and over the question arrows');
    await goTo(/(Exit ticket|DOL)[^.]{0,60}(Question 1 of|Q1 of)/i);
    if (await page.getByText(/Opens \d+:\d+/).filter({ visible: true }).count()) notes.push('an "Opens at" time is still on screen');
  });
  await step(`${prefix}06`, 'back to Home', page, async (notes) => { await closeNotices(page, notes); await button(page, /Back to Home|^Home$/).click(); await see(page, /Welcome|DO THIS NEXT|What changed|My grade/i); });

  const algebra = await open(c, { origin, query: q('910029') });
  await step(`${prefix}07`, 'graphing calculator: open, type a line, close, reopen, the line is still drawn', algebra, async (notes) => {
    // The new view lists work as table rows, and its phone Home shows only what is due next.
    if (!(await algebra.getByText(/STAAR Review/).filter({ visible: true }).count())) { await button(algebra, /^All \d+|Assignments/).click(); await settle(algebra, 2000); }
    const row = algebra.getByRole('row').filter({ hasText: /STAAR Review/ }).getByRole('button', { name: /^(Start|Continue)/ });
    if (await row.count()) await row.first().click();
    // The new phone Home: each due assignment is itself one button.
    else if (await algebra.getByRole('button', { name: /STAAR Review.*Due / }).count()) await algebra.getByRole('button', { name: /STAAR Review.*Due / }).first().click();
    else await algebra.locator('article, li, section, div').filter({ hasText: /STAAR Review/ }).filter({ has: algebra.getByRole('button', { name: /^(Start|Continue)/ }) }).last().getByRole('button', { name: /^(Start|Continue)/ }).click();
    await settle(algebra, 5000);
    // The new view's phone shows the assignment's own page first.
    const begin = button(algebra, /^(Start|Continue) (Warm-?Up|Classwork|Practice) Q/i);
    if (await begin.count()) { await begin.click(); await settle(algebra, 5000); }
    const skip = async () => { const x = button(algebra, /Skip to my question/); if (await x.count()) { await x.click(); await settle(algebra, 800); } };
    for (let i = 0; i < 10; i += 1) {
      await skip();
      if (/Practice( \d+ of \d+ done · \d+ left)? (Question 1 of|Q1 of)/i.test((await algebra.locator('body').innerText()).replace(/\s+/g, ' '))) break;
      await button(algebra, /^Next( question)?( ›)?$/).click(); await settle(algebra, 2000);
    }
    await skip();
    const panel = algebra.getByRole('dialog').filter({ hasText: 'Graphing Calculator' }).last();
    const calc = async () => {
      const opener = button(algebra, /^(Graphing calculator|Calculator)$/i);
      if (!(await opener.isVisible())) { await algebra.locator('.staar-shell button').filter({ hasText: /Tools/ }).first().click(); await settle(algebra, 800); }
      await opener.click();
      await settle(algebra, 2000);
      if (await algebra.getByText('Choose a Calculator').count()) await button(algebra, /^Graphing Calculator$/).click();
      await settle(algebra, 5000);
    };
    // What JSXGraph has drawn that is wider than 40px and coloured: the plotted line (axes and grid are grey).
    const drawn = () => panel.locator('svg').evaluateAll((svgs) => svgs.flatMap((svg) => [...svg.querySelectorAll('path,line,polyline')]).filter((el) => {
      const stroke = getComputedStyle(el).stroke; const rgb = stroke.match(/\d+/g)?.map(Number);
      return rgb && Math.max(...rgb.slice(0, 3)) - Math.min(...rgb.slice(0, 3)) > 60 && el.getBoundingClientRect().height > 40;
    }).length);
    await calc();
    await panel.getByRole('list', { name: 'Lines' }).locator('math-field, input, textarea, [role="textbox"], .gc-row').first().click();
    await algebra.keyboard.type('y=2x+1', { delay: 80 });
    await settle(algebra, 2500);
    const first = await drawn();
    await algebra.screenshot({ path: path.join(shots, `${prefix}07-first.png`) });
    await button(algebra, /Close graphing calculator/).click();
    await settle(algebra, 1500);
    await calc();
    const second = await drawn();
    await algebra.screenshot({ path: path.join(shots, `${prefix}07-reopened.png`) });
    notes.push(`coloured lines on the graph: ${first} before closing, ${second} after reopening`);
    await button(algebra, /Close graphing calculator/).click();
    if (!first) throw new Error('typing y=2x+1 drew no line (check the walk, then the product)');
    if (!second) throw new Error('the reopened calculator does not draw the typed line');
  });
  const path7 = await open(c, { origin, query: q('910029') });
  await step(`${prefix}08`, 'My Math Path opens its week', path7, async (notes) => {
    const tab = path7.locator(':is(button,a,[role=tab],[role=menuitem]):text-is("My Math Path"), :is(button,a,[role=tab],[role=menuitem]):has-text("My Path")').filter({ visible: true });
    if (!(await tab.count())) { await button(path7, /^More/).click(); await settle(path7, 800); }
    await tab.first().click();
    await settle(path7, 4000);
    await see(path7, /Path|week/i);
    notes.push((await path7.locator('main').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160));
  });
});
await studentWalk('S1', TODAY, '', 1366);
await studentWalk('S2', TODAY, '', 390);
await studentWalk('N1', NEW, '&studentView=new', 1366);
await studentWalk('N2', NEW, '&studentView=new', 390);

// --------------------------------------- secure Test and practice test (the secure player's own harness, port 8082)
const secure = async (prefix, width) => group(prefix, async (context) => {
  const c = await context(width);
  const at = (scenario) => ({ origin: 'http://127.0.0.1:8082', pathname: `/tests/browser/secureExamNavigation.html?scenario=${scenario}` });
  const page = await open(c, at('course'));
  await step(`${prefix}01`, 'secure Test: answer, press Next quickly, go back, the answers are still there', page, async (notes) => {
    await button(page, /^(Start|Begin|Resume|Continue)/i).click();
    await settle(page, 2000);
    const again = button(page, /^(Start|Begin)( test| the test)?$/i);
    if (await again.count()) await again.click().catch(() => {});
    await page.locator('input, math-field').filter({ visible: true }).first().waitFor({ timeout: 20000 });
    const answers = [];
    const field = () => page.locator('input[type="text"], input:not([type]), math-field').filter({ visible: true }).first();
    const radios = () => page.locator('input[type="radio"]');
    const read = async () => ((await radios().count())
      ? `choice ${await radios().evaluateAll((all) => all.findIndex((r) => r.checked))}`
      : `typed ${await field().evaluate((el) => el.value)}`);
    for (let i = 0; i < 2; i += 1) {
      if (await radios().count()) await radios().nth(1).check(); else { await field().click(); await page.keyboard.type(`${7 + i}`); }
      answers.push(await read());
      await button(page, /^Next/).click(); // at once, with no pause
      await settle(page, 2500);
    }
    for (let i = 0; i < 2; i += 1) { await button(page, /^(← )?(Previous|Back)/).click(); await settle(page, 1500); }
    for (let i = 0; i < 2; i += 1) {
      const now = await read();
      notes.push(`Q${i + 1} answered ${answers[i]}, shows ${now}`);
      if (now !== answers[i]) throw new Error(`question ${i + 1} lost its answer: ${answers[i]} became ${now}`);
      await button(page, /^Next/).click(); await settle(page, 1500);
    }
  });
  const practice = await open(c, at('practice'));
  await step(`${prefix}02`, 'practice test: start, choose an answer, Next, Previous', practice, async () => {
    await button(practice, /^(Start|Begin|Resume|Continue)/i).click();
    await settle(practice, 2000);
    const again = button(practice, /^(Start|Begin)( test| the test| module)?/i);
    if (await again.count()) await again.click().catch(() => {});
    await see(practice, /Question 1 of/i, 20000);
    const radio = practice.getByRole('radio').filter({ visible: true }).first();
    if (await radio.count()) await radio.check();
    else { const field = practice.locator('input, math-field').filter({ visible: true }).first(); await field.click(); await practice.keyboard.type('4'); }
    await button(practice, /^Next/).click(); await see(practice, /Question 2 of/i);
    await button(practice, /Previous|Back$/).click(); await see(practice, /Question 1 of/i);
  });
});
await secure('X1', 1366);
await secure('X2', 390);

fs.writeFileSync(path.join(shots, 'network.json'), JSON.stringify({ hosts, refusedOutside: outside }, null, 1));
fs.writeFileSync(path.join(shots, `results${only ? `-${only.replace(/,/g, '-')}` : ''}.json`), JSON.stringify(results, null, 1));
console.log(`${results.filter((r) => r.result === 'FAULT').length} FAULT of ${results.length}`);
await browser.close();
