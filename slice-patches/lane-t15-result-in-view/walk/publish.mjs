// Publishes the built-in course bank with the app's own administrator function, makes an Algebra II class and made-up
// students, and finds students whose first My Math Path question is one of the wanted families.
import fs from 'node:fs'; import { createRequire } from 'node:module';
const RIG=process.env.RIG_DIR; const { PROJECT, tree, work } = await import(`${RIG}/where.mjs`);
Object.assign(process.env, { GCLOUD_PROJECT: PROJECT, FIRESTORE_EMULATOR_HOST: '127.0.0.1:8382', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9399' });
const need = createRequire(`${tree}/functions/package.json`); const admin = need('firebase-admin'); admin.initializeApp({ projectId: PROJECT }); const db=admin.firestore();
const ROOT = need('./shared/rolePolicyIdentity.cjs').ROOT_ADMIN_EMAIL || createRequire(`${RIG}/x.js`)('./administrator.cjs').ADMINISTRATOR; const password='emulator-only-password', teacher='pat.sample@school.example';
const post = async (url, body, token) => (await fetch(url, { method:'POST', headers:{'content-type':'application/json',...(token?{authorization:`Bearer ${token}`}:{})}, body:JSON.stringify(body)})).json();
const signIn = async (email) => (await post('http://127.0.0.1:9399/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo',{email,password,returnSecureToken:true})).idToken;
const call = async (name,data,token)=>{const {result,error}=await post(`http://127.0.0.1:5301/${PROJECT}/us-central1/${name}`,{data},token); if(error) throw new Error(`${name}: ${error.message}`); return result;};
const token = await signIn(ROOT);
const r = await call('refreshBuiltInCoursePathBank',{},token); console.log('published', JSON.stringify({phase:r.phase,accepted:r.accepted,rejected:r.rejected?.length,release:r.release}));
const {FIRST_TWELVE:F,READ_BY_HAND:H}=await import(`${process.env.HINTS}`);
const bank=JSON.parse(fs.readFileSync(`${tree}/seed/pathQuestionBank/algebra2_pathQuestionBank_seed.json`)).documents;
const col = db.collection('pathQuestionBank'); let same=0; for(const d of bank){const s=await col.doc(d.id).get(); if(s.exists&&JSON.stringify(s.data().supportHints)===JSON.stringify(d.supportHints)&&s.data().familyVersion===d.familyVersion)same++;} console.log('Algebra II families in the emulator with the new hints and version:',same,'of',bank.length);
const {classId}=await call('saveClass',{name:'Algebra II, Period 2',period:'Period 2',course:'algebra2',teacherOfRecord:teacher},token);
const {code}=await call('issueClassJoinCode',{classId},token);
fs.writeFileSync(`${work}/walk.json`,JSON.stringify({classId,code}));
console.log('class ready'); process.exit(0);
