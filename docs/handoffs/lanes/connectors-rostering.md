# Lane: connectors and rostering

**Branch:** `claude/lane-connectors-rostering`, stacked on `claude/district-platform-phase2` (merged in at `2ea8ec78`).
**Goal:** make the platform sellable to a district without TEAMS, and design rostering once, in the standard's own terms.
**Written for:** a successor who has not seen the conversation that produced this. Read this file, then the brief beside it (`connectors-rostering-brief.md`: the backlog, the hard rules, the gates), then the design (`docs/plans/2026-12-10-rostering-and-gradebook-connectors.md`).

**Continued by a successor session** from 2026-12-10, working the "Next" list's mechanical items in order.

## Where it stands, in one paragraph

**The brief's whole backlog is done, gated and pushed** (items 1 to 5 and the optional walkthrough, by the first session). **The successor then worked the "Next" list's mechanical items** (4, 5, 2 and 3: Done, rows 7 to 10) **and the lead's items A and B** (rows 11 and 12), and held owner decision 2 with a test (row 13). All gated and pushed; the last, owner decision 8 (row 16), at `50b00543`. **Then the settings move's step 1, server half** (row 17): all 31 server references to the shared settings documents go through one accessor, on exactly today's paths. **Its browser half is held by the lead** (see "Half done"). Nothing new is switched on and nothing is written to production: the token sealing ships with its switch off, the two scripts are dry-run or read-only and were never run against a database, and for the current district Grade Export's zip, manifest and words are byte for byte what they were. **Then the browser's district module** (rows 18 and 19). **Then, with the owner's yes (question 41), the browser's 17 settings references and the district on the session** (rows 20 and 21), **and the settings copy tool** (row 22). **Nothing is half done.** Then two roster findings and a design note on the backfill's undo (row 23), and the undo itself (row 24; its runbook text is below, for the lead to fold into runbook A). What needs the lead: item 13 (the lead will classify `districts/status` with step 3), and the note. What remains needs the lead or the owner: "Needs the lead" items 8 to 12 are this session's findings.

## Done

