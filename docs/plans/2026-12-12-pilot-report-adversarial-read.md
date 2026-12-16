# Pilot results report: an adversarial read

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-11/12. **For:** the lead (findings sent first), and the lane that owns the report.
**Target:** `origin/claude/lane-report-a-question-design` at `ffbc0eb2e`, read in a scratch worktree, not merged. No product code changed. The top three were re-read in the code by this lane before they were sent.
**Evidence:** the two scratch tests are kept beside this page, `docs/plans/2026-12-12-pilot-report-adversarial-read/*.scratch.test.mjs.txt`. They are `.txt` because the report's code is not on this branch; drop them into `tests/` on the report's branch and remove the `.txt` to run them.
Files reviewed: `functions/shared/pilotReport.mjs`, `functions/lib/pilotReportGatherer.js`, `tests/platform/pilotReport*.test.mjs`, `tests/integration/pilotReport/`, plus the rules and writers the report trusts (`firestore.rules`, `functions/accountsFunctions.js`, the evidence writers).

Scratch files. These are uncommitted, and no product code was changed:
- `tests/scratch-pilot-attack/pure.scratch.test.mjs` runs on the calculation alone: `node --test tests/scratch-pilot-attack/pure.scratch.test.mjs`. 9 out of 9 pass, and each passing test is a working demonstration of its finding.
- `tests/scratch-pilot-attack/gatherer.scratch.test.mjs` runs the gatherer and the checked-in `firestore.rules` against the emulator.
- `tests/scratch-pilot-attack/firebase.json` sets these emulator ports: firestore 18301, websocket 19451, hub 14601, logging 14701, ui off. The run command was:
  `npx firebase emulators:exec --only firestore --project demo-pilot-attack --config tests/scratch-pilot-attack/firebase.json "node --import ./tests/integration/support/emulatorTransactions.mjs --test --test-concurrency=1 tests/scratch-pilot-attack/gatherer.scratch.test.mjs"`. 3 out of 3 pass, and the emulators shut down cleanly. No emulator or node --test process is left running.
  One note: the Admin SDK printed `MetadataLookupWarning ... status code 502`. This was the SDK's own credential probe, refused by the proxy. The checked-in suite makes the same probe. No Firebase project was contacted.

---

## Findings, ranked (most likely to expose a student or mislead a district comes first)

### 1. HIGH (re-identification). The pilot total minus the visible class totals recovers a hidden class, including a class of one.
- **Where:** `functions/shared/pilotReport.mjs:204-211` (hiding is per cell), `:261-295` (`numbersFor`), `:326-342` (the pilot version is built over everyone with no complementary hiding).
- **Mechanism:** a class with fewer than 10 students prints "fewer than 5" and "too few to show" everywhere. The pilot version still prints exact totals that include that class. The other classes are shown exactly. A share times its printed denominator gives an exact count (finding 2). So: hidden class = pilot − sum of the visible classes. The checked-in test already shows the arithmetic: `tests/platform/pilotReport.test.mjs:189-190` gives class a = 12 and pilot = 16, so the hidden class has 4.
- **Demonstration:** scratch test A1. Setup: a class of 12 and a class of 1. The one child is active in weeks 1 and 3, has 37 answers, and has not finished assignment x. The solo class version is fully hidden. Output:
  `recovered: enrolled 1 active by week [ 1, 0, 1, 0 ] answers 37 completed x 0`
  The same subtraction recovers `gradesChangedByHand` and `gradesSentToGradebook` for that one child. The same works for any count hidden in a class of 10 or more, because the pilot shows it.
- **Smallest fix:** complementary suppression at the pilot level. If any class in the pilot is hidden (fewer than 10 students), or if exactly one class has a hidden cell, also hide the matching pilot cell. The other option is to leave hidden classes out of the pilot numbers entirely and print "N small classes not included". The simplest rule: compute the pilot over the classes that are shown, and add a line saying how many students were excluded, rounded to 5.

### 2. HIGH (re-identification). Shares print counts under 5 exactly, which defeats the "fewer than 5" rule in every class of 10 or more.
- **Where:** `pilotReport.mjs:208-211`. `hideShare` checks only the denominator (at least 10). It never checks the numerator, or the denominator minus the numerator. `round3` keeps 3 decimals (`:96`), which is exact for n up to 1000. `enrolledByWeek` is printed beside it.
- **Demonstration:** scratch test A2, a class of 12. Output:
  `activeShareByWeek [ 0.083, 1, 0.083, 0.083 ] enrolled [ 12, 12, 12, 12 ] completionShare 0.083`
  `=> active counts [ 1, 12, 1, 1 ] completed 1`
  A share of 1 or 0 also discloses a fact about every child in the class: all were active, or nobody finished.
- **Smallest fix:** in `hideShare`, also return HIDDEN_SHARE when `numerator < SMALL_COUNT` or `denominator - numerator < SMALL_COUNT`. Then round shares to whole percent, or to the nearest 5%, so share × n no longer gives an exact count.

### 3. HIGH (flattering). The joiner rule makes any slow starter vanish from the early weeks. No `recordCreated` option exists at this commit.
- **Where:** `pilotReport.mjs:252-256` (`startWeekOf` and `enrolledIn`) and `pilotReportGatherer.js:170-171,183` (the first answer ever).
- **State of the fix:** `grep -rn recordCreated` finds nothing in functions/, src/, tests/, scripts/ or docs/, and nothing in `git log --all -S recordCreated`. It is only proposed, in the comment at `tests/platform/pilotReport.test.mjs:131-143`, which asserts the inflated value as expected.
- **Demonstration:** scratch test B1, 30 enrolled students, 8 of whom first answer in week 3. Output:
  `enrolledByWeek [ 22, 22, 30, 30 ] activeShareByWeek [ 1, 1, 1, 1 ] weeksAtOrAboveTarget 4`
  The true weeks 1 and 2 are 22/30 = 0.733, below the 80% target. Scratch test B1b shows it is circular: a joiner is always active in their first counted week (`weeksActive == weeksEnrolled`). Measure 1, the headline target, is therefore biased upward by construction.
- **Smallest fix:** count every rostered student from week 1, unless the roster has a dated join. The `recordCreated` proposal does this: use `grades/{id}.createdAt` or the `student_class_assigned` admin audit date, never the first answer. Until then, print alongside every share the number of students who were rostered but not yet counted.

### 4. HIGH (cross-district, latent until a callable loads the gatherer). There is no district filter at all, though the header says there is one.
- **Where:** `pilotReportGatherer.js:30-32` says "When records carry `district`, each query gains it through districtScope". No such code exists. The gatherer imports neither districtScope nor districtTenancy, and takes no district parameter. Unfiltered reads:
  - `:101`: class ids are taken from the caller as given.
  - `:107-118`: classes are read by id.
  - `:123-127`: `grades where classId in [...]`.
  - `:139`: assignments by `array-contains-any`.
  - `:174`: `classroomGradeSyncs where studentId ==`, which has no district and no window.
  There are no collectionGroup queries (that part held). `scopeJobWalks` does not exist in this tree, and `requestDistrictFromAccount` is off (`functions/shared/districtTenancy.mjs:72`). Nothing in the gatherer would consult either.
