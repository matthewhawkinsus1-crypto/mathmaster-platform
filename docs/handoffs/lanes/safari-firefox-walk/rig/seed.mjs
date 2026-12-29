// The made-up school, made the way an administrator makes one: through the app's own server functions (the first-hour
// lane's idea). The emulators are emptied first. Every name and number is invented; the administrator's address is
// read from the app's own policy, where it still names one, and never printed. Writes $RIG_WORK/school.json.
import fs from 'node:fs'; import { createRequire } from 'node:module';
import { PROJECT, tree, work } from './where.mjs';
Object.assign(process.env, { GCLOUD_PROJECT: PROJECT, FIRESTORE_EMULATOR_HOST: '127.0.0.1:8382', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9399' });
const need = createRequire(`${tree}/functions/package.json`); const admin = need('firebase-admin'); admin.initializeApp({ projectId: PROJECT });
for (const url of [`http://127.0.0.1:8382/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, `http://127.0.0.1:9399/emulator/v1/projects/${PROJECT}/accounts`]) { const r = await fetch(url, { method: 'DELETE' }); if (!r.ok) throw new Error(`could not empty the emulator: ${r.status}`); }
// An older checkout names the administrator's address; from #974 on there is only its fingerprint, and the rig's emulators know a made-up one (administrator.cjs).
const ROOT_ADMIN_EMAIL = need('./shared/rolePolicyIdentity.cjs').ROOT_ADMIN_EMAIL || createRequire(import.meta.url)('./administrator.cjs').ADMINISTRATOR; const password = 'emulator-only-password'; const teacher = 'pat.sample@school.example';
const post = async (url, body, token) => (await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) })).json();
const signIn = async (email) => (await post('http://127.0.0.1:9399/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo', { email, password, returnSecureToken: true })).idToken;
const call = async (name, data, token) => { const { result, error } = await post(`http://127.0.0.1:5301/${PROJECT}/us-central1/${name}`, { data }, token); if (error) throw new Error(`${name}: ${error.message}`); return result; };
for (const [email, displayName] of [[ROOT_ADMIN_EMAIL, 'Administrator'], [teacher, 'Pat Sample']]) await admin.auth().createUser({ email, password, emailVerified: true, displayName });
await call('resolveSignedInRole', {}, await signIn(ROOT_ADMIN_EMAIL)); const token = await signIn(ROOT_ADMIN_EMAIL);
await call('setTeacherAccess', { email: teacher, active: true }, token);
const { classId } = await call('saveClass', { name: 'Algebra I, Period 1', period: 'Period 1', course: 'algebra1', teacherOfRecord: teacher }, token);
for (const n of [1, 2, 3]) for (const w of ['1366', '1024', '390']) await call('createStudentAccount', { studentId: `91${n}${w.padStart(4, "0")}`, firstName: 'Sam', lastName: 'Example', displayName: 'Sam Example', classId, classPeriod: 'Period 1', teacherEmail: teacher }, token);
const { code } = await call('issueClassJoinCode', { classId }, token);
fs.writeFileSync(`${work}/school.json`, JSON.stringify({ teacher, password, classCode: code })); console.log('the made-up school is ready: 1 teacher, 1 class, 9 students'); process.exit(0);
