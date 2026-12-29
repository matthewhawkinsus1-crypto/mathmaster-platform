# Release patches R5, R6 and R7 (the last three switches)

Branch `claude/lane-last-three-switches`, cut from `main` `e281c2f33`. Nothing here is merged, deployed, or run against any Firebase project. Emulators only. No pull request.

## R6's end, alone: four integration tests need their records' district (2026-12-29; offered, not yet taken)

On R6's end commit `a90dd7daead7` alone, `npm run test:challenge-finish` is 865 of 869: `tests/integration/accessMoves.test.mjs` tests 10, 11 and 15 and one test of `tests/integration/sectionRecoveryTurnIn.test.mjs` (the release tester's finding on pull request 1031; the same four here). Each writes a record by hand with no district (three access-move jobs, one exit-ticket checkpoint), and with `scopeJobWalks` on the scheduled passes ask by district and do not find it. No product code is at fault. The four tests' records were given their district in the R5 patch (`5-R5.patch`), which in the order now on `main` comes after R6; so every end from R5 on is green, and R6's end alone is not.

One tests-only patch, placed straight after patch 4:

| Patch | Commit on `a90dd7daead7` | Tree | sha256 of the patch |
|---|---|---|---|
| `district-over-line6/4b-R6-SEEDS.patch` | `d5a541c5e6fadcefb8ca030953932146bebdba43` | `1ed10363a8a9f66c0e401cb1730fce1e55cf8491` | `f362faa4f55573ab591e66a25c6d74feec6845401532356faae520124fbacc23` |

It holds exactly the lines of `5-R5.patch` that label those four records, and nothing else: 2 test files, 10 insertions, 4 deletions. Rebuild: `git am --committer-date-is-author-date` on `a90dd7daead7`.

The later commits are NOT re-made (the integrator's ruling, 2026-12-29). Only R6's head moves to `d5a541c5e6fa`. R5 `d6fdd3328e85`, R7's end `e9cc70b5e780`, the end of the sets `2e15628c9e26` and the second settings commit stay as they are and are merged onto it in order: the lines this patch adds are the same lines `5-R5.patch` adds, so the merges meet no conflict and every later tree is as on its page (R5 `e0804bfd27fa`, R7's end `8314b5fc5632`, the end `e78a1941175c`; the release-page author's trial). Nobody builds on any other ids, and no lane's base moves.

Audit four on `4b-R6-SEEDS.patch`: TAKE, nothing owed; it named one gap, closed by the next patch.

**A job that names no district (tests only, its own patch; offered).** No test said that an access-move job with no district is left by a scoped pass. `district-over-line6/4c-R6-UNLABELLED.patch`, sha256 `dc475faab85ffb63b461be3aab6982d5eaf8cc0c397662973756228740e33c60`: on `d5a541c5e6fa` it is commit `3090f85cf28e29b75388c46e8c26adb3e48af1c0`, tree `4e2a6f2adfe4377377c3596ad23b59a4e47c7f31` (one test file, 5 insertions, 1 deletion). It adds one job with no district to the test of the scheduled job's walk: not taken when the walk is for a district, taken by the unscoped walk. `accessMoves.test.mjs` 16 of 16 with it. Two mutations of `functions/lib/accessMoves.js dueAccessMoves`, each turning that test red (15 of 16): a scoped walk that also takes jobs with no district; an unscoped walk that skips them. It need not sit there: the same file applies with `git am -3` on `2e15628c9e26` (tree `e1f14dc36384`) and on `fced87a0ae84` (tree `933560cbb36d`), and with it on `d5a541c5e6fa` the later commits still merge in order with no conflict. Where it goes is the integrator's.

Audit four on `4c-R6-UNLABELLED.patch`: TAKE, nothing owed.

On `d5a541c5e6fa`: `test:challenge-finish` 869 of 869; switch ledger from `e0cec7684b19` exit 0; lint on the two files clean. All 45 emulator suites of the full workflow on it: 45 of 45 exit 0, 2,127 tests, 0 fail (`test:challenge-finish` 869 of 869 again inside that run). NOT RUN on it: the platform suite, the builds (no file they read differs from `a90dd7daead7`), the workflow's browser steps.

What a person in the current district sees change: nothing; two test files.

## Where the two sets sit now: on the mend line's `e0cec7684b19` (2026-12-28, the cut that stands)

The mend line gained one tests-only commit (the real-rules journey's tests, `5b8c6bb9e5df`), so the base moved; nothing else did. Base: `09c376ab73708c28113a9515ae28fad3d6b8c011`, tree `84dd599695a00e158e2da66b4831c063f6622177` = the base of the next section (`840f1fdcb154`) merged with the rules lane's `e0cec7684b19`, no file joined by hand; it differs from that base by four test files. The same fifteen patch files, same sha256, `git am --committer-date-is-author-date`, no conflict:

| # | Patch | Commit | Tree |
|---|---|---|---|
| 0 | `harness-request/0-HARNESS.patch` | `6ab37959e086c241b78e79fb37848dcd2a601da8` | `e7e9073e4c5bb48ac633ed18ef5a14f52bf2b38f` |
| 1 | `district-over-line6/1-*.patch` | `8b64e8071e483ade9f49479fb5589be7d20a0184` | `3a823abb515fedb341cc7af7f56a0c0aec0fc57e` |
| 2 | `district-over-line6/2-*.patch` | `5a329a6a4c6a76d9b07aa44ca6b749764eabd97c` | `bb94a5599512198d03646a4593fddbfd108aba98` |
| 3 | `district-over-line6/3-*.patch` | `0235000efb3d69af41301e0a20b6d971904a5100` | `a5037705dc11a5215f8cc61d3a5f81adae1c2b71` |
| 4 | `district-over-line6/4-*.patch` | `a90dd7daead737cdbd6a45ebe9aaa56473def9cb` | `4da7f16bd0987b8a75b14ff098cda7e943d3e8bc` |
| 5 | `district-over-line6/5-*.patch` | `d6fdd3328e85fdab1a962afa135134bbdb4d8ca1` | `e0804bfd27facb16c1ad0c8038b5ea586507c26a` |
| 6 | `district-over-line6/6-*.patch` | `59ac2535a91fc15585da6b8c49a3b929bb68e0b9` | `11817218d8e49516fce7ff280af91e33121b24be` |
| 7 | `district-over-line6/7-*.patch` | `e9cc70b5e780e72ef59ecaf2a6b862728d234b98` | `8314b5fc5632ad34d290db01f5388279293df6c0` |
| 8 | `before-a-second-district/1-*.patch` | `f65c56dd35ba1d5e3fff0c3f1b7ac18f8785a24a` | `046998e213f22929082b78288b5e309003450fb4` |
| 9 | `before-a-second-district/2-*.patch` | `7403db6a4da617827067c597ce30f09771d31575` | `da7b998c46d7994a484cc86bf0ae32585b395313` |
| 10 | `before-a-second-district/3-*.patch` | `ae53607c12bfe4a60e7f7e238e1de869a2be4ba4` | `c8a0b72ce99be0b5f3ab8272d2dd173136b08b8a` |
| 11 | `before-a-second-district/4-*.patch` | `864396cae00e297d46ecae2b524fba68cdbef4c3` | `131a1d5fd150cd9fe19c55f57e6418cbcd336071` |
| 12 | `before-a-second-district/5-*.patch` | `d1d20dac132a70459c20919e4d40d73f2b049e15` | `6361b89da3419e30067070e69d548ebbffce57bd` |
| 13 | `before-a-second-district/6-*.patch` | `f12b721639eb44d99622704e20f5e2141e776c49` | `16367fe21e22fec279536515d37255e6a05baa07` |
| 14 | `r7-t/1-*.patch` | `2e15628c9e26c2a281a92eafcb859269c45324dc` | `e78a1941175cec4c2134ca42a310b79a24f42102` |

Releases, as ruled: R6 = 0 to 4 (the harness mend is its first commit), R5 = 5, R7 = 6 and 7, the small set = 8 to 14. Switch ledger whole from `e0cec7684b19`: exit 0. Everything else measured is in the sections below, on the same content less those four test files. Every `run` step of `student-teacher-journeys.yml`, job by job, on each release's end (in a container, not on GitHub's runners):

| End | Commit run | Steps that run on a push | Green | Red | Nightly-only, NOT RUN |
|---|---|---|---|---|---|
| R6 | `a90dd7daead7` | 199 | 193 | 6 | 9 |
| R5 | `b9cae584feda` (the same patch on the earlier base `840f1fdcb154`; the two bases differ by four test files) | 199 | 193 | 6 | 9 |
| R7 | `e9cc70b5e780` | 199 | 193 | 6 | 9 |

The six red steps are the same six on all three ends, and the same six, with the same counts, on the base `840f1fdcb154` with none of these patches (each run again alone there and on R5's commit). Five fail only on files from outside that this container refuses (every failing line is a 403 in the page's console): `teacher` "Recovery answers saved on one Chromebook, submitted from another", `teacher-case-review` "Held Recovery", `app-urls` "Back and a reload inside Recovery, Corrections, a Test review and Tests & Exams", `student-teaching` "Review My Work", `student-representations` "Process Mode journeys". The sixth, `question-editor` "The projector shows every Solver Race equation", stops in its second second on a network error, on the base as on each end. So these six are NOT PROVEN green here on any tree; they need GitHub's runners. In `functions/`, `npm ci` was not run again (packages already installed from the same lockfile). The small set's end on its own: NOT RUN by this lane (the rules lane ran its join on top of it).

## Before that: a harness mend first, so R5 does not turn a teacher journey red (2026-12-28)

**Found by the rules lane, and missed by this lane's gate:** the gate ran the CI job `polish-screens`, not every browser step of `student-teacher-journeys.yml`. The step "How new lessons start" (`tests/browser/teacherWorkflow/startingValuesJourneys.mjs`, its own server on port 5294) goes red at R5: the harness's stand-in for the `teachingSettings` callable (`fakeTeachingSettings.js`) runs the server's own store in the page, outside any request, and with `claimRequired` on the store's ask for the request's district is refused there. The deployed callable runs in a request; the product is not at fault.

**Patch 0, tests only** (`harness-request/0-HARNESS.patch`, sha256 `3f759d13d4390d1dcf48165b4abf1ccf9013b2f37ec259cb1b7882f2afdd556b`): the stand-in gives each call a request in the fixture's district for as long as it runs. It must be on `main` before R5; it is cut first, before R6, where it changes nothing (the step passes with it on R6's end, `claimRequired` off). The step: red on R5's commit without it (2 findings), green with it at R6's end and at the end of everything. The rules lane is running every step of that workflow on its join, which holds this set, and sends any other red.

Base as in the next section: `840f1fdcb154`. The same fourteen patch files after patch 0, `git am --committer-date-is-author-date`, no conflict:

| # | Patch | Commit | Tree |
|---|---|---|---|
| 0 | `harness-request/0-HARNESS.patch` | `ed6e542880185cbce9cbbd87170ee9ddc8369e60` | `3ccc72e20be057ff90ac1065102ed2c60fdf2b2c` |
| 1 | `district-over-line6/1-*.patch` | `664232c7aef7027a0673152d7fd84d3fba4bc582` | `9d72d8c5572eef7218cfe8bfb2174a71e9638736` |
| 2 | `district-over-line6/2-*.patch` | `e772042c90278f421e6f89aaa123f787da0def42` | `519f7cb018bab2b9d1da62d27dada88c9913946c` |
| 3 | `district-over-line6/3-*.patch` | `6e192f3220887870c3bc647891516f31d60d9e3d` | `bc3e611978e9dd8ff98d922db7641efbc9964ee4` |
| 4 | `district-over-line6/4-*.patch` | `3ba12ca48e558926466d582444e68e76c896583b` | `181be6c815a0450d9a2d6126a89b9993efcc5c6b` |
| 5 | `district-over-line6/5-*.patch` | `b9cae584fedabf0e89e2669a62d0d1eda07d6ddd` | `830f2dc6a7071f1f87f9c41ed530f5ff9930ead4` |
| 6 | `district-over-line6/6-*.patch` | `19d43070fd5ac61285dc0bf04e127fb3e68bcfd2` | `eff6fd9816c52cbe3e6dd497ac60d91ddf20f943` |
| 7 | `district-over-line6/7-*.patch` | `8cc44f328b90ddba9bed51cbd28174f25f67ddcc` | `aee2667489c6284bd27b9ffcae0b67b915887407` |
| 8 | `before-a-second-district/1-*.patch` | `8a6d4e906f68666e24a53c51d96cb9d84a3295ac` | `71337dcc92ed98989622ac788884a4e173b65af4` |
| 9 | `before-a-second-district/2-*.patch` | `06ff3fdfbef38f66c208ce7c3e9db57c486e95b4` | `7cd9c41c42b62056f497817326e7f2aef5a246c0` |
| 10 | `before-a-second-district/3-*.patch` | `763d75088e5e9380c83b6be6b9d1cfe302338ccf` | `8dbef18c79fa7184dcaf4feebe85641d472a2b77` |
| 11 | `before-a-second-district/4-*.patch` | `f72b2bf55cd28a824fef813be1552902a3ea3421` | `eba60e695963d15e5060ed2fb43eab388238e0e5` |
| 12 | `before-a-second-district/5-*.patch` | `830a6128216fa373b0992698ee4143eaff41f822` | `61431351c95e10d19f353620131e12b97879ab70` |
| 13 | `before-a-second-district/6-*.patch` | `c435fec749ca4437eb2397a414c99b5f1b80e224` | `02ff1e122eb92bdb66dd5a5e45923a79b4e453c9` |
| 14 | `r7-t/1-*.patch` | `52e32656542e5b7cc79fcf2fea4010cbcfee84ff` | `eaf77dfa7b51d990346de0dc486b7969284ccee8` |

Releases: R6 = 0 to 4 (or patch 0 on its own before it: the integrator's to say), R5 = 5, R7 = 6 and 7, the small set = 8 to 14.

Checked on the end commit `52e32656542e` (tree `eaf77dfa7b51`): lint exit 0; the district and harness platform files 674 of 674; ledger whole from `c48b82cd3` exit 0; the step above green. On the same content less patch 0's one test file (`1fe6b13c140e`): `polish-screens` 28 of 28 (`matrixStudentPanel` with the job's own `AUDIT_ORIGIN`), `weeklyCountAsSetJourneys` green. The platform and emulator suites, the builds: in the sections below, on the same content less the two harness mends' three test files. NOT RUN by this lane: the other steps of `student-teacher-journeys.yml`.

## Before patch 0: with the teacher harness's batch mend under them (2026-12-28)

The base holds one more commit, the rules lane's `a63acb8bf` (two test files, on the first settings release): the browser harness's stand-in batch gives itself back from `set`, as Firestore's does. Without it three browser journeys are red on the first settings release (`weeklyCountAsSetJourneys`, `sessionsPerWeekNamed`, `refusedControlsInWords`); the product was not at fault.

Base: `840f1fdcb154ffd9a8c47c6e1cf09b6c924adb32`, tree `6baafbb9f974ae753d593b2f4bac9967f3ca17a5` = `fed62b15ee0d` merged with `a63acb8bf`, no file joined by hand. The same fourteen patch files, same sha256, `git am --committer-date-is-author-date`, no conflict:

| # | Patch | Commit | Tree |
|---|---|---|---|
| 1 | `district-over-line6/1-*.patch` | `a8a9429f4494e6d975622ffe35dd7d65712e9d59` | `815f10887bf266ef478350aec531cc3b08eb2e5b` |
| 2 | `district-over-line6/2-*.patch` | `48dc6f0471784bf02cde6dc5663af597bab9d2dc` | `620b2017b8db892105237ed73c2003d94eb09776` |
| 3 | `district-over-line6/3-*.patch` | `6f771de7af62e7c3da1324c2a3dc625b5a086e16` | `152003d9498d4062ee8e13b541ff2b93b3ece54c` |
| 4 | `district-over-line6/4-*.patch` | `8dd35cd1c74ea08ff3e292158ebad768c26d6263` | `3ba3e5b80352932fa5a85569256ae7fbd3937251` |
| 5 | `district-over-line6/5-*.patch` | `19c6fc9d9b0b7cbe756043a7cd06b9fcf20671fb` | `2177274f904300fe860175a84e425158aeab389a` |
| 6 | `district-over-line6/6-*.patch` | `0ca0dfb9eb111c48da01f61497b0a843a32c265b` | `8f6f46a5ac3fd4aef5e5db2721d74914b7dbd926` |
| 7 | `district-over-line6/7-*.patch` | `56c47beb58aa52abb91a0477d9fe44d2a8818040` | `d4cbb6f858f246c3436752d8ae4d05b6634a4991` |
| 8 | `before-a-second-district/1-*.patch` | `f75091669c9df93a2f6bce86299a5356132e9160` | `de308035923b751d7f8a97c9297666febcb73523` |
| 9 | `before-a-second-district/2-*.patch` | `dd668f00db1c61bc5e4b6932fb25d297febfb177` | `771ca8eed313fe7a4cb959d8534b24d36daaacfe` |
| 10 | `before-a-second-district/3-*.patch` | `363e1bf22c30d2e43561ab8dcbb154f3aaccdab7` | `d9c719f4d15fbcb2c792fd385cbafaf5e6ab2510` |
| 11 | `before-a-second-district/4-*.patch` | `f18f944ba4a673e5440e3d12cdd8ea8ce0852e5c` | `d442a6e95a0f57dffb29e486bab16e76b3ba3f82` |
| 12 | `before-a-second-district/5-*.patch` | `54575d1224a2fb00eea81676fe3077e368139103` | `c0f784b412408a83c92e9338e033f5cc86f68f9b` |
| 13 | `before-a-second-district/6-*.patch` | `347405ae79606f6c5c0ccf9728d300a87754077a` | `da88d8d3dd6e6998630d83c60d3336b52a17338d` |
| 14 | `r7-t/1-*.patch` | `1fe6b13c140e442641f450eeddbff11ce05d1179` | `497fbefdfd53889fac8fc021bf40631f25207fbe` |

Releases: R6 = 1 to 4, R5 = 5, R7 = 6 and 7, the small set = 8 to 13 with 14 (tests only). The trees of 4, 5, 7 and 13 are the ones the release-page author computed.

Checked on patch 14's commit here: lint exit 0; `tests/platform/teacherHarnessFakes.test.mjs` 16 of 16; the switch ledger whole from `c48b82cd3` exit 0. Everything in the section below was measured on the same content without the mend's two test files. `polish-screens` on this tree: 28 of 28.

## Before the harness mend: on the first settings release with the line 6 mend (2026-12-28, later)

