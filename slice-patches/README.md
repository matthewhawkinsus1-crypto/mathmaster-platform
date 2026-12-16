# Slice patches, for the lead to apply

Apply a patch with `git am` on a checkout of its base, then confirm that `git rev-parse HEAD^{tree}` equals the tree below. This folder is not for the spine; remove it once the slices are open. No pull-request branch is pushed for M until the owner says yes: M is outside his standing yes.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| M | `46d2f70e7464297fd3bde24c61ab669c9a8c0cf8`: K at `f4414c760` (#791: `main` `3170010e9` + K, on H at `589f09e14`) merged with H3 `460242c2a` (#783), a clean merge | `67c9bf9bb4a5340584c6935423d34a5ba8f45021` | `db3af6f7b6ef11f0600e3efe961e527f0561e3a3` | `de2d18d0ce594fc4184f058d89f5fefc88f7ab71ead1446dcae179698a417c32` | one commit, made with `git format-patch --binary`: the two-district draft rules and the flag tool (below) |

## M: the two-district draft rules and the flag tool

**What it is.** 18 files, +3150/−198: three plan pages, the draft rules (`firestore.rules.district-draft`), the flag tool (`scripts/set-district-rules-flag.mjs` and `scripts/lib/districtRulesFlag.mjs`) and their tests. Nothing under `src/` or `functions/`, and no ledger records. `firestore.rules` itself is unchanged, so nothing changes for today's district.

**Agreed with the lead:** the spine's `districtCheckCoverage` helper (1a), and the flag tool's line in `operatorToolDefaults` (1b). P and Q's entries ride with P and Q: `classJoinedAt` in the draft; `weeklyPathClassWeekGoals` and `districts/pilots*` in the seeds and the enforced table. `pilotRecordRules` stays with Q. The `src/` detector (test 106) is split out to N. The draft's `modelingLabDefinitions` block is `main`'s; decision 74's rides with the lab work.

**The enforced table** (`tests/rules/districtIsolationMatrix.enforced.expected.json`) is the one these rules and seeds generate: no P or Q rows, and `main`'s `modelingLabDefinitions` rows. An earlier cut carried those slices' rows; the regenerate-and-compare check caught it.

**Checked on the slice head** (`67c9bf9bb`), every step exit 0:
- the isolation tables, regenerated with the flag off and on, then `git diff --exit-code`: clean;
- the draft manifest, regenerated: no diff;
- `test:rules` 366 pass, 0 fail; `test:platform` 21,060 pass, 0 fail; lint 0 errors;
- the function manifests against `3170010e9`: `functions` 267 and `functions-path-admin` 4, every definition identical;
- `check-text-pinned-tests`: nothing beyond the baseline;
- the build passes, and there is no change under `src/`, `vite.config.js` or `index.html`, so the first load is the base's.

**Where M meets K2.** K2 is coming on #791: `anchorsOf` moves to `functions/shared/assignmentAnchors.mjs`, and it adds a line to the January switch order. `docs/plans/2026-12-14-january-switch-order.md` is in both. M creates that page (all 60 lines; it is not on K at `f4414c760`), so K2's line lands in a page M adds whole: expect a small text merge there, and nowhere else. M touches no file under `functions/`.

**Status (the lead, 2026-12-16):** the audit took M at `67c9bf9bb` (TAKE). It waits for the owner's yes. It will be re-cut on K's final head (#791, getting K2 and `main` `ae250b639`), with the January page taken from the spine once that page has settled; the patch above is the cut the audit read.

**The audit's merge-order notes:**
- The draft must take P's `classJoinedAt` and decision 74's strict `modelingLabDefinitions` rule in the same pull request that brings each to the deployed rules.
- `operatorToolDefaults` needs `purge-students` back now that #789 is on `main`: the union of both lists.

## Parked, not in M

For a later rules slice (the audit's note): the browser's assignment **create** rule could refuse `archivedBy`, `unpublishedBy` and `lifecycleHistory`, and `archived`, `archivedAt`, `unpublished` and `unpublishedAt`, without breaking anything: Duplicate destructures them out. It must never refuse `recoveryContent`. No code yet.