- **Demonstration:** scratch test C1 (emulator). Classes are stamped `district: north` and `district: south`. Output:
  `classes read [ 'north-alg', 'south-alg' ] | south teacher rows [ 'Made Up s0', 'Made Up s1' ]`
  `north roster includes the south-stamped record: true north enrolled [ 11, 11, 11, 11, 11 ]`
  If the future `getPilotReport({ pilot, classId? })` checks the caller against the pilot record but not each classId's district, one class id copied from another district returns that district's children by name in the teacher version. A record stamped for another district, or with no stamp, that names a pilot class is counted silently.
- **Smallest fix:** make `gatherPilotReport({ db, districtId, ... })` required. Read through `districtScope(db, districtId, { scopeOf, mode })`, or at least drop any class, grades, assignment or sync document whose `district` is set and differs from `districtId`, and report them. Refuse, rather than skip, a requested class of another district. Correct the header comment now, because it currently asserts a protection that does not exist.

### 5. MEDIUM-HIGH (re-identification and wrong history). Week-over-week exports, and a student moving classes, reveal that student and rewrite the old weeks.
- **Where:** `pilotReport.mjs:240-244,252-257`. Membership is today's `classId` only (`rosterMembership.mjs:22-25`). All of a student's weeks are credited to their current class, and are removed from the class they left.
- **Demonstration:** scratch test A3. Class A has 15 students. One student moves to B between two exports. Output:
  `A week1-3 export 1 [ 0.933, 1, 0.933 ] [ 15, 15, 15 ] | export 2 [ 1, 1, 1 ] [ 14, 14, 14 ]`
  `moved child active by week = [ 0, 1, 0 ]`
  The teacher knows who moved, so the two exports give that child's whole weekly history. Class A's past weeks also improve after the fact (0.933 becomes 1). Assignments: a mover's completion is checked only against their current class's assignments (`pilotReportGatherer.js:187-190`).
- **Smallest fix:** until memberships carry dates, freeze the weeks already reported. Store a snapshot per closed week, or at least print the date the report was made and "classes as of that date". Also apply finding 2's numerator rule to week-over-week changes: if enrolled changes by fewer than 5 between two exports, hide the changed weeks.

### 6. MEDIUM (numbers anyone with a teacher account can move). The report trusts fields that any teacher can write from a browser.
- **Where:** `firestore.rules:893-899` lets any `teacher()` create `grades/{id}` with any `classId`. `firestore.rules:2003-2009` lets any teacher create or update any assignment's `assignedClassIds` and `dueAt`. Neither is a server-owned field (`:1913-1934`). The gatherer reads both at face value (`pilotReportGatherer.js:123-152`).
- **Demonstration:** scratch test C2, emulator with the checked-in rules and `assertSucceeds`. Output:
  `baseline completionShare 0.417 assignmentsCounted 3 (includes the ARCHIVED assignment "gone")`
  `after the teacher moved two due dates: completionShare 1 assignmentsCounted 1`
  `after a stranger wrote a roster row and an assignment: enrolled [ 13, 13, 13, 13, 13 ] active [ 0.923, ... ] completionShare 0.462 assignmentsCounted 2`
  The teacher of record pushed a poorly finished assignment's `dueAt` past the report date, or to null, and the class went from 41.7% to 100% completion. A teacher of another district (`district: south` claim, a stranger to the class) added a never-active roster row and an assignment to a pilot class.
