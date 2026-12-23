# ANSWERS-AFTER-SOLUTIONS

Once the server has shown a student the solutions of a closed assignment, an answer that arrives later for that
assignment is not counted. Honest work finished before the close still counts while the solutions are unopened.

| | |
| --- | --- |
| Base | REOPENED-WARM-UP (tree `173671e2e8cab6ed698566655dcd9cdfb4b7b046`) |
| Tree after it | `1f53043593653feb6066ead95c85b29bd9884bed` |
| Patch | `ANSWERS-AFTER-SOLUTIONS.patch` |
| sha256 | `f771ad60fb15d4d2bee60a987f42f5cc86d47a7a51aa2b1a082a8a9a5d91a40e` |
| Switch ledger | box (a), the owner's yes to Q278 |

**It needs a Functions deploy, before Hosting.** Going forward only: no stored result is worked out again.

**What a student reads.** Before the solutions open, the page waits up to 12 seconds for this device's own queued
answers on that assignment. If they are not in yet:

> Your answers on this assignment are still being sent. Wait a moment, then try again.

The page does not wait for an answer a teacher has to look at, nor for a later try at that question, which is not
sent before it. Both stay on the device.

An answer that is refused shows the sentence the page already has for closed work.

**Accepted by the owner (Q278):** a student who answered on one device while it was offline, and opens the solutions on
another device before the first one is back online, loses those answers. The page can only wait for its own device.

## What changed

- `functions/shared/solutionsOpened.mjs` is the rule. It compares two times the server owns: the latest opening, and the
  assignment's close for that student as it stands now. A teacher who gives more time after the opening reopens the work.
- `ingestStudentSubmissions` asks it. The receipt says `solutions-already-opened`.
- The record of an opening keeps the first time, which the Late Pass uses, and now the latest time too.
- "Practice anyway" on closed work opens the solutions too, so it is treated the same.
- A Warm-Up held back when the solutions opened, and a teacher's own recovery of a saved draft, are as before.
- `outboxReader.js` lets a page loaded later ask for the queue without making the first load larger.

## What to deploy

`allowLatePassAfterSolutions, applyWorkspaceDraftRecovery, awardRewardGrant, checkLatePassUse, checkPracticePassUse,
familyOutreach, finishLatePass, getClassTeamsOutlook, getLatePassClassSummary, getMyTeamsGrades, getStudentRewards,
getStudentTeamsGrades, ingestStudentSubmissions, loadMyReviewWork, recordClosedPractice, redeemPracticePass,
revokeRewardGrant, setLatePassClassPolicy, undoLatePassUse, undoPracticePassRedemption, useLatePass`

## Checks

- Its own tests: `tests/platform/answersAfterSolutions.test.mjs`, and eight through the signed-in callables on the
  emulator (`tests/integration/callableBoundaries/answersAfterSolutions.test.mjs`). 17 planted faults, each red.
- Signed-in callable suite, with this lane's patches together: 141 of 141. Other emulator files that go through submission: 136 of 136.
- Full platform suite with this lane's patches together: 22,274 tests, 22,272 pass, 2 skipped, none failed,
  on main `c9734b4b6`.
- First load on that main, gzip as the budget counts it, all patches together: student home 686.5 KB. The check passes.
- The page's wait was tested without a browser.
