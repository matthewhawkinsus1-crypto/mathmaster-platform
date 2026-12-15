import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, deleteField, doc, setDoc, setLogLevel, updateDoc, writeBatch } from 'firebase/firestore';

import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import { ASKERS, DISTRICT_A, DISTRICT_B, OUTCOMES, buildIsolationMatrix, claimsFor, stampedWorld, whoIs } from './helpers/districtIsolationMatrix.mjs';
import { emulatorAddress, runContext } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';

// A BROWSER WRITES NO OTHER DISTRICT'S `district`, UNDER THE RULES IN FORCE
// TODAY (firestore.rules; the audit lane's finding on the browser-carries-
// district change, 2026-12-13). The scoped job walks, the district export and
// the district purge read a record's `district`, so on every one of the 17
// collections the browser creates into or saves whole
// (browserCarriesDistrictRules.test.mjs, BROWSER_WRITES), for every district A
// person who writes there today:
//
//   a create
//     - with no `district`, as today's browser writes it: decided as before;
//     - carrying the caller's own claim: accepted;
//     - carrying another district's, or "": refused;
//     - carrying any district from a sign-in with no claim (every sign-in today): refused;
//   an update or a save over the record
//     - of a record the server has stamped: keeping its district, accepted;
//       removing it (a save with no key), decided as before, accepted;
//       changing it, refused, even to the caller's own claim;
//     - of a record with none: as a create's key above.
//
// With no `district` key nothing changes for today's district: every write
// today's browser makes is decided exactly as before (it writes the key
// nowhere while BROWSER_CARRIES_DISTRICT is off). Synthetic identities only;
// its own projectId.

const PROJECT = 'mathmaster-browser-district-key';

const BROWSER_WRITES = Object.freeze([
  'assignments', 'assignmentAuthoringDrafts', 'assignmentQuestionReviews', 'assignmentReviewScreenshots', 'askTeacherQuestions',
  'helpAcknowledgements', 'liveSpotlightFrames', 'liveSpotlightRequests', 'modelingLabDefinitions', 'parentContactLogs', 'pathHistory',
  'presence', 'studentResponseCheckpoints', 'studentSupportEvents', 'studentWorkspaceDrafts', 'teacherPreferences', 'walkthroughSessions',
]);

// The 11 this change guards (browserDistrictKeyAllowed), and which of their writes: every create, and the
// update or save-over where the browser makes one. The other 6 already carry the key-list rule
// districtKeyIsCallers (decided before this change; reported to the lead, not changed here).
const GUARDED_CREATES = Object.freeze([
  'assignments', 'assignmentAuthoringDrafts', 'assignmentQuestionReviews', 'assignmentReviewScreenshots', 'liveSpotlightRequests',
  'modelingLabDefinitions', 'pathHistory', 'studentResponseCheckpoints', 'studentSupportEvents', 'studentWorkspaceDrafts', 'walkthroughSessions',
]);
const GUARDED_UPDATES = Object.freeze(GUARDED_CREATES.filter((path) => !['liveSpotlightRequests', 'studentSupportEvents'].includes(path)));

const withoutDistrict = (data) => Object.fromEntries(Object.entries(data).filter(([key]) => key !== 'district'));
const withoutClaim = (claims) => Object.fromEntries(Object.entries(claims).filter(([key]) => key !== 'district'));

const outcomeOf = async (request, where_) => {
  try {
    await request();
    return OUTCOMES.ALLOWED;
  } catch (error) {
    if (error?.code === 'permission-denied') return OUTCOMES.REFUSED;
    throw new Error(`${where_}: neither allowed nor refused (${error?.code ?? 'no code'}: ${error?.message ?? error})`);
  }
};

let creates;
let updates;
let env;

/**
 * The browser's create of `data` at `ref`. A lab definition is created only with its new assignment, in one
 * batch, as publish and Duplicate write it (decision 74). The assignment carries no key, as today's does, so
 * the lab's own `district` is what is decided.
 */
