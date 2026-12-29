# Track 3, a sleek, consistent look: the one line, in landing order

**This line sits on track 2's line after its patch 07:** tree `963fba04c65b2bd15da8e084a63ef662b59596b6`. To build it, on commit `c7d76ab2144fbb693adca84636d7f500e1953a82` (`claude/lane-after-release-set`), `git apply --index` files 01 to 07 of `slice-patches/track-first-day/`, on `claude/lane-new-teacher-first-day` at `bb1058190`.

**Track 2 still moves; these 82 files have not.** Its audits are open. It moved from `52129c8e3dc3` to `963fba04c65b` in five files, none of them changed here, so every patch file and hash below stayed the same and only the trees are new. Its 08 and 09 change no file of this line either: with them in first, the three ends are `5f27e09d141b`, `a7ae9501ace6` and `20283d015529`, ledger 0.

Then plain `git am slice-patches/track-sleek-look/0*.patch`, and last the two `WORKFLOW-*.patch`, which are for the integrator to place. The switch ledger is measured from `c7d76ab2144f` in one step: 0 at each end below.

| Row | Files | End tree | With the two WORKFLOW patches after it |
| --- | --- | --- | --- |
| 59, website and tests only, nothing under `functions/` | 0001 to 0059 | `20c4d83509cd5d8eaf1a9849d2d9a36f5be96215` | |
| 59, with server files: the content upgrade, the late-work words, ten lines of the Test checks, Gate Rider whole | 0060 to 0080 | `eb64db1c63337a8f4544b0bc64ed5c211f6787f6` | `1430d38a3b0a418935eb7c34ae81449aea6a610a` |
| 39, the eleven, website only | 0081 to 0103 | `e54ed1843f92283a869cf81776b18f682741205d` | **`8405d596fa7692901e84e5e1cfd7278e2be788df`** |
| 30, then 60 | to come | | |

**State, 29 December 2026, 21:20 UTC: NOT FINAL. The whole suite has not run on this line.** By the lead's word it runs twice, once rows 30 and 60 are on: on the website-only end, and on the full end with the server pieces and the WORKFLOW patches. Emulator suites and browser jobs run on that full end. Until then each row has its near tests and the ledger; row 59's and 39's near tests, lint and first load are running on `8405d596fa76`.

On the bare base, row 59's earlier cut (`9c36f89b1439`, which will not land) had 15,317 tests pass and 0 red when its platform suite was stopped, unfinished.

