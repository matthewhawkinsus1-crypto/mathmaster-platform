# Lane challenge-solver-faults: why each box

One section per change, in the order the chain lands them. Every box here is d (a fix) unless its section says otherwise; none adds a server function or touches the first load.

## 1. A correct solve counts (Solver Race grading)

Box d. Solver Race grading, `functions/shared/solverRaceEquivalence.mjs`: an isolated answer with arithmetic left on it (`x = (20-5)/3`) was marked wrong; a letterless chunk with an operator is now read as its value (not rounded, a division by zero is no value, literal equations are not folded). No switch, no new function, nothing in the first load. Proof: `tests/platform/solverRace.test.mjs`, "an isolated answer with its arithmetic left unsimplified still counts as correct" and "literal equations are never folded" (red on main; each of the three mutations (rounding, division by zero, folding literals) turns them red).

## 2. Never the same equation twice in a row (Solver Race planner and the dry-run swap)

Box d. `functions/shared/solverRace.mjs` (`generateDistinctSolverRaceQuestion` takes `previous`; both planner branches pass the round before) and the dry-run swap in `functions/liveChallengeFunctions.js` (passes the rounds before and after, and the round being replaced). Cause: a long race in a small family (ten literal-equation structures) ran out of new equations and the last resort returned the first draw, which could be the round just played (721 repeats in 6,000 simulated plans). Proof: `tests/platform/solverRace.test.mjs`, "no race ever asks the same equation twice in a row", "a swap's last resort never hands back a neighbour or the round it replaces" (the first draw is the neighbour, so the old `return first` fails it) and "the mixed race passes the round before…" (a mixed race cannot reach the last resort, and says why). Each of the three mutations (old last resort, mixed branch without `previous`, swap without the replaced round) is red. One source pin in `solverRaceSolutions.test.mjs` no longer requires `usedKeys,` to be the swap call's last argument; the behaviour it protects is intact.
