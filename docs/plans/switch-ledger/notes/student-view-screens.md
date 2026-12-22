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
