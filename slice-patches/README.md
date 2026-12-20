# Slice patches: solver typed substitution lane

Each slice is a patch for `main`, cut alone on the `main` named in its row, with its switch-ledger records and its tests. An audit reads each; the integrator rebuilds it and asks the owner before anything opens. Nothing here is merged, opened or deployed.

| Slice | Patch | Base (`origin/main`) | Commit | Tree | sha256 of the patch |
| --- | --- | --- | --- | --- | --- |
| 1 SOLVER-NO-SHAKE | `SOLVER-NO-SHAKE.patch` | `0d9823305` | `c3389fcba` | `b245248c9` | `c64707851af46a7743638281f989b8bc975177a8607bd9ff07ea5795e276d449` |
| 2 TYPED-SUBSTITUTION-ENGINE | `TYPED-SUBSTITUTION-ENGINE.patch` | `0d9823305` | `a5a9dceb2` | `74731af52` | `288b7774c302ddb84f2c70d732542e98b9e2bca0cc07a8b79dbc857ab7b4b353` |

## 1. SOLVER-NO-SHAKE: no shake for a step that is not a mistake

**Recut on `0d9823305`** (2026-12-20): the first cut (`9afc1dfd5` on `870565b4e`, tree `80176e96d`) does not apply there, because #847 rewrote `docs/plans/switch-ledger/src/StepByStepAlgebraCore.jsx.json`. The source and test files are byte for byte the same; the ledger records were regenerated with `--write-pending` and boxed again (8 hunks, d). `git am` on a fresh `0d9823305` gives tree `b245248c9`. All gates below were run again on the recut.

**Owner's approval:** decisions Q32 to Q39 (2026-12-20, "slice 1 built now, alone"), a fix to live behaviour, not behind a switch.

**Files (9):** `src/platform/algebra/refusalShake.js` (new: the one list), `src/platform/algebra/simplify/SimplifyPanel.jsx`, `src/StepByStepAlgebraCore.jsx`; tests `tests/platform/solverNoShakeForNonMistake.test.mjs` (new), `tests/browser/stepSolverNoShakeNonMistake.mjs` (new, a local browser driver, not wired into CI, like `stepSolverClickNotDrag.mjs`); ledger records for the three source files (box d, 8 hunks) and notes `docs/plans/switch-ledger/notes/solver-no-shake.md`. Nothing in the grading code.

**What changes for a student.** No shake for: `empty`, `unreadable`, `unreadableSide`, `signsMissing`, `stale`, `closed`, `unknown`, `incomplete`, `noPairs`, `unchanged`, and a pending move's side that cannot be read yet. Every other refusal still shakes, including a reason not on the list: `notEqual`, `notEquivalent`, `quotients`, `sign`, `signsWrong`, `notEquivalentSide` and the rest. Every message is unchanged. **The named reason `unknown` is not "a reason not on the list".** `unknown` is a word the code returns: `commitStructureTool` returns `{ ok: false, reason: 'unknown' }` when the open tool is not one of the four it knows (`src/algebraStructureTools.js:69`). Nothing the student typed was judged; the tool state was not one the commit can read, so it is not an answer and is not a mistake. It keeps its message ("That step is not finished yet.") and does not shake. "A reason not on the list" is any other value: a reason added to a model later, a misspelt one, or none at all (`undefined`, `null`). `refusalShakes` shakes for those, so a real error is never left without its shake by omission. The contract test holds both: `refusalShakes('unknown') === false`; `refusalShakes('aReasonAddedLater')`, `refusalShakes(undefined)` and `refusalShakes(null)` are `true`.

One addition to the integrator's list: `signsMissing` ("Choose a sign for every term inside the parentheses"), an unanswered entry of the same kind as an empty box.