The integrator's order of landing: R4, the first settings release (`f1d5170ac`), the readiness line 6 mend (`c48b82cd3`), the rules' switch, then R6, R5, R7, the set "before a second district", and the second settings release on top (joined by the rules lane). So the base moved once more. **The patch files did not change:** the same thirteen files, the same sha256 (`district-over-line6/1` to `7`, `before-a-second-district/1` to `6`), apply with no conflict; patch `0` (the mend's stand-in) is not used, because the base holds the mend itself. Everything the section below says about the patches still holds; only the commit ids and trees are new.

**Base.** `fed62b15ee0d5767382305f71cc22e3367ebe710`, tree `42b29e6e9f76f11e0391ec730271db9907e2a247`: this lane's join of the claims work (`f383e5cbca1a`) with the rules lane's `c48b82cd3`, a merge with no file joined by hand, reachable from this branch. It differs from the base of the section below (with the mend's stand-in) by exactly the six files of the first settings release.

| # | Patch | Commit | Tree |
|---|---|---|---|
| 1 | `district-over-line6/1-R6.patch` | `4d59293a2f0b1d449ce883065c3cf13a83008a1d` | `82b206e225a2aec8f24fe20a9fb21b4783ef542d` |
| 2 | `2-R6-T.patch` | `b25085233decc77c0cec70b7b8e68847f8d4d934` | `ae80694de5d8a9f303f723623841755d000bd542` |
| 3 | `3-GUARD.patch` | `c8c719cbdd2de55e50ea078b961fbc8c1fa1c99b` | `5dc25c506f961de383de90ea0691b9eb72bc68d4` |
| 4 | `4-BASE-SEEDS.patch` | `bf7f6d188581598319931335ee80d47cbb4cb5ce` | `88cbb8f9acc567384b600a563ef416bef1bf28b1` |
| 5 | `5-R5.patch` | `0ddf5c6441023c6a478324090bb6cb699ce72351` | `aac5067798bf4dbc019d630ac1dbca5bee4d17ab` |
| 6 | `6-R7.patch` | `fcddb9f68154af9c08e6cbb2f6d3078973a55343` | `9d3fa8bef71435e6400573bb995863effa04da13` |
| 7 | `7-LEDGER.patch` | `e7d03b9ff29a4d307d066fee130d7ce0e290d50e` | `14812d2f41ba542c4ce6cad0cc98362b0ede8179` |
| 8 | `before-a-second-district/1-a.patch` | `2fa5986bdacd74aeb7a4c434aa9385dda7deedf6` | `770148da8666627fb6b43c8ff6ad0fa3b99d7c0d` |
| 9 | `2-b.patch` | `02bf5f854e7878678fd904ad47d44167ac3ad591` | `a9bb9740141fd2aa2614d7af63f2a0ca06b01de0` |
| 10 | `3-c.patch` | `0b932bfec593a5c5d14a017977068070961c651b` | `d382fb2dca877b7de9e61528d9d9f5ef3c789fce` |
| 11 | `4-f-tests.patch` | `f31455a5ee78573a09e2f3065daf5a5875b98d4c` | `892c7224645c7209d80c3b31be04e50181c591dd` |
| 12 | `5-d.patch` | `b47613f37b97c8cd52e501782c6e1caa5a06bb61` | `8cc43a845f0934573b5f6afb7eec6d4992ced5c1` |
| 13 | `6-note.patch` | `af9181d6a9df076c717e0d06850cc2d0286dd683` | `7db981e375a06c20efa60ae1ed232e2422fa2789` |
| 14 | `r7-t/1-R7-T.patch` (tests only; sha256 `697daf0ea04b3cc85c004d9825def5c2d997b275428c8e0d21918f65589a18a9`) | `1711acc1972ac7b2510e72595474eda04c74ddaa` | `fb897a9d1f25ec8de4610f8eb4fb55b1c6b52f70` |

**How to rebuild.** `git checkout fed62b15ee0d`, then `git am --committer-date-is-author-date slice-patches/district-over-line6/[1-7]-*.patch slice-patches/before-a-second-district/[1-6]-*.patch slice-patches/r7-t/1-R7-T.patch`. This branch holds the end tree by a merge.

**Patch 14, a gap in R7's proof closed (found by the rules lane).** The proof of `oauthCallback` (`tests/platform/districtWrappedOAuthCallback.test.mjs`) makes its module copies by hand and had none for R7's two runs, so both failed alike and compared equal: R7 was not measured for that one function. The copies are added; one case differs and is named with why (`oauthCallback, a good state`: the reading of the district records is noted inside the request, which this function begins before its district is settled; the answer, the database, the calls to Google and what is written are the same). `tests/platform/helpers/wrappedFunctionsProof.mjs` now fails by name when a proof lacks a copy a run asks for; with `listed` taken out again the file goes red (2 fail). It touches two test files, sits on the small set's end commit, and applies unchanged on R7's end commit `e7d03b9ff29a` too. The ten wrapped proofs: 69 of 69. Ledger against its parent and over the whole from `c48b82cd3`: exit 0.

**Releases.** R6 = patches 1 to 4 (end commit `bf7f6d188581`); R5 = patch 5; R7 = patches 6 and 7 (end commit `e7d03b9ff29a`); the small set = 8 to 13.

**Switch ledger on this base.** The base against `c48b82cd3` exit 0; patches 1 to 6 and 8 to 13 each against its parent exit 0; the district set from `c48b82cd3` in one step exit 0, and both sets from it in one step exit 0. Patch 7 holds ledger records only and is measured that way, over the whole set, not against its parent (a correction: the section below says "each of patches 1 to 7 against its parent").

**The gate on this base.** On `af9181d6a9df` (patch 13's commit): both builds exit 0; the built app's 830 files byte-identical to the base `fed62b15ee0d`'s build; first-load report identical; 287 functions identical to `c48b82cd3`. On patch 14's commit `1711acc1972a` (two test files more): lint exit 0; platform 25,041 tests, 25,038 pass, 0 fail, 3 skipped; emulator suites 45 of 45 exit 0, 2,145 tests, 0 fail; `polish-screens` 27 of 28 (`matrixStudentPanel` with the job's own `AUDIT_ORIGIN`).

**ONE RED, not from these patches: `tests/browser/teacherWorkflow/weeklyCountAsSetJourneys.mjs`.** It fails on the base's `c48b82cd3` alone (the first settings release) and passes on `f383e5cbca1a`, same machine, minutes apart: it waits at line 59 for the class's weekly goal to be stored, the harness's store holds none, and the page says "Weekly goal not saved". Three runs on this end tree and one on `c48b82cd3`, all the same. Not found yet whether it is the harness's stand-in store or the product; the real-app journeys with emulators pass. Told to the rules lane, whose base it is, and to the integrator. Nothing here is ready until it is mended.

NOT RUN: the suites on each patch alone; the builds on patch 14's own commit; nothing against any real project.

## The district set over the readiness line 6 mend, and the set "before a second district" (2026-12-28; the patches stand, the ids are replaced by the section above)

This is the current cut. Every older section below is history, the one on next `main` `54ecf00dc` without the mend included; where this section says "as before", that section still describes it exactly. Nothing here is merged or deployed, and no operator command was run.

**Why it was cut again.** The integrator's order of landing is: R4, the readiness line 6 mend (`slice-patches/readiness-line6/` on `claude/lane-district-r2-join`, sha256 `193d1ffe5967089eeee1d43ef436e1e403028ebc4603077279184750437b7584`), then R6, R5, R7. The mend did not apply beneath the older cut (two test files), so the set is joined over it here. The code the functions load is the same as in the audited cut; what differs is in two test files, named below.

**Base.** `f383e5cbca1abda0d3898a1118d9fda593a186b5`, tree `d15d38c7a19ceefd86076c6eabc84cac71209a87`, as before (reachable from this branch). Assumed on: `stampNewWrites`, `dualWriteDistrictSettings` (R1), `issueDistrictClaim`, `requestDistrictFromAccount` (R2), and what R3 and R4 turn on in that tree; R5 also assumes `scopeJobWalks` (R6); R7 assumes R6 and R5.

| # | Patch (`district-over-line6/`) | Commit | Tree | sha256 of the patch file |
|---|---|---|---|---|
| 0 | `0-LINE6-MEND.patch` (the mend's own diff, unchanged, committed here so the rest rebuilds; it is the other lane's work and lands as theirs) | `4e330de9ef9ea409aa037f723b821d478f1d0047` | `1e6b22d835345fd7578e85791e12d1616c1b26cf` | `6a29345668ec8b60b3f2772afd28418f8d21bfb96cdf193a950fc24874807070` |
| 1 | `1-R6.patch` (`scopeJobWalks` on; 25 files, 21 of them tests) | `d02e4a47a822445e08258ad843ea10adcedd055d` | `87043256102c1e7edcf1d396ef0840a4919f18d2` | `e131aac941184e2d5f02f13f86141fc6411760e0e4e44dc2221eb6c3de193efc` |
| 2 | `2-R6-T.patch` (tests only) | `394057764e98df493897ecc63ddd50839bd66643` | `d8bfa86afcefa0c8a1feba8e8f3a31d0a931e823` | `b251a052c7b8c3bc6c7e081bbc4b9f153e46ded3df6121965522cdf7280587fb` |
| 3 | `3-GUARD.patch` (the release tool asks for the readiness report; readiness line 25 and `--indexes`) | `b7cefad645d7e973245907e538b905396e9a23b3` | `bf172301a2538d42e14e117976c1c967fccc27e9` | `6ec811158f708ea5ebce350028d0898ad8e0010ae65b95b02d9da9ea3eb678ae` |
| 4 | `4-BASE-SEEDS.patch` (tests only) | `6b99489890431e28dfedff78646d89b0c774320d` | `c396200f8fc2f6f019d498dcf371d3516c55d720` | `0aa1923ec0c23b18e94d6bea732045d4616a6d53b0daa29e0ef79ee9a5d1de70` |
| 5 | `5-R5.patch` (`claimRequired` on; 207 files, 194 of them tests) | `a5044a67ff386a05aec17a661247b222e95897aa` | `3f19708332d0981e7dc6e2d58f5a50305bb9f052` | `8a806475a7be0522d0b8589c3611b42ca01e77d9dcd81d0ce8556cee7f18acb2` |
| 6 | `6-R7.patch` (`knownDistrictsFromRecords` on; 66 files, 55 of them tests) | `6c402ba0c28becf395722c5fb33db2191178b4c8` | `008ca4eef194416f7d7ac23fc9ad5113cfc67fea` | `18e6d190c334302eb13fd97b74f9917647a4d07e5099db0fc6f9a34083684162` |
| 7 | `7-LEDGER.patch` (ledger records only) | `6c9d74da79dd4f886d0e466b6c8baf8b44f2bf7f` | `640a067c171332bd2e5bf76d07b23f1f86836a4b` | `0d8cbc92a368f7adbfd09c7772fb1f8baed7d0930e06bc0e024774374b65270c` |

**How to rebuild.** `git checkout f383e5cbca1a`, then `git am --committer-date-is-author-date slice-patches/district-over-line6/[0-7]-*.patch` in number order; the commits and trees above come out (done twice here, same ids both times).

**What a release holds.** R6's release is patches 1 to 4 together (line 25 and `--indexes`, which R6's day needs, arrive with patch 3). Then R5 (patch 5), then R7 (patches 6 and 7). They come off in the reverse order.

**The two test files joined by hand** (everything else applied as it was):

- `tests/integration/districtReadiness/districtReadiness.test.mjs` (patch 3): the mend and the guard each added a case at the same place; both are kept, the mend's line 6 case first.
- `tests/platform/districtClaimsBackfill.test.mjs` (patch 5): the case that R5 runs with the switch held on now expects the mend's two new counts as well (`noRecordDisabled: 0`, `recordNamesNone: 2`), and the "as shipped" case expects them at 0. With R5 on and accounts not yet labelled, an account with no label is "could not be told", so the mend's count of records naming no district reads 0 there; that is what the case asserts.

The files each patch touches under `tests/` are the same as in `district-on-next-main/tests-changed-R6.txt`, `-R5.txt` and `-R7.txt`.

### "Before a second district": five small patches on top of R7 (no switch is turned)

Base: patch 7 above, `6c9d74da79dd`. None changes what the one known district sees or can do: a record that names no district, or the request's own, is served as before. Each has a test that fails without it. The reasons are in `docs/plans/switch-ledger/notes/before-a-second-district.md` (in patch 1, added to by the others).

| # | Patch (`before-a-second-district/`) | Commit | Tree | sha256 of the patch file |
|---|---|---|---|---|
| 1 | `1-a.patch`: for a student in no class, a late answer whose receipt or roster row names another district is not listed or decided | `e7d63b190fb2ac051d58f49db88752f6839dbcc8` | `44338041068f3041b71f6175248d9a597ff1c823` | `62cfbbaa48ed1db34bb46fe9bb812522d21c10dab990e96eff4c03f02869dc64` |
| 2 | `2-b.patch`: a teaching-settings save "for all my classes" does not judge a class that names another district | `7f04a89e1b7bab92721a13d9743f3315117b35ee` | `e5eb25f7624429917284b698329401699a3d6eb8` | `caa308c6a94192a1f8872d3463ee00311634ac25288cec441f9824d7d7001558` |
| 3 | `3-c.patch`: when a class's rules are written onto a lesson, a missing label is the one known district; no district's once a second is known; a failed read is tried again | `9cedd43835be5c31b10eb4fab61ef1d767b63813` | `f4833f927b0167135148240d6d379dba6b9f9a2d` | `3eeb04e8fe900f951097a8f22fbe3bbb1d043191885f5d60f44c6dccee6ab9d7` |
| 4 | `4-f-tests.patch`: tests only, two comments | `487a31cc7c9133065e2e13df2bccb68ec2429efa` | `2f5b8a24ed44e98a25a0959f38a362b0ca25e3e1` | `5b85a27aae0880c8853e414caae28b5637a30ec6b2bfd72629b98f77cc395883` |
| 5 | `5-d.patch`: two operator tools put the district on the records they create (the question-repair restore's audit entry; the integrity-note migration's incident) | `5b1268c67bf48c116ae5383089c8bacf2a0cf160` | `7cde9f719b359fa84fd0d99598026b3ddfe0767e` | `0ec414250d91739e5335ecf3bc61de73036e2da52fbd1951adc3429f9c5ec34f` |
| 6 | `6-note.patch`: the note only, what was read and left as it is | `f413fdf8c144570b602c05f328c2c9877d30ee3f` | `447410a5cc09edf711c4055ca4a2c4c37fc4580f` | `6d211fe4a3b1f002a2869ca8e1ade5f0428c89f24f1dd2e6fcbfb24b05e65a44` |

Rebuild: on `6c9d74da79dd`, `git am --committer-date-is-author-date slice-patches/before-a-second-district/[1-6]-*.patch`.

**Read and left as they are** (the reasons are in the note): the reward grants list on the case review screen (`src/platform/caseReview/caseReviewStore.js`); `assignmentEvidenceSummary` (`functions/authoringFunctions.js`); the erasure's count of rows tied to nobody (`functions/lib/studentLiveChallengeErasure.js`); `scripts/scheduled-runs-report.mjs`.

**Tests that fail without each** (the source change taken out, the test run, the change put back):

- a: `tests/integration/callableBoundaries/lateArrivals.test.mjs`, 34 of 34 with it, 2 fail without.
- b: `tests/platform/teachingSettingsStore.test.mjs`, 1 fails without.
- c: `tests/platform/lessonRules.test.mjs`, 1 fails without; it also fails when a failed read is swallowed.
- d: `tests/integration/repairCollapsedQuestions.test.mjs` and `tests/integration/integrityNoteMigration.test.mjs`, 20 of 20 with it, 2 fail without.

**Audit four (28 December):** TAKE on every patch of the district set over the mend, and on each of the six patches "before a second district"; nothing owed. Its notes, not owed: in b, a test for the case where the request's district cannot be told; in a, `truncated` is worked out before the district filter. (The two import lines in `functions/shared/teachingSettingsStore.mjs` stay two: a text check holds the stamp's import line as it is.)

### What a person in the current single district sees change: nothing

- Built app on the end tree of both sets (`447410a5cc09`): 830 files, every one byte-identical to the base's build (same fixed build stamp). First-load report identical line for line; within baseline.
- Functions: 287 definitions on next `main`, 287 on the end tree, every definition identical.
- The rest as before (R2's sweep, `noLabelIsTheOneDistrict.test.mjs`, the three points for audit four).

### The gate, with numbers

- District set end tree `640a067c1713`: lint exit 0; platform and tools 25,039 tests, 25,036 pass, 0 fail, 3 skipped.
- End tree of both sets `447410a5cc09`: lint exit 0; platform and tools 25,041 tests, 25,038 pass, 0 fail, 3 skipped; both builds exit 0; first load within baseline and unchanged; functions manifest identical to next `main`.
- Emulator suites on `447410a5cc09`: 45 of 45 exit 0, 2,145 tests, 0 fail (among them `test:rules` 590, `test:challenge-finish` 870, `test:callable-boundaries:emulator` 168, `test:district-jobs:emulator` 28, `test:district-readiness:emulator` 14, `test:two-district-rehearsal:emulator` 28).
- CI job `polish-screens` on `447410a5cc09`: its 28 steps, 28 pass (one of them, `matrixStudentPanel`, needs the job's own `AUDIT_ORIGIN` and was run with it).
- Switch ledger: the mend against the base exit 0; each of patches 1 to 7 against its parent exit 0; each "before a second district" patch against its parent exit 0; both sets from next `main` `54ecf00dc` in one step exit 0.

The first platform run on the "before a second district" set had 5 fail: text checks on where the district helpers may be imported from. The two imports were moved to where those checks allow (no assertion was changed), and the numbers above are the run after that.

### NOT RUN

- The full platform suite and the emulator suites on each patch alone (the full runs were on the two end trees named above).
- The emulator suites, the builds and `polish-screens` on the district set's own end tree `640a067c1713` (they ran on the tree with the five small patches on top).
- The older cuts' mutations again on this base (the code they break is unchanged).
- The browser journeys outside `polish-screens` (the built app is byte-identical to the base's).
- Nothing was run against any real project. No operator command below was run.
- The head of this branch itself (the end tree plus these record files) was not gated.

### The operator's steps. Nobody has run these.

These replace the steps in the section below, which had three errors (R6's release was said to be one patch; line 10 was said to read zero; the plan was said to name Cloud Functions only). File and line are from the end tree `640a067c1713`.

**The readiness report** (reads only, `scripts/district-readiness.mjs:5`; `--indexes` at `:8`; `--expect` at `:11`; exit 0 only when no line is NOT READY, `:18`; it writes nothing, `:21`):

```
node scripts/district-readiness.mjs --district <id> --project <project-id> --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect claimRequired=true
```

**R6 (`scopeJobWalks`), on its day** (patches 1 to 4): line 3 (backfill completeness, `scripts/lib/districtReadiness.mjs:10`), line 9 (the scheduled jobs, `:31`) and line 11 (records stamped in time, `:44`) read READY; line 10 (records no pass walks, `:38`) is not NOT READY (it never reads READY: it is NOTED, or NOT READY when a record carries a district that is no known active one; it does not count records with no label, lines 3 and 11 do); line 25 (the seven indexes of the scoped walks, `:126`) reads READY with `--indexes <file>`. A walked record with no district is found by no pass after R6.

**R5 (`claimRequired`), on its day** (patch 5): the backfills are done, and the whole readiness report reads READY, lines 21, 23 and 24 in order among them (`scripts/lib/districtReadiness.mjs:102`, `:108`, `:116`). The release tool holds this itself: it refuses the release that turns `claimRequired` on unless `--readiness <file>` names that project's report, made within a day, judged with `claimRequired` on, READY as a whole (`scripts/lib/releaseReadinessGate.mjs:110`), with lines 21, 23 and 24 in order (`:39-45`; `scripts/release-firebase.mjs:57-64`). Accounts are labelled by the claims tool, dry run first (`scripts/backfill-district-claims.mjs:7`; the write, `:11`). By hand: each address in the deployed `INITIAL_TEACHER_EMAILS` has a staff record carrying the district.

**R7 (`knownDistrictsFromRecords`), on its day** (patches 6 and 7): line 1 (the district's record exists, is valid and active, `:8`) and line 9 (`:31`) read READY: with R7 on and no active, valid record for the program's own district, every scheduled job's run fails (`functions/lib/districtRequest.js:922`).

**Before a second district's record is made active** (not before any of the three): lines 12, 13, 19 and 22 (`:47`, `:55`, `:74`, `:104`) as well as 21, 23 and 24; and the five small patches above.

**The release, the check and the way back** are the same commands for each switch:

```
node scripts/release-firebase.mjs            # the plan; deploys nothing
node scripts/release-firebase.mjs --execute  # the release, in AGENTS order, Hosting last
node scripts/release-firebase.mjs --whats-live
```

(`scripts/release-firebase.mjs:14-16`.) The plan will name Cloud Functions, the path-admin functions and Hosting for each of the three: each changes a file under `functions/shared/`, which the plan counts for all three (`scripts/lib/releasePlan.mjs:162-163`, `:175`). The built app is byte-identical all the same. Afterwards: the readiness report again, then one real sign-in of each kind by a person who agrees to try it (the root administrator first, a teacher with Google, a student with a PIN, a student with Google). The way back for each is a release of the commit before it; none of the three writes anything, so there is nothing to undo in the data. They come off in reverse order (R7, then R5, then R6), and R5 comes off before any release that turns R2's switches off.

**The late-pass bonus tool** needs `--district <id>` once `claimRequired` is on (`scripts/pay-late-pass-bonus.mjs:20-22`).

`refuseInactiveDistrict` is off and stays off; what it would add is in the section below, unchanged.

## The district set on next `main` `54ecf00dc`, without the line 6 mend: R6, R5 and R7 (SUPERSEDED by the section above, 2026-12-28)

This was the cut before the readiness line 6 mend was placed beneath it; its operator's steps have three errors, corrected in the section above. Everything here is on this branch as commits (the branch holds the set by a merge) and as patch files in `district-on-next-main/`.

**The ruling this follows (the integrator, 27 December).** While exactly one district is known, whoever can sign in and work today still can on the day each release is live; a missing or empty label counts as that district; once a second district is known, a caller or record with no label is refused. A failed read of the district records is "try again", never "one". `refuseInactiveDistrict` stays off.

**Base.** `f383e5cbca1abda0d3898a1118d9fda593a186b5`, tree `d15d38c7a19ceefd86076c6eabc84cac71209a87`. It is this lane's join of the district claims work (`630dbeb6e4e1`, joined at `126a8e85d265`) with the R3/R4 lane's head `ed4c212c7`, which sits on next `main` `54ecf00dc` and holds R1 to R4: merge commit `2b8805d91`, one ledger commit `460fd65c3`, and one commit that points the joined text at `firestore.rules`. So each patch below assumes on: `stampNewWrites`, `dualWriteDistrictSettings` (R1), `issueDistrictClaim`, `requestDistrictFromAccount` (R2), and what R3 and R4 turn on in that tree; R5 also assumes `scopeJobWalks` (R6); R7 assumes R6 and R5.

| # | Patch (`district-on-next-main/`) | Commit | Tree | sha256 of the patch file |
|---|---|---|---|---|
| 1 | `1-R6.patch` (`scopeJobWalks` on; 25 files) | `4fceb776818af20d56d2baf8b0fc95bc40a69828` | `5faec52babfa6a005647ea17ada462fb2ef19d49` | `2728157f4eae2903c0a5da4cbd68e1249c95be30956337af58048b9b948b0d55` |
| 2 | `2-R6-T.patch` (tests only) | `f635adee0bc9e3ff0c6c4a8d0046332afd85b1ae` | `05010ec4810e20ed8a0c3226297bb73593b831ad` | `2c4170daffc5e1ff94d34a8ba700ec4acb8e50442beb4c665cfea4590e1dbca1` |
| 3 | `3-GUARD.patch` (the release tool asks for the readiness report) | `aa645fce38af4ba630e3a81ff5b1b64a7789df75` | `c12e91b961e70112995fa2c9812e8fe331ad9ddf` | `75d84a494649de343c05c5e9adb7451239d954f2ed62f21c169a9b24f703580f` |
| 4 | `4-BASE-SEEDS.patch` (tests only) | `30b90c2212a567b5d17382ac0ca88243bcedaa2f` | `5322817728c4ace29500fd370c55f75b0141de1e` | `2ae5cbc2d5321b99d0ef4f870851c4b10a5c2f6d11f108f8fda9315a7360b629` |
| 5 | `5-R5.patch` (`claimRequired` on; 207 files, 194 of them tests) | `48cfa8a324d90c0a5f253c0566fd708ba311d03b` | `aee26c0f9aa126dbaf7cd48dd0664bfe4782ad3d` | `364c7c60b478c66a2507102965af7a9682d644620f47bb7ccbb8883081d05267` |
| 6 | `6-R7.patch` (`knownDistrictsFromRecords` on; 66 files, 55 of them tests) | `e2856d021b20b2ea5e88f83b648fa8cefd1665f3` | `7630a0fae5656946385beadcadc97a6a6f97e53f` | `a9146d905cb73124c0cdd80bf885d1bbec83738b169920c501cfeb2d8fb59a13` |
| 7 | `7-LEDGER.patch` (ledger records only, so the whole set measures clean from next `main` in one step) | `6a4506f9254b11e5614643b8c8b6fc1032f9cf72` | `ecf5a3dc38a691ffcf0d2b063697d1120ecbf526` | `73b59a74ffe1da40a711e4d4b2fb735ee8b135046ce25cfada5b24fb8a9e3e96` |

**How to rebuild.** `git checkout f383e5cbca1a` (it is reachable from this branch), then `git am --committer-date-is-author-date slice-patches/district-on-next-main/[1-7]-*.patch` in number order; the commits and trees above come out (done twice here, same ids both times).

**Release order: R6, then R5, then R7.** R5's patch is cut on R6 and R7's on R5; they come off in the reverse order.

### What each switch changes in the code the functions load

- **R6:** `functions/shared/districtTenancy.mjs` only (the switch and its comment).
- **R5:** the switch; `functions/shared/districtTenancy.mjs`, `functions/lib/districtRequest.js` and `functions/lib/districtGuard.js` (a caller with no label is the one known district's, using R2's own helper `functions/lib/oneKnownDistrict.js`; each request carries its own answer to "is one district known", so two requests at once never read each other's, and a failed read of the records reaches the caller as "try again"); `functions/lib/districtStamp.js` (a sign-in with no label never stamps a staff record as naming none); and one operator script, `scripts/lib/recordReadersRewrite.mjs`.
- **R7:** the switch; `functions/lib/oneKnownDistrict.js` (the helper answers from the active records plus the program's list); `functions/lib/districtRequest.js` (an assignment in no class is the one known district's while one is known); `functions/lib/districtRecords.js` (comment); `scripts/lib/districtReadiness.mjs` (lines 12, 19 and 22 judge a second district by the records, not by the switch alone).

Nothing under `src/`, no rule, no index changes in patches 1 to 7.

### What a person in the current single district sees change: nothing

- Built app: 830 files, every one byte-identical between the base and the end tree (same fixed build stamp). First-load report identical line for line; within baseline.
- Functions: 287 definitions on next `main`, 287 on the end tree, every definition identical.
- R2's own sweep (`tests/platform/studentsServedAsBeforeR2.test.mjs`) passes with R5 and R7 on.
- `tests/platform/noLabelIsTheOneDistrict.test.mjs`: 9 cases in R5, a 10th in R7. Among them: the records cannot be read (the teacher is told to try again; a handler that asks no district still runs); two requests interleaved both ways; the real reader (an active record that is not valid counts as a second district, a record still being set up does not); the answer as seen inside a handler.
- For audit four, the same three things as before: a teacher with an unverified email and no label is served while one district is known; when the records cannot be read a request is refused with "try again"; a signed-out caller's request reads the `districts` collection once (kept for a minute).

### Tests where a second district now stands in, and tests that needed their seeds or a stand-in

Under the ruling, a test that proved "no label is refused" proves it with a second district known and asserts beside it that the one-district case passes. No test is skipped, none loosened, no baseline raised. The files each patch touches under `tests/`: `district-on-next-main/tests-changed-R6.txt` (21), `tests-changed-R5.txt` (194), `tests-changed-R7.txt` (55).

Three tests that came with next `main` seed records with no district and were red once the walks were scoped; each is mended in the patch that first turns it red, in the test only:

- `tests/platform/recoveryOnlyBlankEverywhere.test.mjs`: stands the walks in as not scoped (R6) and the districts as the program's list (R7).
- `tests/integration/districtJobs/scheduledRunFailures.test.mjs`: its five seeded items carry the district (R6), and the district's active record is seeded before each case (R7).
- `tests/platform/districtInactiveRefusal.test.mjs`: its "no label" case runs with a second district known (R5).

### The gate, with numbers (end tree `ecf5a3dc38a6`)

- Platform and tools: 25,038 tests, 25,035 pass, 0 fail, 3 skipped. Lint: exit 0.
- Both builds exit 0; first load within baseline and unchanged; functions manifest identical to next `main`.
- Emulator suites: 45 of 45 exit 0, 2,141 tests, 0 fail (among them `test:rules` 590, `test:challenge-finish` 869, `test:callable-boundaries:emulator` 166, `test:district-jobs:emulator` 28, `test:district-readiness:emulator` 13, `test:two-district-rehearsal:emulator` 28).
- CI job `polish-screens`: its 28 steps, 28 pass (two of them need the job's own `AUDIT_ORIGIN` and were run with it).
- Switch ledger: the join against `ed4c212c7` and against `54ecf00dc` exit 0; R6 against the base exit 0; R5 against its parent exit 0; R7 against R5 exit 0; the whole set from next `main` `54ecf00dc` in one step exit 0.

How the runs sit on the trees, exactly: the builds, the first load, the functions manifest, `polish-screens` and 44 of the 45 emulator suites ran on the tree one test-file fix earlier (`d6ba2eaef653`); the end tree differs from it in one file, `tests/integration/districtJobs/scheduledRunFailures.test.mjs`, and the one suite that holds that file (`test:district-jobs:emulator`) was run again after the fix: 25 of 25 on BASE-SEEDS, 28 of 28 on R7. Lint and the platform suite were run again on the end tree itself.

### Mutations (each planted fault turned the named test red, then was taken out)

- R5, `noLabelIsTheOneDistrict.test.mjs`: the request never says "try again" (2 fail); the answer taken from the last request handed in rather than this one's (1); an active record that is not valid not counted (1); the student's words changed (1); the request carries no answer of its own (1).
- R6 and R7, `scheduledRunFailures.test.mjs`: without the district on the seeds, 5 fail on R6; without the district's record, 5 fail on R7 (this is how the fault was found).
- R6, `recoveryOnlyBlankEverywhere.test.mjs`: without its stand-ins, 7 fail.
- The mutations of the older cut (the one district never handed in, a failed read taken as "one", the helper giving up under R7, readiness line 22) are in the section below; the code they break is unchanged here.

### NOT RUN

- The full platform suite and the emulator suites on R6, R6-T, the guard, BASE-SEEDS and R5 each alone on this base (the full runs were on the end tree; on R5 the ruling test and 127 tests beside it ran).
- 44 of the 45 emulator suites, both builds and `polish-screens` on the end tree itself (they ran one test-file fix earlier, as said above).
- The browser journeys outside `polish-screens` (the built app is byte-identical to the base's).
- The older cut's mutations again on this base.
- Nothing was run against any real project. No operator command below was run.
- The head of this branch itself (the end tree plus these record files) was not gated; the end tree was.

### The operator's steps. Nobody has run these.

File and line are from the end tree; where `main` does not yet hold the line, that is because R1 to R4 and this set are not on `main`.

**The readiness report** (reads only, `scripts/district-readiness.mjs:5`; `--expect` at `:11`; exit 0 only when no line is NOT READY, `:18`; it writes nothing, `:21`):

```
node scripts/district-readiness.mjs --district <id> --project <project-id> --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect claimRequired=true
```

**R6 (`scopeJobWalks`), on its day:** line 3 (backfill completeness, `scripts/lib/districtReadiness.mjs:10`), line 9 (the scheduled jobs, `:30`), line 10 (records no pass walks, `:37`; it must read zero) and line 25 (the seven indexes of the scoped walks, `:125`, with `--indexes <file>`, `scripts/district-readiness.mjs:8`) read READY. A walked record with no district is found by no pass after R6.

**R5 (`claimRequired`), on its day:** the backfills are done, and the whole readiness report reads READY, lines 21, 23 and 24 in order among them (`scripts/lib/districtReadiness.mjs:101`, `:107`, `:115`). The release tool holds this itself: it refuses the release that turns `claimRequired` on unless `--readiness <file>` names that project's report, made within a day, judged with `claimRequired` on, READY as a whole (`scripts/lib/releaseReadinessGate.mjs:110`: any NOT READY line stops it, line 3 for one), with lines 21, 23 and 24 in order (`:39-45`; `scripts/release-firebase.mjs:57-64`). By the ruling nobody is refused while one district is known, so these lines protect the day a second district is made active; the integrator ruled the guard stays as built. Accounts are labelled by the claims tool, dry run first (`scripts/backfill-district-claims.mjs:7`; the write, `:11`). By hand: each address in the deployed `INITIAL_TEACHER_EMAILS` has a staff record carrying the district.

**R7 (`knownDistrictsFromRecords`), on its day:** line 1 (the district's record exists, is valid and active, `:8`) and line 9 (`:30`) read READY: with R7 on and no active, valid record for the program's own district, every scheduled job's run fails (`functions/lib/districtRequest.js:922`).

**Before a second district's record is made active** (not before any of the three): lines 12, 13, 19 and 22 (`:46`, `:54`, `:73`, `:103`) as well as 21, 23 and 24.

**The release, the check and the way back** are the same commands for each switch:

```
node scripts/release-firebase.mjs            # the plan; deploys nothing
node scripts/release-firebase.mjs --execute  # the release, in AGENTS order, Hosting last
node scripts/release-firebase.mjs --whats-live
```

(`AGENTS.md:246-247` and `:313`; `scripts/release-firebase.mjs:14-16`.) The plan should name Cloud Functions only. Afterwards: the readiness report again, then one real sign-in of each kind by a person who agrees to try it (the root administrator first, a teacher with Google, a student with a PIN, a student with Google). The way back for each is a release of the commit before it; none of the three writes anything, so there is nothing to undo in the data. They come off in reverse order (R7, then R5, then R6), and R5 comes off before any release that turns R2's switches off.

**The late-pass bonus tool** needs `--district <id>` once `claimRequired` is on (`scripts/pay-late-pass-bonus.mjs:20-22`).

### What `refuseInactiveDistrict` would add (a separate question for the owner; it is off and stays off, Q88)

With it on, a district whose record says it is not active (being set up, suspended, ended) is refused, at sign-in and at every request, where today it is served (`functions/shared/districtTenancy.mjs:106-117`). A district with no record, or a record that is not valid, is not refused by it, and a failed read keeps the last answer. For the current single district it changes nothing while its record reads active, and it locks everyone out if that record is ever set to anything else. This lane's recommendation, which the integrator has: leave it off until a second district exists.

## The district set on `main` `7205e19b49f0`: R6, R5 and R7 with one known district still served (SUPERSEDED by the section above, 2026-12-27)

This was the cut before next `main`; audit four read it. Everything here is on this branch as commits (the branch holds the set by a merge) and as patch files in `district-on-main/`.

**The ruling this follows (the integrator, 27 December).** While exactly one district is known, whoever can sign in and work today still can on the day each release is live; a missing or empty label counts as that district; once a second district is known, a caller or record with no label is refused. A failed read of the district records is "try again", never "one". `refuseInactiveDistrict` stays off.

**Base.** `126a8e85d265f1900d0f60c6772fd21525a170bf`, tree `a8e44911e8b83c7caeec42c7e7add0c9548c8369`. It is this lane's draft join of the district claims work (`630dbeb6e4e1`) onto the remade R4 (`ecbefd262657`, which is on `main` `7205e19b49f0` and holds R1 to R4 with R2 final): merge commit `09f69e2417a6` plus one ledger commit. So each patch below assumes on: `stampNewWrites`, `dualWriteDistrictSettings` (R1), `issueDistrictClaim`, `requestDistrictFromAccount` (R2), and what R3 and R4 turn on in that tree; R5 also assumes `scopeJobWalks` (R6); R7 assumes R6 and R5. The R3/R4 lane has pushed newer commits since (`ed4c212c7`); they are not merged in here.

| # | Patch (`district-on-main/`) | Commit | Tree | sha256 of the patch file |
|---|---|---|---|---|
| 1 | `1-R6.patch` (`scopeJobWalks` on; 23 files) | `bf89788c2555cebec9de6a7df1a96eaa6102354b` | `2f1f9b8ebe606b9b2a030e0f3225ebb6c9733870` | `01585ec5b6d18075eba0dc44b4c67240c2c6eb9ac81d513a0eee21e1d066aaf7` |
| 2 | `2-R6-T.patch` (tests only) | `e3549d84d665d5c990156239340a718bbdc2f490` | `e0842a9f9dcdeedfb956eca28e4b0b05f8cb69b1` | `27206b0060e4edca3a9f71f14c79ec7320be12a426593cd15a128572080a63e1` |
| 3 | `3-GUARD.patch` (the release tool asks for the readiness report) | `dc56ba95b776e168c01eb05cf396ad6e5509b4d5` | `45971611171f847102374532fa13d030f594889a` | `07c72c7205b003617dce8429a4f609c980a037180fde04015369bc0e7bf7d690` |
| 4 | `4-BASE-SEEDS.patch` (tests only) | `fbace5cacd069284fdf05dc9742ba0783cfdac50` | `698e235652dee8692cee7c69edad8caa5ffd35ae` | `b6f74c1b6e444794d5dd46f61f0d24af13e5b1c7d0206bb63217fcd883964023` |
| 5 | `5-R5.patch` (`claimRequired` on; 205 files, 194 of them tests) | `b0e74b6c1e1ab6038b6ec0d0ba8f7cd9ee88f259` | `fa4d058feea05f63a5980311648a9bab04575141` | `0726c068bf3fd654b9ac91494f9657cc5f63b22e807443ca8a2711cd0cb6b385` |
| 6 | `6-R7.patch` (`knownDistrictsFromRecords` on; 64 files, 53 of them tests) | `18e27c6f075afbcee28fad5deff9f889ee0225f7` | `01cca6021c53505c10579cef4c8d9ae161ac0802` | `34ccad3d71d48fdb37baa8f4664390ce10ae1d656bd1a57ed647765bba4ebfa9` |
| 7 | `7-LEDGER.patch` (ledger records only, so the whole set measures clean from `main` in one step) | `eb79399cb62ac130ba96f5810d39a05263c765d1` | `9c8159cc5d8caa8f07568ecd9dd7219d7d354789` | `08d4cc9dc5bf7868cfa35cc1db3211de4410e3eb4a752c454fde1f14426171c4` |

**How to rebuild.** `git checkout 126a8e85d265` (it is reachable from this branch), then `git am --committer-date-is-author-date slice-patches/district-on-main/[1-7]-*.patch` in number order; the commits and trees above come out.

### What each switch changes in the code the functions load

- **R6:** `functions/shared/districtTenancy.mjs` only (the switch and its comment).
- **R5:** the switch; `functions/shared/districtTenancy.mjs` and `functions/lib/districtRequest.js` (a caller with no label is the one known district's, using R2's own helper `functions/lib/oneKnownDistrict.js`, no second copy); `functions/lib/districtStamp.js` (a sign-in with no label never stamps a staff record as naming none); and one operator script, `scripts/lib/recordReadersRewrite.mjs`, which with the switch on would otherwise have refused a student row with no label (found by its own emulator test; mended inside R5 on the standing rule to build on the recommendation; the integrator has it by message).
- **R7:** the switch; `functions/lib/oneKnownDistrict.js` (the helper answers from the active records plus the program's list instead of giving up); `functions/lib/districtRequest.js` (an assignment in no class is the one known district's while one is known); `functions/lib/districtRecords.js` (comment); `scripts/lib/districtReadiness.mjs` (the switch alone no longer counts as "a second district" for lines 12, 19 and 22; line 22 is NOT READY only when the records are read and a second district is known).

Nothing under `src/`, no rule, no index changes in patches 1 to 7.

### What a person in the current single district sees change: nothing

- Built app: 827 files, every one byte-identical between the base `126a8e85d265` and the end tree `9c8159cc5d8c` (same fixed build stamp). First-load report identical line for line; within baseline.
- Functions: 286 definitions on `main`, 286 on the end tree, every definition identical.
- R2's own sweep (`tests/platform/studentsServedAsBeforeR2.test.mjs`) passes with R5 and R7 on, its baseline made stricter (it now also stands `claimRequired` and `knownDistrictsFromRecords` off for the "before" side).
- New test `tests/platform/noLabelIsTheOneDistrict.test.mjs` (5 cases in R5, a 6th in R7).
- For audit four, three things that are the same as today but worth a look: a teacher with an unverified email and no label is served while one district is known; when the database cannot be read a request is refused with "try again" and one extra log line; a signed-out caller's request now reads the `districts` collection once (kept for a minute).

### Tests where a second district now stands in

Under the ruling, a test that proved "no label is refused" now proves it with a second district known, and asserts beside it that the one-district case passes. No test is skipped, none loosened, no baseline raised (added `skip`/`todo`/`only`: 0 in both patches; R5 adds 278 assertion lines and removes 34; R7 adds 143 and removes 52, the removed ones replaced by the second-district form). The files: `district-on-main/tests-changed-R5.txt` (194) and `tests-changed-R7.txt` (53).

### The gate, with numbers (on the end tree `9c8159cc5d8c`, every check on that tree)

- Platform and tools: 24,883 tests, 24,880 pass, 0 fail, 3 skipped. Lint: exit 0.
- Both builds exit 0; first load within baseline; functions manifest identical to `main`.
- Emulator suites: 39 of 39, 2,033 tests, 0 fail (among them `test:rules` 497, `test:challenge-finish` 869, `test:callable-boundaries:emulator` 166, `test:district-jobs:emulator` 23, `test:district-readiness:emulator` 13, `test:two-district-rehearsal:emulator` 28).
- CI job `polish-screens`: its 28 steps, 28 pass (two of them need the job's own `AUDIT_ORIGIN` and were run with it).
- Switch ledger: R5 against its parent exit 0; R7 against R5 exit 0; the whole set from `main` `7205e19b49f0` in one step exit 0.
- On R5 alone (before R7): platform 24,877 tests, 0 fail, 3 skipped; the emulator suites that R5 touches green after its fixes (`challenge-finish` 869, `callable-boundaries` 165, `district-backfill-undo` 3, `district-jobs` 21, `test:rules` 497).

### Mutations (each planted fault turned the named test red, then was taken out)

- R5, `noLabelIsTheOneDistrict.test.mjs`: the one district never handed in (2 fail); a failed read taken as "one" (1); always the current district (3); an empty label served with the switch off (1); the records read with the switch off (1). The sweep with "never handed in": 1 fail. The operator script with a hard-coded district: its emulator case fails.
- R7: the helper gives up under R7 as it did before (3 fail); readiness line 22 put back to its old verdict (the new one-district assertion fails).

### NOT RUN

- The full platform suite and the 39 emulator suites on R6, R6-T, the guard and BASE-SEEDS each alone on this base (their changed test files ran: 165 tests, 0 fail; the full runs were on R5 and on the end tree).
- The whole platform suite on R5 after its last one-line test fix (the file itself: 13 of 13), and the 39 emulator suites on R5's final commit as one run.
- The browser journeys outside `polish-screens` (the built app is byte-identical to the base's).
- The mutations of R6, R6-T and the guard again on this base (they are recorded in their older sections below).
- Nothing was run against any real project. No operator command below was run.
- The head of this branch itself (the end tree plus these record files) was not gated; the end tree was.

### A fault this showed in the stack, written up and not widened

On BASE-SEEDS (before R5), four emulator tests were already red on this base: R6's scoped walks skip a job record that carries no district, and those tests' seeds carried none. R5 labels the seeds (tests only). Whether a real job record with no district can exist after the backfill is what readiness line 10 counts; it must read zero before R6.

### The operator's steps. Nobody has run these.

File and line are from the end tree `9c8159cc5d8c`; where `main` `7205e19b49f0` does not yet hold the line, that is because R1 to R4 and this set are not on `main`.

**The readiness report** (reads only, `scripts/district-readiness.mjs:5`; `--expect` at `:11`; exit 0 only when no line is NOT READY, `:18`; it writes nothing, `:21`):

```
node scripts/district-readiness.mjs --district <id> --project <project-id> --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect claimRequired=true
```

**R6 (`scopeJobWalks`), before the release:** line 3 (backfill completeness, `scripts/lib/districtReadiness.mjs:10`), line 9 (the scheduled jobs, `:30`), line 10 (records no pass walks, `:37`) and line 25 (the seven indexes of the scoped walks, `:125`, with `--indexes <file>`, `scripts/district-readiness.mjs:8`) read READY. A walked record with no district is found by no pass after R6.

**R5 (`claimRequired`).** By the ruling, with one district known nobody is refused, so no readiness line is a condition of R5's safety. **Lines 13, 21, 23 and 24 (`scripts/lib/districtReadiness.mjs:54`, `:101`, `:107`, `:115`) are the condition before a SECOND district's record is made active**, because from that moment a caller or a record with no label is refused: every class and class code carries a district (13); never `claimRequired` on with `requestDistrictFromAccount` off (21); the root administrator's staff record carries the district (23); every staff account's staff record does (24); and, by hand, each address in the deployed `INITIAL_TEACHER_EMAILS` has a staff record carrying the district. Accounts are labelled by the claims tool, dry run first (`scripts/backfill-district-claims.mjs:7`; the write, `:11`).

One thing stands beside that and is with the integrator as a question: the release tool's guard (patch 3, kept as ruled) still refuses the release that turns `claimRequired` on unless `--readiness <file>` names a report made within a day, READY, with lines 21, 23 and 24 in order (`scripts/release-firebase.mjs:57-63`, `scripts/lib/releaseReadinessGate.mjs:38-44`). So as built, the operator still needs those lines in order on the day of R5, although the ruling no longer needs them for R5.

**R7 (`knownDistrictsFromRecords`), before the release:** line 1 (the district's record exists, is valid and active, `:8`) and line 9 (`:30`) read READY: with R7 on and no active, valid record for the program's own district, every scheduled job's run fails (`functions/shared/districtTenancy.mjs:192-193`). Lines 12, 19 and 22 (`:46`, `:73`, `:103`) are conditions before a second district is made active, not before R7.

**The release, the check and the way back** are the same commands for each switch:

```
node scripts/release-firebase.mjs            # the plan; deploys nothing
node scripts/release-firebase.mjs --execute  # the release, in AGENTS order, Hosting last
node scripts/release-firebase.mjs --whats-live
```

(`AGENTS.md:246-247` and `:313`; `scripts/release-firebase.mjs:14-16`.) The plan should name Cloud Functions only. Afterwards: the readiness report again, then one real sign-in of each kind by a person who agrees to try it (the root administrator first, a teacher with Google, a student with a PIN, a student with Google). The way back for each is a release of the commit before it; none of the three writes anything, so there is nothing to undo in the data. They come off in reverse order (R7, then R5, then R6), and R5 comes off before any release that turns R2's switches off.

**The late-pass bonus tool** needs `--district <id>` once `claimRequired` is on (`scripts/pay-late-pass-bonus.mjs:20-21`).

### What `refuseInactiveDistrict` would add (a separate question for the owner; it is off and stays off, Q88)

With it on, a district whose record says it is not active (being set up, suspended, ended) is refused, at sign-in and at every request, where today it is served (`functions/shared/districtTenancy.mjs:106-117`). A district with no record, or a record that is not valid, is not refused by it, and a failed read keeps the last answer. For the current single district it changes nothing while its record reads active, and it locks everyone out if that record is ever set to anything else. This lane's recommendation: leave it off until a second district exists and the owner wants "pause a district" to mean "nobody in it can work".

## Where this stands (2026-12-22)

**The stack is re-cut once on the lead's new claims tip, in the owner's calendar's order: R6, R6-T, R5, R7** (the lead's rulings, 22 December, 09:19 and 09:22 UTC). The tip is `claude/pr-district-claims` `630dbeb6e4e1ddaf59cb32d6a12ba9ff9cbc18e7` (tree `8a1d95f57ca542a99748bc1e33a6c74fec688cdd`), which has `main` `d9b7ad8b57e4` inside it, R1 to R4 and the four fixes R5-PRE to R5-PRE4. Each patch gets its own full gate there, one at a time, and is delivered after it.

| Patch | What it is | State on the new tip |
| --- | --- | --- |
| **R6** | `scopeJobWalks` on, one commit on the tip, without R5 | **GATED GREEN.** [`r6-on-630dbeb6/R6.patch`](r6-on-630dbeb6/R6.patch), sha256 `8f05990b…d4cd`, tree `4277120e…`. Record: "R6 on `630dbeb6`" below |
| **R6-T** | tests only, one commit on R6: the seven scoped walks' indexes are in `firestore.indexes.json`, and the answer history reduction is held scoped (audit four's two findings on R6, row `72586b2b7`) | **GATED GREEN.** [`r6t-on-630dbeb6/R6-T.patch`](r6t-on-630dbeb6/R6-T.patch), sha256 `05e60127…87c1`, tree `e979f806…`. Record: "R6-T on `630dbeb6`" below |
| **Guard** | RELEASE-REFUSES-WITHOUT-READINESS: the release that turns `claimRequired` on is refused without the readiness report; readiness line 25. Tools and tests only, one commit on R6-T | **GATED GREEN; audit four: TAKE, nothing owed (23 December, 01:18 UTC).** Re-cut after its TAKE WITH CHANGES on the first cut. sha256 `aab91903…2ec2`, tree `9ac1cac7…`; the first cut (`527983bd…`) is superseded. [`guard-on-630dbeb6/RELEASE-REFUSES-WITHOUT-READINESS.patch`](guard-on-630dbeb6/RELEASE-REFUSES-WITHOUT-READINESS.patch), sha256 `527983bd…8345`, tree `9c30a83f…`. Record: "RELEASE-REFUSES-WITHOUT-READINESS on `630dbeb6`" below |
| **BASE-SEEDS** | tests only, one commit on the guard: nine class seeds in eight test files carry the district | **GATED GREEN.** [`base-seeds-on-630dbeb6/BASE-SEEDS.patch`](base-seeds-on-630dbeb6/BASE-SEEDS.patch), sha256 `d9a023ab…5c97`, tree `15ec8eb9…`. **Audit four: TAKE, nothing owed** (2026-12-23, 07:29 UTC). One driver finding is left that fails in our containers and passes in CI on `main` (below). |
| **R5** | `claimRequired` on, one commit on BASE-SEEDS | **GATED GREEN, JOURNEYS RUN (2026-12-25); audit four: TAKE, nothing owed (after its TAKE WITH CHANGES; the changes are in this cut).** Before landing it needs one cut on `main` with its own full gate. [`r5-on-base-seeds/R5.patch`](r5-on-base-seeds/R5.patch), sha256 `5033b5c5…b7af`, tree `ba397126…`. Record: "R5 and R7 on BASE-SEEDS" below |
| **R7** | `knownDistrictsFromRecords` on, one commit on R5 | **GATED GREEN, JOURNEYS RUN (2026-12-25); audit four: TAKE, nothing owed (after its TAKE WITH CHANGES; the changes are in this cut).** Before landing it needs one cut on `main` with its own full gate. [`r7-on-r5/R7.patch`](r7-on-r5/R7.patch), sha256 `7f6c3725…e8d9`, tree `fba7186c…`. Record: "R5 and R7 on BASE-SEEDS" below |

**A gap in this lane's gate (found 22 December on the lead's question).** The gate runs the platform tests and the 38 emulator suites of `full-platform-suite.yml`. It does not run the browser drivers of the other workflows, nor `tests/platform/retroactiveAccommodationEmulator.test.mjs` under its emulator (only the journeys workflow does; in the platform run its two cases are skipped). Measured on the emulator: the base 1 pass 1 fail (a class seeded with no district; the readiness lane's to fix), R6 the same, **R5 and R7 0 pass 2 fail**: the test's caller carries no district, so `claimRequired` refuses it. That is a test seed, not a product fault. By the lead's ruling: R5 carries the caller's re-pin on the next claims tip; 27 drivers that load server code, five browser scripts run through `npm run`, and that test are run once on the new base and once on R7's tip; **R5 and R7 are marked "gate green, journeys not run" until then, not gated.** R6 adds nothing to that test's red and stands as gated. The claims tip moves once more (seed fixes only); the four patches are re-applied on it.

The four fixes beneath R5 are on `main`: R5-PRE and R5-PRE2 (#864), R5-PRE3 (#876), R5-PRE4 (#882). `refuseInactiveDistrict` is not turned on anywhere (the owner's answer to Q88).

**The earlier cuts, in the old order (R5, then R6, then R7 on the claims tip `7d8dd99b`), were each gated green and are superseded by the cuts above:** R5 (tree `23cc8ecc…`), R6 (tree `7d350a40…`, audit four: TAKE WITH CHANGES, row `72586b2b7`, nothing that ships changes) and R7 (tree `b07ea99f…`: platform and tools 24,086 tests, 24,082 pass, 0 fail, 4 skipped; lint 699 as its parent; build byte-identical; 277 functions identical; ledger against its parent exit 0; all 38 emulator suites exit 0, 1,569 of 1,569; one run, 07:45 to about 09:40 UTC on 22 December). Their sections are kept below for what each switch does, the measurements and the operator's steps, which stand; their hashes, bases and "assumes R5 on" in the old R6 record do not.

## What is in this folder

| Folder | What it is |
| --- | --- |
| `r6-on-630dbeb6/` | **The current `R6.patch`** (on the new claims tip, without R5) and the proofs of its gate: the mutation runs, both ledger runs, one line per emulator suite. |
| `r6t-on-630dbeb6/` | **`R6-T.patch`** and the proofs of its gate: the mutation runs (with the emulator case), the ledger run, one line per emulator suite. |
| `base-seeds-on-630dbeb6/` | **`BASE-SEEDS.patch`** and its proofs: the driver list on the base, the eight base reds on the patch, the ledger run, one line per emulator suite. |
| `r5-on-base-seeds/` | **The current `R5.patch`** (one commit on BASE-SEEDS) and its proofs: the ledger run, one line per emulator suite, the nine driver files' change. |
| `r7-on-r5/` | **The current `R7.patch`** (one commit on R5) and its proofs: the ledger run, one line per emulator suite, the 33 journeys on its tip. |
| `on-track-nothing-done/` | "On Track" is never said of a student who has done nothing (the owner's yes to Q323; a fix, no switch). `ON-TRACK-NOTHING-DONE.patch`: one commit on `main` `716113f5d045`, 10 files; sha256 `1a33bcef8079a53381ccf80b37dde6176f7ba7efda037d1cb5cce6e1d9d21e53`, tree `e46bc037bb0c6a98d59c57b9314210a007d16bbc`, `git am --committer-date-is-author-date` gives `d8d69f25e33e92f3ac5cddf0d9f729c7f1993d86`. What a teacher sees change: Weekly Path reads "Not started" for a week with sessions to do, none done, not overdue; Domain readiness reads "No evidence yet" at a score of 0; the learning profile carries no engagement label with no completion figures, and also with figures and nothing assigned (named in the patch note for the owner; no screen gives it figures today). Gate: platform and tools 24,496 tests, 24,492 pass, 0 fail, 4 skipped; lint 721 = `main` 721, no new warning; both builds exit 0; five built files change size (`weeklyPathGoal` +89 bytes, `courseRigor` +132, `StudentsRoster` -73, `studentLearningProfile` -5, `canonicalCcmrHydration` -5), every other file the same size; first load: sign-in and student home, no file changes size; teacher home +28 bytes gzip (`weeklyPathGoal` +27, `studentLearningProfile` +1), the ratchet's three figures unchanged to 0.1 KB and within baseline; 280 functions identical; ledger exit 0; 17 planted faults red (`planted-faults.txt`). NOT RUN: the emulator suites; the browser drivers; any browser look at the three screens. With audit nine. |
| `on-track-nothing-done/` third cut | The same fix after audit nine's read and the owner's words to Q328, re-cut where the lead said (parent `a9527a252acc31ea911fd2c0c6ae27abcc3eed22`, tree `272a602a87265d1b3b1f4d37493ffffbce82befd`; that parent is not on `main`). `ON-TRACK-NOTHING-DONE-3.patch`: one commit, 16 files, +571 -15; sha256 `bb2ff3a55dd3b0d8709390ddac4693c6e90b23709f2c3cd90503412aa1f5c881`, tree `266582525892b3827f39441d345de5e8e2b79fe0`, `git am --committer-date-is-author-date` gives `71ad6a787eefa6542de6ca7c98956f560d5b9242`. It supersedes the row above. What a teacher sees change, beyond the first cut: Weekly Path reads "No goal this week" for a week with no session to do; Domain readiness reads "Not enough evidence yet" (not "No evidence yet") at a score of 0; while this week's sessions are still being read the Complete and Engagement cells read "…", and when the read failed all three cells read "Unavailable" under one sentence, where a failed read used to show every student "0 / 0% / Not started". "Unavailable" and the sentence are new on this screen and go to the owner with the patch. A student sees nothing change. Gate, on this tree against its parent: platform and tools 24,612 tests, 24,608 pass, 0 fail, 4 skipped; lint 725 = parent 725, no new warning; both builds exit 0 (793 files); five built files change size (`WeeklyPathControls` +1,157 bytes, `courseRigor` +140, `TeacherWorkspace` +21, `StudentsRoster` -73, `canonicalCcmrHydration` -5), every other file the same size; first load: student home 193 files, none changes size (gzip total -44 bytes, from compression of four files whose raw size moves by 0 or -5); teacher home +8 bytes gzip (`TeacherWorkspace` +21 raw); the ratchet within baseline; 281 functions identical; ledger against the parent exit 0. **Ledger against today's `origin/main` exits 1** ("8 of this branch's recorded hunks are gone"): `main` moved to `498674247c56` after this was cut and changed `TeacherWorkspace.jsx` and `StudentsRoster.jsx`, which this patch also changes, so it must be re-cut on `main` before it can merge. 32 planted faults red (`planted-faults-3.txt`). NOT RUN: the emulator suites; the browser drivers. With audit nine (2026-12-24, 01:21 UTC). |
| `on-track-nothing-done/` fourth cut | The same fix re-cut where the lead said, on the head of the open pull request #958 (parent `660aea7dd4ea3624e77a6fd4c33625f5446a43b3`, tree `04ea7fc6b030756bad2d2a09c1d286ff0f54fe78`; that parent is not on `main`, so this must not be merged before #958). `ON-TRACK-NOTHING-DONE-4.patch`: one commit, 16 files, +588 -15; sha256 `a3bdeba9f67ffa2881aa2d9ed5d30c7761145edc8713ab7562ca858de7ced180`, tree `a4c2230e0ec1954d7cfd4ab9f010be147c90e3e0`, `git am --committer-date-is-author-date` gives `bf5f1cdff253b3efdcbe9f4cd337e25e58945275`. It supersedes the two rows above. What a teacher and a student see change is as the third cut says. Gate, on this tree against its parent: platform and tools 24,620 tests, 24,616 pass, 0 fail, 4 skipped; lint 729 = parent 729, no new warning; both builds exit 0 (794 files each); six built files change size (`WeeklyPathControls` +1,220 bytes, `courseRigor` +140, `TeacherWorkspace` +21, `StudentsRoster` -73, `canonicalCcmrHydration` -5, `studentLearningProfile` -5), every other file the same size; first load: sign-in 19 files, none changes raw size; student home 193 files, one changes raw size (`studentLearningProfile` -5 bytes; gzip total +42 bytes, from compression of files that carry hashed names); teacher home 40 files, `TeacherWorkspace` +21 raw, +8 gzip (gzip total +20); the ratchet within baseline; 281 functions identical; ledger against the parent exit 0. The browser journey for Weekly Path (W1 to W3) passed on this tree. NOT RUN: the emulator suites; the 33 browser drivers. With audit nine and the lead (2026-12-24, 05:49 UTC). |
| `pacing-calendar-by-district/` | A district is paced by its own teaching calendars, or by none (the owner's yes to Q324; the lead's option 1 of 18:21 UTC, 23 December). `PACING-CALENDAR-BY-DISTRICT.patch`: one commit on `main` `716113f5d045`, 25 files, +567 -35; sha256 `d19016e5314f0dcf6593101c2396bff50d995807440304e707b28e27685411fd`, tree `f3139750c609a604a332dd7e9fa3cf821a3dcd69`, `git am --committer-date-is-author-date` gives `8895ab4da4c490b4ace5d2bce01015728c5cbb32`. What a person in the current district sees change: nothing (a caller that names no set gets the shipped set; the current district is answered from the program's own list). **A guard is replaced, not dropped, and is its own line here as the lead asked:** `tests/platform/browserCarriesDistrict.test.mjs` no longer says `AuthProvider.jsx` never names `__BROWSER_CARRIES_DISTRICT__`; it now says the file names it exactly once, pins the whole statement character for character (one lazy import that holds the calendar set and nothing else), refuses every helper of the switch's module and the queries switch by name, and refuses the constant under any other name. Audit nine is asked to say the new guard is no weaker. Gate: platform and tools 24,502 tests, 24,498 pass, 0 fail, 4 skipped; lint 721 = `main` 721, no new warning; both builds exit 0; 280 functions identical; ledger exit 0. The build, switch off as shipped (`build-proof.txt`): the sign-in entry file is byte for byte `main`'s once hashed file names are set aside (17 of 19 sign-in files identical, the other two the same size and differing only in the build stamp); the build holds no file with `sessionPacingCalendar` in it and the same 785 files as `main`, so nothing is fetched; student Home grows 53 bytes gzip (705,884 to 705,937: `unifiedMastery` +50, `studentPathOptions` +10, the rest hashed-name noise), 689.3 to 689.4 KB on the ratchet's report, within baseline, baseline not raised; lazy files `PacingControls` +209 bytes, `districtProfile` +275, `MyMathPathApp` +1. Planted faults: 32 distinct, all red (`planted-faults.txt`; two got through the first run and each got an assertion). NOT RUN: the emulator suites; the browser drivers; a build with the switch on; anything real. |
| `check-delivered-rigor/` | "Check delivered rigor" can be pressed (dead-controls walk, the rigor button; the lead's "carry on to its gate" of 21:07 UTC, 23 December). `CHECK-DELIVERED-RIGOR.patch`: one commit on `main` `716113f5d045`, 9 files, +439 -13; sha256 `ff9f7345fb6b3b4eb66700930d38cba609e247b06537c583357c02674d25e7c8`, tree `b3a123688eb15cf50023d63a756ac22a4cae1945`, `git am --committer-date-is-author-date` gives `5b1acb3ca05aa3d0072feea5f0c224676408a12b`; on `main` `5083a3cd6aac` it applies clean, tree `8e56e12a225aa1573677333f9814c550dcfb6fc0`. **What a teacher sees change, and it is the fix itself:** the button was only in the class overview, which Classes draws only when every student's full record is loaded, and Classes never loads them, so it was on the screen 0 times. Now the "Live class mode" box on Classes carries the line "Delivered rigor is not loaded. It answers whether adaptive assignments are actually varying what this class receives." and the button "Check delivered rigor" ("Reading delivery history…" while it reads); a press reads one query a student of the class on the screen and no student record, and the answer is in the overview's own words. **One sentence is new and is the owner's to approve:** "No delivered question is on record for this class yet, so there is nothing to compare." (the overview said nothing at all in that case). A student sees nothing change. Gate: platform and tools 24,498 tests, 24,494 pass, 0 fail, 4 skipped; lint 721 = `main` 721, no new warning (the first run had one, in the new journey file; mended, re-cut, the whole gate run again); both builds exit 0; 280 functions identical; ledger exit 0. The build (`build-proof.txt`): one file changes size, `ClassesWorkspace.js` 20,632 to 22,785 bytes (gzip 6,124 to 6,496), fetched when Classes is opened and in no first-load set; every first-load file is the same raw size as `main`'s. Planted faults: 14 in the unit tests and 4 in the browser journey, all red (`planted-faults.txt`, with the one fault the journey cannot see and why). Browser journey `tests/browser/teacherWorkflow/classRigorJourneys.mjs` green on the patch (8 students: 8 queries, 26 history documents read, no student record) and red on `main`. NOT RUN: the emulator suites; the 33-item browser driver list; anything real. |
| `assignment-read-scope/` | Assignment read scope: what turning the two flags on needs. `READ-ASSIGNMENT-READ-SCOPE.patch`: one commit on `main` `e9327740ce0d`, a read-only lookup that prints the two flags; sha256 `1a27f6b8c6a477b8a343d10b3df395261fa7c97968fa7b0981fccdd46249c4dc`, tree `597307c8f613e8c8b96436617586bd2a7dc0473f`. Not part of the district stack. Its record is with audit four. `COUNT-READ-SCOPE-STUDENTS.patch`: one commit on `main` `dc8f618d28a3`, a read-only count of the students the read scope would leave with no class (no class id, one that is not text, one with a stray space; sign-in links naming a student with no roster row); SECOND CUT, after audit four (it now prints what it does not count on every run, and counts links whose student id is not text): sha256 `461860fdd6615a242c22c35f3f41927fe31de275371b76f0fdac56f433ad90e1`, tree `34d710b5bf3d4ae74ef2f597e6e23a62890feaf9`, `git am --committer-date-is-author-date` gives `1b1f1de3d1b639a805944161b58cf37d70fa2243`. The numbers that follow are the first cut's (sha256 `caf6a29d…c687`, tree `54bb3c54…e704`); on the second cut only its own tests were re-run, 11 of 11, with 7 more planted faults red. Platform 22,331 tests: 22,328 pass, 0 fail, 3 skipped; tools 2,030 pass, 0 fail; lint 718 = `main`; ledger exit 0; 20 planted faults red (`count-planted-faults.txt`); by hand on the emulator five ways, database unchanged (`count-by-hand-on-the-emulator.txt`). NOT RUN: anything real; the emulator suites. **Audit four: TAKE on the second cut, nothing owed.** `REAL-RULES-BROWSER-HARNESS.patch`: one commit on `main` `dc8f618d28a3` (applies unchanged on `716113f5d045`), tests only, 7 files: a student signs in through the app's own sign-in screen and opens a lesson in a real browser, under the repository's own `firestore.rules` on the emulators, with the two flags absent and with both on; sha256 `a500bff95e4201d15c820127572cf6baba519c1b693d3a371d23d8a9ea49ab9a`, tree `25cc71e991d08c38f02354bd7b6dabfbd30a91db`, `git am --committer-date-is-author-date` gives `9d2d39d376bac929cec05fae2d598b228594f835`. Gate: platform and tools 24,358 tests, 24,354 pass, 0 fail, 4 skipped; lint 718 = `main` 718; both builds exit 0, every built file identical to `main`'s but the build manifest (it lists `node_modules` paths), first load the same three figures; 280 functions identical; ledger exit 0; journey green twice; 4 planted faults red against the journey and 12 against its platform test (`harness-planted-faults.txt`). It is in no workflow and no `npm test` script runs it. NOT RUN: anything real; the emulator suites; the 33 browser drivers. **For whoever turns the two flags on (audit four's request): the count's line for class ids with a stray space must read 0, or each one be repaired, before either flag goes on; a student with one does not get past sign-in to a lesson (H4).** |
| `guard-on-630dbeb6/` | **`RELEASE-REFUSES-WITHOUT-READINESS.patch`** and the proofs of its gate: the mutation runs, the ledger run, one line per emulator suite. |
| `r5-on-claims-tip/` | The earlier `R5.patch` (old order, superseded) and the proofs of its gate: the first gate's 29 failures by file, the mutation runs, both ledger runs, one line per emulator suite. |
| `r6-on-claims-tip/` | The earlier `R6.patch` (on R5, superseded) and the proofs of its gate: the mutation runs, both ledger runs, one line per emulator suite; and `weekStart.probe.mjs` with its output, which week the weekly Path job publishes by a class's week start. |
| `r5-pre3/`, `r5-pre4/` | The third and fourth fixes beneath R5, each with its own record. |
| `r6-q107-measurement/` | The weekly Path grades job run twice for a published week, measured on the emulator. |
| `r5/` | The superseded `R5.patch` (on `main` `f3156b0b3`) and the proofs of its gate: the mutation runs, the ledger run, one line per emulator suite. `r5/old-base/`: the same for the cut on the old base. |
| `fixes-on-f3156b0b3/` | The two fixes on the new `main`: the gate of their tip. |
| `r5-pre/`, `r5-pre2/` | The two fixes beneath R5, each with its own record. |
| `rebuild/` | `build-base.sh` and `union-ledger.py`: build the base, and R5 on it, in a new worktree. |
| `r5-measurement/` | The emulator measurement that settled R5's open question. |
| `r5-fault/` | The failing test for the fault R5-PRE fixes, and its red runs. |
| `SHA256SUMS` | sha256 of every file here. |

The earlier `candidates/` folder is removed. Its three patches were cut on a base the first-release lane has since re-cut; the branch history keeps them.

## Switch-on preconditions for two switches that are not this lane's three

Asked of this lane by the lead (22:02 UTC, 23 December) so that they are written where the operator's steps are. Nobody has run any of this against a real project. Each is a hard stop: if it does not hold, the switch stays off.

### The two assignment read switches (`platformFlags/assignmentReadScope`: `studentListScoped`, `studentGetScoped`)

Turning either on REMOVES access: a student can then open and list only their own class's lessons. Before either is turned on:

1. **The real-rules browser journey is green on the tree being released.** `npm run test:real-rules-browser:emulator` (`tests/browser/realRules/studentLessonJourney.mjs`, in `assignment-read-scope/REAL-RULES-BROWSER-HARNESS.patch`; on `main` once #963 lands). It signs a student in and opens a lesson in a real browser under the real `firestore.rules`, with the switches absent and with both on. A CI job that runs it on every pull request and on `main` is cut (`REAL-RULES-BROWSER-CI`, stacked on #963, not yet delivered); until that lands the run is by hand and its output is kept with the release.
2. **Class ids with a stray space: count 0.** The count tool of `assignment-read-scope/COUNT-READ-SCOPE-STUDENTS.patch` (`scripts/count-read-scope-students.mjs`, read only) must print `Students whose row holds a class id with a space before or after it: 0`, on a run that is not `STOPPED EARLY`. A student whose roster row holds such an id is in no class any lesson names, so with the switches on they would see no lesson. The same run's other two lines (`no class id`, `a class id that is not text`) are the same harm and are read with it. Its first live run is the owner's yes.

Neither is a line on the readiness report today.

### A rule that goes by a lesson's school (not built; a design only)

One more precondition, noted now so that it is not lost (the lead's ruling, 24 December): **both assignment read switches above must already be on.** A teacher's read of a lesson passes through the same branches of the rules as a student's, so the two cannot be narrowed apart; a school rule turned on while either read switch is off would not hold for teachers either.

### Counts the operator takes by hand before a release (numbers only, nothing written)

| Count | For | How | Must read |
| --- | --- | --- | --- |
| Students whose row holds a class id with a space before or after it | the two assignment read switches | `scripts/count-read-scope-students.mjs` (in `assignment-read-scope/COUNT-READ-SCOPE-STUDENTS.patch`) | 0 |
| Lessons already stamped by the Library's old repair-on-open (`contentRepair.kind == 'libraryCanonicalWorkflowRestore'`) | the repair fix (`REPAIR-READS-THE-RECORDS`, not yet delivered) | **No script yet.** A read-only count of `assignments` where that field has that value, printed as one number, to be written with the same guard and output rules as the count above. Owed by this lane | any number: it is not a stop. It says how many stored lessons the fix does not mend, since the fix repairs no stored work. The server-side clearing of those stamps is a separate design, not started |

### The pacing calendar by district (`pacing-calendar-by-district/`, the owner's yes to Q324)

Audit nine's TAKE named three things. They change nothing for the current district; each must be closed before a SECOND district is paced by this code:

1. **A calendar file that cannot be fetched.** If `sessionPacingCalendar.js` cannot be fetched, the catch signs the person out and shows the raw error. (A district with no calendar never sees another district's dates; that part holds.) Follow-on patch queued.
2. **No calendar and no saved position.** `planWeeklySessions` then returns nothing, so the server has no plan to check a shortened week against, while the teacher's screen says "No setup is required". Follow-on patch queued.
3. **One district's holidays, given to everyone.** `schoolYear2026-2027.js` is read by five other places (the live class monitor, Ask my teacher, the class-time fact, the school calendar keys, the student controls migration). A short design note goes to the lead first; nothing is built.

## R5 and R7 on BASE-SEEDS: `claimRequired`, then `knownDistrictsFromRecords` (GATED GREEN, JOURNEYS RUN, 2026-12-25)

These are the current R5 and R7. Every earlier R5 and R7 record below is superseded for hashes and numbers; what each switch does, what a person sees, the administrators' note and the operator's steps in those records stand, with the caution under "Not run" here.

| | R5 | R7 |
| --- | --- | --- |
| Switch turned on, and nothing else | `claimRequired` | `knownDistrictsFromRecords` |
| Base, said exactly | `claude/pr-district-claims` `630dbeb6e4e1ddaf59cb32d6a12ba9ff9cbc18e7`, then this lane's four in order: R6 `517a571b`, R6-T `01f58d7a`, the guard `cda2ee95`, BASE-SEEDS `2e77236bc31e043c98341930a2a5593b2dc85024` | R5 below (`c5a29b84fb1cf0ba9b5e81844f7ba8e4877e297c`) |
| Must not be merged without | R6, R6-T, the guard, BASE-SEEDS | all of those and R5 |
| Switches it assumes on | R1 to R4's (as in the R6 record), and `scopeJobWalks` (R6) | the same, and `claimRequired` (R5) |
| Patch | [`r5-on-base-seeds/R5.patch`](r5-on-base-seeds/R5.patch), one commit, 176 files | [`r7-on-r5/R7.patch`](r7-on-r5/R7.patch), one commit, 52 files |
| Commit | `c5a29b84fb1cf0ba9b5e81844f7ba8e4877e297c` | `977917ee6754bb1f0c4c6e9b15871710816dc450` |
| Tree after it | `ba3971268e1721697e313e5dcae29033951c6bef` | `fba7186cb4f68efba372f3fb20145c9a14fbd453` |
| sha256 of the patch | `5033b5c555c5e0181b6c8094b7ef022444a722eb42155b83d3ad19934ab8b7af` | `7f6c372506882da77bf45d27b66fda040d8ef09a36076247557e5c1623b4e8d9` |
| Rebuild | on the base: `git am --committer-date-is-author-date R5.patch` | on R5: `git am --committer-date-is-author-date R7.patch` |

`refuseInactiveDistrict` is not turned on (the owner's answer to Q88); what it would add is in the R7 record below, as a question for the owner.

### What a person in the current single district sees change

Nothing, for either, once the readiness report reads READY on the lines each record below names (for R5 that includes the root administrator's lines 23 and 24 and the hand check of the first teachers' addresses; for R7 lines 1, 9 and 22: the district's own record active and valid, the scheduled jobs with a district to run for, and every assignment in no class carrying its district while the rules' flag reads enforced). The measurements are those of the records below, made again by this gate's tests.

### The gate, with numbers

The full gate ran on the cut before the last change (R5 `7d661f43`, R7 `92a6aceb`). The delivered commits differ from those by nine browser driver files in R5 (see "The journeys") and, in R7, by words only: its note, two comments in `functions/lib` and their three ledger lines (audit four's four points). The gate was not run a second time (audit four: not needed for this); the checks listed after the table were.

| | R5 | R7 |
| --- | --- | --- |
| Platform and tools tests | 24,191: 24,187 pass, 0 fail, 4 skipped | 24,195: 24,191 pass, 0 fail, 4 skipped |
| Lint | 700, as its parent | 700, as its parent |
| Both builds | exit 0; 783 files; against its parent only `dist/.vite/manifest.json` differs | exit 0; 783 files; byte-identical to R5's |
| First-load bytes | within baseline, unchanged | within baseline, unchanged |
| Functions manifest | 277 functions, every definition identical to its parent's | 277, identical |
| Ledger, against its parent | 0 ([`ledger-against-parent.txt`](r5-on-base-seeds/ledger-against-parent.txt)) | 0 ([`ledger-against-parent.txt`](r7-on-r5/ledger-against-parent.txt)) |
| Emulator suites (`test:rules` among them) | 38 of 38 clean, 1,574 tests, 0 fail ([`emulators.txt`](r5-on-base-seeds/emulators.txt)) | 38 of 38 clean, 1,577 tests, 0 fail ([`emulators.txt`](r7-on-r5/emulators.txt)) |

On the delivered commits: the 99 unit files that read the nine drivers, the stand-in helper, `districtRecords`, `districtRequest.js` or R7's note, 1,211 tests, 0 fail; lint 700, as before; ledger 0 against each parent; each patch rebuilt from its file to the same tree.

### The journeys (the 33 items the gate does not run), once on R7's tip

[`r7-on-r5/journeys.txt`](r7-on-r5/journeys.txt). 31 of 33 pass. The two that do not are red on the base as well: `graphFeatureRushGame` (one finding, a prompt's line count on phones) and `test:draft-persistence` (its server's port is the harness's own).

The first run showed a gap in R5 as first cut: seven drivers that hand the server a caller with no district label were refused ("This account is not assigned to a district."), which is the switch doing its work on a fixture that predates it. On audit four's read, eight drivers under `tests/browser` now give every caller the district's label, as a real sign-in carries since R2 (three lines a file: the id from `functions/shared/districtProfile.mjs`, put in both tokens), so they measure the server as R5 ships it; `classRewardsQa`, which calls a store outside any request, stands `claimRequired` in as off by name, as R5's unit files of that kind do ([`the-nine-drivers.diff`](r5-on-base-seeds/the-nine-drivers.diff); no product line). The seven run again on the delivered tree: the last block of `journeys.txt`. `testCycleSecureWorkflowQa`, which is not one of the 33, is among the eight; audit four ran it labelled (66 checks, then a window-size error that `main` has too). A first attempt at this run, on a worktree whose modules were a link, is not counted: its failures were the dev server refusing fonts outside its folder.

### Mutations

Not run again on these cuts. The mutation runs of the same switch lines are in `r5-on-claims-tip/mutations.txt` and the R7 record below; the lines each patch changes outside tests are the same as there.

### Not run

- The full gate on the delivered commits (it ran on the cut before the nine driver files changed).
- The mutation runs, on these cuts.
- The 33 journeys on R5 alone (once on R7's tip, by the lead's ruling).
- The operator's commands, by anyone. They are quoted in the records below with file and line as `main` stood when each was written; the lines were not checked again against today's `main`.
- Anything against a real Firebase project.

## R6 on `630dbeb6`: `scopeJobWalks`, cut before R5 (GATED GREEN, 2026-12-22)

| | |
| --- | --- |
| Base, said exactly | `claude/pr-district-claims` `630dbeb6e4e1ddaf59cb32d6a12ba9ff9cbc18e7`, **tree `8a1d95f57ca542a99748bc1e33a6c74fec688cdd`** (`main` `d9b7ad8b57e4` is inside it; R4 beneath it is `dff5b9b0ae8b`) |
| Patch | [`r6-on-630dbeb6/R6.patch`](r6-on-630dbeb6/R6.patch), one commit, 23 files |
| sha256 of the patch | `8f05990b7914b2e99f8af89dd46d7e58a444a166dd8819a6d2e6e6f7f092d4cd` |
| Tree after it | `4277120e9a69885a79aabafcb649415ab9f37834` |
| Commit, as `git am --committer-date-is-author-date` builds it on the base | `b688272b69d82f07394b387d81270d16757d8ef3` (this lane's working commit of the same tree was `517a571b…`; the tree is the check) |
| Must not be merged without | R1, R2, R3 and R4 (all inside the base). It is cut on the claims tip, so it applies on that tip. It does not need R5 |
| Switches it assumes on | `stampNewWrites`, `dualWriteDistrictSettings` (R1); `issueDistrictClaim`, `requestDistrictFromAccount` (R2); the browser's `BROWSER_CARRIES_DISTRICT` (R3) and `QUERIES_ASK_BY_DISTRICT` (R4). Off: `claimRequired`, `knownDistrictsFromRecords`, `refuseInactiveDistrict` |

**To rebuild:**

```
git worktree add --detach /tmp/r6 630dbeb6e4e1ddaf59cb32d6a12ba9ff9cbc18e7
cd /tmp/r6 && git am --committer-date-is-author-date <this folder>/r6-on-630dbeb6/R6.patch
git rev-parse HEAD^{tree}    # 4277120e9a69885a79aabafcb649415ab9f37834
```

Done by this lane in a new worktree: that tree.

**One switch and nothing else in what ships.** Outside `tests/` and `docs/` the patch touches one file, `functions/shared/districtTenancy.mjs` (8 lines added, 4 taken out): `scopeJobWalks: false` to `true`, and two comments. The other 22 files: 10 platform test files (one a new helper, `tests/platform/helpers/jobWalksNotScoped.mjs`), 9 emulator test files, the ledger record, its note, and one row of the switches table.

### What changed from the cut audit four read (sha256 `491adfd0…c1c0`, tree `7d350a40…`, on R5)

The switch line, the guard and the switch's own comment are the same. What differs, file by file (the two cuts' diffs compared):

- `functions/shared/districtTenancy.mjs`: one comment only. The sentence that lists the releases no longer says "R5 turns on claimRequired", because R5 is not beneath this cut; it now ends "R6 turns on scopeJobWalks (…); the rest are off: a caller needs no claim."
- 8 files are the same change as before, byte for byte: `jobWalkScope`, `districtJobWalksSwitch`, the switches table row, and five emulator test files.
- 14 files differ, all tests, the ledger record and the note, and all for one reason: the earlier cut stood on R5 and used R5's helper (`tests/platform/helpers/claimNotRequired.mjs`) and R5's shipped values. Here `jobWalksNotScoped.mjs` carries its own stand-in; `districtStamping`, `districtReadiness`, `demoPeopleWriter`, `districtJobs`, `classroomReconcileRuns` and the wrapped-functions proof name `claimRequired` as off; the ledger record has R6's entries only (one key changed with the comment); the note says "cut before R5".
- `tests/integration/districtJobs/districtJobs.test.mjs` runs 20 cases here, not 21: the case that was R5's is not in this cut.

### The guard

As in the earlier record below ("R6 on the claims tip"): on `main`, not re-cut, needs four switches and a zero count, and does not ask for `claimRequired`. This cut is the proof that it does not: R6 is gated here with `claimRequired` off.

### What a person in the current district sees change

**Nothing**, once the readiness lines in the operator's steps read READY. The measurements are those of the earlier record below, run again on this tree: every case of every wrapped function twice more over a stamped database, nothing differing; 14 of the 16 scheduled jobs in the emulators changing the same records and asking the same queries with the district added; the built site byte-identical to the base's.

### The gate, with numbers (tree `4277120e9a69885a79aabafcb649415ab9f37834`, every check on that tree)

| Check | Result |
| --- | --- |
| Platform and tools tests (`node --test tests/platform/*.test.mjs tests/tools/*.test.mjs`) | 24,142 tests: 24,138 pass, 0 fail, 4 skipped |
| Lint (`npm run lint`) | exit 0, 700 warnings; the base has 700. No new warning |
| `npm run build`, same build stamp as the base's build | exit 0; all 783 files of `dist/` byte-identical to the base's |
| First load (`npm run check:first-load`) | exit 0, within its baseline; the files it measures are the base's, byte for byte |
| `npm run build:firebase` | exit 0 |
| Functions manifest against the base | exit 0: 277 functions, every definition identical |
| Switch ledger, R6 against its parent (`630dbeb6…`) | exit 0: 1 file, 4 hunks, a 1, c 3, none unexplained, none without a box ([`r6-on-630dbeb6/ledger-against-parent.txt`](r6-on-630dbeb6/ledger-against-parent.txt)) |
| The 38 emulator suites, one at a time (the `npm run` lines of `.github/workflows/full-platform-suite.yml`) | **all 38 exit 0: 1,564 tests, 1,564 pass.** `test:rules` 422 of 422, `test:challenge-finish` 675 of 675, `test:district-jobs:emulator` 20 of 20, `test:two-district-rehearsal:emulator` 28 of 28, `test:callable-boundaries:emulator` 81 of 81, `test:line-graph-launch:emulator` 4 of 4. One line per suite: [`r6-on-630dbeb6/emulators.txt`](r6-on-630dbeb6/emulators.txt) |

**The run was stopped once and carried on; said plainly.** It started at 09:44 UTC. This machine stops a background run at two hours, and this run also built the base first, so it was stopped at 11:44 UTC with 34 of the 38 emulator suites done (all exit 0) and the 35th under way. The four not finished (`test:line-graph-launch:emulator`, `test:warmup-reopen:emulator`, `test:secure-exam-auto-finalize`, `test:callable-boundaries:emulator`) were then run, each from its start, on the same worktree: all exit 0. No suite failed and none was run again after a failure. The worktree was clean at the end, on the commit it started on.

**Which base the ledger run used.** Against its parent: exit 0. Against `main` it exits 1 (1 hunk without a box, 2 recorded hunks gone: [`r6-on-630dbeb6/ledger-against-main.txt`](r6-on-630dbeb6/ledger-against-main.txt)), as it must while R1 to R4 are not on `main`. That run is owed at a `main` that has the stack.

### Mutations (on this tree)

| Mutation | Tests that turn red |
| --- | --- |
| R6-M1: the switch back off (`scopeJobWalks: true` to `false`) | `districtStamping` (1), `jobWalkScope` (1), `districtJobWalksSwitch` (1), `switchLedger` (1) |
| R6-M2: the wrapped functions' proof no longer stamps its database | `districtWrappedEntry` (1), `districtWrappedDiscipline` (1) |
| R6-M3: the scope is never applied (`functions/lib/jobWalkScope.js` returns null always) | `jobWalkScope` (4) |
| R6-M4: a walked collection dropped from the guard's list (`weeklyPathClassroomConfig`) | `districtJobWalksSwitch` (1) |

Each file was put back after its run. The runs: [`r6-on-630dbeb6/mutations.txt`](r6-on-630dbeb6/mutations.txt).

### NOT RUN

- The ledger against a `main` that has R1 to R4: there is no such `main` yet.
- The browser suites (Playwright) and any check on a real device.
- Google itself: the by-hand run's command in the operator's steps is Google's, not `main`'s, and was not run.
- Anything against a real Firebase project. Nothing was deployed. Nobody ran the operator's steps.
- R6-T's tests are not in this patch; they are the next commit, gated on its own.

### The operator's steps for R6

They are the steps written under "R6 on the claims tip" below ("The operator's steps for R6. Nobody has run these."), final, with these three things said for this cut:

1. **R6 is released before R5.** Nothing in its steps waits for `claimRequired`. Readiness lines 3, 9, 10 and 11 must read READY; line 11 is read on or after Wednesday 6 January 2027, after that day's classes (the owner's answer).
2. **The seven indexes are a hard stop**, as written there: each of the seven named in the table must be listed as built in the project before the release, or a scoped walk fails with FAILED_PRECONDITION.
3. **The way back** is the same: the switch off and the functions released again; a walk that is not scoped needs no index.

## R6-T on `630dbeb6`: tests only, on R6 (GATED GREEN, 2026-12-22)

| | |
| --- | --- |
| Base, said exactly | R6 as recorded above: `630dbeb6…` + `r6-on-630dbeb6/R6.patch`. **Base tree `4277120e9a69885a79aabafcb649415ab9f37834`** |
| Patch | [`r6t-on-630dbeb6/R6-T.patch`](r6t-on-630dbeb6/R6-T.patch), one commit, 3 files, 184 lines added, none taken out |
| sha256 of the patch | `05e60127536f03f1bf35d6f6ac3fe11e0e2faacc3efdec56ad968cffd13d87c1` |
| Tree after it | `e979f806b11ec537e0508d01edfe9acca07884c3` |
| Commit, as `git am --committer-date-is-author-date` builds it on R6's `b688272b…` | `57d007d7ec8dde059fbbdf3a4c0b5c796ddcff67` (the tree is the check) |
| Must not be merged without | R6 (and so R1 to R4). It turns on nothing |

**To rebuild:** as R6 above, then `git am --committer-date-is-author-date <this folder>/r6t-on-630dbeb6/R6-T.patch`; the tree must read `e979f806b11ec537e0508d01edfe9acca07884c3`. Done by this lane: that tree.

**Nothing ships.** All three files are under `tests/`. It answers audit four's two findings on R6 (row `72586b2b7`):

- `tests/platform/jobWalkIndexes.test.mjs` (new): each of the seven scoped walks has its index in `firestore.indexes.json`, district first, in the order the walk asks; and each walk's source still has the shape its row says.
- `tests/platform/answerHistoryReductionScoped.test.mjs` (new): `reduceStudentAnswerHistory`, run inside a district's pass, puts the district on both of its queries; with no walk it puts none; it asks nothing before a school year has ended; the job hands the reduction its walk.
- `tests/integration/studentAnswerHistoryReduction.test.mjs`: the scheduled-job case also writes a record of the same ended year in another district and holds that the job leaves it whole.

### The gate, with numbers (tree `e979f806b11ec537e0508d01edfe9acca07884c3`)

| Check | Result |
| --- | --- |
| Platform and tools tests | 24,162 tests: 24,158 pass, 0 fail, 4 skipped (20 more than R6: this patch's) |
| Lint | exit 0, 700 warnings, as its parent. No new warning |
| `npm run build` | exit 0; all 783 files of `dist/` byte-identical to R6's |
| First load | exit 0 |
| `npm run build:firebase`, functions manifest against R6 | exit 0; 277 functions, every definition identical |
| Switch ledger against its parent (R6) | exit 0 ([`r6t-on-630dbeb6/ledger-against-parent.txt`](r6t-on-630dbeb6/ledger-against-parent.txt)); against `main` exit 1, as R6's |
| The 38 emulator suites, one at a time | **all 38 exit 0: 1,564 tests, 1,564 pass** ([`r6t-on-630dbeb6/emulators.txt`](r6t-on-630dbeb6/emulators.txt)) |

Two runs, each within the machine's two-hour limit: platform, lint and builds 11:50 to about 12:50 UTC; the emulator suites about 12:55 to 13:50 UTC. Nothing failed and nothing was run a second time. The worktree was clean at the end.

### Mutations

| Mutation | Tests that turn red |
| --- | --- |
| R6T-M1: `presence`'s index taken out of `firestore.indexes.json` (audit four's) | `jobWalkIndexes` (1) |
| R6T-M2: the reduction's first query loses its district (audit four's) | `answerHistoryReductionScoped` (1); **and the emulator case**: `studentAnswerHistoryReduction` under the Firestore emulator goes from 4 pass to 3 pass, 1 fail (the scheduled-job case) |
| R6T-M3: the reduction's no-school-year query loses its district | `answerHistoryReductionScoped` (1) |
| R6T-M4: the job hands the reduction no walk | `answerHistoryReductionScoped` (1) |
| R6T-M5: an index with the date before the district | `jobWalkIndexes` (1) |
| R6T-M6: a walk asks a second range | `jobWalkIndexes` (1) |

Each file was put back after its run. The runs: [`r6t-on-630dbeb6/mutations.txt`](r6t-on-630dbeb6/mutations.txt).

### NOT RUN

- The browser drivers and the journeys workflow's emulator test (the gap above). This patch touches none of their files.
- Whether the seven indexes are built in the real project: no test here can say; that is the operator's hard stop in R6's steps.
- Anything against a real Firebase project.

## BASE-SEEDS on `630dbeb6` (tests only; GATED GREEN, 2026-12-23)

Cut on the lead's ruling of 2026-12-22, 22:08 UTC, placed after the guard and before R5 (00:18 UTC, 23 December). The readiness lane meant to land these seed fixes and was archived first; they are not on `claude/lane-first-release-readiness` (`961ae6db`).

| | |
| --- | --- |
| Base | `claude/pr-district-claims` `630dbeb6e4e1ddaf59cb32d6a12ba9ff9cbc18e7`, then R6, R6-T and the guard (tree `9ac1cac7373daa998864cbe7aac5fcb36412c7d4`) |
| Patch | [`base-seeds-on-630dbeb6/BASE-SEEDS.patch`](base-seeds-on-630dbeb6/BASE-SEEDS.patch), sha256 `d9a023ab5ee662401fe01ac5efbb66500e1c6bb873e0cd4924e7fac5bc855c97` |
| Tree | `15ec8eb990bc09e66c3c10cf39ddce6260be2300` |
| Commit | working commit `2e77236bc31e043c98341930a2a5593b2dc85024`; `git am --committer-date-is-author-date` on the guard as rebuilt from its patch gives `5cc53913100a83d57437b72823714b1d040a628e`, the same tree |
| Size | 8 files, +34/-9, all under `tests/` |
| Must not be merged without | R1 to R4, the four fixes, R6, R6-T and the guard (it sits on them). It changes no product code, so it may also land earlier. |

**What it is.** Eight test drivers seed a class with no district. On the claims tip the server reads a student's district, and a grade record's, from the class, so each driver was red before any later patch. Each class seed now also carries `[DISTRICT_FIELD]: resolveDistrictProfile().id`, the way `tests/integration/canonicalPersistenceHarness.mjs` already seeds its own class and the way the backfill stamps every class. Nine seeds: one each in `graphFeatureRushGame`, `lineGraphGame`, `liveChallengeShellQa`, `liveChallengeTeachingQa`, `liveChallengeProjectorPrivacyQa`, `testCycleRichToolQa` and `retroactiveAccommodationEmulator.test.mjs` (its first seed only; the test that uses the second passes on the base), two in `testCycleLifecycleQa`. No assertion is changed, no test is skipped, nothing else is added to any seed.

**What a person in the current district sees change.** Nothing: no file outside `tests/` changes. 782 of 783 built files are byte-identical to the guard's; the 783rd is `dist/.vite/manifest.json`, which differs only in how it spells paths into `node_modules`, because this worktree has its own `npm ci` and the guard's had a link (the browser drivers need a real install). First-load check exit 0. 277 functions, every definition identical to the guard's.

**Each fix red on the base first.** The driver list (33 items) on `630dbeb6e4e1`, one at a time: [`drivers-on-the-base.txt`](base-seeds-on-630dbeb6/drivers-on-the-base.txt). 25 pass, 8 fail, and these are the 8 files' drivers. Five say why in words ("This student's class is not assigned to a district yet", or the grade sync's "nothing the browser cannot write gives this record's district"); `lineGraphGame` and the two test-cycle drivers only timed out on the base. On the patch: [`the-eight-on-base-seeds.txt`](base-seeds-on-630dbeb6/the-eight-on-base-seeds.txt). Seven are green: the retroactive accommodation test 2 of 2, `liveChallengeShellQa`, the two live-challenge npm drivers, `lineGraphGame` (no findings), `testCycleLifecycleQa` (81 checks), `testCycleRichToolQa` (490 checks).

**One finding is left, and it is not a seed.** `graphFeatureRushGame` passes every scenario but `inequality-phones`: "no prompt of one line and one of two came" on the 360-pixel phone (every prompt measured one line). The same scenario, run alone, fails the same way on `main` `e9327740ce0d` in this container with no district patch at all. Audit four then found it passes in CI on `main` `e9327740c` (job `pass3-graph-feature-rush`) and fails in its container as in mine: so it is our containers, probably fonts (not proven). On the base it was hidden because the district refusal stopped the driver earlier. Not touched; told to the lead.

**Planted fault.** The stamp taken off the retroactive accommodation test's seed: 1 pass, 1 fail (with it: 2 pass). For the seven browser drivers the planted fault is the base itself: the same file without the stamp is what ran red in `drivers-on-the-base.txt`. No separate mutation run was made for them.

**The gate, on tree `15ec8eb9`.**

| Check | Result |
| --- | --- |
| Platform and tools tests | 24,184: 24,179 pass, **1 fail**, 4 skipped, in the run. The 1: `deploymentVouches` found `tests/browser/emulator/firestore-debug.log`, which my own driver run had left in that worktree a few minutes earlier (an ignored file the test rightly does not allow). Log removed; that file then 13 of 13. **The whole suite was not run again.** |
| Lint | 700 warnings, the same as the parent; none new |
| Build | exit 0; 782 of 783 files identical to the guard's (the manifest, above) |
| First load | exit 0 |
| `build:firebase` | exit 0 |
| Functions manifest | 277, every definition identical to the guard's |
| Ledger against the parent | exit 0 ([`ledger-against-parent.txt`](base-seeds-on-630dbeb6/ledger-against-parent.txt)); against `main`: owed at a `main` that has the stack |
| Emulator suites | 38 suites, 1,565 of 1,565 ([`emulators.txt`](base-seeds-on-630dbeb6/emulators.txt)); `test:rules` 422 of 422 |

**NOT RUN.** The other 25 driver items on the patch (they passed on the base and none of their files changed). The platform suite a second time after the leftover log was removed. Anything against a real project. The CI workflow itself.

## RELEASE-REFUSES-WITHOUT-READINESS on `630dbeb6`: the release guard, on R6-T, before R5 (RE-CUT after audit four; GATED GREEN, 2026-12-23)

| | |
| --- | --- |
| Base, said exactly | R6-T as recorded above: `630dbeb6…` + `R6.patch` + `R6-T.patch`. **Base tree `e979f806b11ec537e0508d01edfe9acca07884c3`** |
| Patch | [`guard-on-630dbeb6/RELEASE-REFUSES-WITHOUT-READINESS.patch`](guard-on-630dbeb6/RELEASE-REFUSES-WITHOUT-READINESS.patch), one commit, 11 files, 923 lines added, 3 taken out |
| sha256 of the patch | `aab91903e28757d2b8b32be5fadb1003dbd379a504df19f1d7d85498b2f52ec2` |
| Tree after it | `9ac1cac7373daa998864cbe7aac5fcb36412c7d4` |
| Commit | built by `git am --committer-date-is-author-date` on this lane's working commit of R6-T's tree (`01f58d7a…`) it is `b03dd8e7ad7e1492d1053c84eed555275a7616e7` (working commit `cda2ee95…`); on another commit of the same tree the id differs. **The tree is the check** |
| Must not be merged without | R6-T (and so R6 and R1 to R4): line 25 names R6's seven walks, and the new emulator case holds `scopeJobWalks` on. It turns on nothing. **R5 must not be merged without it** |
| Supersedes | the first cut, sha256 `527983bd…8345`, tree `9c30a83f…` (audit four: TAKE WITH CHANGES, its row `45ba429f7`). Do not take that one |

**To rebuild:** as R6-T above, then `git am --committer-date-is-author-date <this folder>/guard-on-630dbeb6/RELEASE-REFUSES-WITHOUT-READINESS.patch`; the tree must read `9ac1cac7373daa998864cbe7aac5fcb36412c7d4`. Done by this lane on R6-T's tree: that tree.

**Nothing ships.** Every file is under `scripts/` or `tests/`: the operator's release tool, the readiness tool, and their tests. No file under `src/` or `functions/` changes, so the build and the 277 functions are the parent's byte for byte, and a person in the current district sees nothing change.

### What it does (the lead's ruling of 22 December, row 10 and row 2)

- **The question** (`scripts/lib/releaseReadinessGate.mjs`, new, pure): a release needs the readiness report when it ships functions from a checkout with `claimRequired` on, and the commit **the deployed functions run** is not known to have it on.
- **The judge** (same file): the report must be the readiness tool's own, for this project and the current district, made within 24 hours, judged with `claimRequired` on, READY, with line 21 READY, line 23 READY or NOTED, and line 24 READY.
- **The release tool** (`scripts/release-firebase.mjs`, `--readiness <file>`): refuses that release before the project is confirmed, before any gate and before any step deploys, with "Nothing was deployed" and the command that makes the report. The plan (without `--execute`) says so too, with the reason.
- **Every other release is the tool it was.** With the switch off in the checkout, or no function shipping, nothing is asked of the operator, `--readiness` is not read, and the deployed functions are not asked anything new. The district is asked of the profile module only inside the guard's two blocks.
- **The readiness tool** (`scripts/lib/districtReadiness.mjs`, `scripts/district-readiness.mjs`): the report says what it was judged with (`judgedWith.claimRequired`). **Line 25**: the seven district-first indexes the scoped walks ask by, judged from the project's own list handed in with `--indexes <file>`; NOT READY for a missing or still-building index once `scopeJobWalks` is or will be on; NOTED when no list is handed in. `scripts/lib/scopedWalkIndexes.mjs` (new, pure) holds the seven and the comparison.
- No server-side exception for the root administrator (the lead's ruling). The address list the deployed functions let in with no staff record (`INITIAL_TEACHER_EMAILS`) is not something a tool here can read: it stays a hand check, a numbered step below.

### What changed from the first cut (audit four's three items)

1. **Whose commit answers.** The first cut read the switch at the commit Hosting is on (or `--since`). The switch lives in the functions. Hosting released alone from a checkout with the switch on would have made the site name a commit with it on, and the next release that shipped functions would not have been asked. Now the tool asks `platformBuildInfo` which commit the functions run. The report is asked for unless that answer is a whole commit id, from a clean tree, that this checkout has, with the switch on. No answer, a 404, a dirty tree, a short id, or a commit not here: asked.
2. **A test that runs the refusal.** `tests/platform/releaseReadinessToolRuns.test.mjs` (new, 6 cases, about 30 seconds) runs the tool as a program: a clone of the checkout in a temporary folder with this checkout's `scripts/` as on disk laid over it, two commits made there (switch off, then on), the tool started with `--execute` against a made-up project id behind a preload (`tests/platform/helpers/releaseToolNetworkStub.mjs`) that answers its two network questions and refuses every other address. No run gets past the tool's question for the project id. Held: site on and functions off is refused; both on is not asked; functions unknown (five ways) is asked; a good report is accepted and each kind of bad one refused; the plan alone says the report will be asked for; a switch-off or hosting-only release is asked nothing and asks the functions nothing, with or without `--readiness`.
3. **A test that runs `--indexes` through the tool.** `tests/integration/districtReadiness/districtReadiness.test.mjs`, case 15, under the emulators: not handed in, all seven built, one missing and one building, a file that is not a list, a file that is not JSON, a file that is not there; nothing written.

**A limit, stated and not fixed.** `platformBuildInfo` answers for itself. It ships with every functions release, so its commit is the newest any function was released from. A release that stopped part-way can leave another function on an older commit; the tool would then read "on" and not ask at that function's later release. The report was required to start the release that stopped.

**A hand-edited report passes** (audit four: noted, nothing more asked). The guard stops a release made without running the readiness tool; it does not stop a person who forges its output.

### The gate, with numbers (tree `9ac1cac7373daa998864cbe7aac5fcb36412c7d4`, every check on that tree)

| Check | Result |
| --- | --- |
| Platform and tools tests | 24,184 tests: 24,180 pass, 0 fail, 4 skipped (22 more than R6-T: this patch's) |
| Lint | exit 0, 700 warnings, as its parent. No new warning |
| `npm run build` | exit 0; all 783 files of `dist/` byte-identical to R6-T's |
| First load | exit 0; the files it measures are the parent's, byte for byte |
| `npm run build:firebase`, functions manifest against R6-T | exit 0; 277 functions, every definition identical |
| Switch ledger against its parent (R6-T) | exit 0 ([`guard-on-630dbeb6/ledger-against-parent.txt`](guard-on-630dbeb6/ledger-against-parent.txt)); the patch touches nothing in the ledger's scope. Against `main` exit 1, as R6's (owed at a `main` that has the stack) |
| The 38 emulator suites, one at a time | **all 38 exit 0: 1,565 tests, 1,565 pass** (one more than R6-T: case 15 in `test:district-readiness:emulator`, 13 of 13) ([`guard-on-630dbeb6/emulators.txt`](guard-on-630dbeb6/emulators.txt)) |

Two runs on this tree, each within the machine's two-hour limit: 22:07 to 23:07 UTC on 22 December (platform, lint, builds, ledger), then 23:08 to 00:11 UTC (emulators). Nothing failed and nothing was run a second time. The worktree was clean and on the same head at the end.

**This is the third tree gated.** The first (`592756d6…`) had 1 fail: `tests/platform/districtNameGuard.test.mjs:106`, because the release tool imported the district from the raw profile data; the patch was corrected, the guard test untouched. The second (`9c30a83f…`) was green and is the first cut audit four read. The numbers above are the third tree's only.

**By hand, on the second tree only** (not repeated on this one; the new test does the same by program): the tool against a made-up project id with no report, a NOT READY report and a good report behaved as the test now holds.

### Mutations (on this tree)

| Mutation | Tests that turn red |
| --- | --- |
| A-M1 (audit four's): the problems are found and the release goes on (`if (false)`) | `releaseReadinessToolRuns` (3) |
| A-M2: Hosting's commit or `--since` answers for the functions (the first cut) | `releaseReadinessToolRuns` (2), `releaseReadinessGate` (1) |
| A-M3: the functions are asked their commit by every release | `releaseReadinessToolRuns` (1), `releaseReadinessGate` (1) |
| A-M4: a dirty tree's commit is believed | `releaseReadinessToolRuns` (1), `releaseReadinessGate` (1) |
| A-M5: unknown functions are read as on | `releaseReadinessToolRuns` (1), `releaseReadinessGate` (3) |
| A-M6: the refusal block is skipped | `releaseReadinessToolRuns` (3), `releaseReadinessGate` (1) |
| A-M7 (audit four's): `--indexes` is read and not handed on | `test:district-readiness:emulator`: 12 pass, 1 fail (case 15) |
| G-M1: no release is ever asked | `releaseReadinessToolRuns` (5), `releaseReadinessGate` (3) |
| G-M2: the functions' commit is not read | `releaseReadinessToolRuns` (1), `releaseReadinessGate` (2) |
| G-M3: a stale report is let through | `releaseReadinessToolRuns` (1), `releaseReadinessGate` (1) |
| G-M4: another project's report is let through | `releaseReadinessToolRuns` (1), `releaseReadinessGate` (2) |
| G-M5: another district's report is let through | `releaseReadinessToolRuns` (1), `releaseReadinessGate` (1) |
| G-M6: a report not judged with `claimRequired` on is let through | `releaseReadinessToolRuns` (1), `releaseReadinessGate` (2) |
| G-M7: a NOT READY report is let through | `releaseReadinessToolRuns` (1), `releaseReadinessGate` (2) |
| G-M8: line 23 is not asked for | `releaseReadinessToolRuns` (1), `releaseReadinessGate` (2) |
| G-M9: line 24 may be only noted | `releaseReadinessGate` (1) |
| G-M10: the tool says the problems and goes on | `releaseReadinessToolRuns` (3), `releaseReadinessGate` (1) |
| G-M11b: the project is confirmed before the tool asks for the report | `releaseReadinessGate` (1), which reads the tool's text. The run test does not see this one: a refused run ends before either order shows |
| G-M12: the report always says it was judged with `claimRequired` on | `districtReadiness` (1) |
| G-M13: line 25 never reads NOT READY for a missing index | `districtReadiness` (1) |
| G-M14: an index still building counts as built | `scopedWalkIndexes` (1) |
| G-M15: one of the seven dropped from the list | `scopedWalkIndexes` (2), `districtReadiness` (1) |
| G-M16: the fields' order is not read | `scopedWalkIndexes` (1) |
| G-M17: the release tool reads the district from the raw profile data | `releaseReadinessGate` (1), `districtNameGuard` (1) |
| G-M18: the district is asked for every release, outside the question | `releaseReadinessGate` (1) |

25 mutations, all red. G-M11 as first written (first cut) is withdrawn: it changed no behaviour. Each file was put back after its run. The runs: [`guard-on-630dbeb6/mutations.txt`](guard-on-630dbeb6/mutations.txt).

### NOT RUN

- **Line 25 against a real project's index list.** The shape it reads (`gcloud firestore indexes composite list --format=json`: `name`, `queryScope`, `state`, `fields[].fieldPath`, `fields[].order`) is written from memory of Google's Index resource and tested only against made-up lists. A person should read the first real list beside the tool's verdict before line 25 is trusted.
- **`platformBuildInfo` against a real project.** The answer's shape (`result.gitSha`, `result.treeClean`) is read as the release tool already reads it elsewhere; no real call was made.
- The release tool beyond its question for the project id: no deploy was run, to anything. Nothing was run against any real project.
- The new run test in CI itself. `full-platform-suite.yml` checks out with `actions/checkout@v6` and no `fetch-depth`, so depth 1, and runs `npm --prefix functions ci` first (lines 39 to 51). Tried here in a depth-1 clone of this tree with `node_modules` and `functions/node_modules` present and no `functions-path-admin/node_modules`: 6 of 6 pass (00:20 UTC, 23 December). So no workflow change is needed; the workflow itself was not run.
- The browser drivers and the journeys workflow's emulator test (the gap above). This patch touches none of their files.
- The ledger against `main`: owed at a `main` that has the stack.

### What this adds to the operator's steps (nobody runs them; the files and lines are this patch's, not `main`'s, until it lands)

For R5's release, before the release command:

1. **Make the readiness report** (`scripts/lib/releaseReadinessGate.mjs:121`): `node scripts/district-readiness.mjs --district tx-desoto --project <project> --expect claimRequired=true --json > readiness.json`. It must say READY, with line 21 READY, line 23 READY (or NOTED only in the case that line names), line 24 READY.
2. **By hand, because no tool here can read it** (`scripts/lib/districtReadiness.mjs:780`): open the deployed functions' configuration and read `INITIAL_TEACHER_EMAILS`. It is read at `functions/lib/auth.js:154`. The operator must see that every address in it has a staff record that carries `tx-desoto` (line 24 reads only accounts labelled a teacher, not this list), and that the root administrator has a staff record that carries `tx-desoto` even if they have never signed in (line 23). An address let in today with no such record is refused after R5: stop, and write the record first.
3. **Release with the report** (`scripts/release-firebase.mjs:405`, refusal at `:416`; the functions are asked their commit at `:382`): add `--readiness readiness.json` to R5's release command. Without it, or with a report that is older than a day, for another project or district, NOT READY, or not judged with `claimRequired` on, the tool stops before anything deploys. If the tool says the functions' commit could not be read, that is expected to ask for the report, not a fault.

For R6's Sunday step, in addition to the two by-hand console readings: `gcloud firestore indexes composite list --format=json > indexes.json`, then `node scripts/district-readiness.mjs --district tx-desoto --project <project> --indexes indexes.json` (`scripts/district-readiness.mjs:78`); line 25 must read READY. This does not replace the seven-index hard stop; it is a second reading of the same thing, and see NOT RUN above.

## R5 on the claims tip: `claimRequired` (the old order's cut, gated green 2026-12-22; superseded by the re-cut on R6-T)

This is the current R5. One more re-apply is coming (the lead's next round onto `main`); the patch says its base so that it can be applied there once.

| | |
| --- | --- |
| Base, said exactly | `claude/pr-district-claims` (#873) at `7d8dd99b96644621c54eeafe386f8f844968a49e`, tree `ca609b7ebdb7…` (R1 `00f0b7a24147`, R2 `aff9383f663c`, R3 `6b6ae982e456`, R4 `d4168b07ef61` beneath, with C1 to C3 and LINE23B; it holds `main` `09b0271d92`, so R5-PRE and R5-PRE2), **then two patches stacked by this lane** because that tip does not yet hold them: [`r5-pre3/R5-PRE3.patch`](r5-pre3/) and [`r5-pre4/R5-PRE4.patch`](r5-pre4/) (sha256 `7f6e4a5958e618602be53a8ecea7a59642ba775f562e339464a7934c65cb03fa`), each applied with `git am --committer-date-is-author-date`. **Base tree `bcae2adffcf63e81a7782633fb1cd40e1f33e31e`** (after R5-PRE3 alone: `05f23730…`). Both fixes are on `main` now (#876, #882), so on the next tip nothing is stacked. |
| Patch | [`r5-on-claims-tip/R5.patch`](r5-on-claims-tip/R5.patch), one commit, 164 files |
| sha256 of the patch | `dc29750dc66e919bd2d26be7e6f67e81728095cd503f87da989af62fe1b9f50f` |
| Tree after it | `23cc8ecc7f529cd9ea5757c5ebd8b81935cc9e19` |
| Commit, as this lane built it | `df82c306f998633b06b05cf0f6ced161e9a60381` on parent `1d140457951fe5b07c0f509bbdc88deddad7503d` (the ids depend on who builds the base; the tree is the check) |
| Must not be merged without | R1, R2, R3, R4, R5-PRE, R5-PRE2, R5-PRE3, R5-PRE4 |
| Switches it assumes on | `stampNewWrites`, `dualWriteDistrictSettings` (R1); `issueDistrictClaim`, `requestDistrictFromAccount` (R2); `BROWSER_CARRIES_DISTRICT` (R3); `QUERIES_ASK_BY_DISTRICT` (R4) |

**To rebuild:**

```
git fetch origin claude/pr-district-claims claude/lane-last-three-switches
git worktree add --detach ../r5-rebuild 7d8dd99b96644621c54eeafe386f8f844968a49e
cd ../r5-rebuild
for p in r5-pre3/R5-PRE3.patch r5-pre4/R5-PRE4.patch r5-on-claims-tip/R5.patch; do
  git show origin/claude/lane-last-three-switches:slice-patches/$p | git am --committer-date-is-author-date
  git rev-parse HEAD^{tree}
done
```

The three trees must read `05f23730…`, `bcae2adffcf63e81a7782633fb1cd40e1f33e31e`, `23cc8ecc7f529cd9ea5757c5ebd8b81935cc9e19`. Rebuilt here that way from the patch file: tree `23cc8ecc…`.

**One switch and nothing else in what ships.** Outside `tests/` and `docs/` the patch touches one file, `functions/shared/districtTenancy.mjs`: `claimRequired: false` to `true`, and two comments. The other 163 files: 69 platform test files, 91 emulator test files, the ledger record, its note, and one row of the switches table in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`.

### What changed from the cut audit four read (sha256 `777d80ed…7015`, tree `e3ac270b…`)

No code. The switch, its comments, the ledger record and its note are the same lines. 157 of the 160 files of that cut carry the same changed lines here. The delta, all of it in tests:

- **Three platform test files that came to `main` with the lesson import (#862) after R5 was cut**, each given the one line R5 gives every proof of that kind (`test.after(standInClaimNotRequired())`, with the standard comment): `tests/platform/lessonDraftFunction.test.mjs`, `tests/platform/assignmentAiMetering.test.mjs`, `tests/platform/lessonImportFunctions.test.mjs`. Without it, R5's first gate on this base had 29 platform failures in these three files and nowhere else. The list, case by case: [`r5-on-claims-tip/first-gate-29-failures.txt`](r5-on-claims-tip/first-gate-29-failures.txt).

  | File | Failing | The one reason |
  | --- | --- | --- |
  | `lessonDraftFunction.test.mjs` | 12 | every teacher caller is the file's `teacherAuth`, whose token carries a role and no district label; `draftAssignmentFromLesson` is wrapped, so the wrapper refuses first: "This account is not assigned to a district." |
  | `assignmentAiMetering.test.mjs` | 10 | the same: the metered AI callables are wrapped and the file's callers carry no district label |
  | `lessonImportFunctions.test.mjs` | 7 | 6 the same (`startLessonImport`, `discardLessonImport` asked by an unlabelled teacher); the 7th, the scheduled purge (line 242), is a knock-on of those six inside the file: run alone on the same code with `claimRequired` on as shipped it passes, and the job logs `{"district":"tx-desoto","purged":1,"failed":0}` |

  **None is a product fault.** In every case the product does what R5 means it to: a caller with no district label and no record naming one is refused, before anything is read or written. What the three files measure (the draft, the metering, the import) is measured with the claim stood in off by name, every assertion as it was. No product file is changed; no test is skipped, loosened or deleted.
- `tests/integration/solverRaceStoredPlan.test.mjs` (new on `main`): the same stand-in, for the same reason.
- `tests/platform/districtWrappedGrading.test.mjs`: the tip's own list is now forty-two wrapped callables; R5's block (`expectClaimRequiredFindings`) is the same lines, merged by hand beside it.
- `tests/platform/latePassBonus.test.mjs`: R5-PRE4 added cases to this file. R5's stand-in is the same line; the file's own `standing` helper now stands its switches in over it (`standInOver`), so the file-level stand-in is not dropped when a case restores.
- `tests/integration/twoDistrictRehearsal/twoDistrictRehearsal.rehearsal.mjs`: the pin for readiness line 23 that the earlier cut carried "for that base only" is out, as that record said it would be: LINE23B is beneath R5 on this base.

### What a person in the current district sees change

Nothing, once the readiness lines of the operator's steps read READY. The built site is byte-identical to the parent's (below), and the code R5 switches is the same as measured in "The open question, settled by measurement" and "Administrators" further down.

### The gate, with numbers (tree `23cc8ecc…`, every check on that tree)

| Check | Result |
| --- | --- |
| Platform and tools tests (`node --test tests/platform/*.test.mjs tests/tools/*.test.mjs`) | 24,080 tests: 24,076 pass, 0 fail, 4 skipped |
| Lint (`npm run lint`) | exit 0, 699 warnings; the parent has 699. No new warning |
| `npm run build`, same build stamp as the parent's build | exit 0; all 782 files of `dist/` byte-identical to the parent's |
| First load (`npm run check:first-load`) | exit 0, within its baseline; the files it measures are the parent's, byte for byte |
| `npm run build:firebase` | exit 0 |
| Functions manifest against the parent | exit 0: 277 functions, every definition identical |
| Switch ledger, R5 against its parent (`1d140457…`) | exit 0: 1 file, 2 hunks, a 1, c 1, none unexplained, none without a box ([`r5-on-claims-tip/ledger-against-parent.txt`](r5-on-claims-tip/ledger-against-parent.txt)) |
| The 38 emulator suites, one at a time (the `npm run` lines of `.github/workflows/full-platform-suite.yml`) | **all 38 exit 0: 1,564 tests, 1,564 pass.** `test:rules` 416 of 416, `test:challenge-finish` 675 of 675, `test:callable-boundaries:emulator` 89 of 89, `test:student-deletion:emulator` 47 of 47, `test:line-graph-launch:emulator` 4 of 4. One line per suite: [`r5-on-claims-tip/emulators.txt`](r5-on-claims-tip/emulators.txt) |

The worktree was clean at the end of the run, on the commit it started on. This is the second full gate on this base: the first (29 platform failures, above; everything else the same numbers, lint one warning more for an unused import since removed) is what found the three files. A container restart killed one run part-way; it was started again from the beginning, and the numbers above are from that whole run.

**Which base the ledger run used.** R5 is a stacked patch, so by the lead's ruling its ledger check is the run against its parent: exit 0. The run against `main` exits 1 (2 hunks without a box, 4 recorded hunks gone: [`r5-on-claims-tip/ledger-against-main.txt`](r5-on-claims-tip/ledger-against-main.txt)), as it must while R1 to R4 are not on `main`. The run against `main` is owed at the cut on a `main` that has the stack; nothing of R5 is released before that run exits 0.

### Mutations (on this tree)

| Mutation | Tests that turn red |
| --- | --- |
| The switch back off | `districtStamping` (2), `districtRequestDistrict` (2), `districtSignInClaims` (1), `signInUnderClaimRequired` (1), `studentSignInDistrict` (1), `districtClaimsBackfill` (1), `districtInactiveRefusal` (2), `sharedSettingsStep3` (2), `studentDistrictFromClass` (1), `switchLedger` (1) |
| A caller with no label is not refused | `districtStamping` (1), `districtRequestDistrict` (4), `districtFeatureGate` (1), `sharedSettingsStep3` (2), `callerWithoutDistrictWritesNothing` (1), `studentSignInIdNotOnRoster` (4) |
| A record naming no district is not refused | `districtStamping` (1), `districtRequestDistrict` (5), `districtSignInClaims` (2), `signInUnderClaimRequired` (6), `districtClaimsBackfill` (1), `districtInactiveRefusal` (2), `studentDistrictFromClass` (1), `callerWithoutDistrictWritesNothing` (3), `districtWrappedAccounts` (1), `districtWrappedGrading` (1) |
| The proof's rule records nothing | `districtWrappedAccounts` (1), `districtWrappedGrading` (1), `districtWrappedTestCycle` (1) |
| A labelled caller's difference is let through | `districtWrappedAccounts` (1) |

Each file was put back after its run. The runs: [`r5-on-claims-tip/mutations.txt`](r5-on-claims-tip/mutations.txt). The first gate is itself the mutation for the three re-pinned files: without the stand-in, 29 red.

### NOT RUN

- The emulator mutation (a record naming no district not refused, against `claimRequiredStaffRecord` and `claimRequiredAdministrators`): run on the first base, where it turned both red (`r5/old-base/mutations.txt`); not repeated here. The two tests themselves ran here, green, in `test:callable-boundaries:emulator`.
- The ledger against a `main` that has R1 to R4: there is no such `main` yet.
- The gate on `main` as it is today (`d9b7ad8b…`): R5 is gated on the tip above, which holds `main` `09b0271d92`. It is gated again when it is re-applied on the lead's next tip.
- The browser suites (Playwright) and any check on a real device.
- Anything against a real Firebase project. Nothing was deployed. Nobody ran the operator's steps.

### The operator's steps for R5. Nobody has run these.

Every command is quoted from `main` `d9b7ad8b57e4` with its file and line. Six readiness lines (19 to 24) are not on `main`; R2 and the claims slice add them, and they are quoted from a checkout of the R5 commit and marked so. `<project-id>` and `<id>` are typed by the operator.

**Before the release: what must read READY.** From a checkout of the R5 commit:

```
node scripts/district-readiness.mjs --district <id> --project <project-id> --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect claimRequired=true
```

(`scripts/district-readiness.mjs:5` for the command, `:9` for `--expect`, repeatable; "Exit code 0 only when no line is NOT READY", `:16`; it writes nothing, `:19`.)

These lines must read READY, and the command must exit 0:

- **Line 1, the district's record** (`scripts/lib/districtReadiness.mjs:8`; R5 checkout, printed at `:440`): "the record exists, is valid and is active".
- **Line 3, backfill completeness** (`scripts/lib/districtReadiness.mjs:10`), for every collection. A hard precondition. The ones that lock a person out if left behind: `teacherDirectory` and every other staff record, the root administrator's included (a staff record naming no district is refused at sign-in, and the sign-in does not stamp it: measured, `r5-measurement/`); `classes` and `classJoinCodes`; and `grades`. `authThrottle` is expected to hold records with no district and is counted apart, never against readiness (R5 checkout: `scripts/lib/districtReadiness.mjs:458`).
- **Line 6, accounts, staff and students** (`scripts/lib/districtReadiness.mjs:21`), judged because of `--expect issueDistrictClaim=true`. Without the `--expect` this line is only NOTED and proves nothing.
- **Line 12, grades in no class** (`scripts/lib/districtReadiness.mjs:46`).
- **Line 13, first links: classes and class codes** (`scripts/lib/districtReadiness.mjs:51`; R5 checkout, printed at `:611`): "every class and class code (classes, classJoinCodes) carries a district".
- **Line 19, roster rows not naming their class's teacher.** Not on `main` (R5 checkout: `scripts/lib/districtReadiness.mjs:65`, printed at `:642`).
- **Line 21, `claimRequired` only with `requestDistrictFromAccount`.** Not on `main` (R5 checkout: `scripts/lib/districtReadiness.mjs:90`, printed at `:684-687`). NOT READY for the pair "claimRequired on, requestDistrictFromAccount off", which refuses every PIN sign-in. That pair is never released.
- **Line 23, the root administrator's staff record carries this district.** Not on `main` (R5 checkout: `scripts/lib/districtReadiness.mjs:95`, printed at `:736-751`).
- **Line 24, every staff account's own staff record carries this district.** Not on `main` (R5 checkout: `scripts/lib/districtReadiness.mjs:103`, printed at `:769-778`).
- **The three judged switch lines** the `--expect`s add (line 5, `scripts/lib/districtReadiness.mjs:16`).

**The root administrator. The switch does not go on while line 23 or line 24 reads NOT READY.** Two states lock the root administrator out after R5, and line 23 reads NOT READY for both:

1. their staff record exists and names no district;
2. they have no staff record at all.

In either, the sign-in is refused even with a labelled account (measured, "Administrators" below). Their own sign-in writes the record, with no district; the backfill stamps it.

**A check by hand, which no readiness line can make** (line 24 says so itself). The operator reads the deployed value of the functions' environment variable `INITIAL_TEACHER_EMAILS` (`functions/lib/auth.js:154` reads it) and confirms that each address in it has a staff record (`teacherDirectory/<address>`) carrying the district. If one has not, the switch does not go on: that teacher would be refused at sign-in.

If any line is NOT READY, stop. Accounts are labelled by the claims tool, dry run first (`scripts/backfill-district-claims.mjs:7` dry run, `:11` the write); it labels an account only from a record that already carries the district, so line 3 comes before line 6.

**The two operator tools.** Neither the late-pass bonus tool nor the messaging-switches tool is run with `claimRequired` on from a checkout that does not hold R5-PRE4. It is on `main` since #882, so from a checkout of R5 on such a `main` both name their district: the bonus tool takes `--district <id>` (`scripts/pay-late-pass-bonus.mjs:17-20`; required once `claimRequired` is on) and the messaging tool already takes it (`scripts/set-district-messaging-switches.mjs:8-9`). Before PRE4, with the claim required, the bonus tool's write had no district to carry.

**The release.**

```
node scripts/release-firebase.mjs            # the plan; deploys nothing
node scripts/release-firebase.mjs --execute  # the release, in AGENTS order, Hosting last
```

(`AGENTS.md:246-247`; the same commands at `scripts/release-firebase.mjs:14-15`.) The plan should name Cloud Functions only: R5 changes one file the functions load, nothing under `src/`, no rule and no index.

**The check afterwards.**

```
node scripts/release-firebase.mjs --whats-live
```

(`AGENTS.md:313`, `scripts/release-firebase.mjs:16`.) Then the readiness report again, the same command: every line above still READY. Then one real sign-in of each kind by a person who agrees to try it: a teacher with Google, **the root administrator first**, a student with a PIN, a student with Google. A refusal reads "This account is not assigned to a district."; if anyone sees it, take the way back first and look afterwards.

**The way back.** A release of the commit before R5 (`claimRequired: false`), by the same two release commands. A caller and a record with no district are the current district's again; R5 writes nothing, so there is nothing to undo in the data. **Order matters: R5 comes off BEFORE any release that turns R2's switches off.** With `requestDistrictFromAccount` off and `claimRequired` on, every PIN sign-in is refused and a scheduled job has no district to be asked for. Readiness line 21 reads NOT READY for that pair when asked with `--expect requestDistrictFromAccount=false`.

### Audit four's release conditions (from its TAKE of the earlier cut), and where each stands

1. The ledger against `main` exits 0 at the re-cut: still to come (above).
2. Case 504 fixed: it is (`test:challenge-finish` 675 of 675).
3. Readiness lines 21, 23 and 24 READY with `--expect claimRequired=true`: in the operator's steps.
4. The `INITIAL_TEACHER_EMAILS` hand check: in the operator's steps.

## R6 on the claims tip: `scopeJobWalks` (the old order's cut on R5, gated green 2026-12-22; its hashes are superseded by "R6 on `630dbeb6`", its operator's steps stand)

| | |
| --- | --- |
| Base, said exactly | R5 as recorded above: `claude/pr-district-claims` `7d8dd99b96644621c54eeafe386f8f844968a49e` + `r5-pre3/R5-PRE3.patch` + `r5-pre4/R5-PRE4.patch` + `r5-on-claims-tip/R5.patch`. **Base tree `23cc8ecc7f529cd9ea5757c5ebd8b81935cc9e19`** |
| Patch | [`r6-on-claims-tip/R6.patch`](r6-on-claims-tip/R6.patch), one commit, 23 files |
| sha256 of the patch | `491adfd0a62e63a09280ec832e13e00df7918b308fde54d7ed7a32d39863c1c0` |
| Tree after it | `7d350a404fe5dfdc50373022ab8fb1164b661b48` |
| Commit, as this lane built it | `f1bfcc5e55361b8fbb1b2d503b5ecff72ced59ca` on parent `df82c306f998633b06b05cf0f6ced161e9a60381` (the ids depend on who builds the base; the tree is the check) |
| Must not be merged without | R1, R2, R3, R4, R5-PRE to R5-PRE4, R5 |
| Switches it assumes on | R1 to R4's (as R5's table) and `claimRequired` (R5). Its guard needs four of them, and not `claimRequired`: below |

**To rebuild:** as R5's rebuild above, with `r6-on-claims-tip/R6.patch` as a fourth patch; the fourth tree must read `7d350a404fe5dfdc50373022ab8fb1164b661b48`.

**One switch and nothing else in what ships.** Outside `tests/` and `docs/` the patch touches one file, `functions/shared/districtTenancy.mjs`: `scopeJobWalks: false` to `true`, and two comments. The other 22 files: 10 platform test files (one a new helper, `tests/platform/helpers/jobWalksNotScoped.mjs`), 9 emulator test files, the ledger record, its note, and one row of the switches table.

### The guard

The R6 guard is on `main` (`jobWalksReadiness`, `functions/shared/districtTenancy.mjs`; the readiness report's line 9), so it is not re-cut. It refuses the switch unless `stampNewWrites`, `issueDistrictClaim`, `requestDistrictFromAccount` and the browser's `BROWSER_CARRIES_DISTRICT` are on and every walked collection counts zero records without a district. It does not ask for `claimRequired`. `tests/platform/districtJobWalksSwitch.test.mjs` holds each of those, and the emulator test `tests/integration/districtJobs/districtJobs.test.mjs` holds it against the switches as shipped.

### What a person in the current district sees change

**Nothing**, once the readiness lines in the operator's steps read READY. Measured:

- Every case of every wrapped server function is run twice more over its own database with every record stamped: the walks not scoped, then scoped. Nothing differs in any case (answer, database, log, outside calls, sign-in accounts, requests, reads and writes). No file names an exception.
- In the emulators, over one district with every record stamped, the one pass of each of **14 of the 16 scheduled jobs** changes exactly the records it changes with the walks not scoped, makes the same outside calls, and asks the same queries with its own district added (`tests/integration/districtJobs/`). The two not in that suite (audit four's finding): `reduceStudentAnswerHistory`, which reads nothing before a school year has ended, and is held scoped by R6-T's tests (below); and `purgeExpiredLessonImports`, which names its district in its query with the switch on or off (`test:lesson-import:emulator`).
- The built site is byte-identical to the parent's (the gate, below).

**What it costs if a record has no district:** a walked record that names no district is found by no job. It is not finalized, archived or expired. That is what the guard and readiness lines 9 and 11 are for. Three emulator test files write such records themselves; they name the switch off, as the undo.

### The gate, with numbers (tree `7d350a404fe5dfdc50373022ab8fb1164b661b48`, every check on that tree)

| Check | Result |
| --- | --- |
| Platform and tools tests (`node --test tests/platform/*.test.mjs tests/tools/*.test.mjs`) | 24,082 tests: 24,078 pass, 0 fail, 4 skipped |
| Lint (`npm run lint`) | exit 0, 699 warnings; the parent (R5) has 699, the same ones. No new warning |
| `npm run build`, same build stamp as the parent's build | exit 0; all 782 files of `dist/` byte-identical to the parent's |
| First load (`npm run check:first-load`) | exit 0, within its baseline; the files it measures are the parent's, byte for byte |
| `npm run build:firebase` | exit 0 |
| Functions manifest against the parent | exit 0: 277 functions, every definition identical |
| Switch ledger, R6 against its parent (R5, `df82c306…`) | exit 0: 1 file, 4 hunks, a 1, c 3, none unexplained, none without a box ([`r6-on-claims-tip/ledger-against-parent.txt`](r6-on-claims-tip/ledger-against-parent.txt)) |
| The 38 emulator suites, one at a time (the `npm run` lines of `.github/workflows/full-platform-suite.yml`) | **all 38 exit 0: 1,566 tests, 1,566 pass.** `test:rules` 416 of 416, `test:challenge-finish` 675 of 675, `test:district-jobs:emulator` 21 of 21 (two more than under R5: this patch's), `test:two-district-rehearsal:emulator` 28 of 28, `test:callable-boundaries:emulator` 89 of 89, `test:line-graph-launch:emulator` 4 of 4. One line per suite: [`r6-on-claims-tip/emulators.txt`](r6-on-claims-tip/emulators.txt) |

One run, 05:42 to 07:42 UTC on 22 December; nothing failed and nothing was run a second time. The worktree was clean at the end of the run, on the commit it started on. The patch was then cut from that tree with its final message and rebuilt by `git am` on the parent: the same tree.

**Which base the ledger run used.** R6 is a stacked patch, so by the lead's ruling its ledger check is the run against its parent: exit 0. The run against `main` exits 1 (2 hunks without a box, 5 recorded hunks gone: [`r6-on-claims-tip/ledger-against-main.txt`](r6-on-claims-tip/ledger-against-main.txt)), as it must while R1 to R5 are not on `main`. The run against `main` is owed at the cut on a `main` that has the stack.

### Mutations (on this tree)

| Mutation | Tests that turn red |
| --- | --- |
| R6-M1: the switch back off (`scopeJobWalks: true` to `false`) | `districtStamping` (1), `jobWalkScope` (1), `districtJobWalksSwitch` (1), `switchLedger` (1) |
| R6-M2: the wrapped functions' proof no longer stamps its database (`tests/platform/helpers/wrappedFunctionsProof.mjs`) | `districtWrappedEntry` (1), `districtWrappedDiscipline` (1) (the two wrapped files run; the helper serves them all) |
| R6-M3: the scope is never applied (`functions/lib/jobWalkScope.js` returns null always) | `jobWalkScope` (4) |
| R6-M4: a walked collection dropped from the guard's list (`weeklyPathClassroomConfig`) | `districtJobWalksSwitch` (1) |

Each file was put back after its run. The runs: [`r6-on-claims-tip/mutations.txt`](r6-on-claims-tip/mutations.txt).

### NOT RUN

- The ledger against a `main` that has R1 to R5: there is no such `main` yet.
- The gate on `main` as it is today: R6 is gated on the stack above, and again when it is re-applied on the lead's next tip.
- The browser suites (Playwright) and any check on a real device.
- Google itself: the by-hand run's command below is Google's, not `main`'s, and was not run. The second run of the job is measured on the emulator only ([`r6-q107-measurement/`](r6-q107-measurement/README.md)).
- Anything against a real Firebase project. Nothing was deployed. Nobody ran the operator's steps.

### The operator's steps for R6. Nobody has run these.

Every command but one is quoted from `main` `d9b7ad8b57e4` with its file and line; the one that is not is marked. `<project-id>` and `<id>` are typed by the operator.

**Before the release: what must read READY.** From a checkout of the R6 commit, so the report judges R6's own switches:

```
node scripts/district-readiness.mjs --district <id> --project <project-id> --expect scopeJobWalks=true
```

(`scripts/district-readiness.mjs:5` for the command, `:9` for `--expect`; "Exit code 0 only when no line is NOT READY", `:16`. It writes nothing, `:19`.)

These lines must read READY, and the command must exit 0:

- **Line 3, backfill completeness** (`scripts/lib/districtReadiness.mjs:10`): every record carries its district. A scoped walk asks for its district's records by a where, so a walked record with no district is found by no job.
- **Line 9, the scheduled jobs** (`scripts/lib/districtReadiness.mjs:30`, printed at `:385`): "the switches' rule for the scheduled jobs holds". This is the R6 guard.
- **Line 10, records no pass walks** (`scripts/lib/districtReadiness.mjs:37`): no walked record is stamped with an unknown district or one in another letter case.
- **Line 11, records stamped in time** (`scripts/lib/districtReadiness.mjs:43`, printed at `:410`): "no record in a walked collection has gone without a known district past its job's period". **It must read READY after a real school day with students, with R1 to R3 live (the owner's Q101), not over the break:** over the break it can read READY only because nobody has written anything. Presence, checkpoints and spotlight frames are written only while classes run. `main`'s calendar has Monday 4 and Tuesday 5 January 2027 as staff days without students (`functions/shared/schoolYearCalendar.mjs:77-78`), and the owner has answered that **Wednesday 6 January 2027** is the day students return (the decisions page, 22 December). So line 11 is read **on or after Wednesday 6 January 2027, after that day's classes**. Final.
- **The judged switch line** that `--expect scopeJobWalks=true` adds (line 5, `scripts/lib/districtReadiness.mjs:16`, printed at `:328`): the checkout really has the switch on.

If any of these is NOT READY, stop. Do not release.

**Before the release: the seven indexes, read by hand (audit four's item; the design's decision 7, "the indexes are built", `docs/plans/2026-12-11-jobs-walk-their-own-district.md:238-240`).** The readiness report does not look at indexes and the emulator does not enforce them, so nothing in the gate says whether they exist in the project. Seven scoped walks pair the district with a date, and each needs its composite index **built** in the project, or that job's query fails on every run:

| # | `collectionGroup` | `queryScope` | `fields`, in this order | The job it serves |
| --- | --- | --- | --- | --- |
| 1 | `studentResponseCheckpoints` | COLLECTION | `district` ASCENDING, `status` ASCENDING, `candidateFinalizeAt` ASCENDING | `finalizeStudentResponseCheckpoints` |
| 2 | `classroomPushQueue` | COLLECTION | `district` ASCENDING, `notBefore` ASCENDING | `drainClassroomPushQueue` |
| 3 | `examSessions` | COLLECTION | `district` ASCENDING, `autoFinalizeAt` ASCENDING | `finalizeAbandonedSecureExams` |
| 4 | `liveChallengePrivate` | COLLECTION | `district` ASCENDING, `serverSweepDueAt` ASCENDING | `closeOverdueLiveChallengeRounds` |
| 5 | `presence` | COLLECTION | `district` ASCENDING, `updatedAt` ASCENDING | `expireStaleStudentPresence` |
| 6 | `liveSpotlightFrames` | COLLECTION | `district` ASCENDING, `expiresAt` ASCENDING | `deleteExpiredStudentSpotlightFrames` |
| 7 | `askTeacherQuestions` | COLLECTION | `district` ASCENDING, `updatedAt` ASCENDING | `expireAskTeacherQuestions` |

The table is each index exactly as `firestore.indexes.json` on `main` `d9b7ad8b57e4` declares it, so it can be read off against the console one row at a time. `studentResponseCheckpoints` has five other composite indexes; the one that matters is the one whose first field is `district`. Each of the other six collections has this one composite and no other.

**Which release first deployed each of the seven to the project: not known from the repo.** What the repo shows: all seven came into `firestore.indexes.json` in one commit, `7a5d4732` (#778, 2026-12-12); before it the file held no index on `district`. The repo keeps no record of what was released to the project and when, so it cannot say whether any release since has carried them, or whether they have finished building. That is why they are read in the console.

Declared is not deployed, and deployed is not built. In the console (Firestore, Indexes, Composite), read each of the seven as **Enabled**. `main` has no command of its own for this; the January order names Google's, "state READY in `gcloud firestore indexes composite list`" (`docs/plans/2026-12-14-january-switch-order.md:48`), which this lane has not run. **If any of the seven is missing or still building, stop: do not release R6.** The release tool deploys indexes before functions (`AGENTS.md:291`), but an index it has just created is still building when the functions go live, so the seven must be Enabled before the release that turns the switch on, not by it.

One more walk to confirm on the real project, from the same design (`docs/plans/2026-12-11-jobs-walk-their-own-district.md:51`: "Expected to be served without a composite. Confirm on a real project before the switch goes on"): the Classroom link walk (`classroomLinks`: `status`, `gradePassbackEnabled` and, scoped, `district`, all equalities, ordered by document id). It is expected to need no composite; the confirmation is the first run of `queueClassroomGradeCheckpoints` after the release without a FAILED_PRECONDITION line (the check afterwards, below). Nothing on `main` can confirm it before the release.

**The release.**

```
node scripts/release-firebase.mjs            # the plan; deploys nothing
node scripts/release-firebase.mjs --execute  # the release, in AGENTS order, Hosting last
```

(`AGENTS.md:246-247`; the same two commands at `scripts/release-firebase.mjs:14-15`.) The plan should name Cloud Functions only: R6 changes one file the functions load (`functions/shared/districtTenancy.mjs`) and nothing under `src/`, no rule and no index file. If the plan names indexes, the project did not have what `firestore.indexes.json` declares: stop and go back to the index check above.

**The check afterwards.**

```
node scripts/release-firebase.mjs --whats-live
```

(`AGENTS.md:313`, `scripts/release-firebase.mjs:16`: which commit Hosting and the Functions run.) Then the readiness report again, the same command as above: lines 9 and 11 must still read READY. Line 11 is the one that moves after the release: it counts a walked record that has gone longer than its job's period without a district, which under R6 is a record no job will act on. Run it again after one school day.

Then the jobs' logs, for the first run of each scheduled job after the release: **no line with FAILED_PRECONDITION** ("The query requires an index"). One there is a scoped walk without its index: that job does nothing on every run until the index is built, so take the way back first. Read the first run of `queueClassroomGradeCheckpoints` in particular (the Classroom link walk, above).

**Sunday 10 January 2027: the weekly Path grades job, once by hand, only if two readings find no class it would publish for the first time. The owner's decision (Q107, Q132, Q136, Q145 option a), final.**

The weekly Path grades job (`publishWeeklyPathGrades`, `functions/mathPathFunctions.js:1917`) runs by itself at 07:00 on Mondays, America/Chicago (`:1918-1919`). Under R6 its walk asks for this district's enabled classes only (`:1928-1930`). So that the first scoped run is not the one teachers wait on before first period, the owner has decided it is run once by hand on Sunday 10 January, with R6 live, and Monday 11 January's own run is read before school.

What the by-hand run is, as the truth:

- **It is the whole job for the whole district.** There is no way on `main` to start the scheduled job for one class. Every class with weekly Path sync enabled is run, not only the made-up class. The made-up class is where the result is **read**.
- **For a class whose week starts on Monday and which had weekly sync on by Monday 4 January, it is a second run of a published week.** The job takes, class by class, "the week that just closed" on that class's own week start (`:1946`); on Sunday 10 January that is the week of 28 December to 3 January, which Monday 4 January's run has already published.
- **A second run changes no grade unless a record dated before the first publish has been changed since** (a correction to the data). Measured on the emulator with the walks scoped ([`r6-q107-measurement/`](r6-q107-measurement/README.md)): the second run wrote no grade and left every published record byte for byte the same; it called Classroom only to read (once per class for the client, once per class to find the course work, once per student to find the submission). Work a student finished after the first publish did not move the grade. When a record of the closed week was changed to read as finished on time, the second run sent that one student's corrected grade (23.34 to 36.67) and no other. That is what Monday's own run would do too; the owner said yes with this exception known (Q136).

**Two more cases in which the by-hand run is a FIRST publish and sends real grades. The owner has seen them and chose option a (Q145): the by-hand run only if neither is found.** Neither comes from R6; both are how the job works whenever it is started on a day other than Monday. Computed from `main`'s own functions for the three dates ([`r6-on-claims-tip/weekStart.probe.mjs`](r6-on-claims-tip/weekStart.probe.mjs), its output [`weekStart.json`](r6-on-claims-tip/weekStart.json)); not run on the emulator.

- **A class whose week does not start on Monday.** A class's week start is a setting (`weeklyPathGoals`, `byClass`, `weekStartsOn`; absent means Monday: `functions/lib/weeklyPathFreezeInputs.js:42-44`, `:51-61`). For a week start on any other day, the week that has just closed on Sunday 10 January is one Monday 4 January did not publish (for a Sunday start, the week of 3 to 9 January). The by-hand run publishes it: the Classroom assignment is created and every grade sent a day early, and each grade is fixed as of the moment of the by-hand run, not Monday 07:00 (`functions/shared/weeklyPathGrade.mjs:364-369`), so late work finished between the by-hand run and Monday 07:00 does not count for that week. Monday 11 January's run then finds the week published and changes nothing.
- **A class that turned weekly sync on after 07:00 on Monday 4 January.** Monday 11 January's run would publish only the week of 4 to 10 January for it. The by-hand run publishes the week of 28 December to 3 January for it, which the job would otherwise never have sent.

**So, before the by-hand run, two readings by hand (the owner's Q145, option a).** Neither is a command from `main`; `main` has none for either:

1. In the console, the shared setting `weeklyPathGoals`: under `byClass`, any entry with a `weekStartsOn` other than 1. None, or no `weekStartsOn` anywhere: every class starts on Monday.
2. The class ids in the "Weekly Path grades published" lines of Monday 4 January's run (`functions/mathPathFunctions.js:1947`), against the classes with weekly sync enabled now. Any enabled class not in Monday 4's log is a class the by-hand run would publish for the first time.

If either reading finds a class: **no by-hand run.** Monday 11 January's scheduled run is then the first scoped run, read before school as below.

The command. **Not from `main`; unverified; the operator confirms the job's name in the console first, and reads the job's last run time before and after.** `main` has no command that starts a scheduled function; this is Google's own:

```
gcloud scheduler jobs run firebase-schedule-publishWeeklyPathGrades-us-central1 --location=us-central1 --project=<project-id>
```

The job's name and region are what Firebase's naming gives for a scheduled function called `publishWeeklyPathGrades` in `us-central1`; this lane has not seen the project's scheduler and has not run the command anywhere.

What to read afterwards, in the function's log:

1. **The start line**, "Weekly Path grade publishing starting", with `weekKey` and `classes` (`functions/mathPathFunctions.js:1939`). `classes` is how many enabled classes the scoped walk found. It must equal the count of enabled classes: compare it with the `classes` of Monday 4 January's start line (the same line, from the run before R6), allowing for any class a teacher enabled or disabled since. `main` has no command that counts enabled classes without running the job; a count made in the console (`weeklyPathClassroomConfig` where `enabled` is true) is by hand and is not from `main`. A smaller number than expected means the scoped walk is not finding a class: take the way back before Monday.
2. **The made-up class's line**, "Weekly Path grades published", with `classId`, `weekKey`, `ok`, `published`, `skipped` and `reason` (`:1947-1950`). It must be there, with `ok` true.
3. **`published` on every class's line must read 0**, unless a correction is expected. `published` counts the grades this run wrote and returned (`functions/lib/weeklyPathSync.js:242`); a second run of a published week with nothing changed writes none, and every student is counted in `skipped` (`:243`). A line with `published` above 0 is a corrected grade sent to Classroom (the exception above), or a class whose first publish on 4 January did not happen; read which before Monday.
4. No line "Weekly Path grade publishing failed for one class" (`:1955`).
5. If the log holds no start line at all: either no class is enabled ("Weekly Path grade publishing: no classes have it enabled", `:1932`; with classes enabled, that line under R6 means the scoped walk found none), or the district's `lmsSync` feature reads off (`:1925`, which returns without a line).

Then **Monday 11 January, before school:** the same five things in the log of the job's own 07:00 run, which is the first publish of the week that closed on 10 January, so `published` is above 0 there for the classes with work; and the made-up class's grades in Classroom.

**The way back.** A release of the commit before R6 (`scopeJobWalks: false`), by the same two release commands. With the switch off every walk is the unscoped one again; R6 writes nothing that has to be undone (it changes which records a job reads, not what it writes). The release tool's own report lists its rollback steps (`AGENTS.md:294-297`). A grade the by-hand run corrected in Classroom is not undone by the way back, and need not be: it is the grade Monday's run would send.

## R5 on `main` `f3156b0b3` (superseded: the record of the cut delivered on 2026-12-21)

This is the R5 that is delivered. The section "R5: `claimRequired`" further down is the old base's record; it is kept for the measurement, the administrators table and the reasoning, which have not changed.

| | |
| --- | --- |
| Base | `main` `f3156b0b3927023562dc2a7988ade0728235befc` + R1′, R2, R3, R4 (the first-release lane's re-cut, `claude/lane-first-release-readiness` at `ab3c235303`, `slice-patches/recut-f3156b0b3/`; tree after R4 `baadf9c0a8c766c10b9eaedfc3fa22c7886067fe`, the same as that lane's) + R5-PRE + R5-PRE2. **Base tree `17d59afead27dde51739a68eb087774e17fb4f6e`** (after R5-PRE on the stack: `0fceb863e5bd35eee7701078b7576468707edc9d`) |
| Patch | [`r5/R5.patch`](r5/R5.patch), one commit, 160 files |
| sha256 of the patch | `777d80edf626df62df4e512841a0f86b5714bd10f913af365be25b0360b57015` |
| Tree after it | `e3ac270b7342897e91cdc04b47340fe971d6670e` |
| Commit, as this lane built it | `d8aad021c118ae78caaba3b2ee643842657e844e` (the id depends on who builds the base; the tree is the check) |
| Must not be merged without | R1, R2, R3, R4, R5-PRE, R5-PRE2 |
| Switches it assumes on | `stampNewWrites`, `dualWriteDistrictSettings` (R1); `issueDistrictClaim`, `requestDistrictFromAccount` (R2); `BROWSER_CARRIES_DISTRICT` (R3); `QUERIES_ASK_BY_DISTRICT` (R4) |

**To rebuild** (from a clone that has fetched both lanes' branches):

```
git fetch origin claude/lane-first-release-readiness claude/lane-last-three-switches
git show origin/claude/lane-last-three-switches:slice-patches/rebuild/build-base.sh > /tmp/build-base.sh
git show origin/claude/lane-last-three-switches:slice-patches/rebuild/union-ledger.py > /tmp/union-ledger.py
bash /tmp/build-base.sh ../r5-rebuild R5
```

The script applies every patch with `git am --committer-date-is-author-date` and prints the tree after each. The last two lines must read `R5-PRE2 tree 17d59afead27dde51739a68eb087774e17fb4f6e` and `R5 tree e3ac270b7342897e91cdc04b47340fe971d6670e`. R5-PRE and R5-PRE2 were cut on bare `main`, so on this stack they meet R1 to R4 in three switch-ledger records and nowhere else; both sides' entries are kept (`rebuild/union-ledger.py`). Once #864 (the two fixes) and R1 to R4 are on `main`, R5 is cut on that `main` with nothing to resolve.

**One switch and nothing else in what ships.** Outside `tests/` and `docs/` the patch touches one file, `functions/shared/districtTenancy.mjs`: `claimRequired: false` to `true`, and two comments. The other 159 files: 66 platform test files, 90 emulator test files, the ledger record, its note, and one row of the switches table in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`.

### What changed from the cut audit four read (tree `c98e085f…`, TAKE, row `463b11b4a`)

No code. The switch, its comments and the ledger record are the same lines.

- The ledger note cites readiness **lines 23 and 24** by number (they are in R2 now), as audit four asked.
- Four emulator test files, found red by this stack's first full gate (one line per suite of that run: [`r5/emulators-first-run.txt`](r5/emulators-first-run.txt)):
  - `tests/integration/studentAnswerHistoryReduction.test.mjs`: the re-cut R1 added a stamping stand-in that replaced this file's "claim not required" stand-in; it now stands over it. The shipped job's own case passed throughout.
  - `tests/integration/rosterLinkDeletedStudent/rosterLinkDeletedStudent.test.mjs`, a suite new on `main`: its callers carry no district label, so it names `claimRequired` off, as the other suites of that kind do.
  - `tests/integration/districtReadiness/districtReadiness.test.mjs`: with `claimRequired` on in the checkout, lines 23 and 24 are judged with no `--expect`. Case 1 now expects them NOT READY (seven lines, not five); case 2 makes the district ready as the lines ask (the root administrator's record carries the district; the teacher's email is verified).
  - `tests/integration/twoDistrictRehearsal/twoDistrictRehearsal.rehearsal.mjs`: for the second district, line 23 reads NOT READY (the one root administrator's record carries the first district). Pinned as it is. **This pin is for this base only:** the first-release lane's LINE23B (above its C3, not beneath R5) makes that line NOTED for a second district; when R5 is cut on a `main` that has LINE23B, the pin comes out again.

No test is skipped, loosened or deleted, and no baseline file is changed.

### What a person in the current district sees change

Nothing, once the readiness lines of the operator's steps read READY. The reasoning and the measurement are in the old base's section below and hold unchanged: the code R5 switches is the same.

### The gate, with numbers (tree `e3ac270b…`, every check on that tree)

| Check | Result |
| --- | --- |
| Platform and tools tests (`node --test tests/platform/*.test.mjs tests/tools/*.test.mjs`) | 23,825 tests: 23,821 pass, 0 fail, 4 skipped |
| Lint (`npm run lint`) | exit 0, 697 warnings (the fixes' tip on bare `main` has the same count) |
| `npm run build`, same build stamp as the base's build | exit 0; all 782 files of `dist/` byte-identical to the base's |
| First load (`npm run check:first-load`) | exit 0: sign-in 133.7 KB gzip in 19 files, student home 691.7 KB in 193, teacher home 802.8 KB in 232: the same as the base |
| `npm run build:firebase` | exit 0 |
| Functions manifest against the base | exit 0: 272 functions, every definition identical |
| Switch ledger, R5 against its parent (the base, commit `4977e825…` as built here) | exit 0: 1 file, 2 hunks, a 1, c 1, none unexplained, none without a box ([`r5/ledger.txt`](r5/ledger.txt)) |
| The 36 emulator suites, one at a time (the `npm run` lines of `.github/workflows/full-platform-suite.yml`) | **all 36 exit 0: 1,543 tests, 1,543 pass.** `test:rules` 416 of 416, `test:challenge-finish` 672 of 672 (case 504 is fixed on this base), `test:callable-boundaries:emulator` 89 of 89, `test:line-graph-launch:emulator` 4 of 4. One line per suite: [`r5/emulators.txt`](r5/emulators.txt) |

The worktree was clean at the end of the run, on the commit it started on.

**Which base the ledger run used.** R5 is a stacked patch, so by the lead's ruling its ledger check is the run against its parent: exit 0. The run against bare `main` `f3156b0b3` exits 1, as it must while R1 to R4 are not on `main` (their hunks have no box on `main`). The run against `main` is made again when R5 is cut on a `main` that has R1 to R4 and the fixes; nothing of R5 goes to the owner before that run exits 0.

### Mutations (on this tree)

| Mutation | Tests that turn red |
| --- | --- |
| The switch back off | `districtStamping` (2), `districtRequestDistrict` (2), `districtSignInClaims` (1), `signInUnderClaimRequired` (1), `studentSignInDistrict` (1), `districtClaimsBackfill` (1), `districtInactiveRefusal` (2), `sharedSettingsStep3` (2), `studentDistrictFromClass` (1), `switchLedger` (1) |
| A caller with no label is not refused | `districtStamping` (1), `districtRequestDistrict` (4), `districtFeatureGate` (1), `sharedSettingsStep3` (2), `callerWithoutDistrictWritesNothing` (1), `studentSignInIdNotOnRoster` (4) |
| A record naming no district is not refused | `districtStamping` (1), `districtRequestDistrict` (5), `districtSignInClaims` (2), `signInUnderClaimRequired` (6), `districtClaimsBackfill` (1), `districtInactiveRefusal` (2), `studentDistrictFromClass` (1), `callerWithoutDistrictWritesNothing` (3), `districtWrappedAccounts` (1), `districtWrappedGrading` (1) |
| The proof's rule records nothing | `districtWrappedAccounts` (1), `districtWrappedGrading` (1), `districtWrappedTestCycle` (1) |
| A labelled caller's difference is let through | `districtWrappedAccounts` (1) |

Each file was put back after its run. The runs: [`r5/mutations.txt`](r5/mutations.txt).

### NOT RUN

- The emulator mutation (a record naming no district not refused, against `claimRequiredStaffRecord` and `claimRequiredAdministrators`): run on the old base, where it turned both red (`r5/old-base/mutations.txt`); not repeated on this stack. The two tests themselves ran here, green, in `test:callable-boundaries:emulator`.
- The ledger against a `main` that has R1 to R4: there is no such `main` yet.
- The browser suites (Playwright) and any check on a real device.
- Anything against a real Firebase project. Nothing was deployed. Nobody ran the operator's steps.

### The operator's steps for R5. Nobody has run these.

Every command is quoted from `main` `f3156b0b3` with its file and line. Four readiness lines (19, 21, 23, 24) are not on `main`; R2 adds them, and they are quoted from a checkout of the R5 commit and marked so. `<project-id>` and `<id>` are typed by the operator.

**Before the release: what must read READY.** From a checkout of the R5 commit:

```
node scripts/district-readiness.mjs --district <id> --project <project-id> --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect claimRequired=true
```

(`scripts/district-readiness.mjs:5` for the command, `:9` for `--expect`, repeatable; "Exit code 0 only when no line is NOT READY", `:16`; it writes nothing, `:19`.)

These lines must read READY, and the command must exit 0:

- **Line 1, the district's record** (`scripts/lib/districtReadiness.mjs:8`, printed at `:274`): "the record exists, is valid and is active".
- **Line 3, backfill completeness** (`scripts/lib/districtReadiness.mjs:10`), for every collection. A hard precondition. The ones that lock a person out if left behind: `teacherDirectory` and every other staff record, the root administrator's included (a staff record naming no district is refused at sign-in, and the sign-in does not stamp it: measured, `r5-measurement/`); `classes` and `classJoinCodes`; and `grades`. `authThrottle` is expected to hold records with no district and is counted apart, never against readiness (R5 checkout: `scripts/lib/districtReadiness.mjs:454`).
- **Line 6, accounts, staff and students** (`scripts/lib/districtReadiness.mjs:21`), judged because of `--expect issueDistrictClaim=true`. Without the `--expect` this line is only NOTED and proves nothing.
- **Line 12, grades in no class** (`scripts/lib/districtReadiness.mjs:46`).
- **Line 13, first links: classes and class codes** (`scripts/lib/districtReadiness.mjs:51`, printed at `:437`): "every class and class code (classes, classJoinCodes) carries a district".
- **Line 19, roster rows not naming their class's teacher.** Not on `main`; R2's line (R5 checkout: `scripts/lib/districtReadiness.mjs:65`, printed at `:638`).
- **Line 21, `claimRequired` only with `requestDistrictFromAccount`.** Not on `main` (R5 checkout: `scripts/lib/districtReadiness.mjs:90`, printed at `:680-683`). NOT READY for the pair "claimRequired on, requestDistrictFromAccount off", which refuses every PIN sign-in. That pair is never released.
- **Line 23, "the root administrator's staff record exists and carries this district".** Not on `main` (R5 checkout: `scripts/lib/districtReadiness.mjs:93`, printed at `:716-722`).
- **Line 24, "every staff account's own staff record carries this district".** Not on `main` (R5 checkout: `scripts/lib/districtReadiness.mjs:99`, printed at `:736-745`).
- **The three judged switch lines** the `--expect`s add (line 5, `scripts/lib/districtReadiness.mjs:16`).

**The root administrator. The switch does not go on while line 23 or line 24 reads NOT READY.** Two states lock the root administrator out after R5, and line 23 reads NOT READY for both:

1. their staff record exists and names no district;
2. they have no staff record at all.

In either, the sign-in is refused even with a labelled account (measured, "Administrators" below). Their own sign-in writes the record, with no district; the backfill stamps it.

**A check by hand, which no readiness line can make** (line 24 says so itself). The operator reads the deployed value of the functions' environment variable `INITIAL_TEACHER_EMAILS` (`functions/lib/auth.js:154` reads it) and confirms that each address in it has a staff record (`teacherDirectory/<address>`) carrying the district. If one has not, the switch does not go on: that teacher would be refused at sign-in.

If any line is NOT READY, stop. Accounts are labelled by the claims tool, dry run first (`scripts/backfill-district-claims.mjs:7` dry run, `:11` the write); it labels an account only from a record that already carries the district, so line 3 comes before line 6.

**The release.**

```
node scripts/release-firebase.mjs            # the plan; deploys nothing
node scripts/release-firebase.mjs --execute  # the release, in AGENTS order, Hosting last
```

(`AGENTS.md:246-247`; the same commands at `scripts/release-firebase.mjs:14-15`.) The plan should name Cloud Functions only: R5 changes one file the functions load, nothing under `src/`, no rule and no index.

**The check afterwards.**

```
node scripts/release-firebase.mjs --whats-live
```

(`AGENTS.md:313`, `scripts/release-firebase.mjs:16`.) Then the readiness report again, the same command: every line above still READY. Then one real sign-in of each kind by a person who agrees to try it: a teacher with Google, **the root administrator first**, a student with a PIN, a student with Google. A refusal reads "This account is not assigned to a district."; if anyone sees it, take the way back first and look afterwards.

**The way back.** A release of the commit before R5 (`claimRequired: false`), by the same two release commands. A caller and a record with no district are the current district's again; R5 writes nothing, so there is nothing to undo in the data. **Order matters: R5 comes off BEFORE any release that turns R2's switches off.** With `requestDistrictFromAccount` off and `claimRequired` on, every PIN sign-in is refused and a scheduled job has no district to be asked for. Readiness line 21 reads NOT READY for that pair when asked with `--expect requestDistrictFromAccount=false`.

### Audit four's release conditions (from its TAKE of the earlier cut), and where each stands

1. The ledger against `main` exits 0 at the re-cut: still to come (above).
2. Case 504 fixed: it is, on this base (`test:challenge-finish` 672 of 672).
3. Readiness lines 21, 23 and 24 READY with `--expect claimRequired=true`: in the operator's steps.
4. The `INITIAL_TEACHER_EMAILS` hand check: in the operator's steps.

## The old base (`main` `e281c2f33`): what each patch must not be merged without

| Patch | Must not be merged without | Switches it assumes on |
| --- | --- | --- |
| R5 | R1, R2, R3, R4, R5-PRE, R5-PRE2 | R1 `stampNewWrites`, `dualWriteDistrictSettings`; R2 `issueDistrictClaim`, `requestDistrictFromAccount`; R3 `BROWSER_CARRIES_DISTRICT`; R4 `QUERIES_ASK_BY_DISTRICT` |
| R6 | all of those, and R5 | those, and `claimRequired` |
| R7 | all of those, and R6 | those, and `scopeJobWalks` |

The base is built in this order:

1. `main` `e281c2f33`.
2. R1′, R2, R3, R4 exactly as the first-release lane published them, gated (`claude/lane-first-release-readiness` at `9b10d8032a`, `slice-patches/recut-e281c2f33/R1.patch` to `R4.patch`). This lane changed nothing in them. Rebuilt here, all four checksums and trees match that lane's; the tree after R4 is `7be9430d112a97e6928f4e48f69ae22c20a4fceb`.
3. R5-PRE, then R5-PRE2. Each was cut on bare `main`, so each meets R1 to R4 in switch-ledger records and nowhere else: `accountsFunctions.js.json`, `lib/districtStamp.js.json` and `shared/districtTenancy.mjs.json` under `docs/plans/switch-ledger/functions/`. Both sides' entries are kept, sorted by key, as the ledger tool writes a record (`rebuild/union-ledger.py`). No code file conflicts. Tree after R5-PRE on the stack: `35c7cd1cb084abb6202a36c35510c2027e6fbef1`. **Tree of the base, after R5-PRE2: `0860830418a1a185b431d3a27d2c641c8ea8aada`.**

When R1 to R4 reach `main`, R5-PRE and R5-PRE2 are to be re-cut over them (the lead's ruling: whichever reaches `main` second is re-cut over the first, keeping both sides' entries), and R5 then applies on that with nothing to resolve.

## R5: `claimRequired` (the old base's record; its proofs are in `r5/old-base/`)

The patch and proof files this section links as `r5/R5.patch`, `r5/emulators.txt`, `r5/ledger.txt` and `r5/mutations.txt` are now in `r5/old-base/`; `r5/` holds the delivered patch's.

| | |
| --- | --- |
| Base | the tree above, `0860830418a1a185b431d3a27d2c641c8ea8aada` |
| Patch | [`r5/R5.patch`](r5/R5.patch), one commit, 159 files |
| sha256 of the patch | `417549d9a44eaf30fa298a64f9899cf59205f1f42a8be5e746c1b16b3e1d84a7` |
| Tree after it | `c98e085f75a8486d5e780df1b9e264b8b6bcf9e3` |
| Commit, as this lane built it | `4cd37593a59644361ccac1f013e2349e79342c9e` (the id depends on who builds the base; the tree is the check) |

**To rebuild** (from a clone that has fetched both lanes' branches):

```
git fetch origin claude/lane-first-release-readiness claude/lane-last-three-switches
git show origin/claude/lane-last-three-switches:slice-patches/rebuild/build-base.sh > /tmp/build-base.sh
git show origin/claude/lane-last-three-switches:slice-patches/rebuild/union-ledger.py > /tmp/union-ledger.py
bash /tmp/build-base.sh ../r5-rebuild R5
```

The script applies every patch with `git am --committer-date-is-author-date` and prints the tree after each. The last two lines must read `R5-PRE2 tree 0860830418a1a185b431d3a27d2c641c8ea8aada` and `R5 tree c98e085f75a8486d5e780df1b9e264b8b6bcf9e3`. Rebuilt this way here under another committer's name: both matched.

**One switch and nothing else in what ships.** Outside `tests/` and `docs/` the patch touches one file, `functions/shared/districtTenancy.mjs`: `claimRequired: false` to `true`, and two comments. The other 158 files: 66 platform test files, 89 emulator test files, the ledger record, its note, and one row of the switches table in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`.

Most test files change the same way: a test that measures something else, with callers or records the switch would refuse, now names the switch off (the release's own undo) and keeps every assertion as it was. No test is skipped, loosened or deleted, and no baseline file is changed.

### The open question, settled by measurement

**Is a staff record stamped with its district where `claimRequired` is on? No.** In the emulators, with real sign-in accounts: a teacher whose staff record names no district is refused at sign-in, whether or not their sign-in already carries the district's label, and nothing is written. The record is not stamped. The same holds for the root administrator. A staff record that names its district is served, and an account without the label is given it from the record. The measurement is `r5-measurement/` (test and result), and the same test is part of the patch (`tests/integration/callableBoundaries/claimRequiredStaffRecord.test.mjs`, 6 cases, green on the final base).

The status files contradicted each other because the stamp rule does have a branch that stamps under `claimRequired`. It is reached only with `issueDistrictClaim` off, which no release order has (the sixth case of that test).

**So every staff record must carry its district before R5, by the backfill, not by R5.**

### Administrators: R5 can lock the root administrator out

Asked by the lead on R5's delivery. Measured in the emulators with real accounts (`tests/integration/callableBoundaries/claimRequiredAdministrators.test.mjs`; the scenarios in words are [`r5/administrators.txt`](r5/administrators.txt)). Each account signs in as the app does, then opens what the Administration screen opens, first on the token it signed in with (what a browser holds for up to an hour) and again after a refresh.

**The root administrator, with R5 on:**

| Their staff record | What they get |
| --- | --- |
| carries the district | Signs in and reaches Administration, whatever the account carries (no labels, role labels only, or role and district label). |
| exists, names no district | **Refused at sign-in**, "This account is not assigned to a district.", whatever the account carries. |
| does not exist | **Refused at sign-in**, the same words, whatever the account carries. No record is created. |

A district label on the account does not help: the sign-in asks the staff record first. With R5 off, all of these sign in. Under R1 to R4 a sign-in creates the root administrator's staff record without a district and never stamps it, so only the backfill puts the district there.

**A teacher named only by `INITIAL_TEACHER_EMAILS`** (an environment variable of the deployed functions: addresses allowed to become teachers before anyone invites them), with no staff record, is refused at sign-in the same way, labelled or not. With R5 off their sign-in is served and writes their staff record, with no district. With a staff record carrying the district they sign in.

**A district administrator** is a teacher whose staff record lists the role (the label itself is behind `issueRoleClaims`, off). With a stamped record they sign in as a teacher, R5 on or off. With no staff record they are not staff: the sign-in sends them to the student link screen, R5 on or off. R5 changes nothing for them. **A school administrator:** the server has no such role.

**Token refresh and the hour's wait.** A first sign-in's own token carries no role, so Administration answers "Only a teacher can make this change." until the token refreshes, then opens. That is the same with R5 off. A refused root administrator stays refused after a refresh.

**Found, not changed.** `listSignInAccess` and `listAdminAuditLog` answer an account that already carries its role labels even while that account's sign-in is refused: those two callables ask for no district. The app signs a refused sign-in out, so the screen is not reached that way. No change is made in R5; the lead carries it to the owner as a question for later.

**What this means.** The lead's ruling (2026-12-21): no code way in; R5 stays one switch. The first-release lane has added a readiness line for it, "the root administrator's staff record exists and carries this district" (its line 23; `slice-patches/recut-e281c2f33/LINE23.patch` on its branch, to go into R2 at the re-cut on the new `main`). It is not in the base this patch is cut on. **R5 does not go on while that line reads NOT READY**, and the bootstrap list is checked by hand; both are in the operator's steps.

### What a person in the current district sees change

**Nothing**, once the readiness lines in the operator's steps read READY. Measured:

- Every case of every wrapped server function (each callable for nine kinds of caller, the triggers, the jobs) is run once more with the switch on and compared with the same case with it off. A caller whose sign-in carries this district's label, a caller with no sign-in, a trigger and a job: nothing differs (answer, database, log, outside calls, sign-in accounts, requests, reads and writes). Each exception is named in its file, and every one is an account or record that names no district.
- A student on the roster signs in by PIN with the same calls and the same answers. A student's district is their class's (R2), so this holds even for a roster record that names no district, as long as the class carries one.
- A student who types an ID that is not on the roster gets the same two answers as today (R5-PRE; `tests/platform/studentSignInIdNotOnRoster.test.mjs`, 4 of whose cases turn red when the switch's refusal is taken away, so they do run under it).
- In the emulators every scheduled job, over one district with every record stamped, does what it does with every switch off.

**For the operator. None of these is a change for a district that is ready:**

- A teacher or administrator whose staff record names no district is refused (above).
- A caller with no district at all who calls `ingestStudentSubmissions`, `updateTestCycleAudience` or `combineStudentAccounts` is refused before anything is written (R5-PRE2). The wrapped-functions proof names the cases it meets (one of `ingestStudentSubmissions`, two of `updateTestCycleAudience`), each "Wrote nothing."
- A student linking a Google account whose roster record names this district, in a class that names none, is told they are not on the roster, where before R5 they were told their class is not assigned to a district. Refused either way. Readiness line 13 rules the case out.
- The way back has an order: R5 comes off before any release that turns R2's switches off.

### The gate, with numbers

Run on this lane's machine, 2026-12-21, one heavy run at a time. "Base" is the tree `08608304…` above.

**Which tree each check ran on.** The delivered tree is `c98e085f…`. All 35 emulator suites ran on tree `100cd42fd429b81ae7611dbdc6e95ebb228e9a76`. The delivered tree differs from that one in exactly two files:

- `docs/plans/switch-ledger/notes/r5-claim-required.md`, the ledger note (a stale section corrected, the readiness lines named, the administrators paragraph);
- `tests/integration/callableBoundaries/claimRequiredAdministrators.test.mjs`, the new test.

No code file and no other test differs. On the delivered tree these were run again: the platform and tools tests, lint, both builds, first load, the manifest, the ledger, and the one emulator suite the new test belongs to. The other 34 emulator suites were not run again (the lead's ruling for the note; the new test file is read by its own suite only).

| Check | Result on the delivered tree `c98e085f…` |
| --- | --- |
| Platform and tools tests (`node --test tests/platform/*.test.mjs tests/tools/*.test.mjs`) | 23,724 tests, 23,720 pass, 0 fail, 4 skipped |
| Lint (`npm run lint`) | exit 0, 696 warnings (the same count as `main` and the base) |
| `npm run build`, same build stamp as the base's build | exit 0; all 781 files of `dist/` byte-identical to the base's |
| First load (`npm run check:first-load`) | within baseline: sign-in 133.7 KB gzip in 19 files, student home 691.3 KB in 193, teacher home 802.4 KB in 232; the same as the base to the byte |
| `npm run build:firebase` | exit 0 |
| Functions manifest (`node scripts/functions-manifest.mjs --compare <base>`) | exit 0: 272 functions, every definition identical to the base's |
| Switch ledger, R5 against the base (`node scripts/switch-ledger.mjs --base <base> --head <R5>`) | exit 0: 1 file, 2 hunks, a 1, c 1, none unexplained ([`r5/ledger.txt`](r5/ledger.txt)) |
| `npm run test:callable-boundaries:emulator`, with the new test | exit 0, 89 of 89 (87 before, and the new test's 2 cases) |

| Check | Result on the gated tree `100cd42f…` |
| --- | --- |
| Platform and tools tests | 23,724 tests, 23,720 pass, 0 fail, 4 skipped |
| Lint, build, first load, `build:firebase`, manifest, ledger | the same results as on the delivered tree |
| `npm run test:rules` | exit 0, 413 of 413 |
| The other 34 emulator suites, one at a time (the list is the `npm run` lines of `.github/workflows/full-platform-suite.yml`) | 33 exit 0. **`test:challenge-finish` exits 1: 671 of 672 pass.** |
| All 35 together, on the gated tree | 1,519 tests, 1,518 pass, 1 fail. One line per suite: [`r5/emulators.txt`](r5/emulators.txt) |

**The one red case is the base's own, not R5's.** It is case 504, "with a clock: nothing before the year has ended; the day after, that year keeps its first attempt only" (`tests/integration/studentAnswerHistoryReduction.test.mjs`), failing `6 !== 1`. The same suite run on the base alone, with nothing of R5: the same case fails the same way, 671 of 672 ([`r5/emulators-base-challenge-finish.txt`](r5/emulators-base-challenge-finish.txt)). The first-release lane reported it for its own stack: R1's stamping makes an earlier test in the suite write records this one counts. The lead has ruled where the fix goes: into R1′, at its re-cut on the `main` that carries #853. R5 does not touch it.

The 4 skipped platform tests are skipped by this machine, not by a patch: two need a full git history (this clone is shallow) and two need `FIRESTORE_EMULATOR_HOST`.

**Which base each ledger run used.** The ledger run recorded here is R5 against its own parent, the base tree `08608304…` (R1′ to R4, R5-PRE and R5-PRE2 applied to `main`): exit 0. Run against bare `origin/main` `e281c2f33` the same record exits 1, and that is expected: compared with bare `main`, R5's two hunks in `functions/shared/districtTenancy.mjs` merge with R1's and R2's into hunks no single patch's record boxes. The lead's ruling (2026-12-21): for a stacked patch the check is the run against its parent; hunks are not boxed to satisfy a run against bare `main`; the run against `main` is the check again at the re-cut, when R1′ to R4, R5-PRE and R5-PRE2 are on `main` and R5 is cut on that `main`. Nothing of R5 goes to the owner before that run exits 0.

**The off build.** What ships differs from the base in one file the functions load, `functions/shared/districtTenancy.mjs`, and in it only the switch's value and two comments; with the value set back, it is the base. The release's undo is held by the tests that stand `claimRequired` in as off by name; they pass. The browser's build does not differ at all: all 781 files of `dist/` are byte-identical to the base's, so the first load is unchanged to the byte.

**Mutations, each run on the gated tree and restored** ([`r5/mutations.txt`](r5/mutations.txt)):

| Mutation | Tests that turn red |
| --- | --- |
| The switch back off | `districtStamping` (2), `districtRequestDistrict` (2), `districtSignInClaims` (1), `signInUnderClaimRequired` (1), `studentSignInDistrict` (1), `districtClaimsBackfill` (1), `districtInactiveRefusal` (2), `sharedSettingsStep3` (2), `studentDistrictFromClass` (1), `switchLedger` (1) |
| A caller with no label is not refused | `districtStamping` (1), `districtRequestDistrict` (4), `districtFeatureGate` (1), `sharedSettingsStep3` (2), `callerWithoutDistrictWritesNothing` (1), `studentSignInIdNotOnRoster` (4) |
| A record naming no district is not refused | `districtStamping` (1), `districtRequestDistrict` (5), `districtSignInClaims` (2), `signInUnderClaimRequired` (6), `districtClaimsBackfill` (1), `districtInactiveRefusal` (2), `studentDistrictFromClass` (1), `callerWithoutDistrictWritesNothing` (3), `districtWrappedAccounts` (1), `districtWrappedGrading` (1) |
| The same, in the emulators (`test:callable-boundaries:emulator`) | `claimRequiredStaffRecord`: 2 of its 6 cases (the staff record naming no district; the root administrator). `claimRequiredAdministrators`: 1 of its 2 cases (R5 on) |
| The proof's rule records nothing | `districtWrappedAccounts` (1), `districtWrappedGrading` (1), `districtWrappedTestCycle` (1) |
| A labelled caller's difference is let through | `districtWrappedAccounts` (1) |

**NOT RUN:**

- 34 of the 35 emulator suites on the delivered tree (they ran on the gated tree; the two differ in the two files named above).
- The platform and tools tests and the 34 other emulator suites on the base alone. Only `test:challenge-finish` was run there.
- The path-admin functions manifest (its packages are not installed here).
- The CI tools job's other steps and the browser journeys (Playwright).
- Any command of the operator's steps. Nothing was run against a Firebase project.

### The operator's steps for R5. Nobody has run these.

Every command is quoted from `main` `e281c2f33` with its file and line. Three readiness lines are not on `main`; the first-release lane's re-cut adds them, and they are quoted from a checkout of the R5 commit and marked so. `<project-id>` and `<id>` are typed by the operator.

**Before the release: what must read READY.** From a checkout of the R5 commit:

```
node scripts/district-readiness.mjs --district <id> --project <project-id> --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true --expect claimRequired=true
```

(`scripts/district-readiness.mjs:5` for the command, `:9` for `--expect`, repeatable; "Exit code 0 only when no line is NOT READY", `:16`; it writes nothing, `:19`.)

These lines must read READY, and the command must exit 0:

- **Line 1, the district's record** (`scripts/lib/districtReadiness.mjs:8`, printed at `:241`): "the record exists, is valid and is active".
- **Line 3, backfill completeness** (`scripts/lib/districtReadiness.mjs:10`), for every collection. This is a hard precondition, not a formality. The ones that lock a person out if left behind: `teacherDirectory` and every other staff record, the root administrator's included (a teacher or administrator whose staff record names no district is refused at sign-in, and the sign-in does not stamp it: measured, `r5-measurement/`); `classes` and `classJoinCodes` (a student's district is their class's); and `grades`. One collection is expected to hold records with no district and is counted apart, never against readiness: `authThrottle`, a wrong guess at an ID on no roster (in a checkout of the R5 commit, `scripts/lib/districtReadiness.mjs:343-349`).
- **Line 6, accounts, staff and students** (`scripts/lib/districtReadiness.mjs:21`), judged because of `--expect issueDistrictClaim=true`: every sign-in account carries the district's label. Without the `--expect` this line is only NOTED and proves nothing.
- **Line 12, grades in no class** (`scripts/lib/districtReadiness.mjs:46`).
- **Line 13, first links: classes and class codes** (`scripts/lib/districtReadiness.mjs:51`, printed at `:404`): "every class and class code (classes, classJoinCodes) carries a district".
- **Line 19, roster rows not naming their class's teacher.** Not on `main`; R2's line (R5 checkout: `scripts/lib/districtReadiness.mjs:56`, printed at `:513`).
- **Line 21, `claimRequired` only with `requestDistrictFromAccount`.** Not on `main`; added by the first-release lane on this lane's finding (R5 checkout: `scripts/lib/districtReadiness.mjs:547-558`). It reads NOT READY for the pair "claimRequired on, requestDistrictFromAccount off", which refuses every PIN sign-in. That pair is never released.
- **The three judged switch lines** the `--expect`s add (`scripts/lib/districtReadiness.mjs:59`).

**The root administrator. The switch does not go on while the readiness line "the root administrator's staff record exists and carries this district" reads NOT READY.** That line is the first-release lane's (its line 23), cited here by its wording; it is not on `main` and not in this patch's base, so the report must be run from a checkout that has it. Two states lock the root administrator out after R5, and the line reads NOT READY for both:

1. their staff record exists and names no district;
2. they have no staff record at all.

In either, the sign-in is refused even with a labelled account (measured, "Administrators" above). Their own sign-in writes the record, with no district; the backfill stamps it.

**A check by hand, which no readiness line can make.** The operator reads the deployed value of the functions' environment variable `INITIAL_TEACHER_EMAILS` (`functions/lib/auth.js:153-158` reads it) and confirms that each address in it has a staff record (`teacherDirectory/<address>`) carrying the district. If one has not, the switch does not go on: that teacher would be refused at sign-in.

If any line is NOT READY, stop. Accounts are labelled by the claims tool, dry run first (`scripts/backfill-district-claims.mjs:7` dry run, `:11` the write); it labels an account only from a record that already carries the district, so line 3 comes before line 6.

**The release.**

```
node scripts/release-firebase.mjs            # the plan; deploys nothing
node scripts/release-firebase.mjs --execute  # the release, in AGENTS order, Hosting last
```

(`AGENTS.md:246-247`; the same commands at `scripts/release-firebase.mjs:14-15`.) The plan should name Cloud Functions only: R5 changes one file the functions load, nothing under `src/`, no rule and no index.

**The check afterwards.**

```
node scripts/release-firebase.mjs --whats-live
```

(`AGENTS.md:313`, `scripts/release-firebase.mjs:16`.) Then the readiness report again, the same command: every line above still READY. Then one real sign-in of each kind by a person who agrees to try it: a teacher with Google, **the root administrator first**, a student with a PIN, a student with Google. A refusal reads "This account is not assigned to a district."; if anyone sees it, take the way back first and look afterwards.

**The way back.** A release of the commit before R5 (`claimRequired: false`), by the same two release commands. A caller and a record with no district are the current district's again; R5 writes nothing, so there is nothing to undo in the data. **Order matters: R5 comes off BEFORE any release that turns R2's switches off.** With `requestDistrictFromAccount` off and `claimRequired` on, every PIN sign-in is refused and a scheduled job has no district to be asked for. Readiness line 21 reads NOT READY for that pair when asked with `--expect requestDistrictFromAccount=false`.

> **R6 and R7 below are NOT YET GATED on the final base.** Both are restacked there (each one commit's worth of change on the patch beneath it, ledger exit 0 against its parent) and wait for their own full gate, R6 first. The text below is carried from the earlier candidates and is re-proved, and its numbers replaced, when each is gated. One thing is already known to be out of date: R7 has a new hard precondition, readiness line 22 (question 4).

## R6: `scopeJobWalks` (the old base's record; superseded by "R6 on the claims tip")

### The guard

The R6 guard is already on `main` `e281c2f33` (`jobWalksReadiness`, `functions/shared/districtTenancy.mjs`; the readiness report's line 9), so it is not re-cut. It refuses the switch unless `stampNewWrites`, `issueDistrictClaim`, `requestDistrictFromAccount` and the browser's `BROWSER_CARRIES_DISTRICT` are on and every walked collection counts zero records without a district. It does not ask for `claimRequired`. `tests/platform/districtJobWalksSwitch.test.mjs` holds each of those, and the emulator test `tests/integration/districtJobs/districtJobs.test.mjs` holds it against the switches as shipped.

### What a person in the current district sees change

**Nothing**, once the readiness lines in the operator's steps read READY. Measured:

- Every case of every wrapped server function is run twice more over its own database with every record stamped: the walks not scoped, then scoped. Nothing differs in any case (answer, database, log, outside calls, sign-in accounts, requests, reads and writes). No file names an exception.
- In the emulators, over one district with every record stamped, every scheduled job's one pass changes exactly the records it changes with the walks not scoped, makes the same outside calls, and asks the same queries with its own district added.

**What it costs if a record has no district:** a walked record that names no district is found by no job. It is not finalized, archived or expired. That is what the guard and readiness lines 9 and 11 are for. Three emulator test files write such records themselves; they name the switch off, as the undo.

### Tests

- New: two more runs of every case in the wrapped-functions proof; "as shipped (R6)" cases in `districtJobWalksSwitch`, `districtStamping`, `jobWalkScope` and the emulator jobs test.

**Mutations, each run on the final tree and restored:**

| Mutation | Tests that turn red |
| --- | --- |
| The switch back off | `districtStamping` (1), `jobWalkScope` (1), `districtJobWalksSwitch` (1), `switchLedger` (1) |
| The proof's database is not stamped | `districtWrappedEntry` (1), `districtWrappedDiscipline` (1): a scoped job finds nothing |
| The scope is never applied | `jobWalkScope` (4). The wrapped proof stays green: it compares scoped with unscoped, so it cannot see this. The emulator jobs test asserts that a where on the district was really asked. |
| A walked collection dropped from the guard's list | `districtJobWalksSwitch` (4) |

### The operator's steps for R6. Nobody has run these.

Every command is quoted from `main` `e281c2f33` with its file and line. `<project-id>` and `<id>` are typed by the operator; this lane has run none of it against any Firebase project.

**Before the release: what must read READY.** From a checkout of the R6 commit, so the report judges R6's own switches:

```
node scripts/district-readiness.mjs --district <id> --project <project-id> --expect scopeJobWalks=true
```

(`scripts/district-readiness.mjs:5` for the command, `:9` for `--expect`; "Exit code 0 only when no line is NOT READY", `:16`. It writes nothing, `:19`.)

These lines must read READY, and the command must exit 0:

- **Line 3, backfill completeness** (`scripts/lib/districtReadiness.mjs:10`): every record carries its district. A scoped walk asks for its district's records by a where, so a walked record with no district is found by no job.
- **Line 9, the scheduled jobs** (`scripts/lib/districtReadiness.mjs:30`, printed at `:352`): "the switches' rule for the scheduled jobs holds". This is the R6 guard. It refuses the switch unless `stampNewWrites`, `issueDistrictClaim`, `requestDistrictFromAccount` and the browser's `BROWSER_CARRIES_DISTRICT` are on and every walked collection counts zero records without a district.
- **Line 10, records no pass walks** (`scripts/lib/districtReadiness.mjs:37`): no walked record is stamped with an unknown district or one in another letter case.
- **Line 11, records stamped in time** (`scripts/lib/districtReadiness.mjs:43`, printed at `:377`): "no record in a walked collection has gone without a known district past its job's period".
- **The judged switch line** that `--expect scopeJobWalks=true` adds (`scripts/lib/districtReadiness.mjs:59`): the checkout really has the switch on.

If any of these is NOT READY, stop. Do not release.

**The release.**

```
node scripts/release-firebase.mjs            # the plan; deploys nothing
node scripts/release-firebase.mjs --execute  # the release, in AGENTS order, Hosting last
```

(`AGENTS.md:246-247`; the same two commands at `scripts/release-firebase.mjs:14-15`.) The plan should name Cloud Functions only: R6 changes one file the functions load (`functions/shared/districtTenancy.mjs`) and nothing under `src/`, no rule and no index.

**The check afterwards.**

```
node scripts/release-firebase.mjs --whats-live
```

(`AGENTS.md:313`, `scripts/release-firebase.mjs:16`: which commit Hosting and the Functions run.) Then the readiness report again, the same command as above: lines 9 and 11 must still read READY. Line 11 is the one that moves after the release: it counts a walked record that has gone longer than its job's period without a district, which under R6 is a record no job will act on. Run it again after one school day.

**The way back.** A release of the commit before R6 (R6 reverted: `scopeJobWalks: false`), by the same two release commands. With the switch off every walk is the unscoped one again; R6 writes nothing that has to be undone (it changes which records a job reads, not what it writes). The release tool's own report lists its rollback steps (`AGENTS.md:294-297`).

## R7: `knownDistrictsFromRecords`

### What the switch does

1. Before each wrapped request the server reads the district records marked active, and keeps the answer one minute per server instance: one query, and for the current district's active record two more documents. A district whose record is active and valid is known. A district in the program's own list keeps the list's profile whatever its record says.
2. A scheduled job that is told no list runs once for every district whose record is active and valid. **If the current district has no such record, or the records cannot be read, the job's run fails and no pass runs.**

### What a person in the current district sees change

**Nothing**, once the current district's own record is active and valid (readiness line 1). Measured:

- Every case of every wrapped server function is run twice more, the district's record active: the districts from the list, then from the records. The answer, the database after, the outside calls, the sign-in accounts and the writes are the same in every case. The only difference allowed is the switch's own reading of the records before the request begins: at most three reads.
- The PIN sign-in, call by call: the same calls and answers as R5 shipped, after that reading.
- In the emulators, over one district with its record active, every scheduled job asks the records once, before its pass, and its one pass asks and changes exactly what it did as R6 shipped.

**What is different and is not seen by a person:**

- **Cost.** Each server instance reads the district records once a minute while it serves requests.
- **A call refused for who the caller is** (signed out, wrong role) used to touch nothing. On an instance that has not read the records in the last minute, that one query now comes before the refusal. It is the same whatever the request names, and the answer is the same refusal.
- **A scheduled job behind a feature switch that is off** asks the records before it checks its own switch. It then does nothing, as before.
- **With the database down**, a scheduled job fails at that first read with the same error as before, and logs "the list of districts could not be read; nothing was done". A callable or trigger is not stopped: the read fails, is logged as a warning, and the request goes on.
- **The demo-people tool** (`scripts/write-demo-people.mjs`) refused on this checkout's switches until now. With R5, R6 and R7 on it no longer refuses for a switch; its dry run still writes nothing.

**What it costs if the current district's record is missing:** every scheduled job fails, every run, with "No active, valid district record for <id>, of the program's own list; no district's pass was run." Requests are still served.

**What it turns on for another district:** a record written for another district is inert until this switch is on. With R7, an active, valid record for another district makes that district live: its sign-ins are accepted and every job runs a pass for it. Readiness line 2 must be read before the release.

### What `refuseInactiveDistrict` would add (not turned on; question 3)

With it on, a district whose record says it is not active (being set up, suspended, ended) is refused: at sign-in, before any label is set, and at every request, with "Your district cannot use MathMaster right now. Please contact your school." A district with no record, or a record that is not valid, is not refused by it. R7 lets a record switch a district on; this switch lets a record switch a district off. It is the only switch of the set that could lock out the current district by a change to one document.

### Tests

- New: two more runs of every case in the wrapped-functions proof with their rule; "as shipped (release R7)" cases in `districtKnownFromRecords`, `districtRequest`, `districtRequestDistrict`, `studentSignInDistrict`, `districtFeatureGate`, `districtInactiveRefusal`, `districtJobWalksSwitch`, `districtStamping`; in the emulators, "as shipped (R7)" in the jobs test and in `refusedBeforeReading`.
- Re-pinned by name: tests that run a job or a request with no district record stand the switch in as off (`tests/platform/helpers/districtsFromTheList.mjs`).

**Mutations, each run on the final tree and restored:**

| Mutation | Tests that turn red |
| --- | --- |
| The switch back off | `districtStamping` (1), `districtKnownFromRecords` (3), `districtRequest` (1), `districtRequestDistrict` (2), `districtJobWalksSwitch` (1), `jobWalkScope` (1), `switchLedger` (1), `studentSignInDistrict` (1), `sharedSettingsStep3` (1), `districtInactiveRefusal` (1), `districtFeatureGate` (1) |
| The wrapper never reads the records | `districtKnownFromRecords` (4), `studentSignInDistrict` (1), `sharedSettingsStep3` (1), `districtInactiveRefusal` (1) |
| A missing record does not fail the job | `districtRequest` (3), `districtRequestDistrict` (1) |
| A job keeps to the current district | `districtRequest` (5), `districtRequestDistrict` (1), `districtWrappedGrading` (1), `districtWrappedClassroom` (1) |
| The proof's rule records nothing | `districtWrappedGrading` (1), `districtWrappedClassroom` (1) |
| A record's profile replaces the list's | `districtKnownFromRecords` (1), `districtFeatureGate` (2) |

### The operator's steps for R7. Nobody has run these.

Every command is quoted from `main` `e281c2f33` with its file and line. `<project-id>` and `<id>` are typed by the operator; this lane has run none of it against any Firebase project.

**What the switch does on the day it goes on.** Two things, for the district that is live today:

1. Every scheduled job asks the database which districts are active before it runs. If the current district's own record is missing, or not marked active, or not valid, EVERY scheduled job fails, every run, until that is put right (`functions/lib/districtRequest.js`, `currentDistrictOnly`).
2. A second district's record, if one has been written, stops being inert. The record tool says so itself: "A record written from a file is INERT until DISTRICT_TENANCY.knownDistrictsFromRecords is on" (`scripts/write-district-record.mjs:25`). With R7 on, an active, valid record for another district means its sign-ins are accepted and every job runs a pass for it.

**Before the release: what must read READY.** From a checkout of the R7 commit:

```
node scripts/district-readiness.mjs --district <id> --project <project-id> --expect knownDistrictsFromRecords=true
```

(`scripts/district-readiness.mjs:5`, `:9`; exit 0 only when no line is NOT READY, `:16`; it writes nothing, `:19`.)

- **Line 1, the district's record** (`scripts/lib/districtReadiness.mjs:8`, printed at `:241`): "the record exists, is valid and is active". This is the line that keeps the jobs running.
- **Line 2, other districts' records** (`scripts/lib/districtReadiness.mjs:9`, printed at `:244`): "no other district has a record". If it lists another record, stop and take it to the owner: R7 makes that district live.
- **Line 8, known to the server** (`scripts/lib/districtReadiness.mjs:24`, printed at `:335`): "a sign-in labelled with this district is accepted by the server (this checkout's code)".
- **Line 9, the scheduled jobs** (`scripts/lib/districtReadiness.mjs:30`, printed at `:352`). With this switch on, a district of the program's own list without an active, valid record makes it NOT READY: "every scheduled job's run would fail" (`:33-36`).
- **Line 22, assignments in no class** (`scripts/lib/districtReadiness.mjs:92`, judged at `:703` on the R7 commit): READY only when none is in no class, or every one of them carries its district AND the rules' flag reads enforced. With R7 on, any other is refused by every trigger on it: its stale per-student fields are not absorbed into private storage, it is never stamped, its answer-key shadow is not written, and a release of one whose classes were all removed queues no Classroom passback. **Nothing but this line stops the release:** the release guard covers `claimRequired` only.
- **Lines 3, 10 and 11** as for R6.
- **The judged switch line** that `--expect knownDistrictsFromRecords=true` adds (`scripts/lib/districtReadiness.mjs:59`).

**The release, and the check afterwards.** The same commands as R5 and R6 (`AGENTS.md:246-247`, `:313`). The plan should name Cloud Functions only. Afterwards: the readiness report again; and the next run of any scheduled job in the Functions log. A failed run says "No active, valid district record for <id>, of the program's own list; no district's pass was run."; if that appears, take the way back first.

**The way back.** A release of the commit before R7 (`knownDistrictsFromRecords: false`): the server knows a district only from the program's own list again, reads no record, and every job runs for the current district alone. R7 writes nothing.

## Questions

**For the owner**

3. **Should a district's record be able to switch that district off (`refuseInactiveDistrict`)?** Today nothing reads a district's status to refuse anyone. With this switch, marking a district's record "suspended" or "ended" locks out every teacher and student of that district at their next request. That is the tool for ending a district's use. It is also a way to lock out the current district by mistake, with one edit to one document. **Recommendation:** not now. Leave it off through R7. Turn it on in its own release, after R7 has run for a while, in the same release that checks the current district's record reads active, and only when there is a second district that might need to be ended.

4. **ANSWERED (the owner's choice (C), Q93), and built.** The question was what should happen to an assignment in no class before R7. The answer is on `main` in `functions/lib/districtRequest.js` (`assignmentAnchorsDistrict`): with `knownDistrictsFromRecords` on, such an assignment runs as its own district when it carries one and the rules' flag reads enforced; otherwise every trigger on it is refused. Readiness line 22 judges exactly that, and is in the operator's list above. Nothing is left open here.

## PARKED: SIGN-IN-NO-DISTRICT-WORDS (not gated, not delivered)

Parked by the lead on 2026-12-22 (17:22 UTC): it lands after the district stack is on `main`, and is re-cut on the stack's tip then, with its re-pins counted then. Kept here so the cut is not lost.

- **What it is:** the owner's yes to Q175. The three sign-in callables (`studentSignIn`, `resolveSignedInRole`, `linkGoogleAccount`) answer a "no district" refusal with the owner's words as the message; same code, no field added; nothing under `src/` changes (zero first-load bytes); every other refusal keeps today's sentence.
- **Base:** `main` `53cb8403cfd7ce4bce24fed963dc8fe363257fb7`. **Patch:** `slice-patches/parked-sign-in-no-district-words/SIGN-IN-NO-DISTRICT-WORDS.patch`, sha256 `dcbbf63a4719a030a09259c3fcb806b69f84adff34fd24d96aecb1734e0eb005`. **Tree:** `431200a7878f48ea962d3f696d16f14b4cd08180`. 11 files.
- **Run:** its own test file 13/13; the unit files that name the sentence or a sign-in callable (31 files) green; ledger against `main` exit 0; 15 mutations red (`mutations.txt`, one more withdrawn).
- **NOT RUN:** the full gate; any emulator suite (the two-district rehearsal holds the sentence on sign-in refusals at about 5 lines and is not yet re-pinned, so it is expected red as cut); the browser check on each sign-in screen and with an old bundle against the new server; the rebuild by `git am`.
- **Known:** it does not apply cleanly on the stack (4 files conflict). The withdrawn browser-side cuts measured +122 and +85 first-load bytes (`first-load-bytes-of-the-withdrawn-browser-cuts.txt`: main, A, B).


## Question repair (four patches on `main` `c87620a6588f`)

Base: `main` `c87620a6588f` (the same tree as `6a770f227557`). Rebuild, in order: `git am --committer-date-is-author-date slice-patches/question-repair/question-repair-N.patch`. The owner's yes: Q387, Q448, Q415, Q439, Q550. Audit nine: TAKE on all four.

| # | Patch | Commit on that base | Tree | sha256 of the patch |
|---|---|---|---|---|
| 1 | `question-repair-1.patch` | `f4641add26e3fa75ab6939313100031a11ade38b` | `f09e2a1e28aafbb4c76d82abd370b11a2b001264` | `83de5d214332f0e123f895a671ef85c3a663bea93a5b26346464249b434294e1` |
| 2 | `question-repair-2.patch` | `0a728b6b4cc81e8e03b1d4a273a463e48e20beb5` | `1f97f665fa94d2bda5ff3b70013b871777764736` | `31a93247e0b658eda2e460d4aaeebb991453546dfa23dd5d1673c14f8d20c3dc` |
| 3 | `question-repair-3.patch` | `394a14bd2283851bed6b9cc98a49def130496313` | `c570de1c4c6735c4fb7865e6e0d955cdcd2d7416` | `4c044e2fce9d78bd6a86d65b955dc341ab6d05c3d920607197a39fb868ee5629` |
| 4 | `question-repair-4.patch` | `fd7fdac53e1af390e68deef4f16f7682d636a2c0` | `29415b99c132d464908f25e173f494727cab16b9` | `1a0702b4e248ae483dff866ade43cb1f44f53eac0aeb17c1ab91bd8b1dd8eee6` |

What it is: one server step, `repairCollapsedQuestions`, repairs a question from its original for a teacher of the lesson; the Assignments list says under the lesson who repaired a question, when and for how many students. No switch. Release order: functions first, then the website. Note: `docs/plans/switch-ledger/notes/question-repair-on-the-server.md`.

Checked on the end tree `29415b99c132`:

- Both builds exit 0. Functions manifest: the base's 283 plus `repairCollapsedQuestions`, nothing else differs.
- First load, measured exactly on the base and on the end tree: signIn 134.2 KB gzip in 19 files, studentHome 650.8 KB in 189 files, teacherHome 765.1 KB in 232 files on both; within baseline. The file lists are the same; one file differs only in the fingerprints of the names it imports (7,888 bytes on both).
- Switch ledger from the base over the four in one step: exit 0. (The fourth alone against its parent exits 1: its records are made over the whole set.)
- The 9 changed `tests/platform` files: 66 tests, 0 fail. `test:rules`: 489, 0 fail. Student deletion suite: 78, 0 fail. Callable isolation suite: 5, 0 fail. `tests/integration/repairCollapsedQuestions.test.mjs`: 17 of 17. The repair's browser journey: P1 to P6.
- CI job `polish-screens`, its 58 steps run by hand on the end tree: 58 exit 0.
- On the earlier base `bbd2fce5a9fd` the same four ended a full gate clean: 25,549 tests, 0 fail, 4 skipped; lint 750, the base's; emulator suites 38 of 38, 1,870 tests, 0 fail.

Not run: the full platform suite and the 38 emulator suites on this base (only the files the set changes, as asked); lint on this base by me (audit nine ran lint, build and first load on it: 0); anything against a real project; the operator's way back outside the emulator.


## An operator's run names one district (one patch on the end of the sets, `2e15628c9e26`)

Base: `2e15628c9e26` (tree `e78a1941175c`), the end of the fifteen patches above on `e0cec7684b19`. Rebuild: `git am --committer-date-is-author-date slice-patches/operator-runs-name-one-district/1-ONE-DISTRICT.patch`. It is for the time before a second district's record is made, not for now. No switch is turned on by it and no rules file is touched. Audit four: TAKE.

| Patch | Commit on that base | Tree | sha256 of the patch |
|---|---|---|---|
| `1-ONE-DISTRICT.patch` | `fced87a0ae8440deaeb9a82d68af6c2460824aba` | `a96dbf1146bdca5b11eeec3cd7e9b35dc40c304e` | `f0000eba5b880549f78ca90b4a972b033f61e0b933de79b8769bb6306f6dbe09` |

### What it does

Three operator tools take `--district <id>`: the upward regrade (`scripts/apply-upward-regrade.mjs`), the integrity note migration (`scripts/migrate-integrity-override-notes.mjs`) and the student identity repair (`scripts/student-identity-repair.mjs`). One shared file, `scripts/lib/operatorRunDistrict.mjs`, settles the run's district before a student's record is read. There are two rules, on purpose:

- Whose a row naming no district is follows the server's own rule: the one known district's while the program's list and the records marked active (valid or not) come to one district, and nobody's after.
- Whether a pass over the whole project may run is stricter. A run that names no district is as it is today only while one district is known and no other district has a record of any status (still being set up, active, suspended, ended). After that it is refused with exit code 2 before any student's record is read.

In a named run:

- The district must be one that is known (the program's list, or a record marked active); the id is checked for shape first. A district whose record is still being set up, suspended or ended cannot be named.
- A row of another district is left as it is and counted. A row naming no district, once a second district is known, is left and counted apart. Each tool prints both counts.
- The check is made again inside each write's transaction, so a row that moved after the plan was made is not written.
- The identity repair reads no Google profile of a student on another district's roster. Its six collections are still read whole, projected, and another district's rows are dropped in memory. A directory link with no roster row at all is kept, and its profile is read as before.
- The identity repair's way back reads the entry of the run it undoes. Where that entry carries the same district it takes back every row that run stamped, a row naming none included, unless the row now names another district. Where the entry carries another district it is refused. It counts the stamped rows it leaves, apart (of another district, naming none), in the prompt, the summary, the report and its entry. The printed `Undo:` line carries `--district`.
- The run's audit entry and its report carry the district.

Note: `docs/plans/switch-ledger/notes/operator-runs-name-one-district.md`. The runbook has a new section: `docs/handoffs/STUDENT_IDENTITY_REPAIR_RUNBOOK.md`, "One district at a time".

### What a person in the current district sees change

Nothing. No file under `src/` or `functions/` changes. The one difference in today's operator run with no district named is a few more reads, of the district records, before the run starts.

### Proved

On commit `fced87a0ae84`:

- Lint exit 0. Switch ledger from `e0cec7684b19`: exit 0.
- `test:platform`: 25,055 tests, 25,052 pass, 0 fail, 3 skipped.
- `tests/platform/operatorRunDistrict.test.mjs` 9 of 9 and `tests/platform/upwardRegrade.test.mjs` 11 of 11.
- `npm run test:identity-repair:emulator`: 6 of 6. It now holds `tests/integration/studentIdentity/operatorToolsAsProcesses.test.mjs`, which runs each of the three tools as a process on the emulator: no district named with the other district's record at `setup`, `suspended` and `ended` (exit 2, no row and no entry written), a named run of each tool, and the way back after a second district becomes active.
- `tests/integration/integrityNoteMigration.test.mjs` on the emulator: 3 of 3. No package script or workflow runs this file; it is run by hand with the command in its header.

The patch changes only files under `scripts/`, `tests/` and `docs/`. On the earlier cut of this patch, `c90ab058a8c1` (the same base, the same files apart from one new test file): build 830 files, every sha256 the same as the base's; first-load check exit 0; `build:firebase` exit 0; functions manifest 287, identical; `test:rules` 590, 0 fail; emulator suites 45 of 45.

Mutations, each turning a test red (31 of 31; five of them are also held by a second test, named in brackets):

1. The regrade plans another district's attempt.
2. The regrade's entry is written without the district.
3. The migration plans every row.
4. The migration's entry is written without the district.
5. The identity repair keeps every student.
6. The identity repair's entry is written without the district.
7. The identity repair's way back takes every stamped row.
8. No district named with two known is allowed.
9. A row naming no district is always the run's.
10. A district nobody knows is accepted.
11. A tool does not settle its district before the run.
12. The identity repair reads every Google profile.
13. The migration writes a row that moved district after the plan.
14. The identity repair writes a student who moved district after the plan.
15. No district named, with another district's record not active, is allowed (the rule's test, and each tool as a process).
16. A record marked active and not valid is not taken as known.
17. The regrade does not pass its district on to its run (as a process, and the source check).
18. The migration does not pass its district on to its run (as a process, and the source check).
19. The identity repair does not pass its district on to its run (as a process, and the source check).
20. The identity repair keeps another district's aliases.
21. The identity repair keeps another district's credentials.
22. The way back writes a row that moved district after its plan.
23. The way back's prompt counts every stamped row.
24. The way back leaves its own run's rows that name no district (as a process, and the rule's test).
25. Another district may undo a run.
26. The `Undo:` line leaves the district out.
27. The migration counts rows naming none with another district's.
28. The regrade counts rows naming none with another district's.
29. The identity repair counts rows naming none with another district's.
30. The way back does not say what it left.
31. The identity repair's summary does not print the students left out.

NOT RUN on `fced87a0ae84`: both builds, the first-load check, the functions manifest, `test:rules` and the 45 emulator suites other than the identity repair's (run on the earlier cut, above; no file they read differs). NOT RUN at all: the browser steps of the journeys workflow on this patch; the nightly-only steps; anything against a real project; any of the three tools outside the emulator; the regrade tool's `--apply` as a process (its dry run is; its apply is held with a stand-in database).

### The operator's steps. Nobody has run these.

The flag, as each tool's help prints it (`scripts/lib/operatorRunDistrict.mjs:27-29`):

```
  --district <id>   the district the run is for: only its students are planned and written, and the
                    run's audit entry carries it. Left out, the run is as before while one district
                    is known; once another district has a record it is required.
```

Each tool's own command lines stand as they are on the base; add `--district <id>` to them. Quoted from the patched files:

- Upward regrade, `scripts/apply-upward-regrade.mjs:6-7`:
  `node scripts/apply-upward-regrade.mjs --project <id> --from <report.json>...                        # DRY RUN (default)`
  `node scripts/apply-upward-regrade.mjs --project <id> --from <report.json>... --apply --actor <email>`
- Note migration, `scripts/migrate-integrity-override-notes.mjs:13-14`:
  `node scripts/migrate-integrity-override-notes.mjs --project <id>                         # DRY RUN (default)`
  `node scripts/migrate-integrity-override-notes.mjs --project <id> --execute --actor <email>`
- Identity repair, `scripts/student-identity-repair.mjs:16-18`:
  `node scripts/student-identity-repair.mjs --project <id>                 # audit (DRY RUN, the default)`
  `node scripts/student-identity-repair.mjs --project <id> --execute --actor <email>`
  `node scripts/student-identity-repair.mjs --project <id> --rollback <runId> --actor <email>`

Order for one district: give the rows that name no district their district first (the backfill), before the second district's record is made active. Then the dry run with `--district <id>`; read the report's `district` and the two counts of rows left; then the same line with `--execute --actor <email>` (`--apply --actor <email>` for the regrade). The way back of the identity repair takes the same `--district <id>` as the run it undoes; the tool prints that line after an execute.
