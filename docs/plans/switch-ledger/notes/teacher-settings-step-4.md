# Teacher settings, step 4: points off for late days

Box **b**: behind `LATE_POINTS` (`functions/shared/teachingSettingsSwitch.mjs`), which is off and also needs `LESSON_RULES`. The owner's yes to build it: Q577 to Q580, 26 December 2026. Turning it on is its own question.

**With the switch off, nothing changes:** the three choices are not in the list, no answer is marked with late points, and the build folds the words and the browser's reading of them out. Some lines act whatever the switch says, and only on a field nothing writes while it is off: the server's graders read `latePoints` where a record has it, a browser's claim of it is dropped, and time given to a student takes it off.

**With it on:** a late answer in Classwork, Practice or a Quiz keeps a share of its credit, by the rule its lesson was given with. Decided once, when it is marked, and stored on the question.

**What does not change:** a lesson given before, a class whose teacher chose nothing, Warm-Ups, exit tickets, Tests, work done on time, a teacher's own score, and what the skills pages say a student knows.

Held by `tests/platform/latePoints.test.mjs`, `lessonRulesHeldToday.test.mjs` and `gradeEntryStorage.test.mjs`.

**Cut again after audit nine.** Time given after an answer was marked counts its late days again, so part of the points can come back, for an extension, an absence, a Late Pass, a due date moved later (`writeLessonRules` goes on to it) and more time in a student's plan (`returnLatePointsForPlan`, a new function that ends before it reads anything while the switch is off). The day an answer counts as given on is main's own rule for late arrivals (`answerCountsFrom`), asked only for a lesson with a late rule. Off, ingestion asks one question of the lesson, gets no, and marks as before.
