// DUPLICATE MAKES A NEW RECORD: IT NEVER CARRIES THE SOURCE'S DISTRICT.
//
// Duplicate (src/app/teacher/workspaceAssignmentActions.js,
// handleDuplicateAssignment) copies the stored assignment into a new one. Once
// sources are stamped (break step F), a copy that kept the source's `district`
// would be refused for every teacher by the district rules (a district key
// that is not the caller's claim), and today's sign-ins carry no claim. So the
// copy drops it: with BROWSER_CARRIES_DISTRICT off it carries none (the
// backfill and the server stamp label it); on, the caller's own, through
// db.callerDistrictField() (browserCarriesDistrict.js).
//
// The handler runs as written, loaded through Vite as the bundler loads it,
// with Firebase replaced by a recorder (helpers/recordingFirebase.mjs) and the
// real authoring kit. The source is a real lesson, compiled and stored.
//
// It is the one place the browser copies a stored document into a NEW record
// among the 17 collections it writes (docs/plans/switch-ledger/notes/district-switches.md,
// "Copies of a stored record"); every other spread of stored data re-saves
// the same record, which must keep its district.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { carryCallerDistrict } from '../../src/platform/district/browserCarriesDistrict.js';
import { canonicalV5PersistencePatch } from '../../src/platform/contract/storedAssignmentV5.js';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const recorder = path.join(here, 'helpers/recordingFirebase.mjs');
const LESSON = readFileSync(new URL('../../teacher-import-jsons/algebra1-dol3/Algebra1_DOL3_Review.json', import.meta.url), 'utf8');

let server;
let recording;
let actionsModule;
let kit;

before(async () => {
  const { createServer } = await import('vite');
  server = await createServer({
    configFile: false,
    root: path.resolve(here, '../..'),
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, include: [] },
    resolve: {
      alias: [
        { find: /^firebase\/.*$/, replacement: recorder },
        { find: /^.*\/firebase(?:App)?(?:\.js)?$/, replacement: recorder },
      ],
    },
  });
  recording = await server.ssrLoadModule(recorder);
  actionsModule = await server.ssrLoadModule('/src/app/teacher/workspaceAssignmentActions.js');
  kit = await server.ssrLoadModule('/src/app/teacher/teacherAuthoringKit.js');
});

after(async () => {
  delete globalThis.__BROWSER_CARRIES_DISTRICT__;
  await server?.close();
});

/** A stored assignment: a real lesson, compiled and stored, stamped with `district`. */
const storedAssignment = (district) => {
  const compiled = compileTeacherImport(LESSON);
  assert.equal(compiled.model.isValid, true, compiled.model.errors.join('\n'));
  const patch = canonicalV5PersistencePatch(compiled.model.assignmentV5);
  return { ...patch, id: 'source-1', title: patch.title || 'Source', district };
};

/** Duplicate `assignment` with the switch as given; the record it creates. */
const duplicate = async (assignment, switchOn) => {
  globalThis.__BROWSER_CARRIES_DISTRICT__ = switchOn;
  const failures = [];
  const actions = actionsModule.createAssignmentActions({
    authoringKit: async () => kit,
    requireAuthoringKit: () => kit,
    fetchAssignments: async () => [],
    toastSuccess: () => {},
    toastError: (title, message) => failures.push(`${title}: ${message}`),
    toastInfo: () => {},
    toastWarning: () => {},
    user: { uid: 'teacher-uid', email: 'teacher@example.test' },
    assignments: [],
  });
  const before_ = recording.created.length;
  await actions.handleDuplicateAssignment(assignment);
  assert.deepEqual(failures, [], 'the copy is made');
  assert.equal(recording.created.length, before_ + 1, 'one record is created');
  const made = recording.created.at(-1);
  assert.equal(made.path, 'assignments');
  return made.data;
};

/** The recorder's db, carrying a signed-in teacher whose token names `claim` (as src/firebase.js wires it, switch on). */
const signInWithClaim = async (claim) => {
  const listeners = [];
  const user = { uid: 'teacher-uid', getIdTokenResult: async () => ({ claims: claim === undefined ? {} : { district: claim } }) };
  const auth = { currentUser: user };
  carryCallerDistrict(recording.db, auth, (_auth, next) => { listeners.push(next); });
  listeners.forEach((next) => next(user));
  await recording.db.callerDistrictReady();
};

test('off: a copy of a stamped assignment carries no district at all', async () => {
  const copy = await duplicate(storedAssignment('district-a'), false);
  assert.equal(Object.hasOwn(copy, 'district'), false);
  assert.match(copy.title, /\(Copy\)$/, 'it is the copy');
});

test('on: the copy carries the caller\'s own district, never the source\'s', async () => {
  await signInWithClaim('district-b');
  const copy = await duplicate(storedAssignment('district-a'), true);
  assert.equal(copy.district, 'district-b');
});

test('on, with no claim on the token: the copy carries none', async () => {
  await signInWithClaim(undefined);
  const copy = await duplicate(storedAssignment('district-a'), true);
  assert.equal(Object.hasOwn(copy, 'district'), false);
});
