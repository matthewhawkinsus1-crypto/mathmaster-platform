// TOGETHER TESTER, WALK 4. solverSupport ON (throwaway copy): the teacher's switch in Pre-Flight, reached from the Library's "Assign to class",
// saved with the assignment; then the Administration words as an ordinary teacher (a student with no class; no classes at all), in both teacher views.
import { device, tab, log, browser, text, shot, db, ORIGIN } from '../../../docs/handoffs/lanes/review-student-chromebook-day/rig/work.mjs';
import { seed } from '../../../docs/handoffs/lanes/review-student-chromebook-day/rig/seed.mjs';
import { putInLibrary } from './libraryLesson.mjs'; import { makeTeacher, teacherIn, side, checker } from './people.mjs';
const { check, bad } = checker(); await seed('questions=real'); await makeTeacher(); const title = await putInLibrary('teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations.json');
const t = await tab(await device(), 'teacher'); await teacherIn(t); await side(t, 'Classes'); await t.getByRole('button', { name: /Algebra I — Period 1/ }).first().click(); await t.waitForTimeout(800);
await side(t, 'Library'); await t.getByPlaceholder('Search title or folder').fill(title); await t.getByRole('button', { name: 'Assign to class' }).first().click(); const card = t.locator('[data-assignment-card="a-library"]');
await card.getByRole('checkbox', { name: /Algebra I — Period 1/ }).check(); await card.getByRole('button', { name: 'Save Dates' }).click();
const box = t.locator('[data-preflight-solver-support]'); await box.waitFor({ timeout: 20000 }).catch(() => {}); const there = check(await box.count() === 1, 'the solver switch is in the review');
if (there) { log('words:', (await box.innerText()).replace(/\s+/g, ' ')); await box.scrollIntoViewIfNeeded(); await shot(t, 'w4-solver-setting'); check(!(await box.locator('input').isChecked()), 'off at first'); await box.locator('input').check(); }
await t.getByRole('button', { name: 'Create & Assign' }).click(); await t.waitForTimeout(5000);
const made = (await db.collection('assignments').get()).docs.filter((d) => d.id !== 'a-library' && d.data().title === title).map((d) => d.data()); check(made[0]?.toolPolicy?.solverSupport === true, 'stored with the assignment', made.map((d) => d.toolPolicy)); check((await db.doc('assignments/a-library').get()).data().toolPolicy?.solverSupport === undefined, 'the Library copy is untouched');
// The Administration words.
await side(t, 'Students'); await t.getByRole('button', { name: 'Open', exact: true }).first().click(); await t.waitForTimeout(1500); const page = await text(t); check(/Your administrator manages class membership/.test(page), 'student page: says who manages membership'); await shot(t, 'w4-student-page');
await db.doc('grades/910002').update({ classId: null, classPeriod: 'Period 9' }); await db.doc('grades/910003').update({ classId: null, classPeriod: 'Period 9' }); await side(t, 'Home'); await t.waitForTimeout(4000);
const lines = async () => (await text(t)).split(' | ').filter((l) => /administrator|Administration|roster|belong/i.test(l)); log('Home, students on no roster:', JSON.stringify(await lines())); log('Administration buttons:', await t.getByRole('button', { name: /Administration/ }).count()); await shot(t, 'w4-home-no-roster');
for (const d of (await db.collection('classes').get()).docs) await d.ref.delete(); await t.reload(); await t.waitForTimeout(6000); log('Home, no classes:', JSON.stringify(await lines())); check(await t.getByRole('button', { name: /Administration/ }).count() === 0, 'no Administration button'); await shot(t, 'w4-home-no-classes');
await t.getByRole('button', { name: 'Try the new teacher view' }).click(); await t.waitForTimeout(5000); log('NEW view, no classes:', JSON.stringify(await lines()), (await text(t)).slice(0, 700)); await shot(t, 'w4-new-view-no-classes');
await browser.close(); console.log(bad() ? `${bad()} FAILED` : 'ALL OK'); process.exit(bad() ? 1 : 0);
