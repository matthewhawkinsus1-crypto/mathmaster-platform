# Audit, track 10: the launch list in Safari's and Firefox's engines and at a phone's size

Branch `claude/lane-audit-t10`. The lane under audit works on its own branch. Newest first.

## 2026-12-31, 09:28 UTC: the WHOLE suite on all of track 8, on the line at `4d25218b4`: clean

Tree `5c1049faeacd`, unchanged and clean after the run. Every part ended with exit 0.

| | Tests | Passed | Failed | Skipped |
|---|---|---|---|---|
| platform, 16 parts | 25,903 | 25,901 | 0 | 2 |
| tools, 4 parts | 2,170 | 2,170 | 0 | 0 |

The two skipped are the real-callable tests, skipped in my earlier runs too; they need the emulators, which I did not start.

**In it:** lane A `01`-`05`; lane B `06`-`12`, `12b`, `12c`, `13`, `14`, `15`; lane C `C1`, `C3`-`C7`, `C7B`, `C7C` `77fc1316f832`, `C8` `720f564d6b45`; WORKFLOW-07 `aec46f990c19`; the Live room's step `19a3cf57b2e1`; the record for one landing `03318f24002a`.

**Not in it:** lane B's `16`, `LC5`, Conduct's and Restore's cures, and the other WORKFLOW-07 `fc8570e268e7`.

**What it does not say:** the switch is off in this suite except where a test turns it on. It opens no browser. Firefox and Safari: not reproduced. The line stood at `4d25218b4` when the run ended; these counts are for `4d25218b4`.

## 2026-12-31, 08:36 UTC: track 8, lane B's records-only `16` `ffb5d0651c3b`: TAKE, for one case only

One ledger record, no app file, no test. Tried on `eb49e40c08` and on the line at `50432559f`, each landing squashed into one commit, the ledger in one step:

| Landing | Without 16 | With 16 |
|---|---|---|
| Lane A's five in before, lane B's twelve after | fails: 1 without a box, 1 gone | **passes** (`2d4f24179797`, `d321ebc4dd2e`) |
| Lane A's and lane B's together | **passes** | fails: 1 without a box, 1 gone |

**Which record for which landing** (one hunk, `phoneLayouts.js`, so its record depends on what is beneath):

| What lands in one merge | What to put in |
|---|---|
| A, B and C | lane A's record file `03318f24002a`; NOT 16 |
| A and B | nothing |
| B alone, A in before | 16 |
| Anything else with C in it, or with C in before | neither: make the record by the ledger's own `--write-pending --prune`, after the join is committed |

The first three rows were run by me. The last is a rule, not a run.

## 2026-12-31, 08:33 UTC: track 8, the one ledger record for landing A, B and C together, `03318f24002a`: TAKE

`slice-patches/t08-teacher-phone/records-for-one-landing/`, on `claude/lane-t08-teacher-phone` at `8110d5b04`. One record of `phoneLayouts.js`, a whole file to copy in after the join; no app code, no test.

- It is the same record my own join needed, byte for byte: with it the tree without 15 is `dda85bb4b57f`, the one I had made.
- The ledger in ONE step, exit 0, no hunk without a box, none gone: from `afc3f8d44` to `b0d82998c78a` (with 15) and `dda85bb4b57f` (without), from the line at `50432559f` to `df4f742196ad`, and from its tip `4d25218b4` to `5c1049faeacd`. All of track 8 applies on both without a clash.
- Its key changed: exit 1. Phone and ledger unit tests on the tip: 155 of 155.
- **Only for the three lanes in ONE landing,** as its README says; in parts, the record is another. That the ledger fails without it (1 without a box, 7 gone) is the lane's word; I did not run that again.

**Not run on the line's tip with all of track 8:** the whole suites, any browser check. Lane B's whole suites with 15 are in: `b909f1103776`, 25,727 of 25,729, 0 fail, 2 skipped; 2,165 of 2,165.

## 2026-12-31, 05:56 UTC: track 8, lane B, 15, second cut `9f306264d17f`: TAKE

`141d179822af` is withdrawn. Only the check's one line and its comment differ; the stylesheets are the ones read before.

- Trees rebuilt, all as the lane says: `f96d0091d109` after 14; on the line `b909f1103776` (at `ca7dc16a5`) and `58e8d980585e` (at `293a25167`).
- 74 of 74 here, the six "NOT CURED" lines still printed. The long sum not drawn is now red. Cut below and cut at the left were red with this very line when I tried it before; not planted again on this file.
- The check takes 96 seconds alone here, so `teacher-phone-making` should come to about eight minutes.
- **09 is never taken without 15.** Not cured, and with the owner (EX1): a long equation inside a sentence cannot be slid on a phone, on a student's own page too.

**Owed:** the whole suite on `b909f1103776`, running at the lane; the four phone jobs with WORKFLOW-07 `aec46f990c19`, at lane A.

## 2026-12-31, 05:46 UTC: track 8, WORKFLOW-07 for the order with lane B's 15, `aec46f990c19`: TAKE. Owed: its jobs, once 15 is final

