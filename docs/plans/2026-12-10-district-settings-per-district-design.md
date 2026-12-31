# A district's settings documents, one set per district (priorities item 21)

**Date:** 2026-12-10
**Status:** design, **decided by the lead, 2026-12-10** (below). The ratchet of the smallest first step is built as tests only (`tests/platform/settingsReachGuard.test.mjs`); nothing else is built. **Nothing in it changes what the current district sees** at any step until the last, which only stops writing a copy nobody reads.
**Reads with:** priorities item 21 and its note on `disciplineStatus`; the decision log D7 (two tiers: the platform's settings, the district admin's policy); the tenancy inventory (`DISTRICT_SETTINGS_DOCS`, `PLATFORM_SETTINGS_DOCS`, scope `districtSettings`); `scripts/lib/districtRecordWriter.mjs` (the district's record and `districts/{id}/settings/policy`); `scripts/lib/districtExport.mjs` and `districtPurge.mjs`; the scheduled-jobs design (`2026-12-10-scheduled-jobs-per-district-design.md`, decision 4: this item is its precondition); the rules-isolation measurement (`2026-12-10-rules-isolation-today.md`); the server-enforcement design (the request context, `functions/lib/districtGuard.js`).

## Decided by the lead, 2026-12-10

| # | Decision | Reason | The option not taken, and its cost |
| --- | --- | --- | --- |
| P1 | **Option A: `districts/{id}/settings/{name}`. Migration steps 1 to 7 in that order** | The district is the path; export and purge need no change; D7's tiers are separate documents | B, a top-level collection: rules reading the district out of a document id, and a district's settings in two places |
| P2 | **The three status documents go in a separate subcollection, `districts/{id}/status/{name}`** (`disciplineForm`, `familyMessaging`, `teamsNotices`) | Settings are what the district's people may come to read and edit; status is written by the server alone. Apart, the rule for each is one line | Together under `settings`: one place, but a rule that has to name which documents are server-only |
| P3 | **`serverGrading` stays a platform document where it is** | The same switches for every district, root only | |
| P4 | **The browser writes both paths in one batch** (step 4) | No window in which a teacher's save is lost; no new callables | Seven write callables: a round trip on every save |
| P5 | **The fallback count is a log line now**: one line per request that fell back, naming the document and never a person. It moves into the server guard's summary when the guard is attached | Needed from step 2; the guard is not attached yet | Waiting for the guard: no count at step 2 |
| P6 | **The accessor is built with item 13's light settings module, as one module, not first** | The first load pays once | The accessor first: two changes to first-load code instead of one |
| P7 | **The step-1 ratchet is built now, as tests only; the lanes are told before it merges** (by the lead, through the watchdog) | It fails closed for every lane and open pull request | |

## The question

Some of MathMaster's settings are single documents for the whole deployment: the bell schedule, the grading periods, the course of each period, the assignment library's folders, each class's pacing, weekly Path goals and skill overrides. Every signed-in person reads them and any teacher writes them. Two districts have two bell schedules, so each district needs its own copy. Where does a district's copy live, what does each choice do to the rules, the browser's first load, export and purge and D7's two tiers, and how does the current district move to its copy without noticing?

## What exists today (measured at `c3d53962`, the spine on 2026-12-10)

**The documents.**

| Document | What it holds | Whose today (inventory) | Who may write it (rules) |
| --- | --- | --- | --- |
| `settings/classSchedule` | Bell times per period, A/B days | a district's | any teacher, the root administrator |
| `settings/gradingPeriods` | The marking periods and their dates | a district's | any teacher, root |
| `settings/courseProfiles` | The course and level of each period (for a student with no class) | a district's | any teacher, root |
| `settings/assignmentFolders` | The assignment library's folder paths | a district's | any teacher, root |
| `settings/classPacing` | Each class's Path pacing | a district's | any teacher, root |
| `settings/weeklyPathGoals` | Each class's weekly Path goals | a district's | any teacher, root |
| `settings/skillOverrides` | Teachers' skill overrides for the Path | a district's | any teacher, root |
| `settings/serverGrading` | Server grading switches (for example the grade-detail split) | **the platform's** | root only |
| `disciplineStatus/form` | The last check of the district's discipline form | a district's (fixed name) | nobody from a browser |
| `disciplineStatus/familyMessaging` | Family texting: off, test or live | a district's (fixed name) | nobody from a browser |
| `disciplineStatus/teamsNotices` | TEAMS failure notices: off or on | a district's (fixed name) | nobody from a browser |

**There are three `disciplineStatus` documents, not two**: `teamsNotices` (`functions/lib/teamsNoticeOutbox.js`) is reached through a path held in a constant, which a search for the literal name misses.

**Every reader and writer, counted two ways.** Method 1, plain text: every line of code (comment lines removed) under `functions/` and `src/` that names the `settings` or `disciplineStatus` collection in any spelling the code uses (`collection("settings")`, `doc(db, 'settings', …)`, `collection(SETTINGS_PATH[0])`). Method 2, a syntax tree of the 2,242 program files: each `x.collection(A).doc(B)` and `doc(db, A, B)` whose collection resolves to one of the two, with names held in constants and constant arrays resolved across files, and each reference classified by what is done with it (read, listen, write), following a variable or a one-line helper to its uses. **The two agree line for line: 48 references in 22 files** (31 in 16 server files, 17 in 6 browser files). Neither found a path string (`'settings/…'`) or a query over a whole collection.

| Document | References | Read in | Listened to in | Written in |
| --- | ---: | --- | --- | --- |
| `classSchedule` | 12 | server: `functionsCommon.js`, `gradingFunctions.js` (6), `lib/disciplineFormBatch.js`, `testCycleFunctions.js`; browser: `App.jsx`, `controls/classSettingsControls.js` | `App.jsx` | `controls/classSettingsControls.js` |
| `gradingPeriods` | 8 | server: `lib/latePassSteps.js`, `lib/teamsSyncScheduledTargets.js`, `shared/latePassStore.mjs` (2), `shared/rewardActionStore.mjs`; browser: `App.jsx`, `teacher/next/PointsAndPasses.jsx` | | `controls/assignmentLibraryControls.js` |
| `serverGrading` (platform) | 7 | server: `gradingFunctions.js` (4), `authoringFunctions.js` (2); browser: `platform/grades/responseDetailStore.js` | | nowhere in code (set by hand) |
| `courseProfiles` | 5 | server: `accountsFunctions.js`, `mathPathFunctions.js` (2); browser: `App.jsx` | | `controls/classSettingsControls.js` |
| `classPacing` | 3 | server: `lib/weeklyPathServerPlan.js`; browser: `platform/path/pathStore.js` | | `pathStore.js` |
| `skillOverrides` | 3 | the same two files | | `pathStore.js` |
| `weeklyPathGoals` | 3 | server: `lib/weeklyPathFreezeInputs.js`; browser: `pathStore.js` | | `pathStore.js` |
| `assignmentFolders` | 2 | browser: `App.jsx` | | `controls/assignmentLibraryControls.js` |
| `disciplineStatus/form` | 2 | `disciplineFunctions.js` | | `lib/disciplineFormBatch.js` |
| `disciplineStatus/familyMessaging` | 2 | `lib/disciplineFormBatch.js`, `lib/familyMessageOutbox.js` | | `lib/familyMessageOutbox.js` |
| `disciplineStatus/teamsNotices` | 1 | `lib/teamsNoticeOutbox.js` | | `lib/teamsNoticeOutbox.js` |

Two things stand out:

- **Every one of the seven district settings documents is written only from the browser.** No server code writes any of them. So a district's copy cannot be written until the browser knows its district (priorities item 10), or until those writes move to the server.
- **The one listener is the bell schedule in `App.jsx`**, so a teacher's change to the schedule reaches students' open screens. A move must keep that.

**The scheduled jobs.** Three of the fourteen read these documents, as the scheduled-jobs design says: `finalizeStudentResponseCheckpoints` (`classSchedule`, and the platform's `serverGrading`), `submitDisciplineFormsOnSchedule` (`classSchedule`, `disciplineStatus/familyMessaging`, and it writes `disciplineStatus/form`), `publishTeamsSyncTargetsOnSchedule` (`gradingPeriods`, through `lib/teamsSyncScheduledTargets.js`). The other eleven reach none.

**The first loads.** From a throwaway build with source maps (not committed; the repository's build untouched), mapping each browser file to the first-load chunks of `scripts/lib/firstLoadBudget.mjs`:

| Browser file | References | In which first load |
| --- | ---: | --- |
| `src/App.jsx` | 5 (4 reads, the listener) | a student's Home and a teacher's Home |
| `src/platform/path/pathStore.js` | 6 | both |
| `src/platform/grades/responseDetailStore.js` | 1 (`serverGrading`, stays put) | both |
| `src/app/teacher/controls/classSettingsControls.js` | 2 | a teacher's Home (the `teacherKit` chunk) |
| `src/app/teacher/controls/assignmentLibraryControls.js` | 2 | a teacher's Home (`teacherKit`) |
| `src/components/teacher/next/PointsAndPasses.jsx` | 1 | none (loaded lazily) |

So 5 of the 6 browser files, and 15 of the 16 browser references to district settings, are in a first load.

**The rules today.** `match /settings/{docId}`: every signed-in person reads any document; a teacher may create, update or delete the seven above; the root administrator anything, `serverGrading` included. `disciplineStatus` is `if false`. The rules-isolation measurement found **17 cells** on `settings` where a person signed in to district B reaches district A's document (get and list for a student, a teacher, an administrator and root; create, update and delete for all but the student). It says these are closed by moving the documents to a district's own path, not by a check on the shared one. The `districts` block is `if false` for the record and for `districts/{id}/settings/{doc}`.

**Export and purge.** The export reads the seven `settings` documents of `DISTRICT_SETTINGS_DOCS` under its one-district assumption, and reads the district's record and **every** document under `districts/{id}/settings`. The purge deletes every path the export holds **except two it keeps**: `districts/{id}` and `districts/{id}/settings/policy` (`keptByPurge`, checked again at each delete by `purgePathProblem`). Any other document under `districts/{id}/settings` is deleted with the district.

## Where a district's copy lives

| | Option | For | Against |
| --- | --- | --- | --- |
| A | **`districts/{id}/settings/{name}`, beside `policy`** (recommended) | Already assumed by D7 and the record writer (`policy` lives there). The district is the path, so a rule compares it with the sign-in's district without reading a field, and works for a document that does not exist yet. The export takes it and the purge deletes it with no change (above). Not stamped, as nothing under `districts` is: no field can disagree with the path. One place for every per-district settings document, each tier its own document, as D7 asks ("two separate records so the database rules can enforce the line"). | The server guard treats the `districts` subtree as reached by its path, not by a field, so the accessor must be the only way in (below). The browser must know its district to build the path (item 10). |
| B | A top-level collection keyed by district and name (`districtSettings/{district}__{name}`, with a `district` field) | An ordinary district collection: stamped, field-filtered by the guard like any other. | The rule for a document that does not exist yet has no field to read, so it must take the district out of the document's id: program logic reading meaning out of an id, which the platform has ruled out for district ids (Q12). Two places for a district's settings (this and `policy`). The export and purge need a new inventory entry; the backfill tool's stamp list grows. |

**Recommendation: A.** Names stay as they are (`classSchedule`, `gradingPeriods`, …), so a document's name means the same thing on both paths. The three `disciplineStatus` documents move under clearer names, because `form` alone is ambiguous: `disciplineForm`, `familyMessaging`, `teamsNotices`. **Decided by the lead (P2): they go in their own subcollection, `districts/{id}/status/{name}`, not beside the settings.** The rules block for `status` is `if false` (server only); the export reads it and the purge deletes it like any other document under the district's record once the export's walk lists the subcollection (one entry beside `districts/settings`).

**`serverGrading` does not move.** It is the platform's (inventory `PLATFORM_SETTINGS_DOCS`): the same switches for every district, root-only.

## What A does to each of the four

**The rules.** One new block replaces the `if false` on `districts/{id}/settings/{name}` for the named documents only, the way `teacherManagedSettingsDoc` names them today:

```
match /districts/{districtId}/settings/{name} {
  allow get:    if signedIn() && callerDistrict() == districtId && name in districtSettingsDocs();
  allow write:  if callerDistrict() == districtId
                && (rootAdmin() || (teacher() && teacherManagedSettingsDoc(name)));
  // policy: no browser rule (server only), as today.
}
match /districts/{districtId}/status/{name} { allow read, write: if false; }   // P2: the server's alone
```

- Every grant needs the sign-in to carry its district (`callerDistrict()` reads the claim). **Until the claims are given (priorities item 9, second half), no browser can use the new path,** which is what makes the early steps below server-only.
- **Added 2026-12-26:** under the district switch the shared documents are refused to every district but the one they belong to: [the shared settings documents, one district's](2026-12-26-shared-settings-by-district.md). The block above is still to be built.
- `list` is not granted: nothing lists the collection today, and a list across a district's settings would include `policy`.
- The 17 shared-document cells close in the last step, when the old `settings` block stops granting the seven names. Until then they stay open exactly as today.
- Emulator cases: a district's teacher reads and writes its own seven and is refused the other district's; a student reads and does not write; nobody reads `policy` or the three status documents from a browser; root follows the rules' platform-staff design (one district at a time, Q4).

**The browser's first load.** 15 references in 5 first-load files change from `doc(db, 'settings', name)` to one accessor. Measured on a minimal accessor written for this design (scratch only, minified with the build's own minifier, `rolldown`): read with fallback, a listener with fallback, and a write, **576 bytes minified, 321 bytes gzipped** as a module of its own. Added to a chunk that is already loaded it is somewhat less; each of the 15 call sites changes by a few bytes. **Estimate: about half a kilobyte (gzip) on both Homes.** That is well inside the 8 KB allowance the lead made room for (item 6). The district id the accessor needs is the browser carrying its district (item 10), counted there, not here. Until item 10, the browser's accessor has no district and keeps using the old path, so its first step costs the same half kilobyte and changes nothing.

**Export and purge.** No change to either tool: the export already reads every document under `districts/{id}/settings`, and the purge already deletes all of them but `policy`. The certificate's "kept" list stays two records. One wording point: the purge certificate says it keeps the district's "policy settings"; the bell schedule and the rest are deleted with the district, which is right (they name the district's classes). **The inventory** keeps `districts/settings` as `districtRecord`; the `settings` collection's scope `districtSettings` stays until the old documents are removed, and `DISTRICT_SETTINGS_DOCS` is then the list of names allowed under `districts/{id}/settings`.

**D7's two tiers.**

| Tier | Documents | Who writes, from the move on |
| --- | --- | --- |
| The platform's | the district's record (connectors, capabilities, switches); `familyMessaging` and `teamsNotices` (each a switch, set today by server callables); `disciplineForm` (the server's own status) | The platform only, through the server. No browser rule. |
| The district admin's policy | `policy` (time zone, passing score, words); `classSchedule`, `gradingPeriods` (D7 names "periods per day, the calendar" as the admin's) | **Today any teacher writes the schedule and the grading periods, and that stays** through the move: a move that took a right away from a teacher would be visible. Narrowing them to the district's admins is a product decision for later (below). |
| Teachers' shared instructional settings (D7 does not name these) | `courseProfiles`, `assignmentFolders`, `classPacing`, `weeklyPathGoals`, `skillOverrides` | Any teacher of the district, as today. |

## The migration: the current district sees nothing change

| Step | What | Visible | Writes to production |
| --- | --- | --- | --- |
| 1 | **The accessor**, one for the server (`functions/shared`, used through the request context's district) and one for the browser, and every one of the 48 references goes through it. Each still reads and writes the old documents | No | No |
| 2 | **The server reads the new path first, falling back to the old.** No new document exists, so every read falls back. A count of fallbacks per document per day is written to the server log (names and counts, nothing about a person) | No | No |
| 3 | **The rules block above**, with emulator cases, deployed | No | A rules deploy, no data |
| 4 | **The browser carries its district** (item 10) and **the claims are given** (item 9). Then the browser's accessor also reads new-then-old, and **every write goes to both paths in one batch** (atomic: both or neither) | No | Yes: new documents appear as teachers save |
| 5 | **A copy script, dry run by default** (the backfill tool's shape): for each of the ten documents, copy the old to the new where the new is missing; refuse to overwrite a new document that differs (a teacher saved since step 4, and theirs is newer); conditional writes; a report. The owner's go-ahead | No | Yes, ten documents |
| 6 | **Read the fallback count for a school day.** Zero means every reader finds its district's copy | No | No |
| 7 | **Stop writing the old documents**; readers drop the fallback; the old `settings` block grants only `serverGrading` (root), which closes the 17 cells | No | A rules deploy |
| 8 | The old documents are deleted later, by hand, after a release cycle | No | Yes |

The server half (steps 1 and 2) needs neither item 9 nor item 10, and is what the scheduled jobs need first: each per-district pass reads its district's documents through the accessor inside `runWithDistrictRequest`. The disciplineStatus documents are written only by the server, so they skip step 4's wait: dual-write on the server, copy, stop.

**Why "both paths in one batch" and not "copy, then switch":** the seven documents are written by teachers at any moment. A copy followed by a switch has a window in which a teacher's save lands on the old path after the copy and is lost on the new. Writing both from the moment the browser can, before the copy, closes the window; the copy then only fills documents nobody has saved since.

## The smallest first step

**Built (2026-12-10, decided by the lead, P7), as tests only:** `tests/platform/settingsReachGuard.test.mjs`, with its scan in `tests/platform/helpers/settingsReachScan.mjs`. 48 references in 22 files, per file, may only go down; comments are not code; the scan resolves a collection named by a constant or by the first element of a constant array in the same file, and finds `teamsNotices` that way. It agrees file for file with the syntax-tree count above. Mutation-checked: 17 breaks, each red (two needed a test sample added after the first run: a function whose name only ends in `doc`, and a constant whose name only starts like one that names the collection). On `origin/main` (`f1d410d1`) the table is identical. **Open pull request #755** adds one reference (`functions/shared/latePassStore.mjs`, 2 to 3: a new read of `gradingPeriods` for its refusal summary), so whichever of the two merges second must reconcile: the read goes through the file's existing loader, or the lead raises that one line deliberately. No other open pull request changes the count. **The accessor itself is not built here** (P6: with item 13).

**Step 1, and a ratchet test that holds it.** One accessor on each side, every one of the 48 references moved onto it, reading and writing exactly what they read and write today, and a test in the style of the single-class guard: **the code under `functions/` and `src/` that reaches `settings` or `disciplineStatus` directly, outside the two accessor modules, may only go down from 48 references in 22 files**, and a new file doing it fails with a message naming the accessor. No behaviour changes; the browser costs about half a kilobyte (above). It is what every later step, and the scheduled jobs' per-district passes, stand on.

## Costs

- **Build:** steps 1 and 2 with their tests, about three days (the 31 server references are mechanical; `App.jsx`'s listener needs care). Step 3, the rules and emulator cases, a day. Step 4's browser half is small once item 10 exists. The copy script, a day (the backfill tool's pattern).
- **Running:** a fallback read costs one extra document read per settings read until step 7, on the server and in the browser. These documents are read at sign-in and by a few callables and three scheduled jobs; for the current district this is a few thousand reads a day, cents.
- **First load:** about half a kilobyte gzip on both Homes, from step 1.

## If this is declined

- **B, a top-level collection:** the rules must parse the district out of a document id, the export and purge and the backfill's stamp list each gain an entry, and a district's settings live in two places (this and `policy`). Workable; a habit the platform has chosen against.
- **Copy then switch, without dual writes:** a teacher's save during the window is lost. Not recommended.
- **Leaving the documents shared until a second district:** nothing breaks for one district. But the three scheduled jobs cannot run a per-district pass, and the 17 cells stay open, so a second district cannot start.

---

## Questions for the lead

**Answered by the lead on 2026-12-10** (see "Decided by the lead" at the top): 1 a separate `status` subcollection; 2 yes; 3 the batch; 4 a log line now, the guard's summary later; 5 with item 13, as one module; 6 yes, through the watchdog.

1. **A, `districts/{id}/settings/{name}`**, with the three `disciplineStatus` documents under the same place as `disciplineForm`, `familyMessaging`, `teamsNotices`. Agree, or should the status documents (one written by the server, two switches) live apart from settings (`districts/{id}/status/{name}`)? I recommend together: the rules separate them by name either way, and one place is easier to export, purge and explain.
2. **`serverGrading` stays a single platform document.** Agree?
3. **Dual writes from the browser in step 4** (a batch to both paths), rather than moving the seven writes to a server callable. A callable would free the browser from knowing its district for writes, at the cost of seven new callables and a round trip on each save. I recommend the batch.
4. **The fallback count in step 2** writes names and counts to the server log. Or should it wait for the guard's counting mode and be one of its counts?
5. **The order against item 13** (the light settings module that reads the profile): the browser accessor is a natural part of it. Build them together, or the accessor first as above?
6. **Step 1's ratchet** fails a new file that reaches `settings` directly. Same treatment as the single-class guard: tell the lanes before merging it?

## What stays the owner's

- **The copy in step 5 and the deletion in step 8**, each a write to production. Recommendation: yes to both, the copy after the browser writes both paths, the deletion a release cycle after step 7.
- **Whether a teacher should go on editing the bell schedule and the grading periods**, which D7 counts as the district admin's policy. Recommendation (the lead's too): teachers keep editing them through the move, so nothing visible changes; ask the current district whether only its admins should change them, as a separate small change afterwards.
