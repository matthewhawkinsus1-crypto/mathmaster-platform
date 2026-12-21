/*
 * THE FOUR SHOTS OF THE DEMO VIDEO, as a person does them, over the demo school
 * (docs/plans/2026-12-12-demo-school.md). Selectors are the ones the plan's own
 * test drives (tests/browser/teacherWorkflow/demoSchoolJourneys.mjs).
 *
 * Each shot function records its clips as it goes: `clip(name, { crop })` begins a
 * recording; the returned `.stop()` writes demo-video/clips/<name>.mp4 (the take's
 * number is added to the name by the caller).
 */
import { ORIGIN, HARNESS, FRESH, SAME, asStudent, Person, startRecording, openPage, setViewportHeight, makeRandom } from './lib.mjs';

export const IDS = { devon: 910029, oakley: 910002, threeBy3: 'Tz8kM2hW6qRj4NcV1sPe' };
export const TALL = 1800; // the student's work is recorded in a window tall enough that the page never scrolls
const WIDE = 720;

// ------------------------------------------------------------------ small helpers
const classicRail = (page, label) => page.locator('nav button, aside button').filter({ hasText: new RegExp(`^\\W*${label}\\s*$`) }).first();
const bodyText = async (page) => (await page.innerText('body')).replace(/\s+/g, ' ');
const startLessonButton = (page, title) => page.locator('article, section, li').filter({ has: page.getByText(title, { exact: true }) })
  .filter({ has: page.getByRole('button', { name: 'Start', exact: true }) }).last().getByRole('button', { name: 'Start', exact: true });

/** The student's way into a lesson (no recording: the clips begin with the work on screen). */
const openLesson = async (person, title) => {
  await person.click(startLessonButton(person.page, title), { settle: 600 });
  await person.page.waitForTimeout(2800);
};

const opButton = (host, label) => host.locator(`button[aria-label="Choose ${label} operation"]`).first();
const typeInto = async (person, text, { quick = false } = {}) => {
  for (const character of text) {
    await person.page.keyboard.type(character, { delay: 20 });
    await person.page.waitForTimeout(Math.round((quick ? 85 + person.random() * 70 : 170 + person.random() * 160) * person.pace));
  }
};
const closeInline = async (page, host) => {
  for (const selector of ['button.algebra-simplify-toggle', 'button.algebra-rewrite-toggle']) {
    const toggle = host.locator(selector).first();
    if (await toggle.count() && (await toggle.getAttribute('aria-expanded')) === 'true') { await toggle.click(); await page.waitForTimeout(200); }
  }
};
/** + - x / on both sides, by hand: pick the operation, type the number, pick it up, put it on the left, then the right. */
const balancedMove = async (person, host, label, operand, { stopAfterLeft = null } = {}) => {
  const { page } = person;
  await closeInline(page, host);
  await person.click(opButton(host, label), { settle: 500 });
  await typeInto(person, operand);
  await person.pause(500);
  await person.click(host.locator('button.algebra-pickup-button'), { settle: 700 });
  await person.click(host.locator('[aria-label$="on the left side"]').first(), { settle: 500 });
  if (stopAfterLeft) await stopAfterLeft();
  await person.click(host.locator('[aria-label$="on the right side"]').first(), { settle: 900 });
};
const simplifyRight = async (person, host, value) => {
  const field = host.locator('math-field[aria-label="Right side: enter your simplification"]');
  await person.click(field, { settle: 300 });
  await typeInto(person, value);
  await person.pause(500);
  await person.click(host.locator('button.algebra-check-simplification'), { settle: 900 });
};

