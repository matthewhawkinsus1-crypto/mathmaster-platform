// WHAT THE SEVEN TRIGGERS DO WITH A RECORD'S OWN `district`, AGAINST REAL FIRESTORE.
//
// HOW TO RUN: npm run test:record-district:emulator
//
// withRecordDistrict (functions/lib/districtRequest.js) runs each document trigger as a request of the
// district the record itself names. A browser can write that field on some records (grades, assignments),
// so the value is not to be trusted (the lead's order of 2026-12-12; the design is in
// docs/handoffs/lanes/export-purge.md). This suite runs each of the eight real triggers on a record whose
// `district` is
//
//   (i)   absent,
//   (ii)  a value that is not a known district ("nowhere-district"),
//   (iii) a known district that is not the record's (district B, stood in),
//
// with the switches off (stamping, the settings dual write and R2's two switches stood in off: the world before
// R1), as R1 shipped it (stamping and the settings dual write on, the request's district off), as shipped (R2:
// issueDistrictClaim and the request's district on as well), and with the request's district and stamping on,
// and pins, per case, the district the request ran as, the trigger's error, and
// every record it wrote with the district each carries after. The world is district A's isolation world
// (the current district).

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { AsyncResource } from 'node:async_hooks';
import Module, { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD, standInDistrictProfilesForTest } from '../../../functions/shared/districtTenancy.mjs';
import { standInClaimNotRequired, standInOver } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured). Every switch a case here
// stands in is stood in over that (standInOver), so "as shipped" in this file is as release R2 shipped.
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();
import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from '../../../functions/shared/districtProfileData.mjs';
import { seedEmulator } from '../../../scripts/lib/districtTestFixture.mjs';
import { A as ISO, B as ISO_B, isolationWorld } from '../callableIsolation/callableIsolationWorld.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-record-district';
const HOST = process.env.FIRESTORE_EMULATOR_HOST;
assert.ok(HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST, 'This test runs only inside the Firestore and Auth emulators (npm run test:record-district:emulator).');
assert.match(PROJECT, /^demo-/);

const A = CURRENT_DISTRICT_ID;
const B = 'rehearsal-b';
const UNKNOWN = 'nowhere-district';
standInDistrictProfilesForTest({ [B]: { ...DISTRICT_PROFILE_DATA[A], name: 'Rehearsal District B', shortName: 'Rehearsal B' } });

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const outsideAnyRequest = AsyncResource.bind((fn) => fn());

/* --- Google Classroom: a recording stub; every other network call refused ---------------------- */

const network = [];
const classroomPath = functionsRequire.resolve('./lib/classroom.js');
const realClassroom = functionsRequire('./lib/classroom.js');
const classroomModule = new Module(classroomPath);
classroomModule.filename = classroomPath;
classroomModule.loaded = true;
classroomModule.exports = new Proxy(realClassroom, {
  get: (target, key) => (typeof target[key] === 'function' ? async () => { network.push(`classroom.${String(key)}`); return {}; } : target[key]),
});
functionsRequire.cache[classroomPath] = classroomModule;
const fetchEmulator = globalThis.fetch;
globalThis.fetch = async (url) => { throw new Error(`network refused in this suite: ${new URL(String(url)).host}`); };

/* --- The trigger wrapper, observed: the district each request ran as --------------------------- */

const requestPath = functionsRequire.resolve('./lib/districtRequest.js');
const realRequest = functionsRequire('./lib/districtRequest.js');
let observed = null;
const standIn = new Module(requestPath);
standIn.filename = requestPath;
standIn.loaded = true;
standIn.exports = {
  ...realRequest,
  withRecordDistrict: (name, handler) => realRequest.withRecordDistrict(name, async function observedTrigger(...args) {
    if (observed) observed.ranAs = realRequest.currentDistrictRequest()?.district ?? null;
    return handler.apply(this, args);
  }),
};
functionsRequire.cache[requestPath] = standIn;

const { standInActiveRecordIdsForTest } = functionsRequire('./lib/oneKnownDistrict.js');
const fns = functionsRequire('./index.js');
const sectionEntry = functionsRequire('./classroomSectionEntry.js').cloudFunctions;
const { initializeApp } = functionsRequire('firebase-admin/app');
const { FieldValue, getFirestore } = functionsRequire('firebase-admin/firestore');
const testApp = initializeApp({ projectId: PROJECT }, 'record-district-test');
const db = getFirestore(testApp);
const { publicationDocumentId } = functionsRequire('./lib/publication.js');

/* --- The world, and what a trigger changed ----------------------------------------------------- */

const documentsUnder = async (collections, into) => {
  for (const collection of collections) {
    // eslint-disable-next-line no-await-in-loop
    const refs = await collection.listDocuments();
    // eslint-disable-next-line no-await-in-loop
    const snapshots = refs.length ? await db.getAll(...refs) : [];
    for (const snapshot of snapshots) {
      if (snapshot.exists) into.set(snapshot.ref.path, snapshot.data());
      // eslint-disable-next-line no-await-in-loop
      await documentsUnder(await snapshot.ref.listCollections(), into);
    }
  }
  return into;
};
const everyDocument = () => outsideAnyRequest(async () => documentsUnder(await db.listCollections(), new Map()));
const named = (value) => (value === A ? 'A' : value === B ? 'B' : value === UNKNOWN ? 'unknown' : value === A.toUpperCase() ? 'A in capitals' : value ?? 'none');
const changedBetween = (was, now) => [...new Set([...was.keys(), ...now.keys()])]
  .filter((where) => JSON.stringify(was.get(where)) !== JSON.stringify(now.get(where))).sort()
  .map((where) => `${!was.has(where) ? 'created' : !now.has(where) ? 'deleted' : 'changed'} ${where.replace(/iso-a/g, '{p}').replace(/\b[0-9a-f]{32,}\b/g, '{id}')} (${named(now.get(where)?.[DISTRICT_FIELD])})`);