`WORKFLOW-TEACHER-PHONE-CHECKS-WITH-15.patch`. Against `fc8570e268e7`, which stays for the order without 15: one step more in `teacher-phone-making`, the mathematics check; the test is the same to the byte.

- All of track 8 with 15's first cut, C7C, C8 and the Live room's step rebuilt: `a7a633558cc4`, as the lane says. Ledger 0. 608 of 608 CI, workflow and phone unit tests.
- Red with the old workflow file and 15, green with this one; four breaks of the new step, four red (command out, failure let through, plain harness, stopping after an earlier failure).
- **Owed:** the four jobs on the sealed rig with 15's final cut, by the lane; `teacher-phone-making` was about 6 minutes without this check and must stay under ten.

## 2026-12-31, 05:40 UTC: track 8, lane B, `15-MATHEMATICS-ON-A-PHONE` `141d179822af`: TAKE WITH ONE CHANGE, in the check only

After 14: `58685fcfabfa` to `4f8f3667cb93`, rebuilt. **It mends a fault my TAKE on 09 missed:** at 360 wide the system's first equation lost its right side in "See it as a student". I had driven the review with no long mathematics in it. By the lanes lead's word 09 is never taken without 15.

- **The three cures are right.** A: without it the system is 13 px cut at 360, red. B and C: without them the editor and the preview's controls slide, red. The check: 74 of 74 here, seven math fonts loaded, "outside of Vite" 0.
- **Nothing else changes inside the preview:** its two fieldsets are back at the 0 px of their own style, so everything in it is 20 px wider, and that is all; 105 parts before and after. In the editor the question's words now break inside the card (342 px at 390, 312 at 360); none is squeezed narrow.

**The change: the exception lets other faults through.** The check excuses any trouble whose line begins with the long sum's name. I planted two on that sum alone: **not drawn at all, and cut 30 px at the bottom. Both passed,** printed as "NOT CURED: cannot be slid". It must excuse one thing only, a right end that cannot be reached: `/^12x\+15x[^{]*: \{"right":\d+,"left":-\d+,"down":0\}$/` in place of `startsWith`. Tried: the true page stays green; not drawn, cut below, and cut at the left are red.

**For the order:** the new check is a `teacherPhone*Journeys.mjs`, so **with 15 beneath, WORKFLOW-07's own test is red until the check has a job** (tried). It belongs in `teacher-phone-making`.

- Off: the line's byte for byte, 744 files. Ledger 0, lint 0, phone and ledger unit tests 150 of 150. The whole suite: the lane's, once, after the change.

## 2026-12-31, 03:37 UTC: track 8: the clock cure cut again, second read: sound. And every phone check on the whole of track 8: green

**`C7C-ONE-CLOCK-TESTS-ONLY.patch`, sha256 `77fc1316f832`,** `e850f7bf7e9b` to `01b3812b344c`, rebuilt. The verdict is lane C's auditor's; this is the second read, and I find nothing to change.

- One helper, `teacherPhonePage.mjs`. Laptop's and phone's page both open at 11:00:00 and the date then slows, so that no minute turns in twenty. The words are compared exactly, as before. `schoolClock.mjs` is not touched, and none of the checks that use the helper loads a page twice, where the clock would start again.
- **It asks no less:** the phone's clock one minute wrong is red in all three, Class page, Files, Setup and Families, at 390 and 360.
- **It cures the fault:** the first phone page held back a real 61 seconds: Class page and Files green with it, red with the clock taken out. (Setup and Families not tried so by me; lane C did.)

**All of track 8 in one tree, `dda85bb4b57f`,** on `afc3f8d442e6`: lane A 01 to 05; lane B 06 to 12, 12b, 12c, 13, 14; lane C C1, C3 to C7, C7B, this C7C, C8; WORKFLOW-07 `fc8570e268e7`; the Live room's step `19a3cf57b2e1`. Ledger 0. **The four CI jobs, as CI runs them, sealed rig, two at a time: 4 of 4 pass, 19 of 19 checks,** no call outside. Nobody had run the phone checks on the whole before. This tree has had no whole unit suite of its own; the two that were run (`0d5011483c4a`, mine; `81d758585e5c`, lane A's) differ from it in tests, the workflow and, for mine, C8.

## 2026-12-31, 03:01 UTC: track 8: the whole suites on lanes A, B and C together: green

Tree `0d5011483c4a`, on `afc3f8d442e6`: lane A's 01 to 05; lane B's 06 to 12, 12b, 12c and 13; lane C's C1, C3 to C7 and C7B. Ledger 0. My own run, alone on the machine but for short unit tests at its start.

- **`tests/platform/`: 25,718 tests, 25,716 pass, 0 fail, 2 skipped,** 16 parts, each exit 0. The two skipped need the Firestore emulator and skip on the base too.
- **`tests/tools/`: 2,165 of 2,165,** with the guard against outside connections that CI loads.
- `functions/` installed afresh for it; the tree clean at the end.

