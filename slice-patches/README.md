# Solver Race fixes: slices (lane `claude/lane-solver-race-fixes`)

Source: the findings page `docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design.md` on `claude/lane-challenge-step-algebra-design` at `f26e45ffe`. Each patch is `git format-patch --stdout` of its slice; apply with `git am`, A1 on main `0d98233056b03db7fdeea55a601d1b518bde6fb8` alone, each later slice on top of the one before. Why each box: `docs/plans/switch-ledger/notes/solver-race-fixes.md` (in the patch). Each goes to an audit session, then to the owner, before any pull request.

| Slice | Patch | On | Head | Tree | Commits | sha256 |
| --- | --- | --- | --- | --- | --- | --- |
| A1 SOLVER-RACE-LATEX | `SOLVER-RACE-LATEX.patch` | main `0d98233056b03db7fdeea55a601d1b518bde6fb8` | `962615ddf0786ba767a844c032f79d4e498fb64f` | `ec3cc429b147e5dcc88c5927cc85de95d22524a2` | 3 | `2a68fe71b3be903980b784687451a3f54f5df24d8205aa3ebe591a851f04f583` |
| C1 SOLVER-RACE-DONE-AT-ISOLATION | `SOLVER-RACE-DONE-AT-ISOLATION.patch` | A1 (tree `ec3cc429b`) | branch commits `41f4ab03`, `33921b4b`, `0d414ee1` (`git am` writes new commit ids; the tree is the identity) | `190d12d3e43c503554d711e61b80620842599fd7` | 3 | `325afe17e8149dba37ae5f899bf0fa3c074ab89467d4b149139fbdd1ebdfa352` |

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
