# Lane challenge-solver-faults: why each box

Box d (a fix): the owner reported each as a fault. None is behind a switch, none adds a function or touches the first load.

1. Solver Race grading, `functions/shared/solverRaceEquivalence.mjs`: a correct answer left with unsimplified arithmetic counted as wrong. Proof: `tests/platform/solverRace.test.mjs`, "an isolated answer with its arithmetic left unsimplified still counts as correct" (red on main, green here; wrong values still red).
2. Solver Race variety, `functions/shared/solverRace.mjs` and the dry-run swap in `functions/liveChallengeFunctions.js`: the same equation twice in a row (literal-equation races of 15 or 20 rounds; 721 repeats in 6,000 simulated plans). Proof: `tests/platform/solverRace.test.mjs`, "no race ever asks the same equation twice in a row" and "a swapped round is never the equation of the round before or after it" (both red on main).
