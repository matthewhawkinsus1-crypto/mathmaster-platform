# ANSWERS-AFTER-SOLUTIONS

Once the server has shown a student the solutions of a closed assignment, an answer that arrives later for that
assignment is not counted. Honest work finished before the close still counts while the solutions are unopened.

| | |
| --- | --- |
| Base | main `2e9ff54b9` + SERVER-DECIDES-EVERY-MARK (tree `bcaaf6b3f75be1ab08bf24aec5f8c8c6527fab20`); lands after it |
| Tree after it | `70171f390cc40da74b9da73254c9c4ed2e2c5b16` |
| Patch | `ANSWERS-AFTER-SOLUTIONS.patch` |
| sha256 | `ea3b04c36857f5ef7d78fb0fe310c2bca69740b1c32589517461f28b70f68998` |
| Switch ledger | box (a); it waits for the owner's yes |

**It needs a Functions deploy, before Hosting.** Going forward only: no stored result is worked out again.

**What a student reads.** Before the solutions open, the page waits up to 12 seconds for this device's own queued
answers on that assignment. If they are not in yet:

> Your answers on this assignment are still being sent. Wait a moment, then try again.

An answer that is refused shows the sentence the page already has for closed work.

**For the owner to know:** a student who answered on one device while it was offline, and opens the solutions on
another device before the first one is back online, loses those answers. The page can only wait for its own device.

## What changed

- `functions/shared/solutionsOpened.mjs` is the rule. It compares two times the server owns: the opening, and the
  assignment's close for that student as it stands now. A teacher who gives more time after the opening reopens the work.
- `ingestStudentSubmissions` asks it. The receipt says `solutions-already-opened`.
- "Practice anyway" on closed work opens the solutions too, so it is treated the same.
- A Warm-Up held back when the solutions opened, and a teacher's own recovery of a saved draft, are as before.
- `outboxReader.js` lets a page loaded later ask for the queue without making the first load larger.

## What to deploy

`allowLatePassAfterSolutions, applyWorkspaceDraftRecovery, awardRewardGrant, checkLatePassUse, checkPracticePassUse,
familyOutreach, finishLatePass, getClassTeamsOutlook, getLatePassClassSummary, getMyTeamsGrades, getStudentRewards,
getStudentTeamsGrades, ingestStudentSubmissions, loadMyReviewWork, recordClosedPractice, redeemPracticePass,
revokeRewardGrant, setLatePassClassPolicy, undoLatePassUse, undoPracticePassRedemption, useLatePass`

## Checks

- Its own tests: `tests/platform/answersAfterSolutions.test.mjs`, and seven through the signed-in callables on the
  emulator (`tests/integration/callableBoundaries/answersAfterSolutions.test.mjs`). 11 planted faults, each red.
- Signed-in callable suite 115 of 115. Other emulator files that go through submission: 136 of 136.
- Full platform suite, with the step-credit and late-answer patches together: 22,207 tests, 22,205 pass, 2 skipped, none failed.
- First load, student home, gzip as the budget counts it: 708,978 bytes; the budget is 709,627. The check passes.
- The page's wait was tested without a browser.
