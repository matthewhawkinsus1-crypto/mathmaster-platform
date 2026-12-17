# Lane challenge-solver-faults: status

Branch `claude/lane-challenge-solver-faults`. Nothing here is a pull request, a merge or a deploy. Each fix is its own patch on main in `slice-patches/`.

## First task (read-only): can a grade 6 or 7 student without an accommodation reach a calculator?

Yes, and grade is not considered anywhere. Reported to the lead in full by message; the short form: `resolveCalculatorPolicy` (`src/platform/policies/calculatorPolicy.js:246`) takes no grade, and its fallback is `defaultForQuestion = () => BASIC` (line 133, used at line 281), so an assignment, Live Challenge or Rush question that says nothing gets the basic keypad at every grade. Secure tests follow the teacher's setting or the item (`examPolicyResolver.js:165`). Not traced: the free tools surface, and STAAR mode's own grade handling.

## Patches

Each patch is its own tree on main: built in a clean checkout of the base, applies with `git apply --check`, and was run through the gate there. Each patch holds the fix commit(s) and their switch-ledger box commit(s). The lane branch itself carries the code for faults 1 and 2 and the patch files for all five.

| # | Fault | Patch | Base | Commit | Tree | sha256 |
| - | ----- | ----- | ---- | ------ | ---- | ------ |
| 1 | A correct solve counts | `slice-patches/solver-race-correct-solve-counts.patch` | `62d65bd54a1f062552fef6ea2dc4dbebe6795589` | `fca02392d7c31f9fccc80fdb7003cee6cd745098` | `d33d1e223afee28f8ed8fa5a6da97eb0c3f94dac` | `36b0f3af606dee1a6333e08782b6fb775859100333bfc847d372442b3991b7b0` |
| 2 | Never the same equation twice in a row | `slice-patches/solver-race-no-repeat-equation.patch` | `62d65bd54a1f062552fef6ea2dc4dbebe6795589` | `3fd4550c5c18db19223b71ef09ff76abce8a7359` | `48ed3ab35050081a734bf8a8d6c4ec7dddd5fe3a` | `c08f3af500ad6a031713dd663a7dc7c895fa3f8ad0d0a3aae9cce1f4d26062cb` |
| 3 | Submit by itself when the variable is isolated | `slice-patches/live-challenge-auto-submit-when-solved.patch` | `62d65bd54a1f062552fef6ea2dc4dbebe6795589` | `0e5adf15168f8eb64cfb524e919da5bb963b4252` | `b79debc86c4ccb0d744b6a5e1531a17fa3e11665` | `8c25cb777840de5805c7599f6a905cb771afd59b4b804bdf589c5f94d7fb4367` |
| 4 | A click without a drag is not a wrong answer | `slice-patches/step-solver-click-is-not-a-drag.patch` | `62d65bd54a1f062552fef6ea2dc4dbebe6795589` | `ee1c9d4844174dc0d50d0351b503c4bcafd3a877` | `ef19a084b855bf0465685000b15910134ce0537c` | `6cdd827f251e7699409d272b69366ffa8549dbe3271a0cb0f24ed92a6b841dd9` |
| 5 | Can't Be Determined only off the graph | `slice-patches/systems-rush-cannot-determine-off-graph.patch` | `62d65bd54a1f062552fef6ea2dc4dbebe6795589` | `0acad3dff2651c2292d45933aeac9985fc0fcc90` | `f55446074b4775ca1bd06d0d9036ab52f8871cfb` | `239f868920c9dc4a418766d3e5f8c1dffb3f8f48dddc935939cda4ce3e5c9b55` |

## Gate (per patch, run on that patch's own tree)

