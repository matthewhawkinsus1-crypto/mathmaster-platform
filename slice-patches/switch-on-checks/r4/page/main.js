// R4 check entry: the REAL src/firebase.js (its real carryCallerDistrict wiring), connected to the
// emulator before anything is read, then the REAL app (src/main.jsx). Plus the real builders for rows 7/8.
import { connectFirestoreEmulator, getDocs } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { db } from '../../wt-r4/src/firebase.js';
import { auth } from '../firebaseAppEmulator.js';
import { teacherClassControlsQuery } from '../../wt-r4/src/platform/teacher/teacherClassControls.js';
import { studentClassAssignmentsQuery } from '../../wt-r4/src/platform/assignments/studentAssignmentScope.js';
import { describe } from '../firestoreRecorder.js';

connectFirestoreEmulator(db, '127.0.0.1', 18180);

const T = (window.__r4t = { readyCalls: [], token: [] });
if (typeof db.callerDistrictReady === 'function') {
  const orig = db.callerDistrictReady;
  db.callerDistrictReady = () => {
    const entry = { start: Math.round(performance.now()) };
    T.readyCalls.push(entry);
    return orig().then(() => { entry.end = Math.round(performance.now()); entry.where = db.callerDistrictWhere().length; entry.field = db.callerDistrictField(); });
  };
}
window.r4 = {
  switches: { browser: globalThis.__BROWSER_CARRIES_DISTRICT__ === true, queries: globalThis.__QUERIES_ASK_BY_DISTRICT__ === true },
  async signIn(email, password) {
    T.signInAt = Math.round(performance.now());
    await signInWithEmailAndPassword(auth, email, password);
    T.signedInAt = Math.round(performance.now());
  },
  // Rows 7 and 8 through their real builders, read once (after the token is read, as the app does).
  async builders({ classId, row8ClassId, isRootAdmin, email, skipRow7 }) {
    if (typeof db.callerDistrictReady === 'function') await db.callerDistrictReady();
    const run = async (label, q) => { try { const s = await getDocs(q); return { label, what: describe(q), ids: s.docs.map((d) => d.id).sort() }; } catch (e) { return { label, what: describe(q), error: e?.code || String(e) }; } };
    const out = [];
    if (!skipRow7) out.push(await run('row7 teacherClassControlsQuery', teacherClassControlsQuery(db, { isRootAdmin, email, classIds: [classId] })));
    out.push(await run('row8 studentClassAssignmentsQuery', studentClassAssignmentsQuery(db, row8ClassId)));
    return out;
  },
};
window.r4Ready = true;
import('../../wt-r4/src/main.jsx');
