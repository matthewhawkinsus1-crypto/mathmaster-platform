/*
 * Stands in for src/firebase.js AND src/firebaseApp.js in the real-rules
 * harness ONLY (tests/browser/realRules/).
 *
 * The other harnesses give the app no sign-in at all (firebaseEmulator.js:
 * `auth = null`, rules that allow everything) or fake every Firebase module
 * (teacherWorkflow/). This one gives it the real SDKs, each pointed at an
 * emulator: Auth at the Auth emulator, Firestore at the Firestore emulator
 * holding the repository's own firestore.rules, and Functions at the harness's
 * own page address, which the dev server passes on to the real callables
 * hosted beside it (vite.config.mjs there). So a sign-in is a real token, and
 * every read is decided by the rules a student's browser meets.
 *
 * Where the emulators are comes from the dev server (a build-time constant):
 * a `demo-` project id, which the Firebase tools never take to a real project,
 * on this machine. Anything else and this module refuses to load.
 */
import { initializeApp, getApps, getApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, onIdTokenChanged, signInWithCustomToken } from 'firebase/auth';
import { connectFunctionsEmulator, getFunctions, httpsCallable } from 'firebase/functions';
import {
  collection, connectFirestoreEmulator, doc, getDoc, getDocs, initializeFirestore, persistentLocalCache,
  persistentMultipleTabManager, query, where,
} from 'firebase/firestore';
import { carryCallerDistrict } from '../../../src/platform/district/browserCarriesDistrict.js';

const place = globalThis.__REAL_RULES_HARNESS__ || {};
const LOCAL = /^(127\.0\.0\.1|localhost):\d+$/;
if (!String(place.project || '').startsWith('demo-')) throw new Error('The real-rules harness runs only under a demo- project id.');
for (const name of ['firestore', 'auth']) {
  if (!LOCAL.test(String(place[name] || ''))) throw new Error(`The real-rules harness needs the ${name} emulator on this machine.`);
}
if (!LOCAL.test(window.location.host)) throw new Error('The real-rules harness is served from this machine only.');

const app = getApps().length ? getApp() : initializeApp({ projectId: place.project, apiKey: 'emulator-only' });

export const auth = getAuth(app);
connectAuthEmulator(auth, `http://${place.auth}`, { disableWarnings: true });

// The app asks for a callable at {host}/{project}/us-central1/{name}. The host
// is this page's own: the dev server hands those paths to the callables.
export const functions = getFunctions(app);
connectFunctionsEmulator(functions, window.location.hostname, Number(window.location.port));

// The cache the app really runs on (src/firebase.js).
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});
const [firestoreHost, firestorePort] = place.firestore.split(':');
connectFirestoreEmulator(db, firestoreHost, Number(firestorePort));
export { app };

// As src/firebase.js ends, with the switches as the dev server defines them: as shipped, unless it was asked otherwise.
if (globalThis.__BROWSER_CARRIES_DISTRICT__ || globalThis.__QUERIES_ASK_BY_DISTRICT__) carryCallerDistrict(db, auth, onIdTokenChanged, where);

/*
 * WHAT THE RULES ANSWER THIS BROWSER, asked with the app's own Firestore and
 * the token the sign-in left it. A journey uses it to show which rules are
 * loaded: an answer the permissive harness rules would never give.
 */
const answer = (promise, read) => promise.then(read, (error) => ({ refused: String(error?.code || error) }));
window.__realRulesProbe = Object.freeze({
  signedInAs: () => auth.currentUser?.uid || null,
  // Another student signed in over whoever is, with no signed-out moment between: what
  // this page is given when they sign in elsewhere in the browser. The real sign-in callable.
  signInOver: async ({ studentId, passcode }) => {
    const { data } = await httpsCallable(functions, 'studentSignIn')({ studentId, passcode });
    await signInWithCustomToken(auth, data.token);
    return auth.currentUser.uid;
  },
  // The SDK asks the account whether this sign-in still stands, as it does when a page opens. The live service also
  // answers so at the next token refresh, within the hour; the Auth emulator does not.
  askWhetherSignInStands: () => auth.currentUser?.reload().then(() => 'stands', (error) => String(error?.code)),
  readOne: (path) => answer(getDoc(doc(db, path)), (snapshot) => ({ exists: snapshot.exists() })),
  listAll: (name) => answer(getDocs(collection(db, name)), (snapshot) => ({ ids: snapshot.docs.map((entry) => entry.id).sort() })),
  listLessonsOfClass: (classId) => answer(
    getDocs(query(collection(db, 'assignments'), where('assignedClassIds', 'array-contains', classId))),
    (snapshot) => ({ ids: snapshot.docs.map((entry) => entry.id).sort() }),
  ),
});
