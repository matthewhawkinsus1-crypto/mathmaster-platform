# Lane solver-race-fixes: status

**Branch** `claude/lane-solver-race-fixes`, cut from main `0d98233056b03db7fdeea55a601d1b518bde6fb8`. Build lane for the integrator (`session_01L3q7PSFDwqr47go616HEWT`). Source of the work: the findings page `docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design.md` on `claude/lane-challenge-step-algebra-design` at `f26e45ffe`. Slices in order, one at a time: **A1 SOLVER-RACE-LATEX**, then C1 SOLVER-RACE-DONE-AT-ISOLATION, then B1 SOLVER-RACE-VARIETY. No pull request, merge or deploy; nothing touches production data.

## State at 18:45 UTC on 2026-12-20: idle; everything delivered, DEPTH audited TAKE

**Who leads this lane, from 12:28 UTC on 2026-12-20** ("The hand-over of 20 December 2026" in `docs/handoffs/two-leads.md`, branch `claude/district-platform-phase2`):
- **`session_01L3q7PSFDwqr47go616HEWT`, the lanes lead.** It rules on this lane's day-to-day questions, by message, and looks after #857 until it is merged. B1 recut 2 is a ready row on its board (`docs/handoffs/lanes-lead.md` on `claude/lanes-lead`), waiting for the owner's answer to Q74.
- **`session_01CM3eFmViZa1oFVoRnsQaUK`, the integrator.** It alone merges and opens pull requests, and it reads this branch.
- **Deliveries and questions** go to both the lanes lead (by message) and this file.

**The lead changed at 11:16 UTC on 2026-12-20.** The owner named `session_01CM3eFmViZa1oFVoRnsQaUK` the integrator (its "lead taken" section on `docs/handoffs/district-platform-lead.md`, branch `claude/district-platform-phase2`). That session reads this branch only; it cannot message this lane. The previous integrator, `session_01L3q7PSFDwqr47go616HEWT`, handed over at that time. For rulings, read the lead page's newest sections.

| Slice | Patch | Applies on | Tree on main `e281c2f33` | sha256 | Audit | Where it stands |
| --- | --- | --- | --- | --- | --- | --- |
| A1 SOLVER-RACE-LATEX | `slice-patches/SOLVER-RACE-LATEX.patch` (3 commits; branch `ec9502d7`, `df10a9f6`, `962615dd`) | main `0d9823305` or `e281c2f33` | `9775b88d67f69a2909af43796cc2117e78a03bd8` (on `0d9823305`: `ec3cc429b147e5dcc88c5927cc85de95d22524a2`) | `2a68fe71b3be903980b784687451a3f54f5df24d8205aa3ebe591a851f04f583` | TAKE | In pull request #857 with C1 |
| C1 SOLVER-RACE-DONE-AT-ISOLATION | `slice-patches/SOLVER-RACE-DONE-AT-ISOLATION.patch` (3 commits; branch `41f4ab03`, `33921b4b`, `0d414ee1`) | A1 | `ad8b9fb8be7470adfe66675cea5bd05e3af7821b` (on `0d9823305` + A1: `190d12d3e43c503554d711e61b80620842599fd7`) | `325afe17e8149dba37ae5f899bf0fa3c074ab89467d4b149139fbdd1ebdfa352` | TAKE | In pull request #857 with A1 |
| B1 SOLVER-RACE-VARIETY, recut 2 | `slice-patches/SOLVER-RACE-VARIETY.patch` (6 commits; branch `41fc02a7`, `ee1543ef`, recut `f064ea30`, `62f179a7`, recut 2 `cec94067`, `5dfb2e43`) | C1 | `242cd9d62f76be1715e5f4b804f619e9d4ef53d9` | `34a3952c108a5c8eb1770386285b672c672daa79259d16c508fbd942e4faefaa` | TAKE (recut 2) | Not in #857: adding it is asked of the owner as Q74, not answered |

