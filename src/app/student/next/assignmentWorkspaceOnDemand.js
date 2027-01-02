/*
 * What App.jsx's assignmentWorkspaceView.jsx is while NEW_STUDENT_VIEW is on
 * (scripts/lib/studentHomeOnDemand.mjs). With the switch off nothing calls
 * this file, and the build leaves it out.
 *
 * An assignment's screen is about 18 KB of the first load, and Home shows none
 * of it. Here it is fetched as soon as Home is on the page
 * (useStudentScreenPrefetch.js). Once it is here an assignment opens as it
 * did: App draws the screen in the same draw, and the question's code, which
 * always loaded on demand, comes in under it. Before that it waits where the
 * question's code does, at AppShell's boundary, which also reports a file that
 * cannot load.
 *
 * What saves an answer stays in the first load (the owner's call,
 * tests/platform/firstLoadStudentScreens.test.mjs): only the drawing moved.
 */
import { createElement, lazy, useState } from 'react';

let here = null;
const load = () => (globalThis.__NEW_STUDENT_VIEW__ ? import('./AssignmentWorkspaceScreen.js').then((module) => { here = module.default; return module; }) : null);
const Later = globalThis.__NEW_STUDENT_VIEW__ ? lazy(() => {
  // The question's code beside it, not after it.
  import('../../../QuestionEngineGate.jsx').catch(() => { /* the question's own load reports it */ });
  return load();
}) : null;

/** Fetches the screen's code. A file that cannot load is asked for again, and reported, when an assignment is opened. */
export const fetchAssignmentWorkspace = () => load()?.catch(() => {});

// The screen itself once its code is here: a lazy one always waits a moment, and the whole app would wait with it.
// Chosen once for each visit, so what the student typed is never mounted again.
function AssignmentWorkspace(props) {
  const [Screen] = useState(() => here || Later);
  return createElement(Screen, props);
}

export const createAssignmentWorkspaceView = (...args) => [
  (preview = false) => createElement(AssignmentWorkspace, { args, preview }),
];
