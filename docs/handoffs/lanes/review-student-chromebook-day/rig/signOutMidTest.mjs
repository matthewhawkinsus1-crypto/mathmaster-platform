// Finding 26, the retry draft: a student is signed out while an answer is waiting. Is anything sent for that student afterwards?
//   node timeUpLoss.mjs seed, then: node signOutMidTest.mjs
// Tab 1 is the Test. Its line fails (dead) or gives no answer (hang). The same student logs out in tab 2, whose line is up; tab 1 learns of it as
// the app does. Then tab 1's line is up again and the page stays in use. Every call to the functions from tab 1 is counted after the logout.
import { device, tab, signIn, home, log, browser, text, db } from './work.mjs';
import { ORIGIN } from './lib.mjs';
const free = (await db.collection('examSessions').get()).docs.filter((d) => d.data().status === 'not_started' && d.data().studentId !== '910008').map((d) => d.data().studentId).sort();
let step = '';
const run = async (name, how, wait, id, nextId) => {
  // "Keep me signed in on this device", ticked: without it a sign-in belongs to one tab.
  const c = await device(); await c.addInitScript(() => localStorage.setItem('mathmaster.rememberDevice', 'true')); const p = await tab(c); await signIn(p, { id, first: false }); await home(p);
  await p.waitForTimeout(2000); await p.reload(); await home(p); step = 'tab 2'; const two = await tab(c, 'B'); await two.goto(ORIGIN); await home(two); await p.bringToFront();
  step = 'the Test'; await p.goto(`${ORIGIN}/test-cycle/lane-test`);
  for (let i = 0; i < 40 && !await p.locator('main math-field').count(); i += 1) { const b = p.getByRole('button', { name: /^(Start Test|Continue|Resume)/ }).first(); if (await b.count()) await b.click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(700); }
  const calls = []; p.on('request', (q) => { const m = /5001\/[^/]+\/[^/]+\/(\w+)/.exec(q.url()); if (m && q.method() === 'POST') calls.push({ at: Date.now(), call: m[1], body: q.postData() || '' }); });
  let down = true;
  await p.route(/127\.0\.0\.1:5001/, (route) => (!down ? route.fallback() : how === 'hang' ? undefined : route.abort('internetdisconnected')));
  await p.locator('math-field').first().click({ timeout: 20000 }); await p.keyboard.type('7'); await p.waitForTimeout(1500); await p.keyboard.type('7'); await p.waitForTimeout(wait);
  const during = calls.filter((x) => x.call === 'saveSecureExamDraft').length; const shown = await p.locator('[data-secure-save-state]').innerText().catch(() => '-');
  step = 'the logout'; await two.getByText('Log Out').first().click(); await p.locator('input[name=studentId]').waitFor({ timeout: 30000 }); const out = Date.now(); down = false; await two.close();
  step = 'after the logout'; await p.waitForTimeout(3000); await signIn(p, { id: nextId, first: false }); await home(p); await p.waitForTimeout(45000);
  const after = calls.filter((x) => x.at > out); const exam = after.filter((x) => /SecureExam/i.test(x.call));
  const session = (await db.collection('examSessions').where('studentId', '==', id).get()).docs[0].data();
  log(exam.length || !during ? 'FAIL' : 'PASS', `| ${name} | saves tried before the logout: ${during}, the page said: ${shown.trim()} | Test calls after it: ${exam.map((x) => `${x.call} +${((x.at - out) / 1000).toFixed(1)}s`).join(', ') || 'none'} | other calls: ${after.length - exam.length} | the Test: ${session.status}`); await c.close();
};
const cases = [['save failing, retry waiting', 'dead', 2000], ['request hanging, newer answer behind it', 'hang', 1500], ['time ran out while the line was down', 'dead', 62000]];
for (let i = 0; i < cases.length; i += 1) await run(...cases[i], free[i], free[5]).catch(async (e) => { for (const x of browser.contexts().flatMap((k) => k.pages())) console.log('  page:', x.url(), '|', (await text(x)).slice(0, 300)); await Promise.all(browser.contexts().map((k) => k.close())); log('driver error', cases[i][0], `at ${step}`, String(e).slice(0, 120)); });
await browser.close(); process.exit(0);
