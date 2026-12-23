// THE SECONDS SAVED WITH AN ANSWER, ON THE REAL STUDENT SCREEN.
//
// The real App in Chromium, in the teacher-workflow harness (tests/browser/teacherWorkflow:
// a made-up school held in memory, every firebase/* import replaced, and the shared server
// ingestion with ?server=1). Local only: the browser can resolve no host but the harness's,
// and every request is counted by host; one to any other host is listed.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs --port 5188 --strictPort &
//   node journey.mjs http://127.0.0.1:5188
//
// A made-up student with nothing saved in today's lesson gives a first answer, a later
// answer, and an answer on a question they reloaded the page on. Each time they think (the
// pointer moves), type a first try, think, correct it, think, and press Submit; then the
// seconds saved on the question's record are read from the store.
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.argv[2];
const STUDENT = '910005';
const LESSON = 'a-today';
const HOST = new URL(ORIGIN).host;
// The guard: the browser itself can resolve no name but the harness's address, so nothing can
// leave this machine. Requests are counted by host as they are made (watched, not intercepted:
// intercepting them slows the page's start, and that changes what it holds for the lesson).
const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
const byHost = {};
const refused = [];
context.on('request', (request) => {
  const url = new URL(request.url());
  const host = url.protocol === 'data:' || url.protocol === 'blob:' ? url.protocol : url.host;
  byHost[host] = (byHost[host] || 0) + 1;
  if (host !== HOST && host !== 'data:' && host !== 'blob:') refused.push(request.url().slice(0, 120));
});
const page = await context.newPage();
const url = (reset) => `${ORIGIN}/tests/browser/teacherWorkflow/index.html?${new URLSearchParams({ as: 'student', studentId: STUDENT, questions: 'real', server: '1', ...(reset ? { reset: '1' } : {}) })}`;
const saved = (index) => page.evaluate(([id, lesson, at]) => window.__mmHarnessStore.get(`grades/${id}`)?.gradesByAssignment?.[lesson]?.[at] || null, [STUDENT, LESSON, index]);
const think = async (seconds) => { for (let second = 0; second < seconds; second += 1) { await page.mouse.move(300 + (second % 7) * 20, 300 + (second % 5) * 15); await page.waitForTimeout(1000); } };
const fields = () => page.locator('.mathmaster-question-stage math-field');
const task = async () => (await page.locator('.mathmaster-question-stage').first().innerText()).split('\n').find((line) => /\d|\?/.test(line) && line.length > 12)?.slice(0, 70) || '';
const typeAll = async (text) => {
  for (let at = 0; at < await fields().count(); at += 1) {
    await fields().nth(at).click();
    if (process.env.KEYS !== 'plain') { await page.keyboard.press('Control+a'); await page.keyboard.press('Backspace'); }
    else if (text === '5') await page.keyboard.press('Backspace');
    await page.keyboard.type(text, { delay: 25 });
  }
};
const submit = async (index, since, label) => {
  const before = Number((await saved(index))?.totalAttempts) || 0;
  await page.getByRole('button', { name: /^Submit/ }).first().click({ timeout: 15000 });
  const at = Date.now();
  await page.waitForFunction(([id, lesson, question, was]) => Number(window.__mmHarnessStore.get(`grades/${id}`)?.gradesByAssignment?.[lesson]?.[question]?.totalAttempts) > was, [STUDENT, LESSON, index, before], { timeout: 30000 });
  const record = await saved(index);
  console.log(`${label}: on the question ${((at - since) / 1000).toFixed(1)} s; saved timeSpent ${record.timeSpent} s (${record.status}, ${record.totalAttempts} attempt)`);
};
const work = async (thinkFirst) => { await think(thinkFirst); await typeAll('1'); await think(4); await typeAll('5'); await think(3); };

await page.goto(url(true), { timeout: 180000 });
await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
console.log(`saved in the lesson before: ${JSON.stringify(await page.evaluate(([id, lesson]) => window.__mmHarnessStore.get(`grades/${id}`)?.gradesByAssignment?.[lesson] || null, [STUDENT, LESSON]))}`);

// A. The first answer of the lesson.
let since = Date.now();
await page.getByRole('button', { name: /^Start/ }).first().click();
await fields().first().waitFor({ timeout: 60000 });
console.log(`   question 1: ${await task()}`);
await work(10);
await submit(0, since, 'A  first answer');
if (process.env.ONLY === 'A') { await browser.close(); process.exit(0); }

// B. A later answer: something is saved in the lesson now.
since = Date.now();
await page.getByRole('button', { name: /^Continue to Classwork/ }).first().click();
await page.waitForFunction(() => !/WARM-UP COMPLETE/.test(document.querySelector('.mathmaster-question-stage')?.innerText || 'WARM-UP COMPLETE'), null, { timeout: 30000 });
await fields().first().waitFor({ timeout: 60000 });
console.log(`   question 2: ${await task()} (${await fields().count()} answer boxes)`);
await work(8);
await submit(1, since, 'B  later answer');

// C. A question the student reloads the page on, before answering.
since = Date.now();
await page.getByRole('button', { name: /^Next/ }).first().click();
await page.waitForTimeout(1500);
await fields().first().waitFor({ timeout: 60000 });
console.log(`   question 3: ${await task()} (${await fields().count()} answer boxes)`);
await think(8); await typeAll('1'); await think(4);
const beforeReload = ((Date.now() - since) / 1000).toFixed(1);
console.log(`   reload after ${beforeReload} s on question 3; saved for it then: ${JSON.stringify((await saved(2))?.timeSpent ?? null)}`);
await page.goto(url(false), { timeout: 180000 });
await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
const again = Date.now();
await page.getByRole('button', { name: /^(Continue|Resume|Start)/ }).first().click();
await fields().first().waitFor({ timeout: 60000 });
console.log(`   back on: ${await task()}; saved for question 3 now: ${JSON.stringify((await saved(2))?.timeSpent ?? null)}`);
await think(5); await typeAll('5'); await think(3);
await submit(2, again, `C  after a reload (${beforeReload} s before it, and then)`);

console.log(`requests by host: ${JSON.stringify(byHost)}; to any other host: ${refused.length}${refused.length ? ` ${JSON.stringify(refused.slice(0, 5))}` : ''}`);
await browser.close();
