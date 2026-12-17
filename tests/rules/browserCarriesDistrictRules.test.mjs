import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, setDoc, setLogLevel, writeBatch } from 'firebase/firestore';

import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import { ASKERS, DISTRICT_A, DISTRICT_B, OUTCOMES, buildIsolationMatrix, claimsFor, stampedWorld, whoIs } from './helpers/districtIsolationMatrix.mjs';
import { emulatorAddress, runContext } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';

// THE BROWSER CARRIES ITS DISTRICT, AGAINST THE DRAFT RULES
// (firestore.rules.district-draft; docs/plans/2026-12-10-browser-carries-
// district-design.md; the break rehearsal's KG10 and KG12).
//
// With BROWSER_CARRIES_DISTRICT on, each of the 17 collections the browser
// creates into or saves whole gets `district` from the signed-in person's own
// claim (src/platform/district/browserCarriesDistrict.js). For each, and for
// every district A person the draft lets create there, the record as the rules
// matrix writes it is tried:
//
//   with the rules' district switch ON (platformFlags/districtTenancy enforced):
//     - carrying the person's own district: accepted (a create; and a save over the
//       record, for the 8 the browser saves whole at a fixed id, design section 4);
//     - carrying another district's: refused;
//     - carrying none, as today's browser writes it: refused (KG10, KG12);
//   with it OFF, as today:
//     - carrying none: accepted, so nothing changes until the switch is turned;
//     - carrying the person's own: accepted, so the browser's switch can go on first.
//   and under the rules in force today (firestore.rules), which is what a browser
//   with its switch on meets before the district rules are released:
//     - carrying none, and carrying the person's own: both accepted (step 0 of
//       the design put `district` on the six key lists, as the caller's own).
//
// Synthetic identities only; its own projectId.

const PROJECT = 'mathmaster-browser-carries-district';

/** The design's section 3: the browser's creates and whole saves (src/: 22 writes in 16 files). */
const BROWSER_WRITES = Object.freeze([
  'assignments', 'assignmentAuthoringDrafts', 'assignmentQuestionReviews', 'assignmentReviewScreenshots', 'askTeacherQuestions',
  'helpAcknowledgements', 'liveSpotlightFrames', 'liveSpotlightRequests', 'modelingLabDefinitions', 'parentContactLogs', 'pathHistory',
  'presence', 'studentResponseCheckpoints', 'studentSupportEvents', 'studentWorkspaceDrafts', 'teacherPreferences', 'walkthroughSessions',
]);

/** The design's section 4: written whole at a fixed id, so the next save must keep the district. The others only create (a new id each time). */
const WHOLE_SAVES = Object.freeze([
  'assignmentQuestionReviews', 'helpAcknowledgements', 'liveSpotlightFrames', 'presence', 'studentResponseCheckpoints', 'studentWorkspaceDrafts',
  'teacherPreferences', 'walkthroughSessions',
]);

/**
 * The browser's write of `data` at `ref`. A lab definition is created only with its new assignment, in
 * one batch, as publish and Duplicate write it (decision 74): the assignment carries the caller's own
 * district (or none, as the lab does), so the lab's own `district` is what is judged.
 */
let labAssignments = 0;
const browserWrite = (db, ref, data) => {
  if (!ref.path.startsWith('modelingLabDefinitions/')) return setDoc(ref, data);
  labAssignments += 1;
  const assignmentId = `lab-assignment-${labAssignments}`;
  const assignmentDistrict = data.district === DISTRICT_B ? DISTRICT_A : data.district;
  const batch = writeBatch(db);
  batch.set(doc(db, `assignments/${assignmentId}`), { title: 'Lab lesson', ...(assignmentDistrict ? { district: assignmentDistrict } : {}) });
  batch.set(ref, { ...data, labId: ref.id, assignmentId });
  return batch.commit();
};
const withoutDistrict = (data) => Object.fromEntries(Object.entries(data).filter(([key]) => key !== 'district'));