// ------------------------------------------------------------------ SHOT 1
/** The class on the balance lesson, as the teacher sees it before the student starts (fresh school). */
export const shot1TeacherClass = async ({ context, random, pace, clip }) => {
  const { page } = await openPage(context, `${HARNESS}${FRESH}`);
  await setViewportHeight(page, WIDE);
  const me = new Person(page, random, pace);
  await me.moveTo(640, 380);
  await warm(me, ['Grades']);
  const recording = await clip('shot1-teacher-class', null, page);
  await me.pause(1200);
  await me.click(classicRail(page, 'Grades'), { settle: 1000 });
  await me.click(page.getByRole('button', { name: /Algebra I — Period 1/ }).first(), { settle: 1200 });
  const chooser = page.getByLabel('Gradebook assignment');
  await chooseFromSelect(me, chooser, 'Two-Step Equations on the Balance');
  await me.pause(3200);
  const text = await bodyText(page);
  if (!/12 STUDENTS/i.test(text)) throw new Error('the Algebra I class does not show twelve students on the balance lesson');
  await recording.stop();
  await page.close();
};

/** Devon Hale, who has not started: the flagged one-side move, then the solution. Returns the context for the teacher look-back. */
export const shot1StudentBalance = async ({ context, random, pace, clip, notes }) => {
  const { page } = await openPage(context, `${HARNESS}${FRESH}${asStudent(IDS.devon)}`);
  await setViewportHeight(page, TALL);
  const me = new Person(page, random, pace);
  await me.moveTo(900, 700); // the pointer is already somewhere on the page, not in the corner
  await openLesson(me, 'Two-Step Equations on the Balance');
  const text = await bodyText(page);
  if (!text.includes('Solve 4x + 7 = 31 on the balance')) throw new Error('Start did not open 4x + 7 = 31');
  await page.evaluate(() => window.scrollTo(0, 0)); // the app scrolled a little as the lesson opened
  await page.waitForTimeout(500);
  const host = page.locator('main').first();
  const recording = await clip('shot1-student-balance', { x: 0, y: 360, width: 1280, height: 720 }, page);
  const began = Date.now();
  await me.pause(1500);
  await me.click(opButton(host, 'Subtract'), { settle: 500 });
  await typeInto(me, '7');
  await me.pause(600);
  await me.click(host.locator('button.algebra-pickup-button'), { settle: 700 });
  await me.click(host.locator('[aria-label$="on the left side"]').first(), { settle: 100 });
  // THE FLAGGED MOVE: held for about two seconds; the video opens on it.
  await page.locator('.algebra-balance-status', { hasText: 'Balance not restored' }).first().waitFor({ timeout: 10000 });
  const flagAt = (Date.now() - began) / 1000;
  await page.waitForTimeout(2200);
  notes.flag = { appearsAtSeconds: Number(flagAt.toFixed(1)), heldUntilSeconds: Number(((Date.now() - began) / 1000).toFixed(1)) };
  await me.click(host.locator('[aria-label$="on the right side"]').first(), { settle: 900 });
  if (await page.locator('.algebra-balance-status').count()) throw new Error('the flag stayed after the move was placed on both sides');
  await me.click(host.locator('[data-term-text="- 7"][aria-label$="select to cancel"]').first(), { settle: 1000 });
  await simplifyRight(me, host, '24');
  await balancedMove(me, host, 'Divide by', '4');
  await me.click(host.locator('[aria-label$="mark this factor for cancellation"]').first(), { settle: 1000 });
  await simplifyRight(me, host, '6');
  await me.pause(700);
  await me.click(page.getByRole('button', { name: /^Submit — uses 1 of 3 tries/ }).first(), { settle: 200 });
  const recorded = page.getByText('Answer recorded by MathMaster', { exact: false }).first();
  await recorded.waitFor({ timeout: 20000 });
  notes.recordedBox = await recorded.boundingBox();
  await me.pause(2400);
  await recording.stop();
};

/** The teacher's look-back at Devon's steps: the same school, as another tab. */
export const shot1TeacherInspect = async ({ context, random, pace, clip, page: studentPage }) => {
  const { page } = await openPage(context, `${HARNESS}${SAME}`);
  await setViewportHeight(page, WIDE);
  const me = new Person(page, random, pace);
  await me.moveTo(640, 380);
  await warm(me, ['Students']);
  const recording = await clip('shot1-teacher-inspect', null, page);
  await me.pause(1200);
  await openStudentProfile(me, 'Hale', 'Hale, Devon');
  const dialog = await inspectBalanceQuestion(me, 2);
  await me.pause(2200);
  await revealSteps(me, dialog);
  await me.pause(3800);
  await recording.stop();
};