| # | What | Where | Tests (`tests/platform/`) |
| --- | --- | --- | --- |
| 1 | The design document | `docs/plans/2026-12-10-rostering-and-gradebook-connectors.md` | |
| 2 | A second gradebook connector, `csv-export`: grade files for a district with no gradebook system. No write, no read-back, no attendance, no email, so every feature that needs one is refused for it. With the header off its file is the TEAMS import file byte for byte. | `functions/shared/gradeExportFile.mjs`, `csvText.mjs`, `districtConnectorCatalog.mjs` | `gradebookCsvExport.test.mjs` (12), `csvText.test.mjs` (7) |
| 3 | The gradebook contract, version 2 | `functions/shared/districtConnectors.mjs` | `gradebookContract.test.mjs` (8), `districtConnectors.test.mjs` (17, re-anchored) |
| 4 | The rostering contract, version 2, in OneRoster's terms; `manual` re-expressed against it; `roster-file`, which reads a OneRoster CSV bundle (1.1 or 1.2) or one simple spreadsheet and reports what would change. It writes nothing. | `functions/shared/rosterContract.mjs`, `rosterFile.mjs`, `rosterReport.mjs`, `rosterMembership.mjs` | `rosterContract.test.mjs` (14), `rosterFile.test.mjs` (13), `rosterReport.test.mjs` (33) |
| 5 | The lookup for outside ids, as a pure module. No collection is written. | `functions/shared/outsideIds.mjs` | `outsideIds.test.mjs` (13) |
| 6 | A walkthrough of the new teacher view for a made-up district on `csv-export` with no messaging | | `districtWithoutTeamsWalkthrough.test.mjs` (10) |
| 7 | *(successor)* A script that reads a folder of roster files and prints the report (Next, item 4). Read-only: no write mode, every read masked to the fields it names, a record of another district left out and counted, stdout names no student. Without `--project` it reads the files only. It goes through the district's own rostering connector, so a district whose profile does not name `roster-file` is refused. **Not run against real records.** | `scripts/report-roster-file.mjs` | `rosterFileReportScript.test.mjs` (11; 18 mutations, all caught) |
| 8 | *(successor)* MathMaster's roster written as files in the standard's layout, version 1.1 or 1.2, full files only (Next, item 5). Writes whatever lists it is handed, with the standard's full header rows; the reader reads back exactly what it wrote; MathMaster's own roster (`statedRoster`) written and read back makes a report that says nothing would change. It does not choose ids: see "Needs the lead", item 10. | `functions/shared/rosterExport.mjs` | `rosterExport.test.mjs` (11; 20 mutations, all caught) |
| 9 | *(successor)* Grade Export's package takes the district's file writer (Next, item 2). With none given, the zip is byte for byte what it was; with a made-up `csv-export` district's writer, the same folders, file names and manifest, its header row in each file, and no name. | `src/platform/gradeTransfer/gradeTransferPackage.js` | `gradeTransferPackageWriter.test.mjs` (4; 5 mutations, all caught); fixture `helpers/gradePackageFixtures.mjs` |
| 10 | *(successor)* Grade Export's manifest and the Files view's sentences take the district's word for its gradebook (`gradebook.name`, else "Gradebook"; the new teacher view's rule) (Next, item 3, the part that can be built today). For the current district the zip, the manifest and every sentence are byte for byte what they were. **Not done**: the files themselves (the screen does not yet hand the package the district's writer, "Needs the lead", item 12), and the full product name and TEAMS's import question (item 11). | `src/platform/gradeTransfer/gradeExportDistrict.js` (new), `gradeTransferModel.js` (`packageManifest` takes the word), `gradeTransferPackage.js`, `src/components/teacher/GradeTransferCenter.jsx` | `gradeExportDistrict.test.mjs` (10; 8 mutations on the final code, all caught) |
| 11 | *(successor, assigned by the lead)* Teachers' Google tokens sealed in the application (AES-256-GCM, key from the secret store), **switch off** (`SEAL_TEACHER_TOKENS = false`). Off: every write is byte for byte what it was and no key is asked for. On: writes are sealed. Either way a read accepts both forms. A dry-run-by-default script re-seals stored records (never run). Details under "Item A" below. | `functions/shared/tokenSealing.mjs`, `functions/lib/classroom.js`, `scripts/seal-teacher-tokens.mjs`, `scripts/lib/teacherTokenReseal.mjs` | `tokenSealing.test.mjs` (12), `teacherTokenSealing.test.mjs` (9), `teacherTokenReseal.test.mjs` (8); 43 mutations, 42 caught, 1 equivalent (below) |
| 12 | *(successor, assigned by the lead)* `npm run budget:exact`: the first-load budget measured with the build's stamp held fixed, in a temporary directory that is deleted afterwards. The same code measures the same (run twice on one commit: identical file names and numbers). CI's check, its baseline and what CI runs are unchanged; the check gained an optional `--dist <dir>`, which refuses `--write-baseline`. Two lines in `docs/ci.md`. | `scripts/first-load-exact.mjs` (new), `scripts/check-first-load-budget.mjs`, `package.json`, `docs/ci.md` | `firstLoadExact.test.mjs` (5; 12 mutations, all caught) |
| 13 | *(successor; owner decision 2, 2026-12-10)* A grade file never carries a student's name: held for every gradebook connector that writes files, under every layout its district may choose, with rows that also carry names, an email and the account key. A connector added later is covered without a new test. | | `gradeFileNeverNamesAStudent.test.mjs` (4; 3 mutations, all caught) |
| 14 | *(successor; "Needs the lead" item 12, decided by the lead)* Grade Export writes the district's own files. The connector catalog loads a vendor's own modules only through `load()`, by a loader the browser's bundler does not follow (no screen calls `load()`); the catalog checks a TEAMS profile with small copies of three facts, held equal to their definitions by a test (`teamsGradebookProfile.mjs`); the screen fetches the district's writer when a file is made, before anything is recorded. The current district's zip is byte for byte what it was; a district on `csv-export` gets its own format. First loads: see "Needs the lead", item 12. | `functions/shared/districtConnectorCatalog.mjs`, `functions/shared/teamsGradebookProfile.mjs` (new), `src/platform/gradeTransfer/gradeExportDistrict.js`, `src/components/teacher/GradeTransferCenter.jsx` | `connectorCatalogVendorLoading.test.mjs` (4), `gradeExportDistrict.test.mjs` (10); 24 mutations, 23 caught, 1 equivalent |
| 15 | *(successor; the lead's decision O9, 2026-12-10)* The roster export takes every id from `exportIdFor(kind, record)` and from nowhere else: each record's `sourcedId` and every column that points at another record. Its only implementation today refuses ("no export ids are issued yet"), so nothing can be exported by default and MathMaster's own ids (a teacher's email, `|` separators) can never leave by accident. Every id written is checked against the standard's characters; a password and other systems' ids for a person are never written. Issuing the random `mm-` ids of O9 is the lead's, with the lookup's collection. | `functions/shared/rosterExportIds.mjs` (new), `functions/shared/rosterExport.mjs` | `rosterExport.test.mjs` (16; 19 mutations, 18 caught, 1 equivalent) |
| 16 | *(successor; owner decision 8, handed over by the lead)* **A new district gets the grade file export by default**: `PLATFORM_DEFAULT_PROFILE.gradebook.adapter` is `csv-export`, not `none`. The current district's resolved profile is identical, field for field (a test rebuilds it under the old default); its extension still builds byte for byte. A default district has every gradebook feature off and is refused each one it switches on, by the connector; a district record that switches one on is now refused by `districtRecordProblems` too (it consults the connector registry). First loads: `signIn` 136,795 → 136,795, `studentHome` 705,691 → 705,699, `teacherHome` 820,500 → 820,521, same files, name churn; `budget:exact` unchanged. | `functions/shared/districtProfile.mjs`, `functions/shared/districtRecord.mjs` | `gradebookCsvExport.test.mjs` (+2 tests), six tests re-pointed at `none` by name where `none` was what they held (`districtProfile`, `districtConnectors`, `districtRecord`, `districtExtensionBuild`, `gradebookCsvExport`, `gradeExportDistrict`); 3 mutations, all caught |
| 17 | *(successor; the lead's settings move, step 1, server half)* One accessor for the shared settings documents (`settings/{name}`, `disciplineStatus/{name}`), still on today's paths: `SHARED_SETTINGS_DOCS` names each of the 11 documents and where it lives; `sharedSettingsPath(name)` is the one place marked LATER STEPS for the per-district path, its fallback and the dual write (the design's steps 2 and 4). The server's 31 references in 16 files moved onto it, one commit per file, each lowering the ratchet (`settingsReachGuard`: 48 → 17; the 17 left are the browser's six files, held). Same documents, same reads, same writes and merge options, same transaction reads; `setSharedSetting` writes stay visible to the district-stamp guard and the tenancy inventory, which now read the accessor's calls through the map. Functions manifest identical (267). | `functions/shared/sharedSettingsDocs.mjs` (new), `functions/lib/sharedSettings.js` (new, the CommonJS wrapper), the 16 server files (listed below) | `sharedSettingsDocs.test.mjs` (7; 11 mutations, all caught); re-anchored on the accessor's calls and mutation-checked: `gradeSplitSwitch`, `responseCheckpointFinalizer`, `stepSubmissionServerVerification`, `disciplineCallables`, `phase7Integration`; `districtStamping` and `tenancyInventory` read `setSharedSetting`/the map (mutation-checked); `weeklyPathSlotOneOpenSession` and `pathServerOneRule`, which run a callable's own source with injected dependencies, now inject the real accessor |
| 18 | *(successor; the lead's assignment, the owner's yes to question 37)* **The browser's district module**, stage A of `docs/plans/2026-12-10-browser-district-module-design.md`: `src/platform/district/districtSettings.js` holds the current district's first-load settings (time zone, passing score, periods per day, the term and class-period words), a copy held equal to its profile, read through `districtSetting(name)`; and the shared settings accessor's browser half (`sharedSettingRef`, `readSharedSetting`, `watchSharedSetting`, `writeSharedSetting`) over `functions/shared/sharedSettingsDocs.mjs` (B3). The class period's word joins the profile, `settings.periodName`, default `period` (B4). The two first-load literals moved to it (the support record's time zone; the workspace's passing-grade colour). Nothing a person sees or saves changes: a test runs the module's own code against a recording Firestore and finds every write byte for byte the call it replaces, with nothing added. First loads (stamp fixed): `signIn` 136,820 → 136,824 (+4, the entry's hashed names only: same size raw, identical otherwise), `studentHome` 705,744 → 706,068 (**+324**), `teacherHome` 820,560 → 820,871 (**+311**), no new file; `budget:exact` 133.6 / 689.2 / 801.3 → 133.6 / 689.5 / 801.6 KB. | `src/platform/district/districtSettings.js` (new), `functions/shared/districtProfile.mjs`, `src/platform/supportEvidence/supportEvidenceStore.js`, `src/app/student/assignmentWorkspaceView.jsx` | `districtSettings.test.mjs` (11), `districtProfile.test.mjs` (`periodName`), `districtBrowserWholeWrites.test.mjs` (reads the accessor's calls); 16 + 5 mutations, all caught |
| 19 | *(successor; decided by the lead: sign-in gains nothing)* **The caller's district, in one place**: `callerDistrict(user)` reads the `district` claim from the token the browser already holds, never forcing a refresh; missing, empty, malformed or unreadable answers `null`, which is every caller today (no claim is issued). The session has no claims to read instead: `toSession` copies role, student id, email and flags only. Nothing calls it yet, so the build leaves it out: first loads identical. **Option (1), `district: claims.district \|\| null` in `toSession`, measured** (stamp fixed, on row 18's code): `signIn` 136,824 → **136,828 (+4)**, `studentHome` 706,068 → 706,081 (+13), `teacherHome` 820,871 → 820,903 (+32). If the owner says yes, `callerDistrict` becomes `(session) => session?.district ?? null`. | `src/platform/district/districtSettings.js` | `districtSettings.test.mjs` (+4: claim present, absent or malformed, unreadable, no second reader); 7 mutations, all caught |
| 20 | *(successor; the owner's yes, question 41)* **The browser's 17 shared-settings references go through the district module**: six files (`src/App.jsx`, `assignmentLibraryControls.js`, `classSettingsControls.js`, `PointsAndPasses.jsx`, `responseDetailStore.js`, `pathStore.js`), same documents, reads, writes, options and listener. The settings ratchet is at 0 (48 at the start). The module's listener is `watchSharedSetting`, held to the platform's listener rule (`listenerLifecycleGuard`). First loads from before the module (`491931bb`, stamp fixed): `signIn` 136,820 → 136,840, `studentHome` 705,744 → 706,530, `teacherHome` 820,560 → 821,366, one more file on each Home. | the six files, `src/platform/district/districtSettings.js` | `districtSettings.test.mjs` (every file's calls), re-anchored: `gradeSplitSwitch`, `liveClassScheduleSync`, `settingsReachGuard` (table empty; real-program check anchored on the 22 moved files); the listener guard catches the schedule listener leaked (mutation) |
| 21 | *(successor; decision (a), the owner's yes, question 41)* **The session carries the sign-in's district**: `district: claims.district \|\| null` in `toSession`; `callerDistrict(session)` answers it when it is non-empty text, else null; the token-reading path is gone, so the claims are read in one place. No claim is issued today: every session says null. **Totals from before the module: `signIn` 136,820 → 136,848 (+28, approved about 33), `studentHome` 705,744 → 706,523 (+779), `teacherHome` 820,560 → 821,359 (+799); `budget:exact` 133.6 / 690.0 / 802.1 KB, within baseline, baseline unchanged.** | `src/auth/AuthProvider.jsx`, `src/platform/district/districtSettings.js` | `districtSettings.test.mjs` (present, absent, empty, malformed, against `toSession`'s own source); 9 mutations, all caught |
| 22 | *(successor; the lead's assignment, settings design step 5)* **The settings copy tool**: `scripts/copy-district-settings.mjs` copies the ten shared documents (not `serverGrading`) to the district's own place, `districts/{id}/settings/{name}` and `districts/{id}/status/{name}` (P1, P2; the paths now in `sharedSettingsDocs.mjs`, `districtSettingsPath`). Dry run by default: each document's state (to copy, already equal, differs, no source) with a SHA-256 of its values, and the plan's fingerprint. `--execute` needs `--project` typed twice, `--district`, the fingerprint, `--operator` and a new `--out`; refuses unless the district's record is the only one and active, and every document is still as the dry run read it; one transaction, a copy is a create; the sources are only read. **The rule for a copy that differs: refused, its differing fields listed (names only), unless `--overwrite`.** Run again: all "already equal", nothing written. Never run against anything but the emulator. A new section in the go-ahead runbook, with its own go-ahead. | `scripts/copy-district-settings.mjs` (new), `scripts/lib/districtSettingsCopy.mjs` (new), `functions/shared/sharedSettingsDocs.mjs`, `package.json` (`test:district-settings-copy:emulator`, port 8185), `docs/plans/2026-12-10-district-go-ahead-runbooks.md` (one section added) | `tests/integration/districtSettingsCopy/` (7, in the emulator), `districtSettingsCopy.test.mjs` (7); 15 mutations, all caught |
| 23 | *(successor; the lead)* **Two roster report findings** the lead named that were missing: `class-has-no-teacher` (enrollments sent in full, and news: a new class, or ours has a teacher the roster no longer names; the finding says the default scope looks only at classes our teachers teach or that are linked) and `roster-teacher-has-no-email` (a teacher with no email and no link). The rest of the lead's list the first session's report already finds. Port fix: the settings copy suite on 8185; no two emulator configurations may share a port (`integrationSuiteCoverage`). **A design note for the lead, not code:** how the backfill's `--execute` should record what it changed so its undo can be done (gap 10 of the two-district rehearsal): `docs/plans/2026-12-11-backfill-undo-note.md`. | `functions/shared/rosterReport.mjs`, `tests/integration/districtSettingsCopy/firebase.json`, the note (new) | `rosterReport.test.mjs` (+2 tests; 9 mutations, all caught), `integrationSuiteCoverage.test.mjs` (+2; 4 mutations, all caught) |
| 24 | *(successor; the lead's assignment, from the accepted note `docs/plans/2026-12-11-backfill-undo-note.md`; gap 10 of the two-district rehearsal)* **A backfill run can be undone.** The backfill's `--execute` now writes, beside its report, `backfill-stamped.jsonl`: each record's path before its batch (`intent`) and after its write (`stampedAt`, the write's own time to the nanosecond), flushed before the journal moves; the report gains `stampedList { file, lines, sha256 }`; nothing is added to the record or the database. `scripts/undo-district-backfill.mjs`, dry run by default, takes `district` off a record only where it still names this district AND its update time is the backfill's write, conditionally; a record saved since, no longer this district's, or only about to be stamped is left and listed; a failed condition is never retried. It refuses while stamping is on (the field would come straight back), for a list that is not the report's (count or SHA-256), and for a project, district or collection that is not the run's. The existing backfill tests (16) and emulator suite (2) pass with their files unchanged. | `scripts/lib/districtBackfill.mjs` (the list and one report field), `scripts/lib/districtBackfillUndo.mjs` (new), `scripts/undo-district-backfill.mjs` (new), `package.json`, `.github/workflows/full-platform-suite.yml` (one step) | `tests/integration/districtBackfillUndo/` (3, port 8190: the backfill's records, five saved again after it, fifteen undone exactly to before, five left; a second undo removes nothing; no trigger stirs on the undo's real before and after; refusals; a cut-off run's intent left), `districtBackfillUndo.test.mjs` (7); 19 mutations, all caught |
| 25 | *(successor; the lead, gap 18 of the two-district rehearsal)* **The accounts purge has a practice path.** `openAdminServices` opens the Auth, Firestore and Storage emulators, with no credentials, only when all three are set AND the project is a `demo-` one; otherwise the live services, as before. The export-and-purge suite starts Auth (9187) and Storage (9197) too, with a deny-all `storage.rules` of its own; a new test runs the real accounts purge end to end on an ended district: its accounts and file deleted; another district's, an unproven look-alike (named in the certificate), a stranger and a file elsewhere left; the database unchanged. | `scripts/lib/districtDataCli.mjs`, `scripts/purge-district-accounts.mjs`, `package.json`, `tests/integration/districtExportPurge/firebase.json`, `storage.rules` (new, for the suite) | `accountsPurge.test.mjs` (1, emulators), `districtDataCliEmulators.test.mjs` (2); 3 mutations, all caught |
| 26 | *(successor; the lead, gap 16 of the two-district rehearsal)* **A backfill no longer depends on whose ids sort first.** With `otherDistricts: 'count'` (the backfill only; the claims tool keeps its refusal), another district's record is accepted when it is sound (`districtRecordProblems`, record and policy), and a record of that district is counted (`report.otherDistricts`) and left instead of stopping the run. A record naming a district with no record still stops it. Rehearsal step 3b turned round: A's backfill runs with B's record present. | `scripts/lib/districtBackfill.mjs` | `districtBackfill.test.mjs` (B4 to the new rule, +1), `tests/integration/districtBackfill/twoDistricts.test.mjs` (2: ids before, between and after; an unsound record), rehearsal 3b; 5 + 2 + 2 mutations, all caught |
| 27 | *(successor; the lead, gap 8 of the two-district rehearsal)* **A second district only once the current one is complete.** `scripts/backfill-district.mjs --count-all --project --district --out <new file>` (reads only) writes a completeness report: every collection the backfill plans, the nine the browser rewrites whole included, with the project, the time and a fingerprint. `writeDistrictRecord`, while ANOTHER district's record is there, refuses unless handed a report (`--completeness <file>`) that is unedited, the current district's, THIS project's, counted under 30 minutes ago, and has no record without a district; the current district's own record written again stays "unchanged". Rehearsal step 3a turned round: refused, then the rest of A backfilled and counted, then written. | `scripts/lib/districtCompleteness.mjs` (new), `scripts/lib/districtRecordWriter.mjs`, `scripts/write-district-record.mjs`, `scripts/backfill-district.mjs` | `districtCompleteness.test.mjs` (3), rehearsal 3a; the records suite's `write` helper passes a report and the writer's unit fake lists documents (the lead's leave); 13 mutations, all caught (stale, other project, future, edited, another district, a missing collection, records left, the guard, the report itself) |
| 28 | *(successor; the lead, settings move step 3, server half)* **The server can read a district's own settings, behind two switches that are off.** `readDistrictSettings` (read the district's copy, `districts/{id}/settings|status/{name}`, falling back to the shared document with a log line naming the district and document) and `dualWriteDistrictSettings` (write the district's copy and the shared document in ONE batch, both or neither, the design's step 4, with each write's own merge or replace). The district is `requestDistrict()`'s, asked only when a switch is on for the call; `serverGrading` never moves. Off, every one of the server's 36 references (the 31, with the two outboxes' reference now five uses) makes today's calls, proven by running each. The reads inside transactions moved to `txGet`; the stores that read the shared module directly are loaded after it is bound. Switch lines with the rehearsal lane; read as off while absent. The lead's rules: the read switch counts only while the dual write is on (no stale copies from one switch), and may be turned on only after `requestDistrictFromAccount` and once every function that reads settings runs under the wrapper (a test lists the 49 and prints how many are not: 26 today). A sign-in naming an unknown district is refused a settings read once that switch is on (the shared document is the current district's). P5: one fallback line per fallback READ for now, not per request; it moves into the server guard's summary when the guard is attached. No server write of a shared settings document is inside a transaction; one added there must set both places on the transaction (a comment at the write says so). The accessor is NOT_WIRED in the stamp test (it writes what its callers stamped), proven by `stampedCallers.test.mjs`: neither place is one the stamp writes a district into, so the stamp is stood in by one that tags. | `functions/shared/sharedSettingsDocs.mjs`, `functions/lib/sharedSettings.js`, `functions/lib/familyMessageOutbox.js`, `functions/lib/teamsNoticeOutbox.js`, `functions/lib/latePassSteps.js`, `functions/lib/latePassFacts.js`, `functions/rewardsFunctions.js`, `functions/shared/latePassStore.mjs`, `package.json`, CI | `sharedSettingsStep3.test.mjs` (14), `tests/integration/districtSettingsRead` (8, port 8192), `districtStamping.test.mjs` (the NOT_WIRED entry, the lead's leave), `sharedSettingsDocs.test.mjs` (the "not built" test re-anchored to behaviour), `tenancyInventory.test.mjs` (its scan also reads the transaction reads); 19 + 6 mutations, all caught |
| 29 | *(successor; the lead, gap 4 of the two-district rehearsal)* **A district the program's own list does not have can be given a record, from a profile file.** `scripts/write-district-record.mjs --profile <file>`: one JSON object with `id`, `name`, `shortName`, `state` and only the profile's own sections; every problem reported at once (unknown fields, missing ones, a bad id, each section's own, a value that looks like a secret), nothing defaulted beyond what the program's own list gets; a district the list has is refused (its record comes from `--district`). The dry run prints the documents and a plan fingerprint over the file's exact contents and the aliases; `--execute` needs it typed back, and a file changed since is refused. Gap 8 applies as before. **Inert until `knownDistrictsFromRecords`**: the tool says so every time, and runbook G says so. The built-in route is unchanged. | `scripts/lib/districtProfileFile.mjs` (new), `scripts/write-district-record.mjs`, runbook G above | `districtProfileFile.test.mjs` (7), the records suite (+1: the real script, dry run, a stale fingerprint, written, unchanged, the reader lists it), rehearsal 3a turned round (through the script); a made-up district only in `tests/platform/fixtures/madeUpDistrictProfile.json` |
| 30 | *(successor; the lead)* **The readiness report: what is in place for a district, and what is not. READS ONLY.** `scripts/district-readiness.mjs --district <id> \| --profile <file> --project <id> [--completeness <file>] [--json]`; there is no `--execute`. One line each, READY or NOT READY with why, or NOTED: 0 the profile file (when named by one); 1 the record (the reader, `districtRecordProblems`); 2 every other district's record; 3 completeness per collection, with its age (counted now, or a report handed in, judged by `completenessProblems`); 4 the settings copy (the copy tool's own plan: not copied, or differs, by field name); 5 the switches, NOTED, said to be this checkout's and not what is deployed; 6 accounts, staff and students apart (the claims tool's own count, through a role-filtered account list), counts only; 7 the rules' flag, NOTED; 8 (added: without it the rehearsal's B read ready) known to the server: the server's own decision for a sign-in labelled with the district (`callerDistrictId`), as this checkout's code makes it. Exit 0 only when no line is NOT READY. No person's name, id or email in any output. **Then, the lead's (a) and (b):** `--expect <name>=<true|false>` (repeatable; this checkout's switch names and `enforced` for the rules flag; anything else refused, exit 2) gives each named switch its own judged line, `5. switch <name> (this checkout)`, and judges line 7; without it both stay NOTED. The tool holds no targets: the runbooks say them (A, G and H above). Line 6 says NOTED `no accounts yet` for a district with none (a new district before rostering), and judges accounts lacking the label NOT READY only with `--expect issueDistrictClaim=true`; otherwise it notes them. Line 8 kept. | `scripts/district-readiness.mjs`, `scripts/lib/districtReadiness.mjs` (new), `package.json`, CI | `districtReadiness.test.mjs` (10, a line at a time), `tests/integration/districtReadiness` (5, Firestore 8194 + Auth 9194: not ready with each why, made ready, a district with no record, a stale report, refusals; nothing written, no person in any output), rehearsal 3b2 (A ready; B not ready, only "known to the server"); 21 + 6 + 1 mutations, all caught |

110 new tests. **Every one was mutation-checked**: the code was broken on purpose, one behaviour at a time, and the tests had to go red. 209 mutations, all caught on the final code (24 file export, 17 gradebook contract, 21 outside ids, 134 rostering, 13 walkthrough). Fixtures: `tests/platform/helpers/rosterFixtures.mjs` (a made-up school, as files in the standard's layout and as MathMaster records).

Item 5 was built before item 4 because the comparison in item 4 uses the lookup.

## Half done

Nothing. (The browser's 17 settings references and the district on the session, held earlier, went in with the owner's yes, question 41: rows 20 and 21.) The earlier held browser half, for the record: **the settings move's step 1, browser half, as a module of its own (decision (b), 2026-12-10), superseded by row 18's module.** It adds to the student's first load, and the settings design's decision P5 has the browser accessor built together with the light settings module (priorities item 13) and the browser carrying its district (item 10), as one module, so the first load pays for one new file once. The lead writes that combined module's design from the numbers below. To rebuild it:

- **New** `src/platform/settings/sharedSettings.js`: `sharedSettingRef(db, name)` = `doc(db, ...sharedSettingsPath(name))`; `readSharedSetting` = `getDoc` of it; `listenSharedSetting(db, name, ...observer)` = `onSnapshot` of it; `writeSharedSetting(db, name, value, options)` = `setDoc(ref, value)`, or `setDoc(ref, value, options)` only when options are given. New test `tests/platform/sharedSettingsBrowser.test.mjs` (4: the Web SDK's real reference paths, an unknown name refused, the source contract, every moved file's calls).
- **The six files, 17 references**: `src/App.jsx` (4 reads and the `classSchedule` listener), `src/app/teacher/controls/assignmentLibraryControls.js` (2 writes), `classSettingsControls.js` (the schedule's ref, read then written, and the `courseProfiles` write), `src/components/teacher/next/PointsAndPasses.jsx` (1 read), `src/platform/grades/responseDetailStore.js` (the `serverGrading` read), `src/platform/path/pathStore.js` (3 reads, 3 writes).
- **Tests re-anchored** (all mutation-checked): `gradeSplitSwitch` (the browser's `readSharedSetting(db, 'serverGrading')`), `liveClassScheduleSync` (`listenSharedSetting(db, 'classSchedule', …)` and the map's path), `districtBrowserWholeWrites` (the detector reads `writeSharedSetting(db, NAME, value, options)` and `sharedSettingRef(db, NAME)` through `SHARED_SETTINGS_DOCS`, and skips the accessor's own `setDoc`; its hand reading is unchanged; 5 mutations, all caught), and `settingsReachGuard` (table empty, `PINNED_TOTAL = 0`; with the table empty, the check that the scan reads the real program is anchored on the 22 moved files: each is read by the scan, via a new `settingsReachFiles()` in `tests/platform/helpers/settingsReachScan.mjs`, and each calls the accessor; 3 mutations, all caught). Commit App.jsx last: until then the guard's `found['src/App.jsx'] > 0` holds.
- **Measured** (stamp fixed, spine at this branch's head before it): `signIn` 136,820 → 136,839 (name churn), **`studentHome` 705,744 → 706,340 (+596, 192 → 193 files)**, **`teacherHome` 820,560 → 821,170 (+610, 232 → 233 files)**; the budget check still passes (`studentHome` 689.2 → 689.8 KB). The cost is one new shared chunk, `sharedSettings-*.js`, 1,163 bytes raw, **557 gzip**: the accessor and the map of `sharedSettingsDocs.mjs` (11 names, the error class), split out by Rollup because the first load (App.jsx) and lazy chunks both import it. With it, the related tests were 285 files, 3,107 tests, 0 fail.

## Decisions made, and why

The design document has the options weighed for each. This is the list, so nobody re-decides one by accident.

**Gradebook**

1. **Two questions where there was one: `gradeFiles` beside `gradePassback`.** "Grades reach the gradebook" is true of a file only if a person uploads it. TEAMS has both; the file export has the first.
2. **`defaultCapabilities` is out of the gradebook contract; `gradeFile(rows, section)` is in.** The old operation's answer was TEAMS's own list, which only one vendor could give, and no core code called it. The TEAMS code still reads that list itself (`districtTeamsCapabilities`). `gradeFile` is the one thing every gradebook connector answers in the same shape: `{ text, extension, mediaType }`, or null with no gradebook.
3. **Each feature that depends on a slot names the capability it rides on** (`CONNECTOR_SLOTS[slot].needs`), and a connector that claims a feature without it is refused at registration. With one connector that could do everything, the link was never written down.
4. **`transport` is one of four words, and every slot's contract has a version.** Gradebook and rostering are at 2; the rest at 1. A change to a contract raises its version.
5. **`csv-export` carries no feature.** Every gradebook feature today needs a write, a read-back, attendance or an email.
6. **A district's file layout is its `gradebook.capabilities`**, with defaults (a header row, student number then grade, comma). That field already meant "what this district's gradebook accepts", and core never reads inside it. No new profile field.
7. **A grade file holds the district's student number and the grade, never a name.** Today's rule for TEAMS files, kept. A name column is one entry in a list if the owner decides otherwise.
8. **The platform default stays "no gradebook".** A new connector is off until a district's profile names it.
9. **No browser file was changed.** See "Needs the lead", item 1.

**Rostering**

10. **A connector only reads; one comparison in core serves every connector.** So ClassLink, Clever and Edlink are each a translator into the same snapshot, with no matching logic of their own.
11. **The snapshot is in the standard's field names, and a person's roles are a list** (version 1.2's shape; a 1.1 file is read into it). The newer shape holds the older; the reverse is not true.
12. **What MathMaster does not read is not kept**: demographics, passwords, phones, guardians, login names. A privacy position; a field is added the day a feature needs it.
13. **Membership exists only as enrollments.** No field on a snapshot's user names a class, none on a class names a teacher. MathMaster's side is read through `rosterMembership.mjs`, which answers with a list. This is how the contract avoids deepening "one class per student, one teacher per class".
14. **Nobody is matched by name.** A student: a lookup entry, else the roster's `identifier` equals exactly one student's district number (leading zeros ignored). A teacher: a lookup entry, else email. A class: a lookup entry, else its students.
15. **A class is matched by its students only if one of our teachers teaches it.** The first version matched any class that way, and a test showed an English class "matching" the Algebra class, because the same children sit in both. Level rivals are left undecided and their students held, never reported as moved.
16. **By default only classes that are linked or taught by a MathMaster teacher are looked at** (`scope: 'teachers'`); `scope: 'all'` is for a small file a district prepared for MathMaster.
17. **A list that was not sent is never read as "sent and empty".** A full list with a record absent means gone; a list of changes means unchanged; a list not sent says nothing. A file that is promised but unusable makes its list "not sent".
18. **`roster-file` only reports.** It says it cannot apply (`canApply: false`), answers "people keep the roster", and a profile that asks it for `rostering.mode: apply` does not validate. The rule is the slot's, so it holds for every future connector.
19. **A district names the system that issued its roster ids** (`rostering.system`; left out, the connector's id), so changing how a roster arrives keeps every link.

**Outside ids**

20. **Four parts: district, system, kind, id.** The kind is there because the standard promises an id is unique only among records of its own kind.
21. **The entry's key is a fingerprint**: `o1-` and the SHA-256 of the four parts. The same id cannot get two entries, and no outside id is ever in a document's path or a log line.
22. **An id is kept exactly as issued.** One that would need trimming is refused, not cleaned. Case is not folded.
23. **An entry points at our record by kind and id, not by path, and is retired, never deleted.**
24. **The district's student number (`sisStudentId`) stays an ordinary field** and is not in the lookup: it is the standard's `identifier`, not its `sourcedId`.

## Next, in order

Each says how, and is marked **Mechanical** (any model can do this from what is written here) or **Needs the lead** (a decision or a shared file first).

1. **Room in the teacher's first load.** *Needs the lead* (it is the lead's own item 6; see "Needs the lead", item 1, for the measurements and a candidate). Nothing below that touches a browser file can be told from noise until this is done.

2. **Done by the successor (Done, row 9).** Grade Export's package takes the district's file writer. *Mechanical, after item 1.*
   - File: `src/platform/gradeTransfer/gradeTransferPackage.js`. Change `buildGradebookZip = (units) =>` to `(units, { fileText = teamsCsv } = {}) =>` and use `fileText(unit.rows)` for each file's body. That is the whole change; it was made, tested and taken back out only because of item 1.
   - The test must prove: with no writer given, the zip is byte for byte what it is today; given `(rows) => districtConnector('gradebook').operations.gradeFile(rows, section).text` for a made-up `csv-export` district, the same folders, file names and manifest, with the header row in each file and no student's name in any. Copy the zip reader from `tests/platform/gradeTransferDistrictIdCorrection.test.mjs` (`zipEntries`).

3. **Done by the successor as far as the contracts reach (Done, row 10); the rest waits for the lead ("Needs the lead", item 11).** The Grade Export screen and the manifest take their words from the connector. *Mechanical but large and slow, after item 1.* The lead's commit `205d28cf` moved the model out of the first load, so nothing had to be moved to make room.
   - Files: `src/components/teacher/GradeTransferCenter.jsx` (its own text says "TEAMS" throughout), `packageManifest` in `src/platform/gradeTransfer/gradeTransferModel.js` (three lines name TEAMS; that module is in the teacher's first load, so move `packageManifest`, `gradePackageFileName` and their helpers into the package module first, which also makes room).
   - Pattern to copy: `src/platform/teacher/nextView/districtWords.js` (a district's words from its profile, fetched lazily, never in a first load).
   - The test must prove: for the current district every string and the manifest are character for character what they are today; for a made-up `csv-export` district no "TEAMS" appears. The screen's text is pinned by many tests that read it as text: follow `docs/handoffs/SOURCE_CONTRACT_PLAYBOOK.md`, re-anchor to behaviour, mutation-check.

4. **Done by the successor (Done, row 7); running it is not.** A script that reads a roster file and prints the report. *The script is mechanical; running it on real records needs the owner's go-ahead (it reads student records) and the lead's item 29 (the caller's district).*
   - Pattern to copy: `scripts/write-district-record.mjs` (dry-run by default). It reads a folder of files as text, calls `readRosterFiles`, reads students (`grades`), `classes` and `teacherDirectory`, calls `planRosterReport` and prints `describeRosterReport`.
   - The test must prove it writes nothing: hand it a database stand-in that refuses every write (`tests/platform/helpers/readOnlyFirestore.mjs`).
   - **Read the first real file a district sends in report mode and have a person look at it before building on it.** The standard says which columns exist, not that a given system fills them (design, section 6, point 7).

5. **Done by the successor (Done, row 8); not yet fit to leave MathMaster ("Needs the lead", item 10).** A OneRoster export of MathMaster's own roster. *Mechanical.* `statedRoster` in `rosterReport.mjs` already states the records in the standard's terms; what is missing is writing the files with `csvLine` (`csvText.mjs`) and the standard's header rows (they are written out in `tests/platform/helpers/rosterFixtures.mjs`). The test must prove the reader reads back what was written.

6. **Linking: a person links a roster class to one of ours, and maps a roster course to a MathMaster course.** *Needs the lead.* It is the first thing that writes lookup entries, so it brings a collection (suggested name `outsideIds`, a district's, server-only), its rules, its tenancy inventory entry and the stamp. `firestore.rules` is not this lane's to touch.

7. **Schools as records** (decision log Q6). *Needs the lead.*

8. **Applying a report.** *Needs the lead, and the owner's go-ahead: it writes student and class records.* The rule already decided: it acts only on classes a person has linked, and never drops an enrollment silently.

9. **Memberships as records** (the end of "one class per student"). *Needs the lead.* Nothing built here has to be redone: `rosterMembership.mjs` is the one place that changes.

10. **ClassLink, Clever or Edlink.** *Needs the owner first (partner agreements), then mechanical.* Each is one module beside `rosterFile.mjs` that ends in `buildRosterSnapshot(...)`, and one entry in `districtConnectorCatalog.mjs`. Clever nests a section's students and teachers inside the section and must be flattened into enrollments. The test must prove, on made-up payloads, that the snapshot it returns is what the file reader would return for the same school. Everything about ClassLink in the design is unverified.

11. **A district student number that is not all digits.** *Needs the lead* (it is a profile setting: the inventory lists the ID format as one). Today a roster `identifier` with letters cannot be matched, and the report says so.

## How to verify

```
node --test tests/platform/gradebookCsvExport.test.mjs tests/platform/gradebookContract.test.mjs \
  tests/platform/csvText.test.mjs tests/platform/outsideIds.test.mjs tests/platform/rosterContract.test.mjs \
  tests/platform/rosterFile.test.mjs tests/platform/rosterReport.test.mjs \
  tests/platform/districtWithoutTeamsWalkthrough.test.mjs tests/platform/districtConnectors.test.mjs
```

A roster report in sentences, from a made-up school's files:

```
node -e "
import('./tests/platform/helpers/rosterFixtures.mjs').then(async (f) => {
  const { readRosterFiles } = await import('./functions/shared/rosterFile.mjs');
  const { planRosterReport, describeRosterReport } = await import('./functions/shared/rosterReport.mjs');
  const read = readRosterFiles({ files: f.oneRosterBundle(f.northMiddleSchool()), system: 'made-up-sis' });
  const report = planRosterReport({ snapshot: read.snapshot, problems: read.problems, records: f.northMiddleSchoolRecords(), district: 'made-up-district', today: '2026-12-10' });
  console.log(describeRosterReport(report).join('\n'));
});"
```

That the browser's bundle is unchanged, exactly and not within noise: build this branch and the base with the build's stamp held fixed, and compare every built file.

```
export VITE_MATHMASTER_GIT_SHA=000000000000 VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z
npm run build && (cd dist && find . -type f | sort | xargs sha256sum) > /tmp/branch.sha
# the same on claude/district-platform-phase2, into /tmp/base.sha
cmp /tmp/branch.sha /tmp/base.sha
```

## Gate results

**The gates, as of 2026-12-11 (the lead's standing rule, relayed by the watchdog):** EVERY `npm run` step of `.github/workflows/full-platform-suite.yml`, not only this lane's: lint, both builds, the first-load budget and the functions manifest; every emulator suite; the audits and validations (`audit:theme-colors`, `audit:answer-acceptance`, `audit:assignment-authoring-boundary`, `audit:legacy-assignment-source`, `validate:authoring-v5`, `release:path:verify`); and the four platform shards, run in a checkout whose installed packages match CI's shard job (the root's and `functions/`'s only: `functions-path-admin/node_modules` moved aside while they run). No clock fakes in emulator suites, and no test that skips itself by the time of day. The two-district rehearsal is run as well (the lead asked).

On `74cc3a43` (settings step 1, server half; merged with `claude/district-platform-phase2` at `5bb250e0`), 2026-12-10:

| Gate | Result |
| --- | --- |
| `npm run lint` | exit 0 (on `74cc3a43`) |
| `npm run build` | exit 0 |
| `node scripts/check-first-load-budget.mjs` after `npm run build` | exit 0, within baseline: `signIn` 136,850, `studentHome` 705,795, `teacherHome` 820,628 bytes (no browser file changed) |
| `npm run build:firebase` | exit 0 |
| `npm run test:platform -- --test-shard=1/4` | 5,172 tests, 5,170 pass, 0 fail, 2 skipped (on `74cc3a43`) |
| shard 2/4 | 5,033 tests, 5,032 pass, 0 fail, 1 skipped (on `74cc3a43`) |
| shard 3/4 | 5,294 tests, 5,294 pass, 0 fail |
| shard 4/4 | 5,064 tests, 5,064 pass, 0 fail |
| `node scripts/functions-manifest.mjs --compare origin/main` | exit 0: 267 functions, every definition identical |

The first run of shards 1 and 2 (on the commit before `7eff64dd`) failed 4 and 3 tests: the two harnesses that run a callable's own source with injected dependencies had no `getSharedSetting`. `7eff64dd` gives them the real accessor; lint and shards 1 and 2 were run again on `74cc3a43` (above). Since that first run only tests and this file changed.

Earlier, on `50b00543` (the export ids and owner decision 8, merged with `claude/district-platform-phase2` at `0cae7639`), 2026-12-10:

| Gate | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run build` | exit 0 |
| `node scripts/check-first-load-budget.mjs` after `npm run build` | exit 0, within baseline: `signIn` 136,815, `studentHome` 705,719, `teacherHome` 820,549 bytes (limit 828,676) |
| `npm run build:firebase` | exit 0 |
| `npm run test:platform -- --test-shard=1/4` | 5,191 tests, 5,189 pass, 0 fail, 2 skipped |
| shard 2/4 | 5,176 tests, 5,175 pass, 0 fail, 1 skipped |
| shard 3/4 | 5,255 tests, 5,255 pass, 0 fail |
| shard 4/4 | 4,918 tests, 4,918 pass, 0 fail |
| `node scripts/functions-manifest.mjs --compare origin/main` | exit 0: 267 functions, every definition identical |
| The tree after the builds and tests | clean |
| Item 12, the stamp held fixed, spine `b3a0b1ce` → this branch | `signIn` 136,798 → 136,796; `studentHome` 705,690 → 705,702; `teacherHome` 820,510 → 820,526; same chunks and preload lists (accepted by the lead as name churn) |
| `npm run budget:exact`, before and after item 12 | identical: 133.6 / 689.2 / 801.3 KB |

The three skipped tests are skipped on the base too (one needs a commit that is not in a shallow clone; two need the emulator). This lane skipped, disabled or loosened none. The run before it, on the spine at `dea812ab`, was green too.

Earlier gate results (the first session's on `71159138`, the successor's on `119d1575`) are in this file's history.

## Item A: sealing teachers' Google tokens (assigned by the lead, 2026-12-10)

**Every reader and writer of `googleTokens`, found twice.** A search for the field name: only `functions/lib/classroom.js` (lines in `saveTeacherTokens`, `migrateLegacyTokensToTeacher`, `getStoredTokens`). A search for the collection and for every helper's name: the same three, plus their callers inside that file (`isConnected`, `getClassroomClient`, `getDriveClient`, `getConnectionHealth`, and the refresh handlers that call `saveTeacherTokens`). Elsewhere the collection is touched without its tokens: `getGoogleClassroomDiagnostics` reads one document only to see that Firestore answers (`classroomFunctions.js`); `firestore.rules` denies every client read and write; `scripts/backfill-classroom-link-teachers.mjs` reads `migratedToUid` only; the pre-production reset lists the collection to delete it. Nothing in the browser reads it.

**The deployed functions that reach a token** (a call graph over every backend file, checked against a search for every direct call; two false hits removed: `listClassroomGradeSyncs` and `drainClassroomPushQueue` read only the push queue). 18: `ensureClassroomTopics`, `forceRepublishAssignmentToClassrooms`, `getClassroomConnectionStatus`, `inspectClassroomPublication`, `listClassroomStudents`, `listGoogleCourses`, `oauthCallback`, `publishAssignmentToClassroom`, `publishAssignmentToClassrooms`, `publishClassroomMaterial`, `publishWeeklyPathGrades`, `removeAssignmentClassroomPackage`, `repairClassroomAssignmentPublications`, `runWeeklyPathClassroomSyncNow`, `storeLessonNotesPdf`, `syncGradeToClassroom`, `syncSectionGradeToClassroom`, `updateAssignmentClassroomPublications`. **Every one already binds `GOOGLE_API_SECRETS`** (`functions/lib/config.js`).

**Turning it on.**
- Owner, step 1: create the secret, 32 random bytes as base64, for example `openssl rand -base64 32 | firebase functions:secrets:set TEACHER_TOKEN_SEALING_KEY --data-file -`. Keep a copy somewhere safe: a sealed token cannot be opened without it (the teacher would reconnect Google).
- Owner, step 2: say go.
- The one code change, only after step 1 (binding a secret that does not exist fails every deploy): in `functions/lib/config.js`, `defineSecret("TEACHER_TOKEN_SEALING_KEY")` and add it to `GOOGLE_API_SECRETS`, which binds it on all 18 functions above; in `functions/lib/classroom.js`, set `SEAL_TEACHER_TOKENS = true` and call `configureTokenSealing({ enabled: true, keyProvider })` with a provider that answers `{ keyId: "teacher-tokens-1", key, keysById: { "teacher-tokens-1": key } }` from the secret's value. Then deploy those functions, and only then run `scripts/seal-teacher-tokens.mjs` (dry run first) to seal the records written before.
- Replacing the key later: a new secret version under a new key id, the old one kept in `keysById` until the script has re-sealed everything (`TEACHER_TOKEN_SEALING_OLD_KEYS`).

**The one mutation not caught is equivalent:** wrapping `decipher.setAuthTag(...)` in a try/catch. Setting the tag never throws; a wrong or missing tag fails at `final()`, which the tests cover.

`node scripts/functions-manifest.mjs --compare origin/main`: identical (see "Gate results").

## Runbooks A and G, final text (to replace those two sections of `docs/plans/2026-12-11-district-go-ahead-runbooks-DRAFT.md`), for the lead to fold in

Every command below was run against the emulators with a made-up `demo-` project, through the real scripts: the backfill and its undo (`npm run test:district-backfill:emulator`, `npm run test:district-backfill-undo:emulator`), the completeness count and the record's refusal (`npm run test:two-district-rehearsal:emulator`, step 3a), and a second district present during a backfill (`tests/integration/districtBackfill/twoDistricts.test.mjs`). The emulator runs passed `--batch-size` and `--pause-ms` to save time; on the day, leave both out (the defaults are slower on purpose). On the day, every `<…>` is typed out, and the project is the live project's id.

**One correction to "The order, and why", constraint 3:** since gap 16, a second district's record no longer stops the current district's backfill. It counts that district's records and leaves them, as long as that district's record is sound. The pass over accounts still refuses. The constraint itself stands, and is now enforced: runbook G's record step refuses until the current district is complete.

---

## Runbook A: the backfill, one collection at a time, its completeness count, and its undo

**What it is.** Adds `district: "tx-desoto"` to records that already exist and have none, one collection per run. Nothing else on a record changes. Each run leaves a list of exactly what it stamped, so that it can be undone.

**What the owner is approving.** That the existing records of one named collection get one extra field saying which district they belong to. Undoing a run is a go-ahead of its own.

**Before you start.**
1. Runbook steps 12 and 11 are done: the district's record is written, and stamping is on in the released build.
2. A clean checkout of the main branch that was released.
3. A place to keep each run's directory, kept and destroyed the way an export is: it holds document ids (for `grades`, student numbers). Do not mail it or attach it to a ticket.

**Steps.**
1. **The plan** (reads nothing, writes nothing):
   ```
   node scripts/backfill-district.mjs
   ```
   Right when it prints `THE BACKFILL PLAN. One collection per run, in this order. No database was opened.`, lists every collection (the small ones, then `assignments` and `grades`, then the nine the browser rewrites whole), and ends `Stamping of new records is ON.` If it says OFF, stop.
2. **Count one collection** (reads only):
   ```
   node scripts/backfill-district.mjs --count --project <the live project id> --collection <name> --district tx-desoto
   ```
   Right when it prints `READ ONLY. <name>: N records; X already carry the district, Y carry none, 0 carry another district.` A non-zero "another district" is a second district's records: see "What can go wrong".
3. **Run it:**
   ```
   node scripts/backfill-district.mjs --execute --project <the live project id> --district tx-desoto --collection <name> \
     --operator "<your full name>" --out <a new directory> --i-understand-this-writes
   ```
   For the nine the browser rewrites whole, add `--browser-carries-district`, and only once the browser carries its district. Right when it prints `Using …` (on the day, no emulator line), then `COMPLETE: <name>. seen N, stamped S, alreadyStamped A, changedAndReread 0, gone 0, couldNotBeStamped 0.` and `Report: <directory>/backfill-report.md (and .json)`. The report says, among other things, `What was stamped: backfill-stamped.jsonl, L lines, SHA-256 …`. L is two lines per stamped record: one before its batch, one after its write.
4. Run `assignments` and `grades` last, outside class hours.
5. **When every collection is done, the completeness count** (reads only):
   ```
   node scripts/backfill-district.mjs --count-all --project <the live project id> --district tx-desoto --out <a new file>.json
   ```
   Right when it lists every collection with `0 without a district`, and ends `COMPLETE: no record without a district in any collection.` and `Report: <file> (fingerprint …)`. It then exits with 0. Otherwise it ends `NOT COMPLETE: N records without a district.`, and the lines above say where. Runbook G asks for this file, under 30 minutes old.

**Check it worked.** Step 2 again says `0 carry none`. The report says COMPLETE. A teacher's class list is unchanged. Then the readiness report (reads only; it has no `--execute`):
   ```
   node scripts/district-readiness.mjs --district tx-desoto --project <the live project id> --completeness <the file from step 5> \
     --expect stampNewWrites=true --expect enforced=false
   ```
   Run it from the checkout of the released main branch ("Before you start", 2): the switch lines read the code in the checkout you run it from, NOT what is deployed.
   Right when:
   - every `3. backfill <collection>` line says `READY` with `every record carries a district`, and `3. completeness report` names the report's age;
   - `5. switch stampNewWrites (this checkout)` says `READY` (`on in this checkout's code, expected on`);
   - `7. rules flag` says `READY` (`... expected false`): enforcement is runbook F, later.
   The report ends `READY: no line is not ready.` and exits with 0 only once the settings copy is done as well. Until then, the lines that say `NOT READY` say what is left, by number. The two `6. accounts` lines say `NOTED` at this stage: the labels are runbooks B and C, and they are judged only with `--expect issueDistrictClaim=true` (runbook C's check). The report prints counts only: no names, ids or emails.

**Undo a run** (its own go-ahead). Only with stamping **off** (the previous build released): with it on, the tool refuses, because the field would come straight back at each record's next save.
1. **The dry run** (reads only), read by a second person:
   ```
   node scripts/undo-district-backfill.mjs --from <the run's directory> --project <the live project id> --district tx-desoto --collection <name>
   ```
   Right when it prints `DRY RUN. READ ONLY: <name>. listed N, removed 0, wouldRemove W, gone 0, notThisDistrict 0, changedSince C, intentOnly 0, couldNotBeRemoved 0.` and, for each record it would leave, `left: <path>: <why>`. A record saved since the backfill (`changedSince`) keeps the field: a save with stamping on may have stamped it on purpose.
2. **The undo:**
   ```
   node scripts/undo-district-backfill.mjs --execute --from <the run's directory> --project <the live project id> \
     --confirm-project <the same id> --district tx-desoto --collection <name> --operator "<your full name>" \
     --out <a new directory> --i-understand-this-writes
   ```
   Right when it prints `UNDONE: <name>. listed N, removed W, …` with the same numbers as the dry run, and `Report: <directory>/backfill-undo-report.md (and .json)`. It takes `district` off a record only where the record still names this district and has not been saved since the backfill's own write, one conditional write per record. Run again, it removes nothing.
3. It refuses, and writes nothing, for a list that is not the one the run's report describes (its line count or SHA-256), and for another project, district or collection. A run from before the list was kept cannot be undone this way. A run cut off mid-batch leaves records whose stamp cannot be proven to be the backfill's: they are listed (`intentOnly`), never touched.

**What can go wrong.**
- It refuses, and writes nothing, when: stamping is off; there is no district record, or it is not "active"; another district's record is not sound; the collection is not one the server stamps; or the collection is one the browser rewrites whole, without `--browser-carries-district`.
- A second district with a sound record is not a stop. Its records are counted (`Records of other districts, counted and left` in the report) and not touched. A record naming a district that has **no** record stops the run, with its path: that record is broken, and a person looks at it.
- A run cut off is continued with `--resume` and the same `--out`: it carries on from the journal and appends to the same list. **Not rehearsed.**
- In the nine collections the browser rewrites whole, a stamp is lost at the browser's next save, until the browser carries its district.

---

## Runbook G: add a district

**What it is.** A second district: its record, its teachers, classes and students.

**What the owner is approving.** That a new district is set up on the platform, apart from the current one.

**Before you start.** Order constraint 3: the current district is complete (runbook A, step 5, says COMPLETE). Constraint 5: gap 7 closed.

**Steps.**
1. **The current district's completeness count, fresh** (reads only; runbook A, step 5):
   ```
   node scripts/backfill-district.mjs --count-all --project <the live project id> --district tx-desoto --out <a new file>.json
   ```
   It must end `COMPLETE`. The next step accepts the file for 30 minutes only, from this project only, and refuses it edited.
2. **Its record, from a profile file** (gap 4, closed). Write the new district's profile as a file: one JSON object with `id`, `name`, `shortName` and `state`, and only what the district changes from the platform defaults in `identity`, `rostering`, `gradebook`, `settings` and `features` (the shape is at the top of `scripts/lib/districtProfileFile.mjs`). Nothing else may be in it: an unknown field is refused, never ignored. No secrets in it, ever: a secret is named by its Secret Manager name. Then the dry run, which reads and writes nothing:
   ```
   node scripts/write-district-record.mjs --profile <the profile file>
   ```
   It lists EVERY problem with the file at once and stops (`REFUSED. The profile file ... has N problem(s)`), or prints the two documents and a `PLAN FINGERPRINT`. Read the two documents before going on. Then, within 30 minutes of step 1:
   ```
   node scripts/write-district-record.mjs --profile <the profile file> --execute --project <the live project id> --plan <the fingerprint> --completeness <the file from step 1>
   ```
   Right when it prints `"outcome": "written"`. A file changed since its dry run (or another alias) is refused: run the dry run again. Without the completeness file, or with one that is stale, another project's, edited, or not COMPLETE, it prints `REFUSED. Another district already has a record (tx-desoto). The record of "<new id>" is written only once the current district "tx-desoto" is complete in every collection:` and why, and it writes nothing (rehearsal step 3a). A district the program's own list already has (the current one) is refused from a file: its record comes from `--district <id>`, as before.

   **WHAT THIS DOES NOT DO.** The record is INERT. The server knows a district only from the program's own list until `DISTRICT_TENANCY.knownDistrictsFromRecords` is on (the rehearsal lane's piece 5): until then nothing serves the new district, signs its people in or stamps its records, and the tool says so every time it runs with a file. The record is the district's record and nothing more.
3. **Make the server know the district.** **NO TOOL YET (gap 5).**
4. **Its people and classes.** **NO TOOL YET (gap 6).** The administrator's tools put every record in the administrator's own district (rehearsal step 3c).

**Check it worked.** The readiness report (reads only; it has no `--execute`), for the new district from its profile file, and for the current district:
   ```
   node scripts/district-readiness.mjs --profile <the profile file> --project <the live project id> \
     --expect stampNewWrites=true --expect issueDistrictClaim=true
   node scripts/district-readiness.mjs --district tx-desoto --project <the live project id> --completeness <the file from step 1> \
     --expect stampNewWrites=true --expect issueDistrictClaim=true
   ```
   From the released main branch's checkout, as in runbook A. Both switches are expected on because order constraint 3 finishes the current district, label pass included, before this runbook. No `--expect enforced=…`: no constraint puts runbook F before or after this one, so line 7 stays `NOTED`.
   - **For the new district, today:** every line says `READY` or `NOTED` (its accounts: `no accounts yet`) except `8. known to the server`, which says `NOT READY` and `the server knows a district only from the program's own list until it learns districts from records (knownDistrictsFromRecords)`. The report ends `NOT READY: 1 line not ready.` and exits with 1. That is the expected answer until step 3 exists: the record is in place, and nothing yet serves the district (rehearsal step 3b2). Any other line that says `NOT READY` is a real problem. `0. profile file` says `the file is a sound profile`, and `1. record` says `the record exists, is valid and is active`.
   - **For the current district:** it must still end `READY: no line is not ready.` and exit with 0. `2. other record <new id>` says `READY` and `valid`.
   - **When steps 3 and 4 are built:** add `--expect knownDistrictsFromRecords=true` to both commands. The new district's report must end `READY`, and its accounts lines must say `READY`, no longer `no accounts yet`. Then its teacher and student sign in, and their labels say the new district (rehearsal step 3d, turned round).

**Undo.** Runbook H. Deleting the record alone is not an undo (constraint 7).

(It replaces the earlier "For runbook A" paragraph, which was the undo alone.)

## For the runbooks (gaps 8 and 9 of the two-district rehearsal), to be folded in by the lead

Text only; nothing here edits `docs/plans/2026-12-11-district-go-ahead-runbooks-DRAFT.md` (on `claude/lane-two-district-rehearsal`).

**Gap 8, the order: a line for the draft's "The order, and why", and for runbook G (add a district), before its first step:**

> **Finish the current district completely before adding another.** Every collection's backfill, the nine the browser rewrites whole included, then the completeness count: `node scripts/backfill-district.mjs --count-all --project <id> --district <current> --out <new file>`. It reads only, and must say 0 records without a district in every collection. Runbook G's record step refuses without that report (under an hour old, the current district's, unedited): `write-district-record.mjs --execute ... --completeness <that file>`. Why: once a second district has a record, a record of the current district still without one can be finished only by the backfill, and a step left over then is harder to do.

**Gap 9, ending a district: runbook H's order, and its last step written out.** Replace runbook H's steps with this order, each with its dry run read by a second person:

> 1. Mark the district ended: `scripts/mark-district-ended.mjs` (dry run, then `--execute`; built on `claude/lane-two-district-rehearsal` as gap 17, not yet on the spine).
> 2. Wait out its retention period (the record's `purgeAfterEndDays`).
> 3. Export it: `scripts/export-district-data.mjs`; read the export back: `scripts/verify-district-export.mjs`. The export is the only copy.
> 4. Purge its records: `scripts/purge-district-data.mjs` (dry run, then `--execute`); keep the certificate.
> 5. Purge its sign-in accounts and stored files: `scripts/purge-district-accounts.mjs` (dry run, then `--execute`); keep the certificate. (Practice it first in the emulators: `npm run test:district-export-purge:emulator` does it end to end.)
> 6. Only then delete its two records by hand: `districts/<id>/settings/policy`, then `districts/<id>`.
> 7. **Check it worked** (reads only): the readiness report, for the ended district, then for the current one:
>    ```
>    node scripts/district-readiness.mjs --district <the ended id> --project <the live project id>
>    node scripts/district-readiness.mjs --district tx-desoto --project <the live project id> \
>      --expect stampNewWrites=true --expect issueDistrictClaim=true
>    ```
>    From the released main branch's checkout. The first command takes no `--expect`: its answer is NOT READY whatever the switches say. For the ended district, `1. record` says `no record for "<the ended id>"`, and both `6. accounts` lines say `NOTED` and start `no accounts yet: 0 carry the district's label`. Its report says NOT READY, which is right: the district is gone. For the current district, the report has no `2. other record <the ended id>` line. It ends `READY: no line is not ready.` and exits with 0.
>
> **Deleting the record is never the undo for adding a district** while the district has other records: its people and classes stay, and the current district's backfill stops at the first of them. The undo of a new district is this runbook.

The approved runbook's step 12 undo line ("delete the two records") then reads: "Delete the two records in the console, **only while the district has no other records**. Nothing depends on them yet."

**Certificate wording (`scripts/lib/districtPurge.mjs`, the purge's certificate text; not changed here, as the lead asked):** after "What this does not delete", one line: "Next, in this order: the sign-in accounts and stored files (`scripts/purge-district-accounts.mjs`), then the district's two records by hand (`districts/<id>/settings/policy`, then `districts/<id>`). The records are kept until then so that no other district can be given this id." If you want it in the certificate itself, it is a two-line change to that file's text and its test; say so and I will make it.

## Needs the lead

1. **The first-load check fails on the base branch itself, by noise, and cannot tell a change from none.** A plain `npm run build` stamps the time of the build and the commit into the bundle. File names carry a fingerprint of their contents and the first load lists those names, so every build's first load differs by a few bytes from the last, and any change to any lazily loaded file moves it by tens of bytes.
   - The limit for `teacherHome` is 828,676 bytes (baseline 820,484 plus the 8,192 allowance).
   - `claude/district-platform-phase2` at `2ea8ec78`, built three times with no change: 828,689, 828,719, 828,683. All fail. Its previous head (`57734fe4`) measured 828,666 once, 10 bytes under.
   - This branch, whose built files are byte for byte the base's when the stamp is fixed, built seven times across its commits: between 828,679 and 828,719.
   - With the stamp held fixed, base and branch both measure 828,586, the same every time.
   - A one-line change to a lazily loaded file (Next, item 2), adding nothing to any first load, measured 38 bytes "larger" with the stamp fixed, spread over 20 first-load files by 1 to 10 bytes each: all of it file names changing.
   - The lead's brief records that `build:firebase` "reads 23 bytes over on the same tree". That is this, not that build.
   - **Recommendation:** (a) make real room; one candidate is moving the Grade Export manifest and zip naming out of `gradeTransferModel.js`, which is in the teacher's first load and used only by a lazily loaded screen (Next, item 3); and (b) have the check build with a fixed stamp, so the same code always measures the same.
   - **What this lane did:** changed no browser file, and proved it. It did not make room itself: two sessions moving code out of the first load at once would collide.
2. **The gradebook contract changed shape.** `operations.defaultCapabilities` is gone from the slot. Code in flight that calls `districtConnector('gradebook').operations.defaultCapabilities()` should call `districtTeamsCapabilities(section)` (`teamsSyncServer.mjs`), which is what it did.
3. **A feature that depends on a slot must now say which capability it rides on** (`CONNECTOR_SLOTS[slot].needs`). A new gradebook or messaging feature added on another lane stops the connector catalog loading until it is listed there. The message names the slot and the field.
4. **Do not promise a district the file export yet.** A district on `csv-export` has a connector that writes its file and a Grade Export screen that still says "TEAMS" and does not ask it to (Next, items 2 and 3).
5. **Open pull request #766 will turn the walkthrough test red when it merges, and the test will be right.** It adds a "Class settings" tab to Setup whose Find words include "teams section". The walkthrough holds that nothing a district without TEAMS is shown answers to a vendor's name. The fix belongs in that tab: its Find words, and the settings it lists, should leave out what the district's switches say it does not have.
6. **One thing in the brief was met in substance, not to the letter.** The brief asked that `csv-export` reuse the existing grade package code. Its writer is proven equal, byte for byte, to the existing TEAMS writer with the header off, and refuses the same rows. Letting the package take another writer is Next, item 2.
7. **The lead's earlier message** (hand over after the design and the contracts) reached this session two hours late, after the backlog was finished. Nothing in it conflicts with what was built.
8. **(successor) The roster-report script cannot be run for the current district as its profile stands, by design.** The script reads files through the district's own rostering connector, and the current district's profile names `manual`, whose `readRoster` answers nothing (the contract's answer for "no outside source"). Options: (a) leave it: a district's profile names `roster-file` before its files are read, which is one word in `districtProfileData.mjs` and changes nothing a teacher sees (`rosterAuthority` stays `manual`) but is a change to the live district's profile; (b) let the script read with the `roster-file` connector for any district, with the district's `rostering.system`, which bypasses the profile's choice of connector. **Recommendation: (a)**, when the owner gives the go-ahead to run a report on real records; the profile is where a district's connector is chosen, and the script should not decide it.
9. **(successor) The script imports the tenancy inventory from `tests/platform/tenancy/`** to give `districtScope` its `scopeOf`, because that is where the inventory lives until the server reads it (its own header). When the inventory moves into `functions/shared/`, that one import line moves with it.
10. **(successor) MathMaster's own ids are not yet fit to be written into a roster that leaves MathMaster.** The writer writes each record's `sourcedId` as it is handed one, and `statedRoster` (decided code, not changed) hands it: a teacher's **email** as the teacher's `sourcedId`; a student's **account id**, which for many students today is their district student number; and enrollment ids joined with `|`. The standard says a `sourcedId` should never contain personal information, and its 1.2.1 CSV binding allows only letters, digits and `. - _ / @`. A partner's strict reader would refuse the `|` ids. Inside MathMaster (the round trip, the comparison) none of this matters. Also missing for a strictly valid export: schools, terms and courses (a class's `schoolSourcedId`, `courseSourcedId` and `termSourcedIds` are required by the standard and are written empty), and a user's `username`. Options: (a) an export step that issues each record an id for export (for instance a fingerprint of district, kind and our id, like the outside-id key) and keeps the mapping in the outside-id lookup under system `mathmaster`; (b) change `statedRoster`'s ids, which changes a decided contract; (c) export only after schools (Q6) and course mapping exist. **Recommendation: (a), and not before (c)**: no export should leave MathMaster until a district asks for one (decision log Q11) and the ids carry nothing personal.
    - **The lead's answer (2026-12-10):** agreed. An export must not carry a teacher's email as an id or MathMaster's internal separators. The export stays unshipped: no screen offers it. Which ids it carries is decided with the outside-ids design, which is the lead's. This lane's suggestion for that design is option (a) above.
    - **Decided (outside-ids design, O9) and held in code (Done, row 15):** random `mm-` ids issued at first export, kept in the lookup under `mathmaster`. Until something issues them, `exportIdFor` refuses and the writer has no other source of ids.
11. **(successor) Two things Grade Export says have no place in a contract, so a district on `csv-export` still sees them.** (i) The full product name: the screen's header and its "How this works" say "Final grades as Frontline TEAMS files … A class that syncs to TEAMS does not need these files." `gradebook.name` is the short word ("TEAMS"); the connector's `label` is a role label ("Grade files (CSV)" for the file export), which does not read in that sentence. (ii) TEAMS's import question: the review dialog says "Answer YES/NO to “Overwrite existing grades?”", and the manifest says "<gradebook> “Overwrite existing grades?”: YES/NO". That is TEAMS's own upload dialog; another gradebook asks something else or nothing. Options: (a) a gradebook contract version 3 with one operation every connector answers the same way, for example `fileGuide(section)` → `{ filesName, uploadQuestion }` (TEAMS: "Frontline TEAMS files", "Overwrite existing grades?"; the file export: "grade files", null), and the screen shows the overwrite advice only when there is a question; (b) two profile fields on `gradebook` (a district fact), with today's words as the current district's values; (c) leave them until a district on the file export is real. **Recommendation: (a)**: both are facts of the gradebook, not of the district, and a contract change is the lead's.
    - **The lead's answer (2026-12-10):** they stay as they are for the TEAMS connector: they are that vendor's words, for a district on that connector. Still open, for whenever a district on another gradebook is real: today the screen shows them to every district, because nothing says which district is on which connector's words (options above).
12. **(successor) Grade Export cannot yet write a district's own files: the connector catalog in the browser grows the teacher's first load.** Built and measured, then taken back out. With the Grade Export screen importing the connector catalog (to call the district's `gradeFile`), a build with the stamp held fixed measured the teacher's first load **246 bytes larger** (820,497 → 820,743), same file count. Cause: `functions/shared/integrityReviewHolds.mjs` is in the first load for one export (`openIntegrityReviews`, the new teacher view); the catalog reaches it through `teamsSyncServer.mjs`, which uses its two other exports; Rollup keeps one chunk per shared module, so the first-load chunk now carried code only the TEAMS sync uses (662 → 898 bytes). The words alone (from the profile, no catalog) measured 820,476: no growth. So the screen takes the words and not the writer. Options: (a) split `integrityReviewHolds.mjs` so `openIntegrityReviews` is its own module (small, but a shared module other lanes read, and the next shared module may do the same); (b) have the catalog load each vendor's modules only when an operation needs them (the TEAMS entry's `load()` already does this for notices), so the catalog itself pulls no vendor code into any chunk; (c) a server callable that writes the file. **Recommendation: (b)**: it fixes the cause for every connector, and keeps the catalog cheap to import wherever a screen needs a district's connector. Until then, a district on `csv-export` downloads TEAMS-format files (no header row): do not promise it the file export (item 4 above still holds).
    - **Decided by the lead (2026-12-10) as recommended, (b), and built (Done, row 14).** Measured with the build's stamp held fixed, bytes per path, the spine at `b3a0b1ce` → this branch: `signIn` 136,798 → 136,796; `studentHome` 705,690 → 705,702; `teacherHome` 820,510 → 820,526. The same chunks and the same lists of preloaded files on every path; the +12 and +16 are the content-hashed names of the chunks that changed (the Grade Export screen's and the catalog's), which every first-load file that names them carries: a change to any lazily loaded file moves these numbers by tens of bytes either way. `npm run budget:exact` reads the same before and after: `signIn` 133.6 KB, `studentHome` 689.2 KB, `teacherHome` 801.3 KB. On the way: importing the catalog with the TEAMS modules in its graph measured +246 (a shared chunk took the sync's exports), a dynamic `import()` of them +68 (their chunk names joined the preload lists), and the shared `teamsGradebookProfile.mjs` +32 (its name did too). A split of `integrityReviewHolds.mjs` measured 5 bytes under, but changed no chunk and no list: it was the names again, so it was left out. **The release planner reads the loader** (`scripts/lib/functionsImportGraph.mjs` `COMPUTED_LOADERS`): its paths are one map of literal paths (`VENDOR_MODULES`), so a change to a vendor's module still deploys the functions that load it. The first version of the loader took a path as an argument, the planner could not follow it, and `releasePlan.test.mjs` went red (it would have deployed every function): fixed, not loosened.
    - **Owner decision 8's precondition is met once this is merged:** a district on `csv-export` downloads its own files and reads its own word. The platform default for new districts is unchanged here; the lead makes that one-line change on the spine.

**Owner decisions of 2026-12-10 that touch this lane** (relayed by the lead; the decision log's section 7 on the spine): (2) a grade file never carries a student's name: held by a test on every gradebook writer (Done, row 13); (8) a new district gets the file export (`csv-export`) by default once the Grade Export screen takes its words, and its files, from the connector: the platform default changed once item 12 was merged, as the lead asked (Done, row 16); (30) the roster link stays report-only: nothing applies a roster report.

13. **(successor) `districts/{id}/status` has no entry in the tenancy inventory yet, so the settings copy tool must not be run before it does.** The tool (Done, row 22) writes the three status documents there, as the settings design decides (P2). Adding `'districts/status': 'districtRecord'` now fails nine tests: the inventory's own test calls an entry stale unless the rules or the server name the collection (only the tool does), and the data map, its generated page (`docs/commercial/data-map.md`) and the rules isolation matrix each need a row. It belongs with migration step 3 (the rules block for `districts/{id}/status`, `if false`). Until then a district purge stops, before its first delete, at the first status document (it refuses any path nobody has classified): fail closed, nothing lost. The runbook section names it as a precondition. **Your call:** classify it with step 3 (my recommendation), or now with a rules-lane change.

## Needs the owner

Each has a recommendation; none blocks the work. The design document, section 7, has the reasoning.

| | Question | Recommendation in one line |
| --- | --- | --- |
| 1 | **Privacy.** May a grade file ever carry a student's name? | No, as today: the district's student number and the grade only. |
| 2 | **Commercial, and calendar time.** Partner conversations with ClassLink, Clever and Edlink. | Start all three now; build none until a district asks. Ask each what a district must approve, what it costs and how long certification takes. ClassLink's developer pages could not be read on 2026-12-10, so everything about ClassLink in the design is unverified. |
| 3 | **Commercial.** Does a new district get the file export without asking? | Yes, once the Grade Export screen takes its words from the connector. The platform default is unchanged until then. |
| 4 | **Go-ahead, later.** Turning a roster report into changes, and running a report against real student records. | Not yet. The first writes student and class records; the second reads them. |

## Every existing file this lane edited

By the first session:

- `functions/shared/districtConnectors.mjs`
- `functions/shared/districtConnectorCatalog.mjs`
- `docs/architecture/district-plugins.md`
- `tests/platform/districtConnectors.test.mjs`

By the successor:

- `src/platform/gradeTransfer/gradeTransferPackage.js` (the package takes a file writer and the district's words)
- `src/platform/gradeTransfer/gradeTransferModel.js` (`packageManifest` takes the district's word)
- `src/components/teacher/GradeTransferCenter.jsx` (the Files view's sentences take the district's word)
- `functions/lib/classroom.js` (token sealing, switch off)
- `functions/shared/districtProfile.mjs` (the default gradebook, owner decision 8)
- `functions/shared/districtRecord.mjs` (a record is checked against the connectors)
- `tests/platform/districtProfile.test.mjs`, `districtConnectors.test.mjs`, `districtRecord.test.mjs`, `districtExtensionBuild.test.mjs`, `gradebookCsvExport.test.mjs` (pointed at `none` by name where `none` was what they held; the default's own assertions moved to the decided default)
- `scripts/check-first-load-budget.mjs` (an optional `--dist`)
- `package.json` (`budget:exact`)
- `docs/ci.md` (two lines)
- `scripts/lib/functionsImportGraph.mjs` (the catalog's loader in `COMPUTED_LOADERS`)
- `tests/platform/studentDistrictIdUiWiring.test.mjs` (one region re-anchored on the handler's name; mutation-checked)
- `docs/handoffs/lanes/connectors-rostering.md` (this file)
- The settings move, step 1 (each reference moved onto the accessor, nothing else): `functions/accountsFunctions.js`, `authoringFunctions.js`, `disciplineFunctions.js`, `functionsCommon.js`, `gradingFunctions.js`, `mathPathFunctions.js`, `testCycleFunctions.js`; `functions/lib/disciplineFormBatch.js`, `familyMessageOutbox.js`, `latePassSteps.js`, `teamsNoticeOutbox.js`, `teamsSyncScheduledTargets.js`, `weeklyPathFreezeInputs.js`, `weeklyPathServerPlan.js`; `functions/shared/latePassStore.mjs`, `rewardActionStore.mjs`
- The backfill's undo: `scripts/lib/districtBackfill.mjs` (the export lane's file, by the lead's leave: the list of what a run stamped and one report field), `package.json` (one script), `.github/workflows/full-platform-suite.yml` (one step)
- The roster report's two findings and the port check: `functions/shared/rosterReport.mjs`, `tests/platform/rosterReport.test.mjs`, `tests/platform/integrationSuiteCoverage.test.mjs`, `.github/workflows/full-platform-suite.yml` (one step, the settings copy suite)
- The settings copy tool: `functions/shared/sharedSettingsDocs.mjs` (`DISTRICT_SETTINGS_PLACES`, `districtSettingsPath`), `package.json` (one script), `docs/plans/2026-12-10-district-go-ahead-runbooks.md` (one section added, nothing else changed)
- The browser's 17 settings references and the session's district: `src/App.jsx`, `src/app/teacher/controls/assignmentLibraryControls.js`, `classSettingsControls.js`, `src/components/teacher/next/PointsAndPasses.jsx`, `src/platform/grades/responseDetailStore.js`, `src/platform/path/pathStore.js`, `src/auth/AuthProvider.jsx`; tests `gradeSplitSwitch.test.mjs`, `liveClassScheduleSync.test.mjs`, `settingsReachGuard.test.mjs`, `helpers/settingsReachScan.mjs`
- The browser's district module: `functions/shared/districtProfile.mjs` (`settings.periodName`), `src/platform/supportEvidence/supportEvidenceStore.js`, `src/app/student/assignmentWorkspaceView.jsx` (each one literal moved to the module), `tests/platform/districtProfile.test.mjs`, `tests/platform/districtBrowserWholeWrites.test.mjs`
- Its tests: `tests/platform/settingsReachGuard.test.mjs` (the ratchet lowered, file by file), `districtStamping.test.mjs`, `tenancyInventory.test.mjs`, `gradeSplitSwitch.test.mjs`, `responseCheckpointFinalizer.test.mjs`, `stepSubmissionServerVerification.test.mjs`, `disciplineCallables.test.mjs`, `phase7Integration.test.mjs`, `weeklyPathSlotOneOpenSession.test.mjs`, `pathServerOneRule.test.mjs`

Everything else is a new file. Every merge of `claude/district-platform-phase2` brought the base's own changes and needed no fix.