- **Smallest fix:** in the report, count only assignments whose class's teacher of record created them (`createdBy` / owner field), and that are not archived or unpublished. Take the due date from a server-written publish record, or freeze the assignment list into the pilot record when each week closes. In the rules, restrict grades `create` to the class's teacher (`classId`'s `teacherOfRecord == request.auth.token.email`). Restrict assignment `assignedClassIds` writes to classes the caller teaches. That rule change is a separate fix with its own owner.

### 7. MEDIUM (flattering). Leavers, including students removed mid-pilot, vanish from every past week.
- **Where:** `pilotReport.mjs:30-33,240-244`. This is a decided rule (decision 3). The report object carries no count of leavers, so the line "Students who left the class are not counted" cannot say how many.
- **Demonstration:** scratch test B2. Two disengaged students out of 12 are removed. Output:
  `with [ 0.833, 0.833, 0.833, 0.833 ] | after removal [ 1, 1, 1, 1 ]`
  Removing the two non-users turns 83% into 100% for every past week.
- **Smallest fix:** add a `leftDuringPilot` count to both versions, rounded to 5. The gatherer can take it from `adminAudits` `student_removed_from_class` and `student_class_assigned` rows in the window. Until memberships are dated, keep a leaver in the weeks before the audit date.

### 8. MEDIUM (flattering). `answersGradedAutomatically` counts every evidence event, not answers graded automatically.
- **Where:** `pilotReportGatherer.js:172` counts all `evidenceEvents` in the window. Evidence events carry no `gradedBy` (`functions/shared/attemptEvidenceEvent.mjs:122-140`). One event is written per attempt, so retries are counted (`eventKey` per attemptNumber). Path practice, live challenge, modeling labs and test-cycle responses are all included. Client-verdict answers (`gradedBy: 'client'`, `questionFamilyGrading.mjs:5`) and answers a teacher later overrides are also counted. The design (line 29) relies on `gradedBy`, which lives on the submission receipt and not on the evidence event.
- **Demonstration:** found by reading the code, with the writers cited above. Scratch test A1 shows the count is passed straight through.
- **Smallest fix:** count the submission receipts the server wrote with `gradedBy: 'server'` in the window, or rename the field to `answersRecorded`. Do not present it as teacher time saved.

### 9. MEDIUM-LOW (wrong). Archived and unpublished assignments are counted, and disabled accounts stay enrolled.
- **Where:** `pilotReportGatherer.js:142-147` filters only test cycles and due dates, not `archived` or `unpublished`. `:130-133` keeps students whose `status: 'disabled'`, set by `setStudentAccountActive` (`accountsFunctions.js:2034-2037`), which leaves `classId` in place.
- **Demonstration:** scratch test C2 baseline counted the archived assignment "gone" (`assignmentsCounted 3`). Scratch test B6 printed `disabled account counted: true`.
- **Smallest fix:** drop `archived === true` and `unpublished === true` assignments, matching the gradebook. Drop or separately count `status === 'disabled'` records.

### 10. LOW (flattering). Rounding before the target comparison counts 79.96% as "at target".
- **Where:** `pilotReport.mjs:210` (round3) and `:289` (compares the rounded share to target).
- **Demonstration:** scratch test B3. Output: `true share 0.7995991983967936 printed 0.8 weeksAtOrAboveTarget 4`. This needs n of about 400 or more, which is reachable at pilot level (600 students).
- **Smallest fix:** compare `activeByWeek[i] / enrolledByWeek[i] >= target` on the raw ratio, and round only for display.

### 11. LOW (wrong label). A hidden week turns `weeksAtOrAboveTarget` into the false statement "fewer than 5".
- **Where:** `pilotReport.mjs:289`.
- **Demonstration:** node one-liner, 10 weeks, a class of 10, week 1 hidden. Output: `10 weeks; shares ["too few to show",1,1,1,1,1,1,1,1,1] weeksAtOrAboveTarget = fewer than 5`. The truth is 9 or 10.
- **Smallest fix:** return HIDDEN_SHARE (or a third word such as "not shown") instead of HIDDEN_COUNT. Alternatively, count only the weeks that are shown and say how many were hidden.

### 12. LOW (wrong). The current, half-started week is scored, and the count window runs across skipped weeks.
- **Where:** `pilotReportGatherer.js:97` keeps any week that has started, so a report run on Monday at 1 am scores that week. `:99-100,172-178` use one contiguous window from the first week to the last, so answers, grades sent and grades changed during Spring Break (`skipWeeks`) are counted, and assignments due in a skipped week count too.
- **Demonstration:** scratch test B6. Output: `run at 1 am Monday, weeks 5 last-week share 0`. This drags down a share the district may read as real. The skipped-week finding comes from reading the code.
- **Smallest fix:** keep only weeks whose `endMs <= nowMs` (closed weeks), or mark the open week "in progress". Sum the grading counts per kept week's range instead of over one window.

### 13. LOW (identifier in the class version). The class version is keyed by `classId`, which can be a slug of a free-text period label.
- **Where:** `pilotReport.mjs:297-305` (the `report.class[classId]` key). `classModel.mjs:138-142` builds `periodClassId` from the period label (60 characters of free text) during the period migration. The "no name, id or email" test checks values and the class `name`, but not class ids (`tests/platform/pilotReport.test.mjs:79-94`).
- **Smallest fix:** key the class and pilot versions by an index (`class-1`, `class-2`), and keep the classId mapping only in the teacher version.

---

## What was checked and held

- **Time zones and week edges.** Sunday 23:30 Central falls in the right week, both in winter (`2027-01-18T05:30Z` gives `2027-01-11`) and in summer time (`2027-03-15T04:30Z` gives `2027-03-08`). The DST night of 14 March 2027 (`2027-03-14T08:30Z`) gives `2027-03-08`. The week of 8 March ends at `2027-03-15T05:00Z`. Every Monday of 2027 places cleanly in Chicago, Denver, Phoenix, New York, Los Angeles, Honolulu and Anchorage (scratch test T1). The gatherer passes `pilot.timeZone` to every range.
- **Type of `occurredAt`.** Every server writer stores numeric ms: `attemptEvidenceEvent.mjs:127`, `mathPathFunctions.js:3170,3438` (`Date.now()`), `testCycleFunctions.js:1367` and `liveChallengeFunctions.js:2460,2475`. The numeric range queries therefore match. The browser cannot create evidence events (`firestore.rules:1047-1050`), so "active" is server-recorded. The override audits' `at` is an ISO string in the suite and is queried as ISO, and the audits are server-only (`firestore.rules:1021-1023`).
- **Free text.** The class and pilot versions carry only the fixed fields, and `course` is an enum (`classModel.mjs:80-81`). No assignment title, override reason or student name reaches them. The pilot version carries no course or class id.
- **Student in two classes.** Counted once in the pilot (`pilotReport.mjs:325-336`).
- **Reopened or regraded assignments.** Completion is the current tracker state, with no best-of and no double count, and `classroomGradeSyncs` keeps one row per student per post. Completion is held equal to the gradebook by `tests/platform/pilotReportCompletionParity.test.mjs`; I did not attack that further. Merged (combined) accounts are taken out of their class at merge (`accountsFunctions.js:3615-3618`), so they are not double counted.
- **Survivorship on completion.** Every rostered student is in every class assignment's denominator, including students who never started. (A joiner is responsible for assignments due before they joined, which deflates completion slightly.)
- **Averages.** The pilot shares are pooled, not averages of class averages. The median per assignment is labelled as a median.
- **The gatherer is not loaded by anything.** It holds today, per `tests/platform/pilotReport.test.mjs:228-238`. The `pilotReport` switch is not yet in `districtFeatures.mjs`. Findings 4 and 6 are therefore latent until the callable lands.
- **collectionGroup.** None is used.

---

## Re-checked on the report lane's `cf0c347c5` (2026-12-12)

The earlier cases were re-run against the new API (class versions keyed `class-1…`, `answersRecorded`, `recordCreatedWeek`, `joinerRule`, `printWeeklyAllOrNone`, week snapshots, `gatherPilotReport` needs `district`), and the lead's new attacks were tried. Made-up data only; the emulator run used private ports after this lane's gate had finished. Evidence: `docs/plans/2026-12-12-pilot-report-adversarial-read/recheck-cf0c347c5/` (`pure`, `store` and `gatherer` scratch tests as `.txt`; 21 pure and store cases pass, each a demonstration; the gatherer file ran 5 of 5 on the emulator). The top findings were re-run by this lane before they were sent.

| # | Severity | Finding | Where | Smallest fix |
|---|---|---|---|---|
| R1 | HIGH | A hidden cell in a class of 10 or more comes back as the pilot figure minus the printed classes: the check looks at the uncovered group's size, never its count, and shares print to 3 decimals. Two classes of 12: class-1 hidden, class-2 `[0.5, 12, 7]`, pilot `[0.25, 24, 8]`, so class-1 had 0 of 12 active and exactly 1 hand change. | `functions/shared/pilotReport.mjs:453-461, 470-473, 113` | Run the count and share rules on the remainder's own numbers; print whole percents. |
| R2 | HIGH | A teacher's own exact rows plus the pilot recover a hidden class, a class of one included (a 12, b 12, solo 1: the pilot prints because a + solo is 13; pilot − b − own = the solo child). | the same | A pilot cell prints only if removing any one further class still leaves a safe remainder, or hidden classes are left out of the pilot figures with a rounded count of students not included. |
| R3 | HIGH (latent) | The district check trusts the record's own `district`, which any teacher can set when creating a grades row or an assignment; both are counted even with `claimRequired` on. | `functions/lib/pilotReportGatherer.js:115-116`; `firestore.rules` grades create | A client may set `district` only to its own claim, or it becomes server-only. |
| R4 | HIGH (needs snapshots) | A class under 10 today still prints: "behind" counts leavers, while grading counts and completion sum over today's roster (10 → 1 prints that child's figures). | `pilotReport.mjs:355-357, 376-379, 397` | Today's roster size for those figures; each week's set for weekly ones. |
| R5 | MEDIUM-HIGH | Two exports either side of a leave, delete or move: the difference in grading counts is that child's own counts, snapshots or not. | `pilotReport.mjs:376-379` | Freeze per-class grading counts in each week's snapshot, or round every printed count to 5. |
| R6 | MEDIUM-HIGH | Class version minus teacher version gives a deleted child's week-by-week activity (`[0,1,1,0]`). | the same | As R7. |
| R7 | MEDIUM-HIGH | `forgetStudent` removes the id but keeps the student under a number: the gap names it, numbers follow sorted ids, and every week keeps that number's membership and activity. The data map's `studentData: []` for the weeks is wrong. | `functions/lib/pilotSnapshotStore.js:79-80, 143-155` | Per-class counts in each week; on forget, remove the number from every week in one transaction; random numbers. |
| R8 | MEDIUM | `forgetStudent` is a read-modify-write outside a transaction: on the emulator a concurrent week write lost a key, a number was reused and a past week credited to a student who was not there; a week built before a delete and written after it brings the id back. | `pilotSnapshotStore.js:148-153` | `runTransaction`; a week write drops ids that are deleted or marked. |
| R9 | MEDIUM (latent) | Unstamped records count as the home district while `claimRequired` is off (as shipped): a legacy unstamped class of another district is accepted, with names. | `pilotReportGatherer.js:115` | Refuse while any read record is unstamped and more than one district exists. |
| R10 | MEDIUM (latent) | A child in two classes: A + B − pilot is that child. | `pilotReport.mjs:376-379, 493-495` | Credit each student to one class. |
| R11 | MEDIUM | `printWeeklyAllOrNone` adds no leak of its own but sharpens R1. | as R1 | R1's fix. |
| R12 | MEDIUM | The gatherer passes no snapshots, so earlier 5, 7 and 9 are unchanged on the real path (archived assignments and disabled students counted; leavers rewritten into past weeks). | `pilotReportGatherer.js:153-157, 166-171, 220-227` | Drop archived, unpublished and disabled now; load the snapshots. |
| R13 | LOW | Answers in skipped weeks still counted (6 against 3); `writePilotRecord` uses `set`. | `pilotReport.mjs:122-123, 196-197` | Count per kept week. |
| R14 | LOW | `class-N` keys shift when a class is added between exports. | | |