const clearEmulator = async () => {
  const response = await fetchEmulator(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.equal(response.ok, true);
};
const seedWorld = async (nowMs) => {
  const records = {};
  for (const [where, data] of isolationWorld({ nowMs })) {
    if (where.includes('iso-b') || where.includes('district-b')) continue;
    records[where] = Object.hasOwn(data, DISTRICT_FIELD) ? { ...data, [DISTRICT_FIELD]: A } : data;
  }
  // A's posts with grade passback on (both columns), as the jobs suite sets them.
  const wholeLink = publicationDocumentId(ISO.classroomAssignment, ISO.course);
  records[`classroomLinks/${wholeLink}`] = { ...records[`classroomLinks/${wholeLink}`], gradePassbackEnabled: true };
  records[`classroomLinks/${ISO.sectionLink}`] = { ...records[`classroomLinks/${ISO.sectionLink}`], sectionGradePassbackEnabled: true };
  await seedEmulator(db, records, { project: PROJECT });
};

/** A snapshot as a trigger's event carries it, of a record that is not (or no longer) in the database. */
const heldSnapshot = (where, data) => ({ exists: data !== null, id: where.split('/').pop(), ref: db.doc(where), data: () => (data === null ? undefined : structuredClone(data)) });
const withDistrict = (data, value) => {
  const { [DISTRICT_FIELD]: _left, ...rest } = data;
  return value === undefined ? rest : { ...rest, [DISTRICT_FIELD]: value };
};

/* --- The eight triggers, each on a record of the case's district -------------------------------- */

const gradePath = `grades/${ISO.student}`;
const assignmentPath = `assignments/${ISO.classroomAssignment}`;
const presencePath = `presence/${ISO.student}`;
const evidencePath = `grades/${ISO.student}/evidenceEvents/record-district-evidence`;

/** A grade write the two Classroom grade triggers answer: a release signal for A's posted assignment. */
const gradeEvent = async (value, nowMs) => {
  const ref = db.doc(gradePath);
  const was = (await ref.get()).data();
  const next = withDistrict({ ...was, classroomReleaseSignals: { [ISO.classroomAssignment]: { requestedAt: new Date(nowMs).toISOString(), reason: 'manual', source: 'record-district-suite' } } }, value);
  await ref.set(next);
  // The record had the case's district before the write too (a record never stamped has none either side).
  return { params: { studentId: ISO.student }, data: { before: heldSnapshot(gradePath, withDistrict(was, value)), after: await ref.get() } };
};
/** An assignment write: its title changed, and its district the case's. */
const assignmentEvent = async (value) => {
  const ref = db.doc(assignmentPath);
  const was = (await ref.get()).data();
  await ref.set(withDistrict({ ...was, title: `${was.title} (edited)` }, value));
  return { params: { assignmentId: ISO.classroomAssignment }, data: { before: heldSnapshot(assignmentPath, withDistrict(was, value)), after: await ref.get() } };
};
/** A piece of evidence the server records for A's student. */
const evidenceEvent = async (value, nowMs) => {
  const ref = db.doc(evidencePath);
  await ref.set(withDistrict({ studentId: ISO.student, assignmentId: ISO.assignment, kind: 'answer', correct: true, alignmentKey: 'texas:A.2A', recordedAtMs: nowMs, [DISTRICT_FIELD]: null }, value));
  return { params: { studentId: ISO.student, eventId: 'record-district-evidence' }, data: await ref.get() };
};
/** A's student's presence, deleted (the tab closed). */
const presenceEvent = async (value, nowMs) => {
  const data = withDistrict({ studentId: ISO.student, classId: ISO.class, assignmentId: ISO.assignment, startedAt: nowMs - 600_000, updatedAt: nowMs - 60_000 }, value);
  return { params: { studentId: ISO.student }, data: heldSnapshot(presencePath, data) };
};

const TRIGGERS = Object.freeze({
  syncGradeToClassroom: { fn: () => fns.syncGradeToClassroom, event: gradeEvent },
  syncSectionGradeToClassroom: { fn: () => sectionEntry.syncSectionGradeToClassroom, event: gradeEvent },
  queueReleasedAssessmentGrades: { fn: () => fns.queueReleasedAssessmentGrades, event: assignmentEvent },
  absorbSharedStudentControls: { fn: () => fns.absorbSharedStudentControls, event: assignmentEvent },
  expediteCheckpointsOnSectionClose: { fn: () => fns.expediteCheckpointsOnSectionClose, event: assignmentEvent },
  countReleasedResults: { fn: () => fns.countReleasedResults, event: assignmentEvent },
  writeLessonRules: { fn: () => fns.writeLessonRules, event: assignmentEvent },
  updateMyMathPathMasteryFromEvidence: { fn: () => fns.updateMyMathPathMasteryFromEvidence, event: evidenceEvent },
  archiveStudentPresenceSession: { fn: () => fns.archiveStudentPresenceSession, event: presenceEvent },
});
// (ii) twice: a value no district has, and the current district's id in other letters (Firestore's equality is exact).
const CASES = Object.freeze({ absent: undefined, unknown: UNKNOWN, misCased: A.toUpperCase(), otherKnown: B });
// switchesOff: every switch off, as the platform was before R1, stood in so its answers stay pinned.
// asR1Shipped: the switches as R1 shipped them (stampNewWrites and dualWriteDistrictSettings on), R2's two stood in off.
// asShipped: the switches as this checkout ships them (R2: issueDistrictClaim and requestDistrictFromAccount on as well).
const SWITCHES_OFF = Object.freeze({ stampNewWrites: false, dualWriteDistrictSettings: false, issueDistrictClaim: false, requestDistrictFromAccount: false });
const AS_R1_SHIPPED = Object.freeze({ issueDistrictClaim: false, requestDistrictFromAccount: false });
const MODES = Object.freeze({ switchesOff: SWITCHES_OFF, asR1Shipped: AS_R1_SHIPPED, asShipped: null, requestDistrictOn: { requestDistrictFromAccount: true, stampNewWrites: true } });

const runCase = async (name, value, switches) => {
  await clearEmulator();
  const nowMs = Date.now();
  await seedWorld(nowMs);
  const event = await TRIGGERS[name].event(value, nowMs);
  const was = await everyDocument();
  network.length = 0;
  observed = { ranAs: undefined };
  const restore = standInOver(switches);
  let error = null;
  try {
    await TRIGGERS[name].fn().run(event);
  } catch (caught) {
    error = String(caught?.message ?? caught).slice(0, 70);
  } finally {
    restore();
  }
  const ranAs = observed.ranAs;
  observed = null;
  return { ranAs: ranAs === undefined ? 'not run' : named(ranAs), error, wrote: changedBetween(was, await everyDocument()), network: network.length };
};

const RESULTS = {};
before(async () => {
  for (const name of Object.keys(TRIGGERS)) {
    RESULTS[name] = {};
    for (const [mode, switches] of Object.entries(MODES)) {
      RESULTS[name][mode] = {};
      // eslint-disable-next-line no-await-in-loop
      for (const [label, value] of Object.entries(CASES)) RESULTS[name][mode][label] = await runCase(name, value, switches);
    }
  }
  if (process.env.PRINT_RECORD_DISTRICT) {
    const fs = await import('node:fs');
    fs.writeFileSync(process.env.PRINT_RECORD_DISTRICT, JSON.stringify(RESULTS, null, 2));
  }
});
after(() => { globalThis.fetch = fetchEmulator; });

test('the nine triggers wrapped by withRecordDistrict are the nine this suite runs', () => {
  const wrapped = Object.keys(TRIGGERS).sort();
  assert.equal(wrapped.length, 9);
  for (const name of wrapped) assert.equal(typeof TRIGGERS[name].fn()?.run, 'function', `${name} is a deployed trigger`);
});

test('with the switches off, and as R1 shipped it, a record\'s own district changes nothing: every case runs as the current district', () => {
  for (const [name, modes] of Object.entries(RESULTS)) {
    for (const mode of ['switchesOff', 'asR1Shipped']) {
      const { absent, unknown, misCased, otherKnown } = modes[mode];
      for (const [label, outcome] of Object.entries({ unknown, misCased, otherKnown })) {
        assert.equal(outcome.error, absent.error, `${name}, ${mode}, ${label}: the same answer as a record with none`);
        assert.deepEqual(outcome.wrote.map((entry) => entry.replace(/ \([^)]*\)$/, '')), absent.wrote.map((entry) => entry.replace(/ \([^)]*\)$/, '')), `${name}, ${mode}, ${label}: the same writes`);
      }
    }
  }
});

