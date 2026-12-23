// A first answer after a known wait, on the real student screen (the teacher-workflow harness:
// the real App, made-up school, in-memory store, the shared server ingestion with ?server=1).
// usage: node firstAnswer.mjs <origin> <wait seconds> [studentId]
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.argv[2]; const WAIT = Number(process.argv[3] || 20); const STUDENT = process.argv[4] || '910005';
const LESSON = 'a-today';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
const search = new URLSearchParams({ as: 'student', studentId: STUDENT, questions: 'real', reset: '1', server: '1' });
await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${search}`, { timeout: 180000 });
await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
const stored = () => page.evaluate(([id, lesson]) => window.__mmHarnessStore.get(`grades/${id}`)?.gradesByAssignment?.[lesson] || null, [STUDENT, LESSON]);
console.log('saved in the lesson before:', JSON.stringify(await stored()));
const startedAt = Date.now();
await page.getByRole('button', { name: /^Start/ }).first().click();
const field = page.locator('.mathmaster-question-stage math-field').first();
await field.waitFor({ timeout: 60000 });
const shownAt = Date.now();
const think = async (seconds) => { for (let second = 0; second < seconds; second += 1) { await page.mouse.move(300 + (second % 7) * 20, 300 + (second % 5) * 15); await page.waitForTimeout(1000); } };
// The student thinks, types a first try, thinks again, corrects it, checks it, and submits.
await think(WAIT);
await field.click();
await page.keyboard.type('1', { delay: 25 });
await think(4);
await page.keyboard.press('Backspace');
await page.keyboard.type('5', { delay: 25 });
await think(3);
await page.getByRole('button', { name: /^Submit/ }).first().click();
const submittedAt = Date.now();
await page.waitForFunction(([id, lesson]) => Number(window.__mmHarnessStore.get(`grades/${id}`)?.gradesByAssignment?.[lesson]?.[0]?.totalAttempts) > 0, [STUDENT, LESSON], { timeout: 30000 });
const record = (await stored())[0];
console.log(`Submit ${((submittedAt - shownAt) / 1000).toFixed(1)} s after the answer box appeared (${((submittedAt - startedAt) / 1000).toFixed(1)} s after Start was pressed); saved timeSpent: ${record.timeSpent} s (status ${record.status}, attempts ${record.totalAttempts})`);
await browser.close();