const outcomeOf = async (request, where_) => {
  try {
    await request();
    return OUTCOMES.ALLOWED;
  } catch (error) {
    if (error?.code === 'permission-denied') return OUTCOMES.REFUSED;
    throw new Error(`${where_}: neither allowed nor refused (${error?.code ?? 'no code'}: ${error?.message ?? error})`);
  }
};

let measured;
let live;
let env;
let liveEnv;

before(async () => {
  setLogLevel('silent');
  const rulesText = await readFile(new URL('../../firestore.rules.district-draft', import.meta.url), 'utf8');
  const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
  assert.deepEqual(matrix.problems, []);
  const { host, port } = emulatorAddress();
  env = await initializeTestEnvironment({ projectId: PROJECT, firestore: { rules: rulesText, host, port } });
  await env.clearFirestore();
  const people = ASKERS.filter(({ column }) => column === 'districtA').map(({ district, person }) => {
    const claims = claimsFor(person, district);
    return { person, who: whoIs(person, district), db: claims ? env.authenticatedContext(person.uid, claims).firestore() : null };
  }).filter(({ db }) => db);
  const results = [];
  const entries = matrix.collections.filter((entry) => BROWSER_WRITES.includes(entry.path));
  const setFlag = (enforced) => env.withSecurityRulesDisabled((context) => (enforced
    ? setDoc(doc(context.firestore(), 'platformFlags/districtTenancy'), { enforced: true })
    : deleteDoc(doc(context.firestore(), 'platformFlags/districtTenancy'))));
  for (const entry of entries) {
    const ctx = runContext();
    const target = entry.docPath(ctx);
    await env.withSecurityRulesDisabled(async (context) => {
      for (const [path, data] of stampedWorld(WORLD, ctx)) await setDoc(doc(context.firestore(), path), data);
    });
    const admin = (write) => env.withSecurityRulesDisabled((context) => write(context.firestore()));
    const remove = () => admin((db) => deleteDoc(doc(db, target)));
    const reseed = () => admin((db) => setDoc(doc(db, target), entry.seed(ctx)));
    for (const { person, who, db } of people) {
      const ref = doc(db, target);
      const browserRecord = withoutDistrict(entry.create(ctx, who, { unstamped: true }));
      const own = { ...browserRecord, district: DISTRICT_A };
      const label = (what) => `${entry.path} ${what} by a ${person.kind} of district A`;
      const tryWrite = async (prepare, data, what) => { await prepare(); return outcomeOf(() => browserWrite(db, ref, data), label(what)); };
      await setFlag(true);
      const ownCreate = await tryWrite(remove, own, 'create carrying its own district');
      if (ownCreate !== OUTCOMES.ALLOWED) continue;
      const row = {
        path: entry.path,
        kind: person.kind,
        enforced: {
          ownCreate,
          ownSaveOver: WHOLE_SAVES.includes(entry.path) ? await tryWrite(reseed, own, 'save over the record carrying its own district') : 'not a whole save',
          otherCreate: await tryWrite(remove, { ...browserRecord, district: DISTRICT_B }, 'create naming district B'),
          missingCreate: await tryWrite(remove, browserRecord, 'create carrying no district'),
        },
      };
      await setFlag(false);
      row.off = {
        todayCreate: await tryWrite(remove, browserRecord, 'create carrying no district, switch off'),
        ownCreate: await tryWrite(remove, own, 'create carrying its own district, switch off'),
      };
      results.push(row);
      await reseed();
    }
  }
  measured = results;

  // The rules in force today: no district switch at all.
  const liveRules = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  liveEnv = await initializeTestEnvironment({ projectId: `${PROJECT}-live`, firestore: { rules: liveRules, host, port } });
  await liveEnv.clearFirestore();
  const livePeople = ASKERS.filter(({ column }) => column === 'districtA').map(({ district, person }) => {
    const claims = claimsFor(person, district);
    return { person, who: whoIs(person, district), db: claims ? liveEnv.authenticatedContext(person.uid, claims).firestore() : null };
  }).filter(({ db }) => db);
  const liveResults = [];
  for (const entry of entries) {
    const ctx = runContext();
    const target = entry.docPath(ctx);
    const admin = (write) => liveEnv.withSecurityRulesDisabled((context) => write(context.firestore()));
    await admin(async (db) => { for (const [path, data] of stampedWorld(WORLD, ctx)) await setDoc(doc(db, path), data); });
    const remove = () => admin((db) => deleteDoc(doc(db, target)));
    for (const { person, who, db } of livePeople) {
      const ref = doc(db, target);
      const browserRecord = withoutDistrict(entry.create(ctx, who, { unstamped: true }));
      const label = (what) => `${entry.path} ${what} by a ${person.kind} of district A, rules in force`;
      await remove();
      const today = await outcomeOf(() => browserWrite(db, ref, browserRecord), label('create carrying no district'));
      if (today !== OUTCOMES.ALLOWED) continue;
      await remove();
      const own = await outcomeOf(() => browserWrite(db, ref, { ...browserRecord, district: DISTRICT_A }), label('create carrying its own district'));
      liveResults.push({ path: entry.path, kind: person.kind, today, own });
    }
  }
  live = liveResults;
});

