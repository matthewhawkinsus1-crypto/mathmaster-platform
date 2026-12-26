/*
 * THE NEW TEACHER VIEW'S SCREENS, AND WHAT EACH IS GIVEN
 * (docs/plans/2026-12-07-teacher-view-redesign.md; review of the stack,
 * finding C).
 *
 * The workspace (./TeacherWorkspace.jsx) is in every teacher's first load.
 * It drew each of the new view's screens itself, so every screen's list of
 * props rode in that first load for a view that is off by default, and the
 * first load went over its budget (scripts/check-first-load-budget.mjs).
 * Now the workspace draws one piece, <NewViewScreens w={...} />, and names
 * in `w` what these screens read; which screen is drawn on which tab, and
 * what each is given, is here, fetched with the switch
 * (./nextViewPanels.js).
 *
 * `w` holds the workspace's own values and handlers, under the workspace's
 * own names: nothing is computed here but the choice of screen. Each screen
 * is fetched when it is first drawn.
 *
 *   home                 the new Home
 *   actionCenter         Grading → To review
 *   grades (view grid)   Grading → Class grid
 *   rewards              Families → Points & passes
 *   classes (view classSettings)   Setup → Class settings (phase 6)
 *   parentContacts       Families → the contact to-do, above the classic
 *                        Parent Contact screen (the workspace draws that);
 *                        view failureNotices: Failure notices
 *
 * and, with `part`, one of the two pieces the student page adds to the
 * student's profile (components/teacher/StudentProfileDrawer.jsx `page`):
 * 'studentActions' (Contact family, + Points) and 'studentSections' (the
 * gradebook average, what is open about the student, family and conduct).
 *
 * `part` 'attendance': Class → Attendance, drawn by the classic Attendance
 * History in its own place, with what that screen is given (`given`).
 * `part` 'assignmentFilters': the one filter of Plan → Assignments and Library.
 */
import { Suspense, lazy } from 'react';
import { classToOpenOn, hasScreen } from '../../platform/teacher/nextView/teacherPlaces.js';

const NewTeacherHome = lazy(() => import('../../components/teacher/next/NewTeacherHome.jsx'));
const ToReview = lazy(() => import('../../components/teacher/next/ToReview.jsx'));
const GradebookGrid = lazy(() => import('../../components/teacher/next/GradebookGrid.jsx'));
const PointsAndPasses = lazy(() => import('../../components/teacher/next/PointsAndPasses.jsx'));
const FamiliesContact = lazy(() => import('../../components/teacher/next/FamiliesContact.jsx'));
const FamiliesFailureNotices = lazy(() => import('../../components/teacher/next/FamiliesFailureNotices.jsx'));
const ClassSettingsList = lazy(() => (globalThis.__TEACHING_SETTINGS__ ? import('../../components/teacher/next/ClassSettingsWithStartingValues.jsx') : import('../../components/teacher/next/ClassSettingsList.jsx')));
const AssignmentFilters = lazy(() => import('../../components/teacher/next/AssignmentFilters.jsx'));
const ClassAttendance = lazy(() => import('../../components/teacher/next/ClassAttendance.jsx'));
// The Late Pass panels Points & passes draws; each arrives in its own place. The workspace hands over the others.
const inItsPlace = (load) => {
  const Panel = lazy(load);
  return (props) => <Suspense fallback={null}><Panel {...props} /></Suspense>;
};
const LATE_PASS_PARTS = {
  LatePassClassSettings: inItsPlace(() => import('../../components/rewards/LatePassClassSettings.jsx')),
  LatePassClassLine: inItsPlace(() => import('../../components/rewards/LatePassClassLine.jsx')),
};
const studentPageParts = () => import('../../components/teacher/next/StudentPageParts.jsx');
const StudentPageActions = lazy(() => studentPageParts().then((module) => ({ default: module.StudentPageActions })));
const StudentPageSections = lazy(() => studentPageParts().then((module) => ({ default: module.StudentPageSections })));

