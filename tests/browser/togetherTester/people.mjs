// TOGETHER TESTER: the harness's teacher as an ordinary teacher on the emulators, and signing in by the teacher's own screen.
import { ORIGIN, db, log } from '../../../docs/handoffs/lanes/review-student-chromebook-day/rig/work.mjs';
import { teacherToken } from '../../../docs/handoffs/lanes/review-student-chromebook-day/rig/teacher.mjs';
export const TEACHER = 'teacher@harness.example';
export const makeTeacher = async () => { await db.doc(`teacherDirectory/${TEACHER}`).set({ email: TEACHER, active: true, status: 'active', role: 'teacher' }); return teacherToken(); };
export const teacherIn = async (t, url = ORIGIN) => {
  await t.goto(url); await t.getByRole('button', { name: /teacher/i }).first().click();
  await t.getByRole('button', { name: 'Use email and password instead' }).click();
  await t.locator('input[type=email]').fill(TEACHER); await t.locator('input[type=password]').fill('harness-pass'); await t.keyboard.press('Enter');
  await t.locator('nav, aside').getByRole('button', { name: /Library$/ }).first().waitFor({ timeout: 30000 }); await t.waitForTimeout(2000);
};
export const side = (t, name) => t.locator('nav, aside').getByRole('button', { name: new RegExp(`${name}$`) }).first().click();
export const checker = () => { let bad = 0; return { check: (ok, words, got = '') => { if (!ok) bad += 1; log(ok ? 'ok  ' : 'FAIL', words, typeof got === 'string' ? got : JSON.stringify(got)); return ok; }, bad: () => bad }; };
