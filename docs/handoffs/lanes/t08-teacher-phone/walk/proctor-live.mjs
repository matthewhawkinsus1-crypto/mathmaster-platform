// THE LIVE PROCTOR TABLE IN EVERY STATE A TEST CAN BE IN, the real app on the emulators, made-up students only.
//   node proctor-live.mjs <app origin with the switch on> <pictures folder>
import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = await import(`${process.env.RIG_DIR}/engine.mjs`); const { PROJECT, tree, work } = await import(`${process.env.RIG_DIR}/where.mjs`);
const [ORIGIN, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
Object.assign(process.env, { GCLOUD_PROJECT: PROJECT, FIRESTORE_EMULATOR_HOST: '127.0.0.1:8382', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9399' });
const need = createRequire(`${tree}/functions/package.json`); const admin = need('firebase-admin'); admin.initializeApp({ projectId: PROJECT }); const db = admin.firestore();
const ROOT = need('./shared/rolePolicyIdentity.cjs').ROOT_ADMIN_EMAIL || createRequire(`${process.env.RIG_DIR}/engine.mjs`)('./administrator.cjs').ADMINISTRATOR;
const school = JSON.parse(fs.readFileSync(`${work}/school.json`, 'utf8')); const bad = []; const check = (ok, l, d = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${l}${!ok && d ? `: ${d}` : ''}`); if (!ok) bad.push(l); };
const post = async (url, body, token) => (await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) })).json();
const AUTH = 'http://127.0.0.1:9399/identitytoolkit.googleapis.com/v1/accounts';
const signIn = async (email) => (await post(`${AUTH}:signInWithPassword?key=demo`, { email, password: school.password, returnSecureToken: true })).idToken;
const call = async (name, data, token) => { const { result, error } = await post(`http://127.0.0.1:5301/${PROJECT}/us-central1/${name}`, { data }, token); if (error) throw new Error(`${name}: ${error.message}`); return result; };
const root = await signIn(ROOT); const teacher = await signIn(school.teacher); const cls = (await db.collection('classes').limit(1).get()).docs[0];
const NAMES = [['Avery', 'Ash'], ['Blake', 'Birch'], ['Casey', 'Cedar'], ['Drew', 'Dogwood'], ['Emery', 'Elm'], ['Finley', 'Fir'], ['Maximiliana-Alexandria', 'Featherstonehaugh-Montgomery']];
const STATES = ['not started', 'in progress', 'paused by the teacher', 'locked after leaving', 'submitted by the teacher, held', 'submitted by the student, released', 'in progress, one leaving, a long name'];
const sessions = [];
for (const [i, [firstName, lastName]] of NAMES.entries()) {
  const studentId = `92${String(i + 1).padStart(4, '0')}`; const pin = '4826';
  await call('createStudentAccount', { studentId, firstName, lastName, displayName: `${firstName} ${lastName}`, classId: cls.id, classPeriod: 'Period 1', teacherEmail: school.teacher }, root).catch((e) => { if (!/exist/i.test(e.message)) throw e; });
  const signed = await call('studentSignIn', { studentId, passcode: pin, classCode: school.classCode });
  const student = (await post(`${AUTH}:signInWithCustomToken?key=demo`, { token: signed.token, returnSecureToken: true })).idToken;
  const { session } = await call('createSecureExamSession', { studentId, examType: 'digitalSAT', questionCount: 10, title: 'Digital SAT Math, practice', releasePolicy: i === 4 ? 'teacher' : 'automatic' }, teacher); const examSessionId = session.examSessionId;
  const leave = async (n) => { for (let k = 0; k < n; k += 1) await call('recordSecureExamIntegrityEvent', { examSessionId, eventId: `e${i}-${k}`, type: 'tab_switch' }, student); };
  if (i > 0) await call('startSecureExamSession', { examSessionId }, student);
  if (i === 2) await call('proctorExamAction', { examSessionId, action: 'lock' }, teacher);
  if (i === 3) await leave(3);
  if (i === 4) await call('proctorExamAction', { examSessionId, action: 'forceSubmit' }, teacher);
  if (i === 5) await call('finalizeSecureExam', { examSessionId, reason: 'studentSubmit' }, student);
  if (i === 6) await leave(1);
  sessions.push({ examSessionId, name: `${firstName} ${lastName}`, state: STATES[i], count: [0, 0, 0, 3, 0, 0, 1][i] });
}
const stored = async (id) => (await db.collection('examSessions').doc(id).get()).data();
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const open = async (width, height, colorScheme = 'light') => {
  const c = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1100, colorScheme, timezoneId: 'America/Chicago' }); const p = await c.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', (e) => bad.push(`page error ${e.message}`));
  await p.goto(ORIGIN); await p.getByRole('button', { name: "I'm a teacher" }).or(p.getByRole('tab', { name: "I'm a teacher" })).first().click(); if (!await p.locator('input[type=password]').isVisible()) await p.getByRole('button', { name: /password/i }).first().click();
  await p.locator('input[type=email]').fill(school.teacher); await p.locator('input[type=password]').fill(school.password); await p.locator('.mm-login__submit').click();
  await p.locator('nav[aria-label="Teacher places"], nav[aria-label="Teacher dashboard navigation"]').first().waitFor({ state: 'attached' });
  if (!await p.locator('nav[aria-label="Teacher places"]').count()) await p.getByRole('button', { name: 'Try the new teacher view' }).first().click();
  await p.locator('nav[aria-label="Teacher places"] button[data-place="grading"]').first().evaluate((b) => b.click()); await p.locator('.tn-tabs').getByRole('button', { name: 'Tests', exact: true }).evaluate((b) => b.click());
  const t = p.getByRole('region', { name: 'Live proctor monitor sessions' }); await t.locator('tbody tr').nth(NAMES.length - 1).waitFor(); await p.waitForTimeout(600); return { c, p, t };
};
const row = (t, s) => t.locator('tbody tr').filter({ hasText: s.name });
const read = (t) => Promise.all(sessions.map(async (s) => { const r = row(t, s); return { state: s.state, cells: await r.locator('td').evaluateAll((a) => a.slice(0, 5).map((e) => e.textContent.trim())), buttons: await r.getByRole('button').allInnerTexts() }; }));
const wide = await open(1366, 768); const known = await read(wide.t); for (const k of known) console.log(`     ${k.state}: ${k.cells.slice(2).join(' | ')} | ${k.buttons.join(', ')}`); await wide.t.scrollIntoViewIfNeeded(); await wide.p.screenshot({ path: `${OUT}/laptop.png` }); await wide.c.close();
for (const [width, height, scheme] of [[390, 844, 'light'], [360, 740, 'dark']]) {
  const { c, p, t } = await open(width, height, scheme);
  check(JSON.stringify(await read(t)) === JSON.stringify(known), `${width}: every test's facts and buttons, in every state, are the laptop's, in its order`);
  for (const [i, s] of sessions.entries()) { const cell = row(t, s).locator('td').nth(4); check(await cell.innerText().then((x) => x.includes(String(s.count))) && await cell.evaluate((e) => getComputedStyle(e, '::before').content) === '"Integrity"', `${width}: ${s.state}: the integrity count, ${s.count}, shows under its heading`); if (!i) await row(t, s).scrollIntoViewIfNeeded(); }
  for (const percent of [100, 150, 200]) {
    await p.evaluate((z) => { document.documentElement.style.fontSize = `${z}%`; }, percent); await p.waitForTimeout(250); const faults = [];
    for (const s of sessions) {
      const r = row(t, s); const f = await r.evaluate(async (node) => {
        const out = []; const W = document.documentElement.clientWidth; const seen = [...node.querySelectorAll('td')].map((cell) => { const g = document.createRange(); g.selectNodeContents(cell); return [...g.getClientRects()].filter((b) => b.width); });
        const over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
        seen.forEach((A, i) => { if (A.some((b) => b.left < 0 || b.right > W)) out.push(`cell ${i} off the screen`); seen.slice(i + 1).forEach((B, j) => { if (A.some((a) => B.some((b) => over(a, b)))) out.push(`cells ${i} and ${i + 1 + j} meet`); }); });
        for (const x of node.querySelectorAll('button')) { x.scrollIntoView({ block: 'center' }); const b = x.getBoundingClientRect(); const at = [[.5, .5], [.1, .2], [.9, .8]].map(([u, v]) => document.elementFromPoint(b.left + b.width * u, b.top + b.height * v)); if (!at.every((e) => x.contains(e))) out.push(`${x.textContent} is covered`); if (Math.min(b.width, b.height) < 44) out.push(`${x.textContent} is ${b.width}x${b.height}`); }
        const cells = [...node.querySelectorAll('td')]; for (const cell of cells) { cell.scrollIntoView({ block: 'center' }); const b = cell.getBoundingClientRect(); const e = document.elementFromPoint(b.left + 4, b.top + b.height / 2); if (!node.contains(e)) out.push('something covers the row'); }
        return out; });
      if (f.length) faults.push(`${s.state}: ${[...new Set(f)].join(', ')}`);
    }
    check(!faults.length, `${width}: at ${percent}% text every button of every test is on the screen, uncovered and 44px, and no fact meets another`, faults.join('; ')); if (percent > 100) await p.screenshot({ path: `${OUT}/${width}-${percent}.png` });
  }
  await p.evaluate(() => { document.documentElement.style.fontSize = ''; });
  // The keyboard, by Tab from the table on.
  await t.focus(); const met = []; for (let i = 0; i < known.flatMap((k) => k.buttons).length; i += 1) { await p.keyboard.press('Tab'); met.push(await p.evaluate(() => { const e = document.activeElement; const b = e.getBoundingClientRect(); const bars = document.querySelector('.tn-rail').getBoundingClientRect(); return `${e.closest('tr') ? e.textContent : `LEFT THE TABLE for ${e.tagName}`}${b.bottom > bars.top + 1 || b.top < 0 ? ' (under a bar)' : ''}`; })); }
  const order = await t.getByRole('button').allInnerTexts(); check(JSON.stringify(met) === JSON.stringify(order), `${width}: Tab reaches every button, in order, each in sight`, met.join(' | '));
  for (let y = 0, n = 0; n < 4; n += 1) { await t.evaluate((e, k) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 130 + k), y); await p.waitForTimeout(150); await p.screenshot({ path: `${OUT}/${width}-${n}.png` }); y += height - 220; }
  if (width === 390) {
    const [, going, paused, , held] = sessions; const tap = (s, name) => row(t, s).getByRole('button', { name, exact: true }).tap(); const says = (s, re) => row(t, s).getByText(re).first().waitFor().then(() => true, () => false);
    await tap(going, 'Pause'); check(await says(going, 'Locked by a teacher') && (await stored(going.examSessionId)).status === 'locked_proctor', 'touch: Pause pauses that student\'s test, and only it'); check((await stored(sessions[6].examSessionId)).status === 'in_progress', 'touch: the other test in progress goes on');
    await tap(going, 'Unlock'); check(await says(going, 'In progress') && (await stored(going.examSessionId)).status === 'in_progress', 'touch: Unlock puts it on again');
    await tap(paused, '+5 min'); await p.waitForTimeout(1500); check((await stored(paused.examSessionId)).addedTimeSeconds === 300, 'touch: +5 min adds five minutes to a paused test');
    await tap(going, 'Submit'); const ask = p.getByRole('alertdialog'); await ask.waitFor(); const words = await ask.innerText(); const b = await ask.boundingBox(); check(words.includes(going.name) && b.x >= 0 && b.y >= 0 && b.x + b.width <= width && b.y + b.height <= height, 'touch: Submit asks first, naming the student, in sight', words); await p.screenshot({ path: `${OUT}/${width}-asks.png` });
    await ask.getByRole('button', { name: 'Keep it open' }).tap(); await p.waitForTimeout(500); check((await stored(going.examSessionId)).status === 'in_progress', 'touch: Keep it open leaves the test as it was');
    await row(t, going).getByRole('button', { name: 'Submit', exact: true }).focus(); await p.keyboard.press('Enter'); await ask.waitFor(); await ask.getByRole('button', { name: 'Submit the test' }).focus(); await p.keyboard.press('Enter'); check(await says(going, 'Submitted by a teacher') && (await stored(going.examSessionId)).status === 'force_submitted', 'keyboard: Submit, asked and answered, ends that test');
    await row(t, held).getByRole('button', { name: /^Release/ }).tap(); check(await says(held, 'Released') && (await stored(held.examSessionId)).feedbackReleased === true, 'touch: Release gives the results'); await row(t, going).scrollIntoViewIfNeeded(); await p.screenshot({ path: `${OUT}/${width}-after.png` });
    known.splice(0, known.length, ...await read(t));
  }
  await c.close();
}
await browser.close(); console.log(bad.length ? `${bad.length} finding(s)` : 'every state, every button'); process.exit(bad.length ? 1 : 0);
