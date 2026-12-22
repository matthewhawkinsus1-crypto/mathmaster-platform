// "Hide grade" pressed on Grades, then Home, then Grades again: is anything shown? Laptop and phone, new student view.
import { check, done, school, settle, shot, student } from './lib.mjs';
for (const [name, options] of [['laptop', {}], ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
  const page = await student(await school(options), '910122'); const go = async (place) => { await page.locator(`[data-place="${place}"]:visible`).first().click(); await settle(page, 1800); };
  const read = () => page.evaluate(() => ({ button: [...document.querySelectorAll('[data-hide-grade]')].filter((b) => b.checkVisibility()).map((b) => b.innerText), percents: ((document.querySelector('main') || document.body).innerText.match(/\d+(\.\d+)?%/g) || []) }));
  await go('grades'); console.log(`  ${name}, Grades before:`, JSON.stringify(await read())); await page.locator('[data-hide-grade]').first().click(); await settle(page);
  const hidden = await read(); console.log(`  ${name}, Grades hidden:`, JSON.stringify(hidden)); check(hidden.percents.length === 0, `${name}: Grades shows no grade`); await shot(page, `hide-${name}-grades`);
  await go('home'); const home = await read(); console.log(`  ${name}, Home:`, JSON.stringify(home)); check(home.percents.length === 0, `${name}: Home shows no grade`); await shot(page, `hide-${name}-home`);
  await go('grades'); const again = await read(); console.log(`  ${name}, Grades again:`, JSON.stringify(again)); check(again.percents.length === 0, `${name}: back on Grades, still hidden`);
}
await done();
