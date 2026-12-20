# Step Algebra: where the time goes on Next (2026-12-20)

This is a read-only investigation, and nothing here is delivered. It asks what fills two long tasks:
- Next to the auto-open Step Algebra question (`next-to-tool`);
- Next to the Practice Step Algebra question, whose example does not open by itself
  (`arrive-practice-tool`).

The answer comes from CPU profiles, not from call counts.

## How it was measured

- **Build.** The driver's own production build (`vite.production.config.mjs`: minified, hidden source
  maps) of the WORKED-EXAMPLE-LAZY cut: main `0d98233` plus the lazy patch, head `dc742ee0`.
- **Devices.** Both of the driver's devices (Chromebook 1366×768 and phone 390×844), each at 4× CPU.
- **Profile runs.** 3 runs per device in `MODES=profile`. A scratch copy of the driver also saved each
  window's raw CPU profile (sampling every 200 µs) and a timeline trace of the same window.
- **Finding the long task.** The trace's `RunTask` events on the renderer main thread bound the long
  task. The analysis keeps only the samples inside the longest task that holds samples. Sampled time
  equals the task's length within 1 ms in all 12 windows.
- **Names.** Frames are read back to source through the build's maps
  (`tests/browser/support/cpuProfileNames.mjs`). A minified name is replaced by the source function
  that starts on that line.
- **Inclusive vs self.**
  - *Inclusive* is the time with the function anywhere on the stack. Inclusive times nest, so they do
    not add up.
  - *By category* gives each sample to the first category on its stack, in the order listed. Those
    rows add up to the task.
- **Tracing inflates.** Tracing and profiling together slow the page. The median long task on Next was
  659 ms under profile+trace, against 525 / 532 ms (Chromebook / phone) in plain timing runs.
  **Read the percentages.** The ms columns are ms under profiling.

## Next to the auto-open question: median long task 659 ms profiled (≈ 525 ms unprofiled)

Six runs (3 per device). Long tasks: 570, 781, 549, 677, 641, 1035 ms.

**Inclusive, our functions** (median ms, median share of the long task, range of shares):

| Function | ms | share | range |
| --- | --- | --- | --- |
| `QuestionEngineBody` render (includes the replay below) | 358 | 53% | 47–61% |
| `workedExampleFor`, the example replay, run in a `useMemo` while QuestionEngine renders | 312 | **46%** | 41–54% |
| `stepAlgebraMovesFor` (inside it) | 269 | 41% | 35–49% |
| Engine `simplifyExpression`, all callers (replay and board) | 249 | **36%** | 34–42% |
| — of which mathjs `buildRules` (the whole rule set rebuilt on every simplify call) | 79 | 12% | 10–15% |
| — of which the rewriting itself (`firstMatch` / `applyRule`) | 32 | 6% | 4–6% |
| `isSolvedEquation` | 126 | 20% | 16–24% |
| — `expressionIsVariable` (simplifies a side to compare it with `x`) | 123 | 19% | 16–24% |
| safeMath `parse` | 28 | 4% | 3–5% |
| React `commitRoot` (commit, layout effects, passive effects) | 152 | 24% | 22–27% |
| `StepByStepAlgebra`, the board's render | 52 | 9% | 7–13% |
| `gradeToolCheck`, the board's check in an effect | 21 | 3% | 3–4% |
| `questionHints` | 16 | 3% | 0–3% |
| `committedEquationFacts` read | 15 | 3% | 0–4% |
| `stickyHeightRef` → `offsetHeight` (a forced layout) | 12 | 2% | 0–5% |
| Garbage collector | 21 | 3% | 3–4% |

**By category** (each sample once, first match on its stack; median ms / share):

