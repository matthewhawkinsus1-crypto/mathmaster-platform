// THE TEACHER'S ASSIGNMENT ACTIONS, RUN AS WRITTEN.
//
// The intake, compile, review and publish (src/app/teacher/workspaceAssignmentActions.js,
// with assignmentPreflightControls.js opening the review), loaded through Vite as
// the bundler loads them, with Firebase replaced by a recorder
// (helpers/recordingFirebase.mjs). A test drives them as the teacher does (paste a
// lesson, confirm the review) and reads what opened and what was written, not
// the source text.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const recorder = path.join(here, 'recordingFirebase.mjs');

export const ONE_CLASS = [{ classId: 'class-a', period: '1', name: 'Period 1', course: 'algebra1', courseLevel: 'standard', status: 'active' }];

/** Start the actions; call close() in the suite's after(). */
export async function startTeacherActions({ classes = ONE_CLASS } = {}) {
  const { createServer } = await import('vite');
  const server = await createServer({
    configFile: false,
    root: path.resolve(here, '../../..'),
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
  const recording = await server.ssrLoadModule(recorder);
  const actionsModule = await server.ssrLoadModule('/src/app/teacher/workspaceAssignmentActions.js');
  const kit = await server.ssrLoadModule('/src/app/teacher/teacherAuthoringKit.js');
  const publishingIntent = await server.ssrLoadModule('/src/platform/authoring/lessonPublishingIntent.js');
  const preflightControls = await server.ssrLoadModule('/src/app/teacher/controls/assignmentPreflightControls.js');
  const state = { preflight: null, assignments: [], dates: null, toasts: [] };
  const controls = preflightControls.createAssignmentPreflightControls(() => publishingIntent, (next) => { state.preflight = next; });

  /** The teacher's actions as the workspace builds them on a render, from the current state. */
  const actions = (overrides = {}) => actionsModule.createAssignmentActions({
    allStudents: [],
    assignmentFolderPaths: [],
    assignmentPreflight: state.preflight,
    assignments: state.assignments,
    authoringKit: async () => kit,
    requireAuthoringKit: () => kit,
    autoPublishAssignmentPackageToClassroom: async () => ({ status: 'skipped' }),
    classes,
    confirmAction: async () => true,
    editingAssignmentDates: state.dates,
    fetchAssignments: async () => state.assignments,
    gradingPeriodSettings: null,
    openAssignmentPreflight: controls[1],
    questionEditorAssignment: null,
    saveAssignmentFolderPaths: async () => {},
    // React's setter: a value, or a function of the current one.
    setAssignmentPreflight: (next) => { state.preflight = typeof next === 'function' ? next(state.preflight) : next; },
    setAssignmentPreflightBusy: () => {},
    setEditingAssignmentId: () => {},
    setQuestionEditorAssignment: () => {},
    toastError: (title, message) => state.toasts.push(`error: ${title}: ${message}`),
    toastInfo: () => {},
    toastSuccess: () => {},
    toastWarning: (title, message) => state.toasts.push(`warning: ${title}: ${message}`),
    user: { uid: 'teacher-uid', email: 'teacher@example.test' },
    V5_COMPILER_PLUMBING_ERROR: controls[0],
    ...overrides,
  });

  /** Paste `lesson` into the intake; what it returns. The review it opens, if any, is state.preflight. */
  const paste = async (lesson, sourceName = 'lesson.json') => {
    state.preflight = null;
    return actions().handleAssignmentJsonReady({ text: JSON.stringify(lesson), sourceName });
  };

  /** Import the lesson through the teacher's intake (paste), which opens the review. */
  const importLesson = async (lesson) => {
    const result = await paste(lesson);
    assert.equal(result.ok, true, (result.errors || []).join('\n'));
    return state.preflight;
  };

  /** Publish the open review as the teacher confirms it; the records the publish wrote, as the server stores them. */
  const confirmReview = async (assignmentV5 = null) => {
    const review = state.preflight;
    assert.ok(review, 'a review is open');
    const before = recording.created.length;
    state.toasts = [];
    await actions().confirmAssignmentPreflight({ draft: review.initialDraft, assignmentV5: assignmentV5 || review.assignmentV5 });
    assert.deepEqual(state.toasts.filter((toast) => toast.startsWith('error')), [], 'the publish succeeds');
    const written = recording.created.slice(before);
    written.forEach(({ path: collectionPath, id, data }) => recording.stored.set(`${collectionPath}/${id}`, data));
    const assignmentsWritten = written.filter(({ path: p }) => p === 'assignments').map(({ id, data }) => ({ id, ...data }));
    state.assignments.push(...assignmentsWritten);
    return {
      assignments: assignmentsWritten,
      labs: written.filter(({ path: p }) => p === 'modelingLabDefinitions').map(({ id, data }) => ({ id, ...data })),
      commits: [...new Set(written.map(({ batch }) => batch))],
    };
  };

  /** Publish the open review, expecting a refusal: the toast it gives, and that nothing was written. */
  const refusedReview = async (assignmentV5 = null) => {
    const review = state.preflight;
    const before = recording.created.length;
    state.toasts = [];
    await actions().confirmAssignmentPreflight({ draft: review.initialDraft, assignmentV5: assignmentV5 || review.assignmentV5 });
    assert.equal(recording.created.length, before, 'nothing was written');
    const refusal = state.toasts.find((toast) => toast.startsWith('error'));
    assert.ok(refusal, 'the publish is refused');
    return refusal;
  };

  const loadModule = (url) => server.ssrLoadModule(url);
  const close = async () => { await server.close(); };

  return { actions, close, confirmReview, controls, importLesson, kit, loadModule, paste, recording, refusedReview, state };
}
