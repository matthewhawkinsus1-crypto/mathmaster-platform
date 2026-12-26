/*
 * THE CLOSED PANELS' CODE AND HOME'S MATH, FETCHED WHILE THE BROWSER IS IDLE
 * (the teacher's first load, second pass).
 *
 * ./teacherPanels.js names what a teacher's Home asked for before it drew and
 * did not draw: the five panels the workspace draws closed, the math of Ask my
 * teacher's prompts, the Spotlight's projector view and Submission recovery's
 * panel. Each arrives when it is first needed; this fetches them all once the
 * workspace has drawn (once Home has drawn, for a teacher who lands there), so
 * a panel opens and a question's prompt draws as quickly as when they came
 * with Home: once per page, never when the device asks to save data, not while
 * it is offline (the student screens' idle prefetch, app/student/
 * studentScreenPrefetch.js, as the authoring code's, ./authoringKitLoader.js).
 *
 * Find is asked for at once, as the workspace draws, not when the browser is
 * idle, and on a device that saves data too (2.4 KB): it opens on a keystroke,
 * App's Ctrl+K, and what is typed after it reaches its box only once its code
 * is here. Asked for later, a name typed straight after Ctrl+K went to the
 * box that had focus. Never while the device is offline: then once it is back.
 *
 * Its own module, which only the workspace imports: Home's own modules take
 * what they draw from ./teacherPanels.js, and the student screens' prefetch
 * stays in the chunk it shares with App.
 */
import { createIdlePrefetch } from '../student/studentScreenPrefetch.js';
import { onDemandCode, whenOnline } from './onDemandCode.js';
import {
  AssignmentHub, ClassPointsAwardDialog, ClassPointsHistoryPanel, ClassroomSyncReview, LateAnswersPanel, LiveAttendancePanel, PromptLine, QuestionSignalNotes, StudentPersistenceRecoveryPanel,
  StudentProfileDrawer, StudentSpotlightView, SupportEvidenceReportView, TeacherQuickSearch, WorkedExamplesBySkill, WorthAConversationTile, assignmentsView,
  gradebookView, promptMath,
} from './teacherPanels.js';

// In the order a teacher is likeliest to want them.
export const TEACHER_PANEL_PREFETCH = Object.freeze([
  PromptLine, LateAnswersPanel, AssignmentHub, StudentProfileDrawer, TeacherQuickSearch, promptMath, gradebookView, assignmentsView, SupportEvidenceReportView, ClassroomSyncReview, StudentSpotlightView,
  StudentPersistenceRecoveryPanel, WorthAConversationTile, LiveAttendancePanel, ClassPointsAwardDialog, ClassPointsHistoryPanel, QuestionSignalNotes, WorkedExamplesBySkill,
]);

// What this browser keeps of the teacher's records, deleted when it should go (./storedCopy.js).
const storedCopy = onDemandCode(() => import('./storedCopy.js'));
export const LOG_OUT_WAIT_MS = 1500;
/** Sign out, then delete them. Code that is late or cannot arrive never holds up the sign-out: the delete is owed, to the next Home. */
export const logOutAndDelete = (signOut, code = storedCopy) => Promise.race([
  code.load(), new Promise((_, late) => { setTimeout(late, LOG_OUT_WAIT_MS); }),
]).then((copy) => copy.logOut(signOut), () => {
  try { localStorage.setItem('mathmaster.storedCopy.v1', '{"ids":[],"due":true}'); } catch { /* storage blocked: nothing can be owed */ }
  return signOut();
});
let typed = false;
/** A visit to Home, from its first moment: anything typed on it is not to be lost to a new page. Returns the end of the visit. */
export const visitHome = (doc = document) => {
  const onInput = () => { typed = true; };
  typed = false;
  doc.addEventListener('input', onInput, true);
  return () => doc.removeEventListener('input', onInput, true);
};
export const HOME_AT_REST_MS = 4000;
/** Once Home has stood for a moment: has a student left this teacher? Returns a cancel for the effect that asked. */
export const followStoredCopy = (roster, win = browserWindow()) => {
  let home = true;
  let cancelLoad = () => {};
  const timer = win.setTimeout(() => {
    cancelLoad = whenOnline(win, () => storedCopy.load().then((copy) => (home ? copy.followRoster(roster, () => home && !typed) : null), () => {}));
  }, HOME_AT_REST_MS);
  return () => { home = false; win.clearTimeout(timer); cancelLoad(); };
};

const prefetchOnce = createIdlePrefetch();
const browserWindow = () => (typeof window !== 'undefined' ? window : null);
/** Ask for Find now and the rest when the browser is next idle; returns a cancel for the effect that asked. */
export const prefetchTeacherPanels = (win = browserWindow()) => {
  const cancelFind = whenOnline(win, () => TeacherQuickSearch.prefetch());
  const cancelRest = prefetchOnce(TEACHER_PANEL_PREFETCH, win);
  return () => { cancelFind(); cancelRest(); };
};
