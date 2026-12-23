// The invented school: an administrator, a teacher with one class, a visitor nobody added, two students.
// Every name, address and number here is made up; the administrator's address is read from the app's own policy.
import './localOnly.cjs'; // first: this process reaches this machine only
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../../../../..');
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8180'; process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099'; process.env.GCLOUD_PROJECT = 'demo-first-hour';
const need = createRequire(`${root}/functions/package.json`);
need('firebase-admin/app').initializeApp({ projectId: 'demo-first-hour' });
const auth = need('firebase-admin/auth').getAuth();
const { ROOT_ADMIN_EMAIL } = need('./shared/rolePolicyIdentity.cjs');
const PASSWORD = 'emulator-only-password';
const post = async (url, body, token) => (await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) })).json();
const account = (email, extra = {}) => auth.createUser({ email, password: PASSWORD, emailVerified: true, ...extra }).catch(() => auth.getUserByEmail(email));
const token = async (email) => (await post('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo', { email, password: PASSWORD, returnSecureToken: true })).idToken;
const call = async (name, data, as) => { const { result, error } = await post(`http://127.0.0.1:5001/demo-first-hour/us-central1/${name}`, { data }, as); if (error) throw new Error(`${name}: ${error.message}`); return result; };

const teacher = 'pat.newton@school.example';
await account(ROOT_ADMIN_EMAIL); await account(teacher, { displayName: 'Pat Newton' }); await account('visitor@other-district.example', { displayName: 'Vic Visitor' });
await call('resolveSignedInRole', {}, await token(ROOT_ADMIN_EMAIL));
const admin = await token(ROOT_ADMIN_EMAIL);
await call('setTeacherAccess', { email: teacher, active: true }, admin);
const { classId } = await call('saveClass', { name: 'Algebra I — 3rd Period', period: 'Period 3', course: 'algebra1', teacherOfRecord: teacher }, admin);
for (const [studentId, firstName, lastName] of [['910001', 'Ada', 'Reed'], ['910002', 'Ben', 'Stone']]) await call('createStudentAccount', { studentId, firstName, lastName, displayName: `${firstName} ${lastName}`, classId, classPeriod: 'Period 3', teacherEmail: teacher }, admin);
const { code } = await call('issueClassJoinCode', { classId }, admin);
fs.writeFileSync('/tmp/local-rig-school.json', JSON.stringify({ teacher, password: PASSWORD, classCode: code, studentId: '910001' }));
console.log('school ready');
process.exit(0);
