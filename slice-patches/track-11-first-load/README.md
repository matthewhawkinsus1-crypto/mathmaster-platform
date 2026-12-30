# Track 11: owner-gated patches, NOT APPLIED

**None of these may be applied before the owner's yes, by number.** Each names its question; the number goes where the patch says `Q____`.

Base of each: `claude/lane-after-release-set` at `225bf1b91d64fed41e08fc6e86eca7129005c342` with its trial 02 to 60, tree `0dfd339e066005dd981c3a643153d2c8bfc5a25a`. Each is cut on that base by itself, `git apply --index`. The candidates, timings and what is not proposed: `docs/handoffs/lanes/track-11-first-load.md`.

| Patch | Kind | Tree after, alone |
|---|---|---|
| `T11-5-OWNER-GATED-answer-keeping-comes-with-the-question` | MOVE | `241c1e9b33f8c49676544608107ff816e0637df6` |
| `T11-1-OWNER-GATED-math-comes-when-a-teacher-asks` | SAVING | `e5b3abd98e53be83515fe38fade62c49f11af427` |

## T11-5: the code that keeps an answer comes with the question screen

- **`measure.mjs`:** 133,820 / 629,042 / 758,580 becomes 133,305 / 604,534 / 735,594 (**515 / 24,508 / 22,986 less**). Without the joined first load: 509 / 24,651 / 23,140 less. With `NEW_STUDENT_VIEW` on: 516 / 24,642 / 23,134 less.
- **Fetched in 30 seconds:** student 2,361,418 to 2,363,570; teacher 2,363,884 to 2,366,405. About 2 KB more: it is a move.
- **Home drawn, 1.6 Mbit/s, processor slowed four times, eleven loads each, median:** student 6.18 to **5.84** s, no load of one overlapping the other (6.10 to 6.23, against 5.76 to 5.98); teacher 8.63 to **8.34** s, overlapping (8.32 to 9.04, against 7.99 to 8.59). At 10 Mbit/s, measured on the trial build, the loads overlap.
- **A student never reaches a box before it.** `tests/platform/answerKeptBeforeTyping.test.mjs`, written first (4 of 6 red before the change); seven breaks, each red. In the built app, `tests/browser/teacherWorkflow/answerKeptBeforeTyping.mjs` cuts the line the moment a box can be typed in: on a slow line, from a link, over a restored draft, what is typed is kept. Offline from Home, before or after the idle fetch, no box is drawn, as today. At 1366 and 390. With the question screen's half taken out of the build it goes red.
- **Five existing tests in four files change**, only to say what is decided: `firstLoadStudentScreens`, `studentHomeFirstLoad`, `homeWithoutGraders` (two), `sharedGradersStayOutOfStartupBundle`.
- **Marks that could then be lowered:** sign-in by 575, student Home by 25,363, teacher Home by 23,544.
- A person sees nothing different.

## T11-1: the math-drawing code comes when a teacher needs it

- **Fetched in 30 seconds, teacher Home: 2,363,884 to 2,136,354, 227,530 less.** Student and sign-in as before.
- **`measure.mjs`:** 0 / 0 / **55 more** on teacher Home (the lines that ask for it).
- **The wait**, in the built app, against today's: a Spotlight shows 0.04 s after the student accepts (0.04), on the slow line 0.14 s (0.12), as its code comes while the student decides. **A student's question to Ask my teacher, the first of a visit: 0.09 s (0.01), on the slow line 1.8 s (0.06).**
- **Offline:** reaching for "Ask to Present" asks for nothing; back online it works.
- `tests/platform/mathComesWhenATeacherAsks.test.mjs`, written first; six breaks, each red. One existing list in `firstLoadTeacherHome` changes to name the two left out. In the built app: `tests/browser/teacherWorkflow/mathComesWhenATeacherAsks.mjs`.

## Not run yet, on either

The whole unit suite, `tests/tools`, and CI's browser jobs. The switch ledger is at 0 in one step from `9c9f13f819e7` on each.
