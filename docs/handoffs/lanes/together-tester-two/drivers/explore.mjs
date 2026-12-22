// Finding one's way: node explore.mjs <teacher|studentId>, then steps from the command line: click:<text>, shot:<name>, list
import { controls, done, school, shot, settle, student, teacher, words } from './lib.mjs';
const [who, ...steps] = process.argv.slice(2);
const context = await school();
let page = process.env.STATE && who !== 'teacher' ? null : await teacher(context, { reset: !process.env.STATE });
if (who !== 'teacher') page = await student(context, who, { view: process.env.VIEW || 'new' });
for (const step of steps) {
  const [verb, ...rest] = step.split(':'); const what = rest.join(':');
  try {
    if (verb === 'click') await page.getByRole('button', { name: what }).or(page.getByRole('link', { name: what })).or(page.getByRole('tab', { name: what })).first().click({ timeout: 8000 });
    if (verb === 'text') await page.getByText(what).first().click({ timeout: 8000 });
    if (verb === 'shot') console.log(await shot(page, what));
    if (verb === 'list') console.log((await controls(page)).join('\n'));
    if (verb === 'words') console.log((await words(page)).slice(0, 3000));
    if (verb === 'file') await page.locator('input[type=file][accept*=json]').first().setInputFiles(what);
    if (verb === 'wait') await settle(page, Number(what));
  } catch (error) { console.log(`STEP ${step}: ${error.message.split('\n')[0]}`); }
  await settle(page);
}
await done();
