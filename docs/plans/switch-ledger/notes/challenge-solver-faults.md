# Lane challenge-solver-faults: why each box

One section per change, in the order the chain lands them. Every box here is d (a fix) unless its section says otherwise; none adds a server function or touches the first load.

## 1. A correct solve counts (Solver Race grading)

Box d. Solver Race grading, `functions/shared/solverRaceEquivalence.mjs`: an isolated answer with arithmetic left on it (`x = (20-5)/3`) was marked wrong; a letterless chunk with an operator is now read as its value (not rounded, a division by zero is no value, literal equations are not folded). No switch, no new function, nothing in the first load. Proof: `tests/platform/solverRace.test.mjs`, "an isolated answer with its arithmetic left unsimplified still counts as correct" and "literal equations are never folded" (red on main; each of the three mutations (rounding, division by zero, folding literals) turns them red).
