# The new student view's screens: why each hunk has its box

Lane `claude/lane-student-view-screens`. The slice list is
`docs/plans/2026-12-19-student-view-build-design-check.md` section 8, on
`claude/lane-student-view-build`. No server function is new or changed, no rule
changes, and no screen writes a Firestore record of its own.

## The switch

`NEW_STUDENT_VIEW` (`src/platform/student/newStudentViewSwitch.js`), **false**
in every patch. **What proves off changes nothing** is the whole build: two
exact builds, `main` and the slice, then `diff -r`: no difference in any file.
`tests/platform/newStudentViewFold.test.mjs` holds the folds that make it so.

## Slice 3, Assignments and an assignment's page: every hunk is (b)

- **`src/App.jsx`** (2 hunks): one spread each on `<StudentAssignmentsCenter>`
  and `<StudentAssignmentResult>`, handing the new screens the student, the
  Late Pass wiring, the reward wallet and (the list only) Weekly Math Path.
  Off, `...(undefined ? {...} : null)` folds away.
- **`src/app/lazyScreens.js`** (3 hunks): the import; one folded `if` in the
  screens' own wrapper; one folded `if` that names the two new files. The
  declarations of today's screens are not touched.
- **New files**, reached only from there: `src/app/student/next/studentNextScreen.js`,
  `src/components/student/next/StudentNext*.jsx`, `useStudentNextLatePass.js`,
  `studentNextScreens.css`, `src/platform/student/nextView/studentNextWork.js`.

**With the switch on**, the new screens read the student's own Late Pass uses
and the Late Pass policy through the two loaders My Rewards uses today
(`studentLatePass` in `src/App.jsx`), once when Assignments opens and once on a
closed assignment's page. Both are reads the rules already allow a student.

## Slice 4, Home: every hunk is (b)

- **`src/App.jsx`** (1 hunk): one folded spread on `<StudentDashboardView>`,
  handing Home what App already works out for Grades and Assignments.
- **`src/components/student/StudentDashboardView.jsx`** (1 hunk): one folded
  `if`, just before today's `return`. It imports nothing: an import there, off,
  makes a file shared by two others and moves every hash (tried, do not).
- **`src/app/lazyScreens.js`** (1 hunk): two lines inside slice 3's folded `if`.
- **New files**: `src/components/student/next/StudentNextHome.jsx`,
  `src/platform/student/nextView/studentNextHome.js`; and Home's rules in
  `studentNextScreens.css`.

**With the switch on**, Home reads the student's own Late Pass uses, once a
visit, after it has painted and the browser is idle, so that an open Late Pass
is on Home as the design draws it (the integrator's ruling, 22 December). It
does not read the policy: Home offers no pass. The TEAMS answer is the one
`useReopenedWork.js` already asks for.

## The "Hide grade" join (after the frame lane's slice 2b): every hunk is (b)

Home, Assignments and the assignment page read the one choice in
`studentGradeHidden.js`, and Home on a phone has a "Hide" button beside the
grade. No hunk is in a shared file, and there is no new read.

## Today's Home on demand (after slice 6): every hunk is (b)

With the switch on, `vite.config.js` resolves App.jsx's import of today's Home
to `src/app/student/next/studentHomeOnDemand.js`, so only the Home that is drawn
is fetched, and App.jsx asks for it, folded, when sign-in names the student.
With the switch off there is no such alias, `StudentDashboardView.jsx` is
main's file again, and the build is main's by `diff -r`. No new read.
