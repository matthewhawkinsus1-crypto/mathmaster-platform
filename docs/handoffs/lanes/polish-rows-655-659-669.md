# Polish rows 655, 659 and 669: three patches, in this order

Second cut, on `main` at `ec2d0ec5700ad47fd8972fba3ffc81d9eded20b2` (25 December). They are a series: each applies on the one before. **Not merged. All three are seen with every switch off, so each waits for the owner's yes.**

| Order | Row | File under `slice-patches/` | sha256 | Tree after |
|---|---|---|---|---|
| 1 | 655 | `ROW-655-PROGRESS-TAB-EMPTY.patch` | `5aa87d4edc1ed64fb8b7103e92d154c4bda78e6b6ee589354fe8a877b2c0b1f6` | `90b09986e8909f0bfecd3e8640efda5d6ca08622` |
| 2 | 659 | `ROW-659-TIMELINE-CLOSED-DAY-WORDS.patch` | `19039e2a05902c910982517bf1e1103f470cb27d7fde8342e53aa6875ac7d372` | `9c3e7898157fe5633f37d9f2a93b6cb26222b6a2` |
| 3 | 669 | `ROW-669-TEACHER-OFFLINE-NOTICE.patch` | `00f45b66c52ad7723aa54cc2aa455df34573633924d4df4250696d3f1b5ecc45` | `bdbac79df091a5543ee3e74a964c5db805cf5c77` |

## Row 665 is no longer this lane's patch

The new courses lane's `MASTERY-PAGE-ON-MAIN.patch` (on `claude/lane-new-courses-geometry-precalc-calculus`, sha256 `ce3df96c7406…`) carries this lane's row 665 fix and its tests, joined with row 609, with the owner's yes (Q500) and audit eleven's TAKE. Two patches with the same ten files cannot both land, so this lane's `ROW-665-CARD-STAYS-IN-VIEW.patch` is withdrawn. Its record is `polish-row-665.md`.

**The join was tried:** on main `ec2d0ec5700a`, these three and then `MASTERY-PAGE-ON-MAIN.patch` apply with `git am` with no conflict, and the two tests that hold browser checks to their CI job pass on the result (114 of 114). For that, this cut puts its CI steps and test rows at the end of the `polish-screens` job, away from where row 665's go.

## Audit eleven, on the first cut (main `bbd2fce5a9fd`)

655: TAKE once the owner says yes to the words. 659: TAKE once the owner says yes, with a note that a day whose events have no words would end ": " with nothing after. 669: TAKE WITH ONE CHANGE, state the bytes for the owner's yes. It confirmed every tree, the ledger, lint, that the workflow parses, that seven faults put back turn seven checks red, and the checks at 24 of 24, 18 of 18 and 56 of 56.

**Changed in this cut:** 659 shows no colon when a day has no words (held by the unit test). 669's bytes are stated below and in its ledger note. The CI steps moved as said above. No other product line changed.

## Claims (the integrator's rule 4 of 25 December: written here, not sent)

Checked before building, for the same fault: the polish walk page (rows 41, 654, 590, 338, 663, 664 and 369 touch the same screens or files; none is the same fault) and the open pull requests' titles (none found). The polish walk lane confirmed on 24 December that the four rows are this lane's.

- **665** was claimed and built here first; see above.
- **655.** Cause: the Progress tab draws only a list by standard, and with none it said "Not enough tagged evidence yet." Fix: plain words and one button. File: `StudentsRoster.jsx`.
- **659.** Cause: over 20 days every day is closed and a bar says only the date and the count. Fix: the day's first event on the closed bar. Files: `CaseTimelineTab.jsx`, `caseReview.css`, new `timelineDayWords.js`. The polish fixes lane's timeline patch (row 590) is not on main; it changes the timeline's data, not this bar.
- **669.** Cause: nothing on the teacher's screens asks whether the teacher's own browser is online. Fix, narrowed from the first claim: one line, and no change to any student's status. Files: new `TeacherOfflineNotice.jsx`, one line each in `TeacherHome.jsx`, `NewTeacherHome.jsx`, `ClassesWorkspace.jsx`.

## For the owner (the integrator's rule 5: asked here, built on my recommendation, each patch owner-gated)

1. **Row 655, the words.** "Nothing to show here yet. This page fills in when [first name] has answered questions that are tagged to a standard. Work turned in so far is under Assignments." and a button "Open Assignments". Recommendation: yes.
2. **Row 669, the words.** "This computer is offline. Who is here, and what each student is doing, may be out of date until the connection is back." Recommendation: yes.
3. **Row 669, the bytes.** First load as downloaded, by audit eleven's measure: teacher Home +462 bytes, student Home +18, sign-in 0. Rows 655 and 659 add 0. All within the baselines; none is raised.
4. **Row 669, how far.** Built: the line only. Offline, students still turn to "not signed in" under it. Stopping that would change the 75-second rule on many screens. Recommendation: take the line now and decide the wider change separately.
5. **Row 659** has no new sentence: it repeats an event's own words on its day's bar. Recommendation: yes.

## What each does

**655.** A student's full record, Progress: for a student with no record on any standard the tab says what will appear and opens Assignments. A student with a record sees the list as before.

**659.** Case review, Timeline: a closed day's bar reads, for example, "Jan 13, 2027 · 3 events: Lesson 4.2 Practice: 8 of 10, and 2 more". Open days, the filters and the print view are as they were.

**669.** Home and Classes, both teacher views: one warning line while the browser reports it is offline; gone when it is back.

## Checks, on main `ec2d0ec5700a` with the three applied in order

| Check | Result |
|---|---|
| Switch ledger from main over the whole set, in one step | Exit 0: every hunk has a box |
| Unit tests of the three, and every platform test file that reads a file the set touches | 902 of 902 |
| Lint on every changed script | Nothing reported |
| Build and first load | Built and within baseline on the first cut; the bytes are audit eleven's, above. Not rebuilt for this cut |
| 655 journey (usual and new view, 1366 and 390) | 24 of 24. Without the fix: 4 pass, 20 fail |
| 659 browser check (25 made-up days; 1366 and 390) | 18 of 18. Without the fix: 12 pass, 6 fail |
| 669 journey (usual and new view, 1366 and 390, Home and Classes) | 56 of 56. Without the fix: 32 pass, 24 fail |
| The CI job `polish-screens`, every browser check in it, on this cut's end tree | Running when this was committed; the result is added in the next commit |

On the first cut's end tree (with row 665) the job was 58 passed, 0 failed.

## What was not checked

- **No full platform run.** The integrator's rule: none unless it asks by name.
- GitHub has not run the workflow; the job was run here, step by step, against the same harness.
- **669 was not seen with students ageing out.** The harness's stand-in presence does not age. The line was seen appear and go with the browser set offline and online.
- **669 trusts the browser's own report.** A computer joined to a network that has no internet still reports online, and then no line shows.
- **659 was seen with made-up events**, not a real student's marking period, and not inside the case review screen with over 20 days (the demo student has 3).
- Chromium only. No real Chromebook, iPad or Safari. No screen reader was listened to; the offline line is marked as a status.
- This second cut has not been audited; the first was.

## Polish notes

- The Progress tab's heading still says "Domain readiness" and its first line is about "Advanced"; neither says "progress".
- On a phone a long event name wraps the Timeline's closed bar to three lines.
- The Classes list shows no presence, yet carries the offline line, so a teacher sees it wherever Classes opens.
