# The Monday candidate: every set for 4 January, joined, as a trial

**Not a deliverable.** Each set goes to main as its own pull request, in this order. This page only says which tree was tried and what it showed.

**This is the second pass** (31 December). On main `39c9edb0c258`. End tree: **`ff3247690ee7`**. No patch clashed, the switch ledger is clean, and no joined ledger record is needed.

**Audit seven has taken 0009 with 0011b**, so Monday's tree is the one with them. The tree without both was `04376e83b934` (+340 / +1,664 / -27,967 bytes); it is a fallback only and was not run.

**This list is out of date** (1 January, 04:00 UTC). The next one is in `PROVISIONAL-LIST.tsv`. It adds the student view's new 12b and 15 to 19, the keypad set's `main-8`, and two that the owner approved on 1 January: `main-7` (Q947), after `main-8`, and the look-alike set, four patches (Q948), after `0012`. The list closes Friday 1 January, 18:00 UTC.

| End tree | With the look-alike set | Without it |
| --- | --- | --- |
| The joined release | **`d2be595a9ad9`** | `c4f141c24c7c` |
| With the demo's patches 1 and 2 on top | `7f01064137d2` | `8ffd3010dd50` |
| Fallback without 0009 and 0011b | `2e29f43f3bbc` | `5952198fc553` |

Audit ten takes `main-7` after `main-8` on exactly `4b5f75cb343e`. The demo's patches 1 and 2 are in: audit four takes the new patch 1 (`90023b582ba5`), and the demo lane's whole run on `7f01064137d2` is clean. No clash anywhere; the switch ledger is clean at each end. After `main-7` the tree is `4b5f75cb343e`, as on the keypad set's page; after patch 19, `952a2808bc54`; after `0012`, `e8c91fdd7115`; after the look-alike set, `2dd35d297bda`. To leave the look-alike set out, skip its four patches: the export patch applies the same either way.

**First load** against main, sign-in / student Home / teacher Home, compressed: +340 / +2,195 / -27,422 bytes; without the look-alike set +340 / +1,865 / -27,752. `main-7` and the demo add nothing. The release's own budget check passes: 134.9 / 653.9 / 742.7 KB, students' Home 28.2 KB and teachers' Home 51.0 KB below the baseline.

**Runs:** every check CI has, started again from the beginning on `d2be595a9ad9` (1 January, 03:50 UTC). Done so far: the whole platform suite, 25,233 passed, 2 skipped, 0 failed; tools 2,165; rules 590; lint clean. The browser jobs go on.

On the tree before these two additions (`9ad985cba5cf`, and `6c4f70ce365e`, which differs in tests only): platform suite 25,225 passed, 2 skipped, 0 failed; tools 2,165; rules 590; lint clean; all student and teacher journeys and student-runtime jobs that had finished, green.

