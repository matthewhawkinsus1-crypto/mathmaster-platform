// A LESSON GIVEN TO MORE CLASSES THAN ONE SAVE CARRIES, AGAINST THE REAL APP IN MEMORY.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/manyClassJourneys.mjs
//
// Same harness as journeys.mjs (real App.jsx, firebase/* faked, invented
// school); same environment variables. `&manyClasses=1` gives the teacher eight
// Algebra II sections, each mapped to a Google Classroom course of its own.
// The lesson is a real one, made through the creator. The three saves that
// name a lesson's classes are pressed as a teacher presses them
// (src/platform/authoring/assignmentClassSaves.js):
//
//   M1  Dates & Classes, the lesson's one class taken off and seven others put
//       on: two saves, the class it had with five of the seven, then the
//       seven; one lesson; the Classroom post is sent the seven courses
//   M2  the same with the second save refused: the six classes of the first
//       save are stored, the teacher reads which have it and which do not, and
//       the Classroom post is sent those six courses only
//   M3  Review / Edit Setup, seven classes added: two saves, six classes then
//       all eight; one lesson; Google Classroom is sent the lesson's id (it
//       reads the stored classes); "Assignment setup updated" is said
//   M4  the same with the second save refused: as M2, and "Assignment setup
//       updated" is NOT said after "Setup saved, but not for every class"
//   M5  Create & Assign to seven classes: one lesson is made, with six classes
//       and then seven; the Classroom post is sent seven courses
//   M6  the same with the second save refused: one lesson, six classes, the
//       teacher reads which have it and which do not, six courses
//   M8 to M10  M2, M4 and M6 with the teacher pressing "Try the rest again": the refused save is tried once
//       more and taken, and each ends as its whole save does (M1, M3, M5); in M2, M4 and M6 the teacher
//       says "Not now" to the same question
//   M11  M8, but a colleague changes the lesson's classes while the question is open: nothing more is written
//       and the teacher is told why
//   M7  Dates & Classes, seven classes added and the lesson's own class kept:
//       as on main, that is a new delivery, reviewed and made by Create &
//       Assign; the lesson is unchanged and ONE more is made, for the seven
//
// The harness refuses a save where it is told to; whether the real rules take
// each step is the emulator's to say (tests/rules), not this file's.
//
// MANY_JOURNEYS=M2,M4 runs only those. Exit code 1 on any finding. Screenshots in tests/browser/artifacts/manyClasses/.
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { MANY_CLASSES } from './fixture.js';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ARTIFACTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../artifacts/manyClasses');
const AGAIN = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html?manyClasses=1&classroom=connected`;
const PAGE = `${AGAIN}&reset=1`;
mkdirSync(ARTIFACTS, { recursive: true });
const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const LESSON = new URL('../../../teacher-import-jsons/algebra2-honors-module1/L1_Day1_Interval_Domain_Range.json', import.meta.url);
const LESSON_TITLE = JSON.parse(readFileSync(LESSON, 'utf8')).assignment.title;
// Every change to a review re-runs its whole pre-flight on the page (see dol2ReviewHonorsJourneys.mjs).
const REVIEW_MS = 300_000;
const FIRST = 'c-alg2-p3';
const ADDED = MANY_CLASSES.map((entry) => entry.classId);
const nameOf = (classId) => (classId === FIRST ? 'Algebra II — Period 3' : MANY_CLASSES.find((entry) => entry.classId === classId).name);
const periodOf = (classId) => `Period ${classId.slice('c-alg2-p'.length)}`;
const courseOf = (classId) => (classId === FIRST ? 'course-alg2-p3' : `course-many-p${classId.slice('c-alg2-p'.length)}`);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sorted = (list) => [...list].sort();
// MANY_JOURNEYS=M2,M4 runs only those.
const wanted = (journey) => !process.env.MANY_JOURNEYS || process.env.MANY_JOURNEYS.split(',').includes(journey);
const findings = [];
const debug = [];
const expect = (journey, condition, detail) => { if (!condition) findings.push(`${journey}: ${detail}`); return condition; };

const assignments = async (page, address) => {
  await page.goto(address);
  await page.getByRole('heading', { name: 'Instructor Dashboard' }).waitFor({ timeout: 90_000 });
  await page.waitForTimeout(2500);
  await page.locator('nav, aside').getByRole('button', { name: /Assignments(\s*\(\d+\))?$/ }).first().click();
  await page.waitForTimeout(1500);
};
const importLesson = async (page) => {
  const creator = page.locator('summary', { hasText: 'Create and Assign' }).first();
  if (!(await creator.evaluate((summary) => summary.parentElement.open))) await creator.click();
  await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: 'lesson.json', mimeType: 'application/json', buffer: readFileSync(LESSON) });
  const review = page.locator('[aria-label="Lesson pre-flight review"]');
  await review.waitFor({ timeout: REVIEW_MS });
  return review;
};
const open = async () => {
  const context = await newSchoolContext(browser, { viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => findings.push(`page error: ${error.message}`));
  await assignments(page, PAGE);
  return { context, page };
};
// A real lesson, made through the creator and saved to the Library, then given to the first class as an
// assigned lesson is stored (setupGuardJourneys.mjs), posted to Google Classroom when assigned.
const openWithLesson = async () => {
  const { context, page } = await open();
  const before = await lessons(page);
  const review = await importLesson(page);
  await review.locator('footer').getByRole('button', { name: /^(Save to Library|Save)$/ }).click({ timeout: REVIEW_MS });
  await review.waitFor({ state: 'detached', timeout: REVIEW_MS });
  const [key] = (await lessons(page)).filter((entry) => !before.includes(entry));
  await page.evaluate(([target, classId, period]) => {
    const db = window.__mmHarnessStore;
    db.set(target, {
      ...db.get(target), assignedClassIds: [classId], assignedClassPeriods: [period], rigorVariant: 'standard', dueAt: '2026-12-18T23:59:00.000Z', dueDate: '2026-12-18', libraryOnly: false,
      classroomPackage: { ...db.get(target).classroomPackage, enabled: true, assignmentPost: { ...db.get(target).classroomPackage?.assignmentPost, publishMode: 'whenAssigned' } },
    });
  }, [key, FIRST, periodOf(FIRST)]);
  await assignments(page, AGAIN);
  const menu = page.getByRole('button', { name: `More actions for ${LESSON_TITLE}` }).first();
  await menu.waitFor({ state: 'attached', timeout: 30_000 });
  if (!(await menu.isVisible())) {
    const folded = page.locator('details:not([open])').filter({ has: menu });
    for (let index = 0; index < await folded.count(); index += 1) await folded.nth(index).evaluate((details) => { details.open = true; });
  }
  await menu.scrollIntoViewIfNeeded();
  return { context, page, key, menu };
};
const store = (page, key) => page.evaluate((id) => window.__mmHarnessStore.get(id), key);
const lessons = (page) => page.evaluate(() => window.__mmHarnessStore.paths('assignments/').filter((key) => key.split('/').length === 2));
// Every save of a lesson's classes this page made, in order, and what the Classroom post was sent.
const classSaves = (page, key) => page.evaluate((id) => window.__mmHarnessStore.stats().clientWrites
  .filter((write) => write.op === 'update' && write.path === id).map((write) => JSON.parse(write.payload).assignedClassIds).filter(Array.isArray), key);
const posts = (page, id, name = 'publishAssignmentToClassrooms') => page.evaluate(([lessonId, call]) => (window.__mmHarness.classroomPosts || []).filter((post) => post.assignmentId === lessonId && post.name === call).map((post) => post.courseIds), [id, name]);
const begin = (page) => page.evaluate(() => { window.__mmHarnessStore.resetStats(); window.__mmHarness.classroomPosts = []; });
const said = async (page) => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
const shot = (page, name) => page.screenshot({ path: path.join(ARTIFACTS, `${name}.png`) });

// The first class with the seven: six classes, then all eight (Review / Edit Setup).
const WHOLE = [FIRST, ...ADDED];
// The first class taken off and the seven put on: it stays, first, with five of them, and the last save takes it off
// (Dates & Classes; a lesson's first class says whose lesson it is, assignmentClassSaves.js).
const SWAP_STEP_ONE = [FIRST, ...ADDED.slice(0, 5)];
const partWordsOf = (stepOne, whole) => {
  const notSaved = whole.filter((classId) => !stepOne.includes(classId));
  // A class taken off that the stopped save left on is said by name (the held first class).
  const stillOn = stepOne.filter((classId) => !whole.includes(classId));
  const still = stillOn.length === 1 ? ` ${nameOf(stillOn[0])} is still on it. Open Dates & Classes and take it off again.` : '';
  if (stillOn.length > 1) throw new Error('this journey has one held class at most');
  return `These classes have it now: ${stepOne.map(nameOf).join(', ')}.${still} These do NOT have it: ${notSaved.map(nameOf).join(', ')}. Open Dates & Classes on this assignment and add ${notSaved.length === 1 ? 'that class' : 'those classes'} again. MathMaster will make a separate copy of this lesson for ${notSaved.length === 1 ? 'it' : 'them'}.`;
};

// A save that stopped asks before it gives up (the owner's yes to Q408): the question never sends the teacher to add
// the classes again, and the answer is one of two buttons.
const QUESTION = 'Try the rest again? It finishes this same lesson; no copy is made.';
const answerStopped = async (journey, page, button) => {
  const dialog = page.getByRole('alertdialog');
  const asked = await dialog.waitFor({ timeout: 20_000 }).then(() => true, () => false);
  if (!expect(journey, asked, 'a save that stopped does not ask whether to try the rest again')) return;
  const text = (await dialog.innerText()).replace(/\s+/g, ' ');
  expect(journey, text.includes(QUESTION) && text.includes('NOT have it yet') && !text.includes('separate copy') && !text.includes('Dates & Classes'), `the question reads: ${text}`);
  await dialog.getByRole('button', { name: button, exact: true }).click();
  await dialog.waitFor({ state: 'detached', timeout: 20_000 }).catch(() => expect(journey, false, 'the question stays open after it is answered'));
};

const check = async (journey, page, key, { refused, before, whole = WHOLE, stepOne = whole.slice(0, 6), posted = true }) => {
  const id = key.split('/')[1];
  const record = await store(page, key);
  const saves = await classSaves(page, key);
  const sent = await posts(page, id);
  const expected = refused ? stepOne : whole;
  const partWords = partWordsOf(stepOne, whole);
  expect(journey, same(record.assignedClassIds, expected), `the lesson's classes are ${JSON.stringify(record.assignedClassIds)}`);
  expect(journey, same(sorted(record.assignedClassPeriods), sorted(expected.map(periodOf))), `the lesson's periods are ${JSON.stringify(record.assignedClassPeriods)}`);
  expect(journey, same(saves, refused ? [stepOne] : [stepOne, whole]), `the saves of its classes were ${JSON.stringify(saves)}`);
  expect(journey, same(await lessons(page), before), 'the number of lessons changed');
  if (posted) expect(journey, sent.length >= 1 && sent.every((courseIds) => same(sorted(courseIds), sorted(expected.map(courseOf)))), `the Classroom post was sent ${JSON.stringify(sent)}`);
  // Review / Edit Setup sends Google Classroom the lesson's id and no list of courses: the server reads the classes
  // the lesson has stored, which are the ones checked above. It makes no new post from this screen (as on main).
  else expect(journey, same(await posts(page, id, 'updateAssignmentClassroomPublications'), [null]) && sent.length === 0, `Google Classroom was sent ${JSON.stringify(await page.evaluate(() => window.__mmHarness.classroomPosts))}`);
  expect(journey, !(await said(page)).includes('Classroom needs attention'), 'the Classroom step failed');
  if (process.env.MANY_DEBUG) debug.push({ journey, calls: await page.evaluate(() => window.__mmHarness.calls.map((call) => call.name)), unimplemented: await page.evaluate(() => window.__mmHarness.unimplementedCalls) });
  const text = await said(page);
  expect(journey, text.includes(partWords) === refused, refused ? `the teacher is not told which classes have it (${text.slice(-400)})` : 'a whole save says a class was left off');
  return text;
};