/*
 * WHAT EACH TRIGGER DOES (2026-12-12; with the request's district on, a record naming no known active
 * district is refused since step 2: the trigger logs and does not run; a grade or an assignment naming a
 * district its class (an assignment: its classes and the teachers it names, K2) does not, since step 4; an unstamped grade or assignment
 * stamped from that record by syncGradeToClassroom and absorbSharedStudentControls, since step 5). Per trigger, per mode, per case: the district the request
 * ran as, the trigger's error, and what it wrote (each record's district after). In this world the grade and
 * assignment events end before any write (no roster link or Classroom sign-in is seeded): what they show is
 * the district each request is decided as. The presence archive writes, and shows the stamp following it.
 */
const OUTCOMES = {
  syncGradeToClassroom: {
    switchesOff: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "unknown", error: null, wrote: [] },
      misCased: { ranAs: "A in capitals", error: null, wrote: [] },
      otherKnown: { ranAs: "B", error: null, wrote: [] },
    },
    requestDistrictOn: {
      absent: { ranAs: "A", error: null, wrote: ["changed grades/{p}-student (A)"] },
      unknown: { ranAs: "not run", error: null, wrote: [] },
      misCased: { ranAs: "not run", error: null, wrote: [] },
      otherKnown: { ranAs: "not run", error: null, wrote: [] },
    },
  },
  syncSectionGradeToClassroom: {
    switchesOff: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "unknown", error: null, wrote: [] },
      misCased: { ranAs: "A in capitals", error: null, wrote: [] },
      otherKnown: { ranAs: "B", error: null, wrote: [] },
    },
    requestDistrictOn: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "not run", error: null, wrote: [] },
      misCased: { ranAs: "not run", error: null, wrote: [] },
      otherKnown: { ranAs: "not run", error: null, wrote: [] },
    },
  },
  queueReleasedAssessmentGrades: {
    switchesOff: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "unknown", error: null, wrote: [] },
      misCased: { ranAs: "A in capitals", error: null, wrote: [] },
      otherKnown: { ranAs: "B", error: null, wrote: [] },
    },
    requestDistrictOn: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "not run", error: null, wrote: [] },
      misCased: { ranAs: "not run", error: null, wrote: [] },
      otherKnown: { ranAs: "not run", error: null, wrote: [] },
    },
  },
  absorbSharedStudentControls: {
    switchesOff: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "unknown", error: null, wrote: [] },
      misCased: { ranAs: "A in capitals", error: null, wrote: [] },
      otherKnown: { ranAs: "B", error: null, wrote: [] },
    },
    requestDistrictOn: {
      absent: { ranAs: "A", error: null, wrote: ["changed assignments/{p}-classroom-assignment (A)"] },
      unknown: { ranAs: "not run", error: null, wrote: [] },
      misCased: { ranAs: "not run", error: null, wrote: [] },
      otherKnown: { ranAs: "not run", error: null, wrote: [] },
    },
  },
  expediteCheckpointsOnSectionClose: {
    switchesOff: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "unknown", error: null, wrote: [] },
      misCased: { ranAs: "A in capitals", error: null, wrote: [] },
      otherKnown: { ranAs: "B", error: null, wrote: [] },
    },
    requestDistrictOn: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "not run", error: null, wrote: [] },
      misCased: { ranAs: "not run", error: null, wrote: [] },
      otherKnown: { ranAs: "not run", error: null, wrote: [] },
    },
  },
  countReleasedResults: {
    switchesOff: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "unknown", error: null, wrote: [] },
      misCased: { ranAs: "A in capitals", error: null, wrote: [] },
      otherKnown: { ranAs: "B", error: null, wrote: [] },
    },
    requestDistrictOn: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "not run", error: null, wrote: [] },
      misCased: { ranAs: "not run", error: null, wrote: [] },
      otherKnown: { ranAs: "not run", error: null, wrote: [] },
    },
  },
  writeLessonRules: {
    switchesOff: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "unknown", error: null, wrote: [] },
      misCased: { ranAs: "A in capitals", error: null, wrote: [] },
      otherKnown: { ranAs: "B", error: null, wrote: [] },
    },
    requestDistrictOn: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "not run", error: null, wrote: [] },
      misCased: { ranAs: "not run", error: null, wrote: [] },
      otherKnown: { ranAs: "not run", error: null, wrote: [] },
    },
  },
  updateMyMathPathMasteryFromEvidence: {
    switchesOff: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "unknown", error: null, wrote: [] },
      misCased: { ranAs: "A in capitals", error: null, wrote: [] },
      otherKnown: { ranAs: "B", error: null, wrote: [] },
    },
    requestDistrictOn: {
      absent: { ranAs: "A", error: null, wrote: [] },
      unknown: { ranAs: "not run", error: null, wrote: [] },
      misCased: { ranAs: "not run", error: null, wrote: [] },
      otherKnown: { ranAs: "B", error: null, wrote: [] },
    },
  },
  archiveStudentPresenceSession: {
    switchesOff: {
      absent: { ranAs: "A", error: null, wrote: ["created studentSessionSummaries/{id} (none)"] },
      unknown: { ranAs: "unknown", error: null, wrote: ["created studentSessionSummaries/{id} (none)"] },
      misCased: { ranAs: "A in capitals", error: null, wrote: ["created studentSessionSummaries/{id} (none)"] },
      otherKnown: { ranAs: "B", error: null, wrote: ["created studentSessionSummaries/{id} (none)"] },
    },
    requestDistrictOn: {
      absent: { ranAs: "A", error: null, wrote: ["created studentSessionSummaries/{id} (A)"] },
      unknown: { ranAs: "not run", error: null, wrote: [] },
      misCased: { ranAs: "not run", error: null, wrote: [] },
      otherKnown: { ranAs: "B", error: null, wrote: ["created studentSessionSummaries/{id} (B)"] },
    },
  },
};

