// How the picture behind row 353 comes about: #root widened by a style, the page measured, the style taken away with no
// window resize. Then the page as a student has it, tools opened in both orders.
import { openLocalOnly } from './localOnly.mjs';
import { LAUNCH, goTo, measure, openTest, school, signIn } from './student.mjs';
const OUT = process.env.OUT; const rig = await openLocalOnly({ log: `${OUT}/requests-cause.jsonl` });
const say = async (page, what) => { const m = await measure(page); console.log(`${what}: card ${m.card.width} (${m.card.left}..${m.card.right}), padding ${m.pad.join(' ')}, #root ${m.root.width}`); };
await Promise.all([['calculator', 'sheet'], ['sheet', 'calculator']].map(async (order, at) => {
  const page = await rig.newPage({ viewport: { width: 1366, height: 768 } });
  await signIn(page, school.students[at]); await openTest(page); await goTo(page, 0);
  for (const tool of order) { await page.locator(LAUNCH[tool]).click(); await page.waitForTimeout(500); }
  await say(page, `as a student has it, ${order.join(' then ')}`);
  if (at) { await goTo(page, 3); const t = await page.evaluate(() => { let n = document.querySelector('[data-secure-question-column] table'); while (n && n.scrollWidth <= n.clientWidth) n = n.parentElement; return n ? `${getComputedStyle(n).overflowX}, ${n.clientWidth} of ${n.scrollWidth}` : 'fits'; }); console.log('wide table:', t); return; }
  await page.screenshot({ path: `${OUT}/cause-as-is.png` });
  const style = await page.addStyleTag({ content: '#root { width: 100% !important; border-inline: 0 !important; }' });
  await page.evaluate(() => window.dispatchEvent(new Event('resize'))); await page.waitForTimeout(400); await say(page, 'a test script widens #root, and the page measures');
  await style.evaluate((node) => node.remove()); await page.waitForTimeout(400); await say(page, 'the script takes the style away, no resize');
  await page.screenshot({ path: `${OUT}/cause-stale.png` });
}));
await rig.close();
