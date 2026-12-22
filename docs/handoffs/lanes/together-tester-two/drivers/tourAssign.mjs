// Upload the new-tools lesson and give it to Algebra II, Period 3. Is the last button under a notice, and for how long?
import { check, newTeacher, settle, shot, words } from './lib.mjs';
import { importTour } from './assignAndImport.mjs';
export const cover = (page, name) => page.getByRole('dialog').getByRole('button', { name }).first().evaluate((el) => { const b = el.getBoundingClientRect(); const hits = [0.1, 0.5, 0.9].map((x) => document.elementFromPoint(b.left + b.width * x, b.top + b.height / 2)); return { at: [b.left, b.top, b.right, b.bottom].map(Math.round), under: hits.filter((hit) => hit && !el.contains(hit)).map((hit) => hit.closest('[role=status],[role=alert]')?.innerText.slice(0, 50).replace(/\n/g, ' ') || hit.className || hit.tagName) }; });
export const assignTour = async (page, { measure = false, options = {}, klass = 'Algebra II — Period 3' } = {}) => {
  await importTour(page, options);
  const dialog = page.getByRole('dialog').first();
  await dialog.getByRole('checkbox', { name: new RegExp(klass) }).first().check({ timeout: 10000, force: true }).catch(async () => { await dialog.getByText(klass, { exact: false }).first().click({ force: true }); });
  await settle(page, 1200); await shot(page, 'tour-class-chosen');
  if (measure) {
    const began = Date.now(); let at = await cover(page, /Create & Assign/); console.log('Create & Assign', JSON.stringify(at));
    check(at.under.length === 0, 'Create & Assign is not under a notice', at.under.join(' | '));
    while (at.under.length && Date.now() - began < 40000) { await settle(page, 1000); at = await cover(page, /Create & Assign/); }
    console.log(`covered for ${Math.round((Date.now() - began) / 1000)} s after the class was chosen${at.under.length ? ', and still covered' : ''}`);
  }
  await dialog.getByRole('button', { name: /Create & Assign/ }).first().evaluate((el) => el.click());
  await settle(page, 3000); await shot(page, 'tour-assigned');
};
if (process.argv[1].endsWith('tourAssign.mjs')) {
  const { done, school, teacher } = await import('./lib.mjs');
  const page = await teacher(await school()); await newTeacher(page);
  await assignTour(page, { measure: true });
  const text = await words(page); console.log(text.match(/New Tools Tour.{0,200}/)?.[0]);
  check(/New Tools Tour .{0,200}Classes: Algebra II — Period 3/.test(text), 'the uploaded lesson is given to Algebra II, Period 3');
  if (process.env.SAVE) await page.context().storageState({ path: process.env.SAVE });
  await done();
}
