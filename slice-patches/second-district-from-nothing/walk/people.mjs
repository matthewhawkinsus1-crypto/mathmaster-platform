// A teacher's first day (both views), a student's first sign-in and a coordinator's look, in the new district.
// The student and the coordinator do not wait for the teacher: the class code is made first, through the real callable.
import { browserOf, walker, db, admin, account, password, DA, TEACHER, D } from './lib.mjs';
const post = async (url, body, token) => (await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) })).json();
const signIn = async (email) => (await post('http://127.0.0.1:9399/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo', { email, password, returnSecureToken: true })).idToken;
const call = async (name, data, token) => { const { result, error } = await post(`http://127.0.0.1:5301/demo-browser-walk/us-central1/${name}`, { data }, token); if (error) throw new Error(`${name}: ${error.message}`); return result; };
const klass = (await db.collection('classes').where('district', '==', D).get()).docs[0];
await call('resolveSignedInRole', {}, await signIn(TEACHER));
const { code } = await call('issueClassJoinCode', { classId: klass.id }, await signIn(TEACHER));
const only = new RegExp(process.argv[2] || '.');
const b = await browserOf();
const NAV = { usual: ['Assignments', 'Library', 'Classes', 'Students', 'Weekly Path', 'Curriculum Pacing', 'Action Center', 'Attendance History', 'Parent Contacts', 'Grades', 'Grade Export', 'TEKS & Mastery', 'Analytics', 'Secure Exams', 'Live Challenge', 'Path Simulator', 'Class & Bell Schedule', 'Student Access'] };
const nav = (p, name) => p.locator('nav, aside').getByRole('button', { name: new RegExp(`${name.replace(/[&]/g, '\\$&')}$`) }).first().click();
const usual = async (part, places) => {
  const w = await walker(b, `c-teacher-usual-${part}`); const { p, step, must } = w;
  await must('Home', () => w.staff(TEACHER));
  for (const place of places) await step(place, async () => { await nav(p, place); await p.waitForTimeout(1500); }, 'main');
  await w.done();
};
const fresh = async () => {
  const w = await walker(b, 'd-teacher-new-view'); const { p, step, must, press } = w;
  await must('Home', () => w.staff(TEACHER));
  await must('the new view', async () => { await press('Try the new teacher view'); await p.waitForTimeout(2500); });
  const places = await p.locator('nav button, nav a').allInnerTexts(); w.out(`PLACES: ${places.map((t) => t.replace(/\s+/g, ' ')).join(' / ')}`);
  for (const place of [...new Set(places.map((t) => t.split('\n').pop().trim()))].filter((t) => /^[A-Z][\w &’']+$/.test(t))) await step(place, async () => { await nav(p, place); await p.waitForTimeout(1200); }, 'main');
  await w.done();
};
const student = async () => {
  const w = await walker(b, 'e-student'); const { p, step, must, press, role } = w;
  await must('the sign-in page', w.open);
  await step('first time here', async () => { await role(/student/i); await press('First time here?'); });
  await must('in, with the class code', async () => {
    await p.locator('input[name=studentId]').fill('5500101'); await p.locator('input[name=passcode]').fill('4826'); await p.locator('input[name=classCode]').fill(code.toLowerCase()); await p.locator('input[name=confirmPasscode]').fill('4826');
    await p.locator('.mm-login__submit').click(); await w.inside(); await p.waitForTimeout(2000);
  });
  const places = (await p.locator('nav button, nav a, header button').allInnerTexts()).map((t) => t.split('\n').pop().trim()).filter((t) => /^[A-Z]/.test(t) && !/Log Out|Skip/i.test(t)); w.out(`PLACES: ${places.join(' / ')}`);
  for (const place of [...new Set(places)]) await step(place, async () => { await p.getByRole('button', { name: new RegExp(place.replace(/[.*+?()&]/g, '\\$&')) }).first().click(); await p.waitForTimeout(1500); });
  await w.done();
};
const coordinator = async () => {
  // As the design has it today: a coordinator is the district's administrator, who teaches nothing.
  const w = await walker(b, 'f-coordinator'); const { p, step, must } = w;
  await must('Home', () => w.staff(DA));
  for (const place of ['Students', 'Grades', 'TEKS & Mastery', 'Analytics', 'Classes', 'Parent Contacts', 'Demo Experience']) await step(place, async () => { await nav(p, place); await p.waitForTimeout(1200); }, 'main');
  await w.done();
};
const half = Math.ceil(NAV.usual.length / 2);
const walks = { usual1: () => usual(1, NAV.usual.slice(0, half)), usual2: () => usual(2, NAV.usual.slice(half)), fresh, student, coordinator };
for (const r of await Promise.allSettled(Object.entries(walks).filter(([k]) => only.test(k)).map(([, go]) => go()))) if (r.reason) console.log(r.reason.message);
await b.close(); process.exit(0);
