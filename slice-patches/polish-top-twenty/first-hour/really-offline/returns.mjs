// A connection that is cut and comes back. The Firestore emulator, with the repository's own rules, stands behind a door this script
// shuts and opens; the page talks to the door. Read from the emulator's own store: does the contact arrive, and how many times?
// A made-up project, teacher and students, in the rig's sealed network. EMULATOR_JAR names the emulator.
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
const { RIG_TREE, EMULATOR_JAR, PLAYWRIGHT_MODULE } = process.env; const EMULATOR = 8391, DOOR = 8392;
const emulator = spawn('java', ['-jar', EMULATOR_JAR, '--host', '127.0.0.1', '--port', String(EMULATOR), '--rules', path.join(RIG_TREE, 'firestore.rules'), '--single-project-mode'], { stdio: 'ignore' });
const later = (ms) => new Promise((done) => { setTimeout(done, ms); });
const at = `http://127.0.0.1:${EMULATOR}/v1/projects/demo-mathmaster/databases/(default)/documents`; const owner = { Authorization: 'Bearer owner' };
for (let tries = 0; ; tries += 1) { try { await fetch(at, { headers: owner }); break; } catch (error) { if (tries > 60) throw error; await later(500); } }
const student = (id, teacher, classId = 'c-1') => fetch(`${at}/grades/${id}`, { method: 'PATCH', headers: { ...owner, 'content-type': 'application/json' }, body: JSON.stringify({ fields: { classId: { stringValue: classId }, assignedTeacherEmail: { stringValue: teacher } } }) }).then((answer) => { if (!answer.ok) throw new Error(`seed ${answer.status}`); });
const stored = async (outcome) => ((await (await fetch(`${at}/parentContactLogs?pageSize=100`, { headers: owner })).json()).documents || []).filter(({ fields }) => fields.outcome.stringValue === outcome).length;
await student('s-1', 'teacher@example.test'); await student('s-2', 'teacher@example.test');
let door = null; const through = new Set();
const openDoor = () => new Promise((done) => { door = net.createServer((from) => { const to = net.connect(EMULATOR, '127.0.0.1'); for (const end of [from, to]) { through.add(end); end.on('error', () => {}); end.on('close', () => { through.delete(end); from.destroy(); to.destroy(); }); } from.pipe(to); to.pipe(from); }).listen(DOOR, '127.0.0.1', done); });
const shutDoor = () => { door.close(); through.forEach((end) => end.destroy()); door = null; };
const { createServer } = await import(pathToFileURL(path.join(RIG_TREE, 'node_modules/vite/dist/node/index.js')).href);
const server = await createServer({ ...(await import('./vite.config.mjs')).default, logLevel: 'error' }); await server.listen();
const { chromium } = await import(PLAYWRIGHT_MODULE); const browser = await chromium.launch();
let wrong = 0; const say = (ok, words) => { if (!ok) wrong += 1; console.log(`${ok ? 'ok   ' : 'WRONG'} ${words}`); };
const visit = async (context) => { const page = await context.newPage(); await page.goto(`http://127.0.0.1:5377/?door=${DOOR}`); await page.getByRole('button', { name: 'Save contact' }).waitFor(); await page.waitForTimeout(2500); return page; };
const save = async (page, id, outcome) => { await page.locator('form select').first().selectOption(id); await page.locator('form textarea').first().fill('Called.'); await page.locator('form textarea').last().fill(outcome); await page.getByRole('button', { name: 'Save contact' }).click(); await page.waitForTimeout(500); };
const history = async (page, outcome) => page.evaluate((words) => [...document.querySelectorAll('details article')].filter((one) => one.textContent.includes(words)).length, outcome);
const arrives = async (outcome) => { const from = Date.now(); while (Date.now() - from < 90_000) { if (await stored(outcome)) { const after = Math.round((Date.now() - from) / 1000); await later(5000); return { times: await stored(outcome), after }; } await later(500); } return { times: 0, after: 90 }; };

