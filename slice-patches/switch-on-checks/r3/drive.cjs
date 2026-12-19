// R3 end-to-end check driver. Runs INSIDE `firebase emulators:exec` (demo-r3-check, ports 18080/19099).
const path = require('node:path');
const http = require('node:http');
const fs = require('node:fs');
const WT = '/tmp/claude-0/s/014434138360/scratchpad/wt-r3';
const HERE = __dirname;
const { chromium } = require('playwright');
const admin = require(path.join(WT, 'functions/node_modules/firebase-admin'));

const PROJECT = 'demo-r3-check';
if (!PROJECT.startsWith('demo-')) throw new Error('not a demo project');
if (process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:18080') throw new Error(`FIRESTORE_EMULATOR_HOST=${process.env.FIRESTORE_EMULATOR_HOST}`);
if (process.env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:19099') throw new Error(`FIREBASE_AUTH_EMULATOR_HOST=${process.env.FIREBASE_AUTH_EMULATOR_HOST}`);
admin.initializeApp({ projectId: PROJECT });
const fdb = admin.firestore();
const v5 = JSON.parse(fs.readFileSync(path.join(HERE, 'lessonV5.json'), 'utf8'));

const serve = (dir, port) => new Promise((resolve) => {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
    const file = path.join(dir, p);
    if (!file.startsWith(dir) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  }).listen(port, '127.0.0.1', () => resolve(server));
});

const IGNORE = new Set(['updatedAt', 'createdAt']);
const strip = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !IGNORE.has(k)));
const diff = (a, b, at = '') => {
  const out = [];
  if (JSON.stringify(a) === JSON.stringify(b)) return out;
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!(k in a)) out.push(`+ ${at}${k} = ${JSON.stringify(b[k])}`);
      else if (!(k in b)) out.push(`- ${at}${k} (was ${JSON.stringify(a[k])})`);
      else out.push(...diff(a[k], b[k], `${at}${k}.`));
    }
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) { a.forEach((x, i) => out.push(...diff(x, b[i], `${at}${i}.`))); return out; }
  return [`~ ${at.replace(/\.$/, '')}: ${JSON.stringify(a)?.slice(0, 120)} -> ${JSON.stringify(b)?.slice(0, 120)}`];
};
// Question ids are minted per create (createQuestionId); compare with them masked.
const maskIds = (o) => JSON.parse(JSON.stringify(o, (k, v) => (/^(questionId|rigorVariantGroupId)$/.test(k) || (typeof v === 'string' && /^q_[a-z0-9_-]{6,}$/i.test(v)) ? '<id>' : v)));