after(async () => {
  await env?.cleanup();
  await liveEnv?.cleanup();
});

test('every one of the 17 collections has a district A person whose own-district create the draft accepts', () => {
  const reached = [...new Set(measured.map(({ path }) => path))].sort();
  assert.deepEqual(reached, [...BROWSER_WRITES].sort(), 'a collection missing here would refuse the browser\'s own write once enforced');
});

test('enforced: own district accepted (create, and save over for the 8 whole saves), another district\'s refused, none refused', () => {
  const wrong = measured.filter(({ path, enforced }) => (WHOLE_SAVES.includes(path) ? enforced.ownSaveOver !== OUTCOMES.ALLOWED : false)
    || enforced.otherCreate !== OUTCOMES.REFUSED || enforced.missingCreate !== OUTCOMES.REFUSED);
  assert.deepEqual(wrong.map(({ path, kind, enforced }) => `${path} (${kind}): ${JSON.stringify(enforced)}`), []);
});

test('switch off, as today: today\'s write without a district is still accepted, and so is the own district', () => {
  // A district administrator (slice R of docs/plans/2026-12-17-district-admin-build-plan.md) writes where today's
  // administrator does only to records of their own district, whatever the switch says: their own district is accepted,
  // a record with none never was and is not. Today's writes are untouched: nobody else's row changes.
  const districtAdminOnly = (row) => row.kind === 'administrator'
    && row.off.ownCreate === OUTCOMES.ALLOWED && row.off.todayCreate === OUTCOMES.REFUSED;
  assert.deepEqual(measured.filter(districtAdminOnly).map(({ path }) => path), ['pathHistory'], 'the one browser write a district administrator gains');
  const wrong = measured.filter((row) => !districtAdminOnly(row) && (row.off.todayCreate !== OUTCOMES.ALLOWED || row.off.ownCreate !== OUTCOMES.ALLOWED));
  assert.deepEqual(wrong.map(({ path, kind, off }) => `${path} (${kind}): ${JSON.stringify(off)}`), []);
});

test('the 8 whole saves were each tried as a save over the record', () => {
  const saved = [...new Set(measured.filter(({ enforced }) => enforced.ownSaveOver === OUTCOMES.ALLOWED).map(({ path }) => path))].sort();
  assert.deepEqual(saved, [...WHOLE_SAVES].sort());
});

test('under the rules in force today, a browser with its switch on is accepted wherever today\'s browser is', () => {
  const reached = [...new Set(live.map(({ path }) => path))].sort();
  assert.deepEqual(reached, [...BROWSER_WRITES].sort(), 'each of the 17 is created by someone today');
  const wrong = live.filter(({ own }) => own !== OUTCOMES.ALLOWED);
  assert.deepEqual(wrong.map(({ path, kind }) => `${path} (${kind}): its own district is refused`), []);
});
