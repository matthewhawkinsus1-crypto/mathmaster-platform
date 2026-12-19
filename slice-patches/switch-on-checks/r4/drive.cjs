// R4 check driver. Runs INSIDE `firebase emulators:exec` (demo-r4-check; firestore 18180, auth 19199).
const path = require('node:path');
const http = require('node:http');
const fs = require('node:fs');
const WT = '/tmp/claude-0/s/014434138360/scratchpad/wt-r4';
const HERE = __dirname;
const { chromium } = require('playwright');
const admin = require(path.join(WT, 'functions/node_modules/firebase-admin'));
const PROJECT = 'demo-r4-check';
const MODE = process.argv[2] || 'full';
if (process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:18180') throw new Error(`FIRESTORE_EMULATOR_HOST=${process.env.FIRESTORE_EMULATOR_HOST}`);
if (process.env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:19199') throw new Error(`FIREBASE_AUTH_EMULATOR_HOST=${process.env.FIREBASE_AUTH_EMULATOR_HOST}`);
admin.initializeApp({ projectId: PROJECT });
const fdb = admin.firestore();
const D = 'tx-desoto';
const TEACHER = 'teacher@example.test';

// A fake callable backend: only the sign-in and roster callables the app makes; every name is logged.
const callables = [];
const CALLABLE_RESULTS = { resolveSignedInRole: { role: 'teacher' }, listSignInAccess: { students: [] } };
const fakeFunctions = () => new Promise((resolve) => {
  const server = http.createServer((req, res) => {
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
    if (req.method === 'OPTIONS') { res.writeHead(204, cors); res.end(); return; }
    const name = req.url.split('/').pop().split('?')[0];
    callables.push(name);
    res.writeHead(200, { ...cors, 'content-type': 'application/json' });
    res.end(JSON.stringify({ result: CALLABLE_RESULTS[name] || {} }));
  }).listen(15409, '127.0.0.1', () => resolve(server));
});
const serve = (dir, port) => new Promise((resolve) => {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0]);
    let file = path.join(dir, p);
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      if (path.extname(p)) { res.writeHead(404); res.end(); return; }
      file = path.join(dir, 'index.html'); // SPA fallback
    }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  }).listen(port, '127.0.0.1', () => resolve(server));
});

const seedStamped = async () => {
  const b = fdb.batch();
  b.set(fdb.doc('classes/class-1'), { district: D, name: 'Algebra I', period: '1', teacherOfRecord: TEACHER, course: 'algebra1', courseLevel: 'standard', status: 'active' });
  // The root administrators' own classes, so the cross-class Action Center asks for their controls (row 7).
  b.set(fdb.doc('classes/class-root'), { district: D, name: 'Root class', period: '3', teacherOfRecord: 'root@example.test', course: 'algebra1', courseLevel: 'standard', status: 'active' });
  b.set(fdb.doc('classes/class-rootn'), { district: D, name: 'Root-n class', period: '4', teacherOfRecord: 'root-n@example.test', course: 'algebra1', courseLevel: 'standard', status: 'active' });
  b.set(fdb.doc('studentAssignmentOverrides/ov-root-stamped'), { district: D, classId: 'class-root', studentId: 'stu-1', assignmentId: 'a-stamped-1', authorizedTeacherEmails: ['root@example.test'], excused: true });
  b.set(fdb.doc('studentAssignmentOverrides/ov-rootn-stamped'), { district: D, classId: 'class-rootn', studentId: 'stu-1', assignmentId: 'a-stamped-1', authorizedTeacherEmails: ['root-n@example.test'], excused: true });
  for (const id of ['a-stamped-1', 'a-stamped-2']) {
    b.set(fdb.doc(`assignments/${id}`), { district: D, title: id, schemaVersion: 5, assignedClassIds: ['class-1'], assignedClassPeriods: ['1'], dueAt: null, dueDate: null, sections: [], createdAt: new Date() });
  }
  b.set(fdb.doc('grades/stu-1'), { district: D, classId: 'class-1', classPeriod: '1', assignedTeacherEmail: TEACHER, firstName: 'Ana', lastName: 'Stamped', studentName: 'Ana Stamped', gradesByAssignment: {} });
  b.set(fdb.doc('studentAssignmentOverrides/ov-stamped'), { district: D, classId: 'class-1', studentId: 'stu-1', assignmentId: 'a-stamped-1', authorizedTeacherEmails: [TEACHER], excused: true });
  await b.commit();
};
const seedUnstamped = async () => {
  const b = fdb.batch();
  b.set(fdb.doc('studentAssignmentOverrides/ov-root-unstamped'), { classId: 'class-root', studentId: 'stu-unstamped', assignmentId: 'a-stamped-1', authorizedTeacherEmails: ['root@example.test'], excused: true });
  b.set(fdb.doc('studentAssignmentOverrides/ov-rootn-unstamped'), { classId: 'class-rootn', studentId: 'stu-unstamped', assignmentId: 'a-stamped-1', authorizedTeacherEmails: ['root-n@example.test'], excused: true });
  b.set(fdb.doc('classes/class-unstamped'), { name: 'Geometry', period: '2', teacherOfRecord: TEACHER, course: 'geometry', courseLevel: 'standard', status: 'active' });
  b.set(fdb.doc('assignments/a-unstamped'), { title: 'a-unstamped', schemaVersion: 5, assignedClassIds: ['class-1'], assignedClassPeriods: ['1'], dueAt: null, dueDate: null, sections: [], createdAt: new Date() });
  b.set(fdb.doc('grades/stu-unstamped'), { classId: 'class-1', classPeriod: '1', assignedTeacherEmail: TEACHER, firstName: 'Ben', lastName: 'Unstamped', studentName: 'Ben Unstamped', gradesByAssignment: {} });
  b.set(fdb.doc('studentAssignmentOverrides/ov-unstamped'), { classId: 'class-1', studentId: 'stu-unstamped', assignmentId: 'a-stamped-1', authorizedTeacherEmails: [TEACHER], excused: true });
  await b.commit();
};

