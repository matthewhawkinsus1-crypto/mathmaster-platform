# A review of an existing lesson is held only by what it changes

**On top of `setup-edit-guard`. Box d: a fix, no new words, no switch.**

**Before.** "Review / Edit Setup" on a lesson in an Honors class, when the lesson lacks Honors depth, kept "Save Setup" grey ("1 thing still to fix"). Not even a due date could be moved. Once students have work in the lesson its questions cannot change either, so that review could never be saved.

**After.** A rule the lesson already broke when the review opened does not hold Save, unless this review changes what that rule reads. The Honors panel still shows what depth is missing.

| Rule | Holds Save again when this review |
|---|---|
| Title | changes the title and leaves it empty |
| Due date missing | changes the due date or adds a class |
| Late date, release date | changes either date the rule compares |
| Honors depth | adds a class, or takes depth out of the questions |
| DOL window | changes the DOL setting or its minutes |
| Lesson checks | brings in an error that was not there |

**What does not change.** Creating a lesson, or giving a Library lesson to a class: every rule holds as before. The save still runs its own checks on the questions.

**Limits.** A saved secure Test still waits for the server's check, because Save asks the server again. A saved lesson whose questions fail today's checks still cannot be opened in this review at all. A message says so; Dates & Classes still moves its dates.

**First load.** Nothing: these files load when a review opens.

**Tests.** `tests/platform/setupReviewStandingBlockers.test.mjs`; steps G5 and G6 of `tests/browser/teacherWorkflow/setupGuardJourneys.mjs`, desktop and phone.
