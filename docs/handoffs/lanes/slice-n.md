# Lane: slice N (status)

**Branch:** `claude/lane-slice-n`, from the spine `claude/district-platform-phase2` at `eec5641e7`. **Job:** cut slice N ("the browser carries its district, and its lists ask by district", January steps 2 and 5) as a patch on `main` `119759fe8` with slice M, by the patch route. Nothing was pushed anywhere else, no pull request, no merge, no deploy, nothing written to any real project: emulators only.

## The patch

| | |
|---|---|
| File | `slice-patches/N.patch` on this branch (one commit, `git format-patch --binary`) |
| sha256 | `d16d3553f52672ac64cc9a4f0d4f95b625ae24a67d90dbe29badcc86f202b9a7` |
| Base | `main` `dc69e97c5265a19282c107eb65ca67faa5ac9569` (M as #803, S6 as #802), tree `1ce6264aae99c36b09e7d862327cbaa87b7ff1f5` |
| Commit `git am --committer-date-is-author-date` gives | `a5778a582e8cdb08b211f17b2bb38266f91b5639` |
| Tree | `2793da8b7b219ea02e7dfadc2b4d2e1ac3e281bd` (also the tree after merging nothing else) |

How to apply it: `slice-patches/README.md`. The commit hash assumes this environment's automatic commit signing; the tree is the check either way. Applied on a fresh worktree of `dc69e97c5`: the same commit and tree. The commit message carries no trailer, no model name and no session link.

**Re-cut on `main` `dc69e97c5`** (the lead's message after M merged). The first cut (`caf68bde…`, this branch's `fb056711`) was on a locally rebuilt base: M's patch merged with `main` `119759fe8`, tree `7527dd301`. `dc69e97c5` differs from that base only in S6's 42 lines in `tests/integration/twoDistrictRehearsal/twoDistrictRehearsal.rehearsal.mjs`, which N does not touch. The patch applied without a conflict, and N's diff against its base is byte for byte the same on both. The gate was run again on the new base (below).

## Third cut: the delta from the audited patch, line by line

The audited patch is the second cut (sha256 `4aa49dc9…`, commit `6d15a95c4`, tree `a7e097921`); the second reader said TAKE WITH CHANGES and the audit TAKE (row `c1cc9b19a` on `claude/lane-rostering-designs`). The lead asked for four changes and nothing else. Against `6d15a95c4`: 6 files, +43 / −12.

1. **The dead pointer** (reader's should-fix). `src/platform/district/browserCarriesDistrict.js` line 27, comment only: `district-switches.md says what each does then, for the lead to decide).` becomes `slice-n.md, "Before the first token is read", says what each does then).` The page it names is in the patch (item 4).
2. **The lists' switch is never on while the writes' switch is off** (reader's 4d). `tests/platform/queriesAskByDistrict.test.mjs`: the assertion `!QUERIES_ASK_BY_DISTRICT || BROWSER_CARRIES_DISTRICT` was already there, but inside the test that also requires the lists' switch to be off, so it would leave with that line at January step 5. It moves, unchanged, into its own test, "the lists' switch is never on while the writes switch is off"; the first test is renamed "the switch is off as shipped, and the build defines it". Mutation: lists on with writes off turns both red; both on turns only the "off as shipped" test red, the new one stays green.
3. **`if (cancelled) return` after the new wait** (reader's 4f). `src/App.jsx` line 2250, `if (globalThis.__QUERIES_ASK_BY_DISTRICT__) await db.callerDistrictReady();` becomes a block: the wait, then `if (cancelled) return;`, with a one-line comment ("A session left while it waited sends nothing."). It is inside the switch's own `if`, so with the switch off it folds away with the wait: the build is still byte for byte `main`'s. `queriesAskByDistrict.test.mjs` "the sign-in path waits once…" now requires that exact block (and still one wait in `App.jsx`); with the `if (cancelled) return;` removed it goes red.
4. **The plain-words notes** (reader's item 4). `docs/plans/switch-ledger/notes/slice-n.md` gains two sections: "For the owner, in plain words" (a token with no district sends today's unfiltered list, which enforced rules refuse, so that sign-in fails as a whole: closed, not open; five writes made at once, four of which can go without a district before the first token read; `teacherPreviewNavigation.js:127` now waits for the token before the fresh start when on; the new `cancelled` check) and "Before the first token is read" (the table of what each of those writes does, taken from the switches lane's spine notes).
5. **Ledger records that follow from 1 and 3.** The two hunks whose text changed got new keys: `App.jsx` `+2247,4` `81a27664e1ad7a18` → `+2247,8` `1baaed60821e70fa` (box b, the same words plus one sentence about the `cancelled` check); `browserCarriesDistrict.js` `+1,125 (added)` `11401c9565efb579` → `0ea2bf06af06f336` (box b, the same words). The notes table rows follow. Still 45 hunks, b 44, c 1.

**Run on the third cut** (commit `a5778a582`, tree `2793da8b7`), each exit 0: `npm run lint` (0 errors, 689 warnings, `main`'s); `npm run ledger:switches` on the committed tree (45 hunks, b 44, c 1, none unexplained, none gone); the 11 platform test files N touches (`browserCarriesDistrict`, `queriesAskByDistrict`, `queriesAskByDistrictIndexes`, `listenerLifecycleGuard`, `duplicateAssignmentDistrict`, `sessionReads`, `studentWorkRecovery`, `teacherIdentityArchitecture`, `districtStamping`, `honorsCcmrPreflightWiring`, `switchLedger`): 147 tests, 147 pass; `npm run test:rules` (258/258, 389/389); `npm run build` and `npm run build:firebase`; the fixed-stamp build against `main` `dc69e97c5`: all 778 files identical, first load 136,817 / 706,510 / 821,336 on both. **Not rerun, on the lead's word:** the whole platform suite (the lead's gate runner runs it) and the other browser drivers. `recoveryDraftCrossDeviceJourneys.mjs` was run on it: exit 0, 100 checks (see the correction in the table below).

**Left for a later slice (the audit's follow-up):** the detector in `browserCarriesDistrict.test.mjs` ("a new create or whole save naming one of the 17 collections is not missed") finds a write by the collection's name as the site spells it today; a new write naming one of the 17 collections under another spelling (another constant or variable) would not be found. Not changed here.


## What N holds

**61 files, +1624 / −63** (the audited second cut: +1593 / −63). All of it is behind two switches, both `false` as shipped, in `src/platform/district/browserCarriesDistrict.js`:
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

## What was run on the second cut, on `main` `dc69e97c5` + N, in separate worktrees

All on the commit `6d15a95c4` (tree `a7e097921`, the audited cut) unless said. For the third cut, see the section above.

| Check | Result |
|---|---|
| `npm run lint` | exit 0: 0 errors, 689 warnings, the base's 689 |
| `npm run ledger:switches` (committed tree, against `origin/main` `dc69e97c5`) | exit 0: 45 hunks in 21 files, b 44, c 1, none unexplained, none gone. It also lists 200 entries as the merge base's, `main`'s own live records waiting for their move to `on-main/`: not N's |
| `npm run build` / `npm run build:firebase` | exit 0 / exit 0 |
| The build with the fixed stamp (`npm run budget:exact`'s own build), base against N, every file of `dist/` | **identical: all 778 files, byte for byte** (`diff -rq`: no difference) |
| The first load, file by file (`scripts/lib/firstLoadBudget.mjs`'s own paths) | the same 227 files, the same names, the same raw sizes (2,416,968 bytes in all) and contents; gzip signIn 136,817, studentHome 706,510, teacherHome 821,336 on both; `npm run budget:exact` prints the same on both |
| `node scripts/functions-manifest.mjs --compare origin/main`, and `--dir functions-path-admin` | identical: 268 functions; path-admin 4 |
| `npm run test:rules` | exit 0: `firestore-rules.test.mjs` 258/258, then 389 tests, 389 pass, 0 fail |
| `npm run test:platform`, whole, on the commit `6d15a95c4` itself | exit 0: 21,196 tests, 21,193 pass, 0 fail, 3 skipped (the existing three) |
| `node scripts/check-text-pinned-tests.mjs` | "OK: nothing beyond the baseline" |
| Teacher-harness browser drivers (the harness as CI starts it, `tests/browser/teacherWorkflow/vite.config.mjs`) | exit 0: `journeys.mjs`, `supportEvidenceJourneys.mjs` (22 runs), `walkthroughJourneys.mjs` (34 passed), `draftCrossDeviceJourneys.mjs`, `honorsCcmrJourneys.mjs` (9); `recoveryDraftCrossDeviceJourneys.mjs` exit 0 on the third cut `a5778a582` (100 checks, no response of 400 or above). **Corrected:** an earlier run of it here, on the second cut and on `main` without N, failed its "no page errors" checks with three 403s, and this file first put that down to the machine's network. That was wrong. The three were `/@fs/.../node_modules/mathlive/fonts/KaTeX_Main-Bold.woff2`, `KaTeX_Main-Regular.woff2` and `KaTeX_Math-BoldItalic.woff2`, refused by Vite's dev server itself (127.0.0.1:5188): in those two worktrees `node_modules` was a symlink to another worktree, so the fonts' real paths lay outside the folder Vite serves. Found by logging every response of the driver's pages; with a real `npm ci` in the worktree the driver passes. Neither N nor `main` was at fault |
| The patch: `git am` on a fresh worktree of `dc69e97c5`, twice | the same commit `6d15a95c4` and tree `a7e097921` |

On the first cut (base `7527dd301`, tree `e480bd58f`, the same diff) the same gate was run with the same results, and `recoveryDraftCrossDeviceJourneys.mjs` passed there (100 checks). Each mutation check and the switch-on build check were run on that first cut; N's code is byte for byte the same here.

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
7. **Depends on:** C, D and M, as the plan says; all three are now on `main`. The function list is identical, as it says (268 functions on `main` now).

## What the owner would be told

"With both switches off, nothing changes. This is proven, not assumed: the web app built from `main` with M and the app built with N added are identical, every one of the 778 files, byte for byte, so what a teacher or student loads is exactly today's. No server function changes (the function lists are identical), and no security rule changes. Turning the switch on is shown to change the build, so the comparison can tell.

One thing does happen after merging: the next release creates two new database indexes. Nothing uses them until January step 5, when the lists start asking by district; building them changes no data and nothing anyone sees.

The switches go on only in January, each as its own release, in the order of the January page (step 2 the writes, step 5 the lists)."
