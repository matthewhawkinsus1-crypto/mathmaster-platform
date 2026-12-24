// LIBRARY, "ASSIGN TO CLASS", THEN "SAVE DATES" WITH NO CLASS TICKED (polish walk row 517).
//
// The boxes closed and nothing said that no class had been given the lesson, while its Library copy took the due dates.
// handleSaveAssignmentDates runs as written, loaded through Vite with Firebase replaced by a recorder
// (helpers/recordingFirebase.mjs). The real screen is journey L of tests/browser/teacherWorkflow/journeys.mjs.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const recorder = path.join(here, 'helpers/recordingFirebase.mjs');
let server;
let recording;
let createAssignmentActions;
before(async () => {
  const { createServer } = await import('vite');
  server = await createServer({
    configFile: false, root: path.resolve(here, '../..'), appType: 'custom', logLevel: 'silent',
    server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] },
    resolve: { alias: [{ find: /^firebase\/.*$/, replacement: recorder }, { find: /^.*\/firebase(?:App)?(?:\.js)?$/, replacement: recorder }] },
  });
  recording = await server.ssrLoadModule(recorder);
  ({ createAssignmentActions } = await server.ssrLoadModule('/src/app/teacher/workspaceAssignmentActions.js'));
});
after(async () => { await server?.close(); });

const LIBRARY = { id: 'lib-1', title: 'Quadratics', schemaVersion: 5, assignedClassIds: [], assignedClassPeriods: [], sections: [] };
const ASSIGNED = { ...LIBRARY, id: 'a-1', assignedClassIds: ['c1'], assignedClassPeriods: ['Period 1'] };
const CLASS = { classId: 'c1', period: 'Period 1', status: 'active' };
const save = async (assignment, { classes = [CLASS], ticked = [] } = {}) => {
  recording.updated.length = 0;
  const said = [];
  const closed = [];
  const say = (tone) => (title, body) => said.push({ tone, title, body });
  const actions = createAssignmentActions({
    assignments: [assignment], classes, allStudents: [], assignmentFolderPaths: [],
    editingAssignmentDates: { dueAt: '2026-12-24T23:59', lateDueAt: '2026-12-30T23:59', assignedClassIds: ticked },
    setEditingAssignmentId: (id) => closed.push(id),
    toastError: say('error'), toastInfo: say('info'), toastSuccess: say('success'), toastWarning: say('warning'),
  });
  await actions.handleSaveAssignmentDates(assignment.id);
  return { said, closed, wrote: recording.updated.length };
};

test('with no class ticked nothing is saved, the boxes stay open, and the teacher is told to choose a class', async () => {
  const { said, closed, wrote } = await save(LIBRARY);
  assert.equal(wrote, 0, 'the Library copy does not take the dates');
  assert.deepEqual(closed, [], 'the boxes stay open');
  assert.deepEqual(said.map(({ tone, title }) => [tone, title]), [['error', 'Choose a class']]);
  assert.match(said[0].body, /Tick at least one class.*Nothing is saved yet/);
});

test('a teacher with no class, or only archived ones, is told to add one', async () => {
  for (const [classes, ticked] of [[[], []], [[{ ...CLASS, status: 'archived' }], []], [[{ ...CLASS, status: 'archived' }], ['c1']]]) {
    const { said, wrote } = await save(LIBRARY, { classes, ticked });
    assert.deepEqual([wrote, said.map((entry) => entry.title)], [0, ['You have no classes yet']]);
  }
});

test('an assignment a class already has still saves its dates', async () => {
  const { said, closed, wrote } = await save(ASSIGNED, { ticked: ['c1'] });
  assert.deepEqual([wrote > 0, closed, said], [true, [null], []]);
});

test('and with every class unticked it saves too: the stop is for a Library copy only', async () => {
  const { said, closed, wrote } = await save(ASSIGNED, { ticked: [] });
  assert.deepEqual([wrote > 0, closed], [true, [null]]);
  assert.ok(!said.some((entry) => entry.title === 'Choose a class'), JSON.stringify(said));
});
