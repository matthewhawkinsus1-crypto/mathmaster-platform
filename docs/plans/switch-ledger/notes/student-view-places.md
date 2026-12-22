# The new student view's places: why each hunk has its box

Lane `claude/lane-student-view-places`, slice 6: My Path, Recovery, the Test
Cycle with its Corrections and reviews, Tests, and My Rewards. They stay
today's screens. No server function, rule or Firestore record is new or changed.

## The switch

`NEW_STUDENT_VIEW` (`src/platform/student/newStudentViewSwitch.js`), **false**.
What proves off changes nothing is the whole build: two exact builds, before
and after the slice, then `diff -r`: no difference in any file.

## Every hunk is (b)

- **`src/app/lazyScreens.js`**: five screens are chosen in a fold whose off side
  is today's line, word for word. `tests/platform/helpers/newStudentScreens.mjs` reads the
  file as the build ships it, for the tests that hold those lines.
- **`SectionRecoveryRunner.jsx`, `PathSessionPlayer.jsx`, `TestCycleCard.jsx`,
  `TestCycleCorrections.jsx`, `SecureExamReview.jsx`**: folded spread props
  only, on each screen's own Back button and on the box round a question. They
  import nothing: an import from a later file moves the build's files.
- **New files**, reached only from there: `studentPlaceLoad.js`, which is small
  because it joins the first load of a build with the switch on, and what it
  fetches with a place: `studentPlaceSlot.js`, `StudentPlace.jsx`,
  `studentPlaceState.js`, `studentPlaces.css`.

`tests/platform/newStudentViewPlaces.test.mjs` holds the shape of every one.

**With the switch on**, a device opted in makes the reads, server calls and
writes it makes today, counted place by place in
`tests/browser/newStudentViewPlaces.mjs`.

- **"Hide grade" on the places** (`WeeklyPathGoalPanel.jsx`, `TestCycleCard.jsx`, `SecureExamReview.jsx`): each number is
  `{switch ? mathmasterPlace?.placeGrade(x) ?? x : x}`. The off side is today's `{x}`; a test holds the three copies equal.
