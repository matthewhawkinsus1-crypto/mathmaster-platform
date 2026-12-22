// While a secure Test is open: what can the student reach? new view: rail to Assignments, open the lesson, press Hint. today: the browser's Back. (seedTestForAll.mjs first)
import { device, tab, signIn, home, log, browser, text, shot, db } from './work.mjs'; import { ORIGIN } from './lib.mjs';
const id = process.argv[2]; const c = await device(); const p = await tab(c); await signIn(p, { id, first: false }); await home(p); await p.goto(`${ORIGIN}/test-cycle/lane-test`);
for (let i = 0; i < 2; i += 1) { await p.getByRole('button', { name: /^(Start Test|Resume)/ }).first().click(); await p.waitForTimeout(3000); }
await p.locator('math-field').first().click(); await p.keyboard.type('77'); await p.waitForTimeout(1500);
const s = async () => { const d = (await db.collection('examSessions').where('studentId', '==', id).get()).docs[0].data(); return `Test ${d.status}, integrity events ${d.violationCount ?? 0}`; };
if (process.env.RIG_NEW_VIEW) {
  const rail = (n) => p.locator('nav a, nav button').filter({ hasText: new RegExp(`^${n}$`) }).first();
  await rail('My Path').click(); await p.waitForTimeout(4000); log('My Path during the Test:', new URL(p.url()).pathname, (await text(p)).slice(240, 640), '|', await s()); await rail('Home').click(); await p.waitForTimeout(3000); await p.getByRole('button', { name: /^Continue/ }).first().click(); await p.waitForTimeout(6000); const h = p.getByRole('button', { name: /Hint/ }).first(); log('lesson during the Test:', new URL(p.url()).pathname, 'Hint', await h.count(), '|', await s()); if (await h.count()) { await h.click(); await p.waitForTimeout(2000); log('hint', (await text(p)).match(/Hint.{0,260}/)?.[0]); } await shot(p, 'nvt-hint-during-test');
} else { await p.goBack().catch(() => {}); await p.waitForTimeout(3500); log('browser Back in the Test:', new URL(p.url()).pathname, (await text(p)).slice(0, 420), '|', await s()); }
await browser.close(); process.exit(0);