test('what each trigger does with a record of no district, an unknown one, or another known district, pinned', () => {
  for (const [name, modes] of Object.entries(OUTCOMES)) {
    for (const [mode, cases] of Object.entries(modes)) {
      for (const [label, expected] of Object.entries(cases)) {
        const { ranAs, error, wrote } = RESULTS[name][mode][label];
        assert.deepEqual({ ranAs, error, wrote }, expected, `${name}, ${mode}, ${label}`);
      }
    }
  }
});

/*
 * AS R1 SHIPPED IT (stampNewWrites and dualWriteDistrictSettings on, the request's district off). Every trigger
 * answers as with the switches off, but for the presence archive: its session summary is now stamped, and
 * with the current district (A), the caller having no district claim, whatever district the record names and
 * the request ran as. With one district every record names A or none, so A is that record's district.
 */
const AS_SHIPPED_DIFFERS = {
  archiveStudentPresenceSession: {
    absent: { ranAs: "A", error: null, wrote: ["created studentSessionSummaries/{id} (A)"] },
    unknown: { ranAs: "unknown", error: null, wrote: ["created studentSessionSummaries/{id} (A)"] },
    misCased: { ranAs: "A in capitals", error: null, wrote: ["created studentSessionSummaries/{id} (A)"] },
    otherKnown: { ranAs: "B", error: null, wrote: ["created studentSessionSummaries/{id} (A)"] },
  },
};

test('as R1 shipped it, each trigger answers as with the switches off, but the presence archive stamps its summary with the current district', () => {
  for (const [name, modes] of Object.entries(RESULTS)) {
    for (const label of Object.keys(CASES)) {
      const { ranAs, error, wrote } = modes.asR1Shipped[label];
      const expected = AS_SHIPPED_DIFFERS[name]?.[label] ?? OUTCOMES[name].switchesOff[label];
      assert.deepEqual({ ranAs, error, wrote }, expected, `${name}, asR1Shipped, ${label}`);
    }
  }
  for (const [name, cases] of Object.entries(AS_SHIPPED_DIFFERS)) {
    for (const [label, expected] of Object.entries(cases)) assert.notDeepEqual(expected, OUTCOMES[name].switchesOff[label], `${name}, ${label}: listed only where it differs`);
  }
});