let labAssignments = 0;
const browserCreate = (db, ref, data) => {
  if (!ref.path.startsWith('modelingLabDefinitions/')) return setDoc(ref, data);
  labAssignments += 1;
  const assignmentId = `lab-assignment-${labAssignments}`;
  const batch = writeBatch(db);
  batch.set(doc(db, `assignments/${assignmentId}`), { title: 'Lab lesson' });
  batch.set(ref, { ...data, labId: ref.id, assignmentId });
  return batch.commit();
};

before(async () => {
  setLogLevel('silent');
  const rulesText = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
  assert.deepEqual(matrix.problems, []);
  const { host, port } = emulatorAddress();
  env = await initializeTestEnvironment({ projectId: PROJECT, firestore: { rules: rulesText, host, port } });
  await env.clearFirestore();
  const people = ASKERS.filter(({ column }) => column === 'districtA').filter(({ person }) => person.claims).map(({ district, person }) => ({
    person,
    who: whoIs(person, district),
    db: env.authenticatedContext(person.uid, claimsFor(person, district)).firestore(),
    noClaim: env.authenticatedContext(person.uid, withoutClaim(person.claims)).firestore(),
    inB: env.authenticatedContext(person.uid, claimsFor(person, DISTRICT_B)).firestore(),
  }));
  creates = [];
  updates = [];
  for (const entry of matrix.collections.filter((candidate) => BROWSER_WRITES.includes(candidate.path))) {
    const ctx = runContext();
    const target = entry.docPath(ctx);
    const admin = (write) => env.withSecurityRulesDisabled((context) => write(context.firestore()));
    await admin(async (db) => { for (const [path, data] of stampedWorld(WORLD, ctx)) await setDoc(doc(db, path), data); });
    const remove = () => admin((db) => deleteDoc(doc(db, target)));
    const seed = (options) => admin((db) => setDoc(doc(db, target), entry.seed(ctx, options)));
    for (const { person, who, db, noClaim, inB } of people) {
      const label = (what) => `${entry.path} ${what} by a ${person.kind} of district A`;
      const record = withoutDistrict(entry.create(ctx, who, { unstamped: true }));
      const create = async (data, what, as = db) => { await remove(); return outcomeOf(() => browserCreate(as, doc(as, target), data), label(what)); };
      // Today's browser: a sign-in with no claim, writing no key.
      const today = await create(record, 'create, no key, no claim', noClaim);
      if (today === OUTCOMES.ALLOWED) {
        creates.push({
          path: entry.path,
          kind: person.kind,
          today,
          noKey: await create(record, 'create, no key'),
          own: await create({ ...record, district: DISTRICT_A }, 'create, its own district'),
          other: await create({ ...record, district: DISTRICT_B }, 'create, another district'),
          empty: await create({ ...record, district: '' }, 'create, an empty district'),
          noClaimWithKey: await create({ ...record, district: DISTRICT_A }, 'create, a district from a sign-in with none', noClaim),
          noClaimEmpty: await create({ ...record, district: '' }, 'create, an empty district from a sign-in with none', noClaim),
          explicitNull: await create({ ...record, district: null }, 'create, a district key holding null'),
        });
      }
      // An update of the record as the matrix changes it, and a save over it, where today's browser may.
      const change = entry.update(ctx, who);
      await seed({ unstamped: true });
      const todayUpdate = await outcomeOf(() => updateDoc(doc(noClaim, target), change), label('update, no key, no claim'));
      if (todayUpdate === OUTCOMES.ALLOWED) {
        const update = async (stamped, data, what) => { await seed(stamped ? undefined : { unstamped: true }); return outcomeOf(() => updateDoc(doc(db, target), data), label(what)); };
        updates.push({
          path: entry.path,
          kind: person.kind,
          stampedKeeps: await update(true, change, 'update of a stamped record, leaving its district'),
          stampedKeepsNoClaim: await (async () => { await seed(); return outcomeOf(() => updateDoc(doc(noClaim, target), change), label('update of a stamped record, no claim')); })(),
          stampedSameValue: await update(true, { ...change, district: DISTRICT_A }, 'update of a stamped record, writing the same district'),
          stampedChanged: await update(true, { ...change, district: DISTRICT_B }, 'update of a stamped record, changing its district'),
          stampedRemoved: await update(true, { ...change, district: deleteField() }, 'update of a stamped record, removing its district'),
          stampedOwnClaimDiffers: await (async () => { await seed(); return outcomeOf(() => updateDoc(doc(inB, target), { ...change, district: DISTRICT_B }), label('update of a record stamped A, writing the caller\'s own district B')); })(),
          unstampedOwn: await update(false, { ...change, district: DISTRICT_A }, 'update of an unstamped record, adding its own district'),
          unstampedOther: await update(false, { ...change, district: DISTRICT_B }, 'update of an unstamped record, adding another district'),
          unstampedEmpty: await update(false, { ...change, district: '' }, 'update of an unstamped record, adding an empty district'),
        });
      }
      await seed();
    }
  }
});

