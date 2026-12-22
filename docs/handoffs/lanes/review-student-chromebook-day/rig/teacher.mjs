// The harness's synthetic teacher, as a real account on the Auth emulator, calling the real callables.
import { createRequire } from 'node:module';
import './seed.mjs';
const require = createRequire(new URL('../../../../../functions/package.json', import.meta.url));
const { getAuth } = require('firebase-admin/auth');
const EMAIL = 'teacher@harness.example';
export async function teacherToken() {
  const auth = getAuth();
  await auth.getUserByEmail(EMAIL).catch(() => auth.createUser({ uid: 'harness-teacher-uid', email: EMAIL, emailVerified: true, password: 'harness-pass' }));
  await auth.setCustomUserClaims('harness-teacher-uid', { role: 'teacher' });
  const r = await (await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: EMAIL, password: 'harness-pass', returnSecureToken: true }) })).json();
  return r.idToken;
}
export const callAs = (token) => async (name, data = {}) => {
  const r = await fetch(`http://127.0.0.1:5001/demo-chromebook-day/us-central1/${name}`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify({ data }) });
  const body = await r.json(); if (!r.ok) throw new Error(`${name}: ${body.error?.status} ${body.error?.message}`); return body.result;
};
