# Lane: fewer answer choices keep the right one

**Base:** `564ac79e69c60e017712e38ba2e899caff833635` (tree `544efecc0c01`), the tip of `claude/lane-after-release-set` at 18:28 UTC on 30 December. One patch, behind a switch that is off, owner-gated, not applied.

| Patch, in `slice-patches/lane-reduced-choices/` | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| `1-REDUCED-CHOICES-KEEP-THE-RIGHT-ONE` | `a8e07025a43a47535b748dd0db71d7f0ab996c8313e37cd1c331fb9591155106` | `544efecc0c01` | `202ab3e94079` | **READY.** TAKE from audit two and from the Algebra II auditor; whole suite green |
| `2-JOIN-WITH-TRACK-17` | `61e48a4400e458abe6a1065c8eced41a57bb74e39d16cb4e149a651c5da6c2e7` | `c0c3e2158f27` | `d5df85618dce` | **READY.** TAKE from audit two; whole suite green |

It replaces the first cut (`3b3a8e386027`, withdrawn; so are `00a7f415b877` and `d169af2479a6`, which the audit read): the switch and the rule are now one file in `functions/shared`, by the lanes lead's ruling, so the screen and track 17's server module can call one copy.

What it does, who meets the fault today and what a student part-way sees: [README](../../../slice-patches/lane-reduced-choices/README.md).

## Run and not run

- The new test: 7 of its first 10 parts were red before the cure; 12 of 12 after. The audit's four cases were red too before the rule was mended. All 19 breaks of the rule and the 4 of the screen's lines turn it red.
- `switchLedger.test.mjs`, the support record tests and the graders' support test: 46 of 46 with the new one.
- Two exact builds, off: byte for byte the same. First load, on: +18 / +585 / +585 bytes.
- The switch ledger, in one step from `9c9f13f819e7`: my four hunks are boxed. The base itself is not at 0 (two hunks with no box and four records gone, all in `pathReleaseManifest.generated.js`), and mine differs from it only by my own.
- The full lint passes.
- The join: track 17's tests of its module pass 35 of 35 with the switch off and with it on. Without the join, 1 is red off and 4 on. 
- **On screen:** one number line in the real question screen on the sealed rig (its start ended in "proved"), with the switch off and on, with and without the plan. No page error.

**The whole suite**, both `npm ci` fresh, no failure on either tree:

| Tree | `tests/platform` | `tests/tools` |
| --- | --- | --- |
| Patch 1, `202ab3e94079` | 25,721 tests: 25,719 pass, 0 fail, 2 skipped | 2,165 pass, 0 fail, 0 skipped |
| The join, `d5df85618dce` | 25,756 tests: 25,754 pass, 0 fail, 2 skipped | 2,165 pass, 0 fail, 0 skipped |

The two skipped are the ones that need the emulator.

**Left as it is:** with the switch on, a question that has no choices gains an empty `choices` field. Nothing reads it. Mend it only if the patch is cut again for another reason.

**Not run:** the browser jobs, the emulator suites.

## Question for the owner

1. May a student with reduced complexity keep the right answer choice and one other, in place of the first two whichever is right? Recommendation: yes.
