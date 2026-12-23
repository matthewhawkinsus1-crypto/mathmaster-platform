// Finding 26, the retry draft: one student, one Test, two devices. Device A's save fails, the student goes on at B, and A's line comes back.
//   node timeUpLoss.mjs seed, then: node twoDevices.mjs
// The answer was 4 on both. A typed 47 (not saved), then B typed 45 (saved). What does the server hold after A is back?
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
const run = async (name, doc) => {
  await doc.ref.update({ timeLimitSeconds: 600 }); const id = doc.data().studentId;
  const held = async () => (await Promise.all((await doc.ref.listCollections()).map((s) => s.get()))).flatMap((q) => q.docs.map((d) => Object.values(d.data().draftResponse?.responsePayload?.responses || {})[0])).filter(Boolean).join(',');
  const A = await open(id); await type(A.p, '4'); await A.p.waitForTimeout(2500); const first = await held();
  let down = true; await A.p.route(/127\.0\.0\.1:5001/, (route) => (down ? route.abort('internetdisconnected') : route.fallback()));
  await type(A.p, '7'); await A.p.waitForTimeout(2000); const failing = await state(A.p);
  const B = await open(id); await type(B.p, '5'); await B.p.waitForTimeout(2500); const newer = await held();
  // B goes on to question 2. Where would the Test open again?
  await B.p.locator('[data-secure-nav="next"]').click(); await B.p.waitForTimeout(3000); const at = async () => (await doc.ref.get()).data().navigation?.cursor; const before = await at();
  down = false; await back[name](A.p); await A.p.waitForTimeout(40000); const last = await held();
  log(first !== '4' || newer !== '45' ? 'NOT COUNTED' : last === newer ? 'KEPT' : 'REPLACED', `| ${name} | the server held ${first}, then from B ${newer}, and after A came back ${last} | the Test would open again at question ${before + 1}, and after A at ${await at() + 1} | A said: ${failing.trim()} | then: ${(await state(A.p)).trim()}`); await A.c.close(); await B.c.close();
};
const names = Object.keys(back); for (let i = 0; i < names.length; i += 1) await run(names[i], sessions[i]).catch((e) => log('driver error', names[i], String(e).slice(0, 200)));
await browser.close(); process.exit(0);
