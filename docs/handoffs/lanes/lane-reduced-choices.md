# Lane: fewer answer choices keep the right one

**Base:** `564ac79e69c60e017712e38ba2e899caff833635` (tree `544efecc0c01`), the tip of `claude/lane-after-release-set` at 18:28 UTC on 30 December. One patch, behind a switch that is off, owner-gated, not applied.

| Patch, in `slice-patches/lane-reduced-choices/` | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| `1-REDUCED-CHOICES-KEEP-THE-RIGHT-ONE` | `00a7f415b877af2dd38896b6da5a9a0eb9b85113375f5cc3bedc863bb85dc1ca` | `544efecc0c01` | `741378df108a` | whole suite under way; with its auditor (audit two) |
| `2-JOIN-WITH-TRACK-17` | `d169af2479a6b910567ce5d2c609133083fc1ffbe2d6c639addd9729ff04d637` | `83b13403f812` | `a71673eb066d` | with its auditor; its own whole suite is owed |

It replaces the first cut (`3b3a8e386027`, withdrawn): the switch and the rule are now one file in `functions/shared`, by the lanes lead's ruling, so the screen and track 17's server module can call one copy.

What it does, who meets the fault today and what a student part-way sees: [README](../../../slice-patches/lane-reduced-choices/README.md).

## Run and not run

- The new test: 7 of its first 10 parts were red before the cure; 12 of 12 after. All 17 breaks turn it red.
- `switchLedger.test.mjs`, the support record tests and the graders' support test: 46 of 46 with the new one.
- Two exact builds, off: byte for byte the same. First load, on: +18 / +564 / +564 bytes.
- The switch ledger, in one step from `9c9f13f819e7`: my four hunks are boxed. The base itself is not at 0 (two hunks with no box and four records gone, all in `pathReleaseManifest.generated.js`), and mine differs from it only by my own.
- The full lint passes.
- The join: track 17's tests of its module pass 35 of 35 with the switch off and with it on. Without the join, 1 is red off and 4 on. With the ledger test and this lane's own, 65 of 65.

**In work:** the whole suite, `tests/platform` and `tests/tools`, with both `npm ci` fresh.

**Not run:** the browser jobs, the emulator suites. No screen was looked at.

## Question for the owner

1. May a student with reduced complexity keep the right answer choice and one other, in place of the first two whichever is right? Recommendation: yes.
