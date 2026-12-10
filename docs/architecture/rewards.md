# Rewards: wallet, redemption and teacher controls

This document covers the rewards a student holds and uses, and what their
teacher sees and can correct. It sits on top of the rewards foundation in
`docs/architecture/live-challenge-engine.md` §9. That foundation covers reward
rules, award identity, exactly-once delivery and the grant lifecycle. This
document builds on it and redesigns none of it.

```
EARN                         HOLD                    USE                          SEE / CORRECT
Live Challenge rule ─┐                               Student: Use a Practice Pass  Teacher: student drawer → Rewards
Teacher gives one ───┼─►  rewardGrants/{id}  ──►  redeemPracticePass (one tx) ─► classPointRewardRedemptions/{id}
Class Points (100) ──┘    (one doc per item)       pass or points + waiver         ↑ every grade/completion reader
```

---

## 1. Reward types

All reward copy lives in `functions/shared/rewardGrants.mjs` `REWARD_DEFINITIONS`. That includes the student sentence, how to use it, the teacher sentence and the grade effect. The wallet, the teacher's reward guide and these docs all read that one source.

| Reward | Kind | How it is earned | What it does | Grade / completion effect |
| --- | --- | --- | --- | --- |
| **Practice Pass** | item (grant), redeemable | Live Challenge placement rule; a teacher; or bought with 100 Class Points | Excuses the Practice section of one eligible assignment, open or closed, and puts **100 on that Practice in TEAMS** | **In TEAMS** (since 2026-12-04, §13): the Practice counts as 100, unless the class's switch says "excused". **In MathMaster and Google Classroom** Practice is **excused, not scored**: removed from the assignment grade denominator and from required completion, and sent to Classroom without Practice. Grade Transfer's files still show *Excused (Practice Pass)* with no numeric row. Warm-Up, Classwork and DOL are unchanged. It never counts as a correct answer or as mastery evidence, and it does not unlock a Recovery. |
| **Late Pass** *(not released: plan `docs/plans/2026-12-04-late-pass.md`)* | item (grant), redeemable | The owner's grant to every student (`scripts/grant-late-passes.mjs`, source `program`); not sold, not yet teacher-awardable | Reopens one closed assignment for the student for 24 hours: a 24-hour individual extension they start themselves (`functions/shared/latePass.mjs`) | Work finished in the window is on time at full credit; a grade only goes up. Classwork and Practice reopen; Warm-Up and DOL do not (their Recovery opens with the lesson). Never on a quiz, a test or a Test Cycle. Used through `useLatePass` (phase 2, server only; no screen yet). |
| **Badge** | item (grant), kept | Live Challenge rule (e.g. *Live Challenge Champion*); a teacher | Recognition only | None |
| **Class Points** | currency (ledger) | Teacher awards; Live Challenge achievements | Spent 100 at a time on a Practice Pass | Earning points has no grade effect. Spending them has the Practice Pass effect above. |

**There is no separate Homework Pass.** In MathMaster the homework *is* the
Practice section. Publishing with a separate Practice due date posts it to
Classroom as "— Homework" (`publicationPlanner.js`). A Homework Pass would
have exactly the Practice Pass's effect under a second name. §8 explains how
to add a reward with a genuinely different effect.

## 2. Lifecycle

### Item rewards (`rewardGrants/{grantId}`)

```
available ──use──────► redeemed   (on one assignment; terminal)
available ──take back► revoked    (teacher, with a reason the student sees; terminal)
available ──time─────► expired    (read as expired once past expiresAt; recorded lazily; terminal)
```

Nothing is ever deleted. Every transition appends to `history`. A Challenge
award that is taken back keeps its document, so a retried delivery (finish
again, host reconnect, the 15-minute sweep) finds it and never issues it again.

**Expiry is read, and recorded lazily (LC23).** A grant past `expiresAt` reads
as expired everywhere (`effectiveGrantStatus`), so nothing waits on a write and
nothing sweeps on a schedule. A server path that already holds the student's
passes records the ones that are due while it is there (`grantsDueToExpire`):
a teacher opening the student's rewards (`loadStudentRewardsForTeacher`, via
`persistExpiredGrants`: one transaction per grant, a second look at the
document, never failing the read, at most 20 a read) and the use of another
pass (`redeemPracticePass`, in the same commit). The history says it expired
when its end date fell (`expiredAt` = `expiresAt`), `updatedAt` says when it was
written. The student's own wallet reads Firestore directly and writes nothing,
and a use that is refused writes nothing, so a grant nobody's server path
touches stays `available` in storage and reads as expired, as before. A
scheduled sweep would be a new function to deploy and was not built.

Grant ids are deterministic, so a retry lands on the same document:

| Source | `source.type` | Id |
| --- | --- | --- |
| Live Challenge rule | `liveChallenge` | `lcg_<sha256(award identity)>` (foundation) |
| Teacher | `teacher` | `tgr_<sha256(classId␀studentId␀requestId)>` |
| Returned by an undo | `restored` | `rgr_<sha256(redemptionId␀cycle)>`, `source.restoresGrantId` = the spent grant |

### A use (`classPointRewardRedemptions/{redemptionId}`)

The waiver is a single document per (student, class, assignment). It has the same id the original 100-point Practice Pass always used. That is why every grading reader honours a pass however it was paid for.

```
(none) ──use──► redeemed ──teacher undo──► reversed ──use again──► redeemed (previousRedemptions keeps the undone use)
```

| Field | Meaning |
| --- | --- |
| `paidWith` | `pass` (a grant the student held) or `classPoints` |
| `grantId` / `transactionId` | the spent grant, or the 100-point ledger debit |
| `status` | `redeemed` = Practice is excused; `reversed` = undone, kept as history |
| `reversal`, `refund` | who undid it and why; the returned pass (`grantId`) or refund (`transactionId`) |
| `previousRedemptions` | every earlier, undone use of the same assignment |
| `markingPeriodId` | the marking period the pass was used in (since 2026-12-04), for the per-period limit; `''` when the school has none set up |

`isActivePracticePassRedemption` exists on both sides
(`functions/shared/classPointRewards.mjs`, `src/platform/classPointsClient.js`).
It is the only test for "is Practice excused". A record with no `status` was written before uses could be undone, and it is treated as live.

## 3. Redemption

`redeemPracticePass` (callable) → `rewardActionStore.redeemPracticePass`, in **one transaction**:

