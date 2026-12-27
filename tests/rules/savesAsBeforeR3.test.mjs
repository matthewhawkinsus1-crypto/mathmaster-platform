// WHOEVER SAVES TODAY STILL DOES WITH R3 ON, WHILE ONE DISTRICT IS KNOWN (the integrator's measure of 2026-12-27).
//
// R3 (BROWSER_CARRIES_DISTRICT) adds the signed-in person's own district to each record the browser creates or saves
// whole. Here every one of the 17 collections it does so in, for every district A person who may save there, over every
// label the stored record can carry, is saved once as the browser writes it with the switch off and once with it on
// (withDistrict, the browser's own helper), under the rules in force today. What was accepted must still be. What
// R3 refuses that was accepted before is in the second test, by name: the stored record names something other than the
// one known district. Synthetic identities only; its own project id.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, setDoc, setLogLevel } from 'firebase/firestore';

import { withDistrict } from '../../src/platform/district/browserCarriesDistrict.js';
import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import { ASKERS, DISTRICT_A, DISTRICT_B, OUTCOMES, buildIsolationMatrix, claimsFor, stampedWorld, whoIs } from './helpers/districtIsolationMatrix.mjs';
import { emulatorAddress, runContext } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';

// As browserCarriesDistrictRules.test.mjs lists them (tests/platform/browserCarriesDistrict.test.mjs holds the sites).
const COLLECTIONS = Object.freeze([
  'askTeacherQuestions', 'assignmentAuthoringDrafts', 'assignmentQuestionReviews', 'assignmentReviewScreenshots', 'assignments',
  'helpAcknowledgements', 'liveSpotlightFrames', 'liveSpotlightRequests', 'modelingLabDefinitions', 'parentContactLogs', 'pathHistory',
  'presence', 'studentResponseCheckpoints', 'studentSupportEvents', 'studentWorkspaceDrafts', 'teacherPreferences', 'walkthroughSessions',
]);
/** Written only under an id the browser has just made: nothing can stand there before the save. */
const NEW_ONLY = Object.freeze(['assignments', 'assignmentAuthoringDrafts', 'liveSpotlightRequests', 'parentContactLogs', 'studentSupportEvents']);
/** What stands there before the save: nothing, or a record with this label. */
const STORED = Object.freeze({
  'no record': null, 'no label': {}, 'an empty label (null)': { district: null }, 'an empty label ("")': { district: '' }, 'the known district': { district: DISTRICT_A },
});
const NAMES_ANOTHER = Object.freeze({ 'another district': { district: DISTRICT_B }, 'a label that is no text': { district: 42 } });
const unlabelled = ({ district: _district, ...record }) => record;

let env;
const rows = [];

const outcomeOf = async (save, what) => {
  try { await save(); return OUTCOMES.ALLOWED; } catch (error) {
    if (error?.code === 'permission-denied') return OUTCOMES.REFUSED;
    throw new Error(`${what}: neither allowed nor refused (${error?.code ?? 'no code'}: ${error?.message ?? error})`);
  }
};

