// WHERE THE BUILT-IN AI CANNOT RUN, A TEACHER IS TOLD WHAT TO DO.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/aiNotSetUpJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// "Build Assignment in MathMaster" in a school whose AI is not set up, or
// whose key is refused, answered with the name of a server secret and the
// function to redeploy. The answers here are the server's own, taken from its
// code (functions/lib/assignmentAi.js and geminiAssignmentAi.js, run with no
// key and with a refused one; no request leaves this machine). On a laptop
// and a phone the teacher reads who to ask and what still works.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const { callOpenAiAssignmentAuthor } = createRequire(import.meta.url)('../../../functions/lib/assignmentAi.js');
const { callGeminiAssignmentAuthor } = createRequire(import.meta.url)('../../../functions/lib/geminiAssignmentAi.js');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? `: ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
const refusedKey = async () => ({ ok: false, status: 401, json: async () => ({ error: { message: 'no' } }), text: async () => '{"error":{"message":"no"}}' });
const answerOf = (run) => run().then(() => { throw new Error('the server was meant to refuse'); }, (error) => ({ code: error.code, message: error.message }));
const prompt = '# MathMaster request';
const ANSWERS = {
  'not set up': await answerOf(() => callOpenAiAssignmentAuthor({ apiKey: '', prompt })),
  'key refused': await answerOf(() => callOpenAiAssignmentAuthor({ apiKey: 'refused', prompt, fetchImpl: refusedKey })),
  'Honors AI not set up': await answerOf(() => callGeminiAssignmentAuthor({ apiKey: '', prompt })),
  'Honors AI key refused': await answerOf(() => callGeminiAssignmentAuthor({ apiKey: 'refused', prompt, fetchImpl: refusedKey })),
};
const PROGRAMMERS_WORDS = /API_KEY|Secret|Firebase|redeploy|deployment|credential|configured/i;

for (const device of [{ name: 'laptop', width: 1366, height: 768 }, { name: 'phone', width: 390, height: 844 }]) {
  for (const [what, answer] of Object.entries(ANSWERS)) {
    const where = `${device.name}, ${what}`;
    const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height } });
    const page = await context.newPage();
    page.on('pageerror', (error) => failures.push(`${where}: page error ${error.message}`));
    await page.route('**/teacherWorkflow/fakeFunctions.js*', async (route) => {
      const response = await route.fetch();
      const refuse = `async () => { throw Object.assign(new Error(${JSON.stringify(answer.message)}), { code: ${JSON.stringify(`functions/${answer.code}`)} }); }`;
      await route.fulfill({ response, body: (await response.text()).replace('export const httpsCallable = ', `export const httpsCallable = (f, name, ...rest) => (name === 'authorAssignmentWithAI' ? ${refuse} : realCallable(f, name, ...rest));\nconst realCallable = `) });
    });
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
    const open = page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first();
    if (!(await open.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
    await open.click();
    const creator = page.locator('details', { has: page.locator('summary', { hasText: 'Create and Assign' }) }).first();
    await creator.locator('summary').first().waitFor({ timeout: 20000 });
    if (!(await creator.evaluate((node) => node.open))) await creator.locator('summary').first().click();
    await creator.locator('textarea').first().fill('Slope from two points and from a graph.');
    await creator.getByRole('button', { name: /Build Assignment in MathMaster/ }).click();
    const said = page.getByText(answer.message.slice(0, 40)).first();
    await said.waitFor({ timeout: 20000 });
    const words = await said.innerText();
    check(!PROGRAMMERS_WORDS.test(words), `${where}: no instructions for a programmer`, words);
    check(/MathMaster administrator|administrator attention/.test(words) && /paste it into ChatGPT, Claude, or Gemini/.test(words), `${where}: who to ask, and what still works`, words);
    if (SHOTS) { await page.waitForTimeout(600); await page.screenshot({ path: path.join(SHOTS, `ai-${device.name}-${what.replace(/ /g, '-')}.png`) }); }
    await context.close();
  }
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA teacher whose AI cannot run is told what to do.');