**Not in it:** C8 and what goes with it (lane A runs that), lane B's 14, the workflow files, the clock cure. **Not run:** these suites on the line's tip, where the three lanes have not been joined by me; the emulator suites.

## 2026-12-31, 02:29 UTC: C7C `4b80bf07282d`: my TAKE is WITHDRAWN, by the lanes lead's ruling of 02:29 UTC

It asks less in one place: a time or a count of minutes that is wrong on the phone alone is no longer seen. The owner's rule is that no check asks less, and I was wrong to call that acceptable; the line was mine. Lane C cuts it again with the laptop's and the phone's page on one fixed clock, so that the comparison stays exact. **WORKFLOW-07 waits for that new cut.** Asked of it: red at a forced change of minute without it, green with it, and a wrong time planted on the phone alone still red. Lane C's auditor gives the verdict; I read second.

## 2026-12-31, 02:28 UTC: track 8: the clock cure is cut, C7C `4b80bf07282d`: TAKE. WORKFLOW-07 no longer waits for it

- `C7C-CLOCK-TESTS-ONLY.patch`, on `claude/lane-t08c-teacher-phone-live` at `b50eef298`: one test helper, `teacherPhonePage.mjs`; no app file. `e850f7bf7e9b` to `6e361f81fd5a`, rebuilt. After C7B, before WORKFLOW-07 (`fc8570e268e7`), which stays TAKE.
- **The line is the one I wrote and tried** (entry of 01:54): Class page, Files, Setup and Families red with the phone a minute later, green with it. Lane C ran it too: 23, 39 and 85, and four other checks. As I wrote it, my TAKE is no second pair of eyes; lane C's own reading is the other one. Not run again by me on this file.
- What the checks no longer see, as lane C says: a time or a count of minutes that is wrong on a phone alone. Acceptable: these checks compare the layout's words, and no phone sheet can change a time.
- **The overlay test:** the file that lands is lane B's 14, `bf6082d257c7` (lane C's auditor: TAKE); lane A's `3f27672cdb00` and my diff are not used. On my join it is green without C8 (`2064aab8fd12`) and with it, and red with the Live room's guard taken off.
- **Running:** the whole suites on the three lanes together, `0d5011483c4a` (lane B's 13 in it; C7C and 14, tests only, not).

## 2026-12-31, 02:10 UTC: track 8, the Live room's CI step `19a3cf57b2e1`: TAKE. And a clash between lane B and lane C's C8

`WORKFLOW-TEACHER-PHONE-LIVE-ROOM-CHECK.patch`, on `claude/lane-t08-teacher-phone` at `1a0792ff5`. After lanes A, B, C, the clock cure, WORKFLOW-07 and C8, in the same push as C8.

- Rebuilt on my join `87983b1a4dd3`: with C8 `720f564d6b45` `82fd249f19c1`, with this file `1e7ec192373e`; ledger 0.
- The test is red with C8 alone and green with this file. **Five breaks, five red:** no step, the step twice, stopping after an earlier failure, the plain harness, a failure let through.
- The Live room's check passes here, 68 of 68, sealed rig, and also with the phone one minute later than the laptop: the clock does not touch it. The whole job was not run again by me; the lane ran it, 6 of 6.

**THE CLASH, not this file's fault: with lane B beneath, C8 turns one unit test red.** `tests/platform/teacherPhoneOverlaySheets.test.mjs` (lane B's piece 10), "every such line is behind the switch": it knows one way of writing that line, and `NewTeacherHome.jsx` asks for its sheet inside a loader. **The app is right:** the loader is behind the switch, a failed fetch is caught, and C8's own test builds the page and finds none of it with the switch off. Neither lane could see it alone. 606 of 607 CI, workflow and phone unit tests; this is the one.
**A cure, tests only, tried:** `audit-t10/OVERLAY-TEST-KNOWS-THE-LIVE-ROOM.diff`, sha256 `dcbc66fed4b8`, applies after C8. Green with it; still red when the switch's guard is taken off the Live room or the editor, when the failure is not caught, and when the sheet is imported at the top. It is an offer: whoever cuts it, another than me should read it. **C8 must not land after lane B without it, or one like it.**

## 2026-12-31, 02:03 UTC: track 8, lane B: nothing owed to this audit. TAKE, all ten files

06 to 12, 12b, 12c and 13, in that order; at `0a9e5e4bf` still the very files read here.

- **The whole suites, run by the lane, not by me:** on `309d3aa3ec3d`, `tests/platform` 25,717 tests, 25,715 pass, 0 fail, 2 skipped; on `0c128b898c89` (the line at `ca7dc16a5`) 25,728, 25,726 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165 on both.
- **On the line's tip `293a25167`:** they apply unchanged, `bbc86ef2c350`, rebuilt here. Two app files changed on the line since `ca7dc16a5`; these patches touch neither. Off: that tip's build byte for byte, 744 files. Ledger 0. No whole suite there.
- **Never run by anyone, as far as I know:** CI's planned browser jobs on the pieces, a real phone, Safari, a screen reader. To be done before the switch is turned on, not before this lands off.