**Live Challenge.** Its step algebra mode mounts QuestionEngine, which mounts this same `StepByStepAlgebraCore` for `stepAlgebra`, `algebra` and `literal` (`LiveChallengeStudent.jsx:110`). The same change applies there: an empty or unreadable entry no longer shakes in speed play. A wrong step still shakes and still shows its message, so no real error is hidden. The relation solver already passed `notify={setMessage}` and never shook: unchanged.

**Found and not changed (for the integrator and the owner).** A wrong factorisation does **not** shake today and does not after this slice. The Factor tool refuses it in its own check (`StepAlgebraStructureTools.jsx`, `check`, at "Check factoring"), which reports through `notify={setMessage}` (`StepByStepAlgebraCore.jsx`, the structure tools' host). It never reaches `commitStructureToolStep`. The `notEquivalent` and `quotients` branch there is defensive, and it still shakes. The structure tools' "not finished" refusals are not reachable by a student either: Commit split appears only when complete, and Apply cancellation and Keep this order are disabled until there is something to apply. Making a wrong factorisation shake would be a new visible change. It is not in this slice; it is the owner's to ask for.

**What ran (on the recut commit `c3389fcba`, in a worktree of `origin/main` `0d9823305`; the browser driver and the mutations ran on the first cut, whose source and test files are identical):**

| Gate | Result |
| --- | --- |
| `npm run lint` | exit 0, no warning in a changed file |
| `npm run build` | exit 0 |
| `npm run build:firebase` | exit 0 |
| `node scripts/check-first-load-budget.mjs` | within baseline; signIn 133.7 KB, studentHome 690.6 KB, teacherHome 801.6 KB gzip, the **same three totals as `main`** (measured on both). Baseline not raised. |
| `npm run test:platform -- --test-shard=N/4`, two at a time | On the recut: 1: 5,443 tests, 2 skipped; 2: 5,291; 3: 5,694; 4: 5,141, 1 skipped. **0 failed of 21,569** (the same counts on the first cut). |
| #824-#828 and solver tests by name (`stepSolverClickIsNotDrag`, `solverRace`, `solverRaceSolutions`, `liveChallengeAutoSubmit`, `systemsCannotDetermineOnlyOffGraph`, `systemsRush`, `oneSimplifyEverywhere`, `simplifyNamesOneSlip`, `simplifySignWhereVerdictsWithheld`, `stepAlgebraStructureToolsWiring`, the new contract) | 125 of 125, untouched |
| `npm run ledger:switches` | exit 0: 8 hunks in 3 files, every one boxed d, none unexplained |
| `node scripts/functions-manifest.mjs --compare origin/main` | 272 functions at both; every definition identical |
| `tests/platform/switchLedger.test.mjs` | 14 of 14 |
| Contract mutations, each must turn the new test red | 8 of 8 red: a reason dropped from the list; `notEquivalent` or `quotients` added to it; the structure branch shaking always; the unreadable branch shaking; the host ignoring the verdict; either Simplify `notify` without it |
| Browser driver, against `npx vite` at 1366×768 | **On `main`:** exit 1. An empty Simplify check, an unreadable Simplify entry and an unreadable pending-move side all shake. **With the patch:** exit 0. None of those three shakes. A wrong Simplify entry ("That is not equivalent to that side.") and a wrong pending-move side ("That is not equal to 21 − 6.") shake in both. Full output: `SOLVER-NO-SHAKE.browser.json`. |
| `git am` on a fresh `origin/main` `0d9823305` | applies; tree `b245248c9` reproduced |

**Server functions:** none new, none changed. **First-load bytes:** unchanged. **Emulators:** none needed (no rules, no functions).

## 2. TYPED-SUBSTITUTION-ENGINE: the engine, pure and imported by nothing yet

**Grading-side code**, built here on the integrator's instruction of 2026-12-20, for the integrator's audit. Slice 3, which wires it into the server, waits for the integrator's word.

**Files (4):** `functions/shared/algebra/typedSubstitution.mjs` (new); `tests/platform/typedSubstitutionEngine.test.mjs` (new); the ledger record `docs/plans/switch-ledger/functions/shared/algebra/typedSubstitution.mjs.json` (1 hunk, box b: code nothing loads); notes in `docs/plans/switch-ledger/notes/typed-substitution-engine.md`. It imports only `safeMath.mjs` and `algebraAstEngine.mjs`. The test also imports the systems engine, for the parity check. It touches neither `stepAlgebraEquationVerdict.mjs` nor any replay file, and needs neither.

**What it is.**
- `substitutionBoxes(equation, variable)` finds every occurrence from the parse tree, left side first. For each it says whether the parent already groups it (`delimited`) or draws its parentheses (`pairSupplied`).
- `readTypedBox` and `judgeSubstitutionBox` apply the four steps of the design's rule, in order:
  1. Readable first: empty, too long (`MAX_BOX_LENGTH` = 160, refused before parsing), unbalanced, a trailing full stop, or text outside the pair. Each is a reminder.
  2. The pair, its own or one the parent supplies, is judged by value. The result is accepted, a wrong variable (it names which), or a wrong value.
  3. A delimited position without the pair is a reminder.
  4. An inline position without the pair compares the reading as seen with the paired reading, which is built on the tree, at fixed sample points. A difference is a mistake; otherwise it is a reminder.
- `assembleSubstitutedLine` and `substituteIntoSide` build the committed line. It is byte for byte the line `algebraicSystemsEngine.mjs` `substituteIntoEquation` writes today; a test compares the two over eight cases.

**Cases held by the test** (each named in the design): the pair by value: `(−3)`, MathLive's `\left(…\right)`, `·(−3)`, `(−6/2)`; a wrong value; a wrong variable; any equivalent expression. Reminders: empty; `()`; a placeholder; unbalanced; `(−3).` and `3.` (the full stop is checked before any value); `(−3)+1` and `(−3)(2)` (text outside the pair); an unreadable entry; the length bound; a refused function name. `f(x)` and `2(x)` supply the pair. `3/x`, `x/2`, `2^x`, an exponent `y + 1` and `sqrt(x)` are delimited. `3/(2x)` is inline: `3/(2−3)` is a mistake. `2−3`, `23`, `3·2y + 1` and `5 − 2y + 1` are mistakes; `*3`, a lone term and `5 −−2` are reminders. `x²` at −2 is a mistake, `x³` at −2 a reminder. `x²` at 1/2 is a reminder, and never accepted without the pair. `3/5x` is read as `(3/5)·x`, so it is inline. Several occurrences are judged one by one. A missing box index throws.

**What ran** (commit `a5a9dceb2`, in a worktree of `origin/main` `0d9823305`):

| Gate | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run build`, `npm run build:firebase` | exit 0, exit 0 |
| `node scripts/check-first-load-budget.mjs` | within baseline; the same three totals as `main` (133.7 / 690.6 / 801.6 KB gzip) |
| `node scripts/functions-manifest.mjs --compare origin/main` | 272 functions at both; every definition identical |
| `npm run ledger:switches` | exit 0: 1 hunk, box b, none unexplained |
| `npm run test:platform -- --test-shard=N/4`, two at a time | 5,333 + 5,380 + 5,508 + 5,355 = **21,576 tests, 0 failed**, 3 skipped (`main`'s count plus the 14 new) |
| The new test | 14 of 14 |
| Mutations of the module, each must turn the test red | **12 of 12 red:** the exponent read inline; fraction parts read inline; a base of a power read delimited; a function argument giving no pair; the full stop not checked first; no length bound; text after the pair ignored; a missing pair never a mistake; every missing pair a mistake; any paired value accepted; the wrong variable not told; the committed group not kept one term. One more tried and dropped as not a real mutation: keeping the space beside the box. `2 3` cannot be parsed, so it is read as a mistake either way. |
| `git am` on a fresh `origin/main` `0d9823305` | applies; tree `74731af52` reproduced |

**Server functions:** none new, none changed. **First-load bytes:** unchanged. **Emulators:** none needed.
