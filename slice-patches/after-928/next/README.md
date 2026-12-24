# Three more, on top of files 1 to 4

The owner's answers of 24 December 2026. Each is its own patch, and **each merge comes to the owner by number**. They go on file 4 (`../README.md`), in order, with `git am`. File 1 is to be cut once more for one browser check; these three files apply on either cut, but the trees after them will differ then.

| File | sha256 | Tree after it, on `0007d11f4a0c` | What a teacher sees |
|---|---|---|---|
| `5-FOUNDATION-GAPS-NOT-SHOWN.patch` | `c5558595ea485a00fde8c26ea428cce13dd8696a7e28ec6f0fde7eb5869f0e41` | `08add433d3e14a1e630f8a2e7537c9bfe16c36b3` | Row 594, Q460. "Foundation gaps 0" is gone from the student's Learning Profile and the Path Simulator |
| `6-TIMELINE-WAITS-FOR-THE-DAY.patch` | `aef79ba766b06162d3e0b828d8ca0166d12dc9687a95d9c424c571e12fea111e` | `6fa88fadeaae009c610cfa8354badf1be1fb1b1e` | Row 590, Q462. The case review's timeline leaves out "assigned, released to the student's class" until the lesson opens |
| `7-CASE-FACTS-SAY-WHAT-IS-OPEN.patch` | `b81f02241e48ebd27b5b558d2cd9c87a8377d39714aec8d6a8985adbad99a077` | `0b1d4d97b141b6b7eba5828573db7a3080cb8558` | Row 592, Q461. "...assigned 9 MathMaster activities... and completed 0. Of these, 6 are still open and 1 is not open yet." |

**File 7's words differ from the owner's by a little, and wait for a yes.** The owner's form ends "1 has not opened yet". The case review refuses "has not opened" in every sentence it offers, so that none can claim what a student did not do. That rule was not loosened. The case review already calls such a lesson "not open yet".

**First load:** 0 bytes more for each, at sign-in, student Home and teacher Home, before compression.

| Check | Result |
|---|---|
| Ledger, each against the one before | Exit 0 |
| Lint; color check; build of each | No errors; pass; builds |
| 316 tests: the case review's, and those that read these screens | Pass |
| File 5's browser check, `reviewClaimsNoRecentWorkJourneys.mjs`, laptop and phone | Passes; 2 findings on the old code |
| Files 6 and 7's browser check, journey C8 of `caseReviewJourneys.mjs`, laptop and phone | Passes; 4 findings on the old code |
| Journeys C1, C4 and C5 of the same check | Pass |
| Full platform run | Not yet: it waits for #928 |

Row 586 (Q463) is not here: it is cut after `MASTERY-MATRIX-SAYS-WEIGHTED` lands.

![Learning Profile](../../pictures/foundation-gaps-not-shown.jpg)
![Case review, Timeline](../../pictures/timeline-waits-for-the-day.jpg)
![Case review, Narrative facts](../../pictures/case-facts-say-what-is-open.jpg)
