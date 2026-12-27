// WHAT R4 HIDES, BY NAME: the one exception to the measure "while one district is known, whoever works today still does"
// (the integrator's ruling of 2026-12-27).
//
// A list that asks `district == the caller's` never returns a record with no label, and Firestore cannot ask for "mine
// or missing". R2's server lists serve such a record while one district is known; these seven browser lists do not. So
// R4 is released only when readiness line 3 is READY for each collection named here, counted that day
// (docs/plans/2026-12-14-january-switch-order.md, step 5).
//
// tests/platform/r4HidesByName.test.mjs holds this table to the code: a list that starts to ask by district and is not
// here fails it. tests/rules/listsAsBeforeR4.test.mjs measures each row on the emulator. `row` is the inventory's
// (districtListQueries.mjs). `seen` is how a hidden record shows itself, for whoever answers a teacher's message.
export const R4_HIDES = Object.freeze([
  { row: 1, site: 'src/App.jsx', collection: 'assignments', who: 'every teacher', hides: 'a lesson, when they sign in', seen: 'a lesson is missing from the teacher\'s lists' },
  { row: 2, site: 'src/App.jsx', collection: 'assignments', who: 'every teacher', hides: 'a lesson, on the listener held while they sign in', seen: 'as row 1' },
  { row: 3, site: 'src/app/shell/useAssignmentListeners.js', collection: 'assignments', who: 'every teacher', hides: 'a lesson, on the live list', seen: 'as row 1' },
  { row: 4, site: 'src/App.jsx', collection: 'classes', who: 'every teacher', hides: 'a class', seen: 'a class is missing from the teacher\'s class list, though its students are still on the roster' },
  { row: 5, site: 'src/App.jsx', collection: 'grades', who: 'the root administrator', hides: 'a student, on the pages that read whole student records', seen: 'a student is on the sign-in list and missing from the administrator\'s other pages' },
  { row: 7, site: 'src/platform/teacher/teacherClassControls.js', collection: 'studentAssignmentOverrides', who: 'the root administrator', hides: 'a student\'s own controls on a lesson (excused, reopened, more time)', seen: 'a student who is excused or has more time does not show it to the administrator; their teacher and the student still see it' },
  { row: 8, site: 'src/platform/assignments/studentAssignmentScope.js', collection: 'assignments', who: 'every student', hides: 'a lesson of their class they have no work on yet', seen: 'a lesson is missing for the whole class; a student who has already worked on it still has it' },
].map(Object.freeze));

/** The collections whose every record must carry a district before R4 is released. */
export const R4_COUNTED = Object.freeze([...new Set(R4_HIDES.map(({ collection }) => collection))].sort());
