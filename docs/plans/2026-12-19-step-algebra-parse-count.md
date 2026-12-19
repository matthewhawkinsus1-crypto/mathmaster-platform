# Next to Step Algebra: 302 parses, and what the student waits for

**Date:** 2026-12-19. **Read at:** `origin/main` `fb879ab`. **Lane:** integrator housekeeping
(a follow-up to PERF-DRIVER).

This is a read-only report. No product code was changed. Every product edit described below was made
only in scratch builds outside the repository (`dist-harness/`, git-ignored) and was reverted at once.

**The finding.** `tests/browser/teacherWorkflow/studentRuntimePerformance.mjs` runs in counts mode
with `PERF_DIST`, which needs the PERF-DRIVER fix to finish. On both devices it reports:

> Next to Step Algebra ran mathjs parse 302 times (budget 100)

The budget is `STEP_ALGEBRA_FIRST_RENDER_BUDGET = { simplify: 5, parse: 100, clientParse: 0 }`
(driver, line 222), set by #552 on 2026-11-18.

## In one paragraph

About two thirds of the parses come from the **worked example** for this question. On every render
QuestionEngine works out "Try a similar one": it builds a sibling equation and plays it, move by move,
on the Step Algebra solver. It does this inside a `useMemo` that runs while the question renders, so
the work sits in front of the question appearing. The example is built whether or not the student
ever opens it. It costs **about 260–315 ms on the Chromebook profile (4× CPU)**, out of one long task
of 570–640 ms, and the question is on screen about 0.7 s after Next. A student feels that as a
noticeable pause on Next. The count first went over the budget with **#600**, merged 2026-11-22 as
`a1b4b97d9`. Just before that merge the window parsed 92 times with 5 simplifies; at the merge it
parsed 302 times with 62 simplifies.

## Where the parses come from

**How I measured.** I made a scratch build (unminified, not committed) in which
`functions/shared/algebra/safeMath.mjs`'s `parse` records `new Error().stack` for each call. A copy of
the driver pressed Next to the Step Algebra question and kept the calls made until "Target: isolate x"
was on screen: **302** of them. They parse only **24 distinct texts**. The most frequent are `10`
(33 times), `2 x` (31), `8`, `6`, `12`, `x`, `3x - 5` (20) and `2x - 4` (19). Many of these are the
worked example's sibling equation, not the question's own `3x − 5 = 10`.

| Share | Call path |
| --- | --- |
| **≈ 202** (≈ 166 seen under `workedExampleFor`; the stack depth was capped at 10 frames) | `QuestionEngineBody` → `useMemo` (`similarExample`, `src/QuestionEngine.jsx:2200`) → `workedExampleFor` (`src/platform/supports/workedExample/examplePlayer.js:422`) → `familyReplay` (`:258`) → `stepAlgebraMovesFor` and `replayStepAlgebra` (`stepAlgebraReplay.js:305`, `:202`) → `playReplayMove` / `applyReplayMove` → the solver (`functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs` and the algebra engine it bundles): `getEquationAnalysis` → `getLinearForm` → `evaluateAt`; `isSolvedEquation` → `expressionIsVariable` → `simplifyExpression`; `applyBalancedOperation` → `nodeComplexity`, `structuralCancellation`, `expressionToLatex` |
| **≈ 84** | the question's own board: `StepByStepAlgebraCore.jsx` (`detectStructureTools` → `detectFactorableLists` / `detectDistributableGroup` → `splitAdditiveTerms` → `readsBackAs`; and `getSuggestedMove` → `getEquationAnalysis`) |
| **≈ 16** | stacks too deep to attribute; they end in `readsBackAs` → `splitAdditiveTerms` → `structuralCancellation`, the same solver |

The two other lines of the driver's report:
- "parse 18 after it" is the idle steps.
- "simplify 0" does **not** mean nothing is simplified. Since #624 (2026-11-27, `simplifyFirstMatch.mjs`),
  safeMath's instance simplifies through MathMaster's own `_simplify`. The driver's simplify counter
  watches only `node_modules/mathjs/…/simplify.js`. In this window `simplifyFirstMatch.mjs`'s helpers
  ran about 290,000 times (`isNodeOf`), so **the budget's simplify line has been blind since #624**.

## Since when

The repository clone was shallow at #740, so I unshallowed it before running `git log`.

- `STEP_ALGEBRA_FIRST_RENDER_BUDGET` with `parse: 100` came in with **#552** (`0de9cb02a`, 2026-11-18).
- The eager `similarExample` memo came in with **#594** (`6d3512ba4`, 2026-11-22). That was a worked
  example in "steps" form for this question: cheap.
- **#600** (`a1b4b97d9`, 2026-11-22, `fable/worked-examples`) added `familyReplay`,
  `stepAlgebraMovesFor` and `replayStepAlgebra`: the replay played on the solver.

I ran each commit's own driver against its own production harness build (chromebook, counts,
`PERF_DIST`). The `ready` and long-task figures in this table are from counts runs. Coverage slows
that window, so they are only for comparing the two rows with each other.