1. Read the student's grade record (class of record), the assignment and the waiver document. Since 2026-12-04 also: `teamsSyncClasses/{classId}` (the class's limit, and whether this Practice counts in TEAMS), `settings/gradingPeriods` (the current marking period), and one query of the student's own uses in the class (for the limit).
2. **An active waiver already exists** → answer `alreadyExcused` and spend nothing. A double click, a refresh, a second tab and a retry after a lost response all land here.
3. Check the roster: the class exists, is not archived, and the student and class agree.
4. Check eligibility (§4).
5. Pay:
   - **`pass`**: query the student's available passes in this class and spend the soonest-expiring one (`pickGrantToSpend`; the browser's suggestion is honoured if it is still usable). There are no passes when none are usable, so another student's grant id can never be spent: the query is scoped to the caller.
   - **`classPoints`**: debit 100 through the ledger (`applyTransaction` refuses a negative balance).
6. Write the waiver and the payment together.

The benefit and its payment commit together or not at all. "Consumed without
benefit" and "benefit without consumption" are impossible by construction.
One pass cannot cover two assignments: two concurrent uses on different
assignments contend on the same grant document, so the second gets a different
pass or is refused.

A call without `payWith` keeps the original meaning (spend 100 Class Points), so a browser still running the previous build behaves as before.

**Asking first (`checkPracticePassUse`, since 2026-12-04).** The wallet's confirm step asks the server before the student confirms. The callable runs the same transaction body with `check: true`: the same reads, the same rule, and it returns before any write. It answers `{ eligible, code, message, teams: { effect, counts, sentence } }`. `teams` says whether a pass here changes the student's TEAMS grade: not when the class is not linked to TEAMS, when the class's switch says "excused", or when this Practice is "Not sent", at #Count 0, removed from TEAMS or left out of what the teacher syncs ("This Practice does not count in TEAMS. A pass here will not change your TEAMS grade."). It is a yes or no about the student's own class and one assignment; no other student's data is in it, and nothing is stored. It is its own callable so that a browser asking an older server gets "not found", never a use. A use's own answer carries the same `teams`.

## 4. Eligibility

There is one rule, `evaluatePracticePassEligibility`
(`functions/shared/classPointRewards.mjs`), enforced only by the server. The
browser's `practicePassClientEligibility.js` mirrors it **only to decide what to
offer**. A wrong guess there costs nothing.

| Rule | Code |
| --- | --- |
| Assigned to the student's class | `not-assigned-to-class` |
| Teacher has not turned passes off (`assignment.rewardPolicy.practicePassEligible === false`; authored by the Practice Passes switch in Assignment Review, below) | `reward-policy-disabled` |
| Has a current-content Practice section | `no-practice-section` |
| Not a Test Cycle / quiz / test (absolute; no override) | `test-cycle-assignment`, `quiz-assignment`, `test-assignment` |
| Has opened. **The deadline no longer refuses a pass (2026-12-04):** open, late and closed work are all allowed | `assignment-scheduled` |
| The teacher has not decided the grade: no confirmed integrity zero on the Practice or on the assignment (`hasConfirmedIntegrityVerdict`) | `practice-grade-decided-by-teacher` |
| In the current marking period (`functions/shared/currentMarkingPeriod.mjs`, the rule the TEAMS publish sends lessons by) | `assignment-other-marking-period` |
| Practice not started (authoritative tracker, never a draft) **while the assignment is open for this student**. Once it has closed, Practice with a score may be passed | `practice-already-attempted` |
| On closed work with a Practice score: excusing it does not lower the student's own MathMaster grade on the assignment (`serverAssignmentTrackerGrade`, with and without Practice) | `practice-pass-would-lower-grade` |
| Under the class's limit of passes per student per marking period (`practicePassLimit` on `teamsSyncClasses/{classId}`, default 3, 0 for none) | `practice-pass-limit-reached` |
| 100 Class Points — **only when paying with points** | `insufficient-balance` |

Every refusal is one short sentence written for a 9th grader
(`tests/platform/practicePassEligibilityPhase3.test.mjs` reads each one).

**Two uses at once.** The count comes from a query, and a transaction does not
see a use another transaction adds while it runs. So every use reads one
small document of the student's own in the class
(`classPointRewardRedemptions/uselock_<hash>`, `practicePassUseLockId`) and a
use that goes through writes it: two uses at once collide, the second runs
again and counts the first. It is not a use: it has no `studentId`,
`classId`, `rewardCode` or `status`, so no query for uses returns it and no
client can read it.

**The limit, and "this marking period".** `practicePassesUsedThisPeriod` counts
the student's live uses in the class. A use made since 2026-12-04 is stamped
with the marking period it was made in and counts while that period is the
current one. A use with no stamp, and every use where MathMaster has no
marking periods set up, counts for 63 days (nine weeks) from the day it was
made. A use a teacher undid never counts.

The browser's mirror offers a closed assignment (marked "Closed"), and cannot
see the limit, a decided grade or a grade that would fall: the confirm step
asks the server (§3), shows its sentence with "Nothing was used", and the
button is disabled.

If an assignment stops being eligible while the confirmation is open, the
dialog says so and the button is disabled. If only the server can see the
change, its refusal is shown with "Nothing was used."

### The teacher's switch (LC23)

Assignment Review's Delivery step has a **Practice Passes** checkbox, "Students
can use a Practice Pass on this assignment", on every assignment with a Practice
section that is not a quiz, a test or a Test Cycle (where a pass is never
possible, so no choice is offered). It writes the field the rule above already
read, and nothing more (`src/platform/rewards/practicePassPolicy.js`):

- **Only the "no" is stored**, as `rewardPolicy.practicePassEligible: false`.
  "Allowed" is the default, so a new assignment carries no policy unless passes
  were turned off, and turning them back on removes the "no" (a stored `true`
  decides nothing the default does not, and an existing one is left as it is).
  Anything else in the policy is kept.
- It is saved with a new assignment (each Standard/Honors destination, or the
  one library copy), with an edit of an assignment's setup, and it goes with a
  library item or an added class's new delivery. Student records do not block
  changing it: the rule is read when a pass is used, so no past evidence moves.
- Turning it off does **not** undo a pass already used; undoing that use is the
  teacher's action on the student's rewards (section 7).
- The wallet's filter and the server read it with the same answer for every
  value the field could hold (`tests/platform/practicePassAuthoringSwitch.test.mjs`).
- No Firestore rule changed: a teacher already writes `rewardPolicy` (it is not
  a server-owned assignment field).

## 5. Assignment effects — where a waiver is read

