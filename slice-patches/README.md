# Slice patches, for the lead to apply

Apply a patch with `git am` on a checkout of its base, then confirm that `git rev-parse HEAD^{tree}` equals the tree below. This folder is not for the spine; remove it once the slices are open. No pull-request branch is pushed for M until the owner says yes: M is outside his standing yes.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| M | `88f2b6c1ae26c0372550ab98afd3a92b3337e1ad`: `main` alone (it holds K, K2, L, #796 the class-joined rules and #797) | `a821f6e2c6a5eb9a941545d1559ad7832b193c2b` | `405bb24e35f1029eeb82c86cb5cd1472450213f5` | `be58a68e5a9b4eb267b6b331bd8d87a00ab3b0b7fec5a022028a9fe32de8da54` | one commit, made with `git format-patch --binary`: the two-district draft rules and the flag tool (below) |

## M: the two-district draft rules and the flag tool

**What it is.** 18 files, +3156/−198: three plan pages, the draft rules (`firestore.rules.district-draft`), the flag tool (`scripts/set-district-rules-flag.mjs` and `scripts/lib/districtRulesFlag.mjs`) and their tests. Nothing under `src/` or `functions/`, and no ledger records. `firestore.rules` itself is unchanged, so nothing changes for today's district.

**This is the re-cut of 2026-12-16** (after integration G, spine `fba6151e0`): the cut the audit read (`67c9bf9bb`, on `46d2f70e7`) applied on `main` `88f2b6c1a` alone, where it applies without a conflict, with `docs/plans/2026-12-14-january-switch-order.md` taken whole from the spine at `fba6151e0`. M's changes to the other 17 files are the audited cut's, hunk for hunk (the files themselves now sit on `main`'s newer text, #796's `classJoinedAt` lines among it). Against that cut the only new content is the January page's newer text (+6 lines net: F 22's one trigger, G 26's readiness check, G 28 moved to step 4a, the K2 and F1-gap paragraphs, step 8's additions). The page is still not on `main`, so M adds it whole (66 lines) and no text merge is expected.

**Agreed with the lead:** the spine's `districtCheckCoverage` helper (1a), and the flag tool's line in `operatorToolDefaults` (1b). P and Q's entries ride with P and Q: `classJoinedAt` in the draft; `weeklyPathClassWeekGoals` and `districts/pilots*` in the seeds and the enforced table. `pilotRecordRules` stays with Q. The `src/` detector (test 106) is split out to N. The draft's `modelingLabDefinitions` block is `main`'s; decision 74's rides with the lab work.

**The enforced table** (`tests/rules/districtIsolationMatrix.enforced.expected.json`) is the one these rules and seeds generate: no `weeklyPathClassWeekGoals` or `districts/pilots*` rows (they ride with P's server part and Q), and `main`'s `modelingLabDefinitions` rows. Regenerated on this base with `scripts/generate-district-isolation-matrix.mjs --flag true --write`: 0 cells changed.

**Checked on the slice alone** (`a821f6e2c`, in its own worktree, installed with root `npm ci` and `npm --prefix functions ci`), every step exit 0:
- the isolation tables in the emulator: today's dry (no difference), `--flag false` dry (identical to today's), `--flag true --write` (0 cells changed), then `git status`: clean;
- the draft manifest (`scripts/district-rules-draft-manifest.mjs`): no difference;
- `npm run lint`: 0 errors;
- `npm run test:rules`: 369 pass, 0 fail;
- `npm run ledger:switches`: nothing under `functions/` or `src/` is beyond `main`;
- `npm run test:platform`, whole: 21,161 tests, 21,158 pass, 0 fail, 3 skipped (the existing three);
- the function manifests against `88f2b6c1a`: `functions` 267, every definition identical;
- `check-text-pinned-tests`: 26 findings, 26 in the baseline, nothing beyond it;
- the builds were not run: the slice changes no built file (nothing under `src/`, `functions/`, `public/`, `vite.config.js` or `index.html`), so the build and the first load are `main`'s;
- `git am` of the patch on a fresh checkout of `88f2b6c1a` gives tree `405bb24e3`.

**Where the audit's merge-order notes stand on this base.**
- `classJoinedAt` (#796) is on `main` in both rules files, so the draft already carries it; M does not touch those lines.
- Decision 74's strict `modelingLabDefinitions` rule is not on `main`: the draft's block is `main`'s, and the strict one rides with the lab work, in the same pull request for both files.
- `operatorToolDefaults` holds `purge-students` (from #789, on `main`) and M adds the flag tool's line: the union.

**Status (2026-12-16, the rules lane's successor):** re-cut as the lead's page asks ("rules lane re-cuts M with this branch's January page"). The audit's TAKE was for `67c9bf9bb`; it has not read this cut. It waits for the audit's read and the owner's yes: no branch is pushed and no pull request is opened for M.

**The audit's merge-order notes:**
- The draft must take P's `classJoinedAt` and decision 74's strict `modelingLabDefinitions` rule in the same pull request that brings each to the deployed rules.
- `operatorToolDefaults` needs `purge-students` back now that #789 is on `main`: the union of both lists.

## Parked, not in M

For a later rules slice (the audit's note): the browser's assignment **create** rule could refuse `archivedBy`, `unpublishedBy` and `lifecycleHistory`, and `archived`, `archivedAt`, `unpublished` and `unpublishedAt`, without breaking anything: Duplicate destructures them out. It must never refuse `recoveryContent`. No code yet.
