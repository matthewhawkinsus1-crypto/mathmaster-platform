# The tests that must move with the switch-on release (Q921)

For the integrator, asked for by the lanes lead, 31 December 2026. **A list, no patch.** Tried in scratch on bare main `39c9edb0c258`, the whole unit suite with `tests/tools`: 2,901 files. Each file with a red test ran again on the same main with nothing turned on.

## Run 1: `MOVING_EXPLANATIONS` alone

One line changed: `functions/shared/learningDesignSwitches.mjs` line 41, `false` to `true`. Tree `aa2d54d1441f`. 27,246 tests, 27,238 pass, **6 fail**, 2 skipped; lint 0. With nothing turned on the same three files pass, 20 of 20.

**Holds the switch off, must move with it: all 6.**

| File | Test | What it needs |
| --- | --- | --- |
| `tests/platform/movingExplanationsOff.test.mjs` | "the switch is off as shipped, and the build is given the same constant" | `false` becomes `true`; the line that wants the global undefined goes |
| the same | "off, a replay carries nothing to move" | `globalThis.__MOVING_EXPLANATIONS__ = false;` at the top of the file, so that off stays tried |
| the same | "off, the player draws the still lines and none of the moving picture, even if handed the parts" | its own server is told so too: `define: { 'globalThis.__MOVING_EXPLANATIONS__': 'false' }` |
| `tests/platform/stepAlgebraReplayOnce.test.mjs` | "every Step Algebra example plays byte for byte as it did before" | see below |
| the same | "played a second time, in another order, every example is still the same" | see below |
| `tests/platform/switchLedger.test.mjs` | "every switch the code ships has a row in the ledger, …" | the row of `MOVING_EXPLANATIONS` in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` says "on" |

**The two in `stepAlgebraReplayOnce.test.mjs` are no fault of the mathematics.** They compare each of 922 examples with a stored mark. On, a step also carries how it moves (`stage`), and 857 marks differ. With `stage` alone taken out, **all 922 are byte for byte what they were.** So the stored marks need not be made again: the same line at the top of the file, `globalThis.__MOVING_EXPLANATIONS__ = false;`, is enough.

**Anything else: none.**

## Run 2: `MOVING_EXPLANATIONS` and `CLASSWORK_NOTES`

Two lines changed: line 41 and line 52 of the same file. Tree `8e1867fd4fea`. 27,246 tests, 27,237 pass, **7 fail**, 2 skipped; lint 0. With nothing turned on the same four files pass, 30 of 30.

**Holds a switch off, must move with it: all 7.** The six of run 1, and one more:

| File | Test | What it needs |
| --- | --- | --- |
| `tests/platform/classworkNotes.test.mjs` | "the switch is off as shipped, and every place that offers, saves or draws notes asks it first" | `false` becomes `true` in its first line; the rest of it passes |

In `switchLedger.test.mjs` the row of `CLASSWORK_NOTES` must say "on" too.

**Anything else: none.**

**Tried in scratch, with both on:** with the changes named in the two tables, each of the seven passes. Nothing was hidden behind a first failing line.

## Not run

Browser jobs, emulator suites and the first-load budget with the switches on. `NOTES_WATCH_IT` and the other notes switches are not on this main.