export const openStudentProfile = async (me, lastName, roster) => {
  const { page } = me;
  await me.click(classicRail(page, 'Students'), { settle: 900 });
  const search = page.getByPlaceholder('Search student or class');
  await me.click(search, { settle: 200 });
  await typeInto(me, lastName);
  await me.pause(900);
  await me.click(page.getByRole('button', { name: roster }).first(), { settle: 900 });
  const drawer = page.locator('aside[aria-label^="Learning profile for"]');
  await drawer.waitFor({ timeout: 30000 });
  await me.pause(900);
  return drawer;
};
export const inspectBalanceQuestion = async (me, number, { inspect = true } = {}) => {
  const { page } = me;
  const drawer = page.locator('aside[aria-label^="Learning profile for"]');
  await me.click(drawer.locator('li', { hasText: 'Two-Step Equations on the Balance' }).getByRole('button', { name: 'Work' }), { settle: 1200 });
  const card = page.locator('article', { hasText: `Question ${number}` });
  await card.first().waitFor({ timeout: 30000 });
  if (!inspect) return null;
  await me.click(card.getByRole('button', { name: 'Inspect Response / Override Grade' }).first(), { settle: 600 });
  const dialog = page.getByRole('dialog', { name: 'Student Response Inspector' });
  await dialog.waitFor({ timeout: 30000 });
  await me.pause(1500);
  return dialog;
};

// ------------------------------------------------------------------ more helpers
/** Open a native menu and choose an entry by its words, with the arrow keys, as a person does. */
const chooseFromSelect = async (me, select, label) => {
  const options = await select.locator('option').evaluateAll((items) => items.map((item) => item.textContent.trim()));
  const target = options.findIndex((text) => text.includes(label));
  if (target < 0) throw new Error(`no menu entry "${label}" in ${JSON.stringify(options.slice(0, 8))}`);
  const current = await select.evaluate((element) => element.selectedIndex);
  await me.click(select, { settle: 500 });
  const key = target >= current ? 'ArrowDown' : 'ArrowUp';
  for (let step = 0; step < Math.abs(target - current); step += 1) { await me.page.keyboard.press(key); await me.page.waitForTimeout(Math.round(220 * me.pace)); }
  await me.pause(300);
  await me.page.keyboard.press('Enter');
  await me.pause(700);
  const chosen = await select.evaluate((element) => element.options[element.selectedIndex].textContent.trim());
  if (!chosen.includes(label)) throw new Error(`the menu chose "${chosen}", not "${label}"`);
};
/** A short, slow scroll with the wheel. */
const scrollBy = async (me, pixels, { seconds = 1.6 } = {}) => {
  const steps = Math.max(6, Math.round((seconds * 1000 * me.pace) / 40));
  for (let step = 0; step < steps; step += 1) { await me.page.mouse.wheel(0, pixels / steps); await me.page.waitForTimeout(40); }
  await me.pause(500);
};
/** Scroll the wheel with the pointer over `locator` (a dialog, a table). */
const wheelOver = async (me, locator, dx, dy, { seconds = 1.6 } = {}) => {
  const box = await locator.boundingBox();
  await me.moveTo(box.x + box.width / 2, box.y + Math.min(box.height / 2, 330));
  await me.pause(300);
  const steps = Math.max(6, Math.round((seconds * 1000 * me.pace) / 40));
  for (let step = 0; step < steps; step += 1) { await me.page.mouse.wheel(dx / steps, dy / steps); await me.page.waitForTimeout(40); }
  await me.pause(500);
};
/** Wheel (quickly at first, slowing as it arrives) until the locator's top sits in the upper part of the window. */
const scrollToward = async (me, locator, { top = 300 } = {}) => {
  for (let turn = 0; turn < 260; turn += 1) {
    const box = await locator.boundingBox();
    if (box && box.y >= 90 && box.y <= top) break;
    const distance = box ? box.y - 200 : 600;
    const step = Math.sign(distance) * Math.min(420, Math.max(45, Math.abs(distance) / 7));
    await me.page.mouse.wheel(0, step);
    await me.page.waitForTimeout(35);
  }
  await me.pause(600);
};
/** Wheel the dialog only as far as needed for its last step to show; the rest of the inspector stays below the fold. */
const revealSteps = async (me, dialog) => {
  const box = await dialog.boundingBox();
  await me.moveTo(box.x + box.width / 2, box.y + Math.min(box.height / 2, 330));
  await me.pause(300);
  const last = dialog.locator('li', { hasText: 'Divided both sides by 4' }).first();
  for (let turn = 0; turn < 40; turn += 1) {
    const at = await last.boundingBox();
    if (at && at.y + at.height <= 640) break;
    await me.page.mouse.wheel(0, 24);
    await me.page.waitForTimeout(40);
  }
  await me.pause(500);
};
/** Open the screens once before the take, so no "Loading…" screen is on camera (not recorded). */
const warm = async (me, labels) => {
  for (const label of labels) {
    await me.click(classicRail(me.page, label), { settle: 900 });
    await me.page.waitForTimeout(900);
  }
  await me.click(classicRail(me.page, 'Home'), { settle: 700 });
  await me.page.waitForTimeout(700);
  await me.moveTo(640, 380);
};
const teacherPage = async (context, query = FRESH) => {
  const { page } = await openPage(context, `${HARNESS}${query}`);
  await setViewportHeight(page, WIDE);
  return page;
};

