# Three more, on top of files 1 to 4

The owner's answers of 24 December 2026. Each is its own patch, and **each merge comes to the owner by number**. They go on file 4 (`../README.md`), in order, with `git am`. **Audit nine: TAKE on all three.**

| File | sha256 | Tree after it, on `9d182d49fe1e` | What a teacher sees |
|---|---|---|---|
| `5-FOUNDATION-GAPS-NOT-SHOWN.patch` | `c5558595ea485a00fde8c26ea428cce13dd8696a7e28ec6f0fde7eb5869f0e41` | `1ecd94dd7e5fa82fdbb2a7f2b1b3452c530057a0` | Row 594, Q460. "Foundation gaps 0" is gone from the student's Learning Profile and the Path Simulator |
| `6-TIMELINE-WAITS-FOR-THE-DAY.patch` | `aef79ba766b06162d3e0b828d8ca0166d12dc9687a95d9c424c571e12fea111e` | `7ca46e60200e49424801e2355c7526ca2d592b69` | Row 590, Q462. The case review's timeline leaves out "assigned, released to the student's class" until the lesson opens |
| `7-CASE-FACTS-SAY-WHAT-IS-OPEN.patch` | `b81f02241e48ebd27b5b558d2cd9c87a8377d39714aec8d6a8985adbad99a077` | `e1edfef2ee49f1eb8095cb3c16d357b387c46a07` | Row 592, Q461. "...assigned 9 MathMaster activities... and completed 0. Of these, 6 are still open and 1 is not open yet." |

**File 7's words differ from the owner's by a little, and wait for a yes.** The owner's form ends "1 has not opened yet". The case review refuses "has not opened" in every sentence it offers, so that none can claim what a student did not do. That rule was not loosened. The case review already calls such a lesson "not open yet". Audit nine adds that after "completed 2", "Of these" can be read as the completed ones; "Of the 9 assigned, 6 are still open..." would not be. Both are with the owner.

**First load:** 0 bytes more for each, at sign-in, student Home and teacher Home, before compression.

| Check | Result |
|---|---|
| Ledger, each against the one before | Exit 0 |
| Lint; color check; build of each | No errors; pass; builds |
| 316 tests: the case review's, and those that read these screens | Pass |
| File 5's browser check, `reviewClaimsNoRecentWorkJourneys.mjs`, laptop and phone | Passes; 2 findings on the old code |
| Files 6 and 7's browser check, journey C8 of `caseReviewJourneys.mjs`, laptop and phone | Passes; 4 findings on the old code |
| Journeys C1, C4 and C5 of the same check | Pass |
| Full platform run on files 1 to 7 together, by audit nine | Clean: 23,087 run, 23,085 pass, 0 fail, 2 skipped |

Row 586 (Q463) is not here: it is cut after `MASTERY-MATRIX-SAYS-WEIGHTED` lands.

![Learning Profile](../../pictures/foundation-gaps-not-shown.jpg)
![Case review, Timeline](../../pictures/timeline-waits-for-the-day.jpg)
![Case review, Narrative facts](../../pictures/case-facts-say-what-is-open.jpg)
