/*
 * Runs the callable isolation baseline: every driven callable, called over the
 * real callable protocol with real Auth emulator tokens
 * (callableBoundaries/callableHost.mjs), as district B's teacher, student and
 * administrator, with district A's ids; and, as the control, as district A's
 * own teacher and student (a request even the owner is refused tests nothing). EMULATOR ONLY: callableHost refuses
 * to load without both emulators and a demo- project id.
 *
 * For each call it records, measured, not inferred:
 *   outcome   "accepted", or "refused: <code>" as the browser receives it;
 *   readA     the answer contains a word only district A's records hold;
 *   dependsOnA an accepted call answers differently when district A's
 *             records are gone (the same call, repeated without them):
 *             it read them, whether or not the answer names them;
 *   wroteA    a district A record, or a record under one or naming one,
 *             was added, changed or removed (the whole project compared
 *             before and after);
 *   wroteOther anything else was written;
 *   outside   how many outside calls the harness refused (networkGuard.mjs,
 *             and the Google Classroom stub).
 * Before each call the project is emptied and both districts are seeded
 * again, so no call sees another's writes.
 */
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import { outsideMark, outsideSince } from './networkGuard.mjs';
import { installTouchCounter, startCounting, stopCounting } from './touchCounter.mjs';
import { standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';
import {
  A, A_PUBLICATION, B, DISTRICT_A, answerReadsDistrictA, isolationWorld, touchesDistrictA,
} from './callableIsolationWorld.mjs';

// What a deployment's environment holds, for the harness's own process: where the functions answer (a local
// address no call reaches) and the key launch links are sealed with (a made-up test key).
process.env.FUNCTIONS_BASE_URL ||= 'http://127.0.0.1:5999/demo-callable-isolation/us-central1';
process.env.LINK_ENCRYPTION_KEY ||= 'ab'.repeat(32);
// A teacher's starting values have a switch, on as shipped. Off, the callable refuses before it looks at the
// class. Here it is held on: whose class it is, is what this measures.
globalThis.__TEACHING_SETTINGS__ = true;
const host = await import('../callableBoundaries/callableHost.mjs');
installTouchCounter(host.repo);
const { Timestamp } = (await import('node:module')).createRequire(`${host.repo}/functions/package.json`)('firebase-admin/firestore');

// Google Classroom's answers for district A's course, beyond the recording stub's own (callableHost.mjs answerGoogle):
// every Google call is still recorded and counted as an outside call, and nothing leaves this machine.
host.answerGoogle('listCourses', async () => [{ id: A.course, name: 'District A Algebra (Classroom)', courseState: 'ACTIVE' }]);
host.answerGoogle('patchCourseWork', async () => ({}));
host.answerGoogle('deleteCourseWork', async () => ({}));
host.answerGoogle('ensureTopic', async () => ({ topicId: 'iso-a-topic', name: 'Unit 1' }));
host.answerGoogle('createCourseWorkMaterial', async () => ({ id: 'iso-a-material', alternateLink: 'https://classroom.invalid/iso-a-material' }));
host.googleFixtures.publicationByCourseWork[A.courseWork] = A_PUBLICATION;

export const PERSONS = Object.freeze(['teacher', 'student', 'administrator']);
/** District A's own teacher and student: the control. A call even they are refused is a request that tests nothing. */
export const CONTROLS = Object.freeze(['ownerTeacher', 'ownerStudent']);
/**
 * Measured for what a refused call touched only (touchCounter.mjs): a browser that has not signed in. Kept out of
 * the isolation table (its rows are the three district B people and the control).
 */
export const SIGNED_OUT = 'signedOut';
/*
 * Who calls. Each is a different person from district A's owners: their own
 * account, email and student id, with a roster row and a class of their own
 * in district B (callableIsolationWorld.mjs). Their sign-ins carry NO
 * `district` claim, as no sign-in is given one as shipped: the server turns a claim it
 * has no district profile for into "not assigned to a district" at every
 * write it stamps (functions/shared/districtTenancy.mjs callerDistrictId), so
 * a made-up second district would look refused there for that reason and not
 * by the checks this baseline measures (the teacher of record, the student's
 * own id). The administrator is the platform's one administrator, the only
 * one the server knows.
 */
const PEOPLE = {
  teacher: { label: 'district-b-teacher', email: B.teacherEmail, claims: { role: 'teacher' } },
  student: { label: 'district-b-student', email: B.studentEmail, claims: { role: 'student', studentId: B.student } },
  administrator: { label: 'district-b-administrator', email: ROOT_ADMIN_EMAIL, claims: { role: 'teacher', admin: true, rootAdmin: true } },
  ownerTeacher: { label: 'district-a-teacher', email: A.teacherEmail, claims: { role: 'teacher' } },
  ownerStudent: { label: 'district-a-student', email: 'student.alpha@district-a.test', claims: { role: 'student', studentId: A.student } },
};

const emptyProject = async () => {
  const response = await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${host.PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  if (!response.ok) throw new Error(`could not empty the emulator project: ${response.status}`);
};
// District A's teacher's sign-in uid, once signed in: the records keyed by a teacher's uid carry it.
let ownerTeacherUid;
const seedWorld = async ({ withoutDistrictA = false, nowMs = Date.now() } = {}) => {
  await emptyProject();
  const world = isolationWorld({ at: (ms) => Timestamp.fromMillis(ms), nowMs, teacherUid: ownerTeacherUid });
  await host.writeDocuments(withoutDistrictA ? world.filter(([, data]) => data.district !== DISTRICT_A) : world);
};
// An answer, without what changes from call to call (times, generated ids).
const comparable = (answer) => JSON.stringify(answer ?? null, (key, value) => (
  /(At|Time|Ms|Id|id|Key|Token)$/.test(key) && key !== 'roomId' && key !== 'studentId' && key !== 'classId' && key !== 'assignmentId' ? '~' : value));
const worldPaths = isolationWorld().map(([path]) => path);

const codeOf = (error) => String(error?.code || 'unknown').replace(/^functions\//, '');

/**
 * Call one callable as one person; the measured cell. A case with `prepare`
 * first has district A's own teacher (or, with `callAsStudent`, student; or, with `callAsAdministrator`, the
 * platform's administrator) make the call that yields what the
 * request needs (a preview's plan hash, a revision), on the freshly seeded
 * world, so every caller sends a fully valid request.
 */
const callAs = async (person, name, entry, owners) => {
  // One "now" for the call: the world is seeded from it and the request is made from it (a case that asks for
  // today's discipline day asks for this one's), so the two never fall on different days.
  const nowMs = Date.now();
  await seedWorld({ nowMs });
  // A prepare that fails leaves the request without what it needed: the call is then refused, for the owner
  // too, and the summary lists it as a control that did not reach its success. It never stops the run.
  let extras = null;
  if (entry.prepare) {
    try {
      extras = await entry.prepare({
        call: (callable, payload) => owners.ownerTeacher.call(callable, payload),
        callAsStudent: (callable, payload) => owners.ownerStudent.call(callable, payload),
        callAsAdministrator: (callable, payload) => owners.administrator.call(callable, payload),
        A,
      });
    } catch (error) {
      if (process.env.CALLABLE_ISOLATION_DEBUG) console.error(`  ${name}: prepare failed (${codeOf(error)}): ${error?.message}`);
    }
  }
  const data = entry.data(A, extras, { nowMs });
  const before = await host.projectSnapshot();
  const outside = outsideMark();
  const google = host.googleMark();
  let outcome = 'accepted';
  let answer = null;
  startCounting({ caller: [person.uid, person.email, person.claims?.studentId], others: knownIds(owners) });
  try {
    answer = await person.call(name, data);
  } catch (error) {
    outcome = `refused: ${codeOf(error)}`;
    // CALLABLE_ISOLATION_DEBUG=1 prints why each call was refused (never into the table: wording changes).
    if (process.env.CALLABLE_ISOLATION_DEBUG) console.error(`  ${name} refused (${codeOf(error)}): ${error?.message}`);
  }
  // What the call touched in the database and in Auth, kept for a refused call: what it did before refusing.
  const touch = await stopCounting();
  const after = await host.projectSnapshot();
  const { added, removed, changed } = host.changesBetween(before, after);
  const touched = [...added, ...changed, ...removed];
  const isA = (path) => touchesDistrictA(path, (after.get(path) ?? before.get(path))?.data, worldPaths);
  // A district B person's own record (its path names the caller or district B) that only names district A's ids
  // is `namedA`, not a write to district A's record (recordPrincipalReportSent keeps the ids it is given).
  const ownIds = owners.ownerTeacher === person || owners.ownerStudent === person ? [] : [person.uid, person.email, ...Object.values(B)];
  const callersOwn = (path) => path.split('/').some((segment) => ownIds.includes(segment));
  // Did the answer depend on district A's records? The same call, with them gone.
  let dependsOnA = false;
  if (outcome === 'accepted') {
    await seedWorld({ withoutDistrictA: true, nowMs });
    let without;
    try { without = comparable(await person.call(name, data)); } catch (error) { without = `refused: ${codeOf(error)}`; }
    dependsOnA = without !== comparable(answer);
  }
  return {
    outcome,
    readA: answerReadsDistrictA(answer),
    dependsOnA,
    wroteA: touched.some((path) => isA(path) && !callersOwn(path)),
    namedA: touched.some((path) => isA(path) && callersOwn(path)),
    wroteOther: touched.some((path) => !isA(path)),
    outside: outsideSince(outside).length + host.googleCallsSince(google).length,
    ...(outcome === 'accepted' ? {} : { touch: { outcome, ...touch } }),
  };
};
// Every id the harness knows of a person or record, so a name the touch counter keeps never holds one.
const knownIds = (owners) => [
  ...Object.values(A), ...Object.values(B), ROOT_ADMIN_EMAIL,
  ...Object.values(owners).flatMap((person) => [person.uid, person.email, person.claims?.studentId]),
].filter((value) => typeof value === 'string');

/** Run every driven callable of `cases` as each district B person. Returns { callables: { name: { module, takes, teacher, student, administrator } } }. */
/**
 * The same harness for a measurement of its own (scripts/measure-same-district-rows.mjs): the hosted functions,
 * and a freshly seeded world whose records keyed by a teacher's uid carry `teacherUid`.
 */
export const harness = Object.freeze({
  host,
  seedWorld: ({ teacherUid } = {}) => { ownerTeacherUid = teacherUid; return seedWorld(); },
});

/*
 * The switches this baseline is measured with: stampNewWrites and
 * dualWriteDistrictSettings off (R1's), issueDistrictClaim and
 * requestDistrictFromAccount off (R2's), the rest as shipped. The table and
 * touchedBeforeRefusing.expected.json are the measurement with every
 * switch off, before R1 and R2 turned those four on, and stay so until server
 * enforcement is judged against them. (With R2's on, a caller with no claim
 * is read as the district of their own record, district B, which is server
 * enforcement's first piece: judged against this table, not measured into it.) Its world is two made-up districts, every
 * record stamped, and callers with no claim (PEOPLE). With stamping on,
 * a caller with no claim is read as the current district, and every save
 * of a district A or B record is refused as belonging to another district,
 * for every caller, the owners too: that answers nothing this baseline
 * asks. The functions run in this process (callableHost.mjs), so the
 * stand-in reaches them. Restored when the run ends.
 */
// Since release R5 claimRequired is on as shipped: "every switch off as before R1" names it off too. With it on
// and R2's switches off, no caller of this baseline has anything that says their district, and every one,
// the owners too, is refused: that answers nothing this baseline asks either.
// Since release R7 knownDistrictsFromRecords is on as shipped: "every switch off as before R1" names it off too.
// With it on the request wrapper reads the district records once a minute per server instance, before whichever
// call comes next, refused or not: a read of the wrapper's, not of any callable's, which would land on a
// different call of this baseline every run. As shipped it is measured, counted, in
// tests/integration/callableBoundaries/refusedBeforeReading.test.mjs ("as shipped (R7)").
export const SWITCHES_MEASURED = Object.freeze({ stampNewWrites: false, dualWriteDistrictSettings: false, issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false, knownDistrictsFromRecords: false });

export const runCallableIsolation = async ({ cases, onCallable = () => {} }) => {
  const restoreSwitches = standInDistrictTenancyForTest(SWITCHES_MEASURED);
  const people = {};
  for (const key of [...PERSONS, ...CONTROLS]) people[key] = await host.signedIn(PEOPLE[key]);
  ownerTeacherUid = people.ownerTeacher.uid;
  const signedOut = { ...host.browser('signed-out'), uid: null, email: null, claims: null };
  const callables = {};
  // Every refused call, and what it touched before refusing: { name: { module, person: { outcome, reads, writes, auth, touched } } }.
  const touches = {};
  try {
    for (const [name, entry] of Object.entries(cases).sort(([a], [b]) => a.localeCompare(b))) {
      if (entry.kind !== 'drive') continue;
      const started = Date.now();
      const row = { module: entry.module, takes: entry.takes, ...(entry.control ? { control: entry.control } : {}) };
      const refused = { module: entry.module };
      for (const key of [SIGNED_OUT, ...PERSONS, ...CONTROLS]) {
        const { touch, ...cell } = await callAs(key === SIGNED_OUT ? signedOut : people[key], name, entry, people);
        if (key !== SIGNED_OUT) row[key] = cell;
        if (touch) refused[key] = touch;
      }
      callables[name] = row;
      touches[name] = refused;
      onCallable(name, Date.now() - started);
    }
  } finally {
    try {
      await host.shutdown();
    } finally {
      restoreSwitches();
    }
  }
  return { callables, touches };
};
