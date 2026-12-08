/*
 * WHAT A TEACHER'S HOME ASKED FOR BEFORE IT DREW, AND DID NOT DRAW (the
 * teacher's first load, second pass).
 *
 * A signed-in teacher downloaded, before Home's heading:
 *
 *   - the five panels the workspace draws closed on every screen (Find, the
 *     Classroom sync review, an assignment's details, a student's drawer and
 *     the support evidence report), about 170 KB gzip with what only they
 *     reach: the question family registry (73 KB), through the Recovery plan
 *     an assignment's details reads, among it;
 *   - MathText, for the prompt of each of Ask my teacher's questions, inside
 *     two folds: with it MathLive (212 KB), whose <math-span> renders a
 *     prompt's mathematics as static markup when it first comes on screen,
 *     and the spoken copies MathDisplay gives a screen reader (17 KB);
 *   - the Spotlight's projector view, drawn by the live monitor only while a
 *     student presents, which draws with MathText too;
 *   - Submission recovery's panel, drawn inside Home's fold of that name once
 *     the teacher has chosen a class and an assignment there.
 *
 * And, since the teacher signals (SP-2), the Live tile's "Worth a
 * conversation", drawn only on the tile of a student whose attempts raised a
 * fact; and Class points' award dialog and activity panel, which the live
 * monitor draws only once the teacher opens one (third pass).
 *
 * Each now arrives when it is first needed (./onDemandCode.js), and the
 * workspace fetches them all while the browser is idle once it has drawn
 * (./teacherPanelPrefetch.js).
 *
 * What each panel does while closed, kept by drawing nothing until it opens:
 * TeacherQuickSearch, ClassroomSyncReview, StudentProfileDrawer and
 * SupportEvidenceReportView draw nothing and hold nothing (the drawer's read
 * of the student's rewards waits for it to open; Ctrl+K is App's own
 * listener). AssignmentHub draws nothing and reports no class to App
 * (onClassChange(null)), which is where App's own value starts, and reports
 * none again as it leaves the page.
 *
 * Opened while the device is offline before anything asked for its code, each
 * says so in its place, in a note the teacher can put away, and opens once the
 * device is back online, unless the teacher is typing in a box by then. Code
 * whose request already failed goes to AppErrorBoundary instead: only a new
 * page can bring it (./onDemandCode.js).
 */
import { closedPanel, drawnPanel, onDemandCode } from './onDemandCode.js';

export const TeacherQuickSearch = closedPanel(() => import('../../components/teacher/TeacherQuickSearch.jsx'), (props) => props.open, "This device is offline. Find opens when it is back online.");
export const ClassroomSyncReview = closedPanel(() => import('../../components/teacher/ClassroomSyncReview.jsx'), (props) => props.proposal, "This device is offline. The Classroom sync review opens when it is back online.");
export const AssignmentHub = closedPanel(() => import('../../components/teacher/AssignmentHub.jsx'), (props) => props.open, "This device is offline. The assignment's details open when it is back online.");
export const StudentProfileDrawer = closedPanel(() => import('../../components/teacher/StudentProfileDrawer.jsx'), (props) => props.open, "This device is offline. The student's details open when it is back online.");
export const SupportEvidenceReportView = closedPanel(() => import('../../components/teacher/SupportEvidenceReportView.jsx'), (props) => props.open, "This device is offline. The support evidence report opens when it is back online.");

