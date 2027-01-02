# Goal setting, whole: the patches of this lane

Base: `claude/monday-6-7-last`, commit `f70b8c2cfa22`, tree `261cd45ad920`. Apply in order with
`git apply --index`. The map of what existed first is `MAP.md`.

| Patch | sha256 | Tree after it | New behaviour |
| --- | --- | --- | --- |
| `00-CARRIED-EARLIER-GOAL-SCREENS.patch` | `b9c4ae6c8bdb223bca9d90f530b19d274fe9a6c722710acecd4810e62585be36` | `f403fa2c1772` (without this folder) | none: the earlier lane's E1 to E3, joined |
| `01-CLASS-GOAL-CYCLE-SERVER.patch` | `52090252cd228682584f1e9401db5ad92433ac3b924d32e3c34946615d4064e3` | `3195116ec380` | a class goal cycle and its settings, server only, behind `GOAL_CYCLES` (off) |

## 00: what it is

The earlier goal lane's commits on `claude/lane-after-release-set`, picked in order onto the base:
`a98d527ae`, `531709d98`, `b0177f3ed`, `d53271b3b`, `a4a0c6216`, `1ebc522fd`, `2cb842c80`, `bede07bfc`,
`a1dd07684`, `4864fbd91`, `10501fc80`, `6d31bab28`. Four places needed a hand:

- `tests/platform/districtRequestCoverage.test.mjs`: the count of callables is the base's 256 plus one, 257.
- `src/components/student/MyMathPathProgress.jsx`: both import lines kept.
- two ledger record files: both sides' lines kept; one record that described a line the base does not
  have was dropped by `--write-pending --prune`.

Ran on it: `node scripts/switch-ledger.mjs --base f70b8c2cfa22` (19 hunks: 18 behind a switch that is
off, 1 no change, none without a box); `tests/platform/*oal*.test.mjs` with the request-coverage, ledger
and feature-gate files: 204 of 204. Not run on 00 alone: the whole suite, lint, the build, the emulator
suites, any browser job. They run on the stack (see the later rows).

## 01: a class goal cycle and its settings (server only)

New: `functions/shared/goalCycles.mjs` (the rule, the settings list and the switch `GOAL_CYCLES`, off),
`functions/lib/goalCycleStore.js`, two callables at the end of `functions/mathPathFunctions.js`
(`getClassGoalCycle`, `saveClassGoalCycle`), one server-only collection `classGoalCycles` with a deny-all
block in `firestore.rules`. Existing files changed: the `studentGoals` list in
`functions/shared/districtFeatureGate.mjs`, and four lists in tests (request coverage, tenancy inventory, the
rules manifest, the isolation seeds). No existing function changes what it does.

Who may call: the class's teacher of record only, by a verified address. Refused in the emulator: a student,
another teacher, a teacher of another district, the root administrator, a district administrator, a
coordinator, a former teacher, the teacher with an unverified address, someone signed out.

Tests written first and seen failing (module not found), then passing:
`tests/platform/goalCycles.test.mjs` (11). In the Firestore emulator: `tests/rules/classGoalCyclesRules.test.mjs`
(2 of 2) and `tests/integration/goalCycles.test.mjs` (7 of 7).

Ran: the near tests (249 of 249), the ledger against the base (every hunk boxed), oxlint on the changed
files (no new warning). Not run when this row was written: the whole suite (running), the build, the whole
emulator suites, any browser job. Not done: `classGoalCycles` is not in the root administrator's test-data
reset (a visible line with the switch off; a question for the owner).