- **Pull request #857:** A1 + C1, opened on the owner's yes. Branch `claude/pr-solver-race-fixes` at `86f89e6f3a021050155688610de6d3dde05cf744`, tree `ad8b9fb8be7470adfe66675cea5bd05e3af7821b` (the same as A1 + C1 on `e281c2f33` above). The state is "open".
- **B1 recut 2 checks.** The previous integrator's own checks passed: suite 21,601 tests with 0 failed, `test:challenge-finish` 665/665, `test:live-challenge-launch:emulator` 10/10. This lane's run on the same tree: suite 21,603 with 0 failed and 3 skipped; challenge-finish 665/665; launch 10/10; lint, both builds, first load and ledger all pass (`slice-patches/README.md`).
- **The audit's wording to carry with B1:** no other structure's generator changes, but a race's later rounds can change through the distinct-answer draw.
- **For the owner, from B1.**
  - **L7: thin bands.** The band-leaving fallback on main, with three options (notes, B1 section).
  - **Range of x.** Foundation divide's x now reaches ±81. The ±12 alternative, d in 2..6 with 24 equations, was measured but not built.
  - **A teaching message.** The split-refusal message (C1 notes, condition e) says what to reconsider but not why, and at 1366 × 768 the floating tool bar covers its start.

## 21 Dec 12:30 UTC: #857 MERGED; DEPTH and AV-LABEL recut on the new main, delivered

- **#857 merged at 12:30:44 UTC** with the merge commit this lane reproduced. main is `32db78572d2947bcaffb4c42465f97160b7b6a2f`, tree `02902076f2b46a46725c0f98a93ce3411aeca44f`.
- **The lanes lead's GO (12:32 UTC):** recut, in order, (1) SOLVER-RACE-DEPTH on that main, then (2) SOLVER-RACE-AV-LABEL stacked on it. Each gets a fresh patch, full gates, a row here and a message to the lead.
- **The recut (delivered; one message to the lead per cut).** The first attempt (heads `de18d087` and `5381b321`, sha256 `dbedfe1a…` and `36b48268…`) applied unchanged but failed DEPTH's ledger check against main, so it was replaced. Hunk-by-hunk detail and every gate count are in `slice-patches/README.md`, section "Recut on main 32db7857".

| Cut | Patch | Base | Head | Tree | sha256 | Against the old patch | Gates |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SOLVER-RACE-DEPTH | `slice-patches/SOLVER-RACE-DEPTH.patch`, 7 commits | main `32db78572d2947bcaffb4c42465f97160b7b6a2f` | `a57e399328cdbd7c781aa0830158d7a23ea66ef7` | `502a933d4081f15c858dcd24a526121c04ca64d3` | `e0eb310d2eaf609a5550d14f3a41732afd6e1ef46669d8101192931dc7229653` (was `36e750f4…9ca2`, tree `119a4b92`) | The six commits are unchanged, hunk for hunk. Added `a57e3993`: two ledger records regenerated (`+490,45` and `+547,3` became `+511,23` and `+548`, box d), plus a notes paragraph. No code changed | All pass. Suite 21,705 passed, 0 failed, 3 skipped; finish 665/665; launch 10/10; verify100 6/6; manifest and rooms identical |
| SOLVER-RACE-AV-LABEL | `slice-patches/SOLVER-RACE-AV-LABEL.patch`, 4 commits | DEPTH's head `a57e3993` | `eb79df33a62fbb5e5eabc64ee4e8b401aa68bcc1` | `957705d5d811da43758de6d0c2ca0fce41deb9ff` | `ce9a31b412f715040d474fb0e3209396b86b3da76f53339b5bf8aacf9fd02a50` (was `12e47e3d…9848`, tree `da4a210a`) | Unchanged, except that one notes hunk in commit 2 has new context (three-way, both sections kept) | All pass. Suite 21,710 passed, 0 failed, 3 skipped; finish 665/665; launch 10/10; exact first load 0 bytes and 0 files against DEPTH; manifest and rooms identical |

- **The plain `git am` check.** On a fresh worktree of `32db7857`, both patches apply with plain `git am`, and the trees are `502a933d` and `957705d5`.
- **Tree `2505b0b3`**, the stack tree from this morning's run on the merged tree, was the first attempt's tree, and its code matched. The delivered tree differs from it only by DEPTH's two ledger records and its notes paragraph.
- **The answer-history tests (#853 is on main).** Nothing failed: 0 failed in the platform suite and challenge-finish on both cuts.
- **After-filing variants (the lead, 14:39 UTC), delivered beside the current patches.** The base is main `32db7857` + LEDGER-FILING-32DB785 (tree `9dd043fc8df9`).
  - **DEPTH after-filing:** `slice-patches/SOLVER-RACE-DEPTH.after-filing.patch`, 7 commits. Head `05291301020adad12a88822528d34c0f6fe41827`, tree `cd03dd4a99d5a8eb3bd6eb4e52f5c2889587d5bd`, sha256 `c97e50eeea5766e6a7fba4d30ad4cd169cc29d2e2540a1c32b3902dd7349017a`. The two record files are added with only DEPTH's rows (7 + 10); everything outside them is byte-identical to the current DEPTH patch. Ledger 0, with 0 "ON THE BASE".
  - **AV-LABEL after-filing:** `slice-patches/SOLVER-RACE-AV-LABEL.after-filing.patch`. Head `a3a030a983b1d9834298ea48363afdfef6130b7f`, tree `3e669c1785f431f79f7eef389aa48440177903cd`, sha256 `c5621f14a7c47097752ef3bb8469236bfbe08fb259902312be7d881b57d59670`. It is the current patch byte for byte apart from the `From <id>` lines. Ledger 0; its only "ON THE BASE" notes are DEPTH's 17 rows.
  - Both: switchLedger tests 14/14 and lint 0. Detail is in `slice-patches/README.md`, "After-filing variants".
- **Audit (the lanes lead, 16:45 UTC):** TAKE on SOLVER-RACE-DEPTH and SOLVER-RACE-AV-LABEL on `32db7857`, and TAKE on both after-filing variants. The lead's own run on DEPTH's tree `502a933d` passed, so DEPTH is ready; AV-LABEL's platform suite was still running in the lead's run.
- **Main moved to `c451f27ec1bf1a0a81fcde3cc6d143cdc4362b54`** (#865 and #864, R5-PRE). Next to land is #868, the ledger filing: head `9899965b3f63e39105e57310b94f172ce4555433`, tree `616132513d75`, which contains that main.
  - **Trees on #868 (plain `git am` of the after-filing patches): confirmed.** DEPTH gives `0e3e4ffcc366ff05e8b2738e43cb7c88d39ceb30` (head `5c3fd364` here); AV-LABEL gives `f5634e60aa588aa82eeeff62b8a149c0f98bde13` (head `a074e5bb`). No recut is needed.
  - **What #864 and #865 change that Solver Race reaches.** `functions/lib/districtStamp.js`: `districtStampFor`'s default path now rethrows any error that is not a `DistrictTenancyError`. `liveChallengeFunctions.js` calls `districtStampFor` when it stamps rooms, rounds and answers, so the launch path reaches it. The other changes do not touch Live Challenge: `beforeSignIn` for `studentSignIn`, the guess counter, and `refuseUnissuedDistrict(onlyWhenClaimRequired)` in account, grading and test-cycle callables. The package locks are unchanged.
  - **Run on the #868 stack, all exit 0, on both heads (DEPTH / AV-LABEL):**
    - Solver Race files (`solverRace*.test.mjs`): 97/97 and 102/102;
    - 100-seed verify: 6/6 each;
    - launch emulator: 10/10 each;
    - lint: 0.
  - **Ledger `--base` parent on #868.** DEPTH against `9899965b` and AV-LABEL against `5c3fd364`: exit 0, all hunks box d (17 and 10), none gone, none unboxed. Each prints 20 "ON THE BASE" notes for #864's and #865's rows: accountsFunctions 7, districtStamp 8, gradingFunctions 2, testCycleFunctions 2, districtTenancy 1. All 20 are keys added between `32db7857` and `c451f27e`, with 0 from any other pull request. AV-LABEL also prints DEPTH's own 17 rows (solverRace 7, solverRaceSolutions 10).
- **21 Dec 22:08 UTC: SOLVER-RACE-DEPTH IS ON MAIN** as pull request #875, opened on the owner's yes (Q109), with checks 55 passed and 0 failed. It merged on the owner's yes (Q111). main is `d65260fb4b86cd62c34f55a128e2282b074ec09a`, tree `36e8cfa94363`.
- **SOLVER-RACE-AV-LABEL on that main.** The integrator has asked the owner to open it (Q115).
  - **Tree confirmed.** The after-filing patch (sha256 `c5621f14…9670`, plain `git am`) gives tree `bef20c070ceeb6b9f94b9f097720926502ada5ac`, the same as the integrator's and the lead's. Nothing to recut.
  - **Ledger against main:** exit 0; 10 hunks, all box d; none gone, none unboxed.
  - **The "ON THE BASE" notes (152)** are all rows of merged pull requests awaiting a filing, with none unattributed:

    | Pull request | Rows |
    | --- | --- |
    | #875 (DEPTH's own) | 17 |
    | #862 | 44 |
    | #866 | 56 |
    | #867 | 16 |
    | #864/#865 | 19 |

  - **Tests** (`functions/` re-installed with `npm ci`, because main changed its lock):
    - Solver Race files: 102/102;
    - 100-seed verify: 6/6;
    - launch emulator: 10/10.
- **State: idle.** The lead's thanks are noted.
- **Next.** The lead's audit and rebuild of each cut. The worktrees `wtd` and `wtr` stay in the scratchpad until then.

## 21 Dec: after the second release (main `f3156b0b3927`), #857 in conflict; this lane's read-only answer

**The lanes lead's ask, 10:30 UTC.** Eleven pull requests merged between 10:14 and 10:20 UTC. #857 (head `9c0d950c4ab4`) is not merged and is now in conflict with main. From now, verdicts and deliveries also go into this file (the integrator cannot message this lane). Do NOT recut DEPTH or AV-LABEL until #857 merges.

1. **The merge, reproduced: agree.** `9c0d950c` merged with `origin/main` `f3156b0b` (a merge commit, no rebase).
   - The one conflict: add/add in `docs/plans/switch-ledger/functions/shared/pathToolContracts.mjs.json`. Resolved as all four rows (#852's three and C1's `bff696838c8dda17`) in key order.
   - The tree is **`02902076f2b46a46725c0f98a93ce3411aeca44f`**, the same as the lead's.
   - `npm run ledger:switches` on it exits 0: 33 hunks in 7 files, all (d), none unexplained.

2. **Semantic clashes git would not flag: none found.** This checked #850, #854, #856 and #859, plus every file the other merges changed that Solver Race reaches.
   - **#850 (no shake).** `StepByStepAlgebraCore.jsx`, the equation round's step core: the board shakes only for a mistake, and `onSlip` is still called for every refusal. No prop, grading or wire text changes; A1's LaTeX wire (`equationLatexOrText`) is untouched. The relation core (`MultiRelationAlgebraCore.jsx`, C1's flags) is not in #850.
   - **#856 (special solutions).**
     - `stepAlgebraEquivalence.mjs` gains an exact constant-difference check (`constantDifferenceOf`) in `relationMatchesOriginal`, plus parenthesised exponents and real odd roots.
     - The SERVER grades a Solver Race answer with `gradeSolverRaceRelation` only (`pathToolContracts.mjs` `gradeStudentResponse`, when the question has a `solverGrader`), which #856 does not touch.
     - The SCREEN check (`gradeRelationWorkspace`, C1's done-at-isolation path) does call `relationMatchesOriginal`. The new branch acts only on a single relation whose two sides are polynomials differing by a constant. Every Solver Race "No solution" or "All real numbers" round is absolute-value, so `isPolynomialIn` refuses it and the path is as before. No linear Solver Race structure reduces to a constant.
     - `algebraRelationFoundation.mjs` `squareBase`: `b^{2}` read as `b^2`; no Solver Race structure squares.
   - **#854 (worked example lazy).** `QuestionEngine.jsx` prepares the worked example only when it is wanted, or when the question is locked. A Live Challenge round renders through QuestionEngine as "practice" and opens locked ("about to start"), so its example is prepared on arrival exactly as before. Nothing about grading or the payload changes. (Observation only: Live Challenge gets none of #854's saving at the round's start.)
   - **#859 (typed substitution).** A new module, `algebra/typedSubstitution.mjs`, that nothing imports.
   - **Also checked, from the other merges:**
     - `answerEquivalence.mjs` (b7edad65): only `sameValue` and an export line changed. `sameSimpleInequality` and `asNumber`, which `solverRaceEquivalence.mjs` imports, are byte-identical.
     - `pathToolContracts.mjs`: Q30e (Function Investigation typed analysis) only; `sanitizePublicQuestion`'s Solver Race pick (C1) is unchanged.
     - `stepAlgebraWorkspaceGrading.mjs`, `solverRace.mjs`, `solverRaceEquivalence.mjs` and `solverRaceSolutions.mjs`: not changed on main.
   - **Run, on the merged tree** (its own `npm ci` at the root and in `functions/`):
     - the Solver Race, done-at-isolation, relation and no-shake test files: 24 files, 181/181;
     - DEPTH, then AV-LABEL, applied locally with plain `git am` (no three-way), both clean: the Solver Race, relation and class memory files 200/200 (DEPTH's verification at 100 seeds); ledger exit 0;
     - nothing pushed or recut. For information only, the stack's tree there is `2505b0b3866d1c127e8c425571e1b5916df08ed1`.

3. **DEPTH and AV-LABEL wait for #857 to merge;** they will be recut then.

## Done
- A1, C1 and B1 (recut 2) are delivered as above. What ran, with counts: `slice-patches/README.md`. Why each box: `docs/plans/switch-ledger/notes/solver-race-fixes.md`.

## Next
- **SOLVER-RACE-DEPTH: a READY ROW** (the lanes lead, 20:00 UTC 2026-12-20). The lead's own checks passed on tree `119a4b922e38`:
  - lint, ledger, build, and first-load within baseline;
  - suite 21,607 passed, 0 failed;
  - launch emulator 10/10;
  - challenge-finish 664/665 on the first run, the one failure being `studentAnswerHistoryReduction`, the known chance failure on main that #853 fixes; 665/665 on its one re-run.

  It still needs the owner's yes through the integrator.
  - **Change of plan** (the integrator's lead page, 20:00 UTC, relayed by the lanes lead at 20:51): DEPTH is NOT pushed to #857, which keeps its head. DEPTH goes as its own pull request on main AFTER #857 is merged: the integrator rebuilds it then and asks the owner by number.
  - The patch does not change now. When #857 merges, the lead will ask this lane to confirm the patch applies unchanged on the new main and to give the tree. It should: its base is #857's head.
  - SOLVER-RACE-AV-LABEL stays stacked on DEPTH.
- **SOLVER-RACE-AV-LABEL: delivered** to the lanes lead's audit. Every gate passes on tree `da4a210a`, and the first load is byte for byte unchanged (row in `slice-patches/README.md`). Earlier note: (the lanes lead's go of 20:01 UTC, on DEPTH's head `4e20a6f3`; patch, not opened). Patch `slice-patches/SOLVER-RACE-AV-LABEL.patch`, 4 commits:
  - `b3047f29`, code and tests;
  - `2b040307`, ledger and notes;
  - `87cecf39`, the rework that makes the first load byte for byte: the class memory label table is back as it was, the card adds the course itself, and the picker uses an Algebra II heading with a line under it;
  - `27ec1dc6`, ledger and notes.

  sha256 `12e47e3d17f8e2367341e3f67e1f06f02c6e7746585e2e3623022c0c6f2e9848`, giving tree `da4a210ae491b212141c7fbb5a1068b0b2a134dc` on `4e20a6f3`. Gates passed; full row in `slice-patches/README.md`.
- **For the owner, from AV-LABEL: built neither, on the lanes lead's board.**
  - **(a) The stored course of an absolute-value question.** Every Solver Race catalogue entry carries `courseId: 'algebra1'` (`solverRace.mjs`, `q()`), the absolute-value ones included. That value goes into the room's question documents and the dealt question's payload. Changing it for the two absolute-value families would touch:
    - `solverRace.mjs` (`q()` takes the course from the family's TEKS, through `solverRaceCourse.mjs` or an equivalent server-side table, so the student shell would then reach the TEKS mapping);
    - every stored room question created afterwards;
    - any reader that filters or groups by a question's `courseId` (not surveyed);
    - the tests that pin catalogue fields.

    Rooms already created keep `algebra1`.
  - **(b) Mixed gives an Algebra I class 40% Algebra II rounds.** `solverRaceFamilyPlan` gives the five families equal, contiguous shares, so the last 4 of 10 rounds (8 of 20) are absolute-value. The picker now says so. Two options:
    1. **A new focus, "Mixed: Algebra I only"** (for example `mixedAlgebra1`): the three Algebra I families in the same contiguous order. It touches:
       - `SOLVER_RACE_FOCUS` and `canonicalSolverRaceFocus` (a new allowed stored value of `solverRaceFocus`);
       - `solverRaceFamilyPlan` and `planSolverRace` (the server's plan);
       - the class memory's settings and label (`liveChallengeClassMemory.mjs`, `setupFromMemory`);
       - the replay path (`challengeReplayModel.js`);
       - the projector's focus label, the picker, and the dry run;
       - the tests that list the focuses.

       Old rooms and memories are unaffected; a browser older than the server would show the new value as "mixed" (`canonicalSolverRaceFocus`). This is the lane's recommendation: it asks nothing of a class that does not choose it.
    2. **Make "Mixed" mean the Algebra I families when the class's course is Algebra I.** It touches:
       - `planSolverRace` and the create path, which would need the room's `courseId`;
       - the dry run;
       - the hint.

       It changes what an existing choice deals without the teacher asking, and the same memory or replay would deal differently by class, so the lane does not recommend it.
- **SOLVER-RACE-DEPTH: audit TAKE, nothing owed** (the lanes lead, 18:44 UTC 2026-12-20, on sha256 `36e750f4…9ca2`, tree `119a4b922e38` on #857's head). Do not touch the patch. The lead is running its own checks on the tree; then it becomes a ready row, and goes onto #857 only on the owner's yes through the integrator. Two rulings, no code:
  1. The literal 20-round ramp now deals the sequence it asks for (`FFFFFFFFDDDDAAAAAACC`), not the borrowed one the base dealt. That is what the ruling meant: it is Q63's fix.
  2. Every literal 20-round ramp ends with `fraction_group` at rounds 19 and 20, the only Challenge literal structure, with a different equation each time. That is within the B1 rule as written ("while the band has another") and matches what the base already does for absolute-value inequality and mixed at 20 rounds, so no change.
- **SOLVER-RACE-DEPTH audit delta: delivered** to the lanes lead's audit. The audit's ruling was TAKE WITH ONE CHANGE: a focused ramp keeps the level order it had on 9c0d950c.
  - **New commits:** `0b8fc835` (`rampSequence`, with the pin test) and `624eb2df` (ledger and notes).
  - **Patch:** 6 commits, sha256 `36e750f4370b3504ef1f2061ab67617b50fba22868e7da264321ed9007d09ca2`.
  - **Tree on `9c0d950c`:** `119a4b922e3830cdec962cc6916c3f09b82ddf95`.
  - **Gates on that tree:** suite 21,609 tests with 0 failed and 3 skipped; challenge-finish 665/665; launch 10/10; lint, build, first-load, ledger and the Firebase build all pass.
  - **Ramp rows:** in the README's DEPTH audit-delta section.
  - **Caution:** do not bisect into `743a501f`.
  - Not pushed to #857.
- (Superseded by the delta above.) **SOLVER-RACE-DEPTH: delivered** to the lanes lead's audit. It is not pushed to #857 without the owner's yes through the integrator.
  - **Patch:** `slice-patches/SOLVER-RACE-DEPTH.patch`, 4 commits on the branch: `de664417` (code and tests), `743a501f` (lint, which left the test unparseable), `72f09fb7` (the repair), `47e1b514` (ledger and notes).
  - **Applies on:** #857's head `9c0d950c4ab49e98e983332ec319d1ab2000d934`, giving tree `3fa2d4a4189a9fbbc0c2e44cde3ddb526fc6fef2`.
  - **sha256:** `acb586af7911b3ab463ae1e8584117aed123a98824ea7c352d54165f38f49abd`.
  - **Scope:** literal numbered forms at every level, and linear inequality Challenge `distributed_flip`. The absolute-value Challenge additions are left out: the repository's TEKS mapping places them in Algebra II (A2.6E, A2.6F).
  - **Borrowing:** literal races 100% → 0% at every level and at 10 and 20 rounds. Linear inequality Challenge at 20 rounds 3.8% → 0%. Mixed Developing and Advanced at 20 rounds 100% → 0%. Absolute-value Challenge and mixed Challenge are unchanged at 100%: one equation a race, by the TEKS ruling.
  - **Verification:** 14,700 questions, 0 problems.
  - **Gates on the tree:** suite 21,608 with 0 failed; challenge-finish 665/665; launch 10/10; lint, build, first load and ledger all pass.
  - **In full:** `slice-patches/README.md` and the notes.

## Out of scope, recorded (the integrator's ruling of 20 Dec)
- **toTex runs digits together.** The equation workspace's LaTeX writes a product of three bare numbers by juxtaposition, so `2 * 3 * 4` is drawn `24\left(3\right)` and `5 * 1 * 4` as `54\left(1\right)` (`algebraAstEngine.mjs`, the traditional-multiplication rewrite). No board reached by moves carries it: every balanced move brackets its operand (`(3) * (4)` is drawn `\left(3\right)\left(4\right)`), and the 13,248-board differential, the engine's own roads included, met none. A typed simplification might. Not in scope.

## How to resume
- `npm ci` at the root AND in `functions/` (the suite needs `functions/node_modules`).
- A1's proofs: `node --test tests/platform/solverRaceLatexArithmeticCounts.test.mjs tests/platform/solverRace.test.mjs`; the differential procedure is in `docs/plans/switch-ledger/notes/solver-race-fixes.md`.
- A later slice's patch is `git format-patch` of its own commits only (not the lane's status or slice-patches commits), applied with `git am` on A1's head.

## Polish notes

The owner's standing instruction, relayed by the lanes lead at 15:12 UTC on 22 Dec: raise only, fix nothing. These rows come from what this lane had already seen; no new pass was made.

- **Where they were seen.** Rows 1 to 7 come from this lane's 20 Dec screenshots of a no-solution absolute-value round at 1366 × 768, on the test page `tests/browser/liveChallengeAutoSubmit.html` (real workspace, issued payload), not in a signed-in class. They have not been looked at again on main `d542afea7b2f`; only the wording in rows 2 and 6 was confirmed there, in the source.
- **Rows 8 to 10** come from the planner, measured over many seeds before SOLVER-RACE-DEPTH and still described in its notes. They were not watched in a live class.

| # | Screen, and how to reach it | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- | --- |
| 1 | Student, absolute-value round, laptop 1366 × 768: Other operations, Reverse absolute value, Two branches (OR), type both sides, Check split | The refusal message opens under the floating Undo / Scratchpad / Calculator bar. Only "That sp…" and "…before" show until the student scrolls | The one message that matters is hidden, so the press looks as if it did nothing | Students on small laptops |
| 2 | The same refusal, on `\|x + 5\| = -8/3` | "That split is not equivalent to the original absolute-value relation. Reconsider the bound and relation symbols before choosing your next step." | It never says why (an absolute value cannot be negative), and the wording is a developer's, not a teacher's. Every absolute-value lesson shares it | Students in any absolute-value question |
| 3 | Student, any move in the same workspace | The workspace changes width between moves: about 845 px, then 925, then 1,085, then 630 at the end. The buttons move sideways each time. The test page's own container may play a part | Controls that shift under the pointer feel unstable, in a timed race above all | Students on a laptop or desktop |
| 4 | Student, the row above the board | "Open Work View" sits about 10 px higher than Simplify, Other operations and Start over | A plain misalignment in the most used row | Every student in the relation workspace |
| 5 | Student, after subtracting 3 and dividing by 3 in `3\|x + 5\| + 3 = -5` | The right side is drawn as `(-(5) - (3))/3` | Brackets no textbook or teacher would write; harder to read at speed | Students who do not press Simplify |
| 6 | Student, after each correct move, and in the split box | "Balanced operation applied exactly where you placed it. Nothing was simplified automatically."; "Cancellation complete. Only the pair you chose was removed; the rest of the expression was left intact."; "The platform will not create the positive/negative pair for you." | Long notes about how the software behaves, in large type, repeated every move | Every student in the relation workspace |
| 7 | Student, the moment a round is right | Three confirmations at once: a large tilted "CORRECT" stamp across the buttons and text, "No-solution conclusion accepted." beneath it, and a "Correct" bar | The stamp makes the words under it hard to read, and the three compete | Students finishing a round |
| 8 | Teacher, Live Challenge setup: Solver Race, an absolute-value focus, Challenge | One Challenge question, then Advanced ones for the rest of the race. A Mixed Challenge race does the same in its absolute-value rounds. This lane saw nothing on the setup screen that says so | The race does not deliver the level chosen, and the teacher is not told | Teachers choosing Challenge, and their classes |
| 9 | Student, a 20-round Foundation absolute-value race | About 18% of rounds repeat an equation already dealt, sometimes several in a row | Repeats look like a fault; repeated equations were the owner's original report | Classes running long absolute-value races |
| 10 | Teacher, Live Challenge setup: "Mixed Solver Race" for an Algebra I class | The last 4 of 10 rounds (8 of 20) are Algebra II. A small grey line under the picker says so, but no choice keeps a mixed race to Algebra I | A default that ends on content the class has not been taught | Algebra I teachers and students |