// Each save three ways: whole; the second write refused and the teacher saying "Not now"; the second write refused
// once and the teacher pressing "Try the rest again" (M8 to M10), which must end as a whole save does: the same
// lesson, every class, no second lesson, and nothing said of a class left off.
for (const [armed, again] of [[false, false], [true, false], [true, true]]) {
  const refused = armed && !again;
  // Dates & Classes ----------------------------------------------------------
  dates: {
    const journey = again ? 'M8' : refused ? 'M2' : 'M1';
    if (!wanted(journey)) break dates;
    const { context, page, key, menu } = await openWithLesson();
    const card = page.locator('article').filter({ has: menu }).first();
    await menu.click();
    await page.getByRole('menuitem', { name: 'Dates & Classes' }).click();
    await page.waitForTimeout(500);
    await card.getByRole('checkbox', { name: new RegExp(`^${nameOf(FIRST)}( ·|$)`) }).uncheck();
    for (const classId of ADDED) await card.getByRole('checkbox', { name: new RegExp(`^${nameOf(classId)}( ·|$)`) }).check();
    const before = await lessons(page);
    await begin(page);
    if (armed) await page.evaluate((target) => window.__mmHarnessStore.refuseUpdateOf(target, 2), key);
    await card.getByRole('button', { name: 'Save Dates' }).click();
    if (armed) await answerStopped(journey, page, again ? 'Try the rest again' : 'Not now');
    await page.waitForTimeout(2500);
    const text = await check(journey, page, key, { refused, before, whole: ADDED, stepOne: SWAP_STEP_ONE });
    expect(journey, text.includes('Dates saved, but not for every class') === refused, 'the heading of a part save');
    expect(journey, !text.includes('Dates and classes not saved'), 'a save that went through, whole or in part, is called not saved');
    expect(journey, await card.getByRole('button', { name: 'Save Dates' }).count() === 0, 'the editor stays open after a save that went through');
    await shot(page, journey.toLowerCase());
    await context.close();
  }
  // Review / Edit Setup ------------------------------------------------------
  setup: {
    const journey = again ? 'M9' : refused ? 'M4' : 'M3';
    if (!wanted(journey)) break setup;
    const { context, page, key, menu } = await openWithLesson();
    await menu.click();
    await page.getByRole('menuitem', { name: 'Review / Edit Setup' }).first().click();
    const review = page.locator('[aria-label="Lesson pre-flight review"]');
    await review.waitFor({ timeout: REVIEW_MS });
    await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Classes/ }).click({ timeout: REVIEW_MS });
    for (const classId of ADDED) await review.locator('label', { hasText: nameOf(classId) }).locator('input[type="checkbox"]').check({ timeout: REVIEW_MS });
    const before = await lessons(page);
    await begin(page);
    if (armed) await page.evaluate((target) => window.__mmHarnessStore.refuseUpdateOf(target, 2), key);
    await review.locator('footer').getByRole('button', { name: /^Save Setup$/ }).click({ timeout: REVIEW_MS });
    if (armed) await answerStopped(journey, page, again ? 'Try the rest again' : 'Not now');
    await review.waitFor({ state: 'detached', timeout: REVIEW_MS }).catch(() => {});
    await page.waitForTimeout(2500);
    const text = await check(journey, page, key, { refused, before, posted: false });
    expect(journey, text.includes('Setup saved, but not for every class') === refused, 'the heading of a part save');
    // The green message is for a whole save only: after a part save a teacher would believe it.
    expect(journey, text.includes('Assignment setup updated') === !refused, refused ? '"Assignment setup updated" is said after a part save' : '"Assignment setup updated" is not said after a whole save');
    expect(journey, !text.includes('Assignment setup not saved'), 'a save that went through, whole or in part, is called not saved');
    await shot(page, journey.toLowerCase());
    await context.close();
  }
  // Create & Assign ----------------------------------------------------------
  create: {
    const journey = again ? 'M10' : refused ? 'M6' : 'M5';
    if (!wanted(journey)) break create;
    const { context, page } = await open();
    const review = await importLesson(page);
    await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Classes/ }).click({ timeout: REVIEW_MS });
    // Seven classes on a new lesson: six, then the seventh.
    const picked = WHOLE.slice(0, 7);
    for (const classId of picked) await review.locator('label', { hasText: nameOf(classId) }).locator('input[type="checkbox"]').check({ timeout: REVIEW_MS });
    const before = await lessons(page);
    await begin(page);
    if (armed) await page.evaluate(() => window.__mmHarnessStore.refuseNextUpdate());
    await review.locator('footer').getByRole('button', { name: /^Create & Assign$/ }).click({ timeout: REVIEW_MS });
    if (armed) await answerStopped(journey, page, again ? 'Try the rest again' : 'Not now');
    await review.waitFor({ state: 'detached', timeout: REVIEW_MS }).catch(() => {});
    await page.waitForTimeout(3000);
    const made = (await lessons(page)).filter((entry) => !before.includes(entry));
    if (expect(journey, made.length === 1, `${made.length} lessons were made, not one`)) {
      const [key] = made;
      const record = await store(page, key);
      const expected = refused ? picked.slice(0, 6) : picked;
      const sent = await posts(page, key.split('/')[1]);
      const later = await classSaves(page, key);
      expect(journey, record.title === LESSON_TITLE, `the lesson made is "${record.title}"`);
      expect(journey, same(record.assignedClassIds, expected), `the lesson's classes are ${JSON.stringify(record.assignedClassIds)}`);
      // The first six go with the lesson itself (one commit); only the seventh is a save after it.
      expect(journey, same(later.filter((list) => list.length === 7), refused ? [] : [picked]), `the saves after the lesson was made were ${JSON.stringify(later)}`);
      expect(journey, sent.length >= 1 && sent.every((courseIds) => same(sorted(courseIds), sorted(expected.map(courseOf)))), `the Classroom post was sent ${JSON.stringify(sent)}`);
      const text = await said(page);
      const words = `These classes have it now: ${picked.slice(0, 6).map(nameOf).join(', ')}. These do NOT have it: ${nameOf(picked[6])}. Open Dates & Classes on this assignment and add that class again. MathMaster will make a separate copy of this lesson for it.`;
      expect(journey, text.includes('Published, but not for every class') === refused && text.includes(words) === refused, refused ? `the teacher is not told which classes have it (${text.slice(-400)})` : 'a whole save says a class was left off');
    }
    await shot(page, journey.toLowerCase());
    await context.close();
  }
}

