# Lane challenge-solver-faults: why each box

Box d (a fix): the owner reported each as a fault. None is behind a switch, none adds a function or touches the first load.

1. Solver Race grading, `functions/shared/solverRaceEquivalence.mjs`: a correct answer left with unsimplified arithmetic counted as wrong. Proof: `tests/platform/solverRace.test.mjs`, "an isolated answer with its arithmetic left unsimplified still counts as correct" (red on main, green here; wrong values still red).