**The thirteen earlier findings:** fixed 2, 8, 10, 11 and 13; partly 1, 3, 4, 5, 7 and 12; still open 6 and 9.

**What held:** create-only weeks under four concurrent writers (one wins, the others are refused, never mixed, five rounds); the id is gone from the store after forgetting; the small-cell rules inside one version; a stamped other district refused; week edges and time zones.

**For the deletion (this lane):** when the store lands, a deleted student leaves the number gap in `keys/students` and their weekly membership and activity in `weeks/*`. `permanentlyDeleteStudent` has no pilot step, nothing calls `forgetStudent`, and nothing lists a student's pilots; with R8 open it is not safe to call. `tests/platform/studentDeletionCoverage.test.mjs` fails until the store is seeded in the deletion suite or listed.

---

## Third pass, on the report lane's `aa251374c` (2026-12-12): not clean

The printing code and the store are those of `0dfe8fc93` (the joiner rule is now the account-creation week). Made-up data, the real `buildPilotReport`, the emulator on private ports; nothing committed on the report's branch. The headline arithmetic and the mutation M8 were re-run by this lane. Evidence: `docs/plans/2026-12-12-pilot-report-adversarial-read/recheck-aa251374c/` (the search scripts and their outputs, as `.txt`).

**A. The lane's stated limit does not hold: one student's count can be pinned exactly.** A teacher who knows their own class total T exactly gets two windows five wide for another class B, one from B's own rounded figure and one from the pilot's rounded figure minus T; they are offset by T mod 5 and can overlap in one number. In two exports the difference is the student. Example: T = 361; B prints 585 then 575, the pilot 950 then 940. Export 1: B in [583, 587] and in [587, 591], so 587; export 2: 577. The leaver had exactly 10 answers. Exact pins were built for two to six classes. Over 6,000 random worlds times three counts (two to six classes of 10 to 30, one leaver, mover or deleted student) there were 68 exact pins (0.4%), usually 4 or 9 candidates; an exact pin needs the student's count to be a multiple of 5. Weekly activity in weeks that are reconstructed, as every week is today, is pinned in 24.8% of one-week worlds with no teacher data at all (B is 10 plus the leaver: its share prints 50% then 0%). `leftDuringPilot` and `studentsInSmallClassesNotIncluded` print for groups of 1 to 9; `weeksAtOrAboveTarget` judges the unrounded ratio. A student who moves into a teacher's class shows in that teacher's version with counts earned under the previous teacher.

**B. The ~200-world property test misses 9 of 12 printing-rule mutations** (shares from unrounded counts; small classes not left out of the pilot; the completion share and median printed for any group; weekly shares judged by today's roster; a stored week's enrolled count printed exactly; hidden weeks counted at target; grading counts judged by everyone ever on the roster; forgotten students' stored counts ignored). It never passes week snapshots, checks shares only for a whole number from 0 to 100, has no pilot-level small-class check and one fixed seed. Two of them (M6, M8) pass all 42 of the report's tests; M8 prints `answersRecorded: 110` for 9 students. When a class drops to 9 it leaves the pilot, and the pilot's stored-week enrolled figure changes for past weeks.

**C. `forgetStudent` holds in the deletion flow** (one transaction; no id or number left; 50 raced rounds with the row deleted first: no key lost, no number reused, no id back). Two caveats: each stored week keeps its enrolled and active counts, so their difference from the members left gives the forgotten child's week-by-week activity (never printed; readable in the district's store); and run while the roster row is present and unmarked, a stale week write brings the id back.

**D.** R3 and R9 still open, as the lane states; R4 fixed for the grading counts and completion; R5 rounded, but exact in the cases of A.

**Fix directions sent to the lead:** rounding alone cannot stop a difference against an exact teacher total: round the teacher version the same way for any figure the district sees for that class, or print no per-class figure to the district, or add noise; print a count of students under 10 as "fewer than 10"; give the property test week snapshots, pilot-level checks, completion figures and several seeds.

## Fourth pass, on the report lane's `976b7d85c` (2026-12-12): the printing rule holds; three faults and two open points

Read: `functions/shared/pilotReport.mjs` and `functions/lib/pilotSnapshotStore.js` at `976b7d85c`, run with made-up data only. The real `buildWeekSnapshots` and `buildPilotReport` were used; no database was touched. Nothing was committed on the report's branch. Evidence (scripts and their outputs, as `.txt`): `docs/plans/2026-12-12-pilot-report-adversarial-read/recheck-976b7d85c/`.

**The mutations are now caught: 16 of 16** (`mutate4.out.txt`; M17 in that script adds `+ 0`, a no-op control, and is not counted). Each mutation, with the test that catches it:

