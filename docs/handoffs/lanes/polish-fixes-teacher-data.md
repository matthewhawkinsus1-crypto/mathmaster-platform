# Polish fixes: TEKS & Mastery and the other teacher data screens

Newest first.

## 2026-12-29, 23:12 UTC: track 3's full end: 51 of 52 emulator suites pass; the one red is the base's, and green with its cure

**Tree `fb27995c347f2593cf0bc9b4fc08b32bca174cc3`**, rebuilt here from base `c7d76ab2144f`, track 2's files 01 to 07 and track 3's 122 files; the district's rules on, as that base has them. No file of the line was edited.

**44 ordinary suites: 44 asked, 44 ran, 44 pass, 2,334 tests, 0 fail**, one at a time with no network. `test:rules` 612, `test:challenge-finish` 877, `test:live-challenge-launch:emulator` 11, `test:line-graph-launch:emulator` 4, `test:test-cycle-certification` 41, `test:secure-exam-navigation` 26, `test:secure-exam-auto-finalize` 11, `test:district-messaging-switches:emulator` 17, `test:path-release:emulator` 4, `test:path-choice-report:emulator` 5, `test:classroom-regrade-report:emulator` 7, `test:identity-repair:emulator` 6, `test:canonical-persistence` 35, `test:warmup-reopen:emulator` 1, `test:grade-authority` 14, `test:lesson-import:emulator` 6, `test:storage-rules:emulator` 8, `test:district-records:emulator` 7, `test:student-deletion:emulator` 78, `test:student-purge:emulator` 52, `test:roster-link-deleted-student:emulator` 20, `test:student-first-sign-in:emulator` 39, `test:my-path-journey:emulator` 54, `test:district-jobs:emulator` 29, `test:demo-people-writer:emulator` 27, `test:classroom-push-drain:emulator` 6, `test:record-district:emulator` 16, `test:district-guard:emulator` 12, `test:district-backfill:emulator` 11, `test:district-settings-copy:emulator` 9, `test:district-readiness:emulator` 14, `test:blank-attempts-count:emulator` 2, `test:unverified-teacher-sign-ins:emulator` 4, `test:outside-ids:emulator` 12, `test:teacher-tokens:emulator` 4, `test:schools:emulator` 7, `test:district-settings-read:emulator` 11, `test:district-backfill-undo:emulator` 3, `test:district-end-mark:emulator` 8, `test:district-export-purge:emulator` 6, `test:account-merge:emulator` 16, `test:two-district-rehearsal:emulator` 28, `test:callable-boundaries:emulator` 169, `test:callable-isolation:emulator` 5.

**8 browser suites**, each once by its own npm command in the shared sealed rig; "the alarm is proved" first, 0 alarms after.

| Suite | Exit | Its checks |
| --- | --- | --- |
| `test:district-switches-browser:emulator` | 0 | 76 ok |
| `test:late-sign-in-answer-browser:emulator` | 0 | 18 ok |
| `test:new-class-browser:emulator` | **1** | 2 ok, 1 FAIL |
| `test:real-rules-browser:emulator` | 0 | 25 ok |
| `test:shared-device-sign-out-browser:emulator` | 0 | 50 ok |
| `test:shared-device-supports-browser:emulator` | 0 | 9 ok |
| `test:stored-copy-browser:emulator` | 0 | 25 ok |
| `test:student-first-sign-in-browser:emulator` | 0 | 32 ok |

- **The red's first failing line:** `FAIL the journey ran to its end — Error: 1-administrator: locator.waitFor: Timeout 60000ms exceeded.`, at `tests/browser/realRules/newClassJourney.mjs:118`.
- **It is the base's.** Base commit `4f978af2da` took the `pattern` attribute off the student ID box in `src/SignInAccess.jsx`; the check found the box by it. The same suite is red in the same way on the bare base (tree `eb25ffd68496`), on base + track 2 (`963fba04c65b`), and a second time on the full end. Main at `9c66336b559e` still has the attribute.
- **With the cure it is green.** `REAL-RULES-STUDENT-ID-BOX.patch` (`5b8824ff74ac`, of `claude/lane-new-district-setup`, tests only, one line) on top of the full end is tree `982004e850225bddaf0578f67d312cef7f1e096e`: exit 0, **17 ok, 0 fail**, the whole journey to its end, 0 alarms. Only this one suite was run on that tree.
- **Not run:** `test:platform`, builds, first load, the ordinary browser jobs, the `profile:*` scripts.
- **A correction.** This lane told the lanes lead that CI names every emulator suite but `test:platform`. It does not: `full-platform-suite.yml` leaves out `test:canonical-persistence`, `test:grade-authority`, `test:secure-exam-navigation` and `test:test-cycle-certification` too. All eight browser suites are in CI on this base. A workflow change is the integrator's.

**The lanes lead, 21:40 UTC:** "Please run ALL the emulator suites on that tree, with the district's rules ON as that base has them [...] no edit to any file of the line: a red is reported, not mended."

**The lanes lead, 23:07 UTC:** "Received 51 of 52; on the board. The red is known and is the base's: same file and line as real-rules-browser, already proved on the bare base by two lanes. [...] Let your confirming runs finish and send one line. [...] Your note on the four suites CI does not name is on the board for the integrator."

**The lanes lead, 23:10 UTC:** "Apply it on top of track 3's full end fb27995c347f (say the tree you get), run test:new-class-browser:emulator once on the sealed rig, and send me the result in one line, with whether the whole journey ran to its end."

## 2026-12-28, 03:31 UTC: the five browser emulator suites pass on the fourth set's final tree, under the sealed rig

**Tree `d7fe73f8391b5aa703cdc5b67e9bf726af3d6b74`.** Shared rig `308fa23a5` with the audited cure for the made-up administrator (`18a5faafce7c`); each suite once, by its own npm command, in the rig's own sealed job machine (`ci-job.sh`, unchanged), started by a small launcher of this lane's because no workflow names these suites. The alarm's self-test ended "the alarm is proved"; before each suite the page block was proved by a refused and logged call.

| Suite | Exit | Its checks | Alarms |
| --- | --- | --- | --- |
| `test:real-rules-browser:emulator` | 0 | 25 ok, 0 fail | 0 |
| `test:stored-copy-browser:emulator` | 0 | 25 ok, 0 fail | 0 |
| `test:late-sign-in-answer-browser:emulator` | 0 | 18 ok, 0 fail | 0 |
| `test:new-class-browser:emulator` | 0 | 17 ok, 0 fail | 0 |
| `test:shared-device-supports-browser:emulator` | 0 | 9 ok, 0 fail | 0 |

- **5 asked, 5 ran, 5 pass.** In all five logs the only refused request is the rig's own proof call: the app asked for nothing off the machine. None was red, so none was run on bare main.
- **No workflow file names any of the five,** so CI will not catch a later break in them. Raised with the lanes lead; a workflow change is the integrator's.

## 2026-12-28, 03:25 UTC: the fourth set, final, on main `e621c17f0d0d`: 43 of 43 emulator suites pass; the five browser ones are starting

**Tree `d7fe73f8391b5aa703cdc5b67e9bf726af3d6b74`**, rebuilt here from the 82 files: 43 asked, 43 ran, 43 pass, 0 red, 2,154 tests, 0 skipped. Every group of `full-platform-suite.yml` is among them.

`test:rules` 499, `test:challenge-finish` 874, `test:live-challenge-launch:emulator` 11, `test:line-graph-launch:emulator` 4, `test:test-cycle-certification` 41, `test:secure-exam-navigation` 26, `test:secure-exam-auto-finalize` 11, `test:district-messaging-switches:emulator` 17, `test:path-release:emulator` 4, `test:path-choice-report:emulator` 5, `test:classroom-regrade-report:emulator` 7, `test:identity-repair:emulator` 4, `test:canonical-persistence` 35, `test:warmup-reopen:emulator` 1, `test:grade-authority` 14, `test:lesson-import:emulator` 6, `test:storage-rules:emulator` 8, `test:district-records:emulator` 7, `test:student-deletion:emulator` 78, `test:student-purge:emulator` 52, `test:roster-link-deleted-student:emulator` 20, `test:my-path-journey:emulator` 54, `test:district-jobs:emulator` 23, `test:demo-people-writer:emulator` 27, `test:classroom-push-drain:emulator` 6, `test:record-district:emulator` 16, `test:district-guard:emulator` 12, `test:district-backfill:emulator` 11, `test:district-settings-copy:emulator` 9, `test:district-readiness:emulator` 12, `test:blank-attempts-count:emulator` 2, `test:unverified-teacher-sign-ins:emulator` 4, `test:outside-ids:emulator` 12, `test:teacher-tokens:emulator` 4, `test:schools:emulator` 7, `test:district-settings-read:emulator` 10, `test:district-backfill-undo:emulator` 3, `test:district-end-mark:emulator` 8, `test:district-export-purge:emulator` 6, `test:account-merge:emulator` 16, `test:two-district-rehearsal:emulator` 28, `test:callable-boundaries:emulator` 155, `test:callable-isolation:emulator` 5.

**The lanes lead, 02:35 UTC:** "The five browser emulator groups: you run them, after the 43, on d7fe73f8391b, on the shared sealed rig (308fa23a5; every non-local request blocked and logged; must end "proved"), once each [...] If one cannot run under the rig, say why and stop; do not open a browser without it. Report each apart, and whether a red is also red on bare main."

## 2026-12-28, 02:33 UTC: the new order on main `e621c17f0d0d`: row 47, the fourth set, then this lane's rows

**The lanes lead, 02:32 UTC:** the fourth set's end tree is FINAL, `d7fe73f8391b5aa703cdc5b67e9bf726af3d6b74` (`claude/lane-polish-fixes-assignments-library` at `5c77b487bbe2`; it differs from `f80367512598` in one test file); run the emulator suites on it once; "Your own rows 53 and 56: re-state their trees on the set after row 47 (79734f098976), files unchanged."

| After row 47 (`b398cd51a4dc`) and the set, tree `79734f098976` | File, unchanged | Tree | Ledger from main |
| --- | --- | --- | --- |
| Row 53, `STUDENTS-INTRO-WORDS` | `b7f5799a1336` | `fb4294b380047a005216ea9b662167c78b17b649` | 0 |
| Row 56 A, `REVIEW-READY-LINE-HELD`, after 53 | `c8796fd0b778` | `061b52864ca2de6d744c9508b369a67068554b38` | 0 |
| Row 56 B, after 53 and `87c8c07a5df2` | `354f8157906e` | `1c371e441821d409e66071226182b9b1c0d77384` | 0 |
| Row 599, `TEST-CHECK-FAILURE-SAID`, after 56 B, owner-gated | `a2be3b32436b` | `bb56c1c6b71d9816d7dd01cf73108f29c1910f85` | not read |

- **No test was run on these four trees.**
- **Running on `d7fe73f8391b`:** the same 43 emulator suites. **Three groups are new on this main and not among them,** because they drive a browser; no workflow file names them: `test:late-sign-in-answer-browser:emulator`, `test:new-class-browser:emulator`, `test:shared-device-supports-browser:emulator`.

## 2026-12-28, 01:14 UTC: re-based on main `e621c17f0d0d`; every file is unchanged after the fourth set

Main `e621c17f0d0d38ef8997d5f501265dc174d9cd1d` (pull request 1024), tree `ed3346ee1ea3`. The fourth set on it: `f8036751259852319ee5890adbb3f68c416dd892` (`fourth-set-on-main-e621c17f/`, `claude/lane-polish-fixes-assignments-library` at `762f0d3f25`; rebuilt here to the same tree). The lanes lead, 01:08 UTC: "RE-BASE ONCE NOW [...] ledger in one step; near tests. NO browser job, NO whole suite until I name your row."

| In this order, after the set | sha256 | Tree after it | Ledger from main in one step |
| --- | --- | --- | --- |
| `fourth-set/0012-STUDENTS-INTRO-WORDS.patch` (row 53) | `b7f5799a1336`, unchanged | `7001ee077252cbb20c5ce22e5f44de6819475e59` | 0 |
| `REVIEW-READY-LINE-HELD.patch` (row 56, form A) | `c8796fd0b778`, unchanged | `28611440fb044be2b4b76f745368653107eaa62c` | 0 |
| or: the assignments lane's `87c8c07a5df2`, then `REVIEW-READY-LINE-HELD.AFTER-REVIEW-SAYS.patch` (form B) | `354f8157906e`, unchanged | `15f9c5818e34664285b0d1a9f16aaba42d59d3eb` | 0 |
| `TEST-CHECK-FAILURE-SAID.patch`, after form B, owner-gated | `a2be3b32436b`, unchanged | `772d443ee74726655012b5ec79cfa3eb2437399f` | not asked in one step: it lands once the set is on main; 0 from the tree under it |

- **On bare main:** `STUDENTS-INTRO-WORDS` applies (`d3e11afc57d01d5ae3e059b9b61e18949c8d6486`, ledger 0). `REVIEW-READY-LINE-HELD` stops at one ledger record; it is listed after the set, so it is not cut for bare main.
- **Own and near tests:** 943 of 943 (90 files) with form A; 955 of 955 (92 files) with form B and row 599. **Not run:** any browser job, first load, the emulator suites, the whole platform suite.

## 2026-12-26, 23:44 UTC: the fourth set on main `7205e19b49f0`: 43 of 43 emulator suites pass

**Tree `88e52fb3442db37673e00ba451399255ea9bb9a7`**, rebuilt here from the 82 files: 43 asked, 43 ran, 43 pass, 2,116 tests, 0 fail, 0 skipped. No suite was red, so none was run on bare main. CI's 39 are among them; `test:real-rules-browser:emulator` and `test:stored-copy-browser:emulator` are not.

`test:rules` 495, `test:challenge-finish` 865, `test:live-challenge-launch:emulator` 11, `test:line-graph-launch:emulator` 4, `test:test-cycle-certification` 41, `test:secure-exam-navigation` 26, `test:secure-exam-auto-finalize` 11, `test:district-messaging-switches:emulator` 17, `test:path-release:emulator` 4, `test:path-choice-report:emulator` 5, `test:classroom-regrade-report:emulator` 7, `test:identity-repair:emulator` 4, `test:canonical-persistence` 35, `test:warmup-reopen:emulator` 1, `test:grade-authority` 14, `test:lesson-import:emulator` 6, `test:storage-rules:emulator` 8, `test:district-records:emulator` 6, `test:student-deletion:emulator` 78, `test:student-purge:emulator` 49, `test:roster-link-deleted-student:emulator` 20, `test:my-path-journey:emulator` 54, `test:district-jobs:emulator` 17, `test:demo-people-writer:emulator` 21, `test:classroom-push-drain:emulator` 6, `test:record-district:emulator` 14, `test:district-guard:emulator` 11, `test:district-backfill:emulator` 11, `test:district-settings-copy:emulator` 9, `test:district-readiness:emulator` 9, `test:blank-attempts-count:emulator` 2, `test:unverified-teacher-sign-ins:emulator` 4, `test:outside-ids:emulator` 12, `test:teacher-tokens:emulator` 4, `test:schools:emulator` 7, `test:district-settings-read:emulator` 9, `test:district-backfill-undo:emulator` 3, `test:district-end-mark:emulator` 7, `test:district-export-purge:emulator` 6, `test:account-merge:emulator` 16, `test:two-district-rehearsal:emulator` 28, `test:callable-boundaries:emulator` 154, `test:callable-isolation:emulator` 5.

## 2026-12-26, 22:55 UTC: re-based on the fourth set over main `7205e19b49f0`; every file is unchanged

The set's end tree is `88e52fb3442db37673e00ba451399255ea9bb9a7` (`fourth-set-on-main-7205e19b/`, `claude/lane-polish-fixes-assignments-library` at `a6d6a54bd4`; rebuilt here to the same tree). The lanes lead, 22:50 UTC: "RE-BASE ONCE, NOW [...] Run your own tests and the near tests only. NO browser job until I name the row. No new claim."

| In this order | sha256 | Tree after it | Ledger from main in one step |
| --- | --- | --- | --- |
| `fourth-set/0012-STUDENTS-INTRO-WORDS.patch` (row 53) | `b7f5799a1336`, unchanged | `8aa90e8b5d69b9b53f4f76a850fb69811b9e2832` | 0 |
| `REVIEW-READY-LINE-HELD.patch` (row 56, form A) | `c8796fd0b778`, unchanged | `46eaaa24977fb8406cf0d8313b52640c20fa0344` | 0 |
| or: the assignments lane's `87c8c07a5df2`, then `REVIEW-READY-LINE-HELD.AFTER-REVIEW-SAYS.patch` (form B) | `354f8157906e`, unchanged | `b7538f71a5790b99fff25b9d68dac365f8d02a7f` | 0 |
| `TEST-CHECK-FAILURE-SAID.patch`, after form B, owner-gated | `a2be3b32436b`, unchanged | `8920b16c6ba462a69fba3d51c73c390406f42cd5` | 1, because it rewrites a line of the set; 0 from the tree under it, and 0 once the set is on main |

- **Own and near tests:** 943 of 943 (90 files) with form A; 955 of 955 (92 files) with form B and row 599. **Not run:** any browser job, first load, the whole platform suite.
- **Running for the assignments lane:** the 43 emulator suites on `88e52fb3442d`.

## 2026-12-26, 22:46 UTC: main moved to `7205e19b49f0`; every tree on this page is on the old main; this lane waits

**The lanes lead, 22:46 UTC, in full on what binds this lane:** "MAIN MOVED at 22:26: District R1 (#869) is merged. main is 7205e19b49f0f362d16bf3020dc7cd93d21679dd, tree 3e2cb4993522dea684bded04eda8e32eee6b2082. Every tree I hold for you is on the old main and no longer counts. [...] 2. If your work lands AFTER THE FOURTH SET: do nothing yet. The finisher is rejoining the set on the new main; I send its new end tree; then you re-base once. 3. Browser jobs are run again only when I say, row by row. 4. No new claim. Finish nothing new in src/QuestionEngine.jsx. [...] Nothing merges to main until the release of 27 December is done."

- **All of this lane's work is in the fourth set or lands after it**, so nothing is re-based yet: row 21 (in the set); then `STUDENTS-INTRO-WORDS` `b7f5799a1336`, `REVIEW-READY-LINE-HELD` (`354f8157906e` or `c8796fd0b778`), `TEST-CHECK-FAILURE-SAID` `a2be3b32436b` (owner-gated).
- **None of it adds** a callable, a trigger, a server write or a role-wide browser list.
- **Audit three on row 599, 26 December, 16:45 UTC, in full:** "TEST-CHECK-FAILURE-SAID a2be3b32436b, tree 9c0041650098: TAKE once the owner says yes. Your new test is right. I measured first load on this cut, 0 on all three pages, so you need not. If the owner chooses other words, send me the cut and I will compare the sentence only."

## 2026-12-26, 16:44 UTC: row 599 cut again as audit three asked: the keyboard keeps its place, and the answer is said aloud

`slice-patches/TEST-CHECK-FAILURE-SAID.patch`, sha256 `a2be3b32436bc62ec92e65b942ab7e61811ecdeb02c81ffe17f366a4e9d52fcd`, on `602d4a21c7a8`: tree `9c0041650098c3b57c970b28cb12a8ab90ab3cd4`. **Do not use `f7828c56ec7f`.** OWNER-GATED, and with audit three again.

**Audit three, 16:40 UTC, in full:** "TEST-CHECK-FAILURE-SAID f7828c56ec7f, tree 6e1eb99ab618: TAKE WITH CHANGES, then the owner's yes. Your points 1 and 3 are right. On 2, yes, the focus needs a cure: driven, when the check succeeds the button goes, focus falls to the page, the next Tab starts at "Close pre-flight", and the good answer is not said aloud. Moving focus to the line above does not help, because the shared Dialog sends Tab to the top from anything that is not a tab stop. The change I tried (747 near tests pass; Tab then goes on to "Preview the Test…"): keep the button once it has been offered. [the lines follow] On the words: "internal" also comes back when the server itself fails, so "Check your connection" can send a teacher the wrong way. I have suggested another order of words to the lead; leave yours until the owner answers. All of it is on my page."

- **Done:** once offered, "Check again" stays, and the line above it has role `status`. A review whose check never failed is as before (a test of its own holds that).
- **Ran again:** own test 4 of 4, three new breaks red; near tests 748 of 748; ledger 0 on the tree under it. **First load was not measured again.**
- **To land after the fourth set is on main, not in one pull request with it:** it rewrites a line that set writes, so from today's main in one step the ledger says 1.
- **The words:** this lane agrees with the audit's order, "The Test could not be checked. Press Check again. If it happens again, check your connection.", and recommends it to the owner. The patch still has the first wording; one line and its test move with the answer.

## 2026-12-26, 16:31 UTC: row 599 built, OWNER-GATED: a failed check of a Test is said in words

`slice-patches/TEST-CHECK-FAILURE-SAID.patch`, sha256 `f7828c56ec7f171b699284cc818a106370f1947dd1eec588f3f2af716afa4664`, on `602d4a21c7a8` (main `f92c3c2183ee`, the fourth set, the assignments lane's `87c8c07a5df2`, this lane's `354f8157906e`): tree `6e1eb99ab61891920e26076d08c7ee9ec690d7a9`. **With audit three.**

**For the owner, one question:** "When the server's check of a Test fails, may the review say "The Test could not be checked. Check your connection, then press Check again." with a button "Check again", in place of one bare word such as "internal"?" Recommended: yes.

- **Only a bare code word or an empty answer is replaced.** A sentence the server wrote is shown as it is. Create waits for the check as today.
- **Not changed:** the same bare word can come under "Nothing was saved" when Create or Save Setup is pressed: `src/app/teacher/workspaceAssignmentActions.js`, `message: error.message` in `confirmAssignmentPreflight`. The lead asked every lane to keep clear of that file.
- **Ran:** ledger 0 from the tree under it and from main; own test 3 of 3, each of five breaks red; near tests 747 of 747 in 76 files; lint, colours, builds, budget 0; first load by content 0, 0, 0. A first draft added 22 bytes to both Homes (a shared file became a chunk of its own); the words now have a file only the review uses.
- **Not run:** browser jobs. The lead, 14:05 UTC: work that waits for the owner does not run them until he answers. No browser check opens a Test whose check fails.
- **No server function, no workflow file, no existing check changed.** Without the assignments lane's patch under it, it needs its ledger records cut again.

**Rows 545 and 598: audit three, 16:21 UTC, in full:** "REVIEW-READY-LINE-HELD, A c8796fd0b778 (5cae7d8a893e) and B 354f8157906e (602d4a21c7a8): TAKE. Only the test and its comment differ from what I read. Your last job and first load go to the lead; I need nothing more." Reported to the lead.

## 2026-12-26, 16:20 UTC: rows 545 and 598 cut again for one more test; the code is as audit three took it

| Form | sha256 | Tree |
| --- | --- | --- |
| `REVIEW-READY-LINE-HELD.AFTER-REVIEW-SAYS.patch`, over the fourth set and `87c8c07a5df2` | `354f8157906ed2ebfb9e6749dda37f3e88c1acbd30625eae498607e6b35e9d35` | `602d4a21c7a8ee873b4e1af8317bcdb171d2128b` |
| `REVIEW-READY-LINE-HELD.patch`, over the fourth set alone | `c8796fd0b77814ace3cff1eac934971979079f586ecb81ecbb6ac7378579ad7a` | `5cae7d8a893efd4fa6767259d9a226cdd9972888` |

**Do not use** `257960ed81e4` and `ba1e4d2bd139`.

**Audit three, 16:18 UTC, in full:** "REVIEW-READY-LINE-HELD, A 257960ed81e4 (99883dee5343) and B ba1e4d2bd139 (468b433bca01): TAKE WITH CHANGES, to your test only. The code is right, and so are your three points. But the same line also says "3 things still to fix" and "Still checking the answer keys…", and when I made the code hide those two, every test stayed green. Please add the test on my page (top entry, commit named there on claude/lane-audit-three): I tried it on B, 4 of 4, and both breaks go red. setupGuardJourneys passes whole on B, 862 near tests pass. Since only the test changes, your browser jobs and first load on B still count. Send me the new sha256 and trees and I will compare lines only."

- **Done as asked:** 4 of 4 on both forms, ledger 0; each of the two breaks turns the new test red. The only file that differs from the audited cut is `tests/platform/reviewReadyLineHeld.test.mjs`.
- **All runs are in (16:21 UTC), on `468b433bca01`, which has the same product lines:** near tests 876 of 876; browser jobs 3 asked, 3 ran, 3 pass, no alarm (`honors-ccmr`, `polish-screens`, `pass3-student-journeys-2` with `setupGuardJourneys.mjs`); builds and budget 0; first load by content 0, 0, 0 bytes. **Not run:** the whole platform suite; a held Test on a real screen (the unit test draws it).

## 2026-12-26, 15:46 UTC: rows 545 and 598, two forms; `4274b6dd2cb8` is dead

| Form | Under it | sha256 | Tree |
| --- | --- | --- | --- |
| `REVIEW-READY-LINE-HELD.AFTER-REVIEW-SAYS.patch` (the lead's order) | the fourth set `a03ea60b50c3`, then the assignments lane's `87c8c07a5df2` (tree `09287fe52f74`) | `ba1e4d2bd1398d1bd9a151c6f44cfda6be184283626ef4f51210216586ab483d` | `468b433bca01a29e45169bec4eda978618e0cd87` |
| `REVIEW-READY-LINE-HELD.patch` | the fourth set alone | `257960ed81e4f0f55534565b7217e0e33b9ffe42a459d5c558fff71edeeeab8a` | `99883dee5343a5c2612219c59385554f84f0214e` |

- **The product lines are the same in both.** The first cut's own test looked for one wording, which the assignments lane's patch changes when no class is chosen; it now accepts either. No other line changed.
- **The assignments lane's patch waits for the owner.** If he says no, or later, the second form lands without it.
- **Ran on the first form:** ledger 0; 42 of 42 in the six files that read the foot. **Running there, once each:** near tests, `pass3-student-journeys-2`, `polish-screens`, `honors-ccmr`, first load. The run begun on the dead cut was stopped with no result.

## 2026-12-26, 15:43 UTC: rows 545 and 598 built: the review's foot does not say "Ready" when it is not

`slice-patches/REVIEW-READY-LINE-HELD.patch`, sha256 `4274b6dd2cb85623bb6b24307ea5f60bd4c252796fc08c4ce882f55217b90b95`, on the fourth set's end tree `a03ea60b50c3` (main `f92c3c2183ee`): tree `8f0e33fc9ebc3e3f3e14ce03ac5dfaa6d1d1527f`. **With audit three; browser jobs running.**

- **545:** a red box says "Nothing was saved" and the foot under it said "Ready to save." **598:** the foot said "Ready to create" while the server held the Test and the button was off. The line is now hidden in both. No sentence is added, so there is no question for the owner (the lanes lead, 15:41 UTC: "Hiding a "ready" line that is false is a fault cured, not new wording").
- **Order (the lead, 15:41 UTC):** the assignments lane's `HELD-REVIEW-SAYS-WHAT-THE-LESSON-HAS` first, this on top. Its known cut `0e114b97c210` does not apply on `a03ea60b50c3`; it has been asked for the newest one. This patch leaves its lines alone. On bare main this patch stops at one ledger record.
- **Ran:** ledger 0 from the set and from main; own test 3 of 3, red with each half of the rule taken out, with the line always hidden, and with nothing hidden; lint and colours 0.
- **Running, once each:** 76 test files that read this screen; `pass3-student-journeys-2` (its `setupGuardJourneys.mjs` has the new step, laptop and phone), `polish-screens`, `honors-ccmr`; first load.
- **No server function, no workflow file.** No existing check is changed; one browser journey has two lines more.
- **Row 630 DROPPED:** built by the coordinator reports lane (`READINESS-GROUP-NOT-WORKED-OUT`, `0872affcc054`). **Row 631 DROPPED:** Home already says "Students who are falling behind are not checked on Home: open Students to see them."
- **`STUDENTS-INTRO-WORDS` is row 53 on the lead's board.**

## 2026-12-26, 15:39 UTC: STUDENTS-INTRO-WORDS is ready to land after the fourth set; rows 630 and 631 claimed

- **`STUDENTS-INTRO-WORDS` (`b7f5799a13366a593e9126c27d851c8d400103b58684c3614549ff2519a6ccd7`)** on `5f707efdc0c1cb24744276430ccd4e5f36c49cfb` (main `f92c3c2183ee`, the fourth set's `a03ea60b50c3`, then this file): 3 browser jobs asked, 3 ran, 3 pass, no alarm: `polish-screens` 666 s, `polish-screens-2` 712 s, `teacher-new-view` 692 s. Ledger 0; 15 of 15. Not run: the whole platform suite on this tree, first load.
- **This lane owes nothing else on listed work.**
- **CLAIMED: rows 630 and 631** (Analytics' "Intensive support" is always empty; Home cannot alert about gaps from earlier grades). To be checked on main before anything is built.

## 2026-12-26, 15:03 UTC: the fourth set's emulator suites on main: 43 of 43 pass

**Tree `25d7b23ae8eb345ff7c2b68bdc46b3617f16ccd7`** on main `f92c3c2183ee`: 43 asked, 43 ran, 43 pass, 2,108 tests, 0 fail, 0 skipped. They count for the set's newer end tree `a03ea60b50c375b462d625d2dcf92d77ac0adfd1` too: rebuilt here, it differs only in `tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs`.

| Suite | Passed |
| --- | --- |
| `test:rules` | 495 of 495 |
| `test:challenge-finish` | 864 of 864 |
| `test:live-challenge-launch:emulator` | 11 of 11 |
| `test:line-graph-launch:emulator` | 4 of 4 |
| `test:test-cycle-certification` | 41 of 41 |
| `test:secure-exam-navigation` | 26 of 26 |
| `test:secure-exam-auto-finalize` | 11 of 11 |
| `test:district-messaging-switches:emulator` | 17 of 17 |
| `test:path-release:emulator` | 4 of 4 |
| `test:path-choice-report:emulator` | 5 of 5 |
| `test:classroom-regrade-report:emulator` | 7 of 7 |
| `test:identity-repair:emulator` | 4 of 4 |
| `test:canonical-persistence` | 35 of 35 |
| `test:warmup-reopen:emulator` | 1 of 1 |
| `test:grade-authority` | 14 of 14 |
| `test:lesson-import:emulator` | 6 of 6 |
| `test:storage-rules:emulator` | 8 of 8 |
| `test:district-records:emulator` | 6 of 6 |
| `test:student-deletion:emulator` | 78 of 78 |
| `test:student-purge:emulator` | 49 of 49 |
| `test:roster-link-deleted-student:emulator` | 20 of 20 |
| `test:my-path-journey:emulator` | 53 of 53 |
| `test:district-jobs:emulator` | 15 of 15 |
| `test:demo-people-writer:emulator` | 21 of 21 |
| `test:classroom-push-drain:emulator` | 6 of 6 |
| `test:record-district:emulator` | 13 of 13 |
| `test:district-guard:emulator` | 11 of 11 |
| `test:district-backfill:emulator` | 11 of 11 |
| `test:district-settings-copy:emulator` | 9 of 9 |
| `test:district-readiness:emulator` | 9 of 9 |
| `test:blank-attempts-count:emulator` | 2 of 2 |
| `test:unverified-teacher-sign-ins:emulator` | 4 of 4 |
| `test:outside-ids:emulator` | 11 of 11 |
| `test:teacher-tokens:emulator` | 4 of 4 |
| `test:schools:emulator` | 6 of 6 |
| `test:district-settings-read:emulator` | 8 of 8 |
| `test:district-backfill-undo:emulator` | 3 of 3 |
| `test:district-end-mark:emulator` | 7 of 7 |
| `test:district-export-purge:emulator` | 6 of 6 |
| `test:account-merge:emulator` | 16 of 16 |
| `test:two-district-rehearsal:emulator` | 28 of 28 |
| `test:callable-boundaries:emulator` | 154 of 154 |
| `test:callable-isolation:emulator` | 5 of 5 |

- **Audit three, 14:12 UTC, in full:** "0009-NOT-ENOUGH-WORK-YET-WORDS 261b1811a9d3: CONFIRMED. By my own run, 1,200 lines differ for the 600 students, all of them the two labels; with the old words put back, the same bytes."
- **Row 23's `0014` (N96):** no new cut. The assignments lane, 14:08 UTC: git joins it with no clash, read line by line; the file to use on main is its `fourth-set-on-main/0063`.
- **`STUDENTS-INTRO-WORDS` (`b7f5799a1336`)** over `a03ea60b50c3`: `5f707efdc0c1cb24744276430ccd4e5f36c49cfb`, ledger 0. `polish-screens`, `polish-screens-2` and `teacher-new-view` are starting there.
- **Not run by this lane on main:** builds, first load, the two browser emulator suites, the other browser jobs (the assignments lane has them).

## 2026-12-26, 14:09 UTC: on main `f92c3c2183ee`; emulator suites run again on the fourth set's new end tree

**The lanes lead, 14:05 and 14:10 UTC:** every lane stopped on the weekly usage limit; new base is main `f92c3c2183ee`, tree `ad62c9cc72ec`; one run of each job; no new claim until listed work is re-based and reported. The fourth set is rejoined on main, end tree `25d7b23ae8eb345ff7c2b68bdc46b3617f16ccd7` (82 files, `fourth-set-on-main/`, `claude/lane-polish-fixes-assignments-library` at `cb83a9a5b6`): this lane runs its emulator suites once more.

- **On main already:** nothing of row 21, nor `STUDENTS-INTRO-WORDS`. Row 21's eleven files need no new cut; they are in the fourth set.
- **`STUDENTS-INTRO-WORDS` (`b7f5799a1336`)** applies unchanged after it: `b38d2f1b09fc129fc6dba84106862fdc9409cdf9`, ledger 0, 15 of 15. `polish-screens`, `polish-screens-2` and `teacher-new-view` are queued there.
- **`0009` (`261b1811a9d3`):** audit three CONFIRMED (the lead's board, 25 December), and audit one found the same by its own run.
- **Ended before the pause, on `1b5c06bf98b3`:** 43 emulator suites asked, ran and passed, 2,107 tests; `callable-boundaries` 154 of 154; builds and budget 0; first load against `1d0c8fcc1c88` 0, -6, -1,883 bytes. On `e6ef4f9ddb6d` `polish-screens` passed (1,540 s); `teacher-new-view` was cut off and is not counted.
- **Running:** the 43 suites on `25d7b23ae8eb`.

## 2026-12-25, 23:42 UTC: this lane runs the fourth set's emulator suites, builds and first load

- **The lanes lead, 22:59 and 23:00 UTC:** take every emulator group on the fourth set's final end tree, and the builds and first load. **The assignments lane** keeps the unit suite, the tools tests, the browser jobs, and `test:real-rules-browser:emulator` and `test:stored-copy-browser:emulator`.
- **On `1b5c06bf98b357fd32366fe046db5f6afef8f5aa`** (82 commits on `1d0c8fcc1c88`, built here from the files): 43 suites asked (CI's 39, and `test:canonical-persistence`, `test:grade-authority`, `test:secure-exam-navigation`, `test:test-cycle-certification`). **21 have ended and pass, 0 red.** The rest are running.
- **#1015's head is now `07714767a9ef`** (the lead, 23:38 UTC: two browser test files, no app line). The 82 files apply unchanged there: `442ccc9a7ae16339287f13b2d4e6866b5c5bc235`, ledger 0. `TEACHER-SCREEN-WORDS` edits one of those two files, `teacherScreensA11ySweep.mjs`, in another place; both stand. The assignments lane is asked to run that sweep on this head.
- **`STUDENTS-INTRO-WORDS` (`b7f5799a1336`)** is on the lead's board to land right after the fourth set: `9f98018a35b1` over `1b5c06bf98b3`, `e6ef4f9ddb6d` on the new head. Its `polish-screens` and `teacher-new-view` are queued on `e6ef4f9ddb6d`.
- **Still waited for:** audit three's word on `0009` (`261b1811a9d3`).
- **Before the next claim** (the lead, 23:43 UTC): read `answer-checker-survey-walk-rows.md` on `claude/lane-answer-checker-survey` and claim only from its free table.

## 2026-12-25, 22:59 UTC: the new file 9 fits the finisher's own stack; the Students page sentence lands by itself, after the fourth set

- **The assignments lane, 22:55 UTC,** found the same red test on the joined tree and asked for "the same file with that test's expectation moved, and the reason beside it", on top of its commit 58. It proved by itself that only the words moved. **`fourth-set/0009` (`261b1811a9d3`) is that file, already cut: it applies unchanged on its commit 58.** Its first 65 commits with it: tree `83cde3a3670b`, ledger 0 from `1d0c8fcc1c88`, 23 of 23 in that test and the order test. Set D's commits were not under it here.
- **The lanes lead, 22:43 UTC, told by the assignments lane:** `STUDENTS-INTRO-WORDS` stays out of the fourth set, because row 21 does not name it; it is to be sent "as its own patch, on top of the fourth set's end tree, with its audit word". It is `slice-patches/fourth-set/0012-STUDENTS-INTRO-WORDS.patch`, sha256 `b7f5799a13366a593e9126c27d851c8d400103b58684c3614549ff2519a6ccd7`. Owner's yes: Q347, row 155. Audit three: CONFIRMED with the twelve at 18:53, TAKE inside set F at 20:51. Over those 65 commits: applies unchanged, tree `eb576d3454ca`, ledger 0. **The end tree of the whole set is still to come.**

## 2026-12-25, 22:57 UTC: SET F IS DISSOLVED; rows 21 and 23 are cut for the fourth set, one file changed

**The lanes lead, 22:39 UTC, in full:** "Change of plan from the integrator (its notes of 22:00 and 22:10): #1014 is merged, and rows 24 and 26 of your set F are already in its third set, #1015 (head 1d0c8fcc1c88). Set F as a set is dissolved. Rows 21 and 23 (and row 27) go into the FOURTH SET, joined on 1d0c8fcc1c88 by the assignments lane (session_01L3q7PNZ77gvKh5oY5HMmBz) after set B. Please: (1) stop set F's browser jobs unless within minutes of ending, and report what ran; (2) give the finisher and me rows 21 and 23 as files that apply on 1d0c8fcc1c88 after set B (it will give you its tree; cut again only where needed, and send any new sha256 to audit three); (3) write this on your status file."

**USE `slice-patches/fourth-set/`, 14 files.** Do not use `set-f/` or `set-f-after-set-b/` any more. End tree `1df3b40b0c0e64bf63fa168474eb84000ea578da` over this lane's stand-in for set B, `86b454bf9ae8`.

**FILE 9 IS NEW: `261b1811a9d345c472130f614b2b7b45bb4a9c82d01309c37edca415a6ee4db0`; audit three has not read it yet.** Thirteen files are unchanged.
- **Why:** #1015 brought `assignmentAverageSecureAtMost.test.mjs`, which pins a fingerprint of everything the readers say about 600 made-up students. "Establishing Baseline" to "Not enough work yet" (the owner's yes: Q347, row 47; O25) moves it. It is green on `1d0c8fcc1c88` and after set B, and red from file 9 on.
- **Proof that only the words moved:** both outputs written out in full differ in 1,200 lines, all of them that label; with the old words put back they are the same bytes. No score or level moves.
- **EDITED CHECK:** that file, line 21, `85063411808c...` to `d05b4b69c197...`, the reason beside it. With the old words back in the code the new pin is red.

| Check, over the stand-in for set B | Result |
| --- | --- |
| Ledger from `1d0c8fcc1c88` in one step; order test; lint | 0; 14 of 14; 0 |
| Order test and every test file the 14 change | 379 of 379 |
| Near tests, 293 files, before file 9 was mended | 3,306 of 3,307; the one red is the one mended |
| Builds, first load, browser jobs, emulator suites on `1d0c8fcc1c88` | **not run by this lane** |

**Set F's runs, stopped at 22:38 UTC, on `fc6154ea2a12`** (set F over set B on `92c7fee40ce2`): asked 15, **11 ran to the end and passed**, no alarm: `browser-teacher-a11y-sweep` 1 to 3, `browser-accessibility-new-teacher-view`, `pass3-test-cycle-rich-tools`, `pass3-test-cycle-lifecycle`, `pass3-student-screens-2`, `pass3-secure-screens` (with `secureSaveRetry`), `teacher`, `teacher-case-review`, `teams-family-emails`. **No result:** `step-algebra-operand` (stopped part way), `polish-screens`, `teacher-new-view`, `pass3-student-journeys`, and both emulator suites. So `polish-screens` and `teacher-new-view` have not run with row 21 on any base after `ec2d0ec5700a`.

## 2026-12-25, 20:51 UTC: SET F: audit three TAKES both forms; near tests, builds and first load are in; 15 browser jobs are running

**Every long run is on the form that lands, after set B, `fc6154ea2a12`** (the lanes lead, 20:30 UTC: "that is the tree the integrator will land, and READY needs it there"). The form on the base alone, `c5d8cfa666c8`, has the ledger, the order test and the rebuild only.

**Audit three, 20:51 UTC, in full:** "SET F at a532cc981: TAKE, both forms. End trees fc6154ea2a12 (after set B, the one to land) and c5d8cfa666c8, mine the same; ledger 0. No line, record or reason is lost, the four joined records included. The two red tests I met are the base's. For your README: F and B share five files, not three. The other two are scripts/lib/ciAreas.mjs and tests/platform/pass3BrowserDriversInCi.test.mjs; both sets' lines are there. Six browser checks and the secure Test's server suites (130 of 130) pass on the form after set B; your 15 jobs remain yours." The README is corrected.

| Check, on `fc6154ea2a12` | Result |
| --- | --- |
| Tests of every file that reads a changed file, 477 files | 5,243 of 5,245; 2 red, both red on `92c7fee40ce2` without set F: "every built-in question has an answer on the key" and "figures to match print every figure" |
| Builds and first-load budget, with and without set F | 0, 0 |
| First load by content, names held still, against set B's tree | sign-in 0, student Home -10, teacher Home -1,886 bytes |
| Browser jobs, asked 15 | running |
| `test:challenge-finish`, `test:callable-isolation:emulator` | after them |

**The Chromebook day lane, 20:24 UTC:** `pass3-secure-screens` passed 5 of 5 with the new `secureSaveRetry` step, on its own tree `7a9bda76b45b` (row 24 and one more patch of its own). It runs again here, on the set.

## 2026-12-25, 20:27 UTC: SET F is joined, 17 files; its long runs have not finished

**The lanes lead, 20:00 UTC:** "YOU ARE THE FINISHER OF A NEW SET F. The owner said yes to its merge (Q555, on the decisions page)." Parts: row 21 (twelve), row 23 (two), row 24 (two), row 26 (one). "Audit three reads it whole." 20:14 UTC: the new cuts of rows 24 and 26, both used here.

**Base** `92c7fee40ce2` (the integrator's second joined set), tree `4332f4695177`. Full sha256, source and tree of every file are in each folder's README.

| Form | Folder | End tree |
| --- | --- | --- |
| On the base | `slice-patches/set-f/` | `c5d8cfa666c82f4617c0413d8f36a37b364a794c` |
| **After set B (set B goes first)** | `slice-patches/set-f-after-set-b/` | `fc6154ea2a12e7a815026b68c31bf9df79d3372d`, on set B's `e52967820af1` |

- **No code clash.** Two files clashed with the base in one ledger record each: 9 (`courseRigor.js.json`) and 13 (`studentRecoveryModel.js.json`). Both sides' rows are kept.
- **Where F meets B:** `TexasStandardsDashboard.jsx`, `StudentLearningProfileView.jsx`, `studentCaseReview.js`. The last two also in their ledger records, joined in the second folder. Rows 20 and 21 share no file.
- **Ran, first form:** ledger 0 from the base in one step; order test 14 of 14 after each file; rebuilt from the files to the same tree; no test title of the base is gone (titles written as plain words; titles built by a loop were not compared).
- **Ran, second form:** the same ledger and order test; 809 of 809 tests in 92 files.
- **Queued or running, first form:** near tests (472 files), two builds and first load, 15 browser jobs with `polish-screens`, two emulator suites. **No browser job is planned on the second form.**
- **Red on the base alone, by the lead's word, the integrator's to mend:** `answerKeyAnswersEveryQuestion`, `choiceBoxKeysAreOptions`.
- **Waits for the Chromebook day lane's word** on its new step `secureSaveRetry` on this base.

**Audit three on row 21, 18:53 UTC, in full:** "Row 21 on 3ddc815015ae, your twelve at 2396b85522: CONFIRMED, every tree yours, end tree d4c40b32c082, ledger 0 in one step, 342 of 342 tests with the new server package. Each patch has the lines I took before and applied without help, so nothing of the base's is lost. The browser jobs and the two emulator suites remain yours."

**Row 21's browser jobs on `d4c40b32c082`:** asked 12; 10 ran to the end and passed, no alarm. `polish-screens` was stopped by this lane part way, so it has no result, and `teacher-new-view` had not begun: both run on set F's end tree, with the emulator suites.

## 2026-12-25, 18:50 UTC: row 21 is cut again on the head of #1013, now twelve patches; the audit and the browser jobs are still to come

**NOT READY YET.** Base `3ddc815015ae15e78e2d525cc786ba8148faa0cb`, tree `5093e2820604` (the lanes lead, 18:40 UTC: "NEW BASE FOR EVERY CUT FROM NOW ON: the head of pull request #1013 ... until I write that it has merged"). By `git am`, in this order. **End tree `d4c40b32c0820ea8250b78d29b11b25db4a140ea`.** The bytes of the 18:16 table are for main `6542e0864870` and are replaced by these.

| # | Patch (`slice-patches/`) | sha256 | Tree after it | Owner's yes | To know |
| --- | --- | --- | --- | --- | --- |
| 1 | `TEST-CHECKS-TEN-LINES.patch` | `3806584ef64c9999de447dde646a9f31885c9d5d1eac190a9984d45e89b74dbe` | `c614687c9f7c` | Q389; O28's word | functions release, seven functions |
| 2 | `landing-looks/02-WHAT-SET-A-LEAVES.patch` | `f7133bfe51b7488ee294ba32d417d355b3a1c2d4fb01d560459ea70a67fd0249` | `b0faa0d5a36d` | polish group 4; Q347, row 401 |  |
| 3 | `TEST-CHECKS-HEADINGS.patch` | `0d4c75d9712395f36bfbb5f071eec7d1c9c427367ff1dbc245468f2a3a5ffd63` | `dff71cca7527` | O28; Q356 item 8 | only after 02; its records are keyed for the whole set, so its ledger is read from the base, not from the patch before |
| 4 | `landing-looks/03-HOME-CARD-OWN-RETESTS.patch` | `841462363ded76d50138fcb5ea11adc297226ec04b456e533578c3998a252be1` | `3ae74ccb4be2` | T12 | only after 02 |
| 5 | `STUDENT-ASSIGNMENTS-OPENS.patch` | `8e86b2601fce8178ed9a5ef834964424e79d9ddb58fba4ed649834bcef1e9482` | `2825e7d689b0` | Q347, row 407 |  |
| 6 | `FAILURE-NOTICES-NOT-READ.patch` | `095d1e32e6aff54958364ff89e266084d2be9ef747de201dbd99ba36c76414cb` | `fed5833ef3ea` | Q347, row 468 |  |
| 7 | `CASE-REVIEW-WORDS.patch` | `631e8b8000510eb100152cf1f31803d93d82e1eec8ee2c94b5669c069b4fc008` | `4f3fb1c6c571` | Q347, row 227 |  |
| 8 | `TEACHER-SCREEN-WORDS.patch` | `f6b9856681e4ee807a385b1c5737eddc032d042189e380d13d43a0823c216271` | `191e56af9f3e` | Q347, rows 4, 38, 319, 10, 42, 41, 151, 154, 158 | renames "Full JSON" |
| 9 | `NOT-ENOUGH-WORK-YET-WORDS.patch` | `56032660d91dcf2edc0ed0a18a695f5cd6954ddaf9dd3c35e6ef270ba6f6adbf` | `117f06546b08` | Q347, row 47; O25 |  |
| 10 | `GRADE-EXPORT-REASON-WORDS.patch` | `250579aa6363a02896f2ff7ac1d30989e00ea43b28b2e0993476604f517353cb` | `724148ba9ae2` | T13 |  |
| 11 | `PROCTOR-MONITOR-WORDS.patch` | `89d418f837d6ecac25e0e558bc602bc718c48ff222ef10803fc4e8515a174bf1` | `7432eb5a11cd` | T14 |  |
| 12 | `STUDENTS-INTRO-WORDS.patch` | `cf50b948af1831130cebdf577e82132322e1d71325ff3d1a2d0f4c3832fa3faf` | `d4c40b32c082` | Q347, row 155 | NEW in the set: it waited for #1003, which the base holds |

**What changed in the cut:** outside the ledger records, every added and removed line is the same as in the audited cut. Five of the base's files had moved beside ours (`TestCycleControls.jsx`, `LessonPreflightModal.jsx`, `TexasStandardsDashboard.jsx`, `TeacherSecureExamDashboard.jsx`, `ParentContactCenter.jsx`), and two tests (`standardsPageJourneys.mjs`, `teacherHomePathLine.test.mjs`); both sides are kept. Every record has its own reason, matched by key. Ten patches also apply alone on the base; 3 and 4 need 2.

| Check, on `d4c40b32c082` | Result |
| --- | --- |
| Ledger from the base over the set in one step; `switchLedger.test.mjs` | 0; 14 of 14 |
| Own tests, 33 files | 328 of 328; `studentsIntroWords` is red with the base's screen |
| Tests of every platform file that reads a changed file, 254 files | 2,814 of 2,814 |
| Lint, theme colours; builds and first-load budget, both trees | 0, 0; 0, 0 |
| First load by content, names held still, against the base | sign-in 0, student Home -4, teacher Home -1,881 bytes |
| Browser jobs (12) and two emulator suites | running |

**Server:** patch 1 only, `functions/shared/testCyclePreflight.mjs`, the seven functions named at 18:16. Functions first, then the site.

**It shares a file with these rows:** row 19 and row 7 (`StudentLearningProfileView.jsx`), row 18 (`TexasStandardsDashboard.jsx`, `studentCaseReview.js`). In the rehearsal the clash was in ledger records only, never in code.

### The landing rehearsal, on main `6542e0864870`: replaced by the five joined sets before its last checks

- **Order run:** 15, 2, 4, 11, 5, 6, 10, 1, 17, 12, 19, 20 (alone form), 21, 7, 8, 18, 9, 13, 14. No code conflict; after each row the ledger was 0 and the order test 14 of 14.
- **Ledger records clash, code does not:** row 20 (`AssignmentLibraryBase.jsx`, `teacherNext.css`), row 21 and row 7 (`StudentLearningProfileView.jsx`), row 18 (`TexasStandardsDashboard.jsx`, `studentCaseReview.js`), row 13 (`assignmentAnswerKeyLines.js`; and seven more worksheet records had to be keyed for the whole set).
- **CONFLICT, row 16, Gate Rider, with main's #1007, not with a row:** its patches 1, 2 and 3 do not apply. Reported to the lanes lead at once, with files and lines; nothing resolved here.
- **Not run:** the build, the first load and the browsers on the rehearsal's end tree. The join patches were cut for that main and are not delivered.

## 2026-12-25, 18:19 UTC: rows 376 and 569 are WITHDRAWN: other lanes hold them; the eleven are on the lead's READY ON MAIN list

**Lanes lead, 18:17 UTC:** the eleven are READY ON MAIN, row 21 of its board. "DROP BOTH NEW CLAIMS, they repeat held work": row 376 is the evidence lane's `TEKS-FILES-NAME-THE-CLASS-ON-SET-2` (`361a8cb4263b`), which adds the class's name; the student's name is put to the owner as NOT added, since the file leaves MathMaster. Row 569 is the coordinator walk lane's `STUDENT-RECORDS-IN-WORDS` (`7acdeef33bf1`).

- **`TEKS-FILES-NAME-THE-STUDENT` (`3f53e21072c7`): DO NOT USE.** The file is taken off this branch's folder (it stands in commit `847a0aac2`), its browser run is stopped with no result.
- **This lane's mistake:** it read NOBODY on the polish walk page and did not check the lead's board and the other lanes' branches. It checks all three before a claim from now on, and waits a moment for a collision before it builds.
- **Before anything on rows N1 and N3** for Readiness and Mastery: the teacher-view walk and the keyboard lane first.

## 2026-12-25, 18:19 UTC: rows 376 and 569 built, owner-gated; claimed first, both had NOBODY

`slice-patches/TEKS-FILES-NAME-THE-STUDENT.patch`, sha256 `3f53e21072c79fd3173ab0651627520effcebb04cdb1be5a91bf4306ef75e5e5`, on main `6542e0864870` alone, tree `4ebbbd9b81b9`. **OWNER-GATED:** "On Mastery, may the files that Export TEKS CSV and Export Matrix save also carry the student's name and the class's name?" Recommended: yes. It holds only students the teacher already sees there.

- **Row 376:** the first four columns are Student ID, Student, Class, Period. A name that begins like a formula is written as text. **Row 569:** "across 1 standard".
- **Ran:** ledger 0, own tests 4 of 4, 175 of 175 in the files that read either screen; red with main's code, without the formula guard, and with any class named. First load, `polish-screens` and `teacher-new-view` are running.
- **It meets the ready set in two ledger records** (`TEACHER-SCREEN-WORDS`), not in code: whichever lands second is cut again for its records.
- **Row 463 is read and left:** a teacher raises a score and Mastery keeps the old number. Which changes of a grade reach Mastery is grading code, and this lane has not proved the rule, so it writes no sentence about it.

## 2026-12-25, 18:16 UTC: READY ON MAIN: eleven patches, one set

Main `6542e086487e132ddb910dacb32ac95466f08306`, tree `bacb35f15be3`. All in `slice-patches/`, by `git am`, in this order. **End tree `537be17211b9891534e6d7e666aac17a1645984a`.** Audit three: TAKE on all eleven, on the same bytes.

| # | Patch | sha256 | Tree, alone | Owner's yes | To know |
| --- | --- | --- | --- | --- | --- |
| 1 | `TEST-CHECKS-TEN-LINES.patch` | `019aaf965bc1a4fffef9f2cd73db340e82f70a7f5dc9b2d0f9caef09a2720f86` | `73eb0a17356b` | Q389; O28's word | functions release, seven functions |
| 2 | `landing-looks/02-WHAT-SET-A-LEAVES.patch` | `a14ac3cb552d33f2853ee1e50d9376d1569153599044d6fe901cc2c6ef17874d` | `d2a8222cc0f0` | polish group 4; Q347, row 401 |  |
| 3 | `TEST-CHECKS-HEADINGS.patch` | `c57a3d9723f3736e2a34376cc23743c56b9df1265a6d05ea5bdf0bbbab06fbd7` | `on the two above` | O28; Q356 item 8 | with or after 02 |
| 4 | `landing-looks/03-HOME-CARD-OWN-RETESTS.patch` | `85a25395d65109001e0bb324bc0257dd6791863f46138d8e84407b1c7b895ead` | `on 02` | T12 | after 02 |
| 5 | `STUDENT-ASSIGNMENTS-OPENS.patch` | `7812a5ab86c8b95ed4607dc3acddcd82995f028777ef2a0e6170058a32336873` | `c1cb244f7bef` | Q347, row 407 |  |
| 6 | `FAILURE-NOTICES-NOT-READ.patch` | `e481299af518fad7c0af2e972879a63c0319c935de471703ff04923ce5b3a71c` | `78735bf5d614` | Q347, row 468 |  |
| 7 | `CASE-REVIEW-WORDS.patch` | `c8f761397e6ec7495be49fd195319c62bac19efbaa532326111e8e1270495ec9` | `376e31a084fd` | Q347, row 227 |  |
| 8 | `TEACHER-SCREEN-WORDS.patch` | `e12b1feb7d96cd1cd87b1620c25d19d3c36b5469ff13116ce55f6834e65c4204` | `1dcce1563ab8` | Q347, rows 4, 38, 319, 10, 42, 41, 151, 154, 158 | renames "Full JSON": the evidence lane's SET-2 test presses it |
| 9 | `NOT-ENOUGH-WORK-YET-WORDS.patch` | `2af1ef53893bb3150b55f32e58b3501a3d9c1eefc4ecf0576d909e29fe2f4747` | `2f078c61a987` | Q347, row 47; O25 |  |
| 10 | `GRADE-EXPORT-REASON-WORDS.patch` | `76bd91238ce4fdfe0c7a7c20b24f25b1a4a7d6b695d3879d28e10f7d939cc0f2` | `13e8e3585495` | T13 |  |
| 11 | `PROCTOR-MONITOR-WORDS.patch` | `92ca2c59c404293020611e2f3768e63f7762b9741d0a5afca95319b33305f3ad` | `76d83ae6e956` | T14 |  |

| Check | Tree | Result |
| --- | --- | --- |
| Apply, ledger from main over the whole set in one step, `switchLedger.test.mjs` | `537be17211b9`, main `6542e0864870` | 0; 14 of 14 |
| Own tests, all eleven | the same | 340 of 340 |
| Builds, first-load budget; first load by content, names held still | the same | 0, 0; sign-in 0, student Home -6, teacher Home -1,880 bytes |
| Tests of every platform file that reads a changed file | `ff5a2553539e`, main `ec2d0ec5700a` | 2,796 of 2,796 in 252 files |
| Lint, theme colours | the same | 0, 0 |
| Browser jobs, rig `308fa23a5`, alarm proved, no alarm: asked 9, ran 9, passed 9 | the same | `polish-screens`, `teacher`, `teacher-new-view`, `teacher-case-review`, `teams-family-emails`, `browser-accessibility-new-teacher-view`, `pass3-secure-screens`, `pass3-test-cycle-lifecycle`, `pass3-test-cycle-rich-tools` |
| Emulator suites | the same | `test:challenge-finish` 754 of 754; `test:callable-isolation:emulator` 5 of 5 |
| `browser-accessibility-ratchet`, `browser-teacher-a11y-sweep` 1 to 3 | `c48be18962be`, main `bbd2fce5a9fd`, nine of the eleven | 4 of 4 |

**Between the two mains is only #1007** (59 files, a new tool behind its switch); it shares one file with this set, `vite.config.js`, in another place. The 236 tests that read that file or the kinds of question pass on the end tree. **Not run:** the browser jobs on `6542e0864870`, the whole platform suite, the other 36 emulator suites.

**Server:** only patch 1, `functions/shared/testCyclePreflight.mjs`: `preflightTestCycleAssignment`, `preflightTestCycleCandidate`, `assignTestCycleSessions`, `attachTestCycleContract`, `runTestCycleBulkAction`, `publishAssignmentToClassrooms`, `publishAssignmentToClassroom`. Release the functions first, then the site.

## 2026-12-25, 16:25 UTC: the owner said yes to the last three; all eleven apply on main `ec2d0ec5700a`

**Owner's answers, 16:22 UTC, group 13** (the lanes lead's board): **T12** Home's Grading card counts own retests (`03-HOME-CARD-OWN-RETESTS`); **T13** Grade Export "No final grade yet" and "This grade needs your review" (`GRADE-EXPORT-REASON-WORDS`, row 197); **T14** the line over the live monitor, with "to a timed one" (`PROCTOR-MONITOR-WORDS`, row 195). Each patch shows exactly its line. **Nothing of this lane is owner-gated any more;** the words "OWNER-GATED" in three notes are from before the answers.

**Main is `ec2d0ec5700ad47fd8972fba3ffc81d9eded20b2`** (#1006, three files, none of this lane's). All eleven patches apply with the same sha256; ledger 0 each. The end tree with all eleven: `ff5a2553539e`, ledger 0 in one step, 340 own tests pass. **The browser list starts again on it;** the one before had only begun and counts for nothing. On `c1800e1ff8af`, the same ten patches on `bbd2fce5a9fd`: 2,783 of 2,783 tests of the 248 files that read a changed file.

## 2026-12-25, 16:22 UTC: audit three: all ten stand

**Audit three, 16:22 UTC, in full:** "main bbd2fce5a9fd: all ten stand; table at the top of my page. "Question pattern" is no more than each check tests, and truer than "kind of question". The edited browser checks: new copies pass, main's copies are red only at the words, and my breaks turn the new ones red. HOME-CARD-OWN-RETESTS 85a25395d651: TAKE once the owner says yes. GRADE-EXPORT-REASON-WORDS waits for him too. Two things: the evidence lane's SET-2 test presses "Full JSON"; whichever of you lands second changes that word. HEADINGS must land with WHAT-SET-A-LEAVES. Still yours: the CI jobs."

- **For the integrator:** `TEACHER-SCREEN-WORDS` renames the button "Full JSON" to "Export everything"; the evidence lane's SET-2 has a test that presses it. Whichever lands second changes that word.
- **`TEST-CHECKS-HEADINGS` lands with or after `02-WHAT-SET-A-LEAVES`.**

## 2026-12-25, 16:12 UTC: the owner answered: row 147 is cut again with his words, both parts

**The owner's answers, 25 December, in the lanes lead's chat** (`docs/handoffs/lanes-lead.md` on `claude/lanes-lead`): group 2, 16:00 UTC, yes to **O28** (the four sentences) and **O25** (the few bytes of "Not enough work yet"); 16:06 UTC, O28's one word: **"question pattern"**.

| Patch | sha256 | Tree on main `bbd2fce5a9fd` | Owner's yes |
| --- | --- | --- | --- |
| `TEST-CHECKS-TEN-LINES.patch` | `019aaf965bc1a4fffef9f2cd73db340e82f70a7f5dc9b2d0f9caef09a2720f86` | `4e683c4cb3ef` | Q389, and O28's word |
| `TEST-CHECKS-HEADINGS.patch`, on the ten lines and `02-WHAT-SET-A-LEAVES` | `c57a3d9723f3736e2a34376cc23743c56b9df1265a6d05ea5bdf0bbbab06fbd7` | `bdb8ed575f0c` | O28; Q356 item 8 |

- **The three lines:** 1, "Each part of the Test has enough question patterns"; 6, "Each part has a spare question pattern, or one that makes new versions"; 7, "MathMaster can grade every question pattern in the Test's plan". The other lines are as they were.
- **DO NOT USE:** `2c47f15292cf` (the ten lines with "kind of question") and `06d02918a318` (the headings marked as not answered).
- **O25, one number differs from the digest's line:** it said 5 bytes for students and 8 for teachers; on this main the patch alone adds 6 and 6. With this lane's other patches both Homes get smaller.
- **The end tree is now** `c1800e1ff8af`: all ten patches, ledger 0 from main in one step, 338 own tests pass. On the end tree before it, `c48be18962be`: 2,225 of 2,225 tests of the 190 files that read a changed file; `browser-accessibility-ratchet` and the teacher sweep are finishing. The other browser jobs, `polish-screens` first among them, run on `c1800e1ff8af`.
- **Still owner-gated:** `03-HOME-CARD-OWN-RETESTS`, `GRADE-EXPORT-REASON-WORDS` (row 197), and row 195 (not cut). Sent to the lead as questions.

## 2026-12-25, 15:46 UTC: everything recut on main `bbd2fce5a9fd`

**Work order, lanes lead, 15:40 UTC 25 Dec:** the lanes are open; the base is main's tip; claims no longer wait; owner-gated work is built and marked; READY needs a cut on the tip, the audit's word on it, CI's `polish-screens` on the end tree, and the ledger over the whole set in one step. This lane: "row 147's ten lines, then the screen-looks leftover".

Main `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`, tree `6af0a9685736`. For each: ledger 0, `switchLedger.test.mjs` 14 of 14, own tests pass, red on main's code.

| Patch | sha256 | Tree on main | Owner's yes | This cut | First load: sign-in / student / teacher |
| --- | --- | --- | --- | --- | --- |
| `TEST-CHECKS-TEN-LINES.patch` | `2c47f15292cf9d955c4de081cf1f80341298ec5aed3b62ae86ab8a6244e42be3` | `7191903b0c3d` | Q389 | unchanged bytes; TAKE of 24 December | 0 / 0 / 0 |
| `landing-looks/02-WHAT-SET-A-LEAVES.patch` | `a14ac3cb552d33f2853ee1e50d9376d1569153599044d6fe901cc2c6ef17874d` | `b2c5e220806a` | fold: polish group 4; retests: Q347, row 401 | recut: one ledger record and context | 0 / -12 / -1,895 |
| `landing-looks/03-HOME-CARD-OWN-RETESTS.patch` | `85a25395d65109001e0bb324bc0257dd6791863f46138d8e84407b1c7b895ead` | `bc4909c2c10c` | **OWNER-GATED**: "May Home's Grading card count your own retests when another teacher's Test is refused?" | new; goes on 02 | with 02: 0 / -12 / -1,886 |
| `STUDENT-ASSIGNMENTS-OPENS.patch` | `7812a5ab86c8b95ed4607dc3acddcd82995f028777ef2a0e6170058a32336873` | `66af1985389a` | Q347, row 407 | unchanged bytes | 0 / 0 / 0 |
| `FAILURE-NOTICES-NOT-READ.patch` | `e481299af518fad7c0af2e972879a63c0319c935de471703ff04923ce5b3a71c` | `234805a6102e` | Q347, row 468 | recut: joined with the new heading level | 0 / 0 / 0 |
| `CASE-REVIEW-WORDS.patch` | `c8f761397e6ec7495be49fd195319c62bac19efbaa532326111e8e1270495ec9` | `43c998c8cf20` | Q347, row 227 | recut: context and records | 0 / 0 / 0 |
| `TEACHER-SCREEN-WORDS.patch` | `e12b1feb7d96cd1cd87b1620c25d19d3c36b5469ff13116ce55f6834e65c4204` | `b8472268f972` | Q347, rows 4, 38, 319, 10, 42, 41, 151, 154, 158 | new cut of six word patches in one | 0 / 0 / 0 |
| `NOT-ENOUGH-WORK-YET-WORDS.patch` | `2af1ef53893bb3150b55f32e58b3501a3d9c1eefc4ecf0576d909e29fe2f4747` | `fcf7bafbf8b9` | Q347, row 47; **OWNER-GATED on O25**: +6 bytes on both Homes from the longer words | recut; two of main's checks changed | 0 / +6 / +6 |
| `GRADE-EXPORT-REASON-WORDS.patch` | `76bd91238ce4fdfe0c7a7c20b24f25b1a4a7d6b695d3879d28e10f7d939cc0f2` | `48ac32c77641` | **OWNER-GATED**, row 197: "May a held grade say why in words, not in a code?" | recut: records only | 0 / 0 / 0 |
| `TEST-CHECKS-HEADINGS-OWNER-GATED.patch` | `06d02918a318f004edb3072679a831b30093984b4f7e893196d56c73af5f4d3a` | `029c60679718` | **OWNER-GATED**, O28 | new; goes on the ten lines and 02 | not measured |

**The end tree** is the first nine, in this order, except `GRADE-EXPORT-OPEN-GRADES-NAMES` (meets the line above it): `c48be18962be`, ledger 0 from main in one step, 301 own tests pass, first load 0 / -6 / -1,880. The headings patch is not in it.

**Checks of main's that name words and change with them,** each named in its patch's note, each as strict: `standardsPageJourneys.mjs`, `inspectorSaysWhoGradedJourneys.mjs`, `responseInspectorJourneys.mjs`, `accessibilityTeacherScreens.mjs`, `teacherScreensA11ySweep.mjs`, `teksScreenControls.test.mjs` (the six word patches); `teacherHomePathLine.test.mjs`, `homeBadgeSaysOnlyWhatIsKnownJourneys.mjs` (row 47); `secureResults.mjs`, `testCycleAuthoringPreflight.test.mjs`, `testCycleTeacherActionsPanel.test.mjs` (the headings).

**Closed, main has them:** RESPONSE-HISTORY-TIMES, GRADE-EXPORT-NEEDS-REVIEW-WORDS and ten of the thirteen screen looks. **Waits for #1003,** which changes the same file: STUDENTS-INTRO-WORDS (`StudentsRoster.jsx`). **Waits for the owner:** PROCTOR-MONITOR-WORDS, row 195. **Left, old view only:** ACTION-CENTER-WORDS.

**Claims** (checked against the open pull requests and main): Home's Grading card (`retestRead.js`); the six word patches in one.

**Running on the end tree,** rig `308fa23a5`: the platform tests that read a changed file; thirteen browser jobs, `polish-screens` first; then `test:challenge-finish` and `test:callable-isolation:emulator`.

## 2026-12-24, 16:18 UTC: both patches: every ordered check passes on the firm base

Firm base `0ebb7031917e`, tree `62ee00308b54`. Rig `ea9fbd901`, its alarm proved before each run, no alarm since, every command's last column 0.

| | Row 147, the ten lines | What set A leaves |
| --- | --- | --- |
| File | `slice-patches/TEST-CHECKS-TEN-LINES.patch` | `slice-patches/landing-looks/02-WHAT-SET-A-LEAVES.patch` |
| sha256 | `2c47f15292cf9d955c4de081cf1f80341298ec5aed3b62ae86ab8a6244e42be3` | `4742643ce7ab0498f5772e0c901b199359a95258ecc6678caf8c98a7b82e4ecd` |
| Tree | `c30e6e8f7afe` | `251cd946ba07` |
| Audit three | TAKE | TAKE, once the owner says yes to its two parts |
| Owner's yes | Q389 | the fold: polish group 4; the retests: Q347 by row number, the lead rules whether that is enough |
| Ledger; order test; own tests | 0; 14 of 14; 20 of 20 | 0; 14 of 14; 40 of 40, and 518 of 518 related |
| Emulator suites | `test:challenge-finish` 754 of 754; `test:callable-isolation:emulator` 5 of 5, tree read after each | none: no server file changes |
| Browser jobs, asked / ran / passed | 2 / 2 / 2: `pass3-test-cycle-rich-tools`, `pass3-test-cycle-lifecycle` | 3 / 3 / 3: `teacher`, `teacher-new-view`, `browser-accessibility-new-teacher-view` |
| First load, names held still | 0, 0, 0 | sign-in 0, student Home +2 (compression, no content), teacher Home -1,893 |
| Builds and budget | exit 0 | exit 0 |
| Server functions | the seven, functions release | none |
| Not before | the integrator compares the ten lines with the text put to the owner | the ruling on Q347 |

**Not run on either:** the whole platform suite and the other 36 emulator suites, by order. CI on the pull request decides.

**From the lanes lead, 16:01 UTC, the owner's word on usage:** at most one digest an hour, fifteen lines, at about ten minutes before the hour; sent at once only for a fault, a question only the owner can answer, or work ready to merge; nothing new without a claim; no full suite; patches are not checked on main `d459c897bad7` unless asked by name. **This lane is stopped after this entry** and writes nothing until the lead writes.

## 2026-12-24, 15:19 UTC: row 147's emulator suites started again: this lane's own fault

While `test:challenge-finish` ran on row 147's ten lines, this lane switched the same checkout to its other patch to repeat a build. The suite would have read files of both. It was stopped before it gave a result, counts for nothing, and runs again from the start on tree `c30e6e8f7afe`; from now on the tree is written beside each result after the run. Nothing else used that checkout then.

## 2026-12-24, 15:18 UTC: the 2 bytes on student Home are the compressor's, not content; the owner's yes for each part

**Asked by the lanes lead, 15:18 UTC.** `02-WHAT-SET-A-LEAVES` (`4742643ce7ab`) against the firm base, both built with the same fixed commit and time.

| First-load file that differs | Raw | Compressed, names held still | What differs |
| --- | --- | --- | --- |
| `App` | 298,670 to 298,628 (-42) | 92,656 to 92,657 (+1) | Its list of files that may load later is **one name shorter**: `testCycleService` is gone |
| `studentScreenPrefetch` | 40,021 to 40,021 (0) | 9,423 to 9,424 (+1) | The same 388 names; three stand in another order |

- **With that list and its index numbers taken out, both files are identical, byte for byte,** and compress to the same size (89,873 and 4,360).
- **No name was added and no code.** A student's first load gets 42 bytes less text; the shorter list compresses one byte worse, twice.
- **`npm run build` exit 0; `node scripts/check-first-load-budget.mjs` exit 0,** "within baseline": sign-in 134.1 KB in 19 files, student Home 691.0 KB in 193, teacher Home 802.4 KB in 234 (firm base: 804.2 KB in 235).

**The owner's yes, by part:**

| Part | Decision |
| --- | --- |
| The fold of a Test's passed checks (row 147, the look) | "Yes to polish 1-5 and 7-9", 23 December: `owner-polish-yes-2026-12-23.md` line 67, group 4, `a0b95c2dde23` |
| A teacher's own retests (part of row 401) | Q347, 24 December: `owner-polish-eight-groups.md` line 88 names row 401, and line 123 says it is mended in part. The page does not describe this half in words |

## 2026-12-24, 15:18 UTC: audit three takes `02-WHAT-SET-A-LEAVES`

**Audit three, 15:17 UTC, in full:** "02-WHAT-SET-A-LEAVES 4742643ce7ab is TAKE once the owner says yes, tree 251cd946ba07 the same as yours. The join with #960 is right, and I saw the fold in both views in three states. Your two refusals are the right two. The five records' reasons are right. Two things for your note, not conditions: a Test given to classes of two teachers is refused to both, so its retests stay missing; and first load of student Home is +2 bytes (teacher Home -1,893)."

- **The owner's yes, as this lane has it recorded:** the fold, group 4 of the polish page (23 December); row 401, Q347. The lead is asked to confirm that Q347 covers the half that is kept.
- **Left as it is, and not mended by this patch:** a Test given to classes of two teachers is refused to both. Its retests stay missing from To review, and nothing on that screen says so.
- **Student Home +2 bytes** compressed, names held still; its raw size is 42 bytes smaller. Both points go into the patch's note if it is ever cut again; the file is not changed for them.

## 2026-12-24, 15:14 UTC: PROVED on the firm base alone: in the new view, Mastery's chosen tab is not marked and Submit on Tests is not red

**Asked by the lanes lead, 15:12 UTC, before set A lands.** The firm base commit `0ebb7031917e`, tree `62ee00308b54`, with no patch of this lane; `slice-patches/landing-looks/teacherNextButtonsJourneys.mjs`; the made-up test school from a local development server, not a production build; no network (three outside hosts, two of them real Firebase ones, refused first); CI's fonts; opened from the menu of each view.

| | 1366 by 768, new view | 390 by 844, new view | Classic view, both sizes | Total |
| --- | --- | --- | --- | --- |
| **Firm base alone** | Mastery FAILS, Tests FAILS | Mastery FAILS, Tests FAILS | 4 pass | **4 of 8 fail**, exit 1 |
| **With the three lines mended, in scratch** | both pass | both pass | 4 pass | **0 of 8 fail**, exit 0 |

- **Mastery:** the chosen tab and the others are drawn in the same three colours, so nothing shows which of the six views is open. On main before set A it is marked (this lane's run of 24 December, 02:50 UTC, on `498674247c56`): **set A takes that mark away in the new view.**
- **Tests:** Submit, which ends a student's test, is drawn like "+5 min" beside it. It was so before set A too; set A mends it in the classic view only.
- **The cure tried:** `src/components/teacher/next/teacherNext.css` 439, 440 and 441, `:not([class*='tw-'])` after `button`, after `select` and after `input[type='number']`. The file is the integrator's; nothing of it is in any patch here.

Pictures, new view, 1366 wide, in `slice-patches/pictures/`: `new-view-mastery-firm-base-alone.png`, `new-view-tests-firm-base-alone.png`, and the same two with `-firm-base-three-lines-mended`.

**First load on the firm base, names held still:** `02-WHAT-SET-A-LEAVES`: sign-in 0, student Home +2, teacher Home -1,893 bytes. Row 147's ten lines: 0, 0, 0. Builds and budget exit 0.

## 2026-12-24, 15:12 UTC: the set against set A, line by line; the ten lines seen on both screens on the firm base

**Asked by the lead, 15:08 UTC, before a cut;** the cut had been made some minutes before the message was read. Set A is `A-FILES-1-TO-4.patch`, sha256 `52e2d22c9925` by the lead's word; compared was the firm base, which holds it. Each piece this lane's set adds or takes out was looked for there, 95 pieces in the eight shared screens: all found.

| Of the thirteen patches | In the firm base |
| --- | --- |
| TEKS-ROW-4-BOTH, TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO, STUDENTS-LIST-READS-CLEAR, ANALYTICS-FITS-THE-CLASS, GRADES-DETAILS-QUESTION-TEXT, ACTION-CENTER-TABLE, ACTION-CENTER-NAMES-THE-LESSON, ACTION-CENTER-EMPTY-WORDS, PARENT-CONTACTS-FORM, SECURE-EXAMS-BUTTONS | **Whole** in product code. Of TEKS-ROW-4-BOTH one stricter check in a test was missing |
| none | in part |
| ACTION-CENTER-STILL-CHECKING (401), TEST-CHECKS-FOLD (147), TEKS-PATHWAY-TEST (a test) | **Not at all** |

`02-WHAT-SET-A-LEAVES.patch` holds what is in the last row, less the old-view part of 401, and the one stricter check. Nothing in it is in the firm base.

**The ten lines under today's headings,** firm base with A, tree `c30e6e8f7afe`: a local build of the made-up test school, no network, 1366 by 768, opened from the menu of each view, eight of eight pages, no sideways scroll, classic and new the same. In scratch only, the school is made to answer from the real check code.

| Picture | Screen |
| --- | --- |
| `slice-patches/pictures/ten-lines-1-tests-new-view.png` | Grading, Tests, a good plan |
| `slice-patches/pictures/ten-lines-2-before-publishing-new-view.png` | Review assignment, a good plan |
| `slice-patches/pictures/ten-lines-3-before-publishing-one-crossed-new-view.png` | Review assignment, a kind of question the bank does not hold |

**Corrected: this lane said today's headings "stay true" over the new lines. On the second screen that is not always so.** "Test Cycle server preflight passed" can stand over a crossed line, as in the third picture, because that line does not hold the Test back. Main does the same today over its own line; patch A neither causes nor mends it. It is what B's heading is for.

## 2026-12-24, 15:11 UTC: on the firm base: set A already has most of this lane's work; the rest is one small cut

**Firm base, lanes lead, 15:03 UTC:** commit `0ebb7031917ed283e6f5aa3ebf93d7661b2333ce`, tree `62ee00308b54`, main `0949942742b6` with polish set A on top. Not main, and no CI run on it is known. This lane is named for two things: row 147 patch A (apply check) and the screen looks without rows 169, 379 and the old-view part of 401.

**Row 147, A: applies with the same sha256** `2c47f15292cf`, tree `c30e6e8f7afe`, ledger 0, order test and own tests pass.

**The landing set, row by row, against the firm base:**

| Row | In set A? |
| --- | --- |
| 4 and 372, 38, 42, 47 and 155, 150, 154, 158 | **Already there.** Their product lines are the same, or main has moved on in the same place |
| 169, 379 (old view only) | Already there too, through set A |
| 147, the passed checks fold into one line | Not there |
| 401, a teacher's own retests | Not there |
| Two tests: the pathway test, and the check that no style makes the TEKS buttons too small | Not there |

**Cut once: `slice-patches/landing-looks/02-WHAT-SET-A-LEAVES.patch`**, sha256 `4742643ce7ab0498f5772e0c901b199359a95258ecc6678caf8c98a7b82e4ecd`, on the firm base alone, tree `251cd946ba07a4e3c7a4d0667c2c60bfa944d206`. With A on it: `5a357975b3d2`, ledger 0.

- **Product files:** `TestCycleControls.jsx`; `teacherKit.js`; new, `testRecordsRead.js`.
- **The fold:** as audited, joined with #960's "on hold" words. A Test on hold is blocked, so its list stays open.
- **A teacher's own retests:** a Test the server refuses gives no rows and leaves the others alone; every other error is still an error. New test, `toReviewOwnRetests.test.mjs`, by To review's own rule.
- **Ran:** ledger 0, order test 14 of 14, its four test files 40 of 40, 518 tests of 53 files that name what it touches. Red with main's code and with six planted faults. No server function changes.
- **Owner's yes:** the fold, group 4; the retests, Q347 (row 401).

**The same fault remains in one place of the new view, the integrator's file, not touched:** `src/platform/teacher/nextView/retestRead.js:22-25`. Home's Grading card asks the same question, and one refused Test makes the whole read fail.

**`teacherNext.css:439-441` now matters to the firm base itself.** Set A brings the product's button classes to TEKS & Mastery and Tests, and the three lines are as they were. By the code, and by this lane's earlier run of the same change, in the new view the chosen tab is then not marked and Submit is not red. Not opened on the firm base.

**The other patches on the firm base:**

| Patch | Result |
| --- | --- |
| STUDENT-ASSIGNMENTS-OPENS `7812a5ab86c8` | applies, tree `b6caf6c5a068` |
| NOT-ENOUGH-WORK-YET-WORDS `0cfa2335fc70` | applies, tree `e3f85838d53e` |
| CASE-REVIEW-WORDS `f07ff2f95263` | applies, tree `246430af3c4b` |
| GRADE-EXPORT-OPEN-GRADES-NAMES `5d2b48a6a66c` | applies, tree `d6588013a6a9` |
| RESPONSE-HISTORY-TIMES `991bfbd534cf` | **already in set A: closed** |
| GRADE-EXPORT-NEEDS-REVIEW-WORDS `04d7f9cd05b4` | **set A mends the same fault in other words: closed** |
| FAILURE-NOTICES-NOT-READ `092fae713174` | needs a new cut: `TeamsFailureNotices.jsx`, the same headings, and its record. Not cut |
| GRADE-EXPORT-REASON-WORDS `d1e626d9b1e3` | needs a new cut: only the record of `GradeTransferCenter.jsx`. Not cut |

**Running, only what proves the two patches:** one picture of each screen and view; builds and first load; for A, the emulator suites `test:challenge-finish` and `test:callable-isolation:emulator` and the two Test Cycle browser jobs; for the cut, `teacher`, `teacher-new-view` and `browser-accessibility-new-teacher-view`. **Not run:** the whole platform suite and the other 36 emulator suites, on either.

## 2026-12-24, 14:50 UTC: STOPPED until the lead says the base is firm; what is done then

**Lanes lead, 14:50 UTC, in full:** "At the firm base: the set WITHOUT rows 169, 379 and the old-view part of 401, KEEPING the half of 401 that stops a refused shared Test from hiding a teacher's own retests in To review (it reaches the new view), tested by itself. That is by the owner's rule 1. Do not cut it now; when I tell you the base is firm, cut once, send it to audit three as a new read, and run once. Until then you are stopped."

**When the lead says so, in this order:**

1. Cut the landing set again without rows 169 and 379 and the old-view part of 401. Keep the read of a teacher's own retests, with a test of its own, red without it. It is a new read for audit three. `8b30c9c8d812` is then "do not use".
2. Row 147's ten lines, `2c47f15292cf`: once the lead says its claim is answered, try it there; cut again only if it does not apply.
3. Run each once on the exact cut. The set: suite, plain checks, first load, its browser jobs. The ten lines: the same with its four browser jobs, the 38 emulator suites and one picture of each screen.
4. The set still lands only after `teacherNext.css:439-441`.

**Written down and left, old view only:** rows 169, 379, the old-view part of 401, and the Action Center's words. The set `8b30c9c8d812` keeps the work if it is ever wanted.

## 2026-12-24, 14:50 UTC: the browser jobs are stopped at 10 of 22; nothing of this lane runs

**Lanes lead, 14:48 UTC, in full:** "(a) Yes: 1, 2 and 3 count as work I ordered; they are on my board as claims and I have asked the integrator to place them in the landing order. (b) Yes: their full runs wait for the firm base. Stop the 22 jobs now and report the count where it stood. Start nothing. Row 147 patch B and the eight word patches: not started, no claim yet; leave them. The old-view-only rows (169, 379, most of 401) are written down and left: say in one line whether the landing set can be cut without them at the firm base."

- **The count, landing set `d469bdde3d20` on `45f9341d7e24`, rig `ea9fbd901`: 10 of 22 jobs ran and passed, 0 failed, no alarm.** The eleventh, `browser-focus-not-obscured`, was cut off and counts for nothing. The other 11 never started.
  - Passed: `browser-accessibility-ratchet`, `-contrast-and-targets`, `-contrast-dark`, `-keyboard-and-names`; `browser-teacher-large-text` 1, 2, 3; `browser-teacher-a11y-sweep` 1, 2, 3.
- **The set can be cut without rows 169, 379 and 401.** Tried in scratch on `0949942742b6`, not a cut: their files taken out, the rest applies as it is, ledger 0, the other rows' tests pass. **What is lost with row 401:** one half of it reaches the new view too, a shared Test that is refused no longer hides a teacher's own retests in To review.

## 2026-12-24, 14:49 UTC: the five rules, the order on this lane's runs, and each patch by view

**The five rules** (the lead's note of 14:46 UTC, now here; the integrator's, on the owner's direction): (1) polish goes to the new teacher view and the new student view; a fault only on a screen they replace is written down and left, unless it is wrong marking, lost work or a privacy fault; (2) one owner per row, checked on the polish walk page and the open pull requests before building; (3) one lane builds the next base tree, the others only check that their cuts apply; (4) no cut for a base not called firm: the firm base is main after polish set A with #993 in, tree `62ee00308b54`; (5) no full run for work not on the priority list. On a main move: only the cheap check, only for audited patches that wait, and no new cut.

**Order to this lane, lanes lead, 14:46 UTC, in full:** "by the owner's rules 4 and 5. Let the browser job under way finish, then STOP the rest of the landing set's 22 jobs on 45f9341d7e24 (an old main) and do NOT start patch A's suite, 38 emulator suites or browser jobs yet: I have posted A as a claim (line 2/3, functions/shared/testCyclePreflight.mjs) and start it when the integrator has answered, on the firm base. No new cut meanwhile. Report: for each of your patches, new view, old view, or both."

**Done:** the job under way, `browser-focus-not-obscured`, finishes and the queue stops there by itself: 11 of the 22 will have run, the other 11 not. Nothing starts after it.

| Patch | View | How that is known |
| --- | --- | --- |
| Landing set: rows 4, 38, 42, 47, 150, 155, 158, 147's fold | both | opened in both, 1366 by 768. Rows 4 and 150 are right in the new view only with `teacherNext.css:439-441` |
| Landing set: row 154 (Readiness) | both | the code; not driven in the new view |
| Landing set: rows 169, 379 (Action Center's table and empty sentence) | **old only** | opened; the new view has To review |
| Landing set: row 401 | **old only for what is shown**; the read behind it serves both | the code |
| Row 147, A | both | the earlier cut's same lines, opened in both |
| STUDENT-ASSIGNMENTS-OPENS, 407 | both | opened in both |
| FAILURE-NOTICES-NOT-READ, 468 | both; the new view gives it a tab of its own | the code |
| RESPONSE-HISTORY-TIMES, 97 | both | the code |
| NOT-ENOUGH-WORK-YET-WORDS, 47 | both | the code |
| CASE-REVIEW-WORDS, 227 | both | the code |
| GRADE-EXPORT-REASON-WORDS, -OPEN-GRADES-NAMES, -NEEDS-REVIEW-WORDS | both | the code: one component serves both views |
| Not started: ACTION-CENTER-WORDS | **old only: written down and left** (rule 1) | the code |
| Not started: the other word patches, row 147 B, row 195 | both | the code; each needs a claim first |

## 2026-12-24, 14:46 UTC: this lane's work against the priority list; the runs not yet started are stopped

**Rules 6 and 7, lanes lead, 14:45 UTC, carrying the owner's instruction:** "(6) BEFORE YOU BUILD ANYTHING NEW, send me a CLAIM in one message: what you will build, which line of the priority list it serves [...], and which files you will change. [...] Do not start the build until I tell you the claim is posted. Work I have already ordered today by name counts as claimed by me; tell me its files if you have not." "(7) A LANE WITH NOTHING ON LINES 1 TO 3 STOPS AND SAYS SO. It does not look for other work." The five rules of 14:46 have not reached this lane; the lead is told.

**No patch of this lane is on the list by name.** Read at `docs/handoffs/priority-list.md`, updated 14:40 UTC.

| Work | Views | Line | State |
| --- | --- | --- | --- |
| Landing set `8b30c9c8d812` | Both, but the Action Center's table (rows 169, 379, most of 401) is in the classic view only | 2, for the rest | Audited. 22 browser jobs on `45f9341d7e24` under way |
| Row 147, A, `2c47f15292cf` | Both | 2 | Audited. No full run started |
| Rows 407, 468, 97, 47, 227 and three grade export patches | Both by the code; 407 seen in both, the others not driven in the new view | 2 | Cut; the audits are in earlier entries, and the last cuts of two grade export patches (`d1e626d9b1e3`, `5d2b48a6a66c`) have none found there; nothing running |
| Row 147, B, and the eight word patches still to be cut together | | none claimed | **Not started. Will not start without a claim** |

**Stopped, 14:50 UTC, before it began:** builds, first load, plain checks and platform suites of both patches, seven browser jobs, 38 emulator suites. Why: the list says no full run for work not on it, and that a firm base is main after polish set A, which main is not yet.

**Left running:** the landing set's 22 browser jobs on `45f9341d7e24`; nothing is queued after them.

**Compared with 21 open pull requests, file by file:** none mends the same fault. Shared files: #982 to #985 (`teacherKit.js`, `StudentPerformanceBadge.jsx`; #984 and #985 also `StudentsRoster.jsx`), #974 (`TestCycleControls.jsx`, `TeacherSecureExamDashboard.jsx`), #960 (`TestCycleControls.jsx`), #971 (`TexasStandardsDashboard.jsx`), #935 on hold (`StudentResponseInspector.jsx`).

## 2026-12-24, 14:43 UTC: main is `0949942742b6`; every patch applies with the same sha256

Read from the remote: main `0949942742b644b9d49d8a0f545cdcea1683df93` (#990, #991, #992 and #993 on `8397800f19fe`). Whether its CI is green this lane has not been told. No product or test file of these patches is among the 43 changed. **No new cut is needed.** Each alone, ledger 0, order test and own tests pass:

| Patch | sha256 | Tree |
| --- | --- | --- |
| Landing set, `01-SCREEN-LOOKS` | `8b30c9c8d812` | `7f4a60067765` |
| Row 147, A, `TEST-CHECKS-TEN-LINES` | `2c47f15292cf` | `1a97b55f5c17` |
| STUDENT-ASSIGNMENTS-OPENS | `7812a5ab86c8` | `37db408fc552` |
| FAILURE-NOTICES-NOT-READ | `092fae713174` | `4f933fe04815` |
| RESPONSE-HISTORY-TIMES | `991bfbd534cf` | `a9800b40478a` |
| NOT-ENOUGH-WORK-YET-WORDS | `0cfa2335fc70` | `8b026c4218f8` |
| CASE-REVIEW-WORDS | `f07ff2f95263` | `1fb09e3d5236` |
| GRADE-EXPORT-REASON-WORDS | `d1e626d9b1e3` | `23957376e634` |
| GRADE-EXPORT-OPEN-GRADES-NAMES | `5d2b48a6a66c` | `9cc98c90bb7b` |
| GRADE-EXPORT-NEEDS-REVIEW-WORDS | `04d7f9cd05b4` | `64a9106826ce` |

The landing set with A on it: `be12725aa0aa`; with the first five on it: `0`. Ledger 0 and their tests pass.

**Runs.** The landing set's 22 browser jobs on `45f9341d7e24`: 8 passed, 0 failed, the ninth under way (14:39 UTC). The runs of both patches that had not started take whatever main is newest when they start, once, and say which.

## 2026-12-24, 13:40 UTC: audit three takes row 147's ten lines

**Audit three, 13:40 UTC, in full:** "TEST-CHECKS-TEN-LINES 2c47f15292cf is TAKE, tree 74ef37a7cfbe the same as yours. Your four points: the words are my table's to the letter; only Q389 is named as an approval, in the records and the test comment; the note is true of the headings; the test is my earlier reading without the two that belong to patch B. The edited emulator test passes here, 8 of 8. The landing set 8b30c9c8d812 was CONFIRMED at 13:27. The platform suite and browser jobs are yours."

**Before A merges:** its runs, and the integrator's comparison of the ten lines with the text put to the owner.

## 2026-12-24, 13:23 UTC: audit three confirms the landing set on `8397800f19fe`

**Audit three, 13:23 UTC, in full:** "the landing set 8b30c9c8d812 on 8397800f19fe is CONFIRMED, tree 8c29d734ec32. I compared all 50 records with 2fa89781c472, the cut I first took: file, box and reason the same, two under a new key because their line is new. Thank you for finding the wrong reason in row 147; I should have, and my confirmation of 8e60c3ccabf3 is void. I hold my reading until it is cut again."

Row 147's patch A (`2c47f15292cf`) went to audit three at 13:20 UTC and waits for its verdict. The landing set still waits for its runs on this cut and for `teacherNext.css:439-441`.

## 2026-12-24, 13:22 UTC: row 147, patch A: the ten lines, for the integrator to compare with the text put to the owner

**Before A merges, the integrator compares these with the text the owner was shown for Q389** (lanes lead, 13:21 UTC: no page the lead can read quotes the ten). `TEST-CHECKS-TEN-LINES.patch`, `2c47f15292cf`. The same table is in the patch's note, `docs/plans/switch-ledger/notes/test-checks-words.md`; the new words were compared with the code by script.

| # | Today | New |
| --- | --- | --- |
| 1 | Secure Test can issue equivalent questions for every target | Each part of the Test has enough kinds of question |
| 2 | Test: configured or secure reference resolved | The Test's plan was found |
| 3 | Review: configured | This lesson has a Review section |
| 4 | Corrections: policy-driven | taken out: always ticked, it tested nothing |
| 5 | Retest: policy-driven secure phase | taken out: the same |
| 6 | Retest has parallel coverage for every target | Each part has a spare kind of question, or one that makes new versions |
| 7 | Every declared family can be privately graded on the server | MathMaster can grade every kind of question in the Test's plan |
| 8 | No secure stage is authored as client-visible content | No section of this lesson is marked Test, Retest or Quiz |
| 9 | No secure answer key is serialized to student clients | No answer field was found in the Test's plan |
| 10 | All 12 secure questions can render using their required MathMaster tools; or: Every secure question can render using its required MathMaster tool | All 12 questions can be shown with the tools they need; or: Every question can be shown with the tool it needs |

**Browser jobs of A:** four run. **Nine of the earlier thirteen are left out:** `pass3-student-journeys`; `browser-accessibility-ratchet`; `browser-accessibility-new-teacher-view`; `browser-teacher-large-text` 1, 2 and 3; `browser-teacher-a11y-sweep` 1, 2 and 3. Why: there the test school answers with an empty list, so none of the ten lines is drawn, and A changes no file under `src/`. The lead agrees with the choice.

## 2026-12-24, 13:22 UTC: no browser run of this lane was empty; each result now says how many jobs ran

**From the lanes lead, 13:22 UTC:** a name given to `--only` that matches no job runs nothing and exits 0; check that the number of jobs that ran is the number asked for, and say it. **Known chance reds on main alone:** `secureExamNavigation.mjs`, "the record keeps the points beside the answers" (about 1 in 10; #961 cures it), and `afterLastMiss.mjs` in `pass3-student-screens-2`. Report either as red with its count.

- **Checked by job name in the logs kept:** 33 of 33, 47 of 47, 22 of 22, 8 of 8, and 2 of 2 twice. Every job asked for ran.
- **For the runs to come,** the runner lists the number asked for: 4 of 4 for row 147's A, 3 of 3 for the landing set on `8397800f19fe`. The 22 under way were counted at the start: 22.

## 2026-12-24, 13:21 UTC: row 147 is split: A, the ten lines, is cut; B waits for O28

**Ruling, lanes lead, 13:19 UTC, in full from its second sentence:** "Agreed: cut A (part 1 only, the ten lines in functions/shared/testCyclePreflight.mjs with their tests) on 8397800f19fe; B (parts 2 to 4) after O28. Rules for A: the ten lines read exactly as the owner approved them under Q389, word for word, "kind of question" included if that is what he approved; change no word on your own. Every ledger reason and test comment names the right decision (Q389 for the ten; Q356 item 8 only in B). Send A to audit three with the tree; run row 147's suites, the 38 emulator suites and the browser jobs that open the Test readiness list on A, once. Drop c59aa1e82dce: mark it "do not use" on your page with 8e60c3ccabf3. In your report say plainly that until B lands the new lines stand under today's headings, with one picture of each screen that way, and that three of the ten lines would change again if the owner chooses "question pattern" under O28: that goes on my board for the integrator and the owner to weigh; it is not ours to decide."

| | A |
| --- | --- |
| File | `slice-patches/TEST-CHECKS-TEN-LINES.patch` |
| sha256 | `2c47f15292cf9d955c4de081cf1f80341298ec5aed3b62ae86ab8a6244e42be3` |
| Cut on | main `8397800f19fea62024cdef9401ab31f10c8258f4`, alone |
| Tree | `74ef37a7cfbe8bec32b64809d2556e0186790412`; on the landing set `c8dd2dc52cd2`, ledger 0 |
| Changes | `functions/shared/testCyclePreflight.mjs`, its record, one architecture page, three test files, one note. No file under `src/` |
| Ledger; order test; own tests | 0; 14 of 14; 20 of 20 |
| Tests made red | by main's file; by each of seven checks set to "always ticked"; by one changed word |
| Server functions | `preflightTestCycleAssignment`, `preflightTestCycleCandidate`, `assignTestCycleSessions`, `attachTestCycleContract`, `runTestCycleBulkAction`, `publishAssignmentToClassrooms`, `publishAssignmentToClassroom` |
| Owner's yes | Q389, for all of it |

**The words.** The owner's record names the ten and does not quote them; the lead's order of 03:08 UTC was to take audit three's ten exactly. Each was compared with audit three's table by script: lines 1 to 3 and 6 to 9 are the same to the letter, 4 and 5 are taken out, 10 is the line audit three said to keep. "Kind of question" is audit three's word.

**Until B lands, the new lines stand under today's headings,** "Cannot be assigned securely yet" or "Secure preflight passed" on the first screen, "Test Cycle server preflight passed" or "Test Cycle cannot be published" on the second. Pictures of both screens follow.

**If the owner chooses "question pattern" under O28, three of the ten change again:** lines 1, 6 and 7. That is for the integrator and the owner to weigh.

**DO NOT USE:** `c59aa1e82dce`, `8e60c3ccabf3`, `b89200a11094` (all three carry sentences the owner has not approved), `e139bd15dec2` (its headings would leave "the secure preflight above" without its heading), and the landing set's `d469bdde3d20` (replaced by `8b30c9c8d812`).

**Queued on A, once,** after the landing set's browser jobs: the two pictures; builds and first load; plain checks and platform suite; the two browser journeys whose lines come from the real server code (`pass3-test-cycle-lifecycle`, `pass3-test-cycle-rich-tools`), and `teacher` and `teacher-new-view`, which open both screens; the 38 emulator suites. The other nine jobs of the old list are not run: in them the test school answers with an empty list, and A changes no file under `src/`.

## 2026-12-24, 13:18 UTC: row 147: what the owner's yes covers, part by part

**Asked by the lanes lead:** is "Not available until this Test is ready to assign. See the list above." one of the ten sentences of Q389, or an eleventh? And can the approved ten land without it? Logged by the lead: `8e60c3ccabf3` and `d469bdde3d20` are "do not use"; `8b30c9c8d812` and `c59aa1e82dce` count once audit three has read them and the runs on `8397800f19fe` are in.

**It is not one of the ten.** The parts of `c59aa1e82dce`:

| Part | File | Covered by |
| --- | --- | --- |
| The ten lines (eight new sentences, two taken out). Both screens draw them | `functions/shared/testCyclePreflight.mjs`, server | **Q389.** O28 also asks "kind of question" or "question pattern", which stands in lines 1, 6 and 7 |
| The first screen's heading, "Not ready to assign yet" and "Ready to assign" | `TestCycleControls.jsx:539` | Q356, item 8, by the lead's ruling of 03:29 UTC. Not Q389 |
| The refused button's message, which quotes that heading | `testCycleCallErrors.js:44-45` | the same ruling |
| "Not available until this Test is ready to assign. See the list above." | `TestCycleControls.jsx:829` | **waits for O28** |
| The second screen's three headings | `LessonPreflightModal.jsx:2581` | **wait for O28** |

**More wrong reasons, not yet put right:** the ledger records of `TestCycleControls.jsx:539` and `testCycleCallErrors.js`, and two comments in `testCycleTeacherActionsPanel.test.mjs`, say Q389 for the heading and its message. They should say Q356, item 8. They have said so since the first cut. They change at the next cut.

**The ten can land without the rest, as a patch of the server file alone.** Tried in scratch: with the app files as main has them, the tests of the ten lines pass, and only the tests of the headings and the message are red; those would go to a second patch. The old headings stay true over the new lines, and "the secure preflight above" still names a heading that is there.

## 2026-12-24, 13:17 UTC: main moved to `8397800f19fe` (#988): both cuts made again, and a wrong ledger reason in row 147 put right

Main `8397800f19fea62024cdef9401ab31f10c8258f4` (tree `e27e20318380`), its CI only started by the lead's word of 13:12 UTC.

| | Landing set | Row 147 |
| --- | --- | --- |
| File | `slice-patches/landing-looks/01-SCREEN-LOOKS.patch` | `slice-patches/TEST-CHECKS-WORDS-BOTH-SCREENS.patch` |
| sha256 | `8b30c9c8d8124904f117abf547e50ccab312274b03dfb13e0c89240dbc50f039` | `c59aa1e82dceddb94d5eaae5e6d587e57f22f7a7fdfe6cac31cfb0b3a7992c12` |
| Tree on `8397800f19fe`, alone | `8c29d734ec32` | `8f07b9011550` |
| Replaces | `d469bdde3d20` | `8e60c3ccabf3` |
| Ledger; order test; own tests | 0; 14 of 14; 95 of 95 | 0; 14 of 14; 56 of 56 |
| Every changed test file on main's code | red | red |
| What is new | the record of `TestCycleControls.jsx` | the same record, and one reason in it put right |
| Not before | `teacherNext.css:439-441` | the owner's yes to O28 |

**A mistake of this lane in `8e60c3ccabf3`, found by this lane:** the ledger record of `TestCycleControls.jsx:829`, the sentence "Not available until this Test is ready to assign. See the list above.", said it has the owner's yes, Q389. **It has not:** it is one of the four sentences of O28. The cut `b89200a11094` had it right; the script that made the records anew gave every line of the file the first line's reason. The product code and the note were right all along, and nothing has landed. Now each line keeps its own reason by its own key, and the script compares all reasons, old against new, and stops where a reason is not its own. By that comparison the landing set's reasons are those of the first audited cut.

**Same sha256, ledger 0, order test and own tests pass,** each alone on this main: STUDENT-ASSIGNMENTS-OPENS `d90a625f82ee`, FAILURE-NOTICES-NOT-READ `e38a626c181b`, RESPONSE-HISTORY-TIMES `969f70c50271`, NOT-ENOUGH-WORK-YET-WORDS `73b4a2390e6f`, CASE-REVIEW-WORDS `0dd8c094d18c`, GRADE-EXPORT-REASON-WORDS `c890b9a62e99`, GRADE-EXPORT-OPEN-GRADES-NAMES `138bd7cd6f5b`, GRADE-EXPORT-NEEDS-REVIEW-WORDS `ddc192aec424` (trees). After the landing set: 407 and 468 `555ada7602ca`, all five `79d2117d6cfb`.

**Runs.** Both patches change `TestCycleControls.jsx`, which #988 changed, so the platform suite runs again on both exact cuts.
- **On `45f9341d7e24`,** under way and stays: the landing set's 22 browser jobs, 2 passed so far.
- **On `8397800f19fe`,** after them: builds, first load, plain checks and platform suite of both; three browser jobs of the landing set (`teacher`, `teacher-new-view`, `browser-accessibility-new-teacher-view`); row 147's 13 browser jobs and 38 emulator suites. Rig `ea9fbd901`.

## 2026-12-24, 12:39 UTC: row 147's platform suite passes on `45f9341d7e24`

`8e60c3ccabf3`, tree `79fcb52577f4`: 24 of 24 parts, 23,006 passed, 0 failed, 2 skipped; its plain checks exit 0. The landing set's 22 browser jobs have begun, rig `ea9fbd901`; then row 147's 13, then its emulator suites.

## 2026-12-24, 11:59 UTC: the landing set's platform suite passes on `45f9341d7e24`, and that main is green

- **Landing set `d469bdde3d20`, tree `eee3f2f16a80`:** platform suite 24 of 24 parts, 23,059 passed, 0 failed, 2 skipped; the 22 plain checks exit 0. Its 22 browser jobs are not started; row 147's suite is under way first.
- **Main, from the lanes lead, 12:00 UTC:** CI run 51573339698, first attempt, 102 passed, 0 failed, 3 skipped.

## 2026-12-24, 11:34 UTC: audit three takes both new cuts

**Audit three, in full:** "on 45f9341d7e24, both trees the same as yours: 01-SCREEN-LOOKS d469bdde3d20 is TAKE, the edit to secureExamsButtons.test.mjs included (it lands after teacherNext.css:439-441, as before). Row 147 8e60c3ccabf3 is CONFIRMED; it waits for O28. The full suites and browser jobs remain yours."

Read by this lane so far on `45f9341d7e24`, names held still: first load of the landing set sign-in 0, student Home -10, teacher Home -1,784 bytes; of row 147 0, 0 and 0. Builds and budget 0 on both. The suites and browser jobs are under way.

## 2026-12-24, 11:21 UTC: the landing set and row 147 are cut again on main `45f9341d7e24`

Main `45f9341d7e242a6bf29a254cc9389d5b92122ceb` (tree `91a552ff0ea1`), #954 merged; its CI was queued by the lead's word of 11:18 UTC, not green yet.

| | Landing set | Row 147 |
| --- | --- | --- |
| File | `slice-patches/landing-looks/01-SCREEN-LOOKS.patch` | `slice-patches/TEST-CHECKS-WORDS-BOTH-SCREENS.patch` |
| sha256 | `d469bdde3d206a253abbaf398bc4c2414078e6eab63d47c3c405bfb8071a9dd4` | `8e60c3ccabf3ac5e73812d8250880311fc9662a4dd5b89f306a03e776ae1b222` |
| Tree on `45f9341d7e24`, alone | `eee3f2f16a80` | `79fcb52577f4` |
| Replaces | `2fa89781c472` | `b89200a11094` |
| Ledger; order test; own tests | 0; 14 of 14; 95 of 95 | 0; 14 of 14; 56 of 56 |
| Every changed test file on main's code | red | red |
| What is new | two long lines joined with #928's and #954's; two test lines (below); records | records only |
| Server functions | none | the same seven, functions first, then the site |
| Not before | `teacherNext.css:439-441`, unchanged on this main | the owner's yes to O28 |

**The test edit in the landing set,** `secureExamsButtons.test.mjs`, after `assert.ok(session.examSessionId);`: two lines added, none changed. The planted faults are in the entry of 09:50 UTC.

**Same sha256, ledger 0, order test and own tests pass,** each alone on this main: STUDENT-ASSIGNMENTS-OPENS `2de59866ed67`, FAILURE-NOTICES-NOT-READ `2f97e5b9802d`, RESPONSE-HISTORY-TIMES `d63e0a10809e`, NOT-ENOUGH-WORK-YET-WORDS `626fa978e91d`, CASE-REVIEW-WORDS `cec38fc05599`, GRADE-EXPORT-REASON-WORDS `1ca151178250`, GRADE-EXPORT-OPEN-GRADES-NAMES `9f1e2aa1eeaf`, GRADE-EXPORT-NEEDS-REVIEW-WORDS `f09dc12953a5` (trees). After the landing set: 407 and 468 `730e7b0cea2f`, all five `3ce28fc43162`.

**No longer apply alone:** the old TEST-CHECKS-WORDS `e139bd15dec2` (the old form of row 147; cut again only if the owner chooses it) and PROCTOR-MONITOR-WORDS `5e68de11cd2f` (row 195, waits for the owner; cut again after his answer).

**Files #954 changed that these patches touch:** `TexasStandardsDashboard.jsx`, `ProctorLiveMonitor.jsx`, `testCyclePreflight.mjs`, `LessonPreflightModal.jsx`.

**Both views:** the new cuts change nothing a teacher sees beyond the old ones; the browser jobs under way look at both.

**Under way,** one after the other: builds and first load, plain checks and the platform suite on both trees; 22 browser jobs of the landing set and 13 of row 147, rig `ea9fbd901`; the 38 emulator suites on row 147, which changes a server file. The landing set changes none, so it does not run them again. Nothing is READY yet.

## 2026-12-24, 10:43 UTC: main `96734c77e0d3` is green

From the lanes lead, 10:44 UTC: CI run 51557320966, first attempt, 102 passed, 0 failed, 3 skipped. #954 has not merged; the lead says when main moves. This lane's two cuts wait for it.

## 2026-12-24, 10:19 UTC: row 147: all 38 emulator suites pass on `df50a21a8c9c`

`b89200a11094`, tree `a75ba3f58771`: 38 of 38 emulator suites exit 0, 1,778 tests passed, 0 failed, network sealed. With the platform suite (22,901 passed, 0 failed, 2 skipped) and the plain checks, that is everything of row 147 on that main except its 13 browser jobs, **not run**: they run once, on the new cut after #954. Main is still `96734c77e0d3`.

## 2026-12-24, 10:13 UTC: this lane's test runs refuse an empty list

**From the lanes lead, 10:15 UTC, to every lane:** "never pass a computed list of tests to a runner without first checking that the list is not empty and that every name is a file; stop if either fails; never start an emulator or integration suite except by its own named command with the emulator address set. Check your own scripts for this now, fix them, and say in your next report to me that you have."

- **Found:** four scratch scripts of this lane (three that cut patches, one that searches) could have passed an empty list. No run of this lane is known to have done so: every patch cut with them carries tests of its own.
- **Fixed:** they and the other scripts that name single test files now go through one guard. It stops on an empty list, on an empty name, on a name that is not a file, and on anything outside `tests/platform` and `tests/tools`. Each of these four cases was tried, the last with a real rules test, and was stopped.
- **Unchanged:** the whole platform suite runs by its fixed pattern `tests/platform/*.test.mjs`, and the emulator suites only by their own `npm run` names, with no way out of this machine.

## 2026-12-24, 09:50 UTC: the lead agrees to one cut after #954; the test edit is ready in scratch

**From the lanes lead, 09:54 UTC, in full:** "Agreed: cut 01-SCREEN-LOOKS and row 147 once, after #954 is on main; I mark the ready row on my board "to be cut again after #954". At that cut: the edit to the made-up student in secureExamsButtons.test.mjs must change only the student's state, not what the test expects, and goes to audit three with the old and new lines side by side and a planted fault that still turns it red. Let row 147's emulator suites finish on df50a21a8c9c."

**The edit, for audit three:** two lines are added after `assert.ok(session.examSessionId);`, none is changed or taken away.

| Old | New |
| --- | --- |
| (nothing: the made-up student had a test and had not started it) | `// The student has started: Pause is offered only for a test in progress.` |
| | `await service.startSecureExamSession({ examSessionId: session.examSessionId });` |

**Planted faults** were run on the trial cuts on #954's head and on `96734c77e0d3`:

- Without the edit: red on #954, green on `96734c77e0d3`. With it: green on both.
- Red on both, with the edit in: Submit without the danger colour; Submit's gap made small; the base's own monitor in place of the new one.
- Red on #954 with the edit in: Pause never drawn. (Not run on `96734c77e0d3`, where that line does not exist.)

## 2026-12-24, 09:49 UTC: main moved to `96734c77e0d3` (#928): two patches need a new cut, the rest apply unchanged

Tried by `git apply --check` on `96734c77e0d321606b80371dcf2bb1457fea74e2` (tree `445bad634391`; its CI was queued, not green yet, by the lead's word of 09:42 UTC), then the ledger against that main and `switchLedger.test.mjs` with each patch's own tests.

**Same sha256, ledger 0, order test and own tests pass:**

| Patch | Tree on `96734c77e0d3` |
| --- | --- |
| STUDENT-ASSIGNMENTS-OPENS | `643a4b2d04ef` |
| FAILURE-NOTICES-NOT-READ | `80eb7187dba9` |
| RESPONSE-HISTORY-TIMES | `a07b2dcd940d` |
| NOT-ENOUGH-WORK-YET-WORDS | `f4212e0023ee` |
| CASE-REVIEW-WORDS | `fc06d5243aae` |
| GRADE-EXPORT-REASON-WORDS | `3472a542d9e5` |
| GRADE-EXPORT-OPEN-GRADES-NAMES | `3a883e024ed3` |
| GRADE-EXPORT-NEEDS-REVIEW-WORDS | `10ac7a9245c8` |
| TEST-CHECKS-WORDS (the old form of row 147) | `1bc582e2bcf9` |

**Need a new cut:**

| Patch | Where it clashes | How it cuts again, tried in scratch |
| --- | --- | --- |
| `landing-looks/01-SCREEN-LOOKS` (`2fa89781c472`) | `gradebookTabView.jsx`, one long line that #928 also changes in another part, and that file's record | The two changes do not overlap. Every other changed line the same; ledger 0, order test 14 of 14, own 95 tests pass; tree `fcf25daaf11e` |
| `TEST-CHECKS-WORDS-BOTH-SCREENS` (`b89200a11094`) | only the record of `LessonPreflightModal.jsx` | Every changed line outside the records the same; ledger 0, order test 14 of 14, own 56 tests pass; tree `394b89dfda13` |
| `GRADES-DETAILS-WORDS` | the same line of `gradebookTabView.jsx` | Waits for the one words cut after the landing set, as before |

The patches that already waited for the landing set or were replaced do not apply alone, as before.

**#954 merges next and touches both again,** so both were also tried on its head as it stands, `ae3003d920f7`, which already holds this main. Row 147: only its records change; ledger 0, 56 tests pass. The landing set: the code goes together, ledger 0, **one of its 95 tests fails there**: `secureExamsButtons.test.mjs:45`. #954 shows Pause only for a test in progress, and the test's made-up student is not in that state. The made-up student needs the real state name at the cut; the expected buttons stay the same.

**So both are cut once, after #954 is on main,** and go to audit three then, unless the lead wants a cut on `96734c77e0d3` now. Nothing new is under `slice-patches/` yet.

**Both views, teachers:** the new cuts change nothing a teacher sees beyond the old ones.

**Row 147 on `df50a21a8c9c`, tree `a75ba3f58771`:** the plain checks are all 0; the platform suite passed, 24 of 24 parts, 22,901 passed, 0 failed, 2 skipped. The emulator suites are under way there and finish there. **Its 13 browser jobs had not started:** they run once, on the new cut, rig `ea9fbd901`.

## 2026-12-24, 08:36 UTC: row 147 adds nothing to the first load

- **`b89200a11094` on `df50a21a8c9c`:** builds and budget exit 0; first load by content, names held still: sign-in 0, student Home 0, teacher Home 0 bytes, and no first-load file changed.
- **Running:** its plain checks, then the platform suite, the 38 emulator suites and 13 browser jobs (rig `ea9fbd901`).
- **`private-controls` and `app-urls` also pass on main `df50a21a8c9c` alone,** one at a time, rig `c37cab0f2`.

## 2026-12-24, 08:14 UTC: READY: the landing set of screen looks, after the integrator's three style lines

| | |
| --- | --- |
| File | `slice-patches/landing-looks/01-SCREEN-LOOKS.patch` |
| sha256 | `2fa89781c472888bde334e8a9e8f90780c362d7a1891d97a8448012898295962` |
| Cut on | main `498674247c56`, alone; applies unchanged on main `df50a21a8c9c` (green, the lead's word of 08:12 UTC) |
| Tree | `a4fffaa0add9` on `498674247c56`; `2f21e062b53d` on `df50a21a8c9c` |
| Audit | audit three: TAKE, not before the integrator's three lines |
| Owner's yes | polish 1 to 5 and 7 to 9, and Q347 |
| Server functions | none |
| First load, names held still, measured on `498674247c56` | sign-in 0, student Home -13, teacher Home -1,788 bytes |
| **Not before** | `teacherNext.css:439-441` give way to the classic buttons (the integrator's file; still as they were on `df50a21a`) |
| Clashes in code | #960 `TestCycleControls.jsx`, #954 `ProctorLiveMonitor.jsx`, #928 `gradebookTabView.jsx`: whichever lands second is cut again |

**What ran.** On `a4fffaa0add9`: the platform suite, 24 of 24 parts, 22,606 passed, 0 failed, 2 skipped; 38 of 38 emulator suites; the plain checks; builds and the first-load budget; 13 browser jobs passed, old rig. On `2f21e062b53d`: ledger 0, `switchLedger.test.mjs` 14 of 14, its own 95 tests; 8 browser jobs, six on the old rig and two on rig `c37cab0f2`. No alarm line in any log.

- **The two reds of the last entry pass:** `private-controls` and `app-urls`, run again on the same tree, one job at a time. Both had been waits that ran out while two jobs shared this machine.
- **Red here, known and local:** `forced-colours/desktop` and `/phone`, the self-test's `math-fixed-colour` (light); the certification itself passed.
- **Not run:** the platform and emulator suites on `df50a21a8c9c`. The merges change no file that the set changes. CI on the pull request decides.

**Row 147, the case with something else to fix, seen** on `df50a21a8c9c` with `b89200a11094`, both views, 1366 by 768: the title emptied, the review says "1 thing still to fix.", Save to Library is off, and the heading "Nothing in this list stops publishing" stays true, with a good plan and with the missing family.

**From the lanes lead, 08:12 UTC:** main `df50a21a8c9c` is green, CI run 51521541943, 102 passed, 0 failed, 3 skipped. For a new browser run take rig `ea9fbd901`. This lane's next browser run, row 147's, uses it.

## 2026-12-24, 07:26 UTC: the set's journeys on `df50a21a8c9c`: 4 of 8 pass, 2 red and run again, 2 under way

Tree `2f21e062b53d`, old rig (`5b720c821`), no REACHED line.

- **Passed:** the new teacher view's accessibility, `teacher`, `teacher-case-review`, `district-id`.
- **Red, one finding each:** `private-controls`, 844 checks passed, "P5 1366: the journey could not finish, locator.waitFor: Timeout 15000ms"; `app-urls`, "page.goto: Timeout 30000ms" on a student's results address, the other four commands of the job passed.
- **What speaks for a stall of this machine:** both are waits that ran out; P5 passed at 1440, 820 and 390; both fell at about 07:20 UTC, when the next journey took 54 seconds where it takes 10. **That is not proof.** Both jobs run again, one at a time, on the set and then on main alone, before anything else of this lane's, on rig `c37cab0f2`.
- **Under way:** `pass3-student-journeys`, `teacher-new-view`.

## 2026-12-24, 06:57 UTC: row 147's new cut seen on both screens; the new rig from the next browser run on

**On `df50a21a8c9c` with `b89200a11094`,** a local build and a made-up school, the network sealed, 1366 by 768, classic and new view the same:

| Screen, and how it was reached | Good plan | A plan that names a question family the bank does not hold |
| --- | --- | --- |
| Review assignment, after a Test's file is read in the Creator | "Nothing in this list stops publishing", every line ticked | the same heading, one line crossed: true, since it does not hold the Test back |
| Secure Exams, the Test's checks | "Ready to assign" | "Not ready to assign yet", two lines crossed |

- **Not seen yet:** the case with something else to fix on the same review. This lane's page script stopped on it, in all four tries, because it found two title boxes. The script is mended and runs after the browser jobs under way.
- **From the lanes lead, 06:58 UTC:** the rig has a new version with an alarm, `fc02cf5eb` on `claude/lane-safari-firefox-walk`, to be taken at the start of the next browser run and never in the middle of one. On it `teams-family-emails` is no longer a known local red: a REACHED line means stop and tell the lead. `forced-colours` on `math-fixed-colour` (light) stays known. A browser result says which rig it ran on.
- **This lane's results up to now, and the eight jobs under way, are on the old rig** (`5b720c821`). Row 147's thirteen browser jobs will be on rig `c37cab0f2`: the lead's correction of 06:57 UTC, the same rig with one README section more. An alarm is a line in `log.txt` that begins `!!! REACHED`, or anything but 0 in the last column of `commands.tsv`; this lane reads both.

## 2026-12-24, 06:54 UTC: the landing set's 22 browser jobs: 13 pass, 2 known local rows, 7 void by this lane's own fault

On tree `a4fffaa0add9`, main `498674247c56`.

- **13 passed:** contrast and targets, contrast dark, ratchet, keyboard and names, teacher large text 1 to 3, teacher accessibility sweep 1 to 3, focus not obscured, the new teacher view's accessibility, readability.
- **2 known local rows:** `forced-colours/desktop` and `/phone`. Their self-test fails here on `math-fixed-colour` (light), as on main; the certification itself passed in both.
- **7 void:** `student-teacher-journeys/` `teacher`, `teacher-case-review`, `district-id`, `private-controls`, `app-urls`, `pass3-student-journeys`, `teacher-new-view`. A setting of this lane's own page script reached them and sent them to a server that was not there: every step stopped at "connection refused". They say nothing about the patch, for or against.
- **The setting is taken out,** and the seven run once on the set on `df50a21a8c9c` (`2f21e062b53d`), with the new teacher view's accessibility job. No READY row before they are green.

## 2026-12-24, 06:03 UTC: every patch tried on main `df50a21a8c9c`; none newly breaks

**Ruling, lanes lead, 05:56 UTC, in short:** main is `df50a21a8c9c63e1d60e53d56339f216e6e459f3`, after #958, #959, #963, #945, #967, #969, #956, #957 and #968, not yet known green. Try every patch; a run under way on `60a4f37a` or `498674247c56` stays and counts; a run not started runs once on the new main; rerun only your own tests and the browser jobs for screens the nine touched; a patch that no longer applies is cut again and audited.

**No product or test file of this lane's patches is changed by the nine merges** (539 files against this lane's 156). Main changed one screen this lane walked: "To review" in the new view now lists late answers.

Each row: same sha256, ledger exit 0, `switchLedger.test.mjs` 14 of 14, its own tests pass.

| Patch | sha256 | Tree on `df50a21a` | Own tests |
| --- | --- | --- | --- |
| The landing set | `2fa89781c472` | `2f21e062b53d` | 95 |
| The set, then 407, 468, 97, 47, 227 | as before | `f981cd5ae56a` | 156 |
| The set, then 407 and 468 | as before | `556c0b191fd5` | 9 |
| `TEST-CHECKS-WORDS-BOTH-SCREENS` | `b89200a11094` | `a75ba3f58771` | 56 |
| `STUDENT-ASSIGNMENTS-OPENS` | `7812a5ab86c8` | `3d71c2e5296d` | 3 |
| `FAILURE-NOTICES-NOT-READ` | `092fae713174` | `3ab5bfc26194` | 6 |
| `RESPONSE-HISTORY-TIMES` | `991bfbd534cf` | `75a059282d1f` | 3 |
| `NOT-ENOUGH-WORK-YET-WORDS` | `0cfa2335fc70` | `dbe3178afa68` | 134 |
| `CASE-REVIEW-WORDS` | `f07ff2f95263` | `ceb0dfcfb991` | 10 |
| `GRADE-EXPORT-REASON-WORDS` | `d1e626d9b1e3` | `2041b5940554` | 29 |
| `GRADE-EXPORT-OPEN-GRADES-NAMES` | `5d2b48a6a66c` | `35729714f47a` | 2 |
| `GRADE-EXPORT-NEEDS-REVIEW-WORDS` | `04d7f9cd05b4` | `2223106ff151` | 3 |
| `ACTION-CENTER-WORDS` | `7b20df2d3c81` | `eb66f58463a9` | 3 |
| `ANALYTICS-WORDS` | `2153a90419a6` | `37155fb77f89` | 3 |
| `GRADES-DETAILS-WORDS` | `83d96966317b` | `39c4343e8e82` | 8 |
| `PARENT-CONTACTS-WORDS` | `3ae5370f92a2` | `5c79e8e2be93` | 1 |
| `PROCTOR-MONITOR-WORDS` | `5e68de11cd2f` | `8e7d57e5ece6` | 1 |

- **21 files do not apply alone, the same 21 as on `60a4f37a`.** They are superseded by the set, need another patch under them, or wait for the one words cut after the set (`TEKS-WORDS`, `STUDENT-PROFILE-WORDS`, `STUDENTS-INTRO-WORDS`, `PRACTICE-TEST-MESSAGE-WORDS`).
- **`PROCTOR-MONITOR-WORDS-AFTER-SECURE-EXAMS-BUTTONS` (row 195) needs its record cut again before it lands:** on the set it applies, but the ledger exits 1, because it leaves two records of lines the set wrote and it rewrites. It waits for the owner in any case.
- **No patch of this lane has a form "after #959" or "after #967".**
- **Clashes in code with open pull requests:** the set with #960 (`TestCycleControls.jsx`), #954 (`ProctorLiveMonitor.jsx`) and #928 (`gradebookTabView.jsx`); row 147 with #960 (`TestCycleControls.jsx`). #928 is also behind main in two files that are not this lane's.
- **Runs:** the set's 22 browser jobs on `498674247c56` go on, 5 passed so far. After them, on `df50a21a`: row 147 on both screens, three browser jobs of the set for the teacher screens (`teacher`, `teacher-new-view`, `browser-accessibility-new-teacher-view`), then all of row 147's runs. A new emulator script on main, `test:real-rules-browser:emulator`, is not in this lane's list.

## 2026-12-24, 05:25 UTC: row 147, audit three on the new cut: TAKE, once the owner says yes to O28

**Verdict, audit three, 05:25 UTC, in full:** "From audit three: row 147, TEST-CHECKS-WORDS-BOTH-SCREENS b89200a11094: TAKE once the owner says yes to O28. Tree fedc128aac0f, the same as yours; 826 tests pass, order test among them. "Nothing in this list stops publishing" holds in both your cases, and in two more plans I ran (a retired kind; no Review where the policy asks for none). You were right about my "The Test's checks passed": it was not true. That test run was on this exact cut, so the related tests you did not repeat after rewording are covered as far as they name the changed files. Still yours: the second screen in both views with case b on screen, full suite, emulators, first load, browser jobs. Page: docs/handoffs/lanes/audit-three.md on claude/lane-audit-three, top entry."

## 2026-12-24, 05:20 UTC: row 147 cut with the proposed words of the second screen, at audit three

**Ruling, lanes lead, 05:14 UTC, in full:** "Lanes lead, 05:15 UTC. Taken back and replaced: O28 now proposes "Nothing in this list stops publishing". Cut row 147 with it now, one cut, and send audit three both cases (the missing family that warns and does not block; a blocker elsewhere on the same screen). Open the second case on a screen yourself too, in both teacher views, before you call it seen. e139bd15dec2 stays listed until the owner answers. I told audit three a cut is coming; give it this sentence, not the earlier one."

**`slice-patches/TEST-CHECKS-WORDS-BOTH-SCREENS.patch`**, sha256 `b89200a110948f833bd0174681b46e38444f003dbce6291767fe6f9cf1217374`, on main `60a4f37aa6169f4d318b66ae6d9a402c39324525` alone, tree `fedc128aac0f163cc63f101e701ba1a40cd57c64`. **It lands only on the owner's yes to O28.** `TEST-CHECKS-WORDS.patch` (`e139bd15dec2`) stays listed until that answer; the two are never applied together.

| Where | On main | In this cut |
| --- | --- | --- |
| Review assignment, heading, nothing blocks | Test Cycle server preflight passed | Nothing in this list stops publishing |
| the same, something blocks | Test Cycle cannot be published | Not ready to publish yet |
| the same, while it asks | Resolving secure Test… | Checking the Test… |
| Secure Exams, a Test, beside two held-back buttons | Not available until this Test passes the secure preflight above. | Not available until this Test is ready to assign. See the list above. |

- **Everything else is as in `e139bd15dec2`:** the ten lines, the first screen's heading, the refusal message, the one server file and its seven functions. New in the note: release the functions and the site together, functions first, and what a teacher sees between.
- **Ran on it:** ledger exit 0; `switchLedger.test.mjs` 14 of 14; the words' own test 6 of 6. The 812 tests of the files under `tests/platform` that name a changed file passed, 0 failed, on this cut before a last change to three texts of the ledger and the note.
- **Red without the change:** each of the four new sentences put back by itself fails the new test; main's own copies of the three edited platform tests fail, one test each.
- **Clashes:** the look set and #960, both in `TestCycleControls.jsx` and its record, #960 also in the record of `LessonPreflightModal.jsx`; #954 in the record of `testCyclePreflight.mjs`.
- **Not run yet:** both screens in both views on this cut, with the second case; builds and first load; the platform and emulator suites; the browser jobs. They are queued behind the look set's browser jobs, and `e139bd15dec2`'s own suites are dropped in their favour.

## 2026-12-24, 05:14 UTC: row 147: a cut with proposed words is asked for; its first heading is open again

**Ruling, lanes lead, 05:13 UTC, in full:** "Lanes lead, 05:14 UTC (your stamp said 05:25; the machine clock is 05:13: run date -u). Agreed. O28 now carries your recommendation: the heading reads "Ready to publish" when nothing blocks; the other three sentences stand. Cut row 147 with "Ready to publish" as the proposed form, send it to audit three with the case you opened (a missing family that warns and does not block), and keep the old cut e139bd15dec2 listed until the owner answers: the form he approves is the one that lands. Good catch. Go on with the 22 browser jobs for 2fa89781c472."

- **This lane's recommendation was wrong.** The box covers only the Test, and the review around it has blockers of its own, so "Ready to publish" would say too much. Now recommended: "Nothing in this list stops publishing". Asked of the lead; nothing is cut until the answer.
- **Two times on this page were guessed and are corrected:** the entries below read 05:15 and 05:25 and were written at 05:12 and 05:13.

## 2026-12-24, 05:13 UTC: row 147 seen on both Test screens, in both views

Main `60a4f37a` against `e139bd15dec2`, a local build and a made-up school with the network sealed, 1366 by 768, with a good plan and a faulty one.

| Screen, and how it was reached | Classic view | New view |
| --- | --- | --- |
| Secure Exams, the Test's checks | the patch's words | the same words |
| Review assignment, after a Test's file is read in the Creator | the patch's words in the list; heading as on main | the same |

- **Nothing scrolls sideways** in any of the sixteen pictures.
- **The second screen's first heading needs other words than the ones before the owner in O28.** This lane recommended "Ready to publish", and has taken that back; see the entry above.

## 2026-12-24, 05:12 UTC: all 38 emulator suites are green on the landing set

- **Ran on tree `a4fffaa0add9`, main `498674247c56`:** 38 of 38 emulator suites, each exit 0, nothing run a second time. With the platform suite below, only the 22 browser jobs on this exact cut are owed before the READY row.
- **Order changed:** those browser jobs now run before row 147's suites, since row 147 has to be cut again after the owner's answer in any case. Row 147's run on `e139bd15dec2` follows.
- **From the lanes lead, 05:06 UTC, to every lane:** no checkout folder may carry the word that `ccmrV21ProductionReleaseContent.test.mjs` looks for in a file's whole path (none of this lane's does); main is still `60a4f37a`; the decisions page is read through Q429 and answers none of the open questions.

## 2026-12-24, 04:50 UTC: the landing set's platform suite is green; its emulator suites are part done

All on main `498674247c56`, the main it was started on.

| Tree | Platform suite | First load, names held still |
| --- | --- | --- |
| The landing set, `a4fffaa0add9` | 24 of 24 parts exit 0: 22,608 tests, 22,606 passed, 0 failed, 2 skipped | sign-in 0, student Home -13, teacher Home -1,788 bytes |
| The set with 407 and 468, `2c0c823d7e61` | 24 of 24 parts exit 0: 22,617 tests, 22,615 passed, 0 failed, 2 skipped | the same three |

- **Emulator suites on the landing set:** 16 of 38 done, each exit 0. The rest are running.
- **Not run yet:** the 22 browser jobs on this exact cut, and everything queued for row 147. So there is no READY row yet.

## 2026-12-24, 03:45 UTC: row 147: the first heading is covered; the eleven of Q356's item 8 by name; functions and site together

**Rulings, lanes lead, in full:**

- 03:29 UTC: "I read the follow-up page's item 8 myself ("Eleven more lines get plain words"). RULING: I accept your reading for the FIRST screen's heading "Not ready to assign yet" and the refusal's message that quotes it: they were in the eleven of your 00:50 list that item 8 counts, his condition was an audit's word that each is true, and audit three gives it. The cut keeps them; I tell the owner it is so, as told, not asked. Write on your page the eleven by name with the line of your 00:50 list for each. My points (2) and (3) of 03:27 stand: the four second-screen sentences and the one word are still O28, and 147 does not land while "the secure preflight above" would name a heading that is gone; and answer (3), heading from the server or site and functions together."
- 03:31 UTC: "RULING on (3): (b). Add the paragraph to the patch's note when you next cut it (with the owner's answer on O28): "Release the functions and the site together, functions first, then the site.", with what a teacher sees in between and that neither is false. I put it on my board for the integrator now. Since our messages crossed: my 03:29 ruling stands, the first screen's heading and its message ARE covered by item 8's eleven; only the four second-screen sentences and the one word wait."

**The list the owner's page pointed to,** this page at `ecc3b6b0b` (24 December, 00:50 UTC). **It has twelve rows for row 147, where item 8 says eleven.** This lane's reading: the message is the heading's own words over again, and this lane's message to the lead at 00:50 named it so, "the same change". The page does not say how it counted.

| | Line | Today | In that list | In the cut `e139bd15dec2` |
| --- | --- | --- | --- | --- |
| 1 | 27 | Cannot be assigned securely yet | Not ready to assign yet | the same |
| with 1 | 28 | … this Test Cycle cannot be assigned securely yet. Fix what is listed under "Cannot be assigned securely yet" … | … this Test is not ready to assign yet. Fix what is listed under "Not ready to assign yet" … | the same |
| 2 | 29 | Secure Test can issue equivalent questions for every target | There are enough equal questions for the Test | Q389's |
| 3 | 30 | Test: configured or secure reference resolved | The Test is set up | Q389's |
| 4 | 31 | Review: configured | The Review is set up | Q389's |
| 5 | 32 | Corrections: policy-driven | Corrections are set up | taken out, Q389 |
| 6 | 33 | Retest: policy-driven secure phase | The Retest is set up | taken out, Q389 |
| 7 | 34 | Retest has parallel coverage for every target | There are enough equal questions for a Retest | Q389's |
| 8 | 35 | Every declared family can be privately graded on the server | Every question can be graded without showing its answer | Q389's |
| 9 | 36 | No secure answer key is serialized to student clients | No Test answers are sent to a student's device | Q389's |
| 10 | 37 | All 12 secure questions can render using their required MathMaster tools | All 12 questions can be shown with the tools they need | the same |
| 11 | 38 | Every secure question can render using its required MathMaster tool | Every question can be shown with the tool it needs | the same |

**Still waiting for the owner (O28):** the four sentences of the second screen, and "kind of question" or "question pattern". The next cut takes that answer and the note's paragraph together. `e139bd15dec2` does not land.

## 2026-12-24, 03:40 UTC: row 147 waits for one more answer of the owner's, on its headings

**Ruling, lanes lead, 03:27 UTC, in full from its second sentence:** "THREE LOOSE ENDS it found, and my ruling: row 147 is NOT ready until they are closed. (1) The patch also changes the first screen's headings. "Ready to assign" was on the page the owner saw; "Not ready to assign yet" (for "Cannot be assigned securely yet"), and the message that quotes it, were not. I am asking him for it with O28's four headings and the one word, as one question. (2) If 147 lands before that answer, "the secure preflight above" beside the class-wide buttons names a heading that is no longer there: so 147 does not land before it. (3) Teachers see the new LINES only after a server release, but the new HEADING ships with the site: until the release the new heading would stand over the old lines. Tell me which is true and cheapest: (a) the heading can come from the server with the lines, so both change together; (b) the note must say "site and functions release together" and the integrator is told; do not cut until I answer, but say which you recommend and what each costs. Keep running the suites on e139bd15dec2 meanwhile; a later cut that changes only heading words will need only the tests that name them."

- **It replaces this lane's reading in the next entry,** that Q356 already covers the heading.
- **Answered: (b).** A line in the note, "Release the functions and the site together, functions first, then the site", and no code. In the minutes between, one screen shows a heading and lines of different ages; neither is false, since both headings follow the same list of errors. (a) would change three more places, need a new audit and new runs, and still not reach a page that is already open.

## 2026-12-24, 03:35 UTC: row 147, audit three: TAKE

**Verdict, audit three, 03:25 UTC, in full:** "row 147, TEST-CHECKS-WORDS e139bd15dec2: TAKE. Tree 48274643bc43, the same as yours. Every line says no more than its check tests; your new test is a real one (ten breaks of mine, each red). I saw it on Secure Exams' Test in both views, with a good and a faulty plan made up in scratch. The second screen I read but did not open, so please open it in your both-views run. I asked the lead whether the heading "Not ready to assign yet" is covered by the owner's yes. Still yours: full suite, emulators, first load, both views. Page: docs/handoffs/lanes/audit-three.md on claude/lane-audit-three, 07d4cc440."

- **The heading and the refusal's message:** the owner's answer Q356, item 8, covers them, with the audit as its condition. The page it answers (`owner-polish-follow-up-2026-12-24.md`) says "Eleven more lines get plain words" and points to this page's entry of 24 December, 00:50 UTC, where both stand in the list for row 147. Audit three finds the heading true. "Ready to assign" is on the long list of Q347.
- **Both screens are in the queued run,** in both views, with a good and a faulty plan. The test school answers these checks with an empty list, so in scratch only it is made to answer from the real check code.

## 2026-12-24, 03:25 UTC: row 147 is cut again with the owner's ten sentences (Q389)

**Order, lanes lead, 03:08 UTC, in short:** the owner said yes, Q389, `owner-decisions.md` on `claude/district-platform-phase2`: "the ten truer readiness sentences of row 147, on both screens; they need a server release." Cut it on main `60a4f37aa616` with audit three's ten exactly; do not put in the four headings of the second screen or "question pattern" unless the yes names them; name the server files; say what clashes with #960; to audit three line by line, with the ledger test; then suites, both views and the READY row. Q390 (#928 may merge) and Q398 (#954) bear on the landing set.

| | |
| --- | --- |
| `TEST-CHECKS-WORDS` | `e139bd15dec2fab2037431d97911a580f9d15fa2a06f9d4527ee7d8eac90fb9a` (was `158bf53753b9`) |
| Base and tree | main `60a4f37aa616` alone, tree `48274643bc43825d619806c731104265a7859de5` |
| Ledger, and its test | 0; 14 of 14 |
| Every platform test that names a Test Cycle or either screen | 2,961 of 2,961 |

- **The yes names the ten sentences only.** The record says neither the four headings nor "question pattern", so neither is in. The lead's own list for the owner (O28) had both; that is not his answer.
- **Main's edited tests, named:** `secureRichToolPreflight`, `testCycleAuthoringPreflight`, `testCycleTeacherActionsPanel` (main's own copies on this patch: 1 red in each, the edited words) and `tests/integration/testCycleRichToolCertification.test.mjs:202` (emulator, to run).
- **New test:** made-up plans with one fault each; only the line that names the fault is crossed, and no line may be one that cannot be crossed. Tried red: a check made always true (lines 1, 3, 9), a line that tests nothing put back, an old claim put back, the old heading put back.
- **Server:** one file, `functions/shared/testCyclePreflight.mjs`; the seven functions are named in the note. The ten lines reach a teacher only with a server release.
- **Clashes, tried on main `60a4f37aa616` against every open pull request:** #960 in `TestCycleControls.jsx`, the heading's line, and its ledger record; #954 in one ledger record. It also meets the landing set in that line (`TEST-CHECKS-FOLD`). The second to land is cut again.
- **To know, not this patch's:** with one question line 10 reads "All 1 question can be shown with the tools they need". Main has the same slip.
- **Queued:** both views, first load, plain checks, platform suite, 38 emulator suites on this tree; then the browser jobs that open the landing set's screens, on the set, and those that open a Test's, on this.

## 2026-12-24, 02:55 UTC: the ledger test on every form cut again today: green

**Order, lanes lead, 02:50 UTC, in short:** a record joined out of key order passes `ledger:switches` and fails `tests/platform/switchLedger.test.mjs`; run that test now on every second form cut on `498674247c56` or `60a4f37aa616`.

14 of 14 on each of these, on both mains: the landing set `2fa89781c472`, `GRADE-EXPORT-REASON-WORDS` `d1e626d9b1e3`, `GRADE-EXPORT-OPEN-GRADES-NAMES` `5d2b48a6a66c`. 14 of 14 too on the set with rows 407, 468, 97, 47 and 227 on top, on `498674247c56`. No new cut is needed.

## 2026-12-24, 02:50 UTC: every screen of the landing set opened in both teacher views; the buttons check run on three trees; main `60a4f37aa616`

**How:** the plain made-up test school of `tests/browser/teacherWorkflow`, a teacher, 1366 by 768, through the menu of each view, CI's fonts, in a space with no way out; three outside hosts, two of them real Firebase ones, were refused first. Main `498674247c56`, and that main with the landing set and rows 407, 468 and 97 (tree `dfd0f78fbcf7`). No page error, no sideways scroll, in either view.

| Rows | Classic view, main => patched | New view, main => patched |
| --- | --- | --- |
| 4 | Eight bare browser buttons => none, the chosen tab marked | Buttons drawn already, chosen tab marked => **the chosen tab not marked** |
| 38 | Item Analysis: 34 cells "0%" => none, dashes | the same |
| 150 | Bare buttons, Submit like the others => Submit red | Submit like the others => **still like the others** |
| 147 | Ten check lines open => one closed line | the same |
| 47, 155 | "Establishing baseline" twice a row => once | the same |
| 42 | "Question 1 · freeResponse" => and the question under it | the same |
| 407 | "Opens" and the due day => "Opens Dec 19 … · Due Dec 20 …" | the same |
| 158 | Labels centred => over their boxes, at the left | the same |
| 169 | Rows without a lesson => each names its lesson | "To review" is there instead: grade exports are one line, "3 grade-export records", before and after |

**Not driven, in either view, on this main:** row 154 with an Algebra II class alone (with all classes chosen the strand table is right to stay); row 401 with a read that fails; row 468 with a class TEAMS was not read for; row 97's response history. They are held by their tests, and the first three were seen in the classic view on older mains.

**`teacherNextButtonsJourneys.mjs`, eight steps, both views, 1366 by 768 and 390 by 844:**

| Tree | Result |
| --- | --- |
| Main `498674247c56` | exit 1: 4 pass, 4 fail. Submit is not red in either view; the chosen tab is marked in both |
| The landing set, `a4fffaa0add9` | exit 1: 4 pass, 4 fail. All classic steps pass, all new-view steps fail |
| The set with the three lines, in scratch | **exit 0: 8 of 8** |

A first run at 02:10 stopped on every new-view page. That was this lane's own setup: with no network card the browser called itself offline, and the app rightly held the screens back. It is run again with the shared rig's card, which has no way out. Those results are void.

**Main moved to `60a4f37aa616`** (#966, #965; lanes lead, 02:38 UTC: main `498674247c56` is green, run 51477178190, and results on it count). It changes none of the files these patches change. The landing set applies with the same sha256, tree `1ff107a3ebf0`; so do rows 97 (`7e353ad9ef25` after the set), 407 (`5af08d097e46`), 468 (`26b6fb49269f`), 47 (`0f0e7aac310a`), 227 (`dc784cc2fe4e`), and every other patch that applied on `498674247c56`.

**Running:** first load, tools, plain checks, platform suite and the 38 emulator suites on the set's tree, on `498674247c56`.

## 2026-12-24, 02:12 UTC: the browser list is finished: 75 of 80 jobs exit 0, the five others are known local rows

- **Main `5083a3cd6aac`, all patches joined, tree `c322cfcc440f`, rig `5b720c821`, CI's fonts, the real host blocked.** The first 47 are in the entry of 23 December, 23:10; these are the last 33.
- **The five that exit 1:** the four forced-colours jobs, each for `math-fixed-colour`, light, alone, with the certification after it exit 0; and `teams-family-emails`, whose two email checks exit 9 with every line `ok` (the rig cannot tell the checks' own made-up answers from a real one; nothing got out). All are in the rig's `KNOWN-LOCAL-RESULTS.md`.
- **Main alone** is its own CI run 51418936180, first attempt: every browser job a success but `certify (android-landscape)`, which exits 0 here with the patches.
- **This is the last full pass of the list.** It ran on the joined tree made before `498674247c56`, not on the landing set.

| Job | Exit code with the stack | Seconds |
| --- | --- | --- |
| `accessibility-certification/browser-accessibility-contrast-and-targets` | 0 | 1139 |
| `accessibility-certification/browser-accessibility-contrast-dark` | 0 | 754 |
| `accessibility-certification/browser-accessibility-keyboard-and-names` | 0 | 1010 |
| `accessibility-certification/browser-accessibility-math-tools-lab` | 0 | 369 |
| `accessibility-certification/browser-accessibility-math-tools-lab-contrast` | 0 | 403 |
| `accessibility-certification/browser-accessibility-math-tools-lab-contrast-dark` | 0 | 401 |
| `accessibility-certification/browser-accessibility-new-teacher-view` | 0 | 409 |
| `accessibility-certification/browser-accessibility-ratchet` | 0 | 853 |
| `accessibility-certification/browser-focus-not-obscured` | 0 | 962 |
| `accessibility-certification/browser-teacher-a11y-sweep/1` | 0 | 283 |
| `accessibility-certification/browser-teacher-a11y-sweep/2` | 0 | 320 |
| `accessibility-certification/browser-teacher-a11y-sweep/3` | 0 | 258 |
| `accessibility-certification/browser-teacher-large-text/1` | 0 | 898 |
| `accessibility-certification/browser-teacher-large-text/2` | 0 | 1078 |
| `accessibility-certification/browser-teacher-large-text/3` | 0 | 857 |
| `student-pass3-emulator-journeys/pass3-test-cycle-lifecycle` | 0 | 113 |
| `student-pass3-emulator-journeys/pass3-test-cycle-rich-tools` | 0 | 266 |
| `student-runtime-browser-gates/pass3-secure-screens` | 0 | 699 |
| `student-runtime-browser-gates/pass3-student-screens-2` | 0 | 1577 |
| `student-teacher-journeys/app-urls` | 0 | 759 |
| `student-teacher-journeys/district-id` | 0 | 226 |
| `student-teacher-journeys/honors-ccmr` | 0 | 282 |
| `student-teacher-journeys/pass3-student-journeys` | 0 | 1535 |
| `student-teacher-journeys/private-controls` | 0 | 582 |
| `student-teacher-journeys/question-editor` | 0 | 137 |
| `student-teacher-journeys/student-grade-journeys` | 0 | 660 |
| `student-teacher-journeys/teacher` | 0 | 1097 |
| `student-teacher-journeys/teacher-case-review` | 0 | 593 |
| `student-teacher-journeys/teams-family-emails` | 1, known local row only | 68 |
| `theme-certification/browser-readability` | 0 | 419 |
| `theme-certification/forced-colours/desktop` | 1, known local row only | 481 |
| `theme-certification/forced-colours/phone` | 1, known local row only | 458 |
| `work-view-browser-matrix/work-view-opener-cover` | 0 | 970 |

## 2026-12-24, 02:10 UTC: audit three takes the landing set, not before the three lines; two re-cuts confirmed

**Verdict, audit three, 02:05 UTC, in full** (its page at `8e1953e92`, top entry): "Row 147, your four: "Ready to publish" says more, your doubt was right: the button also waits for the lesson's other checks (LessonPreflightModal.jsx:1189). Use "The Test's checks passed". The other three are true as you wrote them. The lead has this too. Looks set 2fa89781c472: joins right, tree a4fffaa0add9 mine too, 109 tests, first load 13 bytes less (student Home) and 1,788 less (teacher Home). TAKE, but not before the three lines of teacherNext.css:439-441, which are the integrator's: your own check gives 4 of 8 without them, 8 of 8 with them. On main the mastery tab is marked in the new view, so the set alone would take that away. Still yours: the full suite and the other browser jobs. d1e626d9b1e3 and 5d2b48a6a66c: CONFIRMED."

- **Row 147, second screen, words for the owner:** "The Test's checks passed", "Not ready to publish yet", "Checking the Test…", and "Not available until this Test is ready to assign. See the list above."
- **The buttons check is run by audit three:** the set alone 4 of 8, with the three lines 8 of 8, at 1366 by 768. This lane's own run, at both sizes and on main too, is still to come.
- **The browser list on `5083a3cd6aac`:** 79 of 80 jobs done, 74 exit 0. The five others are the rig's known local rows only: the four forced-colours jobs and the family email job.

## 2026-12-24, 01:45 UTC: row 147: this lane agrees with all ten of audit three's sentences

**Task, lanes lead, about 01:36 UTC, in short:** do not cut; the words are the owner's, and audit three's ten are being put to him. Say for each of the ten whether it is exactly what the code tests. The next cut must cover the second screen (`LessonPreflightModal.jsx:2575` and its heading) and `TestCycleControls.jsx:829`; say whose those files are. On this page only the sentence, what is tested, and the verdict.

| # | Audit three's sentence | What is tested | This lane |
| --- | --- | --- | --- |
| 1 | Each part of the Test has enough kinds of question | Approved families against the number of questions, for each part | agrees |
| 2 | The Test's plan was found | A plan with a part, or a reference that was found | agrees |
| 3 | This lesson has a Review section | A section with the role Review | agrees |
| 4 | taken out | nothing | agrees |
| 5 | taken out | nothing | agrees |
| 6 | Each part has a spare kind of question, or one that makes new versions | Exactly those two, for each part | agrees |
| 7 | MathMaster can grade every kind of question in the Test's plan | The server's own test of each family | agrees |
| 8 | No section of this lesson is marked Test, Retest or Quiz | Those three roles | agrees |
| 9 | No answer field was found in the Test's plan | The names of the plan's fields | agrees |
| 10 | All 12 questions can be shown with the tools they need | Each family's tool: approved, and the one asked for | agrees |

**One remark on the word, not the truth:** in 1, 6 and 7 "kind of question" is one approved pattern of a question. In Grades and TEKS & Mastery the same words will mean "Typed answer" or "Graphing". "Question pattern" would keep the two apart.

**None of the files is on the integrator's list:** `functions/shared/testCyclePreflight.mjs`, `TestCycleControls.jsx`, `LessonPreflightModal.jsx`, `testCycleCallErrors.js`. Open pull requests change three of them: #960 the first screen's heading line itself (it adds "Cannot be assigned while it is on hold", which has the old words too) and other lines of the second screen; #954 one other line of the checks file; #928 other lines of the second screen. **So the next cut is best made after #960.**

**Two more places say "This Test Cycle cannot be published":** `functions/classroomFunctions.js:1731` and `src/app/teacher/workspaceAssignmentActions.js:954`, each before the first error. They stay as they are unless the owner is asked for them.

## 2026-12-24, 01:40 UTC: row 147, audit three: NOT YET. Nine of the ten check lines say more than they test

**Verdict, audit three, 01:33 UTC** (in full at the top of `docs/handoffs/lanes/audit-three.md` on `claude/lane-audit-three`). By message: "Row 147, TEST-CHECKS-WORDS 158bf53753b9: NOT YET. My verdict for each line and the truest sentence for each are at the top of docs/handoffs/lanes/audit-three.md on claude/lane-audit-three (24 December, 01:33 UTC). You were right on your five. I also find that lines 1, 2, 3 and 6 say more than they test, so nine of ten; only the tools line stays as it is. Of your proposed sentences, please use mine for all five: "nothing to set up" is not true (the retest policy is changed on that very screen, and an outside Test has no Corrections), and "has no answers in it" still says more, as only field names are read. I propose taking lines 4 and 5 out: no test and no other code reads them. For the next cut: the same lines are also drawn at LessonPreflightModal.jsx:2575, under a heading with the old words, and TestCycleControls.jsx:829 still says "the secure preflight above". The new words go to the owner through the lead first, so please do not cut before they are settled."

- **It replaces its earlier TAKE for this patch.** `TEST-CHECKS-WORDS` `158bf53753b9` is held and is not cut again until the owner has answered.
- **This lane was wrong on four lines** in the entry of 01:30 below, which called 1, 2, 3 and 6 true, and in its own proposals. The words for the owner are audit three's:

| # | On screen today | For the owner |
| --- | --- | --- |
| 1 | Secure Test can issue equivalent questions for every target | Each part of the Test has enough kinds of question |
| 2 | Test: configured or secure reference resolved | The Test's plan was found |
| 3 | Review: configured | This lesson has a Review section |
| 4 | Corrections: policy-driven | taken out: it is always ticked and tests nothing |
| 5 | Retest: policy-driven secure phase | taken out: the same |
| 6 | Retest has parallel coverage for every target | Each part has a spare kind of question, or one that makes new versions |
| 7 | Every declared family can be privately graded on the server | MathMaster can grade every kind of question in the Test's plan |
| 8 | No secure stage is authored as client-visible content | No section of this lesson is marked Test, Retest or Quiz |
| 9 | No secure answer key is serialized to student clients | No answer field was found in the Test's plan |
| 10 | All 12 secure questions can render using their required MathMaster tools | All 12 questions can be shown with the tools they need |

- **The two headings stay:** "Ready to assign" and "Not ready to assign yet". Audit three finds both true.
- **The same lines stand on a second screen,** the lesson's own check before publishing (`LessonPreflightModal.jsx`), which this lane had missed and its note does not name. Its headings keep today's words unless the owner is asked for them too.

## 2026-12-24, 01:30 UTC: the owner answered (Q356): rows 47, 4, 10, 38, 41, 42, 154, 169, 227, 319 approved; row 147 waits for an audit, line by line

**From the lanes lead, about 01:20 UTC,** passing on the integrator's note, and read at the source (`owner-decisions.md:481` on `claude/district-platform-phase2`; the page is `owner-polish-follow-up-2026-12-24.md` on `claude/lane-polish-walk`):

- "polish fixes, teacher data: item 7, row 47; and item 10, rows 4, 10, 38, 41, 42, 154, 169, 227 and 319. The page gave examples and pointed to the lane's full table." **Approved.** The table is in the entry of 00:50 UTC below.
- "polish fixes, teacher data, item 8, row 147 (TEST-CHECKS-WORDS, 158bf53753b9): approved ONCE AN AUDIT CONFIRMS that each check really tests what its new sentence says. Please send it to audit three, which read this patch. Go through every check line one by one, and above all these two: "No Test answers are sent to a student's device" and "Every question can be graded without showing its answer". Audit three already corrected the first one once, because the check reads only the Test's own plan. If a sentence says more than its check tests, it must not land as it is, and new words go to the owner."
- **Working rules of the owner, in short:** questions for the owner go to the lanes lead by message, never into this lane's own chat; look at the decisions page first; where a permission check refuses something, stop, try no other way, and tell the lead exactly what was refused; only what the owner alone can clear in this chat is asked here, as the last message, in four short lines ending in yes or no.
- **Rows 47 and 227 are free of the owner's words now.** Row 47's 5 and 8 bytes are not named in the answer: asked of the lead.

### Row 147, line by line: this lane's first reading

**Replaced by audit three's verdict in the entry above.** This lane had found that lines 4, 5, 7, 8 and 9 say more than they test. Its table and its own proposed sentences are taken off this page, by the lanes lead's order of 01:36.

## 2026-12-24, 01:20 UTC: classic view and new view, patch by patch

**Rule, lanes lead, about 01:16 UTC, to every lane, in full but for its first lines:** "A patch that mends a classic teacher screen may leave the same fault in the new view, be hidden there, or look different there. Three of ours already do: a banner that shows only in the classic view, two tests red because the screen they open is now wrapped, and two button looks overridden. So, for every patch that changes anything a TEACHER sees: write on your page, in the patch's row, which view you checked: classic, new, or both, and what a teacher sees in each. If you checked only one, say so, and check the other on 498674247c56 before you call the patch ready (your own browser check in both views, non-local requests blocked and logged as always). Do not edit any file of the new view: those are the integrator's; tell me what you find and I put it on my board. Student-only patches: nothing to do. Send me only differences between the two views."

**(Walked since: see the entry of 02:50.)** **So far the new view has been read in the code only.** Until now this lane's pages were opened in the classic view. A walk of every screen below in both views, on main and with the set and rows 407, 468 and 97, is written and runs after the browser list. No patch here is called ready before it.

| Rows | Screen | In the new view, by the code |
| --- | --- | --- |
| 4, 372, 38 | TEKS & Mastery | The same screen, under Grading, Mastery. **Differs:** the chosen tab is not marked without the three lines of `teacherNext.css` |
| 150 | Secure Exams | The same screen, under Grading, Tests. **Differs:** Submit is not red without the same lines |
| 147 | A Test's checks | The same screen, inside Tests |
| 47, 155, 407 | Students, a student's Assignments | The same screens |
| 154 | Analytics | The same screen, titled Readiness |
| 42, 97 | Grades, Details | The same screens |
| 158 | Parent Contacts | The same screen, under the new view's own to-do |
| 468 | Failure notices | The same panel, on a tab of its own |
| 169, 379 | Action Center | **Not shown.** The new view has "To review" in its place: no table, and grade exports are one line with a count, so these faults are not there |
| 401 | Action Center | **Not shown, and part of the fault stays:** To review says "Checking follow-ups…" only while grades load. When the Test records fail to load, the Retest list is missing and nothing says so. The other half of the patch reaches it: a refused shared Test no longer hides a teacher's own retests |

## 2026-12-24, 01:05 UTC: the set keeps rows 372, 379 and 150; row 97's patch goes by itself

**Ruling, lanes lead, about 01:03 UTC, in full:** "I read the yes myself: owner-decisions.md (now line 561) "Yes to polish 1-5 and 7-9", and the page at b6f692150 lines 30, 44, 65, 68. Rows 372, 379 and 150 STAY IN the set; my condition is met. Note on your page that the page names row 150 as 7dee2ee6295e and you carry c61bec35c6c4, and what differs. 01-SCREEN-LOOKS 2fa89781c472, tree a4fffaa0add9: to audit three now, with the three joins. teacherNext.css lines 439 to 441: do not touch it; it goes on my board for the integrator in your words, with your proposed change, and the set is marked "not before those three lines are mended" (new teacher view only; classic view right). Add to the set's README a browser check that would go red on it: the chosen TEKS and Mastery tab and the Tests Submit colour in the new teacher view. RESPONSE-HISTORY-TIMES 991bfbd534cf: yes, by itself, after the set; tree and its own tests on 498674247c56, and say which audit's take stands on the cut you hold."

- **Row 150:** the same look in both cuts. The later one keeps main's "are you sure?" from #944; the note's sentence changed with it. Written in the set's README.
- **The browser check is written, not run:** `slice-patches/landing-looks/teacherNextButtonsJourneys.mjs`. It runs first after the browser list, on main, on the set, and on the set with the three lines in scratch.
- **`RESPONSE-HISTORY-TIMES` `991bfbd534cf`** (row 97 in part), the same bytes since 22 December:

| | Tree | Ledger | Its test and every platform test that names its screen |
| --- | --- | --- | --- |
| On `498674247c56` alone | `b8a041a11471` | 0 | 131 of 131 |
| After the landing set | `bf2f4c10dfc3` | 0 | 131 of 131 |

  Two audits stand on this exact cut. **Audit nine: TAKE,** on its own page (`docs/handoffs/lanes/audit-nine.md`, the row with this hash). **Audit one: TAKE, and CONFIRMED** after the two test lines it had asked for; that is on the lanes lead's page (`docs/handoffs/lanes-lead.md`, "Seven teacher-data patches"), as audit one keeps no page of its own that audit nine could find. Its full suite on this main is not run; the last one with it, joined, was clean on `c9734b4b6bbe` (22,293 run, 0 fail).

## 2026-12-24, 01:10 UTC: every patch tried on main `498674247c56`

**Order, lanes lead, marked 00:55 UTC, to every lane, in short:** try every patch on main `498674247c56` and write the result here; drop what is now on main; cut again once what no longer applies, and send it to its audit; stop nothing that is running; what has not started runs once on this main, with, of the browser jobs, only those that hold a patch's own checks or open a screen it changes, and any of the new ones (`student-teacher-journeys/teacher-new-view`, `supportReportPrintJourneys`, `createAndAssignWordsJourneys`, `classroomStepsJourneys`, `fullStudentRecordJourneys`, `calculatorKeypadJourneys`) that opens such a screen; CI on the pull request is the last word for the rest; no READY on a tree whose suite did not run on the exact cut. Main's own CI on it (run 51477178190) had not finished.

**None of this lane's patches is on main.** The hashes are the same as before but for the two in the last table.

| On `498674247c56` alone | Patches |
| --- | --- |
| In the landing set now, which replaces them | `TEKS-ROW-4-BOTH`, `TEKS-PATHWAY-TEST`, `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO`, `STUDENTS-LIST-READS-CLEAR`, `ANALYTICS-FITS-THE-CLASS`, `GRADES-DETAILS-QUESTION-TEXT`, `ACTION-CENTER-TABLE`, `-NAMES-THE-LESSON`, `-EMPTY-WORDS`, `-STILL-CHECKING`, `PARENT-CONTACTS-FORM`, `TEST-CHECKS-FOLD`, `SECURE-EXAMS-BUTTONS` |
| Apply, and apply after the set | `CASE-REVIEW-WORDS`, `FAILURE-NOTICES-NOT-READ`, `GRADE-EXPORT-NEEDS-REVIEW-WORDS`, `NOT-ENOUGH-WORK-YET-WORDS`, `RESPONSE-HISTORY-TIMES`, `STUDENT-ASSIGNMENTS-OPENS` |
| Applies after the set only | `PROCTOR-MONITOR-WORDS-AFTER-SECURE-EXAMS-BUTTONS` (L's form to use) |
| Wait for the one cut of the words | `TEKS-WORDS`, `GRADES-DETAILS-WORDS`, `TEST-CHECKS-WORDS`, `ANALYTICS-WORDS`, `PARENT-CONTACTS-WORDS`, `ACTION-CENTER-WORDS`, `STUDENTS-INTRO-WORDS`, `PRACTICE-TEST-MESSAGE-WORDS`, and `STUDENT-PROFILE-WORDS`, which #964 met in one ledger record |
| No use any more, once the set lands | `TEKS-SCREEN-BUTTONS`, `TEKS-OPENS-ON-CLASS-COURSE`, `SECURE-EXAMS-BUTTONS-AFTER-PROCTOR-MONITOR-WORDS`, both `AFTER-GROUP-4` forms, `ACTION-CENTER-WORDS-AFTER-TABLE`, `TEKS-WORDS-AFTER-ROW-4-BOTH` |

**So `STUDENT-PROFILE-WORDS` (row 41) does not land by itself any more.** It joins the words' one cut, which is then nine patches.

**Cut again, for audit three.** #926 changed `GradeTransferCenter.jsx`. The added and removed lines of code and tests are the same; only main's rows around the ledger records moved.

| Patch | sha256, new (was) | Tree on `498674247c56` | Its tests | Ledger |
| --- | --- | --- | --- | --- |
| `GRADE-EXPORT-REASON-WORDS` (row 197) | `d1e626d9b1e32d613efed0237e64835e757c7e0909e03db6a859e16c42deae35` (`a0e649c3ebc6`) | `e58ae1ddc161baf234b90ff8bfe0a18578364a30` | 29 of 29 | 0 |
| `GRADE-EXPORT-OPEN-GRADES-NAMES` | `5d2b48a6a66c17ad2eaf46d1e5567487a1024b4831b8cedb72b49e84af5de23e` (`5b5abcc081f2`) | `b11c43af84ae9c8704377e91a4eaff4c689f1247` | 2 of 2 | 0 |

They still meet each other: the second to land is cut again.

**Risk, in one line:** browser jobs that open none of these screens are not run by this lane on the new main; CI on the pull request is the first to run them with the set.

## 2026-12-24, 01:05 UTC: the look fixes are cut as one landing set on the new main; the new teacher view needs three lines

**Task, lanes lead, marked 00:59 UTC, in full:** "YES, cut the look fixes as one landing set with the joins made, for audit three. Three conditions. 1. ONLY WHAT Q347 NAMES FOR YOU: rows 4, 38, 319, 10, 42, 41, 47, 147, 151, 154, 155, 158, 169, 227, 401, 407, 468. So from your thirteen: 1, 3, 4, 5, 6, 7, 8, 10, 11, 12, and 2 if it is a test only and stands without anything unapproved. LEFT OUT unless you can show me the owner's yes by page and line: 9 (row 379) and 13 (row 150, the Secure Exams look is still a question with him). Row 372 rides inside patch 1: tell me whether what it shows a person was approved anywhere; if not, say exactly what a person sees from it and I put it to him. 2. BASE: main 498674247c56 alone (see my notice: #925 and #926 changed StudentsRoster, TeacherWorkspace, TexasStandardsDashboard, NeedsAttentionQueue, TeacherAnalyticsDashboard, TeacherSecureExamDashboard). I cannot name a place in the integrator's queue: its page has not answered me. Say on your page that the set is cut on main alone and what it would meet in landing-five-to-twelve. 3. Tested as it would land: after your running lists, the platform suite, tools and plain checks, 38 emulator suites and first-load bytes on the set's own tree, and the browser jobs whose drivers open the screens it changes. Agreed on the count: 407 and 468 are the two free now; 41, 47 and 227 held for the owner's answer on their words. The eight word patches stay one set, cut once after this."

- **The set:** `slice-patches/landing-looks/01-SCREEN-LOOKS.patch`, sha256 `2fa89781c472888bde334e8a9e8f90780c362d7a1891d97a8448012898295962`, on main `498674247c56` alone, tree `a4fffaa0add94f4e36b9676e313b2ce100ccce0d`, ledger 0, 686 of 686 related tests. Its page is the README beside it.
- **Rows 372, 379 and 150 are in it, because the owner's yes is there:** `owner-decisions.md:557` at `b9fffc634`, "Yes to polish 1-5 and 7-9", for the page as it stood then. On that page at `b6f692150`: row 372 is line 30, row 379 line 65, row 150 line 68.
- **It must not land before three lines of `src/components/teacher/next/teacherNext.css` (439 to 441), the integrator's file.** #926's rules for the new view win over the product's button classes. Without them the chosen tab of TEKS & Mastery is not marked in the new view, which it is on main today. Tried in scratch only; not touched.
- **Main moved to `498674247c56`** (#964, #925, #926). The running browser list stays on `5083a3cd6aac`. The step after it had not started, so it now runs the builds, suites and emulators on this set's tree on the new main, and the platform suite once more with rows 407 and 468 on top.
- **Several single patches no longer apply to this main** (`TEKS-ROW-4-BOTH`, `STUDENTS-LIST-READS-CLEAR`, `ANALYTICS-FITS-THE-CLASS` and `SECURE-EXAMS-BUTTONS` among them). The set replaces them. The word patches wait for their one cut.

## 2026-12-24, 00:52 UTC: the look fixes that land before the words, by name and hash

**Rulings, lanes lead, marked 01:14 UTC, arrived 00:50, in full:** "(1) The words on neither page: I put them to the owner now as one question, in your old and new, and I name the ones that touch a promise (row 147's check lines; row 41's hint; row 47's label also changing in Weekly Path, the level by course and a teaching group's name; 47's bytes). Until he answers, the rows are approved as quoted on the page and held for the rest. (2) The landing: YES as you recommend. The look fixes for the same screens land first; then you cut the nine word patches ONCE as one set on that main and audit three reads the set once. Until then do not re-cut them. The five that apply after each look fix (41, 47, 227, 407, 468) may go by themselves. Which look fixes, by name and hash, and whose are they (yours, or the landing files on the integrator's account)? Give me that list so I can put the order on the board for the integrator. (3) Owed stays as you list it; 10/42 still needs the integrator's word on vite.config.js, which I ask again by file. Good table." (The word patches to cut again are eight, not nine: corrected with the lead.)

**All of them are this lane's patches.** The only landing files that hold them are `01`, `02` and `04` in `slice-patches/landing/` on `claude/lane-polish-fixes`, at `7c2f331ac`. Those must not land: their own page says so, `02` and `04` no longer apply to main, and three hashes in them are old cuts. The newer folders there, `landing-approved/` among them, do not hold these patches. **So nobody has a landing cut of the look fixes today.**

| Order | Patch | sha256 | Rows | Words that wait for it | Old landing file |
| --- | --- | --- | --- | --- | --- |
| 1 | `TEKS-ROW-4-BOTH` | `58928eeaad0d` | 4, 372 | 4, 38, 319 | 01, as `3b7352689032` (the screen is the same; the tests are newer) |
| 2 | `TEKS-PATHWAY-TEST` (a test only) | `f729392aeb54` | 372 | | none |
| 3 | `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO` | `2224b5674932` | 38 | 4, 38, 319 | 01 |
| 4 | `STUDENTS-LIST-READS-CLEAR` | `88a3fce2bf8c` | 47, 155 | 155 | 01 |
| 5 | `ANALYTICS-FITS-THE-CLASS` | `37d4340a88d4` | 154 | 154 | 01 |
| 6 | `GRADES-DETAILS-QUESTION-TEXT` | `4271f8502313` | 42 | 10, 42 | 02, as `f5eba2b77e3d` |
| 7 | `ACTION-CENTER-TABLE` | `5cc2b7d3df14` | 169 | 169 | 04 |
| 8 | `ACTION-CENTER-NAMES-THE-LESSON` | `56d91d4abcc1` | 169 | 169 | 04 |
| 9 | `ACTION-CENTER-EMPTY-WORDS` | `2e02a29506c3` | 379 | 169 | 04 |
| 10 | `ACTION-CENTER-STILL-CHECKING` | `4a9b612bf4de` | 401 | 169 | none |
| 11 | `PARENT-CONTACTS-FORM` | `cb89ecb98c02` | 158 | 158 | 04 |
| 12 | `TEST-CHECKS-FOLD` | `a0b95c2dde23` | 147 | 147 | 04 |
| 13 | `SECURE-EXAMS-BUTTONS` | `c61bec35c6c4` | 150 | 151 | 04, as `7dee2ee6295e` |

`RESPONSE-HISTORY-TIMES` (`991bfbd534cf`, row 97 in part) is approved too and in file 02; no words wait for it.

**Tried in this order on `5083a3cd6aac`:** all apply but two. Number 3 meets number 1 in a ledger record. Number 8 meets number 7 in one line of `TeacherActionCenter.jsx` and a ledger record. The joined tree under test holds both joins.

**Tried on `5083a3cd6aac` with files 1 to 5 of `landing-five-to-twelve/`** (the forms for this main of the first five files of `landing-approved/`; the queue's own base was not built here): 1, 3 and 4 meet them in ledger records only. The other ten do not. `STUDENT-PROFILE-WORDS`, `NOT-ENOUGH-WORK-YET-WORDS`, `CASE-REVIEW-WORDS`, `STUDENT-ASSIGNMENTS-OPENS` and `FAILURE-NOTICES-NOT-READ` apply there too.

**Read together, rulings 1 and 2 free two patches now, not five:** 407 and 468. Rows 41, 47 and 227 also show words that wait for the owner's answer.

**Recommendation:** this lane cuts the look fixes as one landing set, on the main the lead names, and audit three reads the joins.

## 2026-12-24, 00:50 UTC: the owner's yes (Q347) against this lane's patches, row by row

**Task, lanes lead, 00:47 UTC, in full:** "THE OWNER SAID YES (Q347, 00:37 UTC; I read it on docs/commercial/owner-decisions.md on claude/district-platform-phase2 at 915c89bdc): the eight groups on docs/commercial/owner-polish-eight-groups.md (that page is on branch claude/lane-polish-walk, commit dd806fbbd) may each merge once checks are clean and an audit's TAKE stands. The integrator merges; it is not a release, deploy or switch. YOURS: rows 4, 38 and 319 (TEKS-WORDS), 10 and 42 (GRADES-DETAILS-WORDS), 41, 47, 147, 151, 154, 155, 158, 169, 227, 401, 407, 468; row 147 also needs a server update. DO NOW, in a pause: read that page row by row against your present patches. If a patch shows a person ANYTHING different from what the page says (words changed by an audit since, such as J's "No Test answers…" or C's hint), it needs a new yes: list those for me exactly, old and new. Then send me one table and put it on your status page: row, patch name, sha256, audit and verdict with its page, what has run on which main and tree, what is still owed, and for 147 which server function. Rows of yours not in the yes stay waiting. Nothing lands before your lists end and I write the ready row."

**Read:** the decision at `915c89bdc`, the eight groups at `dd806fbbd`, and the long list it points to (`owner-polish-yes-2026-12-23.md`), which quotes the words. This lane's rows on both read the same as at `5baca989b`, the version before the answer.

### 1. Nothing contradicts what the owner read

Every sentence the two pages quote is in the patch, letter for letter, and every hash there is the hash of the present file.

**But the pages quote samples.** The words below are in the patches and on neither page. They were on `slice-patches/WORDS-before-after.md`, which the long list links to, in their present form before the answer. Whether the yes reaches them is not this lane's to say. **Recommendation:** ask the owner once, for this list.

| Row | Today | The patch |
| --- | --- | --- |
| 4, 38, 319 | 42 Algebra I question records | 42 Algebra I questions |
| | Q1 · freeResponse | Question 1 · Typed answer (the page shows only "Typed answer") |
| | guidedPractice, and the other purposes and levels by their code | Guided practice, and the app's own name for each |
| 4, 38, 319, 10, 42 | The code name of each other kind of question, such as `literal` | A name for each of the 55 kinds, such as "Literal equation"; the whole list is on the words page. "Other kind" for one not listed |
| 41 | Skills with evidence | Standards worked on |
| | structural complexity, independent of depth | the hardest questions they get right most of the time, 1 to 5 |
| | System signals, teacher confirmations, dismissals and actions remain separate in this append-only history. | What MathMaster noticed, and what a teacher confirmed, set aside or did. Entries are added, never changed. |
| 47 | Establishing Baseline (or "baseline"), also in Weekly Path, the level by course, and the name of a teaching group | Not enough work yet, in each (the page says "beside each student") |
| 147 | Cannot be assigned securely yet | Not ready to assign yet |
| | … is not available: this Test Cycle cannot be assigned securely yet. Fix what is listed under "Cannot be assigned securely yet" on this Test, then try again. | … is not available: this Test is not ready to assign yet. Fix what is listed under "Not ready to assign yet" on this Test, then try again. |
| | Secure Test can issue equivalent questions for every target | There are enough equal questions for the Test |
| | Test: configured or secure reference resolved | The Test is set up |
| | Review: configured | The Review is set up |
| | Corrections: policy-driven | Corrections are set up |
| | Retest: policy-driven secure phase | The Retest is set up |
| | Retest has parallel coverage for every target | There are enough equal questions for a Retest |
| | Every declared family can be privately graded on the server | Every question can be graded without showing its answer |
| | No secure answer key is serialized to student clients | No Test answers are sent to a student's device |
| | All 12 secure questions can render using their required MathMaster tools | All 12 questions can be shown with the tools they need |
| | Every secure question can render using its required MathMaster tool | Every question can be shown with the tool it needs |
| 154 | n=0; Diagnostic Level 6 is an alternate official pathway | 0 students have enough work to count. A Diagnostic Level 6 is another official way to qualify. |
| 169 | Each row links back to its authoritative workflow. | Each row has a button to the page where you finish it. |
| | completed | Completed |
| 227 | Active-minute ledger (PR #401) | Active minutes (the page says only that the ending goes) |
| | Before the PR #401 timer repair, students with the no-idle-timer support recorded no browser time. | Before MathMaster repaired its timer, students with the no-idle-timer support recorded no browser time. |

**Shown whole on the page, nothing more in the patch:** 151, 155, 158, 401, 407, 468.

### 2. The table

All verdicts are on `docs/handoffs/lanes/audit-three.md`, branch `claude/lane-audit-three`, under the date given.

| Row | Patch | sha256 | Verdict, audit three | Must stand on |
| --- | --- | --- | --- | --- |
| 4, 38, 319 | `TEKS-WORDS` | `eed474506017` | TAKE on the yes ("Grades and TEKS words, new cut") | main alone |
| the same | or `TEKS-WORDS-AFTER-ROW-4-BOTH` | `aadf58f34c40` | TAKE on the yes, 23 Dec 20:15 | `TEKS-ROW-4-BOTH` |
| 10, 42 | `GRADES-DETAILS-WORDS` | `83d96966317b` | CONFIRMED, 23 Dec 20:06 | main alone |
| 41 | `STUDENT-PROFILE-WORDS` | `5f67eff6e391` | TAKE on the yes, 23 Dec 20:08 | main alone |
| 47 | `NOT-ENOUGH-WORK-YET-WORDS` | `0cfa2335fc70` | TAKE on the yes, 23 Dec 20:24 | main alone |
| 147 | `TEST-CHECKS-WORDS` | `158bf53753b9` | TAKE on the yes, 23 Dec 20:06 | main alone |
| 151 | `PRACTICE-TEST-MESSAGE-WORDS` | `5155a757ff3b` | TAKE on the yes, 23 Dec 20:24 | main alone |
| 154 | `ANALYTICS-WORDS` | `2153a90419a6` | the same | main alone |
| 155 | `STUDENTS-INTRO-WORDS` | `53561c8f5c36` | the same | main alone |
| 158 | `PARENT-CONTACTS-WORDS` | `3ae5370f92a2` | the same | main alone |
| 227 | `CASE-REVIEW-WORDS` | `f07ff2f95263` | the same | main alone |
| 169 | `ACTION-CENTER-WORDS-AFTER-TABLE` | `42be09241860` | TAKE on the yes, 23 Dec 20:15 | `ACTION-CENTER-TABLE` |
| 401 | `ACTION-CENTER-STILL-CHECKING` | `4a9b612bf4de` | CONFIRMED ("The Action Center's missing rows, second re-cut") | `ACTION-CENTER-TABLE`, `ACTION-CENTER-EMPTY-WORDS` |
| 401 | or `ACTION-CENTER-STILL-CHECKING-AFTER-GROUP-4` | `e4a1e109293b` | CONFIRMED, 23 Dec 10:59 | landing file 04 |
| 407 | `STUDENT-ASSIGNMENTS-OPENS` | `7812a5ab86c8` | TAKE on the yes ("Two teacher-data patches") | main alone |
| 468 | `FAILURE-NOTICES-NOT-READ` | `092fae713174` | TAKE on the yes, 23 Dec 10:59 | main alone |

**What has run, the same for every row:** all joined on main `5083a3cd6aac`, tree `c322cfcc440f` (rows 4 and 169 in their first forms with the fixes joined by hand): 414 of 414 platform tests of the touched files and the ledger; switch ledger exit 0; browser jobs, see the entry of 23:10 and the end of the running list. Earlier: the 38 emulator suites on `716113f5d045`, tree `739ebffd7f64`, 37 exit 0 and one red, from the old cut of row 147, mended; first load, plain checks and tools tests on `7ce89961f5ce`.

**Still owed, for every row:** the rest of the 80 browser jobs, the full platform suite, first load, the plain checks and the 38 emulator suites on `5083a3cd6aac`. All are in the running queue.

**Owed by one row only:**

- **10 and 42:** the integrator's written go-ahead for 12 lines in `vite.config.js`. The form without them (`0d3945d75cd4`) must not land with `TEKS-WORDS`: together they add 8 and 21 bytes to the first load.
- **47:** 5 bytes on student Home and 8 on teacher Home when landed by itself. The long list names these bytes in its group table; the eight groups do not.
- **147:** a functions deploy, which is its own yes. The functions that send the words: `preflightTestCycleAssignment`, `preflightTestCycleCandidate`, `assignTestCycleSessions`, `attachTestCycleContract`, `runTestCycleBulkAction`, `publishAssignmentToClassrooms`, `publishAssignmentToClassroom`. Until it, the heading is new and the checks under it are old.
- **151 and 401:** main's own copy of the edited browser check has not been run on the patched app (`accessibilityTeacherScreens.mjs:597` for 151; `actionCenterReopenJourneys.mjs:91, 140`, which is row 379's edit under 401).
- **407 and 468:** nothing of their own.

### 3. Most of the word patches need a new cut after the fixes land

Each applies on main by itself. The owner's earlier yeses cover fixes to the same screens, and most words do not apply on top of them. Tried today, each pair, on `5083a3cd6aac`:

| Words | Do not apply after | What meets |
| --- | --- | --- |
| `TEKS-WORDS` | `TEKS-ROW-4-BOTH` (its second form does) and `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO` | code |
| `GRADES-DETAILS-WORDS` | `GRADES-DETAILS-QUESTION-TEXT` | code |
| `TEST-CHECKS-WORDS` | `TEST-CHECKS-FOLD` | code |
| `ANALYTICS-WORDS` | `ANALYTICS-FITS-THE-CLASS` | code |
| `PARENT-CONTACTS-WORDS` | `PARENT-CONTACTS-FORM` | code |
| `ACTION-CENTER-WORDS-AFTER-TABLE` | `ACTION-CENTER-EMPTY-WORDS`, `ACTION-CENTER-STILL-CHECKING` | code |
| `STUDENTS-INTRO-WORDS` | `STUDENTS-LIST-READS-CLEAR` | a ledger record |
| `PRACTICE-TEST-MESSAGE-WORDS` | `SECURE-EXAMS-BUTTONS` | a ledger record |
| `GRADES-DETAILS-WORDS` and `TEKS-WORDS` | each other: both add the file of kinds | the same new file |

**These five apply after each of the fixes, tried one at a time:** `STUDENT-PROFILE-WORDS`, `NOT-ENOUGH-WORK-YET-WORDS`, `CASE-REVIEW-WORDS`, `STUDENT-ASSIGNMENTS-OPENS`, `FAILURE-NOTICES-NOT-READ`.

**Recommendation:** the fixes land first; then this lane cuts the words once, as one set on that main, and audit three reads the set once. The joined tree under test already holds the result.

**Still waiting for the owner:** rows 195 (`PROCTOR-MONITOR-WORDS`) and 197 (`GRADE-EXPORT-REASON-WORDS`), and this lane's patches with no row on the page.

## 2026-12-23, 23:15 UTC: main's own CI on `5083a3cd6aac` finished red, in one browser job

- **Run 51418936180, first attempt: 99 jobs succeeded, 3 nightly jobs were skipped, 2 failed.** The two are `work-view-stage-4-certification / certify (android-landscape)` and the CI gate, which is red because of it.
- **What it said:** `dataModelingLab`: "resize/orientation changed mathematical state after changed a selection". The other 25 tools passed.
- **It is not from this lane:** main had none of these patches. With all of them joined, the same job exits 0 here, 26 tools of 26 (one run).
- **Not known:** whether it is chance or a real fault that shows sometimes. Not run again here on main alone. It speaks of a tool's state changing when the screen turns, so it is worth a look before it is called chance.
- **So for main alone:** each of the other browser jobs in the table below is a success on this main in that run, the two `forced-colours-lab` jobs included. `certify/android-landscape` is the one job red on main and green with the stack.

## 2026-12-23, 23:10 UTC: the first 47 of 80 browser jobs on the newest main

- **Main `5083a3cd6aac`, all patches joined, tree `c322cfcc440f`, rig `5b720c821`, CI's fonts, the real host blocked.** 45 jobs exit 0. Two exit 1: `forced-colours-lab/desktop` and `/phone`.
- **The two reds are the rig's known local row and nothing else:** in each, `forcedColorsSelfTest.mjs` exits 1 on `math-fixed-colour`, light, alone (red on main alone too, per the rig's `KNOWN-LOCAL-RESULTS.md`; not run again here on main), and the job's next command, `forcedColorsCertification.mjs`, exits 0 with 170 readings of 85 scenes.
- **Still to come on this main:** the other 33 jobs (started 23:07), first-load bytes, the plain checks, the full platform suite, the 38 emulator suites. Main alone: see the entry above.

| Job | Exit code with the stack | Seconds |
| --- | --- | --- |
| `accessibility-certification/browser-keyboard-sweep/chromebook-1` | 0 | 833 |
| `accessibility-certification/browser-keyboard-sweep/chromebook-2` | 0 | 839 |
| `accessibility-certification/browser-keyboard-sweep/chromebook-3` | 0 | 725 |
| `accessibility-certification/browser-keyboard-sweep/phone-1` | 0 | 666 |
| `accessibility-certification/browser-keyboard-sweep/phone-2` | 0 | 772 |
| `accessibility-certification/browser-keyboard-sweep/phone-3` | 0 | 627 |
| `accessibility-certification/browser-large-text/1` | 0 | 401 |
| `accessibility-certification/browser-large-text/2` | 0 | 316 |
| `accessibility-certification/browser-large-text/3` | 0 | 712 |
| `interactive-capability-certification/certify/capabilities` | 0 | 1042 |
| `live-challenge-option-b/browser` | 0 | 334 |
| `student-pass3-emulator-journeys/pass3-graph-feature-rush` | 0 | 415 |
| `student-pass3-emulator-journeys/pass3-graph-the-line` | 0 | 306 |
| `student-pass3-emulator-journeys/pass3-live-challenge-shell` | 0 | 630 |
| `student-pass3-emulator-journeys/pass3-systems-rush-screens` | 0 | 49 |
| `student-runtime-browser-gates/pass3-student-screens` | 0 | 536 |
| `student-runtime-browser-gates/radical-step-algebra/misses` | 0 | 317 |
| `student-runtime-browser-gates/radical-step-algebra/solves` | 0 | 330 |
| `student-runtime-browser-gates/radical-step-algebra/versions` | 0 | 328 |
| `student-runtime-browser-gates/radical-workshop` | 0 | 105 |
| `student-runtime-browser-gates/response-formats` | 0 | 235 |
| `student-runtime-browser-gates/student-runtime` | 0 | 965 |
| `student-runtime-browser-gates/student-runtime-2` | 0 | 1362 |
| `student-runtime-browser-gates/student-runtime-3` | 0 | 687 |
| `student-runtime-browser-gates/student-runtime-4` | 0 | 789 |
| `student-teacher-journeys/accommodation-review` | 0 | 18 |
| `student-teacher-journeys/every-question-renders` | 0 | 307 |
| `student-teacher-journeys/radical-server-grading` | 0 | 98 |
| `student-teacher-journeys/restored-draft-focus` | 0 | 241 |
| `student-teacher-journeys/step-algebra-operand` | 0 | 193 |
| `student-teacher-journeys/student` | 0 | 798 |
| `student-teacher-journeys/student-replays` | 0 | 702 |
| `student-teacher-journeys/student-representations` | 0 | 623 |
| `student-teacher-journeys/student-teaching` | 0 | 1116 |
| `student-teacher-journeys/submit-and-finish` | 0 | 108 |
| `student-teacher-journeys/teacher-drafts` | 0 | 797 |
| `theme-certification/forced-colours-lab/desktop` | 1, known local row only | 395 |
| `theme-certification/forced-colours-lab/phone` | 1, known local row only | 413 |
| `work-view-browser-matrix/work-view-matrix` | 0 | 582 |
| `work-view-stage-4-certification/certify/android-landscape` | 0 | 89 |
| `work-view-stage-4-certification/certify/android-narrow` | 0 | 23 |
| `work-view-stage-4-certification/certify/chromebook` | 0 | 131 |
| `work-view-stage-4-certification/certify/iphone-landscape` | 0 | 90 |
| `work-view-stage-4-certification/certify/iphone-portrait` | 0 | 24 |
| `work-view-stage-4-certification/certify/laptop` | 0 | 83 |
| `work-view-stage-4-certification/certify/tablet-landscape` | 0 | 97 |
| `work-view-stage-4-certification/certify/tablet-portrait` | 0 | 94 |

## 2026-12-23, 20:27 UTC: every patch of this lane has now been read; all accepted

- **Verdict, audit three, 20:25 UTC, in full:** "Audit three: all seven word patches and both second cuts (a393a3daf399, 1f5662145623): TAKE once the owner says yes. Each new sentence is true of what stands beside it. The seven joined on 5083a3cd6aac: ecc4ef2d5cd2, ledger 0, 3,075 related tests pass; first load sign-in 0, Student Home +5, Teacher Home +8, all from NOT-ENOUGH-WORK-YET-WORDS, so your page should ask the owner for those bytes. Raise only: (1) no test holds "1 student has": I made it "1 students have" and all stayed green. (2) "Not enough work yet" also shows for a student with 40 pieces of one kind of work, since a level needs 3 standards and 2 kinds. (3) In the weekly Path table it can stand twice, "Not enough work yet · Not enough work yet", as the old label did. (4) Home's class summary still says "still establishing a baseline" (classOverview.js:211). Clashes, second to land cut again: GRADE-EXPORT-REASON-WORDS with GRADE-EXPORT-OPEN-GRADES-NAMES; PRACTICE-TEST-MESSAGE-WORDS with SECURE-EXAMS-BUTTONS; NOT-ENOUGH-WORK-YET-WORDS with EV-1."
- **The correction below is closed:** the seven are read, their bytes unchanged. With them, each of the 41 patch files is on an audit's page by its present hash, or in this verdict. Two are not for landing as they are: `GRADE-EXPORT-SELECT-WORDS` is withdrawn, and `ACTION-CENTER-WORDS-AFTER-GROUP-4` waits for a new cut.
- **The question about the bytes, and raise 2, are now on the owner's page** (`slice-patches/WORDS-before-after.md`, part D), each with a recommendation. The rule is that nothing is added to the first load, so `NOT-ENOUGH-WORK-YET-WORDS` does not land by itself without the owner's yes to them.
- **Raises 1, 3 and 4 are not changed here.** The patches are read as they stand; a change means another cut and another read. 3 and 4 are in the polish notes.

| Lands first | Must then be cut again |
| --- | --- |
| `GRADE-EXPORT-REASON-WORDS` or `GRADE-EXPORT-OPEN-GRADES-NAMES` | the other |
| `PRACTICE-TEST-MESSAGE-WORDS` or `SECURE-EXAMS-BUTTONS` | the other |
| `NOT-ENOUGH-WORK-YET-WORDS` or `EV-1` (coordinator reports lane) | the other |
| `STUDENT-PROFILE-WORDS` or `EV-1` | the other |
| `SECURE-EXAMS-BUTTONS` or `PROCTOR-MONITOR-WORDS` | none: both second forms are ready |

## 2026-12-23, 20:24 UTC: CORRECTION: seven wording patches have been read by no audit

- **This lane told the lanes lead at 20:20 that every first-form patch has an audit's verdict. That was wrong.** Only some had been looked up. Now all 41 patch files have been, by their present hash, on every audit's branch. Seven are on none, by hash or by name:

| Patch | sha256 |
| --- | --- |
| `ANALYTICS-WORDS` | `2153a90419a6f1e43265204ce33b0170a2c403cf6bb78fb8bd5784ae2bb91a60` |
| `CASE-REVIEW-WORDS` | `f07ff2f95263e469d405fefd00f44497c3782452a83bf0e92ece90f9f60db503` |
| `GRADE-EXPORT-REASON-WORDS` | `a0e649c3ebc6f47ac6a9686e2d94c39975603380c2395dee97057634d62eaca7` |
| `NOT-ENOUGH-WORK-YET-WORDS` | `0cfa2335fc7053785596b88e5a1841bc831467529aff0db74aea645375bb35f8` |
| `PARENT-CONTACTS-WORDS` | `3ae5370f92a24cd663280d2799fa21208f0029092e3cacb0b2f432c9eecea6bf` |
| `PRACTICE-TEST-MESSAGE-WORDS` | `5155a757ff3b94d3c6214489e52e389ba74e4debc8d4799e804fb628b7704cd2` |
| `STUDENTS-INTRO-WORDS` | `53561c8f5c36639f66e43b04a2c0093c60e384db06ee473bc891b80754f9f3d9` |

- The two second forms cut at 20:20 are unread too, and audit three has them. The other 32 are named on at least one audit's page by their present hash; that a page names a patch is what was checked, not each verdict again.
- **Why it matters:** audit three's reading of J and C found one sentence in each that said something the code does not. These seven should be read the same way before the owner is asked. Audit three is asked, and the lead is told.

## 2026-12-23, 20:20 UTC: audit three takes the four unread cuts; a second form for the two proctor patches

- **Verdict, audit three, 20:15 UTC, in full:** "Audit three: you were right, none of the four was on my page. All read on 5083a3cd6aac: TAKE once the owner says yes. SECURE-EXAMS-BUTTONS c61bec35c6c4 (7657230ec560): "Submit asks first" is still there; proctorSubmitJourneys passes in both views; three breaks each red. PROCTOR-MONITOR-WORDS 5e68de11cd2f (b921a8bb1cc0): good, but it clashes with the first in the same line and ledger record, so have a second cut ready for whichever lands later. TEKS-WORDS-AFTER-ROW-4-BOTH aadf58f34c40 (fe8883737f28) and ACTION-CENTER-WORDS-AFTER-TABLE 42be09241860 (472ad60169a6) say what B and G say. Their ledger is 0 on their parents and 1 as one stack: two pull requests, or a record that joins them. I have not read TEKS-ROW-4-BOTH: if no audit has, ask for it."
- **`TEKS-ROW-4-BOTH` `58928eeaad0d` was read by audit one:** CONFIRMED, 09:56 UTC today, in the entry of that time.
- **The second forms, one for each order,** both on `5083a3cd6aac`, tables in `slice-patches/WORDS-before-after.md`:

| Patch | sha256 | Tree |
| --- | --- | --- |
| `PROCTOR-MONITOR-WORDS-AFTER-SECURE-EXAMS-BUTTONS` | `a393a3daf399f89929f2d19dda9024022f03bcb8f66a990dd115797436098f6b` | `9a6e46d52fffe65e26f1806a6eabb361dbfc9d4d` |
| `SECURE-EXAMS-BUTTONS-AFTER-PROCTOR-MONITOR-WORDS` | `1f566214562352dafb70ca7bf2885ba3c79d63a778c2d3bafaae24687006f13c` | `0723d276ce50f242074329fdc0fa4e79786e3ec2` |

- For each: ledger exit 0 on its parent, own tests pass, the proctor tests 8 of 8, lint 0. The two orders give the same files but for the wording of one ledger record. `ProctorLiveMonitor.jsx` is the same as in the joined tree the browser jobs are running on. Audit three is asked to read them.
- **Second forms land as a pull request of their own,** after the patch they follow: as one stack the ledger exits 1, on its parent 0.
- **Browser list on tree `c322cfcc440f`:** 2 of 80 done at 20:15, both pass (`browser-large-text/1` and `/2`).

## 2026-12-23, 20:15 UTC: which patches audit three has read, checked against its page

- **Verdict, audit three, 20:09 UTC, in full:** "Audit three: C 5f67eff6e391: TAKE once the owner says yes. Tree f6b675bc9954 matches, ledger 0, 7 pass. J 158bf53753b9 has the same verdict, sent already. I owe you nothing else."
- **Batch six and B already have verdicts on its page,** `claude/lane-audit-three`. This lane still had them down as waiting:

| Patch | sha256 | Verdict |
| --- | --- | --- |
| `FAILURE-NOTICES-NOT-READ` | `092fae713174` | TAKE once the owner says yes |
| `GRADE-EXPORT-NEEDS-REVIEW-WORDS` | `04d7f9cd05b4` | TAKE once the owner says yes |
| `GRADE-EXPORT-OPEN-GRADES-NAMES` | `5b5abcc081f2` | TAKE |
| `ACTION-CENTER-STILL-CHECKING-AFTER-GROUP-4` | `e4a1e109293b` | CONFIRMED, lands after landing file 04 |
| `ACTION-CENTER-WORDS-AFTER-GROUP-4` | `7ce4c36f7a96` | its ledger record must be cut again; waits for the integrator's new landing cut |
| B `TEKS-WORDS` | `eed474506017` | TAKE once the owner says yes |

- **Four cuts have been read by no audit in their present bytes.** Their hashes are on no audit's branch. Audit three is asked for them:

| Patch | sha256 | Why it was cut again |
| --- | --- | --- |
| `SECURE-EXAMS-BUTTONS` | `c61bec35c6c4` | #944 changed the same buttons; main's "Submit asks first" is kept |
| L `PROCTOR-MONITOR-WORDS` | `5e68de11cd2f` | the same |
| B's second form, `TEKS-WORDS-AFTER-ROW-4-BOTH` | `aadf58f34c40` | the words for every kind of question |
| G's second form, `ACTION-CENTER-WORDS-AFTER-TABLE` | `42be09241860` | for landing after the table patch |

## 2026-12-23, 20:14 UTC: J and N settled with audit three; where C meets EV-1; a landing file that is not this lane's

- **Direction, lanes lead, 20:10 UTC, in full:** "Audit three on your #901 re-cuts: N 83d96966317b and GRADES-DETAILS-QUESTION-TEXT 4271f8502313 CONFIRMED. STUDENT-PROFILE-WORDS (C) 572a842f9fc4: TAKE WITH ONE CHANGE, then the owner's yes: "how hard the questions are now" stands beside a number that means the hardest questions the student gets right most of the time; the audit's new wording is on its page, tried. Cut C again with it and its test; new hash to audit three and me, and give me the old and new sentence in full for the owner. Note also on your page: C clashes with the demo evidence lane's EV-1 in the same lines, so whichever lands second is cut again; tell that lane (session_01L3q7PPa99SVXNGavpporeK) which lines."
- **Verdict, audit three, 20:07 UTC, in full:** "Audit three: J 158bf53753b9: TAKE once the owner says yes. Tree 6247eb52e06e matches, ledger 0, 64 pass. N: I compared your record with my hand merge; they differ only in one line number inside it (+248, yours, is right). N stays CONFIRMED. For C, see my last message: one sentence."
- **Direction, lanes lead, 20:12 UTC, in full:** "J 158bf53753b9: audit three says TAKE once the owner says yes. One more for you if the branch is yours (tell me if it is not, and whose): slice-patches/landing/02-GROUP-2-grades.patch, "Polish group 2: Grades", c3549cfc34b2 on claude/lane-polish-fixes, no longer applies on 5083a3cd6aac. Only docs/plans/switch-ledger/src/app/teacher/gradebookTabView.jsx.json clashes: #901 created that file and the patch creates it too. Cut it again from main's file: keep main's 2 rows, add its 7 (9 rows; audit three made that in scratch: 01 with 02 gives 5a34f812d84a, ledger 0). It is the same record your N and QUESTION-TEXT touch, so write on your page that whichever of these lands second keeps all rows. New hash to audit three and me. Landing 01 af16b8459680 still applies."
- **C for the owner, in full.** Beside "Working difficulty" on a student's profile. On the screen today: "structural complexity, independent of depth". Proposed first: "how hard the questions are now, from 1 to 5". Proposed now: "the hardest questions they get right most of the time, 1 to 5".
- **C and EV-1:** `EV-1` (`36a0fefdb5e9`) is on `claude/lane-coordinator-reports-design`, the coordinator reports lane's, not the demo evidence lane's. Both change the box a student without a level gets, `StudentLearningProfileView.jsx` lines 144 to 152 on `5083a3cd6aac`. C's hint at 168 does not clash. With EV-1's switch on, its own sentence shows there in the old manner ("Until that is met, MathMaster will keep recommending..."); C does not reword it. Both lanes are told.
- **The landing file is not this lane's.** `claude/lane-polish-fixes` is pushed to by `session_01CM3eFnSrT5MdcY26ehVPu9`, by the lines in its commits. This lane may push only to its own branch, so it is not cut here. The lead is told.
- **The ledger record of `gradebookTabView.jsx`** is changed by four patches: landing 02, `GRADES-DETAILS-QUESTION-TEXT`, and N in its two forms (one of which lands). Main has 2 rows there since #901. **Whichever lands second or later is cut again and keeps every row already on main.**

## 2026-12-23, 20:09 UTC: audit three on N, the question text and C; one hint in C is changed

- **Verdict, audit three, 20:06 UTC, in full:** "Audit three to teacher data, on 5083a3cd6aac; all four trees match, ledger 0. N 83d96966317b and GRADES-DETAILS-QUESTION-TEXT 4271f8502313: CONFIRMED. NO-BUILD-SETTING 0d3945d75cd4 is N without its build part, and applies. STUDENT-PROFILE-WORDS (C) 572a842f9fc4 was not on my page, so I read all of it: TAKE WITH ONE CHANGE, then the owner's yes. The hint "how hard the questions are now, from 1 to 5" is not true of the number beside it: difficultyProfile.stableBand is the hardest band where the student got at least 70% of three or more right. Write "the hardest questions they get right most of the time, 1 to 5" in StudentLearningProfileView.jsx, studentProfileWords.test.mjs and the note. Tried, 7 pass. It clashes with EV-1 (held off) in the same lines of StudentLearningProfileView.jsx: the second to land is cut again. Raise only: "My Math Path" still shows "Scaffold / repair" or "Establishing baseline", and no test holds which value stands beside the name. J's one change is in my message of 20:00."
- **Read in the code and true:** `buildDifficultyProfile` in `src/platform/profile/studentLearningProfile.js:183-187`.
- **C, cut again on `5083a3cd6aac`:** sha256 `5f67eff6e391ba273635a798ba3782e8a5b698c4eb9df317a6aa2bc393c230ad`, tree `f6b675bc99548dd9f6633ef51b53592fb89717a3`. It replaces `572a842f9fc4`. Only that hint differs, in the three places named, and its key in the ledger record. Ledger exit 0, 7 of 7 tests, lint 0; with the old hint on the screen 1 of 7 fails. The owner's table has the new hint.
- **Joined tree now, on `5083a3cd6aac`:** `c322cfcc440fc0ba2755b2e9377becffe5ff8041`, ledger exit 0, 414 of 414.
- **The browser list had no job finished, so it began again at 20:08 on that tree.** The full platform suite and the emulator suites follow on the same one.

## 2026-12-23, 20:04 UTC: audit three on J: take, with one change; the change is made

- **Verdict, audit three, 20:00 UTC, in full:** "Audit three to teacher data. J, TEST-CHECKS-WORDS 39f8499c3cca: TAKE WITH ONE CHANGE, then the owner's yes. Tree matches, ledger 0; the edited line at 202 passes 8 of 8, and goes red with main's copy and with one word dropped on the server. THE CHANGE: "No answers are sent to a student's device" says more than the check reads, which is only the Test's own plan. Write "No Test answers are sent to a student's device" in functions/shared/testCyclePreflight.mjs, tests/platform/testChecksWords.test.mjs and your note's table. Tried: 64 tests pass. ALSO: main is now 5083a3cd6aac (#901). N, GRADES-DETAILS-WORDS f301cd506083, no longer applies: only the ledger record of gradebookTabView.jsx clashes. Main's 2 rows plus your 2 gives tree 43de87074336, ledger 0. J and B apply. Send both new hashes."
- **Direction, lanes lead, 20:05 UTC, in full:** "Audit three on J, TEST-CHECKS-WORDS 39f8499c3cca: TAKE WITH ONE CHANGE. "No answers are sent to a student's device" promises more than is checked; write "No Test answers…". Cut J again with that wording (and the test and the architecture page that quote it), new hash to audit three and me. Your four re-cuts for #901 are with audit three; it knows the new hashes." Done before it was read, both told. The architecture page quotes only the sentence about the tools, not this one, so it needed no change here.
- **J, cut again on `5083a3cd6aac`:** sha256 `158bf53753b91562caf86dadb5253cf8b3a295e64a7da383aa05457c4c178ae2`, tree `6247eb52e06e3df5a5aa24982c198ac00c24261e`. It replaces `39f8499c3cca`. Only that sentence differs, in the three places named, and the ledger record's key for it. Ledger exit 0, 64 of 64 tests, lint 0. The test goes red with the old sentence on the server.
- **For the owner:** the sentence in the before-and-after table is the new one. The question about J must be put with it.
- **N** was already cut again at 19:47: `83d96966317b`, tree `f00a5070b5a7`. That is not the tree audit three made by hand, `43de87074336`; the two merges of the ledger record have not been compared.
- **Joined tree with the new J, on `5083a3cd6aac`:** `dba7798ad79a0d8e1b2bb32e24da36423fd70f61`, ledger exit 0, 414 of 414 on the platform tests the patches touch, the ledger's own and #901's two. The 18 fixes are unchanged.
- **Plain checks on `7ce89961f5ce`:** every one exit 0 on both trees, the 18 fixes (`40538874e216`) and everything with the 19:21 J (`63680c4ee0fb`): `tests/tools` 2,031 of 2,031, and 21 more.
- **The full platform suite had 3 of 24 parts done on the tree with the old J. This lane ended it there,** and it runs whole on `dba7798ad79a`, after the browser jobs. The browser jobs began at 20:02 on `dba7798ad79a`: the 47 first, then the 33.

## 2026-12-23, 19:49 UTC: the build comparison for #901; a leftover process of this lane stopped

- **Ruling, lanes lead, 19:48 UTC, in full:** "THE BUILD COMPARISON for #901 is in, from the runner lane: 7ce89961f5ce against 5083a3cd6aac, name and time held still. 14 built files differ, all in content: App and index; classModel; teacherScreenClasses (new); TeacherHome, TeacherWorkspace, ClassContextBar, assignmentsTabView, gradebookTabView, StudentProfileDrawer, teacherKit, workspaceAssignmentActions, LessonPreflightModal, preflightV5Review. No question tool and no marking file. FIRST LOAD of main itself, by content, against 7ce89961f5ce: sign-in +24 bytes, student home +653, teacher home +970. So ALWAYS state your first-load bytes against the main you built on and name it; a figure against an older main is now wrong by these amounts. 7ce89961f5ce will have no CI result (its run was cancelled). No further comparison is needed from anyone. WHICH JOBS #901 truly reaches, for after your list ends (as point 3 of my 19:45): every job on the teacher test school (fakeFirestore.js and fixture.js changed), the teacher journeys, the accessibility jobs on teacher screens, the new-teacher view, and any job that opens Pre-Flight or the student profile drawer. Student tool jobs do not, unless your driver shows otherwise. CI's list has one new command, colleagueClassJourneys.mjs in the journeys workflow: include it in the teacher jobs you run on 5083a3cd6aac. A WARNING, learned twice in the last hour: do NOT pause ci.mjs (kill -STOP) to hold or re-order a queue; the system ends a paused runner and the jobs in hand lose their result. Stop it and run the same line again: what passed is kept."
- **No change to the plan:** all 80 browser jobs run on `5083a3cd6aac`, and the runner's list there has the new command. First-load bytes are measured once more on that main, before the emulator suites.
- **Not a finding:** a tools run on the 18 fixes on `716113f5d045` shows 3 fails of 1,997. This lane stopped that stage at 19:41 and the three files were ended by the stop (`SIGTERM`). The same tests on `7ce89961f5ce`: 2,031 of 2,031.
- **This lane's own leftover:** the script of that stage was not stopped with it and went on for six minutes in the same folder as the new one. It only read files; it was stopped at 19:48 before its build step. The measurements and checks of the new stage do not depend on it.

## 2026-12-23, 19:50 UTC: main `5083a3cd6aac` (#901): four patches cut again, ledger records only

- **Ruling, lanes lead, 19:45 UTC, in full:** "MAIN MOVED AN ELEVENTH TIME: 5083a3cd6aac95c48951c8bc15d2cf4bf755cd4c at 19:27 UTC (#901, a teacher sees their own classes). Its CI run 51418936180 is pending. This one touches many TEACHER files, so teacher-side lanes should expect clashes. FILES #901 CHANGED: functions/shared/classModel.mjs; src/App.jsx; src/TeacherHome.jsx; src/app/teacher/: TeacherWorkspace.jsx, assignmentsTabView.jsx, feedbackReleaseHold.js, gradebookTabView.jsx, useTeacherAnalytics.js, workspaceAssignmentActions.js, controls/assignmentLibraryControls.js, controls/attendanceExtensionControls.js, controls/dolClassControls.js; src/components/teacher/: ClassContextBar.jsx, LessonPreflightModal.jsx, StudentProfileDrawer.jsx; NEW src/platform/teacher/lessonClassSave.js and teacherScreenClasses.js; the ledger record of each of these; tests: browser teacherWorkflow/colleagueClassJourneys.mjs (new), fakeFirestore.js, fixture.js; platform feedbackReleaseHold, teacherScreenClasses (new). WHAT YOU DO: 1. STOP NOTHING. A list, suite or emulator run that is going stays FIXED on its main. 2. In a pause between jobs: say whether each patch of yours applies on 5083a3cd6aac with the same sha256, whether any shares a file or a ledger record above, and your ledger result there. A clash is cut again from MAIN'S file with your diff on top, never your file whole, and goes to its audit again; tell me at once. Remember the class lists in TeacherWorkspace, Home and the class pickers are the integrator's: a patch of yours that reaches into what #901 changed there needs its word. 3. THE PASS NOW RUNNING IS THE LAST FULL PASS of your browser list. For this move and every later one you run, after your list ends, on the newest main then: (a) the browser jobs the move TRULY reaches, decided by reading the driver, not by a wide word search (for #901: the teacher jobs through fakeFirestore.js and fixture.js, which changed, so every job on the teacher test school; and jobs that open TeacherHome, the teacher workspace, the class bar, Pre-Flight or the student profile drawer); (b) jobs whose servers run changed code (classModel.mjs is shared with functions); (c) your top tree's platform and emulator suites once. Jobs NOT STARTED that fall under (a) or (b) run once, at the end, on the newest main. CI's own run on the pull request is the final word before a merge. 4. One build comparison is enough, 7ce89961f5ce against 5083a3cd6aac, name and time held still, with first-load bytes: the runner lane, please; others need not. No reply needed unless point 2 finds something."
- **Four patches share a file and its ledger record with #901.** Their code still applied as it was, on main's file, one line lower. Only the ledger record clashed: main now has a record for the same file. Each is cut again on `5083a3cd6aac`; main's own entries stay, and this lane's stand beside them. No line of code, words or test changed.

| Patch | Shared file | New sha256 | Tree | Replaces |
| --- | --- | --- | --- | --- |
| `GRADES-DETAILS-QUESTION-TEXT` | `gradebookTabView.jsx` | `4271f8502313a6e09685227a2bf7c6b33444dfb986e39fce4c68602863f2f2de` | `2546121447da506e8a7760e87d4e8d27dd38e333` | `f5eba2b77e3d` |
| N `GRADES-DETAILS-WORDS` | the same | `83d96966317b74e1aac81afb9fe4050fe36be22a17dea3f397e2a9dc50737c16` | `f00a5070b5a76a071cbbccca3f6f6676affb0f14` | `f301cd506083` |
| N without the build setting | the same | `0d3945d75cd4f12041e51329119298443f0c69ec1e2ec15aa5cc74521dbfe74f` | `bd9b8aa7ff75c9b59351d467464588591162b4d9` | `42a6d28f8e61` |
| C `STUDENT-PROFILE-WORDS` | `StudentProfileDrawer.jsx` | `572a842f9fc48cf48d64d76f4f4861f8fd73e6245216feb0e56bb0cf2db27601` | `963ec7e72a2c58f8ed3d7073716d23446233599a` | `17dd8e1bb26e` |

- For each: ledger exit 0, its own tests pass (3, 8, 7, 7), lint exit 0.
- **None reaches into the class lists.** In `gradebookTabView.jsx` #901 changed the period picker; the patches change a student's question cards. In `StudentProfileDrawer.jsx` #901 changed the "no class record" line; C changes other lines.
- **The other 35 apply with the same sha256:** 28 alone, seven only on another patch. None shares a file.
- **Joined trees, ledger exit 0 for both:** the 18 fixes `7e37080a62627bcda12adf0de278f6c665bf0c86`; with the wording patches `d1f9ae5bc6f371ab19c9f1f14704d80b9ebf1133`. The same change as on `7ce89961f5ce`, line for line outside the ledger. Platform tests the patches touch, the ledger's own and #901's two: 414 of 414.
- **First load, main `7ce89961f5ce`, gzip with names held still:** sign-in 0; student home -14 bytes with the fixes, -9 with everything; teacher home -1,789 with the fixes, -1,781 with everything. Budget check exit 0 on all three builds.
- **What runs where:** the tools tests and plain checks in hand finish on `7ce89961f5ce`. The full platform suite and all 80 browser jobs had not started, so they run once on `5083a3cd6aac`, tree `d1f9ae5bc6f3`. Most of the 80 use the teacher test school, which #901 changed. The list is still 80 jobs; one has a new step, `colleagueClassJourneys.mjs`. The plain checks and the 38 emulator suites run there last.

## 2026-12-23, 19:42 UTC: all 38 emulator suites have run on `716113f5d045`: 37 pass, one red, already mended

- **Tree `739ebffd7f64` on main `716113f5d045`,** every suite of `full-platform-suite.yml`, no network: 37 exit 0. The rules suite is 481 of 481, callable boundaries 113 of 113.
- **`test:challenge-finish`: exit 1, 709 of 710; main alone exit 0, 710 of 710.** It is the one line patch J left behind, mended in the new cut (entry of 19:21). That tree still had the old J. With the new J only the test file concerned has been run, 8 of 8; the whole suite runs again on `7ce89961f5ce`.
- Main alone was run here only for the red suite. The other 37 have no main-alone run beside them.
- **Started at 19:41 on `7ce89961f5ce`, tree `63680c4ee0fb`:** first-load bytes, tools tests, plain checks, the full platform suite; then the 80 browser jobs; then the 38 suites again.

## 2026-12-23, 19:23 UTC: the build comparison for `7ce89961f5ce`; this lane's plan already fits

- **Ruling, lanes lead, 19:24 UTC, in full:** "THE BUILD COMPARISON for main's tenth move is in, from the runner lane: 716113f5d045 against 7ce89961f5ce, name and time held still. 34 built files differ by hash, but only THREE in what they do: assets/StepByStepAlgebraCore, assets/MultiRelationAlgebraCore and assets/QuestionEngine (the linear-intercepts screen, one small change). The other 31 (App, LessonPreflightModal, teacherKit, LiveChallengeStudent and the like) differ only in the short names the build gives to imports; with those taken out nothing is left. So do not be alarmed by 34. FIRST LOAD of main itself, by content: sign-in 0, student home +8, teacher home +8 bytes against 716113f5d045 (the short names). State your own first-load bytes against the main you built on, always naming it. No further comparison is needed from anyone. RULING for after your list ends (stop nothing now): run again once on 7ce89961f5ce, or whatever main is newest then, (a) every browser job that opens the step solver, multi-relation algebra or linear intercepts, or reaches them through equationWorkspacePlanner or stepAlgebraDriver: the same search as my 18:31 rule, with linear intercepts added and Pre-Flight, the systems workspace and the Representation Bridge taken out unless they open one of the three; (b) every job that marks a step through a test server or the real functions, since the server's step marking changed; (c) your top tree's platform and emulator suites once. A job that only opens other question screens stands; that narrower reading is my judgement and is labelled so on the board. Still owed now: your answer to point 2 of the 19:20 notice if a patch of yours does not apply on 7ce89961f5ce or shares one of #951's files."
- **Ruling, lanes lead, 19:28 UTC, in full:** "A saving, asked by the accessibility lane and granted to every lane. A job in your list that has NOT STARTED yet and falls under (a) or (b) of my 19:24 ruling (opens the step solver, multi-relation algebra or linear intercepts, or marks a step through a server) may run ONCE, on 7ce89961f5ce, in place of running on 716113f5d045 first and again afterwards. Move such jobs to the end of your queue and run them there on the newest main at that time. Every other job finishes on the main your list is fixed on. Nothing that is running is stopped. Each result labelled with main and tree, and your page says which jobs were moved. No reply needed."
- **No browser job of this lane has run on `716113f5d045`.** All 80 were still to start, so all 80 run once, on `7ce89961f5ce`, tree `63680c4ee0fb`: the moved jobs are the whole list, not only those of (a) and (b), so that it rests on one tree. The full platform suite had not started either and runs there too. The emulator suites finish on `716113f5d045` and run once more there at the end, for (c).
- **Point 2 was answered:** every patch applies and none shares a file of #951.

## 2026-12-23, 19:21 UTC (the "19:30 entry" in messages): patch J broke one of main's emulator tests; cut again. Main is `7ce89961f5ce`, every patch applies

- **Found by the longer emulator list:** `npm run test:challenge-finish`, 709 of 710 with my patches, 710 of 710 on main `716113f5d045` alone. J, `TEST-CHECKS-WORDS`, changes a sentence that `tests/integration/testCycleRichToolCertification.test.mjs:202` compares whole. That test needs the emulator, and this lane had not looked for the old words outside the platform and browser tests.
- **J is cut again on `7ce89961f5ce`:** sha256 `39f8499c3ccaaaeb0b909b98e7a5c4b9ad591cc1c423d3f43c76192cceb5c7f4`, tree `6c0d10aebfeda1e232849e4554cd1f692907dc19`, ledger exit 0, its platform tests 64 of 64, lint exit 0. It replaces `f8c8adb7bb49`. The words on screen are the same.

| Named test edit | Old | New | Main's own copy on the patched app |
| --- | --- | --- | --- |
| `testCycleRichToolCertification.test.mjs:202` | "All 7 secure questions can render using their required MathMaster tools" | "All 7 questions can be shown with the tools they need", as exact | exit 1, 7 of 8, at 202 only |

With the new line: exit 0, 8 of 8, in the emulator, no network. `docs/architecture/secure-rich-question-runtime.md` quotes the sentence and changes with it. Audit three reads this edit; the words wait for the owner's yes as before.

- **Searched for the same fault in every patch:** 162 pieces of text that the joined patches take out of `src/` and `functions/`, looked for in every test and script. No other test still expects one; the rest of the hits are this lane's own tests, which say the old words are gone. A test that builds a sentence from parts could escape such a search; the full suites are the proof.
- **Ruling, lanes lead, 19:20 UTC, in full:** "MAIN MOVED A TENTH TIME: 7ce89961f5ce50c0ca5306495a7dc7b5bd30cfa0 at 19:13 UTC (#951, step credit is for progress toward the answer). Its CI run 51415983967 is pending. Finished green CI now exists on five mains, newest 6cfea1a5890e (run 51390600156: 101 success, 0 failed, 3 skipped); 716113f5d045's run is still going. FILES #951 CHANGED: src/StepByStepAlgebraCore.jsx, src/MultiRelationAlgebraCore.jsx, src/LinearInterceptsOrchestrator.jsx; functions/shared/serverGrading/stepAlgebraStepVerification.mjs and a new stepProgress.mjs; their five ledger records and a note under docs/plans/switch-ledger; docs/architecture/SERVER_GRADING_COVERAGE.md; tests: platform linearInterceptsOrchestrator, radicalEquationGrading, serverDecidesEveryMark, stepProgress (new), stepSubmissionServerVerification, tools stepAlgebraStepCredit. WHAT YOU DO, and this rule now holds for every lane and every later move: 1. STOP NOTHING. A browser list, a suite or an emulator run that is going is FIXED on the main it runs on. Finish it there, each result labelled with main and tree. 2. Now, in a pause between jobs (it is short): say whether each of your patches applies on 7ce89961f5ce with the same sha256, whether any touches one of the files above or its ledger record, and your ledger result there. A patch that does not apply, or shares a file, is NOT re-cut by taking your file whole: start from main's file. Tell me at once; it goes to your audit again. 3. After your list ends, on the newest main then: run again only (a) the browser jobs that a build comparison between your list's main and that main names, by the search of drivers, helpers and pages in my 18:31 rule (for this move expect the same step-algebra family as last time: nearly every job that opens the step solver, multi-relation algebra or linear intercepts), (b) jobs whose test server or real server functions mark a step, since the server marking changed, and (c) your top tree's platform suite and emulator suites once. 4. The first lane to build 716113f5d045 against 7ce89961f5ce (name and time held still) tells me which built files differ and the first-load bytes; I pass it on. One lane is enough: the runner lane, please, since its list is main alone; others need not. No reply needed unless point 2 finds something."
- **Point 2:** every patch applies on `7ce89961f5ce` with the same sha256 (J too, in its old cut): 32 alone, seven only on another patch. None touches a file of #951 or its records. Joined trees, ledger exit 0 for both: the 18 fixes `40538874e2160a5951fa0de664eb54f438522d1a`; with the wording patches and the new J `63680c4ee0fb435872db276e227d0c7e2cd74db6`. Platform tests the patches touch, the ledger's own and those #951 changed: 482 of 482.
- **First load, main `716113f5d045`, gzip with names held still:** sign-in 0; student home -13 bytes with the fixes, -8 with everything; teacher home -1,788 with the fixes, -1,780 with everything. Budget check exit 0 on all three builds. No kind list or other wording reaches sign-in.
- **What runs where now:** the emulator loop in hand finishes on `716113f5d045`, tree `739ebffd7f64`. Nothing after it had started, so the rest runs once on `7ce89961f5ce`, tree `63680c4ee0fb`: first-load bytes, tools tests, plain checks, the full platform suite, all 80 browser jobs, then all 38 emulator suites once more.

## 2026-12-23, 18:38 UTC: the first 33 browser jobs are finished: 30 pass, 3 known local reds

All in CI's fonts, with the 18 fixes and the wording patches together. They run once more on `716113f5d045`.

| Tree and main | Jobs | With the stack | Main alone |
| --- | --- | --- | --- |
| `c6f5fa9022df` on `dc8f618d28a3` | 15 accessibility jobs (named in the 16:58 entry) | all exit 0 | exit 0, CI run 51364901775 |
| `0127f6970f65` on `c31cb695c453` | 15 of 18 (the 13 of the 18:21 entry, `pass3-student-journeys`, `work-view-opener-cover`) | all exit 0 | CI has no finished run on this main |
| the same | `teams-family-emails` | exit 1: two drivers exit 9, `REACHED`, no failed check | the known row was shown in this kind of container on main `2e9ff54b9927`, not on `c31cb695c453`; the job passes on CI on `dc8f618d28a3` |
| the same | `forced-colours/desktop` and `/phone` | exit 1: the self-test only, at `math-fixed-colour`, light; the certification itself exits 0 | the known row was shown in this kind of container on main `2e9ff54b9927`, not on `c31cb695c453`; the job passes on CI on `dc8f618d28a3` |

- **N's two other named check edits pass in CI's fonts:** `accessibilityTeacherScreens.mjs:844` in the ratchet, both contrast jobs, teacher large text 1 to 3 and the forced-colours certification, desktop and phone; `teacherScreensA11ySweep.mjs:252` in the three sweeps. With `teacher-case-review`, all three edits have now passed.
- Not yet run: main's own copy of the browser checks for O and I on the patched app; the nightly endurance job. The size comparison, emulator suites, plain checks and platform suite on `716113f5d045` started at 18:37.

## 2026-12-23, 18:32 UTC: all 33 run again; the whole list of 80 will rest on one tree

- **Ruling, lanes lead, 18:31 UTC, in full:** "Last addition to point 2, from the student-polish audit: pass3-live-challenge-shell (liveChallengeShellQa.mjs) solves a Solver Race in Step Algebra's real workspace, each step graded. A word search misses it because it comes in through the helper equationWorkspacePlanner.mjs. Browser files that name that helper on 716113f5d045: liveChallengeShellQa, questionFamilyCases, secureExamNavigation (pass3-secure-screens), showTheStep, systemsBackSubstitution, systemsWorkspaceDriver. SO THE RULE IS NOW TURNED ROUND: every finished browser job runs again once on 716113f5d045, last in your queue, UNLESS your page shows a search of its driver, its helpers and the pages it opens, ignoring case, that finds none of: step algebra, radical, systems workspace, Representation Bridge, worked example, Pre-Flight, equationWorkspacePlanner, stepAlgebraDriver. A job that stands is listed on your page with that search. If in doubt, run it. No reply needed."
- **No job is left standing.** Six of the seven jobs of the entry below start on the demo school, whose pages can open every one of those tools, so the search cannot clear them. Only `teams-family-emails` comes out clean, and it takes a minute, so it runs too.
- **So all 80 browser jobs run on one tree:** `739ebffd7f64` on main `716113f5d045`, rig `5b720c821`. The 47 that have not started go first, then the 33.
- The results on `dc8f618d28a3` and `c31cb695c453` stay in the entries below as evidence for those mains.

## 2026-12-23, 18:30 UTC: five more finished jobs run again, 26 in all; 7 stand

- **Ruling, lanes lead, 18:29 UTC, in full:** "One more job under point 2, found by the student screens lane: pass3-secure-screens. Its driver secureExamNavigation.mjs makes moves in Step Algebra inside a secure Test. Several lanes left a finished pass3-secure-screens standing on an older main: it runs again once on 716113f5d045, at the end of your queue. General lesson: do not decide by the job's name or by one word in the driver; search the driver and the pages it opens, ignoring case, for step algebra, radical, systems workspace, Representation Bridge, worked example and Pre-Flight. No reply needed."
- **This lane had left it standing.** The drivers of all 12 standing jobs were searched as the ruling says. Five go again:

| Job | Why |
| --- | --- |
| `pass3-secure-screens` | named in the ruling |
| `browser-readability` | `darkModeCertification.mjs` opens Step Algebra and the systems workspace |
| `honors-ccmr` | both drivers run the lesson Pre-Flight |
| `pass3-student-journeys` | `practicePassSwitchJourneys.mjs` and `setupGuardJourneys.mjs` run Pre-Flight; `resizeLoopJourneys.mjs` opens the systems workspace |
| `pass3-test-cycle-lifecycle` | could not be placed: its driver names `secureExamNavigation.mjs` |

- **The 7 that stand:** `app-urls`, `district-id`, `private-controls`, `student-grade-journeys`, `teacher`, `teacher-case-review`, `teams-family-emails`. In five no driver names any of those tools. `teacher` only reads a list of worked examples by skill. `teacher-case-review` shows a finished step-algebra answer to the teacher and marks nothing. The search covered the drivers themselves; the demo school's shared pages can open every tool, so they tell nothing about one job.

## 2026-12-23, 18:28 UTC: four more finished jobs run again, 21 in all

- **Ruling, lanes lead, 18:27 UTC, in full:** "An addition to point 2 of my 18:25 ruling, found by two lanes reading their drivers. These FINISHED jobs open the step solver, the systems workspace, the Representation Bridge or Pre-Flight, so they fall under point 2 and run again once on 716113f5d045: - the accessibility jobs: ratchet, contrast-and-targets, contrast-dark, keyboard-and-names, large-text/1 to /3, teacher-large-text/1 and /2, forced colours (drivers accessibilityCertification.mjs, hostAccessibility.mjs, studentShellLargeText.mjs, the large-text and tool-keyboard drivers, accessibilityTeacherScreens.mjs, accessibilityTeacherLandmarks.mjs); - the Lab's jobs; Work View stage 4 and the Work View matrix; workViewOpenerCover.mjs; student-runtime (toolFocusAndUndo.mjs); student-teaching. If you kept a finished result for any of these on an older main, check the driver and run it again. A job you cannot place: run it again, do not guess. Earlier results stay in your file as evidence for their own mains. No reply needed."
- **Added to the 17 of the entry below:** `browser-teacher-large-text/2`, named in the ruling; and `browser-accessibility-new-teacher-view`, `browser-teacher-a11y-sweep/1` and `/3`, which share those drivers' scenes and could not be placed from their logs.
- **The 12 that stand on their trees:** `pass3-test-cycle-lifecycle`, `pass3-secure-screens`, `app-urls`, `district-id`, `honors-ccmr`, `pass3-student-journeys`, `private-controls`, `student-grade-journeys`, `teacher`, `teacher-case-review`, `teams-family-emails`, `browser-readability`.
- The rest of the ruling's list (large text 1 to 3, Work View, student runtime, student teaching) has not started here, so it runs once, on `716113f5d045`.

## 2026-12-23, 18:26 UTC: the finished jobs that run once more on `716113f5d045`

- **Ruling, lanes lead, 18:25 UTC, in full:** "THE BUILD COMPARISON IS IN, from eight lanes that agree: between main 6cfea1a5890e and main 716113f5d045 exactly TWO built files differ, assets/stepAlgebraEquationVerdict.js and assets/editorPreflightWorker.js (the build's own manifest differs in order only). First load of sign-in, student home and teacher home: 0 bytes, no file. No further comparison is needed from anyone. RULING, which jobs need 716113f5d045: 1. A job NOT YET STARTED runs once on 716113f5d045. That is unchanged and covers most of every list. 2. A FINISHED browser job keeps its result on its tree UNLESS it does one of these: marks a step-algebra or radical step (in the browser or through a server); opens the step solver, multi-relation algebra, the systems workspace, the Representation Bridge, the worked-example player or the checkpoint words of step algebra; or runs the question editor's check or Pre-Flight. From the rig's list that is at least: the radical and step-algebra jobs, systems-substitution-browser, radical-workshop, student-teaching, question-editor and the linear multiple-representations driver. Such a finished job runs again once on 716113f5d045. 3. A finished job that only opens a question screen, and so loads the changed file without marking a step, stands. This narrower reading is my judgement, not something the build proves; it goes on the board as such, labelled, and the integrator may ask for more. 4. Emulator suites and the platform suite: a run already finished on an older main stands for now with its main named; the top tree of your landing order still owes one run on the newest main before READY. Label every result with its main and tree, as before. No reply needed unless a finished job of yours falls under 2: then say which."
- **Seventeen of the 33 run again once on `716113f5d045`, last in the queue:**

| Why | Jobs |
| --- | --- |
| Runs the question editor's check or Pre-Flight | `question-editor`; and the lesson Pre-Flight scenes of `browser-teacher-large-text/1` and `browser-teacher-a11y-sweep/2` |
| Marks or enters step-algebra steps | `pass3-student-screens-2`, `pass3-test-cycle-rich-tools` (the real server functions) |
| Opens the step solver, systems workspace or Representation Bridge | the three math tools lab jobs, `browser-focus-not-obscured`, `browser-accessibility-ratchet`, `-contrast-and-targets`, `-contrast-dark`, `-keyboard-and-names`, `forced-colours/desktop` and `/phone` |
| Loads the Path coverage screen, changed on `c31cb695c453` | `browser-teacher-large-text/3`; and the ratchet and both contrast jobs above |
| Taken to be safe: its log does not say which tools it opens, and it had not finished | `work-view-opener-cover` |

- They were found by the scene and tool names in each finished job's own log. The other 16 stand on their trees. The lead's narrower reading (point 3) is a judgement, not something the build proves.
- **`forced-colours/desktop`, on `c31cb695c453`: exit 1, the known local row.** `forcedColorsSelfTest.mjs` exits 1 at `math-fixed-colour`, light, and only there; `forcedColorsCertification.mjs` exits 0. `pass3-student-journeys` exit 0 on the same tree.

## 2026-12-23, 18:21 UTC: main moved to `716113f5d045`; nothing here changes; 29 browser jobs done, 28 pass

- **Ruling, lanes lead, 18:20 UTC, in full:** "MAIN MOVED AGAIN at 18:02 UTC (#949, odd root powers in step algebra). Hash from git, never from this message: git ls-remote origin refs/heads/main (it begins 716113f5d045). Outside ledger records, three files: functions/shared/serverGrading/stepAlgebraEquivalence.mjs, functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs, and a new test tests/platform/stepAlgebraOddRootPowers.test.mjs. No file under src/ by name; but both changed files are marking code that the app and the test servers import, so do not assume no built file differs: the first lane to build both mains with name and time held still, tell me which built files differ and I pass it on. WHAT TO DO: nothing moves. A started browser list stays where it is. Check that your patches apply (same sha256, tree, ledger on parent and whole stack) and write it in your status file. Tell me ONLY if a patch of yours touches one of those two files or their ledger records, or the new test goes red on your stack. Jobs that need this main: those that mark a step-algebra or radical answer through the real server functions, the demo school's test server, or in the browser (radical-step-algebra, radical-server-grading, step-algebra-operand and the like), unless the build comparison shows otherwise. GREEN CI, read by me on both pages: c9734b4b6bbe, 480698680928, 0d0883f236ff, dc8f618d28a3. 6cfea1a5890e's run 51390600156 at 18:16: 93 success, 0 failed, 7 running. c31cb695c453 has none. The new main's run 51401644596 is pending. No reply needed otherwise."
- **Every patch applies on `716113f5d045`, same sha256:** 32 alone, seven only on another patch, as before. No patch touches a file that main changed.
- **Joined trees on `716113f5d045`, ledger exit 0 for both:** the 18 fixes `cee4dbd93bdb7cbecee025f97b422ce93e51305b`; fixes and wording patches `739ebffd7f647402d1d51d4f88df3fa74deed55e`. The same change as on `6cfea1a5890e`, line for line outside the ledger. The platform tests the patches touch, the ledger's own and the new test: 407 of 407 on the second tree.
- **Browser jobs finished on `c31cb695c453`, tree `0127f6970f65`, rig `5b720c821`: 14 of 18.** Thirteen exit 0: both test-cycle jobs, `pass3-secure-screens`, `pass3-student-screens-2`, `teacher`, `question-editor`, `teacher-case-review`, `district-id`, `honors-ccmr`, `private-controls`, `app-urls`, `student-grade-journeys`, `browser-readability`.
- **One red, the known local one: `teams-family-emails`, exit 1.** `teamsEmailPage.mjs` and `teamsReportCardPage.mjs` exit 9 with `REACHED` lines and no failed check: the drivers answer that address themselves inside the browser, and nothing got out (KNOWN-LOCAL-RESULTS.md, first row). `teamsFailureNotices.mjs` exit 0.
- **What has not started moves to `716113f5d045`:** the size comparison, the 38 emulator suites, tools tests, plain checks, the full platform suite, the other 47 browser jobs (they hold `radical-step-algebra`, `radical-server-grading` and `step-algebra-operand`) and the five to run once more. A build of `6cfea1a5890e` is compared with it file by file.

## 2026-12-23, 17:22 UTC: main moved to `6cfea1a5890e`; my list of emulator suites was short, now CI's whole list

- **Ruling, lanes lead, 17:20 UTC, in full:** "MAIN MOVED AGAIN at 17:09 UTC (#952, delete sees moved students). Hash from git, never from this message: git ls-remote origin refs/heads/main (it begins 6cfea1a5890e). Six files: functions/authoringFunctions.js, its ledger record docs/plans/switch-ledger/functions/authoringFunctions.js.json, a ledger note, and three platform test files (singleClassGuard, studentWorkAnywhere, testCycleSecureWorkflowWiring). No file under src/, no lesson, bank or browser file. WHAT TO DO: nothing moves. A running or started browser list stays where it is. Check that your patches apply on the new main (same sha256, tree, ledger on parent and whole stack) and write it in your status file; tell me ONLY if a patch of yours touches functions/authoringFunctions.js or its ledger record, or one of those three tests goes red on your stack. Jobs that need this main: only those that delete or archive a lesson through the real server functions or the demo school's test server. MAINS WITH FINISHED GREEN CI, read by me, both pages each: c9734b4b6bbe, 480698680928, 0d0883f236ff, and now dc8f618d28a3 (run 51364901775: 101 success, 0 failed, 3 skipped). c31cb695c453 will never have one (its run was cancelled). The new main's run 51390600156 has only started. A CHECK FOR EVERY LANE, found by the goal lane in its own list: "all of CI's browser jobs" means the list the rig gives with NO filter: ci.mjs <checkout> --base <main> --list, and no --only. Its own list of 57 was 23 short of the 80 CI would run. Compare yours now, and tell me if yours was short; nothing is ready on a short list. The same for the node side: full-platform-suite.yml runs more emulator suites than six. FOR YOUR OWNER-FACING NUMBERS: first-load bytes move by a byte or two whenever main moves; always give them with the main they were measured on."
- **Every patch applies on `6cfea1a5890e`, same sha256:** 32 alone, seven only on another patch, as before. No patch touches `authoringFunctions.js`, its ledger record or the three tests.
- **Joined trees on `6cfea1a5890e`, ledger exit 0 for both:** the 18 fixes `02445aade4cf4fb2aae9d8eea7b0ae5a08ceab3f`; fixes and wording patches `c4a02e1f9db026c706e64de5d7b48b6ab42fbc96`. The same change as on `c31cb695c453`, line for line outside the ledger. The platform tests the patches touch, the ledger's own and the three changed tests: 428 of 428 on the second tree.
- **Browser list: not short.** It is the runner's own list with no filter, 80 jobs.
- **Emulator suites: short.** Four were queued; `full-platform-suite.yml` runs 38. The stage had not started. It now takes its list from that file, all 38, on the newest main, and runs any that goes red on main alone as well.
- **Main alone:** `dc8f618d28a3` is green (run 51364901775, read by the lanes lead: 101 success, 0 failed, 3 skipped). It is the main-alone leg for the 15 browser jobs finished on that main.

## 2026-12-23, 16:58 UTC: the browser list now rests on two mains; the runner is the mended one

- **Ruling, lanes lead, 16:55 UTC, in full:** "Three things; no reply needed unless the first applies. 1. THE SHARED RIG HAD A FAULT THAT CAN CAUSE FALSE REDS, found by the solver lane and proved and cured by the runner lane: commit 5b720c821 on claude/lane-safari-firefox-walk. Two jobs at once shared the harnesses' build caches; when the other job prepared OTHER packages (another checkout of yours running at the same time, or a patch that changes a harness file) pages could fail to load. Cure: each job now gets node_modules under a layer of its own with every .vite* cache empty, as on CI. TAKE THE NEW RIG FOR YOUR NEXT RUN; do not stop a running list. A PASS STANDS. A RED made two-at-a-time on an older rig, above all "a screen did not open", a page error, or a timeout on a page that then would not load: run it again on the new rig before believing it or changing anything for it, and tell me what it was. Never run two different checkouts at once on one shared node_modules. The rig also refuses to start when node_modules/node_modules exists (a stray self-link gives two copies of React). 2. WHICH JOBS NEED THE NEWEST MAIN, two additions to my 16:52 note: (i) jobs that run the REAL server functions count too, not only those through fakeServer.js: live-challenge-option-b, pass3-test-cycle-lifecycle, pass3-live-challenge-shell and the like (functions/gradingFunctions.js changed, and they play Path bank questions); (ii) Path coverage IS opened by CI: tests/browser/accessibilityTeacherScreens.mjs line 449 lists Administration's "Path content coverage", so accessibility jobs whose drivers import that file may load the one built file that differs. The accessibility lane's list of jobs through fakeServer.js, for comparison with yours: teacher, teacher-case-review, teacher-drafts, district-id, honors-ccmr, radical-server-grading, private-controls, app-urls, student-grade-journeys, pass3-student-journeys, pass3-student-screens-2. 3. THE RULE ON MOVING, as it now stands: a job already finished keeps its result on its tree. A job NOT YET STARTED that would need the newest main anyway runs once there; so a list may rest on two trees, each job labelled with its own in your status file. Do not run a job twice to keep a list on one tree."
- **This replaces the plan of the entry below (17 jobs twice).** The old list was stopped at 16:57 when its two jobs in hand had ended. `pass3-test-cycle-rich-tools` had been running for two minutes and was cut off; it has no result there.
- **The old list, tree `c6f5fa9022df` on `dc8f618d28a3`, rig `0464cf0ad`: 15 jobs, all exit 0.** The ratchet; contrast and targets; contrast in the dark; keyboard and names; math tools lab, its contrast, and its contrast in the dark; new teacher view; focus not obscured; teacher large text 1, 2 and 3; teacher sweep 1, 2 and 3. No red was made on the older rig in this list, so none has to be run again for the cache fault.
- **The new list, tree `0127f6970f65` on `c31cb695c453`, rig `5b720c821`, started 16:57:** the other 18 of the 33: both test-cycle jobs, `pass3-secure-screens`, `pass3-student-screens-2`, `app-urls`, `district-id`, `honors-ccmr`, `pass3-student-journeys`, `private-controls`, `question-editor`, `student-grade-journeys`, `teacher`, `teacher-case-review`, `teams-family-emails`, `browser-readability`, `forced-colours/desktop` and `/phone`, `work-view-opener-cover`.
- **Then, all on the new main, one after another:** first-load bytes, the rules and emulator suites, tools tests, plain checks, the full platform suite; the other 47 browser jobs, which hold `teacher-drafts`, `radical-server-grading`, `live-challenge-option-b` and `pass3-live-challenge-shell`.
- **Last, five of the 15 finished jobs once more on the new main,** because they do open the one built file that differs or the changed Algebra 1 bank: the ratchet, contrast and targets, contrast in the dark, keyboard and names, teacher large text 3. This is for the changed content, not to keep the list on one tree.
- **This lane's list agrees with the accessibility lane's,** and adds `question-editor`.

## 2026-12-23, 16:45 UTC: which browser jobs run again on `c31cb695c453`

- **Ruling, lanes lead, 16:52 UTC, in full:** "WHICH JOBS NEED THE NEWEST MAIN after your running list ends, settled by the goal lane and the row 167 lane: between dc8f618d28a3 and c31cb695c453 exactly ONE built file differs (both built with build name and time held still, all 740 files compared, name hashes left out): assets/PathCoverageAudit.js, the Administration "Path coverage" screen, which holds the generated Path manifest. It is not in the first load of sign-in, student home or teacher home. The server files' change does not reach the built files. So on the newest main you run again ONLY: (a) jobs that open Administration, Path coverage; (b) jobs whose harness or test server runs code or data that changed: tests/browser/teacherWorkflow/fakeServer.js now runs the changed marking code from functions/shared, so every job that drives the demo school or the teacher-workflow harness through a submit or a mark counts (the row 167 lane names six of its own: radical-server-grading, submit-and-finish, restored-draft-focus, step-algebra-operand, student-grade-journeys, pass3-student-journeys); (c) jobs that read a lesson file, a draft or the Path bank that changed. Name the jobs you pick and why in your status file. Everything else stands on dc8f618d28a3. No reply needed."
- **Of the 33 on `dc8f618d28a3`, 17 run again on `c31cb695c453`:**

| Why | Jobs |
| --- | --- |
| (a) and (c): the shared teacher scenes open Administration, Path content coverage, or the Path Simulator, which one scene fills from the changed Algebra 1 bank | `browser-accessibility-ratchet`, `-contrast-and-targets`, `-contrast-dark`, `-keyboard-and-names`; `browser-teacher-large-text/3`; `forced-colours/desktop` and `/phone` |
| (b): the teacher-workflow harness, whose pretend server runs the changed marking code | `teacher`, `teacher-case-review`, `question-editor`, `district-id`, `honors-ccmr`, `private-controls`, `app-urls`, `student-grade-journeys`, `pass3-student-journeys`; `pass3-student-screens-2`, for its two new student view checks |

- For (a) and (c) the jobs were picked by the scene names in their own logs. For (b) every journey job on that harness is taken, without asking of each whether it submits or marks; some, such as `question-editor`, may not.
- **The other 16 stand on `dc8f618d28a3`.** Some of them, such as the three teacher sweeps and large text 1 and 2, also start on that harness, but their logs show neither changed screen.
- **The 47 jobs that had not started run on `c31cb695c453` anyway,** so the last list is 64 jobs. It follows the size comparison, the emulator suites and the full platform suite.

## 2026-12-23, 16:41 UTC: main moved to `c31cb695c453`; nothing here changes

- **Ruling, lanes lead, 16:40 UTC, the parts that bind this lane:** "MAIN MOVED AGAIN at 16:32 UTC. [...] Two merges since dc8f618d28a3: #948 (a reopened Warm-Up) and #941 (content fixes 1, marking). [the list of changed files] WHAT TO DO, by the rule of 15:25: a browser list ALREADY RUNNING finishes on its base; do not restart it. Check now, and tell me only if something changed: (1) does every patch of yours still apply on the new main, same sha256, what tree, ledger on parent and whole stack; (2) if a patch of yours touches the server files above, the Path bank or its release identity, a lesson file, or fakeServer.js, say at once whether it clashes; a hand-resolved merge starts from MAIN'S file with your diff on top; (3) after your running list ends, run again on the newest main only the jobs that load a built file that differs (the generated Path manifest is in the student and teacher bundles: say whether it changes a file your jobs load). [...] Mains with finished green CI: c9734b4b6bbe, 480698680928, 0d0883f236ff. [...] Two more things for all. (a) A CHANCE RED IN MAIN'S OWN CHECK: newStudentViewSecureTest.mjs, "a course Test at 1366: trying every way out is as many integrity events as today": on main alone, nothing beside it, two red in three runs. A red at that one check says nothing about your patch: run it again on main alone and report both. (b) The first-page timeout in afterLastMiss.mjs and unansweredChoiceGates.mjs: on main alone a cold first page takes 5.3 to 6.3 s of its 8 s limit; under load it times out on any tree. Not a verdict; alone, on a warmed rig. Write what changed in your status file."
- **(1) Every patch applies with the same sha256, no new cut.** 32 of the 39 patch files apply on `c31cb695c453` alone. Seven need another patch under them, as before: three were tried on that patch and apply (`TEKS-PATHWAY-TEST`, `TEKS-WORDS-AFTER-ROW-4-BOTH`, `ACTION-CENTER-WORDS-AFTER-TABLE`), two apply in the joined trees (`ACTION-CENTER-EMPTY-WORDS`, `ACTION-CENTER-STILL-CHECKING`), and the two `AFTER-GROUP-4` forms wait for the integrator's landing cut.
- **Joined trees on `c31cb695c453`, ledger exit 0 for both:** the 18 fixes `ced949f0e110c9078da212e47745bb3632570557`; fixes and wording patches `0127f6970f6596cda81b3cae7b98b8258b901ffe`. The same change as on `dc8f618d28a3`, line for line outside the ledger. The ledger was not run again for each patch alone. The platform tests the patches touch, with the ledger's own test, on the second tree: 399 of 399.
- **(2) No clash.** Main changed 157 files; none is touched by a patch here.
- **(3) What the running jobs load:** in `src/` main changed only the generated Path manifest, which `PathReleaseV2Panel.jsx` and `pathReleaseV2Service.js` read. `fakeServer.js`, which the teacher harness loads, changed too, with the server's ingestion and deadline files behind it. Which built files differ is measured by a build of both mains, in the queue; the jobs to run again are named after that.
- **The browser list goes on, on `dc8f618d28a3`: 10 of 33 done, 10 pass.** The ratchet, contrast and targets, contrast in the dark, keyboard and names, teacher large text 1 to 3, teacher sweep 1 to 3. The two sweeps that were cut off at 15:22 now pass.
- **What had not started now runs on `c31cb695c453`:** first-load bytes, the rules and emulator suites, `tests/tools`, the plain checks, the full platform suite, and the other 47 of the 80 browser jobs.
- **Main alone:** CI has not finished on `dc8f618d28a3` (run 51364901775, queued) or on `c31cb695c453`. Nothing is cited from either.

## 2026-12-23, 15:24 UTC: main moved to `dc8f618d28a3`; the TEKS buttons' size stands in CI's fonts

- **Ruling, lanes lead, 15:20 UTC, the parts that bind this lane:** "MAIN MOVED at 15:09 UTC. Take the hash from git, never from this message: git ls-remote origin refs/heads/main (it begins dc8f618d28a3). Two merges since 0d0883f236ff: #936 (Live Challenge on a shared device) and #946 (tool-sample files 9, 1, 3 and 4b: function notation, literal formulas, capital letters in answers). 61 files, 2,142 lines added. [the list of source files] WHAT TO DO, by the standing rules: (1) every patch of yours: does it still apply on the new main, same sha256, and what tree; ledger on parent and on the whole stack. (2) A browser list under a quarter done moves to the new main; a list further on finishes where it is and then runs again, on the new main, only the jobs that load a built file that differs. (3) If a patch of yours touches one of the files above (answer checking, Live Challenge student screens, sign-in or device storage, authoring), tell me at once whether it clashes; do not hand-resolve by taking a whole file. (4) Audits: a verdict given on 0d0883f236ff stands for the bytes; say on your page whether the tree on the new main was rebuilt. Mains with finished green CI: c9734b4b6bbe and 480698680928. 0d0883f236ff's run 51342505601 is nearly through (96 success, 0 failed, 4 running at 15:16). The new main's run is 51364901775, just queued. ALSO, from the runner lane, for all: the rig at 0464cf0ad refuses to start a driver when the math font is not served, warms each driver's first page, and judges monospace (CI draws DejaVu Sans Mono, as here). CORRECTION to my 14:58 message: the PLAIN dev server is affected too when you start it yourself in a checkout with a linked node_modules. Anything through ci.mjs is safe. TWO JOBS AT MOST AND ONE RIG AT A 15:24 on a machine: a first-page timeout under load is not a verdict; one that comes alone after a "[rig] warmed" line is a real red. Answer only with what changed for you; write it in your status file."
- **Every patch applies on `dc8f618d28a3`, same sha256.** Main changed no file that a patch here touches. The seven that need another patch under them apply in the joined trees, or wait for the landing cut as before.
- **Joined trees on `dc8f618d28a3`, ledger exit 0 for both:** the 18 fixes `e661cb0558f61177cef222e2b9528bbd4815544c`; the fixes and the wording patches `c6f5fa9022dfb0fbd8a8664c994f967a75963705`. The same change as on `0d0883f236ff`, line for line. The tests the patches touch pass on the second, 385 of 385.

**`TEKS-SCREEN-BUTTONS` and `TEKS-ROW-4-BOTH` stand as cut.** The six view buttons, measured on the patched app in CI's fonts (the browser says Liberation Sans), math fonts served, no network:

| Screen | As cut, 12 px text and 9 px sides | The shared button's own size |
| --- | --- | --- |
| 1366 by 768 | one line | two lines, "TEKS Pathway" alone on the second |
| 390 by 844 | three lines | four lines |

Every button is 34 px tall in both, and the page does not scroll sideways. Reached by the plain test school, TEKS & Mastery. No re-cut; audit one's verdict on the bytes is not touched.

- **The browser list had 8 of 33 done, under a quarter (the lanes lead was told 7; the eighth ended as the list was being stopped), so it moved to the new main** and began again at 15:24, on tree `c6f5fa9022df`, with the rig at `0464cf0ad`. The eight passes on `c9734b4b6bbe` in CI's fonts: `teacher-case-review`, the ratchet, contrast and targets, contrast in the dark, keyboard and names, teacher large text 1 to 3.
- **Not a verdict:** `teacher-a11y-sweep/1` and `/2` show red in the old list. This lane stopped that list at 15:22 and both were cut off in the middle of a scene; neither log has a finding. They run again in the new one.
- **Main alone on `dc8f618d28a3`:** CI's run 51364901775 was queued. Nothing is cited from it yet.
- **All other queued checks now run on this main too:** the first-load comparison, the rules and emulator suites, `tests/tools`, the plain checks, the full platform suite, and the rest of the 80 browser jobs. `--still-window` is not needed from `474dd9eef5ed` on (the runner's README).

## 2026-12-23, 15:02 UTC: the math fonts: the runner's jobs are right, this lane's own pages were not

- **Ruling, lanes lead, 14:58 UTC, in full:** "A SECOND FONT FAULT, found by the student polish audit in its own setup. Check yours now. WHAT: if a tree gets its node_modules through a SYMLINK (one shared copy for several worktrees), the teacher-workflow harness's dev server refuses files outside its own folder (403), so the MATH fonts (KaTeX / MathLive) never load and every formula is drawn in a stand-in serif of another size. Setting CI's text fonts does not cure it. The plain dev server and built pages were not affected in the audit's setup; check yours all the same. HOW TO SEE IT: a 403 on a path like /@fs/.../mathlive/fonts/ in the browser's console or the server's log; or ask the page which font a formula is drawn in. THE CURE: a real copy of node_modules inside the tree (hard links will do), never a symlink. THE RULING: a layout result that depends on a formula's size (a line, a strip, a sheet, a card with math in it), made on a setup where the math fonts did not load, is NOT COUNTED, neither pass nor fail, until run again with both kinds of font right. Behaviour-only results stand. Answer me only if you used a symlinked node_modules for any browser run: say which results wait, and write it in your status file. Lanes with a real copy in every tree need not reply. To the runner lane: can the rig refuse to start when the math fonts do not load (one request for a KaTeX font file before the first step, or the same in-browser question asked of a formula)? If so add it and say so in the README."
- **All of this lane's worktrees link to one shared `node_modules`.**
- **The shared runner's jobs are not affected.** `ci.mjs` follows the link and mounts the real folder inside each job's own copy. Asked at 15:00 of the three servers then running, for two jobs: each gives `KaTeX_AMS-Regular.woff2` with 200, by its plain path and by its `/@fs/` path. No log of a finished job has a refused font. The teacher harness's own server was not running then, so it was not asked; its job gets the same mount.
- **Affected: the pages this lane opened by hand,** on the teacher harness from linked worktrees. Those are the 27 pictures and the measurements beside them, already not counted since 14:12 because of the text fonts. They now wait for both kinds of font. Pictures with a formula in them, such as `grades-details-question-text.jpg`, may also show it in the wrong shape.
- **Cured for what comes next:** pages opened by hand run in a tree with the real folder mounted, CI's text fonts, and no network. Nothing opens unless the math font answers 200. Tried without a browser: font 200, and a call to a real Firebase host fails.
- **A fault in the queue, found on the way and mended before it ran:** the emulator suites were to be sealed with a tool this container does not have, and would have failed.

## 2026-12-23, 14:40 UTC: the font ruling corrected; one change of this lane rested on Inter

- **Ruling, lanes lead, 14:36 UTC, in full:** "THE FONT QUESTION IS SETTLED, with one correction to my 14:12 ruling. 1. With tests/browser/support/ciFonts.conf our containers draw what CI draws. The runner lane compared against the pictures CI itself kept from run 51305968648. CI draws: system-ui in DejaVu Sans; "Segoe UI", sans-serif (most student and teacher screens), bare sans-serif and buttons with no font of their own in Liberation Sans; "Segoe UI", system-ui, sans-serif (the rush rounds) and the Math Tools Lab's list in DejaVu Sans; serif in Liberation Serif; monospace not known (tell me if a patch of yours changes monospace text). The table is in rig/README.md under "Which fonts" on claude/lane-safari-firefox-walk. 2. Layout results made through the rig at 933dde7ac or later STAND as "in CI's fonts". Move to the rig at d0076d4e5 for anything you start from now: it asks the browser itself which fonts it draws before the first step, logs seven font lists, and runs nothing if one differs from CI's. 3. THE CORRECTION. I repeated that Inter makes layout checks easier than CI. That is true only of system-ui text. "Segoe UI" text is NARROWER on CI than in Inter. So a result in Inter says little either way: a pass may fail on CI, and a layout RED in Inter may be false. The ruling is unchanged (a layout result in Inter is not counted, neither as pass nor as fail). New with it: if you changed, held or blocked anything because of a layout red seen in Inter, run it again in CI's fonts BEFORE the change stands, and tell me what you held. One verdict has already been reversed this way. 4. A chance red, on any tree and on main alone: "page.goto: Timeout 8000ms exceeded" on a driver's first page when the dev server is cold or two rigs start at once. It is not a verdict on a patch: run that driver again on a warm server with nothing beside it, and report both results. 5. Mains: 480698680928 now has finished green CI too (run 51336252151: 101 success, 0 failed, 3 skipped), beside c9734b4b6bbe. 474dd9eef5ed will never have one (cancelled). 0d0883f236ff's run is still queued; main is still 0d0883f236ff. No reply needed unless point 3 applies to you. Write what you change in your status file."
- **Point 3 applies to one patch: `TEKS-SCREEN-BUTTONS`, and `TEKS-ROW-4-BOTH`, which carries it.** The six view buttons were made smaller than the product's other buttons of that kind (12 px text, 9 px at the sides) because, in Inter, the sixth fell to a second line at 1366. In CI's fonts the full size may fit, and the smaller size would then have no reason. Both sizes will be measured in CI's fonts, at 1366 and 390. **Until then that one style line does not stand;** the rest of the patch does not depend on it.
- **Nothing was held or blocked** by this lane because of a layout red in Inter. N was cut again for its heading, which is text, not layout.
- **No patch here changes monospace text.**
- **The 33 jobs in progress run on the rig at `933dde7ac`, and stand.** Everything started after them uses `d0076d4e5`. In that run so far: `browser-accessibility-ratchet`, which carries one of N's two other edits, exit 0.

## 2026-12-23, 14:23 UTC: N's edited check passes, in CI's fonts

`teacher-case-review`, tree `788dbc85242e` on main `c9734b4b6bbe`, rig `933dde7ac`: **exit 0.** The edited `responseInspectorJourneys.mjs` passes R1 and R2 at 1440 by 900 and 390 by 844; the case review and Held Recovery steps pass too. Main alone: exit 0 (CI run 51305968648). Main's own copy of the check on the patched app: exit 1, at R1 only. Sent to audit three. The other 32 jobs are running.

## 2026-12-23, 14:15 UTC: the runner drew in the wrong font; every layout result here is being run again

- **Ruling, lanes lead, 14:12 UTC, in full:** "IMPORTANT for every browser result. The shared rig was drawing in the wrong font. These containers draw system-ui and sans-serif in Inter; CI draws them in DejaVu Sans, which is WIDER, so a word that clips, wraps or pushes the page sideways on CI can fit here. The repository has a file for exactly this, tests/browser/support/ciFonts.conf (I have read it on main). The runner lane proved it: on main c9734b4b6bbe alone, the known-red graph rush job fails in Inter and passes whole in CI's fonts. Cured in the shared rig at 933dde7ac on claude/lane-safari-firefox-walk: ci.mjs now draws every job in CI's fonts, names the font in the log, and refuses to run if it cannot. RULING. (1) Take the rig at 933dde7ac or later before your next browser job. By hand: FONTCONFIG_FILE=<checkout>/tests/browser/support/ciFonts.conf, by its full path. (2) A LAYOUT result made in Inter is not a pass and not a fail: it is NOT COUNTED. Layout means any check that measures text, size, clipping, wrapping, overlap, sideways scroll or position: studentShellLargeText and the large-text jobs, accessibility certification, contrast and target size, targetSizePinnedBar, focus not obscured, workViewOpenerCover and the Work View jobs, newStudentViewBarText, the rush and Live Challenge screens, the keyboard and focus sweeps, forced colours, and any check of your own that measures a box (closedVerdictInSight, closedLineClearOfBar, the strip's and the worksheet print checks, gateRiderApp's in-view checks, the confirm-question overlap measurements). Run those again in CI's fonts, on the tree and main you last ran them on, before anything else; your own measured faults too (a gap of 36 px or a cover of 34% may move). (3) A check that only reads behaviour or data keeps its result, labelled "drawn in Inter"; say which of yours those are, one line each. (4) A browser list in progress: finish the job that is running, then switch the rig; do not restart behaviour jobs already passed. (5) Audits: a verdict that rested on a layout check run in Inter says so on your page and waits for the run in CI's fonts. (6) Every picture taken in these containers so far is in Inter; mark them so; retake the ones meant for the owner when you next touch them. (7) Lanes that already set FONTCONFIG_FILE to that file: say so, you are not affected. Main is 0d0883f236ff (from git). Tell me in one message which of your results change standing, and any that go red."
- **This lane did not set the font, so it is affected.** Every browser pass in the entries below was drawn in Inter.
- **Not counted any more, 31 of the 32 jobs that finished:** each has at least one driver that measures a box. They cover all of the accessibility and theme jobs, `pass3-secure-screens`, `pass3-student-screens-2`, both `pass3-test-cycle` jobs and the `student-teacher-journeys` jobs but one.
- **Keeps its result, "drawn in Inter":** `private-controls`. Its driver measures nothing.
- **Not counted either:** what this lane measured by hand, on `slice-patches/README.md` and `WORDS-before-after.md`. One to watch: with `TEKS-SCREEN-BUTTONS`, the six views of TEKS & Mastery stay on one line at 1366. All 27 pictures are marked as drawn in Inter.
- **Not affected:** `tests/platform`, `tests/tools`, the plain checks, the ledger, and the words of each patch.
- **Running since 14:13 in CI's fonts** (rig `933dde7ac`), on main `c9734b4b6bbe`: the same 33 jobs. **The tree is not the last one but `788dbc85242e0d9e80ce29e6ac4cf5fa9d2806e4`:** the same patches with N and B as they are now, because the last tree carried cuts that are dead. Ledger exit 0; the tests the patches touch pass, 385 of 385. `teacher-case-review`, with the check edited for N, runs first.
- **The last job of the run in Inter, `work-view-opener-cover`, was stopped, not finished.** It measures layout, so it would not have counted. `forced-colours` at phone size had ended red by the same known row as at desktop size, and nothing else; it runs again.
- **`pass3-secure-screens` will also run with `--still-window`,** which reaches the steps after the resize. Both results will be reported.
- **After the 33:** the queue on `0d0883f236ff`, then the rest of the 80 on the tree above.

## 2026-12-23, 14:05 UTC: every kind of question has words; six patches cut again on `0d0883f236ff`

- **Ruling, lanes lead, 14:01 UTC, in full:** "Audit three on your N 88bd34d6c2b8 and B b5572f5204e4: TAKE once the owner says yes to the words; the named edit is as strict as main's. One raise to mend BEFORE the owner is asked: "Literal" and "System" would be shown as they are; a teacher's words are "Literal equation" and "System of equations". Go through every kind name the patch can show, not only the five in the check, and list them all with what a teacher reads; cut again; a test that fails on any kind shown as its code name. N also edits accessibilityTeacherScreens and teacherScreensA11ySweep, one line each: the audit read them and has not run them; send it your runs. Main is 0d0883f236ff."
- **Done.** All 55 kinds are listed, with what a teacher reads, at the end of `slice-patches/WORDS-before-after.md`. The new test reads the app's own lists and is red for any kind with no words or shown as its code.
- **Main moved to `0d0883f236ff`** (#944, 49 files). It now asks before Submit ends a student's test, in `ProctorLiveMonitor.jsx`. **Two patches no longer applied, `SECURE-EXAMS-BUTTONS` and L, `PROCTOR-MONITOR-WORDS`,** and are cut again. Main's question is kept: Submit still asks, and main's own tests of the monitor pass on both, 7 of 7. The note of the first said Submit acts at once; it is corrected. Every other patch applies.

| Patch | sha256 | Tree |
| --- | --- | --- |
| `GRADES-DETAILS-WORDS` | `f301cd50608396a04939793a50eb4bddadfd4337105d46caa907d254cae06900` | `46372ecda6a123952672d31e873edae2062972ff` |
| `GRADES-DETAILS-WORDS-NO-BUILD-SETTING` | `42a6d28f8e6195682c59c7c5a9908d3afeb9c4ad0e533ceafc503d7fd703f04e` | `7583cb03281ba1cf724b51d0ddcaf9133583b815` |
| `TEKS-WORDS` | `eed474506017580a2d0ad6e030bc3b4178b28c78bba52bd0dd1867ab2949e241` | `7e5f7687711c31f21a39697043241a865c76929f` |
| `TEKS-WORDS-AFTER-ROW-4-BOTH` | `aadf58f34c40db4b6cec54bf7f92cf94a87269fa80e07a39042b7c135142ab04` | `c61c27db3d2eb75f4cf326b62855538a51694f67` |
| `SECURE-EXAMS-BUTTONS` | `c61bec35c6c4660b552eb890974ae7616fb38a68b8093441d9511b7d5c6aa928` | `fa3a5d8da0de08c0aa0e891412a8b9c168da5769` |
| `PROCTOR-MONITOR-WORDS` | `5e68de11cd2f4b828407d7c9e0b8b4c22b0b34ad8113ec279d407ab5d40185c1` | `f9852691d9d88c4b00e2ea9f9ed014caef1e279d` |

Each: ledger exit 0, lint exit 0, own tests pass. `TEKS-WORDS-AFTER-ROW-4-BOTH` goes on `TEKS-ROW-4-BOTH`. The old sha256 of these six are dead.

- **Joined trees on `0d0883f236ff`, ledger exit 0 for both:** the 18 fixes `95aab02a3ed8491fbad06a77c648a13970d986fc`; the fixes and the wording patches `e8fffdbfa47074b266c7476390124d661336238e`. The tests the patches touch, and main's of the monitor, pass on the second: 392 of 392.
- **N's edits to the other two browser checks were run** on the earlier cut, tree `ecfa0ee6b670`, base `c9734b4b6bbe`. The five jobs that were red on the old heading pass, exit 0: the ratchet, contrast and targets, contrast in the dark, teacher large text 3 of 3, teacher sweep 2 of 3. Those two lines are the same in this cut.
- **Not run yet:** the edited `responseInspectorJourneys.mjs`; it is first in the queue on the new tree, with the ratchet and the sweep's second part. The size of the longer list of words has not been measured; the first-load comparison is after them.
- **The first 33 browser jobs, since the entries below:** `honors-ccmr`, `private-controls`, `app-urls`, `student-grade-journeys`, `browser-readability` and `pass3-student-journeys` pass. `forced-colours` at desktop size is red, by its self-test's case `math-fixed-colour` alone: a row of `KNOWN-LOCAL-RESULTS.md`. Its walk over the real screens passes.

## 2026-12-23, 13:23 UTC: patch N had broken a third browser check; N and B are cut again

**`teacher-case-review` is red with the patches, and it was this lane's fault.** On tree `ecfa0ee6b670`, base `c9734b4b6bbe`: exit 1 here, exit 0 on main alone (CI run 51305968648). One step of three is red, `responseInspectorJourneys.mjs`: its journey R1 opens a question's card by the heading `Question 2 · multiAnswer`, which N (`GRADES-DETAILS-WORDS`) changes. The case review and Held Recovery steps pass.

- **It should have been found on 23 December in the morning,** when the same heading broke two other checks. The search then was for the exact words, and this check builds them from two parts. All of `tests/` has now been searched for the heading in both forms: no other check reads it.
- **A second fault, found on the way:** N and B would have shown "Graphing2" and "Step algebra2". The number is now left out.
- **Four patches cut again on `474dd9eef5ed`,** ledger exit 0, lint exit 0, each new test red without the change. The old sha256 are dead.

| Patch | sha256 | Tree |
| --- | --- | --- |
| N, `GRADES-DETAILS-WORDS` | `88bd34d6c2b871913a9581e4e979434541a45d8586ade9da87d55e9c1e805a8b` | `183a6c918f76e8d437021ac0d8f63fb768dfa305` |
| N's second form, `GRADES-DETAILS-WORDS-NO-BUILD-SETTING` | `334d549ebc1898b1987d14dd87b2b1a2ac5d06b281e031c5339b2bd8ea2e81eb` | `bf686df4ac24ab5e1ea76d1d51c2b348b5c16a36` |
| B, `TEKS-WORDS` | `b5572f5204e4a10e9b11de1f4e5b7bb8d718f4504dac1199f36c66dab1e6c9f0` | `e9c850fbf6cf98e67ea7cf1a7f9bad24572eca4d` |
| B's second form, `TEKS-WORDS-AFTER-ROW-4-BOTH` | `b981e3e7108d5b1dfe9388e5133d456d6138176c916ac26b5ce0bd677f106ccb` | `e3c6c0c2219a0fecbab99e33bdf280924c272f6b` (on `TEKS-ROW-4-BOTH`) |

- **The edited check, line by line,** is at the end of `slice-patches/WORDS-before-after.md`. Audit three has not read it.
- **The joined tree with the wording patches is now `e9f8390d364522e6c9f548955b99aa7a0d5bc042`** on `474dd9eef5ed`, ledger exit 0; the tests the patches touch pass, 381 of 381. The tree of the 18 fixes is the same as in the entry below.
- **Not run yet:** the changed check on the patched app. It runs first when the browser jobs in progress end, then the ratchet and the sweep's second part, which carry N's other two edits, are run again on the new tree.

## 2026-12-23, 13:18 UTC: main moved to `474dd9eef5ed`; every patch applies, patch N in `vite.config.js` among them

- **Ruling, lanes lead, 13:16 UTC, in full:** "MAIN MOVED A FOURTH TIME, verified by me from git: it is 474dd9eef5ed02152dbe2b71477019801cc1e3ea (short 474dd9eef5ed), since 13:05 UTC (#942, the new student view's first group). Take the hash from `git ls-remote origin main`, not from any message. 32 files differ from 480698680928: new files under src/app/student/next, src/components/student/next and src/platform/student/nextView; src/app/lazyScreens.js; TWO LINES in src/App.jsx; vite.config.js; scripts/lib/ciAreas.mjs; ledger records; tests under tests/platform. Its CI run is 51339391574, pending; the run on 480698680928 (51336252151) reads queued and may be cancelled: cite neither. The only green main to cite remains c9734b4b6bbe (run 51305968648). RULING, same shape: do not restart a run in progress; finish it and label it by its base. Then on 474dd9eef5ed: re-apply, record the new tree, run tests/tools, CI's plain checks, `npm run ledger:switches` on the whole stack against main, the first-load check by content (the app shell and the lazy screens list changed), and the platform tests near your patches. If any patch of yours touches src/App.jsx, src/app/lazyScreens.js or vite.config.js, tell me at once whether it still applies. Write the base change in your status file. No reply needed unless something does not apply or goes red."
- **One patch touches a named file:** N, `GRADES-DETAILS-WORDS` (held), in `vite.config.js`. It applies with plain `git apply`, ledger exit 0, its own 3 tests pass. Its form without the build setting applies too, 2 of 2. None touches `src/App.jsx` or `src/app/lazyScreens.js`. The lanes lead was told at 13:17.
- **Not run yet: N's first-load bytes on this main.** N's build setting is there to keep the first load as it is, and #942 changed the shell.
- **Joined trees on `474dd9eef5ed`, ledger exit 0 for both:** the 18 fixes `f2e0030c13e80753d29b4762be5f6bdecf9aa6e3`; the fixes and the wording patches `bda8768522d81c3617153fd46602e6b0bc335a3b`. Each is the same change as on `480698680928`, line for line, ledger records aside. No re-cut, no new sha256. The platform tests the patches touch pass on the second tree, 380 of 380.
- **The queue below, first-load comparison included, now runs on `474dd9eef5ed`.** Nothing in it had started. Only the 80 browser jobs stay on `c9734b4b6bbe`.

**Browser jobs since the table below** (tree `ecfa0ee6b670` on `c9734b4b6bbe`; main alone is CI run 51305968648, exit 0 for each):

| Job | Main alone (CI) | With the patches (here) |
| --- | --- | --- |
| `pass3-student-screens-2` | 0 | 0 |
| `teacher` | 0 | 0 |
| `question-editor` | 0 | 0 |
| `teams-family-emails` | 0 | **1** |

- **`teams-family-emails`:** two of its steps, `teamsEmailPage.mjs` and `teamsReportCardPage.mjs`, exit 9 with every check `ok`. It is the row in the shared `KNOWN-LOCAL-RESULTS.md`: these drivers answer the outside addresses themselves inside the browser, and the rig's block counts that as a page reached. Nothing left this container. The step for Parent Contact, Failure notices, which a patch here changes, passes.
- **Correction:** the 12:55 table listed `pass3-student-screens-2` as passed while it was still running. It passed at 13:09. The row is moved here; the count of 17 there was right without it.

## 2026-12-23, 12:58 UTC: every patch applies on `480698680`; the queued checks now run there

- **Ruling, lanes lead, 12:55 UTC, in full:** "(1) CI IS GREEN ON c9734b4b6bbe: main's own run 51305968648 finished 12:51 UTC, 101 jobs passed, 0 failed, 3 skipped (the three nightly jobs no push runs). You may now cite it as the main-alone leg for anything cut and run on that commit. (2) MAIN MOVED A THIRD TIME: it is 48069868092b since 12:49 UTC (#943 and #902). 21 files differ from 5e709c6d28ac: functions/functionsCommon.js, functions/testCycleFunctions.js, a new functions/shared/heldSecureQuestions.mjs, firestore.rules and its district draft, their ledger records and a note, and tests under tests/integration, tests/platform and tests/rules. Nothing under src/, tests/browser or .github. 5e709c6d28ac will never have a CI result: its run was cancelled before it started. The run on 48069868092b is 51336252151, queued: do not cite it. RULING, same shape as 11:36: do not restart a run in progress; finish it and label every result with its base. Then on 48069868092b: re-apply, record the new tree, run tests/tools, CI's plain checks, `npm run ledger:switches` on the whole stack against main, and the platform tests near your patches. In addition, because server functions and rules changed: if your patches touch functions/, a Test Cycle or secure Test screen, or anything that reads those callables, run the rules suite, the emulator suites that read a changed file, and the emulator-backed browser jobs nearest your patches again on the new base; a src-only lane says so in one line and names which emulator-backed jobs it re-ran. If a patch touches functions/functionsCommon.js, functions/testCycleFunctions.js or firestore.rules, tell me at once whether it still applies. Write the base change in your status file. No reply needed unless something does not apply or goes red."
- **Correction, lanes lead, 12:59 UTC:** the commit in that message was mistyped: "48069868092b" matches no commit. "The real one is 48069868092857b38a79a375f80ecead12663f8c, short 480698680928 (#943 and #902, the same 21 files). Everything else in that message stands." The trees below were built on the real one.
- **No patch touches `functionsCommon.js`, `testCycleFunctions.js` or `firestore.rules`.** One touches `functions/`: J, in `functions/shared/testCyclePreflight.mjs`. Several change Test Cycle and secure Test screens, so this is not a src-only lane, and the extra suites are owed.
- **Joined trees on `480698680`, ledger exit 0 for both:** the 18 fixes `0ded150e75b9967afc33bef3f573f97fd51afa26`; the fixes and the wording patches `a22e0a3d81711ceb8017d830d7eb2a670398d1e1`. Each is the same change as on `5e709c6d28ac`, line for line, ledger records aside. No re-cut, no new sha256.
- **Run there:** the platform tests the patches touch, on the second tree, 380 of 380 pass.
- **Main's new sentence for a Test on hold:** `testCycleCallErrors.js`, which one wording patch edits, still shows a sentence written by the server as it is. Read in the code, not seen on a screen.
- **Queued on `480698680`** (this replaces the runs planned on `5e709c6d28ac`): on the second tree and on main alone, `test:rules`, `test:callable-isolation:emulator`, `test:challenge-finish` (every file in `tests/integration`, the new hold suite among them) and `test:secure-exam-auto-finalize`; on both trees, `tests/tools` and the plain checks; on the second tree, `tests/platform` in full and the browser jobs `pass3-test-cycle-lifecycle`, `pass3-test-cycle-rich-tools`, `pass3-secure-screens`, `pass3-student-screens-2` and `teacher`.
- **Staying on `c9734b4b6bbe`:** the 80 browser jobs in progress and the first-load comparison.

## 2026-12-23, 12:55 UTC: 17 of the first 33 browser jobs pass, one fails on this container only; main moved to `480698680`

**Browser jobs so far.** With the patches: tree `ecfa0ee6b670` (the 18 fixes and the wording patches) on main `c9734b4b6bbe`, run here with the shared runner. Main alone: main's own CI run 51305968648 on that same commit, finished 12:51 UTC, 101 jobs pass and 3 nightly ones skipped. Main alone was not run here.

| Job | Main alone (CI) | With the patches (here) |
| --- | --- | --- |
| `browser-accessibility-ratchet` | 0 | 0 |
| `browser-accessibility-contrast-and-targets` | 0 | 0 |
| `browser-accessibility-contrast-dark` | 0 | 0 |
| `browser-accessibility-keyboard-and-names` | 0 | 0 |
| `browser-teacher-large-text 1/3, 2/3, 3/3` | 0 | 0 |
| `browser-teacher-a11y-sweep 1/3, 2/3, 3/3` | 0 | 0 |
| `browser-focus-not-obscured` | 0 | 0 |
| `browser-accessibility-math-tools-lab` | 0 | 0 |
| `browser-accessibility-math-tools-lab-contrast` | 0 | 0 |
| `browser-accessibility-math-tools-lab-contrast-dark` | 0 | 0 |
| `browser-accessibility-new-teacher-view` | 0 | 0 |
| `pass3-test-cycle-lifecycle` | 0 | 0 |
| `pass3-test-cycle-rich-tools` | 0 | 0 |
| `pass3-secure-screens` | 0 | **1** |

- **`pass3-secure-screens`:** one step of the job is red, "Moving through a secure test", with two failures: `backtrackJourney` at Chromebook and phone size, `Browser.setWindowBounds: To resize minimized/maximized/fullscreen window, restore it to normal state first.` It is the row in the shared `KNOWN-LOCAL-RESULTS.md`, word for word: this container's browser refuses the resize, on main too. The other steps of the job ran and passed. **What `backtrackJourney` checks after the resize has not been seen with these patches;** only CI can run it.
- **The keyboard, large text and sweep jobs** that were red on the old landing set are green here.
- **Still to run:** the other 15 of the 33, then the first-load comparison, patch J's emulator suites, the checks on the newer main, and the rest of the 80.

**Main moved to `480698680`** (#943 and #902, 21 files: rules, the secure-test hold, their tests and ledger files). No patch here touches any of those files, and both joined trees merge with it cleanly. No re-cut, no new sha256. Nothing has been run on `480698680`, the ledger check included.

## 2026-12-23, 11:40 UTC: main moved again, to `5e709c6d28ac`; every patch still applies

- **Ruling, lanes lead, 11:36 UTC:** "MAIN MOVED AGAIN: it is 5e709c6d28ac (#940, merged 11:21 UTC). Only four files differ from c9734b4b6bbe: functionOperationsMath.mjs, its switch-ledger file, one note and one new tools test. RULING: do not restart a run that is in progress on c9734b4b6bbe. Finish it and label every result with that base. When it ends (or now, if you are idle): re-apply your patches on 5e709c6d28ac, record the new final tree, and run there the tools tests, CI's plain checks, tests/platform/switchLedger.test.mjs, and anything of yours that functionOperationsMath.mjs touches. If a patch no longer applies, re-cut it and send the new sha256 to your audit. Main's own CI run on 5e709c6d28ac is 51319766208, pending at 11:34; the run on c9734b4b6bbe had not finished: cite neither as green. Write this base change in your status file."
- **No re-cut, no new sha256.** None of these patches touches a file that #940 changed.
- **Joined trees on `5e709c6d28ac`, ledger exit 0 for both:** the 18 fixes `4abff962f81b5a2364a43dc48791fbb0e01e6fc6`; the fixes and the wording patches `6e38ae40520142f84f7c1528c6bc60b5b826dc0e`. Against main, each is the same change as on `c9734b4b6bbe`, line for line, ledger records aside.
- **Queued on the new trees:** `tests/tools`, the plain checks and the ledger test on both, and `tests/platform` in full on the second.
- **Browser jobs, on `c9734b4b6bbe`, tree `ecfa0ee6b670`:** the first three finished pass: the ratchet, contrast and targets, contrast in the dark. All three failed before patch N carried its new heading, so N was their cause.

## 2026-12-23, 11:10 UTC: the 18 fixes pass the full suite and CI's plain checks on the new main

Tree `435ce30a5de3934bd12b8ac19ef767a2a4b74ddc`, on main `c9734b4b6bbe`: every patch that is not a wording patch B to N, in its first form.

- **`tests/platform`:** 22,293 run, 22,291 pass, 0 fail, 2 skipped, in 24 parts, all exit 0, counts added up. 10:30 to 11:04 UTC.
- **`tests/tools`:** 2,029 run, 2,029 pass, exit 0.
- **CI's plain checks, each exit 0:** `release:path:verify`; `build-algebra-fidelity-v2-production-seeds --check`; `audit-algebra1-path-release-authority --strict`; `audit-challenge-dok-difficulty-v2 --strict`; `audit-challenge-quality-v2 --strict`; `audit-algebra-challenge-dok-difficulty`; `build-digital-sat-v2-1 --release --check`; `build-act-v2-1 --release --check`; `build-tsia2-v2-1 --release --check`; `build-ccmr-v2-1-production-release --check`; `build-tsia2-production-seed --check`; `validate:authoring-v5`; `audit:assignment-authoring-boundary`; `audit:legacy-assignment-source`; `audit:theme-colors`; `audit:answer-acceptance`; the switch ledger; lint; `build`; `check-first-load-budget`; `build:firebase`.
- **Main alone:** these checks were not run here on `c9734b4b6` without the patches.
- **Still owed before READY:** CI's browser jobs (started 11:09 UTC, on tree `ecfa0ee6b670`), first-load bytes by content on this main, and for wording patch J the emulator suites that use `testCyclePreflight.mjs`. The suite has not been run on the tree with the wording patches.

## 2026-12-23, 10:27 UTC: two second forms cut; all 80 browser jobs will run

- **Ruling, lanes lead, 10:24 UTC:** "On 33 or 80: the 33 first, as you plan; then the other 47 are owed only for a patch that touches a file every page loads (wording patch N touches vite.config.js, and any that touches index.css, App or a shared stylesheet) … For the rest, list on your page why each of the 47 cannot open a changed file (by the planner's own areas, not by judgement alone). The three unit tests red where a wording patch meets a fix on the same line: cut the second form now for each pair (the wording patch on top of the fix), so both orders exist, as the grades pair did. Your note for whoever cuts the landing set (TABLE and O as one change make the ledger exit 1) goes on my board."
- **All 80 will be run, instead of that list.** The planner cannot give the reasons: for each patch alone it names between 63 and 77 jobs, because any file under `src/` brings nearly every browser workflow. So the rest follow the first ones, on the same tree.

**The second forms, on main `c9734b4b6`**

| Patch | On top of | sha256 | Tree |
| --- | --- | --- | --- |
| G, `ACTION-CENTER-WORDS-AFTER-TABLE` | `ACTION-CENTER-TABLE` | `42be09241860aa4763e37ec702157d3277dba23ed2676cadcf16015853cd5f0a` | `16b924cc7429e44c08f671de0b5e5542bf84598f` |
| B, `TEKS-WORDS-AFTER-ROW-4-BOTH` | `TEKS-ROW-4-BOTH` | `41181e274bb70289df17ce5c2aad2eb8a6078568db29f44fde0dfdc5fc378729` | `453a77598539f0058bf718db400ef697feed4748` |

- **Same words on screen as the first forms.** Ledger exit 0 and lint exit 0. The Action Center tests pass, 27 of 27; the TEKS tests pass, 49 of 49. Each old wording put back is red (three for G, the export button for B).
- **B's second form edits one check,** which `TEKS-ROW-4-BOTH` brings, so main has no copy: `tests/platform/teksScreenControls.test.mjs:40`, "Full JSON" becomes "Export everything". The rest of that check is the same.
- **G has three forms now:** on main; on `ACTION-CENTER-TABLE`; and on the landing set with the phone rows.
- **The joined tree for the browser jobs** is now `ecfa0ee6b670e85e1c0acc008200ddb37070998c`, with these two tests: 394 of 394 of the tests the patches touch pass.

**Correction:** the lanes lead was told at 10:24 that these patches change no server function. One does: J, `TEST-CHECKS-WORDS`, changes words in `functions/shared/testCyclePreflight.mjs` and needs a functions deploy. The integrator said yes to that file on 22 December, and the functions are named in `slice-patches/WORDS-before-after.md`. The emulator suites with no browser have not been run for it.

## 2026-12-23, 10:23 UTC: main moved to `c9734b4b6`; the patches still apply, and are being proved there

- **Ruling, lanes lead, 10:19 UTC, in full:** "MAIN MOVED to c9734b4b6bbe at 10:08 (eight merges; 137 files, TeacherWorkspace.jsx, vite.config.js and src/QuestionEngine.jsx among them), and the landing set you ran on says "Do not land this cut" in its own README: it is to be cut again on the new main. So let your running jobs finish for what they teach (the skip link and patch N), then build on c9734b4b6bbe alone: apply your patches there, report trees or re-cuts, list touched files that moved. READY needs, on the new main: tests/platform, tests/tools and CI's plain checks (lane-rules page on claude/lanes-lead, "THE FULL SUITE"), and CI's browser jobs. Say which of your patches need the integrator's new landing cut under them and cannot be proved on main alone. Audit one CONFIRMED the two TEKS re-cuts (e715a972…, 58928eea…); the skip link is re-cut by its lane as 4c8cc717…. Rig: 5bb777c01 or later."

**No patch is re-cut.** Every file keeps its sha256. Each was applied with `git am -3` on `c9734b4b6bbe`, and the ledger exits 0 for each against its own parent.

**Touched files that moved on main:** one, `vite.config.js`, in patch N (`GRADES-DETAILS-WORDS`). It still applies.

**These need another patch of this lane first, and then stand on main alone**

| Patch | After | Tree on `c9734b4b6` |
| --- | --- | --- |
| O `ACTION-CENTER-EMPTY-WORDS` | `ACTION-CENTER-TABLE` | `4c089264c988db92770e46fb97570da362e13441` |
| `ACTION-CENTER-STILL-CHECKING` (`4a9b612b`) | `ACTION-CENTER-TABLE`, O | `c620cf890ca90dcbc42f2b15682435ed7384e455` |
| `TEKS-PATHWAY-TEST` | `TEKS-OPENS-ON-CLASS-COURSE` | `2b0e6db0cd7400b35c48c74bce74a54151c5ca0f` |
| `TEKS-PATHWAY-TEST` | or `TEKS-ROW-4-BOTH` | `03ea58ad3c850a0179421b9adf7b0915ca969a8b` |

**One thing for whoever lands them together:** with `ACTION-CENTER-TABLE` and O (or O and still checking) as one change against main, the ledger exits 1: their lines touch, and two records become one. The joined trees below have that record cut again.

**Two need the integrator's new landing cut under them:** `ACTION-CENTER-STILL-CHECKING-AFTER-GROUP-4` and `ACTION-CENTER-WORDS-AFTER-GROUP-4`. They are the second forms of `ACTION-CENTER-STILL-CHECKING` and `ACTION-CENTER-WORDS`, which do stand on main alone.

**Two joined trees on `c9734b4b6`, both ledger exit 0, lint exit 0**
- `435ce30a5de3934bd12b8ac19ef767a2a4b74ddc`: the 18 patches that are not wording patches B to N. It takes the full platform suite, `tests/tools` and CI's plain checks. The tests these patches touch: 126 of 126 pass.
- `9b71ff392cead40c002d03ff98c3466ad6d9da26`: the same with the 13 wording patches. It takes CI's browser jobs. 391 of 394 of the tests they touch pass. The three reds are wording patches meeting a fix on the same line: B on "Full JSON" (`TEKS-SCREEN-BUTTONS`) and G on two headings (`ACTION-CENTER-TABLE`). Whichever lands second is cut again.

**What the old run taught, before it was stopped:** the two causes below. `pass3-secure-screens` was red only at `backtrackJourney`, chromebook and phone, with the "Browser.setWindowBounds" message: exactly the row in the rig's KNOWN-LOCAL-RESULTS.md. The steps after it did not run here.

**Running now:** the suite, then the plain checks, then the browser jobs. Not run yet, so none of these patches is READY.

## 2026-12-23, 10:00 UTC: CI's browser checks with every patch, so far; and every check these patches edit

- **Task, lanes lead, 07:47 UTC:** "for every patch you have delivered or hold (audited ones first; you have 32 files, so group them by screen): run, on main alone AND with the patches, every browser check CI runs that touches a file they change. … Behind the shared rig. Send me each check's name with its exit code on main and with the stack. A check red on main too: say so with the proof. A check that turns red is never edited to pass: the patch changes, or its words do, and new words are the owner's." At 08:22 UTC the shared runner replaced each lane's own, and CI run 51261092933 (101 jobs passed on `2e9ff54b9`) became the main-alone leg.
- **Task, lanes lead, 09:50 UTC:** "TEKS-SCREEN-BUTTONS (7488b327) and TEKS-ROW-4-BOTH (3b735268) edit accessibilityNamedControls.test.mjs:426. Old: each button carries its own 24px height. New: the height is read from the shared .tw-chip rule. It stays green if a rule for a pressed chip only, .tw-chip[aria-pressed='true'], sets a smaller height. No such rule exists, so nothing gets through, and it does not hold the patches; but close it: add that selector (and any other state selector of the chip) to the check in a re-cut of whichever patch makes the edit, product code byte-identical, show it red when such a rule is planted, send the hash to audit one. And list for all your patches every existing test or check they edit: file, line, old, new, and the exit code of main's own copy on the patched code."

**The run:** 33 jobs on tree `1f2cd965dcd7` (main `2e9ff54b9`, the eight landing files, row 167's rows, BELL-SCHEDULE-PHONE, every live patch here). At 09:55 UTC 13 had finished: 6 pass, 7 fail, 20 to go. The full table comes when it ends.

**Two causes, so far**
1. **The skip link, not this lane's.** The three `browser-teacher-large-text` jobs find "Skip to main content" past the left edge on every teacher screen. NO-SKIP-LINK-ON-PAPER, in landing file 04, moves it from above the page to the left of it. Told to the lanes lead at 09:52 UTC.
2. **Patch N, this lane's.** Four jobs could not open a response from Grades: they find the card by "Question 2 · multiAnswer", which N renames. The edit is now in N, in both its forms, and named below. To be confirmed by running those jobs again.

A sweep job (shard 2) also passed its time limit. To be run again.

**The re-cuts, all on main `2e9ff54b9`, product code the same**

| Patch | sha256 | Tree |
| --- | --- | --- |
| `TEKS-SCREEN-BUTTONS` | `e715a97276bc35f0813baf665c0b9dd0446d801355cb3d8ab0402d6477cfc186` | `b0352a5cf8e535008f46475102b0f2d7d2fbe96b` |
| `TEKS-ROW-4-BOTH` | `58928eeaad0dccf531237f8e5d5f1aacc2dc1ee2b5345943ff31c735a7e4c9b4` | `b0eb5faacad291fa772699c915f56dff21eb7110` |
| `GRADES-DETAILS-WORDS` (N) | `4e2ffd56382ea836141230bb0ce5527fa8ba02b31148e13115da8dfa5a40e1cb` | `1a93f5a7a0457e770ecf5e0e49fdbf72e6c0ae46` |
| `GRADES-DETAILS-WORDS-NO-BUILD-SETTING` | `74ff2e9e314e44adb3000a09e4a98743b0db486940dfc4f9b1befa25171d6a48` | `2f4b5ed1c05a0373a8f8bce309966108eef663b6` |

- **The two TEKS patches:** the check now reads every rule for the chip and for the class list, in every state, at every width, in every stylesheet under `src/`. Red for eight planted rules (pressed, pressed by `max-height`, hovered, focused, off, phone width, another sheet, a focused class list); green for a taller chip and for the count inside a chip. 27 of 27 tests pass, ledger exit 0, lint exit 0.
- **Landing file 01 carries the older cut of `TEKS-ROW-4-BOTH`.** The last commit of the new one changes that one test file only, so it can follow file 01 as it is.
- **Verdict, audit one, 09:56 UTC:** "both re-cuts CONFIRMED (e715a972…, tree b0352a5cf8e5; 58928eea…, tree b0eb5faacad2; ledger exit 0 each). Only the test file differs, and my planted rules go red in both. An inline height on the class list is refused too: your pattern wants its style exactly. Two things it cannot see are a rule that names the button by its element (`.tw-row button`) and one inside `:is()`. I searched every sheet and found none that shrinks these controls, so there is nothing to change. Under the lead's new rule the TAKE still needs your list of CI browser checks for these two patches, with exit codes on main and with the patch." That list comes when the run ends.

**Every existing check these patches edit.** "Main's own copy" is main's file run against the patched code. Everything else in each file passes.

| Patch | File and line on main | Old | New | Main's own copy |
| --- | --- | --- | --- | --- |
| `TEKS-SCREEN-BUTTONS`, `TEKS-ROW-4-BOTH` | `tests/platform/accessibilityNamedControls.test.mjs:426-427` | inline `minHeight: 24` on the views' buttons and the class list | the shared class, at least 24px in every state (34 today) | exit 1, at 426. It stops there, so 427 is not reached; it would be red too |
| O `ACTION-CENTER-EMPTY-WORDS` (landing 04) | `tests/platform/actionCenterSpeed.test.mjs:144` | the empty screen's one sentence, after the wait | the same wait, then either sentence | exit 1, at 144 |
| O | `tests/browser/teacherWorkflow/actionCenterReopenJourneys.mjs:91, 140` | "No open actions match these filters" never shows early | neither sentence shows early | not run yet |
| `ACTION-CENTER-STILL-CHECKING` | `tests/platform/actionCenterEmptyWords.test.mjs:34` (O's test, not main's) | every line after the first | the same, without the new "still checking" line, which has its own test | main has no such file |
| K `GRADE-EXPORT-REASON-WORDS` | `tests/platform/teacherSurfaceStudentIdentity.test.mjs:407` | `item.reason` | `transferReasonWords(item.reason)` | exit 1, at 407 |
| D `NOT-ENOUGH-WORK-YET-WORDS` | `classContext.test.mjs:135, 141`; `rosterProfileWiring.test.mjs:74`; `studentLearningProfile.test.mjs:61`; `weeklyPathGoal.test.mjs:282` | "Establishing baseline" | "Not enough work yet" | exit 1 in each, at those lines |
| D | `weeklyPathPlan.test.mjs:144` | the label says "Baseline" | the state is `BASELINE` | exit 1, at 144 |
| D | `legacyEvidenceAdapter.test.mjs:103` | the label is not "Establishing Baseline" | it is not "Not enough work yet" | exit 0: the old line can no longer fail, which is why it moved |
| J `TEST-CHECKS-WORDS` | `secureRichToolPreflight.test.mjs:51`; `testCycleAuthoringPreflight.test.mjs:360`; `testCycleTeacherActionsPanel.test.mjs:73-74` | the old sentences | the new sentences, as exact | exit 1 in each, at 51, 360 and 73 (74 is not reached) |
| I `PRACTICE-TEST-MESSAGE-WORDS` | `tests/browser/accessibilityTeacherScreens.mjs:597` | "Secure session created" | "Practice test created" | not run yet |
| N, both forms | `tests/browser/accessibilityTeacherScreens.mjs:844`; `tests/browser/teacherScreensA11ySweep.mjs:252` | "Question 2 · multiAnswer" | "Question 2 · Several answers" | exit 1 in the run above: the ratchet and both contrast jobs. Not yet run with the new line |

`TEKS-PATHWAY-TEST` adds a test to a file that `TEKS-OPENS-ON-CLASS-COURSE` brings; it changes no line.

**Known clash:** the test of `TEKS-SCREEN-BUTTONS` expects a button "Full JSON", which wording patch B renames "Export everything". Whichever lands second is cut again.

## 2026-12-23, 07:35 UTC, later: patch P is withdrawn

- **Ruling, lanes lead, 08:00 UTC by its clock:** "with you, the demo evidence lane and audit three all preferring GRADE-EXPORT-ALREADY-EXPORTED 8b58c891, patch P (d5bbdeb3) is SET ASIDE: mark it withdrawn-in-favour on your page, keep the file, and take it out of any stack you gate from now on (your "final cuts" tree cf14585a included P: say which of your suites must be read without it, and whether STUDENT-ASSIGNMENTS-OPENS and the rest stand unchanged when P is removed). I tell the owner it is settled unless they say otherwise. The grade transfer model finding (gradeTransferModel.js:393 …) goes to the integrator on my board with the second-hour walk's export findings."
- **One suite is to be read without P:** the final cuts on `e9327740c`, tree `cf14585a`. P's own suite no longer matters. No other green suite had P in it, the newest (`d516f726`) included.
- **The other four stand unchanged.** Applied again without P: tree `67ca2aec3aea`. It differs from `cf14585a` by P's four files only: one line of `GradeTransferCenter.jsx`, its test, its note and its record. On that tree the 26 test files that read Grade Export or the switch ledger pass: 319 run, 319 pass. The full suite was not run again there.

## 2026-12-23, 07:35 UTC: the five patches are ready for audit three

- **Result:** full suite 22,303 run, 22,301 pass, 0 fail, 2 skipped, on one tree with all five; browser checks and screens done; first load no larger. Table of checks: `slice-patches/README.md`, batch six. Shas and trees: the entry below, unchanged.
- **Task, lanes lead, 06:35 UTC:** "Three sentences in the real product that contradict themselves, found by the demo school audit (page: claude/lane-ll-audit-demo-school @ f5d279ed0), for you: (1) Failure notices, for a class linked but not yet read: "TEAMS has not been read for this class", then "No student is below 70 in TEAMS". (2) TEAMS > Files: "112 finalized grades", then "No finalized grade could be produced yet", when only two students did nothing. (3) Class page "Inclusion supports 0" … NOT yours … For (1) and (2): confirm each on main 2e9ff54b9927 behind the rig, find the file and line, and if it is in your files cut one held patch per fault (red test, mutation-checked, first load by content, exact new words for the owner); if it is in grading code, a class list or another lane's file, send me the finding and the file, no cut."
- **Task, lanes lead, 06:48 UTC:** the order changed: file 04 of the landing set joins TABLE, NAMES-THE-LESSON and O; "on main 2e9ff54b9927 + the eight landing files + AFTER-GROUP-4: (1) re-cut STILL-CHECKING, records only if that is all it is, and say "code unchanged"; (2) re-cut wording patch G there; (3) say whether NAMES-THE-LESSON needs anything now that file 04 carries it. Send differences to audit three." Answers: code unchanged; done; nothing.
- **Verdict, lanes lead, 06:59 UTC:** "audit three finds your patch P (GRADE-EXPORT-SELECT-WORDS d5bbdeb3, CONFIRMED) and the demo evidence lane's GRADE-EXPORT-ALREADY-EXPORTED 8b58c8910835 cure the same Grade Export line two ways; with both in, the other's test goes red and the class says the same thing twice. One of the two lands, never both: the owner's choice, on my board. Audit three leans to the other because it also explains a class with some exported and some not. Cut nothing; if you see a reason P is the better one, or a way one sentence serves both cases, send it to me in three lines." Answer: no reason for P; take the other.
- **Accessibility rows, 06:35 UTC:** only `GradeTransferCenter.jsx` (P59) is this lane's file, and it is cut. Handed back: `DisciplineTracker.jsx` (F59), `ClassRewardCatalogEditor.jsx` (F61, P57), `attendanceExtensionControls.js` (P58), `ClassesWorkspace.jsx` (P59).

**For the owner**
1. May Failure notices leave out "No student is below 70 in TEAMS." until TEAMS was read? **Recommended: yes.**
2. May Grade Export say "At least one final grade is missing. Open the grades to check." when the other grades are final? **Recommended: yes.**
3. May each "Open grades" button tell a screen reader its lesson and class? **Recommended: yes.**

**Raised, not changed**
- **A lesson already uploaded cannot be exported again while one student has no grade.** In the 112-grade lesson, "Export again" is gone and only "Download last file" is left. `gradeTransferModel.js` 393 counts only grades changed since the upload, so an unchanged class with one missing grade becomes "needs review". That is what sends a file, so it is not this lane's to change.
- **Failure notices, never read:** the page also says "TEAMS showed no averages: show the Avg column…". TEAMS was not read, so that is not known either. Left, because it holds the only instruction on the page (`TeamsFailureNotices.jsx` 229). The cure needs new words.
- **Grade Export:** Export, Export again, Mark uploaded and Download last file have the same names on every lesson, as "Open grades" did.

## 2026-12-23, 07:15 UTC: five patches cut (now ready, see above)

At that time still to come: the full suite (one tree with all five, `d516f726b143cc2a8beebbbee93d95b5e08319f5`), the screens at 1366 by 768, and first-load bytes. Both faults below were found in the code, not yet seen on screen by this lane. Each patch waits for the owner's yes.

| Patch | Cut on | sha256 | Tree |
| --- | --- | --- | --- |
| `FAILURE-NOTICES-NOT-READ` | main `2e9ff54b9` | `092fae71317483a7cb2085f6218c85256eec75ba3d4cd4c615ff517f35d227e8` | `bd1e32064cb5a8f376d59cafba4d1edb698f7294` |
| `GRADE-EXPORT-NEEDS-REVIEW-WORDS` | main `2e9ff54b9` | `04d7f9cd05b40ba23ef847bbdb024e4fd292bb06f57bd081b53c9a32064a3d1a` | `26928334a4114c21b92f7ada2eb7730003f36deb` |
| `GRADE-EXPORT-OPEN-GRADES-NAMES` | main `2e9ff54b9` | `5b5abcc081f2a6bd6cc041f5025dc1e15189560b720145b881a7afc5c7e74958` | `3445570584ad546f5794b7e3cc112a05eaf7ca12` |
| `ACTION-CENTER-STILL-CHECKING-AFTER-GROUP-4` | the landing order, tree `9408bf36a180` | `e4a1e109293b6d1798b02bac896cdaf33f00339e65d17bb84fb0a5ca9adbeaae` | `b522930b17bff73514a334d03728efefbf2e16e3` |
| `ACTION-CENTER-WORDS-AFTER-GROUP-4` | the landing order, tree `9408bf36a180` | `7ce4c36f7a964dfe78ec74cd6ba9eb084715be054bf3ec481aaebfda2df22d08` | `57eb925cd66159d9d866c425607106a2fa40001a` |

"The landing order" is main `2e9ff54b9`, the eight landing files of `claude/lane-polish-fixes`, then the row 167 lane's `ACTION-CENTER-PHONE-ROWS-AFTER-GROUP-4` (`c74ca738`, which replaced the `dd0e1cd4` the lanes lead named) and `BELL-SCHEDULE-PHONE` (`8c5e8caa`).

- **Ran:** each patch's own test passes, every planted fault is red, ledger exit 0 for each. Lint exit 0 on the joined tree.
- **Still checking, after group 4:** code and tests unchanged line for line; the ledger records are new.
- **Those two Action Center patches together:** the second to land needs its ledger record cut again.
- **`ACTION-CENTER-NAMES-THE-LESSON`** needs nothing: landing file 04 carries it.

## 2026-12-23, 06:45 UTC: the final cuts pass the full suite; the walk done again on the right build

- **Full suite of the final cuts** (`ACTION-CENTER-TABLE`, patch O, `ACTION-CENTER-STILL-CHECKING` `4a9b612b`, `STUDENT-ASSIGNMENTS-OPENS`, patch P `d5bbdeb3`) on main `e9327740c`, tree `cf14585af174ebea48820a738f79385803ae1972`: 22,195 run, 22,193 pass, 0 fail, 2 skipped, in 24 parts, counts added up. Lint exit 0.
- **The walk again**, on the preview's own build: "Message a family" is fine. No class is linked to TEAMS there either. One new row, which patch K cures. The table below is corrected.
- **Row 167's lane** has cut `ACTION-CENTER-PHONE-ROWS` (`a801cfef`) on top of this lane's three, and its audit has it. When it passes, this lane re-cuts `ACTION-CENTER-NAMES-THE-LESSON` and wording patch G on top, keeping its table roles on the lines they change.

## 2026-12-23, 06:05 UTC: audit three confirms the third cut; a correction to the walk

- **Verdict and question, lanes lead, 06:00 UTC:** "audit three CONFIRMED the third cut of ACTION-CENTER-STILL-CHECKING (4a9b612b); it waits on your suite and the owner. A question from the demo sample lane (session_01L3q7PPDGY4466CpdxxKUnB) about your walk's worst row, Families "Message a family" showing "The teacher harness has no fake for the callable familyOutreach…": it cannot reproduce it when the preview is built with the preview's OWN command; the stand-in has been there since 19a69d6ac and the harness shows that error only when built another way. Tell that lane, and me, exactly how you built and the address you opened. If you built it another way, say so on your page and strike that row and the TEAMS row as "not what a visitor sees", then re-open those two screens on a build made with the preview's own command."
- **I built it another way.** The correction is above the walk's table, and both rows are struck. The two screens will be opened again when the running suite ends.

## 2026-12-23, 06:05 UTC: audit three on the "still checking" re-cut

- **Verdict, brought by the lanes lead, 05:48 UTC:** "audit three on the STILL-CHECKING re-cut 0a86780e: TAKE WITH ONE CHANGE (top of its page on claude/lane-audit-three). Its change is in; the condition you added is the fault. The server also refuses a Test, every time, when its first student work was done in another teacher's class, whatever classes it has now (the server's own test holds it; the audit ran it on the emulator, 14 of 14). So with your condition that teacher is told to reload for good. One sentence fits both cases and replaces the earlier one for the owner: "Retests are not shown here for a Test that another teacher's class has, or has already worked on." Treat any refused Test that has one of this teacher's classes that way; exact lines on the audit's page (40 tests pass with them). Re-cut, add that case to your tests and your browser check, run the suite on the final cut, difference to audit three, hash to me. Tell the row 167 lane the base moves again."
- **Re-cut with the audit's lines, nothing added:** sha256 `4a9b612bf4de47c638c46950376b89c01a64e36500d53c449c609515415b0d40`, tree `3f8c72d73c076df33ae738279c27309f619cb0c5`.
- **For the owner, in place of the shared-Test sentence asked at 05:50:** may the Action Center say "Retests are not shown here for a Test that another teacher’s class has, or has already worked on."? **Recommended: yes.**
- **Running:** the full suite of the final cuts, tree `cf14585af174ebea48820a738f79385803ae1972` on `e9327740c`. Two earlier starts were stopped and do not count. This takes the place of the run named at 05:58.

## 2026-12-23, 05:58 UTC: audit three on patch P

- **Verdict, brought by the lanes lead, 05:34 UTC:** "audit three on GRADE-EXPORT-SELECT-WORDS b81d6449 (its page at ebc8272b8): TAKE WITH ONE CHANGE, then the owner's yes. "Already exported" can be said of a lesson that never went out: a lesson "Not due yet" can still be selected if one student's grade is already final, and the patch then says "already exported". Say it only when every lesson in the list was exported: one condition and one test line, both on the audit's page (its test fails on your patch and passes with the change). Re-cut, difference to audit three, new hash and the suite count to me."
- **Re-cut:** sha256 `d5bbdeb39b524d1eea6bb91d629de3f37a267860db1be63deebc2a6ab047f530`, tree `18a5240aa393cee75c4655229f0dd2bc2e94a1a9`, on `e9327740c`.
- **Running:** one full suite of both re-cuts with `ACTION-CENTER-TABLE`, patch O and `STUDENT-ASSIGNMENTS-OPENS` on `e9327740c`, tree `87810c0a97da29ce532c81ddfe0ef33ea7022013`. An earlier start, with P's first cut, was stopped and does not count.

## 2026-12-23, 05:50 UTC: audit three on batch five

- **Verdicts, brought by the lanes lead, 05:32 UTC:** "STUDENT-ASSIGNMENTS-OPENS 7812a5ab: TAKE, on the owner's yes. ACTION-CENTER-STILL-CHECKING 15a53a80: TAKE WITH ONE CHANGE: for a Test given to this teacher's class AND another teacher's, the server refuses both teachers every time, so the page says "Some actions could not be loaded. Reload the page to try again." for good and reloading never helps. That case needs its own true sentence (the audit's tried wording is on its page). Re-cut with it, a test for that case red without it, the difference to audit three, new hash and full suite to me. The new sentence is the owner's." Patch P is with audit three.
- **Re-cut:** `ACTION-CENTER-STILL-CHECKING`, sha256 `0a86780e50a9fa7d740a5fdb183560cdd08beb1207f7813e8f8133c9cd196b23`, tree `5d977e0ed2705cdc68278ee81dde11f7102914b4`. Its full suite is running.
- **Patch P's full suite:** 22,161 run, 22,159 pass, 0 fail, 2 skipped, in 24 parts, counts added up.
- **For the owner, one sentence more:** may the Action Center say "Retests are not shown here for a Test that is also given to another teacher’s class."? **Recommended: yes.**
- **Raised by the audit, on main too, not claimed:** family contacts are read up to 2,000 and support events up to 750. Past that, older rows are missing and no line says so.

## 2026-12-23, 05:35 UTC: a visiting coordinator's walk of Class, TEAMS, Families and Weekly Path

- **Task, lanes lead, 05:00 UTC:** "(1) a row with no owner, from the accessibility pass: the Gradebook at 1366 wide runs its headings together, "ClassworkPracticeDOL" (gradebookTabView.jsx:213). Reproduce behind the rig (41504acce or later), check no other lane or open pull request holds that file, and cut a one-row held patch with a test red on main, for audit three. (2) Then walk, as a visiting coordinator on the made-up school at 1366 by 768 and at 1024, the teacher screens nobody has walked tonight: Families, TEAMS and grade transfer up to but not past any real send or export, Weekly Path, Class. Rows into your Polish notes, ranked; cut only rows in files you already hold; anything in src/components/teacher/next or TeacherWorkspace.jsx is a finding for the integrator."
- **(1) Not cut: the row has an owner.** `GRADEBOOK-TABLE` on `claude/lane-polish-fixes` names the same "ClassworkPracticeDOL" and changes that line; its audit says take once its full run is clean. Pull requests #928 and #901 also change the file. Not reproduced by this lane.
- **(2) How it was walked.** The shared rig (`517cb7392`), started fresh, its last line "proved". The demo school of `claude/preview-new-student-view` at `19a69d6ac`, which carries work not yet on main; file and line below are main's. Made-up teacher, both teacher views, 1366 by 768 and 1024 by 768. Every tab under Class, TEAMS, Families and Weekly Path in the new view; Classes, Weekly Path, Parent Contacts, Grade Export and Attendance History in the usual one. A made-up TEAMS section number was saved, to see the linked screens. "Send now", "Send through TEAMS" and every export were left alone.
- **Good on both widths:** no page error, nothing scrolls sideways, no column heads run together. Attendance, Conduct, Routes and the class page read well.
- **TEAMS with grades in it was not seen:** the demo school has no linked class and no TEAMS reading, so Differences, Outlook and TEAMS gradebook showed only their empty state.
- **Cut from the walk:** `GRADE-EXPORT-SELECT-WORDS`, wording patch P. Its full suite is running.

### The walk, ranked

**CORRECTION, 23 December, 06:05 UTC: this was not the build a visitor sees.** I built the preview branch with the shared rig's `school.vite.config.mjs`, not with the preview's own command (`npm run demo:school -- --new-student-view`), and opened `/tests/browser/teacherWorkflow/index.html?reset=1&demo=1` without `&fullClass=1&questions=systems`. The preview's own build adds stand-ins that mine did not have. **Rows 1 and 2 were struck at 06:05.** **Opened again, 06:30 to 06:40 UTC,** on `npm run demo:school -- --new-student-view` at `19a69d6ac`, inside the shared rig's sealed network (proved), at the preview README's own teacher address (`?reset=1&fullClass=1&demo=1&questions=systems&states=1`), every tab again at 1366 by 768 and 1024 by 768. Row 1 is gone, row 2 is back, one row is new, and every other row reads the same. No page error, no sideways scrolling.

| Rank | Screen | What a visitor sees | Embarrassing | File and line | Whose |
| --- | --- | --- | --- | --- | --- |
| ~~1~~ | ~~Families, Contact, "Message a family": a red programmer's error~~ | **Struck: not what a visitor sees.** On the preview's own build the screen works and reads well | | | |
| 2 | TEAMS, all tabs. **Opened again on the preview's own build: still so** | Every class "Not linked to TEAMS", and five of the six tabs empty but for that. This is the sync a district will ask about first | yes | demo data | the demo school's lane: link one class and give it a TEAMS reading |
| new | Grade Export, "Variables on Both Sides", "Held back, excused or needing review (30)" | "No finalized canonical grade" beside all 30 names. Only the preview's own build has such a lesson | yes | `src/components/teacher/GradeTransferCenter.jsx` 156 | **this lane's wording patch K**, waiting for the owner. That a finished lesson has no grade for anyone is demo data |
| 3 | Families, Failure notices | "Example, Avery", "Sample, Jordan", "Placeholder, Kai", who are in no class, with TEAMS averages for a class that is not linked | yes | `tests/browser/teacherWorkflow/fakeAdminScreens.js` | already on the demo sample work lane's page |
| 4 | Weekly Path, "This week" | Everyone 0 of 4, 0% in amber, and "On Track" | yes | `src/platform/path/weeklyPathGoal.js` 468 | cured by `WEEKLY-PATH-WEEK` on `claude/lane-polish-fixes`, waiting for the owner |
| 5 | Families, Contact | Two titles, "Families to contact" and "Parent Contact Center"; centred labels; boxes past the edge of their card; "canonical student ID" | yes | `src/components/teacher/ParentContactCenter.jsx` | the form and the words are cured by this lane's `PARENT-CONTACTS-FORM` and wording patch M. The second title, and "Failure notices" offered three times on one page, are not: `next/FamiliesContact.jsx` 78, for the integrator |
| 6 | Class page, one class | "Live class mode. This screen stays lightweight during class and does not keep every student's historical grade record in memory" | yes | `src/ClassesWorkspace.jsx` 159 | cured by `PLAIN-HOME-WORDS` on `claude/lane-polish-fixes` |
| 7 | Grade Export, and TEAMS, Files | "Select all 1 exportable" under "To export 0" | yes | `src/components/teacher/GradeTransferCenter.jsx` 967 | **cut by this lane: wording patch P** |
| 8 | Class, Class page, with a class already chosen at the top | Still the list of all classes, with no mark on the chosen one, and that class's rewards and passes below. Pressing its card opens it | yes | `src/ClassesWorkspace.jsx` 53; the class chosen comes from `TeacherWorkspace.jsx` | nobody; for the integrator |
| 9 | TEAMS, Differences, Routes, Outlook and TEAMS gradebook, not linked | "Enter this class's TEAMS section to start", with no box to enter it in; the next line says it is on Sync | no | `src/platform/gradeTransfer/teamsSyncPanelModel.js` 71 | nobody |
| 10 | TEAMS gradebook, linked, not read yet | "Not read from TEAMS yet" said 11 times on one page, on 8 lesson rows and 3 times above. At 1024 each row takes two lines | no | `src/components/teacher/TeamsSyncClassCard.jsx` and the gradebook panel under it | nobody |
| 11 | TEAMS, Routes and TEAMS gradebook | "#Count 0", "MU: …", "Assignment for Extra Credit Only? set to Y": the gradebook company's own codes | no: a district that uses TEAMS knows them | the same | nobody |
| 12 | Points & passes, and the class page | "MathMaster checks the words you type, but it cannot read your mind" | no, but the tone is off | `src/components/rewards/ClassRewardCatalogEditor.jsx` 229 | nobody |
| 13 | Class page, roster | "WARMUP · Q1" and "CLASSWORK · Q2" in capitals; the page says "Warm-Up" elsewhere | no | `src/ClassesWorkspace.jsx` 279 | nobody |
| 14 | Weekly Path and Attendance History (usual view) | Names first name first; every other list is last name first. Attendance History is also in first-name order | no | `src/components/teacher/AttendanceHistoryPanel.jsx` 170; Weekly Path's table | nobody |
| 15 | Weekly Path goal | The choice "MathMaster selects" has "MathMaster selects" as its explanation; the three lists are three heights | no | `src/platform/path/weeklyPathGoal.js` 81; `src/components/teacher/WeeklyPathControls.jsx` | nobody |
| 16 | Grade Export | "29 students in this scope" | no | `src/components/teacher/GradeTransferCenter.jsx` | nobody |
| 17 | Failure notices | The title twice; the Subject box in the browser's own bevelled style beside a styled one | no | `next/FamiliesFailureNotices.jsx` 26, for the integrator; `src/components/teacher/TeamsFailureNotices.jsx` | nobody |

- **Row 167, Action Center on a phone, belongs to another lane** (`claude/lane-polish-row-167-action-center-phone`), by the owner's order. It builds on `ACTION-CENTER-TABLE`, patch O and `ACTION-CENTER-STILL-CHECKING`. This lane cuts nothing there. `ACTION-CENTER-NAMES-THE-LESSON` and wording patch G go after it, re-cut by this lane.

## 2026-12-23, 05:02 UTC: nothing is running

- **Waiting for:** audit three on batch five and on the re-cuts; the integrator on `GRADES-DETAILS-WORDS` (`vite.config.js`); the owner's yes on the rest.
- **TEKS & Mastery, another lane:** the accessibility review lane (04:53 UTC) will cut three small patches in `src/TexasStandardsDashboard.jsx`: `TEKS-COURSE-CHOSEN-SAID`, `TEKS-PATHWAY-KEEPS-PLACE` and `TEKS-PATHWAY-WORDS`. Told them: the second probably meets `TEKS-OPENS-ON-CLASS-COURSE` near line 228, and to try theirs with `TEKS-ROW-4-BOTH` too.

## 2026-12-23, 04:30 UTC: rig rule

- **Rule, lanes lead, 04:23 UTC:** "after ANY container restart, run 'bash start.sh' in the shared rig again and see "proved" before using in.sh. The rig's audit found in.sh trusts a saved process number and after a restart can run your command on the real network; a fix is being made on claude/lane-safari-firefox-walk. A clean browser log alone is not proof. Rule is on docs/handoffs/lanes/lane-rules.md, claude/lanes-lead at 02fae3b98. If you used in.sh after a restart without start.sh, tell me by message what ran. No reply needed otherwise."
- **This lane has not used `in.sh`.** Its own rig makes a new network with no way out for each run, saves no process number, and opens no page of the app until six real hosts have been refused in that same run.

## 2026-12-23, 04:35 UTC: batch five, two patches ready for audit

- **Task, lanes lead, 04:14 UTC:** "one more row for you, found by the demo school audit on the real product. On a teacher's page for one student, under Assignments, a scheduled lesson reads "Opens" followed by its DUE date (src/components/teacher/StudentAssignmentsList.jsx line 68). Reproduce on made-up data behind the block, add it to your Polish notes, and cut a one-row patch with a test that goes red on the old line. Check first that no other lane's patch touches that file; send it to audit three with the usual details and put it in your status file."
- **`STUDENT-ASSIGNMENTS-OPENS`:** seen on screen on main, cut, ready.
- **`ACTION-CENTER-STILL-CHECKING`:** its browser check has run, ready. **The lost retest rows are now seen on screen:** 0 rows without the patch, 1 with it.
- **Patch O, full suite on its own tree:** 22,164 run, 22,162 pass, 0 fail, 2 skipped, in 24 parts, counts added up.
- **Full suite** of the three Action Center patches and `STUDENT-ASSIGNMENTS-OPENS` on main `e9327740c`: 22,192 run, 22,190 pass, 0 fail, 2 skipped, in 24 parts, counts added up. Lint exit 0.
- Hashes, trees and what ran: `slice-patches/README.md`, batch five.
- **For the owner:** 1. May the Action Center say "Still checking for more actions…" and "Some actions could not be loaded. Reload the page to try again."? 2. May a teacher's own retest rows show there when another teacher has a Test too? 3. May a lesson that has not opened say when it opens, and when it is due? **Recommended: yes to all three.** 1 and 2 are one patch.

## 2026-12-23, 04:05 UTC: the "still checking" line is cut; its browser check is still to run

- **Ruling, lanes lead, 03:45 UTC:** "Yes, cut it: all four sources in one patch, as you recommend, on main 44403d0d1fe9 after patch O. Keep it to the files you named; measure first load by content rather than expect 0; tests: each source late, each failed, all arrived (no line), and that the line never claims everything was checked when one failed; a mutation for each. The two sentences go to the owner. Write the side-menu count as its own claimed row, not built (it needs the workspace, the integrator's). New O (2e02a295…3c18) goes to audit three for the difference."
- **Cut:** `slice-patches/ACTION-CENTER-STILL-CHECKING.patch`, in the files named. **Not ready:** the browser check waits for the full suite of patch O to end.
- **Found while cutting, read in the code and not seen on screen: on main, a teacher's retest rows can be lost.** The page asks the server about every Test in the school's shared list (`useTeacherActionCenterData.js` 222). The server refuses one that is another teacher's, or that has no class (`functionsCommon.js` 198). One refusal drops every retest row, the teacher's own too. Left alone, the new line would have said "could not be loaded" for good, so the patch handles it: a refused Test gives no rows and leaves the others alone. **Own retest rows can then appear that did not show before**, which the owner should know when saying yes.
- **Also handled:** where a district has no Discipline Tracker, the server always refuses that read. It is not counted, or every teacher there would see the failure sentence for good.

## 2026-12-23, 03:50 UTC: audit three on patch O, and a row claimed

- **Verdict, brought by the lanes lead, 03:41 UTC:** "Audit three on patch O, ACTION-CENTER-EMPTY-WORDS (120a72b2): TAKE WITH ONE CHANGE, then the owner's yes. "Nothing is waiting here right now." can be false: with one overdue family follow-up and that load failing, the screen says it for good; if the load is late, it says it until the row arrives. Only grade exports have a "still checking" signal. Use a sentence that stays true, such as "No open actions to show right now." Both existing checks still protect the wait for grade exports. Re-cut, new hash to me. And a row for your status file, on main too: the Action Center has no "still checking" signal for its other four sources; claim it, and propose the smallest honest fix (a line while any source is still loading or failed)."
- **Patch O is re-cut** with that sentence: sha256 `2e02a29506c3dd829340e8d8a22796ec547364e42e160fab5e40dea96a093c18`, tree `be20cbc8c2e8b00d054c84db9d339366a7ce43d3`, on `44403d0d1` after `ACTION-CENTER-TABLE`. Its journey passes at both sizes. A full suite on its tree is running.

### Claimed: the Action Center does not say when a source is late or failed

**Proposed, not cut.** Read in the code on main `44403d0d1`; audit three saw it on screen.

**What is wrong today.** Five things fill this page. Only grade exports say they are loading. If any other is late or fails, its rows are missing and nothing says so. The failure goes only to the browser's log, and the count in the side menu is short too.

**The smallest honest fix:** one line above the filters, with rows or without.

| When | The line (words for the owner's yes) |
| --- | --- |
| Any of the four is still loading | Still checking for more actions… |
| Any of the four could not be read | Some actions could not be loaded. Reload the page to try again. |
| All four have arrived | No line |

**Where each signal comes from:**

| Source | Signal today | What it needs |
| --- | --- | --- |
| Family follow-ups | Already kept: `parentContactsStatus.js` says loading, failed or ready | The page reads it. The list is already handed to the page |
| Support events, and returns from absence, which are worked out from them | Already kept: `supportEventsStatus.js` | The same |
| Discipline Tracker rows | None | `loadDisciplineActionItems` notes that it started, finished or failed |
| Retests | None | The teacher kit's `listTeacherTestCycleRecords`, which only the Action Center calls through the kit, notes the same. One Test that cannot be read drops every retest row today, so one failure must show the line |

**Files:** `TeacherActionCenter.jsx`, `disciplineActionItems.js`, `teacherKit.js`, one small new file for the last two signals, and tests. Not `TeacherWorkspace.jsx`, not the hook that reads the data, no server function, nothing on the integrator's list. All of these load on demand, so I expect 0 first-load bytes; **not measured**.

**It would not cover:** the side menu's count, which stays short while a source is late or has failed. That needs the workspace, and is a second step if wanted.

**Also seen in the code, not proposed here:** if the export history cannot be read, grade exports are worked out without it (line 204, on purpose, "as before"), so a grade already exported could be listed again, and nothing says so.

**Recommendation:** all four in one patch. With only the two easy ones, the page would look finished while retests or discipline rows were still missing.

## 2026-12-23, 03:08 UTC: wording patch O, an empty Action Center

- **Task, lanes lead, 03:03 UTC:** "One small row passed to you from the top-twenty lane, since you hold that file and line: coordinator's page rank 23, Action Center says "No open actions match these filters." when no filter was set. With no filter chosen say "Nothing is waiting here right now."; with a filter keep today's sentence. tests/browser/teacherWorkflow/actionCenterReopenJourneys.mjs looks for today's words and must look for the new ones too (words only; keep what it protects). Cut it on main 44403d0d1fe9, on top of your patch on that line, with a mutation-checked test; words for the owner's yes; hash to me."
- **Cut:** `slice-patches/ACTION-CENTER-EMPTY-WORDS.patch`, on main `44403d0d1` with `ACTION-CENTER-TABLE` under it. **Ready for the owner's yes** as wording patch O: its journey passes on screen. A full suite on its own tree is running. What ran is in `slice-patches/WORDS-before-after.md`.

## 2026-12-23, 03:05 UTC: audit three on batches three and four

- **Verdict, brought by the lanes lead, 02:53 UTC:** "Audit three on your six (claude/lane-audit-three @ 9d9fd582c): PARENT-CONTACTS-FORM, GRADES-DETAILS-QUESTION-TEXT, ACTION-CENTER-NAMES-THE-LESSON: TAKE. TEKS-PATHWAY-TEST: TAKE, after TEKS-OPENS-ON-CLASS-COURSE. Two need one change each: (1) TEST-CHECKS-FOLD can hide a failed check: with Review optional and no Review section, main shows "✗ Review: configured" under "Secure preflight passed" and your patch folds the ✗ away with nothing said. Keep the list open when any check has failed (one line plus its test). (2) ANALYTICS-FITS-THE-CLASS can remove real figures: an Algebra II class that has done Algebra I work has numbers in that table and they vanish (71% and 62% in the audit's run). Keep the table when any strand has evidence (one condition plus a test); the empty table still goes. Rewrite the ledger record for each changed line. Re-cut both on main 06dfdc16382a, new hashes to me for the audit's difference check. In GRADES-DETAILS-QUESTION-TEXT's note add what the audit saw: if a question is repaired after a student answered, the page shows the repaired words."
- **Done.** Both re-cut, the note added. Hashes, trees and what ran are in `slice-patches/README.md`.
- **Full suite** of the six with their course patch on main `44403d0d1` (tree `5c5d1fabe23fa23f695924356d56a59234148008`): 22,179 run, 22,177 pass, 0 fail, 2 skipped, in 24 parts, counts added up.

## 2026-12-23, 02:35 UTC: both full suites are green

- **Wording patches B to N, together:** 22,189 run, 22,187 pass, 0 fail, 2 skipped. In 24 parts, counts added up. Ready for the owner. N waits for the integrator's yes for `vite.config.js`.
- **Batches three and four, together with the course patch:** 22,143 run, 22,141 pass, 0 fail, 2 skipped. In 24 parts, counts added up. **Ready for audit.**
- **Main moved to `06dfdc163`:** all 28 patch files apply there, ledger exit 0 each. The suites ran on `5f52032a5` and were not run again.
- **Ruling, lanes lead, 23 December, 01:39 UTC:** "N in both forms received; both hashes and the 12-line description go to the integrator on my board with the question which form lands. Hold both until answered. Send the B-to-N suite count when it ends."
- **Not run:** the emulator suites, the browser certifications on batches three and four, and the demo school.

## 2026-12-23, 01:15 UTC: seven patches passed, twelve wording patches, four more

- **Row 4 is this lane's alone.** The integrator's lane has dropped its copy (integrator's page, 22:58 UTC, brought by the lanes lead).
- **Seven looks and behaviour patches:** `slice-patches/README.md`, with what ran.
- **Thirteen wording patches, waiting for the owner's yes:** `slice-patches/WORDS-before-after.md`, today's words beside the proposed ones, lettered B to N; A is withdrawn. Pictures are in for all but J and K. The second full suite, on B to N, has passed (above).
- **First load, wording patches:** B and N add 0 bytes alone and together, after a re-cut of N. All of B to N add 5 compressed bytes for a student and 8 for a teacher, all of it D's label.
- **Ruling, lanes lead, 23 December, 01:29 UTC, on the 8 and 21 bytes B and N first added together:** "I cannot accept them, and 'only one of B and N can land' is not the answer either. Find 0: the cost is the NAME of a new shared chunk in the first load, not the words, so remove the cause: put the shared piece into a module both screens already load together outside the first load, or let each of B and N keep its own few lines if what they share is words only and not logic (state which it is; never duplicate logic), or make B and N one patch if that gives 0. Measure by content with names held still for B alone, N alone and both. If none reaches 0, tell me what you tried and it becomes a question for the owner with D's 5 and 8. Splitting the suite into 24 parts is sensible; report the parts' real counts added up, and say that it ran in parts." **Done: the first way, by a build setting.**
- **Ruling, lanes lead, 23 December, 01:33 UTC:** "0 for B and N is the right result. Two things. (1) vite.config.js is a file the integrator clears by name (it did so for the solver lane's 5C tonight, which also adds lines there, beside a teacher-help switch that arrived with the 00:43 merges). So N is HELD until I have its yes for that file; I ask now. Say in N's README exactly which lines you add, that they are independent of 5C's lines and the teacher-help switch, and the result of applying N with solver 5C (branch claude/lane-solver-anywhere-design, slice-patches/restack-5f52032a/) in both orders. Keep a second form of N ready that does not touch vite.config.js (N alone, with B waiting), so one can land if the answer is no. (2) Your message gives N's sha256 as "9ffsha": send the real 64 characters." **Done.** N is held; the lines, both orders and the second form are in `slice-patches/WORDS-before-after.md`.
- **Batch four (ready since, see above):** row 42's question text, a test for TEKS Pathway, and wording patch N (rows 10b and 42). Nothing is on hold now.
- **The seven passed audit one.** Full platform run on their final tree, alone, history fetched: 22,127 run, 22,125 pass, 0 fail, 2 skipped, exit 0 (23 December, 00:14 to 01:02 UTC).
- **Batch three (ready since, see above):** rows 147, 154, 158 and 169, and the Analytics alignment. Pictures and bytes (0 each) are done; their full suite is queued after the wording one.

### The rows left open to this lane: 49, 152, 157, 158 and 160

Read in the code. Not opened on screen yet.

| Row | File(s) | Kind | Who else is in the file | Claimed? |
| --- | --- | --- | --- | --- |
| 158, Parent Contacts | `src/components/teacher/ParentContactCenter.jsx` | looks (labels, date boxes, the button inside a sentence); words ("canonical student ID") | No lane's patch found | Yes |
| 152 and 160, Path content coverage | `src/components/teacher/PathCoverageAudit.jsx` | words, and looks (the red "Needs work") | No lane's patch found | No. It is an administrator's page, not a teacher data screen, and its words touch how supports for students with disabilities are described. It needs an owner of its own |
| 157, Student Access | `src/SignInAccess.jsx` | looks and words | Pasted list, polish fixes, district admins, teacher view P20 and P25 | No: too many hands |
| 49, code for maths in the live view | `src/components/teacher/LiveClassMonitor.jsx`; the inspector half in `ResponseInspectorFieldView.jsx`, which already draws maths | behaviour | Slice N, the Spotlight patch, teacher view P14 | No: the live half is held, and the inspector half may already be right. It needs a look on screen |

### Made-up data the demo school needs, for the demo sample work lane

**This lane's screens were opened in the plain test school of `tests/browser/teacherWorkflow` on main, not in the demo school** (`&demo=1`, on the preview). The list was written from the test school. The demo sample work lane has checked it against the demo and placed the missing states in its slices 2 and 4 (`docs/plans/2026-12-22-demo-sample-work-design.md`, section 2, at `cb0d40c3a`).

| Row | What is missing | What to add |
| --- | --- | --- |
| 4 | **Nothing: corrected.** The demo school already has Algebra II work, 42 question records. The empty page was the plain test school | Nothing |
| 38 and the coverage line | **Nothing: corrected.** The demo's Algebra II questions each have a TEKS and a DOK level. "0%" was the plain test school | Nothing |
| 47, 41 and 154 | Every student is at "Establishing Baseline", and Analytics has 0 evidence points | For some students, 12 pieces of work or more, on 3 standards, from 2 kinds of work |
| 147 | The Test's checks come without their ticks, and nobody is assigned | A full answer with all ten checks, and a class of students at different stages |
| 169 | 3 rows; the walk saw about 18 | Several classes with finished lessons not yet exported |
| Teacher first hour P4 | No response with a history was opened | A response whose grade a teacher changed twice |
| 150 | Reached after all: creating a practice session in Secure Exams fills the monitor | A session in progress and a locked one, so the monitor is not empty on arrival |

## 2026-12-22: the claim (step 1). Nothing is cut yet

- **State:** 14 rows of the walk and 4 from the lanes lead's page claimed, 1 row returned as a question. Waiting for the lanes lead's answer.
- **The list:** `docs/handoffs/lanes/polish-walk.md` is on `claude/lane-polish-walk`, not on `claude/lane-polish-walk-two`. Row numbers below are its "No." column.
- **Main read:** `3c11bfcef`.
- **How each screen was reached:** the real app on the made-up school of `tests/browser/teacherWorkflow` (in-memory stand-ins, no Firebase), signed in as its teacher, today's teacher view, 1366 by 768, through the side menu. Not opened: the new teacher view, a phone, dark mode.
- **What ran:** only those page visits. No test suite, no build, no first-load measure.

"Words" waits for the owner's yes. "Looks" and "behaviour" are visible changes too, so they also need a yes by number before they merge.

| Row | Part | Kind | File(s) | Seen in the test school? |
| --- | --- | --- | --- | --- |
| 4 | a. Grey export buttons, the six tabs, the class list | looks | `src/TexasStandardsDashboard.jsx` 344-368 | Yes |
| 4 | b. Opens on Algebra I for an Algebra II class | behaviour | same file, from line 142 | Yes |
| 4 | c. "All classes" list under a class already chosen | behaviour | same file, 366 | Yes |
| 4 | d. "Full JSON", "Active Texas course registry" | words | same file, 349 and 354 | Yes |
| 38 | a. "0%" where nobody answered becomes a dash (screen only, not the export) | behaviour | same file, item table | Yes |
| 38 | b. "gradeLevel · B3", "guidedPractice", "freeResponse" | words | same file, item table | Yes |
| 9 **WITHDRAWN** | a. Column heads that touch | looks | `src/app/teacher/gradebookTabView.jsx` | Yes |
| 9 **WITHDRAWN** | b. "RIGOR UNKNOWN", "Check delivered rigor", "Time not recorded" | words | same file | Yes |
| 9 **WITHDRAWN** | c. The title "Gradebook and Evidence" | words | `src/app/teacher/TeacherWorkspace.jsx` 1501 | Yes |
| 10 **WITHDRAWN** | a. The integrity box moves below the questions | looks (order) | `gradebookTabView.jsx` | Yes |
| 10 | b. "0% credit" on an unanswered question | words | same file | Yes |
| 42 | "Question 1 · freeResponse · Grade ×1", no question text | words, and behaviour for the text | same file | Yes |
| 41 | "Adaptive posture", "Classifying evidence", "structural complexity…", "append-only", the paragraph on labels | words | `src/components/teacher/StudentProfileDrawer.jsx`, `StudentLearningProfileView.jsx` | Yes, except the run-together "A2.5ACurrent learning": on screen there is an 8-pixel gap; it runs together only in copied text |
| 47 | a. The same label twice on each Students row | behaviour | `src/components/teacher/StudentsRoster.jsx` | Yes |
| 47 | b. "Establishing Baseline" itself | words | `src/platform/profile/studentLearningProfile.js` 47 and 55, `src/components/common/StudentPerformanceBadge.jsx` 57 | Yes |
| 155 | a. "Supports" and "Math Path" heads touch | looks | `StudentsRoster.jsx` | Yes |
| 155 | b. "Compact roster first…" | words | same file | Yes |
| 154 | a. "n=0 evidence-qualified", "Diagnostic Level 6…" | words | `src/components/analytics/DistrictAnalyticsView.jsx` | Yes |
| 154 | b. "Algebra I strand" for an Algebra II class | behaviour | same file, and perhaps one prop in `TeacherWorkspace.jsx` | The heading, yes, with all classes. Not opened with an Algebra II class chosen |
| 169 | a. The plain centred table | looks | `src/components/teacher/TeacherActionCenter.jsx` | Yes |
| 169 | b. "Authoritative workflow", "open" | words | same file | Yes |
| 169 | c. Many rows for the same job | behaviour | same file | Partly: this school has 3 rows, not 18 |
| 227 | "(PR #401)" in the case review | words | `src/platform/caseReview/narrativeFacts.js` 132-255, `studentCaseReview.js` 458 | Yes, on its Print & export tab. Not printed |
| 151 | The session code in the success message | words | `src/components/assessment/TeacherSecureExamDashboard.jsx` 73 | Yes |
| 150 | a. "Question count" as a plain box | looks | same file | Yes |
| 150 | b. Pause, +5 min and Submit in the monitor | looks | `src/components/assessment/ProctorLiveMonitor.jsx` | No: needs a student inside a running session, which this school does not have |
| 147 | Ten ticks above the students | looks (closed by default), words for the ticks | `src/components/teacher/TestCycleControls.jsx` 536; the ticks' words are the server's, `functions/shared/testCyclePreflight.mjs` 438-442 | Partly: the green panel shows, but this school's answer carries no ticks and no students |

Rows 147, 150 and 151 are Secure Exams. They are claimed because no other lane was given them.

### Added from the lanes lead's page (gather of 21:44 UTC)

Rows on these screens found by other lanes, on `docs/handoffs/lanes/polish-from-lanes-lead.md`. Read there, not reproduced by this lane unless it says so.

| Found by | What | Kind | File |
| --- | --- | --- | --- |
| goal setting build | "0% TEKS + DOK metadata coverage" (seen here too) | words | `src/TexasStandardsDashboard.jsx` 375 |
| teacher first hour P4 | A response's history shows a computer's time | behaviour | `src/components/teacher/StudentResponseInspector.jsx` 53 |
| teacher first hour P11 | "No finalized canonical grade" on Grade Export | words | `src/platform/gradeTransfer/gradeTransferModel.js` 324. The same words in `functions/shared/teamsMakeupRules.mjs` 83 are the server's and are left alone |
| accessibility P36 | Analytics rows centred under left-aligned headings | looks | `src/components/analytics/DistrictAnalyticsView.jsx` |

**Not claimed, teacher first hour P19:** "67%R is not explained, not even on hover". On main the R has a hover note ("Includes a completed Practice-based Recovery…", `gradebookTabView.jsx`), read in the code. A screen without a mouse still gets nothing.

Already in the claim under the walk's numbers: teacher first hour P3 (42), P5's rigor label and P12 (9), P14 (4 and 169), P23 (154); Recovery turn-in's question cards (42) and column headings (9); goal setting's grey buttons and registry words (4). Accessibility P17's eight "Details" buttons: `A11Y-D-GRADEBOOK` rewrites that same button, so it is left to that lane.

### Row 37 is a question, not a polish fix

TEKS & Mastery says "Meets" while Analytics says "Not enough evidence". Seen: with all classes, TEKS & Mastery shows levels and Analytics shows 0 evidence points and all 28 students at baseline. From reading the code, the likely cause is that decision 69 let TEKS & Mastery alone read today's lessons from their sections; Analytics still reads the older flat list. That cause is not proven by a run.

**For the owner:** should Analytics count the same work as TEKS & Mastery? Recommendation: yes, but as its own piece of work with its own review, because the same reading also feeds the student's level and what My Math Path picks.

### Files another lane is also changing

| File | Who | Where they meet |
| --- | --- | --- |
| `TexasStandardsDashboard.jsx` | STAAR wording lane | Lines 342 and 358. Not touched here |
| same | teacher view `P20-titles` | Lines 354-358, new view only. Meets 4d on line 354 |
| same | teacher view `P10-tidy` | Line 337 |
| same | goal setting `E3` | The line that draws the tabs. Meets 4a |
| `gradebookTabView.jsx` | accessibility `A11Y-D-GRADEBOOK` | The table and the student's page: the same long lines as rows 9, 10 and 42 |
| same | `pr-teacher-sees-own-classes`, calculator techniques `T5` | Other lines (lines 25-41 and 230 for `T5`) |
| `StudentProfileDrawer.jsx` | `pr-teacher-sees-own-classes` | The "no class record" sentence only |
| `StudentsRoster.jsx` | polish fixes `OPEN-FULL-STUDENT-RECORD`, `pr-polish-three` | Lines 1-277. The heading (340) and the table (352) are not in them |
| `TestCycleControls.jsx` | `ITA-secure-test-item-analysis`, `LATE-TEST-ANSWERS-2` | Other lines (1-182, 674, 964, 1003). The green panel (536) is not in them |
| `TeacherSecureExamDashboard.jsx` | teacher view `P10-tidy`, `P20-titles` | Lines 76-87. Line 73 is just above them |

### Integrator's territory: written go-ahead needed

- `src/app/teacher/TeacherWorkspace.jsx`: line 1501 for row 9c, and one prop for row 154b if it is needed. It is listed because of its class lists; neither change touches them.
- `functions/shared/testCyclePreflight.mjs`, for the words of row 147. It needs a functions deploy. Without it, only the closed-by-default part is cut.

### Rows near this group that are not claimed

- 30 and 145: already patched by the polish fixes lane.
- 49 (raw code in Home tiles and Inspect Response), 152 and 160 (Path content coverage), 156 (Curriculum Pacing), 157 (Student Access), 158 (Parent Contacts): no lane was named for them in this lane's brief.

### Order proposed

1. Row 4, a to c. 2. Row 9a. 3. Row 10a. 4. Row 38a. 5. Rows 155a and 47a. 6. Row 169a. 7. Row 150a. Then the words, cut and marked as waiting for the owner.

## Verdicts and rulings received

- **2026-12-23, 01:13 UTC, the lanes lead, from the coordinator's first hour lane** (`568bb605b`, rank 9): TEKS Pathway's box says A.1A and its cards trace A2.4F. Asked whether `TEKS-OPENS-ON-CLASS-COURSE` cures it: **yes**, both now start on the class's course. A test-only patch holds it (`TEKS-PATHWAY-TEST`). Its rank 4 is support for row 4, noted in the README.
- **2026-12-23, 01:10 UTC, the integrator, through the lanes lead:** do not wait for the two hashes. Cut rows 10b and 42 on `5f52032a5c5c`; whichever lands second on line 246 is re-cut by its own lane. Asked whether the integrator's `GRADEBOOK-TABLE` patch or its Q240 box move covers "0% credit" on an unanswered question: `GRADEBOOK-TABLE` does **not**; the box move's patch is not on that lane's branch (at `37946ae8b` its page says "Waiting for the owner"), so it could not be read. 10b is kept.

- **2026-12-23, 01:01 UTC, the lanes lead, a safety rule for every lane:** before any page of the app is opened in a browser, every request to a non-local host must be blocked and logged, and the block must have been seen to refuse a call to a real Firebase host. **From here on this lane opens pages only that way.** Its earlier page visits were replayed under the rig of `claude/lane-safari-firefox-walk` (`54edf0f`): six real Google and Firebase hosts refused first, then no outside request from any page. Log: `polish-fixes-teacher-data/block-and-log.jsonl`: requests counted by host for every script; the line-by-line log was kept for the third of the three replays only. The earlier visits themselves had no block and no log; only the accessibility run did.

- **2026-12-23, 00:45 UTC, the integrator, through the lanes lead:** the "Academic integrity consequence" box move (Q240, this lane's 10a) and row 9 are built by the integrator's polish fixes lane. **10a is withdrawn, as row 9 was.** Main is now `5f52032a5c5c` (#906, #912, #915, #920). All 24 patch files were checked on it: every one applies, every ledger check exits 0, none needed a re-cut; the trees are in the two pages under `slice-patches/`.

- **2026-12-22, 23:26 UTC, the integrator, through the lanes lead:** polish row 9 (the gradebook table) stays with the integrator's polish fixes lane, built and at audit. **This lane's claim on row 9 is withdrawn**, and with it wording patch A, the page's title. Row 7 (page names) is the teacher view lane's for the teacher's screens. Asked whether rows 10 and 42 touch the same lines: **no.** On main `870b3d781`, row 9 is on lines 196, 213 and 235 of `gradebookTabView.jsx`, and the other lane's `GRADEBOOK-TABLE` patch reaches from 195 to 238. Rows 10 and 42 are both on line 246, which A11Y-D-GRADEBOOK and Recovery cut 2 also change.

- **2026-12-22, 23:24 UTC, audit one, through the lanes lead: all seven TAKE**, each on the owner's yes by number, at `af4d2524e`. Asked for, and done the same evening:
  1. `RESPONSE-HISTORY-TIMES`: "the test cannot see the fault on a machine set to UTC". The test sets Chicago time itself; a time left in UTC is now red on a machine in UTC. New sha256 `991bfbd5…`, tree `0cf32939…`.
  2. Two ledger clashes named in `slice-patches/README.md`: the Students patch with form F as well as #925; `TEKS-ROW-4-BOTH` with `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO`.
  3. The audit's sentence for the owner's question on the course patch is there too: "a class working on another course's standards now looks as if it did nothing until the teacher presses that course (before, it showed 42 Algebra I questions)."
  4. Its four polish rows: "metadata coverage" is in wording patch B; the Action Center's heading and small "open" are in G; "no browser-stored proctor PIN" is claimed and cut as L; "course TEKS tracked without inventing…" is line 358, the STAAR wording lane's.

- **2026-12-22, 23:19 UTC, the lanes lead, from the demo sample work lane:** the demo school already has Algebra II work (Remainder & Factor Theorems, 3×3 Systems; 42 question records), so the course fix does not leave its TEKS & Mastery page empty. What this lane saw is the plain test school on main. Corrected on this page, in the polish row and in `slice-patches/README.md`.

- **2026-12-22, 23:18 UTC, the lanes lead:** the seven are with audit one. "(1) one full platform run on the seven's final tree with history fetched so testsAffected passes, tracked, alone, AFTER the wording suite ends; real counts to me. (2) Row 158: yours. 157, 49, 152, 160: not yours, agreed; I raise 152 and 160 with the integrator as needing an owner. (3) Wording A to K: finish the suite and the pictures, then send; D's +5/+8 compressed bytes and J's server words (a functions deploy) go on my board as needing the owner's yes by number; K's warning about functions/shared/myTeamsGrades.mjs:206 goes on my board for every lane. (4) The proctor monitor's Submit with no 'are you sure?': add it as a polish row, embarrassing yes, and I raise it. (5) Rows 9, 10, 42 still wait for the integrator's two hashes." The Submit row was already in the Polish notes below, marked yes.

- **2026-12-22, 22:59 UTC, the lanes lead, from the integrator's page (22:58 UTC):** polish walk row 4 was being fixed twice. This lane keeps it; the integrator's lane has dropped its copy.

- **2026-12-22, 22:16 UTC, the lanes lead, bringing the integrator's written answers** (read by this lane in the integrator's page, `docs/handoffs/district-platform-lead.md`, "State, 22:05 UTC", item 5): "Polish claim: agreed. (a) Yes to `TeacherWorkspace.jsx:1501` with one prop, and to the words in `functions/shared/testCyclePreflight.mjs`. (b) Order in `src/app/teacher/gradebookTabView.jsx`: my A11Y-D-GRADEBOOK first, then your Recovery cuts 2 to 4, then polish rows 9, 10 and 42 cut on top of both." Words are still each their own patch waiting for the owner. Row 37 is with the owner as Q234. Cut on main `870b3d78159b` and state the base. The teacher view lane holds rows 7, 20, 22, 46, 48 and the teacher and sign-in half of 33.

- **2026-12-22, 22:02 UTC, the lanes lead:** the first-hour lane's form F changes `StudentsRoster.jsx` line 279. Leave that line and its neighbours alone in rows 47 and 155; cut on top of it, or on main clear of it, and say which. (Cut on main, clear of it.)
- **2026-12-22, 21:50 UTC, the lanes lead:** row 156 belongs to the assignments and Library lane. Rows 49, 152, 157, 158 and 160 stay open to this lane if they fit.
- **2026-12-22, 21:49 UTC, the lanes lead:** the four rows from the collecting page are this lane's, by the same rules. For the response history, say what it should show instead and check no other lane is in the file. (It shows the teacher's own date and time; no other lane's patch touches the file.) Leave `teamsMakeupRules.mjs` alone. Put the reading of P19 here as a note: the R's hover text is at `src/app/teacher/gradebookTabView.jsx` 213, "Includes a completed Practice-based Recovery. Open Details for Original, Recovery and Final." The lead asks that lane to recheck it on screen.

- **2026-12-22, 21:48 UTC, the lanes lead, on the claim:** the claim is approved as it stands, with rows 147, 150 and 151. Cut on plain main `3c11bfcef`, starting with row 4's looks and behaviour, off lines 342 and 358, naming the lines touched. `gradebookTabView.jsx` rows: do not cut yet, prepare in scratch. `TeacherWorkspace.jsx` and `testCyclePreflight.mjs`: skip until the integrator's go-ahead, and say so in each note. Every words part is its own patch, marked "waits for the owner's yes", old and new words side by side. Row 37: cut nothing; the question goes to the owner. Rows 49, 152, 156, 157, 158 and 160: claim those on teacher data screens in files nobody else holds, with the same table. For rows that did not reproduce, say what made-up data is needed.

- **2026-12-22, about 21:46 UTC, the lanes lead, passing on a standing instruction from the owner:** "While you work, note anything that lacks commercial polish, in looks or in function, on any screen you pass. Do not stop to fix it. Write it on your lane page under the heading `## Polish notes`, one row each." One table shape; made-up school only; newest rows at the top; push at each new row. Rows on the lead's own page that are on these screens may be claimed with the walk's rows. A new row outside the claim is raised, not fixed, until the lead adds it.

## Polish notes

Raised, not fixed. Newest at the top. All seen on main `3c11bfcef` in today's teacher view at 1366 by 768.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Home, the class summary (audit three, 23 December, from the code) | "3 students are still establishing a baseline", when other screens would say "Not enough work yet" | no | teacher | `src/platform/teacher/classOverview.js` 211 | none: read in code |
| Weekly Path, the table (audit three, 23 December) | The label can stand twice in one cell: "Not enough work yet · Not enough work yet"; today "Establishing baseline" does the same | not judged | teacher | not given | none: read in code |
| A student's profile, "My Math Path" (raised by audit three on 23 December from the code, main `5083a3cd6aac`; not seen on screen by this lane) | "Scaffold / repair" or "Establishing baseline" beside the name; no test holds which value stands there | not judged | teacher | `src/components/teacher/StudentLearningProfileView.jsx`, per audit three | none: read in code |
| Class, TEAMS, Families and Weekly Path, both views | 17 rows, ranked | see there | see there | in the table "The walk, ranked", at the top of this page | the demo school |
| Students, a student, Assignments, a lesson that has not opened yet. **Cut: `STUDENT-ASSIGNMENTS-OPENS`** | "Opens" followed by the day it is due | yes | teacher | `src/components/teacher/StudentAssignmentsList.jsx` 68 | the test school, with one lesson moved two days ahead |
| Action Center, retests, when another teacher has a Test too, or a Test has no class. **Cut: in `ACTION-CENTER-STILL-CHECKING`** | None of the teacher's own retest rows; nothing says so | yes | teacher | `src/app/teacher/useTeacherActionCenterData.js` 222 | the test school with `innerScreens=1` and a second teacher's Test |
| Side menu, the count beside Action Center. **Claimed by this lane, 03:45 UTC; not built: it needs the workspace, which is the integrator's** | The number is short while family follow-ups, support events, discipline rows or retests are late or have failed, and nothing says so. Only grade exports hold the last full count until they are in | yes | teacher | `src/app/teacher/useTeacherActionCenterData.js` 166 to 177 | none: read in the code |
| Action Center, from the side menu, when family follow-ups, support events, discipline rows or retests are late or fail. **Claimed by this lane, 03:41 UTC** | Rows are missing and nothing says so; the side menu's count is short too | yes | teacher | `src/app/teacher/useTeacherActionCenterData.js` 45, 66, 154, 226 (failures go to the log only); `src/components/teacher/TeacherActionCenter.jsx` | audit three's school with one overdue family follow-up |
| Secure Exams, the live proctor monitor, a running practice test | Submit ends the student's test at once; nothing asks "are you sure?" | yes | teacher | `src/components/assessment/ProctorLiveMonitor.jsx` 48 (read in the code) | none |
| TEKS & Mastery, an Algebra II class, with the course fix applied. **Corrected 23:20 UTC: not a demo fault** | "0 Algebra II question records", only in the plain test school on main, whose lessons are all Algebra I. The demo school has 42 | no | nobody in a demo | none | the teacher workflow test school |
| Secure Exams, from the side menu, a Test with nobody assigned | A large blue button "Open secure Test sessions for this class" above "Who is assigned · 0" | no | teacher | `src/components/teacher/TestCycleControls.jsx` | the teacher workflow school with `innerScreens=1` |
| Secure Exams, from the side menu | "My Course Tests" starts at the left; "College & Career Simulations" below it is centred | no | teacher | `src/components/assessment/TeacherSecureExamDashboard.jsx` | the same |
| Grades, a class, a lesson, Details for a student: the integrity box | Its labels, lists and tick box are centred one under another, with no shared edge | yes | teacher | `src/components/teacher/AssignmentGradeOverrideControls.jsx` | the teacher workflow school |
| Grades, a class, a lesson, scrolled down | The side menu's panel stops part of the way down and leaves a tall white column beside the table | no | teacher | not looked for | the same |
| Students, a student's name, "This week" | Notes written to the student ("This supports what you are learning right now.") on a panel only the teacher reads | yes | teacher | `src/platform/path/recommendationV2.js` 61 | the same |
| Students, a student's name, "This week" | "Difficulty and depth: core expectation at stable band" | yes | teacher | `src/components/teacher/StudentLearningProfileView.jsx` | the same |
| TEKS & Mastery, from the side menu | Headings and paragraphs are centred; tables and buttons start at the left | no | teacher | `src/TexasStandardsDashboard.jsx` | the same |
| TEKS & Mastery, the line under the tabs | "0% TEKS + DOK metadata coverage" | yes | teacher | `src/TexasStandardsDashboard.jsx` 375 | the same |