// ------------------------------------------------------------------ SHOT 2
/** Finley Flores's steps in the inspector, then Tatum Lopez's partial credit. */
export const shot2TeacherSteps = async ({ context, random, pace, clip }) => {
  const page = await teacherPage(context);
  const me = new Person(page, random, pace);
  await me.moveTo(640, 380);
  await warm(me, ['Students']);
  const recording = await clip('shot2-teacher-steps', null, page);
  await me.pause(1200);
  await openStudentProfile(me, 'Flores', 'Flores, Finley');
  const work = page.locator('aside[aria-label^="Learning profile for"]').locator('li', { hasText: 'Two-Step Equations on the Balance' });
  await me.click(work.getByRole('button', { name: 'Work' }), { settle: 1500 });
  const text = await bodyText(page);
  if (!text.includes('33%')) throw new Error('the lesson does not read 33% for Finley');
  await me.pause(1800);
  const card = page.locator('article', { hasText: 'Question 2' });
  await card.first().waitFor({ timeout: 30000 });
  await me.click(card.getByRole('button', { name: 'Inspect Response / Override Grade' }).first(), { settle: 600 });
  const dialog = page.getByRole('dialog', { name: 'Student Response Inspector' });
  await dialog.waitFor({ timeout: 30000 });
  await me.pause(2200);
  await revealSteps(me, dialog);
  const inspected = (await dialog.innerText()).replace(/\s+/g, ' ');
  if (!/Subtracted 7 from both sides.*Divided both sides by 4/.test(inspected) || !inspected.includes('Correct / 100%')) throw new Error('the inspector does not show Finley\'s two steps, Correct 100%');
  await me.pause(3500);
  await me.click(dialog.getByRole('button', { name: 'Close' }).first(), { settle: 1000 });
  // The profile drawer may still be open: close it, then find Tatum.
  const drawer = page.locator('aside[aria-label^="Learning profile for"]');
  if (await drawer.count()) {
    const closeDrawer = drawer.getByRole('button', { name: 'Close' }).first();
    if (await closeDrawer.count()) await me.click(closeDrawer, { settle: 900 });
  }
  const search = page.getByPlaceholder('Search student or class');
  if (!(await search.count())) await me.click(classicRail(page, 'Students'), { settle: 900 });
  await me.click(search, { settle: 200 });
  await page.keyboard.press('Control+A');
  await typeInto(me, 'Lopez');
  await me.pause(900);
  await me.click(page.getByRole('button', { name: 'Lopez, Tatum' }).first(), { settle: 900 });
  await drawer.waitFor({ timeout: 30000 });
  await me.pause(700);
  await me.click(drawer.locator('li', { hasText: 'Two-Step Equations on the Balance' }).getByRole('button', { name: 'Work' }), { settle: 1200 });
  const q2 = page.locator('article', { hasText: 'Question 2' }).first();
  await q2.waitFor({ timeout: 30000 });
  if (!(await q2.innerText()).replace(/\s+/g, ' ').includes('33% credit')) throw new Error('Tatum\'s question 2 does not show 33% credit');
  await q2.scrollIntoViewIfNeeded();
  await me.pause(3800);
  await recording.stop();
  await page.close();
};

