# Track 3, a sleek, consistent look: the one line, in landing order

**Base:** commit `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`), on `claude/lane-after-release-set`. Apply with plain `git am slice-patches/track-sleek-look/00*.patch`.

**State, 29 December 2026, 20:40 UTC: NOT FINAL. The whole platform suite is still running on row 59's end; a second run, on the website-only end, follows it.**

| Row | Files | End tree | First load after it, gzip bytes: sign-in / student Home / teacher Home |
| --- | --- | --- | --- |
| base | | `eb25ffd68496` | 138,273 / 663,040 / 789,205 |
| 59, the fourth set | 0001 to 0082 | `9c36f89b14396751dc38cd826cff5d42078a0130` | 138,273 / 663,029 / 787,274 (0 / 11 smaller / 1,931 smaller) |
| 39, 30, 60 | to come, in that order | | |

## Row 59 on this base

- **All 82 apply; none dropped:** the base holds none of them. No code clash. Ledger 0 in one step.
- **The order is new, so that the website can be taken without the server:**

| Part | Files | End tree |
| --- | --- | --- |
| Website and tests only, nothing under `functions/` | 0001 to 0059 | `1169b9e651575a7aba6dce9bcaae2b3cb23330ae`, ledger 0 |
| With server files: the content upgrade, the late-work words, ten lines of the Test checks, Gate Rider whole | 0060 to 0080 | `2549d733783c012db01cddae1fbc2b00caff7d53`, ledger 0 |
| WORKFLOW, for the integrator to place | 0081, 0082 | `9c36f89b14396751dc38cd826cff5d42078a0130`, ledger 0 |

- **What an audit reads:** the changed lines differ from `../fourth-set-on-main-e621c17f/` in ledger records only: `questionRepairImport.js.json` (0016, 0022), `weeklyPathGoal.js.json` (0053) and, for the new order, `studentCaseReview.js.json` (0051, 0063). Every other file has the same changed lines; some sit at a new place.
- **The numbers moved.** The Grade Export reasons, 0060 in the older folder, are **0054** here. The older file does not apply on this base: its ledger record meets the integrator's student-ID patch. 0054 does.
- **The integrator's words stand:** its student-ID, Review and lesson-saving lines were read beside the set's in the nine shared source files. No line meets.
- **Track 2 goes first.** Where its patches change the same files, this row is cut again on its final end; on its trial end one line of code meets, in 0026 (`AssignmentQuestionEditorBase.jsx`).
- **Server functions, release order, and the switch each part waits for:** as in the older folder's README. Gate Rider ships with its switch off. The rest has no switch and rests on the owner's yes in the table. X6 (a pasted reply cannot mark an exit ticket) is still open; if no, 0019 to 0023 need a new cut.

The last column is the question the piece was approved under. A merge is still asked by the integrator.

