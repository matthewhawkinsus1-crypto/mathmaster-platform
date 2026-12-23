// The teacher's own Test at each size: the calculator on question 1, then Data Modeling. One student per run of sizes.
import { openLocalOnly } from './localOnly.mjs';
import { APP, LAUNCH, measure, school, signIn } from './student.mjs';
const OUT = process.env.OUT; const NAME = process.env.NAME; const T = Number(process.env.TEXT) || 1;
const rig = await openLocalOnly({ log: `${OUT}/requests-teacher-${NAME}.jsonl`, args: [`--blink-settings=defaultFontSize=${16 * T}`] });
const sizes = (process.env.SIZES || '768x1024,820x1180,860x900,1024x768,1366x768,1440x900,1920x1080').split(',');
const page = await rig.newPage({ viewport: { width: 1366, height: 768 } });
await page.context().addInitScript(() => { Object.defineProperty(Document.prototype, 'fullscreenEnabled', { get: () => false }); Element.prototype.requestFullscreen = () => Promise.reject(new Error('off for the walk')); });
try {
  await signIn(page, school.students[Number(process.env.WHO) || 0]); await page.goto(`${APP}tests`);
  await page.locator('article', { hasText: 'Unit 5 Test: Data' }).first().getByRole('button').last().click({ timeout: 40000 }); await page.waitForTimeout(2500);
  for (let step = 0; step < 4 && !(await page.locator('[data-secure-question-column] main').count()); step += 1) { await page.getByRole('button', { name: /(start|resume|open|continue|take).*test/i }).first().click({ timeout: 15000 }); await page.waitForTimeout(2500); }
  for (const size of sizes) {
    const [width, height] = size.split('x').map(Number); await page.setViewportSize({ width, height }); await page.waitForTimeout(500);
    const out = [];
    await page.locator(LAUNCH.calculator).evaluate((b) => b.click()); await page.waitForTimeout(500);
    for (const go of [null, /^Next/, /Previous/]) { if (go) { await page.getByRole('button', { name: go }).first().evaluate((b) => b.click()); await page.waitForTimeout(1500); } const m = await measure(page); const sheet = await page.locator('[data-graphing-calculator="sheet"]').count(); out.push(`${go ? (String(go).includes('Next') ? 'Data Modeling' : 'back') : 'question 1'}: ${sheet ? 'bottom sheet' : `question ${m.main.width} (of ${m.column.left}..${m.column.right}), covered ${Math.max(0, (m.calculator?.right || 0) - m.card.left)}`}`); }
    console.log(`${NAME}, ${size}, text ${T}: ${out.join(' | ')}`);
    await page.locator(LAUNCH.calculator).evaluate((b) => b.click()); await page.waitForTimeout(300);
  }
} catch (error) { console.log(`${NAME} STOPPED ${error.message.split('\n')[0]}`); }
await rig.close();
