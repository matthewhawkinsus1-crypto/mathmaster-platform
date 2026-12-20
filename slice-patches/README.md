# Slice patches: solver typed substitution lane

Each slice is a patch for `main`, cut alone on the `main` named in its row, with its switch-ledger records and its tests. An audit reads each; the integrator rebuilds it and asks the owner before anything opens. Nothing here is merged, opened or deployed.

| Slice | Patch | Base (`origin/main`) | Commit | Tree | sha256 of the patch |
| --- | --- | --- | --- | --- | --- |
| 1 SOLVER-NO-SHAKE (final) | `SOLVER-NO-SHAKE.patch` | `0d9823305` | `6dbde0a90` | `b0652ab4b` | `f727a26abafe6c19d38cc068c3c3a4e3304d48f6ee129b972f59793d64b95f40` |
| 2 TYPED-SUBSTITUTION-ENGINE (recut) | `TYPED-SUBSTITUTION-ENGINE.patch` | `0d9823305` | `9ccb2c783` | `da2008052` | `2ca824d6c28c1f71dbae0875d1c73647df17930aedd4111922a19ea91339f95e` |

**This is the cut the audit reads:** commit `6dbde0a90`, tree `b0652ab4b`, on `origin/main` `0d9823305`. `git am` on a fresh `0d9823305` gives `b0652ab4b`. It supersedes `9afc1dfd5` (on `870565b4e`) and `c3389fcba` (the first recut). The only change from `c3389fcba` is the audit's required change below, its tests, and the notes.

**Owner's approval:** decisions Q32 to Q39 (2026-12-20, "slice 1 built now, alone"). It is a fix to live behaviour, so it is not behind a switch.

**The audit's change (the integrator's ruling, option a): a refusal is two things.** `triggerShake` used to do two things at once: send the refusal note (`onSlip`) and shake the board. Show the Step counts the note: after two, "Answer without this step" opens (`ShowTheStep.jsx`, `refused`, `offerSkip = … refusals >= 2`). The two are now split.
- `noteRefusal()` sends `onSlip` for **every** refusal, exactly as on `main`. It is the one place `onSlip` is called.
- `shakeBoard()` is the visual shake alone.
- `triggerShake()` is both, for mistakes.
- `refuseStep(reason)` always notes, and shakes only by the list.
- The Simplify host: `noteRefusal(); if (shake) shakeBoard();`.
- The unreadable pending side: `noteRefusal()` with no shake.

Nothing changes but the shake. A student who cannot yet type readable mathematics is still offered the way round after two refusals.

**Files (9):**
- Source: `src/platform/algebra/refusalShake.js` (new: the one list), `src/platform/algebra/simplify/SimplifyPanel.jsx`, `src/StepByStepAlgebraCore.jsx`.
- Tests: `tests/platform/solverNoShakeForNonMistake.test.mjs` (new) and `tests/browser/stepSolverNoShakeNonMistake.mjs` (new).
- Ledger records for the three source files (11 hunks, box d) and the notes `docs/plans/switch-ledger/notes/solver-no-shake.md`.
- Nothing in the grading code.

**The browser driver is on disk, not in CI.** `tests/browser/stepSolverNoShakeNonMistake.mjs` is run by hand against `npx vite`, like its sibling `stepSolverClickNotDrag.mjs`. No workflow calls it.

**What changes for a student.**
- No shake for `empty`, `unreadable`, `unreadableSide`, `signsMissing`, `stale`, `closed`, `unknown`, `incomplete`, `noPairs`, `unchanged`, or a pending move's side that cannot be read yet.
- Every other refusal still shakes, including a reason not on the list: `notEqual`, `notEquivalent`, `quotients`, `sign`, `signsWrong`, `notEquivalentSide` and the rest.
- Every message is unchanged, and every refusal is still noted.

**The named reason `unknown` is not "a reason not on the list".**
- `unknown` is a word the code returns. `commitStructureTool` returns `{ ok: false, reason: 'unknown' }` when the open tool is not one of the four it knows (`src/algebraStructureTools.js:69`). Nothing the student typed was judged; the tool state was not one the commit can read. So it is not an answer and not a mistake: it keeps its message ("That step is not finished yet."), is noted, and does not shake.
- "A reason not on the list" is any other value: a reason added to a model later, a misspelt one, or none at all (`undefined`, `null`). `refusalShakes` shakes for those, so a real error is never left without its shake by omission.
- The contract test holds both.

**`signsMissing`**, my one addition to the integrator's list: "Choose a sign for every term inside the parentheses", an unanswered entry of the same kind as an empty box.

