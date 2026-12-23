// EMULATOR TIME: from a student's press of Submit in the real app to the server's reply reaching the page.
// One student, one press at a time, made-up questions only. An emulator time is not a classroom wait.
//   RIG=<rig> TZ=America/Chicago node pressTime.mjs dol|quiz <student id>
import { LESSON, QUESTIONS, answer, seedMadeUp, student, submit } from './rig.mjs';

const role = process.argv[2] === 'quiz' ? 'quiz' : 'dol';
const id = process.argv[3] || '910001';
await seedMadeUp();
const { at, browser, device, home, signIn, tab, truth } = await student();
const page = await tab(await device());
await signIn(page, { id, first: false });
await home(page);
const isMark = (url) => url.endsWith('/ingestStudentSubmissions');
const presses = [];
const missed = [];
for (let n = 0; n < QUESTIONS; n += 1) {
  try {
    await page.goto(at(role, n + 1, LESSON[role]));
    await page.locator('.mathmaster-question-stage').getByText(`Made-up question ${n + 1}:`).first().waitFor({ timeout: 15000 });
    await answer(page, n);
    const reply = page.waitForResponse((response) => isMark(response.url()) && response.request().method() === 'POST', { timeout: 15000 });
    const sent = page.waitForRequest((request) => isMark(request.url()) && request.method() === 'POST', { timeout: 15000 }).then(() => performance.now());
    const button = submit(page);
    const pressed = performance.now();
    await button.click({ noWaitAfter: true });
    const sentAt = await sent;
    const response = await reply;
    const body = await response.json();
    const done = performance.now();
    const receipts = body?.result?.receipts || [];
    presses.push({ n: n + 1, kind: n % 2 ? 'choice' : 'typed', ms: done - pressed, toRequestMs: sentAt - pressed, serverMs: done - sentAt, accepted: receipts.some((receipt) => receipt.disposition === 'accepted'), gradedBy: receipts[0]?.gradedBy || null });
    await page.waitForTimeout(150);
  } catch (error) {
    missed.push({ n: n + 1, why: String(error.message).split('\n')[0].slice(0, 90) });
  }
}
const held = await truth(id, LESSON[role]);
console.log(JSON.stringify({ role, student: id, presses, missed, recordedByServer: held.receipts.filter((receipt) => receipt === 'accepted').length }));
await browser.close();
process.exit(0);
