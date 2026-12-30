// Two administrators, at the same time in two windows: (a) the district administrator as designed; (b) the stand-in.
import { browserOf, walker, ROOT, DA, TEACHER } from './lib.mjs';
const b = await browserOf();
const districtAdministrator = async () => {
  const w = await walker(b, 'a-district-admin'); const { p, step, must, press } = w;
  await must('Home on the first morning', () => w.staff(DA));
  await must('Administration', () => press(/^(Open )?Administration$/));
  await step('Accounts', () => p.getByRole('tab', { name: 'Accounts', exact: true }).click());
  await step('adds a teacher', async () => { await p.getByLabel('Teacher email to grant access').fill('nico.brandt@fernmoor.example'); await press('Grant teacher access'); await p.waitForTimeout(2500); });
  await step('Classes', () => p.getByRole('tab', { name: 'Classes', exact: true }).click());
  await w.done();
};
const standIn = async () => {
  const w = await walker(b, 'b-root-stand-in'); const { p, step, must, press } = w;
  await must('Home', () => w.staff(ROOT));
  await must('Administration', () => press(/^(Open )?Administration$/));
  await step('Accounts & sign-in', () => p.getByRole('tab', { name: /Accounts/ }).click());
  await step('adds the first teacher', async () => { await p.getByLabel(/Teacher email/).fill(TEACHER); await press('Grant teacher access'); await p.waitForTimeout(2500); });
  await step('Classes & rosters', () => p.getByRole('tab', { name: /Classes/ }).click());
  await step('creates a class', async () => {
    await p.getByLabel(/class name/i).first().fill('Algebra I, Block 2');
    const period = p.locator('label', { hasText: /^PERIOD/i }).locator('select, input').first();
    if (await period.evaluate((e) => e.tagName) === 'SELECT') { w.out(`PERIOD CHOICES ${(await period.locator('option').allTextContents()).join(', ')}`); await period.selectOption({ index: 2 }); } else await period.fill('Block 2');
    await p.getByLabel(/teacher of record/i).first().selectOption(TEACHER); await press('Create class', { exact: true }); await p.waitForTimeout(2500);
  });
  await step('back to Accounts', () => p.getByRole('tab', { name: /Accounts/ }).click());
  for (const [id, first, last] of [['5500101', 'Perrin', 'Ashgrove'], ['5500102', 'Linnea', 'Drost']]) await step(`adds a student ${id}`, async () => {
    const form = p.locator('[data-setup-form="student"]'); await form.getByLabel('District/SIS Student ID').fill(id); await form.getByLabel('First name').fill(first); await form.getByLabel('Last name').fill(last);
    await form.locator('select').selectOption({ index: 1 }); await form.getByRole('button', { name: 'Create Student Account' }).click(); await p.waitForTimeout(3000);
  });
  for (const tab of ['Your school', 'Path content coverage', 'Assignment AI health']) if (await p.getByRole('tab', { name: tab }).count()) await step(tab, () => p.getByRole('tab', { name: tab }).click());
  await w.done();
};
for (const r of await Promise.allSettled([districtAdministrator(), standIn()])) if (r.reason) console.log(r.reason.message); await b.close(); process.exit(0);
