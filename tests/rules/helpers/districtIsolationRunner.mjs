// Runs the isolation matrix (helpers/districtIsolationMatrix.mjs) in the
// Firestore emulator and returns what today's rules decided: the table
// tests/rules/districtIsolationMatrix.test.mjs compares with the checked-in
// one, and scripts/generate-district-isolation-matrix.mjs writes.
//
// The emulator only: it needs FIRESTORE_EMULATOR_HOST (set by
// `firebase emulators:exec`) and a made-up project id, and it refuses to run
// without the first. Synthetic identities only.
//
// How a case runs. Before each collection: the world documents and the
// collection's district A record are written with rules off, from a fresh
// clock. Each person then tries get, list, update, create and delete:
//   - create goes to the record's own path, removed first, so it is a create;
//   - after any write that was allowed, and after every create, the record is
//     written again, so the next person meets the same record.
// A request the rules refuse is "refused"; any other error is a broken case
// and stops the run with the collection, the person and the error. A list
// the rules accept is "allowed" when it returned district A's record and
// "allowedWithoutTheRecord" when it did not.
//
// The stamp-only probe. Where a district A person's create or update of a
// stamped record is refused, the same request is tried once more on an
// unstamped record: if that one is allowed, the refusal was caused by the
// stamp alone (a rule that lists a record's keys). Those are recorded apart,
// in `refusedOnlyForTheStamp`: they are the district A cells the rules
// change must open, not close.

import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  Timestamp, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, setLogLevel, updateDoc, where,
} from 'firebase/firestore';

import {
  ASKERS, DISTRICT_A, OPERATIONS, OUTCOMES, TABLE_ABOUT, claimsFor, stampedWorld, whoIs,
} from './districtIsolationMatrix.mjs';

const MINUTE = 60 * 1000;

/** The emulator's address; refuses to go anywhere else. */
export const emulatorAddress = () => {
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  if (!host) throw new Error('The isolation matrix runs only in the Firestore emulator: FIRESTORE_EMULATOR_HOST is not set (run it under `firebase emulators:exec --only firestore`).');
  const [address, port] = host.split(':');
  return { host: address, port: Number(port) };
};

/** A fresh clock for one collection's cases: everything time-bound is valid for several minutes from here. */
export const runContext = () => {
  const nowMs = Date.now();
  const minute = Math.floor(nowMs / MINUTE);
  return {
    nowMs,
    utcDay: Math.floor(nowMs / 86400000),
    seedMinute: minute - 5,
    minuteNow: () => Math.floor(Date.now() / MINUTE),
    spotlightExpiresMs: nowMs + 4 * MINUTE,
    serverTime: serverTimestamp(),
    timestamp: (ms) => Timestamp.fromMillis(ms),
  };
};

const outcomeOf = async (request, where_) => {
  try {
    await request();
    return OUTCOMES.ALLOWED;
  } catch (error) {
    if (error?.code === 'permission-denied') return OUTCOMES.REFUSED;
    throw new Error(`${where_}: neither allowed nor refused (${error?.code ?? 'no code'}: ${error?.message ?? error})`);
  }
};

const listQuery = (db, collectionPath, constraints) => query(
  collection(db, collectionPath),
  ...constraints.map(([field, op, value]) => where(field, op, value)),
);

/**
 * Run every case of the matrix. Returns the measured table:
 * { about, scopes, collections, notYetSeeded, refusedOnlyForTheStamp, listedOfDistrictA }.
 * `onCollection(path, ms)` is told as each collection finishes.
 */
/**
 * `flag`: the rules' district switch, platformFlags/districtTenancy.enforced:
 * undefined leaves the document absent; true or false writes it, true with the
 * shared settings documents named district A's, as the flag tool writes it.
 * `flagDocument`: the whole document to write there instead, as it is (for
 * values that are not a boolean, or a document without the field:
 * districtSwitchOnlyTrue.test.mjs). Unset, `flag` decides.
 * `listByDistrict`: a list of a district's top-level records asks by district
 * (`district == district-a`, the record's), as the browser must before the
 * switch is on (item 10; a rule is not a filter). Subcollections take their
 * district from their parent's path, so their queries do not change.
 * `askers`: who asks (ASKERS, the table's columns, unless a test asks with
 * others: unverifiedEmailRules.test.mjs); a cell is recorded under the
 * asker's person.kind and column, and an asker's `asksAs` (whoIs's shape)
 * replaces whoIs for what its requests carry and its lists ask for.
 * `stampProbe`: the stamp-only probe above.
 */
