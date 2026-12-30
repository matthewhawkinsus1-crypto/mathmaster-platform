/*
 * A SIGNED-IN STUDENT, A SECOND MISS, on the shared sealed rig (8590bdb9345e). A walk, not a test CI runs.
 *   RIG=<the rig's folder> node walk-load-bank.mjs        through the rig's in.sh, after start.sh has ended in "proved"
 */
import { createRequire } from 'node:module'; const { PROJECT } = await import(process.env.RIG+'/where.mjs');
Object.assign(process.env,{GCLOUD_PROJECT:PROJECT,FIRESTORE_EMULATOR_HOST:'127.0.0.1:8382',FIREBASE_AUTH_EMULATOR_HOST:'127.0.0.1:9399'});
const {ADMINISTRATOR}=createRequire(import.meta.url)(process.env.RIG+'/administrator.cjs');
const post=async(u,b,t)=>(await fetch(u,{method:'POST',headers:{'content-type':'application/json',...(t?{authorization:'Bearer '+t}:{})},body:JSON.stringify(b)})).json();
const tok=(await post('http://127.0.0.1:9399/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo',{email:ADMINISTRATOR,password:'emulator-only-password',returnSecureToken:true})).idToken;
const r=await post('http://127.0.0.1:5301/'+PROJECT+'/us-central1/refreshBuiltInCoursePathBank',{data:{}},tok);console.log(JSON.stringify(r).slice(0,600));