## 2026-12-31, 01:59 UTC: WORKFLOW-07, second cut `fc8570e268e7`: TAKE, to be placed only AFTER the clock cure. And a correction of mine

`69d3d9ae2`. `a010106264ec` is withdrawn. Against it only `tests/platform/teacherPhoneChecksInCi.test.mjs` differs, six lines; the `.github/` part is the same to the byte, so the four jobs were not run again.

- Both points are in: a check on `WAITING` turns the test red once its file is there; `continue-on-error`, on a step or on its job, is red.
- **Six breaks by hand, six red:** the Live room's check landing unwired, a step let through, a job let through, a new check nobody wired, a check taken out, the server on another port. 605 of 605 CI, workflow and phone unit tests.
- **It must not land before the clock cure** in lane C's `teacherPhonePage.mjs`, which is not cut yet. The lane's README says so too. Without it two of the four jobs fail by chance.

**CORRECTION: "ledger 0" for my joined tree was wrong, and `653a56b0ffdb` and `881f8457c3f6` are void.** I ran the ledger while the join was not committed. The tool counts what is committed, so with `--prune` it took lane C's nine other records out, and I did not see it. Made again, committed first: **joined `98abf1c04820`, with this file `87983b1a4dd3`, ledger 0 on both.** The join needs one new record, `phoneLayouts.js`, as lane A's README says. No file of the app, the tests or the workflow was different, so what was run on the old tree stands. **For whoever joins the lanes: commit the join, then run `--write-pending --prune`.**

## 2026-12-31, 01:54 UTC: track 8, WORKFLOW-07, the one CI file for lanes A, B and C: TAKE WITH CHANGES

`WORKFLOW-TEACHER-PHONE-CHECKS.patch`, sha256 `a010106264ec`, on `claude/lane-t08-teacher-phone`. It touches `.github/`, so the integrator places it, on the owner's yes to WORKFLOW-07.

**The join, made here by myself:** `afc3f8d442e6`, lane A's 01 to 05 (`da09958ff70c`), lane B's to 12c (`79ef70ecd5e2`), lane C's C1, C3 to C7, C7B (`e850f7bf7e9b` alone), joined `653a56b0ffdb`, with this file `881f8457c3f6` (**BOTH VOID, see the entry above: my join had lost lane C's ledger records**). Only `phoneLayouts.js` and its ledger record met; both sides kept, one `gradeTransfer` line; ~~ledger 0~~ (wrong, see above). It also applies on `a3d74e2c1` and `293a25167`.

**Right:** each of the 18 checks is in exactly one job; the four jobs have their neighbours' form, `only` condition and a limit. 605 CI, workflow and phone unit tests, 605 pass.

**Two changes.**

1. **A check goes red by the clock, so the new jobs would fail by chance.** On my first run 3 of 4 jobs passed; `teacher-phone-setup` was red in "Failure notices": the laptop's page said 9:01 AM and the phone's, opened later, 9:02. Run again: green. To see all of it I ran 17 of the 18 checks with each phone one minute later than the laptop: **three go red every time: Class page, Files, Setup and Families.** The fault is in lane C's shared `teacherPhonePage.mjs`, not in the workflow, but no job should be placed on it. Cure, tried: in `wordsOf`, a time of day and "N min" are read as one word each (no `\b`: the page's text runs together). All three are then green with the phones a minute late, and a planted word still turns each red. "Every phone page stays put" was not tried so; it compares places, not words.
2. **`WAITING` can hide a check for good.** When the Live room's check lands and nobody wires it, every CI test stays green (tried). The list should be red once a file on it is there: tried, green now, red then.

**Breaks by hand, 9:** 3 red in the new test; 3 more red in the CI tests already there; 3 green everywhere: change 2 above; a step with `continue-on-error: true` (worth one line in the same test, tried); and Playwright not named, which would fail loudly in CI and needs nothing.

**The jobs,** as CI would run them, two at a time, sealed rig: 312, 380, 412 and 456 seconds; no call outside. Not run: the whole suites on the three lanes together, GitHub's own machines.

## 2026-12-31, 00:57 UTC: track 8, lane B, 13 `48f99868b8cd`: TAKE. All ten files are now TAKE

The integrator's ruling is on his list (`6c182e583`, line 480): `LessonPreflightModal.jsx` is not ask-first. What was missing was seeing it, and I did, two trees side by side, switch on, never opening Assignments: Home, the magnifier, "Quadratics — Lesson 1", "More…", "Review / edit setup".

- **With 13** the review over Home has the phone layout at 390x844 and 360x640. **Without it** (`aa69b624c2fe`) it has none: at 200% text its four steps run into each other and 5 boxes run off the screen. With it, none does and the steps wrap.
- Both ways: Cancel and Next free, no press of Tab hidden (20), the review closes, no page error.
- At 601 and 1366 wide the picture is the same with and without, to the pixel.
- Two breaks by hand, the line taken out and its guard taken off: both red. The switched-off build with 13 was the line's byte for byte, as below.