after(async () => { await env?.cleanup(); });

const wrongRows = (rows, expected) => rows.flatMap((row) => Object.entries(expected)
  .filter(([key, want]) => row[key] !== want)
  .map(([key, want]) => `${row.path} (${row.kind}) ${key}: ${row[key]}, expected ${want}`));

test('every one of the 17 collections is created by some district A person today, with no key and no claim', () => {
  assert.deepEqual([...new Set(creates.map(({ path }) => path))].sort(), [...BROWSER_WRITES].sort());
});

test('with no key, every write today\'s browser makes is decided exactly as before, on all 17', () => {
  // A create with no key from a sign-in with a claim is decided as today's (no claim, no key); an update with no key, too.
  assert.deepEqual(creates.filter(({ noKey, today }) => noKey !== today).map(({ path, kind }) => `${path} (${kind})`), []);
  assert.deepEqual(updates.filter(({ stampedKeeps, stampedKeepsNoClaim, path }) => GUARDED_UPDATES.includes(path) && (stampedKeeps !== OUTCOMES.ALLOWED || stampedKeepsNoClaim !== OUTCOMES.ALLOWED)).map(({ path, kind }) => `${path} (${kind})`), []);
});

test('a create: no key as today, the caller\'s own claim accepted; another district, "", null and a key without a claim refused', () => {
  // A key holding null is a key: it is not the absent key that today's writes have (so is decided as a written district).
  // "" from a sign-in with no claim is refused, though "" equals that sign-in's empty claim.
  assert.deepEqual(wrongRows(creates.filter(({ path }) => GUARDED_CREATES.includes(path)), {
    noKey: OUTCOMES.ALLOWED, own: OUTCOMES.ALLOWED, other: OUTCOMES.REFUSED, empty: OUTCOMES.REFUSED, noClaimWithKey: OUTCOMES.REFUSED,
    noClaimEmpty: OUTCOMES.REFUSED, explicitNull: OUTCOMES.REFUSED,
  }), []);
});

test('an update: a stamped record keeps its district (changed or removed, refused); an unstamped one takes only the caller\'s own', () => {
  const guarded = updates.filter(({ path }) => GUARDED_UPDATES.includes(path));
  assert.ok(guarded.length > 0, 'updates were tried');
  assert.deepEqual([...new Set(guarded.map(({ path }) => path))].filter((path) => !GUARDED_UPDATES.includes(path)), []);
  assert.deepEqual(wrongRows(guarded, {
    stampedKeeps: OUTCOMES.ALLOWED,
    stampedKeepsNoClaim: OUTCOMES.ALLOWED,
    stampedSameValue: OUTCOMES.ALLOWED,
    stampedChanged: OUTCOMES.REFUSED,
    // As before the fix: a key dropped is no district written (the lead, 2026-12-13: safe in any order of the switches).
    stampedRemoved: OUTCOMES.ALLOWED,
    stampedOwnClaimDiffers: OUTCOMES.REFUSED,
    unstampedOwn: OUTCOMES.ALLOWED,
    unstampedOther: OUTCOMES.REFUSED,
    unstampedEmpty: OUTCOMES.REFUSED,
  }), []);
});