export const runIsolationMatrix = async ({
  matrix, world, rulesText, projectId, flag = undefined, flagDocument = undefined, listByDistrict = false, onCollection = () => {}, askers = ASKERS, stampProbe = true,
}) => {
  const { host, port } = emulatorAddress();
  // Thousands of refusals are the point of the run: the SDK would log each one.
  setLogLevel('silent');
  const env = await initializeTestEnvironment({ projectId, firestore: { rules: rulesText, host, port } });
  // listedOfDistrictA: for every list the rules accepted, how many of district A's records it returned (the record, or any
  // other document stamped district A): the result set, which the table's outcome sums up. Not written to the table.
  const table = { about: TABLE_ABOUT, scopes: {}, collections: {}, notYetSeeded: {}, refusedOnlyForTheStamp: {}, listedOfDistrictA: {} };
  matrix.notSeeded.forEach(({ path, why }) => { table.notYetSeeded[path] = why; });
  try {
    await env.clearFirestore();
    const people = [];
    for (const { column, district: districtId, person, asksAs } of askers) {
      const claims = claimsFor(person, districtId);
      const db = claims ? env.authenticatedContext(person.uid, claims).firestore() : env.unauthenticatedContext().firestore();
      people.push({ person, district: column, who: asksAs ?? whoIs(person, districtId), db });
    }
    await env.withSecurityRulesDisabled(async (context) => {
      const admin = context.firestore();
      for (const entry of matrix.collections) {
        const started = Date.now();
        const ctx = runContext();
        const target = entry.docPath(ctx);
        const seedTarget = (options) => setDoc(doc(admin, target), entry.seed(ctx, options));
        for (const [path, data] of stampedWorld(world, ctx)) await setDoc(doc(admin, path), data);
        if (flagDocument !== undefined) await setDoc(doc(admin, 'platformFlags/districtTenancy'), flagDocument);
        else if (flag !== undefined) await setDoc(doc(admin, 'platformFlags/districtTenancy'), flag === true ? { enforced: true, sharedSettingsDistrict: DISTRICT_A } : { enforced: flag });
        await seedTarget();

        const cells = Object.fromEntries(OPERATIONS.map((op) => [op, {}]));
        for (const { person, district, who, db } of people) {
          const label = (op) => `${entry.path} ${op} by a ${person.kind} of ${district}`;
          const ref = doc(db, target);
          const record = (op, outcome) => {
            cells[op][person.kind] = { ...cells[op][person.kind], [district]: outcome };
          };
          record('get', await outcomeOf(() => getDoc(ref), label('get')));
          let returned = false;
          let ofDistrictA = 0;
          const listed = await outcomeOf(async () => {
            const constraints = [...entry.list(ctx, who), ...(listByDistrict && entry.stamped ? [['district', '==', DISTRICT_A]] : [])];
            const snapshot = await getDocs(listQuery(db, entry.collectionPath(ctx), constraints));
            returned = snapshot.docs.some((found) => found.ref.path === target);
            ofDistrictA = snapshot.docs.filter((found) => found.ref.path === target || found.data()?.district === DISTRICT_A).length;
          }, label('list'));
          if (listed === OUTCOMES.ALLOWED) table.listedOfDistrictA[`${entry.path}|${person.kind}|${district}`] = ofDistrictA;
          record('list', listed === OUTCOMES.ALLOWED && !returned ? OUTCOMES.ALLOWED_WITHOUT_THE_RECORD : listed);

          const update = await outcomeOf(() => updateDoc(ref, entry.update(ctx, who)), label('update'));
          record('update', update);
          if (update === OUTCOMES.ALLOWED) await seedTarget();

          await deleteDoc(doc(admin, target));
          record('create', await outcomeOf(() => setDoc(ref, entry.create(ctx, who)), label('create')));
          await seedTarget();

          const removed = await outcomeOf(() => deleteDoc(ref), label('delete'));
          record('delete', removed);
          if (removed === OUTCOMES.ALLOWED) await seedTarget();

          // Refused only because the record carries its district?
          if (stampProbe && entry.stamped && district === 'districtA') {
            const opened = [];
            if (cells.update[person.kind].districtA === OUTCOMES.REFUSED) {
              await seedTarget({ unstamped: true });
              const outcome = await outcomeOf(() => updateDoc(ref, entry.update(ctx, who)), `${label('update')}, unstamped`);
              if (outcome === OUTCOMES.ALLOWED) opened.push('update');
              await seedTarget();
            }
            if (cells.create[person.kind].districtA === OUTCOMES.REFUSED) {
              await deleteDoc(doc(admin, target));
              const outcome = await outcomeOf(() => setDoc(ref, entry.create(ctx, who, { unstamped: true })), `${label('create')}, unstamped`);
              if (outcome === OUTCOMES.ALLOWED) opened.push('create');
              await seedTarget();
            }
            opened.forEach((op) => {
              const byPath = table.refusedOnlyForTheStamp[entry.path] ?? {};
              byPath[op] = [...(byPath[op] ?? []), person.kind];
              table.refusedOnlyForTheStamp[entry.path] = byPath;
            });
          }
        }
        table.scopes[entry.path] = entry.scope;
        table.collections[entry.path] = cells;
        onCollection(entry.path, Date.now() - started);
      }
    });
  } finally {
    await env.cleanup();
  }
  return table;
};
