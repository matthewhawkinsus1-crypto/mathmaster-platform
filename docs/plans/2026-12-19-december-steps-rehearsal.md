# The December steps, rehearsed end to end

**Date:** 2026-12-19 (run on 2026-12-18, from about 21:50 to 22:20 UTC)
**By:** the first-release readiness lane, at the lead's request of 2026-12-18 22:03 UTC.
**What:** the Steps page's steps 10 to 13 (backup, restore test, the purge rehearsal, the production purge) and steps 15 to 17 (the district's record, stamping, the settings copy and the teacher-content backfill). Each step was run from the fresh-start runbook (`docs/plans/2026-12-12-fresh-start-runbook-DRAFT.md`), sections 1 to 5, with the real tools. What they printed was compared with the runbook's words.
**Nothing here touched a real project.** Every run was against the local emulators, with two made-up projects, `demo-live` (standing in for production) and `demo-scratch` (standing in for the scratch copy). Nothing was deployed or released. No `firebase` or `gcloud` command reached Google.

The runbook fixes this rehearsal found are in the same commit: the fresh-start runbook (sections 2, 3b, 3c, 4a, 4c, 4d, 5b2, 5b3, 5c) and the Steps page (steps 11, 16 and 17). Section 3 below lists each one.

---

## 1. How it was run

- **The tools.** A clean checkout of `main` at `33782fbd1`, the released commit, which the owner's agent runs steps 10 to 13 from. `npm ci` was run in the root and in `functions`. Steps 15 to 17 were then run again from the spine at `de2c5adbe`. Those steps come after later releases, so the owner may run them with newer tools; section 2.6 says what differs.
- **The emulators.** Firestore and Auth emulators from the repository's own `firebase-tools`, project `demo-live`, on loopback ports. Every tool printed `Backend: the EMULATORS (Firestore at 127.0.0.1:8311, Auth at 127.0.0.1:9311) for <project>, not a real project.`
- **The data.** The deletion suite's seed (`tests/integration/studentDeletion/studentDeletionSeed.json`), with five more students (six in all, in two classes), their aliases, and teacher content: two classes, an answer key, a question bank, `settings/classSchedule`, `settings/gradingPeriods`, a teacher directory row and the roster's connection probe `grades/test_connection`. There were 122 documents and seven sign-in accounts (six students, one teacher).
- **Google's export and import.** A stand-in for `gcloud firestore export|import gs://...` copied every document from one emulator project to the other and printed an operation name shaped like Google's. It refused any project that is not `demo-` (`STUB REFUSED: emulator demo- projects only`, exit 97; tried with the made-up id `fake-district-prod`).
- **The tools' own guards were also tried.** With an emulator variable set, a non-`demo-` project is refused ("so the project must be a demo- project, which no real project can be"). With no emulator variable, `demo-live` is refused ("a demo- project, which exists only in the emulators").
- **Stamping.** The stamping release (R1) is not cut, so in the checkout `stampNewWrites` is off. For the backfill runs only, it was stood in as on with `MATHMASTER_BACKFILL_EMULATOR_STAMPING=on`, which the tool accepts only against the emulator with a `demo-` project.
- **Two runs.** The first run's purge check failed on an outside-id record that the deletion seed carries (section 2.3). That run is kept as a finding. Both projects were then cleared, re-seeded without it, and everything was run again from step 1. The results below are from the second run unless they say otherwise.
- The outputs (they name only made-up people) are in the lane's scratch folder, not in the repository.

## 2. What was run, what matched, what differed

### 2.1 Step 10, the backup (runbook section 1)

- Run: the stand-in export of `demo-live`, which printed an operation name.
- **Matched, as far as a stand-in can.** The runbook's command shape is right, and the operation name it says to write down is the one the purge asks for later.
- **Cannot be shown here:** Google's real export, its bucket, its permissions and its timing. Also **the export of sign-in accounts**, which the Steps page says is "not written down yet". A Firestore managed export holds documents only, never sign-in accounts.

