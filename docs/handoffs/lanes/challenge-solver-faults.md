# Lane challenge-solver-faults: status

Branch `claude/lane-challenge-solver-faults`. Nothing here is a pull request, a merge or a deploy. Each fix is its own patch on main in `slice-patches/`.

## First task (read-only): can a grade 6 or 7 student without an accommodation reach a calculator?

Yes, and grade is not considered anywhere. Reported to the lead in full by message; the short form: `resolveCalculatorPolicy` (`src/platform/policies/calculatorPolicy.js:246`) takes no grade, and its fallback is `defaultForQuestion = () => BASIC` (line 133, used at line 281), so an assignment, Live Challenge or Rush question that says nothing gets the basic keypad at every grade. Secure tests follow the teacher's setting or the item (`examPolicyResolver.js:165`). Not traced: the free tools surface, and STAAR mode's own grade handling.

## Patches

| # | Fault | Patch | Base | Commit | Tree | sha256 |
| - | ----- | ----- | ---- | ------ | ---- | ------ |
| 1 | Correct solve not counted when not the shortest path | `slice-patches/solver-race-correct-solve-counts.patch` | `62d65bd54a1f062552fef6ea2dc4dbebe6795589` | `fca02392d7c31f9fccc80fdb7003cee6cd745098` | `d33d1e223afee28f8ed8fa5a6da97eb0c3f94dac` | `36b0f3af606dee1a6333e08782b6fb775859100333bfc847d372442b3991b7b0` |

The patch holds two commits (the fix, then its ledger box). It applies clean to the base (`git apply --check`).

### 1. A correct solve counts (reproduced)

Cause: `gradeSolverRaceRelation` (`functions/shared/solverRaceEquivalence.mjs`) read the answer side only if it was a plain number. A student who isolated the variable but left arithmetic on it (`x = (20-5)/3`, `x = 2-4 OR x = 2+4`, a compound `2-4 <= x <= 2+4`) was marked wrong, though the workspace calls that solved and says simplifying is optional. Linear and absolute-value equations, and compound inequalities, were affected. It is not about step count: the grader never looks at the route, only at the final form.
Fix: a letterless chunk with an operator is read as its value before comparing. Wrong values stay wrong.
Test: `tests/platform/solverRace.test.mjs`, "an isolated answer with its arithmetic left unsimplified still counts as correct". Red on main (29 pass, 1 fail), green with the fix.
Gate: lint (warnings only, none from my files), `ledger:switches` clean, `test:platform` 21227 tests, 21224 pass, 0 fail, 3 skipped, `build` ok. No browser driver run.
Seen and left alone: `linearInequality` accepts a not-isolated answer such as `2x < 10` as correct. That is the "established full answer" contract in the existing test; not changed.