| | Mutation | Caught by |
|---|---|---|
| M1 | every share from unrounded counts | the joiner test, the completion test, "a student in two classes" (5 fail) |
| M2 | small classes not left out of the pilot | "a class of 4 …", "a class that drops under 10 …", the four-seed property test |
| M3 | completion counted from hidden weeks too | "a class of 4 …", the property test |
| M4 | each assignment's share (the median) from unrounded counts | the completion test, the property test |
| M5 | every week judged by the latest week's enrolled count | "two exports either side of a leave, a move or a deletion" (D7), "a class that drops under 10", the property test |
| M6 | a stored week prints its enrolled count exactly | the joiner tests, "a student in two classes" (7 fail) |
| M7 | weeks at target from the raw ratio, hidden weeks too | "a class of 4", "a week with fewer than 10 enrolled prints nothing", "weeks at target are counted from the printed shares" |
| M8 | grading counts summed over hidden weeks too | the property test only |
| M9 | grading counts not rounded (control) | "a week with fewer than 10 …", the property test |
| M10 | the threshold 10 → 5 (control) | "a class that drops under 10", the property test, "a small class is in no pilot figure" |
| M11 | the threshold 10 → 9 | as M10 |
| M12 | the stop rule gone (a class that drops under 10 prints again) | "a class that drops under 10", the property test |
| M13 | a count of students under 10 rounded, not "fewer than 10" | "a class of 4", "a count of students under 10 prints as …", the property test |
| M14 | the teacher's version counts a moved-in student from week 1 | "the teacher's version shows a student who moved in only from the week they joined" (D10) |
| M15 | the rolling record restarts each student's "since" every week | as M14 |
| M16 | `studentsInSmallClassesNotIncluded` printed exactly | "a class of 4", "a count of students under 10 …", the property test |

M8 and M14/M15 each rest on one test; a second check for each would be cheap.