| Commit | Next to Step Algebra, on screen | ready | long tasks |
| --- | --- | --- | --- |
| `2550a495b` (main just before #600) | simplify **5**, parse **92**: within budget | 1308 ms | 224 ms |
| `a1b4b97d9` (#600 merged) | simplify **62**, parse **302**: over budget | 1658 ms | 538 ms |

Since #600, the first-parent history of main has touched these paths only in #827
(`fe53d8aa`, 2026-12-19, Step Algebra click handling). The paths are `src/platform/supports/workedExample`,
`src/platform/supports/families`, `src/StepByStepAlgebraCore.jsx`, `functions/shared/algebra` and the
harness lesson. The count is the same 302 today.

Nobody saw it because the driver is run by hand only (PERF-DRIVER), and since early December it
stopped at the hint before printing its findings.

## Would a student feel it? Yes

The driver's profile mode on main (production build, 4× CPU, two runs per device) gives the inclusive
CPU time in the Next window:

| Device | Run | ready | Long task | `workedExampleFor` | of which `familyReplay` |
| --- | --- | --- | --- | --- | --- |
| Chromebook 1366×768 | 1 | 720 ms | 630 ms | **310 ms** | 297 ms |
| Chromebook | 2 | 678 ms | 569 ms | **261 ms** | 247 ms |
| Phone 390×844 | 1 | 821 ms | 641 ms | **315 ms** | 299 ms |
| Phone | 2 | 775 ms | 640 ms | **278 ms** | 265 ms |

Timing runs without the profiler give 604–648 ms ready and long tasks of 496–530 ms on the Chromebook.

So roughly **40–50 % of the one long task between Next and the question appearing is the worked
example being built**. It all runs inside `QuestionEngineBody`'s render, and the student may never open
the example. On a real Chromebook that is a quarter to a third of a second added to every Next onto a
Step Algebra question that offers an example, with the page unresponsive meanwhile.

## The smallest fix I can see (not made)

**Take the replay off the render path. Do not change the solver.**

1. **The cheap form first.** In the `similarExample` memo (`src/QuestionEngine.jsx:2200`), call
   `workedExampleFor(…, { asReplay: false })`. That path already exists: `lessonExampleContext` uses it
   to ask whether a question has an example "without playing it on the engine"
   (`examplePlayer.js:437-439`). It answers whether there is an example, and its prompt, from the
   sibling's text, with no solver moves. Everything that needs only that keeps working:
   - "Try a similar one" being offered (`similarOffered`, `:2584`)
   - the Spot-the-mistake gate (`:2217`)
   - `PracticeLikeThis`'s `avoidPrompts` (`:3393`)
2. **The full replay after the question is on screen.** Build it in idle time, in an effect with
   `requestIdleCallback` (or `startTransition`) and kept in state. That is the same move #552 made for
   Simplify's parts and the client parser.
3. **The two places that need the replay itself wait for it:**
   - `shownExample` (`:2302`): when the student opens the example. If they press before idle time
     comes, build it then, synchronously, which moves the cost onto that press.
   - `exampleOpensByItself` (`:2281`). On a Classwork fade turn it reads the replay's `handOverAfter`,
     so it should use the replay once it exists. An example that opens by itself then opens a frame or
     two later, which nobody sees.

What I tried in a scratch build: `asReplay` true only where the example could open by itself (a new
skill or a fade turn) or once the student opened it. **That did not help on this question:** the parse
count was still 302, because the harness question qualifies as a possible auto-open. A first version
that also listed `similarOpen` in the memo's dependencies made it worse, at 432 parses, because it
rebuilt the replay when the example opened. So a flag is not enough here: the replay has to move to
idle time, as in step 2.

What I would not do as the first fix:
- Cache `safeMath.parse` by text. Only 24 distinct texts make up the 302 parses, so a cache would
  cut the count sharply. But mathjs nodes are mutable, so a cache needs frozen trees (as
  `simplifyRulesParsedOnce.mjs` does), and the parser is shared with server grading
  (`functions/shared/serverGrading`). Too close to grading for a performance fix.
- Raise the budget. The cost is real, and a student waits for it.

After the fix the board's own ~84 parses plus ~16 others remain, close to the 100 budget. That number
is worth re-reading once the fix is in, before anyone settles the budget.

## Also owed (not done)

- **The budget's simplify counter.** It should watch `simplifyFirstMatch.mjs`'s `_simplify` as well
  as mathjs's own; it has read 0 since #624. This is a test-only change in the driver's
  `MATHJS_CALLS`; I did not make it because it was not asked for.
- **Not verified:** that the deferred example plays the same slides as today. The fix above keeps
  `workedExampleFor`'s output unchanged and changes only when it runs. Its tests are
  `tests/platform/*workedExample*` and `*examplePlayer*`; check them, and check the Classwork
  auto-open and fade-turn journeys.