(async () => {
  const auth = admin.auth();
  const users = {
    claim: await auth.createUser({ email: 'teacher-claim@example.test', password: 'pw-123456', emailVerified: true }),
    noclaim: await auth.createUser({ email: 'teacher-noclaim@example.test', password: 'pw-123456', emailVerified: true }),
  };
  await auth.setCustomUserClaims(users.claim.uid, { role: 'teacher', district: 'tx-desoto' });
  await auth.setCustomUserClaims(users.noclaim.uid, { role: 'teacher' });

  const servers = [await serve(path.join(HERE, 'dist-on'), 15301), await serve(path.join(HERE, 'dist-off'), 15302)];
  const browser = await chromium.launch();
  const results = {};
  const offsite = [];
  const run = async (label, port, who, { waitForToken = true } = {}) => {
    const context = await browser.newContext();
    // Nothing but the local page and the local emulators may be reached.
    await context.route('**/*', (route) => {
      const u = new URL(route.request().url());
      if (['127.0.0.1', 'localhost'].includes(u.hostname)) return route.continue();
      offsite.push(u.href); return route.abort();
    });
    const page = await context.newPage();
    const logs = [];
    page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text().slice(0, 300)); });
    page.on('pageerror', (e) => logs.push(`pageerror ${e.message}`));
    await page.goto(`http://127.0.0.1:${port}/`);
    await page.waitForFunction(() => window.r3Ready === true, null, { timeout: 30000 });
    const uid = users[who].uid;
    await fdb.doc(`teacherPreferences/${uid}`).delete();
    const before = new Set((await fdb.collection('assignments').listDocuments()).map((d) => d.id));
    const wired = await page.evaluate(() => ({ switchOn: window.r3.switchOn, helpersWired: window.r3.helpersWired }));
    const t0 = Date.now();
    await page.evaluate(([e, p]) => window.r3.signIn(e, p), [users[who].email, 'pw-123456']);
    let tokenField = 'not waited';
    if (waitForToken) {
      tokenField = await Promise.race([page.evaluate(() => window.r3.waitToken()), new Promise((r) => setTimeout(() => r('HUNG >15s'), 15000))]);
    }
    const tokenMs = Date.now() - t0;
    const pref = await page.evaluate((u) => window.r3.saveTopicStyle(u, 'week'), uid);
    const prefDoc = (await fdb.doc(`teacherPreferences/${uid}`).get()).data() || null;
    let toasts = null; let assignment = null; let assignmentIds = [];
    if (waitForToken) {
      toasts = await page.evaluate((x) => window.r3.createAssignment(x), v5);
      assignmentIds = (await fdb.collection('assignments').listDocuments()).map((d) => d.id).filter((id) => !before.has(id));
      assignment = assignmentIds.length === 1 ? (await fdb.doc(`assignments/${assignmentIds[0]}`).get()).data() : null;
    }
    let control = null;
    if (label === 'on/claim') control = await page.evaluate((u) => window.r3.foreignDistrictControl(u), uid);
    await context.close();
    results[label] = { wired, tokenField, tokenMs, pref, prefDoc, toasts: toasts && toasts.map((t) => `${t.kind}: ${t.t}`), assignmentIds, assignment, control, logs };
  };

  await run('on/claim', 15301, 'claim');
  await run('off/claim', 15302, 'claim');
  await run('on/noclaim', 15301, 'noclaim');
  await run('off/noclaim', 15302, 'noclaim');
  await run('on/claim/no-wait-sync-pref', 15301, 'claim', { waitForToken: false });

  await browser.close();
  servers.forEach((s) => s.close());

  const show = (r) => ({
    wired: r.wired, tokenField: r.tokenField, tokenMs: r.tokenMs, prefWrite: r.pref,
    prefDoc: r.prefDoc && { ...r.prefDoc, updatedAt: r.prefDoc.updatedAt ? 'serverTimestamp' : undefined },
    assignmentWrite: r.toasts, assignmentIds: r.assignmentIds,
    assignmentDistrict: r.assignment ? (Object.hasOwn(r.assignment, 'district') ? r.assignment.district : '<no district field>') : '<no assignment>',
    assignmentKeyCount: r.assignment ? Object.keys(r.assignment).length : 0,
    control: r.control, consoleErrors: r.logs,
  });
  for (const [k, r] of Object.entries(results)) console.log(`\n=== ${k} ===\n${JSON.stringify(show(r), null, 1)}`);
  const cmp = (a, b) => {
    const A = results[a], B = results[b];
    console.log(`\n--- diff ${a} -> ${b} (timestamps ignored, minted question ids masked) ---`);
    console.log('teacherPreferences:', JSON.stringify(diff(strip(A.prefDoc || {}), strip(B.prefDoc || {}))));
    console.log('assignment:', JSON.stringify(diff(maskIds(strip(A.assignment || {})), maskIds(strip(B.assignment || {})))));
  };
  cmp('off/claim', 'on/claim');
  cmp('off/noclaim', 'on/noclaim');
  cmp('off/claim', 'off/noclaim');
  console.log('\noffsite requests blocked:', JSON.stringify(offsite));
  fs.writeFileSync(path.join(HERE, 'results.json'), JSON.stringify(results, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });
