# Plane Space: the patches

## Cut for the joined tree (23 December, evening): a straight line, no merge step

Pull request 954 is to be joined with main once pull requests 925, 926 and 958 are on it (joined tree `29a1c4f6fc05d3c5e0627e929a9b9e672d97c8a7`, rebuilt here from the teacher view lane's and the tool-sample lane's own recipes). On that tree only patch 1 needed cutting again, in its ledger records only: two records that main now also writes (`src/dev/MathToolsLab.jsx.json`, which pull request 926 adds, and `functions/shared/submissionIngestion.mjs.json`). The base's entries are kept byte for byte (43 entries in the shared records, none lost). Patches 2 to 8 are the same files as before. No source line and no test changed: the lines added and removed outside the ledger are the same, patch 1 alone and all seven together, as on the cut before.

Apply with `git am`, in order, straight onto the joined tree. This replaces the section below: the merge step is no longer needed.

| Patch | sha256 of the file | Tree after |
|---|---|---|
| 1 (cut again, records only) | `cbe333241a8a8a6b42067ff93199746cfb1d4d9f389ef01597cd3e26b4f1d516` | `07b8baead841b30fdfefbd9cdb3424193a1ff013` |
| 2 | `f6e876cf80ad…` unchanged | `a52373cc8e32c4de4b4a2caf63c9c9c2c220a6f7` |
| 3 | `14ee94e7a328…` unchanged | `0b3e30ac515a6220088c6156f8176bb30aaa2f05` |
| 4 | `72b11d6a8943…` unchanged | `f8de2d928ac42b72430f8a816e44b5b18c24f4d7` |
| 5 | `15597f51272e…` unchanged | `91c7e49db2605f470e7459f2bd50e2cbe75a7f4c` |
| 6 | `c75a56d51eda…` unchanged | `17b763f3f7f9016254574236efe71d154840c3ba` |
| 7, after the content fixes lane's lesson patch `968f4b89…` | `0b78e0074698…` unchanged | `a8a1423eb3c7cad2af9a3aaacba2ec41ecf1840c` |
| 8 | `169034dd8a62…` unchanged | `5d9404240ce76b70d8eebe056b36a1cb419fe98e` |

Checked on these trees: the ledger check passes patch to patch, and for the whole branch against the joined tree it exits 0 after patch 8; its test passes 14 of 14.

Run on the final tree `5d9404240ce7` (the joined tree, the eight and the lesson patch), the first full run on the joined tree by anyone: lint 0; tests/tools 2,103 of 2,103; the switch-off build 797 files with no line different from the joined tree's own build; first load within baseline, off (sign-in 133.9 KB in 19 files, student Home 690.8 in 193, teacher Home 802.9 in 233) and on (133.9 in 19, 691.4 in 194, 803.5 in 234); the firebase build 0; all 281 functions' definitions identical; the writing and theme checks pass; the emulator 26 of 26; the five browser checks pass at 1366 by 768, by keyboard alone and by mouse alone. The full platform suite: 22,728 tests, 22,725 pass, **1 fail**, 2 skipped. The one failure is not this lane's: `tests/platform/administrationPlainWords.test.mjs` (from pull request 954) fails on the joined tree with none of these patches applied and passes on pull request 954 alone. It finds a heading in `src/SignInAccess.jsx` by its exact text, and main has since changed that line; the sentence it guards is still there. It is the tool-sample lane's to mend in the join; this lane did not touch it. Patches 1 to 7 were not run one by one on these trees. The earlier patch 1 file (`e184ca11…`) is superseded and does not apply here.

Later the same evening the tool-sample lane mended that test in the join: the joined tree is now `5484d6cba793` (join patch sha256 `cddf6727bb34…`), and it differs from `29a1c4f6fc05` in that one test file only. The eight files apply unchanged, in the same straight line; only the trees move: `d075ea743f08`, `841585573a47`, `fd015b9360cb`, `d6dd43d44482`, `160d551efe9a`, `79532824f937`, `6b6efb095dbc` after patch 7, and `171b781f996ba4fe4c2fdda287135ac40078361c` after patch 8. On that final tree the mended test passes, the ledger check for the whole branch exits 0 and its test passes 14 of 14. Every gate was then run again on that final tree, clean: lint 0; tests/tools 2,103 of 2,103; the switch-off build 797 files with no line different from the joined tree's own build; first load within baseline off and on, at the same sizes as above; the firebase build 0; all 281 functions' definitions identical; the writing and theme checks pass; the full platform suite 22,728 tests, 22,726 pass, 0 fail, 2 skipped; the emulator 26 of 26. The browser checks were not run again there; they passed on the tree before, which differs in that one test file.

Later again, pull request 954 gained one tests-only commit (head `d7198e8d83ab`); its join is now tree `6d49b3ce52b6`, differing from `5484d6cba793` in `tests/browser/accessibilityTeacherScreens.mjs` and `tests/platform/accessibilityCertificationContract.test.mjs` only. The eight files apply unchanged in the same straight line: `952262701ddc`, `3a96f9835dd4`, `9c6948459e36`, `f80fe9b03c42`, `975501b18bd5`, `6e35ca55f105`, `64879640a1db` after patch 7, and `008d7cd78ab230971f0d1f9ad83eef4afbbc6947` after patch 8. On that final tree the changed platform test and the ledger test pass (40 of 40 together) and the ledger check for the whole branch exits 0. No full run there, by the integrator's word: only those two test files differ from the tree of the clean run.

And once more (24 December, early): pull request 954's head is `19680aa779e2` and its join is tree `015254d46c12`, differing from `6d49b3ce52b6` in two browser test files only (`tests/browser/teacherWorkflow/dol2ReviewHonorsJourneys.mjs`, `honorsCcmrJourneys.mjs`). The eight files apply unchanged in the same straight line: `2beed44cd211`, `a2159a820d4b`, `19d09b049901`, `bffe0adedac2`, `743813c09c0e`, `e938a51763d5`, `f1317e802a4c` after patch 7, and `c87711c04f119abe91f2013b3c0365498332ffe5` after patch 8. The ledger check for the whole branch exits 0 and its test passes 14 of 14. No full run there.

## How the seven land: one pull request (23 December, latest)

The integrator's decision: all seven go in ONE pull request, with the content fixes lane's lesson patch in its place before patch 7, and one more patch at the end, `PLANE-SPACE-8-LEDGER.patch`. The seven files and their sha256s are unchanged; the switch stays off.

Why an eighth patch: each patch's switch-ledger records are keyed against the patch before it, so the seven pass the ledger check landed one at a time. In one branch the check reads the whole branch against main, and from patch 2 on it exits 1 (106 recorded hunks gone, 9 with no box). Patch 8 is records only: 9 files under `docs/plans/switch-ledger`, 11 lines in and 106 out, no source line and no test. With it the check for the whole branch exits 0; without it, 1. The screen audit rebuilt it and confirmed both.

The order that keeps every file as audited (patch 1 does not apply by `git am` on main once pull request 954 is merged in: a later change on main to one ledger record clashes with a middle commit inside patch 1, though the end state merges with no clash):

| Step | Tree after |
|---|---|
| Start at pull request 954, head `96ae078d0775` | `f2eb32d13037` |
| `git am` patch 1 | `241bcf61c5da` |
| `git am` patch 2 | `764c4942736b` |
| `git am` patch 3 | `a065c126a55f` |
| `git am` patch 4 | `ac4ede76527f` |
| `git am` patch 5 | `0e78c0dfd69d` |
| `git am` patch 6 | `cfd7f60252e9` |
| The content fixes lane's `SYSTEMS-3X3-LESSON.patch` (sha256 `968f4b89…`), then `git am` patch 7 | `6f5400011a15` |
| Merge main `6cfea1a5890e` in (no clash) | `160415587fb9ca83697ab54ef4924494a5c01a90` |
| `git am` patch 8, sha256 `169034dd8a623a8a219b294928dbfa0fdebdfe03fc802f322d9a813d531add0c` | `d37c94959a57572508f41d71bbbc80b286b3b712` |

Where each patch's gates were last run. The base moved four times in the day, so the runs are on two bases; the patch files are the same on both.

| Patch | Gated on | Tree gated | tests/tools | Full platform suite | Emulator |
|---|---|---|---|---|---|
| 1 | main `0d0883f236ff` with pull request 946 and the tool-sample patches (tree `0ef74fe77a54`; without pull request 936) | `090a5dc81d06` | 2,062 pass | 22,398 tests, 22,396 pass, 0 fail, 2 skipped | not part of this patch |
| 2 | the same | `6ac72992d226` | 2,083 pass | 22,398 tests, 22,396 pass, 0 fail, 2 skipped | not part of this patch |
| 3 | the same | `b85bc88cd289` | 2,091 pass | 22,398 tests, 22,396 pass, 0 fail, 2 skipped | not part of this patch |
| 4 | pull request 954 at `84647eb8e541` (tree `e4f8b7afb528`) | `82aa855720ce` | 2,091 pass | 22,403 tests, 22,401 pass, 0 fail, 2 skipped | not part of this patch |
| 5 | the same | `dd4060a919b6` | 2,099 pass | 22,423 tests, 22,421 pass, 0 fail, 2 skipped | not part of this patch |
| 6 | the same | `82e5ffc07c24` | 2,103 pass | 22,426 tests, 22,424 pass, 0 fail, 2 skipped | 26 of 26 |
| 7 | the same, with the lesson patch before it | `1da47e609053` | 2,103 pass | 22,437 tests, 22,435 pass, 0 fail, 2 skipped | 26 of 26 |

On every one of those runs: lint 0; the switch-off build 787 files with no line different from the base's build; first load within baseline with the switch off and on; the firebase build 0; all 280 functions' definitions identical to the base's; the writing and theme checks pass.

Not run on pull request 954 at `96ae078d0775`, nor on the final tree `d37c94959a57`: the build, the full suite, the browser checks. What was run there: the seven apply unchanged, they share no file with the 137 files that head changed, the ledger check and its test (14 of 14), and the merge with main. The browser checks at 1366 by 768 were last run on the trees of the earlier base (20 of 20). Patch 8 changes ledger records only, which no build reads.

Lane `claude/lane-build-plane-space`. Seven patches, each made with `git format-patch` and meant to be applied in this order with `git am`, the first onto main at `0d0883f236ff09ea0276b275b392b8e7cb9c8619` with pull request 946 (head `4b07fd7176`) merged in and then the tool-sample patches 2, 6, 10, 11, 12, 13b, 14 and 15 applied in that order (tree `0ef74fe77a54`). Nothing here is merged or deployed. The switch `PLANE_SPACE` ships off in every one of them.

This folder and the lane's handoff page are not inside any patch. "Tree after" is `git rev-parse 'HEAD^{tree}'` after applying the patches so far, in order, in a fresh worktree of the base.

**Cut again on 23 December for main as it then was** (the integrator's word, after 80 commits landed). The branch itself still starts from the older main `32a5b9bb41f4` and is not rebased; the patch files are what apply to the new one. Every patch was assembled in a scratch worktree of the new main from this branch's commits. Patches 2 to 7 are in delivery order, not branch order, because later fixes (two of them asked for by the grading auditor) were committed on the branch after other work, and history on the branch is never rewritten. They were put together in a scratch worktree by replaying the branch's own commits. Patch 7 is cut on the content fixes lane's lesson: apply that lane's patch with `git apply` after patch 6, then `git am` patch 7. Its "tree after" includes that lane's patch. The branch's tip holds the same code as the seven patches, without that lane's patch.

| Patch | Applies onto | Made from (commits on the branch) | Tree after | sha256 of the file | Commits in the file | Full platform suite on that tree |
|---|---|---|---|---|---|---|
| `PLANE-SPACE-1-SWITCH.patch` | main `0d0883f236ff` with pull request 946 (`4b07fd7176`) merged in and then the tool-sample patches 2, 6, 10, 11, 12, 13b, 14, 15; tree `0ef74fe77a54` | `32a5b9bb4..44bf2ffac` picked onto the new main (two clashes, both sides kept), then the blank rule from patch 6's commit and the ledger records keyed again | `090a5dc81d065dae9801ecaecbe44bb38e69de67` | `e184ca11b56d4b2c0ece7f1de79df4ab0990c93e535545a816de414121744f7c` | 5 | 22398 tests, 22396 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-2-BUILD.patch` | `PLANE-SPACE-1-SWITCH` | `44bf2ffac..c23c7e352`, `b3a9f836c`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `6ac72992d226a18004082a1f475552e787cccce9` | `f6e876cf80ad7fd0da4fd259426d7637f842def56f3e911c5da2809c9a992f9f` | 6 | 22398 tests, 22396 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-3-TURN.patch` | `PLANE-SPACE-2-BUILD` | `c23c7e352..e16b6aee6`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `b85bc88cd2891bb9cac37cce7330ae4349d2e9a8` | `14ee94e7a3288699f9a50c885dc47c6b328e6db821ffd0f50d796ff2e3651514` | 3 | 22398 tests, 22396 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-4-FIT.patch` | `PLANE-SPACE-3-TURN` | `e16b6aee6..eee58c04d` | `d91bf3b052e45b74fb386600d6bcb992151622fd` | `72b11d6a89430abcf19c432f29005b77eb37bf6e1e6c5edcc0174e5f9e653f41` | 4 | not run yet |
| `PLANE-SPACE-5-TEACHER.patch` | `PLANE-SPACE-4-FIT` | `eee58c04d..daba40ced`, `316eb9972`, `8b26c224a`, `9d4cad229`, `69c957ee5`, `a25920f15`, `10c4cbccd`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `e8639b37bd71e6c21d7e33d188b3d06fd245ee1d` | `15597f51272e103f10c9fad76d73f29b9ba0b8fda0f58f5528ff93884ca2bd8b` | 11 | not run yet |
| `PLANE-SPACE-6-SERVER.patch` | `PLANE-SPACE-5-TEACHER` | `62513438b..73d75c1fd` | `b6a2484874a03c0fc2c189f01b3bb24f1a7ff246` | `c75a56d51eda21272b92d2e6fe292ab2992f34988aac9453a5c4a32482b0f56c` | 4 | not run yet |
| `PLANE-SPACE-7-LESSON.patch` | `PLANE-SPACE-6-SERVER`, then the content fixes lane's `SYSTEMS-3X3-LESSON.patch` (sha256 `968f4b89dca55ff7c1371e2fb6d2e2e3de7e9bd57d43cc376578953981a27d70`) | the lesson's changes between `daba40ced` and `b973e444f`, as one commit | `6d5cac571cc332bb017275edd9db7acb012b46ba` | `0b78e0074698a7239212e155fa076048266f453146354b3246484dc840dddb63` | 1 | not run yet |

What each one is:

- **PLANE-SPACE-1-SWITCH**: The switch (off) and the tool's registration in every registry, each behind the switch.
- **PLANE-SPACE-2-BUILD**: "Build it": the student tilts and slides three planes; the browser sends twelve whole numbers; the server works out how the planes meet in exact whole-number arithmetic and marks it.
- **PLANE-SPACE-3-TURN**: "Turn the planes": the browser sends the list of moves; the server replays them on its own copy of the system, refuses a move that is not legal, and checks the last form.
- **PLANE-SPACE-4-FIT**: Fits 1366 by 768 with the app's own bars; the contrast themes and forced colours; reduced motion; sound (off unless turned on); the browser check that holds all of it.
- **PLANE-SPACE-5-TEACHER**: Teacher side: a lesson question's `planeSpace` block is compiled to the tool; Pre-Flight blocks an item that cannot be given; the teacher's preview says how it is marked; View Student Work shows the equations built and every move.
- **PLANE-SPACE-6-SERVER**: The real grading function on the Firestore emulator, switch on and switch off; and what a blank answer is, on the tool's declaration, in the shape the blank-submit rule reads.
- **PLANE-SPACE-7-LESSON**: Last. Content only: the Algebra II lesson "3×3 Systems: Planes & Elimination". Two plane questions carry a `planeSpace` block. Cut on the content fixes lane's lesson, which is still with its auditors; if that changes, this is cut again.

To check a file: `sha256sum slice-patches/<name>.patch`. To check the trees: in a fresh worktree of the base, `git am` the files in order and read `git rev-parse 'HEAD^{tree}'` after each.

The gates each patch passed, with exact counts, what was not checked, and the polish notes are in `docs/handoffs/lanes/build-plane-space.md`.

## Patches 9 and 10 (30 December), on the launch line

Cut on `origin/claude/lane-after-release-set` at `4be36a3b6949fde5d3e85ef23196ca739345da8b`, one commit each. The switch stays off.

| Patch | Applies onto | Tree after | sha256 of the file | Full platform suite on that tree |
|---|---|---|---|---|
| `PLANE-SPACE-9-STUDENT-WORK.patch` | launch tip `4be36a3b6949` | `2c8b61c475ac90375d64161d0d938d2bc64b0cd7` | `086d56e75eda18d18c181f800ca6d09e45662482fc1bf58ce3112d0059814018` | 25570 tests, 25567 pass, 1 fail (fails on the base too), 2 skipped |
| `PLANE-SPACE-10-WORDS.patch` | `PLANE-SPACE-9-STUDENT-WORK` | `ce2bb4427a03af13bb908ae1e381c90a9939fbb4` | `0cdc663c734e69b39d0ebb97ef38d3764c6167218b2da7ef720a803daf4047f1` | the same counts |

- **PLANE-SPACE-9-STUDENT-WORK** (the owner's yes, Q722): the Gradebook's View Student Work shows the planes and moves a student built, above the scratchpad.
- **PLANE-SPACE-10-WORDS** (Q226): the picture in words says where each plane sits, and not how the planes meet. The graded-check flag is not flipped; that is a later patch, after the screen audit.
- **PLANE-SPACE-11-STUDENT-WORK-OWED** (owed to the grading audit of patch 9): applies after patch 10; tree after `493d82bfd38b5ee54aeb64af1e50dec28828cefa`; sha256 `ae5999a7e881f8ba7187438b17b1927eff14ad3b382889a430ef831c1e8c3547`; full platform suite 25574 tests, 25571 pass, 1 fail (fails on the base too), 2 skipped. The dialog says when the planes could not be opened, and a platform test draws the real dialog.
- **PLANE-SPACE-12-PICTURE-IN-PIECES** (the integrator, after the screen audit of patch 10): applies after patch 11; tree after `8ce44637a2cea0c8032c6b106b7b1b354717197c`; sha256 `f20fa5e393754b57c0436184e7ff129e8abb0bbcc83bd509128b0cb3d9b9d6ed`; full platform suite 25577 tests, 25574 pass, 1 fail (fails on the base too), 2 skipped. The picture's name is one sentence and its words are a list stepped through. Not listened to yet.
- **PLANE-SPACE-13-STATUS-BOX-HEARD** (from listening with a screen reader, and the screen audit of patch 12): applies after patch 12; tree after `580ca5ac3a5bd66591bec6db06819460c4883825`; sha256 `31e41bfe8c20a70126ad52ee3b11705288ce6171c5b9b6f41aecbe60b21b7f40`; full platform suite 25578 tests, 25575 pass, 1 fail (fails on the base too), 2 skipped. The status box is one paragraph a screen reader says whole.
- **PLANE-SPACE-14-HEADING-SPACE** (from the second listening): applies after patch 13; tree after `e8ebe1899281d0d958a6c9e15135b091f1e9637c`; sha256 `fa242274ec3e21247b41dc4188fd24582f97a9ebf51f36e88d3515abc8841e66`; full platform suite 25578 tests, 25575 pass, 1 fail (fails on the base too), 2 skipped. The space after the status heading sits outside the bold, so a screen reader says it.
- **PLANE-SPACE-15-OUTSIDE-THE-BOX** (the owner, Q767): applies after patch 14; tree after `8da08b012705df0c2bb5af9b37668ff661eff0f6`; sha256 `68c7330bc96680a04e2c2da77340dc5304519bc5ac459d999cae571740f3e714`; full platform suite 25578 tests, 25575 pass, 1 fail (fails on the base too), 2 skipped. "Outside the box" is a sentence of its own.
- **PLANE-SPACE-16-FIT-FOR-ONE-TRY** (the flip; the owner, Q766; lands with or after 9 to 15): applies after patch 15; tree after `591b7b1381364d6745d70465e8ca9887394c3407`; sha256 `5478c9b90b99256c01d13d4a0cb65ab3612801d68e59433bfad7b2502d2c3fc8`. full platform suite 25579 tests, 25576 pass, 1 fail (fails on the base too), 2 skipped. Exit Ticket and Quiz pass Pre-Flight; a Test stays refused. `PLANE_SPACE` stays off.
- **PLANE-SPACE-17-SCREEN-CHECK-IN-CI** (owed before `PLANE_SPACE` goes on; not placed until the owner's yes, Q775): applies after patch 16; tree after `0928548c53f4bf8561f18994646663ff73124205`; sha256 `a6770c36e24344243447b97b90c29d7c2b70ea111a55fc446c736077ce709f66`. Job `polish-screens-2` runs `planeSpaceScreen.mjs` against the app with the switch on.
