# Track 3, a sleek, consistent look: the one line, in landing order

**This line sits on track 2's end as it was delivered:** tree `52129c8e3dc37d334884b4c4ea6ecda3482ee113`. Track 2's audits and its whole suite are not all through. If that tree moves, this line is cut again. Track 2 has since put two more patches after piece 3 (08 and 09, the teacher's Home; its end is `2c2edc94cf27`). They change no file of this line, and by the lead's word of 20:41 UTC this line stays on `52129c8e3dc3`.

To build that tree, on commit `c7d76ab2144fbb693adca84636d7f500e1953a82` (`claude/lane-after-release-set`), with `git apply --index`:

1. `slice-patches/track-first-day/` 01 to 04, on `claude/lane-new-teacher-first-day`: tree `78f0e0246c86`.
2. `slice-patches/hide-switched-off-tools/on-track-first-day/`, its three in its README's order, on `claude/lane-hide-switched-off-tools` at `d97ba0df6`: tree `52129c8e3dc3`.

Then plain `git am slice-patches/track-sleek-look/00*.patch`. The switch ledger is measured from `c7d76ab2144f` in one step: 0 at each of the three ends below.

| Row | Files | End tree |
| --- | --- | --- |
| 59, website and tests only, nothing under `functions/` | 0001 to 0059 | `e9e8cede68c1452ee964b40b58ca8457d1668893` |
| 59, with server files: the content upgrade, the late-work words, ten lines of the Test checks, Gate Rider whole | 0060 to 0080 | `ba48e1b1d1476f7dc3fbf05686a2c64d22f84378` |
| 59, WORKFLOW, for the integrator to place | 0081, 0082 | **`457b4852f7d40454165cd588bf21c9ac874facc0`** |
| 39, then 30, then 60 | to come | |

**State, 29 December 2026, 20:42 UTC: NOT FINAL. No suite has run on this tree yet.** Queued: first-load numbers, lint, `tests/tools`, the whole platform suite on the end and on the website-only end. Emulator suites and browser jobs: not run.

## Row 59

- **None of the 82 is dropped:** neither the base nor track 2 holds any of them.
- **One line of code met track 2:** 0026, the sentence about recalculating live grades in `AssignmentQuestionEditorBase.jsx`. Track 2 keeps two versions of it, for a district with Google Classroom and one without; both now say Grade Export. Track 2's table of its own places (`hideSwitchedOffPlaces.json`) is printed again: those two lines and no other.
- **What an audit reads, against `../fourth-set-on-main-e621c17f/`:** 0026, and ledger records in 0016, 0022, 0027, 0042, 0051, 0053 and 0063. Every other file has the same changed lines; some sit at a new place.
- **The numbers moved after 0027.** The Grade Export reasons, 0060 in the older folder, are **0054** here.
- **The integrator's words stand:** its student-ID, Review and lesson-saving lines were read beside the set's in the nine source files both change. No line meets.
- **Server functions, release order, and the switch each part waits for:** as in the older folder's README. Gate Rider ships with its switch off. The rest has no switch and rests on the owner's yes in the table. X6 (a pasted reply cannot mark an exit ticket) is still open; if no, 0019 to 0023 need a new cut.

The last column is the question the piece was approved under. A merge is still asked by the integrator.

| File | sha256 | Tree | Owner |
| --- | --- | --- | --- |
| `0001-The-question-editor-shows-each-question-a` | `37ce843acb8fd40a4de2dbe30b6e06099281a4888d4ce1c1ce8d1e504ed2df68` | `e6615f55ef00` | Q541 |
| `0002-Switch-ledger-The-question-editor-shows-e` | `a9b3d42a2285daa9f5221dc77b244d78ed443ea1f721c0cee3c4ad52627192e4` | `b28e084b02b1` | Q541 |
| `0003-The-question-editor-counts-its-questions-` | `b10fc2d35165eedf44c3a640b621415bd7f4a6ceabc3a29bf241f494ab5466a9` | `6d70a61bf79f` | Q541 |
| `0004-Switch-ledger-The-question-editor-counts-` | `3c7fb86f5a33fa3eed3815f4ad71cf13e03add772d25c31045902baa0333d5b2` | `9edeac67c774` | Q541 |
| `0005-HELD-the-window-where-a-grade-is-changed-` | `7c20bc6051e0a59b5085ae70591ad3617d67de9df37e23c218b40dbdd35ddca8` | `c0c53ada5773` | Q541 |
| `0006-Switch-ledger-HELD-the-window-where-a-gra` | `50b4197eda18eda5f50ba244cf1358caa54bc1e55e647e2304eb0b96f333e64c` | `8949333216eb` | Q541 |
| `0007-HELD-a-student-s-Learning-Profile-names-t` | `7604d74598acd9566617dc391c9455cb6afb0838517a9d5dc8764c78ff976456` | `259a449ec5cf` | Q541 |
| `0008-Switch-ledger-HELD-a-student-s-Learning-P` | `3a85a041053c479a7eecff1fb0c960c7354411625e42da4ea5df136d4ad95341` | `9919ff0ff5db` | Q541 |
| `0009-HELD-the-case-review-names-each-kind-of-q` | `89fe33a191e5206e43f5f1349ea8d6db5d0f63ab8d1318fe2302979b2bed20ac` | `cede278aa960` | Q541 |
| `0010-Switch-ledger-HELD-the-case-review-names-` | `e54bfa5d182b0e2b1b827876d50886b196489d435965826530adf186c89d0e2e` | `6422ef37667f` | Q541 |
| `0011-The-Library-s-filters-say-which-one-is-on` | `22fb5e325d4a2f5eaa33cfa0254f616cc0bd45f6053c13287443e4033d9a359f` | `18464c9fbdbf` | Q541 |
| `0012-Switch-ledger-The-Library-s-filters-say-w` | `0658ee54fa6144a17b9f2cd900c15e9ef76fb30d3a1561a1cd82f8af0cad1e44` | `ad9916cecf1f` | Q541 |
| `0013-A-blocked-clipboard-is-said-in-a-teacher-` | `9fec07ca0ce88370b2ed3eb7622878d7d742bb0de7b6bb2cbcbb2a9f93b718c5` | `690b67809c7f` | Q541 |
| `0014-Switch-ledger-A-blocked-clipboard-is-said` | `9d5bfc1f034cc59e517d7be3acdedb6c15bf34351c1b4c265348827154c94873` | `645d38304c23` | Q541 |
| `0015-The-Repair-Centers-say-which-question-a-r` | `f6b74ad78859c64303630c762578cef20d17de67f70fc2e3a1f64ba530b6a7b8` | `625e2ab83151` | Q541 |
| `0016-Switch-ledger-The-Repair-Centers-say-whic` | `83ec1a75250cabd25d0c31cd3f9b9d984bbd28a7adbbeddc7863710a01dc2b7f` | `3b082564a015` | Q541 |
| `0017-An-unfinished-upload-s-Repair-Center-show` | `8997f9e8c72f8b346efe912b5e81264d9375e89ad3273acc6ad545fc9a408ae1` | `619bdc4b46d7` | Q541 |
| `0018-Switch-ledger-An-unfinished-upload-s-Repa` | `a3714cfaa6433c4882fdd09995caee42fd613bae29c727ea46f7cfebaf8bdd16` | `792b90c83123` | Q541 |
| `0019-A-pasted-AI-replacement-keeps-the-questio` | `03dbe463a1a3913cf088b346dcba167be32372198c10ba8c9eb6ecd1ce6a4909` | `cd7674712f11` | Q541; X6 still open |
| `0020-Switch-ledger-A-pasted-AI-replacement-kee` | `d083e3483cdd63e04ba10145b371c07e7e534635a56deabd8317fde26e66d3ff` | `f06430dbe1ab` | Q541; X6 still open |
| `0021-The-Repair-Center-s-import-refuses-a-repl` | `385d2cb3a961e5b95ecab76b4d3ac97f75498bfebe92b4fc144e2645bbc5cf41` | `62af4313a65c` | Q541; X6 still open |
| `0022-Switch-ledger-The-Repair-Center-s-import-` | `28d6907adc38652ee328cae7ec33feb649c24f2e1389996544d327c57e0547be` | `ce85ec5edb8e` | Q541; X6 still open |
| `0023-Switch-ledger-the-records-of-two-stacked-` | `db7f41cbe7e2ded95268599e5ee917d2b494c523fadd909eaa402367c561fc81` | `884ed0e1503a` | Q541; X6 still open |
| `0024-Putting-an-exit-ticket-back-says-its-timi` | `b9a5709cabc955c08d7a9b31716cb7a35f9cdbfd97b3e5aa1bf3a55235ec864e` | `732b36e9c8ce` | Q541 |
| `0025-Switch-ledger-Putting-an-exit-ticket-back` | `4d209e269fd6eb52fca5406978a1b2d7d6511d6264b41dc7f2085c64b783378d` | `3dc86f52a37a` | Q541 |
| `0026-The-question-editor-names-the-Grade-Expor` | `70bca904a0cd0225fd6a88cf82780d732e275687346e02690e78a2cb1127b807` | `d51f3658502b` | Q541 |
| `0027-Switch-ledger-The-question-editor-names-t` | `84313ac8e0b05052005a5b390aeab50dd16c38ec150c4297262787c5bfcb03aa` | `409255383416` | Q541 |
| `0028-In-the-new-teacher-view-a-shared-button-k` | `9fdf252926637bc2c3bb520a1aa789d88aec068328ad45ae62cc57c6e8e8f24f` | `aa087af22945` | Q541 |
| `0029-The-new-teacher-view-walk-set-1-a-strip-t` | `274d3917e7a9871711176b3aa8200d27e95c26ec3183ff2f02f37ad8c9aa26dc` | `803a1b30643e` | Q541 |
| `0030-The-mastery-matrix-says-its-percentages-a` | `eb92a95ad5cbf75b9734b99b53f888c8d90cb661be3856af5f26509114be4c84` | `41d701104ed5` | Q541 |
| `0031-Ledger-The-mastery-matrix-says-its-percen` | `2bb0790199be31ee74b8657dc8df53567e31aefc61e773c939fce2c9f1c42c2c` | `0109f6ea8cc1` | Q541 |
| `0032-The-Action-Center-s-button-to-Grade-Expor` | `68523665d536224c8361b07781bad5c2821a1d6c03e1529a1fa4a3a2d225e800` | `50aee477d395` | Q541 |
| `0033-Ledger-The-Action-Center-s-button-to-Grad` | `fa1fb1aa85fcbef094ea70ccb8167c69d801754ad4928f3dcef1dcd2f547ccbc` | `415146e71979` | Q541 |
| `0034-The-Action-Center-s-sentence-calls-Grade-` | `285298fcfaa694b5a85d36aa97241797d43f4dc1fcf6f4c6ae8860639a1cf7f9` | `7de709dcabb8` | Q541 |
| `0035-Ledger-The-Action-Center-s-sentence-calls` | `edef1cf96bb5fcb6603fb8e32bab58f6de8059264a1db2db239f633e4cb12631` | `62db29a59746` | Q541 |
| `0036-The-Learning-Profile-fits-a-phone.patch` | `8f3797f6b0eb2093b42e038f7da7e838ecd14c99cecc72675a940101ac9e91df` | `bc717c619ad1` | Q541 |
| `0037-The-Learning-Profile-keeps-DOK-and-its-nu` | `efebfd9ab3558aad1cff3232fc4f842b11e0e2d64c34c583992587c3dc1c1c6e` | `e5db7ac03127` | Q541 |
| `0038-The-equation-box-says-Your-answer-not-the` | `097a35537e68ac801f914cb87fc4e2588e59329bf2992eb88db25e2da26c29d7` | `75b2541a98f3` | Q541 |
| `0039-Radical-Workshop-two-factors-stay-on-one-` | `ee214cd8c76462c5252eb78327c6ccfb258aa214b9dd1c37ac15e1a3fbb855ec` | `7e9356f47df3` | Q541 |
| `0040-An-interval-is-drawn-with-both-its-ends.p` | `1bd104553015799ada35df6e5cc84297e6e1dab691c5ddb56a4b52a5899573d9` | `05599c9328ed` | Q541 |
| `0041-My-Math-Path-says-what-to-do-when-the-ser` | `9841fb1c898896d91474373e85897334456e1fb08200a3240a12b9afd13c04a6` | `18abf89259b4` | Q541 |
| `0042-Grades-a-Test-not-taken-yet-has-nothing-r` | `58f19ee0d1dbc410493048a8dda4fb7cedb6556393894809cd76a40788cacb68` | `9f614d457813` | Q541 |
| `0043-Tab-while-a-question-loads-the-student-st` | `56d069509abe69c52da417e133c152b7500bdbce9cdfeaf22caa69a526836638` | `8f816a2f42a7` | Q541 |
| `0044-A-power-asked-for-with-a-question-mark-is` | `ecdd6f5feb1e92973117b1787540ef1f9df1a8586e8734d1f853f2f419ad79d5` | `a636534db173` | Q541 |
| `0045-Rewards-a-button-that-waits-can-be-read.p` | `1247e719e16f5bfa5620c7703fd08779377b61a62c49b87ba954c4d0840e979b` | `2b757711a76c` | Q541 |
| `0046-Set-F-02-WHAT-SET-A-LEAVES.patch` | `8e1da0d6bfc7cb1b0d82a32d83a18579ffbef9c718476e10f59f68f973d38c37` | `7c254ccc5f1c` | Q347 |
| `0047-Set-F-03-TEST-CHECKS-HEADINGS.patch` | `f1045f1e400002a66e895bba2f7d00c8d1fee0059ce3eceae034be8cc215794b` | `b6018ce8db68` | O28, Q356 |
| `0048-Set-F-04-HOME-CARD-OWN-RETESTS.patch` | `776e674dff485542161cbef16179544b3f03e3f1d20a72d43423905ddfb8e43a` | `2652d3254480` | T12 |
| `0049-Set-F-05-STUDENT-ASSIGNMENTS-OPENS.patch` | `5f0dc400a6d4054a288f85135f1de92b6eb302463b9b9bdadc0ed4570d3e87bd` | `bd800723e2d6` | Q347 |
| `0050-Set-F-06-FAILURE-NOTICES-NOT-READ.patch` | `f8351da8720decc56ce6fe398cdedeb925bededfe6b5d1753c449c608426853d` | `5622b94a3072` | Q347 |
| `0051-Set-F-07-CASE-REVIEW-WORDS.patch` | `93f86764f9275b094f28528d601124e9d5cc90f7ad12aaf659f74af81d4fb325` | `cf4891fea65e` | Q347 |
| `0052-Set-F-08-TEACHER-SCREEN-WORDS.patch` | `518294dce1c9243f9ec83c4dfb071dbc2f07d6338b97ede4a061739cd6963df3` | `4fab0fd348ee` | Q347 |
| `0053-Set-F-09-NOT-ENOUGH-WORK-YET-WORDS.patch` | `b2e57339ea684ef216f670b39534a0eb81570fbe7d152bd9b7effb4180593094` | `8e724b746bbd` | Q347, O25 |
| `0054-Set-F-10-GRADE-EXPORT-REASON-WORDS.patch` | `2b76763edc7642fced77aa6347a87b957ca0b510dfe5e0e8e586318bd8e5b354` | `551d8ab3a4da` | T13 |
| `0055-Set-F-11-PROCTOR-MONITOR-WORDS.patch` | `67c7aa0bd62e3e94b947e5a9bf5ae221a81f9294cd6b25c778d4be9e70c152be` | `6ee450ea3326` | T14 |
| `0056-Set-F-13-S6-PRACTICE-IN-RECOVERY.patch` | `e8983e9492fb1b04ec2a21bd9133624e59ecc48c536448cdfbeb0e93ca5a62ee` | `a42e30eb2edd` | S6 |
| `0057-Set-F-14-N96-SECTION-NAMES-WHOLE.patch` | `8932505d7349540dbe3ff3e6f8a05e370792efa5b4c4ab8557db9e0ae084a6ed` | `d37e0af392c3` | none needed (switch off, no words) |
| `0058-The-case-review-s-two-places-on-supports-` | `1b22aef8160de0ab07ab3396d09242712570f14d1fe18a71c52586fb6feef84b` | `3ba46452481f` | O51 |
| `0059-Ledger-The-case-review-s-two-places-on-su` | `9ac88110aef44f390ffa1fd2258fd1b38057519ae71f715f64ceef780330bbd4` | `e9e8cede68c1` | O51 |
| `0060-HELD-a-content-upgrade-that-takes-out-the` | `17267c9d95b24b245125d829e362c41cfe53b334b564e55ce0d4ecde9d97f364` | `d464288b1f36` | Q541 |
| `0061-Switch-ledger-HELD-a-content-upgrade-that` | `e4727892c33f8b2c4097512403e48e93a33f20e77be6a9026055ac46f7d2e7c7` | `86830d743109` | Q541 |
| `0062-Case-review-does-not-call-a-lesson-Missin` | `47ae1e03ee8729548e3b11d864e93db9eb213a68c50c3978eede7caff162f30d` | `5cbe1e542195` | Q541 |
| `0063-Ledger-Case-review-does-not-call-a-lesson` | `64b3a2d33539cb81e938f7bfd3623744442ff51ee802261ee29cfc616d251fb1` | `f5862180b2a7` | Q541 |
| `0064-Set-F-01-TEST-CHECKS-TEN-LINES.patch` | `6e57ef57296fc8ed1d433a03e5a82b8055049857575bf4dbf27b6b3afec25aa4` | `ba27e86e6c65` | Q389, O28 |
| `0065-Gate-Rider-1-the-switch-off-as-shipped.pa` | `75358ef02c8435582087ffe3a9d557a3562ccacb38579b62f2cb53f6f27a4f80` | `0e2c0a7b1208` | O88, Q543 |
| `0066-Gate-Rider-2-the-server-s-own-marking-hel` | `ad3072a5c6a6a78b296c219c1948d4d432d73237d662180c6c38cfd7074be681` | `2bfe9505ce4a` | O88, Q543 |
| `0067-Gate-Rider-3-the-tool-its-question-check-` | `a875248e7a6fc28d51cfbb4cc4e99f32356d75673535df7f1174128741e3eb8b` | `cdfa3714f767` | O88, Q543 |
| `0068-Gate-Rider-6-the-ride-stays-in-view.patch` | `49c4b584b03baedccd9fe6faf8ab441b15bc11f80f7d678b99452a9047c04264` | `2c9b495dc070` | O88, Q543 |
| `0069-Gate-Rider-7-your-own-track.patch` | `d1c9c345222517ad1129b82fad5d292f1ebaf1204c9e3c967788ec85fc615677` | `5da39b0aace2` | O88, Q543 |
| `0070-Gate-Rider-8-the-method-line-by-line.patc` | `f5dd135e503b4761d3bd40cbf9f63064da0e62eaa0dcb90afabe3993b7d61db3` | `a73503b01518` | O88, Q543 |
| `0071-Gate-Rider-9A-right-in-the-real-app.patch` | `afd0652b3fa8ea7f3672a6ad7d93ef24aa183e89dbfe1ec3a1debcc3adfb9bb0` | `7ddd7a735c2e` | O88, Q543 |
| `0072-Gate-Rider-9B-the-ride.patch` | `2685518d816841e553f3e326fa7e11b36d880db2051845659e28ac87ef630778` | `a4d13541297a` | O88, Q543 |
| `0073-Gate-Rider-9C-room-on-every-screen.patch` | `3f94281a79867969b4511f9d6f0051cbb746da29e23eee57f1ce0947b909b5da` | `eda073a4f1f4` | O88, Q543 |
| `0074-Gate-Rider-9D-the-note-on-the-method.patc` | `66a2f4e7b28e9796f0197b74fd5a42d0d5cce1734a3e72de7e55d4640cabfc23` | `e034c1cbb599` | O88, Q543 |
| `0075-Gate-Rider-9E-Check-my-work-where-a-press` | `8c6b143d238058092292d78136820da42cf504e7ee5a0290f909d06ddb4ec27f` | `5cbaf109e08a` | O88, Q543 |
| `0076-Gate-Rider-9F-Start-over-keeps-the-keyboa` | `33b146534d2282b076db1688a110fa8eb31278b19ded7714f176fc3b144f0b7a` | `d1d701c00450` | O88, Q543 |
| `0077-Gate-Rider-9G-the-scroll-check-no-longer-` | `ce2617a144ad6787b8552e99ea42ea33328a2f003ae511941892444b20b1d4c1` | `64c61331d88e` | O88, Q543 |
| `0078-Gate-Rider-5-a-lesson-with-no-exit-ticket` | `5b3eede78b400a034d36bcfed2b006e94bb97040a4e35fae2361b0fa3a743fc5` | `1f051ab16951` | O88, Q543 |
| `0079-Gate-Rider-10-with-nothing-moved-Submit-i` | `d93ab2a7b2ee6dd32cec14f0edac5de9f1db21cfa541fa5335fcd16ac9138a92` | `22d5cbd06605` | O88, Q543 |
| `0080-Gate-Rider-its-switch-ledger-records-join` | `8a81e5eda6dd8f3d774cae2bc81ea0cbc80a6a757b20949812f5fe089b02a7ba` | `ba48e1b1d147` | O88, Q543 |
| `0081-WORKFLOW-CI-runs-the-check-that-a-Learnin` | `fef5b7683464007949aadfececcec6548848c19bb51aebbce7dddea5bb71b4c9` | `051767a57abd` | Q541 |
| `0082-WORKFLOW-Gate-Rider-4-its-browser-checks-` | `d138b201ade88e871c1edf937ee6992c8691836943d3e045ab6286e9d9c8b7b1` | `457b4852f7d4` | O88, Q543 |