| # | lint | ledger:switches | test:platform | build |
| - | ---- | --------------- | ------------- | ----- |
| 1 | warnings only, none from the changed files | clean (box d) | 21227 tests, 21224 pass, 0 fail, 3 skipped | ok |
| 2 | same | clean (box d) | 21228 tests, 21225 pass, 0 fail, 3 skipped | ok |
| 3 | same | clean (box d) | 21228 tests, 21225 pass, 0 fail, 3 skipped | ok |
| 4 | same | clean (box d) | 21228 tests, 21225 pass, 0 fail, 3 skipped (after one fix, below) | ok |
| 5 | same, after removing two unused helpers it would have added | clean (box a) | 21229 tests, 21226 pass, 0 fail, 3 skipped | ok |

Not run: every browser driver (they need the Firestore emulator, which is not in this container) and `test:rules`. Not run for 5: `tests/integration/systemsRush.test.mjs` and `tests/browser/systemsRushScreens.mjs`, which name this kind. No patch adds a server function, a collection or a first-load import.

Two failures seen on the way, both mine, both fixed in code or in a stale pin, not by loosening:
- Fault 2: `tests/platform/solverRaceSolutions.test.mjs` pinned `usedKeys,` as the last argument of the swap call. The behaviour (the swap draws against every other round's keys) is intact; the pin now says that, and I broke the swap to check it goes red.
- Fault 4: `toolDirectionsNameKeyboardRoute.test.mjs` (AX32) caught my new "Drag it" note naming no keyboard route. The note now names it. The code was wrong, the test was right.

## What each fault was

1. A correct solve counts (reproduced). Not about step count: `gradeSolverRaceRelation` (`functions/shared/solverRaceEquivalence.mjs`) read the answer side only if it was a plain number, so an isolated answer with arithmetic left on it (`x = (20-5)/3`, `x = 2-4 OR x = 2+4`, a compound `2-4 <= x <= 2+4`) was marked wrong, though the workspace calls it solved and says simplifying is optional. A letterless chunk with an operator is now read as its value. Wrong values stay wrong. Seen, left: the linear-inequality grader accepts `2x < 10` as correct (an existing test pins that).
2. Same equation back to back (reproduced, 721 repeats in 6,000 simulated plans, all in literal-equation races of 15 or 20 rounds). The family ran out of new equations and the last resort returned the first draw. The planner and the dry-run swap now pass the neighbouring rounds' equations.
   What governs variety: 56 catalog structures (14 linear, 10 literal, 8 each of inequality, absolute equation, absolute inequality); `difficultyPlan` bands (first 40% foundation, to 70% developing, then advanced, last round challenge); numbers drawn from a room seed; variety enforced only inside one match (`usedKeys`), never across games. Thinnest: literal equations (fixed shapes, a letter rename, no numbers).
   Proposed, not built: more literal structures with a numeric parameter; avoid the same structure kind twice running when the family has others; wider numbers by band; remember each class's last game's keys.
3. Auto-submit. `QuestionEngine` opt-in prop `autoSubmitWhenSolved` (default off), set only by the Live Challenge round; sends once per finished work through `performSubmit`; never work the shared check marks wrong. Pure rule in `src/platform/interaction/autoSubmitWhenSolved.js`.
4. Click without a drag. `endPointerDrag` in `StepByStepAlgebraCore.jsx` treated a release with no zone as a wrong drop (shake, which also calls `onSlip`). A press is a drag after 6 px of travel (`src/platform/interaction/dragIntent.js`); a click gets a plain note that names the keyboard route. That one component is the step solver wherever it is used.
5. Can't Be Determined. In Systems Rush the kind had a deliberate `between` variant (crossings in view at quarter and third points). Removed; `pastEdge` runs from Easy up for solution questions; the fallback system and the words (setup screen, answer button, preset, reading guide) say off the graph. `SYSTEMS_GENERATOR_VERSION` 1 to 2 (the file's own rule): a Systems Rush room created before deploy refuses to continue. Tests that pinned the old design were changed to pin the new rule; unreachable "between grid lines" wording remains in `systemsRush.mjs` (`systemRightWords`, `systemTapNote`) and could be removed later.

## First task (calculator, grades 6 and 7)

Answered above.
