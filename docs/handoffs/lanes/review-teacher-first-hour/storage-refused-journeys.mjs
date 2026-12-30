// Sign-in with storage refused, and rows 362 to 365, on the BUILT app against the emulators.
// Run inside the shared rig (docs/handoffs/lanes/safari-firefox-walk/rig on claude/lane-safari-firefox-walk):
//   RIG_WORK=<folder> RIG_TREE=<checkout> bash <rig>/start.sh
//   RIG=<rig> TAG=<label> RIG_WORK=<folder> bash <rig>/in.sh node storage-refused-journeys.mjs
// Everyone and everything in it is made up.
const { chromium } = await import(`${process.env.RIG}/engine.mjs`);
// The sign-in journeys of rows 362-365, 409/391 on the BUILT app, against the emulators.
import fs from 'node:fs';
const work = process.env.RIG_WORK, out = `${work}/shots-${process.env.TAG}`; fs.mkdirSync(out, { recursive: true }); const T = process.env.TAG;
const school = JSON.parse(fs.readFileSync(`${work}/school.json`)); const APP = 'http://127.0.0.1:5410/'; const ID = '9111366', PIN = '4826';
const SAYS = 'This browser is not keeping you signed in. You will need to sign in again if you close or reload this tab.';
const refuse = (names) => { for (const n of names) Object.defineProperty(window, n, { configurable: true, get() { throw new DOMException(`Failed to read the '${n}' property from 'Window': Access is denied for this document.`, 'SecurityError'); } }); };
let red = 0, count = 0; const ok = (c, l, d = '') => { count += 1; if (!c) red += 1; console.log(`${c ? 'ok  ' : 'FAIL'} ${T} | ${l}${d ? ` | ${String(d).slice(0, 230)}` : ''}`); return c; };
const fresh = async ({ names = null, real = false, block = null } = {}) => {
  const o = { timezoneId: 'America/Chicago', viewport: { width: 1366, height: 768 } }; let c; let b = null;
  if (real) { const dir = fs.mkdtempSync(`${work}/profile-`); fs.mkdirSync(`${dir}/Default`); fs.writeFileSync(`${dir}/Default/Preferences`, JSON.stringify({ profile: { default_content_setting_values: { cookies: 2 } } })); c = await chromium.launchPersistentContext(dir, { channel: 'chromium', args: ['--no-sandbox'], ...o }); }
  else { b = await chromium.launch({ args: ['--no-sandbox'] }); c = await b.newContext(o); }
  if (names) await c.addInitScript(refuse, names); if (block) await c.route(block, (r) => r.abort('failed'));
  const p = await c.newPage(); p.setDefaultTimeout(15000); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message.slice(0, 160)));
  await p.goto(APP); await p.locator('.mm-login').waitFor({ timeout: 40000 }); p.end = async () => { await c.close(); await b?.close(); }; return p;
};
const body = async (p) => (await p.locator('body').innerText()).replace(/\s+/g, ' ');
const inside = (p, ms = 25000) => p.waitForFunction(() => !document.querySelector('.mm-login__submit') && /Log Out/i.test(document.body.innerText), null, { timeout: ms }).then(() => true).catch(() => false);
const teacherForm = async (p) => { await p.getByRole('button', { name: "I'm a teacher" }).click(); await p.getByRole('button', { name: 'Use email and password instead' }).click(); await p.fill('input[name=email]', school.teacher); };
const fill = async (p, who) => { if (who === 'student') { await p.fill('input[name=studentId]', ID); await p.fill('input[name=passcode]', PIN); } else { await teacherForm(p); await p.fill('input[name=password]', school.password); } };
const submit = (p) => p.locator('.mm-login__submit').click();
const alertText = async (p) => (await p.locator('.mm-login__alert').allInnerTexts()).join(' ').replace(/\s+/g, ' ');
const shot = (p, n) => p.screenshot({ path: `${out}/${n}.png` }).catch(() => {});
{ // the student's first time sets the PIN
  const p = await fresh(); await p.getByRole('button', { name: 'First time here?' }).click(); await p.fill('input[name=studentId]', ID); await p.fill('input[name=passcode]', PIN); await p.fill('input[name=classCode]', school.classCode.toLowerCase()); await p.fill('input[name=confirmPasscode]', PIN); await submit(p); ok(await inside(p), 'a student\'s first time, class code and new PIN', await alertText(p)); await p.end();
}
const CASES = { 'nothing refused': {}, 'sessionStorage refused': { names: ['sessionStorage'] }, 'localStorage refused': { names: ['localStorage'] }, 'both refused': { names: ['localStorage', 'sessionStorage'] }, 'all three refused': { names: ['localStorage', 'sessionStorage', 'indexedDB'] }, "the browser's own setting, all site data blocked": { real: true } };
for (const [name, how] of Object.entries(CASES)) for (const who of ['student', 'teacher']) {
  const L = `${name} | ${who}`; const p = await fresh(how).catch((e) => { ok(false, `${L}: the sign-in screen comes`, e.message.split('\n')[0]); return null; }); if (!p) continue;
  try {
    const refusedLocal = await p.evaluate(() => { try { localStorage.setItem('q', '1'); localStorage.removeItem('q'); return typeof localStorage.key === 'function' && Object.prototype.toString.call(localStorage) !== '[object Storage]'; } catch { return true; } });
    if (who === 'teacher') await teacherForm(p);
    const box = await p.getByText('Keep me signed in on this device').count(), said = (await body(p)).includes(SAYS);
    ok(refusedLocal ? (said && !box) : (box && !said), `${L}: ${refusedLocal ? 'the sentence, and no tick box' : 'the tick box, and no sentence'}`, `box ${box}, sentence ${said}`); await shot(p, `${name.replace(/\W+/g, '-')}-${who}-form`);
    if (who === 'student') { await p.fill('input[name=studentId]', ID); await p.fill('input[name=passcode]', '9753'); await submit(p); await p.locator('.mm-login__alert').first().waitFor().catch(() => {}); const a = await alertText(p); ok(/not|try|left|correct/i.test(a) && !/Firebase|auth\//.test(a), `${L}: a wrong PIN is told in plain words`, a); await p.fill('input[name=passcode]', PIN); }
    else await p.fill('input[name=password]', school.password);
    if (name === 'sessionStorage refused') await p.locator('.mm-login__remember input').check();
    await submit(p); const isIn = await inside(p); ok(isIn, `${L}: signed in`, isIn ? '' : `${await alertText(p)} || ${(await body(p)).slice(0, 120)}`); await shot(p, `${name.replace(/\W+/g, '-')}-${who}-in`);
    if (isIn) {
      const places = who === 'student' ? ['Assignments', 'Grades', 'My Rewards', 'My Math Path', 'Tests & Exams', 'Home'] : ['Students', 'Assignments', 'Grades', 'Home']; const seen = [];
      await (who === 'student' ? p.locator('button, a, [role=tab]').filter({ hasText: /^Grades$/ }) : p.locator('nav, aside').getByRole('button', { name: /Students/ })).first().waitFor({ timeout: 20000 });
      for (const s of places) { const b = (who === 'student' ? p.locator('button, a, [role=tab]').filter({ hasText: new RegExp(`^${s}$`) }) : p.locator('nav, aside').getByRole('button', { name: new RegExp(`${s}(\\s*\\(\\d+\\))?$`) })).first(); if (await b.count()) { await b.click({ timeout: 6000 }).catch((e) => seen.push(`(${s}: not pressed)`)); await p.waitForTimeout(1500); if (/went wrong|could not load/i.test(await body(p))) seen.push(`(${s}: AN ERROR ON THE SCREEN)`); seen.push(s); } }
      const t = await body(p); ok(!/went wrong|could not load/i.test(t) && seen.length > 2 && !seen.some((x) => x.startsWith('(')), `${L}: ${seen.join(', ')} open`, /went wrong|could not load/i.test(t) ? t.slice(0, 200) : '');
      await p.reload(); await p.waitForTimeout(1000); const still = await inside(p, 12000); const form = !still && await p.locator('.mm-login').count() > 0; console.log(`     ${T} | ${L}: after a reload ${still ? 'still in' : form ? 'the sign-in form' : (await body(p)).slice(0, 80)}`);
      if (name === 'nothing refused' || name === 'sessionStorage refused') ok(still, `${L}: a reload keeps the sign-in${name === 'nothing refused' ? '' : ' (box ticked)'}`); else ok(still || form, `${L}: a reload leaves no broken page`);
      if (!still && form) { if (who === 'student') await fill(p, who); else { if (!await p.locator('input[name=email]').count()) await teacherForm(p); else await p.fill('input[name=email]', school.teacher); await p.fill('input[name=password]', school.password); } await submit(p); ok(await inside(p), `${L}: and signs in again`, await alertText(p)); }
      if (await inside(p, 3000)) { await p.getByRole('button', { name: 'Log Out' }).first().click(); ok(await p.locator('.mm-login').waitFor().then(() => true).catch(() => false), `${L}: Log Out goes to the sign-in form`); }
    }
    ok(p.errs.length === 0, `${L}: no error on the page`, p.errs.join(' ## '));
  } catch (e) { ok(false, `${L}: STOPPED`, e.message.split('\n')[0]); await shot(p, `stopped-${name.replace(/\W+/g, '-')}-${who}`); }
  await p.end();
}
const one = async (label, run, how) => { const p = await fresh(how); try { await run(p); } catch (e) { ok(false, `${label}: STOPPED`, e.message.split('\n')[0]); } await shot(p, label.slice(0, 8).replace(/\W+/g, '-')); await p.end(); };
await one('row 362', async (p) => { await teacherForm(p); await submit(p); await p.waitForTimeout(1500); const a = await alertText(p); const native = await p.evaluate(() => document.querySelector('input[name=password]')?.validationMessage); ok(a.includes('Enter your password.'), 'row 362: no password typed', a || `(no message; the browser's own: ${native})`); });
await one('row 363', async (p) => { await teacherForm(p); await p.route(/identitytoolkit/, (r) => r.abort('internetdisconnected')); await p.getByRole('button', { name: 'Reset password' }).click(); await p.waitForTimeout(4000); const t = await body(p); ok(t.includes('No connection. Check the network and try again.') && !t.includes('is on its way'), 'row 363: Reset password with no connection promises no email', await alertText(p)); });
await one('row 363 online', async (p) => { await teacherForm(p); await p.getByRole('button', { name: 'Reset password' }).click(); await p.waitForTimeout(3000); ok((await body(p)).includes('is on its way'), 'row 363: with a connection, the one sentence as before', await alertText(p)); });
await one('row 364', async (p) => { await p.route(/resolveSignedInRole/, (r) => r.abort('failed')); await fill(p, 'teacher'); await submit(p); await p.waitForTimeout(9000); const teacherSide = await p.locator('input[name=studentId]').count() === 0; ok(teacherSide, "row 364: after a sign-in that fails halfway, not the student's form", `${await alertText(p)} || ${(await body(p)).slice(0, 160)}`); });
await one('row 365', async (p) => { let held = []; await p.route(/resolveSignedInRole/, (r) => { held.push(r); }); await fill(p, 'teacher'); await submit(p); await p.getByText('Finishing sign in…').waitFor(); await p.waitForTimeout(7000); const early = (await body(p)).includes('This is taking longer than usual.'); await p.waitForTimeout(5000); const t = await body(p); ok(!early && t.includes('This is taking longer than usual.'), 'row 365: nothing more at 7 seconds, the sentence at 12', t.slice(0, 120)); await shot(p, 'row365'); await p.unroute(/resolveSignedInRole/); await p.getByRole('button', { name: 'Try again' }).click(); await p.waitForTimeout(6000); const u = await body(p); ok(/Log Out|Sign in/i.test(u) && !/Finishing/.test(u), 'row 365: Try again goes on', u.slice(0, 120)); });
// The files that load late: not one of them in an ordinary browser's sign-in, each when its moment comes.
const LATE = /storageStandIn|AccountNotConnected/; const fetched = (p) => p.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name.split('/').pop())).then((names) => names.filter((n) => LATE.test(n)));
await one('late files, ordinary', async (p) => { await p.waitForTimeout(3000); const f = await fetched(p); ok(f.length === 0, 'late files: an ordinary browser at the sign-in form has fetched none', f.join(', ')); });
await one('late files, refused', async (p) => { const f = await fetched(p); ok(f.length === 1 && /storageStandIn/.test(f[0]), 'late files: a browser that refuses storage has fetched the stand-in alone', f.join(', ')); }, { names: ['localStorage', 'sessionStorage'] });
await one('no stand-in', async (p) => { ok(await p.locator('.mm-login__submit').count() === 1, 'late files: the stand-in does not come, and the sign-in form still opens', (await body(p)).slice(0, 120)); }, { names: ['localStorage', 'sessionStorage'], block: /storageStandIn/ });
{ const email = 'not.added@school.example'; const made = await fetch('http://127.0.0.1:9399/identitytoolkit.googleapis.com/v1/projects/demo-browser-walk/accounts', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer owner' }, body: JSON.stringify({ email, password: school.password, emailVerified: true }) }).then((r) => r.status);
  await one('not added', async (p) => { await teacherForm(p); await p.fill('input[name=email]', email); await p.fill('input[name=password]', school.password); await submit(p); await p.getByText('Your account is not added yet').waitFor();
    await p.getByRole('button', { name: 'Back to sign in' }).waitFor(); const t = await body(p); ok(t.includes(`You are signed in as ${email}, but that email does not have teacher access yet. Ask your school's MathMaster administrator to add it, then sign in again.`), `not added: the teacher is told what to do (account ${made})`, t.slice(0, 300)); await shot(p, 'not-added-teacher');
    await p.getByRole('button', { name: "I'm a student" }).click(); await p.getByPlaceholder('e.g. S1042').fill('9999999'); ok((await body(p)).includes('Connect it once and you can use the Google button from now on.'), 'not added: the student side asks for an ID and a code'); await shot(p, 'not-added-student');
    await p.getByRole('button', { name: "I'm a teacher" }).click(); await p.getByRole('button', { name: "I'm a student" }).click(); ok(await p.getByPlaceholder('e.g. S1042').inputValue() === '9999999', 'not added: the ID typed is still there after looking at the teacher side');
    await p.getByPlaceholder('e.g. K7M4QP').fill('zzzzzz'); await p.getByRole('button', { name: 'Connect my account' }).click(); await p.locator('.mm-login__alert--error').waitFor(); const a = await alertText(p); ok(a.length > 10 && !/Firebase|functions\//.test(a), 'not added: a wrong code is told in plain words', a);
    await p.getByPlaceholder('e.g. S1042').fill(ID); await p.getByPlaceholder('e.g. K7M4QP').fill(school.classCode.toLowerCase()); await p.getByRole('button', { name: 'Connect my account' }).click(); await p.locator('input[name=linkPasscode]').waitFor(); await p.waitForTimeout(300);
    ok((await alertText(p)).includes('This student ID has a PIN. Type your PIN too, and your Google account is connected.') && await p.evaluate(() => document.activeElement?.name) === 'linkPasscode', 'not added: a student with a PIN is asked for it, with the cursor in the box', await alertText(p));
    await p.getByRole('button', { name: 'Sign in as someone else' }).click(); await p.getByText('Welcome back').waitFor(); ok(true, 'not added: and the way back to sign in'); ok(p.errs.length === 0, 'not added: no error on the page', p.errs.join(' ## ')); });
  await one('connects', async (p) => { await teacherForm(p); await p.fill('input[name=email]', email); await p.fill('input[name=password]', school.password); await submit(p); await p.getByRole('button', { name: 'Back to sign in' }).waitFor(); await p.getByRole('button', { name: "I'm a student" }).click(); await p.getByPlaceholder('e.g. S1042').fill(ID); await p.getByPlaceholder('e.g. K7M4QP').fill(school.classCode); await p.getByRole('button', { name: 'Connect my account' }).click(); await p.fill('input[name=linkPasscode]', PIN); await p.getByRole('button', { name: 'Connect my account' }).click(); ok(await inside(p), 'not added: with the ID, the code and the PIN the student is in', await alertText(p)); }); }
console.log(`${T}: ${count - red} of ${count} ok, ${red} red`); process.exit(red ? 1 : 0);
