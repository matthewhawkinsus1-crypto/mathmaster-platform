/*
 * THE PROOF, BEFORE ANYTHING IS TRUSTED. Run by start.sh (Chromium) and by run.sh in the engine it is given.
 * Each lock is tried ALONE, each log is seen to catch something, and then a screen that needs its data is seen to
 * open, because a page that thinks it is offline never tries, and leaves a clean log. Exit 1 on any miss.
 */
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import { createRequire } from 'node:module';
import { baseEngine, chromium, engineName } from './engine.mjs'; import { rig, work } from './where.mjs';
const lines = (file) => { try { return fs.readFileSync(`${work}/logs/${file}`, 'utf8').trim().split('\n').filter(Boolean); } catch { return []; } };
let bad = 0; const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) bad += 1; return ok; };
const bare = { ...process.env }; for (const k of Object.keys(bare)) if (/proxy|^NODE_OPTIONS$|^JAVA_TOOL/i.test(k)) delete bare[k];
const OUT = ['https://control.example/page', 'https://identitytoolkit.googleapis.com/', 'https://firestore.googleapis.com/', 'https://securetoken.googleapis.com/', 'https://us-central1-none.cloudfunctions.net/', 'https://apis.google.com/js/api.js', 'https://142.250.72.10/'];
const tryAll = (page) => page.evaluate(async (urls) => { let n = 0; for (const u of urls) if (await fetch(u, { mode: 'no-cors' }).then(() => true, () => false)) n += 1; const socket = await new Promise((done) => { let w; try { w = new WebSocket('wss://142.250.72.10/socket'); } catch { done(false); return; } const t = setTimeout(() => done(false), 3000); w.onmessage = () => { clearTimeout(t); done(true); }; w.onclose = w.onerror = () => { clearTimeout(t); done(false); }; }); return { n, socket }; }, OUT);
// A server on the sealed network's own card: it CAN be reached, and is not "this machine" to the page block. So the
// page block is tried alone: with it nothing arrives here, and a browser without it does arrive.
let arrived = 0; const outside = http.createServer((q, s) => { arrived += 1; s.end('here'); }); outside.on('upgrade', (q, s) => { arrived += 1; s.destroy(); }); await new Promise((r) => { outside.listen(5999, '10.99.0.1', r); });
const knock = async (page) => { arrived = 0; await page.evaluate(async () => { await fetch('http://10.99.0.1:5999/', { mode: 'no-cors' }).catch(() => {}); await new Promise((done) => { const w = new WebSocket('ws://10.99.0.1:5999/'); w.onclose = w.onerror = () => done(); setTimeout(done, 2500); }); }); return arrived; };
// 1. The page block, with its log.
const blank = 'http://127.0.0.1:5410/mathmaster-icon.svg'; const before = lines('browser.jsonl').length;
const browser = await chromium.launch({ env: bare, args: ['--no-sandbox'] }); const context = await browser.newContext({ timezoneId: 'America/Chicago' }); const page = await context.newPage(); await page.goto(blank);
const a = await tryAll(page); const caught = lines('browser.jsonl').slice(before);
check(a.n === 0 && !a.socket && caught.length === OUT.length + 1 && caught.some((l) => /wss:/.test(l)), `page block: ${OUT.length} requests and a web socket refused, ${caught.length} logged`);
const logged = lines('browser.jsonl').length; await page.evaluate(() => { window.open('https://control.example/window'); }); await page.waitForTimeout(700);
const sw = await browser.newContext({ serviceWorkers: 'allow' }); const swp = await sw.newPage(); await swp.goto('http://127.0.0.1:5410/'); await swp.evaluate(() => fetch('https://control.example/allowed').catch(() => {})); await sw.close(); const late = lines('browser.jsonl').slice(logged).join(' ');
check(/control\.example\/window/.test(late) && /control\.example\/allowed/.test(late), 'a new window to an outside page, and a context that allows service workers: refused, logged, and nothing died');
check(await knock(page) === 0, 'page block alone: a server that could be reached heard nothing');
check(await page.evaluate(() => navigator.onLine), 'the browser says it is online');
// 2. The sealed network alone: a browser with no block and no proxy, and one opened as a persistent context.
if (baseEngine !== 'chromium' && process.env.PW_ENGINES) process.env.PLAYWRIGHT_BROWSERS_PATH = process.env.PW_ENGINES;
const real = createRequire('/opt/node-tools/node_modules/')('playwright')[process.env.STANDIN ? 'chromium' : baseEngine]; const args = baseEngine === 'chromium' || process.env.STANDIN ? ['--no-sandbox'] : [];
const loose = await real.launch({ env: bare, args }); const lp = await loose.newPage(); await lp.goto(blank); const b = await tryAll(lp); check(await knock(lp) === 2, 'the same server hears a browser with no block, twice (so the line above means something)'); await loose.close();
check(b.n === 0 && !b.socket, 'sealed network alone, web socket included: refused');
const dir = fs.mkdtempSync(`${work}/profile-`); const kept = await real.launchPersistentContext(dir, { env: bare, args }); const kp = await kept.newPage(); await kp.goto(blank); const c = await tryAll(kp); await kept.close();
check(c.n === 0 && !c.socket, 'sealed network alone, persistent context: refused');
// 3. Programs: Node with its guard and without, Java by proxy and direct.
const program = "fetch('https://142.250.72.10/program').then(()=>console.log('REACHED'),()=>console.log('refused'))"; const seen = lines('node.jsonl').length;
check(/refused/.test(spawnSync('node', ['-e', program], { env: { ...bare, NODE_OPTIONS: process.env.NODE_OPTIONS, RIG_NODE_LOG: process.env.RIG_NODE_LOG } }).stdout) && lines('node.jsonl').length > seen, 'Node guard: refused and logged');
check(/refused/.test(spawnSync('node', ['-e', program], { env: bare }).stdout), 'Node without its guard, sealed network alone: refused');
const asked = lines('proxy.jsonl').length; const java = spawnSync('java', [`${rig}/Prove.java`], { env: process.env });
check(String(java.stdout).trim() === '0' && lines('proxy.jsonl').length > asked, 'Java: refused by the proxy and logged, and refused when it goes direct');
// 4. The app itself, only now: a teacher signs in and sees a student the emulator holds.
if (!bad) {
  const app = await context.newPage(); app.setDefaultTimeout(15000); await app.goto('http://127.0.0.1:5410/'); const hits = new Set(); app.on('request', (q) => hits.add(new URL(q.url()).port));
  try {
    await app.getByRole('button', { name: "I'm a teacher" }).or(app.getByRole('tab', { name: "I'm a teacher" })).first().click(); if (!await app.locator('input[type=password]').isVisible()) await app.getByRole('button', { name: /password/i }).first().click();
    await app.locator('input[type=email]').fill('pat.sample@school.example'); await app.locator('input[type=password]').fill('emulator-only-password'); await app.locator('.mm-login__submit').click();
    const place = (name) => app.locator('nav, aside').getByRole('button', { name: new RegExp(`${name}$`) }).first().click({ timeout: 25000 });
    await place('Students'); await app.getByText('Example, Sam').first().waitFor(); check(true, 'Students opens with the student the emulator holds');
    await place('Grades'); await app.waitForTimeout(2500); const said = (await app.locator('main').first().innerText()).replace(/\s+/g, ' '); check(!/offline/i.test(await app.locator('body').innerText()) && /Algebra I, Period 1/.test(said), 'Grades opens on the class, with no offline notice');
  } catch (e) { check(false, `the app: ${e.message.split('\n')[0]}`); }
  await app.screenshot({ path: `${work}/logs/proof-${engineName}.png` }); check(hits.has('9399') && hits.has('5301') && hits.has('8382'), `sign-in, functions and database answered on this machine (${[...hits].join(', ')})`);
}
// 5. The preview's own build, when it is up: its front page and its teacher open, through the same block.
if (!bad && process.env.PREVIEW) {
  const front = await context.newPage(); front.setDefaultTimeout(30000);
  try {
    await front.goto('http://127.0.0.1:5430/'); const links = await front.locator('a[href*="teacherWorkflow"]').evaluateAll((a) => a.map((l) => l.href)); await front.goto(links.find((h) => !/as=student/.test(h)));
    await front.locator('nav, aside').getByRole('button', { name: /Classes$/ }).first().waitFor(); const tried = await tryAll(front); check(tried.n === 0 && !tried.socket, `the preview's own build: ${links.length} links on its front page, its teacher opens, and nothing gets out from it`);
  } catch (e) { check(false, `the preview: ${e.message.split('\n')[0]}`); }
}
const got = lines('browser.jsonl').filter((l) => /REACHED/.test(l)).length; check(got === 0, 'nothing outside ever answered');
outside.close(); await browser.close(); console.log(`${engineName} ${browser.version()}: ${bad ? `${bad} FAILED, do not trust a run` : 'proved'}`);
if (bad) fs.rmSync(`${work}/proved`, { force: true }); else fs.writeFileSync(`${work}/proved`, engineName); process.exit(bad ? 1 : 0);
