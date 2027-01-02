# Goal setting, whole: the patches of this lane

Base: `claude/monday-6-7-last`, commit `f70b8c2cfa22`, tree `261cd45ad920`. Apply in order with
`git apply --index`. The map of what existed first is `MAP.md`.

| Patch | sha256 | Tree after it | New behaviour |
| --- | --- | --- | --- |
| `00-CARRIED-EARLIER-GOAL-SCREENS.patch` | `b9c4ae6c8bdb223bca9d90f530b19d274fe9a6c722710acecd4810e62585be36` | `f403fa2c1772` (without this folder) | none: the earlier lane's E1 to E3, joined |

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
