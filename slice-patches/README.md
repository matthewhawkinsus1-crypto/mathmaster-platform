# Slice patches, for the lead to apply

**M is on `main`** (#803, merged 2026-12-17 at 02:19 UTC; `main` `dc69e97c5`). Its row and section stay below as the record of the cut. **X is the open one.**

Apply a patch with `git am` on a checkout of its base, then confirm that `git rev-parse HEAD^{tree}` equals the tree below. This folder is not for the spine; remove it once the slices are open. No pull-request branch is pushed for M until the owner says yes: M is outside his standing yes.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| M | `88f2b6c1ae26c0372550ab98afd3a92b3337e1ad`: `main` alone (it holds K, K2, L, #796 the class-joined rules and #797) | `a821f6e2c6a5eb9a941545d1559ad7832b193c2b` | `405bb24e35f1029eeb82c86cb5cd1472450213f5` | `be58a68e5a9b4eb267b6b331bd8d87a00ab3b0b7fec5a022028a9fe32de8da54` | one commit, made with `git format-patch --binary`: the two-district draft rules and the flag tool (below) |
| X | `dc69e97c5265a19282c107eb65ca67faa5ac9569` (tree `1ce6264aa`): `main` alone, with M on it (#803) | `f5ec7bc3724dac78346e8cdf714186702a609245` (what `git am --committer-date-is-author-date` gives, the committer being `Claude <noreply@anthropic.com>`) | `dd9616c5f640be616626e880b5a4e79e870a9325` | `276545a2bf13a2f89857ab5b625ce72f8444f92953a5f1b48b7d026ea2088f97` | one commit, made with `git format-patch --binary`: the two district list indexes and the test that pins them (below) |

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

## X: the two district list indexes

**What it is.** 2 files, +114/−0. Nothing under `src/` or `functions/`, no rules file, no ledger record.
- `firestore.indexes.json`: two composite indexes added at the end of `indexes`, and nothing else. With them the file is byte for byte the spine's at `10af540b7` (and the spine's differs from `main`'s by exactly these 28 lines).
  - `assignments` (`assignedClassIds` CONTAINS, `district` ASCENDING): **required** by row 8, a student's class assignments (`studentClassAssignmentsQuery`), once it adds `where('district', '==', …)` to its `array-contains`.
  - `studentAssignmentOverrides` (`classId` ASCENDING, `district` ASCENDING): **precautionary**, for row 7's several-class form (`teacherClassControlsQuery`, `classId in [...]` plus the district). Its one-class form is two equalities and needs none.
  - Rows 1-5 are the district equality alone: the automatic single-field index serves them.
- `tests/platform/districtListIndexesDeclared.test.mjs` (new, 3 tests): from the list inventory on `main` (`tests/rules/helpers/districtListQueries.mjs`), the lists that will ask by district are rows 1-5, 7 and 8; the two composites they need are each declared exactly once; no field override takes an automatic index from an equality-only list.

**Why not the spine's test.** `tests/platform/queriesAskByDistrictIndexes.test.mjs` cannot stand on `main` without N: its second test runs the real builders with the switch on (`db.callerDistrictWhere`, `__QUERIES_ASK_BY_DISTRICT__`), and on `main` the builders do not ask by district. Its other three tests need only the inventory, which M brought. The new file is those three, under its own name, and says in its header that N's test replaces it. So what X does NOT prove is that the real builders build these shapes: that was shown on the spine (the test passed in this lane's gate at `0e0e0a84b`) and comes to `main` with N.

**N and X in the same file: yes, they collide as N is cut today.** Checked against `claude/lane-slice-n` at `fb056711e`, whose `slice-patches/N.patch` (61 files) carries the same 28 lines of `firestore.indexes.json` and adds `tests/platform/queriesAskByDistrictIndexes.test.mjs`:
- On `main` `dc69e97c5` with X applied, `git am` of `N.patch` fails, and `git am --3way` stops with a conflict in `firestore.indexes.json` (both add the same two entries at the same place). No other file of N's is touched by X.
- **A trap in the other direction:** X applied with `git am --3way` onto a tree that already has the two entries (tried on the N lane's branch) goes through without a word and leaves each index declared TWICE (47 entries, 2 duplicates). X's test and N's both fail on that ("declared once"), so it cannot pass a gate, but nobody should resolve this file by hand without running one of them.
- The clean way: whichever goes second is re-cut on the `main` that has the first. If X goes first (it must, for the owner to deploy the indexes before step 5), N drops its `firestore.indexes.json` hunk, and deletes `tests/platform/districtListIndexesDeclared.test.mjs` in the commit that adds its own test (X's is a subset of it). The two test files have different names and do not collide.

**Mutation-checked**, each red (1 of 3 failing) and restored: the `assignments` composite removed; the `studentAssignmentOverrides` composite removed; one of them declared twice; a field override with no indexes on `classes.district`; `main`'s file as it is today.

**What deploying these indexes does, for the owner.**
- Merging X deploys nothing. No workflow under `.github/workflows/` runs `firebase deploy` or names indexes; CI only tests. The indexes reach the project only when the owner deploys them.
- **One thing to know:** `scripts/release-firebase.mjs` plans from the files changed since the live build, so the first ordinary release after X is on `main` will list `firestore:indexes` as its step 1 (`npx firebase deploy --only firestore:indexes --project <id> --non-interactive`), whether or not that release was meant to be about indexes. That is the tool working as designed (indexes first), and it is harmless, but it should not be a surprise. The plan printed from this slice shows exactly that step.
- The deploy command returns when the build is requested, not when it is finished (`scripts/deploy-persistence.sh` says the same of an earlier index). Each index is usable only when the console shows it Enabled; January step 5 waits for both.
- **Build time:** Firestore backfills an index from the documents that have every indexed field. A document with no `district` gets no entry in either index. Before the district backfill (break step F 23) almost nothing in `assignments` or `studentAssignmentOverrides` carries `district`, so a build then is a pass over the collection that writes little; after it, one entry per class id on each assignment and one per override record. For collections of this size that is normally minutes; the lane has not measured it and cannot (the emulator builds nothing).
- **Cost:** no charge to create an index. It adds index storage (one small entry per class id per stamped assignment, one per stamped override) and a little work on each write of those documents; no extra document reads or writes are billed. Small against the collections themselves.
- **An unused index changes no query.** Firestore picks an index per query; no query on `main` filters these field pairs, so every query runs as it does today, with the same results and the same cost.
- **The way back:** take the two entries out of the file, and remove the indexes from the project: in the console (Firestore, Indexes, delete each), or `firebase deploy --only firestore:indexes --force`. Without `--force` a deploy does not delete an index that the file no longer declares; it only lists it (firebase-tools 13.35.1, `lib/firestore/api.js`). `--force` deletes EVERY index in the project that the file does not declare, so use the console for two indexes. Removing them before step 5 changes nothing; after step 5 it would make row 8's list fail, so switch `QUERIES_ASK_BY_DISTRICT` off first.

**Checked on the slice alone** (`f5ec7bc37`, its own worktree on `main` `dc69e97c5`, root `npm ci` and `npm --prefix functions ci`), every step exit 0:
- `npm run lint`: 0 errors;
- `npm run ledger:switches` on the committed tree: every hunk has a box (the slice adds none);
- the 13 platform test files that read `firestore.indexes.json` (the new one among them): 213 of 213;
- `npm run test:rules`: 369 pass, 0 fail;
- `npm run test:platform`, whole: 21,174 tests, 21,171 pass, 0 fail, 3 skipped (the existing three);
- `git am --committer-date-is-author-date` of the patch on a fresh checkout of `dc69e97c5` gives commit `f5ec7bc37` and tree `dd9616c5f`;
- the builds were not run: no built file is touched.

**Two commands I should not have run, and what they did.** While checking, this session ran `node scripts/check-persistence-indexes.mjs` and `node scripts/release-firebase.mjs --since origin/main` (the plan, no `--execute`) in the slice's worktree. The first asks the real project for its index list through `gcloud`; it had no credentials, was refused (`CREDENTIALS_MISSING`) and read nothing. The second printed a plan and deployed nothing. Nothing was read from or written to any real project, but both are outside "emulators only" and are recorded here for that reason.

**Status (2026-12-17):** cut as the lead asked. It waits for the audit's read and the owner's yes. No branch is pushed and no pull request is opened for X.

## Parked, not in M

For a later rules slice (the audit's note): the browser's assignment **create** rule could refuse `archivedBy`, `unpublishedBy` and `lifecycleHistory`, and `archived`, `archivedAt`, `unpublished` and `unpublishedAt`, without breaking anything: Duplicate destructures them out. It must never refuse `recoveryContent`. No code yet.
