// The five screens togetherWalk.mjs did not reach, in the new student view: an open Warm-Up, the exit ticket, a Test, a Live Challenge, a My Math Path session.
//   RIG_NEW_VIEW=1 node walkFive.mjs laptop|phone [warmup dol test live path]     It seeds its own school for each part.
import { browser, tab, log, text, shot, layout, signIn, truth, ORIGIN, db } from './work.mjs'; import { guard } from './block.mjs'; import { seed } from './seed.mjs';
import { seedTest, seedPath, seedBank } from './extras.mjs'; import { teacherToken, callAs } from './teacher.mjs';
const phone = process.argv[2] === 'phone'; const tag = phone ? 'ph' : 'lt'; const parts = process.argv.slice(3); const want = (n) => !parts.length || parts.includes(n);
const open = async (id, { quiet = false } = {}) => {
  const c = await browser.newContext({ serviceWorkers: 'block', viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 768 }, hasTouch: phone, isMobile: phone, deviceScaleFactor: phone ? 2 : 1, timezoneId: 'America/Chicago', locale: 'en-US' });
  await guard(c); const p = await tab(c, id); if (!quiet) p.on('console', (m) => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource/.test(m.text())) log('CONSOLE', m.text().slice(0, 240)); });
  await signIn(p, { id, first: false, url: `${ORIGIN}/?studentView=new` }); await p.locator('.sv-place').first().waitFor({ timeout: 60000 }); await p.waitForTimeout(2500); return { c, p };
};
let seen = new Set();
const look = async (p, name, wait = 2500) => {
  await p.waitForTimeout(wait); const words = await text(p); await shot(p, `w5-${tag}-${name}`); log(`== ${name}`, new URL(p.url()).pathname, '|', words.slice(0, 700));
  const bad = words.match(/.{0,40}(undefined|NaN|\[object|\bnull\b|Something went wrong|could not be shown).{0,60}/g); if (bad) log('   WORDS', JSON.stringify(bad.slice(0, 5)));
  for (const l of await layout(p)) if (/sideways|off side|cut words/.test(l) && !seen.has(l)) { seen.add(l); log('   LAYOUT', l); }
};
const part = async (name, run) => { if (!want(name)) return; seen = new Set(); log(`######## ${name}`); let at = null; try { await run((p) => { at = p; }); } catch (e) { log(`PART STOPPED ${name}:`, String(e).split('\n')[0].slice(0, 260)); if (at) await look(at, `${name}-STOPPED`, 200).catch(() => {}); } for (const c of browser.contexts()) await c.close(); };
const S = '.mathmaster-question-stage'; const box = (p) => p.locator(`${S} math-field, main math-field, form math-field`).first();
const type = async (p, t) => { await box(p).waitFor({ timeout: 30000 }); await box(p).click(); await p.keyboard.press('Control+a'); await p.keyboard.type(t, { delay: 60 }); await p.waitForTimeout(500); };
const press = (p, name) => p.getByRole('button', { name }).filter({ visible: true }).first();
const wrongThenRight = async (p, role, right, id) => {
  await type(p, '9'); await look(p, `${role}-2-typed`, 1500); await p.keyboard.press('Enter'); await look(p, `${role}-3-miss`, 4000);
  await type(p, right); await p.keyboard.press('Enter'); await look(p, `${role}-4-right`, 4500); log('SERVER', JSON.stringify((await truth(id)).brief).slice(0, 300));
};
await part('warmup', async (mark) => {
  await seed('questions=real&p3StartMin=1'); const id = phone ? '910004' : '910003'; await db.doc(`grades/${id}`).set({ gradesByAssignment: { 'a-today': {} } }, { mergeFields: ['gradesByAssignment.a-today'] }); const { p } = await open(id); mark(p); await look(p, 'warmup-0-home', 3000);
  await p.goto(`${ORIGIN}/assignments/a-today/warmup/1`); await look(p, 'warmup-1-open', 5000); const q = await text(p, S); log('question', q.slice(0, 200)); await wrongThenRight(p, 'warmup', '5', id);
  const next = press(p, /^(Next|Continue|Finish)/); if (await next.count()) { await next.click(); await look(p, 'warmup-5-after', 4000); }
});
await part('dol', async (mark) => {
  await seed('questions=real&p3StartMin=40&p3EndMin=9'); const id = phone ? '910004' : '910003'; const { p } = await open(id); mark(p); await look(p, 'dol-0-home', 3000);
  await p.goto(`${ORIGIN}/assignments/a-today/dol/1`); await look(p, 'dol-1-open', 5000); log('question', (await text(p, S)).slice(0, 200)); // The only try: the first Enter goes to Submit, the second submits.
  await type(p, '5'); await look(p, 'dol-2-typed', 1000); await p.keyboard.press('Enter'); await look(p, 'dol-3-first-enter', 1500); await p.keyboard.press('Enter'); await look(p, 'dol-4-right', 5000); log('SERVER', JSON.stringify((await truth(id)).brief).slice(0, 300));
  const next = press(p, /^(Next question|Continue|Finish|See )/); if (await next.count()) { await next.click(); await look(p, 'dol-5-after', 4000); }
});
await part('test', async (mark) => {
  const id = phone ? '910002' : '910001'; await seed('questions=real'); await seedTest({ students: ['910001', '910002'] }); await callAs(await teacherToken())('assignTestCycleSessions', { assignmentId: 'lane-test', classId: 'c-alg2-p3' });
  const { p } = await open(id); mark(p); const tests = p.locator('.sv-place').filter({ hasText: 'Tests' }).first(); if (await tests.count()) { await tests.click(); await look(p, 'test-0-place', 4000); }
  await p.goto(`${ORIGIN}/test-cycle/lane-test`); await look(p, 'test-1-card', 4000); for (let i = 0; i < 2; i += 1) { const b = press(p, /^(Start|Resume|Begin)/); if (await b.count()) { await b.click(); await look(p, `test-2-start-${i}`, 3500); } }
  for (let i = 1; i <= 3; i += 1) { if (await p.locator('math-field').count()) await type(p, '7').catch((e) => log('no box', String(e).slice(0, 80))); else { const r = p.getByRole('radio').first(); if (await r.count()) await r.click({ timeout: 4000 }).catch(() => {}); } await look(p, `test-3-q${i}`, 2500); const n = press(p, /^Next/); if (await n.count()) await n.click(); await p.waitForTimeout(2500); }
  const review = press(p, /^Review/); log('review buttons', await review.count()); if (await review.count()) { await review.click(); await look(p, 'test-4-review', 3500); }
  const submit = press(p, /^(Submit|Turn in|Finish)/); if (await submit.count()) { await submit.click(); await look(p, 'test-5-confirm', 2500); const yes = p.locator('[role=dialog], [role=alertdialog]').getByRole('button', { name: /(Submit|Turn in|Yes|Finish)/ }).first(); if (await yes.count()) await yes.click(); await look(p, 'test-6-finished', 5000); }
  log('SERVER', JSON.stringify((await db.collection('examSessions').where('studentId', '==', id).get()).docs.map((d) => ({ status: d.data().status, events: d.data().violationCount ?? 0 }))));
});
await part('live', async (mark) => {
  await seed('questions=real'); await seedBank(); await db.doc('classes/c-alg2-p3').set({ course: 'algebra1' }, { merge: true }); const call = callAs(await teacherToken());
  const { roomId } = await call('createLiveChallenge', { classId: 'c-alg2-p3', courseId: 'algebra1', standardCode: 'mixed', questionStyle: 'noTools', roundCount: 2, roundSeconds: 60, scoringStrategyId: 'correctCount' });
  const { p } = await open('910003'); mark(p); const { p: other } = await open('910004', { quiet: true }); await look(p, 'live-0-home', 2500);
  for (const x of [p, other]) await x.getByRole('button', { name: /Enter (the|Challenge) lobby/i }).first().click(); await look(p, 'live-1-lobby', 3500); await call('startLiveChallenge', { roomId });
  const answer = '[role=radio], input[type=radio], math-field';
  for (let r = 1; r <= 2; r += 1) {
    for (const x of [p, other]) await x.locator(answer).first().waitFor({ timeout: 40000 }); await look(p, `live-2-round${r}`, 1500);
    for (const x of [p, other]) { const radio = x.getByRole('radio').first(); if (await radio.count()) await radio.click(); else await type(x, '5'); await x.waitForTimeout(400); if (x === p) await look(p, `live-3-chosen${r}`, 300); await x.getByRole('button', { name: /Lock In|Submit/ }).filter({ visible: true }).first().click({ timeout: 8000 }).catch((e) => log('no lock in', String(e).slice(0, 100))); }
    await look(p, `live-4-locked${r}`, 2000); await call('closeLiveChallengeRound', { roomId }).catch((e) => log('close', e.message)); await look(p, `live-5-result${r}`, 4500);
    await call('advanceLiveChallenge', { roomId }).catch((e) => log('advance', e.message)); await p.waitForTimeout(1500);
  }
  await call('finishLiveChallenge', { roomId }).catch((e) => log('finish', e.message)); await look(p, 'live-6-final', 6000);
});
await part('path', async (mark) => {
  await seed('questions=real&p3StartMin=30'); await seedPath(); const id = phone ? '910014' : '910013'; const { p } = await open(id); mark(p); await p.locator('.sv-place').filter({ hasText: 'My Path' }).first().click(); await look(p, 'path-0-week', 4500);
  await p.getByRole('button', { name: /(Start|Resume|Continue).*session|^Resume|^Continue/i }).filter({ visible: true }).first().click(); await box(p).waitFor({ timeout: 25000 }); await look(p, 'path-1-question', 2500);
  await type(p, '17'); await press(p, 'Check my answer').click(); await look(p, 'path-2-miss', 3500); await type(p, process.env.PATH_X || '4'); await press(p, 'Check my answer').click(); await look(p, 'path-3-right', 3500);
  const n = press(p, 'Next question'); if (await n.count()) { await n.click(); await look(p, 'path-4-next', 4500); } await press(p, /Back to My Math Path/).click(); await look(p, 'path-5-back', 3500);
});
await browser.close(); process.exit(0);