/*
 * AS SHIPPED (R2: issueDistrictClaim and requestDistrictFromAccount on, with R1's two). Every trigger answers
 * exactly as with the request's district and stamping on (pinned above): a record naming no known active
 * district is not run, a grade or an assignment runs as its class's district and an unstamped one is stamped
 * from it, and the evidence and presence triggers run as a known district the record names.
 */
test('as shipped (R2), each trigger answers exactly as with the request\'s district and stamping on', () => {
  for (const [name, modes] of Object.entries(RESULTS)) {
    for (const label of Object.keys(CASES)) {
      const { ranAs, error, wrote } = modes.asShipped[label];
      assert.deepEqual({ ranAs, error, wrote }, OUTCOMES[name].requestDistrictOn[label], `${name}, asShipped, ${label}`);
    }
  }
});

/*
 * AN UNSTAMPED GRADE OR ASSIGNMENT, STAMPED FROM ITS ANCHOR (the lead's point 4, step 5). With stamping and
 * the request's district on, syncGradeToClassroom stamps an unstamped grade with its class's district, and
 * absorbSharedStudentControls an unstamped assignment with its classes' (K2: and every teacher it names must
 * agree). The stamp's own write fires the
 * triggers again: they then do nothing new. A stamp that appeared meanwhile is never overwritten.
 */
const ON = MODES.requestDistrictOn;
const runWith = async (switches, fn, event) => {
  const restore = standInOver(switches);
  observed = { ranAs: undefined };
  try {
    await fn.run(event);
  } finally {
    restore();
    observed = null;
  }
};

for (const [name, path, eventOf, others] of [
  ['syncGradeToClassroom', gradePath, gradeEvent, ['syncSectionGradeToClassroom']],
  ['absorbSharedStudentControls', assignmentPath, assignmentEvent, ['queueReleasedAssessmentGrades', 'expediteCheckpointsOnSectionClose', 'countReleasedResults']],
]) {
  test(`${name}: an unstamped record is stamped once from its anchor, and the stamp's own write does nothing new`, async () => {
    await clearEmulator();
    const nowMs = Date.now();
    await seedWorld(nowMs);
    const event = await eventOf(undefined, nowMs);
    await runWith(ON, TRIGGERS[name].fn(), event);
    const stamped = await db.doc(path).get();
    assert.equal(stamped.get(DISTRICT_FIELD), A, 'stamped with its anchor\'s district');
    // The stamp's write wakes every trigger on the record again: none does anything new.
    const refire = { params: event.params, data: { before: heldSnapshot(path, event.data.after.data()), after: stamped } };
    const was = await everyDocument();
    network.length = 0;
    for (const trigger of [name, ...others]) {
      // eslint-disable-next-line no-await-in-loop
      await runWith(ON, TRIGGERS[trigger].fn(), refire);
    }
    assert.deepEqual(changedBetween(was, await everyDocument()), [], 'no write: no second stamp, no loop');
    assert.equal(network.length, 0, 'no call to Classroom');
    // With the switches off, and as R1 shipped it (stamping on, the request's district off): nothing is stamped.
    await db.doc(path).update({ [DISTRICT_FIELD]: FieldValue.delete() });
    await runWith(SWITCHES_OFF, TRIGGERS[name].fn(), await eventOf(undefined, nowMs));
    assert.equal((await db.doc(path).get()).get(DISTRICT_FIELD), undefined, 'switches off: no stamp');
    await runWith(AS_R1_SHIPPED, TRIGGERS[name].fn(), await eventOf(undefined, nowMs));
    assert.equal((await db.doc(path).get()).get(DISTRICT_FIELD), undefined, 'as R1 shipped it: no stamp');
    // As shipped (R2: the request's district on as well): stamped from its anchor, as with the two switches on.
    await runWith(null, TRIGGERS[name].fn(), await eventOf(undefined, nowMs));
    assert.equal((await db.doc(path).get()).get(DISTRICT_FIELD), A, 'as shipped (R2): stamped with its anchor\'s district');
  });

  test(`${name}: a stamp that appeared since the event is never overwritten`, async () => {
    await clearEmulator();
    const nowMs = Date.now();
    await seedWorld(nowMs);
    const event = await eventOf(undefined, nowMs);
    // Meanwhile another write stamped the record (the event still shows it unstamped).
    await db.doc(path).update({ [DISTRICT_FIELD]: B });
    await runWith(ON, TRIGGERS[name].fn(), event);
    assert.equal((await db.doc(path).get()).get(DISTRICT_FIELD), B, 'the stamp written meanwhile is kept');
  });
}

/*
 * K2 (the bot review of #791): an assignment as the browser's publish writes it names its classes and no owner
 * (src/app/teacher/workspaceAssignmentActions.js; tests/platform/districtRequest.test.mjs pins that). With the
 * request's district on, each of its four triggers runs as its classes' district, and
 * absorbSharedStudentControls stamps it with that district. Before K2 each was refused: its only anchor was
 * the owner's staff record. With its classes in two districts, each is refused and nothing is stamped.
 */