**Owed for all ten:** the lane's whole suites, on `309d3aa3ec3d` (about 18,800 tests in, no red, by its word) and on `0c128b898c89`.

## 2026-12-31, 00:35 UTC: track 8, lane B: the same files on the line's tip `ca7dc16a5`

No file changed to apply there: lane A's five and lane B's ten, the same sha256. All trees rebuilt and as the lane says: `2347ddb891a4` after lane A's, `652103b56023` after 12c, `0c128b898c89` with 13. Between the old base and this tip no file that these patches touch has changed. Switch off: that tip's build byte for byte, 744 files. Ledger 0 from it. **The TAKE below holds there.** No page was driven again on it.

**Owed:** the lane's whole suite on `309d3aa3ec3d` (running) and on `0c128b898c89` (after it).

## 2026-12-31, 00:34 UTC: track 8, lane B: 06 to 12 with `12b` and `12c`: TAKE. Owed only: the whole suite

`aed38d6b2`. **This replaces both entries below on 12b.** The second 12b, `a66ebf37b43f`, is withdrawn by the lane; 12b is again the file first taken, `8548e401806f`. New: `12c-AFTER-AUDIT-2.patch`, sha256 `1c23fb7779f6`, after 12b and before 13: `57aec3faa31f` to `aa69b624c2fe`; 13 ends at `309d3aa3ec3d`. All ten sha256 and trees rebuilt and match; 06 to 12 and 13 are byte for byte the files read before.

| Pieces | Verdict |
|---|---|
| 06, 07, 08, 09, 10, 11, 12, 12b, 12c, together and in that order | **TAKE.** Nothing asked |
| 13 | Its guard holds; not seen over Home by me; waits for the integrator's word |

- **The foot stays in place** with a notice up, in the review and the editor, at all six sizes tried from 320x568 to 390x844 and 568x320: both buttons on the screen and free.
- **07 on a phone 320 px high:** 0 of 14 presses of Tab hidden at 100 and 150% text; still 0 at 390 and 360, 100 to 200%. At 200% on that screen it is not cured, and not asked.
- **A notice up:** in the review no press of Tab hidden at 390x844 and 360x640, 100 to 200%; it can be closed at every size tried. In 06 at 150% and more on a small phone a tall notice still hides boxes until it is closed, as it does today.
- The lane's four checks here: 52, 42, 47, 25, none red. **Seven breaks by hand, seven red;** the gap in the checks named below is closed.
- Off: the line's byte for byte, 744 files. Ledger 0, lint 0, near tests 149 of 149. Chromium 159, sealed rig "proved", no page error.

**Owed:** the whole suite on `309d3aa3ec3d`, running at the lane. Not run by me: CI's planned browser jobs, a real phone, Safari.

## 2026-12-30, 23:52 UTC: track 8, lane B: `12b` cut again (`a66ebf37b43f`): 09 and 10 need one change more

`0fe005513`. The lane cut 12b again before my TAKE on `8548e401806f` reached it; that file is withdrawn, and the entry below with it. Trees rebuilt, all match: `121f107639d8` to `059aea60e459`, with 13 `240c590841cd`. The other eight files are the ones read before.

| Pieces | Verdict with this 12b |
|---|---|
| 06, 07 | TAKE |
| 09, 10 | **TAKE WITH CHANGES** |
| 08, 11, 12 | TAKE, as before |
| 13 | As before: the guard holds, not seen over Home by me, waits for the integrator's word |

**The change.** The new room under a notice in the review and the editor is padding on the part that scrolls, and padding cannot shrink. On a small phone it pushes the foot off the screen for as long as the notice is up: **Cancel and Next, and Cancel and Save, are out of sight and out of reach** at 360x640 with 200% text (the foot at 740 to 891 of 640), 320x568 with 150%, and 568x320 with 100%. They come back when the notice is closed. The first 12b did not do this. It is the room I had offered, not asked for; how it was made is what is wrong.
**Cure, tried here:** the same room as content: `::after { content: ''; display: block; height: ... }` on the same part, with `scroll-padding-bottom` kept. The foot is then in place at all six sizes tried, no press of Tab is hidden in the review at 390x844 or 360x640, 100 to 200%, and the lane's two checks stay green. Their checks did not see the fault: one that asks for the foot's buttons with a notice up is owed.

**To put in the same cut:** the one line of the entry below for 07 on a phone 320 px high.

- Seen again on this cut: 06's notice can be closed at every size tried; 0 of 14 presses under 07's bar at 390 and 360; Routes & make-ups the same before and after a visit. The lane's checks here: 51, 40, 46, 24, none red.
- Not run on this cut by me: the build with the switch off, ledger, lint, near tests (they were green on the first 12b). A whole suite is owed on the next one.

## 2026-12-30, 23:35 UTC: track 8, lane B: `12b-AFTER-AUDIT` cures the three findings. TAKE for 06 to 12 with 12b, once the whole suite is green

