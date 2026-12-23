// Finding 26, the retry draft: one student, one Test, two devices. Device A's save fails, the student goes on at B, and A's line comes back.
//   node timeUpLoss.mjs seed, then: node twoDevices.mjs
// The answer was 4 on both. A types 47 (not saved) and B types 45 (saved): B last ("older" cases) or A last ("newer" cases). What does the server
// hold after A is back, and is anything typed left out without a word?
import { device, tab, signIn, home, log, browser, db } from './work.mjs';
import { ORIGIN } from './lib.mjs';
const sessions = (await db.collection('examSessions').get()).docs.filter((d) => d.data().status === 'not_started' && d.data().studentId !== '910008').sort((a, b) => a.data().studentId.localeCompare(b.data().studentId));
const open = async (id) => {
  const c = await device(); const p = await tab(c); await signIn(p, { id, first: false }); await home(p); await p.goto(`${ORIGIN}/test-cycle/lane-test`);
  for (let i = 0; i < 40 && !await p.locator('main math-field').count(); i += 1) { const b = p.getByRole('button', { name: /^(Start Test|Continue|Resume)/ }).first(); if (await b.count()) await b.click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(700); }
  return { c, p };
};
const type = async (p, t) => { await p.locator('main math-field').first().click(); await p.keyboard.press('End'); await p.keyboard.type(t); };
const state = (p) => p.locator('[data-secure-save-state]').innerText().catch(() => '-');
const back = {
  'by itself': async () => {},
  'the browser says online': async (p) => { await p.evaluate(() => window.dispatchEvent(new Event('online'))); },
  'the student presses Next on A': async (p) => { await p.locator('[data-secure-nav="next"]').click(); },
  'the page on A is loaded again': async (p) => { await p.reload(); for (let i = 0; i < 20 && !await p.locator('main math-field').count(); i += 1) { const b = p.getByRole('button', { name: /^(Start Test|Continue|Resume)/ }).first(); if (await b.count()) await b.click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(700); } },
};
// It opens at question 2, where B is; the student goes back to question 1 on A.
back['loaded again, then back to question 1 on A'] = async (p) => { await back['the page on A is loaded again'](p); await p.waitForTimeout(3000); await p.locator('[data-secure-nav="previous"]').click({ timeout: 8000 }); };
const run = async (name, doc, aLast) => {
  await doc.ref.update({ timeLimitSeconds: 600 }); const id = doc.data().studentId;
  const held = async () => (await Promise.all((await doc.ref.listCollections()).map((s) => s.get()))).flatMap((q) => q.docs.map((d) => Object.values(d.data().draftResponse?.responsePayload?.responses || {})[0])).filter(Boolean).join(',');
  const A = await open(id); await type(A.p, '4'); await A.p.waitForTimeout(2500); const first = await held();
  let down = true; let B; let newer;
  const onA = async () => { await A.p.route(/127\.0\.0\.1:5001/, (route) => (down ? route.abort('internetdisconnected') : route.fallback())); await type(A.p, '7'); await A.p.waitForTimeout(2000); };
  const onB = async () => { B = await open(id); await type(B.p, '5'); await B.p.waitForTimeout(2500); newer = await held(); };
  if (aLast) { await onB(); await onA(); } else { await onA(); await onB(); }
  const failing = await state(A.p);
  // B goes on to question 2. Where would the Test open again?
  await B.p.locator('[data-secure-nav="next"]').click(); await B.p.waitForTimeout(3000); const at = async () => (await doc.ref.get()).data().navigation?.cursor; const before = await at();
  down = false; await back[name](A.p); await A.p.waitForTimeout(40000); const last = await held(); const shows = await A.p.locator('main math-field').first().evaluate((f) => f.value).catch(() => '-'); const words = (await A.p.locator('[role=alert]').allInnerTexts().catch(() => [])).join(' / ');
  log(first !== '4' || newer !== '45' ? 'NOT COUNTED' : last === '45' ? "B's 45 is held" : `A's ${last} is held`, `| typed last on ${aLast ? 'A' : 'B'} | ${name} | the server held ${first}, then from B ${newer}, and after A came back ${last} | the Test would open again at question ${before + 1}, and after A at ${await at() + 1} | A said: ${failing.trim()} | then: ${(await state(A.p)).trim()} | A shows ${shows}, and alerts: ${words || 'none'}`); await A.c.close(); await B.c.close();
};
const names = Object.keys(back); const plan = process.argv[2] === 'newer' ? names.slice(0, 3).map((n) => [n, true]) : names.map((n) => [n, false]);
for (let i = 0; i < plan.length; i += 1) await run(plan[i][0], sessions[i], plan[i][1]).catch((e) => log('driver error', plan[i][0], String(e).slice(0, 200)));
await browser.close(); process.exit(0);
