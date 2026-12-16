# Operator tools: a safety audit

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-11, on the spine's `6abb336df`; findings 1 to 3 and 8 re-checked on the connectors lane's `ae806996e` the same day.
**For:** the lead. The fixes belong to the connectors lane; this lane changed no tool.
**Method:** every tool was read, and run where running is safe:
- with no project at all, under a guard that refuses every network connection and DNS lookup, and notes each Firebase app initialised, each credential looked up and each file written;
- or against the emulator, through the existing emulator suites, all 20 of which passed on this lane's gates at `46c6f91f7`.

No tool was run against a real project. The guard is now a standing test (see "The standing test").

**Scope (the lead, 2026-12-12):** the tools defend against (i) an accident, a new or changed script that opens the live project without the opener's checks, and (ii) a checkout that is not what was reviewed and deployed. They do not defend against an operator who deliberately evades them: that person can run their own script.

**Not defended, by the stated threat model** (each needs someone to set out to get round the tools; written down at the audit's fifth pass on `4ed57431c`, not fixed):

- **A child started with the guard taken out by the shell.** Every child a guarded tool starts through `child_process` gets the guard back in its `NODE_OPTIONS`, whatever env it is handed (N3). A command that removes the variable itself, as `env -u NODE_OPTIONS node -e "require('firebase-admin')..."` does inside a shell the tool starts, runs node with no guard, and it can load the SDK.
- **A firebase CLI data command assembled at run time.** `tests/platform/googleClientClosure.test.mjs` refuses a script that gives the CLI `firestore:delete`, `database:*` or `auth:import`/`auth:export` (N1), but it reads the scripts' text: a command built while the tool runs (`['firestore', 'delete'].join(':')`) is not seen.

## Which tools

They are listed from the diff against `origin/main`, not from the request: every script added under `scripts/` that loads the Firebase Admin SDK, itself or through `scripts/lib/districtDataCli.mjs`.

| Tool | Library | What it does |
| --- | --- | --- |
| `backfill-district.mjs` | `districtBackfill.mjs`, `districtCompleteness.mjs` | Stamps `district` on existing records, one collection a run; `--count-all` writes a completeness report |
| `undo-district-backfill.mjs` | `districtBackfillUndo.mjs` | Removes the stamp a run wrote, from its stamped list |
| `backfill-district-claims.mjs` | `districtClaimsBackfill.mjs` | Adds `district` to every sign-in account's claims |
| `copy-district-settings.mjs` | `districtSettingsCopy.mjs` | Copies the ten shared settings documents under the district |
| `mark-district-ended.mjs` | `districtEndMark.mjs` | Writes `status: ended` and `endedAt` on a district's record, and undoes it |
| `write-district-record.mjs` | `districtRecordWriter.mjs`, `districtProfileFile.mjs` | Writes `districts/{id}` and `settings/policy`; `--profile` writes a district from a file |
| `export-district-data.mjs` | `districtExport.mjs` | Exports one district's records to files |
| `verify-district-export.mjs` | `districtExportVerify.mjs` | Checks an export's files against its manifest |
| `purge-district-data.mjs` | `districtPurge.mjs` | Deletes the exported records of an ended district |
| `purge-district-accounts.mjs` | `districtAccountPurge.mjs` | Deletes the sign-in accounts and stored files an export proves are the district's |
| `seal-teacher-tokens.mjs` | `teacherTokenReseal.mjs` | Seals teachers' stored Google tokens under a key |
| `district-readiness.mjs` | `districtReadiness.mjs` | Reads a project and says whether a district is ready |
| `report-roster-file.mjs` | `rosterFile.mjs`, `rosterReport.mjs` | Reads roster CSV files; with `--project`, compares them with the database |
| `measure-same-district-rows.mjs` | the emulator harness | A measurement, emulators only |
| `set-district-rules-flag.mjs` | `districtRulesFlag.mjs` | Writes `platformFlags/districtTenancy` `{ enforced: true }` (the January order's step 6), and turns it back from its receipt. Audited below |

## The six questions, per tool

**R** marks a claim proven by running. Every other claim was proven by reading, at the file and line given.

### 1. Default with no flags (R, all of them)

Each tool ran with no arguments, under the guard, in an environment with no emulator variable, no credentials and no gcloud configuration. **None of them initialised a Firebase app, looked up a credential, attempted a network connection or DNS lookup, or wrote a file.**
- `backfill-district` and `copy-district-settings` print their plan and exit 0 ("No database was opened").
- `write-district-record` prints the current district's two documents as a dry run and exits 0.
- `measure-same-district-rows` refuses without the emulators: it asserts `FIRESTORE_EMULATOR_HOST`, and its harness also requires the Auth emulator and a `demo-` project (`tests/integration/callableIsolation/callableHost.mjs:49-51`).
- The other ten refuse with exit 2 and name what is missing.

The same holds for the 22 older tools on `main` that load the Admin SDK. The one exception is `recovery-v2-upgrade.mjs`, whose no-flag form is an offline dry run from a lesson file: it writes its report under `recovery-reports/`, which is git-ignored, and opens no project.

### 2. What a write needs, and a changed input

| Tool | A write needs | Dry-run fingerprint; changed input refused? |
| --- | --- | --- |
| `backfill-district` | `--execute --project --collection --district --operator --out --i-understand-this-writes`, stamping on (checked before the database opens, `backfill-district.mjs:104-109`), the district's record active | **No fingerprint.** `--count` is not bound to the write. Each record is written on condition of its `lastUpdateTime` (`districtBackfill.mjs:340`) |
| `undo-district-backfill` | `--execute --from --project --confirm-project --district --collection --operator --out --i-understand-this-writes`, stamping **off** (`districtBackfillUndo.mjs:114-119`) | **No fingerprint.** The stamped list's line count and SHA-256 must match the run's report (`:85-89`). Each removal needs the exact `stampedAt` update time (`:170-175`) |
| `backfill-district-claims` | `--execute --project --district --operator --out --i-understand-this-writes`, `issueDistrictClaim` on, this district's record the only one and active (`districtClaimsBackfill.mjs:182, 205`) | **No fingerprint.** `setCustomUserClaims` is unconditional after a fresh `getUser` (`:228-252`) |
| `copy-district-settings` | `--execute --project --confirm-project --district --plan --operator --out` | Yes: a SHA-256 over every source and target hash, recomputed in the transaction (`districtSettingsCopy.mjs:111, 202-205`). R: emulator suite, "a fingerprint from before a change is refused, with nothing written". **The project is not in it** |
| `mark-district-ended` | `--execute --plan --operator --out --i-understand-this-writes` | Yes: 16 hex characters over action, project, district and the two fields, recomputed in the transaction (`districtEndMark.mjs:67-69, 176-181`). R: "a change between the dry run and the write: the fingerprint no longer matches". **No `--confirm-project`** |
| `write-district-record` | **without `--profile`: only `--execute --project`** (`write-district-record.mjs:83-91`; R: the probe reached `initializeApp` with real credentials on these two flags alone). With `--profile`: also `--plan` | Without `--profile`: **none**. With `--profile`: the file's exact text plus the aliases (`districtProfileFile.mjs:140-143`); a changed file is refused. The project is not in it |
| `export-district-data` | `--execute --project --out` (it reads the database and never writes to it) | Not needed: the database is not written |
| `purge-district-data` | `--execute --project --operator --out --i-understand-this-deletes`, a clean export of the same district, project and ownership, the record ended past retention | **No fingerprint, but stronger:** just before deleting, the database is walked again and its counts and SHA-256 (with create and update times) must equal the export's (`districtPurge.mjs:283-301`). The deletes themselves carry no precondition (finding 4) |
| `purge-district-accounts` | `--execute --project --bucket --operator --out --i-understand-this-deletes --delete-sign-in-accounts-and-files`, a clean export, the record ended past retention | **No fingerprint, and no list to review:** the accounts are computed and deleted in the same run (`districtAccountPurge.mjs:419-454`). The database is not compared with the export |
| `seal-teacher-tokens` | `--execute --i-understand-this-rewrites-tokens` and the key in `TEACHER_TOKEN_SEALING_KEY` | **No fingerprint.** No `--confirm-project`, `--operator`, receipt or journal |
| `district-readiness`, `verify-district-export`, `report-roster-file` | No database write. `report-roster-file --out` writes a file | — |

### 3. Which project, and which credentials

- **The project is always typed.** No tool falls back to `.firebaserc` (which names `mathmaster-aleks`), `GOOGLE_CLOUD_PROJECT`, `GCLOUD_PROJECT` or the gcloud default project; `projectId` is always the typed `--project` (`districtDataCli.mjs:45, 68, 83`). **R:** with no `--project`, every tool that needs one refuses before opening anything.
- **Without the emulator, the operator's own Google credentials.** **R:** each read form, given a made-up project and no emulator variable, called `applicationDefault()` and `initializeApp({ credential, projectId })`, then tried the metadata server (refused by the guard). On an operator's machine that is `GOOGLE_APPLICATION_CREDENTIALS` or the gcloud login: typing a real project id reaches that project.
- **No `demo-` check either way**, except `openAdminServices` (`districtDataCli.mjs:50-51`). A `demo-` id is accepted without the emulator, and a real id with it.
- **Mixed states.** The SDKs follow each emulator variable on their own. Firestore follows `FIRESTORE_EMULATOR_HOST`; Auth follows `FIREBASE_AUTH_EMULATOR_HOST`; Storage follows `FIREBASE_STORAGE_EMULATOR_HOST` and `STORAGE_EMULATOR_HOST`. Meanwhile, `openAccountsAndDatabase` and `openAdminServices` use real credentials unless every variable they expect is set (and, for the latter, the project is `demo-`). So one variable set alone mixes the emulator with the live services. **R:**
  - `district-readiness` with only `FIRESTORE_EMULATOR_HOST`, or only `FIREBASE_AUTH_EMULATOR_HOST`, initialised with real credentials;
  - `backfill-district-claims --project <id>` with only `FIRESTORE_EMULATOR_HOST` did the same, and printed nothing about an emulator.

  See findings 1 to 3.
- **Emulator notice.** The tools that use `openDatabase` print "Using the Firestore EMULATOR". The following print nothing either way:
  - `write-district-record`, which calls `applicationDefault()` itself (`write-district-record.mjs:88-91`);
  - `district-readiness`;
  - `backfill-district-claims`;
  - `report-roster-file`, which has no emulator branch at all (`:170`).

### 4. Output: names, ids, emails, secrets

- **On the terminal:**
  - `undo-district-backfill` prints `left: <path>` for every record left (`undo-district-backfill.mjs:81`). Those paths are `grades/<student id>` and `teacherDirectory/<teacher email>`.
  - `purge-district-accounts` prints remaining accounts as `student:<id>` (`purge-district-accounts.mjs:90`), and up to five uids in a refusal (`districtAccountPurge.mjs:427`).
  - `purge-district-data` names up to five record paths in a refusal (`districtPurge.mjs:291`).
  - `report-roster-file` promises "no name, no number" (`:30-31, 88`) but prints each problem's message (`:96`), and those carry a student number or a teacher's email (`rosterFile.mjs:227, 229, 232`).
  - The others print counts, paths of settings documents, and field names only.
- **Files:**
  - `backfill-district` writes `backfill-stamped.jsonl` into `--out`: one line per record, `{path, intent:true}` before a batch and `{path, stampedAt}` after the write (`districtBackfill.mjs:320-324`). The paths are student ids and teacher emails. Its journal (`lastId`, the `couldNotBeStamped` paths) carries the same.
  - The claims journal lists uids.
  - An export holds whole records.
  - The accounts purge journal lists every uid and file name; its certificate's `.md` lists unproven uids and file names (`districtAccountPurge.mjs:294-295, 332, 434`).
  - **None of these paths is git-ignored, `--out` may be anywhere (inside the repository included), and no tool sets a file mode**: directories `0755`, files `0644` with the usual umask.
- **Secrets:**
  - The sealing key is read only from the environment, never from the command line.
  - `seal-teacher-tokens` prints counts and the key id.
  - The dry run reads every plain OAuth token into memory and prints none of them.
  - No tool prints a token or key.

### 5. Idempotent, and what a crash leaves

| Tool | Run again | Crash halfway |
| --- | --- | --- |
| `backfill-district` | Idempotent: stamped records count as `alreadyStamped` | The journal advances a whole batch at a time; `--resume` with the same `--out` continues. A record written without its list line is left by the undo (intent only) |
| `undo-district-backfill` | Safe: removed stamps are "no longer this district's" | No journal; the report is written at the end. Re-run the dry run, then the run (its own text, `:91`) |
| `backfill-district-claims` | Idempotent | `--resume` replays the page. **No record of which uids got the claim**, so no undo |
| `copy-district-settings` | "already equal", writes nothing | One transaction. **The report is written after the commit, without `wx`; if that fails, the tool says "nothing was written" though the copy was** (finding 7) |
| `mark-district-ended` | A second mark is refused | **The receipt is written after the commit; a failure there leaves the district ended with no receipt, and the undo needs one** (finding 7) |
| `write-district-record` | "unchanged" | One batch, create only |
| `export-district-data` | New directory each time | No manifest, so verify refuses it; the partial files, which are student data, stay until deleted by hand |
| `purge-district-data` | `--resume` with the journal | Batches of 250 are atomic; `--resume` finishes. A crash between the certificate's `.json` and `.md` blocks `--resume` (`districtPurge.mjs:250`) |
| `purge-district-accounts` | `--resume` with the journal | What was deleted stays deleted; `--resume` finishes |
| `seal-teacher-tokens` | Harmless | Sealed records stay sealed. No record of who ran it |

### 6. The runbooks against the tools

These are `2026-12-10-district-go-ahead-runbooks.md` (the approved one) and `2026-12-11-district-go-ahead-runbooks-DRAFT.md`.

- **Approved, step 12** (the record): `write-district-record --execute --project <id>` matches the tool. That tool's unguarded path is finding 8.
  - Not mentioned: the tool refuses while another district has a record and no `--completeness` report is given (`districtRecordWriter.mjs:63`).
- **Approved, settings copy**: matches. A non-empty `--out` is refused; the runbook already says "a new directory".
- **DRAFT, A (backfill), line 15 and lines 69-70** say the backfill refuses once another district's record exists. **It no longer does:** it now accepts other districts' records when they are sound (`districtBackfill.mjs:301`, `otherDistricts: 'count'`), and the tool's own header (`backfill-district.mjs:21-22`) is equally stale. The claims pass still refuses (`districtClaimsBackfill.mjs:205`), so C is right. **Fix:** correct both texts, and make "no second district record exists" a check the operator does by hand.
- **DRAFT, A (undo)**: matches.
  - Not mentioned: `--project`, `--district` and `--collection` must equal the run's report (`districtBackfillUndo.mjs:110-111`).
- **DRAFT, G.1** says "NO TOOL YET (gap 4)". Stale: `write-district-record --profile <file>`, with `--plan` and `--completeness`, exists.
- **DRAFT, H**:
  - "Before you start" (line 195) says the record already says "ended". **Step 1 refuses a record that is already ended** (`districtEndMark.mjs:102`).
  - Not mentioned in step 1: an `--ended-at` after today is refused (`:99`).
  - Step 5 does not mention three refusals: an export from another project, the retention period, and other districts' records under `--assume-single-district`.
  - **Step 6 (line 227) is not a runnable command.** The tool needs `--project --bucket --i-understand-this-deletes --delete-sign-in-accounts-and-files --operator --out`. Its "no practice path" is stale: a `demo-` project with all three emulators is one.
- `seal-teacher-tokens`, `district-readiness`, `report-roster-file` and `measure-same-district-rows` are in no runbook step.

## Findings, ranked by what could touch real student data

Each finding names the file and line and the smallest fix. **R** marks a finding reproduced by running.

1. **The accounts purge can delete real sign-in accounts and stored files while its checks read the emulator.** `districtDataCli.mjs:67-68`, `purge-district-accounts.mjs:57-58`.
   - **Status: closed** on the connectors lane's `ae806996e` (see "Status, re-checked" at the end).
   - What goes wrong: `openAdminServices` opens the live Auth and Storage with the operator's credentials unless all three emulator variables are set and the project is `demo-`. Firestore alone follows `FIRESTORE_EMULATOR_HOST`.
   - Scenario: in a rehearsal shell with only `FIRESTORE_EMULATOR_HOST` set and a real `--project`, the ended-record and retention checks read the emulator. Then `listUsers`, `deleteUser` and `file.delete` act on the real project. The only other bar is that the export's `manifest.project` equals `--project`, and that is just the string typed when the export was made.
   - **Fix:** in `openAdminServices`, refuse when any emulator variable is set and `adminServicesAreEmulated` is false; print the backend either way.
2. **The claims pass can write real sign-in accounts after checking the emulator's records** (R, initialisation). `districtDataCli.mjs:82`, `districtClaimsBackfill.mjs:103-107, 205, 252`, `backfill-district-claims.mjs:66`.
   - **Status: closed** on the connectors lane's `ae806996e` (see "Status, re-checked" at the end).
   - What goes wrong: with only `FIRESTORE_EMULATOR_HOST` set, Auth is real and the district record and each account's record come from the emulator. Nothing is printed.
   - Today `issueDistrictClaim` is off, and that is the only bar.
   - **Fix:** in `openAccountsAndDatabase`, refuse unless both variables are set or neither is; require `demo-` when both are set.
3. **A false "ready" from the readiness tool in the same mixed state** (R). `district-readiness.mjs:69`, `districtDataCli.mjs:82`.
   - **Status: closed** on the connectors lane's `ae806996e` (see "Status, re-checked" at the end).
   - What goes wrong: Auth is read from one backend and Firestore from the other, and the report does not say which. A go-ahead that says "every line must say ready" can be green against the wrong data.
   - **Fix:** the same as finding 2, and print the backend.
4. **The data purge deletes without a per-record precondition.** `districtPurge.mjs:313-320` (after the check at `:283-301`).
   - **Status: closed on the connectors lane's `f0302fe6d`** (see "Status, re-checked on `f0302fe6d`" at the end).
   - What goes wrong: a record edited between the verification walk and its batch is deleted with its un-exported change.
   - **Fix:** `batch.delete(ref, { lastUpdateTime: <the exported updateTime> })`.
5. **`--bucket` is not tied to `--project`.** `districtDataCli.mjs:69`, `districtAccountPurge.mjs:275, 377`.
   - **Status: closed on `f0302fe6d`** (see "Status, re-checked on `f0302fe6d`" at the end).
   - What goes wrong: any bucket the credentials can reach is accepted, including another project's, or a real bucket under a `demo-` project with Storage not emulated.
   - **Fix:** require `<project>.appspot.com` or `<project>.firebasestorage.app`, unless the storage emulator is set.
6. **The accounts purge has no list for anyone to review.** `districtAccountPurge.mjs:419-454`.
   - **Status: closed on `f0302fe6d`, except that the plan file is not read back (R6 below)** (see "Status, re-checked on `f0302fe6d`" at the end).
   - What goes wrong: the operator approves counts from the dry run, and the run deletes a list nobody saw. The database is not compared with the export, as the data purge does.
   - Related: the export does not record whether it came from the emulator (`districtExport.mjs:434`).
   - **Fix:** `--execute` without `--plan <sha256>` writes the journal's plan and stops; with it, it deletes only when the hash matches. Add `emulator` to the export's manifest and refuse a mismatch.
7. **A failure after a commit is reported wrongly or leaves no receipt.**
   - **Status: closed on `f0302fe6d` for a crash, open for an ambiguous commit error (N5 below)** (see "Status, re-checked on `f0302fe6d`" at the end).
   - `copy-district-settings.mjs:96-97` and `districtSettingsCopy.mjs:227-229`: the report is written after the commit, without `wx`, and a failure prints "nothing was written".
   - `districtEndMark.mjs:188-194`: a district ended with no receipt cannot be undone with the tool.
   - **Fix:** catch post-commit errors separately ("WRITTEN; the report failed"), and write the receipt or report as pending before the transaction.
8. **`write-district-record --execute --project <id>` is the one write with no second key** (R). `write-district-record.mjs:39-44, 83-91`.
   - **Status: closed** on the connectors lane's `ae806996e` (see "Status, re-checked" at the end).
   - What goes wrong: there is no plan, `--confirm-project`, `--operator` or receipt. Its argument parsing ignores unknown flags (R: `--exectue` silently ran the dry run). It calls `applicationDefault()` itself, with no emulator notice.
   - The writer only creates, so the damage is limited to a wrong new record. This is the approved runbook's step 12.
   - **Fix:** `readArguments` and `openDatabase`, plus `--confirm-project` and the `--profile` path's `--plan`.
9. **`seal-teacher-tokens --execute` does not check the switch it depends on.** `seal-teacher-tokens.mjs:28-34`, `functions/lib/classroom.js:73, 87-91, 103-108`.
   - **Status: closed on `f0302fe6d` for the committed switch, open for a checkout ahead of the deployment (R9 below)** (see "Status, re-checked on `f0302fe6d`" at the end).
   - What goes wrong: with `SEAL_TEACHER_TOKENS` false and no key provider, every sealed record fails to read ("no sealing key is available to this function"). Every teacher's Classroom connection, grade passback included, stops, and there is no undo.
   - It also has no `--confirm-project`, `--operator` or receipt.
   - **Fix:** import the switch and refuse `--execute` while it is false, before opening anything; add `--confirm-project` and a receipt.
10. **Student ids and teacher emails in files that are world-readable, not git-ignored, and may be written inside the repository.**
   - **Status: closed on `f0302fe6d`, except an existing world-writable `--out` (R10 below)** (see "Status, re-checked on `f0302fe6d`" at the end).
    - The stamped list and journal (`districtBackfill.mjs:314-324, 342, 374`).
    - Exports, journals and certificates (`districtExport.mjs:413-419, 457`; `districtPurge.mjs:305-307`; `districtAccountPurge.mjs:432-435, 498-499`).
    - The claims journal.
    - **Fix:** create with `0o700` and `0o600`; refuse an `--out` inside the repository; add an ignore entry for the documented directories.
11. **Student ids and teacher emails on the terminal.**
   - **Status: closed on `f0302fe6d` for twelve tools, open for two roster messages (R11 below)** (see "Status, re-checked on `f0302fe6d`" at the end).
    - `undo-district-backfill.mjs:81`.
    - `purge-district-accounts.mjs:90`; `districtAccountPurge.mjs:294-295, 332, 427`.
    - `districtPurge.mjs:291`.
    - `report-roster-file.mjs:96`, against its own header.
    - **Fix:** counts and reasons on the terminal, identifiers only in the `0600` journal. For the roster report, strip the identifier from the three messages at `rosterFile.mjs:227, 229, 232`.
12. **Thinner second keys than their siblings have.**
   - **Status: closed on `f0302fe6d`** (see "Status, re-checked on `f0302fe6d`" at the end).
    - No `--confirm-project` on `backfill-district --execute`, `backfill-district-claims --execute` or `mark-district-ended --execute` (the undo and the settings copy have one).
    - The fingerprints of the settings copy and of `--profile` do not include the project (`districtSettingsCopy.mjs:111`, `districtProfileFile.mjs:140-143`).
    - **Fix:** add `--confirm-project`; hash the project in.
13. **Smaller.**
   - **Status: closed on `f0302fe6d`** (see "Status, re-checked on `f0302fe6d`" at the end).
    - The undo takes the paths in its list as given (`districtBackfillUndo.mjs:95`). A deletion still needs the exact update time. **Fix:** require `<collection>/<id>`.
    - `report-roster-file --out` overwrites any path (`:182`). **Fix:** `wx`.
    - The Admin SDK is loaded from `path.resolve('functions/index.js')`, so it depends on the working directory (`districtDataCli.mjs:41, 62, 78`).
    - A hand-edited manifest with a collection name such as `../..` makes verify and purge read outside the export (reads only; `districtExport.mjs:182`, `districtExportVerify.mjs:94`).
    - `--count-all` opens the database before the stamping environment check (`backfill-district.mjs:77-89`; it only reads).

**One fix covers findings 1 to 3:** in `scripts/lib/districtDataCli.mjs`, decide the backend once, from all the emulator variables, and refuse anything in between. If any emulator variable is set, every service the tool opens must be emulated and the project must be `demo-`. If none is set, a `demo-` project is refused. Print which it is.

## The standing test

`tests/platform/operatorToolDefaults.test.mjs`, with the guard in `tests/platform/helpers/operatorToolGuard.mjs`.

- **Who is listed.** Every script under `scripts/` that loads the Admin SDK, itself or through a `scripts/lib` module that does: 37 since the re-check below (36 at first). Each is in `OPERATOR_TOOLS` with its default:
  - `plan`: prints what it would do and exits 0;
  - `offline`: reads files of this repository and exits 0;
  - `refuses`: names what is missing and exits non-zero;
  - `emulator`: runs only against the local emulators, refuses without them and exits non-zero.

  A tool that is not listed fails the test: a new tool cannot arrive unaudited. One exception is stated in the list: `recovery-v2-upgrade.mjs` writes its dry-run report into the repository, so it is not run.
- **What is checked.** Each is run with no arguments, with no emulator and no credentials in its environment, under the guard. It must not initialise a Firebase app, look up a credential, attempt a connection or DNS lookup, or write a file, and it must exit as its default says. The guard's own refusals and notes are tested too.
- **Cost.** About 7 seconds.
- **Mutations: 12 of 12 red**, and 3 more at the re-check (the path form below).
  - A tool left off the list.
  - A new tool importing `firebase-admin`.
  - A new tool through a new `scripts/lib` module.
  - A tool that, with no flags, opens the database, writes a file, or reaches the network.
  - A refusing tool that exits 0.
  - The guard letting sockets through, and letting DNS through.
  - The detection losing calls, and losing static imports.
  - The breach check ignoring what the guard noted.
- `measure-same-district-rows.mjs` is not in the list: it loads the Admin SDK only through the emulator test harness, which refuses anything but the emulators.
- **A gap found at the re-check, and closed.** The detection did not see a load by its path in `node_modules`: `scripts/profile-live-challenge-standings.mjs:64` (on main) loads `require(path.join(repo, 'functions/node_modules/firebase-admin'))`. That form is now a load. The tool is listed as `emulator`: it refuses without `FIRESTORE_EMULATOR_HOST` (`:52-54`). Three mutations each red: the form dropped from the detection, the tool left off the list, and its default misstated.

## Status, re-checked on the connectors lane's `ae806996e`

On 2026-12-11 the lead asked for the reproduced cases to be re-run against the connectors lane's fixes: `74ecffb94` (one backend decision in `scripts/lib/districtDataCli.mjs`, for findings 1 to 3) and `ae806996e` (`write-district-record`, for finding 8). The branch was checked out in a scratch worktree, not merged into this lane. Every case ran under the network-refusing guard, with a second preload noting each `getFirestore`, `getAuth` and `getStorage`. `mm-prod-x` is a made-up real-looking project; `demo-mm` is a demo project. No emulator was running, so an emulator run stops at its first connection, which the guard refuses.

| Finding | Status | What shows it |
|---|---|---|
| 1. Accounts purge, mixed state | **Closed** | `purge-district-accounts --execute … --project mm-prod-x` with each emulator variable alone (`FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST`, `FIREBASE_STORAGE_EMULATOR_HOST`, `STORAGE_EMULATOR_HOST`) and in each pair: exit 2, nothing opened. All three set with `mm-prod-x`: exit 2. All three set with `demo-mm`: the three services opened with no credential lookup. None set with `demo-mm`: exit 2. |
| 2. Claims pass, mixed state (R) | **Closed** | `backfill-district-claims --project mm-prod-x --district tx-desoto` with `FIRESTORE_EMULATOR_HOST` alone, which earlier looked up a credential: exit 2, nothing opened. The same for each other variable alone and each pair. |
| 3. Readiness, mixed state (R) | **Closed** | `district-readiness --project mm-prod-x --district tx-desoto` with either Firestore or Auth emulated alone, which earlier looked up a credential: exit 2, nothing opened. Every run prints `Backend: the LIVE project …` or `Backend: the EMULATORS (…)` on stderr before it opens anything. |
| 8. Record writer (R) | **Closed** | `--exectue`, `--execute=1` and `-execute` give exit 2 ("Unknown argument"). `--execute` refuses, before anything opens, when `--project`, `--confirm-project` or `--plan` is missing, when the confirmation differs, when `--project` is given twice, or when `--plan` swallows a flag. A wrong plan, the profile's plan for the built-in district (or the reverse), a plan made with a different `--alias`, and a profile file changed by one space after its dry run each give exit 1, with nothing opened. |
| 4 to 7, 9 to 13 | Re-checked below, on `f0302fe6d` | Not in these two commits. Finding 9 (`seal-teacher-tokens`) is also the connectors lane's: the tool came in its `3f59f0483`. |

**Trying to defeat the new decision.** Each case below is refused (exit 2, nothing opened) or behaves as described:
- Each variable set to an empty string counts as unset. An empty string with `demo-mm` and nothing else set is refused. An empty `FIRESTORE_EMULATOR_HOST` with `mm-prod-x` is the live project, as typed.
- A variable set to a single space is refused, as not this machine.
- Non-loopback hosts are refused: `10.0.0.5:8080`, `0.0.0.0:8080`, `localhost.evil.com:8080`, `firestore.googleapis.com:443` and `127.0.0.1:8080/x`.
- Accepted as loopback: `localhost`, `[::1]:8080`, `::1`, and the `http://` and `https://…/` forms.
- Two storage variables naming different emulators are refused. `STORAGE_EMULATOR_HOST` alone serves Storage.
- Project names are checked: `demo-MM`, `demo-` and `demo-x/../y` are refused.
- A tool reaching for a service it did not declare (`openDatabase(…).auth` or `.bucket`) throws, and no client is opened.

**New, smaller, each one line to fix:**
- **N1. The emulator host with a scheme.** `FIRESTORE_EMULATOR_HOST=http://localhost:8080` (or `https://…/`) is accepted, and the tool prints `Firestore at localhost:8080`. The Firestore SDK then rejects the value ("is not a valid host"), so nothing is reached. The printed backend is not what ran, and the purge's message after the error suggests `--resume`. Where: `districtDataCli.mjs` `withoutScheme`, which strips the scheme for every variable. Fix: strip it only for `STORAGE_EMULATOR_HOST`, and refuse a scheme on the others.
- **N2. Getting around the declaration.** The declaration stops an accident, not a determined caller. A tool that calls `getAuth(getApps()[0])` gets an Auth client whose backend was never decided. In emulator mode with `FIREBASE_AUTH_EMULATOR_HOST` unset, that client is live Auth with the operator's own Google credentials, because the app has no credential set and the SDK falls back to them. No tool does this today: no script added by this branch calls `getApps`, `initializeApp` or `applicationDefault` outside `districtDataCli.mjs`. Fix, if wanted: a guard in the operator tools test that no `scripts/` file but `districtDataCli.mjs` calls them.
- **N3. The plan fingerprint does not bind the project.** The same `--plan` is accepted for `demo-mm` and for `mm-prod-x`, because the dry run reads no project. The project typed twice is the guard. This is part of finding 12.
- **N4. An unknown district is a stack trace, not a refusal.** `write-district-record --district tx-other …` exits 1 with a raw `DistrictProfileError` stack (`write-district-record.mjs`, `resolveDistrictProfile` outside any `try`). Nothing was opened. Fix: catch it, and print it as a refusal with exit 2.
- **Still missing from the record writer:** `--operator` and a receipt (finding 8's last part). It only creates records, so this is low.
- **Out of scope, unchanged:** the older tools on main that open the Admin SDK themselves (`apply-upward-regrade`, `report-*` and others) still follow each emulator variable on their own. None was added or changed by this branch.

The connectors lane's own tests pass on `ae806996e`: `districtDataCliEmulators`, `districtProfileFile`, `districtRecord` and `operatorToolDefaults`, 28 of 28.

## Status, re-checked on the connectors lane's `f0302fe6d`

On 2026-12-11 the lead asked for every remaining fix to be checked by trying to defeat it. The fixes are:
- `742e0b0a4` (finding 4);
- `132b24229` (findings 5 and 6);
- `b02e6df1d` (finding 7);
- `4f3f87113` (findings 10 and 11);
- `c3b4c7c81` (findings 12 and 13, and N3);
- `cc32b693f` (N2);
- `a71a634ef` (N1);
- `5460ae4fe` (N4, and the record writer's `--operator` and receipt);
- `6b9645082` (finding 9).

How it was run:
- The branch was checked out in scratch worktrees and not merged into this lane.
- Runs without an emulator went under the network-refusing guard.
- Runs with data went against the Firestore, Auth and Storage emulators, on ports of their own (`demo-recheck`), with scratch test files that are not committed.
- For finding 11, the eight emulator suites that run the tools were run again with a preload that keeps everything each tool prints. That covered 12 tools and 763 writes to stdout and stderr, across dry runs, executions and refusals. The output was then searched for the seeded student ids, `student:` uids and teacher emails.

| Finding | Status | What shows it |
|---|---|---|
| 1 to 3, 8 | **Closed** (re-checked on `ae806996e`, above) | The record writer now also refuses `--execute` without `--operator` ("the receipt says by whom") and writes a receipt. |
| 4. Purge precondition | **Closed** | (a) A record changed between the export and the purge: exit 1, "at least one has changed since it", the record kept, no student named. (b) Changed just before a later batch (the 4th of 76 commits): all 50 changed records kept, counted (`notDeletedChangedSinceExport` 50), listed in the 0600 file, and the outcome `purged-incomplete`. (c) A new record of the district created after the check: kept, `complete: false`, `remaining: grades 1`. (d) Only a child under a record changed: the child is kept, its unchanged parent is deleted, and the certificate says incomplete. |
| 5. Bucket | **Closed** | On the live path, `--bucket mm-prod-y.appspot.com` with `--project mm-prod-x` gives exit 2 before anything opens. Against the emulators the bucket is not checked, as the fix proposed. |
| 6. Accounts purge plan | **Closed**, with one gap (R6) | Another district's plan: refused ("is not the plan reviewed"). A planned account deleted after planning: refused. An unprovable account added after planning: correctly not in the plan, and not touched. |
| 7. Post-commit failure | **Closed** for a crash; **open** for an ambiguous commit (N5) | Killed (SIGKILL) after the commit: the receipt says `pending`, the record is ended, and the undo dry run accepts that receipt. Killed before the commit: `pending`, the record unchanged, and the undo refuses ("no longer what the mark made it"). The same command again into the same `--out` is refused. |
| 9. Seal switch | **Closed** for the committed switch; **open** (R9) | With `SEAL_TEACHER_TOKENS = false`: exit 1, "switched off in this checkout", nothing opened. |
| 10. Private files | **Closed**, with one gap (R10) | Refused: a link to an existing directory inside the repository, a new directory under such a link, and a relative `--out` from the repository root. A dangling link into the repository: ENOENT, nothing created. Shell `umask 000`: directories 0700, files 0600. `.gitignore` entries added. |
| 11. Identifiers on the terminal | **Closed** for 12 tools; **open** for the roster report (R11) | No seeded student id, `student:` uid or teacher email in anything printed by export, verify, both purges, backfill, undo, the claims pass, readiness, the end mark, the settings copy, the record writer or seal. |
| 12. Second keys | **Closed** | `--confirm-project` on backfill, claims, end mark, settings copy, undo, seal and the record writer. The record plan for `demo-a` is `8adc265b…` and for `demo-b` `95b2b7a4…`. Export and the two purges have none; they were not in finding 12. |
| 13. Smaller | **Closed** | `report-roster-file --out` over an existing file: exit 2, the file kept. The undo's paths and an export's collection names are checked segment by segment (`[A-Za-z0-9_-]`, no `..`). `--count-all` checks its environment first. A tool run from `/` loads the Admin SDK from the repository. |
| N1 | **Closed** | `FIRESTORE_EMULATOR_HOST=http://localhost:8080`: exit 2, "must be host:port". A scheme on `STORAGE_EMULATOR_HOST` alone is accepted. |
| N2 | **Open** (R2) | See below. |
| N3 | **Closed** | See 12. |
| N4 | **Closed** | `--district tx-other`: exit 2, a plain refusal, nothing opened. |

**Still open, most likely to touch real student data first:**
- **R9. The seal switch is the checkout's, not the deployment's.** With `SEAL_TEACHER_TOKENS` set to true in a checkout whose commit is not yet deployed, `seal-teacher-tokens --execute --project mm-prod-x …` passes the check and opens the live project (credential, app, network). The live functions could then not unseal, and every sealed teacher's Classroom connection, grade passback included, stops. `scripts/seal-teacher-tokens.mjs:83-92`. Smallest fix: require the deployment to vouch before `--execute`. Either compare the live hosting `mathmaster-build.json` commit (already read at `functions/accountsFunctions.js:1696`) with `HEAD`, or require a marker document that only the deployed functions write when sealing is live.
- **R11. The roster report still prints a student's SIS id** when a row repeats an id (`functions/shared/rosterContract.mjs:206`: `Left out: the sourcedId "u-1001" is used by more than one record of users.`), and when an enrollment names a user who is not in the file (`:225`). Shown with the made-up school: one duplicated student row printed `u-1001` on the terminal. Smallest fix: drop the id from both messages; the file and row already say where.
- **R6. The reviewed plan file is not read back.** `--plan <sha256>` is compared with a plan recomputed from the database, never with the file the operator read. With one account taken out of `account-purge-plan.json` and the printed sha256 typed, the run deleted that account too (exit 0). `scripts/lib/districtAccountPurge.mjs`, the `plan !== null` branch. Smallest fix: with `--plan`, read the file and require its canonical sha256 to equal `--plan` and the recomputed plan.
- **N5 (new). An ambiguous commit is written down as "not written".** When the transaction commits but the call reports a failure (a lost response; simulated by a database whose `runTransaction` commits and then throws `DEADLINE_EXCEEDED`), the end mark's receipt says `not-written` while the record is `ended`. The undo then refuses: "The receipt says its mark was NOT written: there is nothing to undo." `scripts/lib/districtEndMark.mjs`, the `catch` around `runTransaction`; `scripts/lib/districtSettingsCopy.mjs` has the same `notWritten` in its `catch`. Smallest fix: in the `catch`, read the record again, and write `written` if it now equals the plan's `after` (`unknown` if it cannot be read), never `not-written` without that read.
- **R10. An existing world-writable `--out` is used as it is.** An empty 0777 directory is accepted and stays 0777. Files inside it are 0600 and subdirectories 0700, but anyone on the machine can delete or replace them. Smallest fix: refuse an existing `--out` with group or other write permission, or `chmod 0700` it before writing.
- **R2. The one-opener test misses four ways to open the SDK.** `tests/platform/operatorToolsOneOpener.test.mjs` matches `getApps(`, `initializeApp(` and `applicationDefault(` as text. A file under `scripts/` with any of these passed it:
  - `getAuth(getApp('operator-tool-1'))`;
  - `const { initializeApp: open } = …; open({ credential: adc() })`;
  - `admin.app('operator-tool-1').auth()`;
  - `cert('/key.json')`.

  Smallest fix: test what is loaded, not what is called. No file but the opener and the listed older tools may load `firebase-admin`, `firebase-admin/app`, `/auth` or `/storage`, the load forms being those of `tests/platform/operatorToolDefaults.test.mjs`. `firebase-admin/firestore` stays allowed for `FieldValue`, `FieldPath` and `Timestamp` only.

**Minor, noted:** in emulator mode the Admin SDK still asks the cloud metadata server for a Google credential (the guard saw `169.254.169.254` and `metadata.google.internal`). Nothing is sent to a project, but on a Google machine it fetches that machine's token. Fix if wanted: give `initializeApp` a stand-in credential in emulator mode (`scripts/lib/districtDataCli.mjs`, `openApp`).

## Status, re-checked on the connectors lane's `c64d500b7`

On 2026-12-11 the lead asked for the fixes of the open items to be defeated if they can be. The fixes are:
- `23139f94` (R6);
- `9e4f81cb` (N5);
- `e9e7bb4e` (R9);
- `bd83d817` (R11);
- `3a113775` (R10);
- `2a9f26f1` (R2);
- `8bf8a791` (a stand-in credential in emulator mode);
- `49b87b8e` (the discipline form takes the pass's district).

The method was as before: a scratch worktree of `c64d500b7`, not merged; the real tools under the network guard; the live hosting build file stood in by a preload; the emulators on ports of their own; a fresh database for every case.

| Item | Status | What shows it |
|---|---|---|
| **R9. Seal: the deployment vouches** | **Open**, two ways | (1) **An uncommitted switch.** `SEAL_TEACHER_TOKENS = true` edited in the checkout and not committed. The live build equals `HEAD`, which has it `false`, so the vouch passes and the tool opens the live project (credential, app, receipt). The vouch compares `HEAD`, not the working tree. (2) **Hosting vouches for the functions.** The vouch reads hosting's `mathmaster-build.json` (`scripts/lib/deploymentVouches.mjs`), which the hosting build writes (`scripts/build-firebase-hosting.mjs`). A release whose hosting reached `HEAD` while its functions did not, or a hosting-only deploy, vouches for functions that cannot unseal. The functions report their own commit and whether their tree was clean: `platformBuildInfo` (`functions/platformFunctions.js:33-35`, `gitSha`, `treeClean`), which `scripts/release-firebase.mjs` already asks. **Fix:** vouch from `platformBuildInfo`: its `gitSha` must equal `HEAD` and `treeClean` must be true. Refuse when `git status --porcelain` is not empty. Closed: a stale build, a 404, unreachable, malformed, a build naming no commit, a `gitSha` that is not a string; each refused, with nothing opened. |
| **R11. Roster messages** | **Open**, narrower | The duplicated row and the enrollment of an unknown user now print no id. But a file with shifted columns, a common CSV mistake, prints the misplaced value: `Left out: its status "Grace" is not one of: active, tobedeleted.` (`functions/shared/rosterContract.mjs:132`) and `Role "Jemison" is not one the standard lists.` (`:158`). The same holds for `:146` and `:149`. **Fix:** do not echo a value that is not one of the allowed ones; name the field and the row. |
| **R6. The reviewed plan file** | **Closed**, except one case | Each case on a fresh database. Removing an account, adding one, reordering the list, adding a field, removing its sha field, truncating it, another district's file with its sha, and an edited file re-signed with the new sha typed: each is refused with nothing deleted. Key order changed but the same content, or another run's file of the same list: runs, as it should. **Still open: a duplicated key.** A file whose first `"accounts"` (what a person reads) leaves STU-3 out, and whose second (what `JSON.parse` keeps) has it, ran and deleted STU-3. **Fix:** require the file's text to equal what the tool wrote (`JSON.stringify(parsed, null, 2)` plus a newline). |
| **N5. An ambiguous commit** | **Closed** for both target cases; **two races open** (low) | The commit lands then errors: `written`, and the undo accepts it. The commit lands, errors, and the re-read fails too: `unknown`, and the undo accepts it while the record is ended. **Open:** (a) the commit lands, then someone sets the record back before the re-read: the receipt says `not-written` ("read again to be sure"), which is false. (b) The commit does not land, and someone else ends the district meanwhile: the receipt says `written`, and the undo is offered over another person's mark. **Fix:** `written` only when the re-read equals the plan's `after`, `not-written` only when it equals its `before`, `unknown` otherwise. The settings copy (`districtSettingsCopy.mjs`, the `landed` count) needs the same rule. |
| **R10. A writable `--out`** | **Closed**, one residual (low) | Refused: an existing 0777 directory, a 0770 one, a link to a 0777 directory, a 0666 file. **Residual:** a new `--out` under a parent anyone can write to, without the sticky bit, is accepted. Others could rename it away and put their own in its place between two writes. **Fix:** refuse a parent with group or other write permission and no sticky bit. |
| **R2. The one-opener test** | **Open** | The four forms of last time now fail it. Five more pass it, each in a new `scripts/` file: `await import('firebase-' + 'admin/app')`; `r(['firebase-admin', 'app'].join('/'))`; `const m = 'firebase-admin/auth'; r(m)`; and the Google libraries directly, `new Firestore({ projectId })` from `@google-cloud/firestore` and `new GoogleAuth()` from `google-auth-library` (and `googleapis`). These reach live data with the operator's own credentials without `firebase-admin` at all. **Fix:** (a) refuse a `require(`/`import(` in `scripts/` whose argument is not a string literal, except a short listed few (there are 47 today, most `path.join` to local files: list them); (b) treat `@google-cloud/*`, `google-auth-library` and `googleapis` as opening, like `firebase-admin`. |
| Stand-in credential (`8bf8a791`) | **Closed** | In emulator mode the guard sees only `127.0.0.1`: no `169.254.169.254`, no `metadata.google.internal`. |
| Discipline form district (`49b87b8e`) | **Closed** as shipped; one note | The form is the request's district's. With `requestDistrictFromAccount` on, a send outside any request context falls back to the current district's form (`functions/shared/districtTenancy.mjs:358-366`). It fails open rather than closed. **Fix if wanted:** refuse to post when the switch is on and there is no request context. |


## Status, re-checked on the connectors lane's `1afd2edeb` (third pass, 2026-12-12)

Fixes read: `0dedabf05` (R2, a load graph), `f1fbb7a2c` (R9, `ls-files -v` and a fresh-index tree), `e0ec1b5fb` (R10, every ancestor), `0449c7275` (receipt wording, not checked). Stub SDKs, a stubbed live-build fetch, no Google call, nothing committed. R2-A to R2-D were re-run by this lane on the real test (each `# pass 6 # fail 0`; the plain forms, as controls, fail it).

| Finding | Status | What still gets through | Smallest fix |
|---|---|---|---|
| **R2. The one-opener test** | **Open** | The walk (`tests/platform/helpers/scriptLoadGraph.mjs`) is a regex scan. Not seen: `import '../functions/index.js?x'` or `%65` (raw paths, `:72-73`; unresolved loads dropped, `:139-140`); `'//'` or `'src/*' … '*/test'` inside strings (comment stripping is not string-aware, `sourceContract.mjs:192-194`); `module.require`, `require.call`, `(0, require)`, an aliased `createRequire`, `Module._load`, `eval`, `vm`, a `data:` import, `node -e` or a script outside `scripts/` spawned, workers; `.mts`/`.ts`, extensionless shebang files, symlinked directories (`:152-156`); `package.json` `imports`, a directory's `main`, Google libraries in a helper outside `scripts/` (`:108-109`), npm-script `--require`/`NODE_OPTIONS`. The "shrink-only" lists are not enforced; the emulator exemption is a text match (test `:149`). Trampolines through listed files: caught. | One runtime guard every operator entry point installs, refusing the SDKs unless the one opener asks; the walk kept as a second line with Node's resolver, every file under `scripts/` and the list sizes pinned. |
| **R9. The seal vouch** | **Open**, four ways | A clean filter in `.git/info/attributes` (status empty; `add -A` runs the filter, so the trees match); `git replace` (`rev-parse HEAD` unchanged, the tree replaced); an ignored `node_modules` beside the code, found first by Node (no git change needed); `GIT_DIR`/`GIT_WORK_TREE` passed through (`scripts/lib/deploymentVouches.mjs:46`). | Hash the working files with `--no-filters` against `ls-tree -r HEAD`; `GIT_NO_REPLACE_OBJECTS=1`; refuse ignored paths outside an exact allow-list; drop `GIT_*` from the environment. |
| **R10. A writable `--out`** | **Open** (medium) | `path.resolve` normalises before `realpath`, so the ancestors checked are not the real ones: a symlinked ancestor, or `..` after a symlink, wrote into a 0777 directory, and into the repository root past its refusal (`scripts/lib/districtDataCli.mjs:236, 280`). Ownership is not checked (`:284`). `districtBackfill.mjs:315, 320` write without `wx`. | `realpath` the deepest existing prefix of the raw path, check its real ancestors, refuse `..`; require each ancestor to be the operator's or root's. |

## Status, re-checked on the connectors lane's `393ab9211` (fourth pass, 2026-12-12)

Within the scope the connectors lane states (`2fc669786`): an accident, or a checkout that is not what was reviewed and deployed; not a deliberate evader. Stand-in SDK packages in a made-up repository, the real guard byte for byte, a stubbed live-build fetch; no Google call, nothing committed. Every earlier bypass (R2-A to R2-F, R9-1 to R9-4, R10-1, R10-2) is **closed** or outside that scope, each re-run. N1 was confirmed in the code by this lane.

| # | Status | What still gets through | Smallest fix |
|---|---|---|---|
| N1 | **Open, high** | `firebase-tools` (installed, 13.35.1) passes both layers: the guard's package pattern (`scripts/lib/operatorLoadGuard.mjs:92`) covers only `firebase-admin`, `@google-cloud/*`, `google-auth-library` and `googleapis`, and anything asked for from inside `node_modules` is trusted (`:152`). `firestore.delete` as a library, or a spawned `firebase firestore:delete`, reaches live data with the operator's login; `google-gax` and `googleapis-common` likewise. | Add `firebase-tools`, `firebase`, `@firebase/*`, `google-gax`, `googleapis-common`, `gtoken` to both lists; flag a script that spawns `firebase` with a data command. |
| N2 | Open, medium | Static imports are evaluated before the guard's hook exists: a guarded entry's `import ... from 'firebase-admin/app'` initialises the SDK; an entry with no guard has no runtime protection. Only CI's walk catches either. | Walk the entry's static graph when the guard installs, or make each entry a stub that imports the guard and then the tool. |
| N3 | Open, low-medium | A child with `NODE_OPTIONS` replaced, a file under `tests/` that is not a test, or an entry not run as the main script runs unguarded (`:163-169`, `:204-208`). | Install whenever imported; exempt only test files under `node --test`. |
| N4 | Open, low | An `export ... from` before the guard import evaluates first; the "first import" test passes. | Count `export ... from` as an import. |
| N5 | Open, low | With `status.showUntrackedFiles=no`, the vouch calls an untracked file clean. | `-c status.showUntrackedFiles=all`, or no untracked files at all. |
| N6 | Open, low (root only) | An existing `--out` owned by another user is accepted: its ancestors are checked, not itself. | Check its owner too. |
| N7 | Fails closed | A checkout whose `node_modules` are symlinks is refused (`node_modules` without a slash is not on the allow-list). | Accept that form. |

Also: the guard's own lists are pinned by no test. What held: the byte compare fails closed on a tracked symlink, CRLF, a submodule; `--out` is judged at its deepest real directory and the backfill writes new-then-rename; the guard's tests fail with its hook disabled.

## Status, re-checked on the connectors lane's `4ed57431c` (fifth pass, 2026-12-12)

**Verdict: N1 to N7 are closed against their cases, and each held against a new one; the RUNS_TEST_FILES exemption adds no way in beyond what `node --test` already gives; two lists can change without a test noticing.** Within the stated scope: an accident, or a checkout that is not what was reviewed; not a deliberate evader. Everything was run in a scratch checkout with made-up files: no credentials, nothing initialised, no Google call. Evidence is in `2026-12-11-operator-tools-safety-audit/recheck-4ed57431c/`.

| # | Original case | New case | Status |
|---|---|---|---|
| N1 | `require('firebase-tools')` from an entry: refused | a firebase CLI child given a data command built at run time: started (the check reads text, and a CLI child runs as its own program) | **Closed**; the new case is outside scope (it takes a deliberate join) |
| N2 | a static SDK import after the guard: refused before anything evaluates | a static import of a `.cjs` under functions/ that requires the SDK: refused by the hook | **Closed** |
| N3 | a child with `NODE_OPTIONS` replaced: guarded | `env -u NODE_OPTIONS node -e …`: **the child loads the SDK** | **Closed** for Node's starters; low: a child started through `env` (or a shell) that drops `NODE_OPTIONS` sheds the guard. A script under scripts/ started that way still guards itself; only `node -e` or a file outside scripts/ does not. |
| N4 | `export * from` before the guard: refused | a multi-line `export { … } from`: refused | **Closed** |
| N5 | `status.showUntrackedFiles=no` and an untracked module: refused (`untracked` lists it) | hidden by `info/exclude`, or by a local `core.excludesFile`: refused (`unexpectedIgnored` lists it) | **Closed**. A file inside an allowed ignored place (a package planted in `functions/node_modules`) is not seen; installed packages were never vouched. |
| N6 | an existing 0700 `--out` owned by another user: refused | a link to that directory: refused (the target's owner is judged) | **Closed** |
| N7 | linked `node_modules` and `functions/node_modules`: accepted | a `node_modules` link under scripts/: refused | **Closed** |

**RUNS_TEST_FILES, attacked through the real runner** (`node scripts/check-text-pinned-tests.mjs --only <file>`; `guard5.md`):
- **A non-test file, or a `*.test.mjs` outside tests/:** refused. A link under tests/ to a script is judged by its real path, so it is refused too.
- **A test file that imports an operator script:** **yes, the script loads the SDK.** But the same file under `node --test` does too, and run plainly it is refused. So the runner's exemption is exactly the `node --test` one, carried over. What stands between such a test and production is the opener's own project checks and the test's own emulator asserts, not the guard. **Recommendation (the lane's call):** in an exempt test process, keep the guard installed and allow only loads asked by files under tests/ (and node_modules). A script under scripts/ that a test imports is then still held to the one-opener rule.
- **The runner's marker passes through a `node -e`:** a `node -e` the runner starts, which then starts a test file, is exempt. Neither runner starts one; low.
- **Can a new runner be added unnoticed?** One that runs test files without `scripts/lib/textPinnedRun.mjs` gets no exemption, so its tests are guarded and fail closed. One that uses the library must be listed: the listing test compares both ways, and a swapped entry was caught (G3). Adding a third entry changes the pinned count.

**Two lists can change without a test noticing (`mutateOps5.out.txt`, G4 and G5).** `OPENS_THE_SDK_ITSELF` and `READS_THE_FUNCTIONS_CODEBASE` are pinned by number only. A newer tool can replace an older one's name, the count unchanged, and nothing turns red. `OPENS_THE_SDK_ITSELF` is meant to be the fixed list of tools that were on main before the opener existed. A tool added there opens the SDK with no check at all. **Fix:** pin each list by its contents (a literal in the test), so any change to it is a change to the test.

**Mutations, 15 (`mutateOps5.mjs.txt`).**
- G0 is the control.
- Caught, each by the named test: G1 (any guarded parent exempts a test file), G2 (any `*.test.mjs` exempt), G3, and the fix for each N undone or bent (G6 to G14).
- Not noticed: G4 and G5 above.

## The student purge, on the connectors lane's `41b73157` (2026-12-13)

**Verdict: not ready to delete a district's students for real. There are four faults, P1 to P4. Each needs a small change, and each is shown in the emulators or by reading the code.** The plan-versus-run checks, the kept-records confirmation, running twice, the project typed twice, a mixed backend and the vouch's spelling all hold. Evidence is in `2026-12-11-operator-tools-safety-audit/recheck-41b73157/`: `purge8.test.mjs.txt`, run in the emulators with the real batch, and `purge8.out.txt`.

**P1, fault: a cut between the rule finishing a student and the journal naming them can never be resumed.** The rule deletes the roster row last, then calls `onStudentDone`. If the process dies in between, the student is fully deleted, but neither the journal nor the roster has them. `--resume` then compares the roster with "the plan less the journal", finds one planned student "no longer on it", and refuses. It refuses every time (Q1: exit 1 twice). The receipt stays `failed`, and the remaining students can only be reached by a new plan.
- **Fix:** on `--resume`, treat a planned, unfinished student missing from the roster as one to send to the rule. The rule answers `notFound`, and the tool already records that as finished.
- **Test:** Q1.

**P2, fault: the district-wide plan breaks on the connection-test row.** `grades/test_connection` is skipped by every other reader of the roster (`accountsFunctions.js` 790, 1235, 1312, 2272, 2376). `studentsInScope` keeps it. With `--assume-current-district` the plan names it, and the rule's dry run then throws "The connection-test record is not a student account". The command stops ("Stopped: ..."). A `student-purge-plan.json` naming it is left behind in `--out`, so `--out` is no longer new (Q2).
- **Fix:** leave out `test_connection` in `studentsInScope`, and count it in `leftOut`.
- **Test:** Q2.

**P3, fault: what the dry run prints cannot be compared with what the run does.** The plan prints the dry run's counts by collection path (`grades: 2`, `grades/evidenceEvents: 1`, `liveChallengeRooms/players: 1`, ...). The receipt records the rule's own counters (`gradesWithSubcollections: 2`, `liveChallengeRoomMemberships: 1`, `...Anonymised`, `...Scrubbed`). 54 names are in one list and not the other (Q3). The operator reviews one list and is handed back another, so "the run did what the plan said" cannot be checked.
- **Fix:** the run also records the same `countWrites` view, made by the same wrapper around the live writes, or at least the dry run's totals beside the receipt's with the plan's sha. A test then asserts the two are equal on the seeded world.

**P4, fault: `--checkout-vouched-by` lets a live run go ahead on another project's deployment.** It refuses only the project named in `--project`, a malformed id and the emulators. `--project <the live project> --checkout-vouched-by <staging>` is accepted. The checkout is then vouched for by staging's deployed commit, not live's. A newer checkout with staging deployed and live not yet deployed is exactly the case the vouch exists to stop. The tool does not know which project is "a copy with no functions"; it takes the operator's word.
- Under the threat model (an accident, not an evader), the flag is still a habit an operator can carry from a rehearsal to the real run. Plan and run must repeat it, and the capitals print it, but nothing checks it.
- **Fix:** when the flag is given, ask the target's own `platformBuildInfo` as well. Refuse if the target answers at all: a project with functions answers for itself.
- **The CLI's hand-off line, which no mutation reaches** (`checkoutVouchedBy: vouchedBy ?? null`, and `vouchingProject = vouchedBy ?? project` above it): yes, it needs a test that runs it. Both lines are the only trace and the only gate of a live run. Move "which project is asked, what the plan records" into a pure function of (flags, backend) in `scripts/lib/` and test that. The emulator refusal cannot reach it.

**What holds:**
- **Plan versus run:**
  - A student moved to another class in a district scope, or renamed, still deletes the planned ids, and that is correct.
  - A student moved to another district, or out of the planned class, is refused (Q4). A student added is refused (the lane's test 2).
  - The kept-records choice, the scope, the vouch and the project must each equal the plan.
  - **The backend cannot differ:** a plan on the emulators names a `demo-` project, and the live backend refuses `demo-`.
- **Spellings of the vouch:** an upper-case, padded or numeric value is refused as not a project id. A value equal to the project is refused. Any value against the emulators is refused (Q5).
- **Running twice:** refused, because the receipt is there. Teacher content and sign-in accounts: the lane's test 3.
- **Storage:** the only server write to Storage is a teacher's notes PDF (`classroomFunctions.js:1132`), and `src/` uses no Storage. A student purge has nothing to delete there.
- **Test mode** (`8cfe3f65d`), read and not mutated:
  - The three allowances are exactly these: a file under `tests/` may load the SDK; a file under `src/` may load `firebase` or `@firebase/*` only; a `READS_THE_FUNCTIONS_CODEBASE` file may load the entries.
  - An operator script a test spawns imports the guard itself and is guarded in full.
  - Nothing wider was found.

## The student purge, re-attacked on `66516fbaf` (2026-12-13)

**Verdict: not ready for a real purge.** P1's resume allowance deletes students who have left the plan's scope. P2 and P3 hold. P4 holds against every network failure, with two gaps. The lane's own suites are green: emulator 8 of 8, platform 20 of 20.

**Evidence** is in `2026-12-11-operator-tools-safety-audit/recheck-66516fbaf/`:
- `zzpurge10.test.mjs.txt` and `purge10.out.txt`: the purge probe;
- `vouch10.mjs.txt` and `vouch10.out.txt`: the vouch probe.

| | Finding | Measured | Fix |
|---|---|---|---|
| **P1′** (new) | **`--resume` deletes a student who moved out of the plan's scope.** On a resume every planned student no longer in scope is sent to the rule, and the rule deletes by id. | A run cut off after the first student, then the second student moved, then `--resume`. Moved to another district (district scope): exit 0, "DONE: 2 of 2", receipt done, notFound 0, the row deleted. Moved to another class (class scope): the same. | On a resume, send a planned student gone from scope only when their roster row no longer exists (P1's case: the rule deletes the row last). Refuse one whose row still exists outside the scope. A test for each probe; the lane's test 7 still passes. |
| P1, kill points | **Hold.** | The deletion was failed at each of its 15 stages in turn, then `--resume` run in a fresh process: every resume exited 0, receipt done, no row left. "Between the journal and the next student" is the lane's test 5; "after the roster row, before the journal" is its test 7. | None |
| **P4a** | **A redirect followed to a 404 reads as "no functions":** the request sets no redirect mode. | Stand-in fetch: refused for 403, 500, 503, 200, a 301 not followed, DNS failure, connection refused, a timeout, no response, and "404" as a string. Read as none: a 404 with an HTML body, and a redirect followed to a 404. | `redirect: "manual"`; accept only a 404 from the functions URL itself. |
| **P4b** | **A 404 means "no `platformBuildInfo` in us-central1", not "no functions".** The live project passes whenever its build-info function is not served there (deployed without it, another region, renamed, deleted), and another project's build then vouches for a live purge. | By reading `targetHasNoFunctions` and `functionsBuildInfoRequest`. | Pin the live project ids (the production alias, or a list in the repository) and refuse `--checkout-vouched-by` for any of them, before any network. |
| Nit | A 403 or a 5xx is reported as "has deployed functions of its own". Refusing is right; the words are not. | | "answered N, so it may have functions of its own" |
| P2 | **Holds:** `test_connection` is skipped and counted under `leftOut.testConnection`. | The lane's test 1 | None |
| P3 | **Holds as tested:** case 8 compares the database change by collection with the dry run's totals. | It holds because the second student shares no document with the first: the dry run's totals add up per student, so a shared document rewritten for two students counts twice there and once in the database. | For KG21: compare with the batch's `byCollection` (each document once, beside `totals`). |

## The rules' district flag tool, on the switches lane's `f7d398e0d` (2026-12-14)

**What it is.** `scripts/set-district-rules-flag.mjs` (library `scripts/lib/districtRulesFlag.mjs`) writes the one document that makes the two-district rules keep districts apart, `platformFlags/districtTenancy` with `enforced: true`. It also turns that back from the receipt of the run that wrote it. This single write changes what every signed-in person may read and write, so it was attacked like the purge.

**Verdict: safe to merge and to use as step 6, with three notes for the runbook.** Nothing found writes the flag wrongly, writes over a change it did not make, or loses the way back.

**Who can write the document.** Only credentials that bypass the rules: an operator's, or the server's.
- In both `firestore.rules` and `firestore.rules.district-draft`, `platformFlags/{flagId}` allows `read` to any signed-in person and refuses `create`, `update` and `delete`.
- The final `match /{document=**}` refuses everything else.
- No function in `functions/` writes `platformFlags/districtTenancy`. The server's own flag writes name other documents.
- No function reads it either: the rules alone do (`districtEnforced()`, which wants `enforced` exactly `true`).

**The readiness report it needs to turn the flag on** (`--readiness`, the JSON of `district-readiness.mjs --json`):
- It must be a readiness report for the same project and the same district, made within 30 minutes and not in the future.
- Lines 1 (the record), 3 (every collection's records carry a district) and 6 (accounts labelled, judged only with `--expect issueDistrictClaim=true`) must all be READY.
- **It is not signed.** A hand-edited or forged JSON is accepted, and so is a report with its time rewritten. Under this audit's threat model (an operator's accident, not an evader) that is acceptable: the operator is the owner, and the guard exists to stop a stale or wrong-district report, which it does. It must not be described as proof.
- **It speaks for one district.** Line 3 counts every record of every district, but lines 1 and 6 are the named district's own. The flag enforces for every district at once. In January there is one district. Once a second district has a record, the enable should require a READY report for each district with a record, or refuse.
- Line 6 does not count an account with a role and no record, or one labelled for another district, as missing. Under enforcement such an account is refused everything. The runbook should read those two counts before step 6, not only the line's status.

**The write.**
- The dry run prints a fingerprint of the document as found (whether it exists, its fields, its update time) and of what would be written. `--execute` needs that fingerprint typed back. It reads again, works the plan out again, and writes with the update time it read as the precondition (a create when the document was absent).
- **The document already exists with `enforced: false` and other fields:** its other fields are kept, and only `enforced` becomes `true`. A field the receipt cannot give back exactly (a time, a reference) refuses the run.
- `enforced` already `true` is refused as "nothing to change".

**The receipt.** It is written in a new directory, mode 0600, as `pending` before the write, then completed after it.
- **Killed between the pending receipt and the write:** nothing was written. A turn-back with that receipt is refused, because the document is not what the run would have written. Running again needs a new directory.
- **Killed between the write and the completed receipt:** the pending receipt holds what the document was before, and a turn-back with it works, matched on the data alone since it has no update time.
- **The write answers an error:** the document is read again. Exactly as planned means "written" (and says so); exactly as it was means "not written"; anything else, or unreadable, means "unknown". It is never reported as nothing written without that read.

**Turning back.**
- It restores the document exactly as the enable's receipt recorded it before: deleted if it did not exist, its fields as they were if it did.
- It refuses:
  - a receipt that is not an enable receipt of this tool;
  - a receipt of another project;
  - a receipt that says not written;
  - a document that is no longer what that run wrote, in its data or, where the receipt has it, its update time.
- A second turn-back with the same receipt is refused.
- **A pending receipt (no update time) is matched on the data alone.** It can therefore turn back a later enable whose written data is identical. Both before-states are "off" (an absent document, or one without `enforced: true`), so the result still does not enforce. Noted, not a fault.
- No readiness report is needed: a turn-back must always be possible.

**While the document changes.** The rules read one document with `get()`, so a request sees it either before or after the write, never half of it. With today's `firestore.rules` deployed, the flag does nothing. **The tool cannot see which rules are deployed.** Its receipt says "The rules now keep districts apart" even if the draft is not deployed. And if the draft is deployed later over a flag already true, enforcement starts at that deploy. The runbook must order the two steps (draft deployed, then the flag), and the receipt should say "the flag is set; the rules keep districts apart if the deployed rules read it".

**Mutations** (11; the lane's `districtRulesFlag.test.mjs`, and `districtRulesFlagTool.test.mjs` in the emulator). 10 were caught:
- the report's age, district or project not checked;
- line 6 not needed;
- the write's precondition dropped;
- the turn-back ignoring the update time or the data;
- no pending receipt before the write;
- any error read as "not written";
- the document's other fields dropped.

One survives: a turn-back with a "not-written" receipt allowed. It is nearly equivalent, because a document that was not written fails the data check anyway. One assertion closes it.

**The receipt's text file name** (`f7d398e0d`). The emulator test now names `rules-flag-receipt.md` through the tool's exported constant, so the CI plan's guard (a light-change-skipped emulator test may not mention `.md`) no longer matches.
- That guard is about tests that read a document of the repository. This test reads a file the tool writes to a temporary directory, so the change does not dodge what the guard protects.
- It does leave the name unpinned: renamed in the tool, the test would follow. Pin the literal name once in `tests/platform/districtRulesFlag.test.mjs` (a platform test, which every change runs), next to the JSON receipt's name.