| Reader | How |
| --- | --- |
| Submission ingestion (`functions/gradingFunctions.js` `ingestOneSubmission`) | A Practice response for an excused assignment is retired (`practice-pass-redeemed`), never graded. After an undo, Practice responses are accepted again. Practice answered *before* a pass (possible since closed work is allowed) keeps its records: they are out of the grade while the pass is active, and count again after an undo. |
| Google Classroom passback | Practice indices are removed from the denominator while the waiver is active. |
| Grade Transfer's files | `listGradeTransferState` counts `status === 'redeemed'` only. Excused Practice gets no numeric row. Unchanged. |
| **The TEAMS sync** *(2026-12-04)* | The publish makes the excused student's Practice a row of 100 (§13). Nothing else reads that 100. |
| **Recovery** | Reads no pass at all. A pass gives no evidence, so it unlocks nothing; the student's own Practice records and Recovery Practice do (`assignmentPracticeEvidence.mjs`). |
| Student Grade Center, dashboard, runtime | `redemptionsByAssignment` holds **live waivers only**, so required navigation, completion and resume skip Practice. |
| **Teacher gradebook, Assignment Hub, student drawer** *(new in this change)* | `useClassPracticePasses` → `classGradeProgress({ hasPracticePass })` / `studentAssignmentProgress({ practicePassRedeemed })`. A student who used a pass reads as complete with Practice *Excused (Pass)*, not "in progress, Practice 0%". |

Grading policy itself is unchanged. These readers now apply the waiver the
student, Classroom and Grade Transfer already applied.

## 6. Live Challenge rewards

The Challenge foundation decides who earned what, from the durable match
result, and delivers each award once (engine doc §9). This change adds:

- **A teacher choice** in the create panel (`ChallengeRewardSettings`):
  - Practice Pass for nobody / 1st / top 2 / top 3, expiring after 7, 14 or 30 days, or never.
  - Champion badge for 1st, on or off.

  `challengeRewardPolicy.js` turns the choice into the `rewardPolicy` the server already validated. The default achievements are always kept under their original ids. Choosing nothing sends no policy, so the server default is unchanged. Ties share a place, so tied players all earn it.
- **The student's match results** (`ChallengeRewardsEarned`, a slot in the
  finished view). It shows what reached the wallet *from that room*, apart from
  placement and game points.
- **Teacher diagnostics** (`rewardDiagnostics.mjs`). For the student's last six
  matches in the class, each rule shows what it needs, what the student did,
  whether it was met, and whether the reward arrived (`Delivered`, `Arriving`,
  `Not delivered: the student had moved to a different class`, …).
- **`rewardsSkipReason`** on the match result, written when a whole match's
  rewards were skipped (archived class, no teacher of record). Before this, it
  left no trace.
