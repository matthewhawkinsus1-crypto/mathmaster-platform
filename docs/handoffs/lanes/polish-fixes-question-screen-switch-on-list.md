# The tests that must move with the switch-on release (Q921)

For the integrator, asked for by the lanes lead, 31 December 2026. **A list, no patch.** Tried in scratch on bare main `39c9edb0c258`, the whole unit suite with `tests/tools`: 2,901 files. Each file with a red test ran again on the same main with nothing turned on.

## Run 1: `MOVING_EXPLANATIONS` alone

One line changed: `functions/shared/learningDesignSwitches.mjs` line 41, `false` to `true`. Tree `aa2d54d1441f`. 27,246 tests, 27,238 pass, **6 fail**, 2 skipped; lint 0. With nothing turned on the same three files pass, 20 of 20.

**Holds the switch off, must move with it: all 6.**

| File | Test | What it needs |
| --- | --- | --- |
| `tests/platform/movingExplanationsOff.test.mjs` | "the switch is off as shipped, and the build is given the same constant" | says that it is on |
| the same | "off, a replay carries nothing to move" | runs with the switch off by itself (`globalThis.__MOVING_EXPLANATIONS__ = false`), so that off stays tried |
| the same | "off, the player draws the still lines and none of the moving picture, even if handed the parts" | the same |
| `tests/platform/stepAlgebraReplayOnce.test.mjs` | "every Step Algebra example plays byte for byte as it did before" | see below |
| the same | "played a second time, in another order, every example is still the same" | see below |
| `tests/platform/switchLedger.test.mjs` | "every switch the code ships has a row in the ledger, …" | the row of `MOVING_EXPLANATIONS` in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` says "on" |

**The two in `stepAlgebraReplayOnce.test.mjs` are no fault of the mathematics.** They compare each of 922 examples with a stored mark. On, a step also carries how it moves (`stage`), and 857 marks differ. With `stage` alone taken out, **all 922 are byte for byte what they were.** So the stored marks need not be made again: the test can take `stage` out before it compares, or run with the switch off by itself.

**Anything else: none.**

## Run 2: `MOVING_EXPLANATIONS` and `CLASSWORK_NOTES`

Running.

## Not run

Browser jobs, emulator suites and the first-load budget with the switches on.
