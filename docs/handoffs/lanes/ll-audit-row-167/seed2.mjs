// The made-up school of tests/browser/teacherWorkflow, written to the emulator, plus one record for every Action Center row.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const tree = process.env.RIG_TREE, work = process.env.RIG_WORK, P = 'demo-browser-walk';
Object.assign(process.env, { GCLOUD_PROJECT: P, FIRESTORE_EMULATOR_HOST: '127.0.0.1:8382', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9399' });
const need = createRequire(`${tree}/functions/package.json`); const admin = need('firebase-admin'); admin.initializeApp({ projectId: P });
const { Timestamp } = need('firebase-admin/firestore'); const db = admin.firestore();
const { ROOT_ADMIN_EMAIL } = need('./shared/rolePolicyIdentity.cjs'); const password = 'emulator-only-password'; const teacher = 'teacher@harness.example';
const post = async (u, b, t) => (await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json', ...(t ? { authorization: `Bearer ${t}` } : {}) }, body: JSON.stringify(b) })).json();
try { await admin.auth().createUser({ email: teacher, password, emailVerified: true, displayName: 'Harness Teacher' }); } catch (e) { if (!/already/.test(e.message)) throw e; }
const token = (await post('http://127.0.0.1:9399/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo', { email: ROOT_ADMIN_EMAIL, password, returnSecureToken: true })).idToken;
const r = await post(`http://127.0.0.1:5301/${P}/us-central1/setTeacherAccess`, { data: { email: teacher, active: true } }, token); if (r.error) throw new Error(r.error.message);
const { buildTeacherWorkflowFixture } = await import(`${tree}/tests/browser/teacherWorkflow/fixture.js`);
const now = Date.now(), DAY = 864e5; const params = new URLSearchParams('fullClass=1&innerScreens=1&toReview=1');
const F = buildTeacherWorkflowFixture({ now, Timestamp, params });
const pad = (n) => String(n).padStart(2, '0'); const key = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const own = { teacherEmail: teacher, createdByEmail: teacher, authorizedTeacherEmails: [teacher] };
// Long names on two real rows, and one student with no name at all (the id is shown under it).
Object.assign(F['grades/910001'], { firstName: 'Maximiliana-Esperanza', lastName: 'Montgomery-Featherstonehaugh', displayName: 'Maximiliana-Esperanza Montgomery-Featherstonehaugh' });
const p1 = Object.keys(F).filter((k) => k.startsWith('grades/') && F[k].classId === 'c-alg1-p1').map((k) => k.slice(7));
const p3 = Object.keys(F).filter((k) => k.startsWith('grades/') && F[k].classId === 'c-alg2-p3').map((k) => k.slice(7));
const ev = (id, kind, studentId, classId, extra) => { F[`studentSupportEvents/${id}`] = { kind, stage: 'teacherConfirmed', studentId, studentName: null, classId, classPeriod: F[`classes/${classId}`].period, source: 'audit', summary: 'x', createdAt: new Date(now - DAY).toISOString(), ...own, ...extra }; };
// 1 parent follow-up; 2 integrity incident; 3 resolved incident (Completed); 4 dated family contact.
ev('au-follow', 'parentFollowUp', p1[1], 'c-alg1-p1', { dueAt: new Date(now - DAY).toISOString() });
ev('au-incident', 'academicIntegrityIncident', p3[0], 'c-alg2-p3', {});
ev('au-incident2', 'academicIntegrityIncident', p3[3], 'c-alg2-p3', {});
ev('au-done', 'resolved', p3[3], 'c-alg2-p3', { stage: 'resolved', resolvesEventId: 'au-incident2', evidence: { resolvesEventId: 'au-incident2' } });
F['parentContactLogs/au-contact'] = { schemaVersion: 1, recordType: 'contact', parentContactId: null, studentId: p1[2], studentName: '', classId: 'c-alg1-p1', classPeriod: 'Period 1', occurredAt: new Date(now - 3 * DAY).toISOString(), method: 'phone', category: 'other', notes: '', outcome: '', followUpDate: key(now + DAY), ...own, createdAt: new Date(now - 3 * DAY).toISOString() };
// 5 returned after absence, 6 the same with an extension (needs the previous meeting: worked out by the app's own rule).
const { previousActualMeetingDateKey } = await import(`${tree}/src/platform/attendance/classMeetings.js`);
const { SCHOOL_NON_INSTRUCTIONAL_KEYS: off } = await import(`${tree}/src/app/shell/schoolCalendarKeys.js`);
const attend = (sid, classId, dateKey, mark) => ev(`au-att-${sid}-${dateKey}`, 'attendanceHistory', sid, classId, { dateKey, evidence: { dateKey, mark, markedAt: now - 1000 } });
const today = key(now); for (const [sid, cls, n] of [[p1[3], 'c-alg1-p1', 1], [p3[5], 'c-alg2-p3', 2]]) {
  attend(sid, cls, today, 'present'); let at = today;
  for (let i = 0; i < n; i += 1) { at = previousActualMeetingDateKey({ schedule: F['settings/classSchedule'], classPeriod: F[`classes/${cls}`].period, fromDateKey: at, nonInstructionalKeys: off }); attend(sid, cls, at, 'excused'); }
  if (cls === 'c-alg2-p3') { const a = F['assignments/a-yesterday']; a.warmup.instructionDate = at; a.studentOverrides = { [sid]: { extension: { dateKey: key(now + 6 * DAY), reason: 'absence' } } }; }
}
// 7..12 the Discipline Tracker's rows. Three tardies for one student meet the repeat rule (principal report).
const inc = (id, sid, cls, daysAgo, type, form) => { const at = Date.parse(`${schoolDaysEndingOn(key(now), 8).at(-daysAgo)}T16:30:00Z`); F[`disciplineIncidents/${id}`] = { classId: cls, classPeriod: F[`classes/${cls}`].period, classLabel: F[`classes/${cls}`].name, studentId: sid, teacherOfRecord: teacher, type, detail: '', occurredAtMs: at, dateKey: key(at), form, recordedByEmail: teacher, source: 'teacher' }; };
//V
const { VIOLATION_TYPES, schoolDaysEndingOn } = await import(`${tree}/functions/shared/disciplineTracker.mjs`); const types = VIOLATION_TYPES.map((t) => t.id);
inc('au-i1', p3[0], 'c-alg2-p3', 1, types[0], { state: 'failed', reason: 'The form did not accept the student number' });
inc('au-i2', p3[4], 'c-alg2-p3', 2, types[1], { state: 'unknown' });
inc('au-i3', p3[0], 'c-alg2-p3', 2, types[0], { state: 'submitted' }); inc('au-i4', p3[0], 'c-alg2-p3', 5, types[0], { state: 'submitted' });
for (const d of [1, 2, 3]) inc(`au-j${d}`, p1[5], 'c-alg1-p1', d, types[2], { state: 'submitted' });
ev('au-noname', 'parentFollowUp', '910091', 'c-lab-p3', { dueAt: new Date(now + 2 * DAY).toISOString() });
F['settings/disciplineForm'] = { ok: false, problems: ['The question "Campus" is missing from the form.'], checkedAtMs: now - DAY };
const msg = (id, sid, state, reason) => { F[`familyMessages/${id}`] = { kind: 'discipline', messageKey: id, sequence: 1, classId: 'c-alg1-p1', studentId: sid, teacherOfRecord: teacher, dateKey: key(now - DAY), state, reason, queuedAtMs: now - DAY, mode: 'live' }; };
msg('au-m1', p1[0], 'failed', 'no phone number on file'); msg('au-m2', p1[4], 'unknown', null);
const clean = (v) => (v instanceof Timestamp || v === null || typeof v !== 'object' ? v : Array.isArray(v) ? v.map(clean) : Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, clean(x)])));
const entries = Object.entries(F); for (let i = 0; i < entries.length; i += 200) { const w = db.batch(); entries.slice(i, i + 200).forEach(([p, d]) => w.set(db.doc(p), clean(d))); await w.commit(); }
fs.writeFileSync(`${work}/school2.json`, JSON.stringify({ teacher, password, p1, p3: p3.filter((k) => !k.includes('/')), testCycle: Object.keys(F).find((k) => F[k].assessmentPolicy?.mode === 'testCycle').slice(12) })); console.log('seeded', entries.length, 'records'); process.exit(0);