- **What placement earns, on the screens** (`live-challenge-shell.md`). At
  create, `publicRewardSummary(policy)` stores the policy's placement rules on
  the public room as `rewardSummary` (max rank, minimum rounds answered, the
  reward's code and label; whether Class Points achievements are on) — rewards,
  never a student. The lobby and the console say "Top 3: Practice Pass each";
  the projector's podium shows the reward beside each place
  (`placementRewardsFor`, the same rule the delivery applies — a test holds the
  two equal over random standings, ties included). It is display only: the
  policy itself stays private and rewards are still delivered once, by the
  server, from the match result; a student's own device shows what reached
  their wallet.

## 7. Reversal rules

| Mistake | Correction | Effect |
| --- | --- | --- |
| A pass or badge given in error (teacher or Challenge) | **Take back** (`revokeRewardGrant`) | Grant → `revoked` with the reason. Only an *unused* reward can be taken back. |
| A pass used on the wrong assignment | **Undo** (`undoPracticePassRedemption`) | Waiver → `reversed`, so Practice is required again. In TEAMS the cell goes back to the grade TEAMS had before the pass, or the student's own grade if that is higher (a 0 if they never did it, it has closed and TEAMS had nothing before). A pass bought with a pass returns as a new `restored` grant: the spent one stays redeemed, because terminal states never change. Its expiry is the original or at least 7 days from now. A pass bought with points is refunded 100 by a `rewardRefund` transaction, which lowers `lifetimeSpent` and does not count as earnings. |
| A teacher Class Points award | **Reverse award** (existing, Live Classroom) | Compensating ledger entry. |
| A Live Challenge Class Points achievement | Not reversible | Awarded by rule from the match result. Deliberately outside teacher reversal (`isReversibleAward`). |

Every correction requires a reason the student sees. Each is one transaction, idempotent on retry, and authorized from the class record (`authorizeClassPointsActor`) before anything is read back.

## 8. Adding a reward type

1. Add a definition to `REWARD_DEFINITIONS` with every copy field. Set `grantable` / `redeemable` / `teacherAwardable` and, if it is redeemed, `redeemsAgainst`.
2. If it is redeemed against something new, write its eligibility rule beside `evaluatePracticePassEligibility`, server-only. Write its effect document and make **every reader** of that effect go through one `isActive…` helper (§5 is the list for Practice).
3. Add a store function shaped like `redeemPracticePass`: one transaction that writes the effect and the grant transition together, with an existing-effect check as the idempotency key.
4. Wallet: `buildRewardWallet` counts by `rewardCode`. Add a card and a use dialog if it is used.
5. Teacher: `buildTeacherRewardsView` already lists any grant; add its use list if it has an effect.
6. Tests: a pure eligibility test, an emulator test in `tests/integration/rewardActions.test.mjs` (atomic, idempotent, refused without spending), a rules case, and a step in `tests/browser/rewardsQa.mjs`.

## 9. Security

- No client writes `rewardGrants` or `classPointRewardRedemptions`. That includes the root admin (`firestore.rules`; `tests/rules/securityRules.test.mjs` covers forging, editing type, quantity, source or history, and self-excusing).
- A student redeems only as the student in their verified token. The class comes from their own grade record, the assignment must be assigned to that class, and the pass query is scoped to them.
- Teacher actions and the teacher read require the class's teacher of record (or root admin) and a roster that agrees with the class. This is checked inside the transaction for writes, and first for the read.

## 10. Reads, listeners and cost

| Screen | Reads |
| --- | --- |
| Student (always) | one listener on `rewardGrants` where student = me, class = mine, status = available. It is small and makes new rewards appear live. |
| Student (existing) | Class Points account + last 10 transactions; own waivers |
| My Rewards → History | one `getDocs` of the student's grants in this class, when opened; shown 10 at a time |
| Teacher student drawer | one `getStudentRewards` call per opening: grants, waivers, last 30 Class Points entries, last 6 matches + their award jobs (`getAll`); it also records the student's passes that have expired, one small write each, at most 20 (lazy expiry, section 2) |
| Gradebook / Assignment Hub | one `listGradeTransferState({ practicePassesOnly })` call per class while open |
| Using a pass, or the check before it | as before, plus `teamsSyncClasses/{classId}` (1), `settings/gradingPeriods` (1), one query of the student's own uses in the class, and the student's lock document (1 read; 1 write on a use that goes through) |

New index: `liveChallengeMatchResults (studentIds CONTAINS, finalizedAtMs DESC)` for the diagnostics query. The rest use equality filters only. **Deploy needs `firestore:indexes` and the new callables:** `awardRewardGrant`, `revokeRewardGrant`, `undoPracticePassRedemption`, `getStudentRewards`, plus the updated `redeemPracticePass`, `listGradeTransferState`, the ingestion callable, the Classroom passback trigger and `retryLiveChallengeAchievementJobs`. The safe choice is a full functions deploy.

## 11. Tests

| Suite | Holds |
| --- | --- |
| `tests/platform/rewardWallet.test.mjs` | counts, multiple types, expiry, history kinds, celebration-once, match-scoped results, failure copy |
| `tests/platform/rewardsDomain.test.mjs` | pass-paid eligibility, live-waiver rule (both sides), refund ledger arithmetic, refund ids, spend order, teacher progress with a waiver |
| `tests/platform/rewardDiagnosticsAndPolicy.test.mjs` | the teacher's Challenge choice → validated policy, ties, diagnostics, teacher view |
| `tests/platform/rewardsWiring.test.mjs` | callables delegate to the store; every waiver reader honours undo; grade views pass the waiver; screens reachable |
| `tests/platform/rewardGrantExpiryPersistence.test.mjs` | lazy expiry's two decisions: which grants are due (only an available grant past its end date, to the millisecond) and when the history says each expired |
| `tests/platform/practicePassAuthoringSwitch.test.mjs` | the Practice Passes switch: what a new assignment and a saved edit write (only the "no", only what changed), the same answer as the wallet's filter and the server for every stored value, and the review and workspace wiring |
| `tests/platform/teamsPracticePass.test.mjs` | the pass in TEAMS (§13): 100 on the Practice, Practice at 100 inside a whole-lesson grade, the class switch, integrity zero and review, never lower, a browser cannot write the marks, the make-up rule, the student's card, the teacher's mirror, the setting's callable |
| `tests/platform/practicePassEligibilityPhase3.test.mjs` | when a pass may be used since 2026-12-04: every rule of §4, the marking period rule against the app's, the limit, the wallet's mirror against the server over 72 cases, the store and the check against an in-memory Firestore (a refused use and a check write nothing), Recovery reads no pass |
| `tests/platform/practicePassTeamsChangesReport.test.mjs` | the dry run: each cell, never a lowering or a code as a change, against a database that refuses writes; no write mode |
| `tests/integration/rewardActions.test.mjs` (emulator) | award once, use atomically, double click / two tabs / one pass for two assignments, expired never spent, refused without spending, another student's pass, points purchase, undo both ways, take back, Challenge award taken back never re-issued, teacher read across three matches; lazy expiry (a teacher's read and the use of another pass record expired passes once, as of their end date, leave every other state alone, are bounded, and are refused to the wrong teacher) |
| `tests/rules/securityRules.test.mjs` | wallet queries scoped to self; no client issues, edits or self-excuses |
| `tests/browser/rewardsQa.mjs` (`npm run test:rewards-browser`) | the whole flow in Chromium at phone, tablet and Chromebook sizes: 26 checks covering both roles, plus screenshots |

## 12. Growth rewards and class rewards (student push E, 2026-10)

### Growth, effort and mastery (`functions/shared/growthRewardRules.mjs`, `functions/lib/growthRewards.js`)

`syncStudentGrowthRewards` (student; called once per session by
`useGrowthRewardSync`) re-derives awards from the student's own authoritative
records and delivers each exactly once (deterministic `gra_` ledger / `grg_`
grant ids, existence check and roster re-check in the delivering transaction):

| Rule | Source | Award |
| --- | --- | --- |
| Retest improved by ≥ 10 points | `testCycleRecords` (raw released scores) | 15 Class Points + badge `growth-retest` |
| Retest passed after a failing test | same (either-or with the above, one identity per cycle) | 20 Class Points + badge `growth-retest` |
| Corrections completed (required, not waived, non-empty) | `testCycleRecords.corrections` | 10 + badge `growth-corrections` |
| Weekly My Math Path goal met on time | `weeklyPathGoalSnapshots` + `pathSessions` | 10; three weeks running: 15 + badge `growth-path-streak` |
| A skill reaches Mastered | `studentMasteryHistory` (when), checked against `studentMasteryProfiles` (the evidence) | 5 per skill, once ever; badges `mastery-5`, `mastery-10` |

Only events on or after 2026-10-07 count (no retroactive flood); the first sync
freezes skills already Mastered as a baseline. Ledger source type
`growthReward` ("Growth reward" in the wallet). The weekly rules still read
`weeklyPathGoalSnapshots` + `pathSessions`; the weekly evaluator is where Job
D's weekly-goal data would switch in, keeping award ids.

**Mastery, from the mastered-at history.** `evaluateMasteryGrowth` reads Job
D's weekly snapshots (`studentMasteryHistory/{studentId}`,
`functions/shared/masteryHistory.mjs`), which the mastery trigger writes in the
same transaction as the profile; no client writes either document. Each skill's
first move to Mastered on record (`masteryMilestones`, via
`pathGrowthEvents.mjs skillMasteredEventsFromHistory`) is its one event:

