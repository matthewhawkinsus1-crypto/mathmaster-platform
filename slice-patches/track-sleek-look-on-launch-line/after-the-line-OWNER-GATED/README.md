# The review before assigning speaks of the lesson in front of it: OWNER-GATED

**Waits for the owner's yes: PF1 on the lanes lead's board.** "On the review page before a lesson is given, may MathMaster ask only about parts the lesson has, and use plain words for the rest?" Recommended: yes. **No switch:** a yes shows it at the next release that carries it. Nothing of it lands before that.

| | |
| --- | --- |
| Patch | `REVIEW-SAYS-WHAT-THE-LESSON-HAS.patch`, one commit, its ledger records in it |
| sha256 | `a07ede58eb2df411414e0dfee2aedef63484c92ae653da73131c4a196202c7fc` |
| Base | track 3's full end `9273dc6bcb06` (one folder up), with the built-in AI lane's three Pre-Flight patches under it (trial 19 to 21) |
| Tree after | `ac72960690567c8a254ea4ec4ccb65bc41201689` |
| Against the older cut | `../../assignments-library/HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS.patch`, `87c8c07a5df2`: every added and removed line outside the ledger's records is the same, compared by program, **but for two test cases added here** in `reviewSaysWhatTheLessonHas.test.mjs`. One record is joined: the same one-line change stands three times in `LessonPreflightModal.jsx`, two of them this patch's, one behind `SCREENS_FOLLOW_DISTRICT` |

What it changes, in full: `docs/plans/switch-ledger/notes/review-says-what-the-lesson-has.md`, in the patch. Polish walk rows 60, 61, 62, 73 and 117. No server function, rule or index. What is checked, what stops Create and what is saved stay as they are.

**Ran, 30 December:** ledger from `9c9f13f819e7` 0; near tests (every test file that reads a changed file, and its own) 1,246 of 1,246; its five test files go red with the change taken out; first load 0 / -1 / -1 (133,820 / 628,792 / 756,371); no built file is added, so nothing new loads late. **Not run on this base:** the whole suite, browser jobs, emulator suites. The pictures (`../../assignments-library/pictures/review-before-delivery.jpg`, `review-after-delivery.jpg`, `review-after-quiz-check.jpg`) are of the older cut.

**Audit three, 30 December, 14:55 UTC, on the cut before this one** (`a9a93ab5b7ff`, tree `9ee1b95def0a`, the same but for the two test cases): CONFIRMED, TAKE once the owner says yes. Driven before and after with three lessons in two districts: only these changes show, and none is untrue beside the newer patches. Ledger 1 from the patch's own parent is expected: do not mend it.

**The two test cases** close what it found held by nothing: each of the three boxes asked by its own section, a review section's name, the version menus' width. Shown red, each alone: the DOL box asking the Warm-Up's rule, the Warm-Up box the DOL's, the Practice date asking for Classwork, the name taken out, the menus narrow again. 10 of 10 as written.
