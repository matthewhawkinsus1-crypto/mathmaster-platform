/*
 * ONE SCREEN IN BOTH BUILDS: "Message a family", in the rig's own school (SCHOOL=1, 5420) and in the preview's own
 * build (PREVIEW=1, 5430), from one checkout. They must differ: if they do not, one of the two is not what it says.
 *   PREVIEW=1 SCHOOL=1 RIG_SCHOOL_TREE=<checkout> bash start.sh, then: bash in.sh node preview.mjs
 */
import { chromium, engineName } from './engine.mjs'; import { schoolTree, work } from './where.mjs';
const { newSchoolContext } = await import(`${schoolTree}/tests/browser/teacherWorkflow/schoolClock.mjs`);
const browser = await chromium.launch({ args: ['--no-sandbox'] }); const said = {};
for (const [name, port] of [['school', 5420], ['preview', 5430]]) {
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 }); const page = await context.newPage(); page.setDefaultTimeout(20000);
  await page.goto(`http://127.0.0.1:${port}/tests/browser/teacherWorkflow/index.html?reset=1&fullClass=1&demo=1&questions=systems`);
  await page.locator('nav, aside').getByRole('button', { name: /Parent Contacts?$|Famil(y|ies).*$/ }).first().click();
  await page.getByRole('button', { name: 'Message a family' }).first().click(); await page.getByRole('heading', { name: 'Message a family' }).waitFor(); await page.waitForTimeout(1500);
  const missing = await page.evaluate(() => [...(window.__mmHarness?.unimplementedCalls || [])].map((c) => (typeof c === 'string' ? c : c.name || JSON.stringify(c))));
  const alert = await page.locator('.mm-outreach [role=alert]').allInnerTexts(); said[name] = JSON.stringify([alert, missing.length > 0]);
  await page.screenshot({ path: `${work}/logs/family-${name}-${engineName}.png` }); console.log(`${name}: error shown: ${alert.join(' | ') || 'none'}; no stand-in for: ${[...new Set(missing)].join(', ') || 'nothing'}`); await context.close();
}
await browser.close(); const differ = said.school !== said.preview; console.log(differ ? 'they differ, as they should' : 'FAIL they are the same'); process.exit(differ ? 0 : 1);
