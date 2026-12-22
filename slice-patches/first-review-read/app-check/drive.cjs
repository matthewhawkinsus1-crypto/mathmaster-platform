// A teacher's first review note in the real app, on the emulators under the checkout's own rules. run.sh runs it.
const path = require('node:path'); const http = require('node:http'); const fs = require('node:fs');
const WT = process.env.WT; const HERE = __dirname; const LABEL = process.env.LABEL;
const { chromium } = require('playwright');
const admin = require(path.join(WT, 'functions/node_modules/firebase-admin'));
if (process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:18080' || process.env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:19099') throw new Error('not on the emulators');
admin.initializeApp({ projectId: 'demo-r3-writes' });
const db = admin.firestore(); db.settings({ ignoreUndefinedProperties: true });
const TEACHER = 'teacher@harness.example'; const UID = 'harness-teacher-uid'; const PORT = 15301;
const serve = (dir) => new Promise((resolve) => {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const server = http.createServer((req, res) => {
    const file = path.join(dir, decodeURIComponent(req.url.split('?')[0]));
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  }).listen(PORT, '127.0.0.1', () => resolve(server));
});
(async () => {
  const { buildTeacherWorkflowFixture } = await import(path.join(WT, 'tests/browser/teacherWorkflow/fixture.js'));
  await admin.auth().createUser({ uid: UID, email: TEACHER, password: 'pw-123456', emailVerified: true });
  await admin.auth().setCustomUserClaims(UID, { role: 'teacher', district: 'tx-desoto' });
  const writer = db.bulkWriter();
  for (const [key, data] of Object.entries(buildTeacherWorkflowFixture({ Timestamp: admin.firestore.Timestamp }))) if (!key.startsWith('assignmentQuestionReviews/')) writer.set(db.doc(key), data);
  await writer.close();
  // The fixture's lesson names no course, and the question editor asks for one.
  await db.doc('assignments/a-today').update({ courseId: 'algebra2' });
  const roster = (await db.collection('grades').where('assignedTeacherEmail', '==', TEACHER).get()).docs.map((d) => ({ studentId: d.id, displayName: d.data().displayName, classId: d.data().classId, classPeriod: d.data().classPeriod, assignedTeacherEmail: TEACHER, status: 'active' }));
  const server = await serve(path.join(HERE, 'dist-on')); const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, timezoneId: 'UTC' });
  await context.route('**/*', (route) => (new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()));
  await context.addInitScript((rows) => { globalThis.__CHECK_ROSTER__ = rows; }, roster);
  const page = await context.newPage(); const shot = (name) => page.screenshot({ path: path.join(HERE, 'shots', `${LABEL}-${name}.png`) });
  const stored = async () => (await db.collection('assignmentQuestionReviews').get()).docs.map((d) => [d.id, d.data().teacherReviewContext.flags.map((f) => f.note)]);
  const out = { label: LABEL, errors: [] };
  page.on('pageerror', (e) => out.errors.push(e.message.slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !/No Cloud Functions/.test(m.text())) out.errors.push(m.text().slice(0, 200)); });
  try {
    await page.goto(`http://127.0.0.1:${PORT}/stores.html`);
    await page.waitForFunction(() => window.checkReady === true, null, { timeout: 60000 });
    await page.evaluate((e) => window.check.signIn(e), TEACHER);
    const openMenu = async (item) => {
      await page.goto(`http://127.0.0.1:${PORT}/app.html`);
      await page.getByRole('button', { name: /Assignments$/ }).first().click({ timeout: 60000 });
      await page.getByRole('button', { name: 'More actions for Systems of Equations — Lesson 3: Elimination' }).first().click();
      await page.getByText(item, { exact: true }).first().click();
    };
    // The Repair Center, in Edit Questions
    await openMenu('Repair Center / Edit Questions');
    const repair = page.getByRole('region', { name: 'Assignment Repair Center' });
    await page.waitForTimeout(1500); await shot('editor');
    await repair.waitFor({ timeout: 20000 }).catch(() => { out.repairCenter = 'did not open'; }); await page.waitForTimeout(2500);
    if (!out.repairCenter) out.repairCenterStatus = await repair.getByRole('status').allInnerTexts();
    if (!out.repairCenter) out.repairCenterText = /insufficient permissions|evaluation error/i.test(await repair.innerText()) ? 'shows the refusal' : 'no permission error';
    await shot('repair-center');
    // The review panel, in View as Student
    await openMenu('View as Student');
    await page.getByRole('button', { name: /^Teacher review/ }).click({ timeout: 30000 });
    const panel = page.getByRole('complementary', { name: 'Teacher question review' });
    await page.waitForTimeout(2500);
    out.panelOnOpen = await panel.getByRole('status').allInnerTexts();
    await shot('panel-open');
    await panel.getByLabel('Repair note').fill('Say which variable to solve for.');
    if (await panel.getByRole('button', { name: 'Save teacher flag' }).isDisabled()) {
      // On the section overview: open a question first.
      await panel.page().getByRole('button', { name: /^(Start|Continue|Open|Begin)/ }).first().click();
      await panel.getByLabel('Repair note').fill('Say which variable to solve for.');
    }
    await panel.getByRole('button', { name: 'Save teacher flag' }).click({ timeout: 10000 });
    await page.waitForTimeout(2500);
    out.panelAfterSave = await panel.getByRole('status').allInnerTexts();
    out.storedAfterSave = await stored(); await shot('panel-saved');
  } catch (error) { out.stopped = String(error.message).slice(0, 400); await shot('stopped'); }
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close(); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
