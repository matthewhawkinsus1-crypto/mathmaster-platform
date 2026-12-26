// ARCHIVING SEVERAL AT ONCE, AND THE DELETE WINDOW'S CHECK, WHEN THE SERVER STOPS WITHOUT A WORD.
//
// The pop-up's list read "Lesson 5: internal". The controls run as written, loaded as the bundler loads them, with the
// two server calls answering as a function that stops part way does. The made-up school refuses both before they are
// sent (sandbox mode), so no browser check can hold this.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const recorder = path.join(here, 'helpers/recordingFirebase.mjs');
const SAID = 'Something went wrong on our side. Try again in a moment.';
const STOPPED = `const stop = () => async ({ assignmentId }) => {
  if (assignmentId === 'fine') return { success: true };
  throw Object.assign(new Error(assignmentId === 'told' ? 'Another teacher owns this lesson.' : 'internal'), { name: 'FirebaseError', code: assignmentId === 'told' ? 'functions/permission-denied' : 'functions/internal' });
};
export const manageAssignmentLifecycle = stop();
export const getAssignmentEvidenceSummary = stop();`;

let server;
let library;
let removal;
before(async () => {
  const { createServer } = await import('vite');
  server = await createServer({
    configFile: false,
    root: path.resolve(here, '../..'),
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, include: [] },
    plugins: [{
      name: 'server-stops',
      enforce: 'pre',
      resolveId: (id) => (id.endsWith('assessmentLifecycleService.js') ? '\0server-stops' : null),
      load: (id) => (id === '\0server-stops' ? STOPPED : null),
    }],
    resolve: {
      alias: [
        { find: /^firebase\/.*$/, replacement: recorder },
        { find: /^.*\/firebase(?:App)?(?:\.js)?$/, replacement: recorder },
      ],
    },
  });
  library = await server.ssrLoadModule('/src/app/teacher/controls/assignmentLibraryControls.js');
  removal = await server.ssrLoadModule('/src/app/teacher/controls/assignmentDeleteControls.js');
});
after(async () => { await server?.close(); });

/** The factory's controls by name, called with `given` by name and a do-nothing for the rest. */
const controls = (factory, given) => {
  const source = factory.toString();
  const names = source.slice(source.indexOf('(') + 1, source.indexOf(')')).split(',').map((name) => name.trim()).filter(Boolean);
  const made = factory(...names.map((name) => given[name] ?? (() => {})));
  if (!Array.isArray(made)) return made;
  const returned = source.slice(source.lastIndexOf('return [') + 8, source.lastIndexOf(']')).split(',').map((name) => name.trim()).filter(Boolean);
  return Object.fromEntries(returned.map((name, index) => [name, made[index]]));
};

test('archiving several names each lesson that was refused, in words', async () => {
  const told = [];
  const { handleBulkArchive } = controls(library.createAssignmentLibraryControls, {
    confirmAction: async () => true,
    toastError: (title, message) => told.push(title, message),
    toastSuccess: (title) => told.push(title),
    assignments: [{ id: 'stops', title: 'Lesson 5' }, { id: 'told', title: 'Lesson 6' }, { id: 'fine', title: 'Lesson 7' }],
    selectedAssignmentIds: new Set(['stops', 'told', 'fine']),
    fetchAssignments: async () => [],
  });
  await handleBulkArchive(true);
  assert.deepEqual(told, ['2 could not be archived', `Lesson 5: ${SAID} · Lesson 6: Another teacher owns this lesson.`, 'Archived 1 assignment']);
});

test('the delete window says what it could not check, in words', async () => {
  let evidence = null;
  const made = controls(removal.createAssignmentDeleteControls, { setDeleteEvidence: (next) => { evidence = next; } });
  const open = Object.values(made).find((control) => /setDeleteDialog\(assignment\)/.test(control.toString()));
  open({ id: 'stops', title: 'Lesson 5' });
  await new Promise((resolve) => { setTimeout(resolve, 20); });
  assert.deepEqual(evidence, { error: `Could not check this assignment for student work. ${SAID}` });
});