- **A move the history saw** pays if it is on or after the start date, on or
  after the baseline was frozen, outside the baseline, and the profile entry
  carries real Mastered evidence (`reachedMasteredEvidence`: canonical code,
  the trigger's counts at the Mastered thresholds, a consistent estimate). It
  need not still be Mastered: mastered, then lost, pays that once; mastering it
  again pays nothing (the identity names the skill).
- **A skill already Mastered in the oldest week** (time unknown) pays by the
  rule from before the switch: Mastered now (`serverDerivedMastered`), profile
  entry updated on or after the start date, outside the baseline.
- **No history** (no mastery update since Job D's deploy) pays nothing; the
  next update writes one.

Unchanged by the switch: the award identity (`masterySkill` + TEKS code, so a
skill paid from the profile before is found already paid), the first-sync
baseline, the class check (the history's class of the last evidence must be the
class of record), and at most `MASTERY_SKILLS_PER_SYNC` (5) unpaid skills per
sync, oldest mastery first. Skills already paid take no place under the cap and
count toward the badges. Conservative call: a skill the history saw mastered
*before* the baseline and lost again by then (so not frozen) normally does not
pay when mastered again; before the switch it would have paid on re-mastery.
Two edges bring that one pre-switch payment back (still once): the history
keeps 60 weeks, so a re-mastery can become the oldest week (time unknown), and
it keeps one snapshot a week, so mastered, lost and re-mastered inside one
week is seen only as the last. A skill held at Mastered only by a deploy-day
floor (functions/shared/masteryScoring.mjs) does not pay while the floor holds
it: its stored score is the floor's, not its evidence's, so the evidence check
refuses it; it pays once the student's own evidence earns Mastered.
Tests: `tests/platform/growthRewardMasteryHistory.test.mjs` (the real sync
against an in-memory Firestore), `growthRewardRules.test.mjs`,
`growthRewardMintingGuards.test.mjs`, and against the emulator
`tests/integration/growthRewards.test.mjs`.

**Decided as built (LC22, finding A1-31, 2026-10-25).** Three conservative calls
from the student push were put to the owner and kept; each is written beside its
code and pinned as a literal in `tests/platform/liveChallengeRewardDecisions
.test.mjs`, so changing one is a decision that test shows.

- *A passed retest pays 20 Class Points*: the ledger's single-award ceiling
  (`MAX_AWARD_AMOUNT`), stated as what it pays instead of a larger figure the
  ledger would trim. Raising it would also raise a teacher's single manual
  award. The other amounts are the table above (15, 10, 10, 15, 5).
- *Turning recognitions off leaves personal bests on*: the Recognition awards
  switch (`rewardPolicy.recognitions`) stops the recognition awards and the
  recognitions the podium names, and nothing else. A personal best is a
  student's own record against nobody, so it is not a recognition of one student
  over another, and it is still paid (3 Class Points, once a match).
- *A game round is extended at most 2x*, whatever a plan grants
  (`MAX_GAME_TIME_MULTIPLIER`): 2x is the most a class waits for one player. A
  student whose plan grants more plays at 2x in a game, a Warm-Up game included;
  a teacher who needs the plan honoured in full for that assignment runs its
  standard Warm-Up instead ("Use Standard Warm-Up" in the console).

### Class rewards (`functions/shared/classRewardCatalog.mjs`, `functions/lib/classRewardStore.js`)

The Practice Pass is no longer the only thing to spend points on. A teacher of
record keeps a non-academic catalog per class (`classRewardCatalogs/{classId}`,
up to 12 items, 10–500 Class Points, optional weekly limit; wording that
promises an academic effect is refused). A student redeems with
`redeemClassReward` (one transaction: ledger debit `rewardRedemption` +
`classRewardRequests/{id}` pending; a retry is the same request); the teacher
fulfils or declines with a reason (`resolveClassRewardRequest`; a decline
refunds once via `rewardRefund`). Rules: catalog read by the class's students
and teachers, requests by their student and authorized teachers, no client
writes. Screens: the student's rewards center (class rewards shelf, Practice
Pass first) and the teacher's Classes workspace (`ClassRewardRequestsPanel`,
`ClassRewardCatalogEditor`).

**Why a class reward cannot change a grade (LC04).** The promise on the student's
screen, "none of these change a grade", is kept in three layers, and only the
last is a word list:

1. *Nothing reads a reward.* No grader, assignment, deadline, attempt or mastery
   code imports `classRewardCatalog.mjs` or reads its two collections.
   `tests/platform/classRewardNoAcademicReach.test.mjs` lists every file that
   knows class rewards exist (and, in `functions/index.js`, every line), fails
   when another one appears, checks that the store writes only its own
   documents, the Class Points ledger and the student's Class Points account,
   and that no document it writes has a grade-, score-, deadline- or
   mastery-like key. This layer holds however a reward is worded.
2. *An item is six fields* (`CLASS_REWARD_ITEM_FIELDS`). The server rebuilds an
   item from them and refuses a payload with any other field, instead of
   trimming it; the list of grade-like names only chooses the sentence.
3. *Free text is screened and only ever shown as a reward.* A name or
   description that promises an academic effect is refused (case, width,
   accents, invisible characters and look-alike digits folded; English and
   Spanish), and the student screens put MathMaster's own sentence beside it.

What the screen cannot catch, by design of a word list: a promise made without
the words ("A pass on tonight's problem set"); a spelling it has no rule for (a
typo, spaced-out letters, slang, a language other than English and Spanish, an
emoji); context ("pass"); the teacher's decline reason (free text shown to the
student, but not a reward); and anything said or written in the room. Layers 1
and 2 are why none of those can move a grade; layer 3 only stops MathMaster
from publishing the promise itself.

## 13. The pass in TEAMS (2026-12-04)

The owner: "When used, it should put in a 100 for that assignment in TEAMS,
and now expired assignments are no longer excluded from the Practice Pass."
The plan and the decisions are in
`docs/plans/2026-12-04-student-teams-gradebook-next.md` ("Phase 3, as built").

### What changes, and what does not