// ------------------------------------------------------------------ SHOT 3
export const shot3TeacherTeks = async ({ context, random, pace, clip }) => {
  const page = await teacherPage(context);
  const me = new Person(page, random, pace);
  await me.moveTo(640, 380);
  await warm(me, ['Assignments']);
  const recording = await clip('shot3-teacher-teks', null, page);
  await me.pause(1200);
  await me.click(classicRail(page, 'Assignments'), { settle: 1000 });
  await me.click(page.getByText(/^Library copies/).first(), { settle: 1000 });
  await me.click(page.getByRole('button', { name: 'More actions for Two-Step Equations — Practice' }), { settle: 700 });
  await me.click(page.getByRole('menuitem', { name: 'Edit Questions' }).or(page.getByRole('button', { name: 'Edit Questions' })).first(), { settle: 1800 });
  const text = await bodyText(page);
  if ((text.match(/TEKS A\.5A/g) || []).length < 4) throw new Error('the four questions do not each show TEKS A.5A');
  await me.pause(2200);
  await scrollBy(me, 380);
  await me.pause(1800);
  await scrollBy(me, 380);
  await me.pause(2200);
  await recording.stop();
  await page.close();
};

export const shot3TeacherByTeks = async ({ context, random, pace, clip }) => {
  const page = await teacherPage(context);
  const me = new Person(page, random, pace);
  await me.moveTo(640, 380);
  await warm(me, ['TEKS & Mastery']);
  const recording = await clip('shot3-teacher-by-teks', null, page);
  await me.pause(1200);
  await me.click(classicRail(page, 'TEKS & Mastery'), { settle: 1500 });
  await chooseFromSelect(me, page.getByLabel('Class', { exact: true }), 'Algebra I — Period 1');
  await me.pause(2000);
  const records = Number((await bodyText(page)).match(/(\d+) Algebra I question records/)?.[1] || 0);
  if (!records) throw new Error('TEKS & Mastery reads 0 Algebra I question records');
  const matrix = page.getByRole('region', { name: 'Student mastery matrix' });
  const matrixText = (await matrix.innerText()).replace(/\s+/g, ' ');
  if (!matrixText.includes('A.5A')) throw new Error('the Student Matrix has no A.5A column');
  await scrollToward(me, matrix, { top: 330 });
  await me.pause(2200);
  // the matrix is wider than its box: slide it across to the A.5A column
  await wheelOver(me, matrix, 440, 0, { seconds: 2.0 });
  await me.pause(3800);
  await me.click(page.getByRole('button', { name: 'Item Analysis', exact: true }), { settle: 1800 });
  const items = (await bodyText(page)).match(/Two-Step Equations on the Balance Q1 · stepAlgebra A\.5A DOK 2 \S+ · B3 \S+ (\d+)/);
  if (!Number(items?.[1] || 0)) throw new Error('Item Analysis shows no responses to Q1');
  const balanceRows = page.locator('tr', { hasText: 'Two-Step Equations on the Balance' }).first();
  await scrollToward(me, balanceRows, { top: 260 });
  await me.pause(4200);
  await recording.stop();
  await page.close();
};

