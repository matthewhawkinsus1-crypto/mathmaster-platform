# Solver Race fixes: slices (lane `claude/lane-solver-race-fixes`)

Source: the findings page `docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design.md` on `claude/lane-challenge-step-algebra-design` at `f26e45ffe`. Each patch is `git format-patch --stdout` of its slice; apply with `git am`, A1 on main `0d98233056b03db7fdeea55a601d1b518bde6fb8` alone, each later slice on top of the one before. Why each box: `docs/plans/switch-ledger/notes/solver-race-fixes.md` (in the patch). Each goes to an audit session, then to the owner, before any pull request.

| Slice | Patch | On | Head | Tree | Commits | sha256 |
| --- | --- | --- | --- | --- | --- | --- |
| A1 SOLVER-RACE-LATEX | `SOLVER-RACE-LATEX.patch` | main `0d98233056b03db7fdeea55a601d1b518bde6fb8` | `962615ddf0786ba767a844c032f79d4e498fb64f` | `ec3cc429b147e5dcc88c5927cc85de95d22524a2` | 3 | `2a68fe71b3be903980b784687451a3f54f5df24d8205aa3ebe591a851f04f583` |
| C1 SOLVER-RACE-DONE-AT-ISOLATION | `SOLVER-RACE-DONE-AT-ISOLATION.patch` | A1 (tree `ec3cc429b`) | branch commits `41f4ab03`, `33921b4b`, `0d414ee1` (`git am` writes new commit ids; the tree is the identity) | `190d12d3e43c503554d711e61b80620842599fd7` | 3 | `325afe17e8149dba37ae5f899bf0fa3c074ab89467d4b149139fbdd1ebdfa352` |
| B1 SOLVER-RACE-VARIETY (recut 2) | `SOLVER-RACE-VARIETY.patch` | C1 | branch commits `41fc02a7`, `ee1543ef`; recut `f064ea30`, `62f179a7`; recut 2 `cec94067`, `5dfb2e43` | `242cd9d62f76be1715e5f4b804f619e9d4ef53d9` (on main `e281c2f33`) | 6 | `34a3952c108a5c8eb1770386285b672c672daa79259d16c508fbd942e4faefaa` |
| DEPTH SOLVER-RACE-DEPTH (recut on main) | `SOLVER-RACE-DEPTH.patch` | main `32db78572d2947bcaffb4c42465f97160b7b6a2f` (#857 merged) | `a57e399328cdbd7c781aa0830158d7a23ea66ef7`; branch commits `43c68897`, `02331828` (leaves a test unparseable; do not bisect into it), `a045bbb3`, `4a0485fd`, `8ed06ea8`, `de18d087`, `a57e3993` | `502a933d4081f15c858dcd24a526121c04ca64d3` | 7 | `e0eb310d2eaf609a5550d14f3a41732afd6e1ef46669d8101192931dc7229653` |
| AV-LABEL SOLVER-RACE-AV-LABEL (recut, stacked) | `SOLVER-RACE-AV-LABEL.patch` | DEPTH's head `a57e399328cdbd7c781aa0830158d7a23ea66ef7` (tree `502a933d`) | `eb79df33a62fbb5e5eabc64ee4e8b401aa68bcc1`; branch commits `38e4ca75`, `7db3cc99`, `e6e3fc40`, `eb79df33` | `957705d5d811da43758de6d0c2ca0fce41deb9ff` | 4 | `ce9a31b412f715040d474fb0e3209396b86b3da76f53339b5bf8aacf9fd02a50` |
| DEPTH after-filing (variant) | `SOLVER-RACE-DEPTH.after-filing.patch` | main `32db78572d29` + LEDGER-FILING-32DB785 (sha256 `9ca4671f…f592`; tree `9dd043fc8df9`) | `05291301020adad12a88822528d34c0f6fe41827` | `cd03dd4a99d5a8eb3bd6eb4e52f5c2889587d5bd` | 7 | `c97e50eeea5766e6a7fba4d30ad4cd169cc29d2e2540a1c32b3902dd7349017a` |
| AV-LABEL after-filing (variant) | `SOLVER-RACE-AV-LABEL.after-filing.patch` | DEPTH after-filing `05291301` | `a3a030a983b1d9834298ea48363afdfef6130b7f` | `3e669c1785f431f79f7eef389aa48440177903cd` | 4 | `c5621f14a7c47097752ef3bb8469236bfbe08fb259902312be7d881b57d59670` |

The recut of 21 Dec replaced DEPTH (was sha256 `36e750f4…9ca2`, tree `119a4b92` on #857's head `9c0d950c`) and AV-LABEL (was `12e47e3d…9848`, tree `da4a210a`). What changed: see "Recut on main 32db7857" below.

## A1 SOLVER-RACE-LATEX

**What changes.** `functions/shared/solverRaceEquivalence.mjs` only (grading; the integrator's written go-ahead): `gradeSolverRaceRelation` reads the submission with `latexToExpression` before folding its arithmetic, for every family but literal equations. A correct board the equation workspace sends as LaTeX with arithmetic left (`x = \frac{20-5}{3}`, `x = \frac{20}{3}-\frac{5}{3}`, `x = 3\left(4\right)`, `x = -\left(-5\right)`) is now credited, score 1, as the student's screen already said. The relation workspace sends plain text, which passes through unchanged. Box d, 3 hunks. No switch, no server function added or changed by name, 0 bytes in the first load, past results not rewritten.

**Files.** `functions/shared/solverRaceEquivalence.mjs` (+18 −1); `tests/platform/solverRaceLatexArithmeticCounts.test.mjs` (new, 16 tests: the lane's red proof renamed and widened); `tests/platform/helpers/solverRaceBoards.mjs` (new: the generated board set); `tests/platform/solverRace.test.mjs` (one source pin moved to the new expression); `scripts/solver-race-grade-differential.mjs` (new, read only); ledger record and notes.

**What ran on tree `ec3cc429b`** (the same tree as head `962615dd`):
- `npm run lint`: exit 0, no warning in a new file.
- `npm run build`: exit 0; `node scripts/check-first-load-budget.mjs`: within baseline; `npm run budget:exact -- --report` on main's grader file and on the patch: identical on every path and file (the grader's chunk is on no first-load path).
- `npm run build:firebase`: exit 0.
- `npm run ledger:switches`: exit 0, 3 hunks, all (d).
- `npm run test:platform`: 21,578 tests, 21,575 passed, 0 failed, 3 skipped (pre-existing: a commit not in this shallow clone; two emulator-only cases).
- `npm run test:challenge-finish`: 664 tests, 664 passed. `npm run test:live-challenge-launch:emulator`: 10 tests, 10 passed. Run one at a time, after the suite.
- `npm run fuzz:graders` and `npm run audit:grading-parity`, before and after: identical output apart from timing fields.
- The differential (procedure in the notes): 13,248 boards, 1,658 verdicts change, every one wrong -> right on a right board the screen calls correct (all linear equations); 0 problems; server and screen agree on every board after.
- The new test file on main's grader: 9 of 16 red. Mutations, each red: read removed (9); only `\left`/`\right` stripped (6); fold rounds to 3 figures (2); equation part sends plain text (wire pin); relation part sends LaTeX (wire pin); literal boards read too (`solverRace.test.mjs`).

## C1 SOLVER-RACE-DONE-AT-ISOLATION

**What changes.** A Solver Race round is finished when the variable is isolated and right: no graph, interval notation or candidate checks in Live Challenge. Every Solver Race question carries `representSolution: false` and `verifyCandidates: false` (`solverRace.mjs`). The step algebra public payload passes the two fields for a Solver Race question only (`pathToolContracts.mjs`). `candidateChecksAsked` in `inequalityRepresentationPolicy.mjs` is the one read of the new flag. `gradeRelationWorkspace`, the screen's check, reads it (the integrator's go-ahead of 20 Dec): with no candidate checks asked, the relation itself is the answer, so a no-solution round is finished by "No solution". `MultiRelationAlgebraCore` shows no candidate panel where none is asked. Box d, 9 hunks. This is a visible change in Live Challenge only: shown to the owner first. No switch, no server function added or changed by name, 0 first-load bytes. A room created before the release keeps its stored questions and plays as before.

**The integrator's conditions** (each answered in full in the notes, C1 section):
- (a) With the flag absent, everything is byte-identical. The differential compared 18,084 records: 10,608 Solver Race relation verdicts with the flags removed, 1,908 lesson verdicts, and 5,568 payloads of Path and lesson questions. 0 differ. With the flag read mutated it reports 2,736 differences. A test pins that only `solverRace.mjs` sets the flags or a `solverGrader`.
- (b) Shown in a real browser on the issued payload, desktop and iPhone 13. "Other operations" lists "No solution" and "All real numbers". The row is open at the start of an absolute-value round; after the first move it is one press away. On the phone both buttons are on screen and at least 32 px tall. Each conclusion is sent once, and the server credits it.
- (c) The screen's whole verdict equals the server's on every generated relation board. The split board (both candidates checked extraneous) was right on the screen of the base and is not now; its test is red on the base. Correction: that board is not reachable by moves, because the workspace refuses a negative-bound split.
- (d) Auto-submit never sends a board the server marks wrong, and sends every right one, no-solution and all-reals rounds included (tested on the real predicate).
- (e) A student who splits anyway sees the message "That split is not equivalent to the original absolute-value relation. Reconsider the bound and relation symbols before choosing your next step." There is no shake and nothing is sent. The message was unchanged from main.

**Files.**
- Product: `functions/shared/solverRace.mjs`, `functions/shared/pathToolContracts.mjs`, `functions/shared/toolMath/algebra-relations/inequalityRepresentationPolicy.mjs`, `functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs`, `src/MultiRelationAlgebraCore.jsx`.
- Tests: `tests/platform/solverRaceDoneAtIsolation.test.mjs` (new, 14 tests); `tests/platform/helpers/solverRaceBoards.mjs` (full screen verdicts, careful candidate checks, the split board).
- Browser: `tests/browser/liveChallengeAutoSubmit.mjs` and `liveChallengeAutoSubmitMain.jsx`. Rounds are now dealt from the issued payload, never a hand-set flag; 8 new journeys, a phone among them.
- `scripts/solver-race-done-at-isolation-differential.mjs` (new, read only); ledger records and notes.

**What ran on C1's tree** (branch head `0d414ee1`, the same product files as tree `190d12d3e`):

| Check | Result |
| --- | --- |
| `npm run lint` | exit 0 (one warning in the driver, `host` unused in the inequality journey, is on main too) |
| `npm run build` | exit 0 |
| First-load budget | within baseline; `npm run budget:exact -- --report` on C1's base and on C1 identical per file; no changed chunk is on a first-load path |
| `npm run build:firebase` | exit 0 |
| `npm run ledger:switches` | exit 0, 12 hunks on the branch, all (d) |
| `npm run test:platform` | 21,592 tests, 21,589 passed, 0 failed, 3 skipped (pre-existing) |
| `npm run test:challenge-finish` | 664/664, run one at a time after the suite |
| `npm run test:live-challenge-launch:emulator` | 10/10, run one at a time after the suite |
| Grader fuzz and grading parity | identical to A1's output apart from timings |
| Browser driver (vite on 5199) | C1's base: 10 findings in the inequality, two-step inequality and absolute-value journeys (not sent, stage on screen). C1: 0 findings over 18 journeys (12 desktop, 2 phone, and the 6 earlier ones among them) |

**Tests, red on the base and under mutation.**
- `solverRaceDoneAtIsolation.test.mjs` on C1's base: 11 of 14 red.
- Mutations, each red:
  - the grader ignores the flag: 4;
  - extraneous values allowed without checks: 3;
  - the allowlist passes the flags for every question: 1;
  - the catalogue without `verifyCandidates`: 6;
  - the component ignores the flag: 1.

## B1 SOLVER-RACE-VARIETY

**What changes.** Parts 1 and 3 of the findings page only, in `functions/shared/solverRace.mjs` (generator and planner, not scoring) and `functions/shared/solverRaceSolutions.mjs` (the worked solutions follow the dealt forms). 19 hunks, all box d. It is a visible change in what a race deals: shown to the owner first. No switch, no server function, 0 first-load bytes: neither module is in the client bundle.
- **Part 1.** A band the teacher chose is dealt in turn from a seeded start. Each round checks the actual round before and takes another structure of the same band. A mixed race skips the round before's structure. The planner never borrows from a neighbouring band (the owner's L7). The distinct-draw fallback re-draws same-band structures as often as the planned one, with the round before's structure last.
- **Part 3.**
  - `x/6 = 9/6` becomes `x/6 = 3/2` (the divisor shares a factor with x, lowest terms).
  - `(x-1)/5-1 = 3/5-1` becomes one number in lowest terms.
  - `|(x-c)/k| = r/k` is written in lowest terms.
  - `1*x`, `1*|x+9|` and `1*(x+5)` are written `x`, `|x+9|`, `(x+5)`.
  - The worked solutions start from the dealt equation.
- **Kept.** One equation per round for the whole room; the no-solution items reachable; a live room plays its stored rounds (emulator test through the real callables).

**Measured with the lane's probes** (full table in the notes, B1 section). One family, one band, 20 rounds, same structure as the round before:

| Family | Band | Before | After |
| --- | --- | --- | --- |
| linear equation | Developing | 89% (runs up to 10) | 0% |
| linear inequality | Advanced | 95% | 0% |
| absolute-value equation | Developing | 90% | 0% |
| absolute-value equation | Challenge | 95% (runs up to 19) | 0% |
| absolute-value equation | Foundation | 94% (runs up to 12) | 18% (runs up to 5) |
| absolute-value inequality | Foundation | 94% (runs up to 12) | 18% (runs up to 5) |

- **Mixed races**, 20 rounds:

  | Band | Before | After |
  | --- | --- | --- |
  | Foundation | 46% | 0% |
  | Developing | 31% | 0% |
  | Advanced | 47% | 8% |
  | Challenge | 44% | 16% |
  | Ramp | 34% | 3% |
- **Still repeating**, for want of another usable structure in the band:
  - a single-structure band: linear inequality Challenge (100%), absolute-value inequality Challenge (84%);
  - absolute-value inequality Advanced (92%; longest run 10 → 19), because all_real can be dealt once a race and its band has one other structure;
  - |x| = r and |x| < r make 8 equations each (the Foundation repeats above).
- **Distinct equations per 200 draws:** unchanged within ±1 everywhere, except:
  - linear Foundation 178.5 → 169.3 (the divide structure now makes 76 equations, before 176);
  - absolute-value equation Challenge 173.5 → 186.6;
  - absolute-value ramp about 8 fewer.
- **Found, pre-existing (for L7).** The existing distinct-draw fallback already leaves a chosen band: a Challenge absolute-value equation race on main is 1 Challenge round and 9 Advanced rounds. That is unchanged, except that the Advanced rounds now alternate.

**What ran on B1's tree** (branch head `ee1543ef`, the same product files as tree `4c07a3f0e`):

| Check | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run build` | exit 0 |
| First-load budget | within baseline |
| `npm run build:firebase` | exit 0 |
| `npm run ledger:switches` | exit 0: 31 hunks on the branch, all d |
| `npm run test:platform` | 21,599 tests, 21,596 passed, 0 failed, 3 skipped (pre-existing) |
| `npm run test:challenge-finish` | first run 664/665: `studentAnswerHistoryReduction.test.mjs` "with a clock" counted 2 records reduced, not 1. That is the chance failure of #843 the lead's page names: it counts every record in the shared emulator, and `studentAnswerHistoryCapture.test.mjs` writes beside it; Live Challenge writes no answer history. Re-run: 665/665, the new stored-plan test included. |
| `npm run test:live-challenge-launch:emulator` | 10/10 |
| Grader fuzz and grading parity | identical to C1's output apart from timings |

**Tests, red on the base and under mutation.**
- `tests/platform/solverRaceVariety.test.mjs`: 7 tests, 4 red on C1's base. Mutations, each red:
  - the old blocks instead of the rotation;
  - the mixed race may repeat the round before's structure;
  - `1*` written out;
  - the divide right side `x/d`;
  - the solution's old start.
- `tests/integration/solverRaceStoredPlan.test.mjs`: red when a round is re-dealt instead of read from the stored plan.
- `solverRace.test.mjs`: one shape pin accepts the bare `x` and gained the nonzero-term check its message promised (`b = 0` is red now; the old regex let `0*x` through).

## The stack on main e281c2f33 (after the B1 recut)

Apply on main `e281c2f33c483529aae51ee86dcca6b5aaa9e33f` with `git am`, in order. The patches are unchanged for A1 and C1; main's changes touch none of their files.

| After | Head (git am, this run) | Tree |
| --- | --- | --- |
| A1 | `5473d8dc0474` | `9775b88d67f69a2909af43796cc2117e78a03bd8` |
| C1 | `4104521f0bd1` | `ad8b9fb8be7470adfe66675cea5bd05e3af7821b` |
| B1 (recut 2) | `c45799d7c2a5` | `242cd9d62f76be1715e5f4b804f619e9d4ef53d9` |

**The recut** (the audit reads these two commits only: `f064ea30` code and tests, `62f179a7` ledger and notes):
- **Openers.** No race opens on a "No solution" or "All real numbers" item while its band has another structure (was 50% of Advanced absolute-value inequality races); it still comes later, once.
- **Foundation divide.** It is dealt with a whole-number right side, a divisor of x: 42 distinct equations, against 76 in the first cut and 176 on main, all of which gave the answer away. Foundation races stay 10/10 and 20/20 distinct, with 0 exact repeats over 1,000 races. Distinct equations per 200 draws, linear Foundation: 178.5 on main, 169.3 in the first cut, 163.6 now.
- **Lowest terms.** Every fraction in a worked solution's steps is in lowest terms.
- **Written down.** The band-leaving fallback on main, with the audit's numbers and three options for the owner (notes, end of the B1 section).
- **Tests.** Three new tests; mutations, each red: the opener allowed; divide back to fractions; the unreduced step back.

**What ran on tree `cd5a2a23d`** (a worktree of main `e281c2f33` with the three patches applied by `git am`, with its own `npm ci` at the root and in `functions/`):

| Check | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run build` | exit 0 |
| First-load budget | within baseline |
| `npm run build:firebase` | exit 0 |
| `npm run ledger:switches` | exit 0 |
| `npm run test:platform` | 21,603 tests, 21,600 passed, 0 failed, 3 skipped (pre-existing) |
| `npm run test:challenge-finish` | 665/665 |
| `npm run test:live-challenge-launch:emulator` | 10/10 |

## B1 recut 2 (the audit reads `cec94067` and `5dfb2e43` only)

Foundation divide draws its divisor and quotient: d in 2..9, k in ±2..9, x = d·k, and the right side is k. The first recut dealt `x/d = ±1` in 60% of rounds; now ±1 is never dealt.
- **Distinct equations:** 128 (first recut 42).
- **Inside a race:** Foundation linear races are 10/10 and 20/20 distinct, with 0 exact repeats over 1,000 races; mixed Foundation is 20/20. No round leaves Foundation.
- **The range of x.** |x| now reaches 81. No document states a Foundation cap; ±2..12 is only the generator's shared draw. Keeping within ±12 would take d in 2..6: 24 equations, never ±1, races still distinct (measured, not built).
- **Proof.** The part-3 test pins "never ±1"; the first recut's draw put back turns it red.

**What ran on tree `242cd9d62`** (a worktree of main `e281c2f33`, `git am` of the three patches, its own `npm ci` at the root and in `functions/`):

| Check | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run build` | exit 0 |
| First-load budget | within baseline |
| `npm run ledger:switches` | exit 0 |
| `npm run test:platform` | 21,603 tests, 21,600 passed, 0 failed, 3 skipped (pre-existing) |
| `npm run build:firebase` | exit 0 |
| `npm run test:challenge-finish` | 665/665 |
| `npm run test:live-challenge-launch:emulator` | 10/10 |

## Recut on main 32db7857 (21 Dec, after #857 merged)

**SOLVER-RACE-DEPTH: one commit added; the six old commits apply unchanged.** On main `32db7857`, all six old commits apply with plain `git am`, with the same diff and message, hunk for hunk. The switch-ledger check then failed: with #857 on main, B1's `bandRotation` is the base's, so the diff splits the ramp hunks differently. Two records were gone (`+490,45`, `+547,3`) and two hunks had no box (`+511,23` `RAMP_JOINS_BAND_ROUNDS`/`rampSequence`; `+548`, the ramp call). The seventh commit, `a57e3993`, holds the records as `--write-pending --prune` regenerated them, each boxed d with the same reason, plus a notes paragraph. No code changed.

**SOLVER-RACE-AV-LABEL: applies unchanged except the context of one notes hunk.** Commit 2's notes hunk needed a three-way merge, because DEPTH's new notes paragraph sits where AV-LABEL's section begins. Both were kept, DEPTH's paragraph first. Every other hunk, and every file outside the notes, is byte-identical to the old patch (`git diff` of the AV-LABEL commits, old against new, outside the notes: identical). The code tree differs from the earlier recut attempt (`2505b0b3`) only by DEPTH's two ledger records and its notes paragraph.

**Gates.**

| Gate | DEPTH | AV-LABEL |
| --- | --- | --- |
| lint | 0 | 0 |
| ledger (`--base origin/main` / `--base a57e3993`) | 0 | 0, and 0 against main |
| build, first-load budget | 0, within baseline (signIn 133.7, studentHome 691.0, teacherHome 802.1 KB gzip) | 0, the same |
| build:firebase | 0 | 0 |
| depth verify, 100 seeds | 6/6 | 6/6 |
| test:platform | 21,708: 21,705 passed, 0 failed, 3 skipped | 21,713: 21,710 passed, 0 failed, 3 skipped |
| test:challenge-finish | 665/665 | 665/665 |
| launch emulator | 10/10 | 10/10 |
| functions manifest | 272, identical to main | 272, identical to DEPTH |
| rooms (1,440) | hash `d96d1a37…` | the same hash |
| exact first load against DEPTH | n/a | 0 raw bytes, 0 files differ (signIn, studentHome, teacherHome) |

The suite, finish, launch, verify, build and first-load runs were on `de18d087` and `5381b321`. Their code is identical to `a57e3993` and `eb79df33`: the trees differ only under `docs/plans/switch-ledger/`. Lint, ledger, manifest, rooms and the exact compare were rerun on the new heads. No test in pathAnswerHistory or in the answer-history reduction or capture tests failed, and nothing failed anywhere.

## After-filing variants (for when LEDGER-FILING-32DB785 lands first)

The lanes lead asked for these at 14:39 UTC on 21 Dec. They sit beside the current patches, and the integrator decides which lands first. The base is main `32db7857` plus the filing patch `LEDGER-FILING-32DB785.patch` (`claude/lane-integrator-housekeeping` at `cf79917b`), whose sha256 `9ca4671f…f592` was checked. Applied with plain `git am`, the filing gives tree `9dd043fc8df9`.

- **DEPTH after-filing.** The filing deletes the live `solverRace.mjs.json` and `solverRaceSolutions.mjs.json`, because #857's rows go to `on-main/pr857.json`. Here those two files are ADDED with only DEPTH's own rows: 7 and 10, one per hunk. In each commit that touches them, the file holds that commit's rows minus every key on main `32db7857`. No row of main's had been changed by DEPTH. Everything outside `docs/plans/switch-ledger/` is byte-identical to the current DEPTH patch (`git diff` compared: identical), and so are the notes. The same 7 commits, messages and author dates. Ledger `--base` the filing: exit 0, 17 hunks all d, none gone, none unboxed, 0 "ON THE BASE"; `--write-pending` changes nothing. `switchLedger.test.mjs` 14/14 (the filing's version). Lint 0.
- **AV-LABEL after-filing.** Applies unchanged with plain `git am`. The patch is the current AV-LABEL patch byte for byte, except the four `From <commit id>` header lines. Ledger `--base` DEPTH after-filing: exit 0, none gone, none unboxed. Its 17 "ON THE BASE" notes are all DEPTH's own rows (a child does not delete its parent's rows), with none from a merged pull request. `switchLedger.test.mjs` 14/14. Lint 0.
- **Not rerun:** the suites. The code is the same as the gated cuts.

## SOLVER-RACE-DEPTH (the owner's Q63: the thin levels get more equations)

Apply with `git am` on #857's head `9c0d950c4ab49e98e983332ec319d1ab2000d934`: tree `3fa2d4a4189a9fbbc0c2e44cde3ddb526fc6fef2`. Box d, 15 hunks. The full section, with the table, the spelling table and the per-structure level reasons, is in `docs/plans/switch-ledger/notes/solver-race-fixes.md`.

**Files.** `functions/shared/solverRace.mjs`, `functions/shared/solverRaceSolutions.mjs`, `tests/platform/solverRace.test.mjs`, `tests/platform/solverRaceDepth.test.mjs` (new), and the ledger records and notes. No grading file is touched, and the literal grader is unchanged.

**What changes.**
- **Literal equations, every level:** each structure is also dealt with one parameter a whole number 2..9 (A.12E). The levels now hold 36, 34, 35 and 89 distinct equations, against 4, 2, 3 and 1 before.
- **Linear inequalities, Challenge:** a new structure, `distributed_flip` (A.5B), built from the answer, so it always flips to one ray.
- **Left out:** absolute-value structures. The repository's TEKS mapping places them in Algebra II (A2.6E, A2.6F), so those two Challenge levels still deal one equation a race and borrowing covers the rest.

**Measured** (400 seeds, races that borrow from a neighbouring level, before → after):

| Focus | Level | 10 rounds | 20 rounds |
| --- | --- | --- | --- |
| Literal | every level | 100% → 0% | 100% → 0% |
| Linear inequality | Challenge | 0% → 0% | 3.8% → 0% |
| Mixed | Developing | 0% → 0% | 100% → 0% |
| Mixed | Advanced | 0% → 0% | 100% → 0% |
| Mixed | Challenge | 100% → 100% | 100% → 100% |
| Absolute-value equation | Challenge | 100% (from round 2), unchanged | 100% (from round 2), unchanged |
| Absolute-value inequality | Challenge | 100% (from round 2), unchanged | 100% (from round 2), unchanged |
| Every other single focus and level | | 0% | 0% |

A mixed Challenge race still borrows, for its absolute-value rounds only.

**Proofs.**
- **Verification run:** 14,700 questions (49 structures × 300 seeds), 0 problems. Every question is issuable, the server credits its own answer, the answer satisfies the dealt relation, every fraction is in lowest terms, and the worked solution runs from the equation as dealt to the answer.
- **Spellings:** a table of every reasonable spelling for each numbered form. All are credited by the server and called done by the screen; a flipped sign or order is refused.
- **Tests:** `solverRaceDepth.test.mjs` has 5 tests, red under five mutations. `solverRaceVariety.test.mjs` still passes 10 of 10, so the B1 rules hold.

**What ran on tree `3fa2d4a41`** (a worktree of `9c0d950c` with the patch applied by `git am`, its own `npm ci` at the root and in `functions/`):

| Check | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run build` | exit 0 |
| First-load budget | within baseline |
| `npm run ledger:switches` | exit 0 |
| `npm run test:platform` | 21,608 tests, 21,605 passed, 0 failed, 3 skipped (pre-existing) |
| `npm run build:firebase` | exit 0 |
| `npm run test:challenge-finish` | 665/665 |
| `npm run test:live-challenge-launch:emulator` | 10/10 |

**About the commits.** The second commit (`743a501f`) left `solverRaceDepth.test.mjs` unparseable, and the third (`72f09fb7`) repairs it. The patch is applied whole, and every gate above ran on the final tree.

### SOLVER-RACE-DEPTH, audit delta: the default ramp keeps its shape

**The lanes lead's ruling.** The first cut changed the linear-inequality ramp, the default race when a teacher picks no level: 10 rounds went from `FFFFDDAAAC` to `FFFDDDAACC`, and 20 rounds from `FFFFFFFDDDDDDAAAAACC` to `FFFFFFDDDDDAAAAACCCC`. The recut keeps every focused ramp's level order.

**The two new commits.**
- `0b8fc835`, code and test:
  - `rampSequence` plans the ramp as if `distributed_flip` did not exist.
  - The linear-inequality Challenge rounds then deal that level's two structures in turn, from a seeded start.
  - No focus is built from per-level quotas, so no other focus moves.
- `624eb2df`, ledger and notes: two hunks, box d.

The patch is now 6 commits. Apply it with `git am` on `9c0d950c`; it gives tree `119a4b922e3830cdec962cc6916c3f09b82ddf95`.

**Ramp rows** (400 seeds; the level asked for each round and dealt, and the share of races that borrow):

| Focus | Rounds | On 9c0d950c | First cut | Recut |
| --- | --- | --- | --- | --- |
| Mixed | 10 | `FFFFDDDAAC` | same | same |
| Mixed | 20 | `FFFFFFFFDDDDDDAAAAAC` | same | same |
| Linear equation | 10 | `FFFDDAAACC`, 0% | same | same (400/400 races byte-identical) |
| Linear equation | 20 | `FFFFFFDDDDAAAAAACCCC`, 0% | same | same (400/400 byte-identical) |
| Literal | 10 | asks and deals `FFFFDDAAAC`, 0% | same | same; numbered forms only inside each structure's own rounds |
| Literal | 20 | asks `FFFFFFFFDDDDAAAAAACC`, deals `FFFFDDAAACDDAAAAAACA`, 100% borrow (from round 5) | deals as asked, 0% | deals as asked, 0% |
| Linear inequality | 10 | `FFFFDDAAAC`, 0% | `FFFDDDAACC` (moved) | `FFFFDDAAAC`, 0%; the new inequality in 200/400 ramps, only in Challenge rounds |
| Linear inequality | 20 | `FFFFFFFDDDDDDAAAAACC`, 0% | `FFFFFFDDDDDAAAAACCCC` (moved) | `FFFFFFFDDDDDDAAAAACC`, 0%; the new inequality in 400/400 ramps, only in Challenge rounds |
| Absolute-value equation | 10 / 20 | `FFDDDDAAAC` 0% / asks `…ACC`, deals `FFFFFDDDDDDDDAAAAACA` 100% | same | same (400/400 byte-identical) |
| Absolute-value inequality | 10 / 20 | `FFDDDDAAAC` 0% / asks `…ACC`, deals `FFFFFDDDDDDDDAAAAACA` 100% | same | same (400/400 byte-identical) |

In the linear-inequality ramps, all 400 races at each length differ from 9c0d950c only in their Challenge rounds.

**The pin test** (in `solverRaceDepth.test.mjs`) lists every focus's level order at 10 and 20 rounds, taken from 9c0d950c. It checks it over 60 seeds and requires the new inequality only in Challenge rounds. It went red under two mutations:
- the ramp walking the whole catalogue again: `linearInequality, 10 rounds` dealt `FFFDDDAACC` where `FFFFDDAAAC` was expected;
- the new structure never taking its turn: `dealt in 0/60 ramps`.

**What ran on tree `119a4b92`** (a worktree of `9c0d950c` with the patch applied by `git am`, and its own `npm ci` at the root and in `functions/`):

| Check | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run build` | exit 0 |
| First-load budget | within baseline |
| `npm run ledger:switches` | exit 0 |
| `npm run test:platform` | 21,609 tests: 21,606 passed, 0 failed, 3 skipped (pre-existing) |
| `npm run build:firebase` | exit 0 |
| `npm run test:challenge-finish` | 665/665 |
| `npm run test:live-challenge-launch:emulator` | 10/10 |

**The mid-stack commit.** `743a501f` leaves `solverRaceDepth.test.mjs` unparseable, and `72f09fb7` repairs it. History is kept (no rebase), so do not bisect into `743a501f`.

## SOLVER-RACE-AV-LABEL (the owner's Q82: the absolute-value focuses labelled Algebra II)

Apply with `git am` on DEPTH's head `4e20a6f3`, which gives tree `da4a210ae491b212141c7fbb5a1068b0b2a134dc`. Box d, 10 hunks net. It is a patch only, not opened. It stays stacked on DEPTH, which goes as its own pull request after #857 merges (the integrator, 20:00 UTC). Full section: `docs/plans/switch-ledger/notes/solver-race-fixes.md`.

**Files.**
- `functions/shared/solverRaceCourse.mjs` (new).
- `src/components/liveChallenge/LiveChallengeTeacher.jsx`, `LiveChallengeArenaProjector.jsx`, `ChallengeDryRun.jsx` and `ClassMemoryCard.jsx`.
- `tests/platform/solverRaceCourse.test.mjs` (new), and the ledger records and notes.

No server function changes, no stored field, nothing under grading, and `liveChallengeClassMemory.mjs` is unchanged.

**The course of a focus.** Each family names its TEKS code: A.5A, A.12E, A.5B, A2.6E and A2.6F. The course and its name come from `texasStandards.mjs`; there is no second mapping.

**What a teacher sees.**
- **Picker:** the two absolute-value options under an "Algebra II" heading. Their text is unchanged and nothing is hidden or disabled.
- **The line under the picker:**
  - for a chosen absolute-value focus, its course and TEKS;
  - for Mixed, the Algebra II rounds from `solverRaceFamilyPlan`, correct for every count from 3 to 20 (10 rounds: the last 4; 20 rounds: the last 8; 3 rounds: none, so no line).
- **Projector:** " · Algebra II" on an absolute-value round only.
- **Class memory card:** the same suffix.
- **Dry run:** the family's name, not its raw id.

**Departs from the plan:**
- The approved option text was "Absolute Value Equations · Algebra II". The existing class memory test requires the picker to name each focus exactly as the card's table does, and that table is on the first load. So the course is the group heading plus the line, and that test is unchanged.
- The first cut changed `liveChallengeClassMemory.mjs`'s table. The exact compare showed +55 bytes raw on the first load, so it was reworked (commit `87cecf39`).

**Proofs.**
- **First load, byte for byte** (the housekeeping lane's `first-load-exact-compare.mjs`, DEPTH's head against this tree, fixed stamp, gzip level 9). The gzip deltas are the hash characters in names, not code.

| Page | Files | Raw | Gzip | Files whose content differs |
| --- | --- | --- | --- | --- |
| signIn | 19 → 19 | 431,525 → 431,525 (+0) | 136,893 → 136,884 | 0 |
| studentHome | 193 → 193 | 2,172,516 → 2,172,516 (+0) | 707,137 → 707,126 | 0 |
| teacherHome | 232 → 232 | 2,519,070 → 2,519,070 (+0) | 820,843 → 820,834 | 0 |

- **Server:** `functions-manifest --compare 4e20a6f3` reports 272 functions, every definition identical.
- **Rooms:** 1,440 rooms (6 focuses × 5 difficulties × 6 round counts × 8 fixed seeds). The mode config, planned questions, public payloads and the class memory written after each hash the same on both trees (`d96d1a37…`). The stored memory holds the focus id only.
- **Tests:** `solverRaceCourse.test.mjs` has 5 tests, red under 14 mutations (in the notes). The existing `liveChallengeClassMemory.test.mjs` passes unchanged (17/17).

**What ran on tree `da4a210a`** (a worktree of `4e20a6f3` with the patch applied by `git am`, its own `npm ci` at the root and in `functions/`):

| Check | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run build` | exit 0 |
| First-load budget | within baseline |
| `npm run ledger:switches` | exit 0 |
| `npm run test:platform` | 21,614 tests: 21,611 passed, 0 failed, 3 skipped (pre-existing) |
| `npm run build:firebase` | exit 0 |
| `npm run test:challenge-finish` | 665/665 |
| `npm run test:live-challenge-launch:emulator` | 10/10 |

**Browser journeys** (Live Challenge, rerun; none opens the teacher's launch screen, which needs a signed-in teacher, so the picker is covered by the source tests):

| Journey | Result |
| --- | --- |
| `liveChallengeAutoSubmit.mjs` | 0 findings (with its vite server on 5199, as its header says; a first run without the server could not connect) |
| `liveChallengeProjectorPrivacyQa.mjs` | no findings, 144 checks |
| `liveChallengeShellQa.mjs` | no findings |