### 2.2 Step 11, the restore test (runbook section 2)

- Run: the stand-in import into `demo-scratch`, then `backfill-district.mjs --count-all` against each project.
- **Matched.** All 110 collections were counted on each side, and none differed. `diff` of the two printouts' `records` lines printed nothing.
- **Differed (a gap, now filled).** The Steps page (step 11) and the break plan (step 6) said the comparison command was "not written down yet". `--count-all` does that job, within limits:
  - It counts the 110 collections the backfill plans. It does not count `settings/*`, `disciplineStatus/*`, `questionBanks` or any subcollection.
  - Both runs say `NOT COMPLETE: <n> records without a district.` and exit 1 before stamping. That is expected, not a failure.
  - The runbook's section 2 now gives the command and these limits.
- **Seen, and now written down.** The scratch copy has **no sign-in accounts**, because the export holds none. On the scratch copy, readiness line 6 says `no accounts yet`, and the purge there has no accounts to delete. The purge on the live project does delete them (section 2.4).

### 2.3 Step 12, the purge rehearsal on the scratch copy (runbook 3a to 4c)

| Runbook step | What it printed | Against the runbook |
|---|---|---|
| 3a readiness | `NOT READY 1. record: no record for "tx-desoto"`; line 5 NOTED, stamping off; exit 1 | Matched. |
| 3b record dry run | Both documents; `PLAN FINGERPRINT for project demo-scratch: d08af12d9ceda506` | **Differed.** The runbook said this fingerprint "is typed back in step 5a". It cannot be: the fingerprint covers the project, and the live dry run printed `b515057bdfdb1d60`. Typed into the live run, the scratch fingerprint was refused (section 2.5). **Fixed.** |
| 3c plan, `--count classes`, `--count-all` | The plan, 127 lines, opening nothing; `READ ONLY. classes: 2 records; 0 already carry the district, 2 carry none, 0 carry another district.` | The commands matched. **Differed:** "Pick the teacher-content collections from it" cannot be done from the plan, because the plan does not mark which collections are teacher content. **Fixed:** the collections that still hold records after the purge (4c) are the ones step 5c labels. |
| 4a with `--checkout-vouched-by` | `--checkout-vouched-by means nothing against the emulators: no deployment is asked there. Leave it out. Refused: nothing was opened.` (exit 2) | As the break plan says: **the vouch is not rehearsable here.** |
| 4a without it | `PLAN WRITTEN. Nothing was deleted.` / `6 student(s) in 2 class(es) of district "tx-desoto".` / `Kept records: DELETED TOO (--delete-kept-records).`, then the line with both sha256s | Matched. The `Backend:` line prints twice; this is harmless. |
| 4b the run | `DONE: 6 of 6 student(s) finished; 0 failed.`; `actual equals planned` PASS for every collection; `The journal is removed. ... 6 entries.`; `Keep the managed export (...) until 2027-06-30` | Matched. |
| 4b again, unchanged | `REFUSED. Nothing was deleted.` / `... already holds a receipt: this plan was carried out.` | A safe refusal, now in the record. |
| 4b with `--resume`, nothing to resume | `--resume needs the journal of a purge that did not finish; there is none here.` | A safe refusal. **A real cut-off and resume was not rehearsed** (six students finish in a second). |
| 4b2 `--verify` | `The dry-run file checked against: sha256 … (the one typed).`, then PASS 1, 2, 3 (42 documents read), 4 (77 collections), `PASS: the plan's purge is complete.`, exit 0 | Matched, word for word. |
| 4c readiness and `--count-all` again | Every student collection at 0. Teacher content unchanged: `classes` 2, `assignmentKeys` 1, `teacherDirectory` 1, `assignments` 1 (rewritten, still there), and the rest. **`adminAuditLog` went from 2 to 8.** **`grades` went from 7 to 1** (the connection probe). | **Differed in words.** The runbook said the counts "must not change". The audit log grows by one entry per student (the purge's own entries), and `grades` keeps its probe. **Fixed.** Banks and settings are in neither printout. **Fixed:** they are checked in the console. |

**The first run's finding: an outside-id record fails the check.** In the first run, the deletion seed's one `outsideIds` document was left after the purge. `--verify` then printed `FAIL ... 3. ... 1 document(s) still name a planned student: outsideIds (1)` and exited 1. This is the break plan's open item, "the deletion learning the outside-ids lookup". Production should hold none, because the lookup's switch is off and nothing writes them. But the runbook did not say to check. **Fixed:** in 3c, `outsideIds` must read `0 records`, or the owner's agent stops before any purge.

### 2.4 Step 13, the purge on the live project (runbook 4d to 4f)

- 4d, the plan on `demo-live` without the vouch: the same counts as 4a. A text `diff` of the two plans showed one line moved (`"studentCredentials": 1` printed in another place in the dry-run listing). The numbers are the same; only the order differs. **Fixed:** the runbook says to compare the numbers, not the text.
- 4f, the run and then `--verify`: `DONE: 6 of 6 student(s) finished; 0 failed.`, then every `--verify` line PASS and `PASS: the plan's purge is complete.`. **Matched.**
- The break plan's step 15 checks:
  - `--count-all` gave the same counts as the scratch copy's, every student collection at 0.
  - The audit log held `student_permanently_deleted: 6`, one per student. **Matched.**
- **Sign-in accounts.** The six student accounts were gone and the teacher's stayed. This is the one thing the live purge does that the scratch purge cannot, because the scratch copy has no accounts.

### 2.5 Steps 15 to 17: the record, stamping, the settings copy, the backfill (runbook 5a to 5c), from `main`

| Runbook step | What it printed | Against the runbook |
|---|---|---|
| 5a with the **scratch** fingerprint | `REFUSED. --plan does not match what would be written now: the district, its profile or the aliases changed since the dry run.` | A safe refusal, but **the wording misleads**: the cause was the project, not the district. The runbook now says so. |
| 5a dry run then `--execute`, live fingerprint | `"outcome": "written"`, receipt written; readiness line 1 `READY ... the record exists, is valid and is active` | Matched. |
| 5b the release | Not run: R1 is not cut. | See section 4, item 1. |
| 5b2 dry run | `3 to copy, 0 already equal, 0 differ, 7 with no source.` and `Plan fingerprint: …` | Matched. |
| 5b2 `--execute` with stamping and dual-write **off** | `COPIED. classSchedule: copied; gradingPeriods: copied; ...` (exit 0) | **Differed from what the runbook implies.** The tool does not hold the copy back until the release (5b): it copies anyway. Readiness line 4 then reads `NOTED ... dualWriteDistrictSettings is off: the next change is written to the shared document only`. **Fixed:** the runbook says the order is kept by hand. If a teacher saves a setting between an early copy and the release, the next copy refuses (`differs`) unless `--overwrite` is typed. |
| 5b3 readiness with both `--expect` | `READY 4. settings copy`, but `NOT READY 5. switch stampNewWrites (this checkout): off in this checkout's code, expected on.` (the same for `dualWriteDistrictSettings`); exit 1 | **Differed.** The runbook said only "line 4 must read READY". From any checkout but R1's own, the two line-5 lines read NOT READY. Lines 3 stay NOT READY until the backfill is done, so the run exits 1 at this point anyway. **Fixed.** |
| 5c `--execute` with stamping off | `Stamping of new records is off (DISTRICT_TENANCY.stampNewWrites). Backfilling now would leave every record written afterwards without a district: turn stamping on first.` | A safe refusal. Until R1 is released, every 5c run refuses. |
| 5c `--count`, then `--execute classes` (stamping stood in) | `COMPLETE: classes. seen 2, stamped 2, ...`; then `2 already carry the district, 0 carry none` | Matched. |
| The undo, dry run, then `--execute` | `wouldRemove 2`, then `UNDONE: classes. ... removed 2`; with stamping on it refuses: `Stamping of new records is on. ... Turn stamping off first.` | Matched the Steps page ("only with stamping off"). **The runbook did not say this. Fixed.** |
| Every collection left, then `--count-all` | 20 collections, each `COMPLETE`, then `COMPLETE: no record without a district in any collection.` (exit 0) | **Differed in words.** "Teacher content only" is not all of it: `adminAuditLog` (the purge's own six entries among them) and, from `main`, the connection probe `grades/test_connection` must be labelled too. **Fixed** on the runbook and the Steps page (step 17). |
| Readiness at the end, with both `--expect` | Every line READY or NOTED but the two switch lines (from a checkout without R1) | As expected. |

### 2.6 Steps 15 to 17 again, from the spine (`de2c5adbe`)

The spine changed the record writer, readiness and the backfill since `main`. On the purged scratch copy:

- **The record is not the same.** The spine's record has two more features, `"pilotReport": false` and `"restroomPass": false`, so its fingerprint differs (`51bdc3d6cdbddfb9` for `demo-scratch`). The spine's readiness, read against the record `main` wrote, says `READY 1. ... (note: features not stored, read as off: pilotReport, restroomPass. Rewrite the record to store each when convenient.)`. So a record written from `main` in December is accepted later. Either way, the dry run must come from the same checkout as its `--execute`.
- **The connection probe is counted apart.** `grades 0 records, ...; and the connection check's own document (1), no student and no district's, counted apart`. The backfill leaves it alone, and readiness line 12 leaves it out. From `main`, the probe counts as a grade with no district, is stamped, and makes line 12 say `1 student record is in no class`. Both reach `COMPLETE`.
- Everything else printed the same words as from `main`: the copy, `--expect`, the stamping refusal, `COMPLETE: <name>` for all 20 collections, `COMPLETE: no record without a district in any collection.`, and the undo dry run.

## 3. What was changed in the runbooks

In the fresh-start runbook:
- **Section 2:** the comparison command (`--count-all` on each project and a `diff` of the `records` lines), and its limits: no settings, banks, subcollections or sign-in accounts; and NOT COMPLETE (exit 1) is expected.
- **3b:** the fingerprint is per project. 5a types its own dry run's fingerprint, never the scratch one. The wording of the refusal is quoted.
- **3c:** the plan does not mark teacher content, and the list comes from 4c. `outsideIds` must read `0 records`, or stop.
- **4a:** the vouch flag is refused on the emulators. Its first real use is the scratch rehearsal on the day.
- **4c:** the audit log grows by one per student and `grades` keeps its connection probe; banks and settings are checked in the console.
- **4d:** compare the numbers, not the text order.
- **5b2:** the tool does not hold the copy back until 5b; keep the order by hand; `differs` and `--overwrite`.
- **5b3:** the two line-5 lines and the exit code, and why only R1's checkout passes them.
- **5c:** every run refuses until R1 is released. The audit log and the probe are labelled too, to reach `COMPLETE`. The undo needs stamping off.

On the Steps page:
- **Step 11:** the comparison command, and its limits.
- **Step 16:** what the `--expect` run says from a checkout without R1.
- **Step 17:** the audit log and the probe are labelled too, and teacher content is not all of it.

## 4. What would stop the owner's agent on the day

1. **Stamping cannot be turned on in December as things stand.** R1, the one-line switch change, is not cut. Until it is cut, merged and released:
   - every backfill `--execute` (5c) refuses;
   - 5b3's two switch lines read NOT READY;
   - the settings copy (5b2) should not be run, because it would go stale.

   The record (5a) does not need R1 and can be written after the purge.
2. **An outside-id record in production.** If `--count-all` at 3c shows any `outsideIds` record, the purge's check (`--verify`, line 3) fails after the purge has already deleted. Stop at 3c instead.
3. **The vouch, and the scratch project itself.** `--checkout-vouched-by` and the live run's checkout check have never run anywhere: the emulators refuse them. On the day:
   - The scratch project must have no functions, so that it gives Google's "page not found" for the build-info function.
   - The live project's deployed functions must answer with exactly the checkout's commit.
   - If either is not so, 4b refuses. That is safe, but it stops the rehearsal until it is fixed.
   - Creating the scratch project is now written: fresh-start runbook 2a, with two read-only checks before 4b. The vouch's decisions on a new scratch id are rehearsed with a stand-in network (section 6.1).
4. **The sign-in accounts export.** Now written: fresh-start runbook 1b. Without it, the way back is incomplete for every Google-linked student (section 6.2).
5. **The wrong fingerprint.** If the scratch fingerprint is typed at 5a (as the runbook used to say), the refusal blames "the district, its profile or the aliases". An agent reading that literally could go looking for a changed profile. The runbook now says what it means.
6. **The checkout.**
   - Steps 10 to 13 run from `33782fbd1`, the released commit.
   - Steps 15 to 17 will run from whatever is released by then. If that is the spine's tools, the record's fingerprint differs from a dry run made on `main`, so run the dry run and the `--execute` from the same checkout.
   - 5b3 passes only from R1's own checkout.

## 5. What a rehearsal cannot show

- Google's real export and import: the bucket, its permissions, the time each takes on the real data, and whether the import into a fresh project works with that project's settings.
- The `Backend: the LIVE project <id> ... with your own Google credentials.` line, and the agent's sign-in and its permissions on both projects.
- The vouch and the live checkout check (section 4, item 3).
- Real volume: hundreds of students, and collections far larger than one record each. The time for the purge and each backfill run, and the paced writes against real quotas.
- A purge cut off part-way and finished with `--resume`. That is proven in the deletion suite, not here.
- What the real data holds that the seed does not. The seed covers every collection the deletion knows, with one or a few records each, not every shape the real records have.
- The R1 release itself, and the creation-stamp triggers stamping new records after it.
- Readiness line 6 on real accounts, and the sign-in of real teachers and students after the purge.

## 6. Added on 2026-12-19: the two gaps the purge's yes depends on

The lead's item of 2026-12-19: write down creating the scratch project, and the sign-in accounts export with how it would be used to go back. Rehearsed where the emulators allow, from a clean checkout of the released commit `33782fbd1`. Google's and Firebase's documentation pages could not be read from this container, because their hosts are not allowed. Where a step depends on a Google rule that was not read, the runbook says what to do if Google refuses, and does not state the rule.

### 6.1 The scratch project (runbook 2a)

- **What was run.** The purge's vouch decisions (`vouchPlan` and `liveRunVouch` in `scripts/lib/purgeVouch.mjs`), called directly with the made-up scratch id `mm-scratch-rehearsal`, the checkout's own `.firebaserc`, and a stand-in network that answered as each case needed. Nothing was fetched.
- **Matched.** These are the nine cases, with the text the owner's agent would see:
  1. On a new scratch id, vouched by the live project: accepted. The live project is asked, and the scratch project must have no functions.
  2. With the scratch id added to `.firebaserc` (what `firebase use --add` does): refused, as a live project ("it answers for itself").
  3. With `--checkout-vouched-by` typed as the scratch id itself: refused.
  4. The scratch project gives Google's "page not found", and the live functions are the checkout's commit: vouched.
  5. The scratch project answers 200: refused.
  6. It answers 404 with another page: refused.
  7. It cannot be reached: refused.
  8. The live functions are another commit: refused.
  9. The checkout has an uncommitted change: refused before anything is asked.
- **Found, and now written down.**
  - **The scratch project needs sign-in turned on, though the copy has no accounts.** The purge's plan asks the sign-in service about every student and accepts only "no such account" (`functions/accountsFunctions.js`, the dry run's `auth.getUser`). Readiness lists the accounts with no fallback, so 3a stops with Google's error if sign-in is not ready. That makes 3a the check.
  - **The export is copied into a bucket of the scratch project** rather than imported straight from the live bucket. The direct way would need the scratch project to be given read access to the live bucket, which is a change to production.
- **Not shown.** Project creation, billing, the copy and the import on Google. Also what a real, empty project answers at the build-info address: Google's page was measured on 2026-12-13 only for a project that does not exist. That is why the runbook puts a `curl` check before 4b.

### 6.2 The sign-in accounts (runbook 1b)

- **How it was run.**
  - Firestore and Auth emulators, project `demo-live`, the section 1 seed.
  - Two kinds of student account were made through the real callables, hosted in-process with real emulator tokens (`tests/integration/callableBoundaries/callableHost.mjs`):
    - an ID-and-PIN student, by a first sign-in;
    - a Google-linked student: a Google sign-in, then `linkGoogleAccount`.
  - Deactivation was called as the root administrator, whose role it needs.
  - The accounts export was a stand-in: the Admin SDK's `listUsers`, written in the shape of `firebase auth:export --format=json`. The real CLI checks permissions with Google before it starts, so it cannot run here.
  - Two runs, each from fresh emulators.
- **Before the purge.**
  - There were 9 accounts.
  - Deactivating the Google-linked student disabled their account. Reactivating enabled it.
- **The purge (4d, 4f, verify), from the released commit.**
  - `DONE: 6 of 6 student(s) finished; 0 failed.`, then `PASS: the plan's purge is complete.`
  - Afterwards 2 accounts were left: the teacher and the administrator. 7 were deleted: the six `student:<ID>` accounts and the student's Google account.
  - **The purge does not total the accounts it deletes.** Each student's result and audit line carries its own `deletedAuthUsers` (`functions/lib/studentDeletionBatch.js`, `functions/accountsFunctions.js`), but no line prints the sum. Runbook 1b's filter prints the number before the purge.
- **The way back, database only** (the stand-in import):
  - **The ID-and-PIN student** signed in with their PIN. The account `student:ZZ-SECOND-5502` was made again, with the same id and role. The roster row was back unchanged.
  - **The Google-linked student** signed in to a new account (a new id). They were still resolved as the same student, through the directory's address. But `studentDirectory/<email>` still named the deleted id.
  - **Deactivating that student** replied `{"status":"disabled","sessionsRevoked":1}`, but:
    - the deleted id gave `auth/user-not-found`, and the error is swallowed;
    - the account in use stayed `disabled=false`;
    - the student's Google sign-in afterwards SUCCEEDED and resolved as the student.
    - The roster row did say `status: disabled`. The ID-and-PIN sign-in checks that, and the Google sign-in's role check does not.
- **The way back with the accounts** (the stand-in import, then the Admin SDK's `importUsers` of the saved accounts):
  - `successCount 7, failureCount 2`. The two were the teacher and the administrator, which were never deleted: `localId belongs to an existing account - can not overwrite.`
  - The Google student signed in to the **same id as before the purge**.
  - Deactivation set that account `disabled=true`, and the Google sign-in afterwards was REFUSED (`auth/user-disabled`).
  - The ID-and-PIN account came back with its first creation time.
- **The filter of runbook 1b.**
  - Run on the run's saved export, it printed `9 accounts; 7 student accounts written; 0 with a password`: exactly the 7 the purge deleted.
  - A second run onto the same file was refused, so it never overwrites.
- **Not shown.**
  - The real CLI's export and import.
  - What Google does for an imported id that already exists. The emulator refuses each one and goes on.
  - Anything else keyed by a Google student's old id, beyond the directory.

### 6.3 For the lead (not changed here; each is a code change)

- **Deactivation reports what it did not do.** `setStudentAccountStatus` counts a refresh-token revoke that failed (`sessionsRevoked: 1` for an account that does not exist). It swallows the error from disabling an account that does not exist.
- **The Google sign-in does not check the roster row's status.** A deactivated student whose Google account was not disabled still signs in. Today that happens only when the directory names a deleted account: after a purge undone without the accounts file.
- **The purge does not total the sign-in accounts it deleted.** Each student's result carries `deletedAuthUsers`, but the run and the receipt print no sum (audit three's qualifier, 2026-12-19).