export const shot3TeacherAssign = async ({ context, random, pace, clip }) => {
  const page = await teacherPage(context);
  const me = new Person(page, random, pace);
  await me.moveTo(640, 380);
  await warm(me, ['Library']);
  const recording = await clip('shot3-teacher-assign', null, page);
  await me.pause(1200);
  await me.click(classicRail(page, 'Library'), { settle: 1500 });
  const assign = page.locator('div').filter({ hasText: /^Two-Step Equations — Practice/ }).filter({ has: page.getByRole('button', { name: /^Assign/ }) }).last().getByRole('button', { name: /^Assign/ }).first();
  await me.pause(900);
  await me.click(assign, { settle: 1200 });
  await me.click(page.getByRole('checkbox', { name: /Algebra I — Period 1/ }), { settle: 900 });
  await me.click(page.getByRole('button', { name: 'Save Dates' }), { settle: 900 });
  const create = page.getByRole('dialog').getByRole('button', { name: 'Create & Assign' });
  await create.waitFor({ timeout: 30000 });
  await me.pause(2800);
  await me.click(create, { settle: 2200 });
  const text = await bodyText(page);
  if (!/Two-Step Equations — Practice .{0,120}Classes: Algebra I — Period 1/.test(text)) throw new Error('Create & Assign did not give the practice to Algebra I — Period 1');
  // the notices that slide in over the corner are read and closed, one by one
  await me.pause(1200);
  for (let closed = 0; closed < 6 && await page.getByRole('button', { name: 'Dismiss notification' }).count(); closed += 1) {
    await me.click(page.getByRole('button', { name: 'Dismiss notification' }).first(), { settle: 500 });
  }
  const practice = page.locator('article', { hasText: 'Two-Step Equations — Practice' }).first();
  await scrollToward(me, practice, { top: 330 });
  await me.pause(3200);
  await recording.stop();
  await page.close();
};

