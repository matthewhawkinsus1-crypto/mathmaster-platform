# Lane: the new student view's screens (slices 3 and 4)

Branch `claude/lane-student-view-screens`, from `main` `c874fbe1d87f`. Everything is behind `NEW_STUDENT_VIEW`, off.

| Slice | What | State |
| --- | --- | --- |
| 3 | Assignments list, assignment page | Audit seven: take with changes. The changes are `SV-3-4-audit.patch`. Gated: 22,142 pass, 0 fail. Notes: `slice-patches/SV-3-delivery.md` |
| 4 | Home | Audit seven: **take**, after slice 3. `SV-4-2b-estimate.patch` adds "estimate" to the projected TEAMS grade (the integrator's ruling). Gated: 22,142 pass, 0 fail. Notes: `slice-patches/SV-4-delivery.md` |
| 2b join | "Hide grade" read on these three screens; "Hide" on phone Home | GATED, to land with 2b; with audit seven. Full suite 22,208 pass, 0 fail. `SV-2b-join-hide.patch` (`96080992`). Notes: `slice-patches/SV-2b-join-hide-delivery.md` |
| 4, Home on demand and the first draw | Today's Home leaves the download, and the new Home and its frame come in the first draw. First assignment 70 ms (Chromebook) and 145 ms (phone) later than today's; about 0.2 s later on a slow network | `SV-4-3-home-on-demand.patch`, last in the stack. Audit eleven: **take** (`ccafdc25`). Full suite on this cut: 22,255 pass, 0 fail, 2 skipped. Notes: `slice-patches/SV-4-3-home-on-demand-delivery.md` |
| Today's Home, no switch (`FL-1`) | 6,897 compressed bytes off every student's Home; 7,886 left before CI's check fails, where there were 989. Nothing on a screen changes | Gated: 22,159 pass, 0 fail, 2 skipped. Audit eleven: take, once a full suite ends on the cut for `main` `e9327740c`; audit four's has (22,159 pass, 0 fail). Waits for the owner's yes, Q272. Notes: `slice-patches/FL-1-student-home-delivery.md` |
| 4, first load | Switched on, the student Home is 684.7 KB first, down from 720.9 KB (ceiling 693.0) | `SV-4-4-first-load.patch` cut again on `FL-1` (`1bff40b8`, after one failure in the places lane's full suite, fixed). Screens walk, 20 of 20 planted faults, timings: done. The places lane's gate passed: 22,334 pass, 0 fail, 480 of 480 browser checks. Audit eleven: take, nothing owed, with its test `SV-4-5-never-mounted-again.patch` (`23a800ab`). Both are group 9 of the places lane's landing set. Notes: `slice-patches/SV-4-4-first-load-delivery.md` |

**30 December, 05:55 UTC, checked on main `7ee7fe4b1ead`:** #1015 put last names first on the weekly path grade, with the owner's yes, so that question is closed. Groups 2 to 4 of the new view are on main (#1016). `SV-4-6` is file 94 of the places lane's landing set (groups 5 to 9, which the owner's Q704 gives to the polish fixes lane); it cannot go on without them. The set needs a new cut: file 52 no longer applies, in records, one plan page and one test. The count `REPORT-EXIT-TICKET-TIMING-OFF` is on no branch but this one, and needs a small join in `operatorToolDefaults.test.mjs`.

**25 December, late: the new Home says when late answers wait for the teacher** (asked for by the places lane). `SV-4-6-LATE-ANSWERS-ON-HOME`, on top of landing file 92: [page](../../../slice-patches/late-answers-on-new-home/README.md). Switch off, the build is byte-identical. Related tests: 3192, 0 fail. Audit eleven: **take**, once the owner says yes to the bytes. Its polish note, left for a later cut: on a laptop the rows' text starts a few pixels left of the card's heading, and the row titles are larger than the table's above.

**For the owner (no number yet):** may the new Home's "Waiting for your teacher" card add about 40 bytes to a student's first download, only once the new student view is switched on? *Recommended: yes.*

## Polish walk rows (23 December, from the integrator)

**24 December, 08:00 UTC:** the full suite is clean on #955, #960 and #962 together (22,912 pass, 0 fail, 2 skipped), and the three joins are on the pull requests. The Test tiles (Q456) are built on top of row 459: `slice-patches/TEST-IN-CLASS-TILES-delivery.md`. The full suite on row 480's tree `475cbe368ab9` is clean (22,930 pass, 0 fail, 2 skipped); it is the run for the standards' wording, rows 236/233 and row 480 together. Next on the machine: `7af5218d1f9b`, the three joins after #928, #954 and #988 (`slice-patches/joins-91a552ff/README.md`).

**25 December, 15:50 UTC: all ten waiting patches are on main** (#999 nine, #1002 Test tiles). Main is `bbd2fce5a9fd`.

**25 December, 16:45 UTC: REPORT-PAGES-SAY-IT-PLAINLY is withdrawn.** The walk-coordinator-admin lane already had patches for rows 652, 656, 657, 658 and 666 and for the date in row 651, with an owner's yes recorded on its page. My check of the lane branches before I claimed them missed that. Its patches stand.

**What stays mine: the names in row 651.** `WEEKLY-PATH-NAMES-LAST-FIRST` on main `ec2d0ec5700a` ([page](../../../slice-patches/weekly-path-names/README.md)): sha256 `c53d63677975`, tree `f7c1c8de1ba9`. Audit eleven: take. Full suite and polish-screens clean. It waits only for the owner's yes. One line is not a pull request's worth, so it has not been sent to the integrator: it can ride with the next set.

**For the owner (no number yet):** may the weekly path grade write "Ashdown, Nico", as the gradebook above it does? *Recommended: yes.*

**25 December:** #955, #960 and #962 are merged. All ten waiting patches are on main `2c5031b6b`: `slice-patches/after-997/README.md`. Six as cut, four cut again (CI steps, ledger, list of walks; no product code). With audit eleven for its word on the trees.

**24 December, 15:55 UTC:** all ten waiting patches are ready to merge in their turn: audit eleven TAKE, the owner's yes (Q497, Q498 for the last three), full suite clean on `1ce4eaa2e80f` (23,321 pass, 0 fail, 2 skipped). #955 is joined to main `d459c897b`, pushed by the integrator; #960 and #962 are joined as each lands (`slice-patches/joins-91a552ff/README.md`).

**24 December, 15:03 UTC:** row 459's full suite is clean (23,306 pass, 0 fail, 2 skipped), on its program lines as they stand; audit eleven's two test changes came after it began and pass by themselves. Audit eleven: TAKE for all ten. They are at place 5 of the landing order, on the firm base `0ebb7031917e` (tree `62ee00308b54`). Test tiles and rows 663/664 have had no full suite on this base; none is started until the integrator asks. Next: one check of the shared files when teacher Home 01 and 06 are on main. Row 638 (Live Challenge) joins on top of these, in its own lane.

**24 December, 14:12 UTC:** the order changed (#992, LATE-ANSWERS-ON-RESULTS, and polish set A come first). All ten patches cut for that main: `slice-patches/after-set-a/README.md`. Three needed a join by hand. "Your school" and the skill cards: suite clean on `bc4cb31c1d09`. Row 459's suite is running on its new tree.

**24 December, 10:45 UTC:** main will now get #990 and two late-answer patches before the three joins. Joins and all waiting patches tried and cut for it: `slice-patches/after-990/README.md`. The full suite on the three joins there (`2ce0d630789f`) is clean: 23,062 pass, 0 fail, 2 skipped. The ten browser drivers pass on `fe80a054c4ce`. Row 480's suite is clean on `421576eee47c`: 23,080 pass, 0 fail, 2 skipped. The Question bench's is clean on `53f2ca690c80`: 23,086 pass, 0 fail, 2 skipped. The skill cards' and "Your school"'s is running on `bc4cb31c1d09`. Row 480's suite on `4774667f81e5` is clean.

**24 December, 09:40 UTC:** the full suite is clean on `7af5218d1f9b`, the three joins after #928, #954 and #988 (23,050 pass, 0 fail, 2 skipped). All the waiting patches are cut again on it: `slice-patches/after-988/README.md`. The suite on row 480's new tree is running.

**24 December, 09:25 UTC:** the polish walk's rows 663 and 664, the standards page, are built on row 480: `slice-patches/ROWS-663-664-STANDARDS-PAGE-delivery.md`. The merge needs the owner's yes.

**24 December, 06:20 UTC:** main is `df50a21a8`. #955, #960 and #962 are joined to it, and row 405, the standards' wording, rows 236/233 and 480, the Question bench, the skill cards and "Your school" are cut again on top. The current shas and trees are in [joins-df50a21a](../../../slice-patches/joins-df50a21a/README.md); shas in the table below are the earlier cuts'. The full suites are running, one at a time. Row 459 is cut again too, and waits for the owner's yes.

| Row | Finding | State |
| --- | --- | --- |
| 405 | Reproduced: with timing off, the server still hands in and grades the exit ticket five minutes before the bell | The owner said yes (Q327). Cut: `ROW-405-timing-off-stays-open.patch` (`927103a7`), on the main #934, #960 and #962 leave (tree `0a61547b01f9`); only its ledger words differ from the cut before (`aeb621c6`), which audits four and eleven took. Audits four and eleven: take on this cut. Full suite, #934, #960 and #962 under it: 22,697 tests, 0 fail, 2 skipped. Ready. It lands after #962 and needs a functions deploy |
| 405, before it | Assignment Review saved "timing off" on lessons where nobody had set it | Cut: `EXIT-TICKET-TIMING-NEVER-SET.patch` (`b6f7905c`, cut again on main `c31cb695c453`; only its ledger records and a line of its note differ), and a read-only count for the owner, `REPORT-EXIT-TICKET-TIMING-OFF.patch` (`cf26149b`), not run. Audit four: take the count; take the fix, nothing owed (full suite 22,221 tests, 0 fail, 2 skipped). The integrator, 16:29 UTC: the owner said yes (Q315). Its bytes are accepted up to 120 on student Home and 420 on teacher Home, downloaded (Q320). It shares a pull request with row 494, tree `f4473536`. Audit four: take on this cut. Full suite on that tree: 22,455 tests, 0 fail, 2 skipped |
| 459 | Reproduced in both teacher views | Cut: `ROW-459-morning-after-a-lesson.patch` (`2ab1ca74`). Full suite: 22,221 tests, 0 fail, 2 skipped. Joined with `LEFT-THE-LESSON` and `POLISH-48` in `JOIN-1` and `JOIN-2` (`JOIN-ROW-459-delivery.md`); the joined suite is queued. Then audit eleven and the owner's yes |
| 163 | Does not reproduce as written: with the switches off, both menus hide what they should. Read in the code: the browser has one fixed copy of the switches, so a second district gets the first one's menu | Nothing cut. It is row 334's missing piece, which the integrator holds |
| 480 | Reproduced, and worse: four of the five search examples find nothing | Owner's yes: Q347, and its bytes Q348. Cut after rows 236 and 233: `ROW-480-college-and-career-search.patch` (`fd952566`, tree `f340908c7f6e`). Audit eleven took the cut before; only ledger words differ. It lands together with the standards text and rows 236 and 233, and the full suite on this tree counts for all three: 22,716 tests, 22,714 pass, 0 fail, 2 skipped. **All three are ready.** Student Home now downloads 23 bytes more and teacher Home 12: the owner said yes (Q361) |
| 425 | No page says which school this is | Design: [2026-12-23-school-page-design.md](../../plans/2026-12-23-school-page-design.md). Owner's yes: Q343, to build the first slice behind a switch that is off, and Q406, to merge it with the switch off. Turning it on is its own question. Built: `YOUR-SCHOOL-FIRST-SLICE.patch` (`f35e11db`, tree `eb78a4835a08`), after the skill cards. Off, the build is byte for byte the same. Audit eleven: take. Full suite with both on: 22,731 tests, 22,729 pass, 0 fail, 2 skipped. Waits for a new cut and run on the final queue end |
| Question bench | A teacher with only lessons in today's format could not open it, and a typed answer was not counted | `QUESTION-BENCH-LESSONS.patch` (`4c9d2f35`, tree `9c719b949727`), after row 480. Audit eleven: take. Full suite on this cut: 22,722 tests, 22,720 pass, 0 fail, 2 skipped. Owner's yes: Q397. Waits for a new cut and run on the final queue end |
| Skill cards and examples | A card stuck out of its panel by 17 px; the simulator's examples were cut off on a phone | `EXAM-SKILL-CARDS-FIT.patch` (`10ac6269`, tree `a198ffbee4db`), after row 480 and the bench. Audit eleven: take. Full suite with both on: 22,731 tests, 22,729 pass, 0 fail, 2 skipped. Owner's yes: Q405. Waits for a new cut and run on the final queue end |
| 232 | Reproduced, and worse: an exit ticket nobody answered reads "All submitted" | Cut: `ROW-232-closed-unanswered.patch` (`b8271240`). Audit eleven: take. Full suite before its last test: 22,220 tests, 0 fail, 2 skipped. The integrator, 15:31 UTC: the owner said yes to the words (Q306), and the integrator opens the pull request |
| 494 | Reproduced in all three; Recovery also loses the drawing on moving to another question and back | Cut: `ROW-494-scratchpad-kept.patch` (`0bb49da8`, cut again for its ledger records). Audit eleven: take, nothing owed. Its CI step is `ROW-494-CI-scratchpad-check.patch` (`8fd79a0c`). Audit eleven: take. Full suite: 22,219 tests, 0 fail, 2 skipped. The integrator: the owner said yes (Q319) With the CI check and the timing patch, tree `f4473536bb5f`: 22,455 tests, 0 fail, 2 skipped |
| 236, 233 | Both reproduced: a Test showed only "internal", on Start too | Owner's yes: Q342. Cut on the queue's end, after the standards text: `ROW-236-233-connection-words.patch` (`0d8f43f9`, tree `caf037a06414`). Lands with row 480, whose full suite counts for it: clean. Ready |
| Standards text | Both Homes downloaded the wording of 272 standards before drawing | Owner's yes: Q339. Cut on the queue's end (tree `54a731990e62`): `STANDARDS-TEXT-AFTER-FIRST-PAINT.patch` (`1108b624`, tree `b0d41ace64f6`). Lands with row 480; the same suite, clean. Ready |
| 517 | Reproduced: the boxes closed, and the Library copy took the dates | Cut on main `0d0883f23`: `ROW-517-assign-needs-a-class.patch` (`36997b29`). Audit eleven: take. Full suite on the five joined: 22,293 tests, 0 fail, 2 skipped. The owner said yes (Q322); open as #960 |
| 194 | Reproduced | Cut on main `0d0883f23`: `ROW-194-classroom-not-linked-notice.patch` (`356d05cc`). Audit eleven: take. Full suite on the five joined: 22,293 tests, 0 fail, 2 skipped. The owner said yes (Q322); open as #960 |
| 518 | Reproduced; the course messages printed family names too | Cut on main `0d0883f23`: `ROW-518-honors-no-program-words.patch` (`8006a962`). Audit eleven: take. Full suite on the five joined: 22,293 tests, 0 fail, 2 skipped. The owner said yes (Q322); open as #960 |
| 519 | The teacher's page had it, in small text below the checks, and could still say "Open to students" | Cut on main `0d0883f23`: `ROW-519-test-on-hold-teacher-notice.patch` (`6231a3bf`). Audit eleven: take. Full suite on the five joined: 22,293 tests, 0 fail, 2 skipped. The owner said yes (Q322); open as #960 |
| 520 | Reproduced: the server stops the clock for a teacher's pause, and the words said it kept running | Cut on main `0d0883f23`: `ROW-520-paused-test-says-so.patch` (`b9f1d97e`). Audit eleven: take. Full suite on the five joined: 22,293 tests, 0 fail, 2 skipped. The owner said yes (Q322); open as #960 |
| First load | Both Homes downloaded the sentence of every Texas standard before drawing | Cut again on main `5083a3cd6aac`: `STANDARDS-TEXT-AFTER-FIRST-PAINT.patch` (`2a5a1e97`). 7,281 bytes off student Home, 7,176 off teacher Home; the baseline is lowered. The full suite on the cut before (`8dbf62a0`) had 1 failure in 22,460, an old test that loaded the panel's module without the wording; that test now imports it. Full suite on this cut: 1 failure in 22,494, a log file left in the test copy, not the patch; with it removed that test file passes. Audit eleven: take. Run whole again in a clean copy: 22,494 tests, 0 fail, 2 skipped. Then the owner's yes |
| Live Challenge check | `phone-round` called a late first frame a question that moved (#955's red job) | Cut: `PHONE-ROUND-LATE-FIRST-FRAME.patch` (`86a203fc`), test files only. Audit eleven: take, nothing owed. Full suite: 22,453 tests, 0 fail, 2 skipped. In pull request #963 |

The integrator, 11:28 UTC: 405 stands as cut (the lesson's own deadline still closes it, as for Classwork). 459 lands after `LEFT-THE-LESSON` and `POLISH-48`; a joined cut on those two follows once the polish fixes lane publishes them on main `5e709c6d28ac`. 163 is accepted as not reproduced.

The integrator, 14:31 UTC: bytes added to any first load, teacher Home included, need the owner's own yes by number. The joined 459 set is asked as Q304. Rows 232, 236/233, 405 and `EXIT-TICKET-TIMING-NEVER-SET` add bytes too, and were reported to the integrator. The integrator, 14:37 UTC: the owner said yes to Q304, which accepts the bytes of all five as measured. It is a yes to the bytes only; each patch's words and behaviour still need the owner's yes by number after audit. Row 405 will be measured again when it is recut. If row 194 lands after `PUBLISHED-COMES-FIRST`, this lane makes the join.

### Keeping districts apart: one fixed copy of the switches

For the readiness work on a second district. Read in the code, not run with a second district.

- `src/platform/district/districtProfile.js` holds `CURRENT_DISTRICT_SWITCHES`, one copy written into the build. `districtScreenOn` and `teacherTabOn` read it, and never the signed-in person's district.
- The rail in `src/TeacherSidebar.jsx` is worked out from it once, when the file loads. The new view's places (`src/platform/teacher/nextView/teacherPlaces.js`) read the same copy.
- The server does look at the caller's district (`functions/shared/districtFeatureGate.mjs`). So a teacher in a second district would get the first district's menu, and a feature their district has off would answer "This is not turned on for your district."
- With one district nobody meets this. With that copy's switches all off, both menus hide what they should (run in the real app), so the missing piece is only the district reaching the browser. The same piece is missing in row 334.

## Settled by the integrator (22 December)

- The frame lane owns the hidden-grade choice and passes it in; grades show until then.
- The Late Pass reads are made when Assignments opens, and on Home only after it has painted.
- "Hide" goes beside the grade on phone Home, joined to the frame lane's choice after its slice 2b. Until the join, the switch stays off for students, and a test holds that.
- Slice 3's mount lands first; the frame lane re-cuts slice 2b's on top.
- "Ask my teacher" is left off when no question is open.

## Questions still open (built the recommended way)

1. The mock-up says missing work "counts as 0 until it is done". MathMaster's own number leaves missing work out, so today's true words are kept: "N missing — your Classroom grade may be lower".
2. Rewards and Recommended skills are not on the new Home; the design puts them in Rewards and My Path.
3. A "Can reopen" row with no pass in hand still shows, and says the student does not have one right now.


## Polish notes

Raised only, not fixed. "New view" means with `NEW_STUDENT_VIEW` on.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
| --- | --- | --- | --- |
| Any student screen while a Warm-Up opens: the "Warm-Up is active" pop-up | "9m remains", even when the student's plan hides countdowns | An accommodation is kept on the page and broken by the pop-up; "9m remains" is also clipped wording | Students with that accommodation |
| New view, phone, any screen with a pop-up | The pop-up slides under the blue name bar, so its title and close button are hidden | The message cannot be read or closed | Phone students (known, slice 1c) |
| New view, laptop, any screen | The page title bar sits above the blue name bar: two header bars | Two headers for one page | Every student (known, slice 1c) |
| New view, left rail, with large text or high contrast | "Assignments" is wider than its box | Text spills out of a control | Students with those accommodations |
| New view, small phone, 200% text: bottom bar | "My Path" drops to a second row alone, and the bar covers about a fifth of the page | Uneven, and it takes the reading space | Students who enlarge text |
| Any page with high contrast in dark mode, outside these new screens | Buttons have black edges on a dark page (`src/App.css`, the high contrast button rule) | The help meant to show the edge hides it | Students with that accommodation |
| Recovery pop-up, Home | "They are listed on Home", shown while on Home | It points to where the student already is | Students with a Recovery |
| Home, grade warning | "your Classroom grade may be lower" beside a number named "Projected · TEAMS" | Two names for where the school's grade lives | Students in TEAMS classes with missing work |
| Home and Assignments | "DOL Recovery Check" in a title beside "Exit ticket Recovery" in the text (harness data) | Two words for one thing, if teachers' titles say DOL | Students |
| Home, foot of the page | "Build dev" (a build number when deployed) | Developer text on a student's page | Every student |
| Home, due lines | "Due: Dec 21, 2026, 11:59 PM" in one place, "Fri, Dec 18, 11:59 PM" in another | Two date styles on one screen | Every student |
| New view with slice 1c, top bar, high contrast in dark mode | The "Warm-Up open" chip and the round account button have black edges on a dark bar | The edge meant to help is the one that vanishes | Students with that accommodation |
| New view with slice 1c, phone Home, while a Warm-Up is open | The same open Warm-Up is said three times: the chip in the top bar, the pop-up, and the bar above the bottom bar | One thing, three controls | Phone students |

With slice 1c, the pop-up no longer slides under a name bar and there is one header, so the two rows marked "known, slice 1c" go when it lands.

## Owed before the switch goes on

- **Slice 1c.** Slices 3 and 4 land with it: without it a phone's Home and Assignments have no way to Tests or Rewards (audit seven).
- **Larger text.** The six large-text rules in `studentNextScreens.css` come out in the frame lane's `SV-2e`, by the integrator's ruling, when the accessibility lane's part is on `main`. This lane leaves them alone.
- **Time to the first assignment: target not met.** Target: no later than today's. The integrator accepted `SV-4-3` for landing with the switch off, **not for the switch going on**. Before the owner is asked, it is timed on a real school Chromebook on school wifi. Measured so far, on a simulated slow processor, medians in milliseconds:

  | | Today | New | Later by |
  | --- | --- | --- | --- |
  | Chromebook | 1,946 | 2,016 | 70 |
  | Phone | 1,898 | 2,043 | 145 |
  | Chromebook, slow network (5 Mbps, 60 ms) | 5,288 | 5,557 | 269 |
  | Phone, slow network | 5,396 | 5,565 | 169 |

  18 runs without a network, nine with one (on an earlier cut). The runs are noisy: five later ones on the slow network gave 118 on the Chromebook setting. Both Homes fetch the same number of files first, so the gap is processor time, not download.

## First load of student Home

What every waiting change adds: [first-load-waiting.md](student-view-screens/first-load-waiting.md).