**Two exports either side of a leave, a move or a deletion: every figure for a week is the same in both.** Every per-week figure is read from the stored week alone (the `prints` flag, the enrolled and active counts). M5 is caught by the lane's D7 test. What can differ between two exports is not a week's figure: the totals over weeks (a sum of frozen weeks, rounded once), `classesCount`, `teachersCount` and `studentsInSmallClassesNotIncluded` (from the latest week and today's class list), and a class's `course` (read live).

**F1. MEDIUM (wrong, and in the quotable version). When a class stops printing, the pilot counts its students as leavers.** The stored week's pilot `left` is "in last week's included classes, not in this week's". A class that drops under 10 is no longer included, so every student still in it counts as having left the pilot. In `probe4.out.txt` (P1), one student moves from a class of 10 into a class of 20 and nobody leaves any roster: the stored pilot week records `left: 9`. A class that starts printing at 10 adds its students as `joined` in the same way, but that count is not printed. `leftDuringPilot` is in the pilot version, the one the company may quote. **Fix:** count the pilot's leavers as students on no roster of the pilot this week, not "not in an included class". Report the students whose class stopped printing under `studentsInSmallClassesNotIncluded`, which already says that.

**F2. LOW (false label). A class that stops prints "fewer than 5" for its enrolled count in every later week**, whether it has 9 or 15 (P2: a class of 10, 9, 15, 15 prints `[10, "fewer than 5", "fewer than 5", "fewer than 5"]`). This is finding 11 again in a new place. **Fix:** a word that is true for a stopped or hidden week, such as "not shown". Keep "fewer than 5" for a count that is.

**F3. MEDIUM (a deleted student's id comes back). Still open from the third pass (C, second caveat).** `writeWeekSnapshot` builds the new members record from the roster the gatherer read before the transaction. Inside the transaction it reads only the week and the previous members record. A deletion that marks the student and runs `forgetStudent` between the gathering and that transaction is undone: the id is written back, and stays until the next week's write. After the pilot's last week, it stays for good. **Fix direction:** in the same transaction, read the roster row of each student in the new record and leave out any that is gone or marked. A deletion's mark written after that read makes the transaction retry. Also, when `forgetStudent` is wired into the deletion, it must run over every pilot of the district, including pilots that a newer record replaced (their members records keep their ids).

**F4. Owner's point (what "counts only" keeps). A stored week keeps exact counts for classes that never print.** For a class of 1, its stored week is that student's week: whether they were active, their answers, the grades sent and changed, and each assignment complete or not. It stays after the student is deleted, and `studentDeletionCoverage` lists `districts/pilots/weeks` as holding no one student. Those counts are never printed. They are used only for `weeksNotShown`, and for whether any assignment was due. **Recommendation:** for a class week that does not print, store `{ prints: false }` and no counts. That makes the coverage line true for small classes too.

**F5. Conditional (re-identification, if a class CSV reaches a teacher).** Under the design, a teacher gets only their own version and an administrator gets all three; an administrator already sees every class exactly, so nothing is exposed as designed. But suppose a teacher of class A also holds class B's printed version and the pilot version, in a pilot of two printing classes. Then B's own rounded figure and the pilot's rounded figure minus A's exact figure give two windows five wide, which can meet in one number. In P3 this pins B's exact enrolled count in 7.7% of weeks and B's exact active count in 9.0%. **Recommendation:** the export of class versions stays with district administrators. Say so on the export screen.

**The stop rule ("can stopping reveal who left?").** Stopping is decided from the stored week's enrolled count alone. The week a class stops, its export shows a printed count the week before (10 or more) and a hidden one this week. Anyone reading the export learns that at least one student left that class that week, and nothing more: later weeks stay hidden, so they hide later changes. A deletion and a leave look the same. The cost is that a class that dips to 9 for one week is hidden for the rest of the pilot (P2). That is deliberate, and it is the reason for F2's label.

**The pilot lane's edit to this lane's deletion files is what I would have made.** The rolling members record is pinned in `LEFTOVERS` as `'id'` until `forgetStudent` is wired into the deletion, and the seeded record has ids and join weeks only. `districts/pilots` and `districts/pilots/weeks` were added to the no-student list, but the `weeks` line holds only once F4 is done. The edit merges cleanly with this lane's `798e18983` (a second audit entry in the same seed). The branch conflicts with the spine in two switch-ledger files, which is theirs to merge.

**Held:** `firestore.rules` has no match for pilots, so every pilot path is server-only (the lane's rules test checks this). Weeks are create-only and stored in order. The pilot record is written once. Class keys carry over to a replacing record.

## Fifth pass, on the report lane's `dc1d221c5`

**Verdict: F1, F3, F4 and F5 hold as built; F2 is half done; four small gaps.** None blocks the three approved functions. The F3 guarantee depends on one thing the deletion does not do yet (G1). Evidence is in `recheck-dc1d221c5/`. All of it uses made-up data, either pure or on a private Firestore emulator.

**F3 holds from every side tried** (`race5*.test.mjs.txt`, `race5*.out.txt`). The cases:
- The mark and `forgetStudent` start while the weekly transaction reads the member's roster row, the rolling record, or the week document.
- The student is a new member, or one counted the week before.
- The mark lands strictly after the transaction has read the row.
- The mark lands after the week is written.
- The student is in two pilots, one replaced, and stale input is written to the replaced one after the forget.

In every case the forgotten id is absent from every rolling record at the end. A storm of 120 students writing their rows during the first week's write (120 rows read inside the transaction) completed in one attempt on the emulator. The emulator locks the way production's server transactions do, but this says nothing of production's lock timeouts.

**G1 (to pin when wiring; not a fault today).** The code comment says "a mark written after this read makes the transaction retry". On the emulator it does not. The mark's write waits for the week's transaction to commit, so the week counts the student and writes their id back. Only the deletion's `forgetStudent`, run after the mark, takes it out again. Nothing calls `forgetStudent` yet. **Recommendation:** the change that wires it into the deletion gets a test that the deletion calls `forgetStudent` after its mark; correct the comment.

**F1 is fixed for its case:** one student moving from a class of 10 into a class of 20 now stores pilot `left: 0` (was 9). **New, LOW (undercount):** a student who moves from a printing class into a small class and then leaves the district is never a pilot leaver. They were not counted as leaving when they moved, and when they left they were no longer in an included class. In `probe5.out.txt` the stored pilot `left` is `[0, 0, 0]`. The mirror case, a class reaching 10 counting all its students as pilot `joined`, is stored but not printed. **Recommendation:** the lane's call. Either carry "ever in the pilot" in the rolling record (ids are already there) and count leavers against it, or say in the report that a leaver from a small class is not counted.

**F2 is half done, LOW (false label).** `enrolledByWeek` now says "not shown" (`[10, "not shown", "not shown", "not shown"]` for a class of 10, 9, 15, 15). But the same weeks' `activeShareByWeek` still says "too few to show" while the class has 15. So do `completionShare` and the median, for a class with nothing ever due and one week not shown, where "too few" is not what is meant: the stored week no longer says what was due. In a printed week every share has 10 or more behind it, so "too few to show" only ever marks a week that is not shown. **Fix:** "not shown" there too. Three tests pin the current wording (N13). Also stale: `functions/shared/pilotReport.mjs` line 23 and the design's line 74 still say "fewer than 5".

**F4 holds:** a class-week that does not print stores `{ prints: false }` only, including a class that prints, stops and comes back (12, 8, 12). **What is still stored, LOW (the owner's point, unchanged in kind).** The stored pilot week keeps `studentsInSmallClassesNotIncluded` exactly (`[1, 9, 13]` in the probe). With one small class, that is the class's exact enrolled count each week, kept after a deletion. It is a count of students, not of anything they did, and it prints only through "fewer than 10" or rounded. **Recommendation:** store it as printed (`studentCount`), since the report only ever prints the latest week's value that way.

**F5 holds as a function; nothing calls it.** `reportFor` refused or narrowed every odd role tried: case, spaces, an array, `__proto__`, `constructor`, missing. A teacher keeps only their own classes, without class keys. It trusts the `ownClassIds` it is given: a teacher listed with B gets B. That is by design, but it means the guarantee lives in a caller that does not exist yet. `gatherPilotReport` returns the whole report, with every class's by-name teacher version unless told otherwise. No server role is called `districtAdministrator` (the name appears only in `reportFor`). **Recommendation:** the callable takes the role from the verified token and `ownClassIds` from the class records' teachers, never from the request. `teacherClassIds` defaults to none. A test holds the callable's teacher answer equal to `reportFor` with server-derived classes. A string `ownClassIds` throws a `TypeError` rather than a refusal (nit).

**`dc1d221c5` did not weaken the batch deletion test; it made it stricter** (`mutateDeletion5.out.txt`, run with the batch test alone). A seeded document naming a student, added in each of these places, turns the batch test red:
- a new top-level collection (B1);
- a new subcollection under a kept record (B2: `parentContactLogs/…/attachments`). The old hand list's `^parentContactLogs\/` let this through.
- a new collection beside the pinned pilot members (B3).

The control passes. One gap carried over from before: in the batch test the allowed set is one-sided. When `forgetStudent` is wired, the single-student test turns red ("a leftover is FIXED"); the batch test does not.

**The ledger.** The "pilotReport switch row restored by hand" is in the hand-written switch table (line 168), outside both generated blocks (`ledger:answer`, `ledger:per-file`). `npm run ledger:switches` passes on `dc1d221c5`, and `--write` there changes nothing. No generated block was hand-edited.

**Mutations: 30 to the report, 10 to the store** (`mutate5.out.txt`, `mutateStore5.out.txt`).
- The fourth pass's sixteen, re-anchored: 15 caught.
- M3 (completion counted from hidden weeks) is now an equivalent mutant: since F4, a hidden week holds nothing to count.
- New report mutations N1–N14 undo or bend each fix: all caught except N12, "any role but teacher is an administrator". With N12, a role of `" teacher"` (a stray space) passes the role check, which trims, and then gets the whole report. Untested. **Fix:** compare the trimmed role in both places, and test a role with a space.
- Store mutations:
  - S1–S4 and S6 caught.
  - S4 (the rows re-read outside the transaction) is caught only by this pass's race probes, not by the lane's tests. **Recommendation:** add the strictly-after case (`race5b`) to the lane's suite.
  - S5 and S9 are equivalent for the guarantee.
  - Two claims with no test, NOT NOTICED:
    - S7: `forgetStudent` skips a pilot whose pilot document is gone but whose members record is not (the reason for `listDocuments`);
    - S8: a roster row of another district is accepted.

  One test each.

## Sixth pass, on the report lane's `ad8350a99`

**Verdict: clean. No fault in the five follow-ups or the purge test change; three test gaps and two nits.** None blocks the three approved functions. Evidence is in `recheck-ad8350a99/`. All of it uses made-up data, either pure or on a private Firestore emulator.

**`everIncluded` (F1, `227f4c7cb`): holds against a deletion in every order tried** (`race6.test.mjs.txt`, `race6.out.txt`):
- R1: mark and forget, then a week written from input read before the mark.
- R2: mark and forget fired while the week's transaction holds the rolling record (it read the record twice and wrote once).
- R3: mark and forget after a week is stored, then the next week from stale input.
- R5: two pilots, one whose pilot document is gone. Also a hand-made record that holds the id in `everIncluded` only. The dry run changes nothing.

Each ends with the id in neither `classes` nor `everIncluded`. R4 is the documented wrong order (forget, then a week, then the mark): the id comes back in both. That is G1 from the fifth pass, now written in the code comment.

**It is never returned or exported:**
- The week documents hold no id (`probe6.out.txt` 1a, 1b).
- The gatherer reads only `.classes` of the rolling record, for the teacher's version.
- No audience's report contains it (G1–G13).
- The data map's `districts/pilots/members` row says what it holds.

**Pruning holds:** every week, `everIncluded` is a subset of the students on a roster of the pilot (1c). A student only ever in small classes never enters it (1d). The fifth pass's undercount is fixed: a student who moves into a small class and then leaves the district is counted once, the week they leave (1e). A student who leaves, returns and leaves again is counted twice. A small-class-only leaver is counted never (2). A record from before the field falls back to last week's included members and counts correctly (4).

**Note (the owner's, not new):** a student deleted between two weeks is never counted as a leaver, because the record no longer knows them (`probe6.out.txt` 3: `left` 1 if they just left, 0 if they left and were deleted). So `leftDuringPilot` undercounts by the deletions. It prints only as "fewer than 10" or rounded. **Recommendation:** accept it, and say so in the report's notes. Counting it would need a count kept beside the ids.

**F4 (`42b31b9e4`) holds, and no exact count comes back.** `studentsInSmallClassesNotIncluded` is stored as it prints. For 0 to 22 small-class students, stored = printed = "fewer than 10" or rounded to 5 (5a). Every printed count of students is a multiple of 5 or a word (5b). Nothing printed is a total of everyone on a roster, so the small-class figure has nothing exact to be subtracted from. The one way to an exact count is by design: an administrator who names a small class in `teacherClassIds` gets its teacher's version, by name. **Nit:** `WEEK_SNAPSHOT_SCHEMA` stayed 3 although what a stored week means changed. Nothing is stored in production, and the report re-rounds a number anyway (F4b below is equivalent).

**F2 (`ea1121ad3`) is done.** "too few to show" is gone from the code. `share()`'s own "not shown" branch cannot be reached from a printed week (F2a is equivalent). The other two places are tested (F2b, F2c caught).

**F3 (`ecc90eecb`): the comment is right now. S7 and S8 are caught by the lane's own tests.** **Test gap:** the lane's "race5b" test does not test what its comment says. It marks and forgets before `runTransaction` starts, so a re-read made outside the transaction, but inside the callback, still sees the mark. S4 (exactly that) is NOT NOTICED by the lane's suite (`mutateEmu6.out.txt`). The fifth pass's `race5` case "DURING, a new member" turns it red on this head (`s4-race5.out.txt`). **Fix:** port that case: the mark and forget start from inside the transaction's read of the member's row.

**F5 (`47ba1344e`) holds.**
- With no audience, the gatherer gives the whole-pilot version alone, and `teacherClassIds` is ignored.
- `{}` and a bare string are refused, and so is a caller's `pilot` object.
- An administrator gets teacher versions only for classes named.
- A teacher gets only their own classes. A class named by the request is ignored, and so is a class not in the pilot.

The role check is exact: `" teacher"`, `"TEACHER"`, `"toString"`, `new String(...)` and an array are refused (`probe6.out.txt` 6a). A string `ownClassIds` is now a refusal, not a `TypeError`.

**Nit:** `gatherPilotReport` reads `audience.role` twice and accepts an inherited `role`. An audience whose `role` getter says "teacher" and then "districtAdministrator" gets the administrator's report (G11), and so does one that inherits `role` (G10). A request's JSON cannot carry either, and the audience is the server's by contract. **Recommendation:** read `const role = Object.hasOwn(audience, 'role') ? audience.role : undefined` once, then check that.

**`ad8350a99`: the purge test is stricter, not weaker** (`mutateDeletion6.out.txt`). The control passes 32 of 32. A document naming the student in a new top-level collection (D1) or beside the pinned pilot members (D3) turns the purge test red. A subcollection under a kept record (D2) does not turn it red, and that is correct: the purge deletes kept records with `recursiveDelete` (`functions/lib/studentKeptRecords.js:74`), so that document is really gone. The other tests catch D2.

**Mutations: 19 to the report (platform tests), 12 to the store, gatherer and report (emulator suites)** (`mutate6.out.txt`, `mutateEmu6.out.txt`; every file restored byte for byte):
- N12 (any role but "teacher" is an administrator) is now equivalent: the exact role check comes first. Its stronger forms (trim, inherited names, case-blind: N12b–d) are caught.
- `everIncluded`: E1–E6 caught (not pruned, ignored, left counted against last week, small classes added, this week not added, leaving into a small class counted as leaving).
- F4a and F4c are caught. F4b (print the stored value unrounded) and F2a are equivalent.
- F5a (`pilotOnly` carries the class versions) is not noticed by the platform tests, but the lane's emulator test catches it.
- S7, S8, SE1, GA1, GA3, GA4 and GA5 are caught by the lane.
- **Test gaps, NOT NOTICED by the lane, each caught by this pass's probe:**
  - SE2: `forgetStudent` does not see an id held in `everIncluded` only, so it reports not held and leaves it. Caught by R5.
  - GA2: a teacher also gets the classes the request names. Caught by G7.

  One test each. Neither can happen with today's code, since `everIncluded` is a subset of `classes` when written and the audience is the server's.
- S4: see F3 above.

**The ledger:** `npm run ledger:switches` passes on `ad8350a99` (0 unexplained, 0 without a box), and `--write` there changes nothing.

## Seventh pass, on the wired head `5699de45c` (the functions, `4b3556b42`)

**Verdict: takeable onto the spine as its own change. Nothing changes for today's district. There is one fault to fix before any pilot runs outside the deployment's default district, and eight test gaps.**

Evidence is in `2026-12-12-pilot-report-adversarial-read/recheck-5699de45c/`: `probe7` (the callables, emulator), `deletionProbe7` (the hook, inside the deletion suite), `mutate7` (21 mutations and a control). Every mutated file was restored byte for byte.

**F1, fault: the deletion forgets a student only in the row's district and the deployment's default, never the request's.** `forgetStudentInPilots` asks `requestDistrict(null)`. With `requestDistrictFromAccount` off (as shipped), that is the default profile's id, whoever calls. The comment says "the request's". A roster row carries no `district` while stamping is off. Yet a pilot in another district counts such a row, because the store's and gatherer's "foreign" test only leaves out a row that *names* another district. So that pilot's `members/current` keeps the deleted student's id. `deletionProbe7` Z4: when the row is stamped `district-b`, district-b's record is cleared; when it is unstamped, district-b's record still holds the id.
- **Fix (recommendation):** forget in every district that has pilots: `db.collection('districts').listDocuments()`, then each one's `pilots`. Today that is one more list call per student. The alternative, passing the request's `auth`, still misses a root administrator labelled with another district.
- **Test:** Z4, unstamped.

**(1) Switch off = nothing.**
- No read and no write happens before the switch (`probe7` P1). `districtFeatureGate` test 7 now asserts that `touches` is 0 for a switch that is off as shipped.
- The refusal is the same word for word for an existing pilot, a missing one and a malformed id.
- It differs only by who calls: unauthenticated, a student (permission-denied), any teacher or the root administrator (the switch). That is the same as every switched callable, and it says nothing about pilots.
- G1 (check removed) and G2 (check moved after the class reads) are caught. G2 is caught by the platform tests only.

**(2) The hook for today's district (tx-desoto, no pilots, switch off)** (`deletionProbe7` Z3):
- **What it adds:** exactly one `listDocuments` on `districts/tx-desoto/pilots` per student, alone or in the batch, one after another. It writes nothing.
- **Cost of the fresh-start purge:** one list call per student, each answering empty (billed as one read when nothing is listed). About 1 read per student.
- **A failure at the stage** (Z2, alone and in the batch): the deletion stops after the mark, the row is marked, and the batch reports that student failed and goes on. A plain retry finishes and forgets. The stage is safe to run again, and the earlier retry rules hold.
- **A dry run** (Z1) writes nothing to `members/current` and counts it as `districts/pilots/members`.

**(3) Teacher of record** (`probe7` P2):
- Case and whitespace on either side match. An unverified email (`email_verified: false`) gets nothing. A co-teacher field gets nothing. A label for an unknown district is refused.
- **Notes for the owner:**
  - A token with no `email_verified` at all is taken as verified. That is `callerEmail`'s rule everywhere, not new here.
  - A class moved to a new teacher mid-pilot gives the new teacher every stored week of it, names included, and the old teacher nothing. **Recommendation:** accept, and say so in the design.
  - A teacher of no pilot class learns that the pilot exists and its first and last week (not-found otherwise). **Recommendation:** accept.

**(4) Root administrator naming classes** (`probe7` P3): only the pilot's own classes ever come back. A class outside the pilot, another district's class, junk values, a bare string, an array-like and 5,000 ids all give nothing outside the pilot. A `district` in the request is ignored.

**(5) storePilotWeeks** (`probe7` P4):
- Two runs at once: one stores every week; the other gets `already-exists` on the first week and stops. The stored weeks and members record equal a single run's.
- A re-run stores nothing. A dry run writes nothing. Writes stay only under the pilot.
- Ids with `/`, `..`, capitals or nothing are refused.
- **Nit:** `createPilot` with a string `classIds` throws a raw `TypeError` (the caller sees "internal"), not invalid-argument. It accepts 10,000 class ids, and every teacher's call then reads all of them with `getAll`. **Recommendation:** check `Array.isArray(record.classIds)` and a cap, in `writePilotRecord`.

**(6) `collectionOf`:** the old and new forms agree for every path up to four segments. Only a document three collections down is named differently. The deletion's dry run has exactly one such name, `districts/pilots/members` (Z1, alone and batch), so no existing dry-run output or test changed meaning. C1 (reverted) is caught by deletion test 24.

**(7) Feature-gate tests 7 and 14 are tighter, not looser.** For every switch already on, the new `withSwitches({...current, [feature]: true})` is the same world. For `pilotReport`, test 7 adds "refused, and 0 touches" as shipped.

**(8) Reachable from no screen.** Nothing under `src/`, `public/` or `index.html` calls the three. `src/platform/district/districtLaterScreens.js` keeps `pilotReport: false`. **Nit:** its comment "its callable is the owner's" is stale.

**Mutations (`mutate7.out.txt`).**
- **Caught by the lane:** G1, G3, G4, G6, D2, D3, D4 (moved before the mark), D5, C1.
- **G2:** caught by the platform tests.
- **Equivalent:** G7 (the gatherer ignores a teacher's named classes; GA2's fix) and G14 (the gatherer refuses the missing pilot). G12 is near-equivalent: the store refuses a stored week; only `notStored` on a re-run differs.
- **Test gaps, NOT NOTICED by the lane:**
  - G5: the teacher of record compared without trim or lowercase. Caught by P2.
  - G8: any `admin: true` claim taken as the root administrator, so a stale or mistaken admin claim gets the class-by-class version. Not caught even by this pass's probe. **Test:** a teacher with `admin: true` and another email.
  - G9: a `district` in the request used. Caught by P3.
  - G10: `storePilotWeeks` ignoring `dryRun`. Caught by P4.
  - G11: no stop after a refused week, so a later week is stored before an earlier one for good. **Test:** a week the store refuses, then a later one.
  - G13: counting a week 7 days early, so a week still in progress is stored once and for good. The lane's pilot is all in the past. **Test:** a pilot whose last week has not ended.
  - D1: the row's district dropped. **Test:** Z4, stamped.
  - D6: a failing forget swallowed, so the deletion "succeeds" with the id kept. **Test:** Z2.

## Eighth pass, the follow-up on `8ab044117` (2026-12-13)

**Verdict: takeable onto the spine.** Every fix and test the lead listed holds: each is red under the mutation that breaks it, against the lane's own suites only (my probes left out). Left: one narrow test gap (G9, the teacher's path) and one timing difference in the lead's decision. Neither blocks.

**Evidence** is in `2026-12-12-pilot-report-adversarial-read/recheck-8ab044117/`:
- `mutate8.mjs.txt` and `mutate8.out.txt`: the mutations;
- `mutate8.g9o.out.txt`: the seventh pass's G9, run again;
- `zzprobe8.test.mjs.txt` and `probe8.out.txt`: the timing probe.

**Mutations.** At control the pilot suite passes 32 and the deletion suite 36.

| | Broken how | Caught by |
|---|---|---|
| F1 `d708425d2` | back to the default district only | Z4's test, red |
| F1 | `districts` read with `get()`, not listed, so a district with pilots and no record document is missed | Z4's test, red |
| D6 `5eeca4749` | a failing forget swallowed | D6's test, red |
| G5 `7e52f4ed6` | teacher of record compared without trim and lower case | red |
| G8 `893a4f2bd` | any administrator claim taken as the root's | red |
| G9 `e87a23530` | the district taken from the request, for everyone (the seventh pass's G9) | red |
| G9 | the district taken from the request **on the teacher's path only** (`ownClassIdsOf`) | **survives**: the test calls `getPilotReport` as the root administrator only. One more assertion, with a teacher naming `district-other`, closes it. |
| G10 `fcdfe92ff` | `dryRun` ignored | red |
| G11 `3052c723d` | no stop after a refused week | red |
| G13 `82517dae5` | a week counted 7 days early | red |
| Nit `204002be6` | the shape check removed; the 200 cap removed; blank strings let through | red, each |
| Decision `089220bd6` | the stranger check removed; the stranger refused with other words | red, each |

**The lead's decision, shape and timing** (`probe8.out.txt`, 15 rounds, medians):

| Case | Code, keys, details, HTTP | Reads | Time |
|---|---|---|---|
| A missing pilot | the same throughout: not-found; `code, details, httpErrorCode`; null; 404 | 2 | 11 ms |
| A teacher of no class of an existing pilot, with 1, 50 and 200 classes | the same | 3, 52, 202 | 16, 17, 35 ms |
| An unverified email, either pilot | the same | 0 | under 1 ms |

**What this means:**
- **The words and the shape tell nothing.**
- **The time does,** in the emulators at least: a teacher can tell whether a pilot id exists in their own district. They learn nothing of its weeks or its students.
- **An unverified email** makes no reads either way.

**Recommendation: accept.** To close it:
- find the caller's classes by one query, `classes where teacherOfRecord == email`;
- intersect them with the pilot's `classIds`. A missing pilot and an existing one then cost the same.

That needs `teacherOfRecord` stored trimmed and in lower case, which G5 shows it is not always, so not now.

**The cost of F1 in the purge:**
- **Per deleted student:** one list of `districts`, one list of each district's pilots (D), and one transaction read of each pilot's `members/current` (P). A batch of N costs N × (1 + D + P).
- **For January:** a handful of operations per student, negligible for a few thousand students.
- **Once per batch is possible:**
  - `forgetStudent` takes a list of ids;
  - the call moves to the batch's shared phase, which runs after every student's mark, so "after the mark" still holds;
  - each members record is then rewritten once.

  That is 1 + D + P per batch, with one code path, since the single-student callable runs the same runner. Worth doing only if the batch is slow for other reasons.
