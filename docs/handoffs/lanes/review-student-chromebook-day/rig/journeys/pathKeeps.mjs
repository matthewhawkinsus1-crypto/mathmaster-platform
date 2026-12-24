// Finding 3: does a My Math Path answer survive refresh and leaving, and does the next student on the same Chromebook
// see none of it? RIG_ORIGIN picks the build. Prints one line per check; exit 1 if any fails.
// RIG_NEW_VIEW=1, on a build made with RIG_NEW_STUDENT_VIEW=1: the same in the new student view, and it stops if the frame is not there.
// First: seed.mjs 'questions=real&p3StartMin=30', then journeys/seedPathOnly.mjs.
import { device, tab, signIn, home as homeToday, nav, log, browser } from '../work.mjs';
const A = '910013', B = '910014'; let bad = 0; const NEW = Boolean(process.env.RIG_NEW_VIEW);
const home = (page) => (NEW ? page.locator('.sv-rail').waitFor({ timeout: 60000 }) : homeToday(page));
const path = async (page) => { if (!NEW) { await nav(page, 'My Math Path'); return; } await page.locator('.sv-rail').getByText('My Path', { exact: true }).click(); await page.waitForTimeout(4000); };
const check = (ok, what, got) => { if (!ok) bad += 1; log(ok ? 'ok  ' : 'FAIL', what, JSON.stringify(got)); };
const c = await device(); const p = await tab(c);
const val = () => p.evaluate(() => [...document.querySelectorAll('math-field')].map((m) => m.value));
const open = async () => { await p.getByRole('button', { name: /(Start|Resume|Continue|Pick up).*session|^Resume|^Continue/i }).first().click(); await p.locator('math-field').first().waitFor({ timeout: 25000 }); await p.waitForTimeout(1200); };
const type = async (t) => { await p.locator('math-field').first().click(); await p.keyboard.press('Control+a'); await p.keyboard.type(t, { delay: 60 }); };
const boxReady = async () => { await p.locator('math-field').first().waitFor({ timeout: 25000 }); await p.waitForTimeout(1200); };
const out = async () => { if (NEW) await p.getByRole('button', { name: /Account and Log out/ }).first().click(); await p.getByRole('button', { name: /Log Out/ }).first().click(); await p.locator('input[name=studentId]').waitFor(); };
const kept = () => p.evaluate(() => Object.keys(localStorage).filter((k) => /^path-.*:answers$/.test(k)).length);
await signIn(p, { id: A, first: false }); await home(p); await path(p); await open();
await type('9'); await p.waitForTimeout(100); await p.reload(); await boxReady(); check((await val())[0] === '9', 'refresh 100 ms after typing', await val());
await type('17'); await p.waitForTimeout(150); await p.getByRole('button', { name: /Back to My Math Path/ }).click(); await p.waitForTimeout(2500); await open(); check((await val())[0] === '17', 'left and came back', await val());
await p.getByRole('button', { name: 'Check my answer' }).click(); await p.getByText(/2 tries left/).waitFor({ timeout: 15000 }); await p.reload(); await boxReady(); check((await val())[0] === '17', 'a miss, then a refresh: still there', await val());
await out(); await signIn(p, { id: B, first: false }); await home(p); await path(p); await open(); check((await val())[0] === '', 'the next student on this Chromebook: an empty box', await val());
await type('55'); await p.waitForTimeout(200); await out(); await signIn(p, { id: A, first: false }); await home(p); await path(p); await open(); check((await val())[0] === '17', 'the first student again: their own work', await val());
await type('4'); await p.getByRole('button', { name: 'Check my answer' }).click(); await p.getByText('Correct.', { exact: true }).waitFor({ timeout: 15000 }); check((await kept()) === 1, 'right: this question\'s copy is gone, the other student\'s stays', await kept());
await p.getByRole('button', { name: 'Next question' }).click(); await p.waitForTimeout(4000); await boxReady(); check((await val())[0] === '', 'the next question opens empty', await val());
log('view', NEW ? 'new' : 'today', 'frame on the page', await p.locator('.sv-rail').count()); await browser.close(); process.exit(bad ? 1 : 0);
