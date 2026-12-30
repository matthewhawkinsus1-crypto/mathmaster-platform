# Lane: fewer answer choices keep the right one

**Base:** `564ac79e69c60e017712e38ba2e899caff833635` (tree `544efecc0c01`), the tip of `claude/lane-after-release-set` at 18:28 UTC on 30 December. One patch, behind a switch that is off, owner-gated, not applied.

| Patch, in `slice-patches/lane-reduced-choices/` | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| `1-REDUCED-CHOICES-KEEP-THE-RIGHT-ONE` | `3b3a8e386027d0bfe30b848ca7ba3b306f51bbe1e3f645bde895ade009f46dbe` | `544efecc0c01` | `a3dd8169a65d` | whole suite under way; not audited |

What it does, who meets the fault today and what a student part-way sees: [README](../../../slice-patches/lane-reduced-choices/README.md).

## Run and not run

- The new test: 7 of its first 10 parts were red before the cure; 11 of 11 after. All 16 breaks turn it red.
- `switchLedger.test.mjs`, the support record tests and the graders' support test: 45 of 45 with the new one.
- Two exact builds, off: byte for byte the same.
- The switch ledger, in one step from `9c9f13f819e7`: my four hunks are boxed. The base itself is not at 0 (two hunks with no box and four records gone, all in `pathReleaseManifest.generated.js`), and mine differs from it only by my own.
- The full lint passes.

**In work:** the whole suite, `tests/platform` and `tests/tools`, with both `npm ci` fresh.

**Not run:** the browser jobs, the emulator suites. No screen was looked at.

## Question for the owner

1. May a student with reduced complexity keep the right answer choice and one other, in place of the first two whichever is right? Recommendation: yes.