**Red on this machine and on main alike**, so not from these patches: the forced-colours self-test, and one scene of Graph Feature Rush that needs a prompt to wrap onto two lines at 360 pixels (the fonts here are not CI's).

The trees below are the ones the runs below are made on.

Apply each with `git apply -3 --index`, in this order. Apply `0012` only where the keypad set is, as here.

## `claude/lane-tool-sample-never-graded`, `docs/handoffs/lanes/after-release-set/`

| Patch | sha256 | Tree after it |
|---|---|---|
| `main-1-BROWSER-SCRIPTS-STAY-HERE.patch` | `6139750402c0ccacb2ae06828ee8dc30c6d064eda694b80fff3086d113e671d1` | `d7678534a22e` |
| `main-1b-CLOSE-THE-WAYS-ROUND.patch` | `b968bc9b7396323770b60e2447dded2f9c9cc8d66fdf214b66268f031e80f3d6` | `31dab1b9012a` |
| `main-1c-ONE-DASH.patch` | `3cf734d3f86b8bf6fe762b5d96943ddba7592050b7ea1be65493c4db78d2b0da` | `c93907300ef5` |
| `main-1d-ONE-CI-JOB-LOOKS-FOR-NO-EMULATOR.patch` | `59412dcd64a3cc606f15b78a0e2e01b3548872cdd861a66865affb96672074b2` | `6eb0595d49b2` |
| `main-2-SLOW-PHONE-BOX-ABOVE-THE-KEYPAD.patch` | `4acc6721b87d25dfba5ae9a0651ccbeca9a2046ade1e7134e89090acf8bdb115` | `681b3e269a17` |
| `main-2b-STEADY-CHECK.patch` | `63ea9f39b731ca46b886f46e81b47c52415eb3272a72ed87f1d4c1e7e2891855` | `c4bdffe20757` |
| `main-2c-OPENER-CHECK-READS-THE-ARRIVAL.patch` | `88754edd6f4b59afcc839d0e43050117a40bdc0ec4f65f9a49f42e584a9eeb2f` | `c9105d9f300d` |
| `main-2d-THE-SAME-ON-A-BUILT-COPY-IN-CI.patch` | `9d5663ac7fb2ca78d76125874f3613e09040b51d6bf331ad469262a30e2d0375` | `46f49ac3c2a8` |
| `main-3-after-2-TURNED-TABLET-KEEPS-THE-KEYPAD.patch` | `be088177faca76fbebcdf8fdfef96a539d5985456f7c8b8a20cfe89a45a36a96` | `421ca26d28b1` |
| `main-4-BOX-IN-SIGHT-ABOVE-THE-KEYPAD.patch` | `4df034c1e195fb16e58319ba27ba418d5294e7959a6966d0bc2cd095fddde21a` | `3d40053c008c` |
| `main-5-EXAMPLE-CLOSES-ON-THE-HEADING.patch` | `58c6b0df342ad599af8beadcba554b379db557ea10c1415afc482d0bbffbbb77` | `480135f5744c` |
| `main-6-TASK-GIVES-ITS-SPACE.patch` | `9a1aebf5e880f2840677e6a62a48cfa8ecc21e938c1473a88f3bed9d142ba84b` | `d8c454e61115` |

## `claude/lane-polish-fixes`, `slice-patches/new-student-view/on-main/`

| Patch | sha256 | Tree after it |
|---|---|---|
| `01-GROUP-5-GRADES.patch` | `2a8aaac5d290a28177f250e2cadec04ca36386c1194cebc00d29a74420eacc1a` | `ba8e18d54de2` |
| `02-GROUP-6-WAY-OUT-AND-LIVE.patch` | `901d5bc4e76651662bc3b1465d74459f979fc57af3a089d50a06f331e61f0573` | `df8ee8b4c5df` |
| `03-GROUP-7-PLACES.patch` | `038744b25526fc4be7935d09cdfb181b8cc35bbd8b76229d16130cd8baddedd4` | `7f2071210865` |
| `04-GROUP-8-HOME-ON-DEMAND.patch` | `00a6468d1694b1c8739c318023058cd5275f64155ab06555fc2a694d2a402f6e` | `746d6efc1a4c` |
| `05-GROUP-9-NEW-HOME.patch` | `ef57916eb575d78df056432318734051fe5a06afcdf49abe151b9921759de865` | `2f06c5e03269` |
| `06-GROUP-9-LATE-ANSWERS-ON-HOME-OWNER.patch` | `9b239e65cf1238d8dbd824cb22ba0630101ae0cf195c0c3c35df72350c1bd173` | `b556ad9f9b3b` |
| `07-WALK-FIXES.patch` | `b02c4e9bbffcd7957e15a77aa24cdc2eafbc069c12eda0f9955522f2085f33a8` | `3b36760dc0af` |
| `08-SAVED-WORDS-WHEN-CLOSED.patch` | `ee952b9285a88db321644598452b8d00637bf782881a22235e76384129eea44d` | `891aa11789cb` |
| `09-CALCULATOR-PLACE-LATER.patch` | `ecf80a910b8be1a4e42f72102ca7c8f0adefeda8839fba7130b785732b8307d3` | `bc20f5a8d518` |
| `10-CALCULATOR-BEFORE-THE-FRAME.patch` | `e7831c6f0b5cc45713b4baa8ffd9727a24014f3a0e88c9d0cd164958178c27c2` | `937642c2d6cd` |
| `11-CI-PLACES-STEP-MOVES-AND-HIDE-CORNER.patch` | `2bbcefc2fb8284c944f98e53bf6c5c91318ad0f9d4e0b0f3c00d037c9c80e127` | `f6e72c565bb6` |
| `12-RECORDS-FOR-ALL-ELEVEN.patch` | `b7d514f0e63a14257fca4de106f18eed6452e6fc407dc90792a788537c90e9b7` | `92ba5ff608b8` |
| `12b-LONG-SAVE-LINE-SCROLLS-AWAY.patch` | `513d91dcd3bde7d31470b2d261eb7db99d96b9c0c99bd9d57f6c40f5851f517f` | `b06a36ed063f` |
| `13-SWITCH-ON.patch` | `f47a9b23b152a80379aa4c29d424801d063390dfeb288fbf820708f18ed830c5` | `8bc0cd75d0d1` |
| `14-FOR-EVERY-STUDENT.patch` | `ca68eb932885ced5a0910f6cf8e2e4d67804031600a303b48c8889334f2dd419` | `e7d7ba1e1355` |

## `claude/lane-polish-fixes`, `slice-patches/new-student-view/on-main/teacher-classic-choice/`

| Patch | sha256 | Tree after it |
|---|---|---|
| `57x-CLASSIC-CHOICE-IS-SAVED.patch` | `d0cf356f1db7b0af75c79f509a5518f6c566dea7730d89c6d4b88a86b5bb2bcf` | `e13452b4423d` |

## `claude/lane-support-records`, `slice-patches/switch-on-set/`

| Patch | sha256 | Tree after it |
|---|---|---|
| `0001-Turn-on-the-count-of-right-answers-by-DOK-level-RECO.patch` | `8feb2f0c6e2400af206bf5d72c4136e095aadfe961eece8cf6da04f3d8e5f982` | `00c4488a9593` |
| `0002-On-a-Test-a-tool-the-student-never-touched-is-unansw.patch` | `7bfd33f09ef1cf7bccdd813e4dd992a047cb40534f0c4ba2eb5342d2ea9595f6` | `b2bc8cf4b7ce` |
| `0003-Leave-one-small-record-of-each-scheduled-job-s-run-r.patch` | `112251194a5f5bf12586f5ce86e774c7cbfb7212dae95028b12a30e60063cb71` | `ea78b8361f46` |
| `0004-Show-a-teacher-every-web-link-that-came-with-a-lesso.patch` | `4d1de44ccd7235b21f8a98a07d5f96f1c38bd724fbe09321ade71e2011e86b0d` | `2f021b354ad1` |
| `0005-Tell-the-AI-how-to-write-each-kind-of-question-AUTHO.patch` | `c5b57771d5765aa32fc72acf2f072f9a531727356e66bcf38d994db6dc5509d4` | `cc340c7b22d9` |
| `0006-A-teacher-chooses-how-new-lessons-start-TEACHING_SET.patch` | `85a8298f6b7910f9245cb7c484cbc51658dbc6163dc7b9f7daa5d2cd46edf855` | `6c08584ecde9` |
| `0007-What-a-class-missed-on-a-released-Test-recommendatio.patch` | `b0f227a3bd12a1a0cdd1d14f5abb800feba233f09dd0333285464b70313c9f73` | `56c0c45ad3ec` |
| `0008-A-page-about-your-school-for-the-main-administrator-.patch` | `288f61f01227b19fb09b5ffba5c050110f3b5775e7e390aebd75d7697f2a0867` | `8514f9f607c7` |
| `0009-Worked-examples-that-move-and-notes-for-Classwork-on.patch` | `167c5067c12f74320f6ba25aa298e44a0d30c65e3b81c2cf2cbf1d7557bef821` | `5fa8032fd020` |
| `0010-After-Keep-or-Remove-by-keyboard-stay-in-the-list-of.patch` | `582d69adcf1b79d051eeef4089331d5c043f3967fb2154a30431d1a9c492a464` | `75233d90d5cc` |
| `0011-Write-a-TEKS-as-A.2A-on-the-Test-item-analysis.patch` | `6e12047965137939f12767c0ac1bbb9bda1210f161981e572cbd3b6ab8e2afb8` | `646545058679` |
| `0011b-The-still-example-s-checks-get-a-server-of-their-own.patch` | `6571a098091352fdb8565c596468b1c6eccb838cb3ead7d1dab26eabae4b9c71` | `cf61a3ca9bb0` |

## `claude/lane-support-records`, `slice-patches/switch-on-set/after-the-keypad-set/`

| Patch | sha256 | Tree after it |
|---|---|---|
| `0012-The-web-links-check-opens-the-browser-that-stays-on-.patch` | `d3759dae1f78809b6ffb286debb17c3ca4638f4827c3610afac5240e7c6bbe17` | `c52517081e5d` |

## `claude/lane-ci-repair`, `slice-patches/export-complete-beside-a-wrong-guess/`

| Patch | sha256 | Tree after it |
|---|---|---|
| `export-complete-beside-a-wrong-guess-4.patch` | `3563b7eaab0c5015fd76864999abdcd87078fd337e852c0b81108977e05783f8` | `ff3247690ee7` |

## Checks on the second pass

- First load against main, sign-in / student Home / teacher Home: **+340 / +1,840 / -27,753** bytes, compressed.
- On `ff3247690ee7`: platform 25,217 passed, 2 skipped, 0 failed; tools 2,165 passed; database rules, lint and ledger clean.
- Browser jobs of CI: 33 finished so far, 28 green, among them all 24 for accessibility. Red: `step-algebra-operand` (the lost press, below), and one step in each of the four forced-colours jobs, `forcedColorsSelfTest.mjs`. That self-test fails in the same way on main on this machine, and the forced-colours walks themselves are green. The other jobs are running.

## What the first pass found

On tree `5f558bb62348`, the patches as they were that afternoon. Platform 25,197 passed, 2 failed, 2 skipped; tools 2,165; rules, lint, ledger, data map clean; 25 browser jobs finished before it was stopped for this pass.

| What was red | Cause | Mend, in the second pass |
|---|---|---|
| 2 tests of `browserScriptsStayOnThisMachine.test.mjs` | a new check opened a browser of its own | `0012` |
| `accommodation-review` | `main-1` | `main-1d` |
| `student-replays`, 2 checks | `0009` | `0011b` |
| `step-algebra-operand`, once, and again on the second pass | not from any patch here, see below | none here |
| `teacher-new-view`, once | this machine ran out of memory; green when run again | none needed |

Bytes on the first pass: +340 / +1,741 / -27,793. An earlier version of this page said -28,635 for student Home. That was wrong: it was measured with main's list of what that screen loads, which does not know the new Home.

**The lost press on "Divide"** (`stepAlgebraOperandDraftJourneys.mjs`, the phone at a quarter of its speed). A student closes the worked example and taps an operation at once. Shortly after the example closes, the row of operations moves down 44 pixels. A tap caught by that move does nothing, and the student has to tap again; nothing saved is lost. The move is the same on main as here (from 378 to 422 pixels down the screen). The lost press itself was seen here in 3 of 25 slowed phone runs, and on main in none of 20. So main can lose it too, by the same move, but that has not been seen. The check can go red in CI for this, on any branch.
