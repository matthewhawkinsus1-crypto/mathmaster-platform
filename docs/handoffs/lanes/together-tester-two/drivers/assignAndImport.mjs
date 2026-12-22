// The teacher's first lessons, in the new view: assign one from the Library, then upload the new-tools lesson and assign it.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, controls, newTeacher, press, rail, settle, shot, words } from './lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
export const assignFromLibrary = async (page) => {
  await rail(page, 'Plan'); await press(page, 'Library', { exact: true }); await settle(page);
  await press(page, 'Assign to class'); await settle(page, 1500);
  await page.getByRole('checkbox', { name: /Algebra I — Period 1/ }).check({ timeout: 10000 });
  await shot(page, 'assign-form');
  await press(page, 'Save Dates');
  await page.getByRole('dialog').getByRole('button', { name: 'Create & Assign' }).waitFor({ timeout: 30000 });
  await settle(page); await shot(page, 'assign-review');
  await page.getByRole('dialog').getByRole('button', { name: 'Create & Assign' }).click(); await settle(page, 2500);
  await shot(page, 'assign-done');
  check(/Two-Step Equations — Practice .{0,160}Classes: Algebra I — Period 1/.test(await words(page)), 'the Library lesson is given to Algebra I, Period 1');
};
export const importTour = async (page, { file = path.join(here, 'new-tools-tour.json'), klass = /Algebra II — Period 3/, name = 'tour' } = {}) => {
  await rail(page, 'Plan'); await press(page, 'Assignments', { exact: true }); await settle(page);
  await page.getByText('Create and Assign', { exact: true }).first().click(); await settle(page);
  await shot(page, `${name}-create`);
  await page.locator('input[type=file][accept*=json]').first().setInputFiles(file); await settle(page, 3500);
  await shot(page, `${name}-uploaded`);
  return page;
};
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { done, school, teacher } = await import('./lib.mjs');
  const page = await teacher(await school()); await newTeacher(page);
  await assignFromLibrary(page).catch((error) => check(false, 'assign from the Library', error.message.split('\n')[0]));
  await importTour(page).catch((error) => check(false, 'upload the lesson', error.message.split('\n')[0]));
  console.log((await controls(page)).slice(18).join('\n')); console.log((await words(page)).slice(-2500));
  await done();
}
