// Exactly where the first administrator (as designed: the role on their staff record and sign-in) stops. Real callables.
import { DA, D, TEACHER, password, db } from './lib.mjs';
const post = async (url, body, token) => (await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) })).json();
const { idToken } = await post('http://127.0.0.1:9399/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo', { email: DA, password, returnSecureToken: true });
const classId = (await db.collection('classes').where('district', '==', D).get()).docs[0].id;
for (const [name, data] of [['resolveSignedInRole', {}], ['listSignInAccess', {}], ['listClasses', {}], ['listAdminAuditLog', {}], ['setTeacherAccess', { email: 'nico.brandt@fernmoor.example', active: true }], ['saveClass', { name: 'Algebra I, Block 4', period: 'Period 4', course: 'algebra1', teacherOfRecord: TEACHER }], ['createStudentAccount', { studentId: '5500199', firstName: 'Edda', lastName: 'Marsh', classId }]]) {
  const { result, error } = await post(`http://127.0.0.1:5301/demo-browser-walk/us-central1/${name}`, { data }, idToken);
  console.log(`${name}: ${error ? `REFUSED ${error.status}: ${error.message}` : `answered ${JSON.stringify(result, (k, v) => (Array.isArray(v) ? `${v.length} item(s)` : v)).slice(0, 260)}`}`);
}
process.exit(0);
