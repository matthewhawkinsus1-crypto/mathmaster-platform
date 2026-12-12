# District platform, phase 2 report (2026-12-08)

Fable's hand-back for phase 2, kept on the branch so the work can continue in its own session. At the time of writing nothing had been pushed; the branch was later pushed as `claude/district-platform-phase2`.

Phase 2 report: district platform priorities and the four components that needed no owner decision

## Branch and commits

Branch `claude/district-platform-phase2` (then local only), head `a8ab70b4`. Nothing was pushed, no PR opened, nothing deployed, main untouched.

The branch sits on `f9c2dcda` (PR #767 head) plus a merge of `origin/claude/magical-cannon-s6fpnd` (`2918d835`), which I made to get the tenancy design doc. That merge also carried three main commits that branch contains (the licence, the ALEKS wording change, a keypad test); they are not mine.

| Commit | What |
| --- | --- |
| `8d6f9127` | Priorities doc (committed first) |
| `fc5e7b38` | Tenancy inventory + fail-closed coverage tests |
| `6e9ad9ac` | Server refuses a switched-off feature |
| `3debfa47` | `districtScope(db, districtId)`, report-only |
| `796c3fec` | Per-district extension build script |
| `67fd49f2` | Priorities doc updated with what was built; collection scan resolves a constant by the file's own declaration first |
| `af8efd40` | Rename of a test stand-in that lint read as a React hook |
| `a8ab70b4` | Inventory moved beside the tests; `districtScope` is given the classification instead of importing it |

## The priority list, in short

`docs/plans/2026-12-08-district-platform-priorities.md`: 24 ordered rows, each with what it is, dependencies, size, visible/writes, the blocking Q or D number, and whether it was built now.

- **Built now:** 1 tenancy inventory as data; 2 server refusal for a switched-off feature; 3 `districtScope` report-only; 4 per-district extension build.
- **5:** follow-ups waiting on #768 (fold `DISTRICT_WORDS` into the profile; gate the new view's district places).
- **6–9:** districts record, stamping `districtId`, trigger-inertness tests, backfills. All wait on Q12 (the district id).
- **Later:** client district, server enforcement, rules predicate (12), settings from the profile (13), discipline form (D5), identity keys (Q5, Q8), sign-in screen, roles (Q1, Q4, Q6, D7), Classroom connector (D3), student card (D2), CSV connector, per-district settings docs, second district (Q2, Q11), SSO/OneRoster, cleanup.
- Section 3 lists every provisional default; section 5 lists what was built and what was not.

## What was built

**1. Tenancy inventory** — `tests/platform/tenancy/tenancyInventory.mjs`, `tests/platform/tenancyInventory.test.mjs`, helpers `tenancyCoverage.mjs` and `serverCollections.mjs`.
- Classifies 150 collection paths: 135 district, 1 district settings, 12 platform, 2 undecided (Q3).
- Classifies all 264 deployed functions: 248 district, 11 platform, 5 that run before a district is known.
- The test fails when a rules `match` block, a collection the server names, or a deployed function is not listed, and when an entry is stale. It also fails for a subcollection that disagrees with its parent, a platform collection with no reason, or a platform function that names a district collection.
- **It lives under `tests/`, not `functions/shared/`.** As server code it tripped two existing guards (`attemptSignalsNeverGrade`, `classRewardNoAcademicReach`) that forbid server code naming those collections. Rather than loosen the guards (one is edited by three open PRs), I moved the file. Nothing reads it at run time.
- Not covered: the `functions-path-admin` codebase (it could not be loaded here; it is the platform's own), and the tenancy design's "no bare `requireTeacher(`" check.

**2. Server refusal** — `functions/shared/districtFeatureGate.mjs`, `requireDistrictFeature` and `districtFeatureEnabled` in `functions/functionsCommon.js`.
- 26 one-line checks cover 39 callables in `gradingFunctions.js`, `parentNoticeFunctions.js` and `disciplineFunctions.js`; 2 scheduled jobs skip when their switch is off.
- The check runs after the sign-in/role check and before any read or write.
- The test runs the shipped callables against a database that counts and refuses every touch. With the district's own switches each gets past its switch; with the switch off each refuses with `failed-precondition` and zero touches; an anonymous caller is still told to sign in; only a callable's own switch refuses it.
- A deployed function whose name reads like a district feature must be listed or excused. `loadStudentConductEvidence` is excused (the case review's read).
- `attendanceMirror` has no function of its own to gate.

**3. `districtScope`** — `functions/shared/districtScope.mjs`, `tests/platform/districtScope.test.mjs`.
- Nothing calls it. Defaults are report mode and stamping off: queries are unfiltered, another district's or an unstamped document is counted and reported but answered, a record to write comes back untouched.
- Enforce mode filters and refuses, and is tested on a two-district fake database. Stamping is a separate switch, off in both modes.
- A platform or unclassified collection throws in either mode.
- **The ratchet is a measurement, not a limit.** The test reports 850 direct calls to district collections in 52 files. I did not pin it: a pin would fail every open PR that adds a `db.collection(...)` call before the owner has agreed the rule. This differs from what the first version of the priorities doc promised; the doc now says so.

**4. Extension build** — `scripts/build-district-extension.mjs`, `scripts/lib/districtExtension.mjs`, `tests/platform/districtExtensionBuild.test.mjs`.
- Built for the current district, all three extensions come out byte for byte as checked in (README files left out).
- Built for a made-up second district, the manifest and code carry that district's gradebook address, name and time zone, and nothing of the current district's. Comments recording where a page was observed say "the reference district".
- The build stops if anything of the current district is left or the district lacks a connector the extension drives.
- `--out` is required and refused inside the repository's source folders. The checked-in extension sources are unchanged.

Each component was mutation-checked: 15, 17, 18 and 14 mutations respectively, all turned the tests red. One extension-build mutation came back green and exposed a redundant line, which I removed.

## Skipped from your candidate list

- **Rules predicate with isolation matrix:** no document carries `districtId`, so it would be dead text in `firestore.rules`, which open PRs edit. No rules changed, so `npm run test:rules` was not needed and not run.
- **Settings read through the profile:** the browser readers are in the first load (about 1 KB of room); the server's time-zone constants sit in files open PRs edit.
- **Stamping, claims, backfills:** all write live data and wait on Q12.

## Files edited that another open PR also touches

- `functions/gradingFunctions.js` (#759, #760, #768): 9 added lines — two import names, one check in the `teamsSyncServer()` loader, one in `myTeamsGradesContext`, one each in `getClassTeamsOutlook`, `getStudentTeamsGrades`, `postTeamsReportCards`, `setTeamsLongGameNotices`, and the scheduled job's skip.
- A dry-run merge against `origin/claude/batch-20261208-teacher-view-family-messages` auto-merges this file. The only conflicts are the two already known from #767 (`GradeTransferCenter.jsx`, `ParentContactCenter.jsx`).
- No other open-PR file was edited.

**After the "message a family" change merges, two of my tests will fail on purpose.** It adds the callable `familyOutreach`, the collection `familyOutreachSettings` and a guard collection. They need entries in `TENANCY_COLLECTIONS` and `TENANCY_FUNCTIONS`, and `familyOutreach` needs either a place under `familyMessaging` in `DISTRICT_FEATURE_FUNCTIONS` (with `requireDistrictFeature`) or an excuse. The failing messages name the file and what to add. Any other open PR that adds a collection or function will hit the same.

## Decisions needed from the owner

1. **D6:** confirm the provisional refusal — `failed-precondition` with "This is not turned on for your district."; scheduled jobs silent. An installed extension or stale tab would see that error after a switch is turned off.
2. **Q12, the district id:** unblocks items 6–9, the whole data track.
3. **Q3:** `examQuestionBank` and `modelingLabDefinitions` are treated as a district's until decided.
4. **Review the classification of collections the tenancy table does not name.** `pathBankReleases` and `pathContentReleases` are marked platform; everything else (for example `authThrottle`, `oauthStates`, `classroomPushQueue`, the audit collections) district. Also the 11 platform and 5 before-district functions.
5. **Which functions sit behind which switch.** In particular `setTeamsLongGameNotices` under `studentGradebookView`, the teacher's TEAMS outlook and "view as student" under `gradebookSync`, and `loadStudentConductEvidence` ungated.
6. **Whether to turn the direct-access measure into a limit,** and when (after the open PRs merge).
7. **Extension build details:** a district's word is its profile name minus "ISD" and the like; a district with TEAMS but another messaging vendor cannot build the combined `mathmaster` extension yet (D4 is still open).
8. **Fail-closed tests for everyone:** from merge on, any PR adding a collection or function must classify it. Confirm that is wanted now.

## Gate results (final tree `a8ab70b4` unless noted)

- `npm run lint`: exit 0, 0 errors. An earlier run failed on my own helper name, fixed in `af8efd40`.
- `npm run build` and `npm run build:firebase`: both exit 0, run at `af8efd40`. The one later commit changes no browser code.
- `node scripts/check-first-load-budget.mjs`: within baseline — signIn 133.6 KB, studentHome 688.8 KB, teacherHome 808.2 KB. teacherHome is unchanged from the figure you gave. No browser code was added.
- `npm run test:platform`, four shards, two at a time: 5,077 + 5,183 + 4,649 + 4,971 = 19,880 tests.
  - Shard 2: 5,180 pass, 0 fail (3 not counted as pass or fail; I did not look into them).
  - Shards 3 and 4: all pass.
  - Shard 1 first failed 3 tests (the two guards above). I fixed that by moving the inventory and re-ran shard 1 on the final tree: 5,077 pass, 0 fail.
  - Shards 2–4 ran on the tree just before the move commit, and one of them was still running while I made the move. They were not re-run in full. The 63 tests in the files that commit touched were re-run after it and pass.
- `node scripts/functions-manifest.mjs --compare origin/claude/district-plugins-phase1`: 264 functions on both sides, "Every function's definition is identical." No function was added, removed or renamed. The 41 gated functions changed only in their body, by a check that passes for the current district because all six switches are on.
- `npm run test:rules`: not run; no rules file changed.

The container restarted once during the gates and lost a background shard run, which I re-ran. A generated, git-ignored copy of the inventory at `functions-path-admin/vendor/shared/tenancyInventory.mjs` was left by a build before the move; I deleted it. If a stale vendor copy exists in another checkout it will trip the signals guard until the vendor folder is regenerated.
