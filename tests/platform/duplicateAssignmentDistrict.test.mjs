// DUPLICATE MAKES A NEW RECORD: IT NEVER CARRIES THE SOURCE'S DISTRICT.
//
// Duplicate (src/app/teacher/workspaceAssignmentActions.js,
// handleDuplicateAssignment) copies the stored assignment into a new one. Once
// sources are stamped, a copy that kept the source's `district` would be
// refused by the district-key rule (a district key that is not the caller's
// claim), and today's sign-ins carry no claim. So the copy drops it: it carries
// none.
//
// The handler runs as written, loaded through Vite as the bundler loads it,
// with Firebase replaced by a recorder (helpers/recordingFirebase.mjs) and the
// real authoring kit. The source is a real lesson, compiled and stored.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

/**
 * Duplicate `assignment`; the record it creates. `switchOn` sets a build flag
 * that nothing on this branch reads yet: it arrives with the change that lets
 * the browser carry its district, and this test then gains its "on" cases.
 */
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

test('off: a copy of a stamped assignment carries no district at all', async () => {
  const copy = await duplicate(storedAssignment('district-a'), false);
  assert.equal(Object.hasOwn(copy, 'district'), false);
  assert.match(copy.title, /\(Copy\)$/, 'it is the copy');
});