const ranAsWith = async (switches, fn, event) => {
  const restore = standInOver(switches);
  observed = { ranAs: undefined };
  try {
    await fn.run(event).catch(() => {});
    return observed.ranAs;
  } finally {
    restore();
    observed = null;
  }
};
test('K2: a published assignment (its classes, no owner) runs as its classes\' district on each of its triggers, and is stamped from them; in two districts\' classes, refused', async () => {
  await clearEmulator();
  const nowMs = Date.now();
  await seedWorld(nowMs);
  const ref = db.doc(assignmentPath);
  const { ownerEmail: _owner, teacherEmail: _teacher, [DISTRICT_FIELD]: _district, ...published } = (await ref.get()).data();
  assert.deepEqual(published.assignedClassIds, [ISO.class]);
  const triggers = {
    queueReleasedAssessmentGrades: TRIGGERS.queueReleasedAssessmentGrades.fn(),
    expediteCheckpointsOnSectionClose: TRIGGERS.expediteCheckpointsOnSectionClose.fn(),
    countReleasedResults: TRIGGERS.countReleasedResults.fn(),
    writeLessonRules: TRIGGERS.writeLessonRules.fn(),
    shadowAssignmentKeys: fns.shadowAssignmentKeys ?? functionsRequire('./entry.js').shadowAssignmentKeys,
    absorbSharedStudentControls: TRIGGERS.absorbSharedStudentControls.fn(),
  };
  for (const [name, fn] of Object.entries(triggers)) {
    // eslint-disable-next-line no-await-in-loop
    await ref.set(published);
    // eslint-disable-next-line no-await-in-loop
    assert.equal(await ranAsWith(ON, fn, await assignmentEvent(undefined)), A, `${name} ran as its classes' district`);
  }
  assert.equal((await ref.get()).get(DISTRICT_FIELD), A, 'absorbSharedStudentControls stamped it with its classes\' district');
  // Its classes in two districts: every trigger refused, nothing stamped.
  await db.doc('classes/k2-other-district').set({ name: 'Another district\'s class', [DISTRICT_FIELD]: B });
  const split = { ...published, assignedClassIds: [ISO.class, 'k2-other-district'] };
  for (const [name, fn] of Object.entries(triggers)) {
    // eslint-disable-next-line no-await-in-loop
    await ref.set(split);
    // eslint-disable-next-line no-await-in-loop
    assert.equal(await ranAsWith(ON, fn, await assignmentEvent(undefined)), undefined, `${name} refused`);
  }
  assert.equal((await ref.get()).get(DISTRICT_FIELD), undefined, 'nothing stamped');
});

/*
 * K2, the audit's case: a teacher named on an assignment by uid is its Auth account's email's staff record,
 * read from Auth itself (no stand-in). Each named by uid on an assignment in A's class: an enabled account
 * with A's teacher's email runs. A disabled one, one with no email, and a uid with no account give no
 * district, which is no evidence against the class's: each runs as A (the lead's ruling of 2026-12-21; each
 * was refused before it). An account whose email's staff record is B's is refused, and nothing is stamped.
 */