**Live Challenge.** Its step algebra mode mounts QuestionEngine, which mounts this same `StepByStepAlgebraCore` for `stepAlgebra`, `algebra` and `literal` (`LiveChallengeStudent.jsx:110`). In speed play an empty or unreadable entry no longer shakes. A wrong step still shakes and shows its message, so no real error is hidden. The relation solver never shook (`notify={setMessage}`): unchanged.

**For the owner, not changed here:**
1. A wrong factorisation does not shake, today or after this slice. The Factor tool refuses it in its own check through `notify={setMessage}`, and never reaches `commitStructureToolStep`. Integrator: this goes to the owner as a question.
2. The Factor tool's commit (`commitFactoring`) folds an **empty** or **unreadable** quotient box, and the phase before the quotients, into the one reason `quotients`. So those non-mistakes still shake when they reach `commitStructureToolStep`. A later slice could read `check.results` to tell them apart.
3. For a student with reduced motion the shake was already cut to 1 ms (`src/App.css`, the `prefers-reduced-motion` block), effectively invisible. For them only the note matters, and it is unchanged.

**What ran (on `6dbde0a90`, in a worktree of `origin/main` `0d9823305`):**

| Gate | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run build`, `npm run build:firebase` | exit 0, exit 0 |
| `node scripts/check-first-load-budget.mjs` | within baseline: signIn 133.7 KB, studentHome 690.6 KB, teacherHome 801.6 KB gzip, the same totals as `main`. Baseline not raised. |
| `node scripts/functions-manifest.mjs --compare origin/main` | 272 functions at both; every definition identical |
| `npm run ledger:switches` | exit 0: 11 hunks in 3 files, every one boxed d, none unexplained |
| `npm run test:platform -- --test-shard=N/4`, two at a time | 5,445 (2 skipped) + 5,291 + 5,694 + 5,141 (1 skipped) = **21,571 tests, 0 failed** (`main`'s count plus the 9 new) |
| #824-#828 and solver tests | in the shards, untouched and green |
| Contract mutations, each must turn the test red | **13 of 13 red:** a reason dropped from the list; `notEquivalent` or `quotients` added to it; the structure branch shaking always; the unreadable branch shaking; the host ignoring the verdict; either Simplify `notify` without it. The audit's: the Simplify host gating the note; `refuseStep` gating the note; the unreadable side not noted; the note sending nothing; a mistake shaking without its note. |
| Browser driver at 1366×768 (`SOLVER-NO-SHAKE.browser.json`) | **On `main`:** exit 1. An empty Simplify check, an unreadable entry, an unreadable pending side and two empty checks inside Show the Step all shake; Show the Step still offers "Answer without this step" after the two. **With the patch:** exit 0. None of them shakes, and Show the Step **still offers "Answer without this step"** after two empty checks. A wrong Simplify entry and a wrong pending side shake in both. **With the note gated** (the audit's mutation, run in the browser): exit 1. Two empty checks no longer offer the way round. |

**Server functions:** none new, none changed. **First-load bytes:** unchanged. **Emulators:** none needed.

ions).

## 2. TYPED-SUBSTITUTION-ENGINE: the engine, pure and imported by nothing yet (RECUT for the audit)

**This is the cut the audit reads:** commit `9ccb2c783`, tree `da2008052`, on `origin/main` `0d9823305`. `git am` on a fresh `0d9823305` gives `da2008052`. It supersedes `a5a9dceb2`. The changes from `a5a9dceb2` are the audit's defect fix, its tests, and the notes.

**Grading-side code**, built here on the integrator's instruction of 2026-12-20, for the integrator's audit. Slice 3, which wires it into the server, waits for the integrator's word.

**The defect, fixed: a LaTeX-authored board accepted a box with no parentheses.**
- The LaTeX reader (`latexToExpression`) writes `\frac{3}{x}` as `((3)/(x))`, `2^{x}` as `2^(x)` and `\frac{x}{2}+1` as `((x)/(2))+1`. The engine took the variable's parent parenthesis for a pair the board draws, and accepted a bare `-3`.
- Now `relationOf` looks through a run of parentheses to the node above them. A parenthesis run directly under a fraction bar, an exponent or a radical is that position's own grouping (**delimited**): a bare value there is a reminder, never accepted.
- Only a parenthesis anywhere else (`2(x)`, `(x)^2`, `f(x)`, from plain text or from `\left(…\right)`) supplies the pair.

**An author's own parentheses in such a position** (`\frac{3}{(x)}`, `\frac{3}{\left(x\right)}`, both read as `((3)/((x)))`) cannot be told apart from the reader's wrapping by the tree alone. They need not be, because the stricter reading applies: a bare value is a reminder, which asks for the pair and is never wrong, and a value in its pair is accepted. Tested.

**Two readings the tests pin, and why they are right:**
- `+(−3)` typed after a coefficient reads `2 + (−3)`, a different line (adding, not multiplying), so it is a **mistake**.
- `5 − x` with a bare −3 reads `5 − −3`, which is 8, as `5 − (−3)` is: nothing is wrong yet, so it is a **reminder** that asks for the pair.

**Files (4):**
- `functions/shared/algebra/typedSubstitution.mjs` (new) and `tests/platform/typedSubstitutionEngine.test.mjs` (new).
- The ledger record (1 hunk, box b: code nothing loads) and notes `docs/plans/switch-ledger/notes/typed-substitution-engine.md`.
- It imports only `safeMath.mjs` and `algebraAstEngine.mjs`; the test also imports the systems engine, for parity.
- It touches neither `stepAlgebraEquationVerdict.mjs` nor any replay file, and needs neither.

**What it is.**
- `substitutionBoxes(equation, variable)` lists every occurrence from the parse tree, left side first. Each says whether it is `delimited` or has its pair supplied (`pairSupplied`).
- `readTypedBox` and `judgeSubstitutionBox` apply the four steps of the design's rule, in order:
  1. Readable first: empty, too long (`MAX_BOX_LENGTH` = 160, refused before parsing), unbalanced, a trailing full stop, or text outside the pair is a reminder.
  2. A pair, the student's own or one the board draws, is judged by value.
  3. A delimited position without the pair is a reminder.
  4. An inline position without the pair compares the reading as seen with the paired reading (built on the tree) at fixed sample points: a mistake only if they differ.
- `assembleSubstitutedLine` and `substituteIntoSide` build the committed line, byte for byte the one `algebraicSystemsEngine.mjs` `substituteIntoEquation` writes today.

**Tests (18):**
- Every design case.
- **Every case on a plain board and on the same board authored as LaTeX: 25 pairs, one verdict each.** Among them `\frac{2x}{3}` with a bare −3, which stays a mistake.
- The three LaTeX boards (bare value a reminder, value in its pair accepted, box `delimited`).
- The author's own parentheses in a denominator, and `+(−3)` after a coefficient.
- **The committed line against the systems workspace's over a generated table: 15 equations × 13 values, 195 lines, none throws.** The equations cover subtraction, unary minus, a repeated variable, `y/2`, `3(y + 1)`, `y*y`, `2^y`, `0.5y`. The values include `(x+1)(x-1)`, `-(x-2)`, `\frac{x}{2}-1`, `0.25x-7`, `4-2x`.
- Imported by nothing: a test walks `src/` and `functions/`.

**What ran** (on `9ccb2c783`, in a worktree of `origin/main` `0d9823305`):

| Gate | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run build`, `npm run build:firebase` | exit 0, exit 0 |
| `node scripts/check-first-load-budget.mjs` | within baseline; 133.7 / 690.5 / 801.6 KB gzip. No file under `src/` changes; the 0.1 KB on studentHome against other builds is build-to-build variation. |
| `node scripts/functions-manifest.mjs --compare origin/main` | 272 functions at both; every definition identical |
| `npm run ledger:switches` | exit 0: 1 hunk, box b, none unexplained |
| `npm run test:platform -- --test-shard=N/4`, two at a time | 5,333 (2 skipped) + 5,380 + 5,508 + 5,359 (1 skipped) = **21,580 tests, 0 failed** (`main`'s count plus the 18 new) |
| Mutations of the module, each must turn the test red | **15 of 15 red.** The audit's: **the old rule (every parenthesis supplies the pair)**; every parenthesis read as delimited; only the innermost parenthesis looked through. Then: the exponent read inline; fraction parts read inline; a base of a power read delimited; a function argument giving no pair; the full stop not checked first; no length bound; text after the pair ignored; a missing pair never a mistake; every missing pair a mistake; any paired value accepted; the wrong variable not told; the committed group not kept one term. One tried and set aside as equivalent: dropping the `)(` to `)*(` rewrite changes no committed line, because the parser already reads `(x+1)(x-1)` as a product. |
| `git am` on a fresh `origin/main` `0d9823305` | applies; tree `da2008052` reproduced |

**Server functions:** none new, none changed. **First-load bytes:** none added. **Emulators:** none needed.