(async () => {
  const auth = admin.auth();
  const mk = async (email, claims) => { const u = await auth.createUser({ email, password: 'pw-123456', emailVerified: true }); await auth.setCustomUserClaims(u.uid, claims); return { email, uid: u.uid, claims }; };
  const callers = {
    teacher: await mk(TEACHER, { role: 'teacher', district: D }),
    root: await mk('root@example.test', { role: 'teacher', admin: true, rootAdmin: true, district: D }),
    student: await mk('stu-1@example.test', { role: 'student', studentId: 'stu-1', district: D }),
    'teacher-noclaim': await mk('teacher-n@example.test', { role: 'teacher' }),
    'root-noclaim': await mk('root-n@example.test', { role: 'teacher', admin: true, rootAdmin: true }),
    'student-noclaim': await mk('stu-n@example.test', { role: 'student', studentId: 'stu-1' }),
  };
  await seedStamped();
  const fns = await fakeFunctions();
  const servers = { r4: await serve(path.join(HERE, 'dist-r4'), 15401), r3: await serve(path.join(HERE, 'dist-r3'), 15402) };
  const ports = { r4: 15401, r3: 15402 };
  const browser = await chromium.launch();
  const offsite = new Set();
  const runs = [];
  const run = async (phase, build, who) => {
    const context = await browser.newContext();
    await context.route('**/*', (route) => {
      const u = new URL(route.request().url());
      if (['127.0.0.1', 'localhost'].includes(u.hostname)) return route.continue();
      offsite.add(u.origin); return route.abort();
    });
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
    page.on('pageerror', (e) => errors.push(`pageerror ${e.message.slice(0, 240)}`));
    const callStart = callables.length;
    await page.goto(`http://127.0.0.1:${ports[build]}/`);
    await page.waitForFunction(() => window.r4Ready === true, null, { timeout: 30000 });
    const c = callers[who];
    await page.evaluate(([e, p]) => window.r4.signIn(e, p), [c.email, 'pw-123456']);
    await page.waitForTimeout(7000);
    // The Action Center: a full-student-data tab (the grades list, row 5) and a cross-class tab (the
    // students' controls for the classes taught, row 7). Opened by its own nav control, as a teacher does.
    let gradesTab = null;
    if (who.startsWith('root') || who.startsWith('teacher')) {
      gradesTab = await page.evaluate(() => {
        const el = [...document.querySelectorAll('button, a, [role=tab]')].find((b) => /Action Center\s*$/i.test((b.textContent || '').trim()));
        if (el) { el.click(); return 'opened Action Center'; }
        return 'no Action Center control found';
      });
      await page.waitForTimeout(5000);
    }
    const builders = await page.evaluate((args) => window.r4.builders(args), { classId: who === 'root' ? 'class-root' : who === 'root-noclaim' ? 'class-rootn' : 'class-1', row8ClassId: 'class-1', isRootAdmin: who.startsWith('root'), email: c.email, skipRow7: who.startsWith('student') });
    const state = await page.evaluate(() => ({ log: window.__r4log || [], t: window.__r4t, switches: window.r4.switches, text: document.body.innerText.slice(0, 300) }));
    await context.close();
    runs.push({ phase, build, who, gradesTab, builders, ...state, callables: callables.slice(callStart), errors });
    console.log(`ran ${phase} ${build} ${who}: ${state.log.length} reads, ${errors.length} console errors`);
  };

  const plan = MODE === 'explore'
    ? [['A', 'r4', 'teacher'], ['A', 'r4', 'root'], ['A', 'r4', 'student']]
    : null;
  if (plan) { for (const p of plan) await run(...p); }
  else {
    for (const build of ['r3', 'r4']) for (const who of ['teacher', 'root', 'student']) await run('A', build, who);
    await seedUnstamped();
    for (const build of ['r3', 'r4']) for (const who of ['teacher', 'root', 'student']) await run('B', build, who);
    for (const who of ['teacher-noclaim', 'root-noclaim', 'student-noclaim']) await run('B', 'r4', who);
  }
  await browser.close();
  Object.values(servers).forEach((s) => s.close()); fns.close();
  fs.writeFileSync(path.join(HERE, `runs-${MODE}.json`), JSON.stringify({ runs, offsite: [...offsite] }, null, 1));
  console.log('offsite blocked:', [...offsite]);
})().catch((e) => { console.error(e); process.exit(1); });
