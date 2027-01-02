# Goal setting, whole: the patches of this lane

Base: `claude/monday-6-7-last`, commit `f70b8c2cfa22`, tree `261cd45ad920`. Apply in order with
`git apply --index`. The map of what existed first is `MAP.md`.

| Patch | sha256 | Tree after it | New behaviour |
| --- | --- | --- | --- |
| `00-CARRIED-EARLIER-GOAL-SCREENS.patch` | `b9c4ae6c8bdb223bca9d90f530b19d274fe9a6c722710acecd4810e62585be36` | `f403fa2c1772` (without this folder) | none: the earlier lane's E1 to E3, joined |
| `01-CLASS-GOAL-CYCLE-SERVER.patch` | `52090252cd228682584f1e9401db5ad92433ac3b924d32e3c34946615d4064e3` | `3195116ec380` | a class goal cycle and its settings, server only, behind `GOAL_CYCLES` (off) |
| `02-STUDENT-CYCLE-GOAL-SERVER.patch` | `35ae70b3a184d33d502e16cae60255d5afe55eae40fcdb46df21f26134186709` | `0be373d37be9` | a student's goal in the class cycle, four kinds, each with its figure and source; server only, behind `GOAL_CYCLES` (off) |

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

## 02: a student's goal in the class cycle (server only)

New: `functions/shared/goalKinds.mjs` (the kinds, the aims, each figure and its source sentence),
`functions/lib/goalFigureStore.js` (the reads behind a figure), the student half of
`functions/lib/goalCycleStore.js`, two callables at the end of `functions/mathPathFunctions.js`
(`getMyGoalCycle`, `setMyCycleGoal`).

Kinds: a skill (the earlier goal, unchanged rule), work turned in on time, weekly Path weeks, the score on the
next Test (the teacher leaves it off unless they turn it on). Practice minutes are not offered: the platform
keeps no record of minutes that a figure could honestly be counted from. A cycle goal takes no typed words.

Existing code changed, all of it reached only behind `studentGoals` (off):
`functions/lib/studentGoalStore.js` and `functions/lib/goalEvidenceStore.js` leave a goal that carries a
`cycleId` to its cycle (none exists with the switch off); `setMyGoal` refuses while the goal cycles switch is
on, so a class has one way to set goals.

Shared tables and pages brought up to date (each is checked by a test that failed until it was):
`tests/platform/districtFeatureGate.test.mjs` (the two student functions are student-called),
`tests/platform/districtRequestCoverage.test.mjs`, `tests/platform/tenancy/tenancyInventory.mjs`,
`tests/platform/districtStamping.test.mjs`, `tests/integration/callableIsolation/` (cases and table),
`tests/rules/districtIsolationMatrix.expected.json`, `scripts/lib/districtDataMapNotes.mjs` and the page it
writes, `docs/commercial/data-map.md`. Patches 00 and 01 left four of these behind; the whole-suite run
found them and they are fixed here, so the suite is only whole from 02 on.

Also here, a fix to patch 00: the six goal browser scripts carried from the earlier lane
(`tests/browser/goal*.mjs`, `studentGoal*.mjs`) opened a browser of their own; they now open the guarded one
(`tests/browser/guardedBrowser.mjs`), as `tests/platform/browserScriptsStayOnThisMachine.test.mjs` requires.
The scripts themselves have not been run since that change.

Tests written first and seen failing (module not found), then passing: `tests/platform/goalKinds.test.mjs`
(9). In the Firestore emulator: `tests/integration/goalCycleStudent.test.mjs` (13 of 13), with
`tests/integration/goalCycles.test.mjs` (7 of 7) again. Four behaviours were broken on purpose, one at a
time, and the emulator test went red each time (the earlier report counting cycle goals; the earlier
`getMyGoal` reading them; a held Test score shown; an excused piece counted).

Ran: the near tests and every table test named above (249 of 249); the ledger against the base (every hunk
boxed); oxlint on the changed files (no new warning); the three patches applied in order on a fresh checkout
of the base give tree `0be373d37be9`, the branch's own tree without this folder. Not run when this row was
written: the whole suite (one run on the stack through 01 was cut off by a time limit after about 12,000
tests; its nine failures are the ones fixed here; a full run on this stack is under way), the build, the
whole emulator suites, any browser job.

