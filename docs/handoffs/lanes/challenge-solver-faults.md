# Lane challenge-solver-faults: status

Branch `claude/lane-challenge-solver-faults`. Nothing here is a pull request, a merge or a deploy. The work is one stacked chain of six commits on main `f27e5a596b76f9d25d32e1751a20c610b0ee1a0b`, each applying on the one before; a patch per commit is in `slice-patches/` (`git am` them in order). The lane branch carries the patch files and this page; the chain's commits are the ones named below. One shared ledger note, `docs/plans/switch-ledger/notes/challenge-solver-faults.md`, has a section per commit.

## The chain

| # | Change | Patch | Base | Commit | Tree | sha256 | Ledger box |
| - | ------ | ----- | ---- | ------ | ---- | ------ | ---------- |
| 1 | A correct solve counts (FAULT1) | `CHAIN-1-FAULT1.patch` | `f27e5a596b76f9d25d32e1751a20c610b0ee1a0b` | `d7930709f23f355cb572eb68e7605fbb66aa258d` | `f587f4c17f35bb0a3c1d5b47f8fc15a9b14e9aeb` | `282421274dd33a868efed7ef26c7cfcec458aa88a4546830715fd5ce248e3817` | d |
| 2 | Never the same equation twice in a row (FAULT2) | `CHAIN-2-FAULT2.patch` | `d7930709f23f355cb572eb68e7605fbb66aa258d` | `093ada4db5a95e9366c74b871c37b286065c9544` | `a7e87f5a518b98ea360daffcbcfe9dc6b3ab6459` | `c0abff51cf257e5e54e02b0fd87f1d2d9d32751ce1a0d358450dc6c6284aff80` | d |
| 3 | Solved form for inequalities (INEQSOLVED) | `CHAIN-3-INEQSOLVED.patch` | `093ada4db5a95e9366c74b871c37b286065c9544` | `d585b14b40480a95c34211073b1572391b6bf233` | `e1708528eeac2650f3e8ffe73591ec4fabb2c227` | `205676bd6739fee0801681732257c4b7a5503b32c59a09498227a29542e1776f` | a |
| 4 | Submit by itself when the variable is isolated (FAULT3) | `CHAIN-4-FAULT3.patch` | `d585b14b40480a95c34211073b1572391b6bf233` | `334a8653bf56ff51568e8f9ac71ecd24267cb7c7` | `71a084974310f35b51c22ede75641da69f145953` | `c988916058f1b7932c16794d27f987914f805cb32e484c8ce48ff8a2d8999ffa` | d |
| 5 | A click without a drag is not a wrong answer (FAULT4) | `CHAIN-5-FAULT4.patch` | `334a8653bf56ff51568e8f9ac71ecd24267cb7c7` | `8b7ed5be08d405c24835fe27e59a8a39d16ef102` | `0bc7fc7f8f7443a7520381326f36a344c9b02c46` | `5d1d484085e05fb4be53d0bf52243dbde097d8b5658a248a8d25cff3fe41de95` | d |
| 6 | Can't Be Determined only off the graph (FAULT5) | `CHAIN-6-FAULT5.patch` | `8b7ed5be08d405c24835fe27e59a8a39d16ef102` | `2653483b193784f182c85531ecdf4b04fc9e3a68` | `c4e9957c9b013ed2e389fd8a3441ede114fdfd70` | `bad9d667562ff09dd2aa5fae1d1c41b7bfbcd3b7818d3e0732cfd67d3340ad8d` | a |

Order note: INEQSOLVED is commit 3, ahead of auto-submit, so an unisolated inequality (`2*x < 10`) is never sent for a student.

## What each was, and what the audits changed

1. **A correct solve counts.** Not about step count: `gradeSolverRaceRelation` read the answer side only if it was a plain number, so `x = (20-5)/3` was wrong. A letterless chunk with an operator is now read as its value (12 significant figures, a division by zero is no value, literal equations not folded). Audit-confirmed; the audit's near-miss pin is in (`x = (20-4.988)/3` refused; two significant figures turns it red).
2. **Same equation back to back.** 721 repeats in 6,000 simulated plans, all in literal races of 15 or 20 rounds. `previous` is passed by both planner branches and the swap (the swap also passes the round it replaces). Audit changes folded in: the swap test now fails on the old last resort (the first draw is the neighbour), the mixed branch's `previous` is pinned (and the test says why a behaviour case cannot reach it), and the swap excludes the replaced round.
3. **Solved form for inequalities** (owner's decision, 17 Dec). Linear inequality answers and each branch of an absolute-value inequality answer count only when the variable is isolated; arithmetic on the other side still counts; either side may hold the variable with the direction right. Only the Solver Race grader changes (pinned: Inequality Rush, assignments and Path graders are untouched). The "established full answer" pin and the absolute-value `or_closed` full-credit pin are rewritten to the new rule, and say so. The workspace's "complete" already required a solved relation, so the screen never said "solved" for `2*x < 10` (tests hold it, an OR branch included).
4. **Auto-submit.** Audit changes folded in: an explicit tool list (step algebra only), a positive verdict only (complete AND `isCorrect === true`; a fake tool is never sent), the button's own refusals as one shared predicate (scaffold guards included), a 500 ms visible "Solved — sending your answer…" moment that an edit cancels, and a browser driver (`tests/browser/liveChallengeAutoSubmit.mjs`) for solved → note → one send, unsolved not sent, a screen that did not ask unchanged, a failed send keeps Submit. The delay: long enough to see the finished answer and still Undo, short against a round of a minute or more. The owner will want to look at it live.
5. **Click without a drag.** A press is a drag after 6 px of travel. A click arms tap-to-place, which already says what to do next, keys included; I removed my own note so the student reads that one. Browser driver (`tests/browser/stepSolverClickNotDrag.mjs`, red on main): a click and a 3 px wobble do not shake, Enter does not, a 60 px drag onto nothing still does.
6. **Can't Be Determined.** The between-grid-lines variant is gone; pastEdge runs from Easy up for solution questions. Audit changes folded in: the settings check refuses a question none of the chosen kinds can ask (a teacher's sentence, with a test, and a test that the table matches the generator's catalogue), and a pin on `SYSTEMS_GENERATOR_VERSION` 2. Release note in the ledger note: a live room at the release refuses to issue or grade.

## Seen, left alone, and proposed (not built)

- FAULT2 variety, proposed: (a) more literal-equation structures with a numeric parameter (the family has ten shapes and three letter sets); (b) avoid the same structure kind twice running when the family has others; (c) wider numbers by band, so challenge is not just one more step; (d) remember a class's last game's keys, so game 2 does not open on game 1's equations. What governs variety today: 56 catalogue structures (linear 14, literal 10, inequality 8, absolute equation 8, absolute inequality 8), the band plan (first 40% foundation, to 70% developing, then advanced, last round challenge), numbers drawn from the room seed, and uniqueness only inside one match.
- A Systems Rush room open at a release: the smallest option that lets it finish on its old version is to keep the old generator as a frozen copy (`systemsGeneratorV1.mjs`, verbatim, ~850 lines) and have `liveChallengeFunctions.js` (the `{ version, generate, publicQuestion }` at the systems rules loader) pick the generator by the room's stored `generatorVersion`. Cost: one duplicated file to carry until no room can still be on version 1. Not built; the lead's word first.

## Gates

See the end of this page; filled in as each run finishes.

## First task (calculator, grades 6 and 7)

Answered by message; NOCALC is the next patch after this chain (the lead's ruling: ships switched on, one folded constant, both states tested), then DEADFN.
