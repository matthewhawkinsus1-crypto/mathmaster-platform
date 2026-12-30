// Shared by the walks. Emulators only, inside the sealed rig. Every name is invented.
import fs from 'node:fs'; import { createRequire } from 'node:module';
export const S = process.env.S; const R = process.env.R; export const W = `${S}/walk`; export const D = 'fernmoor';
Object.assign(process.env, { GCLOUD_PROJECT: 'demo-browser-walk', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8382', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9399' });
export const admin = createRequire(`${process.env.RIG_TREE}/functions/package.json`)('firebase-admin'); admin.initializeApp({ projectId: 'demo-browser-walk' }); export const db = admin.firestore();
export const ROOT = 'administrator@school.example', DA = 'odile.farrow@fernmoor.example', TEACHER = 'tamsin.oakes@fernmoor.example'; export const password = 'emulator-only-password';
export const account = (email, displayName) => admin.auth().createUser({ email, password, emailVerified: true, displayName }).catch((e) => { if (!/exists|already/.test(e.message)) throw e; });
export const browserOf = async () => (await import(`${R}/engine.mjs`)).chromium.launch({ args: ['--no-sandbox'] });
export const walker = async (browser, who, size = [1366, 768]) => {
  const c = await browser.newContext({ viewport: { width: size[0], height: size[1] }, timezoneId: 'America/New_York' }); const p = await c.newPage(); p.setDefaultTimeout(5000);
  const noise = []; p.on('pageerror', (e) => noise.push(`PAGE ERROR ${e.message.slice(0, 220)}`)); p.on('console', (m) => { if (m.type() === 'error') noise.push(m.text().slice(0, 220)); });
  let n = 0; const log = []; const out = (t) => { log.push(t); };
  const words = async (sel = 'body') => (await p.locator(sel).first().innerText().catch(() => '')).replace(/[ \t]+/g, ' ').replace(/\n+/g, ' | ');
  const see = async (name, sel = 'body') => {
    n += 1; await p.waitForTimeout(500);
    await p.screenshot({ path: `${W}/shots/${who}-${String(n).padStart(2, '0')}-${name.replace(/\W+/g, '-')}.png`, fullPage: true }).catch(() => {});
    out(`\n### ${n}. ${name}\n${await words(sel)}`); const said = noise.splice(0); if (said.length) out(`  !! ${[...new Set(said)].join('\n  !! ')}`);
  };
  const step = async (name, work, sel) => { try { await work(); } catch (e) { out(`\n>>> STOPPED at ${name}: ${e.message.split('\n').slice(0, 3).join(' ')}`); } await see(name, sel); };
  // A step the rest stands on: when it fails the walk ends there.
  const must = async (name, work, sel) => { let bad = null; await step(name, async () => { try { await work(); } catch (e) { bad = e; throw e; } }, sel); if (bad) { await done(); throw new Error(`${who} ended at "${name}"`); } };
  const role = (name) => p.getByRole('tab', { name }).or(p.getByRole('button', { name })).or(p.getByRole('radio', { name })).first().click();
  const open = async () => { await p.goto('http://127.0.0.1:5410/'); await p.waitForFunction(() => /sign in/i.test(document.body.innerText), null, { timeout: 25000 }); };
  const inside = () => p.waitForFunction(() => !document.querySelector('.mm-login__submit') && /Log Out/i.test(document.body.innerText), null, { timeout: 15000 });
  const staff = async (email) => {
    await open(); await role(/teacher/i);
    if (!await p.locator('input[type=password]').isVisible().catch(() => false)) await p.getByRole('button', { name: /password|email/i }).first().click();
    await p.locator('input[type=email]').fill(email); await p.locator('input[type=password]').fill(password); await p.locator('.mm-login__submit').click(); await inside(); await p.waitForTimeout(1500);
  };
  const press = (name, o) => p.getByRole('button', { name, ...o }).first().click();
  const done = async () => { fs.writeFileSync(`${W}/${who}.txt`, log.join('\n')); await c.close(); console.log(`${who}: ${n} steps, ${log.filter((l) => l.includes('STOPPED')).length} stopped`); };
  return { p, c, step, must, see, staff, open, inside, role, press, words, done, out };
};