await openDoor();
{ const context = await browser.newContext(); const page = await visit(context); await save(page, 's-1', 'Online.'); await page.waitForTimeout(1500);
  say(await stored('Online.') === 1, 'with the connection up: stored once'); await context.close(); }
for (const [what, before] of [['lost while the page was open', true], ['missing from the start', false]]) for (const reload of [false, true, 'closed']) {
  const outcome = `${before ? 'Lost' : 'Missing'} ${reload}.`; const context = await browser.newContext();
  if (!before) shutDoor(); let page = await visit(context); if (before) { shutDoor(); await page.waitForTimeout(1500); }
  await save(page, 's-1', outcome); const seen = await history(page, outcome); const early = await stored(outcome);
  if (reload === true) { await page.reload(); await page.waitForTimeout(3000); }
  if (reload === 'closed') await page.close();
  await openDoor(); let sentClosed = '';
  if (reload === 'closed') { await later(6000); sentClosed = `; with the page closed and the connection back: ${await stored(outcome)}; the page opened again`; page = await visit(context); }
  const { times, after } = await arrives(outcome); const now = await history(page, outcome);
  say(seen === 1 && early === 0 && times === 1 && now === 1, `connection ${what}, ${reload === 'closed' ? 'page closed' : reload ? 'page loaded again while cut' : 'page left open'}: in the history at once ${seen}, in the store then ${early}${sentClosed}; connection back: in the store ${times} time(s), after about ${after} s; in the history ${now}`);
  await context.close();
}
// The server can refuse it when the connection is back: here the student has moved to another teacher meanwhile.
{ const context = await browser.newContext(); const page = await visit(context); shutDoor(); await page.waitForTimeout(1000); await save(page, 's-2', 'Refused.'); const seen = await history(page, 'Refused.');
  await student('s-2', 'another@example.test'); await openDoor(); let refused = null; for (let i = 0; i < 90 && !refused; i += 1) { await later(1000); refused = await page.evaluate(() => window.refused || null); }
  console.log(`      a student moved to another teacher while it was cut: in the history at once ${seen}; connection back: the server says "${refused}"; in the store ${await stored('Refused.')}; in the history ${await history(page, 'Refused.')}; on the form: ${JSON.stringify(await page.locator('form [role=alert]').allInnerTexts())}`);
  await context.close(); }
// The student has moved to another class of the SAME teacher: refused for the old class, and it can be saved again on the same page.
{ await student('s-2', 'teacher@example.test'); const context = await browser.newContext(); const page = await visit(context); await page.waitForTimeout(1500); shutDoor(); await page.waitForTimeout(1000); await save(page, 's-2', 'Moved class.');
  await student('s-2', 'teacher@example.test', 'c-9'); await openDoor(); let refused = null; for (let i = 0; i < 90 && !refused; i += 1) { await later(1000); refused = await page.evaluate(() => window.refused || null); }
  const words = async () => (await page.locator('[data-contact-unsaved]').allInnerTexts()).map((one) => one.replace(/\s+/g, ' ')); console.log(`      moved to another class of the same teacher: refused ${Boolean(refused)}; beside the form at once: ${JSON.stringify(await words())}`);
  const back = page.getByRole('button', { name: 'Put it back in the form' }); const offered = await back.waitFor({ timeout: 60_000 }).then(() => true, () => false);
  if (offered) { console.log(`      with the new list: ${JSON.stringify(await words())}`); await back.click(); await page.getByRole('button', { name: 'Save contact' }).click(); const { times } = await arrives('Moved class.'); say(times === 1, `moved class: put back, saved again on the same page, in the store ${times} time(s)`); }
  else console.log('      moved class: not offered again');
  await context.close(); }
await browser.close(); await server.close(); shutDoor(); emulator.kill(); console.log(`${wrong} wrong`); process.exit(wrong ? 1 : 0);