| Category | ms | share |
| --- | --- | --- |
| Engine `simplifyExpression` → safeMath.simplify → simplifyFirstMatch / mathjs | 249 | 36% |
| Component code under React (our components' own code, outside the engine) | 135 | 19% |
| React itself (render and commit machinery) | 65 | 10% |
| DOM calls under React (native: `removeChild`, `offsetHeight`, `checkVisibility`…) | 56 | 9% |
| Engine, other (operand, cancellation targets, term splitting…) | 58 | 8% |
| Replay and player, own code | 33 | 5% |
| Other shared code (graders, calendar…) | 27 | 4% |
| safeMath parse (outside simplify) | 22 | 3% |
| Garbage collector | 21 | 3% |
| MathLive | 4 | 1% |
| KaTeX | 0 | 0% |

**Layout and style inside the task** (trace `Layout`, `UpdateLayoutTree`): median 20 ms + 24 ms,
about 7%. These are counted inside the native DOM calls above when forced from script.

**KaTeX and MathLive are not where the time goes.** KaTeX has no sample in any of the six long tasks.
MathLive is 1%.

## Next to the Practice question (after WORKED-EXAMPLE-LAZY): median 184 ms profiled (≈ 121 / 126 ms unprofiled)

Six runs. Long tasks: 187, 145, 194, 343, 154, 181 ms. The example is not played here
(`workedExampleFor` is 2%, `stepAlgebraMovesFor` 0): the lazy patch does its job.

| Function | ms | share | range |
| --- | --- | --- | --- |
| React `commitRoot` | 85 | **46%** | 43–51% |
| `StepByStepAlgebra` render | 33 | 18% | 17–25% |
| `QuestionEngineBody` render | 25 | 14% | 13–17% |
| Engine `simplifyExpression`: all of it through `isSolvedEquation` → `expressionIsVariable` | 24 | 13% | 11–15% |
| `committedEquationFacts` read (calls `isSolvedEquation`) | 20 | 11% | 8–13% |
| `gradeToolCheck`, the board's check in an effect | 14 | 8% | 7–10% |
| `questionHints` | 7 | 4% | 4–6% |
| `stickyHeightRef` → `offsetHeight` | 7 | 5% | 0–10% |
| safeMath `parse` | 7 | 4% | 3–8% |
| Garbage collector | 9 | 4% | 1–6% |

By category:
- component code under React 32%;
- React itself 14%;
- DOM calls under React 13%;
- simplify 13%;
- other shared code 11%;
- engine other 5%;
- MathLive 2%;
- replay 2%.

Layout and style inside the task: 7 + 10 ms, about 9%.

There is no single large item here. The task is the board mounting:
- its render;
- its effects: the shared grader's check, and the committed-equation facts that ask whether the
  equation is solved;
- React's commit of it.

## Which one change would remove the most milliseconds

**From the profile.** On Next to the auto-open question, the largest item is the worked-example
replay, at 46% of the long task. It runs synchronously inside QuestionEngine's render:
`similarExample`, a `useMemo` in `QuestionEngineBody`, calls `workedExampleFor`, which plays the
sibling's moves on the engine.

Inside the replay and the board, simplify takes 36% of the task. Two things make it costly:
- **Repeats.** The same few texts are simplified again and again: 57 calls over 17 texts per example
  (the parse-count report).
- **Rule building.** mathjs rebuilds its whole rule set (`buildRules`/`canonicalizeRule`) on every
  call. That is 12% of the task on its own.

Three scratch variants, each one change, were built and measured (none delivered):
- **V1** keeps each text's simplified *text*, a string, in the engine's `simplifyExpression`. It holds
  512 texts at most, none over 256 characters.
- **V2** is V1, plus a short path in `expressionIsVariable`: a side whose text is exactly the variable
  is `true`, a lone number is `false`, and anything else is simplified as before.
- **V3** builds mathjs's default rule set once instead of on every context-free simplify call, inside
  `simplifyFirstMatch.mjs`.

All three pass the 81 engine, simplify, replay, player and safeMath test files: 862/862, the same as
the base.

**The replay alone, in node.** This uses the driver's own `rt-tool` question, compiled as the lesson
compiles it and passed through `asQuestionEngineReceivesIt`. It is the first call in a fresh process,
as on a first Next. 15 processes per variant, interleaved, at 1× CPU:

| Variant | First replay, median (range) | Saved | Replayed again |
| --- | --- | --- | --- |
| Base | 60.0 ms (49.3–78.0) | — | 5.4 ms |
| V1 simplify memo | 42.4 ms (37.4–67.5) | −17.6 ms (−29%) | 2.4 ms |
| **V2 simplify memo + short path** | **39.7 ms (33.4–77.9)** | **−20.3 ms (−34%)** | 1.8 ms |
| V3 rule set built once | 44.0 ms (37.1–72.2) | −16.0 ms (−27%) | 4.0 ms |

Every variant gives the identical example (the same sha256 of its JSON, `210606ef…`), and the same
result on a replay again. At the driver's 4× CPU, V2's saving is about 80 ms of the replay.

**In the browser.** Timing mode, 5 rounds, the four builds interleaved. Median longest task on Next to
the auto-open question:

| | Base | V1 | V2 | V3 |
| --- | --- | --- | --- | --- |
| Chromebook | 525 | 386 (−139) | 472 (−53) | 393 (−132) |
| phone | 532 | 436 (−96) | 434 (−98) | 481 (−51) |

The run-to-run spread is about ±100 ms (base Chromebook 412–595), so these single medians do not rank
the variants. Every variant lowers the median on both devices, and the node measurement is the
cleaner ranking. On the Practice step, no variant moves the task beyond its spread: base 121 / 126 ms,
variants 115–147 ms. Simplify is only 13% there.

### The one change: V2, the simplify memo plus the lone-variable short path

It removes the most work, about a third of the replay: ≈ 20 ms at 1×, ≈ 80 ms at 4×.

**Why it is lower-risk than the parse memo:**
- What is kept is a string, which no caller can change, so there is no clone and no re-check.
- `simplifyExpression` is already a function of `String(expression)` alone: safeMath's parse and
  simplify read only the text and the fixed configuration (shown for the parse memo).

**What it would take:**
- The same proof as the parse memo: survey, fuzz, parity, the grader tests. The engine is shared with
  the server, so the go-ahead for the engine is needed again.
- A test that the short path agrees with `simplifyExpression(x) === variable` for every side in the
  corpus, with mutation checks.
- The memory bound again: 512 strings of at most 256 characters, well under 1 MB.

**What it could break:**
- The short path claims that a lone variable simplifies to itself and that a lone number is never the
  variable. A variable named like a mathjs constant (`e`, `pi`, `i`) is where to look: `i` simplifies
  to itself as text, but the test must cover it.
- The text match is exact after trimming. `(x)` falls through to simplify as before.
- On the server it would make a grading call no faster or slower that anyone could measure, as with
  the parse memo.

**What it will not do:**
- It does not get simplify's call count to 5: it removes repeated work, not calls the driver counts.
- It does not help the Practice step: there the task is the board's mount and React's commit.

**The larger lever, which moves work rather than removing it.** Taking the replay out of
QuestionEngine's render, so the question paints first and the example is played in a following task
(when the example panel opens, or after the first paint), would take up to 46% off the Next long task,
about 240 ms of 525. It does not lower the total: a second long task of about the replay's size
follows. It also changes when the auto-open example appears. That is a design decision, and it is not
measured here.

**V3** (build the rule set once) saves about as much as V1 alone. But it changes
`simplifyFirstMatch.mjs`, which every grader's simplify runs through, so it reaches further for the
same gain.

## Files

Profiles, traces, the analysis scripts and the variants are scratch files, not committed.
- Driver output: `prof2/run.json`, plus the 12 raw profile+trace windows.
- `profan2.mjs` (task-bounded analysis) and `profagg.mjs` (medians).
- `timing.sh` and `timagg.mjs` (browser timing).
- `replaybench2.mjs` (node replay timing).
- `engine.v1`, `engine.v2`, `sfm.v3` (the variants).

They can be attached on request.