**First load, gzip bytes, `measure.mjs`, sign-in / student Home / teacher Home** (track 2's 04 adds the 49 bytes under this line):

| Tree | Bytes | Against the tree under this line |
| --- | --- | --- |
| base `c7d76ab2144f` | 138,273 / 663,040 / 789,205 | |
| track 2 after 07, under this line | 138,273 / 663,040 / 789,254 | |
| 0059, website only | 138,273 / 663,029 / 787,323 | 0 / 11 smaller / 1,931 smaller |
| `8405d596fa76`, after 0103 and WORKFLOW | 138,273 / 663,029 / 787,323 | 0 / 11 smaller / 1,931 smaller |

Lint on `8405d596fa76`: 0.

## Row 59

- **Audit one, 29 December, 21:13 UTC: TAKE AS A WHOLE**, on the owner's yeses in the table (at `4ee2e8f4f2`; the patch files are the same since).

- **None of the 82 is dropped:** neither the base nor track 2 holds any of them.
- **One line of code met track 2:** 0026, the sentence about recalculating live grades in `AssignmentQuestionEditorBase.jsx`. Track 2 keeps two versions of it, for a district with Google Classroom and one without; both now say Grade Export. Track 2's table of its own places (`hideSwitchedOffPlaces.json`) is printed again: those two lines and no other.
- **What an audit reads, against `../fourth-set-on-main-e621c17f/`:** 0026, and ledger records in 0016, 0022, 0027, 0042, 0051, 0053 and 0063. Every other file has the same changed lines; some sit at a new place.
- **The numbers moved after 0027.** The Grade Export reasons, 0060 in the older folder, are **0054** here.
- **The integrator's words stand:** its student-ID, Review and lesson-saving lines were read beside the set's in the nine source files both change. No line meets.
- **Server functions, release order, and the switch each part waits for:** as in the older folder's README. Gate Rider ships with its switch off. The rest has no switch and rests on the owner's yes in the table. X6 (a pasted reply cannot mark an exit ticket) is still open; if no, 0019 to 0023 need a new cut.

## Row 39

As its lane sent it (`claude/lane-polish-fixes-question-screen` at `468a4b9125`, `slice-patches/track-sleek-look-row-39/`, 23 files): the same bytes and hashes, put in as 0081 to 0103. It applies with the WORKFLOW patches before it or after it, to the same tree. Its lane says: against the cut audit two took (`c8f34c47dd21`), only places in ledger records moved; 331 near test files, 3,196 tests, 0 red; first load unchanged. No switch: each piece shows as soon as it lands. If row 47 lands first, one ledger file (`QuestionEngine.jsx.json`) needs its record joined.

The last column is the question the piece was approved under. A merge is still asked by the integrator.

| File | sha256 | Tree | Owner |
| --- | --- | --- | --- |
| `0001-The-question-editor-shows-each-question-a` | `37ce843acb8fd40a4de2dbe30b6e06099281a4888d4ce1c1ce8d1e504ed2df68` | `bfbb7e5fdeb7` | Q541 |
| `0002-Switch-ledger-The-question-editor-shows-e` | `a9b3d42a2285daa9f5221dc77b244d78ed443ea1f721c0cee3c4ad52627192e4` | `e12c5184c55a` | Q541 |
| `0003-The-question-editor-counts-its-questions-` | `b10fc2d35165eedf44c3a640b621415bd7f4a6ceabc3a29bf241f494ab5466a9` | `9f26a0b4d45e` | Q541 |
| `0004-Switch-ledger-The-question-editor-counts-` | `3c7fb86f5a33fa3eed3815f4ad71cf13e03add772d25c31045902baa0333d5b2` | `85389296286e` | Q541 |
| `0005-HELD-the-window-where-a-grade-is-changed-` | `7c20bc6051e0a59b5085ae70591ad3617d67de9df37e23c218b40dbdd35ddca8` | `4e971b60d568` | Q541 |
| `0006-Switch-ledger-HELD-the-window-where-a-gra` | `50b4197eda18eda5f50ba244cf1358caa54bc1e55e647e2304eb0b96f333e64c` | `37a82da10d14` | Q541 |
| `0007-HELD-a-student-s-Learning-Profile-names-t` | `7604d74598acd9566617dc391c9455cb6afb0838517a9d5dc8764c78ff976456` | `8ce52d350322` | Q541 |
| `0008-Switch-ledger-HELD-a-student-s-Learning-P` | `3a85a041053c479a7eecff1fb0c960c7354411625e42da4ea5df136d4ad95341` | `ce61ae28f552` | Q541 |
| `0009-HELD-the-case-review-names-each-kind-of-q` | `89fe33a191e5206e43f5f1349ea8d6db5d0f63ab8d1318fe2302979b2bed20ac` | `a7ea681a6b54` | Q541 |
| `0010-Switch-ledger-HELD-the-case-review-names-` | `e54bfa5d182b0e2b1b827876d50886b196489d435965826530adf186c89d0e2e` | `968c5db3fea3` | Q541 |
| `0011-The-Library-s-filters-say-which-one-is-on` | `22fb5e325d4a2f5eaa33cfa0254f616cc0bd45f6053c13287443e4033d9a359f` | `540956720295` | Q541 |
| `0012-Switch-ledger-The-Library-s-filters-say-w` | `0658ee54fa6144a17b9f2cd900c15e9ef76fb30d3a1561a1cd82f8af0cad1e44` | `82eea174bbdc` | Q541 |
| `0013-A-blocked-clipboard-is-said-in-a-teacher-` | `9fec07ca0ce88370b2ed3eb7622878d7d742bb0de7b6bb2cbcbb2a9f93b718c5` | `5997888793f8` | Q541 |
| `0014-Switch-ledger-A-blocked-clipboard-is-said` | `9d5bfc1f034cc59e517d7be3acdedb6c15bf34351c1b4c265348827154c94873` | `aef63a99d7f5` | Q541 |
| `0015-The-Repair-Centers-say-which-question-a-r` | `f6b74ad78859c64303630c762578cef20d17de67f70fc2e3a1f64ba530b6a7b8` | `c23be62dc990` | Q541 |
| `0016-Switch-ledger-The-Repair-Centers-say-whic` | `83ec1a75250cabd25d0c31cd3f9b9d984bbd28a7adbbeddc7863710a01dc2b7f` | `6539992dc1ac` | Q541 |
| `0017-An-unfinished-upload-s-Repair-Center-show` | `8997f9e8c72f8b346efe912b5e81264d9375e89ad3273acc6ad545fc9a408ae1` | `5c45999367ad` | Q541 |
| `0018-Switch-ledger-An-unfinished-upload-s-Repa` | `a3714cfaa6433c4882fdd09995caee42fd613bae29c727ea46f7cfebaf8bdd16` | `a41df482120c` | Q541 |
| `0019-A-pasted-AI-replacement-keeps-the-questio` | `03dbe463a1a3913cf088b346dcba167be32372198c10ba8c9eb6ecd1ce6a4909` | `a190adc04341` | Q541; X6 still open |
| `0020-Switch-ledger-A-pasted-AI-replacement-kee` | `d083e3483cdd63e04ba10145b371c07e7e534635a56deabd8317fde26e66d3ff` | `1775b432657f` | Q541; X6 still open |
| `0021-The-Repair-Center-s-import-refuses-a-repl` | `385d2cb3a961e5b95ecab76b4d3ac97f75498bfebe92b4fc144e2645bbc5cf41` | `963a4ddbde7d` | Q541; X6 still open |
| `0022-Switch-ledger-The-Repair-Center-s-import-` | `28d6907adc38652ee328cae7ec33feb649c24f2e1389996544d327c57e0547be` | `125e113941d9` | Q541; X6 still open |
| `0023-Switch-ledger-the-records-of-two-stacked-` | `db7f41cbe7e2ded95268599e5ee917d2b494c523fadd909eaa402367c561fc81` | `c1896be78f22` | Q541; X6 still open |
| `0024-Putting-an-exit-ticket-back-says-its-timi` | `b9a5709cabc955c08d7a9b31716cb7a35f9cdbfd97b3e5aa1bf3a55235ec864e` | `650bd40086fa` | Q541 |
| `0025-Switch-ledger-Putting-an-exit-ticket-back` | `4d209e269fd6eb52fca5406978a1b2d7d6511d6264b41dc7f2085c64b783378d` | `10b8f03706b7` | Q541 |
| `0026-The-question-editor-names-the-Grade-Expor` | `70bca904a0cd0225fd6a88cf82780d732e275687346e02690e78a2cb1127b807` | `7b823e40548e` | Q541 |
| `0027-Switch-ledger-The-question-editor-names-t` | `84313ac8e0b05052005a5b390aeab50dd16c38ec150c4297262787c5bfcb03aa` | `7dbd8aa19f78` | Q541 |
| `0028-In-the-new-teacher-view-a-shared-button-k` | `9fdf252926637bc2c3bb520a1aa789d88aec068328ad45ae62cc57c6e8e8f24f` | `df08b7952ecb` | Q541 |
| `0029-The-new-teacher-view-walk-set-1-a-strip-t` | `274d3917e7a9871711176b3aa8200d27e95c26ec3183ff2f02f37ad8c9aa26dc` | `f6f30708fb72` | Q541 |
| `0030-The-mastery-matrix-says-its-percentages-a` | `eb92a95ad5cbf75b9734b99b53f888c8d90cb661be3856af5f26509114be4c84` | `257e62124868` | Q541 |
| `0031-Ledger-The-mastery-matrix-says-its-percen` | `2bb0790199be31ee74b8657dc8df53567e31aefc61e773c939fce2c9f1c42c2c` | `19dafe34bfb8` | Q541 |
| `0032-The-Action-Center-s-button-to-Grade-Expor` | `68523665d536224c8361b07781bad5c2821a1d6c03e1529a1fa4a3a2d225e800` | `b6b1db0d8248` | Q541 |
| `0033-Ledger-The-Action-Center-s-button-to-Grad` | `fa1fb1aa85fcbef094ea70ccb8167c69d801754ad4928f3dcef1dcd2f547ccbc` | `da47623c95c9` | Q541 |
| `0034-The-Action-Center-s-sentence-calls-Grade-` | `285298fcfaa694b5a85d36aa97241797d43f4dc1fcf6f4c6ae8860639a1cf7f9` | `f959203d23cf` | Q541 |
| `0035-Ledger-The-Action-Center-s-sentence-calls` | `edef1cf96bb5fcb6603fb8e32bab58f6de8059264a1db2db239f633e4cb12631` | `6f08324b3dd5` | Q541 |
| `0036-The-Learning-Profile-fits-a-phone.patch` | `8f3797f6b0eb2093b42e038f7da7e838ecd14c99cecc72675a940101ac9e91df` | `d4d3850e4a80` | Q541 |
| `0037-The-Learning-Profile-keeps-DOK-and-its-nu` | `efebfd9ab3558aad1cff3232fc4f842b11e0e2d64c34c583992587c3dc1c1c6e` | `2190736c7a1e` | Q541 |
| `0038-The-equation-box-says-Your-answer-not-the` | `097a35537e68ac801f914cb87fc4e2588e59329bf2992eb88db25e2da26c29d7` | `ed20b11f2567` | Q541 |
| `0039-Radical-Workshop-two-factors-stay-on-one-` | `ee214cd8c76462c5252eb78327c6ccfb258aa214b9dd1c37ac15e1a3fbb855ec` | `fa79bbb5d976` | Q541 |
| `0040-An-interval-is-drawn-with-both-its-ends.p` | `1bd104553015799ada35df6e5cc84297e6e1dab691c5ddb56a4b52a5899573d9` | `4b9dbed1b740` | Q541 |
| `0041-My-Math-Path-says-what-to-do-when-the-ser` | `9841fb1c898896d91474373e85897334456e1fb08200a3240a12b9afd13c04a6` | `4dcbca0fc60f` | Q541 |
| `0042-Grades-a-Test-not-taken-yet-has-nothing-r` | `58f19ee0d1dbc410493048a8dda4fb7cedb6556393894809cd76a40788cacb68` | `093b5c46d355` | Q541 |
| `0043-Tab-while-a-question-loads-the-student-st` | `56d069509abe69c52da417e133c152b7500bdbce9cdfeaf22caa69a526836638` | `3fc636ca3de4` | Q541 |
| `0044-A-power-asked-for-with-a-question-mark-is` | `ecdd6f5feb1e92973117b1787540ef1f9df1a8586e8734d1f853f2f419ad79d5` | `d069e3047592` | Q541 |
| `0045-Rewards-a-button-that-waits-can-be-read.p` | `1247e719e16f5bfa5620c7703fd08779377b61a62c49b87ba954c4d0840e979b` | `896ee5c9519f` | Q541 |
| `0046-Set-F-02-WHAT-SET-A-LEAVES.patch` | `8e1da0d6bfc7cb1b0d82a32d83a18579ffbef9c718476e10f59f68f973d38c37` | `788ddfd0e4f7` | Q347 |
| `0047-Set-F-03-TEST-CHECKS-HEADINGS.patch` | `f1045f1e400002a66e895bba2f7d00c8d1fee0059ce3eceae034be8cc215794b` | `7109c18f7272` | O28, Q356 |
| `0048-Set-F-04-HOME-CARD-OWN-RETESTS.patch` | `776e674dff485542161cbef16179544b3f03e3f1d20a72d43423905ddfb8e43a` | `26115309e9c6` | T12 |
| `0049-Set-F-05-STUDENT-ASSIGNMENTS-OPENS.patch` | `5f0dc400a6d4054a288f85135f1de92b6eb302463b9b9bdadc0ed4570d3e87bd` | `568c6ebbc04e` | Q347 |
| `0050-Set-F-06-FAILURE-NOTICES-NOT-READ.patch` | `f8351da8720decc56ce6fe398cdedeb925bededfe6b5d1753c449c608426853d` | `0237ffceb982` | Q347 |
| `0051-Set-F-07-CASE-REVIEW-WORDS.patch` | `93f86764f9275b094f28528d601124e9d5cc90f7ad12aaf659f74af81d4fb325` | `12aea7021af7` | Q347 |
| `0052-Set-F-08-TEACHER-SCREEN-WORDS.patch` | `518294dce1c9243f9ec83c4dfb071dbc2f07d6338b97ede4a061739cd6963df3` | `49b4d0f66e0b` | Q347 |
| `0053-Set-F-09-NOT-ENOUGH-WORK-YET-WORDS.patch` | `b2e57339ea684ef216f670b39534a0eb81570fbe7d152bd9b7effb4180593094` | `25fb7027be70` | Q347, O25 |
| `0054-Set-F-10-GRADE-EXPORT-REASON-WORDS.patch` | `2b76763edc7642fced77aa6347a87b957ca0b510dfe5e0e8e586318bd8e5b354` | `7fd933c457e4` | T13 |
| `0055-Set-F-11-PROCTOR-MONITOR-WORDS.patch` | `67c7aa0bd62e3e94b947e5a9bf5ae221a81f9294cd6b25c778d4be9e70c152be` | `4a425116be85` | T14 |
| `0056-Set-F-13-S6-PRACTICE-IN-RECOVERY.patch` | `e8983e9492fb1b04ec2a21bd9133624e59ecc48c536448cdfbeb0e93ca5a62ee` | `ba4bbfa69777` | S6 |
| `0057-Set-F-14-N96-SECTION-NAMES-WHOLE.patch` | `8932505d7349540dbe3ff3e6f8a05e370792efa5b4c4ab8557db9e0ae084a6ed` | `4b8395be68ea` | none needed (switch off, no words) |
| `0058-The-case-review-s-two-places-on-supports-` | `1b22aef8160de0ab07ab3396d09242712570f14d1fe18a71c52586fb6feef84b` | `1ecb23915154` | O51 |
| `0059-Ledger-The-case-review-s-two-places-on-su` | `9ac88110aef44f390ffa1fd2258fd1b38057519ae71f715f64ceef780330bbd4` | `20c4d83509cd` | O51 |
| `0060-HELD-a-content-upgrade-that-takes-out-the` | `17267c9d95b24b245125d829e362c41cfe53b334b564e55ce0d4ecde9d97f364` | `fb36f6219655` | Q541 |
| `0061-Switch-ledger-HELD-a-content-upgrade-that` | `e4727892c33f8b2c4097512403e48e93a33f20e77be6a9026055ac46f7d2e7c7` | `913732b36b67` | Q541 |
| `0062-Case-review-does-not-call-a-lesson-Missin` | `47ae1e03ee8729548e3b11d864e93db9eb213a68c50c3978eede7caff162f30d` | `faaa55539e0f` | Q541 |
| `0063-Ledger-Case-review-does-not-call-a-lesson` | `64b3a2d33539cb81e938f7bfd3623744442ff51ee802261ee29cfc616d251fb1` | `fd5d308ae661` | Q541 |
| `0064-Set-F-01-TEST-CHECKS-TEN-LINES.patch` | `6e57ef57296fc8ed1d433a03e5a82b8055049857575bf4dbf27b6b3afec25aa4` | `e572dfa77fcc` | Q389, O28 |
| `0065-Gate-Rider-1-the-switch-off-as-shipped.pa` | `75358ef02c8435582087ffe3a9d557a3562ccacb38579b62f2cb53f6f27a4f80` | `b7099b0bf54d` | O88, Q543 |
| `0066-Gate-Rider-2-the-server-s-own-marking-hel` | `ad3072a5c6a6a78b296c219c1948d4d432d73237d662180c6c38cfd7074be681` | `9b1e1752a941` | O88, Q543 |
| `0067-Gate-Rider-3-the-tool-its-question-check-` | `a875248e7a6fc28d51cfbb4cc4e99f32356d75673535df7f1174128741e3eb8b` | `978847141844` | O88, Q543 |
| `0068-Gate-Rider-6-the-ride-stays-in-view.patch` | `49c4b584b03baedccd9fe6faf8ab441b15bc11f80f7d678b99452a9047c04264` | `c24ddc46eae9` | O88, Q543 |
| `0069-Gate-Rider-7-your-own-track.patch` | `d1c9c345222517ad1129b82fad5d292f1ebaf1204c9e3c967788ec85fc615677` | `e70f91799172` | O88, Q543 |
| `0070-Gate-Rider-8-the-method-line-by-line.patc` | `f5dd135e503b4761d3bd40cbf9f63064da0e62eaa0dcb90afabe3993b7d61db3` | `642658926679` | O88, Q543 |
| `0071-Gate-Rider-9A-right-in-the-real-app.patch` | `afd0652b3fa8ea7f3672a6ad7d93ef24aa183e89dbfe1ec3a1debcc3adfb9bb0` | `9d703267c1b8` | O88, Q543 |
| `0072-Gate-Rider-9B-the-ride.patch` | `2685518d816841e553f3e326fa7e11b36d880db2051845659e28ac87ef630778` | `87012e0282a4` | O88, Q543 |
| `0073-Gate-Rider-9C-room-on-every-screen.patch` | `3f94281a79867969b4511f9d6f0051cbb746da29e23eee57f1ce0947b909b5da` | `6bd8893be2fd` | O88, Q543 |
| `0074-Gate-Rider-9D-the-note-on-the-method.patc` | `66a2f4e7b28e9796f0197b74fd5a42d0d5cce1734a3e72de7e55d4640cabfc23` | `d543bb05e74b` | O88, Q543 |
| `0075-Gate-Rider-9E-Check-my-work-where-a-press` | `8c6b143d238058092292d78136820da42cf504e7ee5a0290f909d06ddb4ec27f` | `4074c79b6f66` | O88, Q543 |
| `0076-Gate-Rider-9F-Start-over-keeps-the-keyboa` | `33b146534d2282b076db1688a110fa8eb31278b19ded7714f176fc3b144f0b7a` | `40d26ba7bdf1` | O88, Q543 |
| `0077-Gate-Rider-9G-the-scroll-check-no-longer-` | `ce2617a144ad6787b8552e99ea42ea33328a2f003ae511941892444b20b1d4c1` | `29bcc5b05b2b` | O88, Q543 |
| `0078-Gate-Rider-5-a-lesson-with-no-exit-ticket` | `5b3eede78b400a034d36bcfed2b006e94bb97040a4e35fae2361b0fa3a743fc5` | `20e0de33f349` | O88, Q543 |
| `0079-Gate-Rider-10-with-nothing-moved-Submit-i` | `d93ab2a7b2ee6dd32cec14f0edac5de9f1db21cfa541fa5335fcd16ac9138a92` | `cf9e7e9edc87` | O88, Q543 |
| `0080-Gate-Rider-its-switch-ledger-records-join` | `8a81e5eda6dd8f3d774cae2bc81ea0cbc80a6a757b20949812f5fe089b02a7ba` | `eb64db1c6333` | O88, Q543 |
| `0081-STAAR-view-an-answer-box-takes-the-studen` | `f87ae5f275045efe6b2f069f21b07e56dc1f9392a4024c59098fa3c90c0fbaf6` | `638a7066b000` | Q356, item 4 (row 491) |
| `0082-Ledger-STAAR-view-an-answer-box-takes-the` | `984f946e7334372916fc8cc71055ac0c7a2e5f496990bd51bc9b6c83b90b358f` | `d55b9e0e912d` | Q356, item 4 (row 491) |
| `0083-The-regression-table-has-the-page-s-own-b` | `b77fa8c8cffb85f370136c2eba3dd91b332f96bc2cccee11da48774a07262228` | `93260323ecbb` | Q347 (rows 148, 229) |
| `0084-Ledger-The-regression-table-has-the-page-` | `b81689ef2dcd6286f440cc707e063d015f4956515b08b30fd50ef0cd9c7a9b09` | `c67947ff98f4` | Q347 (rows 148, 229) |
| `0085-In-dark-mode-the-sample-in-a-math-box-is-` | `336359bcce588279dad75b6b8db75bb602a0eb9fddcc164e2251e40d4313f4db` | `742f50e45dd5` | Q347 (rows 148, 229) |
| `0086-Ledger-In-dark-mode-the-sample-in-a-math-` | `85be13c55c30f6b1dcaff1afaabec3693554fcaff0a968ac11f741370a4085bd` | `1764c69973de` | Q347 (rows 148, 229) |
| `0087-A-STAAR-question-s-task-card-is-pinned-ri` | `4022a932245093c57532a7bc98209e3281de6206695b8277bd434221677788c1` | `49e102254d46` | Q3, group 15 (row 285) |
| `0088-Ledger-A-STAAR-question-s-task-card-is-pi` | `6676715c9dab7aeb88490d4838d4fd9a8fa65a6cdb8449659970fd205a351963` | `53ab649cdfd1` | Q3, group 15 (row 285) |
| `0089-Function-Operations-two-by-two-in-the-new` | `dc426eeaaff79c9bcbfa155d292bdb63bbe855e2a469efcc4ce4998e27845e83` | `61594eb33f11` | O75, group 3 |
| `0090-Ledger-Function-Operations-two-by-two-in-` | `963f84662bda3924dd97d8a76bb3bc4ffc7de124dfd35383b5c0b10f51106bd3` | `cd7528be0846` | O75, group 3 |
| `0091-Mapping-diagram-the-circles-sit-in-the-mi` | `4ea6a85101970ec3ff385752687ce3d455057b266642b8e28e191ddf5b11a6ef` | `7babdbbcb5fc` | Q4, group 15 (row 295) |
| `0092-Ledger-Mapping-diagram-the-circles-sit-in` | `d729d2c7b1f503d57193f51d825d8304547f14b16facc8bf584e1c49c5064385` | `85531842f11c` | Q4, group 15 (row 295) |
| `0093-The-calculator-says-Tap-a-point-not-a-gra` | `278f84ffc55603cc3a3335eaceb4851bbdebb66b88ec930ba51f09ccb0fa803b` | `256c22990dd1` | Q5, group 15 (row 326) |
| `0094-Ledger-The-calculator-says-Tap-a-point-no` | `a0b9405dab95d2565c364998b10a5c14b3cdac20bf73bc8fa14db35f2ae352a6` | `10196f48f414` | Q5, group 15 (row 326) |
| `0095-The-step-solver-keeps-the-keyboard-s-plac` | `4262530d63b870560b53859cb346c5c7c606253890e8443c66eccc42b2937f1a` | `72472cab1ae9` | Q8, group 15 (row 557) |
| `0096-Ledger-The-step-solver-keeps-the-keyboard` | `1678809c33c8008853ba54a8370b49fb4cafb67f5e018dcd6fcfe28c8d098abc` | `33e9accbc32f` | Q8, group 15 (row 557) |
| `0097-Complex-Plane-s-Powers-panel-writes-z-and` | `e58db1958df9b5d98447bd138b5ef5d7c80010557acaf3add5f21c7c77cc3b79` | `4f375e6f394d` | Q10, group 15 |
| `0098-Ledger-Complex-Plane-s-Powers-panel-write` | `b7f7b941bbf49fa5b077d786e373d32a467c9587a66048a9fbab201a5d67b398` | `0ee0f22c2620` | Q10, group 15 |
| `0099-The-example-above-an-empty-answer-box-is-` | `35b2a5c081c4f4d8f3a43537543bd166786cfcc233e0d2032ad219bddce278e3` | `a208526dc9f0` | O72, group 4 (row 13) |
| `0100-Ledger-The-example-above-an-empty-answer-` | `53c4e6f6981ad12ba3d0d39311302c0eb959b89bd75ab170de8465729e9651e9` | `64441c7efa60` | O72, group 4 (row 13) |
| `0101-A-tool-that-is-loading-says-Loading-the-t` | `bb8fdc8554e13c56c8767307671e8c6d80cd816eea65477b39d64fb8be0aed3b` | `077865118c7b` | Q7, group 15 (row 356) |
| `0102-Ledger-A-tool-that-is-loading-says-Loadin` | `1b3e8380a0797facf42e4092e8ec537a153b598fc0d13b314a8d31409d2546ad` | `dfafa0ab7cda` | Q7, group 15 (row 356) |
| `0103-Ledger-one-row-of-main-s-is-as-main-has-i` | `c2581dff397429117fa563e866393a05028dd412643a6bf04008311f6116198a` | `e54ed1843f92` | none needed (records only) |
| `WORKFLOW-01-CI-runs-the-check-that-a-Learning-` | `fef5b7683464007949aadfececcec6548848c19bb51aebbce7dddea5bb71b4c9` | `33102940587f` | Q541 |
| `WORKFLOW-02-Gate-Rider-4-its-browser-checks-ru` | `d138b201ade88e871c1edf937ee6992c8691836943d3e045ab6286e9d9c8b7b1` | `8405d596fa76` | O88, Q543 |