// THE ORDER OF THE SWITCHES (the lead, 2026-12-13). The server may stamp a
// record (its own writes, the creation-stamp triggers, the backfill) weeks
// before the browser carries its district. From then on, today's sign-ins (no
// claim) whole-save the records they save whole, with no `district` key: on
// today's rules that is accepted as before, so no save is lost mid-class. The
// draft with its district switch ON keeps the strict form: the same save over a
// stamped record, by the record's own district, is refused.
const WHOLE_SAVES_GUARDED = Object.freeze(['assignmentQuestionReviews', 'studentResponseCheckpoints', 'studentWorkspaceDrafts', 'walkthroughSessions']);

test('a stamped record whole-saved with no key by today\'s sign-ins is accepted on today\'s rules; refused on the draft with its switch on', async () => {
  const { host, port } = emulatorAddress();
  const outcomes = {};
  for (const [name, file, enforced] of [['today', 'firestore.rules', false], ['enforced', 'firestore.rules.district-draft', true]]) {
    const rulesText = await readFile(new URL(`../../${file}`, import.meta.url), 'utf8');
    const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
    const orderEnv = await initializeTestEnvironment({ projectId: `${PROJECT}-order-${name}`, firestore: { rules: rulesText, host, port } });
    try {
      await orderEnv.clearFirestore();
      for (const entry of matrix.collections.filter((candidate) => WHOLE_SAVES_GUARDED.includes(candidate.path))) {
        const ctx = runContext();
        const target = entry.docPath(ctx);
        await orderEnv.withSecurityRulesDisabled(async (context) => {
          const db = context.firestore();
          for (const [path, data] of stampedWorld(WORLD, ctx)) await setDoc(doc(db, path), data);
          if (enforced) await setDoc(doc(db, 'platformFlags/districtTenancy'), { enforced: true });
          await setDoc(doc(db, target), entry.seed(ctx));
        });
        const owner = ASKERS.find(({ column, person }) => column === 'districtA' && person.kind === (['studentResponseCheckpoints', 'studentWorkspaceDrafts'].includes(entry.path) ? 'student' : 'teacher')).person;
        const claims = enforced ? claimsFor(owner, DISTRICT_A) : withoutClaim(owner.claims);
        const db = orderEnv.authenticatedContext(owner.uid, claims).firestore();
        const save = withoutDistrict(entry.create(ctx, whoIs(owner, DISTRICT_A), { unstamped: true }));
        outcomes[`${entry.path} ${name}`] = await outcomeOf(() => setDoc(doc(db, target), save), `${entry.path} whole save, ${name}`);
        // The control: on the enforced draft the refusal is the dropped district alone; the same save carrying it is accepted.
        if (enforced) {
          await orderEnv.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), target), entry.seed(ctx)));
          outcomes[`${entry.path} enforced, carrying it`] = await outcomeOf(() => setDoc(doc(db, target), { ...save, district: DISTRICT_A }), `${entry.path} whole save carrying its district, enforced`);
        }
      }
    } finally {
      await orderEnv.cleanup();
    }
  }
  assert.deepEqual(outcomes, Object.fromEntries(WHOLE_SAVES_GUARDED.flatMap((path) => [
    [`${path} today`, OUTCOMES.ALLOWED],
    [`${path} enforced`, OUTCOMES.REFUSED],
    [`${path} enforced, carrying it`, OUTCOMES.ALLOWED],
  ])));
});
