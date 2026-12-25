import fs from 'node:fs'; import { createRequire } from 'node:module';
const { PROJECT, tree, work } = await import(`${process.env.RIG}/where.mjs`);
Object.assign(process.env, { GCLOUD_PROJECT: PROJECT, FIRESTORE_EMULATOR_HOST: '127.0.0.1:8382', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9399' });
const need = createRequire(`${tree}/functions/package.json`); const admin = need('firebase-admin'); admin.initializeApp({ projectId: PROJECT });
const ROOT_ADMIN_EMAIL = need('./shared/rolePolicyIdentity.cjs').ROOT_ADMIN_EMAIL || createRequire(import.meta.url)(`${process.env.RIG}/administrator.cjs`).ADMINISTRATOR; const password = 'emulator-only-password'; const teacher = 'pat.sample@school.example';
const post = async (url, body, token) => (await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) })).json();
const signIn = async (email) => (await post('http://127.0.0.1:9399/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo', { email, password, returnSecureToken: true })).idToken;
const call = async (name, data, token) => { const { result, error } = await post(`http://127.0.0.1:5301/${PROJECT}/us-central1/${name}`, { data }, token); if (error) throw new Error(`${name}: ${error.message}`); return result; };
const token = await signIn(ROOT_ADMIN_EMAIL); const school = JSON.parse(fs.readFileSync(`${work}/school.json`));
const bank = await call('initializeStarterPathQuestionBank', {}, token); console.log('bank', JSON.stringify(bank).slice(0, 300));
if (!school.classId2) { const { classId } = await call('saveClass', { name: 'Algebra I, Period 2', period: 'Period 2', course: 'algebra1', teacherOfRecord: teacher }, token); await call('createStudentAccount', { studentId: '9200001', firstName: 'Lee', lastName: 'Example', displayName: 'Lee Example', classId, classPeriod: 'Period 2', teacherEmail: teacher }, token); const { code } = await call('issueClassJoinCode', { classId }, token); Object.assign(school, { classId2: classId, classCode2: code }); fs.writeFileSync(`${work}/school.json`, JSON.stringify(school)); }
console.log('classes', (await admin.firestore().collection('classes').get()).docs.map((d) => [d.id, d.data().period, d.data().name].join(' ')));
process.exit(0);