/** Devon in the STAAR review's STAAR-mode practice: the STAAR screen is the work, so the whole window is the clip. */
export const shot3StudentStaar = async ({ context, random, pace, clip }) => {
  const { page } = await openPage(context, `${HARNESS}${FRESH}${asStudent(IDS.devon)}`);
  await setViewportHeight(page, WIDE);
  const me = new Person(page, random, pace);
  await me.moveTo(900, 500);
  await openLesson(me, 'Linear Equations and Functions — STAAR Review');
  await page.locator('select').first().selectOption({ label: 'Practice Q1' }); // the student's menu: off camera
  await page.waitForTimeout(2500);
  if (await page.locator('[data-staar-warning="yes"]').count()) await page.locator('[data-staar-warning="yes"]').click();
  await page.locator('[data-staar-shell]').first().waitFor({ timeout: 30000 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1200);
  const recording = await clip('shot3-student-staar', null, page);
  await me.pause(2400);
  // the tools along the top, then the graphing calculator
  await me.click(page.getByRole('button', { name: /^Calculator/ }).first(), { settle: 900 });
  await me.click(page.getByRole('button', { name: 'Graphing Calculator' }), { settle: 2200 });
  await me.pause(600);
  await typeInto(me, 'y=4(x-3)', { quick: true });
  await page.keyboard.press('Enter');
  await me.pause(900);
  await typeInto(me, 'y=2(x+5)', { quick: true });
  await me.pause(1200);
  for (let zoom = 0; zoom < 3; zoom += 1) await me.click(page.locator('.gc-zoom button[aria-label="Zoom out"]').first(), { settle: 650 });
  await me.pause(2600);
  await me.click(page.getByRole('button', { name: 'Close graphing calculator' }), { settle: 1200 });
  await me.click(page.locator('math-field').first(), { settle: 300 });
  await typeInto(me, '11');
  await me.pause(2600);
  await recording.stop();
};

// ------------------------------------------------------------------ SHOT 4
/** Oakley Garza (Algebra II Period 3), straight to the 3x3 system: one elimination step. Leaves the page open for the planes. */
export const shot4StudentElimination = async ({ context, random, pace, clip, state }) => {
  const { page } = await openPage(context, `/assignments/${IDS.threeBy3}/classwork/2${SAME}${asStudent(IDS.oakley)}`, { settle: 3500 });
  await setViewportHeight(page, TALL);
  state.page = page;
  const me = new Person(page, random, pace);
  await me.moveTo(900, 640);
  const workflow = page.locator('.mathmaster-reduction-workflow');
  await workflow.waitFor({ timeout: 30000 });
  // a notice about the Warm-Up slides in over the corner of the work: the student closes it
  const notice = page.getByRole('button', { name: /^(Close|Dismiss)/ }).filter({ has: page.locator(':scope') });
  await page.waitForTimeout(1500);
  const toast = page.locator('[role="status"], [role="alert"], [class*="toast" i]').filter({ hasText: 'Warm-Up is active' }).first();
  if (await toast.count()) {
    const dismiss = toast.getByRole('button').first();
    if (await dismiss.count()) await me.click(dismiss, { settle: 700 });
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  const box = await workflow.boundingBox();
  const crop = { x: 60, y: Math.max(0, Math.round(box.y - 80)), width: 1160, height: 652.5 };
  state.eliminationCrop = crop;
  const recording = await clip('shot4-student-elimination', crop, page);
  await me.pause(1800);
  await me.click(workflow.locator('button[aria-label="Eliminate y"]').first(), { settle: 900 });
  await me.click(workflow.getByRole('button', { name: 'Equation 1 and Equation 2', exact: true }).first(), { settle: 900 });
  const round = page.locator('.mathmaster-elim-round[data-round="round1"]');
  await me.click(round.locator('button[aria-label="Add Equation 2 to Equation 1"]'), { settle: 1100 });
  await me.click(round.locator('button[aria-label^="Mark the y term"]').first(), { settle: 700 });
  await me.click(round.locator('button[aria-label^="Mark the y term"]').first(), { settle: 1000 });
  for (const [label, value] of [['Combined x term', 'x'], ['Combined z term', '3z'], ['Combined right side', '18']]) {
    await me.click(round.locator(`math-field[aria-label="${label}"]`), { settle: 250 });
    await typeInto(me, value);
    await me.pause(500);
  }
  await me.click(round.getByRole('button', { name: 'Check my combination' }), { settle: 900 });
  if (!(await round.evaluate((element) => element.classList.contains('is-complete')))) throw new Error('the first elimination round did not complete');
  if (!(await round.innerText()).replace(/\s+/g, ' ').includes('x + 3z = 18')) throw new Error('R1 is not x + 3z = 18');
  await me.pause(3200);
  await recording.stop();
};

/** The same system as three planes in 3D, turned slowly so depth shows. */
export const shot4Student3dPlanes = async ({ context, random, pace, clip, state }) => {
  const { page } = state;
  const me = new Person(page, random, pace);
  await me.moveTo(1000, 300);
  await chooseFromSelectQuiet(page, 'Classwork Q1'); // the student's question menu: off camera
  await page.waitForTimeout(3500);
  const text = await bodyText(page);
  if (!text.includes('Three-Plane Systems') || !text.includes('Show plane 3')) throw new Error('the three-plane view did not open');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
  const svg = page.locator('main svg[aria-label="Three planes in 3D"]').first();
  const first = await svg.boundingBox();
  const top = Math.round(first.y - 98);
  const crop = { x: 60, y: top, width: 1160, height: 652.5 };
  state.planesCrop = crop;
  const recording = await clip('shot4-student-3d-planes', crop, page);
  await me.pause(2500);
  const box = await svg.boundingBox();
  const cx = box.x + box.width / 2; const cy = box.y + box.height / 2;
  // take control from the auto-rotation: slow drags, left and right, then up and down
  await me.drag(cx - 170, cy, cx + 170, cy, { seconds: 3.4, bendY: 14 });
  await me.pause(900);
  await me.drag(cx + 150, cy - 40, cx - 190, cy + 20, { seconds: 3.6, bendY: -12 });
  await me.pause(900);
  await me.drag(cx, cy - 110, cx + 30, cy + 110, { seconds: 3.0 });
  await me.pause(1200);
  // each plane can be shown or hidden
  await me.click(page.getByRole('checkbox', { name: 'Show plane 2' }), { settle: 1800 });
  await me.click(page.getByRole('checkbox', { name: 'Show plane 2' }), { settle: 1600 });
  await me.drag(cx - 120, cy + 30, cx + 140, cy - 10, { seconds: 3.0 });
  await me.pause(2200);
  await recording.stop();
};
const chooseFromSelectQuiet = async (page, label) => { await page.locator('select').first().selectOption({ label }); };
