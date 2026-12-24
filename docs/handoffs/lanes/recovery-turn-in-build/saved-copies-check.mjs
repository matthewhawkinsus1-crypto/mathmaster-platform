import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = await import(process.env.RIGDIR + '/engine.mjs'); const { PROJECT, tree, work } = await import(process.env.RIGDIR + '/where.mjs');
Object.assign(process.env, { GCLOUD_PROJECT: PROJECT, FIRESTORE_EMULATOR_HOST: '127.0.0.1:8382' });
const need = createRequire(`${tree}/functions/package.json`); const admin = need('firebase-admin'); admin.initializeApp({ projectId: PROJECT }); const db = admin.firestore();
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const cls = (await db.collection('classes').get()).docs[0]; const ids = (await db.collection('grades').get()).docs.map((d) => d.id).filter((i) => i.startsWith('91')).sort(); if (ids.length !== 9) throw new Error('students: ' + ids.length);
const day = 86400000, now = Date.now(); const HOUR = 3600000; const A = 'saved-copy-lesson';
await db.doc(`assignments/${A}`).set({ title: 'Saved copy lesson', teacherEmail: 'pat.sample@school.example', assignedClassIds: [cls.id], assignedClassPeriods: ['Period 1'], status: 'published', dueAt: new Date(now + day).toISOString(), dueDate: new Date(now + day).toISOString().slice(0, 10), createdAt: new Date(now - day),
  questions: [{ id: 'q1', type: 'multiple-choice', prompt: 'What is 2 + 2?', choices: ['3', '4'], correctAnswer: '4', activityRole: 'classwork' }] });
const rec = (id, at) => ({ studentId: id, assignmentId: A, questionIndex: 0, sectionQuestionIndex: 0, activityRole: 'classwork', questionStates: '', updatedAt: at, lastInteractionAt: at, startedAt: at, pageVisible: true });
// n students working `age` ms ago; the others have no record.
const server = async (n, age = 0) => { const b = db.batch(); ids.forEach((id, i) => { const r = db.doc(`presence/${id}`); i < n ? b.set(r, rec(id, Date.now() - age)) : b.delete(r); }); await b.commit(); };
const browser = await chromium.launch({ args: ['--no-sandbox'] }); const rows = [];
const c = await browser.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'America/Chicago' });
let slow = 0, cut = false;
await c.route('**/127.0.0.1:8382/**', (r) => r.fallback()); 
await c.route(/127\.0\.0\.1:8382\/.*Listen/, async (r) => { if (cut) return r.abort('internetdisconnected'); if (slow && /presence(%2F|\/)/i.test(r.request().postData() || '')) await new Promise((d) => setTimeout(d, slow)); return r.fallback(); });
const problems = [];
const enter = async () => { const p = await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', (e) => problems.push(e.message.slice(0, 200))); await p.goto('http://127.0.0.1:5410/'); await p.waitForFunction(() => /sign in|Log Out/i.test(document.body.innerText), null, { timeout: 25000 }); await p.waitForFunction(() => /Log Out/i.test(document.body.innerText) || document.querySelector('.mm-login__google'), null, { timeout: 25000 }).catch(async (e) => { await p.screenshot({ path: `${OUT}/stuck.png` }); throw e; }); await p.waitForTimeout(400);
  if (!/Log Out/i.test(await p.locator('body').innerText())) { await p.getByRole('tab', { name: /teacher/i }).or(p.getByRole('button', { name: /teacher/i })).or(p.getByRole('radio', { name: /teacher/i })).first().click(); if (!await p.locator('input[type=password]').isVisible().catch(() => false)) await p.getByRole('button', { name: /password|email/i }).first().click(); await p.locator('input[type=email]').fill('pat.sample@school.example'); await p.locator('input[type=password]').fill('emulator-only-password'); await p.locator('.mm-login__submit').click(); await p.waitForFunction(() => !document.querySelector('.mm-login__submit') && /Log Out/i.test(document.body.innerText), null, { timeout: 15000 }).catch(async (e) => { await p.screenshot({ path: `${OUT}/stuck2.png` }); console.log((await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 600)); throw e; }); console.log('(signed in by hand)'); } return p; };
