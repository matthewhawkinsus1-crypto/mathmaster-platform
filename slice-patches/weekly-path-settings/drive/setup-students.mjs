import { createRequire } from 'node:module'; import { db, school, browser } from './school.mjs'; const { PROJECT, tree } = await import(`${process.env.RIG}/where.mjs`);
const need = createRequire(`${tree}/functions/package.json`); const { ROOT_ADMIN_EMAIL } = need('./shared/rolePolicyIdentity.cjs');
const post = async (url, body, token) => (await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) })).json();
const token = (await post('http://127.0.0.1:9399/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo', { email: ROOT_ADMIN_EMAIL, password: school.password, returnSecureToken: true })).idToken;
for (const [id, first] of [['9200002', 'Ana'], ['9200003', 'Max'], ['9200004', 'Kit']]) console.log(JSON.stringify(await post(`http://127.0.0.1:5301/${PROJECT}/us-central1/createStudentAccount`, { data: { studentId: id, firstName: first, lastName: 'Example', displayName: `${first} Example`, classId: school.classId2, classPeriod: 'Period 2', teacherEmail: school.teacher } }, token)).slice(0, 120));
await browser.close(); process.exit(0);