// M11: the question stands open, a colleague changes the lesson's classes, and the teacher presses "Try the rest
// again": the lesson is read again, nothing more is written (the colleague's class is still on it), and the teacher
// is told why.
if (wanted('M11')) {
  const journey = 'M11';
  const { context, page, key, menu } = await openWithLesson();
  const card = page.locator('article').filter({ has: menu }).first();
  await menu.click();
  await page.getByRole('menuitem', { name: 'Dates & Classes' }).click();
  await page.waitForTimeout(500);
  await card.getByRole('checkbox', { name: new RegExp(`^${nameOf(FIRST)}( ·|$)`) }).uncheck();
  for (const classId of ADDED) await card.getByRole('checkbox', { name: new RegExp(`^${nameOf(classId)}( ·|$)`) }).check();
  const before = await lessons(page);
  await begin(page);
  await page.evaluate((target) => window.__mmHarnessStore.refuseUpdateOf(target, 2), key);
  await card.getByRole('button', { name: 'Save Dates' }).click();
  const dialog = page.getByRole('alertdialog');
  if (expect(journey, await dialog.waitFor({ timeout: 20_000 }).then(() => true, () => false), 'a save that stopped does not ask')) {
    const theirs = [...SWAP_STEP_ONE, 'c-colleague'];
    await page.evaluate(([target, classIds]) => {
      const stored = window.__mmHarnessStore.exportDoc(target);
      window.__mmHarnessStore.importDoc(target, { ...stored, assignedClassIds: classIds });
    }, [key, theirs]);
    await dialog.getByRole('button', { name: 'Try the rest again', exact: true }).click();
    await page.waitForTimeout(2500);
    const record = await store(page, key);
    const text = await said(page);
    expect(journey, same(record.assignedClassIds, theirs), `the lesson's classes are ${JSON.stringify(record.assignedClassIds)}: the colleague's change was written over`);
    expect(journey, same(await classSaves(page, key), [SWAP_STEP_ONE]), `the saves of its classes were ${JSON.stringify(await classSaves(page, key))}`);
    expect(journey, same(await lessons(page), before), 'the number of lessons changed');
    expect(journey, await page.getByRole('alertdialog').count() === 0, 'the teacher is asked again after the lesson was found changed');
    expect(journey, text.includes('Dates saved, but not for every class') && text.includes('This lesson’s classes were changed while the question was open, so nothing more was saved.'), `the teacher is not told why nothing more was saved (${text.slice(-500)})`);
  }
  await shot(page, 'm11');
  await context.close();
}

