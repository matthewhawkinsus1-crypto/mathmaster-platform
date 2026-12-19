// src/firebase.js
//
// Firestore, on the app firebaseApp.js made, and the app's other services
// beside it, under the names every caller imports: db, auth, functions, app.
// The sign-in screen imports Auth and Functions from firebaseApp.js instead,
// so this module, and the Firestore SDK with it, loads with App
// (firebaseApp.js says why).
import { onIdTokenChanged } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, where } from 'firebase/firestore';
import { app, auth, functions } from './firebaseApp.js';
import { carryCallerDistrict } from './platform/district/browserCarriesDistrict.js';

// IndexedDB-backed cache makes already-opened assignments and queued writes
// available through short school-Wi-Fi interruptions. Multi-tab coordination
// prevents each MathMaster tab from maintaining a competing persistence owner.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});
export { app, auth, functions };

// THE BROWSER CARRIES ITS DISTRICT (platform/district/browserCarriesDistrict.js).
// Only while its switch is on (the build defines
// globalThis.__BROWSER_CARRIES_DISTRICT__ from BROWSER_CARRIES_DISTRICT,
// vite.config.js): the helper rides on `db`, which every one of the 22 writes
// already holds, so no store imports anything new; and the signed-in user's
// `district` claim is read from their own token as it changes (sign-in,
// refresh, sign-out). It is on as shipped since R3; off, the build drops all of it. The role-wide
// lists ask by the same claim (QUERIES_ASK_BY_DISTRICT, the same module), so
// either switch wires the helpers.
if (globalThis.__BROWSER_CARRIES_DISTRICT__ || globalThis.__QUERIES_ASK_BY_DISTRICT__) carryCallerDistrict(db, auth, onIdTokenChanged, where);