before(async () => {
  setLogLevel('silent');
  const rules = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText: rules, seeds: ISOLATION_SEEDS, world: WORLD });
  assert.deepEqual(matrix.problems, []);
  const { host, port } = emulatorAddress();
  env = await initializeTestEnvironment({ projectId: 'mathmaster-saves-as-before-r3', firestore: { rules, host, port } });
  await env.clearFirestore();
  const people = ASKERS.filter(({ column, person }) => column === 'districtA' && person.claims);
  for (const entry of matrix.collections.filter(({ path }) => COLLECTIONS.includes(path))) {
    const ctx = runContext();
    const target = entry.docPath(ctx);
    const asServer = (write) => env.withSecurityRulesDisabled((context) => write(context.firestore()));
    await asServer(async (db) => { for (const [path, data] of stampedWorld(WORLD, ctx)) await setDoc(doc(db, path), data); });
    for (const { person, district } of people) {
      for (const [session, claims] of [['a labelled sign-in', claimsFor(person, district)], ['a sign-in from before R2', person.claims]]) {
        const db = env.authenticatedContext(person.uid, claims).firestore();
        const record = unlabelled(entry.create(ctx, whoIs(person, district), { unstamped: true }));
        for (const [stored, label] of Object.entries({ ...STORED, ...NAMES_ANOTHER })) {
          if (label && NEW_ONLY.includes(entry.path)) continue;
          const answers = {};
          for (const [release, data] of [['off', record], ['on', withDistrict(record, claims.district)]]) {
            await asServer((server) => (label ? setDoc(doc(server, target), { ...unlabelled(entry.seed(ctx, { unstamped: true })), ...label }) : deleteDoc(doc(server, target))));
            answers[release] = await outcomeOf(() => setDoc(doc(db, target), data), `${entry.path}, ${person.kind}, ${stored}, ${release}`);
          }
          rows.push({ path: entry.path, kind: person.kind, session, stored, ...answers });
        }
      }
    }
    await asServer((db) => deleteDoc(doc(db, target)));
  }
});

after(async () => { await env?.cleanup(); });

const said = ({ path, kind, session, stored, off, on }) => `${path}, ${kind}, ${session}, over ${stored}: ${off} -> ${on}`;

test('one district known: every save accepted from today\'s browser is accepted with R3 on', (t) => {
  const measured = rows.filter(({ stored }) => Object.hasOwn(STORED, stored));
  const accepted = measured.filter(({ off }) => off === OUTCOMES.ALLOWED);
  t.diagnostic(`${measured.length} compared, ${accepted.length} of them accepted before R3`);
  assert.deepEqual(accepted.filter(({ on }) => on !== OUTCOMES.ALLOWED).map(said), []);
  assert.deepEqual([...new Set(accepted.map(({ path }) => path))].sort(), [...COLLECTIONS].sort(), 'each of the 17 is saved by somebody today');
  // Nobody but a district's administrator (a label nobody is given yet) gains a save by it.
  assert.deepEqual([...new Set(measured.filter(({ off, on }) => off !== on).map(({ kind }) => kind))], ['districtAdministrator']);
});

test('what R3 refuses that was accepted before: only a labelled sign-in\'s save over a record whose label is something other than the known district', () => {
  const refused = rows.filter(({ off, on }) => off === OUTCOMES.ALLOWED && on !== OUTCOMES.ALLOWED);
  assert.deepEqual([...new Set(refused.map(({ stored }) => stored))].sort(), Object.keys(NAMES_ANOTHER).sort());
  assert.deepEqual(refused.filter(({ session }) => session !== 'a labelled sign-in').map(said), []);
});

test('the collections said to be written only as new records are written in src/ only under a new id', async () => {
  const source = async (file) => readFile(new URL(`../../src/${file}`, import.meta.url), 'utf8');
  const actions = await source('app/teacher/workspaceAssignmentActions.js');
  assert.match(actions, /const assignmentRef = doc\(collection\(db, 'assignments'\)\);/);
  assert.equal(actions.split('publishBatch.set(assignmentRef, ').length - 1, 1);
  assert.match(actions, /await addDoc\(collection\(db, 'assignments'\), \{/);
  assert.match(await source('components/teacher/LiveClassMonitor.jsx'), /const requestRef = doc\(collection\(db, SPOTLIGHT_REQUEST_COLLECTION\)\);/);
  assert.match(await source('platform/preflight/incompleteAssignmentDraftStore.js'), /await addDoc\(draftCollection\(\), /);
  assert.match(await source('platform/teacher/parentContactStore.js'), /await addDoc\(collection\(db, PARENT_CONTACT_COLLECTION\), /);
  assert.match(await source('platform/teacher/studentSupportStore.js'), /await addDoc\(collection\(db, STUDENT_SUPPORT_COLLECTION\), /);
});
