// Walks the app as a teacher and a student, and reports every request that tried to leave this machine.
import fs from 'node:fs';
import { openLocalOnly } from './localOnly.mjs';

const LOG = process.env.REQUEST_LOG || '/tmp/local-rig-requests.jsonl'; fs.writeFileSync(LOG, '');
const APP = 'http://127.0.0.1:5299/';
const school = JSON.parse(fs.readFileSync('/tmp/local-rig-school.json', 'utf8'));
const rig = await openLocalOnly({ log: LOG });
const wait = (page, ms) => page.waitForTimeout(ms);
// Every press is counted: a control that could not be pressed is a page that was not walked.
let pressed = 0;
const missed = [];
const press = async (control, name, timeout = 4000) => control.click({ timeout }).then(() => { pressed += 1; }, () => { missed.push(name); });
const step = async (name, run) => { const before = rig.refused.length; let end = 'done'; pressed = 0; missed.length = 0; try { await run(); } catch (error) { end = `stopped: ${error.message.split('\n')[0]}`; } console.log(`${name}: ${end}; pressed ${pressed}, could not press ${missed.length}${missed.length ? ` (${missed.join(', ')})` : ''}; tried to leave: ${rig.refused.length - before}`); };
const teacherForm = async () => { const page = await rig.newPage(); page.setDefaultTimeout(10000); await page.goto(APP); await page.getByRole('button', { name: "I'm a teacher" }).click({ timeout: 90000 }); await page.getByRole('button', { name: 'Use email and password instead' }).click(); return page; };
const signIn = async (page, email, password) => { await page.fill('input[name=email]', email); await page.fill('input[name=password]', password); await page.locator('.mm-login__submit').click(); await wait(page, 2000); };
const pressAll = async (page, buttons, avoid = /Log Out|Google/) => { const count = await buttons.count(); for (let at = 0; at < count; at += 1) { const button = buttons.nth(at); const name = (await button.innerText().catch(() => 'Log Out')).trim().replace(/\s+/g, ' '); if (!avoid.test(name)) { await press(button, name); await wait(page, 1200); } } };

let page;
await step('sign-in: wrong password, reset, a visitor', async () => { page = await teacherForm(); await signIn(page, school.teacher, 'nope-nope'); await page.getByRole('button', { name: 'Reset password' }).click(); await wait(page, 1500); await signIn(page, 'visitor@other-district.example', school.password); });
await step('sign-in: Continue with Google', async () => { page = await rig.newPage(); await page.goto(APP); await page.getByRole('button', { name: 'Continue with Google' }).click(); await wait(page, 9000); });
await step('teacher, usual view, every screen', async () => { page = await teacherForm(); await signIn(page, school.teacher, school.password); await page.getByText('Try the new teacher view').waitFor({ timeout: 60000 }); await wait(page, 2000); 
  // By name, one at a time: the side menu draws itself again as it is used, so a position does not stay the same button.
  const names = (await page.locator('aside button, nav button').evaluateAll((all) => all.map((one) => one.getAttribute('aria-label') || one.title || one.innerText))).map((name) => name.trim().replace(/\s+/g, ' ')).filter((name) => name && !/^[«»]$|Collapse|Expand|Log Out/i.test(name));
  for (const name of new Set(names)) { const words = name.replace(/^[^\p{L}]+/u, ''); if (!words) continue; await press(page.locator('aside button, nav button').filter({ hasText: words }).first(), words); await wait(page, 1200); }
});
await step('teacher, new view, every place and tab', async () => { await page.goto(APP); await page.getByText('Try the new teacher view').waitFor({ timeout: 60000 }); await page.getByRole('button', { name: 'Try the new teacher view' }).click(); const places = page.locator('nav.tn-rail button:visible'); await places.first().waitFor(); for (let at = 0; at < await places.count(); at += 1) { await press(places.nth(at), `place ${at}`); await wait(page, 900); await pressAll(page, page.locator('.tn-tabs button'), /Math Tools/); } });
await step('student, first sign-in and every page', async () => {
  page = await rig.newPage(); await page.goto(APP); await page.fill('input[name=studentId]', school.studentId); await page.fill('input[name=passcode]', '2580'); await page.locator('.mm-login__submit').click(); 
  // Only the first time does it ask for a class code; after that the PIN is enough.
  if (await page.locator('input[name=classCode]').waitFor({ timeout: 5000 }).then(() => true, () => false)) { await page.fill('input[name=classCode]', school.classCode); await page.fill('input[name=confirmPasscode]', '2580'); await page.locator('.mm-login__submit').click(); } await page.getByRole('button', { name: /Log Out/ }).first().waitFor({ timeout: 60000 });
  for (const name of ['Assignments', 'Grades', 'My Rewards', 'My Math Path', 'Tests & Exams', 'Home']) { await press(page.getByRole('link', { name, exact: true }).first(), name); await wait(page, 2500); }
});
const refused = await rig.close();
for (const line of new Set(refused.map(({ kind, method, url, body }) => `${kind} ${method} ${url} ${body ? `BODY ${body.slice(0, 400)}` : 'no body'}`))) console.log(' ', line);
const node = fs.existsSync('/tmp/local-rig-node.jsonl') ? fs.readFileSync('/tmp/local-rig-node.jsonl', 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse) : [];
console.log(`emulator processes, refused: ${node.length} ${JSON.stringify([...new Set(node.map(({ host }) => host))])}`);