test('K2: a teacher named by uid is read from Auth: an enabled account of the class\'s district runs; disabled, no email, or no account gives no district, which is no evidence against the class\'s (the lead\'s ruling of 2026-12-21): runs; an account of another district is refused', async () => {
  await clearEmulator();
  const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  assert.equal((await fetchEmulator(`http://${authHost}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' })).ok, true);
  const auth = functionsRequire('firebase-admin/auth').getAuth(testApp);
  const nowMs = Date.now();
  await seedWorld(nowMs);
  await auth.createUser({ uid: 'k2-enabled', email: ISO.teacherEmail });
  // A's second teacher (an email can belong to one account only): a staff record of A too.
  await auth.createUser({ uid: 'k2-disabled', email: ISO.secondTeacherEmail, disabled: true });
  await auth.createUser({ uid: 'k2-no-email' });
  // B's teacher: an account whose email's staff record is another district's (seedWorld leaves B's records
  // out, so this one is written here, stamped B).
  await db.doc(`teacherDirectory/${ISO_B.teacherEmail}`).set({ email: ISO_B.teacherEmail, displayName: 'Mr Bravo', status: 'active', accessLevel: 'teacher', [DISTRICT_FIELD]: B });
  await auth.createUser({ uid: 'k2-other-district', email: ISO_B.teacherEmail });
  const ref = db.doc(assignmentPath);
  const { ownerEmail: _owner, teacherEmail: _teacher, [DISTRICT_FIELD]: _district, ...published } = (await ref.get()).data();
  const trigger = TRIGGERS.absorbSharedStudentControls.fn();
  const outcome = async (uid) => {
    await ref.set({ ...published, archivedBy: uid });
    const ranAs = await ranAsWith(ON, trigger, await assignmentEvent(undefined));
    return [ranAs, (await ref.get()).get(DISTRICT_FIELD)];
  };
  assert.deepEqual(await outcome('k2-enabled'), [A, A], 'enabled, A\'s teacher: runs as A, stamped A');
  // Gives no district: the class decides (until the ruling of 2026-12-21 each was refused).
  assert.deepEqual(await outcome('k2-disabled'), [A, A], 'disabled: no district, so its class\'s: runs as A, stamped A');
  assert.deepEqual(await outcome('k2-no-email'), [A, A], 'no email: runs as A, stamped A');
  assert.deepEqual(await outcome('k2-no-such-account'), [A, A], 'no account: runs as A, stamped A');
  // Gives another district: refused, nothing stamped.
  assert.deepEqual(await outcome('k2-other-district'), [undefined, undefined], 'B\'s teacher: refused, nothing stamped');
});

/*
 * A GRADE THAT REALLY REACHES CLASSROOM (the lead's check of step 5): with A's post linked to its teacher and
 * the student's Classroom account linked, the first firing of syncGradeToClassroom on an unstamped grade calls
 * Classroom and stamps the grade; the stamp's own write fires it again, and it calls Classroom no more.
 */
const { rosterLinkDocumentId } = functionsRequire('./lib/publication.js');
const seedPushable = async (nowMs) => {
  await clearEmulator();
  await seedWorld(nowMs);
  const wholeLink = publicationDocumentId(ISO.classroomAssignment, ISO.course);
  await db.doc(`classroomLinks/${wholeLink}`).set({
    schemaVersion: 2, sectionKey: 'whole', publicationKind: 'assignment', teacherUid: ISO.teacherUid, maxPoints: 100, gradePassbackEnabled: true,
  }, { merge: true });
  await db.doc(`classroomRosterLinks/${rosterLinkDocumentId(ISO.course, ISO.student)}`).set({
    courseId: ISO.course, studentId: ISO.student, googleUserId: 'google-iso-a-student', [DISTRICT_FIELD]: A,
  });
  // One question answered: there is something to post.
  await db.doc(gradePath).update({ [`gradesByAssignment.${ISO.classroomAssignment}`]: { 0: { status: 'correct', attemptCount: 1, totalAttempts: 1 } } });
};

test('syncGradeToClassroom: the first firing on an unstamped grade calls Classroom and stamps it; the stamp\'s re-firing calls Classroom no more', async () => {
  const nowMs = Date.now();
  await seedPushable(nowMs);
  const event = await gradeEvent(undefined, nowMs);
  network.length = 0;
  await runWith(ON, TRIGGERS.syncGradeToClassroom.fn(), event);
  const first = network.length;
  assert.ok(first > 0, `the first firing calls Classroom (${network.join(', ')})`);
  const stamped = await db.doc(gradePath).get();
  assert.equal(stamped.get(DISTRICT_FIELD), A);
  network.length = 0;
  await runWith(ON, TRIGGERS.syncGradeToClassroom.fn(), { params: event.params, data: { before: heldSnapshot(gradePath, event.data.after.data()), after: stamped } });
  assert.deepEqual(network, [], 'the stamp\'s own write calls Classroom no more');
  assert.equal((await db.doc(gradePath).get()).updateTime.isEqual(stamped.updateTime), true, 'and writes the grade no more: no second stamp, no loop');
});

/* --- The creation stamp, as exported (the owner's yes of 2026-12-12; cut to ask-teacher questions on 2026-12-16) --- */

// A question as the app creates it (src/platform/supports/askTeacher.js buildTeacherQuestion; the rules' create keys).
const askTeacherQuestion = (student) => ({
  schemaVersion: 1, studentId: student, classId: 'stamp-class', teacherEmail: 'teacher@example.org', assignmentId: 'a1',
  assignmentTitle: 'A1', questionIndex: 0, questionLabel: 'Question 1', text: 'Why?', status: 'open', createdAt: 1, updatedAt: 1,
});
const STAMPS = Object.freeze({
  stampCreatedAskTeacherQuestion: { collection: 'askTeacherQuestions', param: 'questionId', record: askTeacherQuestion },
});

test('one creation stamp is exported, for ask-teacher questions: none for the three collections the browser rewrites whole', () => {
  assert.deepEqual(Object.keys(fns).filter((name) => name.startsWith('stampCreated')).sort(), Object.keys(STAMPS).sort());
});

test('each creation stamp, fired as deployed and not under withRecordDistrict (a record naming an unknown district must still be corrected): off (every switch off, as R1 shipped it with stamping alone, or the request\'s district alone) writes nothing; on, and as shipped (R2), the student\'s class decides, whatever the browser wrote', async () => {
  const outcomes = {};
  for (const [name, { collection, param, record }] of Object.entries(STAMPS)) {
    // 'off': every switch off; 'as R1 shipped': stampNewWrites on alone of the two; 'one switch': the request's district
    // on alone; 'on': both; 'as shipped': R2, both on (with issueDistrictClaim and the settings dual write).
    for (const [mode, switches] of [['off', SWITCHES_OFF], ['as R1 shipped', AS_R1_SHIPPED], ['one switch', { ...SWITCHES_OFF, requestDistrictFromAccount: true }], ['on', ON], ['as shipped', null], ['two known', null]]) {
      for (const [held, student] of [[undefined, 'stamp-student'], [B, 'stamp-student'], [UNKNOWN, 'stamp-student'], [undefined, 'stamp-student-no-class']]) {
        /* eslint-disable no-await-in-loop */
        await clearEmulator();
        await seedEmulator(db, {
          'grades/stamp-student': { classId: 'stamp-class', [DISTRICT_FIELD]: A },
          'grades/stamp-student-no-class': { [DISTRICT_FIELD]: A },
          'classes/stamp-class': { name: 'A class', [DISTRICT_FIELD]: A },
        }, { project: PROJECT });
        const id = collection === 'presence' ? student : `${name}-record`;
        await db.doc(`${collection}/${id}`).set({ ...record(student), ...(held === undefined ? {} : { [DISTRICT_FIELD]: held }) });
        const created = await db.doc(`${collection}/${id}`).get();
        // A student in no class: the one known district's, until a second is known (functions/lib/oneKnownDistrict.js).
        const restoreActive = standInActiveRecordIdsForTest(async () => (mode === 'two known' ? [A, B] : []));
        const restore = standInOver(switches);
        observed = { ranAs: undefined };
        try {
          await fns[name].run({ params: { [param]: id }, data: created });
          assert.equal(observed.ranAs, undefined, `${name} ran under withRecordDistrict`);
        } finally {
          restore();
          restoreActive();
          observed = null;
        }
        const after = await db.doc(`${collection}/${id}`).get();
        outcomes[`${name} ${mode} ${named(held)}${student.endsWith('no-class') ? ', no class' : ''}`] = named(after.get(DISTRICT_FIELD));
        /* eslint-enable no-await-in-loop */
      }
    }
  }
  const expected = {};
  for (const name of Object.keys(STAMPS)) {
    for (const mode of ['off', 'as R1 shipped', 'one switch']) Object.assign(expected, { [`${name} ${mode} none`]: 'none', [`${name} ${mode} B`]: 'B', [`${name} ${mode} unknown`]: 'unknown', [`${name} ${mode} none, no class`]: 'none' });
    for (const mode of ['on', 'as shipped', 'two known']) Object.assign(expected, { [`${name} ${mode} none`]: 'A', [`${name} ${mode} B`]: 'A', [`${name} ${mode} unknown`]: 'A', [`${name} ${mode} none, no class`]: mode === 'two known' ? 'none' : 'A' });
  }
  assert.deepEqual(outcomes, expected);
});

test('writeLessonRules, switched on, against the real database: the class\'s rules as they stood when the lesson was given, once, and the lesson keeps its district', async () => {
  const lesson = { title: 'Slope', assignedClassIds: ['class.one'], [DISTRICT_FIELD]: A };
  const settings = 'classTeachingSettings/class.one';
  const seed = async (more = {}) => {
    await clearEmulator();
    await seedEmulator(db, {
      'classes/class.one': { name: 'A class', teacherOfRecord: 'rowan.teacher@example.test', [DISTRICT_FIELD]: A },
      [settings]: { classId: 'class.one', values: { latePointsEachDay: 20 }, revision: 2, updatedAt: '2027-01-12T09:00:00.000Z', [DISTRICT_FIELD]: A },
      [`${settings}/changes/000001`]: { revision: 1, at: '2027-01-04T15:00:00.000Z', changes: [{ id: 'latePointsEachDay', from: null, to: 10 }], [DISTRICT_FIELD]: A },
      [`${settings}/changes/000002`]: { revision: 2, at: '2027-01-12T09:00:00.000Z', changes: [{ id: 'latePointsEachDay', from: 10, to: 20 }], [DISTRICT_FIELD]: A },
      'assignments/rules-lesson': lesson, ...more,
    }, { project: PROJECT });
  };
  const ref = db.doc('assignments/rules-lesson');
  const give = async (time) => fns.writeLessonRules.run({ params: { assignmentId: 'rules-lesson' }, time, data: { before: heldSnapshot(ref.path, { ...lesson, assignedClassIds: [] }), after: await ref.get() } });
  const copy = (time, points) => ({ byClassId: { 'class.one': { version: 1, givenAt: time, rules: { latePointsEachDay: points, lateLowestCredit: 0, lateDaysCounted: 'school', latePassDoes: 'reopen', latePassHours: 24, latePassSections: 'both', recoveryOffered: true, recoveryWarmupMost: 85, recoveryExitTicketMost: 90, classworkPracticeTries: 'three' } } } });
  await seed();
  await give('2027-01-11T15:00:00.000Z');
  assert.deepEqual((await ref.get()).data(), lesson, 'off, as shipped: nothing is written');
  globalThis.__LESSON_RULES__ = true;
  try {
    await give('2027-01-11T15:00:00.000Z');
    const given = { ...lesson, lessonRules: copy('2027-01-11T15:00:00.000Z', 10) };
    assert.deepEqual((await ref.get()).data(), given, 'the 20 was chosen the day after');
    await give('2027-01-13T15:00:00.000Z');
    assert.deepEqual((await ref.get()).data(), given, 'a copy is written once');
    await seed();
    await give('2027-01-13T15:00:00.000Z');
    assert.deepEqual((await ref.get()).data().lessonRules, copy('2027-01-13T15:00:00.000Z', 20));
  } finally {
    delete globalThis.__LESSON_RULES__;
  }
});

test('why the stamp is on ask-teacher questions alone: it lasts through the app\'s own later writes to a question (updates), and a whole save like a heartbeat\'s takes it off', async () => {
  await clearEmulator();
  await seedEmulator(db, {
    'grades/stamp-student': { classId: 'stamp-class', [DISTRICT_FIELD]: A },
    'classes/stamp-class': { name: 'A class', [DISTRICT_FIELD]: A },
  }, { project: PROJECT });
  const where = 'askTeacherQuestions/stampCreatedAskTeacherQuestion-record';
  await db.doc(where).set(askTeacherQuestion('stamp-student'));
  const restore = standInOver(ON);
  try {
    assert.equal(await fns.stampCreatedAskTeacherQuestion.run({ params: { questionId: 'stampCreatedAskTeacherQuestion-record' }, data: await db.doc(where).get() }), 'stamped');
  } finally {
    restore();
  }
  // The app's later writes to a question are updates (askTeacherStore.js: an edit, the teacher's answer, a follow-up).
  await db.doc(where).update({ text: 'Why, again?', updatedAt: 2 });
  await db.doc(where).update({ status: 'answered', answer: 'Because.', answeredBy: 'teacher@example.org', updatedAt: 3 });
  assert.equal((await db.doc(where).get()).get(DISTRICT_FIELD), A, 'the stamp lasts through every update the app makes');
  // A whole save, as presence, checkpoints and spotlight frames are written on every heartbeat, revision or frame.
  await db.doc(where).set({ ...askTeacherQuestion('stamp-student'), updatedAt: 4 });
  assert.equal((await db.doc(where).get()).get(DISTRICT_FIELD), undefined, 'a whole save takes the stamp off: a creation stamp on those three would not last');
});
