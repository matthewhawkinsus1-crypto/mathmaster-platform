// The 22-write check. Runs INSIDE `firebase emulators:exec` (a demo project; run.sh).
const path = require('node:path');
const http = require('node:http');
const fs = require('node:fs');
const WT = process.env.WT;
const HERE = __dirname;
const { chromium } = require('playwright');
const admin = require(path.join(WT, 'functions/node_modules/firebase-admin'));

const PROJECT = 'demo-r3-writes';
const DISTRICT = 'tx-desoto';
if (process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:18080' || process.env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:19099') throw new Error('not on the emulators');
admin.initializeApp({ projectId: PROJECT });
const db = admin.firestore();
db.settings({ ignoreUndefinedProperties: true });
const v5 = JSON.parse(fs.readFileSync(path.join(HERE, 'lesson.json'), 'utf8'));

const serve = (dir, port) => new Promise((resolve) => {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const server = http.createServer((req, res) => {
    const file = path.join(dir, decodeURIComponent(req.url.split('?')[0]));
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  }).listen(port, '127.0.0.1', () => resolve(server));
});
const TEACHER = 'teacher@harness.example';
const TEACHER_UID = 'harness-teacher-uid';
const ROOT = 'root@harness.example';
const STUDENT = '910001';

const until = async (what, probe, ms = 30000) => {
  const end = Date.now() + ms;
  for (;;) {
    const got = await probe();
    if (got) return got;
    if (Date.now() > end) throw new Error(`waited ${ms / 1000}s for ${what}`);
    await new Promise((r) => setTimeout(r, 100));
  }
};

