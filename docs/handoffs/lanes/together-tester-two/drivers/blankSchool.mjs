// Does the demo school open? The teacher, then a student straight to their own page, each on a fresh device.
import { check, done, errors, school, shot, tab, words } from './lib.mjs';
const BASE = 'reset=1&fullClass=1&demo=1&questions=systems';
for (const [who, query] of [['teacher', BASE], ['student, new view', `${BASE}&as=student&studentId=910002&studentView=new`], ["student, today's view", `${BASE}&as=student&studentId=910002&classic=1`]]) {
  errors.length = 0;
  const page = await tab(await school(), query);
  const began = Date.now();
  await page.waitForFunction(() => document.body.innerText.length > 400, null, { timeout: 25000 }).catch(() => {});
  const text = await words(page);
  await shot(page, `opens-${who.replace(/\W+/g, '-')}`);
  check(text.length > 200, `${who}: the school opens`, `${text.length} characters after ${((Date.now() - began) / 1000 + 1.8).toFixed(1)} s; ${errors[0] || 'no error'}`);
}
await done();