if (wanted('M7')) {
  // Dates & Classes, classes added and the lesson's own kept: a new delivery, as on main.
  const { context, page, key, menu } = await openWithLesson();
  const card = page.locator('article').filter({ has: menu }).first();
  await menu.click();
  await page.getByRole('menuitem', { name: 'Dates & Classes' }).click();
  await page.waitForTimeout(500);
  for (const classId of ADDED) await card.getByRole('checkbox', { name: new RegExp(`^${nameOf(classId)}( ·|$)`) }).check();
  const before = await lessons(page);
  const was = JSON.stringify(await store(page, key));
  await begin(page);
  await card.getByRole('button', { name: 'Save Dates' }).click();
  const review = page.locator('[aria-label="Lesson pre-flight review"]');
  await review.waitFor({ timeout: REVIEW_MS });
  expect('M7', (await said(page)).includes('Review the added class delivery'), 'adding classes to a lesson that keeps its own does not open a review of the added delivery');
  await review.locator('footer').getByRole('button', { name: /^Create & Assign$/ }).click({ timeout: REVIEW_MS });
  await review.waitFor({ state: 'detached', timeout: REVIEW_MS }).catch(() => {});
  await page.waitForTimeout(3000);
  const made = (await lessons(page)).filter((entry) => !before.includes(entry));
  expect('M7', JSON.stringify(await store(page, key)) === was, 'the lesson itself was changed');
  if (expect('M7', made.length === 1, `${made.length} lessons were made for the added classes, not one`)) {
    const record = await store(page, made[0]);
    expect('M7', same(record.assignedClassIds, ADDED), `the added delivery's classes are ${JSON.stringify(record.assignedClassIds)}`);
    expect('M7', same((await classSaves(page, made[0])).filter((list) => list.length === 7), [ADDED]), `the saves after it was made were ${JSON.stringify(await classSaves(page, made[0]))}`);
  }
  await shot(page, 'm7');
  await context.close();
}

await browser.close();
if (process.env.MANY_DEBUG) console.log(JSON.stringify(debug, null, 1));
if (findings.length) {
  console.error(findings.join('\n'));
  process.exit(1);
}
console.log('A lesson given to more classes than one save carries is saved in steps, and a refused step is said.');