| | A used pass |
| --- | --- |
| TEAMS, Practice sent as its own assignment (`<class>__<assignment>__practice`) | a row of **100**, marked `pass`, in place of "excused" |
| TEAMS, a lesson sent as one grade (`<class>__<assignment>`) | Practice counted as 100 inside the grade, taken only when higher (`passFrom` keeps the student's own) |
| MathMaster's grade, completion, Google Classroom, Grade Transfer's files | excused, exactly as before |

The canonical grade is not touched. `buildTransferUnit` still lists the
student as excused; it only adds ids for the sync to read
(`practicePassStudentIds`, and `practicePassRaises` for a whole-lesson grade
from `practicePassTeamsAssignmentGrade`). `teamsTargetFromTransferUnit` turns
those into marks on the target (`pass` on the excused student, `passGrade` on
a row). The grade is made in one place, on the server:

```
writeTeamsSyncTargets (gradingFunctions.js), both ways of publishing
  normalizeTeamsTargets            roster check; keeps the two marks
  applyTeamsPracticePassGrades     ← functions/shared/teamsPracticePass.mjs
  applyIntegrityReviewHolds
  applyTeamsMakeupRules
  store
```

### The rules of that step

- **The class's switch.** `teamsSyncClasses/{classId}.practicePassGrade` is
  `'hundred'` (the default, and what anything else reads as) or `'excused'`.
  With `'excused'` the stored targets are exactly what they were before this
  change: no row, no mark.
- **Never lower.** A Practice row is 100. A whole-lesson `passGrade` is taken
  only when it is above the row's own grade.
- **A confirmed integrity zero stays.** A row with `verdict` is never changed,
  and the builder marks no pass and offers no whole-lesson raise on a
  Practice the teacher zeroed, whether the pass was used before or after the
  decision. (A pass cannot be used on such work either, §4.)
- **A 100 already in TEAMS when the zero is confirmed is taken back.** The
  student is excused with the decision marked (`verdict` on the excused
  entry), and the engine writes 0 over a grade the sync itself wrote in that
  cell (the pass's 100, or a score from before the pass). A blank cell, a
  teacher's code and a number typed by hand are left as they are.
- **Under review, the 100 waits.** While the teacher's integrity review of
  that student's work on that assignment is open, the student stays excused
  (reason "Practice Pass (the 100 waits for your integrity review)") or keeps
  their own grade (`passWaiting`). The publish after the review is closed
  sends it.
- **Only the builder's mark makes a 100, and only for a use in use now.** An
  excused student with no `pass` mark (a browser tab from before the release)
  stays excused. The publish reads the class's uses itself
  (`classPointRewardRedemptions` where `classId`, one query, as the schedule
  reads them; `teamsPracticePassActiveUses`) and drops every mark (`pass`,
  `passGrade`, `teacherGrade`) whose student and assignment have no active
  use. So a Grade Export tab opened before the teacher undid a pass cannot
  give the 100 back (review of #690 (2)). `pass`, `passFrom`, `passWaiting`
  and `passUndone` on a row are dropped from anything a browser sends; only
  this step writes them.
- **Not make-up work.** A pass's 100 is not a make-up score for a make-up rule
  (`teamsMakeupOptionScore`): it raises no other grade.
- **Open lessons.** No 100 is given until the lesson closes (review of #690):
  the student stays excused (or keeps their score so far). An early 100 at
  #Count 0 could be cleared, or hold the lesson's #Count at 0 where TEAMS
  cannot clear a cell.
- **A pass's grade is kept.** Each grade a pass gives is recorded on
  `teamsSyncClasses/{classId}`: `passRaised[targetKey][studentId] = { g, b, at }`
  (`b`: the TEAMS grade before the pass, from the stored gradebook copy).
  Every publish keeps the higher of that and the student's grade, so a review
  opened later, the class switched to "excused", and an old tab's Send now
  never lower it. A confirmed integrity zero wins and drops it: on the
  whole assignment (`verdict`), on the Practice of a lesson sent as one
  grade (`passVerdict`, marked by the builder: the row goes back to the
  student's own, zeroed grade), or on a Practice sent as its own assignment
  (§ above). The teacher's undo writes
  `passUndone["<classId>__<assignmentId>"][studentId]`, and the next publish
  turns the record into a floor at `b`. A grade on record whose use the
  publish no longer reads as active is undone the same way, even if the
  undo's mark never reached the class document.
- **`b`, the floor.** Read from the stored gradebook copy when the pass's
  grade is first given, and kept when a whole-lesson pass grade rises later.
  With no copy that holds that column and student, `b` is the student's own
  grade at that moment (a whole-lesson row; a Practice the pass excused has
  none): a grade typed into TEAMS by hand is then not known, and an undo
  holds the student at their own grade from when the pass was given.
- **The teacher's later grade wins** (owner 2026-12-05). If the teacher grades
  a Practice question, or sets the whole assignment's grade, after the pass's
  grade was given, the builder marks the student (`teacherGrade`, from
  `practicePassTeacherGrades`: that work's grade with the teacher's grading
  counted, not excused by the pass). The publish clears the record entry,
  sends the teacher's grade, and the cell is no longer labelled "Practice
  Pass" in the mirror. Grade Transfer's files and Classroom still excuse it.
- **The record is written entry by entry** (`FieldPath('passRaised', key,
  studentId)`), so two publishes at once never overwrite each other's
  entries.
- **A full record.** `passRaised` is held to 200,000 characters. When a new
  grade does not fit, the entries of targets this publish no longer sends are
  dropped first (the 100 is given again if the target comes back with the
  pass still in use). Past that the new pass's grade is not given, the
  publish reports it (`practicePasses.recordFull`) and Send now tells the
  teacher. The student's check says "Right now a Practice Pass cannot put 100
  in TEAMS for your class" (`record-full`) instead of "will count as 100".

In TEAMS the engine treats the row like any other: a blank is filled, a lower
number is raised, a teacher's code or cleared cell is kept. The mirror cell
says "Practice Pass" (or "Practice Pass: Practice counted as 100, from 50").

### The teacher's control

Grade Export → the class's TEAMS gradebook → **Practice Passes in (class)**:
what a used pass gives (100, or excused as before) and how many a student may
use in a marking period. The limit applies in every class, linked to TEAMS
or not (decision C), so it is also under the class's rewards in the Classes
workspace (`PracticePassLimitSetting`), which every class has. It calls `setTeamsSyncPracticePass` (the teacher of
the class or a root administrator, as for `setTeamsSyncRoute`), which stores
the two fields and nothing else; the next publish applies them.

### How a teacher undoes it

| To | Do | In TEAMS |
| --- | --- | --- |
| Take back one pass | Undo it in the student's Rewards (§7) | At the next sync the cell goes back to the TEAMS grade from before the pass, or the student's own grade if higher; never lower than before. An old Grade Export tab cannot undo the undo |
| Replace the pass's grade with your own | Grade a Practice question, or set the whole assignment's grade | At the next sync TEAMS gets your grade, and the cell is no longer the pass's |
| Stop 100s for a class | Set the control to "Excused" | No new 100 is given. **Every pass grade already given stays** (the record above) |
| Stop passes on one assignment | The Practice Passes switch in Assignment Review (§4) | Passes already used are not undone |
| Keep one student's cell as it is | Type a code (EX) or clear the cell in TEAMS | The sync leaves a code, and a cell it had confirmed and finds cleared |

### Passes already used

They become 100 at the first publish and sync after the release, for lessons
of the current marking period (older lessons are not sent to TEAMS).
`scripts/report-practice-pass-teams-changes.mjs` lists those cells first,
from the records and MathMaster's stored copy of each TEAMS gradebook, with
the publish's own code. It has no write mode.

### The student's card

A pass's 100 arrives as a grade (`functions/shared/myTeamsGrades.mjs`). It is
final for the student whether or not the lesson has closed, so the card
offers no what-if and no next step on it.

### A use's reads

The use reads `teamsSyncClasses/{classId}` (the limit, and what the check
says about TEAMS) and `settings/gradingPeriods` outside its transaction, so
a publish writing the class's TEAMS document never makes a use run again.
The student's own Late Pass use on the assignment (`latePassUses/{lpu_…}`,
§14) is read inside the transaction, once, with the student's other
documents: a Late Pass used meanwhile is seen.
The student's use-lock document (`uselock_…`) carries `status: 'use-lock'`,
never `redeemed` or missing, so nothing reading it by id takes it for a use.

### Deploy

No Firestore rule, index or collection changed (`teamsSyncClasses` was already
server-only; the limit's query uses equality filters on the student's own
uses). New callables: `setTeamsSyncPracticePass`, `checkPracticePassUse`.
Changed: `redeemPracticePass`, `publishTeamsSyncTargets` and
`publishTeamsSyncTargetsOnSchedule` (with the builder copy the functions
predeploy makes), `getTeamsSyncMirror`, `getTeamsSyncState`, `teamsSyncStep`,
`getMyTeamsGrades`, `requestMyTeamsSend`. Functions before Hosting: a new
screen on an older server only loses the check before a use (the callable is
not found, the dialog says what it always said, and the use decides). An
older screen on the new server sends no `pass` mark from "Send current
grades", so its publish excuses; the schedule's next publish (every 30
minutes) makes the 100s.

### Not built

Practice answered after a pass still counts for nothing (it is retired at
ingestion, §5). Counting it toward the Recovery unlock needs ingestion, the
student runtime and the undo to change together; the plan's "Left out" says
exactly what.


## 14. The Late Pass (plan `docs/plans/2026-12-04-late-pass.md`)

**What it is.** A 24-hour individual extension a student starts on one closed
assignment by spending a pass. Rules: `functions/shared/latePass.mjs`. Server:
`functions/shared/latePassStore.mjs`. Not released to screens yet
(`REWARD_DEFINITIONS.latePass.released === false`).

| Callable | Who | What |
| --- | --- | --- |
| `checkLatePassUse({ assignmentId })` | student | The same decision as a use, in plain words (`message`, `sentence`, `windowEndsWords`, `windowCutShort`, `recoveryMayOpen`). Writes nothing. |
| `useLatePass({ assignmentId })` | student | One transaction: the soonest-expiring Late Pass that leaves at least 2 hours → `redeemed`; `latePassUses/{lpu_…}`; the student's `lateDueAt` = the end of the window: 24 hours, or the pass's expiry (the end of the marking period) if sooner, refused under 2 hours (override change kind `latePass`, never earlier, no attendance stub, with a `latePass` marker so the Warm-Up and exit ticket keep the cutoff from before); the staff history entry; lazy expiry of other passes. A retry returns `alreadyUsed`; two at once open one window (the second conflicts and is re-run). |
| `undoLatePassUse({ useId, reason })` | the class's teacher | The use → `reversed`; the pass comes back as a `restored` grant (`rlp_…`): a pass from the owner's grant keeps its own expiry (the end of the marking period); any other lasts at least 7 more days. **The window is not shortened** (the cutoff merges with the shared copy by "the later one wins"; at most 24 hours remain) and work done in it stands; until it ends it still counts as the student's open window. |

**Where it is read.** Nowhere new: every deadline reader already reads the
student's override (`resolveStudentDeadlines`), so the work opens, counts on
time, and is withheld from Grade Transfer and the TEAMS sync until the window
ends. Two additions:

- The Practice Pass is refused while a Late Pass window is open on the same
  assignment ("Your Late Pass is open on this assignment. Do the Practice now.").
  The use throws it (`failed-precondition`, reason `late-pass-open`); the
  check (`checkPracticePassUse`) answers it as a refusal, code
  `late-pass-open`, and spends nothing, like every other check refusal
  (review of #690, S8). After the window ends the Practice Pass's own rules
  decide: it may still be used on that work, and in TEAMS that Practice
  counts as 100 (§13; owner policy, kept on purpose).
- A Practice the teacher graded question by question (`hasTeacherQuestionGrade`)
  counts as complete: a Late Pass never reopens it, and with nothing else to
  reopen the pass is refused (`nothing-reopens`) and nothing is spent. A
  whole-assignment grade the teacher set refuses it (`teacher-set-grade`).
  Both are the Practice Pass's own rules (§13, review of #690, S6).
- Review My Work creates `grades/{sid}/reviewMyWorkOpens/{assignmentId}` the
  first time it shows the worked solutions. A Late Pass is refused on that
  work. Opens before this was deployed are not known.

**Facts the use reads, in its transaction:** the grade record, the assignment,
the student's override, the use, the Practice Pass waiver, the class, the class
policy (`latePassClassPolicies/{classId}`), the class's TEAMS sync record
(make-up rules, and its TEAMS marking period dates for unstamped work), `settings/gradingPeriods`, the solutions-opened record, the
storage flag, the student's available Late Passes in the class, and the
student's uses in the class. Before it: the class's open integrity reviews
(the TEAMS sync's own read).

**The solutions lock, and the choice before it (2026-12-09).** The record
`grades/{sid}/reviewMyWorkOpens/{assignmentId}` is written in two places, both
on the server and both only after the student chose:

- Review My Work (`loadMyReviewWork`). The page's first call sends
  `latePass: 'ask'`; when the record does not exist and the confirm step's own
  check says a Late Pass could reopen the work, the answer is
  `{ latePassChoice }`: no solutions, nothing written. Only
  `latePass: 'seeSolutions'` ("See the solutions anyway") shows them and
  writes the record. A page from before this is refused in words. When no pass
  could reopen the work, nothing is asked and the record is written as before.
- The closed assignment's no-credit copy (`recordClosedPractice`). It shows
  the same questions with answers, in the browser. `ClosedWorkLatePass.jsx`
  (through `src/QuestionEngineGate.jsx`) asks the same check
  first; "Practice anyway" records, then the questions are drawn.

A teacher lifts the lock for one student and one assignment with
`allowLatePassAfterSolutions` (the class's teacher of record or the root
administrator; one transaction): it deletes the record and keeps who and when
in `grades/{sid}/latePassSolutionUnlocks/{assignmentId}`. It lifts nothing
else and spends nothing. `getStudentRewards` lists the locks and the unlocks
(`latePassSolutionLocks`) for the teacher's Student rewards panel.

A closed make-up on the TEAMS card carries `closed: true` and
`latePass: true|false` (the teacher's "Yes, even as a make-up" switch,
`functions/lib/myTeamsGrades.js` `capsOfAssignment`), and reads "is closed" or
"is closed. You can reopen it with a Late Pass." Tests:
`tests/platform/latePassWoven.test.mjs`.

**Rules.** `latePassSolutionUnlocks`: no client reads or writes (not named).
`latePassUses`: the student and `authorizedTeacherEmails` read; no
client writes. `latePassClassPolicies`: the class's teacher and students read;
no client writes. `reviewMyWorkOpens`: no client reads or writes.

**Tests.** `tests/platform/latePassRules.test.mjs`,
`tests/platform/latePassStore.test.mjs` (an in-memory database),
`tests/platform/latePassReviewFixes.test.mjs` (the review findings of 2026-12-05),
`tests/platform/latePassConcurrency.test.mjs` and
`tests/integration/latePassConcurrency.test.mjs` (two uses at once; emulator),
`tests/rules/latePassRules.test.mjs` (emulator),
`tests/tools/latePassGrant.test.mjs`.

**Deploy.** Functions `checkLatePassUse`, `useLatePass`, `undoLatePassUse`,
`redeemPracticePass` (the open-window refusal) and `loadMyReviewWork` (Review My Work);
then `firestore:rules`. No index.

### The teacher's side (phase 4)

Every action is a callable that checks the class's teacher of record (or the
root administrator) on the server; a student is refused at `rewardTeacher`.
None of them changes a grade.

| What | Where | Server |
| --- | --- | --- |
| Class settings: on or off, open at once (1–4, default 1), a week (1–7, default 4; the owner chose 4 on 2026-12-04). Never a price: not sold (owner, 2026-12-04). | Classes → Class rewards, `LatePassClassSettings.jsx` (lazy) | `setLatePassClassPolicy` → `latePassClassPolicies/{classId}` |
| Each use: window, reopened work before and now, finished in time or not, **Undo** (reason, confirmed). Undo returns the pass; the window is not cut short. | The student's Rewards, `StudentRewardsPanel.jsx` | `getStudentRewards` (`latePassUses`, `describeLatePassUseForTeacher`), `undoLatePassUse` |
| Class line: "Late Passes this marking period: 12 used, 9 finished in time." | Gradebook, `LatePassClassLine.jsx` (lazy) | `getLatePassClassSummary` |
| Give one, always with an end date (7, 14 or 30 days). | Give a reward | `awardRewardGrant` (refuses a Late Pass with no end date) |
| Per assignment: "Yes (not if it is a make-up)" / "Yes, even as a make-up" / "No"; on a quiz, test or Test Cycle one line says why there is none. | Assignment Review, `LatePassAssignmentSwitch.jsx` | `rewardPolicy.latePassEligible` (missing / `true` / `false`), read by `latePassAssignmentAllowed` |

**Finished in time:** the window has ended, every reopened question has an
answer, and at least one was answered inside the window.

**Deploy (phase 4).** Functions `setLatePassClassPolicy`, `getLatePassClassSummary`,
`getStudentRewards`, `awardRewardGrant`; then Hosting. No rules or index change.

### The TEAMS card's step, and the unused-pass bonus (phases 5 and 6)

- **"Use a Late Pass on Lesson 4.3: up to +3"** in the student's "Your next
  steps" (`getMyTeamsGrades`): ranked by `functions/shared/myTeamsLatePass.mjs`
  (at least 1 point, 1 more than any free step on the same grade, one of the 3
  biggest steps, at most `min(passes, 2)`), and offered only where
  `latePassStore.mjs decideLatePassUse` (the function `checkLatePassUse` and
  `useLatePass` run) says yes (`functions/lib/latePassSteps.js`). Its button
  opens `UseLatePassDialog` for the lesson; nothing is spent there.
- **Unused-pass bonus:** `scripts/pay-late-pass-bonus.mjs`
  (`functions/shared/latePassBonus.mjs`), run by the owner after the passes
  end. 25 Class Points (`classPointTransactions/lpb_…`, a growth credit
  "Unused Late Pass") for each pass of the owner's grant that ended unused.
  Once per (campaign, student, pass). **Not announced to students** (owner,
  2026-12-05: the bonus may not be paid this marking period): no screen
  mentions it, and no number on the TEAMS card counts it
  (`tests/platform/latePassBonusNotAnnounced.test.mjs`). The script pays
  nothing unless the owner runs it.

### "With your passes": the second "best" number (owner 2026-12-05)

- **What it is.** "Best with open work: 69" and "With your passes: 85" on the
  student's TEAMS card, shown only when the second is higher. It assumes the
  student uses each pass where it gains the most and does the reopened work
  at full marks. It never counts unused Late Passes turning into Class Points.
- **Where it is decided.** `myTeamsGrades.mjs finish({ passes })` lists the
  closed Classwork and Practice grades a pass could raise and works out each
  gain with the card's own sum on top of "best"; `myTeamsMoves.mjs
  planTeamsPassUses` places the passes (exact, a small two-kind knapsack);
  `myTeamsPassFacts.mjs decideTeamsPasses` applies each pass's own rules
  (`decideLatePassUse`, `evaluatePracticePassEligibility`,
  `practicePassTeamsEffect`) and counts the passes that can really be used
  (`latePass.mjs latePassUsesPossible`: one window at a time, the weekly
  limit, the passes' end; Practice Passes held plus balance / 100, within the
  class's limit per marking period).
- **Who reads.** The student's card: `functions/lib/latePassSteps.js
  addLatePassSteps` (the same reads as the Late Pass step, plus the balance
  and the Practice Pass uses). The teacher's Outlook: `decideClassPasses`
  (three class queries, then per student with a pass to use their grade
  record, balance and 2 documents a lesson). Both call `decideTeamsPasses`,
  so they cannot disagree. View as student is the student's own answer.

**Deploy (phases 5 and 6).** Functions `getMyTeamsGrades`, `checkLatePassUse`,
`useLatePass` (they share the decision now); then Hosting. No rules or index
change. The bonus script needs no deploy.
