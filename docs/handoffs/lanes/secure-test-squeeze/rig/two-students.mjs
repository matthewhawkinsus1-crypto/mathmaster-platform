// One page, never reloaded: student A draws on a Test's scratchpad and signs out; student B signs in there and opens their own Test.
import { openLocalOnly } from './localOnly.mjs';
import { goTo, openTest, school, signIn } from './student.mjs';
const OUT = process.env.OUT; const rig = await openLocalOnly({ log: `${OUT}/requests-two.jsonl` }); const page = await rig.newPage({ viewport: { width: 1366, height: 768 } });
await page.context().addInitScript(() => { Object.defineProperty(Document.prototype, 'fullscreenEnabled', { get: () => false }); Element.prototype.requestFullscreen = () => Promise.reject(new Error('off')); });
page.on('dialog', (d) => d.accept());
const PAD = '[aria-label="Full-screen scratchpad"]'; const at = school.questions.indexOf('tool');
const ink = () => page.locator(`${PAD} canvas`).first().evaluate((c) => { const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height); let n = 0; for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 40 && data[i] + data[i + 1] + data[i + 2] < 380) n += 1; return n; });
const open = async () => { await page.getByRole('button', { name: /Scratchpad/ }).locator('visible=true').first().click(); await page.locator(`${PAD} canvas`).first().waitFor(); await page.waitForTimeout(700); };
const close = async () => { await page.locator(PAD).getByRole('button', { name: /Save & Close/ }).click(); await page.locator(PAD).waitFor({ state: 'detached' }); };
const kept = () => page.evaluate(async () => (await import('/src/platform/assessment/testScratchpads.js')).keptTestScratchpads()).catch(() => 'no module');
// Opens the student's Test by the page's own buttons, so the page is not reloaded.
const toTest = async () => { await page.locator('nav[aria-label="Student navigation"]').first().getByText('Tests & Exams', { exact: true }).click(); await page.getByRole('button', { name: /^(Start|Resume|Continue)/ }).first().click(); const go = page.getByRole('button', { name: /^(Start|Resume) (practice )?test/i }); await go.waitFor(); await go.click(); await page.locator('[data-secure-question-column] main').waitFor(); await goTo(page, at); };
try {
  await signIn(page, school.students[0]); await page.evaluate(() => { window.__samePage = true; }); await toTest(); await open(); const none = await ink();
  const b = await page.locator(`${PAD} canvas`).first().boundingBox(); await page.mouse.move(b.x + 120, b.y + 120); await page.mouse.down(); await page.mouse.move(b.x + 520, b.y + 260, { steps: 12 }); await page.mouse.up(); await close(); await open();
  console.log(`A, drawn, saved and opened again: ${await ink() - none} dots; questions kept ${await kept()}`); await close();
  await page.getByText('Log Out', { exact: true }).first().click(); await page.locator('input[name=studentId]').waitFor({ timeout: 30000 });
  console.log(`A signed out, same page: ${await page.evaluate(() => window.__samePage === true)}; questions kept ${await kept()}`);
  await page.fill('input[name=studentId]', school.students[1]); await page.fill('input[name=passcode]', '2580'); await page.locator('.mm-login__submit').click(); await page.locator('input[name=classCode]').waitFor(); await page.fill('input[name=classCode]', school.classCode); await page.fill('input[name=confirmPasscode]', '2580'); await page.locator('.mm-login__submit').click(); await page.locator('nav[aria-label="Student navigation"]').first().waitFor({ timeout: 60000 });
  await toTest(); await open(); console.log(`B, same page: ${await page.evaluate(() => window.__samePage === true)}; B's scratchpad: ${await ink() - none} dots; questions kept ${await kept()}`);
  await page.screenshot({ path: `${OUT}/two-students.png` });
} catch (error) { console.log(`STOPPED ${error.message.split('\n')[0]}`); await page.screenshot({ path: `${OUT}/two-STOPPED.png` }); }
await rig.close();