/** The screen of the new view that stands on this tab and view, or null when the tab's screen is the classic one. */
export const newViewScreenFor = (teacherTab, view = null) => {
  if (teacherTab === 'home') return 'home';
  if (teacherTab === 'actionCenter') return 'toReview';
  if (teacherTab === 'grades') return view === 'grid' ? 'grid' : null;
  if (teacherTab === 'rewards') return 'rewards';
  // Failure notices is a screen only for a district that has them; without, the view reads as Contact.
  if (teacherTab === 'parentContacts') return view === 'failureNotices' && hasScreen('parentContacts', 'failureNotices') ? 'failureNotices' : 'contact';
  if (teacherTab === 'classes') return view === 'classSettings' ? 'classSettings' : null;
  return null;
};

// The two pieces the student page adds to the student's profile.
function StudentPagePart({ w, part }) {
  const { selectTeacherTab, setActiveClass, classes, user, now } = w;
  const student = w.profileDrawerStudent;
  if (!student) return null;
  if (part === 'studentActions') {
    return (
      <StudentPageActions
        student={student}
        teacherEmail={user.email || ''}
        onContactFamily={(action) => { w.setProfileDrawerStudentId(null); w.setParentContactSourceAction(action); selectTeacherTab('parentContacts'); }}
      />
    );
  }
  return (
    <StudentPageSections
      student={student}
      supportEvents={w.profileDrawerSupportEvents}
      classes={classes}
      teacherEmail={user.email || ''}
      // The server shows a student's TEAMS grades to a root administrator too.
      isRootAdmin={user.isRootAdmin === true}
      nowValue={now}
      // The class Outlook for this student's class. Through the navigation's own way in, so the gradebook's
      // filter and the live focus are reset as on any change of screen (finding 27: it set the tab bare);
      // then TEAMS is scoped to the student's class.
      onOpenOutlook={() => {
        w.setProfileDrawerStudentId(null);
        setActiveClass({ classId: student.classId, classPeriod: student.classPeriod || null });
        selectTeacherTab('gradeTransfer', 'outlook');
        w.setGradeExportScope({ classIds: [student.classId], assignmentId: null, nonce: Date.now() });
      }}
    />
  );
}