(async () => {
  const { buildTeacherWorkflowFixture } = await import(path.join(WT, 'tests/browser/teacherWorkflow/fixture.js'));
  const accounts = [[TEACHER_UID, TEACHER, { role: 'teacher' }], ['s-910001', 's910001@harness.example', { role: 'student', studentId: STUDENT }],
    ['check-root-uid', ROOT, { role: 'teacher', admin: true, rootAdmin: true }]];
  for (const [uid, email, claims] of accounts) {
    await admin.auth().createUser({ uid, email, password: 'pw-123456', emailVerified: true });
    await admin.auth().setCustomUserClaims(uid, { ...claims, district: DISTRICT });
  }
  const seed = async () => {
    for (const collection of await db.listCollections()) await db.recursiveDelete(collection);
    const school = buildTeacherWorkflowFixture({ Timestamp: admin.firestore.Timestamp });
    school['presence/910003'] = { ...(school['presence/910003'] || {}), helpRequestedAt: Date.now() - 60000 };
    const writer = db.bulkWriter();
    for (const [key, data] of Object.entries(school)) writer.set(db.doc(key), data);
    await writer.close();
  };

  const browser = await chromium.launch();
  const offsite = [];
  const open = async (port) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'UTC' });
    await context.route('**/*', (route) => {
      const u = new URL(route.request().url());
      if (['127.0.0.1', 'localhost'].includes(u.hostname)) return route.continue();
      offsite.push(u.host); return route.abort();
    });
    const roster = (await db.collection('grades').where('assignedTeacherEmail', '==', TEACHER).get()).docs
      .map((d) => { const { firstName, lastName, displayName, classId, classPeriod, assignedTeacherEmail } = d.data(); return { studentId: d.id, firstName, lastName, displayName, classId, classPeriod, assignedTeacherEmail, status: 'active' }; });
    await context.addInitScript((rows) => { globalThis.__CHECK_ROSTER__ = rows; }, roster);
    const page = await context.newPage();
    return { context, page, port };
  };
  const stores = async (session, email) => {
    await session.page.goto(`http://127.0.0.1:${session.port}/stores.html`);
    await session.page.waitForFunction(() => window.checkReady === true, null, { timeout: 60000 });
    await session.page.evaluate((e) => window.check.signIn(e), email);
    return session.page.evaluate(() => window.check.switchOn);
  };

  const pass = async (label, port) => {
    await seed();
    const rows = [];
    const stamp = (ref) => (snap) => ({ id: `${ref.path}/${snap.id}`, at: snap.updateTime.toMillis() + snap.updateTime.nanoseconds / 1e9, data: snap.data() });
    const all = async (name) => { const ref = db.collection(name); return (await ref.get()).docs.map(stamp(ref)); };
    // Every record in the collection the write created or replaced, found by reading it before and after.
    const watch = async (number, where, collection, how, act, wants = () => true) => {
      const before = new Map((await all(collection)).map((d) => [d.id, JSON.stringify(d.data)]));
      let error = null;
      try { const result = await act(); if (result && result.ok === false) error = result.error; } catch (caught) { error = String(caught.message || caught).slice(0, 300); }
      let written = [];
      if (!error) {
        try {
          written = await until(`${collection} (${where})`, async () => {
            const now = (await all(collection)).filter((d) => before.get(d.id) !== JSON.stringify(d.data) && wants(d.data));
            return now.length ? now : null;
          }, 20000);
        } catch (caught) { error = caught.message; }
      }
      rows.push({ number, where, collection, how, saved: written.map((d) => d.id), district: written.map((d) => (Object.hasOwn(d.data, 'district') ? d.data.district : null)), error });
      return written;
    };

    // ---- the save functions, called as the app calls them
    const teacher = await open(port);
    const switchOn = await stores(teacher, TEACHER);
    const call = (page, site, input) => () => page.evaluate(([s, i]) => window.check.run(s, i), [site, input || {}]);
    const direct = 'the app\'s own save function';
    const student = await open(port);
    await stores(student, 's910001@harness.example');
    const T = teacher.page; const S = student.page;

    // One Create saves the assignment and its private lab definition in one batch.
    const [created] = await watch(1, 'workspaceAssignmentActions.js, Create in Pre-Flight', 'assignments', direct, call(T, 'publish', { v5 }));
    const labs = (await all('modelingLabDefinitions'));
    rows.push({ number: 2, where: 'workspaceAssignmentActions.js, the lesson\'s private lab', collection: 'modelingLabDefinitions', how: direct, saved: labs.map((d) => d.id), district: labs.map((d) => d.data.district ?? null), error: labs.length ? null : 'no lab definition saved' });
    if (created) await watch(3, 'workspaceAssignmentActions.js, Duplicate', 'assignments', direct, call(T, 'duplicate', { id: created.id.split('/')[1] }));
    const staleId = ['harness-teacher-uid', 'c-alg2-p3', 'a-today'].join('__');
    await db.doc(`walkthroughSessions/${staleId}`).set({ sessionId: staleId, ownerUid: TEACHER_UID, teacherEmail: TEACHER, classId: 'c-former', assignmentId: 'a-today', active: true, updatedAt: Date.now() });
    await watch(7, 'teacherPreviewNavigation.js, retiring a stale Walkthrough', 'walkthroughSessions', direct, call(T, 'retireStale'), (d) => d.active === false);
    await db.doc(`walkthroughSessions/${staleId}`).delete();
    await watch(8, 'studentOutbox.js, a response checkpoint', 'studentResponseCheckpoints', direct, call(S, 'checkpoint'));
    await watch(9, 'workspaceDraftStore.js, first save after opening', 'studentWorkspaceDrafts', direct, call(S, 'draftOpen'));
    await db.doc('studentWorkspaceDrafts/910001__a-today').update({ district: admin.firestore.FieldValue.delete() });
    await watch(9, 'workspaceDraftStore.js, a later save', 'studentWorkspaceDrafts', direct, call(S, 'draftLater'));
    await watch(10, 'recoveryAnswerDraftStore.js, first save after opening', 'studentWorkspaceDrafts', direct, call(S, 'recoveryOpen'));
    await db.doc('studentWorkspaceDrafts/910001__a-today-recovery').update({ district: admin.firestore.FieldValue.delete() });
    await watch(10, 'recoveryAnswerDraftStore.js, a later save', 'studentWorkspaceDrafts', direct, call(S, 'recoveryLater'));
    await watch(11, 'askTeacherStore.js, a student\'s question', 'askTeacherQuestions', direct, call(S, 'ask'));
    await watch(12, 'askTeacherStore.js, "On my way"', 'helpAcknowledgements', direct, call(T, 'acknowledge'));
    await watch(14, 'teacherTopicStyle.js', 'teacherPreferences', direct, call(T, 'topicStyle'));
    const [logged] = await watch(16, 'parentContactStore.js, a contact', 'parentContactLogs', direct, call(T, 'contact'));
    if (logged) await watch(17, 'parentContactStore.js, follow-up completed', 'parentContactLogs', direct, call(T, 'contactResolved', { id: logged.id.split('/')[1] }));
    await watch(18, 'studentSupportStore.js', 'studentSupportEvents', direct, call(T, 'support'));
    await watch(19, 'incompleteAssignmentDraftStore.js', 'assignmentAuthoringDrafts', direct, call(T, 'incomplete', { v5 }));
    await watch(20, 'teacherReviewScreenshotStore.js', 'assignmentReviewScreenshots', direct, call(T, 'screenshot'));
    await watch(21, 'pathStore.js, route history', 'pathHistory', direct, call(S, 'history'));
    // A teacher's FIRST review of an assignment is refused by the rules in force, switch or no switch: the save
    // first reads a record that is not there, and the read rule asks who owns it. Shown apart; not a write of the 22.
    const firstReview = await call(T, 'review')();
    const reviewId = `assignmentQuestionReviews/${TEACHER_UID}__a-today`;
    await db.doc(reviewId).set({ ownerUid: TEACHER_UID, ownerEmail: TEACHER, assignmentId: 'a-today', teacherReviewContext: { flags: [] }, createdAt: 'earlier', updatedAt: 'earlier' });
    await watch(22, 'assignmentQuestionReviewStore.js, a teacher\'s later save', 'assignmentQuestionReviews', direct, call(T, 'review'));
    const root = await open(port);
    await stores(root, ROOT);
    await watch(22, 'assignmentQuestionReviewStore.js, the root administrator\'s first save', 'assignmentQuestionReviews', direct, call(root.page, 'review'));
    await root.context.close();
    const foreign = await call(T, 'foreign')();

    // ---- the whole app, on the same signed-in accounts
    const screen = 'the real app, by its buttons';
    const shot = (page, name) => page.screenshot({ path: path.join(HERE, 'shots', `${label}-${name}.png`) });
    const logs = [];
    for (const [who, page] of [['teacher', T], ['student', S]]) {
      page.on('console', (m) => { if (m.type() === 'error') logs.push(`${who}: ${m.text().slice(0, 200)}`); });
      page.on('pageerror', (e) => logs.push(`${who} pageerror: ${e.message}`));
    }
    try {
      await T.goto(`http://127.0.0.1:${port}/app.html`);
      await T.getByRole('heading', { name: 'Live Class', exact: true }).waitFor({ timeout: 60000 });
      await T.getByRole('group', { name: 'Classes in session' }).getByRole('button', { name: 'Algebra II — Period 3', exact: true }).click();
      await S.goto(`http://127.0.0.1:${port}/app.html`);
      const carryOn = S.getByRole('button', { name: 'Continue', exact: true });
      await carryOn.waitFor({ timeout: 60000 });
      await shot(S, 'student'); await shot(T, 'teacher');
      await db.doc(`presence/${STUDENT}`).delete();
      await watch(6, 'App.jsx, the student\'s presence', 'presence', screen, () => carryOn.click(), (d) => d.studentId === STUDENT);
      const name = (await db.doc(`grades/${STUDENT}`).get()).data().displayName;
      // The student's own tile: a box that names the student and has this one button only.
      const ask = 'button[normalize-space()="Ask to Present"]';
      const askToPresent = T.locator('#home-live-class').locator(`xpath=.//${ask}[ancestor::div[count(.//${ask})=1][contains(., "${name}")]]`);
      await askToPresent.first().waitFor({ timeout: 20000 });
      await shot(S, 'student-lesson');
      await watch(15, 'LiveClassMonitor.jsx, "Ask to Present"', 'liveSpotlightRequests', screen, () => askToPresent.click(), (d) => d.studentId === STUDENT);
      await watch(13, 'useStudentSpotlight.js, the frame a student presents', 'liveSpotlightFrames', screen, () => S.getByRole('button', { name: 'Present Now' }).click({ timeout: 20000 }));
      await T.getByRole('tab', { name: /^Walkthrough/ }).click();
      await T.locator('select[aria-label="Lesson to teach"]').selectOption({ label: 'Systems of Equations — Lesson 3: Elimination' });
      await watch(4, 'App.jsx, the Walkthrough as it goes', 'walkthroughSessions', screen, () => T.getByRole('button', { name: 'Teach This Lesson' }).click(), (d) => d.active === true);
      await T.getByText(/LIVE TEACHING/).first().waitFor({ timeout: 15000 });
      await shot(T, 'teaching');
      await T.getByRole('button', { name: /Back to Instructor Dashboard/i }).first().click();
      await T.getByRole('button', { name: 'End Teaching' }).waitFor({ timeout: 15000 });
      await shot(T, 'back');
      // The end is written over the session: the label is taken off first, so the end must bring its own.
      await db.doc(`walkthroughSessions/${staleId}`).update({ district: admin.firestore.FieldValue.delete() });
      await watch(5, 'App.jsx, the end of a Walkthrough', 'walkthroughSessions', screen, () => T.getByRole('button', { name: 'End Teaching' }).click(), (d) => d.active === false);
    } catch (error) {
      rows.push({ number: 0, where: 'the app stopped', collection: '', how: screen, saved: [], district: [], error: String(error.message).slice(0, 500) });
      await shot(T, 'stopped-teacher'); await shot(S, 'stopped-student');
    }
    await teacher.context.close(); await student.context.close();
    return { label, switchOn, foreign, firstReview, rows: rows.sort((a, b) => a.number - b.number), logs: [...new Set(logs)].slice(0, 25) };
  };

  fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
  const servers = [await serve(path.join(HERE, 'dist-on'), 15301), await serve(path.join(HERE, 'dist-off'), 15302)];
  const results = [];
  for (const [label, port] of [['on', 15301], ['off', 15302]]) results.push(await pass(label, port));
  await browser.close(); servers.forEach((s) => s.close());

  let bad = 0;
  for (const result of results) {
    const expected = result.label === 'on' ? DISTRICT : null;
    console.log(`\n=== switch ${result.label} (the build says ${result.switchOn}); another district's label: ${result.foreign.ok ? 'ACCEPTED' : `refused (${result.foreign.error})`}`);
    console.log(`a teacher's first review of an assignment: ${result.firstReview.ok ? 'saved' : `refused (${result.firstReview.error})`}`);
    if (result.switchOn !== (result.label === 'on') || result.foreign.ok) bad += 1;
    for (const row of result.rows) {
      row.pass = !row.error && row.saved.length > 0 && row.district.every((d) => d === expected);
      if (!row.pass) bad += 1;
      console.log(`${row.pass ? 'ok  ' : 'FAIL'} ${String(row.number).padStart(2)} ${row.collection} | ${row.where} | ${row.how} | district ${JSON.stringify(row.district)} | ${row.error || row.saved.join(', ')}`);
    }
    const seen = new Set(result.rows.filter((r) => r.pass).map((r) => r.number));
    const missing = Array.from({ length: 22 }, (_, i) => i + 1).filter((n) => !seen.has(n));
    console.log(`writes proved: ${seen.size} of 22${missing.length ? `; missing ${missing.join(', ')}` : ''}`);
    if (missing.length) bad += 1;
    if (result.logs.length) console.log(`console errors:\n  ${result.logs.join('\n  ')}`);
  }
  console.log('\noff-site hosts refused:', JSON.stringify([...new Set(offsite)]));
  fs.writeFileSync(path.join(HERE, 'results.json'), JSON.stringify(results, null, 1));
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
