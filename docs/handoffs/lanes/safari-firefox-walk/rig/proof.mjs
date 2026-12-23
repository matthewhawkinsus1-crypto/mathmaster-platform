import fs from 'node:fs';
import { createRequire } from 'node:module';
import { guard } from './block.mjs';
const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright');
const log = '../logs/proof-requests.jsonl'; fs.rmSync(log, { force: true });
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'block' });
const note = await guard(context, log);
// 1. The block, shown on an EMPTY page, before any page of the build is opened.
const blank = await context.newPage();
await blank.goto('http://127.0.0.1:5410/favicon.svg');
const hosts = ['https://identitytoolkit.googleapis.com/v1/projects', 'https://firestore.googleapis.com/v1/projects/none', 'https://us-central1-none.cloudfunctions.net/none', 'https://securetoken.googleapis.com/v1/token', 'https://firebasestorage.googleapis.com/v0/b', 'https://apis.google.com/js/api.js'];
let through = 0;
for (const url of hosts) { const got = await blank.evaluate((u) => fetch(u, { mode: 'no-cors' }).then(() => 'REACHED', (e) => `refused: ${e.message}`), url); if (got === 'REACHED') through += 1; console.log(got.padEnd(26), url); }
await blank.goto('https://firestore.googleapis.com/').then(() => { through += 1; console.log('NAVIGATION REACHED'); }, (e) => console.log('navigation refused:', e.message.split('\n')[0]));
// 2. The second layer alone: the same call with the first layer absent.
const bare = await (await browser.newContext()).newPage(); await bare.goto('http://127.0.0.1:5410/favicon.svg');
const got = await bare.evaluate(() => fetch('https://firestore.googleapis.com/', { mode: 'no-cors' }).then(() => 'REACHED', (e) => `refused: ${e.message}`));
console.log('namespace alone:', got); if (got === 'REACHED') through += 1; await bare.context().close();
if (through) { console.log('BLOCK FAILED; the build is not opened'); await browser.close(); process.exit(1); }
note({ mark: 'the build opens here' });
// 3. The real build: a made-up teacher signs in, and every request is listed by host.
const page = await context.newPage(); const seen = {};
page.on('request', (q) => { const u = new URL(q.url()); if (u.protocol.startsWith('http')) { const k = `${u.host} ${u.port === '5410' ? '(app files)' : u.pathname.replace(/[A-Za-z0-9_-]{25,}/g, '…').slice(0, 90)}`; seen[k] = (seen[k] || 0) + 1; } });
page.on('pageerror', (e) => console.log('page error:', e.message.slice(0, 160)));
await page.goto('http://127.0.0.1:5410/');
await page.waitForFunction(() => /sign in/i.test(document.body.innerText));
await page.screenshot({ path: '../logs/proof-1-sign-in.png' });
const teacher = page.getByRole('tab', { name: /teacher/i }).or(page.getByRole('button', { name: /teacher/i })).or(page.getByRole('radio', { name: /teacher/i })).first();
await teacher.click();
if (!await page.locator('input[type=password]').isVisible().catch(() => false)) await page.getByRole('button', { name: /password|email/i }).first().click();
await page.locator('input[type=email]').fill('pat.sample@school.example');
await page.locator('input[type=password]').fill('emulator-only-password');
await page.locator('button[type=submit]').click();
await page.waitForFunction(() => !document.querySelector('input[type=password]') && document.body.innerText.length > 200, null, { timeout: 30000 }).catch(() => console.log('did not leave sign-in'));
await page.waitForTimeout(3000);
await page.screenshot({ path: '../logs/proof-2-after-sign-in.png' });
console.log('screen says:', (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 300));
console.log(JSON.stringify(seen, null, 1));
await browser.close();
