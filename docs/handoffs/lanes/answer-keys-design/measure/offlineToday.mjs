// WHAT A STUDENT READS TODAY WITH NO INTERNET, on an Exit Ticket and a Quiz of made-up questions, at 1366 by 768.
// One student, signed in online, question open; the connection drops, they answer and press Submit; later it returns.
//   RIG=<rig> TZ=America/Chicago node offlineToday.mjs dol|quiz [folder for pictures]
import path from 'node:path';
import { LESSON, answer, seedMadeUp, student, submit } from './rig.mjs';

const role = process.argv[2] === 'quiz' ? 'quiz' : 'dol';
const pictures = process.argv[3] || null;
await seedMadeUp();
const { at, browser, device, home, signIn, tab, truth } = await student();
const context = await device();
const page = await tab(context);
const id = '910004';
await signIn(page, { id, first: false });
await home(page);
await page.goto(at(role, 1, LESSON[role]));
await page.locator('.mathmaster-question-stage').getByText('Made-up question 1:').first().waitFor({ timeout: 20000 });
await page.waitForTimeout(1500);
const ABOUT = /correct|submit|saved|offline|connect|sen[dt]|record|feedback|only try|closed|waiting|right when|checking/i;
const seen = [];
const read = async (moment) => {
  const lines = await page.evaluate(() => document.body.innerText.split('\n').map((line) => line.trim()).filter(Boolean));
  seen.push({ moment, words: [...new Set(lines.filter((line) => line.length < 200 && ABOUT.test(line)))] });
  if (pictures) await page.screenshot({ path: path.join(pictures, `${role}-${seen.length}.png`) });
};
await read('online, question open');
await context.setOffline(true);
await page.waitForTimeout(2500);
await read('connection lost, before answering');
await answer(page, 0);
await submit(page).click();
await page.waitForTimeout(3000);
await read('three seconds after Submit, still offline');
await page.locator('.mathmaster-question-stage, body').getByRole('button', { name: /^Next/ }).last().click().catch(() => {});
await page.waitForTimeout(2500);
seen.push({ moment: 'offline, after pressing Next', nextQuestionOpened: (await page.locator('.mathmaster-question-stage').innerText()).includes('Made-up question 2:') });
const before = await truth(id, LESSON[role]);
const back = performance.now();
await context.setOffline(false);
let reached = null;
for (let tries = 0; tries < 120 && reached === null; tries += 1) {
  if ((await truth(id, LESSON[role])).receipts.includes('accepted')) reached = Math.round((performance.now() - back) / 100) / 10;
  else await page.waitForTimeout(250);
}
await page.waitForTimeout(1500);
await page.goto(at(role, 1, LESSON[role]));
await page.waitForTimeout(3500);
await read('back online, first question opened again');
console.log(JSON.stringify({ role, student: id, seen, serverHadItWhileOffline: before.receipts.includes('accepted'), secondsFromReconnectToRecorded: reached }, null, 2));
await browser.close();
process.exit(0);
