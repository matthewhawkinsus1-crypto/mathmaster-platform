# Audit two: verdicts

Audit lane for the lanes lead. Newest first. Every number is this lane's own unless it says otherwise. No product code is written here.

| Patch | Verdict |
| --- | --- |
| **On main `39c9edb0c258` with `slice-patches/fractions-as-typed/` 01 to 03** (tree `615c71011d1e`)**:** track 16, branch `claude/lane-answer-checker-survey` at `dd80e0c8788e`**:** unworked answers 02b, new sum `68b1040e7ab6…`, tree `aa31613c1ecf`; the other eight I confirmed keep their sums, end of 08 `974c0b1a035e`, of the answer forms `e8899d5488cc` | **CONFIRMED: TAKE,** as before. The one new hunk edits a browser check of main, and it is not loosened. Replaces `2162a83e64f4` |
| **On main `06614a7ee2e2`, after files 01 to 15 of `slice-patches/hints-join/`:** track 15, branch `claude/lane-t15-hints-algebra-2` at `46c01c10f`, both off**:** `16-TOOL-HINT` `a381b5fb0552…` and `17-RESULT-IN-VIEW-AFTER-TOOL-HINT` `0dd83d715d5a…`, unchanged, end tree `ee900e707cdf` | **CONFIRMED: TAKE once the owner says yes.** My condition on the runs is met, by the lane's counts |
| **On main `666581f983f9` with `slice-patches/fractions-as-typed/` 01 and 02** (tree `de8da716f5e6`)**:** track 16, branch `claude/lane-answer-checker-survey` at `dda9dcecd9a8`**:** unworked answers 00 `16c39871bc7b…`, tree `1a9f1616f25d`; 01 `e975fa978d28…`, `ec8b0bd203be`; 01b `fd0d901efe65…`, `56672ab28725`; 02 `872feb595449…`, `af248f9fa474`; 02b `2162a83e64f4…`, `c01cd8e3bac7`; 07 `2f6316134656…`, `5eac3938fa3d`; answer forms, off, 01 `3d14e9572cb6…`, `b0e4a896359b`; 02 `5e2d9710a9e3…`, `d79ddf1749c5`; 03 `6ffc0ad4b498…`, `5b3dfd71b773` | **CONFIRMED: TAKE, all nine,** once the lane's whole suite and browser jobs are green. My changes are in. 02b also waits for the owner's yes to its two sentences, and the answer forms for his yes to the forms. Replaces the two rows below |
| **On main `666581f983f9`** (tree `0d5191cb13bc`)**:** track 16, survey lane, branch `claude/lane-answer-checker-survey` at `0b56c7f454`, `slice-patches/unworked-answers/`, no switch**:** 00 `16c39871bc7b…`, tree `7b5b25cff620`; 01 `331ce6467416…`, `56c8a06f2545`; 01b `fd0d901efe65…`, `a1b6b35b54cb`; 02 `1e74e18a5117…`, `0d88b85d3bad`; 02b `1208a725ad79…`, `482c7fed8712`; 07 `be7438c680cf…`, `4e15afac1dde` | **00, 01 with 01b, and 07: TAKE,** once the lane's whole suite and browser jobs are green. **02: TAKE WITH ONE CHANGE. 02b: TAKE WITH ONE CHANGE,** then once the owner says yes to its two sentences. Replaces every earlier word on 00 to 02 |
| **The same, after 00 to 08** (tree `db35410ca8f9`)**:** answer forms, switch `OTHER_WRITTEN_FORMS`, off, the files ending `on-main-4c57c407`**:** 01 `a914b295378c…`, tree `3c389550691e`; 02 `5e2d9710a9e3…`, `40096ed3ccab`; 03 `6ffc0ad4b498…`, `5fc53826b4b0` | **01: TAKE WITH ONE CHANGE;** off, the site was not main's byte for byte. **02 and 03: CONFIRMED,** records only. All once the owner says yes to the forms |
| **Track 16's list, first half,** counts on `docs/handoffs/lanes/answer-checker-survey-track16.md`, sampled by hand (no patch) | **Not ready for the owner as "224".** At least 18 are not faults. The detail is with the lead |
| **On main `4c57c407a3e5`, after files 01 to 15 of `slice-patches/hints-join/`:** track 15, Algebra II lane, branch `claude/lane-t15-hints-algebra-2` at `ba1167241`, both off**:** `16-TOOL-HINT` `a381b5fb0552…`, tree `c5fbf567e098`; `17-RESULT-IN-VIEW-AFTER-TOOL-HINT` `0dd83d715d5a…`, tree `afcb9d8a6ec6` | **CONFIRMED, both.** No added or removed line differs from the cuts I took (`437aada71b86`, `45d1c3a46abd`). The owner's yes is still needed, and the lane's whole suite and browser jobs. Files 01 to 15 are not in this word |
| **Track 16's list,** `docs/handoffs/lanes/answer-checker-survey-track16.md` on `claude/lane-answer-checker-survey` at `960da25d5f`, rows W6 to W12, read by hand (no patch) | **Cut nothing from W12, W7 or W8 as they stand.** W12: a multiple is what the box asks for in 7 of its 67 boxes. W10 is right. W6 and W9 are the owner's |
| **On the posted end of the launch line** (tree `ae1bfe9d3e2f`)**:** track 16, unworked answers 00, second cut, `8608b64420d6…`, tree `c2ded8301b09`, branch `claude/lane-answer-checker-survey` at `09fb11d363` | **TAKE, once the owner says yes** to 1 byte of first load, and the lane's whole suite and browser jobs are green. Replaces `c398f7ec3609`. 01 and 02 are being cut again: no word on them yet. 03, the content patch, is audit one's |
| **On the posted end of the launch line** (tree `ae1bfe9d3e2f`)**:** track 16, unworked answers, survey lane, branch `claude/lane-answer-checker-survey` at `c47faf620f`, no switch, in this order**:** 00 `c398f7ec3609…`, tree `786a9a084cb5`; 01 `cb8cdde206c0…`, tree `d704c4b32e8a`; 02 `360eba655012…`, tree `adbadb190a03` | **00 TAKE WITH ONE CHANGE. 01 NOT YET. 02 TAKE WITH TWO CHANGES.** Each also waits for the owner's yes. The first cuts, `ad08226f7e0e` and `f36b17a14d80`, are withdrawn |
| **On `225bf1b91d64` and on the launch line `564ac79e69c6`:** track 15, Algebra II lane, branch `claude/lane-t15-hints-algebra-2` at `7fec259e1`, both off**:** the hint on a tool question, TOOL-HINT `437aada71b86…`, trees `835c66dc1974` and `7dce8851df6c`; the result of a try comes into view, RESULT-IN-VIEW `8d75f603b989…` alone, trees `2ee01feac33e` and `b2a3ffefa40d`, or after TOOL-HINT `45d1c3a46abd…`, trees `106960734594` and `39fc194c8664` | **TAKE, both, once the owner says yes** to each and the lane's whole suite and browser jobs are green. TOOL-HINT replaces `5216d3ec26e2`; my two changes are in |
| **On the launch line `564ac79e69c6`** (tree `544efecc0c01`)**:** reduced-choices lane, branch `claude/lane-reduced-choices` at `ef93426e73`, switch `REDUCED_CHOICES_KEEP_THE_RIGHT_ONE`, off, second cuts**:** 1 `a8e07025a43a…`, tree `202ab3e94079`; 2, the join with track 17, `61e48a4400e4…`, on tree `c0c3e2158f27`, after it `d5df85618dce` | **TAKE, both, once the owner says yes.** The whole suites are in, by the lane's counts: 0 fail on both trees. My two changes are in. Replaces `00a7f415b877` and `d169af2479a6` |
| **Track 16, patch 3,** the same branch and commit, the same switch, off**:** synthetic division, `57b0f2aacd09…`, tree `d66d2ee672af`, over the trial `d9c4bd165ae4…`, tree `75071cbef9c5` | **TAKE, once the owner says yes** to AC12 and the lane's whole suite and browser jobs are green |
| **Track 16, patches 1 and 2,** survey lane, branch `claude/lane-answer-checker-survey` at `60663889ef`, `slice-patches/answer-forms/`, switch `OTHER_WRITTEN_FORMS`, off**:** 1, a set or a point written another way, `ab4d7399d847…`, tree `335cb22daca2`, over the trial `5e0f884b7efd…`, tree `0d411d0630c5`; 2, the Radical Equation workspace, `383e8390786e…`, tree `6900e8d26a67`, over the trial `86a10386d649…`, tree `c152a3f797b3` | **TAKE, both, once the owner says yes** to the forms (AC1 to AC3; AC12 for 2) and the runs still owed are green. One sentence of the lane's page is not so, and it bears on the owner's question |
| **On the whole trial,** line `3c48a26ae7` with its trial files 02 to 61 (tree `c6e8e9b791d1`)**:** top twenty, row 85, branch `claude/lane-polish-top-twenty` at `18f0496f28`**:** contacts 1d `d8d4c6695f00…`, tree `b412328a94cf`; its joined record 1d2 `58430efc9469…`, tree `4cfea409787b`; row 36 2d `6d58f8786d12…`, tree `5125a5546da3`; row 330 3d `209e40e54bd4…`, tree `265c8cc9e82f` | **1d with 1d2 and 2d: CONFIRMED, TAKE,** once the whole suite and browser jobs are green. **3d CONFIRMED;** it still waits for the owner's yes. The one byte is the measuring tool's |
| **On track 3's fifth step** (tree `af1c704c6df7`, on the same trial)**:** question screen lane, `slice-patches/on-track-3-fifth-step/`, branch at `07519a4fd0`**:** row 71 `37158ee7e9c3…`, tree `6a490fe8008c`; N1 `13222b0daad9…`, tree `fe1fcc63165a`; row 70 `8686f47e2879…`, tree `30e3951971ab` | **CONFIRMED: records only,** all three. For a line without row 30's eleven |
| **On step 2's end with row 30's eleven** (tree `076285297981`)**:** question screen lane, row 71 joined, `1-ONE-TRY-SAID-ONCE-AFTER-ROW-30.patch` `b735e7efd1dc…`, tree `a8022ff8b7dd`; then N1 `b6983763f060…`, tree `8201816e5f1a`, and row 70 `fee2977d5754…`, tree `6cbcf63772a7`, both unchanged; branch `claude/lane-polish-fixes-question-screen` at `f025e7adea` | **CONFIRMED: records only.** Use it only where row 30's eleven are; without them, `4d40862a4e17`. Never both |
| **On the launch line `55d8256278` with its trial folder, 02 to 33b** (tree `0843f23d9c94`)**:** top twenty, branch `claude/lane-polish-top-twenty` at `4268d6827f`**:** contacts, nothing more fetched, `1c-contacts-nothing-more-fetched.patch` `0377d93df2eb…`, tree `fdffdbf18a89`; rows 34 to 36 `02546d80aa50…`, unchanged, tree `3062b61d13a8`; row 330 `6e55f503cf42…`, tree `20714e5a2195` | **1c TAKE,** once the lane's whole suite and browser jobs are green; replaces `b0ef3841748b`. **Row 330's file CONFIRMED,** records only; it still waits for the owner's yes |
| **On the launch line `af75ff2df5c7` with its trial folder:** track 1, the demo, 7 to 14, 17 and 18 of `slice-patches/track-demo-on-launch-line/` (track 1b's ten), branch `claude/track-demo` at `115431802`; both steps, tree `65ccb558d583`; the first step alone, tree `bdfa8dcedba4`. New bytes: 7 `7264706dccf9…` and 10 `2ee44d5fa138…` | **CONFIRMED: TAKE,** once the whole suite and browser jobs are green on this end. No added or removed line of 7 or 10 differs from the cuts I took; the other eight are the same bytes. 7 to 17 not without 18 |
| **On the launch line `c501c212b1` with its trial folder, 02 to 25 and 28 to 33** (tree `9335f250c7d3`)**:** top twenty, contacts with nothing added to the first load, new cut of `1b-contacts-first-load-kept.patch` `b0ef3841748b…`, tree `bdc5e5ce8520`, branch `claude/lane-polish-top-twenty` at `abbd7c6e30` | **TAKE,** once the lane's whole suite and browser jobs are green on it. Replaces `0e28786c3796` and the withdrawn `b478eb715a13`, on which I said NOT YET |
| **On the launch line `c501c212b1` with its trial folder, 02 to 25 and 28 to 33** (tree `9335f250c7d3`)**:** top twenty, contacts with nothing added to the first load, `1b-contacts-first-load-kept.patch` `b478eb715a13…`, tree `2b04722a5ba7`, branch `claude/lane-polish-top-twenty` at `5f4c9c3758` | **NOT YET.** The code does the same as before, but one of the platform's own tests goes red. A shape that keeps the test and still adds nothing is in the section |
| **On the launch line `d84b42b9a5` with its whole trial folder** (tree `57992107ffcf`)**:** top twenty, branch `claude/lane-polish-top-twenty` at `5a36d34c37`**:** contacts and follow-ups `0e28786c3796…`, tree `5ddfb51f50fc`; then the same bytes as before, rows 34 to 36 `02546d80aa50…`, tree `87bda281b7d3`, and row 330 `422f993be340…`, tree `1735569a69d0` | **CONFIRMED: records only.** The two others stand as before; row 330 still waits for the owner's yes |
| **On step 2's end of the launch line** (tree `3626f2f704b2`)**:** question screen lane, `slice-patches/on-track-3-launch-line/`, in this order**:** row 71 ONE-TRY-SAID-ONCE `4d40862a4e17…`, tree `3b556e73dd97`; N1 `b6983763f060…`, tree `2a54613b0e61`; row 70 DRAFT-SAVED-ONLY-WHEN-TYPED-ADDS-NO-BYTES `fee2977d5754…`, tree `0830d8f191a9`; branch `claude/lane-polish-fixes-question-screen` at `2433706bcc` | **Row 71 CONFIRMED,** records only. **N1 TAKE:** the owner's yes is in (Q710, as the lead reports it). **Row 70 TAKE,** once the lane's jobs are green; replaces `ced062a11c09` and the withdrawn `99804c823e0b` |
| **On the launch line,** both bases, `ef6131163379` and `b094128cc`**:** track 3's re-cut, row 39's part, files 0060 to 0081 of `slice-patches/track-sleek-look-on-launch-line/`, trees `80f37357a33b` and `62c1d3e4ce2e`, branch `claude/lane-polish-fixes-assignments-library` at `e0056f813d` | **CONFIRMED.** No source, test or note line differs from the cut I took |
| **On the after-release line `7e54fc738c6c`,** goal lane, branch `claude/lane-goal-setting-build` at `52353f70c`, in this order**:** row 437 `55af4147c7e5…`, tree `21c73fdc8c4a`; row 417 `4c59a409d79b…`, tree `186f24b5a81b`; O44, no count, `c48ee4cde506…`, tree `c314d3cf64dc` | **TAKE, all three.** 437 is a new fix since the one I took (`60d4868a6cd9`) and was read whole; 417 changed in one test; O44 in records only. The owner's yes: Q347, Q388, O44, by the lane's page |
| **On the after-release line `7e54fc738c6c`,** top twenty, branch `claude/lane-polish-top-twenty` at `b7f0d7f7e`**:** contacts and follow-ups `4b257c42c3ba…`, tree `b3b212f8e73d`; rows 34 to 36, projector and medal `02546d80aa50…`, tree `223b130f040a`; row 330, the progress brief `422f993be340…`, tree `7d5c936f27d8` | **CONFIRMED: TAKE, all three,** once their browser jobs are green; row 330 also once the owner says yes. Replace `b4cd2cf86389`, `c384ed976a26`, `6a176efab6a8` |
| **On track 3's full end with the calculator patch** (tree `998f821ecd60`)**:** question screen lane, N1, QUESTION-HEADING-NOT-TOOL-NAME-STRIP-KEEPS-ITS-HEIGHT-2 `b6983763f060…`, tree `4a748397529b`, branch `claude/lane-polish-fixes-question-screen` at `d80d6bdb38` | **CONFIRMED: TAKE once the owner says yes** and the lane's suite is green; after track 3's line. Replaces `266c0c451d96` |
| **On `c7d76ab2144f`, track 1b (Q691):** the made-up school filled, 01 to 07, `07B-NO-TWO-CLASSES-ALIKE` `42034330f789…`, `07C-FOUND-BY-EVERY-SERVER` `c316699f9e5d…`, tree `2810da228b3b`, branch `claude/lane-demo-school-filled` at `a55736a08` | **TAKE: my condition is met,** 30 December (section "track 1b, the runs are in"). Take 07B and 07C with it: 01 to 07 alone turn a check red. The student ID box cure goes beside it |
| **The same branch:** `08-OWNER-GATED-DEMO-EXPERIENCE` `d605d4231f3f…`, tree `6a5a6604a05f` | **TAKE.** The owner's yes is in: DM3, 29 December, 23:26 UTC, on the lead's board. The runs are in |
| **On `c7d76ab2144f`, track 2's line (Q691):** `10-STARTER-LESSON-STANDARDS-AND-SIGNS` `31bc8e02a023…`, tree `90162b98cc7e`, branch `claude/lane-new-teacher-first-day` at `2746f547b` | **CONFIRMED: TAKE.** Replaces `7c6c85c76fec` |
| **On `c7d76ab2144f`, track 3's line (Q691):** row 39, the eleven, files 0060 to 0082 of `slice-patches/track-sleek-look/`, tree `ca951fc7cd5f`, branch `claude/lane-polish-fixes-assignments-library` at `bb9a4e875` | **CONFIRMED: my word on `c8f34c47dd21` stands.** No added or removed line differs |
| **On `c7d76ab2144f`, track 2's line (Q691), second cuts:** 03 `afc90ec31027…`, 04 `4f020f7ca818…`, 08 `5fa1d371d0e9…`, 09 `09-OPENED-THEN-LEFT` `b2b48c0db59b…`; line's end `e5b67bb346d0` | **TAKE, each, once the owner says yes** and the lane's whole suite and browser jobs are green. My changes are in. Replace `709dcf5966a1`, `18360009c880`, `eec0817af7bd`, `485f12447719` |
| **On `c7d76ab2144f`, track 2's line (Q691):** `01-NEW-TEACHER-FIRST-DAY` `b7df0209a70b…` and `02-VITE-SWITCH-LINE` `32743edb2f54…`, tree `b2730caa2174` | **CONFIRMED: TAKE once the owner says yes.** Replaces `dcb967fc9e67` |
| **On `9c9f13f819e7`:** a new teacher's first day (Q684, piece 2), fourth cut, `dcb967fc9e67…` then `VITE-SWITCH-LINE` `32743edb2f54…`, tree `dee4e7d03df1`, branch `claude/lane-new-teacher-first-day` at `ed4b9db7d` | **TAKE once the owner says yes.** The two files land together. On the newer base `c7d76ab2144f` one ledger file must be cut again |
| **On main `37c44e455586`:** Chromebook-day lane, row 47, HELD-OWN-NUMBERS-KEEP-THE-ANSWER, words only `f4f4d0c823c2…`, tree `d765bdf01837` | **CONFIRMED: TAKE.** Replaces `b398cd51a4dc` |
| **On main `e621c17f0d0d`:** chance failures, D9, work-view-matrix-waits-for-the-balanced-step `c536611db0bd…`, tree `5fc39a6a7bf8`; on the fourth set `a787495c6392`; tests only | **TAKE** |
| **Straight after the eleven in that order** (tree `34256a3192b9`)**:** row 257, QUESTION-NOT-DRAWN-AFTER-ANSWER-KEPT-AND-THE-ELEVEN `b8a860cf82e9…`, tree `cf162b9750a1`, branch `claude/lane-secure-test-squeeze` | **CONFIRMED: TAKE**, once the owner says yes. Replaces `2717bcda917d`; line numbers in its records and nothing else. Ledger 0 from main `e621c17f0d0d` in one step |
| **In the last order, main `e621c17f0d0d`: row 47, the fourth set, the eleven, row 30, row 60** (tree `41c9f09ae224`)**:** solver lane, SOLVER-SUPPORT-0 `ff7b7a35599a…`, 3B `896fde63afac…`, 5C `848a0dd598ae…`, head `732336c51c`; the fourteen end at `4abd8cddfc8c`, in one step `5452de362c1c` | **CONFIRMED,** all three. Every tree of the order is mine and the lane's. No added or removed line of code, test, note or record differs from the last cuts; in 0 and 3B and 5C only the lines around them moved. Main's new row and tests stand whole beside slice 0's. Ledger 0 at each step and in one step from that base; 319 of their own tests and 962 that read the district files, 0 fail |
| **In the lead's new order, main `e621c17f0d0d`, row 47 `b398cd51a4dc`, the fourth set with its mended 0060** (tree `79734f098976`)**:** question screen lane, the eleven `c8f34c47dd21…`, tree `34256a3192b9`; then one-Submit, the heading, the step words, row 71 and row 70, same files, tree `acb2901656cf` | **CONFIRMED: records only.** Replaces `116dc19acbfa`. No added or removed line differs, only the lines around them. Ledger 0 from main in one step; the tests that read the question screen, with the set's mended one, 2,004, 0 fail. On the same base, unchanged and ledger 0: contacts and row 330 `08d894393d16`, ONE-WAY-TO-REVIEW `c14386e805f2`, the heights four `c989ca80866a`, TEST-NOTICE `771f82705f0f`, goal lane's four and row 26 `ebaa7586b429`, D8 `d46a0021a29c`, STORED-RECORDS `2bf3d7b94cb6`, BLANK-SUBMIT `6aa15e589b99`, NUMBER-BOX CI `a1835f74add6`, rows 34 to 36 `44e1edefaecc`. Row 257 `2717bcda917d` needs its one ledger file cut again |
| **On main `e621c17f0d0d`:** Chromebook-day lane, row 47, HELD-OWN-NUMBERS-KEEP-THE-ANSWER `b398cd51a4dc…`, tree `1b57d754512e`; the same bytes on the fourth set `8d857d4b62cb`; branch `claude/lane-review-student-chromebook-day` at `933553039` | **CONFIRMED.** Records only since `f12bf472ee1d`, which audit three took; I read the whole diff once too. Ledger 0 on both. Its browser script passes with it. After the eleven its one ledger file must be cut again |
| **On main `e621c17f0d0d`:** whole-bank lane, REPORT-SAVED-PATH-SETTINGS `5a0c11f74073…`, tree `0cf78b1ee50a`; after the fourth set `8e0bfe22ca1b`; branch `claude/lane-whole-bank-checker` at `79ce97fe78` | **CONFIRMED: TAKE.** Replaces `49de86155e80`. Every added line is the same; one line stands beside another in one test file. Ledger 0. Main's guard on the shared settings passes with it, and it reads the shared copies, which main still writes |
| **On main `e621c17f0d0d`, the fourth set `f80367512598` and the goal lane's files 1 to 4:** row 26, WEEKLY-PATH-PRACTICE-EXISTS `c352c28d341e…`, tree `64cbeb1ce003`; the form for after 1 to 4 are on main `a2288a5e2cf3…`, tree `52fc8306e379`; branch `claude/lane-goal-setting-build` at `e021890b2e` | **CONFIRMED: TAKE**, once the owner says yes (N71) and the lane's jobs are green. Both trees are mine and the lane's; ledger 0. No added or removed line differs from `8b17625d3b03` and `fe58b7a1da11`. 181 tests that read the moved file, 0 fail |
| **In the fixed order, after rows 65, 66, the fourth set, the eleven, row 30 and row 60** (tree `dca25390fcb3`, main `7205e19b49f0`)**:** solver lane, SOLVER-SUPPORT-5C `f4662a646453…`, head `15a37f9f54`; the fourteen end at `126546b38449`, in one step with their records `3cc839892807` | **CONFIRMED: records only.** Every tree is mine, rebuilt from main, and the lane's. No added or removed line of code, test or note differs from `2b6f77197ba5`. Ledger 0 from that base in one step; 306 tests, 0 fail. From main in one step it is 1, for row 60's Bell Schedule |
| Ruling, main `7205e19b49f0`: the same step, 4 of 193 red with UNCHANGED-QUESTION-KEEPS-WORK `a228a77881dc` | **Not the patch's.** My six runs, three with it and three without, are all green. The lane's runs are in: **my TAKE is met.** CI's own job on the merge must still be green |
| Ruling, main `7205e19b49f0`: `newStudentViewSecureTest.mjs`, 2 of 193 red with ANSWER-KEPT-FOR-ITS-QUESTION `721e2925d01f` | **Not the patch's.** The lane's jobs are in and its emulator suites are green: **my TAKE is met.** CI's own job on the merge must still be green |
| **On the new main's order, after row 71:** question screen lane, row 70, DRAFT-SAVED-ONLY-WHEN-TYPED `ced062a11c09…`, tree `d9a3a09b335a` | **TAKE**, once the owner says yes and the lane's jobs are green. The matter I named is answered. Replaces `646d7d8bcc13` |
| **Second, alone, on main `7205e19b49f0` and the patch below:** question screen lane, UNCHANGED-QUESTION-KEEPS-WORK `a228a77881dc…`, tree `321f75985c8e` | **TAKE**, once the lane's own suite and browser jobs are green on it |
| **On the new main `7205e19b49f0`:** ANSWER-KEPT-FOR-ITS-QUESTION `721e2925d01f…`, unchanged, tree `821bbb2bceac` | **My TAKE stands**, on the same terms |
| **After both, the fourth set `88e52fb3442d` rejoined and the eleven `116dc19acbfa…`** (tree `c925e7689171`)**:** row 257 `2717bcda917d…`, tree `4e58ec431dfe`; SOLVER-SUPPORT-5C `2b6f77197ba5…`, the fourteen in one step `d7c47530670e` | **CONFIRMED**, all three: records only. Row 257 still waits for the owner |
| **First, alone, on main `f92c3c2183ee`:** question screen lane, ANSWER-KEPT-FOR-ITS-QUESTION `721e2925d01f…`, tree `131f2e8dae36`; the same bytes on the fourth set `a03ea60b50c3`, tree `6667355f7da7` | **TAKE**, once the lane's browser and emulator jobs are green on this cut. My whole unit suite is green on it. Replaces `73acb57870cf`, `86492909d063` and `beb4b85626e9`, all void |
| **On the fourth set `a03ea60b50c3`, after the step words:** question screen, row 71, ONE-TRY-SAID-ONCE `5cdbed2b54bc…`, tree `f26c85cbecf2` | **TAKE**, once the owner says yes |
| **On main `f92c3c2183ee`:** secure Test squeeze lane, row 257, QUESTION-NOT-DRAWN-OFFERS-NOTHING `c46362c33437…`, tree `d8f1a288faea`; after the eleven, `6b55c7d4082f…`, tree `e363b82c6cfc` | **CONFIRMED: TAKE**, one of the two, once the owner says yes. My line of test is in; nothing else differs from `c6961f111469` |
| **On the fourth set `a03ea60b50c3` and the eleven:** solver lane, START-OVER-AFTER-THE-ELEVEN `c4666131b80c…`, tree `f17d706a465c`; SOLVER-SUPPORT-5C `8c2226350bcb…`, the fourteen's last tree `bb50897da179`, in one step `6977232ef452` | **CONFIRMED**, both: records only. Start over still waits for the owner's word. It and STEP-WORDS share a ledger file: the second to land needs its records cut |
| **On the fourth set `a03ea60b50c3`, with its files 1 to 4:** goal lane, row 26, WEEKLY-PATH-PRACTICE-EXISTS `8b17625d3b03…`, tree `de19b4aa56c3`; alone after they have merged `fe58b7a1da11…`, tree `dbb8fe5b2b16` | **TAKE**, once the owner says yes (N71). All three faults are mended. Replaces `d64762d85f8c` |
| **On that tree:** heights lane, row 245, TEST-NOTICE-HIDES-NOTHING `ae34bf490498…`, tree `a3a9ce85e2b9` | **TAKE**, once the owner says yes and the lane's jobs are green |
| **On that tree:** chance failures, D8 `e2aec1a8308f…`, tree `786039621fa5` (`135b44d5caec` on main), tests only | **TAKE** |
| **On main and the eleven:** question screen, ONE-SUBMIT-AFTER-THE-ELEVEN `42aa7ad02e59…`, tree `48db6b59d655`; on the fourth set and the eleven `d8b94114f5a0` | **CONFIRMED: TAKE**, once its jobs are green. `e4daadda0fd1` is void: one of main's tests is red on it, and I had not run it |
| **On the fourth set `a03ea60b50c3`, after that one:** QUESTION-HEADING-NOT-TOOL-NAME `021fbf306acb…`, tree `8c008831b326`; then STEP-WORDS-ABOUT-THE-MATH `f292cf9d60fc…`, tree `a466bf83efbf` | **TAKE**, each, once the owner says yes (N1, N43). My change is in. Replaces `95bb6f5aa83d` and `27c62ab7c683` |
| **On the fourth set `a03ea60b50c3`, in order:** school heights, NEW-VIEWS-SCHOOL-HEIGHTS `6793c52d6efd…`, tree `027834aa0b31`; its CI step `d0784914aeff…`, `87028eccf9ae`; LIVE-CHALLENGE-LOCK-IN-SIGHT `e8613c59bdd2…`, `e713769a7486`; SUBMIT-PUTS-THE-KEYPAD-AWAY `60a43348fc3f…`, `e1c53971eb2e` | **TAKE** the first, my change is in, and the last, each once the owner says yes and the lane's jobs are green. The other two **CONFIRMED**, conditions as before. The banner, left box and records files are withdrawn |
| **On that tree:** survey lane, BLANK-SUBMIT-INEQUALITY-REWRITE `eadf7b724f84…`, tree `29ed52de4762`; NUMBER-BOX-KEEPS-TYPED-WORDS-CI `97b8fb2d3812…`, tree `c55c80e1df4f` | **CONFIRMED: TAKE**, both. The first moved records only (Q522). The second has the same lines as `f3568bda05f1`; its check passes; the integrator's word, for two CI files |
| **On main `f92c3c2183ee`:** walk lane, 15-TEST-ONE-WAY-TO-REVIEW `eab14ca24433…`, tree `c40cf32b552d`; after the scratchpad patch `03f3a81b0754…`, tree `cb0654b9aa9d` | **TAKE**, once the owner says yes (N78). Its first cut `7ebaebce8f69` turned one of main's checks red; this one does not, 700 of 700 |
| **On main,** after that one: QUESTION-HEADING-NOT-TOOL-NAME `27c62ab7c683…`, tree `3c03906c1e71`; STEP-WORDS-ABOUT-THE-MATH `f292cf9d60fc…`, tree `a1c65750577c` | **TAKE**, each, once the owner says yes (N1, N43) and the long runs the lane owes are in. My four repairs are in as I wrote them. Replaces `57be727a2641` and `6588776577e6` |
| **On the fourth set's end tree `a03ea60b50c3`:** top twenty, contacts and follow-ups `b4cd2cf86389…`, tree `c411e26c9206`; the same on bare main `6e4e17ca19c5…`, tree `3260e0552733` | **CONFIRMED: TAKE**, once its jobs are green. Words only since `3c9606b080e6`, which I had read; no line of code differs from `acd0b7073d8a` |
| **On that tree, third in order:** top twenty, row 330, the progress brief `6a176efab6a8…`, tree `4bf9478cab62` | **CONFIRMED: TAKE**, once the owner says yes. Records only since `7b9b90499940`; one row of its note is gone since `8e462a422676` |
| **On main, in this order:** whole-bank lane, ASVAB-1 `81a3d17c6556…`, ASVAB-5 `9f7211474ccb…`, ASVAB-WATER-LEVEL `2d46199d26f4…`, WHOLE-BANK-CHECKER `a0628a232737…`. Trees `aa22c6abeb4b`, `181375002df2`, `8f53c1039372`, `e3963f0fd09d` | **CONFIRMED: TAKE**, each. The first is unchanged, the next two moved records only. The checker's 49 changed answers I worked myself: all right |
| **On main:** the same lane's ASVAB-2 `ce8f4dddec75…`, ASVAB-3 `9549c838707f…`, ASVAB-6 `aa5bd0a440a7…` (in that order on the water level), and EXAM-PRACTICE-COMES-LATER `bcbd6834915a…` | **CONFIRMED**, records only; each still waits for the owner |
| **On main:** STORED-RECORDS-FIT `461fed8e0163…`, tree `ea285181c73d`, tests only | **CONFIRMED: TAKE.** Replaces `bc9d194df5cf`, which is red on this main |
| **What else I took, tried on main `f92c3c2183ee`** (tree `ad62c9cc72ec`) | All apply unchanged but four of the heights set, which clash and are to be cut on the fourth set. Trees below |
| **On `1d0c8fcc1c88`:** secure Test squeeze lane, TEST-SCRATCHPAD-KEEPS-DRAWING `2d6b9f928f42…`, tree `b7c758aaaedc` (row 413) | **CONFIRMED: TAKE**, once its jobs are green (owner's yes Q347). Records only. Replaces `2d9bd0073882` |
| **On `1d0c8fcc1c88`:** solver lane, PATH-UNREAD-IS-NOT-ZERO `2ec3197a21fa…`, tree `15393e91c13b` (row 711) | **TAKE**, once the owner says yes and the lane's jobs are in. Both student views and the teacher's read-only view |
| **On `1d0c8fcc1c88`:** goal lane, in this order: row 437 `60d4868a6cd9…`, row 417 `201bfb1fadaf…`, TEACHER-SEES-NO-COUNT `92e732f06b3f…`, PACING-TWO-SHORT-SENTENCES `fdff737600b1…`. Trees `8bed31d000ed`, `b34056421261`, `0e10b38c38e8`, `d03c17a21d79` | 437 and 417: **my words stand. Row 417 needs no cut: I was wrong to say so,** I had put it on without 437. The third: **CONFIRMED, TAKE** once its jobs are green (owner's yes O44). The fourth: **TAKE**, once the owner says yes to the words and its jobs are green |
| **On `1d0c8fcc1c88`:** survey lane's records file for the regression and the robots' label, `2c5251dd8e2c…`, tree `178f53dc841a` with both | **TAKE**, last, only if both are in one pull request: ledger 0 in one step |
| **On `1d0c8fcc1c88`:** NEW-VIEWS-SCHOOL-HEIGHTS `b95dcbfd36c4…`, unchanged, tree `ac6fab2aebf6` | **CONFIRMED: TAKE**, once the owner says yes (N20) and the lane's jobs are green |
| **On `1d0c8fcc1c88`:** NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP, moved to another job, `e06c99ea34fd…`, tree `16d557d99be0` on the heights patch | **CONFIRMED: TAKE**, with the integrator's word, once that job has run green with it. Replaces `e9df9fe90e84` and `a41064b233fc` |
| **On the third set `1d0c8fcc1c88`:** question screen, SET-OF-ELEVEN `ffce9dddcbb5…`, tree `5df24bbbb7d5`; SET-OF-FIFTEEN `6b4cad6aa25c…`, tree `aa3f15cc7ce9`; LOADING-THE-TOOL alone `65a0b4bef456…`, tree `95a7a2f97e33` | **CONFIRMED**, records only. The eleven: **TAKE**, once polish-screens is green on this tree. The fifteen: TAKE, once its jobs are green and the owner has answered on the four. LOADING-THE-TOOL is inside both: take it alone only if neither goes in. Replaces `7a7205889ec4` and `83136ce69e2b`. **Since then:** the lane has retired the fifteen; the order is the eleven, then ONE-SUBMIT-AFTER-THE-ELEVEN. Its polish-screens is reported green on the eleven's tree |
| **The base is now `1d0c8fcc1c88`** (the third set, #1015), tree `8ef06aa10ad9` | Of what I took and is not in it, **all applies unchanged but the question screen's eleven and fifteen**, where one ledger file clashes. The lost-work fix is in it, line for line. ~~Row 417 still needs its cut.~~ Wrong: it goes on after 437, unchanged. Trees below |
| **On `a76f6c2ec6d0`:** survey lane, BLANK-SUBMIT-INEQUALITY-REWRITE `95e9757c70fc…`, tree `64515304585b` (`05f380424b0b` on `28507a816231`) | **TAKE**, once CI's own browser job is green. The rule is the one the owner said yes to (Q522). I found no real work it calls blank |
| **On the regression patch:** survey lane, COMPARE-ROBOTS-UNIT, the form that follows it, `2efc2991dd0f…`, tree `922ee227687e` with both (`4946ec88ce99` on `28507a816231`) | **TAKE**, once the owner says yes (N57). **The two in one pull request are ledger 1:** a records-only file is owed first. Use this form after the regression; `8100db9699ef` only without it |
| **On the lane's three patches:** school heights, WARM-UP-BANNER-CLEARS-FOCUS, second cut `ff81bd0b8241…`; LEFT-BOX-STAYS-PUT, second cut `34b7d8504221…`; HEIGHTS-RECORDS-LAST `2e3114020055…`. End tree `6639a19673b9` on `28507a816231`, `773b70548a06` on `a76f6c2ec6d0` | **CONFIRMED: TAKE**, once the lane's jobs are green; LEFT-BOX also once the owner says yes. The records file only if all five go in together: ledger 0 in one step. Replaces `ab85d17bb927` and `35c58b42586a` |
| **On `28507a816231`:** chance failures, D5, second cut `573448a2eeda…`, tree `76f32bb37e2d`, tests only | **TAKE.** It mends both reds. It still goes red on an extra event and on a missing one, and its wait ends after 5 seconds. Replaces `093d2450c456` |
| **On `28507a816231`:** chance failures, D7 `58072d77b664…`, tree `106044c4e502`, tests only | **TAKE.** It finds no cause and says so. (D5's first cut, read with it, is void) |
| **On `28507a816231`:** survey lane, COMPARE-ROBOTS-UNIT `8100db9699ef…`, tree `a0f44fa506ca` | **TAKE**, once the owner says yes (N57: one label a student reads, and "3 feet" marked right). **It and the regression patch do not go on together as cut:** both write the Path release's name. Whichever is second needs a new cut |
| **On `28507a816231`:** question screen, SET-OF-FIFTEEN `83136ce69e2b…`, tree `2c1041b7286d`, and ONE-SUBMIT-IN-WORK-VIEW `7f7c1913cb9e…`, tree `b12f4cda2cb9` | **The second is withdrawn, 26 December: red in `blankSubmit`.** As written then: **CONFIRMED: TAKE**, once its browser jobs are green and the owner has answered on the four. Both my changes are in. Replaces `35d47925a1e7` and `23c42c90662f` |
| **On `28507a816231`:** question screen, SET-OF-ELEVEN `7a7205889ec4…`, the same file, tree `c3348112db7b` | **CONFIRMED: TAKE**, once its browser jobs are green there |
| **On the second joined set `692792e8d1e6`:** contacts and follow-ups `acd0b7073d8a…`, tree `1cc36835faf1` | **CONFIRMED: TAKE**, once its jobs are green. My change is in, as I stated it. Replaces `188b0b0d653d` |
| **On the second joined set `692792e8d1e6`:** LIVE-CHALLENGE-LOCK-IN-SIGHT, second cut `c18df4f7d70e…`, tree `e6e3a8f5eb00` | **TAKE**, once the owner says yes and the lane's jobs are green. Both things I asked for are done. Replaces `2206bc0e6ad0`. **At 20:55 I wrote "NOT YET, the cut I read before". That was wrong: it is a new cut, and I had not read it** |
| **The base moved to `692792e8d1e6`** (#1014), test files only | Every patch in the seven rows below that I took still applies unchanged there, and so does the regression patch: my words stand, new trees below. CHOICE-BOX-COUNTS is withdrawn: the integrator made the same change |
| **On the second joined set:** question screen, SET-OF-ELEVEN `7a7205889ec4…`, tree `3170fd420d62` | **CONFIRMED: TAKE**, once its browser jobs are green. Records only. Replaces `eb9784258a54` |
| **On the second joined set:** survey lane, CHOICE-BOX-COUNTS `1538e344a162…`, tree `aade9c09eedd`, tests only | **TAKE WITH CHANGES**, one: the reason beside each new number. The numbers are right |
| **On the second joined set:** solver lane, QUESTION-DIALOG-AFTER-LEAVING `4b63d36e7130…`, tree `6871fea43afd`; START-OVER `0affa8e6c125…` on top, tree `7a76f722cdcb` | **CONFIRMED**, records only. The first: **TAKE**. The second: TAKE, once the owner has settled the button's word |
| **On the second joined set:** chance failures, D6, work-view-turn-finding-names-what-changed `d20ac2f2205d…`, tests only, tree `b81b5a247d99` | **TAKE.** It finds no cause and says so. What fails is what failed before; the finding now says what changed. D3 and D4 apply unchanged: still TAKE; all three together `cb9a0891d1ae` |
| **On the second joined set `92c7fee40ce2`:** survey lane, PATH-BANK-REGRESSION-TOLERANCE `f08f0574a3c7…`, tree `4315e3f118bc` | **CONFIRMED: TAKE**, once the lane's run is green. The owner's yes to build is O10. Needs no join file. Replaces `535ffcd67190` and `34180721fdf1` |
| **Two platform tests red on the second joined set alone:** `choiceBoxKeysAreOptions` and `answerKeyAnswersEveryQuestion` | **The content is right; the pinned counts are old.** 85 to 88, 99 to 104, and 1729 to 1664, each with its reason beside it. With those three numbers both files pass whole |
| **On #1013's head:** chance failures, D4, second cut `bc55ca198373…`, tree `f849ea97352e`, tests only | **TAKE.** My change is in, in a better shape: the second missed press in a run stops it red at once. Replaces `0a33402f8d96` |
| Chance failures, D3, the TEAMS Unlink journey, `ab985cbd55e3…`, tests only | **TAKE.** Nothing is loosened. What it waits for is a small fault of the app's, below: real, but no person's hand is quick enough at any speed I tried |
| **SET E, marks (Q544),** read as a whole on #1013's head `3ddc815015ae`: five files, end tree `1375e8140c48` | **TAKE**, once the lane's counts are in: its test files, eleven emulator suites and browser jobs on the end tree. The joining changed records only. Two conditions at the release, below |
| **On main, on top of QUESTION-DIALOG-AFTER-LEAVING:** START-OVER-ASKS-IN-OUR-DIALOG, third cut `d3ab1ebb1f1f…`, tree `6fe82666e6c0` | **CONFIRMED: TAKE**, once the owner has said "Keep my work" (his yes so far) or "Cancel" (as built), and the lane's jobs are green. The only cut to use |
| **On main:** solver lane, QUESTION-DIALOG-AFTER-LEAVING `7cfd30dd199f…`, tree `7e3fa8cbcdd9`: lost work on main | **TAKE**, once the lane's test counts, first load and browser jobs are in. It mends the fault in the row below; no word or look changes |
| **A fault on main, driven:** "Start this question over?" (`src/QuestionEngine.jsx`) | A student who leaves the question while it asks, and then presses Start over on the dialog that stays, comes back to a cleared question. Both student views |
| **On main:** chance failures, private-controls-says-what-a-page-that-never-opened-showed `566ca184d98d…`, tests only, tree `db7450367d05` | **TAKE.** It does not cure the chance failure and says so: it makes the next one readable. Nothing is retried or loosened |
| **On main `ec2d0ec5700a`:** question screen, SET-OF-FIFTEEN, second cut `154b03351d92…`, tree `11ef363d140e`, and ONE-SUBMIT-IN-WORK-VIEW `4db7ac52c47f…` | **TAKE**, once the lane's browser jobs are green on that tree **and the owner has answered on the four that show more than their lines** |
| **On main `ec2d0ec5700a`:** question screen, SET-OF-ELEVEN `e5b1e6dcc462…`, tree `801abf25f984` | **TAKE**, once the lane's browser jobs are green on that tree. All eleven have the owner's yes, and none shows more than its line |
| **On main:** question screen, SET-OF-FIFTEEN, first cut `72f8933fe1d6…`, and ONE-SUBMIT-IN-WORK-VIEW `2703a335369f…` and `c2b3e6382b1d…` | **NOT YET.** One of main's own browser checks goes red. My CONFIRMED on `c2b3e6382b1d` is withdrawn. Replaced by `154b03351d92` and `4db7ac52c47f` |
| **On main `ec2d0ec5700a`:** top twenty, ALL-contacts-and-follow-ups, third cut `3ee3e99925c4…`, tree `c256a11dc500` | **CONFIRMED: TAKE**, once the lane's jobs are green on that tree. The only cut to use; replaces `d0a27522bdd8` |
| **On main:** chance failures, grader-fuzz-screen-applies-the-answer-form `6f25abf7efde…`, tests only, tree `94d861762ab7` | **TAKE.** It mends a false alarm and still goes red on a real disagreement |
| **On main:** the LETTER pair, `7dcef7d59c60…` then `7dd52be29e40…`, tree `fc48cf5e9e0d` | **CONFIRMED: TAKE**, once the lane's jobs and emulator suites are in. The owner's yes to the rule is O9, 25 December |
| **On main:** survey lane, similar problem `5b9519c8546e…`, labels `cbe85810d648…`, Live Challenge `9a361e8b0cd4…`, with the secure Test pair, tree `5749415b0323` | **CONFIRMED: TAKE**, once the lane's jobs are green on that tree. Live Challenge is still deployed only with no round open |
| **On main:** question screen, rows 148, 229 (`c781892be483…`), 491 (`ffab5fb68a09…`), 84 (`79fd49b388d3…`) and EXAMPLE-ABOVE-IS-HEARD (`31bc8abf5349…`), one set, tree `69ceb41488c1` | **CONFIRMED: TAKE**, the whole set, once the lane's browser jobs are green on that tree. The owner's yes to all five is on record |
| **On main:** question screen's nine others (rows 85, 88, 285, 295, 326, 346, 356, the finished graph, z²) | **CONFIRMED**, each, once the lane's own browser cases and jobs are run on it. **Three show words the owner's line did not name:** below |
| **On main `bbd2fce5a9fd`:** the contact stack `1ba65e9eb8b9…`; then O76 `2e9b7ce17b69…`; then O82 `7b15ef197e51…` | **CONFIRMED: TAKE** the first, once the lane's polish-screens job is green. The other two the same, once the owner says yes to each. They replace every earlier contact cut |
| **On main `bbd2fce5a9fd`:** the secure Test pair, `ddd534692132…` then `619a18daa34b…` | **CONFIRMED: TAKE**, both, once the lane's polish-screens and Test Cycle jobs are green. The same files I took before; owner's yes Q152 and Q204 |
| CONTACT-REFUSED-ELSEWHERE, second cut `1a525ef7476e…`, on the three contact-form patches, `62ee00308b54` | **TAKE**, once the owner says yes (O82) and the lane's platform suite and CI's browser jobs are in; after the other three. The only cut to use |
| The three contact-form patches, cut again on the firm base, tree `62ee00308b54`: `6eb84675e965…`, `220321e2bc94…`, `0095829a2357…` | **CONFIRMED: TAKE**, each, in that order, once the lane's platform suite and CI's browser jobs are in; **the third also waits for the owner's yes (O76)**. The only cuts to use |
| Rows 437 `60d4868a6cd9…` and 417 `201bfb1fadaf…`, cut again on the firm base, tree `62ee00308b54` | **CONFIRMED: TAKE**, each, once CI's checks are in; 437 first. The owner's yes is Q347 and Q388. They replace `55ed974b8c05` and `cc3e8a2cb0be` |
| The audited patches that wait, once on the firm base, tree `62ee00308b54` | Most apply as they are, some need their ledger records cut again, six need code or a test cut again, and many are **already in it**. One thing in it goes past the owner's yes: Curriculum Pacing's longer words |
| The audited patches that wait, cheap check on main `0949942742b6` | All apply with the same hash, ledger and own tests clean. **No open pull request mends the same fault on the same screen as any of them** |
| CONTACT-FORM-EMPTIES-AT-THE-PRESS, second cut `cbd7033ae560…`, on the two contact patches, `8397800f19fe` | **CONFIRMED: TAKE**, once the owner says yes and the lane's platform suite and CI's browser jobs are in. Replaced by the cut on the firm base |
| LIVE-CHALLENGE-LEVEL-NOT-ASKED `9a361e8b0cd4…`, on the labels patch `cbe85810d648`, `8397800f19fe` | **CONFIRMED: TAKE**, once the owner says yes by number; deploy only with no round open. The only cut to use |
| PATH-BANK-DOMAIN-RANGE-LABELS `cbe85810d648…`; SIMILAR-PROBLEM `5b9519c8546e…`; both on `8397800f19fe` | **CONFIRMED: TAKE**, each, once the owner says yes by number. They replace `d62fd23b6659` and `11dff8c75780` |
| REPORT-SAVED-PATH-SETTINGS-AFTER-988 `49de86155e80…`, on `8397800f19fe` | **CONFIRMED: TAKE.** The only cut to use; replaces `0e2a3ef21070` |
| Every re-cut confirmed today as records only, its records read again by reason | 26 compared: no reason or box changed in any. **One reason is wrong, and was before its re-cut:** LIVE-CHALLENGE-LEVEL claims the owner's yes; there is none |
| Everything standing, tried on the newest main `8397800f19fe` (#988) | **New cuts needed:** LIVE-CHALLENGE-LEVEL (records only) and REPORT-SAVED-PATH-SETTINGS (one test file), and one of the repair pair as before. All others apply with the same hash |
| CONTACT-FORM-KEEPS-THE-NEXT-WORDS, second cut `46450bfe11c0…`, on SAVE-CONTACT-ONCE, `45f9341d7e24` | **CONFIRMED: TAKE**, once the lane's platform suite and CI's browser jobs are in, after SAVE-CONTACT-ONCE has merged. Replaced by the cut on the firm base |
| NUMBER-BOX-KEEPS-TYPED-WORDS `6c08c163a3b5…`, on `45f9341d7e24` | **The change audit three asked for is in: TAKE**, once the owner says yes. Audit three had already said so of this same file |
| SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE `7dd52be29e40…`, on LETTER-ALONE-FINISHES `7dcef7d59c60`, `45f9341d7e24` | **CONFIRMED**, records only; the pair still waits for the owner's yes to the wider rule. Replaces `6cda862d4f9a` |
| EXAMPLE-ABOVE-IS-HEARD `048ac7e23ac1…`, on `45f9341d7e24` | **TAKE**, once the owner says yes to what is heard and the lane's platform suite and CI's browser jobs are in. It replaces ANSWER-BOX-EMPTY-UNDER-EXAMPLE `5fcf3a5b0d97` |
| COMBINED-APPROVED-NINE `d77224b31055…`, and all four `fbcf20095369`, on `45f9341d7e24` | **CONFIRMED: my TAKE carries**, once the lane's suite and browser jobs are in. The nine replace `63685c42bde3` |
| POINT-CARD-SAYS-X-ONCE `0572cfccd758…`, on `45f9341d7e24` | **CONFIRMED**, records only; its conditions stand |
| APPROVED-ELEVEN-AFTER-954 `c18d77790cea…`, on `45f9341d7e24` | **CONFIRMED: TAKE**, once the lane's platform suite and CI's browser jobs are in. The approved ten, then row 156 cut down |
| CCMR-COUNTS `8ad88ecd6b0a…`, cut again on `45f9341d7e24` | **CONFIRMED**, records only; the conditions of its earlier verdict still stand. Replaces `a101f1a5db14` |
| Everything standing, tried on the newest main `45f9341d7e24` (#954) | **New cuts needed:** code in two (the approved nine; ANSWER-BOX), ledger records only in the rest named below. All others apply with the same hash |
| SAVE-CONTACT-ONCE, second cut `e0ddd0c62c34…`, on `96734c77e0d3` | **CONFIRMED: TAKE**, once the lane's platform suite and CI's browser jobs are in. Replaced by the cut on the firm base |
| SUPPORT-CARDS-ONE-PRESS `f280d896f381…`, on MARK-CONTACTED-ONCE, `96734c77e0d3` | **TAKE**, once the lane's platform suite and CI's browser jobs are in. In a pull request of its own, after MARK-CONTACTED-ONCE has merged |
| REVIEW-ASKS-FIRST `a156648b6d44…` and APPROVED-TEN-TOGETHER `8580a06b29d2…`, cut again on `96734c77e0d3` | **CONFIRMED: TAKE**, each, once the lane's platform suite and CI's browser jobs are in. They replace `213087a69938` and `f0f5f3fb4e6b` |
| Everything standing, tried on the newest main `96734c77e0d3` (#928) | All apply with the same hash, but **three need a new cut**: REVIEW-ASKS-FIRST, APPROVED-TEN-TOGETHER (one clash, the same) and row 10 (records only) |
| MARK-CONTACTED-ONCE `3ca14b47114b…`, on `df50a21a8c9c`: a fault on main | **TAKE**, once the lane's platform suite and CI's browser jobs are in. No word or look changes |
| Row 6, take-off-the-follow-up-list, fourth cut `fb8a449a61f5…`, on MARK-CONTACTED-ONCE | **CONFIRMED: TAKE**, once the owner says yes and CI's browser jobs are in. The only cut to use. In a pull request of its own, after the other has merged |
| Ruling: `lessonImport.test.mjs` (twenty requests, a budget for seven) red beside the approved nine and the three on it (`8414ae023d92`) | **Not the patches'.** Main alone goes red too, and by granting too few, never too many. CI's own job on the merge must still be green |
| Row 10, gradebook-keeps-its-lesson `e97be90828d1…`, on `df50a21a8c9c` | **TAKE**, once the owner says yes to a fuller question and CI's browser jobs are in |
| Ruling: `newStudentViewSecureTest.mjs` red beside COMBINED-APPROVED-NINE and the three on it (`8414ae023d92`) | **Not the patches'.** Main alone goes red as often. It no longer holds them back; CI's own job on the merge must still be green |
| APPROVED-TEN-TOGETHER `f0f5f3fb4e6b…`, on `df50a21a8c9c`, in APPROVED-ELEVEN-TOGETHER's place | **CONFIRMED: TAKE**, once the lane's platform suite and CI's browser jobs are in. It is the eleven without row 156 |
| PACING-THREE-PHRASES `2bce98107427…` (row 156 cut down), on `df50a21a8c9c` | **TAKE**, once its platform suite and browser jobs are in. It goes no further than the page the owner said yes to |
| WHOLE-BANK-CHECKER-AFTER-WATER-LEVEL `beb6662cdcdd…`, on ASVAB-WATER-LEVEL and the secure Test pair | **CONFIRMED: TAKE**, in that order only. The cut to use |
| TEACHER-SEES-NO-COUNT-FOR-A-STUDENT-NOT-COUNTED `679743dd0540…`, on `df50a21a8c9c` | **TAKE**, once the owner says yes and CI's browser jobs are in |
| APPROVED-ELEVEN-TOGETHER `40cd9ac99504…` and EDITOR-TWO-TOGETHER `bdf9e138bb0c…`, on `df50a21a8c9c` | **CONFIRMED: TAKE**, each, once the lane's platform suite, first load and CI's browser jobs are in. It is exactly the eleven audited files. One of the eleven (row 156) says more than the page the owner said yes to. The eleven are replaced by the ten |
| PATH-BANK-REGRESSION-TOLERANCE.on-df50a21a8 `050909196cae…`, on SIMILAR-PROBLEM | **TAKE**, once the owner says yes (stricter marking). One paragraph of its note must be put right |
| ASVAB-WATER-LEVEL `44d725914052…` | **TAKE**, once the owner says yes to the words |
| ASVAB-2, 3, 5 and 6 AFTER-959 (`bcfeaf10e2fd…`, `fae0d470b3e6…`, `0a7d24806d8b…`, `8db7c0394dbc…`), in order on ASVAB-1 `81a3d17c6556…` | **CONFIRMED**, each; the owner's yes as before |
| The worked-example patch `088595b2b55e…` | **DO NOT TAKE.** The reasons are with the lead |
| SECURE-TEST-FACTOR-BOX-KEY, form for main with #959, `619a18daa34b…` | **CONFIRMED: TAKE**, with #959. Both changed expectations hold; the second is stricter |
| WEEKLY-PATH-NO-EMPTY-CHOICE-after-437 `cc3e8a2cb0be…`, records only, on `60a4f37aa616` over WEEKLY-PATH-SETTINGS | **CONFIRMED** |
| APPROVED-THREE-AS-ONE-LEDGER-RECORDS `614efdaff001…`, records only | **CONFIRMED** |
| STORED-RECORDS-FIT `bc9d194df5cf…`, tests only | **TAKE** |
| FUNCTION-CARDS-IN-THE-LAB `79fd49b388d3…`, on COMBINED-APPROVED-NINE | **TAKE**, with the nine's own jobs. The lead has ruled that the owner's yes to row 84 covers it |
| PATH-B-ON-WHOLE-SKILL `59c0f334f602…`, on `498674247c56` with #957 | **TAKE WITH CHANGES** (one, and it must go in): as cut, the index it writes is **over Firestore's limit**, so the write would be refused in production. Then the integrator's word and the owner's yes |
| ASVAB-1-ON-CONTENT-FIXES-2 `81a3d17c6556…`, on `498674247c56` with #959 | **CONFIRMED: TAKE**, once the owner says yes |
| ONE-SUBMIT-IN-WORK-VIEW `f74d7552c546…`, alone | TAKE on the patch as before. It is **not** in the approved nine: it waits for the owner's yes, and for browser jobs of its own |
| COMBINED-APPROVED-NINE `63685c42bde3…` on `498674247c56`, in COMBINED-NINETEEN's place | **TAKE**, once the lane's platform suite and CI's browser jobs on it are green. COMBINED-NINETEEN is retired |
| Second forms on `498674247c56`: CCMR-COUNTS `a101f1a5db14…`, QUESTION-BENCH-READS `156fedfe668d…`, QUESTION-BENCH-SUBMIT `af92b432e522…`, Q253 `ed6e7f6f8482…`, TEST-SCRATCHPAD `2d9bd0073882…`, REVIEW-ASKS-FIRST `213087a69938…`, LOADING-THE-TOOL `e23964d81806…`, STAAR-TASK-CARD-PINNED `b746feb81f9a…` | **CONFIRMED**, each. The conditions of each earlier verdict still stand |
| WEEKLY-PATH-NO-EMPTY-CHOICE `838bdd7160d9…` (polish row 417) | **TAKE**, once the owner says yes to the words and the list. One question for the owner: the choice that stays, "Your picks first, then MathMaster", does nothing either |
| WEEKLY-PATH-PRACTICE-EXISTS (Q253), cut with my change `8d75f6153d32…` | **CONFIRMED: TAKE**, once the owner says yes. Re-cut for the newest main as `ed6e7f6f8482…`, confirmed in the row above |
| LETTER-ALONE-FINISHES `7dcef7d59c60…` and its words `6cda862d4f9a…`, cut with both my changes, on `5083a3cd6aac` | **CONFIRMED: TAKE**, once the owner says yes to the wider rule and CI's browser jobs are in. **The only cut of the pair to use** |
| LETTER-ALONE-FINISHES `3f9f5fec53fa…` and its words `66224dc54f1a…`, new cut on `5083a3cd6aac` | **TAKE WITH CHANGES**, two, both tried here. The marking rule is as confirmed. The owner's yes and CI's browser jobs still stand |
| REVIEW-ASKS-FIRST `bc55a033d922…`, REVIEW-TITLE-ONCE `43c23a6a2379…`, re-cut on `5083a3cd6aac`; ASSIGNMENT-MENU-FITS `8303e9a1fd55…` unchanged | **CONFIRMED: TAKE, each**, once the owner says yes to the look |
| SECURE-TEST-FACTOR-BOX-KEY, re-cut `98497a891cb6…` | **TAKE**; the owner has said yes to the fix (Q204, by the lane's note) |
| WHOLE-BANK-CHECKER, new cut `430bdf8fcfe4…` on `6cfea1a5890e` | **CONFIRMED: TAKE** |
| PATH-BANK-REGRESSION-TOLERANCE on SIMILAR-PROBLEM `4992ef0dcf00…` | **TAKE**, once the owner says yes (it marks more strictly) and CI's browser jobs are in |
| WHOLE-BANK-CHECKER `d3d76b7b7b8c…` on the newest main `c31cb695c453` | Red there: 132 answers were not in its record. Replaced by the new cut |
| LETTER-ALONE-FINISHES re-cut and its words, WHOLE-BANK-CHECKER, on `dc8f618d28a3` | Both hold on the new main, whose marking changed |
| DEMO-ONE-PLACE `963eedc7f70d…`, the nineteenth demo patch | **TAKE.** But the search it asked for found two more overlaps, older than this patch |
| Every browser result before 14:20 UTC, 23 December | **Drawn in Inter, not in CI's font.** What I ran again and what still waits is in "The font" below. One verdict waits: WORKSHEET-3 |
| REVIEW-ASKS-FIRST `d37b66c0333a…` and REVIEW-TITLE-ONCE `dcf2fcae8952…`, cut on `0d0883f236ff`; ASSIGNMENT-MENU-FITS `8303e9a1fd55…`, unchanged | **CONFIRMED: TAKE**, each, once the owner says yes to the look |
| REPORT-SAVED-PATH-SETTINGS, third cut `863832375560…` | TAKE WITH CHANGES (one test); replaced by the fourth cut |
| REPORT-SAVED-PATH-SETTINGS, second cut `284027e227e1…` | **Not to be used.** An in-between cut; replaced by the fourth |
| PATH-A-SKILL-READS-WHOLE `7c7bd8aebab0…` | **TAKE**, on the integrator's word and the owner's yes |
| PATH-B-EXAM-INDEX `fd87beebdfc9…`, only after PATH-A | **TAKE WITHDRAWN. Not to be used:** what it writes is over Firestore's limit; see the top |
| EXAM-PRACTICE-COMES-LATER `4735afb9e206…` | **TAKE**, once the owner says yes to the sentence |
| REPORT-SAVED-PATH-SETTINGS, first cut `b8afdd3c003b…` | **Not to be used.** TAKE WITH CHANGES; replaced by the fourth |
| WHOLE-BANK-CHECKER, cut `d3d76b7b7b8c…`, on mains up to `dc8f618d28a3` | CONFIRMED there; not on the newest main, see the top |
| LEDGER-REPAIR-PAIR-TOGETHER `38e5595f2b3b…` | **TAKE**, only in one pull request with its two partners |
| COMBINED-NINETEEN `3a0e226db4b7…` and ONE-SUBMIT `1437731fcc47…` | **Void.** CI's Stage 4 certification job is red on them; re-cuts are coming |
| COMBINED-NINETEEN, second re-cut `3a0e226db4b7…`, ONE-SUBMIT `1437731fcc47…`, BUILDER-OPENS-EMPTY `718bcb41569e…` | CONFIRMED. **Void for the first two**, see the top row; BUILDER-OPENS-EMPTY stands |
| The other eight, cut on the new main: `2a8d30bb1264…`, `5e50ea38d115…`, `f138404e8bfb…`, `7752cb25272b…`, `2040cb1e2ba9…`, `e593269c9b8c…`, `c0638cee0daf…`, `597c6c91ad44…` | **CONFIRMED: TAKE**, each, once the owner says yes |
| REVIEW-ASKS-FIRST `e34352b38b52…`, REVIEW-TITLE-ONCE `a7e0900e8d42…`, ASSIGNMENT-MENU-FITS `8303e9a1fd55…`, cut on `c9734b4b6bbe` | CONFIRMED; the first two are replaced by the cuts in the top row |
| WEEKLY-PATH-SETTINGS-STAY-WITH-THEIR-CLASS `55ed974b8c05…` | **TAKE**, once CI's checks on the new main are in |
| WEEKLY-PATH-TEACHER-SEES-THE-GIVEN-WEEK `05bde29887c0…`; on it TEACHER-IS-NOT-GREETED-AS-THE-STUDENT `127cb922e6fe…`; PLANNED-IS-NOT-THE-GIVEN-WEEK `4521595a27e2…` | **TAKE**, each, once the owner says yes and CI's checks on the new main are in |
| LETTER-ALONE-FINISHES, re-cut `cebaa97c8c26…`, and the words after it `8ca1e400c053…` | **TAKE**, once the owner says yes to the wider rule and CI's checks on the new main are in |
| ASVAB-FIVE-ON-MAIN, re-cut `3bcfc241797f…` | **CONFIRMED**; the owner's yes as for the five |
| Look-back, part 2 | **Two more weaker checks**, in WORKSHEET-2's first cut and REVIEW-ASKS-FIRST. The second is now TAKE WITH CHANGES |
| Look-back at edited checks, part 1 | **Two weaker checks found**, in ANSWER-BOX-EMPTY-UNDER-EXAMPLE and COMBINED-NINETEEN. Those two are now TAKE WITH CHANGES |
| COMBINED-NINETEEN, re-cut `a5dd4c57e5d8…`, and ONE-SUBMIT-IN-WORK-VIEW, re-cut `e16dd83925d3…` | **TAKE WITH CHANGES** (one, tried: the mark moves along its line in two files, or two `tests/tools` tests go red in CI), once the owner says yes |
| STAAR-TASK-CARD-PINNED, re-cut `3cbf63317788…`, and POINT-CARD-SAYS-X-ONCE, re-cut `2ae343eab437…` | **CONFIRMED: TAKE**, each, once the owner says yes |
| LETTER-ALONE-FINISHES `c78b921aa4dd…` (and the words after it `8ca1e400c053…`) | NOT YET (three `tests/tools` tests red); replaced by the re-cut |
| COMBINED-NINETEEN, first cut `39db6ce5765e…`, and ONE-SUBMIT-IN-WORK-VIEW, first cut `40f4b45a279f…` | TAKE WITH CHANGES (one); replaced by the re-cuts |
| ANSWER-BOX-EMPTY-UNDER-EXAMPLE `405cbffd3c91…` | **TAKE WITH CHANGES** (one check made as strict as main's, tried), once the owner says yes. Was TAKE |
| CORRECT-KEEPS-THE-WORK `2b894445c360…`, STAAR-TASK-CARD-PINNED `51d82a0b9d87…`, MAPPING-CIRCLES-IN-THE-OVAL `c30bea02705f…`, REGRESSION-TABLE-DRAWN `5a57a842ab4b…`, CALCULATOR-POINT-HINT `89da455a3fc4…`, POINT-CARD-SAYS-X-ONCE `292995bed9ba…`, LOADING-THE-TOOL `62c422071892…`, BUILDER-OPENS-EMPTY `70435f03cc42…`, MATH-SAMPLE-PALE-IN-DARK `446db9f26801…` | **TAKE**, each, once the owner says yes |
| RECEIVED-COUNTS-QUESTIONS, re-cut `159c0c5172f4…` | **CONFIRMED: TAKE**, once the owner says yes |
| The same patch, first cut `37a522df6aae…` | TAKE WITH CHANGES (one); replaced by the re-cut |
| CASE-REVIEW-UNFINISHED-COUNT `96bd1c59a34c…` | **TAKE**, once the owner says yes |
| WHOLE-BANK-CHECKER, last cut `236c7528e8dd…` | **CONFIRMED: TAKE** |
| TEST-SCRATCHPAD-KEEPS-DRAWING `3b2dc93ef8b0…` | **TAKE**, once the owner says yes; the lane's full suite is now in |
| CCMR-COUNTS-LESSON-EXAM-QUESTIONS, re-cut `73f6db796908…` | **CONFIRMED: TAKE**, once the owner says yes; best after EV-1C |
| The same patch, first cut `8f80f5aca99a…` | TAKE WITH CHANGES (one); replaced by the re-cut |
| WHOLE-BANK-CHECKER, second cut `26d70388881e…` | TAKE WITH CHANGES (two lines); replaced by the last cut |
| WHOLE-BANK-CHECKER, first cut `1ec5a6f52ad0…` | TAKE WITH CHANGES (two); replaced by the last cut |
| ASVAB-1, 2, 3, 5, 6 (`cd2942f8bb35…` to `8ff0a56f818b…`) and ASVAB-FIVE-OVER-CONTENT-FIXES `606283a70be3…` | **TAKE**, each, once the owner says yes |
| Does CONTENT-FIXES-4-EXPLANATIONS `fe6c079eb7ba…` still make a right solution wrong? | **Yes.** The draft fix `bf038aec29b3…` cures it |
| WORKSHEET-3-PAGE-FLOW `a9c934d1bdd8…`, on patches 1 and 2 | **Waits: measured in Inter.** Was TAKE, once the owner says yes; one test recommended. Read whole before it moved to the worksheet audit |
| QUESTION-BENCH-READS-SECTIONS re-cut `222d86a4df3d…`, QUESTION-BENCH-SUBMIT-COUNTS re-cut `faf3efd6cff0…`, HONORS-MIX-READS-SECTIONS re-cut `aa73e0debb1b…` | **CONFIRMED**, each; still the owner's yes |
| WORKSHEET-2-ANSWER-KEY `13b236a05448…`, on worksheet patch 1 | **TAKE WITH CHANGES** (one, tried), once the owner says yes; no wrong answer found |
| DEMO-TRUE-SCREENS `b16400051eec…`, on the preview branch | **TAKE** |
| QUESTION-BENCH-READS-SECTIONS `f0923eed236d…` | **TAKE WITH CHANGES** (one line), once the owner says yes |
| QUESTION-BENCH-SUBMIT-COUNTS `66d6fa801d00…`, HONORS-MIX-READS-SECTIONS `a7bc72f2222c…` | **TAKE**, once the owner says yes |
| LETTER-ALONE-FINISHES `35e275483f5c…` and the words after it `7764c44e2183…` | Was TAKE. **Withdrawn: see NOT YET above** |
| SOLVER-SUPPORT 5C, 5D, 5E on `5f52032a` | **TAKE**, each |
| WORKSHEET-1-NUMBER-LINE `2852ebe6b9d3…` | **TAKE**, once the owner says yes |
| SOLVED-BOARD-WORDS `f6b79031b312…` | **TAKE WITH CHANGES** (four), words to the owner; a live Solver Race marking fault found beside it |
| SOLVER-SUPPORT 0, 3A, 3B, 4 (restack on `3c11bfce`) | **CONFIRMED** |
| SOLVER-SUPPORT 1, 2, 1B, 5A | **TAKE** |
| ASSIGNMENT-MENU-FITS `c6cbdd515e64…` | **TAKE**, once the owner says yes to the look |
| ASSIGNMENT-MENU-EDIT-QUESTIONS `fe26a2397e74…` | **TAKE, words to the owner**; two old mentions must follow it |
| REVIEW-FIRST-BOX-QUIET `f613ec960deb…` | **TAKE**, once the owner says yes to the look |
| REVIEW-FIRST-BOX-WORDS `c8b54a4b7a7f…` | **TAKE, words to the owner** |
| Design page: the parent login, last tip (`23a9d437b88e`) | **CONFIRMED but for three things** today's records cannot answer |
| The same page (`05930ac4ff98`) | **CONFIRMED** |
| The same page (`04c9f062fe17`) | **CONFIRMED but for the limits**: the count does not see what a graph loses, and that reaches the 95% line |
| Design page: the parent login, with the count as a file (`672fd2b43945`) | **CONFIRMED but for the count's one blind spot**: 8 questions called whole are not |
| The same page (`92f7517cf9d8`) | CONFIRMED, with three small corrections; I missed the blind spot above |
| Design page: the parent login, corrected (`390fbba45cc5`) | **CONFIRMED but for two sentences** |
| The same page, first read (`ebf63a25ce1e`) | Corrections; all made but for the two above |
| PACING-PLAIN-WORDS, re-cut `dcaa79376df0…` | **TAKE, words to the owner** |
| REVIEW-ASKS-FIRST, re-cut `1aeaba4d5d9b…` | **TAKE WITH CHANGES** (one check made as strict as main's, tried), once the owner says yes to the layout; and it no longer applies on `c9734b4b6bbe`. Was CONFIRMED |
| OLDER-LESSON-WORDS, re-cut `e3ec1512ebf3…` | **CONFIRMED: TAKE, words to the owner** |
| REVIEW-TITLE-ONCE `3876bcf5b039…` | **TAKE**, once the owner says yes to the look |
| SOLVER-SUPPORT 5B, second re-cut `8a678eb6305f…` on `870b3d78` | **CONFIRMED**: the TAKE stands |
| SOLVER-SUPPORT 5B, re-cut `4ee2621c98df…` on `870b3d78` | **TAKE**; the wording change beyond the order too |
| SOLVER-SUPPORT 5B, first cut `e35999ab950b…` | TAKE WITH CHANGES (two); replaced by the re-cut |
| GRAB-THE-GRAPH 01 `b5f1e00a8a3e…` | **TAKE WITH CHANGES**, switch off: cut the file again with the lane's own two later commits |
| GRAB-THE-GRAPH 02 `35f2d278e973…` (CI runs the browser check) | **TAKE**, on top of 01 |
| Grab the Graph, teacher side | No patch exists and none is needed: no teacher file is changed |
| SOLVELITERAL-KEEPS-ITS-KEY | **Not cut.** No verdict |
| IMPORT-KEEPS-EVERY-NUMBER | **Not cut.** No verdict |
| The analyzeData fault | **Not cut.** No verdict |

## Polish notes

Seen in local builds with made-up data, at 1366x768, drawn in Inter. Newest first.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Assignments, an assignment's menu, Review / Edit Setup | The line under the heading says the lesson's title twice: "title · Existing · title" | yes | teacher | `src/app/teacher/TeacherWorkspace.jsx` line 495; on main today. REVIEW-TITLE-ONCE mends the Library's line only | a lesson imported in the made-up school |
| My Math Path, College & Career, search for a skill the class has not reached | One row says "Not started · Start assessment practice" and, under it, "Not available" | no | student, teacher | the row in `src/components/student/CCMRHub.jsx`; the words are in `src/platform/ccmr/assessmentFidelity.js` lines 138 and 139; on main today | a made-up Grade 8 student on a test page |
| STAAR view, System Settings, a color choice with light text (White on Black, Yellow on Blue, White on Red), then type in a math box | The typed answer is dark gray on black, dark blue or dark red: almost invisible | yes | student | the box keeps the ordinary text color `--mm-input-text`; the choices are set in `src/components/staar/StaarShell.css` lines 87 to 95; on main today | the made-up STAAR lesson of the browser drivers, "25" typed |
| Case review, "What needs attention?", an assignment that is not open yet | Its status reads "Scheduled · still open" | no | teacher | `src/components/teacher/caseReview/CaseAttentionTab.jsx`, the Status cell; on main today | a made-up case with one scheduled lesson, the tab on a test page |
| Solver Race, a round with the letter on both sides: subtract, add, divide, and press Keep as written each time | The board says "solved" and "Solved — sending your answer…", then the server marks it wrong | yes | student, visitor | `gradeSolverRaceRelation` in `functions/shared/solverRaceEquivalence.mjs`; on main today | rounds as the race deals them, on the auto-submit test page |
| The step solver, no patch needed: `3w + 9 = 2w − 16`, subtract 2w, then 9 | "The requested variable is isolated. The equation is solved" while the board still shows 3w − 2w = −9 − 16 | yes | student | `equationIsSolved` in `src/platform/algebra/committedEquationFacts.js` | an equation typed by hand on a test page |
| The solver support panel (cut 5B, on no screen yet), after a finished move | "Your result: w = -(9)-(16)" where the board shows −9 − 16 | yes | student | `solverSupportResult` in `src/platform/algebra/solverSupport/SolverSupportPanel.jsx` (on the lane's branch); **mended in the re-cut of 5B** | the same |
| Transformations Lab in the student app, Grab the Graph on: Continue on the assignment, before scrolling | The question opens part-way down: the equation, the boxes and the top of the grid are under the bars and the pinned task until the student scrolls | yes | student | not known | the in-memory school, one made-up absolute value match |
| The same screen, after one scroll | Slices of the page show between the top bar, the question bar and the pinned task: half of "Transformations Lab" and half of the "Open Work View" button | yes | student | not known | the same |
| Transformations Lab after a wrong Submit (one-question test page, not the app) | Two messages under each other say the same thing: "Not yet", then "Not quite" in a red box | no | student | `src/tools/transformations/TransformationsLab.jsx`, `feedbackBlock`; the red box's file is not known | one made-up match question |
| Transformations Lab, Grab the Graph on, as the question opens | The names "vertex" and "arm" sit on the axis numbers and the target line | no | student | `src/tools/transformations/grab/GrabTheGraph.jsx`, `place` in `handle` (on the lane's branch) | the same |

### LIVE-CHALLENGE-LOCK-IN-SIGHT, second cut: TAKE once the owner says yes

**A mistake of mine, put right.** At 20:55 I gave this file "NOT YET" as the cut I had read before. The lane's page said it "applies unchanged", and I took that to mean the file was unchanged. I had not compared the two. The lead asked, and I have now read it.

**Covers:** `claude/lane-chromebook-heights-new-views` at `6a121bfd8`, sha256 `c18df4f7d70edd3132b6cdd54f70e856c8e1c7ce6fb26b1a7837d4d779ad51f6`. On `692792e8d1e6`: tree `e6e3a8f5eb00`; ledger 0; its own tests and the ledger's 17, 0 fail. First load by content: 0, 0, 0.

**In the browser,** 1366 wide, the app's own student screen with the name bar on it, a round open, my sealed network, nothing reached a real host. Where "Lock In Answer" ends, in pixels:

| Question | Today's view | New view | New view on the base |
| --- | --- | --- | --- |
| one line | 489 | 546 | 717 |
| one line with maths, as the check opens it | 491 | 548 | 717 |
| one line with a fraction | 503 | 560 | 728 |
| two lines at 768 tall; three when the window is short | 546 | 603 | 749 |
| a typed answer | 449 | 506 | 629 |

- So at 560 tall the button is in sight in today's view for all five, and in the new view for all but the longer question. On the base it is in sight for none of them there.
- No choice is cut, none is under 40 pixels, none lies over another or over the button, and nothing scrolls sideways. At 768 nothing moves.
- At text a quarter larger, today's view: a one-line question fits at 560.
- The check now runs in the app, under the name bar, with a line to spare. Green on this cut at 633, 600 and 560; with the base's styles put back, red at all three. It opens today's view only. With the new line that puts the question beside its standard taken out it stays green: that line is not held by a check.

**For the owner's question, one thing to know.** The words now sit in a column beside the standard and kind, so a question can take a line more than before. A question of two lines that becomes three ends 3 pixels below a 600 window in the new view, and its button is almost wholly below at 560. "One or two lines" is true of the lines as they then fall. Every question I tried still ends higher than on the base.

**In plain words, for the owner:** in a Live Challenge on a short Chromebook window, may the spacing be tighter, and the question start beside its standard and kind, so that "Lock In Answer" is on the screen with the choices?

**Not run:** the lane's four jobs, other browsers, a round sent to the emulators.

### Contacts and follow-ups, my change in: CONFIRMED

**Covers:** `claude/lane-polish-top-twenty` at `d37df983b`, sha256 `acd0b7073d8a1a189f4cf7e5ce5eb9294c7aae967c05904528c2654ff05703c9`, on `692792e8d1e6`. My tree `1cc36835faf1`, the lane's. Ledger 0.

- The list is at the end of `parentContactCenter.js`, letter for letter; the small file is gone, both imports point there, and its record moved. No other line of code, test or note differs from `188b0b0d653d`.
- The seven runs on the real Firestore library and rules, again on this tree: the words are kept in 7 of 7, 29 of 29 checks. Near tests 74, 0 fail; the stored copy's own, 23, 0 fail.
- First load is the lane's figure here, 0, 0, −19; it is what I measured for the same placing on the base before.
- **Not run:** the lane's jobs.

### The set of fifteen with both changes in: CONFIRMED

**Covers:** `claude/lane-polish-fixes-question-screen` at `5eceac968`, on `28507a816231`: SET-OF-FIFTEEN `83136ce69e2b48a4202111c86556d0ce0a4a8f23e0d8dae2b517e64a2bda114d`, tree `2c1041b7286d`; ONE-SUBMIT-IN-WORK-VIEW `7f7c1913cb9e97c2bfa88fdc98443cffcbf5986755a6140bf99daa8b63453560`, tree `b12f4cda2cb9`. My trees, the lane's. Ledger 0 on each.

- Only the two test files moved, as I wrote them. No app line, note or record differs.
- `oneSubmitInWorkView`, run whole on this tree in my sealed network: green, 13 kinds pressed. Near tests 173 and 74, 0 fail.
- First load by content, measured here: 0, 0, 0.
- **The eleven** (`7a7205889ec4`): the lane's five browser jobs are green on `92c7fee40ce2`. The base has since changed Work View's side list, which the set's own style lines share a screen with, so I ask for `polish-screens` on `28507a816231` itself. The other four need not be run again for my word.
- **Not run:** the lane's other jobs.

### D5 and D7: TAKE, both; the robots' label: TAKE once the owner says yes

**D5. Covers:** `claude/lane-chance-failures` at `376529504`, sha256 `093d2450c456b2a2eb9d0bce7bc4ca022c5329962fade93ebaeefa08ddf1dd94`, on `28507a816231`: my tree `6d7552e4c02c`. Ledger 0. The secure Test comparison of the two student views now waits, 15 seconds at most, for a passing notice to go before it reads either view. What it compares is the same and whole; that the notice comes is still a check of its own; a notice that never goes is read. Its count of integrity events is unchanged, and a red now lists what the browser said. I ran the driver at 1366 on this tree in my sealed network: 84 of 84. My two faults, a shorter wait and a comparison that always passes, are red. Near tests 17, 0 fail.

**D7. Covers:** the same branch, `58072d77b6649e1a3b822a4843399d13194649895a1c0295b8e9a2980a2affa3`, my tree `106044c4e502` (the lane's `020b554c0766` is on `692792e8d1e6`). Ledger 0. It only listens to presses and adds to the words of five findings; each check asks what it asked. My three faults are red. Near tests 19, 0 fail. I did not run the rush driver: it needs the emulators, and the lane ran one scenario of it.

**COMPARE-ROBOTS-UNIT. Covers:** `claude/lane-answer-checker-survey` at `7b318e3dc`, sha256 `8100db9699ef7ec79cade3bdb7d1a2aa23e759ced8284084d8d5deb48e47a155`, on `28507a816231`: my tree `a0f44fa506ca`. Ledger 0.
- One label of one new grade 8 question: "Feet more each second" becomes "Feet more each second (feet)". The marking takes a number with the unit its label shows, so "3 feet" and "3 ft" are now right. "3 meters", "4" and "4 feet" stay wrong. No marking line changes.
- Its test makes 40 versions and works the answer out from the graph and the words; with the old label it is red. Both copies of the bank are the same file, and the release's checksum is that file's. The choice boxes and every test naming the release: 39, 0 fail.
- `familyVersion` stays 1. That is right only while the question is not yet given to anyone, so it should go out with or before the release that brings the question.
- **With the regression patch** (`f08f0574a3c7`) the release's name and its records clash. The second of the two needs a cut, by the release's own build.
- **In plain words, for the owner (N57):** on one grade 8 question, may the box say "Feet more each second (feet)", so that a student who types "3 feet" is marked right?

**Not run:** the lanes' jobs.

### D5, second cut: TAKE

**Covers:** `claude/lane-chance-failures` at `3cfb3e69d`, sha256 `573448a2eedac23783d16feb41c56579d297374c1a0d6c788b14e236a00fc1c3`: tree `07a3c9ac229c` on `92c7fee40ce2` and `8e22493b7995` on `692792e8d1e6`, the lane's; `76f32bb37e2d` on `28507a816231`. Ledger 0. Tests only. Against the first cut: one wait before the events are counted, and a test of it.

**What the wait does.** Where the browser ends full screen after its question about leaving, the event comes a moment later. Each view is now counted once full screen has ended, and 0.3 seconds more; one that stays in full screen is counted after 5 seconds, as it is.

**The lead's three questions, tried in a browser** at 1366, both kinds of Test, both views, in my sealed network, nothing reached a real host:

| What I planted after the ways out | Counted: today, new | Result |
| --- | --- | --- |
| nothing; full screen stays | 0, 0, after 5.3 seconds | green: **the wait has an end** |
| one real extra event in the new view | 0, 1 | **red**, 4 findings, naming "the window lost focus" |
| full screen ends in today's view only, so the new view misses one | 1, 0 | **red**, 4 findings, naming "full screen ended" |
| full screen ends in both, 2.5 seconds apart | 1, 1 | green, as it should be |

- So a true difference between the two views, that one ends full screen and the other does not, is still found. If the two came more than 5 seconds apart it would be red, not passed over.
- My three faults in the driver, a shorter wait, the 0.3 seconds taken out and a comparison that always passes, are red in its unit test. Near tests 18, 0 fail.
- **Not run:** a browser that ends full screen by itself (this one does not; I made it end), the phone size, the whole CI job.
- **The lane's own remark is worth the owner's knowing, and is not a fault of this patch:** where a browser does end full screen, a student who types an address and then chooses to stay gets one integrity event. Nobody has tried a real Chromebook.

### The two keyboard patches cut again, and their records file: CONFIRMED

**Covers:** `claude/lane-chromebook-heights-new-views` (read at `96964ba5d`), after its three patches I took, on `28507a816231`: WARM-UP-BANNER-CLEARS-FOCUS `ff81bd0b8241c764d5246485c3a5c2b3bf74a1075632905716eca04dd50fce98`, tree `d8a1058e5bbb`; LEFT-BOX-STAYS-PUT `34b7d85042219d78231dbde6b0583c45701796891641ec28f722d80f0073529f`, tree `deab71259f94`; HEIGHTS-RECORDS-LAST `2e31140200555e9de1487f49a4b33c4739eb255d875e2e3ce3cf3a5dda9569c6`, tree `6639a19673b9`. My trees, the lane's. On the newer tip `a76f6c2ec6d0`: `cdd5bc29f71c`, `fd05cff0f26e`, `773b70548a06`. The other three files are, by checksum, those I took.

- **LEFT-BOX:** no line of code, test or note differs from the cut I took.
- **WARM-UP:** on a screen held upright the page now leaves more room, and a check holds both numbers. My two faults in them are red.
- **The records file:** two ledger files, no code. All six in one step from the base: ledger 0. Its joined reasons keep both owner's questions as unanswered.
- **In the browser,** on the tree with everything: the lane's journeys, 17 of 17. With our longest built-in title and larger text: nothing covered at 768 by 1024, 820 by 1180, 390 by 844, 320 by 640, on two phones held sideways, or at 1366 by 560. **One size is left:** at 1024 by 768 the banner wraps to 141 pixels and 9 of the places the keyboard stops are partly under it, by about 27 pixels. With the harness's own title nothing is covered there. Not a condition: no Chromebook of this school is that wide.
- **Not run:** the lane's five jobs, which it has started again.

### The question screen's sets on the third set: CONFIRMED

**Covers:** `claude/lane-polish-fixes-question-screen` at `09d336f98`, on `1d0c8fcc1c88` (tree `8ef06aa10ad9`): SET-OF-ELEVEN `ffce9dddcbb5c4b4d685577eb8549e9597073495e474128837e834d5160f4af6`, tree `5df24bbbb7d5`; SET-OF-FIFTEEN `6b4cad6aa25c0ef747e21147b36c7ce61327ba07e6ad81e1655c716d48d03701`, tree `aa3f15cc7ce9`; LOADING-THE-TOOL `65a0b4bef45695867dbda831166d97456431db2eb22b349bfa645f12c281f36f`, tree `95a7a2f97e33`. ONE-SUBMIT-IN-WORK-VIEW `7f7c1913cb9e` unchanged, tree `9f6f1fb79b8d`. My trees, the lane's. Ledger 0 on each.

- No line of code, test or note differs in either set from the cuts I took. The records are the same in number, box and reason: 33 and 71.
- Every code and test line of LOADING-THE-TOOL is in both sets. It is for a case where neither set goes in.
- Own tests on this base: the eleven 98, the fifteen 173, LOADING-THE-TOOL 27, 0 fail. Of the app files these sets change, the base moved only `QuestionEngine.jsx`, by 11 lines: the lost-work fix.
- **Not run:** any browser on these trees. The lane runs polish-screens again on the eleven.

### PATH-UNREAD-IS-NOT-ZERO: TAKE once the owner says yes

**Covers:** `claude/lane-solver-anywhere-design` at `ead1bea81`, sha256 `2ec3197a21fa2cb64774b28fc64c582580e7d2fb4a7ff6d9ee5b7689a34543d9`, on `1d0c8fcc1c88`: my tree `15393e91c13b`. Ledger 0. I read this one because it is new on the branch; the lane has not sent it yet and its queue is still running.

**The fault is real.** When My Math Path cannot read a student's record it says so, and under that says "0 of 48 skills mastered". With the patch those counts, the empty wheel and "You haven't practised this yet." are left out until a read has answered. No sentence is new.

- **In the browser,** the record refused, my sealed network, nothing reached a real host: the lane's journey green in today's view and in the new one, for the student and for the teacher looking on. With the base's screens put back it is red on four things for each of the two.
- **Trying again after a failure** does not bring the zeros back while the read is under way: the page's own sentence stays until a read answers, and so does this. A read that fails after one that worked keeps what was read.
- My four faults in the new lines are red. The 770 platform tests in the files that name these screens, 0 fail.
- **Seen beside it, and not this patch's:** with no practice history read, Practice History says "Answers 0" and "Correct 0%", and My Progress "0 weeks in a row". In my run only the mastery record was refused, so those may have been true there. When nothing can be read they would be the same kind of claim. For the lane to look at.

**In plain words, for the owner:** when My Math Path cannot read a student's record, may it leave out "0 of 48 skills mastered", the empty skills wheel and "You haven't practised this yet.", so that finished work does not look lost?

**Not run:** first load; the lane's jobs; the page with no internet at all.

### TEST-SCRATCHPAD-KEEPS-DRAWING, on the third set: CONFIRMED

**Covers:** `claude/lane-secure-test-squeeze`, sha256 `2d6b9f928f42cf918eb05acf56ea7099cfeabb6f587970f0bf8bf0394077d4da`, on `1d0c8fcc1c88`: my tree `b7c758aaaedc`, the lane's. Ledger 0.

- No line of code, test or note differs from `2d9bd0073882`. Six records before and after, the same boxes and reasons.
- **The base's change beside it.** The question engine now keeps a drawing itself, for the question it was saved on, while that question stays open. The two do not clash: the engine asks the Test's own memory first, and its own copy is held to that one question.
- **In the browser,** the lane's hand-run driver on this tree, my sealed network, nothing reached a real host: 20 of 20. The drawing is there after Save & Close, after another question and back, and after a pause. It is gone from the page after the Test is submitted, out of time, closed by the teacher or left, and it is never in the device's storage. With the base's screens put back, the drawing is lost after another question and after a pause: the fix is still needed.
- 958 platform tests in the files that name what it touches, 0 fail.
- Small: the note says a drawing is lost on opening the scratchpad again. On this base that part is already mended.
- **Not run:** the lane's six jobs.

### Question screen lane on the launch line: row 71 CONFIRMED, N1 TAKE, row 70 TAKE

**COVERS** branch `claude/lane-polish-fixes-question-screen` at `2433706bcc`, `slice-patches/on-track-3-launch-line/`, in order: `4d40862a4e176690d1ec187c4fa9d41991cd1615ffda36f0295e9bbd05542647`, `b6983763f060eba0e796284cc7305a5d1d402bcc26be698055f8d1cef50580fc`, `fee2977d5754bf8caa4d19608abfa14584ab0dc13a41925b9d61627dd3b95e58`. Base: `b094128cc` with track 3's line to the end of step 2, tree `3626f2f704b2`. Applied from scratch: `3b556e73dd97`, `2a54613b0e61`, `0830d8f191a9`. On the line's full end `828eee887aad` the three end at `3a5159e27fd5`. All are the lane's trees. Ledger 0 after each, and 0 on the full end.

**Row 71.** Against `5cdbed2b54bc`, which I took: one line stands in another place, and nothing else outside the ledger's records differs.

**N1.** The same bytes as I confirmed before. The lead tells me the owner's yes is in: one of the fifteen under Q710, 30 December, 06:40 UTC. So it is TAKE, once the lane's jobs are green on this base.

**Row 70, read again.** Against `ced062a11c09`: one word of a note, and two places in `src/platform/student/saveStatusModel.js` written more shortly. They mean the same. I ran the old and the new functions side by side, 36,120 inputs for `saveLineIsAboutDrafts` and 101,136 for `nextSaveSubject`, with odd and missing values among them: no answer differs.

- The tests that name what it touches, and N1's: 325 pass, 0 fail.
- My five faults, each red: "blank" no longer clears a waiting answer; "held" no longer does; a grade still owed is ignored; the question the draft belongs to is forgotten; the line shows under any question.
- First load by content, against the step before row 71: 0 / −2 / −2 for the three together.

**Not run by me on this base:** a browser, the whole suite, emulators, tests/tools. The lane's whole suite and browser jobs must be green here. The lane says the owner's yes for rows 70 and 71 is in; the lead holds that record.

### Track 3's re-cut on the launch line, row 39's part (0060 to 0081): CONFIRMED

**COVERS** branch `claude/lane-polish-fixes-assignments-library` at `e0056f813d`, `slice-patches/track-sleek-look-on-launch-line/`, files 0060 to 0081; every sha256 in the folder's list checks. Both lines applied from scratch, every tree the lane's:

| base | after 0059 | after 0081 | full end |
| --- | --- | --- | --- |
| `ef6131163379` | `ca42ed692567` | `80f37357a33b` | `03906f8da25b` |
| `b094128cc` | `4ee3243cff2d` | `62c1d3e4ce2e` | `828eee887aad` |

- Against the cut I took: the same 59 files, and no source, test or note line differs on either base. The ledger's record for the question page keeps its key, box and words. One record for the STAAR styles, row 59's, is not in this part; the ledger is still 0. File 0082 is gone: it held records only.
- Ledger measured from `9c9f13f819e7`, as the launch line measures it: 0 after 0081 and 0 at the full end, on both bases.
- What moved around it: of the source files row 39 touches, only `src/components/QuestionEngine.jsx` changed on the newer base, for the late-points words behind their own switch. None of it meets row 39's lines.
- Tests near its files on `62c1d3e4ce2e`: 331 files, 3,197 pass, 0 fail.

**Not run by me on this base:** a browser, first load, the whole suite, emulators, tests/tools. Those are the lane's. The new lines in other files of the line (0026, 0052, 0053, 0056, the workflow file) are audit one's to read.

### Top twenty on the whole trial folder: CONFIRMED

**COVERS** branch `claude/lane-polish-top-twenty` at `5a36d34c37`, `slice-patches/polish-top-twenty/on-trial-folder/1-contacts-and-follow-ups.patch`, sha256 `0e28786c37964847ad89b7267418e337df51d7804497deb861c0f544d39a3ee1`. Base: `d84b42b9a5` with `slice-patches/launch-trial-other-side/` 02 to 25 and 28 to 32, tree `57992107ffcf`. Applied from scratch: `5ddfb51f50fc`, then `02546d80aa50` to `87bda281b7d3` and `422f993be340` to `1735569a69d0`. All are the lane's trees.

- Against `4b257c42c3ba`, which I confirmed: the same 40 files. No source, test or note line differs. In two ledger records, `TeacherWorkspace.jsx.json` and `gradebookTabView.jsx.json`, line numbers moved and one neighbouring line changed; every record of the patch keeps its key, box and words.
- Ledger 0 after each of the three, and 0 for the whole from `9c9f13f819e7`.
- The trial folder and these patches both touch two source files, the two above. I read the Gradebook's two changes together: this one adds the bar that brings a chosen lesson back, the folder's 22 changes the rigor line and the empty group's words. They do not meet.
- Tests near the changed files, on the tree after all three: 284 files, 3,644 pass, 0 fail, none skipped.

**Not run by me on this tree:** a browser, first load, the whole suite, emulators, tests/tools. The lane has not run the whole suite or the first load here either, and its real-rules browser job was still running when it wrote. All three are owed before the merge.

### Top twenty, contacts with nothing added to the first load: NOT YET, for one red test

**COVERS** branch `claude/lane-polish-top-twenty` at `5f4c9c3758`, `slice-patches/polish-top-twenty/on-trial-folder/1b-contacts-first-load-kept.patch`, sha256 `b478eb715a13d514d2eef74df3b18592e0ee33c7e97b6c7597ef423ff8fe4547`. Base: `c501c212b1` with the trial folder's 02 to 25 and 28 to 33, tree `9335f250c7d3`. Applied from scratch: `2b04722a5ba7`, then rows 34 to 36 `016ef88d41d4` and row 330 `38dd5c0a128d`. All are the lane's trees. Ledger 0 for each, and 0 from `9c9f13f819e7`.

**The fault.** `tests/platform/studentIdentityFoundation.test.mjs`, "historical support sessions and events resolve ids through the current roster" (line 97), is red. It reads the source between `const namedClassEvents =` and `const classAlerts =` in `StudentSupportDashboard.jsx` and looks there for the name of each event and each session being resolved from today's roster. The patch moved both into one function above that place. The rest of my near run is green: 3,648 of 3,649.

**The code itself is sound.**

- Old against new, drawn with 6,000 made-up classes, every button pressed, 4,726 records: no page and no record differs. With a fault planted, 213 of 800 and 337 of 800 differ.
- The second name lookup that is gone: 324,000 made-up names, no stored name differs.
- `source` does the same for every event handed in, a falsy one too: in the old line the event's own value already came last.
- First load: 0 / 0 / −7 against the folder's tree; `0e28786c3796` was 0 / 0 / +27 by the same tool. Both as the lane says.

**What I tried, so that no check is edited.** Keep one function for the class filter only, and leave the two name lookups where the test reads them:

```js
const inClass = (entry) => (
  classId ? entry.classId === classId : classPeriod ? entry.classPeriod === classPeriod : true
);
const namedClassEvents = useMemo(() => supportEvents.filter(inClass).map((event) => ({ …as on the base… })), [supportEvents, classId, classPeriod, students]);
const namedClassSessions = useMemo(() => sessionSummaries.filter(inClass).map((summary) => ({ …as on the base… })), [sessionSummaries, classId, classPeriod, students]);
```

With the patch's other two savings kept, the first load is 0 / 0 / −2, and the 612 tests that name this file or the pages that draw it pass, with no test touched.

**One thing to add.** With the class filter taken out of that shape, none of the tests I ran went red. The patch rewrites the filter, so it should bring a drawn test: a class's cards show that class's events and sessions only, by class and by period.

**Not run by me:** a browser, the whole suite, emulators, tests/tools. I did not put my shape through the 6,000 classes; I will do that on the new cut.

### Top twenty, contacts with nothing added to the first load, second cut: TAKE

**COVERS** branch `claude/lane-polish-top-twenty` at `abbd7c6e30`, `slice-patches/polish-top-twenty/on-trial-folder/1b-contacts-first-load-kept.patch`, sha256 `b0ef3841748b26eefd6fd867d98c218662dc5c0d98a4921b092a149661b49902`. Base: `c501c212b1` with the trial folder's 02 to 25 and 28 to 33, tree `9335f250c7d3`. Applied from scratch: `bdc5e5ce8520`, then rows 34 to 36 `02546d80aa50` to `09f36d064656` and row 330 `422f993be340` to `279a2679a234`. All are the lane's trees. Ledger 0 for each, and 0 from `9c9f13f819e7`.

- **The fault is mended.** The two name lookups are back where the platform's own test reads them, and no existing test is touched.
- **Same work as `0e28786c3796`.** Drawn old against new with 6,000 made-up classes, every button pressed, 4,726 records: no page and no record differs. With a fault planted, 183 of 800 differ.
- **The new test holds the class filter.** `supportCardsKeepToTheClass.test.mjs` draws the cards by class, by period and with neither. My five faults are each red: events unfiltered; sessions unfiltered; period ignored; period put before class; nothing shown when neither is chosen.
- Tests near all three patches' files: 286 files, 3,652 pass, 0 fail, none skipped.
- First load: 0 / 0 / −4 against the folder's tree, the same with the other two on top.

One small thing, for a later cut and not a reason to wait: the comment that begins "Historical support rows predate" now stands above `labelFor`, and belongs above the two name lookups.

**Not run by me:** a browser, the whole suite, emulators, tests/tools. Row 330 still waits for the owner's yes.

### Track 1b, the runs are in: my condition is met

**COVERS** the same bytes I took: branch `claude/lane-demo-school-filled`, now at `1230fd9f12`, where only the lane's status page has moved since `a55736a08`; base `c7d76ab2144f`; 01 to 07, 07B and 07C (tree `2810da228b3b`), then 08 (end tree `6a5a6604a05f`).

The lane reports, on the end tree: the whole suite at the normal clock 25,366 pass, 0 fail, 2 skip themselves; `tests/tools` 2,165 of 2,165; 60 browser jobs, 55 pass and 5 red. These are the lane's numbers. What I checked myself is why the five are red:

- **`real-rules-browser`.** Its journey waits for a `pattern` on the student ID box. On the base's own source the box has none; on `main` it has. So the red is the base's, not this lane's. The cure for the box must be beside this track; the lane shows the job green with it (tree `338b0616c0a9`), and the launch line already carries the cure.
- **The four forced-colours jobs.** I ran `forcedColorsSelfTest.mjs` on the bare base and on the end tree, sealed: the same red on both, in the same place, the color of math under a contrast theme. The files it reads are the same on the two trees. The lane says CI passes it and that the real certification passes in all four jobs; I did not run that certification.

**Still open, and not part of my condition:** the 16 other jobs of CI, being run on the final tree; the lane's evening-clock run, where one file ran out of memory on the base too and has no result; the whole track written again for the launch line, which I will read for what moves. CI on the merge must be green.

**08 is TAKE too.** It is DM3: Demo Experience shows whole classes of 9 to 15 made-up students with invented surnames, with no switch. The lead's board records the owner's yes on 29 December at 23:26 UTC, in the words of the patch. DM3b, no, is about the names in the demo script, not this screen's. The yes is to the words and to building; the merge is asked by number.

### Track 1b's ten on the launch line: CONFIRMED

**COVERS** branch `claude/track-demo` at `115431802`, `slice-patches/track-demo-on-launch-line/`: 7 `7264706dccf9bec06eb48307dcaa368d2dc6f242403d1d29584dc2fa25b973e5`, 10 `2ee44d5fa138a8c9d321a84731906b261ad9553ab2d4baae70023125a0254a8a`, and 8, 9, 11 to 14, 17 and 18, which are the bytes I took. Base: `af75ff2df5c7` with `slice-patches/launch-trial-other-side/`, without 26 and 27. All eighteen applied from scratch, on both bases, every tree the lane's:

| Base | Tree | after 7 | after 10 | after 14 | after 18 |
| --- | --- | --- | --- | --- | --- |
| both steps, 02 to 45 | `6b749e4c8a91` | `b555cc8c2062` | `df20403b07cc` | `1cf51fcf0126` | `65ccb558d583` |
| the first step alone, 02 to 33b | `eb7a89040faf` | `9401c5ee79ce` | `9c066ab1f474` | `560a0d95965d` | `bdfa8dcedba4` |

Ledger 0 after each patch on both, and 0 in one step from `9c9f13f819e7`.

- **7 and 10.** Compared line by line with `b2677f2ea042` and `08349fa5c48a`: no added or removed line differs. What moved is the lines around them.
- **The join in `fakeFunctions.js`, the browser checks' stand-in server.** The line's `districtSetupCallables` go in first, then ours. The line's are empty except on the page of a new district with nobody in it, and ours go in only on the demo school's administrator page, so neither can take the other's place. I walked both sides of it, below.
- **14 is DM3,** and the owner's yes is in.
- Tests: those the eighteen touch, and every one that names the harness, the made-up school, Demo Experience, the ledger or the first load: 190 files, 1,916 pass, 0 fail, none skipped.
- First load, the eighteen with both switches off: 0 / 0 / 0.
- **In the browser,** sealed, nothing reached a real host, on `65ccb558d583`: the demo school's walk; its administrator, teacher and student walk; and the line's own walk of a new district being set up. All three pass.

**Not run by me here:** the whole suite, tests/tools, CI's other browser jobs, emulators, and a browser on the first step's end. The other patches, 1 to 6, 15 and 16, are for their own audits; I applied them and did not read them.

### Top twenty, contacts with nothing more fetched by every teacher: TAKE

**COVERS** branch `claude/lane-polish-top-twenty` at `4268d6827f`, `slice-patches/polish-top-twenty/on-trial-folder/`: `1c-contacts-nothing-more-fetched.patch` `0377d93df2eb68221d3a344232cb3df77272fff6c188a846ecb39e86ee8aabd2` and `3c-row-330-progress-brief.patch` `6e55f503cf4275b47e9a55c4cb41611207b7c0c8ecb3642cb05c3b9f46ce1f05`. Base: `55d8256278` with the trial folder's 02 to 33b, without 26 and 27, tree `0843f23d9c94`. Applied from scratch: `fdffdbf18a89`, `3062b61d13a8` (rows 34 to 36, unchanged), `20714e5a2195`. All are the lane's trees. Ledger 0 for each, and 0 from `9c9f13f819e7`.

**1c against `b0ef3841748b`, which I took.** Three things moved, and nothing else in source:

- `storedCopy.js` asks a value on the page, `globalThis.mathmasterUnsavedContacts`, and no longer imports the contacts' module. The module sets it in `change()`, the one place its list of kept contacts is ever changed, so the value and the list cannot part. Before the module is loaded there can be no kept contact, and an unset value says so.
- The comment I named is back above the two name lookups.
- A new test holds what `storedCopy.js` may import.

**Broken on purpose, each red:** the value stays true once set; is true only above one; is never set; is not asked; is asked by another name; the import is put back. `contactRefusedElsewhere.test.mjs`, unedited, holds the first five.

**In the built site** the file `storedCopy` becomes no longer brings `parentContactCenter`; on `b0ef3841748b` it did. First load: 0 / 0 / −27 after 1c, the same after all three.

**What is still fetched that was not before:** `ParentFollowUpRows.js`, 924 bytes here, on teacher Home while the page is idle. It is not in the first load. That one is for the lead to rule on, if it has not been.

**Row 330's file** against `422f993be340`: one ledger record moved. No source, test or note line differs.

- Tests near all three patches' files: 340 files, 4,115 pass, 0 fail, none skipped.

**Not run by me:** a browser, and so not the lane's table of what is really fetched; the whole suite; emulators; tests/tools. The lane says its counting script has not run in the exact form it is pushed in.

### Row 71 joined with row 30's eleven: CONFIRMED, records only

**COVERS** branch `claude/lane-polish-fixes-question-screen` at `f025e7adea`, `slice-patches/on-track-3-launch-line/1-ONE-TRY-SAID-ONCE-AFTER-ROW-30.patch`, sha256 `b735e7efd1dc800d9b1fb4841702e211ee714bc376f53de2fbcb4fb0570f23d9`. Base: `b094128cc` with track 3's line to the end of step 2, tree `fcd18f39c50e`, then row 30's eleven from `claude/lane-polish-student-screens` at `609cf0a2f`, tree `076285297981`. Applied from scratch: `a8022ff8b7dd`, then N1 `8201816e5f1a`, then row 70 `6cbcf63772a7`. Every tree is the lane's, the eleven's own among them. Ledger 0 for the joined file alone, and 0 from `9c9f13f819e7`.

- **Against `4d40862a4e17`:** the same eight files, and the same added and removed lines everywhere, the ledger's too. Only the lines around one ledger record, `src/QuestionEngine.jsx.json`, are others. I saw the old file stop there and nowhere else on this base.
- **Do the two sets meet?** Both change `QuestionEngine.jsx`. Row 71's words stand before the only try of a choice question; the eleven's question about an unchanged answer comes after a miss, where another try is left. They cannot be on the screen together. The held Enter and the way back touch other lines.
- Tests near the files of both sets, on the end tree: 546 files, 5,556 pass, 0 fail, none skipped.

**My condition on row 70.** The lane reports all seven browser jobs passed on `51e32a0ee956`, one on its second run: `grabTheGraph.mjs` timed out on opening pages, and did the same once on the line without these patches. It reports one red in the whole suite, `firstLoadChunks.test.mjs`, which is track 3's and since mended; it passes here on this end. On those reports my condition is met. That browser check comes and goes and is not explained: CI's own run on the merge must be green.

**Not run by me:** a browser, the whole suite, emulators, tests/tools. I applied row 30's eleven and did not audit them.

### Row 85 on the whole trial: CONFIRMED, TAKE for contacts and row 36

**COVERS** branch `claude/lane-polish-top-twenty` at `18f0496f28`, `slice-patches/polish-top-twenty/on-whole-trial/`: 1d `d8d4c6695f0054f364f534dc4486ecec7e4ab541bd3fb97e85c0efc467a868f1`, 1d2 `58430efc94696dc69e6a5adbb783715bae79dd85db9feb441115d7cde5f2d43a`, 2d `6d58f8786d12350be0c21dccdfe1cfc7382d1058f91f6629b627ee1d9b4db8b3`, 3d `209e40e54bd481b096d07bfb946562968eb6588400cde27f13256f0a065350d8`. Base: `3c48a26ae7` with `launch-trial-other-side/` 02 to 61, the pair 26 and 27 kept off, tree `c6e8e9b791d1`. Applied from scratch: `b412328a94cf`, `4cfea409787b`, `5125a5546da3`, `265c8cc9e82f`. All are the lane's trees.

**What moved from 1c.** The same files. The join in `ParentContactCenter.jsx` keeps both sides whole: the visitor set's title, and contacts' way of showing what was written. The form no longer fetches the notice for itself; the workspace hands it in, the same one it had, from the same place.

**Is the notice still given in every case it was? Yes.** The condition and the words are the same, and the form is drawn in one place only, which hands the notice in. Six faults of mine, each red: not handed in; never given; given to another account on the same page; given while the form is in sight; not given for a refusal; not given for any other failure.

**The two edited tests** are the lane's own, on nothing of the line's. What they expect is the same; one new test holds that the workspace hands the notice in.

**The one byte on student Home is the tool's.** On the trial's own tree, with none of this in it, I changed one word of the Contacts screen five times, each word of the same length: two gave 0 and three gave +1, by the order in which the build lists two files named `QuestionEngine`. With these patches: 0 / +1 / −24. With file names masked, no file of student Home differs.

**Ledger.** From `9c9f13f819e7`: 0 on the trial, 1 after 1d alone, 0 after 1d2, 2d and 3d. So 1d and 1d2 land together. One line of the lane's page to put right: 1d2 measured from 1d alone is 1, not 0. That is what a joined record does here, and harms nothing.

**2d** is the medal half of `02546d80aa50`, line for line. **3d:** source and test lines are 3c's.

Tests near the files, on the end tree: 344 files, 4,175 pass, 0 fail, none skipped.

**Not run by me:** a browser, the whole suite, emulators, tests/tools. I did not measure again that the trial's 58 does the work of rows 34 and 35; that is the lane's.

### Rows 71, N1 and 70 on track 3's fifth step: CONFIRMED, records only

**COVERS** branch `claude/lane-polish-fixes-question-screen` at `07519a4fd0`, `slice-patches/on-track-3-fifth-step/`: `37158ee7e9c32d8bf49127f5d8a34313dc31e8f78d662510589208d9ba17e277`, `13222b0daad98e5e3fda78de8171a34e244c5d2ee44bfce69fdcd1e1e44acc23`, `8686f47e287918ede14e9685d92c4265fc3afb435c73deb633a1df0915e498d8`. Base: the trial above with `slice-patches/track-3-fifth-step/` from `claude/lane-polish-fixes-assignments-library`, tree `af1c704c6df7`, rebuilt here. After each: `6a490fe8008c`, `fe1fcc63165a`, `30e3951971ab`, the lane's trees. Ledger 0 for each, and 0 from `9c9f13f819e7`.

- Against the cuts I took: no added or removed line of source, test or note differs. In the ledger one record of N1 stands beside a neighbour; its key, box and words are the same.
- Tests near the files, on the end tree: 447 files, 4,845 pass, 0 fail, none skipped.

**Not run by me:** a browser, first load, the whole suite, emulators, tests/tools. Track 3's fifth step I applied and did not audit.

### A note on how I read the ledger

A loop of mine printed the wrong exit code for one patch at a time in two of today's sections: contacts 1c, and track 1b's ten on the launch line. I ran each again. What those sections say stands: 0 for each of contacts 1c's three, and 0 from `9c9f13f819e7` after each of track 1's eighteen, on both bases. Measured each from the one before it, three of track 1's that are not mine to read (6, 15 and 16) are 1, on both bases.

### Track 16, patch 3, synthetic division: TAKE, once the owner says yes

**COVERS** the same branch at `60663889ef`: `03-SYNTHETIC-DIVISION-FORMS-WRITTEN-ANOTHER-WAY.patch` `57b0f2aacd09a347bd0bdab52fa7c31a43bcfab694c06c67d5978a83d887ad0d` on patch 2's tree, after it `d66d2ee672af`; and over the trial `d9c4bd165ae4929b00c365d5b92ed0ab8abb898b24c56968b77055721ffcfd82` on `c152a3f797b3`, after it `75071cbef9c5`. Applied from scratch, both the lane's trees. Ledger 0 from `9c9f13f819e7` on both. Between the two files only ledger records differ.

- **Off:** 11,436 answers of my own, to the lessons' questions for this tool and 398 made up: the same as on patch 2. The built site is the trial's in every file.
- **On:** I worked each division myself, then typed it with `²` and with commas. Every right one becomes right. A wrong power, a sign, a value one off, a row with a blank and `24,60` stay wrong. None goes down. Where a box takes a list of coefficients nothing changes.
- **The two readers now live in one place.** The radical workspace marks my 8,766 answers exactly as under patch 2.
- Six faults of mine: five red. **One hole in the tests, no fault in the code:** with the small `⁰` and `¹` changed over, all 75 stay green. One case with a tenth power would hold it. It can come with the next cut.
- Tests near the files: 309 files, 4,190 pass, 0 fail, none skipped.

**Not run by me:** a browser for this one, the whole suite, emulators.

### Track 16, patches 1 and 2: TAKE, both, once the owner says yes

**COVERS** branch `claude/lane-answer-checker-survey` at `60663889ef`, `slice-patches/answer-forms/`. Applied from scratch, every tree the lane's:

| Patch | On | Tree after |
| --- | --- | --- |
| 1, `ab4d7399d847a44b7ead7b433482cc723441d0e6da903cf81b98fe1b4c01e2d2` | `225bf1b91d64` | `335cb22daca2` |
| 1, `5e0f884b7efd36e2e535f5aa8a6c02d3b32e7d98846e75d1bb348c2f1d01e9a9` | `3c48a26ae7` with its trial, `c6e8e9b791d1` | `0d411d0630c5` |
| 2, `383e8390786e8f22c423637401b5148cba44bd2a48a1e664bc6f6aee8e6e15f7` | patch 1's tree | `6900e8d26a67` |
| 2, `86a10386d649bdda4c6096b67c9f6a05e52a2e8b9837945e66e8c270517d1304` | `78bd469b42b6` with its trial, `69e988a3885d`, then patch 1, `4a3cf494ddae` | `c152a3f797b3` |

Ledger from `9c9f13f819e7`: 0 on every trial tree, the trial alone too. **The suite run:** the withdrawn tree `e3b166a97b8a`, rebuilt here, and `335cb22daca2` differ by the one row in the switches page and by nothing else. The lane's whole suite stands for it.

**Patch 1, off.** 163,429 answers of my own to every typed box of My Math Path, the test banks and the lessons: every verdict and credit is the base's. The built site is the base's in all 746 files; first load 0 / 0 / 0.

**Patch 1, on.** I made each answer from the key's own values, so I knew before marking whether it was right.

- No answer that is wrong became right, and none that was right became wrong. No credit went down.
- Every right one became right: any order, with a letter or without, "or" as a word or as the sign, ±.
- It stays wrong with a value missing, added, off by one or of the other sign; with "and" in a set; with two letters; as an interval, an inequality or ≠; with a point's numbers changed over, or its letters.
- Work left to do is still not an answer: `-7 ± 1` for {-8, -6} is wrong, as `{-7+1, -7-1}` is today.
- Typed by keyboard into the app's own boxes at 1366 by 768, sealed: `x=-8 or x=-6` turns into the sign the patch reads, and is right in a lesson and on My Math Path. 13 faults of mine in the code, each red. 338 near test files, 3,882 pass, 0 fail.

**What to correct on the lane's page, and what the owner should be told.** The page says that a form the question asks for is untouched. That is true of exact values, simplest form and decimal places. It is not true of the words "as a set", "in braces" and "as an ordered pair". Of the questions whose marking would change, these ask for the form in words: 38 of 61 with a set and 25 of 93 with a point in lessons and My Math Path, and every one of the test questions.

**Owner (AC1, AC3), in plain words:** when a question says "write it as a set" or "as an ordered pair", should the right numbers without the braces or brackets still be marked right? And is the answer the same on a test?

**Three small things, none a reason to wait.**

- A school keyboard has no ± key. `+-5` is not read, so AC2's yes would help only a student who finds the sign.
- One My Math Path question has three boxes for ordered pairs that do not say so in their settings; `1, 1` for (1, 1) stays wrong there.
- The letter is not compared with the question's: `y = -8 or y = -6` is right where the question asks for x.

**Patch 2, off.** 8,766 answers of my own to the 51 equations of the lessons and 298 made up: the same as on patch 1. The site is the same in every file.

**Patch 2, on.** Every right form becomes right and nothing wrong does: braces with a value off, missing, added or of the other sign; `³` for `²`; `2,026` for 2025; a wrong decision beside a right side. None goes down. In a list `2,025` is still 2 and 25. The join with the trial's 57m keeps both: with 57m's line put back as it was, four of its own tests go red. Eight faults of mine in the patch's own lines, each red. 62 near test files, 883 pass, 0 fail. On screen at 1366 by 768, sealed, on a test page: `y²`, `{-1, 4}` and `{4}` open the two checks and are told Correct; `{-1, 5}` is not.

**The list, a first sample.** I worked 35 rows of W1 to W5 by hand from the question: each key is right, and each form it names is the same answer. The rest of the list I have not read yet.

**Not run by me:** the whole suite, emulators, tests/tools for patch 1, CI's browser jobs, and the older base's marking (I marked on the trial's trees). **Owed by the lane:** the browser jobs and the two emulator suites for 1; the whole suite for 2. A stored grade is not marked again by either.

### Fewer answer choices keep the right one, second cuts: TAKE, both, once the owner says yes

**COVERS** branch `claude/lane-reduced-choices` at `ef93426e73`: 1 `a8e07025a43a47535b748dd0db71d7f0ab996c8313e37cd1c331fb9591155106` on `564ac79e69c6`, after it `202ab3e94079`; 2 `61e48a4400e458abe6a1065c8eced41a57bb74e39d16cb4e149a651c5da6c2e7` on 1 with track 17's third cut, tree `c0c3e2158f27`, after it `d5df85618dce`. Applied from scratch; all are the lane's trees. Ledger from `564ac79e69c6`: 0 after 1 and after 2.

- **What moved is what I asked for and nothing else:** the rule reads every name a choice goes by, cuts nothing where the choices are marked themselves, and reads the three other keys; four cases more in the test; and the check in the join names the choices again, off and on.
- **On:** the same 200,000 made-up questions, the right choice lost in none (565 before). **Off:** the same 14,187 as the base, and the built site the base's in every file.
- With the switch on the first load grows by 18 / 585 / 585 bytes, measured here. That belongs in the owner's question when it is turned on.
- The lane drove one number line on its rig and shows a picture. I did not drive it.

**Owner, in plain words:** when a student's plan asks for fewer choices, may we keep the right answer and one other, where today we keep the first two even if neither is right?

**Not run by me:** a browser, the whole suite, emulators. It is not to be turned on before track 17's module is in with patch 2.

### Fewer answer choices keep the right one: TAKE WITH CHANGES, both patches

**COVERS** branch `claude/lane-reduced-choices` at `a0189b1ff6`, `slice-patches/lane-reduced-choices/`. 1, `00a7f415b877af2dd38896b6da5a9a0eb9b85113375f5cc3bedc863bb85dc1ca`, on `564ac79e69c6`, tree `544efecc0c01`: after it `741378df108a`. 2, `d169af2479a6b910567ce5d2c609133083fc1ffbe2d6c639addd9729ff04d637`, on 1 with track 17's third cut (01 to 12 and 12w), tree `83b13403f812`: after it `a71673eb066d`. Applied from scratch; all are the lane's trees. Ledger from `564ac79e69c6`: 0 after 1, and 0 after 2. Also read: the withdrawn first cut `3b3a8e386027`; the rule in it is the same, in another file.

**Off.** The questions of the lessons and 3,000 made up, under three plans, 14,187 in all: question for question and record for record the base's. The built site is the base's in every file.

**On, what I looked for: a wrong choice kept as the right one.** Of 200,000 made-up questions with the key written by name, the right choice was lost in 565. All have choices with two names, and a key that is one choice's hidden name and another's shown one:

| Choices | Key | Kept today with the switch on |
| --- | --- | --- |
| `{value: 1, label: '3'}`, `{value: 2, label: '5'}`, `{value: 3, label: '4'}`, `{value: 4, label: '6'}` | `3`, the value: the right one is 4 | 3 and 6 |
| `{label: 'A', text: 'B'}`, `{label: 'B', text: 'C'}`, `{label: 'C', text: 'A'}` | `B`, the text: the right one is A | B and C |

By reading, two more: a second right answer given in `correctAnswers` beside `answer`, and choices that carry `isCorrect` or `correct` themselves while a box's key happens to be another choice's text. No question in the repository is written in any of these ways; the rule is there for questions written elsewhere.

**Change 1, in `functions/shared/reducedChoices.mjs`.** Read every name a choice goes by, so that a clash leaves two and nothing is cut:

```js
// in place of the line that defines textOf
const namesOf = (choice) => (choice && typeof choice === 'object' ? [choice.id, choice.value, choice.label, choice.text, choice.latex] : [choice]).map(plainChoice);
if (choices.some((choice) => choice?.isCorrect != null || choice?.correct != null)) return null;
// in the list of keys, after holder.accepted
holder.correctAnswers, holder.correctChoices, holder.answers,
// in place of the line that defines right
const right = places.filter((place) => keys.some((key) => namesOf(choices[place]).some((name) => sameChoice(key, name))));
```

With it: 0 of the same 200,000 lost, the lane's own 12 tests green, the right one first in half. Add the four cases above to the test that nothing is cut when the right choice cannot be told.

**Change 2, in patch 2, `tests/platform/shownQuestionVersion.test.mjs`.** The line said which two choices are left; now it says only how many. Keep it as strict: `['one', 'two']` with the switch off, all four by name with it on. The line above it does compare the whole question with the screen's, so this is small, but a check is not to come out looser than it went in.

**The lane's other questions to me.**

- *A key given as a place:* nothing in `src` or `functions` reads a key as a place, so cutting nothing is right.
- *The "modified" record* follows what was cut; with that broken a test goes red.
- *Part-way:* I ran the lane's script: at worst 58 of 2,000 get other numbers, in a later version only, and the right one is never missing. The version a student is on keeps its numbers.
- *Ten faults of mine in the rule, on the first cut, each red.*

**On the lane's page and still true:** with the switch on the first load grows by 18 / 564 / 564 bytes. That is for the owner's yes when it is turned on. It must not be turned on before track 17's module is in with patch 2.

Tests near the files, on the first cut: 268 files, 3,184 pass, 0 fail.

**Not run by me:** a browser, the whole suite, emulators, tests/tools. Track 17's patches I applied and did not audit.

### Track 15, Algebra II lane: the hint, cut again, and the result that comes into view: TAKE, both, once the owner says yes

**COVERS** branch `claude/lane-t15-hints-algebra-2` at `7fec259e1`. TOOL-HINT `437aada71b86e47a227a4a0c69aadd0826ea6f224c48d405966da37ab1314a9e`; RESULT-IN-VIEW `8d75f603b9895f5514040910a307bb6c975a9c27045f253236fe483574d825b3`; RESULT-IN-VIEW-AFTER-TOOL-HINT `45d1c3a46abde3749a2e42da12185766f87ffabb7142155047cfa59be7706133`. Applied from scratch, every tree the lane's:

| On | TOOL-HINT | then the result | the result alone |
| --- | --- | --- | --- |
| `225bf1b91d64` | `835c66dc1974` | `106960734594` | `2ee01feac33e` |
| `564ac79e69c6` | `7dce8851df6c` | `39fc194c8664` | `b2a3ffefa40d` |

**Ledger from `9c9f13f819e7`:** 0 on the first base for all. On the launch line it is 1 with and without these patches, by the same six lines, all in `src/platform/path/pathReleaseManifest.generated.js`, which none of them touches. Measured from the launch line itself: 0 for TOOL-HINT, 0 for the result alone.

**TOOL-HINT.** Beside the record and the two places, one style moved: room for one line below the open hint. The section below stands for the rest.

**The result comes into view, off.** With either switch file as shipped, alone or both, the built site on the launch line is the base's in every file. First load with both on: 0 / 0 / 0.

**On, in the browser,** sealed, on a test page that draws the student's own session. The fault shows on a fourth tool, one the lane did not walk: on the interval number line, after a miss, none of the result was in sight at 1366 by 768 or at 1280 by 720; with the switch on, all of it is, 12 pixels above the bar. On the relation map, the data lab and a question with answer boxes nothing moves: the same place to the pixel, off and on.

**The lane's three points.**

- *The sideways guard.* I pushed the page 400 pixels to the side: put back to 0, off and on, on every tool I opened. So it is now seen in a browser too.
- *The rule in the page's head.* It names the result alone, is there once, and goes with the question.
- *Demo Experience and the simulator* draw the same component with the same two effects, so they do the same with the switch on. By reading; I opened neither.

**Six faults of mine, each red.** Tests near the files, on `39fc194c8664`: 241 files, 2,567 pass, 0 fail, none skipped.

**One limit.** A tool that shows the result inside itself is not named by the rule. Of the My Math Path tools only the regression calculator does so, and no question of the banks uses it.

**Owner, in plain words:** after a try on a My Math Path question answered with a tool, may the page move so that the student sees the result, which on a Chromebook is off the screen today?

**Not run by me:** a real sign-in, the graph and the system workspace (the lane's own walk), a real screen reader, the whole suite, CI's browser jobs, emulators, Safari and Firefox.

### The hint on a My Math Path tool question: TAKE WITH CHANGES

**COVERS** branch `claude/lane-t15-hints-algebra-2` at `e42fd373be`, `slice-patches/lane-t15-tool-hint/TOOL-HINT.patch`, sha256 `5216d3ec26e2a2da18fb471a578078c18278a12c859330ebee9f282e10f0aaae`. Base `225bf1b91d64`, tree `73912a073639`; after it `1f860ff1ff55`, the lane's tree, applied from scratch.

**Change 1, the ledger.** It is 1, from `225bf1b91d64` and from `9c9f13f819e7`; the base alone is 0. The hunk with no box is this patch's own, not the base's: the record in `docs/plans/switch-ledger/src/components/student/PathSessionPlayer.jsx.json` was written when the block was 101 lines, and it is 103 now. In place of key `108e0fb66cd0e7f3` at `+321,101` put key `128c829e298cdaa3` at `+321,103`, same box and words. Tried: 0 from both.

**Change 2, the base.** On the launch line `564ac79e69c6` it does not go on: the switches page and `vite.config.js` stop. It needs a cut there, and its sums and trees again.

**Off.** Base and patch each built from a clean checkout: 830 files, every one the same. First load 0 / 0 / 0, off and on.

**On, in the browser,** sealed, on a test page that draws the student's own session with made-up questions, at 1366 by 768 and 390 by 844. I drove two tools through three misses each: the relation map and the data lab. The lane walked three with a real sign-in.

- After the first miss: nothing. After the second: the line in the result, one button under the tool, and the sentence for a screen reader, once. After the third: all of it gone. A new question starts clean.
- Enter on the line goes to the button; Enter there opens the hint, word for word, and the keyboard is on it.
- **The lane's first question to me: does anything break when React draws those boxes again? No.** I redrew the session five times and typed over the answers, so that the result became "Your last try": the line moved with it, never twice. The third miss and the next question take those boxes away. No error in the page or the console.
- Nothing runs off the side at either size.

**Eight faults of mine, each red:** shown when closed; open from the start; the review lost; shown with no hint; the hint not able to take the keyboard; the bar not asked about; "Your last try" not a place; not folded out of the build. **One not seen by any unit test:** the spoken sentence taken out. The lane says so itself; its browser check holds it.

**Two small things, none a reason to wait.** On a phone, where a short hint ends in mathematics, its last line can be up to 23 pixels below the edge as it opens, because mathematics is drawn a moment late; a hint of ordinary length was whole. And on a phone the line is only in the result: where the foot bar covers that, the student sees it after a scroll.

- Tests near the files: 233 files, 2,517 pass, 0 fail, none skipped.

**Owner, in plain words:** in My Math Path, when a student misses twice on a question answered with a tool, may we show the hint that is written for it, as we do for questions with answer boxes, with the line "A hint is ready: Show me something to think about"?

**Not run by me:** a real sign-in, a real screen reader, the whole suite, CI's browser jobs, emulators. The lane's own runs were still going when it wrote.

## Track 16, 02b carries one browser check of main (31 December)

**Covers:** branch `claude/lane-answer-checker-survey` at `dd80e0c8788e`, `slice-patches/unworked-answers/02b-WHAT-TO-DO-NEXT.patch`, `68b1040e7ab6e034f46ef0c9c09c3d2cc75a665bd235fbf3268fba94fe7f1fd6`. Base: main `39c9edb0c258` and then `slice-patches/fractions-as-typed/` 01 to 03: tree `615c71011d1e`. Applied from scratch: `aa31613c1ecf` after 02b, `974c0b1a035e` after 08, `e8899d5488cc` after answer forms 04, all the lane's. Ledger from main (`--base 23f5bdcca`): 0.

**Verdict: CONFIRMED.** Against `2162a83e64f4`, one file is added, `tests/browser/fractionTemplateGrading.mjs`, and no other line differs.

**The edited check, in words: not loosened.** It answers "Simplify 2/6" with 2/6. On main it asked that this be graded wrong. Now the box holds the entry, so nothing is graded. The check asks for more than before: Submit off, nothing graded, and the exact sentence. Where the key is itself not in lowest terms, the entry is still sent and must still be graded wrong. This is the test following the owner's yes to 01 and to 02b's sentences, so it lands with them.

I ran it three times in the sealed browser, on the end of 08:

- **As edited:** 104 lines, 0 fail.
- **Main's own copy:** 4 fail, all at that one place, two on the Chromebook and two on the phone. The other 100 pass.
- **As edited, with the sentence taken out of the code:** the same 4 places fail, and the other 100 pass.

**Any other browser check that types the question back?** I found none. I held every quoted text in the 668 files under `tests/browser`, 57,028 of them, against every question in the same family of files, by the rule's own reading. The rest of what it found is the equation a step-by-step question starts from, the text of a question, or an answer that is only shown to a teacher. For an unsolved inequality I read every one that is typed: each is its box's own key, or is typed in the graphing calculator.

**Unit tests of the rules on this end:** ten files, 171 tests, 0 fail. **Not run by me:** the whole unit suite and the other browser jobs, `responseInspectorJourneys` among them. `fractions-as-typed` is not in my word.

## Track 15, the two tool patches: the runs are in (31 December)

**Covers:** branch `claude/lane-t15-hints-algebra-2` at `46c01c10f`, `slice-patches/hints-join/` 16 `a381b5fb05522f037fb9d37306d1984ab82e000e028612bce9449541c080e0e0` and 17 `0dd83d715d5a80f8a453757e3d54ff15aec82b0f34cf5af92e8334c9c8174ca3`, the sums I confirmed. Base: main `06614a7ee2e2`. I applied the 17 files from scratch in name order: tree `ee900e707cdf`, the lane's.

**By the lane's page, not by me:** the whole unit suite with the tools tests, 27,282 tests, 0 fail, 2 skipped because they need an emulator. The browser jobs for these screens, green with both switches on and off, some of the switch-off ones on the main just before this one. My Math Path's emulator journey, 54 of 54 both ways. The lane also lists the browser jobs it did not run.

**Verdict: CONFIRMED.** What I waited for is in. The owner's yes is all that is left from me. Files 01 to 15 are still not in this word.

## Track 16 on main, my changes in (31 December)

**Covers:** branch `claude/lane-answer-checker-survey` at `dda9dcecd9a8`. Base: main `666581f983f9` and then `slice-patches/fractions-as-typed/` 01 `0e2dc06006da…` and 02 `1784638c8336…`, which are audit one's: tree `de8da716f5e6`. Applied from scratch in name order, 09 left out: every tree is the lane's. Ledger from main (`--base 23f5bdcca`): 0. New sums in full: 01 `e975fa978d284a9e81fba285000fefa7807128c6ca6ff30c8f5d5ba8d5eb0419`, 02 `872feb59544933f4236f55af2a91afc6d80c13cf28ac277ebb070e15d1506526`, 02b `2162a83e64f4dc54f13cb58401dedd48b2752fdc1153d0dd7bdc64f564fb7a6e`, 07 `2f6316134656ffab78760f9f867b277df864d3aa8debeebbb71ff436365c4c04`, answer forms 01 `3d14e9572cb6cc86d47f039abaa16d0fbff60058a864dfd1e82b396462c453af`. The other four keep the sums of the section below.

**Verdict: CONFIRMED.** By comparison, line by line and file by file, with the cuts I read:

- **01:** one test more, no code. **02:** my lines, and two tests from my lists. **02b:** the fraction screen is main's again, and my lines are where I put them. **07:** one test more, no code. **Answer forms 01:** the Test's rule is in the server's file, as I tried it.
- **My 142,100 answers:** the same marks as my own fixed copy gave, row for row. None goes from wrong to right. No sentence holds back an entry the marking takes.
- **The 1,922 ways to write one solved answer:** main's marks again, but for the unsolved ones, and nine that wrap the whole inequality in a command for upright type. I did not ask for those.
- **Answer forms, on:** no verdict or score moves on a Test, over 9,374 answers. **Off:** the site is the one without them, all 830 files byte for byte.
- **Near tests:** 4,160, 0 fail. The third test of main that was red is green, unedited.
- **First load, by content, names held still, against main:** student Home 6 bytes more, teacher Home 4, sign-in 1, at the end of 08. The two `fractions-as-typed` files alone add 16 to each Home; what comes after takes 10 and 12 off.

**Not run by me:** the whole unit suite, the tools tests, the emulator suites, the browser jobs. I did not read the two `fractions-as-typed` files, 03 to 06, 08 or 09.

## Track 16 on main: unworked answers 00 to 02b and 07, and answer forms 1 to 3 (31 December)

**Covers:** branch `claude/lane-answer-checker-survey` at `0b56c7f454`. Base: main `666581f983f9`, tree `0d5191cb13bc`. I applied every file of `slice-patches/unworked-answers/`, 00 to 09, from scratch in name order, then answer forms 01 to 03. All trees are the lane's. Ledger from main (`--base 23f5bdcca`): 0 at each end. In full: 00 `16c39871bc7b65fc216e0fe1d42a00972bf1a7ab0f2f0c4d7da3d47c21ab702f`, 01 `331ce6467416e4fb908703fec049512d9ace67118b5e3c830d382d9bb1d9bb7d`, 01b `fd0d901efe65419873fa07a2ac3915be3e86925e219bbe05c3e30315d04b0c82`, 02 `1e74e18a5117bb9e90aa6807af2616f58e006c10d78cd2d176653c0db1c5d6cd`, 02b `1208a725ad79d6c3afb31fbba0c0737434f408b7f40ed4c27f938504d83a129f`, 07 `be7438c680cf0ab1dac398f14eb2d679c5034064452bfce2e05d90ce7bf63976`; answer forms 01 `a914b295378c6e1118e1ffe73791728ec07cf223ca6fd3070056c458063f80ae`, 02 `5e2d9710a9e3ca285d14f3456c306c591d57ea3e3765dbcefeaa017184ffee9b`, 03 `6ffc0ad4b498ee51ff70a672ae942ab1150a0ed8b16cca53ab0153b09d782255`. 02c to 06, 08 and 09 are audit one's or wait: no word here.

The detail of what each rule refuses went to the lane and the lead by message. Here are rules and counts.

**The edited tests, in words.**

- **`lessonAnswerCheck.test.mjs` (01b).** Two lines go from "needs your look" to "checked". That is the test following a mend: the marking no longer does what the warning was about. In the cuts before, those two lines were also the only ones that held the warning, and that part was a loosening. 01b now adds a line that holds it. With the warning switched off in the code that line goes red, and the warning still fires where a box still needs it. **Not loosened.**
- **`typedEntryScreens.test.mjs` (02b).** Three exact lines of source are pinned again with the new words in them. Each is as exact as on main. I broke what each caught on main, and every break still goes red. **Not loosened.**

**02: TAKE WITH ONE CHANGE,** in `functions/shared/solvedInequality.mjs`. I wrote one solved answer in 1,922 ways and marked each on main and on this. A few that main marks right are refused, and a few that are solved are told to solve. The change cures both. The lane has the code.

**02b: TAKE WITH ONE CHANGE.** A third test of main goes red, `studentPass3GraderGaps2.test.mjs`. It needs no edit: the new sentence can go inside the function that test already names. The lane has the code. The two sentences are the owner's: "That is the question. Write the answer." and "Solve the inequality first." On a lesson question at 1366 by 768 the second shows above the box about a second after the typing stops, and Submit stays off.

**07: TAKE.** Every right answer of my own with the sign pasted as a command and a space is right, 1,240 tries. One rarer writing is still refused, as it is on main for the other two signs.

**Answer forms 01: TAKE WITH ONE CHANGE.** The new rule for a Test holds: over 9,374 answers, the switch changes no verdict and no score on a Test. But with the switch off, two files of the built site were not main's, by 22 bytes each. Moving the Test's rule into the server's own file, `functions/lib/mathPath.js`, cures it: 830 files, every one the same byte for byte. The lane has the code. **02 and 03: CONFIRMED.** Only the switch's row in the table and the ledger's records differ from the cuts I took.

**With all my changes in:** 4,156 near tests, 0 fail (before the last change; its own tests, 102, after it). My 142,100 answers in 14,824 boxes: no answer goes from wrong to right, and my changes move none. No sentence holds back an entry the marking would take.

**First load, by content, names held still:** 00 to 08 together take 9 bytes off student Home and off teacher Home, and add 0 to sign-in.

**Not run by me:** the whole unit suite, the tools tests, the emulator suites, the browser jobs, a paste in a real browser, the new sentences on My Math Path, a Test or Live Challenge on screen.

## Track 16's list, the first half (30 December)

Sampled by hand from rows the lane sent by message. Counts only here; the detail went to the lead and the lane.

- **Sorts asking for a reason, 31:** 14 ask for none, in their words or on the board. The other 17 ask, and the board already tells the student that the reason is for the teacher and is not marked.
- **Work asked for, no box, 11:** 4 come off. Two are marked through their choices, and two say the work is done on paper. Of the other 7 I read 5, and all 5 hold.
- **Step-by-step equations and named methods, 160:** they need a look in a browser before anyone counts them. The lane has been asked.
- **Long division, 2:** both ask for it by name.
- **Not read:** the 20 number boxes that do not hold a form.

## Track 15, the hint on a tool question and the result in view, joined to main (30 December)

**Covers:** branch `claude/lane-t15-hints-algebra-2` at `ba1167241`, `slice-patches/hints-join/`: `16-TOOL-HINT.patch` `a381b5fb05522f037fb9d37306d1984ab82e000e028612bce9449541c080e0e0` and `17-RESULT-IN-VIEW-AFTER-TOOL-HINT.patch` `0dd83d715d5a80f8a453757e3d54ff15aec82b0f34cf5af92e8334c9c8174ca3`. Base: main `4c57c407a3e5`. The 17 files applied from a clean main in name order: tree `fc9c1dd2e5a8` after 15, `c5fbf567e098` after 16, `afcb9d8a6ec6` after 17. All three are the lane's. Ledger from main over the 17: 0.

**Verdict: CONFIRMED, both.** My words on `437aada71b86` and `45d1c3a46abd` stand: TAKE once the owner says yes.

- **Lines:** 8 files in each patch, the same 8 as before. In each, the added and removed lines are the same, in the same order.
- **Where they landed:** in `vite.config.js` the two imports and the two switch lines stand among main's own, each whole, and no line of main is lost. In `PathSessionPlayer.jsx` each piece is in the function it was cut for: the scroll keeper, its undo, and the place before the worked solution.
- **Both switches off:** I built the site after 15 and after 17, with the build's name and time held still. 830 files, every one the same byte for byte.
- **Tests:** the two patches' own tests and every platform test that names a screen or setting they change, 3,123, 0 fail.

**Not in this word:** files 01 to 15. I applied them and did not read them. **Not run by me:** the whole unit suite, the browser jobs, and the two switches on over main.

## Track 16's list, W6 to W12, by my own hand (30 December)

The list calls each of these a correct form that is marked wrong. No patch exists yet. I read every box of W7 to W10 and W12 with its question and label, and every ninth row of W6. W11 is on tests only, so I left it.

- **W12, an equation multiplied through by one number, 67 boxes: mostly not a correct form.** In 7 a multiple does what the box asks: five "Reduced quadratic equation", one "Equation after eliminating y", one average-speed equation. Two are arguable, "New R2" and "New R3". In the other 58 the box asks for one named equation, and a multiple is a different one. Examples: "After adding 17 to both sides", "Positive case", "Equation for purchase 1", "Write an equation that tells this story in order". `8x = 40` is not what you get when you add 6 to both sides of `4x - 6 = 14`. Those 58 should stay wrong.
- **W7, a rounded decimal, 23 boxes: needs a rule for how close.** The list sends two decimal places. That gives `0.03` for 1/36 and `0.02` for 1/49, which are out by 8 and 2 in a hundred. The Digital SAT box should stay as it is: that test does not take `0.66` for 55/83.
- **W8, a rounded point or set: one box asks for the exact value** in its label ("The exact solution, as an ordered pair of fractions"), so its refusal is right. The search read the question and missed the label. The rest are for the owner.
- **W10, a right fraction not in lowest terms, 7 boxes: right.** The two are equal, and none of the seven labels or questions I could read asks for lowest terms. The list says one does say "reduce".
- **W9, a decimal in place of a fraction, 12 boxes: equal in value,** every one. Whether `x^(0.5)` is a form we want is the owner's.
- **W6, `f(x) =` where the key is `y =`, 132 boxes: the owner's,** and not one ruling for all. In about 41 rows the question has two equations or gives y a meaning of its own. In one, y is the measure of an angle, so `f(x) = 3x` does not say it.

**Not done by me:** W11, the lesson tools' 98 beyond their descriptions, and the first half of the list.

## Track 16, unworked answers 00, second cut (30 December)

**Covers:** branch `claude/lane-answer-checker-survey` at `09fb11d363`, `slice-patches/unworked-answers/00-THE-GRADERS-READ-THE-QUESTION-AS-WRITTEN.patch`, `8608b64420d6a8515383f784d9a57dd34e2657f8bfb6da618a8c8f90a04ea229`. Base: commit `6899d1248` with its trial files 34 to 61, tree `ae1bfe9d3e2f`. Applied from scratch: `c2ded8301b09`, the lane's tree. Ledger from main (`--base 23f5bdcca`): 0.

**Verdict: TAKE, once the owner says yes** to the byte, and the lane's whole suite and browser jobs are green.

- **My change is in.** A question with no prompt of its own but a translated one gets one verdict, on the screen and on the server.
- **A translated scenario is now read on neither side.** I put such a question through the import and through the split that keeps the answers on the server: both halves know the scenario is translated, and both sides decide the same. The cost is that such a question is taken to ask for no form, on the server too. No question in the repository has one; a teacher's own may.
- **Broken on purpose, by me:** the two new lines, each taken out, each turns the new test red.
- **Near tests:** 4,358, 0 fail, run on the end of 00 to 03 as they stood at that commit, not on 00 alone.
- **First load, by content, names held still:** 1 byte more on student Home and on teacher Home, 0 on sign-in. The first cut added 23.
- **01 and 02:** the cuts at that commit, `f70a903b6aae` and `21f318d13ee6`, are withdrawn by the lane for the lead's rulings. Every change I had asked for was in them. Two more went to the lane for the next cut.

**Not run by me:** the whole unit suite, the tools tests, the emulator suites, the browser jobs.

## Track 16, unworked answers, 00 to 02 (30 December)

**Covers:** branch `claude/lane-answer-checker-survey` at `c47faf620f`, `slice-patches/unworked-answers/`. 00 `c398f7ec3609649e248796435799655e1d493bb803abf26185e279863eeb0913`, 01 `cb8cdde206c01ba73cf9d3a7455d96329176e2f722ab8f054304fd05fc6cf79e`, 02 `360eba65501234ac0cbd25531e6661c8557264a82e4d6d6ac200d605bbdabfec`. Base: commit `6899d1248` with its trial files 34 to 61, tree `ae1bfe9d3e2f`. Applied from scratch in order: `786a9a084cb5`, `d704c4b32e8a`, `adbadb190a03`, the lane's trees. Ledger from main (`--base 23f5bdcca`): 0 on each.

The detail of each fault, with its line and the change I tried, went to the lane and the lead by message. It is not on this page. Here are rules and counts.

**00, the marking rules read a question as its author wrote it: TAKE WITH ONE CHANGE.** The screen and the server now give one verdict to a student who reads a translation. The repository holds no authored translation, so I put a made-up one on every question. Before, by the withdrawn cuts, the two differed on 137 answers of 127,032 (prompt) and 139 of 142,100 (scenario). Now 0 and 0. The change: a question with no prompt of its own but a translated one still gets two verdicts. The lane asked for any other text a support can replace that these rules read: I found none.

**01: NOT YET.**
- It turns one of the platform's own tests red, `tests/platform/fractionQuestion.test.mjs`. Green on the base and on 00. Editing that check needs the lead's go-ahead.
- Three kinds of right answer go to wrong. One kind is in our own bank; the other two I found with questions of my own.
- One place it changes, the teacher's reason for a mark, has no test that sees it.

**02: TAKE WITH TWO CHANGES.** Some spellings of a right answer that were taken are now refused, and two boxes that do not ask for solving are held to a solved form.

**All the changes together, tried on the lane's end:** 3,476 near tests, 0 fail, with that one check's expectation turned; as cut, 1 fails. My own answers, 142,100 in 14,824 boxes of the bank, the tests and the lessons: as cut, 52 that were marked right are refused; with the changes, 44, and none that the cut allows. No answer goes from wrong to right.

**Broken on purpose, by me:** 00, 4 ways, 3 seen; the fourth is the change above. 01 and 02, 13 ways, 11 seen. The two not seen: the teacher's reason, and the turning round of a relation.

**First load, by content, names held still:** 00 adds 23 bytes to student Home and to teacher Home, 0 to sign-in. 01 and 02 add none. The owner decides.

**Not run by me:** the whole unit suite, the tools tests, the emulator suites, the browser jobs. They are the lane's.

## 30 December, 08:17 UTC: goal lane, rows 437, 417 and O44 on the after-release line: TAKE, all three

**Covers.** Branch `claude/lane-goal-setting-build` at `52353f70c9`, `slice-patches/on-after-release-set/`. Rebuilt here; every tree equals the lane's; ledger from the base 0 after each.

| Patch | sha256 | On `7e54fc738c6c` | On `ef6131163379` |
| --- | --- | --- | --- |
| row 437 | `55af4147c7e5788c289760aad59c899ed0e5fdbbb7a551e5ae8729622f3a5f8d` | `21c73fdc8c4a` | `b02aea7e30ee` |
| row 417 | `4c59a409d79b9c37239101a44e020286c3cb6235ebaef355059d5b29fde9ac19` | `186f24b5a81b` | `e1b0739b15ec` |
| O44 | `c48ee4cde50651e02514688111a35a5d194ef0d09225677aed25af62abb0c3ef` | `c314d3cf64dc` | `11f6ff34f0cd` |

**"Only ledger records moved":** true against the cuts the lane names (`e3b380449bdf`, `fe3984b095ae`, `92e732f06b3f`): no other line differs, and each record keeps its key and words. **But the first two are not the cuts I took** (`60d4868a6cd9`, `201bfb1fadaf`), and the lane's page says audit one was asked and gave no word. So I read what changed since mine.

- **Row 437 is a different fix.** Mine kept the last edit with its class's name. This one keeps no copy at all: the screen shows what the page above holds for the chosen class. That is right, and better. The page above takes an edit in at once in both ways it can save, and where the server's own save puts a refused edit back, the screen now shows it put back; the old copy would have gone on showing it.
- **Row 417:** the source is the one I took. Its test now hands an edit back as the app does, which 437 needs.
- **O44:** records only.

**What I tried.** The old screen under the new tests: seven red. Seven breaks of mine, all red. 577 near tests in 59 files on `ef6131163379`, 0 fail. In the browser, sealed, made-up school, 1366x768, Weekly Path from the menu: one class set to 6 sessions, the next opened with its own 4, set to 3, and the first still at 6; what was stored agrees at each step, and "You select every session" is not offered.

**Not run here:** the whole suite (the lane's: 25,574, 0 fail, on `7e54fc738c6c`), first load, and CI's browser jobs on this line.

## 30 December, 07:48 UTC: top twenty, contacts, rows 34 to 36 and row 330 on the after-release line: CONFIRMED, all three

**Covers.** Branch `claude/lane-polish-top-twenty` at `b7f0d7f7e9`, `slice-patches/polish-top-twenty/on-after-release/`. Rebuilt here on both tips; the lane's trees; ledger from the tip in one step 0 on each.

| Patch | sha256 | On `7e54fc738c6c` | On `6d31bab280fc` |
| --- | --- | --- | --- |
| 1, contacts and follow-ups | `4b257c42c3ba80fbec179b28a8608713cabd26621da653660085e10673b5ec7b` | `b3b212f8e73d` | `15dc5626b9a9` |
| 2, rows 34 to 36, projector and medal | `02546d80aa50e05606d1e6fd3846e2d2b45b4f843d52180a493a4a052f718af1` | `223b130f040a` | `51e58eabcb92` |
| 3, row 330, the progress brief | `422f993be340631338183661a2a4ed1f941d624858f02d7653b847f9e43ee492` | `7d5c936f27d8` | `61a0667f7196` |

**Against the cuts taken before** (`b4cd2cf86389`, `c384ed976a26`, `6a176efab6a8`): the same files in each, and no added or removed line of source, test or note differs. In two ledger records the places moved.

**The surroundings.** Of the source files these patches change, the new line moved four since main `e621c17f0d0d`: `TeacherWorkspace.jsx`, `gradebookTabView.jsx`, `StudentSupportDashboard.jsx` and `LiveChallengeArenaProjector.jsx`. I read each change: words for a district without Google Classroom or a gradebook sync, the way into Administration, a teacher's list of classes, and arena lights that stop pulsing. None meets a line of these patches. `ParentContactCenter.jsx` did not move.

**Rows 34 to 36 were new to me,** so I read them whole and drew them at 1366x768, before and after. Before, a champion's g, y and p are sliced off and "Round results · championship points" lies on top of itself. After, both are whole, a long name still ends in dots, and every place and point is the same. The tied medal I hold by its test only.

**Tests, on `6d31bab280fc` with all three:** 1,570 in 133 near files, 0 fail. Seven breaks of mine over the three, all red. First load, my build: 0 on sign-in and student Home, 12 bytes less on teacher Home.

**With tracks 2 and 3.** On track 3's full end (`fb27995c347f`, which holds track 2's 01 to 07) patch 2 applies as it is. Patch 1 does not: four ledger records, and one place in the code, the imports at the top of `StudentSupportDashboard.jsx`; patch 3 stands on patch 1. Whichever lands second is cut again there.

**Not run here:** the whole suite (the lane's: 25,629 pass, 0 fail, on `7e54fc738c6c`), and any browser job. **The jobs that open Parent Contacts, the gradebook, the support cards and the Live Challenge projector are owed before these land.** The owner's yes for row 330 is still needed.

## 30 December, 02:51 UTC: N1, the question headings, my assertion in: CONFIRMED, TAKE once the owner says yes

**Covers.** Branch `claude/lane-polish-fixes-question-screen` at `d80d6bdb38`, `QUESTION-HEADING-NOT-TOOL-NAME-STRIP-KEEPS-ITS-HEIGHT-2.patch` `b6983763f060eba0e796284cc7305a5d1d402bcc26be698055f8d1cef50580fc`. On `998f821ecd60`: tree `4a748397529b75afe1efd5f830b19cd2c717400a`; on `c7d76ab2144f`: `d752b746ed201c9ded70d594bf102532b06be1a5`. Rebuilt here, equal; ledger 0 on both.

Against the cut below, my assertion and one comment in `questionHeadingNotToolName.test.mjs` differ and nothing else. 3 of 3 pass; red with the box drawn beside a tag that stays. It lands after track 3's line, never on the bare base. **Owed by the lane:** the whole suite on `4a748397529b`.

## 30 December, 02:49 UTC: N1, the question headings, with the strip's height kept: TAKE WITH CHANGES, one assertion

**Covers.** Branch `claude/lane-polish-fixes-question-screen` at `ef38d83c9`, `QUESTION-HEADING-NOT-TOOL-NAME-STRIP-KEEPS-ITS-HEIGHT.patch` `266c0c451d96c21e6c82d01a95a84c3ad6f1ea69ed7ee7db5e3aff1424bc728f`. Rebuilt here on track 3's full end `fb27995c347f` with the calculator patch `a6b0c306aa29` (`998f821ecd60`): tree `8e9ff5e8ed421125fb315bf94a49f5861386423a`. On the bare base `c7d76ab2144f`: `e8167510f7812c3f76826758dbae3b226772c5c4`. Both equal the lane's; ledger from the base 0 on both.

Read against the cut I took (`021fbf306acb`): the four things the lane names, and no other line of the app.

**The two questions asked**

- **Silent, and absent where the tag shows?** Yes, by the code. The box is `aria-hidden` and holds one zero-width space; with that taken off, the test is red. It is drawn only where a tag was taken away: not beside a tag that stays, not where there was none, not in a teacher's Math Tools. On a phone the rule that hides the tag hides it too.
- **Do the new checks fail on the fault?** Yes. In the browser, 1366 by 768 and by 633, all 15 pass. With the box taken out the six strip checks are red and no other: the button hangs 15 pixels below the strip. With it, the button is 4 inside.

**The change, a test.** No check sees the box drawn beside a tag that stays: `badgeRoom={Boolean(shell.badge)}` in `ToolShell.jsx` is green. In `questionHeadingNotToolName.test.mjs`, the last `room` line gets one more case, expected `null`:

`room({ title: 'Constraint-Based Function Builder', badge: 'Many correct answers', badgeForStudents: true }, true)`

Tried: green, and red with that break.

**Not on the bare base.** There its own test is red: it holds "Your answer" in `LiteralGrader.jsx`, which row 59 on track 3's line brings. It lands after that line.

**Tests:** on `8e9ff5e8ed42`, 1,730 in the files that name a changed file, 0 fail. Four other breaks of mine are red. **Not run here:** the whole suite, first load, 200% text, tablets and other browser jobs; the lane's word is that at 200% text and on an 820-pixel tablet the strip can be shorter than today, with the button inside.

**Owner (N1), as before:** may a student's question be headed "Your work" or "Your answer" in place of our tool's name, without the tag beside it?

## 30 December, 02:21 UTC: track 1b, 07B and 07C: TAKE, both, on the lane's runs

**Covers.** Branch `claude/lane-demo-school-filled` at `a55736a08`, base `c7d76ab2144f`. 01 to 07 and 08 are the bytes I took. After 07: `07B-NO-TWO-CLASSES-ALIKE` `42034330f78931980dacd06b9f523466e2627c0697eb5f0f36f4d85285bd4202`, tree `c58b02ca4d8e`; `07C-FOUND-BY-EVERY-SERVER` `c316699f9e5d681bfbd5542f667607b62350d4edb329ce37c1993363b60d1954`, tree `2810da228b3b`; then 08, the new end `6a5a6604a05f`. Every tree rebuilt here, equal; ledger from the base in one step 0.

**I missed both faults.** I took 01 to 07 on the hour I happened to run them, and I did not run the Work View job. The lane and its neighbour found them. 01 to 07 are not to land without 07B and 07C.

**07B.** Scores weigh an answer by its age on the computer's clock, so "no two classes do alike" was red at some hours. Two parts, both right:

- Seven classes do a little better or worse. The records of the other six classes' students are the same, hash for hash.
- The tests hold the clock at the date they build the school for. That hides nothing: in the browser the school is built at the moment it is opened, so its date and the clock always agree. The strict check is unchanged, and a new one tries nine moments and wants half a point between any two classes.

Mine: the two test files with the computer's clock moved by five different amounts, all green (one of three was red before 07B); the thirteen classes at 30 moments the lane did not name, from September to August, none alike, smallest gap 1 point; one class put back, two tests red.

**07C.** The app's own server reads every page under `tests/` as it starts. One import that only the made-up school's server knew stopped that, and pages reloaded while a check was opening them. The lessons are now put into the page by the school's own server. I started the app's server on both trees: the opening read fails with 07B and is clean with 07C. The two steps of the job that use that server pass here on the new end: the reload recovery, and the whole Work View matrix, with the stored findings unchanged.

**The edited check** ("only the administrator's address is the administrator's page") is stronger than it was: an ordinary build leaves the page empty, the school's server fills it, no other file is touched. Three breaks of mine, each red, one of them in the new check on imports too.

**Also on the new end:** the demo's and the ledger's tests, 95, 0 fail; the walk of administrator, teacher and student, every step, sealed; first load 138,273 / 663,040 / 789,205, as on the base.

**Owed by the lane:** the whole suite and its browser jobs on `6a5a6604a05f`. They came in on 30 December: see "track 1b, the runs are in".

## 30 December, 01:23 UTC: track 2's line, 10 with the line in: CONFIRMED, TAKE

**Covers.** Branch `claude/lane-new-teacher-first-day` at `2746f547b`, base `c7d76ab2144f`; 01 to 09 are the bytes I took. `10-STARTER-LESSON-STANDARDS-AND-SIGNS` `31bc8e02a02358bf4d012e360c79f39b019c1c2bfb0f51bad7ae2b80487f2ce9` on `e5b67bb346d0` gives `90162b98cc7e0fbd97538411ab499d2b88759e51`: rebuilt here, equal; ledger from the base in one step 0. `7c6c85c76fec` is not to be used.

Against the cut I read, three things differ and no other: my line in question 8 with a comment, my test, and one ledger record. All 470 versions of the question have their help again. 33 of 33 near tests and ledger tests pass, and the new test is red at question 8 with the line out.

**The lane's, not repeated here:** the whole suite 25,372 pass, 0 fail, 2 skipped; tools, plain checks and `submit-and-finish` green; first load as after 09; question 8 driven on laptop, phone and with the support, to the last hint and closed; one whole hand-in through the emulated functions, stored correct. The three wrong tries of the closed question were put in by the app's own recorder, because the solver refuses a wrong step without spending a try. **Not run here:** a browser on this tree.

By the lanes lead's board the owner has said yes to the lesson (FD3) and to the order of its standards (FD3a), to the words and to building, not to a merge or a switch.

## 30 December, 00:27 UTC: track 2's line, 10, the starter lesson's standards and signs: TAKE WITH CHANGES

**Covers.** Branch `claude/lane-new-teacher-first-day` at `b925db779`, base `c7d76ab2144f`. 01 to 09 are the bytes I took. `10-STARTER-LESSON-STANDARDS-AND-SIGNS` `7c6c85c76fecee940ec3fd6b1c48341edd71b5a3b0af21f85ea3102c8d50265f` on `e5b67bb346d0` gives `64ebccec19f112d2177f679d5bd1671d579f27a3`: rebuilt here, equal. Ledger from the base in one step 0.

**The change.** Question 8 ("Watch the signs") lost the help that speaks of its own numbers. Before this patch it had six hints, a "Let's back up" step and a worked solution; now it has the three general hints and neither of the others, in all 470 of its versions. Why: `rightExpression: '{{c}}'` is one placeholder and nothing else, so it comes out as a number and not as text, and `linearEquations.js` reads an equation only from text. In `starterLesson.js`, question `starter-pr-2`, after `rightExpression`, add

`equation: '{{a}}x {{b|signed}} = {{c}}',`

Tried: all 470 versions have the help again, the review still has no error and no warning, and the lesson's tests pass. Add a test, since none saw it: for each question with its own numbers, each version has a hint of source `family`, a `backUpQuestion` and a `workedSolution`. Tried: green with the line, red without it at question 8. Drive question 8 once more with the line in.

**The two decisions are right**

- **A.5A first.** This turns round what I asked on the first cut, and the lane's ground holds. `masteryEngine.js` credits the primary standard only and gathers a course's standards by course, so grade 7's code first would have left an Algebra I class's work out of Algebra I. The platform's own two-step family lists A.5A, then 7.11A. The Warm-Up's two questions stay grade 7's.
- **Question 8 with numbers of its own.** Every version has a negative right side and a whole-number answer. The numbers stay inside the limits the smaller-numbers support sets, so a student with that support loses nothing. With no stored key, the closed question and the teacher's answer key work the answer out from the equation: right in the versions I read.

**Tests:** 18 of 18 in the three nearest files. Four breaks of mine, all red. The edited expectations are stricter than before: each answer is now worked out from what the student is shown and marked by the server's grader, right and one off.

**Not run here:** a browser on this tree, first load, and the whole suite. The lane's: suite 25,371 pass, 0 fail; first load as after 09. A whole hand-in of question 8 through the functions on the emulators has been run by nobody.

**For the owner:** the lesson as a whole (FD3) is still to be answered. The order of the standards (FD3a) has a yes, by the lane's account.

## 29 December, 22:48 UTC: track 1b, the same line as a patch of its own: CONFIRMED

**Covers.** Branch `claude/lane-demo-school-filled` at `9bc9502b7`, base `c7d76ab2144f`. The section below named a joined 06 (`8f4230319cf2`); that file is dead. Now 01 to 06 are the bytes I read, 06 being `5c56aed05452`, tree `689f7b71f5e6`. `07-ACTION-CENTER-WAITS` `c86e4c1a191bfd9c09f9c60439cd78d3065bfd8298048b47351e4ccc86b35795` holds the one line and nothing else, tree `a3f55fdd6a25`. `08-OWNER-GATED-DEMO-EXPERIENCE` is the old 07, same bytes (`d605d4231f3f`), end tree `cd27235803d7`. Both end trees are the ones confirmed below, rebuilt again here. The words stand: 01 to 07 TAKE; 08 TAKE once the owner says yes; both on the lane's runs still owed.

## 29 December, 22:47 UTC: track 1b, the last line in: 01 to 06 CONFIRMED, TAKE

**Covers.** Branch `claude/lane-demo-school-filled` at `c19a79109`, base `c7d76ab2144f`. `06-AUDIT-CHANGES` `8f4230319cf24bee2c1fb1458802cd6a8de4c9a2ea68f28c623cd160a17ecfaf`, tree `a3f55fdd6a25639de1367434fe5226e44f2bb6c3`; 01 to 05 and 07 (`d605d4231f3f`) are the bytes read before, end tree `cd27235803d724b6f309266b33872b26e2d285a6`. Rebuilt here and equal; ledger 0.

Against the tree I read, one line of `demoAdministratorJourneys.mjs` differs, and it is the line I tried six times below. 07 stays TAKE once the owner says yes. **Owed by the lane:** the whole suite and its 27 browser jobs on `cd27235803d7`.

## 29 December, 22:45 UTC: track 1b, second cut: 01 to 06 TAKE WITH ONE CHANGE; 07 TAKE once the owner says yes

**Covers.** Branch `claude/lane-demo-school-filled` at `fe815a2e03d4`, base `c7d76ab2144f`. 01 to 05 are the same bytes as below. `06-AUDIT-CHANGES` `5c56aed05452c409bf99f1e7b2382774e90c9ce05d3722d809401f9eda61942c`, tree `689f7b71f5e6`; `07-OWNER-GATED-DEMO-EXPERIENCE` `d605d4231f3fd11f752c49f89ee714bfd2b052ec329e0c587f05d9534322e657`, tree `46e3c5b09b72`. Both trees rebuilt here and equal to the lane's; ledger from the base in one step 0.

**All my earlier changes are in.** The staff have invented surnames, none a student's, with addresses and class ids to match, and a test holds it. The comments no longer name the missing page. The live project's name is held to the demo administrator's page alone. In 07 the new Algebra II classmates have only their own course's work, and the test checks it; the two who had the other check keep it, and the test says so.

**The one change, 06.** `npm run test:demo-administrator` fails by chance at "Teacher: Action Center": two of four runs here, on this tree. The screen is blank for about a second after the press, and the walk takes a page that has not changed for half a second as ready. The school is right; the check does not wait. In `demoAdministratorJourneys.mjs` the step's action becomes

`() => rail('Action Center').then(() => page.getByText('What needs attention across your classes').first().waitFor({ timeout: 20000 }))`

Tried: six runs of six pass. It was there before this cut; it did not show in my one earlier run.

**Tests:** the demo's, 79, 0 fail; three breaks of mine, one for each new check, all red. First load 138,273 / 663,040 / 789,205, as on the base. In the browser, sealed: every other step of the walk, and the older demo journeys, pass on the end tree. Nothing reached a real host.

**Not run here:** the whole platform suite and CI's browser jobs, owed by the lane on the new tree. That the eight surnames are in no census list is the lane's word.

## 29 December, 22:25 UTC: track 1b, the made-up school filled: TAKE WITH CHANGES, 01 to 05 and 06

**Covers.** Branch `claude/lane-demo-school-filled` at `2e5a96501401`, `slice-patches/demo-school-filled/`, base `c7d76ab2144f`. Rebuilt here from scratch; every tree equals the lane's. Ledger from the base in one step: 0.

| # | sha256 | Tree after |
| --- | --- | --- |
| 01 | `b2677f2ea0427fa1c552dfdf5e996a5c211839b4c2347f4ab3dd86d30c5ff5d6` | `9236ee0bb3dd` |
| 02 | `caf74996ecf56336403de9c52b456816b2a91bcf38cc4c6e0ec738a2a2bc8324` | `e977c7a65cc7` |
| 03 | `9429fb652d24b9749b888eeb9018f30eca735eb75a3b320775a6b18ad2e46944` | `4218709c7bd3` |
| 04 | `08349fa5c48acad32c890cd8629dfa04192b21c3850d0c3f4f024ba1f3247c65` | `f45683e5bd6c` |
| 05 | `46c2c475884c85dc48d7cee69af199aa3a0a05c5b6984c5d41820b762a69a227` | `2b19d5ee93fc` |
| 06 | `6e25c280ea43c96305c3a1ba190251fc7a1c70eef630b3f5232d161b44c991d3` | `01c2523f1ca2` |

### Changes, 01 to 05

1. **The staff need invented surnames, as the students have.** The order is plainly made-up names of no real person. The administrator and seven of the eight teachers in `demoDistrict.js` have ordinary surnames (`DEMO_STAFF`, `DEMO_ADMINISTRATOR`, their addresses and their class ids; also `demoDistrictSeed.js` and `demoAdministratorJourneys.mjs`). The demo script names none of them. Add a test beside the students' in `demoSchoolFilled.test.mjs`: every surname on the staff is an invented one, but for the teacher whose page the demo opens. Tried with eight surnames from the checked list and that test: 79 of 79 pass; with the old names back it is red. Better eight new ones, looked for in the same census list, so that no teacher shares a student's surname.
2. **Three comments name a page that is not on this base:** `docs/plans/2026-12-27-administrator-walk-through.md`, in `scripts/demo-school.mjs`, `demoDistrict.js` and `demoAdministratorJourneys.mjs`. Bring the page or drop the reference.

The teacher whose page the demo opens and the four students the script calls by name keep ordinary names. That is the lanes lead's to rule on; the script would change with them.

### Change, 06

**One test's name says more than it holds.** In `demoExperienceWholeClasses.test.mjs`, "the work is all of their own course" only checks that the work exists. It is not all of their own course: Algebra II students have "College Readiness Quick Check", which the bank files under Algebra I. Two had it before; their new classmates copy it. Say "is work that is there", or leave that one out for the new Algebra II classmates and check the course.

**Owner:** may Demo Experience show whole classes of 9 to 15 made-up students, in place of 5, 2, 1 and 1, with invented surnames for all, the eight there now included? No switch: teachers see it as soon as it lands.

### What holds

- **Nobody in the app sees 01 to 05.** They change tests, the demo's own files, four script lines and one ignored folder.
- **First load:** 138,273 / 663,040 / 789,205 before and after. In the whole build one file differs, the Demo Experience screen, 2,613 characters longer.
- **Other pages of the test school are the same:** the school built for nine kinds of page, before and after, hash for hash.
- **Labels:** all 9,495 records of the kinds the platform labels carry the demo district's, none another's. The 77 without one are settings and records kept under a student's own, which the platform does not label either. Built at nine moments, from winter break to August: each time a full school, no attendance, call home or conduct dated later than now, every address on the demo's own domain.
- **Kept apart, in the emulator with the district rules on:** 4 of 4.
- **The Tests:** I worked all 30 questions by hand. Every answer, wrong answer and explanation is right, and prices draw as money. The row sorting copied from the server matches it line by line for the cases this school has.
- **Tests:** the demo's and the ledger's, 92, 0 fail. The one check edited that the base has is as strict as before; the base's own copy is red at that one line. Of eight breaks of mine, five are red. One of the others does no harm; one is 06's change above. The third: the demo administrator's page takes the live project's name, for how one screen looks, and no test holds that no other page does. Not a condition; a check is worth adding.
- **In the browser,** sealed, made-up school, from `npm run demo:administrator`: the lane's walk of administrator, teacher and student, and the older demo journeys, both pass on the final tree. My own look at 1366x768, eleven teacher screens and the student's Home and opened Tests: full, believable, nothing sideways, no error. Nothing reached a real host.

**Not run here:** the whole platform suite, `tests/tools`, the whole rules suite and CI's browser jobs. The first three are the lane's, green; the browser jobs are still running there and are owed.

## 29 December, 22:06 UTC: row 39 (the question screen's eleven) on track 3's line: CONFIRMED

**Covers.** Branch `claude/lane-polish-fixes-assignments-library` at `bb9a4e87509b`, `slice-patches/track-sleek-look/`, files 0060 to 0082, on base `c7d76ab2144f` with track 2's 01 to 07 (`963fba04c65b`) and row 59's 0001 to 0059 (`20c4d83509cd`). Rebuilt here from scratch, each tree the lane's: after 0082 `ca951fc7cd5f3df9a65c534251131174f9188844`; the website end `6b3a99816a7a`; the full end `fb27995c347f`. Ledger from the base in one step: 0 after 0082 and at the full end.

**Against the cut I took** (`c8f34c47dd21`, tree `34256a3192b9`): the whole change of the 23 files, before and after, was laid beside the whole change of that cut. The same 59 files, and in every one the same added and removed lines, records included.

**Where the new base touches it.** Of the source files row 39 changes, the base moved two since: `MathInput.jsx` (sets and absolute value bars as typed; a wrong answer's box says so) and `StepByStepAlgebraCore.jsx` (a step kept as the student leaves). I read both beside row 39's lines: they do not meet, and row 39's move of the cursor is dropped when the board closes. Tracks 2 and row 59 change none of row 39's source files.

**Tests:** 331 near files on `ca951fc7cd5f`, 3,195 tests, 0 fail, 0 skipped.

**Not run here:** a browser on this tree, first load, and rows 59, 30 and 60, which other audits read. The four browser jobs named for row 39 on the line's page are its lane's, and owed. No switch: each piece shows as soon as it lands, on the owner's yeses the line's table names.

## 29 December, 20:52 UTC: track 2's line, second cuts of 03, 04, 08 and 09: TAKE, each, once the owner says yes

**Covers.** Branch `claude/lane-new-teacher-first-day` at `bb1058190`, base `c7d76ab2144f`. Every tree rebuilt here from scratch and equal to the lane's; ledger from the base in one step 0 at every step from 01 to 09. 01 and 02 are the same files as confirmed below. 05 was cut again around this line and, with 06 and 07, is audit three's: applied, not read.

| # | sha256 | Tree after | Teacher Home against the base |
| --- | --- | --- | --- |
| 03 | `afc90ec31027980bd3050347cb0da136531d604f6ca83cde14d92f11d33aa61b` | `a272939f8bf7` | not measured again; test only since the first cut |
| 04 | `4f020f7ca818526a6067f8444fe39cc39ade064553786e24daa195480cd6c451` | `66d50f0251ca` | +49 |
| 08 | `5fa1d371d0e9c0e646c2a6340ae55680b100e94af233445b6ae004e594816cab` | `c0285a11f835` | +49 |
| 09 | `b2b48c0db59ba5182e7a2d3926f97d3c5b1dfd76076d13535ab5e0b182deff1e` | `e5b67bb346d0` | +95 |

Sign-in and student Home do not move. The 95 bytes are the owner's to allow: 04 now adds 51 and 09 adds 46, in place of the 55 and 94 in the questions below.

- **My changes are in, all of them.** Read line by line against the first cuts. 03 and 08 changed in tests only.
- **04 has a new shape:** one bell lookup now serves the Test line and this rule. It does what the first cut did, and a period picked by hand with no bell times is watched as before.
- **09 says "Opened, then left".** Its note says why, and names the change in Walkthrough. The red and the flag now come from the ordinary "Not started" row and are the same.
- **Tests:** 57 of 57 in the seven files nearest, 464 of 464 in the 37 files that name the live room or the Test line. Of eleven breaks of mine, nine are red.
- **Two breaks stay green, and that gap is older than this patch:** the room calm when a class in session has nothing it can open, and the Test line read by the bell of the class shown. 04 rewrites both lines and does them right. Not a condition; I ask for these two assertions in `nobodyLateBetweenClasses.test.mjs` with the lane's next patch (tried: green, and each red with its break): class `c3` in session with `assignments: []` is not late; a Test whose class window is today, with the period list on "all", is not late.
- **Browser,** sealed rig, made-up school, 1366x768, switch `TEACHER_FIRST_DAY` on, reached from Home by "Live room" in the new view and on Home itself in the usual view. A student who opened a lesson and left reads "Opened, then left" on Home and on the card, with no "Not started" and no advice about the device. One who finished two questions reads as before. The Grading card says "No review, question or retest waiting · Late answers are checked after class". The live room left open past the bell: as in the first cut. Nothing reached a real host.

**Owed by the lane:** the whole unit suite on `e5b67bb346d0` and CI's browser jobs on this line. The owner's questions are in the section below, each with its exact words.

## 29 December, 20:45 UTC: track 2's line on `c7d76ab2144f`: 01 and 02 CONFIRMED; 03, 04, 08, 09 TAKE WITH CHANGES

**Covers.** Branch `claude/lane-new-teacher-first-day` at `ac5062e73`, `slice-patches/track-first-day/`, base `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`). Each tree was rebuilt here from scratch and equals the lane's. 05, 06 and 07 are piece 3's: applied to reach the end, not read; audit three has them.

| # | sha256 | Tree after | Teacher Home, gzip bytes against the base |
| --- | --- | --- | --- |
| 01 | `b7df0209a70b154897cbddf4cebdc38c7bf03201e58487b95a6c68a04c83c5cf` | `214bf30d50c3` | with 02 |
| 02 | `32743edb2f549accd7c84619675db7374cd7c9b5fa24f86951d8f2350707f9f0` | `b2730caa2174` | −2 |
| 03 | `709dcf5966a12023e6ef173e0e924856350a5b6248c7ae4fb9d1d9fbeeb7b9a3` | `95728b5e5a36` | −2 |
| 04 | `18360009c880fbea72b388c4fd7c0964cb8e29105120949ce5599bd282aa738f` | `78f0e0246c86` | +53 |
| 08 | `eec0817af7bdef14f6880c694ee10e3ff26be88ee75aa5dac68657c06c41af6b` | `d58571cf661b` | +51 |
| 09 | `485f12447719a7069ff4c6b3763e9bb912ca7d4b57a4dd5deebfdc8e44e57696` | `2c2edc94cf27` | +145 |

First load by the integrator's `measure.mjs`, my own builds: base 138,273 / 663,040 / 789,205; sign-in and student Home do not move at any step. Ledger from the base in one step: 0 after 01, 02, 03, 04 and 09.

### 01 and 02: CONFIRMED, TAKE once the owner says yes

Against the cut I took, one file differs: the ledger record for `TeacherWorkspace.jsx`, and in it only the lines around the change. With the switch off one built file differs, `NewTeacherHome`, by the same 3 characters. 4,406 near tests in 395 files pass, 0 fail. The conditions of the first verdict stand: the owner's yes on FD1 to FD3, 01 and 02 together, the integrator's go-ahead for the three files.

### 03, a sentence and two links for a person with no class (switch off): TAKE WITH CHANGES

The code is right. **One change, a test:** with `isRootAdmin` and `onOpenAdministration` taken off `FirstDayStep` in `NewTeacherHome.jsx`, every test stays green, and an administrator with no class would lose "Open Administration" in the new view. In `teacherFirstDay.test.mjs`, "the new view's Home", draw the no-class Home with both and assert the step gets them. Tried: green, and red with the props dropped.

The edited expectation (the new view's own no-class card gives way to the step) is right: with the switch off, and for a teacher who taught before, the old card is still held. Four other breaks of mine are red. In the browser, 62 checks, no finding: both views, laptop and phone, both buttons open what they say.

**Owner (FD4):** may a person with no class also read "You do not need a class to look around: try a made-up class in Demo Experience, or see the lessons in the Library.", with "Open Demo Experience" and "Open the Library"?

### 04, nobody is late with no class in session (NO switch): TAKE WITH CHANGES

**The change.** A period a teacher picks in the live room's own "Class period" list, when that period has no bell times, would never show "Not started" again. A new school starts with every bell off. In `LiveClassMonitor.jsx`:

`const betweenClasses = !activeClassId && (bell ? Number(nowValue) < bell.start.getTime() || Number(nowValue) > bell.end.getTime() : classPeriod === 'all');`

and in `nobodyLateBetweenClasses.test.mjs` the "no bell times" line becomes two: every period together is calm, "Period 3" picked by hand is not. Tried: 2 of 2 pass, red with the change undone in either direction.

Breaks of mine: five red. Two stay green and do no harm: a Test's line needs a class, and so does the record of a lesson left. In the browser, made-up school, both views, 1366x768: in class the red cards are there (4 "Check the device"; that this is as on the base I read in the code, I did not drive the base). After the bell, the room left open: none, 8 "Not in a lesson", and the one stuck student still in "need a look".

What it still takes away, and the owner should know: when a class meets outside its bell times (an early release day nobody entered), the room is calm unless the teacher opens it by "Live view" from the assignment.

**Owner:** when no class is in session, may the live room say "Not in a lesson" in place of a red "Not started, check the device"? Every teacher sees it at once; teacher Home's first load grows by 55 bytes.

### 08, when late answers are checked (NO switch): TAKE WITH CHANGES

The code is right. **One change, a test:** with `Boolean(lateClassIds || isRootAdmin)` taken off `afterClass` in `NewTeacherHome.jsx`, every test stays green, and a person in a class that is not theirs would be promised a check that never comes. Add that case to `newTeacherViewLateAnswers.test.mjs`.

The edited expectation is as strict as before: the card must say when the answers are checked, and must give no count. Three other breaks are red.

**Owner:** while a class is in session, may the Grading card add "Late answers are checked after class"?

### 09, a student who opened a lesson and left (NO switch): TAKE WITH CHANGES

**1. The words can be untrue.** The record of a visit counts questions finished: right, or out of tries. A student with two wrong tries and tries left is stored as 0 answered; run through the real summary builder, the card says "Opened, no answer". It must say only what the record holds: "Opened, then left", in `leftTheLesson.js`, its comments, the test, the note and the owner's question. Tried: green.

**2. A test.** With the "Not started" chip put back (`row.openedOnly ? [] : row.flags`, `LiveClassMonitor.jsx`), every test stays green, and the card would say two things. One assertion on the drawn card.

**3. The note.** In Walkthrough the same student changes from "Not started" to "No assignment open" (`walkthroughMonitor.js:47`). True, but a teacher sees it and the note does not name it.

The edited expectation is as strict as before: the case moved to a test of its own that holds the red, the count and the missing advice. Five breaks are red; one is harmless.

**Owner:** may such a student read "Opened, then left", still red and still counted as not started, with no advice to check the device? Teacher Home's first load grows by 94 bytes.

**Not run here:** the whole suite and CI's browser jobs on this line (the lane's are owed), and 08 and 09 in my own browser. Those two I drive on the cut with the changes in.

## 29 December, 20:25 UTC: NEW-TEACHER-FIRST-DAY, fourth cut (Q684, piece 2): TAKE once the owner says yes

**Covers.** Branch `claude/lane-new-teacher-first-day` at `ed4b9db7df04`, base `9c9f13f819e7` (tree `3e6118ccb1e2`). Every tree below was rebuilt here from scratch and equals the lane's.

| Patch, in order | sha256 | Tree after |
| --- | --- | --- |
| the walk's `ADMINISTRATION-BUTTON-ONLY-FOR-ADMINISTRATORS` | `6d972fd0b1a9dd5da24e81f3fb6afc19d95fa2e68df1a7d2f9981e1adb48c1d3` | `952a367b6283` |
| `NEW-TEACHER-FIRST-DAY-AFTER-ADMINISTRATION-BUTTON` | `dcb967fc9e672b72080934defb3a84f73b1ffb6d14d93c11161376ed9c4b93bb` | `bde184f3449e` |
| `VITE-SWITCH-LINE` | `32743edb2f549accd7c84619675db7374cd7c9b5fa24f86951d8f2350707f9f0` | `dee4e7d03df15a924903262c14d70b6e0a210f9a` |
| `WORKFLOW-NEW-TEACHER-FIRST-DAY`, the integrator's to place | `5bedd690ac4f18d186c872dfa44ec0532f016eea39551c1684cbf532b15c84b4` | `b93fb4e67a86` |

Without the walk's patch: `NEW-TEACHER-FIRST-DAY` `ab7bd93692d8446d30e3b095fcb5bd4e2f0787f7806ce4362d8edb4ebc4baf5a`, tree `e91c5c69fa6f`; with the VITE file, `e66c24211fa7`. This word does not cover the walk's patch itself.

**Conditions**

1. The owner's yes to the words, the Library's empty screen and the starter lesson (FD1 to FD3, below).
2. The patch and the VITE file land together. Without the VITE file teacher Home's first load grows by 859 bytes (and student Home's by 31, the lane's figure).
3. The integrator's go-ahead for `vite.config.js`, `src/app/teacher/TeacherWorkspace.jsx` and `src/components/teacher/next/NewTeacherHome.jsx`. The three are named and unanswered.
4. On the newer base `c7d76ab2144f` the patch must be cut again. The walk's patch is already in there, and one file refuses: the ledger record `docs/plans/switch-ledger/src/app/teacher/TeacherWorkspace.jsx.json`. With that file left out everything else applies and 64 of 64 near tests pass. The new cut needs its own ledger run and a CONFIRMED.

**Switch off**

- First load, by content with names held still: 0 bytes on sign-in, student Home and teacher Home.
- The whole build is not quite byte for byte the same. One file, `NewTeacherHome`, is 3 characters longer: `!1,`, an empty child that draws nothing. I accept it.
- No file under `functions/` and no rule or index changes. No existing test is edited.

**What I ran on the fourth cut**

- Ledger from the base in one step: 0 on the four trees that hold the patch without the WORKFLOW file.
- Whole platform suite on `dee4e7d03df1`: 25,067 pass, 0 fail, 2 skipped (they need the emulators; the patch adds no skip). `districtWrappedMathPath` was run alone, for memory: 6 of 6. `tests/tools`: 2,165 of 2,165.
- Browser, sealed rig, made-up school, switch on, both teacher views, laptop at 1366x768 and phone: the lane's journeys, 54 checks, no finding, nothing reached a real host.

**What I tried on earlier cuts**

- A class with no bell times: Attendance opened that class's own room, and "Absent" was saved for the right class (second cut).
- A teacher whose lessons are all from last year sees the usual Home, not the first-day step (second cut).
- Lessons slow by 6 seconds, or refused: the loading or error page, no false step (first cut).
- Eleven breaks of my own: ten red. The eleventh, Attendance names also shown while a class is in session, stays green and does no harm.
- The starter lesson, read whole on the second cut and unchanged since: the exit ticket now asks only what the lesson teaches, and each question names its own standard first.

**The lane's results, not repeated here:** CI's plain checks, 20 of 20; 13 of CI's browser jobs on `b93fb4e67a86`, all pass; the walk in a second made-up district, where the lesson was stored once with that district's label. CI's other browser jobs were not run.

**Not run by anyone:** a student doing the lesson from start to end, a screen reader, dark mode, Safari, Firefox.

**For the owner**

- **FD1, Home.** May a teacher who has given no lesson see "Your next step: give your class its first lesson. Nothing is assigned yet, so there is nothing to watch or grade.", a button "Open the Library", and, in the usual view, "Attendance:" with the class names?
- **FD2, Library.** May an empty Library say "Start with a ready lesson. Your Library is empty. This lesson is ready to use: look it over, change what you like, then give it to a class. Nothing is saved until you create it.", with "Look it over", and below it "Have a lesson of your own? Bring it in under Assignments." with "Open Assignments"? If it fails: "The lesson could not be opened. Try again."
- **FD3, the lesson.** May the 12-question lesson "Two-Step Equations: Undo, Then Check" be the one offered? It is in full in the lane's `STARTER-LESSON.md`.

## 28 December, 22:50 UTC: HELD-OWN-NUMBERS-KEEP-THE-ANSWER, row 47, words only (Chromebook-day lane)

**COVERS** branch `claude/lane-review-student-chromebook-day` at `e30bab0eb7`; patch sha256 `f4f4d0c823c2c4abcfb679fa9229acc32bb0cab87723a612eed133217782f922`; base main `37c44e455586`. My tree, applied from scratch, is `d765bdf01837`, the lane's. The cut I confirmed before, `b398cd51a4dc`, gives `988a5217835c` on the same main. Ledger 0.

**VERDICT: CONFIRMED. TAKE.** It replaces `b398cd51a4dc`.

1. **No running line of app code differs.** I read the whole difference between the two trees. In `src/QuestionEngine.jsx` only two comments move.
2. **No check is gone or loosened.** 21 checks run in both. Conditions, waits and the values asked for are the same; names, two local variables and one word of the page's address are not. I ran the script, every outside request blocked: 21 of 21 with the patch.
3. **The words say the rule and no more:** a question built again unchanged keeps the answer typed into it and what is open; a new problem, or a question the teacher has changed, starts clean.

**Not run by me:** the lane's whole build, its mutations on this cut, and the near tests beyond the ledger's.

## 28 December, 05:50 UTC: D9, the Work View matrix waits for the balanced step (chance failures)

**COVERS** branch `claude/lane-chance-failures` at `4fc238e7b6`; patch sha256 `c536611db0bd8a6a54edcdfcf8d9c59dbcd7af0214e597c7bed4dfe7a74d9b5b`; base main `e621c17f0d0d`. My tree, applied from scratch, is `5fc39a6a7bf8`, the lane's. Ledger 0. One file, `tests/browser/workViewMatrix.mjs`.

**VERDICT: TAKE.**

- **The cause is as the lane says.** The tool makes the step 620 ms after "Keep as written" (`StepByStepAlgebraCore.jsx`), and puts the new equation on the board in the same render that takes the button away. The check read the board after a fixed wait.
- **Nothing is loosened.** No check is taken out or skipped. A button that never comes or never goes is a red; a step that could not be saved leaves a button of the same name, so that is a red too. The second edit's result was not read before and is now, in every scene.
- **My runs,** the balance scene at all five sizes, every outside request blocked, three of each: main as it is, green; main with the step at 1,400 ms in place of 620, red three of three, with the lane's message; the patch as it is, green; the patch with the late step, green.
- **One thing it does not catch, on main as well, and no condition:** I planted a fault where the second step takes the button away and changes nothing on the board. The matrix stays green, three of three. If the lane is in this file again: after the second edit, read the board once more and ask that it differs from `beforeEdit`, as the first edit is asked. Not tried.
- **Not run by me:** the other scenes of the job and the whole suite. The lane ran the whole job green once.

## 27 December, 09:15 UTC: ruling on the same red step beside UNCHANGED-QUESTION-KEEPS-WORK

**COVERS** patch `a228a77881dcba5bb2f815ec71090d8ca62574636a6c1d1769d5582ef9bde6be` on main `7205e19b49f0` and `721e2925d01f`, tree `321f75985c8e`. The lane reports its whole suite, lint and both emulator suites green, and 131 of 132 browser steps green. The red step is `newStudentViewSecureTest.mjs`, 4 of 193: the two checks I had named, each at 390 and at 1366, on the course Test.

**RULING: chance reds of the check, not the patch's. The condition on my TAKE is met.**

- This patch does run inside a Test's tool questions, and all four reds lean one way, so I did not settle it by reading alone.
- **My own runs,** every outside request blocked, the course Test half of that step at both sizes, turn about: main alone 84 of 84, three times; with both patches 84 of 84, three times.
- **What this does not show:** the course half alone is a lighter load than the full step, and I saw neither red on either side. A steady fault of the patch would have shown in three runs; a rare one need not. The words and the count come from the Back notice and the integrity log, and the patch touches neither.

## 27 December, 04:10 UTC: ruling on one red step beside ANSWER-KEPT-FOR-ITS-QUESTION

**COVERS** patch `721e2925d01f4f234087ebd741238d076a2e4ed8752be0ebca34d2f7a008aae4` on main `7205e19b49f0`, tree `821bbb2bceac`. The lane reports 131 of 132 browser steps green and both emulator suites green. I did not run those jobs.

**RULING: the red is the check's own chance red, not the patch's. The condition on my TAKE is met.** No more runs of main alone are asked for.

- **"Trying every way out is as many integrity events as today":** by the lane's six runs, main alone shows it in two of three, in either direction.
- **"The saved words are today's":** it did not show in those six, so this half rests on reading. The words are the ten-second notice after Back, from `src/app/student/useStudentBrowserHistory.js` line 125. The check reads the page once in each view with no wait for that notice to go. Those lines are the same on this main as when the base alone was red on 25 December.
- **The patch cannot reach either:** it changes the body of one handler in App, one prop of the assignment screen, and what QuestionEngine hands to that handler. The secure Test's screen passes no such handler.
- **The mend is D5** `093d2450c456`, which waits for the notice to go. It is taken and is not in this main.

A red in this step may be passed over for those two checks only. Any other red in it counts.

## 27 December, 01:10 UTC: DRAFT-SAVED-ONLY-WHEN-TYPED, row 70 (question screen lane)

**COVERS** branch `claude/lane-polish-fixes-question-screen` at `e8ef75682a`; patch sha256 `ced062a11c09a2944ec09e16a92f23057efa3c7fbf6414d59a195317ee4b9cc0`; base main `7205e19b49f0` with both question screen patches, the fourth set `88e52fb3442d`, the eleven, one-Submit, the heading, the step words and row 71. My tree is `d9a3a09b335a`, the lane's. Ledger 0; the tests of that whole run of patches 210 pass, 0 fail.

**VERDICT: TAKE,** once the owner says yes and the lane's jobs are green. No line of code differs from `646d7d8bcc13`, which I read in full on 26 December; one line of its note is new, the one I asked for.

- **In a browser,** 1366 by 768, a made-up school, opened from the student's Home, every outside request blocked. Nothing is said before anything is typed; "Draft saved." stands under the question typed on, also on coming back to it; the next question, not typed on, has no line.
- **For the owner, in plain words:** "May 'Draft saved' appear only under a question the student has typed on? After a reload it stays away until they type there again. And may the notice before time ends say 'Unfinished answers are not.' in place of 'An answer you have not finished is not.'?"
- **Not run by me on this tree:** the whole suite and the lane's browser jobs.

## 27 December, 01:00 UTC: UNCHANGED-QUESTION-KEEPS-WORK (question screen lane), and what I took, on the new main

**COVERS** branch `claude/lane-polish-fixes-question-screen` at `cb57ec4041`; patch sha256 `a228a77881dcba5bb2f815ec71090d8ca62574636a6c1d1769d5582ef9bde6be`; base main `7205e19b49f0` with ANSWER-KEPT-FOR-ITS-QUESTION `721e2925d01f` on it, tree `821bbb2bceac`. My tree, applied from scratch, is `321f75985c8e`, the lane's. Ledger 0.

**VERDICT: TAKE,** once the lane's own suite and browser jobs are green on it.

What it enforces: a question made again with the same key and the same content is the same question, and what the student typed on it stays. A new version, or other content, still starts clean.

- **Whole unit suite on this tree, mine:** 24,712 platform tests, 0 fail, 2 skipped by main's own files and not by this patch; 2,165 tool tests, 0 fail.
- **In a browser,** at 1366 by 768 and on a phone, the real App with a made-up school, opened from the student's Home, every outside request blocked: the lane's case S, 11 of 11, and the rest of that file, case K included. Two scripts of my own pass as well.
- **My breaks,** five of five red: the key alone compared, the content alone compared, never kept, always kept, and the kept question not handed over.
- **Questions from the repository's own files,** 1,873: the rule holds for each.
- **First load by content, names held still:** 0 bytes on top of the first patch (the two together 22 less on both Homes); sign-in 0.
- **No word and no control changes.** Classic view and new view use the same lines.
- **Not run by me:** the lane's other browser jobs; an open hint, the scratchpad and a composed question in the browser. By reading, the same line covers them.

**What I took, on the new trees.** Fourth set rebuilt from its 82 files on main `7205e19b49f0`: tree `88e52fb3442d`, no added or removed line different from the old one. On it, each file unchanged and ledger 0: contacts `af8b744403bf`, then row 330 `a5351fa1918d`; the heights four `24dc2176a339`; goal lane's four and row 26 `b44eb54066d6`; TEST-NOTICE `1e2210f85f80`; D8 `a9486b75c375`; STORED-RECORDS `0c3a3f571682`; BLANK-SUBMIT `8d6fe149f480`; NUMBER-BOX CI `4f2b7f76f249`; rows 34 to 36 `4746678ade76`; ONE-WAY-TO-REVIEW `d7474e890025`. After both patches and the eleven: one-Submit, the heading, the step words, row 71 and row 70, tree `3f0036b84270`; row 70 is still NOT YET. The tests these files add or change are green; no browser job and no whole suite on those trees.

## 26 December, evening: ANSWER-KEPT-FOR-ITS-QUESTION, final cut (question screen lane)

**COVERS** branch `claude/lane-polish-fixes-question-screen` at `068f884fac`; patch sha256 `721e2925d01f4f234087ebd741238d076a2e4ed8752be0ebca34d2f7a008aae4`; base main `f92c3c2183ee`. My tree, applied from scratch, is `131f2e8dae36`, the lane's. The same bytes on the fourth set `a03ea60b50c3` give `6667355f7da7`. Ledger 0 on both.

**VERDICT: TAKE,** once the lane's browser jobs and its emulator jobs are green on this cut.

What it enforces: an answer is kept only for the question it was typed on. The answer carries its own assignment, place, version and section, and App uses those alone.

- **Whole unit suite on this tree, mine:** 24,706 platform tests, 0 fail, 2 skipped by main's own files and not by this patch; 2,165 tool tests, 0 fail.
- **In a browser,** 1366 by 768, the real App with a made-up school, every outside request blocked: the lane's case K, 12 of 12, and the rest of that file. By ways of my own, each at once and after a pause: Next, back and Next again, the Warm-Up, the browser's Back, Log Out, and the close. Each kept the answer for its own question and no other. Opened from the student's Home, as a student does.
- **My breaks:** the place, the assignment or the version taken from anywhere but the answer turns its tests red. Three breaks stay green in the unit tests I ran against them. I read those lines; they are right. A check on them would be welcome and is no condition.
- **First load by content, names held still:** student Home and teacher Home 22 bytes less, sign-in 0.
- **No visible change and no word changed.** Classic view and new view use the same lines.
- **Not run by me:** the lane's other browser jobs, the emulator jobs, and the way to the Exit Ticket, which was locked in my made-up lesson.

`86492909d063` is void: `studentWorkRecovery.test.mjs:505` is red on it. The lane found that before my suite reached it.

## The question screen's rows 71 and 70, 26 December, 19:40 UTC

Base: the fourth set's end tree `a03ea60b50c3` with the eleven, one Submit, the headings and the step words (`a466bf83efbf`). `claude/lane-polish-fixes-question-screen`. Trees mine and the lane's; ledger 0 on each step and in one step from the set.

### ONE-TRY-SAID-ONCE (row 71): TAKE, once the owner says yes

**Covers:** `5cdbed2b54bcc20e4582bea2c0bc49fa30b031134cd3ad3de178fe2996c070a8`, tree `f26c85cbecf2e8dcd9b3474f4c0870bfa826f344`.

- Before a choice question's only try the line is "This has one try.", then "Show a hint", then what a hint costs in small print. With the Hint panel open the button and the cost go from the line, because the panel has both. When a hint may be shown, and what is recorded, do not change.
- **In a browser,** 1366 by 768: the cost is on the screen once before and once after. Pressed with Enter, the button goes, and the cursor is in the hint, as on the base. `afterLastMiss.mjs` 332 of 332.
- The three checks it edits are named with old and new. They follow the words and are not looser: the offer is still held to "only while a hint can be given". Four faults of mine, each red. 118 platform tests that read the line, 0 fail.
- **For the owner:** "Before a question's only try, may the line be 'This has one try.', with the hint button and its cost beside it, and both go while the Hint panel is open?" Both student views.

### DRAFT-SAVED-ONLY-WHEN-TYPED (row 70): NOT YET

**Covers:** `646d7d8bcc137cffca1c9db17758cf0235ab6211ee71ccff8212cce2dd867d5c`, tree `55c51b26154d731a511564abd6a135079e5faf6a`.

One matter went to the lane by message, and its next cut answers it. The rest reads right:

- The three functions it shortens in `saveStatusModel.js` give the same answers as before: 55,296 cases of mine, old against new, 0 differ.
- **For the note and the owner's line:** after the page is loaded again, a question whose saved work comes back shows no "Draft saved" until something is typed in it again. Today it does.

Not run by me: the whole platform suite on these two, `phoneSaveLineJourneys.mjs`.

**The whole suites on the solver lane's fourteen, Start over and the question screen's four together** (said to be running above): 25,075 platform tests and 2,201 tools tests, 0 fail, 2 skipped as on main.

## QUESTION-NOT-DRAWN-OFFERS-NOTHING (row 257), 26 December, 19:00 UTC: TAKE WITH CHANGES, one line of test

**Covers:** `claude/lane-secure-test-squeeze`, sha256 `c6961f1114690c0d1fb8d36056fb39602a98cdbe9f71e419dd087b9fc53cfff4`, on main `f92c3c2183ee`: tree `0845a86d6b030ca40afe0dfe8612c1c007c88bca`, the lane's. Alone on the fourth set `a03ea60b50c3`: `88d641534e82`. Ledger 0 on both. I did not rebuild the lane's `fc8b9c7164c6`, which has two more files under it.

**Cut again, 18:50 UTC: `c46362c33437a2d22e81dca87804c50290c69d0e41c111980ce28ec5b77ed93a`, tree `d8f1a288faea`, mine and the lane's, ledger 0. My change is in and nothing else differs: CONFIRMED, TAKE once the owner says yes.** What follows was read on the first cut.

**The form after the eleven, 18:55 UTC:** `6b55c7d4082f87884211476072db3373e6e340ad269af07e9f7bb63390435512`, on `a03ea60b50c3` with the eleven: tree `e363b82c6cfce0c84d41eddc351a3a87b44b2bf1`, the lane's; ledger 0; 38 tests, 0 fail. Two ledger lines differ and nothing else: **CONFIRMED.** It goes on after one Submit, the headings and the step words too (`af47c01a26c9`), but not after the solver lane's fourteen: the same ledger file.

**What it does.** When a question could not be displayed, there is no Submit, no hint, no similar one and no word of tries. "Ask my teacher" and "Start this question fresh" stay. Where only the tool's code did not arrive, the hints stay. A question that is drawn is not touched.

- **The fault is real.** On main, with an answer typed and the question then failing, I saw Submit pressed and one answer sent, on a Chromebook and on a phone. With the patch nothing is sent, and started fresh both come back. `moduleRecoveryLock.mjs` passes; on main's app code its eight new lines are red. `hintsThatFit.mjs` passes.
- **No grading line and no server file changes:** two app files, `QuestionEngine.jsx` and `QuestionModuleBoundary.jsx`.
- **The secure Test:** its container is not touched. One thing changes there: a question of a type nothing draws loses a "Save answer" that was off already. The journeys for a broken item, a tool that throws and a tool that is gone, and the course test: 187, all pass.
- The 2,907 platform tests in files that name the engine, 0 fail. First load 0, 0, 0; no file's content changed.

**The changed sample, `CHOICE_QUESTION`.** The lane is right that `multipleChoice` is a type the engine does not draw, so `submitAndFinish.test.mjs` was reading Submit under the panel. With main's helper that test is red at that one place and nowhere else. No expectation in it changed. I broke the code six ways and ran it with the old sample on main and the new one here:

| Broken | Old sample | New sample |
| --- | --- | --- |
| A choice question no longer held to one try | red | red |
| The one-try notice gone | red | red |
| The words "your only try" wrong | red | red |
| A choice question in answer boxes, the kind students get, not counted as one | green | **red** |
| The name `multipleChoice` not counted as one try | red | **green** |
| The same rule for My Math Path's own kind of question | green | green |

So it holds more than it did for questions students see, and loses one thing: that the name `multipleChoice` counts as one try. No other test I ran catches that. No student is shown such a question today, so no harm follows; but it was held, and one line keeps it.

**The one change.** The old sample is already in the new test file, as `FOREIGN_CHOICE`, and there it expects no Submit, no hint and no try: that is the test to add, and it is there. Add to `tests/platform/questionNotDrawnOffersNothing.test.mjs`:

- `import { resolveQuestionMaximumAttempts } from '../../src/attemptPolicy.js';` and `import { getEffectiveActivityPolicy } from '../../src/platform/policies/activityPolicies.js';`
- a test: `const policy = getEffectiveActivityPolicy('warmup'); assert.equal(resolveQuestionMaximumAttempts({ question: FOREIGN_CHOICE, maximumAttempts: policy.attempts, activityPolicy: policy }), 1);`

Tried: green, and red when the name is taken out of `functions/shared/attemptPolicy.mjs`.

**Landing.** After the question screen's eleven it does not go on: one ledger file, `QuestionEngine.jsx.json`. Its app lines do. Whichever lands second needs its records cut.

**For the owner:** "When a question could not be displayed, may Submit and Hint go away until it is shown again, so that no try is used on it?" Both student views, no switch.

Not run: the whole platform suite on this patch.

## The solver lane after the question screen's eleven, 26 December, 18:15 UTC: CONFIRMED, both

Base: the fourth set's end tree `a03ea60b50c3` with SET-OF-ELEVEN `ffce9dddcbb5`, tree `23bc202a86d2`. Trees mine and the lane's; ledger 0. `claude/lane-solver-anywhere-design` at `d1afc43ef`.

- **START-OVER-AFTER-THE-ELEVEN** `c4666131b80ca2c9fc7c166c73f75f53ceaa9e1a9f6709fee1559f339b34b694`, tree `f17d706a465c`. The clash I had found is joined. No line of code, test or note differs from `0affa8e6c125`, and its four ledger reasons are the same. 710 platform tests that read the solver, 0 fail.
- **SOLVER-SUPPORT-5C-BUTTON** `8c2226350bcbbd597e7a220b82669021fd44237eb16c7d37197f72c8cb0e4836`, in place of `185320eb29f1`, which is audit three's: no line and no reason differs. I applied the fourteen and their joining records in the lane's order: every checksum and every tree is as its list says, last `bb50897da179`, in one step `6977232ef452`.
- **With the rest of the question screen's:** the fourteen go on after one Submit, the headings and the step words as they are, tree `09eb9813404d`, ledger 0. Start over goes on after the first two, and not after STEP-WORDS `f292cf9d60fc`, nor that after it: one ledger file, `StepByStepAlgebraCore.jsx.json`.

Not run: a browser on these trees.

## One run over everything, and five cuts, 26 December, 17:55 UTC

Base: the fourth set's end tree `a03ea60b50c3`. Trees are mine and are the lanes', but where said. Ledger 0 on each. Browser runs in my sealed network, which first refused real Firebase addresses; nothing reached a real host.

### The whole suites, over all I have passed

Twice today a patch I had passed was red in a test of main's that I had not run. So I put what I have passed on one tree, on the fourth set, and ran the whole platform and tools suites once: **25,103 and 2,201 tests, 0 fail,** 2 skipped as on main. On it: the question screen's eleven, one Submit, the heading and the step words; contacts, rows 34 to 36 and 330; the scratchpad and the one review button; path unread; the regression and the robots' label; ASVAB-1, 5, the water level, the checker and the stored records; D3 to D7; the goal lane's 1 to 4; the heights lane's four; the survey's two. Tree `a9a3484e3c95`, scratch only: the heading was joined by hand, and one goal file went on without its ledger record. On the same tree `blankSubmit.mjs`, the one-Submit and formula-box cases and all of `secureExamNavigation.mjs` (700) pass.

**Not on it:** START-OVER `0affa8e6c125` and the eleven change the same lines of `StepByStepAlgebraCore.jsx` (near 108). Each goes on the fourth set alone; together one must be cut again. TEACHER-SEES-NO-COUNT `92e732f06b3f` and PATH-UNREAD `2ec3197a21fa` share a ledger file, as said before.

### WEEKLY-PATH-PRACTICE-EXISTS (row 26): TAKE, once the owner says yes

**Covers:** `claude/lane-goal-setting-build` at `068613218`. `8b17625d3b037d7cf97d85881a1265f6787f6925cb7343d59aeb905dd8ddb2da`, tree `de19b4aa56c3`, for one pull request with files 1 to 4; `fe58b7a1da11650e0d8d80ca84772a8e4343c8bf9de976708406d3c93439032b`, tree `dbb8fe5b2b16`, for one of its own after them. Same code, test and note lines.

- **The digest test is main's, untouched, and green.** The plan carries one function in place of two fields.
- **CI's `weeklyPathReadySkills.mjs` is changed and named.** Read and run: 13 lines on a laptop, 13 on a phone, all pass. A new week has four sessions that can start. A week already given keeps the skill, and every old line on its card runs as it was. It is stricter than before, not looser.
- Both guards for a change of course are now held by a test. 1,372 platform tests that name the weekly path, 0 fail. The lane ran the whole suite: 0 fail.
- **For the owner (N71):** "When a skill has no practice yet, may the week leave it out even where the teacher chose it, and tell the teacher so?"

### TEST-NOTICE-HIDES-NOTHING (row 245): TAKE, once the owner says yes

**Covers:** `claude/lane-chromebook-heights-new-views`, sha256 `ae34bf490498e2be1983d63317cf522f09e25df93eb598f2f684e4e3bc2fe75f`, tree `a3a9ce85e2b9`.

- In a secure Test the "Stay in the test window" notice now has a place of its own above the header. Before, it lay over the clock and three buttons on a Chromebook, and over the whole header on a phone.
- **Measured** at 1366 by 633 and on a phone, a practice test opened from the student's Tests, against the base:
  - At the top of the page nothing is covered. The question moves down by the notice's height, 185 pixels on the Chromebook, and back when it is closed.
  - Scrolled, with the cursor in the answer box: the box does not move at all. On a phone the notice then lies over what is left of the header, as today.
  - With the graphing calculator open: the drawer moves down with the toolbar, covers none of it, and is shorter by the same height. The box in use stays in sight.
- `secureExamToolFocus.mjs` passes. `secureExamNavigation.mjs`: the journeys not cut off by my own time limit in a first run (655, no fault) were run again and pass. 251 platform tests that read the screen, 0 fail.
- **For the owner:** "In a Test, may the 'Stay in the test window' notice push the test down while it shows, in place of lying over the test's name and clock?"

Not run: Safari, which does not hold the page still as Chrome does; first load.

### D8, the notices journey: TAKE

**Covers:** `claude/lane-chance-failures`, sha256 `e2aec1a8308fd58192be844a8f19da43038d0f6161aa19f6ec56de2b993c862a`. Tests only. The journey now sends the event the app hears. I put a wait of 9 seconds after it: the notice is still there and the journey passes. With the old event and the same wait it is red at all three sizes. No check is looser.

### The question screen's two cuts

- **ONE-SUBMIT-AFTER-THE-ELEVEN** `42aa7ad02e5995f262c6b5d883a02543b21f383aa06d7541c4a447d568693454`: one mark moved on one line, and that line's record. `transformationsLabSharedGrading.test.mjs` was red on `e4daadda0fd1`; it is green, unedited.
- **QUESTION-HEADING-NOT-TOOL-NAME** `95bb6f5aa83dbca106051f4bf76c4fe684b23622e4e51045b5dde0b956eea0c5` goes on the set's earlier end tree `25d7b23ae8eb` (tree `8ed46e256fb5`) and not on `a03ea60b50c3`. **The one change:** take out its hunk at `assignmentChromeJourneys.mjs` line 440, which the set now makes itself. Tried: the rest applies, STEP-WORDS after it, ledger 0, tree `2c940be69e25`, and the suites above ran on that. The lane's trees for these two were on the earlier end tree.
- **Cut again so, 18:00 UTC:** `021fbf306acb09512e6526bd17ae6c40508e2e8fcb1c235d8b4e8332186bc2e0`, tree `8c008831b326`, then STEP-WORDS, `a466bf83efbf`; mine and the lane's, ledger 0. Only that hunk and its row in the note are gone. **A slip of mine:** when I joined the heading by hand above I also dropped its own new browser case, so tree `2c940be69e25` is not the one to compare with. No app line was missing. That case, and the formula-box one, now pass on the right tree. The lane reports one Submit's jobs green.

## On the fourth set, 26 December, 16:10 UTC

Base: the fourth set's end tree `a03ea60b50c3`, rebuilt from its 82 files. Every tree is mine and is the lane's. Ledger 0 on each, but where said. Browser runs in my sealed network, which first refused real Firebase addresses; nothing reached a real host. The platform suite ran once on all of these together (tree `002e00fb945a`): see the end.

### NEW-VIEWS-SCHOOL-HEIGHTS: TAKE, once the owner says yes (N20)

**Covers:** `claude/lane-chromebook-heights-new-views`, sha256 `6793c52d6efd230bb502c56c90f3b508b3d780e43f595a1beaab24c777fd15f6`, tree `027834aa0b31`. Replaces `b95dcbfd36c4`, and `501253cdd3ca` and `96f143a6e330`, which I read as TAKE WITH CHANGES.

- **New since the cut I took:** main's new student frame mended two of its three student faults, so those hunks are gone. In their place the calculator's keys share the height that is left under the question's own bar, in the new student view.
- **My change:** the lane asked about larger text, and it was a fault. At 125% text and 633 tall, a school height, the row 0 . a/b = was cut in half in the new view, where main shows it whole. The space for the heading and entry line was a fixed 208 pixels; it now grows with the text. I tried it at 100, 125 and 150%, at 600, 633 and 768, both views: every key whole, none under 32 pixels. It is in this cut, with the same for the new view's own rule, and in its check.
- **Its own check on this cut,** 1366 by 768 down to 560, both student views and the new teacher view: all pass.
- **What is left:** at 200% text the last rows need a scroll at 600 and 633, as on main. In today's view at 768 that is new: main shows the row there, with the panel's top under the name bar.
- First load 0, 0, 0, the four together.

### LIVE-CHALLENGE-LOCK-IN-SIGHT and the CI step: CONFIRMED

`e8613c59bdd2e4628cb2df97483de6c5997858978dddda531abf2b35966ed037`, tree `e713769a7486` after the two above. One line of app style differs from `3096c9610c50`: a height of 640 pixels is written 40em, the same at the usual text size. `chromebookLayout.test.mjs` was red on that cut, and I had not run it: **do not land `3096c9610c50`.** Its check passes at 633, 600 and 560. The CI step `d0784914aeff` is the file I took.

### SUBMIT-PUTS-THE-KEYPAD-AWAY (row 122): TAKE, once the owner says yes

**Covers:** `60a43348fc3f453f1730626eeee35c2dac25e9e472dc2c2f4941fbb9a9f0d68e`, tree `797a3e3e50ed` alone, `e1c53971eb2e` after the three above.

- On a phone, a tool's own Submit now closes the number keypad, as Done does, so the result is not under it. A Submit still closed for want of an answer leaves it open.
- `toolOutcomeReach.mjs` passes, and its two new lines are red with the app code of the base, on both phone sizes.
- **The branch only a unit test held:** I pressed Submit with the cursor left in the box, as an iPhone does. The keypad goes, the result shows, and a touch on the same box opens it again and types.
- **It also closes on a "Check" inside a tool with several parts,** because those buttons carry the same mark. The student touches the next box to go on. That is what Done does today, and the result of the check is then in sight.
- **For the owner:** "On a phone, may Submit close the number keypad, so the result is seen without pressing Done?" Both student views.

### WEEKLY-PATH-PRACTICE-EXISTS (row 26): NOT YET

**Covers:** `claude/lane-goal-setting-build`, `slice-patches/on-fourth-set/5-WEEKLY-PATH-PRACTICE-EXISTS.patch`, sha256 `d64762d85f8cb00a979d17bf207fed6792bb8b882409c077b71731868a6b185c`, after the lane's files 1 to 4 (tree `acf7581d75c3`), tree `082290588bca`. My word on its older cuts is withdrawn with it.

1. **`assignmentAverageSecureAtMost.test.mjs` is red.** It holds a digest of what every reader says, and the plan now carries two more fields, `inputs` and `remake`. With those two lines out the digest is main's again, so nothing else in the plan moved. The test must leave them out, or the number move with that proof beside it.
2. **CI's `weeklyPathReadySkills.mjs` is red,** 8 lines, laptop and phone; green without the patch. It expects the skill with no practice in the week, with a card that says so. A new week now leaves it out. The check must change, and be named: a new week has four sessions that can all be started (I tried that line: green), and a week given earlier still shows that card. My way of setting up the second half did not work; it is the lane's.
3. **Ledger:** 0 in one pull request with files 1 to 4; 1 alone after they have merged. It waits for the owner and they mostly do not, so a records form is owed for that order.

**Read, and right:** the rule is fetched with the index, and the week waits for both. If it cannot be fetched nothing is left out. The defaults taken out of `weeklyPathPlan.js` are the ones the two functions it calls hold. A teacher who changes course sees the plan as made until the new index is read. A student's course is set at sign-in and does not change under them. First load, measured: 0, −34, −34. Its tests 34 of 34; `myMathPathProgress` and `myPathFreezeFailure` pass.

### The survey lane's two: CONFIRMED

- `eadf7b724f840a37f8bb50f69ef0676c5870793dbaf5d8bb121ac44dd742e4bb`, tree `29ed52de4762`: code, tests and note are those of `95e9757c70fc`; the reasons now name Q522, which is true. `blankSubmit.mjs` passes. On bare main use `95e9757c70fc`.
- `97b8fb2d381267ed6fc4f289ef8a6b30038426b9cba75ae02d75c1a9826041fb`, tree `c55c80e1df4f`: a step in CI and three lines of its list, the same lines as `f3568bda05f1`. `numberBoxWords.mjs`, the check it adds, passes.

### The platform suite on all of these together

24,961 tests: 24,958 pass, 2 are skipped as on the base (no patch here adds a skip), **1 fails: the digest in WEEKLY-PATH-PRACTICE-EXISTS above,** which passes on the goal lane's files 1 to 4 and on the heights patches without it. Not run: `tests/tools`, CI's other browser jobs.

## On main after the third set, 26 December, 14:50 UTC

Base, unless another is named: main `f92c3c2183ee5547309746815f2a1fe81f87eb3c`, tree `ad62c9cc72ec`. Every tree is mine, applied from scratch, and is the lane's. Ledger 0 on each, the last table apart. Browser runs were in my sealed network, which first showed that it refuses real Firebase addresses; nothing reached a real host.

### 15-TEST-ONE-WAY-TO-REVIEW: TAKE, once the owner says yes

**Covers:** `claude/lane-walk-new-student-view`, sha256 `eab14ca244336df5fbb8d461cdbc0e7136c799a4e9c981227c523110cca9685c`, tree `c40cf32b552d`; and the form that follows TEST-SCRATCHPAD-KEEPS-DRAWING, `03f3a81b0754d48321d94e03498f0c825ffb3b1663fb6797a2b3bddba98a38a3`, tree `cb0654b9aa9d`. The two have the same code and note lines. Use one, not both.

- **What it does.** On a Test's last question the button on the right says "Review and submit" and opens the review. The second button, which did the same, is not drawn. The question list keeps its own.
- **The first cut, `7ebaebce8f69`, had a fault the lane found as I did:** `secureExamNavigation.mjs`, offline journey, presses Next until the review opens, and on the last question there is no Next. Main alone 10 of 10; with that cut 2 red. The lane's repair presses the button on the right. It is as strict: what is checked after it is untouched.
- **Run on this cut:** all of `secureExamNavigation.mjs`, 700 of 700, a Chromebook at 1366 by 768 and a phone. Its tests 15 of 15; the 296 platform tests near it, 0 fail. On the first cut, whose app code is the same: `secureTestSavesWhatIsShown` and `newStudentViewSecureTest` pass. `secureSaveRetry` was still running at my own time limit, with no red.
- **First load,** two builds, names held still: 0, 0, 0; no file's content changed.
- **For the owner (N78):** "On a Test's last question, may there be one button, 'Review and submit', in place of two that open the same page, 'Review answers' and 'Review and submit'?"

Not run: the whole platform suite, `secureSaveRetry` to its end.

### ONE-SUBMIT-AFTER-THE-ELEVEN, new cut: CONFIRMED, and my earlier word withdrawn

**Void since: `e4daadda0fd1` is replaced by `42aa7ad02e59` (above).**

**Covers:** `claude/lane-polish-fixes-question-screen`, sha256 `e4daadda0fd1de4272e0b16997ccb200a4776030a1f52dd85bdb3bd6c3586ba7`, on the eleven `ffce9dddcbb5` (tree `6d658f7a7ac9`), tree `1fafdda85ab3`.

- **What I missed.** I said TAKE to `7f7c1913cb9e` and `f90223a59a04` without running `blankSubmit.mjs`, one of CI's own checks. It is red on them by the lane's run: with Work View closed, its hidden Submit made a second status line on the page, and in Work View the words were said behind the open window. Do not land either, nor `d7d583aaa01c`.
- **The repair** is four code lines in `EnlargeableFigure.jsx`: the side list's Submit closes for a blank answer only while Work View is open. The rest of the difference is one line of `submitAndFinish.test.mjs`, the lane's own browser case and its note. The browser case now also presses the written answer's Submit while the work is shut: it says why, uses no try and records nothing.
- **Run by me on this tree:** `blankSubmit.mjs`, all passed; `oneSubmitInWorkView`, all passed; its tests 158 of 158. First load 0, 0, 0 against main, the eleven with it.

Not run: the lane's other browser jobs, the whole platform suite.

### The two sets of student words, cut again: TAKE, once the owner says yes

**Covers:** QUESTION-HEADING-NOT-TOOL-NAME `27c62ab7c68372e4f53f69cbbfa09f19cb5048567e40e219f1d9951aa8e017c9`, tree `3c03906c1e71`; STEP-WORDS-ABOUT-THE-MATH `f292cf9d60fc306f1e1455a4c375da7d6c6faa08c55107cd99a1b43e25f2e302`, tree `a1c65750577c`. After the two above, in that order.

- My repairs are in as I wrote them, and both notes name every edited check, old and new. Beyond them, one thing: Answer Formats keeps its four tags in a teacher's Math Tools and loses them only in a student's question, so what the owner is asked (N1) is true.
- **Run on the last tree:** `radicalWorkshop.mjs`, every journey; `algebraicSystems3x3.mjs`, the two 3 by 3 journeys; the platform tests of both, and those that name these words, 0 fail.

Not run: the 19 browser jobs and the whole suites the lane says it owes; first load.

### School heights, two files moved: CONFIRMED

**Since then: `3096c9610c50` is replaced by `e8613c59bdd2`; do not land it (above).**

**Covers:** `claude/lane-chromebook-heights-new-views` at `a764793dd8`. LIVE-CHALLENGE-LOCK-IN-SIGHT `3096c9610c50eec49ca979224383a0843f916cfbfcc681b0908937a4acffd1f6`, tree `76de3bb6799d`: the same check, a few lines earlier. `liveChallengeChoiceKeyboard.mjs` passes, the three heights included. The CI step `d0784914aeffc18dfc90d3cea8f7a0ea274062acfefde4c6701bf12d28270b1e`, tree `0a3a7e6b7b76`: one line of `ciAreas.mjs` in another place of the same list; 252 tests that read that file pass. Their conditions stand: the owner's yes (N36) for the first, the integrator's word for the second.

### Contacts and follow-ups, words only: CONFIRMED

**Covers:** `claude/lane-polish-top-twenty` at `e7d960b2d`, sha256 `3c9606b080e6904ba291bd7509bf93046ed2d303ad7520ffc5881c3417d78277`, on the fourth set's end tree `25d7b23ae8eb`, which I rebuilt from its 82 files. Tree `dd5cc7272910`.

- Compared by script with `acd0b7073d8a`: in `src` one comment, no code. In the tests two headings, three names and one message; every value checked is the same, and none was taken out. Two notes, and three ledger reasons.
- The form for bare main, `324af95b4efa`, has the same code, test and note lines. 77 tests near it pass.

**Cut again, 15:05 UTC, on the set's new end tree `a03ea60b50c3`,** which I rebuilt from its 82 files. Contacts `b4cd2cf86389fdac5d7f62b46ad53b976584c71ade4643d91a45b253651b9986`, tree `c411e26c9206`; the cut for bare main `6e4e17ca19c55c0fcca184e1939ab6df55df3f2a3d410aadefa85693f8f33961`, tree `3260e0552733`, has the same lines. Row 330 `6a176efab6a882d5595149a632833dcc8bef7ba5d898b40bda2b316fa0439b0e`, tree `4bf9478cab62`: no code, test or note line differs from `7b9b90499940`. In the contacts patch only comments, test headings, one test's name, notes and ledger reasons differ; every value checked is the same, and I read the new words: they are true of the code. Ledger 0 on all three; 74, 74 and 80 tests, 0 fail. **Both words hold.**

### Row 330, the student progress brief: TAKE, once the owner says yes

**Covers:** the same branch, `3-row-330-progress-brief.patch`, sha256 `8e462a4226763db9eaa9243c468b77faf3a39ed2c7461596e5cada0a4263b9d4`, after the contacts patch and rows 34 to 36. Tree `11223733f856`. **Now `7b9b904999401a54391ad73abf10267d1f2245d2fcec424244d1c9882f5d8d28`, tree `97e5b6b87438`:** one row of the note is gone and nothing else differs. Ledger 0. What follows holds for it.

- The brief now says it is the teacher's and not the family's, above it and in its second line, so in a copy as well. It is shown only for the student it was made for. The line saying there is no class context goes. What the brief holds is unchanged. Nothing else in the app uses its text.
- **In a browser** at 1366 by 768 and at 390 wide, made-up school, Parent Contacts from the teacher's menu, classic and new view: 12 of 12. 172 platform tests near it, 0 fail. Four faults of mine, each red.
- **For the owner:** "The student progress brief can hold integrity actions and support history. May it say, above it and in its own second line, that it is for the teacher and not for the family?" It changes both teacher views.

Not run: the lane's jobs, first load (the lane says 0).

### The whole-bank lane, six files: CONFIRMED

**Covers:** `claude/lane-whole-bank-checker` at `a54199576` and after. Full sha256s are in its README's first table; I checked each file against it.

- **ASVAB-5, the water level, ASVAB-2, 3, 6 and EXAM-PRACTICE-COMES-LATER:** every line of code, question, test and note is the one I took. Only ledger places moved; no reason or box changed.
- **ASVAB-5 no longer stands on 2 and 3.** Its question and test are the same, and it applies and passes without them. The owner's yes to 1, 5 and the water level is in the lead's record (group 5, 25 December).
- **The checker:** the code is the same. Two faults leave its list, because ASVAB-1 and 5 mend them. One count in `operatorToolsOneOpener.test.mjs` follows main's. I ran the full check: 7 known faults, 0 new, nothing unread. I worked the 49 changed answers by hand: 5 are ones a rule also works out; **no key is wrong**. Its tests 72 of 72.
- **Small, not a condition:** for a question answered in a tool, `--accept-keys` prints the question and an empty answer, though its help says every changed answer is printed in full. Nine of the 49 were like that: seven lines to graph and two regressions. I read those in the bank. `readingsFor` in `keyRecord.mjs` could print the tool's own part.
- **STORED-RECORDS-FIT** `461fed8e016383bcb30c00a4aa1690ad644b323754cb54ad7118b0b483f78274`: only the made-up administrator's sign-in differs. Its own emulator command: 54 of 54; the largest record 27,498 of 40,000.

### Everything else I took, on this main, unchanged

| Patch | Tree, alone unless said |
| --- | --- |
| The blank inequality `95e9757c70fc`; Start over `0affa8e6c125`; path unread `2ec3197a21fa` | `73a636bfbb10`; `686eb0e32f9a`; `b4b416b35204` |
| No count `92e732f06b3f`; pacing words `fdff737600b1`; row 437 `60d4868a6cd9`, then 417 `201bfb1fadaf` | `6032f945cba4`; `58e87478e80c`; `600cbd78fb19`, `db6e2b18a0e7` |
| Test scratchpad `2d6b9f928f42` | `fdf241a9e3f2` |
| Chance failures D3, D4, D5, D6, D7 | `33a9b6a2526c`; `24aced9baf3d`; `b5169799be3d`; `19639909b3c3`; `70e1eecbd5cd` |
| Regression `f08f0574a3c7`; then the robots' label `2efc2991dd0f`; then the records file `2c5251dd8e2c` | `050598ecbb41`; `d4fc5aa3c1e6`; `3a2a5b68f435` |

These were applied only: no ledger run and no test again on this main. NEW-VIEWS-SCHOOL-HEIGHTS, the Warm-Up banner, the left box and their records file clash on this main.

## Six files on the third set, 25 December, 23:25 UTC

**Base for all:** `1d0c8fcc1c88`. My trees, each lane's. Ledger 0 in one step for each set.

**A mistake of mine, put right.** At 20:55 and 22:50 I wrote that row 417 does not apply and needs a cut. It is cut to go on after row 437, and there it applies unchanged. I had tried it alone.

### The goal lane's four

**Covers:** `claude/lane-goal-setting-build` at `63c37e776`: `60d4868a6cd9` and `201bfb1fadaf`, the files I took; then `92e732f06b3f2017073d6055bf68df03a7697227adb59c4bc59aa48d5a83ebf8` (tree `0e10b38c38e8`, alone `75f060ca3c3d`); then `fdff737600b1a8a1dd3bd53a1e130ba16abad6a2ce4a36ff45ef6a045512579d` (tree `d03c17a21d79`, alone `7a14a319edfd`). The four together: ledger 0; the 1,418 platform tests in the files that name their screens, 0 fail.

- **TEACHER-SEES-NO-COUNT.** No app line differs from `679743dd0540`, which I took and drove. The one check I found missing is there: the week taken off the Path tab while the answer loads is now red. The ledger's reason names O44.
- **PACING-TWO-SHORT-SENTENCES.** Two sentences on Curriculum Pacing told a teacher that the part they choose changes a student's work. It does not. They now say less and are true. No setting changes.
  - **The edited check, read as the rule asks.** Main's own copy is red with the patch at that one line of `tests/platform/pacingPlainWords.test.mjs`, and at no other. The new line holds both new sentences, and a second one that the old claim is nowhere on the page. It is stricter. My fault, the old claim put back, is red.
  - **In plain words, for the owner:** when no district calendar is in use, may Curriculum Pacing say "Students still get work that fits what they know." and "MathMaster has split its skills evenly into parts, as an estimate.", and no longer say that the part the teacher chooses counts or changes the timing?

### The other three

- **ONE-SUBMIT-AFTER-THE-ELEVEN. Covers:** `f90223a59a0477d9afc66adadff02241bacab68f7e770e32d736144915a660b2`, on the eleven `ffce9dddcbb5`: tree `927d3321fad1`. No code, test or note line and no record's box or reason differs from `7f7c1913cb9e`. Own tests with the eleven, 158, 0 fail.
- **The records file. Covers:** `2c5251dd8e2c7ff6aa34776024fb0b18093fdf643eaa8c4b1fb9bdb1469f4073`, after `f08f0574a3c7` and `2efc2991dd0f`: tree `178f53dc841a`. One ledger file: four records of the two patches become two, which name both. No record of main's is taken out. Near tests 22, 0 fail.
- **The CI step. Covers:** `e06c99ea34fde785feba3f018cd72869d91e4bc003b97b24ee12777d8b233aba`, on NEW-VIEWS-SCHOOL-HEIGHTS: tree `16d557d99be0`. The step's five lines are those I took, in `pass3-student-screens` in place of `pass3-student-screens-2`. It starts its own server, so it needs nothing of the job. The line in `ciAreas.mjs` is the same but for its comment; that list is for the whole workflow, so the move changes nothing there. With the lane's other four and its records file: `53e9da1b75c0`, ledger 0. The 267 tests of the CI files, 0 fail.

**Also:** the survey lane says CI's own browser job is green on BLANK-SUBMIT-INEQUALITY-REWRITE `95e9757c70fc`, on `64515304585b`. By that my condition is met; I have not seen the run.

**Not run:** the lanes' jobs; first load on these cuts; any browser on them.

## Two sets of student words, 25 December, 23:10 UTC: TAKE WITH CHANGES, both

**Covers:** `claude/lane-polish-fixes-question-screen`, on `1d0c8fcc1c88`: QUESTION-HEADING-NOT-TOOL-NAME sha256 `57be727a2641d11a8772c1e8492b993d77ae07fb8b4db37386a0826bfb78b933`, tree `413d4dd1cc72`; STEP-WORDS-ABOUT-THE-MATH `6588776577e603f7c73833dbe2d1f5e7f7f3559beeba833ff54dbd3c49898976`, tree `62c49917e7d3`. My trees, the lane's. Ledger 0 on each. First load by content, each: 0, 0, 0.

Both change words that main's own checks read. An edited check must be named up front; the lane named two and there are six. It said it had not run main's own copies.

### QUESTION-HEADING-NOT-TOOL-NAME

**How it knows it is in a question: I could not break it.** The mark is set in one place, around every tool `QuestionEngine` draws. The teacher's preview and preflight, My Math Path and its simulator, Recovery, Live Challenge, the secure Test and the demo all draw their questions through `QuestionEngine`. The steps of a composed question are drawn outside the mark, but the two tools they use are headed with a task, which stays. This part I read in the code; in the browser I ran the lane's case and its other edited one: 15 of 15.

**What must change:**
1. `tests/browser/radicalWorkshop.mjs:98` waits for the words "Radical Workshop" inside a question, and stops. **Red with the patch, green on the base.** Wait for the heading instead: `page.locator('.mathmaster-tool-shell-header').getByRole('heading', { name: 'Your work', exact: true })`. Tried: all nine journeys pass.
2. `tests/browser/algebraicSystems3x3.mjs:387` counts the tag "Algebraic Systems (3×3 Substitution / Elimination)", which goes with the name. **Red with the patch** ("did not route to the 3×3 substitution workspace"), **green on the base.** Count `.mathmaster-reduction-workflow h3` with the text "3×3 substitution steps" instead: that heading is drawn only by that workspace, so the check is stricter than before. Tried: both 3×3 journeys pass.
3. The note says a teacher's Math Tools keep every name and tag. Not so for Answer Formats: its four tags ("Multiselect", "Drop-down", "Drag and drop", "Table") are taken out of the source, so they go there too. Say so in the note and to the owner, or keep them for Math Tools.

Main's own copy of `graphScenarioVisualMatchBoard.test.mjs` is red with the patch at the one line the lane named, and at no other. 1,294 platform tests in the files that name what it touches, with the lane's edits: 0 fail.

### STEP-WORDS-ABOUT-THE-MATH

The five lines say what the student did, and the waiting line no longer stands on a closed question. No step, mark or saved work changes.

**What must change:** two of main's own tests hold the old words and are red with the patch (950 pass, 2 fail):
- `tests/platform/multiRelationVisualPolishV5.test.mjs:49-50` becomes one line: `assert.match(src, /Every side is divided\. Use Simplify when you are ready\./);`
- `tests/platform/multiRelationFoundation.test.mjs:371` becomes `assert.match(src, /You did the same thing to every side of \$\{branchCount\} branches\. Use Simplify when you are ready\./);`

Each still holds what it held: that simplifying is left to the student, and that the branches are said. Tried: 38 of 38.

### Landing

Each goes on the base alone, and the two together (`8292dbe75975`). STEP-WORDS does not go on after the set of eleven, nor QUESTION-HEADING after the set of fifteen: ledger files clash. The one that lands later needs a cut.

**Not run:** the lanes' jobs; STEP-WORDS in a browser; every CI browser job. I searched all browser checks for the names and tags that go and found these two.

## What I took, on the third set, 25 December, 22:50 UTC

**Covers:** `claude/pr-third-set-25-december` at `1d0c8fcc1c88`, tree `8ef06aa10ad9`. Main is `e079f93ece87`. Each patch put on alone unless it says more. **Applying is all I tried here:** no test was run on these trees but the one named below.

| Patch | Tree on the new base |
| --- | --- |
| regression `f08f0574a3c7` | `0e66ecb091fe` |
| the robots' label alone `8100db9699ef`; or after the regression `2efc2991dd0f` | `97a5963dc00d`; `573f87e654bb` with both |
| the untouched inequality rewrite `95e9757c70fc` | `3c7886b3390f` |
| contacts `acd0b7073d8a` | `c251cd240749` |
| Start over `0affa8e6c125` | `153bb1e078f2` |
| school heights `b95dcbfd36c4`; Live Challenge button `c18df4f7d70e`; all five and their records file | `ac6fab2aebf6`; `5823d588c2ab`; `5c7d57d1ccff` |
| chance failures D3, D4, D5 second cut, D6, D7 | `c9f52b1a2533`, `ae3b83640c17`, `922782f6cedb`, `bd56c0647f8a`, `92f43a66c7a9` |
| row 437 `60d4868a6cd9` | `8bed31d000ed` |

- **The eleven** (`7a7205889ec4`) **and the fifteen** (`83136ce69e2b`) do not apply: the ledger file of `src/QuestionEngine.jsx` has moved. They need a cut.
- **QUESTION-DIALOG-AFTER-LEAVING** is in the set, `b93f48a63`: every code and test line is that of the file I took. Its own tests there, 3, 0 fail; Start over's on top, 2, 0 fail.
- **Row 417** (`201bfb1fadaf`) ~~does not apply~~ applies after 437, tree `b34056421261`. Alone, as I had tried it, it clashes.

## An untouched inequality rewrite spends no try; the robots' label after the regression

### BLANK-SUBMIT-INEQUALITY-REWRITE: TAKE

**Covers:** `claude/lane-answer-checker-survey` at `b17d53742`, sha256 `95e9757c70fca1de217804c639f4e099caa08464b232e468c72c20e88db69127`: tree `05f380424b0b` on `28507a816231`, the lane's; `64515304585b` on `a76f6c2ec6d0`. Ledger 0. First load by content: 0, 0, 0.

**What it does.** The owner's rule is that Submit with nothing entered spends no try. Nineteen lesson questions slipped past it: they ask for an inequality to be rewritten first, so the work opens holding the printed inequality, and that was read as an answer. Now it is not, as long as it is still the printed one.

**In the browser,** today's student view at 1366 by 768, my sealed network, nothing reached a real host. I put the lessons' own questions in the harness: 17 different ones (two more are copies with the same number), nine of them with numbers filled in by me.
- On all 17: untouched, Submit says "enter an answer first", Tab reaches it, a press is answered and records nothing. After one step of the rewrite it is open.
- **On the base,** the first of them: the same press is marked wrong and takes the first of three tries. The fault is real.
- A number typed into the solver but not yet committed still leaves Submit closed. That is right: before, that press sent the untouched inequality and lost a try.
- The driver CI uses, whole: all pass.

**Real work it could call blank: none found.**
- A boundary point, a shaded side, a region or a vertex entered with the rewrite untouched: an answer. The sides swapped, "<" made "≤", one more row, the two rows the other way round: an answer.
- **Could a question be locked,** where the printed form is already right and nothing else is asked? Not among ours: all 19 also ask for the boundary, the line and the shading. One written later that asks only for a rewrite, and prints it with y already alone, could not be submitted. Not a condition.
- An inequality authored as numbers is read as before.

My four faults in the new lines are red. The 2,360 tests in the files that read the rule or the tool: 0 fail. The three new ledger reasons should name Q522, as their neighbours do; not a condition.

**Not run:** CI's own job; the new view and the teacher's preview with these questions (the driver runs its own three there).

### COMPARE-ROBOTS-UNIT after the regression: TAKE once the owner says yes

**Covers:** the same commit, `2efc2991dd0f197cdcb2792fa5f09e17d7374ec99f41109500b9af8072925d1f`, after `f08f0574a3c7`: tree `4946ec88ce99` on `28507a816231`, the lane's; `922ee227687e` on `a76f6c2ec6d0`. The label, the test and the note are those I read in `8100db9699ef`; only the release's name, checksum and time differ. Ledger 0 on the regression; **1 for the two together in one step**, as the lane says itself. For one pull request a records-only file must follow. Near tests 22, 0 fail.

## Two more from the school heights lane: TAKE, both

**Covers:** `claude/lane-chromebook-heights-new-views` at `b46401939`, on `28507a816231` with the three patches of the lane I took (tree `d6dc3208d876`): WARM-UP-BANNER-CLEARS-FOCUS sha256 `ab85d17bb9279d418ea258994d1ebc2d30077d23bcfb47e5fb5685add0c2ead3`, tree `ae58cbf9604a`; then LEFT-BOX-STAYS-PUT `35c58b42586ab442fb1aa16ca474bb6ddb92b09bb08019a6217b8b6c00f5d835`, tree `3638fd1b72f7`. My trees, the lane's. Neither applies without the patches under it.

**The ledger, first.** Against the patch before it, each is 0. The five together, from the base in one step, are **1**: two hunks have no box, in `CalculatorPanel.jsx` and `studentNext.css`, because two patches touch the same lines. If they land in one pull request, a records-only file must go on last.

**In the browser,** 1366 wide, the real app as a student, my sealed network, nothing reached a real host.
- The lane's two new journeys at 768, 681, 633, 600 and 560: 15 of 15 pass. With the two patches taken off, at 633 and 560: the banner covers what the keyboard stops on, on Grades and on a question, at both; and "Open Work View" slides 17 pixels under the task card at 633.
- **The banner's fixed room,** which the lane asked me to look at hard. I put the longest title of our 55 built-in lessons in it (80 letters: "Algebra I Honors — Slopes of Perpendicular Lines and Horizontal & Vertical Lines"), with a student who has larger text. At 1366 it wraps to 102 pixels and nothing is covered. On an upright tablet (768 by 1024) it is 169 and 8 of the places the keyboard stops are partly under it; on a phone 196, and 3. With the harness's own title nothing is covered at any of the six sizes. So it holds on the Chromebooks this lane is for, and is better than before elsewhere, but not for every title. The room could be measured, as the name bar's is. Not a condition.
- **Typing is as it was.** In both views, clicking into an answer box, scrolling away and typing puts the page in the same places with the patch and without. The keypad's keys do not take the keyboard from the box, so the box still asks to be seen when a key is pressed.

**The changed import in `pinchZoomTyping.test.mjs`** only follows the function to its new file; what the test asks is the same, and a new test is added. My three faults in the rule are red. A fourth is not: the phone's room set to 0 leaves both test files green. Small: a line for it would hold it.

**First load by content:** the first, 0, 0, 0; both, −34, −41, −40. 492 platform tests in the files that read a changed file, 0 fail.

**In plain words, for the owner (the second patch):** when a student goes back out of an answer box by keyboard, may the page stay where it is, instead of jumping back so that the next button is under the task card?

**Not run:** the lane's five jobs; `pinchZoomTyping.mjs`, which the lane ran.

## On the second joined set `28507a816231`, 25 December, 21:35 UTC

**Covers:** `claude/pr-second-set-25-december` at `28507a816231`, two commits after `692792e8d1e6`: with nothing entered, the side list's copy of a tool's Submit in Work View is off. From `claude/lane-polish-fixes-question-screen` at `8f1430681`: SET-OF-FIFTEEN `35d47925a1e78cafaafafb7ff06b76bd23b328160fec84fdf663d2f954c5834e`, tree `e9c13e6a8ef2`; ONE-SUBMIT-IN-WORK-VIEW `23c42c90662fcbed2c737d86ac96bdff8bfb8f52e6057dee2246157a40942bc4`, tree `799963663d83`; SET-OF-ELEVEN `7a7205889ec48f6fa05d3674ec21b657f69943b16a43df0a1b8d5feaa6f96b36`, tree `c3348112db7b`. My trees, the lane's. Ledger 0 on each.

### The fifteen: TAKE WITH CHANGES, two, tests only

**The app is right.** New since the last cut: the kinds whose side list copies the tool's own button also keep that copy within reach of Tab, and it says why it is closed. Driven at 1366 by 768 as a student, Work View open, my sealed network, nothing reached a real host: on **all 30** questions where nothing-entered closes Submit, Tab reaches it, Enter is answered "Nothing is entered yet. Enter an answer first.", and it stays closed. With one thing entered it opens on 13. The two others, the Data Modeling Lab and the Modeling Lab, close their Submit for a reason of their own, and Tab skips it, as on the base.

**1. The patch's own browser check, `oneSubmitInWorkView`, is red.** It ends "Submit could be pressed as the question opens on 0 kinds" and asks for 10. Before, 16 were open with nothing entered; now, rightly, none is. The number must not be lowered: then nobody would hold that the one Submit left still works. Enter one thing first, then press. In `tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs`:

```diff
@@ -313,10 +313,19 @@ if (wanted('oneSubmitInWorkView')) {
     await page.waitForTimeout(700);
     const after = await read(page);
     check(after.own === before.own && after.side === 0, `${tool}: closed again, the tool has its own Submit as before`, JSON.stringify({ before, after }));
-    if (open.live) {
-      const words = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
-      await page.getByRole('button', { name: /Open Work View/ }).first().click();
-      await page.waitForTimeout(700);
+    // With nothing entered Submit is closed, so one thing is entered first, as a student would; then it is pressed.
+    const words = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
+    await page.getByRole('button', { name: /Open Work View/ }).first().click();
+    await page.waitForTimeout(700);
+    if (!open.live) {
+      const box = page.locator('.mathmaster-work-view-host[data-open="true"] input:visible, .mathmaster-work-view-host[data-open="true"] select:visible').first();
+      if (await box.count()) {
+        if (await box.evaluate((element) => element.tagName === 'SELECT')) await box.selectOption({ index: 1 });
+        else await box.fill('3').catch(() => {}); // a tick box or a slider takes no number
+      }
+      await page.waitForTimeout(600);
+    }
+    if ((await read(page)).live) {
       const was = await words();
       await page.locator('.mathmaster-work-view-actions [data-action-emphasis="primary"]').first().click();
       await page.waitForTimeout(900);
@@ -326,7 +335,7 @@ if (wanted('oneSubmitInWorkView')) {
     }
     await context.close();
   }
-  check(pressed >= 10, `Submit could be pressed as the question opens on ${pressed} kinds`);
+  check(pressed >= 10, `Submit could be pressed, with one thing entered, on ${pressed} kinds`);
 }
 
 /* ------------------------------------------------------------ phoneRow */
```

Tried on this tree: the whole check green, 13 kinds pressed.

**2. One new line is held by no test.** `sameToolCheck` now compares `blank`. With that taken out, both test files stay green, and a question that locks while nothing is entered would not be noticed. In `tests/platform/submitAndFinish.test.mjs`, import `sameToolCheck` beside `readToolCheck`, and after the line ending "keeps its Submit off');" add:

`assert.equal(sameToolCheck({ label: 'S', disabled: true, blank: true }, { label: 'S', disabled: true }), false, 'a question that locks while nothing is entered is seen');`

Tried: green, and red with the comparison taken out.

**Is anything done twice, now that the base closes the button too?** No. The base decides that the side list's copy is off; the patch only changes how it is off while nothing is entered, from skipped to reached and answering. The tool's own button is `visibility: hidden` in Work View, so Tab cannot land on it as well. The page then holds two places that can speak, one for each button, but on all 30 kinds a press was answered once, by one of them.

My three other faults in the new lines are red as the tests stand. Near tests of the set 173, of ONE-SUBMIT 74, 0 fail. The grey of the closed button is now the base's look for the tool's own button, as I wrote before.

**The eleven:** the same file. Near tests 98, 0 fail.

**The other patches I took, each alone on this base, all unchanged:** contacts `acd0b7073d8a` `8947a804c96d`; regression `af262df020de`; school heights `8d6a78f8e679`; Live Challenge `78c4e9e39d90`; the lost-work fix `e6a0d7bde56b`, with Start over `e94fa7b134c5`; D3 `2121c8167221`, D4 `8afcfea3a8c8`, D6 `f5c671d24254`; row 437 `be9bce48e06b`.

**Not run:** first load on this cut, the lanes' jobs, a real screen reader.

## The base moved to `692792e8d1e6`, 25 December, 20:55 UTC

**Covers:** `claude/pr-second-set-25-december` at `692792e8d1e6b44c5d7b3d54ae5dc9fd67dcec96`, tree `d1b7a5b3fa03`. Two commits after `92c7fee40ce2`, eleven test files, no app line.

- Both tests that were red are green: 14 of 14 in the two files. The answer key's count was not lowered: the test now also reads the two lessons from `tests/fixtures/lessons`. That is better than the 1664 I had said would do.
- The choice box counts are 88 and 104, as I read them. The reason is in the commit and not beside the numbers. CHOICE-BOX-COUNTS is withdrawn by its lane.
- Trees there, each patch alone: regression `e85ad6a456c9`; contacts `4dc025121a62` (its one change still owed); the eleven `7a9f7ed732ad`; the fifteen `1ee22636ad01`; school heights `bd2f80ff0251`; the lost-work fix `b56322fd5f66`, with Start over on it `d16e9c349430`; D3 `375c079f19a4`, D4 `5975e16dee8d`, D6 `3ad8fb8f85c2`; row 437 `2aa28f684812`.
- I read the two commits' changes to the two red files only. The other nine test files I did not audit.

## On the second joined set, 25 December, 20:55 UTC: seven patches

Base for all: `92c7fee40ce24baabbc5dcf44386c213a37c425c`, tree `4332f4695177`. Every tree below is mine and is the lane's. Ledger 0 in one step on each. Every browser run was in my sealed network, which first showed that it refuses three real Firebase addresses; nothing reached a real host.

### Contacts and follow-ups, with new code: TAKE WITH CHANGES

**Covers:** `claude/lane-polish-top-twenty` at `0daf360e3`, `1-contacts-and-follow-ups.patch`, sha256 `188b0b0d653d90d9470ef9565e846fa7a58a0082e06e3d642a33271ccd0ff95c`, tree `229308d3db45`. Replaces `c01f18eaad5c`.

**What is new.** The base brings `src/app/teacher/storedCopy.js`: when a student has left a teacher, Home deletes what the browser keeps and loads the page again. That lost the words of a contact the server had refused, just after the notice said they were kept. Now Home waits while such words are kept. Every other code and test line is the one I took.

**The moment the lane asked about: is the contact kept before Home looks?** Yes.
- In Chromium, 3,000 rounds of a write leaving the browser's store while another connection asks about it as Home does, half with the page busy: Home was never told "sent" before the page knew of the refusal.
- Then the real thing: the real Firestore library, the repository's own rules, the emulators started as the repository's own command starts them. A teacher saves a contact with no connection, the student is moved to another teacher, a delete is owed, the teacher goes Home and the connection comes back. Seven runs, the connection returning between 1 and 7 seconds after Home opens. **With the lane's line: 7 of 7** keep the page and the words, and once the message is removed the next Home deletes. **Without it: 7 of 7** load the page again and lose the words. The fault was real and the line cures it.
- I set "a delete is owed" by hand in those runs: in the same open page, Home's list did not drop the moved student in 20 seconds.
- The base's own journey, `npm run test:stored-copy-browser:emulator`, which the lane had not run: all eight parts pass.
- My five faults, each red: the line taken out; the list always said to be empty; always said to be full; the second look after the wait taken out; the check not joined to the page.

**The one change.** As cut, the list is a small file used by two parts loaded later, so it becomes a file of its own and its name goes into first-load files. By content, names held still: sign-in 0, **student Home +10, teacher Home +3**. Without the new line: 0, 0, −20. Move the whole of `src/platform/teacher/unsavedContacts.js` to the end of `src/platform/teacher/parentContactCenter.js`, delete the first file, and point the imports at `src/app/teacher/storedCopy.js:32` and `src/components/teacher/ParentContactCenter.jsx:14` there. I built it: **0, 0, −19**, and the 95 test files that name contacts, the stored copy or the first load pass (1,171, 0 fail). Its ledger record moves with it. If the lane keeps the file, the 13 bytes are the owner's to allow.

**Small, not a condition.** A contact is safe from the moment it is handed to Firestore, not from the press: while the code that saves it is still arriving, nothing is unsent. Home looks 4 seconds after it opens, so this takes a very slow connection and a student leaving in the same moments.

Its second patch, rows 34 to 36 (`a9a4302e2e0c…`), goes on after it to `71dd50ca5136`, ledger 0, near tests pass. That is all I did with it.

### The question screen: the eleven CONFIRMED, the fifteen TAKE once the owner has answered

**Covers:** `claude/lane-polish-fixes-question-screen`: SET-OF-ELEVEN sha256 `7a7205889ec48f6fa05d3674ec21b657f69943b16a43df0a1b8d5feaa6f96b36`, tree `3170fd420d62`; ONE-SUBMIT-IN-WORK-VIEW `ed6c5a32388f95b0ad61ffec7ca1da849d8d15fb5e4873c357ebd64e4aadc9ab`, tree `00e3a669d064`; SET-OF-FIFTEEN `9367ddfbaed73039eb091bfa0c0760631b350980dae7c0c8c2bdd91ebd2b7ec8`, tree `bcf661e52dc2`.

- **The eleven:** no line of code, test or note differs from the cut I took. 33 records before and after, the same reasons. Own tests 98, 0 fail.
- **The new code in the fifteen.** The base closes a tool's Submit while nothing is entered: Tab still reaches it and a press is answered aloud. In Work View the lane hides that button, and the one left in the side list was skipped by Tab and silent. It now does the same as the tool's own.
- **In the browser,** 1366 by 768, the lesson page as a student, one question of each kind, Work View open. The lane's own journey passes on the whole set, both heights. It does not try the new part, so I did: on **all 14 kinds** whose side list says "Submit — enter an answer first", Tab reaches it in 5 to 13 presses, Enter is answered "Nothing is entered yet. Enter an answer first.", and it stays closed. Typing a number opened it on the four kinds where one number is an answer. With the lane's lines undone, on none of the 14 did Tab reach it in 160 presses, and nothing was said.
- The hand-merged lines in Graphing, Systems and Transformations keep the base's closed Submit and add only the mark for Work View.
- The closed button in the side list is now grey on pale grey at full strength, as the tool's own is, where it was pale blue. The owner's line did not name this. It is the look he has already on the tool's own button.
- My three faults in the new lines: each red in `submitAndFinish.test.mjs`. First load by content: 0, 0, 0.
- The Data Modeling Lab and the Modeling Lab keep a Submit that Tab skips while it is closed. That is the base's, and not this patch's.
- **Verdict:** as in the table. The four the owner is asked about are rows 85, 88, 346 and the finished work.

### The choice box counts: TAKE WITH CHANGES

**Covers:** `claude/lane-answer-checker-survey` at `48fd04be2`, sha256 `1538e344a162370e00fd43a379e3cfb7e20fbb316259599e6e1fae3e10e956cd`, tree `aade9c09eedd`. Two numbers, 85 to 88 and 99 to 104; I read all eight new boxes (next section) and both are right. But a pinned number moves only with its reason beside it, and none is there; the note above them still says "on main with #959". In `tests/platform/choiceBoxKeysAreOptions.test.mjs`:
- line 47: "on main with #959, and since where a line says so."
- the grade 6 line ends `88, // was 85: three boxes in the first batch of new grade 6 to 8 questions`
- the grade 8 line ends `104, // was 99: five in the same batch`

Tried: 3 of 3 pass. The other red count, in `answerKeyAnswersEveryQuestion.test.mjs`, is not in this patch and still needs a cut.

### School heights, solver, chance failures

**School heights. Covers:** `claude/lane-chromebook-heights-new-views` at `6a121bfd8`, `b95dcbfd36c46a1ffe88f32a2909b8afd5441e92719f2fd7c659f5a00afe1ced` and the CI step `e9df9fe90e849ce7ed195147845c0fe1424ba6828ae440422f69e7c43897d67a`. No code or test line differs in either; 19 records before and after. Own tests 18, 0 fail.

**Solver. Covers:** `claude/lane-solver-anywhere-design` at `02ed92549`, `4b63d36e7130b3271554abd62cc3d6e9537022259ae94e81bb1948cab8c21d7b` and `0affa8e6c1253a58d0e2099212b41347654b28de9a3e8fcaae45fe244a1af96d`. No line of code, test or note differs; 4 records each, before and after. Own tests 19, 0 fail.

**D6. Covers:** `claude/lane-chance-failures` at `32c07cfb8`, `d20ac2f2205d80f6f0988f55dc9103a5722f9db4a3bb85e1c0482aef1ffa6257`. The condition that makes the certification fail is untouched; only the words of its finding grow. Nothing is retried, waited for or let through. Two faults of mine, the condition loosened and the wording broken, are red. Own tests 4 of 4; with D3 and D4, 23, 0 fail.

**Rows 437 and 417 (goal lane).** On this base 437 (`60d4868a6cd9`) applies unchanged, tree `607b572ed873`. 417 (`201bfb1fadaf`) does not: one ledger record clashes, `WeeklyPathControls.jsx.json`. It needs a cut.

**Not run, for all of these:** the lanes' browser jobs, the whole platform suite, a real screen reader.

## The regression patch on the second joined set, and the two tests red there

**PATH-BANK-REGRESSION-TOLERANCE. Covers:** `claude/lane-answer-checker-survey` at `ae9e7ae50`, sha256 `f08f0574a3c7b8bcd5bb09c1d3074eff9acd797f3a4af78f394b53f3eeb746c2`, on the second joined set `92c7fee40ce24baabbc5dcf44386c213a37c425c` (tree `4332f4695177`). My tree `4315e3f118bc`, the lane's. Ledger 0 in one step, with no join file.

- Against the cut I took, no line of the settings, the two tests or the note differs. Only the release's name, checksum, file size and build time are new. The checksum the release gives for each of the five course banks is that of the file, by my own count.
- Six ledger records before and six now; every box and reason is one I had read, and no record of the base is taken out.
- Its own tests and the ledger's: 21, 0 fail. Every platform test file that names the Path bank or its release: 1,566, 1 fail, and that one is red on the base without the patch (next section).
- **Verdict: TAKE**, once the lane's run is green. Not run: my old-against-new marking sweep again (nothing it reads has moved), the browser jobs, the emulator suites.

**The two reds. Covers:** `92c7fee40ce2` with nothing on it.

**1. `tests/platform/choiceBoxKeysAreOptions.test.mjs`.** It pins 85 choice boxes for grade 6 and 99 for grade 8; there are 88 and 104. The eight new boxes come from the first batch of grade 6 to 8 questions (`a3fc7631e`):
- grade 6, 6.7A: equal expression, only prime numbers, a power is not times 3;
- grade 8: 8.3C the rule of a dilation (two), 8.4B what the slope means, 8.4B the faster robot, 8.12D which account has more.

I made 400 versions of each, 3,200 in all, as the server issues them. For each I worked out the right option from the words, table or graph the student is sent (the accounts in whole-number arithmetic, with no rounding), then pressed every option on the server's marker. In every version one option is right, it is the one I worked out, no two options read the same, and the right one moves about among the places. **The new boxes are right, so 88 and 104 may be pinned**, with the reason beside them: eight boxes in the grade 6 to 8 first batch.

**2. `tests/platform/answerKeyAnswersEveryQuestion.test.mjs`.** It asks for at least 2 × 1729 questions; there are 2 × 1664. The missing 65 are the questions of two lessons that the set takes out (`4c5d09c6e`): with those two files put back, the count is 2 × 1729 exactly. The checks behind the count, which did not run, all pass once it reads 1664: 11 of 11. The new number should have the same reason beside it.

With the three numbers changed in scratch, both files pass whole. I changed nothing on any branch. Whether those two lessons should go is not something these tests say; that is the owner's word on the patch that takes them out.

## School Chromebook heights on #1013's head: one confirmed, one not yet

**Covers:** branch `claude/lane-chromebook-heights-new-views` at `ff8762b3e`. **#1013's head has moved,** from `3ddc815015ae` to `6a770f227557` (one line of one integration test). I applied everything on both.

### NEW-VIEWS-SCHOOL-HEIGHTS, third cut: CONFIRMED

`8007ad2559e096a421e0f3083703c878cb28f11ecf8f4a4342004e622efdb78f`: tree `30a32f5e80c4` on `3ddc815015ae`, the lane's; `de49c810b406` on `6a770f227557`. With the CI step `e6f8ed5dc936dc795bd2ed378e88793383660f76c757919c65fb951acb4b094c`: `0e52e7b48d51`, the lane's; `ef21238f9eff`.

- No line of code, test or note differs from the cut I took. All 19 records keep key, box and reason. Ledger 0.
- In the browser, with the new head's larger text: all 30 checks at the five heights pass.
- **TAKE**, once the owner says yes to the question on the lane's page and the lane's jobs are green on this base.

### LIVE-CHALLENGE-LOCK-IN-SIGHT: NOT YET

`2206bc0e6ad0a3d993cdc7e586180c87aec390f1337e11738a95f324494eebb6`: tree `7bd7a4fe6955` on `3ddc815015ae`, the lane's; `2488ced11706` on `6a770f227557`. Ledger 0. Spacing only, in windows 640 tall or less and 769 wide or more.

**It is a real fault and a real help. But what it says is not yet true in the app.** The lane measured on its test page, which draws the challenge alone. In the app the student's name bar, 39 pixels, stands above it. I opened a round in the app's own student screen, made-up school, outside addresses refused, and measured where "Lock In Answer" ends:

| Question | 640 tall | 600 tall | 560 tall | Main, any height |
| --- | --- | --- | --- | --- |
| One line | 568, in sight | 568, in sight | **568, cut by 8** | 660 |
| A question with a fraction | 582, in sight | 582, in sight | **582, cut by 22** | 671 |
| Three lines | 625, in sight | 625, cut by 25 | 625, wholly below | 724 |

By the lane's own figures (527 and 555) with the bar added, two lines would end at about 594 at 560: mostly out of sight.

**What I ask for:**
1. The spacing given back once more, about 10 pixels for one line and 35 for two, or the promise made smaller: in the note, the record, the picture and the owner's question, say what holds at 560 and what holds from 600.
2. The driver's three checks made with the name bar on the page, or in the app's own screen (`tests/browser/liveChallengeChoiceKeyboard.mjs` opens a round there with no emulator), so that they go red on this cut at 560.

**Nothing else wrong found:** no choice is cut and none overlaps another or the button, at ordinary text and at text a quarter larger; choices are never under 40 pixels; at 641 and 768 nothing moves. Today's student view only; I did not open the new one, the typed questions, or the emulator run.

## D4, second cut: TAKE

**Covers:** branch `claude/lane-chance-failures` at `c85d280c1`, `slice-patches/practice-check-press-that-missed-is-made-again-2.patch`, sha256 `bc55ca198373cd507696af470d6196a9e654181e0422579342cc503f135f7e72`, on commit `3ddc815015ae`. My tree `f849ea97352e`, the lane's. Ledger 0. Tests only.

- One presser is made for the whole run. It lets one missed press be made again; the second, on any page, is an error. The unit test holds that there is one presser, with its one miss, and that the marks are checked as before.
- **In the browser, the whole driver, on the new base:** no fault, 328 pass, exit 0. The app's button made to move away under the first press on every page, the fault that passed before: **red at the second miss, exit 1.**
- Unit tests 5 of 5. That a button which hears and marks nothing goes red I saw on the first cut, and that part has not changed.

**Verdict: TAKE.**

## The set of eleven: the secure Test reds are not its own. TAKE

**Covers:** `eb9784258a54ce9bd6f9886f6acc804a678b9c553df26e35a4f9cb4618356bdc` on commit `3ddc815015ae`, tree `4030d2a2fabd`, confirmed as a cut in the entry below. This answers the one thing that held it.

`newStudentViewSecureTest.mjs`, four runs by the lane, turn about, each alone on its machine, of 192 checks:

| | "the saved words are today's" | "as many integrity events as today" | All red |
| --- | --- | --- | --- |
| Base alone, runs 1 and 2 | 1, 2 | 2, 3 | 3, 5 |
| With the eleven, runs 1 and 2 | 5, 1 | 4, 2 | 9, 3 |

- **What the words are, read by me:** "Use Submit test when you are finished. Your answers are saved as you type." comes only from `src/app/student/useStudentBrowserHistory.js`, line 125: a notice shown for ten seconds when a student presses Back in a Test. The check plays both views side by side, presses Back in each, and later compares the words on the page once. If one view is a little behind, its notice is still there. It goes both ways, on the base alone as well.
- **The set touches none of it:** not that file, the notices, the secure Test's container or the integrity log. It changes fourteen app files, all in the question and its tools.
- **So it is a chance red of the check.** Two runs each cannot show that the rate is the same, as the lane says itself; what settles it for me is where the words come from. Both reds are for the chance-failures lane: the check should leave passing notices out of what it compares, or wait for them to go.

I did not run that check myself.

**Verdict: TAKE,** once the set's other browser jobs are green on that tree. A red in that step may be passed over only for those two checks; any other red in it counts.

## D3 and D4, two tests that fail by chance

**Covers:** branch `claude/lane-chance-failures` at `1ae27c619`, on main `6542e086487e`. Tests only. D3: `slice-patches/teams-unlink-journey-waits-for-focus-to-settle.patch`, sha256 `ab985cbd55e3320d8c574831e1424906efe5cabc1f705fe92f09f560f3987541`, tree `0e209e636731`; on #1013's head `e540428f893d`. D4: `slice-patches/practice-check-press-that-missed-is-made-again.patch`, sha256 `0a33402f8d966c891d2e9ddebbb9fe4549ebb5942b116a52a99bfd05d3138f02`, tree `4e4e69f6a5aa`; on #1013's head `592e62917f83`. Both trees on main are the lane's.

### D3: TAKE

- **Nothing is loosened.** The test lets two frames pass. No check, limit or step is taken away. The whole journey, laptop and phone, twice: green. With the app made to unlink the second time without asking: red.
- **Is it the app's fault too? Yes, in the code; no, for a person.** When a question closes, `src/ui/Toast.jsx`, `closeConfirm`, gives focus back on the next frame without looking whether the person has gone somewhere else meanwhile. I closed the question with one click and clicked into the box with a second, five times at each gap:

| Processor | Second click 30 ms later | 80 ms | 150, 250, 400 ms |
| --- | --- | --- | --- |
| As it is | kept 5 of 5 | 5 of 5 | 5 of 5 each |
| Slowed 6 times | **taken back 3 of 5** | 5 of 5 | 5 of 5 each |
| Slowed 20 times | **taken back 5 of 5** | **taken back 5 of 5** | 5 of 5 each |

A hand needs more than 150 ms between two places. In this box the letter still arrived, because its label gives the focus once more. So: a small fault, not urgent. The mend is one condition, give focus back only if nothing else has it. I tried it, `if (!document.activeElement || document.activeElement === document.body) previous.focus()`: kept 15 of 15 with the processor slowed 20 times. It touches every question the app asks, so it would need the keyboard checks run on it.

### D4: TAKE WITH CHANGES

What it does is sound as far as it goes: a press is made again only if the button heard nothing, and a button that hears the press and marks nothing still goes red (I planted that: red). **But it lets one real fault through.** I made the app's own button move away under the first press, every time, so that a student would lose that press on every question:

| Driver | Result |
| --- | --- |
| Main's | red, 16 checks |
| D4 as sent | **exit 0, 328 pass**, with "14 presses missed" only in the log |
| D4 with my change, no fault | exit 0, 329 pass, 0 missed |
| D4 with my change, the moving button | **red**: "14 missed" |

**The change, `tests/browser/afterLastMiss.mjs`:** count the misses at the four places, `missedPresses += -1 + await pressThatLands(…)`, with `let missedPresses = 0;` at the top; and before the browser is closed, `check(missedPresses <= 1, 'the Check button does not move away from a press (one by chance is let pass)', …)`. The lane saw one miss in a hundred presses with the processor slowed. One in a run is let pass; a button that moves is not. The unit test that counts the four calls stays right.

## The solver lane's three on #1013's head: CONFIRMED

**Covers:** branch `claude/lane-solver-anywhere-design` at `64bfd2f49`, `slice-patches/on-3ddc8150/`, on commit `3ddc815015ae`. Trees are the lane's.

| Patch | sha256 | Tree |
| --- | --- | --- |
| QUESTION-DIALOG-AFTER-LEAVING | `47461b52ad77b1efb3d3b27304979fdb3da2f307c9db8b705919390240e5874e` | `bbd87df794dc` |
| START-OVER-ASKS-IN-OUR-DIALOG, on it | `210c6bc80c3b1e45f5f2df110e8ec0c1c2dbe9e46e5a5d0c1c620fbd7c97f0c7` | `070b2793a632` |
| SOLVED-BOARD-WORDS, after `7dcef7d59c60…` | `134aee050bd2e55ca0af15e9f401132df17b19996d15cad23125f2178d1e4b39` | `801161c6f225`, the tree set E has after its second part |

No line of code, test or note differs from the cuts I took, and every record keeps its key, box and reason. Ledger 0 on each, and over the first two in one step. Their tests with the order test: 19 of 19. The base changes `QuestionEngine.jsx` too, in what the bar shows; not in the three questions this mends. The lane gives its counts and jobs on the older main as all green; I did not run them.

## Set E, marks, read as a whole: TAKE

**Covers:** branch `claude/lane-answer-checker-survey` at `7d1d56e4e`, `slice-patches/set-e/`, on commit `3ddc815015ae15e78e2d525cc786ba8148faa0cb`, tree `5093e2820604`. I applied the five with `git am`, from scratch. Every tree is the lane's.

| | Part | sha256 | Tree after |
| --- | --- | --- | --- |
| 1 | LETTER-ALONE-FINISHES | `4a6fc764386b9583901ab925277b98628160adbb28a552161670a9970acaa28a` | `fbfed6d38ab0` |
| 2 | SOLVED-BOARD-WORDS | `ffb8a82304bd894d4cf3e2db5be72829c5c7526cc188db39e56b2be97b883a94` | `801161c6f225` |
| 3 | SIMILAR-PROBLEM | `1b0ecba30d399128f87c14933429f09ee7cf97b152ad0f71489d1965426f78ec` | `fb032df4798e` |
| 4 | LABELS NAME THE LETTER | `16d7afcd8fe56a52eea12b20dda329590ec66fb57e5cfbefd09aeff4ecd40cfb` | `109a04688717` |
| 5 | LIVE-CHALLENGE-LEVEL | `8b81a6605366db663d5e4c0163f69f9d01060e20a37302de545c5f3650f15018` | `1375e8140c48` |

- **The joining changed records only.** Code, bank and test lines are those of the parts I took, file by file. Only the release's own name, checksums and time are new, and the repository's check says they match the content.
- **Ledger:** 0 after each part and 0 in one step from the base. No record of the base is lost. In the Algebra I bank one key stood for a line of the base's and is also the labels patch's: there is one such line in the difference now, so one row, and it carries both reasons. Right.
- **Does row 14's rule meet anything in #1013? I looked where it could.** The algebra engine reads nothing that #1013 changed. But #1013 brings a new check of a lesson's answers (`functions/shared/lessonAnswerCheck.mjs`), which solves an equation itself and hands a finished board to this same marking. If the rule had refused that board, good questions would be turned away. **It does not:** the board it hands over has the letter alone. I ran 8,005 made-up equations and inequalities through it, on the base and on the end tree: every answer, status and reason is the same.
- **Tests on the end tree:** the set's own, and every platform and tools test that names the engine, the step solver, the step credit, the Live Challenge draw, the question generator or the example guard: 2,177 of 2,177, with the order test. The four test files of the new answer check: 67 of 67.
- **At the release,** as the lane says and I agree: no round and no dry run of Live Challenge open at the deploy; and at a time when no class is working and nothing is due, because a page opened before it still says "solved" by the old rule and can spend a try.

**Seen on the base, not this set's:** that new answer check turns away 355 of my 2,000 inequalities, saying that "the marking did not take the answer". Every one has an endpoint that is a fraction whose decimal does not end, such as 1/18 or −11/3. **The marking is right and the check is not:** it writes the interval with a rounded number, "[3.6667, ∞)", and the marking rightly refuses that. Typed as a student would, "[11/3, ∞)" and "x ≥ 11/3" with the line at 11/3, the answer is taken. So a teacher would be told that a good question could not be used. The mend is in `functions/shared/lessonAnswerCheck.mjs`, `numberLineWork` (line 710): write the ends with `typedNumber`, as the rest of that file does. I found the cause; I did not try the mend. It is the same with and without this set.

Not run by me: the emulator suites, browser jobs, first load, and my marking sweeps of the parts again (nothing they read has moved).

## Three sets cut again on #1013's head: CONFIRMED

**Covers:** base commit `3ddc815015ae15e78e2d525cc786ba8148faa0cb`, tree `5093e2820604`. Applied from scratch; every tree is the lane's; ledger 0 on each in one step from the base.

| Set | Branch and file | sha256 | Tree | Replaces |
| --- | --- | --- | --- | --- |
| Contacts and follow-ups | `claude/lane-polish-top-twenty` at `539933918`, `on-1013/1-contacts-and-follow-ups.patch` | `c01f18eaad5c2338e358a0f321a2537dd199ba8bae5e807ec5a6cf327c9f1561` | `ffaa825cff36` | `3ee3e99925c4` |
| SET-OF-ELEVEN | `claude/lane-polish-fixes-question-screen` | `eb9784258a54ce9bd6f9886f6acc804a678b9c553df26e35a4f9cb4618356bdc` | `4030d2a2fabd` | `e5b1e6dcc462` |
| SET-OF-FIFTEEN | the same | `dcc2ee5ef3c2c003c0b1a235a9e627b3a5c426617224b1fe3e6e690fb6d13dc6` | `12ea298910dc` | `154b03351d92` |

- No line of code, test or note differs from the cuts I took. Every ledger record is there with its key, box and reason (37, 33 and 63).
- What the base itself changed beside them: in the contact form, one class name on the "Failure notices" button; in the teacher's workspace, who counts as an administrator and how a class is chosen. Neither touches these.
- Own tests with the order test: 76 of 76 (with my three cases), 98 of 98, 173 of 173.

**The eleven waits.** The lane reports `newStudentViewSecureTest.mjs` red at 7 of 192 on its last cut: three are the known chance red, four are new ("the saved words are today's", on a paused Test). It is running that check on the base alone and with the eleven. I have not run it.

Not run on this base: my browser checks, the lanes' jobs, first load.

## "Start over" in the app's dialog, third cut: CONFIRMED

**Covers:** branch `claude/lane-solver-anywhere-design` at `e04c446e3`, the same file, sha256 `d3ab1ebb1f1fca6ec718afc6c4e1930bcf8e26f7434a75ace5481b1ef39822f6`, on main `bbd2fce5a9fd` with `7cfd30dd199f…` under it. My tree `6fe82666e6c0`, the lane's; both also apply on `ec2d0ec5700a` (`bb3348aca1ea`). Ledger 0 on its parent, and over both in one step from main.

- The app's lines, the unit test and the note are those of the second cut, line for line; so are the reasons in the records. Only the browser journey changed: it uses the helpers of the patch under it, and it asks everything it asked before.
- That journey in the new student view, laptop and phone: all green here. The two unit tests with the order test: 19 of 19.
- The lane says that it has also driven the closed case on main: a teacher closes the section while "Start this question over?" is open, the student presses Start over, and the step on the closed question is gone. With `7cfd30dd199f…` it stays. I did not drive that one.

Not run: the lane's jobs, first load.

## A question's dialog, answered after the student has left it: TAKE

**Covers:** branch `claude/lane-solver-anywhere-design` at `d9c9d6362`, `slice-patches/QUESTION-DIALOG-AFTER-LEAVING.patch`, sha256 `7cfd30dd199f95ad0639e365ffd99081f517c6ad7e9bf3f508468286a607baf1`, on main `bbd2fce5a9fd`. My tree `7e3fa8cbcdd9`, the lane's; `4cd7d9404e68` on `ec2d0ec5700a`. Ledger 0. One app file, `src/QuestionEngine.jsx`.

- **What changes:** "Start this question over?", "Start this question fresh?" and "Start a new problem?" each look again, after the answer, at whether this question's work is still the one on the page. Starting over also looks at whether the question is still open. Answered on the question, each does what it did.
- **Comparing the work, not only the screen, is right:** My Math Path keeps one screen and puts the next question in it. Places that keep no saved work (Live Challenge, the demo, the teacher's preview) go on as before.
- **What the lane asked me to break: the same question drawn again while the dialog is open.** Redrawn on the same screen: Start over works. Left and come back to, so that it is a new screen, with the dialog still open over it: Start over closes the dialog and clears nothing, and the step is there. I drove that in both student views, laptop and phone. The student may wonder why nothing happened; pressing it again works. That is the safe way round.
- **Six breaks of mine, each red:** each of the three guards taken out, the check that it is open, the clean-up, and remembering only the first question.
- **In a browser,** outside addresses refused, both student views, laptop and phone: the lane's `leftasking` with my two steps in it, all green. Main's own code fails it: see the fault below, which I had driven myself.

Its unit test with the order test: 17 of 17. Not run: first load, the lane's 268 near test files, its browser jobs. #1005 changes the same file, so it may need another cut once that lands.

## "Start over" in the app's dialog, second cut; and the same gap on main

**Covers:** branch `claude/lane-solver-anywhere-design` at `c3a93d2c5`, the same file, sha256 `73a1c36a15c61383fa2403359e66df4f9edc7a4f8f4ad3f10d668c0559d5f016`, on main `bbd2fce5a9fd`. My tree `0d6be92ae6af`, the lane's; `f9c60a7a31f4` on `ec2d0ec5700a`. Ledger 0.

- Change 1 is in as I wrote it. The new unit case goes red when either half is taken out. The new browser case leaves the question by the browser's own Forward while the dialog is open, presses Start over, comes back, and finds the step: green here in the new student view, laptop and phone.
- Change 2 stands open with the owner. Nothing else in the app moved.

**The fault on main, which I had only read, is real.** The question's own "Start this question over?", under More, does the same. On main `bbd2fce5a9fd`, made-up school: one step done, open that dialog, browser Forward, the question is gone and the dialog stays, press Start over, browser Back. The step is gone and the question is at its beginning. Laptop and phone, both student views, four of four. The student did press "Start over", so it is a small loss, but the question it speaks of was no longer on the screen. No tries or grades change. The mend is the same small one, in `handleResetQuestion`: ask again, after the answer, whether the question is still on the page and still open. Main's later commits do not touch that file.

## "Start over" asks in the app's own dialog: TAKE WITH CHANGES

**Covers:** branch `claude/lane-solver-anywhere-design` at `d46062087`, `slice-patches/START-OVER-ASKS-IN-OUR-DIALOG.patch`, sha256 `860ebfbd56482a9adf84d63bfafd2c6da47beb8132fe2f895d598da39eefc73e`, on main `bbd2fce5a9fd`. My tree `8f3b83d7c131`, the lane's; `293474d82930` on `ec2d0ec5700a`. Ledger 0.

What it does is right: the same sentence, in the dialog the app uses for "Start this question over?". What is cleared, tries and grades are as before.

**Change 1, `src/StepByStepAlgebraCore.jsx`, after the line that sets `startOverNowRef.current` (line 1601).** The dialog stands outside the question, so it stays open when the question leaves the page. The patch then still thinks the work is open, and "Start over" writes the reset over the student's saved work. I drew the board, pressed Start over, took the board off the page and answered yes: the saved copy was written again. With the board closed but still on the page, nothing is written, as the patch says. The change:

```js
const onPageRef = useRef(false);
useEffect(() => { onPageRef.current = true; return () => { onPageRef.current = false; }; }, []);
```

and `const confirmed = yes && onPageRef.current && now.open && now.problemKey === problemKey;`. It is set in the effect, not only at the start, because React's development check runs the clean-up once at the start. With it, all three of my cases are right. The lane adds a test that takes the board off the page.

**Change 2, the same file, in the call that asks:** `cancelLabel: 'Keep my work'`. The owner said yes (Q12) to the buttons "Start over" and "Keep my work". The patch has "Cancel". The note, the unit test and the browser check change with it. If the owner says that "Cancel" will do, this change falls away.

- **In a browser,** outside addresses refused, made-up school: the patch as sent, in today's student view and the new one, laptop and phone, all green; and the new view again with both my changes, all green. "Keep my work" fits on a phone, where the dialog is 54 pixels taller.
- **Seen, on main, not this patch's:** the question's own "Start this question over?" has the same gap as change 1. `src/QuestionEngine.jsx`, `handleResetQuestion`: after the answer it does not look again at whether the question is still open. Read in the code, not driven.

Not run: the lane's polish-screens and step-algebra jobs, first load.

## A private-controls page that never opens says what it showed: TAKE

**Covers:** branch `claude/lane-chance-failures` at `48e8fe1d1`, `slice-patches/private-controls-says-what-a-page-that-never-opened-showed.patch`, sha256 `566ca184d98d9dd68473d8e20934309de7131f63a67a9c6ca6433bd832f3d4ce`, on main `bbd2fce5a9fd`. My tree `db7450367d05`, the lane's; `153397d58feb` on `ec2d0ec5700a`. Ledger 0. Tests only: two new files and four lines of one journey.

- **It loosens nothing.** Each of the two waits is made once, by Playwright, with the limit it had (120 and 90 seconds), and still fails. Only the words of the failure change. No list of known failures, no second try.
- **It finds no cause, and says so.** The one red on main, on 24 December, stays open.
- **The whole journey with the patch,** which the lane had not run: every part, both modes, at 1366 by 768 and 390 by 844, outside addresses refused: 436 checks, 0 findings.
- **A fault planted by me:** the app's main file never finishes. Red, and the line reads: on screen "Loading your MathMaster workspace…"; start reached: signed in, claims, session student. That tells a hung start from a file that never came, which is what it is for. I also tried to plant a page that falls over as it draws; my plant did not take, so that case rests on the lane's own test.
- Its five tests, with those that name this journey: 43 of 43.

Not run: the job's other two sizes.

## The question screen's set of fifteen, second cut: TAKE, once the owner has answered on four

**Covers:** branch `claude/lane-polish-fixes-question-screen` at `b6afd8d50`, `slice-patches/QUESTION-SCREEN-SET-OF-FIFTEEN.patch`, sha256 `154b03351d922aa8eec4f332b69941b95d56ea4b88cc677da018d3ed262ea2ba`, on main `ec2d0ec5700a`. My tree `11ef363d140e`, the lane's. Ledger 0 in one step. ONE-SUBMIT-IN-WORK-VIEW, sha256 `4db7ac52c47fea3a73ea670b88d204e92836118c246b10066a02a48d1bc5f659`: tree `84861a849c78`, the lane's.

- It differs from the first cut by one check and that check's line in the note. No app line moved.
- **The edit, read by the rule on editing a check.** `comparisonInView` in `assignmentChromeJourneys.mjs`. Old: the comparison's own Submit can be pressed in Work View. New: the comparison itself is within 4 pixels of the top of its column and can be pressed. It is named up front. The old one said nothing of where the comparison stands, though its words did; the new one does.

| Run of that check, in the browser | Result |
| --- | --- |
| Main alone | passes |
| Main's own copy, with ONE-SUBMIT alone | red, at that one place |
| Main's own copy, with the first cut of the fifteen, the whole file | red, at that one place; 449 others pass |
| The new check, on the fifteen | passes, with `oneSubmitInWorkView` |
| The new check, with the comparison pushed 24 pixels down | **red** |

I did not run the whole file again on this cut: the other 449 checks passed on the same app code.

**Four of the fifteen show a student more than the owner's line said:** the three listed in the entry on the lane's cuts, and CORRECT-KEEPS-THE-WORK, where the line says "in a graph tool" and the patch does it in every tool that says "Correct" itself. The lane found that one. The set of eleven leaves the four out and need not wait.

**Also run since:** the two contact checks on the third cut of ALL-contacts-and-follow-ups, `3ee3e99925c4…`: contact closes its follow-up, and refused elsewhere (18). 0 wrong, both views.

## The question screen's set of eleven: TAKE; the first set of fifteen: NOT YET

**The eleven. Covers:** branch `claude/lane-polish-fixes-question-screen` at `b880227a1`, `slice-patches/QUESTION-SCREEN-SET-OF-ELEVEN.patch`, sha256 `e5b1e6dcc4627f314a6473ff961a0cede4f4d6410bd3813f4f849d27d3919a47`, on main `ec2d0ec5700ad47fd8972fba3ffc81d9eded20b2`. My tree `801abf25f984`, the lane's.

- Rows 13, 148, 229, 285, 295, 326, 356, 491, 557, the four function cards (O75) and z² in the Powers panel. Each was taken before, by me or audit three, and no app line differs.
- With the four patches it leaves out put on top, the app's code is that of the set of fifteen, so nothing is lost or added between them.
- Ledger 0 from main in one step; its tests with the order test 98 of 98.
- **In a browser,** `assignmentChromeJourneys` whole, with both of CI's servers, at 1366 by 768, 1366 by 633 and phone sizes, outside addresses refused: 260 checks, all pass, exit 0.

**The fifteen, first cut, `72f8933fe1d6…`:** 449 checks pass and one is red, "in Work View the comparison starts at the top of its column". ONE-SUBMIT-IN-WORK-VIEW hides a comparison's own Submit in Work View, and that check, which is on main now, looks for it. The lane had the edit for this in an older cut and left it out here. The same fault is in the single file as I confirmed it this afternoon, on condition that its browser cases were run; that word is withdrawn. The approved five (`69ceb41488c1`) do not hold that patch.

## ALL-contacts-and-follow-ups, third cut: CONFIRMED

**Covers:** branch `claude/lane-polish-top-twenty` at `a9a5d1958`, the same file, sha256 `3ee3e99925c410ffc1b5accf696f6f1e1f16fdf499bc53bf091dcb5e9c075723`, on main `ec2d0ec5700a`. My tree `c256a11dc50098f458b21b90d93f934026c5bb0f`, the lane's.

- **The same rule in another place,** to give back 5 bytes of teacher Home. The contact form, not the workspace, now ends what it was opened for: after a save that was taken, only for a contact that answers a follow-up, and only if that follow-up is still the one open. A save that fails ends nothing. The form is drawn in one place in the app, and that place gives it both the follow-up and the way to end it.
- The test moved with it and is stronger: it draws the form in four cases. Clear whatever is open, or clear nothing: red each time.
- No reason or box moved. Ledger 0. The set's tests with the order test and my three cases: 76 of 76.

**Verdict: CONFIRMED, TAKE.** The lane measures first load at 0, 0, -13; I did not measure it. Not run: the lane's jobs. My browser checks of the first cut stand for the rest; the two that touch this line are run again next.

## The new views on a short school Chromebook: TAKE, once the owner says yes

**Covers:** branch `claude/lane-chromebook-heights-new-views` at `fa1c5e932`, `slice-patches/NEW-VIEWS-SCHOOL-HEIGHTS.patch`, sha256 `defc0d4e16385c91d3a4335d1171e40493d1e997a9e856e112bf87c693995849`, on main `ec2d0ec5700ad47fd8972fba3ffc81d9eded20b2`. My tree `b97e65d9f73e`, the lane's. The first cut, `3fb2eadf6b31`, is dead. With `NEW-VIEWS-SCHOOL-HEIGHTS-CI-STEP.patch`, sha256 `b47838eede86…`: tree `582731bbb421`, the lane's.

- **In a browser, 1366 wide and 768, 681, 633, 600 and 560 tall,** outside addresses refused, made-up school, new student view and new teacher view. The lane's five journeys: 30 checks, all pass. **The same checks with main's own code: 18 red,** in the four places the patch mends. The fifth, the box a student types in, is green on both, as it should be: it guards against the repair the lane withdrew.
- **My own:** Tab and Shift+Tab through two other questions (a second question of the Systems lesson, and one of another lesson) at all five heights: every stop in sight.
- **Read whole.** The calculator now keeps below the name bar however it is moved, and where there is no name bar it goes where it always could. Its keys get shorter only in windows 501 to 640 tall, never under 32 pixels; phones keep their own sizes. The Path Simulator's panel scrolls by itself only in the new teacher view. The Print window keeps its title and buttons and scrolls the choices; the classic view gets this too, since it is one window. No words change, no marking, no server code.
- Ledger 0. 679 platform tests in the files that read what it changes, 0 fail.
- The CI step only adds this check to a job that already runs that harness, and names the file in the list of areas.

**For the owner:** "On a short Chromebook screen, may the calculator stay below the name bar with slightly shorter keys, so that its last row shows whole, and may the Print window and the Path Simulator's controls scroll, so that every button can be reached?" I would say yes.

**Seen, not a fault of the patch:** at 560 the open calculator covers most of the Submit button. It does today as well, and it can be moved.

Not run: the lane's fifteen CI jobs, first load (the lane says 0, 0, 0), larger text sizes. With larger text the calculator may scroll again at 560, as it does today.

## The nightly grader check: TAKE

**Covers:** branch `claude/lane-chance-failures` at `1758525cd`, `slice-patches/grader-fuzz-screen-applies-the-answer-form.patch`, sha256 `6f25abf7efdec35ac83a17e0c1f40529dd3606b0008d52ce96327747ba73da01`, on main `bbd2fce5a9fd`. My tree `94d861762ab7`, the lane's; it applies on `ec2d0ec5700a`. Ledger 0. Tests only.

**What was wrong, and it was the check.** The nightly run compares what the screen says with what the server says. Its model of the screen left out the rule for a box that asks for a form, a fraction for example. So it called "0.3" right for a box that wants a fraction, which no student's screen does, and reported a disagreement that nobody could meet.

**It uses the screen's own rule.** It imports `withAnswerFormsApplied` and `loadAnswerForms` from `src/platform/interaction/useAnswerFormRules.js`, the same file and function the answer screen uses. No answer is added to a list of known findings, and nothing is skipped.

| Run, 20,000 cases, typed boxes | Result |
| --- | --- |
| Main's check, seed 2026-12-23 | red, one false alarm |
| Patched, seeds 2026-12-22 to 2026-12-25 and one of my own | green, 0 findings |
| Patched, with the **server** made to forget the form | **red**: the server says right, the screen says wrong |
| Patched, with the **server** made to refuse right fractions in a fraction box | **red**, three findings, the key itself among them |

The new test also goes red with the first of those two faults. The other eleven tests in its file pass as before.

**What it cannot see:** a fault in the form rule itself, because the screen and the server share that one file. That was so before, and the rule has its own tests.

**Verdict: TAKE.** Not run: the other targets of the nightly run, which the patch does not touch.

## ALL-contacts-and-follow-ups, second cut: CONFIRMED

**Covers:** branch `claude/lane-polish-top-twenty` at `0c8a40362`, the same file, sha256 `d0a27522bdd854f14cb121d484615e593f8320abdd92202e50a3cf4e3f2f95e4`, on main `ec2d0ec5700ad47fd8972fba3ffc81d9eded20b2`. My tree `24bcb9e654260209ca5d5c510057bfb04e98fd84`, the lane's.

- **One app line differs from the cut I took,** and it is the small thing I asked for: the first answer now clears what the form was opened for only if that is still the follow-up it answered. One new test holds it; with the old line put back it is red. No reason or box moved, and the notes are the same.
- Ledger 0; the follow-up tests with the order test 22 of 22. The list of what a teacher sees beyond the owner's lines stands as it was.

**Verdict: CONFIRMED, TAKE.** My browser checks ran on the first cut and were not run again for this line. Not run: the lane's jobs, first load on this cut.

## ALL-contacts-and-follow-ups, one set on main: TAKE

**Covers:** branch `claude/lane-polish-top-twenty` at `026e78ddd`, `slice-patches/polish-top-twenty/first-hour/on-main/ALL-contacts-and-follow-ups.patch`, sha256 `c3a7d22382012aaeed99ce7ffa76aa89a9aacd5a79c8cfa52dccd09657985034`. On main `bbd2fce5a9fd`, tree `6af0a9685736`. My tree `d14c2689fb9a`, the lane's. It also applies unchanged on `ec2d0ec5700a` (tree `6854689f3e71`, ledger 0 there too).

- **It is the sum of its parts.** I applied the six patches one after another without their records: outside the records the two trees differ in one line of each of five notes, which now names the owner's yes to build. The records name O62, O63, O65, O76 and O82 truly, and say the yes to merge is still asked.
- **Ledger 0** from main in one step. Its tests with the order test and my three cases: 75 of 75.
- **The new code: a contact put back in the form keeps its follow-up.** I tried to make it close one it should not. Another student chosen after the put-back: not closed. A second contact after the first is saved: not closed. A contact that had no follow-up: none is made. A follow-up opened afterwards: that one, not the old. It can close one only if the teacher puts the contact back, wipes it, and writes about something else for the same student in that same form, which is also so today for a form opened from a follow-up. I leave that. Five breaks of mine, each red.
- **The rest, read whole:** the form forgets its follow-up when the teacher leaves the screen; the support log now saves the field that closes it; the Gradebook remembers the lesson for each class, by id only, until the page is loaded again. The two shortened lines in `TeacherWorkspace.jsx` behave as before: the function they call does what they left out.
- **In a browser** at 1366 by 768, outside addresses refused, made-up school, both views, seven checks: contact closes its follow-up, two double-click checks, refused elsewhere (18), what is saved with a contact, the slow answer, and rows 6, 10 and 13. **0 wrong in all.**

**What a teacher sees that the owner's lines did not say:**

1. O76: with no connection the form is empty at once, though nothing has reached the server yet.
2. O76 and O82: beside the form, "The contact for (name) was not saved…", with what was written and "Remove this message", or with "Put it back in the form".
3. O65: a teacher who leaves the screen without saving finds the form empty on return.
4. O63: "This device is offline. The list shows when it is back online."
5. O62: pressing Grades while on it, or choosing "Choose an assignment…", leaves the lesson as it is. Today both go to the lesson the Gradebook picks.
6. O65: a contact saved for a student other than the one the form was opened for no longer writes "Parent follow-up completed" in that other student's history. This was untrue before.

None of these is wrong, and 2 and 6 are plainly better. The lead says which need the owner's word.

**One small thing left, not a condition.** On a slow connection, a teacher saves the contact for one follow-up, goes to the Action Center and opens a second before the first is answered. The first answer then clears what the form was opened for, whichever it is, so the second follow-up stays owed after its contact is saved, as it does today. `TeacherWorkspace.jsx`, after the support record: clear it only if it is still the one that was saved. Read in the code, not driven.

Not run: the lane's jobs, first load on this cut, the platform suite.

## The regression patch and the question screen's set of fifteen, on main

**PATH-BANK-REGRESSION-TOLERANCE. Covers:** `claude/lane-answer-checker-survey` at `1f5b5dda7`, sha256 `535ffcd671907fe7b6347dae0dfc7cde594a5b9af1793a5cc9c46d5169c622be`, on main `bbd2fce5a9fd` with the similar-problem and labels patches: tree `7f2948beefeb`, the lane's. The join `34180721fdf14729412f8fa81a9a37960aabccd99f052d2c3e60dc1df9c7c216`, last of seven: tree `6a07e8f1c1cb`, the lane's; ledger 0 from main.

- The settings in all four copies of the bank, and both tests, are the lines I took. Only the release's own name, checksums, file size and build time are new, and the repository's own check says they match the content.
- The box is now (a) and names O10, which is right: it marks more strictly. The sentence I asked to have put right, that it closes a gap a student could meet, now says that it does not, and why.
- Tests on the last tree with the order test: 0 fail. All seven also apply on `ec2d0ec5700a`.
- **Verdict: TAKE.** Not run: my sweep again (no setting or marking line it reads has moved), the lane's jobs.

**QUESTION-SCREEN-SET-OF-FIFTEEN. Covers:** `claude/lane-polish-fixes-question-screen` at `3c5fbf393`, sha256 `72f8933fe1d6…`, on main `ec2d0ec5700a`. My tree `ce5ba0015f40`, the lane's. Ledger 0 in one step.

- I applied its fourteen files one after another without their records. The result is the set, except for one file that does not go on by itself after the others (COMPLEX-PLANE-POWERS-NOTATION, a neighbour in the browser check); its app lines in the set are its own, by checksum.
- In the nine files cut again, no line of code or test differs from the cuts I confirmed this afternoon. STEP-SOLVER-KEEPS-THE-KEYBOARD, which audit three read, differs from the cut it confirmed (`ff49441b65a4`) in one sentence of its note.
- The three places where a student reads more than the owner's line said are in the entry on the lane's cuts, below. The lane's page says each shows exactly its line; for those three I do not agree.

## The LETTER pair and the survey lane's five on main: CONFIRMED

**The LETTER pair. Covers:** `claude/lane-solver-anywhere-design` at `aaf40784d`, `slice-patches/letter-alone/`: LETTER-ALONE-FINISHES `7dcef7d59c60d27e51607ca4da5723ca601b2cb1acbafc1055476c7d9453f523`, then SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE `7dd52be29e406175a2f2bfea00798aa568a59b039c68c06ccc5ed1d5f3b9977d`. On main `bbd2fce5a9fd`. My tree `fc48cf5e9e0d`, the lane's. The same files as before.

- **Main's marking changes do not reach it.** None of the 49 files that read the algebra engine, nor anything the engine itself reads, has changed since the base I last read it on. The step marking and the step credit are untouched. The only near changes are two import lines that point at the same helper in its new file.
- Ledger 0 from main in one step, its tests with the order test 80 of 80. Every platform test that reads the engine, the step credit or the step solver's screen: 1,057 of 1,057.
- **The owner's answer is this cut:** solved only when the letter stands alone, and 1 times the letter is not finished (O9, first half).
- Not run by me again: the board walk and the click-through, because nothing they read has moved. The lane's nine emulator suites and browser jobs are still to come.

**The survey lane's three. Covers:** `5b9519c8546e…` (tree alone `2cbc8a0b3680`), `cbe85810d648…` (`e016432ba183`), `9a361e8b0cd4…` on the labels (`e39f44be84ac`). With the secure Test pair, in the lane's landing order: tree `5749415b0323`, the lane's. The same files as before, and main has changed no app or test file they touch since `8397800f19fe`. Ledger 0 over the five in one step, tests 73 of 73. The owner's yes: O43, O37, O53. Records that still say "waits" may stay as they are.

**Both sets also apply unchanged on `ec2d0ec5700a`.**

## The question screen lane's cuts on main: CONFIRMED

**Covers:** branch `claude/lane-polish-fixes-question-screen` at `37d49b72f`, and `47264d7f4` for EXAMPLE-ABOVE-IS-HEARD. Main `bbd2fce5a9fd`, tree `6af0a9685736`. Every tree is the lane's. All of them also apply, unchanged, on `ec2d0ec5700a`, which touches none of their files.

**The set the owner has approved,** applied in this order: `69ceb41488c1`, ledger 0 from main in one step, 46 of 46 tests.

| Patch | sha256 |
| --- | --- |
| ROWS-148-229 | `c781892be483…`, tree alone `fefa1d250f23` |
| STAAR-ANSWER-BOX-COLOURS (491) | `ffab5fb68a09…`, tree with the first `7b04d7dddcfe` |
| FUNCTION-CARDS-IN-THE-LAB (84, O75) | `79fd49b388d3…`, the file I took before |
| EXAMPLE-ABOVE-IS-HEARD (O72) | `31bc8abf5349…` |

- ROWS-148-229 is two patches I had read inside the approved nine. Its app lines are theirs. What went is twelve helper lines of the browser check, each already on main, and the two notes now name Q347. Q347 covers both rows.
- Row 491's lines are those audit three and I read. The owner's yes to all nine colors is Q356, item 4. Its ledger words still say it waits; that is behind, not ahead, and may stay.
- **In a browser,** `assignmentChromeJourneys` whole, with both of CI's servers, at 1366 by 768, 1366 by 633 and phone sizes, on tree `7b04d7dddcfe`: every check passes, exit 0. **Then the same checks with main's own code:** red at the table's boxes, the dark sample, and six of the STAAR colors, and nowhere else. So the moved checks still guard what they are for.

**The nine others,** each alone on main, ledger 0, own tests green, trees as the lane gives them:

| Patch | sha256 | Tree |
| --- | --- | --- |
| BUILDER-OPENS-EMPTY | `f306e539e633…` | `bcb823eae935` |
| POINT-CARD-SAYS-X-ONCE | `283317e500f7…` | `ba4426dcd98e` |
| STAAR-TASK-CARD-PINNED | `400f30c68ba3…` | `50c70bfa8941` |
| MAPPING-CIRCLES-IN-THE-OVAL | `a74125ceb097…` | `0365d4b471ae` |
| CALCULATOR-POINT-HINT, the newer cut | `64ee038644ed…` | `1d27f866b4ac` |
| ONE-SUBMIT-IN-WORK-VIEW | `c2b3e6382b1d…` | `1387c8a9db19` |
| LOADING-THE-TOOL | `30db99c0dbfb…` | `cba50c1458f5` |
| CORRECT-KEEPS-THE-WORK | `a8eec73d5a9c…` | `2095736f2afc` |
| COMPLEX-PLANE-POWERS-NOTATION | `95bdc05fdf3d…` | `a2dd487b765c` |

I compared each with the cut that was taken last (the last one was audit three's). No app line, record or reason differs. What went is helper lines of the browser check that main now has. Their own browser cases are not run on this main by me; the lane is running them.

**The owner said yes to these on 25 December (group 15), by one line each. Three show a student more than their line says:**

1. BUILDER-OPENS-EMPTY (Q1): a new sentence under the empty graph, "Give a, h or k a value to draw your relation."
2. POINT-CARD-SAYS-X-ONCE (Q2): on an exit ticket, quiz or test, a line of help now reads "Once it is drawn, Clear Sketch lets you move a point again".
3. ONE-SUBMIT-IN-WORK-VIEW (Q6): on six kinds of question the side button that read "Check graph" or "Check this model" now reads "Submit" with what it costs, because it uses a try.

All three are right, and I would keep them. The lead says whether they need a word from the owner.

## The contact stack on main's tip: CONFIRMED

**Covers:** branch `claude/lane-polish-top-twenty` at `1a94814ee`, folder `slice-patches/polish-top-twenty/first-hour/on-main`, applied from scratch in order on main `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`, tree `6af0a9685736`. The three trees are the lane's.

| Patch | sha256 | Tree |
| --- | --- | --- |
| 1-contact-stack | `1ba65e9eb8b92d9eff3c8b30fc491a828f48bc48d84330881157c2006aba46e5` | `5b991fc741a9` |
| 2-O76-contact-form-empties-at-the-press | `2e9b7ce17b69f0add6bed0127d1f90ce95107b081032e8a7108c62d5aee98482` | `f470f1b38980` |
| 3-O82-contact-refused-elsewhere | `7b15ef197e51c83202c2b106d817d173e03afa1746685133be9599b5868d775f` | `77eca6dc3591` |

- **The first is my four TAKEs and nothing else.** I applied `3ca14b47114b`, `f280d896f381`, `6eb84675e965` and `220321e2bc94` one after another without their records: outside the ledger records the two trees are the same. Where two of the four changed one place there is one record now, and its words are true of both.
- **The other two** have the same code, test and note lines as the cuts I took (158 and 215). Their records differ only in naming O76 and O82, both as still waiting. Right.
- **Ledger:** the first, 0 from main. The second and third, 0 on the one before, but **1 from main in one step** (2 hunks without a box, then 4). So the first can go in alone. If the owner says yes before it has merged and all are to go in together, one joined cut of the records is needed.
- Order test 14 of 14 on each. The patches' own tests with my three cases: 20 of 20 on the first, 42 of 42 on the third.
- **Browser** at 1366 by 768, outside addresses refused, both views. On the first: the two double-click checks and the slow answer, 0 wrong; the faults O76 and O82 are for are still there, as they should be (4 and 12). On the third: all five checks, 0 wrong.

Not run: the lane's polish-screens job, CI, the first load on this base (0, 0, 0 for these lines yesterday).

## The secure Test pair on main's tip: CONFIRMED

**Covers:** branch `claude/lane-answer-checker-survey`, `slice-patches/SECURE-TEST-FACTORED-FORM-ACCEPTED.patch`, sha256 `ddd53469213270466bf09906bbabb8481cb795f3d6fb38364f12f5f6654f0a63`, then `SECURE-TEST-FACTOR-BOX-KEY.after-959.patch`, sha256 `619a18daa34b6c5bdb8dc1a159d4c050ac4fd81ba1dfef1060f20a301752355f`. On main `bbd2fce5a9fd`, tree `6af0a9685736`. My tree `3d30855edb67`, the lane's.

- Both are byte for byte the files I took. None of the source, test or data files they change has moved on main since the last base.
- Ledger 0 from main over both in one step, order test 14 of 14. Their tests with those that share their files: 40 of 40.
- The owner's answers are the right ones: Q152 is the factored form, data only, with issued Tests keeping their old grading; Q204 is the factor box fix.

Not run again: my marking sweep, because no line it read has moved. Not run: the lane's jobs, CI.

## CONTACT-REFUSED-ELSEWHERE, second cut: TAKE, once the owner says yes

**Covers:** branch `claude/lane-polish-top-twenty` at `164204ae5`, same file, sha256 `1a525ef7476e58c8da0d6fa8deb8b358c268506991cd35bb5815887a4eeac229`. Applied from scratch on commit `0ebb7031917e` (tree `62ee00308b54`) with the three contact-form patches. My tree `c34c77d5966af9393c0c62b1a5028eb9b935765e`, the lane's. It replaces `16b72069b880`.

- **Both faults are mended.** A student now in another class of the same teacher: "the student is in another class now." and "Put it back in the form". With the repository's own rules on the emulator it was refused, put back on the same page, saved with the new class, and stored once. "This page cannot save it" is gone everywhere, which is right: it was untrue until the live list caught up. A save that fails with "Message a family" or "Failure notices" over the form is told, and its words are beside the form afterwards.
- **The notice** now says only "A parent contact was not saved." and where the words are. A test holds that.
- **Tests:** its own, those of the three patches under it and my three cases: 34 of 34. Eight breaks of my own, all red. Ledger 0 on its parent.
- **Browser** at 1366 by 768, outside addresses refused, made-up school, both views, from Home and from Families: `failureElsewhere` 18 checks, 0 wrong; the two contact checks, 0 wrong.
- **First load,** two builds with names held still: 0, 0, 0; no file's content changed.

**Verdict: TAKE once the owner says yes.** For the owner: "If a parent contact cannot be saved after the teacher has left the form, may a notice say so, naming no student, and may the form keep what they wrote until the page is closed?" The lane's table of words is accurate.
Not run: the platform suite and CI's browser jobs.

## CONTACT-REFUSED-ELSEWHERE, a refused contact is told: NOT YET

**Covers:** branch `claude/lane-polish-top-twenty` at `c47cbf4ec`, file `slice-patches/polish-top-twenty/first-hour/firm-base/contact-refused-elsewhere.patch`, sha256 `16b72069b880475cee1234fee8b9dde5f32970d347720871d91e89b967b65a05`. Applied from scratch on commit `0ebb7031917e` (tree `62ee00308b54`) with `6eb84675e965`, `220321e2bc94` and `0095829a2357`. My tree `c618ea5ebd9b8f20d44fa6be39161633f00f4c25`, the lane's.

**The fault it mends is real**, and most of the mend holds. Two things do not.

1. **"This page cannot save it" can be false.** `ParentContactCenter.jsx`, the comment over `MOVED` and the line drawn for `entry.refused`. The patch says the page's list of students is as old as the page. It is not on this screen: `parentContacts` is in `TEACHER_FULL_STUDENT_DATA_TABS` (`src/app/screenScopes.js:44`), so the list follows the database. When a student moves between two classes of the **same** teacher, the contact is refused for its old class, and the same words saved again go through. Seen with the repository's own rules on the emulator, on the same page: refused with class c-1, the list had the new class about 6 seconds later, saved with c-9, stored once. So the teacher is told it cannot be done, and is made to type it again.
   **Change:** when the student is still in `students` and the class there is not the class in the payload, offer "Put it back in the form". Otherwise keep the line as it is. Tried: the button is offered, the save is stored, and the student who went to another teacher still gets the first line. That case needs a reason of its own in plain words (it would show "Missing or insufficient permissions."), so the page for the owner changes too.
2. **A save that fails while "Message a family" is open is told to nobody.** That view and "Failure notices" (classic view) are inside the same component, so `press.gone` is false. A refusal waits unseen until the teacher comes back to the form. Any other failure is worse: the words go back into the hidden form, and if the teacher then goes to Home they are gone without a word, which is the fault this patch is for.
   **Change:** put `shown: view === 'contacts'` in `press.form`, and use `press.gone || !form.shown` in the two places that read `press.gone` in `record`. Tried: my four cases go from three red to none, and the lane's own stay green.

One more point about the notice went to the lead by message.

**The lane's four questions**

- **Can one account see another's?** No. The account is read at the press, not at the answer. Signed out, or with another account, nothing is shown or told; the first account back on the same page sees its own. Three breaks of this (no filter, account read late, told to anyone) each go red.
- **The notice and the line together,** when the teacher is back before the refusal: both show and agree. No fault.
- **Is `permission-denied` always "cannot"?** No: the first fault above. A contact that was saved is never called unsaved: the follow-up note written after it swallows its own error.
- **No put-back while the teacher is still on the form:** right for a student who went to another teacher. Wrong for the class move, mended by the first change.

**Run by me:** ledger 0 on its parent. The lane's own tests with those of the three patches under it and my three cases, 29 of 29. Eight breaks of my own, all red. In a browser at 1366 by 768, outside addresses refused, made-up school, both views: `failureElsewhere` 12 checks, 0 wrong, and the two contact checks, 0 wrong; pictures looked at. The emulator check, 0 wrong.
**Not run:** the platform suite, CI's browser jobs, and the first load, which I will measure on the new cut.

## The three contact-form patches, cut again on the firm base: CONFIRMED

**Covers:** branch `claude/lane-polish-top-twenty` at `16215194a`, folder `slice-patches/polish-top-twenty/first-hour/firm-base`, applied from scratch, one over the other, on commit `0ebb7031917ed283e6f5aa3ebf93d7661b2333ce`, tree `62ee00308b54f8d055a51159b085b55af858cb23`. All three trees are the lane's.

| Patch | sha256 | Tree | Replaces |
| --- | --- | --- | --- |
| save-contact-once | `6eb84675e9657f0b2776bc83419cbeaf6c48b428194c570d8ca2465dc39c1bd7` | `f489bc0dc864` | `e0ddd0c62c34` |
| contact-form-keeps-the-next-words | `220321e2bc945ab27f9ae069a6b5f3a6823cc36c2265cfa742ab072fd7613f2a` | `6c6357bbc058` | `46450bfe11c0` |
| contact-form-empties-at-the-press | `0095829a2357b9b8f3ff8e3910748abda1b85b7c59ff5af425620ce97640adae` | `604ac3ef61ce` | `cbd7033ae560` |

- Added and removed lines of code, tests and notes are the same as in the cuts already taken: 70, 65 and 158. Records: 3, 1 and 6, the same by file, key, box and reason, and none of the base's is lost.
- The place joined by hand, read as code: the Save button's row is the patch's, and the "Message a family" line under it is the base's, unchanged. The link is `type="button"`, so it does not save the form.
- Ledger 0 for each on its own parent.
- On the last tree: the patches' own tests with my three cases (the follow-up question left open, one more, a slow answer), 21 of 21.
- In a browser at 1366 by 768, every outside address refused, made-up school, classic and new view, Parent Contacts opened from the teacher workspace: the lane's two checks give 0 wrong. One matter in what is saved with a family's contact: detail with the owner. A double click on Save contact leaves one contact.

**Verdict: CONFIRMED, TAKE for each, in that order.** The third shows new words and waits for the owner's answer to O76. Not run: the platform suite and CI's browser jobs.

## Rows 437 and 417, Weekly Path, cut again on the firm base: CONFIRMED

**Covers:** branch `claude/lane-goal-setting-build` at `d874447f1`, folder `slice-patches/weekly-path-settings/on-firm-base`, applied from scratch on commit `0ebb7031917ed283e6f5aa3ebf93d7661b2333ce`, tree `62ee00308b54f8d055a51159b085b55af858cb23`. Both trees are the lane's.

| Patch | sha256 | Tree | Replaces |
| --- | --- | --- | --- |
| 1, WEEKLY-PATH-SETTINGS-STAY-WITH-THEIR-CLASS (row 437) | `60d4868a6cd9656973a4f2a2041d2dddbe7bf2d867b53c5c37ce9fef54c4ae3c` | `e83bf3aa07b2` | `55ed974b8c05` |
| 2, WEEKLY-PATH-NO-EMPTY-CHOICE (row 417), over the first | `201bfb1fadaf0e65788cb7b88db4f4af4b3131c85a210800fd745a1dc2cfd127` | `2cd5995ab267` | `cc3e8a2cb0be` |

- Added and removed lines of code and tests are the same as in the cuts already taken: 81 of 81, and 62 of 62.
- Records, by file, key, box and reason: no new key, no box moved (d and a), no record of the base taken out. One reason changed in each, to name the owner's yes.
- Those reasons are true. Q347 covers row 437 (the eight groups page, line 104). Q388 covers row 417, and the sentence in the patch is the sentence in the answer, word for word. The held half of Q388 (sending the teacher to Curriculum Pacing) is not in the patch and is not claimed.
- The second note now says a student's app takes only the sessions per week and the day the week starts, not who selects. I read `src/platform/path/weekShapeByClass.js` in the base: that is so, and the new sentence is still true there.
- Ledger 0 for each on its own parent. Their tests and those that share the file: 18 of 18, and 21 of 21.

**Verdict: CONFIRMED, TAKE for each.** Not run: the platform suite, CI's browser jobs, and a browser of my own on this base (the code lines have not moved since the cuts I took).

## The firm base, tried once (24 December)

**Covers.** Commit `0ebb7031917ed283e6f5aa3ebf93d7661b2333ce`, tree `62ee00308b54f8d055a51159b085b55af858cb23`, which I computed too: main `0949942742b6`, then #994, #955, #960, #962 and polish set A. By the lead's rule: applied from scratch, ledger, order test, own tests. Nothing else was run, and nothing cut.

**Curriculum Pacing in set A goes past the owner's yes.** It holds the first, longer PACING-PLAIN-WORDS, not the three phrases. Among its words are "The part you choose changes only the timing" and "The part you choose here counts". Neither is on the page the owner read, and neither is true while a student's app does not read that choice. PACING-THREE-PHRASES `2bce98107427` was cut for this reason. The lead has it on their page already; I read the lines myself.

**Already in the firm base:** ASSIGNMENT-MENU-FITS, REVIEW-ASKS-FIRST, REVIEW-TITLE-ONCE, EXIT-TICKET-TIMING-ENDS and the others of the approved ten but EDITOR-TWO; NUMBER-BOX-KEEPS-TYPED-WORDS, the same file as `6c08c163a3b5` (the owner's yes is in polish group 8, so my "once the owner says yes" on it is met); and seven of the approved nine.

**Apply with the same hash, ledger clean, tests pass:**

| Patch | Tree |
| --- | --- |
| Row 491; STORED-RECORDS-FIT; STAAR-TASK-CARD | `56b219943c42`; `6df8e4e02419`; `a27906635859` |
| MARK-CONTACTED-ONCE; SUPPORT-CARDS on it | `1942fb04d390`; `70a879d05ae5` |
| HONORS-MIX; RECEIVED-COUNTS; CASE-REVIEW | `33902cf057eb`; `8ef4f2a87000`; `e4791fa224d3` |
| The secure Test pair; ASVAB-WATER-LEVEL; ASVAB-1, 2, 3, 5 and 6 | `13ea4b6112ad`; `90a8a0bf5ed0`; `1237dce73307` |
| SIMILAR-PROBLEM; regression on it; labels; LIVE-CHALLENGE-LEVEL on them | `f881bfc40954`; `1290aec9ef16`; `bbc2130df9d2`; `febbf0b0915d` |
| The exam sentence; REPORT-SAVED-PATH-SETTINGS | `0a6f37be2997`; `551177fb7913` |

**Need a new cut, ledger records only:**

- SAVE-CONTACT-ONCE `e0ddd0c62c34`, and so the two contact patches on it (`ParentContactCenter.jsx.json`; set A lines up that form)
- EDITOR-TWO `bdf9e138bb0c` (`AssignmentQuestionEditorBase.jsx.json`)
- CCMR-COUNTS `8ad88ecd6b0a` (`TexasStandardsDashboard.jsx.json`)
- TEST-SCRATCHPAD `2d9bd0073882` (`SecureExamContainer.jsx.json`)
- No count for a student not counted `679743dd0540` (`MyMathPathApp.jsx.json`)
- WEEKLY-PATH-NO-EMPTY-CHOICE, both forms (`WeeklyPathControls.jsx.json`)

**Need a new cut, code or tests:**

- COMBINED-APPROVED-NINE `d77224b31055`. **Only two of its nine are not there yet:** REGRESSION-TABLE-DRAWN and MATH-SAMPLE-PALE-IN-DARK. FUNCTION-CARDS and the joining record stand on it.
- WEEKLY-PATH-PRACTICE-EXISTS `ed6e7f6f8482`: one line of `MyMathPathApp.jsx`, near line 340
- EXAMPLE-ABOVE-IS-HEARD `048ac7e23ac1`, POINT-CARD `0572cfccd758`, LOADING-THE-TOOL `e23964d81806` and ONE-SUBMIT `b281bc2fe977`: one browser test each, `assignmentChromeJourneys.mjs` near line 129. Their app code applies.

## The cheap check on `0949942742b6`, and the open pull requests (24 December)

**Main** `0949942742b644b9d49d8a0f545cdcea1683df93`, tree `7bbe1e702889`, with #990 to #993. By the lead's new rule: applied, ledger, order test, own tests, and nothing else. All of the patches that wait apply with the same hash and pass. From now on they are tried once more only, on the firm base, tree `62ee00308b54`, when main reaches it.

Withdrawn or held by their lanes or the lead, and no longer read here: the two QUESTION-BENCH patches, the LETTER-ALONE pair, the whole-bank checker, PASTED-QUESTION of the repair pair.

**Open pull requests.** I listed all 42, and set the files each changes against the patches I have said TAKE to. Where they share an app file I read what both do. None mends the same fault on the same screen. The nearest:

| Pull request | Patch here | What each does |
| --- | --- | --- |
| #962, a saved drawing is kept | TEST-SCRATCHPAD | The same kind of fault, on different screens: #962 in My Math Path, Corrections and Recovery; the patch in a secure Test |
| #962, exit ticket timing never set | EXIT-TICKET-TIMING-ENDS, in the approved eleven | One setting, two ways in: #962 stops the review storing "off" where nobody chose; the patch turns timing off when the last exit ticket is taken out in the question editor |
| #982 to #985, Teacher Home truth | MARK-CONTACTED-ONCE, SUPPORT-CARDS | One file. They change what the cards say when something was not read; the patches change the double click |
| #970, a typed set and bars | NUMBER-BOX-KEEPS-TYPED-WORDS | One file. Other kinds of answer box |
| #971, state test words | CCMR-COUNTS | One screen. Words there, counting here |
| #972, shorter hints | SIMILAR-PROBLEM | One file. Wording there, the choice of a sibling problem here |
| #960, five screen fixes | the approved eleven | Two files. Other notices |
| #947, on hold | ONE-SUBMIT, EXAMPLE-ABOVE-IS-HEARD | Words for colours, and a box marked wrong. Neither is the patches' work |

**Not done:** I did not apply the patches on top of the pull requests. The firm base will show that.

## The contact form empties at the press, second cut (24 December)

**Covers.** Branch `claude/lane-polish-top-twenty` at `b842084e8`, `first-hour/contact-form-empties-at-the-press.patch`, sha256 `cbd7033ae5603ec012919f2c3f880738fc2fdecfb6b177a6af8c574e024f9d13`, on SAVE-CONTACT-ONCE `e0ddd0c62c34` and CONTACT-FORM-KEEPS-THE-NEXT-WORDS `46450bfe11c0`. Base main `8397800f19fe`. My tree is the lane's, `ad8a8cf6c788`; ledger clean on the patch below it.

**Verdict: CONFIRMED, take it**, once the owner says yes and the lane's platform suite and CI's browser jobs are in. It replaces `f76277a103dc`.

- **Read as a difference:** both my changes are in as I wrote them, with three tests, one for each case, and one row of the note reworded to match. Two ledger records have new keys; no reason or box changed, and all six say it needs the owner's yes.
- **My cases again:** all right. One matter in what is saved with a family's contact: detail with the owner.
- **Broken on purpose:** each of the three conditions put back as it was. One test red each time.
- **In the browser:** the lane's two checks pass in both teacher views, 1366 by 768, my sealed rig, no real host tried.
- **With no connection:** the lane tried it with the real Firebase library, and reports the contact in the list within 300 ms and still there after the page is loaded again. That was my reading of the code. I did not run it.

**The owner's question wants one sentence more.** It says that with no connection "nothing has reached the server yet", which sounds like a loss. Add: "The contact shows in the history at once, and is sent when the connection is back."

**Landing:** a pull request of its own, after the patch below has merged. **Not run by me:** the whole platform suite, first load (the lane reports 0 on all three pages), CI's browser jobs.

## LIVE-CHALLENGE-LEVEL-NOT-ASKED, every reason now says it waits (24 December)

**Covers.** Branch `claude/lane-answer-checker-survey` at `1ddb5f62b`, `slice-patches/LIVE-CHALLENGE-LEVEL-NOT-ASKED.on-8397800f1.patch`, sha256 `9a361e8b0cd458e4e39d364dfa3fb2602f3d6ea74093521f5f1867a0e00a4d25`. Base main `8397800f19fe`, then the labels patch `cbe85810d648`. My tree is the lane's, `9e4afbfc10b3`; ledger clean; 45 tests pass.

**Verdict: CONFIRMED, take it**, once the owner says yes by number, with no round open at the deploy. It replaces `fe2eabe9d3e4`.

- **Read by file, key, box and reason:** the same files, keys and boxes. Seven reasons in box **d** now open with "WAITS FOR THE OWNER'S YES BY NUMBER". The note gains one paragraph that says the same. No code, test or bank line differs.
- **"The integrator asked for the cut" is so:** the integrator's page lists patches to cut and says each merge is asked by number.

**Not run by me:** the whole platform suite, the emulator suites, the browser jobs.

## The contact form empties at the press (24 December)

**Covers.** Branch `claude/lane-polish-top-twenty` at `9cd81cf09`, `first-hour/contact-form-empties-at-the-press.patch`, sha256 `f76277a103dc824a6febb9f84832301e438179faba7fa507f7d45d60df044b36`, on SAVE-CONTACT-ONCE `e0ddd0c62c34` and CONTACT-FORM-KEEPS-THE-NEXT-WORDS `46450bfe11c0`. Base main `8397800f19fe`. My tree is the lane's, `d8be9cafb9c2`. Ledger clean on the patch below it. Its records read by reason: all six new ones say it needs the owner's yes, in box **a**.

**Verdict: TAKE WITH CHANGES**, two; then the owner's yes, the lane's platform suite and CI's browser jobs.

One matter in what is saved with a family's contact: detail with the owner. My two changes are to `ParentContactCenter.jsx`, with three tests; tried, and the three patches' 15 tests and the lane's two browser checks pass in both views.

**The lane's questions.**

- **Is a "Saving…" line needed? No, by my reading.** With no connection the database keeps the contact on the device and sends it later, and the page's own live list shows it under the student at once, in "History by student". So the teacher sees it, and leaving the screen does not lose it. Only a refusal by the server, after the teacher has left, goes unseen, as on main. This is read from the code; I did not try it with a real connection cut. The owner's question should say that the contact shows in the history at once.
- **The Save button and `click.detail > 1`:** right. Enter still saves. Without it the browser asks for an outcome in a form just emptied.

**Broken on purpose:** not emptied at the press, a failed save not kept, the second press let through, and the button open over words. Each red.

**Landing:** a pull request of its own, after the patch below has merged. **Not run by me:** the whole platform suite, first load, CI's browser jobs.

## The labels patch and SIMILAR-PROBLEM, their reasons and notes put right (24 December)

**Covers.** Branch `claude/lane-answer-checker-survey` at `698b77690`, base main `8397800f19fe`. Ledger clean on each.

| Patch | sha256 | Tree, mine and the lane's |
| --- | --- | --- |
| `PATH-BANK-DOMAIN-RANGE-LABELS-NAME-THE-LETTER.on-8397800f1.patch` | `cbe85810d6482a53dac92e859d6ecc813084c2630a0455f13950c8cba44e9d30` | `a8e8a6dccb07` |
| `SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION.on-8397800f1.patch` | `5b9519c8546ea30894a4714b531e3d33bc77bdef2371b8c329c884f7c7c050a5` | `e039bfdb57e6` |

**Verdict: CONFIRMED, take each**, once the owner says yes by number.

- **Read by file, key, box and reason:** the same files, keys and boxes. Three reasons in the first and two in the second now open with "WAITS FOR THE OWNER'S YES BY NUMBER". Each note gains one paragraph that says the same. No other line differs: no question, key, label or code.
- **It is true.** I looked for both on the decisions page as it stands now, and found no yes for either.
- **What stands on them:** LIVE-CHALLENGE-LEVEL `fe2eabe9d3e4` applies unchanged on the new labels, tree `480cb3d63197`. The regression patch `050909196cae` applies on the new SIMILAR-PROBLEM, tree `0d424c47725a`; the lane will cut it again to say it waits for the owner, in box **a**.

**Not run by me:** the whole platform suite, CI's browser jobs.

## REPORT-SAVED-PATH-SETTINGS, cut again after #988 (24 December)

**Covers.** Branch `claude/lane-whole-bank-checker` at `6dbf5bca7`, `slice-patches/REPORT-SAVED-PATH-SETTINGS-AFTER-988.patch`, sha256 `49de86155e806a4e60308aa178f285847711d1661f31f05c75b896e89d580437`. Base main `8397800f19fe`. My tree is the lane's, `73848ac7b96d`; ledger clean; 28 tests pass.

**Verdict: CONFIRMED, take it.**

- **Read as a difference:** every added line is that of `0e2a3ef21070`. Only what stands around one line moved, in the list of operator tools that #988 also added to. #988's own lines are kept.
- **Ledger records:** the patch adds none and changes none, in either cut, because it touches no app or server file. So no reason claims anything.
- **Its test on the database emulator** passes on this main.
- **Broken on purpose:** the tool's line taken out of the list, red.

**Not run by me:** the whole platform suite. Nobody but the owner, or the one person the owner names, runs the tool on the live project; the patch says so itself.

## LIVE-CHALLENGE-LEVEL-NOT-ASKED, its two reasons put right (24 December)

**Covers.** Branch `claude/lane-answer-checker-survey` at `45332addf`, `slice-patches/LIVE-CHALLENGE-LEVEL-NOT-ASKED.on-8397800f1.patch`, sha256 `fe2eabe9d3e4797838c336f80382daf1d936abb5fd1d1de6007c0a8cd1a802dd`. Base main `8397800f19fe`, then the labels patch `d62fd23b6659`. My tree is the lane's, `404588e094ed`; ledger clean; 45 tests pass.

**Verdict: CONFIRMED, take it**, once the owner says yes by number, with no round open at the deploy. Read record by record against `763294321b3f`: the same files, keys and boxes, and two reasons changed as I asked. They now say the change waits for the owner's yes. No code and no test differs.

**Not run by me:** the whole platform suite, the emulator suites, the browser jobs.

## The reasons in the ledger's records, read again (24 December)

**Why.** A re-cut elsewhere, called "records only", had changed one record's reason to claim a yes the owner had not given. The lead asked for this check of mine. Until now I compared where records stand and that the ledger passes, not what each reason says. From here on I read the reasons of every re-cut.

**What I did.** For each re-cut below I read the records of the old file and the new one by file, key, box and reason. Then I read every reason that names the owner in the patches I have said TAKE to, against `docs/commercial/owner-decisions.md` as of 13:10 UTC.

**26 re-cuts:** CCMR-COUNTS (2), the two QUESTION-BENCH, Q253, TEST-SCRATCHPAD, LOADING-THE-TOOL, STAAR-TASK-CARD, REVIEW-ASKS-FIRST (2), ANSWER-BOX, ONE-SUBMIT, the approved nine, NO-EMPTY-CHOICE after row 437, POINT-CARD, APPROVED-TEN, APPROVED-ELEVEN-AFTER-954, the words of LETTER-ALONE, ASVAB-1, 2, 3, 5 and 6, the checker, the factor box key, LIVE-CHALLENGE-LEVEL, and the joining record. **In none did a reason or a box change.** Some keys are new, where the lines around them changed. Two patches leave a reason of main's out, each as it should or without harm:

- The joining record gives one reason in place of two that said the same of one block.
- ASVAB-1, 2, 3, 5 and 6 each write over one record of main's, because the tool gives a new block the same short key. The five overwritten reasons are of blocks already merged. The new reasons are right for the new blocks.

**Wrong, and mine to have caught:** LIVE-CHALLENGE-LEVEL-NOT-ASKED, both cuts, two records in `functions/shared/pathQuestionGeneration.mjs.json`. They say "Owner-visible (Live Challenge, his yes by number, 2026-12-22)". The decisions page holds no such yes, and the patch's own note says it waits for one. My CONFIRMED of `a5fe6f5cbc20` is void on those two reasons.

**Right as they stand:** the three phrases of row 156 (approved 23 December); Q254 for the letter alone, which says itself where it is wider than the owner's words.

**For the lead to weigh, not wrong:**

- Q253's records all name Q253. The owner accepted the rule by that number. The new sentence a teacher reads, "Left out of the week: …", was not in the question as the page has it. Sixteen records cover those screens.
- The regression patch is boxed as a fix, "tool settings only", though it marks more strictly and waits for the owner's yes. The labels, the water level and the exam sentence are boxed as fixes too, and wait for a yes to words. None claims one.

## LIVE-CHALLENGE-LEVEL-NOT-ASKED, cut again after #988 (24 December)

**Covers.** Branch `claude/lane-answer-checker-survey`, `slice-patches/LIVE-CHALLENGE-LEVEL-NOT-ASKED.on-8397800f1.patch`, sha256 `763294321b3fd63c5637b5e6aa75f2a9df0bb136e2c8445c6d37844573abb012`. Base main `8397800f19fe`, then the labels patch `d62fd23b6659`. My tree is the lane's, `8113bd02f4f7`; ledger clean; 45 tests pass.

**Verdict: TAKE WITH CHANGES**, one. Outside the ledger all 502 lines are those of `a5fe6f5cbc20`, and no reason or box changed.

**The change.** In `docs/plans/switch-ledger/functions/shared/pathQuestionGeneration.mjs.json`, both records boxed **a**: "Owner-visible (Live Challenge, his yes by number, 2026-12-22):" becomes "WAITS FOR THE OWNER'S YES BY NUMBER (Live Challenge):". The rest of each reason stays. Only the words in a record change, so the keys do not.

**What #988 changed beside it,** which the lane had not read in full: in `testCycleFunctions.js`, who may see, open or change a student's Test after a change of teacher; in `liveChallengeFunctions.js`, the report and the console's names. Neither adds a place that draws a question. The five draws in `testCycleFunctions.js` are the five there were.

**Not run by me:** the whole platform suite, the emulator suites, the browser jobs. The lane has them under way.

## Main moved to `8397800f19fe` (24 December)

**Covers.** Main `8397800f19fea62024cdef9401ab31f10c8258f4`, tree `e27e20318380`, with #988. Each patch I have said TAKE to: applied from scratch, the ledger, its test, the patch's own tests. Nothing else was run there. Its CI was not green yet at the lead's word of 13:12 UTC.

**Need a new cut:**

- **LIVE-CHALLENGE-LEVEL-NOT-ASKED `a5fe6f5cbc20`,** ledger records only (`liveChallengeFunctions.js.json`, `testCycleFunctions.js.json`). #988 also changed `functions/liveChallengeFunctions.js`: who may read a finished game's report and the console's names. The patch changes how a question is drawn, elsewhere in that file. The code applies.
- **REPORT-SAVED-PATH-SETTINGS `0e2a3ef21070`,** in one test, `operatorToolDefaults.test.mjs`, where both add a line. No code clashes.
- **PASTED-QUESTION-KEEPS-ITS-SECTION** of the repair pair, records only, as on the main before.

REVIEW-TITLE-ONCE and EDITOR-TWO clash alone, in records only. APPROVED-ELEVEN-AFTER-954 holds both and applies.

**Apply with the same hash, ledger clean, their tests pass:**

| Patch | Tree |
| --- | --- |
| COMBINED-APPROVED-NINE; all four; EXAMPLE-ABOVE-IS-HEARD; POINT-CARD | `165a3d59014f`; `58767c4b40b8`; `773d9789f182`; `301452cdde40` |
| APPROVED-ELEVEN-AFTER-954; ASSIGNMENT-MENU-FITS; PACING-THREE-PHRASES | `46ca529d5dd2`; `ead09ef6958c`; `8d82a87d959e` |
| STORED-RECORDS-FIT; Q253; CCMR-COUNTS; the two QUESTION-BENCH | `1f74d9cf97a3`; `4ae69004d227`; `7ea0afb154aa`; `c57512e35db5` |
| TEST-SCRATCHPAD; LOADING-THE-TOOL; STAAR-TASK-CARD; ONE-SUBMIT | `cd60cdde956b`; `a241cfda6874`; `2f52ee290e21`; `b2681b29c7c1` |
| HONORS-MIX; RECEIVED-COUNTS; CASE-REVIEW | `e47362824823`; `612797e043f6`; `ee4c0e46f4fa` |
| No count for a student not counted; WEEKLY-PATH-NO-EMPTY-CHOICE; its form after row 437 | `1287986801c1`; `3ed5434a0e24`; `3573ad5815f1` |
| MARK-CONTACTED-ONCE; SUPPORT-CARDS on it; row 6 on it | `6f6c132cb1a1`; `54b304602141`; `ba229e5a350b` |
| SAVE-CONTACT-ONCE; CONTACT-FORM-KEEPS-THE-NEXT-WORDS on it | `821d7b176ef6`; `43ac968edf55` |
| The secure Test pair; ASVAB-WATER-LEVEL; the checker on all three; ASVAB-1, 2, 3, 5 and 6 | `ecc36608f700`; `dbe8b83e6e9b`; `aca95a720885`; `a47fe510b8cf` |
| SIMILAR-PROBLEM; the regression patch on it; the labels patch | `b0ff022010e2`; `75079927626d`; `ff727334000f` |
| LETTER-ALONE and its words; NUMBER-BOX-KEEPS-TYPED-WORDS; the exam sentence | `56400cbdfecd`; `146eede89e7a`; `536f87e5f66f` |

The three that stand on another first-hour patch have a clean ledger only once that one has merged. No patch here changes any of the nine app files #988 changed. One, no count for a student not counted, changes the browser harness's `fakeFunctions.js`, as #988 does, in another place.

## The contact form, second cut: my change is in (24 December)

**Covers.** Branch `claude/lane-polish-top-twenty` at `6973f627f`, `first-hour/contact-form-keeps-the-next-words.patch`, sha256 `46450bfe11c04bb237daaa42d39f5ca17ead74197bc798737f39fb4b45cb2669`, on SAVE-CONTACT-ONCE `e0ddd0c62c34`. Base main `45f9341d7e24`. My tree is the lane's, `ad5f0b3ba27c`; ledger clean on SAVE-CONTACT-ONCE.

**Verdict: CONFIRMED, take it**, once the lane's platform suite and CI's browser jobs are in. It replaces `cfaaa97a9e39`.

- **Read as a difference:** the code differs by my two lines and a comment, the test by my three rows.
- **My case again:** right. One matter in what is saved with a family's contact: detail with the owner.
- **Broken on purpose:** every box always emptied, and none ever emptied. Both red.
- **In the browser,** both teacher views, 1366 by 768, my sealed rig, no real host tried: the lane's check passes.

**Landing:** a pull request of its own, after SAVE-CONTACT-ONCE has merged; both at once turn the ledger red.

**Not run by me:** the whole platform suite, first load (the lane reports 0 on all three pages), CI's browser jobs.

## The contact form, first cut (24 December)

**Covers.** Branch `claude/lane-polish-top-twenty` at `eea2e2bf7`, `first-hour/contact-form-keeps-the-next-words.patch`, sha256 `cfaaa97a9e398fd269568ee2cd451d67d7ee19f35b3cca8cf28ab2556e0f7e2e`, on SAVE-CONTACT-ONCE `e0ddd0c62c34`. Base main `45f9341d7e24`. My tree is the lane's, `a2c4c334638d`. Ledger clean on SAVE-CONTACT-ONCE; red against main with both at once, so two pull requests, one after the other.

**Verdict: TAKE WITH CHANGES**, one; then the lane's platform suite and CI's browser jobs. No new word.

One matter in what is saved with a family's contact: detail with the owner. My change is to `ParentContactCenter.jsx`, with three rows of `contactFormKeepsNextWords.test.mjs`.

**Tried:** nine tests pass, and the lane's browser check passes in both teacher views, a normal save emptying the form included.

**Broken on purpose:** always emptied, and never emptied. Both red. Browser runs: 1366 by 768, my sealed rig, no real host tried.

**Not run by me:** the whole platform suite, first load, CI's browser jobs.

## NUMBER-BOX-KEEPS-TYPED-WORDS: is the change in? (24 December)

**Covers.** Branch `claude/lane-answer-checker-survey` at `047a8e1ad`, sha256 `6c08c163a3b5c33b63c24c4523f30a2662f242cf943669ae5c8dfbd47442146a`. Base main `45f9341d7e24`: my tree is `23bb58b53883` for the patch alone, and with its CI file the lane's `61c9fbbebb9f` (on `96734c77e0d3`, `d92e1ce013bd`). Ledger clean. The CI file is the integrator's, and I do not rule on it.

**Whose verdict.** "Take with one change" on the cut before, `01cc006ff6fe`, was audit three's, not mine. Audit three has since read this cut, on older mains, and says TAKE. I read it at the lead's word, on the newest main, for that one change.

**Is it in? Yes.** "times" makes the × sign again in a number box, between numbers, roots, π, logs and the sine family, with and without spaces, and after π or θ. "sometimes" and "timesheets" stay words.

- **My own list,** typed on a real keyboard into the real box, on main and with the patch: 315 products joined by "times", in three spacings. **All 315 send exactly what main sends,** so no mark on them can change.
- 60 more, each of 30 words after 12, with and without a space: all stay as typed but "12 logs", which the note admits, and "12 times", which ends in × as on main.
- Marked by the lesson's grader and the server's, against the number each is worth: none that was right becomes wrong.
- **The lane's browser check** passes on this main: 622 typed, every other kind of box included.
- **Broken on purpose:** "times" taken out, × not made after a letter, π times lost, and the rule for the next factor taken out. Each red.

**The owner's question is as audit three has it:** in a number box "40 visitors" stays as typed instead of turning into 40visit∨s, which narrows the decision of 18 December, for number boxes only.

**Not run by me:** the whole platform suite, first load, CI's other browser jobs, a phone.

## The words of LETTER-ALONE, cut again after #954 (24 December)

**Covers.** The solver lane's commit `d8afd1dd9`, `slice-patches/letter-alone/SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE.patch`, sha256 `7dd52be29e406175a2f2bfea00798aa568a59b039c68c06ccc5ed1d5f3b9977d`, on LETTER-ALONE-FINISHES `7dcef7d59c60`, unchanged. Base main `45f9341d7e24`. My trees are the lane's: `b6f50354927a`, then `c91e8d8ea06b`. Ledger clean; their tests with the ledger's pass.

**Verdict: CONFIRMED.** Outside the ledger's records every added and removed line is that of `6cda862d4f9a`. The record #954 added is kept, and the lane's stand beside it. The conditions of the pair's earlier verdict still stand: the owner's yes to the wider rule, and the long runs the lane has queued.

## Four cuts after #954 (24 December)

Base main for all: `45f9341d7e24`. Ledger clean on each, its test 14 of 14.

### 1. EXAMPLE-ABOVE-IS-HEARD, new

**Covers.** Branch `claude/lane-polish-fixes-question-screen` at `7d31407b1`, sha256 `048ac7e23ac146162dc1e1f4b6bf55c56c227421efba3ae9f8a65f216b4e6e98`. My tree is the lane's, `41175a0e2a13`.

**Verdict: TAKE**, once the owner says yes, and the lane's platform suite and CI's browser jobs are in.

**The question for the owner.** #954 took the example out of the empty answer box, because it looked like an answer. A line above the box still shows it. A student who uses a screen reader no longer hears the example when they land in the box. May the box say that line while it is empty? Nothing on the screen changes, and the words are the ones already shown.

**What I read.** The line's words go to the element where the keyboard lands, and only while the box is empty. A box that holds something says only what it holds. A closed question's box says nothing. A box with no example above it, or an author's own words in it, is as before. After marking, the mark comes first in a plain text box. No marking changes, and nothing is said that is not on the screen, so no Test or exit ticket gives anything new away.

**The expectations that moved, by the rule on editing a check.** Named up front in the note, with old and new. I ran main's own copy of `studentAccessibleNames.mjs` on the patch: it is red at 20 checks, and every one is one of the three moved expectations, "describes nothing". Everything else in it passes. The new copy asks that the box say exactly the line tied to it, or nothing, and passes. It is as strict where there is no line. Where there is one it would not notice the tie being lost; `emptyAnswerBox` does.

**In the browser,** 1366 by 768 and a phone, Chromium's own accessibility tree, my sealed rig, no real host tried: `studentAccessibleNames` and `emptyAnswerBox` both pass.

**Broken on purpose.** Red in the platform tests: the words not handed to the keyboard's element, the mark said after the line, a box tied to a line that is not there. Red only in the browser check: the words left out of either grader. **Green in the platform tests:** under a graph, the line losing its id. The browser check compares the box with that line by its id, so it should catch it; I did not run it on that fault.

**First load:** no file's content changes.

### 2. COMBINED-APPROVED-NINE, and the four

**Covers.** Same branch and commit, sha256 `d77224b31055f691238348975975df2a68865cf1bad375e8eb2284dfcae92b80`, tree `3c72906a9b8e`. With row 491 `4dcb61e2d01b`, FUNCTION-CARDS `79fd49b388d3` and the joining record `614efdaff001`, all unchanged: `fbcf20095369`.

**Verdict: CONFIRMED. My TAKE carries.** Its 473 added and removed lines outside the ledger are the same, in the same order; only what stands around them moved.

**The taller panels.** The line that makes them taller, "Write a decimal, a fraction or a square root.", is #954's and is on main without the nine. The nine add no line to those panels. So it is no fault of this patch. I did not measure the panels.

**First load** with all four: no file's content changes. By the lane's report, on `8414ae023d92`: 22,898 platform tests, 22,896 pass, 0 fail, 2 skipped. Nine browser jobs are still running.

### 3. POINT-CARD-SAYS-X-ONCE

**Covers.** Same branch and commit, sha256 `0572cfccd758025f477039c03470ff30e3cdbd31e022b22c94a284d5c191f8ec`, tree `f156f16dacdf`. **CONFIRMED:** its 77 lines outside the ledger are those of `e593269c9b8c`. The conditions of its earlier verdict stand.

### 4. APPROVED-ELEVEN-AFTER-954

**Covers.** Branch `claude/lane-polish-fixes-assignments-library`, sha256 `c18d77790ceae89e301ea3fdeded139cdf9908bfcadffa34510ad7661a481849`, tree `efe09ce41900`, 22 commits. Stopped after commit 20, without row 156: `4082bc3c39da`. Both are the lane's trees, and the ledger is clean at both.

**CONFIRMED: TAKE.** Outside the ledger's records it is APPROVED-TEN-TOGETHER `8580a06b29d2` and then PACING-THREE-PHRASES `2bce98107427`, the same lines in the same order. The records #954 also writes are joined and nothing else in them changed. 99 tests pass.

**Not run by me on any of the four:** the whole platform suite, and CI's other browser jobs.

## CCMR-COUNTS, cut again after #954 (24 December)

**Covers.** Branch `claude/lane-demo-evidence-screens` at `4b8cd66bf`, sha256 `8ad88ecd6b0a7b61e0c5abe2c1695ead61dc28ae67cb0f7ee70318843142973a`, base main `45f9341d7e24`. My tree is the lane's, `89d03c1c9ca9`; ledger clean; its tests with the ledger's pass.

**Verdict: CONFIRMED.** Of its added and removed lines one differs: where one ledger record says it stands, +499 to +502. No code. It still waits for the owner's yes, with the 3 bytes on each Home.

## Main moved to `45f9341d7e24` (24 December)

**Covers.** Main `45f9341d7e242a6bf29a254cc9389d5b92122ceb`, tree `91a552ff0ea1`, with #954. Each patch I have said TAKE to: applied from scratch, the ledger, its test, the patch's own tests. Nothing else was run there. Its CI was not green yet at the lead's word of 11:18 UTC.

**Need a new cut, code clashes:**

- **COMBINED-APPROVED-NINE `63685c42bde3`,** in one place, `ComplexPlaneLab.jsx` near line 114; so also row 491, FUNCTION-CARDS and the joining record, which stand on it.
- **ANSWER-BOX-EMPTY-UNDER-EXAMPLE `5fcf3a5b0d97`,** in three files under `src/` (`InteractiveGraphWorkspace.jsx`, `MultiAnswerGrader.jsx`, `answerFormatHints.js`) and six tests. #954 worked on the same words, so its next cut is to be read as code, not as records.

**Need a new cut, ledger records only:** REVIEW-ASKS-FIRST `a156648b6d44`; REVIEW-TITLE-ONCE `43c23a6a2379`; EDITOR-TWO `bdf9e138bb0c`; APPROVED-TEN-TOGETHER `8580a06b29d2` (four records); the words of LETTER-ALONE `6cda862d4f9a`; PASTED-QUESTION-KEEPS-ITS-SECTION of the repair pair; row 10, which is audit three's.

**Apply with the same hash, ledger clean, their tests pass:**

| Patch | Tree |
| --- | --- |
| STORED-RECORDS-FIT; Q253; the two QUESTION-BENCH | `540233a8a0a8`; `a864101c6d94`; `dc97bd5e8059` |
| STAAR-TASK-CARD; ONE-SUBMIT; TEST-SCRATCHPAD; LOADING-THE-TOOL | `d0b63c70799d`; `1cda8ad9bb0a`; `1ce3c5beaecf`; `1fa9f0acbe12` |
| HONORS-MIX; RECEIVED-COUNTS; CASE-REVIEW | `7b4fa798df51`; `13b2394d1bb7`; `6e2ab95bea14` |
| ASSIGNMENT-MENU-FITS; PACING-THREE-PHRASES | `bdc0631e40e1`; `83b1ddf19179` |
| No count for a student not counted; WEEKLY-PATH-NO-EMPTY-CHOICE; its form after row 437 | `1c0c503a03a3`; `8da04a408b83`; `a3492c1016aa` |
| MARK-CONTACTED-ONCE; row 6 on it; SUPPORT-CARDS on it; SAVE-CONTACT-ONCE | `1986f4d6c0b1`; `d4170e77bc4b`; `931ff802dce9`; `ac3a0d3f615a` |
| The secure Test pair; ASVAB-WATER-LEVEL; the checker on all three | `d6dbecba0719`; `d41d8d38fd72`; `ba89fdb8f2d0` |
| SIMILAR-PROBLEM; the regression patch on it | `b8751f816657`; `88d0d51e01af` |
| The labels patch; LIVE-CHALLENGE-LEVEL on it; ASVAB-1, 2, 3, 5 and 6 | `bac464ebd516`; `30ab1954cfcb`; `f5332455dbb7` |
| LETTER-ALONE without its words; the exam sentence; REPORT-SAVED-PATH-SETTINGS | `b6f50354927a`; `3a316da53def`; `53a2df0adc54` |

Row 6 and SUPPORT-CARDS have a clean ledger only once MARK-CONTACTED-ONCE has merged. #954 also changed three files that patches here touch: `QuestionEngine.jsx` (LOADING-THE-TOOL), `submitAndFinish.test.mjs` (ONE-SUBMIT) and `TexasStandardsDashboard.jsx` (CCMR-COUNTS). All three apply, and their tests pass.

## SAVE-CONTACT-ONCE, second cut: my change is in (24 December)

**Covers.** Branch `claude/lane-polish-top-twenty` at `1adf15b2e`, `first-hour/save-contact-once.patch`, sha256 `e0ddd0c62c34f58f935eb2b82d3374864cd3f426dc05b20eb42731f8af330a24`. Base main `96734c77e0d3`. My tree is the lane's, `cfe4e892f3ca`; ledger clean.

**Verdict: CONFIRMED, take it**, once the lane's platform suite and CI's browser jobs are in. It replaces `76b731996c83`.

- **Read as a difference:** the code differs by my three lines and a comment. The new test holds the case I found, and one more: the first answer does not let the second contact be saved again.
- **My own case again:** right. Three presses for one contact still save one.
- **Broken on purpose:** no guard, the first cut's guard, the first answer letting go of the second, and a guard never let go. Each red.
- **In the browser,** classic view, 1366 by 768, my sealed rig, no real host tried: a double click on Save contact leaves one contact. **First load:** no file's content changes.

**Not run by me:** the whole platform suite, CI's browser jobs, and the form in a browser with the connection cut.

## Two double clicks on main: the support cards, and "Save contact" (24 December)

**Covers.** Branch `claude/lane-polish-top-twenty` at `11b6d4d66`, base main `96734c77e0d3`.

1. `first-hour/support-cards-one-press.patch`, sha256 `f280d896f38185b9cd26dbc2bd39b7a3d13daf79c395f7d2752d4922bce3cad9`, on top of MARK-CONTACTED-ONCE `3ca14b47114b`. My tree is the lane's, `2c4e72a989a2`.
2. `first-hour/save-contact-once.patch`, sha256 `76b731996c833f5a2e9138e5ade74de2fe76c5e2e6eff94a7a7a703ac643263b`. My tree is the lane's, `10b9b3772c53`.

**Verdicts. 1: TAKE. 2: TAKE WITH CHANGES**, one. Both also wait for the lane's platform suite and CI's browser jobs. Neither brings a new word.

### 1. The support cards

- **What is enforced with the patch:** one press is for one student. Each saves one record, for one student: all seven buttons on classic Home, five in the new view, where the made-up school lists nobody under Watch Practice.
- **Does the note form save what main saves?** Yes. The shorter code hands over the note untrimmed, and the store trims it before it cuts it to length, as before. The checks it drops are ones the button already makes: it cannot be pressed with no student or an empty note.
- **Does "Save group"?** Yes: the same record for each student.
- **Can the guard stop a click that should count?** Only the second of two quick clicks in one place, as with Mark contacted. Nothing is saved then, and the row stays in sight. Enter and Space count no clicks. Opening a fold, choosing from a list and marking words in the note box are the browser's own doing, and the guard does not touch them.
- **Broken on purpose:** five faults, each red. **First load:** 0 bytes on all three pages.
- **Ledger:** clean on MARK-CONTACTED-ONCE, red against main with both at once. Two pull requests, one after the other.

### 2. "Save contact"

A double click on main saves the contact twice; the patch stops that, and as cut it also stopped a contact it should save. One matter in what is saved with a family's contact: detail with the owner.

**The change,** in `src/components/teacher/ParentContactCenter.jsx`: refuse only the *same* contact while it is on its way.

I tried it: the lane's three tests pass, the case above comes out right, and the lane's driver finds one contact after a double click.

**Broken on purpose:** the guard taken out, and the lock never let go; both red. 290 platform tests near the two patches pass. All browser runs: 1366 by 768, my sealed rig, no real host tried.

**Not run by me:** the whole platform suite, CI's browser jobs, and "Save contact" in a browser with the connection cut.

## REVIEW-ASKS-FIRST and the approved ten, cut again after #928 (24 December)

**Covers.** Branch `claude/lane-polish-fixes-assignments-library` at `cdff7b231`, base main `96734c77e0d3`. REVIEW-ASKS-FIRST, sha256 `a156648b6d4473e12af687555a20c3d25667be5cd5783e150793bee2eb0107d4`; APPROVED-TEN-TOGETHER, `8580a06b29d2d29ae7c6ceb4dce2d711c66440ba288d323edb5735b33ee38e82`. My trees are the lane's: `4a443d2ea58a`, `8993e3e06992`, and `938ac7064a99` with PACING-THREE-PHRASES on the ten. Ledger clean on all three.

**Verdict: CONFIRMED, take each**, once the lane's platform suite and CI's browser jobs are in.

- **What differs from the cuts I confirmed:** the four moved boxes (title, due, late due, release) now carry #928's mark for a wrong box, word for word as main has them, and two ledger records have new keys. Nothing else, in either file. What is taken out in one place is put back in the other unchanged.
- **#928's own browser check still holds with the boxes moved.** All 24 of its cases pass on the ten, in my sealed rig, no real host tried. With the title's mark taken out, its case for the wrong box goes red.
- The patches' own tests with the ledger's: 43 and 96 pass; 99 with PACING-THREE-PHRASES.

#954 comes next. The lane expects to join three ledger records again then, and no code; that cut comes back here.

**Not run by me:** the whole platform suite, first load on this main, and CI's other browser jobs.

## Main moved to `96734c77e0d3` (24 December)

**Covers.** Main `96734c77e0d321606b80371dcf2bb1457fea74e2`, tree `445bad634391`, with #928. I tried each patch I have said TAKE to: applied from scratch, the ledger, the ledger's test and the patch's own tests. Nothing else was run there. Its CI was not green yet at the lead's word of 09:42 UTC.

**Need a new cut:**

- **REVIEW-ASKS-FIRST `213087a69938`, and so APPROVED-TEN-TOGETHER `f0f5f3fb4e6b`.** One block of `LessonPreflightModal.jsx`, near line 1439, which #928 also changed.
- **Row 10, gradebook-keeps-its-lesson `e97be90828d1`.** The code applies; one ledger record clashes, `gradebookTabView.jsx.json`.

**Apply with the same hash, ledger clean, their tests pass:**

| Patch | Tree |
| --- | --- |
| COMBINED-APPROVED-NINE; with row 491; with all four | `6c12980d235e`; `e4f231803aeb`; `dd880a706a10` |
| STORED-RECORDS-FIT | `9ebd858509e6` |
| Q253; CCMR-COUNTS; the two QUESTION-BENCH | `1d52458d83f7`; `ae28c129671a`; `e70d326586fc` |
| STAAR-TASK-CARD; ANSWER-BOX; ONE-SUBMIT | `350570631ff3`; `9024cf6b5137`; `e097baa13e53` |
| TEST-SCRATCHPAD and LOADING-THE-TOOL | `d569b975643a`; `602426b40eec` |
| HONORS-MIX; RECEIVED-COUNTS; CASE-REVIEW | `225035c81a03`; `a3d4de1cf35e`; `9b6e3cb50fd6` |
| REVIEW-TITLE-ONCE; ASSIGNMENT-MENU-FITS; EDITOR-TWO; PACING-THREE-PHRASES | `9964ad455940`; `0056b868df3c`; `833c1b3a4ec3`; `3c2596b13300` |
| No count for a student not counted; WEEKLY-PATH-NO-EMPTY-CHOICE; its form after row 437 | `32fb7c7f83f8`; `8345c323da34`; `b9023a341cb2` |
| MARK-CONTACTED-ONCE; row 6 on it | `213fff3239b3`; `de51f15f4d94` (its ledger is clean on MARK-CONTACTED-ONCE only) |
| The secure Test pair; ASVAB-WATER-LEVEL; the checker on all three | `e8b6d7ef8597`; `b49fe11677d0`; `e3ad6eb6cf8d` |
| SIMILAR-PROBLEM; the regression patch on it | `a87f8093e752`; `480350333f84` |
| The labels patch; LIVE-CHALLENGE-LEVEL on it | `73a7d0bd3152`; `337d2bd24c0c` |
| ASVAB-1, 2, 3, 5 and 6 in order | `bfc93d739438` |
| LETTER-ALONE and its words; the exam sentence; REPORT-SAVED-PATH-SETTINGS; the repair pair with its record | `fe30277d2d3f`; `6ea44fbb0d12`; `54c21fd26604`; `4563f62c9a3e` |

PATH-B stays held, and was not tried.

## A double click on "Mark contacted", and row 6's fourth cut (24 December)

**Covers.** Branch `claude/lane-polish-top-twenty` at `287fe5b3c`, base main `df50a21a8c9c`.

1. `first-hour/mark-contacted-once.patch`, sha256 `3ca14b47114b42ec4c3ef4b4b85f926f5cf010a2d4dc2ae09ea2c77ed8d1e64a`. My tree is the lane's, `085ef92ff7f4`.
2. `first-hour/take-off-the-follow-up-list.patch`, on top of 1, sha256 `fb8a449a61f5390d621fc7ea9b89cf56c07ea3f763ec98bc0f020e8381312605`. My tree is the lane's, `c04b5e34bff7`.

**Verdicts. 1: TAKE. 2: CONFIRMED, take it**, once the owner says yes to the button. It replaces `cfeab1826ad4`, which I had confirmed. Both wait for the lane's platform suite and CI's browser jobs.

**What I missed.** I had confirmed the third cut without trying a double click with more than one student listed. Audit three did. What is enforced with these two: one press is for one student.

**Seen in a browser,** three students listed, both teacher views, 1366 by 768, my sealed rig, no real host tried:

| | With 1 | With 1 and 2 |
| --- | --- | --- |
| Double click on Mark contacted | one | one |
| Double click on Take off this list | no such button | one |
| Then one click; then Enter | one each | one each |

**What the first one costs.** The browser counts clicks by time and place, not by button. A second press in the same spot, faster than a double click, is ignored. That student stays on the list, where it can be seen, which is the safe way round. The other line it changes had the same answer on both its sides: nothing moves.

**The fourth cut, read as a difference.** Beside the double click, only follow-ups the teacher confirmed now count as presses. So a contact made nine days ago no longer hides the button. My 14 days and my test are in.

**Broken on purpose:** seven faults across the two, each red. 503 platform tests nearby pass.

**How they must land: one after the other.** With `--base` on patch 1 the ledger of patch 2 is clean. With both on main at once it is **red**: the block that patch 1 changes is moved by patch 2, so its record no longer fits. Two pull requests, the second after the first has merged, or one with a joining record that is read first.

**First load by content:** patch 1, 0 bytes everywhere. With both, teacher home is 14 bytes smaller and the rest unchanged.

**Not run by me:** the whole platform suite, CI's browser jobs, and `contact-closes-its-follow-up.patch`, which I was not sent.

## The lesson-import budget check that goes red by itself: a ruling (24 December)

**Covers.** `tests/integration/lessonImport/lessonImport.test.mjs`, line 63, on main `df50a21a8c9c` and with the four patches of the ruling on the secure Test check below, tree `8414ae023d92`. The runs are the lane's (`claude/lane-polish-fixes-question-screen`), by its message of 09:30 UTC; I did not repeat them.

**Ruling: the red is main's own and not a fault of the four patches.**

- **The counts.** Six runs a side, in turn. Main alone: 1 red; 3 were let through, and all 17 refusals were the emulator's "Transaction lock timeout". With the four: 0 red; 7 let through and 13 refused as the budget being used up, every time.
- **The code.** The four change only files under `src/`. This test reads none of them. Each request reserves its place in one transaction, with the library's default number of tries. Twenty at once on one record can wait too long and give up.
- **It fails on the safe side.** In both reds too few were let through, so no budget was passed.
- **Not proved:** the first red (6 of 7, on `e073e44cb816`) did not print its reasons. That it had the same cause is a fair guess, no more.

**What still stands.** The check stays as it is: no number moved, no request taken out. CI's own job on the merge must be green. If it goes red there, read how many were let through before running it again: more than seven is a real fault and comes to me and the lead at once.

**For whoever owns the check.** To print the refusal reasons before the count is compared would make the next red explain itself, and loosens nothing.

## Row 6, third cut: both changes are in (24 December)

**Covers.** Branch `claude/lane-polish-top-twenty` at `19d91b422`, `first-hour/take-off-the-follow-up-list.patch`, sha256 `cfeab1826ad4cb8bb56c5d4c7bfa9904b65fe9364ee589bf591a03f19eb14feb`. Base main `df50a21a8c9c`. My tree is the lane's, `940e2613e97f`; with row 10 `4de2735d4bee`. Ledger clean on both.

**Verdict: CONFIRMED, take it**, once the owner says yes and CI's browser jobs are in. It replaces `a313aa46e030`.

- **Read as a difference from that cut.** The code differs only by change 1, as I wrote it. The tests gain change 2. One old line in them now gives the incident together with a press, which is the case that can happen; it is no weaker.
- **The cases run again:** a mistaken press today no longer closes the one of 20 days ago, which stays owed, and a contact or a note of 60 days ago no longer hides the button.
- **Broken on purpose:** the 14 days taken out, the student taken out, the day not passed to the rows. Each red.
- **On the screen,** both teacher views, 1366 by 768, my sealed rig: the lane's driver, all lines ok.
- **The question for the owner** now holds the offline sentence as well.

**Not run by me:** the whole platform suite, first load on this cut, and CI's browser jobs.

## Row 10: the Gradebook keeps the lesson (24 December)

**Covers.** Branch `claude/lane-polish-top-twenty` at `4d58ac084`, `first-hour/gradebook-keeps-its-lesson.patch`, sha256 `e97be90828d13467bdc4139e2157b4dff38e6eaa2add2288fc7d697cc6f8332c`. Base main `df50a21a8c9c`. My tree is the lane's, `0b1416bf4f53`. Ledger clean.

**Verdict: TAKE**, once the owner says yes and CI's browser jobs are in.

**The question should say one thing more.** The patch is named for "the lesson a teacher chose", but it also keeps a lesson the Gradebook picked by itself. A teacher who looks in the morning, chooses nothing, and comes back in the afternoon without loading the page again finds the morning's lesson; today they would find the one due next. In plain words: *"When a teacher comes back to the Gradebook, may it stay on the lesson that class was last on, even one the Gradebook picked itself, until the page is loaded again?"* If the owner wants only a chosen lesson kept, the patch must change.

**Can a kept lesson show under another class?** No. It is kept by class id, and opened only if it is in that class's own list at that moment.

**After a class changes teacher?** Signing out does not empty the memory. A second person signing in on the same open page, with the same class, could start on the lesson the first was on. It is one of that class's own lessons, and only its id is kept: no name, grade or answer. I do not ask for a change.

**On the screen,** both teacher views, 1366 by 768, my sealed rig, no real host tried: the lane's driver, all lines ok (Students and back, Export grades and back, another class on the way).

**Broken on purpose.** Its tests catch one memory for all classes, a lesson no longer the class's, and one opened over a student. They do not catch the screen's wiring: the answer thrown away, or asked for only once. The lane's browser driver covers coming back, but CI does not run it. Worth saying at the merge; I ask for no new cut.

**First load:** nothing changes. **Not run by me:** the whole platform suite and CI's browser jobs.

## Row 6: a parent follow-up pressed by mistake can be taken back (24 December)

**Covers.** Branch `claude/lane-polish-top-twenty` at `4d58ac084`, `first-hour/take-off-the-follow-up-list.patch` (second cut), sha256 `a313aa46e03074492973fa6743a983be3ab1bcd47688f95b2c256f19a8283307`. Base main `df50a21a8c9c`. My tree is the lane's, `c8f3c509aa2d`; with row 10, in either order, `590aac5778a0`. Ledger clean.

**Verdict: TAKE WITH CHANGES**, two; then the owner's yes and CI's browser jobs.

**The fault.** The list counts the last 14 days. The button answers *every* press on that student in the page's history, however old. I drew the real rows with made-up events:

| The student's history | Closed by one click, as cut | With change 1 |
| --- | --- | --- |
| One press today | today's | today's |
| A press 20 days ago, still owed, and one by mistake today | **both** | today's; the older one stays owed |
| A press 5 days ago and one today | both | both: both are why the student is on the list |
| Contacted 60 days ago, and one press today | no button at all | today's |

In the second row the older follow-up leaves the Action Center and Families, and nothing on the card said it was there.

**Change 1.** In `src/components/teacher/ParentFollowUpRows.jsx`, take a `nowValue` prop, and end the filter in `pressesOf` with `&& nowValue - Date.parse(event.createdAt) <= 14 * 86400000`, the list's own window. In `src/components/teacher/StudentSupportDashboard.jsx`, pass `nowValue={nowValue}` to `<ParentFollowUpRows`. In `tests/platform/parentFollowUpUndo.test.mjs`, the test that runs the helpers must hand them `nowValue` (`now`) as well; nothing it expects changes.

**Change 2, a test.** Taking `event.studentId === studentId &&` out of `pressesOf` leaves every test green, 611 nearby ones too. That fault would close other students' follow-ups with one click. Add a test: with this student's press today, an older one of 20 days, and another student's press, `pressesOf` gives today's only. I tried both changes: 7 pass; each half taken out, red.

**What else I read.**

- **Who reads the new record.** Its kind `resolved` closes what it names, in the Action Center, Home and Families, and nothing else. The server's hold on TEAMS grades reads the kind too, but matches only integrity reviews by id. Watch Practice asks for the stage `resolved` as well, so it is not ended. The press stays in the history.
- **What it cannot close:** an integrity incident, a note, a day the teacher confirmed. Only the Live tile writes a follow-up with the source `liveMonitor`.
- **Rules:** the record carries the page's class, as Mark contacted does. No rule, index or server function changes.

**On the screen,** both teacher views, 1366 by 768, my sealed rig, no real host tried: the lane's own driver, all lines ok. The button stands beside Mark contacted; after it, the list, the Action Center and Families are clear of the student.

**First load** (with row 10): teacher home 8 bytes smaller, the others unchanged.

**For the owner, beside the lane's question:** the rows now load on demand. If the device is offline before they have loaded, the card says "This device is offline. The list shows when it is back online." Those words are new on this card.

**Not run by me:** the whole platform suite and CI's browser jobs.

## The secure Test check that goes red by itself: a ruling (24 December)

**Covers.** `tests/browser/newStudentViewSecureTest.mjs` on main `df50a21a8c9c`, and with the four patches on it: COMBINED-APPROVED-NINE `63685c42bde3`, row 491, FUNCTION-CARDS `79fd49b388d3` and the joining record `614efdaff001`. My tree with the four is the lane's, `8414ae023d92`. The runs are the lane's (branch `claude/lane-polish-fixes-question-screen` at `62c1f4b02`, rig `c37cab0f2`); I did not repeat them.

**Ruling: the red is main's own and is not a fault of the four patches.**

- **The counts.** Six runs a side, in turn: 3 of 6 red on main alone, 3 of 6 with the four, and the same two kinds of check. By single checks it is 9 against 15. That is too few runs to rule out a small difference.
- **The code.** I read the list of files the four change. None records an integrity event, handles Back, or saves an answer. Two are style sheets that also come with a question on a Test, and what they change is colour and a graph's height. So "none touches the secure Test's screen" is a little too strong, but nothing in them can add an event or a message.
- **CI.** The same check passed in main's own CI run 51521541943.

**What still stands.** The check stays as it is: not skipped, not loosened, no retry added to it. CI's own job on the merge must be green. If it goes red there, the failed checks are read before it is run again; anything but these two kinds is new and comes back to me.

**For whoever owns the check.** The lane names two races. The "still open" message after Back is in the code as it says. The off-by-one event count is its guess, not proved: it needs the kinds of event printed, not only their number.

## The approved ten in one file (24 December)

**Covers.** Branch `claude/lane-polish-fixes-assignments-library` at `2c0731d42`, APPROVED-TEN-TOGETHER, sha256 `f0f5f3fb4e6ba2f86f9d2b85f6b434169116320f9e6db1e6fd9fcd9d36c29b4f`. Base main `df50a21a8c9c`. My tree is the lane's, `f3a60ee99bc3`; ledger clean; its tests with the ledger's, 96 pass.

**Verdict: CONFIRMED, take it**, once the lane's platform suite and CI's browser jobs are in.

- **It is the eleven without row 156, and nothing else.** Set line by line against APPROVED-ELEVEN-TOGETHER `40cd9ac99504`, ledger records aside, the one difference is PACING-PLAIN-WORDS taken out: its note, its screen and its test. Twenty commits.
- **First load by content,** student home and teacher home: 4 bytes smaller packed, one file changed. Sign-in: nothing changes.
- **A correction of mine on row 547.** I wrote that no page mentions the tool label or the box that asks before Remove. **That was wrong.** The long list the eight-groups page links to names both, in the row's own words. The yes covers them, and all ten are covered.

## Row 156 cut down to the owner's three phrases (24 December)

**Covers.** Branch `claude/lane-polish-fixes-assignments-library` at `2c0731d42`, PACING-THREE-PHRASES, sha256 `2bce981074278025fadd9556832eecb5bae4fea33cae4f0d58f2a504e339199c`. Base main `df50a21a8c9c`. My trees are the lane's: `cfccccbae4ac` alone, `349dc550abc1` on APPROVED-TEN-TOGETHER. Ledger clean.

**Verdict: TAKE**, once the lane's platform suite and CI's browser jobs are in. It is to be used in place of PACING-PLAIN-WORDS `dcaa79376df0`.

**No further than the page?** Right. The page gives "Parts in the course", "How far ahead, in parts" and "Your own numbers are saved, but not in use." Those three are the only new words. Beside them it takes one sentence away: "Students still route autonomously…; this class position only changes the timing window", and only for a class with its own numbers while the calendar is in use. Left there it would contradict the new line above it, so I count it as part of the third phrase. None of the longer cut's other new sentences is in it.

**On the screen,** Curriculum pacing in both teacher views (classic: Pacing in the menu; new: Plan, then Pacing), 1366 by 768, my sealed rig, no real host tried. Nothing saved: the two new names, and "Automatic pacing is active" as before. After typing a number: "Your own numbers are saved, but not in use.", with Return to automatic beside it. Main says there "Manual pacing override is active."

**Is it true?** Yes. My earlier sweep found the numbers change no timing while the calendar is in use. With no calendar in use, main's words stay; the test holds both.

**Broken on purpose:** seven faults of mine, all red. **First load:** no file's content changes. **Known and left:** the rest of the page still says "window", as the owner's page allows.

**Not run by me:** the whole platform suite, and CI's browser jobs.

## LIVE-CHALLENGE-LEVEL-NOT-ASKED, its note put right (24 December)

**Covers.** Branch `claude/lane-answer-checker-survey` at `51df57035`, sha256 `a5fe6f5cbc20666db5ee5a2d5a8599fadedf8702613938dbbebcfe66a2038679`. Base main `df50a21a8c9c`, then the labels patch `d62fd23b6659`. My tree is the lane's, `9473ba41d603`; ledger clean; its tests with the ledger's, 45 pass.

**Verdict: CONFIRMED.** Only one bullet of the note differs from `09f6da0e96bd`. It now says that the server mixes the order inside a box, and that this patch does not change it. That is right, and it was the paragraph I asked for. The owner's yes, and no round open at the deploy, still stand.

## The whole-bank checker, cut again after the water level (24 December)

**Covers.** WHOLE-BANK-CHECKER-AFTER-WATER-LEVEL, sha256 `beb6662cdcddf3eca62ed4433881b2b8de917c9168114592f0da2c56ac7d15e2`. Base main `df50a21a8c9c`, then ASVAB-WATER-LEVEL `44d725914052`, FACTORED-FORM-ACCEPTED `ddd534692132` and SECURE-TEST-FACTOR-BOX-KEY `619a18daa34b`. My trees are the lane's: `094504a6c268` before it, `409a7d90bcb3` with it. Ledger clean.

**Verdict: CONFIRMED, take it**, after those three. It replaces `b318da299906`, which was not to land.

- **One line differs from that cut:** the recorded answer of `mm_asvab_mk_7_3A_balance_after_weekly_falls`. I worked the new question myself: 25 above, falling 5 a week for 9 weeks, is 25 − 45 = **−20**, the answer recorded.
- **The full check** ends at 0: 9 known faults, 0 new. The tests the four patches add or change, with the ledger's: 96 pass, 0 fail.
- **Put the old record back,** and the check names that one question and asks for its answer to be read.
- **With the patches that wait:** the labels patch or ASVAB-1 put under it leaves the check clean, with nothing to record again. I did not try ASVAB-2, 3, 5 and 6 or the regression patch under it.
- Nothing under `src/` or `functions/` changes. **Not run by me:** the whole platform suite.

## A teacher sees no weekly count for a student the server does not count (24 December)

**Covers.** Branch `claude/lane-goal-setting-build`, TEACHER-SEES-NO-COUNT-FOR-A-STUDENT-NOT-COUNTED, sha256 `679743dd05403eac3d4eeef7d62699c672b4f71184ecdc935714d8f46b124dec`. Base main `df50a21a8c9c`. My tree is the lane's, `39de20d5244a`; ledger clean.

**Verdict: TAKE**, once the owner says yes (a visible change with no switch) and CI's browser jobs are in.

**The question for the owner.** When a teacher opens the My Math Path of a student whose account is turned off, the page says "0 of 4 sessions complete, grade so far 0", though the server does not count that student at all. May that box be left out for them? Nothing else changes, and no words are new.

**The server does what the patch relies on.** I read `getTeacherWeeklyPathCompletions`: every student of the class whose account is not disabled gets a list, empty or not; a disabled one gets no entry. The browser harness's stand-in did not do that. Now it does, so the change to it makes it truer and loosens nothing.

**On the screen, in both teacher views (classic and new), 1366 by 768.** Students, Open on a made-up student, My Math Path, then its Path tab:

| The student | Main | With the patch |
| --- | --- | --- |
| Account on, nothing done | 0 of 4, grade 0 | the same |
| Account off | 0 of 4, grade 0 | **no box, on either tab** |
| The server refuses | no box on the overview; the Path tab offers to try again | the same |

The student detail journey passes at both its sizes, the student's own page included. My sealed rig, CI's text fonts, nothing tried a real host.

**Broken on purpose.** Its tests go red for six of my seven faults: everyone not counted, an empty list taken as not counted, the mark ignored, the tab hidden after a refusal, the box hidden for the student too, the tab not asked. **One stays green:** hiding the week on the Path tab *while the answer loads*. The note says that does not happen, and the code is right, but no test holds it. One more line would. I do not ask for a new cut for it.

**First load:** no file's content changes, for sign-in, student home or teacher home.

**Not run by me:** the whole platform suite, and CI's other browser jobs. The stand-in is shared by every teacher journey, so those jobs matter here.

## The approved eleven in one file, and the editor's two (24 December)

**Covers.** Branch `claude/lane-polish-fixes-assignments-library`. APPROVED-ELEVEN-TOGETHER, sha256 `40cd9ac99504177646eb3e73937cf2ab9fa44a5f4228fc3f1df1392392e9b5af`; EDITOR-TWO-TOGETHER, `bdf9e138bb0cda50fbb4201a706dba67c9c4ee143b7dec7b295208d7376f9da0`. Base main `df50a21a8c9c`. My trees are the lane's: `dc143f858bb9` for the eleven, `ede7a930f06d` for the editor's two alone.

**Verdict: CONFIRMED, take each**, once the lane's platform suite, first load and CI's browser jobs on `dc143f858bb9` are in.

**Is it exactly the eleven?** Yes. Leaving the ledger's records out, its 1,049 added and removed lines are those of the eleven single files, the same and in the same order. No other patch is in it, and row 53 is not. Eight of the eleven are verdicts on this page. Three are audit three's: EXIT-TICKET-TIMING-ENDS `06b166a78146`, HELD-EDITOR-SHOWS-THE-QUESTION `8a0f0d0d5e36` and HELD-EDITOR-COUNTS-QUESTIONS `68511efb5e64`. For those I checked the file, not the reading.

**The ten trees**, each rebuilt from main: `8525c5f152ff`, `858a6762615e`, `1d369b1c8741`, `ac00cc4b8d1f`, `fc799daa8d0a`, `bee5192d35f0`, `eb595ddaece3`, `b1c0342f7af2`, `5a70a9ae3d7a`, `dc143f858bb9`. All are the lane's. At each the ledger is clean and its test passes 14 of 14. On the whole, 1,515 platform tests near the changed files pass. No server, rules or index file changes.

**EDITOR-TWO** is the first four commits of EDITOR-THREE-TOGETHER `c5e46b44e995`, unchanged: rows 547 and 342.

**Against the pages the owner said yes to.** Ten of the eleven are covered (I first wrote nine; see row 547). Four were shown there from an older cut that behaves the same. The two I questioned:

- **Row 547.** The page speaks of "the review before assigning" showing `Solve {{equation}}`. The change is in the **question editor** (a later question does name the editor). It also renames the tool label there, for example "stepAlgebra" to "Step-by-step algebra workspace", and changes the words of the box that asks before a question is removed. ~~No page mentions those two.~~ **Corrected the same day:** the long list the page links to names both, so the yes covers them.
- **Row 156.** The page quotes three phrases. The patch rewords more of the Curriculum Pacing page, in the same spirit. Its new lines say that the part a teacher chooses changes the timing of students' work. Today it does not, because a student's app never reads that choice (see my correction on Curriculum Pacing). Main's words claim the same, so this is no worse, but it is now said more plainly.

**Clashes, as the lane says:** #928 with REVIEW-ASKS-FIRST in `LessonPreflightModal.jsx`; #954 in three ledger records only.

**Not run by me:** the whole platform suite, first load and the browser jobs on this tree. They are the lane's.

## The survey lane's three cuts on `df50a21a8c9c`: TAKE, each once the owner says yes

**Covers:** `claude/lane-answer-checker-survey` at `0f1c50201`, base main `df50a21a8c9c`. All trees rebuilt here and the same as the lane's; ledger 0; `switchLedger.test.mjs` passes on each.

| Patch | sha256 | Tree |
| --- | --- | --- |
| PATH-BANK-REGRESSION-TOLERANCE, on SIMILAR-PROBLEM (`0e02b5f95318`) | `050909196caec9ed4d009f9717abe2a74fb284b744098901fa075a19917fad2a` | `8ffd5f404fad` |
| PATH-BANK-DOMAIN-RANGE-LABELS, alone | `d62fd23b6659e27049e2db869c1689e71d5968266b7c3c04e168cce7b6a05e34` | `955b4156e917` |
| LIVE-CHALLENGE-LEVEL-NOT-ASKED, on the labels | `09f6da0e96bdeecfe8e842cb9bd7b55a6c76f58e03beaed388625c139d562423` | `37590522ec8f` |

The first and second both write the release identity, so whichever lands second is cut again.

### The regression settings

The three settings on the four families are the same lines as in the cut I took. #959 reworded the questions, so I measured again, with my own line fit and the server's marker:

| 556 versions of the five places changed or already set | Before | After |
| --- | --- | --- |
| The right line, exact or rounded to 2 or 3 places | all right | **all right** |
| Rounded to 1 place, the seven-point version, 96 versions | wrong | wrong, as today: main already sets this one |
| Rounded to 1 place, the others, 460 versions | right | **right** |
| A line through the first and last points only | 456 marked right | **0** |
| One point left out | 1,348 of 2,204 marked right | **0** |

1,008 nearby tests, 0 fail.

**Put right in its note, when it is next cut:** the paragraph that begins "So it also closes a gap". It says 95 worked examples stated a number "the question accepted". That was counted with My Math Path's marker, and My Math Path shows no worked examples. The marker used where they show accepts none, before or after.

### The two labels

"Reasonable domain" and "Reasonable range" become "Reasonable domain of t" and "Reasonable range of V", in one version of one question. I built the keypad for all its boxes before and after: those two offered x and y only, and now offer t and V as well. No other box changes. The prompt, the answer and the marking are the same.

### Live Challenge asks for no level

I had not read an earlier cut, so I read this one whole.

**What it does.** Every round has always given a family's easiest version. Now the round's own seed picks among the versions. I drew the whole bank both ways:

| Looked for | Found |
| --- | --- |
| Draws that change where a level is named, as My Math Path, Tests, the retest and Corrections always do | 0 |
| Exam simulation draws that change | 0 of 6,528 |
| Families without versions, drawn differently | 0 |
| Rounds given a version a student could not answer | 0 of 7,812 |
| Second Chance rounds that come back as another kind of version | 0 of 1,692 |
| Easier families that can now give a DOK 3 question | 52, as its note says |

**A Test question in a game: I looked hardest here, as asked.** All four places still read through main's guard, and the new draw takes what the guard returns. The 13 emulator tests of the guard pass; with the guard taken out, 3 go red. One thing neither main nor this patch looks at: the guard reads the question, not each version inside it. No version in any bank names a role of its own, so nothing gets past today.

**Also run:** 60 emulator tests of Live Challenge, 0 fail; 3,656 nearby tests, 0 fail; the 17 plain checks. My own faults, each red: a graded answer that forgets the original round; versions that cannot be answered let in; "no level" read as level 0 again.

**One existing test is edited,** `pathBankSeed.test.mjs`. With main's own copy, 20 of its 21 tests pass and one is red, at that place. The question is right and the old lines read the wrong list of options. Every assertion stays, so it is as strict as before.

**Put right in its note:** it says the server never shuffles a box's own options. Main has done so since 23 December: the right option moves in 277 of the 313 such boxes in the two Algebra banks.

**For the owner, with the yes:** rounds will vary in difficulty, and a teacher who picked short rounds can meet a DOK 3 question, given at least 90 seconds.

**At the deploy:** a round open at that moment could be marked against another version. Its note gives the operator a read-only check to run first. That step must not be skipped.

**Not run here, for all three:** the whole platform suite on these trees, all emulator suites, CI's browser jobs, first load.

## Main is `df50a21a8c9c`: what applies, the joined suite, and the checker lane's cuts

### What applies

Same sha256, ledger 0, `switchLedger.test.mjs` and each patch's own tests green.

| Patch | Tree |
| --- | --- |
| COMBINED-APPROVED-NINE; with row 491, FUNCTION-CARDS and the joining record | `99b39e1bc7ae`; `8414ae023d92` |
| STORED-RECORDS-FIT; TEST-SCRATCHPAD | `621eb2d3bce7`; `326d85482d8f` |
| WEEKLY-PATH-SETTINGS; NO-EMPTY-CHOICE-after-437 on it; NO-EMPTY-CHOICE alone; Q253 | `a8bd2571b8a4`; `156bffbaa2ac`; `6f71c1f1f151`; `2eeb0d5f1998` |
| CCMR-COUNTS; both QUESTION-BENCH; HONORS-MIX | `bbde378ca367`; `ab5272e61bb5`; `c2a9fb047aed` |
| RECEIVED-COUNTS; CASE-REVIEW | `3f34c1818fbd`; `c2f284b8a126` |
| REVIEW-ASKS-FIRST; REVIEW-TITLE-ONCE; ASSIGNMENT-MENU-FITS | `896b5ae4ee07`; `16694eb39cb1`; `8525c5f152ff` |
| LOADING-THE-TOOL; STAAR-TASK-CARD-PINNED | `fcc9f445656e`; `eb2ba5f9b851` |
| LETTER-ALONE with its words; SIMILAR-PROBLEM | `74e3592c45f1`; `0e02b5f95318` |
| The exam sentence; REPORT-SAVED-PATH-SETTINGS; the repair pair with its record | `042291c49138`; `e1a539bd5d93`; `726621042e25` |
| SECURE-TEST-FACTORED-FORM with FACTOR-BOX-KEY.after-959, **now the form to use** | `9cba4b091c54` |

**Cut again, ledger records only, CONFIRMED:** ANSWER-BOX-EMPTY-UNDER-EXAMPLE `5fcf3a5b0d97…`, tree `91a08cc06d48`; ONE-SUBMIT-IN-WORK-VIEW `b281bc2fe977…`, tree `412865fd9325`. Every line outside the records is the same as in the cuts read before. `fab13362e842…` and `f74d7552c546…` are void.

**The whole platform suite on 25 patch files joined on this main** (tree `d44b42f75f1d`): 23,019 tests, 23,017 pass, 0 fail. The 2 skipped are main's own, a callable that needs the emulator. Left out, because they meet each other in one shared browser file when laid by this method: the nine, row 491, FUNCTION-CARDS and STAAR-TASK-CARD-PINNED. Each of those applies in its own order.

### The four ASVAB re-cuts: CONFIRMED

In order on ASVAB-1 (tree `6c8878391c4a`): `87a79758495e`, `2627287a75ce`, `45a2e9d50036`, `7d7633feacb3`, all the lane's. Ledger 0 after each. Against the cuts I took, every line of the questions, scripts and tests is the same; the ledger rows and one sentence of each note differ. 800 tests that name the ASVAB pass on all of them together.

### ASVAB-WATER-LEVEL: TAKE, once the owner says yes

**Covers:** `claude/lane-whole-bank-checker` at `48579309b`, sha256 `44d725914052a24215f33db66af1bbb3c765b0c8b3611e451eef5c80f423a2a8`, alone on main; my tree `9ebb7a6fb715` is the lane's. Ledger 0.

The question offered the same number with and without a minus sign and never said which way was negative. It now ends: "Where is it now, in cm, if below the mark counts as negative?" Two of the wrong options change.

I worked 5,412 different versions from the words a student reads, and the server's own marker pressed every option:

| Looked for | Found |
| --- | --- |
| Versions where not exactly one option is right, or it is not the level described | 0 |
| Two options the same | 0 |
| An option that is another with its sign changed | 0 |
| Where the right answer stands on screen, first to fourth | 1,408; 1,363; 1,313; 1,328 |
| Its place from least to greatest | 1,985; 2,004; 1,423; never the greatest |

The greatest option is always the one that adds in place of taking away, as before. 802 tests that name the ASVAB pass.

### WHOLE-BANK-CHECKER-AFTER-959: CONFIRMED, not to land yet

**Covers:** the same branch at `00b037b8c`, sha256 `b318da299906ec4be43612ed5733408857f594ce7d4f20f4db97de3e842bfe69`, on the two secure-test patches; my tree `99c05355751f` is the lane's.

- **Only the answer record and the known-faults list differ** from the cut I took. 814 of 3,617 entries change, none is added or lost. The known list goes from 148 to 9, and nothing was added to it.
- **I ran the whole check:** one new fault, the water-level question, and no answer left unread. The 139 lines taken off are gone from the bank, or the check would name them.
- **I read 48 of the 814 against the lane, picked at random.** All 48 are right. Two of them rest on a table my printout did not show.
- **Its own test is red on the water-level question, on purpose.** So it lands after ASVAB-WATER-LEVEL, with that one answer recorded again; I will read that cut.

## The worked-example patch `088595b2b55e…`: DO NOT TAKE

**Covers:** `claude/lane-answer-checker-survey`, sha256 `088595b2b55e8341c8dddfa65d09e1604520bafebb8fa87fb1151beba92ef779`, on main `60a4f37aa616`. My trees: `f94ea37b9760` with the patch it stands on, then `d7745bad3d41`. Ledger 0, and `switchLedger.test.mjs` passes. The detail is with the lanes lead and the lane by message.

## SECURE-TEST-FACTOR-BOX-KEY for main with #959: CONFIRMED

**Covers:** `claude/lane-answer-checker-survey`, `slice-patches/SECURE-TEST-FACTOR-BOX-KEY.after-959.patch`, sha256 `619a18daa34b6c5bdb8dc1a159d4c050ac4fd81ba1dfef1060f20a301752355f`. Base: main `60a4f37aa616` merged with #959 at `3c68e39ae129` (`67f73b11bd49`), then SECURE-TEST-FACTORED-FORM-ACCEPTED `ddd534692132…` (`907b3b3fa7d9`), then this: `7f2f14ba27da`. All are the lane's trees. **Use it only with #959 under it;** without #959 the first form `98497a891cb6…` stands.

**What differs from the first form:** one test file and one paragraph of the note. The secure Test's questions, the scripts that make them and the ledger rows are the same.

**Ledger:** 0 for the pair from main with #959, and from main. Measured against its partner alone it exits 1, because the pair change the same file and the row is counted from the pair's base. So the two go in one pull request.

### The two changed expectations

I put each old value back by itself. Each is red at that one place, with the other two tests of the file green.

| The check | Was | Now | Why it is right |
| --- | --- | --- | --- |
| How many choice boxes the Grade 8 bank holds | 96 | 99, still exact | I compared the two banks: #959 gives three questions one choice box each (`mm_gen_8_8_2B_reverse-radicand`, `mm_gen_8_8_10A_reverse-translation`, `mm_gen_8_8_11A_trend-predict`). All three are pressed by the test, and each has one right option |
| Boxes beside a tool, which nothing marks | one, named | none | #959 rewrote that question, `mm_A_3C_v2_multi-feature-intercepts`, and its second version no longer asks "what went wrong?" in a box. It asks the student to plot and give the slope |

**The second is stricter.** It used to let one known fault pass by name. Now any choice box beside a tool is red. I put one back, and it was.

**Also run here:** a new Grade 8 box keyed to a label and not to an option, red; 348 nearby tests, 0 fail; the 17 plain checks, exit 0 each.

**Not run here:** the whole suite and CI's browser jobs on this tree. If #959 changes again before it lands, this count must be read again.

## A correction: Curriculum Pacing's skill picks do not reach a student. And row 417's second form: CONFIRMED

### The correction

In the verdict on WEEKLY-PATH-NO-EMPTY-CHOICE I wrote that "what does work is Curriculum Pacing, where a teacher can recommend, prioritise or hide a skill". **That was wrong.** The controls are there and are saved, but a student's app never reads them. The goal-setting lane found it. I had looked at the teacher's screen and at the planner, and not followed the setting to the student.

**Shown on the real screens,** made-up school, main `60a4f37aa616`, 1366 by 768, outside calls blocked and none tried. I hid A2.5A and A2.8A for every class, then opened a student's My Math Path:

| | The student's four weekly sessions |
| --- | --- |
| Nothing hidden | Transformations of exponential and logarithmic graphs; Choosing the right model; Parent functions; Writing systems of equations |
| Both skills hidden, main as it is | **the same four** |
| The same, with the student's app made to read the setting (a trial of mine, thrown away) | Exponential and logarithmic models; Regression models; Parent functions; Writing systems of equations |

The last line shows the hidden skills were stored rightly, so the second line is main's fault and not my test's.

- **Why:** only a teacher's sign-in reads those settings (`src/App.jsx`, `fetchPathSettings`). By the same code, a class's pacing position set by hand does not reach a student either; I did not try that one on a screen.
- **The screen says otherwise.** Curriculum Pacing tells the teacher "what you set here is what they will be offered".
- **So no words should point a teacher there yet.** The patch itself does not, and its sentence stays true: MathMaster picks the sessions.

### The second form

**Covers:** `claude/lane-goal-setting-build`, `slice-patches/weekly-path-settings/WEEKLY-PATH-NO-EMPTY-CHOICE-after-437.patch`, sha256 `cc3e8a2cb0be0e73595c018b82cb02b5ee44e9cb346ce67026497ad044a9759d`. On `60a4f37aa616`, WEEKLY-PATH-SETTINGS-STAY-WITH-THEIR-CLASS `55ed974b8c05…` gives `fc0df94e6c4a`, and this on it `3b41dbabdc31`, both the lane's. Ledger 0 at each step and for the two together.

Its code, test and note are the same, line for line, as `838bdd7160d9…`; only the ledger record is joined. 385 nearby tests pass, `switchLedger.test.mjs` among them. The owner's yes is asked for as before.

## The joining record for the approved three: CONFIRMED. And the ledger test on every patch here

**Covers:** `claude/lane-polish-fixes-question-screen`, `slice-patches/APPROVED-THREE-AS-ONE-LEDGER-RECORDS.patch`, sha256 `614efdaff0014ba86f8f931e33855987228e440e5b76ecd04e511f618fb506ea`. On main `60a4f37aa616`, laid in this order: COMBINED-APPROVED-NINE `63685c42bde3…`, row 491 `4dcb61e2d01b…` (audit three's to judge; I only laid it), FUNCTION-CARDS-IN-THE-LAB `79fd49b388d3…`, then this file. My tree is `3fc0a3cfaaa7`, the lane's. Ledger 0, and `switchLedger.test.mjs` 14 of 14.

It touches one ledger record, that of `FunctionOperationsLab.jsx`: the two entries for the same lines become one that names both notes, and the third stays. Nothing else changes. The suite and browser jobs on this tree are the lane's.

**The ledger test on the rest.** The lead found a re-cut whose record rows were out of order, which the ledger command passes and `tests/platform/switchLedger.test.mjs` does not. I ran that test on `60a4f37aa616` with each patch in the table for that main: 14 of 14 on every one. FUNCTION-CARDS was run only with its joining record.

## Main moved to `60a4f37aa616` (#966, #965): every patch still applies

Same files, same sha256, each ledger 0. **No patch here changes a file that this move changed.** Trees built here; results on `498674247c56` stand, by the lead's rule.

| Patch | Tree |
| --- | --- |
| COMBINED-APPROVED-NINE; FUNCTION-CARDS-IN-THE-LAB on it | `ce96a6b5d8b1`; `6e7c6793d28b` (ledger 0 on the nine; 1 from main until the nine is there, as its lane says) |
| STORED-RECORDS-FIT | `e27a2f99bca8` |
| WEEKLY-PATH-NO-EMPTY-CHOICE; Q253; WEEKLY-PATH-SETTINGS | `d052bde83585`; `e908ce38f31f`; `fc0df94e6c4a` |
| CCMR-COUNTS; both QUESTION-BENCH; HONORS-MIX | `de9f87217d0b`; `9800fad52feb`; `6c5bd5ad6457` |
| RECEIVED-COUNTS; CASE-REVIEW | `d03c3fdaf7cc`; `75afe086bf8e` |
| TEST-SCRATCHPAD; LOADING-THE-TOOL; STAAR-TASK-CARD-PINNED | `e2f7e2948cdc`; `2b0ccad53e68`; `e6c7de1da75e` |
| REVIEW-ASKS-FIRST; REVIEW-TITLE-ONCE; ASSIGNMENT-MENU-FITS | `94154d8b3546`; `b588178e8589`; `079fdf2492fc` |
| ONE-SUBMIT alone; LETTER-ALONE-FINISHES with its words | `a7b501d3ea45`; `fd8f0ee429db` |
| The two secure-test patches; with the checker | `b2e1b95bc671`; `cb5f0c784f51` |
| The regression patch on SIMILAR-PROBLEM; the exam sentence | `3c2da9134022`; `e017be2189d1` |
| REPORT-SAVED-PATH-SETTINGS; the repair pair with its record | `51d033f2652e`; `2230e3c45a91` |

#965 changes how the calculator closes on Escape. Three patches above change screens that draw the calculator: the nine, TEST-SCRATCHPAD and STAAR-TASK-CARD-PINNED. I ran their platform tests again here, with every test that names the calculator: 402, 406 and 402, 0 fail. The browser jobs that open those screens are for their lanes to run again on this main.

PATH-B (held) and ASVAB-1 sit on open pull requests and were not rebuilt here.

## STORED-RECORDS-FIT: TAKE

**Covers:** `claude/lane-whole-bank-checker` at `96bbe3613`, `slice-patches/STORED-RECORDS-FIT.patch`, sha256 `bc9d194df5cf59fdaf0be481dad94ba3560f4e7049181a4980c8d068242dff55`, on main `498674247c56`. My tree is `6fe2ec6d8458`, the lane's. Ledger 0. Three files, all under `tests/`; the app and the functions do not change.

It guards the fault found in PATH-B below: it stores the whole bank with the server's own functions, counts every record's index entries, and fails over 34,000.

| Run here, in the emulator | Largest record | The test |
| --- | --- | --- |
| Main | 27,499 (Grade 6) | passes |
| Exam questions let into the index, as PATH-B does | 42,597 | **fails** |
| The same, with `frameworks` exempted | 23,673 | passes |

- **The counting rule is right,** as Firestore's documentation gives it: two for each field, map and array, at any depth, and one for each different element of an array. Its example comes to 13, and so does the helper's. A nested map, an empty array, an empty map, a date and a null each count as they should.
- **Maps inside arrays:** counted as one element, with nothing for the fields inside. The documentation says one entry for each element and does not speak of the fields inside. I believe that is right and cannot prove it here.
- **Arrays straight inside arrays** cannot be stored in Firestore, so they need no rule.
- **34,000 is a good line.** It leaves main 6,500 to grow and stops 6,000 short of the refusal.
- **I broke the helper four ways,** each red: repeated elements counted twice; exemptions ignored; maps not counted themselves; a partly indexed field taken as exempt.
- **It runs in CI already:** `full-platform-suite.yml` runs the suite it sits in.

**What it does not see, none of it a condition:** composite indexes, as the helper says; indexes across a whole collection group; and records in subcollections. No exemption in the file has any of these today. It counts the built-in bank, so a district's own added questions are not in it.

## FUNCTION-CARDS-IN-THE-LAB: TAKE

**Covers:** `claude/lane-polish-fixes-question-screen` at `b7b25281d`, `slice-patches/FUNCTION-CARDS-IN-THE-LAB.patch`, sha256 `79fd49b388d361097287671757029dcdf4bec69cfbc2ef91c8fffdb6cf3ade20`. On `498674247c56` after COMBINED-APPROVED-NINE `63685c42bde3…`, my tree is `11f32a4986ab`, the lane's. Ledger 0 on the nine. The tree with row 491 was not rebuilt here.

**One number changes,** from 400 to 390 pixels a card, so that Function Operations' four cards stand two by two in the new teacher view's Math Tools Lab.

- **Its case passes in both teacher views,** and `operationBoxes` with it: 10 checks. No outside call.
- **I looked for what 390 could spoil.** A smaller card can also let three into a row and leave the fourth alone. I measured the grid at every 8 pixels of window width from 1000 to 2200, and three never fit:

| Screen | Columns with the patch | Where 390 differs from 400 |
| --- | --- | --- |
| New teacher view, Math Tools Lab | 1, then 2 from about 1304 wide | from about 1304 up: 2 where 400 gives 1. That is the mend |
| A student's question | 2 throughout | nowhere |
| A student's Work View | 1, then 2 from about 1120 wide | windows of about 1120 to 1136: 2 where 400 gives 1. Harmless |

- **A word on the note:** "a student's screen does not change at every width measured" is true of the eleven widths the lane measured, and the Work View differs in that one narrow band. No change needed.

**The owner's yes, by the lead's ruling of 24 December, about 02:16 UTC:** the yes to row 84 covers this patch. In the new view's Lab it keeps the cards as main shows them today, and in a student's Work View between about 1120 and 1136 it gives the two by two that row 84 describes. The owner has been told and may still say otherwise. The first reason checks out: main asks for 300 a card, and the Lab's 816 wide grid fits two of those across.

**Not run here:** the lane's test with 400 put back, the platform suite on this patch, first load, and CI's jobs.

## PATH-B on #957: TAKE WITH CHANGES. As cut, production would refuse what it writes

**Covers:** `claude/lane-whole-bank-checker` at `f8dd52d15`, `slice-patches/PATH-B-ON-WHOLE-SKILL.patch`, sha256 `59c0f334f602c1185ac1a818913ac685d22304d8b20809bf5eba72fcc8581530`. Base: main `498674247c56` merged with #957 at `3292cf33dd84`, my tree `0e42723f0e52`; after it `5b202067ab97`. Both are the lane's. Ledger 0.

### The fault

The patch puts the exam questions into the stored index, one record for each course. Firestore indexes every field of a record and holds a record to 40,000 index entries. I stored the whole built-in bank in the emulator, let the server build the index both ways, and counted by the rule in Firestore's own documentation (on its worked example my count gives the 13 it shows):

| Course record | Main with #957 | With PATH-B | With PATH-B and the change below |
| --- | --- | --- | --- |
| Grade 6 | 27,499 | **42,597** | 23,673 |
| Grade 7 | 26,559 | **41,873** | 23,381 |
| Grade 8 | 26,630 | **41,836** | 23,308 |
| Algebra I | 26,772 | **41,312** | 23,162 |
| Algebra II | 26,700 | **41,780** | 23,162 |

**The emulator does not hold to this limit,** so every test passes, the lane's 11 and mine. Production does: on 16 November the same limit refused every write to one student's grade record (`tests/platform/gradesIndexExemptions.test.mjs` tells it).

**What would happen.** "Recompute from bank" would fail. So would each of the other callers of `rebuildStoredPathCoverage`: storing the built-in bank, refreshing an exam release, withdrawing a question, and a student's start that finds the index out of date and repairs it. By the code, a release that fails there stays "updating", and new exam questions stay held until it is finished.

**I missed this on the earlier cut.** I gave `fd87beebdfc9…` a TAKE after measuring only the record's size against the 1 MB limit. That cut writes the same index and has the same fault. That TAKE is withdrawn; the cut must not be used.

### The change

In `firestore.indexes.json`, first in `fieldOverrides`, as the grade records already do for their large maps:

```json
    {
      "collectionGroup": "pathCoverage",
      "fieldPath": "frameworks",
      "ttl": false,
      "indexes": []
    },
```

- **No reader is lost.** I looked for every use of `pathCoverage` in the app, the functions and the rules: it is read by its course's name, never searched.
- **Order matters.** The index settings must be deployed, and finished, **before** the functions. Say so in the patch's note, beside the line about "Recompute from bank". Both are the owner's to order.
- **Add a test** that builds the index from the built-in bank and counts its entries, leaving out exempted fields, with room to spare below 40,000.
- **Tried:** with the lines in, the 299 tests that read that file pass. The last column above is the count with that field left out. I cannot try the limit itself here.
- **Not enough by itself:** leaving out the exam rows that hold no question. Grade 6 would still have 41,337.

### Where the lane asked me to look hardest

- **Could a course skill open that should not?** No. The course part of the index is the same, field for field, in all five courses.
- **Could a Test question open anything?** No. A question marked for a Test is left out before the index is built, by #957's own test, and the lane's new case shows it both ways.
- **Every open exam skill gives a question:** the lane's emulator file, 11 of 11 here too. 358 nearby tests, 0 fail.
- **One small gap, not a condition:** the index is looser than the server that hands out questions. A stored question whose exam is spelled "SAT", or that is marked as not in the exam's style, would open a skill that then has nothing to give. The built-in bank has none of either; I counted all 3,337.
- **A practice test and practice share questions by design:** `functions/testCycleFunctions.js` says its simulations draw on the same exam bank. This patch opens more of that bank to practice. The owner should know that with the yes.

**Not run here:** the full suite and CI's browser jobs.

## ASVAB-1 on #959: CONFIRMED

**Covers:** the same branch, `slice-patches/ASVAB-1-ON-CONTENT-FIXES-2.patch`, sha256 `81a3d17c6556563cb39b4b4d820a0a68cfe9e38734ab15a56464114147a913ca`. Base: main `498674247c56` merged with #959 at `3c68e39ae129`, my tree `03e7b5dbdfb9`; after it `6e78adf73aea`. Both are the lane's. Ledger 0.

Against `cd2942f8bb35…`, every added and removed line of the question, its drafts, its script and its test is the same, in the same order. What differs is what the lane said: the ledger rows, one sentence of the note, and one change to a shared script that #959 already holds. 801 tests that name the ASVAB pass, 0 fail. Not run here: the full suite, CI's browser jobs, and the 1,029 versions again.

**REPORT-SAVED-PATH-SETTINGS** `0e2a3ef21070…` needs nothing more: it was confirmed as the fourth cut, further down. Tree on this main `1040f3c4a0d0`.

## Main is `498674247c56` (#964, #925, #926): second forms and COMBINED-APPROVED-NINE

Every tree below was rebuilt here from scratch, ledger 0, and is the one the lane named. "Same lines" means every added and removed line outside the ledger's record files is the same, in the same order; I compared the files, not the lanes' word.

### Second forms: CONFIRMED, each

| Patch | Now | Was | Tree | What differs | Nearby tests, 0 fail |
| --- | --- | --- | --- | --- | --- |
| CCMR-COUNTS-LESSON-EXAM-QUESTIONS | `a101f1a5db14` | `73f6db796908` | `304c35f6aedb` | records only, same lines | 145 |
| QUESTION-BENCH-READS-SECTIONS | `156fedfe668d` | `222d86a4df3d` | `2fc16a82aa66` | records only, same lines | with the next: 110 |
| QUESTION-BENCH-SUBMIT-COUNTS, on it | `af92b432e522` | `faf3efd6cff0` | `2b0d49379f17` | same lines, records too | |
| WEEKLY-PATH-PRACTICE-EXISTS (Q253) | `ed6e7f6f8482` | `8d75f6153d32` | `526de5539e76` | records only, same lines | 612 |
| TEST-SCRATCHPAD-KEEPS-DRAWING | `2d9bd0073882` | `3b2dc93ef8b0` | `f046e0001557` | records only, same lines | 524 |
| REVIEW-ASKS-FIRST | `213087a69938` | `bc55a033d922` | `f770d58d4ee8` | same lines, records too; its place in the file moved | 661 |
| LOADING-THE-TOOL (row 356) | `e23964d81806` | `c0638cee0daf` | `8d9e7df62bb2` | same lines, records too | 2,569 |
| STAAR-TASK-CARD-PINNED (row 285) | `b746feb81f9a` | `5e50ea38d115` | `d2fd95c63156` | **one change gone, because main has it** | 34 |

- **STAAR-TASK-CARD-PINNED:** the lines that draw the question's header over the task card are now main's, word for word, by #925. Only the card's place is left in the patch. #925 also changed the pinned card's look, so I ran its browser case again, with main's `cleanEdges`, `warmupBand` and `sections`: all pass. Scrolled, the gap under the header is 0 px.
- **TEST-SCRATCHPAD:** #925's new line beside it passes one more setting to the question engine and does not meet this patch's lines. `secureExamScratchpad.mjs` on this main is the lane's to run.
- **REVIEW-ASKS-FIRST, both teacher views:** with REVIEW-TITLE-ONCE, ASSIGNMENT-MENU-FITS and WEEKLY-PATH-NO-EMPTY-CHOICE joined to it, `setupGuardJourneys` passes in the classic view and all 24 of main's new-view journeys pass at 1366 by 768, light. One of them opens this review with the new "TEKS, question by question" list, and I looked at that picture: the list reads well under the patch's headings. I had not seen the list and the two moved advice panels in one picture; the lane has since made one (`review-check-with-teks-new-view.jpg`, its branch at `e3e503b1a`), and I looked at it: the two panels, then the list, nothing overlapping.
- **Not looked at in the new teacher view:** CCMR-COUNTS, the two QUESTION-BENCH patches and Q253. That is each lane's to do under the lead's rule.
- **Row 492 is not mine;** audit three read it.

### COMBINED-APPROVED-NINE: TAKE, once the lane's suite and browser jobs are green

**Covers:** `claude/lane-polish-fixes-question-screen`, `slice-patches/COMBINED-APPROVED-NINE.patch`, sha256 `63685c42bde3e3c7f2a47673591e4e26a07dcfb646fd4cc1a3d73686837ea8c9`; tree `42aecd3980f2` on `498674247c56`.

- **It is its three parts and nothing else:** COMBINED-SEVEN `77bd7081931b…`, REGRESSION-TABLE-DRAWN `7752cb25272b…` and MATH-SAMPLE-PALE-IN-DARK `597c6c91ad44…`, each read before. I added up their lines and compared: no line is extra in any source or test file, and the only ones missing are helpers in the shared browser driver that more than one part brings, kept once.
- **The check I was asked about, `comparisonInView`,** is COMBINED-SEVEN's own again. That is the stricter one of the two.
- **#925 against the graph and the comparison,** where the lane asked me to look hardest. #925 gave the pinned card and the bar under the question a solid ground and the question's full width. I ran the whole of `assignmentChromeJourneys.mjs`, main's own cases and the nine the parts add: 164 checks, none red.
- **Also run:** 785 nearby tests, 0 fail; the 17 plain checks, exit 0 each. No outside call.
- **Not run here:** first load on this main (the lane reports 0 bytes), the platform suite, CI's browser jobs. The lane has them queued.
- **The owner's yes:** I read the patch, not the owner's list. That each of its rows has a yes is for the lead to confirm.

### WEEKLY-PATH-NO-EMPTY-CHOICE in both views

Same file, tree `039f6e7a1e0f`. I opened Weekly Path in the new teacher view too, by "Try the new teacher view", Plan, Weekly Path. List, sentence and what is saved are the same as in the classic view. The TAKE below stands, with the owner's yes.

### The rest, on `498674247c56`: unchanged files, ledger 0

| Patch | Tree |
| --- | --- |
| ONE-SUBMIT alone; LETTER-ALONE-FINISHES with its words | `2d6f48b69883`; `730f290e9853` |
| REVIEW-TITLE-ONCE; ASSIGNMENT-MENU-FITS | `5dae525b50e7`; `8c413fbf47f2` |
| The two secure-test patches; with the checker | `c186daba70e1`; `979e5438966a` |
| The regression patch on SIMILAR-PROBLEM | `c4a8da5af434` |
| PATH-A with PATH-B; the exam sentence alone | `fa7d4ebdfd11`; `6e79fe2070ff` |
| REPORT-SAVED-PATH-SETTINGS; the repair pair with its record | `1040f3c4a0d0`; `5e17ebc5203b` |
| WEEKLY-PATH-SETTINGS; CASE-REVIEW | `99a0b0536e98`; `8e58579ff4ef` |
| RECEIVED-COUNTS `159c0c5172f4…`; HONORS-MIX `aa73e0debb1b…` | `6b5c904af33b`; `367907482a52` |

**A correction:** in the table for `0a3b8d6fd52d` further down, the tree beside RECEIVED-COUNTS was made from an older cut. The right one there is `35b2be67c7c6`.

## WEEKLY-PATH-NO-EMPTY-CHOICE: TAKE, once the owner says yes

**Covers:** `claude/lane-goal-setting-build` at `4102f825c`, `slice-patches/weekly-path-settings/WEEKLY-PATH-NO-EMPTY-CHOICE.patch`, sha256 `838bdd7160d9cc15a565b34fc45bde910a30ba975b8dba71a4dedf3b0997faf1`. Rebuilt here: tree `8cf535fa61f7` on main `5083a3cd6aac`, the lane's, and `75c23591797d` on the newest main `0a3b8d6fd52d` (#964 merged), which is also the tree the lane named on #964. Ledger 0. Everything below ran on the newest main.

**What a teacher sees.** On Weekly Path, "Who selects the standards" no longer offers "You select every session". I opened the screen at 1366 by 768 in the made-up school, from the Weekly Path button in the side menu:
- Nothing saved: the list has two choices.
- Saved with "You select every session": it still shows, chosen, and under it "You cannot pick the sessions here yet. For now, MathMaster picks them for this class." Each student below has a goal of 4.

**Is the sentence true?** The lane asked me to look hardest here. Yes, today and with the count patch:
- **On main,** only a teacher's app reads the class settings. A student's app never sees the choice, so its week is planned as usual.
- **With WEEKLY-COUNT-AS-SET** `cd4a1d7caaa2…`, I joined the two: a class saved with this choice and 3, 4 or 6 sessions gives a student's app a week MathMaster picks, with 3, 4 or 6 sessions. That patch passes on the count and the first day, nothing else. The 324 weekly path tests pass on the two together.
- **It would stop being true** if a student's app ever read "who selects", as the patch's note says. Then such a class gets an empty week. The note names the guard to add first.

**For the owner.** Two things, in plain words:
1. May "You select every session" leave the list, with the sentence above for a class that already chose it?
2. "Your picks first, then MathMaster" stays on the list, and choosing it changes nothing: no code reads it. Should this choice go too? **(Corrected 24 December: I first wrote here that Curriculum Pacing's skill picks work and that the words could point there. They do not reach a student; see the correction near the top.)** This patch does not make it worse, so it does not hold the patch.

**Tests.** Its 3 tests pass. I broke the screen four ways, and each goes red: the stored choice hidden as well; the choice still offered; the old line under it; the setting rewritten when the screen opens. 400 nearby tests pass, 0 fail. The 17 plain checks exit 0. First load by content: 0 bytes on all three pages. No existing check is edited.

**Not run here:** the whole platform suite and CI's browser jobs. The student's side was checked by code and tests, not on a student's screen.

**When joined with others:** it shares a record file with WEEKLY-PATH-SETTINGS-STAY-WITH-THEIR-CLASS and with WEEKLY-PATH-PRACTICE-EXISTS, so whichever lands second needs its records made again.

## WEEKLY-PATH-PRACTICE-EXISTS (Q253), with my change: CONFIRMED, but it needs a re-cut for the newest main

**Covers:** the same branch, `slice-patches/q253/WEEKLY-PATH-PRACTICE-EXISTS.patch`, sha256 `8d75f6153d323b8c2f3a1845bb7faa436b28f083b2bcb09da35c1c014728777b`. On `5083a3cd6aac` my tree is `85a865e929cf`, ledger 0. **On `0a3b8d6fd52d` it does not apply:** #964 brought the record files of `MyMathPathApp.jsx` and `StudentLearningProfileView.jsx`. All its other files apply.

**The change I asked for is in:** an index with nothing ready in it counts as no index. The lane also uses it for quick practice, which I had not asked for and which is right: the same question, answered the same way.

**Run on the newest main, with its code and without its record papers:**
- `myPathFreezeFailure`, the CI check the earlier cut turned red, passes. `myMathPathProgress` passes. No outside call.
- 628 tests, 0 fail. With my change taken back out, two of its own tests go red.

**One thing the note now says, for the owner to know with the yes:** when a student has practised nearly every skill of the course in 17 days, short weeks become more common, 31 of 288 made-up weeks in place of 12. Those are the lane's figures; I did not count them again. In return, no week holds a session that cannot start; before, 65 of the 288 did.

I read the re-cut as a difference when it comes.

## Main moved to `0a3b8d6fd52d` (#964): what still applies

Only Q253 needs a re-cut, above. The rest apply with the same hash, ledger 0. Nothing was run there but the trees and the ledger, except as said above.

| Patch | Tree |
| --- | --- |
| COMBINED-NINETEEN; ONE-SUBMIT alone | `081212fae17c`; `da7b457c79e2` |
| LETTER-ALONE-FINISHES with its words | `a61f43dcc688` |
| REVIEW-ASKS-FIRST; REVIEW-TITLE-ONCE; ASSIGNMENT-MENU-FITS | `82c83be6e27f`; `e3b6e92e08fc`; `d0d7bbfe5224` |
| The two secure-test patches; with the checker | `a75357a98543`; `a633ffb73168` |
| The regression patch on SIMILAR-PROBLEM | `707c2d6c7877` |
| PATH-A with PATH-B; the exam sentence alone | `a89e6aea2373`; `831ba37d19e5` |
| REPORT-SAVED-PATH-SETTINGS; the repair pair with its record | `3118ba951b00`; `c182e3f5165c` |
| WEEKLY-PATH-SETTINGS; CASE-REVIEW; RECEIVED-COUNTS | `180582c34e5f`; `e3b3bfeed483`; `5fcf8911007e` |

The question screen lane's other single patches, and the rest of the goal lane's, were not rebuilt there.

## COMBINED-NINETEEN: four of the 70 browser jobs are red here, on main too. The TAKE stands

**Covers:** COMBINED-NINETEEN `d2a546340d01…`, unchanged, on `5083a3cd6aac`; tree `713b72e7a251`, rebuilt here.

The lane reports 25 of the 70 jobs done: 21 green, and four red at one single case. The jobs are the forced-colours ones, desktop and phone, with and without the lab. The step is "The forced-colours walk finds each planted defect", the case `math-fixed-colour`, light: the walk finds nothing where a fault is planted.

**What I checked, not taking the lane's word:**
- **I ran that step on both trees in the sealed browser.** Main alone and main with the patch fail at the same one case, and their whole output is the same, line for line.
- **GitHub's own CI passed all four jobs on this main** (run 51418936180), and its log shows this case finding the planted fault.
- **The patch changes none of the files the step reads:** the step itself, the walk, its judge and `forcedColors.css` are main's, byte for byte.

So the red is not the patch's. The browser here is newer than CI's, which is the likely reason; I have not proved that.

**What the red hides, and why it does not matter for this patch.** In this browser the walk cannot see a formula that keeps a fixed colour under a contrast theme. So I read every formula the patch adds or moves. There are two: the formula in `src/LiteralGrader.jsx`, and a point's label in `src/InteractiveGraphWorkspace.jsx`. Both stand in words of the theme's own colour (`--mm-primary`, `--mm-text-strong`), not a fixed one. That is the case the same step calls `math-theme-colour`, which passes in CI's browser. This is read from the code, not seen on those two screens in CI's browser.

**Still to come:** the other 45 jobs, from the lane, and these four green in GitHub's CI on the pull request itself. If they are red there, the TAKE is off until that is read.

## LETTER-ALONE-FINISHES and its words, with both changes: CONFIRMED, TAKE once the owner says yes and CI's browser jobs are in

**Covers** (solver build lane, commit `f235c0f0d`, base main `5083a3cd6aac`; rebuilt here from scratch, trees the same as the lane's):

| Patch | sha256 | Tree |
| --- | --- | --- |
| LETTER-ALONE-FINISHES | `7dcef7d59c60d27e51607ca4da5723ca601b2cb1acbafc1055476c7d9453f523` | `15504b851223` |
| SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE, after it | `6cda862d4f9a845ab88f6917296d5f734c5484afac552083c84460f3416dbf99` | `bb702a73272c` |

Ledger 0 at each step. The lane's two trees on the thirteen were not rebuilt here. **This replaces every earlier cut of the pair.**

**The difference from the cut before.** The sentence is written from the side's parts, in the lane's own code. The closed question is asked inside the line the main test holds, and that test is not edited. The rest is the notes, the record rows and more tests. No line of the marking rule moved.

**Run here:**
- **On the real board**, outside calls blocked and none tried. −(1/4)w = 12, times −4, kept as written, at 1366 by 768: "the left side is −4 · (−(1/4) · w)". The click-through of 3w + 9 = 2w − 16, at the lane's own window: "−2w + 3w", then credit 67% to 83% on the last Simplify.
- **The sentence read back as mathematics:** 0 of 1,438 random sides wrong, and 0 of 29 reached by playing moves.
- **Tests:** 1,240 that name these files, 0 fail, 0 skipped. `systemsBackSubstitutionStall` is green.
- **My own planted faults, five, each red:** no brackets on a minus in a product; none on a sum being subtracted; powers of ten let back in; the closed-question test turned round; the same test taken out.
- **The 17 plain checks:** exit 0 each.
- **First load by content, names held still, against `5083a3cd6aac`:** 0 bytes for sign-in, student home and teacher home; no file changed.

**Not run here, and the lane's:** CI's browser jobs, the emulator suites and the whole platform suite on this cut.

**The owner's question is the same:** the letter must stand alone as written, so 1w, w/1, w + 0 and −(−w) are not finished either, which is wider than the owner's own words.

## COMBINED-NINETEEN and ONE-SUBMIT: the verdict held before, now given. TAKE, once the owner says yes and the last browser jobs are green

**Covers** (polish fixes, question screen lane; files unchanged from the cuts read under "read right, the verdict held"):

| Patch | sha256 | Tree on `716113f5d045` | Tree on `5083a3cd6aac` |
| --- | --- | --- | --- |
| COMBINED-NINETEEN | `d2a546340d01cede533ccb49b0049abf1ca28f99d659bc4511d834431d4b28b6` | `a60829a5afb1` | `713b72e7a251` |
| ONE-SUBMIT-IN-WORK-VIEW | `f74d7552c546733dc8b18d30c490ed98bdcba371a108393eaaffc7e9fab4ad6d` | `150b1526d1d2` | `4a7cc5246c35` |

Rebuilt here; the lane's two trees for COMBINED-NINETEEN are the same as mine.

**What the verdict waited for.** The first cut to be called ready was red in CI's Stage 4 job, so I asked for CI's own jobs before giving the word. The lane reports the first part: 18 jobs on `a60829a5afb1`, 89 steps, every job exit 0, none skipped, all eight sizes of Stage 4 among them. **This is the lane's run, not mine.** What I ran myself on that same tree, and again on `7ce89961f5ce`, agrees with it: Stage 4 at chromebook, laptop and tablet-portrait, and `oneSubmitInWorkView` (178 checks).

**What must still come, from the lane, before either lands:** 70 browser jobs on `5083a3cd6aac`, among them every one that opens the step solver or marks a step, and the six emulator suites. One red there, and this TAKE is off until it is read. ONE-SUBMIT is covered by these jobs only as part of COMBINED-NINETEEN; alone, it has my own runs.

**The owner's:** the visible changes, which have no switch.

## LETTER-ALONE-FINISHES and its words, the cut that mends two sentences: TAKE WITH CHANGES

**Covers** (solver build lane, commit `824a4944a`, base main `5083a3cd6aac`; rebuilt here from scratch, trees the same as the lane's):

| Patch | sha256 | Tree |
| --- | --- | --- |
| LETTER-ALONE-FINISHES | `3f9f5fec53fa73c881c9b360ba3ee10ce85f296733815813c53320548aac0324` | `0fbe40c8f288` |
| SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE, after it | `66224dc54f1ac9550c94cb37d0dee9ead3267abbda802ed6534e053023715bf9` | `0fa3b5da3fcc` |

Ledger 0 at each step. Trees on the thirteen were not rebuilt here.

**What holds.** No line of the marking rule moved from the cut confirmed before. The click-through passes at the lane's own window: the board says "the left side is −2w + 3w", as it is drawn, and credit goes 67% to 83% on the last Simplify. A closed question is no longer told its letter is "not alone yet".

**Change 1: a main test is red.** With the second patch on, `tests/platform/systemsBackSubstitutionStall.test.mjs` fails one of its 8 tests ("Step Algebra says what is left in place of …"). It passes 8 of 8 on main and on the first patch alone. It pins the line `const finalFormProblem = useMemo(() => (… finalFormIssue(equation)`, which the patch splits in two. No edit of the test is needed. In `src/StepByStepAlgebraCore.jsx`, lines 2364 to 2366, in place of `formIssue` and `finalFormProblem`:

```js
  // Never "not alone yet" over a closed question: work finished before that rule was finished, and none can be done now.
  const finalFormProblem = useMemo(() => (equation?.left && equation?.right ? [finalFormIssue(equation)].find((issue) => !(disabled && issue?.kind === 'notAlone')) ?? null : null), [equation, disabled]);
```

**Change 2: the new sentence is garbled after a right first move.** On −(1/4)w = 12, multiply both sides by −4 and press "Keep as written". Seen on the real board at 1366 by 768: "the left side is −4 · (−)(1/4) w". The cut before this one says "−4 · (−1/4w)" there, which can be read. The cause is the pattern that puts brackets after a sign: it also matches a minus with nothing after it. Two smaller faults in the same helper:
- An amount of 100,000 or more can read as a power of ten: 236000w is written "2.36e+5w", while the board draws 236000w. The cut before this one does it too; it is mended here because this cut's aim is to write the side as the board draws it.
- A half written beside its letter reads "1/2 w", not "1/2 · w" as the lane says.

In `functions/shared/algebra/algebraAstEngine.mjs`, `sideInWords`, from `const sideInWords` to the line before `.replace(/\s*\*\s*/g, ' · ')`, becomes:

```js
const sideAsText = (node) => {
  // A part that starts with a minus straight after another sign keeps its brackets, round all of it:
  // 3 − (−w), −4 · (−(1/4) · w). It stands in as one letter while the rest is written.
  const parts = [];
  const text = node.transform((part, path, parent) => {
    if (!parent?.isOperatorNode || parent.fn === 'divide' || path !== `args[${parent.args.length - 1}]`) return part;
    const inner = sideAsText(part);
    if (!inner.startsWith('-')) return part;
    parts.push(`(${inner})`);
    return parse(`part_${parts.length - 1}_`);
  }).toString({
    parenthesis: 'auto',
    implicit: 'hide',
    lowerExp: -9,
    upperExp: 15,
    handler: (part, options) => (part.isOperatorNode && part.fn === 'divide'
      ? `${sideOfBar(part.args[0], options, false)}/${sideOfBar(part.args[1], options, true)}` : undefined),
  });
  return text.replace(/ ?part_(\d+)_/g, (name, index) => (name.startsWith(' ') ? ' ' : '') + parts[index]);
};
const sideInWords = (expression) => sideAsText(presentationNode(expression))
```

and, straight after `.replace(/\s*\*\s*/g, ' · ')`:

```js
  // (1/2)w reads 1/2 · w, never 1/2 w.
  .replace(/(\/\d+\)?) (?=[A-Za-z(])/g, '$1 · ')
```

The lane may write it another way. What it must meet: the sentence, read back as mathematics, equals the side. Add to the test's list: `(-4)*(-(1/4)w)`, `(0) - (-(3*w/3))`, `(236000 w)/(236000)`, `(0) + ((1/2)w + (1/2)w)`. The record rows need cutting again for both files.

**What I tried.**

| Check | As cut | With both changes |
| --- | --- | --- |
| Random sides that come to w, the sentence read back as mathematics | 403 of 1,373 wrong (a wide net, squares included) | 0 of 1,169 wrong |
| Sides reached by playing moves on 19 kinds of equation | 12 of 48 wrong | 0 of 37 wrong |
| The −(1/4)w board, same clicks | "−4 · (−)(1/4) w" | "−4 · (−(1/4) · w)" |
| All 1,225 tests that name these files | 1 red | 0 red |

The two columns of the first two rows are separate runs of the same search, so the counts differ. The lane's own twelve stored forms pass with the changes as written. I broke the mended code twice: with the closed-question part out, the lane's drawn-board test goes red; with the brackets out, "the rule, one by one" goes red. No outside call was made in any browser run.

**Not run here:** first load, the 17 plain checks and CI's browser jobs on this cut. They are for the next cut. Until it comes, the pair confirmed before (`cebaa97c8c26…`, `997881f8c412…`) has neither the red test nor the garbled sentence. It has the two milder faults this cut set out to mend, and the power of ten.

## The two review patches, re-cut on `5083a3cd6aac`: CONFIRMED, TAKE each once the owner says yes to the look

**Covers** (assignments lane, commit `ecfba12f5`; base main `5083a3cd6aac`; every tree rebuilt here from scratch and the same as the lane's):

| Patch | sha256 | Tree alone |
| --- | --- | --- |
| REVIEW-ASKS-FIRST | `bc55a033d92263bfa7369c69496522a156bf45441e6db3e6616a9cdfe3f8c2ec` | `cb8b71a80236` |
| REVIEW-TITLE-ONCE | `43c23a6a2379c1b6427dcba63d4ca61c2f214f9d8b6a8deee9bf7fd0533170ed` | `50f046042355` |
| ASSIGNMENT-MENU-FITS, not re-cut | `8303e9a1fd55…` | `585b1d2d4b75` |

All three together: tree `99d10ffb5cfb`. Ledger 0 for each alone and for the three.

**The difference.** Against the cuts confirmed before, every added and removed line is the same. Only where the record rows sit has moved. #901 also changes `LessonPreflightModal.jsx` (the class list, and the notice for a teacher with no class), in lines these patches do not move.

**Run here, the three together on that main, in CI's fonts, every outside call blocked (0 tried):**
- `setupGuardJourneys` passes, desktop and phone.
- `colleagueClassJourneys`, which is #901's own, passes C1 to C12.
- `journeys.mjs`: all 14 cases pass at 1366 by 768 and again at 1024 by 768.
- Platform tests that name these screens, with the switch ledger's: 859 pass, 0 fail, 0 skipped.
- The 17 plain checks: exit 0 each.
- I looked at the review a teacher with no class gets (C10): #901's new notice stands under "2. Classes", in this patch's layout, and nothing is cut off by it.

**Not run here on this main:** first load again, and the rest of the browser list, which are the lane's (72 CI jobs queued on its joined tree `dfa160d014e5`).

## LETTER-ALONE-FINISHES and its words, cut for main's new step credit: CONFIRMED, TAKE once the owner says yes to the wider rule and CI's browser jobs are in

**Covers:** `claude/lane-solver-anywhere-design` at `f5e8a2117`, `slice-patches/letter-alone/`, on main `7ce89961f5ce`. LETTER-ALONE-FINISHES, sha256 `cebaa97c8c26d8fae8ceeb70c36361fbf5417674e988500d6e74a323a6559e06`, unchanged: tree `96946708dc89`. SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE, sha256 `997881f8c412867524fb6c5b35095fb66d7a0238575fadd8ba825cad604f4f37`, on it: tree `8ad221f1845a`. Both are the lane's. I did not build the lane's stack of thirteen.

- **Only the ledger record moved.** Every other line of the words patch is the same as in the cut I took. Ledger 0 at each step and on main. 204 tests of the lane's list pass, 0 fail.
- **The question the lane asked:** main now pays credit only for a step that makes progress (#951). This rule sometimes asks for one more Simplify, because the letter must stand alone as written. Is there a board where it asks for that step and main pays nothing?

**In practice, no.** I had a program work through about 6,000 random equations through the app's own moves, kept as written, some with sensible moves and some wandering. The rule asked for the extra Simplify on 217 boards. **All 217 pay.** The reason holds beyond the sample: a move that pays starts the measure again from what it wrote, and a bare letter is the shortest thing there is.

**It can be made to pay nothing, by hand.** I built saved states and tried about 40 ways of writing the letter unfinished. It pays nothing only when the student has already used up main's allowances and their last move went nowhere, with that side having been one number or letter before; or, with the allowances used up, for a side written "--w" or "+w". None came up in the 6,000.

**Even then it costs the student nothing.** Main never calls such a step wrong and takes no try, step credit counts only for work left unfinished, and finishing gives full marks.

- **Clicked through since,** with the lane's script, by the lane and then by me in my sealed browser, on main `5083a3cd6aac` (tree `427f3f89461f`), in CI's fonts, with the test server doing the marking. 3w + 9 = 2w − 16: take away 9, take away 2w, cross out the pair on the right. The board says "w is not alone yet", with 67% step credit saved. Simplify makes w = −9 − 16, earns 1 of 1, and the server saves 83% with no try used. The lane reports the same two figures on main alone; I did not run that half.
- **One flaw in the words, recommended before landing, not a condition of the verdict.** On that ordinary route the message reads "the left side is −(2w) + (3w)", while the board above it shows −2w + 3w. A student would look for brackets that are not there. The message prints the side as it is stored; it should print it as the board does. It touches the engine's message only, so it is cheapest to mend now, before the pair's browser list starts.
- **Not done:** the whole platform suite and the browser jobs are not run on this cut, by me or yet by the lane.
- The owner's question is the same as before: may an equation count as solved only when the letter stands alone as written?

## The newest main, `5083a3cd6aac`

It lets a teacher see their own classes (#901) and changes many teacher files. Two of my patches no longer apply, each only because of a ledger record: **REVIEW-ASKS-FIRST** (`LessonPreflightModal.jsx.json`) and **REVIEW-TITLE-ONCE** (`workspaceAssignmentActions.js.json`). Their code applies, and their own tests pass on that main. They need re-cuts that start from main's records. Because #901 changes the same two screens, I will drive the review again when they come.

All the others apply with the same hash, ledger 0, and share no file with #901. Trees: LETTER-ALONE with its words `427f3f89461f`; the two secure-test patches `2b9e3f47bd8e`, with the checker `3142900178be`; the regression patch `82808c1f63ff`; PATH-A, PATH-B and the sentence `e9f391b597e5`; REPORT-SAVED-PATH-SETTINGS `60f1c63c147d`; the repair pair `eb078bb4235a`; ASSIGNMENT-MENU-FITS `585b1d2d4b75`; COMBINED-NINETEEN `713b72e7a251`; ONE-SUBMIT `4a7cc5246c35`; the goal lane's four `54c9187afc62`. Built, nothing run.

**On `7ce89961f5ce`, my step-solver browser runs again,** as the lanes lead asked: COMBINED-NINETEEN (`4ff55475a62a`), Stage 4 on three sizes with 26 tools each, `oneSubmitInWorkView` 178 checks, the accessibility scenes and `studentAccessibleNames`. All pass, and no page tried a real host.

## SECURE-TEST-FACTOR-BOX-KEY, the re-cut: TAKE

**Covers:** `claude/lane-answer-checker-survey` at `5d0b8ef9e`, `slice-patches/SECURE-TEST-FACTOR-BOX-KEY.patch`, sha256 `98497a891cb66ffa4551a09974d0ce58d9cb3fa555d11ba9b58c27e6b6395428`, on main `716113f5d045` with SECURE-TEST-FACTORED-FORM-ACCEPTED (`ddd534692132…`) under it. My trees are `c8a6e86b8e65` before and `5d17bbc64d27` after. The lane names only the trees of its whole stack, so I have none of its own to compare. The cut between, `d7feac5a…`, was withdrawn and I did not read it. Another audit took the first cut, `8a5b8b377173…`; I read this one whole. I did not audit the patch under it.

- **Only one test file differs from the cut that had the TAKE:** `tests/platform/choiceBoxKeysAreOptions.test.mjs`. I compared the two line by line.
- **The fix is right.** One question, "Is x + 3 a factor?", stored its answer as the word the student reads, where the server compares the option's code. Both options were marked wrong in all 96 versions. Only that answer and the question's version number change: 97 stored lines (one is the base copy no student is given) and one number. Yes and No come from the remainder in the test, not from the stored answer.

**Does the new count loosen anything? No, it is stricter.** The old test held one total, 3,258. The new one holds an exact number for each of the eleven banks, 3,260 in all. A box moved from one bank to another, which the old total could not see, now turns it red.

**Broken by me:**

| Fault | Result |
| --- | --- |
| The bank without the fix | red, 96 boxes |
| One version keyed the old way: the first, the 41st, the last | red each time, the version named |
| One box deleted, in each of the eleven banks in turn | red each time, the bank named |
| A bank halved, emptied, or its file missing; one question switched off | red |
| The secure tests' folder not read | red |
| Boxes whose options are kept on the question passed over | red |
| A key that names no option, in two banks | red |
| Boxes that have options but are not marked as a choice passed over | green, because there are none today: nothing is lost |

**What it cannot see:** one box deleted and another added in the same bank. The old test could not either.

- **Two other tests change, and both edits are right.** Main's own copies on the patched bank go red where the note says: the line that asked for the word, the grader's check that sent each stored key back, and the list of questions at version 2. The new line is as strict, and the grader's check is stricter: it now answers as a student does.
- **Run:** 617 platform tests about the secure tests and marking, 0 fail. With the whole-bank checker on top (tree `9806e0d5477d`): `tests/tools` and the 16 plain checks, all 0; ledger 0; 148 known faults and 0 new; its 40 tests pass. So the checker needs no new cut for this.
- **Landing.** The ledger is 0 on main with both secure-test patches in one pull request. If this one lands second and alone it ends at 1. The lane has a records-only patch for that, `SECURE-TEST-FACTOR-BOX-KEY-LEDGER.landing-second.patch`, `c7cd56a26257…`: I tried it, and it ends at 0.
- **Not run:** the whole platform suite, the emulator suites, CI's browser jobs, and the two read-only searches the note offers the owner.
- **Small, not a condition:** the note still says "Of the 3,258 choice boxes". It is 3,260 now.

## The newest main, `7ce89961f5ce`

It changes how each step in the step solver earns credit (#951). Everything else of mine applies as it is. **LETTER-ALONE-FINISHES with its words does not:** main now has the record file `docs/plans/switch-ledger/src/StepByStepAlgebraCore.jsx.json` too, so the pair needs a re-cut. All its other files apply. I ran it so on that main: its own tests, #951's, and the two shared-marking files, 190 in all, 0 fail. So the two changes work together, by those tests.

**The switch ledger is 0 against that main** for every other open patch, each on its own or on the patches it needs, and none of them changes a file that #951 changed.

Built, nothing run there: the two secure-test patches `753dd84cdc72`, with the checker `5f61fb022eab`; COMBINED-NINETEEN `4ff55475a62a`; ONE-SUBMIT `5f6a6ef861b5`; the regression patch `9bd151661072`; PATH-A, PATH-B and the sentence `8d931716f4af`; REPORT-SAVED-PATH-SETTINGS `6e99bf86a9f5`; the repair pair and its record `eaef3decbc6d`; REVIEW-ASKS-FIRST `2cd8f0268753`; REVIEW-TITLE-ONCE `46c3e01b58c9`; ASSIGNMENT-MENU-FITS `ef3b4aa1fa83`; the goal lane's four `dafb59893610`.

## The newest main, `716113f5d045`

It changes how the step solver judges odd roots (#949). Every open patch of mine applies there as it is. The two that lean on that marking I ran there, and both hold:

- **LETTER-ALONE-FINISHES and its words:** tree `85c85c0c4335`, ledger 0, 2,008 platform tests about algebra and marking and 2,031 tool tests, 0 fail.
- **WHOLE-BANK-CHECKER, the new cut:** tree `a2771501733e`, 148 known faults and 0 new, its 40 checker tests pass.

**My finished browser runs, done again on it,** because its marking is loaded by the step solver and Pre-Flight. CI's fonts, sealed browser, and no page tried a real host. All pass:

| Tree | Run |
| --- | --- |
| COMBINED-NINETEEN, `a60829a5afb1` | Stage 4 at chromebook, laptop and tablet-portrait, 26 tools each; `oneSubmitInWorkView`, 178 checks; the driver's 15 other cases, 72 checks; the accessibility scenes for assignment tools; `studentAccessibleNames`; `figureDescriptions`, 26; `unansweredChoiceGates`, 77 |
| REVIEW-ASKS-FIRST, REVIEW-TITLE-ONCE and ASSIGNMENT-MENU-FITS together, `c5a067c5dbd4` | `setupGuardJourneys`, desktop and phone; journey M at 1366 and 1024 wide |
| the goal lane's four, `d4e314e898bf` | `accessibilityTeacherStudentDetailTabs`, 44 |

**Not run again there:** the sentence of EXAM-PRACTICE-COMES-LATER on its small page, which opens no solver and marks nothing; Grab the Graph, which no longer applies; and the older looks at patches whose own lanes still owe their browser list.

Built only, nothing run: ONE-SUBMIT alone `150b1526d1d2`, the regression patch on SIMILAR-PROBLEM `96ee98bf5486`, PATH-A with PATH-B and the sentence `55edb510c7b1`, REPORT-SAVED-PATH-SETTINGS `b31a6b8b29ec`, REVIEW-ASKS-FIRST `c447202607fa`, REVIEW-TITLE-ONCE `1b4095212db5` and ASSIGNMENT-MENU-FITS `57a931dbef41` each alone, the repair pair with its record `d4ec77f519a8`.

## WHOLE-BANK-CHECKER, the cut with main's changed answers read: CONFIRMED, TAKE

**Covers:** `claude/lane-whole-bank-checker` at `50703e307`, `slice-patches/WHOLE-BANK-CHECKER.patch`, sha256 `430bdf8fcfe47c4f4f25e1f1067201ae1b9baf1830b5865b26d3309c59b29e71`, on main `6cfea1a5890e` with the two SECURE-TEST patches under it. My trees are `b456ab5bf9f5` before and `b32b86c749b7` after, both the lane's.

- **Two files differ from the cut I held:** the record, where 138 of its 3,617 lines moved, none added or gone, and a table in `docs/platform/WHOLE_BANK_CHECK.md` that says who read what. No code.
- **I read all 138, not a sample,** in a different printed version of each question than the lane used, and worked each answer from the question's own words, table or graph. I found no fault. This was a second AI session; no person has read them, as the lane's table also says.
- **Every accepted spelling, checked by calculation.** A program compared each one with its key over up to 30 versions of each question: 6,490 pairs. All agree but for five kinds, which I read by eye and which are right: "0 ≤ h ≤ 2" beside "h ≤ 2" for hours; P(0) beside P₀, and V(0) beside V₀; a rule written for the next term beside the same rule for this term; one zero-coefficient spelling; and "no solution" in words.
- **The lane's own list of risky ones is in that:** the 1,830 pairs of the reverse-build square root, the tolerance spellings, the average speeds with reduced fractions, the exact roots, and the three-row tables, where just one row matches.
- **Run on this cut:** the checker ends at 0, 148 known faults and 0 new; its tests, 54 pass; ledger 0 on its parent and on main; `tests/tools` and the 16 plain checks, all 0.
- Not run: the whole platform suite, CI's browser jobs. Nothing under `src/` or `functions/` changes.
- On main as it moved while I read, `716113f5d045`, it holds too (above).
- **It will go stale again** each time main changes a question no rule can work out. That is its purpose, but whoever lands bank content after it must expect to read those answers.

## PATH-BANK-REGRESSION-TOLERANCE: TAKE, once the owner says yes and CI's browser jobs are in

I held this word until the lane's full suite was clean, as the lanes lead asked. It is now, by the lane's report: on main `716113f5d045`, 22,492 tests, 22,490 pass, 0 fail, 2 skipped, with all of the lane's stacked patches on (tree `43ad4e7bdd20`). For this patch alone its clean suite is on the cut before, `456f3e8d400a…`, which marks the same way. I accept those two together and ask for no third run. On main `7ce89961f5ce` I ran its own tests and the release check: tree `9bd151661072`, all pass.

**Covers:** `claude/lane-answer-checker-survey` at `c4af914a8`, `slice-patches/PATH-BANK-REGRESSION-TOLERANCE.on-similar-problem.patch`, sha256 `4992ef0dcf002f7128c82ea68fd54689b448d75d8754b18d39e7691330c8e4c5`, on main `c31cb695c453` with SIMILAR-PROBLEM (`11dff8c75780…`) under it. My trees are `b70155c8cbf2` before and `2a6b321e23dd` after, both the lane's. I did not audit SIMILAR-PROBLEM here. An earlier cut had another audit's TAKE; I have no record of that one, so I read this one whole. The cut before it, `456f3e8d400a…` on `dc8f618d28a3`, differs only in the release identity (two files) and the bank's ledger rows, and in nothing that marks an answer; part of what follows ran on that one, as marked.

**The fault is real.** Four Algebra I questions say "use ALL the data" for a regression line. I had the server mark every version of them, 572 in all. On main it marks the line through only the first and last points right on 472 of the 476 five-point versions, though that is the very mistake one of the questions is about.

| Answer, five-point versions (476) | Marked right on main | With the patch |
| --- | ---: | ---: |
| The regression line, exact, or to hundredths or tenths | 476 | 476 |
| The line through the two end points | 472 | **0** |
| Slope and intercept rounded to whole numbers | 476 | **0** |
| Line to hundredths, but the prediction rounded to a whole number | 476 | **0** |

- **Nobody loses credit for a correct line.** With five points the true slope and intercept end at one decimal place, so tenths are exact.
- **The 96 seven-point versions do not change.** They had these settings already. There a line rounded to tenths is refused, on main as with the patch, and the question does not say how far to round. That is main's, and not a condition.
- **Only settings change:** three numbers on each of four questions, in the bank and its copies. No code. Questions already given to a student keep the marking they were given with, by the lane's account.
- **The edited expectation is right.** "withheld: 40" becomes "withheld: 20" in `similarProblemAvoidsAnswerFraction.test.mjs`. It is named, it is the same exact count, and the test's own earlier copy is red at that line and nowhere else. With the old bank put back the new number goes red. A new test beside it is stronger: it holds that no number in an example shown is accepted as an answer to the question beside it. I read the table of the 20 examples now shown, and none gives an answer away. The nearest, a slope of 3.8667 beside 3.9, would be close enough only if a student rounded it to 3.87, and it earns nothing without the right intercept.
- **Broken by me:** a wider slope, a wider intercept (two ways) and a wider prediction, on three of the four questions: each red. Two settings made far too narrow stay green, because the exact answers have one decimal and nothing right is lost.
- **Run on this cut:** ledger 0 on its parent and on main; `tests/tools` and the 16 plain checks, all 0; 2,254 platform tests that touch the bank, regression or the release, 0 fail. **On the cut before it:** first load 0 bytes; the My Math Path journey in the emulator, 12 of 12.
- **Not run by me:** the whole platform suite, CI's browser jobs, publishing the release.

**For the owner:** "In four Algebra I regression questions, a line drawn through only the first and last points is marked right today. May we mark it wrong? A prediction or a line rounded to whole numbers would then be wrong too; tenths stay right."

## WHOLE-BANK-CHECKER on the newest main: its record is out of date

On `c31cb695c453` it applies (tree `70459882ba2f`, after the two SECURE-TEST patches), the ledger is 0, and no new fault shows: 148 known. But `wholeBankCheck.test.mjs` is red, 1 of 40, and the checker ends at 1: main's content fixes added or changed 132 questions whose answer no rule can work out. That is the tool doing its job. Somebody has to read those 132 answers and record them (`--accept-keys`, on a person's computer), and the patch needs a new cut. I have not read them.

## The newest main, `6cfea1a5890e`

It changes one server file, how a lesson is deleted (#952), and no patch of mine touches that. All of my open patches apply there as they are: the same list as below. All I did there was build the trees. For the two that come next: COMBINED-NINETEEN `bcf9723ed23c`, ONE-SUBMIT `046de57507c6`; the regression patch on SIMILAR-PROBLEM, `3720c0b7c027`.

## My open patches on `c31cb695c453`

All apply as they are. Rebuilt, and nothing run there but what is said above:

| Patch | Tree |
| --- | --- |
| COMBINED-NINETEEN `d2a546340d01…`; ONE-SUBMIT `f74d7552c546…` | `1c2e01e24fda`; `3248bb319759` |
| PATH-A; with PATH-B on it | `c25efd6c6dca`; `4e66b0ab6c11` |
| EXAM-PRACTICE-COMES-LATER; REPORT-SAVED-PATH-SETTINGS | `416058759ffd`; `84b6e4fe5ac7` |
| PASTED, REPAIR-IMPORT and the ledger record | `34b96815e235` |
| REVIEW-ASKS-FIRST; REVIEW-TITLE-ONCE; ASSIGNMENT-MENU-FITS | `1752737bbfd6`; `93a09e19c596`; `ee413a74f409` |
| CORRECT-KEEPS; STAAR; MAPPING; REGRESSION-TABLE | `6851d0cce675`; `840ad162d845`; `22a8513d18af`; `3e8cd75b7dab` |
| CALCULATOR; POINT-CARD; LOADING; MATH-SAMPLE; BUILDER | `136538079686`; `fe30420bf162`; `4210ff3397ed`; `3ba264c521e5`; `e12478a96924` |
| CASE-REVIEW; RECEIVED-COUNTS | `91989f217487`; `e9edcec3d33d` |
| LETTER-ALONE and its words; the goal lane's four | `c5cdd030f375`; `41665b8aa026` |

PATH-A and PATH-B read the bank, whose questions changed, so I ran their emulator journey again on that main, with both on: 10 of 10. The fullest skill still holds 102 questions, and the same 72 skills are blocked without them.

## COMBINED-NINETEEN and ONE-SUBMIT, the next re-cuts: read right, the verdict held

**Covers:** `claude/lane-polish-fixes-question-screen` at `2229a0ea2`, `slice-patches/`.

| Patch | sha256 | On `0d0883f236ff` | On `dc8f618d28a3`, newest |
| --- | --- | --- | --- |
| ONE-SUBMIT-IN-WORK-VIEW | `f74d7552c546733dc8b18d30c490ed98bdcba371a108393eaaffc7e9fab4ad6d` | `ee0d38044616` | `548960705a23` |
| COMBINED-NINETEEN | `d2a546340d01cede533ccb49b0049abf1ca28f99d659bc4511d834431d4b28b6` | `a2f3eca139df` | `0d86e7837b3f` |

Every tree the lane named is mine too. Everything below ran on the newest main, in CI's fonts with the math fonts loaded, in the sealed browser.

- **What changed since the cuts I confirmed:** one style rule, which makes the tool's own unseen Submit one pixel; one new check on every tool; and a sentence in the note. Nothing else, line for line. The other ten single patches I hold are the same bytes.
- **Stage 4, the CI job that was red, passes:** 26 tools each at chromebook, laptop and tablet-portrait, and at chromebook with ONE-SUBMIT alone.
- **I took the one-pixel rule out.** Stage 4 goes red at chromebook on exactly four tools: the function builder, step algebra, the interval number line and the mapping diagram, each "1 controls are clipped: Submit". The lane's new check goes red too, on those four and on systems of inequalities.
- **A screen reader is given exactly one Submit** in Work View, on all 32 kinds of question in the lane's check, at 1366 by 633. I read it from the browser's own accessibility tree.
- **A keyboard reaches exactly one Submit,** the one in the side list, on the 17 kinds where Submit is ready as the question opens. On the other 15 it is switched off until there is an answer, so Tab passes over it, and no hidden one is reached either.
- **Pressed there, it submits:** `oneSubmitInWorkView`, 178 checks, all pass. The fifteen other cases of that driver, 72 checks, all pass.
- **Also run on COMBINED-NINETEEN:** `tests/tools` and the 16 plain checks, all 0; ledger 0; 521 nearby platform tests, 0 fail; first load 0 bytes. On ONE-SUBMIT alone: ledger 0, 74 tests, 0 fail.

**Not run by me:** the whole platform suite (the lane's, on `0d0883f236ff`: 22,288 of 22,290, 0 fail) and CI's other browser jobs. Two earlier cuts were caught by those jobs and not by me, so I say no more than "read right" until they are in. The owner's questions are the same as before.

## LETTER-ALONE and the checker on the new main, whose marking changed

- **LETTER-ALONE-FINISHES** `cebaa97c8c26…` and its words `8ca1e400c053…`: tree `0416edcde57a`, ledger 0, `tests/tools` and the 16 plain checks all 0, 2,039 platform tests about algebra, solving and marking, 0 fail.
- **WHOLE-BANK-CHECKER** `d3d76b7b7b8c…` on the two SECURE-TEST patches: tree `9444bc20d2a4`, ledger 0, its 54 tests pass, and the checker finds the same 148 known faults and nothing new.
- Not run there: the whole platform suite and the browser jobs. Neither verdict changes.

## DEMO-ONE-PLACE: TAKE. And two more overlaps in the demo, older than it

**Covers:** `claude/lane-demo-sample-work` at `3e288dd5a`, `slice-patches/DEMO-ONE-PLACE.patch`, sha256 `963eedc7f70dfbd387f5258fee27c43d37355362ba79ab09443c32df6abb983f`. I laid all nineteen in the lane's order on the preview's `ed15adbac2ef`: tree `4033372bb9ef` before it and `4ec66e77fb74` with it, both the lane's. The preview has since moved to `68fc34b566df`; ON_NEW

- **It does what it says.** The two tests under way today now belong to Devon Ellis and Casey Brooks, who are in Period 3 and have no work and no place in the Live room.
- **Its test bites.** With the old two students put back, the new test is the one that goes red.
- **Two files, both under `tests/`.** The built app is byte for byte the same, 788 files, so the first load is 0.
- **Run:** ledger 0; the demo's own tests, 67 of 67; the check that opens every teacher screen, 62 screens at 1366 by 768, passes. Sealed browser, CI's text fonts; nothing tried a real host. The full platform suite is the lane's to finish.

### "Nobody else is in two places": not so

I read every record in the made-up school that ties a student to a time, about 18,400 times for 47 students: answers, saved drafts, Path sessions, practice tests, the Live room, tardies, supports. I did this for a school opened on ten different days. The two test takers are clear on all of them, and no practice test overlaps anything. Two other overlaps were there before this patch:

1. **37 students answer two lessons at once.** "One-Step Equations" and "Solving for a Variable" were both done in the same class on the same day, from the same second. For one Period 3 student, question 1 of both is stamped 10:32:00 and question 2 of both 10:35:24. If the school opens on a Tuesday it is 110 overlaps, because a third lesson falls on that day too. The plan gives these lessons the same days (`plan.js`, `STATE_WORK`), and `build.mjs` starts each at the same bell.
2. **Quinn Tran finishes two Path sessions at the moment the school opens,** both stamped 11:00, while in the Live room since 10:55. The two sessions are written by hand on the preview itself (`demoSchoolStates.js`).

**Would a visitor see it?** Only by reading the times of two lessons side by side. No screen check says anything about it, and I did not look for a screen that shows both.

**A cure, tried,** for the demo lane if the lead wants it. It gives each of the three lessons its own part of the class and of the evening, and puts Quinn's sessions at 10:00 and 10:20. All 67 demo tests still pass. On seven opening days no overlap is left, but for one student on one of them (18 December), whose late work for one lesson runs into the next one that evening.

```diff
diff --git a/tests/browser/teacherWorkflow/demoSchoolStates.js b/tests/browser/teacherWorkflow/demoSchoolStates.js
index 1d9d25d29..e6681b4c0 100644
--- a/tests/browser/teacherWorkflow/demoSchoolStates.js
+++ b/tests/browser/teacherWorkflow/demoSchoolStates.js
@@ -129,7 +129,7 @@ const addWeeklyPath = (fixture, now) => {
   };
   [4, 3].forEach((correctQuestions, index) => {
     fixture[`pathSessions/demo-${studentId}-${index + 1}`] = {
-      studentId, status: 'completed', completedAt: now, weekKey, weeklySlotKey: sessions[index].weeklySlotKey, weeklySlot: index + 1,
+      studentId, status: 'completed', completedAt: now - (60 - index * 20) * 60_000, weekKey, weeklySlotKey: sessions[index].weeklySlotKey, weeklySlot: index + 1,
       sessionKind: 'practice', target: { alignmentKey: `texas:${sessions[index].teksCode}` }, summary: { completedQuestions: 5, correctQuestions },
     };
   });
diff --git a/tests/browser/teacherWorkflow/demoWork/build.mjs b/tests/browser/teacherWorkflow/demoWork/build.mjs
index 52794ac70..e54f9860b 100644
--- a/tests/browser/teacherWorkflow/demoWork/build.mjs
+++ b/tests/browser/teacherWorkflow/demoWork/build.mjs
@@ -119,10 +119,12 @@ const statesWork = ({ school, now }) => STATE_WORK.flatMap(({ name, daysAgo, stu
       school[`grades/${id}`] = { ...school[`grades/${id}`], gradesByAssignment: marks };
       Object.keys(school).filter((path) => path.startsWith(`grades/${id}/responseInspectionEvidence/${assignment.id}__`)).forEach((path) => { delete school[path]; });
     });
-    const inClass = at(day, BELLS[classId].classwork);
+    // Two of these can fall on one day: each has its own part of the class and of the evening.
+    const turn = ['late', 'held'].indexOf(name) + 1;
+    const inClass = at(day, BELLS[classId].classwork) + turn * 14 * MINUTE;
     const plan = planned({ id: assignment.id }, LESSONS.length + index, entries);
     return classWork({
-      school, assignment, entries, classId, starts: (place) => ({ classwork: inClass, quiz: inClass, practice: at(day, '17:05') + (place * 7 % 50) * MINUTE }),
+      school, assignment, entries, classId, starts: (place) => ({ classwork: inClass, quiz: inClass, practice: at(day, '17:05') + (turn * 60 + place * 7 % 50) * MINUTE }),
       planOf: (student, place) => (students[student.id] ? { tries: students[student.id] } : { ...plan(student, place), late: false }),
     });
   });
```

A search like this would hold it better than a test for two named students. It is the lead's choice whether that is worth having.

## My open patches on the newest main, `dc8f618d28a3`

Main moved at 15:09 UTC, and it changes how answers are checked. Every open patch of mine still applies as it is. I rebuilt the trees and ran nothing there yet:

| Patch | Tree |
| --- | --- |
| PATH-A; with PATH-B on it | `08de76e2e0da`; `8c10bb8ccb75` |
| EXAM-PRACTICE-COMES-LATER | `58f4e7929175` |
| REPORT-SAVED-PATH-SETTINGS | `6a4427d7a415` |
| WHOLE-BANK-CHECKER, on the two SECURE-TEST patches | `9444bc20d2a4` |
| PASTED, REPAIR-IMPORT and the ledger record | `14ee9102b4ae` |
| REVIEW-ASKS-FIRST; REVIEW-TITLE-ONCE; ASSIGNMENT-MENU-FITS | `1dbddf0a4aac`; `a9131eba7af4`; `c36a904fed3e` |
| CORRECT-KEEPS; STAAR; MAPPING; REGRESSION | `47f5ac38fe52`; `6ecd5d89f51f`; `81e373c73fe3`; `442ebef28312` |
| CALCULATOR; POINT-CARD; LOADING; MATH-SAMPLE; BUILDER | `7b1e5ad986a9`; `96e6a7af0c5a`; `ffb2350a3eba`; `6db6a6c7e678`; `4c72e14a157d` |
| CASE-REVIEW; RECEIVED-COUNTS | `67439e829167`; `46f49d0f5d44` |
| LETTER-ALONE and its words; the goal lane's four | `0416edcde57a`; `809b461ffd7e` |

LETTER-ALONE and the checker read how answers are marked, so those two need running there before they land.

## The font: which of my results were measured in the wrong one

Every browser result and picture of mine before 14:20 UTC on 23 December was drawn in Inter. CI draws most student and teacher screens (`"Segoe UI", sans-serif`) in Liberation Sans, which is narrower than Inter, and text that asks for `system-ui` in DejaVu Sans, which is wider. So a layout result in Inter says little about CI, whether it passed or failed. (I first wrote that CI's font is simply wider. That was wrong.)

My sealed browser now always uses the repository's own `tests/browser/support/ciFonts.conf`. I asked the browser which font it draws for each list in the shared rig's table, and every one CI's font is known for is the same.

**No verdict of mine held, changed or blocked a patch because of a layout red seen in Inter.** The polish notes about layout were seen in Inter and have not been looked at again.

**The math fonts were right all along.** The second font fault, formulas drawn in a stand-in serif, comes from sharing `node_modules` through a symlink. None of my trees does: each has its own hard-linked copy. In the teacher-workflow harness the STAAR question loaded KaTeX's own fonts and nothing was refused. No result waits for this.

**Run again in CI's font. All pass, and every figure I had given for the menu and the STAAR card is the same:**

| Verdict | What was measured | Now |
| --- | --- | --- |
| ASSIGNMENT-MENU-FITS `8303e9a1fd55…` | Journey M, with all three assignments patches on `0d0883f236ff` | passes at 1366, 1440 and 1024 wide. On main without the menu's fix it goes red |
| the same | My own table of 72 openings, on the older trees I first used | the same table: at 1366 by 768, 0 of 9 hide an action; at 1366 by 600, 9 of 9 still hide the last two until scrolled |
| REVIEW-ASKS-FIRST, REVIEW-TITLE-ONCE | `setupGuardJourneys.mjs`, same tree | passes, desktop and phone |
| STAAR-TASK-CARD-PINNED | The card against the header, at six window and text settings and six browser font sizes | no gap; nothing in the menu covered; at the largest size it still covers 6 px of empty edge |
| The other single patches of the question screen, and ANSWER-BOX-EMPTY | Fifteen of the shared driver's cases (72 checks), figure descriptions (26), unanswered choices (77), the accessibility scenes and the names check, all on the old COMBINED-NINETEEN over `0d0883f236ff` (tree `31d96c3926ba`) | all pass |
| The given week, and its wording patches | The teacher and student detail tabs, on `c9734b4b6bbe` | 44 pass |
| EXAM-PRACTICE-COMES-LATER | The page with the new sentence, on `0d0883f236ff` | the same words, no sideways scroll |
| GRAB-THE-GRAPH 01 and 02 | The lane's whole browser check, on `3c11bfcefb1f` as I took it | 58 of 58 |

**Still measured only in Inter, so not counted until run again:**

- **PACING-PLAIN-WORDS:** that the new labels fit on one line.
- **CORRECT-KEEPS-THE-WORK:** that, at 1366 by 633, "Correct! This question is complete." is below the screen. Its own case passes in CI's font; this one figure was not taken again.
- **WORKSHEET-1, 2 and 3:** where a page breaks and whether a key fits it. The worksheet audit holds these now.
- **SOLVER-SUPPORT, 5B to 5E:** how the panel looks. Its answers, focus and keyboard are behaviour.

My TAKE on WORKSHEET-3 rested on its page breaks, so **it waits** until they are measured in CI's font. The other three did not rest on these figures.

**Behaviour or data only, so they stand, drawn in Inter:** TEST-SCRATCHPAD, RECEIVED-COUNTS, CASE-REVIEW, CCMR-COUNTS, Q253, WEEKLY-PATH-SETTINGS, LETTER-ALONE, SOLVED-BOARD-WORDS, the Question bench and Honors mix patches, DEMO-TRUE-SCREENS (its pictures are in Inter).

COMBINED-NINETEEN and ONE-SUBMIT stay void. Their re-cuts will be read in CI's font from the start.

**Found on the way: GRAB-THE-GRAPH no longer applies.** Patch 01 is refused on `0d0883f236ff`, in `vite.config.js` and in one plan page. It needs a re-cut, which it needed already for the change I asked for.

## The two review re-cuts, beside main's new saving rules: CONFIRMED, TAKE once the owner says yes to the look

**Covers:** `claude/lane-polish-fixes-assignments-library` at `aaeb29e99`, `slice-patches/assignments-library/`, on main `0d0883f236ff`. Every tree is the lane's.

| Patch | sha256 | My tree |
| --- | --- | --- |
| REVIEW-ASKS-FIRST | `d37b66c0333a737acd4e31834914834bdb3903ce3e14c0e7ce5c8b44be60c884` | `08f05406d34a` |
| REVIEW-TITLE-ONCE | `dcf2fcae8952c0439dad57caa10292bd54fd5a8c20536dbefb325ee442aca0a0` | `c0062c213c56` |
| ASSIGNMENT-MENU-FITS, unchanged | `8303e9a1fd55…` | `b6201aa9e5c0` |
| all three | | `57048d6b514d` |

- **The same lines as the cuts I took.** I compared every line added and removed. Only the ledger's records differ, for main's #944.
- **The lane had not driven them beside #944, so I did.** #944 makes an existing lesson's review refuse to save what student work stands on, and say why. Main's own browser check of that (`setupGuardJourneys.mjs`) passes at 1366 by 768 and on a phone with all three patches on. It goes Assignments, the lesson's menu, Review / Edit Setup. I also looked at the pictures: the title and dates come first, and the red "Nothing was saved" sits above the buttons and covers neither.
- **Run on the three together:** ledger 0 on each; `tests/tools` and the 16 plain checks, all 0; 1,120 platform tests in the 93 files that name these screens and the ledger's, 0 fail; the menu's own journey, passed at both widths. Browser work was sealed: the proof calls to real Firebase hosts were refused and logged, and the pages made none.
- Not run: the whole platform suite and CI's other browser jobs on this main.
- **Left over, not a fault of the patch:** Review / Edit Setup still says the title twice. It is in the polish notes, and the same small change would mend it.

## REPORT-SAVED-PATH-SETTINGS, the fourth cut: CONFIRMED, TAKE

**Covers:** `claude/lane-whole-bank-checker`, `slice-patches/REPORT-SAVED-PATH-SETTINGS.patch`, sha256 `0e2a3ef21070b1147c5fe79f3f19c3d516333d3c95785db13cd871475b8c260c`, on main `0d0883f236ff`. My tree is `707c38dba51e`, the lane's.

- Against the third cut only `tests/platform/savedPathSettingsReport.test.mjs` differs, and only by the two changes I asked for.
- Each of the six choices taken out of the count goes red, and so does the week-start reason shown for every lock.
- **Run on this tree:** ledger 0; 51 platform tests of the report, the operator tools and the ledger, 0 fail; `tests/tools`, 2,031 pass, 0 fail. The 16 plain checks and the real command in the emulator were run on the third cut, whose tool is the same, and not again.
- Not run: the whole platform suite, CI's browser jobs, a real project.

## REPORT-SAVED-PATH-SETTINGS, the third cut: TAKE WITH CHANGES, one test

**Covers:** `claude/lane-whole-bank-checker`, `slice-patches/REPORT-SAVED-PATH-SETTINGS.patch`, sha256 `863832375560239bd0b044f35aa0236ff5cfba14790e119e3891758fe3489810`, on main `0d0883f236ff`. My tree is `75c5d3a8ba72`, the lane's.

- **The tool is right.** Against the second cut one line of it differs: "1 other choices changed" now reads "1 other choice changed".
- **The three cases are three tests**, and each is red on the first cut's code, as the lane says.
- **The split let something go.** The one test it replaces also held that "teacher selects" and a saved week start are counted as choices. Now either can be taken out of the count and all nine tests pass. The college readiness choice and the test picked were never held at all.
- **The change, tried:** one test for all six choices, and the raised class's line checked to its full stop, which closes the small gap I named on the second cut. With it ten of ten pass, and each of the six choices taken out, or the week-start reason shown for every lock, goes red.

```diff
diff --git a/tests/platform/savedPathSettingsReport.test.mjs b/tests/platform/savedPathSettingsReport.test.mjs
index 7faebc384..e6fc2e9ae 100644
--- a/tests/platform/savedPathSettingsReport.test.mjs
+++ b/tests/platform/savedPathSettingsReport.test.mjs
@@ -82,7 +82,7 @@ test('each kind of saved setting is described, and what it would do', async () =
   assert.match(lines, /Class moved \(grade8\)\n {2}position: window 5 of 8\. Would start to work\.\n {2}skills: 2 hidden, 1 made a priority, oldest from 2026-08-20, 1 past their end date\. Would start to work\./);
   assert.match(lines, /Class algebra \(algebra1\)\n {2}position: window 3 of 8\. No effect: this course follows the district calendar\./);
   assert.match(lines, /Class byPeriod \(grade6\)\n {2}position: window 2 of 8/, 'a setting kept under the class\'s period is that class\'s');
-  assert.match(lines, /Class raised \(grade7, ARCHIVED\)\n {2}weekly goal: 6, where the default is 4\. LOCKS STUDENTS OUT/);
+  assert.match(lines, /Class raised \(grade7, ARCHIVED\)\n {2}weekly goal: 6, where the default is 4\. LOCKS STUDENTS OUT of each new week today\./);
   assert.match(lines, /Class honors \(algebra1, Honors\)\n {2}weekly goal: 5, where the default is 5\. Already in use\./);
   assert.match(lines, /Class lowered \(grade8\)\n {2}weekly goal: 3, where the default is 4\. Already in use\. Also 2 skills chosen by the teacher/);
   assert.match(lines, /Saved for EVERY class: skills: 1 opened, oldest from 2026-10-05\./);
@@ -105,6 +105,12 @@ test('a due day or Intervention mode saved alone is listed as something that wou
   }
 });
 
+test('each weekly choice a class can have saved is counted', () => {
+  for (const saved of [{ selectionMode: 'hybrid' }, { ccmrExpectation: 'recommended' }, { framework: 'act' }, { dueDayOfWeek: 5 }, { weekStartsOn: 0 }, { interventionMode: true }]) {
+    assert.equal(oneGoal(saved).goal.otherChoices, 1, JSON.stringify(saved));
+  }
+});
+
 test('a class whose teacher chooses every session is not called locked out: the server takes its shorter week', () => {
   const { goal, line } = oneGoal({ sessions: 6, selectionMode: 'teacherSelected' });
   assert.equal(goal.locksOutToday, false);
```

**Run on this tree:** ledger 0; 50 platform tests of the report, the operator tools and the ledger, 0 fail; the real command in the emulator, every document unchanged; `tests/tools` and the 16 plain checks, all 0. Once this change is in, I will read the new cut only as a difference from this one.

## REPORT-SAVED-PATH-SETTINGS, the second cut: not to be used, replaced by the third

This was confirmed before the third cut came. Kept as the record of what I read.

**Covers:** `claude/lane-whole-bank-checker`, `slice-patches/REPORT-SAVED-PATH-SETTINGS.patch`, sha256 `284027e227e18b107d5bedf68adccc9645368ee9b7b3a6013507b0800d1e8d26`. My tree on `474dd9eef5ed` is `12f2afa8c5d5`, the lane's. On `0d0883f236ff`, newest, it is `d61bcd29b582`; everything below ran there.

- **All of my change is in**, unaltered. I compared the re-cut with the first cut plus my diff. Only the lane's two additions differ, and both are right: a class locked out by its week start now says why, and the count line says "weekly settings", since it is no longer only the goal.
- One expectation of the lane's own new test moved with that count line, word for word and as strict. No check of main's was edited.
- **Broken by me:** each of the three changes undone, the reason taken away, a period's setting put before the class's own, and overrides kept under a period dropped. All seven went red.
- **One small gap, not a condition:** with the week-start reason shown for every lock, a class locked out only by six sessions would be given the wrong reason, and no test goes red. Ending the check of the raised class at `new week today\.` in `tests/platform/savedPathSettingsReport.test.mjs` would close it.
- **Run:** ledger 0; 48 platform tests of the report, the operator tools and the ledger, 0 fail; the real command in the emulator, 1 of 1, every document unchanged after it; `tests/tools` and the 16 plain checks, all 0.
- The lane ran the three weekly cases against the real server call in the emulator, and says that Sunday's week start is refused. I did not repeat that.

## The two My Math Path patches, the sentence, the report, the checker and the ledger record

**Covers:** `claude/lane-whole-bank-checker` at `3b82dd845`, five patches in `slice-patches/`, and `claude/lane-polish-fixes-assignments-library` at `5f9c38f68`, one patch. All applied from scratch. On `c9734b4b6bbe` and `5e709c6d28ac` every tree is the lane's. Main moved twice more while I read, so I applied them again.

| Patch | sha256 | On `5e709c6d28ac` | On `0d0883f236ff`, newest |
| --- | --- | --- | --- |
| PATH-A | `7c7bd8aebab033efd357e6686b4bfc1776b1a494fd8bbe9681047308af1dfed9` | `ec149f0bb965` | `2baae5748deb` |
| PATH-B on A | `fd87beebdfc954d9cd94fdfffc1c5128d7e7bce877d4da1995cbe6ed107aa57b` | `ce4a73ef2e11` | `b67a6cd121d7` |
| the sentence | `4735afb9e206a9123e087f7eb83b6e251c37d70f04c53f9c61c6a6d7483187c9` | `7cc8d3c6f2f9` | `430fafe4c783` |
| the report | `b8afdd3c003ba1bae16dc85b5934a064a681d88d177a6c3b78d11d19f26ad449` | `93845abb9b9b` | `986fb91b7b28` |
| the checker, on the two SECURE-TEST patches | `d3d76b7b7b8c03fe3289e6470241b02f83731f9024b5dc5ed32936bab425a63f` | `c97b9d40d977` | `1919e6dcd680` |
| PASTED, REPAIR-IMPORT, then the ledger record | `38e5595f2b3b4ca5050aa96aa028fe13e8edbbd48a363ef51e43f717e92fbe03` | `d514fca3a623` | `64a34f758ceb` |

**Run by me, everything above together:**

| On | What | Result |
| --- | --- | --- |
| `480698680928`, tree `487b75d7ce16` | `tests/tools` and CI's 16 plain checks | all 17 at exit 0 |
| the same | the whole My Math Path journey, emulator | 23 pass, 0 fail, 0 skipped |
| the same | the platform tests near these patches | 2,252 pass, 0 fail, 0 skipped |
| `0d0883f236ff`, tree `7b7e9eb5e7a1` | switch ledger | 0 |
| the same | first load by content, names held still | 0 bytes on all three pages, no file changed |
| the same | `tests/tools`, the 16 plain checks, seven test files of these patches | all 17 at exit 0; 45 pass, 0 fail |

Not run: the whole platform suite on these trees, CI's browser jobs, a real project. The two SECURE-TEST patches, PASTED and REPAIR-IMPORT are not judged here.

### PATH-A: TAKE, on the integrator's word and the owner's yes

- **The fault is real.** I counted the built-in bank myself: 226 skills, 157 of them with over 40 questions. On 72 of those (28 in Grade 6, 22 in Grade 7, 22 in Grade 8) no course question is among the first 40. No other skill loses any course question today, so nothing else changes for a student.
- **The limit is in every limited read by skill** in `mathPathFunctions.js`: four of them. The other reads by skill there have no limit. Live Challenge reads a random page of 100 by its own rule, over the whole skill, and is not part of this fault.
- **The test bites.** The fullest skill holds 102. A limit of 101 goes red and 102 passes. Each of the four reads put back to 40, one at a time, goes red.
- **The journey bites.** With the limit back at 40 (and B on): 28, 22 and 22 course skills refuse, the same 72.
- **What it does not hold:** the count is of the built-in bank only. Questions a district adds could one day pass 200 on a skill, and no test would say so.

### PATH-B: TAKE, only after PATH-A, on the integrator's word and the owner's yes

- **B without A is refused:** the patch does not apply. If somebody forced it, 24 of 71 SAT skills, 144 of 223 TSIA2 skills and 63 of 146 ASVAB skills would say "Start" and refuse. The journey goes red on all three.
- **The course part of the index is unchanged**, field for field, in all five courses. The stored record grows from about 250 KB to about 350 KB, under the 1 MB limit.
- **It opens a lot.** Today no exam skill is open. After the next rebuild of the index, the College & Career page can offer this many skills:

| | Digital SAT | ACT | TSIA2 | ASVAB |
| --- | ---: | ---: | ---: | ---: |
| Grade 6 | 0 | 45 | 45 | 40 |
| Grade 7 | 0 | 40 | 40 | 28 |
| Grade 8 | 0 | 43 | 43 | 34 |
| Algebra I | 42 | 49 | 47 | 30 |
| Algebra II | 29 | 48 | 48 | 14 |

- The index also marks 39 more SAT skills as open, nearly all in Grades 6 to 8. The SAT map leaves them out, so the page does not offer them.
- It has no switch, and it takes effect when the index is next rebuilt, not when it is deployed. **Going back:** undo B, rebuild the index, and only then undo A. Undoing A first brings the refusals back.
- **For the owner:** "May students now open SAT, ACT, TSIA2 and ASVAB practice in My Math Path? Today it is closed for every skill."

### EXAM-PRACTICE-COMES-LATER: TAKE, once the owner says yes to the sentence

- The new line is reached only for a skill the class's calendar has not come to. A skill the exam leaves out still says so. With the line off, three of its four tests go red.
- **On screen:** the real College & Career page on a test page, 1366 by 768, sealed browser (it refused and logged the proof calls to real Firebase hosts, and the page made none). A made-up Grade 8 student at the start of the year searched 8.7A, 8.8C and "volume". Every row reads the new sentence, none says "not part of", and nothing scrolls sideways. These rows show only through the search box.
- It shows nothing new until exam practice is open, so it belongs with PATH-B.
- **For the owner:** is this right? "Your class reaches this later in the course. ACT practice for it opens as you get closer."

### REPORT-SAVED-PATH-SETTINGS: TAKE WITH CHANGES

It keeps the lead's conditions: it reads three settings documents and five fields of each class, refuses unless the project is typed twice, says first what it reads, shows ids and counts, and writes no file. **What it says is not yet right in three places:**

1. **Two settings are left out.** The teacher's screen also saves a due day and Intervention mode. A class with only one of those reads "Already in use" and nothing more, though it would start to work. This list exists to show exactly that.
2. **A false alarm.** Six sessions with "teacher selects" reads "LOCKS STUDENTS OUT". The server accepts a shorter week there (`weeklyPathSlotAuthority.mjs`, `shortWeekReason`).
3. **A missed lock.** A saved week start other than Monday does lock students out, because the server refuses the week's date. No screen sets it, so it may be on no class. I read this in the code and did not run it.

**The change, tried.** With it all seven tests pass, and the three classes above read correctly:

```diff
diff --git a/scripts/lib/savedPathSettings.mjs b/scripts/lib/savedPathSettings.mjs
index da6a979d4..fe9a9acd3 100644
--- a/scripts/lib/savedPathSettings.mjs
+++ b/scripts/lib/savedPathSettings.mjs
@@ -9,7 +9,7 @@
 // tests/platform/savedPathSettingsReport.test.mjs fails if one is added.
 import { normalizeClassPacing } from '../../src/platform/path/curriculumPacing.js';
 import { hasDistrictUnits } from '../../src/platform/path/districtUnits.js';
-import { WEEKLY_GOAL, normalizeWeeklyGoalConfig } from '../../src/platform/path/weeklyPathGoal.js';
+import { SELECTION_MODE, WEEKLY_GOAL, normalizeWeeklyGoalConfig } from '../../src/platform/path/weeklyPathGoal.js';
 
 export const SETTINGS_DOCUMENTS = Object.freeze({
   pacing: 'settings/classPacing',
@@ -70,9 +70,10 @@ const describeGoal = (raw, honors) => {
   return {
     sessions: saved.sessions,
     usual,
-    locksOutToday: saved.sessions > usual,
+    // The server takes a shorter week when the teacher selects every session, and refuses any week on another start day.
+    locksOutToday: (saved.sessions > usual && saved.selectionMode !== SELECTION_MODE.TEACHER_SELECTED) || saved.weekStartsOn !== plain.weekStartsOn,
     chosenSkills: saved.pinnedSkills.length,
-    otherChoices: ['selectionMode', 'ccmrExpectation', 'framework'].filter((name) => saved[name] !== plain[name]).length,
+    otherChoices: ['selectionMode', 'ccmrExpectation', 'framework', 'dueDayOfWeek', 'weekStartsOn', 'interventionMode'].filter((name) => saved[name] !== plain[name]).length,
   };
 };
 
diff --git a/tests/platform/savedPathSettingsReport.test.mjs b/tests/platform/savedPathSettingsReport.test.mjs
index 27925b89c..3e5504b76 100644
--- a/tests/platform/savedPathSettingsReport.test.mjs
+++ b/tests/platform/savedPathSettingsReport.test.mjs
@@ -91,6 +91,22 @@ test('each kind of saved setting is described, and what it would do', async () =
   assert.doesNotMatch(lines, /Class nothing/);
 });
 
+test('every weekly choice the teacher\'s screen saves is counted, and a lock is said only where there is one', () => {
+  const made = (id) => ({ id, period: `P ${id}`, course: 'grade8' });
+  const goals = { due: { dueDayOfWeek: 5 }, intervention: { interventionMode: true }, chosen: { sessions: 6, selectionMode: 'teacherSelected' }, sunday: { weekStartsOn: 0 } };
+  const { rows } = summarizeSavedPathSettings({ pacing: {}, overrides: [], goals, classes: Object.keys(goals).map(made) }, { now: NOW });
+  assert.deepEqual(rows.map((row) => [row.id, row.goal.otherChoices, row.goal.locksOutToday]), [['due', 1, false], ['intervention', 1, false], ['chosen', 1, false], ['sunday', 1, true]]);
+});
+
+test('a class\'s own setting wins over its period\'s, and an override kept under its period is its own', () => {
+  const { rows: [row] } = summarizeSavedPathSettings({
+    pacing: { one: { currentWindow: 5 }, 'Period 1': { currentWindow: 2 } }, goals: {},
+    overrides: [{ classId: 'Period 1', skillId: 'teks:8.2A', action: 'hide' }], classes: [{ id: 'one', period: 'Period 1', course: 'grade8' }],
+  }, { now: NOW });
+  assert.equal(row.pacing.currentWindow, 5);
+  assert.deepEqual(row.overrides.counts, { hide: 1 });
+});
+
 test('names are shown only when asked for, and a teacher\'s note never', async () => {
   const found = await report();
   const plain = reportLines(found).join('\n');
```

The second new test also closes a gap: before it, I could make a period's setting win over the class's own, or drop overrides kept under a period, and every test still passed. Both now go red.

**My other breakages:** 15 of 18 went red in the platform test as cut (the three that did not are the two in the gap above and a write whose name is put together from pieces). That write is caught in the emulator test, which compares every document before and after.

### WHOLE-BANK-CHECKER, newest cut: CONFIRMED, TAKE

- Against the cut I took, two lines differ and no code: one recorded answer, and one fault off the known list. Both are the Grade 6 inverse question, which main has since put right. It now asks for the additive inverse, and its key is a + (−a) = 0, which is correct.
- The checker ends at 0: 148 known faults, 0 new. Its tests: 54 pass. Ledger 0.
- With that question given a wrong answer, the checker names it as NEW. So taking it off the list was needed.
- **A limit to know:** putting the old recorded answer back stays green, by design. The record guards only the answers no rule can work out, and a rule works this one out.

### LEDGER-REPAIR-PAIR-TOGETHER: TAKE, only in one pull request with its two partners

- With PASTED and REPAIR-IMPORT in one pull request the ledger ends at 1 without this record and 0 with it. It refuses to apply on either alone.
- **The new row's words are true of both:** a reply that would move the question is refused in the question editor and in the Repair Center. Both notes it points to are there. The part of the old words about where the reason is shown is still recorded, beside `AssignmentQuestionEditorBase.jsx`. Nothing else in the folder moves.
- If the two go in separate pull requests, leave this one out.

## Checks on my open patches, on `c9734b4b6bbe`

| Tree | `tests/tools` and 16 plain checks | Whole platform suite |
| --- | --- | --- |
| LETTER-ALONE-FINISHES re-cut and its words | all 0 | 22,227 run: 22,224 pass, 1 fail, 2 skipped |
| RECEIVED-COUNTS, CASE-REVIEW, Q253, ASVAB-FIVE, HONORS-MIX, TEST-SCRATCHPAD, CCMR-COUNTS, QUESTION-BENCH-READS, the checker's last cut | all 0 | **not finished**: stopped at its time limit after about 21,300 tests, 1 fail |
| the goal lane's four | all 0 | not run by me; the lane reports 0 fail |

The one failure is the same in both and is this container's, not a patch's: "over past pull requests, the affected set includes every test" needs the full history, and fails here on main alone too.

## The question screen's second re-cuts, and three from the assignments lane: CONFIRMED

**Covers:** `claude/lane-polish-fixes-question-screen` at `3fd579ad06e4` and `claude/lane-polish-fixes-assignments-library` at `5f9c38f68`. Every tree is mine, applied from scratch, and those the lanes gave match.

| Patch | sha256 | On `c9734b4b6bbe` | On `5e709c6d28ac` |
| --- | --- | --- | --- |
| COMBINED-NINETEEN | `3a0e226db4b7b83f81976d686db31fbc4695dbe55fd9aaf4d0cd9ed63afbab59` | `4f392b7ffe31` | `19483697d560` |
| ONE-SUBMIT-IN-WORK-VIEW | `1437731fcc4746cd74898747be4b82cdf3efae3c9f98bce17b90417f68585b60` | `008c6303e7c1` | `911ff2845c52` |
| BUILDER-OPENS-EMPTY | `718bcb41569e8d543d6534ced5586440bf9f29b94b7b6495afc19f6e742243a1` | `963707ab9413` | `65d9013ad883` |
| CORRECT-KEEPS-THE-WORK | `2a8d30bb1264803af629deeaeaa932734da5edfe8bd825cdedc9d668fb13cb38` | `b0c8fc0ebe74` | `26f0fea2faae` |
| STAAR-TASK-CARD-PINNED | `5e50ea38d115a92b687902f192c274f5b1d1fafe54188873cb04f32e88da2a45` | `c16f9d8d44c8` | `7fadc69f9383` |
| MAPPING-CIRCLES-IN-THE-OVAL | `f138404e8bfb18c8d6d226da4c4ba4511df2c244c93fb16e8256cfebfc395ff2` | `ced8bb6fc86e` | `0f52ca0f368a` |
| REGRESSION-TABLE-DRAWN | `7752cb25272b1adbf6cf352efe06343cf7bed397083b15aac6719473c1b05de3` | `57a7420246e9` | `cacc3b5ff507` |
| CALCULATOR-POINT-HINT | `2040cb1e2ba912f1c9e6a05d53039988a8395b1611d21ee5296d2b401049d14c` | `e24ed488e776` | `15a0e7c61c75` |
| POINT-CARD-SAYS-X-ONCE | `e593269c9b8cca31a109c113c6fbf42352514b0aa0be56ad77102b488c174e89` | `784ea907e424` | `a96af797a740` |
| LOADING-THE-TOOL | `c0638cee0dafd4adbc1fb8b084a95af4676d4ae6f3b43f47e3c294e0a90ff654` | `cef5a95d5277` | `8fa86b3e961d` |
| MATH-SAMPLE-PALE-IN-DARK | `597c6c91ad44df4a359d69ad8ed07a895d56171647f3044c133dedad33fd961b` | `ccac43db817d` | `187ce70c814d` |
| REVIEW-ASKS-FIRST | `e34352b38b5278dcb1efbb85b4766d9ecc132c916f5c3e3c424eb6d6bf0c6007` | `6ba7eabf62dd` | `be359ffe4703` |
| REVIEW-TITLE-ONCE | `a7e0900e8d42db0bfef954e4ee337e8d3f9692e893ff1734d071b1b1de7dfc7c` | `6f874aee36da` | `32266d6124e5` |
| ASSIGNMENT-MENU-FITS | `8303e9a1fd556bb57e3767959406df9f04d290b16229cd1a1fa0be412325926f` | `4c878ea55ced` | `efa78a45a3f1` |

**What changed.** I compared each patch line by line with the one I had read.

- **My three changes are in,** as I wrote them, and COMBINED-NINETEEN is still the sum of its parts outside the shared browser driver and the ledger papers.
- **BUILDER-OPENS-EMPTY had a real fault, and I missed it.** Its new line hid "Choose a graph type to draw your relation." where the student must choose one. I had read that line and not seen what it cost. CI's `unansweredChoiceGates.mjs` found it for the lane. Both lines show now. With the old line put back, that check and the patch's own case both go red.
- **`tests/browser/figureDescriptions.mjs`, one step, is an edited CI check,** and I had missed that the first cut turned it red. It read whether the example fits inside the box. It now reads, for both boxes, that the line above gives an example, is whole, on the screen and not covered, and that the box is empty. Main's own copy on the patched app: red at that step only, 25 others pass. The new one: 26 pass. I broke it two ways, the example back in the box and the line without its example: red each time. It is stricter than main's, which read one box and nothing about what covers it.
- **`algebra1Module3InequalityLessons`** now also refuses an example inside the box: stricter.
- CORRECT-KEEPS-THE-WORK, STAAR, MAPPING-CIRCLES, REGRESSION-TABLE and MATH-SAMPLE are the same lines as before. CALCULATOR, POINT-CARD and LOADING gain only a table in their notes.
- REVIEW-ASKS-FIRST gains the one line I asked for; with the panel ignoring its level it goes red. REVIEW-TITLE-ONCE is the same lines; with the title put back twice its own test goes red, which I had not tried before. ASSIGNMENT-MENU-FITS renames its journey from L to M, because main took L.

**What I ran on COMBINED-NINETEEN over `5e709c6d28ac`:** `tests/tools` and CI's 16 plain checks, every one exit 0; the switch ledger exit 0; 239 tests in the platform files it touches; six browser cases, 145 checks, `oneSubmitInWorkView` among them; first load 0 bytes. The lane's own: the whole of `tests/platform` on `c9734b4b6bbe`, 22,221 run, 0 failed. **Still to come from the lane: CI's browser jobs on this cut.** Two of them had caught what I had not, so I wait for those before calling it done.

ANSWER-BOX-EMPTY-UNDER-EXAMPLE alone (`fab13362e842…`) is audit three's now. The builder's words for the owner gain nothing new: "Choose a graph type to draw your relation." is main's.

## Edited checks, the look-back, part 2, and a correction to part 1

**WORKSHEET-2, first cut `13b236a05448…`: weaker, and part 1 said it was not.** Its audit found this and I did not. Three of main's tests were pointed at a plain function beside the export the app calls. I had broken the plain function. Broken in the export instead (the student's name dropped and the first question lost), all 19 tests pass on the first cut, and `answerKeyAnswersEveryQuestion` passes too. On the re-cut, `3acdf64ebbfb…`, 4 go red. Outside `tests/` the two cuts are the same. The first cut is withdrawn by its lane.

**REVIEW-ASKS-FIRST `1aeaba4d5d9b…`: weaker.** `accessibilityNamedControls.test.mjs` used to read the level of the heading inside `RepresentationAudit.jsx`. The new expectation reads only the level that panel is given. With the panel ignoring it, the edited check passes; the same kind of fault on main is red. The patch's own new test does catch it, so it would not have got through. *Change*, just before the comment "A part of a step, drawn by a component of its own":

`assert.deepEqual([...read('src/components/teacher/RepresentationAudit.jsx').matchAll(/<h[1-6]\b[^>]*>/g)].map(([tag]) => /aria-level=\{headingLevel\}/.test(tag)), [true], 'RepresentationAudit draws its heading at that level');`

Tried on its own base: 27 pass; with the fault, red.

**As strict as before**

| Patch | Edited check | Main's copy on the patched app | Broken alone |
| --- | --- | --- | --- |
| LOADING-THE-TOOL `62c422071892…` | `draftEditTime`, `draftPersistence`, `warmupReopenDraft`, `workViewMatrix`, `everyQuestionRenders`, `warmupReopenJourneys` | not run | a tool that never loads: exit 1 each. As delivered: four exit 0; `draftPersistence` red on one timing limit, with other work on the machine; `workViewMatrix` did not finish in 200 seconds |
| | `familyPinContainment` | not run | passes with that fault, because its wait forgives a timeout. So does main's |
| | `workViewOpenerCover` | | a comment only |
| OLDER-LESSON-WORDS `e3ec1512ebf3…` | `repairCenterLegacyAssignment`, `storedAssignmentV5` | 1 red each | sentence changed: red each |
| REVIEW-FIRST-BOX-WORDS `c8b54a4b7a7f…` | `districtDOL2Import` | passes: it asks that old words are absent | the new sentence gone: red. Stricter than main's |
| | `threePlaneWorkspacePreflight` | | a message only |

ASSIGNMENT-MENU-EDIT-QUESTIONS edits a comment and adds a test. ASSIGNMENT-MENU-FITS and GRAB-THE-GRAPH 02 only add lines. PACING-PLAIN-WORDS, REVIEW-FIRST-BOX-QUIET and SOLVED-BOARD-WORDS edit none. REVIEW-TITLE-ONCE changes one line of a test helper that copies the app's own call; I read it and did not break it. The solver-support cuts are listed in their lane's `EDITED-CHECKS.md`, and audit three has them now; I did not break those again.

## CI's tool tests and plain checks, on what I had marked not run

All 17 steps of `full-platform-suite.yml` from the tool tests to `audit:answer-acceptance`. "All 0" means every one exits 0.

| Tree | Result |
| --- | --- |
| Main `2e9ff54b9927` | all 0 |
| Solver support to 5C `09041faadbee`, to 5D `694539840d70`, to 5E `16c13a5f0874` | all 0, each |
| Worksheets 1 and 2.R2 `4952ced42d87`; 1, 2.R2, 2B and 3 `7d77245adf71`, and the same four on `2e9ff54b9927` | all 0, each |
| WHOLE-BANK-CHECKER, TEST-SCRATCHPAD, CCMR, RECEIVED-COUNTS, CASE-REVIEW, Q253, ASVAB-FIVE-ON-MAIN, HONORS-MIX and both QUESTION-BENCH, together | all 0 |
| ASVAB-FIVE-OVER-CONTENT-FIXES on the content-fixes stack | **tool tests: 1 red**, "the gym question (DOL1 Classwork)"; the other 16 are 0 |
| The same content-fixes stack without it | the same 1 red, so it is not the ASVAB patch's |

## Which patches still apply on the new main, `c9734b4b6bbe`

Unchanged and clean, each alone: WHOLE-BANK-CHECKER (`ba4a9c4bf46c`), TEST-SCRATCHPAD (`adb35b929da9`), CCMR (`a60b68c4840c`), RECEIVED-COUNTS (`55b1259f6054`), CASE-REVIEW (`414554efdf19`), Q253 (`124eaad0f8c4`), HONORS-MIX (`16d72399602e`), QUESTION-BENCH-READS-SECTIONS (`0cbb3a9b276c`), COMBINED-SEVEN (`afc3cd15209d`), CORRECT-KEEPS-THE-WORK (`b0c8fc0ebe74`), MAPPING-CIRCLES (`ced8bb6fc86e`), REGRESSION-TABLE (`57a7420246e9`), CALCULATOR-POINT-HINT (`66849bb9696e`), BUILDER-OPENS-EMPTY (`b3c2a38912a4`), MATH-SAMPLE (`ccac43db817d`), STAAR-TASK-CARD (`c16f9d8d44c8`), POINT-CARD (`d8be9eb9f04d`), OLDER-LESSON-WORDS (`4c18fb6aa5ff`), ASSIGNMENT-MENU-EDIT-QUESTIONS (`ba840b0ee698`), PACING (`791e00ec2f2c`), REVIEW-FIRST-BOX-QUIET (`e0c83d96d5ec`), REVIEW-FIRST-BOX-WORDS (`749f8db14451`).

**Do not apply alone:** LOADING-THE-TOOL, ASSIGNMENT-MENU-FITS, REVIEW-ASKS-FIRST, REVIEW-TITLE-ONCE, GRAB-THE-GRAPH 02 (it goes on 01), and QUESTION-BENCH-SUBMIT-COUNTS (I did not try it on its partner there). Applying clean is all this says; the checks on that main are running for some of them.

## WEEKLY-PATH-SETTINGS-STAY-WITH-THEIR-CLASS: TAKE, once CI's checks on the new main are in

**Covers:** `claude/lane-goal-setting-build` at `329e480f7`, sha256 `55ed974b8c059a3fa352bf6c641df66bb40f4268be7cc91c27c5463aa8d81537`. My tree on main `c9734b4b6bbe` is the lane's: `811fbae5e0046aaf2b882bf5d3b979c7f43c0af1`.

**The fault is real and I made it happen,** in the made-up school at 1366 by 768: teacher, Weekly Path, Period 3, turn on Intervention mode; change the class to Period 1; press 5 sessions. On main, Period 1 shows Intervention mode on before anything is pressed, and is saved with it. With the patch it shows off, and only the sessions change. No call left the machine.

**The cure is right:** the last edit remembers its class. My four faults are all red (no class check, edit never shown, saved under the wrong class, second edit drops the first). Ledger 0. First load 0 bytes. It edits no existing check.

It is a fix with no new words and no switch. One thing for the owner to know: classes already overwritten are not put right, and nothing records which they are.

## The given week, and two wording patches: TAKE, each, once the owner says yes and CI's checks are in

**Covers:** the same branch, on main `c9734b4b6bbe`. WEEKLY-PATH-TEACHER-SEES-THE-GIVEN-WEEK, sha256 `05bde29887c0fcd6c7631c3dc354b0275f47b48a0ee264c1cc9a34416a10396d`, my tree `c3c59f5251cacb04a83f6f938818332aa2b4bf05`, the lane's. On it, TEACHER-IS-NOT-GREETED-AS-THE-STUDENT, sha256 `127cb922e6fed0f5daaaaccd7a8f4a393e01a3d724829dac59f94ce8394e43ff`, tree `167f118e6069`. Alone, PLANNED-IS-NOT-THE-GIVEN-WEEK, sha256 `4521595a27e2363112a884093410a6397f26d2465df29c0790e769a6afbbee3b`, tree `361402747b80`.

- **What it cures.** Students, a student, My Math Path. With two of three given sessions done, a teacher's tab that ignores the given week says "0 of 4 sessions complete, grade 0"; with the patch it says "2 of 3" and 67.33, the same as the student's own page. When the server refuses it says nothing. Seen at both sizes in the real app on made-up records.
- **The student's own screen does not change.** The teacher's answer is not asked for there, and two of my faults that let it in are red.
- **A student moved in mid-week** keeps the week they were given: the server finds it by student and week, not by class. Read in the code, not tried.
- **Seven faults of mine:** six red. The seventh, letting a late answer in after the screen is closed, no test sees; it shows nothing to anyone.
- **Edited checks.** `weeklyPathSwapWiring`: main's copy is red at that one line; the new one is stricter, and three faults turn it red. `accessibilityTeacherStudentDetailTabs`: lines added only; main's copy exits 0 on the patched app; the new lines go red with the given week ignored. `fakeFunctions.js` and `inertFirebase.mjs` answer from made-up records, and as before with none.
- **One gap, not a condition.** A student the server does not count in that class (no class, or a disabled account) still reads "0 of 4", as on main, because no answer is taken as none done. The patch's own rule, say nothing when the count is not known, would fit there too.
- Ledger 0 for each; first load 0 bytes. Not read: the two forms cut for the preview branch.

**The owner's questions.**
1. On a student's My Math Path, may a teacher see the count and grade of the week the student was really given, and no weekly box while the server has not answered?
2. For a teacher, may the heading say "Dunn, Harper" and "Algebra II skills, and what to work on next." in place of "Welcome back, Dunn, Harper!" and "Your Algebra II skills, and what to work on next."?
3. On the Learning Profile, may "This week" become "Planned from today's evidence", with "What MathMaster would choose now. The sessions this student was given this week can be different."?

## LETTER-ALONE-FINISHES, the re-cut: TAKE, once the owner says yes to the wider rule and CI's checks are in

**Covers:** `claude/lane-solver-anywhere-design`, sha256 `cebaa97c8c26d8fae8ceeb70c36361fbf5417674e988500d6e74a323a6559e06`. On `2e9ff54b9927` my tree is the lane's, `da5e95a58720`, and with the words patch `8ca1e400c053…` `679f8d342219`. On the new main: `7a25df510165` and `c2666f4d5aca`.

- **The rule's code is unchanged;** the difference is the notes and tests.
- **The three expectations.** Main's copies on the patched app: exactly those three red. The new ones pass, 54 of 54, and say why. Broken alone, with the rule undone, the same three go red; with the "not alone" reason misnamed, one does. The lines that guard old saved answers are unchanged and run again.
- **New, and the owner should hear it: the board can write the 1 itself.** ½x = 5, times 2, leaves (1)(x) = 10. That is finished today; with the patch the student needs one more Simplify, though they did not write the 1. The board says so and accepts it. The lane found this and wrote it down.
- Not looked at: whether anything marks saved finished work again with the new rule. Old answers saved as a line of text are held by the tests above.

**The owner's question.** May an equation count as solved only when the letter stands alone as written? That covers formulas too, and it asks for one more Simplify where the board itself leaves (1)(x). Land it when no class is working.

## ASVAB-FIVE-ON-MAIN, the re-cut: CONFIRMED

**Covers:** sha256 `3bcfc241797f29cbc499351d6de7bd21ec7f2eb3385157fa311fc3ef643669e9`, on `2e9ff54b9927`; my tree is the lane's, `5c26f28ca42c`. On the new main it applies clean, `6d4c3bbda774`, ledger 0. The difference from `4bef3a5c0e7a…` is one line in each of five notes, saying My Math Path keeps the old ASVAB questions until a root administrator presses "Refresh ASVAB release". Nothing else moved.

## Edited checks, the look-back, part 1

The lanes lead's rule of 09:21 UTC on 23 December: an existing check may change its expectation only if the new one is at least as strict, and the audit breaks it by itself. For each patch below I ran the earlier copy of each edited check against the patched app, then broke the edited check alone.

### Two are weaker, and I had passed both

**1. `tests/browser/studentAccessibleNames.mjs`, in ANSWER-BOX-EMPTY-UNDER-EXAMPLE `405cbffd3c91…` and so in COMBINED-NINETEEN.** Three expectations, first, emptied and cleared: an empty box "describes nothing" became "describes whatever line is tied to it". Main's own copy: exit 1, 24 red, all at those three places; the other 94 pass. The edited copy catches a line that is not heard (24 red). It does not catch a wrong line: I made the line above every box say "The answer is ...", and it passed all 118. Main's copy goes red on any description of an empty box.

*Change:* in each of the three checks, `X.description === X.line` becomes `X.description === X.line && /^$|For example /.test(X.line)`, with X as `first`, `emptied` and `cleared`. Tried: 118 pass on the patched app; with that fault, 24 red.

**2. `comparisonInView` in `assignmentChromeJourneys.mjs`, in COMBINED-NINETEEN only.** COMBINED-SEVEN's check asked that the comparison's Submit can be reached in Work View. The new one asks that a point 20 px inside the comparison can be, wherever the comparison is. With the comparison pushed 480 px down its column, the old check fails and the new one passes.

*Change:* in that check, before the return, add `const column = document.querySelector('.mm-sequence-compare').parentElement.getBoundingClientRect();` and return `Boolean(hit?.closest('.mm-sequence-compare')) && Math.abs(box.top - column.top) <= 4`. Tried: passes on the patched app; red at 60 px and at 480 px, so it is stricter than the old one, which passed at 330 px.

No product fault was found behind either. `answerExampleHeard.test.mjs` and `emptyAnswerBox` also ask for the words "For example", so fault 1 should not have got through the whole patch; I did not run them against it.

### As strict as before

| Patch | Edited check | Earlier copy on the patched app | The edited check, broken alone |
| --- | --- | --- | --- |
| Row 13 `405cbffd3c91…` | `accessibilityCertification.mjs`, the scene's question | exit 1, at that scene only, both sizes | pale sample: red on both sizes |
| | `accessibilityCertificationContract` | 1 red | old question named: red |
| | `algebra1Module3InequalityLessons` | 4 red, one per lesson | example lost: 4 red |
| | `answerPlaceholderFits` | 3 red | sample back in the box: 3 red; example lost: 3; plain words lost: 1 |
| | `inequalityExample` | 1 red | sample back: red |
| | `graphWorkspacePresentation` | 1 red | sample back: red |
| | `mathFieldDescription` | 1 red | line said over the content: red |
| CALCULATOR-POINT-HINT `89da455a3fc4…` | `graphingCalculatorPoints`, `graphingCalculatorSolutionHints` | 1 red each | other words: red each |
| POINT-CARD-SAYS-X-ONCE `2ae343eab437…` | `statedTaskX` | 1 red | x shown where nothing holds it: red |
| ONE-SUBMIT `e16dd83925d3…` | `questionEngineUniversalWorkView` | 1 red | nothing handed on: red |
| | `systemsWorkspace3x3Mode` | 1 red | inner step given a Submit: red |
| LOADING-THE-TOOL `62c422071892…` | `workViewMatrixFindings` | 1 red | words changed: red |
| | `phoneOpenerLane` (a reason's words only) | passes | nothing to break |
| WHOLE-BANK-CHECKER `236c7528e8dd…` | `operatorToolsOneOpener`, a list of named tools from 15 to 20 | 1 red | an unlisted tool: red; a listed tool that is not there: red |
| CCMR re-cut `73f6db796908…` | `ccmrReadiness`, the sentence | 1 red | sentence turned round: red |
| WORKSHEET-2 `13b236a05448…` | **I was wrong here: weaker. See part 2.** `currentContentExport`, `reducedWorkloadTeacherSurfaces`, `teacherAssignmentWorksheetExport` | 2, 1 and 3 red | I broke the wrong function |
| | `questionEditorPreflightFindings` | 2 red | a third starter: red; the worker answers nothing: red |

`attemptResultsInWorkArea`, `enterContract` and `submitAndFinish`, and WORKSHEET-3's `worksheetPrintsNoAnswer`, only gain checks: their earlier copies pass. RECEIVED-COUNTS, CASE-REVIEW, WEEKLY-PATH-PRACTICE-EXISTS, WORKSHEET-1, QUESTION-BENCH, HONORS-MIX and ASVAB edit no existing check. TEST-SCRATCHPAD adds a scenario to a test page and changes none.

**Still to do, part 2:** the eight browser drivers in LOADING-THE-TOOL that wait for the loading line (I read the change, one phrase for another, and have not broken each), LETTER-ALONE, solver-support, and the older verdicts below.

## ASVAB-FIVE-ON-MAIN: CONFIRMED

**Covers:** `claude/lane-whole-bank-checker` at `ce88b3048`, `slice-patches/ASVAB-FIVE-ON-MAIN.patch`, sha256 `4bef3a5c0e7aa3473e3b9e4983829cf3374646259039130224d13a0494aeb96c`, on main `2e9ff54b9927`. My tree is the lane's: `ab9803b315bebed349bffa85953c81d56d99159d`.

I applied the five ASVAB patches I took, one after another, and compared. The questions, scripts and tests are the same, byte for byte; only the switch-ledger record differs, and every line of it says box (d), a fix, as before. The ledger exits 0. The five's own tests and all of `tests/tools`: 2,035 pass. It edits no existing check. It still waits for the owner's yes, as the five do.

## A folder of tests I had not been running, and what it changes

CI runs `node --test tests/tools/*.test.mjs` (2,029 tests, `full-platform-suite.yml` line 480) beside the platform suite. My "full suite" figures were `tests/platform` only, and I did not always say so. That is my miss. I have now run it for the patches I have open, on main `2e9ff54b9927` unless named. Plain main passes all 2,029.

| Patches | `tests/tools` |
| --- | --- |
| WHOLE-BANK-CHECKER last cut, TEST-SCRATCHPAD-KEEPS-DRAWING, CCMR re-cut, RECEIVED-COUNTS-QUESTIONS re-cut, CASE-REVIEW-UNFINISHED-COUNT, WEEKLY-PATH-PRACTICE-EXISTS, WORKSHEET-1, together | 2,029 pass |
| ASVAB-1, 2, 3, 5 and 6, the two QUESTION-BENCH patches, HONORS-MIX and the two letter-alone patches, together | **3 fail**, all from LETTER-ALONE-FINISHES, which fails the same three alone |
| The solver-support chain to 5B, on its own base | 2,029 pass |
| COMBINED-SEVEN | 2,029 pass |
| COMBINED-NINETEEN, first cut | **1 fails** |
| COMBINED-NINETEEN, re-cut | **2 fail** |

Not run there: worksheet patches 2 and 3, solver-support 5C to 5E, ASVAB-FIVE-OVER-CONTENT-FIXES, and older verdicts below.

## COMBINED-NINETEEN and ONE-SUBMIT-IN-WORK-VIEW, the re-cuts: TAKE WITH CHANGES (one), once the owner says yes

**Covers:** `claude/lane-polish-fixes-question-screen` at `a0fbee0a6`, base main `761c10b81bf7`. COMBINED-NINETEEN sha256 `a5dd4c57e5d8b6a91e22ba20125e11cdfe642d5d977f558cde8cbbc199f375b9`, my tree `d509649b2ebba43359a05b209de9c5a1bc64ad38`, on `2e9ff54b9927` `33f93d962dec`. ONE-SUBMIT sha256 `e16dd83925d3ab47ca19673ac5e81e0d6de732c305260525c10eff32e8fc6dbb`, my tree `381fde27ab35f0b23f5a48978aa98521d3468709`, on `2e9ff54b9927` `77284ac4d967`. All are the lane's trees. The combined patch is still the sum of its parts.

**The lane made my change exactly as I wrote it, and what I wrote was wrong.** Two tests in `tests/tools` read a button's opening words in order, `<button type="button" onClick=`, and the mark now stands between them:

- `systemsSeparatedRows.test.mjs`, "a 3×3 of such equations opens the equation-by-equation board": red since the first cut. I missed it.
- `transformationsLabSharedGrading.test.mjs`, "identify starts with empty boxes": red because of my change.

**The change.** Put the mark after the handler, so no test moves:

- `src/tools/systemsWorkspace/EquationByEquationMode.jsx` line 253: `<button type="button" onClick={checkWork} data-submit-in-side-list="" style={actionStyle}>`
- `src/tools/transformations/TransformationsLab.jsx` line 351: `<button type="button" onClick={check} disabled={identifyIncomplete} data-submit-in-side-list="" style=...`

Tried: 2,029 of 2,029 pass, and so do the 169 platform tests that read these files. The page is the same: only the order on the line moves. The two lines need their switch-ledger records written again.

**The rest of the difference is as the lane says.** `oneSubmitInWorkView`, `staarTaskPinned` and `pointCardSaysXOnce` on the re-cut over the newest main: 124 checks pass, nothing tried to reach a real host. Ledger 0 unexplained. First load 0 bytes by content for all three pages. I did not run the platform suite again on the re-cut.

## STAAR-TASK-CARD-PINNED and POINT-CARD-SAYS-X-ONCE, the re-cuts: CONFIRMED, TAKE once the owner says yes

**Covers:** the same branch, commit and base. STAAR sha256 `3cbf633177884601fda89a5db8b765a6bae25801fe0284e4f1894d9b416c5b40`, tree `b900437a3d4c629158a6a53c0dede9eeaed7600f`. POINT-CARD sha256 `2ae343eab43771a9e582494ff9e6031dec701307af0b7de12de40534a8dd6fe0`, tree `7a4bc539004950b722911dc05a0d44a608f59ba6`. Both trees are mine too.

- STAAR: the comment only, and it is now true.
- POINT-CARD: one product line I had not asked for, and it is right. A card ending "x = 2." no longer gets ": x = 2" after its full stop; "x = 20" and "x = 2.5" still do not count as "x = 2". The new test holds all of these; with the guard taken out it goes red.

## LETTER-ALONE-FINISHES: my TAKE is withdrawn, NOT YET

**Covers:** `claude/lane-solver-anywhere-design` at `af3cf0c2f`, `slice-patches/letter-alone/`, sha256 `c78b921aa4dd3b9f6274fc8bc400dd1ee670169b1eb657af10c3881d5e8264ee`, applied on main `2e9ff54b9927`.

**The fault.** Three tests in `tests/tools` pass on main and fail with this patch alone, so CI would be red:

- `literalWorkspaceSharedGrading.test.mjs` line 259: F = (9/5)C + 32 solved for C, each step kept as written.
- `stepAlgebraSharedGrading.test.mjs` line 646: (3x + 6 + 2 − 8 + 4 − 4 + 1 − 1 + 5 − 5)/3 = 5.
- `stepAlgebraSharedGrading.test.mjs` line 1014: d = rt divided by r and kept as written, d/r = (rt)/r.

All three hold as right what the new rule calls unfinished. So the rule does what it says, but the tests must move, each with its reason beside it.

**What they show that the lane's page does not say:** formulas are covered too. A student who solves d = rt by dividing and keeps (rt)/r is finished on main and is not with the patch. I found no built-in question that solves a formula this way, so it would reach questions teachers make. The owner's question should say so.

**Two of the three tests also guard old saved answers** against being marked wrong later. The part that checks this comes after the line that fails, so it does not run at all with the patch. The lane should show it still holds.

The words patch after it (`8ca1e400c053…`) needs this one, so it waits as well.

## COMBINED-NINETEEN: TAKE WITH CHANGES (one), once the owner says yes

**Covers:** `claude/lane-polish-fixes-question-screen` at `110fe4140fb8`, patch sha256 `39db6ce5765e08444e580181666581de9797a0f4bc2b6fdf63c786806cbf8d85`, on main `761c10b81bf7`. My tree, applied from scratch, is the lane's: `c955c9a90d008289fa0c07271aca84eb4a413c6a`. It also applies on `e9327740ce0d` (`b723ff8966e9`) and on the newest main, `2e9ff54b9927` (`95535bff329e`). Each of the eleven new patches, alone on `761c10b81bf7`, also gives the lane's tree, and each applies on `2e9ff54b9927`.

**It is the sum of its parts.** COMBINED-SEVEN, COMPLEX-PLANE-POWERS-NOTATION and the eleven, applied one after another, give the combined patch's product code and platform tests byte for byte. They differ only in the browser driver, where the cases are put together, and in the switch-ledger papers. I did not read again the eight that audit three read.

**The change, in ONE-SUBMIT-IN-WORK-VIEW and so here.** Transformations Lab still shows Submit twice in Work View in its *match* and *identify* modes: their buttons were never marked. In `src/tools/transformations/TransformationsLab.jsx` lines 344 and 351, add `data-submit-in-side-list=""` to the `<button type="button"`. In `assignmentChromeJourneys.mjs`, `oneSubmitInWorkView` opens that tool only in its plotting mode, so add both modes to its list:

`...['match', 'identify'].map((mode) => ({ type: 'transformationsLab', name: mode, spec: { mode, family: 'absolute', target: { a: 1, h: 2, k: -1 }, function: { type: 'absolute', a: 1, h: 2, k: -1 } } })),`

Tried: with the two new entries and no marks, four checks fail. With the marks the whole case passes (114 checks). The two marked lines need their switch-ledger record. I read every final button in the tools: no other is unmarked.

### ONE-SUBMIT-IN-WORK-VIEW: TAKE WITH CHANGES (that one)

I opened one question of every kind in the lesson files, the sample questions and the question catalogue: 128 kinds out of 1,778 questions, on main and with the patch, at 1366 by 768. I repeated the patched side on a phone and as an exit ticket.

- **No press that uses a try lost its warning.** Eleven kinds changed their words in the side list, all from "Check ..." to "Submit" with the cost, and all use a try. The Modeling Lab gained its Submit there from COMBINED-SEVEN.
- **No press that uses no try gained a warning.** The number line inside the inequality solver keeps "Check" and uses no try; so does the intercepts step, read in the code. That number line's own "Check" also steps aside for the one in the side list.
- **Wherever a button steps aside, the side list has the same words, on or off alike,** before a press, after it and with the boxes filled. It is always on the screen.
- **Pressing marks exactly what it marked on main,** and so does Enter in the last box, in the 79 kinds with a box to type in. Where Enter used to bring the tool's Submit into focus, it brings the side list's.
- The one place where the words and the press differ is on main too: the representations board says Submit with its cost, then asks "Submit anyway" when work is missing.
- The page's own Submit bar is still there behind Work View, covered, as today.
- Not reached by pressing: the final Submit of the algebraic system modes, which comes after a full solution. In the code the button and the side list wait on the same condition.

### The other ten: TAKE, each, once the owner says yes

- **ANSWER-BOX-EMPTY-UNDER-EXAMPLE.** The box is empty only where the line above gives the example. Boxes with no example, or with an author's words, are as before. Chromium's accessibility tree gives the line where focus lands, and the mark first once marked. `studentAccessibleNames` passes.
- **Its change to the accessibility scene `math-box-placeholder`, for the integrator.** The scene opened a slope box, whose sample this patch removes. It now loads the ordered-pair question on the same practice page and waits for that box's "(x, y)". Its id, both screen sizes, what it waits for, the rules and the baseline of 0 are unchanged. It is the last scene of its screen, so its new page load disturbs no other. It still catches its fault: with the sample painted pale again it fails on both sizes; as delivered it passes.
- **CORRECT-KEEPS-THE-WORK.** Right answers stop at the tool's "Correct". The last miss still goes on to the worked solution, a refused submit to its reason, and an exit ticket to "Your answer is saved". The cost, for the owner: at 1366 by 633, "Correct! This question is complete." is now below the screen; on main it could be seen and the graph could not.
- **STAAR-TASK-CARD-PINNED.** The gap was 45 px, or 118 px at 200% text; now there is none. On main the pinned card covered two lines of the question's menu; now every line can be pressed, on a phone too, where nothing else changes. One sentence in `StaarShell.css` is untrue: the header is not "54px tall at every text size". It is 60 px at 200%, so it covers 6 px of the card's empty top edge. No words are hidden. I recommend correcting that comment; I do not require it.
- **MAPPING-CIRCLES-IN-THE-OVAL.** Room above and below was 1 and 47; it is 24 and 24. The arrows use the same positions.
- **REGRESSION-TABLE-DRAWN.** Looks only; it still finds the line.
- **CALCULATOR-POINT-HINT.** Words only.
- **POINT-CARD-SAYS-X-ONCE.** I ran the rule over every point card in the lesson files and the seeds. It never drops an x the card does not already say, and it does not take "x = 20" for "x = 2". No test holds that last part: with it taken out the tests stay green. A small gap, not a condition.
- **LOADING-THE-TOOL.** Words only. The eight drivers that wait for the line now wait for the new words.
- **BUILDER-OPENS-EMPTY.** Nothing is drawn while every value is 0. What is sent and marked is unchanged.
- **MATH-SAMPLE-PALE-IN-DARK.** The sample is 6.7 to 1 against its box in dark mode, from 13.5. Light mode is the same.

### What I ran

- Full platform suite on the combined patch over the newest main: 22,168 run, 22,165 passed, 2 skipped, 1 failed. The failure is the "over past pull requests" test, which also fails here on plain main because this copy has a short history. This was without my change.
- Switch ledger: 0 unexplained for the combined patch on the newest main, and for each of the eleven alone. Each one's own platform tests pass alone.
- First load by content: 0 bytes, no file changed, for sign-in, student home and teacher home.
- The lane's browser cases: ten of the new and nine older ones pass on its tree, and `oneSubmitInWorkView` passes with my change; those ten, run on main, fail as the lane says. Sealed browser; nothing tried to reach a real host.
- Fourteen faults of my own in the code: twelve red, one makes no difference to what the code does, one is the gap named above.
- Not run: the full suite on each of the eleven alone; `staarModeJourneys`, `submitAndFinishJourneys` and the other drivers the lane lists. Those are its figures. No server file changes.

### The owner's questions

1. **Answer boxes.** Where the line above a box says "For example -7", may the box itself be empty? Today it holds -7 too, which looks like an answer already typed. This reverses an earlier choice.
2. **After a right answer,** may the page stop at the tool's own "Correct", with the student's graph still in view? "Correct! This question is complete." is then further down.
3. **Work View,** may it show one Submit, in the side list, always saying what it costs? Today many tools show two, and some say only "Check graph" on a press that uses a try.
4. **STAAR view,** may the task card sit right under the question's header, with no gap?
5. **Looks:** mapping circles in the middle of the oval; the regression table drawn like the page's other boxes; a paler sample in dark mode. Yes to each?
6. **New words:** "Tap a point on line 1 to see its coordinates." for "Tap a gray point ..."; "Loading the tool…" for "Opening Work View…"; "Plot the point where x = 2" for "Plot the point where x = 2: x = 2"; "Once it is drawn, Clear Sketch lets you move a point again." for "Clear Sketch lets you move a point again."
7. **Function builder,** may it open on an empty graph that says "Give a, h or k a value to draw your relation." ("m or b" for a line, "a or k" for an exponential)? Today it opens on a flat line, with f(x) = 0(x)² under it, called a quadratic.

The words of COMBINED-SEVEN and the powers patch are in audit three's questions.

## RECEIVED-COUNTS-QUESTIONS, the re-cut: CONFIRMED, TAKE once the owner says yes

**Covers:** `claude/lane-demo-evidence-screens` at `6f0b952f5`, patch sha256 `159c0c5172f475e362a641ef701d0eedc5f929cd32a90a046ef0fb0f0cf593ab`, on main `2e9ff54b9927`. My tree, applied from scratch, is the lane's: `bece6c2d8b6c787382b80be4a644035d1b3efecf`.

**The difference** from the first cut on the same main is my one change and nothing else: "the newest 40 answers" with no total, a comment saying why, the last test, row three of the note, and the ledger record. Tests 4 of 4; my own fault (the total printed in place of the number read) goes red; ledger 0 unexplained.

**Left as it is, and I agree.** The 300 events loaded can include work that is not from assignments. If 40 or fewer of them are from assignments, the sentence gives that number though older answers may exist. Main has the same limit today, so the patch adds no new wrong number. I did not measure how often it happens.

I did not build this cut again: 0 bytes on the first load is my figure for the first cut and the lane's for this one. The lane's full suite, on its twelve patches together (tree `8c38a1de3e33`, main `2e9ff54b9927`), is now in: 22,213 run, 22,211 passed, 0 failed, 2 skipped. That is its figure, and it also covers CASE-REVIEW-UNFINISHED-COUNT. The owner's question is unchanged, below.

## RECEIVED-COUNTS-QUESTIONS: TAKE WITH CHANGES (one), once the owner says yes

**Covers:** `claude/lane-demo-evidence-screens` at `ce4f19b57`, patch sha256 `37a522df6aae1ef1d423c755033a0e217bc1123ccf6bb97bcc6dc0a9e627aff8`, on main `e9327740ce0d`. My tree, applied from scratch, is the lane's: `a7126b2607b3e14420dbb78c3255f1da5a39bb85`. It also applies on main `2e9ff54b9927` (tree `5d8e05275eec`).

**The change.** `src/components/teacher/AdaptationReport.jsx`, the `answersRead` line: replace "the newest ${rows.length} of ${total} answers" with "the newest ${rows.length} answers".

Why: the total is not the student's. `fetchStudentEvidenceEvents` (`src/platform/history/evidencePersistence.js:7`) reads at most the newest 300 events, and this screen asks for no more. A student with 900 answers would be told "the newest 40 of 300 answers", and so would everyone else past 300. Main says no total at all, so this would be a new wrong number, for the students with the most work. The screen cannot know the true total without a further read, which this patch should not add.

With it, `tests/platform/receivedCountsQuestions.test.mjs` last test reads "the newest 2 answers", and row three of the lane's note reads "(the newest 40 answers)". I made all three edits: 4 of 4 pass. The changed line then needs its switch-ledger record written again (one new hunk, one gone); I did not write it.

**Sound.** One attempt is one event, whatever number of standards it carries, and the server always writes the question's place in the assignment, so assignment and place name a question. A question replaced by a new version keeps its place and counts once. Step checks and teacher replacements write no event. The table is unchanged.

**My own faults planted:** six. Four went red (assignment ignored, rows counted, adapted rows counted, total set to the rows). Two stayed green: the total counting Live Challenge events too, which the change above removes, and naming a question by its id before its place, which makes the same count wherever ids are unique in an assignment.

**Seen,** in the sealed browser at 1366 by 768, the component on a page of its own with made-up answers. Before: "39 questions delivered"; after: "33 questions delivered (39 answers)". With 300 loaded: "(the newest 40 of 300 answers)", the fault above. No call left the machine. I did not open it through the roster.

**The owner's question.** On a student's page, "What this student received" says "39 questions delivered" when the student answered 33 questions and tried six of them twice. May it say "33 questions delivered (39 answers)", and, when there are more than 40, say that it read only the newest 40?

## CASE-REVIEW-UNFINISHED-COUNT: TAKE, once the owner says yes

**Covers:** the same branch and commit, patch sha256 `96bd1c59a34c8c63ae34e762a192257f853137d9698a7f0afc614352c47f07b5`, on main `e9327740ce0d`. My tree is the lane's: `fd3c14fa107fb6a26a4138ad0ba1d28c13656b96`. It also applies on main `2e9ff54b9927` (tree `0f6b5015b464`).

**Sound.** The list holds exactly five statuses and the new line has words for the same five, so the parts always add up to the total. "Missing" is the tile's missing; "closed partly answered" and "partly answered" together are the tile's incomplete. The list, its order and every count are unchanged. The printed page never carried the old words. None and one read properly.

**My own faults planted:** five (a status without words, twice; two statuses' words swapped; the line taken out of one tab; the old words back in the other). All red.

**Seen** the same way, with one missing, two partly answered, two not started and one not open yet. Before: "6 incomplete or missing assignments". After: "6 assignments not finished: 1 missing, 1 closed partly answered, 1 partly answered, 2 not started, 1 not open yet", on both tabs, nothing cut off or wider than the screen. The case review's own frame was not around it.

**Beside 05-A11Y-R-EARLIER-RECORDS** (`af7b9132b736…`): the two code files they share merge with no clash and the tests pass on the result. Two switch-ledger records do clash and must be joined by hand. That patch does not apply alone on this main, so I tried only the shared files.

**The owner's question.** A student's case review says "6 incomplete or missing assignments" even when most are still open or not open yet. May it say "6 assignments not finished: 1 missing, 1 closed partly answered, 1 partly answered, 2 not started, 1 not open yet", with the heading "Assignments not finished"?

**For both.** Stacked: switch ledger 0 unexplained; 164 tests from every file that names these screens, 0 failed; first load 0 bytes by content for sign-in, student home and teacher home; no server file touched. No switch, so each shows on merge. I did not run the full suite: the lane's, on seven patches together (22,197 run, 22,195 passed, 0 failed, 2 skipped), is its own claim, and it was not run on each alone.

## WHOLE-BANK-CHECKER, the last cut: CONFIRMED, TAKE

**Covers:** `claude/lane-whole-bank-checker` at `6f1fd7cb3`, sha256 `236c7528e8ddca27f98ddae563b85f9201cc1b76276a278ea2627985484fb551`, difference file `1259c8c02577dc4f9582acb73b5235f77dcb88a39a50321310e18874caee4d23`. It goes on SECURE-TEST-FACTORED-FORM-ACCEPTED and SECURE-TEST-FACTOR-BOX-KEY, which I did not audit here.

| Main | My tree | Ledger | Checker and safety tests | The five ASVAB patches on top |
| --- | --- | --- | --- | --- |
| `e9327740ce0d` | `9487ffe1c9a9`, the lane's | 0 | 54 of 54 | apply, `b5dbb3beddeb` |
| `2e9ff54b9927` (newest) | `fbc9ac98ccf8` | 0 | 54 of 54 | apply, `4d1201bd5117` |

The difference file is exactly the difference between the two cuts. Both of my lines are in: `--accept-keys` stops with exit 2 where `CI` is set, with or without `--secure-read`, and the platform test names neither Test nor question.

**The part I had not seen is right.** With secure questions changed, mis-keyed and broken in both Tests, a run in CI says "a secure Test question" and no more. The same run on a person's own computer adds ": open", the file's path, "and read it", so they can still find it. Neither prints a Test's internal name, a question's name or any of its words.

**Landing order:** the two secure-Test patches, then this. When the five ASVAB patches are beside it, run `node scripts/check-whole-bank.mjs --accept-keys` on a person's computer, read what it prints, and commit the record.

The safety test's longer list still needs its yes from whoever holds that rule. The lane's full suite, with the five on (tree `074b0b7ae0d7`): 22,213 run, 22,211 pass, 0 fail, 2 skipped. I did not run it again.

## TEST-SCRATCHPAD-KEEPS-DRAWING: TAKE, once the owner says yes and the lane's suite is in

**Covers:** `claude/lane-secure-test-squeeze` at `4295d8e22`, `slice-patches/TEST-SCRATCHPAD-KEEPS-DRAWING.patch`, sha256 `3b2dc93ef8b0353e5c4de77d70da46a9b82bb20854454ec5a16abd8afb6c4f9f`, on main `e9327740ce0d`. My tree is `32c8e67a1d85`, the lane's. Ledger 0. No server file.

**It works.** In a secure Test a drawing now comes back after "Save & Close", after another question and back, and through a teacher's pause.

**One student never sees another's drawing.** In the sealed browser, on one page that never reloaded, student A drew and saved. The Test then ended in one of these ways, and student B opened their own Test and their scratchpad. B's page was blank every time:

| How A's Test ended | Kept before B's Test opened | Ink B sees |
| --- | --- | --- |
| Signed out | 0 | 0 |
| Signed out with the scratchpad open and new lines not saved | 0 | 0 |
| "Save & Close" and sign-out in the same instant | 0 | 0 |
| "Save & Close" pressed again as the page is taken away | 0 | 0 |
| The Test screen crashes | 0 | 0 |
| A second Test opens straight over the first | 1, emptied as it opens | 0 |

"Signed out" here means the Test screen being taken off the page, as sign-out does; the lane ran the real sign-out on emulators. The lane's own check passes here too: submitted, time up, closed by the teacher, and left.

**Why it holds.** There are two guards, and either is enough. The store is emptied whenever the Test stops being in progress, changes, or leaves the page for any reason. And each drawing is filed under the Test session and the question, so another Test never asks for it. I looked for a late save, which would slip past the first guard, and found none: saving happens inside the click, and nothing saves on a timer or as the screen closes. Only the Test screen is given the store. A teacher's preview and the corrections screen are not.

**Nothing is stored or sent.** After each case I read local and session storage, cookies, every device database and the caches: no drawing. No request carried one.

**What the Test records does not change.** The runtime passes the question engine no handler for work signals, in a Test or out of one, and a Test hands nothing in through the engine. So the new load and save reach no record.

**Memory.** I did not measure a Chromebook. By the code, a page is held at 700,000 characters and a question at four pages, so 40 questions cannot pass about 112 MB. The repository's own measure of a full page of handwriting is about 51 KB, so 40 such pages are about 2 MB. The lane is measuring a small Chromebook. The ceiling needs four dense pages on every question, and I would not hold the patch for it.

**With other patches.** With the four late-answer patches, save-retry V5 and the storage patch, the product code is the same whether this one goes first or last. A plain apply clashes in the import lines of `SecureExamContainer.jsx`; a three-way merge settles it, and the ledger records are joined. On that whole stack 254 tests pass, and the lane's check and all six cases above pass again.

**Tests.** 510 related tests pass, 0 skipped. Nine planted faults: all red. First load by content: 0 bytes, no file changed.

**Not run by me:** the full suite (the lane's was still running), emulators, a real Chromebook, and a touch screen.

**For the owner, in plain words:** in a Test, a student who draws on the scratchpad and closes it finds it blank when they open it again. With this the drawing stays until the Test closes. It is kept only in that page's memory. A reload, or leaving the Test and coming back, still loses it, as today. There is no switch. Is that all right to go live?

## CCMR-COUNTS-LESSON-EXAM-QUESTIONS, the re-cut: CONFIRMED

**Covers:** sha256 `73f6db7969084c67073a5c21b56af8bc72f761fa36c59a5d2c3f6d2476a80bb9` on main `e9327740ce0d`. My tree is `8e035764f06c`, the lane's. Ledger 0. The only product lines that differ from the cut I read are my change, as I wrote it. Three tests are new: every choice in the exam menu, a class that changes (the planted fault that had stayed green), and work only started. 228 related tests pass, the unchanged guard test among them. The lane corrected me on started work, and is right; the section below is corrected. The TAKE stands, once the owner says yes. The lane's full suite on this cut was still running.

## CCMR-COUNTS-LESSON-EXAM-QUESTIONS: TAKE WITH CHANGES (one), once the owner says yes

**Covers:** `claude/lane-demo-evidence-screens`, `slice-patches/CCMR-COUNTS-LESSON-EXAM-QUESTIONS.patch`, sha256 `8f80f5aca99a6c58649b1ad3bd736f6a3004721ce553446b686b265061bdf951`, on main `e9327740ce0d`. My tree is `3da8abaf5b80`, the lane's. Ledger 0. No server file.

**It works.** I opened TEKS & Mastery, then CCMR Readiness, with a real built-in lesson (Algebra 1 DOL 5 review, Honors: five SAT-style questions) and three made-up students. On main all three read as having met none. With the patch: 5 answered at 100%, 5 answered at 60%, and only the third student is named as having answered none. The exam of a question is what its author declared; 49 of the 1,729 built-in questions have one.

**The guard test the last cut failed** (`texasLogicGuard.test.mjs`) is unchanged and passes.

### The change: with one exam chosen, the sentence is false

The screen has an "Exam context" menu. Choose ACT, and the two students who answered five SAT-style questions are counted in "3 students have answered no exam-style question in a lesson". This patch exists to make that sentence true, so it should be true with the menu used. With the change it reads "3 students have answered no ACT-style question in a lesson". With no exam chosen the words stay as the lane wrote them. 226 tests pass with it, the guard among them, and I saw it on screen.

```diff
diff --git a/src/platform/teacher/ccmrReadiness.js b/src/platform/teacher/ccmrReadiness.js
index 641dc75a9..7e924f5ec 100644
--- a/src/platform/teacher/ccmrReadiness.js
+++ b/src/platform/teacher/ccmrReadiness.js
@@ -27,6 +27,10 @@ import { formatStudentName } from '../studentName.js';
  * report it beside the evidence, and one test exists solely to keep it that way.
  */
 
+// With one exam chosen, the sentences speak of that exam only: a student may have answered another's.
+const EXAM_NAME = Object.freeze({ digitalSAT: 'Digital SAT', act: 'ACT', tsia2: 'TSIA2', asvab: 'ASVAB' });
+const examKind = (framework) => (EXAM_NAME[framework] ? `${EXAM_NAME[framework]}-style` : 'exam-style');
+
 const list = (value) => (Array.isArray(value) ? value : []);
 
 export const CCMR_STATE = Object.freeze({
@@ -103,7 +107,7 @@ export const ccmrForStudent = ({
     return {
       ...base,
       state: CCMR_STATE.NO_EVIDENCE,
-      detail: 'This student has not answered an exam-style question in a lesson yet, so nothing here can say whether their course knowledge transfers. Assign CCMR practice before drawing a conclusion.',
+      detail: `This student has not answered ${framework ? 'any' : 'an'} ${examKind(framework)} question in a lesson yet, so nothing here can say whether their course knowledge transfers. Assign CCMR practice before drawing a conclusion.`,
     };
   }
 
@@ -203,7 +207,7 @@ export const buildCcmrView = ({
   if (noEvidence.length) {
     findings.push({
       state: CCMR_STATE.NO_EVIDENCE,
-      headline: `${noEvidence.length} student${noEvidence.length === 1 ? ' has' : 's have'} answered no exam-style question in a lesson`,
+      headline: `${noEvidence.length} student${noEvidence.length === 1 ? ' has' : 's have'} answered no ${examKind(framework)} question in a lesson`,
       detail: 'Practice tests and My Math Path are not counted here. Nothing on this screen says anything about their college readiness, and no conclusion should be drawn from their absence from the lists above.',
       students: noEvidence,
     });
diff --git a/tests/platform/ccmrCountsLessonExamQuestions.test.mjs b/tests/platform/ccmrCountsLessonExamQuestions.test.mjs
index a83ef9670..b73fa7917 100644
--- a/tests/platform/ccmrCountsLessonExamQuestions.test.mjs
+++ b/tests/platform/ccmrCountsLessonExamQuestions.test.mjs
@@ -11,6 +11,7 @@ import { buildTransferProfile } from '../../src/platform/profile/studentLearning
 import { getExamDomains } from '../../src/platform/assessment/examDomainRegistry.js';
 import { resolveItemAssessmentContext } from '../../src/platform/ccmr/assessmentEvidence.js';
 import { examOfQuestion, profilesWithExamStyleTransfer } from '../../src/platform/mastery/examStyleTransfer.js';
+import { buildCcmrView } from '../../src/platform/teacher/ccmrReadiness.js';
 import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';
 
 let loader;
@@ -59,6 +60,13 @@ test('a student with course questions only is still said to have answered none,
   assert.match(text, /Practice tests and My Math Path are not counted here/);
 });
 
+test('with one exam chosen, a student who answered another exam\'s questions is not said to have answered none at all', () => {
+  const { given } = open([student('s1', [right, right])], [lesson(sat)]);
+  const headline = (framework) => buildCcmrView({ students: given.students, profilesByStudentId: profilesWithExamStyleTransfer(given), framework }).findings.map((finding) => finding.headline);
+  assert.deepEqual(headline(null), []);
+  assert.deepEqual(headline('act'), ['1 student has answered no ACT-style question in a lesson']);
+});
+
 test('each exam is counted apart, a question on two standards once, and one not answered not at all', () => {
   const questions = [exam('a', 'act'), exam('b', 'digitalSAT', { alignments: [teks('A.5A'), teks('A.3C')] }), exam('c')];
   const { given } = open([student('s1', [right, wrong])], [lesson(questions)]);
```

### To know when it lands

- **Best after EV-1C**, as the lane says. Before that the course column is a dash, and a student with five or more answers, even at 100%, still reads "Too little exam-style evidence". That is not quite true either: what is missing is the course figure.
- **Corrected: work only started is not counted here.** I had said it was, and that this view should be given `students={masteryStudents}`. That was wrong. My made-up record was a bare "attempted" with no try count, which every screen reads as one try. Records with 0 tries, a real saved step among them, are not counted. Nothing needs changing.
- Both patches add the same ledger file; the second one in joins the two lists.
- With one exam chosen, the label in the last column still says "No exam-style evidence".

### What I ran

225 related tests: 0 fail, 0 skipped. Eight planted faults: seven red. The one that stayed green (the class changes and the figures do not) needs a test that switches class; it need not hold the patch. First load by content: 0 bytes, no file changed. The browser look was behind my sealed rig, at 1366 by 768, on a small page around the real screen; no outside host was tried.

**Not run by me:** the full suite. The lane's (22,187 run, 22,185 pass, 0 fail, 2 skipped) was on its five patches together, not on this one alone.

**For the owner, in plain words:** CCMR Readiness says no student has met an exam-style question, even when they answered some in class. With this it counts the ones in lessons, and says "Practice tests and My Math Path are not counted here." Until the course column is filled by another patch, students with enough answers still read "Too little exam-style evidence". There is no switch. Is that all right to go live, and should it wait for that other patch?

## WEEKLY-PATH-PRACTICE-EXISTS (Q253): TAKE WITH CHANGES (one), once the owner says yes

**Covers:** `claude/lane-goal-setting-build`, `slice-patches/q253/WEEKLY-PATH-PRACTICE-EXISTS.patch`, sha256 `235f060adbdc3979495fd6da07e95754d062eee9ad8a3daa2fe06dfc2fcb535b`, read at `42b88c57bff6`. On main `e9327740ce0d` my tree is `370b49636537`, the lane's. Ledger 0. The one server file is `functions/lib/weeklyPathServerPlan.js`; the new rule file travels with it, from the same list the deploy copies.

### The change: an index with nothing ready must not empty the week

**The patch turns a CI check red.** `tests/browser/myPathFreezeFailure.mjs`, run by `.github/workflows/student-runtime-browser-gates.yml:601`, passes on main and fails on the patch: "Your Weekly Math Path" never appears. The lane did not list it among what it ran.

**Why.** That page's index says no skill has practice (`{ skills: {} }`). The rule then leaves out every skill, and the student has no week. On screen they read "MathMaster is putting this week's Path together. Check back in a moment — and if it stays like this, tell your teacher, because that is not supposed to happen", and below it "Your 4 weekly sessions above are what counts", with none above. On main the same student has four sessions, which cannot start. The bundled bank has practice in all five courses, so I expect no real class to meet it. A made-up or demo school with an empty bank would.

The change treats an index with nothing ready as no index, as the patch already does when there is none. With it the check passes, the 276 weekly path tests pass, and the first load is the same as the patch's.

```diff
diff --git a/src/platform/path/skillsWithoutPractice.js b/src/platform/path/skillsWithoutPractice.js
index 1babd7cd1..9d3d70f8c 100644
--- a/src/platform/path/skillsWithoutPractice.js
+++ b/src/platform/path/skillsWithoutPractice.js
@@ -23,9 +23,12 @@ export const TEACHER_REASONS = Object.freeze(['required_assignment', 'current_as
 /** The buckets a week is chosen from: a locked or future skill is not in it either way. */
 export const WEEK_BUCKETS = Object.freeze(['required', 'priority', 'remediation', 'recommended', 'available', 'extension', 'mastered']);
 
+/** An index with nothing ready (an empty bank, a made-up school) says no more than no index does: a week with no session helps nobody. */
+const saysWhatHasPractice = (coverage) => Object.values(coverage?.skills || {}).some((record) => record?.studentReady === true);
+
 /** The skills a week's options hold that have no practice, those the teacher chose first and marked. */
 export const skillsLeftOut = (plan, coverage) => {
-  if (!plan || !coverage?.skills) return [];
+  if (!plan || !saysWhatHasPractice(coverage)) return [];
   const { options, pinnedSkills } = plan.inputs;
   // The plan considered every one of these rows, and names each.
   const named = new Map(plan.considered.map((entry) => [entry.skillId, entry]));
@@ -44,7 +47,7 @@ export const skillsLeftOut = (plan, coverage) => {
 };
 
 /** The engine's options without the skills that have no practice, in the buckets a week or a suggestion is chosen from. */
-export const optionsWithPractice = (options, coverage) => (options && coverage?.skills
+export const optionsWithPractice = (options, coverage) => (options && saysWhatHasPractice(coverage)
   ? Object.fromEntries(Object.entries(options).map(([key, rows]) => [key, WEEK_BUCKETS.includes(key) && Array.isArray(rows) ? rows.filter((row) => isSkillLaunchable(coverage, row.skillId)) : rows]))
   : options);
 
diff --git a/tests/platform/weeklyPathPracticeExists.test.mjs b/tests/platform/weeklyPathPracticeExists.test.mjs
index 13d947ee7..6485c7720 100644
--- a/tests/platform/weeklyPathPracticeExists.test.mjs
+++ b/tests/platform/weeklyPathPracticeExists.test.mjs
@@ -116,9 +116,10 @@ test('a skill the teacher recommended or pinned is left out too, until it has pr
   }
 });
 
-test('no index leaves nothing out, and the plan is the same one: never built, not loaded, or not an index', () => {
+test('no index leaves nothing out, and the plan is the same one: never built, not loaded, not an index, or nothing ready in it', () => {
   const { plan, options } = weekOf({ courseId: 'grade7', window: 7, index: null });
-  for (const index of [undefined, null, {}]) {
+  const nothingReady = { skills: Object.fromEntries(Object.entries(coverage.grade7.skills).map(([code, record]) => [code, { ...record, studentReady: false }])) };
+  for (const index of [undefined, null, {}, { skills: {} }, nothingReady]) {
     assert.equal(withPractice(plan, index), plan);
     assert.equal(optionsWithPractice(options, index), options);
   }
```

### What the lead asked

**Is the byte account right, and can it be 0?** It is right. With names held still, a student's first load gains 45 bytes and a teacher's 80; sign-in gains none. As built I get 58 and 105, near the lane's 61 and 101. About 19 bytes are code, in `weeklyPathPlan.js`. The rest is the names of two new later files in the lists of what to fetch. I see no way to 0 that is worth it: the names go only if the new code is folded into an existing file, and the code is what lets a screen make the plan again. I did not try either.

**What changes for a teacher and a student, exactly:**

| | Today | With the patch |
| --- | --- | --- |
| Student, a week not yet set | "Personal budgets (7.13B)" can be session 1, and its Start is refused | Another skill takes the place. In my page: 7.13B, 7.12C, 7.10A, 7.11A became 7.12C, 7.13A, 7.10A, 7.11A |
| Teacher who assigned, recommended, opened or pinned that skill | Nothing says it cannot start | On Weekly Path: "Left out of the week: Personal budgets (7.13B). You assigned or recommended this skill, but it has no practice yet. It comes back when practice is added." |
| A student's learning profile, for the teacher | 7.13B is listed as this week's work | Under "Deliberately held back this week": "you chose this, but it has no practice yet; it comes back when practice is added" |
| The assignment itself, and its grade | | No change |

It touches 12 of 237 skills, all personal finance in Grades 6 to 8. Algebra I and II weeks do not change.

**Is 18 to 34 short weeks something a class could meet?** Only a class that has just reviewed nearly the whole course. But "in three days" understates it: a *mastered* skill rests for 18 days, not three. I made 288 weeks where a student practised My Math Path's own next skills over 17 days:

| Skills practised in 17 days | Short weeks, main | Short weeks, patch |
| --- | --- | --- |
| up to 32 | 0 | 0 |
| 36 | 0 | 2 |
| 40 | 6 | 17 |
| all | 12 | 31 |

An end-of-year review of 36 or more skills could meet it. The server refuses such a week, so the student has none until a skill's rest ends. That already happens on main, less often. The other side: main gave 65 of those 288 weeks at least one session that cannot start; the patch gives none. I would accept the trade.

**A week already set** keeps its sessions, a blocked one too. Nothing is graded again.

### What else I ran

- 318 weekly path and coverage tests: 0 fail, 0 skipped. Ledger 0.
- Eight planted faults: six red. Two stayed green. One changes nothing a student sees. The other makes the server always read the Grade 7 index: every server test is a Grade 7 class. A Grade 6 case would close it; it need not hold the patch.
- In the sealed browser at 1366 by 768, on a small page around the app's own screens (no emulators here): the student's My Math Path, the teacher's Weekly Path and the learning profile, on main and on the patch. Three more of the repository's browser drivers pass on both. No outside host was tried.

**Not run by me:** the full suite (the lane's: 22,174 run, 22,171 pass, 0 fail, 3 skipped), the emulator journeys, and the whole app signed in.

**For the owner, in plain words, two questions.** (1) Twelve personal finance skills in Grades 6 to 8 have no practice in My Math Path. You said the weekly plan should leave out a skill until practice exists. Should that hold even when the teacher chose the skill? The teacher is told, in the words above. (2) It makes a student's first screen 45 bytes larger and a teacher's 80. Is that all right?

## WHOLE-BANK-CHECKER, the re-cut: TAKE WITH CHANGES (two lines)

**Covers:** `claude/lane-whole-bank-checker` at `7cd2707a0277`, sha256 `26d70388881e59bd7a24e3e5d0d8b61d3d612d941d5691560d28b393cb8f5742`, on main `e9327740ce0d` with SECURE-TEST-FACTORED-FORM-ACCEPTED (`ddd534692132…`) and SECURE-TEST-FACTOR-BOX-KEY (`8a5b8b377173…`), base tree `cb73304e0ba8`. My tree is `acb3cb8b7b23`, the lane's. Ledger 0. I did not audit those two patches here.

A check of the difference from the cut I took. Applying the lane's difference file to the old cut gives the new one, file for file, but for the two data files it leaves out. Those two differ only as the two secure-Test patches explain: two lines leave the known-faults list and two lines of the record change.

**My two changes are made.** `--accept-keys` prints every changed answer in full and records only those. The page says lessons are not held by the record. The checker's tests and the safety test pass, 53 of 53.

**Can `--secure-read` print a Test's answers into a log? No.** I changed the words of questions in both Tests, gave others a made-up key, and broke two outright, with a marker in each. I ran the plain check, `--accept-keys`, `--accept-keys --secure-read`, `--bank` and `--out`, and searched everything printed. No marker, no question's name and no Test's internal name came out, even where a question could not be made. The script names the file to open, and nothing more. Without `--secure-read` nothing is recorded for a Test, the exit code is 1, and the next run is red again.

**Can the refusal be skipped silently in CI? Not as delivered, but one line of a workflow could do it.** The platform test reads the committed record and takes no flags, so a pull request stays red until a person commits the new record, where the changed lines show. But a CI step that passed both flags would exit 0 and write the record for the tests after it. Nothing stops that today.

**The two lines:**

1. Refuse `--accept-keys` where `CI` is set.
2. The platform test's own failure still names the Test and the question when a secure question changes. Its log is public, and the page says that is never printed. The second line closes it.

I tried both: with `CI=true` the command stops with exit 2; the test is still red for a changed secure question and no longer names it; the checker's 39 tests pass with `CI` set.

```diff
diff --git a/scripts/check-whole-bank.mjs b/scripts/check-whole-bank.mjs
index 22061c33b..c9209fb5a 100644
--- a/scripts/check-whole-bank.mjs
+++ b/scripts/check-whole-bank.mjs
@@ -35,6 +35,7 @@ if (!MODES[mode]) { console.error(`--mode is one of ${Object.keys(MODES).join(',
 const only = argOf('--bank')?.split(',') || null;
 const out = argOf('--out');
 const accept = process.argv.includes('--accept-keys');
+if (accept && process.env.CI) { console.error('--accept-keys says a person read the answers: it does not run in CI.'); process.exit(2); }
 if (accept && only) { console.error('--accept-keys writes the whole record: run it without --bank.'); process.exit(2); }
 
 const RECORD = path.join(ROOT, 'scripts/whole-bank-key-record.json');
diff --git a/tests/platform/wholeBankCheck.test.mjs b/tests/platform/wholeBankCheck.test.mjs
index 95a5c1e1b..c59ab73da 100644
--- a/tests/platform/wholeBankCheck.test.mjs
+++ b/tests/platform/wholeBankCheck.test.mjs
@@ -33,5 +33,6 @@ test('every released question was checked, and none has a fault nobody holds', (
 
 test('no answer changed that nobody has read', () => {
   const { changed, added } = compareRecord(read('whole-bank-key-record.json'), recordFor(pathBanks()), workedRows(run.rows));
-  assert.deepEqual([...changed, ...added], [], 'read each answer with: node scripts/check-whole-bank.mjs --accept-keys');
+  // '#all' marks a secure Test's line: this log is public, so it is not named.
+  assert.deepEqual([...changed, ...added].map((key) => (key.endsWith('#all') ? 'a secure Test question' : key)), [], 'read each answer with: node scripts/check-whole-bank.mjs --accept-keys');
 });
```

**Not run by me:** the full suite on this tree; the lane's is running.

## The whole-bank checker lane: the checker TAKE WITH CHANGES (two), the five ASVAB questions TAKE

**Covers:** `claude/lane-whole-bank-checker` at `3dca4b07ef6f`, `slice-patches/`. Every tree I rebuilt is the lane's:

| Patch | sha256 | On main `06dfdc163` | On main `e9327740ce0d` |
| --- | --- | --- | --- |
| WHOLE-BANK-CHECKER, alone | `1ec5a6f52ad0eb21f280b634fcaa38ed72dcea10b0b375e47a8908db2b438622` | `56c75be27f45` | `7e8c7b001510` |
| ASVAB-1 | `cd2942f8bb35a7c41f63bcab22dbb9850d99c06aa35b81d8e987be163332eee7` | `80be2204e834` | `dd2569aee814` |
| ASVAB-2 | `66ace9a426a9c30a2eb3eeeec105082e3a9c6ae297aac2bee077f4f4075bc4a0` | `93b73c66b6e2` | `3bed4319d67c` |
| ASVAB-3 | `c03350d075084adc9f3929596e322090fe7fde31f3aa7fc14a35b485a933540a` | `9b4657e5fcf4` | `04ffd1ffa446` |
| ASVAB-5 | `306e088be88e2f9bb8f3bf8a14ab4e6bd7f10f04c9edefde7488a1e75238117f` | `56d3093f07ab` | `739e482c0cf9` |
| ASVAB-6 | `8ff0a56f818b7a87aa9c84d1da226e6cf91d7a8aae208985ea500a3aaefec9b5` | `b096a6200658` | `28db99d470b6` |

All apply on both mains, and the ledger is clean for each patch on each. ASVAB-FIVE-OVER-CONTENT-FIXES (`606283a70be3a60877aa7a828935f5f26da53156ad61f0498e740d33266a7064`) applies on that lane's stack as it stands today (`426fd3b94`, tree after `3f6398790130`). I read its five questions with the lane's draft of patch 4 in the stack: they are the same as the five single patches make, 28 ASVAB tests pass, and the ledger is clean.

### The five ASVAB questions: TAKE, each, once the owner says yes

I worked each by hand, then by my own arithmetic on the words a student reads, over every number combination (for ASVAB-5, one in eleven of 66,096). Then the server's own grader marked every option of 1,500 served versions of each.

| Question | On main: exactly one right option, and it is the one marked | After |
| --- | --- | --- |
| ASVAB-1, solve across a bracket | 0 of 988 | **1,029 of 1,029** |
| ASVAB-2, second drum | 0 of 2,006 (no option has its π) | **2,006 of 2,006** |
| ASVAB-3, fraction as a quotient | 3,393 of 3,394 | **3,393 of 3,393** |
| ASVAB-5, least of four negatives | 0 of 6,009 | **6,009 of 6,009** |
| ASVAB-6, angle beside | 0 of 1,924 (two angles fit) | **1,924 of 1,924** |
| Marked by the server as I mark it | 1,500 of 7,500 | **7,500 of 7,500** |

The solutions, hints and feedback agree with the new answers. The three copies of the bank are the same file.

**For the owner, in plain words:** five ASVAB practice questions are wrong or unclear today. Two of them mark a wrong answer right every time: "Solve 7x + 72 = 11(x − 4)" takes 18 when it is 29, and "which is the least" refuses −76 when it is the least. One leaves π out of all four options. One asks for "the third interior angle" when two would do; it will ask for "the interior angle beside the exterior one". One had two right options in one version of 3,394. Work already marked is not marked again. Is that all right to go live with the next functions deploy?

### Do the five new names only read, and is the longer list a loosening?

They only read, and it is not a loosening.

- **They only read.** With no network at all, the CI run of every bank and lesson opened no Firebase app, looked up no credential and wrote no file. A trace of every system call over the ASVAB bank shows no socket and no write; the only programs started are its own four workers. It writes only when asked: its record with `--accept-keys`, a report with `--out`.
- **The list.** It holds files that use a loader already allowed. Being on it excuses a file from nothing else. I tried: a listed file that opens the database, one that loads the live functions, one that loads by a computed name, and a sixth file not on the list. Each turned the test red. The test does say its lists may only shrink, so the longer list still needs its yes from whoever holds that rule.

### Can it go red for the right reason?

Yes, with one gap and one weak spot.

- **Banks and secure Tests:** I planted nine wrong keys, formulas, words and options. Eight were caught: by working the answer again, by reading the solution, or by the record.
- **The ninth is only a note.** I made a wrong option of "Which expression is equivalent to…" equal to the right one, in other clothes. The checker saw it, as "server reads two options as one answer", but that is a note and never fails. For later: fail it where the question asks for an equivalent expression.
- **Lessons are not held by the record.** Of four wrong answers planted in lessons, three passed: a reversed inequality, a moved choice with a wrong number beside it, and a sort card in the wrong group. The page promises that a change it cannot work out fails until someone reads it. That is true of the banks and secure Tests only.
- On main `e9327740ce0d` the checker alone passes, with its own tests and the safety test: 51 of 51.

### The two changes

**1. `scripts/check-whole-bank.mjs`: `--accept-keys` must print every answer it records.** It prints the first 40 and records all. I changed 60 questions: 40 were shown, 60 were recorded. With the content-fixes patches and the five on, 863 change, so 823 would be accepted unseen. With this line all 60 were printed:

```diff
-  const wanted = new Set(unread.slice(0, 40));
+  const wanted = new Set(accept ? unread : unread.slice(0, 40));
```

**2. `docs/platform/WHOLE_BANK_CHECK.md`, under "What it cannot see": say so about lessons.** Add:

> - **A wrong answer in most lesson questions.** The record holds the Path, exam and secure Test questions only. A lesson answer that no rule can work out can change without this check going red.

### What it costs others

- **Landing order.** With the five and the checker both on, the platform suite is red until the record is written again: ASVAB-2 and ASVAB-6 are "changed and unread". Run `node scripts/check-whole-bank.mjs --accept-keys`, read the two it prints, commit the record, and take the four fixed lines out of `scripts/whole-bank-known-faults.json`. I ran that command: the check then passes.
- **Every later patch that changes a bank question's words or key** needs that command once, a minute or two each time, and its record committed. Two such patches side by side can clash in the record, which is then written again.
- It adds about 45 seconds to the platform suite here.

### Does content-fixes patch 4 still make a right solution wrong? Yes

CONTENT-FIXES-4-EXPLANATIONS, sha256 `fe6c079eb7ba…`, is still the file on that lane's branch at `5a59dec26`. In "Absolute Value Transformations Bridge", practice question 8, each student has their own numbers, but the patch gives everyone "|−3| = 3 and |6| = 6. The maximum is 6." I drew it for 40 students: **the solution is wrong for 33.** One is asked about −5 to 2, where the answer is 5. Main is right today.

The draft (`bf038aec29b3297cd763b2fa9869c882299c27a92acd02a1188181f389f9ceb4`, tree `7fef553dced1`, mine too) changes only those two lines and adds a test. It is wrong for 0 of 40. Its test is red on patch 4 as cut and green on the draft, and that lane's patches 5 to 13 go on top unchanged. **The combined file PR-3-WORDING-AND-EXPLANATIONS holds the same fault.** Neither should land as it is.

**The full suite.** The lane did not run shards 1 and 3 again after its last change, so I ran all four on main `e9327740ce0d` with the five, the checker's first cut and the record written again (tree `2c010ae31c3d`): 22,202 tests, 22,199 pass, 2 skipped (they need the database emulator), 1 fail. The one that fails is "over past pull requests, the affected set includes every test…", which fails here on plain main too, for want of older history. Nothing here loads in a student's first page: no file under `src/` changes. I did not try the five in a browser, and I did not check the lane's account of 3,061 questions read by separate sessions.

## The three re-cuts from the demo evidence lane: CONFIRMED

**Covers:** `claude/lane-demo-evidence-screens` at `4e68c30d426c`, `slice-patches/`, on main `44403d0d1fe9`. My trees are the lane's:

| Patch | sha256 | My tree |
| --- | --- | --- |
| QUESTION-BENCH-READS-SECTIONS | `222d86a4df3dcc739c8d4f21a436662948c1b67afff178184699330ff333f438` | `6eccecfc1dad` |
| QUESTION-BENCH-SUBMIT-COUNTS, on the first | `faf3efd6cff0e6eafe22aa6764ca067a7589885b950335b3f338f4547030116d` | `795fd60c7f6e` |
| HONORS-MIX-READS-SECTIONS, alone | `aa73e0debb1b599b3c50ade6ecc10d9414d81b65809f0acaca6fe30c43a07b84` | `04d857b59f2a` |
| All three together | | `acb3f9ec7458` |

Compared line by line with the ones I took: the bench patch has my one line and two new tests; the other two are unchanged but for dates and the ledger's order. Ledger 0. 96 related tests pass, 0 skipped. I broke both guarded lines: taking my line out turns the family test red, and not preparing the question as a student's page does, which stayed green before, now turns the new test red. The lane's full suite on all three was still running when I read its page. The owner's yes is still needed, in the words already on this page.

## WORKSHEET-3-PAGE-FLOW: TAKE, once the owner says yes

This patch moved to the worksheet audit while I was finishing it. This is the whole reading, for that audit to use.

**Covers:** `claude/lane-worksheet-whole` at `a394ce97f0ee`, `slice-patches/WORKSHEET-3-PAGE-FLOW.patch`, sha256 `a9c934d1bdd8a6b1337f0caace7275580e4c65f8c5331454e8e164e0e11df5e2`. On main `5f52032a5c5c` with patches 1 and 2 (`9c378c26e716`) my tree is `3cdc347f5bad`, the lane's. Ledger 0.

**One thing in the lane's account is wrong, and it makes the patch matter more.** It says all 57 student sheets print on main and no student question is parted. That holds only without the site's own stylesheet. With it, the **student sheet** of Systems of Linear Inequalities (`T2_L5`) and its honors version fail too: "Question 13 in "Classwork" is taller than one printable page." So a teacher cannot print any copy of those two lessons today. A student's own download uses the same page maker, but I did not try it. With the patch they print, and question 13 goes over two pages. The lane's browser check should load the site's stylesheet.

**What I checked**, in the sealed browser at 1366 by 768, with the site's stylesheet, all 57 lessons and all three copies, 171 exports:

- 8 exports fail before the patch, 0 after. No page runs over its foot, none has no question, no heading stands alone at the foot, and no notice is printed.
- In the 163 that printed before, the words, the graphs, the order and the questions on each page are the same. The one difference: a section that begins at the top of a page no longer says "continued".
- 14 cards are parted in the 8 exports that failed. Each piece keeps its number, and every answer line and solution line the key should print is there once. No student sheet has an answer or solution box.
- I printed three copies of `T2_L5` and `T2_L4` with the real PDF maker and looked at the parted pages. The graphs stay with their question and the answers follow under "Question · continued".
- Made-up giants: 500 answer lines give 14 full pages, 120 choices give 7, 40 graphs give 12. None loops, and no line is lost or printed twice. A single paragraph taller than a page is replaced by the notice, and the rest prints. It gets slow only far past any real lesson (500 lines took 99 seconds here).
- 51 worksheet tests pass, 0 skipped. First load by content against main: 0 bytes, no file changed.

**Tests.** Of 14 faults I planted, 8 turned red. Two of the six that stayed green are in the flow: pieces lost when a cut fails under the sheet's title, and a new section called "continued". The test below passes today and turns both red. I recommend it, but it need not hold the patch. The other four are in the page's own drawing (the number on a continued card, where the foot is, whether an answer box may be parted, the notice's words), which only a browser check can see. The lane says plainly that its check is run by hand and is not in CI.

```diff
diff --git a/tests/platform/worksheetPageFlow.test.mjs b/tests/platform/worksheetPageFlow.test.mjs
index cc01fd527..52d85a4b4 100644
--- a/tests/platform/worksheetPageFlow.test.mjs
+++ b/tests/platform/worksheetPageFlow.test.mjs
@@ -112,6 +112,15 @@ test('a question that fits a page is never cut, and a heading says when it is co
   ]);
 });
 
+test('a question whose first line fits no room under the title moves whole, losing nothing; a section that begins there is not called continued', async () => {
+  const lines = (name, count) => new Piece(name, 0, { lead: 0, children: Array.from({ length: count }, (_, line) => new Piece(`${name}l${line}`, 40)) });
+  const first = await layOut([{ label: 'Practice', questions: [{ number: 1, blocks: () => [lines('a', 2), block('b', 20)] }] }], 100);
+  assert.deepEqual(printed(first), ['al0', 'al1', 'b']);
+  const small = { number: 1, blocks: () => [block('a1', 40)] };
+  const pages = await layOut([{ label: 'Warm-Up', questions: [small] }, { label: 'Practice', questions: [{ number: 1, blocks: () => [block('p1', 90)] }] }], 160);
+  assert.deepEqual(pages[1].leaves(), ['=Practice', '#question 1', 'p1']);
+});
+
 test('a question that cannot be drawn or fitted leaves a notice, and the rest of the sheet prints', async () => {
   const good = (number) => ({ number, blocks: () => [block(`q${number}`, 40)] });
   const pages = await layOut([{ label: 'Practice', questions: [
```

**Small things to know:** an empty work box can land alone on the next page (`T2_L5` student sheet, page 10). When the first question's opening paragraph is taller than a page, page 1 holds only the sheet's title. When a question's words do not fit a page, the key's notice also replaces its answer.

**Not run by me:** the full suite (the lane's: 22,142 run, 22,140 pass, 0 fail, 2 skipped) and the Export dialog itself.

**For the owner, in plain words:** today Systems of Linear Inequalities and its honors version cannot be printed at all, and Graphing Inequalities in Two Variables and its honors version have no teacher copy, because one question is taller than a page. With this, that question carries on over the next page, marked "Question · continued", and every lesson prints. If a question still could not fit, the sheet says so and prints the rest. There is no switch. Is that all right to go live?

**WORKSHEET-2B** (`c347263321c6…`), seen but not audited: its code and test are line for line the change I wrote under patch 2; only ledger records are added.

## WORKSHEET-2-ANSWER-KEY: TAKE WITH CHANGES (one), once the owner says yes

**Covers:** `claude/lane-worksheet-whole` at `e5830c00acc3`, `slice-patches/`, sha256 `13b236a05448a5a0c2f88164d3acca6c9ef013c687a5e605ba883fcdd597a937`. On main `5f52032a5c5c` with worksheet patch 1 (`b473c6fd9c05`) my tree is `9c378c26e716`, the lane's. On `06dfdc16382a` my trees are `e297bdc7afec` and `ba9996df22a2`, the lane's. Both patches also apply cleanly on main `44403d0d1fe9` (tree `04079a05d889`). Switch ledger: 0 offenders.

**In short:** I found no printed answer that is wrong, and none that belongs to another version of the sheet. Nothing from the key reaches a student sheet. Nine questions print only part of their answer, and five kinds of answer have no test behind them. One change fixes both. Nothing printed is wrong without it, so if the patch is already moving it can land as it is, with the change right behind.

### Is any printed answer wrong?

All 1,729 built-in questions, for two made-up viewers (3,458), print an answer. What I checked, by my own work and not the lane's:

| Kind | How | Wrong |
| --- | --- | --- |
| Step algebra, all 238 | My own reader puts 7,200 values, and each stated boundary, into the question's own equation | 0 |
| Systems, 126 | Solved again from the equations in the prompt | 0 |
| The other 174 systems and inequalities (79 different) | Read by hand: boundaries, solid or dashed, shading, corners | 0 |
| Card sorts, sort boards, lines, polynomials and division, matrices, radicals, sequences, inverses, intervals, mappings, function graphs, new item formats, models and tables | Every different question read by hand, 495. Answers that rest on a drawn graph or a hidden set of points I checked against the prompt only | 0 |
| Questions in parts | 100 drawn at random and read by hand; the lane marks all of them | 0 |

Against the key as it prints today, 680 answers change only a sign's look (`<=` to `≤`, `=: ` to `=`) and 114 are fuller or reworded. The one thing lost: a synthetic division used to say "(remainder −14)" and now shows it only as the last number of the bottom row.

### Right for the version on the sheet?

Yes. Over all 57 lesson files and three choices of student (one, another in honors, and none), 246 keys and teacher copies carry the same questions, numbers and choices as that student's sheet. Only the answer lines differ from what the old copy printed. The 48 lessons that need a student still refuse without one.

### Can anything reach a student sheet?

No. The 123 student sheets are the same before and after, and making one never asks for answers. In a built page the student sheet never starts the worker. When the worker's file is missing, when it fails, and when it sends back the wrong number of answers, a key is refused with "The answers could not be worked out, so no PDF was made. Check your connection and try again."; the student sheet still prints. The teacher sees that sentence in the usual "Could not export PDF" message (read in the code).

### The one change

1. **Nine questions print part of their answer.** Seven models (`m3l3-cw-1`, `m3l3-cw-12`, `m3l3h-cw-1`, `m3l3h-cw-10`, `dol3-review-q02`, `q_classwork-2_2_6`, `q_classwork-2_2_7`) ask for a table and the key leaves it out. `dol2r-pr-1` asks for every key attribute and the key gives the minimum, the axis and the range, with no intercepts, behavior or domain. `dol2r-cw-1` leaves out where the function rises and falls.
2. **Five kinds are unguarded.** Of 14 faults I planted, 9 turned the tests red. Five stayed green: a sort board's group names swapped, independent and dependent swapped, the domain printed as the range, the meanings of x and y swapped, and a tool's values one line out. These are the kinds the lane says it does not mark.

With the change below, all nine print in full, no other question loses anything, the file's 9 tests pass, and all five faults turn red. `dol5-review-q14` and `dol5-honors-q27` are also reworded, to the same answers. I did not run the full suite with it.

```diff
diff --git a/src/platform/resources/assignmentAnswerKeyLines.js b/src/platform/resources/assignmentAnswerKeyLines.js
index 219106b42..7a4788682 100644
--- a/src/platform/resources/assignmentAnswerKeyLines.js
+++ b/src/platform/resources/assignmentAnswerKeyLines.js
@@ -168,17 +168,28 @@ const functionLines = (question) => {
     asks(question, 'xIntercept', 'xInterceptExists') && Array.isArray(question.xIntercepts) && `x-intercept: ${crossings.map((point) => `(${pointText(point)})`).join(', ') || 'none'}`,
     asks(question, 'zeros', 'xInterceptValue') && Array.isArray(question.xIntercepts) && `Zeros: ${zeros.join(', ') || 'none'}`,
     asks(question, 'yIntercept', 'yInterceptExists') && 'yIntercept' in question && `y-intercept: ${question.yIntercept ? `(${pointText(question.yIntercept)})` : 'none'}`,
+    asks(question, 'extremePoint', 'extremeKind') && question.extreme?.point && `${question.extreme.kind === 'maximum' ? 'Maximum' : 'Minimum'}: (${pointText(question.extreme.point)})`,
+    asks(question, 'axisOfSymmetry') && question.axisOfSymmetry && `Axis of symmetry: ${readable(question.axisOfSymmetry)}`,
+    asks(question, 'behavior') && question.behavior && `Behavior: ${readable(question.behavior)}`,
     asks(question, 'domain') && question.correctDomain && `Domain: ${setText(question.correctDomain)}`,
     asks(question, 'range') && question.correctRange && `Range: ${setText(question.correctRange)}`,
   ].filter(Boolean);
 };
 
+const relationshipTable = (question) => {
+  const [, variable, rule] = /^\s*\w+\s*\(\s*(\w)\s*\)\s*=\s*(.+)$/.exec(clean(list(question.correctEquation)[0] ?? question.correctEquation).replace(/−/g, '-')) || [];
+  const line = rule && asks(question, 'table') ? lineOf(rule, '0', variable) : null;
+  const rows = line ? list(question.tableXValues) : [];
+  return rows.length ? `Table: ${rows.map((x) => `(${x}, ${shown(line.a * x + line.b)})`).join(', ')}` : null;
+};
+
 const relationshipLines = (question) => {
   const named = (id) => clean(list(question.quantities).find((entry) => entry?.id === id)?.label) || clean(id);
   return [
     question.correctIndependentId && `Independent quantity: ${named(question.correctIndependentId)}`,
     question.correctDependentId && `Dependent quantity: ${named(question.correctDependentId)}`,
     question.correctEquation && `Equation: ${readable(question.correctEquation)}`,
+    relationshipTable(question),
     question.continuity && `Discrete or continuous: ${clean(question.continuity)}`,
     question.correctDomain && `Domain: ${setText(question.correctDomain)}`,
     question.correctRange && `Range: ${setText(question.correctRange)}`,
@@ -200,6 +211,8 @@ const OWN = {
   openSortBoard: boardLines,
   functionGraph: completedTableLines,
   relationshipModel: relationshipLines,
+  // A lesson's own summary may name only some of what the question asks.
+  functionCharacteristics: (question) => (clean(question.solutionReview?.answerSummary) ? functionLines(question) : []),
   contextInterpretation: pointMeaningLines,
 };
 const PRINTED_BY_FIELD = new Set(['multiAnswer', 'matrixLab']);
diff --git a/tests/platform/answerKeyAnswersEveryQuestion.test.mjs b/tests/platform/answerKeyAnswersEveryQuestion.test.mjs
index 2e346bfc7..8e6c250d9 100644
--- a/tests/platform/answerKeyAnswersEveryQuestion.test.mjs
+++ b/tests/platform/answerKeyAnswersEveryQuestion.test.mjs
@@ -180,3 +180,17 @@ test('only a teacher screen can ask for the answers', () => {
   files.filter((file) => /\/student\//i.test(file)).forEach((file) => (
     assert.doesNotMatch(code.get(file), /teacherKitLoader|buildTeacherAssignmentWorksheetModel|editorPreflightWorker/, file)));
 });
+
+test('one question of each kind no grader reads back, pinned: read by hand against its question', () => {
+  const linesOf = (id) => {
+    const found = everyQuestion.find(({ where }) => where.includes(` question ${id} `));
+    assert.ok(found, id);
+    return found.lines.join(' | ');
+  };
+  assert.equal(linesOf('m3t2l5h-p-14'), 'A region above both lines: y > 2x + 1 and y > 2x − 3; −4x + 2y > 6 and y > 2x − 5 | A region below both lines: y < −x + 4 and y < −x − 2; 6x + 3y ≤ 9 and y < −2x + 8 | A region between the lines: y > x − 2 and y < x + 6; x + y ≥ 3 and x + y ≤ 7 | No solution: y > 3x + 5 and y < 3x − 1; 2x − y > 4 and 2x − y < −1');
+  assert.equal(linesOf('m3l3-cw-12'), 'Independent quantity: Time hiking | Dependent quantity: Troop’s elevation | Equation: h(m)=4800−20m | Table: (0, 4800), (60, 3600), (120, 2400), (180, 1200), (240, 0) | Discrete or continuous: continuous | Domain: 0 ≤ m ≤ 240 | Range: 0 ≤ h ≤ 4800');
+  assert.equal(linesOf('tg-u1-h1'), 'Domain: −4 < x ≤ 6 | Range: 0 ≤ y < 5');
+  assert.equal(linesOf('dol2r-cw-1'), 'x-intercept: (−3, 0), (1, 0) | Zeros: −3, 1 | y-intercept: (0, 2) | Maximum: (−1, 4) | Axis of symmetry: x = −1 | Behavior: Increasing on (−∞, −1) and decreasing on (−1, ∞) | Domain: (-∞, ∞) | Range: (-∞, 4]');
+  assert.equal(linesOf('m3t2l1-pr-13'), 'x-coordinate: Number of months = 4 months | y-coordinate: Total cost = 56 dollars');
+  assert.equal(linesOf('tgp-u3-6'), '(f ∘ g)(2): 17 | (g ∘ f)(2): 9');
+});
```

### Smaller things, for later

- `m4t1l3-cw-5` and `m4t1l3h-cw-5` ask for the nearest thousandth and the key prints `0.078125`, not `0.078`. It did before.
- Sort answers name cards the paper does not show ("cards 1, 4", "Card A"). The key fits the screen. Printing the cards is the student sheet's matter.
- Stacked fractions on neighbouring lines touch (Algebra 1 DOL 3 review, question 9). They can still be read.
- "Predict at x =: 3.5" and "The zero of f is −20.: False" read oddly.

### What I ran

- The new test file, the four changed ones and every worksheet test: 64 pass, 0 fail, 0 skipped.
- First load, by content with file names held still, against main `5f52032a`: 0 bytes and no changed file for sign in, student Home and teacher Home (both worksheet patches in).
- Real PDFs from a production build, the app's own worker working out the answers, in the sealed browser at 1366 by 768: four keys, one teacher copy, one student sheet. Answers took under a second here. I used a small page that calls the app's own export, not the teacher's Export dialog. No outside host was tried.

**Not run by me:** the full suite (the lane's: 22,137 run, 22,135 pass, 0 fail, 2 skipped), the Export dialog itself, and a slow Chromebook.

**For the owner, in plain words:** today the answer key and teacher copy leave many questions with no answer in words. With this, every built-in question has one. If the answers cannot be worked out, the teacher gets a message and no PDF instead of a key with gaps. Student worksheets do not change. There is no switch. Is that all right to go live?

## THE DEMO SCHOOL'S TRUE SCREENS (demo sample work, slice 1): TAKE, for the preview branch

**Covers:** `claude/lane-demo-sample-work` at `db32d90879d2`, `slice-patches/DEMO-TRUE-SCREENS.patch`, sha256 `b16400051eec6ffc8304aeaf0fbe7f777259ff65e160af5d74ec824dfccd1a17`, on `claude/preview-new-student-view` at `adf44521d739` (not main: the demo school is not there). Applied by me from scratch: tree `52466468d700`, the lane's. On the preview's newer head `e8a998768344`: tree `14173b32e303`, also the lane's; I did not run it there.

- **Nothing under `src/`, `functions/`, the rules or the workflows changes.** One script line in `package.json`, five demo files, a new check and a new test.
- **The ordinary test school is untouched.** I built its records three ways, before and after: the same, byte for byte.

### Do the four screens now say what is true?

I ran the lane's new check on both versions, and opened three of the four screens myself, at 1366x768 as the demo teacher.

| Screen | On the old demo, by the check | Now |
| --- | --- | --- |
| Tests | our test tool's error, with "harness" and "fake" | "No secure exam sessions yet". Create a session says "This is not part of the demo school." |
| Goals | 12 students in a class of 30, 10 of them not in the school | "30 students in the class. 0 set a goal", and 12 students for Period 1. True, and empty |
| Failure notices | three people not in the school, and a TEAMS reading | "This class is not linked to TEAMS yet" |
| A support plan | "synthetic" | the check and the new test pass: no such word, and no condition named. I did not reach this screen in my own drive |

**The check is real.** On the old demo it exits 1 and names all of these. On the new one it opens 62 screens, exits 0, and lists 19 still empty, each with what it waits for. No workflow runs it yet, so it guards nothing until one does.

**My faults:** 4 of 4 red (a condition in the plan's name, the old note, the old provider name, our machinery in the visitor's sentence).

### The three suite failures

- **Two I confirmed on the untouched base:** "every lesson a browser driver… is in DRIVER_LESSONS", and "over past pull requests…". Both fail the same way before and after.
- **The third I could not find.** The lane puts it down to a built demo folder on its machine and does not name the test. With such a folder present, the 29 test files nearest the demo and 11 that scan the repository gave no third failure, before or after. The lane should name it.

### Change with it, not after it

The preview's start page (`scripts/lib/demoSchoolPreviewPage.mjs`) and `docs/preview/README.md` still tell visitors that Goals shows a made-up class. This patch makes that untrue. The lane says so and was not cleared to touch them. Whoever applies this should change those words in the same step.

**How the pages were opened:** the built demo school, in the sealed, blocked and logged browser. No outside host tried. **Not run by me:** the full suite, and the demo's own journeys (the lane reports that Shot 1 fails the same way on the untouched base).

## THREE DEMO EVIDENCE PATCHES: the Question bench and the Honors mix

**Covers:** `claude/lane-demo-evidence-screens` at `46aca318e6cb`. Each applied by me from scratch, ledger 0 each, first load 0 / 0 / 0 by content.

| Patch | sha256 | Tree on `5f52032a5c5c` | Verdict |
| --- | --- | --- | --- |
| 1 `QUESTION-BENCH-READS-SECTIONS` | `f0923eed236d4abad40b0f57536db0740022f8ee22503af315b46e202d7a3b60` | `4756cfd7e553` | **TAKE WITH CHANGES** (one line), once the owner says yes |
| 2 `QUESTION-BENCH-SUBMIT-COUNTS`, on 1 | `66d6fa801d00944f217a05e5e52b914fad773f321eeefbbf8f0ec5c6dc4fc507` | `09376669fd5e` | **TAKE**, once the owner says yes |
| 3 `HONORS-MIX-READS-SECTIONS` | `a7bc72f2222c92a36cc426822975bb2c705d569006cc136a3a1437bf9259855c` | alone `83c8cfc416cb` | **TAKE**, once the owner says yes |

All three together: `8d1eb1a30224` on that main, `8f1fde5ac70a` on `06dfdc16382a`. They also apply to today's main `44403d0d1fe9`: `d28862f8be60`.

### The change to patch 1

**A real lesson's questions are listed as "Solve {{equation}}".** I put the built-in lesson Solving Linear Equations into the made-up school. 11 of its 37 questions showed that on the bench's list. The patch puts numbers in for one way of making numbers (`generator`) and misses the other (`questionFamily`), which the built-in lessons use: 471 questions in 41 of the 57 lesson files. The lane's test and its made-up lessons hold only the first kind.

- **`src/components/teacher/PathSimulator.jsx`, in `questionLabels`:** `item?.generator && generateQuestion(item)?.prompt` becomes `(item?.generator || item?.questionFamily) && generateQuestion(item)?.prompt`. Give `generateQuestion` nothing more: with a key of its own, the list shows other numbers than the question drawn below it.
- **Tried:** none of the 37 shows a placeholder, and three I opened have the same numbers in the list as on the board. The lane's tests pass. It needs a test with a family question, and its ledger row written again.

### What a bench Submit can reach: nothing of a real student's

- **On screen:** I answered questions on the bench wrong and right, pressed Force Correct and Force Incorrect, and opened the simulated student's pages and week. Then I compared every record in the made-up school with what was there before. The only change was the "who is online" marks, which the made-up school also writes with nothing pressed.
- **In the code:** a Submit goes to a made-up student held in the page's memory. Nothing in the bench saves a grade, a week or a class.
- **One kind of question does call the server: a modeling lab.** It cannot write from here. The bench gives it no lesson, so the page stops before it sends (`submitModelingLab`, `src/services/modelingLabService.js`), and the server takes such work only from a signed-in student. The teacher will read that the lab was not confirmed. No built-in lesson holds one.
- **The first lesson does not leak** into the simulated student's own pages. It counts there only once there is work on it. I planted that fault two ways, and both went red.
- **Class lists:** the bench uses none. It lists the lessons the teacher's screen already holds.

### Patch 2, on screen

The lane had not opened this one, so I did. With patch 1 alone, a right and a wrong answer both read "Question 1 left unanswered". With patch 2: "attempted after 1 attempt", then "correct after 2".

### Patch 3 does not change which classes or students a teacher sees

The rows still come from the same list of class periods, and nothing is fetched. For an Honors class the line "Recent sequence: 100% core · 0% prerequisite · 0% CCMR" now shows where the class has lessons, and stays away where it has none. A lesson of another class does not count, and neither does a question the teacher took out.

### Faults: 10 of 11 red

The green one: the bench using a lesson's questions without preparing them as a student's page does. Worth a line; not a condition.

**For the owner:** "The Path Simulator's Question bench now opens on the lessons a teacher has published, and keeps answers there as right or wrong. An Honors class shows the mix of its recent questions. May both go in?" No switch.

**How the pages were opened:** the made-up school at 1366x768, as a teacher, in the sealed, blocked and logged browser; no outside host tried. **Run:** 80 of 80 tests on the simulator and the rigor mix. **Not run by me:** the full suite (the lane's: 22,137, 0 failed), a phone, dark theme, the new teacher view.

## THE LETTER ALONE FINISHES AN EQUATION (the solver's fix B): TAKE, both patches, once the owed suites and the owner's yes to the merge are in

**Covers:** `claude/lane-solver-anywhere-design` at `b1e8c7342e24`, `slice-patches/letter-alone/`, on main `5f52032a5c5c`. Both applied by me from scratch; my trees match the lane's.

| Patch | sha256 | Tree | Ledger |
| --- | --- | --- | --- |
| 1, `LETTER-ALONE-FINISHES`, the rule. **Changes marks** | `35e275483f5c1f963a338fb9dd8e7a246113d6f5ef98387ea71090ea76ef36dd` | `aa7bf84402d3` | 0 |
| 2, `SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE`, words only, on 1 | `7764c44e21830abd58777bd74420ca5070d3e2fef19af94ec1655cd7e93b91c0` | `ec6e7570b779` | 0 |

**Still owed before it lands:** the lane's full suite and its grading emulators. My own full platform suite on both patches (tree `ec6e7570b779`) is done: 22,134 tests, 22,131 pass, 2 skipped (they need the database emulator), 1 fail. The one that fails is "over past pull requests, the affected set includes every test…", which fails here on plain main too, because this copy of the repository holds only recent history.

### The questions

I marked 1,996 boards under main's rule and under this one, by three markers: the lesson's grader on the server, the browser's check, and the race's marker given exactly what the browser sends.

1. **Does any board say solved, offer Submit or send itself when a marker would mark it wrong? None.** On main, 78 race boards did. With the patch all 78 wait. The 108 right ones still go, and are still right. Letters and answers in one or two pairs of brackets agree too. My Math Path's marker also wants the letter alone, so there the board and the marker now agree as well.
2. **Is any board stuck? None.** 300 boards that main calls finished no longer are. All 300 say what is left. In all 300 Simplify takes the letter, and the work is then marked right, by the race's marker too.
   - **The hardest case is not a trap, but it could mislead.** On (5x − 3x)/2 = (−14 + 18)/2 the message says "Use Simplify to finish that side", meaning the left. Simplify then highlights only the *right* side's fraction. The left is offered lower down, as "Or type a simpler version of … the left side". I did it in a browser and it works. A later change should point at the side the message names.
3. **Does anything right on main become wrong, beyond what was accepted? Yes, a little wider than "13 questions".**
   - **20 built-in questions, not 13,** can reach such a board: the lane's 13, and 7 more when the student moves the letter to the other side (`m3l1-wu-1`, and `tg-u6-q1`, `q2` and `q3` in both Thanksgiving packets). The lane does say 13 is a lower bound.
   - **The rule is wider than "like terms not combined".** 1w, w/1, w + 0, −(−w) and (−1)(−w) no longer finish an equation either. One comes up naturally: −w = 5, multiplied by −1 on both sides, leaves (−1)(−w) = −5. It says what is left, and Simplify finishes it. I think this is right: the letter is not alone. The owner should hear it in those words.
   - In a race nothing right becomes wrong. No board went from wrong to right.
4. **A page opened before the change:** it still says "solved" and lets the student submit. The server does not mark it right, and a try is spent. **On a question that allows one try, that is the only try.** Work saved but not sent is marked by the new rule at its deadline. So land it when no class is working, as the lane says, and with nothing due that night.

### In a browser (sealed, blocked and logged; no outside host tried)

At 1366x768, on test pages: classwork, DOL and test; the sum over a number; the Rewrite tool's factoring; final form asked; and both race kinds. Every unfinished board showed no Submit and said what was left. After Simplify, Submit came back, and the answer I submitted was marked right. Each race waited, then sent itself once x was alone.

### Patch 2, the words

True over what they are said of. My changes 3 and 4 are in, and change 2 fell away with the sentence it was about. On a DOL or a test the words never say "solved".

### Faults, first load, tests

- **Mine: 9 of 11 go red.** Two stay green in these tests and in the 19 test files nearest the rule. Each is worth one line, not a condition: (a) an equation with the letter on *both* sides, such as 5 + w = w, taken as finished; (b) the words lost for a slope-intercept question, such as 2y − y = 2x + 3, which would then wait in silence.
- **First load:** 0 / 0 / 0 by content, no file changed.

### For the owner

"You said an equation with like terms not combined is not solved. This makes the letter have to stand alone as written, so 1w = 5 and −(−w) = 5 are not finished either. 20 built-in questions can meet it. Nothing already marked changes. May it merge, at a time when no class is working?"

## THE SOLVER CHAIN'S LAST THREE CUTS: 5C, 5D and 5E, TAKE

**Covers:** `claude/lane-solver-anywhere-design` at `87b60d1b90e3`, `slice-patches/restack-5f52032a/`, on main `5f52032a5c5c`. I applied all twelve from scratch. Every tree matches the lane's, and the ledger exits 0 for each against its parent.

**The nine I read before are the same files,** byte for byte by sha256. Their tree here is `fa65562972a7`.

| Cut | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| 5C, the button | `53b2e6b323a29739316cd98b92b298b2091964486218774a42e29ed8bab2131e` | `72f8f32b838d` | **TAKE** |
| 5D, the student's lesson | `65fa8a2611ab6bc241113e84eb40e9d13a7ad6c333ff7cdc05098cf1aeddb522` | `f0f3fdd6a7c4` | **TAKE** |
| 5E, the preview and its check (tests only) | `7d828217c2c10e92a6cbfc62aae1f2ca0ecef412ebd88ffc6b20c696e411cb5b` | `aa3bd655c90e` | **TAKE** |

Nothing here reaches a student, so nothing in it waits for the owner. Turning the button on is his decision.

### Switch off

- **The built site is 5A's, byte for byte.** I built 5A, 5C and 5E with the release's mode, and compared every file: no difference. No built file holds a trace of the button.
- **First load** against main: 0 / 0 / 0 by content, no file changed. `functions/` and the rules do not change after 5B.

### Switch on, in the preview only

Read in a sealed, blocked and logged browser. Real Firebase calls were refused first; the pages tried no outside host. The page is the made-up school, signed in as a made-up student, in a lesson opened from Home.

- **The lane's check:** all 12 cases pass, phone and laptop.
- **What a student sees:** "Solve it step by step" under the answer box. The panel says first that a move makes the question count "as done with help", that it still earns its points, and what it counts less toward. Opening it, setting it up and Start mark nothing.
- **What is recorded:** I answered the same question right twice, once alone and once after two moves. The student is told "Correct" both times. The two stored records differ in three things only: the solver mark, "independent" turned to no, and the time spent. **The mark is not lowered.** It is recorded on the try the move was made in.
- **What a teacher sees: nothing yet.** The mark is kept in the record, but no teacher screen reads it. The student is told the question counts as done with help, and the teacher cannot see that it did. That is for a later slice, before any district turns this on.
- **No button** with the assignment's setting off, the district off, no calculator, or on a DOL. The Recovery screen never hands the setting over, so it has none.
- **The second try:** built as "no", as told. With the finished board still open, the next try counts as the student's own unless they make another move.
- **First load with the button on:** sign-in 0; each home page +70 bytes.

### The seven red tests: was the code mended, or the tests?

**The code, and three test lines moved with it.** 5C changes one assertion and 5D two, in `assignmentCalculatorSetting.test.mjs` and `graphingCalculatorPromptPreflight.test.mjs`. Each held the exact text of a line these cuts rewrite. Each still holds the whole new line, including what it does with the switch off. Nothing is loosened, skipped or removed.

### Faults planted by me: 10 of 12 red

Red, among them: the switch set on, an address that turns it on, the attempt not marked, the queue dropping the mark, every record marked, and a mark that never ends. The two green ones leave no trace of the button in the site: the hook chosen in every build, and the note that lets the build drop its call. What they can cost is a few bytes, and no test here compares bytes. Not a condition.

### Two things to know

1. **Over 3w − 2w = −9 − 16 the board says "solved", but the panel gives no result line** and does not say "done with help", though the try is marked. The panel wants the letter alone. The letter-alone patch the lane is cutting should settle it.
2. **Work closed by the deadline without Submit carries no solver mark.** The lane says so itself. Settle it before a district turns this on.

**Run:** 776 of 776 in the solver, calculator, district and switch tests, and 754 of 754 in the question screen, submission and outbox tests. **Not run by me:** the full platform suite on `aa3bd655c90e` (stopped when these cuts moved to audit three; this is a second reading), rules, callable tests, and the owner's preview branch.

## WORKSHEET-1-NUMBER-LINE: TAKE, once the owner says yes

**Covers:** `claude/lane-worksheet-whole` at `062d8f83b793`, `slice-patches/WORKSHEET-1-NUMBER-LINE.patch`, sha256 `2852ebe6b9d3aa278e772b0aca752aeb66c26d1af344f603cf18517fa15dafae`. Applied by me from scratch on main `870b3d78159b`: tree `1ac30618f296`, the lane's. On today's main `5f52032a5c5c`: tree `b473c6fd9c05`. Ledger 0 on both.

- **(a) The five are mended.** I printed both lessons as real PDFs, before and after, as student sheet, answer key and teacher copy, and looked at the pages. On the student sheet the "Given" box with `0 ≤ b ≤ 420`, `b > 420` or `80 < m < 140` is gone; the words and the empty number line stay. The sheets get one page shorter.
- **Nothing else changed.** I compared the full content of 342 sheets, old against new: all 57 lessons, two made-up viewers, three kinds of sheet. The only difference is that "Given" line.
- **It leaves 17 questions, not five.** The other 12 say the same inequality in their own words, so the box only repeated it. Their sheets lose nothing. (I first wrote 12 in all. I had counted by question number, and numbers start again in each section. The lane's 17 is right.)
- **(b) The test is real.** An answer, a hint, the answer's intervals, a graph target, an answer added to the prompt, the direction steps, answer lines and a solved number line were each planted in the student sheet: each goes red, in all 1,729 built-in questions for two viewers. The hidden Matrix Lab system printed: red.
  - **What it does not see:** it reads each question, not the finished sheet. A student sheet made as a teacher copy passes this file, but another worksheet test goes red. No built-in question holds a written solution, so solution lines on a student sheet pass it. A key kept in a field it does not name is caught only in a "Given" line.
- **(c) Pre-Flight: nothing that was refused is now accepted.** The check used to ask that a number line's inequality be printed, and it always was. Without this change, these lessons could not be published with a PDF. An inequality to solve is still asked for and still printed. **One case to know:** a teacher's number line question that keeps its inequality only in that field, with words such as "Graph the inequality", passed before and passes now, but its sheet no longer says which inequality. The student's screen never showed it either, so the question is already broken there.
- **(d) First load:** 0 / 0 / 0 by content, no file changed. No server function changes.
- **(e) Faults:** 12 planted go red in this test and 3 more in the other worksheet tests. Two stay green everywhere I ran them: Pre-Flight no longer asking for *any* inequality, and hidden mapping pairs printed. The first is worth one test line: a question to solve, with its "Given" line taken away, must be refused.

**One loss until the answer key patch lands:** the teacher copy and the answer key lose the inequality in words too. The solved number line is still drawn, and its ends sit on labelled marks in all five. But honors question 14 asks for a compound inequality, and the key no longer writes it. Land the answer key patch soon after this one.

**For the owner:** "Five number line questions print the answer on the student's worksheet. May we stop printing it? Until the next patch, the teacher's key shows those answers only as a drawn line." It changes every teacher's PDF on merge; there is no switch.

**How the pages were opened:** in the sealed, blocked and logged browser. Real Firebase calls were refused first; the pages then tried no outside host. **Run:** 331 of 331 worksheet and Pre-Flight tests. **Not run by me:** the full suite (the lane's: 22,113, 0 failed), rules, paper from a real printer, teachers' own lessons.

## SOLVED-BOARD-WORDS: TAKE WITH CHANGES, words to the owner. And a live marking fault in Solver Race

**Covers:** `claude/lane-solver-anywhere-design` at `17f0da577f54`, `slice-patches/solved-board-words/SOLVED-BOARD-WORDS.patch`, sha256 `f6b79031b3126e20662d7458dfdcb3cc02d727721d0552d138373849db5a2915`. Applied by me from scratch, my trees match the lane's:

| Base | Tree | Ledger |
| --- | --- | --- |
| main `870b3d78159b` | `3b459892bf69` | 0 |
| the nine solver cuts on it | `6e9c953b819f` | 0 |
| today's main `5f52032a5c5c` (the lane did not try this one) | `3eaabce1e3ef` | 0 |

### First: a live fault this patch did not make, and its words run into it

**In a Solver Race, a board like (6x − 2x)/4 = (9 + 11)/4 is called solved, sent by itself, and marked WRONG by the server.** This is on main today.

- **Seen in a browser** at 1366x768, on the repository's own auto-submit test page with rounds as issued. `6x − 9 = 2x + 11`: the board says "solved", then "Solved — sending your answer…", and sends `\frac{6x-2 x}{4} = \frac{9+11}{4}`. That page's server is a stand-in that always says yes.
- **The server's own marker says no.** I gave what the browser sent to `gradePathResponse`, the function the live challenge calls: wrong, score 0.5. With `x = \frac{9+11}{4}` it is right, score 1. The same happens with `−7x − 9 = 3x − 59`: wrong, score 0.33.
- **How wide:** I marked 186 finished race boards as the browser sends them. All 108 with the letter alone are right. **All 78 with the letter not alone are wrong.** The two "both sides" kinds are the common way in, but other linear and literal kinds can reach it by a longer route.
- **Why:** the browser asks the shared grader, which simplifies first. A race is marked by `gradeSolverRaceRelation` (`functions/shared/solverRaceEquivalence.mjs`), which wants the letter written alone. A race round takes one answer.
- **The lane's account says the grader marks both race kinds right.** That is the shared grader, not the one that scores a race.

So in a race, "the equation is solved … optional" is not true today, and neither is main's sentence. The patch makes this no worse. **It needs its own patch, from whoever owns the marking:** either the race's marker accepts these boards, or the browser does not send them. If the marker accepts them, these words become true in a race as well.

### The lead's questions

- **(a) Marks: the same, everywhere I looked.** `functions/` is the same tree before and after. I wrote my own sweep over 231 questions (the built-in ones, with several versions of each dealt question, and every Solver Race kind). Those that open this board were solved from both sides, with steps kept as written and not. 1,996 boards were marked on main and on the patch by the server's grader, the browser's check and the race's marker. **No mark differs.** All 13 named questions are in it, and are marked right by the server's grader and the browser's check. My longer routes reach 7 more built-in questions, 20 in all.
- **(b) Are the words true?** Over the 512 finished boards in that sweep: "isolated" appears only when the letter stands alone; the side named does equal the letter; "you can still simplify" is said of a number side exactly when there is arithmetic left. The words for a DOL, a quiz and a test never say "solved". Pressed in a browser for classwork, DOL, quiz and test.
  - **Is "optional" true when the question asks for simplified final form? For the mark, yes. For the question, no.** The board says "Target: isolate w in simplified final form", and under 3w − 2w = −25 the patch says simplifying is "optional". A student gets there by typing 3w − 2w + 9 as their simplification, which is accepted. Main says something worse there ("isolated in simplified final form"). No built-in Step Algebra question sets this; the systems tool's back-substitution does, and a teacher's question can. See change 2.
  - **On a DOL or a test,** the words do tell a student that the left side comes to w, and invite them to record. Main's "The variable is isolated" told them the same.
- **(c) The fourth line** works. I factored w out of 3w − 2w: "Factored w from the left side. The left side simplifies to w, so the equation is solved. You can still simplify both sides, but it is optional." On a DOL the same line uses the DOL words. With the letter alone it still says "The equation is now in the target form", DOL included, as on main.
- **(d) With `08-A11Y-P-YOUR-TURN`** (sha256 `7f4bf1764654…`): **neither order applies as cut.** Both patches add `docs/plans/switch-ledger/src/StepByStepAlgebraCore.jsx.json` as a new file. The code does not clash: leaving that one file out, both orders apply and give the same `src` and `tests`. See change 1.
- **(e) First load:** 0 / 0 / 0 by content with names held still, and no file changed on the three pages.
- **(f) Faults planted by me: 15 of 15 go red.** Among them: a DOL given the classwork words, the wrong side named, the fourth line forgetting that verdicts are withheld, and any arithmetic taken for one number.
- **(g) Solver Race and the solver support panel show the same words,** pressed in a browser. In a race they show for about half a second before the answer goes, so "you can still simplify" is an offer the student cannot take.

### The changes

1. **The ledger file, for whichever of the two lands second.** `docs/plans/switch-ledger/src/StepByStepAlgebraCore.jsx.json` must hold both patches' rows, six in all. Tried: the ledger exits 0, and the accessibility patch's own test file passes, 20 of 20.
2. **`src/platform/algebra/solvedBoardWords.js`, line 49:** do not say "optional" when the question asks for final form. Replace `, but it is optional.` with `${equation?.objective?.requireSimplifiedFinalForm ? '.' : ', but it is optional.'}`. The board then says "You can still simplify the left side." Tried in a browser; the lane's four tests pass.
3. **The same file, first line of `solvedBoardWords`:** the patch still says "The requested variable is isolated" over 2x + 3y = 6 when the target is ax + by = c. I saw it in a browser; main says it too. Add `if (equation?.objective?.kind === 'linearStandardForm') return 'The equation is now in the target form.';`, words the board already uses. Tried in a browser; the four tests pass.
4. **Say which grader.** In `tests/platform/solvedBoardWords.test.mjs`, the Solver Race test is named "each is marked right as before". It asks the shared grader, not the race's marker, which marks them wrong. Rename it "the browser's check calls each finished, as before". The comment at the top of `solvedBoardWords.js` and the ledger note ("is marked right") need "except in a Solver Race" until that fault is mended.

Changes 2 and 3 each need a test line, and the ledger rows for that file written again.

### For the owner

Every student sees these words on merge; there is no switch. "When a student finishes with 3w − 2w = −9 − 16, may the board say: *The left side simplifies to w, so the equation is solved. You can still simplify both sides, but it is optional*? It is marked right today, except in a Solver Race."

### Not run

My full platform suite on this patch, 22,113 tests: 22,110 pass, 2 skipped (they need the emulator), 1 fails: "over past pull requests…", which fails the same way on plain main here, because this copy holds only recent history. I did not run the rules or callable tests (nothing under `functions/` changes), or a phone. The browser pages were test pages with made-up questions, not a signed-in student's lesson. They were first opened without a network block; repeated in a sealed, blocked and logged browser, they gave the same words and tried no outside host.

## THE PARENT LOGIN DESIGN, tip `23a9d437b88e`: CONFIRMED but for three things today's records cannot answer

**Covers:** `claude/lane-parent-access-design` at `23a9d437b88e8c0a8b1e18bc8fe41c88dd047c1d`, every change since `6996c94ed721`. The page's sha256: `487dbebae4dc…`. Code read on main `5f52032a5c5c`. No product patch, so no tree. Read, not run.

**Confirmed as written:** the seven legal points; PA10 as "the best fit with the law we found"; PA15 as a help only, never described as meeting the law; the restore rule; the teacher's preview, for the teacher's own classes; the district-only list; PA18 and PA19; L1's release as a condition of the switch. I checked that the page says these things and agrees with itself. **I did not check the law.**

### Three promises the records cannot keep yet

1. **"No later than the end of the marking period" (PA14): no such date is stored.** A marking period is a name, an order and an "archived" mark (`normalizeGradingPeriod`, `src/platform/student/gradingPeriods.js`). A school may have none set up. The school calendar holds the year's first and last day and its breaks, not marking periods (`functions/shared/schoolYearCalendar.mjs`). So a quiz that one classmate never closes could still wait for ever, which is what this date is meant to stop.
   **Add to PA14 and the slices:** the district gives an end date for each marking period. Until there is one, use the last day of the school year.
2. **"Still sees the lessons the child was given in the old class": the old class is not on the child's record.** A move replaces it (`setStudentClass`, `functions/accountsFunctions.js:2003`). The old and new class are written only in the administrators' log of actions. Lessons the child worked on can be found from the work; lessons never opened cannot.
   **Add:** a dated record of which class a child was in, from when to when, written at every move and filled in once from that log. It must also be in the data map. It answers a second question too: whether a parent sees lessons from before the child joined.
3. **"Archived" and "taken back as a mistake" cannot be told apart. Now checked.** There is one Archive mark. Worse, when a teacher tries to delete a lesson that has student work, the screen refuses and tells them to "Archive it instead" (`src/app/teacher/controls/teacherDialogViews.jsx`). So mistakes do land in Archive. Pause is a separate mark, and a paused lesson is already hidden from parents in this design.
   **Add:** "Taken back" needs its own choice when a teacher archives. Lessons archived before that exists cannot be sorted; I would show them only where the child has work.

### The sign-in on a shared computer

**The lane's claim is right, and it can happen earlier than the page says.** A student ID sign-in lasts for one tab unless "Keep me signed in" is ticked; Google Classroom makes it shared for up to two hours. When it is shared, a second person ends it **as soon as they press sign in**, before their own sign-in succeeds: the app first moves the stored sign-in out of the shared place (`applyPersistence`, then the sign-in library's own `setPersistence`). A separate named sign-in avoids this, because the library stores each under its own name. Read in both, not tried.

**One gap:** "It ends when the browser closes" is not certain. A browser set to reopen its last tabs can bring a tab's sign-in back. Add a time limit that the server checks.

### Days

| Added | My judgment, days |
| --- | --- |
| Teacher's preview | 2 to 4 |
| List of students with no login | 2 to 3 |
| Restore rule, with a practice restore | 3 to 5 |
| Shared-computer trial and time limit | 1 to 2 |
| **The lane's additions** | **8 to 14** |
| Marking period dates, class history, "taken back" | 6 to 11 |
| **All** | **14 to 25** |

**So 41 to 62 becomes 55 to 87.** This is judgment, not measured. The "30 to 62" in the table of choices (line 61) must move with it.

## THE PARENT LOGIN DESIGN, tip `05930ac4ff98`: CONFIRMED

**Covers:** `claude/lane-parent-access-design` at `05930ac4ff984edd700cc09c141753e16f296949`, every change since `04c9f062fe17`. The page's sha256: `51997065dda5…`. No product patch, so no tree. Read, not run: the count file gained three comment lines and nothing else.

**My three changes are in, in the page's own words with my meaning.** The limits say the count does not see what a graph loses. "A floor" is gone. PA17 says about 44%, that the graphs must be completed, and that the repeated count must check them. Slice L4 and its steps say the same, and the page says plainly that L4's days were judged before this was found.

**One small wording point, not a condition:** PA17 (line 265) says "may not reach that line" before any line has been named. "May not reach 95%" is clearer for the owner.

## THE PARENT LOGIN DESIGN, tip `04c9f062fe17`: CONFIRMED but for the limits, and two sentences that lean on them

**Covers:** `claude/lane-parent-access-design` at `04c9f062fe17cf19454c7e6651627c20a8d3af2d`, the change from `672fd2b43945`, read against main `870b3d781`. No product patch, so no tree to rebuild. sha256: the page `c1c943108aee…`, the count file `ce7e6b08894b…`, the list `f81c53e5f232…`.

**Confirmed:**

- **The count.** Run by me on a clean checkout: 754 whole, 816 with parts missing, 159 that cannot be done. My list, question by question, is the same file byte for byte as the lane's. A second made-up viewer gives the same totals. The checkout is clean afterwards.
- **The 10 that moved: all rightly out of "whole".** Two matrix questions (`l3m-cw-1`, `l3m-cw-2`) say "each named element" and name none. Of the 8 function graphs, one asks nothing at all (the gym fee), four say "describe completely" without a list, and three say "find the intercepts and zeros" but also ask how the function behaves. So "never say what the student must find" is too strong for those three; "do not say everything they ask" is right for all 8.
- **The safe list hides no other loss that I could find.** For every whole question I listed the text left off the sheet. The two likely hiding places, systems of equations and matrix equations, are fine: each system is in the prompt or on a "Given" line.
- **The three wording corrections** are in.
- **The safeguard's four points** are in: the provider account's id is kept; the account goes only if nobody else uses the address and it has no role and no password; the reason is right for a password and for Google; the answer is never shown or logged for a district.

**What is left: the count cannot see what a graph loses, and that reaches the 95% line.**

The printed graph draws no dots at the ends of a line, no names on the axes, and no names beside points or lines. I read this in `graphVisual` in `src/platform/resources/assignmentWorksheetVisuals.js`; I printed no page. Using the worksheet lane's rules on the new count:

| Among the questions | Lose part of the graph itself | Lose only the place to draw one |
| --- | --- | --- |
| The 754 called whole | 19 | 167 |
| The 1,663 that "words or a simple table" would make whole | **53** | not counted here: a parent only looks |

The worksheet lane's 189 was taken from the old 772. On the new 754 it is 186, plus up to 2 with a wrong grid, which I did not repeat.

- **The margin is 20 questions, and 53 are in doubt.** If all 53 fail, words and tables alone reach 1,610, or **93.1%, under the line**. Not all will fail: some prompts say in words what the graph leaves out. But others turn on it, such as "Its left end is an open circle", or two lines called Plan A and Plan B.
- **So "44% whole is a floor. The true share is higher" is not safe to say.** The labels push the true share up, and the graphs push it down.

**Three changes to `docs/plans/2026-12-22-parent-access-design.md`:**

1. **In the limits, beside line 497, add:** "The count reads words and choices only. It does not see what a graph loses. The worksheet lane looked at real printed pages and found graphs with no end dots, axis names or line names, and questions with no grid or number line to draw on: 189 of the 772 first called whole."
2. **Line 444:** replace "So 44% whole is a floor. The true share is higher, but the worksheet" with "So 44% is not exact. Missing labels make it look too low, and missing parts of graphs make it look too high. Either way, the worksheet".
3. **Line 445, and PA17 on line 265:** say that 53 of the 1,663 also need their graphs completed, so words and tables alone may not reach 95%. In PA17, "some pictures may be needed" becomes "the graphs must be completed too", and "as few as 44%" becomes "about 44%". Slice L4 should include it.

PA17's condition itself is sound: the count is repeated, and the work stops for the owner under 95%. The repeat must also check the graphs, or it could pass while the dots are missing.

## TWO RE-CUTS CONFIRMED: REVIEW-ASKS-FIRST and OLDER-LESSON-WORDS

Branch `claude/lane-polish-fixes-assignments-library` at `60547c5e4`, each alone on main `870b3d781`. Both trees rebuilt from scratch match the lane's. Ledger 0 for each.

- **REVIEW-ASKS-FIRST**, sha256 `1aeaba4d5d9b6cf5bf60449a1723ebd8fa80fd3f7cb874af9a0bf09f0c7c53ba`, tree `a817c4d8f6f5`: **stands. TAKE, once the owner says yes to the layout.** Against the cut I read, the product change is my heading-level change as written, with its comment. The tests change as I asked, plus the lane's own check that the panel obeys the level it is given. That check is needed: with the panel's level fixed at 3 again, it is the one that goes red. With the level not passed, two tests go red. 629 of 629 in the test files that name the changed files.
- **OLDER-LESSON-WORDS**, sha256 `e3ec1512ebf347ecc0aa2001bfc87be7a55473f58d64a07ff604673397386ab6`, tree `db066fb5e64a`: **stands. TAKE, words to the owner.** The only change is the two comment lines in `tests/browser/accessibilityTeacherScreens.mjs`.

## THE PARENT LOGIN DESIGN, last tip: CONFIRMED but for one blind spot in the count

`claude/lane-parent-access-design` at `672fd2b43945`: the page, and the count as a file (`docs/plans/2026-12-22-parent-access-design/whole-question-count.mjs.txt`). Read against main `870b3d781`. **This corrects my section below, which called the count's "whole" group fair. It has a hole that I had not seen.**

### The count, run by me

- **It repeats.** In a scratch checkout of `870b3d781`: the same table, every row, in 3 seconds. 454 lose choices and 352 lose only labels; 66 need a picture. It writes one temporary file into the checkout and removes it.
- **8 questions it calls whole cannot be done.** They are the 8 "fill in from a list" questions (`responseFormats`, `inlineChoice`) in the two STAAR-format DOL 5 files. The sheet prints only "A line has the equation 4x + 7y = 10." and never asks anything. What is asked is in `sentences` and `dropdowns`, and the rule reads neither.
- **Corrected: 764 whole (44%), 806 with parts missing (47%), 159 that cannot be done (9%).** In the table, "Tiles, choices and true-or-false tables" is 0 whole and 32 that cannot be done. Those that need only words or a table become 899, not 891. No decision changes.
- **Two more are arguable:** in Transformations, "Below is the graph of y = −x³…" and "Below is the graph of y = |x|…" count as whole, and no graph is on the sheet. The words are enough to work from, so I leave them.
- **How I looked for others:** for every question called whole, I listed every piece of text in it that is not on the sheet, leaving out answers, hints, titles and labels for the system. Only those 8 turned up as a real loss. I read all the one-box questions whose label the sheet drops: none loses its question.
- **My 20 against its answers: 17 agree.** The three that do not: `fph-p-3` (it says parts missing; the labels only repeat the prompt), the dog-run tiles question (it says cannot; the words are enough), and one of the two graphs above (it says whole).

**This matters more for the worksheet lane than for the owner.** That lane will use this file to prove its fix. As it stands, those 8 would pass before and after. Add `sentences` and `dropdowns` to the rule. Better, turn the rule round for every kind: any text in a question that is not on the sheet, and not named as safe to leave off, fails it. Then a field nobody thought of shows up as a failure, not a pass.

### The new wording of PA17

**Sound: yes, with the count repeated and a stop under 95%.** Two things to know:

- **The margin is thin.** Fixing every question that needs only words gives 1,663 of 1,729, or 96.2%. That is 20 questions above the line. A few surprises and pictures are needed after all.
- The count covers built-in lessons only. A teacher's own lesson can do worse, and the parent would read "can't be shown here yet" more often.

### The safeguard: remove the provider's account only when nobody else uses that address

**Right, and the platform already works this way.** `permanentlyDeleteStudent` (`functions/accountsFunctions.js`, from about line 2950) leaves an address alone when it is a teacher's, an administrator's, or another student's.

**Can it be checked without reading across districts? Yes for the reading, not wholly for the answer.**

- Teachers and linked students are kept under their address (`teacherDirectory/{email}`, `studentDirectory/{email}`). Asking for that one document lists nobody and opens nobody's records. Parents in another district need the same: one entry for each address, stored scrambled, that says only "in use" and names no district.
- The answer itself, "someone else uses this address", is still a fact from outside the district. So the server uses it and never returns it or writes it in a district's log. The administrator should see "signed out" either way.

**Three things to add:**

1. **Keep the provider account's own id on the parent record.** The tool that deletes a district's accounts deletes only what the district's export proves is its own, and leaves everything else (`scripts/lib/districtAccountPurge.mjs`). Without the id, these accounts stay after a contract ends.
2. **Remove it only if it also has no role and no password.** Someone may have signed in with Google and not been linked yet, so no list knows them.
3. **"Would lock that person out" is true for a password.** A person who uses Google can sign in again, but gets a new account, without what was kept under the old one. Either way the safeguard is right.

### Still open from my last pass

The three small corrections below ("often", "the count below", "nothing was run").

## THE PARENT LOGIN DESIGN, with the count: CONFIRMED

`docs/plans/2026-12-22-parent-access-design.md` on `claude/lane-parent-access-design` at `92f7517cf9d8`, which has both the count and the fix to my two sentences. Read against main `870b3d781`.

### The two sentences

Both are right now. The page says the sign-in provider keeps an account of its own for the address, gives it no role, and removes it when the parent leaves, the student is deleted or the contract ends. The lane's own addition is right too: the account stays if a teacher, a student or another district's parent uses that address. "Each is tested on its own" is right.

### The count: the method is fair, and the main numbers hold

- **The table adds up:** 27 kinds, 1,729 = 772 + 806 + 151, and every row.
- **I wrote my own rule for the largest kind** (`multiAnswer`, 965 questions) without the lane's. It gives **185 whole, the lane's number exactly**, and 430 that lose their choices.
- **Number line: confirmed.** The same 5 questions print, under "Given", the inequality the student is meant to work out: `m3l3-cw-5`, `m3l3-cw-7`, `m3l3h-cw-3`, `m3l3h-cw-4` and `m3l3h-cw-14`.
- **Transformations, 39 of 55 "cannot be done":** I read all 55 prompts. It is fair. Most say "the graph is shown" or "each labeled point", and neither is on the sheet.

**My spot check: 20 questions,** drawn by a fixed seed, 6 from `multiAnswer` and 14 from other kinds. By my own reading 13 are whole, 4 have parts missing and 2 cannot be done. The last, a dog-run question with number tiles, can be worked from its words without the tiles. The lane keeps no list of its answer for each question, so I can compare only by kind. By kind I found one that its rule may treat too hard: `fph-p-3`, whose two labels only repeat the expressions in the prompt.

### Is the line drawn fairly?

**Yes, and it leans to the strict side, which is the safe side here.** The owner should know which way it leans:

- **"Parts missing" holds two different things.** Losing the choices is a real loss (454). Losing only labels is often a small one. Of the 350 such questions in `multiAnswer`, 33 have labels that only repeat the prompt, by my rule. In 14 of the others that I read, about 9 can still be done, because the label names a step ("GCF", "Completely factored form"). So "A label is often the real question" is too strong. "Sometimes" is right.
- **So 45% is a floor, not the middle.** The conclusion does not change: the worksheet cannot be reused as it is, because of the choices, cards and tables alone.
- **"Whole" does not count an empty grid.** All 150 systems questions are called whole, and 105 of them speak of a graph while the sheet gives no grid. That is fair for a parent who only looks. It is not fair to say it of the worksheet as something to work on, so say it in the limits.

### Three small corrections

1. "A label is often the real question" should be "sometimes", with the two sizes shown apart: 454 lose choices, 352 lose only labels.
2. Under "What must be proved", item 2 says "the count below". It is above.
3. "What was not checked" still says "For section 8: nothing was run or tried." The count was run. Say "apart from the count".

**Done since:** the count is kept as a file that can be run again.

Not checked: that 891 need only words and 66 a picture; the 133 graphs; any printed sheet.

## THE PARENT LOGIN DESIGN, corrected: CONFIRMED but for two sentences

`docs/plans/2026-12-22-parent-access-design.md` on `claude/lane-parent-access-design` at `390fbba45cc5` (sha256 of the page `76e08ce14c2470e74c97248c5f215ffa5e1d6035ebf1dc37522ffcfbb9381344`), read against main `870b3d781`. I read sections 2 and 8 again, and every line that changed since `ebf63a25ce1e`. Nothing was run.

**Every correction I sent is in, and each says what I meant.** The totals add up in both estimates. Waiting for the count (L0) before the owner approves the build is right.

**Left to fix before it goes to the owner:**

1. **Step 4: "The email stays only on our own parent record."** Not true if the parent uses the provider's emailed link or Google: the provider then keeps an ordinary account of its own for that address. Say so, say that account is given no role, and add its removal to "The child leaves", "A student is deleted" and "The district's contract ends".
2. **"How it is kept safe", item 1: "Each needs its own check",** of the functions outside the wrapper. The 4 administrator functions already have one: they accept the root administrator only. The three web addresses take no sign-in at all. Say: "Each is tested on its own."

**Smaller, for the lane to weigh:**

- A parent with children in two districts has one login in each, with the same email. The families page then has to ask which district, or offer both after the link is opened. It must not answer that before the link is opened.
- `getParentPathSkills` shows "one fixed example". Say that it is written for this page, or is one no student is given, so that a real practice question is not shown.
- L0 has no days of its own. It comes before the owner's yes, so it should.

## THE PARENT LOGIN DESIGN, section 8: corrections before it goes to the owner

### What this covers

`docs/plans/2026-12-22-parent-access-design.md` on `claude/lane-parent-access-design` at `ebf63a25ce1e` (sha256 of the page `d6450a82d93e06385e028f729601210b2642aa8cab35a55e87343e549edfc342`), read against main `870b3d781`. Documents only, so there is no tree to rebuild. I read the code, ran each callable with a made-up sign-in and no database, and put the built-in lessons through the print model. No emulator, no live system, no reading of the law.

**Verdict: a sound design, with corrections.** What it says about today is nearly all true. Its safety plan can work, but three parts of it are not complete as written, and I think the days are too few. Points about how today's safety checks behave went to the lanes lead by message only.

### (a) What it says about today

**True, checked at the line:** the root administrator's gate on `createStudentAccount` (line 870); district administrators off (`issueRoleClaims`); the three separation switches off and the two-district rules planned as January step 6; password reset as the only email I found the platform sending; the slowed guessing; the ruling of 13 December against any file of PINs; the rule that moves a server-only switch once it has a screen; the four existing functions it would change; and the code lines cited in sections 1 to 4 that I opened.

**To correct:**

1. **"About 250 server functions" is about 250 that a browser can call.** I counted 252, and 4 more in `functions-path-admin/`. Scheduled jobs and triggers come on top.
2. **The wrapper is in `functions/lib/districtRequest.js` only,** not in `functionsCommon.js`.
3. **The wrapper's own rule is that it never refuses anyone,** with one exception behind a switch. Refusing a parent there is a change to that rule, and the integrator should be asked for it by name.
4. **Three web addresses do not go through it** (`oauthCallback`, `resolveLaunchToken`, `resolveClassroomSectionLaunchToken`), nor do the 4 administrator functions. A test already lists every function outside the wrapper by name, so L1 can build on it (`tests/platform/districtRequestCoverage.test.mjs`).
5. **The rules exist twice.** January step 6 releases `firestore.rules.district-draft`. Every narrowing must go into that file too, or the release would undo it. The page names only `firestore.rules`.
6. **The student worksheet does leave the answers out, but it also leaves out some questions.** Of 1,729 built-in questions, about 94 with an interactive tool print with no picture, choice, work space or number. Most are sort boards (28 of 32), figure matches (17 of 20), matrix questions, representation bridges and table workbenches. My test is rough, so that is a first figure for L4's count, not the count.

### (b) "Calls only a short list, reads nothing"

**Achievable, if three things are added:**

1. **A parent account must be made by the server, under its own identity.** The page says a teacher who is also a parent gets a separate account. By default the sign-in provider keeps one account for one email address, so an emailed link or Google with a teacher's address opens the teacher's own account. Writing labels on an account replaces all it had, so the two roles would overwrite each other. The server should check the link or the Google sign-in, then start a session for a parent identity of its own that carries no email.
2. **Say who is let in, not who is kept out,** in the wrapper and the rules: teacher, student, administrator, and a parent for the listed functions only. A check that asks "is this a parent?" misses an account that has no label yet, which every parent's Google sign-in is for a moment.
3. **The list of functions is short by some.** Nothing on it serves the My Math Path skills and "See an example", the lesson notes, or the one-time code shown at the office. Each needs a named function, or a line saying which one carries it.

### (c) Could a listed function carry what the page promises never to show?

| Function | Could it? | What to write in |
| --- | --- | --- |
| `startParentSignIn` | It could tell a stranger who is on the list: by a slower answer, or an error when the email fails, even with the same words | Answer first, send after. The same time and answer in every case |
| `finishParentSignIn` | Only if it returns the child's record | Return yes or no and nothing else |
| `listParentClasses` | **Yes.** A class name is free text and can say what kind of class it is, such as a lab or a support class. That tells a parent, or whoever holds their phone, something about supports | Show course, teacher and period. Do not send the class's own name |
| `getParentLesson` | **Yes, in four ways.** (1) A stored lesson can hold individual students' controls. (2) In some questions the answer is the thing drawn, or is in the description read to a blind reader, so a field on an allowed list can still give it away. (3) If the server picks the child's own version, that shows shortened or changed work. (4) A teacher may have typed a name in a question or a note | (1) and (2): build from named fields for each question type, and test the descriptions as well as the keys. (3) one fixed version for everyone. (4) cannot be tested away; say so |
| `loadParentAccess`, `endParentAccess` | They return names and district numbers, by design, to the administrator | State that no parent account can call them |

**Exit tickets and quizzes "after they close for the class":** a classmate with extra time, an absent student or another period may still have the same questions. Write "after they close for everyone who has them", or tell the owner that this is accepted.

### (d) The days

The sum is right (30 to 42). For one builder with tests and review, I think it is too few. These are my judgment from the size of the code, not a measure.

| Slice | Page | Mine | Why |
| --- | --- | --- | --- |
| L1 | 4 to 6 | 5 to 8 | Two rules files, two sets of functions, and the check written for every kind of account |
| L2 | 6 to 8 | 8 to 12 | The matching tool with its plan and second confirmation, and five existing tools to teach about three new records |
| L3 | 5 to 7 | 8 to 11 | A separate identity, three ways in, and a trial of the email that may fail |
| L4 | 7 to 10 | 10 to 16 | The built-in lessons use 28 kinds of question, and the print model does not show them all |
| L5 | 5 to 7 | 6 to 9 | A second web entry, an administrator's screen, two languages |
| L6 | 3 to 4 | 4 to 6 | Repairs always follow a rehearsal |
| **Total** | **30 to 42** | **41 to 62** | |

**Order:** L4's count of what can be shown should come first, before the owner approves the rest. If too many questions read "can't be shown here yet", the login may not do what it is for.

### (e) Fit for a public page?

Answered by message only, as you asked.

### Smaller things

- "It adds nothing to what students and teachers download" is a promise to measure, not a fact yet: a second web entry can move shared code between files.
- "Every page asks the list again" is right, and the strongest part of the design.

## THREE MORE FROM THE ASSIGNMENTS AND LIBRARY LANE

### What this covers

Branch `claude/lane-polish-fixes-assignments-library` at `d0f09abe9`, each patch alone on main `870b3d781`. Every sha256 is the one I was given, and every tree I rebuilt from scratch is the lane's.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| PACING-PLAIN-WORDS, re-cut | `dcaa79376df054e74ca9b8733c93d3beca724890878ff6fd016c3edb34d7d26b` | `f273387676d8` | **TAKE, words to the owner** |
| REVIEW-ASKS-FIRST | `8ead3176b9b3f7aef12074d6454149b6826c42932d1cdece5aeab62a75a6b50e` | `679e7cf504d0` | **TAKE WITH CHANGES** (one) |
| OLDER-LESSON-WORDS | `4728af9028e42ff2ae51accfcdad6e0034b995bb018165dbf7e0989e25463fbb` | `faed24995caf` | **TAKE, words to the owner** |

Ledger 0 and lint 0 for each.

### PACING-PLAIN-WORDS, re-cut: TAKE, words to the owner

Against the cut I read, the product change is my two lines, as I wrote them. The rest is one new test, the note and the ledger record. Three faults under the new test, each red: the bold words always "Manual pacing override is active"; the sentence always about "the part you choose"; the two cases swapped. The 295 tests in files that name this screen or its engine pass. First load 0 / 0 / 0.

### REVIEW-ASKS-FIRST: TAKE WITH CHANGES

**It is what it says for the eye and the keyboard.** I opened the review by uploading `T1_L1_Solving_Linear_Equations.json` in the in-memory school, on main and on the patch:

- **Same words, same controls:** at 1366x768, 1366x600 and 390x844 the whole review holds the same words and the same 77 controls. Steps 2 and 3 are the same text exactly.
- **First screen:** main shows none of the five fields at any of the three sizes. The patch shows all five at all three.
- **Keyboard:** Tab goes to the same places in the same order: Close, the four steps, title, folder, dates. The two panels hold nothing to press on this lesson; when they have notes to unfold, those move to step 4 with them.
- Nothing about class lists is touched. First load 0 / 0 / 0.

**The change owed: the heading levels, for a screen reader.** On a laptop each step's heading is level 3 and the warning panels under Check are level 4. "What students will actually do" is also level 3. In step 1 nothing followed it, so that did little harm. In step 4 it now comes before the warnings, so a screen reader's list reads:

- 4. Check (level 3)
- What students will actually do (level 3)
  - Warning: Worked examples… (level 4)
  - Warning: 12 notes on answer boxes… (level 4)

The Check step looks empty, and its warnings look like parts of the advice panel. On a phone the step has no heading, and level 3 is right. The two warning panels beside it already take their level from the page. Do the same here:

- `src/components/teacher/RepresentationAudit.jsx`: take `headingLevel = 3`, and use `aria-level={headingLevel}`.
- `src/components/teacher/LessonPreflightModal.jsx`: `<RepresentationAudit questions={previewQuestions} warnings={authoringWarnings} headingLevel={isNarrow ? 3 : 4} />`.
- `tests/platform/reviewAsksFirst.test.mjs`: the same line in `ADVICE`.
- `tests/platform/accessibilityNamedControls.test.mjs`, "the lesson review dialog starts at level 2…": move `RepresentationAudit` out of the list held at level 3 and into the list of panels that must be given 3 on a phone and 4 on a laptop. That test holds this very rule; the move makes it hold for this panel in its new place, and loosens nothing.

Tried: in the browser the panel and the warnings are all level 4 under "4. Check". Without the fix in the review, both changed tests go red.

**For the owner, with the picture:** on a laptop the four steps are one long page, and the button that creates or saves the lesson is always in the bar at the bottom. So a teacher can press it without scrolling to the advice, which used to be the first thing they saw. Nothing that stops a lesson has moved.

**The clash with P22-teks** is real for a plain apply, in either order. A three-way apply (`git apply --3way`, which `git am -3` also does) joins them by itself, in either order, with both kept: the two panels first, then the TEKS box. The lane suggests the TEKS box first; that is a choice of look, not a need. The patch's source and test also apply on #901 and #923.

**Faults planted:** the rigor panel lost, and a field's label changed. Both red.

### OLDER-LESSON-WORDS: TAKE, words to the owner

- **The sentence is true.** It is thrown only when no course is stored anywhere on the lesson and its TEKS do not name Algebra I or II. Which lessons are turned away does not change.
- **The second test is a true move, not a loosening.** In `storedAssignmentV5.test.mjs` a phrase of the old sentence became a phrase of the new one, for the same lesson and the same refusal. The first test got stricter: it now holds the whole sentence, and that the notice shows it unchanged.
- **Three faults, all red:** guessing Algebra I in place of refusing (2 tests), the old words back (2), one word changed (1).
- 724 of 724 in the files that name this module or its neighbours.
- **First load:** sign-in 0; student and teacher home 40 bytes smaller, 4 when compressed. One file changed, `storedAssignmentV5`.
- **Raised, not owed:** a comment in `tests/browser/accessibilityTeacherScreens.mjs` (lines 103 and 104) still quotes the old sentence.

### Not run

The full suite on any of the three; the emulator suites; a real screen reader (I read the heading levels from the page); dark mode; the new teacher view.

## SIX POLISH PATCHES: the assignment menu, the review and Curriculum Pacing

### What this covers

Branch `claude/lane-polish-fixes-assignments-library` at `e11b4dcb3`, `slice-patches/assignments-library/`. Five on main `870b3d781` (tree `64b45191617c`), one on #901's branch `b73bf72a2`. Every sha256 is the README's, and every tree I rebuilt from scratch is the lane's.

| Patch | sha256 | Tree | Verdict |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `c6cbdd515e64738cc06011fd3d29970eba4f0b7ed372f882bd80061babbed3de` | `6328e111c636` | **TAKE**, once the owner says yes |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `fe26a2397e74b08ae36c271bdcecbe950547468bbd5706c5df233367bbd17d4c` | `70a12a463f50` | **TAKE, words to the owner** |
| REVIEW-FIRST-BOX-QUIET | `f613ec960deb34dd827f8d6a02f5a8352fd572accc562464c1264e219113186a` | `f107b91c7630` | **TAKE**, once the owner says yes |
| REVIEW-FIRST-BOX-WORDS | `c8b54a4b7a7fa7eaada4d686baee4dde948cc67235cca1e14b70d2e5667e1acd` | `b1a7d1630992` | **TAKE, words to the owner** |
| PACING-PLAIN-WORDS | `cf13ae5fbdcdc546581fa8138be649a4c44ec31346cdb53320da94b0780c7ca9` | `7d94d2eaac8d` | **TAKE WITH CHANGES** (one, below) |
| REVIEW-TITLE-ONCE | `3876bcf5b0397f2db37011980bca84d04b8512209a8943ac8ff1f2e5a4bfd913` | `1cbcd71e232b` | **TAKE**, once the owner says yes |

All six change what a teacher sees and none has a switch, so each needs his yes, the three with no new words included.

### The change owed in PACING-PLAIN-WORDS

**The page contradicts itself for a teacher who has set their own numbers.** In the school year, an Algebra I or II class follows the calendar. If that teacher once saved a number, the page says at the top "Manual pacing override is active. … The part you choose changes only the timing", and at the bottom "there is nothing to set by hand. The two numbers above count only when no calendar is in use." The bottom is true. The top is not: the part changes nothing then. Main says the same untrue thing in older words; the patch rewrites that sentence, so it should be right before the owner is asked.

In `src/components/teacher/PacingControls.jsx`, the first box:

- the bold words: `{!storedPacing ? 'Automatic pacing is active.' : isProvisional ? 'Manual pacing override is active.' : 'Your own numbers are saved, but not in use.'}`
- the sentence for a saved pacing: `(isProvisional ? 'Students still get work that fits what they know. The part you choose changes only the timing.' : 'The district calendar sets the timing for this class.')`

Tried: the page then reads "Your own numbers are saved, but not in use. The district calendar sets the timing for this class.", with "Return to automatic" still beside it. The lane's three tests and every test that names this screen pass (111). It needs a test of its own: a class with saved numbers and a calendar in use.

### What you asked me to read closely

**(a) Does the grey box lose a real warning? No.** The words stay: "Mostly text. Only 2 of 37 questions show the student anything to read or build. Check that this matches how the source teaches." Notes from the import still turn the box yellow, with pictures or without. The colour came from counting pictures, so it could not tell a good practice from a lesson that lost its graphs. Of the 57 built-in lessons with four questions or more, 19 were yellow, and all 19 by title are exponents, radicals, factoring, solving and the like. No built-in lesson is without any picture.

**(b) Is the new pacing sentence true? Yes.** I ran the real path engine week by week from June 2026 to August 2027 with five very different pairs of numbers. Algebra I and II: a calendar is in use in 53 of the 63 weeks each, and in all of those the numbers changed no skill's timing and nothing in the path a student is given. In the other 10 weeks, and all year for grades 6 to 8, they do count. The other rewritten phrases say what the code does, except the one above.

**(c) Every new test is red without its fix:** 1, 1, 3, 1, 3 and 1 failures, in the order of the table. Of ten faults of my own on top:

- Six are caught by the platform tests: the menu not opening below when it fits; the menu beside its button not moved up; "Mostly text" yellow again; import notes turned grey; the new pacing sentence removed; "window" back in the position line.
- A seventh is caught too: the engine reading the numbers while the calendar is in use.
- The menu's own edges left out of its height: not caught by the platform tests. In my browser drive it hides an action in 6 of 9 openings, so a check like the lane's journey L should catch it; I did not run journey L.
- The second measuring of the menu removed: caught by nothing, and it made no difference at 100% or 125% text.
- "provisional pacing" back in the preview list: not caught, because the test never opens the preview. Raised, not owed.

**(d) REVIEW-TITLE-ONCE is clear of #901 and #923.** Both change the same file elsewhere. The product line and its tests apply on #923's head as they are. Its ledger record does not, because #923 has its own copy of that file: keep every row. #901 and #923 meet each other in `LessonPreflightModal.jsx`; that is theirs, not this patch's.

**(e) First load by content: 0 / 0 / 0, no file changed,** for all six together on main, and for REVIEW-TITLE-ONCE against #901's branch.

**(f) Nothing about class lists is touched.** The product files are the card menu, its new placement rule, the review's first box, the pacing screen, and one argument in `workspaceAssignmentActions.js`: the review's source label.

### The menu, in a browser

The in-memory school, Assignments, the menu on three lessons, each with its button at the top, middle and bottom of the window. I asked what is on top at each action, so an action under something else counts as hidden.

| Window | Main: openings with an action hidden | With the patch |
| --- | --- | --- |
| 1366x768 | 9 of 9 (6 to 9 actions) | **0 of 9** |
| 1024x768 | 9 of 9 | **0 of 9** |
| 1366x768, text at 150% | 9 of 9 | 3 of 9 (1 or 2 actions) |
| 1366x600 | 9 of 9 (6 to 10 actions) | 9 of 9 (the last 2, Archive and Delete) |

**The last row matters.** A 1366x768 Chromebook loses height to the browser's own bars, so a real window is shorter than 768. There all sixteen do not fit, and the menu scrolls to the last ones. It is still much better than main, but do not tell the owner that every action shows on a school laptop. By keyboard: Enter opens it, the arrows go from "Open assignment details" to "Delete", and Escape gives the focus back.

### Must follow ASSIGNMENT-MENU-EDIT-QUESTIONS

Two messages in `src/AssignmentLibrary.jsx` (lines 90 and 94) still tell a teacher to choose "Repair Center / Edit Questions". Once this lands, no such action exists. The lane names them and leaves them because row 43 holds that file. They should change in the same release.

### Raised, not owed

- **A question with a drawn figure counts as "symbolic".** A lesson of nothing but triangles would be told "Every question here is words or symbols." Main says the same in other words, and no built-in lesson meets it today. It will matter when Geometry lessons arrive.

### What else I ran, and did not

- Ledger 0 and lint 0 for each patch alone. All six together: 629 of 629 in the 51 test files that name the changed files.
- The Pacing page opened in the browser: the new labels fit on one line.
- **I could not open the review from the Library:** the in-memory school's lesson would not open it, on main either. (Uploading a lesson does open it; see the section above.) For the first box and the heading I have the rendered tests and the lane's own picture, not a drive of my own.
- Not run: the full suite on the six (the lane is running it), the lane's `journeys.mjs`, a phone, the new teacher view, dark mode.

## SOLVER-SUPPORT 5B, the second re-cut: CONFIRMED, the TAKE stands

Covers `claude/lane-solver-anywhere-design` at `f1f9a470e0a9`, the same path, sha256 `8a678eb6305f725108b316eaf1ab7e344e0ed762a8fe69640bfe92b42cf71c00`, over 5A on main `870b3d78159b`. Tree rebuilt from scratch: `5a18220843c3`, the lane's. Compared with the re-cut below, the two patch files differ by one added line in `tests/platform/solverSupportButton.test.mjs`, and by the patch's own header and counts. My ninth fault, planted again, now turns that test red (9 pass, 1 fail; 10 of 10 without it). Ledger against its parent: 0. The eight cuts before it are still byte for byte the same.

## SOLVER-SUPPORT 5B, the re-cut: TAKE

### What this covers

Branch `claude/lane-solver-anywhere-design` at `54a128f3b432`, `slice-patches/restack-870b3d78/SOLVER-SUPPORT-5B-PANEL.patch`, sha256 `4ee2621c98dfdaca4bf6eeb510d95118621495d5c687b1886aab0a0d4fa04364`. Base: main `870b3d78159b` with the eight cuts before it. Tree rebuilt from scratch: `f0849cec0a4f`, the lane's.

**The eight cuts before it are the files I read, byte for byte** (sha256 of each compared), and their trees on `870b3d78` are the ones I had already built. Their verdicts stand: 0, 3A, 3B, 4 CONFIRMED; 1, 2, 1B, 5A TAKE.

### The verdict

- **Both changes I asked for are in,** and the raw text I listed as owed later is mended too: the result line reads w = −9 − 16, drawn as the board draws it.
- **The change beyond the order: TAKE.** "This question counts as done with help" now shows only while the try being worked is marked. The panel and the record read one value (`used` in `useSolverSupport.jsx`), so they cannot disagree. The warning at the top, before any move, is unchanged.
- **It does not settle the owner's question; it makes it visible.** On a second try the finished result stays on the screen and the help line goes away. That is true to the record, and it also shows the student that copying the result now counts as their own work. If the owner says the second try should count as help, that one value changes and the wording follows. Still to be answered before the district switch is ever on.

### What I ran

- Read the whole difference from the first cut: two source files, one test file, the notes and two ledger records.
- Off build: the same site as the first cut's, file for file. First load by content: 0 / 0 / 0, no file changed. The panel's two new imports add nothing.
- Ledger against its parent 0; lint 0; the solver and engine-guard tests 129 of 129.
- **In the real app** (5C to 5E on in scratch, 1366x768, made-up student, opened from the lesson): `w = -25` typed already solved and Started shows no result. After a real move the result and the help line show, and the server's stored first try is marked. After Submit the result stays, the help line is gone, and the stored second try is not marked. No page error.
- The lane's browser check with 5C to 5E on: 12 of 12.
- **Nine faults planted, eight caught:** the refusal removed; the move not written to the device; the move not read back; the result before a move; the help line always on (two ways); the mark not handed to the panel; the raw text back.
- **The ninth, raised and not owed:** if the line that works out `relation` were made always false, the tests stay green. They hold the button's condition, not that line. One more assertion on `check.workspace !== 'step'` would close it.

### Not run, and still the lane's

- My full platform suite has since ended: 22,232 of 22,235 pass, and the one failure is this container's (see the chain's section). It is on the chain with the FIRST 5B over `870b3d78`; I have not run the full suite with the re-cut. The files that differ are covered by the tests above.
- The lane's long gates on the new base. I ran no emulator suite.

## SOLVER-SUPPORT CHAIN, cuts 0 to 5B

### What this covers

Branch `claude/lane-solver-anywhere-design` at `3d65e91af`, folder `slice-patches/restack-3c11bfce/`. Base: main `3c11bfcefb1f` (tree `ea6e56bc51e6`). I applied the nine patches in order to a fresh checkout. **Every tree is the lane's, and all nine apply in order on main now, `870b3d781`.**

| Cut | sha256 | Tree on `3c11bfcefb1f` | Tree on `870b3d781` | Verdict |
| --- | --- | --- | --- | --- |
| 0-DISTRICT-SWITCH | `2144a6d183550663d9f21522367a12212c0cece469faa3b940c5d4ef77006beb` | `eca070dac659` | `994d86f5cfef` | **CONFIRMED** |
| 1-RESOLVER | `7f24314db795a1f2861785b06ea831ad04cf2ad2bb91ad65b8c97f7805932254` | `4fe55197bddd` | `75fbacba4700` | **TAKE** |
| 2-SETUP-CHECK | `848bc19c26d9c81dc1465fffac5c31da691cbf5968f041e0a3025258f83fb4db` | `4b31bf592847` | `4ae7b61ccd1c` | **TAKE** |
| 3A-RECORD | `9bf609a7324009aa6e88acb3311c091f83fb0e13099a614a943ed42824f1b843` | `d3b791171866` | `335b31c154ac` | **CONFIRMED** |
| 3B-CALLER | `529557d61f5c0f1e4f377e79a504230c4a1b4c81e839d8504256f67f8fe5a0d7` | `747dc165f836` | `e3bf3d51fb8f` | **CONFIRMED** |
| 4-PREFLIGHT-SETTING | `7592316d0772b441eb1755a4bf28c678afc5db48d99425e7214197e053498c94` | `fe6913a5a1df` | `fad1ba586818` | **CONFIRMED** |
| 1B-V5-QUESTIONS | `4aaea46212584a8ae9e35c7243964120323a7d82f18c4504a3cbf40f622c39c6` | `e6b434bf2f7c` | `6af59816a52b` | **TAKE** |
| 5A-THE-16-QUESTIONS | `c9730ea632623b2cc211c5fe65bde3be4ff20f28e49b96926e2b1ce0a21bf167` | `9952a7ef8939` | `8e958fda6bb4` | **TAKE** |
| 5B-PANEL | `e35999ab950be6fd80e42c4c659646ec0315efbb271844315d7de7d330491391` | `1d8166220a89` | `287c2470dd55` | **TAKE WITH CHANGES** (two, below) |

5C, 5D and 5E are held and have no verdict here. I applied them only in scratch, to see 5B on a screen.

**Land them cut by cut.** Each cut's switch ledger exits 0 against its own parent. The nine taken together against main exit 1: 3 hunks with no box and 18 records gone, because 1B, 5A and 5B rewrite lines that cuts 1, 2 and 4 recorded. One pull request squashed from all nine needs those records written again.

### The two changes owed in 5B

1. **The panel tells a student something untrue.** Type `w = -25`, press Start, make no move. The panel says "Your result: w = -25. … This question counts as done with help." No move was made, so nothing is marked and the attempt counts as the student's own. In `src/platform/algebra/solverSupport/SolverSupportPanel.jsx`:
   - after the `result` state: `const [moved, setMoved] = useState(false);`
   - in place of `onMoveRef.current = onMove;`: `onMoveRef.current = () => { setMoved(true); onMove?.(); };`
   - `{result && <SolverSupportResult` becomes `{result && moved && <SolverSupportResult`.

   Tried in a browser: with no move the line is gone; after a real move it shows.
2. **No test holds the rule that keeps the record honest.** An equation such as `A = p*r^2`, solved for p, goes to a board that does not tell the panel when a move is made. The panel refuses it before Start, which works in the browser. Take that refusal out (`|| relation` in Start's `disabled`) and every solver test stays green. In `tests/platform/solverSupportButton.test.mjs`, after the `onSlip` line, add:
   - `assert.match(source, /disabled=\{check\.status !== SETUP_STATUS\.READY \|\| relation\}/);`
   - `assert.match(source, /\{result && moved && <SolverSupportResult/);`

   Tried: 10 of 10 pass with change 1 in; each goes red when its rule is removed.

### Owed before the button is shown to anyone, not before 5B lands

- **The result line prints the program's own text.** After subtracting 9 from both sides of `w + 9 = -16` it says "Your result: w = -(9)-(16)", while the board shows −9 − 16 properly. I did not try a mend.

### For the owner, before the district switch is ever on

- **Second tries.** A student solves the question with the solver, types the answer wrongly, and submits: that try counts as done with help. The finished board stays open. They copy the answer correctly and submit again: that try counts as their own work. This follows the rule already agreed, "a new attempt starts clear", but the board used to close after a wrong answer and now stays. **Question: should the second try also count as done with help while the finished board is still open?** I suggest yes.

### The five things you asked me to read hardest

1. **First load, by content, names held still, every switch off: 0 / 0 / 0, no file changed, after each of the nine cuts.** Also for the whole chain on `870b3d781`. Cuts 1, 2, 3A, 3B, 1B, 5A and 5B each build the same site as the cut before. Only two cuts change any content, all of it in files loaded later: cut 0 (`assignmentAiService` +97 characters, `districtProfile` +103) and cut 4 (the Pre-Flight window, 168,581 to 171,425 characters). So the site is not byte for byte main's after cut 0; that was already so in the chain your first audit confirmed.
2. **The server drops the mark with the district switch off.** 639 scenarios through the real builders, main against the chain: 0 differ with the switch off, 0 with it not passed, 16 with it on, all Classwork or Practice. The switch comes from the server's reading of the district, never from the request.
3. **The rework changes no behaviour.**
   - The rules, old chain (as cut for `d542afea`, on `53cb8403`) against new at cut 1B: 23,763 questions (1,849 from 70 compiled lesson files, the rest every question-shaped entry in the repository's lesson and bank files) in 112 settings each, 2,661,456 answers, **0 differ**.
   - The label reader on 106,097 texts: 0 differ.
   - The set-up check on 45,827 equations with four letter choices: 0 of 183,308 differ.
   - Before its modules are handed in, the rules answer no.
   - 5B then changes the set-up check once, on purpose: `2f(x)` is now read as function notation and refused with advice. 2,032 of the 183,308 change, every one with a digit before f, g or h.
4. **The 16 are exactly the 16.** 19 were admitted before 5A and 16 after. The three that leave are the delivery driver (its prompt prints the inequality) and the locker plans in both DOL 5 reviews (they use a graph they carry). Of the 16, 11 print the equation or system and 5 are stories. I also made the versions students receive, 4,924 of them: none gets a different answer from its stored question.
5. **Cut 0 stands on main without E1.** It applies to plain main, its tests pass there, and every district is off.

### The unchanged cuts

Patch-ids of code and tests, records left out, against the confirmed chain: 0 `82d5aa97d05d`, 3A `0d794a82c72a`, 3B `c028365f58f3`, 4 `2f8c3892eea5`. All four are the same in both chains. I read no further into them than point 2 needed.

### Tests and planted faults

- Solver, district and gate tests after each cut: all pass. On the whole chain, 734 of 734.
- Lint 0 on `870b3d781`.
- **Full platform suite on the whole chain (first cut of 5B) over `870b3d781`, ended after this was first written:** 22,235 tests, 22,232 pass, 1 fail, 2 skipped. The failure is `testsAffected.test.mjs`, which failed on plain main `3c11bfcefb1f` in this container too (shallow history). The skips need the emulator.
- 20 faults planted in 1, 2, 1B, 5A and 5B: 18 caught. Missed: the refusal in change 2, and the line that remembers a move when a student leaves and comes back. The second has a scene in the held 5E browser check; I did not run that check against the fault.
- The panel on its own page at 1366x768, no touch: the caret goes to the equation box; Start works by keyboard; inequalities, squares, half-typed sides and function notation are each refused in plain words; no page error.
- With 5C to 5E on in scratch, the lane's browser check: 11 of 11 cases, phone and laptop.

### Still the lane's

- Its long gates: rules, callable boundaries, isolation, challenge-finish. I ran no emulator suite, no `build:firebase` and no `tests/tools`.
- The two changes above, then 5B's file cut again.

## The three import faults: none is there to read (22 December 2026, about 22:25 UTC)

Looked for on `claude/lane-tool-sample-never-graded` at `7bee369ae` (its head) and in the patch files of every `claude/lane-*` branch.

- **SOLVELITERAL-KEEPS-ITS-KEY:** named only on the integrator's page. The lane's page has one line on the fault: `solveLiteral` with `answer` rather than `acceptedAnswers` is never marked by the server.
- **IMPORT-KEEPS-EVERY-NUMBER:** the lane's page calls it "the next patch". Audit ten also has it as "Not cut yet".
- **analyzeData:** no patch, and the lane's page does not name the fault.

What that branch does hold is TOOL-SAMPLE-NEVER-GRADED, which audit ten has (TAKE WITH CHANGES). I did not read it again.
No lesson file was imported old against new, because there is no new.

## GRAB-THE-GRAPH 01 and 02, and the teacher side

### What this covers

| | |
| --- | --- |
| Branch | `claude/lane-build-grab-the-graph` at `4c26b48af` |
| Patch 01 | `slice-patches/01-grab-the-graph.patch`, sha256 `b5f1e00a8a3ee60cc666e0d1db3f27a24fb6b34e2e453ed8f9743b9466e5469f` |
| Patch 02 | `slice-patches/02-grab-the-graph-in-ci.patch`, sha256 `35f2d278e973e2d5596837ea8f7eec0492f8d992c03347ea40f07f1366ea8a6d` |
| On the lane's base, main `32a5b9bb4` | trees `87393e2d3273` (01) and `67c0fa12d035` (01 and 02): both match the lane's |
| On main `3c11bfcefb1f` (tree `ea6e56bc51e6`), where I ran everything | both apply cleanly: trees `dac073f3f82a` (01) and `c41d253577a5` (01 and 02) |
| On main now, `870b3d781` (#905, #910, #916; it moved while I read) | both apply cleanly: trees `2521abc26fff` (01) and `81b19ff3156d` (01 and 02). Off build identical to that main's (783 files), ledger exit 0, 130 of 130 in the patch's, CI and ledger tests |
| The branch's head on main `3c11bfcefb1f`, without its lane page and patch files | tree `5395ca7fef8a` |

Audit ten has read patch 01's grading half (TAKE). Audit eleven was to read its screen and has posted nothing on it, so I read all of patch 01 as well.

### Verdict

- **01: TAKE WITH CHANGES, switch off.** One change: cut the file again so it holds the lane's commits `aed3e0dfd` and `4c26b48af`. The patch file is older than its branch. In the file, turning the switch on loses the lab's message after Submit and the hints under the panel (audit ten's finding). Those two commits put both back: `TransformationsLab.jsx` passes `feedback`, `hints` and `onHintUsed`, `GrabTheGraph.jsx` draws them, with a platform test and a browser scene. I read them and ran them; the results are below. With the switch off the file as cut does no harm.
- **02: TAKE**, on top of 01 as cut or cut again. One path in `ciAreas.mjs` and one step in the workflow.
- **Turning the switch on** is a separate question for the owner. Nothing on screen changes until then.

### Three things in my brief that are not so, on main or here

1. **"A new student tool."** It is a new panel inside the Transformations Lab, for one kind of question: match an absolute value graph.
2. **"The device never marks, and no key is sent."** The lab on main already marks on the device when the student submits, with the same grader the server runs, and the target's a, h and k are in the question because the browser draws the target. The patch keeps both as they are. For six typed answers, everything the page sends on Submit was the same with the switch on and off, apart from times and ids. Taking the device's mark away is work on the whole lab, not a fault of this patch.
3. **"No server path accepts it" with the switch off.** Nothing under `functions/` changes and there is nothing new to refuse: the answer is a, h and k, as today.

**Many right answers (Q211)** does not apply here. A match has one right graph.

**The teacher side.** Neither patch changes a teacher file, a query, a rule or a function, so who sees whose work is exactly main's. The lane walked six teacher screens, on and off, and reports the same words on the grade screens. I did not repeat that walk. The one change a teacher would see, switch on, is the handles in "See it as a student" and "View as Student".

### What I ran, on main `3c11bfcefb1f`

| Check | 01 and 02 as cut | The branch's head |
| --- | --- | --- |
| Off build against main's, same stamp, `diff -r` | identical, 783 files | identical |
| First load by content, names held still | 0 bytes on sign-in, student home and teacher home; no file changed | the same, the build being identical |
| Switch ledger | exit 0, every hunk boxed | exit 0, every hunk boxed |
| Lint | exit 0 | exit 0 |
| The lane's browser check, 1366x768 | 58 of 58 | 64 of 64 |
| Full platform suite | 22,121 tests: 22,118 pass, 1 fail, 2 skipped | not run; 101 of 101 in six files |

The one failure is `testsAffected.test.mjs` ("over past pull requests…"). It fails on plain main here too; this container's git history is shallow. The two skipped tests need the emulator.

**My own browser drive**, 1366x768, no touch. I opened the lane's one-question page (the real question screen) on two local servers, switch on and switch off.

- **Everything else in the lab is untouched with the switch ON:** eight other families, five other modes and a question with a b box draw the same page, on against off (14 of 14).
- **Keyboard alone:** Tab goes a, h, k, vertex, arm, Submit. I matched y = −(3/2)|x + 4| + 5.5 with the arrow keys and submitted it: right. In the window's corner the handles stay on the grid.
- **Size:** I looked at the lane's pictures of the app with its bars. After one scroll the boxes, the whole grid and Submit are on the screen together. When the question first opens, the top of the grid is under the pinned task.
- No page error, and no request left the machine.

`CoordinatePlane.jsx` is not in either patch.

### Faults I planted

| Planted | Caught by |
| --- | --- |
| The switch taken out of the fold; a b box allowed; any family allowed; "identify" allowed; a rounded to 2 places; h and k swapped; a flat graph allowed | platform tests, all seven |
| A target whose k is off the grid gets handles | not caught in the file as cut; caught at the branch's head |
| A cancelled drag is kept; the arm ignores the arrow keys; Submit does nothing; the message after Submit gone | the browser check, all four, at the branch's head |
| 02: the area path removed | `ciDriversInTheirArea.test.mjs` |
| 02: the step runs another file, or ends in `\|\| true` | not caught by the CI plan and workflow tests I ran (`ciPlan`, `ciWorkflow`). I know of no rule that asks for it; raised, not owed |

### Not run by me, and still the lane's

- Patch 02's step on GitHub. The check took 43 seconds here, under a 35-minute job cap; I did not measure how full that job is.
- The emulator and rules suites, `build:firebase`, `tests/tools`, and CI's other browser checks.
- A real Chromebook, a real screen reader, and touch.
- The full suite on the file once it is cut again.

### Raised, not owed

- The names "vertex" and "arm" sit on the axis numbers when the graph opens. The lane lists this too.

---

# Earlier verdicts (17 to 19 December 2026)

Written on this branch by the audit two session before this one, kept word for word.

STATE: stopped (2026-12-19). Every head received has a verdict; one delta, not received for audit, stays open.

Open verdicts:
- ROSTERDISTRICT's one-file form for after #840 (rules promotion lane): head `ca352343f`, tree `2a6319c50`, on `a47a29ba6`. Owed by audit two: reproduce it, read the delta against the `4c63094c` TAKE, then run the rules suite and a mutation. Not started. The lane owes nothing.
- None other. DEACT-2 re-cut (`c5c60374`, tree `6583a776`, people-writer lane): CONFIRMED, nothing owed. #841 patch (classroom-faults lane, `b31607a8`, head `06b08b6a`, tree `e4b44ca9`): TAKE, nothing owed.

# Lane: audit two (independent verification, one named head at a time)

**Branch:** `claude/lane-audit-two`, from the spine `claude/district-platform-phase2` at `74a5b34d`.
**Started:** 2026-12-17, by the lead, to take the restroom pass build, the pasted-list rostering slice and the demo people writer while the first audit (`claude/lane-rostering-designs`) stays on the roles slices.
**Work:** reproduce each head exactly, read every changed line, run the checks, write my own mutations and give a verdict. I fix no code, and this file holds only verdict rows. Nothing here is a pull request, a merge or a deploy, and nothing is written to production.

## Heads in hand (kept current; read this first)

| Head | State | Owed |
| --- | --- | --- |
| ROSTERDISTRICT (tree `4c63094c`) | **TAKE**, row below. | Only the one-file form for after #840 (`ca352343f`, tree `2a6319c50`, on `a47a29ba6`), as a delta: not yet audited. |
| DEACT-2 (re-cut `6583a776` on `51c80e807`, head `c5c60374`) | **CONFIRMED**, nothing owed; K6 red without the same-uid guard. | Nothing. |
| #841, the trailing backslash (tree `e4b44ca9` on `51c80e80`) | **TAKE**, nothing owed; whole suite 0 failed. | Nothing. |
| Coming, not yet received | Nothing. The DEACT follow-up became DEACT-2 and the item analysis became ITA; both have verdicts below. | None. |

## Verdicts (newest first; each also sent to the lead)

Each row gives the sha read, what was reproduced and run, and the verdict. "Not run" names what I did not run.

| What | Sha read | Reproduced and run | Verdict |
| --- | --- | --- | --- |
| #841, classroom-faults lane: a typed answer that ends in a lone backslash (`12+\`) is refused as a dangling operator. `EDITOR_BOOKKEEPING` in `functions/shared/typedEntryGuard.mjs` gains `\\(?=\s*$)`, used only by `marksOf` (the dangling-operator check), not by the graded value. Two commits on `main` `51c80e80`: the fix with its tests (`59fddec0`), then the ledger box (`06b08b6a`) | patch on `claude/lane-classroom-faults` at `b31607a8` (sha256 `a4e3cd39…0198b5abe3ecf4c8`, as claimed); head `06b08b6a`, tree `e4b44ca9` | **Reproduced:** head and tree as claimed. 4 files: the guard, its test, its ledger box, the notes. **Read:** every line; the graded value is untouched. **My probe:** `12+\`, `\frac72+\` and `5\cdot\` are now refused. `7\`, `x\\`, `2^+\` and `\{1,2\}\` are unchanged from before. **My mutation:** the fix removed turns `typedEntryGuard` red. With it in, 14 of 14 pass. **Fuzz** `scripts/fuzz-graders.mjs --seed 2026-12-19 --count 30000`: unfixed gives 1 new finding (the #841 shape), fixed gives 0. The 53 reported differences are the same either way. **Gates:** lint 0; ledger 0; **whole platform suite 21,510 tests, 21,507 passed, 0 failed, 3 skipped**. **Not run:** the rules suite (no rules change), the emulator and browser suites, the build and first load (a shared guard used by functions; no client entry change claimed). | **TAKE. Nothing owed.** |
| DEACT-2 re-cut, people-writer lane: the test owed by my TAKE WITH CHANGES row below. Two commits on `704d06cc`: `f7b38bfb` adds journey K6 to `studentStartCheckJourneys.mjs`, with a `held` mode in the harness's `resolveSignedInRole` (each check waits on `window.__mmHarness.roleCheckHeld` until `refuse()` or `allow()`); `c5c60374` adds to the notes | `slice-patches/DEACT-2.patch` on `claude/lane-people-writer` at `2a867133d` (sha256 `a214a9d5…2c123d0b5c74d8`, as claimed); on `main` `51c80e807`, head `c5c60374`, tree `6583a776` | **Reproduced:** head and tree as claimed. Against `704d06cc` it changes 3 files: the harness, the journey and the notes. **Nothing in `functions/` or `src/` changes** (`git diff --quiet`), so the product is the one I took below. **Read:** every line. K6: A's check is held. B signs in on the same page, B's check is held, and B's Home shows. Then A's check is refused: B is still the one signed in, on Home, with no deactivated message. Then B's own refusal signs B out and shows the message. So the test also shows a refusal still takes effect for the current session. A step that never comes is a finding, not a pass. **My mutation B2** (the same-uid guard in `AuthProvider.jsx` removed): **red, K6 alone, 3 findings at each size** (B signed out, B's Home gone, B shown the message). K1–K5 green. With the guard in, K1–K6 pass at 1366×768 and 390×844. **Gates:** lint 0; ledger 0. **Not run here, per the lead's ruling (product code unchanged):** a second whole suite (mine at `87c4dd6e` gave 21,516 tests, 0 failed; the lane gives 21,514/0/2 on this tree), the rules suite, the emulator suites beyond account-merge (below), the manifest, the build and first load. | **CONFIRMED. Nothing owed.** Note, as below: one more callable per student start, a cost to name when it is turned on. |
| DEACT-2, people-writer lane (DEACT's follow-up, the lead's parts 1 and 2). (1) `AuthProvider.jsx` asks `resolveSignedInRole` about a token already labelled student too, in the background: nothing waits on it, and only `permission-denied` or `failed-precondition` signs out, for the same uid. (2) `resolveSignedInRole`'s refusal of a deactivated row turns off the calling account (the verified token's uid): the PIN account is only revoked; any other is recorded on the row first, disabled only if that write succeeded, then revoked. Reactivation turns each recorded uid back on. Final cut on `main` `51c80e807`, replacing the one on `4b8366a01` | `slice-patches/DEACT-2.patch` on `claude/lane-people-writer` at `fb29d7c0b` (sha256 `bd00f447…981b9ddfcb`, as claimed); six commits, head `704d06cc`, tree `87c4dd6e` | **Reproduced on `51c80e807`:** head and tree as claimed. `git patch-id --stable` of the whole delta equals that of the first cut on `4b8366a01` (`b592d808…`), which I read and mutated. **Read:** every line. Only the caller's own uid is turned off, never one found by address. Nothing in it changes the refusal. A uid is cleared from the record on success or `user-not-found`, and on any other error it stays recorded and is reported `google/enable`. No new function (manifest identical), no rules change, no switch. **My mutations:** red: the account disabled without its record (1); the PIN account disabled (1); reactivation keeping the record (3); an error still clearing it (1); the browser signing out on any failure (K5 at both sizes). **Green: B2, the same-uid guard removed** (`if (sessionUidRef.current !== firebaseUser.uid) return;`). It stays green in `studentStartCheckJourneys` (K1–K5) and in all 135 platform tests that read `AuthProvider.jsx`. **Gates:** lint 0; ledger 0; manifest identical; the changed unit files 75 of 75; `test:account-merge:emulator` 7/0; the browser journey passes at 1366×768 and 390×844 (Playwright given by path here); first load on `51c80e807` (stamp pinned, gzip −9) sign-in +52, student Home +21, teacher Home +14, all in the entry chunk (+307 raw), where the lane's notes give +58/+86/+105 measured on `4b8366a01`; **whole platform suite 21,516 tests, 21,513 passed, 0 failed, 3 skipped**. **Not run:** the other emulator suites the lane lists. | **TAKE WITH CHANGES.** (1) A test that fails without the same-uid guard. For example, in `studentStartCheckJourneys`: student A's check is held, student B signs in on the same browser, A's check is then refused, and B stays signed in. Without the guard, a late refusal of one student's start signs out the next student on a shared device. Sent to the lane at 15:45, before this cut. A test-only follow-up needs no second whole suite. Note: one more callable per student start, a cost to name when it is turned on. |
| Roles chain, final cut (delta), roles lane: the 17 patches re-cut on `main` `94ba51c2b` (tree `8e9dcd63`) after #832 and #833, carrying my two changes | `slice-patches/main-94ba51c2b/*.patch` on `claude/lane-roles-district-admins` at `9a77b7609`; the README's last table | **Reproduced on `94ba51c2b`:** all 17 sha256 and trees as in the table (SA3 `95211186`). **My own `git range-diff`** against the cut I took (`0e2ed7cd5`): A2a, B1–B5, C1, C3, N1 and W2 are `=`. B6, B7, C2, S, SA1, SA2 and SA3 change. Of these, only **B6 and SA2 change code** (lines in `functions/`, `src/`, `scripts/` compared patch by patch); the rest are merge-only. **B6, my item (1), met:** `districtAdminSeesDistrictSettings(request)` (`lib/districtAdminOfRecord.js`, through `functionsCommon`) is true only for a district administrator of the request's own district while `districtAdminGatesReadiness` is ready, that is, with `readDistrictSettings` on. Otherwise it fails closed and they are shown what a teacher is. The two discipline sites ask it in place of `.isDistrictAdmin`. `districtAdminGatesReadiness({ switches })` is a pure rule in `jobWalksReadiness`'s shape. **SA2, my item (2), met:** the no-district test is in. The new readiness line 18 comes from the same rule, and the lines are renumbered (17 school administrators, 18 district administrators). **My mutations, 7 of 7 red** (the 48 changed platform test files, 498 tests): the guard always true (1 fail); the rule always ready (4); the guard ignoring the tenancy switch (1); the outbox site back to `.isDistrictAdmin` (2); the incidents site the same (2); my G7, the schoolStaff no-district refusal removed (1, green on the first cut); line 18 removed (1). **Off build:** stamp pinned, base and SA3 **identical by sha256, all 780 files**. **Gates:** the 48 changed files 498 of 498; **whole platform suite at SA3 21,517 tests, 21,514 passed, 0 failed, 3 skipped**. **Not run:** the emulator suites, first load and the scenes again. The code delta is B6 and SA2 server and tool lines only, the off build is identical, and all were run on the first cut. | **CONFIRMED. Nothing owed.** Both changes from my first-cut row are met. Merge and every switch are the owner's go. |
| ITA re-cut, classroom faults lane: my taken five commits carried onto `main` `51c80e80`, plus one new commit for my note (2). Sessions are read one class at a time, 500 per page, with `startAfter`, stopping one page past 2,000. A class over that bound is named in `tooManyToCount` and none of its sessions are counted. My note (1): the lead ruled no change ("too few to read", not a privacy rule) | `slice-patches/ITA-secure-test-item-analysis.patch` on `claude/lane-classroom-faults` at `047d3e53` (sha256 `1c0da271…a8dd22b8e86ea4da`, as claimed); 6 commits, head `9c973328`, tree `e3b0e12c` | **Reproduced on `51c80e80`:** tree as claimed. **The carried five are the same change:** `git patch-id --stable` of their code (`functions/`, `src/`, `tests/`) equals that of the five I took (`0bc5d903…`). The one conflict was the ledger notes file. **Read:** the new commit. The paging uses two equality filters (no new index) and `startAfter` the last document. A class at more than 2,000 is named, not counted. The screen names it. `package.json` moved on `main` by two npm scripts only, and the lockfiles are unchanged, so the install holds. **My mutations, 3 of 3 red:** the bound made inclusive (`>=`); a class over the bound counted anyway; other districts' sessions kept within the bound. **Gates:** lint 0; ledger 0; manifest 269 → 270 (`getTestItemAnalysis`); the item analysis, feature gate and request-coverage tests 41 of 41; **whole platform suite 21,528 tests, 21,525 passed, 0 failed, 3 skipped**. **Not run:** first load and the callable isolation suite again (the new commit changes neither the screen's loading nor the callable's inputs; both were measured on the first cut). | **TAKE. Nothing owed.** Note (2) is closed; note (1) stands as the lead ruled. |
| ROSTERDISTRICT, rules promotion lane: the update half of the roster-district rules proposal. `rosterDistrictUnchanged()` on the `grades/{studentId}` update, in both rules files, so no browser update changes or removes a roster row's district. Creates are unchanged; the create half is open for the owner. On `main` `94ba51c2b` | `slice-patches/ROSTERDISTRICT.patch` on `claude/lane-rules-promotion` at `85ec1537b` (sha256 `fe2e9d51…b21042fcd7923`, as claimed); commit `182a3b75`, tree `4c63094c` | **Reproduced on `94ba51c2b`:** commit and tree as claimed. **The lane's claims:** (1) the same five lines go into both files (a function inside the match, plus `&& rosterDistrictUnchanged()` on the update), and no create line changes, as read; (2) no `get()` is added: the function compares `request.resource.data` with `resource.data`; (3) no table or pinned expectation is in the patch, and the matrix tests pass, so no cell moved; (4) only the two update-side gap tests (merge saves of a roster row's `district`) are turned to `assertFails`, with the district kept as the server wrote it; (5) the new `rosterDistrictServerOnly` suite runs in `test:rules`. **Production check, my own:** I listed every browser write to `grades/{id}` in `src/`. There are six, and all are updates (`batch.update` in `supportEvidenceStore`; `writer.update` ×2 in `responseDetailStore`; `transaction.update` and `batch.update` in `workspaceAssignmentActions`; `updateDoc` in `assignmentActivity`). The student outbox only reads the row. No browser saves a roster row whole, so no live write loses its district under the new rule. **My mutations, 4 of 4 red** (the new suite, both stamp-rule files and both matrices, in the emulator): the rule removed from `firestore.rules` (2 fail); from the draft (3); a district may be set where none was (1); a district may be removed (1). **Gates:** `test:rules` 258/258 and 410/0; **whole platform suite 21,440 tests, 21,437 passed, 0 failed, 3 skipped**. **Not run:** the other emulator suites (a rules change, held by the rules suites and the matrices); the one-file form for after #840 (`ca352343f`, tree `2a6319c50`), which comes as a delta. | **TAKE. Nothing owed.** Deploying the rules is the owner's go. |
| ITA, classroom faults lane: the secure Test item analysis (the recommendations page, 8.1 item 7 and section 10). A new switch `DISTRICT_FEATURES.recommendations`, which no district profile sets, so it is off for every district; one new read-only callable, `getTestItemAnalysis`; a lazy screen inside `TestCycleControls`. Five commits on `main` `94ba51c2b` | `slice-patches/ITA-secure-test-item-analysis.patch` on `claude/lane-classroom-faults` (sha256 `5b2877bf…a4f5c11`, as claimed); head `231f9d0c`, tree `85ab32ce` | **Reproduced on `94ba51c2b`:** head and tree as claimed. **Read:** every server line. The order is `requireTeacher`, then `requireDistrictFeature("recommendations")`, then today's administrator refused, then the stage. The assignment is not found when it is another district's. The caller's own classes are taken as teacher of record (and of the caller's district with the listing switch on), within the Test's audience, and an asked `classId` must be one of them. The sessions are queried by `courseTest.assignmentId ==` and `classId in`, each checked for another district. The counting module (`shared/testItemAnalysis.mjs`) counts only finished, released sessions. A percentage appears only at 8 answering students (8 distinct students for a TEKS). Blank and not-yet-marked answers are kept apart from wrong, and items are keyed by slot. The answer holds no student id, name, typed answer or bank id. `listTeacherTestCycleRecords` adds `itemAnalysis: true` only with the switch on and not for today's administrator, and a switch that cannot be read is off. The re-pinned tests pin exactly `recommendations` off with every other switch on. `districtFeatureGate` now also refuses an off callable before it touches anything. **Manifest:** 269 → 270, `getTestItemAnalysis` the one added. **First load** (stamp pinned, gzip −9): +4 / +2 / +2 bytes. The only chunk whose code changes is `TeacherSecureExamDashboard` (+838 raw), which is not on the first load, so the bytes are hash names, as claimed. **My mutations, 10 of 10 red:** today's administrator let in (1 fail); the threshold at 1 (3); unreleased sessions counted (4); any asked class (2); other districts' sessions kept (1); no audience filter (3); offered to today's administrator (1); the TEKS threshold by answers, not students (1); no feature gate (4); a blank counted as answered (2). **Gates:** lint 0; ledger 0; the 8 related test files 76 of 76; `test:callable-isolation:emulator` 5/0; **whole platform suite 21,458 tests, 21,455 passed, 0 failed, 3 skipped**. **Not run:** the browser jobs (the screen is behind a switch that is off for every district). | **TAKE. Nothing owed.** Notes: (1) Below 8 students only the percentage is withheld. Each item still returns its raw `answered` and `correct` counts, so the share can be worked out. That is harmless if the threshold is about meaning (the teacher already sees each student's result), but it is not a privacy threshold. If the page means one, the counts need the same rule. (2) Each 30-class session query has `.limit(1000)`, and past that the counts would be cut short silently. That is far above one teacher's classes today, but no test or message names it. Turning the switch on is the owner's go. |
| LINE16, readiness lane: a read-only line 16 in the readiness report, "roster in a class without a district". It counts the student records whose class names a class with no district, and is NOT READY above zero or when not counted, whatever the switches are. On `main` `35c59ffca` | `slice-patches/LINE16.patch` on `claude/lane-first-release-readiness` at `378a172503` (sha256 `20afe276…66ac5be0a`, as claimed); one commit, tree `6d0580d3` | **Reproduced on `35c59ffca`:** tree as claimed. My commit is `d37eb8e8`, not `b5534b37`; the committer differs. **Read:** the three files. `rosterInClassesWithoutDistrict(students, classes)` is pure. A district that isn't non-empty text counts as none; a class id that names no class is not counted. The gatherer reads `classes` with `select('district')` only. The line is READY only at `rows === 0`, and NOT READY otherwise, including "not counted" when the fact is absent. It writes nothing. **My mutations, 4 of 4 red:** an empty string taken as a district; "not counted" taken as ready; a class id with no class counted; classes counted twice. **Gates:** lint 0; ledger 0; `tests/platform/districtReadiness.test.mjs` 29 of 29; `test:district-readiness:emulator` 7/0 (tests 1 and 2 expect the line not ready and ready); **whole platform suite 21,404 tests, 21,401 passed, 0 failed, 3 skipped**. **Not run:** the other emulator suites (read-only tool change). | **TAKE. Nothing owed.** Note: a fact of `null` rather than absent would throw instead of saying "not counted". The gatherer always sets it, so this is only a note. |
| Roles chain, roles lane: the district administrators (A2a, B1–B7, C1–C3, N1, W2, S, with S's header fix) and the school administrators (SA1–SA3), 17 patches, every switch off as shipped (`ROLE_SWITCHES.districtAdminGates`, `ROLE_SWITCHES.schoolAdmins`, `SCHOOL_SWITCHES.records`, `DISTRICT_ADMIN_SCREENS`, `SCHOOL_ADMIN_SCREENS`), on `main` `0e2ed7cd5` (tree `5fb0fcad`). Moved to me from audit four by the lead, SA1–SA3 included | `slice-patches/main-0e2ed7cd5/*.patch` on `claude/lane-roles-district-admins` at `da2dca905` (`d79bf30e` on top is one design-page line); the README's last table | **Reproduced:** all 17 sha256 and all 17 trees as in the table, step by step (S `60c262e9`, SA3 `e713ea0d`). My commit ids differ by the committer. **New server functions:** the manifest was compared at every step. The only one added is `listDistrictSchools` (SA1), which is S-1 on the owner-approved named list (`docs/design/school-admin-2026-12/design.md`, section 4). **Rules:** only A2a changes them, adding `platformAuditLog` (`allow read, write: if false`) in both files. No SA patch touches them, as the design says. **Read:** the chain's whole net change to `functions/`, line by line. Each administrator gate is `requireDistrictAdmin`, `requirePlatformAdmin` or `requireEnteredPlatformAdmin`, which is `requireRootAdmin` exactly while `districtAdminGates` is off. No module imports the unexported `requireRootAdmin`. Each per-record check gains `\|\| districtAdminOf(record)`. `lib/districtAdminOfRecord.js` answers false for every record while off. On, it is true only for a district administrator of the request's own known district and a record stamped with that very district. The district-admin refusals (`refuseBeyondDistrictAdmin`, `refuseStaffRecordBeyondDistrictAdmin`, `refuseForDistrictAdminYet`) read nothing for anyone else. The schoolStaff branch of `resolveSignedInRole` is skipped while `schoolAdmins` is off. `isAuthorizedTeacher` reads `teaches` only with it on. The operator tools in `scripts/` re-plan inside the writing transaction and refuse on fingerprint, project, operator, out and the typed flag. Also read in the browser: `AuthProvider.jsx`, `lazyScreens.js` and the two switch files. **Off build:** with the build stamp pinned (a plain build writes its time and commit), base, S and SA3 are **identical by sha256, all 779 files**, done twice and the second time in a clean worktree. The switch on differs, as it must. **First load with a switch on** (pinned stamp, gzip −9, `criticalPaths`): `DISTRICT_ADMIN_SCREENS` at S +39 / +252 / +285 (sign-in / student Home / teacher Home); `SCHOOL_ADMIN_SCREENS` at SA3 +6 / +194 / +200, per file as the lane has it. My first figures, from another worktree, were lower and wrong; I did not find why. **The header fix's re-pins:** `teacherMainLandmark` (exact counts 3→5, never nested), the administrator-gate regions, `studentAccountMergeUiWiring` (the district view offers the merge; the server refuses another district's) and `unverifiedTeacherSignInsReport` (the region ends at the switch-folded line). None loses protection, and the off build being identical holds the folds. **Expected tables:** both rules matrices only gain `platformAuditLog`, with 0 cells changed. The callable isolation table adds 175 keys, and its one removal is `listAdminAuditLog` leaving `noRecordId` for the measured callables, which is stronger. **My mutations, 11 of 12 red** (the 48 changed platform test files, 494 tests): the helper saying yes while off (7 fail); any district's record (8); the gate ignoring the request's district (1); a missing record allowed (1); another district administrator editable (2); today's administrator's row shown to a district administrator (4); `teaches: false` ignored (1); the audit log unfiltered (2); closed schools for everyone (3); the messaging grant removed (3); the schoolStaff record path removed (1). **Green:** G7, the schoolStaff branch's "staff record names no district" refusal removed. With `issueDistrictClaim` off, as here, the next check compares `undefined` with `undefined`, so that line is the only guard against a schoolStaff sign-in with no district label. **Gates:** **whole platform suite at S 21,427 tests, 21,424 passed, 0 failed, 3 skipped; at SA3 21,457, 21,454 passed, 0 failed, 3 skipped**; at SA3 `test:rules` 258/258 and 402/0, `test:callable-isolation:emulator` 5/0, `test:callable-boundaries:emulator` 80/0, `test:two-district-rehearsal:emulator` 28/0, `test:schools:emulator` 6/0. **Not run:** the browser scenes (54 and 22); the whole suite at SA1 and SA2; per-commit lint and ledger (the lane ran them; my S and SA3 runs cover the end states). | **TAKE WITH CHANGES** (both taken by the lane for the final cut, which I audit as a delta). (1) **B6, the discipline messaging grant.** `listDisciplineIncidents` and the `familyMessageOutbox` status pass `isRootAdmin: … \|\| districtAdminOf.isDistrictAdmin`, which is district-wide and not per record. `readMessagingSettings` reads `getSharedSetting`, the one shared document while `readDistrictSettings` is off (as shipped). So in test mode, with `districtAdminGates` on, a district administrator is shown **every district's** `testDistrictIds` (students' SIS IDs), where a teacher sees only their roster's, and the switch's stated preconditions do not cover it. The lead ruled a code guard (`districtAdminSeesDistrictSettings`, fail-closed while `readDistrictSettings` is off) plus a readiness line. (2) **SA2, a test** that a schoolStaff staff record with no district is refused with no labels written (my G7). Notes: `listDistrictSchools` says that, off, it answers `{ schools: [] }` "having read nothing", but it first calls `requireTeacher`. A district administrator sees students by their class's district but acts by the student row's own stamp, so an unstamped row is shown and then refused (fails closed). The final cut also renumbers readiness lines (14→17; the new one is 18). |
| check-typeset-inview, classroom faults lane: #834's blank-formula check went red on phones (`\frac{65}{4}`, 0×0, on screen, 3,000 ms, 181 frames, 0 render calls). This is the root cause and a test-only change: "in view" is what an IntersectionObserver says, only time and frames in view count, a formula carried out of view is brought back, and on the phone the first formula is always nudged out once. One commit on #834's head `bf758ae59` | `slice-patches/check-typeset-inview.patch` on `claude/lane-classroom-faults` at `2ed9866b` (sha256 `c38a6e2e…6733f9d`, mine; the lane first named `98d6a2a9`, which is no object here, and corrected it); head `f0113d30`, tree `65102db7` | **Reproduced on `bf758ae59`:** head and tree as claimed, the same commit id. **Is the root cause proven, not assumed? Yes, by my own replay.** I put #834's own check (the head's parent version of the file) back, with one change: on the phone, a frame after the first formula is centred, its nearest scrolling box is scrolled 26px up, and that box's size is recorded. All three phone cases went red with CI's exact signature: `\frac{65}{4}`, `n - 11` (main's earlier CI blank) and `18`, each 0×0, `onScreen: true`, 3,013–3,016 ms, 181 frames, `renderCalls: 0`. The box was `math-tool-workspace` with `clientHeight` **16** and `scrollHeight` 2,651–3,428. So the formula leaves a 16px work-area slot, which this harness has because `afterLastMissMain.jsx` mounts `QuestionEngine` with no `mathmaster-assignment-shell`. It is clipped while inside the screen, and lazy typesetting rightly skips it. The real app's shell gives the stage a `100dvh` row (`App.css` 1088–1100, 2181–2184, 2214–2217, read). I did not measure it in a running app. **Is the test red without the fix? Yes.** Mutation A (the bring-back removed) is red: `n - 11` 0×0, on screen, `inView: false`, `msInView: 0`, `renderCalls: 0` at the 30 s ceiling. The unchanged head: 328 ok. **No looser:** the assertion is unchanged. A formula that never comes into view is brought back every 250 ms and still fails at 30 s if it never typesets. Time in view must still reach 3 s and 90 frames. **Gates:** lint, no new warning; the ledger 0; the platform tests that read the file, 44 of 44. **Not run:** the whole platform suite. This is a test-only delta, so it was not run, by the lead's ruling of 2026-12-19 on usage; the lane reports 21,383 tests, 0 failed. Also not run: the other browser jobs. | **TAKE. Nothing owed.** Note: the harness's 16px work area is not the app's layout. Mounting the shell in `afterLastMissMain.jsx` would let this step measure what a student sees. That would be a later, separate change. |
| CF5 re-cut, classroom faults lane (my two notes on CF5 as tests: `\mathrm` and `\text` kept as written; the 64-group limit named and shown unreachable by a graded answer), on `main` `6371bbbf` (tree `c1b6c6a2`, #829 and #831 merged) | `slice-patches/CF5-fold-limits.patch` on `claude/lane-classroom-faults` at `5574a09b` (sha256 `980e2135…bd68b6c14`, mine; none was claimed); 3 commits, head `b0caf335`, tree `49e11a45` | **Reproduced on `6371bbbf`:** tree `49e11a45`, as claimed; base tree `c1b6c6a2`, as claimed. My head is `f6b42c52`: the committer differs. Neither lockfile changed since `a53a3ab0d`, so this worktree's real install holds. **Read:** `functions/shared/answerEquivalence.mjs` and `tests/platform/helpers/lookAlikeFoldVerdicts.mjs` are byte-identical to the CF5 I took (`727dada2`). The new tests: six `\mathrm` and `\text` forms kept as written, and a listed group inside one still unwrapped (`\mathrm{\mathit{x}}` → `\mathrm{x}`). At character level: 64 groups unwrap, 65 leave the last, 70 leave 6, and 64 unclosed groups use up the limit. At verdict level, through the graders with the switch on: `MAX_TYPED_ANSWER_LENGTH` is 240 and `\mathit{}` is 9 characters, so at most 26 groups fit (26 < 64). 26 empty groups plus `x+1` is RIGHT; 27 and 65 are WRONG, refused for length. The ledger: four CF5 hunks, all b. **My mutations, 3 of 3 red:** F6 (`\mathrm` and `\text` unwrapped too), my green on CF5; the limit raised to 1,000; the limit lowered to 20. **Gates:** lint 0; ledger 0; manifest identical against `6371bbbf`; the grader set present here, 40 of 40 (on this main the file set my CF5 run used names fewer files: it was 275 there); build 0 with no fold text in any asset; first load within baseline (sign-in 133.7, student Home 690.5, teacher Home 801.6 KB); **whole platform suite 21,394 tests, 21,391 passed, 0 failed, 3 skipped**. **Not run:** the browser drivers and the emulators (the switch is off; no browser or server code path changes). | **TAKE. Nothing owed.** Both CF5 notes are closed. |
| R6-GUARD-TEST, people-writer lane (my note on R6-GUARD: a pin that `gatherReadiness` hands in the browser's switch), one test-only commit on PR #833's head `0e9c946f5` (on `main` `c72bdc1b0`) | `slice-patches/R6-GUARD-TEST.patch` on `claude/lane-people-writer` at `bdcc7160e` (sha256 `51e0c2fe…12e8dc9373f`, as claimed); head `08ffa776`, tree `a5da4a49` | **Reproduced on `0e9c946f5`:** head and tree as claimed. **Read:** one new test 8 in `tests/integration/districtReadiness/districtReadiness.test.mjs`. It calls `gatherReadiness` in-process against the emulators and asserts `facts.switches.browser` deep-equals `{ BROWSER_CARRIES_DISTRICT }` as this checkout has it. With the walks scoped, line 9 names the browser's switch exactly when the gathered value is off, and not for `true`. Gathering writes nothing (`everything()` before and after). **My mutations against it** (`test:district-readiness:emulator`, unmutated 8 of 8): M9, `browser` dropped from the gatherer's facts: **red** (test 8). This was my green on R6-GUARD. M9b, the gatherer handing in `true` always: **red**. A gatherer handing in a hard-coded `false` would pass while the constant is `false`. That is equivalent today, a note. **Gates:** a real `npm ci` (root and functions) in its own worktree; lint 0; ledger 0; no platform test reads the file; **whole platform suite 21,381 tests, 21,378 passed, 0 failed, 3 skipped**. **Not run:** the other emulator suites (the commit touches one integration test file). | **CONFIRMED. Nothing owed.** My R6-GUARD note is closed. |
| PURGE-DRY-RUN and PURGE-DRY-RUN-FOLLOW, people-writer lane, read together on PEOPLE-WRITER `a13236192`: both purges' dry runs read the district's record when `--project` is typed (one `getAll`, nothing written, judged by `purgeAllowedByRecord`, the real run's judge); the go-ahead runbook (docs); and **my owed item on PEOPLE-WRITER**, the way back's accounts compared whole | `slice-patches/PURGE-DRY-RUN.patch` at `6c4842f49` (sha256 `5846241e…a7d506a`, as claimed; 2 commits `d0266d8e`, `bdf409fe`, tree `7e81d44c`) and `slice-patches/PURGE-DRY-RUN-FOLLOW.patch` at `5e7f190cb` (sha256 `02a080e6…a3fed808`, as claimed; 2 commits `41562535`, `c9cd7822`, tree `02c79fdf`), on `claude/lane-people-writer` | **Reproduced:** all four commit ids and both trees as claimed. **Read:** every line. `readRecord` is set only by the script, `!execute && Boolean(project)`, and honoured only with a `db`. The record is read with one `getAll` of `districts/<id>` and judged by `purgeAllowedByRecord(record, district, now())`. Its reasons join `wouldRefuse`, and the record line leaves "checked only when executing" only when it was read. The accounts dry run opens the database alone (`{ ...openDatabase(project), auth: null, bucket: null }`). Without `--project` both say "THE DISTRICT'S RECORD WAS NOT READ". **The changed pin** (`districtAccountPurge.test.mjs`, the lane's ask): it pins the new `opened` line exactly and counts `openAdminServices(` once and `openDatabase(` once. It is no looser: an extra open anywhere fails it. **The fix** (`c9cd7822`): `accounts()` is each account's whole `user.toJSON()` record, leaving out only `metadata.lastSignInTime` and `lastRefreshTime`. **My mutations, PURGE-DRY-RUN, 7 of 8 red** (units): the accounts dry run never passing (`new Date(0)`); the same for the record purge; a missing record read as ended; the retention line always dropped; the accounts dry run opening the account and file services; the record purge's dry run writing to the record; `readRecord: false` ignored. **Green:** Q1, `doc().get()` instead of `getAll`. Equivalent: one read of the same document. **My mutations on the fix, all red** (`test:demo-people-writer:emulator`, step 5 at the account assertion, 17 pass and 1 fails): W1 (the accounts purge also revokes every account left), W2 (it renames them), W3 (it sets a claim on them). Unmutated, 18 of 18. W1 and W2 were green on PEOPLE-WRITER. **Gates on `02c79fdf`:** lint 0; ledger 0; manifest 268/268, definitions identical; the two purge unit files 33 of 33; `test:demo-people-writer:emulator` 18/0 (both dry runs, with and without `--project`, exercised end to end); `test:district-export-purge:emulator` 6/0; `test:district-end-mark:emulator` 7/0; `test:district-records:emulator` 6/0; `test:record-district:emulator` 13/0; **whole platform suite 21,395 tests, 21,392 passed, 0 failed, 3 skipped**. This covers PEOPLE-WRITER's tree beneath it: its whole suite and the four emulator suites I listed as not run there are run here. **Not run:** the browser jobs; the build (scripts and tests only); the runbook's prose against a live project (docs only, for audit three). | **TAKE. Nothing owed.** PEOPLE-WRITER's change (1) is met by `c9cd7822`, so PEOPLE-WRITER with this stack is **CONFIRMED, nothing owed**. Its two notes stand: no Storage file is seeded, and the audit line is compared by key names only. Running either purge for real is the owner's decision 4. |
| RULESPROMO, rules promotion lane (`firestore.rules.district-draft` promoted into `firestore.rules`, and the draft deleted; 47 files, nothing under `src/` or `functions/`), on `main` `a53a3ab0d` | `slice-patches/RULESPROMO.patch` on `claude/lane-rules-promotion` at `55f56f0b` (sha256 `61704729…68b84cad`, as claimed); commit `42007076`, tree `c8dd0dc2` | **Reproduced on `a53a3ab0d`:** commit and tree as claimed. **The claim:** `diff` of main's draft against the promoted `firestore.rules` is exactly the draft's three comment lines 116–118 ("A DRAFT FOR REVIEW: …"); the draft file is gone, and `firebase.json` still names `firestore.rules`. **Production safety:** `platformFlags/{flagId}` is `allow create, update, delete: if false` (no client writes the flag). The switch is `exists(flag) && get(flag).data.get('enforced', false) == true`, so an absent flag reads nothing more. The one deploy-time change is cost, and the lane's doc says so: a statement that reaches the district check reads the flag document, one billed read for that request, on 51 statements that read no document before. The access-call limit is held by `districtRulesCheckCoverage`. **The tables:** neither `districtIsolationMatrix.expected.json` (today) nor `…enforced.expected.json` is touched. So with the flag absent (test 136) and with it written as `enforced: false` (115), the promoted file reproduces main's own checked-in decisions cell for cell. With it on, it gives the enforced table (109, 138). My own count of the two tables: 13,122 cells, **451 differ**, as claimed: 379 allowed→refused, 55 allowedWithoutTheRecord→refused, 13 refused→allowed, 4 refused→allowedWithoutTheRecord. The 17 that open are all a district administrator's `list` in their own district (districtA), by design. **The lane's point (1), the re-anchored platform tests:** the exact-wording regexes became decisions read from the checked-in tables, plus "the statement names each grant" checks. My six rules mutations against the 14 changed platform files are all red: `signedIn() \|\|` added to the CCMR plan read (4 fail, through the district-check coverage tests), `ownsStudent` dropped from it (1), `\|\| true` on the presence write (1), a `signedIn() \|\|` branch on the SIS snapshot create (1), a student read on attemptSignals (4), and a document naming the draft (`rulesOneFile`, red). **Gates:** lint 0; ledger 0; manifest 268/268, definitions identical; the 14 changed platform files 110 of 110; **`test:rules` 258 of 258 and 404 of 404**; `test:two-district-rehearsal:emulator` 28/0; `test:callable-isolation:emulator` 5/0; `test:district-readiness:emulator` 7/0; `test:callable-boundaries:emulator` 80/0; **whole platform suite 21,379 tests, 21,376 passed, 0 failed, 3 skipped**. The first attempt was stopped at the 2-hour limit under my own overload, at 19,622 with 0 failures; this is the rerun. **Not run:** the browser jobs; the build and first load (no `src/` change); the tree on `c72bdc1b0` (main has moved, #824's solver files only; the lane says the patch applies unchanged there as `70219faf3`, and I did not check it). | **TAKE. Nothing owed.** Deploying the rules is the owner's go, and so is turning the flag on. A rules deploy is its own production change even with the flag off: one more billed read per request on the district-checked statements. |
| DEACT, readiness lane (deactivation tells the truth; every student sign-in path refuses a deactivated row; the PIN account's sessions ended; a Google account found by its address; the purge counts the sign-in accounts it deletes), seven commits on `main` `a53a3ab0d` | `slice-patches/DEACT.patch` on `claude/lane-first-release-readiness` at `83905984` (sha256 `a686475c…5bee01f8d524f7d`, as claimed); head `b1323521`, tree `798228e7` | **Reproduced on `a53a3ab0d`:** head and tree as claimed. **Read:** every line of `accountsFunctions.js`, `classroomFunctions.js`, `lib/districtSignIn.js`, `ClassesAdmin.jsx`, `accountStatusMessage.js`, the purge tool and its script. `setStudentAccountStatus` counts only the revokes that succeeded. Each account it could not change is named `{ account, step, notFound, code }`, never by id. The address lookup changes an account only when there is exactly one with that address, verified, with no staff row, not the root administrator or a bootstrap teacher, with no admin or rootAdmin claim, no role but student and no other student's id, and its district equal to the row's. A district the request cannot name refuses (fail safe). The PIN account `student:<key>` is revoked, never disabled. `resolveSignedInRole` refuses a deactivated row in both student branches, and so does `linkGoogleAccount` (after the class code, before any link), with studentSignIn's code and words. All callers of the reply's new field are the class screen's. The purge's audit lookup uses two equality filters (no new index). **Gates:** lint 0; ledger 0 with 15 d and 1 c, as claimed; manifest 268/268, definitions identical; no rules or expected file changed; the two changed unit files 82 of 82; build 0; first load within baseline (teacher Home 802.7 KB, the class screen being lazy); `build:firebase` 0; `test:account-merge:emulator` 6/0; `test:student-purge:emulator` 29/0; `test:district-export-purge:emulator` 6/0; `test:callable-isolation:emulator` 5/0; `test:rules` 398/0; **whole platform suite 21,415 tests, 21,412 passed, 0 failed, 3 skipped**. The first attempt was stopped at the 2-hour limit under my own overload, at 21,220 with 0 failures; this is the rerun. **My mutations, 21 of 22 red:** each guard of the address lookup removed (not verified, more than one account, no staff row, root administrator, bootstrap teacher, district, another student, admin claim, rootAdmin claim, any role, district not known); a failed disable swallowed; a failed revoke counted; no PIN revoke (22 fail); the PIN account disabled; each of the three refusals removed (the labelled-token branch, the Google branch, the link); the purge taking the first count instead of the larger; the screen showing notFound; reactivation skipping the lookup. **Green:** D20, a student found already gone counted. Equivalent: such a student has no count either way and lands in "not counted". **Not run:** the browser drivers; the other 26 emulator suites. | **TAKE. Nothing owed in code. Owed in words (the lead's ruling):** the owner-facing statement "cannot sign in at all, by any route" must carry this exception. `AuthProvider.jsx` calls `resolveSignedInRole` only when the token has no role or is a teacher's. So a token already labelled student, whose linked account the server could not change (a by-address refusal, or the district not known), still goes straight in by Google: its claims and refresh tokens stay. The class screen names the failure. The lead puts this sentence in the pull request body and to the owner, and has ordered a follow-up from the readiness lane to close it. It does not hold this slice. |
| Local CI runner re-cut, two-district rehearsal lane (my three changes on `292d0713`), on `main` `a53a3ab0d` | `slice-patches/ci-local-runner/ci-local-runner.patch` on `claude/lane-two-district-rehearsal` at `522cb86f8` (sha256 `ff2b65f3…eee037a34`, as claimed); tree `845b3398` | **Reproduced on `a53a3ab0d`:** tree `845b3398`, as claimed. My commit is `51bd6db5`, not `cf4ae4503`; the committer differs. **Read as the interdiff against `292d0713`:** 3 files. (1) Every exit goes through `finish()`, which drains stdout and stderr (`stream.write('', resolve)`) before `process.exit`. `fail()` is async and every call is awaited; the one bare `process.exit` left is inside `finish`. (2) Tests for my C4, C10 and C18. (3) `working-directory` on a step is CI only by name, and a `defaults:` block on a workflow or job makes the job CI only by name. **My checks:** the 12-spawn pipe probe from my first read gives 12 of 12 whole (77,060 bytes, 620 step lines). The first cut gave 9 of 12 cut. The runner's tests: 25 of 25, three runs. The full `--full-ci --list` is byte-identical to the first cut's (no workflow uses either new refusal). **My mutations, 6 of 6 red:** C4 (`gh` dropped from the deploy pattern); C10 (an unknown function answering `''`); C18 (the reader keeping text it could not place); C19 (`finish` without the drain: 2 fail); C20 (`working-directory` run); C21 (`defaults:` ignored). **Gates:** lint 0; ledger 0; **my own `node scripts/run-ci-plan-locally.mjs --base a53a3ab0d --fast`: exit 0, "2 job run(s) passed, 0 failed"**, in 624 s (the tools job, every step, and the switch ledger); **whole platform suite 21,376 tests, 21,373 passed, 0 failed, 3 skipped**. The first attempt was stopped at the 2-hour limit under my own overload, with 0 failures; this is the rerun. **Not run:** the emulator suites and browser jobs (tools only). | **CONFIRMED. Nothing owed.** |
| check-typeset-frames, classroom faults lane (test only, `tests/browser/afterLastMiss.mjs`): each formula of the worked solution gets 3 s **and** 90 drawn frames on screen, with a 30 s ceiling, and a blank is read when its own wait ends. This is after main's one CI blank on `3a99478d` ("n - 11"), not seen in 100 local runs. On `main` `a53a3ab0` | `slice-patches/check-typeset-frames.patch` on `claude/lane-classroom-faults` at `90c7950c` (sha256 `d06f1f8d…3d670192a`, mine; none was claimed); head `bb010704`, tree `59f416c8` | **Reproduced on `a53a3ab0`:** head and tree as claimed. **Read:** the assertion is unchanged (no formula may stay blank). The wait goes on while there is no width and either under 3 s has passed or under 90 frames have been drawn, and never past 30 s. A frame is counted from `requestAnimationFrame`, raced against 50 ms. On a runner drawing at speed, 90 frames come within about 1.5 s, so the 3 s still decides and nothing waits longer than before. Only a starved runner, one that draws few frames, waits longer. The `render()` wrapper counts calls and calls through to the original bound to the element, so it changes nothing. The blank's report gains `waitedMs`, `frames` and `renderCalls`. Not a speed check, and the old one was not one either. **Runs:** the whole step at a load average of 15 on 4 cores (three whole suites running beside it), twice: 328 of 328 each time ("All after-the-last-miss checks passed"). **My mutations:** T2, the wait removed (read at once after `scrollIntoView`): **red**, 8 blank, so the check is not vacuous. T1, the app's backup trigger `ensureMathElementRenders` turned off: green. The worked solution typesets through MathLive's own observer, so the check does not depend on the backup (information). T3, `render` made a no-op on `math-div` in the app's own call: green, but I cannot show it broke anything, since MathLive likely typesets display math before the effect runs. Inconclusive, not counted. The lane's own mutation (the test's `render()` made a no-op) went red on 5 of 6. **Gates:** lint 0 (one warning, already present); ledger 0; the platform tests that read this file (`pass3BrowserDriversInCi`, `kSteps_lessonWorkedSteps`, `practiceLikeThisNumericVariant`) with `ciPlan*` 67 of 67; **whole platform suite 21,376 tests, 21,373 passed, 0 failed, 3 skipped**. **Not run:** the other browser jobs of `student-runtime-browser-gates.yml`; the emulators (test only). | **TAKE. Nothing owed.** |
| PEOPLE-WRITER, people-writer lane (the spine's demo people writer, DP `0c256628e`, cut for `main` with three forced differences, plus the new way-back rehearsal), on R6-GUARD `ed70daa36` | `slice-patches/PEOPLE-WRITER.patch` on `claude/lane-people-writer` at `393a4ac2c` (sha256 `b7e283bb…5c4eb6`, as claimed); head `a13236192`, tree `ba3e1ffc` | **Reproduced on `ed70daa36`:** head and tree as claimed. **Read as the interdiff against DP**, which I audited on the spine. Each file's own changed lines were compared with DP's. Unchanged: `demoPeopleNames.mjs`, `write-demo-people.mjs`, `districtProfileFile.mjs`, `write-district-record.mjs`, and the writer's emulator test. The differences are exactly the three named: `classJoinFields` and `classJoinedAt` gone from the writer's roster row; the platform test's `realShapes.mjs` import replaced by main's three callables' literals; the CI step and `firebase.json` widened to Auth (9223) and Storage (9233). Nothing under `functions/` or `src/` beyond R6-GUARD's. Then the two new emulator tests in full. **The lane's two asks:** (1) *Is the emulator pin as strong as realShapes?* Stronger in kind: it holds the writer's staff record, class, roster row and alias against what `setTeacherAccess`, `saveClass` and `createStudentAccount` really write. Values are compared too, with only server times (`AT`) and the caller's uid (`BY`) masked. A nested time would fail, not pass. My W4 (`accessLevel: 'Teacher'` in the writer's staff shape) is red. Weaker spots, which are notes: `district` is dropped from both sides (stamping is held by the way back's step 1, and the lane's "stamping off" went red); the audit line is compared by key names only. (2) *Can "the first district unchanged" pass for a wrong reason?* **For Firestore, no.** Every non-demo document at every depth is compared as canonical text before and after, so one deleted, rewritten or re-stamped to the demo district fails, and step 1 fails on any new record without the demo's district. **For sign-in accounts, yes.** `accounts()` compares only `email`, `customClaims` and `disabled`. My W1, the accounts purge also calling `revokeRefreshTokens` on every account left: **green, 18 of 18.** My W2, the purge also renaming every account left (`displayName`): **green, 18 of 18.** Yet the test and the doc both say "every sign-in account of the first district is byte for byte as it was". **Storage:** no first-district file is seeded and the demo people make none ("0 stored files"). The doc says so ("none were tested"), so that is a note. **Gates:** lint 0; ledger 0; manifest 268/268, every definition identical; the three platform test files 20 of 20; `test:demo-people-writer:emulator` 18 of 18 (writer, shapes, way back). **Not run:** the whole platform suite, and the other emulator suites the lane lists (export-purge, end-mark, records, record-district). I ran readiness, jobs and the two-district rehearsal on R6-GUARD underneath, not on this tree. They wait for the re-cut. | **TAKE WITH CHANGES.** (1) The way back's accounts check must hold what it says. Compare each remaining account's whole record (`email`, `displayName`, `customClaims`, `disabled`, `tokensValidAfterTime`, `providerData`, `passwordHash` where the emulator gives it), leaving out only the sign-in times that move by themselves, so that my W1 and W2 go red. Otherwise say exactly what it compares. Notes, nothing owed: a first-district Storage file seeded and held unchanged would let "and files" mean something; the audit line is compared by key names only. The fix can come as a commit on top of PURGE-DRY-RUN, which stacks here; the lead's call. |
| R6-GUARD, people-writer lane (with `scopeJobWalks` on, `jobWalksReadiness` is not ready while `BROWSER_CARRIES_DISTRICT` or `issueDistrictClaim` is off; no switch changes value), on `main` `a53a3ab0d` | `slice-patches/R6-GUARD.patch` on `claude/lane-people-writer` at `c3363b19b` (sha256 `4a00cb06…12e8e4`, as claimed); 2 commits, head `ed70daa36`, tree `8fe11df0` | **Reproduced on `a53a3ab0d`:** head and tree as claimed. **Read:** every line. There are two new conditions inside the rule's `scopeJobWalks === true` block, each named by its own problem. The switch's comment and the parameter list are reworded. The readiness script imports `BROWSER_CARRIES_DISTRICT`, a plain `false` constant in `src/platform/district/browserCarriesDistrict.js` with no browser globals, passes it in its facts as `switches.browser`, and judges it with the tenancy's (`=== true`). The readiness script is the only caller of `jobWalksReadiness`. **The claim is true:** presence (`App.jsx`, `setDoc` with no merge), `studentResponseCheckpoints` (`studentOutbox.js`, `transaction.set` with no merge) and `liveSpotlightFrames` (`useStudentSpotlight.js`, `setDoc` with no merge) are saved whole, each carrying the district only through `__BROWSER_CARRIES_DISTRICT__`. The one creation stamp is `stampCreatedAskTeacherQuestion`. **The lane's asks:** no server function added (manifest 268/268, every definition identical); no switch line changes value; ledger 0 with 1 b and 2 c, as claimed, the b being the two conditions (unreachable as shipped) and the c's the two comments. **Gates:** lint 0; the two changed test files 35 of 35; `test:district-readiness:emulator` 7/0, `test:district-jobs:emulator` 15/0, `test:two-district-rehearsal:emulator` 28/0; **whole platform suite 21,378 tests, 21,375 passed, 0 failed, 3 skipped**. **My mutations, 9 of 11 red:** no browser check (2 fail); no claim check (1); truthy instead of `=== true`, for each of the two (1 each); the two problems in the other order (1); the readiness script not passing the browser's switch (1); passing `true` always (1); the browser condition asked with the walks unscoped (12); the same for the claim (12). **Green:** M8, the readiness script passing the raw value instead of `=== true`. It is equivalent, since the rule already reads anything but `true` as off. M9, the gatherer leaving `browser` out of its facts. It stays green in the unit tests, and also in `test:district-readiness:emulator` (7/0) and `test:two-district-rehearsal:emulator` (28/0) with the mutation in place. It fails safe: line 9 would then say "not ready" once the walks are scoped, never "ready". **Not run:** the browser drivers and the other emulator suites (nothing reaches a browser or a callable). | **TAKE. Nothing owed.** Note: no test holds `gatherReadiness` handing in the browser's switch (my M9). It fails safe, but a pin in the readiness emulator suite (the facts carry `switches.browser.BROWSER_CARRIES_DISTRICT`) would close it. |
| LP2 revised, restroom lane ("I'm done with this Late Pass", the new callable `finishLatePass`, behind `LATE_PASS_FINISH = false`), my three changes from the first cut (tree `4f2eca26`), re-cut on `main` `a53a3ab0` | `slice-patches/LP2.patch` on `claude/lane-restroom-pass` (sha256 `ff062acb…`, as claimed); tree `46fd6019` | **Reproduced on `a53a3ab0`:** tree `46fd6019`, as claimed. **My three changes:** (1) the ledger passes now (0 unexplained). (2) The student comes only from the sign-in, pinned twice: the body reading `studentId` from the request fails 2 tests, and wiring a fake `requireStudent` into the callable fails 1. (3) A pre-pass deadline that is still in the future is kept: always cutting to "now" fails 1 test. **Gates:** lint 0; ledger 0; manifest 268 → 269, `finishLatePass` the one function added; the related unit files 568 of 568; build 0; first load within baseline (sign-in 133.7, student Home 690.6, teacher Home 802.8 KB); `test:classroom-push-drain:emulator` 6/0; `test:callable-isolation:emulator` 5/0; `test:challenge-finish` 656/0; **whole platform suite 21,406 tests, 21,402 passed, 1 failed, 3 skipped**. The one failure was mine, not the slice's. `deploymentVouches.test.mjs` ("a checkout as built here has nothing else ignored") found `tests/browser/emulator/firestore-debug.log`. An earlier browser run of mine in this worktree wrote it at 03:34, before this gate began at 03:55. With it removed, the file reran on the same tree: 13 of 13. **Mutations, 8 of 8 red:** the body reads the request's `studentId` (2 fail); a fake `requireStudent` wired in (1); the request preferred over the sign-in (2); the cutoff always now (1); the switch on as shipped (3); the body not asking the switch (2); another student's pass finished (1); the database read before the switch (4). **Not run:** the browser drivers, and the other 28 emulator suites (no rules, index or browser change; the callable is off). | **TAKE. Nothing owed.** Merge and turning the switch on are the owner's go. |
| CF5, classroom faults lane (my two notes on CF4: the look-alike fold unwraps nested font groups, and its order against the spelling step is pinned; still behind `FOLD_LOOK_ALIKE_CHARACTERS = false`), on CF4 `c808aed9` (tree `a4c6d017`) | `slice-patches/CF5-…` on `claude/lane-classroom-faults` (sha256 `31da915d…`, mine; none was claimed); 2 commits, head `75f9dcb6`, tree `727dada2` | **Reproduced on my CF4 tree `a4c6d017`:** tree `727dada2`, as claimed. My head is `8dc0f2cf`: the committer differs, and the tree is what is compared. **Read:** the unwrap now walks braces, so a group is unwrapped only when its closing brace is found. An escaped brace is skipped, and a group that never closes is left as written. The walk stops after 64 groups. The second commit changes only the ledger's boxes. **My probe:** `\mathit{x^{2}}` → `x^{2}`, `\mathsf{\frac{1}{2}}` → `\frac{1}{2}`, `\mathit{\{x\}}` → `\{x\}`, three nested `\mathit` → `x`, `\mathit{a}+\mathsf{b}+\mathcal{c}` → `a+b+c`, `\mathit{}` → `` (empty). These are left as written: unclosed `\mathit{x^{2}`, `\mathit{x\`, `\mathitx{y}` and `\mathrm{x}`. `\mathit{\mathsf{x}` → `\mathit{x` (the inner group closes, the outer does not). 5,000 unclosed opens take 13 ms. **Gates:** lint 0; ledger 0; manifest, every function's definition identical; the grader's test files 275 of 275; build 0, and no `mathsf\|mathcal` text in the built assets (the fold is functions-only); first load within baseline (sign-in 133.7, student Home 690.5, teacher Home 801.6 KB); **whole platform suite 21,386 tests, 21,383 passed, 0 failed, 3 skipped**. **Mutations, 5 of 6 red:** no escape skip; an unclosed group unwrapped anyway; one group only; the closing brace kept; no font unwrap at all. **Green:** F6, `\mathrm` and `\text` unwrapped too. No test says they are kept, which matters, since `\text{and}` carries words. **Not run:** the browser drivers and the emulators (no browser or server code path changes, and the switch is off). | **TAKE. Nothing owed.** Notes: (1) a pin that `\mathrm{…}` and `\text{…}` are kept as written would turn F6 red; worth adding when the switch's turn-on slice comes. (2) The 64-group guard leaves groups past the 64th wrapped (70 groups leave 6). That fails safe (an unfolded answer is graded as today), but it is a limit no test names. |
| Local CI runner, two-district rehearsal lane (`scripts/run-ci-plan-locally.mjs`, three lib files, its tests, `docs/ci.md`, `AGENTS.md`, the `ci:local` npm script; no workflow, product, function or rule change), on `main` `a53a3ab0d` | `slice-patches/ci-local-runner/ci-local-runner.patch` on `claude/lane-two-district-rehearsal` at `2fa391196` (sha256 `e7474bcb…dc8c319c8c`, as claimed); tree `292d0713` | **Reproduced on `a53a3ab0d`:** tree `292d0713`, as claimed. My commit is `479f7bce`, not `5553069e`: a patch does not carry the committer, and the tree is what is compared. **Read:** all 1,236 lines. The plan comes from `ciPlan` (`ciAreas.mjs`). Any unknown name, function, matrix form or condition becomes CI only and is never guessed. A step's `if:` is decided twice, once with success and once after a failure. The shells match GitHub's (`bash -e`, and `--noprofile --norc -eo pipefail` for `shell: bash`). **(1) Plan fidelity:** I compared the runner's `--list` workflows and `only` lists with `ci-changed-areas.mjs` on 23 change sets: the patch itself (ready, draft and full-ci), plus ten one-file probe commits with `--base` at the patch commit (`src/App.jsx`, `functions/accountsFunctions.js`, `firestore.rules`, `docs/ci.md`, `ClassesAdmin.jsx`, `districtTenancy.mjs`, `ciAreas.mjs`, two browser drivers, and one more), each ready and draft. All 23 are identical, `only` lists included (for example, docs only gives `platform-tests,live-challenge-finish,audits-and-builds,switch-ledger` in both). The probe commits were local, detached and never pushed, and the tree was back at `292d0713` afterwards. **(2) The YAML reader against a standard library:** I parsed all 21 files (20 workflows, not the 19 the message says, plus `.github/actions/setup/action.yml`) with `parseYaml` and with the `yaml` package (YAML 1.2), and compared them as JSON. 21 of 21 are identical and none is refused. **(3) The runner's tests:** 19 of 19 on two runs, but **18 of 19 on one run**. Test 19 ("the whole plan lists its steps", >300) got 151. **Why:** I spawned `--changed-files src/App.jsx --full-ci --list` 12 times through a pipe, and 9 of the 12 came back cut short (17,919–18,204 bytes of 77,060), all with exit 0. Through a plain `| cat` from the shell, 1 of 3 was cut (66,443 bytes). To a file, 3 of 3 were whole. The script calls `process.exit()` right after `console.log`, which can drop output still waiting on a pipe. My check: with `await new Promise((done) => process.stdout.write('', done))` before the `--list` exit, 12 of 12 were whole. The run mode ends the same way (`process.exit(summary.failed ? 1 : 0)`), so a run piped to `tee` can lose its summary (the FAILED and CI-only lines). The exit code stays right. **My mutations, 15 of 18 red:** red for missing `GH_TOKEN`, a secret in the step's `env`, `firebase deploy`, another action skipped instead of CI only, `cancelled()` true, `always()` following the status, case-sensitive `==`, `&&` giving a boolean, a matrix `include` ignored, a job's own `if:` ignored, a failure not sticky, `runsAfterFailure` ignored, a flow list over several lines read, `>` read as `\|`, `\|-` keeping its newline. **Green:** C4, `gh api\|pr\|run\|workflow\|release` dropped from the deploy pattern (no test has such a step). C10, an unknown function answering `''` instead of refusing (no test, so a step with a hole would run). C18, the reader keeping text it could not place (no test). **Not run:** the whole platform suite, my own `--fast` run (the tools job and the ledger), lint and the ledger on this tree. They wait for the re-cut. | **TAKE WITH CHANGES.** (1) Let stdout drain before each `process.exit` (`--list` and the run's last line), or set `process.exitCode` and let the script end. Add a test that reads the whole `--full-ci --list` through a pipe several times and finds its last job's last line. Test 19 as it stands passes only when the pipe happens to drain. (2) Tests for my three green mutations: a step running `gh api …` is CI only; an `if:` or `run:` calling a function the reader does not know makes the step CI only; YAML with text the reader cannot place is refused. (3) `working-directory` on a step (read into the plan, never used), and `defaults:` on a workflow or job (not read), should be refused by name, as `include`/`exclude` are. No workflow uses either today, but a step using one would silently run from the wrong directory. Notes, nothing owed: the jobs run on one machine one after another, so a server a step starts with `&` outlives its job (CI gives each job a fresh machine), and a later job's harness on the same port can clash in a whole-plan run. The README could say so. |
| Faults lane, CI fixes on the open PRs #826, #827 and #828 (two reds: `audit:theme-colors` and `liveChallengeShellQa` phone-round), two commits on each PR head | `slice-patches/FIX-826/827/828-theme-token-and-journey.patch` on `claude/lane-challenge-solver-faults`; sha256 `ff014b70…`, `a8f35dc8…`, `f5c20608…`, each as claimed; on PR heads `637ddeca`, `d90783b1`, `4f1a1b37` (fetched from `pull/N/head`) | **Reproduced:** trees `604ea49d`, `c58010d1` and `929c94a1`, each as claimed. The three patch bodies are the same apart from the commit header (#827's) and its base. No model name or co-author line. **Read:** (1) `QuestionEngine.jsx` drops the hex fallback in `var(--mm-success-text, #137333)`; the token is defined for the light and the dark theme (`src/theme/tokens.css` lines 98 and 185), and the ledger record is re-keyed with the same box d. (2) **The journey is no looser.** Before, it read the banked line and then pressed Submit. Since FAULT3 the answer sends itself 500 ms after x is isolated, so a slow runner's verdict could clear the line before the read. Now each phone's `submitLiveChallengeResponse` is held, the line and the +1,000 layout check are read while no verdict is back, and a new check holds that the answer was sent exactly once with no Submit press. The calls are then released, and the verdict must clear the line. Every earlier assertion is kept. A note: a duplicate send after the release would not be counted. **Run on #828's result (`929c94a1`):** `audit:theme-colors` 0; `ledger:switches` 0; lint 0; `liveChallengePhoneHoldsDrivers` and `liveChallengeAutoSubmit` 13/0; `liveChallengeShellQa.mjs` phone-round: no findings. **Mutation:** auto-submit turned off for the round (the prop removed from `LiveChallengeStudent.jsx`) → phone-round RED ("sent 0 times, not once" on both phones, then no verdict). **Not run:** the whole platform suite (the lane ran it on #828's result, 21,391 / 0 failed; the delta is one style value and two test files), the other workflows the lane names (each PR's CI runs them) | **CONFIRMED, the fix on all three PRs. Nothing owed** |
| CF4 re-cut, classroom faults lane (a narrow fold of look-alike characters in the shared grader, behind `FOLD_LOOK_ALIKE_CHARACTERS = false`), replacing `4aec384a` (which I held and gave no verdict), on the CF3 re-cut `e240b99b` | `slice-patches/CF4-look-alike-fold.patch` on `claude/lane-classroom-faults` (sha256 `4292e488…3b5a5837`, mine); head `c808aed9`, tree `a4c6d017`; `main` `a53a3ab0` holds CF2's tree | **Reproduced:** tree `a4c6d017`, as claimed (on my CF3 tree `9cdfd72d`); no model name or co-author line. **Same code as the head I held:** its diff outside `docs/plans/switch-ledger` has the same `git patch-id` as `4aec384a`'s (`eab0bdd9…`), so my read, probe and mutations of that head carry over. **Read (from that head):** off, `lookAlikesFolded` returns its input, so every verdict is today's, and the build drops the fold (none of its text is in `dist`). On, my probe folds 𝑥, full-width `ｘ＾２`, `÷`, `\div` (not `\divides`), `′`, curly quotes, `ℎ` and `\mathit`/`\mathsf`/`\mathcal`, and leaves `5²`, `2ⁿ`, `a₁`, `±` and `½` alone. **Known limits, as the lane states them:** `\mathit{x^{2}}` with nested braces is not unwrapped, and folding before rather than after the spelling step changes nothing today. **Run on this tree:** lint 0; `ledger:switches` 0; manifest identical to `main` (268); `lookAlikeFold`, the typed-spelling and trap graders, `answerEquivalence*`, `switchLedger` and `firstLoad*` unit files 274/0; `npm run build` 0; `check:first-load` within its baseline (sign-in 133.7, student Home 690.5, teacher Home 801.5 KB gzip, as on CF3 at this precision); **whole platform suite 21,385 tests, 21,382 passed, 0 failed, 3 skipped**. **Mutations:** 9 of 10 red on the held head; re-run here, red: the switch shipped on (3), folding whatever the switch says (1), a whole-string NFKC (2). Turning it on must change the browser and the server in one release (the lane's note) | **TAKE. Nothing owed** |
| R1, readiness lane (`stampNewWrites` and `dualWriteDistrictSettings` turned on as shipped; the other seven tenancy switches stay off), on `main` `3a99478d`. Cutting it is not a yes to merge, release or any backfill run | `slice-patches/R1.patch` on `claude/lane-first-release-readiness` at `47942850` (sha256 `21fbd892…dbb85`, as claimed); 2 commits, head `cf955a20`, tree `055b53a6` | **Reproduced:** commit and tree as claimed; no model name or co-author line. **Read:** under `functions/` the only lines that are not comments are the two switch values in `districtTenancy.mjs`. Nothing in `src/` reads the tenancy switches, so R1 is server-only. `stampingForRun` (backfill) now also accepts "off" as the emulator stand-in; any other word, no `FIRESTORE_EMULATOR_HOST`, or a project that is not `demo-` is still refused. **My lock-out check (stamping adds `district` to records the server writes):** the general browser guard lets an update through that leaves the stored `district` unchanged. Of the rules that refuse any `district` key from a sign-in with no claim (`districtKeyIsCallers`), each guards a collection the server never writes (`helpAcknowledgements`, `teacherPreferences`, `liveSpotlightFrames` and `presence`, which it only reads and deletes) or a create-only one (`parentContactLogs`). So no browser save is newly refused. **Tests:** `callableIsolation.expected.json` and `touchedBeforeRefusing.expected.json` are byte for byte unchanged. The pins that measured "as shipped, every switch off" now stand both switches in as off and keep their values (`districtJobs` renames `shipped` to `switchesOff`, values unchanged). New as-shipped checks were added; `teacherTokenSealing` now proves the bytes both off and on. I found no assertion loosened. **Run:** lint 0; `ledger:switches` 0; manifest identical to `main`; `test:rules` 398/0; **all 31 `test:*:emulator` suites, one at a time, each 0 failed** (two-district rehearsal 28/0, callable-boundaries 80/0, district-jobs 17/0, student-deletion 46/0, student-purge 29/0, district-messaging-switches 14/0, callable-isolation 5/0, and the rest); **whole platform suite 21,372 tests, 21,369 passed, 0 failed, 3 skipped**. **Mutations (8, all red):** stamping off again; the dual write off again; the claim switch on; scoped walks on; the backfill's "off" allowed without the emulator; any word allowed; "off" read as on; the R6 readiness rule removed (3 tests). **Notes for the owner's go:** turning stamping on writes a new `district` field on live records from the release on; with two or more active districts it is not ready until `scopeJobWalks` is on (the R6 rule, enforced by readiness line 9) | **TAKE. Nothing owed** (merging and releasing are the owner's go, which this verdict is not) |
| CF3 re-cut, classroom faults lane (the week topics, with the naming code loaded only when a post is made, so teacher Home does not grow), replacing `ea597480`, on CF2 `12418e41` | `slice-patches/CF3-week-topics.patch` on `claude/lane-classroom-faults` (sha256 `667a5575…6262d0135`, mine); head `e240b99b`, tree `9cdfd72d` | **Reproduced:** tree `9cdfd72d`, as claimed (on my CF2 tree `6a702bff`); no model name or co-author line. **The delta against `ea597480` (whose week module I read and probed):** `teacherKit.js` exports `loadClassroomTopicNaming = () => import('./classroomTopicNamingKit.js')` in place of the two static re-exports. The new kit re-exports the same two functions. The publish awaits the loader just before reading the style and naming the topic, in the same order. Both callers of the publish (`workspaceAssignmentActions.js` 638 and 1519) wrap it in `try`, so a failed chunk load is a Classroom warning and never touches the assignment. **The two rewritten pins are no looser:** each still pins the exact loader line, one resolver, the binding identity and the order of the style read and the name call, and now also that the kit names neither the resolver nor its module. **Run:** lint 0; `ledger:switches` 0; manifest identical to `main` (268); Classroom, topic-style, `appShellSplit` and `firstLoad*` unit files 616/0; `npm run build` 0; first load against my CF2 build: teacher Home 802.7 → 801.5 KB gzip in one file fewer (the `teacherTopicStyle` chunk is gone from it), student Home `App.js` 39 bytes smaller, `check:first-load` within its baseline; **whole platform suite 21,381 tests, 21,378 passed, 0 failed, 3 skipped**. **Mutations (6, all red):** a static re-export put back in `teacherKit`; the name built before the style is read; an extra export in the new kit; the device's time zone; `ensureTopic` exact-only; Sunday starting the week. Topic order in Classroom is still not confirmed in the repo (the lane's flag). **Not run:** `test:classroom-push-drain:emulator` again (`functions/lib/classroom.js` is as in `ea597480`, where it passed 3/0) | **TAKE. Nothing owed** |
| LP2 ("I'm done with this Late Pass", the new callable `finishLatePass`, behind `LATE_PASS_FINISH = false`), on `main` `3a99478d` | `slice-patches/LP2.patch` on `claude/lane-restroom-pass` at `68bdbee8` (sha256 `98be5995…33556335`, as claimed); tree `4f2eca26` | **Reproduced on `3a99478d`:** tree `4f2eca26`, as claimed; no model name or co-author line; no rules or index change. **Read:** the callable refuses on the switch before any read, takes the student from `requireStudent` and an `assignmentId` capped at 200, then runs the store. The store, in one transaction, checks that the use is the student's own, in their class and still open (a finished use replays). It ends the window now (`finishedEarlyAt`, `originalWindowEndsAt`), still redeemed. It writes the override as `latePassFinished` (the cutoff from before the pass when that is later, else now), the history line and the shared copy. After the commit `latePassFinishReturn` queues one final-deadline push and clears the pending entry. A failure there is caught and never undoes the finish; the old pending entry then returns the grade at the old time. (Note: if the queue write succeeds and clearing the pending entry fails, the grade could be returned twice.) **Run:** lint 0; manifest: 269 functions, the one added is `finishLatePass`; Late Pass, rewards, override, `districtRequestCoverage`, `districtStampStoredUnmerged`, `switchLedger` and `firstLoad*` unit files 563/0; `npm run build` 0; `check:first-load` within its baseline. **`ledger:switches` FAILS (exit 1) on this tree:** 7 hunks have no box, and 7 recorded hunks are "gone". The gone ones are in `latePass.mjs`, `latePassStore.mjs`, `App.jsx` (2), `StudentRewardsCenter.jsx`, `StudentRewardsPanel.jsx` and `teacherRewardsModel.js`, all LP1's files. The records were keyed against a base without LP1 merged. **Mutations (13; 11 red):** the switch shipped on; the store's and the callable's switch checks removed; another student's use allowed; an ended window allowed; no replay; `originalWindowEndsAt` dropped; the pass given back; no history line; no shared mirror; the return throwing. **Green:** (P4) the callable taking `studentId` from `request.data` instead of the verified token: a student could end another student's pass, and callable isolation lists the function as not driven, so nothing catches it; (P8) the cutoff always set to now instead of the pre-pass cutoff when that is later. **Not run:** emulator suites and the whole platform suite (to run on the re-cut; R1's emulator suites hold the ports now) | **TAKE WITH CHANGES:** (1) re-record the ledger on `main` (`--write-pending --prune`, and box the 7 hunks): the ledger fails on this tree as cut; (2) a test that `finishLatePass` takes the student only from the verified token (a source pin on `requireStudent`, or a callable test that a `studentId` in the request is ignored); (3) a test where the pre-pass cutoff is later than now and is kept |
| Faults chain, CHAIN-2..6 re-cut on `main` `3a99478d` (tree `4807bc9d`; FAULT1 is merged), with only ledger JSON changed | `slice-patches/CHAIN-2..6` on `claude/lane-challenge-solver-faults`; sha256 `9745c405…`, `3cdb3e51…`, `dc706bfd…`, `70b649f9…`, `64881b17…`, each as claimed | **Reproduced on `3a99478d`:** trees FAULT2 `4f7087fe`, INEQSOLVED `d3f231ae`, FAULT3 `fcf81477`, FAULT4 `63bd05a7`, FAULT5 `0082e09b`, each as claimed. **The delta against the chain I confirmed on `33782fbd`:** each step's diff outside `docs/plans/switch-ledger` has the same `git patch-id` as before, so no product or test change. The ledger differs only in INEQSOLVED and FAULT3. **The two ledger files the lane asked me to check:** (1) `solverRaceEquivalence.mjs.json`: `main`'s FAULT1 record (box d, now `main`'s own) gives way to three box-a records for the inequality hunks. (2) `QuestionEngine.jsx.json` keeps both sides: `main`'s 3 records and FAULT3's 6, nine unique keys, in key order, none dropped and none new. **Run:** `ledger:switches` 0 at steps 3, 4, 5 and 6; `switchLedger.test.mjs` 14/0 (it holds merged records byte for byte); lint 0; manifest identical to `main`; **whole platform suite on the tip 21,391 tests, 21,388 passed, 0 failed, 3 skipped**. **Not run:** emulator suites and browser drivers again (no product file changed since my runs on the earlier cut) | **CONFIRMED. Nothing owed** |
| CF3, classroom faults lane (a week's Classroom topic named for its Monday to Friday, "Week of Nov 16 – 20", in the district's time zone; an existing old-form topic for the same week is reused; the owner's acceptance of 2026-12-18), stacked on CF2 `12418e41` | `slice-patches/CF3-week-topics.patch` on `claude/lane-classroom-faults` (sha256 `e9de6390…5c32927c`, mine); head `ea597480`, tree `1b40ea46`; `main` `3a99478d` now holds the base tree `4807bc9d` | **Reproduced:** the tree is `1b40ea46`, as claimed (on my CF2 tree `6a702bff`); no model name or co-author line. **Read:** `classroomWeekTopic.mjs` reads the day in the given time zone and names Monday to Friday, with an en dash and the month on both ends only across months. A Saturday or Sunday belongs to the week just ended. `classroomTopicMatching` returns the exact name first (case and surrounding space ignored), else the same week under its old spelling, with the same " • …" tail. `ensureTopic` in `functions/lib/classroom.js` uses it through a lazy import. `classroomWeekStart` has no caller outside its own file, so its new return (a UTC calendar date) is safe. **My probe (America/Chicago):** Sunday 11:30 pm goes to the week just ended; Monday 12:30 am starts the next; `05:30Z` Monday is still Sunday's week; `Week of Dec 28 – Jan 1`; 2028-02-29 is `Week of Feb 28 – Mar 3`. "Week of Nov 16" is found for "Week of Nov 16 – 20", but not for another week or another module tail. **Run:** lint 0; `ledger:switches` 0; manifest identical to `main` (268); Classroom and `firstLoad*` unit files 596/0; `npm run build` 0; `check:first-load` within its baseline; `test:classroom-push-drain:emulator` 3/0; **whole platform suite 21,381 tests, 21,378 passed, 0 failed, 3 skipped**. **For the lead:** teacher Home goes from 802.7 to 802.9 KB gzip (the lane's +189 bytes): the week module and its time-zone helper are now on the teacher's first load. This is within the baseline but above the 0.1 KB the owner accepted for CF2. Topic order in Classroom is not confirmed in the repo (the lane's flag); only the owner's own class can show it. **Mutations (10, all red):** Sunday starting the week; a hyphen for the en dash; the month always shown; Friday read as Sunday; the old form not matched; the module tail ignored; the exact name not first; the device's time zone; `ensureTopic` exact-only; a case-sensitive exact match. **Not run:** browser drivers (none covers the topic style) | **TAKE. Nothing owed** (the first-load size is the lead's call) |
| CF2 re-cut, classroom faults lane (each start writes the stage it reached, on this device only; smaller after the lead's ask, the owner accepting up to 0.1 KB), replacing `4a44a3de`, which I held and gave no verdict | `slice-patches/CF2-startup-stages.patch` on `claude/lane-classroom-faults` (sha256 `a4e56384…4081cf11`, mine); head `12418e41`, tree `6a702bff`; base `4baac98d` (`main` `3873c6ac` with `--no-ff` merges of #821 and #822), tree `4807bc9d` | **Reproduced:** I rebuilt the base with the same two merges and its tree is `4807bc9d`, as claimed. My first merge's tree equals `main`'s own #821 merge (`de17c86d`, tree `e9ea9edb`). The CF2 tree is `6a702bff`, as claimed. The commit hashes differ only through my local merge commits' metadata. No model name or co-author line. **Read:** `startupStages.js` keeps this start in `mm:startup-stages` and the one before in `mm:startup-stages-before`, one line each, and stops at about 900 characters. A detail is kept only if it is one lowercase word, else it is written as `other`. Every call site passes a fixed word, a server-set role (`claims.role`) or an error code. Every storage access is in a try/catch. Copy details adds both lines. **Run:** lint 0; `ledger:switches` 0; manifest identical to the base; `startupStages`, the three wiring contracts, `clientDiagnostics` and `firstLoad*` unit files 284/0; `npm run build` 0; `check:first-load` against my own build of the base is within the baseline (sign-in 133.7 → 133.7 KB, student Home 690.4 → 690.5, teacher Home 802.6 → 802.7 gzip), which agrees with the lane's +48 / +95 / +88 bytes. **Not said by the lane, harmless:** the chunk graph moved. `studentIdentity` (4.3 KB raw) is folded into `index`, so each screen loads one file fewer, and about 20 small chunks shift by a few bytes. **My probe on the production build (`vite preview`):** a start stored `page 72ms auth:signed-out 90ms`; a reload moved it to `-before`; no request URL or body carried a stage; with `localStorage` throwing, the sign-in page rendered with no page error. **Whole platform suite 21,376 tests, 21,373 passed, 0 failed, 3 skipped**. **Mutations (10, all red):** the detail check removed; no `-before`; no length cap; no try/catch; the email as the session detail; Copy details with one line; `page` not written; `loaded` not written; the old `error` word for a missing code; the error's message as a detail. **Note:** two tabs starting at once on one device can overwrite each other's line (a diagnostic only). **Not run:** emulator suites (browser only) | **TAKE. Nothing owed** (on a base that holds #822; `main` holds #821 but not yet #822) |
| CF1, classroom faults lane (MathLive's `xx` → × and `+-` → ± typing shortcuts dropped from every math field; the owner's acceptance of 2026-12-18), on `main` `33782fbd` | `slice-patches/CF1-typing-shortcuts.patch` on `claude/lane-classroom-faults` at `95c11c21` (sha256 `007c9219…7bee85043b`, mine; none was claimed); 2 commits, head `dc09a71e`, tree `91cda590` | **Reproduced:** head and tree as claimed; no model name or co-author line. **Read:** `mathInlineShortcuts.js` removes only `xx` and `+-` from a field's own shortcut table and returns any other value as it was, so `<=`, `>=`, `!=`, `sqrt`, `pi` and `*` stay, and the secure field's own "and" and "or" stay too (`{ ...withoutTypingTraps(…), ...SECURE_INLINE_SHORTCUTS }`). Only `MathInput.jsx` and `CalculatorPanel.jsx` create a `<math-field>` in `src`, and the secure answer field wraps `MathInput`, so every field is covered. **Note:** teachers' own math fields also go through `MathInput`, so they lose the two pairs as well (×/± keys remain). **Run:** lint 0; `ledger:switches` 0; manifest identical to `main` (268); `mathInlineShortcuts`, secure-answer, `mathInput*`, calculator and `firstLoad*` unit files 298/0; `npm run build` 0, and my first-load list is identical to `main`'s (446 entries, no difference; `check:first-load` within its baseline); browser `mathEntryContract.mjs` 137/137 (`2xx` stays `2xx`, `x+-3` stays `x+-3`, Backspace takes one character, the calculator keeps `5+-2`); **whole platform suite 21,306 tests, 21,303 passed, 0 failed, 3 skipped**. **Mutations (6, all red):** `MathInput` keeping the pairs (unit, and 4 browser FAILs); the calculator keeping them (unit, and 2 FAILs); the secure field not dropping them (unit); `+-` kept (unit, and 4 FAILs); every shortcut dropped (unit, and 23 FAILs); `sqrt` dropped too (unit, and 17 FAILs). **Not run:** emulator suites (browser only) | **TAKE. Nothing owed** |
| LP1 (a second Late Pass on one assignment, behind the class setting `perAssignment`, default 1), on `main` `33782fbd` | `slice-patches/LP1.patch` on `claude/lane-restroom-pass` at `3d49900a` (sha256 `a6341c03…7dbbe9d24`, as claimed); commit `d5c99c54`, tree `34f99f8c` | **Reproduced:** commit and tree as claimed. **Read:** `latePassPerAssignment` reads 1 or 2 and anything else as 1. With 1, `evaluateLatePassEligibility` refuses any active use, as before. With 2, an active use blocks only while its window is open, and two standing uses are the most. `spendLatePass` replays a double click only while the window is open, so nothing more is spent. The first use is kept in `previousUses` (a standing one also keeps `reopens`, `creditBefore` and `markingPeriodId`). It is counted through `latePassUsesAsFacts` everywhere: the weekly limit, open at once, "With your passes", the class line and the teacher's list (marked `earlier`). The undo writes `...use`, so `previousUses` survives and the first use still counts after the second is undone. `setLatePassClassPolicy.perAssignment` is optional and kept when left out; with none stored, the document and the answer carry no new key. The student's list reads `latePassClassPolicies/{classId}`, which the rules already let a class's student `get`. **Run:** lint 0; `ledger:switches` 0; manifest identical to `main` (268); `latePass*`, rewards, `myTeams*` and `firstLoad*` unit files 577/0; `npm run build` 0; first load against my own build of `main`: only `App.js` differs, +53 bytes on student and teacher Home, and `check:first-load` is within its baseline; `test:challenge-finish` (all integration files, `latePassConcurrency` and `latePassBonusAndStep` among them) 656/0; `test:callable-isolation:emulator` 5/0; **whole platform suite 21,329 tests, 21,326 passed, 0 failed, 3 skipped**. **Mutations (15; 14 red):** the most raised to 3; the default 2; the window ignored; no cap of two; earlier uses not counted; undone earlier uses counted; the replay always or never for 2; the kept summary dropping `reopens`; the teacher's list not marking `earlier`; the stored value not kept; 0 allowed; the class line dropping earlier uses; the student's list ignoring earlier uses. **Green, a note:** a caller that leaves `usedWindowOpen` out would read as closed instead of open. Both callers today pass it or pass no use (`latePassNotAllowed.js`), so it is a safety net with no pin. **Not run:** browser drivers (no driver covers the Late Pass settings or the list) | **TAKE. Nothing owed** |
| AFFECTED (a local command that lists the platform tests a change can reach; scripts and one test only), on `main` `33782fbd` | `slice-patches/AFFECTED.patch` on `claude/lane-challenge-solver-faults` (sha256 `cf3d2310…5b0d01d0`, as claimed); commit `5ab1b3ad`, tree `cf0c8b9b` | **Reproduced:** commit and tree as claimed; no product, CI or package file changes. **Read:** `scripts/lib/testsAffected.mjs` builds each test's reach from its transitive imports and from every repo path its strings name (files, folders, template fronts, bare `src`, `functions`, and the like). It calls a change too wide (whole suite required) for `functions/shared`, rules and indexes, package files, build and lint configuration, CI, and `tests/platform/helpers`. The command imports `operatorLoadGuard` first and prints on every run that it never replaces `npm run test:platform`. **My own check on this week's real failures:** for NOCALC's first cut (`f27e5a596..1af348ae`) it lists `switchLedger.test.mjs`, the test that caught the missing switch row. For FAULT3's first cut (`d585b14b..334a8653`) it lists `followThroughParts.test.mjs` and `typedEntryScreens.test.mjs`, the two pins that broke. **Run:** oxlint on the three files 0; `ledger:switches` 0; manifest identical to `main`; `testsAffected.test.mjs` 18/0; **whole platform suite 21,307 tests, 21,304 passed, 0 failed, 3 skipped**. **Mutations (7, all red):** `functions/shared` no longer wide; the rules no longer wide; string-named paths ignored; no transitive imports; template folders ignored; bare folder names ignored; folder scans dropped. Two of my first patterns were faulty (one did not apply, one was a no-op), so I wrote those two again. **Notes:** a deleted file reaches no test, because reach is built from the current tree, so a test importing it is not listed (the whole suite still catches it). The tool covers `tests/platform` and `tests/tools` only. **Not run:** browser and emulator suites (no product code) | **TAKE. Nothing owed** |
| Restroom pass step 4, T1 to T4 (the owner's "All four T1 to T4"): the teacher's answer names their own classes, the district's pass rules, the server's time and the marks' school year; the class settings form, the quiet strip, "Still applies?" and the server's clock. Read as the delta on `ef68906c`, with spine `3b1395acc` merged | `019e69c4`, tree `dc30d8c0`, on `claude/lane-restroom-pass` | **Reproduced:** tree as claimed; `--remerge-diff` of the spine merge `787c73a3` is empty; no model name or co-author line; no rules, index or lockfile change since `3a6d5282`. **Read:** `teacherState` returns exactly `{ on: false, classes: [] }` when the pass is unavailable or none of the teacher's classes may be turned on. Otherwise `classStates` covers only classes whose teacher of record is the caller and whose `district` is the caller's (another district's class, or one with none, is never named). `enabled` is `restroomPassOnForClass`, which refuses a stored policy that fails `classPolicyProblems`; such a class reads as the district's defaults, off, with a `why`. Its `policy` holds exactly `POLICY_FIELDS`. `allowed` holds the district's rules only, `at` the server's time, and `schoolYear` only with a class on; nothing of any student. `markSchoolYear` is shared with `confirmMark`. The form offers only what the answer and `allowed` permit; the clock uses `skewOf(answer.at)`. The lane names one limit: "today is different" keys on the device's date at the server's time, not the district's own date. **Run:** lint 0; `ledger:switches` 0; manifest identical to `3b1395acc` (282); `restroomPass*`, `firstLoad*` and `districtReadiness` unit files 371/0; `test:callable-isolation:emulator` 5/0; `npm run build` 0, my first-load list identical to the spine's own build (446 entries, no difference), no pass chunk; browser `restroomPassTeacher.mjs` 460/460 and `restroomPassStudent.mjs` 580/580; **whole platform suite 21,647 tests, 21,644 passed, 0 failed, 3 skipped**. **Mutations (13; 12 red):** another district's class named; the off rule dropped; an unfit policy shown as stored; no `why` for it; `schoolYear` on every answer; the mark's year taken from the date; the weekly limit offered when not allowed; `enabled` without `mayTurnOn`; the skew's sign; the start ignoring `mayTurnOn`; tiers with a limit; and, in the browser, no skew at all ("T3: the time out on the server's clock" at both sizes). **Green:** the bounds arrays returned by reference instead of a copy, which makes no difference because the callable serializes them. **Not run:** `test:rules` (no rules file changed since my 415/0 on `3a6d5282`) | **CONFIRMED. Nothing owed** (the district's own date for "today is different" waits for the lead's word, as named) |
| Restroom pass step 4, follow-up (the lead's order): no teacher's strip without a district on the sign-in, and readiness line 15 also requires `issueDistrictClaim`, read as the delta on `3a6d5282` | `ef68906c`, tree `eb17d892`, on `claude/lane-restroom-pass` | **Reproduced:** tree as claimed; no model name or co-author line. `f6782f50` and `7535669e` net to docs only (`3a6d5282..7535669e` touches only the design and the turning-on pages). **Read:** `startRestroomPassForTeacher` returns null when the sign-in carries no district: no strip, its chunk not fetched, nothing read and nothing kept, as the student's start. `districtReadiness.mjs` line 15 adds `DISTRICT_TENANCY.issueDistrictClaim` (a real tenancy switch, false as shipped) to what is missing; `restroomPassAvailable` is unchanged. The readiness assertion now expects a fuller list, which is stricter. The new assertions sit inside existing tests, so the suite's count is the same. **Run:** lint 0; `ledger:switches` 0; manifest identical to `764c3375a` (282); `restroomPass*`, `districtReadiness` and `firstLoad*` unit files 361/0; `npm run build` 0, first-load list identical to the spine's (446 entries, no difference), no pass chunk; **whole platform suite 21,637 tests, 21,634 passed, 0 failed, 3 skipped**. **Mutations (3, all red):** the early return removed; readiness not asking `issueDistrictClaim`; readiness accepting it when set false. **Not run:** the rules suite and the browser journeys (no rules or browser file changed since my 415/0, 328/328 and 580/580 on `3a6d5282`) | **CONFIRMED. Nothing owed** |
| Restroom pass step 4, the teacher's side (the strip and its dialogs, R-CLOSE by direct reads, the district compared on every pass collection a browser reads, the rules suite's records, the enforcement draft), 12 commits on spine `764c3375a` | `3a6d5282`, tree `064697c6`, on `claude/lane-restroom-pass` | **Reproduced:** tree as claimed; the head descends from `764c3375a`; no model name or co-author line; lockfiles as before. **Rules (`firestore.rules`, and the same in the draft):** every change only adds conditions (`callerDistrict() != ''` and the record's `district` equal to it; `resource == null` allowed for a class's settings and line), so the rules can refuse more and never allow more. The isolation table flips exactly 10 cells, each a district B sign-in on a district A pass record, from allowed to refused; no district A cell changes. List-query rows 44 and 45 already ask the district, so `asksByDistrict: false` is the measured truth; the root administrator is refused every shape on them, which is stricter. **Read:** the teacher's starter is behind `RESTROOM_PASS_TEACHER_MAY_ASK = false` in its own file (`DistrictConnectorBridges` keeps no state). R-CLOSE reads each other class once, only with a district, and keeps an empty result the hour, under a key apart from the student's. The student's start reads nothing without a district. The strip shows no name with Names off, and the tab shows counts only. **A note, already a precondition in the lane's turning-on page:** with these rules deployed, a sign-in with no district claim reads no pass record. Today no sign-in has one, so the claim check (`claimRequired`, step 2 of that page) must come before the release that lets browsers ask. **Run:** lint 0; `ledger:switches` 0; manifest identical to `764c3375a` (282); `restroomPass*`, `appShellSplit`, `firstLoad*`, `switchLedger`, teacher-table and `setDistrictRestroomPass` unit files 367/0; `npm run build` 0, my first-load list identical to the spine's (446 entries, no difference), no pass chunk; **`test:rules` 415/0**; browser `restroomPassTeacher.mjs` 328/328 and `restroomPassStudent.mjs` 580/580; **whole platform suite 21,637 tests, 21,634 passed, 0 failed, 3 skipped**. **Mutations, rules (7, all red, each in its own emulator run):** the district clause removed from requests, boards, class policies, student status and marks; the empty-claim check removed from boards; the same clause removed from the draft's requests block (the flag-off table goes red). **Mutations, code (12, all red):** the teacher's switch on; names with Names off (unit and browser, "no name in the line" at both sizes); the tab title carrying the summary; the closing keep dropped; a waiting request counted as out; the student's start without the district check; R-CLOSE reading without a district; closing on a waiting-only class; one storage key for teacher and student; a closing class's line shown; "off" not kept. **Not run:** emulator suites for functions (no function changed; the manifest is identical) | **CONFIRMED. Nothing owed** (T1 to T4 wait for the owner, outside this head) |
| NOCALC with the teacher-facing line (the owner's approved words under the assignment's calculator setting), read as one commit on `e66602c5` | `slice-patches/NOCALC-2-teacher-line.patch` on `claude/lane-challenge-solver-faults` (sha256 `a4a6e936…19eee4`, as claimed); commit `0e16155f`, tree `162043e3` | **Reproduced on `e66602c5`:** commit and tree as claimed. **My four checks:** (1) the words are exactly the owner's, "Not used for this class: Grade 6 and Grade 7 classes have no calculator, except students with a calculator accommodation.", pinned as a string. (2) It shows only while the rule is on and only when a chosen class's course is `grade6` or `grade7` (`courseHasNoCalculator`, the rule's own list). Class records store `course` (`classModel.mjs`), so the real dialog has it. (3) The control is unchanged: the `<select>`, its `onChange` and `ASSIGNMENT_CALCULATOR_SETTINGS.map` are pinned. (4) Only `LessonPreflightModal.jsx` and the helper mention it. **Run:** lint 0; `ledger:switches` 0; manifest identical to `main`; `courseCalculatorRule` and the pre-flight unit files 188/0; `npm run build` 0; `check:first-load` within its baseline and the same as `e66602c5` (690.5 KB / 194 files, 802.6 KB / 234 files); **whole platform suite 21,318 tests, 21,315 passed, 0 failed, 3 skipped**. **Mutations (6; 5 red):** the words changed; `every` for `some`; the switch check dropped; grade 8 added; the control disabled. **Green, a note:** the condition reading all the teacher's active classes instead of the chosen ones (the pin matches either of the two calls); its effect would be an empty paragraph, not a wrong line. **Not run:** a browser driver for the dialog (none exists; the line is held by the unit and source pins) | **CONFIRMED, NOCALC as a whole (`e66602c5` plus this commit, head `0e16155f`). Nothing owed** |
| Restroom pass: the district's own switch off, today's behaviour when passes stop with a student waiting, the starter keeping a switch-off refusal for the hour, and turning off always works with `--restore` (the lead's rulings), read as the delta `710c10a2..edfe8bc2` (6 commits beyond docs) | `edfe8bc2`, tree `a380c1a6`, on `claude/lane-restroom-pass` | **Reproduced:** commit and tree as claimed; no model name or co-author line. **Read:** `restroomPassStart.js` keeps `districtFeatureOff: 'restroomPass'` as off for the hour, and nothing else. `districtRecordWriter.mjs`: off is never refused and removes `settings.restroomPass` as before. The whole stored object goes into the receipt as `removedSettings`, and the plan's fingerprint covers it. `--on --restore <receipt>` writes the object back whole, only for the receipt's district and project, status `written` and kind, with no settings stored now, and still through `districtRecordProblems`. **The replaced test (item 5):** the removed assertion pinned the refusal of turning off with district-wide rules stored, which the lead's ruling B reversed. The new tests hold more: the exact object is kept in the receipt and comes back byte for byte (`JSON.stringify` equal; record and settings deepEqual to before), and the restore is refused in every listed case. This is not a loosening. **Run:** lint 0; `ledger:switches` 0; manifest identical to `8b604244` (282); `restroomPass*`, `setDistrictRestroomPass`, `districtRecord*` and `firstLoad*` unit files 354/0; `npm run build` 0, first-load list identical to the spine's (446 entries, no difference), no pass chunk; browser journey 580/580; **whole platform suite 21,622 tests, 21,619 passed, 0 failed, 3 skipped**. **Mutations (14 valid; 13 red):** fingerprint not covering what is removed; no `removedSettings`; restore over stored settings; the district, project or status check skipped; restore writing only the tool's two fields; restore without `--on`; the starter keeping any feature's refusal, keeping nothing, or keeping every failure; the nightly job skipping a district with the pass off; the job closing only today's passes. **Green:** a shallow copy instead of `structuredClone` of the removed object, which behaves the same because nothing changes the stored object afterwards. **Note:** after `--off` the only copy of a district's own pass rules is the receipt file on the operator's machine (mode 0600). Keeping it is the way back. **Not run:** emulator suites (no function or rules file changed; the script's tests use an in-memory store) | **CONFIRMED. Nothing owed** |
| Faults chain, final re-cut (all six commits on `main` `33782fbd`, with my two open changes: INEQSOLVED's `x < 10 - x` pins and FAULT3's Solver Race round in the browser) | `slice-patches/CHAIN-1..6` on `claude/lane-challenge-solver-faults` at `a7c8d228e`; INEQSOLVED sha256 `1f2b819c…ee2b1141`, FAULT3 `6a4ae178…d94184dd`, as claimed | **Reproduced on `33782fbd`:** trees FAULT1 `bcdcd908`, FAULT2 `246245a1`, INEQSOLVED `85299402`, FAULT3 `4a4e1a34`, FAULT4 `da153eb6`, FAULT5 `4b095d64`, each as claimed. The commit hashes depend on a committer date that a patch does not carry, and the lane's commits are on no branch I can fetch, so I reproduce trees, not commit hashes. **The delta against the trees I read:** apart from `main`'s own move (`AGENTS.md`, the Cloud Shell deploy page, `releaseDocsRoute.test.mjs`), no product file differs in any commit. INEQSOLVED adds four refusals to `solverRace.test.mjs` (`x < 10 - x`, `x < 5 + 0*x`, and an OR branch with x on both sides, each way round). FAULT3 adds a `?q=inequality` harness question taken from the real catalogue (`solverRace_linearInequality_positive_coefficient`, `3x <= 18`) and two journeys: not sent at the start nor at `(3x)/3 <= 18/3`, sent once at `x <= 18/3`; and Undo during the moment cancels the send. One sentence of notes changes. **Run on the tip (`4b095d64`):** lint 0; `ledger:switches` 0; manifest identical to `main`; the Solver Race, auto-submit and the two rewritten pin files 68/0; `liveChallengeAutoSubmit.mjs` 0 findings (the inequality sent as `x <= (18) / (3)`); **whole platform suite 21,327 tests, 21,324 passed, 0 failed, 3 skipped**. **Mutations:** the letters check dropped from `numeric` (green before) is now RED (2 tests). In the browser, two stay green for a reason, as notes: with the completeness check dropped the `(3x)/3` step is still not sent, because its verdict is not yet correct; and with the cancel on an edit removed Undo still sends nothing, because the send re-checks the answer when it fires. Each guard is held in the unit file (my earlier mutations, red). **Not run:** emulator suites again (no product file changed since my run of `challenge-finish` 656/0 and `live-challenge-launch` 10/0 on the earlier cut) | **CONFIRMED, the whole chain. Nothing owed:** FAULT1 and FAULT2 CONFIRMED; INEQSOLVED and FAULT3 now CONFIRMED (both changes made); FAULT4 and FAULT5 TAKE, unchanged |
| NOCALC re-cut (the rule only takes a calculator away; a student with no class is read from the legacy course on record; the switch-off row), on `main` `33782fbd` | `slice-patches/NOCALC.patch` on `claude/lane-challenge-solver-faults` (sha256 `ebafdbce…e1b984`, as claimed); commit `e66602c5`, tree `94bacbec` | **Reproduced on `33782fbd`:** commit and tree as claimed. `main` moved only in documents and one docs-route test (no lockfile). **The delta against `1af348ae`:** both resolvers now return none, with source `courseRule`, for a student the rule does not let through, and otherwise fall through to today's steps. A classless student is read from the course on record (`ruleCourseFor` no longer requires `classId`). The switch's row is in the switch-off document. Nothing else in the product changed. **My two probes, re-run:** an accommodated grade 6 student with an assessment context of `none` now gets none (`assessmentContext`), as grade 8 does. `tsia2` and `asvab` unconfirmed now give `accommodationPending` with `requiresHumanConfirmation` for grade 6, grade 8 and no course alike. **Owner's readings (the lead, 2026-12-18):** (1) the class's course: kept, as built; (2) a classless student: changed, as built; (3) computation items need the override: kept, as built. **Run:** lint 0; `ledger:switches` 0; manifest identical to `main`; `npm run build` 0; `check:first-load` within its baseline (690.5 KB / 194 files, 802.6 KB / 234 files); calculator, exam-policy, secure-exam, roster and `switchLedger` unit files 374/0; **whole platform suite 21,317 tests, 21,314 passed, 0 failed, 3 skipped**. **Mutations (5, all red):** `resolveCalculatorPolicy` giving the calculator back; the same in `resolveExamCalculatorPolicy`; the class-only reading restored; the switch row removed; the gate loosened to the accommodation alone. My 12 mutations on the first cut stand for the code that did not change. **Not run:** browser drivers (there is none for the rule); emulators (no server code) | **CONFIRMED as it stands. Owed: the teacher-facing line the owner approved on 2026-12-18 ("Not used for this class: Grade 6 and Grade 7 classes have no calculator, except students with a calculator accommodation." under the assignment's calculator setting, for a grade 6 or 7 class). This head does not carry it, so this is NOT "nothing owed". I will read the line as a delta when the lane names that head** |
| Restroom pass step 3, final: my teacher-given pin, the lead's browser pin, and the merge of the spine `8b6042449` (which holds `main` `f27e5a596`), read as the delta on `c765fe41` | `710c10a2`, tree `0d93a6b0`, on `claude/lane-restroom-pass` | **Reproduced:** commit and tree as claimed. `git show --remerge-diff` on the merge is empty: no conflicts and no hand edits. The lane-side delta is tests only (11 lines): step 2 now gives a pass with "Give a pass" and expects `emergency: false`, and the browser gains a `givenOut` scenario that must show S10 and never "has been told". **Run:** lint 0; `ledger:switches` 0; manifest identical to `8b604244` (282); `restroomPass*`, `firstLoad*` and `switchLedger` unit files 329/0; both builds 0, and my first-load list of the head is identical to the spine's (446 entries, no difference); no pass chunk; browser journey 580/580 at both sizes (givenOut S10, not Emergency). **Mutation:** `kind !== "regular"` for `=== "emergency"`, green at `c765fe41`, is now RED. **Whole platform suite: 21,612 tests, 21,609 passed, 0 failed, 3 skipped** (added after the push) | **CONFIRMED** |
| NOCALC (no calculator for a Grade 6 or Grade 7 class unless the student has a calculator accommodation; ships ON), on `main` | `slice-patches/NOCALC.patch` on `claude/lane-challenge-solver-faults` (sha256 `5125f029…0aca0bd1`, as claimed); commit `1af348ae`, tree `8d48fcca` | **Reproduced on `f27e5a596`:** commit and tree as claimed. **The owner's conditions:** it ships ON (`COURSE_CALCULATOR_RULE = true`, folded by `vite.config.js`); both switch states are tested; off means the rule does not run (not byte-identical, which the lead accepted); there is no teacher-facing line (no teacher file changed). **Read:** one step at the top of `resolveCalculatorPolicy` and of `resolveExamCalculatorPolicy`. The course comes from the student's own class (`rosterMembership` → `resolveStudentCourseContext`), and `grade6` and `grade7` are the real course ids. Every screen that resolves a calculator passes the course (assignments, My Math Path, secure tests and their corrections, STAAR through `QuestionEngine`), and they all render inside the student shell that provides it. **Run:** lint 0; `ledger:switches` 0; manifest identical to `main` (268); the calculator, exam-policy and secure-exam unit files 353/0; `npm run build` 0, with the rule in the built files; `check:first-load` within its baseline (690.5 KB / 194 files and 802.6 KB / 234 files). **Whole platform suite: 21,310 tests, 21,306 passed, 1 FAILED, 3 skipped.** The failure is `switchLedger.test.mjs` "every switch the code ships has a row in the ledger": `COURSE_CALCULATOR_RULE` has no row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`. That file is 13/1 here and 14/0 on `main` plus DEADFN. **Mutations (12, all red):** the switch off; grade 7 dropped; grade 8 added; a computation item passing without the override; either rule block removed; the exam rule ignoring the accommodation, and the same for the calculator rule; no class check; an empty fluency list; My Math Path not passing the course; the shell passing null. **My probes (the rule set to true):** (a) `resolveCalculatorPolicy` with an assessment context of `none` and no override gives an accommodated grade 8 student none, but an accommodated grade 6 or 7 student a scientific calculator. (b) `resolveExamCalculatorPolicy` on a no-calculator simulation (`tsia2`, `asvab`) without a proctor's confirmation gives an accommodated grade 8 or classless student `accommodationPending`, but an accommodated grade 6 or 7 student the calculator at once. **Not run:** browser drivers (no browser proof of the rule exists; the shell's provider is held by source pins); emulators (no server code) | **TAKE WITH CHANGES:** (1) the whole platform suite is red: add `COURSE_CALCULATOR_RULE`'s row to the switch-off document; (2) the rule must only take a calculator away: with an accommodation, fall through to today's steps instead of returning early, and test (a) and (b). Questions for the lead about the owner's words: the rule follows the class's course, not the student's grade; a student with no class gets no rule; a computation item also needs `calculator-override-computation` |
| Restroom pass step 3, follow-up: my three open points and the lead's Emergency-after-reload ruling, read as the delta `23ad973f..c765fe41` (4 commits) | `c765fe41`, tree `c8f1faff`, on `claude/lane-restroom-pass` | **Reproduced:** commit and tree as claimed; no model name or co-author line. **(1) CI:** a new job `restroom-pass-student` in `student-runtime-browser-gates.yml` (the YAML parses) runs the journey on plain Vite, and `ci.yml` calls that workflow for its area; the area gains `tests/browser/restroomPass*` and the accessibility audit, and already held `src/**`. **(2) M6 and M9:** a node test of `startRestroomPass` (it now loads the real client lazily unless one is given) asks once, not again at +59:59.999, and again at +1 h; a failed ask keeps nothing; blocked storage asks every time. Escape is held by a source pin and by three browser checks. **(3) The count:** the heading is pinned to exactly the title, and the browser finds no digit outside the rows. **The ruling:** `studentState` adds `emergency` (the record's `kind === "emergency"`) only when the student has an open pass; the ticket's keys are unchanged; the model shows S17 from it. I checked that a stale `emergency: true` cannot reach a later regular pass: every way a pass ends refreshes the answer first. **Run:** lint 0; `ledger:switches` 0; manifest identical to `23ad973f`; `restroomPass*`, `firstLoad*` and `ci*` unit files 382/0; `npm run build` 0, first-load list identical to `67263ea2` (446), no pass chunk; `test:callable-isolation:emulator` 5/0; browser journey 550/550 at both sizes. **Mutations (13; 12 red):** off not kept; kept 30 min; kept after a failed ask; Escape closes (unit); the model ignoring the answer (unit and browser, 3 FAILs); a count in the heading; the CI job's run step removed; the area dropped; the store field removed; the field on every answer. **Green:** `kind !== "regular"` for `=== "emergency"` (a teacher-given pass would read as Emergency after a reload; no test has one). **Notes:** Escape with `closeOnEscape` flipped stays green in the browser, because the timer gives the dialog nothing to close with, so the unit pin is what holds the prop. A change to `functions/lib/restroomPassStore.js` alone does not start this browser job, but the job uses a stand-in server. **Not run:** the whole platform suite on this head (the lane reports 21,582, 0 failed; my last run, on `b403e68bb`, was 21,578, 0 failed) | **TAKE** (all three points and the ruling are met; a teacher-given case in the step 2 test would pin the one green mutation, a note) |
| DEADFN (`functionsCommon.js`: remove the dead first declaration of `requireClassTeacher`), on `main` | `slice-patches/DEADFN.patch` on `claude/lane-challenge-solver-faults` (sha256 `ec1bf891…139fb869`, as claimed); commit `5a6a0e8e`, tree `5011ea8d` | **Reproduced on `f27e5a596`:** tree `5011ea8d`, as claimed. The commit hash I get (`eccbbe3a`) differs only because a patch does not carry the committer date. **Read:** two top-level `async function requireClassTeacher` in one module; the later one is the one that ran. The surviving body is byte-identical to the body that was live on `main` (same sha1 of its text), so removing the first changes no behaviour. **Run:** lint 0; `ledger:switches` 0; manifest identical to `main` (268); the new test with the `mathPath*` and `grading*` unit files 26/0. **Mutations (3, all red):** the first declaration put back (the duplicate scan); the live refusal's wording changed; a second `requireTeacher` added. **Not run:** the whole platform suite and the emulators (one dead function removed and one test added; the manifest is identical) | **TAKE** |
| Faults chain re-cut of commits 4–6 (FAULT3, FAULT4 and FAULT5 re-cut because two old source pins on the Submit button's expression were rewritten inside FAULT3); commits 1–3 unchanged | `slice-patches/CHAIN-4..6` on `claude/lane-challenge-solver-faults` at `d559c7ef5`; sha256 `97095987…7474db`, `12cc03f8…be70f`, `1686d748…a27584`, as claimed; CHAIN-1..3 byte-identical to the patches I read before | **Reproduced on `d585b14b`:** commit 4 `81595771` and tree `2e8ef7c2`, as claimed. Trees of 5 (`45711b33`) and 6 (`1ffd5242`) are as claimed. Their commit hashes (`56c726e1`, `31805212`) I cannot rebuild, because a patch does not carry the committer date and those two commits are not on any branch I can fetch. The content is identical either way. **The delta against the cut I read:** each of the three trees differs from its earlier one by the same three files, and only those: `followThroughParts.test.mjs` and `typedEntryScreens.test.mjs` (the regex on `const submitDisabled = !answerState.isComplete \|\| followThroughLoading \|\|` now requires the button to call `submitIsBlocked({ isComplete: answerState.isComplete, followThroughLoading, …` and asserts the predicate refuses an incomplete answer and a still-loading one), and one sentence in the ledger notes. No product file changed. The rewrite is no looser than the pins it replaces. **Run on the new tip:** the two rewritten files with `liveChallengeAutoSubmit.test.mjs` 30/0. **Mutations (2, both red):** `followThroughLoading` dropped from the predicate (2 tests red, the rewritten follow-through pin among them); the completeness check dropped (4 red, both rewritten pins among them). **Not run:** the whole platform suite (the lane reports 21,322, 0 failed, on this tip); the browser drivers again (no file they load changed) | **CONFIRMED as a re-cut** (the content is as I read it, plus the two rewritten pins). My verdicts stand: FAULT4 and FAULT5 TAKE. INEQSOLVED and FAULT3 stay TAKE WITH CHANGES, because this re-cut does not touch either open change (the `x < 10 - x` test; a Solver Race round in the browser) |
| Restroom pass step 3, whole (items 1–3 as at `b403e68bb`, plus item 4: the student's own passes this year, N10), read as the delta `b403e68bb..23ad973f` (3 commits) | `23ad973f`, tree `0a00e28f`, on `claude/lane-restroom-pass` | **Reproduced:** commit and tree as claimed; descends from `b403e68bb`; no model name or co-author line. **Read:** a "My passes this year" button; the list is its own lazy chunk and asks `listMyRestroomPasses` (step 2's function 5) once, only when opened; it shows date, period, time out and pass or emergency. I checked it against the server's real answer (`restroomPassStore.myPasses`: `dateKey`, `period`, `approvedAt`, `backClaimedAt ?? clearedAt`, rounded minutes, `kind === "emergency"`): the fields match. Nothing changed under `functions/`, and no rules or index file changed. **Run:** lint 0; `ledger:switches` 0; manifest identical to `b403e68bb`; `restroomPass*` and `firstLoad*` unit files 310/0; `npm run build` 0, and my first-load list is identical to `67263ea2`'s and to `b403e68bb`'s (446 entries); no pass chunk is emitted; browser journey `restroomPassStudent.mjs` 520/520 checks at both sizes. **Mutations (8; 7 red):** open by default (unit and browser); emergency and pass swapped (unit); a failed load shown as an empty year (browser); asking on every render (browser, "asked once"); the order reversed (unit); an open pass shown as "Under 1 minute" (unit); the wrong function (unit; the browser stubs the client). **Green:** a count added to the heading ("My passes this school year (4)"); both checks look for words like "count" and not for a number. **Notes:** a class whose period is stored as a bare "3" shows "3" under the Period heading; the harness gives `start` and `end` as text, where the callable sends timestamps, and the list reads `end` only as present or absent, so this is harmless. **Not run:** the whole platform suite on this head (my run on `b403e68bb` was 21,578, 0 failed; this delta adds 2 unit tests, both run above); emulator suites (no functions, rules or index file changed) | **TAKE WITH CHANGES:** (1) and (2) from the `b403e68bb` row are still open: the browser journey is in no CI workflow, and nothing goes red on M6 or M9; (3) a check that the list shows no number outside its rows (for example, the heading is exactly the title), so that a count goes red |
| FAULT5 (Systems Rush: "Can't Be Determined" only for lines that meet off the graph), chain commit 6 | `slice-patches/CHAIN-6-FAULT5.patch` (sha256 `bad9d667…340ad8d`); commit `2653483b`, tree `c4e9957c` | **Reproduced:** Base `main` `f27e5a596`, on FAULT1 `d7930709`; patches from `claude/lane-challenge-solver-faults` at `dfe58f000`, all five sha256 as claimed; commit and tree as claimed. **Read:** the between-grid-lines variant is gone; `pastEdge` now from Easy; the fallback (y = 2x − 12, y = x − 2, meeting at (10, 8)) is off the six-square fallback window and is flagged `pastEdge`; the settings check refuses a question that no chosen kind can ask; `SYSTEMS_GENERATOR_VERSION` is 2. My own probe: 400 seeds per tier deal 0 fallbacks, with 328, 388 and 397 distinct systems at Easy, Standard and Challenge. **Run on the chain tip** (`2653483b`, tree `c4e9957c`): lint 0 (the only warnings in changed files are on lines this chain did not touch); `ledger:switches` 0; manifest identical to `main` (268); the changed and neighbouring unit files (solverRace*, liveChallenge*, stepSolverClickIsNotDrag, systems*, stepByStep*) 1,201/0; `test:challenge-finish` (all integration files, the changed `systemsRush` and the Solver Race files among them) 656/0; `test:live-challenge-launch:emulator` 10/0; the browser driver `systemsRushScreens.mjs` (changed here) all passed. **Mutations (8, all red):** the refusal removed; the version set back to 1; `pastEdge` back to Challenge only; the old in-view fallback; the fallback not flagged past the edge; refusal on `some` instead of `every`; the refusal table emptied; past-the-edge offered to intercept questions. Dead names left behind (`BETWEEN_HALF_SPANS`, `betweenInset`) are a note only. **Not run:** whole platform suite (the lane runs it on the tip) | **TAKE** |
| FAULT4 (step solver: a click without a drag is not a wrong answer), chain commit 5 | `slice-patches/CHAIN-5-FAULT4.patch` (sha256 `5d1d4840…e41de95`); commit `8b7ed5be`, tree `0bc7fc7f` | **Reproduced:** commit and tree as claimed. **Read:** a press is a drag only after it has travelled 6 px (latched); the early return in `endPointerDrag` comes after every clean-up; the tap-to-place message is the only one. **Browser:** `stepSolverClickNotDrag.mjs` at the tip: 0 findings; the click reads "Divide by 3 on both sides is ready. Click or tap beneath the side…"; a drag still shakes. **Mutations:** the travel check removed: RED in the browser (a click shakes, a 3 px wobble shakes); threshold 2 px: RED (the wobble); threshold 80 px: GREEN in the browser but RED in the unit file (2 tests), so it is held. A note: the driver's "60 px drag" actually moves to (40, 40) on the page, far more than 60 px, so the browser holds only the low side of the threshold; the unit file holds the high side. **Run on the chain tip** (`2653483b`, tree `c4e9957c`): lint 0 (the only warnings in changed files are on lines this chain did not touch); `ledger:switches` 0; manifest identical to `main` (268); the changed and neighbouring unit files (solverRace*, liveChallenge*, stepSolverClickIsNotDrag, systems*, stepByStep*) 1,201/0; `test:challenge-finish` (all integration files, the changed `systemsRush` and the Solver Race files among them) 656/0; `test:live-challenge-launch:emulator` 10/0. **Not run:** I did not re-run the driver on `main` to see it go red there; my travel-check mutation stands in for that | **TAKE** |
| FAULT3 (Live Challenge step algebra submits by itself once the variable is isolated), chain commit 4, held to the lead's four rulings | `slice-patches/CHAIN-4-FAULT3.patch` (sha256 `c9889160…8999ffa`); commit `334a8653`, tree `71a08497` | **Reproduced:** commit and tree as claimed. **Rulings:** (1) an allowlist `AUTO_SUBMIT_TOOLS = ['stepAlgebra']` and `isCorrect === true`: met. (2) One predicate, `submitIsBlocked`, for the button's `submitDisabled` and for the effect: met. (The Enter-key path keeps its own older copy without `pausedByAnotherTab`, but `handleSubmit` refuses a paused tab itself; this is a note.) (3) It comes after INEQSOLVED, and a test holds that `2*x > 8` is not sent: met. (4) A browser proof on a Solver Race round: only partly met (see change 1). **Browser:** `liveChallengeAutoSubmit.mjs` at the tip: 0 findings; the note shows, then one send 472 ms later. **Mutations, unit (13; 12 red):** on by default; the key not remembered; the verdict check removed; the tool list removed; `graphing` added to the list; `&& serverGraded` removed; `pausedByAnotherTab` dropped from the effect; `contextScaffoldRequired` dropped from the predicate; the button given its own expression again; the send through `handleSubmit`; Live Challenge no longer asking; the timer not cancelled on an edit: all RED. GREEN: `Boolean(isCorrect)` for `=== true` (the same for every boolean). **Mutations, browser (5; 2 red):** no delay RED; no note RED. Green in the browser but red in the unit file: on by default (the harness always passes the prop); the key not remembered (a failed send is not sent again even without the guard, so the failed-send journey does not prove the guard); no verdict check (a solved step-algebra equation is always correct). **Run on the chain tip** (`2653483b`, tree `c4e9957c`): lint 0 (the only warnings in changed files are on lines this chain did not touch); `ledger:switches` 0; manifest identical to `main` (268); the changed and neighbouring unit files (solverRace*, liveChallenge*, stepSolverClickIsNotDrag, systems*, stepByStep*) 1,201/0; `test:challenge-finish` (all integration files, the changed `systemsRush` and the Solver Race files among them) 656/0; `test:live-challenge-launch:emulator` 10/0 | **TAKE WITH CHANGES:** (1) the browser harness mounts a plain `x + 6 = 21` step-algebra question, not a Solver Race item, and has no inequality. The lead's ruling 4 asks for a Solver Race round: drive one Solver Race catalog equation and one linear inequality, where `2*x > 8` is not sent and `x > 4` is |
| INEQSOLVED (Solver Race: an inequality answer counts only when the variable is isolated), chain commit 3 | `slice-patches/CHAIN-3-INEQSOLVED.patch` (sha256 `205676bd…1776f`); commit `d585b14b`, tree `e1708528` | **Reproduced:** commit and tree as claimed. **Read:** only `gradeSolverRaceRelation` changes (a linear answer, and every branch of an absolute-value answer, must have the variable alone with only numbers opposite). **The two rewritten pins are stricter, not looser:** the "established full answer" pin now wants `isCorrect` false and progress credit; the `or_closed` pin moves from 1 to .5, and a new assertion keeps its old intent (a wrong direction scores 0). **My own probes, before and after:** `x < 10 - x`, `x < 5 + 0*x` and `x < -4 - 0*x OR x > 2` were accepted before and are refused now, as the rule wants, but no test holds that. `x ≤ 5`, `x < \frac{10}{2}`, `(x) < 5` and `X < 5` were accepted before and are refused now, but the workspace sends ASCII text built by `relationStateToText` with the question's own letter, so a real student cannot send them (a note). **Mutations (8; 5 red):** isolation removed from linear RED; the branch check removed RED; the variable on the right refused RED; `some` for `every` on the branches RED; compound answers refused RED. GREEN: numbers-only opposite dropped (then `x < 10 - x` and `x < -4 - 0*x OR x > 2` would count); the same on the left side; the middle of a compound not checked (harmless: `sameLinearInequality` already refuses `-4 < 2*x <= 8`). **Run on the chain tip** (`2653483b`, tree `c4e9957c`): lint 0 (the only warnings in changed files are on lines this chain did not touch); `ledger:switches` 0; manifest identical to `main` (268); the changed and neighbouring unit files (solverRace*, liveChallenge*, stepSolverClickIsNotDrag, systems*, stepByStep*) 1,201/0; `test:challenge-finish` (all integration files, the changed `systemsRush` and the Solver Race files among them) 656/0; `test:live-challenge-launch:emulator` 10/0 | **TAKE WITH CHANGES:** (1) a test that `x < 10 - x` (the variable on both sides; a student reaches it by subtracting x from `2x < 10`) and one OR branch with the variable on both sides are refused. This commit is what makes them refused (they were accepted before it), and no test holds that (my mutation stays green) |
| FAULT2 (Solver Race: never the same equation twice in a row), chain commit 2, a delta check of the first audit's three changes | `slice-patches/CHAIN-2-FAULT2.patch` (sha256 `c0abff51…c6284aff80`); commit `093ada4d`, tree `a7e87f5a` | **Reproduced:** Base `main` `f27e5a596`, on FAULT1 `d7930709`; patches from `claude/lane-challenge-solver-faults` at `dfe58f000`, all five sha256 as claimed; commit and tree as claimed; no model name in the commit. **The three changes:** (1) the swap test's behaviour half now fails on the old last resort: my `return first` is RED (2 tests, not the 3 the lane said); (2) `previous` is pinned in the mixed branch: removing it is RED (the source pin, with 40 mixed races checked new, and a reason why no behaviour case can reach the last resort, which I accept); (3) the swap passes `[before, after, current]`: removing `current` is RED. The swap's source pin was loosened only at its tail (`usedKeys,` need no longer be last); its behaviour is now held by the new test. **Mutations (9, all red):** the three above; `before` removed from the swap; the focused branch not keeping `previous`; `previous` not flattened; only reseeds kept as candidates; the last tried taken instead of the first non-neighbour; the swap passing `current` alone. **Run on the chain tip** (`2653483b`, tree `c4e9957c`): lint 0 (the only warnings in changed files are on lines this chain did not touch); `ledger:switches` 0; manifest identical to `main` (268); the changed and neighbouring unit files (solverRace*, liveChallenge*, stepSolverClickIsNotDrag, systems*, stepByStep*) 1,201/0; `test:challenge-finish` (all integration files, the changed `systemsRush` and the Solver Race files among them) 656/0; `test:live-challenge-launch:emulator` 10/0 | **CONFIRMED** |
| Restroom pass step 3 (the student's card and timer, behind `RESTROOM_PASS_MAY_ASK = false` in `WorkAtAGlance.jsx`) | `b403e68bb`, tree `056c1a44`, as claimed | **Reproduced:** commit and tree as claimed; `git show --remerge-diff` empty (no hand resolution); manifest identical to its base (282). **Read:** the switch is an inline `false` and the pass code loads by `import()` inside the branch only, so no pass chunk is emitted and the first load is identical to `67263ea2` (446 entries; my own manifest compare); `WorkAtAGlance` grows 231 bytes. **Run:** lint 0; `ledger:switches` 0; the changed unit files 444/0; the browser journey `tests/browser/restroomPassStudent.mjs` 400/400 checks; **whole platform suite 21,578 tests, 21,575 passed, 0 failed, 3 skipped**. **Mutations (11):** red M1, M2, M3, M7, M8, M11 in the unit files, and M4, M5, M10 in the browser journey. **Green (2):** M6, the "off" answer kept for an hour instead of not kept; M9, Escape no longer closes the timer. **Notes, not blocks:** S18 and S27 cannot be reached from this screen; the emergency flag is lost on a reload. **Not run:** emulator suites (no rules or functions file changed) | **TAKE WITH CHANGES:** (1) put `tests/browser/restroomPassStudent.mjs` in a CI workflow (today it is in none, so its 400 checks guard nothing after merge); (2) a test that goes red on M6 and one that goes red on M9 |
| FAULT1, final cut (Solver Race: a correct solve counts with its arithmetic left unsimplified), chain commit 1, for `main`; a delta confirmation of the first audit's CONFIRMED at `1fefeda3d` | `slice-patches/CHAIN-1-FAULT1.patch` at `74e24c02` on `claude/lane-challenge-solver-faults` (sha256 `28242127…5ce248e3817`, as claimed); base `main` `f27e5a596` | **Reproduced:** `git am` gives commit `d7930709` and tree `f587f4c1`, both as claimed; no model name; lockfiles as on `92258ee18`. **The delta against the cut the first audit confirmed** (`slice-patches/FAULT1.patch` at `293b7ed7f`): the product file `functions/shared/solverRaceEquivalence.mjs` and its ledger record change exactly the same lines (their diffs hash equal); the notes are now one shared file (`notes/challenge-solver-faults.md`); the test gains exactly the precision pin asked for: `x = (20-4.988)/3` (5.004) and `x = (20-4.997)/3` (5.001) refused for 5, and `x = (20-5)/3.0` accepted as a control. The re-base is clean (`f27e5a596` carries #812 to #814, none in this file). **Run:** lint 0; `ledger:switches` 0 (1 hunk, boxed); manifest identical to `main` (268); `solverRace*` and `liveChallenge*` unit files 899/0; `test:challenge-finish` (all `tests/integration/*.test.mjs`, the two Solver Race files among them) 656/0; `test:live-challenge-launch:emulator` 10/0; `test:callable-isolation:emulator` 5/0 (added after the push). **Mutations (7; 6 red):** the value kept to 2 figures (the first audit's one green), now RED; 3 figures RED; rounded to a whole number RED; no fold RED; literal equations folded RED; a division by zero read as zero RED. Green: 4 figures, because both pinned near misses already differ from 5 at 4 figures; a miss finer than that (5.0001) is not pinned. A note, not a block. **Not run:** the whole platform suite (the lane runs it on the chain's tip, as the lead ordered), browser drivers (no browser file changed) | **CONFIRMED** |
| Restroom pass step 2, re-cut for my five changes, for CONFIRM | `676c6eaf` (tree `3b05ba3e`, two commits on `38e6267c`), then `c6354a44` (tree `2e2aee8a`, four commits on `676c6eaf`) on `claude/lane-restroom-pass` | **Trees reproduced; no model name.** **The five changes, each read and each held by a mutation of mine that turns red:** (1) the ticket rule checks `callerDistrict()` against the ticket's district in `firestore.rules` and the draft; the matrix's district B ticket cells became refused, nothing else changed (the rule put back to `ownsStudent` alone: RED). (2) The operator script refuses a district of the program's own list before anything opens (`restroomPassDistrictProblem`), and the design's pilot step is corrected (the refusal removed: RED). (3) `classPasses` names students through `resolveStudentIdentity`, and the test's roster rows are in `realShapes.rosterRow`'s shape (the old field read put back: RED). (4) The merge's two pass queries name the retired roster record's district, with an emulator case for the same typed id in another district (the district dropped from one: RED). (5) Tests for S04 (closing callables pass with the switch off), S11 (a new teacher does not see the previous teacher's passes), S03 (the strict stamper on its own) and, at `c6354a44`, X1 (a failing setting makes the pass unavailable): each mutation RED. X1's test found a real defect, fixed at `c6354a44`: saving a class's settings threw `internal` under a failing setting, because the policy was checked before availability; it is now checked after, inside the transaction (removing that check: RED; the district check beside it: RED). **Run:** on `676c6eaf`: lint 0, `ledger:switches` 0, manifest against the spine `36e4e2940` 272 → 282 (the ten), `test:rules` 413/0, account-merge 7/0, student-deletion 50/0, break rehearsal 31/0. On `c6354a44` (the delta is the store and one test file; no rules, seed or merge change): lint 0, `ledger:switches` 0, manifest identical to `676c6eaf`, the pass's unit files 85/0, `npm run test:platform` whole 21,509 tests, 21,506 passed, 0 failed, 3 skipped. **Not run on these two:** the other emulator suites (unchanged code since `38e6267c`, where all passed), the builds and first load (no browser file changed since `38e6267c`), `build:firebase`, `tests/tools` | **CONFIRMED** for `c6354a44` |
| Restroom pass, build step 2 (records, functions 1 to 10, rules, indexes, deletion and merge, operator script), with step 1's changes and a spine merge | Read at `69d80ca9` (tree `d25e8285`, one commit on step 1's `2922726a`); verdict on the lane's named head `38e6267c` (tree `0df05435`) = `69d80ca9` + merge `fcea9290` of the spine at `36e4e2940` (the integration I state, on the spine) + `7fef7aa4`, `38e6267c` | **Trees reproduced; no model name; lockfiles unchanged.** The spine merge has no hand resolution (`--remerge-diff` empty); the spine has since moved 11 commits, none in `functions/`, `src/` or the rules. **(1) Functions:** manifest against the spine `36e4e2940`: 272 → 282, exactly the ten approved names (1 to 10), none removed or changed. **(2) The three not behind the switch** (leave the line, "I'm back", the nightly job) are safe with the switch off and no record: the first two find the request by its random id and the token's student, refuse "not open" and write nothing; every query of the nightly job names the district and finds nothing. It runs with the default district list, which on the spine is now every active, valid record once `knownDistrictsFromRecords` is on (`currentDistrictOnly`), the design's intent (8.2, F4). **(3) `planRestroomPassChange` / `applyRestroomPassChange`:** within design 6.4 ("writes through the existing district record writer", which could not change a live record): the four fields only, by path, re-planned and fingerprint-checked inside the transaction, a receipt; a script helper, not a server function. **But see A.** **(4) The ticket rule** departs from design 10: `firestore.rules` has `ownsStudent` alone, and `restroomPassRules.test.mjs` pins that a student of ANOTHER district with the same typed id reads the ticket (`studentAOtherDistrict` succeeds), the case the design's district check (the audit's note 1) "even before the general district enforcement" exists to stop. The pass needs `claimRequired`, so every caller with a ticket carries a district claim. **(5) Eight indexes:** the design's six, plus status `(district, updatedAt)` and shares `(district, grantedAt)` for the nightly job's retention deletes (8.2). Every range query has its index. **(6) The break rehearsal** stops seeding pass records into its production-like fall state (none can exist there yet); the deletion suites still seed them. Not loosened. **(7) The three bugs:** written in no pushed file; not confirmed. **(8) Slice R** (`R.patch` on the roles lane) applied to `69d80ca9` (3-way): `firestore.rules` and the draft merge cleanly; conflicts only in generated files (both isolation-matrix expectations, the sorted permissions page) and one spine-versus-`main` test line (decision 74); whichever lands second regenerates them. **(9) First load:** `npm run build` on the spine `36e4e2940` and on `38e6267c`: the first-load lists (446 entries) and the file set are identical, and every first-load file is byte-identical with hashes blanked. One later chunk differs, `districtProfile` 11,072 → 11,455 bytes (+383), the profile's own entries; only that chunk names the pass. **(10) Step 1's changes:** at `69d80ca9` absent (A24, A25 and A8 green); at `38e6267c` made: A24, A8 and the new A25b (floors over all passes) red; the 7.4 oracle (`restroomPassCountsOracle.test.mjs`) and differencing tests turn all six of my counting mutations red; A25 (the 10-pass floor alone) is an equivalent mutant, as the lane shows (ten students counted over the timed passes means ten timed passes); the setting's check is out of the browser; `SERVER_ASKED_SWITCHES` moved to a test helper; the `periodWindow` nit fixed. **Findings, new in step 2:** **A. The operator script is inert for the current district.** `districtProfileOf`: "a district in the checked-in list keeps the list's profile"; the switch, `schoolsOn` and `keepRecords` are read from `districtProfileData.mjs` for it. So `set-district-restroom-pass.mjs` writes the record, reports "written", and the pass stays off; the design's pilot step 3 ("the switch on for one district, with the operator script") cannot work for the first district without a code change (a release). **B. Bug: `listClassRestroomPasses` returns every name empty.** It reads the roster's `studentName` or `name`; real roster records hold `firstName`, `lastName`, `displayName` (`createStudentAccount`; `studentIdentity.mjs`). The test seeds an invented `grades/S1 { studentName: 'Ada' }`. **C. The merge** (`readRestroomPassForMerge`) reads the retired account's open passes and marks by `studentId` alone; design 8.3 says the pass's code never queries by student alone (colliding typed ids across districts: another district's pass blocks a merge, or its mark is copied). **Run on `38e6267c`** (own worktrees, real installs): lint 0; `ledger:switches` 0; manifest as above; `test:rules` 413/0; student-deletion 50/0; student-purge 29/0; account-merge 6/0; callable-isolation 5/0; callable-boundaries 73/0; two-district rehearsal 28/0; break rehearsal 31/0; record-district 14/0; district-readiness 9/0; district-records 6/0; both builds above 0; first-load budget 0; `npm run test:platform` whole: stopped at 7,841 passed, 0 failed, when the re-cut `676c6eaf` arrived; the whole suite was run on that head instead (row above). **Mutations (my own, 38 across the two heads; on `38e6267c` unless said):** RED: availability dropped, the three districts unchecked, a class always on, no window, a marked student counted, the nightly deletes across districts, a mark deleted by the calendar, `myPasses` without the district, a policy saved for another district, Give a pass always counted, a closing action that sets, a fifth field written, no fingerprint check in the transaction (all at `69d80ca9`); the merge's open-pass block, the mark copy, the deletion list, the ticket rule opened, closed requests readable; A24, A25b, A8 and six counting mutations. GREEN: (S04) "leave the line" put behind the switch at the callable: no test holds, at the callable, that the closing actions work with the switch off, a test the design lists; (S11) a teacher seeing passes taken under a previous teacher: the owner's "a teacher shouldn't see what happened in another teacher's class" is untested; (S03) the strict stamper's own refusal removed (availability always fires first); (X1) a setting that fails its full check leaves the pass available: the new path is untested; (A25) equivalent, as above. **Notes:** the nightly job throws for a district whose setting fails the full check (`restroomPassSettings`); records cannot hold one, and the program's list is covered by its record tests. **Not run:** `build:firebase`, `tests/tools`, any browser suite | **TAKE WITH CHANGES.** (1) The ticket's district check in `firestore.rules`, as design 10 says, or the departure brought to the owner by name; the test that pins the other district's read changes with it. (2) The operator script refuses, or says plainly, for a district in the program's own list; and the owner is told the first district's pilot needs a code change and a release (the pilot order in design 12 says otherwise). (3) Fix B, with the roster seeded in its real shape (`realShapes.mjs` or the shared name helper). (4) Name the district in the merge's two queries. (5) Tests that turn S04, S11, S03 and X1 red |
| Slice CSA, final cut on `main` `ab041bd72` (base moved only) | `slice-patches/CSA.patch` at `826e975b3` (sha256 `b6e962cc…09eff9f9b560`, as claimed); commit `86d0c68ca` | `git am` on `ab041bd72` gives tree `4f6f62fb`, as claimed. All six files are the same blobs as in the cut confirmed below (`09b0a86e`); `main`'s move (#808) touches none of them. Lint 0; `ledger:switches` 0; `createStudentAccountLock.test.mjs` 4/0. Nothing else was run on this cut | **CONFIRMED** (the verdict below stands) |
| Slice CSA re-cut, on `main` `bf0c797f7`, for CONFIRM | `slice-patches/CSA.patch` at `bc92c238c` on `claude/lane-pasted-list-rostering` (sha256 `dfe845a8…6c09992d8`, as claimed); commit `a91552c14` | **Tree.** `git am` on `bf0c797f7` gives `09b0a86e`, as claimed; no model name. **Against the cut I read** (`59984be81`): `functions/accountsFunctions.js`, the harness, the race test and the ledger record change exactly the same lines (their diffs hash equal). Added: the notes and the status section, now naming `linkGoogleAccount` and `studentSignIn` (`resolveCanonicalStudentId`) as the other writers of the key, each set-with-merge after proving the student and neither taking the lock, and the pre-existing case of a key with no roster record, with the two ways it can arise. Also added, and not mentioned in the lane's message (it came with the intermediate cut `611998d8`): `tests/platform/createStudentAccountLock.test.mjs`, three behavioural tests on the harness (an existing key or a key-less roster record refused with nothing written; a call that loses the race writes none of its three documents and sends no invite; a winner writes the three in one commit) and one anchored source pin (the key is only created, after the refusal). `main` moved beneath (`62d65bd54` → `bf0c797f7`) only in browser tests and one platform test, none of CSA's files. **Run:** lint 0; `ledger:switches` 0 ((d) 3, (c) 3); manifest identical (268); the 29 unit files using the function or the harness, 290/0. **Mutations:** the harness's `create` treated as a set, green on the first cut, is now RED (the new race test); back to a plain set, RED in the unit tests too. **Not run on this cut:** the emulator suites and the whole platform suite. The function's code is byte for byte the first cut's, on which I ran callable-boundaries 77/0 and the platform suite 21,226/0; the lane reports both on this tree | **CONFIRMED** |
| Design read, page 1: the D7 note only (typed substitution) | `docs/plans/2026-12-17-typed-substitution-in-step-algebra.md` at `dd1dcbfa` on `claude/lane-learning-designs` | **The one point checked.** The marker `typedSubstitution: true` is written by the browser's assignment create while the build constant is on. It joins `serverOwnedAssignmentFields()` (`firestore.rules`, line 1965 at `dd1dcbfa`), whose list already holds `recoveryContent`, which is also written at the browser's create, so the precedent is real. The assignments update rule refuses any non-root change to those keys, so no browser can add the marker to, or remove it from, an existing assignment, and "only assignments created after the switch" holds. Rules tests named: a create may carry it; an update adding or removing it is refused; the root administrator's repair path is unchanged. A fact, not a defect: a copy of an old assignment made after the switch is a new create and carries the marker. **Not read:** the rest of the page's changes since `c9b0fb2a` (299+/106−, mostly pictures and pages 2 to 5's lane) | **CONFIRMED** (the D7 point) |
| Pages 2 to 5 moved to the third audit lane (the lead, 17:02 UTC, after the rows below were pushed at `02a8afa59`) | — | The lead moved the learning lane's pages 2 to 5 to a third audit lane, and asked for notes rather than rows. The four rows below were already pushed when that word arrived; they stay as written (no history is rewritten) and are to be read as notes for that lane. **Its verdict governs for pages 2 to 5, not these.** Page 1's re-cut stays mine (CONFIRMED, below) | Notes only for pages 2 to 5 |
| Design reads, pages 2 to 5 of the learning designs lane: how they were read | `c9b0fb2a` on `claude/lane-learning-designs`: the lane's head, which revised pages 2 to 4 slightly after the shas the lead named (`cb9561ae`, `0d390f42`, `6f9683b8`, `6b2f8f27`) | Each page was read against the code at `c9b0fb2a` by an independent reader working read-only in my worktree, told what to check and not what to find. I then checked each finding used below against the code myself (file and line), and dropped any I could not confirm. No page has code, so nothing was built or run for them. **Not run:** a build or `check:first-load` at `c9b0fb2a`; the first-load points below come from following static imports from `src/App.jsx` and the teacher-home keys of `firstLoadBudget.mjs` | (the four rows below) |
| Design read, page 5: student goal setting (Model A) | `docs/plans/2026-12-17-student-goal-setting.md` at `c9b0fb2a` (first at `6b2f8f27`) | **Function list.** Five new functions plus one on D5 (`suggestMyGoals`, `setMyGoal`, `checkInMyGoal`, `listMyGoals`, `listClassGoals`; `getGoalDistrictCounts`): complete for what Model A proposes. Today's rules refuse any browser write (the catch-all), so `setMyGoal` and `checkInMyGoal` are needed. No function lets a teacher end, edit or clear a student's 140-character plan. **Changed functions, not all named.** (a) `combineStudentAccounts` "moves them": today mastery and CCMR plans STAY with the retired account (`COLLECTIONS_THAT_STAY`, `studentAccountMerge.mjs`, the mastery and `studentCcmrPlans` entries). Goals measured from mastery would leave their evidence behind, and the page neither names `studentAccountMerge.mjs` nor chooses move or stay. (b) Deletion: the lists are in `functions/lib/admin.js` (`STUDENT_QUERY_COLLECTIONS`, deleted by `studentId` in the existing `perStudentQueries` stage), plus the reset list there and the deletion seed and its shapes test. (c) A class move: `reauthorizeStudentRecords` (`accountsFunctions.js:120`) re-copies access for `studentCcmrPlans` and the mastery records when a student changes class; goals carry `classId` and "the class decides the teacher", and nothing says what happens to an active goal on a move. (d) D4 (the Path leans toward the goal) needs the browser's weekly plan (`weeklyPathPlan.js`) to learn the goal, which no browser can read under the page's rules, so a function must hand it over; and the weekly Path is graded (`weeklyPathGrade.mjs:127–133`), so "goals never count toward a grade" holds only in part. **Status set on read:** with no job and no snapshot, a goal opened weeks late is judged on mastery as it is then, and a goal nobody opens stays `active`, so the district counts undercount unless `getGoalDistrictCounts` settles them. **District work partly named:** the tenancy inventory's `'district'` entries are named; not named are the same file's function list, `districtDataMapNotes.mjs`, the rules-coverage test, the draft rules file (`firestore.rules.district-draft` holds `studentCcmrPlans` too) and any index (`listClassGoals` by class and status). **Today's code:** the account of goals omits the TEAMS grade goals (`teamsNextStepsModel.js:153`). "The planned student view has no goal" is wrong: the student view design lists "goals" in the Report card row. `studentGoal` is already a reason in `weeklyTransferFramework.js:39`. Two line references are slightly off (`weeklyPathStreak` is defined at `weeklyPathHistory.mjs:164`; `setMyCcmrPlan` is 1466–1488). The small-numbers rule cited from the restroom design leaves out the rounding to 5 of the platform's own rule (`pilotReport.mjs`). **First load:** holds as a plan. Student Home is static from `App.jsx`, so the "My goal" card must stay its own later chunk, as the page says. **Owner decisions:** D1 to D8 are properly his. Missing: a class move; move or stay on an account merge; what the end verdict is measured against; whether a teacher may end or edit a goal, and whether free text is checked; how long an ended goal is kept | **TAKE WITH CHANGES** (to the document). (1) Decide merge: move or stay, against `COLLECTIONS_THAT_STAY`, and name `studentAccountMerge.mjs`. (2) Name the deletion lists where they are (`admin.js`), and the class move (`reauthorizeStudentRecords`). (3) Say how a goal ends: a snapshot at `endsAt` (or the mastery history), and how the counts settle goals nobody opens. (4) Name D4's server work and correct the grade sentence. (5) Complete the district list (the inventory's function list, data-map notes, the rules-coverage test, the draft rules, indexes). (6) Correct the account of today's goals. (7) Add the five missing owner decisions |
| Design read, page 4: grades 6 to 8 against the TEKS, the no-calculator rule, fluency rushes | `docs/plans/2026-12-17-grades-6-8-teks-tools-and-fluency.md` at `c9b0fb2a` (first at `6f9683b8`) | **Verified right:** the course list (`classModel.mjs:28–34`), the three banks (237, 212 and 227 items; all `inherit`), the twelve standards with no item, the tool per standard, `resolveCalculatorPolicy` at 246 and its basic default at 133, `challengeCourseId` at 150, `createLiveChallenge` at 838, Graph Feature Rush's get, submit and preview trio (4463, 4499, 4606). **"The server checks too" holds only for assignments.** The check is put in `ingestStudentSubmissions` and `applyWorkspaceDraftRecovery`, but the page itself says grade 6 to 8 content is My Math Path only, and Path answers go through `submitPathResponse` (`mathPathFunctions.js:3003`, which records `calculatorUsed`): not named. Neither are the practice tests (`submitSecureExamResponse`, `saveSecureExamDraft`) or Live Challenge's submit paths. **"Every place that resolves a calculator already calls that function" is wrong:** secure exams and course tests use `resolveExamCalculatorPolicy` (`examPolicyResolver.js:131`), so a grade 7 test could still give a calculator. **A second course guard:** `createLiveChallenge` itself refuses any class course but `algebra1` and `algebra2` (near line 861), so changing `challengeCourseId` alone does not open grades 6 to 8. **Six new functions is not the whole server change:** a new rush mode needs entries in the shared tables keyed by mode (the planners at about line 636; the finish report `questionSetModeReport` and class memory), reached by `createLiveChallenge`, `createChallengeDryRun`, `swapChallengeDryRunRound` and the finishing path (`runLiveChallengeFinalizationEffects`, from `advanceLiveChallenge` and `retryLiveChallengeAchievementJobs`). Only the first two are named, and only for the course. Opening Inequality Rush, Solver Race and Graph the Line to new families changes their generators and previews. **The fluency guard does not fire:** the existing no-calculator-on-computation guard needs the item to say `none`, and every grade 6 to 8 item says `inherit`. So the page's own test (a grade 7 fluency item with a basic accommodation gets none) fails unless those items are re-tagged, which is not proposed. The plain `calculator` accommodation gives a scientific calculator. **The integrity note is a new record** with no home named (store, stamp, rules, deletion). **First load:** `courseCalculatorRule` "beside the class model" would be on it: `classModel.mjs` is static from `App.jsx` and from `TeacherWorkspace.jsx`; its own module avoids that. "Before you assign" does not exist in `src`. **Owner decisions:** D6 is a task, not a decision. Missing: existing grade 6 and 7 assignments set to basic change silently; which calculator an accommodated student gets; ungraded Path practice; open rooms and tests; a class whose course is edited; a build constant changes every district at once | **TAKE WITH CHANGES** (to the document). (1) Server check: name `submitPathResponse`, the secure exam functions and Live Challenge's submits, or say the rule is browser-only there. (2) Name `resolveExamCalculatorPolicy` and the course tests. (3) Name `createLiveChallenge`'s own course refusal. (4) List the existing Live Challenge functions a new mode touches. (5) Re-tag the fluency items `none` or change the test. (6) Give the integrity note a home. (7) Put `courseCalculatorRule` off the first load. (8) Add the missing decisions; move D6 to a task |
| Design read, page 3: STAAR calculator technique trainings | `docs/plans/2026-12-17-staar-calculator-technique-trainings.md` at `c9b0fb2a` (first at `0d390f42`) | **Verified right:** the graphing calculator's model files, its 20-line limit, `calculatorUsed` as the only calculator record today, the STAAR chooser, and the line numbers 1054, 1595, 3506 and 3661 in `gradingFunctions.js`. **Changed functions, not all named.** It names `ingestStudentSubmissions`, `applyWorkspaceDraftRecovery` and `inspectStudentResponse`. The server graders are also reached by the checkpoint finalizers (`finalizeStudentResponseCheckpoints`, `sweepStudentResponseCheckpoints`, fed by `expediteCheckpointsOnSectionClose`), section recovery (`advanceSectionRecovery`, `resolveHeldSectionRecovery`), the recovery report and hold count (`getStudentPersistenceRecoveryReport`; `countRecoverableWorkspaceDrafts`, which `resolveStudentPersistenceHold` and `syncGradeToClassroom` use), `overrideStudentResponseGrade`, and the student's own review (`loadMyReviewWork`, which is how "the student sees their own stages" reaches them). **Draft recovery is understated:** `workspaceDraftRecovery.mjs` recovers five draft kinds only (literal, ordered pair, system, multi-answer, table), so "recovered from a draft, graded the same way" needs a new kind there. **First load:** the record "travels with the response", so it rides on modules that are static from `App.jsx`: `submissionEnvelope.mjs` through `gradingControls.js`, `workspaceDraftSchema.mjs`, and the checkpoint schema. `normalizeToolResponse` keeps only `value` and `fields`. The calculators themselves are later chunks. **An owner policy reversed without a decision:** Show mode opens the crossing points on DOL and quizzes, which `calculatorPolicy.js` keeps off on all assessment work by #705's rule; that needs his decision and a change to `calculatorPolicy.js`, which is not listed. **G8 reuses the regression grader:** it grades the separate regression tool's work shape, not the graphing calculator's `y1 ~ mx1 + b`, so an adapter is needed. **The grading route is unclear:** the tool graders are keyed by tool, while a technique item's answer is a plain answer box. **The switch:** a Vite `define` exists only in the browser, so the server-side "off" is not designed. Line references off: the gray-point guards are at 184–262, not 136–200 | **TAKE WITH CHANGES** (to the document). (1) Name every server path above, or say which are left as today. (2) Add the draft kind, or drop the draft promise. (3) Say how the record rides, and what that costs the first load. (4) Make the #705 reversal an owner decision, with `calculatorPolicy.js` named. (5) Say which question type carries the item and how G8 reuses the grader. (6) A server-side switch. (7) Fix the line references. Missing decisions: stages shown at once on DOL and quizzes, where feedback waits today; whether coached stages earn credit |
| Design read, page 2: the solver on any question ("Solve it my way") | `docs/plans/2026-12-17-solver-on-any-question.md` at `c9b0fb2a` (first at `cb9561ae`) | **Verified right:** the Scratchpad button (`QuestionEngine.jsx:3146`, shown only without a host toolbar), `toolPolicy.calculator` (`assignmentSchemaV5.js:221–225`), the DOL, quiz and test policies, `stripAssistanceForMode`, the `verdictsWithheld` mode and the handed-in solver, `MAX_WORKSPACE_DRAFT_ENTRIES`, and `gradingFunctions.js` lines 1054, 1595, 3506 and 3661. **Secure mode has no path.** Ingestion turns secure work away (`excludedAsSecureWork`, `submissionIngestion.mjs`), the rules let browser drafts exist only with `secure == false`, and secure exams save and submit through `saveSecureExamDraft` and `submitSecureExamResponse` (and corrections through `submitTestCycleCorrectionResponse`). So "when on in a secure mode" has no save or submit route unless those change, and they are not named. **Recovery:** the shared recovery module is reached by four exports, not one: `applyWorkspaceDraftRecovery` (named), `getStudentPersistenceRecoveryReport`, `resolveStudentPersistenceHold` and `syncGradeToClassroom` (the hold count). An unrecognised `ownSolver` draft would show as a mismatch in the teacher's recovery report and hold counts. The checkpoint finalizers also reach ingestion. **First load: "nothing" is wrong as written.** The page edits `submissionEnvelope.mjs` (static through `gradingControls.js`), `workspaceDraftSchema.mjs` (static from `App.jsx`) and `attemptPolicy.mjs` (static through `src/attemptPolicy.js`), so the first-load files stay the same but their sizes change, unless those edits fold out with the switch off. **The switch:** `OWN_SOLVER` as a Vite `define` does not exist on the server, so "while off, the server ignores `ownSolverWork`" needs its own constant. **The setting's shape is new:** "per activity role" against today's one value per assignment. **Owner decisions:** D5 is mostly engineering. Missing: work already assigned when the switch turns on; the defaults for Live Challenge, rushes and warm-ups; what the student sees in "review my work"; who sees the kept own-solver work, and for how long; whether "Put … in my answer" exists in secure mode | **TAKE WITH CHANGES** (to the document). (1) Secure mode: name the secure exam and correction functions and the draft rule, or drop secure mode from the first build. (2) Name the three missed recovery paths, and say how an `ownSolver` draft is treated there. (3) Correct the first-load section, or fold the shared edits out. (4) A server-side switch. (5) Add the missing decisions |
| Design read, page 1 re-cut: typed substitution, revised for my five points | `docs/plans/2026-12-17-typed-substitution-in-step-algebra.md` at `c9b0fb2a` | **Each of the five changes is made, and checked against the code.** (1) `applyWorkspaceDraftRecovery` is named (3506, calling `ingestOneSubmission` at 3661). (2) Systems: now "checked in the browser only", with an optional server stage as D8, rebuilding with `substituteIntoEquation` from the record's `substitution` (`AlgebraicSystemMode.jsx:131`, which does carry `targetVariable`, `targetEquationIndex` and `equationText`). (3) `EquationByEquationMode.jsx` is tool 6a (line 222). (4) The intercept's server context is named and is a step of slice 1: today the intercept surface builds its start from `interceptSubEquationQuestion` and refuses others as `step-surface-mismatch` (`stepAlgebraStepVerification.mjs`, about lines 939–950), as the page now says. (5) Eight decisions; D7 covers work already assigned and saved drafts. **One note on D7:** the marker `typedSubstitution: true` "written at creation" has no named writer. Teachers' browsers create and update assignments under rules with no field list (`firestore.rules`, the `assignments` block), so unless the field joins `serverOwnedAssignmentFields()` a browser can set it on an existing assignment, and "only assignments created after the switch" is not enforced | **CONFIRMED**, with the D7 note for the lane (name the writer of `typedSubstitution`, and make it server-owned if the rule must hold) |
| Slice CSA, `createStudentAccount`'s taken-ID lock (pasted-list lane), for `main` | `slice-patches/CSA.patch` at `fa007f9c2` on `claude/lane-pasted-list-rostering` (sha256 `0ed3abff…5d0c2227`, as claimed); commit `59984be81` on `main` `62d65bd54` | **Tree.** `git am` on `62d65bd54` gives tree `f16dd506e`, as claimed. 5 files, +250/−5; author and committer `Claude <noreply@anthropic.com>`; no model name. **Read, every changed line.** In `createStudentAccount` only: the alias `studentAliases/{studentKey}` is `batch.create`, not set-with-merge, in the same batch as the roster record and the audit line. A commit refused with code 6 or `already-exists` is answered `already-exists` with the checks' own words (named once, `takenMessage`). The district stamp keeps `{ stored: aliasSnapshot }`. **No path legitimately merged into an existing alias:** the read just above already refuses an existing alias, so the merge could only ever land in the race. **The race is real:** the test holds every `WriteBatch.commit` in the process until both calls arrive, so both have passed their reads; callers are real Auth emulator accounts over the callable protocol. The test is in `tests/integration/callableBoundaries/`, run by `test:callable-boundaries:emulator`, which `full-platform-suite.yml` runs. **The harness change** adds `create` (an existing document fails the whole commit with code 6, as Firestore does) and leaves `set`, `merge`, `update` and `delete` as they were; no existing test file changes, and 286 unit tests in the 28 files that use the function or the harness pass. **The residuals.** The leading-zero one is written down. The other writers, which the lead asked to see named, are not named. From my own reading of `main`: `createStudentAccount` is the only function that creates a roster record (`migrateClassesFromPeriods`, `setStudentClass`, `setStudentAccountStatus` and the Live Challenge write update existing ones). The two other alias writers are `linkGoogleAccount` (`classroomFunctions.js:418`) and `studentSignIn` through `resolveCanonicalStudentId` (`accountsFunctions.js:307`). Each uses set-with-merge after proving the student (a roster record and class code, or a correct PIN), so neither creates a student or races a creation into a duplicate, but neither takes the lock. `resolveCanonicalStudentId` writes an alias even with no roster match (`studentId: typedId`), so a sign-in with a PIN and no roster record leaves an alias that then makes a create refuse. That was already so, not this slice's. Off `main`: the demo people writer creates the alias with `create()`, the same lock. **Run:** lint 0; `ledger:switches` 0 (6 hunks, (d) 3, (c) 3); manifest identical (268, only the function's code changes); the 28 unit files 286/0; `test:callable-boundaries:emulator` 77/0, the four new cases among them; `npm run test:platform` whole, 21,226 tests, 21,223 passed, 0 failed, 3 skipped. **Mutations (7; 6 red, 1 green as expected):** red in the emulator: back to set-with-merge; a plain set; the error mapping dropped; only the string code mapped (the emulator says 6); the wrong words; set-with-merge with the commit hold removed. Green: the harness's `create` treated as a set. No unit test races, so that is not a weakening: the harness only gained the modelling. **Not run:** `test:rules` (no rules change), browser suites, `build:firebase`, the other emulator suites | **TAKE WITH CHANGES** (notes only). (1) The notes name the other alias writers and say that `createStudentAccount` is the only creator of a roster record on `main`: `linkGoogleAccount` and `studentSignIn`, each set-with-merge after proving the student, neither taking the lock; and the pre-existing case where a PIN sign-in with no roster record leaves an alias that makes a later create refuse. The code is right as it stands |
| Design read: typed substitution inside Step Algebra (learning designs lane), design only | `docs/plans/2026-12-17-typed-substitution-in-step-algebra.md` at `11cba597` on `claude/lane-learning-designs` (base: the spine at `612aa2fe6`) | **Read against the code at `11cba597`.** All 16 file and line references I checked are right: `VariableDropEquation`, `attemptSubstitution`, `substituteIntoEquation`, the `EmbeddedStepAlgebra` mount, `commitSubstitution`, the eleven mounts, `ingestStudentSubmissions` at `gradingFunctions.js:1054`, the step kinds at `stepAlgebraStepVerification.mjs:153–166`, the `__BROWSER_CARRIES_DISTRICT__` fold at `vite.config.js:48`, the Response Inspector line and the three certification ids. **The tool list is not complete.** `src/tools/systemsWorkspace/EquationByEquationMode.jsx` (a 3×3 with one variable in each equation, mounted from `Algebraic3SystemMode.jsx`) also mounts `EmbeddedStepAlgebra`: a twelfth host. **"One existing function changes" is not complete.** `applyWorkspaceDraftRecovery` (`gradingFunctions.js:3661`) runs the same `ingestOneSubmission` → `buildIngestedAttempt` → `verifyStepAlgebraStep` path, so it credits the new kind too. "No new server function" stands. **The systems claim is wrong.** Section 3 says the systems grader "already re-checks the substituted equation the browser reports". `serverGrading/tools/systemsWorkspace/algebraic.mjs` grades a one-solution system by its final values and the typed check sides. It grades a reached statement only for none or infinite, and re-checks no substituted equation. The embedded solver also sends no steps (`onStepGrade={null}`, `AlgebraicSystemMode.jsx:431`). So in the systems tools a typed substitution is checked only in the browser. **The intercept's server start state is unnamed.** The server's continuity rule accepts a `before` state only if the item has been in it, and today the intercept surface opens on the one-variable equation the server builds (`interceptSubEquationQuestion`). With the switch on, the substitution step starts from the two-variable equation, so slice 1 needs a named change to the intercept's server context, or that step is unverified. **First load:** plausible. On a recent spine build (`d1217760`), no first-load path holds the solver, the step checker or `algebraAstEngine`. `gradingControls.js` (statically in `App.jsx`) names the checker only in a comment. **Decisions:** the page says "five" and lists six (D1 to D6). Each is properly the owner's: assessment policy, the form, accommodations, a switch. One is missing: what switching on does to work already given and to saved drafts. The intercept tool keeps drafts (`draftShape`) shaped for the solver opening on the substituted equation, and typing the parentheses is a harder task on assignments already handed out. **Not run:** no build at `11cba597` (I used `d1217760`'s), no tests (design only) | **TAKE WITH CHANGES** (to the document, before the owner). (1) Name `applyWorkspaceDraftRecovery` beside `ingestStudentSubmissions` as changed. (2) Correct section 3 for the systems tools: either say the typed substitution is checked only in the browser there, or design the server check (the reduction lineage) and name what changes. (3) Add `EquationByEquationMode.jsx` to 1.2, and say what it gets (no allowed list, so no change, or its checking stage). (4) Name the server change for the intercept's start state in section 3 and in slice 1. (5) "Five" → six decisions, and add the decision on switching on mid-year (work already given; saved drafts) |
| Restroom pass, build step 1 (the switch, the setting, the offer, the pure rules, the neutral record), on the spine | `2922726a` on `claude/lane-restroom-pass` (parent `d1217760`, the merge of the spine `9db86548d` with the design `3dd2c687`) | **Tree.** `2922726a` has tree `6a7560d5`, as claimed. The base merge adds only `docs/` (47 files: the design and its pictures). 26 files, +1378/−14. No model name. **Read, every changed line.** Five existing source files: `classSchedule.mjs` (`periodWindow` = `resolvePeriodWindow` with `period` for `classPeriod`), `districtFeatureGate.mjs` (an empty list), `districtFeatures.mjs` (`restroomPass`, `requires: null`), `districtProfile.mjs` (the setting: `null` by default, checked by `restroomPassSettingsProblems`, refused while the switch is off) and `districtRecord.mjs` (`FEATURE_OFFERS = { restroomPass: 'core' }`, `entitlementProblems`). One browser file, `districtLaterScreens.js` (`SERVER_ASKED_SWITCHES`). Three new modules: `restroomPass.mjs`, `restroomPassSettings.mjs` and `hallPassRecord.mjs`. Against the design: availability needs all three conditions (4.1); a class needs all five levels (6.1); the neutral record matches 5.1 field for field, with `emergency` present only with `emergencyFlag` and otherwise the class's teacher as approver; retention follows 8.1; the counts follow 7.4's floors, rounding, totals and blocks. **A stored record stays valid.** Records built by the base code (`d1217760`), checked by this code: problems `[]`, the pass reads off and the setting reads `null` (settings are overrides on the platform default). **The lead's three flags.** (1) `periodWindow`: a real fix, not a bent guard. The timer is about the class's period, not a student's single class; `singleClassGuard` is untouched. Nit: it is inserted between `resolvePeriodWindow`'s doc comment and its function. (2) The four changed tests loosen nothing. Each keeps its old assertions and adds a third category, `SERVER_ASKED_SWITCHES`, with its own stricter checks. The one replaced pin (`at(-1)` → `slice(-2)`) still tests the pilot report case. Putting `restroomPass` into the later copy as well turns two tests red. (3) The pilot report's record entries in `districtFeatures.mjs.json` and `districtLaterScreens.js.json` now hold the restroom lines in the same hunk, keeping box (c). So whichever of the pilot report and the pass is cut for `main` first must rewrite its own entry. **First load.** `npm run build` on `d1217760` and on `2922726a`. The first-load lists are identical (446 entries) and byte-identical with hashes blanked; the file sets are equal. **But the pass's code does reach the browser, in later chunks.** `districtProfile.mjs` imports `restroomPassSettings.mjs`, so the setting's check (about 3.8 KB raw) is in the later `districtProfile` chunk (11,072 → 14,888 bytes). `SERVER_ASKED_SWITCHES` survives as a dead 76-byte literal in the `assignmentAiService` chunk. The notes say no browser file loads the pass's modules. The design puts the check in `restroomPass.mjs` and says `districtLaterScreens.js` is "not used"; a separate module and an edit to that file are both beyond it. **Run** (own worktree, real installs): lint 0; `ledger:switches` 0 (the spine against `main`, 194 hunks, none unexplained); `functions-manifest --compare 9db86548d` identical (272); the step-1 test, all 71 `district*` tests, `newTeacherViewDistrict`, `singleClassGuard`, `switchLedger`, `classSchedule*` and `pilotReport*`, 698/0; `npm run test:platform` whole, 21,437 tests, 21,434 passed, 0 failed, 3 skipped; `npm run build` 0 on both trees; first-load budget 0. Emulators (private ports): district-records 6/0, record-district 14/0, district-readiness 9/0, district-settings-copy 9/0, district-settings-read 8/0, district-guard 11/0, district-jobs 15/0, demo-district-seed 7/0, two-district rehearsal 28/0, break rehearsal 31/0. **Mutations (33; 30 red, 3 green).** Red: each availability condition dropped, and "two of three"; the school ignored; no school under a list; the teacher not needed; the current district switched on; the setting accepted while off; the paid check removed; the in-person line dropped; the opening no-pass minutes; an emergency always sent; the emergency's real approver; the tier order; the floors at 9 students, 2 classes and 1 teacher; the emergency floor on all passes; no rounding; hidden schools in the total; totals with 2 schools; a running block shown; a partly deleted block shown; hidden blocks summed into the year; the retention year; days retention; `restroomPass` in the later copy too; `periodWindow` pinned to Period 1; `schoolsOn` defaulting to `all`. **Green:** (A24) period figures counted from hidden schools as well, against 7.4 rule 7; (A25) the usual time's 10-pass floor lowered to 9, since the only case also fails the 10-student floor; (A8) a class with an invalid policy still counted as on. **Against the design's step-1 tests:** the "7.4 oracle on built data" is worked examples. There is no differencing test (two blocks, or a block against the year), and no "one week's passes in a cell hidden earlier" case. **Not run:** `test:rules` (no rules in this step), `build:firebase`, `tests/tools`, any browser suite | **TAKE WITH CHANGES.** (1) Tests that turn A24, A25 and A8 red: period figures from shown schools only; the 10-pass floor for the usual time on its own; an invalid class policy is off. (2) The 7.4 oracle as the design asks: built data that must not reveal one student, one class, one student's emergencies or one hidden week, in any figure or any difference of two figures. (3) Keep the pass's setting check out of the browser, or say plainly that it ships in a later chunk; and move `SERVER_ASKED_SWITCHES` where no browser chunk carries it, or accept the 76 bytes by name. **Notes:** the shared record entries with the pilot report (flag 3); the doc-comment nit; blocks start on the first Monday on or after `deleteOn` (the design says "after"); the weeks after the last full block before the next `deleteOn` are never shown (which errs towards privacy) |
| Slice P re-cut on `main` `62d65bd54` (the three test items, the 200 limit by value, a Confirm guard, rows frozen at Confirm, first load byte for byte), for CONFIRM | `slice-patches/P.patch` at `8733ae835` (sha256 `ffe795d8…6138c30`, as claimed); commit `6c7cf10b3` | **Tree.** `git am` on `62d65bd54` gives tree `ba085f739` (`ba085f7395da8cae7f25c05652785622ee3bdfc2`), as claimed. Author and committer are `Claude <noreply@anthropic.com>`; no model name. **The delta from the P I read** (the first cut on the same `main`: `51fe31758` → `ba085f739`): 12 files. Source: `SignInAccess.jsx` declares the dialog's `lazy()` only while the switch is on, and hands it `checkNewStudentAccount` as a prop. The dialog gets a `started` ref (set before any await) and `confirmedRows` (the run, the table and the leftover read the snapshot taken at Confirm). The model no longer imports the check, and throws without it. The paste screen's header wording changed. The single form's code is untouched. The rest is tests, the design note and the ledger. **Run:** lint 0; `ledger:switches` 0 (13 hunks, (b) 7, (c) 6); manifest identical (268); the slice's tests, both guards, `switchLedger` and every `firstLoad*`, 309/0; build 0; first-load budget 0; `npm run test:platform` whole, 21,265 tests, 21,262 passed, 0 failed, 3 skipped. **Mutations (12, all red):** my five former greens (internal → refused; the CSV escape removed; a copy of the condition on the button; the limit at 2000), the Confirm guard removed, rows not frozen, `lazy()` declared with the switch off, the model importing the check again, and re-runs of four earlier reds. **First load, measured:** `main` `62d65bd54` and the re-cut, built. All 446 first-load entries are byte-identical with hashes blanked; the 48-byte preload entry is gone. The built `SignInAccess` chunk grows 75 bytes (the check inlined, a later chunk), with no "Paste a list" and no dialog `lazy()`. **The lead's open point:** with the switch off, the dialog's chunk file is still emitted, and only `.vite/manifest.json` names it. My view is that this is acceptable: nothing imports or preloads it, so no browser fetches it; it is UI code with no secret, and its server call is root-only. Hosting's ignore list does not exclude it, so it is uploaded, like every chunk. **Not run:** `test:rules`, emulator and browser suites, `build:firebase`, `tests/tools` | **CONFIRMED.** (Opened as #808 on this word.) |
| Slice P, pasted-list rostering ("Paste a list…" in Sign-in Access behind `PASTED_LIST_ROSTERING`, off), for `main` | `slice-patches/P.patch` at `ec91f247d` on `claude/lane-pasted-list-rostering` (sha256 `63b15b02…de893adc925b`, as claimed); commit `e23ce50c5` on `main` `95d3880e8` | **Tree.** Applied by `git am` on `95d3880e8`, it gives tree `5ad91a089` (`5ad91a0892fa018621f732337c9924983c131e7d`), as claimed. It equals the lane head's tree less its status file and `slice-patches/`. The commit itself is not on the remote, so its hash cannot be checked; the tree is what binds. `main` is still `95d3880e8`. 20 files, +1463/−3. Author and committer are `Claude <noreply@anthropic.com>`. Neither the patch nor any of the lane's seven commits names a model or carries a co-author or session line. **Read, every changed line.** Of the 3 deleted lines in `SignInAccess.jsx`, one is the section's condition, now `canCreateStudents` (one constant, `adminMode && isRootAdmin`). The other two are the submit guard and the button's disabled and opacity expressions, now `checkNewStudentAccount(newStudent).ok`: the same four checks, same order, same short-circuit. The server's `createStudentAccount` is unchanged: `requireRootAdmin`, the same `validateStudentNameInput` arguments the preview uses, `already-exists` for a taken ID. The dialog sends exactly `{ studentId, firstName, lastName, classId }`, one row at a time with `await`, never retried. The stop flag is asked before every row, set by Close, Escape and unmount. **The two guard fixes are real.** Neither guard file is in the patch or in the fix commit `55817256`. `singleClassGuard` fired on `holder.classPeriod`, which the fix replaced with `classIdsOfStudent`; putting it back is red. Test I fired on a bare ID in a name-shaped cell, now shown as "ID x"; putting the bare ID back is red. **Switch off, built.** `npm run build` on `main` and on the slice. The first-load file lists are identical, file for file, from `criticalPaths` on both manifests. Every first-load file is byte-identical with hashes blanked, except `studentScreenPrefetch`: +48 bytes, one entry in Vite's preload list for the lazy Sign-in Access import, naming the new shared chunk `newStudentAccountInput` (299 bytes, loaded with Sign-in Access). No code of the slice is in any first load. The built `SignInAccess` chunk has no "Paste a list" text and no dialog render. The unused `lazy()` declaration stays and fetches nothing. Its form calls the extracted check, the same predicate. Otherwise it differs from `main` only by renamed identifiers. **Run** (own worktree, real `npm ci` at the root and in `functions/`): lint 0 (warnings only); `ledger:switches` 0, 13 hunks, (b) 7 and (c) 6, none unexplained; `functions-manifest --compare origin/main` identical (268); the four new test files with `singleClassGuard`, `teacherIdentityArchitecture`, `switchLedger` and all 23 `firstLoad*` files, 302/0; `npm run test:platform` whole, 21,235 tests, 21,232 passed, 0 failed, 3 skipped; `npm run build` 0, on both trees. **Mutations (21; 16 red, 5 green).** Red: button shown to an administrator without root authority; switch on; rows sent in parallel; the stop check removed; duplicates in the paste blocked only at three copies; ID rule widened to 21 digits; first name not trimmed; class checked before last name; the dialog imported statically; the server's name check dropped; one automatic retry; the roster check removed; the dialog rendered without `canCreateStudents`; an extra field sent; `classPeriod` read again (guard); a bare ID shown (guard). Green: (M07) `functions/internal` treated as refused; (M08) the CSV's formula escape removed; (M02) a copy of the condition put on the button; (M19) the 200-row limit raised to 2000 (the tests read the constant); and none for a double click on Confirm (see notes). **Probed by hand.** The CSV writes `=1+1`, `@SUM(A1)` and `-2+3` as `'=1+1` etc. The copy box returns the operator's own cells unescaped, so they paste back into the dialog as they were. The server's name check refuses those names anyway. **Not run:** `test:rules` (no rules change), any emulator or browser suite, `build:firebase`, `tests/tools`; no real browser was driven | **TAKE WITH CHANGES** (test-only). (1) Pin the CSV's formula escape: a cell starting with `=`, `+`, `-` or `@` is written with a leading `'`. Removing the escape must turn the test red (M08 is green today). (2) Pin the outcome map: `functions/internal`, `unavailable`, `deadline-exceeded`, `unknown`, `cancelled` and a non-callable error each give "unknown", and `already-exists` gives "refused". Today only `unavailable` is exercised (M07 green). This is the lane's own caveat (iii). (3) Bind the "not a copy" test to the button as well as the dialog (M02 green). **Notes, not required:** (a) The design's "nothing reaches any first load" is true of code. One 48-byte preload entry does enter `studentScreenPrefetch`, because the extracted check became a shared chunk. That is within the budget, but the lead should know it. (b) A double click on Confirm has no ref guard and relies on React 18 flushing a click's state before the next click; it was not driven in a real browser. (c) The preview's rows are not frozen at Confirm. A roster re-fetch during a run would relabel a created row "Will not be sent". Nothing can re-fetch while the modal is open, so it cannot happen today. (d) A first line whose ID cell has no digit is shown as an ignored header and is never in the not-created list. (e) On `main` already, not the slice's: `createStudentAccount` reads for a taken ID and then writes with `batch.set`, not in a transaction. Two tabs, or a resend after an unknown outcome while the first call still runs, can race. The slice's one-at-a-time sending and in-paste blocking do not make that worse; closing it is a server change, out of this lane |
