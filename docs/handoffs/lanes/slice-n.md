# Lane: slice N (status)

**Branch:** `claude/lane-slice-n`, from the spine `claude/district-platform-phase2` at `eec5641e7`. **Job:** cut slice N ("the browser carries its district, and its lists ask by district", January steps 2 and 5) as a patch on `main` `119759fe8` with slice M, by the patch route. Nothing was pushed anywhere else, no pull request, no merge, no deploy, nothing written to any real project: emulators only.

## The patch

| | |
|---|---|
| File | `slice-patches/N.patch` on this branch (one commit, `git format-patch --binary`) |
| sha256 | `caf68bde3d91358660d03dab329905e634485cf4c54251bbc039ee187d6622c9` |
| Base | `bc54579074133674c4d1a2446204262a01f7f7e0`, a local commit: parents `a821f6e2c` (M's patch on `88f2b6c1a`) and `119759fe8` (`main`); tree `7527dd3010a9625e9ad4424e2894d1c0c2dd0291` |
| Commit `git am --committer-date-is-author-date` gives | `d9aba17aad4483e00f5a8fa6ba62c300be33b69f` |
| Tree | `e480bd58f7539d3fd4c97fbf3f346402eaf1b37d` (also the tree after merging nothing else) |

How to rebuild the base and apply it, step by step: `slice-patches/README.md`. The hashes assume this environment's automatic commit signing, as M's `a821f6e2c` does; the trees are the check either way. Reproduced twice from a fresh worktree of `88f2b6c1a`: the same hashes and trees both times. The commit message carries no trailer, no model name and no session link.

## What N holds

**61 files, +1593 / −63.** All of it is behind two switches, both `false` as shipped, in `src/platform/district/browserCarriesDistrict.js`:
- `BROWSER_CARRIES_DISTRICT`: the browser's **22 writes** (creates and whole saves of 17 collections, in 16 files) add `district` from the signed-in person's own token claim; the async ones first wait for the token. `browserCarriesDistrict.test.mjs` holds the count, 22, and each site's form.
- `QUERIES_ASK_BY_DISTRICT`: the browser's **7 role-wide lists** (rows 1-5, 7 and 8 of `tests/rules/helpers/districtListQueries.mjs`) ask `where('district', '==', <the caller's claim>)`. `queriesAskByDistrict.test.mjs` holds the seven.

The build turns each switch into a constant (`vite.config.js`, `define`), so off, every site builds to `main`'s code.

**Source (21 files under `src/`, 45 hunks: b 44, c 1).**
- 20 files taken whole from the spine. Every hunk in them is N's (the ledger records of each file on the spine are all box b, and their raw hunk counts equal the record counts): `src/App.jsx` (9), `firebase.js` (3), `app/shell/useAssignmentListeners.js` (2), `app/student/studentOutbox.js` (2), `app/student/useStudentSpotlight.js`, `app/teacher/teacherPreviewNavigation.js`, `components/teacher/LiveClassMonitor.jsx` (2), `platform/assignments/studentAssignmentScope.js`, `platform/classroom/teacherTopicStyle.js`, `platform/district/browserCarriesDistrict.js` (new), `platform/path/pathStore.js`, `platform/persistence/workspaceDraftStore.js` (3), `platform/preflight/assignmentQuestionReviewStore.js`, `incompleteAssignmentDraftStore.js`, `teacherReviewScreenshotStore.js`, `platform/recovery/recoveryAnswerDraftStore.js` (3), `platform/supports/askTeacherStore.js` (2), `platform/teacher/parentContactStore.js` (2), `studentSupportStore.js`, `teacherClassControls.js`.
- `src/app/teacher/workspaceAssignmentActions.js`, **cut by hunk**: on the spine, N's lines sit inside decision 74's rewrite of the same publish and Duplicate code (slice V, 25 hunks there). N takes them in the form they had before that rewrite, from the spine's commit `910c5fd0` (whose only difference from this base in this file is exactly these hunks): the publish waits for the token (`+597`), the assignment carries the caller's district (`+600`), its lab definitions too (`+608`); Duplicate's comment (`+1236,3`, box c, the spine's own record `fb15e9ef3a5c22c2`), its wait (`+1243`) and its copy's district (`+1264`). Duplicate still writes with `addDoc`, as `main` does.
- `vite.config.js`: the two `define`s.

**Indexes.** `firestore.indexes.json`: the two composite indexes January step 5 needs (`assignments`: `assignedClassIds` CONTAINS, `district`; `studentAssignmentOverrides`: `classId`, `district`), with `tests/platform/queriesAskByDistrictIndexes.test.mjs`.

**Tests.**
- New: `tests/platform/browserCarriesDistrict.test.mjs` (taken at the spine's `d969b5f7`, its last version before V: V's later edit counts a 23rd write, Duplicate's lab definitions, which only V writes), `queriesAskByDistrict.test.mjs`, `queriesAskByDistrictIndexes.test.mjs`; `tests/rules/browserCarriesDistrictRules.test.mjs` (taken at `4124ce78`, before V's edit, which writes a lab definition only in a batch with its assignment as V's rules require), `tests/rules/queriesAskByDistrict.test.mjs`.
- Whole from the spine (every change in them is N's): `tests/rules/districtListQueries.test.mjs` (test 106, "src/ has no list query on a district-checked collection that the inventory does not hold", and its header), `tests/platform/listenerLifecycleGuard.test.mjs`, `helpers/listenerOwnership.mjs`, `duplicateAssignmentDistrict.test.mjs` (its two "on" cases), `sessionReads.test.mjs`, `studentWorkRecovery.test.mjs`, `teacherIdentityArchitecture.test.mjs`.
- Cut by hunk: `districtStamping.test.mjs` (only the helpAcknowledgements and teacherPreferences patterns; the `weeklyPathClassWeekGoals` line is P's, the `pilotSnapshotStore` line Q's); `honorsCcmrPreflightWiring.test.mjs` (only the publish line; the lab-definitions line is V's); `tests/browser/teacherWorkflow/fakeAuth.js` (only `onIdTokenChanged`, as the spine's `ec9f8269` added it; the demo school's lines are R's).

**Ledger.** The records of the 21 files (39 entries taken by key from the spine; the 6 of `workspaceAssignmentActions.js` written with `--write-pending`, 4 of them with the spine's own key, box and words, the other 2 in their neighbours' words: they have no record of their own on the spine, where they are inside V's hunks); `docs/plans/switch-ledger/notes/slice-n.md`; the two switch rows of `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` (`switchLedger.test.mjs` requires a row for every switch in the code; the rows are the spine's, with their first-load figures replaced by what this slice measured).

**Not in N** (left on the spine for their own slices): P, Q, R and V hunks in the files above; the KG20 connection-probe lines in the backfill scripts; everything in `tests/browser/teacherWorkflow/fakeFirestore.js` and `fakeFunctions.js` (R and P); the spine's `newTeacherViewDistrict.test.mjs` and `tenancyInventory.test.mjs` changes (Q).

## What was run, on the base + N, in separate worktrees

All on the tree `e480bd58f` unless said.

| Check | Result |
|---|---|
| `npm run lint` | exit 0: 0 errors, 689 warnings, the base's 689 |
| `npm run ledger:switches` (committed tree, `--base bc5457907` and the default `origin/main`) | exit 0 both: 45 hunks in 21 files, b 44, c 1, none unexplained, none gone. It also lists 200 entries as the merge base's, `main`'s own live records waiting for their move to `on-main/`: not N's |
| `npm run build` / `npm run build:firebase` | exit 0 / exit 0 |
| The build with the fixed stamp (`npm run budget:exact`'s own build), base against N, every file of `dist/` | **identical: all 778 files, byte for byte** (`diff -rq`: no difference) |
| The first load, file by file (`scripts/lib/firstLoadBudget.mjs`'s own paths) | the same 227 files, the same names, the same raw sizes (2,416,968 bytes in all) and contents; gzip signIn 136,817, studentHome 706,510, teacherHome 821,336 on both; `npm run budget:exact` prints the same on both |
| `node scripts/functions-manifest.mjs --compare` (base, and `origin/main`), and `--dir functions-path-admin` | identical: 268 functions; path-admin 4 |
| `npm run test:rules` | exit 0: `firestore-rules.test.mjs` 258/258, then 389 tests, 389 pass, 0 fail |
| `npm run test:platform`, whole, on the commit `d9aba17aa` itself | exit 0: 21,196 tests, 21,193 pass, 0 fail, 3 skipped (the existing three) |
| `node scripts/check-text-pinned-tests.mjs` | "OK: nothing beyond the baseline" |
| Teacher-harness browser drivers (the harness as CI starts it, `tests/browser/teacherWorkflow/vite.config.mjs`) | all exit 0: `journeys.mjs` (24 runs), `supportEvidenceJourneys.mjs` (22), `walkthroughJourneys.mjs` (34 passed), `recoveryDraftCrossDeviceJourneys.mjs` (100 checks), `draftCrossDeviceJourneys.mjs`, `honorsCcmrJourneys.mjs` (9) |
| The patch: `git am` on a fresh rebuild of the base, twice | the same commit `d9aba17aa` and tree `e480bd58f` |

It was also run once on an earlier commit of the same cut (which differed only in this slice's notes file and in `tests/rules/browserCarriesDistrictRules.test.mjs`, a rules test), with the same counts. Lint, the builds, the first-load comparison, the rules suite and the browser drivers were run on a commit with the tree `e480bd58f`, before the base commit was rebuilt reproducibly; the tree is the same.

**Mutation checks** (each a change to one hunk, then the named tests; each put back after):

| Changed | Red |
|---|---|
| `BROWSER_CARRIES_DISTRICT = true` | browserCarriesDistrict "the switch is off as shipped…" |
| `QUERIES_ASK_BY_DISTRICT = true` | queriesAskByDistrict "the switch is off as shipped, may be on only with the writes switch…" |
| askTeacherStore: the help acknowledgement always carries the district | 3 of browserCarriesDistrict (the sites, nothing else asks, the detector) and districtStamping "the rules that list a document's keys…" |
| publish: the assignment always carries the district | 3 of browserCarriesDistrict, honorsCcmrPreflightWiring "every destination is written in one atomic commit…" |
| Duplicate: the copy always carries the district | 3 of browserCarriesDistrict, duplicateAssignmentDistrict "off: a copy of a stamped assignment carries no district at all" |
| Duplicate: its wait for the token dropped | browserCarriesDistrict "every async write waits for the token first…" |
| `firebase.js`: the helpers wired with the switches off | browserCarriesDistrict "the switch's module imports nothing…" |
| `vite.config.js`: the writes switch's `define` dropped | browserCarriesDistrict "the switch is off as shipped, the build defines its constant…" |
| the lessons list always asks by district | queriesAskByDistrict (2) and sessionReads "sign-in's reads and the listeners…" |
| the class list always asks by district | queriesAskByDistrict (2) |
| the token listener not listed as page-lifetime | listenerLifecycleGuard (2) |
| **The fold itself:** the build with `BROWSER_CARRIES_DISTRICT = true` | the comparison catches it: 9 first-load files larger, 47 renamed, gzip +15 / +608 / +689 |

## What was not run

- The emulator suites (`test:district-jobs:emulator`, the rehearsals and the rest): N touches no function, no server module and no script, and no file under `tests/integration/` imports a file N changes (searched by path: `districtJobs.test.mjs` names `App.jsx` in a comment only, and the client-Firebase hook refuses `src/firebase.js` outright). The break rehearsal drives N's writes, but it is slice S and not on `main`.
- The other browser workflows CI would run for this change (`node scripts/ci-changed-areas.mjs`): accessibility certification, interactive capability certification, Student Pass 3 emulator journeys, student runtime browser gates, theme certification, the work-view browser matrix, and the teacher journeys not listed above. Since the built app is byte for byte the base's, the workflows that load the build see no change; those that load the source through Vite see the switches undefined, that is off.
- `npm run test:rules` on the base alone, for a count to compare (M reported 369 on its own base).

## Where this differs from the plan (`docs/plans/2026-12-14-spine-to-main-pull-requests.md`, N)

1. **Hunks:** the plan says 44, all b, in 21 files. Found: 45 in 21 files, b 44 and c 1. The extra is Duplicate's comment (`+1236,3`), which the spine itself records as box c.
2. **`workspaceAssignmentActions.js`:** the plan names `+597`, `+600`, `+608`, `+1239`, `+1260`. On the spine today those lines are inside V's rewrite, so they are taken from the pre-V commit `910c5fd0`; on this base they record as `+597`, `+600`, `+608`, `+1236,3`, `+1243`, `+1264`.
3. **Indexes: the plan says none; N now declares two.** The spine added them after the plan (`fd016d12`). Nothing is deployed by merging. But `scripts/lib/releasePlan.mjs` deploys `firestore:indexes` whenever `firestore.indexes.json` changed since the live build, so **the next release after N merges creates these two indexes**. They build in the background and no query uses them while `QUERIES_ASK_BY_DISTRICT` is off. January step 5 needs them built anyway. The ledger document's merge-day table (its "Firestore indexes: No" row) describes the spine as of round 28 and was not changed here.
4. **First load:** the plan measured +2 / +14 / +8 gzip bytes, all from renamed hashes. Measured now: no difference at all, not one byte in any file of the build.
5. **Tests:** the plan lists `newTeacherViewDistrict`, `tenancyInventory`, `studentAssignmentOverrides`, `assignmentNavigator`, `fakeFirestore.js` and `fakeFunctions.js`. On the spine today the first two change only for Q, the next two not at all against this base, and the fakes only for R and P, so none is in N. Not in the plan's list but in N: `districtStamping`, `honorsCcmrPreflightWiring`, `duplicateAssignmentDistrict`, `sessionReads`, `studentWorkRecovery`, `teacherIdentityArchitecture`, `queriesAskByDistrictIndexes`, and the ledger document's two switch rows.
6. **Two test files are taken at older versions** than the spine's (see "Tests"), because V edited them afterwards for its own writes.
7. **Depends on:** C, D (on `main`) and M, as the plan says. The function list is identical, as it says (268 functions on `main` now).

## What the owner would be told

"With both switches off, nothing changes. This is proven, not assumed: the web app built from `main` with M and the app built with N added are identical, every one of the 778 files, byte for byte, so what a teacher or student loads is exactly today's. No server function changes (the function lists are identical), and no security rule changes. Turning the switch on is shown to change the build, so the comparison can tell.

One thing does happen after merging: the next release creates two new database indexes. Nothing uses them until January step 5, when the lists start asking by district; building them changes no data and nothing anyone sees.

The switches go on only in January, each as its own release, in the order of the January page (step 2 the writes, step 5 the lists)."