const go = async (p, name) => { await p.locator('nav, aside').getByRole('button', { name: new RegExp(`${name}$`) }).first().click(); await p.waitForTimeout(900); };
const watch = (p) => p.evaluate(() => { const t0 = performance.now(); window.__seen = []; clearInterval(window.__w); window.__w = setInterval(() => { const h = document.getElementById('assignment-hub-live'); const text = h ? h.closest('section').innerText.replace(/\s+/g, ' ') : '(no section)'; const l = window.__seen.at(-1); if (!l || l.text !== text) window.__seen.push({ ms: Math.round(performance.now() - t0), text }); }, 30); });
const seen = (p) => p.evaluate(() => window.__seen);
const open = (p) => p.getByRole('button', { name: 'Saved copy lesson' }).first().click();
const close = async (p) => { await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.getElementById('assignment-hub-live')); };
const count = (t) => { const m = /(\d+) Working now|Working now (\d+)/i.exec(t); return m ? Number(m[1] ?? m[2]) : null; };
// allowed: the working-now numbers a teacher may be shown; end: what must stand at the end (null = no number at all).
const judge = async (p, name, wait, allowed, end) => { await p.waitForTimeout(wait); const s = await seen(p); const nums = s.map((x) => count(x.text)); const ok = nums.every((n) => n === null || allowed.includes(n)) && nums.at(-1) === end; rows.push({ name, ok, s }); console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`); s.forEach((x) => console.log(`       ${x.ms} ms: ${x.text.slice(0, 170)}`)); await p.screenshot({ path: `${OUT}/${name.replace(/\W+/g, '-').slice(0, 70)}.png` }); };

// 1. The saved copy is made: 6 working, seen by the page itself.
let p; await server(6); p = await enter(); if (!process.env.ONLY6) { console.log('screens:', (await p.locator('nav, aside').first().innerText()).replace(/\s+/g, ' ').slice(0, 200));
await go(p, 'Assignments'); await watch(p); await open(p); await judge(p, 'first visit: 6 working on the server', 3000, [6], 6); await close(p);
// 2. Fresh saved copy, slow server that now says nobody / 2.
await server(2); slow = 3000; await watch(p); await open(p); await judge(p, 'saved copy says 6, slow server says 2', 9000, [2], 2); await close(p); slow = 0;
// 3. Hour-old saved copy: 6 records of an hour ago are read by the page, the page is closed, the class starts work, a new page opens on Assignments.
await server(6, HOUR); await watch(p); await open(p); await judge(p, 'the hour-old records are read and saved', 2500, [0], 0); await close(p);
await p.close(); await server(5); p = await enter(); await go(p, 'Assignments'); slow = 3000; await watch(p); await open(p); await judge(p, 'hour-old saved copy, slow server says 5', 9000, [5], 5); await close(p); slow = 0;
// 4. Offline: the panel is opened with no connection, with saved copies, then the connection comes back.
await server(3); cut = true; await c.setOffline(true); await p.waitForTimeout(1500); await watch(p); await open(p); await judge(p, 'offline with saved copies: no number at all', 15000, [], null);
await server(4); cut = false; await c.setOffline(false); await watch(p); await judge(p, 'the connection comes back: 4', 20000, [4], 4);
// 5. Goes offline while the panel is open.
cut = true; await c.setOffline(true); await watch(p); await judge(p, 'goes offline while open (watched 100 s)', 100000, [4], null); cut = false; await c.setOffline(false); await p.waitForTimeout(3000); await close(p);
}
// 6. Over Home, which streams by main's own rule (its saved copies are not held back).
await p.close(); await server(6, HOUR); p = await enter(); await p.waitForTimeout(2500); await p.close(); await server(5); slow = 12000; p = await enter();
await p.waitForTimeout(800); await go(p, 'Classes'); let way = p.locator('main').getByRole('button', { name: /Saved copy lesson/ }).first();
if (!await way.count()) { await p.locator('main').getByRole('button', { name: /Period 1/ }).first().click().catch(() => {}); await p.waitForTimeout(1200); }
await p.screenshot({ path: `${OUT}/classes.png` }); console.log('way in from Classes:', await way.count());
if (await way.count()) { await watch(p); await way.click(); await judge(p, 'over Classes, hour-old saved copy, slow server says 5', 22000, [5], 5); }
fs.writeFileSync(`${OUT}/rows.json`, JSON.stringify({ rows, problems }, null, 1)); console.log('page errors:', problems.length, problems.slice(0, 3)); console.log(`${rows.filter((r) => r.ok).length} of ${rows.length} ok`); await browser.close(); process.exit(0);