export default function NewViewScreens({ w, part = null, given = null }) {
  const { teacherTab, view, handOff, selectTeacherTab, setActiveClass, activeClass, classes, user, now } = w;
  if (part === 'attendance') return <Suspense fallback={null}><ClassAttendance {...given} nv={w} /></Suspense>;
  if (part === 'assignmentFilters') return <Suspense fallback={null}><AssignmentFilters {...given} filter={w.libraryNavigation} onFilter={w.setLibraryNavigation} assignments={w.assignments} /></Suspense>;
  if (part) return <Suspense fallback={null}><StudentPagePart w={w} part={part} /></Suspense>;
  const screen = newViewScreenFor(teacherTab, view);
  const openStudentWork = (classId, assignmentId, studentId) => handOff.openGradebookFor(classId, assignmentId, studentId);
  return (
    <Suspense fallback={<p role="status" className="tn-opening">Opening…</p>}>
      {/* The Gradebook and Schedule are the classic screens, drawn after this by the workspace. This title hides theirs (teacherNext.css .tn-tab-title). */}
      {teacherTab === 'grades' && !screen && <h2 className="tn-tab-title">Gradebook</h2>}
      {teacherTab === 'classes' && !screen && <h2 className="tn-tab-title">Schedule</h2>}

      {screen === 'home' && w.home && (
        <NewTeacherHome
          homeProps={w.home}
          // On the class the card or row is about: the workspace is handed it, since the class it holds is still the last draw's
          // (re-review, finding 14). `classId: null` is "All classes".
          onOpenTab={(tab, classContext, tabView = null) => { if (classContext) setActiveClass(classContext); selectTeacherTab(tab, tabView, classContext || undefined); }}
          onOpenStudentWork={openStudentWork}
        />
      )}

      {/* Grading → To review: what waits on the teacher's judgement, in one queue. It reads what Home is given. */}
      {screen === 'toReview' && w.home && (
        <ToReview
          homeProps={w.home}
          onOpenStudentWork={openStudentWork}
          studentControls={w.teacherClassControls}
          actionItems={w.teacherActionItems}
          actionItemsLoading={w.actionGradeScope.loading === true}
          onOpenAction={w.openActionWorkflow}
          onOpenTab={selectTeacherTab}
        />
      )}

      {/* Grading → Class grid: the top bar's class at a glance, read-only. A view of the gradebook's tab. */}
      {screen === 'grid' && (
        <GradebookGrid
          classRecord={classes.find((entry) => entry.classId === activeClass.classId) || null}
          students={w.studentsInActiveClass}
          assignments={w.assignments}
          gradingPeriodSettings={w.gradingPeriodSettings}
          hasRecords={w.teacherStudentDataMode === 'full'}
          hasPracticePass={w.gradebookHasPracticePass}
          onOpenWork={(assignmentId, student) => handOff.openGradebookFor(activeClass.classId, assignmentId, student.id)}
          onOpenAssignment={(assignmentId) => handOff.openGradebookFor(activeClass.classId, assignmentId)}
          onOpenStudent={w.setProfileDrawerStudentId}
          onOpenTeams={() => selectTeacherTab('gradeTransfer')}
          nowMs={now}
          classes={classes}
          onSelectClass={setActiveClass}
        />
      )}

      {/* Families → Points & passes: one class's rewards and passes on one page. */}
      {screen === 'rewards' && (
        <PointsAndPasses
          classes={classes}
          students={w.allStudents}
          assignments={w.assignments}
          activeClassId={activeClass.classId}
          onSelectClass={setActiveClass}
          user={user}
          nowMs={now}
          onOpenAssignment={w.openAssignmentHub}
          onChangeAssignment={w.beginEditAssignmentSetup}
          parts={{ ...w.parts, ...LATE_PASS_PARTS }}
        />
      )}

      {/* Families → Failure notices: a view of Parent Contact's tab, on the top bar's class. */}
      {screen === 'failureNotices' && (
        <FamiliesFailureNotices
          classes={classes}
          contacts={w.parentContacts}
          activeClassId={activeClass.classId}
          teacherEmail={user.email || ''}
          isRootAdmin={user.isRootAdmin === true}
          nowValue={now}
          // The Outlook link names its class: the tab opens on it (the workspace is handed the class).
          onOpenTab={(tab, tabView = null, classContext = null) => { if (classContext) setActiveClass(classContext); selectTeacherTab(tab, tabView, classContext || undefined); }}
        />
      )}

      {/* Families → Contact: what is owed, above today's Parent Contact screen, which follows unchanged. */}
      {screen === 'contact' && (
        <FamiliesContact
          students={w.allStudents}
          classes={classes}
          supportEvents={w.studentSupportEvents}
          parentContacts={w.parentContacts}
          activeClassId={activeClass.classId}
          nowValue={now}
          teacherEmail={user.email || ''}
          onContact={w.setParentContactSourceAction}
          onCompleteFollowUp={w.completeParentFollowUp}
          onOpenStudent={w.setProfileDrawerStudentId}
          onOpenTab={selectTeacherTab}
        />
      )}

      {/* Setup → Class settings: every per-class setting in one list. A view of the Schedule's tab. */}
      {screen === 'classSettings' && (
        <ClassSettingsList
          {...(globalThis.__TEACHING_SETTINGS__ ? { classes, assignments: w.assignments } : {})}
          classRecord={classes.find((entry) => entry.classId === activeClass.classId) || null}
          // As the navigation opens a screen: a one-class screen (Weekly Path, Pacing) with no class chosen opens on a real class.
          onOpenTab={(tab, tabView = null) => {
            const scopedClass = classToOpenOn(tab, classes, activeClass.classId);
            if (scopedClass) setActiveClass(scopedClass);
            selectTeacherTab(tab, tabView, scopedClass || undefined);
          }}
        />
      )}
    </Suspense>
  );
}
