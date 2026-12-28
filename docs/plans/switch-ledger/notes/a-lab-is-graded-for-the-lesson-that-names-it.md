# A lab is graded only for the lesson that names it

**What changed.** `submitModelingLab` already asked two things before grading a modeling lab: that the lab's private criteria name the lesson the student sent, and that the student is in that lesson's audience. It now asks a third: that a question of that lesson carries the lab's id. If none does, it refuses with "The modeling lab is not attached to this assignment." and grades and writes nothing.

**Why.** A publish writes the lab's id in two places in one commit: on the lesson's lab question and on the criteria. The callable read only the second. The lesson is the record the teacher sees and edits, so it is the one that should decide which labs it has.

**What a person sees.** Nothing, for a lab opened from its lesson: the browser sends the id it read from the lesson's own question (`src/QuestionEngine.jsx`, `src/services/modelingLabService.js`), which is the id the publish wrote on both records. The refusal is reached only by a request that names a lab the lesson does not carry.

**Order.** The new question is asked after the audience check, so a student the lesson is not assigned to is told what they were always told (the isolation suite's tables are unchanged and pass as they are).

**Where.** `functions/shared/lessonNamesLab.mjs` (the question, with its tests in `tests/platform/lessonNamesLab.test.mjs`), one line in `functions/mathPathFunctions.js`, and cases in `tests/integration/modelingLabAttempts.test.mjs` run on the emulator. Three fixtures gave a lesson a lab without naming it and now name it: `tests/platform/districtWrappedMathPath.test.mjs`, `tests/integration/modelingLabAttempts.test.mjs`, and the isolation world, where the lab now has a lesson of its own (`callableIsolationWorld.mjs`, `callableIsolationCases.mjs`).

**A count the owner can take first.** `scripts/count-labs-not-named-by-lesson.mjs` reads the lessons and the criteria and prints numbers only: the lab questions that agree with their criteria (graded as before), the ones refused today already (no criteria on record, or criteria that name another lesson), and the criteria records no question of their lesson names, which are the only records the new refusal applies to. It has no write in it (`tests/platform/labsNotNamedByLesson.test.mjs` runs it against a store that throws on any write), reads only `assignmentId` from the criteria, and goes through the one opener like every operator tool:

    node scripts/count-labs-not-named-by-lesson.mjs --project <project-id> --confirm-project <project-id> [--out <new-directory>]

**Not run for this change.** The count has been run only against the local emulator with made-up lessons. Nothing was counted in any real project, so how the stored lessons stand is not known from here. A publish cannot produce a lesson and criteria that disagree; a hand edit could.
