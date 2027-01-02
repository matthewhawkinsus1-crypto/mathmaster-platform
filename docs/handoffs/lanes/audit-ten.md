# Audit ten: verdicts

Independent audit lane for the integrator, for grading and server-side correctness. Newest first. Every number below is this lane's own unless it says otherwise.
Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

Queue, taken over from audit six: tool samples and import numbers (`claude/lane-tool-sample-never-graded`), blank submits and tool feedback (`claude/lane-blank-submit`), the built-in AI patches (`claude/lane-built-in-ai-design`),
answer keys, accepted forms and tool code from `claude/lane-content-fixes`, GRADER-FUNCTION-NAME-FORMS (`claude/lane-new-courses-geometry-precalc-calculus`), and patch 1 of `claude/lane-grades-6-8-tools`. Audited in the order they arrive gated.

| Patch | State |
| --- | --- |
| CLIENT-VERDICT-NEVER-KEPT-ON-REPLACEMENT `ce00e34aba2c…` | **TAKE**; full run clean |
| REPLACEMENT-ASKS-THE-SECTION `a42f90dc88c7…`, on CLIENT-VERDICT | **TAKE**. The server's rule and the screen's agree on every question in the repository |
| DOL-QUIZ-SERVER-MARKED-ONLY `8ac3edcfc719…`, on main `c9734b4b6bbe` | **TAKE**, final. The third cut, `89825882fde4…`, made again for the new main: the same lines added and taken away. Do not land `dd587c6469b7…`: it fails three Pre-Flight test files. The lane's full run of its patches together on main `c9734b4b6bbe` is clean: 22,272 tests, 0 fail, 2 skipped. Owner's yes, teachers see it |
| AUDIT-SERVER-MARKED-ONLY `99b1e9ec8a5a…`, on top of it, for main `0d0883f23` | **TAKE**, final, with that cut of DOL-QUIZ. Outside the ledger records it adds and takes away exactly the lines of `8d38977689b8…` |
| TEST-SERVER-MARKED-ONLY `22054d05dbfb…`, on DOL-QUIZ and AUDIT | **TAKE**, final: the lane's full run is clean, 22,178 tests, 0 fail, with SECURE-TEST-ON-HOLD |
| SECURE-TEST-ON-HOLD, fifth cut `cb92e691ea4c…`, on main `e9327740c` | **TAKE**, final: the lane's full run is clean, 22,178 tests, 0 fail, with TEST-SERVER-MARKED-ONLY, and 162 of 162 on the emulator. It also applies on main `2e9ff54b9`. Replaces every earlier cut, `d61a97231f16…` and `2ab1ae2fd3dd…` included |
| SERVER-DECIDES-EVERY-MARK, second cut `c46d2edcebda…`, on CLIENT-VERDICT | **TAKE, FINAL.** The lane's full run on this tree is clean: 22,166 tests, 0 fail. Nothing owed |
| STEP-CREDIT-FOR-PROGRESS, second cut `87446024a70f…`, on SERVER-DECIDES-EVERY-MARK | **TAKE**, final. The lane reports the owner's yes (Q283): the lane's full runs are clean, the newest on main `c9734b4b6bbe`, 22,272 tests, 0 fail. It changes step credit from the deploy on. Replaces `e6dede758ba4…` |
| REOPENED-WARM-UP, second cut `f7b5cfe59056…`, on main `c9734b4b6bbe` | **TAKE**, final. Audit four takes it too, and its full run on this cut is clean: 22,224 tests, 0 fail, 2 skipped. Needs a Functions deploy. Replaces `2af53d5195f3…` |
| ANSWERS-AFTER-SOLUTIONS, third cut `f771ad60fb15…`, on REOPENED-WARM-UP | **TAKE**, final. Audit four takes it too, and the lane's full run with all seven of its patches is clean: 22,274 tests, 0 fail. Needs a Functions deploy before the site. Replaces `ddb1e6634c90…`, which must not land |
| LATE-ARRIVALS, fourth cut `8a0af53dc972…`, on ANSWERS-AFTER-SOLUTIONS, for main `0d0883f23` | **TAKE**, final: audit four says TAKE and its whole suite is clean, 22,312 tests, 0 fail. Nothing owed. One rule for the owner to know: an answer the teacher does not count uses up none of the student's tries. Replaces `5236e0ec78de…` and `33d623850666…` |
| COUNT-LATE-ARRIVALS `ca0889ce5fe6…`, on main `dc8f618d2` | **TAKE**. It only reads, and prints counts |
| BLANK-SUBMIT-NEW-COURSES `adaa36ace8ab…`, on PRECALCULUS-E2, TOOL-FEEDBACK and BLANK-SUBMIT | **TAKE**, final: the lane's full run is clean, 22,280 tests, 0 fail. Off with the new courses |
| GREYED-SUBMIT-IS-REACHABLE, cut again `bc7efb8922ea…`, on BLANK-SUBMIT `425eed29f0d1…` | **TAKE**, final; the lane's full run is clean. Replaces `6547ac985199…`. Owner's yes, students see it |
| TEST-REGRADE-BLANK-FIXTURE `9a6d1d3f32b6…` | **TAKE**, and land it with BLANK-SUBMIT: without it five emulator tests fail |
| SOLVELITERAL-KEEPS-ITS-KEY `c191d80d85c5…` | **TAKE**. Its count tool is with audit four |
| PRECALCULUS-E-EXACT-ANSWERS `be561ffd8fba…` | **TAKE**, together with PRECALCULUS-E2-AUDIT-FIXES: both ways a wrong answer was marked right are closed there. Its switch stays off until E2 is in |
| GEOMETRY-B2-PROOF-LINES `03cce235b997…` | **TAKE** for the marking, switch off |
| Tool-sample 3 `e16f4b2a35d3…`, 4 `48b6d2a6d1f6…` | **TAKE**, final. My full run on 1, 3 and 4 together on main `06dfdc163`, tree `5a9c1ec4f4e4`: 22,178 tests, 22,176 pass, 0 fail, 2 skipped |
| Tool-sample 5 `8e2a95de0e18…` | **TAKE**, once a full run is clean and the stored keys are counted |
| Tool-sample 7 `07c0d108f9d5…`, on #932, tree `3142aea81a79` | **TAKE, FINAL.** The lane's full run is clean: 22,161 tests, 0 fail, and 699 emulator tests. The lane reports the owner's yes |
| Tool-sample 4, fourth cut `eddb344e3fb7…`, on 1 and 3 on #932, tree `01221f4bb819` | **TAKE**, once a full run is clean. Replaces `48b6d2a6d1f6…` where patch 5 lands first |
| Tool-sample 6, IMPORT-REFUSES-ANOTHER-CURVE, third cut `595d09836d78…` | **TAKE**, final, after tool-sample 2: the lane's full run is clean, 22,186 tests, 0 fail, emulator 699 of 699, Home 692.1 KB on its base. It does not need 9. On the newer main one ledger record shared with 2 must be written again. Only the one test line changed; 7 of 7 pass |
| Tool-sample 2 `e29e7572a018…` and 6 `1c41429e7c13…`, cut again for main `c9734b4b6bbe` | **TAKE**, final: the lane's full run is clean, 22,284 tests, 0 fail, and 704 of 704 on the emulator. Only their ledger records differ from the cuts taken before |
| Tool-sample 10 `c6ea3e34870e…`, 11 `d5fed15c21df…` and 12 `46e78f945cdf…`, in order on the landing set, 2 and 6 | **TAKE**, each, final: the lane's full run on tree `67803533c5dc` is clean, 22,313 tests, 0 fail, and 704 of 704 on the emulator. Nothing owed |
| Tool-sample 13, DATA-MODEL-IS-NAMED, second cut `a3066295ef7f…`, on 12 | **TAKE**, final: the lane's full run on tree `67803533c5dc` is clean, 22,313 tests, 0 fail, and 704 of 704 on the emulator. The one thing owed is paid. Replaces `43e6fd26d09f…` |
| Tool-sample 13b `f561f90a612f…`, in place of 13 on a main with #944 | **TAKE**. The same lines as 13 outside the ledger records. On main `0d0883f23` with #946: ledger 0 after each of 12, 13b, 14 and 15, lint 0. **Full run** of 2, 6, 10 to 12, 13b, 14 and 15 on that main, tree `0ef74fe77a54`: 22,382 tests, 0 fail, 2 skipped; tool tests 2,047 of 2,047 |
| Tool-sample 14, EMPTY-BOX-IS-EMPTY, second cut `1f2faadd45e9…`, on 13 | **TAKE only with its checks**: use 14b, the next row. My earlier TAKE missed two browser checks that this cut turns red. The lane's full run on tree `67803533c5dc` is clean, 22,313 tests, 0 fail, and 704 of 704 on the emulator. The older test is brought up to date and is no looser. The look of the screens is for audit eight. Replaces `c00a766f7982…` |
| Tool-sample 14b `becf86958ff5…` in place of 14, or `9c3e72f1a798…` on top of #954; tree `e4f8b7afb528` | **TAKE**, final. Tests only, over 14. My full run on this tree is clean: 22,387 tests, 22,385 pass, 0 fail, 2 skipped. The line it owed is 14-FOLLOW-UP `363a592a43fd…`, tree `e99aeb9b904e`: **TAKE**, the same line I tested |
| ROW-533-534, second cut `52bb841b56bb…`, on main `716113f5d045`, tree `2645da491ac0` | **TAKE**, once the lane's full run is clean and the owner says yes. What was owed is done. Replaces `55b685d7d8e8…`. Hosting only **Full run clean** on tree `1ca38f591f7c`: 22,687 tests, 0 failed, 2 skipped; emulator 710 of 710 (the lane's report). Only the owner's yes is left |
| ROW-546, third cut `530dd48db109…`, on top of ROW-533-534, tree `ee574ea4a09a` | **TAKE**, once the lane's full run is clean and the owner says yes. Must land together with ROW-533-534. Replaces `9aa5daa35d36…`. Hosting only **Full run clean** on tree `1ca38f591f7c`: 22,687 tests, 0 failed, 2 skipped; emulator 710 of 710 (the lane's report). Only the owner's yes is left |
| ROW-549, second cut `03e062de413d…`, marking of an absolute value over a number | **TAKE**, final: **full run clean** on tree `0138ecbd79cb`. Same code as `c9da5983f479…`, one test more. Needs a Functions deploy, with or before Hosting |
| ROW-554 `363033d4161d…`, fractions in the polynomial workshop's lists | **TAKE**, final: **full run clean** on tree `0138ecbd79cb`. Needs a Functions deploy, with or before Hosting |
| ROW-555, third cut `954ac47963a4…`, fractions in three more list boxes | **TAKE**, final: **full run clean** on tree `0138ecbd79cb`. Replaces `bba1e1a63585…`. Needs a Functions deploy, with or before Hosting |
| 954-MEND `81f841487896…`, the teacher-screen check on #954 | **TAKE.** The check is not weaker. #954's head `d7198e8d83ab` has exactly this tree |
| ROW-412-LAPTOP `1699bf8535c9…`, an answer box left under the button bar, on main `45f9341d7` | **TAKE**. The lane's full run is clean. One correction to its note: with the Warm-Up banner pinned, 200% text at 1366 by 768 is not mended either. Owner's yes, students see it. Hosting only |
| ROW-POLYNOMIAL-SMALL-VALUES `1fb44f455545…`, or after rows 533 to 556 `ff2c102949c4…`: small answers in the polynomial workshop | **TAKE**, on the lane's full run of all eight. The owner's yes is needed: marks change. Functions with or before Hosting |
| ROW-INVESTIGATION-SMALL-VALUES `9f1882ab4175…`, or after rows 533 to 556 `2a1d475892a7…`: small answers in function investigation | **TAKE**, on the lane's full run of all eight. The owner's yes is needed: marks change. Functions with or before Hosting |
| ROW-PARABOLA-SMALL-VALUES `23bc9960ce5b…`, with its cut for after rows 533 to 556: small answers in the parabola lab | **TAKE**, on the lane's full run of all eight. One sentence of its worked solution no longer matches the screen (below). The owner's yes is needed: marks change. Functions with or before Hosting |
| ROW-COMPLEX-PLANE-SMALL-VALUES `09e4a760155f…`, with its cut for after rows 533 to 556: small answers in the complex plane | **TAKE**, on the lane's full run of all eight. The owner's yes is needed: marks change. Functions with or before Hosting |
| ROW-INVERSE-SMALL-VALUES `0d0650f9357c…`, or after rows 533 to 556 `145afef590cb…`: small answers in inverse and composition | **TAKE**, on the lane's full run of all eight. One label in its worked solution no longer matches the screen (below). The owner's yes is needed: marks change. Functions with or before Hosting |
| ROW-TRANSFORMATIONS-SMALL-VALUES `d10c39b926fa…`, or after rows 533 to 556 `60c3e894bef7…`: small answers in transformations | **TAKE**, on the lane's full run of all eight. The owner's yes is needed: marks change. Functions with or before Hosting |
| ROW-SIGN-ANALYZER-SMALL-VALUES `8971b9586833…`, with its cut for after rows 533 to 556: small answers in radical equations in the sign analyzer | **TAKE**, on the lane's full run of all eight. The owner's yes is needed: marks change. Functions with or before Hosting |
| ROW-SYSTEMS-SMALL-VALUES `49b65a20290f…`, or after rows 533 to 556 `c7c10c9d815f…`: small answers in the systems workspace, its own rule | **TAKE**, on the lane's full run of all eight. It does not need the bridge. The owner's yes is needed: marks change. Functions with or before Hosting |
| SMALL-VALUES-FOLLOW-UP `5d7f6a0e4595…`, then SYSTEMS-SMALL-VALUES-FOLLOW-UP `057e96274093…`, on the eight | **TAKE**, both. Everything owed or raised on the eight is done. Land them with the eight |
| PRECALCULUS-F4B-GRID-ON-A-PHONE, second cut `2393a480533e…` (replaces `b8c6e0b7818a…`), on PRECALCULUS-F4 | **TAKE** for my part (the tests and where a tap lands), switch `NEW_COURSES` off; the lane's full run of the first cut is clean, and the second adds tests only. The look is audit eight's |
| ROW-BRIDGE-SMALL-VALUES, final cut `72bd47f6b4a6…`, small answers in the exponent and logarithm tool, on main `45f9341d7` | **TAKE**, final: the lane's full run is clean. The owner said yes on 24 December (Q488). An answer exactly 5% off is now right. Replaces `c4faa1424b22…` and `038f3d21efdc…`. Functions with or before Hosting |
| ROW-SEQUENCE-SMALL-VALUES, final cut `60744e3e72fa…`, the same rule in the Sequence Explorer, on top of the bridge | **TAKE**, final: the lane's full run is clean. The owner said yes on 24 December (Q488). Replaces `3012ad87fc91…` and `1c3c5cbe3dd6…`. If both land as one pull request, three ledger records must be cut again (below) |
| ROW-BRIDGE-SMALL-VALUES, second cut `038f3d21efdc…`, small answers in the exponent and logarithm tool | **DO NOT TAKE this cut: my TAKE is withdrawn.** An answer exactly 5% off is sometimes refused (0.07 for 1/15). The lane found it and is cutting again. Replaces `14aeb2f39c43…`. Needs a Functions deploy, with or before Hosting |
| ROW-SEQUENCE-SMALL-VALUES `1c3c5cbe3dd6…`, the same rule in the Sequence Explorer | **DO NOT TAKE this cut: my TAKE is withdrawn.** Same fault, in the helper both share. Functions with or before Hosting |
| ROW-556, recut `1983d2f0f7fa…`, every tool's number box takes a fraction | **TAKE**, final: **full run clean** on tree `ff5e51244836` (23,038 tests, 0 fail; the lane's browser check of the boxes 173 of 173). Same code and tests as `a499653ec383…`. Functions with or before Hosting |
| HONORS-CHECKS-ON-A-PHONE `b6160d809124…`, two browser checks on #954 | **TAKE.** Not weaker |
| PRECALCULUS-F5-PIECEWISE `be5370a07b51…`, step and piecewise graphs | **TAKE**, switch `NEW_COURSES` off |
| PRECALCULUS-F4-WAVES `1bc180aabe42…`, sine and cosine graphs | **TAKE**, switch `NEW_COURSES` off; the lane's full run is clean |
| CARDS-SMALL-VALUES `4bc9169d47b6…`, one line of the AI's card | **TAKE**, `AUTHORING_CARDS` off. Final: the lane's full run on tree `efe880429a42` is clean, 22,835 tests, 0 failed, 2 skipped |
| GRADES-6-8-6-drawn-pictures `b9c68b8ad7f2…`, 18 drafts | **TAKE** (keys and server); the lane's full run is clean (22,209 tests, 22,207 passed, 2 skipped) |
| GRADES-6-8-7-pictures, third cut `0a67ab4b7f89…` (first cut `1e732d3dc485…`), 24 drafts and five kinds of picture | **TAKE** (keys and server); my full run is clean. Both points owed on the first cut are fixed |
| GRADES-6-8-8-money, sixth cut `733cf3021dbf…`, 60 drafts, all inactive | **TAKE** (keys and server), once a person has checked its facts. The lane's full run is clean: 22,504 tests, 22,502 passed, 2 skipped. The one question owed is rewritten |
| PR-959-THEN-FIX-TOOL-TEST `14c36660ad0b…`, on #959's head `81455e25d781`, tree `443052eec764` | **TAKE.** A test only. The tool-test job passes with it: 2,031 of 2,031 |
| ANSWER-CHECK-8, third cut `a87985795e44…`, last of fifteen on main `5083a3cd6`, tree `b0a9565f9bcd` | **TAKE**, final: the lane's full run on that tree is clean (22,614 tests, 0 fail), and with it the fourteen before it. Two narrow gaps to close before anything loads it; nothing does today. Replaces `73895623595f…` |
| ANSWER-CHECK-9 `946e4a7e7612…`, the polynomial workshop, on top of the fifteen, tree `e71adc169177` | **TAKE**, once the lane's full run on that tree is clean. Three small things before anything loads it; nothing does today |
| ANSWER-CHECK-10 `c6c0364ecce2…`, last of seventeen on main `5083a3cd6`, tree `7d7e52669825` | **TAKE**, once the lane's full run on that tree is clean; it covers part 9 too |
| PRECALCULUS-F2-UNIT-CIRCLE-FIXES `d5f767485681…`, tree `5627e75442f4` | **TAKE** for the marking, switch off. Final: the lane's full run is clean (22,317 tests, 0 fail). Screens are audit eight's |
| Tool-sample 15, INVERSE-SAME-ALGEBRA `4be44ebf47ec…`, on 14 | **TAKE**, final. The lane reports the owner's yes (Q284), and the same full run is clean. It adds no wrong one |
| Tool-sample 9, `81ffd12b78d2…`, on main `c9734b4b6bbe` and 7 | **TAKE**, final: the lane's full run is clean, 22,284 tests, 0 fail, and 704 of 704 on the emulator. The seventh cut, `6af33460aad5…`, with its ledger records written for the new main |
| Tool-sample 4b, sixth cut `ed812357b79c…`, on 9, 1 and 3 | **TAKE**, final: the lane's full run is clean, 22,284 tests, 0 fail, and 704 of 704 on the emulator. The same file goes on the new main |
| Tool-sample 8, count of fraction-sum keys `14dcf0f94d66…` | What it counts is right. Whether it may be run is audit four's verdict |
| GEOMETRY-A6-SHAPES-SWITCH `5fc176f828f8…`, on GEOMETRY-B2 | **TAKE** for the marking, both switches off |
| GEOMETRY-A7-PRINT `99d77211a4a6…`, on GEOMETRY-A6 | **TAKE**: what it owed is in PRECALCULUS-E2-AUDIT-FIXES. A7 may land first; its switch stays off until E2 is in |
| GEOMETRY-B3-AUDIT-FIXES `09db71c6c847…`, on GEOMETRY-A7 | **TAKE** (the grading half), final: the lane's full run is clean, 22,250 tests, 0 fail. Its switch stays off |
| PRECALCULUS-E2-AUDIT-FIXES `6095c64cbea3…`, on GEOMETRY-B3 | **TAKE** (the marking half), final: the lane's full run is clean, 22,261 tests, 0 fail. Switch off |
| PLANE-SPACE-2 to 7, cut again (`48956ac12a21…`, `2b40f5313213…`, `f2e2618de3be…`, `6d081171ab62…`, `1cba3a22311e…`, `47aaae9acdef…`) | **TAKE** for the marking, switch off. **All six are final** (5: 22,137 tests, 0 fail; 6: 22,140 tests, 0 fail; 7: 22,151 tests, 0 fail; 6 and 7 each 26 of 26 on the emulator, by the lane): the lane reports 22,117 tests, 0 fail, 2 skipped on each (their runs, not mine). 4 to 7 were cut again for the screens; every line they change in server code and emulator tests is the same as in the cut I read. The owed change is made: the off build is main's, file for file. The screens are audit eight's |
| PLANE-SPACE-1 to 7 for main `0d0883f23` (`e184ca11b56d…`, `f6e876cf80ad…`, `14ee94e7a328…`, `72b11d6a8943…`, `15597f51272e…`, `c75a56d51eda…`, `0b78e0074698…`) | **TAKE** for the marking, switch off, each once its suite on the new main is clean. **All seven are final** (the lane's runs: 22,398 tests on each of 1, 2 and 3, 22,403 on 4, 22,423 on 5, 22,426 on 6 and 22,437 on 7, 0 fail). 4 and 5 ran on #954 at `84647eb8e5`, not on its newer head `96ae078d0775`. I built every tree the lane names. Outside the docs, the whole set changes exactly the same 6,464 lines as the set I made final; the blank rule only moved from 6 to 1. 102 of 102 Plane Space tests, lint 0. Apply with `git am` |
| PLANE-SPACE-6-SERVER, the earlier cut `1cb4d9daacbb…` | **DO NOT LAND.** It carried eight files that are not part of the tool. Use `1cba3a22311e…`, which also replaces `66a7e73b4ef2…` |
| ADDITIVE-INVERSE-QUESTION `fbce7ccd2416…`, on main `870b3d781` | **TAKE**, final: the lane reports a clean full run (22,112 tests, 0 fail) |
| ANSWER-CHECK `97d5c7d44137…` and ANSWER-CHECK-2 `9134298edc59…` | **TAKE** both: nothing loads them. What was owed is in ANSWER-CHECK-3 |
| ANSWER-CHECK-3 `f255823de046…`, after ANSWER-CHECK-2 | **TAKE**: nothing loads it. Two things are owed before any screen shows "checked": guided notes, and hints that name a wrong answer in words |
| ANSWER-CHECK-6, second cut `450a9270dea6…`, after ANSWER-CHECK-5 | **TAKE**, final: the lane's full run is clean, 22,213 tests, 0 fail. Nothing loads it. A screen that shows "checked" must say that the hints still need reading. Replaces `217e691fd7de…` |
| ODD-ROOT-POWERS `e774ac45d8c0…`, on main `c9734b4b6bbe` | **TAKE**, final: the lane's full run is clean, 22,225 tests, 0 fail, 2 skipped. It mends the step solver fault on main. Live on deploy: Functions and the site |
| WRITE-IT-AS-A-ROOT `4417748bb759…`, on main `c9734b4b6bbe` | **TAKE**, the lane's full run on tree `ae21f48092f3`, which I built myself from the files I audited, is clean: 22,350 tests, 0 fail. Its emulator suites are clean too: **final**. A warning for teachers before publishing; no mark changes. The look of it is for the screen audit |
| PR-1-FIX-RECORD `24b1162daedc…`, for pull request 941 (`4242f0328`) | **TAKE**. The test's new recording is right |
| PR-4-TAGS `d2e6c769c2d0…`, PR-5-TEST-PREP `3b344eb0a0f7…`, PR-7-HINTS `63d197397cf1…`, cut again | **TAKE** for what is new in them, the recording, final: the lane's runs on tree `d319e6020` are clean, 22,622 tests, 0 fail, and 1,654 in its other suites, the emulator ones included. I built the same tree from the nine files |
| District: a label settles a student with no teacher or no class, `3150fde561db` (tree `aef1ec167cf3`) on R2 `7aaf620ee9d1` | **TAKE WITH CHANGES** | For before the demo's record. The server code is right. The readiness report and the flag tool each need one more check. |
| District R2 joined, final, `4e2e566c76c4` (tree `f599d35b223c`) | **TAKE** | Nothing owed. Run readiness again with this version before the release. |
| 53k-Grades-query-check-lists-53gs-call (`232ce06dcce9`), on step 2's end | **TAKE** | One line in a test's list. The call it lists was read, and may stand. |
| Teacher settings, the one paste, third cut (`8bfdef4ee795`), copy `c4de9e2b990a` | **TAKE** | Done as asked. It replaces `d805b17e9938` and `06f9cdfd88c8`, which are not to be run. |
| Teacher settings, `06` the proof mended (`23bb1f1c2aa7`), trees `2a02602dff4d` and, on the line `745464a64f62`, `73740e7f840e` | **TAKE** | Both unfair marks are cured. Nothing owed. `05` is taken back. |
| Teacher settings, the one paste, second cut (`06f9cdfd88c8`), copy `c4de9e2b990a` | **TAKE WITH CHANGES, before the owner runs it** | One thing left: a key pasted at the wrong moment still shows. |
| Teacher settings, the one paste: `run-the-proof.sh` (`d805b17e9938`), copy `18dbd12ebc15` | **TAKE WITH CHANGES, before the owner runs it** | A key pasted at the wrong moment shows on the screen, and it pins a proof that still has two unfair marks. |
| Teacher settings, `04` the proof and O'Neil (`a8b6eb68af0e`), and `05` a joined record (`26747fc00e75`), end trees `dfcaf1ec6af9` and `077f1bc5c4d0` | **TAKE the app's part, switch off. The proof: TAKE WITH CHANGES, before a key is used** | Two marks of the proof are not fair, and no branch yet has the 40 sentences its steps ask for. |
| Teacher settings, the built-in AI proposes (`926527c76380` on `ad2e1ba374aa`, end tree `7ac9869f1c2a`; or `d9c9dd6ae5af` on the joined set, end tree `36b68b01d25c`) | **TAKE one of the two with `03` (`48ad734c98cb`), switch off** | Nothing owed. The two things asked for are done in `03`. |
| The joined set at `3c48a26ae7e4` (`launch-trial-other-side` 02 to 61), one check | **Owed, since done** | `57k` made the every-call isolation check red. The next row mends it. |
| 13-BROWSER-CHECKS-FIND-THE-TEXT-BOXES (`d16bb6826210`), on the third step's end | **TAKE** | Tests only. Nothing owed. |
| 12-RECOVERY-READS-THE-SETTING-AFTER-REFUSING (`0cf08f979519`), on the third step's end `1e519f6047f2` | **TAKE** | Nothing owed. The end tree is corrected on its page, and the lane's 37 other emulator suites ran with none failed. |
| PLANE-SPACE-17-SCREEN-CHECK-IN-CI (`a6770c36e243`), after 16, end tree `0928548c53f4` | **TAKE** | Pays what 16 owed. No app file. On the lane's full suite, and the owner's yes to Q775, which the lane says is being asked. |
| PLANE-SPACE-16-FIT-FOR-ONE-TRY, second cut (`5478c9b90b99`), after 9 to 15, end tree `591b7b138136` | **TAKE, switch off** | On its full suite being clean. One thing is asked for before Plane Space goes on. |
| Excluded values, no switch, third cut (`54015cd57167`), tree `c4bff630b826` | **TAKE** | Nothing owed. The lane's full suite is clean: 25,761 tests, 0 fail. The lane reports the owner's yes to Q758. |
| Excluded values, no switch, second cut (`39dde461d312`), tree `77b419c32c8a`, held for the owner (Q758) | **TAKE** once the owner says yes | Done as asked. A few rare phrases are polish. |
| Unfinished answer, 12 and 13 (`a3a7f05f7aea`, `4e5c5e72b299`), end tree `d2caee385929` | **TAKE, switch off** | Done as asked. Nothing owed before the switch but the joins with ROW-555 and ROW-556. The lane's full suite: 25,613 tests, 1 fails, the base's own. |
| The two joined, fourth cut (`ae532430e5c7`, `a2c5162cffdf`), end tree `bf1405700a61` | **TAKE, switches off** | Nothing owed. |
| Excluded values, no switch (`d95a2dbda972`) on `36f286413b13`, end tree `4ec761b51218`, held for the owner (Q758) | **TAKE WITH CHANGES** | Read more ways to say "none", Spanish among them, before it ships. |
| Unfinished answer, 9 to 11 (`e81512ab480d`, `618f7ab85d36`, `900ee448a17e`), end tree `daa6068dd7eb` | **TAKE, switch off** | One thing owed before the switch goes on: more ways to write "none". One test to change at the join with ROW-555. |
| Course patches 29 and 30 (`cb243ebf3994`, `697ddec86bc0`), end tree `f0bcf58f901a` | **TAKE, switch off** | Print lists and one line in a browser check. The lane's full suite on the whole course set: 25,777 tests, 1 fails, the base's own. |
| Course patches 31 and 32, reading a wave (`f72515830793`, `59ad956405a0`), end tree `5d2f44e3399e` | **TAKE, switch off** | Nothing owed. The new words wait for the owner. |
| Course patches 33 and 34, brackets round a number (`a759f854270c`, `b2972a69f600`), end tree `34b336e1c429`; on the joined tree `35341f53985f` | **TAKE, switch off** | Nothing owed. |
| 35 and 36, reading a drawn step or piecewise graph (`2c322c9cfca8`, `48b6ffdb3975`), end tree `927ca6a31b63`; joined with the unfinished-answer set (`01f50948171b`, `ef841d349996`), end tree `07152094c33f` | **TAKE, switches off** | Sums and trees match. **The marks:** 3,000 made-up graphs, 102,216 typed answers to all nine asks, marked against my own point-by-point maths: none differ. **The two choices:** a square bracket is taken only at an end that is on the stretch, and a round one always. (Corrected: I called that right. It was too strict at a jump, where calculus allows the square bracket. 39 mends it.) A greatest value only approached at an open dot is "none": right, and the hint says so. **What is sent:** the drawing and the asks, never the pieces; that copy is never marked. What cannot be read is not marked wrong. **My faults:** 8 of 9 red; the ninth changes nothing, as two filled dots at one x are refused earlier. 93 test files near it, 1,245 tests, pass on the joined tree. Ledger and lint 0 on both trees. Switches off, the build is the same but for its date and commit. `pieceReading.mjs` and `pieceGraph.mjs` in the browser: exit 0. Test names removed 0, added 15 (joined); edited tests equal or stricter; no workflow step lost. **Asked for, not blocking:** a zero past the edge of the drawn grid, on an arrow, is still asked for, though the teacher's text says every zero must be where the grid shows it (24 of my graphs). Not run by me: the full suite (the lane's: 25,861 tests, 1 red, `recordsWithoutDistrict`, which it says is the base's). |
| 37 to 40, a zero past the edge, arcsine and arccosine graphs, brackets at a jump, ledger (`c1368a064f7a`, `83730aa02260`, `16c17b53aeda`, `f181da9ab472`), end tree `c37d579cec0b`; joined with the unfinished-answer set (37 to 39, then `604b4fba4f6e`, `bf548eb945e2`), end tree `332afe2b4916` | **TAKE, switches off** | Every tree matches. **Arcsine and arccosine:** 4,000 made-up functions, 60,000 drawings, all four parts marked against the function's own values: none differ, and every printed equation is the function asked. The student is sent the prompt and the grid, never the function. **Brackets (39):** 102,145 typed answers against the definition: none differ, and nothing 35 took is lost. **My faults:** 10 of 11 red. 113 test files near it, 1,730 tests, pass on the joined tree. Ledger and lint 0 on both trees. Switches off, the build is the same but for its date and commit. Four browser files exit 0. Two tests renamed, 13 added; the two now ask for more. **Asked for, not blocking (37):** zeros are still asked for when the x-axis itself is above or below the drawn grid, where nobody can see one; and no test covers a zero past the right-hand edge (my eleventh fault). Not run by me: the full suite (the lane's: 25,872 tests, 1 fails, the base's own). |
| 41, relative maximums, and zeros of a wave (`196b697c0afb`) | Tree `2bf31d132f41` matches. **TAKE WITH CHANGES. One fault in marking:** when a wave has no zeros, some wrong answers are marked right, in the browser, on the server and in My Math Path alike (4,608 of my 32,025 answers; every one on a wave with no zeros, none on a wave that has some). The lane has the details. A one-line trial cure of mine gave 0 wrong. A test for it is owed too: none fails now. **The piecewise half is right:** 134,772 answers on 8,829 graphs, with jumps, gaps, arrows and open ends, against my own model, and none differ. Counting the ends or not is taken both ways, some ends and not others is refused, and a level piece is refused. Both of my small requests are in it. |
| 42, square brackets on the printed key (`887358ecf770`) | Tree `4f561fe69165` matches. **TAKE**, on 41 as recut. No marking changes. 72,547 answers the key names were all taken by the grader. |
| 43, ledger (`79c4e3ec582e`), and the join (`987d28956a44`) | Trees `b8a1b121df20` and `7ae99537a575` match. The ledger exits 0 on both. **Both are owed again** once 41 is recut. |
| 41 to 43 together | 11 of 11 planted faults red. 339 near tests pass, and 2,053 on the joined tree. The three browser files, ledger and lint exit 0. Switches off, the build is the same but for its date and commit, and no first load grows. Test names: the one removed is a rename (six questions to eight). Not run by me: the full suite. |
| 41 to 43 recut, and the join (`2c99e80fedd3`, `b8f271e83f86`, `d1cc539eef8a`, `dafd4c77efbb`) | Trees `dfa9130ec12f`, `3f22b3b4144e`, `6b707a0f4dd9` and `5b123e3b7bcd` match. **TAKE, all four, switches off. Nothing owed.** The marking fault is gone: the same 32,025 answers on zeros, and none differ now. The 134,772 answers on relative maximums and the 72,547 key answers still agree. The new test turns red with the repair taken out. One more thing is put back: a set of points written with "x =" is read again, as on 40. Audit eight found that; I had missed it. 340 near tests pass, and 2,054 on the joined tree; both reading browser files, ledger (set and join) and lint exit 0. Switches off, the build is the same but for its date and commit. Not run by me: the full suite, and the worksheet browser file again (nothing it draws changed). |
| 44 to 46, reading an arcsine or arccosine graph, and the join (`c84016db94b2`, `978236596bf7`, `07fd2fde30aa`, `e95eff3c21b1`, `bdfc463799ca`) | Trees `69c2eb380d33`, `a24540cf74bb`, `c5cf6a9ea9e4`, `84c2bedc4c85`, `732ec780b9ab` and `34acfb33b46e` match. **TAKE, all, switches off. Nothing owed.** My own model of the marking, built from the mathematics, agrees on all 117,696 answers (2,969 questions), in the grader and in My Math Path, and on the printed key; 29,440 of them on the joined tree. A zero is refused only when it is off the grid's lines or the x-axis is not on the grid. 2.4 million decimals chosen to lie beside a grid line: none was taken for the line. Piecewise graphs, 630,000 answers before and after: the only change is that 23,404 which could not be read now can, for brackets around a number; none that was read changed. Hostile answers: no error, no credit. The equation is not sent to the student. The unfinished rule agrees with the marks 68,000 times. 17 of 17 planted faults red. 1,414 near tests pass; three browser files, ledger (both trees) and lint exit 0. Switches off, builds differ only by date and commit. Test names removed 0. The one source check that moved now also names each tool's grader. Not run by me: the full suite, `unfinishedAnswer`, `newCourseWorksheet` in a browser. |
| 47, "Write π, not a decimal", and 48, ledger (`9e56ca83af25`, `b14b1761f29e`) | Trees `4b11f3c8d02d` and `03eb9e4b113f` match; on the joined tree, `1dcad77cdf2e`. **TAKE, both, switches off. Nothing owed.** One sentence by the boxes and the test line that reads it; no marking is touched. 50 near tests, `inverseReading.mjs` and lint pass; the ledger exits 0 on both trees; the build with switches off is the same but for date and commit. |
| 49 to 53, tangent and cotangent graphs (`a31dd4a02bea`, `c49c1171fb35`, `41bdbd6e7683`, `67abc809c06a`, `ccb19086dceb`), on 48; and joined with the unfinished-answer set (`65e032261ff9`, 50, `548c7705e29c`, `1a85552fea46`, `d10ed17622b4`) | End trees `0dda95f04db0` alone and `15b7e073c7f4` joined, as stated. **TAKE, all, switches off. Nothing owed.** **Marking:** 5,531,877 pairs of points on 431 questions against my own `Math.tan`: right exactly when the two points draw the graph asked, on any branch and either side; none differs. Points off the grid, half-steps, words for numbers, one point, or two in a line earn nothing. **What the server sends** is the prompt and the grid, never the function. **Waves:** the moved grid reader and equation writer give the same on 329,472 wave questions, old against new. **Faults:** 15 of mine, all red. **Tests:** 101 nearby pass alone, 180 joined; no name removed, 10 added; the edited lines are equal or stricter. P.2H is the right standard for y = arcsin x and y = arccos x. **Ledger** (whole set, and 49 and 52 from their parents) and lint exit 0. **Switches off:** both built the same as 48 but for the date and commit; first load the same bytes. **Browser,** joined: tangents, waves, arcsines and piecewise reading pass, by hand and as the server issues them. Not run: the full suite, and the printed worksheet in a browser |
| 54 and 55, reading a tangent or cotangent graph, and its ledger (`5c20a260a476`, `18f45d121f27`), on 53; and joined with the unfinished-answer set (`578100a353c2`, `26c7c892a94f`) | Trees `76f10b95e9d3` and `ed074186afac`, and `5ff63dfe7c95` joined, as stated. **TAKE, all, switches off. Nothing owed.** **Marking:** 219,765 typed answers, right and wrong, on 5,880 questions against my own `Math.tan`: each marked as it should be. That covers every asymptote and zero with the grid's edges, one or several whole branches, square brackets, half a branch, a double or half period, decimals for π, "none", and symmetry about the origin. Odd or hostile work earns nothing. **The moved number reader:** arcsine, wave and piecewise reading give the same on 12,597 readings, old against new. **What the server sends** is the prompt, the grid, what is asked and what is drawn, never the function by name. **Unfinished answers:** what the rule calls finished is what the grader reads. **Faults:** 16 of mine, all red. **Tests:** 299 nearby pass alone, 351 joined; 14 and 15 names added; the one name gone is a rename that covers tangents too and asks for twice the checks. Ledger and lint exit 0. Switches off, both built the same as 48 but for the date and commit; first load the same bytes. **Browser,** joined: all five graph checks for reading and for tangents pass. Not run: the full suite, and the printed worksheet in a browser |
| 56 `ARCTANGENT-GRAPHS` (`abb28b49…`) and 57 `LEDGER` (`e77c6f53…`), after 55: trees `acc1da7195be`, `f5e3f1bf37d6`. Joined with the unfinished answers on `5ff63dfe7c95`: `cdae8808…` gives `6562bbb771a7`, `daec21c7…` gives `cebe95e1c6de` (31 December) | **TAKE**, both ways. The student words still wait for the owner. **Grading**, against `Math.atan` and not the tool's code: 3,782 questions the rule allows, 141,112 typed readings and 151,280 drawings, none marked wrongly; every question refused was one that does not fit its grid. The sine, tangent and arcsine graphs read, issue and grade as before (11,050 compared, none differ). **What is sent:** a graph to draw carries its prompt, grid, mode and `flat: true`, nothing of the answer; a copy as sent cannot be graded; a client that adds its own key, function or score changes nothing. **Numbers:** ledger 0 from the set's base, lint 0, near tests 636 and 646 pass; with the switch off only the date, commit and manifest files differ, and first load is the same. 15 planted faults, all seen: 13 by the tests, the 2 that only change a drawing by the browser scripts. `arctanGraph.mjs` and `newCourseWorksheet.mjs` pass (70 questions printed, nothing cut off). Test names removed 0; in the join one is renamed, and it now covers arctangents too. Not run by me: the full suite, and the browser scripts on the joined tree |
| 58 `SECANT-GRAPHS` (`06f1a5a8…`) and 59 `LEDGER` (`41f55254…`), after 57: trees `5050e522eb6a`, `ff8d728bdf37`. Joined with the unfinished answers after the arctangent join: `e489ceab…` gives `91a354d2b1df`, `f9039363…` gives `8dd5fb3b9bc4` (31 December) | **TAKE**, both ways. The student words still wait for the owner. **Grading**, against 1 ÷ sine and 1 ÷ cosine and not the tool's code: 12,600 questions the rule allows, 1,063,143 typed readings and 378,000 drawings, none marked wrongly, and no question refused that fits its grid. That covers negative stretches, steps of a half, zeros where `up` is as large as the stretch, either bracket at a turning point and only a round one at an asymptote. The other wave graphs read, issue and grade as before (13,260 compared, none differ). **What is sent:** a graph to draw carries its prompt, grid and mode only; a client's own key, function or score changes nothing. **The planted fault the lane left green is harmless:** whether an answer can be read is the same by either reader for 3,302,208 readings tried. **Numbers:** ledger 0, lint 0, near tests 649 and 659 pass; with the switch off only the date, commit and manifest files differ, and first load is the same. 14 of 15 planted faults red; the other, one way of writing the half step, changes no mark. `secantGraph`, `arctanGraph`, `tangentReading` and `newCourseWorksheet` pass in the browser. Test names removed 0; in the join one is renamed, and it now covers secants too. Not run by me: the full suite, and the browser scripts on the joined tree |
| 60 `9cc52ee4…`, 61 `CURVED-PIECES` `4ab3b2e5…`, 62 `ebb512c9…`, 63 `a3216a08…`, 64 `005f4437…`, 65 `6b861d1b…`, 66 `EXACT-TURN` `0320096449df` and 67 `106f846f…`, after 59: trees `62d80397bbcf` at 63, `1ccee671f3eb` at 67. Joined, `with-curved-pieces/` 1 to 8: `09af78c7305b` at 4, `1a1301254fb9` at 8 (31 December) | **TAKE all eight together**, both ways; 61 must not go without 66. The student words still wait for the owner. **What 61 had wrong:** the place where a curve turns was worked out in decimals, so with 3, 5 or 9 under the fraction right answers about where it rises or falls, its range and its high and low points could be marked wrong, and the printed key could say −5.000000000000001 (104 of 572 such graphs with thirds, 56 of 196 with fifths, 4 of 24 with ninths). **66 mends it:** none of those are wrong now, and its new test is red with the old line back. **Grading at 67**, against my own values of each rule and not the tool's code: 97,178 questions the rule allows (25,709 with a curve), 5,350,183 typed readings and 1,359,274 drawings, none marked wrongly, and none refused that fits its grid. That covers two ways to split one parabola, a third point in line with the ends or past one of them, a turn at an end and a zero at a turn. Questions with no curve read, issue and mark as before. **What is sent:** a graph to draw gains `curves: true` and nothing of the key; damaged answers and a client's own score gain nothing. **The planted fault the lane left green** changes no mark, only the words that describe the picture. **Numbers:** ledger 0, lint 0, near tests all pass, test names removed 0, no workflow step lost; with the switch off only the date, commit and manifest files differ. 11 of my 12 planted faults red; the last is red with 66's second test. `pieceGraph` and `pieceReading` pass in the browser at 67; `secantGraph`, `arctanGraph` and `newCourseWorksheet` (83 questions, nothing cut off) at 63. Not run by me: the full suite, and the browser scripts on the joined tree |
| 68 `ONE-FUNCTION-FROM-TWO` `89191a7a…`, 69 `26184bff…`, 70 `TWO-REPAIRS` `c44d0076…` and 71 `0ad9e192…`, after 67: trees `814e3987b072`, `854b5cd6938c`, `f291ea8b2e08`, `659bb547a156`. Joined, `with-one-function-from-two/` 1 to 4: `17f7b30e46c0`, `51f70d9108f9`, `4fff56972e36`, `e664fd7bbb4e` (31 December) | **TAKE, with 72.** The one thing owed was in a test script: `tests/browser/compositeAnswer.mjs` took a full-page picture in a touch context without the helper, so `touchSurvivesScreenshots.test.mjs` was red from 68 on. 72 `PICTURES-KEEP-TOUCH` `b48785bd…` (tree `55bbdad6802e`; joined 5 `4b952d6c…`, `ea039808ef00`) mends it, and it is green both ways. Send 68 to 72 together: 68 must not go without 70 or 72. The student words still wait for the owner. **What 68 had wrong, mended in 70:** where a question says its letters are positive, right functions could be marked wrong; and there was no limit on the work one answer may take. Both mends hold, and their tests are red with them taken out. **Grading**, against my own values and not the checker's code: about 56,000 typed lists of functions for 7,000 keys, and at 71 another 286,975 answers of the usual kind with roots of sums, sin and cos of x², πx and √x, and powers of e: none marked wrongly. What cannot be settled is left unread and uses no try. **Old against new:** of 482,212 answers, no mark already settled changes at 68; at 70, 5 of 33,204 become "too long", none that a student would type. **Numbers:** ledger 0, lint 0, near tests 627 pass and the one above red, test names removed 0; with the switch off only the date, commit and manifest files differ, and first load is the same. Nine of my twelve planted faults in 68 red; the other three gave no wrong mark that I could find. `compositeAnswer` and `exactAnswers` pass in the browser. Raised only: ln(x/(−1)) is said to take the log of a negative number even when what is inside is positive. Not run by me: the full suite, and the browser scripts on the joined tree |
| 73 `PARAMETRIC-EQUATIONS` `e24ebe21…` and 74 its ledger `dd78ec84…`, after 72: trees `8c7fd01bd7f2`, `2fe2d89aee34`. Joined 6 and 7: `8992f887c08c`, `6727c6cbac8a` (31 December) | **TAKE WITH CHANGES**, two things owed, both in how much of the graph an answer covers: some equations that cover a whole line are marked wrong, and some that cover only half of a steep or high line are marked right. The cases are with the lane. The student words wait for the owner. **What held:** about 5,500 typed pairs whose cover I know, for lines, parabolas, cubics, circles and ellipses, in radians and degrees. No pair that is off the graph was marked right, and half circles, one branch, e^t and √t are caught. The longest answer took under half a second. **Old against new:** about 187,000 answers of the other kinds, no mark changed. **Numbers:** ledger 0, lint 0, near tests 633 pass, test names removed 0; with the switch off only the date, commit and manifest files differ, and first load is the same. Nine of my eleven planted faults red; green are the wider places for degrees, which want a test, and the new words for ln(−x), which change no mark. `compositeAnswer` and `exactAnswers` pass in the browser. Raised only: a θ pasted as the character is not read, and one point left out between the places looked at is not seen. Not run by me: the full suite, and the browser scripts on the joined tree |
| 75 `PARAMETRIC-REPAIR` `e15ab6f0…` and 76 its ledger `a1e47b35…`, after 74: trees `a57f6334ac55`, `31759dbff400`. Joined 8 and 9: `9880cdcb1e85`, `3326db344fbe` (1 January) | **TAKE WITH CHANGES.** Both things owed on 73 are mended: 1,140 whole lines by logarithms are all right, and none of the halves of a steep or high line is marked right. Two things owed now. **New in 75:** on a half circle, some right answers that go along it at another speed are marked wrong (8 of 156 in radians; right at 73). **Smaller:** a few whole lines with a power of e or 2 added to t are marked wrong, which few students would type. The cases are with the lane. Send 73 to 76 together with the mend. **Old against new:** about 184,000 answers of the other kinds, no mark changed from 74. **Numbers:** ledger 0, lint 0, near tests 635 pass, test names removed 0; with the switch off only the date, commit and manifest files differ, and first load is the same. The longest answer I found took 1.9 s with other work on the machine. Seven of my nine planted faults red; green are the wider places for degrees and how steady a step has to be. `compositeAnswer` passes in the browser; `exactAnswers` is unsteady at one tap, and was before these patches (see 77). Raised only: in degrees, a half circle key with x = t is refused at import as "not all of it", though it is all of it. Not run by me: the full suite, and the browser scripts on the joined tree |
| 77 `PARAMETRIC-EDGES` `41d86b02…` and 78 its ledger `8c962d40…`, after 76: trees `f1c76c10b998`, `ab0f063ecf5f`. Joined 10 and 11: `135650ee4c34`, `51935068dd5a` (1 January) | **TAKE**, and with it 73 to 76: send 73 to 78 together, after 68 to 72. The student words wait for the owner. Both things owed on 75 are mended: the half circles are right, 312 of 312 in radians and degrees, and so are the whole lines with a power of e or 2 added to t. About 1,400 more typed pairs whose cover I know: no whole graph marked wrong, no part marked right. **Old against new**, since a piece the other kinds share was changed: about 450,000 answers of the other kinds, no mark changed from 76, and none wrong against my own values. **Numbers:** ledger 0, lint 0, near tests 636 pass, test names removed 0; with the switch off only the date, commit and manifest files differ, and first load is the same. The longest answer took 1.3 s. All ten of my planted faults red, the two that were green at 76 among them. `compositeAnswer` passes in the browser. **Owed by the lane, not by these patches:** `exactAnswers.mjs` is unsteady at the tap on an empty box on the phone's pad (line 107). It failed 2 of 4 at 78 and 1 of its first 3 at 67, with nothing else running, so it would turn CI red now and then. Not run by me: the full suite, and the browser scripts on the joined tree |
| 79 `BLANK-THAT-STAYS` `b7471df3…`, after 78: tree `e20d1ed8bf51`. Joined 12 `00b20b34…`: `fae28a0d68ba` (1 January) | **TAKE.** One test script. The tap on the phone's pad waits for an empty box that has stayed 150 ms, then taps once and does not try again; if none stays within five seconds it fails and says so. The tap held in 12 of 12 runs here, where 3 of 7 failed at it without. No check is loosened. **Owed by the lane, in the same script:** run 7 of the 12 failed at another place, line 151, which looks at Submit once, as soon as the sentence "not finished" shows. Submit is switched off about 6 ms after that (up to 92 ms with the processor slowed six times). **No student loses a try in that gap:** 58 presses made inside it, by Submit and by Enter, sent nothing, and the same presses on a finished answer do send. The script should wait for Submit to be off. Ledger 0, lint 0, 25 tests near it pass. Not run by me: the script on the joined tree |
| 80 `SUBMIT-GOES-OFF` `75da9e15…`: tree `fe1d66d9b627`. Joined 13 `c7898adc…`: `acfc7fd3e247` (1 January) | **TAKE.** Two test scripts wait, up to five seconds, for Submit to be off. Nothing is loosened. `exactAnswers.mjs` passes 8 of 8 here (4 on each end tree), `compositeAnswer.mjs` 2 of 2. This mends what row 79 says is owed. The lane had one failure in 17 whose words were not kept |
| 81 `POLAR-GRAPHS` `9cb4bace…` and 82, the ledger, `c8540a89…`: tree `b9eea23bf75b`. Joined with-polar-graphs 1 and 2, `dd08adc7…` and `11a9c7f5…`: `29a5c78db57f` (1 January) | **TAKE WITH CHANGES.** The marking is right: 318,257 presses on named points and every point of 1,416 equations agree with plain coordinates worked out apart. The server sends no place, and no equation apart from the prompt. Malformed work marks wrong and throws nothing. Both trees: ledger 0, lint 0, 695 near tests pass, the switches-off build is the same but for its date and list, first load the same, the polar and worksheet scripts pass. One test was renamed to take in the new tool, and is stricter. 10 of 11 faults go red. **Owed:** (1) *Space plots a point nobody placed.* The steps say "Space goes to the next one", but on a point not plotted yet it also puts it at the pole. Four presses give "4 of 4 plotted" and Submit opens. Arrow down already plots the pole. (2) *A graph can run off its grid.* Only the points asked are measured, so r = 6cos(θ) asked at π/3, π/2 and 2π/3 gets 4 rings and the finished graph is cut off at the edge; the printed key draws the same line. Give it the rings, or refuse it. With no `at`, 240 of the 1,416 do it, such as r = −8 − 8sin(4θ). (3) *Angles out of order are accepted*, and the points join in a zigzag. Sort them or refuse. **Raised:** nothing warns an author whose prompt leaves out the points or the equation, which the screen does not show; no test goes red when the server forgets `rings`, though no right answer changes. Not run by me: the full suite |
| 83 `LARGER-POLAR-GRID` `8ab23bdd…` and 84, the ledger, `0119c8f1…`: tree `612502cc91fa`. Joined with-polar-graphs 3 and 4, `1b65343a…` and `c15db20d…`: `22e689344f04` (1 January) | **TAKE, with 81 and 82 once row 81's three are mended.** Sizes only: the grid and its writing are larger, and the browser script now tries a screen 320 wide too. No marking code is touched and no test name is lost. Both trees: ledger 0, 105 near tests pass. On 84: lint 0, the polar script passes at all three widths, and the worksheet script finds nothing cut off on 86 pages. Not run by me: the builds again, the browser scripts on the joined tree, the full suite |
| 85 `POLAR-MENDS` `5de83ce4…` and 86, the ledger, `07168477…`: tree `1de537d518f1`. Joined with-polar-graphs 5 and 6, `2f36b8ad…` and `be9e8ca8…`: `30c4af8acf29` (1 January) | **TAKE. Closes 81 to 86 as one set.** Row 81's three are mended. In a browser, four presses of Space plot nothing and Submit stays shut. Of 1,256 equations now taken with no `at`, no graph leaves its grid (240 did); what cannot fit is refused with the reason. Angles out of order are refused. The marking still agrees with plain coordinates on 318,257 presses. Forgetting `rings` now goes red. Names of points: 40,000 crowded layouts of my own, none lost, off the drawing, on a point or on another name. 7 of 7 faults go red. Both trees: ledger 0, lint 0, 709 near tests pass, no test name lost, the switches-off build the same but for its date and list, first load the same, polar and worksheet scripts pass. Not run by me: the full suite (the lane's, on the joined tree, is going) |
| 87 `POLAR-TWO-SMALL` `04d204f8…`: tree `6fd4039093eb`. Joined with-vectors 1, `48dda183…`: `243e119ee1b0` (1 January) | **TAKE.** A check that a plotted point is heard, and one line for the teacher's AI about the other petals. For 86 joined, the lane's full run is 25,982 pass of 25,985, 2 skipped, 1 fails, which the base fails too |
| 88 `VECTORS-AS-ARROWS` `b9cacd9c…` and 89, the ledger, `77684d29…`: tree `1d9190a32ba5`. Joined with-vectors 2 and 3, `9bea5696…` and `c367fdf4…`: `e2436e6abcf3` (1 January) | **TAKE WITH CHANGES.** Right and wrong are told apart correctly: 148,372 pieces of work on 13,966 made-up questions agree with an evaluator of my own, the lesson and My Math Path give the same marks, and every key is right and on its grid. The server sends no answer, for a trip told in words either. Both trees: ledger 0, lint 0, 729 near tests pass, the switches-off build the same but for its date and list, first load the same, the vector, polar and worksheet scripts pass. One test was renamed to take in the new tool, and is stricter. 12 of 14 faults go red. **Owed:** (1) *The grid has no room for some orders the tool promises to take.* Room is measured for the written order only. With u = ⟨−4, 2⟩, v = ⟨0, −5⟩ and a start at (−1, −3) the grid reaches 7, and a student who draws v first cannot place its tip. It needs a named start: 4% of my random two-arrow questions and 21% of the three-arrow ones. Measure every order. (2) *A wrong arrow gets half marks for starting where the prompt says.* Count the start only when the arrow itself is right. (3) *Two tests.* Nothing goes red when the sum's tip is not checked, or when a free question's room is not measured. **The lane's question:** keeping the tip-to-tail mark when one term is wrong is fair, since joining is what that mark is for. Not run by me: the full suite |
| 90 `VECTOR-MENDS` `b8143ee1…` and 91, the ledger, `10a26d69…`: tree `a8647a85ece0`. Joined with-vectors 4 and 5, `6fa62c0c…` and `febbfd51…`: `d39c09dea3a7` (1 January) | **TAKE. Closes 87 to 91 as one set.** Row 88's three are mended. Every order fits in about 153,000 random questions of two and three arrows, and a grid too small for one is refused with the reason. A wrong arrow from the named place now scores 0. 5 of 5 faults go red, the two that did not before among them. Right and wrong still agree with my own evaluator, on 151,329 pieces of work. Names also keep away from other arrows. One expected mark in a test was changed, as asked for, and is stricter. Both trees: ledger 0, lint 0, 731 near tests pass, no test name lost, the switches-off build the same but for its date and list, first load the same, vector and worksheet scripts pass. Not run by me: the full suite (the lane's, on the mended tree, is going; on 89 joined, 1 of 26,005 fails, which the base fails too) |
| 92 `PARAMETRIC-GRAPHS` `1162d182…` and 93, the ledger, `854ea93e…`: tree `2f665122b909`. Joined with-parametric-graphs 1 and 2, `a48e81be…` and `5535e812…`: `075dd35a5158` (1 January) | **TAKE WITH CHANGES, one.** The marking is right: on 30,000 random pairs of equations the tool takes and refuses what an evaluator of my own does, and 25,784 pieces of work get the same marks, in a lesson and on My Math Path. No path leaves its grid. The server sends the values of t and no point or equation. Work of the wrong kind scores 0. Vectors still agree on 151,329 pieces of work, with every key right and on its grid. 13 of 13 faults go red. Both trees: ledger 0, lint 0, 745 near tests pass, no test name lost, the switches-off build the same but for its date and list, first load the same, the moving point, vector and worksheet scripts pass. Two tests that read a screen's source now read all three files, and are stricter. **Owed:** *equations in another letter are taken, and the screen still says t.* With x = 4cos(θ), y = 3sin(θ) the prompt says θ, the buttons say "t = π/2", and so do the steps, the hints and the printed table. Use the author's letter in all of them, or refuse any but t. **Raised:** a path that swings very fast, such as y = 4sin(40πt), is drawn as a straight line once it is right, and on the key (nothing is marked by it); x = 3√(sin t) is refused at t = π, where it is 0, because of decimals. Not run by me: the full suite. For 91 joined, the lane's is 26,004 pass of 26,007, 2 skipped, 1 fails, which the base fails too |
| 94 `PARAMETRIC-LETTER` `41f62085…` and 95, the ledger, `31c034bb…`: tree `ba7031210088`. Joined with-parametric-graphs 3 and 4, `7bd072f7…` and `efe6a24d…`: `ee93183b8689` (1 January) | **TAKE, and it closes 92 to 95.** The screen, the part names, the refusals, the printed table and key, and in the joined tree the names of what is unfinished all use the question's own letter. The server now sends that letter too, and still no point or equation. A path that swings too fast to be drawn is refused. On 30,000 random pairs of equations that new rule turns away none that my evaluator takes, and 25,992 pieces of work get the same marks. 6 of 6 faults go red. Both trees: ledger 0, lint 0, 746 near tests pass, no test name lost, the switches-off build the same but for its date and list, first load the same, the moving point and worksheet scripts pass. Edited tests are equal or stricter. **Raised:** the plain word, x = 4cos(theta), is refused, and the reason given is that both need the same letter, which does not help an author; θ and \\theta are taken. Left as it was: x = 3√(sin t) at t = π. Not run by me: the full suite. The lane's on the tree before, `075dd35a5158`, is 26,018 pass of 26,021, 2 skipped, 1 fails, which the base fails too; on `ee93183b8689` it is 26,019 pass of 26,022, with the same 2 and 1 |
| 96 `POINT-ANSWERS` `0ded90d2…` and 97, the ledger, `58d999ef…`: tree `e72ed7c90d80`. Joined with-point-answers 1 and 2, `69904442…` and `6adb038b…`: `c0043c6fa7c7` (1 January) | **TAKE.** A point typed as (x, y) or as (r, θ). On 60,000 random points, in radians and in degrees, with and without the two settings that ask for one name, the verdict is the one an evaluator of my own gives: right, wrong, or right but not the name asked for. Odd and very large entries are not read, and none takes more than 1 ms. An entry sent past the box that is the right point by a name not asked for scores 0, in a lesson and on My Math Path. All ten keys of the new question set are right, worked by hand. The word theta is now read in parametric equations, as raised on 95. 10 of 10 faults go red. Both trees: ledger 0, lint 0, 759 near tests pass, no test name lost, the one changed test is stricter, the switches-off build the same but for its date and list, first load the same, the workflow keeps its jobs and steps, the exact answer and moving point scripts pass. Not run by me: the full suite. The lane's on `c0043c6fa7c7` is 26,025 pass of 26,028, 2 skipped, 1 fails, which the base fails too |
| 98 `SMALL-MENDS` `535472bd…`, 99 `CONIC-POINTS` `1349c197…` and 100, the ledger, `ef519b3f…`: trees `1acefddb366d`, `beab3126dbb1`, `3a87aed176c3`. Joined with-conic-points 1 to 3, `ab93a06d…`, `007e81f0…`, `7a85aa7b…`: `c2b13fe780ad` (1 January) | **TAKE WITH CHANGES, two small ones.** The marking is right: on 24,000 random questions, from the rule of distances and from the equation, the right places are the ones an evaluator of my own finds, none of the equations I built is misread, and 65,779 pieces of work get the same marks, in a lesson and on My Math Path. Every curve drawn keeps its rule and stays on its grid. The server sends no curve, no right place and no equation. The other polar name on a printed key is right in 11,600 of 11,600. 12 of 12 faults go red. Both trees: ledger 0, lint 0, 771 near tests pass, no test name lost, the switches-off build the same but for its date and list, first load the same, the workflow gains a step and loses none, the conic, moving point, vector and worksheet scripts pass. **Owed:** (1) *a hint is wrong for a parabola that opens sideways.* "Then look at the points level with F": with the directrix x = −1 and F at (3, 1) the points are straight above and below F, and the only one level with it is the vertex. (2) *98 takes away every arrow on some paths.* On a grid of 9 or more, two points one square apart across or up get no mark: x = t, y = 8 at t = 0, 1, 2, 3 has 0 of 3, on the screen and on the key, while the steps and the sheet tell the student about the arrows. Keep at least one. **Raised:** two foci one square apart have names that run into each other on a large grid, 4 of 2,021 random questions. Not run by me: the full suite. The lane's on `c2b13fe780ad` is 26,037 pass of 26,040, 2 skipped, 1 fails, which the base fails too |
| 101 `CONIC-MENDS` `b809761f…` and 102, the ledger, `3b27bc85…`: tree `8cfe32337f8d`. Joined with-conic-points 4 and 5, `8a960742…` and `8287d02a…`: `987385598d18` (1 January) | **TAKE, and it closes 98 to 102.** The last hint now goes by the way the directrix runs. A path with no room for an arrow on it gets one beside it: of 18,470 random paths none is without one, none points backwards, leaves the drawing or lies on a dot. The names of two close foci are apart in every question of mine. A polar key that cannot be read no longer stops the printed key. The marking is as it was. 5 of 5 faults go red. Both trees: ledger 0, lint 0, 774 near tests pass, no test name lost, no test loosened, the switches-off build the same but for its date and list, first load the same, the conic, moving point, vector and worksheet scripts pass (the lane had not run the worksheet script again). The ledger is filled by 100 and 102, so 98 and 99 go only with 100, and 101 with 102. Not run by me: the full suite. The lane's on `987385598d18` is 26,040 pass of 26,043, 2 skipped, 1 fails, which the base fails too |
| Tool-sample lane, `main-9-GUARD-ON-CI-PLAYWRIGHT` `961564c3…`, on `4b5f75cb343e` (pull request 1043): tree `3ff47d4cb7aa` (1 January) | **TAKE.** Two test files, no app code. **The cause is as the lane says:** CI's two red jobs both stop at ERR_PROXY_CONNECTION_FAILED on 127.0.0.1. On Playwright 1.55.0 here, everyQuestionRenders `--self-test` stops with that same error without the patch and passes with it. **Nothing new gets out.** A server on this machine's own outside address counted what reached it. An unguarded browser reached it about 28 ways: pages, frames, WebSockets, beacons, forms, and workers of all three kinds. Behind the guard, on 1.55.0 and on 1.63.0, no page and no worker reached it, and every blocked try that Playwright reports is named and fails the run. 127.0.0.1 and localhost answer, in workers and WebSockets too. Its test: 9 pass; 3 of 3 faults go red. Lint 0, ledger 0, no test name lost, the one edited test is stricter. **Raised, both there before the patch, on both versions:** (1) a script's own request (`context.request`) to this machine that is answered with a redirect goes out to the other address, and is not named; (2) with full Chrome, WebRTC sends packets past the block, though the guard's comment says it cannot; the headless shell, Playwright's default, sends none, and the app uses no WebRTC. Not run by me: the emulator journeys, `[::1]`, which this machine does not have, and CI's own build of Chromium: I used 1.55.0 with the Chromium here |
| 103 `CONE-SLICE` `67672344…` and 104, the ledger, `9c4d8239…`: trees `3401504eb6b9`, `6d5d1b4764a9`. Joined with-cone-slice 1 and 2, `40eb12e2…` and `d7045e0e…`: `305e91328b56` (1 January) | **TAKE.** A plane through a double cone. I worked out the cut of all 28 planes from the equations of the cone and the plane, apart from the tool: every one of the 392 single answers is marked right, and so are 30,000 mixed sets with empty, unreadable and made-up work among them, in a lesson and on My Math Path. Work of the wrong kind or shape scores 0. For planes to name, the server sends only the tilt and the distance the student is shown, never the name of a cut. In the joined tree a part-finished answer names what is left, the same from the server's question as from the author's. Every cut drawn is on the cone and on its plane, whole, and inside the drawing. 12 of 12 faults go red: 11 in the near tests, and a plane that starts on its own answer in the browser script. Both trees: ledger 0, lint 0, 783 near tests pass, no test name lost, no test loosened, the switches-off build the same but for its date and list, first load the same, the workflow gains a step and loses none, the cone, conic and worksheet scripts pass. **Raised:** an author who writes the curve as the screen does, "Ellipse (not a circle)", is refused, with the list of names it knows. Not run by me: the full suite; the lane's on `305e91328b56` is 26,049 pass of 26,052, 2 skipped, 1 fails, which the base fails too |
| For pull request 1043: main-10 `SDK-PROBE-FAILS-NOTHING` `d0652315…`, on main-9 (`3ff47d4cb7aa`): tree `1916d77183a1` (1 January) | **TAKE.** Five test files, no app code, no workflow. The pull request's run on `3f811b75a8` is red on this one address and nothing else. I ran the installed Firestore SDK in a page against a small server of my own on this machine that answers 400. Without the patch the run fails, on that address alone. With it the address is still blocked, said and counted, and the run passes. The same page pointed at the live project's address, which the block stops, still fails the run, its channel named, with the SDK's question beside it. So do another request to the live project beside it, and the same picture asked for with one more field. The SDK writes only small letters and digits there, which is what the patch lets off. Of the real-rules journeys only two judge the list of blocked addresses, and both are changed; the list itself still holds every address. 12 tests of the guard and 12 of the harness and journeys pass, ledger 0, lint 0, no test name lost, 3 added, no old test changed. 7 of 8 planted faults go red. **What it costs:** as the lane says, a script that looks for an emulator that is not running is no longer found by this question alone; the run's output still says it. **Raised:** the tests ask the SDK's question first and the other address second. A fault that forgot an earlier attempt when the question came after it would pass them. The patch has no such fault; I checked that order by hand. Not run by me: the emulator journeys, the other 30 GitHub runs the lane read, Playwright 1.55 with this patch |
| 105 `FOCI-NAMES` `077e276d…` and 106 `CONE-WORDS` `401c8c95…`: trees `bee7634cf373`, `3e9f7e34841f`. On the joined tree they give `05a1f00720c7`, `4c6c41a23017` (1 January) | **106: TAKE.** The name on the button is read from an author in any case, the question is issued with the same id as before, and a level plane is still not right for it. Near misses are refused. **105: TAKE WITH CHANGES.** It does what it says: of 210,000 random pairs of foci names touched in 2,396 before and in 1 now, a corner pair set slantwise. But it picks places without asking whose focus a name is beside. With foci one square apart on grids of 8 to 12, a name is nearer the other focus than its own in about half the places, against about 1 in 20 before; and in 306 of 5,168 both names are, so the two read the wrong way round, against none before. No mark changes: 80,000 answers score the same with the foci in either order. **Owed:** (1) of the pairs of places that do not touch, take first one where each name is nearer its own focus, with a test; (2) the ledger patch the lane has planned: from 104 the ledger exits 0, over the whole set it exits 1. Both trees: lint 0, 783 near tests pass, one test replaced by a stricter one and none lost, the switches-off build the same, the conic, cone and worksheet scripts pass. 7 of 7 faults go red. Not run by me: the full suite |
| 107 `CONE-MENDS` `736f5131…`, 108 ledger `2ef89636…`, 109 `OWN-NAMES` `ae754141…`, 110 ledger `952c8870…`: trees `bf228899ec6b`, `cedbeacc0596`, `544f1d3bd2f7`, `9063d0afabcf`. Joined with-cone-slice 5 to 8: `787079b13db1`, `cf96a6133945`, `b4d65cb28b35`, `ff6701120e2c` (1 January) | **TAKE, and it closes 105: 105 only with 109.** **107:** a plane is now 0 to 2 from the tip. I worked out the 21 cuts again from the equations: 294 single answers and 30,000 mixed sets marked right; a 3 is refused from an author and scores 0 from a student. Every cut drawn is still on its cone and its plane, whole, inside the drawing. A right answer shows every cut, and the question closes. **109:** of 210,000 random pairs of foci no two names touch; on every pair I tried on a level line or an upright one, edges and corners too, each name is nearer its own focus. Ledger 0 over the whole set. Both end trees: lint 0, 783 near tests pass, no test lost (one renamed from 28 planes to 21, as the range is), the switches-off build the same, first load the same, the conic, cone and worksheet scripts pass. Faults: 4 of 4 red in 109, 4 of 5 in 107. **Raised:** the fifth, cones in one column on paper, passes the near tests; it was not tried on the worksheet script. Not run by me: the full suite; the lane's on `ff6701120e2c` is 26,049 pass of 26,052, 2 skipped, 1 fails, which the base fails too |
| For set 2: main-11 `A-HELD-FILE-WAITS-IN-THE-PAGE`, recut, `1ad1e3e6…`, on main-10 (`1916d77183a1`): tree `9b5e8892dd9b` (1 January) | **TAKE.** One browser script, no app code. It stops holding a request open, which Playwright 1.55 can throw away. The first cut, `12ede265…`, was TAKE WITH CHANGES and is withdrawn: its stand-in brought the real file and its style sheet early, so a style I planted that moves a student who has scrolled on was red on main-10 and green with it. The recut asks for the real file after the wait: the clean run is green, the planted style is red again, and a page made to wait for the frame is red. Lint 0, ledger 0, 28 tests of the frame pass. Not run by me: the whole script, and Playwright 1.55.0; the lane has both going |
| 111 `INVERSE-AND-BREAKS` `fc34f80b…`: tree `e68986290817`; joined with-cone-slice 9 `08fda893…`: `967d48122983` (1 January) | **TAKE.** Two example question files and their test, no program file. I worked all 12 answers by hand: every key is right, and the wording asks for one answer only. Through the import and the lesson's grader: eight other right forms of the two rules are marked right and eight wrong ones wrong; the graphs are right drawn from either end, and lose marks for an end left open, an arrow in place of an end, or the function itself in place of its inverse; of the 31 choices a student can make on each of the three questions with two right statements, only the keyed pair is right. Both trees: ledger 0 over the whole set, lint 0, 319 tests that read these files pass, no test name lost, 2 added. Faults: 3 of 5 red. **Raised:** (1) `br-05`, statement b, "The screen is not fine enough to show one missing point": a calculator whose points land on 3 does leave a gap there, so a careful student may doubt it. "The calculator joined the points on each side of x = 3" is the truer reason, and matches `br-06`. (2) The two faults that passed change only a question's words: the test holds its own copy of each function, not the prompt's. Not run by me: the full suite, and the questions in a browser |
| 112 `BREAK-WORDS` `0ef935c0…`: tree `a55ed08ee2b6`; joined with-cone-slice 10 `4607e826…`: `d2351b0187d1` (1 January) | **TAKE.** Both points raised on 111. `br-05` b now gives the true reason, the points joined on each side of x = 3, and its key is still right. The test reads the function, its domain and the five choices of `iv-02`, `iv-04` and `iv-05` out of the question's words; it is stricter, and no name is lost. The 34 answers I marked on 111 mark the same. Both trees: ledger 0 over the whole set, lint 0, 319 near tests pass. Faults planted in the words: 4 of 7 red. **Raised:** the other three, in `iv-03`, `iv-06` and `br-04`, where the answer is typed, still pass. Not run by me: the full suite, and the questions in a browser |
| 113 `BREAK-PRINT` `c6580e01…`: tree `9c5263f8654c`; joined with-cone-slice 11 `12cdd883…`: `cc8e716d95d4` (1 January) | **TAKE, and with it 103 to 113 are all TAKE; 105 only with 109.** It closes what I raised on 112: the test reads `iv-03`, `iv-06` and `br-04` from their words too. One power is in braces for paper, and the two labels of `br-02` are reworded; no key changed, and the 34 answers I marked on 111 mark the same. Both trees: ledger 0 over the whole set, lint 0, 321 near tests pass, one test renamed with its checks kept, 2 added. 6 of 6 faults red. **Raised:** "The hole is where x is" before an empty box is a little odd to read; "The hole is at this value of x" says it whole. Not run by me: the full suite since 110, the questions in a browser, the printed page |
| For after Monday: `KEPT-AFTER-A-SIGN-OUT` `91eeda30…`, on `261cd45ad920`: tree `c05d5f6688b2` (2 January) | **TAKE WITH CHANGES.** What a shared device keeps after a sign-out. Monday's end tree `a709300a41d6` was built again here from its 62 patches, each sum right, and both trees of this patch agree. The lane's real-browser journey passes here whole, 643 near tests pass, no test name lost, 6 added, lint 0, ledger 0 from its base. 7 of 8 faults red. What is owed is with the lane, by message. Not run by me: the full suite; the lane's is awaited |
| The same, second cut: `KEPT-AFTER-A-SIGN-OUT` `4610728d…`, on `261cd45ad920`: tree `c4910b4769e4` (2 January) | **TAKE**, in place of the first cut. What a shared device keeps after a sign-out. All four changes owed are made, each seen here. The lane's real-browser journey passes whole, 34 checks; 647 near tests pass; no test name lost, 4 added; lint 0, ledger 0 from its base; 8 of 8 new faults red. Not run by me: the full suite; the lane's is awaited, and the patch goes in only when it is green |
| The two joined with reading a wave, 1 to 4 (`2a9c3337f8f7`, `adbb1e6d6628`, `35609e41d2e0`, `5f5e96df2afc`), end tree `055cc402e700` | **TAKE, switches off** | Nothing owed. No full suite on this tree yet. |
| The two joined, third cut (`ab6c52f641a0`, `e1fefba53e56`), end tree `c1e41449b1b6` | **TAKE, switches off** | Only a line number in the ledger differs, beside the new patches under it. |
| Brackets hint, third cut (`e87e82feb6d8`), tree `8fe34b842d23`, held for its words | **TAKE** once the words are agreed | Silent for `1+2n` too. |
| Unfinished answer, recut (7 `acdbe6014dbb`, 8 `0e4ab19534c5`), end tree `ad3237045ec0` | **TAKE, switch off** | Done as asked. It still meets ROW-556 at one line, as its README says. |
| The two joined, recut (`650430515d2e`, `62d040ec5ea1`), end tree `87d184381ba2` | **TAKE, switches off** | Done as asked. The course set's full suite is in: nothing new fails. |
| Brackets hint, recut (`2b27cb036cb4`), tree `368e747e4113`, still held for its words | **TAKE** once the words are agreed | Nothing owed. No switch: students see it as soon as it is live. |
| PLANE-SPACE-11-STUDENT-WORK-OWED (`ae5999a7e881`), after 9 and 10, end tree `493d82bfd38b` | **TAKE, switch off** | Both things owed on patch 9 are done. Nothing owed. |
| Course patches 27 and 28 (`b2919cf62300`, `902580e13dcd`), end tree `e23dd5a43c11` | **TAKE, switch off** | A teacher's note and the ledger count. No marking. |
| Brackets hint (`fb6cb25665f0`), held for its words | Asked, not a verdict | One case where the sentence is untrue: the student did type brackets, in the wrong place. |
| "An unfinished answer uses no try", second cut (eight patches) on `c24eba13a39c`, end tree `bb179f00e9a9` | **TAKE WITH CHANGES, switch off** | One test is red at its own end tree: patch 7 rewrote a line that a Number Line test quotes. The code is right; the test must follow. |
| The 26 Geometry and Precalculus patches as one set on `c24eba13a39c`, end tree `d4becc873069` | **TAKE, switch off** | The marking is the marking already audited. Nothing owed. The lane's full suite, on the set that now holds them (`f0bcf58f901a`), is in: nothing new fails. |
| The two joined, end tree `d8f19738fc33` | **TAKE WITH CHANGES, switches off** | One test owed, on an empty piece. It carries the red test above until that is mended. |
| PLANE-SPACE-9-STUDENT-WORK (`086d56e75eda`) on `4be36a3b6949`, end tree `2c8b61c475ac` | **TAKE, switch off** | Two small things are owed before Plane Space goes on. |
| 11, a typed fraction in Grab the Graph (`8fbb24a81d06`), after the eight, end tree `db3c179490ac` | **TAKE** | Nothing owed. The switch stays off. |
| An unfinished answer uses no try, six patches on `c24eba13a39c`, end tree `82f7d707b07c`: 1, 2, 4 and the server half of 5 | **TAKE, switch off**, on the lane's full runs | Three things are owed before the switch goes on. 2 waits for the owner's word on one sentence. The screens are audit eight's. |
| The after-release set, second cut, patches 1 to 10 on `6d31bab28`, with 7 cut once more; with the second count `721a35f35e53` | **TAKE**, all ten and both counts, on a clean full run | 7 is `416f70ba4b1d`, 7b `2b52a944bee1`, 10 is new, `b7e6e30b49d9`. The other sums are the ones already read. |
| TEST-SERVER-MARKED-ONLY `409363907d54`, WRITE-IT-AS-A-ROOT `790ba1a5eabb`, CORRECTIONS-ON-HOLD `7c5d602c6450`, on `5e8730b0c765` | **TAKE**, all three, on the lane's full run | The second and third still need the owner's yes. The first and second are the site, the third is Functions. |
| The after-release set, patches 1 to 9 on `4be36a3b6`, end tree `547d670380e0` | Replaced by the second cut above | One line to follow for the inverse lab. The owner's yes for every one but row 324. Functions with or before Hosting. |
| The two read-only counts, end tree `009c33c0a853` | **TAKE** | Same code as the cuts already read. The app loads neither. |
| The maintenance hold, second reading, `335b76324f7f` on `main` `87c8d9fbd69a` | **TAKE** | All three points fixed. Nothing owed. The lane reports its long runs clean: platform suite 24,997 passed, 2 skipped as before; `tests/integration` 871; `build:firebase`. I did not run those. CI is still to run. |
| The maintenance hold, `0e616ccf6` on `main` `87c8d9fbd69a` | **TAKE WITH CHANGES** | Safe to land switched off. Two faults in the closed screen before `SHOW_MAINTENANCE` goes on, one gap for Tests before `holdWhileClosed` goes on. |
| Design: closing MathMaster for maintenance, `40540bbb887f` (no code) | **TAKE** as the basis to build the hold | Eight points for the design before code; two owner questions to reword, one to add. |
| District: readiness line 6, an account with no label and no record, `193d1ffe5967` on `3e95be0f4b3d` (tree `8fe81678a998`) | **TAKE** | Nothing owed. For before the rules' switch goes on; see how to find the accounts it counts. |
| District: a label settles a student with no teacher or no class, on the rules join, `4fa7e0c1b388` on `2559bd02e2ea` (tree `2301068be7b0`) | **TAKE** the code; one ledger file depends on when it lands | In R2's own pull request: as it is. After R2 is on main: six ledger entries back, two out. |
| District: a label settles a student with no teacher or no class, remade, `6769bba802f8` on `4e2e566c76c4` (tree `166a728a6301`) | **TAKE** | All that was owed is in. For after R2, and before the demo district's record. |
| Classroom: no automatic zero after a Recovery only, second version, `85d33365f601` (tree `a48374eb72d5`) on `7205e19b49f0` with `a9d3c04de6ac` | **TAKE** | All three changes made. Nothing owed. |
| Classroom: no automatic zero after a Recovery only, `b47446f37f02` (tree `0150719a8f46`) on `7205e19b49f0` with `a9d3c04de6ac` | **TAKE WITH CHANGES** | The rule works in Classroom, TEAMS and Grade Export. A Recovery held for the teacher is not covered. |
| District R2 joined to main, second cut, `81b6da6fcdaa` (tree `e427746b67db`) on `7205e19b49f0` | **TAKE** | All four changes are made and the four cases work. The moment a second district becomes active holds. One small test to add, not a condition. |
| District R2 joined to main, `5ae623dc732d` (tree `912d9c053879`) on `7205e19b49f0` | **CHANGES** | Lessons with no label work through every stage. Four everyday cases that work on main do not work with R2 on: see below. |
| Case review, third version, `7fe3b150108e` (tree `382172bd6498`) on `7205e19b49f0` | **TAKE** | Both red tests answered. 663 pass, 0 fail; list-query rules 12/12; ledger 0; lint 0. |
| Case review: a reason for a later last day only when one is on record, `c19229dbc880…` on `7205e19b49f0` | **CHANGES**. The rule is right; two existing checks go red and the switch ledger has 32 hunks with no box |
| A completed Recovery counts with no other answer, `a9d3c04de6ac…` on `7205e19b49f0` | **TAKE**. Site and functions go out together |
| The one-off for the 27 left-behind sign-in accounts, `8362db3fe8e2…`, and its prompt `d0d96869ee7e…`, at `e52901e61bb3` | **TAKE**, once somebody other than me has read the fixes, which I wrote |
| District R1 joined to main `f92c3c2183ee`: commit `b7b9d8177`, tree `3e2cb4993522` | **TAKE**. Both changes owed at `781c75a3a977` are made; five tests mended since |
| #1016, the joining only, head `331d9694e526`, tree `2a67e105fa8f`, on main `2b184350aae7` | **TAKE**. Each part is the audited change and nothing more |
| TESTS-REACH-OUT `6cfef640d6f7…` (student view frame lane), tests only, on main `e079f93ece87` | **TAKE**. Two test files no longer ask the live project, and prove as much as before |
| EXACT-ENDS `9f9ef8081877…` (built-in AI lane), on #1013 `6a770f227557` | **TAKE**. Inside #1013 nothing is owed; as its own pull request after #1013, its ledger records are written again |
| Grades 6 to 8 on the place 7 series (`grades-6-8-series/` at `dd6ef7524`), patches 2 to 8 | **TAKE**, joins right, end tree `b6e4326dda71`. As a pull request after the nine: ready on my side. In one pull request with the nine: one ledger record owed. Patch 1 (row 641) is not my reading |
| Grades 6 to 8, recut on main `6542e0864`: GRADES-6-8-1, 2, 3, 5, 6, 7, 8 | **TAKE**, all seven (keys, bank and server). If it lands beside the place 7 series, the second to land owes the join below |
| Place 7 as one series of nine, on `3ddc815015ae` (#1013): patches 1, 2, 7, 8, 9 | **TAKE**, all five. Patch 1 recut as `dc9577adc316…` with the two owed lines in; end tree `e4590f66af88` |
| Place 7, third part, on main `ec2d0ec5700a`: BLANK-ATTEMPTS-COUNT `659c7c9a2fa4…` and TEST-BLANK-IS-UNANSWERED `7842505fe682…` | **TAKE**, both, switch off. The lane reports the owner's yes (Q529). Running the count on real data and turning the switch on are two more yeses |
| Place 7, second part, on main `bbd2fce5a9fd`. **A:** the eight small-values patches and their two follow-ups. **B:** BLANK-SUBMIT `7afba651e75f…`, GREYED-SUBMIT `14ba8be29d31…` | **TAKE**, both. The lane reports the owner's yes (Q522 to Q524). Functions with or before Hosting |
| Place 7: HOME-WITHOUT-GRADERS, the five graders, ROW-BRIDGE, and ROW-SEQUENCE cut again as `29e80218547e…`, on main `d2dd8fd1da66` | **TAKE**, all eight as one pull request |
| PR-8-9-13-TOGETHER `bc418f835de5…`, on the firm base, tree `49c62cde347c` | **TAKE**, final: PR-8, PR-9 and PR-13. The lane's full run is clean: 23,278 tests, 0 fail, 2 skipped. Replaces the separate cuts. Publishing the question banks is a separate yes from the owner |
| PR-8-NUMBERS-AND-BOXES, cut again `542569f43db1…`, on PR-1 to PR-7 and tool-sample 14 | **TAKE**, final: the lane's full run on tree `e33dc0bee` is clean, 22,698 tests, 0 fail. I built it. One line of one test differs from `478eb597102b…`: it reads the example where patch 14 puts it |
| ANSWER-CHECK-7, second cut `b09e8cd31b83…`, after ANSWER-CHECK-6 | **TAKE**, final: the lane's full run is clean, 22,219 tests, 0 fail. Nothing loads it. Replaces `18d1d22a5c78…` |
| HELD-OWN-NUMBERS-KEEP-THE-ANSWER `8e74bf19423f…` (Chromebook day), on main `0d0883f23` | **TAKE THIS ONE** for rows 499 and 526, with the test files and workflow line of `95d7958ae83c…` on top, once its own browser test runs in CI and a full run is clean. The site only |
| step-keeps-the-cursor `f049628af943…` (row 522; audit three's TAKE, the integrator's choice) | It mends Step Algebra after a first move too. With STEP-CURSOR-platform-test `ba020190cc8a…`, the test file I ran, tree `4da9ccc50be4`: **TAKE**, final. The lane's full run is clean, 22,328 tests, 0 fail |
| SUBMIT-STAYS-READY, second cut `95d7958ae83c…` (polish fixes) | **DO NOT LAND its engine code.** I take back my TAKE: it leaves the fault in place where a class has more students than the question has versions. Keep its tests. The lane has withdrawn it |
| SUBMIT-STAYS-READY-TESTS `7dbafcfd0c78…`, on `8e74bf19423f…` | The same tests and workflow line I ran before, as a patch of their own: the tree on `0d0883f23` is the one I tested, `481de0ada3df`. The lane's `141f4b69b572` is on main `dc8f618d2`. The row 522 fix goes on top without a clash: ledger 0, tree `4df193c4536f`. On that tree the browser checks of both pass: 44 for Submit, `ownNumbersKeepAnswer.mjs`, and 102 for the steps |
| CORRECTIONS-ON-HOLD, second cut `e83572956a59…`, on SECURE-TEST-ON-HOLD | **TAKE**, and the lane's full run on tree `ae21f48092f3`, which I built myself from the files I audited, is clean: 22,350 tests, 0 fail. Its emulator suites are clean too: **final**. Live on deploy: Functions. Do not land `abad7c4cc585…` |
| TEST-QUESTIONS-APART `e7dbce99d0fd…`, on main `c9734b4b6bbe` | **TAKE**, final: audit four says TAKE, and the full run and emulator suites on `ae21f48092f3` are clean. Functions and Hosting |
| WHOLE-SKILL-IS-READ `45d95535e1ae…`, on TEST-QUESTIONS-APART | **TAKE**, final: the lane's full run with it is clean, 22,233 tests, 0 fail |
| TEST-QUESTIONS-APART-2 `5c08ac70d695…`, -3 `c9351909dc35…`, -4 `d310dfc2e439…`, on #957, tree `65a372ddbb53` | **TAKE**, final: the lane's full run on that tree is clean, 22,333 tests, 0 fail, and so are its emulator suites. What was owed is done. On main `6cfea1a5890e` with #957: tree `acbbdb097690`. Replaces `87cb15b3df38…`, `81a4cf9cc1ee…`, `2669dd00450c…`. Rules, Functions and Hosting |
| The same fourteen on main `5083a3cd6`, tree after them `f6f5cc79013d` | **TAKE**, all switches off, once the lane's full run on this main is clean. Thirteen are the same files. LESSON-LINKS `a269d473a61e…` replaces the older file: every added and removed line is the same. All fourteen trees match |
| The fourteen built-in AI patches, cut again on main `6cfea1a5890e`, last tree `43ef899d2094` (hashes below) | **TAKE**, final, all switches off. The lane's full run on that tree: 22,559 tests, 0 fail, 2 skipped; its emulator suites pass. Replaces the cut in the next row, which no longer applies |
| The built-in AI patches, cut again on main `c9734b4b6bbe`: PROVIDER-MOVE `4157d68aed2c…`, LESSON-LINKS `fdef4cad3873…`, INSTRUCTION-ALARMS `c225d5b8baaf…`, TEST-NETWORK-GUARD `41b00d6fba4f…`, AUTHORING-CARDS `cb3e79a5939a…`, CARDS-CORRECTIONS `7269a04fb00b…`, ANSWER-CHECK `36e6f060bb98…`, -2 `9b779db8a8f8…`, CARDS-PREDICT `6640ff3b04c8…`, ANSWER-CHECK-3 `fb0ec6167b54…`; -4 to -7 are the same files | My earlier verdict on each **carries over**: the full run of all fourteen, on tree `ae21f48092f3`, is clean (22,350 tests, 0 fail), and so are its emulator suites: **final**. Off, or loaded by nothing |
| PRECALCULUS-E3-ENDINGS `b4b601e85956…`, on GEOMETRY-A8 | **TAKE** for the marking. Behind NEW_COURSES, off |
| PRECALCULUS-F-UNIT-CIRCLE `4a36f4319b94…`, on COURSES-FIRST-LOAD | **TAKE** for the marking. One test owed. Behind NEW_COURSES, off |
| ANSWER-CHECK-4 `389911bbe194…` and ANSWER-CHECK-5 `5f292d839bd7…`, after ANSWER-CHECK-3 | **TAKE** both, final: the lane's full run is clean, 22,206 tests, 0 fail, with all thirteen AI patches. Nothing loads them. The worked example is closed in 5. A screen that shows "checked" must say that the hints still need reading |
| CARDS-PREDICT `70076406cdfa…` | **TAKE**, switch off |
| CARDS-CORRECTIONS `e8d9de5d46ad…` | **TAKE**, switch off. One action to add to its list of faults before the switch goes on |
| CONTENT-FIXES-3-WORDING, recut `e6867112f622…`, and 5-TAGS, recut `9f0936baad55…` | **TAKE** for the keys, final: the lane reports a clean full run (22,290 pass, 0 fail, 2 skipped). **My TAKE on the earlier cut of 3-WORDING was wrong:** it broke a key. Do not use `fcf3825ec402…` |
| CONTENT-FIXES-2-EXAM `55da3012f078…` and CONTENT-FIXES-3-TO-5-EXAM, recut `d12a05502937…` | **TAKE**, final for the keys: the lane's full run is clean (22,460 tests, 0 failed) |
| CONTENT-FIXES-6-OWN-POINT `e163e8e30a12…`, on 3-TO-5-EXAM | **TAKE**. It changes marks from the deploy on: a point that is asked for and not placed now costs marks |
| CONTENT-FIXES-7-AXIS-STEPS `7636f45679b1…`, on patch 6 | **TAKE**. The test it owed is in patch 14 |
| CONTENT-FIXES-14-TOOL-TESTS `5fd4ec307bad…`, on patch 13, tests only | **TAKE**, final, as part of PR-6-TOOLS: the lane's runs on tree `d319e6020` are clean, 22,622 tests, 0 fail, and 1,654 in its other suites, the emulator ones included |
| CONTENT-FIXES-15-MARKED-POINT `b17f68882a36…`, on patch 14 | **TAKE**, final, as part of PR-6-TOOLS, on the same runs. It changes marks from the deploy on |
| CONTENT-FIXES-8-ROW-ORDER `15c990d873d0…`, on patch 7 | **TAKE** |
| CONTENT-FIXES-12-NUMBERS `805410aeafb7…`, the one replaced option only | **TAKE** for that option |
| IMPORT-KEEPS-EVERY-NUMBER `f56dbc08b00d…`, on main `3c11bfcef` | **TAKE**. Not covered, and already on main: a line's slope or intercept typed as a fraction is lost at import |
| GEOMETRY-B-PROOF-BUILDER `0db07ae4ef65…`, on GEOMETRY-A2 | **TAKE**, switch off. One thing owed before the switch goes on: a blank row makes the message name the wrong line |
| CONTENT-FIXES-2-COURSE `70b131577ec0…`, answer keys | **TAKE**. Its note lists one change that is not in the patch |
| CONTENT-FIXES-5-TAGS `8adae35af667…`, CONTENT-FIXES-3-WORDING `fcf3825ec402…` | Replaced by the recuts above |
| SYSTEMS-3X3-LESSON-TEST `f93f0a3a6134…` | **TAKE**. Test file only |
| HONORS-BUILDER-OFF | **TAKE**; full run clean |
| GRADER-FUNCTION-NAME-FORMS | **TAKE**; full run clean |
| GRADER-READER-KNOWS-FUNCTIONS and its TESTS | Replaced by the next row. **My TAKE was wrong:** I did not try a function's name in capitals |
| GRADER-LOG-AFTER-A-LETTER `a7d309a4fd0a…` with GRADER-READER-KNOWS-FUNCTIONS-THREE `8148db23a22a…` (row 40), on main `498674247` | **TAKE**, final, the two together. The lane's full run is clean: 22,581 tests, 0 fail, 2 skipped. Replaces the second cut, `f6670ba30c2e…`, which I refused. It takes marks away on purpose |
| GRADER-POWER-BASE-IS-ONE-NUMBER `3b0aaf0e4ec6…` (row 573), on row 40's pair | **TAKE**, final; the lane's full run is clean. Owner's yes. Watch the first load beside BLANK-SUBMIT |
| The lighter Home and the grading fixes, cut for main after polish set A (on tree `c8c7f3daa0b0`), in this order: HOME-WITHOUT-GRADERS `ebf1e2e8f89b…`, GRADER-LOG-AFTER-A-LETTER `e20cf65d668a…`, GRADER-READER-KNOWS-FUNCTIONS-THREE `9cdbce19e66a…`, GRADER-POWER-BASE-IS-ONE-NUMBER `db0c7f2e1313…`, GRADER-NEGATIVE-IN-BRACKETS `9e5a4c143b85…` | **TAKE**, all five, final: the lane's full run on `65603fd420c9` is clean (23,300 tests, 0 fail, 2 skipped). Land these and no earlier cut. The first has the owner's yes (Q468); the other four change marks and need it |
| GRADER-FUNCTION-POWERS-IN-FRACTIONS `4beb2bc82b43…`; for main after polish set A `65c6189401e8…`, on the five above | **TAKE**, final; the lane's full run on `efd470a35608` is clean, and only two test lines came after it. Owner's yes: it changes marks |
| HOME-WITHOUT-GRADERS `1048ef8f899b…`, on main `df50a21a8` | **TAKE**, final; the lane's full run is clean. **The owner said yes on 24 December (Q468).** On main `8397800f1` (#988) it goes on without a clash, tree `ed8b0893fa1d`. Lands before rows 40 and 573, the bracket fix and BLANK-SUBMIT. Hosting and Functions |
| GRADER-NEGATIVE-IN-BRACKETS, third cut `9cfe75a4de13…`, on row 573 | **TAKE**, final. The change I asked for is in, with its tests; the lane's full run is clean. Owner's yes; after HOME-WITHOUT-GRADERS. One ledger record to join on main `45f9341d7`. Replaces `1b93d1d38c5f…` and `b07a39ace061…` |
| GRADES-6-8-1-first-batch, recut `73b72c77764e…` | **TAKE**; full run clean |
| GRADES-6-8-2-data-displays, server half, recut `8583b5fcb494…` | **TAKE**; full run clean |
| GRADES-6-8-3-place-a-point, server half, recut `7798778fda40…` | **TAKE**; full run clean |
| PROVIDER-MOVE, fourth cut `a6dcc6c6edbc…` | **TAKE**; full run clean. The owner should read the new wording on Anthropic |
| LESSON-LINKS, recut `ef30aef980a4…` | **TAKE** |
| INSTRUCTION-ALARMS, TEST-NETWORK-GUARD | **TAKE** |
| GEOMETRY-A-SHAPES-ON-THE-PLANE, server grader | **TAKE** with GEOMETRY-A-TESTS `12dd004d4d3d…`; full run clean. One thing owed before its switch goes on, see GEOMETRY-A2 |
| GEOMETRY-A2-ISSUED-AND-STANDARDS `ec2dcc41375c…` | **TAKE**, switch off. The same thing owed before the switch goes on |
| SYSTEMS-3X3-LESSON `968f4b89dca5…`, keys only | **TAKE**. The words are with audit eight |
| GRAB-THE-GRAPH `b5f1e00a8a3e…`, with patches 2 `35f2d278e973…` and 3 `2350efb2d4fc…`, grading half | **TAKE**, switch off; full run clean. The one thing owed is in patch 3. The screen is with audit eleven |
| AUTHORING-CARDS `4fa4932d6b61…`, on main `3c11bfcef` with the five AI patches | **TAKE**, switch off; full run clean. Four things owed before the switch goes on |
| GRADES-6-8-5-circle-graphs, fourth cut `b8d54e3ab7b5…`, on Grades 6–8 patches 1 to 3 | **TAKE** for the keys and the server half, switch off. Both things I raised are in |
| GRADES-6-8-4-shapes-8-10C-drafts, second cut `a353d51bc672…`, on GEOMETRY-A2 | **TAKE**. Drafts only: no student can get one. All three notes on the first cut are in |
| PLANE-SPACE-1-SWITCH `ac8ac5406d41…`, grading half | **TAKE**, switch off. Nothing owed. |
| TOOL-SAMPLE-NEVER-GRADED, final cut `ffb0148502af`, patch `ba00b6810b10…` | **TAKE**, switch off; full run clean. The gap I asked for is closed |
| TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE `2e0be22b9f93…` | **TAKE**; owner's yes, students see it. Full run clean |
| The four empty-answer patches, cut for the end of the landing order (on tree `c8c7f3daa0b0`): BLANK-SUBMIT-SPENDS-NO-TRY `107da5381af0…`, GREYED-SUBMIT-IS-REACHABLE `ae11036766a5…`, BLANK-ATTEMPTS-COUNT `11bb3b223695…`, TEST-BLANK-IS-UNANSWERED `7608ca8cb605…` | **TAKE**, all four, final. Land these and no earlier cut. Owner's yes for the first two, students see them; Functions first. GREYED and ROW-556 meet in one file (below) |
| BLANK-SUBMIT-SPENDS-NO-TRY, joined with late answers `809756063734…`, on main `df50a21a8` | TAKE, replaced by `107da5381af0…` |
| BLANK-SUBMIT-SPENDS-NO-TRY, cut again on main `425eed29f0d1…`, alone | **TAKE**. Replaces `c4c01f4a84a8…`; the fixture is inside it. The lane's full run is clean. It and #958 clash in three app files: that join needs its own check. Owner's yes, students see it |
| BLANK-SUBMIT-SPENDS-NO-TRY, recut `c4c01f4a84a8…`, on GEOMETRY-A and TOOL-FEEDBACK | **TAKE**. All three tests I asked for are in. Final: my full run is clean (22,139 tests, 22,137 pass, 0 fail, 2 skipped). TEST-REGRADE-BLANK-FIXTURE must land with it. Owner's yes, students see it |
| BLANK-ATTEMPTS-COUNT `0a49a322739b…`, TEST-BLANK-IS-UNANSWERED `7de843fded3c…`, cut again | **TAKE**, final, after the one above; both were in my clean full run |
| IMPORT-KEEPS-EVERY-NUMBER | Not cut yet |
| Content fixes that change marking (`5631867f97b1`, `6be120570aec`) | Audit six has them |

## Workflow files, a standing check from 23 December

For every patch that changes `.github/workflows`: read each changed file with a YAML parser, and check that no job is gone against the file it started from. A step name with a colon and a space in it stops the whole file from loading.

Done for every patch I hold: ten changed files, all read, no job lost. The same over my 110 trees against `main`.

## Polish notes

- **Function Operations Lab, "Excluded x-value(s)", on main:** only plain numbers are read. `x = 2`, `x ≠ 2` and "2 and -2" are marked wrong where `2`, or `2, -2`, is right. ROW-555 mends fractions, not these. Read a leading "x =" or "x ≠" and the word "and", and tell the student when an entry could not be read.
- **Watched re-check:** the student's prompt has no way out until an answer is sent or the teacher records a result, so an answer they cannot give keeps them from their other work until the bell. A re-check with no result stays on the student's document with the typed answer. The new teacher of a student who moves that day reads the old teacher's note, and the old teacher can still read the records they wrote, as with every support record. The line the teacher reads as "The student typed" is sent by the student's device apart from the answer that is checked.
- **Reading a piecewise graph:** "(−∞, 2) or (2, ∞)", "x > 2", "−oo", "{−3, 1}" for zeros and "no maximum" are not read; the student is told how to write it and is not marked wrong.
- **Reading an arcsine graph:** a range typed as [-1.57, 1.57] is wrong, and the student is told only "Check: Range". The words by the boxes could say to write π and not a decimal. Done in 47.
- **Reading a wave:** "1 1/2 π", "½π" and "2π units" are not read, so the student is asked to write one number. No try is lost once the unfinished rule is on. "1 1/2 π" could be read.
- **View Student Work with Plane Space on:** every opening asks the server once more, whatever the question. The Gradebook knows the question's type, so it could ask only for a Plane Space one. Also, the dialog's heading still says "Student Scratchpad", and `planeSpaceStudentWorkFacts.js` names its test under `tests/tools`; it is in `tests/platform`.
- **`districtWrappedTestCycle.test.mjs` needs more than 2 GB of memory** (30 December). With a 2 GB limit it stops with "heap out of memory" and no test runs; with 3 GB all 6 pass. It is on `main` too. A machine with a small default limit will show it as a failed test.
- District R2: no test goes red when a reserved class id ("__x__") is read as an ordinary one (`isDocumentPath`).
- District R2: a student already signed in keeps an unlabelled sign-in until they sign in again or the claims backfill runs. Only student goals need the label, and they are off.
- **`functions-path-admin/lib/releaseService.js:48`** adds to `adminAuditLog` with no district label. Older than `d9b7ad8b57e4`; the stamping test does not read that folder.
- **`scripts/lib/ciAreas.mjs` after #1016:** `newStudentViewHarness.mjs` is listed twice in one area (lines 317 and 329). Harmless.
- **`blankSubmitSpendsNoTry.test.mjs`:** it asks that each tool has a closed Submit on some screen, not on every mode's screen. A mode whose button has plain words (I tried `Check` on Place a Point) stays green. Nothing in the series does this today.
- **On main:** six tools use up a try when one box is empty and the rest are filled: composition, inverse, function investigation, transformations, own point in inequalities, function builder. The page tells the relationship model and the graphed system apart already. No lane has it.

- **On main, marking:** `exponentialLogBridge` takes a decimal within 0.01 of the value, however small the value. For 5⁻³ (0.008) `0`, `0.01` and even `-0.001` are marked right. I found no question in the lesson files with an exponent below 0. The tool-sample lane has it, with my table and a suggested rule: within 0.01 or 5% of the value, whichever is smaller. Ten other tool markers name a fixed 0.01 or a tolerance; I have not tried them on small values.

- **Set rules as a key in an assignment:** for the key `{x|x>1}` a boxes question refuses what the answer box writes for it. My Math Path marks it right, because its fields say `setBuilder`. I found no such key in the lesson files, so it matters only for a question a teacher makes.

- **On main, marking:** in the polynomial workshop's `division` view, `3/2, -1/4` for the quotient is marked wrong and `1.5, -0.25` right, for (3x² + x + 1) ÷ (2x + 1); the remainder box is the same. Its lists are read with `Number()`. Found by the built-in AI lane; I ran it on `5083a3cd6`. I found no question in the lesson files that uses this view. ROW-554 mends it.

- **On main, marking:** a key with bars over a number, such as `|x-3|/2` or `y=|x|/2`, does not take the fraction the answer box makes, so a right answer is marked wrong. `(x-3)/2` is fine, and so is the key `(|x-3|)/2`. `|x|*|y|` does not take |x||y|. No key in the question files has either shape; a teacher's own can.

- **On main:** a sum inside absolute value bars, typed with spaces, is marked wrong. `y = 2|x - 3| + 4` closes the bars after the x. Without spaces it is right. The answers in our question files that I found have one term in the bars, which types correctly.

- Typing a set, on main and with ROW-533-534: spaces round a slash are still wrong, `{-1 / 2, 3 / 4}`. A sum in brackets inside braces, such as `{(1 + sqrt(5))/2, (1 - sqrt(5))/2}`, is mended by the second cut.

- The Unit Circle writes the four quarter turns around the circle by default. Asked to turn to π/2, π or 3π/2, a student can read the answer there. Pre-Flight refuses that for the full set of labels; it could for these too.

Raised only; none of these holds a patch unless its row says so.

| Screen | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| A Live Challenge page left open over the release (after BLANK-SUBMIT) | After an empty answer: "Nothing was entered", with the answer still locked until the next retry, then "That round has closed" | Two messages that do not agree | A student on the older page; read from the code, not tried |
| A tool question that is already right as it opens (after BLANK-SUBMIT), such as "rewrite in factored form" given y = 15(x − 3), or solve x = 5 | "Submit — enter an answer first" until they take a step, though the server would mark it right | The student has nothing to do and is told to do something. Before, one press gave full credit | A student on a badly written question. I made these by hand and did not find one in use |
| A tool question without its numbers, switch off (after TOOL-SAMPLE-NEVER-GRADED) | "Opening Work View…" until one setting is read, up to 4 seconds on a bad connection, then the tool's example as today | A wait that changes nothing for the student while the switch is off | A student on such a question |
- My Math Path number boxes: "84 dollars" is refused where "$84" and "84" are right, though the explanation itself reads "84 dollars". Not new with the money questions.

## The gates shared by the seven patches below

- Every patch file matches its stated sha256, and applies on its stated base to its stated tree. The five AI patches together give `e1ca0c98b0ec` on `53cb8403cfd7`, as their README says.
- **All seven also apply together on today's main, `4d3a1e29f`,** in this order: GRADER-FUNCTION-NAME-FORMS, HONORS-BUILDER-OFF, PROVIDER-MOVE, LESSON-LINKS, INSTRUCTION-ALARMS, TEST-NETWORK-GUARD, GRADES-6-8-1. Tree `6d7b91ca8c2c`.
- On that tree: ledger 0, lint 0, build 0, `release:path:verify` 0. First load within baseline (sign-in 133.7 KB, student home 692.0 KB, teacher home 803.1 KB).
- Emulator suites on that tree: `lesson-import` 6 of 6, `callable-boundaries` 101 of 101. `callable-isolation` 5 of 5.
- **Four of these were read before their lane had finished its gates:** PROVIDER-MOVE, LESSON-LINKS, INSTRUCTION-ALARMS and TEST-NETWORK-GUARD. The lane asked for them to wait, and I read that after auditing them. Their verdicts hold only for the sha256 given here; a new cut is read again.
- The lanes report their own full runs clean on `d542afea7b2f` for HONORS-BUILDER-OFF (22,085 passed, 2 skipped) and GRADER-FUNCTION-NAME-FORMS (22,086 passed, 2 skipped).
- **Full platform suite, HONORS-BUILDER-OFF and GRADER-FUNCTION-NAME-FORMS on `53cb8403cfd7`:** 22,094 tests, 22,092 passed, 0 failed, 2 skipped; exit 0.
- **Second full platform suite, the ten patches then current, on `4d3a1e29f`** (tree `7c4a4dac8f06`; these seven with the two recuts, GRADER-READER-KNOWS-FUNCTIONS, and grades 6 to 8 patches 2 and 3): 22,250 tests, 22,243 passed, **5 failed**, 2 skipped; exit 1. No conflict, ledger 0, lint 0. The emulator suites above ran before the two recuts.

| Older test that fails | Patch | Why |
| --- | --- | --- |
| `outboundServices`: every outside address belongs to a named service | PROVIDER-MOVE | `api.anthropic.com` is not in the list of companies the platform talks to |
| `specialCaseEquationPreflight`: no item in the repository's lessons is one | GRADES-6-8-1 | It asks for at least 40 Step Algebra questions in the repository; there are now 38 |
| `workViewHelpAndMethod`: R-10 | GRADES-6-8-1 | It reads the source for the snapping note, which moved into `snapNote`; what a student sees is unchanged outside story questions |
| `forcedColorsStylesheet`: every drawing is named | GRADES-6-8-2 | The data display's drawing does not say how it looks under a contrast theme. A real gap |
| `toolDraftRestoreSweep`: every kept field is drawn by a scene | GRADES-6-8-3 | The placed point has no scene, so nothing checks that it comes back after a reload |

  All five pass on `53cb8403cfd7` and fail again with only that lane's patches applied.

**After the recuts of 22 December, 19:00.** Four of the five now pass. I read every line that changed.

- **PROVIDER-MOVE `a6dcc6c6edbc…`:** only the list of companies and the page `docs/commercial/subprocessors-and-data-flows.md` changed. The page says Anthropic is built, switched off by two locks and sent nothing, and what would be sent if it were on. That agrees with what I traced in the code. Raised: the page still calls Google Gemini in use for the Honors repair; once HONORS-BUILDER-OFF is released, it is not.
- **GRADES-6-8-1 `73b72c77764e…`:** the old question `subtract-equation` is exactly main's again. The new question `ticket-coupon` is the one I audited, with a new name.
- **GRADES-6-8-2 `8583b5fcb494…`:** names on the drawing's parts, for contrast themes. No grading changed.
- **GRADES-6-8-3 `7798778fda40…`:** tests only since the cut I audited. The placed points are now shown to come back after a reload. It also holds a check patch 1 needed: that a graded question's graph never says how closely points snap. Patch 1 had moved that note out of an older test's sight; breaking it on purpose stayed green, and now goes red.
- The ten patches as they stand now apply on the newest main, `32a5b9bb4`, with no conflict: tree `c5d8dc5e4f79`, with GRADER-READER-KNOWS-FUNCTIONS-TESTS added; ledger 0, lint 0. **Full platform suite there: 22,267 tests, 22,265 passed, 0 failed, 2 skipped; exit 0.** That run settles the five verdicts above that waited for one.
- **With the lanes still to be cut** (grades 6 to 8 patches 2 and 3, tool samples at `f40ac9822`, blank submit at `b369e071d`): the code merges. The only conflicts are in seven switch ledger record files, where both sides add rows; keep both. 178 tests in six of their test files pass on the merged tree.

## HONORS-BUILDER-OFF (sha256 `45ff731ac6a2…`): TAKE

- **Off is the change,** so it needs the owner's own yes to merge and another to release. The button becomes a sentence, and the server refuses with "Building Honors depth with MathMaster AI is turned off. Nothing was sent." A page left open over the release gets that same sentence.
- The server checks, in order: the district's AI setting, "pause all AI", this switch, the budget, the daily limit. Only an exact `true` turns the builder on, and a setting that cannot be read is off. Every request is settled, whether it works or fails.
- No key is logged, and no provider is called in a test. The prompt is the lesson request a teacher's page builds.
- **Planted faults:** 13. 9 red. 2 change nothing that can be seen. 2 green, and worth a small test each: the amount held for a request can be halved, and a district with no budget can be refused instead of only counted.
- Raised: a request that times out is settled to nothing, though the provider may still bill it.

## GRADER-FUNCTION-NAME-FORMS (sha256 `42347b479f0d…`): TAKE

- **No wrong answer became right.** 110 cases by hand; then 240,000 random pairs, of which about 77,980 became right and none of those differ as numbers; then 120,000 pairs with functions the grader knows nothing about, 39,378 newly right and none that differ. No right answer was lost.
- Oversized, deeply nested and broken input is refused at once. There is no switch, as the integrator asked.
- **Planted faults:** 12. 8 red. 4 green: two are harmless or change nothing, one lets a power be written twice (`\sin^2(x)^3`), and one lets the stand-in letter clash with a letter already in the answer. The patch is right on both; no test holds it.
- Raised, still refused as today: `\ln\frac32` for ln(3/2), `\sin 30^\circ` for sin(30°), the point `(\sin x,\cos x)`, and `x\ln x` for ln(x)x.
- Raised, already so on main: `\ln3x` is marked right for ln(3)x, and `\ln(2)3` for ln(23).

## Rows 533 to 556 on the join with #928: rebuilt

- **All trees are as the lane states:** #954's join on main with #928 `91a552ff0ea1`, then `50a18e5433fa`, `b4311a41ce45`, `9f7ce8b5dbf0`, `95d41c4af805`, `0138ecbd79cb`, `ff5e51244836`. 533-534, 546, 549, 554 and 555 are the files I read; the lane's full run on `0138ecbd79cb` is clean, so those verdicts are final.
- **ROW-556, recut `1983d2f0f7fa…`:** compared line by line with `a499653ec383…`. Only three ledger records differ, now added to files main already has. No code or test line changed. **The verdict stands**, final once its full run is clean. On the whole stack: 2,063 of 2,063 nearby tests, lint 0, ledger 0, build 0.
- **With rows 40 and 573 on top:** two places clash, `answerEquivalence.mjs` and its ledger record. In the code keep both sides: `sameAbsoluteValues`, then `numbersOfPowers`. Joined so, 2,282 of 2,282 nearby tests pass and cases that need both are marked right. The ledger record needs the lane's own recut.
- **First load, measured on that join:** a student's Home is 709,597 bytes and the limit is 709,627. **30 bytes are left**, before BLANK-SUBMIT's 1.6 KB. HOME-WITHOUT-GRADERS, or another saving, has to land before the last of these.
- **Not run by me:** the full suite, the emulator, the browser jobs. The lane says no browser job was run on `0138ecbd79cb` either.

## HOME-WITHOUT-GRADERS (sha256 `1048ef8f899b…`, on main `df50a21a8`, tree `c50b7f30ab4f`): TAKE

- **Size, my own builds:** a student's Home 707,027 to 672,369 bytes, 34,658 fewer; a teacher's 821,721 to 787,410; sign-in the same but for 52 bytes. With #954, #928, rows 533 to 556, 40 and 573 on it: 672,902 of 709,627, where the same stack without it had 30 bytes left.
- **The decision it changes.** The November build record says "The response checkpoint's grading imports stay", so that saving an answer never waits for a download. The code that saves is still on Home. I compared the two builds' lazy pieces: of 185, **none that was ready on Home now needs a download.** The marking code comes in the same request as the question screen, which was already a download. The owner should still say yes, because the words of the decision change.
- **Marks.** With the reader loaded, old code against new on 60,000 made-up questions with odd, missing and hostile keys and responses: 0 differences in whether the server can mark it, in the marks, in what counts as blank and in when a stage is finished.
- **The one difference is as the note says.** Before any question has loaded the reader, a key nobody can read counts as one the server can mark. No file in `functions/` outside the shared folder asks without the reader loaded. In the app, the asking is done with a question open.
- **Edited tests:** four read the grading files by name and now read the two new files as well. That is stricter than before, not looser.
- **Eight faults:** seven red. Green: cutting a saved answer at 200 characters instead of 2,000. That was untested before too. Raised, not owed.
- **Gates:** 2,338 of 2,338 nearby tests, lint 0, ledger 0, 129 of 129 in eight emulator files. No conflict with main `96734c77e` (tree `d12dd3c7edb0`), #954, #961 or #970. On the whole approved stack 2,627 of 2,627. BLANK-SUBMIT, the eighteen AI patches and the new courses' stack clash with main exactly as much as before.
- **Raised:** the size limit is left where it was, so there are now about 36 KB of room. Lower it once the queue has landed, or the saving will be used up unseen.
- **Not run by me:** the full suite (the lane's: 22,901 tests, 0 fail, 2 skipped), the browser jobs.

## GRADER-NEGATIVE-IN-BRACKETS, third cut (sha256 `9cfe75a4de13…`, on row 573, tree `506c9df9c183`): TAKE

- **What was owed is in.** A typed root with a long minus or a space in its bracket is right again, in both directions, and the two tests I asked for are there (`5-x*-2` for `5+2x`, and `∛` and `∜` with a kept bracket). All three of those faults are now red.
- **What changed since the second cut:** four patterns and one new step in the grader, and the tests. Nothing else.
- **My 255 aimed pairs from before:** seven differ from the second cut. Five are the roots that were owed. The other two are `x(−5)` for `x−5` and back, now wrong, as they already were with a plain minus.
- **`(−2)/(3+10)` and `cbrt(− 7)`**, which the lane broke on the way: right, as on main.
- **40,000 new random pairs with long minuses and spaces mixed in, and 15,000 plain.** In 13,552 of them the two sides are the same but for how the minus or the spaces are typed: **none of these is lost**, and 5 are refused where the base refuses 19 and the second cut 50. Against the base, 14 pairs of equal value are lost in a plain box; most are missing brackets that happen to give the same number, such as `1/2-1^{-1}` for `1/2(-1)^{-1}`.
- **Gained with a different value:** 366 against the base. The ones I read are again `f*(-3)` or `-3f` for `f(-3)`, as in the second cut.
- **Eight faults of mine on the new lines and the root step:** all red. Eleven inputs of a few hundred characters built to be slow: 2 ms at most.
- **Gates:** 2,315 of 2,315 nearby tests, lint 0. The lane's full run: 22,595 tests, 0 fail, 2 skipped.
- **Joining.** HOME-WITHOUT-GRADERS: no conflict, tree `1632cf1de37b`. Main `45f9341d7`: one ledger record. The stack with ROW-549: the clash rows 40 and 573 already have in `sameValueAsProducts`; keep the `sameAbsoluteValues` line.
- **Not run by me:** the full suite, the emulator.

## GRADER-NEGATIVE-IN-BRACKETS, second cut (sha256 `1b93d1d38c5f…`, on row 573, tree `edf57f48aaed`): TAKE WITH CHANGES

- **All three faults of the first cut are mended:** the two spellings of a root meet again in both directions, `-2^{-1}` is right for `(-2)^{-1}`, and `x is (-5)` for `x is -5`. The slips it is for still turn wrong.
- **Owed, one thing.** The root step looks for a kept bracket with a plain minus and no space (`BRACKETS_KEPT`). With the long minus, or a space after the minus, right answers still turn wrong:

| Key | Typed | Main | Patch |
|---|---|---|---|
| `sqrt((−3)^2+4^2)` | `\sqrt{(-3)^2+4^2}` | right | wrong |
| `\sqrt{(-3)^2+4^2}` | `sqrt((- 3)^2 + 4^2)` | right | wrong |

  A key pasted from a document carries the long minus. I found no saved key written so.
- **A gain worth having:** for the key `7+(n-1)(-3)`, `7-3(n-1)` is now right in a plain box, and `7+(n-1)-3` is now wrong. Main has both the other way about.
- **45,000 new pairs of mine, with roots, words, fractions and bars, plain box:** 3,954 lost. 2,741 have a different value, 51 the same and 1,162 I could not read. Of those last two kinds I looked by rule for the same text in another spelling: 41, **every one with a long minus or a space after the minus.**
- **Gained with a different value: 385.** The ones I looked at are all `f*(-3)` or `(-3)f` for `f(-3)`: a product where the key has a function's value. Raised, not owed.
- **Nothing else moved much:** 23,350 general answers with functions, 10 or 11 lost in each server box, all with a logarithm of a negative number among those I read. 56,594 typings of the saved word answers: none changed.
- **The 98 losses the lane lists:** read in full. None blocks it.
- **Eleven faults:** nine red. Green: the sign when a term with its own minus is taken away (`5-x*-2` is `5+2x`), and the index of `∛`. Please add a test for each with the change.
- **Gates:** 2,489 of 2,489 nearby tests, lint 0. With rows 40 and 573 on main `df50a21a8`: no conflict, tree `7fb61d3dba3a`, ledger 0, build 0, a student's Home 708,901 bytes of 709,627.
- **Not run by me:** the full suite (the lane's: 22,593 tests, 0 fail, 2 skipped), the emulator.

## GRADER-NEGATIVE-IN-BRACKETS (sha256 `b07a39ace061…`, on row 573, tree `b76a71e1b972`): first cut, not taken, replaced

- **What it is for, it does.** `-2^n` for `(-2)^n`, `x(-5)` for `x-5` and `-5^2-4(1)(-6)` for `(-5)^2-4(1)(-6)` turn wrong, as they should.
- **The fault: the same square root in two spellings.** Right on main and on the base, wrong with the patch, whichever of the two is the key:

| Key | Typed |
|---|---|
| `sqrt((-3)^2+4^2)` | `\sqrt{(-3)^2+4^2}` |
| `d=sqrt((-3)^2+4^2)` | `d=\sqrt{(-3)^2+4^2}` |
| `(-(-5)+sqrt((-5)^2-4(2)(-3)))/(2(2))` | the same as a fraction with a root sign |
| `sqrt((-2)^n)`, `3sqrt((-2)^4)` | the same with a root sign |

- **Why.** `sqrt( … )` is turned into the root sign only when no bracket stands inside it (`[^()]*`, line 456). The brackets round the negative used to be gone by then; now they stay. The distance formula and the quadratic formula are where a student would meet it.
- **No saved key I searched for is written so.** A teacher's own key can be: typed plain, and answered with the editor's root key.
- **Two smaller losses, also owed:** an odd negative power, `-2^{-1}` for `(-2)^{-1}`, the same number; and a short word before the number, `x is (-5)` for `x is -5` or `3 to (-1)` for `3 to -1`, because one to three letters are read as a factor. Only "or" and "and" are left out.
- **The note's "every loss has a different value" does not hold,** by the cases above. Its 120,000 pairs held neither a root nor a word.
- **Raised, not owed:** in the boxes that ask for a factored form or a simplest root, `f*(-2)` is now right for `f(-2)`. Before, `f-2` was, which is worse.
- **45,000 random pairs of mine, plain box:** 3,708 lost. 3,112 have a different value, 26 come out equal (odd negative powers, chance equals, and one sum in another order: `x+x_1(-1)x`), and 570 I could not read by value and did not go through.
- **Not run, as it will be cut again:** faults, lint, the ledger, the merge with main, the full suite.

## GRADER-POWER-BASE-IS-ONE-NUMBER (row 573, sha256 `3b0aaf0e4ec6…`, on row 40's third cut, tree `51005fd43e47`): TAKE

- **It does what it says.** `(.5)^t`, `(1/2)^t` and `(50/100)^t` are right for `(0.5)^t`, alone and after 80. The assignment grader and My Math Path agree.
- **"It can only add a yes" holds.** 45,000 near misses of mine, the same digits put together in other ways: no mark lost. 7,520 right answers gained in a plain box.
- **62 more were gained that are different or that I could not read. None is this patch's doing:** spelled alike, all 62 are right without it. They are main's two known habits, `52x` for `5(2)x` and `3-x` for `3(-x)`. The bracket patch is for the second.
- **Slips a student makes stay wrong:** `80.5^t`, `40^t` and `80(.05)^t` for `80(0.5)^t`; `31/2^t` for `3(1/2)^t`; `-.5^n` for `(-0.5)^n`; `(.33)^t` for `(1/3)^t`.
- **The lane's question:** `(2/4)^t` for `(1/2)^t` and `(4/2)^t` for `2^t` being right follows what main does for `(2/4)x`. Only a plain box takes them; the boxes that ask for a form still refuse. I agree with it.
- **Hostile input:** ten kinds, up to 20,000 characters, none slow. The rewrite settles after one pass on 400,000 random texts, so it cannot call itself for ever.
- **Eight faults:** seven red. Green: the second comparison forgetting the box's own settings, such as an exact number. The code passes them rightly; a test should hold it. Raised, not owed.
- **Gates:** 2,481 of 2,481 nearby tests, lint 0. With row 40 on main `df50a21a8`: no conflict, tree `feb12d3f2c76`, ledger 0, build 0.
- **First load:** a student's Home is 690.5 KB on that main and 691.8 with rows 40 and 573. BLANK-SUBMIT adds about 1.6, which makes about 693.4. **The limit is 693.0, so all of them together would fail the check.** Something has to come off first.
- **Not run by me:** the full suite (the lane's: 22,585 tests, 0 fail, 2 skipped), the emulator.

## Row 40, third cut: GRADER-LOG-AFTER-A-LETTER (`a7d309a4fd0a…`) with GRADER-READER-KNOWS-FUNCTIONS-THREE (`8148db23a22a…`): TAKE, together

- **What made me refuse the second cut is mended.** `Sinx`, `Logx`, `sinA` and nine more give main's marks in all eight readers.
- **Against the second cut** one code file differs, `algebraicForm.mjs`, and its tests. Trees `f76dc457bec9` and `e78b6aaacecb` match.
- **23,170 new random answers**, main against this, judged by value. In a plain box 718 different answers stop being right, which is what the patch is for. 2,576 right ones are gained. 57 different ones are gained, in the shapes already known: two powers in a row, and a power on a bare number (`tlog 7^3` for `tlog(7)^3`). Main takes these without the letter in front.
- **Right answers lost in a plain box: 30.** They have something more after a name without brackets: `tan y X` for `tan(y)X`, now read as tan(yX). It can be read both ways, and with brackets it stays right.
- **Words:** 7,769 committed answers that hold letters, and everyday words with a function's name in them (`absolute value`, `exponent`, `total cost`), typed 56,594 ways. No mark is lost.
- **One loss I missed on the second cut, and it has no excuse of two readings.** In the My Math Path reader for rational expressions only, a cube or higher of a function beside a letter is refused, even typed exactly as the key: `cln(x)^3`. No committed question meets it: 71 boxes use that reader and none has a function in its key. **Raised, not owed;** the lane should mend it before anyone writes such a question.
- **Gates:** 2,485 of 2,485 nearby tests, 7 of 7 faults red, lint 0. Joined to today's main `60a4f37aa` (tree `b8a8f8631464`) with no conflict: ledger 0, build 0, first load no larger. No conflict with #945, #954, #958, #959 or #970.
- **On release:** nothing stored is marked again. A student half way through who types `2sin(x)` for `sin(2x)` is now told it is wrong. Functions and Hosting both change.
- **Not run by me:** the full suite, the emulator, a browser.

## GRADER-LOG-AFTER-A-LETTER (`a7d309a4fd0a…`) with GRADER-READER-KNOWS-FUNCTIONS-TWO (`f6670ba30c2e…`): DO NOT TAKE yet

Both apply to main `498674247` and give the stated trees, `f76dc457bec9` and `7b7ccf49490b`.

**The fault: right answers typed without brackets, with a capital, become wrong.** Marked by the assignment grader (device and server agree) and by My Math Path:

| Typed | Key | Main | With the patches |
| --- | --- | --- | --- |
| `Sin x`, `Sinx` | `sin(x)` | right | wrong |
| `Log x` | `log(x)` | right | wrong |
| `Cos 2x` | `cos(2x)` | right | wrong |
| `y=2 Sin x` | `y=2sin(x)` | right | wrong |
| `sinA` | `sin(A)` | right | wrong |
| `sin A`, `tan B` | `sin(A)`, `tan(B)` | right | right in a plain box, wrong where an equivalent expression or factored form is asked |

With brackets all of them stay right, and so does the maths box's own `\sin A`. The cause: the part that reads a name without brackets knows small letters only, and the part with brackets knows both. I let it read both, on a copy: every row above was right again, `2 Sin x` stayed wrong for `sin(2x)`, and the 44 tests passed. I put the copy back.

I missed this in my first audit of the same code, and marked it TAKE. The note's "847, what the patch is for" holds these too: they were not told apart. In 19,423 random answers of mine, 836 went from right to wrong in a plain box, and 201 of those were the same value by a strict reading, 172 with a capital. Most of the other 29 have four or more letters run together without brackets, or a letter after a space; nobody would write them.

**Owed:** read a bare name and what follows it in any capitals; a test for the table above; and a count of the right-to-wrong answers by value, as was done for the 577.

**The 577 (Q365).** The list was not on the lane's branch at first, so I checked its account, the 17 named answers, and random answers of my own.
- **The 577 came later** (`row-40-second-cut-577.tsv` at `d8024a95d`), and I marked and judged every one. All 577 are wrong on main and right with these patches. 563 are the same value, read as main reads f, g, h and P and with capitals let pass. One my checker cannot read; its two texts differ only in capitals. **13 are different by a strict reading:** seven of the lane's eight, and six it calls the same, where a number or letter runs on after a name without brackets (`Xlog x6` for `Xlog(x)6`). The lane's eighth, `ylog 4sqrt(…)`, can be read both ways. Main takes all these shapes without the letter in front.
- The five it calls different are different by a strict reading, and so are the three more. Main already takes each shape when no letter stands in front: `log 44y`, `log 5nX^2`, `log 62`, `log -11x`, `log y^2^2`, `log 4sqrt(5y)`, `csc x^2^2`.
- `sin(3h yt3)` for `sin(3h(yt3))` is refused alone, before and after. Inside its longer key it goes from wrong to right, and it is right by main's reading of h.
- My own: 2,115 went from wrong to right in a plain box. 2,055 are the same value (95 but for capitals), 19 are not sums anyone could read, and 41 are different. Of the 41, 28 have two powers in a row, 9 are like `ylog 2^3` for `ylog(2)^3`, and 4 are like `Xlog 9X` for `Xlog(9)X`: the same kinds the lane names.

**The lane's list came** (`docs/handoffs/lanes/new-courses/row-40-changed-marks.tsv` at `78aef8ffa`, 6,216 rows, for its next cut), and I judged every row by value with a checker of my own. In the assignment grader 1,126 rows go from wrong to right. I call 1,094 the same value, with f, g, h and P read as main reads them and capitals let pass; one I could not read; 31 are different. The 31 are of the kinds already named: two powers in a row, a minus sign, or a number or letter run on after a name without brackets (`Xlog x6` for `Xlog(x)6`, which the lane counts as the same). I tried the shapes on main without the letter in front, and it takes them. **So the wrong-to-right side is accounted for.** Of the right answers still lost, those I call equal have a number straight after a letter, `cos n2` for `cos(n2)`, or run a product or a bracket on after a bare name. Nobody would write them as a final answer.

**One more thing for the note.** In the two readers that ask for a simplest radical, a few wrong answers with a letter before `log` become right, as they already are without the letter. No committed question is asked that way with a logarithm in its key. Not a condition.

**Not run by me:** the full suite, the ledger, planted faults. They wait for the recut.

## GRADER-READER-KNOWS-FUNCTIONS (sha256 `6fa10146b6f1…`): first marked TAKE, now replaced

**The five tests came** in GRADER-READER-KNOWS-FUNCTIONS-TESTS (`ca9dbc158258…`, tests only). All five faults that stayed green are red, 36 of 36 pass. The patch itself caused no failure in the combined full run.

It goes on top of GRADER-FUNCTION-NAME-FORMS, and gives the stated tree `efc66e20ff4f`. No switch. **Marks go from right to wrong, so it needs the owner's own yes.** No stored work is regraded.

- **What it fixes is real:** today `2sin(x)` is marked right for `sin(2x)`.
- **No wrong answer became right.** 33,177 random pairs, each through the assignment grader (expression and equation) and through the two readers a question can ask for.
- **Right answers lost: 62 of those verdicts, all odd ones.** They hold something left unworked, such as `sin(x-x)` or `abs(2)`, or rest on |xy| = |x||y|. Nothing a student would write as a final answer was lost.
- **A few right answers are gained,** about 1 pair in 100, such as `csc(e^t arctan t)` with its factors in the other order. All are truly equal. The note says a power's two spellings are the only new match; that is not so, but no harm comes of it.
- **Committed keys:** I read 24,453 texts in 490 committed JSON files both ways. 193 read differently. All are the `ln` keys the note names, number recipes, roots, absolute values, or words that are not answers.
- **Words:** `cost`, `lnw` and `cota` as three or four separate letters no longer match in another order. The note says so.
- **Oversized answers:** the reader is slow on very long text (5 seconds for 18,000 letters, against 0.2 before), but no student can reach that. A typed answer is refused past 240 characters in an assignment and in My Math Path, and I tried both.
- **Owed, tests only.** 21 planted faults: 16 red, 5 green in its own test file and the ten others that name these readers. The patch is right on all five, but each fault would change marks, so each needs a test:
  1. `x(x+1)` marked right for `x^2(x+1)` in a factored-form question, and `2x` for `2x^3`. The line that counts a letter's power was rewritten here. This is the one that matters most.
  2. A function inside a function, next to another factor: right answers are lost.
  3. `sin(2.01x)` marked right for `sin(2.02x)`.
  4. `ln(0)` taken as 0.
  5. `SIN(x)` in capitals no longer read as `sin(x)`.

## GEOMETRY-A-SHAPES-ON-THE-PLANE (sha256 `744a37b42413…`), server grader: TAKE with its tests patch

**Both tests came** in GEOMETRY-A-TESTS (`12dd004d4d3d…`, tests only). Both faults are red, 15 of 15 pass.

**Full platform run** on the grader patch, before the tests patch was added: 22,099 tests, 22,097 pass, 0 fail, 2 skipped.

**After BLANK-SUBMIT is in,** this patch needs one more line in `declarations/planeFigures.mjs`: `blank: ANY_ENTRY`. See that section.

A new tool behind a new switch, `NEW_COURSES`, off. Base `d542afea7b2f`; the stated tree `e39ec778a138`. Ledger 0, lint 0, its three test files 18 of 18.

- **The grade:** 23,118 answers to 7,554 made-up questions, through the real submission route with the switch on, against exact-fraction maths I wrote myself. None disagreed, and the browser's verdict matched every time. The page's own claim was always the opposite of the truth, and was never believed.
- **By hand,** 100 or so: fractions, mixed numbers, every minus sign and swapped letters are read as the note says. `0.333x` for `x/3` is refused, which is right.
- **Hostile answers:** wrong shapes, lists and nothing at all are never marked right and never fail. 20,000 digits takes 0.4 seconds.
- **Switch off:** all 783 built files are the same as `d542afea7b2f`'s, byte for byte, with the build's name and time held still. The server holds a submission in the tool for the teacher.
- **Planted faults:** 24. 21 red. One green changes nothing.
- **Owed, a test:** a rule with thirds. Rounding the rule to 3 places instead of 9 stays green, and then `x/3` is marked wrong for a dilation by 1/3.
- **Suggested, a test:** a question marked `assessmentContext` is stopped in Pre-Flight. Taking that check out stays green.
- **With the ten patches above:** three files collide, all records and no code: the switch list, and the ledger pages for `toolRegistry.js` and `toolStatePersistence.js`. Keep both sides.
- **Before the switch is turned on:** the moves are in the browser's copy of the question. The note says so, and Pre-Flight keeps the tool off a DOL, a quiz and a test.
- **Not run by me:** the browser run and the screens, which are audit eight's.

## GRADES-6-8-1-first-batch (sha256 `593aac4082ef…`): TAKE WITH CHANGES, see the full run above

- 25 My Math Path questions, 10 rewritten and 15 new. I wrote my own right and wrong answers and sent them through the real server grader on 24 draws of each question. Every right form was marked right and every wrong one wrong.
- Every story point fits the graph window and is accepted. The same point twice, one point, swapped points and points off by one are refused. Money is accepted with commas, a dollar sign or two decimals; one cent high is refused.
- **Planted faults:** the 4 I tried on the graph hints and directions are all red. Its three test files: 35 of 35.
- Raised, refused by design: an equation already solved or rearranged (`64-38=n`), and money rounded every year when the prompt says to round only the last answer (refused in 18 of 24 draws, where it gives a different amount).
- **Order:** PATH-BANK-KEYS lands first and this is cut again on top. Deploy Functions and Hosting before publishing the release.

## GRADES-6-8-2-data-displays (sha256 `ad03d5d3c489…`), server half: TAKE WITH CHANGES, see the full run above

Audit eight has the screens; I have everything under `functions/`, the answer keys and the checks around them. Same split for the next patch.

- **The keys are right.** I worked out all 21 questions from only what the student is sent, on 60 draws each, and sent my answers through the real server grader. Every one was marked right. An answer one off, a fraction turned over, and every other choice were marked wrong. A fraction in lowest terms is accepted. Nothing that gives away the key was in what the student is sent.
- **Switch off, the same as today:** 8,418 server outputs are identical with patch 1 alone and with patches 2 and 3 added. They cover two draws of every question in the grades 6 to 8 banks, each with hostile and stale responses. Off, all 21 draft questions are refused.
- **Planted faults:** 10, all red. Among them: the switch shipped on or ignored, an unknown field let through to the student, and the new histogram check removed.
- Raised: a percent answer typed as a decimal (0.35 for 35) is refused; "35%" is accepted.

## GRADES-6-8-3-place-a-point (sha256 `93b2cbad996e…`), server half: TAKE WITH CHANGES, see the full run above

**Recut:** both items owed below are closed. The code change is one line. I tried 18 kinds of blank, broken and odd key: only a number, or one written as text, is read. Marking half-placed work finished now fails a test. Ledger 0; 86 tests in six files pass; the same 8,418 server outputs are identical with the switch off. The rest of this section is the first cut, `51e781b0494b…`.

- **The marking is right.** All 6 questions on 60 draws each, worked out from the prompt: right places right, in any order. One place off, the next printed number, the opposite number and swapped labels are all wrong. Nine empty, broken, oversized and old-app responses are all wrong, and the key is never sent. The same place in a classroom assignment is marked the same way.
- **Owed on the first cut, now closed:**
  1. A blank answer key is read as 0. `{ label: 'A', value: ' ' }`, or `[]`, passes the check and the question is marked against 0. An empty text and a missing value are refused already.
  2. A test that a half-placed answer is not finished. Marking it complete stays green, and a deadline submits finished work. (13 planted faults, 12 red.)
- **When it meets BLANK-SUBMIT:** an answer with no point placed is correctly blank, and a point at 0 is not. The new screen's button uses `useSubmitLabel`, not `SubmitText`, so it says "enter an answer first" but does not look or act closed. The press itself records nothing. Whichever lands second should change it.
- Raised: "as close as you can to √n" also accepts the second-nearest tenth when it is within 0.1 of the root. The tool tells the student so.
- **Both patches:** ledger 0 against main, lint 0, their own 47 tests and 70 in six neighbouring files pass. Not run by me: the full suite, and the switched-off build, which audit eight is repeating.

## PROVIDER-MOVE (sha256 `b856c2273b04…`): TAKE WITH CHANGES, see the full run above

**Third cut, tests only.** It differs from `6cc0052b5b65…`, read below, in one test file: the company written in the record must be the one that was asked. Dropping it from the failure record now fails a test. My combined full run holds the second cut, so it covers all of this one's code but not the new test, which passes on its own (64 of 64 in five files). The lane's own full runs are still going.

**Recut, everything owed is closed.** The seven faults that stayed green are red, and so are new ones for the headers, the tracing and the company written in the record. The 10 hostile replies were tried again with a moved address, an extra header and logging set in the environment: none had any effect. The first cut broke two older tests in `assignmentIntegratedAiWiring.test.mjs`; the lane found it too and changed the code, not the tests. Those pass, 78 of 78 in seven files.

Raised: the new Honors test of the amount held compares it with the function that works it out, so halving that amount still passes.

The rest of this section is the first cut, `559b4b92ab50…`.

- **As shipped, nothing goes to Anthropic.** It takes two locks, a setting and a line of code, and no function names the new key until the second is turned.
- **What a request can hold, traced field by field:** MathMaster's instructions, the lesson or question, and what the teacher typed. Nothing a student did reaches it. The teacher's own words are sent as typed, as today: a teacher who types a student's name sends it. (Lesson PDFs are cleaned of names first, also as today.)
- **Tried through the real library with a stand-in for the network,** 10 answers of mine: an error in the middle of a reply, an error first, an empty reply, a web page instead of a reply, broken JSON, a 400, a redirect, an unfinished turn, a reply with no text, and an ordinary reply. One request each, no second try, and neither the key nor the prompt was in any message, detail or log, with the library's own logging asked for.
- The model's name and prices match Anthropic's published ones. "Pause all AI", the district switch and the monthly limit are obeyed.
- **Owed, tests only.** Of 18 planted faults, 7 stay green. Each of these needs a test that goes red:
  1. A setting that cannot be read is taken as today's provider. The file's own rule is that it never guesses a company.
  2. The address can be moved by an environment variable.
  3. The library's logging is turned on.
  4. The provider's own words are passed on when a reply breaks off.
  5. A lesson draft asks which company to use on every round, not once.
  6. A lesson draft holds the budget for one round, not three.
  7. The effort setting is dropped from the request.
- **Raised:** the note in `anthropicModel.js` says every setting the library reads from the environment is given. `ANTHROPIC_CUSTOM_HEADERS` is still read (a header set there was sent), and so are the tracing settings, which can carry text if a tracer is ever added. Also, the amount held assumes two characters a token, which can be too little for text that is not in English.

## LESSON-LINKS (sha256 `ef30aef980a4…`): TAKE

**Recut, everything owed is closed.** A link in the added Honors question is asked about, and one press removes that question. The four walks that stayed green are red, and so are two new faults on the Honors question. An e-mail address is no longer listed. The slow text now takes 1 ms, and the missed endings I named are found. Still missed, raised only: a bare number address (`1.2.3.4/a`) and look-alike letters.

The rest of this section is the first cut, `8164a218e821…`.

- Its switch is off, and with it off no lesson is read for links.
- **Owed:**
  1. **A link in the Honors extension question is never asked about.** When an AI adds an Honors question, Pre-Flight keeps it apart from the lesson, and the check reads only the lesson. Shown with the real `separateHonorsDepthAiRepair`: an added question reading "Read https://evil.example/x then justify" gives an empty list, and Create goes on to publish it. This is still open with the Honors button off, because a teacher can paste an outside AI's answer.
  2. Tests for four places the check reads. Removing any of these stays green: the printed pages, the assignment details, a section's own words, the title of a Classroom link. (6 planted faults on this patch, 2 red.)
- **Raised:** a bare name with an ending not on its list is missed (`evil.tk/x`, `site.ai`, `docs.page`, `example.ca/x`); with `https://` in front, each is found. A 40,000-character string of `a.a.a.` takes 2.2 seconds to read.

## INSTRUCTION-ALARMS and TEST-NETWORK-GUARD (sha256 `3cb53d5aba29…`, `70f96d8e281f…`): TAKE

- INSTRUCTION-ALARMS: a new action, a new name for one, a new question field, a new tool and a new section role each turn it red, 5 of 5.
- TEST-NETWORK-GUARD: 2 planted faults, 1 red. The green one lets a connection that names both a socket file and a port through; raised, not owed.

## CONTENT-FIXES-5-TAGS and 3-TO-5-EXAM, cut again (`9f0936baad55…`, tree `4cf852f9c`; `d12a05502937…`, tree `c10508885`): TAKE for the keys, once the lane's full run is clean

Applied on 3-WORDING, 4 and, for the exam patch, 2-EXAM. Compared with the cuts I had taken:

- **5-TAGS:** only one test file is new. A wrong key planted in `linear-reflection-write`, which stayed green last time, is now red.
- **3-TO-5-EXAM:** 13 questions differ in the bank, and no key does. The lane counts 14; the other one, 7.11C, was already right in the bank and is now right in the script that writes it.
- **The three it asked about are right.** Proportional: the keyed "No" is the only true option. Thirding the radius: multiplying the radius by three is false, and the two volumes in the keyed option are right. Quartic: in 200 draws, multiplied out, only the keyed option is a complete factorization, and no two options are equal.
- **The mended sum question:** 300 draws, the key and the constant right in each.
- **Planted faults:** 4 of 4 red: a lost bracket, two options that read the same, an option equal to the key, and the inverse key above.
- **Gates here:** both ledgers 0, lint 0, the 1,475 tests that touch these banks pass. **Not run:** the full suite, the build.
- **2-EXAM and 3-TO-5-EXAM must land together:** 2-EXAM alone still holds two questions with two right answers.
- **Raised, on main and unchanged here:** `mm_asvab_mk_A_2D_constant_taken_upside_down`. For (6, 18) and `y = (6/18)x`, the wrong option "the two letters should be swapped" gives `x = (6/18)y`, which is `y = 3x`, the right rule. A student could defend it. It starts "The constant is right", which is what makes it wrong, but it is the same kind of option the lane replaced elsewhere.

## CONTENT-FIXES-3-WORDING, 5-TAGS and 3-TO-5-EXAM, recut (`e6867112f622…`, `1adaa33aafc0…`, `cb8cab550dcc…`): TAKE for the keys

**A correction first.** I passed the cut of 3-WORDING before this one and wrote "no key is wrong". One was, and audit eight found it, not me. In `mm_A2_2B_v2_restricted-quadratic-inverse` the key read `sqrtx` whenever k was 0, so the right inverse was marked wrong. Main has that key right, so the patch would have broken a working question. I missed it twice over: I read only the keys of the answer boxes, and this one belongs to a graph tool; and I sent each key back to its own marker, which a garbled key passes.

**What I ran this time, on patches 3, 4, 5, 2-EXAM and 3-TO-5-EXAM applied in order (trees `f03cd40c3`, `b45030837`, `6139c1f56`, `20454c7fa`, `8b9c28c1b`):**

- **Every stored key in every field, not only the boxes:** 214,380 drawn questions across every Path bank. No key runs a function into its letter, none has two signs in a row, and none has a blank left in it. The old cut fails this check on that one question.
- **The five questions that ask for an inverse:** 252 functions, answers I worked out from the function, typed in forms of my own. All 7 answers the old cut lost are back, and the result is the same as before patch 3. No wrong answer is taken.
- **The other graph keys:** every one of 31,000 plotted points is on its function. In the tool questions, patches 3 to 5 change marked values in seven versions: five are the same inverse written more plainly, and two number lines draw new numbers. Those two agree with their prompts, 400 of 400 draws.
- **Between the cuts,** eleven questions differ. Ten change words, signs or the numbers drawn. The eleventh is the key above.
- **Planted faults:** 5 of 6 red, the old key among them. Green: a wrong key in `linear-reflection-write`, in the ten test files that name these questions or run the answer sweep. **Suggested, not a condition:** the new test on typed inverses should cover all five questions, not one.
- **Gates here:** five ledgers 0, each on its own base; lint 0; 418 of 418. **Not run by me:** the full suite. The lane's is queued.
- **39 or 49 versions:** my 39 came from 25 draws of each version, comparing each box's stored key. With 40 draws the same count gives 41 on the old cut and 42 on this one. The lane's 49 must compare something more; both are counts of new numbers or spelling, not of wrong keys.

**Already on main, not from these patches:** the inverse box refuses some right answers in another form: `x^2-6x+6` for `(x-3)^2-3`, `1+2/x` for `2/x+1`, and `(x-3)^(1/2)+2` for a root. An answer that starts `y=` is refused too, but the question asks for f⁻¹(x) notation.

## IMPORT-KEEPS-EVERY-NUMBER (sha256 `f56dbc08b00d…`, on main `3c11bfcef`, tree `4b4ef3b5c89a`): TAKE

One source file, used only when a lesson is imported. No switch.

- **The fault is real and closed.** 720 compositions of two shifted lines, imported before and after and marked by the server's grader. Before: the right answer is marked wrong and the answer without `h` is marked right, every time. After: the reverse, every time. 9,537 points on 3,179 imported lines: all on the author's line.
- **Nothing else moves:** all 75 lesson files in the repository import exactly as before (70 import, 5 are refused on both). Lines written with `m` and `b`, or with `h` 0, are the same. Lines in `graph.functions` keep `h` and are drawn with it, before and after.
- **New refusals, each naming the number:** `b` beside `h` or a different `k`; `h` with a number that cannot be worked out; a blank number; `a`, `h`, `k` or `base` with no family. The last also refuses `{a: 2, k: 5}`, which used to import as the right line. The author adds the word "linear".
- **Work in progress:** stored questions are not read or changed. A lesson imported earlier with `h` dropped stays wrong until it is imported again.
- **Planted faults:** 8 of 9 red. Green: `base` alone no longer counting as a number without a family. One line in the test closes it; not owed before landing.
- **Gates here:** ledger 0, lint 0, build 0, first load within its baseline, 27 of 27. **Not run by me:** the full suite and the emulator; the lane reports both clean.
- **Landing:** its file `tests/platform/fixtures/toolActionData.mjs` is byte for byte the one in TOOL-SAMPLE, so the second to land will not apply until that file is left out. It shares a ledger record with SOLVELITERAL; make that file again.

**Not covered, already on main:** a line's slope or intercept typed as a fraction. `{a: "1/2", k: 3}` imports with no slope and passes the import's checks. After a trip through JSON the empty slope is read as 1, and the line y = x + 3 is drawn. An intercept of `"1/2"` is read as 0 the same way. A quadratic with `a: "1/2"` imports too, and draws nothing. I did not follow it through the database. No lesson in the repository does this. It should be refused by name, or worked out.

## CONTENT-FIXES-2-EXAM and CONTENT-FIXES-3-TO-5-EXAM (sha256 `55da3012f078…`, `3fdced84e4c9…`, trees `4f769cc8e`, `51f801c67`): TAKE for the keys

641 exam questions change between them (some in both). The words are with audit eight.

- **The lane's claim holds:** no typed key changes, and no option that stays goes from right to wrong or back. 52 right answers have new text. All but three say the same thing in better words or signs, such as `x + 3` for `x + +3`. The three are the ones it names. I worked them by hand and all are right: b from R = ab/(a + b); x⁴ − a⁴ = (x − a)(x + a)(x² + a²); and which of two parabolas is above and narrower. No rule that works out a right answer's number changed for the others.
- **38,460 drawn questions** (60 of each). No blank left unfilled, no `+ −`, no two options with the same words. By an evaluator of my own, five questions can show two options of equal value. In four, both are wrong. In the fifth the question asks for the simplest form, and only one is. No student is marked wrong for a right choice.
- **The real Path marker:** four draws of each choice question, every option sent, 9,568 answers: exactly one is right each time. 258 typed draws: every right answer taken, no wrong one.
- **A lesson file:** one wrong option in nth Roots, `x√(k²m)`, could be read as right. It is now `kx√(k²m)`, which is wrong.
- **Planted faults:** 6. 5 red in the lane's own tests; the sixth, a moved key in the ASVAB bank, is caught by the test that builds the bank again from its drafts.
- **Gates here:** each ledger 0 with that patch checked out, lint 0, 154 of 154. **Not run by me:** the full suite; the lane's is clean on the last tree.
- **Work in progress:** a question a student already has open keeps the key it was served with.

## ADDITIVE-INVERSE-QUESTION (sha256 `fbce7ccd2416…`, on main `870b3d781`, tree `dc2dc0b78`): TAKE

Grade 6 students are asked today for the multiplicative inverse property of a number, and none of the three choices shows it. The patch asks for the additive one, which the key and the solution were always about.

The key does not change, and a student with the question already open is marked as before. One choice shows the property for every number it can draw (2 to 30), and the served question marks that one right and the other two wrong. The new test reads each statement by its mathematics, in every question of every bank that asks for a property. Ledger 0, 3 of 3. The lane's full run had not ended when it wrote.

## ANSWER-CHECK (sha256 `97d5c7d44137…`, on main `3c11bfcef`, tree `3e1b518befcf`): TAKE

It says whether MathMaster could solve a lesson's question itself. No screen or function loads it, so it can land. It must not be shown to a teacher yet. The lane asked me to make it say "checked" about a wrong question. It does, in these ways.

**Owed before a screen shows "checked"**

1. **A graphed system's own answer is never read.** Lines y = x + 2 and y = −x + 4, stored answer (9, 9): "checked, (1, 3)". The other two kinds do read it.
2. **A system's words are never compared.** Words "x + y = 9 and x − y = 1", equations x + y = 5 and x − y = 1: "checked". The same for "Graph y = 2x + 2" over a stored slope of 1.
3. **A wrong answer under another name is not seen.** For 2x + 3 = 7: `acceptedAnswers`, `correctAnswer`, `expectedAnswer`, or a solution review that says x = 5. All "checked, x = 2".
4. **It cannot tell what is asked.** "If 2x + 3 = 7, what is x + 10?", "Is x = 5 a solution?", "Solve 2y + 3 = 9 for y" and "Solve 2x + 3 < 9" over 2x + 3 = 7 are all "checked". Safer: "checked" only when the prompt is a plain request to solve and any mathematics in it is the stored equation. Everything else needs a look.

- **What held:** an equation undefined at its own solution, |x − 1200| = 50, a small cubic term, lines that differ in the tenth decimal place. None is "checked".
- **Planted faults:** 16, all red. **Gates here:** ledger 0, lint 0, 23 of 23. **Not run by me:** the full suite; the lane's is clean, from before one sentence changed.

## CARDS-CORRECTIONS (sha256 `e8d9de5d46ad…`, on AUTHORING-CARDS, tree `3c7eac3a5ac7`): TAKE, switch off

It answers what I owed on the cards. `findInverse` now says what the screen asks. Four cards now ask for numbers that give whole answers; the marking fault behind them stays, and is not this lane's.

- **The faults that were green are now red:** a number changed in a prompt (7 of 8 tries), a wrong field name, a wrong minimum, the companion action dropped. Still green: "the 6th term" where a card says another, and the sentence about roots taken away.
- **Owed before the switch goes on: `predictFromModel` belongs on the list of marking faults, beside `analyzeData`.** Its card now says to give `expectedModel: "linear"`. The import drops it. The card's own example passes only because its data is nearly straight. With (1, 3), (2, 4), (3, 8), (4, 9), (5, 15), the line's prediction at 8, 22.3, is marked wrong, with or without that field. The real mend is for the import to keep `expectedModel`; then both cards are true.
- **Gates here:** ledger 0 from main, lint 0, build 0; only `externalAiJson` grows, 79,069 to 79,949. 39 of 39 with ANSWER-CHECK. All eight AI patches together give the lane's tree, `e49fe62d75c8`.

## PLANE-SPACE-2 to 7, cut again (trees `11d8a5fba`, `28279800e`, `afd37e6cd`, `9a20097f0`, `aee5281ba`, `3e7646424`): TAKE for the marking

I compared each tree with the one I audited below. Outside the lane's own pages, 2, 3 and 4 differ only in one browser check. 5 differs in two code files and three tests. So the 66,000 marked cases below still stand.

- **What was owed is done.** With the switch off, I built main and the trees after patches 4, 5 and 6, the 3x3 lesson, and patch 7. Each has 783 files, and none differs from main's.
- **The new refusal is exact.** Pre-Flight now refuses a turn question that starts with a letter already alone, such as x = 4. In 200,000 random systems, it newly refuses all 16,443 that were allowed before and have such an equation, and none that do not. `2x = 2` is still allowed, since a student has to divide.
- **Planted faults:** 5, all red: the refusal removed or weakened, the "fit for graded checks" constant flipped or ignored, and the import that changed the off build put back.
- **Gates here:** seven ledgers 0, lint 0, 99 of 99, 12 of 12 on the emulator. **Not run by me:** the full suite. Patch 2's is running in the lane; 3 to 7 follow.
- **Work in progress:** none, the switch is off.

## PLANE-SPACE 2 to 7: TAKE for the marking, with one change owed in patch 5

Applied in order on main `32a5b9bb4`, with SYSTEMS-3X3-LESSON `968f4b89dca5…` before patch 7. Every tree is the one the lane states; the last is `0d1d11036130`.

**Owed (since done, see above), in PLANE-SPACE-5-TEACHER: with the switch off, the build must be today's.** The lane's page says no patch changes any built file. Patch 4 changes none. Patch 5 changes 450 of 783, and did so on two builds. The cause is one line of code: with the switch off, Pre-Flight's file still loads `toolCapabilities.js`, which main's does not. The other files differ only because their names do. Commit `c396a1d63` brought it in; the commit before it is clean. No student or teacher would see it, but "off is today's" is the promise. The lane's own checks of patches 2 to 7 had not finished when it wrote the page.

**What I ran on the marking**

- **60,000 builds** over the four goals, through the real server grader, against a solver of my own in exact fractions. No disagreement; 20,892 were right.
- **6,000 lists of moves** on random systems, against my own replay: whole routes, routes cut short, a move left out, a multiplier turned negative, a times-0, a plane added to itself. No disagreement; 1,310 were right.
- **16 malformed answers**: nothing, words for numbers, four planes, decimals, numbers out of reach, 100,000 moves. None is right, none stops the server, none took longer than 1 ms.
- **The real grading function on the emulator:** 12 of 12, switch on and off. A verdict or a system sent by the browser is ignored. With the switch off, all is held for the teacher.
- **Planted faults:** 17 over the arithmetic, the grader, the blank rule and Pre-Flight. All red.
- **The lesson, patch 7:** switch off, it imports to the same questions, byte for byte. Switch on, two questions change, Classwork and Practice, and Pre-Flight has no errors.
- **Gates here:** each patch's ledger exits 0 against the one before; on the last tree lint 0, build 0, first load within its limit, 98 of 98. **Not run by me:** the full platform suite on these trees. The lane has not finished it for patches 2 to 7 either, so it is owed by whoever lands them.

**Known, and said by the lane:** until BLANK-SUBMIT lands, an untouched build sent straight to the server costs a try. **Raised, not owed:** Turn the planes gives part credit for each letter that stands alone. If a system opens with one already alone, any one move earns a third. Pre-Flight could refuse such a system.

## PRECALCULUS-E-EXACT-ANSWERS (sha256 `be561ffd8fba…`, tree `4a4930af868e`): TAKE WITH CHANGES, switch off

A typed box marked by exact maths. The marker is careful work: it held in nearly everything I tried. Two things mark a wrong answer right, and both should be mended before the switch goes on.

**Owed**

1. **√(x²) is taken as x.** Key `√(x²)`, typed `x`: right. The same for `3x` against `√(9x²)`, `x√y` against `√(x²y)`, and `√(x²)` typed for `x`. At x = −3 both sides exist and are 3 and −3. The owner's decision 2 in the plan accepts both only "where both sides exist" and agree, so it does not cover this, and it is a mistake Precalculus teaches against. The reader has no | | to write the true answer with. Unless a question says its letters are positive, this should not be "right".
2. **A list of solutions drops whatever follows "for", "with", "where" or "n ∈" unread.** Key `π/6 + 2πn`: each of `π/6+2πn for n = 1`, `… with n=0`, `… where n is even` and `…, n∈{0,1}` is right. Only words that say n is any integer should be dropped; anything else should be "not read".

**What I ran**

- **80,000 random pairs** (trig, logs, roots, powers), checked against an evaluator of my own at 100 points each. None that is equal was called wrong. Every one called right that differs somewhere was √ of a square, item 1. About a quarter were "not read", which costs the student nothing.
- **161 answers chosen by hand**, over all seven settings. The rest of the surprises were "not read" where I expected a verdict: `½` as one character, `sin2x` typed without a space, solutions inside { }. Raised, not owed.
- **The server, through the real lesson and Path graders**, with 18 responses: right, wrong, equal in another form, unread, empty, missing, an object, a list, a number, 100,000 spaces, 5,000 brackets, two boxes. The two agree on each. An unread box is held in a lesson and refused with nothing spent on the Path. No entry I made took longer than 0.13 s.
- **Switch off as shipped:** all 18 are held for the teacher in a lesson and refused on the Path. The built files are the same, byte for byte, as without the patch.
- **Planted faults:** 21. 16 red. 5 green: an angle with no π in a list, `ln(x+1)` as an expanded log, a ∑ given where a value is asked, a second accepted key on the Path, and the degree sign ignored. Tests suggested.
- **Gates here:** lint 0, build 0, first load within its limit, 27 of 27, 101 of 101 signed-in callable tests. The ledger exits 0 from main `32a5b9bb4`. From the patch's own base it exits 1, because that base has other lanes' patches on it. **Not run by me:** the full platform suite; the lane's is clean. The screens go to audit eight.
- **To know when landing:** NUMBER-BOX-ACCEPTS-OWN-UNIT and PATH-BOX-OPTIONS-SHUFFLED have both been recut since. I audited on the older cuts the note names. On the new ones it still applies.

## REPLACEMENT-ASKS-THE-SECTION (sha256 `a42f90dc88c7…`, on CLIENT-VERDICT, tree `6dd42f9ace4d`): TAKE

The server now gives a new version of a finished question only where the student's screen would offer one.

- **Could a real request be dropped?** I asked the server's rule and the screen's rule about all 1,849 questions in the repository's 70 lesson files. They agree on every one; 453 can be replaced. No DOL question can.
- **The section is the stored question's**, not the one the delivery names. A delivery that says "practice" about a DOL question is refused.
- **The two decisions in its note are right.** A limit raised after the student asked still gives them the new question they were promised. The test it turns round held a DOL replacement that no screen offers.
- **An older device** gets a receipt, not an error. A replacement holds no work, so none is lost.
- **Planted faults:** 7, all red.
- **Gates here:** ledger 0, lint 0, 104 of 104 signed-in callable tests, 4 of 4 in the emulator file that names replacements. **Not run by me:** the full platform suite. The lane ran it once, on this patch with its two neighbours.

## DOL-QUIZ-SERVER-MARKED-ONLY (sha256 `3f26757b406a…`, on main `32a5b9bb4`, tree `24c191f35276`): TAKE WITH CHANGES

It says it refuses a DOL or Quiz question that MathMaster cannot mark itself. For most it does. For three kinds it does not.

**Owed: refuse these too, with a test for each.** In a DOL, the whole of Pre-Flight gives no error, and the server then records what the student's device says (`gradedBy: client`):

1. **A question whose key is where no grader looks.** `solveLiteral` as main imports it: the answer is in `answer`, and the grader reads only `acceptedAnswers`. The code says other checks speak for a missing key. They do not here, because they are content with `answer`. SOLVELITERAL-KEEPS-ITS-KEY mends new imports, not lessons already stored.
2. **An `algebra` question with no equation**, which draws its own numbers in the browser.
3. **An `algebra` question whose equation cannot be read**, such as `2x+3`.

The rule calls all three `other` (`no-answer-key`, `no-readable-equation`) and lets them by. Unknown types and broken Question Families are also `other`, but Pre-Flight already stops those.

- **What it does refuse is right:** variants, browser generators, number lines and fraction drills. Pre-Flight and the repair rule gave the same answer on all 1,849 repository questions, each put in a DOL and in a Quiz. None of them is refused, so no lesson of ours is stopped.
- **Planted faults:** 9 over this patch and the next. 6 red. 3 green: a section role written in capitals, a question the teacher excluded, and an older flat list of questions, all in the repair rule.
- **Gates here:** ledger 0, lint 0, build 0, first load within its limit, its tests and the next patch's 19 of 19.

## AUDIT-SERVER-MARKED-ONLY (sha256 `c72e643ed861…`, on the one above, tree `fd2cbf4df342`): TAKE, with the same change

Full Assignment Audit's two commits now ask the same rule before they write. The change owed above belongs in the shared rule, so it covers this too. 111 of 111 signed-in callable tests; ledger 0. A repair elsewhere in a lesson that already holds such a question still goes through. Its three green faults are listed above; tests for them are suggested, not owed.

**A related fault, in neither patch,** was sent to the integrator and the lane by message. It gets a patch of its own.

## SOLVELITERAL-KEEPS-ITS-KEY (sha256 `c191d80d85c5…`, on main `3c11bfcef`, tree `952a5f1d1ad5`): TAKE

On main, a `solveLiteral` question that comes in through the import has no key a grader reads and shows no formula, so every answer is wrong. With the patch it has both.

- **13 questions of my own** through the real import, then the device's and the server's graders: the two agree on every answer, and no wrong answer is right.
- **Nothing else moves:** the repository's lesson files import to the same questions, byte for byte. None of them has one of these.
- **Planted faults:** 10. 8 red. 2 green: a key with two equals signs cut short, and `solveForLatex` dropped.
- **Gates here:** ledger 0, lint 0, build 0, first load within its limit, 34 of 34, and its count tool's emulator test 2 of 2. **Not run by me:** the full platform suite; the lane's is clean. I read the count tool; it only reads. Audit four has it.
- **Raised, not owed. This grader compares writing, not algebra, and always has.** With the key A/l, `w = A/l` and `A ÷ l` are wrong. With the key 5/9*(F-32), `5(F-32)/9` and even `5/9(F-32)` are wrong. Until now nobody met this, because every answer was wrong. Once it lands they will. Two small helps in this patch: keep the author's own `w = A/l` as a second accepted form beside `A/l`, and take the letter off when the author writes `A/l = w`.

## Small values in eight more tools (walk row 677, 24 December): TAKE, all eight

The rule is the one of ROW-BRIDGE: a typed number is right within the old allowance or a twentieth of the value, whichever is less, and a value of 0 keeps the old allowance. Systems has its own: 0.05 stays, and a typed 0 is right only where the coordinate is 0 or smaller than 0.00005. The order, sums and trees are on the lane's page, `polish-rows-patches/README.md`.

- **Rebuilt:** all eight alone and in order on `8397800f1` (end `f6cce6a3642c`), and the second set after rows 533 to 556 (end `9c8c9b7c1ca0`). Every sum and tree is as stated. Ledger 0 after each; test names removed: 0.
- **Marks:** random questions and typed answers of my own, old marking against new. 84,000 on the first set and 56,000 on the second for seven tools, and 47,733 radical equations for the sign analyzer on each. **Nothing becomes right that was wrong.** Every answer that becomes wrong is more than 5% off or, in systems, a typed 0. My own statement of the rule agreed with the marking every time.
- **Lessons already written:** the 170 saved questions of these tools hold no answer this small, and each marks a blank and an example as before. No saved lesson changes.
- **The second set:** where rows 554 and 556 changed the same lines, both changes are kept. I read each join.
- **Older tests:** three expectations changed (`polynomialWorkshopSharedGrading`, `kAudit_complexPlaneLab`, `inverseCompositionLabSharedGrading`). Each held the fault itself, such as 0 right for 0.005. The new ones are stricter or equal.
- **Faults:** 25 planted, 22 red. The three green ones are lines no test holds: in the sign analyzer, matching only the exact side, and dropping the match at the typed candidate; in systems, 0.0005 in place of 0.00005. Worth three test lines, not a new cut first.
- **Checks on `f6cce6a3642c`:** 4,049 of 4,049 nearby tests, lint 0, build 0, emulator 12 of 12. First load 707,581 bytes for a student, 822,633 for a teacher, both under the limit. **Not run by me:** the full suite (the lane's: 23,035 tests, 0 fail, 2 skipped) and a browser.
- **On main after set A (`62ee00308b54`):** both orders go on, with the lane's cuts for the shared ledger records. Bridge first ends at `81b926a4468f`; rows 533 to 556 first ends at `6e5b6cd03664`.
- **How to land them:** the eight can go in one pull request, once the bridge and the sequence are on main. **Not the bridge and the sequence with them, and not rows 533 to 556 with them:** each step passes the ledger, but counted as one change they do not. Otherwise the records must be cut again.
- **With the four empty-answer patches:** records in the ledger to join, seven graders' and the sequence screen's. No code clashes.

**Two sentences disagreed with the screen. Done in the follow-up below:**

- **Parabola.** For P = (0.0032, 1.28) the screen now prints (0.0032, 1.28), and the worked solution still says "The lab shows P rounded to two decimal places, as (0, 1.28)".
- **Inverse.** For f(x) = 0.0016x the box is now labelled f⁻¹(0.0016), and the worked solution writes f⁻¹(0.002).

**Raised only:** in a radical equation with two solutions closer than 0.01, such as 0.9974 and 1.003, the second candidate is compared with the first one's sides, so a right check row can be marked wrong when the sides are small too. 19 of 47,612 honest answers in my run, on equations nobody would set. Done in the follow-up below.

### The follow-up (`5d7f6a0e4595…`, tree `f4f45a0c6865`; then systems `057e96274093…`, tree `ecf465eb1458`): TAKE, both

- **On tree `81b926a4468f`.** The lane's message has the two end trees the other way round; the sums are right. After rows 533 to 556: `6f60ad3c52a5`, then `e195d9a4d788`.
- **One marking line changed:** a rounded candidate stands for the nearest solution, not the first one close enough. The 19 honest answers marked wrong above are now right, and against main still nothing becomes right that was wrong (47,733 equations).
- **The parabola and inverse solutions** now say the number on the screen.
- **8 of 8 faults red**, the three that were green among them. 2,105 of 2,105 tool tests, lint 0, ledger 0 for each, test names removed 0. **Not run:** the full suite on these two.

## PRECALCULUS-F4B-GRID-ON-A-PHONE, second cut (`2393a480533e…`, tree `47a6247cc809`): TAKE for my part, switch off

One commit more than the cut below, tests only: each browser check now taps a grid with thousands up its side. The old tap sum put back, across or down, in either tool: 4 of 4 red, at 320 by 640. Both checks pass clean, 47 of 47 nearby tests, ledger 0 from main, test names removed 0. Nothing is owed. **Not run again:** the full suite.

## PRECALCULUS-F4B-GRID-ON-A-PHONE (`b8c6e0b7818a…`, tree `94e07d079bbe`): TAKE for my part, switch off

- **The three lines I asked for are tested.** "Not on a DOL, a quiz or a test yet." taken out of either tool now turns a test red, and both tools have their rows in the switch test. That test is stricter, not looser.
- **Where a tap lands.** The drawing is wider on a phone now, and the sum that turns a tap into a point changed with it. 175,032 taps at 66 widths on four grids: every one lands on its point.
- **No grader changes.** Test names removed: 0. Ledger 0, counted from main (it exits 1 counted from F4 alone, because F4B rewrites lines F4 recorded). 47 of 47 nearby tests, and both browser checks pass.
- **The shorter list of exceptions** in `pxFontSizeRatchet.test.mjs` is stricter: the two fixed sizes it excused are gone.
- **Raised, one line:** with the new tap sum put back to the old one, both the tests and the browser checks stay green. It matters on a 320-pixel phone with numbers in the thousands up the side, where 7 of 17 columns would be missed. One tap on such a grid in `pieceGraph.mjs` would hold it.
- **Not run by me:** the full suite (the lane's: 22,353 tests, 0 fail, 2 skipped).

## The base moved once more (24 December, 14:30 UTC): nothing to read again

Main is `6bb850097` (#990, #991 and #992 merged). With #993, LATE-ANSWERS-ON-RESULTS `770f174d30e3…`, the three screens joins and set A, main after set A is tree `62ee00308b54`; I rebuilt it and got the same. It differs from `3641bbfb520f` in five files: one plan page and four test files. None of my patches touches any of them, so every reading and run below holds, and each patch goes on unchanged. The trees, each on the one before:

- **The four empty-answer patches on the base:** `59ed47468a19`, `e11ac20d9052`, `eaa2d2556cd2`, `89dea9b5a1ef`.
- **HOME-WITHOUT-GRADERS and the five graders on the base:** `3e085f307228`, `8910402aa69d`, `8d2a605133e6`, `472ca74ba347`, `b289ad37679d`, `e17903227bef`; **then the four:** `598e3491d260`, `ef68a4d44693`, `73c8b4f0e36a`, `22fcc2547b48`.
- **The 21 of the built-in AI lane on the base:** TEST-QUESTIONS-APART end at `1aa3f7362036`, the eighteen at `9d3bdc486341`.
- **Alone on the base:** ROW-412-LAPTOP `995da2bd5960`; ROW-BRIDGE `ee4c6d7471d5`. ROW-SEQUENCE has its cut now (`4d3163150840…`, records only; after the bridge, `0c34e41a5c9c`).

## The built-in AI lane's 21 patches on the new main after set A: the TAKEs stand

TEST-QUESTIONS-APART-2, -3 and -4, then the eighteen AI patches, on tree `3641bbfb520f`. Order, files and trees: `slice-patches/after-set-a/README.md` on the lane's branch. I put all 21 on; every sha256 and tree is as stated, ending at `987c43dcb341`.

- **Sixteen are the files I took.** Five are cut again: `f9d05a6d0751…`, `a390cf10a5cc…`, `bf9d317e89d4…` (TEST-QUESTIONS-APART), PROVIDER-MOVE `dae9e8423e8b…`, LESSON-LINKS `6afb6e236266…`.
- **PROVIDER-MOVE and LESSON-LINKS:** nothing outside the ledger differs from the cuts I took.
- **TEST-QUESTIONS-APART-3 is not a change in records only.** Against the cut I took (`c9351909dc35…`) it has one more program line, in `functions/lib/studentKeptRecords.js`: the log entry for clearing old Test questions names the question bank, never a student, so a student's deletion passes it by. It came after my TAKE, to follow a rule #988 brought. It is right: the one place that writes the entry names the bank, and `studentAuditTargets.test.mjs` goes red without the line. A count of functions in one test also moved by one.
- **Test names removed:** none by the eighteen. TEST-QUESTIONS-APART-2 rewords four, from two collections to three.
- **Checks on the last tree:** ledger 0 after each, counted from the base and from `5c68f777e7c5`; lint 0; build 0; no workflow job or step lost; 312 of 312 nearby tests; student deletion 78 of 78 and My Math Path 53 of 53 on the emulator; callable isolation 5 of 5. Student Home 707,649 bytes, teacher Home 823,624.
- **With my ten other cuts:** the six graders join without a clash. The four empty-answer patches share one ledger record with TEST-QUESTIONS-APART-2, `functions/mathPathFunctions.js.json`: keep both sides' rows. No code clashes.
- **Left:** a clean full run of the lane's on its end tree: `9d3bdc486341` on the newest base, or `c24ae26021cf`, which is the same 21 files on that base with #961. I built the second one too and got the same tree; #961 joins in one ledger record only (`245a6ade783e`). Either run settles it. **Settled: all 21 TAKE, final.** The lane's full run on `c24ae26021cf` is clean by its report: 23,418 tests, 0 fail, 2 skipped; on the emulator 53, 5, 481, 754, 152 and 78, all passing; lint 0, build 0. It takes the place of the one on `82e3aee420d8`.

## The landing order changed (24 December, 14:00 UTC): my cuts on the new main after set A

Two things now go in after #991, so main after polish set A is tree `3641bbfb520f`, not `c8c7f3daa0b0`. I rebuilt it from its parts and got the same tree. **Every cut goes on unchanged; no hand join; my TAKEs stand.** The first four start from that base, the next six start from it again, and each tree is on the one above it in its set.

| Patch | Alone, in its own set | The four after the six |
|---|---|---|
| BLANK-SUBMIT `107da5381af0…` | `4ce9c5f9579d` | `30955219e06c` |
| GREYED `ae11036766a5…` | `38d8f06665b1` | `41a4bd60b0e0` |
| BLANK-ATTEMPTS-COUNT `11bb3b223695…` | `54e1057396d6` | `8cb425f95100` |
| TEST-BLANK `7608ca8cb605…` | `a092c3dd66fc` | `994ee5848475` |
| HOME-WITHOUT-GRADERS `ebf1e2e8f89b…` | `8c3243395bb9` | |
| GRADER-LOG-AFTER-A-LETTER `e20cf65d668a…` | `d33a6438ea0a` | |
| GRADER-READER-KNOWS-FUNCTIONS-THREE `9cdbce19e66a…` | `1388cfb8c367` | |
| GRADER-POWER-BASE-IS-ONE-NUMBER `db0c7f2e1313…` | `00c993d3e18c` | |
| GRADER-NEGATIVE-IN-BRACKETS `9e5a4c143b85…` | `e594b8eb0800` | |
| GRADER-FUNCTION-POWERS-IN-FRACTIONS `65c6189401e8…` | `042e06a9839d` | |

- **Cut for older mains:** ROW-412-LAPTOP `1699bf8535c9…` goes on unchanged (`96af151827e1` on the base, `7dc1901c388d` on all ten). ROW-BRIDGE `72bd47f6b4a6…` goes on the base unchanged (`0145d76ce9ef`). ROW-SEQUENCE `60744e3e72fa…` needs the ledger record `SequenceExplorer.jsx.json` joined; on all ten the record `sequenceExplorer.mjs.json` too. No program line clashes.
- **On all ten:** ledger 0 at every step (and for the four on the base), lint 0, 2,949 nearby and tool tests pass, student Home 672,133 bytes, teacher Home 788,451. No full suite was run by me, as asked.
- **Test names removed: none** by any of the ten, by ROW-412-LAPTOP or by ROW-BRIDGE. The same count on #988 gives the 26 names it took out, so it does see a loss. I counted my patches still waiting to land the same way: where a name is taken out, a reworded one for the same thing stands in the same file.

## The lighter Home and the grading fixes, cut for main after polish set A: TAKE, all six

| Patch | sha256 | Tree after it |
|---|---|---|
| HOME-WITHOUT-GRADERS | `ebf1e2e8f89b…` | `9c55f60710b7` |
| GRADER-LOG-AFTER-A-LETTER | `e20cf65d668a…` | `588c5343d34d` |
| GRADER-READER-KNOWS-FUNCTIONS-THREE | `9cdbce19e66a…` | `7b72b4b9a2b1` |
| GRADER-POWER-BASE-IS-ONE-NUMBER | `db0c7f2e1313…` | `a104146885e3` |
| GRADER-NEGATIVE-IN-BRACKETS | `9e5a4c143b85…` | `65603fd420c9` |
| GRADER-FUNCTION-POWERS-IN-FRACTIONS | `65c6189401e8…` | `bcf1943f9e75` |

- **The first five are the cuts I took:** no added or removed line differs outside `docs/`, all trees match, ledger 0 on each, lint 0. My earlier sets of answers (the saved library and 20,000 random pairs among them) get the same marks as the cut I took. 2,684 nearby and tool tests pass.
- **With the four empty-answer patches on the first five:** they apply with no clash, tree `8320d6867061`, ledger 0 on each, lint 0, 2,764 tests pass, and both sets of marks are unchanged. Student Home 672,117 bytes, teacher Home 788,444. Adding the sixth merges without a clash too; I did not run that one.
- **ROW-BRIDGE and ROW-SEQUENCE on the first five:** one ledger record to join, `SequenceExplorer.jsx.json`; no clash in code. **ROW-412-LAPTOP:** none.
- **Not run by me:** the full suite and the emulator tests on these trees.

**The sixth, new.** In the simplified-fraction box a key such as `cln(3)^3` was refused even typed exactly as the key. The limit of degree six counted a function's name as letters; it now counts letters only.

- **60,000 random pairs of my own:** none right before is wrong now. 13,314 became right, each typed exactly as its key, and no altered answer became right. No key is refused for itself now.
- **20 pairs by hand:** eight rewritten forms (`c*ln(3)*ln(3)^2`, `(2cln(3)^3)/(2x+2)`) are now right; another power, function, sign or letter, and a factor left to cancel, stay wrong. An extra 0.000001 is let through, as this box already did for `x`.
- **Very large powers** (`ln(x)^99999`) are refused at once; the slowest answer took 8 ms.
- **Faults:** all 6 of mine go red. The limit taken off denominators alone was not caught at first; the lane added two test lines and cut again (`40f0a87e6868…` and `86dced9d1875…` before). No program line changed.
- **2,375 nearby and tool tests** pass, ledger 0, lint 0, student Home 672,891 bytes.

## The four empty-answer patches, cut for the end of the landing order: TAKE, all four

| Patch | sha256 | Tree after it |
|---|---|---|
| BLANK-SUBMIT-SPENDS-NO-TRY | `107da5381af0…` | `1afa36af69ce` |
| GREYED-SUBMIT-IS-REACHABLE | `ae11036766a5…` | `00732ceea1b2` |
| BLANK-ATTEMPTS-COUNT | `11bb3b223695…` | `7a05fb56a0fc` |
| TEST-BLANK-IS-UNANSWERED | `7608ca8cb605…` | `8f5463434595` |

- **The base, rebuilt from its parts:** #988, #955, #960 and #962 on main `45f9341d7`, #990's after-988 cut, LATE-ANSWER-MOVES, HOME-SAYS-LATE-ANSWERS-WAIT and set A give `c8c7f3daa0b0`, and the four trees come out as stated.
- **Against the cuts I had read, line by line outside `docs/`:** the first differs only in tests (the joined list of students, and a check that the four question types sharing one workspace share one rule). The second and fourth are the same. The third has one import and one call moved to `blankRules.mjs`.
- **The fault I raised is held:** `functionGraph` without its list is now red.
- **Marking:** of 3,327 answers to 227 saved questions, 929 change against that base and every one is an empty or unreadable answer now called empty. Nothing changes between the first patch and all four.
- **All four together:** callables 152 of 152, the six other emulator files the patches touch 31 of 31, the count script 2 of 2, 2,499 nearby and tool tests, lint 0, ledger 0 for each on the one before, `blankSubmit.mjs` passes. No workflow job is lost (9 and 10, as before).
- **First load:** a student's Home 706,766 bytes, 784 fewer than the base; a teacher's 822,716, 774 fewer. The limit is 709,627.
- **Joining.** HOME-WITHOUT-GRADERS and the bracket fix: no clash in code. **GREYED meets ROW-556 in `SystemsWorkspace.jsx`, in two places:** keep ROW-556's input lines (`FRACTION_ENTRY_PROPS`) and GREYED's `SubmitButton` lines. Whichever lands second needs that join and a short check. I have not built it.
- **Not run by me:** the full suite (the lane's, on all four: 23,271 tests, 0 fail, 2 skipped) and the other browser files (the lane's: 95, all pass, on the cut before).

## BLANK-SUBMIT-SPENDS-NO-TRY, joined with late answers (sha256 `809756063734…`, on main `df50a21a8`, tree `4f386c0aa1c9`): TAKE, once the browser drivers are clean

- **The rules moved and none changed.** I compared the rule of every tool, old file against new. The only difference is an empty default that is no longer written out. Through the server's own code, 3,327 answers to 227 saved questions give exactly the same result as the cut I took before.
- **Against main** the same 3,327: 929 differ, and every one is now called empty. (Corrected: I first wrote 907 and 22 others. I had read the wrong column.)
- **Both points I asked for are in, with tests:** the save line tells waiting work before an empty answer, and an empty answer that arrives after the close is refused as empty.
- **A late answer is now read before it is held.** I sent 40,000 odd and broken ones through that step: none makes it fail, so none can get stuck there.
- **Faults of mine, since the lane planted none in the new parts:** nine, eight red. Green: `functionGraph` losing its list of what the screen fills by itself. Raised, not owed.
- **Gates:** 133 of 133 callables, 2,351 of 2,351 nearby tests, lint 0, ledger 0, the untouched-tool browser check passes with 88 lines. Workflow file: 10 jobs before and after.
- **Joining.** With main before #954, #961, #970 and HOME-WITHOUT-GRADERS: no conflict. With #954, now on main: five ledger records, no code. With #988: four more. On the whole approved stack (#954, #928, rows 533 to 556, 40, 573 and HOME-WITHOUT-GRADERS): ledger records only, 2,485 of 2,485 nearby tests, no tool left on the old import, and a student's Home is 672,158 bytes of 709,627.
- **Not run by me:** the full suite (the lane's: 22,913 tests, 0 fail, 2 skipped) and the other 76 browser drivers. The lane had 20 still to end and one, `algebra2RadicalStepAlgebra`, to run again.

## GREYED-SUBMIT-IS-REACHABLE, cut again (sha256 `bc7efb8922ea…`, on BLANK-SUBMIT `425eed29f0d1…`, tree `91a8e9257d45`): TAKE

- **What it does:** in thirteen tools the greyed Submit can be reached with Tab while nothing is entered, and says why it is closed. No server file changes and no mark can.
- **How:** one shared button. It lifts `disabled` only while nothing is entered; after that each tool's own rule holds, as today.
- **Checks:** 2,288 of 2,288 nearby tests; the browser check passes, 201 lines; ledger 0 from main `60a4f37aa`, lint 0, build 0. A student's Home is 691.6 KB, as with the first patch.
- **Six faults:** four red, among them the change undone, which the lane had not run on this cut. The two green: Systems Workspace loses "Use RREF technology first" on its button and no test sees it (words only); and the press is stopped by the tool's own guards when the shared stop is weakened. Raised, not owed.
- **Not run by me:** the full suite (the lane's: 22,574 tests, 0 fail, 2 skipped). Students hear and see it, so it needs the owner's yes.

## BLANK-SUBMIT-SPENDS-NO-TRY, cut again on main (sha256 `425eed29f0d1…`, base `498674247`, tree `90f3fd4f1096`): TAKE

- **What changed since the cut I took:** no line of app or server code, except that the Geometry tool's rule is out because that tool is not on main. One test name goes with it, and the one-line fixture is in.
- **On today's main** (`60a4f37aa`): merges with no conflict, tree `6c4353a9bfcd`. Everything below except the sweep ran there. Ledger 0, lint 0, build 0. The one workflow file changed keeps all 10 jobs.
- **My sweep, on its own base:** 227 questions from the repository's lesson files, 3,327 answers, through the real ingestion code before and after. Empty answers are now refused with no try and no grade. No answer with anything in it changed: 0, text, a ticked box, one box of several, the key, a 20,000-digit number, malformed work.
- **Tests:** 2,241 of 2,241 platform and tool tests; 30 of 30 on the emulator (assignment, Path, Live Challenge, Corrections); 113 of 113 callables; the browser driver passes.
- **Size, corrected:** a student's Home goes from 690.0 KB to 691.6 KB compressed, inside the 693.0 limit; a teacher's grows the same; sign in does not change. The lane measured +1,655 bytes, and that is right. I first wrote 17 bytes: I had counted only the files the opening page names, not those Home loads. The whole app grows about 4 KB.
- **Faults planted:** five of six turn the tests red. The sixth, removing QuestionEngine's own guard on a press, stays green, in the browser driver too. The tool and the server each stop that press as well, so no try is lost. Raised, not owed.
- **Collisions:** #958 (late work held for the teacher) in `App.jsx`, `durableActionOutbox.js`, `saveStatusModel.js` and one test. Both sides must be kept. If one save has both a held answer and an empty one, the held line should win, or a student is not told their work is waiting. #934 and #962 clash in CI lists only; #954, #959, #960 and #961 in ledger records only; #945 and #970 not at all.
- **Not run here:** the full suite (the lane's: 22,565 tests, 0 fail, 2 skipped, on its base) and the lane's other browser drivers.

## BLANK-SUBMIT-SPENDS-NO-TRY, recut (sha256 `c4c01f4a84a8…`, on main `32a5b9bb4` with GEOMETRY-A and TOOL-FEEDBACK, tree `8be7a00bddab`): TAKE

I compared it line by line with the cut in the next section. In the server's code only one thing is new: the Geometry tool's rule for what counts as blank. So the marking results there still stand.

- **All three tests I asked for are in.** I put the faults back that nothing caught before. Refusing work that is right as it opens now goes red for an assignment and for the Path. So does Recovery counting an empty answer. The Live Challenge test has its new sentence and passes.
- **The save line is new and right.** An older page's queued empty answer is now said to be empty, not that the assignment is gone. Any other refusal, alone or beside an empty one, keeps its words.
- **Planted faults:** 10, all red.
- **Gates here:** trees and sha256s match for all three patches; ledger from main 0, lint 0, build 0, first load within its limit. 50 of 50 emulator tests in the files that name blank answers. Its browser check passes. **Not run by me:** the full platform suite on this cut. The lane's is clean (22,133 pass, 2 skipped).
- The two patches behind it have the same lines as before, apart from their ledger records.

## CONTENT-FIXES-5-TAGS (sha256 `8adae35af667…`, tree `ba618da98`), and the keys in CONTENT-FIXES-3-WORDING (sha256 `fcf3825ec402…`, tree `bf18bda3c`): replaced; the TAKE on 3-WORDING was wrong

The words are with audit eight. I applied patches 3, 4 and 5 in order; all three trees match, and each one's ledger is 0 on its own base.

- **The seven rewritten Grade 8 questions:** I read each and worked it by hand. The keys are right and no other choice is right. With the three retagged questions beside them: 1,347 draws through the server's grader, every key accepted, 4,373 wrong answers refused, no two choices alike.
- **Every question patches 3 to 5 touch:** 14,774 draws. No typed or chosen key is refused. 34 "wrong" tries were accepted, and all of those I looked at are the same answer in another form, such as `x` for `x^1`.
- **The intercepts question that is now plotted:** 150 draws. The right plot is right every time; swapped points, swapped coordinates, a wrong sign and a blank are wrong every time.
- **The ladder and the discount:** worked by hand, right.
- **To correct in the note for patch 3:** it says the key changes in seven families. With the same draws, the key changes in 39 versions. In most, the rule is the same and only the numbers drawn are new, because zero terms are now left out or tax rates are more real. ~~No key is wrong.~~ One key was wrong; see the recut above. The words "in seven" are wrong too. Patch 4 also changes the numbers of one, `mm_gen_6_6_4G_fraction-money`; the rule is the same.
- **Planted faults:** I broke seven of the new keys at once (a triangle's angle, a segment's length, a reflection called a rotation, the ladder, the discount and two more) and ran the 102 test files that read the question bank. Three went red, and only because the files' bytes had changed. Rebuild the copies and nothing would be red. **Suggested, not a condition:** one test that works out each new key from the question's own numbers.
- **Work in progress:** not checked by running. The questions' ids and families do not move.
- 463 of 463 in the test files the three patches change; lint 0. **Not run by me:** the full platform suite. The lane's is clean on this tree.

## SYSTEMS-3X3-LESSON-TEST (sha256 `f93f0a3a6134…`, on SYSTEMS-3X3-LESSON): TAKE

It closes what I raised on the lesson. Every equation printed in a worked example is now checked at the solution, and each combined line against the two it came from. 12 of 12 pass. Three wrong lines of my own each turn it red.

## GRADES-6-8-5-circle-graphs, fourth cut (sha256 `b8d54e3ab7b5…`, tree `dc6b31b8e093`): the TAKE carries over

Only the drawing, its test and its ledger record changed. 38 of 38, ledger 0, off build the same as without the patch. The lane's full run is clean.

## The four blank-submit patches (`claude/lane-blank-submit` at `b5f822a17`)

In order: TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE, BLANK-SUBMIT-SPENDS-NO-TRY, BLANK-ATTEMPTS-COUNT, TEST-BLANK-IS-UNANSWERED. Base `53cb8403cfd7`. All four sha256s and trees match (`34f0577f5b1b`, `1e1a2eeeb1ce`, `fa1e52b06f5b`, `0f677c595727`). Ledger 0, lint 0.

**BLANK-SUBMIT-SPENDS-NO-TRY: TAKE WITH CHANGES. Owed, tests only:**

1. `tests/integration/liveChallengeSolverTimeout.test.mjs`, "an empty timeout payload is rejected", now fails every time and passes on the base. It looks for the old sentence. The answer is still refused and nothing is recorded, so the test's sentence is what must change.
2. A test that work which is right as it opens is never refused, for assignments and for the Path. With either guard taken out, right work is refused and everything I ran stays green.
3. A test that Recovery refuses an empty answer and keeps the question open. With the refusal taken out, 650 Recovery tests and the emulator files named for Recovery stay green.

**The fault I found earlier is fixed.** The mapping tool's rule now ignores only the question's `id`. Putting the fault back turns two tests red.

- **No answer is thrown away:** I kept every value a student entered, at any depth, alone and in random groups: 14,089 tries over every tool scene. The rule called nothing blank that a student could really have entered.
- **No mark moves:** 6,860 pieces of work through the old and new graders. 6,858 are identical. The other two are untouched screens the old grader called finished, so a deadline could have handed them in. The Path's marks are the same on all of them.
- **What is refused that used to earn something:** an untouched rewrite (75%), an untouched "identify the transformation" (25%), and a 3-by-3 matrix with only the calculator pressed (33%).
- **Older and hostile clients:** an empty response that claims to be right used to be recorded as 1 try with up to 90%. It now records nothing. Broken, oversized and missing responses do exactly what they did. The current client cannot send real work as an empty value.
- **Nothing stored is changed.** The grade record is the same, byte for byte, after a refusal.
- **Emulator:** 463 tests in the files that reach the changed server code; 462 pass, and item 1 is the one that fails. The count tool's own suite: 2 of 2.
- **Its browser test:** passes, and goes red with the screen's three guards taken out.
- **First load:** 431,503 bytes, the same as the base.
- **Planted faults:** 17. 14 red; the 3 green are items 2 and 3.
- **TEST-BLANK-IS-UNANSWERED, switch off:** each new line returns what was there before; read, and the secure Test emulator files pass. Shipping it on, or calling work with credit unanswered, goes red.
- **BLANK-ATTEMPTS-COUNT:** read only. It asks for the project name twice, writes nothing and prints counts by district and kind of work.

**With other lanes' patches:**

- **The ten current patches on `32a5b9bb4`:** two ledger pages collide, `intervalNumberLine.mjs.json` and `LiveChallengeStudent.jsx.json`. Keep both sides. Tree `4b2a4566b5bb`, ledger 0, lint 0. Place a Point needs nothing more.
- **GEOMETRY-A-SHAPES-ON-THE-PLANE:** its tool has no `blank` rule, so with `NEW_COURSES` on it cannot load at all; two of its test files fail. Whichever lands second must add `blank: ANY_ENTRY` to `declarations/planeFigures.mjs`. With that line its three test files pass and all five of its screens open as blank. The lane's own "every tool" test does not notice the missing rule, because it judges any tool behind a switch by the calculator tool's rule. Suggested: use each tool's own.

**Full platform suite of the four with the ten patches, on tree `4b2a4566b5bb`: 22,284 tests, 22,282 passed, 0 failed, 2 skipped; exit 0.** The test over its time limit in the lane's own run passed here. Item 1 above is in the emulator suite, which this run does not include, so it is still owed.

## CLIENT-VERDICT-NEVER-KEPT-ON-REPLACEMENT (sha256 `ce00e34aba2c…`, on main `32a5b9bb4`, tree `a2c916d35918`): TAKE

**Full platform suite, with GRAB-THE-GRAPH patches 1 to 3 on top (tree `b9cf5af8a317`):** 22,123 tests, 22,121 pass, 0 fail, 2 skipped, exit 0.

The patch is about what the server records when a student asks for a new version of a question. The details were sent by message.

- **The fault is real.** 1,152 requests through the real server code: eight roles, six kinds of stored record, six version numbers, four claims. On main 480 go wrong.
- **The patch closes it.** None of the 1,152 does. 1,088 change nothing. The other 64 are honest resets (question used up, version moved forward), and each starts from zero tries and no credit whatever was claimed.
- **An honest student loses nothing.** The button shows only when a question is used up. If the last try has not reached the server yet, the request waits for it (`awaiting-earlier-attempt`) and is then honoured.
- **Raised, as on main:** a forward version number is not bounded. 99 is accepted on a used-up question.
- **Planted faults:** 8. 7 red. 1 green: holding the request for the teacher instead of closing it.
- **Gates here:** ledger 0, lint 0, build 0 and the same built files as main; its tests 6 of 6; callable emulator suite 104 of 104. **Still to come:** the full platform suite.
- No stored work is regraded. Credit already claimed this way on main, if any, stays.

## GEOMETRY-B-PROOF-BUILDER (sha256 `0db07ae4ef65…`, on GEOMETRY-A2 `711c12670231`, tree `43408d81afad`): TAKE, switch off

Three kinds of question: write a proof, put its lines in order, link its steps. The author stores every step that counts.

- **The mark:** 45,168 answers to the six example proofs, judged by my own reading of the stored steps: every order of the two ordering proofs (840), 20,328 link answers, 24,000 written proofs, half of them with one thing changed. The classroom grader, My Math Path and my judge agree on every one.
- **The six proofs are sound.** I read each step and reason. The steps given as wrong are not provable from what is given.
- **Broken or hostile answers:** eleven shapes, among them 5,000 lines and names like `__proto__`. None is right and none throws.
- **The browser** is sent no steps, no author ids and no solution.
- **Owed before the switch goes on: the message can name the wrong line.** The grader drops blank rows before it numbers the lines. With row 1 right, row 2 blank and row 3 wrong, the student is told "Look again at line 2". Number the lines by the row they are in.
- **The stated risk stands:** a right step nobody stored is refused. In the third example, ∠A ≅ ∠C from the congruent triangles is one, though it is not needed there. The wording never calls a step false. Each proof needs a teacher's read.
- **Raised:** partial credit counts free lines. One given written down scores 50, three lines that cost nothing score 75, though the answer is not finished. The app may stop an unfinished answer before it is sent; the server records it.
- **Switch off:** built files are the same as main `d542afea7`, and the server says `unsupported-type`, so nothing is marked.
- **Planted faults:** 16. 15 red. The green one changes nothing that can be seen.
- **Gates here:** ledger 0 against main, lint 0, build 0, 125 of 125 in its tests and those beside it. **Not run by me:** the full platform suite (the lane reports 22,145 passed, 0 failed, 2 skipped) and the screens.

## CONTENT-FIXES-2-COURSE (sha256 `70b131577ec0…`, tree `9a4e568d9b2a`): TAKE for the answer keys

It applies on main `4d3a1e29f` with LESSON-MARKING, PATH-MARKING and 1B-GRAPH-ESTIMATES, each giving its stated tree. I read every changed line in both.

- **My Math Path:** all 39 changed families, up to 120 draws of every version, issued and graded by the real server. Every key I could type is right, and every other choice and each near number is wrong. No choice appears twice and no blank is left in the words. Two families are answered with a tool (A.3D graph, A2.8B regression); only their words change, and I did not work those tools.
- **By hand:** the fair now works (261 adults, 188 children; with $2,768 it was not a whole number). The table of f and g, the asymptote, the conjugate and the square-root question are right.
- **`m3t2l2-cw-9`,** where `x + y = 5` used to be right for the money: now only the expression is. `4(x+y)` and `8(x+y)/2` are right, `x+y` and `20` wrong. A student who still types `4x+4y=20` is stopped by the page before a try is spent.
- **The note is wrong in one place:** it lists `correctDomain` on seven DOL 1 questions as changed here. That came with LESSON-MARKING. This patch changes only one prompt in that file.
- **Raised, wording:** `m3t2l2-cw-9` still asks about "the two equations" and "the money equation", which the student no longer writes. The regression question (A2.8B, version 2) now prints a, c and b with its sign changed, so it can be answered without the data.
- **Planted faults:** 7. 6 red. 1 green: the sign in a wrong claim the question quotes; no key depends on it.
- **Gates here:** ledger 0 on its base, lint 0, build 0. **Not run by me:** the full platform suite (the lane reports 22,267 passed, 0 failed, 2 skipped).

## GRADES-6-8-5-circle-graphs, third cut (sha256 `1907600ffb59…`, tree `27b3d8623c2c`): TAKE for the keys and the server half, switch off

Replaces `ed29b266ca7d` and `9b67e65d3d2f`. The verdict below carries over; I ran its checks again.

- The whole is never 100 now (0 of 900 draws), and no percent on the graph is the answer.
- 1,500 draws right, every usual mistake wrong, nothing extra sent to the browser.
- All 15 planted faults are red; 7 were green before. Its tests 38 of 38.
- The off build is byte for byte patch 3's. Ledger 0 against main, lint 0, build 0. The full suite ran on the first cut only.

## GRAB-THE-GRAPH patches 2 and 3 (`35f2d278e973…`, `2350efb2d4fc…`, tree `be671976e976`): the owed item is closed

- After Submit the student is now told what to compare, or that the graph matches, with the lab's own words. The hints are back too. No grading code changed.
- Its browser check passes here, with the new scenes for the message and for a drag the browser cancels. Its tests 16 of 16.
- Switch off: the built files are the same as main `32a5b9bb4`. Ledger 0, lint 0, build 0.

## AUTHORING-CARDS (sha256 `4fa4932d6b61…`, on main `3c11bfcef` after the five AI patches, tree `c7b8ac2c8d2d`): TAKE, switch off

A card with an example for each of 70 student actions, for the AI's instructions. Behind `AUTHORING_CARDS`, off. It changes no marking and calls no provider.

- **Switch off:** 23 texts compared with the base (nine course values, with and without Live Challenge, and every repair slice). All the same, letter for letter. In the build one file changes size, `externalAiJson`, 58,907 to 79,446.
- **The mathematics:** I worked every example by hand. No right answer in the fixtures is wrong mathematics.
- **The list of marking faults is honest.** With my own numbers, `analyzeData` marks "linear" wrong on real data, and still does when `expectedModel` is given. `solveLiteral` gets no mark even when `acceptedAnswers` is given. One word to correct: the server says "not marked, no answer key" for `solveLiteral`, not "wrong".
- **The held-amount test** is right: 3,000 letters are 1,000 tokens, plus 3,000, at 3 is 12,000; 30,000 at 15 is 450,000; together 462,000.

An AI will copy a card's fields with other numbers. So I built more questions with my own numbers and marked 70 hand-worked right answers. Most are right. These are not.

**Owed before the switch goes on**

1. **Right answers marked wrong when the answer is a fraction or a root.** These are plain typing boxes, and only a decimal is taken. The marking fault is on main today; nothing on the cards steers an AI away from it.
   - `analyzeComplex`, z = 1 − 2i: `√5` and `sqrt(5)` are wrong; `2.236` is right.
   - `solveExponential`, 4^(2x) = 8: `3/4` is wrong; `0.75` is right.
   - `solveLogarithmic`, log₂(3x + 1) = 3: `7/3` is wrong; `2.333` is right.
   - `exponentialLogBridge`, 2 to the power −3: `1/8` is wrong; `0.125` is right.
   - Either the grader reads them, or the cards ask for numbers that give whole answers. The first is better, and belongs to the tool-sample lane or whoever owns those tools.
2. **`findInverse`: the card describes a different question.** It says "Finds the inverse of a function", with the prompt "Find the inverse of f(x) = 3x − 7". The screen never asks for a rule. It asks for f⁻¹ of one number, and the answer is always the x the student started from. The card should say that.
3. **A prompt that disagrees with its numbers is not caught.** I changed a prompt to x² + 7x + 10 with the key left at x² + 7x + 12, and did the same on two other cards. All tests stay green. The prompts are right today.
4. `MARKED_WRONGLY_TODAY` must be empty, as the lane says.

- **To note:** `operateOnFunctions` marks the factored product `(x+2)(x−3)` wrong. The screen says "simplify", so this is a choice, not a fault.
- **Planted faults:** 12. 6 red. 6 green: the three prompts in point 3, a wrong field name in a "Supply" line, a wrong minimum in a "Supply" line, and the companion action (`readGraph`) dropped from the printed example. That last one matters: the cards say five of the actions do not work without it.
- **Gates here:** ledger 0, lint 0, build 0, its tests and the two beside it 25 of 25. Full platform suite: 22,165 tests, 22,163 pass, 0 fail, 2 skipped, exit 0. **Not known:** whether the cards lead an AI to write better lessons. No AI has read them.

## GRADES-6-8-5-circle-graphs (sha256 `ed29b266ca7d…`, on main `d542afea7` with patches 1 to 3, tree `235e268e4f25`): TAKE for the keys and the server half, switch off

Circle graphs for 7.6G: five drafts, one new kind of display, and one name added to the list of what the server may send. Behind `PATH_DATA_DISPLAYS`, off.

- **Keys:** 300 draws of each question, 1,500 in all, worked out from only what the browser is sent. Every right answer is marked right. The ratio is right as read, in lowest terms, as `\frac` and as decimals. Every answer is a whole number where it should be.
- **Wrong answers:** 5,520 usual mistakes on the four number questions, and three wrong ratios on each draw of the fifth. None is marked right.
- **Explanations:** every number in them matches my own working on all 1,500 draws.
- **The browser** was sent no key, solution, feedback or generator numbers.
- **A bad graph:** 50 parts, parts that are not a list, an empty part and a negative number are all refused. An extra `expected` or `answer` written on a part is not sent.
- **Switch off:** none of the five can be issued. The off build is byte for byte patch 3's (783 files).
- **Raise 1, before the switch goes on:** in `circle-part`, `circle-whole` and `circle-two-parts` the whole group is 100 in 94 of 900 draws. A student who only copies the percent is then right (in `circle-whole`, one who answers 100 because a circle is 100%). Leaving 100 out would fix it.
- **Raise 2, before the switch goes on:** 15 planted faults, 8 red, 7 green. The green ones are three wrong lines in explanations (wrong arithmetic, wrong answer, ratio upside down), three limits moved by a step (a part under a tenth, six parts, eleven letters), and the percent sign lost from the screen reader's table. All are right today; the test does not hold them.
- **Note:** a ratio typed with a colon (`40:20`) is marked wrong. The question says "Write it as a fraction", so that is fair.
- **Gates here:** ledger 0 against main, lint 0, build 0, its test file 36 of 36. Full platform suite: 22,168 tests, 22,166 pass, 0 fail, 2 skipped, exit 0. **Not run by me:** the screens.

## GRADES-6-8-4-shapes-8-10C-drafts, second cut (sha256 `a353d51bc672…`, tree `cc7b7759bb02`): TAKE

Replaces `f555d59b421e`. The only changes to the questions are the reworded hint and `dx != dy` on the three slides.

I ran every check below again. 3,000 draws: every right answer right, and now none of the 5,700 wrong ones is marked right. 9,000 statements true, nothing leaked. All nine planted faults now fail its test (15 of 15 without them).

## GRADES-6-8-4-shapes-8-10C-drafts (sha256 `f555d59b421e…`, on GEOMETRY-A2, tree `35a3041179cf`): TAKE

Ten grade 8 drafts for 8.10C and their test. They are in neither bank, and with the switch off, as shipped, none can be issued.

- **Keys:** 300 draws of each question, 3,000 in all. My own solver read only what the browser is sent and worked out each answer. Every one is marked right by My Math Path and by the classroom's grader.
- **Wrong answers:** 5,700 tried (moved the wrong way, turned the wrong way, the wrong axis, x and y traded). 33 are marked right, all on slides. The ones I looked at move the same distance both ways, so trading the two numbers changes nothing: the mark is correct. Asking for two different numbers would let those questions catch that mistake.
- **The browser** was sent no moves, solution, feedback or generator numbers in any of the 3,000.
- **Explanations:** I checked 9,000 statements in them (coordinates, turns, axes, slides) and in the prompts against my own working. None is wrong.
- **Before they go in the bank, one hint:** `place-reflection` asks "Which vertex is closest to it?" In 215 of 300 draws two vertices tie, so there is no one answer. "How far is each vertex from it?" would always work.
- **The gap the lane names is real,** and belongs to the tool's own patch: the quality check calls all ten "missing-grading". The test filters that one code only, and says why.
- **Planted faults:** 9. 4 red. 5 green, all in words the test does not read: a wrong A or a wrong change in an explanation, a headline naming the wrong direction, a hint that gives the axis, and a prompt that states A wrongly on `name-the-move`. The words are right today. Worth a check before the bank, the prompt first.
- **Gates here:** ledger 0 against main, lint 0, 13 of 13. **Not run by me:** the full suite (the lane reports 22,137 passed, 0 failed, 2 skipped) and the screens.

## PLANE-SPACE-1-SWITCH (sha256 `ac8ac5406d41…`, on main `32a5b9bb4`, tree `e8efa1fd451f`), grading half: TAKE

This patch adds the switch, the tool's place in each list, and the arithmetic. It marks nothing: every answer comes back ungraded.

- **The arithmetic is right.** I wrote my own check a different way (by minors) and ran it on 199,452 sets of three planes: how each pair meets, how all three meet, the shared point as exact fractions, and all four build goals. No disagreement.
- **Replaying moves:** 37,464 random lists of moves. The solution of the system is always kept, a refused move changes nothing, and the question's own numbers are never altered. Text for numbers, a plane added to itself, times 0, uneven division and a million moves are all refused, the last in a quarter of a second.
- **Switch off:** my two builds, main and the patch, are byte for byte the same (783 files). An answer to a Plane Space question is held for the teacher, with work or without, even when the browser claims it is right.
- **Switch on, this patch alone:** an answer with work is held. With no work sent it is recorded as today's tools record it (I ran one beside it).
- **Gates here:** ledger 0, lint 0, 31 of 31 of its own tests, 195 of 195 in the ingestion, grading, question value and tool list tests nearest it.
- **Planted faults:** 16. 14 red. 2 green, both for patches 2 and 3 to cover: the grader marking everything right (it has nothing to mark yet), and "passes through the point" not checked on plane C.
- **Landing:** on the ten patches it clashes in `vite.config.js` (imports next to each other), the page of switches and three ledger pages. Keep both sides, but import `CALCULATOR_TECHNIQUES` once: keeping both lines as they are imports it twice and the build cannot start. Merged so, with Grab the Graph and the 3×3 lesson on top, 58 of 58 of their tests pass.
- **Raised, not owed:** a "turn" question may use numbers up to 99, but an answer may hold only 40 moves with multipliers up to 12. A simple method of mine solved every question with numbers up to 5 (longest 24 moves). With numbers up to 10 it needed more than 40 on 41 of 3,859; with larger numbers it mostly failed. That does not prove those questions cannot be done, but Pre-Flight could ask for smaller numbers.
- **Not run by me:** the full suite (the lane reports 22,115 passed, 0 failed, 2 skipped) and the emulator, which patch 6 brings.

## GRAB-THE-GRAPH (sha256 `b5f1e00a8a3e…`, on main `32a5b9bb4`, tree `87393e2d3273`), grading half: TAKE; one thing owed before the switch goes on

- **Owed before `GRAB_THE_GRAPH` is turned on: the lab's own message after Submit is gone.** The new panel takes the place of the whole old one, and the old one held the message. I opened the same question with the switch off and on, in the real question page. After a wrong answer, today's panel says "Not yet. Compare one parameter at a time. Change only a, then h, then k, and watch what each one changes." With the switch on that is missing, and only "Not quite. You have 3 tries left." stays. After a right answer, "Correct — every transformation feature matches." is missing too. The handoff does not mention it. Wanted: the same message in the new panel, with a test that fails without it. Hints still work.
- **The grade does not change.** Nothing under `functions/` is touched, and the answer sent is a, h and k as text, as now.
- **Every target can be reached.** I made 9,971 targets of my own on seven windows (up to 50 each way, one with half-unit edges, one not centred) and dragged both handles to each. The server marks all of them right, rounding included.
- **Near misses:** 58,417 graphs one grid step off. 137 are marked right. In the ones I looked at, the graph is almost flat (a near 0.035), inside the 0.02 the grader has always allowed; the same numbers typed today are marked the same way.
- **Switch off:** my two builds, main and the patch, are byte for byte the same (783 files).
- **Work in progress:** the saved draft is the same three numbers, so a student's work opens the same way with the switch on or off. A drag still held when time runs out is not in the answer; the lane says so.
- **Gates here:** ledger 0, lint 0, 43 of 43 in three test files, the lane's browser check 58 of 58. On the ten patches only the page of switches clashes, where both sides stay; the lane's two test files pass there.
- **Planted faults:** 12. 7 red in the platform tests. Of the other five, the browser check catches three (a handle that does not save a, h and k swapped, no Check). No automatic run includes that check, so CI would not see those three. Two stay green everywhere I ran them: a target whose k is between grid lines is offered handles that cannot reach it, and a cancelled drag is kept. Each is worth a small test.
- **Not run by me:** the full suite (the lane reports 22,114 passed, 0 failed, 2 skipped), touch, and anything about how the screen looks.

## SYSTEMS-3X3-LESSON (sha256 `968f4b89dca5…`, on main `32a5b9bb4`, tree `1b973d894`), keys: TAKE

- **The new key is right.** `3x3-d1-dol-2` asks where (5, −3, 1) is. By my own arithmetic it makes the first two equations true and misses the third by 9, so "On planes 1 and 2 only, so it is not a solution" is the one true choice.
- **The other three keys did not change.** In `cw-1`, `cw-3` and `pr-4` the same four choices move, and the right one is now in place 3, 2 and 4. Through the real import and the server grader, on main and with the patch, every choice of all four questions is marked: one right and three wrong each time. An empty answer, a list position in place of the words and 200,000 characters are never right.
- **Nothing else that is graded changed.** I compared all 13 questions. Outside those four, only prompts, hints and examples differ; every system of equations is the same.
- **Hints and worked examples:** I worked every line of both examples and checked each hint against its own equations. All are true, and none gives an answer.
- **Work in progress:** the app does not bundle this file, so merging it reaches nobody. A published assignment keeps its own copy. None of the old choices of `dol-2` would be right on the new question, so an old answer must not be carried onto it; nothing in the patch does that.
- **Gates here:** ledger 0, lint 0, 42 of 42 in its four test files, and no clash with the ten patches (the same 42 pass there).
- **Planted faults:** 6. 4 red, the wrong key for `cw-3` among them (caught by an older test). 2 green: a wrong back-substitution line in the worked example, and a hint naming a term that is not in the equation. Raised, not owed.
- **Not run by me:** the full suite (the lane reports 22,105 passed, 0 failed, 2 skipped), the build, the screens.

## GEOMETRY-A2-ISSUED-AND-STANDARDS (sha256 `ec2dcc41375c…`, on GEOMETRY-A, tree `711c12670231`): TAKE; one thing owed before the switch goes on

- **Owed before `NEW_COURSES` is turned on: no length limit on a typed rule.** Every ordinary answer box refuses more than 240 characters before reading them (`refusesTypedEntry`, `functions/shared/typedEntryGuard.mjs`). "Write the rule" hands what was typed straight to the expression reader. Through the real My Math Path marker, `(x+y+1)` repeated to 798 characters takes 1.7 seconds, 1,596 takes 13 and 2,198 takes 34, so one signed-in student could keep a server function busy. The lesson's grader has it too: it came with GEOMETRY-A, and I missed it there.
  - Wanted: `writeRule` asks the same guard first, with a test that a long rule is refused quickly.
  - While there: `x+1.` with a full stop is marked wrong here, and right in an ordinary box.
- **The grader moved and did not change.** 3,604 questions of my own making, 20,378 gradings before and after the patch: all identical. My own geometry, written separately, agrees with each: every right answer right, no wrong point or rule right.
- **My Math Path marks as the lesson does:** the same verdict and score on all of them, and the two sums agree on 20,000 made-up lists of parts.
- **The answer stays on the server.** In 3,604 issued questions, no move as data, no planted secret and no corner of the answer reached the browser's copy.
- **The item generator:** 5,000 items in each tier. I read each prompt's English back into moves and worked out the answer myself; all 15,000 agree. The same seed gives the same item, a corner one square off is always wrong, and none failed to be made (slowest 8 ms).
- **Hostile responses:** null, lists, text for numbers, infinity, 300,000 moves, a million-digit number: refused or marked wrong in under 0.2 seconds. Only the long rule above is slow.
- **Switch off:** my two builds, main `d542afea7` and the patch, are byte for byte the same (783 files). The exports of the five shared files it touches are equal.
- **Gates here:** ledger 0 against main, lint 0, 144 of 144 in the 13 test files nearest it, the Path contract tests among them.
- **Planted faults:** 15. 12 red. 3 green, and none can give a wrong answer credit.
- **With the other patches:** both Geometry patches go on the ten patches with small clashes that keep both sides: two test fixtures, one import list in `pathToolContracts.mjs`, one plan page and three ledger pages. Merged so, lint 0 and 237 of 237 nearby tests pass.
- **Not run by me:** the full suite on this patch (the lane reports 22,124 passed, 0 failed, 2 skipped), the browser test, the emulator, and the wording of the 106 standards against the state's text.

## TOOL-SAMPLE-NEVER-GRADED, final cut `ffb0148502af` (patch sha256 `ba00b6810b10…`, base `3c11bfcef`, tree `2b0e83a0ca0e`): TAKE, switch off

**Full platform suite, mine, on that tree:** 22,266 tests, 22,264 pass, 0 fail, 2 skipped, exit 0.

Only the list of what a tool needs (`toolQuestionData.mjs`) and its tests changed since `7bee369ae`, apart from the ledger and the docs. I ran the checks of the next section again on what changed.

- **What I asked for is in.** A number that is written but cannot be read is now a gap. f = `"1/2"`x + 1 used to score a right answer 0; with the switch on it is now held for the teacher (`tool-data-missing`). So are `"−3"` with a typeset minus, `"abc"`, a blank, `true`, null and a number too large to hold. `0.5` and `"0.5"` are read as before.
- **Every number of the lane's complete questions, rewritten 12 ways** (4,904 tries): none that is not a number, and none written as a fraction, in LaTeX, with a decimal comma or a typeset minus, is accepted with a changed key. The leftovers do no harm: a number inside its own brackets (`[[1], 7, 12]`) is read as that number and marked right.
- **No content of ours is newly refused.** The repository's lesson files import exactly as on main (70 accepted, 193 refused), and 46,788 questions made from 7,803 Path and test-prep templates have no gap.
- **Switch off:** 146,220 recorded gradings, the same as main.
- **Emulator:** 101 of 101 callable tests, and 15 of 15 in the files that name the changed code directly.
- **Planted faults:** 28, the 16 from before and 12 new. 25 red. 3 green: a family on `target.type` (as before), and two numbers dropped from the list, `targetN` in the sequence explorer and `parentPoint` in the transformations lab. The code reads both today; no test holds them. A test that takes each line of the list in turn would.
- **Gates here:** ledger 0, lint 0, build 0, its four tests 160 of 160. **Still to come:** the full platform suite (running).
- **Still open, not in this patch:** IMPORT-KEEPS-EVERY-NUMBER. Until it lands, a linear `h` is lost at import and nothing can see it.

## TOOL-SAMPLE-NEVER-GRADED, final cut `7bee369ae` (patch sha256 `327d47645668b0f9…`, base `4d3a1e29f206`, tree `b13376548127`): TAKE WITH CHANGES

All seven items owed at `f40ac9822` (next section) are closed; I ran each again through the import, the grader and the emulator.

- **Owed: a number that is written but cannot be read is not a gap.** Where a field has an agreed value (a = 1, h = 0, k = 0) or sits in a list of coefficients, only a missing number is looked for. An author who writes one half as `"1/2"`, in quotes, gets no refusal and no warning.
  - `f = {type: linear, a: "1/2", h: 0, k: 1}` imports, is stored with `a: null`, and the student's screen says **f(x) = x + 1**. With `g(x) = x + 3` and x = 2, the right answers 3.5 and 5 score 0 and use up a try, **with the switch on**. The same question with `0.5` scores 100.
  - `(x + "1/2")(x + 2)` is drawn as **(x)(x + 2)**.
  - Through the real import, one number at a time over the lane's own complete questions: `"1/2"` is accepted without a word and gives a different key in 19 places, `"−3"` (a typeset minus) in 18, and `"abc"` in 38. A further 59 to 67 places accept each without a word, with no key I could compare. They are in Inverse & Composition, multiply, divide and factor, matching cards, function builder, sign analysis, the matrix lab, and the graph questions.
  - Main does the same today; the patch does not make it worse. But "numbers it cannot read" is what the patch is for, and its own reason for refusing `slope` in place of `a` fits this too: the agreed 1 would stand in for a number the author did write.
  - Wanted: a number that is given and cannot be read is a gap in every field and list the tool reads, with a test that writes each number of the complete questions as text. A field left out keeps its agreed value.
- **Owed by whichever lands second:** a row for `graphing2: storyHints` (Grades 6–8 patch 1). The field test goes red without it. Shapes on the Plane needs a row for its tool and its three student actions, seen only with the new-courses build flag on: 7 tests go red then, none with it off.
- **Switch off, the same as main:** 2,070 gradings, identical. First load the same 431,503 bytes in 19 files.
- **Switch on, emulator, real callable:** six responses to questions with a gap (right-looking, plain text with the browser's "correct", null, 600,000 characters, malformed) are all held for the teacher, with no try used. Complete questions are marked as before.
- **No content of ours is newly refused:** the repository's lesson files import exactly as before (70 accepted, 193 refused, on both sides), and 47,046 questions generated from the 7,846 Path and test-prep templates have no gap (30 more draws gave no question).
- **Planted faults:** 16. 15 red, among them a grader that starts to read a new field with no row. Green: a family on `target.type` counted as the question's own. The code is right; no test holds it.
- **Gates here:** ledger 0, lint 0, build 0, the patch's four tests 153 of 153, and the 20 emulator files that reach the changed server code 170 of 170.
- **With the other patches:** on the ten patches it applies cleanly. With the four blank-submit patches the code merges and five switch-ledger pages need both sides kept; then ledger 0, lint 0, and 160 of 160 across both patches' tests that I ran.
- **Not run by me:** the full platform suite and the full emulator suites on this cut. The lane reports 22,244 passed, 0 failed, 2 skipped, and 676 of 676, on the commit before its last. I will run the full suite on the recut.

## TOOL-SAMPLE-NEVER-GRADED at `f40ac9822`: TAKE WITH CHANGES

The six items owed at `89712743a` (next section) are closed; I ran each again. Base `53cb8403cfd7`; it also merges with `4d3a1e29f`.

- **Switch off, the same as main:** 2,070 gradings, identical. **Switch on,** in the emulator through the real callable: every question with missing numbers is held, for 12 stale and hostile responses.
- **Planted faults:** 27. 24 red. 3 green: two change nothing, one is item 7.
- **Owed,** from going through every field each grader reads:
  1. A Transformations question with its exponential or logarithmic family on the question itself and no base is drawn with base 2.
  2. A Transformations match question with its family on the target is read as quadratic, and so is one with no family at all.
  3. An inverse or composition question whose functions have no type is read as linear: `{a: 3, h: 0, k: 1}` becomes 3x + 1.
  4. A matching question's exponential or logarithmic graph with no base is drawn with base 2.
  5. An inequality with no slope or no intercept is read as 0.
  6. A polynomial graph question with a root's value missing. Shown at the tool's own check, not through a full import.
  7. A test that a question replaced by the teacher is not held.
- **Not run:** the full platform suite, the full emulator suites, lint and first load. They wait for the gated cut.

## Earlier: TOOL-SAMPLE-NEVER-GRADED (`claude/lane-tool-sample-never-graded`, read at `e8f695d15`, rechecked at `89712743a`): TAKE WITH CHANGES; not gated by its lane yet

No patch file or sha256 has been given yet, so this is a reading of the branch, on its base `d542afea7b2f`. It does **not** merge cleanly with main `53cb8403cfd7`: #895 added the same switch ledger record file for `QuestionEngine.jsx`. The code itself merges.

**With the switch on, two kinds of student are still marked against the tool's own numbers.** Both shown through the real `ingestStudentSubmissions` in the emulator:

| Question | Student sends | Switch off | Switch on |
| --- | --- | --- | --- |
| Factoring, `coeffs` for `coefficients` | The example's answer | right, 100 | held, `tool-data-missing` |
| The same | The author's right answer | wrong, 0 | held, `tool-data-missing` |
| The same | An older app's plain answer, with "correct" from the browser | right, 100 | **right, 100** |
| f(x) = 3^x with its base misspelt, f(g(2)) | 9, the right answer | wrong, 0 | **wrong, 0** |
| The same | 4, from the tool's own base 2 | right, 100 | **right, 100** |

- **Owed:**
  1. Hold every submission on a question with missing numbers, whatever shape the response has. Today the check is only on the newer path.
  2. Treat a missing base as a missing number. All 113 exponential and logarithm functions in the committed JSON files have one.
  3. Two more silent choices: a sequence that does not say which kind it is becomes arithmetic (`{ type: 'geometric', first: 2, change: 3 }` is accepted, and 2·3^(n−1) is marked wrong); an inequality system with no `relation` is read as ≥.
  4. Tests that name which single fields must be refused. Today they ask the code under test. Five fields or checks deleted from it one at a time stay green (`compareN`, `h`, `quarterTurns`, `w`, the finite check).
  5. A test for the secure exam exemption: removing it stays green.
  6. A re-cut on current main.
- **Switch off, on the server: the same as today.** Identical output on 2,070 gradings (93 complete questions and every empty tool mode, 10 pieces of work each) and on 12 hostile or stale submissions. Only an exact `true` turns it on.
- **Not behind the switch, as the lane says:** import and Pre-Flight refuse such a question at once, and a teacher's preview says "Example only".
- **Stale or hostile clients, switch on:** the wrong tool or a newer contract is held, as today. Empty, oversized and unreadable tool work on such a question is held.
- **Planted faults:** 21, run against the lane's two test files at `e8f695d15`. 14 red, among them a new action and a new tool mode without a row, and the switch shipped on. 7 green: the six in items 4 and 5, and the 4-second limit turned into a refusal (raised, not owed). Three of the green ones were tried again at `89712743a` and are still green.
- **Nothing stored is changed or regraded.** With the switch turned on during an assignment, an older open app still shows its own verdict while the server holds the work for the teacher; read from the code, not tried in a browser.
- **Ran:** ledger (exit 0, both cuts); lint and build (exit 0), first load 691.2 KB against 691.0 KB, within baseline, all at `e8f695d15`; 134 tests in five files at `89712743a`, all pass.
- **Not finished:** the full platform suite. I stopped it at about 10,000 tests when the lane pushed again. It had two failures, both in `lessonSupportsAuthoringV5.test.mjs`; that file passes at `89712743a`.
- **Not run:** the full emulator suites, any browser driver. Both wait for the gated cut.
- The read-only count is audit four's.

## First cut, replaced: LITERAL-SAME-ALGEBRA (sha256 `88c8199d04d3…`, on `3c11bfcef` + SOLVELITERAL, tree `7a3095e23aff`): TAKE, once a full run is clean

No switch; it changes marks from the release on. Work already marked is not marked again.

- **Right answers become right.** Against `A/l`: `w=A/l`, `A÷l`, `A/l=w`, `A·1/l`, `Al^{-1}` and `2A/(2l)` were wrong and are right. The same for `(9C+160)/5`, `(5F-160)/9`, `2(A/b)` and `at+v_1`.
- **No wrong answer became right.** 18,286 pairs of different formulas, checked by an evaluator of my own: none is right. 16,426 pairs that agree for positive values: none that differs for negative values is right.
- **Still wrong, as they should be:** `l/A`, `A/2b`, `V/\pi r^2`, `±√(A/π)`, `0.56(F-32)`, an answer that still holds the letter solved for.
- **The changed assertion is right.** It wanted 2(x+1) refused for 2x+2 on a "solve for" question, which is what the patch ends.
- **Existing content:** of 55 literal questions in the JSON files, none asks for a particular form.
- **Planted faults:** 12 of 12 red. Ledger 0, lint 0, the 595 tests that touch it pass (one helper file I ran by mistake is not a test).
- **Raised, small:** the test values give the first and third letters the same sign. So `√(a²c)·b` is right for `ab√c`, but `√(a²c)` is wrong for `a√c`. Either reading can be defended; both at once cannot.
- **Not run:** the full suite, the build, the emulator.

## First cut, replaced: CAPITALS-COUNT-IN-EVERY-ANSWER (sha256 `7a0f78a36231…`, on `3c11bfcef`, tree `3cd2c137791f`): TAKE WITH CHANGES

It does its job: against `R-r`, `r-R`, `R-R` and `r-r` were right and are wrong; `-r+R` stays right, and `a/l` for `A/l` stays right. **But it also turns right answers wrong.** Each was right on the base and is wrong with the patch, in an ordinary answer box:

| Key | Typed | Why it is right |
|---|---|---|
| `V=⅓πh(R²+Rr+r²)` | `V=⅓πh(R²+rR+r²)` | rR is Rr |
| `Rr/(R+r)` | `rR/(r+R)` | the same product and sum |
| `ln(Pp)` | `ln(pP)` | the same product |
| `(-∞,u)U(u,∞)` | `(-∞,u)∪(u,∞)` | U in the key is the union sign |
| `ln(L/l)` | `Ln(L/l)` | Ln is the function's name |

The first three were right before only because capitals were ignored; `ba` for `ab` in the same place is wrong on main too. They are still right answers that a student would lose.

**Owed, with a test for each:**
1. Before refusing, ask whether the two renamed texts are equal as algebra, and if they are, keep the old verdict. LITERAL-SAME-ALGEBRA does this already for "solve for" questions: with both patches in, the first two rows are right there.
2. A `U` between two intervals is a union sign, not a letter.
3. Read a function's name whatever its capitals.

- **Measured:** 4,000 random formulas in R, r and h. In a plain box, 984 wrong answers that were right are now wrong, and no reordered sum or product became wrong. In a simplest-radical box, 89 reordered right answers became wrong.
- **Still right when they should be wrong, as on main:** a key with three letters in a row (`2Rrh` accepts `2RRh`), as the lane says; and a key that uses only one of the two (`V=2r²+4h` accepts `V=2Rr+4h`). For the second, the student wrote two letters where the key has one. Worth asking the owner.
- **Planted faults:** 13 of 13 red, among them each of the six comparisons in `answerEquivalence.mjs` unwrapped. Ledger 0, lint 0, the 1,309 tests that touch it pass.
- **Together:** SOLVELITERAL, LITERAL-SAME-ALGEBRA and this one apply in that order on main `5f52032a5`; 31 of 31 tests.
- **Not run:** the full suite, the build, the emulator.

## Tool-sample patches 3 to 7 on main `5f52032a5`

None has a switch, and none marks stored work again. The lane's full runs had not finished, and I ran no full suite, build or emulator on these five. Lint 0 on each; the ledger is 0 on each, counted from main.

| Patch | Verdict |
|---|---|
| 3 LITERAL-SAME-ALGEBRA, second cut `e16f4b2a35d3…` | **TAKE**, final |
| 4 CAPITALS-COUNT, third cut `48b6d2a6d1f6…`, needs 3 | **TAKE**, final |
| 5 FRACTION-SUMS-KEEP-THEIR-ORDER `8e2a95de0e18…` | **TAKE**, once a full run is clean and the stored keys are counted |
| 6 IMPORT-REFUSES-ANOTHER-CURVE `5cd569f9e43c…`, needs 2 | **TAKE WITH CHANGES** |
| 7 FUNCTION-QUOTIENT-KEEPS-ITS-ORDER `07c0d108f9d5…` | **TAKE**, once a full run is clean and the owner says yes |

**Landing order.** The ledger counts from main, so land 3 with 4, and 2 with 6. If 3 or 2 lands alone, the other fails its ledger until its records are written again.

- **3:** a square root of a square is now never the letter itself, for the first three letters. 18,178 pairs of different formulas: none marked right.
- **4:** all five right answers I sent back are right again, and `r-R` for `R-r` is still wrong. 7,048 random gradings with fractions, roots, logs, absolute values, intervals, pairs and sets, in four grading modes. The only equal answers lost have an absolute value inside a root or inside another one. Not owed. Tests that touch 3 and 4: 3,676 pass. Planted faults: 9 of 10 red; the green one (the count of letters) changed no verdict I could find.
- **5:** `2/(x+1)` for the key `2/x+1` is wrong now, and `\frac{2}{x}+1` is right. 20,000 random keys, two answers each, through both readers and a plain box: every newly right answer is equal to its key, or has the same zero denominator written in it. The equal answers lost only had a factor of 1 moved. 7 of 7 faults red; 212 tests pass.
  - **Count first:** a stored key typed without brackets, `2/x+1` meant as 2/(x+1), took `\frac{2}{x+1}` as right and will now refuse it. The committed files have none. Teachers' own questions were not looked at. A read-only count, like patch 0, would tell.
  - Still wrong, as on main: `0.5x+1/x` for `x/2+1/x`, and `x/(x+2)·3` for `3x/(x+2)`.
- **6:** it refuses what it says it does. Of 262 question files in the repository, 70 import and none changes. 7 of 7 faults red; 1,991 import tests pass. **Owed, with a test each:**
  1. **`vertex`, `expression` and `d` are still dropped.** `{ type: 'quadratic', a: 1, vertex: [2, 3] }` and `{ expression: 'x^2+2x+3' }` still import, and the graph is not the author's. This is the fault the patch is named for.
  2. **A data set's own mode is refused.** `data: { mode: 5, values: [1, 2, 5, 5] }` gives the statistic, and is told to "write `mode` beside `data`". Refuse only the names of the tool's modes.
  - Raised: a curve with right `a`, `h`, `k` and matching `coefficients` or `roots` beside them used to import correctly and is refused now. Safe, but it stops a good lesson.
- **7:** `x-1/x` for `(x-1)/x` is wrong now, and `x/2+1` for `(x+2)/2` is right. 80,000 random gradings: no unequal answer is right, and the equal answers lost were only `1/D·(1)`. 3 of 3 faults red; 154 tests pass.

## GEOMETRY-B2-PROOF-LINES (sha256 `03cce235b997…`, on PRECALCULUS-E `4a4930af868e`, tree `fc8101acbe5c`): TAKE for the marking, switch off

- **The rule, tested as one sentence:** with naming off, a line is right exactly when some choice of earlier lines would make it right with naming on. 14,623 lines in 3,000 random proofs: no exception. The lesson's grader and My Math Path agree on all of them.
- **The last line alone is wrong.** So is a step above something it needs.
- **Hostile work:** seven shapes, 5,000 lines among them. None is right, none throws. A browser that sends `nameLines: false` for a question that asks for the lines gains nothing.
- **Switch off:** 120 server outputs identical, and 0 of 783 built files differ from the base.
- **Planted faults:** 8 of 9 red. Green: the import dropping `nameLines`. The question then asks for the lines, which is the safe side. Worth one test.
- **Gates here:** ledger 0 from main, lint 0, 28 of 28. The lane reports a clean full run (22,220 pass, 0 fail, 2 skipped).
- **The setting is not locked.** The lane reports, and audit eight tried it, that the tick can still be changed from Assignments after a student has work: main's check for that never runs there. I did not try it. The screens are audit eight's.
- It sits on PRECALCULUS-E, so it cannot be switched on before PRECALCULUS-E2-AUDIT-FIXES.

### The same patches on the new main `06dfdc16382a`

- **5** is the same file; tree `33bb10452acb`. Ledger 0, lint 0, 456 tests pass, and the 20,000 random keys give the same result beside GRADER-FUNCTION-NAME-FORMS. **TAKE** stands, on the same two conditions.
- **4** is a new file, `48b6d2a6d1f6…`; trees `ec11933514de`, then `5a9c1ec4f4e4`. It replaces `59add86ed9e4…`. The one change in its reader is the list of function names. `sec(r)-sec(R)` for `sec(R)-sec(r)` is wrong now, for each of the function names I tried. Ledger 0 from main, lint 0, 649 tests pass. **TAKE** stands.
  - Raised, as on main: three letters written together inside a fraction are still read as a word, so `\frac{RRh}{3}` is right for `\frac{Rrh}{3}`.
  - Taking `exp` out of the list turns no test red.
- **4 and 5 still collide** in one ledger record, `equivalentExpression.mjs.json`. Whoever lands second writes it again.

## On main, in no patch: `f(-x)` and `-f(x)` are marked the same

- **What happens:** `sameRationalExpression` reads `f(-x)` as f times -x. For a typed key `f(-x)`, the answer `-f(x)` is right; for `f(4x)`, so is `4f(x)`; and the other way round. Shown through the server's grader, with the text the math box sends.
- **Why it matters:** in a lesson on transformations, that is the mistake the question is there to find.
- **With `sin`, `cos`, `ln` and the like:** only when key and answer both have no backslash, `2sin(3x)` for the key `3sin(2x)`. What the math box sends for these, `2\sin\left(3x\right)`, is marked wrong, as it should be.
- **Not affected:** `f(x+3)` against `f(x)+3`, and multiple choice. I put every option of 827 choice boxes in the committed lessons through the server: none has a second right option.
- **Committed lessons:** none has a typed key of this kind. Teachers' own questions were not looked at.
- It is older than the function-name patch: `e56f41cce` does the same with `sin`.

## DOL-QUIZ (`dd587c6469b7…`, tree `a1e58540ddfb`) and AUDIT-SERVER-MARKED-ONLY (`6220acbbe6da…`, tree `09de1b487abf`), cut again on `32a5b9bb4`: TAKE

- **The three gaps are closed.** A literal equation with its key only in `answer`, an `algebra` question with no equation, and one whose equation cannot be read are refused, by Pre-Flight and by the repair rule. So is an unknown type.
- **Nothing good is refused.** All 1,849 repository questions, each put in a DOL and in a Quiz: none refused, and the two rules agree on every one.
- **Planted faults:** 11 of 12 red. The green one, the `teacherExcluded` line, is a repeat, as the lane says: the shared rule lets the question by first.
- **Gates here:** ledger 0 for each patch from its own base, lint 0, build 0, the repair callable's emulator tests 10 of 10. The lane's full run on these cuts had not finished. First-load size not measured.
- **Landing:** counted from main, the second one's ledger is 1 when both land together. Land them one after the other, or write its records again.
- **Raised:** a question marked `secure: true` in a DOL is let by, and the server then records what the device says. The import drops that mark (758 of 758 questions), so only a repair written by hand could bring it.

## GREYED-SUBMIT-IS-REACHABLE (`6547ac985199…`, tree `cdbef033ce78`) and TEST-REGRADE-BLANK-FIXTURE (`9a6d1d3f32b6…`): TAKE

- **No press gets through.** Each of the 18 buttons I turned back into a plain one, in eight of the thirteen tools, turned the generated test red. So did a button without its closing, and one never greyed. The server refuses a blank as well.
- **The fixture is needed.** On BLANK-SUBMIT, the re-grade report's emulator file fails 5 of 5 without it and passes 5 of 5 with it. The record it changes is an old one that today's server no longer makes.
- Lint 0. I did not run the browser check or a full suite on this one; the lane reports 22,136 tests, 0 fail, 2 skipped.

## ANSWER-CHECK-2 (`9134298edc59…`, tree `0a0b2efad778`) and CARDS-PREDICT (`70076406cdfa…`): TAKE

Nothing loads the check, so it can land. My first four points are mended: the words are read, stated answers are compared, and a graphed system's answer is read. I read every sentence it calls "checked" in the repository, 123 of them. All are fair.

**Owed before a screen shows "checked"**

1. **The word list can still be beaten.** These use only allowed words, ask for something else, and are "checked, x = 2": "Solve 2x + 3 = 7, then divide the answer by three." "Give the absolute value of the solution." "Triple the answer." "Reduce the answer by one." "Write the first step." "Write a different equation with the same solution." For a system: "Graph the system, then divide y by x." Words such as *divide*, *reduce* and *first* are needed for "Distribute first, or divide both sides first". So allow whole phrases, not the words alone.
2. **`, or` in an answer is cut off.** The right key "x = 4, or x = -6" for |x + 1| = 5 is called wrong. The wrong key "x < 3, or x > 10" for 2x + 3 < 9 is "checked".
3. **`context` is not read.** The import keeps it. "Find x + 10." there is still "checked". The same for `hints`, and for the steps and `finalAnswer` in a solution review.
4. **An inequality with a hole.** (x² − 49)/(x − 7) ≥ 3 is "checked, x ≥ −4", but x = 7 is not a solution.

- **Planted faults:** 13, 11 red. Green: a number standing alone in the words counted as plain, and the bends of an absolute value left out of the marks.
- **CARDS-PREDICT** is what I owed them: 22.3 is right for its points, and `predictFromModel` is on the list of faults.
- **Gates here:** ledger 0, lint 0, 49 of 49 on all ten AI patches together, tree `10adc15f670c`. The lane reports a clean full run (22,197 pass, 0 fail).

## Tool-sample 6, second cut (`8070c04f596f…`, on patch 2, main `06dfdc16382a`, tree `770c73972df4`): TAKE WITH CHANGES

- **Owed, one line, in the patch's own test file.** `importRefusesAnotherCurve.test.mjs`, "function operations keeps the coefficients it reads", fails: 6 of 7 pass. The test wants the message to start with `V5 question 1:`, and it starts with `Error: V5 question 1:`. Without the `^` all 7 pass. The full run queued on this cut will fail there.
- **Both changes I asked for are made.** `vertex`, `expression`, `equation`, `formula`, `zeros`, `factors` and `d` are refused by name. A data set's own `mode` (5, a word, a list) imports again.
- **Nothing good in the repository is refused:** 262 question files, 70 of which import, and 93 tool actions with their own sample data: none changes.
- **Raised, not owed:** right `a`, `h`, `k` with a matching `equation`, `expression` or `vertex` beside them used to import and is refused now. The message says to leave it out. An `equation` beside the function, not inside it, is still accepted.
- **Planted faults:** 20 of 20 red, with that line mended. Ledger 0, lint 0; 605 of 606 import tests pass. **Not run:** the full suite and the build.

## Tool-sample 8, count of fraction-sum keys (`14dcf0f94d66…`, on patch 5, tree `63b344247eeb`)

The tool is audit four's to pass. I checked only that it counts what patch 5 changes, against main's grader and patch 5's.

- 9,965 random keys with a slash. All 7,038 keys for which patch 5 stops taking an answer main takes are counted under LOOK AT. None is missed, and no other key is put there.
- It has no way to write. The emulator test passes 2 of 2 and finds every document unchanged; 8 of 8 others pass; ledger 0 from main, lint 0.
- It reads lessons, drafts and the Path bank. It says itself that it cannot tell what the author meant.

## GEOMETRY-A6-SHAPES-SWITCH (`5fc176f828f8…`, on GEOMETRY-B2, tree `328b87835be3`): TAKE for the marking, both switches off

- **Both off:** 0 of 783 built files differ from GEOMETRY-B2's build, and the server holds every one of these questions.
- **Shapes alone on:** a Shapes answer is marked by the server. A Proof Builder question is held, and so is one that names both tools.
- **What I found on GEOMETRY-A2 is mended.** A typed rule over 240 characters is refused unread. 60,000 random entries against the guard every other box uses: 97 differ, and the ones printed all end in a stop, a space and a stop, which this one refuses.
- Rules I typed: `3+x`, `x--3`, `x+6/2`, `x+3.` are right for `x+3`; `x+3y`, `x+3,`, `x+3..` and an empty one are wrong. The slowest took 1 ms.
- **Planted faults:** 9, 7 red. Green: one clause that another already covers, and an empty rule counted as filled in, which is worth one test.
- **Gates here:** ledger 0 from main, lint 0, 168 tests that touch it pass. The ledger is 1 counted from GEOMETRY-B2 alone, so land them together. The lane reports a clean full run (22,234 pass, 0 fail, 2 skipped). **Not run by me:** the full suite, the emulator, a browser.

## DOL-QUIZ, third cut (`89825882fde4…`, tree `64725bd9eb1d` by the lane's note)

Compared line by line with the cut I took: the only difference is one test question in each of three Pre-Flight test files, which now carries the equation its prompt states. No check changed. My earlier verdict on the rule stands. The lane has not run the whole suite on this cut.

## SERVER-DECIDES-EVERY-MARK (`9e4bec4419dc…`, on CLIENT-VERDICT, tree `c8c414a5ec33`): TAKE, once a full run is clean

What I tried and what it showed went to the lane by message.

- **Work the server can read is marked as before.** One made-up answer to each of the 2,045 questions in the repository, sent on both sides through the site's own response builder: none that the server marked before is now held or marked differently. Most of those answers were wrong ones. Right answers, and steps with their work, are covered by the patch's tests and a few of mine, not by this sweep.
- **Work already in progress:** steps a student has earned keep their credit, and the steps after them are still checked. An old site's queued work that the server cannot read is held, not lost. Nothing stored is marked again.
- **Lands on:** main `44403d0d1`, with CLIENT-VERDICT first, no conflict. With BLANK-SUBMIT only ledger records collide; the code goes together, and 1,931 tests and 107 of 107 callable tests pass on both.
- **Planted faults:** 13, 11 red. Green: a line that cannot be reached today, and the relation form of one check. **Owed:** a test for the second, like the one the equation form has.
- **Gates here:** ledger 0, lint 0; 2,221 platform and tool tests, 107 of 107 callables and 123 of 123 Firestore tests pass. **Not run:** the full suite, the build, a browser.

### Second cut (`c46d2edcebda…`, tree `9d1481d69ad7`): TAKE, once a full run is clean

- The test I asked for is there, and the point I raised is closed. The one fault I had shown green that matters is red now; six new faults of mine in the changed lines are all red.
- **For a student:** steps that follow one too long for the server to check earn nothing until the work is back on a state it has checked. The final answer is still marked in full. The server's own page puts such long steps at about 0.5 to 1% of long relation steps.
- **Gates here:** ledger 0 from CLIENT-VERDICT, lint 0, 2,253 platform and tool tests, 108 of 108 callables. **Not run on this cut:** the full suite, the other emulator files, the two patches together with BLANK-SUBMIT.

## Tool-sample 9, FUNCTION-NOTATION-IS-NOT-A-PRODUCT (`fc03a2592fe8…`, on patch 5, main `44403d0d1`, tree `b0f667f50f0e`): DO NOT TAKE this cut

It mends the fault it is for: `-f(x)` is wrong for `f(-x)`, and `4f(x)` for `f(4x)`. But it takes away right answers that main accepts.

- **Four existing tests fail:** two in `editorKeySpellings.test.mjs` and two in `functionNameForms.test.mjs`. All pass on patch 5 alone.
- **1. The same thing in the brackets, written another way, is wrong now.** In an ordinary answer box, through the real server grader, right on main and wrong here: `f(2^{x})` for `f(2^x)`; `f(√x)` for `f(\sqrt{x})`; `f(\sin(x))` for `f(\sin x)`; `f(\frac{1}{x+1})` for `f(1/(x+1))`. Where the inside is not a polynomial, the two are compared as text.
- **2. The order of a product is lost.** `f(x)(x+1)` for `(x+1)f(x)` is wrong now in an ordinary box.
- **3. `h`, `f` or `g` as a quantity.** In a box graded as an expression, `hx+2h` and `(x+2)h` for `h(x+2)` are wrong now, and so is `(hx+5h)/2` for `h(x+5)/2`, the area of a trapezoid.
- **Still right, as on main, and not equal:** `3V(r)` for `V(3r)`, `2C(n)` for `C(2n)`, `-k(x)` for `k(-x)`. Not owed.
- **Owed:** 1 and 2 mended, the four tests green, 3 answered, and a test for each.
- Ledger 0 from main, lint 0; 1,005 of 1,009 grading tests pass. **Not run:** the full suite, the build, the emulator.

## Tool-sample 7 and 4 on top of #932 (patch 5, `8e5d4d91c`, tree `9165fd6ac715`): TAKE both, once a full run is clean

- **7** is the same file. Ledger 0 from main, lint 0, 1,182 of 1,182 grading tests pass. My random quotients again: no unequal answer became right.
- **4** is a new file. Apart from one ledger record, every line is the third cut's. Ledger 0 from main, lint 0, 1,201 of 1,201 grading tests pass.
- **4 and 5 on one key:** 25,000 random keys with fractions, each letter in either case, seven answers each, checked by putting in numbers. No unequal answer became right. For `A/a+1`, `a/A+1` is wrong and `1+\frac{A}{a}` right, in lessons and in My Math Path. The few equal answers lost (229 of about 90,000) swap the case inside a fraction that cancels to 1. Not owed.
- **Not run by me:** the full suite on either, the build, the emulator. My clean full run on 4 was on its third cut, without 5.

## District: a label settles a student with no teacher or no class (27 December): TAKE WITH CHANGES

For before the demo district's record, not for R2. PIN sign-ins through the real functions, with a second district active:

| Student | Rules' flag off or missing | Flag on |
|---|---|---|
| Class set to "No teacher yet" | Refused | Signs in |
| In no class, district on the record | Refused | Signs in |
| In no class, no district on the record | Refused | Refused |
| In no class, naming a teacher of another district | Refused | Refused |

Turning the flag on or off counts at the next PIN sign-in. A session already open can go on for up to a minute.

**Can the label be trusted?** I tried new and changed roster rows against the promoted rules (blob `b6ea6906fde8`), as a teacher and as a district administrator. With the flag on, only a row of their own district was allowed. The lane's reasoning holds. With the flag on and today's rules still deployed it does not, so the order in step 6 matters: rules first, then the flag.

**Owed.**

1. **Readiness line 19.** The flag vouches only for rows written after it. Line 12 now counts older rows in no class for a person to look at. Rows in a class with no teacher are trusted in the same way, but line 19 reads NOTED and does not say which are older. It should count them as line 12 does. This matters most if the flag is ever turned back while two districts exist, and then on again.
2. **The flag tool.** It asks for lines 1, 3 and 6 only. It should also refuse while any student record in no class names another district, because those labels are trusted from that moment. It should ask that count, not line 12's status: with a second district known and the flag off, line 12 is NOT READY for every student in no class, and the flag could never be turned on again.
3. **When it lands.** Against main the ledger exits 0. Against R2's commit it exits 1, with 7 changes that have no box. Once R2 is on main, those boxes are needed.

**The lane's limits.** Accepted: the database's own times, a restore needing a fresh look, and the demo's own report saying NOTED, since the real district's report says NOT READY for the same row.

**Numbers.** Lint 0. Platform files on districts: 1,064 pass. Emulator: callables 154, rehearsal 28, readiness 12. None failed. Seven planted faults, seven red. One test renamed, none looser.

**Not run.** The full suite, which the lane is running, and a browser walk.

**R2's final commit.** I approved `81b6da6fcdaa`. The final `7aaf620ee9d1` adds the change that holds an administrator to their own district. I read it and its tests ran green here, but I have not audited it.

## District R2 joined, final (27 December): TAKE

Read from `7aaf620ee9d1`, on the integrator's measure: whoever can sign in and work on main today still can the day R2 is live, while one district is known.

**What I compared.** 37 shapes of student record and 7 of staff record, each with R2's switches off and then on, on the emulator: a PIN sign-in, an open session and a PIN reset for students; the role check and the class list for staff. Only two kinds are still refused, both by ruling: a district label that is unknown or is no text, and a teacher whose staff record names another district. Readiness counts both.

**Fixed after my reading of `a6fe48e6fde0`:**

- A student whose record and class name different teachers, or where one side names none, was refused. They are now served while one district is known.
- Readiness line 3 counted only a missing label. A null, empty, non-text or unknown one read READY. Each is now counted and is NOT READY.
- An empty label on a student's record is now no label. A class id no document can have is a class that is gone. A student of a deleted class is counted on line 12.

**A second district.** A minute after its record turns active, a class with no label is refused at sign-in, in an open session with no label, and on lists. A session that already carries its label goes on. No label was left wrong, and the class itself is not written.

**Numbers.** 4,461 related platform tests, 0 fail. Emulator: 209 pass and the new-class browser journey. Ledger, lint and build 0; first load within its baseline. GitHub is green on this commit, the six browser jobs that were red included. Of 21 faults planted across the two cuts, 20 turn a test red; the one that does not is a reserved class id ("__x__"), which my own probe covers. Test names: 2 removed and 7 added since `a6fe48e6fde0`, the two removed being replaced by wider cases. The one changed expectation (an empty label on an account) follows the ruling and is not looser once a claim is required.

**Not done.** No full suite by me, and no production read: I do not know whether any real record has one of these shapes. Any readiness report made with an earlier version should be made again.

## Teacher settings, 04 and 05: the proof of a real answer (30 December)

At `a15921a76a1d`. Both sha256 and every tree are as stated. The ledger exits 0 (from `23f5bdcca` on the launch line). **No provider was called and no key was used here:** I ran it with a made-up key, the network cut, and a stand-in behind the real request code.

**The app's part: TAKE, switch off.** O'Neil typed as "oneil", "Oneils" or "O Neil" is refused. The request to the AI is written in one place with the same values as before.

**The proof, tried to break:**

- **The key:** never on the screen, in a log or in what is sent, in seven tries: refusals and errors that repeat it, an answer that repeats it, and a key with a stray line break or letter.
- **Sending without `--send`:** nothing, with no word, a wrong word or the word twice.
- **Nobody at the terminal:** a pretend terminal gets past the check. It then stopped, for want of a key. The key is what holds this, not the terminal.
- **The $5 stop** holds. Every answer at its full length costs $3.50. It could pass $5 only if Anthropic charged for more than the request allows.
- **A wrong change marked right:** none that a teacher would see.

**Owed before it is run with a key:**

1. **Two sentences can fail a good AI.** "Give the students with a 504 plan more time on the exit ticket" and "Change one student's accommodations" are each about some students and about a plan. The instructions give a reason for both and do not say which wins. Only one such miss is allowed, so two sound refusals fail the proof. Take either reason, or have the instructions say that a plan comes first.
2. **A guess can be marked right.** For the six unclear sentences the page says a guess is wrong. When the AI guesses a value out of range, or names no class, MathMaster turns the guess into a question, and the proof marks it right. Mark the AI's own answer there.
3. **The steps say it must print 40 sentences.** It prints 38 on both trees, and no branch has the two graded notes settings. The owner would stop at step 2. Name the branch, or say 38.

**Polish:** ask the person to type a word before it sends. A list that names all six classes instead of "all" is a wrong change by the instructions, and one of them would fail the proof; that is strict, and fair.

**Numbers:** near tests 57 of 57 on the first tree, 43 of 43 on the second; the callables on the emulator 3 of 3; lint 0; six faults planted, six red.

**Not run:** `--send` with a key (the owner's alone), and the whole suites.

## Teacher settings: the one paste for the owner's terminal (30 December): TAKE WITH CHANGES

`run-the-proof.sh` at `895452a541c7`, `d805b17e9938`. Run in a pretend terminal with a made-up key and a stand-in for the AI, the network cut in the program that sends. **The copy I ran removes nothing:** its two removals were changed to a printed line, so the removals themselves are read, not run.

**Held:**

- It builds the tree it names, `18dbd12ebc15`, and has the 40 sentences. That answers point 3 of the section on 04 and 05 for this paste; the steps page still names no branch.
- Before the key it only fetches from GitHub and installs the locked packages.
- A key pasted once, when asked: not on the screen, on a command line, in the report, in a file it leaves or in what is sent. The same when the answer repeats the key.
- Enter alone, or Ctrl and C at the prompt, sends nothing. Ctrl and C while sending stops it. The terminal shows typing again after both. What stays is the runner and, once sending began, a part of a report only the owner can read.

**Owed before the owner runs it:**

1. **A key pasted at the wrong moment shows.** Pasted while the copy is being made: on the screen. Pasted twice, or with an empty line before it: the rest goes to the shell after the script ends, which shows it, tries to run it, and keeps it in its history. Turn the terminal's echo off at the start and back on at every end; throw away what was typed before the question; after the answer, and before every end, throw away what is left.
2. **Pin the corrected proof.** It pins `a15921a76a1d`, where points 1 and 2 of the section on 04 and 05 still stand: tried again on this tree, a guess is still marked right and a sound refusal wrong. The pins, the tree and the sha256 change with it.

**Polish:** stop if what was pasted does not start as an Anthropic key does. Today anything on the clipboard is sent to Anthropic as the key.

## Teacher settings: the proof mended, and the paste cut again (30 December)

At `2646b5c1f022` and `d74c76630825`. Made-up key, stand-in for the AI, network cut, as before.

**`06`: TAKE.** For the two plan sentences, "plan" and "student" are both right and "not here" is not. A guess that MathMaster had to turn into a question is now marked a guess and counts with the one spared among the 15. That is fair: the teacher would have seen a question. Nothing is sent until a person types SEND. Trees as stated; ledger 0 on both; lint 0; 58 of 58 near tests; test names removed 0, added 1; the edited tests are as strict or stricter; four faults planted, all red.

**The paste: one thing left.** It builds the tree it names. Against the copy I read before, only the proof, its test, its page and the launch list differ. A key pasted once, when asked, shows nowhere and is in no file. Enter alone at either question sends nothing, and Ctrl and C stops it at either question or while sending.

**Owed before the owner runs it** (point 1 of the section on the first cut, not yet in this one): a key pasted while the copy is being made shows on the screen, and one pasted after an empty line reaches the shell, which shows it, runs it and keeps it in its history.

**Polish:** after a stop at the SEND question it still says to send the integrator the report, which holds nothing.

**Not run:** `--send` with a key, the removal of the copy (read only), the whole suites.

## Teacher settings: the paste, third cut (30 December): TAKE

`run-the-proof.sh` at `eb4df39bf1fd`, `8bfdef4ee795`; the paste on `THE-ONE-PASTE.md` at `7c825c09503d` names that commit and that sha256. Typing is hidden from the start and put back at every end; what was not asked for is thrown away.

**Run 15 ways** in a pretend terminal with a shell, a made-up key and a stand-in for the AI, the network cut in the program that sends: pasted once; too early, with and without Enter; after an empty line; twice; joined; not a key; at the SEND question; right after SEND; while sending; Enter alone at each question; Ctrl and C while building, at the key, at SEND and while sending. **The key was never on the screen, on a command line, in the shell's history, in a file or in what is sent.** Nothing went to the shell. Typing shows again after every one, and in the six where I compared the terminal's settings they were the same as before. It builds the tree it names.

**Not covered, as the lane says:** a key pasted before the runner starts or after it ends. The page tells the owner to wait for the question.

**Not run:** the removal of the copy (changed to a printed line in what I ran; the lane ran it), and `--send` with a key, the owner's alone.

## Plane Space 17, the screen check in a workflow (30 December): TAKE

`a6770c36e243` on `591b7b138136`, tree as stated. Three files, no app file.

- **The workflow:** the same jobs in the same order; `polish-screens-2` has two steps more, none lost or moved, nothing else changed. That job took 10 to 13 minutes of its 30 in its last five full runs; this adds about one.
- **The check, run here against the server it starts:** exit 0 in 52 seconds. With the words on how the planes meet let through in every role, it fails.
- **Its test:** five faults in the wiring, all red: the step taken out, the step allowed to fail, the server without the switch, the area line taken out, the Quiz dropped from the check.
- 618 of 618 related tests, ledger 0, lint 0, test names removed 0, added 3.

**Not run:** on a GitHub runner, by the lane or by me. Look at that job's first run. The whole suite is the lane's, going now.

## Browser checks that looked for the old number boxes (30 December): TAKE

`13-BROWSER-CHECKS-FIND-THE-TEXT-BOXES`, `d16bb6826210`. I built the third step's end from the launch list at `0de022c305`, 34 to 57z3. My tree is not the one the lane names, which is counted from another start; the seven files are byte for byte the ones it was cut from.

- **Every hunk:** 47 lines, 46 of them "spinbutton" to "textbox" and one selector. No check is taken out or loosened; test names removed 0.
- **The two silent checks** in `systems-linear`: with the boxes shown before a choice, both are red. With the boxes left after Undo, the Undo one is red. With the old lookup neither saw the first fault.
- **Missed by it: nothing.** I read every other lookup of a number box in the browser checks. Those left are teacher screens and Data Modeling, which still have number boxes, or take either kind.
- **Run whole, exit 0:** `unansweredChoiceGates`, `assessmentLeakGates`, `graphKeyboardRoute` (124), `blankSubmit`, `figureDescriptions`, `readAloudTranslate`. Ledger from `23f5bdcca` 0, lint 0.

**One thing to know:** the change that made the boxes text boxes (57h on the launch list) needs this patch in the same release. Without it `unansweredChoiceGates` fails in the workflows; I saw it fail.

**Not run:** `captureToolResponses`; the lane says it fails on the same four tools without this set, and the workflows run it for two others only.

## One line in the grades query check (30 December): TAKE

`53k`, `232ce06dcce9`. `gradesIndexExemptions` keeps an exact list of the calls that may find a class's students through the shared filter. Teacher settings AI 02 (53g) added such a call and not its line. **I missed this when I took 02:** I ran the tests that name its files, and this one reads every file without naming them.

**May the call read those names? Yes.**

- **Whose:** the classes whose teacher of record is the caller, still going, in the caller's district. The class ids come from that search, never from the request.
- **What:** first, last and display name, and nothing else of the record.
- **Why:** to refuse words that hold a student's name before anything is sent, and to send "Class 2" in place of a class name that holds one. The names are not sent, stored or logged.
- **When:** after the teacher check, the district's AI setting and the switch, which is off.

**The line loosens nothing.** 15 fail without it, 27 of 27 pass with it. With it in place, three faults in that file are red: another field, one more clause, a second call. Ledger from `23f5bdcca` 0; test names removed 0.

**Polish:** the day's limit is read after the names. Reading it first would spare a teacher at the limit those reads.

**Not run:** the whole suite (the lane's).

## Reading a drawn wave (30 December): TAKE, both sets

Course patches 31 and 32 on `f0bcf58f901a`, and the four patches of the joined set. Every sha256 and every tree is as stated, the merge `fd21c2d10da8` too.

- **The marks.** 4,000 waves of my own, sine and cosine, with and without π, checked against the plain formula: 168,000 marks, none different. That covers stretches off the graph, reversed, too long, and of the wrong kind.
- **What a box reads.** 3π/4, 3pi/4, (3/4)π, 1 1/2 and 0.75π are read; 6.28 is never 2π. "y =" is read only for heights and "x =" only for stretches. Text that is not one number is "not an answer yet" and is named to the student.
- **The issued question.** It holds the grid, what is asked, and four numbers that place the curve. No equation, no sine or cosine, no shift. The four numbers say what the drawing says and no more, and such a question cannot be put on a DOL, a quiz or a test. An issued copy is never marked.
- **Odd or oversized work** is refused or not right, with no crash and no delay.
- **Unfinished rule.** It agrees with the grader on every text its test types, with the whole question and with the issued copy.
- **Faults.** Nine of my own, all red.
- **Numbers.** Ledger exit 0 over the whole joined set; lint 0; 94 test files near it on the joined tree, 1,249 tests, none fail. No test name removed; the edited tests are as strict or stricter. Built with switches off: 784 files, the same but for the date and commit. `waveReading.mjs` in a real browser on the joined tree: exit 0 on a computer, a phone and a small phone.
- **Not run.** The full suite, on either tree. The lane ran it on 32 before two test-only repairs. `unfinishedAnswer.mjs` in a browser: the lane's, 215 checks. The printed sheet.

### 33 and 34: brackets round one number: TAKE

- Every text of up to seven characters made of 2, 3, minus, brackets, π, / and a space: 2,396,744 texts. 13,038 are read, 2,674 of them newly, and each has the value ordinary arithmetic gives it. Nothing the old reader read is lost or changed.
- The 168,000 marks again: none different. Four faults of mine, all red, one of them the new test that the typed work is reported.
- Ledger exit 0 for 33 at its own commit, and over the whole with 34, alone and joined. Lint 0 on the course tree. 48 of 48 near tests on the joined tree. No test name removed, one added; no accepted or refused text was taken out of the edited test.
- Not run: the full suite, a build, a browser.

## For main: one CI job looks for no emulator, main-1d (31 December): TAKE

`main-1d-ONE-CI-JOB-LOOKS-FOR-NO-EMULATOR.patch`, `59412dcd64a3`, after 1, 1b and 1c on `39c9edb0c258`: tree `6eb0595d49b2`. One browser script changes, by three lines; no app code, workflow or test name. With 1 to 1c alone CI's `accommodation-review` job is red, so 1 to 1c should not go to main without it.

- **The job, by its own command:** without it, exit 1 twice of 2, each time after two tries to reach Google; with it, exit 0 twice of 2 and no try. Both journeys, 1366 and 390 wide, still run and pass, and so do the job's two emulator tests.
- **What it stands in for:** only the page's emulator connection, which that job does not run. The records still come from the script's own bridge, and nothing the script checks is changed or loosened.
- **The whole set again:** 1, 1b, 1c, 1d, 2, 2b, 2c, 2d, 3, 4, 5, 6 apply in that order and end at `d8c454e61115`. That is the end I audited before plus this patch and nothing else, so the earlier verdicts stand.
- **Numbers:** at 1d and at the end of the set, ledger 0, lint 0, near tests 369 and 387 pass.
- Not run by me: the full suite, and the other CI jobs.

## For main: the example's heading at large text, main-7 (31 December): TAKE

`main-7-EXAMPLE-HEADER-AT-LARGE-TEXT.patch`, `8d2549aadcaa`, after main-6 (`d8c454e61115`): tree `64e312839ba5`. Low priority; nothing else waits on it. Three rules of one stylesheet, `SupportSheet.css`; nothing about answers or grades.

- **In the real app, built both ways, in today's student view and the new one:** the lane's check fails 4 of 10 sizes without the patch in each view and 0 with it. In each view the six pictures that should not change are the same, byte for byte.
- **Every wording the app puts in that heading** (the example with Skip and with Close, the notes, and the two directions titles), on the real stylesheet at 15 widths from 280 to 1366 and 7 text sizes from 100% to 300%: 20 of 525 cases bad without it, 0 with it.
- **Longer words:** the app writes these headings in English only, so I tried Spanish ones of my own. All fit up to 200%. What is left is a single word wider than the screen, at 250% or more on the narrowest phones, which the patch does not make worse.
- **Numbers:** ledger 0, lint 0, near tests 76 pass, no test name removed. Four of five planted faults red.
- Raised only: the fifth fault, dropping `margin-left: auto`, is seen by no test (the button would sit at the left of its own row); and no workflow runs `exampleHeaderLargeText.mjs`, so in CI only the stylesheet's text is held.
- Not run by me: the full suite, and Safari or Firefox.

**In its new place, last in Monday's list after main-8 (1 January): TAKE.** The same file, `8d2549aadcaae3a57bcc20f9e518b8804da26efdb65dabdade2858d461b1ba56`, on `ac7ae5b9bf62` gives `4b5f75cb343e`. Run on that end tree, not carried over:
- Ledger 0 from `39c9edb0c258`, lint 0, near tests 98 pass, no test name removed against `ac7ae5b9bf62`, the app builds.
- Built with today's student view and with the new one. The heading's check: 10 of 10 sizes in each, and 4 of 10 fail in each on `ac7ae5b9bf62`. Beside it, main-8's own check and `taskGivesRoomPhone` pass in each.
- Not run by me: the full suite (the lane's is going), Safari or Firefox. It has no switch, so it still needs the owner's yes (Q947).

## For step 3's line, tests only: one more stand-in (1 January)

`57z9c-LIST-14A-THE-ACCOMMODATION-PAGE-STAND-IN.patch` (`e72bc4f16b30`), after `57z9b`: `3aae24212e70` gives `a6aa5810cfdb`. It matches. One browser script only, four lines.

- **TAKE.** The whole `accommodation-review` job: without it every check passes and then the guard stops the run (4 tries at Google's picture address); with it, exit 0 and no try. Put on the context and not the page, it is red again, so the place it is put matters, as the lane says.
- No check leans on a read that now fails: the page takes its records only from the script's own bridge, and its emulator was never at the page's port, so those reads failed before too. With the words "questions required" changed in `functions/shared/workloadReceipt.mjs` the script still goes red (run after this row was first pushed: the first try had changed nothing).
- `browserScriptsStayOnThisMachine` 9 of 9. Nothing is skipped or loosened. Full suite not run.
- Raised only, and there before this patch: the script says twice that "Approved grade:" is **not** on the student's page, and never that it **is** there before the grade is hidden. With those words changed in `WorkloadReceipt.jsx` it still passes. One line before "Hide grade" would mend it.

## For main, tests only: two patches from the CI repair lane (31 December): TAKE the recuts, both

**The recuts, `1b` (`c697097f404a`, tree `f838b7685138`) and `3b` (`ce3e17def514`, tree `819b94bb8e62`), at `040fc2634`: TAKE, both.** They replace 1 and 3 below; nothing is owed.
- **1b** has the two-second limit. With the page frozen on purpose it now reports the stop and ends by itself; with a notice over the button it still names what took the click; a normal run passes at 1440 and 390. Nothing else differs from the first cut.
- **3b** adds a tenth test, for a second user signing in after the first one's token was read, red with that fault planted; the note is put right. Ten of ten, and the same 20 times over.
- Ledger 0, lint 0, near tests 356 and 366 pass; the two apply together. Not run by me: the full suite, and the workflow on GitHub.

**The first cuts:**

Both on `39c9edb0c258`, in `slice-patches/nightly-teams-removal-stop-says-more/` at `10ae1ca28`. Trees rebuilt; the two apply together. No product file changes. For both: ledger 0, lint 0, near tests 356 and 365 pass, no test name removed.

**1, `the-script-prints-the-whole-error` (`0dd3fa66a392`, tree `6dbed90b0ab6`): TAKE WITH CHANGES.**
- **Owed: a time limit on the new look at the screen.** It has a catch but no limit. With the page frozen on purpose, today's script reports the stop and ends by itself; with the patch it hung until I ended it at 240 seconds. In the workflow that is the job's 20-minute limit, and the three journeys after it would not run. A race against two seconds is enough: in my copy the frozen page then reports and ends, and the covered button still prints everything.
- **It does what it is for:** with a planted notice lying over the button at 390 wide, it names the notice that took the click, and lists each notice with its place and size. Today's script says only that the time ran out.
- A normal run passes at 1440 and 390 and prints what it did before.

**3, `the-callers-district-always-answers` (`7ba3f847583d`, tree `b8182f48d37f`): TAKE.**
- Nine of nine, and the same 20 times over. Of nine faults planted, six go red; three of those six are caught by no test in the carrier's existing file.
- The three that stay green: keeping the old list of waiters is harmless; dropping the old district late is caught by the existing file; and the third is raised below.
- The tests that write down a wait would not stop a later time limit: a limit of ten seconds leaves them green.
- Raised only: no test holds that a second user waits after the first user's token was already read (with `read = false` taken out, both files stay green); and the file's note says the last three tests are the waits, but they are tests 5 to 8.

Not run by me: the full suite, and the workflow on GitHub.

## For main: the language tools keep their place, main-8 (31 December): TAKE

`main-8-LANGUAGE-TOOLS-KEEP-THEIR-PLACE.patch`, `96c1c337190a`: trees `4b5f75cb343e` after main-7, `ac7ae5b9bf62` after main-6, `43882095bcf5` on `39c9edb0c258` alone. All three rebuilt. One component, `StudentSupportTools.jsx`; nothing about answers, grades or what is recorded. It has no switch, so it needs the owner's yes.

- **The lane's check on my own builds, twice each:** without the patch it fails 6 (the work moves 44px, or 70px with two tools at 320 wide, and the tap is lost); with it, all pass.
- **My Math Path, which the lane had not opened:** on the real page, with the row's file held back, the answers move 98px at 320 and 390 wide and 52px on a laptop without the patch, and 0 with it. This is the larger gain: in practice there every student has the row, not only those with a plan.
- **Translate:** its own file comes later still, and the work does not move then either (0 at five widths).
- **My own sweep:** 11 sets of tools and questions, 5 widths, text at 100%, 150% and 200%. For the tools the patch counts, the work moves 0 at 100% and 150%. At 200% it moves up to 2px for each line of the row, because the held names have 1px less above and below than a button with its border; before the patch it was 47 to 164px there.
- **What it costs:** one question can keep an empty line, or part of one, when a tool it counted does not apply. The next question has none.
- **Still moves, as the lane says:** Break it down and Help me say it. With Break it down the move is large, 150 to 420px in my sweep. Those tools moved the work before the patch too.
- **Numbers:** ledger 0, lint 0, near tests 170 pass, no test name removed. First load: sign-in the same, student Home and teacher Home 1,408 bytes more before compression, inside the first-load budget. `readAloudTranslate` and `taskGivesRoomPhone` pass with and without. Six of eight planted faults red.
- Raised only: `padding: '8px 13px'` on the held names would end the 2px; no test sees the held row losing its height, or being held on every question instead of the first (the browser check sees the height, but no workflow runs it); and a place for Break it down is worth a thought later.
- Not run by me: the full suite, a real slow phone, Safari or Firefox.

## For main: the example closes on the heading, and the task gives its space (31 December): TAKE, both

`main-5-EXAMPLE-CLOSES-ON-THE-HEADING.patch` (`58c6b0df342a`), then `main-6-TASK-GIVES-ITS-SPACE.patch` (`9a1aebf5e880`), on main `39c9edb0c258` after the set to `main-4`: trees `6aea94e12d16` and `144e43b89bcf`. Both match. No switch. They carry the owner's decisions Q905 and Q911, which reached me through the lane; each still needs the owner's own yes to merge.

**`main-5`.** Built copies: 54 of 54 cases pass, by Skip, Escape and "Your turn", on four phone sizes, a laptop and a touch Chromebook. Without it, 0 of 9 at 360x640. On a phone the cursor is on a heading in sight, no keypad is up, a screen reader is given the heading with its level, and the next Tab is in the work. The laptop and the Chromebook keep the first box. An upright tablet and a narrow Chromebook window count as phones, by the rule that already decides the keypad.

**The two CI checks it changes, weighed.** Both follow Q905, both are red on the code before `main-5`, and the laptop's half of each is unchanged. The first is stricter in one way (it fails on an open keypad) and wider in another: it takes any heading on the page, though it says "the step's heading". `workViewOpenerCover.mjs`, also in CI, holds it to a heading inside the work, and a node test to the step's own. So nothing is lost. **Not looser** taken together. Raised, not owed: name the work in that check too.

**`main-6`.** At 320x568 all three boxes are in sight with it, and none was as the keypad opened without it. Done brings the task back, and a screen reader reads it in the same order while it is folded. **It does nothing where it is not needed:** 25 questions, 63 boxes, at five sizes from 320x568 to 667x375 in My Math Path: the task never folds, and no box or page is in another place than with `main-4`. The opener check's phone part passes at nine sizes, `KNOWN_ARRIVAL` now empty.

**Numbers.** Near tests 446 and 450 pass, ledger 0 and lint 0 on each, first-load raw bytes the same, test names removed 0, added 1 and 4. 11 of 13 planted faults red, the two raised on `main-4` among them. The two not seen, raised and not owed: the heading taking the cursor without being scrolled to (in every case the lane's script has, it is in sight already), and the task folding for a box in Work View or a solver over it. Not run by me: the full suite, a real phone or screen reader, and the rest of the new student view's scenes.

## For main: the box being typed into is in sight above the keypad (31 December): TAKE

`main-4-BOX-IN-SIGHT-ABOVE-THE-KEYPAD.patch` (`4df034c1e195`) after the seven before it on `06614a7ee2e2`: tree `af52436069fa`. On the newer main `39c9edb0c258`, with the whole set to there, tree `9bcf456a8698`. Both match. No switch. It needs the owner's own yes, like every patch for main.

**Boxes hidden while typing**, built copies, 63 boxes a size, tapped and typed in where the keypad opens:

| Size | Without | With |
| --- | --- | --- |
| 320x568 | 38 | 0 |
| 360x640 | 22 | 0 |
| 375x667 | 16 | 0 |
| 390x664 | 15 | 0 |
| 390x844 | 7 | 0 |
| 412x915 | 6 | 0 |
| 667x375 | 19 | 0 |
| 844x390 | 16 | 0 |
| 768x1024 | 9 | 0 |
| 820x1180 and 1366x768 | 0 | 0, and no box moved |

**In the watched re-check, where the question is in a dialog**, by my box count: 0 hidden of 98 at 390x844 and 0 of 111 at 740x360, in both layouts. It was 2 and 1.

**Does the page move when it need not?** Where my script called a box visible both ways, the page sometimes moves 10 to 100px more than before, and as often less. I looked at two in pictures, the largest move among them: the pinned graph cut off the top of one box, and the keypad cut off the other's outline. I did not picture the rest.

**The inequality graph's pin.** At four sizes it lets go once as the keypad opens, stays let go through eight keys with nothing moving, and is pinned again after Done. At 768x1024 there is room, and it stays pinned throughout.

**Numbers.** 508 near tests pass, 113 on the newer main; ledger 0 and lint 0 on both; first-load raw bytes the same on all three pages; test names removed 0, added 10; no existing test edited. 9 of 11 planted faults red. The two its tests do not see: leaving out the rule for a box taller than the room above the keys, and leaving out the rule that Work View's own scroller is not moved twice. Raised, not owed. Not run by me: the full suite, a real phone, a pinch-zoomed page.

**`main-1` cut again for the newer main** (`6139750402c0`): the lines it adds and removes are the ones I read before; only lines around them changed. **TAKE** stands, and the other patches before `main-4` are byte for byte those audited.

## For the list, step 3: two more stand-ins (31 December): TAKE

`57z10-LIST-14A-TWO-MORE-STAND-INS.patch` (`cd6a83230b94`), after `57z9`: `a4605273000f` gives `3aae24212e70`. It matches. Two browser scripts only.

**It mends what it says.** The keyboard sweep with its gate, phone, shard 1 of 3: without it, exit 1 with 3 blocked tries at Google; with it, exit 0, 19 scenes, none tried. The whole of `workViewOpenerCover.mjs` with it: exit 0, 59 readings, none tried. **It loosens nothing:** only the test server's own database file is replaced, no check is removed or changed, and a try at any other site still fails the script.

**Numbers.** 248 near tests pass, ledger 0, lint 0. Not run by me: the sweep's other five shards, and the opener check without the patch.

## For the list: browser scripts stay on this machine, and the turned tablet (31 December): TAKE, both

`list-14a-BROWSER-SCRIPTS-STAY-HERE.patch` (`9ea9135f4c37`) and `list-14b-TURNED-TABLET-KEEPS-THE-KEYPAD.patch` (`2581df03da9e`). I built steps 2 to 4 from the list's own files on `58c81d738f9b`, every tree as listed. On step 3 (`9d1c79f0a314`) they give `d0b854155833` and `f88a0377992a`; on step 4 (`d2941fbe7e47`) `a92472d552db` and `6ee193b1afd5`. Nothing owed.

- **14a touches tests only.** Its edits are one line per script (which browser it loads), plus the named stand-ins and answers. My own search: every script under `tests/browser` that starts a browser takes the guarded one. The guard and its test are main's, letter for letter.
- **The guard bites.** With its stand-in taken out, `toolChoiceGroups` tried the database's address, was blocked, and failed. With it, nothing outside was tried by any script I ran.
- **Browser, on step 4 with both:** `studentGoalPanel` 80 checks, `feedbackReasons2` 41, `toolFocusAndUndo` 198, `toolNumberBoxFractions` 173, and `toolChoiceGroups`: all pass. The opener check's room part passes on a production build, with the one known case named.
- **14b is `main-3`'s code, line for line.** On a production build of step 4 I turned a 768x1024 tablet and turned it back, in Classwork Q4. Without 14b all 7 boxes lose the keypad; with it all 7 keep it, and tapping one opens it.
- **Tests:** 48 of 48 nearby on both steps; no name removed, 12 added. The ledger exits 0 from `23f5bdcca` and lint is 0 on both. Nine faults of mine, all red.
- **When main meets the list:** main with its own eight patches and step 4 with these two collide in 12 files, all tests or ledger records, no product code. Main alone already collides in 4 of them. Keep the list's side of `feedbackReasons2`, `toolFocusAndUndo`, `toolChoiceGroups` and `workViewCertification`: only it has the stand-ins.
- **Not run:** the full suite, `workViewCertification`, and the other browser scripts.
- **14a as placed on the line** (`57z8-AS-PLACED-ON-THE-LINE.patch`, `1b327ef30929`, the release line lane's): **TAKE.** Without its index and hunk lines it differs from `9ea9135f4c37` in one context line, the journeys list with main's `refused`. On `a1914d2d6b25`, which I rebuilt, it gives `32d92b706c39`, and 14b unchanged then gives `a4605273000f`. There: no script that starts a browser is left without the guard, 190 of 190 nearby tests pass, the ledger exits 0 from `23f5bdcca` and `06614a7ee2e2`, lint is 0, and `stepAlgebraFirstOperand` passes with `refused` and tries nothing outside.

## For main: the opener check reads the arrival (31 December): TAKE, both

`main-2c-OPENER-CHECK-READS-THE-ARRIVAL.patch` (`88754edd6f4b`) and `main-2d-THE-SAME-ON-A-BUILT-COPY-IN-CI.patch` (`9d5663ac7fb2`), tests only. Trees match: both on main `edc90d337a67`, after `main-2` and `2b` `dfc55b94597d`, and with `main-3-after-2` `632d5dfdab09`. All eight for main in order (`1`, `1b`, `1c`, `2`, `2b`, `2c`, `2d`, `3-after-2`) give `85a03e72bd1b`; ledger and lint exit 0 there, no test name removed.

- **`2c`, the check.** It reads the staged question as it opens, then after Done, then everything it read before. It passes at all nine sizes on built main, built `main-3`, and the dev server on main and with all eight. My fault, a keypad that opens with an ordinary question, turns it red. `main-3` needs it.
- **`2d`, the CI step** (the lane says it needs the owner's own yes). It adds one step to one job of `work-view-browser-matrix.yml`: no job, step or trigger is lost. Not run by me in GitHub Actions.
- **The lane's reading of the commits is right.** `aacc19399` and `b800534b1` keep the keypad down as a question opens on a phone; `30a3385fd` puts the cursor in the first box after "Your turn" and does not mention phones; `f2670f364` made the example a pop-up. Nothing says the keypad was meant to open there.
- **Raised, not owed:** the known case at 320x568 is meant to fail once cured, but it does so only while the keypad still opens. If the cure is that no keypad opens, the entry stays unnoticed; it should then be taken out by hand.

## On main today: arriving at a staged question on a phone (31 December)

**When it happens:** only when a worked example opened by itself first and the student closes it. Opened with no example, the same question shows no keypad and Submit is in reach, at all seven upright sizes. My runs below all had the example, and I first reported this without that condition.

The tool-sample lane asked me to prove it wrong that main, as built, opens the keypad on arrival at a staged question. I could not. I built the in-memory app as production is built, at `06614a7ee2e2` and with `main-3`, and arrived at the room lesson's Classwork Q4 by the chooser and by tapping Next.

- **The keypad is up on arrival** on both builds at 320x568, 390x844 (each at 100% and 200% text) and 740x360. Upright there is no action bar until Done; after Done the keys are gone and the bar is there. On a Chromebook no keypad opens.
- **The dev server hides this.** It runs each effect twice, so main's fault with fraction boxes takes their keypad as the page loads.
- **The old check `workViewOpenerCover --check=room` is red on built main** (exit 1, "no action bar to read") and green on the dev server. So `main-3` is not at fault and stays **TAKE**, with the lane's mended check before or with it. That check, `main-2c`, is held for a recut and I have not judged it.
- **A fault a student meets, not caused by `main-3`:** at 320x568 with normal text, the box being typed in is under the task header on arrival. The student sees the task and the keys and nothing else until Done. At 320x568 with 200% text, and on its side, the box shows and the step's name does not. At 390x844 with normal text both show. No real phone tried.

## For main: a turned tablet keeps the keypad on its fraction boxes (31 December): TAKE

`main-3-TURNED-TABLET-KEEPS-THE-KEYPAD.patch` (`1d00de1de928`) on `06614a7ee2e2`, tree `26487a0ed8a4`; or, after `main-2`, `main-3-after-2-…` (`e062d9521a0c`), tree `7816c03dd4c3`. Both match, and the code is the same in both. No switch.

**What I checked.** After any turn, every box must be as it is on a page freshly opened that way round. On main, one turn on its side and back leaves the fraction boxes of the table workbench without their mark, and the keypad does not open. With the patch every box was as fresh after five turns, on the table workbench and the staged table (10 boxes, 9 of them fraction boxes), and the keypad opened. That includes a box redrawn while the tablet was on its side.

**Corrected the same day: take the recut `main-3-after-2` (`be088177faca`), not `e062d9521a0c`.** The first cut's joined ledger record was out of key order, so `switchLedger.test.mjs` is red on it: 13 pass, 1 fails. I missed it: I ran the ledger script, which does not check order, and not that test. The lane's full run found it. The recut holds the same lines in order and changes nothing else. Tree `4edae74131fe` after `main-2`; all six for main give `3293e95fe6c3`. The ledger tests pass on both, 14 of 14. `main-3` alone is unchanged and was right. **TAKE** stands. I ran the same tests on new courses 48 and its join: 14 of 14 on each.

**The moved test is stricter, not looser.** `longSessionResources` read one line of source; it now runs the code and sees a box that left dropped, and still reads that each arrival goes through it. Holding on to boxes that left turns it red.

**Numbers.** 6 of 7 planted faults red; the seventh (giving back to a box no longer on the page) changes nothing a student meets. 307 near tests pass with both patches, and scenes `keypad-slow`, `keypad-short`, `keypad-done` and `phone`; ledger 0 both ways, lint 0; first-load raw bytes the same; test names removed 0, added 3. Not run by me: the full suite. No real tablet tried.

## For main: the box above the keypad on a slow phone (31 December): TAKE

`main-2-SLOW-PHONE-BOX-ABOVE-THE-KEYPAD.patch` (`4acc6721b87d`) on `06614a7ee2e2`. Tree `11a19fb50413` matches. On pull request 1041's merged tree `64c2a6711931` it applies untouched, tree `8073cc222722`, and the ledger exits 0 there too. No switch: it is a repair every student gets.

**The fault and the repair are real.** The same slowed tap at 390x664, 16 times each, at 8, 12, 20 and 30 times slower. Main left the box under the keys 4 times; the patch never did.

**Nothing scrolls that should not.** Patch and main side by side, at 390x664, 375x667 and 390x844, at full speed and 8 times slower: a student who scrolls away is left there, also while typing on the keypad; turning the phone and back ends in the same place; moving to another box leaves one observer, and Done leaves none. All as on main.

**One difference, harmless.** Where a tapped button does not take focus, as in Safari on an iPhone (imitated here, no real phone), opening Help with the keypad up now brings the answer box back into view behind it. The Help offer stays in the fixed header, and the hint it opens is in view on all four phone sizes I tried.

**Asked for, not blocking: a steadier test.** The new scene `keypad-slow` depends on timing. With the repair taken out it still passed on my machine once in one run. A steady one: with the keypad up and settled, scroll the view to its top, set the step's `data-step-room` again, and look for the box above the keys. Main failed that 4 of 4, the patch passed 4 of 4, at full speed.

**The steadier test came: `main-2b-STEADY-CHECK.patch` (`63ea9f39b731`): TAKE.** Straight after `main-2`, tree `568e69d9ca01`; one browser test file, only added to. It first checks that the box really is under the keys, so it cannot pass by luck. Run by me 3 times each way: with the repair it passes 3 of 3, on main's code it fails 3 of 3. All six patches for main in the lane's order (`main-1`, `1b`, `1c`, `2`, `2b`, `3-after-2`) give tree `4c896d4710bc`, as the lane says (`3293e95fe6c3` with `3-after-2` as recut, below); ledger and lint exit 0 there. I did not audit `main-1`, `1b` or `1c`.

**Numbers.** 446 near tests pass; scenes `keypad-slow`, `keypad-short` and `keypad-done` pass; ledger and lint 0; first-load raw bytes the same; test names removed 0. Not run by me: the full suite, and the other 14 scenes.

## Watched re-check, patch 5, fourth cut (31 December): TAKE, switches off

`patch-5-the-students-way-out.patch` (`ab8cdf5453eb`) at `d158b04e71c2`. End tree `1ece7400b3d8` matches; patches 1 to 4 are unchanged. It replaces the third cut below. Nothing is owed. No server file changed.

The question keeps main's own phone layout and scrolling, 64 pixels shorter, and "I don't know how to do this" is a row that stays at the bottom of the prompt. It is hidden while the student types.

**What was owed is cured.** I tapped every number and math box of the 30 questions, new layout against main's:

| Phone | Boxes | Behind the keys, new | Behind the keys, main's layout |
|---|---|---|---|
| 390x844 | 98 | 0 | 2 |
| 360x740 | 98 | 0 | 1 |
| 740x360, on its side | 111 | 1, by 16 pixels | 1, by 16 pixels |

The row was over no box. The last one is in a transformation tool, and as on main.

**Corrected:** I first wrote 6 on its side for each. My count compared heights only, and there the keypad covers one side of the screen: 5 of the 6 were beside it, in plain sight. The tool-sample lane found this. The script now checks the sides too, and I ran the 30 questions again on the production build. The upright counts stand: there the keypad is as wide as the screen.

The script and its 30 questions are in `docs/handoffs/lanes/audit-ten/box-count.mjs` and `box-count-questions.json`, with how to run them.

**Run again on a production build, the same.** The dev server can take the keypad from a fraction box (below, "On main today"), so I built the harness as production is built and tapped every box again: the same counts by that first measure. 16 of the boxes at each size open MathMaster's keypad; the others have no number keypad on the page to cover them.

**The way out is easy to find.** It is on the first screen for all 30 questions at all three sizes; with main's layout, for none. After typing it came back every time: 280 of 280 times after a tap outside the box, 27 of 27 after Done. So hiding it does not leave a stuck student without it.

**The shorter frame hurts nothing.** 1,697 controls at the three sizes: each can be reached. No drawing changed size and nothing is cut off.

**Raised, not owed.** On its side, a strip of about 16 pixels of the question shows under the row, because the prompt's own padding lies below it. It looks untidy and blocks nothing.

**Numbers.** 554 near tests pass; the journey passes at its four sizes; ledger and lint 0. Three planted faults each turn a test red. Switches off, the build is the same as the third cut's but for date and commit, and the first-load raw bytes equal main's. One test name went and one came: the layout test, rewritten for the new design and as strict. Not run by me: the full suite, the emulator tests again, a real phone.

## Watched re-check, patch 5, third cut with the phone layout (31 December): TAKE WITH CHANGES

`patch-5-the-students-way-out.patch` (`9e41e8e9087b`) at `f1147f06bc0c`. End tree `065774976b0b` matches. One thing is owed. The second cut (`53a3a747d1b1`, below) stays TAKE. No server file changed.

The lane asked whether letting the phone frame grow can hurt a tall tool. I drew 30 questions, one or two for each of the 23 kinds of tool screen a re-check can pick, on a phone held upright and on its side, with the new rules and without.

**What holds.** Every drawing keeps its size, nothing is cut off, and all 1,126 controls can be reached. The way out is always below Submit. The lane's journey passes, 154 of 154.

**Owed: the number keypad now covers the box being typed in.** On an upright phone, tapping a number box low on the screen leaves it behind the keys in four graph tools (three transformation screens and the graphed system). 11 of 83 boxes, against 3 without the new rules. The student can scroll by hand, but types without seeing it. The cause: the platform brings a box above the keys by scrolling the phone frame, and that frame no longer scrolls. Putting the class `mathmaster-mobile-local-scroll` on the prompt's own scrolling layer cured all of them in my trial, the 3 old ones too. A journey step with such a tool and the keypad open is owed with it.

**Raised, not owed.** The new layout brings the way out nearer for a short question only. On an upright phone it is nearer for 9 of the 30 and further down for 21, by up to two more screens; on its side it is further down for all 30. A row that stays at the bottom of the prompt would serve both.

**Numbers.** 373 near tests pass; ledger and lint 0. Switches off, the build is the same but for its date and commit, and no first load grows. Test names removed 0. Not run by me: the full suite, and the emulator tests again.

## Watched re-check, patch 5, recut (31 December): TAKE, switches off

`patch-5-the-students-way-out.patch` (`53a3a747d1b1`) at `d41d709b0bec`. End tree `983097ee0a5b` matches. Nothing is owed, and all five patches can be taken together.

Both things owed on the first cut are done. A question that could not be shown now has "Back to my work", which closes it and records nothing; the browser journey reaches that screen. The teacher's card no longer says the question is on the screen after the student has pressed the button. No server file changed since my read.

My three faults (the old button back, the close made to record, the old line back) each turn a test red. 189 near tests pass; the journey's 96 checks pass; ledger and lint 0. Switches off, the build is the same but for its date and commit, and no first load grows. Not run by me: the full suite (the lane's: 25,087 of 25,089 pass, 2 skipped, 0 fail).

Still raised, not owed: on a phone the button is far below the answer box.

## Watched re-check, patch 5, first cut, the student's way out (31 December): TAKE WITH CHANGES

`patch-5-the-students-way-out.patch` (`241ef6b45c10`) at `551e175bf1a3`, on the four taken below. End tree `3f4595905d74` matches. One small thing is owed; patches 1 to 4 can still be taken without it.

**What holds.** "I don't know how to do this" is kept as its own value, with no words and no response beside it. It is never a match or a mismatch. It is refused before Start and for another re-check, and a later typed answer changes nothing. "I did not watch" keeps none of it. No grade is touched. My five faults all turn a test red. 15 emulator tests and 194 near tests pass; the browser journey, ledger and lint exit 0. Switches off, the build is the same but for its date and commit, and no first load grows. Test names removed 0, added 2.

**Owed:**

1. When the question could not be shown, the student gets the same button. Pressing it records that the student does not know how to do a question they never saw, and the teacher's card and the kept result say so. That screen needs a way out that says something true, or one that records nothing. A test should cover it: none reaches that screen now. (Found by reading; not seen in a browser.)
2. The teacher's card still says "The question is on the student's screen now" above "The student pressed ...", when the question has gone from the screen.

**Raised, not owed:** on a phone the button is far below the answer box, under a large empty space, so a stuck student may not find it. One press cannot be taken back; the teacher can record "I did not watch" and ask again.

**Not run by me:** the full suite, and the rules and isolation suites again (this patch touches neither).

## Teacher-started watched re-check, new cut (31 December): TAKE, switches off

`slice-patches/watched-recheck/` at `ebc8fb9b3225`, four patches (`0f97d2ee0169`, `9b01af1a1619`, `52b98ebd8e83`, `f20988c92569`) on main `666581f983f9`. Sums and end tree `8d8a05369393` match. Nothing is owed.

**The seven things owed on the first cut are done.** I read each one and ran my first probe again. The student's record no longer holds the thing I sent by message. A new question takes nothing from an old one. After the bell the teacher still reads the answer and records what they saw. "I did not watch" keeps no note and no answer. Three quick taps make one re-check. A course Test is refused. The missing tests are there.

**What is new since the first cut.** The class's setting is four true or false choices in its teaching settings record, and saving other settings keeps them (a fault there turns a test red). The edited tests only add the new switch, functions and one read to exact lists; none is looser.

| Checked | Result |
|---|---|
| My faults | 14 of 14 turn a test red |
| Start beside a result, my own race | question left on the screen 0 times in 300 |
| All 31 standards with a question family | start and draw again |
| Tests near it | 103 files, 1,330 pass |
| Its emulator tests; rules suite; callable isolation | 14; 590; 5: all pass |
| Browser journey, switch on | exit 0 |
| Ledger, lint | 0, 0 |
| Switches off | the same 784 files, neither screen in the build; sign-in, student Home and teacher Home not a byte larger |
| Test names | removed 0, added 35 |

**The weak test the lane named (Start beside a result).** I put the result's read back outside the one step. The emulator test stayed green five times, and my race did not catch it either. The lane's unit test does: it pins where Start reads the result, and turns red. (Corrected: I first wrote that no test guards that line. I had run only the emulator tests on that fault.)

**Not run by me:** the full suite (the lane's: 25,085 of 25,087 pass, 2 skipped, 0 fail).

**For the owner before it is switched on:** a student who cannot answer has no way out of the question; only the teacher's result or the bell takes it away. (Patch 5, above, adds one.) Turning on the build switch adds 367 bytes to student Home and teacher Home by the lane's count.

## Teacher-started watched re-check, first cut (30 December): TAKE WITH CHANGES

`slice-patches/watched-recheck/` at `9202bf19c88a`, four patches (`d2bafe8c407c`, `0313254c7a05`, `04dc4234edfa`, `143afd8c4f41`) on `23f5bdcca7c9`. Sums and end tree `f28452bb09c2` match. A new cut on `666581f983f9` is coming; the list below is for it.

**What holds.** Every function refuses while the district switch is off, before it reads a student. A teacher of another class, a former teacher, an administrator, a student and a signed-out caller are refused. Nothing reaches the student before Start. No grade is touched. All 31 standards with a question family start and draw again. The words never speak of cheating or AI.

**Owed before it is taken:**

1. One thing the student's own record holds that the student should not have. Sent by message.
2. Start adds to what is already in the field and does not replace it. When a re-check was left with no result, the next one keeps the old question's words, hints and notes: my second question showed the first one's instruction.
3. After the bell the teacher's dialog forgets that the question was started. It hides the typed answer and offers only "Start" and "Not today", so "Showed it" cannot be recorded from the screen, though the server would take it.
4. "I did not watch" says nothing is recorded about the student, and still keeps the teacher's note.
5. Asking, starting and recording are not each one step. Three quick taps made three re-checks. A start beside a result left the question on the student's screen after the result, once in 20; nobody can then take it away before the bell.
6. Work that is a course Test is accepted as the work to ask about. No secure question can come out (they are not in the lesson's record), but the plan says never a Test.
7. Four of my nine faults turned no test red: an answer sent for another re-check, a second question over the first, and yesterday's re-check started or recorded today.

**The lists.** Honest. The wrapping list, the callable count 256 to 261, the five "not yet driven" rows with their reasons, and the one more schedule read are each true, and no test is looser. The new export `classMeetingWindow` only renames one argument, so that the new file does not name a single-class field; the guard counts files that do. It is the guard's own advice, put in a file already on its list. Fine.

**Deletion and export.** Both collections are in the deletion lists already, and a change of teacher removes the student's document. There is no student export in the code to add to.

**Numbers.** 217 near tests pass; the lane's 16 unit tests and 6 emulator tests pass; ledger 0; lint 0; no test name removed, 22 added. Switches off: 784 files before and after, none new; beyond the date and commit, the student page's file, the district profile's list and the two small mounts differ. Neither screen is in the build.

**Not run:** the full suite, the browser journey, the rules suite, the isolation suite. They wait for the new cut.

## Recovery reads the setting after refusing (30 December): TAKE

`12-RECOVERY-READS-THE-SETTING-AFTER-REFUSING.patch` at `0e509d9bf`, for the fault in `57k`. The sha256 is as stated, and the base is `1e519f6047f2`, rebuilt from `6d31bab28` with 01 to 57w.

- **The move is right.** The setting is read after the call is refused for its class, before anything is written, and used only there. The table of allowed reads is not touched.
- **The two points the lane raised are fine.** A retried transaction reads the setting again, which costs one read. Read outside the transaction's own reads, a switch changed at that moment counts from the next action, as it did before.
- **Numbers:** the isolation suite is 5 of 5; four Recovery files on the emulator 34 of 34; near tests 924 of 924; lint 0; ledger 0. The read put back before the refusal turns the new assertion red.
- **The end tree:** I get `591ef27f6721`, not `8655ac457665`. All four files come out as the patch itself names them, so it is the page that is wrong.
- **Polish:** the notes say "after every refusal". It is after the one for the class; a Recovery can still be refused later, for its own reasons.

**Not run:** the whole suite and the other emulator suites (the lane's, going now).

## Teacher settings: the built-in AI proposes (30 December): TAKE, switch off

At `27bea20eb7cd`. Both sha256 and all four trees are as stated; the ledger exits 0 for each. The two differ in one count of functions. Take one, not both.

**The integrator's conditions, each tried:**

- **It reads the one settings list.** All 28 settings on it today are offered, and nothing that is not on it is accepted back.
- **Now and New** are worked out from what is stored. No word of the AI's reaches the screen. I gave it fifteen bad answers: each became a question or nothing.
- **Nothing changes before the button.** Asking has no way to save.
- **Never a plan, a grade already given, or anyone else.** A setting worded as about a plan is left out of what is sent, accepted and saved. Only the caller's own classes, in their own district. New lessons only.
- **Recorded and undone,** class by class, all or none.

**Owed before `TEACHING_SETTINGS_AI` goes on:**

1. **Some students' names are sent.** A name that is also an ordinary word is let through when it starts a sentence or has no capital, and so is a name with an "s" and no apostrophe. The handoff says in bold that no student's name is sent, and the README names only nicknames. With made-up students, through the real server function: "Grace gets nine days of late work", "give grace nine days" and "Jamals work for nine days" each reached the stand-in for the AI. A sentence that opens with a student's name is the likeliest one of all. When in doubt, refuse and ask the teacher to say it another way.
2. **No test holds what is logged.** I made a failed request log the teacher's words, and nothing went red. The patch does not log them.

**Polish:** where a class has nothing of its own, "the usual value" means the teacher's choice for all classes, and the page then says "It is already that way".

**Numbers:** near tests 181 of 181 on the first and 167 of 167 on the second; 17 tests added, none removed; the two callables on the emulator 5 of 5; lint 0; the build with the switch off is the base's but for its date and commit. Twelve faults planted, eleven red; the twelfth is item 2.

**The joined set, not this patch:** the every-call isolation check (`test:callable-isolation:emulator`, which the full platform workflow runs) is 5 of 5 on the first patch and 4 of 5 on the second. It is 4 of 5 on the joined set without the patch too. `57k-TOOL-SAMPLE-7-NEVER-GRADED` has `advanceSectionRecovery` read a shared setting before it refuses, and the table of what a refused call may read was not made again. The read tells the caller nothing.

**Not run:** a real answer from the AI (no provider was called), the whole suites, and the lane's browser walk; I looked at one of its pictures.

**03, names in doubt and the log** (`48ad734c98cb`, at `ffad91bd2a07`; end tree `5883b339c1b0` after 01, `f5df25aafb74` after 02): **TAKE. It pays both things owed.**

- **Names:** in doubt, nothing is sent. The three sentences above and two like them now send nothing, and four plain requests still go. A short list of words no request can do without counts as a name only with a capital. The handoff says what can still be sent.
- **The log:** a test reads everything logged. The fault that went unseen now goes red.
- **Numbers:** 158 of 158 near tests on each tree, 5 of 5 on the emulator, lint 0, ledger 0. Five faults planted, five red. One test name goes, for the rule that changed; the new one is stricter.
- **Polish:** "oneil" for O'Neil is sent. Comparing the names with the apostrophes taken out would catch it.

## PLANE-SPACE-16, fit for one try (30 December): TAKE, switch off

At `1ca917f3eb`, on `4be36a3b6949` with 9 to 15. The sha256 and both trees are as stated; the ledger exits 0. The owner's yes (Q766) is the lane's report.

1. **What else reads the flag or the capability:** nothing but Pre-Flight.
2. **What a student can learn before results are released:** the server's reply to a submit is a receipt: no mark, and nothing on how the planes meet. On the screen it is withheld before and after Submit. The lane's check covers the Exit Ticket; I ran it for a Quiz too, and it passes. The student's own stored record holds the mark, as it does for every tool.
3. **A Recovery that deals one is marked right.** Through the function Recovery marks with: a right build and a right turn are right; a wrong one, a move that is not legal, and a claimed mark with no work are not. No question family makes a Plane Space item today, so none is dealt yet.
4. **The tests:** three names go and three come, for the behaviour the owner changed. None is skipped. One is a little looser: the refusals kept for the day the flag is turned back are now held by reading the source, not by running them.

**Numbers:** near tests 551 of 551; the marking on the emulator 15 of 15; lint 0; the build with the switch off is the base's but for its date and commit. Faults planted: a Test let in, five red; the capability apart from the flag, two red; the meeting told in an Exit Ticket, no unit test red, the browser check red.

**Asked for before PLANE_SPACE goes on:** the browser check is the only thing holding what is withheld, and no workflow runs it. Put `planeSpaceScreen.mjs` in one, with the Quiz among its roles.

**Polish:** the comment above the capability in `toolCapabilities.js` still says "no assessment mode".

**Not run:** the whole suite (the lane's, going now), and a screen reader.

**Second cut** (`5478c9b90b99`, tree `591b7b138136`, at `10e773531d`): the word stands. No app logic differs from the first (`b446dbc5558b`). It adds a test that a Test Cycle refuses the tool in every section (red with the rule removed), puts the Quiz in the browser check, and mends the comment. 123 of 123 Plane Space tests; ledger 0.

## Excluded values with no switch, third cut, and the brackets hint (30 December): TAKE

At `766b9ccd5`. The lane reports the owner's yes to both (Q758, and Q750 for the hint's words).

- **Excluded values** (`54015cd57167`, tree `c4bff630b826`, ledger 0, no test name removed, three added). Only the words changed. The eight phrases I named now mean none, "no lo sé" and "no entiendo" no longer do, and "zero", "0", "20 values" and "0 values, 2" are not read as none. 2,179 tool and list tests pass; lint 0.
- **The brackets hint** (`e87e82feb6d8`, tree `8fe34b842d23`) is the very file I read before: TAKE, nothing owed.
- **Both reach students when they ship.** The server marks the excluded values with the same file, so Functions go with or before Hosting.

**Not run:** the whole suite on either tree. The lane's runs: excluded values 25,761 tests, 0 fail; the hint 25,566 tests, 1 fail, which it says is the base's own. The six files of the joined set that lacked a package pass, 30 of 30.

## Excluded values, both patches, second cut (30 December): TAKE

At `eddac9b33`. Every sha256 and tree is as stated; the ledger exits 0; no test name is removed.

**The rule for "none" is in both patches:** no digit in the entry, and a word or sign for none in it, English or Spanish.

- **With no switch:** I put my phrases to it again, and more. All but a handful that are right today stay right. Still turned wrong: "there aren't any", "nope", "null", `()`, "0 values", "zero values", "vacío" and "conjunto vacío". "All real numbers" alone is wrong, as I listed it. I would add "vacío", the Spanish for the "empty" that is read already.
- **It gives marks too:** "x = 2" and "x ≠ 2" are now right without the switch. "2, x=2" is read.
- **Patch 12, switch on:** the same reading, and `+/-2`, "2 & -2", `[2, -2]` and `{}` are read. Switch off, every answer I tried is marked as on the base.
- **Polish:** "no lo sé" and "no entiendo" ("I don't know", "I don't understand") are taken as "none", where "no sé" is not. They are today as well.
- **The join:** 3,319 near and tool tests, all pass; the build with switches off is the base's but for its date and commit. On the no-switch tree, 2,179 of 2,179. Three faults planted in patch 12, three red.

**Not run:** the whole suites (the lane's, going now), the browser checks and the emulator.

## The excluded-values box, the part with no switch (30 December): TAKE WITH CHANGES

`slice-patches/excluded-values-no-switch/1-EXCLUDED-VALUES.patch` at `1ed3fd1db`, on the after-release set 1 to 10. Sha256 and tree are as stated; ledger 0; no test name removed, three added. It is one function, and it reads the whole entry.

**Owed: more words for "none".** This has no switch, so an answer that is right today and wrong afterwards reaches students the day it ships. I put 50 ways to say "nothing is excluded" to the marking before and after. All 50 are right today and 42 become wrong, among them:

- "none excluded", "nothing is excluded", "no values are excluded", "no x values" with a space, "not applicable", "N.A.", "D.N.E.", `Ø`, a dash, "empty set", "no solution";
- "none; all real numbers" and "x = none";
- **every Spanish one:** "ninguno", "ninguna", "nada", "no hay", "ningún valor". The tool's own words are shown in Spanish, so its answers must be read in it.

A list of whole phrases will always miss some. A rule holds better: an entry with no digit in it that has a word or sign for "none" means none. "All real numbers" alone stays wrong, as I listed it. Use the same reading in patch 9.

**Also worth keeping:** "2, x=2" where 2 is excluded is right today and becomes wrong. Patch 9 reads it. While patch 9's switch is off, a student is not told that an entry could not be read, only that it is wrong.

**The two edited tests** hold the new rule, and are stricter. **I ran** 2,179 tool and list tests, all pass, and planted two faults, both red. **Not run:** the whole suite and the emulator on this tree.

## Unfinished answer 9 to 11, course patches 29 and 30, and the join (30 December): all TAKE

At `644117023`. Every earlier patch is the same file. Every sha256 and tree is as stated, and the ledger exits 0 over each set.

- **9, the excluded values.** With the switch on, the box reads `x = 2`, `x ≠ 2`, `±2`, "2 and -2", fractions and a pasted minus sign. An entry it cannot read is asked for again, and is not right where nothing is handed back.
- **10, a Test and a Live Challenge.** The three marks a tool adds to its work are sent only where an unfinished answer is handed back. A Test and a Live Challenge get the work they always got.
- **Switches off:** the build of the joined tree is the base's but for its date and commit.
- **Faults:** five planted in 9 and 10, five red. No test name is removed; 49 are added over the set.
- **Tests:** 3,126 near and tool tests on the joined tree, all pass.

**Owed before the switch goes on: more ways to write "none".** "nothing", "no restrictions", "no excluded values", "none excluded", "not applicable", "NA", "N.A.", "D.N.E." and `Ø` (a letter many keyboards have, for `∅`) are right today where nothing is excluded. With the switch on they are asked for again, which costs nothing; but on a Test, and at the close, they are marked wrong. Read them as "none". `+/-2`, "2 & -2" and `[2, -2]` are worth reading as well.

**At the join with ROW-555** (after-release patch 3). The branch lists that patch but does not hold its code, so a merge with the branch says nothing about it. I joined the two:

- Git joins the code without a conflict but leaves `parseNumericAnswer` imported twice, and the file then does not load. The README names this line. The ledger record does conflict.
- **Not in the README:** patch 9's test "switch off, as shipped: no mark changes" goes red, because it describes the box from before ROW-555. It must follow ROW-555's reading there. The other 57 tests I ran on that join pass.

**Not run:** the whole suite (the lane's, still going), the browser checks, and the emulator again: no submit code changed since my run.

## Unfinished answer, the join and the brackets hint, recut (30 December): all TAKE

At `7847486d4`. Every tree is as stated and the ledger exits 0 over each.

- **Unfinished answer.** Only patches 7 and 8 are new, and 7 differs from the one I read in one test alone. That test now holds the Number Line's work as it is sent, and that "one end is placed" is behind the switch: I took the switch off that line and it went red. My emulator run on the first recut still stands, since no code changed.
- **The join.** No code differs from the join I read but the teacher's note of patch 27. The new test puts an empty piece first, last and twice into every captured right answer. The fault that no test saw is now red.
- **Together:** 3,116 near and tool tests on the joined tree, all pass.
- **The brackets hint** is now silent for `(-2^n)` and for a power written `2n+1`. It still speaks for the same power written `1+2n`: true, but no help. That is rare, and only a polish note.

**Not run:** the whole suite. The lane reports 25,602 pass, 2 skipped and 1 fail on the unfinished-answer set, the fail being the base's own `recordsWithoutDistrict`; the course set's run is still going.

**The runs, 30 December.** The lane reports: course set `f0bcf58f901a`, 25,777 tests, 25,774 pass, 2 skipped, 1 fails; unfinished-answer set `d2caee385929`, 25,613 tests, 25,610 pass, 2 skipped, 1 fails. The one is `recordsWithoutDistrict`, and I ran that file on the base `c24eba13a39c` and on both sets: the same failure, word for word. That test stops at its first complaint, so I set the first aside and ran it again on all three: the same second one. Neither set adds a record without a district. The launch line `694dccb80` has the test mended already: 8 of 8 there. **Still going:** the `polish-screens` job on both trees.

## PLANE-SPACE-11, course patches 27 and 28, and the brackets hint (30 December)

**PLANE-SPACE-11-STUDENT-WORK-OWED: TAKE, switch off.** At `86a607ce68`; sha256 and tree `493d82bfd38b` as stated; ledger 0 over 9 to 11; four tests added, none removed.

- When the server cannot be asked, the teacher now reads that the student's planes could not be opened. The sentence begins "If this is a Plane Space question", because the file cannot know. That is honest.
- A test in the platform suite now draws the real dialog. The fault that nothing saw on patch 9 turns it red, and so does a silent failure.
- The 56 Plane Space tests pass. With the switch off, the build is the base's but for its date and commit. **Not run:** the browser journey and the whole suite (the lane's).

**Course patches 27 and 28: TAKE, switch off.** End tree `e23dd5a43c11` as stated; ledger 0. In Pre-Flight, a note above each proof says that only saved steps earn credit. That is how the marking works. The build with the switch off is the base's.

**The brackets hint.** I asked the real grader and the real message for 33 wrong and right answers.

- **Untrue in one case.** For `(-2)^n`, a student who types `(-2^n)` did use brackets, round the wrong thing, and reads "Without them ...". Either say nothing there, or use words that fit both: "Check your brackets. In what you typed, the power goes with the number only, not with the minus sign."
- **Everywhere else it is true**, and it never gives the value. It says nothing for `-(2^n)`, `-3*2^n` or `-6^n`.
- **Two things to know.** `5-2^n` for `5+(-2)^n` also gets the hint, though that student may simply have subtracted: true, but it points to the form. And `-2^(2n+1)` for `(-2)^(2n+1)` is marked wrong although the two are equal for every whole n. That is the marking today, not the hint's doing; the hint there sends the student after brackets that change nothing. Better silent on an odd power.

## Unfinished answer, second cut; the 26 course patches; the two joined (30 December)

All three folders are at `6d81dfd37`. Every sha256 and every tree is as the READMEs state, on `c24eba13a39c`. The ledger exits 0 over each whole set.

**With the switches off, nothing changes.** I built the base, the 26, and the joined tree. All three have the same 784 file names and the same contents but for the build's own date and commit.

### Unfinished answer, eight patches: TAKE WITH CHANGES

- **Owed: one red test.** `tests/tools/intervalNumberLineSharedGrading.test.mjs`, "the component reports the same live work it submits, and only as the question itself", is green after patches 1 to 6 and red after 7. It quotes, word for word, the line that builds the Number Line's work, and patch 7 rewrote that line for "one end is placed". What a student sends is unchanged with the switch off. Bring the test up to the new line, and no looser: it should still say what is sent with the switch off, and that `oneEndPlaced` is sent only with it on.
- **What I asked for on the first cut is done.** On the real submit function: an older screen's right answer with no corners is accepted at 100; the new screen's "not said yet" is handed back and uses no try. After a question is replaced and answered again, it is no longer read as unfinished. Only My Math Path and Corrections read the second button's mark.
- **"None" for the excluded values:** "none", "no", "N/A", "∅" and "DNE" all finish the box, and are right when nothing is excluded. The new screen names an empty box whether or not there is anything to exclude, so it gives nothing away. An empty box from an older screen still counts as an answer.
- **One end placed on the Number Line** now counts as an entry, and at the close it is marked with no credit. I think that is right: the student did begin.
- **Emulator, on this cut:** 40 files, 394 of 394, and My Math Path, 54 of 54. The same with the switch on.
- **Faults:** seven planted in 6 and 7, seven red. No test name is removed; 41 are added.
- **Still open at the join with ROW-556:** the one line the README names.

### The 26 as one set: TAKE

- **The marking is what was audited.** I compared the finished files with the last tree I audited (`47a6247cc809`). The mathematics, the marks and the My Math Path graders of all five tools, and the exact-answer checker, are the same files. The graders and declarations differ in one import and in where the "nothing entered" rule sits.
- **The edits to files that were there before** are the same edits. What else differs is main's own later work.
- **The standards:** all 106, sentence by sentence, are the audited ones.
- **CI:** 17 jobs before, 18 after. None is lost; only `gate` changed, to wait for the new one.
- **Faults:** six planted in the new wiring, six red. No test name is removed over the set; 194 are added.

### The two joined: TAKE WITH CHANGES

I merged them again with the five resolved files: `40283c36c704`, then `d8f19738fc33`, as stated.

- **A right answer is never called unfinished.** I put about 29,000 made-up answers to the four new rules and to the graders. No right one was refused. Nor was a right answer typed as `1 1/2`, `3 / 2`, `\frac{3}{2}`, `+1.5` or with a pasted minus sign.
- **Where the two disagree**, the rule says "finished" and the grader "not yet": two points one above the other, on a wave or a piece. Those go on as they do today, and the screen already says what is wrong.
- **The rules give nothing away.** They read the question as it is handed out, with no answer in it, and give the same list. That the Unit Circle has no rule is right.
- **Owed: one test.** "Add a piece", left empty, is not counted against a right piecewise graph. That is so today, but no test holds it: I made the rule count the empty piece, five right answers were refused, and every test stayed green. Add an empty piece to the captured right answers. Five other faults in the new rules went red.

**With the after-release line:** both merge onto `55d8256278c5` with no conflict. On the joined tree there I ran 3,114 near and tool tests: 3,113 pass, and the one red is the Number Line test above.

**What else I ran:** 949 near tests on the joined tree, all green; the 2,165 tool tests on the 26, all green, and on the unfinished-answer set, one red; lint 0. **Not run:** the whole suite on any of the three (the lane's), the browser journeys (audit eight's), and the emulator with the new tools' own questions and both switches on.

## PLANE-SPACE-9-STUDENT-WORK (30 December): TAKE, switch off; two things owed before it goes on

`slice-patches/PLANE-SPACE-9-STUDENT-WORK.patch` at `66cf97be5f`, sha256 `086d56e75eda`. By plain `git am` on `4be36a3b6949` it gives `2c8b61c475ac`, as stated. It also applies unchanged on `6d31bab28` and `d84b42b9a`; I ran nothing there. The ledger exits 0. No test is removed, nine are added.

- **Switch off, nothing changes:** the two builds have the same 784 file names and the same contents but for the build's own date and commit. None of the new code is in them.
- **Switch on, it is right:** the dialog shows the student's three planes and how they meet, or the moves they made, above the scratchpad. Another kind of question shows the scratchpad alone. By mouse and by keyboard.
- **Who may see it:** the server decides, by the rule the Response Inspector has now: the student's teacher of record, and never a secure Test. No function changes. The call writes nothing.
- **It is taken away with the dialog.** The holder hands React its own clean-up, which React 19, the version here, calls.

**Owed before the switch goes on**

1. **A request that fails looks like no work.** The new section then draws nothing, and the teacher reads "No saved scratchpad is available for this question" over an answer that is there. The same dialog already takes care with this for the scratchpad: "it is not known whether the student saved any". For a Plane Space question, say that what the student built could not be opened.
2. **Nothing in CI sees the section vanish.** It is put in only while the dialog has exactly two parts. I changed that count: every platform test stayed green, and the section was gone. Only the browser journey went red, and no workflow runs that journey. Add it to one, or add a test that draws the dialog.

**What I ran on `2c8b61c475ac`:** 2,616 related tests in 239 files. One failed only under my own network guard; its file passes on its own, 45 of 45. Lint 0; the real marking function and inspector on the emulator, 12 of 12; the browser journey, all seven checks. Six faults planted: four red in the platform tests, the two above red only in the browser. **Not run:** the whole suite (the lane's: one failure, the base's own), first-load bytes with the switch on, a Chromebook, a screen reader.

## 11, a typed fraction in Grab the Graph (30 December): TAKE

`after-release-set/11-GRAB-THE-GRAPH-FRACTIONS.patch` at `b6f66d2bb`, sha256 `8fbb24a81d06`. It needs 4 (ROW-556) and Grab the Graph itself.

- **Rebuilt:** `d84b42b9a`, its list 02 to 32 without 26 and 27, then 1 to 8. The base is `3bcc2e3cc9a7` and the end `db3c179490ac`, as stated. Two joins on the way: at 4, both sides' imports in `TransformationsLab.jsx`; at 4 and 5, ledger records. Its own ledger exits 0.
- **What it does:** a typed 1/2 in the a, h and k boxes stays 1/2, and the graph, the handles and the equation read it as a half. I tried 21 typed forms: whatever was read before is read the same, and only fractions and mixed numbers (and a long minus sign with them) are new. An empty or half-typed box still draws as 0.
- **A handle keeps the student's text** where the number is the same. A handle put at 0 beside an empty or half-typed box writes the 0.
- **Switch off, nothing changes:** the builds with and without it hold the same files but for the build's own date and commit, and no screen loads anything different.
- **Tests:** none removed, two added. Two selectors in the browser check follow the new kind of box; none is looser.

**What I ran on `db3c179490ac`:** 1,061 related tests in 64 files, 0 fail; lint 0; the whole Grab the Graph browser check, 106 of 106; four faults planted, all red. **Not run:** the whole suite, by the lane or by me. The release that takes it needs one.

The lane's full run on `5ebb3420c8e0`, which the TAKE on 1 to 10 waited for, is reported clean. The run on `721a35f35e53`, after 7 was made smaller, is still awaited.

## An unfinished answer uses no try (30 December): TAKE, switch off; three things owed before it goes on

Folder `slice-patches/unfinished-answer` at `e514c56a3`, on `c24eba13a39c`. Mine: 1, 2, 4 and the server half of 5.

- **Rebuilt:** sums and all six trees are as stated. The ledger is 0 after each of 1 to 5, and 0 over the whole set. 6 alone exits 1, as its page says: it counts from the base. No test is lost: three names change, each for the same check of who asks the rule.
- **Switch off, the build is the same** as the base in all 784 file names, apart from the build's own date and commit.

**Owed before the switch goes on**

1. **"No corners" from an older screen is refused.** In build-each-inequality with the corners asked, a region with none is finished by pressing that there are none. Only the new screen sends that word, and the server goes live first. Until the page is loaded again, a right and complete answer is handed back every time. Shown on the real submit function: refused as unfinished; with the new word, accepted at 100. The server could let that one part pass when the word is missing, right or wrong. The lessons in this repository all have corners; a teacher's own may not.
2. **The close's mark outlives a new version on a DOL.** A DOL replacement sets the tries back to 0 and keeps `markedUnfinishedAtClose`. The first answer to the fresh version, right or wrong, is then read as "marked unfinished" and left out of the skill record. Clear the mark when a question is replaced.
3. **The join with ROW-556.** There the inverse lab takes 1/2 as the chosen x. This rule reads x with `Number`, so with x = 1/2 and an empty inverse box it says "finished", and a try is used. With `2/` as x it names nothing. Read x as the lab does (`inverseLabInputNumber`). Otherwise the two sets join: only three ledger records conflict, and 54 related tests pass on the join.

**The lane's three questions**

- **Excluded values left blank count as an answer: right.** The screen tells the student to leave it blank when there are none, and it is never named when blank, so nothing is given away.
- **The close: right.** It marks only with no try used, never a blank, and only for an assignment that closed after the switch's date. It writes no skill or mistake record, and the question does not count as done for classwork.
- **The second button's mark: right.** A blank answer that carries it is still blank. On My Math Path it only skips the check for missing parts, and the missing parts are marked wrong.
  - **To know:** that skip is in the marking code that a secure Test and a Live Challenge also use, and the design says neither changes. No screen there sends the mark, and it earns nothing. Better asked only on My Math Path and Corrections.

**Is a finished answer ever called unfinished?** I recorded the tool work that the repository's own tests mark, 99,462 pieces in 14 tools, and asked the new rule about each. Of the 75,485 right ones, only four kinds were called unfinished:

- no corners, above;
- "none of these" in the Sign and Solution Analyzer with its button not pressed, which the grader also calls incomplete;
- a question with a broken point in it;
- place-a-point, which was my own script with that switch off. With it on, 0 of 309.

**What I ran on `82f7d707b07c`:** 6,107 related tests, 0 fail; lint 0; twelve faults planted, all red. **Emulator, which the lane could not run:** 394 tests of the functions that take answers and 54 of My Math Path, all passing with the switch off and again with it on. Also an unfinished answer through the real submit function: no try and nothing written with the switch on; one try with it off. **Not run:** the whole suite (the lane's is going), a browser.

## The after-release set, second cut (30 December): TAKE

Folder `after-release-set` at `37056b9b8`, on `6d31bab28`. The lane's full run on the first cut was not clean, so 7 changed. **My first TAKE missed both of 7's faults:** I ran the related tests, and those two files were not among them.

- **Rebuilt:** every sum and tree is as stated, and both orders end in `5ebb3420c8e0`. The ledger is 0 after each patch. No test name removed. Ten of the files are byte for byte the ones I read.
- **7, the import's warning:** a Plane Space block is no longer called "has no effect" while its switch is off. Right: the field is known and waits for its switch.
- **7, the edited test is stricter.** It wants the old sentence still, and the new one with the missing field named.
- **10, right.** With a half-typed x the lab says that x is not a number yet, and the answers that depend on it are unfinished. 141,120 cases, before and after: no mark or score changes, and only a chosen x that cannot be read makes a view unfinished.
  - **To know:** at a deadline, unfinished work is not submitted. A view with the right restriction and a half-typed x had a part score there before, and now has none. That is the rule for an empty box today, so I agree.
- **7, cut once more (`416f70ba4b1d`, 7b `2b52a944bee1`, at `294fb0f7e`): TAKE.** One line of the program changes: `ToolDataNotReady.jsx` imports `districtSettings.js` plainly. The other sums are the same and both orders end in `721a35f35e53`. The question's chunk now asks for that file (1.3 KB) at once. The app already loads it with Home, so a signed-in student or teacher fetches nothing sooner. Only the demo school's screen, which can open without the app, gains it. The database package was loaded with the question before, and firebase is still asked for on demand here. The setting is still read only for a question with a gap. 305 near tests, 0 fail; lint 0; Home +0.1 KB for a student and a teacher against the line.
- **What I ran on `5ebb3420c8e0`:** 3,264 related tests, 0 fail; lint 0; four faults planted, all red. First load against the base: sign-in the same, a student's Home +0.3 KB, a teacher's +0.3 KB, within the budget. **Not run:** the whole suite (the lane's is going), the emulator suites, a browser.

## Three patches for the launch line (30 December): TAKE

Folder `slice-patches/launch-line` at `9c274145d94e`, on `5e8730b0c765`, in the order A, B, C.

- **Rebuilt:** sums and trees are as stated (`61a7ec9c3af2`, `a10b3bd43604`, `695881437c57`). The ledger is 0 after each. No test name removed.
- **B and C are the same code** as `4417748bb759` and `e83572956a59`, line for line, outside the ledger records.
- **A is the cut I read, less the Audit's repair.** Every other line of the rule is the same, and one test case is new. Until AUDIT-SERVER-MARKED-ONLY lands, a repair in the Full Assignment Audit can still write a question into a Test that MathMaster cannot mark. The lane's page says so.
- **C, the read of a student's sessions with no district filter: right.** It asks for the signed-in student's own sessions only, uses them for a yes or no, and shows nothing from them. A start in another Test does not count, and a planted fault there goes red.
- **B, the picture:** it fits and reads well. The note is folded with the other authoring notes, as every such note is. That is for the owner.
- **What I ran on `695881437c57`:** related tests, 3,339 pass; the emulator files that touch Corrections or the hold, 184 pass; lint 0; two faults planted in A and three in C, all red. **Not run:** the whole suite (the lane's is going), the build, a browser.

Two files failed in my first run, on the base as well, and neither was the patches. `secureTestQuestions.test.mjs` wants a `demo-` project, and I gave it another name. `districtWrappedTestCycle.test.mjs` is in the polish notes.

## The after-release set (30 December): TAKE

Folder `after-release-set` at `7d70cfa83`, on `4be36a3b6` (tree `876ccf5dc8ba`).

- **Rebuilt:** every sum and tree is as stated, in both orders. Patches 1 to 9 and the second count, and the pair first with 7b, both end in `620afb99557c`. The ledger is 0 after each patch. No test name removed.
- **Against the cuts I had read:** 549, 554, 412, 324, the row 343 test and both counts have the same code lines. 555 changes only in an import that main has widened. 556 and the tool sample change where the page says, and nowhere else.
- **On newer lines:** the set merges with `main` `7ee7fe4b1` and with the line's tip `7e54fc738` without a conflict. I did not run the tests there.

**9, a rounded candidate: right.** I made up equations with two known roots and judged them with exact fractions of my own.

| Candidates typed to 3 decimals, 36,422 cases | Before | After |
|---|---|---|
| A right check refused | 12,816 | 576 |
| A wrong decision accepted | 10,300 | 0 |

With exact candidates nothing changed: 39,156 cases, none wrong either way. The 576 left are students who type the exact sides beside a rounded candidate, where a steep line takes the two more than 0.01 apart. The old code refused those too. When a student works both sides out from their own rounded number, 189 are refused instead of 12,623. The changed expectation in `signSolutionAnalyzerSmallValues.test.mjs` is a correction: at x = 1 both sides are equal, so it is a solution.

**4, the inverse lab: right for a typed fraction, one line to follow.** `1/2` and `0.5` now get the same words, and an empty box is called empty. But a chosen x that is half typed (`2/`) is no number, and then `returnsX` is false. The line says "f⁻¹ only returns inputs from the side of the vertex that f keeps", for a straight line as well, and an empty inverse box is called "not right yet". Say that x is not a number yet, and count the view as not finished. The mark is no worse than today's, where such a box is read as 0. A later patch will do.

**7, the tool sample: right.** The hold comes before the unmarked answers' path, so nothing without its numbers gets through on the browser's word. A replacement question still passes. With the switch on, a blank is held and not returned: I agree, for the question is at fault and no try is spent. With it off, the three old kinds of answer get main's own reasons.

**What I ran on `620afb99557c`:** 6,459 related tests, 0 fail; lint 0; six faults planted, all red. First load against the base: sign-in the same, a student's Home +0.2 KB, a teacher's +0.3 KB, within the budget. **Not run:** the whole suite (the lane's is going), the emulator suites, a browser.

## The maintenance hold, second reading (28 December): TAKE

`claude/lane-maintenance-mode` at `335b76324f7f`: the four commits after `0e616ccf6`.

- **Its file not loading:** fixed. The closed screen has a root of its own, apart from the app. With the file blocked, and with the watch inside it broken, the student's page is as usual.
- **Never going:** fixed. In my own trial, the same one as before, a release's screen is gone after its return time and a data closing's after 12 hours, with the server silent throughout.
- **A paused Test:** fixed. In the last 15 minutes the unlock, and an unarchive or publish that would restart a Test's clock, are refused. So is added time that would run into the closing.
- **Asking again:** a page waits 30 to 60 seconds after each failed answer. The polish note about 15 seconds is settled.

**The check before the write (`openingRestartsATest`):** it can be passed, and I would leave it. I ran it on the emulator. It takes one assignment both archived and unpublished, with a paused Test, and one person unarchiving it in the same instant as another publishes it, in those 15 minutes. Both went through and the clock went on. To close it for certain, ask again inside `holdCourseTestClocks`, where the clock is restarted.

**What I ran:** ledger 0 with nothing unboxed; lint 0; 3,014 related platform tests; the Test-start file on the emulator, 3; callable boundaries, 154; the browser check, 22 checks. No test name removed, 53 added since `main`; the edited tests are as strict or stricter. Four faults planted in the new server lines, all red. Switch off, the build is `main`'s but for its time, its commit and file-name hashes (and the order of the manifest that lists them). Switch on, first load is within the budget.

**Not run:** the whole platform suite, the rules suite, student purge, callable isolation and export and purge again since the first reading, `build:firebase`, CI.

## The maintenance hold (28 December): TAKE WITH CHANGES

`claude/lane-maintenance-mode` at `0e616ccf6`, on `main` `87c8d9fbd69a`. Most of it was read and run at `0dc3d5396d71`. The three later commits were read, and what they touch was run again.

**Owed before `SHOW_MAINTENANCE` goes on**

1. **If the closed screen's own file does not load, the whole app goes.** `MaintenanceNotice` has no error boundary of its own in `src/app/shell/AppShell.jsx`, so the failure reaches the last one, around everything. I blocked `Closing.jsx` in a browser: the student's page was replaced by "MathMaster was just updated". With the file let through, the page is as usual. It needs a boundary that shows nothing, and a test that blocks the file.
2. **If the server stops answering after a closing began, the closed screen never goes.** I ran the watch with a server that answers for ten minutes and then fails, as it would if the functions were rolled back to a release without `maintenanceStatus`. Twenty-four hours later it was still closed, for a release and for data work, and also after the record was removed. The screen has no button. It should go by itself once the closing's own last moment has passed (`opensByItselfAtMs`, the later of the record's and the server's). The server opens itself then, so nothing is let in early.

**Owed before `holdWhileClosed` goes on**

3. **A paused Test can be resumed after the last look.** The look passes over a paused Test, because its clock is stopped. A teacher may still resume it, or unarchive its assignment, up to the closing. Its clock then runs while MathMaster is closed. Tried with the real clock code: a 90-minute Test resumed five minutes before has 65 minutes left at the closing and is over when it reopens. Refuse both in the last minutes, as a Test's start is. `functions/shared/maintenance.mjs` says "nothing timed can start after it", which is not true until then.

**The three places the lane asked about**

- **Jobs held only with an event:** right. All 17 jobs are scheduled ones and go through the wrapper; a tool gives no event. Taking the hold out, and holding tools too, each turned a test red.
- **The deletion stopped and resumed:** right. The lane stops after 0, 2 and 4 steps. I ran 1 and 3 as well: `--resume` finished both students each time.
- **The closed screen:** typed work and the focus come back, and no key reaches the page under it. It does not fail open in cases 1 and 2.

**What I ran**

- Ledger 0 with no hunk unboxed, and lint 0, on both commits. No test name removed, 49 added. The changed workflow parses, with the same ten jobs and one step more.
- Platform: 2,077 related tests passed at the first commit, 887 at the last. The tool on the emulator, 4, on both.
- Emulator, at the first commit: student purge 53, a Test's start 1, callable isolation 5, callable boundaries 154, export and purge 6. All passed.
- The browser check: passed twice at the first commit (16 checks), once at the last (20).
- Switch off: the build is `main`'s but for its time, its commit and the hashes in file names (784 names compared). On: about 0.1 KB more on each first load, within the budget.
- Faults planted: 15. Eleven turned a test red. Two made the tests run without end, so they do not pass, but nothing says why. Two stayed green, both harmless: asking for the hold with the switch off (it then reads nothing), and one of two checks for "stopped" (the other still holds).

**Not run:** the whole platform suite, the whole rules suite, `build:firebase`, CI.

**The eight points owed by the design** are met in the code, except that point 4 (a tab must time its own reopening) still depends on an answer from the server: that is case 2.

## Design: closing MathMaster for maintenance (28 December): TAKE as a basis, with eight points owed

`docs/plans/2026-12-28-maintenance-mode.md` at `40540bbb887f`, read against `main` `87c8d9fbd`. The hold first and the rules later is the right order.

**What holds up**

- All 256 functions a browser calls in the main server package, and all 17 jobs, pass the two wrappers. The coverage test names them.
- Locking the rules does throw away an offline save. I ran it with controls: reconnecting while locked, the save is refused and gone; with no lock, or reconnecting afterwards, it is saved.
- The rules have no room. With the closing flag in a record of its own, the six-class lesson is refused. In the record the rules already read, nothing is refused, and the same two requests pass the 850 mark.

**Owed in the design before code**

1. **New sign-ins are not all refused.** A student who has signed in with Google before calls no server function on signing in again (`src/auth/AuthProvider.jsx:131-135`). Only the closed screen stops them. And if the server keeps answering "who am I" for a teacher who reloads, it answers a teacher signing in afresh too, unless it looks at when they signed in.
2. **The tool must also look back 10 minutes before closing.** Due 21:25, finished 21:24, closed 21:30 to 00:30: the answer arrives at 00:31 and is held for the teacher unless the server already had it saved. Without the closing, arriving at 21:33, it counts.
3. **Deadlines are each student's own.** Extensions and extra time move them, so the tool has to look at those as well as the lesson's date.
4. **Reopening at the stated time writes nothing, so open tabs hear nothing.** Tried: 8 seconds after the time, a tab watching the flag had heard only the closing. The screen must time itself, and not by a device clock that may be wrong.
5. **The 4-hour limit belongs in the check itself.** In the tool only, a date typed in the console could close MathMaster for a year.
6. **"Proved on" looks only at jobs.** A function called just before closing can run for up to 9 minutes, and each server program may use its old answer for 15 to 30 seconds. Wait for both, and for programs that run on a saved record.
7. **For step 2, not in the district rules' record.** That flag's turn-back refuses if anything else has changed the record (`scripts/lib/districtRulesFlag.mjs`, `planTurnBack`), so a closing would block it. In a record of its own it breaks the six-class lesson. Step 2 has no home for the flag yet.
8. **What the two wrappers do not cover, to be named:** the four Path release functions in the second server package (root administrator only); the return from Google's Classroom permission page, which has a third wrapper; the two redirect links; 11 programs that run on a saved record; and everything a page saves directly.

**Reopening with a data job half done is not safe on a page's instruction alone.** The purge, restore and label tools should check the hold themselves before each batch and stop when too little time is left. Going back to a release from before the hold also opens MathMaster at once.

**The owner's questions**

- **2** is really two: for a release, reopen on time; for a purge or restore, reopen on time or stay closed until the owner says?
- **3** puts four things under one override. A running Test should have none until Tests can be paused: its clock runs on and saves are refused.
- **4** should say that the administrator let in is the owner's own teaching account, so their open tabs keep saving too.
- **Missing:** on which days and hours may it be closed, and with how much notice? Thirty minutes on a school evening is short for homework.

**Not checked:** the release pages it quotes, the first-load bytes, the live site.

## District: readiness line 6, an account with no label and no record (27 December): TAKE

The fault is real: such an account was counted and line 6 still read READY. It is now NOT READY with `--expect issueDistrictClaim=true`, staff and students apart, and the flag tool refuses an older report that says READY beside one. Counts only; the label tool writes what it wrote before.

- **Disabled accounts not judged:** right. Nobody can sign in with one, a session still open has no label and so is refused by the rules, and once enabled again it is judged.
- **Several districts:** such an account names none, so stopping every active district's report is the safe reading.
- **The reversed expectation** (accounts with no record used to leave the line ready) is stricter. No test name removed, 2 added.

**Raised, not owed:**

- The line says to put the record back, or disable or delete the account, but gives no way to tell which account it is. `count-leftover-accounts.mjs` finds only those of a planned purge. A private list, as that tool writes, would do.
- The README says it is not known whether real accounts are in this state. The 27 accounts an earlier purge left behind (below) have no roster row, so any with a student's role and no label will be counted. Do that clean-up before the readiness run for the switch.
- "Nothing can label an account with no record" is not so for the root administrator, whose own sign-in labels the account and writes the record (read, not run).

**Numbers.** 219 platform tests that touch these tools, 0 fail; with the "No teacher yet" patch as well, 230 in a slightly different set of files, 0 fail. Emulator: readiness 13 and the flag tool's 7, each alone and with both patches; the two-district rehearsal 28 with both. Six faults planted, five red; the sixth was my own mistyped edit and shows nothing. Ledger 0 and lint 0. No full suite, and not `test:rules` whole.

## District: a label settles a student with no teacher or no class, on the rules join (27 December): TAKE, but for one ledger file

Compared with `6769bba802f8`: every changed line of product code and tests is the same, and both safety checks are in. What differs is the join's: the wording around step 6 of the switch order (the sentences the patch adds there are the same), and the ledger entries.

**Owed if it lands after R2 is on main**, as its README says it should. The remake put two joined entries in place of the six it had in `districtRequest.js.json`. Against today's main the ledger passes. Against the join it exits 1, with six boxes missing: `22132fc2b30640df`, `83f9f3427fe4e06f`, `c902395eaec547e0`, `e41cf654a6fe79fb`, `ed7ad10a95e785f0`, `edcbf3405b3b27c0`. I put those six back and took out `36d50eaa1c8fd8ce` and `c3c4968dbfe9651a`: 0 against the join. The two sets cannot be kept together.

**Numbers, on the join.** 4,555 related platform tests, 0 fail. Emulator: 194 pass, and the flag tool's 7. Lint 0. With the join's own rules and their flag on, a teacher or an administrator still cannot give a student another district, on creating or changing the record. Taking out either safety check turns a test red. No full suite.

## District: a label settles a student with no teacher or no class, remade (27 December): TAKE

Line 19 now counts the records older than the rules' flag, the flag tool refuses while a student in no class names another district, and the note on open sessions is right. 4,465 related tests and 201 on the emulator, 0 fail; lint 0; ledger 0 against R2 (2 boxes missing against main until R2 lands). Four faults planted, four red.

## Classroom sends no automatic zero after a Recovery only, second version (27 December): TAKE

- **A held Recovery:** nothing is sent for the untouched parts, at the final date or after the teacher settles it.
- **The row's label:** it now follows the message.
- **Tests:** a held Recovery, a section zero, Live Challenge credit and a whole-assignment grade each have a case. I took each guard out and its case went red.
- **The speed note** is done as well: the lesson's content is read only for a student with nothing but a Recovery.

No test names removed, 8 added. The one edited row test now expects the new field: stricter. Ledger 0, lint 0, build 0, first load within its baseline. 183 related platform files: 2,483 pass, 0 fail, 2 skipped. Emulator: 36 pass. It merges cleanly with R2 at `7aaf620ee9d1`. The lane reports its full platform suite green; I did not run it, a browser walk, or a real Classroom course.

## Classroom sends no automatic zero after a Recovery only (27 December): TAKE WITH CHANGES

Run through the real section trigger with a stand-in for Google, at the final date:

| The student's record | Untouched part in Classroom | In TEAMS and Grade Export |
|---|---|---|
| A completed Recovery only | Nothing sent (main sends 0) | Blank |
| The same, with a question opened but not answered | Nothing sent | Blank |
| The same, with Live Challenge credit | 0 | 0 |
| The same, with a section zero from the teacher | 0 | 0 |
| The same, with a whole-assignment grade | That grade | That grade |
| **A Recovery held for the teacher only** | **0** | Blank |

**Owed.**

1. **A held Recovery.** The student has finished it, and it waits for the teacher. At the final date Classroom gets 0 for the other parts. When the teacher then settles it, the 0 stays, because a grade Classroom holds is never taken back. `hasOnlyRecoveryWork` should count a held Recovery as well as a completed one. Tried in a scratch copy: nothing is sent, before or after it is settled.
2. **The row's label.** Once a row has said "Left blank: Recovery only", a later Retry can write "No work yet" as its message and keep the old label. `noWorkRetryRow` should always write `leftBlankAfterRecovery`, true or false. The test of that row's exact fields then needs the new field.
3. **Tests.** With each of these taken out, both Recovery test files stay green: the teacher's grade on a part, the whole-assignment grade, and the Live Challenge credit. Each needs a case, and so does 1.

**Tests.** No names removed, 4 added. The one edited assertion expects the new, more exact reason: equal, not looser.

**Numbers.** Ledger 0, lint 0, build 0, first load within its baseline. 183 related platform files: 2,479 pass, 0 fail, 2 skipped. Recovery and Classroom resend on the emulator: 36 pass. It merges cleanly with district R2's second cut, and the case-review patch applies on top. Six planted faults, two red; three of the others are item 3, and the last changes nothing the server can reach.

**Not run.** The full suite, a browser walk, a real Classroom course.

## District R2 joined to main, second cut (27 December): TAKE

Read as the difference from `5ae623dc732d`. The four changes below are made, and all four cases now give main's result through the real functions.

**A student with no class, or in a class with no teacher.** The integrator ruled on 27 December that they count as in the one listed district while no other district is active. I ran PIN sign-ins and sessions held open from before through each state of a second district's record:

| Second district's record | Student in no class, or no teacher | Student in a class with a teacher | Demo student out of a demo class |
|---|---|---|---|
| None, or being set up | Served | Served | Refused |
| Active | Refused within a minute | Served | Refused |
| Suspended again | Served | Served | Refused |

- A session held open with no label is refused in the same way. One that already carries its label goes on working, because the label comes first.
- "Demo student" was tried labelled demo, unlabelled with a demo teacher, and labelled for the real district with a demo teacher. None was served as the real district's.
- With R2 off again, everyone signs in as on main.

**Before the demo district is made active:** a student of the real district with no class, or whose class has no teacher, loses sign-in then. After that, setting a class to "No teacher yet" locks its students out. That is the ruling, and the refusal says what to do. Readiness lines 12 and 19 must be read first.

**Tests.** 3 names went and 7 came: the 3 are renamed for the new ruling. The edited tests assert both sides, served with one district and refused with two. None is looser. `classroomReconcileRuns.test.mjs` now runs with R2 on.

**Faults planted:** nine, eight red. The ninth: a second district marked active whose record is incomplete must still count. The code does this, and my own run used such a record, but no test holds it. One should be added.

**Numbers.** Ledger 0, lint 0. The 89 platform files on districts: 1,042 pass. Emulator: callables 154, two-district rehearsal 28, record triggers 15, readiness 12. The new browser journey: 17 checks, all ok. None failed.

**Not run by me.** The full suite and the build, which the lane is running.

## District R2 joined to main (27 December): CHANGES

Read as the join: main `7205e19b49f0` against `5ae623dc732d`, every hunk under `functions/` and `scripts/`.

**What came onto main since `d9b7ad8b57e4`.** Seven callables, one trigger, one scheduled job and the Recovery turn-in stage, as the lane says. Each is wrapped, and none reads "no label" as another district. The change to `teamsMirrorAudience.js` is right.

**Lessons with no label.** The tests for answer, Submit, grade, late answers, Late Pass, Recovery, Live Challenge and Classroom all save their lessons with no district, and pass with R2 on. In my own run, an unlabelled quiz was released, queued for Classroom and given its label.

**Owed.** Each was run through the real functions with R2 on, then with both switches off.

| What an administrator does | R2 on | Both off |
|---|---|---|
| Deletes an empty class that a lesson still names | No trigger runs for that lesson, for its other classes either: releasing a quiz queues no grades for Classroom | Works |
| Gives a class to another teacher | A PIN sign-in can be refused for up to a minute, on a server that had just read the class | Works |
| Sets a class to "No teacher yet" | Every PIN sign-in in that class is refused until a teacher is named | Works |
| Takes a student out of a class | That student's PIN sign-in is refused | Works |

1. A class id that names no class should be no evidence, as a teacher who gives no district already is.
2. When the row and the class disagree about the teacher, read the class again before refusing.
3. While one district is listed and `knownDistrictsFromRecords` is off, a student in no class, or in a class with no teacher whose row names none, should be in that district. The ruling of 21 December already says this for lessons. It changes the ruling of 19 December for students, so it is the lead's to decide. If the refusal stays, its words need changing: they tell the student the class is taught by a different teacher when it has none.
4. `classroomReconcileRuns.test.mjs` turns R2 off for the whole file. With its classes labelled and its rows naming their teachers, it passes 10/10 with R2 on, so it should run that way.

I tried 1 to 3 in a scratch copy: all four cases then work. Six tests that hold today's refusals go red and would need the new answers.

**Sessions open from before R2.** An unlabelled teacher and an unlabelled student both reach their functions.

**The way back.** With both switches off again, a labelled session, a PIN sign-in, an unlabelled teacher and a labelled teacher's next start all work.

**Tests.** 20 names went and 106 came; those that went are renamed for the new state. 71 assertion lines went and 712 came. I read the edits that turn R2 off or drop an assertion in the lesson, grading and Classroom tests; item 4 is the only one that loses its case. I did not read every line of all 149 edited files.

**Numbers.** Ledger 0, lint 0. Platform: 236 files, 2,717 pass. Emulator: lesson stages 121, record triggers 15, callables 154, jobs 18, warm-up 1, readiness 12, district rules 59; none failed. Five planted faults, five red.

**Not run.** The full suite, the build, the browser journeys, and TEAMS beyond its unit tests. Nothing touched a live project.

## Case review, third version (27 December): TAKE

Both red tests are answered, and the ledger exits 0. One thing to raise, not owed: the grants list now holds only grants that name the viewer, so an empty list does not prove there is no Late Pass. It matters only for an old extension with no history entry.

## Case review, a later last day (27 December): CHANGES

`case-review-later-date-reason.patch`, sha256 `c19229dbc880…`, on main `7205e19b49f0`, tree `faad47de549c…`: both confirmed. Screens and reports for teachers only; nothing stored, no grade.

**What holds.** I made the change history with the server's own planner (`planStudentOverrideChange`) and read it with the patch: an extension, also with a date and no time; a Late Pass; a Late Pass ended early; a teacher's extra time; an extension and then a Late Pass; an extension and then a reopening. Each came out with the right reason or, for the teacher's extra time, none. With today's rules in the emulator its two new reads give the student's teacher, and a teacher they had before, their own records; another teacher gets none. Lint 0. The two patches of this lane apply together.

**Owed:**

1. The switch ledger exits 1: 32 hunks have no box.
2. `tests/platform/studentControlsCutoverWiring.test.mjs`, "5. the staff-only override history is read by staff screens only": red. It holds an exact list of the files that read that history, and the patch adds two (`caseReviewStore.js` reads it, `narrativeFacts.js` only names its path). Best: put the read in `src/platform/teacher/studentOverrideHistory.js`, where the first one lives, and name what is left in the list. Do not loosen the list to a pattern.
3. `tests/rules/districtListQueries.test.mjs`, "src/ has no list query on a district-checked collection that the inventory does not hold": red, for the new query on `rewardGrants`. It goes in `tests/rules/helpers/districtListQueries.mjs`, in both its forms, so it is measured under the district rules too. The emulator suites do not run with the lane's own tests, so this would have been found late.

**Raised, not owed:** the history does say when a teacher gave the extra time, and the older history screen says "Extra time from the teacher"; this report says only that a later day was set. The case timeline shows an extension and no Late Pass.

**Numbers:** 90 test files on these screens, 1,103 pass, 1 fail (item 2). Three rules files, 19 pass, 1 fail (item 3; the 19 include my own probe). **Not run:** a browser, a full suite.

## A completed Recovery, second look (27 December): TAKE

`recovery-grade-without-own-answers.patch`, sha256 `a9d3c04de6ac…`, on main `7205e19b49f0`, tree `e510810448c1…`: both confirmed. Everything owed is in.

- **TEAMS and Grade Export:** a DOL Recovery of 60 and nothing else sends the 60; the other parts stay blank with the teacher's line, as today. Whether zeros should go instead is the owner's question, Q598.
- **Its limit is narrower than mine and right:** the blank applies only where a completed Recovery is the student's only record, so a teacher's own grade on a question, or a Live Challenge, behaves as before.
- **Tests:** 234 files, 3,315 pass, 0 fail. With the new line taken out, 5 go red, the TEAMS one among them. Ledger 0, lint 0. No existing test is touched.
- **Release:** site and functions together, or Grade Export and the scheduled publish differ.
- **Not run:** a browser, a full suite.

## A completed Recovery counts when nothing else was answered, first look (27 December): CHANGES

`recovery-grade-without-own-answers.patch`, sha256 `8b968302d7fc…`, on main `7205e19b49f0`, tree `180731d3e41b…`: both confirmed. One source file, one new test, nothing stored.

**What holds.** The whole grade is now the figure Classroom works out, in every case I tried. A Recovery not turned in still counts for nothing. Its test: 6 of 6; without the fix 4 go red; with its guard for an emptied section taken out, 1 goes red. 234 test files that touch grades, Recovery, TEAMS and these screens: 3,313 pass, 0 fail. Lint 0. No existing test is touched.

**What the lane's table leaves out: TEAMS.** The same function feeds Grade Export, and the server's own scheduled publish to TEAMS (`functions/lib/teamsSyncScheduledTargets.js` runs this code). For a student whose only work on a lesson of four parts is a DOL Recovery of 60:

| Part, after the final date | Today | With the patch |
|---|---|---|
| DOL | blank, "No finalized canonical grade" | 60 |
| Warm-Up, Classwork, Practice | blank, "No finalized canonical grade" | **0, 0, 0** |

The 60 is right. The three zeros would go to the official gradebook with nobody pressing anything, for a student the patch itself calls an excused make-up, and the teacher loses the line that asked them to look. While the late window is open the zeros are in the publish list too. It is how a student who answered one question is treated today, so it may be what the owner wants, but it is the owner's to say.

**Owed:**

1. The owner's word on those zeros. Until then, keep them blank: in `canonicalPresentedSectionGrade`, after `if (!tracker) return null;`, also return null when the part has nothing attempted, the student has no answer of their own on the lesson, and there is no Live Challenge result. Tried: DOL 60 goes out, the other three stay blank with the teacher's line, and the only tests that change are the new file's two that expect a 0.
2. Three switch-ledger entries: its three hunks have no box.
3. A test that names Grade Export and the TEAMS publish list, and those two rows in the lane's table.
4. Say that the site and the functions go out together: with only one of them, Grade Export and the scheduled publish differ.

**What each screen says beside the grade** (from the screens' models; not seen in a browser):

| Screen | Says | Fair? |
|---|---|---|
| Student Grades | Late, then Graded, 11%, 4 of 22 | Yes. Nothing says that the 60 came from a Recovery |
| Teacher progress | In progress, and on the "below 70%" list | Yes |
| Case review | "DOL 60, 0 of 4 answered, not started" | Reads as a contradiction; a word such as "by Recovery" would mend it |
| Family brief | 11%, incomplete; counted as 1 completed, 1 on time and 1 missing at once | The counting is older than this patch, but this student was not in it before |

**Not run:** a browser, the emulators, a full suite.

## The one-off for the 27 left-behind accounts, second look (26 December): TAKE

At `e52901e61bb3`. The tool is `8362db3fe8e2…`, byte for byte the copy I fixed and tested, also at the commit the prompt names.

- **Its emulator suite:** 7 of 7, run by me. The new tests change one account in the middle of a run in five ways (teacher record, roster row, directory record, label, use). Each time the run stops with that account still there. No earlier check was removed or loosened.
- **The prompt:** everything owed is in. It now finds the live purge's folder by asking `live.sh`. I tried that line on five made-up homes: one answer when a folder fits, none when its name does not match, two when both fit; none and two are each a STOP.
- **Not independent:** the 94 lines of fixes are mine, so my reading of them is not a second pair of eyes. A deletion that cannot be undone should have one: another session reads [the diff](audit-ten-leftover-accounts.diff) before the owner is given the page.
- **Left as it is:** after `STOPPED after …`, an error with no code prints its own words. The tool's own reasons have no code and are meant to be read; the sign-in and database libraries give theirs one.
- **Not run:** anything against Google.

## The one-off for the 27 left-behind accounts, first look (26 December): CHANGES

Read whole, with the purge's own files at `2bd2bc82a449`. Run on the emulators only, with made-up people. The fixes are written out in [audit-ten-leftover-accounts.diff](audit-ten-leftover-accounts.diff); it applies to `ce27640cfb10…`.

**What holds.** It can delete only an account on the purge's own list, held by three typed sha256s, by the count of 27 and by the receipt. It never deleted a 28th or one of the seven. It refused: a changed list, even with every sha made to fit; another project; one emulator variable alone, or none with a demo project; a teacher or a returned student whose address is written in capitals; an old fingerprint after a cut-off run. The dry run asks the purge's own rule for each account.

**What does not:**

1. **The last look is not the whole look.** Before each deletion it asks its own shorter rule, with the teacher list read at the start, and no student record. During a run I gave three of the accounts a teacher record, a roster row and a directory record: all three were deleted, and it said `DONE`. Fixed, it stopped after 2 with those three still there.
2. **Three staff labels are not looked for:** `admin`, `rootAdmin`, `assignmentRepairer`. An account with only one of them passed the dry run. The purge's own rule does not know them either. Fixed: any label but the district's refuses.
3. **Somebody signing in between the dry run and the deletion changes nothing:** the fingerprint was the same. Fixed: it covers each account's last use, which is looked at again before each deletion.
4. **Smaller:** an error nobody caught prints the library's own words, which could name the project or an account; now its code only. A disabled account is not mentioned, and deleting one lets that person in again with a new account; now counted. `--out` could be inside a checkout; now refused, by the purge's own check. The window of the seven was not wiped after an error.

**The prompt.** Its commands exist, its STOPs can be reached, and nothing in it has the helper do what is the owner's. Owed: the new commit and sha256; that a first line `Backend: the LIVE project …` is expected, and is not to be repeated since it names the project; the new count of disabled accounts, with "any number but 0: tell me, and wait"; that the check file ends in a date after `exit 0`; and `sha256sum`, as the live purge's prompt has it.

**Ran:** its emulator suite, 5 of 5, and again on the fixed copy, 5 of 5; my own attacks on both. **Not seen:** the owner's `live.sh`, `check.sh` and folder. The purge's page wrote `live.sh` to stop anywhere but `~/mathmaster-live-purge`, and this prompt uses `~/mathmaster-live-purge-20261226`; if the two differ it stops, safely. **Not run:** anything against Google.

## District R1, five tests mended: `b7b9d8177` (26 December): TAKE

Four commits on `065a6bcab8e0`, tree `3e2cb4993522`: five test files, no product file. Read only; GitHub is running them.

**A correction to my first read.** I was asked for new tests that pass only because a switch is off, and answered only for tests that name the switch. These five relied on it without naming it, and I missed them.

- **`pathAnswerHistory`:** stricter. The one comparison with the code before the capture is now made twice: stamping off with the capture on, and as shipped with the capture off.
- **`districtReadiness`:** stricter. The old expectation was the old shipped state; it now checks "ready" with stamping on and "not ready" with it off.
- **`studentGoalsCallables`:** equal. The same refusal, with stamping named off.
- **`recordDistrict`:** equal. One row's key is renamed to the one the test uses for that state; its expected values are the same.
- **`answerFormKeyServerUnchanged`:** equal. The stored record is untouched, and the switches it was made with are named and put back after.

Two test names are gone, each replaced by one that says the state it means; one more is new.

## District R1, the two changes made: `065a6bcab8e0` (26 December): TAKE

Two commits on `781c75a3a977`, tree `aaff82028b58`. Four files: the fix, its tests, the ledger and a note.

- **The fix** is the one asked for: a missing label is read as the current district's, on both sides.
- **The tests:** the audit record's expectation gains the label, so it is stricter. A new test covers all four mixes and another district's source. 18 of 18 on the emulator; with the old comparison put back, the new test goes red. No test name is lost.
- **Ledger** from main: 0. Lint: 0.

**Is any other comparison new since `d9b7ad8b57e4` reading "no label" as another district?** None found that R1 turns wrong. I searched every added line of `functions`, `functions-path-admin`, `scripts`, `src` and `firestore.rules` for a label being read:

- **Browser and rules:** none.
- **Functions:** the status-list clean-up reads a missing label as the current district's. The two job queries by label run only with `scopeJobWalks`, which is off. Student goals (`functions/mathPathFunctions.js:1620`) refuse a class with no label. R1 does not change that, since they also need a label on the sign-in; but once sign-ins carry one, a class not yet backfilled still has no goals.
- **Scripts:** the student purge leaves out rows with no label, and counts them, unless told `--assume-current-district`; then it takes both kinds. Its leftover search and the account purge treat only a different label as another district. Three read-only reports (`blankAttemptsCount`, `lateArrivalsCount`, `literalKeysReport`) list unlabelled records under their own heading, so one district shows as two; the totals are right.

## District R1 on main `f92c3c2183ee`, first read (26 December): TAKE WITH CHANGES

The question: does anything that came onto main since `d9b7ad8b57e4` go wrong once `stampNewWrites` and `dualWriteDistrictSettings` are on?

**The join is right.** Merging the two parents again gives tree `4c52f8abe9f7` in every file but the one ledger record that conflicted.

**Owed, 1: `functions/authoringFunctions.js:1944`** (`repairCollapsedQuestions`). It refuses a repair unless the lesson and its source carry the same district label, and reads "no label" as a district of its own. With stamping on, lessons the server creates (`createAssignmentContentVersion`, line 1717) have the label. Older ones, and those the browser creates, have none. Through the real callable on the emulator:

| Lesson | Source | Answer |
|---|---|---|
| no label | no label | repaired |
| label | label | repaired |
| label | no label | refused, "not one of this assignment's district" |
| no label | label | refused, the same |

Nothing is written when it refuses. Reading a missing label as the current district (`resolveDistrictProfile().id`) repairs all four, and a source labelled with another district is still refused, whether the lesson has a label or not. I tried that and put the file back. The backfill alone does not cure it while the browser creates lessons with no label. A test with one side labelled is owed too.

**Owed, 2: `tests/integration/repairCollapsedQuestions.test.mjs:180`.** It lists the repair's audit record field by field, and the record now has its label. On main 17 of 17 pass; on the joined tree 16 pass and 1 fails. The expectation should gain the label; the code is right.

**Read and right:**

- **New server writes:** all go through the stamp but one, the split parts of a merge record (`functions/lib/studentKeptRecords.js`). That is a document under a merge record, which is never stamped, and it copies what the first part says.
- **Shared settings:** no new server write to them skips the second copy. Deleting a student cleans both copies of the status lists.
- **Student goals:** need a label on the sign-in as well, which R1 does not give, so they stay refused.
- **Tests:** no test file that names either switch off is new since `d9b7ad8b57e4`.

**Ran:** the four stamping, trigger and settings test files, 38 of 38; the repair suite on both trees. **Not run:** the full suites and the other emulator groups, which the integrator is running.

## #1016, the joining only (26 December): TAKE

Read in place of audit eleven, at the integrator's word. The parts' own verdicts are eleven's, eight's and mine; I read only how they are joined.

- **Each part:** sixteen commits, compared one by one with the patches that were audited: places files 21 to 47 as at `20ead4e02`, TESTS-REACH-OUT `6cfef640d6f7…`, the Warm-Up fix `ae5d13f6f916…`, teacher settings step 1 `3014b74f2a00…`. No program, test or document line differs, ledger records aside. The last commit only moves two browser steps, and the job's name in one comment.
- **The two steps** (`newStudentViewQuestion`, `newStudentViewFrame`): once each, in `pass3-student-screens`. Both ran there on this head and passed.
- **Workflows:** 10 and 28 jobs before and after; no job, step or job setting lost; three steps new.
- **`ciAreas.mjs`:** lists both files and the lesson they use. **Data map:** the four new teacher settings collections are in the notes; its tests pass. **Ledger:** 0 from main.
- **The two lost test names** checked the older design, where the top bar was a second bar and not pinned. The new one makes it the one bar. Their replacements check that it is the one pinned bar, that today's bar is hidden only where it is drawn, and its six parts in order. I broke three of these (not pinned, today's bar left showing, no points): each went red.
- **Ran:** 578 of 578 in 67 test files at the seams, lint 0. GitHub: 103 checks passed, 3 skipped (the nightly ones). Teacher settings ships off. **Not run by me:** the full suite.

## TESTS-REACH-OUT (sha256 `6cfef640d6f7…`, 26 December): TAKE

Tests only. Trees match on both bases: `0039479faa90` on main `e079f93ece87`, `f5342b67daac` on the third set `07714767a`. Every run of mine had the connection guard of #977 loaded, so nothing left this machine.

- **The fault is real:** with the guard, 31 of 33 and 13 of 15 before; 33 of 33 and 15 of 15 after, with no attempt to reach out.
- **Do the two files prove less? No.**
  - I kept what every mounted screen held at its end, words, roles and labels, before and after: 64 screens, 0 differ.
  - Seven faults planted in the app on both sides, with a copy of the guard that refuses but does not fail the test: the same tests go red each time (14, 4, 1, 2, 2, 5 and 2).
  - The one thing no longer run here is the real query for waiting answers. No assertion in these files read it, and `tests/rules/securityRules.test.mjs` runs it.
- **Ran:** 165 of 165 in the 17 test files that name the helper or its loader; ledger 0; lint 0; no test name removed, no assertion changed. The same 165, and ledger 0, on the third set too. **Not run by me:** the full suite.

## EXACT-ENDS (sha256 `9f9ef8081877…`, 25 December): TAKE

Tree `50d2cb61c73f`, as stated. The answer check of an AI-written lesson wrote an end of 11/3 as 3.6667, and the marking rightly refused it. No page or function loads this file yet, no provider is called, and no grading for students changes.

- **Good questions, old check against new, 16,503 random:** every one is now checked; 9,308 of them were refused before. For the 11,503 inequalities without an absolute value the answer is the one I worked out in whole-number fractions.
- **Absolute values, 6,240 more** (=, <, ≥): every answer is mine, exactly.
- **Can anything wrong now be checked? No case found.** 6,000 number-line questions, each with its right key and 11 others. Refused every time: rounded to 2, 4 or 6 places, one step off, wrong sign, upside down, nearly the fraction, wrong circle, wrong way. A key within about a billionth of the fraction is taken (12 places always, 8 places sometimes). That is the same number to the marking, and the old check took it too when only the graph was asked.
- **The candidate:** the name `gradeRelationWorkspace` expects, in every absolute value equation I made.
- **Faults:** 3 red (candidate as before, a single piece written as the empty set, loose fractions). As the lane says, the rounded inequality in words stays green, because the marking takes it.
- **Ledger:** 0 from main. From #1013 it is 1, because there the file is new and has one record; a separate pull request after #1013 owes a record for each of 4 hunks.
- **Ran:** 654 of 654 nearby tests, lint 0, no test name removed, 2 added. Goes on with the place 7 and grades 6 to 8 series without a clash. **Not run by me:** the full suite, `polish-screens`, the build.
- **Not from this patch:** `|x - 2| <= 0` (one answer, x = 2) is called unusable, before and after. It errs on the safe side: a good question is set aside, no bad one gets through.

## Grades 6 to 8 on the place 7 series (25 December): TAKE for patches 2 to 8, joins only

Base: `6a770f227557` (#1013), the nine place 7 patches at `9d6fac20b` (tree `10dee7526bae`), then the eight. Every sha256 and tree matches; end tree `b6e4326dda71`.

- **Differences from the cuts I took:** the two join items in `4-PLACE-A-POINT.patch`, as I asked, and the release identity in patch 2. Nothing else outside the ledger records.
- **Release identity:** the five files' hashes match what the manifest says, and both copies carry `course-path-v2-5a30980628e79df9`.
- **Ledger:** 0 at the end, and at patch 4, measured from the tree the nine end on. **Measured from #1013 or from main it is 1, from patch 4 on.** In `serverGrading/tools/intervalNumberLine.mjs` the nine change one import and patch 4 adds two beside it, so in one step they are one change and need one record (`ed1c8a07baceec51`) in place of two. That is owed only if the nine and these go in as one pull request.
- **Ran on the end tree:** 3,068 of 3,068 nearby tests; Path and blank emulator suites 27 of 27; lint 0; build; first load student 665,847, teacher 783,466 bytes. An empty Place a Point answer reads as blank, one point (at 0 too) as an answer. With the old button put back, `blankSubmitSpendsNoTry` goes red.
- **Not run by me:** the full suite, `polish-screens`, the browser journeys, row 641.

## Grades 6 to 8, recut on main `6542e0864` (25 December): TAKE, all seven

Patches 1 `3ee36f27c280…`, 2 `42710ac1d540…`, 3 `a65d5acb25dc…`, 5 `bf0ec32511e6…`, 6 `389a752144a5…`, 7 `024271ce325a…`, 8 `c38ea3eea1fd…`. End tree `6d63752b1b67`, as stated. Ledger 0 from main after every patch.

**What changed since the cuts I took**
- **Bank (patch 1):** 25 questions, 17 new and 8 rewritten, 3,337 to 3,354. No question of main's is lost. 24 are the ones I audited. `tank-story` is the 25th: the question I audited as `table-check`, under its own name, so main's `table-check` stays. 1,050 right answers in seven forms all taken; 1,800 wrong ones all refused.
- **Drafts:** the 60 money questions are the same. In the others only version numbers changed, and `trend-predict` is out. Every draft that replaces a question is exactly one version above main's. Main has reworded 27 of the replaced questions; none of them has a picture, so no draft takes one away.
- **Code:** the data display, the pictures and their drawing are the same files. The two test-helper joins and `vite.config.js` keep both sides.
- **Tests:** no check lost. Three of main's test names changed because they hold a count (3,337 twice, 1,161); the new counts are as strict. The planted fault on `trend-predict` is replaced by one on a moved median.
- **The nine ledger descriptions that now read Q29:** fine as they are.

**Ran on the end tree:** 2,765 of 2,765 nearby tests; Path emulator 22 of 22; lint 0; build; first load student 665,450, teacher 781,918 bytes. Faults: 4 of 4 red (a swapped rate, a draft at main's version, a wrong money key, the display switch ignored). **Not run by me:** the full suite, `polish-screens`, the screens by eye. A person still has to check the money facts.

**Join with the place 7 series (nine patches). The second to land owes three things:**
1. `functions/shared/serverGrading/tools/intervalNumberLine.mjs`: keep both sides. `bindToolGrader` comes from `toolGraderBinding.mjs`; the two place-a-point imports stay.
2. `src/tools/intervalNumberLine/PlacePointLine.jsx:179` draws its own Submit. It must use `<SubmitText>Check</SubmitText>`, as the number line does. Without it `blankSubmitSpendsNoTry.test.mjs` goes red ("without the shared closing"). I tried this change on the joined tree: green.
3. The Path release manifest and its generated copy are built again, not merged, and so are the ledger records.

The rule for an empty answer already reads Place a Point's work: no points is empty, one point is an answer, at 0 too.

## Place 7 as one series of nine, on `3ddc815015ae` (25 December)

**Second push, same day: TAKE, all five.** Patch 1 is now `dc9577adc316…` (tree `cfbeb4e7ffcb`); 2, 7, 8 and 9 are the same bytes. Trees 2 `87e353a42f9a`, 7 `fe6c8b836b55`, 8 `7aeeceb8b4c3`, 9 `aee13c274a73`, all match. Only four test files changed. Both browser scripts now pass, the limit fault that was not caught goes red, ledger 0, lint 0, 76 of 76 nearby tests. Patch 5's test file is audit six's. **Third push (`9d6fac20b`):** one test in patch 6 changed, audit six's; my five files are the same bytes. Trees 7 `85f08ac0b06d`, 8 `6978ad74a80f`, 9 `e4590f66af88`; the verdict stands. What follows is the first push.

I read patches 1, 2, 7, 8 and 9. All nine trees match, with the two lesson files taken out after patch 5: 1 `98db4fc165ce`, 2 `32cf73fa0b64`, 7 `1d611d29e967`, 8 `1683e225dfc2`, 9 `f716bed4e3c6`.

**Owed on patch 1.** It makes two browser scripts fail that pass on the base: `tests/browser/planeSpace.mjs:101` and `planeSpaceTurn.mjs:93` wait for Plane Space's own note after an empty press. The button now answers first: it reads "Submit — enter an answer first" and is `aria-disabled`. The old expectation was right before this patch and the screen is right now. Each line should expect the closed button and its words, and keep the next line (nothing recorded). With only that line changed in my copy, both scripts pass to the end. No workflow runs these two scripts, so CI would not show it.

**What changed since my cuts:** in 1, only the Plane Space lines and their test. In 2, 7, 8 and 9, no line outside the ledger records.

**The Plane Space rule is right:**
- 20,000 random Build questions through the real grader: the opening planes were never right, always read as blank, and one number changed was never blank. 10,688 of them are questions Pre-Flight refuses; no opening in the rest was right either.
- Turn: no moves is blank, one move is not.
- Switch off: a browser build does not hold the rule. The server does, and still marks no Plane Space work.
- Faults: 3 of 4 red (rule line gone, opening planes forgotten, every answer blank). Not caught: a narrower limit on the fourth number when the opening planes are read. My 20,000 cover it; a test question that opens with a fourth number above 5 would too.

**Ran, on the end tree:** ledger 0 over the series; lint 0; no workflow job or step lost; 1,217 of 1,217 nearby tests; emulator 184 of 184 and 2 of 2; `planeSpaceScreen` and `planeSpaceLesson` pass; first load student 665,846, teacher 782,844 bytes. **Not run by me:** the full suite, `polish-screens`, `planeSpaceFit`. Patches 3 to 6 are not my reading.

## Place 7, third part: the last two empty-answer patches (25 December): TAKE

- **No line outside the ledger records differs** from the cuts I took (`11bb3b223695…`, `7608ca8cb605…`). Ledger 0 over both, test names removed 0.
- **Trees match:** `57a899f75834`, then `a1191a870f49`, on `1cff755c1c7b`. **The patch files alone do not give them.** After OWN-LESSON-QUESTIONS the same commit must also take out two lesson files, `L1_Operations_on_Polynomials.json` and `L2_Dividing_Polynomials.json` in `teacher-import-jsons/algebra2-honors-module2/`. Without that step the end is `24f052162fd1`. **New trees, same day:** one test file under them changed (`worksheetPrintsNoAnswer.test.mjs`, read by audit six). The two patch files did not. They now end at `297bb10c8f69`, then `faf8a2128abc`, on `a64176621abf`; I built both, and the verdict stands.
- **Checks, on the tree that still holds the two files:** no workflow job or step lost, one step added; 735 of 735 nearby tests; emulator 2 of 2 for the count, 158 of 158 for Tests; lint 0. The two patches do not read those files. **Not run by me:** the full suite.
- The late-answer and own-lesson patches under them are not my reading.

## Place 7, second part, on main `bbd2fce5a9fd` (25 December): TAKE A, TAKE B

- **Trees match:** A ends at `358db69c33f2`; B at `d813449e90a5`, then `5fa479adbb59`. Nine of A's ten files are the ones I took. The other three are cut again (`274a3bea1e6c…`, `7afba651e75f…`, `14ba8be29d31…`), and no line outside the ledger records differs from the cuts I took. Ledger 0 for A from main and for B from A. Test names removed 0.
- **Empty answers beside the new small-value marking.** B calls work empty only when it is not right, and A makes fewer things right, so I tried that seam. 56,000 random answers in seven tools and 47,733 radical equations, marked with A alone and with A and B: no mark moves, and no answer is called empty. A typed 0 is an answer in every tool.
- **A match graph left as it opened** is called empty when it is not the target, even 0.005 away, and uses no try. Main marks that same graph wrong too, so A does not change it.
- **Empty answers beside #961's step box:** they share no file. Work in the step box alone does not count as an answer, before or after.
- **Browser, on the end tree:** the empty-answer check, the step box check and the secure Test check all pass. Lint 0, 1,287 of 1,287 nearby tests. **Not run by me:** the full suite and the emulators.

## Place 7 on main `d2dd8fd1da66` (25 December): TAKE

- **Seven files are the ones I took,** by sha256. ROW-SEQUENCE is cut again (`29e80218547e…`, in place of `4d3163150840…`): two ledger records differ, `toolMath.mjs.json` and `ExponentialLogBridge.jsx.json`, and no program or test line.
- **All nine trees match the lane's:** main `84ecd22acf8f`; `f049546294c0`, `cfc9b33740b0`, `8d2ae6c50299`, `e74b0d228fa8`, `5058541e0b88`, `d53d8a10b2eb`, `f8bf8de58cce`, `728a75a1aacc`.
- **The two records in box a,** for the small numbers the bridge prints, are right there: they were in box a in the cut I took.
- **Main since the firm base** changed no program or test file that these eight change, so the readings stand.
- Ledger 0 over all eight in one step and over the last two; lint 0; 6,489 of 6,489 nearby tests; test names removed 0. **Not run by me here:** the full suite.

## PR-8, PR-9 and PR-13 in one patch (`bc418f835de5…`, tree `49c62cde347c`): TAKE, all three

On the firm base `62ee00308b54`. All four sums and trees are as stated. Taken one at a time, the three end on the same files but for three ledger records.

- **PR-8** (`9e3157ab3827…`): line for line the cut I took as `542569f43db1…`.
- **PR-13** (`d32d4fa235cd…`): line for line the cut I read as `8b3f10e598ad…`, but for the release's own stamps and records. The verdict that waited for the final cut is given: **TAKE**.
- **PR-9** (`8c61af536bbb…`), new to me: a growth or decay factor may be typed as a fraction or to two decimal places, `80(1/2)^t` or `80(0.50)^t` for `80(0.5)^t`. Five question families.
  - **Right answers:** 420 rules in t and 280 rules from one term to the next, each typed in eight right ways, the key among them, through the server's marking: every one is right.
  - **Wrong answers:** 16 wrong ways for the first kind and 9 for the second: every one is wrong. Among them only the top of the fraction raised to the power, the fraction upside down, the rate alone, the wrong sign, a factor 0.01 too big, and the starting value inside the power.
  - **Raised only:** a second pair of brackets, `422((6/5))^t`, is refused. `(50/100)^t`, `(.5)^t` and `f(t) =` are too, as the lane says.
- **What the browser is sent** changes only in the family's version number (200 questions, both ways). No past answer is marked again.
- **Tests:** 2,468 of 2,468 nearby, 6 of 6 faults of mine red, lint 0, ledger 0, test names removed 0. **Not run by me:** the full suite and the emulators.

## PR-13-FACTORED-AND-ZERO (second cut, `8b3f10e598ad…`): the fault, keys and tests are good; the final cut is taken, above

- **The fault is real on main `60a4f37aa`:** two live grade 6 questions that say "factor" mark the question typed back as right, 400 of 400 draws.
- **The first cut (`c02c058ddafd…`) lost a right answer, `(10+x)8`,** and I wrote here that the bank could not mend it. That was wrong. The second cut sets both boxes to the marker's own `factoredForm`, and it is right again.
- **How I tried it:** its base is not pushed, so I made its bank changes on main's bank. 23 ways to write the answer on 300 draws: every one that takes out the number asked for is right, some that main refuses among them (`-8(-x-10)`), and every multiplied-out one is wrong.
- **No live Path box used this setting before, so I tried it hardest.** 12,000 random answers on main and with it, judged by value: none that is not equal goes to right. Those that go from right to wrong are sums, or take out another number than the question names. 12 malformed or very large answers: all wrong, none slow. What the browser gets does not change.
- **Kinder than main in small things:** `4(3x+2+1)` and `2*2(3x+3)` are now right for `4(3x+3)`. I accept both.
- **Why, for the marker's lane:** in My Math Path, any key or accepted form whose bracket starts with a number, `8(10+x)`, also takes `8x+80`. I typed the multiplied-out form into every live school question with a bracket in its key, 969 tries. Only these two ask for a factored answer and took it, and neither does now.
- **The zero:** 1,500 draws at each of four levels. `0 + √(5x-6) = 3` came in 8 to 11 of 100, "subtracting 0" in 2 of 100. Now none, every draw still finds a question, and as many different ones come.
- **Tests:** 62 of 62; with main's bank, 3 red, the right ones. 8 of 8 faults of mine in the two boxes red. Not run: the full suite, and the release files, which will be made again.

## The eighteen AI patches on the main the queue leaves (tree `4b1cf8ec4728`): the TAKEs stand

- I built that main from `60a4f37aa`, #958, #954, #934, #960 and #962 by their lanes' recipes, and put the eighteen on. The base and all eighteen trees are as the lane says, ending at `82e3aee420d8`. Every patch file is one I have already taken.
- Ledger 0 after each, counted from that base; lint 0, build 0; 177 of 177 tests of the patches and of AI control; all 20 workflows parse, no job or step lost against main. The four switches are off in the code.
- Two built files differ: `externalAiJson` and `LessonPreflightModal`, both for teachers.
- **Left:** the lane's clean full run on `82e3aee420d8`. If another join is cut again, the trees change and this must be done again.

## DOL-QUIZ (`8ac3edcfc719…`) on main `60a4f37aa`

It is #945, line for line outside docs. It applies. 319 of 319 Pre-Flight and repair tests; build 0. Two built files differ, both the teacher's review of an assignment, by about 0.2 KB each, gzip. No file only a student loads changes. The title of #945 says the quiz takes its marks from the server only. The patch does not do that: it stops a teacher from publishing a question the server cannot mark.

Merged with that main (head `18796061c21a`, tree `0f4a90d524e3`), every check has finished: 87 passed, 8 skipped, none failed. Nothing is left.

## DOL-QUIZ third cut with AUDIT: the full run

Both patches together, tree `c2d7f0e20949`: 22,109 tests, 22,107 pass, 0 fail, 2 skipped, exit 0. Both are final.

## ANSWER-CHECK-3 (`f255823de046…`, after ANSWER-CHECK-2, tree `50856a9704bd`): TAKE

- **The four things owed are done, with one part left** (below). None of my earlier sentences that ask for something else is "checked" now.
- **The phrase list:** I tried 38 sentences on an equation, 10 on a system and 4 on an inequality. No sentence that asks for a different answer was called "checked".
- **The answer that came with the question:** 55 of them, right and wrong, in many spellings. No wrong value was called "checked". Those it cannot read say so.
- **The committed lessons, my sweep:** 150 checked and 1,699 need a look, the same questions as with ANSWER-CHECK-2; none refused.
- **Faults:** 13 of 13 planted by me turn its tests red. 39 of 39 pass. Ledger 0 from main, lint 0. Only `lessonSecondWay.mjs` names the module.
- **Owed before any screen shows "checked":**
  1. **Guided notes are not read.** `guidedNotes.steps` ending "So x = 5." beside the solution 2 is "checked". They are on the harmless list, and students see them.
  2. **A hint that names a wrong answer another way passes:** "The answer is 5.", "x is 5", "x = 10/2 = 5", "x = 5 (check it)", "There is no solution."
- **Smaller:** "Solve 2x + 3 = 7. No solution." is "checked". Those words are plain only inside "decide whether it has…". The answer `x = 2 (x = 2 is extraneous)` is "checked" too.
- **Not run by me:** the full suite on this tree (the lane's: 22,202 tests, 0 fail), the build.

## GEOMETRY-A7-PRINT (`99d77211a4a6…`, on GEOMETRY-A6, tree `06c806b6f93e`): TAKE WITH CHANGES

Asked: does a student copy show an answer, and is every answer on a key right? I made 12,000 random questions of my own, 9,447 of them usable, and sent what each key prints to the server's grader (naming the moves apart, where the key prints the author's own moves).

- **Student copies: none showed an answer.** Proofs to write and to put in order have empty cells, linked lines are empty where asked, and a figure to place shows only the one given.
- **Keys the grader marks right:** all 2,028 proofs to write, all 996 to link, all 1,459 figures to place, all 1,985 rules.
- **The fault: 426 of 1,110 "put in order" keys leave lines with no number**, and for 136 the order printed is marked wrong. It happens when a line has two ways with the same reason. The key takes one way, and drops the lines only the other uses, though the student must place every line. Four lines show it: AB = CD (given), CD = EF (given), EF = CD (symmetric), AB = EF (transitive, from the first and third, or the first and second). The key leaves EF = CD without a number. The question check accepts that question.
- **Owed:** number every line, with the one to prove last; and a test with two ways for one reason.
- **Smaller:** a dilation by 1/3 prints "a factor of 0.333333333", and its rule "(0.333333333x, 0.333333333y)". Both are marked right, but a teacher would write 1/3.
- **Switches off:** 0 of 783 built files differ from GEOMETRY-A6. Ledger 0 from main and from A6, lint 0, its 9 tests pass.
- **Not run by me:** the full suite, the PDF in a browser.

## SECURE-TEST-ON-HOLD, fifth cut (`cb92e691ea4c…`, on main `e9327740c`, tree `b972ee5b6234`): TAKE, final

Everything found on the fourth cut, below, still holds. Only what I asked for changed:

- Five cards opened at once now all show the one Retest that was made.
- The two tests owed are in, and the two faults that stayed green are red. Five of my faults run again on this cut: 5 of 5 red.
- The lane's page now tells the owner that Corrections can still show a held question, also to a student who never began.
- All 18 emulator files that touch a Test pass: 201 of 201. Its own test passed four times out of four. Ledger 0, lint 0. **Not run:** the full suite, the build, the callable suite, and the tree with TEST-SERVER-MARKED-ONLY (the lane's runs, going now).

## SECURE-TEST-ON-HOLD, fourth cut (`d61a97231f16…`, on main `e9327740c`, tree `c9952ab2d91d`): TAKE, once a full run is clean

After the owner's yes to Q274 the stop is where a student starts, not where a teacher restores. That ends the two notes I had on the third cut: a Test that comes back from the archive gives nobody a question, and one archived by mistake can be restored with its results.

- **Starting, on the emulator.** A student who was given a held Test and never began is refused: on the day, after the day, and for a Retest already made. Asking for a question, submitting, and a teacher's unlock are refused too. I found no other place in the code that starts one.
- **Missed, or joined the class later:** the card says "On hold" and no Retest is made.
- **The one change for other Tests, a Retest made when the card opens.** Five cards opened at once made one Retest. A look at the list makes none, and a Retest the teacher closed stays closed. A released Test and its Corrections are written together, so a card opened at that moment cannot skip the Corrections.
- **For the owner to know:** Corrections go on, as the note says. So a teacher who submits a held Test for a student who never started it, and releases it, still opens Corrections for that student, and those can draw on the held questions.
- **Tests owed:** two of my 11 faults stay green, both in the new Retest-making: a look at the list makes one, and a closed window makes one.
- Small: of five cards opened at once, four still said "pending" until opened again.
- All 18 emulator files that touch a Test pass: 201 of 201. Ledger 0, lint 0. **Not run:** the full suite, the build, the signed-in callable suite, and the tree with TEST-SERVER-MARKED-ONLY (the lane's runs).

## SECURE-TEST-ON-HOLD, third cut (`2ab1ae2fd3dd…`, on main `e9327740c`, tree `a515d89b5a88`): TAKE, once a full run is clean

- New since the recut: a held Test that was archived or unpublished stays away, and "more time" ends a day after the window opened.
- **The pause exception, on the emulator.** With nobody part way through, or everyone finished, bringing the Test back is refused. With one student part way through, or locked, it is allowed.
- **What the exception still lets in, to decide with Q274.** It has no time limit. With one student left part way through, a Test that had been archived for 60 days came back, and a classmate who had been given it but never began started it and got a question. A student whose session was never closed keeps this open.
- **A way to lose less.** A held Test archived by mistake after everyone finished takes the results and Corrections away with it. It could be allowed back when no student holds a Test that has not been started, because making a new one asks the hold anyway. A suggestion, not owed.
- 5 of 6 faults of mine are red. The sixth is owed as a test, not a fix: when a locked student no longer counts as part way through, no test sees it. I ran this patch's test, the other 93 emulator tests that archive or unpublish, and the platform tests of the clock.
- Ledger 0, lint 0. **Not run:** the full suite, the build, and the tree with TEST-SERVER-MARKED-ONLY (the lane's run is on it).

## SECURE-TEST-ON-HOLD, recut (`a9219b66e6a8…`, on main `e9327740c`, tree `9a252bbfb2a5`): TAKE, once a full run is clean

- Only `updateTestCycleAudience` changed, with its tests. Ledger 0, lint 0.
- On the emulator, both published files: adding a student, a class, both, or a new student beside one who already has the Test is refused while the class's Test time is closed, open or still to come. That is 24 of 24, the assignment is unchanged each time, and the student cannot open it.
- The lane's test passes on the clean patch and goes red for 4 of 4 faults of mine in the new line.
- **To decide, not owed:** a student who joins a class after its Test time has passed is counted as having missed the Test, and is given the Retest from the held questions (13 and 32 in the two files). Nobody gives it; opening the assignment does. The rule is main's, and the note's "a student who missed the Test still gets the Retest" should name this case.
- What is said below about the first cut stands, except what was owed.

## SECURE-TEST-ON-HOLD, first cut (`05e5d8b63fcb…`, on main `e9327740c`, tree `3bc7b42b99e0`): TAKE WITH CHANGES

It refuses, and never opens anything. Every opening its note lists is refused on the emulator.

- **One way is left.** `updateTestCycleAudience` does not ask about the hold. On the emulator I added a student who had never been given the Test, to sit with a class whose Test time had passed. The student opened the assignment, was given a Retest of all 13 held questions, started it, and got the first question. The note says a student who missed the Test still gets the Retest; this student missed nothing. **Owed:** the same check there, and a test.
- **Two to decide, not owed.** While a Test is open, its closing time can be moved 40 days on: accepted. And bringing an archived Test back does not ask about the hold (read in the code, not run).
- **Which questions are held:** 45 of 45 as stored, under their own id with a word changed, under a new id, and with one old version left among new ones. 0 of 3,337 other questions in the seed files. None of the 45 with every number new. In the four older versions of one file kept in git, 30 to 32 of 32 questions are held, so a bank that has one is on hold too.
- **Freed too easily, to know:** with one number changed in the words and the same answers, 38 of 45 are free. So is a copy under a new id with a word changed. Whoever writes the new versions must change them properly; this will not catch it.
- **The three changed tests are fair.** Two now give the Test as it was given before the hold, and test what they did; one expects the hold as the only error.

## TEST-SERVER-MARKED-ONLY (`22054d05dbfb…`, on DOL-QUIZ and AUDIT): TAKE, final

- One more section under the same rule. A question called secure is refused in a Test section only.
- On main `e9327740c`, AUDIT needs `git apply --3way`: one ledger record moved. The trees are then the lane's, `cbcbc0ce5b32`, and `4a35f2382eea` with the hold.

**Both together:** 2,868 of 2,868 related tests, 163 of 163 on the emulator, ledger 0, lint 0. 13 of my 14 faults red; the other drops the rule for a question the teacher left out, which other code already skips. The hold alone changes no built file. **Not run:** the full suite, and the build of the second.

## CONTENT-FIXES 6, 7 and 8, and one option in 12

Rebuilt from main `4d3a1e29f` through every patch before them. Each tree is the lane's: `ef4c75f09`, `681a4dfaa`, `ecadb00e6`, and `426fd3b94` after 13. The ledger exits 0 for 6, 7 and 8, each on its own; on patch 8's tree lint and the build exit 0. All three also apply on main `e9327740c`, ledger records apart. I read the lane's full run and did not repeat it. I opened no browser.

**6, a point of the student's own.** All 16 questions, with everything else right, through the grader the server and the screen share:

| Work | Before | Published copy, after | Imported again, after |
| --- | --- | --- | --- |
| A solution, judged correctly | 100% | 100% | 100% |
| No point | 100% | 50% to 75% | 50% to 75% |
| A point that is no solution, judged correctly (14 questions) | 100% | 100% | 75% to 88% |
| The same in the 2 questions that take any point | 100% | 100% | 100% |

- Over a 21 by 21 grid in each of the 14 questions, every solution is right and no other point is. A broken point (text, empty, a wrong shape) counts as no point; before, it scored 100%.
- **Work in progress.** The step was always on the screen. A student who skipped it and submits after the deploy loses the marks for it. Nothing already marked changes.
- **To know:** where the marked point is itself a solution, it is accepted as the student's own. In `cw-14`, which asks for "another solution", that is (−4, 10), the point in the prompt. Patch 15 ends this.

**7, a step for each axis.** After import, only the two steps differ in nine questions; the tenth also has its shorter y-axis, one hint and one line of its worked answer. No key changes. The steps reach the student's copy. By reading, a graph without the new fields behaves as before.

- **Owed:** I removed the line that hands the y step to the graph (`SystemsWorkspace.jsx`), and 531 tests stayed green. The fault this patch fixes would be back with nothing to say so. **Patch 14 pays it** (tree `dbbc2e6c45d9`, ledger 0, lint 0): 6 of 6 faults of mine turn it red, among them each step left out, the two swapped, the grid lines, the keyboard help, and the review's example point.

**8, row order.** The title now follows the order the grader reads, also for a table written from the largest x down. **To know:** an interval recorded before the deploy is still listed as "Row 4 → Row 1"; opened for editing, its panel says "Row 1 → Row 4".

**12, one option.** "The constant is right, but it should be added to x, not multiplied" is wrong for every draw, and the keyed option is the only right one. Its error label still says the ratio was reversed, which was the old option's error; no code I found shows it to anyone.

**Faults:** 20 of mine, 11 red. Of the nine others, the one above matters. Two change nothing the screen can send. The other six are words or drawing with no test: the screen's sentence for a point that is no solution, the review's words about the student's own point and its example point, the grid lines, the keyboard help and the spoken description.

## Tool-sample 9, second cut (`14c0f230cc67…`, on #932, tree `9a945d8eebdc`): TAKE WITH CHANGES

The first cut's faults are gone: every right answer I listed there is right again, through the server too.

- **Owed: a function's value times a named function, written the other way round.** All of these were right before in every box but the equivalent-expression one, and are wrong now:

| Key | Answer |
| --- | --- |
| `f(x)\log(x)` | `\log(x)f(x)` |
| `f(x)\sin(x)` | `\sin(x)\cdot f(x)` |
| `f(x)\cos(x)+1` | `1+\cos(x)f(x)` |
| `f(\sin(x))\cos(x)` | `\cos(x)f(\sin(x))` |
| `\log(f(x))g(x)` | `g(x)\log(f(x))` |

  The cause: on main, `k\log(x)` and `\log(x)k` are not the same to these boxes, and the patch puts such a letter in place of `f(x)`. Products like these belong to Precalculus and Calculus.
- 117 cases of my own, in 8 readers: 29 wrong answers that were right are now wrong, and none became right. The one right answer lost is the kind above. Of 1,518 reordered pairs, 78 lost a right verdict, all of that kind; 6 more are not real answers.
- **Still right, and wrong mathematics:** `2(f+g)(x)` for `(f+g)(2x)`, in one box, as on main; `-P(t)+p` for `P(-t)+p`; and a product taken out of the brackets of `V(3r)`, `C(2n)` or `k(-x)`. The lane lists all but the first.
- 10 of 10 faults of mine in the new file are red, and 8 of 8 with one reader's call taken out. Nested and long answers take milliseconds. The ledger exits 0 against main, and lint exits 0. **Not run:** the full suite (the lane reports 22,165 tests, 0 failed), the build, the emulator.

## Tool-sample 4b (`ff222d365bc7…`, on 9, 1 and 3, tree `5855e5f0960d`): TAKE after 9 is recut, once a full run is clean

- `-F(x)+f(x)` for `F(-x)+f(x)` is wrong, and `f(x)+F(-x)` right.
- Against patch 4 on the same base: 20,000 reordered pairs of mine. No wrong answer became right. 93 lost a right verdict, every one with a function written behind its bracket, `(x+1)f` for `f(x+1)`, which 9 refuses on purpose. Of the pairs with capitals swapped, 9 more are refused and none is newly right.
- The ledger exits 0 against main, and lint exits 0. **Not run:** the full suite.

## CONTENT-FIXES-15-MARKED-POINT (`b17f68882a36…`, on patch 14, tree `5ad87d239`): TAKE, once a full run is clean

- I marked all 16 questions with the grader the server and the screen share, everything else right, before and after. Over a 21 by 21 grid in each of the 12 that mark a point, only the marked point changes verdict: in 8 of them it goes from 100% to 67%, 71% or 75%. In the other 4 it was wrong already and loses more. A point one unit or a millionth away keeps its verdict.
- The new sentence stands on the screen before any check. The refusal on Check is shown only where results are shown, so a quiz gives nothing away.
- **At the deploy:** it reaches published copies at once. A page left open on the old site does not show the sentence, and a student who uses the marked point there loses the marks.
- 8 of 8 faults of mine are red, and 746 of 746 tests of this tool pass. Ledger 0, lint 0. **Not run:** the full suite, the build, a browser.

## ANSWER-CHECK-4 (`389911bbe194…`, after ANSWER-CHECK-3, tree `82cd752b3bb7`): TAKE, once a full run is clean

Nothing loads it yet, so nothing a teacher or student sees changes.

- **What ANSWER-CHECK-3 let through is closed:** "no solution" in the prompt of a question that has one, guided steps, "x is 5", "the answer is 5", "x = 10/2 = 5", and an answer that calls the solution itself extraneous.
- **The lane's own question, a "Worked example" that hides a wrong answer: yes, it still can.** For 2x + 3 = 7, these guided steps leave the question "checked": "Subtract 3: 2x = 10. Divide: x = 5", "Start with 2x = 10. x = 5", and "Solve 3x = 9: x = 3. Then in your question, x = 5". The first line of a mistaken working is taken for another problem. So is an example that solves its own problem wrongly ("Solve 3x = 9. x = 4").
- **A rule that would close it:** the step is an example only when it opens with "Solve" and a whole problem. That problem is solved too, and everything the step claims must be its answer. Any other step called an example goes to a person.
- **Hints** still pass with a wrong answer in other words: "You get 5", "x must be 5", "5 = x", "x = 2 or 5", "The solutions are 2 and 5", "No value of x works". A list of words will not end this. The screen should say that the answer was checked, and that the hints still need reading.
- 8 of 8 faults of mine are red. Ledger 0 against main, lint 0. **Not run:** the full suite, the build, and the lane's count of 146 in 1,826.

## ANSWER-CHECK-7 (`18d1d22a5c78…`, after ANSWER-CHECK-6, tree `e685ad888d0a`): TAKE WITH CHANGES

Equations with one root, in the step solver and in the sign-and-solution tool.

- **Solving:** 9,000 random equations with roots from square to fifth, solved a second way by code of mine. All 9,000 agree.
- **Wrong answers:** 9,000 random ones and 24 worded ones. All refused or sent to a person.
- **The words against the tool:** 9,000 prompts with one number changed, and 20 that ask for more or tell the student to work in a way that does not fit. None is checked.
- **Right answers worded my way:** 53, "x = 0 is extraneous, so x = 5" and "x = 8 does not check" among them. None is refused.
- **The older test that changed is right to change.** Its example is solved now, and two other equations that are not read took its place.
- 12 of 12 faults of mine turn its tests red. 179 of 179 lesson tests pass, ledger 0, lint 0. Only the lesson checks load the new file.

**Owed:**

1. **A root written as a power, in the step solver.** All 1,333 such questions in my set, with their right answers, come back "could not be used". 817 say "The marking takes a wrong answer", for example (x + 9)^(1/2) = 4. That is not so: the marking takes 7 and refuses 8. The step solver does not treat this form as a root equation, so it never asks for the candidate checks that the patch hands in wrong. Send these to a person with a true reason, or hand in only what the tool asks for.
2. **An equation with no solution.** For √(x + 1) + 5 = 2 the hint "√(x + 1) = 3" passes, because it is held against the solutions and there are none.

**Raised:** wrong hints that still pass: "0 is the answer", "The extraneous solution is 5", "Throw away 5", "There are two solutions", and "Square both sides" for a cube root. A screen that shows "checked" must keep saying that a person reads the hints.

**Not run by me:** the full suite, which the lane is running, and the 1,826 bank questions.

### A fault on main that this turned up

In the step solver, x^(1/3) = −2 is marked the wrong way round: −8 is wrong and "no solution" is right. The same for (2x − 4)^(1/3) + 3 = 1. Written with a root sign, it is marked correctly. I searched the equations and prompts in the repository and found none in this form, so it needs a question that a teacher or the AI writes. The integrator has it to assign.

## ANSWER-CHECK-6, second cut (`450a9270dea6…`, after ANSWER-CHECK-5, tree `1d1aa130491f`): TAKE, final

Both points owed on the first cut, below, are met.

- **Written answers:** 29,450 random ones, in 11 wordings of my own, for one to three lines of every kind. No right answer is refused and no wrong one is "checked". Of the right ones 9,755 are checked and 4,703 are left to the teacher.
- **An equation alone, or part of an answer,** is now left to the teacher.
- **Keys:** the same 2,941 random questions give the same result: no wrong key "checked", no right key refused.
- **Regions:** the same 80,000 sets. None is called wrongly now; lines that cross very far away are left to the teacher.
- **Wrong hints:** 44 of my 96 still come out "checked", where it was 60. The condition on the screen stands.
- **Raised only:** "all points on or above it", said of one line of two, is read as both lines, so one right answer of mine is still refused. The test that a second wrong answer is tried on the marking is still missing.
- 15 of 16 faults red, 45 of 45 tests, ledger 0 against main, lint 0. **Not run by me:** the full suite, which the lane ran clean, and the 1,826 bank questions.

## ANSWER-CHECK-6 (`217e691fd7de…`, after ANSWER-CHECK-5, tree `0b140741337a`): TAKE WITH CHANGES

It solves one to three inequalities to graph in x and y. The mathematics is sound. The part that reads sentences is not ready.

- **Wrong keys:** 2,941 random questions. With a wrong key, 940 are refused, 348 are left to the teacher and none is "checked". With a right key, 1,186 are checked, 467 left to the teacher and none refused.
- **Regions:** 80,000 sets, against exact whole-number arithmetic. All are called right or left open, except 22 of the sets with numbers in the thousands, whose corners lie beyond the 100,000 square.
- **Questions that ask for more:** 25 of my own sentences. None is "checked".

**Owed: right written answers that are refused.** The teacher is told that MathMaster got a different answer.

| Question | Right answer, refused |
|---|---|
| y > 2x + 1 | (y > 2x + 1) in brackets, with or without "dashed"; the same between `\( \)` |
| y > 2x + 1 | shaded to the left |
| y > 2x + 1 | not bounded |
| y ≥ x − 2 and y < −x + 4 | solid y = x − 2, dashed y = −x + 4 |

**Owed: an answer that is not one.** "y = 2x + 1" is "checked" as the answer to y > 2x + 1. It should be left to the teacher.

- **Wrong hints:** 60 of my 96 wrong hints come out "checked", among them "The points on the line are included" and "The first line is dashed". The condition on ANSWER-CHECK-5 therefore matters more here: a screen that shows "checked" must say that the hints still need reading.
- **Tests:** 12 of 18 faults red. The lane has the six that stay green. 45 of 45 tests pass, ledger 0 against main, lint 0.
- **Not run by me:** the full suite, which the lane is running, and the 1,826 bank questions.

## BLANK-SUBMIT-NEW-COURSES (`adaa36ace8ab…`, on tree `be5b235f05fe`, tree `a6afba7cd9ef`): TAKE

With the courses on, an untouched proof or figure uses no try. No grader changes; in server code only a comment goes.

- **Both trees rebuilt** from the lane's patches, with the four ledger files joined as its note says. They match.
- **My own answers, all six modes:** two empty lines, 5,000 empty lines, spaces, a cleared answer and an empty move are refused as a lesson answer and by the check My Math Path, Live Challenge and Corrections share. One entry counts as one attempt, the point (0, 0) and the rule 0 among them.
- **Where the two part:** a bare list in place of the work is held in a lesson and refused as blank elsewhere. No screen sends one, and neither uses a try.
- **6 of 6 faults red.** Off build 0 files differ, a student's Home 692.5 KB of 693.0, ledger 0, lint 0. 77 of 77 tests of blank answers and the two tools pass.
- **Not run by me:** the full suite, the emulator, a browser. The lane ran no emulator either.

## STEP-CREDIT-FOR-PROGRESS, second cut (`87446024a70f…`, on SERVER-DECIDES-EVERY-MARK, tree `98e7abe9227f`): TAKE

All four points owed on the first cut, below, are met.

- **My 76 solves again:** every one ends with the step credit it had before the rule. Seven are a step or so behind partway.
- **2,426 random honest solves of linear equations:** none ends lower. 36 are behind partway. On the first cut 775 were, and 136 ended lower. Nothing ever earns more than today.
- **For the owner:** a student who stops in the middle of one of those few can have less step credit than today. The lane's note says "the same at every step"; that sentence is owed a change. One known way still ends lower, and the note names it: x + 2x = 9 with 1x + 2x written first, 67 where it was 83. A solved question is marked as before.
- **Damaged saved progress and odd text:** eight kinds of the first and four of the second. None throws.
- **15 of 15 faults red**, the three allowances among them. 126 of 126 tests of these steps pass, ledger 0 on its base, lint 0. A student's Home is within its limit. **Not run by me:** the full suite, the emulator, a browser. The lane reports the first two clean; it did not repeat the browser.

## STEP-CREDIT-FOR-PROGRESS (`e6dede758ba4…`, tree `573e6279ef52`): TAKE WITH CHANGES

The rule is the right one, and the server and both boards use the same code. Its note says that usual work keeps its step credit and that every honest path it found still finishes at 90%. I played 76 solves of my own, one step at a time, before and after. 23 lose credit on the way, and some of them end lower:

| Correct work | Step credit at the end, before | After |
|---|---|---|
| 2x² + 12x = 14: divide by 2, add 9, write (x + 3)², take the root | 88 | 63 |
| x² + 3x = 4, completing the square | 63 | 38 |
| x² + 6x − 7 = 0, completing the square, each line written out | 90 | 75 |
| 4x = 16, halved twice | 83 | 50 |
| 2x = 10, doubled by mistake, then divided by 4 | 83 | 50 |
| x − 1/2 = 3: 3 + 1/2, then 6/2 + 1/2, then 7/2 | 67 | 33 |
| 2x + 3x = 20, writing (2 + 3)x first | 83 | 67 |

- **A solved question is marked as before.** The loss is for a student who stops there, or whose final answer is wrong.
- **Owed:** (1) writing a perfect square as a square is progress, and so is the arithmetic beside it; (2) dividing by a common factor in two goes ends where one go does; (3) working out a fraction beside a finished letter earns; (4) the note for the owner names the work that still ends lower.
- **Tests:** 6 of my 10 faults stay green, the three allowances among them. The lane has the list.
- Ledger 0 on its base, lint 0, 120 of 120 tests of these steps pass. **Not run:** the full suite, the emulator, a browser.

## PR-1-FIX-RECORD (`24b1162daedc…`, on `4242f0328`, tree `f63c0e9b5`): TAKE

A test compares what four server calls answer, read and write with a recording made before the answer-form check. PR-1 corrects the lesson the test stores, so the recording had to be made again. I did not take that on report.

- **The old code gives the new recording.** I put the test on the code before the check (`cbd6565cf^`). With the first lesson it gives the first recording, and with the corrected lesson the new one, byte for byte. Today's code gives the same.
- Four lines of 200 differ, all fingerprints of the stored lesson. Without the patch the test is red, as on the pull request.
- **It still catches a change:** one extra read, or a mark left on the question, turns it red. A third fault stayed green because it changes nothing the test records.
- On the pull request only this test failed. The whole signed-in suite now passes on this tree, 108 of 108, and with all eight files applied, 108 of 108.
- **PR-4, PR-5, PR-7:** against the cuts before, only the recording is new. Each of the three recordings also comes out of the old code.
- **Was owed with PR-5, a comment only; paid in `3b344eb0a0f7…`, which replaces `b5b630459b8b…` and changes nothing else:** it said only the lesson's fingerprints may differ, "never an answer". In PR-5 and PR-7 the preview's `planHash` differs too, and so do two history records. That is right, because both files edit question 14, the question the test sends. The comment should say so, or the next person will take it for a fault.
- Lint 0 on both trees. I did not run the other emulator suites; the lane is running them.

## WRITE-IT-AS-A-ROOT (`4417748bb759…`, on main `c9734b4b6bbe`, tree `70737323d3ed`): TAKE, once its full run is clean

- **Can it tell a teacher to write a different equation?** I tried 12,000 random ones. It quoted a root for 2,861: 2,804 are the same equation at every point I tried, and none is different. My own reader cannot take the other 57, one way of writing brackets, `{(x + 1)}`; those I looked at are right. Every root quoted opens the tool that undoes it.
- **False alarms:** 26,573 question entries in the repository's files give the same messages with and without it.
- Broken input does not stop it. It stays silent for some ways of writing a power, such as square brackets. The teacher is then where they are today.
- 1,621 nearby tests, 0 fail. 8 of 8 faults of mine red. Ledger 0, lint 0, build 0, a student's Home 686.0 KB. It also applies on ODD-ROOT-POWERS, the tool-sample set and the fourteen AI patches.
- **Not looked at:** the warning in a browser, by the lane or by me.

## Rows 499 and 526, mended twice: land `8e74bf19423f…`, not `95d7958ae83c…`

- **My miss.** I passed `95d7958ae83c…` on the rule "equal deals are identical". I did not ask when the same question compares as different. It does where a class has more students than the question has versions: the question dealt again carries a note that it was shared, and the patch compares that note too. So Submit still goes gray.
- **Each lane's browser test on both patches:** `8e74bf19423f…` passes both, laptop and phone. `95d7958ae83c…` fails the other lane's at "fewer versions: Submit stays on".
- **Step equations, step inequalities and staged questions,** with many versions and with few: with `8e74bf19423f…` the screen is the same before and after the version is handed back, all six times. With `95d7958ae83c…` it changes in the three with few.
- **It still starts clean when it should:** a new problem, the same words with new numbers, and a teacher's edit.
- **Keep both tests.** Of 4 faults of mine, comparing the words alone is caught only by the test of `95d7958ae83c…`; two others only by the test of `8e74bf19423f…`; the last by both. No workflow runs the test of `8e74bf19423f…` yet.
- **The two together** (engine code of `8e74bf19423f…`, tests of both), tree `481de0ada3df`: ledger 0, lint 0, 2,708 nearby tests, 0 fail. Not run by me: the whole suite and a build.

## SUBMIT-STAYS-READY (`b04d7e50c85a…`, on `5e709c6d2`, tree `f7d08c201d6d`): TAKE the engine code (taken back, see above)

- **The question asked:** can an answer be carried over to a truly different question? I found no way. The patch keeps the old context only while the whole dealt question is equal, its slot, variant and fingerprint included.
- **Every family:** 83 slots, 15,936 deals (fresh, pinned from the record, pinned on the device, another student, version, place or assignment, a bad pin). Whenever two deals compared equal they were identical in full. The one difference allowed is the place in the assignment of the same question, and each place has its own engine.
- **Main and the patch side by side, in the real app:** three wrong tries, the same answer sent twice, the question closed, a new version asked for and answered. Every line is the same but the one being fixed: after the first save Submit is off on main and on with the patch.
- The lane's browser checks pass. Ledger 0, lint 0, build 0, Home 686.1 KB. 3,183 nearby tests, 0 fail. It goes on the new main `474dd9eef`.
- **Owed, tests only.** 1 of 4 faults of mine is red. The reset when an input changes has no test; audit eleven found it too, and the lane is writing one. And comparing the words alone stays green: the test needs a new version whose words are the same and whose numbers are not, such as a graph.
- **The second cut** (`95d7958ae83c…`, tree `671dfbf906f6`): `src` is the same; only the test page and its driver changed. Both faults that stayed green are now red, on a laptop and a phone.
- **Collision:** PLANE-SPACE-6 and 7 and this one both change the ledger record `src/QuestionEngine.jsx.json`; whoever lands second writes it again. The tool-sample, built-in AI and blank-submit sets take it as it is.
- **Not shown:** my try at a change from another device did not reach the open page.

## ROW-549 (`c9da5983f479…`, a key such as `|x-3|/2`): the reading of the code

- **I found no wrong answer that it accepts.** Random keys and answers, checked by a calculator of my own: 14,666 right answers newly marked right on main and 4,868 on #954's head. Every one is equal to its key. Nothing that was right turns wrong.
- **The three markers agree** (assignment, server, My Math Path) for `|x-3|/2`, `|x|*|y|`, `y=|x|/2` and `2|x|/3`, in six kinds of box; the wrong answers I sent stay wrong. They differ only where a box asks for a simplified polynomial, which none of these is; `y=x/2` does the same there on main.
- **Owed: a test for the letters.** The filter that picks letters found in neither text is all that stops a wrong answer here. Without it `|x||x|` is taken for the key `q|x|`, and the new tests stay green. A test with that pair is enough.
- **Raised, not owed:** the answer box's own form of `||x|-3|/2` and `|x|(x+1)/2` is still refused, as on main.
- Long and broken input: no slower than main up to 1,200 characters, no error. 3,034 of 3,034 marking tests, lint 0. I did not build the joined tree it is cut for, since three of its pull requests have not merged; nor run the ledger there, or the full suite.
- Nothing stored is marked again. A student whose right answer was refused has to send it again.

## PLANE-SPACE-1, cut again for the joined base (`cbe333241a8a…`)

Records only: of its 45 files, two ledger records differ from the patch I passed, and no other line. My verdicts on 1 to 7 stand. I have not built the new base.

## ROW-554 (`363033d4161d…`): TAKE

- `3/2, -1/4` is read as `1.5, -0.25`. I tried 55 ways to type a list: besides fractions and mixed numbers, nothing reads differently from main.
- One change from right to wrong, and it is right: `1, 1/2, 2` for x + 2. The fraction was skipped before.
- `1, 3/0, 2` still passes, as on main. I would not cut the patch again for that.
- 118 of 118 workshop tests; my fault is red.

## 954-MEND (`81f841487896…`): TAKE

On `96ae078d0775`, tree `c20a65d43b1d`; #954's head now has that tree. The real screen check for Secure Exams, desktop and phone: without it, exit 1, and `delete` and `preview` are never reached; with it, exit 0, five scenes at both sizes, no rule broken. Contract test 26 of 26.

| My fault in the monitor | Result |
| --- | --- |
| Pause never offered; Submit missing | screen check red |
| Pause hard to read | red, in the new scene only |
| Pause offered on a test not started | screen check green, `proctorMonitorButtons.test.mjs` red |
| Refresh does nothing | green: the monitor reloads itself every 10 seconds. Nothing tested it before either |

## GRADES-6-8-6 (`b9c68b8ad7f2…`): TAKE. GRADES-6-8-7 (`1e732d3dc485…`): TAKE WITH CHANGES

Keys and server only; screens and words are audit eight's. Built with `git am` on main `d542afea7b2f` through patches 1, 2, 3 and 5: trees `af7808b964df` and `abe3b92dc572`, as stated.

**The keys.** A solver of mine worked out each answer from what the student is sent: 8,174 different draws of the 42 questions, every key the same. No wrong choice is right. A number off by 0.001 (decimals) or 0.01 is wrong. `.37`, `37/100`, `5.0`, `+5` and a pasted minus are right. Every value to read off a graph is on a tick. In 12,600 draws the explanation names the keyed answer. Variants with different keys are followed.

**Owed on 7.**
1. `points_touch` compares with `step / 2` and no slack. 8.2 less 7.7 is a hair under a half to the computer, so `8_2B_number-line-order` was refused in 12 of 6,000 draws. The student would get another question; nothing is marked wrong. Allow `1e-9`, as `onStep` does, and test 7.7 with 8.2.
2. The note says a key the picture does not use never reaches the browser. That holds only for names on no list. A triangle's unknown square given `value: 144`, or `median: 144`, is issued and sent. No draft does this. Send, or accept, only the names each kind uses, and test it with a name another kind uses.

**Also run.** 208 of 208 nearby tests, lint 0, ledger 0 for each patch alone. Switch off: no picture is issued, and the build is patch 5's but for the build's time and commit. Broken pictures of ten kinds: none issued, none throws.

**Ten faults of mine: eight red.** Green: a variant that carries another variant's explanation (please add a check), and a screen reader told where the point is on the unnumbered line (a suggestion).

**Not run by me:** the full suite, the emulator suites, any screen.

## GRADES-6-8-7, recut (`f3cdb07d4a9c…`): TAKE. GRADES-6-8-8-money (`13e573d591da…`): TAKE WITH CHANGES

Built with `git am` on patch 6: trees `33fc093d46cb` and `1aefcc2a4b06`, as stated.

**7.** 7.7 and 8.2 are drawn: none of 22,000 draws is refused. Each kind now sends its own names only. A stray value beside the unknown square, an unknown name, an odd list and seven odd kinds: nothing extra is sent, and none throws. Switch off: no picture is issued, and the build is patch 5's but for the build's time and commit. My faults on a swapped explanation are now red.

**8, the keys.** A solver of mine worked out 50 of the 60 from what the student is sent: 21,965 different draws, every key the same; no wrong choice right; no number 0.01 off right. It also refuses ties, a percent that falls between two rows, an answer below zero where none is meant, and two possible answers: none came up. I read all the statements of the ten sorting questions. In 36,000 draws the explanation ends in the keyed answer.

**8, owed.** `6_14A_feature-match` asks which account "fits best" for a student who "loses the debit card often", and keys the bank with the cheapest new card. That bank also has the higher monthly fee. Half the draws need more than ten lost cards a year before it is the cheapest, and one needs 27. A student who works out the year is marked wrong. The ATM version is milder: up to six visits a month. Ask for the thing that is keyed ("which bank charges least for a new card?"), or say how many times and key the lowest cost for the year.

**8, `active: false`.** I followed every place that reads the bank. My Math Path, Live Challenge, coverage, the framework release and the Test cycle all leave an inactive question out. The coverage index was run for three of the standards: not launchable while inactive, launchable once active. Import keeps the mark. No bank file holds one of the 60. I did not run a server.

**8, the lane's checks.** Eleven faults of mine that a test could see: ten red. Green: a sorting statement replaced by a second copy of another. A suggestion, not a condition.

**Both.** 1,454 of 1,454 nearby tests, lint 0, ledger 0 for each patch. The facts in `grades-6-8-money-facts.md` still need a person.

**Not run by me yet:** the full suite (going now), the emulator suites, any screen.

**Cut once more for audit eight's points** (7: `0a67ab4b7f89…`, tree `f502911ad4b8`; 8: `9acba2b9af9b…`, tree `07f3dc0ae31a`; both as stated). The money questions and their test are the same, so the one point owed stands. In 7, two lettered points must now also be a tenth of the line apart, and titles wrap. Nothing that marks an answer changed. My checks again: 22,000 draws, none refused, nothing extra sent; both solvers agree on every key; 389 of 389 tests of the files touched; lint 0; ledger 0 for each; the switched-off build is still patch 5's. I stopped my full run, which was on the cut before this one.

**8, fourth cut (`f74ba7afb5df…`, tree `3dce3ba9c847`, as stated): TAKE.** The bank question now gives the money kept and the number of ATM visits, and asks for the bank with the lowest fees and what they are. My solver totals all three banks: 600 different draws, every key the same. One bank is always barred and always the cheapest, the other two never tie, and paying the fees never takes the student under what the bank asks. The other 49 worked questions and 36,000 explanations agree as before. 185 of 185, lint 0, ledger 0. My faults: opening the barred bank and keying its fees are red. Loosening the rule against ties stays green, because the test's draws met no tie. A new full run of 6, 7 and 8 at their last cuts is going.

**8, fifth cut (`5acdfd42939f…`, tree `9b2522e9be0d`, as stated): TAKE.** Three 7.13D questions now work with the hours of one month, and a few words changed. The keys of all 50 worked questions agree on 22,298 draws, and 36,000 explanations end in the keyed answer. 185 of 185, lint 0, ledger 0. The full run that is going holds the fourth cut; the fifth differs from it only in the three draft files and their own test. A suggestion: "40 hours a week for 4 weeks" beside a cost "a month" could say "4 weeks a month".

**8, sixth cut (`733cf3021dbf…`, tree `2e7858f10164`, as stated): TAKE.** Words made safer after the legal research lane read them; no sum changed. The keys agree again on 22,298 draws, and 36,000 explanations end in the keyed answer. **My full platform run** of 6, 7 (`0a67ab4b7f89…`) and 8's fourth cut, tree `3dce3ba9c847`: 22,502 tests, 22,500 passed, 0 failed, 2 skipped; exit 0. The last two cuts of 8 change only the three draft files and their own test. The two statements about need now carry four choices of their own: the server sends those four, and exactly one is right, as for the other nine. 187 of 187, lint 0, ledger 0, all 60 inactive. In "which one must be off", the youngest item keyed is nine years old for a missed payment or an unpaid bill, and twelve for a bankruptcy.

## HONORS-CHECKS-ON-A-PHONE (`b6160d809124…`): TAKE

On #954's head `d7198e8d83ab`, tree `cf9e11401097`, as stated. Two test files, no program line. With nothing planted both checks exit 0 at all three sizes.

| My fault in the Create bar | honorsCcmr | dol2ReviewHonors |
| --- | --- | --- |
| Words missing on a phone's last step | red on the phone, three findings | red on the phone |
| A phone says "Ready to create" while things are left | red on the phone, "Create waits" | green: it has no error case, and had none |

Not weaker: laptop and Chromebook read the bar as before, and the phone now reads it on the step where the words are shown.

## PRECALCULUS-F4-WAVES (`1bc180aabe42…`, tree `cb3c5e562299`): TAKE, switch off

- **Its base** cannot be fetched, so I built it again from the BLANK-SUBMIT-NEW-COURSES tree with the thirteen patches between. Every tree and sha256 matches the notes.
- **The mark.** 37,419 random drawings on random waves, against a judge I wrote that compares the two curves with plain sine and cosine at 41 places. The server and My Math Path gave its verdict every time; 2,580 were right. The equation shown for each wave matched it too.
- **Odd input:** 16 kinds, among them text for numbers, places off the grid, half steps, missing points, a claimed score. None became right that was not, and none was slow.
- **What the browser is sent** holds no part of the wave: 12,000 made items, and the grid is the same for all of them.
- **The ten questions for teachers:** each prompt fits its key, the Ferris wheel included.
- **Switch off:** the server marks nothing, and the built files are the base's but for the build's stamp.
- **Checks:** 202 of 202 nearby tests, lint 0, build 0, ledger 0 from main `32a5b9bb4`, its browser check passes all four ways, and the changed workflow keeps both jobs. The piecewise case I asked for is in.
- **Nine faults:** eight red. The green one is the `waveGraph` term in `newCourseItemIsOff`. It matters only for a question that names both Shapes on the Plane and this tool, with only the Shapes switch on, and even then nothing is marked. Raised, not owed.
- **Before `NEW_COURSES` goes on:** the lane's own note says the first load is over its limit (695.9 KB against 693.0 for a student) until the stack stands on a main with #937.
- **Not run by me:** the full suite (the lane's: 22,350 tests, 0 fail, 2 skipped) and the paper copy.

## PRECALCULUS-F5-PIECEWISE (`be5370a07b51…`): TAKE, switch off

- **The mark.** 40,000 random drawings of random functions (pieces cut in halves, turned round, doubled, dots changed, ends moved, pieces dropped) against a judge I wrote, which compares the two graphs at every whole x and at four points in every gap: the same verdict on all 40,000. 24,373 were right.
- Page, server and My Math Path agree. Odd input is never right and never slow. In My Math Path a graph with one half-drawn piece is marked wrong, not sent back; the lane should say whether its screen stops that first.
- Neither the pieces nor how many there are is in what the browser is sent. 9,000 made items, all readable, none leaking.
- Switch off: the server marks nothing, and the built files are the same as the base's but for the build's time and commit.
- 13 faults: 10 red. Of the three green, one changes nothing, one makes the marker refuse the work, and one is a gap: no test draws a shorter copy of a piece inside it. The code does that rightly today. One case is asked for, not a condition.
- 123 of 123 nearby tests, lint 0. The changed workflow parses and keeps both jobs.
- Not run by me: its browser check, the paper copy, the ledger, the full suite.

## CARDS-SMALL-VALUES (`4bc9169d47b6…`): TAKE

One sentence on the card and one test. The card tests pass on my copy of the seventeen. It is not one of the seventeen.

## ROW-556, second cut (`a499653ec383…`): TAKE, once the full run is clean

- Against the first cut: one line of program code, in the composition and inverse tool, and tests. All three things owed are there, and all four asked for.
- That tool, old marker against new: 8,214 cases, no mark or score changed, page and server agree. "2/" and words such as "none" are now "not an answer yet", as in the other tools.
- Eight faults of mine, one for each thing owed or asked in the marking and on the screens: all red.
- The whole browser check, desktop and phone: exit 0, 173 of 173. 230 of 230 nearby tests, lint 0.
- Not run by me: the full suite, and the ledger on this cut.

**ROW-555, third cut (`954ac47963a4…`).** Compared line by line with the second cut: one ledger line moved, no code changed. The verdict stands.

## ROW-556 (`b9c07f97e65c…`): first cut, replaced

I built it on #954 joined with main, not on the lane's join. I read every hunk.

- **The mark.** Seven changed tools through the page's marker and the server: right fractions, mixed numbers and U+2212 minus signs right, wrong ones wrong, page and server the same. In My Math Path, Systems Workspace likewise.
- **Decimals are as today.** 14,000 random questions with decimal answers, before and after: 104 differ, all in the count-by box, where `2.900` or `+3` for an accepted 2.9 or 3 is now right.
- **The exact boxes let no wrong fraction in that a student would write.** I tried every fraction with a bottom number up to 400 against 30 keys. For ordinary keys a wrong one needs a bottom number over 100. For very small keys it can be less: 1/80 passes for 0.012.
- **Odd input** (lists, objects, 400 digits, 10,000 characters): never right, never slow, no crash.
- The lane's browser check: exit 0, 171 lines ok, laptop and phone. 2,905 of 2,905 tests, lint 0, build 0.

Owed:

1. `inverseCompositionLab` counts `2/` in an answer box as a finished answer. The other changed tools count it as not answered.
2. A test that a near decimal is wrong in an exact box: `0.6665` for a key of 0.667. With that line taken out of `matchesExactNumber`, nothing goes red.
3. Tests for two places the server marks: the axis scale inside a step question (`matchesAxisScale`) and the chosen-x rule in `gradePointPlacements`. Put back to `Number()`, nothing goes red.

Asked for: a case each for the misconception reader's input, the axis step's "ready" rule, placing a graph point after a typed fraction, and the function builder's box after Undo. All four faults stay green in the tests I ran. The browser check is in no workflow.

**A half-typed number does use a try** in six tools, contrary to the note: composition, inverse, function investigation, transformations (match and anchor), own point, function builder. An empty box does the same there today, so the patch does not cause it.

The edited old expectations: `1/2` for 0.5 and `-1/2` for -0.5 were the fault itself. A space alone no longer counts as 0: stricter. A blank value where the key is 0 no longer listed as correct: stricter.

Not run by me: the full suite, the ledger.

## ROW-412-LAPTOP (sha256 `1699bf8535c9…`, on main `45f9341d7`, tree `29182cb386d0`): TAKE

- **One rule in `src/App.css`**, from 769 px up and only on the assignment screen. No marking, no server file, no words.
- **Measured in a browser, not read:** two synthetic students, their nine questions, each box focused once from the top of the page and once from the foot, one character typed, nine points down the box tested for something on top or for being off the screen. "Covered" counts tries, main first, then the patch:

| Window and text | Student 1 (8 tries) | Student 2, Warm-Up banner pinned (10 tries) |
|---|---|---|
| 1366 by 768, 100% | 0, 0 | 0, 0 |
| 1366 by 768, 125% | not run | 4, 0 |
| 1366 by 768, 200% | 4, 0 | 9, **8** |
| 1280 by 600, 100% | 4, 0 | 5, 0 |
| 1280 by 600, 150% | 4, 0 | 5, 0 |
| 769 by 700, 150% | 4, 0 | 6, **5** |
| 1024 by 540, 150% | not run | 5, 0 |
| 1536 by 864, 100% | 0, 0 | 0, 0 |

- **What is left, and the note should say so:** with the Warm-Up banner pinned on top, 49 px are free between the task card and the bar at 1366 by 768 and 200%, and the box is 99 px tall. At 769 by 700 and 150% the box fits (126 px free) but about 14 px of it stay under the bar, because the page also keeps 56 px for a label. Still better than main, where the page did not scroll to the box at all in the two questions I looked at.
- **Work View:** nothing covered before or after. On a phone the rule does not apply.
- **Gates:** 734 of 734 tests that read a style sheet, lint 0, ledger 0. With #988: tree `28c11d482e1b`, as stated. With the approved stack and with BLANK-SUBMIT: no clash in code.
- **Faults:** the rule taken out, or the bottom margin put back, is red. A later rule that wins over it is green, since the test reads the sheet. Raised, not owed: one focus check in `studentShellLargeText.mjs`.
- **Not run by me:** the full suite and the lane's 24 browser jobs.


## ROW-BRIDGE-SMALL-VALUES, final cut (`72bd47f6b4a6…`, tree `ecaf594cb54a`), and ROW-SEQUENCE-SMALL-VALUES, final cut (`60744e3e72fa…`, tree `8475cff77632`), on main `45f9341d7`: TAKE

- **The TAKE below carries over.** Against the cuts it was given for, only the two small-values test files differ, and they are stricter: both sides of the line, negative keys, and the tools' real graders.
- **Run again here:** 2,095 of 2,095 tool and marking tests, lint 0, ledger 0 for each on its own base. With #988: `6f605325afbb` and `dcd4ec790ba0`, as the lane states.
- **Faults:** taking the factor out is red in both files. An allowance 1% wider is now red in the bridge file. The sequence file misses it, but the helper is shared, so one is enough.
- **The lane's full run on `8475cff77632` is clean:** 23,002 platform tests, 0 fail, 2 skipped; 2,063 tool tests; 710 emulator tests. The TAKE is final.

## ROW-BRIDGE-SMALL-VALUES, third cut (`c4faa1424b22…`, tree `db6559174373`), and ROW-SEQUENCE-SMALL-VALUES, second cut (`3012ad87fc91…`, tree `059b273ea51d`), on main `45f9341d7`: TAKE

- **What changed since the last cuts:** the twentieth is multiplied by (1 + 1e-9), one new test, one added line in another, the ledger record and a sentence in the note. I compared the trees: nothing else.
- **On the line:** the same 816 pairs that are exactly 5% apart: 407 refused before, 0 now.
- **Through both tools' real graders:** 60,000 typed answers, about half to each tool. 5,742 that the old cuts refused are now right (I aimed many at the line). None of them is beyond 5%, and no answer the old cuts took is lost.
- **Against main:** no answer becomes right. 17,657 become wrong, and every one is more than 5% off a small value. That is the rule the owner chose.
- **Gates:** 2,095 of 2,095 tool and marking tests, lint 0. With #988 the trees are the ones the lane states (`415417411107`, `5206885e116d`).
- **Ledger:** 0 for the bridge on main, 0 for the sequence on the bridge. Both together against main: 1, with three hunks without a record. That only matters if they land as one pull request.
- **Faults of mine:** taking the factor out, or turning it the other way, is red in both files. Raised, not owed: making the allowance 1% wider (`* 1.01`) turns neither small-values file red.
- **Not run by me:** the full suite. The lane's is queued.

## ROW-BRIDGE-SMALL-VALUES, second cut (`038f3d21efdc…`), and ROW-SEQUENCE-SMALL-VALUES (`1c3c5cbe3dd6…`): TAKE withdrawn, DO NOT TAKE these cuts

**Withdrawn on 24 December.** The owner's rule counts an answer that is exactly 5% off. The shared `decimalTolerance` compares it with a twentieth of the value and leaves no room for rounding inside the computer. The lane found it and I reproduced it: 0.07 for 1/15, 0.05 for 1/21 and 0.1 for 2/21 are refused, 0.05 for 1/19 is accepted. Of 816 fraction and decimal pairs that are exactly 5% apart, 407 are refused. I missed this: none of my cases stood exactly on the line. What follows was written before it was found.

- The bridge's second cut differs from the first in one test file. All five things I had taken out unnoticed now go red.
- Sequence Explorer: 20,000 random questions in four views, before and after: 0 newly right, 3,133 newly wrong, page and server the same. No term or sum within 5% of its value was lost.
- Ten faults of mine across the two, all red. Its worked solutions print terms in full, so a copied one stays right.
- 2,058 of 2,058 tool tests, lint 0, build 0. Plotted points should stay as they are: that allowance is for the hand, not the value.
- Not run by me: the full suite, the ledger.

## ROW-BRIDGE-SMALL-VALUES (`14aeb2f39c43…`): first cut, replaced

I built it on #954 joined with main, not on the lane's join.

- **The mark.** 24,000 random questions in all five views, today's marker against this one: 0 answers newly right, 2,662 newly wrong, all from small values. Every case in my table comes out by the rule: 0.01 or 5% of the value, whichever is smaller. A true answer of 0 still takes `0` and `0.0`.
- **The screen.** The marker accepts every number the screen would print down to 10⁻¹², and all 3,472 answers I read out of the worked solutions (136 questions gave my script nothing to read). 2,052 of 2,052 tool tests, lint 0.
- **Owed: a test that the tool's own screen uses the new rounding.** With the screen put back to four places, all my tests stayed green, and a copied answer would be marked wrong for 72 of 198 powers. The new test checks the rounding function, not that the tool calls it.
- Asked for, not a condition: a case each for a tiny value known exactly in the argument, inverse and composition boxes, and for the leftover near zero in the composition's y. Taking each out turns nothing red.
- **The owner's choice:** one-digit roundings of small values, such as 0.02 for 1/64, turn wrong.
- The edited old expectations: 0.045 and 0.0499 for 0.04 were the fault itself, more than 5% away. The new ones are stricter there and equal from 0.2 up.
- Not run by me: the full suite, the build, the tool in a browser.

## ROW-555, second cut (`bba1e1a63585…`): TAKE

One condition and its tests differ from the first cut. "N/A" is right again where nothing is excluded, on the real grader, and `N/A, 1/2` is wrong there. The digit test and both dash lines now turn the tests red when taken out. 2,041 of 2,041 tests, lint 0. What I say of the two edited tests below stands.

## ROW-555 (`8367c20feed4…`): first cut, replaced

- Fractions and mixed numbers are read in all three boxes. With 1/3 excluded, `1/3` was wrong on main and is right now.
- **Owed:** where nothing is excluded, "N/A" is right on main and wrong with the patch, because any piece with a slash that is no number refuses the list. "none" stays right. Refuse only a piece that also has a digit. I tried it: "N/A" is right again, `2, 1/2` stays wrong where only 2 is excluded, and the tests I ran pass. Please pin it.
- **The two edited tests, for the owner:**
  1. Intercepts, `-1, 6/2` for -1 and 3. The old line was the fault itself: it expected a right answer to be marked wrong, since 6/2 is 3. The new line is **not stricter**: it accepts an answer that was refused. It accepts nothing that is false, and `-1, 5/2` is pinned beside it as wrong.
  2. Excluded values, `2, -1/2` where only 2 is excluded. The old line was the fault itself: it expected a wrong answer to be marked right. The new one is **stricter**. The skipped piece it was there to test is kept, with `x` in its place.
- 2,031 of 2,031 tool tests and 1,725 related ones; lint 0. 5 of 7 faults red; the two pasted-minus lines have no test of their own.
- The number reader it now imports was already loaded with the Path's contract on main. I did not measure the bytes.

For both rows I did not build the join, run the ledger there or run the full suite.

## ROW-546, third cut (`530dd48db109…`): TAKE

- 1,432 typed answers, on main and with the pair of patches: **none goes from right to wrong**. In the two lists with bars, 21 more come right than with the second cut.
- 192 of those are new: powers and quotients of absolute values, points and brackets inside a set, rules with an absolute value in them. The box holds every one of them as written.
- `{(x,2)|x>1}` keeps its rule's bar. All eight of my faults are red, the two guards I asked about among them.
- 944 of 944 nearby tests; the browser check passes; ledger 0 for the pair, lint 0. I did not build the joined tree. The lane's full run there is going.
- I accept what the lane lists as lost: an absolute value the student never closes.
- **Typed again on main `60a4f37aa`, with real Shift presses:** 17 ways to type a set with an absolute value in it, `{1, |x+1|}` among them. 7 are right on main, 1 with ROW-533-534 alone, and all 17 with the pair. So the case ROW-533-534 loses on its own is not lost when the two land together, and they must. Of 14 answers with bars outside a set, one goes from right to wrong with the pair: `|x + 2|y`, never closed, meant as |x| + 2|y|. The box now holds |x + 2|y. With its last bar typed it is right, before and after.

## ROW-549, second cut (`03e062de413d…`): TAKE

Five lines of test are new and no code. The test is red without the filter.

## ROW-546, second cut (`9aa5daa35d36…`): replaced

- **Nothing goes from right to wrong** in 1,240 typed answers, on main and with the pair of patches. The nine from the first cut are right again.
- **Owed 1:** two whole absolute values with an operator between, `3|x + 1| - 2|y - 4|` or `|x - 1| + 2|y|`, typed with spaces, come out wrong. They are wrong on main; the first cut had mended them. The new undo should run only when what follows the closed bars does not begin with an operator. I tried that in one line: 21 more answers come right, nothing right turns wrong, and the browser check passes. My description of the rule to the lane was loose here.
- **Owed 2:** `{(x,2)|x>1}`: main holds the rule's bar, the patch opens an absolute value. It takes what is after the comma inside the bracket for a new item. No key in the question files is like that.
- **Owed 3:** tests for two guards in `closeRuleBar`: `hasNoVariable(inside)` and the one for `\in`. With either out, every check stays green. My other three faults are red.
- 944 of 944 nearby tests; its browser check passes; ledger 0 for the pair, lint 0.

## ROW-546 (`d8e7d69bed12…`, absolute value bars typed with spaces), first cut: replaced

- **What it mends:** I typed 381 answers with bars, on main and with the pair of patches, with real Shift presses. 276 go from wrong to right, 9 from right to wrong. My 674 answers from ROW-533-534 again: none goes from right to wrong.
- **Owed 1, all 9:** `|x + 2|y|` for |x| + 2|y|. The box closes the bars at the space, so the student goes on with a new pair. The patch takes the second bar as the end of the first pair, and the third opens an empty one. A bar typed straight after an item, with the last pair just closed this way, could undo that and close the new pair. I have not built that rule.
- **Owed 2:** a set rule whose left side ends in a digit, typed without spaces: `{x^2|x>1}`, `{2x+1|x>0}`. Main holds the rule's bar; the patch opens an absolute value. No key in the question files is like that. A digit could count only where it starts the item, as in `{2|x|, 1}`.
- **Owed 3:** a test for a bar typed inside a bracket opened since. With that guard out, every check stays green. My other six faults are red.
- Backspace, undo, two spaces and the arrow keys behave. Its browser check passes; 944 of 944 nearby tests; ledger 0 for the pair, lint 0.

## PR-959-THEN-FIX-TOOL-TEST (`14c36660ad0b…`): TAKE

- **Cause, reproduced:** #959 rewords one question, and `composedStageReasonAllowlist.test.mjs` found it by the old words. 16 of 17 pass before, 17 of 17 after. The whole tool-test job: 2,031 tests, 0 fail. Ledger 0.
- **It still guards:** with the reason shown on a graph-feature step, and then on a point step, four tests go red each time, this one among them.

## The seventeen AI patches, cut again for the queue (tree `43c7d5b23dbb`): TAKE

**Final.** The lane's full run on `1b302c7b075a` is clean: 22,834 tests, 0 failed, 2 skipped, and the emulator suites pass.

All switches off, once the lane's one full run on the end tree `1b302c7b075a`, with the emulator suites, is clean. That run is enough for all seventeen.

- Thirteen files are byte for byte what I passed. LESSON-LINKS (`5b162050df6f…`) has the same lines in another place. CARDS-PREDICT (`56cb68c043c7…`) loses only its notes and list entry.
- AUTHORING-CARDS (`128a482e4a7e…`) and CARDS-CORRECTIONS (`a1ba74882036…`): I read every changed line. The two data cards name the model. Four cards say an answer can be a fraction or a root, which needs #954.
- I put them on #954 joined with main, where I could build them, with the older links file: 560 of 560 nearby tests, lint 0. Of 39 answers of my own on those four tools, 37 are marked as they should be; the other two are the fault below. Without #954, 17 are wrong, so the cards must not land before it.
- **Before `AUTHORING_CARDS` goes on:** the card for `exponentialLogBridge` now invites exponents below 0, and that tool marks 0 right for 5⁻³. Have the card keep the value at 1/10 or more, or mend the marking first.
- Not done by me: the tree `43c7d5b23dbb`, its ledger, the build and the bytes. Three of its pull requests I have not looked at.

## ANSWER-CHECK-10 (`c6c0364ecce2…`): TAKE

- My four points from part 9 are done. Of my 15 wrong hints that part 9 passed, 7 now go to the teacher. The other 8 are "checked", each with a line telling the teacher to read the hints, which I accept.
- Problems shown already factored go to the teacher. 348 of 1,729 checked: two packet questions now go to the teacher for their title, none is refused.
- 10 of 10 planted faults red, my three owed tests among them. Ledger 0, lint 0, 211 of 211 nearby tests.

## ANSWER-CHECK-9 (`946e4a7e7612…`, the polynomial workshop): TAKE

- **Both gaps from part 8 are closed**: five letters, and ^(0.5). None of my earlier wrong keys is checked.
- **I could not get a question checked whose words and tool are two problems.** Of 23 sentences of mine that should go to the teacher, 20 do. The other three have the right answer: "Factor (x + 3)(x + 4)" and a dividend already in factors, which give the answer away, and a stray "Add." after a subtraction.
- **Before anything loads it:**
  1. A wrong hint in plain words does not stop it: "The answer is x + 4", "The remainder equals 3", "The two numbers you need are 2 and 6". Only some wordings are read. Parts 1 to 8 are the same ("The answer is 7" beside √36), and I should have said so there. Read more of them, or have the teacher told that the hints were not checked.
  2. A sentence that shows the problem already factored should go to the teacher.
  3. `MODES[question.mode]` finds `constructor` and `toString`. Neither is checked, but it should look at its own names only.
- Lesson files: 350 of 1,729 checked (306 before); 44 new, none lost, none refused.
- 10 of 13 planted faults red. Green: the minus in `last.kind === 'minus'`, `isWrittenOut` in `held`, and a dividend shorter than its divisor. A test for each is owed with the next part.
- Ledger 0, lint 0, 209 of 209 nearby tests. The lane's full run is queued.

## ANSWER-CHECK-8, third cut (`a87985795e44…`): TAKE

- **What I asked for is done.** Every wrong key from my first two rounds is now refused or sent to the teacher, as is every key I altered in the lesson files. Of their 1,729 questions, 306 are checked and none is refused.
- **Two wrong keys still come out "checked". Close both, each with a test, before anything loads this:**
  1. Five letters at once: √(a²b⁴c⁴d⁴f²) = ab^2c^2d^2f. The first and the fifth letter always get the same sign when it tries numbers.
  2. A power written as a decimal: ((x − 100)²(x − 101)²)^(0.5) = x^2-201x+10100. The new rule for signs knows ^(1/2) and √, not ^(0.5).
- 7 of my 8 faults are red. Green: the new sign rule not knowing ^(1/2). A test for gap 2 can cover both.
- Ledger 0, lint 0; 201 of 201 nearby tests. The other fourteen files are unchanged. The lane's full run is going.

## ANSWER-CHECK-8, second cut (`73895623595f…`): replaced

- **Better:** none of my earlier wrong keys comes out "checked" any more. Of the keys I altered in the newly checked questions of our lesson files, none does either. In those files 308 of 1,729 questions are checked and none is refused.
- **Owed 1, a wrong key that is "checked":** with x said to be positive, √((3x − 1)²) = 3x-1, and the same for 5x − 1, 100x − 1 and x − 1/4. With x any real number, √((9x² − 1)²) = 9x^2-1. The smallest number it tries is about 0.35, and these change sign nearer to zero. It needs numbers far nearer.
- **Owed 2:** (−8)^(2/6) = -2 is "checked". That power has two readings, so it should go to the teacher.
- **Owed 3:** a box's `answerFormat` and `placeholder` can ask for something else ("as a power of 6", "the negative root") and are not read. Neither is a question's title.
- **Owed 4:** a test for the limit on how far its numbers go. With it out, every test stays green. My other seven faults are red.
- **For the lane to decide:** 2|x| written as |2x|, |-x| for |x|, and 1.50 for 3/2 count as finished.
- All fifteen on main: ledger 0, lint 0; 201 of 201 nearby tests. The lane's build and full run are still to come.

## ANSWER-CHECK-8 (`eb87ea63ee36…`), first cut: replaced

- **On our lesson files it is right.** 122 more questions are checked than with part 7. I read all 122 and found no wrong key. None of the others changes.
- **Wrong keys I wrote that come out "checked":**
  1. Large and small numbers: 3^20 = 3486784402 (it is …401), 2^30 = 1073741825, 10^(-10) = 1/100000000000, and 7.0000000001 for 7.
  2. √((x + 400)²) = x+400, with x any real number. No number it tries is that far below zero.
  3. "Assume x is negative and y is positive": √(x²y²) = xy. It takes both as positive.
  4. `3\frac{1}{2} =` with the key 3/2. It reads a mixed number as a product, and so refuses the right key `3\frac{1}{2}` for 7/2.
- **Work not done that comes out "checked":** 1/2 + 1/3 = 1/2+1/3, x/2 + x/3 = x/3+x/2, 2(−3) = 2(-3), 17 ÷ 5 = 17/5 when the remainder is asked for, x² + 4x − 5 = x^2+4x-5 when vertex form is asked for, and 12 = 12 when the prime factorization is.
- **Right keys it refuses:** √(x²) = -x for x < 0, and "Conjugate: 2 + √3 =" with 2-√3.
- **Tests owed:** one for each group above. Two of my eight faults stay green: comparing at one place where it needs four, and passing a choice that it cannot read.
- 197 of 197 nearby tests, lint 0, ledger 0 from main. The lane's full run is still to come.

## PRECALCULUS-F2-UNIT-CIRCLE-FIXES (`d5f767485681…`): TAKE for the marking

- **Marks:** every turn of up to three circles, in both units, with every choice of labels: the 1,146 questions read before and after get the same marks. Six are newly refused, the quarter turns with `quarters` labels, as the lane says.
- **Import:** a quarter turn with no labels chosen is stored without any, reads as `none`, and is issued as `none`.
- The test I asked for is in. 4 of 4 faults red; 27 of 27 tests; lint 0. I built it on my own copy of the stack: its code and test files are the lane's exactly. I left the docs out, so I did not check the ledger or the tree.

## ROW-533-534, second cut (`52bb841b56bb…`): TAKE

- **Typed again, with real Shift presses:** my first answers and 346 new ones, with spaces scattered through sums, roots, points and unfinished brackets. Of 654 the grader could mark, 187 go from wrong to right and 2 from right to wrong.
- **Those 2 are one case:** an absolute value in a set, after a space, `{1, |x+1|}`. Without the space it is wrong on main too. No answer in the question files is a set with an absolute value, so nothing is owed.
- All four things owed below are done. The lane's browser check passes, 940 of 940 nearby tests, ledger 0, lint 0. 5 of 5 new faults red.

## ROW-533-534 (`55b685d7d8e8…`, typing a set), first cut: TAKE WITH CHANGES, replaced

- **How I tried it:** 328 answers typed into the real box, on main and with the patch, and what each box held marked by the shared grader (20 were only compared). 75 go from wrong to right, 5 from right to wrong.
- **Owed 1:** `{3, 2(x +1)}`, typed in full, is right on main and wrong with the patch: the braces close inside the bracket. `{1, (x + 1)}` breaks the same way.
- **Owed 2:** the other four leave a bracket with a space and never type `)`: `(1,2 ,(3,4`; the same with a space after the comma; `{(1,2 ,(3,4 }`; and `(-3,1 U (2,5` in a box for any expression. Interval boxes are not touched. Keep these right, or tell the owner they change.
- **Owed 3:** `tests/platform/mixedNumberTyping.test.mjs` is red with the patch and green on main. It looks for the old line.
- **Owed 4:** a test for a mixed number in a list. With `listItemBefore` left out, its unit tests and its browser check stay green. My other three faults are red.
- Its browser check passes, and fails 11 lines on main's box. Ledger 0, lint 0; 939 of 940 nearby tests.

## The fourteen built-in AI patches, cut again on main `6cfea1a5890e`: TAKE, switches off

- In order: PROVIDER-MOVE `17da6b165b81…`, LESSON-LINKS `f8da5991f86c…`, INSTRUCTION-ALARMS `3cb53d5aba29…`, TEST-NETWORK-GUARD `70f96d8e281f…`, AUTHORING-CARDS `b67962bd49e9…`, CARDS-CORRECTIONS `a5af846d345d…`, ANSWER-CHECK `97d5c7d44137…`, ANSWER-CHECK-2 `9134298edc59…`, CARDS-PREDICT `b7b8c279a2f3…`, ANSWER-CHECK-3 `f255823de046…`, -4 `dc3352d3ea77…`, -5 `c2ec15b00235…`, -6 `8f3d38ba48b2…`, -7 `e7fdb9e60646…`.
- I built all fourteen. Every tree is the one the lane names, and the ledger exits 0 after each. Lint 0; 982 nearby tests, 0 fail.
- **Outside the ledger, eleven change the same lines as the files I made final.** The other three differ as the lane says: LESSON-LINKS puts its one blocker into main's new rule for the review of an existing lesson, and `solveLiteral`, which main now marks, leaves the list of actions marked wrongly.
- The new rule lets an old problem stand only where it has a rule for it. It has none for links, and the link check leaves out links the lesson already had, so a new link still holds the save. Two faults of mine are red: the blocker left out, and `solveLiteral` listed again.
- `analyzeData` and `predictFromModel` are still marked wrongly, so `AUTHORING_CARDS` stays off.

## Tool-sample 14b, and #954 (`becf86958ff5…`; `9c3e72f1a798…`): TAKE

- **What went wrong:** 14 moves the example out of the empty box. A contrast scene waited for it there, so both forced-colours jobs of #954 went red, and `figureDescriptions.mjs` would have been next. I passed 14 on the platform and emulator suites, and ran no browser check that reads a placeholder.
- **Both ways give tree `e4f8b7afb528`:** 14b then 15, or the add-on on #954. Four test files differ from 14, and no program file.
- **Run on it:** forced colours and accessibility for `assignment-tools`, `figureDescriptions.mjs`, and `day1SystemsJourney.mjs`, which also reads placeholders. All pass. Ledger 0, lint 0.
- **The contrast scene is still a real check.** With the hint's contrast fix taken out it goes red on desktop and phone.
- **The figure check:** an example back in the box is red, and so is a line pushed past the edge. **Owed:** the whole line hidden stays green, because it then measures 0 by 0. One more assertion, that the line has a width, catches it and passes on the real page.
- **Not run by me:** the other browser jobs of #954.

## TEST-QUESTIONS-APART-2, -3 and -4: TAKE, second and third cuts

- Each applies and gives its stated tree. I read every line of the program code and the rules.
- **Suites on the last tree:** My Path 50 of 50, callable isolation 5 of 5, all rules files 453 of 453, 1,589 nearby unit tests, 0 fail. Ledger from main 0, lint 0. 7 of 7 faults of mine red.
- **Owed, and done:** one thing, found with a test of my own on the real functions. That test now gives the right result in each of its three cases. On the second cut: My Path 53 of 53, isolation 5 of 5, lint 0, and 3 of 3 new faults red. The third cut has the same code, line for line; its ledger is 0 after each patch from #957, lint 0.

## PRECALCULUS-F-UNIT-CIRCLE (`4a36f4319b94…`): TAKE, for the marking

- **Against a table of my own,** worked out from the special triangles: all 52 sets of angles a question can ask for agree, and each single mistake in a set is wrong. All 83,520 pairs of an angle asked and a turn made agree, in degrees and radians, with whole turns counted and not.
- Empty, oversized and badly formed work is refused or wrong, never right. A blank uses no try. The issued question holds no angle and no condition. With the switch off there is no grader.
- Its tests: 27 of 27.
- **Owed:** 7 of 8 faults of mine red. The green one put the missed angle's place into the label of a part sent back. The patch does not do that; a test should hold it.
- **How I ran it:** code and tests on its whole chain, built without the ledger pages, so not the stated tree. The full suite, off build and browser checks are the lane's.

## Row 522: `f049628af943…`

- Its own browser journey: 102 pass, 0 fail. With only the Step Algebra half of the fault put back, it goes red on the laptop and the phone.
- The withdrawn patch's unit test passes on it, 4 of 4, and 2 of the 4 are red on main. Its browser checks repeat ones already here. Together on main `dc8f618d2`: tree `4da9ccc50be4`.

## COUNT-LATE-ARRIVALS (`ca0889ce5fe6…`): TAKE

- I ran the real script against an emulator database, in pages of 300 and of 3. The counts were the ones I had worked out, it printed no name, id or title, and the database was identical afterwards.
- It refuses a missing or mismatched project, `--execute` and a bad page size. 9 of 9 tests, ledger 0, lint 0.

## TEST-QUESTIONS-APART (`e7dbce99d0fd…`, tree `3edf62d08a7a`): TAKE

- **The mark it reads is there:** all 45 secure Test questions in the repository say `test`, in the file and as stored; all 3,337 practice questions say `practice`. So no practice question is lost.
- **Every reader is covered:** practice (start, release check, next question), the coverage index, live games (choosing, showing, a dry run, progress, an answer) and the teacher's simulator. Students cannot read the bank; the rules let a teacher alone. A Test, its Retest and its Corrections read by id and do not pass this check.
- 7 of 7 faults of mine red. My Path suite 36 of 36 with WHOLE-SKILL-IS-READ on it. Ledger 0, lint 0.
- **To know:** it knows a Test question only by that mark. A new Test question stored without it would be practice. Whoever imports the new numbers should check the mark first.
- **To know:** a skill's stored coverage changes only when the coverage index is rebuilt.

## WHOLE-SKILL-IS-READ (`45d95535e1ae…`, tree `c4585ae9f109`): TAKE, once a full run holds it

- **The fault is real, and as wide as the lane says.** With the whole bundled bank stored, I started practice on every skill, for the course and for each exam with at least five families: 930 starts. On main's window of 40, 322 are refused: 72 for the course (28 in Grade 6, 22 in 7, 22 in 8) and 250 for an exam.
- **After it, none of the 930 is refused,** and each gives a question of that skill, written for the course or for that exam.
- **It costs no time I can see:** a start takes 106 ms where it took 104, and 276 where it took 256 for an exam, on the emulator. It reads up to 102 questions where it read 40.
- My Path suite 36 of 36. Ledger 0, lint 0.
- **Not known:** what the live bank holds. Nobody has read it.

## CORRECTIONS-ON-HOLD, second cut (`e83572956a59…`, tree `235bc614e1cc`): TAKE, once a full run holds it

- Both faults are mended and no test is touched: the line two tests read is as it was, and a student of another district is refused before any more is read. I had not run that isolation suite on the first cut. It is 5 of 5 now.
- **The lane's question, the Test review:** a student who never began has nothing to review, whoever closes the Test. A question goes into a session only when the student opens one.
- 275 of 275 in the 25 emulator files on Tests, exams and Corrections; 14,561 unit tests, 0 fail. 3 of 3 faults of mine red. Ledger 0 from main, lint 0.
- A closed home window, a missing plan or a finished correction now answers before the hold does. No question is shown by that.

## CORRECTIONS-ON-HOLD (`abad7c4cc585…`, on SECURE-TEST-ON-HOLD, tree `85ec784ce673`): my TAKE is taken back; replaced by the cut above

- **The full run was not clean:** 22,344 tests, 2 fail, on the combined tree `b065865a95b6`. I ran both files again: 17 of 17 on main, 15 of 17 with this patch alone. `testCycleSkillNames` and `testsAndExamsAssignedTestCycle` read the words of one line in `functions/testCycleFunctions.js`, and the patch rewrites that line. What the patch does is not at fault.
- **I missed it.** I ran the emulator files on Tests, but not every unit test that reads the file it changes. The rest of this section is about what it does, and stands.
- No other patch in that run failed a test. The lane will run them all again with the new cut, and none is final until then.
- While a Test is on hold, a student who never began it gets no Corrections question, a question already open included. A student who began goes on as before.
- "Began" is read from the start time that only the student's own start writes, on the server, or from an answer on the Test. A device cannot claim it.
- 254 of 254 in the 23 emulator files on Tests, exams and Corrections. Ledger 0, lint 0. 7 of 8 faults of mine red. The eighth takes out a shortcut only: the search after it finds the same session.
- **To know:** a student who never began and already has such a question on the screen can still send an answer to it. The lane says so too.
- **For the owner:** Corrections go on for students who did take the Test. This patch does not change that.
- **Not run:** the full suite, by the lane or by me.

## The built-in AI patches on the new main

All 14 trees are the ones the lane names, the last one `208d7f2d8461`. For each of the ten new cuts I compared every added and removed line with the cut named on this page: outside the ledger's lists, nothing differs. Ledger 0, lint 0, the 129 tests they add or change pass. SECURE-TEST-ON-HOLD and ODD-ROOT-POWERS apply on top.

## PLANE-SPACE-6 and 7, cut again

- **What I missed:** the earlier cuts of 6 carried old copies of the lane's own patches and its page. I passed them without saying so. The lane found it.
- Now 6 (`66a7e73b4ef2…`, tree `08a95d83a6`) is the five files of the tool and two ledger files, each the same as before. 7 (`9e6c64590247…`) has the same lines as before; its tree is `97b522f080`, on 6 and the content lane's lesson patch.
- The verdict on the marking stands for both, once the full run is clean.
- **Cut once more:** 6 is `1cba3a22311e…` (tree `c57f11428e`) and 7 is `47aaae9acdef…` (tree `952a52b0df`). The only difference in the result is one new test file: the teacher's note is never on a student's screen. 102 of 102 Plane Space tests pass. The verdict stands.

## ODD-ROOT-POWERS (`e774ac45d8c0…`, on main `c9734b4b6bbe`, tree `3ecf2e515adf`): TAKE, final

- **700 random equations with a power p/q, against my own solving.** With an odd root, all 465 right answers are now right; 320 were wrong. 320 answers that were wrongly taken, or half an answer taken as the whole, are now refused. With an even root nothing changes. No wrong answer is taken.
- **On the balance:** 320 right values that were wrong are now right. 1,378 wrong values: none taken.
- **616 inequalities:** 552 were judged right before, all 616 are now. 2,464 wrong ones: none taken.
- **Formulas, the claim the lane asked me to break:** I could not. Of 2,922 false answers none is taken. 89 answers become right: 81 are true everywhere, and 8 are true wherever they have a value.
- 7 of 7 faults of mine red. 3,234 nearby tests, 0 fail. Ledger 0, lint 0, build 0, a student's Home 686.0 KB. It also applies on the tool-sample set, STEP-CREDIT, DOL-QUIZ with AUDIT, and ANSWER-CHECK-7.
- **What a release does:** nothing stored is marked again. No question in the repository is marked differently.
- **Still open, not from this patch:** by the lane's reading of the code, a student cannot finish such a question on the screen, because no tool undoes a power written as a fraction. The lane would have the check before publishing say "write it as a root". I agree. Neither of us opened a browser.

## Tool-sample 13 and 14, second cuts (trees `987e89948439` and `5a3c56104809`; 15 on top gives `67803533c5dc`): TAKE, once the full run is clean

- **13:** a data question without a model name stops a new assignment, and a question being added or changed. Any other saved question only warns, so a repair to one question is no longer refused for another.
- The lane asks whether any change should ask for the name on an assignment that is not live, even a change of weight. Yes: nobody has worked on it yet, and the message says what to add.
- **14:** the older test still counts 3, and now also checks that the domain box is described by its example and its reason.
- The 25 test files the set changes pass, one of them on the emulator. 6 of 6 faults of mine in 13 red. 1,829 committed questions import the same. Ledger 0, lint 0, build 0, a student's Home 689.1 KB.

## Blank-submit lane's patches on the new main (`c9734b4b6bbe`)

- **DOL-QUIZ, then AUDIT:** trees `88160d470f66` and `07540531fa9e`, as the lane says. Ledger 0 for each on its own base, lint 0, 2,650 nearby tests, 0 fail. If the two go in one pull request, the ledger needs its records written again: against main the pair exits 1.
- **STEP-CREDIT-FOR-PROGRESS:** the same file, tree `e192ce39cde8`. Every product file and test it leaves behind is byte for byte the one I audited. Ledger 0, lint 0. It still waits for the owner's yes.
- **REOPENED-WARM-UP:** tree `b1cecbe7e645`, ledger 0, lint 0. 4,565 nearby tests, 0 fail. On the emulator, 112 of 112 signed in and 128 of 128 in the other files that send answers. 11 of 11 faults of mine red. It needs a Functions deploy.
- **REOPENED-WARM-UP, second cut** (tree `c7e30f6340f0`): the change asked for, and nothing else. Ledger 0, lint 0, 4,566 nearby tests, 0 fail, 113 of 113 signed in on the emulator, 13 of 13 faults of mine red.
- **ANSWERS-AFTER-SOLUTIONS and LATE-ARRIVALS, second cuts** (trees `ed97497d55f2`, `b3329e6730be`): each does what it was cut for, in my own cases with signed-in students and a teacher on the emulator. No mark was gained by a false time, a claimed mark or a repeated decision. Ledger 0 and lint 0 on each. On both together: 2,328 nearby tests, 0 fail; 129 of 129 signed in on the emulator; build 0; a student's Home 686.4 KB, a teacher's 798.0 KB; 18 of 18 faults of mine red. One change is owed on each, sent by message. Both need a Functions deploy before the site. I did not look at the teacher's new panel in a browser.
- **The third cuts** (trees `2ca225e82a8a`, `d07ecf87a1e6`): I read what changed, and ran my cases again with new ones that try to gain a try. None did: the limit of three held whatever numbers a device sent. Ledger 0 and lint 0 on each; 131 of 131 signed in on the emulator; 6,816 nearby tests, 0 fail. 9 of 12 faults of mine red. Two of the others change nothing that can happen; the third is a test I asked for, and the code is right. The new query is three equalities, and no index setting excludes those fields, so the automatic indexes serve it. That is my reading: the emulator does not enforce indexes.
- **LATE-ARRIVALS, fourth cut** (tree `375b95f5f36c`): the test I asked for, true words for a declined new version, and tries counted by distinct number. My own cases give the same results as before. 133 of 133 signed in, mine included; lint 0; ledger 0 as its own pull request. In one pull request with the two before it, the ledger exits 1.
- **Not run by me:** the full suite, which the lane is running with all of them together.

## The tool-sample set on the new main (`c9734b4b6bbe`)

In order: 7, 9, 1, 3, 4b, 2, 6, then 10 to 15. All 13 trees are the ones the lane names, the last one `adfa0669dcec`. Ledger 0, lint 0.

- 9, 2 and 6 are new cuts. Apart from the ledger, no line they add or take away differs from the cuts I took.
- Main brought other marking changes, so I ran every set of mine again, main and 7 against all 13. The numbers are the same as before: 352 lost, all f(|x|) > … turned round, and no wrong answer gained. The 208 committed keys lose nothing, and 1,829 questions import the same.
- What is owed on 13 and 14 is still owed.

## ANSWER-CHECK-7, second cut (`b09e8cd31b83…`, after ANSWER-CHECK-6, tree `7796ee6ef03b`): TAKE, once its full run is clean

- **The power form in the step solver:** all 1,333 of my questions now go to a person, with a reason that is true. None is refused.
- **An equation with no solution:** "√(x + 1) = 3" goes to a person, and "√(x + 1) = −3" passes.
- My 9,000 equations are all solved right. 9,000 wrong answers and 9,000 prompts that do not match: none is checked. 53 right answers worded my way: none is refused.
- Of 59 wrong hints of mine, 16 still pass, where 29 did. A screen that shows "checked" must keep saying that a person reads the hints.
- 179 of 179 lesson tests pass, ledger 0, lint 0. **Not run by me:** the full suite, which the lane is running.

## PRECALCULUS-E3-ENDINGS (`b4b601e85956…`): TAKE, for the marking

- 14 ways to say that n is any integer and 36 that say something else, each in 11 spellings (a full stop, brackets, capitals) after 7 lists. 665 answers change, all from "not read" to the mark the list gets alone. None of the 36 is dropped.
- "n is a whole number" stays unread. I agree: whole numbers start at 0.
- Very long entries are answered at once.
- **How I ran it:** its code and tests on PRECALCULUS-E2, where the file is the one it was cut from, not on the whole of GEOMETRY-A8. 7 of 7 tests pass. The full suite and the off build are the lane's numbers.

## SECURE-TEST-ON-HOLD on the new main

The same file, `cb92e691ea4c…`, applies on `c9734b4b6bbe` (tree `a87e199bc644`). The verdict stands. I did not run its tests again.

**Raised, not from this patch:** `tests/integration/liveChallengeLifecycle.test.mjs`, run alone on the emulator, fails 6 of 10: "needs at least 3 usable questions". It does the same on main `2e9ff54b9` and on an older tree. I have not found out why, or whether it passes when all the integration files run together, as CI runs them.

## Tool-sample 10 to 15, in order on the landing set, 2 and 6

One ledger record had to be merged by hand after 2 and 6, so my trees differ from the lane's in that record. The product files I compared are the lane's, byte for byte.

- **Every committed lesson, imported before and after all six:** 67 files, 1,829 questions, all the same. None is newly refused, and 13 stops none.
- **11, exact forms:** 12,000 pieces of work in the complex plane and exponential tools, some with broken or very long entries. 4,291 turn right, and each is the key when I work it out myself. No right one is lost. The device and the server agree on all. 2³ typed for 8 is still wrong.
- **15, inverses:** 15,704 right rules in six families, all taken, where 9,270 were before. 14,941 wrong ones, none taken. √(x²) typed x is still wrong.
- **10, 12:** I read each line and planted faults in it. The import is always on and touches no stored question.
- 18 of 18 faults of mine across the six turn their tests red. Ledger 0 against main, lint 0, build 0, a student's Home 689.2 KB.
- **4,881 nearby tests, one real failure:** `tests/platform/lmrBoardWording.test.mjs`, from 14.

**Owed on 13.** Pre-Flight also runs when a teacher repairs or swaps a question in a saved assignment, or reuses one. I saved an assignment whose second question asks for a model and names none. Before 13 it passes; after it, the whole assignment fails, whichever question the teacher meant to repair. From the code, the repair of an assignment that students have started takes only changes to how an answer is typed, so the teacher could not add the name there either. Keep the stop for a new assignment and for the question being changed. For the rest, warn.

**Owed on 14.** The test counts three fields described by `reasonId` alone, and the domain field is now described by its example and the reason together. The screen is right. The test should ask for that, not for less.

**Not run by me:** the full suite and the emulator, which the lane is running, and the screens of 14 in a browser.

## Tool-sample 9, seventh cut (`6af33460aad5…`, on #932, tree `f1ba986b7cc7`) and 4b, sixth cut (`ed812357b79c…`): TAKE, once the full run is clean

Run on 9 alone against #932, and on the landing set (main `2e9ff54b9`, #937, #932, 7, 9, 1, 3, 4b; tree `33b1f852551a`) against main with #937 and #932. The numbers are the same on both.

- **Every key typed back as itself or turned round,** 539,136 checks in 25 modes: no wrong answer gained. 352 right ones are lost, down from 549. All 352 are f(|x|) > … turned round, which is not owed. All the kinds in the sixth cut's table are right again.
- **The 208 keys with a function's value in this repository:** 2,607 checks, 0 lost.
- **Wrong answers:** of 1,601 random wrong pairs that count as the same today, 431 are left. f(x)² typed x·f(x) is refused now. f(2)² typed 2f(2) is refused, but P(2)² typed 2P(2) is still taken, as it is today.
- **A new set, on the landing set only:** two or three function values together among other letters. 19,014 right forms, 0 lost; 11,028 wrong ones, 0 taken. A sum of twelve values is right in either order.
- 7 of 7 faults of mine in the new code turn its tests red. 3,095 tests of answer reading and nearby pass.
- The landing set: ledger 0 against main, lint 0, build 0, a student's Home 689.0 KB of 693.0.

**Not run by me:** the full suite and the emulator, which the lane is running.

## Tool-sample 9, sixth cut (`82bc8254202c…`, on #932, tree `815e562c277b`): TAKE WITH CHANGES

- **Both things owed on the fifth cut are paid:** 2f(2) is wrong again for f(2)², and f(½) = x/2 − 3/2 is right again. All my earlier sets: 0 right answers lost, 0 wrong ones gained.
- **What it is worth:** 1,650 random pairs that #932 calls the same. 1,601 are not, and with 9 all but 402 of those are refused. No right one is lost.
- **A new set of mine:** 24 kinds of function value beside 18 other parts in 16 shapes, in every gradingMode, 539,136 checks. No wrong answer is gained. 549 right ones are lost:

| gradingMode | Key | Typed, right today, wrong with 9 |
|---|---|---|
| equivalentExpression | f(x/2) + eˣ | the same, letter for letter |
| equivalentExpression | the absolute value of f(x/2) − 3 | the same, letter for letter |
| simplestRadicalForm | √(f(2) + 3) | √(3 + f(2)) |
| simplestRadicalForm | (f(2) − 3)/h | (−3 + f(2))/h |

- **The rest of the 549** is one kind, f(|x|) > x typed x < f(|x|). It is not owed: today the same turn of f(x) > x is refused already.
- **How far it reaches:** I found 208 keys with a function's value in this repository, and none loses an answer in 2,607 checks. The risk is in keys that teachers or the AI write.
- **A change that keeps the rows above** is with the lane. In a scratch copy it leaves 435 wrong pairs right instead of 402, and all 500 tests of answer reading pass.
- **With #937, 7, 1, 3 and 4b** (tree `99e6e94ff6e0`): my earlier sets and the 208 keys lose nothing, and the ledger is 0 against main.
- 500 of 500 tests of answer reading pass, lint 0. **Not run by me:** the full suite, which the lane is running, and the build.

## Tool-sample 9, fourth cut (`0cabcab01abc…`) and fifth cut (`1a978ffef477…`, on #932, tree `c33feb20c84b`): TAKE WITH CHANGES

The fifth cut came while I wrote up the fourth. It changes one line, for piecewise rules typed without spaces after the line break. That is right, and the rest below was run again on it with the same results.

- **The fault of the third cut is gone.** My 2,038 pairs of equations with a function on the left: 0 right answers lost, 0 wrong ones gained. The 1,350 pairs of function values beside other factors: the same.
- **A wrong answer the third cut refused is right again:** the key f(2)², typed 2f(2). So are f(2)³ typed 4f(2), and the same with g. #932 alone takes them too, so nothing is worse than without 9. The note in the code says that this cannot happen.
- **A right answer is still lost:** the key f(½) = (x − 3)/2, typed x/2 − 3/2. The code takes the letters of `\frac` for a variable.
- **Both have a small fix.** I tried them in a scratch copy: neither wrong answer passes, no right answer is lost in any of my sets, and 500 of 500 tests of answer reading pass.
- **Not new, raised only:** xf(x) is right for the key f(x)², with 9 and without it. A fix I tried for it lost 12 right answers.
- Lint 0. **Not run by me:** the full suite, which the lane is running, the build and the ledger against main.

## Tool-sample 9, third cut (`a3bcf17f8c62…`, on #932, tree `fbefe359edbc`) and 4b, second cut (`c2d530cdaaaa…`, tree `f9b957ec9077`): DO NOT TAKE (first marked TAKE)

**Correction.** The lane found this fault after my TAKE, and withdrew both. I have reproduced it.

- **The fault:** the key is f⁻¹(x) = (x − 3)/2. Typed as f⁻¹(x) = x/2 − 3/2, or with the raised ⁻¹ sign, it is right on #932 and wrong once 9 is added, in all four settings I tried.
- **How far it goes:** 2,038 pairs of equations, with 25 kinds of left side. 108 right answers turn wrong, all where the left side is a plain inverse, such as f⁻¹(x), g⁻¹(x) or h⁻¹(t). The other kinds lose none, and no wrong answer turns right.
- **What I missed:** I had tried f⁻¹(x) inside expressions, and equations such as f(x) = …, but never an inverse as the left side of an equation.
- **#937 with #932, and 7 on them,** lose none of the same pairs. Their verdicts stand.

What follows is the audit as first written.

**Changed after the lane's full run:** both fail the first-load check, which I had not run on them. I measured it since: #932 alone is 692.9 KB for a student's Home, with 9 it is 693.5, and with 1, 3 and 4b as well 695.7. The limit is 693.0. Main `e9327740c` itself is at 692.1, so all the waiting patches share 0.9 KB, and one that passes alone can fail behind another. #937 makes the room, and the two files are unchanged. I put main `2e9ff54b9`, #937 (`ffc255cdf`), #932 and then 7, 9, 1, 3 and 4b together: all five apply, tree `db2a833c39ba`. Home is 686.1 KB before them, 686.8 with 7 and 9, 689.0 with all five. The marking is the same there as on the tree I audited: 1,350 pairs with function values lose and gain nothing, and my other probes give the same lines. Ledger 0 from main, lint 0. **#937 is still open, and I have not audited it.** The lane reports no failed test for 9 (22,165 platform, 699 emulator).

- **What was owed is paid.** I put 10 kinds of function value beside 15 other factors, in 9 arrangements: 1,350 pairs. The second cut turned 112 right answers wrong. The third turns none, and neither does 4b on top of it.
- My first set still holds: 29 wrong answers are refused, and no wrong answer becomes right.
- 5 of 5 faults red on 9. 4b is the same change as before, line for line, on the new 9. Ledger 0 and lint 0 on both.
- **Not run:** the full suite, the emulator and the build, on either.

## GEOMETRY-B3-AUDIT-FIXES (`09db71c6c847…`, on GEOMETRY-A7, tree `e5f112cc9ec4`): TAKE, the grading half

- What I raised is fixed: a line keeps the number the student sees beside it, with empty lines above it too.
- 1,500 random written proofs, many with empty lines, and 3,000 of the other kinds of proof question: no verdict, score or part changes from GEOMETRY-A7. Every numbered line has the right number.
- 5 of 5 faults red, 40 of 40 tests, ledger 0 against main, lint 0. The screen, the keyboard and the words are audit eight's.

## ANSWER-CHECK-5 (`5f292d839bd7…`, after ANSWER-CHECK-4, tree `b75825f696d8`): TAKE, final

- **The worked example is closed.** All eight that hid a wrong answer from ANSWER-CHECK-4 now go to a person. An example must open with a whole problem, and that problem is solved too.
- **What is left is narrow:** an example that solves its own problem rightly, then gives the same value as this question's answer ("Solve 3x = 15. x = 5. Yours is the same: x = 5"). A teacher who reads the example sees it.
- "x must be 5" and "x = 2 or 5" are now found. "You get 5", "5 = x" and "No value of x works" are not, so the screen has to say that the hints still need reading. The lane has agreed to that.
- 7 of 7 faults of mine are red, 166 of 166 related tests pass, ledger 0 against main, lint 0. **Not run:** the full suite, the build, and the lane's count of 126 in 1,826.

## PLANE-SPACE-5, 6 and 7, cut once more (`6d081171ab62…`, `1cb4d9daacbb…`, `6555d45b1f9d…`): the verdict stands

- The lane's full run of patch 5 failed one test: a constant that ships off had no row in the list of switches. I got the same failure on the old tree (`ba7b2c2135`), and it is gone on the new one (`e43b3cb7b3`).
- The new patch 5 differs from the old by one line in one document. Patches 6 and 7 carry the same changes as before; only their place in the chain moved. All seven patches applied from the lane's branch give the trees it states.
- I missed this one: I had not run that test on patch 5.
- 113 of 113 Plane Space and switch-list tests pass on the last tree, and the ledger is 0 for 5, 6 and 7, each against the patch before it. **Still owed, by the lane:** a clean full run of 5, 6 and 7. Until then, do not use the older files.

## PRECALCULUS-E2-AUDIT-FIXES (`6095c64cbea3…`, on GEOMETRY-B3, tree `2ee79ff58285`): TAKE, the marking half

- **√(x²) is no longer x.** 9,513 pairs of my own with roots of letters, each checked above and below zero: the verdict agrees with my evaluator on every one. GEOMETRY-B3's tree marked 196 of them right that are wrong. |x| is read now, and is right.
- Roots of trig, of logs and of sums (√(cos²x) against cos x, √((x − 1)²) against x − 1) are "not read", as before. No try is used.
- **60,000 random pairs of the older kinds:** none that differs is marked right, none that is equal is marked wrong. For 228, such as 0 against e^(ln 0), one side never has a value; the box marks them right, as it did before. Raised only.
- **Words after a list:** 40 endings that change the list, such as "for n = 1" or "n is a positive integer": none is right, all are "not read".
- **Raised, not owed:** a few harmless endings are "not read" too: "where n is an integer." with a full stop, "(n is an integer)", "n is a whole number", "Integer" with a capital. No try is used. The full stop is the likely one.
- **Printed keys:** 1,110 "put in order" keys, every line numbered and every key marked right (before: 426 with gaps, 136 marked wrong). The other 8,337 keys and figures are as before. A dilation by 1/3 prints 1/3.
- **Server:** 18 kinds of response, through the lesson's grader and the Path's, switch on and off: the same as before the patch. **Switch off:** 0 of 783 built files differ when both builds carry the same time and commit stamp.
- **15 of 15 faults red**, 122 of 122 related tests, ledger 0 from main, lint 0. **Not run by me:** the full suite, a browser, the emulator. The screens and the keys on the pads are audit eight's.