// MathText, for Ask my teacher's prompts (components/teacher/StudentQuestionsPanel.jsx).
export const promptMath = onDemandCode(() => import('../../components/common/MathText.jsx'));
// The Spotlight's projector view (components/teacher/LiveClassMonitor.jsx).
export const StudentSpotlightView = drawnPanel(() => import('../../components/teacher/StudentSpotlightView.jsx'), "This device is offline. The Spotlight shows when it is back online.");
// "Worth a conversation" on a Live tile (components/teacher/LiveClassMonitor.jsx), drawn only for a student whose attempts raised a fact.
export const WorthAConversationTile = drawnPanel(() => import('../../components/teacher/WorthAConversation.jsx'), "This device is offline. Worth a conversation shows when it is back online.");
// A student's signals beside each question of an assignment's results (app/teacher/TeacherWorkspace.jsx, the gradebook's student view).
export const QuestionSignalNotes = drawnPanel(() => import('../../components/teacher/QuestionSignalNotes.jsx'), "");
// Worked examples by skill, in an assignment's results (app/teacher/TeacherWorkspace.jsx: the gradebook's class view and student view).
export const WorkedExamplesBySkill = drawnPanel(() => import('../../components/teacher/WorkedExamplesBySkill.jsx'), "");
// Class points on the Live monitor (components/teacher/LiveClassMonitor.jsx): a
// tile's award dialog, mounted as it opens, and the class's activity, drawn
// while its toggle is on.
export const ClassPointsAwardDialog = closedPanel(() => import('../../components/teacher/ClassPointsAwardDialog.jsx'), (props) => Boolean(props.student), "This device is offline. Class points open when it is back online.");
// Today's Live Attendance, drawn while the live monitor's Attendance toggle is on.
export const LiveAttendancePanel = drawnPanel(() => import('../../components/teacher/LiveAttendancePanel.jsx'), "This device is offline. Today's attendance shows when it is back online.");
export const ClassPointsHistoryPanel = drawnPanel(() => import('../../components/teacher/ClassPointsHistoryPanel.jsx'), "This device is offline. Class points activity shows when it is back online.");
// Submission recovery's panel (src/TeacherHome.jsx), mounted again for each class and assignment chosen.
export const StudentPersistenceRecoveryPanel = drawnPanel(() => import('../../components/teacher/StudentPersistenceRecoveryPanel.jsx'), "This device is offline. Submission recovery shows when it is back online.");
// The gradebook's JSX, under the Grades screen's heading (app/teacher/TeacherWorkspace.jsx, ./gradebookTabView.jsx).
export const gradebookView = onDemandCode(() => import('./gradebookTabView.jsx'));
// The root administrator's screen (app/teacher/TeacherWorkspace.jsx, ./administrationView.jsx), asked for as the workspace draws for that account.
export const administrationView = onDemandCode(() => import('./administrationView.jsx'));
// The Assignments screen's JSX (app/teacher/TeacherWorkspace.jsx, ./assignmentsTabView.jsx), which the screen waits for with the authoring code.
export const assignmentsView = onDemandCode(() => import('./assignmentsTabView.jsx'));
// The new teacher view (docs/plans/2026-12-07-teacher-view-redesign.md): its
// frame and its Home, asked for only by a teacher who turned the switch on,
// and named here, not in app/lazyScreens.js, so a student's page carries no
// line of it.
export const TeacherRail = drawnPanel(() => import('../../components/teacher/next/TeacherRail.jsx'), "");
export const TeacherTopBar = drawnPanel(() => import('../../components/teacher/next/TeacherTopBar.jsx'), "This device is offline. The new teacher view opens when it is back online.");
// Grading (phase 2): the To review queue and the gradebook's class grid.
export const ToReview = drawnPanel(() => import('../../components/teacher/next/ToReview.jsx'), "This device is offline. To review opens when it is back online.");
export const GradebookGrid = drawnPanel(() => import('../../components/teacher/next/GradebookGrid.jsx'), "");
// Families (phase 4): the contact to-do above Parent Contact, and Failure notices as its own tab.
export const FamiliesContact = drawnPanel(() => import('../../components/teacher/next/FamiliesContact.jsx'), "");
export const FamiliesFailureNotices = drawnPanel(() => import('../../components/teacher/next/FamiliesFailureNotices.jsx'), "This device is offline. Failure notices open when it is back online.");
// The student page (phase 5): what the new view adds to the student's profile, drawn with it.
const studentPageParts = () => import('../../components/teacher/next/StudentPageParts.jsx');
export const StudentPageActions = drawnPanel(() => studentPageParts().then((module) => ({ default: module.StudentPageActions })), "");
export const StudentPageSections = drawnPanel(() => studentPageParts().then((module) => ({ default: module.StudentPageSections })), "");
export const NewTeacherHome = drawnPanel(() => import('../../components/teacher/next/NewTeacherHome.jsx'), "This device is offline. Home opens when it is back online.");
// Families → Points & passes, the new view's page for a class's rewards and
// passes (and its address in both views).
export const PointsAndPasses = drawnPanel(() => import('../../components/teacher/next/PointsAndPasses.jsx'), "This device is offline. Points & passes opens when it is back online.");