`de26ff5e2`. 12b, sha256 `8548e401806f`, after 12 and before 13: `121f107639d8` to `57aec3faa31f`; with 13 `ffd65b628ed5`. Rebuilt, all match; the other eight files are byte for byte the ones read below. **06, 07, 09 and 10 never without 12b.**

| Pieces | Verdict |
|---|---|
| 06, 07, 09, 10 with 12b | **TAKE.** Owed: the whole suite on `ffd65b628ed5`, running at the lane |
| 08, 11, 12 | TAKE, as below |
| 13 | As below: the guard holds, not seen over Home by me, waits for the integrator's word |

- **The notice can be closed:** 06 at 320x568, 360x640 and 360x740, 200%: close button at 31, pressable. 09 at 320x568: at 23 with 175 and 200%. 10: by the lane's check, with a longer text standing in.
- **Nothing under the bar in 07:** 0 of 14 presses of Tab at 390 and 360, at 100, 150 and 200%.
- **TEAMS, Routes & make-ups** is drawn the same before and after a visit to Assignments, and as with no sheet.
- The lane's four checks here: 50, 40, 45, 23, none red. Off: the line's byte for byte, 744 files. Ledger 0, lint 0, near tests 149 of 149. No page error.
- **Breaks by hand, 8: 5 red, 3 green.** One green is a rule that does nothing the check can see (`pointer-events` on the form's notice). Two are a gap: with the scrolling taken out of the notice in 09 and 10 the checks stay green, though the end of a long notice could then not be read.

**One line to follow, before the switch is ever turned on; not held against the piece, which ships off.** On a phone 320 px high (568x320) the cure for the bar pushes what has the keyboard under the tabs at the top instead: 6 of 14 presses at 100% text, 11 at 150%; at 100% there were none before 12b. `scroll-margin-bottom: min(<the sum there now>, 45dvh)` gives 0 at 100 and 150% there, and still 0 at 390 and 360 (tried). At 200% on that screen nothing helps: bar and navigation take 213 of its 320 px.

**The owner's yes to PH3 and PH7 to PH12** is reported by the lane from the integrator's list, with its limits; I did not check it there.

## 2026-12-30, 23:14 UTC: track 8, lane B, 06 to 13: four TAKE WITH CHANGES, three TAKE, one not judged whole

`claude/lane-t08b-teacher-phone-assigning` at `8976f05aa`. Base `eb49e40c08` with lane A's five: `735bc8d821c6`. All eight sha256 and all eight trees match, end `094d97b1336f`. Switch `TEACHER_PHONE_LAYOUT`, off; each needs the owner's yes as well (PH3, PH7 to PH12).

| Piece | sha256 | Verdict |
|---|---|---|
| 06 Assign to class | `6c04dd81ee1a` | **TAKE WITH CHANGES** (1) |
| 07 Assignments | `10b5fb78e381` | **TAKE WITH CHANGES** (2, 3) |
| 08 Library | `f881edb8d604` | TAKE |
| 09 Lesson review | `943d65ec89ba` | **TAKE WITH CHANGES** (1) |
| 10 Question editor | `72d80802cca0` | **TAKE WITH CHANGES** (1, by reading: no notice was seen there) |
| 11 Weekly Path | `c648dcaaf04d` | TAKE |
| 12 Pacing | `4bd25e07fd29` | TAKE |
| 13 Review over any tab | `48f99868b8cd` | Its guard holds; the review opened over Home was NOT seen by me. Waits for the integrator's word |

**The changes.**

1. **A tall notice runs off the top and cannot be closed.** 06 at 360x640 and 200% text: the notice stands at -120 to 514, its close button at -105. 09 at 320x568: the close button is at -23 with 175%, at -178 with 200%. Without the sheets it is at 23 and can be pressed. 10 has the same rule. A greatest height and scrolling for the notice cures 06 (tried: close button at 31, pressable).
2. **07: the keyboard goes under the bar of what is done to ticked lessons.** Of 14 presses of Tab, wholly hidden: 3 at 390x844 and 100%, 5 at 150%, 4 at 360x740 and 100%; none without the sheet (WCAG 2.4.11). Room at the foot of the page's scrolling cures it (tried: 0 at 390 and 360, 100 to 200%). On a screen 320 px high at 200% it does not; not held against the piece.
3. **07: a rule reaches another page.** `.tn-filters` is also in TEAMS, Routes & make-ups. At 390 that page has three lines when opened straight, and two boxes side by side, 12 px out of line, after a visit to Assignments.

**Offered, not asked:** in the review the notice now lies over the date boxes and not over the steps, so while it is up more presses of Tab are hidden than before (10 of 22 at 360x640, 2 before). Room at the foot of that scroller would help.

**What was run, Chromium 159, CI's fonts, sealed rig "proved", no page error:**

- Off: the line's build byte for byte, 744 files, at 08 and at 13. First load, switch on: 133,820 / 628,908 / 758,421, change 0 / 0 / 0.
- The lane's seven checks here: 48, 33, 43, 43, 21, 21, 21, none red. **19 breaks by hand, 19 red** (17 in the stylesheets, 2 at the guard and the list of sheets).
- By hand at 390, 360 and 568 wide, most also at 320, 100 to 200% text, touch on: focus hidden or not, sideways scroll, the bar's place (1 px above the navigation at every size, 125 and 175% too), and in the Library and the form the Tab order against what the eye sees: the same. In 08, 10, 11 and 12 no focus was hidden that is not hidden today.
- Laptop and tablet, 1366, 768 and 601 wide, off against on, Assignments, Library, Weekly Path and Pacing: 12 of 12 the same to the pixel.
- Ledger 0 from `eb49e40c08`, lint 0, 145 near test files: 1,485 of 1,485, none skipped.

**Not run by me:** the whole suites (the lane reports both green on `094d97b1336f`), CI's planned browser jobs, a real phone, Safari, a screen reader. **Not seen, as the lane says too:** the editor on a lesson students have worked on; Weekly Path with a short week or a swap.

**Changed at 20:28 UTC, 30 December, by the lanes lead:** this audit has track 8's lane B only. Lane C has another auditor; nothing of it was read here.

## 2026-12-30, 20:15 UTC: track 10's unit evidence is whole; next, track 8's lanes B and C

- **`tests/tools/` on `8b70ba2daaa6`** (track 10, patches 1 to 5): 2,174 tests, 2,174 pass, 0 fail, 0 skipped, with the guard against outside connections that CI loads. With the run below, both unit suites are green on 1 to 5. Still owed there: CI's browser jobs and the emulator suites.
- **By the lanes lead's word (20:07 UTC) this audit takes track 8's lanes B and C,** the teacher's other pages on a phone. Both told; nothing received yet, no verdict.
- **What they stand on, rebuilt:** lane A's five files (`on-the-line-afc3f8d44/`, sha256 all match) on `afc3f8d442e6`: `da09958ff70c`, as lane A says. They apply unchanged on the line's tip `eb49e40c0` too: `735bc8d821c6`. Lane A's own pieces are another auditor's; I rebuilt them and read their app code only to know the ground.

## 2026-12-30, 20:06 UTC: the whole unit suite on patches 1 to 5: green

Tree `8b70ba2daaa6`: patches 1 to 5 in order, patch 5 in its new cut `023bc712fbe0`, on `0dfd339e0660`. Patch 6 is not in it.

- **26,140 tests, 26,138 pass, 0 fail, 2 skipped,** every file of `tests/platform/`, in 16 parts, each exit 0. The tree was the same and clean at the end.
- **The two skipped** are in `retroactiveAccommodationEmulator.test.mjs`. They need the Firestore emulator and skip themselves without it, on the base too. No patch touches that file.
- Commit signing was off for the tests that make throwaway commits, as on CI.
- The run on `69218a40c5cb` named below was stopped when patch 5's old cut became void. Three of its 16 parts had ended: 4,746 of 4,746.

**Still owed on 1 to 5, not run by me:** CI's browser jobs, the emulator suites, `tests/tools/`. The verdicts below stand. By the lanes lead's ruling of 19:16 UTC another auditor holds track 10 from here on, patch 6 included; this audit starts nothing new on it.

## 2026-12-30, 19:08 UTC: patch 5, the new cut `023bc712fbe0`: TAKE on the owner's yes, once the owed runs are green

This replaces the verdict below on `8e6ae5708368`, which is void. The lane had cut it again at 18:11 UTC, before my finding reached it. Tree on file 2 `c12198f5c595`, patches 1 to 5 in order `8b70ba2daaa6`: both rebuilt, both as the lane says.

- **The iPad widths are cured.** The space follows the button and not a width. 84 window sizes from 1366 to 320 and back, both views: 12 px wherever the button has dropped, 0 wherever it is beside the title, none wrong. At 768: 12 in both views; 820: 12 in the new view, beside in the classic; 1024: 12 in the classic, beside in the new. The same when the page is opened at 768, with the text blown up on a laptop, and after going to "Message a family" and back. No page error.
- **Laptop, 1366x768:** the same pixel for pixel in both views. In the classic view one menu button is drawn in two ways from load to load, on the base too.
- Every changed line read. Ledger 0, lint of the two files 0, first load 0 / -1 / -1 (patches 1 to 5). 37 near test files, 335 of 335. Six breaks by hand, six red.
- Chromium 159 only, sealed rig "proved".

**Patches 1 to 3, in the lanes lead's words:** nothing to change in the code; the Firefox effect of 1 seen by the lane only, the Safari effect of 2 and 3 by nobody in a real Safari. Not READY on that alone.

**Still running:** the whole unit suite, second try, on `69218a40c5cb`, that is with patch 5's OLD cut. Its result will stand for 1 to 4; for the new 5 there are the near tests above. Patch 6 was read by another auditor, not by me.

## 2026-12-30, 19:00 UTC: batch 1, five patches, read and driven. The whole unit suite is still running

The lane's `7449dd1968fd`, `slice-patches/safari-firefox-new-views/`. All five sha256 match its SHA256SUMS. Base rebuilt from the files: `225bf1b91d64` and trial files 02 to 60 (84, without 26 and 27), tree `0dfd339e0660`.

| Patch | Tree, rebuilt | Verdict |
|---|---|---|
| 1 SUBMIT-FIRST-IN-THE-PAGE `2138f62aee7e` | `aa76e6c3002d` | Nothing to change. **The Firefox fault and its cure: NOT REPRODUCED here** (no Firefox). The Firefox half reports both in real Firefox 155 |
| 2 SAFARI-KEEPS-THE-DOWNLOAD `a4bee9b44722` | `df3c4e55d60f` | Nothing to change. **The Safari fault: NOT REPRODUCED** |
| 3 SAFARI-DRAG-SELECTS-NO-WORDS `b55e80fc4139` | `95bf97c9fdcc` | Nothing to change. **The Safari fault: NOT REPRODUCED** |
| 4 MONITOR-WORDS-IN-SIGHT `ab5485d9eaa2` | `d07aa4545d69` | **TAKE on the owner's yes**, once the runs still owed are green |
| 5 CONTACT-BUTTONS-APART `8e6ae5708368` | `a7ed5bcf1e9b` on 2 | **TAKE WITH CHANGES** (below), then the owner's yes |

All five in order: `69218a40c5cb`, as the lane says. On it: ledger 0 against the base, lint 0, first load 133,820 / 629,041 / 758,579 against 133,820 / 629,042 / 758,580 (0 / -1 / -1).

**Patch 5's change.** The export button is on a line of its own, 0 px above the buttons, not only under 640 px. Seen before AND after the patch: classic view at windows of 641 to 786 and 870 to 1084, new view at 641 to 738 and 762 to 846. That is an upright iPad in both views. The comment and the note say otherwise, and the test asserts 0 at 768 and 1024. The part's own width tells the cases apart, the window's does not: `(730px - 100%)` in place of `(640px - 100vw)`. That number is worked out from the widths measured; a 700 form was run, the 730 one was not.

**What was seen, Chromium 159, CI's fonts, sealed rig "proved", no page error:**

- **1:** in columns Submit is before the tools in the page; out of columns after them. With Chrome's own Tab rule taken away (another browser imitated), a choice question reaches Submit in 2 presses, 7 before. Across 1366 to 900 and back twice: the answer, the open calculator and the focus stay, and the tools are the same ones. With Chrome's rule the presses do not change (6 and 3). Today's view with the switch on, and the phone, are as they were. **Switch off: the built site is the base's, 746 files, byte for byte.**
- **2:** on Contacts, the same file is saved (110 bytes). An address read again after 2 seconds: lost before, whole after; released at 40 seconds. The other seven screens were read, not pressed. The pasted-list screen still lets go at once, as the test's list says; its pull request #885 is still open.
- **3:** nothing that takes typing stands inside the eight places, by reading.
- **4:** 320 to 1366 wide, both views: cut at 430 and under before, whole after, also with the table slid to its end. From 768 up in the same place.
- **Laptop pictures, 1366x768, base against all five:** some loads differ, and two loads of the base differ from each other as much. For every one of the 14 pictures taken, a load of each is the same pixel for pixel. The moving parts were stilled where they differ.

**Breaks by hand: 15, all red.** 2: four; 3: three; 4: two; 5: two (node). 1: four in the browser (never turned, always turned, not keyed, not watching). `newStudentViewQuestion.mjs --part=frame`: 170 of 170. The new tests, the ledger's and the frame's: 35 of 35. No test skipped or loosened, nothing private in the five files.

**Owed:** the whole unit suite on `69218a40c5cb` (a first run was stopped by its time limit after 17,360 passes and no red; started again); CI's browser jobs, by the lane, not run by me; the emulator suites, not run. Nobody has seen 2 or 3 in a real Safari.

## 2026-12-30, 15:20 UTC: ready, waiting for the lane's first piece. No verdict yet

- **Base:** `origin/claude/lane-after-release-set` at `ad2e1ba374aa7a25847181ff51889fd07c052b81`, tree `e0e6a530627ce74d8b6dc4fb6a40b2bc006f3957`. `npm ci` done at the root and in `functions/`.
- **Shared sealed rig** `8590bdb9345e` on that base: started, made its school, 15 of 15 ok, last line "chromium 159.0.8154.112: proved". Stopped again; the checkout was clean.
- **First load of the base**, by `measure.mjs`: sign-in 138,273 / student Home 663,035 / teacher Home 789,202 bytes.
- **Neither Firefox nor WebKit (Safari's engine) is in this container,** and it is set not to download browsers. Not downloaded, not worked around. Until they are here, no fault can be reproduced "in the same engine" by this audit, and no piece that rests on one can get a plain TAKE for that part.
- **Can be judged now, in Chromium:** the patches, trees, tests and breaks, the switch-off build, first load, a phone's size, and "nothing changes at laptop size, pixel for pixel".
- **Not run:** any test suite, any browser job, the rig with `SCHOOL=1`, `PREVIEW=1` or `DRIVERS=1`.
