// TOGETHER TESTER, WALK 1. A teacher assigns a Library lesson with a class selected; a student works it.
// Real build, real rules and functions on emulators, through the Chromebook lane's rig (its README says how to start it).
// Nothing is scrolled, resized or focused by this script except by the clicks and keys it sends. A review driver: read its output.
import { device, tab, enter, log, browser, home, text, shot, db, ORIGIN, stage, boxes, said, short, truth } from '../../../docs/handoffs/lanes/review-student-chromebook-day/rig/work.mjs';
import { seed } from '../../../docs/handoffs/lanes/review-student-chromebook-day/rig/seed.mjs';
import { putInLibrary } from './libraryLesson.mjs';
import { makeTeacher, teacherIn } from './people.mjs';
let bad = 0; const check = (ok, words, got = '') => { if (!ok) bad += 1; log(ok ? 'ok  ' : 'FAIL', words, got); };
await seed('questions=real'); await makeTeacher();
const FILE = process.argv[2] || 'teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations.json'; const TITLE = await putInLibrary(FILE, { toolPolicy: { calculator: 'graphing' } }); log('Library lesson:', TITLE);
const c = await device(); const t = await tab(c, 'teacher');
await teacherIn(t);
const side = (name) => t.locator('nav, aside').getByRole('button', { name: new RegExp(`${name}$`) }).first().click();
await shot(t, 'w1-teacher-home');
await side('Classes'); await t.getByRole('button', { name: /Algebra I — Period 1/ }).first().click(); await t.waitForTimeout(1500);
await side('Library'); await t.getByPlaceholder('Search title or folder').fill(TITLE);
await t.getByRole('button', { name: 'Assign to class' }).first().click();
const card = t.locator('[data-assignment-card="a-library"]');
await card.getByRole('button', { name: 'Save Dates' }).waitFor({ timeout: 10000 }).catch(() => {});
check(await card.getByRole('button', { name: 'Save Dates' }).isVisible().catch(() => false), 'the class and date boxes are on screen'); await t.waitForTimeout(700); await shot(t, 'w1-assign-form');
log('focus is on', await t.evaluate(() => document.activeElement?.outerHTML.slice(0, 120)));
await card.getByRole('checkbox', { name: /Algebra I — Period 1/ }).check();
await card.getByRole('button', { name: 'Save Dates' }).click(); await t.waitForTimeout(3000); await shot(t, 'w1-after-save');
log('after Save Dates:', (await text(t, 'main')).slice(0, 700));
const dialog = t.locator('[role=dialog],[role=alertdialog]').last();
if (await dialog.isVisible().catch(() => false)) {
  log('dialog:', (await dialog.innerText()).replace(/\s+/g, ' ').slice(0, 900)); log('buttons:', (await dialog.getByRole('button').allInnerTexts()).join(' / ').slice(0, 900));
  const go = dialog.getByRole('button', { name: /^Create & Assign/ }).last();
  if (await go.count()) { log('pressing', await go.innerText()); await go.click().catch((e) => log('press', e.message.slice(0, 200))); await t.waitForTimeout(6000); await shot(t, 'w1-after-publish'); log('then:', (await text(t)).slice(0, 600)); }
}
const held = (await db.collection('assignments').get()).docs.map((d) => [d.id, d.data()]).filter(([, d]) => d.title === TITLE);
log('server:', JSON.stringify(held.map(([id, d]) => [id, d.classIds, d.status, d.dueAt?.toDate?.()?.toISOString()])));
const assigned = held.find(([id, d]) => id !== 'a-library' && JSON.stringify([d.assignedClassIds, d.classIds]).includes('c-alg1-p1')); check(Boolean(assigned), 'the lesson is assigned on the server');
if (assigned) {
  const sc = await device(); const p = await tab(sc, 'student'); await enter(p, '910013'); await p.waitForTimeout(3500); await shot(p, 'w1-student-home');
  check((await text(p)).includes(TITLE), 'the student sees it on Home');
  await p.goto(`${ORIGIN}/assignments/${assigned[0]}/classwork/2`); await p.waitForTimeout(6000); await shot(p, 'w1-student-lesson'); log('lesson:', p.url(), (await stage(p)).slice(0, 400), await boxes(p));
  if (await p.locator('.mm-support-sheet-backdrop').count()) { await p.getByRole('button', { name: 'Skip to my question' }).click(); await p.waitForTimeout(800); log('skipped the worked example that opened by itself'); }
  // The lesson's own second Classwork question: four values and a choice (8, 8, 4, 4, Yes).
  const values = ['8', '8', '4', '4']; for (const v of values) { await p.locator('.mathmaster-question-stage math-field:visible').first().click(); await p.keyboard.type(v, { delay: 60 }); await p.waitForTimeout(500); await p.getByRole('button', { name: 'Next part' }).first().click(); await p.waitForTimeout(700); }
  await p.getByText('x = 2 makes both equations true', { exact: false }).last().click(); await p.waitForTimeout(700); await shot(p, 'w1-student-answered'); log('Submit:', await p.getByRole('button', { name: /^Submit/ }).last().innerText(), 'enabled', await p.getByRole('button', { name: /^Submit/ }).last().isEnabled());
  await p.getByRole('button', { name: /^Submit/ }).last().click({ timeout: 6000 }).catch((e) => log('submit', e.message.slice(0, 160))); await p.waitForTimeout(4500); await shot(p, 'w1-student-submitted'); log('said', (await said(p)).slice(0, 400));
  const held2 = await truth('910013', assigned[0]); log(short(held2).slice(0, 500)); check(Object.values(held2.brief).some((r) => r?.status === 'correct'), 'the server graded it correct');
}
await browser.close(); console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
