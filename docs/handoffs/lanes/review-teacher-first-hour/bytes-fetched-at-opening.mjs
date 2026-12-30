// The code and styles a browser REALLY fetches as the built app opens, compressed: sign-in, a student's Home, a
// teacher's Home. slice-patches/first-load-bytes/measure.mjs cannot see a file the app asks for by itself.
// Run inside the shared rig, once for each tree, as storage-refused-journeys.mjs is run. Everyone is made up.
import fs from 'node:fs'; import { gzipSync } from 'node:zlib';
const { chromium } = await import(`${process.env.RIG}/engine.mjs`);
const work = process.env.RIG_WORK; const school = JSON.parse(fs.readFileSync(`${work}/school.json`)); const APP = 'http://127.0.0.1:5410/'; const ID = '9111366', PIN = '4826';
const steady = (text) => text.replace(/-[\w-]{8}\.(js|css)/g, '-00000000.$1').replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, 'T').replace(/\b[0-9a-f]{12,40}\b/g, 'C');
const b = await chromium.launch({ args: ['--no-sandbox'] }); const result = {};
const open = async (p, name) => {
  // Each file once, by its name; its bytes are read from the built folder the rig serves.
  const files = new Set(); const on = (r) => { const file = new URL(r.url()).pathname; if (r.ok() && /\.(js|css)$/.test(file)) files.add(file); };
  p.on('response', on); await p.goto(APP); if (name !== 'sign-in') await p.getByRole('button', { name: 'Log Out' }).first().waitFor({ timeout: 40000 }); else await p.locator('.mm-login').waitFor();
  await p.waitForTimeout(12000); p.off('response', on);
  const by = {}; for (const file of files) { const short = file.split('/').pop().replace(/-[\w-]{8}\./, '.'); by[short] = (by[short] || 0) + gzipSync(steady(fs.readFileSync(`${work}/app${file}`, 'utf8')), { level: 9 }).length; }
  result[name] = { bytes: Object.values(by).reduce((a, n) => a + n, 0), files: files.size, by };
};
const page = async () => { const c = await b.newContext({ timezoneId: 'America/Chicago', viewport: { width: 1366, height: 768 } }); const p = await c.newPage(); const cdp = await c.newCDPSession(p); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true }); return p; };
const go = (p) => p.locator('.mm-login__submit').click().then(() => p.getByRole('button', { name: 'Log Out' }).first().waitFor({ timeout: 40000 }));
{ const p = await page(); await open(p, 'sign-in'); }
{ const p = await page(); await p.goto(APP); await p.getByRole('button', { name: 'First time here?' }).click(); await p.fill('input[name=studentId]', ID); await p.fill('input[name=passcode]', PIN); await p.fill('input[name=classCode]', school.classCode); await p.fill('input[name=confirmPasscode]', PIN); await go(p); await open(p, 'student Home'); }
{ const p = await page(); await p.goto(APP); await p.getByRole('button', { name: "I'm a teacher" }).click(); await p.getByRole('button', { name: 'Use email and password instead' }).click(); await p.fill('input[name=email]', school.teacher); await p.fill('input[name=password]', school.password); await go(p); await open(p, 'teacher Home'); }
fs.writeFileSync(`${work}/fetched-${process.env.TAG}.json`, JSON.stringify(result)); for (const [name, { bytes, files }] of Object.entries(result)) console.log(`${process.env.TAG} | ${name}: ${bytes} bytes in ${files} files`); process.exit(0);