| File | sha256 | Tree | Owner |
| --- | --- | --- | --- |
| `0001-The-question-editor-shows-each-question-a` | `22490c6045512d650efcc99bf358ecdb1d284bb921d9f4b25fde21237cc0994d` | `6f284daea8bc` | Q541 |
| `0002-Switch-ledger-The-question-editor-shows-e` | `5c13ffeeea1c6e516e9f764f887e08df3e42e3bd34887fc0ca21fbbed7675d95` | `8cd3750725d1` | Q541 |
| `0003-The-question-editor-counts-its-questions-` | `4ed8e0d35c16ab49bee8118107f22cff25f28eba8ecbd727eb31ae4dc5cd9423` | `f0accb1fdf97` | Q541 |
| `0004-Switch-ledger-The-question-editor-counts-` | `c17a9d0900d4a986d6ca3a84b5fff5300e21f5b1949f80be4154f0f522ea6891` | `d44b6811c093` | Q541 |
| `0005-HELD-the-window-where-a-grade-is-changed-` | `f8b10577d315dc01fdb067fd746d9f9438dc551dffaf22e4c496bb4b8fd12584` | `de68fd62df6c` | Q541 |
| `0006-Switch-ledger-HELD-the-window-where-a-gra` | `d294ac13ec7eb4bdde56e771e23a722c0a89bec13ddb815d5519a84e11c01e46` | `6ceb154b0f91` | Q541 |
| `0007-HELD-a-student-s-Learning-Profile-names-t` | `70ff25e777401b135439fd6a129c0e5db0f268075056edda606f2768b813b5c0` | `afb097771880` | Q541 |
| `0008-Switch-ledger-HELD-a-student-s-Learning-P` | `7c832ed1c8bc220cd5f536660c752d58d924ac407db28f79b2a2a7c08711f7aa` | `4ff292484367` | Q541 |
| `0009-HELD-the-case-review-names-each-kind-of-q` | `6617a463a7ee78ddf3490c9d9598fa019b7f4b90a28346c4402e979d34076b00` | `be4408a989f1` | Q541 |
| `0010-Switch-ledger-HELD-the-case-review-names-` | `289f3d4810884c99dd2d812db1e93cb2b9dd66f6c7e0dee73af225c59c899093` | `7f5a0278ca3b` | Q541 |
| `0011-The-Library-s-filters-say-which-one-is-on` | `64b26c54c555bd9437643c6c23457253d0e133eb79acc2518d3d96baa917f9e1` | `fe5343542f90` | Q541 |
| `0012-Switch-ledger-The-Library-s-filters-say-w` | `150a886679b6caedeb6eb7ce4cdc4933486aabfaa13a50f2cf238a811ce99f8e` | `e2ee0357e833` | Q541 |
| `0013-A-blocked-clipboard-is-said-in-a-teacher-` | `ab82dc99edbcf8ca912941a89ea5a86a3fcfdc0eb40c1dd4f88c03c38952275f` | `88740c0733c9` | Q541 |
| `0014-Switch-ledger-A-blocked-clipboard-is-said` | `415e1dfa1491078393723b262bc45a6a84a463ce44563403b1da8fbc746c623d` | `48a03e64dfac` | Q541 |
| `0015-The-Repair-Centers-say-which-question-a-r` | `aa75ce04e8333c8fe7b14b94095385f44b034de86896648d09c45939761c6b94` | `bee440f9e510` | Q541 |
| `0016-Switch-ledger-The-Repair-Centers-say-whic` | `e11d7a445caa4cf95ed3b48feb979b437b188a48afe4a0ba30c89879d84d1dc2` | `99e9340f19c8` | Q541 |
| `0017-An-unfinished-upload-s-Repair-Center-show` | `2b823ffa99d7274384c80af53c2072d49dd2c0c8f9d015629885d83b95f5177d` | `33474761eba5` | Q541 |
| `0018-Switch-ledger-An-unfinished-upload-s-Repa` | `70c7254098dd9c594579cd404a762464484d5938e57cdf660141510d3220b29e` | `11966f213e14` | Q541 |
| `0019-A-pasted-AI-replacement-keeps-the-questio` | `387feca1ae6c8dc2f81f3ee37436ce57e3f5639ed2c3ac831e9bbde8e8c9eb7a` | `51e35cb0bfd2` | Q541; X6 still open |
| `0020-Switch-ledger-A-pasted-AI-replacement-kee` | `68d6ebdb884b1c553b416287579ad8fbd6bf0a068ff50a06a438d2a229e96704` | `9203a5f38a9e` | Q541; X6 still open |
| `0021-The-Repair-Center-s-import-refuses-a-repl` | `2f219f558746e7dfa8b02c7ff22c1b9f6d24b4ed2b984bebf0a1825f32dabefa` | `b470ed5619d5` | Q541; X6 still open |
| `0022-Switch-ledger-The-Repair-Center-s-import-` | `e2dc4ef5d158ec586f2b874b515fc938c71cdf435da2502adc4546b6cf7357ec` | `8d6a02eedb6d` | Q541; X6 still open |
| `0023-Switch-ledger-the-records-of-two-stacked-` | `3dce5bc66d4cccc47da5fcc6c7bb2605c3171415faa95b97398af3a2f1eb025d` | `c4fbd27bf445` | Q541; X6 still open |
| `0024-Putting-an-exit-ticket-back-says-its-timi` | `37d0df5b663efe1d5b3831e7c8bdffb9ba19a88ae88cadd6f5e34a5cd0d3c92e` | `2e80447680ff` | Q541 |
| `0025-Switch-ledger-Putting-an-exit-ticket-back` | `ea5fa3de12233c507acd5c9aa2df5db426d53672f5fed3b3c8bcad5c9154a69f` | `557ac4f6e4f6` | Q541 |
| `0026-The-question-editor-names-the-Grade-Expor` | `1cbb107c42049e01b8c6d043fecd7e3a9da51f14acdec302ac8b91c4c8a358c2` | `fee6cd84d2cc` | Q541 |
| `0027-Switch-ledger-The-question-editor-names-t` | `ccb0c8a6a2e5559b4622988a5b6d458b0febe7ccb5ac6f3a52284c704abd0fdd` | `e7bf9d2829a9` | Q541 |
| `0028-In-the-new-teacher-view-a-shared-button-k` | `6d85fb295452e0639be3000a839824d1db5aab533a2b93e79b5090b8518b1c76` | `648e8cc340f8` | Q541 |
| `0029-The-new-teacher-view-walk-set-1-a-strip-t` | `74faefb63e62a9fa7201c345258d38f1cfc4f0e30490706ce983ce23d12cd1fa` | `1f47b05d7eda` | Q541 |
| `0030-The-mastery-matrix-says-its-percentages-a` | `ffc7e5530ae141da82c83d5f8f1d66ec906dfddd42bf075f7a7cc4267f48e41f` | `c68dff23ee04` | Q541 |
| `0031-Ledger-The-mastery-matrix-says-its-percen` | `ddd88736040a721af2a9ef1204a5fd4d0ac7d678d37b13fc70ecb06eeeb168e2` | `fc4405a26bd5` | Q541 |
| `0032-The-Action-Center-s-button-to-Grade-Expor` | `666bd2ff7d3d07bd6b0ae2cb7c96cf52e8d210a11c4f380ace0f73079c46e7a7` | `1eed56019b14` | Q541 |
| `0033-Ledger-The-Action-Center-s-button-to-Grad` | `40b30ff6ba00f200865f7bde6780ef4cb8ed66e264be1e37608ae01ab9fbb5bc` | `19a8d1ae6c88` | Q541 |
| `0034-The-Action-Center-s-sentence-calls-Grade-` | `9c2981e27dadc5448ec84d406dc9f1628464885adf5fb96a3be15a0873f8700f` | `1b62561354c2` | Q541 |
| `0035-Ledger-The-Action-Center-s-sentence-calls` | `0632507377465080903c09692866fb9670572b3934a991331116425d92b212f9` | `e45faada3bf8` | Q541 |
| `0036-The-Learning-Profile-fits-a-phone.patch` | `cd32722c906373a72919019d30b1e0c1d92c1926c3bc5d02209aa5bb10d2e5b7` | `424d6c9982be` | Q541 |
| `0037-The-Learning-Profile-keeps-DOK-and-its-nu` | `1439a14a08fa117b4de9336714392a6a9bb66a80ccfe1b9fa29fa1e2b827e532` | `073be95ef42d` | Q541 |
| `0038-The-equation-box-says-Your-answer-not-the` | `a43c1ca10ea7e5697f7d21f289a59023b7cb43ad3368e9b3c1bb2fafe5666881` | `37c2c9df1eb4` | Q541 |
| `0039-Radical-Workshop-two-factors-stay-on-one-` | `8465dc0db8d424005411c64ef12bbeb4926bad76f9723a7a4c723affc194649d` | `a561ba622396` | Q541 |
| `0040-An-interval-is-drawn-with-both-its-ends.p` | `d3e206d4d121d9f21040d76de721eeb19ab56b22914ba4a7b176ee58616597b8` | `91c0f01fabac` | Q541 |
| `0041-My-Math-Path-says-what-to-do-when-the-ser` | `d01ca0de582473d38802604b674259568f7df2e4c61008f2c88ab1d54da7ce80` | `efb6ab3ed9be` | Q541 |
| `0042-Grades-a-Test-not-taken-yet-has-nothing-r` | `19ea054b1623bbbc9fa88c3e3cc86f14a5315f2ad5f20fad3612a82ce9903d94` | `a767847c3748` | Q541 |
| `0043-Tab-while-a-question-loads-the-student-st` | `9bab2f082fd423e1e8b3f9b71ae6b9ff2d005bc01f0a3ce558219479887fa97b` | `da60c8a28dbd` | Q541 |
| `0044-A-power-asked-for-with-a-question-mark-is` | `17d9a8ce1ddbff9bc84231a02a582f0d2fdd7de57ecf68fe5ff3b2657ddd380b` | `52629ac55ba4` | Q541 |
| `0045-Rewards-a-button-that-waits-can-be-read.p` | `97e76d96f2401d4f4f6ea017d63fa0afb3959083ff4c677bf41a12d6a83588c9` | `040dcaf6755a` | Q541 |
| `0046-Set-F-02-WHAT-SET-A-LEAVES.patch` | `564e316182ba7028017067907bd2484cf937505349462823c200771d2504cfdb` | `d32823365aa2` | Q347 |
| `0047-Set-F-03-TEST-CHECKS-HEADINGS.patch` | `711d4736bb9d35ffb4f7ef24b4da508856ebb0297aba9e683c6e5f2040965cc1` | `327fe9f9a3e8` | O28, Q356 |
| `0048-Set-F-04-HOME-CARD-OWN-RETESTS.patch` | `092dc8084c6240d33f3bb013a0fe3fdaede21830e599412ddd6951eee911277f` | `4b747ca400fb` | T12 |
| `0049-Set-F-05-STUDENT-ASSIGNMENTS-OPENS.patch` | `e8c1b094eb480197826f55f75125a1465a71027c500b41ac67b3b3c9384de545` | `7cd51bf5c71d` | Q347 |
| `0050-Set-F-06-FAILURE-NOTICES-NOT-READ.patch` | `9440e7aea9394fe7cb55ca4dd78ba4cb83e861f02e25655d7b5fb7cb6d58e658` | `74321bdb42ee` | Q347 |
| `0051-Set-F-07-CASE-REVIEW-WORDS.patch` | `5c09ff5b1039da380f755f6f96081067c7b4ddea0ed89302fdb9e1fbc8d8d1c3` | `baf0be616942` | Q347 |
| `0052-Set-F-08-TEACHER-SCREEN-WORDS.patch` | `cc17c474295bec72c245066ff3ccb7ae65f9abe94e7cf41c48d3b91d2e03f32a` | `d1f059b20dc7` | Q347 |
| `0053-Set-F-09-NOT-ENOUGH-WORK-YET-WORDS.patch` | `d099fdcce1e9b432a768b8fe33fae3eefd23fac13add2f0ca1638c53f69bc583` | `a59d9d875eb5` | Q347, O25 |
| `0054-Set-F-10-GRADE-EXPORT-REASON-WORDS.patch` | `78f494d954f120a3bc5b419ad618d3010097c52aa0008642ad91d048f6e2b944` | `52bb3188a817` | T13 |
| `0055-Set-F-11-PROCTOR-MONITOR-WORDS.patch` | `855e5824c253490be2c62e724b0917ab501cc906701e82c4b0a451909d098f6c` | `1667b20036fd` | T14 |
| `0056-Set-F-13-S6-PRACTICE-IN-RECOVERY.patch` | `df6c408c93c5100cb7b006572ebe3829fac65c8490c22a0ba3f76a107407e017` | `0a08ded3624b` | S6 |
| `0057-Set-F-14-N96-SECTION-NAMES-WHOLE.patch` | `8bb3ff97a0860bd1e4ea877952910a844e02e773053fe3b49c21fc2040dd4ae4` | `025165a968f0` | none needed (switch off, no words) |
| `0058-The-case-review-s-two-places-on-supports-` | `4bf1345c6f1dc19abf8a0b9e345fa215cc31d6f701322454ea83815a26971f4e` | `09844cd3a1c7` | O51 |
| `0059-Ledger-The-case-review-s-two-places-on-su` | `33540d255766a2d7dce49c9bc00e73dbd2c7f300d1850edff68acafde01617d9` | `1169b9e65157` | O51 |
| `0060-HELD-a-content-upgrade-that-takes-out-the` | `7d4f7273e1f19e3c936ed08023af22d97c34adcc260df965cd561fced02a9e7d` | `45b8ff11649c` | Q541 |
| `0061-Switch-ledger-HELD-a-content-upgrade-that` | `760c198e30e6601890b54715e4c0709983e8ceb58f2470809c7be95f9a2c720a` | `3366fbc881c5` | Q541 |
| `0062-Case-review-does-not-call-a-lesson-Missin` | `0567df0e740329489eaa1492e6b5b776c4d126f3b43972509ce1a6822540f644` | `d2e46e3a9ee4` | Q541 |
| `0063-Ledger-Case-review-does-not-call-a-lesson` | `ed238ad3285e99446ee6c12830e41cbb665e601cf491674d89d8de52e971f749` | `5e01ce9beb6d` | Q541 |
| `0064-Set-F-01-TEST-CHECKS-TEN-LINES.patch` | `cd9826c352fee6d2c7aba38aa19fc7259f660d74899949d0aebf8d10fbe2da3a` | `f4038a50c157` | Q389, O28 |
| `0065-Gate-Rider-1-the-switch-off-as-shipped.pa` | `20f257bfca69d9d60673b86f35b3945a9f50ad986cd45691f37b5b48092857b5` | `e0bb50f80792` | O88, Q543 |
| `0066-Gate-Rider-2-the-server-s-own-marking-hel` | `9df3006402c46db1e56f4a792393a756814b9a46c18ca9c8978fe0f4826e0c6f` | `690f52c40608` | O88, Q543 |
| `0067-Gate-Rider-3-the-tool-its-question-check-` | `b42691c7d87f3b204e42410754004d871358d4a671e3fc2d4eb2ce429412a1c8` | `123f8adfbfae` | O88, Q543 |
| `0068-Gate-Rider-6-the-ride-stays-in-view.patch` | `5878fed9191cf88a27cf21abf416c85c64c32ef80489b2e8c6b0ef8997eec58d` | `6695e948fec8` | O88, Q543 |
| `0069-Gate-Rider-7-your-own-track.patch` | `9bb74fe7eb5fc26c82c7a92f420e0eb3120195cbb4f95d8da84fd82af975c4a4` | `1cc15e187806` | O88, Q543 |
| `0070-Gate-Rider-8-the-method-line-by-line.patc` | `aab5608b75d41137a8ba57cff8c0053340c8c5c55728e1a9697b35db641423bc` | `4f55c25dee79` | O88, Q543 |
| `0071-Gate-Rider-9A-right-in-the-real-app.patch` | `1ff7b3bbcdef78d6702778752bf8ecb7c1a20401c60d77f7eda1a70d8f413477` | `8c8c3b9d9a51` | O88, Q543 |
| `0072-Gate-Rider-9B-the-ride.patch` | `c3c940641b88031565f52e4d2619697efea492a6b0ae7407230956f448e85f49` | `c05b37176355` | O88, Q543 |
| `0073-Gate-Rider-9C-room-on-every-screen.patch` | `d323a1bbab8c5f6a21dc1fe8180d5d5b4e59f77e83b2ea61d46e282f6968bb5c` | `20100fc96154` | O88, Q543 |
| `0074-Gate-Rider-9D-the-note-on-the-method.patc` | `ffbf60d1e219001df9ef49df94672f22ac925b84caac72726933be9c5594105b` | `b3c597ef499a` | O88, Q543 |
| `0075-Gate-Rider-9E-Check-my-work-where-a-press` | `14e8bb50b2587390bd62f57f90a264bd15a73f4f813bd98a1bd0be679c330dc1` | `e259866f7374` | O88, Q543 |
| `0076-Gate-Rider-9F-Start-over-keeps-the-keyboa` | `4763a7a9074b23e05351aac8310f91d5b832db1218838ea41bab3bbc011f60f2` | `f4d952281168` | O88, Q543 |
| `0077-Gate-Rider-9G-the-scroll-check-no-longer-` | `346d1f9828373b278ece2e1c0600baaaaf9ac33f71688ffb02507d4e00162d88` | `ef2b2e8438df` | O88, Q543 |
| `0078-Gate-Rider-5-a-lesson-with-no-exit-ticket` | `b82b93f2cab81215ac9d18773d3521cca6269f53cd9d1748ff51d1a15f8617e2` | `da64ec083024` | O88, Q543 |
| `0079-Gate-Rider-10-with-nothing-moved-Submit-i` | `d003cd83285a40b1b7eda19aebe69d3d5fd8967e4732cb5b933e5d87e024b630` | `e2a9f7f5597e` | O88, Q543 |
| `0080-Gate-Rider-its-switch-ledger-records-join` | `e47832e21fedcb39e5ced9d621f034e0f6949d872798a0656e78de8e9d4fcdf2` | `2549d733783c` | O88, Q543 |
| `0081-WORKFLOW-CI-runs-the-check-that-a-Learnin` | `bc01aab5e86810bccc99c252f13a387432f01c7b434d263ec500eb577e5d5b33` | `0ff6b2c8a6db` | Q541 |
| `0082-WORKFLOW-Gate-Rider-4-its-browser-checks-` | `cc382c72b55afebc58ab4a1840bee9eb48dbd56038e7f3cad348c38dd8cdaee7` | `9c36f89b1439` | O88, Q543 |
