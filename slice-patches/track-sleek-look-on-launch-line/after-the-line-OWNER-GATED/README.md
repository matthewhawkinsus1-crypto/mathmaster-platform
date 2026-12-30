# The review before assigning speaks of the lesson in front of it: OWNER-GATED

**Waits for the owner's yes: PF1 on the lanes lead's board.** "On the review page before a lesson is given, may MathMaster ask only about parts the lesson has, and use plain words for the rest?" Recommended: yes. **No switch:** a yes shows it at the next release that carries it. Nothing of it lands before that.

| | |
| --- | --- |
| Patch | `REVIEW-SAYS-WHAT-THE-LESSON-HAS.patch`, one commit, its ledger records in it |
| sha256 | `a9a93ab5b7ff84e3a37cce6fc2e559c10c97304f80bec435d88e6864120d3b6b` |
| Base | track 3's full end `9273dc6bcb06` (one folder up), with the built-in AI lane's three Pre-Flight patches under it (trial 19 to 21) |
| Tree after | `9ee1b95def0acfa19f908d9f2582c97d68c81ddd` |
| Against the older cut | `../../assignments-library/HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS.patch`, `87c8c07a5df2`: every added and removed line outside the ledger's records is the same, compared by program. One record is joined: the same one-line change stands three times in `LessonPreflightModal.jsx`, two of them this patch's, one behind `SCREENS_FOLLOW_DISTRICT` |

What it changes, in full: `docs/plans/switch-ledger/notes/review-says-what-the-lesson-has.md`, in the patch. Polish walk rows 60, 61, 62, 73 and 117. No server function, rule or index. What is checked, what stops Create and what is saved stay as they are.

**Ran, 30 December:** ledger from `9c9f13f819e7` 0; near tests (every test file that reads a changed file, and its own) 1,246 of 1,246; its five test files go red with the change taken out; first load 0 / -1 / -1 (133,820 / 628,792 / 756,371); no built file is added, so nothing new loads late. **Not run on this base:** the whole suite, browser jobs, emulator suites. The pictures (`../../assignments-library/pictures/review-before-delivery.jpg`, `review-after-delivery.jpg`, `review-after-quiz-check.jpg`) are of the older cut.
