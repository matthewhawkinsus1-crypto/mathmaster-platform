// The student opens the teacher's own Test, opens the calculator on question 1, and presses Next to Data Modeling; then back.
import { openLocalOnly } from './localOnly.mjs';
import { APP, LAUNCH, measure, school, signIn } from './student.mjs';
const OUT = process.env.OUT; const NAME = process.env.NAME; const rig = await openLocalOnly({ log: `${OUT}/requests-teacher-${NAME}.jsonl` });
const page = await rig.newPage({ viewport: { width: 1440, height: 900 } });
try {
  await signIn(page, school.students[Number(process.env.WHO) || 0]); await page.goto(`${APP}tests`);
  await page.locator('article', { hasText: 'Unit 5 Test: Data' }).first().getByRole('button').last().click({ timeout: 40000 });
  await page.waitForTimeout(2500);
  for (let step = 0; step < 4 && !(await page.locator('[data-secure-question-column] main').count()); step += 1) { await page.getByRole('button', { name: /(start|resume|open|continue|take).*test/i }).first().click({ timeout: 15000 }); await page.waitForTimeout(3000); }
  const say = async (what) => { const m = await measure(page); console.log(`${NAME}, ${what}: page ${m.root.width}, card ${m.card.width}, covered ${Math.max(0, (m.calculator?.right || 0) - m.card.left)}px, reference sheet offered: ${await page.locator(LAUNCH.sheet).count() > 0}`); };
  await page.waitForTimeout(1200); await page.locator(LAUNCH.calculator).click(); await page.waitForTimeout(600); await say('question 1 with the calculator');
  await page.getByRole('button', { name: /^Next/ }).click(); await page.waitForTimeout(3000); await say('Next, Data Modeling'); await page.screenshot({ path: `${OUT}/teacher-${NAME}.png` });
  await page.getByRole('button', { name: /Previous/ }).click(); await page.waitForTimeout(2500); await say('back to question 1');
} catch (error) { console.log(`${NAME} STOPPED ${error.message.split('\n')[0]}`); console.log((await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 500)); await page.screenshot({ path: `${OUT}/teacher-${NAME}-STOPPED.png` }); }
await rig.close();
