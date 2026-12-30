# One ordered set for the after-release line

Cut on `claude/lane-after-release-set` at `4be36a3b6` (tree `876ccf5dc8ba`), 30 December, by the integrator's order. **Nothing here is merged or deployed, and no stored work is marked again.** Row 324 has the owner's yes (Q316). Every other one waits for it.

Apply in this order. The third column is the tree after that patch.

| Patch | sha256 | Tree after | What a student or teacher sees |
| --- | --- | --- | --- |
| `1-ROW-549.patch` | `7a03c14f918d` | `8e04df208915` | `\|x-3\|/2`, typed as the teacher keyed it, is right |
| `2-ROW-554.patch` | `130678b0e348` | `8ffcbfcb3ef6` | The Polynomial Workshop reads 3/2 in a coefficient list |
| `3-ROW-555.patch` | `52a3552c3b55` | `a55d3964494e` | Domain and range, intercepts and excluded values read 3/2 |
| `4-ROW-556.patch` | `27f09a86ac4e` | `70bd21d0b053` | A tool's number box takes 2/3; it was turned into 23 |
| `5-ROW-412-LAPTOP.patch` | `d79138061043` | `1cb1b420379d` | At 200% text on a laptop the button bar does not cover the answer box |
| `6-ROW-324.patch` | `33a748beb182` | `48aaeb97ea93` | Refused work is not blamed on a closed assignment |
| `7-TOOL-SAMPLE-NEVER-GRADED.patch` | `c2abba9b9274` | `03bb8558b3f2` | Import and Pre-Flight refuse a question whose numbers the tool cannot read. The student's half is behind `refuseToolSamples`, off |
| `8-ROW-343-TEST.patch` | `39152a57139c` | `980d9502db8a` | Nothing: one test |
| `9-SIGN-ROUNDED-CANDIDATE.patch` | `4d4361a9c707` | `547d670380e0` | 0.667 for 2/3 is a solution, not "extraneous" |

Patches 1 to 4, 7 and 9 need a Functions deploy, with or before Hosting.

## The two read-only counts, on their own

On the same tip: `count-1-stored-questions.patch` (`53b6c3e319dc`, tree `cdf04fe1e229`), then `count-2-fraction-sum-keys.patch` (`3e90ffd69251`, tree `009c33c0a853`). The app loads neither. Only the owner's terminal runs them.

- Patch 7 already holds the first count. If the pair lands first, use `7b-TOOL-SAMPLE-AFTER-THE-COUNTS.patch` (`b34a837caec0`) in place of 7.
- Both ways end in the same tree, `620afb99557c`: the nine and the second count, or the pair, 1 to 6, 7b, 8 and 9.

## What the recut changed

- **549, 554, 555, 412:** joins only.
- **556:** the inverse lab's line after a miss is new on main and read a typed 1/2 as no number. It blamed the wrong thing and did not name an empty inverse box. Fixed, with a test.
- **324:** the two new states on main (held, blank) are kept.
- **Tool sample:** `requireStepWork` is gone from main, so it is gone here. Four new question fields have their rows. Two test questions name their model, which Pre-Flight now asks for. Main now holds an old plain-text answer, or none, with the switch off too; the test says so. Plane Space, calculator techniques and place-a-point (all off) are not in the list of fields. The first two have import checks of their own; place-a-point has one in the Path bank only.
- **9 is new.** The decision is asked of the exact candidate that the typed one is a rounding of. One line of `signSolutionAnalyzerSmallValues.test.mjs` had the fault written in as right, and is corrected. Three of its four tests fail without the mend. A student who wrote "extraneous" for a rounded real solution goes from right to wrong.

## Checks

Each patch's own test passes, and the switch ledger exits 0 after each. The full run is going on tree `620afb99557c`.
