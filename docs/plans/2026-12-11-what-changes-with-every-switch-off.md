# What changes with every switch off: the "off means off" ledger for pull request #777

**Date:** 2026-12-11
**Status:** pull requests #777 and #778 are both on `main` since 2026-12-12 (#778 squash-merged as `7a5d4732a`, the tree of the spine `515a4b949`); the live record is empty. Pull request #777 was squash-merged into `main` on 2026-12-12 (`15e6927c2`, the tree of the spine `0ec4ac542`), with the owner's yes. What it changed for today's district stays written down below, each part marked "on main since 2026-12-12", with its record in `docs/plans/switch-ledger/on-main/pr777.json`. The live record (one file per source file under `docs/plans/switch-ledger/`, checked by `npm run ledger:switches` and the "Switch ledger" CI job) now covers only what is not yet on `main`: "The answer" and "Per file" are for that. Before the merge this was the ledger for merge day. Documents only: no product code was changed to write it.
**What it compares:** `origin/main` against the spine `claude/district-platform-phase2` at `6abb336d` (this lane at the same commit). Later spine heads are re-checked the same way when the lead sends them, with `npm run ledger:switches`.
**Re-checked:** spine `63a8a01b` (2026-12-11): the request wrapper around Test Cycle is taken out like every other, so it adds no hunk; two new files changed (`districtStamp.js`, `districtTenancy.mjs`: the stored-record check behind `stampNewWrites`), both still (b). Counts unchanged.
**Re-checked:** round verify/merge-28 (2026-12-11), merged onto this lane in the lead's order: spine `bf3363e29`, `04ad5ad1` (accessibility A, B, C), export-purge `4560cee56`, two-district rehearsal `ecc0b5096`, rostering designs `7b1274409`, rules matrix `ed77899cd`, report-a-question design `2d00488ee`. 19 new hunks, 3 rewritten: nine (a) graph numbers (decision 50), two (d) the closed-week fix (decision 38), eight (b) the outside-ids store (loaded by nothing, its switch off) and the stamp being handed the record it stores. A new switch, `OUTSIDE_ID_SWITCHES.lookup`, off. None unexplained.
**Re-checked:** round verify/merge-29 (2026-12-11), merged onto this lane after the spine `8dc7e47e4`, in the lead's order: two-district rehearsal `d08ad021` (piece 5, districts known from their records; gap 12, `refuseInactiveDistrict` moved into `DISTRICT_TENANCY`), export-purge `dba19fdf7` (tests and one CI step), rostering designs `a37704605` (documents and a test). Five whole new files rewritten, all still (b); counts unchanged. `DISTRICT_RECORD_SWITCHES` is gone: its one switch is now `DISTRICT_TENANCY.refuseInactiveDistrict`, still off. None unexplained.
**Re-checked:** round verify/merge-30 (2026-12-11), merged onto this lane after the spine `f2d40398d`, in the lead's order: connectors and rostering `f0302fe6d` (operator-tool fixes, school records slice 1), two-district rehearsal `30fda8ce6` (stamped writes hand in the stored record), export-purge `65f59d40c` (`oauthCallback` under a request wrapper), the lead's weekly Path sync fix `67c5300e5` (applied here from the lead's patch, byte for byte), rostering designs `5f10ef744`, report-a-question design `2f19d9574`; the lead's runbook commit `829993d93` is a document and outside this ledger. 645 hunks: the sync fix is (d) under decision 38; the school store and its rules (b), the stamp being handed stored records (b), `oauthCallback` settling its district from the record it read (b: `requestDistrictFromAccount` off), two references named before their writes (c), three roster-file messages that no longer quote an id (c). A new switch, `SCHOOL_SWITCHES.records`, off. None unexplained.
**Re-checked:** round 31 (2026-12-11), the lead's trial tree reproduced on this lane: the spine `0ec4ac542`, then accessibility `feaabc8b0` (the phone fix, decision 55), two-district rehearsal `dad0dc0d4` (`scopeJobWalks`, off), export-purge `ba5e0d031` (each scheduled job's walk scoped under it), rostering designs `c8d0d864b`, rules matrix `4d532cbed` (the weekly Path and My Path faults F6, F9, F11, F12), connectors `c64d500b7`, report-a-question design `6aab6cdd6`, and the lead's port change for the My Path journey suite, made identically here. 54 new or rewritten hunks, 11 gone. Every one classified: 22 behind `scopeJobWalks` or `requestDistrictFromAccount`, both off (b); the phone fix (a, 55); the four faults under decision 59: F6 (a, its student wording awaits the owner's yes), F9, F11 and F12 (d); the unused Analytics id removed (c). 688 hunks; none unexplained. From this round a CI job ("Switch ledger") runs `npm run ledger:switches` on every pull request, because `switchLedger.test.mjs` holds the record to this document, not to the code.
**Held by:** `tests/platform/switchLedger.test.mjs`, which fails when a switch appears in the code without a row in "The switches" below, when a row says the wrong state, or when a row names a switch the code no longer has.

## The question

With every switch as shipped, does today's district get exactly what `main` gives it, apart from the changes the owner approved? Every difference between the two was put in exactly one of five boxes:

- **(a) owner-approved visible change:** with its decision number (`docs/commercial/owner-decisions.md`);
- **(b) behind a named switch that is off as shipped,** or code nothing loads: with the switch, and the test that proves "off" reads, writes and changes nothing;
- **(c) no behaviour change for today's district:** a refactor, a district feature switch that is on for today's district, or a setting whose default is the old constant: with the test that pins it;
- **(d) a fix:** with the decision or the test;
- **(e) UNEXPLAINED:** anything that could not be tied to the four above by a decision number, a switch name or a test that exists.

## The answer

**What is not yet on `main` depends on the branch, so it is not kept here.** `npm run ledger:switches` prints it for the branch it is run on, against that branch's merge base with `main`: how many hunks are in each box, and per file. The "Switch ledger" CI job runs it on every pull request and on every push to `main`, and puts the same answer in the job's summary. It counts only the branch's own records under `docs/plans/switch-ledger/`; each lane says why it gave its boxes in its own file under `docs/plans/switch-ledger/notes/`.

On `main` itself the answer is always "nothing beyond `main`". Until 2026-12-15 this section held the answer as a generated table. Every pull request with records then changed the same lines, so pull requests could only merge one at a time; and on `main` the table was wrong as soon as one merged.

## What #785 changed (on main since 2026-12-15)

**Pull request #785 as merged** (merged as `53943fb2b` on 2026-12-15, its head `3e8665070`, against `main` at `5e38fb903`; its record is `docs/plans/switch-ledger/on-main/pr785.json`): 12 hunks in 4 files, all under `functions/`. (c) no behaviour change for today's district: 7 (`functions/shared/rosterContract.mjs` 6, `functions/shared/rolePolicy.mjs` 1). (d) a fix: 5 (`functions/accountsFunctions.js` 3, `functions/entry.js` 2). None is unexplained.

## What #784 changed (on main since 2026-12-15)

**Pull request #784 as merged** (merged as `5e38fb903` on 2026-12-15, its head `c5dfd2081`, against `main` at `7309f4dc9`; its record is `docs/plans/switch-ledger/on-main/pr784.json`): 1 hunk, in `src/app/teacher/workspaceAssignmentActions.js`, box (d) a fix (Duplicate drops the source's `district`). None is unexplained.

## What #778 changed: its answer (on main since 2026-12-12)

**Pull request #778 as merged** (squash-merged as `7a5d4732a` on 2026-12-12, the tree of the spine `515a4b949`; its record is `docs/plans/switch-ledger/on-main/pr778.json`). Counted against `main` at `15e6927c2`: round 32 at `fa5325fc`: the spine `af5c7881a` with round 31, then the rostering lane `7374fd04e`, the export-purge lane `e2e2164c3` and the rules-matrix lane `b19f65ca0`, each of which boxed its own hunks; this table is the union of their records). Nothing is unexplained.

| | Hunks |
| --- | --- |
| (a) owner-approved visible change | 36 |
| (b) behind a switch that is off, or loaded by nothing | 85 |
| (c) no behaviour change for today's district | 21 |
| (d) a fix | 71 |
| **(e) unexplained** | **0** |
| Total, `functions/` and `src/` | 213 |

47 files. What they are (the sections "Round 31", "The rostering lane, re-keyed against `main`" and "The rules-matrix lane: decision 58" at the end, and the export-purge lane's rows, have each one; `npm run ledger:switches` lists every hunk with its box):
- **(a)** the graph-numbers phone fix in the six older graph types (decision 55); a student's My Path weekly history says when the teacher changed a grade in Google Classroom (decision 59, F6: the owner approved its wording on 2026-12-12); decision 58: the TEKS dashboard's MathMaster record and its export columns (C, F4), and a closed My Path week graded as of its publish (A, F5: Classroom's grade on a hand re-run; a past week's grade in the student's history and the words "N finished after this week was graded"; the teacher's table shows only the open week, which reads the same).
- **(b)** `scopeJobWalks` (off) and each scheduled job's walk scoped under it; the conduct form of the request's district (`requestDistrictFromAccount` off); the district guard counting a read that leaves the district field out (installed by nothing); My Path active time on the server, behind `PATH_ACTIVE_TIME_SWITCHES.record` (off) (decision 58, B, F7).
- **(c)** `prunePlatformHealth` runs once as the current district (the same pass as today's default list); `withEachDistrict` fails a job on an empty district list (never empty as shipped); the roster contract's messages no longer quote an id (no rostering connector today); the unused Analytics id removed; the stated functions region and the readers of a deleted student's placeholder (the rostering lane); the browser's half of active time (it counts and sends seconds the server ignores while its switch is off).
- **(d)** the Classroom push drain's overlap fix (decision 63, the lead's, reported to the owner: the lease first, 130 s, given back at the end of its minute; each delete only of the entry as read; proven by `tests/integration/classroomPushDrain`); the per-student deletion rule (decision 60); decision 59: a class's weeks keyed by its own week start (F9, latent), a teacher's own earlier grade in Classroom kept (F12), the route log's question number (F11); decision 58 A's plumbing (the moment passed through, recorded with the send).

## What #777 changed: its answer (on main since 2026-12-12)

**Nothing was unexplained.** These are the counts of pull request #777 as merged (round 30, `a92ad5d8b`: 157 files, 645 hunks). One change was, until the lead decided it on 2026-12-11 (below); every other change was accounted for from the start.

| | Hunks |
| --- | --- |
| (a) owner-approved visible change | 70 |
| (b) behind a switch that is off, or loaded by nothing | 114 |
| (c) no behaviour change for today's district | 378 |
| (d) a fix | 83 |
| **(e) unexplained** | **0** |
| Total, `functions/` and `src/` | 645 |

Plus the other files (section "Outside functions/ and src/"): the database rules, workflows, scripts and lock files, none unexplained.

### The one change that was unexplained, and how it was decided

- **`functions/classroomFunctions.js`, `storeLessonNotesPdf`** (around line 1079 at `6abb336d`). **Now (d):** the teacher check moved ahead of the input checks by commit `696841cb` without being named; kept by the lead on 2026-12-11 under the principle of decision 49; reported to the owner the same day.
- What it is: `await requireTeacher(request)` is now the first statement, ahead of the input checks and the read of the assignment (with the `lmsSync` gate, which is on). On `main` the input was checked first and the caller only inside `assertTeacherMayManageAssignment`, after the assignment was read. A teacher sees nothing different. A signed-out or non-teacher caller now gets `unauthenticated` or `permission-denied` where it used to get `invalid-argument` (bad input) or `not-found` (no such assignment). Decision 49 approved exactly this ordering for eight named functions; this one came in with this lane's item 18 (Google Classroom behind `lmsSync`) without being named. The rules lane adds it to `tests/integration/callableBoundaries/refusedBeforeReading.test.mjs`.
- Checked for the same pattern in every function that asks `requireDistrictFeature`: no other function's caller check moved ahead of anything it used to run first. The three weekly Path sync callables (`getWeeklyPathClassroomSync`, `setWeeklyPathClassroomSync`, `runWeeklyPathClassroomSyncNow`) add `requireTeacher` after the same input check, where `requireClassTeacher` refused a non-teacher before, so they are (c).

### Points the lead and the owner may want to weigh (classified, not unexplained)

- **(d) accessibility fixes without an owner number.** Of the 83 (d) hunks, 74 are accessibility markup a sighted user does not see (heading levels, `aria-label`s, hidden headers on empty table columns, focus scrolling, the sign-in brand panel clipped rather than hidden on phones). Each is held by `tests/platform/accessibilityNamedControls.test.mjs`, and the accessibility lane's brief allows invisible accessibility changes. They change what a screen reader announces. If the rule is that every behaviour change needs an owner number, these move to (e). The other nine are the weekly Path sync repair (eight, decision 38, three of them from round 30: "already published" decided in the post's own points) and `storeLessonNotesPdf` (one, above).
- **The high-contrast outline** on the new view's "More" (`src/components/teacher/next/teacherNext.css`) has the owner's yes of 2026-12-10 ("yes add the high-contrast outline"), recorded in `docs/commercial/owner-decisions.md` and the accessibility lane's status, but no decision number. Filed (a).
- **Visible owner-approved items (a):** decisions 1 and 39 (colours and 24-pixel controls, 200% text), 6 (Escape closes three dialogs and asks first when something was typed), 8 (a new district's default gradebook connector is the file export; today's district keeps TEAMS byte for byte), 34 (the server dependency patches), 35 (the mastery table on its own row on a phone), 38 (the weekly Path sync fixed, and sync-now refuses a week that has not closed), 43 (only a student's own staff set a practice test), 44 (only the platform administrator withdraws a bank question, with a shortfall check and an audit record), 47 (four sign-in panel colours), 49 (eight functions check the caller before reading), 50 (graph numbers drawn on top of curves and axes).
- **A timing difference no one sees:** the first time the Action Center opens in a session, its export-history request starts when its code arrives, not alongside it (commit `205d28cf`; `firstLoadTeacherCode.test.mjs`).
- **Two edge cases only possible when browser and server are at different versions, or a file cannot be fetched:** Grade Export reports a failure if its writer file cannot be fetched (nothing is recorded or downloaded first); the Discipline Tracker says "district" instead of the form's name if the server sends no `districtFormTitle`.
- **An out-of-date comment in another lane's file:** `functions/lib/districtGuard.js` says nothing loads it; the request wrapper (`functions/lib/districtRequest.js`) does, and nothing installs it, so nothing is counted or patched (`districtGuard.test.mjs`, "LOADED, NEVER INSTALLED"). Comment only; reported, not changed.

## What a person in today's district can see change

Everything here is on `main` since 2026-12-12: the items marked "round 31" or "round 32" came with pull request #778, the rest with #777.

Every (a) hunk, said the way the person who sees it would say it, with the owner's decision number. "Today's district" means every switch as shipped. The list ends with three (d) fixes a person could notice, and with the (a) decisions nobody in today's district sees.

**Not yet on `main`: decision 69 (the owner, 2026-12-12, choice (A))**
- **A teacher:** the TEKS & Mastery screen counts graded work on today's TEKS-tagged lessons. Its Student Matrix and Item Analysis, and their exports, fill where they read "0 question records". Nothing a student sees changes, and nothing that feeds My Path, mastery bands or learning paths changes.

**Everyone (the sign-in page)**
- The blue panel beside the sign-in form is a slightly deeper blue, and its smaller text is full white instead of faded white, so it is easier to read. Four colour values change (decision 47).

**A teacher**
- **Escape closes three dialogs:** the Response Inspector, the Library's folder dialog and the lesson review. If something has been typed, it asks first and closes only on yes (decision 6).
- **Texas standards (TEKS) dashboard:**
  - On a phone, the "Student mastery" table moves to its own row, below the side card (decision 35).
  - The view buttons, the class selector and the student-name buttons are at least 24 pixels tall (decision 39).
  - (Round 32, #778.) The dashboard shows MathMaster's own combined record for each standard, labelled as such, and its exports gain the matching columns (decision 58, C).
- **Larger click targets elsewhere:** the Library's folder buttons, the attendance "Show history" button, the Live Challenge sound sliders and the TEAMS failure-notice message box are at least 24 pixels tall (decision 39).
- **At 200% text size,** the new teacher view's side rail grows with the text, and the TEAMS failure notices wrap instead of running off the screen (decision 39).
- **In Windows high-contrast mode,** the new teacher view's "More" button has an outline. This was the owner's yes of 2026-12-10, "yes add the high-contrast outline", which has no decision number.
- **Practice tests:** only a student's own teachers and staff, or the platform administrator, can set one for that student. Another teacher who tries is told no (decision 43).
- **Weekly Path to Google Classroom sync:** from the coming week, the weekly Path grades reach Google Classroom. Before, the sync never ran. "Sync now" refuses any week except the one that has just closed (decision 38). The refusal is (a); the repair itself is (d).

**A student (and a teacher using the same tool)**
- **Graph numbers:** the numbers along a graph's axes are drawn on top of the curves and axes, so no line runs through a "4" or a "0". In 14 question types a curve stops about 3 pixels short of a number (A); in 9 older question types the axes' numbers are drawn after the axes and the "0" moves a few pixels into the corner where the axes cross (B, C). Every line, point, shading and click target stays where it was (decision 50). **Round 31, #778:** the phone fix (decision 55): in all six older graph types the numbers are also drawn after every plotted line, curve and segment, on a thin edge of the plane's background, so none is drawn through on a phone either.
- **My Path weekly history (round 32, #778):** a closed week shows its grade as of the moment it was published, and says "N finished after this week was graded" when work came in later (decision 58, A). A teacher's My Path table shows only the open week, which reads the same as before.
- **My Path weekly history (round 31, #778):** when a grade MathMaster sent to Google Classroom was later changed by the teacher there, the week says "Sent to Google Classroom, then changed by your teacher there. Your grade is the one in Google Classroom." and shows no passing mark for it (decision 59, F6). **This wording awaits the owner's yes.** The owner's students have not used My Path yet.
- **Complex Plane Lab, dark theme only:** the blue and purple readouts and arrows are a lighter shade (decision 1), and the red and green ones become lighter too, so they can be read against the dark background (decision 39). The light theme is unchanged.

**A family**
- Nothing. Family messaging is behind a switch that is off (`FAMILY_MESSAGE_CREATOR_READY`).

**An administrator**
- Withdrawing a question from the shared Path question bank is now the platform administrator's alone. A withdrawal that would leave a skill short of questions is refused unless confirmed, and every withdrawal is written to the admin audit (decision 44). No screen calls this today, so nobody sees a button change.

**Fixes a person could notice, filed (d)**
- (Round 32, #778.) A weekly Path grade re-sent to Google Classroom by hand is the week's grade as of its publish, not a later one (decision 58, A; the grade reaching Classroom is the (a) part).
- (Round 32, #778.) Two overlapping runs of the Classroom push drain no longer send or delete the same entry twice (decision 63, the lead's, reported to the owner).
- (Round 32, #778.) Deleting a student follows the per-student deletion rule of decision 60, including taking them out of the class's shared records.
- (Round 31, #778.) A teacher's own grade in Google Classroom, given before MathMaster first wrote one, is never overwritten by the weekly sync (decision 59, F12). Publishing runs only where a class has it turned on.
- The weekly Path sync repair under decision 38 (above): the Classroom calls the sync never managed to make, and, on a Classroom post not out of 100 points, a re-run no longer rewrites a grade already published and returns the work to the student each time.
- A keyboard user:
  - the new teacher view's account menu closes when focus moves out of it;
  - a control that gets focus scrolls clear of the top bar and the side rail.
- The other (d) fixes change only what a screen reader announces (headings, labels and hidden table headers). They draw nothing.

**Approved (a) changes nobody in today's district sees**
- Decision 8: a new district's default gradebook connector is the file export. Today's district keeps TEAMS, byte for byte.
- Decision 34: the server's dependency patches, in the lock files only.
- Decision 49: eight server functions check the caller before reading the assignment. A teacher sees nothing. Only a signed-out or non-teacher caller gets a different refusal.

## The switches

Every switch the code ships, found in the code by `tests/platform/switchLedger.test.mjs`: each object named `DISTRICT_TENANCY` or ending in `_SWITCHES` in `functions/shared` or `functions/lib`, every top-level true/false constant in `functions/` and `src/`, and every district feature switch. A switch added anywhere without a row here fails that test.

| Switch | Where | As shipped | On, it would | Why "as shipped" changes nothing |
| --- | --- | --- | --- | --- |
| `DISTRICT_TENANCY.stampNewWrites` | `functions/shared/districtTenancy.mjs` | on (R1: the owner's answer to question 11, G1, 2026-12-10, after G2; "Cut R1", 2026-12-18) | add `district` to every record the server creates | It changes records, not screens: each new record the server creates carries `district`, and nothing reads it while `requestDistrictFromAccount`, `claimRequired` and the rules flag are off. Off, the undo (a release with it off), stays proven: `districtStamping.test.mjs`, with stamping off the stamp returns the record itself |
| `DISTRICT_TENANCY.issueDistrictClaim` | same | on (R2: cut on the lead's order "Cut R2", 2026-12-19; cutting is not a yes to merge or release, and its release is the owner's go-ahead, docs/plans/2026-12-10-district-claims-design.md) | put `district` on the claims every sign-in path writes | It writes to sign-in accounts as people sign in: each account's claims gain `district`, once. With the claim present, the rules' `districtKeyIsCallers()` lets a browser write `district` on its six whole-written records, only as its own. Off, the undo (a release with it off), stays proven: `districtSignInClaims.test.mjs`, with it set off, the claims are exactly those given; the labels already written stay |
| `DISTRICT_TENANCY.claimRequired` | same | on (R5: cut on the owner's "Start lanes on the rules promotion and last three switches", 2026-12-20; cutting is not a yes to merge or release) | refuse a caller whose sign-in carries no district | It refuses only a caller with nothing that says their district: no label on the sign-in, and no district on their own staff record or on their class. After R1 to R4 and their backfills, the current district has none: every account is labelled at its next sign-in, and every staff record, class and class code carries the district (readiness lines 3, 6 and 13 before the release). A staff record with no district is a teacher who cannot sign in, and the sign-in does not stamp it: `tests/integration/callableBoundaries/claimRequiredStaffRecord.test.mjs`. Off, the undo (a release with it off), stays proven: `districtRequestDistrict.test.mjs`, `districtSignInClaims.test.mjs` and every proof that stands it in as off by name |
| `DISTRICT_TENANCY.requestDistrictFromAccount` | same | on (R2, with `issueDistrictClaim`) | read a caller's district from their own staff or roster record | Each request of a caller with no label reads their own record once (kept a minute per server instance), and the request is in that record's district; with one district that is the current district, as before. Off, the undo, stays proven: `districtRequestDistrict.test.mjs`, `studentSignInDistrict.test.mjs`, with it set off, the same calls as before |
| `DISTRICT_TENANCY.knownDistrictsFromRecords` | same | on (R7: cut on the owner's "Start lanes on the rules promotion and last three switches", 2026-12-20; cutting is not a yes to merge or release) | also accept a district whose record is active, with the profile built from its record; a scheduled job told no list runs for every district whose record is active and valid, and its run fails while a district of the program's own list has no such record | It went on only with the current district's own record active and valid (the readiness report). With that, one district sees nothing change: one pass per job, as before, and one read of the district records a minute for each server instance (`studentSignInDistrict.test.mjs` "AS SHIPPED (release R7", `districtRequest.test.mjs` "withEachDistrict told no list", `districtKnownFromRecords.test.mjs` "AS SHIPPED (release R7"). Off, the undo, stays proven: `districtKnownFromRecords.test.mjs` ("OFF (R7's undo): the wrappers do not load the records reader at all"), `districtRequest.test.mjs`, `districtFeatureGate.test.mjs`: off, only the checked-in list, and nothing read |
| `DISTRICT_TENANCY.readDistrictSettings` | same | on (the second settings release, with the screens' `OWN_SETTINGS` `readOwn`; cutting is not a yes to merge or release) | read a district's own copy of a settings document; only the district the shared ones belong to falls back to them | One read, as before, of the copy instead of the shared document; the two are compared equal before the release (docs/plans/2026-12-26-shared-settings-by-district.md). Off, the undo, stays proven: `sharedSettingsStep3.test.mjs` ("SWITCHES OFF", "BEFORE THE SECOND SETTINGS RELEASE"), `tests/integration/districtSettingsRead` |
| `DISTRICT_TENANCY.dualWriteDistrictSettings` | same | on (R1, with `stampNewWrites`) | write a settings document to the district's copy and the shared one | It keeps both copies equal: before the second settings release nobody read the second one; since it, nobody of the first district reads the shared one while the copy is there. Off, the undo, stays proven: `sharedSettingsStep3.test.mjs` ("SWITCHES OFF", run with it set off), `tests/integration/districtSettingsRead` |
| `DISTRICT_TENANCY.refuseInactiveDistrict` | same (moved from `functions/lib/districtRecords.js` in round 29) | off | refuse a sign-in, and every request, for a district whose record is not active | `districtKnownFromRecords.test.mjs` ("as shipped the switch is off"), `districtRecords.test.mjs` ("the switch is in one place only") |
| `DISTRICT_TENANCY.scopeJobWalks` | same | on (R6: cut on the owner's "Start lanes on the rules promotion and last three switches", 2026-12-20; cutting is not a yes to merge or release) | limit each scheduled job's pass to its own district's records (read by `functions/lib/jobWalkScope.js`: off, `jobWalkDistrict()` is null and every walk is the unscoped one); its readiness rule (`jobWalksReadiness`) says stamping with two or more active districts needs it, and it needs zero records without a district in every walked collection | It changes which records a scheduled job finds, not a screen: with one district and every walked record stamped (readiness line 9 READY before the release), each job finds the same records it found before. A walked record with no district is found by no job (no finalize, archive or expiry for it), which is why line 9 must read READY first and line 11 must show no record overdue. Off, the undo (a release with it off), stays proven: `districtJobWalksSwitch.test.mjs` ("with the switch off"), `jobWalkScope.test.mjs` ("off") |
| `OUTSIDE_ID_SWITCHES.lookup` | `functions/lib/outsideIdStore.js` | off | read, list and link outside ids (another system's id for a student, teacher or class) | `outsideIdStore.test.mjs` ("the switch is off as shipped", "off means off", "nothing loads it") |
| `TEST_BLANK_ANSWER_SWITCHES.useToolRule` | `functions/lib/testBlankAnswer.js` | off | on a secure Test or Retest, read a tool the student never touched as unanswered, by the tool's own rule, where today a value the tool opened with counts as an answer: the "no answer yet" label, the answered count and the teacher's "left blank" follow, and that item writes no mastery evidence at release; no score, and nothing already stored, changes | `secureTestBlankAnswer.test.mjs` ("off as shipped", every tool's score the same off and on), `tests/integration/secureTestBlankAnswer.test.mjs` (two students through the callables) |
| `PATH_ACTIVE_TIME_SWITCHES.record` | `functions/lib/pathActiveTime.js` (the owner's F7, 2026-12-11) | off | have `submitPathResponse` keep a My Path session's active time (what the browser reports, at most 15 minutes an answer and never more than the real time since the last counted answer) on the session, and show the week's sum in the history and the teacher's rows; no new callable | `pathActiveTime.test.mjs` ("the switch is off as shipped", "writes active time only with the switch on"), the journey suite's `classWeek` (off: no session holds active time) |
| `SCHOOL_SWITCHES.records` | `functions/lib/schoolStore.js` | off | read, list and create school records, and let an outside id link to a school | `schoolStore.test.mjs` ("the switch is off as shipped", "off means off", "nothing else loads the school store") |
| `ROLE_SWITCHES.issueRoleClaims` | `functions/shared/platformRoles.mjs` | off | put `platformAdmin` on a platform administrator's sign-in (an address on `PLATFORM_ADMIN_EMAILS`, empty as shipped; with no role and no district) and `districtAdmin` on a teacher whose own staff record lists it, beside the district label | `platformRoles.test.mjs` ("off as shipped", "signInClaims: off, the very object given", "resolveSignedInRole off") |
| `TEACHER_FIRST_DAY` | `src/platform/teacher/firstDay/firstDaySwitch.js` (the build defines `globalThis.__TEACHER_FIRST_DAY__` from it, `vite.config.js`; `docs/plans/2026-12-29-new-teacher-first-day.md`) | off | `true`: until a teacher's classes have had a first lesson, Home shows one next step in place of the live room, and a Library with no lesson at all offers the starter lesson, which is a file of the website and is saved only when a teacher creates it. No server function and no stored record is new | `teacherFirstDay.test.mjs` (it ships off, and off every screen draws as before) |
| `TEACHER_GUIDES` | `src/platform/teacher/guides/teacherGuidesSwitch.js` (the build defines `globalThis.__TEACHER_GUIDES__` from it, `vite.config.js`; `docs/plans/2026-12-22-built-in-ai-design.md`, part B) | off | `true`: help in the new teacher view, with the guides the owner has checked and no other (the test refuses `true` until every guide has the owner's date). `'preview'`: every guide, unchecked ones marked, for the owner's check and the browser checks, never a release. No AI, no server function, no request and nothing stored | `teacherGuides.test.mjs` ("teacher help ships off, and cannot ship on with a guide the owner has not checked"); off, the build is byte for byte `main`'s (`diff -r` of two exact builds, in each slice's report) |
| `YOUR_SCHOOL` | `src/platform/admin/yourSchoolSwitch.js` (the build defines `globalThis.__YOUR_SCHOOL__` from it, `vite.config.js`; `docs/plans/2026-12-23-school-page-design.md`) | off | `true`: Administration has a first tab, "Your school", for the root administrator only: the school's settings, counts of classes, teacher accounts and students, and what is missing. Read-only. It reads the list Classes & rosters already reads and keeps only the counts. No new server function, rule, role or stored record | `yourSchool.test.mjs` ("it ships off: no tab, no address, and the build folds it out"); off, the build is byte for byte `main`'s (`diff -r` of two exact builds, in the slice's report) |
| `DISTRICT_ADMIN_SCREENS` | `src/platform/roles/districtAdminScreens.js` (the build defines `globalThis.__DISTRICT_ADMIN_SCREENS__` from it, `vite.config.js`; the screens the owner approved with W2 on 2026-12-18; `docs/plans/2026-12-29-new-district-setup.md`) | off | `true`: Administration opens for a district administrator (the sign-in's `districtAdmin` label, which nobody carries while `ROLE_SWITCHES.issueRoleClaims` is off) with two tabs, their district's Classes and Accounts. Every action stays the server's. No new server function, rule or index | `districtAdminScreens.test.mjs` (off as shipped; only the named files ask it); off, every built file has the content it had before; `tests/browser/districtAdminScreens.mjs` drives the real app with it off and on |
| `DISTRICT_SETUP_SCREENS` | `src/platform/roles/districtSetupScreens.js` (the build defines `globalThis.__DISTRICT_SETUP_SCREENS__` from it, `vite.config.js`, and refuses it without `DISTRICT_ADMIN_SCREENS`; `docs/plans/2026-12-29-new-district-setup.md`) | off | `true`: on those two tabs a district administrator is offered today's forms for adding a teacher, a class and a student of their own district, and a short list, "Set up your district", until each is there; Home sends an administrator with no class to Administration. The server refuses the three additions until its own change is live. No new server function, rule or index | `districtSetupScreens.test.mjs` (off as shipped; refused alone; the steps); off, every built file has the content it had before; `tests/browser/teacherWorkflow/districtSetupJourneys.mjs` sets up an empty made-up district with it on |
| `TEACHING_SETTINGS` | `functions/shared/teachingSettingsSwitch.mjs` (the build defines `globalThis.__TEACHING_SETTINGS__` from it, `vite.config.js`; `docs/handoffs/lanes/teacher-settings-step-1.md`) | off | `true`: a teacher chooses, for all their classes or for one, what a new lesson starts with (dates, sections, questions, versions, Tips, and Warm-Up and exit ticket minutes), and can see and undo each change. Create and Assign and Assignment Review fill in boxes nobody has touched. No lesson already made changes, and no grading rule. New: the callable `teachingSettings`, and the server-only records `classTeachingSettings` and `teacherTeachingSettings` | `teachingSettings.test.mjs` (it ships off, and every value starts at today's), `teachingSettingsStore.test.mjs` (off, the callable refuses before it reads a setting or a class); off, the build is byte for byte its base |
| `TEACHING_SETTINGS_AI` | `functions/shared/teachingSettingsSwitch.mjs` (the build defines `globalThis.__TEACHING_SETTINGS_AI__` from it, `vite.config.js`; `docs/handoffs/lanes/teacher-settings-step-6.md`) | off | `true`, with `TEACHING_SETTINGS`: a teacher types what they want to change, the built-in AI answers a list, and the page shows Now and New. Nothing is saved until the teacher presses the button; each change is in "What changed" and can be undone. It needs the Anthropic key and `platformSettings/aiProvider` set to it, and a district with AI help. New: the callable `proposeTeachingSettings`, the action `saveProposed`, and a day's count in `assignmentAiUsage` | `teachingSettingsAi.test.mjs` ("it ships off, for the server and the build"; both calls refuse); off, the build is byte for byte its base |
| `LESSON_RULES` | `functions/shared/teachingSettingsSwitch.mjs` (`docs/handoffs/lanes/teacher-settings-step-2.md`) | off | `true`: when a lesson is given to a class, the server writes that class's rules onto it, once (`assignments.lessonRules`, the trigger `writeLessonRules`). No rule can be chosen yet and nothing acts on one, so no grade, date or screen changes. A lesson without the field has today's rules, for good. Turn it on only after its `firestore.rules` part is live | `lessonRules.test.mjs` ("OFF as shipped": the trigger ends before it asks for the database; every grade equal with the field and without) |
| `LATE_POINTS` | `functions/shared/teachingSettingsSwitch.mjs` (the build defines `globalThis.__LATE_POINTS__` from it, `vite.config.js`; `docs/handoffs/lanes/teacher-settings-step-4.md`) | off | `true`, with `LESSON_RULES`: a teacher can take points off late answers in new lessons, with a lowest and a choice of school or calendar days. **It changes grades** on lessons given after it. Each late answer stores what it kept (`latePoints` on the question; time given afterwards gives it back), and students read the rule before the work and the points after it. Once an answer has been marked under it, it is not turned off again: the server goes on reading the stored points and a site built with it off would not | `latePoints.test.mjs` ("OFF as shipped"); off, the build is byte for byte its base but for the shared grading module (the slice's report) |
| `LATE_PASS_CHOICES` | `functions/shared/teachingSettingsSwitch.mjs` (the build defines `globalThis.__LATE_PASS_CHOICES__` from it, `vite.config.js`; `docs/handoffs/lanes/teacher-settings-step-5.md`) | off | `true`: a class chooses what a Late Pass does (reopen closed work, full credit on late work still open, or both), 24, 48 or 72 hours, and Classwork, Practice or both. Full credit also needs `LATE_POINTS`, and the two go on together, never `LATE_POINTS` alone. A class that chooses nothing keeps today's pass. **It changes grades**: a pass takes late points off the work it is used on. Not turned off again while a pass used under a choice is running. Never a Warm-Up, an exit ticket or a Test. |
| `OWN_CLASS_CHOICES` | `functions/shared/teachingSettingsSwitch.mjs` (the build defines `globalThis.__OWN_CLASS_CHOICES__` from it, `vite.config.js`; `docs/handoffs/lanes/own-class-choices.md`) | off | `true`: a class's pacing, weekly Path goal and skill choices are saved through the server, and only that class's teacher can change them. Its rules part goes live after it, never before. |
| `CLASS_RULES` | `functions/shared/teachingSettingsSwitch.mjs` (the build defines `globalThis.__CLASS_RULES__` from it, `vite.config.js`; `docs/handoffs/lanes/teacher-settings-step-3.md`) | off | `true`, with `LESSON_RULES`: a class chooses whether Recovery is offered and the most it can earn, unlimited tries on Classwork and Practice, the weekly Path mix (how well is at most half), and what a new Test's retest starts with. **It changes grades** on lessons given, weeks begun and Tests made after it. The 100 after an excused absence stays. Not turned off again while lessons given under a choice are open | `classRules.test.mjs` ("off, as shipped") |
| `HONORS_AI_BUILDER_ON` | `src/services/assignmentAiService.js`, with the server's own setting `platformSettings/honorsAiBuilder` (`functions/lib/honorsAiBuilder.js`; the owner's AI-12, 2026-12-22) | off | offer "Build Honors Depth with MathMaster AI" in Pre-Flight and let `authorHonorsAssignmentWithGemini` send a lesson to Google's AI. **Off is the change here:** before this switch the button was offered, so a teacher sees words where it was (`docs/plans/switch-ledger/notes/honors-builder-off.md`) | `honorsAiBuilderOff.test.mjs` ("the Honors builder ships off", "a setting that cannot be read is off", "Pre-Flight offers no Honors build button") |
| `BROWSER_CARRIES_DISTRICT` | `src/platform/district/browserCarriesDistrict.js` (the build defines `globalThis.__BROWSER_CARRIES_DISTRICT__` from it, `vite.config.js`) | on (R3: cut on the lead's order "Cut R2, R3 and R4", 2026-12-19; cutting is not a yes to merge or release; stacked on R2) | add `district`, from the signed-in person's own token claim, to the browser's 22 creates and whole saves of the 17 collections (design section 3), and make the async ones wait for the token first | `browserCarriesDistrict.test.mjs` ("the switch is on as shipped (R3)", "off, each site writes exactly today's record"); `browserCarriesDistrictRules.test.mjs`; off, the first load is the same files at the same raw sizes as without the switch (slice N, measured with `npm run budget:exact`) |
| `QUERIES_ASK_BY_DISTRICT` | `src/platform/district/browserCarriesDistrict.js` (the build defines `globalThis.__QUERIES_ASK_BY_DISTRICT__` from it, `vite.config.js`) | on (R4: cut on the lead's order "Cut R2, R3 and R4", 2026-12-19; cutting is not a yes to merge or release; stacked on R3) | add `where('district', '==', …)`, from the signed-in person's own token claim, to the browser's seven role-wide lists (`districtListQueries.mjs` rows 1-5, 7 and 8), and make session hydration wait for the token first | `queriesAskByDistrict.test.mjs` (platform: "the switch is on as shipped (R4)", each off branch is today's query; rules: off, today's query is refused under the draft rules, on, it lists only the caller's district); off, the first load is the same files at the same raw sizes as without the switch (slice N, measured with `npm run budget:exact`) |
| `SCREENS_FOLLOW_DISTRICT` | `src/platform/district/browserCarriesDistrict.js` (the build defines `globalThis.__SCREENS_FOLLOW_DISTRICT__` from it, `vite.config.js`) | off | start the teacher's screens of any other district on that district's own list of tools, told by the sign-in (`functions/lib/districtScreens.js`): menus, tabs, addresses and the reads behind them leave out the tools that are off; a teacher of the current district sees no change | `screensFollowDistrict.test.mjs`: off, a list left on the page changes nothing, and the sign-in's answer for the current district is deep-equal to today's; the built site compared with `main`'s, file for file |
| `COURSE_CALCULATOR_RULE` | `src/platform/policies/courseCalculatorSwitch.js` (the build defines `globalThis.__COURSE_CALCULATOR_RULE__` from it, `vite.config.js`) | on | a student in a Grade 6 or Grade 7 class gets no calculator on assignments, My Math Path, practice and course tests and STAAR mode, whatever a teacher, assignment, question or exam preset says, unless the student has a calculator accommodation (a computation item also needs `calculator-override-computation`); keyed to the class's course (no class: the legacy period course on record; none: no rule); browser only, no server function (the owner, 2026-12-17: "ships switched on"; surfaces changed and unchanged are listed in `docs/plans/switch-ledger/notes/challenge-solver-faults-nocalc.md`) | `courseCalculatorRule.test.mjs` (both states of the switch, every surface, grades 6, 7, 8 and no course, with and without an accommodation); off, the rule's step does not run, but the context and the `course` argument stay, so the build is not byte for byte today's (first load measured with `npm run check:first-load`: +0.4 KB gzip) |
| `NEW_STUDENT_VIEW` | `src/platform/student/newStudentViewSwitch.js` (the build defines `globalThis.__NEW_STUDENT_VIEW__` from it, `vite.config.js`; the student view build, `docs/plans/2026-12-19-student-view-build-design-check.md`) | off | on a device opted in for the signed-in student (`?studentView=new`, a setting on the device; `?classic=1` clears it), never in a teacher's preview: draw today's student screens inside the new view's slot, with its chrome fetched as a later file (slice 1a: the chrome marks the page `<html data-student-view="new">`; slice 1b: it draws the rail or a phone's bottom bar and a top bar with the Up place, the breadcrumb and the save status; App hands it its routes in one folded statement, `src/App.jsx`; slice 1c: that top bar is the one pinned bar, with the open Warm-Up or exit ticket and its time, the points, full screen (only on a press, remembered in this device's `localStorage` under `mathmaster:studentView:fullScreen:<student id>`) and the account; a phone's bar ends in More; today's identity bar, navigation and Warm-Up banner are hidden by the frame's stylesheet only while its top bar is drawn, and are back in a secure exam or if the frame fails; slice 2b: the new view's Grades in the place of today's, mounted in `src/app/lazyScreens.js` as slice 3's screens are, one screen drawn and never both; a grade the teacher holds has no number on any of its screens, "Hide grade" covers every number on every tab and lasts the visit, kept in memory only; the Grades badge counts the ways to raise the grade open now; slice 2c: its Late Passes, a tab on a laptop and a section of Raise my grade on a phone, reads the student's own `latePassUses` and the class's `latePassClassPolicies` record when Grades opens, two reads My Rewards already makes, and spends a pass only through today's confirm step); **not to be turned on for any student before the later slices and the owner's decision**; a chrome that throws clears the device's opt-in, and that render error goes through `recordClientDiagnostic` (`src/platform/runtime/clientDiagnostics.js`) to the existing `reportClientCrashes` callable (`src/platform/runtime/crashReporter.js:47-50`), which counts it in `platformHealthDaily` and `platformHealthReporters` when crash reporting is on; a chrome that does not download keeps the opt-in and is recorded on the device only, never sent; slice 3: Assignments and an assignment's page are drawn by new screens, fetched as later files, wherever the chrome is drawn, and today's screens stand in when it is not; those two screens read the student's own Late Pass uses and the Late Pass policy, with the two reads My Rewards makes today (on Assignments when it opens, on a closed assignment's page only); slice 4: Home is drawn by a new screen the same way, with the period grade and the TEAMS projected average when the server allows it (the answer Home already asks for), and the student's own Late Pass uses, read once after Home has painted; slice 6: My Path, Recovery, the Test Cycle, Tests and My Rewards stay today's screens, inside one wrapping element that has a box and the new look only while the frame is drawn, with their own Back button pressed by the top bar's Up and an open question laid out by the question frame: the same reads, server calls and writes, counted; no new server function, no new Firestore collection | `newStudentViewFold.test.mjs` ("NEW_STUDENT_VIEW is off as shipped", the fold's one shape), `newStudentViewOptIn.test.mjs`, `studentFrameSlot.test.mjs`, `newStudentViewFrameRoutes.test.mjs`, `newStudentViewLiveAndFullScreen.test.mjs`, `newStudentViewGrades.test.mjs`, `newStudentViewPlaces.test.mjs`; off, the build is byte for byte `main`'s (`diff -r` of two exact builds, in each slice's report) |
| `PASTED_LIST_ROSTERING` | `src/platform/admin/pastedRosterSwitch.js` (pasted-list rostering, design `docs/plans/2026-12-17-pasted-list-rostering-design.md`) | off | draw "Paste a list…" in Sign-in Access's Create student account section, for whoever the single form is drawn for (today the root administrator only), opening a dialog loaded on demand that creates many students by calling the existing `createStudentAccount` once per row, one at a time; no new callable | `pastedRosterSwitch.test.mjs` ("the switch is off as shipped", "off: … no Paste a list button", "none of the new modules is in any first load") |
| `LATE_PASS_FINISH` | `functions/shared/latePass.mjs` (LP2, "I'm done with this Late Pass"; owner 2026-12-18, "Build finishLatePass") | off | let a student end their own open Late Pass window early: the callable `finishLatePass` ends it in one transaction (the use, the override, the shared copy, the history line) and queues the Google Classroom return; My Rewards draws "End my Late Pass" with the owner's confirm step | `latePassFinish.test.mjs` ("the switch is off as shipped", "off: the store refuses before it reads anything, and writes nothing", "off: the callable refuses every caller before anything is read"); off, My Rewards draws no button |
| `ANTHROPIC_KEY_BOUND` | `functions/lib/config.js`, with the server's own setting `platformSettings/aiProvider` (`functions/lib/aiProvider.js`; the owner's AI-13, 2026-12-22) | off | give the AI functions the `ANTHROPIC_API_KEY` secret, so that, once an operator also sets `provider: "anthropic"`, every teacher AI request goes to Anthropic instead of today's two providers (`docs/plans/switch-ledger/notes/provider-move.md`) | `anthropicProvider.test.mjs` ("as shipped nothing goes to Anthropic", which also checks that no function names the secret), `lessonDraftFunction.test.mjs` ("with no provider setting today's provider is asked"). Off, each request reads the setting once |
| `AUTHORING_CARDS` | `src/platform/contract/authoringCards.js` (the owner's AI-1 to AI-14, 2026-12-22) | off | add "How to write each action" to the AI's instructions: one card and one example for each action, and only the actions that suit the course (`docs/plans/switch-ledger/notes/authoring-cards.md`, which names the marking faults mended before it) | `authoringCards.test.mjs` ("with the switch off, the instructions have no cards", "with the switch on, only the cards and the list of names are different") |
| `CALCULATOR_TECHNIQUES` | `functions/shared/learningDesignSwitches.mjs` (calculator technique trainings, design `docs/plans/2026-12-17-staar-calculator-technique-trainings.md`; the build defines `globalThis.__CALCULATOR_TECHNIQUES__` from it, `vite.config.js`) | off | register the `calculatorTechnique` tool (G1, solve by graphing each side, graded by stages from the calculator's state and named actions), keep G9's evidence (test the answer choices: a count of choices tried) beside `calculatorUsed` in an attempt, and answer `listClassTechniqueStages` | `calculatorTechniqueSwitch.test.mjs` (the build's value is the constant; registered nowhere; a technique item cannot be validated, and ingestion holds one for the teacher), `calculatorTechniqueGraderOff.test.mjs`, `calculatorTechniqueAnswerChoicesOff.test.mjs` (the stored attempt byte for byte as before), `calculatorTechniqueClassStages.test.mjs` (the function refuses before it reads); the build's every file is `main`'s (`slice-patches/README.md` on `claude/lane-calculator-techniques`) |
| `MOVING_EXPLANATIONS` | `functions/shared/learningDesignSwitches.mjs` (moving explanations, design `docs/plans/2026-12-22-moving-mini-explanations-design.md`; the build defines `globalThis.__MOVING_EXPLANATIONS__` from it, `vite.config.js`) | off | act an example's step out in the example player: the terms of an equation move, and what a step adds to a graph arrives one part at a time, on Next, with a Play button; drawn from the replay's own data, no video, no sound, still under reduced motion | `movingExplanationsOff.test.mjs` ("the switch is off as shipped", "off, a replay carries nothing to move", "off, the player draws the still lines") |
| `CLASSWORK_NOTES` | `functions/shared/learningDesignSwitches.mjs` (Classwork notes, design `docs/plans/2026-12-22-guided-notes-design.md`; the build defines `globalThis.__CLASSWORK_NOTES__` from it, `vite.config.js`) | off | let a teacher tick, in Pre-Flight, fill-in-the-word note cards for one assignment (`classworkNotes: { on, cards }`): an optional opening before the first Classwork question, never locked, never graded, no mastery, and the same cards behind the Notes button in Classwork and Practice, never on a DOL, quiz or test; what a student fills in is kept in their existing `studentWorkspaceDrafts`, no new collection, callable or rule | `classworkNotes.test.mjs` (the switch is off as shipped; off, nothing is offered, saved or drawn, whatever an assignment says) |
| `NOTES_WATCH_IT` | `functions/shared/learningDesignSwitches.mjs` ("Watch it" on a note card, design `docs/plans/2026-12-22-guided-notes-design.md` section 3; the build defines `globalThis.__NOTES_WATCH_IT__`, true only when `CLASSWORK_NOTES` and `MOVING_EXPLANATIONS` are on too, `vite.config.js`) | off | let a teacher pick, in Pre-Flight, a question of the lesson whose moving example a note card plays (`classworkNotes.watch`: a question id for each card), and give the student a "Watch it" button that plays it in the card's place; nowhere hints are withheld; not graded or kept; opened from the Notes button on a question, it marks the next try as helped (`workedExampleUsed`), as an example the student asks for does | `notesWatchIt.test.mjs` ("off as shipped: the build is told no, nothing is stored, and no card or teacher is offered it") |
| `NOTES_PROGRESS` | `functions/shared/learningDesignSwitches.mjs` (the teacher sees who finished the notes, design `docs/plans/2026-12-22-guided-notes-design.md` section 6; the server asks `notesProgressOn`, and the build defines `globalThis.__NOTES_PROGRESS__`, true only when `CLASSWORK_NOTES` is on too, `vite.config.js`) | off | on an assignment's details page, tell the class's own teacher, for each student, whether the notes are not started, started or finished, how many blanks are filled and how many Show me gave, asked of one new callable (`getClassNotesProgress`) that reads the student's existing `studentWorkspaceDrafts` and answers with counts only; and tell the student on the cards "Your teacher can see when you finish and how often you use Show me."; no grade, no new collection or rule; the server is released before the website | `notesProgress.test.mjs` ("off as shipped"), `districtWrappedGrading.test.mjs` ("getClassNotesProgress, as shipped (switch off)": every signed-in caller is refused) |
| `NOTES_EXAMPLES` | `functions/shared/learningDesignSwitches.mjs` (finish the example, design `docs/plans/2026-12-22-guided-notes-design.md` section 3; the build defines `globalThis.__NOTES_EXAMPLES__`, true only when `CLASSWORK_NOTES` is on too, `vite.config.js`; the server reads the two constants) | off | let a teacher type an equation in Pre-Flight, have its steps worked out, and tick what students fill in; show it as a note card; count its blanks in who finished the notes |
| `PLANE_SPACE` | `functions/shared/learningDesignSwitches.mjs` (Plane Space, "Build it" and "Turn the planes", `docs/plans/2026-12-22-tools-reimagined.md` concept 1, the owner's yes of 22 December 2026; the build defines `globalThis.__PLANE_SPACE__` from it, `vite.config.js`) | off | register the `planeSpace` tool for Algebra II (the student builds three planes, or turns a system's planes by row moves; the server works out how the planes meet, or replays the moves, in exact whole-number arithmetic; no stored answer) | `planeSpaceSwitch.test.mjs` (the build's value is the constant; registered nowhere; a Plane Space item cannot be validated, and ingestion holds one as `plane-space-off`; nothing an off build must drop runs at import); off, the built app is byte for byte the build without the tool (783 files, `diff -r` of two fixed-stamp builds, `docs/plans/switch-ledger/notes/build-plane-space.md`) |
| `PLANE_SPACE_FIT_FOR_GRADED_CHECKS` | `functions/shared/toolMath/planeSpace/planeSpaceMath.mjs` (the owner's Q226: Plane Space stays out of exit tickets and every other graded check with one try until its words for a screen reader have been judged fit for that; read by Pre-Flight, `src/platform/preflight/planeSpacePreflight.js`, and only when `PLANE_SPACE` is on) | off | let Pre-Flight pass a Plane Space item in a section with one try (an exit ticket, a quiz, a test, a warm-up or exit ticket that Section Recovery can bring back); the tool's declared `supportsAssessmentMode` is held equal to it | `planeSpaceTeacherSide.test.mjs` (off, Pre-Flight refuses the item in every one-try role, in every variant and under an unknown role word; the declared capability equals the constant; Pre-Flight does not import the capability file). With `PLANE_SPACE` off nothing reads it: `planeSpaceTeacherSideOff.test.mjs`, and the built app is main's file for file |
| `PATH_DATA_DISPLAYS` | `functions/shared/dataDisplaySwitch.mjs` (the build defines `globalThis.__PATH_DATA_DISPLAYS__` from it, `vite.config.js`) | off | a My Math Path question may carry a drawn dot plot, box plot, histogram, bar graph or stem-and-leaf plot, once the server has checked its numbers; off, the server refuses such a question and no bank holds one | `pathDataDisplays.test.mjs` |
| `PACING_BY_DISTRICT` | `functions/shared/pacingCalendars.mjs` (the build defines `globalThis.__PACING_CALENDARS__` from it, `vite.config.js`; the owner's Q684 and Q324) | off | a district is paced by its own teaching calendars or by none; off, every class is timed by the calendars the program ships, by course alone | `pacingCalendarByDistrict.test.mjs` |
| `PLACE_A_POINT` | `functions/shared/placePointSwitch.mjs` (the build defines `globalThis.__PLACE_A_POINT__` from it, `vite.config.js`) | off | Number Line and Intervals takes a mode in which the student places named points on the line, and the server grades each one; off, the mode is refused and no bank question uses it | `placePointSwitchedOff.test.mjs`, `placePointOnTheLine.test.mjs` |
| `LIVE_CHALLENGE_CAREFUL_CLOCK` | `functions/shared/liveChallengeSwitches.mjs` (the clock repair, LC-2 and LC-19 of `docs/plans/2026-12-22-live-challenge-game-design.md`; the build defines `globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__` from it, `vite.config.js`) | off | run each Standard Challenge and Solver Race round for twice the seconds a careful student needs for its question (worked out by the platform; at least 20, and at least 90 for a DOK 3 question), draw DOK 3 questions in a timed game at any setting, give a dry run each round's own seconds, offer 45, 60 and 90 as "Time per round", and say on the screens and in the authoring words that the time is fitted to the question | `liveChallengeCarefulClock.test.mjs` ("off: every playable question in the banks opens with main's clock, at every setting", "off: main's questions are drawn and main's are left out") |
| `LIVE_CHALLENGE_FAIR_GUESSING` | `functions/shared/liveChallengeSwitches.mjs` (the guessing repair, LC-4 and LC-19 of `docs/plans/2026-12-22-live-challenge-game-design.md`; the build defines `globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__` from it, `vite.config.js`) | off | make each new rush or Graph the Line room with two tries an item (one for an answer button), the second worth half, the answer shown after the last, a wait of the item's careful time (at most 10 seconds) after a wrong press, and nothing ever taken off a score; make no answer button right more than one time in four in a systems game; build "name it" instead of choosing it in a Sprint or a Rush; and say so in the setups. A room keeps the rule it was made with | `liveChallengeFairGuessing.test.mjs` ("off, as shipped: no room is stamped, whatever a request claims, and a room stamped while it was on is still marked by its rule", "a room made before the switch keeps its old rules while the switch is on: eight taps, full points after a miss, the same 1/20") |
| `LIVE_CHALLENGE_PACE` | `functions/shared/liveChallengeSwitches.mjs` (a pace in place of seconds, LC-2 and LC-19 of `docs/plans/2026-12-22-live-challenge-game-design.md`; the build defines `globalThis.__LIVE_CHALLENGE_PACE__` from it, `vite.config.js`; it does nothing unless `LIVE_CHALLENGE_CAREFUL_CLOCK` is on too) | off | let a teacher pick Quick, Regular, More time or No clock for a Standard Challenge or Solver Race in place of "Time per round" and "Race clock", store that pace on each new room and dry run and time its rounds by it (1.5, 2 or 3 times the careful seconds), start the "Round closing threshold" at Off, and name the pace in place of seconds in the lobby, on Play again and on a Solver Race's last-time card. A room keeps the pace it was made with | `liveChallengePace.test.mjs` ("off as shipped; it needs the careful clock; the build reads both", "off, a class's last game reads as main has it"); `liveChallengeSwitchedOffScreens.test.mjs` ("__LIVE_CHALLENGE_PACE__: off, no screen says or does anything of it; on, each does") |
| `RECORD_RIGHT_BY_DOK` | `functions/shared/learningDesignSwitches.mjs` (page `docs/handoffs/lanes/mastered-needs-right.md`; the build defines `globalThis.__RECORD_RIGHT_BY_DOK__` from it, `vite.config.js`) | off | store, on each skill's mastery record, how many questions were answered right at each DOK level; no level, number or screen changes | `masteredNeedsHarderRight.test.mjs` (off: 30,003 scored answers and every screen read from them are byte for byte `main`'s; on alone: every screen is the same) |
| `MASTERED_NEEDS_HARDER_RIGHT` | `functions/shared/learningDesignSwitches.mjs` (page `docs/handoffs/lanes/mastered-needs-right.md`; the build defines `globalThis.__MASTERED_NEEDS_HARDER_RIGHT__` from it, `vite.config.js`) | off | make Mastered need a DOK-3 question answered right, not only answered, and say so on the student's checklist; nothing unless `RECORD_RIGHT_BY_DOK` is on too; a skill Mastered by the evidence keeps it until it slips; the assignment average then shows Secure at most, so a skill Mastered by the average alone shows Secure at once | `assignmentAverageSecureAtMost.test.mjs` (off: every reader of the two records is byte for byte `main`'s over 600 students), `masteredNeedsHarderRight.test.mjs` (the same off proof; alone it does nothing), `tests/integration/masteredNeedsHarderRight.test.mjs` (as shipped, through the real trigger) |
| `HELD_RESULTS_WAIT` | `functions/shared/learningDesignSwitches.mjs` (held Quiz and Test results and the skill record; the owner's Q482, 24 December 2026; the build defines `globalThis.__HELD_RESULTS_WAIT__` from it, `vite.config.js`) | off | the evidence record of an answer to a Quiz or Test question whose results the teacher still holds waits in `grades/{id}/heldEvidenceEvents`, and moves to `evidenceEvents` when it is no longer held (`functions/lib/heldResults.js`); the student's teacher sees waiting records where they see counted ones, the student does not; records already written stay as they are | `heldResults.test.mjs` ("the switch is off as shipped, for the server and the build", "only a teacher's page asks for waiting records, and only with the switch on"), and against Firestore `tests/integration/heldResults.test.mjs` ("switch off, as shipped") |
| `GRAB_THE_GRAPH` | `src/tools/transformations/grabTheGraphSwitch.js` (the build defines `globalThis.__GRAB_THE_GRAPH__` from it, `vite.config.js`; the owner's yes to Q211, 2026-12-22) | off | in the Transformations Lab's "match" of an absolute value graph whose target is on the grid (A2.6C), let a student drag the vertex and an arm, by mouse or arrow keys, with the equation rewriting itself; the a, h and k boxes stay as the equal way in, and what is sent and graded does not change | `grabTheGraphFold.test.mjs` (the shape of the fold); the build is byte for byte `main`'s (`diff -r` of two exact builds, `slice-patches/README.md` on `claude/lane-build-grab-the-graph`) |
| `SEAL_TEACHER_TOKENS` | `functions/lib/classroom.js` | off | seal teachers' Google tokens at rest | `teacherTokenSealing.test.mjs`: off, writes byte for byte as before and no key is asked for |
| `FOLD_LOOK_ALIKE_CHARACTERS` | `functions/shared/answerEquivalence.mjs` | off | fold look-alike characters before grading (math-alphanumeric letters U+1D400–1D7FF and ℎ, full-width U+FF01–FF5E, ÷ and `\div` to /, primes and curly quotes, `\mathit`/`\mathsf`/`\mathcal` unwrapped), so a pasted 𝑥 or ｘ is marked as x; the browser instant check and the server flip together in one release (classroom faults CF4) | `lookAlikeFold.test.mjs` ("shipped off"): off, every verdict is today's; the sweep: no checked-in answer key changes verdict with it on |
| `YEAR_AVERAGE_ROUNDED` | `functions/shared/teamsLongGame.mjs` | off | (on `main` too, unchanged) | the same value as `main` |
| `FAMILY_MESSAGE_CREATOR_READY` | `src/platform/teacher/nextView/familiesModel.js` | off | (on `main` too, unchanged) | the same value as `main` |
| `MY_TEAMS_GRADES_WIRED` | `src/services/myTeamsGradesService.js` | on | (on `main` too, unchanged) | the same value as `main` |
| `LESSON_LINK_CHECK` | `src/platform/preflight/lessonLinksPreflight.js` (the built-in AI audit of 2026-12-22, risk 4) | off | in Pre-Flight, list every web address that came with a lesson, and hold a new lesson until the teacher keeps or removes each one (`docs/plans/switch-ledger/notes/lesson-links.md`) | `lessonLinksPreflight.test.mjs` ("the switch is off as shipped"); off, no lesson is read for addresses and no panel is drawn |
| `DISTRICT_FEATURES.gradebookSync` | `functions/shared/districtFeatures.mjs` (today's district: `districtProfileData.mjs`) | on | (a district feature: off for a district without it) | on for today's district, so every gate passes: `districtFeatureGate.test.mjs` |
| `DISTRICT_FEATURES.studentGradebookView` | same | on | same | `districtFeatureGate.test.mjs`, `myTeamsGradesClient.test.mjs` |
| `DISTRICT_FEATURES.attendanceMirror` | same | on | same | `districtFeatureGate.test.mjs` |
| `DISTRICT_FEATURES.failureNotices` | same | on | same | `districtFeatureGate.test.mjs` |
| `DISTRICT_FEATURES.familyMessaging` | same | on | same | `districtFeatureGate.test.mjs`, `familyOutreachServer.test.mjs` |
| `DISTRICT_FEATURES.disciplineTracker` | same | on | same | `districtFeatureGate.test.mjs`, `disciplineTracker.test.mjs` |
| `DISTRICT_FEATURES.lmsSync` | same | on | same | `districtLmsGate.test.mjs` |
| `DISTRICT_FEATURES.aiAssist` | same | on | same | `districtLaterScreens.test.mjs`, `districtFeatureGate.test.mjs` |
| `DISTRICT_FEATURES.recommendations` | same (no district profile sets it) | off | the secure Test item analysis (recommendations from student data, the first slice: `docs/plans/2026-12-17-recommendations-from-student-data.md` 8.1 item 7 and section 10): the callable `getTestItemAnalysis` answers a released Test's counts by item and by TEKS to the teacher of record of the classes that sat it, and the Test's controls draw an "item analysis" button for each released stage; no write, no AI, no new capture | `testItemAnalysisCallable.test.mjs` ("as shipped (recommendations off), every caller is refused before the database is read"), `districtFeatureGate.test.mjs`, `districtProfile.test.mjs` (pinned off); off, the Test listing answers exactly as before and no button is drawn (`testItemAnalysisScreen.test.mjs`) |
| `SERVER_ONLY_FEATURES.aiLessonImport` | `functions/shared/districtServerFeatures.mjs` (a switch only the server reads: nothing in `src/` imports it, so the browser's first load is unchanged) | off for every district, today's included | on only where the owner turns it on in that district's record | Create from my lesson (patch A): off, `startLessonImport` refuses before it reads anything, `discardLessonImport` finds nothing, the daily purge reads an empty collection and writes nothing. `districtFeatureGate.test.mjs` (tx-desoto is off), `lessonImportFunctions.test.mjs` |
| `DISTRICT_FEATURES.studentGoals` | same (no district profile sets it) | off | student goal setting and tracking (`docs/plans/2026-12-20-student-goal-setting-design.md` on `claude/lane-goal-setting-design`; the owner's Q48: built switched off, one audited slice at a time): a student picks one skill, a plan and a weekly look-back; the teacher sees the class's goals; nothing reaches a grade. It guards `suggestMyGoals`, `setMyGoal`, `getMyGoal` (S1) and the teacher's `getGoalEvidenceReport` (E1), and draws the student's My goal panel on My Math Path's My Progress (E2): the build reads it as `globalThis.__STUDENT_GOALS__` (`vite.config.js`), so off, the panel is in no built file and every built file is byte for byte what it was. The same constant holds the teacher's goal evidence page, reached from the Standards dashboard by a class's own teacher (E3). The setting `studentGoalOwnWords` (off) follows it, the later-loaded screens `student.goals` and `teacher.goals` follow it (two existing tests require a switch in that copy to be asked by a listed screen), and the three collections it will use are refused to every browser | `districtProfile.test.mjs` (pinned off; the setting off and needing it), `districtLaterScreens.test.mjs` (both screens off), `districtFeatureGate.test.mjs` (its list), `studentGoalPanelFold.test.mjs` (the build constant equal to the profile; both screens built both ways), `studentGoalPanelFirstLoad.test.mjs` (no first-load file changes with it on), `studentGoalsRulesBlocks.test.mjs` and `tests/rules/studentGoalsRules.test.mjs` (every browser refused, both rules files) |
| `GOAL_WRITES_UNLOCKED` | `functions/shared/studentGoals.mjs` (the goal-setting build: S1 shipped it off, S1b turned it on) | on | let `setMyGoal` write a goal once the district checks pass. It was off until account merges and the pre-production reset handled the three goal collections; S1b made them (a merge ends the retired account's running goals as switched and deletes its typed words in its own transaction; the reset lists all three) and turned it on. Every goal function is still behind `DISTRICT_FEATURES.studentGoals`, off for every district, so on changes nothing a district can reach | `studentGoalsMergeReset.test.mjs` ("goals may be set only once merges and resets handle the three goal collections, and must be then"), `studentGoalsCallables.test.mjs` ("setMyGoal goes past the write lock …": off, refused before anything is read) |
| `LIVE_CHALLENGE_HOST_EFFECTS` | `src/platform/liveChallenge/liveChallengeAudio.js` (the owner, 22 December 2026, Q157: music and the announcer from the teacher's computer, effects from students') | off | have the teacher's Live Challenge screen and projector play the sound effects and every announcer line again (its repeating "tie" sound would need fixing first) | off is the change asked for, not today's behaviour: music and two announcer lines only (`liveChallengeSoundScreens.test.mjs`) |
| `SCHEDULED_RUN_SWITCHES.recordScheduledRuns` | `functions/lib/scheduledRunRecord.js` | off | nothing while off: every scheduled job runs as before, and no record is read or written (`tests/platform/scheduledRunRecord.test.mjs`) |
| `MAINTENANCE_SWITCHES.holdWhileClosed` | `functions/lib/maintenance.js` (closing MathMaster for maintenance, `docs/plans/2026-12-28-maintenance-mode.md`; the owner's Q661 to Q669, 28 December 2026) | off | read the record `platformFlags/maintenance`, and while it says closed: refuse requests with `unavailable`, except the ones that stay open and the people let in, let scheduled jobs wait, and give Google's return a page; in the last 15 minutes before it, start no new Test or Live Challenge, let no paused Test go on, and add no time that runs a Test into the closing | `maintenanceHold.test.mjs` ("AS SHIPPED the hold is off: nothing is read and nobody is refused, whatever the flag says"). The callable `maintenanceStatus` is deployed either way; off, it reads nothing and answers that MathMaster is open |
| `SHOW_MAINTENANCE` | `src/platform/maintenance/maintenanceSwitch.js` (the build defines `globalThis.__SHOW_MAINTENANCE__` from it, `vite.config.js`; the same page). Turned on after `holdWhileClosed` | off | a signed-in person sees a notice before a closing, and a closed screen over their work during it; about +41 bytes on student home and teacher home, and at most +4 on sign-in | `maintenanceWatch.test.mjs` ("it is off as shipped, and the build leaves it out"); off, the built files are the ones without it but for the time of the build. On: `tests/browser/maintenanceNotice.mjs` |

## Outside functions/ and src/

| File | Change | Box | Evidence |
| --- | --- | --- | --- |
| `firestore.rules` (8 hunks) | `callerDistrict()` and `districtKeyIsCallers()`: six rules for records a browser writes whole list `district` among their keys, allowed only when it equals the caller's own `district` claim | (b) | No sign-in carries a `district` claim while `issueDistrictClaim` is off, so the field cannot be written at all, as on `main`. With R2 (`issueDistrictClaim` on) a signed-in browser carries its claim and may write `district` on those six records, only as its own: `tests/rules/districtStampRules.test.mjs`, `districtIsolationMatrixFlagOff.test.mjs` |
| `firestore.rules` | `districts/<built-in function id>` with `settings` and `status` beneath: no browser reads or writes | (c) | A new collection, closed: `tests/rules/districtRecordRules.test.mjs` |
| `firestore.rules` | `outsideIds/{key}`: no browser reads or writes (round 28) | (c) | A new collection, closed: `tests/rules/outsideIdsRules.test.mjs` |
| `firestore.rules` | `schools/{schoolId}`: no browser reads or writes (round 30) | (c) | A new collection, closed: `tests/rules/schoolsRules.test.mjs` |
| `vite.config.js` | one `define` entry, `globalThis.__NEW_STUDENT_VIEW__` from `NEW_STUDENT_VIEW`, and its import (the student view build, slice 1a) | (b) | Off, the build is byte for byte `main`'s (`diff -r` of two exact builds); `newStudentViewFold.test.mjs` |
| `vite.config.js` | one `define` entry, `globalThis.__PATH_DATA_DISPLAYS__` from `PATH_DATA_DISPLAYS`, and its import | (b) | Off, the build is byte for byte the one without it (two exact builds); `pathDataDisplays.test.mjs` |
| `vite.config.js` | one `define` entry, `globalThis.__PACING_CALENDARS__` from `PACING_BY_DISTRICT` and its list, and their import | (b) | Off, the constant is `false` and the sign-in's statement and the Pacing screen's sentence fold away; `pacingCalendarByDistrict.test.mjs` |
| `vite.config.js` | one `define` entry, `globalThis.__PLACE_A_POINT__` from `PLACE_A_POINT`, and its import | (b) | Off, the build is byte for byte the one without it (two exact builds); `placePointSwitchedOff.test.mjs` |
| `vite.config.js` | one `define` entry, `globalThis.__SHOW_MAINTENANCE__` from `SHOW_MAINTENANCE`, and its import | (b) | Off, the built files are the ones without it but for the time of the build: `maintenanceWatch.test.mjs` |
| `vite.config.js` | one `define` entry, `globalThis.__GRAB_THE_GRAPH__` from `GRAB_THE_GRAPH`, and its import (Grab the Graph) | (b) | Off, the build is byte for byte `main`'s (`diff -r` of two exact builds); `grabTheGraphFold.test.mjs` |
| `firestore.indexes.json`, `storage.rules`, `firebase.json` | none | | |
| `package.json` | scripts only (the district emulator suites, the outside-ids, two-district jobs, schools and teacher-tokens emulator suites, `budget:exact`, `ledger:switches`); no dependency added or changed | (c) | `integrationSuiteCoverage.test.mjs` |
| `functions/package-lock.json`, `functions-path-admin/package-lock.json` | the server dependency patches, lock files only | (a) 34 | `docs/security/dependency-advisories-2026-12-10.md` |
| root `package-lock.json` | none | | |
| `.github/workflows/full-platform-suite.yml` | the "Switch ledger" job (round 31: `npm run ledger:switches` on every pull request, full history, its own job); fourteen district emulator suites added as steps (the outside-ids suite in round 28, the two-district jobs suite in round 29, the schools and teacher-tokens suites in round 30) | (c) | `integrationSuiteCoverage.test.mjs`, `ciWorkflow.test.mjs` |
| `.github/workflows/dependency-advisories-nightly.yml` (new), `nightly-failure-issue.yml` (one line) | the nightly dependency check | (c) | `dependencyAdvisories.test.mjs`, `nightlyFailureIssueWorkflow.test.mjs` |
| `.github/workflows/accessibility-certification.yml`, `theme-certification.yml` | the new teacher view's screens and a target-size check added to the certifications | (c) | `accessibilityCertificationContract.test.mjs`, `ciWorkflow.test.mjs` |

## What a deploy of this branch changes besides code

Written for pull request #777, which is on `main` since 2026-12-12; round 31 changes no deployed configuration (the functions manifest is identical for both codebases, and no rules, indexes, hosting or storage file changed).

With every switch off. Checked at `1dba7b5e`, and again at round 28 (`68d3037c`: functions manifest identical for both codebases; only `firestore.rules` among deployed config changed, one closed block) and round 29 (`28432ee1`: functions manifest identical for both codebases; no deployed config changed) and round 30 (`1f376beb`: functions manifest identical for both codebases, `oauthCallback` included; `firestore.rules` gains the closed `schools` block; nothing else deployed changed) and round 31 (`611914da`: functions manifest identical for both codebases; no deployed config changed) with the release planner in plan-only mode (`node scripts/release-firebase.mjs --since origin/main`, which deploys nothing), the functions manifest (`node scripts/functions-manifest.mjs --compare origin/main`, and again with `--dir functions-path-admin`: "Every function's definition is identical" for both) and `git diff` of every file `firebase.json` deploys. The release itself is the lead's to time (decision 45), and nothing here approves it.

| What | Changes? | Evidence | By hand on merge day? |
| --- | --- | --- | --- |
| **Firestore security rules** (`firestore.rules`) | **Yes.** Six records a browser writes may carry a `district` key only when it equals the caller's `district` claim. No sign-in has one while `issueDistrictClaim` is off, so the key cannot be written, as on `main`; with R2 it can, only as the caller's own. The new `districts`, `outsideIds` and `schools` collections are closed to every browser. | `tests/rules/districtStampRules.test.mjs`, `districtIsolationMatrixFlagOff.test.mjs`, `districtRecordRules.test.mjs`, `outsideIdsRules.test.mjs`, `schoolsRules.test.mjs`; the section "Outside functions/ and src/" | **No.** The release deploys the rules (`firestore:rules`) after the functions and just before Hosting, as its plan orders them. Since the rules promotion (`docs/plans/2026-12-19-rules-promotion.md`) the two-district rules are `firestore.rules` itself, so this step deploys them; with `platformFlags/districtTenancy` absent or off they decide every request as before (the isolation tables). |
| **Firestore indexes** (`firestore.indexes.json`) | No. The two new queries need no composite index: `districts` where `status` == `active` (in `districtRecords.js`, which nothing loads), and `pathQuestionBank` where `alignmentKeys` array-contains, the same shape as the query at `mathPathFunctions.js:547` on `main`. | `git diff`; `fieldOverrides` exempts neither field | No |
| **Storage rules** | No. `firebase.json` deploys none. | `firebase.json` | No |
| **Realtime Database rules** (`database.rules.json`) | No | `git diff` | No |
| **Hosting headers, redirects and rewrites** (`firebase.json`, `vercel.json`) | No | `git diff` | No |
| **Hosting content** | Yes: the new web app build, with the items in "What a person in today's district can see change" | first-load budget within its ceiling | **No.** The release's last step, `npm run deploy:hosting` |
| **Scheduled jobs: schedule, time zone, retry** | No | functions manifest identical | No |
| **What a scheduled job does** | **Yes, one.** The weekly Path to Google Classroom sync starts working (decision 38). Classes whose teacher has automatic publishing on start receiving Classroom grades the Monday after the release. | `weeklyPathClassroomSyncRuns.test.mjs`; `docs/commercial/owner-decisions.md`, "Still with you", item 11 | **Yes, before the release:** the owner's item 11, look up which teachers have automatic publishing on. |
| **Function runtime options** (region, memory, timeout, concurrency, instances, labels, invoker) | No, in either codebase. No function is added or removed, so no browser-access grant is new. | functions manifest identical, both codebases | No. **Plan the time:** the planner's import graph cannot narrow this diff, so the release redeploys all 267 default-codebase functions (36 paced groups, about 81 minutes unthrottled), then `path-admin`. |
| **Secrets a function declares** | No. Each function's `secrets` are the same as on `main`, and no new `process.env` read was added. The token-sealing key is not created: `SEAL_TEACHER_TOKENS` is off. | functions manifest (it compares secrets); `teacherTokenSealing.test.mjs` | No. Create no new secret. |
| **Server packages** | Lock files only (decision 34). The deploy installs from the lock files. | `docs/security/dependency-advisories-2026-12-10.md` | No |
| **Data in production** | Nothing to copy, backfill or mark with every switch off. | the switch table above | **No.** Run none of the district scripts (`backfill-district`, `backfill-district-claims`, `mark-district-ended`, `copy-district-settings`): each is its own later go-ahead. |
| **Switch states** | Every switch is held in code. None is stored in production. | "The switches" above | No |
| **GitHub workflows** | New CI steps, and the nightly dependency check, which opens an issue when the count rises above its record (root: critical 1, high 5). They take effect on merge. Neither deploys anything. | `dependencyAdvisories.test.mjs`, `ciWorkflow.test.mjs` | No |

## How the hunks were counted

- **Files:** every file under `functions/` and `src/` that differs from `origin/main`: 147 (118 changed, 29 new, none deleted) at `6abb336d`; 152 at round 28 and at round 29; 157 at round 30; 163 at round 31.
- **Wiring taken out first:** each file's `main` and head texts were passed through `withoutDistrictWiring` (`tests/platform/helpers/functionsBackendSource.mjs`), which takes out the district stamp call and the request wrapper character for character. That every write goes through the stamp and every function through the wrapper is held on the files as written (`districtStamping.test.mjs`, `districtRequestCoverage.test.mjs`); with the switches off the stamp returns its record and the wrapper changes nothing.
- **Hunks:** `git diff --no-index -U0` of the two stripped texts, one hunk per `@@`; a new file is one hunk. 612 at `6abb336d`, 628 at round 28 and at round 29, 645 at round 30, 688 at round 31.
- **Since 2026-12-12** the base is `main` with #777 in it, so the command counts only what is beyond it (round 31: 67 hunks in 19 files). The 644 recorded hunks that #777 took to `main` left the live record; they are kept, as classified at round 30, in `docs/plans/switch-ledger/on-main/pr777.json`.
- **Since #778 (2026-12-12)** the base is `main` at `7a5d4732a`, which holds everything this branch had: the command counts 0 hunks. The 213 recorded hunks #778 took to `main` are kept in `docs/plans/switch-ledger/on-main/pr778.json`.
- **Re-run in one command:** `npm run ledger:switches` (`scripts/switch-ledger.mjs`) does all of the above against the merge base with `origin/main`, looks each hunk up in its source file's record under `docs/plans/switch-ledger/` by what it says (so lines that only move keep their box), prints the counts, and fails on any hunk without a box or in (e), printing where each one is. `--write-pending` adds each hunk without a box to its source file's record (box `null`) for classifying; `--prune` with it drops the branch's own recorded hunks that are gone. The command also fails when one of the branch's own recorded hunks is gone. Only the branch's own entries count: an entry whose line is byte for byte in the same record file at the merge base belongs to the base (a pull request already on `main` whose records have not yet moved to `on-main/`), boxes nothing on the branch, is never "gone", and is listed to be moved. The command prints the branch's answer (the counts and the per-file table) and, in CI, writes it to the job's summary; no tracked file holds it (from 2026-12-15). `switchLedger.test.mjs` runs the command on made-up repositories, one case per rule. It does not read this branch's code, so CI runs the command itself: the "Switch ledger" job, on every pull request (from round 31) and on every push to `main` (from 2026-12-15). Every lane's gate runs it too.
- **Records, one per source file (from 2026-12-12):** `docs/plans/switch-ledger/<source file>.json`, a JSON array sorted by key, one entry per line, so lanes that box different files never touch the same file and lanes that box different hunks of one file touch different lines. Records of pull requests already on `main` are history under `docs/plans/switch-ledger/on-main/` and are never counted. Two lanes conflict only when they box hunks of the same source file on neighbouring lines of its record: keep both entries (`AGENTS.md`, "The switch ledger").
- **Classified** file by file, every hunk against the owner's decisions, the switches and the tests, with each cited test checked to exist (71 test files cited, all present). The row count per file was checked against the hunk count per file: every file matches.

## Per file

What is not yet on `main`, per file, is printed by `npm run ledger:switches` with the answer above (and in the CI job's summary).

## What #778 changed, per file (on main since 2026-12-12)

Pull request #778, as merged.

| File | Git | (a) | (b) | (c) | (d) | (e) |
| --- | --- | --- | --- | --- | --- | --- |
| `functions/accountsFunctions.js` | M |  |  |  | 15 |  |
| `functions/classroomFunctions.js` | M |  | 9 |  |  |  |
| `functions/classroomSectionEntry.js` | M |  | 8 |  |  |  |
| `functions/disciplineFunctions.js` | M |  | 2 |  |  |  |
| `functions/gradingFunctions.js` | M |  | 8 |  |  |  |
| `functions/index.js` | M |  |  | 1 |  |  |
| `functions/lib/admin.js` | M |  |  |  | 1 |  |
| `functions/lib/classroomPushQueue.js` | M |  | 3 |  | 14 |  |
| `functions/lib/disciplineFormBatch.js` | M |  | 8 |  |  |  |
| `functions/lib/districtGuard.js` | M |  | 8 |  |  |  |
| `functions/lib/districtRequest.js` | M |  |  | 2 |  |  |
| `functions/lib/jobWalkScope.js` | A |  | 1 |  |  |  |
| `functions/lib/liveSpotlight.js` | M |  | 1 |  |  |  |
| `functions/lib/pathActiveTime.js` | A |  | 1 |  |  |  |
| `functions/lib/pathRouting.js` | M |  |  |  | 1 |  |
| `functions/lib/studentKeptRecords.js` | A |  |  |  | 1 |  |
| `functions/lib/studentOwnWorkErasure.js` | A |  |  |  | 1 |  |
| `functions/lib/studentSharedRecordScrub.js` | A |  |  |  | 1 |  |
| `functions/lib/teamsSyncScheduledTargets.js` | M |  | 4 |  |  |  |
| `functions/lib/weeklyPathClassroom.js` | M |  |  |  | 2 |  |
| `functions/lib/weeklyPathFreezeInputs.js` | M |  |  |  | 3 |  |
| `functions/lib/weeklyPathHistory.js` | M | 1 |  |  | 4 |  |
| `functions/lib/weeklyPathSync.js` | M | 2 |  |  | 8 |  |
| `functions/liveChallengeFunctions.js` | M |  | 9 |  |  |  |
| `functions/mathPathFunctions.js` | M | 3 | 6 |  | 10 |  |
| `functions/platformFunctions.js` | M |  | 3 | 1 |  |  |
| `functions/shared/districtTenancy.mjs` | M |  | 2 |  |  |  |
| `functions/shared/liveChallengeClassPoints.mjs` | M |  | 2 |  |  |  |
| `functions/shared/pathActiveTime.mjs` | A |  | 1 |  |  |  |
| `functions/shared/rosterContract.mjs` | M |  |  | 2 |  |  |
| `functions/shared/teamsNotices.mjs` | M |  |  | 3 |  |  |
| `functions/shared/weeklyPathCompletion.mjs` | M |  | 3 |  |  |  |
| `functions/shared/weeklyPathGrade.mjs` | M | 1 |  |  |  |  |
| `functions/shared/weeklyPathHistory.mjs` | M | 5 |  |  | 8 |  |
| `functions/testCycleFunctions.js` | M |  | 6 |  |  |  |
| `src/GraphDisplay.jsx` | M | 3 |  |  |  |  |
| `src/TexasStandardsDashboard.jsx` | M | 15 |  |  |  |  |
| `src/components/student/MyMathPathProductionContainer.jsx` | M |  |  | 5 |  |  |
| `src/firebaseApp.js` | M |  |  | 1 |  |  |
| `src/platform/gradeTransfer/gradeTransferHistory.js` | M |  |  | 3 |  |  |
| `src/platform/mastery/progressPresentation.js` | M | 2 |  |  |  |  |
| `src/platform/mastery/serverMasteryRecord.js` | A | 1 |  |  |  |  |
| `src/platform/mastery/teacherServerMasteryReads.js` | A | 1 |  |  |  |  |
| `src/platform/path/pathStore.js` | M | 1 |  |  |  |  |
| `src/platform/path/usePathActiveSeconds.js` | A |  |  | 1 |  |  |
| `src/platform/path/weeklyPathGoal.js` | M | 1 |  |  | 2 |  |
| `src/services/pathSessionService.js` | M |  |  | 2 |  |  |

## What #777 changed, per file (on main since 2026-12-12)

| File | Git | (a) | (b) | (c) | (d) | (e) |
| --- | --- | --- | --- | --- | --- | --- |
| `functions/accountsFunctions.js` | M |  | 19 |  |  |  |
| `functions/authoringFunctions.js` | M | 6 | 3 | 2 |  |  |
| `functions/classroomFunctions.js` | M |  | 3 | 23 | 1 |  |
| `functions/classroomSectionEntry.js` | M |  |  | 4 |  |  |
| `functions/classroomSectionForceEntry.js` | M |  |  |  |  |  |
| `functions/disciplineFunctions.js` | M |  | 1 | 19 |  |  |
| `functions/entry.js` | M |  |  | 2 |  |  |
| `functions/functionsCommon.js` | M |  | 4 | 2 |  |  |
| `functions/gradingFunctions.js` | M |  | 11 | 36 |  |  |
| `functions/lib/assignmentKeyShadow.js` | M |  |  |  |  |  |
| `functions/lib/auth.js` | M |  |  |  |  |  |
| `functions/lib/classRewardStore.js` | M |  |  |  |  |  |
| `functions/lib/classroom.js` | M |  | 12 |  |  |  |
| `functions/lib/classroomPushQueue.js` | M |  |  |  |  |  |
| `functions/lib/classroomReconcileRuns.js` | M |  |  |  |  |  |
| `functions/lib/classroomStudentCheckpoints.js` | M |  |  |  |  |  |
| `functions/lib/disciplineFormBatch.js` | M |  | 4 | 14 |  |  |
| `functions/lib/districtClaims.js` | A |  | 1 |  |  |  |
| `functions/lib/districtGuard.js` | A |  | 1 |  |  |  |
| `functions/lib/districtHttpRequest.js` | A |  | 1 |  |  |  |
| `functions/lib/districtRecords.js` | A |  | 1 |  |  |  |
| `functions/lib/districtRequest.js` | A |  | 1 |  |  |  |
| `functions/lib/districtSignIn.js` | A |  | 1 |  |  |  |
| `functions/lib/districtStamp.js` | A |  | 1 |  |  |  |
| `functions/lib/familyMessageOutbox.js` | M |  | 5 |  |  |  |
| `functions/lib/familyOutreach.js` | M |  |  | 13 |  |  |
| `functions/lib/growthRewards.js` | M |  |  |  |  |  |
| `functions/lib/latePassFacts.js` | M |  |  | 3 |  |  |
| `functions/lib/latePassSteps.js` | M |  | 1 | 3 |  |  |
| `functions/lib/outsideIdStore.js` | A |  | 1 |  |  |  |
| `functions/lib/retroactiveAccommodation.js` | M |  |  |  |  |  |
| `functions/lib/reviewMyWork.js` | M |  |  |  |  |  |
| `functions/lib/schoolStore.js` | A |  | 1 |  |  |  |
| `functions/lib/sharedSettings.js` | A |  | 1 |  |  |  |
| `functions/lib/teamsNoticeOutbox.js` | M |  | 4 | 2 |  |  |
| `functions/lib/teamsSyncScheduledTargets.js` | M |  | 2 |  |  |  |
| `functions/lib/weeklyPathClassroom.js` | M |  |  |  | 2 |  |
| `functions/lib/weeklyPathFreezeInputs.js` | M |  | 2 |  |  |  |
| `functions/lib/weeklyPathServerPlan.js` | M |  | 2 |  |  |  |
| `functions/lib/weeklyPathSync.js` | M |  |  |  | 1 |  |
| `functions/liveChallengeFunctions.js` | M |  |  |  |  |  |
| `functions/mathPathFunctions.js` | M | 6 | 3 | 7 | 4 |  |
| `functions/package-lock.json` | M | 13 |  |  |  |  |
| `functions/parentNoticeFunctions.js` | M |  |  | 8 |  |  |
| `functions/platformEntry.js` | M |  |  | 4 |  |  |
| `functions/platformFunctions.js` | M |  |  |  |  |  |
| `functions/rewardsFunctions.js` | M |  | 3 |  |  |  |
| `functions/shared/csvText.mjs` | A |  |  | 1 |  |  |
| `functions/shared/disciplineTracker.mjs` | M |  |  | 26 |  |  |
| `functions/shared/districtConnectorCatalog.mjs` | M |  |  | 16 |  |  |
| `functions/shared/districtConnectors.mjs` | M |  |  | 27 |  |  |
| `functions/shared/districtFeatureGate.mjs` | A |  |  | 1 |  |  |
| `functions/shared/districtFeatures.mjs` | M |  |  | 1 |  |  |
| `functions/shared/districtProfile.mjs` | M | 1 |  | 10 |  |  |
| `functions/shared/districtProfileData.mjs` | M |  | 1 | 4 |  |  |
| `functions/shared/districtRecord.mjs` | A |  | 1 |  |  |  |
| `functions/shared/districtScope.mjs` | A |  | 1 |  |  |  |
| `functions/shared/districtTenancy.mjs` | A |  | 1 |  |  |  |
| `functions/shared/familyOutreachDistrict.mjs` | M |  |  | 3 |  |  |
| `functions/shared/gradeExportFile.mjs` | A |  |  | 1 |  |  |
| `functions/shared/latePassBonus.mjs` | M |  |  |  |  |  |
| `functions/shared/latePassStore.mjs` | M |  | 5 |  |  |  |
| `functions/shared/liveChallengeClassPoints.mjs` | M |  |  |  |  |  |
| `functions/shared/outsideIds.mjs` | A |  |  | 1 |  |  |
| `functions/shared/rewardActionStore.mjs` | M |  | 3 | 1 |  |  |
| `functions/shared/rewardGrantStore.mjs` | M |  |  |  |  |  |
| `functions/shared/rolePolicy.mjs` | M | 1 |  | 1 |  |  |
| `functions/shared/rosterContract.mjs` | A |  |  | 1 |  |  |
| `functions/shared/rosterExport.mjs` | A |  | 1 |  |  |  |
| `functions/shared/rosterExportIds.mjs` | A |  | 1 |  |  |  |
| `functions/shared/rosterFile.mjs` | A |  |  | 1 |  |  |
| `functions/shared/rosterMembership.mjs` | A |  |  | 1 |  |  |
| `functions/shared/rosterReport.mjs` | A |  | 1 |  |  |  |
| `functions/shared/schools.mjs` | A |  | 1 |  |  |  |
| `functions/shared/sharedSettingsDocs.mjs` | A |  | 1 |  |  |  |
| `functions/shared/studentAssignmentOverrideStore.mjs` | M |  | 3 |  |  |  |
| `functions/shared/studentSignInKey.mjs` | A |  | 1 |  |  |  |
| `functions/shared/teamsGradebookProfile.mjs` | A |  |  | 1 |  |  |
| `functions/shared/tokenSealing.mjs` | A |  | 1 |  |  |  |
| `functions/shared/weeklyPathGrade.mjs` | M |  |  |  | 1 |  |
| `functions/testCycleFunctions.js` | M | 3 | 2 | 1 |  |  |
| `src/App.jsx` | M |  |  | 6 |  |  |
| `src/AssignmentIntakeBase.jsx` | M |  |  | 2 | 3 |  |
| `src/AssignmentLibraryBase.jsx` | M | 5 |  |  | 1 |  |
| `src/AssignmentQuestionEditor.jsx` | M |  |  |  | 1 |  |
| `src/AssignmentQuestionEditorBase.jsx` | M |  |  | 2 |  |  |
| `src/ClassroomManagerV2.jsx` | M |  |  |  | 2 |  |
| `src/ClassroomSync.jsx` | M |  |  |  | 4 |  |
| `src/GraphDisplay.jsx` | M | 3 |  |  |  |  |
| `src/InteractiveGraphWorkspace.jsx` | M | 2 |  |  |  |  |
| `src/LoginScreen.css` | M | 4 |  |  | 2 |  |
| `src/LoginScreen.jsx` | M |  |  |  | 1 |  |
| `src/PointMeaningBuilder.jsx` | M |  |  |  | 1 |  |
| `src/ReferenceInfoCard.jsx` | M |  |  |  | 1 |  |
| `src/RelationshipModel.jsx` | M |  |  |  | 1 |  |
| `src/TeacherSidebar.jsx` | M |  |  | 1 |  |  |
| `src/TexasStandardsDashboard.jsx` | M | 5 |  |  | 1 |  |
| `src/app/student/assignmentWorkspaceView.jsx` | M |  |  | 2 |  |  |
| `src/app/teacher/TeacherWorkspace.jsx` | M |  |  | 2 |  |  |
| `src/app/teacher/assignmentsTabView.jsx` | M |  |  | 2 |  |  |
| `src/app/teacher/controls/assignmentLibraryControls.js` | M |  |  | 4 |  |  |
| `src/app/teacher/controls/classSettingsControls.js` | M |  |  | 4 |  |  |
| `src/app/teacher/controls/teacherDialogViews.jsx` | M |  |  |  | 1 |  |
| `src/app/teacher/gradebookTabView.jsx` | M |  |  | 2 | 1 |  |
| `src/app/teacher/newViewScreens.jsx` | M |  |  | 2 |  |  |
| `src/app/teacher/teacherKit.js` | M |  |  | 3 |  |  |
| `src/app/teacher/useTeacherActionCenterData.js` | M |  |  | 8 |  |  |
| `src/app/teacher/workspaceAssignmentActions.js` | M |  |  | 5 |  |  |
| `src/auth/AuthProvider.jsx` | M |  | 1 |  |  |  |
| `src/components/demo/DemoExperience.jsx` | M |  |  |  | 1 |  |
| `src/components/liveChallenge/LiveChallengeTeacher.jsx` | M | 1 |  |  |  |  |
| `src/components/teacher/AdaptivePreview.jsx` | M |  |  |  | 3 |  |
| `src/components/teacher/AssignmentHub.jsx` | M |  |  |  | 3 |  |
| `src/components/teacher/AttendanceHistoryPanel.jsx` | M | 1 |  |  | 1 |  |
| `src/components/teacher/DisciplineTracker.jsx` | M |  |  | 9 |  |  |
| `src/components/teacher/GradeTransferCenter.jsx` | M |  |  | 12 |  |  |
| `src/components/teacher/LessonPreflightModal.jsx` | M | 3 |  | 7 | 4 |  |
| `src/components/teacher/PacingControls.jsx` | M |  |  |  | 4 |  |
| `src/components/teacher/PathCoverageAudit.jsx` | M |  |  |  | 9 |  |
| `src/components/teacher/PathSimulator.jsx` | M |  |  |  | 12 |  |
| `src/components/teacher/RepresentationAudit.jsx` | M |  |  |  | 1 |  |
| `src/components/teacher/ResponseInspectorFieldView.jsx` | M |  |  |  | 1 |  |
| `src/components/teacher/StudentProfileDrawer.jsx` | M |  |  |  | 1 |  |
| `src/components/teacher/StudentResponseInspector.jsx` | M | 3 |  |  |  |  |
| `src/components/teacher/StudentSupportDashboard.jsx` | M |  |  |  | 1 |  |
| `src/components/teacher/StudentsRoster.jsx` | M |  |  |  | 2 |  |
| `src/components/teacher/WeeklyPathControls.jsx` | M |  |  |  | 3 |  |
| `src/components/teacher/WeeklyPathExplainer.jsx` | M |  |  |  | 2 |  |
| `src/components/teacher/WeeklyPathGradePanel.jsx` | M |  |  | 3 |  |  |
| `src/components/teacher/next/FamiliesContact.jsx` | M |  |  | 2 |  |  |
| `src/components/teacher/next/NewTeacherHome.jsx` | M |  |  | 3 |  |  |
| `src/components/teacher/next/PointsAndPasses.jsx` | M |  |  | 3 |  |  |
| `src/components/teacher/next/TeacherTopBar.jsx` | M |  |  |  | 2 |  |
| `src/components/teacher/next/teacherNext.css` | M | 2 |  |  | 2 |  |
| `src/components/teacher/teamsFailureNotices.css` | M | 3 |  |  |  |  |
| `src/dev/MathToolsLab.jsx` | M |  |  |  | 1 |  |
| `src/platform/district/districtLaterScreens.js` | A |  |  | 1 |  |  |
| `src/platform/district/districtProfile.js` | M |  |  | 4 |  |  |
| `src/platform/district/districtSettings.js` | A |  |  | 1 |  |  |
| `src/platform/gradeTransfer/gradeExportDistrict.js` | A |  |  | 1 |  |  |
| `src/platform/gradeTransfer/gradeTransferModel.js` | M |  |  | 4 |  |  |
| `src/platform/gradeTransfer/gradeTransferPackage.js` | M |  |  | 2 |  |  |
| `src/platform/grades/responseDetailStore.js` | M |  |  | 2 |  |  |
| `src/platform/path/pathStore.js` | M |  |  | 7 |  |  |
| `src/platform/supportEvidence/supportEvidenceStore.js` | M |  |  | 3 |  |  |
| `src/platform/teacher/disciplineTrackerModel.js` | M |  |  | 2 |  |  |
| `src/platform/teacher/nextView/districtWords.js` | M |  |  | 6 |  |  |
| `src/platform/teacher/nextView/homeModel.js` | M |  |  | 6 |  |  |
| `src/platform/teacher/nextView/teacherPlaces.js` | M |  |  | 9 |  |  |
| `src/platform/teacher/teacherActionCenter.js` | M |  |  | 1 |  |  |
| `src/platform/workflow/WorkflowRunner.jsx` | M |  |  |  | 1 |  |
| `src/services/assignmentAiService.js` | M |  |  | 1 |  |  |
| `src/services/districtFeatureRefusal.js` | A |  |  | 1 |  |  |
| `src/services/myTeamsGradesService.js` | M |  |  | 3 |  |  |
| `src/tools/complexPlane/ComplexPlaneLab.jsx` | M | 3 |  |  |  |  |
| `src/tools/shared/CoordinatePlane.jsx` | M | 4 |  |  |  |  |
| `src/ui/escapeAsksFirst.js` | A | 1 |  |  |  |  |

## Appendix: every hunk

The groups and rounds 28 to 30 are pull request #777, and round 31 onwards pull request #778, both on `main` since 2026-12-12. "Round 31" at the end was classified against the old base; its hunks are in the live record again against `main`, by what they say.

One row per hunk, grouped by file, as classified. "head lines" is the hunk's place in the stripped head text (`+start,count` from its `@@` line). Each group's shorthand for tests is defined at its top.

### Group 1

#### Off-means-off ledger: group 1

Branch `claude/lane-district-switches`, HEAD `6abb336d`, against `origin/main`, with the district stamp call and the request wrapper stripped from both sides. 123 hunks across 26 files. Three files in the list have 0 residual hunks and get no rows: `functions/shared/latePassBonus.mjs`, `functions/lib/growthRewards.js` and `functions/lib/auth.js`.

Every test named below exists under `tests/platform/` (checked with ls/grep). Switch names refer to `DISTRICT_TENANCY` in `functions/shared/districtTenancy.mjs`, which is all OFF as shipped. Feature switches refer to `functions/shared/districtProfileData.mjs` `features`: every one is `true` for the current district.

Shorthand used in the table:
- **SS3**: `sharedSettingsStep3.test.mjs`, "Switches off: nothing changes". It checks that `readDistrictSettings` and `dualWriteDistrictSettings` are shipped off, that the server makes today's calls, and that the district is never asked. Its call-site list (l.177-190) names `latePassSteps`, `teamsNoticeOutbox` and `rewardActionStore`.
- **SRG**: `settingsReachGuard.test.mjs`. It counts the direct references to settings documents in each file.
- **FG**: `districtFeatureGate.test.mjs`. With the district's own switches, every gated callable gets past its switch. With the switch off, it refuses with zero database touches. A stranger's sign-in is refused.
- **ANC**: `accessibilityNamedControls.test.mjs`.

| file | head lines | cat | evidence | what the hunk does |
| --- | --- | --- | --- | --- |
| functions/gradingFunctions.js | +8 | c | SS3; SRG | requires `getSharedSetting` from lib/sharedSettings |
| functions/gradingFunctions.js | +88,2 | c | FG | imports `requireDistrictFeature`, `districtFeatureEnabled` |
| functions/gradingFunctions.js | +444 | b | readDistrictSettings OFF; SS3 | finalizeStudentResponseCheckpoints reads classSchedule through the accessor |
| functions/gradingFunctions.js | +447 | b | readDistrictSettings OFF; SS3 | same job reads serverGrading through the accessor |
| functions/gradingFunctions.js | +1060 | b | readDistrictSettings OFF; SS3 | ingestStudentSubmissions reads serverGrading through the accessor |
| functions/gradingFunctions.js | +1224 | b | readDistrictSettings OFF; SS3 | advanceSectionRecovery reads classSchedule through the accessor |
| functions/gradingFunctions.js | +1406 | b | readDistrictSettings OFF; SS3 | resolveHeldSectionRecovery reads classSchedule through the accessor |
| functions/gradingFunctions.js | +3013 | b | readDistrictSettings OFF; SS3 | sweepStudentResponseCheckpoints reads classSchedule through the accessor |
| functions/gradingFunctions.js | +3016 | b | readDistrictSettings OFF; SS3 | same, serverGrading |
| functions/gradingFunctions.js | +3395 | b | readDistrictSettings OFF; SS3 | getStudentPersistenceRecoveryReport reads classSchedule through the accessor |
| functions/gradingFunctions.js | +3509 | b | readDistrictSettings OFF; SS3 | applyWorkspaceDraftRecovery reads classSchedule through the accessor |
| functions/gradingFunctions.js | +3637 | b | readDistrictSettings OFF; SS3 | same, serverGrading |
| functions/gradingFunctions.js | +3864,9 | c | gradebookSync ON; FG | `teamsSyncServer(auth)` asks gradebookSync and then loads; `loadTeamsSyncServer` split out for the scheduled job |
| functions/gradingFunctions.js | +3892 | c | gradebookSync ON; FG | setTeamsSyncSections passes its caller to the gated loader (after requireTeacher) |
| functions/gradingFunctions.js | +4089 | c | gradebookSync ON; FG | publishTeamsSyncTargets, the same |
| functions/gradingFunctions.js | +4108 | c | gradebookSync ON; FG | publishTeamsSyncTargetsOnSchedule returns early when gradebookSync is off |
| functions/gradingFunctions.js | +4110 | c | FG | scheduled job uses the ungated `loadTeamsSyncServer()` (same module) |
| functions/gradingFunctions.js | +4171 | c | gradebookSync ON; FG | getTeamsSyncMirror passes its caller |
| functions/gradingFunctions.js | +4225 | c | gradebookSync ON; FG | setTeamsSyncSelection passes its caller |
| functions/gradingFunctions.js | +4270 | c | gradebookSync ON; FG | saveTeamsSyncMakeupRule passes its caller |
| functions/gradingFunctions.js | +4327 | c | gradebookSync ON; FG | setTeamsSyncRoute passes its caller |
| functions/gradingFunctions.js | +4359 | c | gradebookSync ON; FG | setTeamsSyncCategory passes its caller |
| functions/gradingFunctions.js | +4390 | c | gradebookSync ON; FG | setTeamsSyncPracticePass passes its caller |
| functions/gradingFunctions.js | +4416 | c | gradebookSync ON; FG | teamsSyncStep passes its caller |
| functions/gradingFunctions.js | +4504,5 | c | gradebookSync ON; FG | myTeamsGradesModulesLoaded(auth) asks gradebookSync on every call |
| functions/gradingFunctions.js | +4513 | c | FG | the cached modules load via `loadTeamsSyncServer()` (same module) |
| functions/gradingFunctions.js | +4530 | c | studentGradebookView ON; FG | myTeamsGradesContext asks studentGradebookView after the student check |
| functions/gradingFunctions.js | +4534 | c | gradebookSync ON; FG | myTeamsGradesContext passes the caller to the module loader |
| functions/gradingFunctions.js | +4612 | c | gradebookSync ON; FG | getClassTeamsOutlook asks gradebookSync after requireTeacher |
| functions/gradingFunctions.js | +4617 | c | gradebookSync ON; FG | getClassTeamsOutlook passes the caller to the module loader |
| functions/gradingFunctions.js | +4630 | c | gradebookSync ON; FG | getStudentTeamsGrades asks gradebookSync after requireTeacher |
| functions/gradingFunctions.js | +4635 | c | gradebookSync ON; FG | getStudentTeamsGrades passes the caller to the module loader |
| functions/gradingFunctions.js | +4667,2 | b | issueDistrictClaim OFF (no sign-in carries a `district` claim, so callerDistrictId never throws); FG (stranger sign-in); districtSignInClaims.test.mjs | familyOutreachCall maps a DistrictTenancyError to an HttpsError |
| functions/gradingFunctions.js | +4682 | c | familyMessaging ON, requestDistrictFromAccount OFF; familyOutreachServer.test.mjs, FG | familyOutreach "open" hands `auth` to openOutreach (district channels) |
| functions/gradingFunctions.js | +4698,4 | c | familyMessaging ON; FG (familyOutreach sendTexts section, l.338-400) | sendTexts asks familyMessaging before any read |
| functions/gradingFunctions.js | +4715 | c | gradebookSync ON; FG | familyOutreach passes its caller to the module loader |
| functions/gradingFunctions.js | +4722 | c | requestDistrictFromAccount OFF, familyMessaging ON; FG, familyOutreachServer.test.mjs | passes `auth` to the outreach library (draft) |
| functions/gradingFunctions.js | +4739 | c | same as above | passes `auth` to the outreach library (sendTexts) |
| functions/gradingFunctions.js | +4747 | c | same as above | passes `auth` to the outreach library (logEmail) |
| functions/gradingFunctions.js | +4764 | c | gradebookSync ON; FG | postTeamsReportCards asks gradebookSync after requireTeacher |
| functions/gradingFunctions.js | +4767 | c | gradebookSync ON; FG | postTeamsReportCards passes the caller to the module loader |
| functions/gradingFunctions.js | +4803 | c | studentGradebookView ON; FG | setTeamsLongGameNotices asks studentGradebookView after requireTeacher |
| functions/gradingFunctions.js | +4820 | c | gradebookSync ON; FG | setTeamsSyncRemoval passes its caller |
| functions/gradingFunctions.js | +4871 | c | gradebookSync ON; FG | setTeamsSyncMatches passes its caller |
| functions/gradingFunctions.js | +4897 | c | gradebookSync ON; FG | getTeamsSyncState passes its caller |
| src/components/teacher/GradeTransferCenter.jsx | +28 | c | gradeExportDistrict.test.mjs (current district byte for byte); context: owner #8 | imports gradeExportWords and gradeExportWriter |
| src/components/teacher/GradeTransferCenter.jsx | +85,3 | c | gradeExportDistrict.test.mjs | `EXPORT_WORDS = gradeExportWords()`, which is "TEAMS" for the current district |
| src/components/teacher/GradeTransferCenter.jsx | +589,2 | c | gradeExportDistrict.test.mjs ("fetches the district's writer before it records or downloads anything") | fetches the district's grade-file writer (dynamic import) before recording |
| src/components/teacher/GradeTransferCenter.jsx | +613 | c | gradeExportDistrict.test.mjs | builds the zip with the district's writer and words |
| src/components/teacher/GradeTransferCenter.jsx | +619 | c | gradeExportDistrict.test.mjs ("every sentence ... takes the district's word") | download message names `EXPORT_WORDS.gradebook` (TEAMS) |
| src/components/teacher/GradeTransferCenter.jsx | +628 | c | gradeExportDistrict.test.mjs | downloadAgain becomes async |
| src/components/teacher/GradeTransferCenter.jsx | +631,8 | c | gradeExportDistrict.test.mjs | downloadAgain fetches the writer and shows an error if the fetch fails |
| src/components/teacher/GradeTransferCenter.jsx | +770 | c | gradeExportDistrict.test.mjs | district-ID sentence uses the district's word (TEAMS) |
| src/components/teacher/GradeTransferCenter.jsx | +809 | c | gradeExportDistrict.test.mjs | same, the district-ID notice |
| src/components/teacher/GradeTransferCenter.jsx | +1011 | c | gradeExportDistrict.test.mjs | "In {gradebook}" label |
| src/components/teacher/GradeTransferCenter.jsx | +1022 | c | gradeExportDistrict.test.mjs; gradeExportDistrict test "a corrected district ID is told in the district's word" | corrected-ID sentence uses the district's word |
| src/components/teacher/GradeTransferCenter.jsx | +1044 | c | gradeExportDistrict.test.mjs | files-contain-only-ID sentence uses the district's word |
| src/components/teacher/DisciplineTracker.jsx | +116,5 | c | profile has disciplineForm for the current district; disciplineTrackerScreen.test.mjs ("the screen learns from the server whether the district has a form") | hasForm (default true) and formTitle state |
| src/components/teacher/DisciplineTracker.jsx | +142,2 | c | disciplineTrackerScreen.test.mjs; disciplineCallables.test.mjs (server returns hasDistrictForm and the title) | sets hasForm and formTitle from the listDisciplineIncidents answer |
| src/components/teacher/DisciplineTracker.jsx | +201 | c | disciplineTrackerScreen.test.mjs | new tap starts as 'pending' (hasForm) or 'none' |
| src/components/teacher/DisciplineTracker.jsx | +346 | c | disciplineTrackerScreen.test.mjs; disciplineTracker.test.mjs (principalReport with FORM.title) | passes formTitle into principalReport ("Campus Violation Tracker") |
| src/components/teacher/DisciplineTracker.jsx | +349 | c | disciplineTrackerScreen.test.mjs | adds formTitle to the memo dependencies |
| src/components/teacher/DisciplineTracker.jsx | +392,4 | c | disciplineTrackerScreen.test.mjs (pins today's sentence under hasForm) | intro sentence; the form wording only when hasForm |
| src/components/teacher/DisciplineTracker.jsx | +418 | c | disciplineTrackerScreen.test.mjs | sent/waiting counts only when hasForm |
| src/components/teacher/DisciplineTracker.jsx | +422 | c | disciplineTrackerScreen.test.mjs | Send now only when hasForm |
| src/components/teacher/DisciplineTracker.jsx | +488 | c | disciplineTrackerScreen.test.mjs | no pill when formStateWords returns null (state 'none') |
| src/platform/path/pathStore.js | +19 | c | districtSettings.test.mjs (l.196 pins pathStore's six calls); SRG | imports readSharedSetting and writeSharedSetting |
| src/platform/path/pathStore.js | +380 | c | districtSettings.test.mjs (accessor is getDoc of settings/{name}); sharedSettingsDocs.test.mjs | fetchClassPacing through the accessor (same path) |
| src/platform/path/pathStore.js | +385 | c | same | saveClassPacing through the accessor |
| src/platform/path/pathStore.js | +389 | c | same | fetchWeeklyGoalSettings through the accessor |
| src/platform/path/pathStore.js | +394 | c | same | saveWeeklyGoalSettings through the accessor |
| src/platform/path/pathStore.js | +398 | c | same | fetchSkillOverrides through the accessor |
| src/platform/path/pathStore.js | +404 | c | same | saveSkillOverrides through the accessor |
| src/TexasStandardsDashboard.jsx | +322 | a | owner #39 (accessibility lane item 8: "24px minimum on ... the TEKS views' buttons"); ANC l.426 | view buttons minHeight 24 |
| src/TexasStandardsDashboard.jsx | +324 | a | owner #39 (item 8, "the class selector"); ANC l.427 | class select minHeight 24 |
| src/TexasStandardsDashboard.jsx | +340 | d | ANC (FIXED_FIELD_SCREENS: no placeholder-only field) | aria-label "Search TEKS" on the search input |
| src/TexasStandardsDashboard.jsx | +345,5 | a | owner #35; ANC l.399 ("a row that wraps") | matrix and card become a wrapping flex row (matrix gets its own row on a phone) |
| src/TexasStandardsDashboard.jsx | +370 | a | owner #39 (item 8, "a matrix name"); ANC l.428 | student-name button minHeight 24 |
| src/TexasStandardsDashboard.jsx | +386 | a | owner #35; ANC | the aside card's flex basis and min width for the wrapping row |
| functions/lib/teamsNoticeOutbox.js | +37 | c | SS3; SRG | requires the shared-settings accessor |
| functions/lib/teamsNoticeOutbox.js | +75,2 | c | SS3 (call-site list l.178-181) | removes switchRef (it had no other use); comment |
| functions/lib/teamsNoticeOutbox.js | +79 | b | readDistrictSettings OFF; SS3 | readSwitch: getSharedSetting("teamsNotices") (disciplineStatus/teamsNotices) |
| functions/lib/teamsNoticeOutbox.js | +88 | b | dualWriteDistrictSettings OFF; SS3 | setTeamsNoticeSwitch: setSharedSetting |
| functions/lib/teamsNoticeOutbox.js | +338 | b | readDistrictSettings OFF; SS3 | startTeamsNotice: txGetSharedSetting |
| functions/lib/teamsNoticeOutbox.js | +400 | b | readDistrictSettings OFF; SS3 | resolveTeamsNotice: txGetSharedSetting |
| src/platform/gradeTransfer/gradeTransferModel.js | +462,3 | c | gradeExportDistrict.test.mjs ("the same manifest") | packageManifest takes `gradebook`, default 'TEAMS' |
| src/platform/gradeTransfer/gradeTransferModel.js | +470 | c | gradeExportDistrict.test.mjs | manifest line uses `${gradebook}` |
| src/platform/gradeTransfer/gradeTransferModel.js | +475 | c | gradeExportDistrict.test.mjs | same |
| src/platform/gradeTransfer/gradeTransferModel.js | +481 | c | gradeExportDistrict.test.mjs | same |
| src/components/teacher/PacingControls.jsx | +195 | d | ANC (SCREENS_UNDER_A_LEVEL_ONE) | h3 gets aria-level 2 (invisible) |
| src/components/teacher/PacingControls.jsx | +300 | d | ANC (SCREENS_UNDER_A_LEVEL_ONE) | same |
| src/components/teacher/PacingControls.jsx | +310 | d | ANC (FIXED_FIELD_SCREENS) | aria-label "Filter skills" |
| src/components/teacher/PacingControls.jsx | +352 | d | ANC (SCREENS_UNDER_A_LEVEL_ONE) | h3 gets aria-level 2 |
| functions/lib/latePassSteps.js | +49 | c | SS3 | requires getSharedSetting and sharedSettingsBound |
| functions/lib/latePassSteps.js | +57,2 | c | SS3 (l.448-464: stores bind before load) | binds the shared module to the server before importing the stores |
| functions/lib/latePassSteps.js | +71 | c | SS3 | closing paren of the `.then` |
| functions/lib/latePassSteps.js | +89 | b | readDistrictSettings OFF; SS3 (l.177) | classPassFacts reads gradingPeriods through the accessor |
| src/components/teacher/WeeklyPathGradePanel.jsx | +43,3 | c | lmsSync ON; districtLmsGate.test.mjs ("with one it is as it was"; SSR render with no prop equals hasLms true) | `hasLms = true` prop |
| src/components/teacher/WeeklyPathGradePanel.jsx | +139 | c | districtLmsGate.test.mjs | wraps the Classroom publishing block in `hasLms &&` |
| src/components/teacher/WeeklyPathGradePanel.jsx | +166 | c | districtLmsGate.test.mjs | closes it |
| src/app/teacher/teacherKit.js | +5 | c | comment only | header comment drops grade-transfer units |
| src/app/teacher/teacherKit.js | +18,5 | c | comment only | comment: the projection loads with the Action Center |
| src/app/teacher/teacherKit.js | +24 (deletion) | c | firstLoadTeacherCode.test.mjs l.53; actionCenterSpeed.test.mjs | drops the `projectGradeTransferUnits` re-export (first-load room; GradeTransferCenter imports it directly) |
| functions/lib/latePassFacts.js | +17,2 | c | SS3 (l.464) | requires sharedSettingsBound |
| functions/lib/latePassFacts.js | +22,2 | c | SS3 | binds before importing latePassStore |
| functions/lib/latePassFacts.js | +27 | c | SS3 | closing paren |
| src/components/teacher/WeeklyPathExplainer.jsx | +106 | d | ANC (SCREENS_UNDER_A_LEVEL_ONE) | h3 aria-level 2 |
| src/components/teacher/WeeklyPathExplainer.jsx | +119 | d | ANC (SCREENS_UNDER_A_LEVEL_ONE) | h3 aria-level 2 |
| src/app/teacher/TeacherWorkspace.jsx | +1077 | c | lmsSync ON; districtLmsGate.test.mjs l.66 | LessonPreflightModal gets `hasLms={teacherTabOn('classroom')}` |
| src/app/teacher/TeacherWorkspace.jsx | +1662 | c | lmsSync ON; districtLmsGate.test.mjs l.45, l.64 | the classroom tab also requires teacherTabOn('classroom') |
| functions/shared/rewardActionStore.mjs | +47 | c | SS3 | imports sharedSettingsDocs |
| functions/shared/rewardActionStore.mjs | +216 | b | readDistrictSettings OFF; SS3 (l.190) | redeemPracticePass reads gradingPeriods through the shared module |
| src/services/assignmentAiService.js | +3,7 | c | aiAssist ON (LATER_DISTRICT_SWITCHES); districtLaterScreens.test.mjs | exports AI_BUILD_OFFERED and AI_REPAIR_OFFERED from laterScreenOn |
| src/platform/workflow/WorkflowRunner.jsx | +759 | d | ANC ("no screen gains a text field named only by its placeholder") | aria-label "Your answer" on the textarea |
| src/components/teacher/ResponseInspectorFieldView.jsx | +172,3 | d | responseInspectorScreen.test.mjs l.144 | region renamed "Field comparison table" so its name differs from the section's |
| src/app/teacher/controls/teacherDialogViews.jsx | +137 | d | ANC (placeholder-only scan) | aria-label on the delete-confirm title field |
| src/LoginScreen.jsx | +212 | d | ANC ("the sign-in PIN box is named by its own label") | PIN box aria-label ("PIN" / "Choose a PIN") |
| src/platform/gradeTransfer/gradeExportDistrict.js | +1,43 (A) | c | gradeExportDistrict.test.mjs (current district: TEAMS file byte for byte; loaded only by the lazy Grade Export screen) | new module: the district's gradebook word and grade-file writer |
| functions/shared/studentSignInKey.mjs | whole file (A) | b | loaded by nothing; studentSignInKey.test.mjs l.134 ("nothing under functions/ or src/ imports the module yet") | district+typed-id sign-in key (pure, no database) |
| functions/shared/rosterExportIds.mjs | whole file (A) | b | loaded only by rosterExport.mjs, which nothing in functions/, src/ or scripts/ imports (grep); rosterExport.test.mjs l.186 (exportIdFor refuses) | export-id rules; exportIdFor always throws |
| functions/shared/districtTenancy.mjs | whole file (A) | b | DISTRICT_TENANCY all OFF; districtStamping.test.mjs l.40/80, districtSignInClaims.test.mjs l.46, districtRequestDistrict.test.mjs l.66/71/89/167 | tenancy switches, stamp, signInClaims, callerDistrictId/requestDistrict (off: the current district, the record untouched). Re-checked at spine `63a8a01b`: `stampDistrict` takes `{ stored }` and refuses a stored record of another district (rehearsal gap 7), after the `stampNewWrites` check, so off it still returns the record; `districtStampStored.test.mjs` |
| functions/lib/sharedSettings.js | whole file (A) | b | readDistrictSettings and dualWriteDistrictSettings OFF; SS3 | server accessor binding the shared-settings module |
| functions/lib/districtGuard.js | whole file (A) | b | never installed: only lib/districtRequest.js requires it, and only for its AsyncLocalStorage context; districtGuard.test.mjs l.294 and l.308 ("LOADED, NEVER INSTALLED ... changes nothing in the database library") | counting guard plus the request context |

Note on districtGuard.js: its header still says "NOTHING LOADS THIS YET", which is out of date. The request wrapper `functions/lib/districtRequest.js` requires it and runs each handler in `runWithDistrictRequest` (an AsyncLocalStorage run). `installDistrictGuard` is never called, so nothing is patched or counted. This is a documentation inaccuracy, not a change in behaviour.

### Group 2

#### Off-means-off ledger, group 2

Test files cited were checked to exist under tests/platform/. These were run and pass at HEAD 6abb336d: districtConnectors (17/17), connectorCatalogVendorLoading (5/5), teacherTokenSealing (9/9), sharedSettingsDocs (7/7), gradeExportDistrict (10/10), newTeacherViewDistrict (10/10), districtSettings (12/12) and districtLmsGate (6/6).

Context for the connector files: on origin/main, no production module imported districtConnectors.mjs or districtConnectorCatalog.mjs. Only the two files themselves and tests did. `defaultCapabilities` had no caller on main. The current district's profile (functions/shared/districtProfileData.mjs) uses the TEAMS gradebook, SchoolStatus messaging and Google Classroom for its LMS, keeps manual rostering (`rostering: {}`, so the default `manual`/`report` applies), and has every feature switch on (gradebookSync, studentGradebookView, attendanceMirror, failureNotices, familyMessaging, disciplineTracker, lmsSync, aiAssist).

| file | head lines | cat | evidence | what the hunk does |
| --- | --- | --- | --- | --- |
| functions/shared/districtConnectors.mjs | 8,6 | c | comment only; districtConnectors.test.mjs | header comment describes version/needs |
| functions/shared/districtConnectors.mjs | 44,4 | c | districtConnectors.test.mjs "the implementations that exist today are registered…", "registration fails closed on anything outside the contract" | `word` becomes closed list CONNECTOR_TRANSPORTS; every existing connector's transport is in it |
| functions/shared/districtConnectors.mjs | 52,4 | c | comment only; districtConnectors.test.mjs | doc for `version` |
| functions/shared/districtConnectors.mjs | 63,7 | c | comment only; districtConnectors.test.mjs | doc for `needs` |
| functions/shared/districtConnectors.mjs | 72,9 | c | comment only; districtConnectors.test.mjs | doc for `sectionProblems` |
| functions/shared/districtConnectors.mjs | 84 | c | districtConnectors.test.mjs "every profile slot has a contract…" | identity contract `version: 1` (metadata) |
| functions/shared/districtConnectors.mjs | 100,6 | c | districtConnectors.test.mjs "every profile slot has a contract…" | rostering contract `version: 2` plus comment |
| functions/shared/districtConnectors.mjs | 107,2 | c | comment only | comment reworded |
| functions/shared/districtConnectors.mjs | 112,3 | c | districtConnectors.test.mjs "a connector that meets its slot's contract is registered…"; current rostering is manual (canApply false, mode report) | adds `canApply` capability flag to rostering contract |
| functions/shared/districtConnectors.mjs | 117,5 | c | comment only | rosterAuthority doc reworded |
| functions/shared/districtConnectors.mjs | 123,8 | c | districtConnectors.test.mjs "\"none\" is registered for every slot… operations answer empty"; manual connector answers null | adds `readRoster` operation (none -> null) |
| functions/shared/districtConnectors.mjs | 132,12 | c | districtConnectors.test.mjs "a connector checks its own section of the profile", "every checked-in district fits the registered connectors…" | rostering sectionProblems: apply-mode needs canApply; `system` label format. Current district (manual/report, no system) yields none |
| functions/shared/districtConnectors.mjs | 146,4 | c | districtConnectors.test.mjs | gradebook contract `version: 2` plus comment |
| functions/shared/districtConnectors.mjs | 151,5 | c | districtConnectors.test.mjs "the implementations that exist today are registered…" | adds `gradeFiles` capability flag |
| functions/shared/districtConnectors.mjs | 163,2 | c | districtConnectors.test.mjs "registration fails closed…" | gradebook transport uses closed list |
| functions/shared/districtConnectors.mjs | 167,6 | c | `defaultCapabilities` had no caller on origin/main (git grep); gradeExportDistrict.test.mjs "the current district downloads byte for byte what it downloaded before…" | contract op defaultCapabilities replaced by gradeFile |
| functions/shared/districtConnectors.mjs | 175 | c | comment only | load() doc reworded |
| functions/shared/districtConnectors.mjs | 178,6 | c | districtConnectors.test.mjs "every checked-in district fits… each switch it has on is one its connector carries"; TEAMS declares all four capabilities | gradebook `needs` map (feature -> capability) |
| functions/shared/districtConnectors.mjs | 186 | c | districtConnectors.test.mjs | messaging `version: 1` |
| functions/shared/districtConnectors.mjs | 192 | c | districtConnectors.test.mjs "registration fails closed…" | messaging transport closed list |
| functions/shared/districtConnectors.mjs | 197 | c | districtConnectors.test.mjs "every checked-in district fits…"; SchoolStatus has familyMessages:true | messaging needs familyMessaging->familyMessages |
| functions/shared/districtConnectors.mjs | 200 | c | districtConnectors.test.mjs | lms `version: 1` |
| functions/shared/districtConnectors.mjs | 215,4 | c | districtLmsGate.test.mjs "the switch follows the connector: on for the current district…"; Google Classroom has assignmentPublish:true | lms needs lmsSync->assignmentPublish |
| functions/shared/districtConnectors.mjs | 221 | c | districtConnectors.test.mjs | lockdown `version: 1` |
| functions/shared/districtConnectors.mjs | 268 | c | districtConnectors.test.mjs "registration fails closed…", "the implementations that exist today are registered…" | registration refuses a transport outside the list |
| functions/shared/districtConnectors.mjs | 284,3 | c | districtConnectors.test.mjs "a feature's screens exist only when its switch is on AND the district's connector can carry it", "every checked-in district fits…" | registration refuses a supported feature whose capability is missing |
| functions/shared/districtConnectors.mjs | 361 | c | districtConnectors.test.mjs "a connector checks its own section of the profile"; districtProfile.test.mjs "every checked-in district profile is valid…" | profile problems include slot sectionProblems |
| functions/shared/districtConnectorCatalog.mjs | 12,4 | c | comment only | header lists roster-file |
| functions/shared/districtConnectorCatalog.mjs | 18,3 | c | comment only | header lists csv-export |
| functions/shared/districtConnectorCatalog.mjs | 36,4 | c | connectorCatalogVendorLoading.test.mjs "the catalog's copies of what a TEAMS profile says equal their definitions in the TEAMS sync" | imports PROVISIONAL_MODE/TEAMS_GRADEBOOK_ADAPTER/districtTeamsCapabilities from teamsGradebookProfile instead of the sync modules |
| functions/shared/districtConnectorCatalog.mjs | 41,4 | c | connectorCatalogVendorLoading.test.mjs "the catalog imports no vendor's sync module where the bundler can follow it"; gradeExportDistrict.test.mjs | imports the pure gradeExportFile, teamsImportFile, rosterFile and rosterContract modules |
| functions/shared/districtConnectorCatalog.mjs | 45,0 | c | same as 36,4 | removes the old destructuring from the sync modules |
| functions/shared/districtConnectorCatalog.mjs | 50,24 | c | connectorCatalogVendorLoading.test.mjs "in Node, the TEAMS connector's load() answers the same modules as before", "the release planner follows the loader…" | VENDOR_MODULES map and lazy loadVendorModule |
| functions/shared/districtConnectorCatalog.mjs | 110 | c | districtConnectors.test.mjs "the implementations that exist today are registered…" | manual rostering declares canApply:false |
| functions/shared/districtConnectorCatalog.mjs | 115,37 | c | current district rostering.source = manual (districtProfileData `rostering: {}`); districtConnectors.test.mjs "every checked-in district fits…"; rosterFile.test.mjs, rosterFileReportScript.test.mjs | manual gets readRoster ()=>null; new report-only roster-file connector, which the current district does not select (reached only from scripts/report-roster-file.mjs) |
| functions/shared/districtConnectorCatalog.mjs | 181 | c | districtConnectors.test.mjs "the TEAMS connector's operations are the existing TEAMS code…" | TEAMS declares gradeFiles:true |
| functions/shared/districtConnectorCatalog.mjs | 191 | c | districtConnectors.test.mjs "each connector wraps code that exists…" | TEAMS entryPoints list teamsImportFile.mjs |
| functions/shared/districtConnectorCatalog.mjs | 197,5 | c | gradeExportDistrict.test.mjs "the current district downloads byte for byte what it downloaded before: the TEAMS import file…"; defaultCapabilities had no caller on main | TEAMS gradeFile (teamsImportCsv) replaces the unused defaultCapabilities |
| functions/shared/districtConnectorCatalog.mjs | 203,4 | c | connectorCatalogVendorLoading.test.mjs "in Node, the TEAMS connector's load() answers the same modules as before" | TEAMS load() through the lazy loader |
| functions/shared/districtConnectorCatalog.mjs | 211,45 | c | current district gradebook.adapter is TEAMS (districtProfileData); districtProfile.test.mjs "the current district has everything it has today…"; gradeExportDistrict.test.mjs "a made-up district on the file export…" | new csv-export gradebook connector, not selected by the current district |
| functions/shared/districtConnectorCatalog.mjs | 270 | c | connectorCatalogVendorLoading.test.mjs "in Node, the messaging connector's load() answers the family messages module" | SchoolStatus load() through the lazy loader |
| functions/shared/districtConnectorCatalog.mjs | 282 | c | districtLmsGate.test.mjs "the switch follows the connector: on for the current district…" (commit 696841cb, item 18) | Google Classroom connector supports lmsSync |
| functions/shared/districtConnectorCatalog.mjs | 299 | c | districtConnectors.test.mjs "the implementations that exist today are registered: TEAMS, grade files, … roster files" | BUILT_IN_CONNECTORS gains roster-file and csv-export |
| functions/package-lock.json | 28,3 | a | owner decision 34 (server dependency patches, lock file only); commit 995e06a5 | @fastify/busboy 3.2.0 -> 3.2.7 |
| functions/package-lock.json | 196,3 | a | owner decision 34; commit d7239e95 | @grpc/grpc-js 1.14.4 -> 1.14.7 |
| functions/package-lock.json | 632,3 | a | owner decision 34; commit ebe4c418 | body-parser 1.20.6 -> 1.20.9 |
| functions/package-lock.json | 645 | a | owner decision 34; commit ebe4c418 | body-parser's qs range ~6.15.1 -> ~6.16.0 |
| functions/package-lock.json | 655,16 | a | owner decision 34; commit ebe4c418 | nested qs 6.16.3 under body-parser |
| functions/package-lock.json | 2066,3 | a | owner decision 34; commit 995e06a5 | node-forge 1.4.0 -> 1.4.4 |
| functions/package-lock.json | 2211,3 | a | owner decision 34; commit ebe4c418 | proxy-addr 2.0.7 -> 2.0.8 |
| functions/package-lock.json | 2221,4 | a | owner decision 34; commit ebe4c418 | proxy-addr funding metadata |
| functions/package-lock.json | 2783,3 | a | owner decision 34; commit 995e06a5 | websocket-driver 0.7.5 -> 0.8.3 |
| functions/package-lock.json | 2790 | a | owner decision 34; commit 995e06a5 | websocket-extensions range >=0.2.0 |
| functions/package-lock.json | 2793 | a | owner decision 34; commit 995e06a5 | websocket-driver engines node >=0.10.0 |
| functions/package-lock.json | 2797,3 | a | owner decision 34; commit 995e06a5 | websocket-extensions 0.1.4 -> 0.3.0 |
| functions/package-lock.json | 2802 | a | owner decision 34; commit 995e06a5 | websocket-extensions engines |
| src/platform/teacher/nextView/teacherPlaces.js | 15 | c | newTeacherViewDistrict.test.mjs "the current district has every place and every screen: nothing it sees changes" | imports CURRENT_DISTRICT_SWITCHES |
| src/platform/teacher/nextView/teacherPlaces.js | 28,30 | c | newTeacherViewDistrict.test.mjs (same); districtWithoutTeamsWalkthrough.test.mjs "the current district is not this district: it keeps every place and every switch it has" | `needs` helper, districtSwitchOn, rename to ALL_TEACHER_PLACES |
| src/platform/teacher/nextView/teacherPlaces.js | 64 | c | newTeacherViewDistrict.test.mjs (same); disciplineTracker ON | Conduct tab tagged disciplineTracker |
| src/platform/teacher/nextView/teacherPlaces.js | 75,17 | c | newTeacherViewDistrict.test.mjs (same); gradebookSync ON | gradebook place tagged gradebookSync, with a `without` fallback |
| src/platform/teacher/nextView/teacherPlaces.js | 94 | c | newTeacherViewDistrict.test.mjs (same); failureNotices ON | Failure notices tagged failureNotices |
| src/platform/teacher/nextView/teacherPlaces.js | 109 | c | newTeacherViewDistrict.test.mjs (same); lmsSync ON | Google Classroom tab tagged lmsSync |
| src/platform/teacher/nextView/teacherPlaces.js | 116,20 | c | newTeacherViewDistrict.test.mjs (same), "a district with no switch on still has every core screen…" | teacherPlacesFor, TEACHER_PLACES = current district's, hasScreen |
| src/platform/teacher/nextView/teacherPlaces.js | 182 | c | newTeacherViewDistrict.test.mjs (same) | findScreens takes `places` (default TEACHER_PLACES) |
| src/platform/teacher/nextView/teacherPlaces.js | 186 | c | newTeacherViewDistrict.test.mjs (same) | findScreens iterates `places` |
| functions/lib/classroom.js | 54,55 | b | switch SEAL_TEACHER_TOKENS = false (classroom.js; also go-ahead G8); teacherTokenSealing.test.mjs "the switch ships off" | token-sealing switch, config, storedTokenForm/readStoredTokens |
| functions/lib/classroom.js | 168 | b | SEAL_TEACHER_TOKENS; teacherTokenSealing.test.mjs "off: a refresh keeps the refresh token and writes it plain, byte for byte…" | saveTeacherTokens reads existing tokens through readStoredTokens (plain passes through) |
| functions/lib/classroom.js | 176 | b | SEAL_TEACHER_TOKENS; teacherTokenSealing.test.mjs "off: a connect writes exactly what it wrote before, byte for byte, and no key is asked for" | computes storedTokens (merged when off) |
| functions/lib/classroom.js | 180 | b | same | writes storedTokens |
| functions/lib/classroom.js | 197 | b | SEAL_TEACHER_TOKENS; teacherTokenSealing.test.mjs "off: a plain move from the old connection writes the tokens exactly as before" | legacy migration reads through readStoredTokens |
| functions/lib/classroom.js | 206 | b | same | legacy migration computes storedTokens |
| functions/lib/classroom.js | 210 | b | same | legacy migration writes storedTokens |
| functions/lib/classroom.js | 233 | b | SEAL_TEACHER_TOKENS; teacherTokenSealing.test.mjs "off: a sealed record… is still read", "on: a plain record… is still read, without a key" | getStoredTokens returns through readStoredTokens. Rewritten in round 28: see "Round 28" at the end |
| functions/lib/classroom.js | 692,2 | b | SEAL_TEACHER_TOKENS; teacherTokenSealing.test.mjs | exports the switch and configureTokenSealing |
| src/App.jsx | 357 | c | districtSettings.test.mjs "every browser file that reached a shared settings document reaches the same one through the accessor" | imports the shared settings accessor |
| src/App.jsx | 2019 | c | districtSettings.test.mjs (same), "a read is getDoc of the same document…" | classSchedule read through readSharedSetting (same settings/classSchedule) |
| src/App.jsx | 2039,3 | c | districtSettings.test.mjs "…a listener onSnapshot of it with the caller's own callbacks" | classSchedule listener through watchSharedSetting |
| src/App.jsx | 2056 | c | districtSettings.test.mjs (as for 2019) | courseProfiles read through accessor |
| src/App.jsx | 2070 | c | districtSettings.test.mjs (as for 2019) | grading periods read through accessor |
| src/App.jsx | 2087 | c | districtSettings.test.mjs (as for 2019) | assignmentFolders read through accessor |
| src/AssignmentIntakeBase.jsx | 16 | c | districtLaterScreens.test.mjs "AI assistance is a switch… on for the current district" | imports AI_BUILD_OFFERED |
| src/AssignmentIntakeBase.jsx | 335 | d | accessibilityNamedControls.test.mjs "the sections of a screen that sits under the page title are level 2, not level 3" (commit caaab826) | h3 gets aria-level 2 (not visible) |
| src/AssignmentIntakeBase.jsx | 582,10 | c | feature switch aiAssist ON (districtProfileData; districtLaterScreens.js); districtLaterScreens.test.mjs "every control that sends a request to MathMaster's AI is drawn only when the district has AI assistance" | Build button shown only when AI_BUILD_OFFERED |
| src/AssignmentIntakeBase.jsx | 617 | d | accessibilityNamedControls.test.mjs (as for 335) | h3 aria-level 2 |
| src/AssignmentIntakeBase.jsx | 665 | d | accessibilityNamedControls.test.mjs (as for 335) | h3 aria-level 2 |
| src/platform/district/districtProfile.js | 30 | c | districtProfile.test.mjs "the light switch reader the teacher's first load uses answers exactly as the validated profile does"; districtLmsGate.test.mjs | CURRENT_DISTRICT_SWITCHES gains lmsSync: true |
| src/platform/district/districtProfile.js | 40,2 | c | districtProfile.test.mjs "a district with no LMS cannot have LMS publishing on…"; districtLmsGate.test.mjs | screen teacher.classroom -> lmsSync |
| src/platform/district/districtProfile.js | 60 | c | districtProfile.test.mjs "a screen for an optional feature follows its switch, and an unknown screen is refused" | error message text shortened (still throws) |
| src/platform/district/districtProfile.js | 64,9 | c | districtProfile.test.mjs "a teacher tab with no switch is always there; one with a switch follows it" | teacherTabOn derives from DISTRICT_SCREENS `teacher.<tab>` |
| src/app/teacher/controls/classSettingsControls.js | 6 | c | districtSettings.test.mjs "NOTHING THE BROWSER WRITES CHANGES…" | drops now-unused `doc` import |
| src/app/teacher/controls/classSettingsControls.js | 12 | c | same | imports accessor |
| src/app/teacher/controls/classSettingsControls.js | 58 | c | districtSettings.test.mjs "every browser file… reaches the same one" (pins this line) | scheduleRef via sharedSettingRef |
| src/app/teacher/controls/classSettingsControls.js | 80 | c | districtSettings.test.mjs "NOTHING THE BROWSER WRITES CHANGES: each write is the call it replaces, byte for byte" | courseProfiles write via writeSharedSetting |
| functions/classroomSectionEntry.js | 10 | c | districtFeatureGate.test.mjs | imports the feature gate |
| functions/classroomSectionEntry.js | 423 | c | lmsSync ON; districtFeatureGate.test.mjs "with the district's own switches, every callable behind one gets past it…", "the check answers a caller of the current district the same with the claim as without it"; districtLmsGate.test.mjs "every deployed function that is the LMS's is behind the switch…" | reconcileClassroomSectionGrades requires lmsSync (after requireTeacher) |
| functions/classroomSectionEntry.js | 1405 | c | lmsSync ON; districtFeatureGate.test.mjs "a scheduled job behind a switch does nothing when it is off, and its work when it is on" | checkpoint scheduler returns early if lmsSync is off |
| functions/classroomSectionEntry.js | 1535 | c | same | push-queue drain returns early if lmsSync is off |
| src/components/teacher/WeeklyPathControls.jsx | 111 | d | accessibilityNamedControls.test.mjs "the sections of a screen that sits under the page title are level 2…" (file listed) | aria-level 2 |
| src/components/teacher/WeeklyPathControls.jsx | 120 | d | same | aria-level 2 |
| src/components/teacher/WeeklyPathControls.jsx | 243 | d | same | aria-level 2 |
| src/app/teacher/gradebookTabView.jsx | 36,4 | c | lmsSync ON; districtLmsGate.test.mjs "the weekly Path grades: with no LMS the panel is the grades alone; with one it is as it was" | DISTRICT_HAS_LMS = districtScreenOn('teacher.classroom') |
| src/app/teacher/gradebookTabView.jsx | 203 | d | accessibilityNamedControls.test.mjs "no table in a screen has a header cell with nothing in it", "the visually hidden class… is read and not drawn" | empty actions header gets visually hidden "Actions" |
| src/app/teacher/gradebookTabView.jsx | 251 | c | districtLmsGate.test.mjs (as for 36,4) | passes hasLms to weekly Path panel |
| src/platform/teacher/disciplineTrackerModel.js | 21,5 | c | comment only; disciplineTrackerScreen.test.mjs | doc for the no-form case |
| src/platform/teacher/disciplineTrackerModel.js | 29 | c | disciplineTrackerScreen.test.mjs (asserts state 'none' -> null; state is 'none' only when `hasForm` is false); the current district has a discipline form (districtProfileData) | formStateWords returns null for state 'none' |
| src/platform/grades/responseDetailStore.js | 48 | c | districtSettings.test.mjs "every browser file… reaches the same one through the accessor" | imports readSharedSetting |
| src/platform/grades/responseDetailStore.js | 156 | c | districtSettings.test.mjs (pins `readSharedSetting(db, 'serverGrading')`); sharedSettingsDocs.test.mjs "each name reaches today's document" | serverGrading read through the accessor |
| src/components/teacher/StudentsRoster.jsx | 341 | d | accessibilityNamedControls.test.mjs "the teacher screens the sweep fixed name every text field with more than a placeholder" (file listed) | search box aria-label |
| src/components/teacher/StudentsRoster.jsx | 352 | d | accessibilityNamedControls.test.mjs "no table in a screen has a header cell with nothing in it" | visually hidden "Actions" header |
| src/app/student/assignmentWorkspaceView.jsx | 54 | c | districtSettings.test.mjs "the moved literals read the very values they held" | imports districtSetting |
| src/app/student/assignmentWorkspaceView.jsx | 1061 | c | districtSettings.test.mjs "the moved literals read the very values they held" (pins this line), "the settings are a copy of the current district's profile"; districtProfile.test.mjs "each setting default is the value the platform uses today…" | 70 becomes districtSetting('passingScore') (= 70) |
| functions/lib/weeklyPathServerPlan.js | 55 | b | DISTRICT_TENANCY.readDistrictSettings and dualWriteDistrictSettings (off); sharedSettingsStep3.test.mjs "SWITCHES OFF: every server reference makes exactly today's calls and gets today's answer" | imports getSharedSetting |
| functions/lib/weeklyPathServerPlan.js | 265,2 | b | same; sharedSettingsStep3.test.mjs pins "functions/lib/weeklyPathServerPlan.js get classPacing" and "… get skillOverrides" | classPacing/skillOverrides read through getSharedSetting |
| src/platform/teacher/teacherActionCenter.js | 6,8 | c | firstLoadTeacherCode.test.mjs (asserts model.projectGradeTransferUnits === projection's; Action Center calls actionCenterModel.projectGradeTransferUnits) (commit 205d28cf) | re-exports projectGradeTransferUnits so it loads with the Action Center |
| src/components/teacher/RepresentationAudit.jsx | 61,2 | d | accessibilityNamedControls.test.mjs "the lesson review dialog starts at level 2 and goes down one level at a time" (file listed) | h4 aria-level 3 plus comment |
| src/TeacherSidebar.jsx | 108 | c | comment only; districtProfile.test.mjs "a teacher tab with no switch is always there…" | comment updated for teacherTabOn |
| src/AssignmentQuestionEditor.jsx | 441 | d | accessibilityNamedControls.test.mjs "no screen gains a text field named only by its placeholder" (scans every screen) | repair textarea aria-label |
| src/platform/district/districtSettings.js | 1,68 | c | districtSettings.test.mjs: "the settings are a copy of the current district's profile, value for value", "with the real Web SDK, every shared settings name is the document it was before", "NOTHING THE BROWSER WRITES CHANGES…", "no claim, today's every sign-in, is no district…" (issueDistrictClaim off) | new browser module: first-load settings copy, shared settings accessor on today's paths, callerDistrict |
| functions/shared/sharedSettingsDocs.mjs | 1,195 | b | DISTRICT_TENANCY.readDistrictSettings and dualWriteDistrictSettings (off); sharedSettingsStep3.test.mjs "SWITCHES OFF: every server reference makes exactly today's calls…"; sharedSettingsDocs.test.mjs "each name reaches today's document and nothing else", "sharedSettingsPath answers the shared document, always…" | new path map and server accessor; the district-copy read and dual write sit behind the two switches |
| functions/shared/rosterExport.mjs | 1,202 | b | loaded by nothing (git grep: no importer in src/functions/scripts); rosterExport.test.mjs "the platform's exportIdFor refuses: no export ids are issued yet, so nothing is exported by default" | new OneRoster CSV writer |
| functions/shared/districtScope.mjs | 1,167 | b | not called by anything: only the constant DISTRICT_FIELD ('district') is imported, by districtTenancy.mjs; districtScope() is used only by scripts; districtScope.test.mjs | new scoped-access helper (report/enforce) |
| functions/lib/districtStamp.js | 1,44 | b | DISTRICT_TENANCY.stampNewWrites (off); districtStamping.test.mjs "as shipped the switch is off…", "off, the stamp hands back the very record it was given…", "with the switch off (as shipped) a wired writer writes what it always wrote" | CommonJS wrapper for districtStamper; at spine `63a8a01b` it passes the stamp's `options` (`{ stored }`) through |
| functions/lib/districtClaims.js | 1,32 | b | DISTRICT_TENANCY.issueDistrictClaim (off); districtSignInClaims.test.mjs "the switch is off as shipped, and off the claims are the very ones given", "off, as shipped: every sign-in path writes exactly the claims it wrote before" | CommonJS wrapper for signInClaims |

Files with 0 residual hunks (no rows): functions/platformFunctions.js, functions/lib/classroomStudentCheckpoints.js, functions/lib/assignmentKeyShadow.js.

##### Counts
- a: 13
- b: 16
- c: 83
- d: 11
- e: 0
- total: 123

### Group 3

#### Group 3: off-means-off ledger

| file | head lines | cat | evidence | what the hunk does |
| --- | --- | --- | --- | --- |
| functions/shared/disciplineTracker.mjs | 42,3 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | doc comment: form options now come from the district form |
| functions/shared/disciplineTracker.mjs | 51,0 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | drop formOption Tardy (moved to profile optionByViolation) |
| functions/shared/disciplineTracker.mjs | 62,0 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | drop formOption Dress Code (moved to profile) |
| functions/shared/disciplineTracker.mjs | 81,0 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | drop formOption ID Violation (moved to profile) |
| functions/shared/disciplineTracker.mjs | 108,0 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | drop formOption Electronic Device Collected (moved to profile) |
| functions/shared/disciplineTracker.mjs | 192,20 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | comment + requireForm() guard (throws with no form) |
| functions/shared/disciplineTracker.mjs | 213,2 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | doc comment for formOptionsFor |
| functions/shared/disciplineTracker.mjs | 216,5 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | DISTRICT_VIOLATION_FORM constant replaced by formOptionsFor(types, form) |
| functions/shared/disciplineTracker.mjs | 224 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | doc comment wording (period answer) |
| functions/shared/disciplineTracker.mjs | 226,4 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | districtFormPeriod takes the form; any period number mapped into form.periodOptions (8 today: same result) |
| functions/shared/disciplineTracker.mjs | 231,2 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | view/response URL builders take the form (same URL for current form) |
| functions/shared/disciplineTracker.mjs | 271,2 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | checkDistrictForm requires the form argument |
| functions/shared/disciplineTracker.mjs | 307 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | doc comment wording |
| functions/shared/disciplineTracker.mjs | 309,2 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | pendingFormSubmissions takes the form |
| functions/shared/disciplineTracker.mjs | 326 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | passes form to districtFormPeriod |
| functions/shared/disciplineTracker.mjs | 331 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | blocked message uses form.periodOptions.length ('1-8' today; pinned by the test's 'No class period (1-8)') |
| functions/shared/disciplineTracker.mjs | 336,0 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | drop categories from formOption |
| functions/shared/disciplineTracker.mjs | 346 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | options via formOptionsFor (same order/options) |
| functions/shared/disciplineTracker.mjs | 539,4 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | doc comment: district's own form; state none |
| functions/shared/disciplineTracker.mjs | 546 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | reportFormNote silent for state 'none' (only exists for a district with no form) |
| functions/shared/disciplineTracker.mjs | 559,3 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | doc comment for formTitle |
| functions/shared/disciplineTracker.mjs | 565 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | principalReport takes formTitle (server sends profile title, Campus Violation Tracker) |
| functions/shared/disciplineTracker.mjs | 567,2 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | formNote silent when no form title |
| functions/shared/disciplineTracker.mjs | 572 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | allSubmitted uses formNote |
| functions/shared/disciplineTracker.mjs | 577,3 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | report sentence names the form title from the profile (same text for the current district: test asserts "Campus Violation Tracker form") |
| functions/shared/disciplineTracker.mjs | 588 | c | D5 (decision log 3, item 14); tests/platform/disciplineTracker.test.mjs 'the current district's form is in its profile, and is exactly the form the program held before' (profile disciplineForm == old DISTRICT_VIOLATION_FORM + formOption map) | per-line note via formNote |
| functions/accountsFunctions.js | 8 | b | readDistrictSettings + dualWriteDistrictSettings OFF; tests/platform/sharedSettingsStep3.test.mjs 'SWITCHES OFF: every server reference makes exactly today's calls' | require getSharedSetting |
| functions/accountsFunctions.js | 11 | b | requestDistrictFromAccount OFF; tests/platform/studentSignInDistrict.test.mjs 'OFF: every PIN sign-in case makes exactly the database and sign-in calls it made before'; districtRequestDistrict.test.mjs 'as shipped both new switches are off' | require districtSignIn (requestDistrictFromAccountOn, settleRequestDistrictFromRecord) |
| functions/accountsFunctions.js | 36,2 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before' | import mintSignInToken, signInClaimsFor |
| functions/accountsFunctions.js | 262 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before'; requestDistrictFromAccount OFF; tests/platform/studentSignInDistrict.test.mjs 'OFF: every PIN sign-in case makes exactly the database and sign-in calls it made before'; districtRequestDistrict.test.mjs 'as shipped both new switches are off' | roster presence read also masks in `district` field |
| functions/accountsFunctions.js | 264,4 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before'; requestDistrictFromAccount OFF; tests/platform/studentSignInDistrict.test.mjs 'OFF: every PIN sign-in case makes exactly the database and sign-in calls it made before'; districtRequestDistrict.test.mjs 'as shipped both new switches are off' | roster presence returns district when record carries one (none do: stampNewWrites off) |
| functions/accountsFunctions.js | 281,10 | b | requestDistrictFromAccount OFF; tests/platform/studentSignInDistrict.test.mjs 'OFF: every PIN sign-in case makes exactly the database and sign-in calls it made before'; districtRequestDistrict.test.mjs 'as shipped both new switches are off' | readCanonicalStudentId helper (called only when requestDistrictFromAccount is on) |
| functions/accountsFunctions.js | 338,4 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before' | resolveSignedInRole: teacher staff record -> wanted claims (== nextClaims when off) |
| functions/accountsFunctions.js | 347 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before' | re-assign claims when district claim differs (wanted.district undefined when off) |
| functions/accountsFunctions.js | 349 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before' | assignClaims passes the staff record |
| functions/accountsFunctions.js | 373,7 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before' | Google student: wanted claims and district comparison; passes record |
| functions/accountsFunctions.js | 409,8 | b | requestDistrictFromAccount OFF; tests/platform/studentSignInDistrict.test.mjs 'OFF: every PIN sign-in case makes exactly the database and sign-in calls it made before'; districtRequestDistrict.test.mjs 'as shipped both new switches are off' | PIN sign-in decides district from roster record only when switch on |
| functions/accountsFunctions.js | 519 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before' | assignClaims passes the roster record |
| functions/accountsFunctions.js | 525 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before' | assignClaims passes the roster record |
| functions/accountsFunctions.js | 528 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before' | createCustomToken via mintSignInToken (claims unchanged when off) |
| functions/accountsFunctions.js | 1201 | b | readDistrictSettings + dualWriteDistrictSettings OFF; tests/platform/sharedSettingsStep3.test.mjs 'SWITCHES OFF: every server reference makes exactly today's calls' | courseProfiles read via getSharedSetting. Rewritten in round 28: see "Round 28" at the end |
| functions/accountsFunctions.js | 2046 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before'; districtSignInClaims.test.mjs 'every caller hands assignClaims the account's own record' | setTeacherAccess passes staff record |
| functions/accountsFunctions.js | 2085 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before'; districtSignInClaims.test.mjs 'every caller hands assignClaims the account's own record' | setAssignmentRepairerAccess passes staff record |
| functions/lib/familyOutreach.js | 50 | c | familyMessaging feature ON for current district + requestDistrictFromAccount OFF; tests/platform/districtRequestDistrict.test.mjs 'OFF (piece 3): the feature switches and family outreach's profile answer exactly as before'; districtFeatureGate.test.mjs 'Message a family: ... the current district is offered both'; familyOutreachServer.test.mjs 'open: the district's choices come from its district profile' | loadShared destructures 4 more modules |
| functions/lib/familyOutreach.js | 57,6 | c | familyMessaging feature ON for current district + requestDistrictFromAccount OFF; tests/platform/districtRequestDistrict.test.mjs 'OFF (piece 3): the feature switches and family outreach's profile answer exactly as before'; districtFeatureGate.test.mjs 'Message a family: ... the current district is offered both'; familyOutreachServer.test.mjs 'open: the district's choices come from its district profile' | import feature gate, connector catalog, districtProfile, districtTenancy |
| functions/lib/familyOutreach.js | 64 | c | familyMessaging feature ON for current district + requestDistrictFromAccount OFF; tests/platform/districtRequestDistrict.test.mjs 'OFF (piece 3): the feature switches and family outreach's profile answer exactly as before'; districtFeatureGate.test.mjs 'Message a family: ... the current district is offered both'; familyOutreachServer.test.mjs 'open: the district's choices come from its district profile' | sharedModules carries them |
| functions/lib/familyOutreach.js | 75,30 | c | familyMessaging feature ON for current district + requestDistrictFromAccount OFF; tests/platform/districtRequestDistrict.test.mjs 'OFF (piece 3): the feature switches and family outreach's profile answer exactly as before'; districtFeatureGate.test.mjs 'Message a family: ... the current district is offered both'; familyOutreachServer.test.mjs 'open: the district's choices come from its district profile' | districtProfile(auth): outreach profile from the request district's profile, text channel = familyMessaging switch, label from messaging connector; test stand-in hook |
| functions/lib/familyOutreach.js | 148 | c | familyMessaging feature ON for current district + requestDistrictFromAccount OFF; tests/platform/districtRequestDistrict.test.mjs 'OFF (piece 3): the feature switches and family outreach's profile answer exactly as before'; districtFeatureGate.test.mjs 'Message a family: ... the current district is offered both'; familyOutreachServer.test.mjs 'open: the district's choices come from its district profile' | openOutreach takes auth |
| functions/lib/familyOutreach.js | 152 | c | familyMessaging feature ON for current district + requestDistrictFromAccount OFF; tests/platform/districtRequestDistrict.test.mjs 'OFF (piece 3): the feature switches and family outreach's profile answer exactly as before'; districtFeatureGate.test.mjs 'Message a family: ... the current district is offered both'; familyOutreachServer.test.mjs 'open: the district's choices come from its district profile' | passes auth |
| functions/lib/familyOutreach.js | 183 | c | familyMessaging feature ON for current district + requestDistrictFromAccount OFF; tests/platform/districtRequestDistrict.test.mjs 'OFF (piece 3): the feature switches and family outreach's profile answer exactly as before'; districtFeatureGate.test.mjs 'Message a family: ... the current district is offered both'; familyOutreachServer.test.mjs 'open: the district's choices come from its district profile' | draftOutreach takes auth |
| functions/lib/familyOutreach.js | 185 | c | familyMessaging feature ON for current district + requestDistrictFromAccount OFF; tests/platform/districtRequestDistrict.test.mjs 'OFF (piece 3): the feature switches and family outreach's profile answer exactly as before'; districtFeatureGate.test.mjs 'Message a family: ... the current district is offered both'; familyOutreachServer.test.mjs 'open: the district's choices come from its district profile' | passes auth |
| functions/lib/familyOutreach.js | 273 | c | familyMessaging feature ON for current district + requestDistrictFromAccount OFF; tests/platform/districtRequestDistrict.test.mjs 'OFF (piece 3): the feature switches and family outreach's profile answer exactly as before'; districtFeatureGate.test.mjs 'Message a family: ... the current district is offered both'; familyOutreachServer.test.mjs 'open: the district's choices come from its district profile' | sendOutreachTexts takes auth |
| functions/lib/familyOutreach.js | 275 | c | familyMessaging feature ON for current district + requestDistrictFromAccount OFF; tests/platform/districtRequestDistrict.test.mjs 'OFF (piece 3): the feature switches and family outreach's profile answer exactly as before'; districtFeatureGate.test.mjs 'Message a family: ... the current district is offered both'; familyOutreachServer.test.mjs 'open: the district's choices come from its district profile' | passes auth |
| functions/lib/familyOutreach.js | 317 | c | familyMessaging feature ON for current district + requestDistrictFromAccount OFF; tests/platform/districtRequestDistrict.test.mjs 'OFF (piece 3): the feature switches and family outreach's profile answer exactly as before'; districtFeatureGate.test.mjs 'Message a family: ... the current district is offered both'; familyOutreachServer.test.mjs 'open: the district's choices come from its district profile' | logOutreachEmail takes auth |
| functions/lib/familyOutreach.js | 319 | c | familyMessaging feature ON for current district + requestDistrictFromAccount OFF; tests/platform/districtRequestDistrict.test.mjs 'OFF (piece 3): the feature switches and family outreach's profile answer exactly as before'; districtFeatureGate.test.mjs 'Message a family: ... the current district is offered both'; familyOutreachServer.test.mjs 'open: the district's choices come from its district profile' | passes auth |
| functions/lib/familyOutreach.js | 356 | c | familyMessaging feature ON for current district + requestDistrictFromAccount OFF; tests/platform/districtRequestDistrict.test.mjs 'OFF (piece 3): the feature switches and family outreach's profile answer exactly as before'; districtFeatureGate.test.mjs 'Message a family: ... the current district is offered both'; familyOutreachServer.test.mjs 'open: the district's choices come from its district profile' | export districtProfile and standInDistrictProfileForTest |
| src/components/teacher/PathCoverageAudit.jsx | 328 | d | commit caaab826 (a11y sweep, not drawn differently); tests/platform/accessibilityNamedControls.test.mjs (heading levels) | h3 "Path deployment status" gets aria-level=2 (screen-reader only) |
| src/components/teacher/PathCoverageAudit.jsx | 357 | d | commit caaab826 (a11y sweep, not drawn differently); tests/platform/accessibilityNamedControls.test.mjs (heading levels) | h3 "Accommodation delivery by tool" gets aria-level=2 (screen-reader only) |
| src/components/teacher/PathCoverageAudit.jsx | 427 | d | commit caaab826 (a11y sweep, not drawn differently); tests/platform/accessibilityNamedControls.test.mjs (heading levels) | h3 "What coverage means now" gets aria-level=2 (screen-reader only) |
| src/components/teacher/PathCoverageAudit.jsx | 441 | d | commit caaab826 (a11y sweep, not drawn differently); tests/platform/accessibilityNamedControls.test.mjs (heading levels) | h3 "Assessment publication coverage" gets aria-level=2 (screen-reader only) |
| src/components/teacher/PathCoverageAudit.jsx | 492 | d | commit caaab826 (a11y sweep, not drawn differently); tests/platform/accessibilityNamedControls.test.mjs (heading levels) | h3 "My Math Path content coverage" gets aria-level=2 (screen-reader only) |
| src/components/teacher/PathCoverageAudit.jsx | 540 | d | commit caaab826 (a11y sweep, not drawn differently); tests/platform/accessibilityNamedControls.test.mjs (heading levels) | h3 "Activate built-in Path content" gets aria-level=2 (screen-reader only) |
| src/components/teacher/PathCoverageAudit.jsx | 706 | d | commit caaab826 (a11y sweep, not drawn differently); tests/platform/accessibilityNamedControls.test.mjs (heading levels) | h3 "Why won't this skill start?" gets aria-level=2 (screen-reader only) |
| src/components/teacher/PathCoverageAudit.jsx | 766 | d | commit caaab826 (a11y sweep, not drawn differently); tests/platform/accessibilityNamedControls.test.mjs (heading levels) | h3 "Coverage has never been computed" gets aria-level=2 (screen-reader only) |
| src/components/teacher/PathCoverageAudit.jsx | 821 | d | commit caaab826 (a11y sweep, not drawn differently); tests/platform/accessibilityNamedControls.test.mjs (heading levels) | h3 "By standard" gets aria-level=2 (screen-reader only) |
| src/app/teacher/useTeacherActionCenterData.js | 4 | c | commit 205d28cf (first-load room); tests/platform/firstLoadTeacherCode.test.mjs lines 186-210 pin each line | doc comment |
| src/app/teacher/useTeacherActionCenterData.js | 89 | c | commit 205d28cf (first-load room); tests/platform/firstLoadTeacherCode.test.mjs lines 186-210 pin each line | projection no longer waits on teacherKit |
| src/app/teacher/useTeacherActionCenterData.js | 92,4 | c | commit 205d28cf (first-load room); tests/platform/firstLoadTeacherCode.test.mjs lines 186-210 pin each line | return loading until Action Center model loaded |
| src/app/teacher/useTeacherActionCenterData.js | 100 | c | commit 205d28cf (first-load room); tests/platform/firstLoadTeacherCode.test.mjs lines 186-210 pin each line | projectGradeTransferUnits from actionCenterModel |
| src/app/teacher/useTeacherActionCenterData.js | 105 | c | commit 205d28cf (first-load room); tests/platform/firstLoadTeacherCode.test.mjs lines 186-210 pin each line | same |
| src/app/teacher/useTeacherActionCenterData.js | 109 | c | commit 205d28cf (first-load room); tests/platform/firstLoadTeacherCode.test.mjs lines 186-210 pin each line | memo deps |
| src/app/teacher/useTeacherActionCenterData.js | 191,4 | c | commit 205d28cf (first-load room); tests/platform/firstLoadTeacherCode.test.mjs lines 186-210 pin each line | export history not requested until model loaded (timing: starts after model arrives, not in parallel) |
| src/app/teacher/useTeacherActionCenterData.js | 210 | c | commit 205d28cf (first-load room); tests/platform/firstLoadTeacherCode.test.mjs lines 186-210 pin each line | effect deps include Boolean(actionCenterModel) |
| src/LoginScreen.css | 72 | a | #47 (commits 6a42aaa5, 4c72f240) | panel gradient corner #2f6bff -> #1f52c4 |
| src/LoginScreen.css | 130 | a | #47 (commits 6a42aaa5, 4c72f240) | subhead colour 86% white -> inherit (white) |
| src/LoginScreen.css | 148 | a | #47 (commits 6a42aaa5, 4c72f240) | points colour 90% white -> inherit (white) |
| src/LoginScreen.css | 159 | a | #47 (commits 6a42aaa5, 4c72f240) | tick circles 18% -> 10% white |
| src/LoginScreen.css | 559,3 | d | commit d8944895; tests/platform/accessibilityNamedControls.test.mjs lines 334-336 (.mm-login__brand not display:none on narrow) | comment for below |
| src/LoginScreen.css | 563,10 | d | commit d8944895; tests/platform/accessibilityNamedControls.test.mjs lines 334-336 | brand panel on phone: visually-hidden clip instead of display:none (keeps h1 for screen readers, nothing drawn) |
| functions/functionsCommon.js | 10,2 | b | readDistrictSettings + dualWriteDistrictSettings OFF; tests/platform/sharedSettingsStep3.test.mjs 'SWITCHES OFF: every server reference makes exactly today's calls'; issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before' | require getSharedSetting and signInClaimsFor |
| functions/functionsCommon.js | 498,40 | c | district FEATURE switches all ON for current district; tests/platform/districtFeatureGate.test.mjs 'with the district's own switches, every callable behind one gets past it' + 'a callable cannot leave its caller out of the check' | districtFeatureEnabled / requireDistrictFeature / withDistrictRefusals helpers |
| functions/functionsCommon.js | 586,17 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before'; districtSignInClaims.test.mjs 'only assignClaims and mintSignInToken reach the sign-in service's claims' | assignClaims(uid, claims, record) via signInClaimsFor; new mintSignInToken |
| functions/functionsCommon.js | 1316 | b | readDistrictSettings + dualWriteDistrictSettings OFF; tests/platform/sharedSettingsStep3.test.mjs 'SWITCHES OFF: every server reference makes exactly today's calls' | classSchedule read via getSharedSetting |
| functions/functionsCommon.js | 1420,2 | b | issueDistrictClaim OFF; tests/platform/districtSignInClaims.test.mjs 'the switch is off as shipped, and off the claims are the very ones given' + 'off, as shipped: every sign-in path writes exactly the claims it wrote before' | export mintSignInToken, signInClaimsFor |
| functions/functionsCommon.js | 1456,2 | c | tests/platform/districtFeatureGate.test.mjs | export districtFeatureEnabled, requireDistrictFeature |
| src/components/teacher/next/teacherNext.css | 23,10 | d | commit caaab826; tests/platform/accessibilityNamedControls.test.mjs lines 456-464 (scroll-padding) | scroll-padding so focused controls clear top bar/rail (only scroll target, nothing drawn) |
| src/components/teacher/next/teacherNext.css | 43,3 | a | #39 (owner review item 8, commit d79bcbc6) | rail width 76px -> calc(76*--mm-px) (identical at 100% text) |
| src/components/teacher/next/teacherNext.css | 65,4 | a | owner's unnumbered yes 'yes add the high-contrast outline' 2026-12-10, recorded in docs/commercial/owner-decisions.md line 29 and lanes/accessibility.md line 148; commit 4e17a2e4; accessibilityNamedControls.test.mjs lines 477-481 | forced-colors only: outline on rail "More" summary |
| src/components/teacher/next/teacherNext.css | 215,2 | d | commit caaab826; tests/platform/accessibilityNamedControls.test.mjs lines 446-451 | .tn-top__place on phone visually hidden instead of display:none (keeps h1) |
| src/app/teacher/controls/assignmentLibraryControls.js | 6 | c | refactor through browser accessor (same setDoc, same doc); tests/platform/districtSettings.test.mjs 'NOTHING THE BROWSER WRITES CHANGES: each write is the call it replaces' + 'every browser file that reached a shared settings document reaches the same one through the accessor'; bytes covered by #41 | drop setDoc import |
| src/app/teacher/controls/assignmentLibraryControls.js | 13 | c | refactor through browser accessor (same setDoc, same doc); tests/platform/districtSettings.test.mjs 'NOTHING THE BROWSER WRITES CHANGES: each write is the call it replaces' + 'every browser file that reached a shared settings document reaches the same one through the accessor'; bytes covered by #41 | import writeSharedSetting |
| src/app/teacher/controls/assignmentLibraryControls.js | 22 | c | refactor through browser accessor (same setDoc, same doc); tests/platform/districtSettings.test.mjs 'NOTHING THE BROWSER WRITES CHANGES: each write is the call it replaces' + 'every browser file that reached a shared settings document reaches the same one through the accessor'; bytes covered by #41 | assignmentFolders write via writeSharedSetting |
| src/app/teacher/controls/assignmentLibraryControls.js | 207 | c | refactor through browser accessor (same setDoc, same doc); tests/platform/districtSettings.test.mjs 'NOTHING THE BROWSER WRITES CHANGES: each write is the call it replaces' + 'every browser file that reached a shared settings document reaches the same one through the accessor'; bytes covered by #41 | grading periods write via writeSharedSetting |
| src/tools/complexPlane/ComplexPlaneLab.jsx | 31,26 | a | #1 (blue/purple) and #39 (red/green); commits 2d338a27, 650496a5, 56bd9858; tests/platform/accessibilityNamedControls.test.mjs (DARK_PLANE_COLORS) | dark-theme colour map + page-theme hook |
| src/tools/complexPlane/ComplexPlaneLab.jsx | 62 | a | #1, #39 | ComplexVisual reads page theme |
| src/tools/complexPlane/ComplexPlaneLab.jsx | 67 | a | #1, #39 | value colours mapped through planeColor in dark theme |
| src/components/teacher/teamsFailureNotices.css | 2 | a | #39 (owner review item 8, commit d79bcbc6); tests/platform/accessibilityNamedControls.test.mjs | notices grid column minmax(0,1fr) (reflow at 200% text) |
| src/components/teacher/teamsFailureNotices.css | 9 | a | #39 (owner review item 8, commit d79bcbc6); tests/platform/accessibilityNamedControls.test.mjs | kinds toggle flex-wrap (reflow at 200% text) |
| src/components/teacher/teamsFailureNotices.css | 29 | a | #39 (owner review item 8, commit d79bcbc6); tests/platform/accessibilityNamedControls.test.mjs | message input/textarea min-height 24px |
| src/components/teacher/StudentResponseInspector.jsx | 4 | a | #6 (commit d162575a); tests/platform/accessibleDialog.test.mjs | import useEscapeThatAsks |
| src/components/teacher/StudentResponseInspector.jsx | 31,2 | a | #6 (commit d162575a); tests/platform/accessibleDialog.test.mjs | Escape handler that asks first when note/score typed |
| src/components/teacher/StudentResponseInspector.jsx | 40 | a | #6 (commit d162575a); tests/platform/accessibleDialog.test.mjs | Dialog closes on Escape (not while busy) |
| functions/shared/latePassStore.mjs | 90 | b | readDistrictSettings + dualWriteDistrictSettings OFF; tests/platform/sharedSettingsStep3.test.mjs 'SWITCHES OFF: every server reference makes exactly today's calls' | import sharedSettingsDocs |
| functions/shared/latePassStore.mjs | 449 | b | readDistrictSettings + dualWriteDistrictSettings OFF; tests/platform/sharedSettingsStep3.test.mjs 'SWITCHES OFF: every server reference makes exactly today's calls' (pinned: latePassStore txGet gradingPeriods) | spendLatePass tx read of gradingPeriods via accessor |
| functions/shared/latePassStore.mjs | 834 | b | readDistrictSettings + dualWriteDistrictSettings OFF; tests/platform/sharedSettingsStep3.test.mjs 'SWITCHES OFF: every server reference makes exactly today's calls' (pinned: latePassStore get gradingPeriods) | class summary read of gradingPeriods via accessor |
| src/platform/gradeTransfer/gradeTransferPackage.js | 16,5 | c | default writer = teamsCsv, default words; tests/platform/gradeTransferPackageWriter.test.mjs 'with no writer given, each file is the TEAMS import file and the manifest is unchanged' | buildGradebookZip takes optional fileText writer and manifest words |
| src/platform/gradeTransfer/gradeTransferPackage.js | 22,2 | c | default writer = teamsCsv, default words; tests/platform/gradeTransferPackageWriter.test.mjs 'with no writer given, each file is the TEAMS import file and the manifest is unchanged' | manifest and file bodies use the options |
| src/components/teacher/AttendanceHistoryPanel.jsx | 291 | a | #39 (owner review item 8, commit d79bcbc6); tests/platform/accessibilityNamedControls.test.mjs line 424 | "Show history" button minHeight 24 |
| src/components/teacher/AttendanceHistoryPanel.jsx | 301 | d | commit caaab826; tests/platform/accessibilityNamedControls.test.mjs 'the teacher screens the sweep fixed name every text field' (FIXED_FIELD_SCREENS) | reason input gets aria-label |
| src/ClassroomManagerV2.jsx | 773 | d | commits caaab826, 5098ffbc; tests/platform/accessibilityNamedControls.test.mjs empty <th> check (line 186) | empty actions <th> gets visually hidden "Actions" |
| src/ClassroomManagerV2.jsx | 1202 | d | commits caaab826, 5098ffbc; tests/platform/accessibilityNamedControls.test.mjs empty <th> check (line 186) | empty actions <th> gets visually hidden "Actions" |
| functions/lib/weeklyPathFreezeInputs.js | 30 | b | readDistrictSettings + dualWriteDistrictSettings OFF; tests/platform/sharedSettingsStep3.test.mjs 'SWITCHES OFF: every server reference makes exactly today's calls' | require getSharedSetting |
| functions/lib/weeklyPathFreezeInputs.js | 47 | b | readDistrictSettings + dualWriteDistrictSettings OFF; tests/platform/sharedSettingsStep3.test.mjs 'SWITCHES OFF: every server reference makes exactly today's calls' (pinned: weeklyPathFreezeInputs get weeklyPathGoals) | weeklyPathGoals read via getSharedSetting |
| src/dev/MathToolsLab.jsx | 122,2 | d | commit 1e6600cb; tests/platform/accessibilityNamedControls.test.mjs lines 293-298 | bench h1 gets aria-level=3 (screen reader only) |
| src/components/liveChallenge/LiveChallengeTeacher.jsx | 322 | a | #39 (owner review item 8, commit d79bcbc6); tests/platform/accessibilityNamedControls.test.mjs line 419 | audio mix sliders minHeight 24 |
| src/RelationshipModel.jsx | 243 | d | commit caaab826; tests/platform/accessibilityNamedControls.test.mjs 'no screen gains a text field named only by its placeholder' (file not in fixtures/placeholderOnlyFields.json) | origin-meaning textarea gets aria-label |
| functions/shared/districtFeatures.mjs | 31,9 | c | feature switches ON for current district (districtProfileData.mjs lmsSync:true, aiAssist:true); tests/platform/districtLmsGate.test.mjs 'on for the current district'; districtLaterScreens.test.mjs line 52 | new feature switches lmsSync and aiAssist |
| src/platform/district/districtLaterScreens.js | 1,52 (added) | c | aiAssist:true for current district; tests/platform/districtLaterScreens.test.mjs (line 52 'on for the current district') | later-loaded screen gate for AI build/repair |
| functions/shared/rosterReport.mjs | 1,514 (added) | b | code loaded by no deployed function (only scripts/report-roster-file.mjs; catalog lists it as a string); #30 report-only; tests/platform/rosterReport.test.mjs 'it is a report ... the module can reach no database' | roster comparison report (pure) |
| functions/shared/rosterContract.mjs | 1,257 (added) | c | pure module (no Firestore) loaded via districtConnectorCatalog.mjs rosterSystemOf; tests/platform/rosterContract.test.mjs 'nothing changes for the current district: its rosters are kept by hand' | rostering contract definitions |
| functions/shared/districtRecord.mjs | 1,199 (added) | b | code loaded by nothing deployed: only functions/lib/districtRecords.js (itself loaded by nothing) and scripts/lib/*; tests/platform/districtRecord.test.mjs | district record <-> profile shape and validation |
| functions/lib/districtSignIn.js | 1,18 (added) | b | requestDistrictFromAccount OFF; tests/platform/studentSignInDistrict.test.mjs 'OFF: every PIN sign-in case makes exactly the database and sign-in calls it made before'; districtRequestDistrict.test.mjs 'as shipped both new switches are off' | re-exports requestDistrictFromAccountOn / settleRequestDistrictFromRecord |

Total hunks: 122. Counts: (a) 17, (b) 29, (c) 58, (d) 18, (e) 0

Files with 0 residual hunks (nothing to classify): functions/shared/studentAssignmentOverrideStore.mjs, functions/liveChallengeFunctions.js, functions/lib/classroomReconcileRuns.js, functions/classroomSectionForceEntry.js.

### Group 4

#### Group 4: off-means-off ledger

Paths are relative to the repository. Tests are under tests/platform/ unless another path is given. FG = tests/platform/districtFeatureGate.test.mjs. SS3 = tests/platform/sharedSettingsStep3.test.mjs, test "SWITCHES OFF: every server reference makes exactly today's calls and gets today's answer" (its PINNED list names each reference). ANC = tests/platform/accessibilityNamedControls.test.mjs.

Three files in the list have 0 residual hunks and get no rows: functions/shared/rewardGrantStore.mjs, functions/lib/reviewMyWork.js, functions/lib/classroomPushQueue.js.

##### functions/classroomFunctions.js

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| functions/classroomFunctions.js | +96,2 | c | FG (imports only) | imports requireDistrictFeature and districtFeatureEnabled |
| functions/classroomFunctions.js | +388 | b | issueDistrictClaim OFF; districtSignInClaims.test.mjs (signInClaimsFor returns the claims it was given when off) | linkGoogleAccount passes the roster record to assignClaims |
| functions/classroomFunctions.js | +398 | c | lmsSync ON for the current district (districtProfileData.mjs); FG "with the district's own switches, every callable behind one gets past it"; districtLmsGate.test.mjs "on for the current district"; commit 696841cb (item 18, D3/D6) | getGoogleAuthUrl: lmsSync check after requireTeacher |
| functions/classroomFunctions.js | +463 | c | same as +398 | getClassroomConnectionStatus: lmsSync check |
| functions/classroomFunctions.js | +472 | c | same as +398 | getGoogleClassroomDiagnostics: lmsSync check |
| functions/classroomFunctions.js | +556 | c | same as +398 | listGoogleCourses: lmsSync check |
| functions/classroomFunctions.js | +563 | c | same as +398 | listClassroomStudents: lmsSync check |
| functions/classroomFunctions.js | +659 | c | same as +398 | listClassroomCourseMappings: lmsSync check |
| functions/classroomFunctions.js | +687 | c | same as +398 | saveClassroomCourseMapping: lmsSync check |
| functions/classroomFunctions.js | +729 | c | same as +398 | listClassroomRosterLinks: lmsSync check |
| functions/classroomFunctions.js | +791 | c | same as +398 | linkStudentToClassroom: lmsSync check |
| functions/classroomFunctions.js | +859 | c | same as +398 | linkClassroomRosterBatch: lmsSync check |
| functions/classroomFunctions.js | +1021 | c | same as +398 | ensureClassroomTopics: lmsSync check |
| functions/classroomFunctions.js | +1075,4 | d | kept by the lead on 2026-12-11 under the principle of decision 49; reported to the owner the same day (the rules lane adds it to refusedBeforeReading.test.mjs) | storeLessonNotesPdf: the teacher check moved ahead of the input checks by commit 696841cb without being named |
| functions/classroomFunctions.js | +1206 | c | same as +398 | publishClassroomMaterial: lmsSync check |
| functions/classroomFunctions.js | +1566 | c | same as +398; FG "publishing an assignment: a teacher in a district with no LMS is refused before the assignment is read" | publishAssignmentBatch: lmsSync check |
| functions/classroomFunctions.js | +1715 | c | same as +398 | updateAssignmentClassroomPublications: lmsSync check |
| functions/classroomFunctions.js | +1937 | c | same as +398 | repairClassroomAssignmentPublications: lmsSync check |
| functions/classroomFunctions.js | +2569 | c | same as +398 | inspectClassroomPublication: lmsSync check |
| functions/classroomFunctions.js | +2673 | c | same as +398 | removeAssignmentClassroomPackage: lmsSync check |
| functions/classroomFunctions.js | +2819 | c | same as +398 | listPublishedAssignments: lmsSync check |
| functions/classroomFunctions.js | +2889 | c | same as +398 | listClassroomGradeSyncs: lmsSync check |
| functions/classroomFunctions.js | +2937 | c | same as +398 | retryClassroomGradeSync: lmsSync check |
| functions/classroomFunctions.js | +2996 | c | same as +398 | retryAllClassroomGradeSyncs: lmsSync check |
| functions/classroomFunctions.js | +4015 | c | lmsSync ON; FG "a scheduled job behind a switch does nothing when it is off, and its work when it is on" | queueClassroomGradeCheckpoints returns early when lmsSync is off |

##### functions/lib/disciplineFormBatch.js

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| functions/lib/disciplineFormBatch.js | +2 | b | readDistrictSettings / dualWriteDistrictSettings OFF; SS3 | requires the shared settings accessor |
| functions/lib/disciplineFormBatch.js | +9 | c | comment only | header comment: "DeSoto ISD's ... form" becomes "the district's own conduct form" |
| functions/lib/disciplineFormBatch.js | +12,7 | c | comment only | comment: the form is the district's setting and optional |
| functions/lib/disciplineFormBatch.js | +52,13 | c | form = profile setting equal to the old constant: disciplineTracker.test.mjs "the current district's form is in its profile, and is exactly the form the program held before it moved there"; disciplineFormBatch.test.mjs "the form a run posts to is the district profile's" and "a new tap waits for the district's form" | adds districtDisciplineForm() (reads the profile) and newIncidentFormState (pending with a form, none without) |
| functions/lib/disciplineFormBatch.js | +74 | b | readDistrictSettings OFF; SS3 (pinned "disciplineFormBatch.js get familyMessaging") | familyMessaging doc read through getSharedSetting |
| functions/lib/disciplineFormBatch.js | +97 | c | disciplineTracker.test.mjs form pin; disciplineFormBatch.test.mjs | readLiveForm takes districtForm |
| functions/lib/disciplineFormBatch.js | +99 | c | disciplineTracker.test.mjs (districtFormViewUrl(FORM) is the old URL) | view URL from the passed form |
| functions/lib/disciplineFormBatch.js | +101 | c | disciplineTracker.test.mjs; disciplineFormBatch.test.mjs "a changed district form stops the batch" | checkDistrictForm is given the form |
| functions/lib/disciplineFormBatch.js | +122,2 | c | comment only | doc comment for the districtForm parameter |
| functions/lib/disciplineFormBatch.js | +126 | c | disciplineFormBatch.test.mjs | submitDisciplineForms takes an optional districtForm |
| functions/lib/disciplineFormBatch.js | +127,0 | c | disciplineFormBatch.test.mjs (every run test) | loadShared() moved below the form check (deletion side) |
| functions/lib/disciplineFormBatch.js | +129,3 | c | current district has a form (disciplineTracker.test.mjs pin); disciplineFormBatch.test.mjs "a district with no form: a run reads nothing, writes nothing and posts nowhere" | reads the form; with none returns {noForm:true} early |
| functions/lib/disciplineFormBatch.js | +152 | b | readDistrictSettings OFF; SS3 (pinned "disciplineFormBatch.js get classSchedule") | classSchedule read through getSharedSetting |
| functions/lib/disciplineFormBatch.js | +155 | c | disciplineFormBatch.test.mjs "after the period ends, each student gets one response with every category they had" | pendingFormSubmissions is given the form |
| functions/lib/disciplineFormBatch.js | +182,2 | b | readLiveForm part (c) disciplineFormBatch.test.mjs; write through setSharedSetting: dualWriteDistrictSettings OFF, SS3 (pinned "disciplineFormBatch.js set disciplineForm merge") | live form read with the form; disciplineStatus/form written through setSharedSetting |
| functions/lib/disciplineFormBatch.js | +200 | c | disciplineTracker.test.mjs formOptionsFor assertions (same checkboxes in form order) | checkbox options from formOptionsFor(types, form) |
| functions/lib/disciplineFormBatch.js | +203 | c | disciplineTracker.test.mjs (districtFormResponseUrl(FORM) is the old URL) | response URL from the form |
| functions/lib/disciplineFormBatch.js | +239 | c | disciplineFormBatch.test.mjs imports both new exports | exports districtDisciplineForm and newIncidentFormState |

##### src/components/teacher/PathSimulator.jsx

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| src/components/teacher/PathSimulator.jsx | +628 | d | ANC "the sections of a screen that sits under the page title are level 2, not level 3" (lists PathSimulator.jsx); commit caaab826 | aria-level=2 on a section heading (drawn the same) |
| src/components/teacher/PathSimulator.jsx | +641 | d | same | aria-level=2 heading |
| src/components/teacher/PathSimulator.jsx | +862 | d | ANC "no screen gains a text field named only by its placeholder"; commit caaab826 | aria-label "Snapshot name" on a text field |
| src/components/teacher/PathSimulator.jsx | +891 | d | ANC heading-level test | aria-level=2 heading |
| src/components/teacher/PathSimulator.jsx | +902 | d | ANC heading-level test | aria-level=2 heading |
| src/components/teacher/PathSimulator.jsx | +941 | d | ANC heading-level test | aria-level=2 heading |
| src/components/teacher/PathSimulator.jsx | +985 | d | ANC heading-level test | aria-level=2 heading |
| src/components/teacher/PathSimulator.jsx | +1001 | d | ANC heading-level test | aria-level=2 heading |
| src/components/teacher/PathSimulator.jsx | +1036 | d | ANC heading-level test | aria-level=2 heading |
| src/components/teacher/PathSimulator.jsx | +1118 | d | ANC heading-level test | aria-level=2 heading |
| src/components/teacher/PathSimulator.jsx | +1165 | d | ANC heading-level test | aria-level=2 heading |
| src/components/teacher/PathSimulator.jsx | +1182 | d | ANC heading-level test | aria-level=2 heading |

##### functions/authoringFunctions.js

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| functions/authoringFunctions.js | +8 | b | readDistrictSettings OFF; SS3 | requires getSharedSetting |
| functions/authoringFunctions.js | +71 | c | FG (import only) | imports requireDistrictFeature |
| functions/authoringFunctions.js | +251,2 | c | aiAssist ON for the current district; FG "with the district's own switches ... gets past it"; districtLaterScreens.test.mjs "AI assistance is a switch ... on for the current district" | runAssignmentAiRequest checks aiAssist after requireTeacher |
| functions/authoringFunctions.js | +584,3 | a | decision 49; tests/integration/callableBoundaries/refusedBeforeReading.test.mjs (previewAssignmentContentUpgrade) | requireTeacher before the assignment is read |
| functions/authoringFunctions.js | +671,3 | a | decision 49; refusedBeforeReading.test.mjs (commitAssignmentContentUpgrade) | requireTeacher first |
| functions/authoringFunctions.js | +877 | b | readDistrictSettings OFF; SS3 (pinned "authoringFunctions.js get serverGrading") | serverGrading read through getSharedSetting |
| functions/authoringFunctions.js | +1032,3 | a | decision 49; refusedBeforeReading.test.mjs (previewRecoveryContentUpgrade) | requireTeacher first |
| functions/authoringFunctions.js | +1064,3 | a | decision 49; refusedBeforeReading.test.mjs (commitRecoveryContentUpgrade) | requireTeacher first |
| functions/authoringFunctions.js | +1237,3 | a | decision 49; refusedBeforeReading.test.mjs (previewTeacherQuestionRepair) | requireTeacher first |
| functions/authoringFunctions.js | +1296,3 | a | decision 49; refusedBeforeReading.test.mjs (commitTeacherQuestionRepair) | requireTeacher first |
| functions/authoringFunctions.js | +1462 | b | readDistrictSettings OFF; SS3 (second pinned serverGrading reference) | serverGrading read through getSharedSetting |

##### src/platform/teacher/nextView/homeModel.js

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| src/platform/teacher/nextView/homeModel.js | +27 | c | newTeacherViewDistrict.test.mjs "districtSwitchOn answers for the district" | imports districtSwitchOn |
| src/platform/teacher/nextView/homeModel.js | +240,2 | c | newTeacherViewDistrict.test.mjs "Home's gradebook card: the sync's for a district with it..." | adds the families-card text for a district without failure notices |
| src/platform/teacher/nextView/homeModel.js | +326,2 | c | same | buildHomeJobs takes optional switches (default: current district) |
| src/platform/teacher/nextView/homeModel.js | +329,2 | c | gradebookSync and failureNotices ON for the current district; same test | reads the two switches |
| src/platform/teacher/nextView/homeModel.js | +355,4 | c | same test: with the sync the card is still label TEAMS, target {tab gradeTransfer, allClasses} | without gradebookSync the card is "Grade export"; with it, unchanged |
| src/platform/teacher/nextView/homeModel.js | +377,2 | c | same test: families line and hint still name failure notices for the current district | families card text depends on failureNotices |

##### src/platform/teacher/nextView/districtWords.js

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| src/platform/teacher/nextView/districtWords.js | +4,8 | c | comment only | header comment: words come from the district profile |
| src/platform/teacher/nextView/districtWords.js | +14 | c | comment only | drops a plan reference from the comment |
| src/platform/teacher/nextView/districtWords.js | +16,6 | c | newTeacherViewDistrict.test.mjs "the district's words on the new view are its profile's" (asserts DISTRICT_WORDS equals {TEAMS, marking period, 70}) | districtWords(profile); gradebookName from profile.gradebook.name |
| src/platform/teacher/nextView/districtWords.js | +23 | c | same test | termName from the profile |
| src/platform/teacher/nextView/districtWords.js | +25 | c | same test | passingGrade from profile.settings.passingScore |
| src/platform/teacher/nextView/districtWords.js | +27,2 | c | same test | DISTRICT_WORDS = districtWords() |

##### functions/testCycleFunctions.js

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| functions/testCycleFunctions.js | +8 | b | readDistrictSettings OFF; SS3 | requires getSharedSetting |
| functions/testCycleFunctions.js | +173,27 | a | decision 43; tests/integration/secureExamNavigation.test.mjs (commit abab881d) | createSecureExamSession: only the student's own staff or the root admin may set a practice test |
| functions/testCycleFunctions.js | +1487 | b | readDistrictSettings OFF; SS3 (pinned "testCycleFunctions.js get classSchedule") | bell schedule read through getSharedSetting |
| functions/testCycleFunctions.js | +1607,2 | c | testCycleClassSittingsWiring.test.mjs "the write is create-if-absent ..." (matches the sittingRef form) | sitting reference held in a variable before create (the stamp around it is stripped) |
| functions/testCycleFunctions.js | +4608,3 | a | decision 49; refusedBeforeReading.test.mjs (previewTestCycleSecureItems) | requireTeacher first |
| functions/testCycleFunctions.js | +4731,3 | a | decision 49; refusedBeforeReading.test.mjs (gradeTestCyclePreviewItem) | requireTeacher first |

##### functions/shared/districtProfileData.mjs

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| functions/shared/districtProfileData.mjs | +19,6 | c | comment only (records decision Q12/D1) | comment: the current district's id is permanent |
| functions/shared/districtProfileData.mjs | +31 | b | read only by districtRecord.mjs, i.e. by functions/lib/districtRecords.js (loaded by nothing) and the record-writer scripts (G2, not run); districtRecord.test.mjs | adds shortName 'DeSoto' |
| functions/shared/districtProfileData.mjs | +46,2 | c | newTeacherViewDistrict.test.mjs words test (gradebookName is still 'TEAMS') | gradebook name 'TEAMS' in the profile |
| functions/shared/districtProfileData.mjs | +118,31 | c | disciplineTracker.test.mjs "the current district's form ... is exactly the form the program held before" | the conduct form moves into settings.disciplineForm with its old values |
| functions/shared/districtProfileData.mjs | +158,2 | c | districtLmsGate.test.mjs "the switch follows the connector: on for the current district"; districtLaterScreens.test.mjs "AI assistance ... on for the current district" | lmsSync and aiAssist switched on |

##### src/ClassroomSync.jsx

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| src/ClassroomSync.jsx | +351 | d | ANC "no table in a screen has a header cell with nothing in it"; commit caaab826 | empty header gets visually hidden "Actions" |
| src/ClassroomSync.jsx | +362 | d | ANC "no screen gains a text field named only by its placeholder" | aria-label on the student ID field |
| src/ClassroomSync.jsx | +431,2 | d | same | aria-labels on the material title and link fields |
| src/ClassroomSync.jsx | +531 | d | ANC empty-header test | visually hidden "Actions" header |

##### src/services/myTeamsGradesService.js

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| src/services/myTeamsGradesService.js | +20 | c | myTeamsGradesClient.test.mjs (asserts the import) | imports nothingWhenDistrictHasNone |
| src/services/myTeamsGradesService.js | +24,7 | c | comment only | comment |
| src/services/myTeamsGradesService.js | +33 | c | studentGradebookView ON for the current district (no such refusal arrives); myTeamsGradesClient.test.mjs: only a districtFeatureOff refusal becomes null, every other error is thrown on unchanged | getMyTeamsGrades call catches the district-off refusal as "nothing to show" |

##### src/components/teacher/next/PointsAndPasses.jsx

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| src/components/teacher/next/PointsAndPasses.jsx | +32,0 | c | districtSettings.test.mjs | drops the doc/getDoc import |
| src/components/teacher/next/PointsAndPasses.jsx | +45 | c | districtSettings.test.mjs | imports readSharedSetting |
| src/components/teacher/next/PointsAndPasses.jsx | +50 | c | districtSettings.test.mjs "a read is getDoc of the same document" and "every browser file that reached a shared settings document reaches the same one" (names this line) | gradingPeriods read through readSharedSetting (getDoc of the same reference) |

##### src/components/teacher/AssignmentHub.jsx

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| src/components/teacher/AssignmentHub.jsx | +405,5 | d | ANC (the AssignmentHub focus test, around line 506); commit caaab826 | focus goes to the progress heading when Show progress goes away |
| src/components/teacher/AssignmentHub.jsx | +439,2 | d | ANC drawer-header role test (around line 305); commit a72db6f8 | dialog header role="none" (not a second banner) |
| src/components/teacher/AssignmentHub.jsx | +527 | d | ANC focus test | progress heading tabIndex=-1 so it can take focus |

##### functions/shared/familyOutreachDistrict.mjs

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| functions/shared/familyOutreachDistrict.mjs | +10,10 | c | comment only | comment: the district is described once, in its profile |
| functions/shared/familyOutreachDistrict.mjs | +53,3 | c | familyOutreachServer.test.mjs (around line 512: the current district's channels are still 'Text (SchoolStatus)', 'Email (Outlook)'); familyOutreach.test.mjs "the current district's outreach profile is exactly what it was". The browser takes the label from the server | the default text label becomes 'Text'; the server adds the connector's name |
| functions/shared/familyOutreachDistrict.mjs | +153,27 | c | same tests; FG "Message a family: ... the current district is offered both" | outreachChoicesFromDistrict: time zone, pass mark, gradebook word and text channel from the profile |

##### src/components/teacher/next/TeacherTopBar.jsx

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| src/components/teacher/next/TeacherTopBar.jsx | +52,2 | d | ANC (TeacherTopBar test around line 489: "the menu listens for focus moving"); commit caaab826 | account menu closes when keyboard focus leaves it |
| src/components/teacher/next/TeacherTopBar.jsx | +57,3 | d | same | also listens for focusin |

##### src/app/teacher/newViewScreens.jsx

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| src/app/teacher/newViewScreens.jsx | +33 | c | newTeacherViewDistrict.test.mjs | imports hasScreen |
| src/app/teacher/newViewScreens.jsx | +51,2 | c | failureNotices ON; newTeacherViewDistrict.test.mjs "the Contact screen links to Failure notices, and the view opens it, only when the district's places have it" | failureNotices view opens only when the district has that screen |

##### src/AssignmentQuestionEditorBase.jsx

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| src/AssignmentQuestionEditorBase.jsx | +12 | c | districtLaterScreens.test.mjs | imports AI_REPAIR_OFFERED |
| src/AssignmentQuestionEditorBase.jsx | +874,5 | c | aiAssist ON; districtLaterScreens.test.mjs "every control that sends a request to MathMaster's AI is drawn only when the district has AI assistance" (lists this file) and "AI assistance ... on for the current district" | Repair with MathMaster AI button shown only when aiRepair is on |

##### functions/lib/teamsSyncScheduledTargets.js

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| functions/lib/teamsSyncScheduledTargets.js | +44 | b | readDistrictSettings OFF; SS3 | requires getSharedSetting |
| functions/lib/teamsSyncScheduledTargets.js | +108 | b | readDistrictSettings OFF; SS3 (pinned "teamsSyncScheduledTargets.js get gradingPeriods") | gradingPeriods read through getSharedSetting |

##### Single-hunk files

| file | head lines | cat | evidence | what the hunk does |
|---|---|---|---|---|
| src/ui/escapeAsksFirst.js | +1,30 (added) | a | decision 6; accessibleDialog.test.mjs (around line 176: "typed: ask, and close only on yes") | new hook: Escape closes a dialog, and asks first when something is typed |
| src/components/teacher/StudentSupportDashboard.jsx | +485 | d | ANC "no screen gains a text field named only by its placeholder"; commit caaab826 | aria-label on the teacher-note field |
| src/components/demo/DemoExperience.jsx | +272 | d | ANC "no table in a screen has a header cell with nothing in it" | visually hidden "Actions" header in the demo students table |
| src/ReferenceInfoCard.jsx | +44,3 | d | ANC (ReferenceInfoCard test around line 324); commit a72db6f8 | reference card aside gets role="region" |
| functions/shared/tokenSealing.mjs | +1,111 (added) | b | SEAL_TEACHER_TOKENS = false in functions/lib/classroom.js (key not created: G8); teacherTokenSealing.test.mjs "the switch ships off" and "off: a connect writes exactly what it wrote before, byte for byte"; tokenSealing.test.mjs | AES-GCM seal/open for teachers' Google tokens |
| functions/shared/rosterMembership.mjs | +1,31 (added) | c | rosterReport.test.mjs (classIdsOfStudent and teachersOfClass give the one classId and the one teacherOfRecord); singleClassGuard.test.mjs | pure helpers: a student's classes and a class's teachers as lists of at most one |
| functions/shared/outsideIds.mjs | +1,214 (added) | c | outsideIds.test.mjs; module reads and writes no database (its header; the consumers are the roster and connector modules and studentSignInKey.mjs, which imports nothing yet per studentSignInKey.test.mjs) | pure outside-id key, entry and index helpers |
| functions/shared/districtFeatureGate.mjs | +1,157 (added) | c | every switch ON for the current district; FG (all its tests, e.g. "the check answers a caller of the current district the same with the claim as without it") | server feature-switch table and check |
| functions/lib/districtRequest.js | +1,279 (added) | b | requestDistrictFromAccount OFF (accountRecordFor reads nothing when off); districtRequestDistrict.test.mjs "as shipped both new switches are off" and "OFF: ... requestDistrict is callerDistrictId; nothing is read"; districtRequest.test.mjs "each wrapper gives back the handler's own result and its very error" | the request wrapper: whose district a callable, trigger or job runs for |

### Group 5

#### Group 5: off-means-off ledger

Tests are under tests/platform/ unless a path is given. "FG" = districtFeatureGate.test.mjs (test "with the district's own switches, every callable behind one gets past it and reaches the database"); the current district's features are all `true` in functions/shared/districtProfileData.mjs. "S3" = sharedSettingsStep3.test.mjs ("SWITCHES OFF: every server reference makes exactly today's calls"; readDistrictSettings and dualWriteDistrictSettings OFF in functions/shared/districtTenancy.mjs). "A11Y" = accessibilityNamedControls.test.mjs.

| file | head lines | cat | evidence | what the hunk does |
| --- | --- | --- | --- | --- |
| functions/mathPathFunctions.js | +8 | b | readDistrictSettings/dualWriteDistrictSettings OFF; S3 | imports getSharedSetting |
| functions/mathPathFunctions.js | +50,2 | c | lmsSync ON; FG, districtLmsGate.test.mjs | imports requireDistrictFeature, districtFeatureEnabled |
| functions/mathPathFunctions.js | +927,15 | a | decision 44 | doc comment: withdrawal is the administrator's, short-skill refusal, audit |
| functions/mathPathFunctions.js | +943 | a | decision 44; tests/integration/callableBoundaries/pathBankWithdrawal.test.mjs, rolePolicy.test.mjs | withdrawQuestionFromPathBank: requireTeacher -> requireRootAdmin |
| functions/mathPathFunctions.js | +960,31 | a | decision 44; pathBankWithdrawal.test.mjs | refuses a withdrawal that leaves a skill short unless confirmShortSkills |
| functions/mathPathFunctions.js | +994,5 | a | decision 44; pathBankWithdrawal.test.mjs | writes an admin audit entry for each withdrawal |
| functions/mathPathFunctions.js | +1000 | a | decision 44; pathBankWithdrawal.test.mjs | return adds leftShort |
| functions/mathPathFunctions.js | +1586,3 | c | lmsSync ON; FG, districtLmsGate.test.mjs | getWeeklyPathClassroomSync: requireTeacher + lmsSync gate before class check |
| functions/mathPathFunctions.js | +1604,3 | c | lmsSync ON; FG | setWeeklyPathClassroomSync: same gate |
| functions/mathPathFunctions.js | +1702,15 (rewritten in round 28, see the end) | d | decision 38; weeklyPathClassroomSyncRuns.test.mjs, weeklyPathClassroomWiring.test.mjs | adds closedWeeklyPathWeekKey (one definition of the just-closed week) |
| functions/mathPathFunctions.js | +1743 | d | decision 38; weeklyPathClassroomSyncRuns.test.mjs | classroomLib.getClassroomClient -> classroomLib().getClassroomClient (sync never worked) |
| functions/mathPathFunctions.js | +1764,2 | d | decision 38; weeklyPathClassroomSyncRuns.test.mjs | same lazy-loader fix: findCourseWork, createCourseWork |
| functions/mathPathFunctions.js | +1773,3 | d | decision 38; weeklyPathClassroomSyncRuns.test.mjs | same lazy-loader fix: findSubmission, patchGrade, returnSubmission |
| functions/mathPathFunctions.js | +1805,3 | c | lmsSync ON; FG | runWeeklyPathClassroomSyncNow: requireTeacher + lmsSync gate |
| functions/mathPathFunctions.js | +1813,6 | a | decision 38 ("from the coming week only"); weeklyPathClassroomSyncRuns.test.mjs | a non-preview sync-now for any week other than the just-closed one is refused |
| functions/mathPathFunctions.js | +1873 | c | lmsSync ON; FG ("a scheduled job behind a switch does nothing when it is off, and its work when it is on") | publishWeeklyPathGrades returns early if lmsSync off |
| functions/mathPathFunctions.js | +1881 | c | comment only | comment points to closedWeeklyPathWeekKey |
| functions/mathPathFunctions.js | +1883 | c | weeklyPathClassroomWiring.test.mjs, weeklyPathClassroomSyncRuns.test.mjs (job publishes the just-closed week) | job's weekKey from closedWeeklyPathWeekKey (same computation as before) |
| functions/mathPathFunctions.js | +2023 | b | readDistrictSettings OFF; S3 (lists "mathPathFunctions.js get courseProfiles") | startMyMathPathSession reads courseProfiles via getSharedSetting |
| functions/mathPathFunctions.js | +2516 | b | readDistrictSettings OFF; S3 | issueNextQuestion reads courseProfiles via getSharedSetting |
| functions/disciplineFunctions.js | +30 | b | readDistrictSettings OFF; S3 | imports getSharedSetting |
| functions/disciplineFunctions.js | +35 | c | disciplineFormBatch.test.mjs | imports districtDisciplineForm, newIncidentFormState |
| functions/disciplineFunctions.js | +42,2 | c | FG | imports requireDistrictFeature, districtFeatureEnabled |
| functions/disciplineFunctions.js | +114 | c | disciplineTracker ON; FG | recordDisciplineIncident gate |
| functions/disciplineFunctions.js | +150,2 | c | disciplineFormBatch.test.mjs ("the current district: exactly what a tap has always started as" = {state:'pending', attempts:0}) | new incident form state from the district's form |
| functions/disciplineFunctions.js | +164 | c | disciplineTracker ON; FG | voidDisciplineIncident gate |
| functions/disciplineFunctions.js | +197 | c | disciplineTracker ON; FG | setDisciplineIncidentDetail gate |
| functions/disciplineFunctions.js | +211 | c | disciplineTracker ON; FG | listDisciplineIncidents gate |
| functions/disciplineFunctions.js | +236,4 | c | disciplineCallables.test.mjs; S3 ("disciplineFunctions.js get disciplineForm", switches off); current district has a form (disciplineFormBatch.test.mjs) | form status read only when the district has a form; read through getSharedSetting |
| functions/disciplineFunctions.js | +251,4 | c | disciplineCallables.test.mjs, disciplineTrackerScreen.test.mjs | list response adds hasDistrictForm, districtFormTitle |
| functions/disciplineFunctions.js | +327 | c | disciplineTracker ON; FG | getDisciplineSettings gate |
| functions/disciplineFunctions.js | +349 | c | disciplineTracker ON; FG | recordPrincipalReportSent gate |
| functions/disciplineFunctions.js | +368 | c | disciplineTracker ON; FG | saveDisciplineSettings gate |
| functions/disciplineFunctions.js | +386 | c | disciplineTracker ON; FG | submitDisciplineFormsNow gate |
| functions/disciplineFunctions.js | +408 | c | disciplineTracker ON; FG | resolveDisciplineFormState gate |
| functions/disciplineFunctions.js | +443 | c | disciplineTracker ON; FG (scheduled-job test) | submitDisciplineFormsOnSchedule returns early if off |
| functions/disciplineFunctions.js | +476 | c | familyMessaging ON; FG | queueFamilyMessages gate |
| functions/disciplineFunctions.js | +507 | c | familyMessaging ON; FG | resolveFamilyMessage gate |
| functions/disciplineFunctions.js | +535 | c | familyMessaging ON; FG | familyMessageOutbox gate |
| functions/disciplineFunctions.js | +582 | c | familyMessaging ON; FG | setFamilyMessagingMode gate |
| src/components/teacher/LessonPreflightModal.jsx | +43,2 | c | aiAssist ON; districtLaterScreens.test.mjs | imports AI_BUILD_OFFERED, AI_REPAIR_OFFERED |
| src/components/teacher/LessonPreflightModal.jsx | +69 | a | decision 6; accessibleDialog.test.mjs | imports useEscapeThatAsks |
| src/components/teacher/LessonPreflightModal.jsx | +252,3 | c | lmsSync ON; districtLmsGate.test.mjs (hasLms = true default; workspace passes teacherTabOn('classroom')) | new prop hasLms |
| src/components/teacher/LessonPreflightModal.jsx | +307,6 | a | decision 6; accessibleDialog.test.mjs | Escape closes review, asks first when something typed |
| src/components/teacher/LessonPreflightModal.jsx | +1348,10 | c | aiAssist ON; districtLaterScreens.test.mjs | "Build notes with MathMaster AI" drawn only if AI_BUILD_OFFERED |
| src/components/teacher/LessonPreflightModal.jsx | +1605,11 | c | aiAssist ON; districtLaterScreens.test.mjs | Honors-depth AI button drawn only if AI_BUILD_OFFERED |
| src/components/teacher/LessonPreflightModal.jsx | +1924 | c | lmsSync ON; districtLmsGate.test.mjs | opens `{hasLms && (` around Classroom posts fieldset |
| src/components/teacher/LessonPreflightModal.jsx | +1933 | c | lmsSync ON; districtLmsGate.test.mjs | closes it |
| src/components/teacher/LessonPreflightModal.jsx | +2047,5 | c | aiAssist ON; districtLaterScreens.test.mjs | "Repair with MathMaster AI" drawn only if AI_REPAIR_OFFERED |
| src/components/teacher/LessonPreflightModal.jsx | +2120 | d | A11Y (headingLevel test, line ~277), newAssignmentRulesPreflight.test.mjs; commit 1e6600cb (screenshots identical) | ClassworkExampleCoveragePanel headingLevel 4/5 -> 3/4 |
| src/components/teacher/LessonPreflightModal.jsx | +2127 | d | same | NewAssignmentRulesPanel headingLevel 4/5 -> 3/4 |
| src/components/teacher/LessonPreflightModal.jsx | +2626,2 | a | decision 6; accessibleDialog.test.mjs | Dialog onClose=onReviewEscape, closeOnEscape={!busy} |
| src/components/teacher/LessonPreflightModal.jsx | +2644,4 | d | A11Y (heading levels) | dialog title aria-level=2 |
| src/components/teacher/LessonPreflightModal.jsx | +2703 | d | A11Y (heading levels) | step heading aria-level=3 |
| functions/shared/districtProfile.mjs | +68,2 | c | districtProfile.test.mjs, districtProfileFile.test.mjs (current district sets shortName 'DeSoto') | platform default shortName '' |
| functions/shared/districtProfile.mjs | +80,10 | a | decision 8; districtProfile.test.mjs, districtWithoutTeamsWalkthrough.test.mjs; current district names frontline-teams (gradeExportDistrict.test.mjs "byte for byte") | new-district default gradebook adapter none -> csv-export |
| functions/shared/districtProfile.mjs | +91,2 | c | districtProfile.test.mjs, gradeExportDistrict.test.mjs | default gradebook.name '' |
| functions/shared/districtProfile.mjs | +106,12 | c | districtSettings.test.mjs (periodName 'period', termName), familyOutreach.test.mjs ("the gradebook"), disciplineFormBatch.test.mjs (current district's form = profile) | defaults termName, periodName, familyGradebookName, disciplineForm null |
| functions/shared/districtProfile.mjs | +132 | c | districtProfile.test.mjs | shortName allowed as top-level key |
| functions/shared/districtProfile.mjs | +171,48 | c | disciplineTracker.test.mjs | DISCIPLINE_FORM_FIELDS + disciplineFormProblems validator |
| functions/shared/districtProfile.mjs | +238 | c | districtProfile.test.mjs | validates shortName |
| functions/shared/districtProfile.mjs | +268 | c | districtProfile.test.mjs | validates gradebook.name |
| functions/shared/districtProfile.mjs | +270 | c | districtProfile.test.mjs | gradebook.name must be empty with adapter none |
| functions/shared/districtProfile.mjs | +286,6 | c | districtProfile.test.mjs, disciplineTracker.test.mjs | validates termName, periodName, familyGradebookName, disciplineForm |
| functions/shared/districtProfile.mjs | +300,2 | c | districtProfile.test.mjs | a form requires disciplineTracker on |
| functions/parentNoticeFunctions.js | +34 | c | FG | imports requireDistrictFeature |
| functions/parentNoticeFunctions.js | +78 | c | failureNotices ON; FG | prepareTeamsNotices gate |
| functions/parentNoticeFunctions.js | +95 | c | failureNotices ON; FG | saveTeamsNoticeDefault gate |
| functions/parentNoticeFunctions.js | +115 | c | failureNotices ON; FG | queueTeamsNotices gate |
| functions/parentNoticeFunctions.js | +143 | c | failureNotices ON; FG | listTeamsNotices gate |
| functions/parentNoticeFunctions.js | +153 | c | failureNotices ON; FG | resolveTeamsNotice gate |
| functions/parentNoticeFunctions.js | +184 | c | failureNotices ON; FG | teamsNoticeOutbox gate |
| functions/parentNoticeFunctions.js | +237 | c | failureNotices ON; FG | setTeamsNoticeSwitch gate |
| src/AssignmentLibraryBase.jsx | +3 | a | decision 6; accessibleDialog.test.mjs | imports useEscapeThatAsks |
| src/AssignmentLibraryBase.jsx | +82 | a | decision 39 (commit d79bcbc6); A11Y ("the folder tree's expand button") | folder expand button minHeight 24 |
| src/AssignmentLibraryBase.jsx | +91 | a | decision 39; A11Y ("the folder tree's folder button") | folder button minHeight 24 |
| src/AssignmentLibraryBase.jsx | +212,5 | a | decision 6; accessibleDialog.test.mjs | folderTyped + onFolderEscape |
| src/AssignmentLibraryBase.jsx | +292 | d | A11Y (FIXED_FIELD_SCREENS lists AssignmentLibraryBase.jsx); commit caaab826 | search field aria-label (invisible) |
| src/AssignmentLibraryBase.jsx | +459 | a | decision 6; accessibleDialog.test.mjs | folder dialog closes on Escape (asks first) |
| src/app/teacher/workspaceAssignmentActions.js | +25 | c | lmsSync ON; districtLmsGate.test.mjs | imports districtScreenOn |
| src/app/teacher/workspaceAssignmentActions.js | +48,3 | c | districtLmsGate.test.mjs (districtScreenOn('teacher.classroom') true for current district) | DISTRICT_HAS_LMS constant |
| src/app/teacher/workspaceAssignmentActions.js | +632,2 | c | districtLmsGate.test.mjs | auto-publish after create skipped only without LMS |
| src/app/teacher/workspaceAssignmentActions.js | +898 | c | districtLmsGate.test.mjs | auto-publish after update gated |
| src/app/teacher/workspaceAssignmentActions.js | +1504 | c | districtLmsGate.test.mjs | auto-publish after save gated |
| functions/lib/familyMessageOutbox.js | +35 | b | readDistrictSettings/dualWriteDistrictSettings OFF; S3 | imports shared-settings accessor |
| functions/lib/familyMessageOutbox.js | +65,2 | b | S3 | removes settingsRef (comment) |
| functions/lib/familyMessageOutbox.js | +82 | b | S3 ("familyMessageOutbox.js get familyMessaging") | read via getSharedSetting |
| functions/lib/familyMessageOutbox.js | +89 | b | S3 ("set familyMessaging merge") | write via setSharedSetting |
| functions/lib/familyMessageOutbox.js | +373 | b | S3 ("txGet familyMessaging") | transaction read via txGetSharedSetting |
| functions/platformEntry.js | +18 | c | FG | imports requireDistrictFeature |
| functions/platformEntry.js | +92,9 | c | lmsSync ON; FG ("publishing an assignment: a teacher in a district with no LMS is refused...") | refuseTeacherWithoutLms helper |
| functions/platformEntry.js | +104 | c | lmsSync ON; FG | publishAssignmentToClassrooms gate |
| functions/platformEntry.js | +130 | c | lmsSync ON; FG | forceRepublishAssignmentToClassrooms gate |
| src/platform/supportEvidence/supportEvidenceStore.js | +56 | c | districtSettings.test.mjs ("supportEvidenceStore.js held this zone") | imports districtSetting |
| src/platform/supportEvidence/supportEvidenceStore.js | -57 (removed) | c | districtSettings.test.mjs | drops SCHOOL_TIME_ZONE constant |
| src/platform/supportEvidence/supportEvidenceStore.js | +155 | c | districtSettings.test.mjs (timeZone = 'America/Chicago', old constant) | todayKey uses districtSetting('timeZone') |
| src/components/teacher/next/NewTeacherHome.jsx | +35 | c | newTeacherViewDistrict.test.mjs | imports districtSwitchOn |
| src/components/teacher/next/NewTeacherHome.jsx | +42,2 | c | newTeacherViewDistrict.test.mjs | NO_CLASS_IDS constant |
| src/components/teacher/next/NewTeacherHome.jsx | +105,2 | c | gradebookSync ON; newTeacherViewDistrict.test.mjs | Teams sync states asked only when gradebookSync on |
| src/components/teacher/AdaptivePreview.jsx | +39 | d | A11Y (RepresentationAudit/AdaptivePreview heading test) | h4 aria-level=3 |
| src/components/teacher/AdaptivePreview.jsx | +48 | d | A11Y | h4 aria-level=3 |
| src/components/teacher/AdaptivePreview.jsx | +75 | d | A11Y (empty header scan); commit caaab826 | empty th gets visually hidden "Details" |
| functions/rewardsFunctions.js | +433 | b | readDistrictSettings OFF; S3 (stores that reach the shared module directly) | imports sharedSettingsBound |
| functions/rewardsFunctions.js | +436,5 | b | S3 | binds shared settings before loading rewardActionStore |
| functions/rewardsFunctions.js | +524,5 | b | S3 | binds shared settings before loading latePassStore |
| src/components/teacher/next/FamiliesContact.jsx | +19 | c | newTeacherViewDistrict.test.mjs | imports hasScreen |
| src/components/teacher/next/FamiliesContact.jsx | +78 | c | failureNotices ON; newTeacherViewDistrict.test.mjs (hasScreen('parentContacts','failureNotices') true) | Failure notices link drawn only if screen on |
| src/app/teacher/assignmentsTabView.jsx | +30,4 | c | lmsSync ON; districtLmsGate.test.mjs | imports districtScreenOn, DISTRICT_HAS_LMS |
| src/app/teacher/assignmentsTabView.jsx | +280 | c | districtLmsGate.test.mjs ("the Classroom actions") | Classroom menu actions only with LMS |
| functions/shared/rolePolicy.mjs | +116,3 | a | decision 44; rolePolicy.test.mjs | withdrawQuestionFromPathBank added to ADMIN_ONLY_OPERATIONS |
| functions/shared/rolePolicy.mjs | +123,12 | c | rolePolicy.test.mjs, pathAdminCodebaseIsolation.test.mjs; list read at runtime only by authorizeAdminOperation, which no function calls; listed functions already required root admin | adds setFamilyMessagingMode, setTeamsNoticeSwitch and 4 path-admin callables to the list |
| functions/entry.js | +182 | c | FG | imports requireDistrictFeature |
| functions/entry.js | +204,2 | c | aiAssist ON; FG, districtLaterScreens.test.mjs | authorHonorsAssignmentWithGemini gate |
| src/components/teacher/StudentProfileDrawer.jsx | +157,2 | d | A11Y ("a drawer's header is not read as a second banner") | header role="none" |
| src/auth/AuthProvider.jsx | +53 | b | issueDistrictClaim OFF (districtTenancy.mjs:60); districtSettings.test.mjs (toSession: claim absent -> null); size approved by decision 41 | session gains district: claims.district or null |
| src/PointMeaningBuilder.jsx | +85 | d | A11Y ("no screen gains a text field named only by its placeholder"); commit caaab826 | textarea aria-label (invisible) |
| src/services/districtFeatureRefusal.js | +1,30 (added) | c | studentGradebookView ON; myTeamsGradesClient.test.mjs, FG | new helper: districtFeatureOff refusal -> "nothing to show" |
| functions/shared/teamsGradebookProfile.mjs | +1,46 (added) | c | connectorCatalogVendorLoading.test.mjs (copies held equal to teamsSyncServer/teamsSyncEngine) | copies of TEAMS adapter id, modes, capabilities for the catalog |
| functions/shared/rosterFile.mjs | +1,281 (added) | c | rosterFile.test.mjs; current district has no rostering connector (districtProfileData rostering: {}) | OneRoster / spreadsheet roster reader, pure |
| functions/shared/gradeExportFile.mjs | +1,137 (added) | c | gradeExportDistrict.test.mjs ("the current district downloads byte for byte"), gradebookCsvExport.test.mjs | csv-export grade file writer (not used by the current district's frontline-teams) |
| functions/shared/csvText.mjs | +1,97 (added) | c | csvText.test.mjs, gradebookCsvExport.test.mjs | CSV reader/writer for the two above |
| functions/lib/districtRecords.js | +1,191 (added) | b | loaded by nothing; DISTRICT_RECORD_SWITCHES.refuseInactiveDistrict false; districtRecords.test.mjs ("OFF AND LOADED BY NOTHING") | server reader of district records |
| functions/shared/liveChallengeClassPoints.mjs | (0 residual hunks) | - | - | nothing after stripping stamp/wrapper |
| functions/lib/retroactiveAccommodation.js | (0 residual hunks) | - | - | nothing after stripping stamp/wrapper |
| functions/lib/classRewardStore.js | (0 residual hunks) | - | - | nothing after stripping stamp/wrapper |

Counts: a 16, b 14, c 78, d 14, e 0 (122 hunks).

### Round 28 (verify/merge-28)

The hunks that are new or rewritten since the rows above, at `68d3037c` (the round's heads merged onto this lane). "Stamp off" means `DISTRICT_TENANCY.stampNewWrites` is off: the stamp returns its record and ignores the stored one (`districtStamping.test.mjs`, `districtStampStored.test.mjs`, `districtStampStoredMigration.test.mjs`).

| File | head lines | Box | Evidence | What |
| --- | --- | --- | --- | --- |
| functions/accountsFunctions.js | +1201,3 | b | stamp off; readDistrictSettings off (`sharedSettingsStep3.test.mjs` "SWITCHES OFF"); no roster record carries `district`, so the wider select returns the same fields | migrateClassesFromPeriods: courseProfiles via getSharedSetting (replaces the row at 1201); the roster read also selects `district` |
| functions/accountsFunctions.js | +1205 | b | stamp off | a map of the roster records, used only to hand each to the stamp |
| functions/accountsFunctions.js | +1237 | b | stamp off | each roster update hands the stamp the record it stores |
| functions/lib/classroom.js | +190 | b | stamp off | migrateLegacyTokensToTeacher takes the stored integration, for the stamp only |
| functions/lib/classroom.js | +233,2 | b | SEAL_TEACHER_TOKENS off (`teacherTokenSealing.test.mjs`); stamp off | getStoredTokens returns through readStoredTokens (replaces the row at 233) and hands its snapshot to the migration, for the stamp |
| functions/lib/classroom.js | +237 | b | stamp off | markConnectionProblem takes the stored integration, for the stamp only |
| functions/lib/classroom.js | +334 | b | stamp off | getConnectionHealth passes the integration it already read; no new read |
| functions/lib/outsideIdStore.js | +1,212 (added) | b | loaded by nothing; `OUTSIDE_ID_SWITCHES.lookup` false; `outsideIdStore.test.mjs` | the outside-ids store |
| functions/mathPathFunctions.js | +1702,16 | d | decision 38; `weeklyPathClassroomWiring.test.mjs` | closedWeeklyPathWeekKey: the week before the current one on any day (replaces the row at +1702,15, which from Thursday gave the open week). The Monday job publishes the same week as before |
| functions/shared/weeklyPathGrade.mjs | +109,9 | d | decision 38; `weeklyPathClassroomWiring.test.mjs` | closedWeekKeyFor, the week that has most recently closed |
| src/GraphDisplay.jsx | +621,0 | a | decision 50 (B); `docs/accessibility/owner-review-2026-12-11-graphs/` | x-axis numbers no longer drawn before the curves |
| src/GraphDisplay.jsx | +630,0 | a | decision 50 (B) | y-axis numbers no longer drawn before the curves |
| src/GraphDisplay.jsx | +652,14 | a | decision 50 (B) | the axes' numbers drawn after the axes; the x axis's 0 in the origin's corner |
| src/InteractiveGraphWorkspace.jsx | +1761,2 | a | decision 50 (C) | grid lines drawn without their numbers |
| src/InteractiveGraphWorkspace.jsx | +1764,7 | a | decision 50 (C) | the axes' numbers drawn after the axes; the 0 in the origin's corner |
| src/tools/shared/CoordinatePlane.jsx | +1039,0 | a | decision 50 (A) | the origin's 0 no longer drawn under the curves |
| src/tools/shared/CoordinatePlane.jsx | +1041 | a | decision 50 (A) | x tick marks without their numbers |
| src/tools/shared/CoordinatePlane.jsx | +1044 | a | decision 50 (A) | y tick marks without their numbers |
| src/tools/shared/CoordinatePlane.jsx | +1094,14 | a | decision 50 (A) | the axes' numbers drawn after the curves, with an edge in the board's colour |

Counts for this round: a 9, b 8, d 2, e 0 (19 hunks; 3 earlier rows rewritten: a (b) at accountsFunctions 1201, a (b) at classroom 233, a (d) at mathPathFunctions 1702).

### Round 29 (verify/merge-29)

At `28432ee1`. Each is a whole new file (a new file is one hunk, so any change to it is a new hunk); each replaces that file's earlier row, (b) before and after. What each switch does off is held by the test named.

| File | head lines | Box | Evidence | What changed in this round |
| --- | --- | --- | --- | --- |
| functions/shared/districtTenancy.mjs | +1,399 (added) | b | `refuseInactiveDistrict` and `knownDistrictsFromRecords` off; `districtKnownFromRecords.test.mjs` | `refuseInactiveDistrict` moved in; profiles from district records consulted only when `knownDistrictsFromRecords` is on, otherwise the same error as before |
| functions/lib/districtRequest.js | +1,384 (added) | b | same | the inactive-district refusal and the refresh of districts known from records, each only when its switch is on; the records reader is not loaded off |
| functions/lib/districtClaims.js | +1,38 (added) | b | `refuseInactiveDistrict` off | the inactive-district refusal at sign-in, only when on |
| functions/lib/districtSignIn.js | +1,20 (added) | b | same | re-exports `refuseInactiveSignIn`, which returns at once while off |
| functions/lib/districtRecords.js | +1,214 (added) | b | loaded only behind the two switches above; `districtRecords.test.mjs` | `DISTRICT_RECORD_SWITCHES` removed; `activeDistrictProfiles` added |

Counts for this round: 5 rewritten, b before and after, e 0. 628 hunks in all, as at round 28.

### Round 30 (verify/merge-30)

At `1f376beb`. Rows that replace an earlier row of the same file say so by being here; whole new files are one hunk each.

| File | head lines | Box | Evidence | What |
| --- | --- | --- | --- | --- |
| functions/classroomFunctions.js | +8 | b | `requestDistrictFromAccount` off | `oauthCallback` requires `settleRequestDistrictFromRecord`, which returns null at once while off |
| functions/classroomFunctions.js | +441,12 | b | same; `districtSignIn` tests | `oauthCallback` settles its district from the OAuth state it already read; off, nothing is decided or read, so the new 403 cannot happen |
| functions/lib/districtHttpRequest.js | +1,35 (added) | b | taken out like the other wrappers (`functionsBackendSource.mjs`) | `withRequestBeforeSignIn`: the http handler runs at once as a request of district null; nothing awaited |
| functions/gradingFunctions.js | +1533,2 | c | same write | the grade override audit's reference is named before its write (so the stamp can be handed it) |
| functions/gradingFunctions.js | +2460,2 | c | same write | the late-pass grant's reference is named before its write |
| functions/shared/latePassStore.mjs | +556, +565 | b | stamp off | the stored grant found among records already read, for the stamp |
| functions/shared/rewardActionStore.mjs | +428, +439 | b | stamp off | same |
| functions/shared/studentAssignmentOverrideStore.mjs | +241, +369, +376 | b | stamp off (the stripper takes out the stamp call and leaves its third argument, `{ stored }`) | the stamp is handed the stored record |
| functions/lib/outsideIdStore.js | +1,221 (added) | b | loaded by nothing; `OUTSIDE_ID_SWITCHES.lookup` off | a link to a school, only when `SCHOOL_SWITCHES.records` is on |
| functions/lib/schoolStore.js | +1,162 (added) | b | loaded by nothing but the outside-ids store; `SCHOOL_SWITCHES.records` off; `schoolStore.test.mjs` | the school records store (new) |
| functions/shared/schools.mjs | +1,134 (added) | b | loaded only by the school store; `schools.test.mjs` | school record rules, pure (new) |
| functions/shared/rosterFile.mjs | +1,280 (added) | c | today's district has no rostering connector | three problem messages no longer quote a student id or a teacher's email (operator-facing) |
| functions/lib/weeklyPathClassroom.js, functions/lib/weeklyPathSync.js | (the lead's `67c5300e5`) | d | decision 38; `weeklyPathSync.test.mjs` "a second run changes nothing when the post is not out of 100 points" (in the lead's commit) | "already published" is decided in the post's own points: on a post not out of 100 points, every re-run rewrote the grade and returned the submission |

Counts: a 70, b 114, c 378, d 83, e 0 (645 hunks).

### Round 31

At `611914da`. Grouped by what each change is; `npm run ledger:switches` lists every hunk with its box.

| Files | head lines | Box | Evidence | What |
| --- | --- | --- | --- | --- |
| functions/classroomFunctions.js | +8,2; +3998; +4007,2; +4052,2; +4055,2; +4083; +4153, +4182, +4212 | b | `scopeJobWalks` off: `jobWalkDistrict()` null, `withDistrictField` returns the fields; `jobWalkScope.test.mjs` | the grade checkpoint job: district filter and field only when scoped |
| functions/liveChallengeFunctions.js | +8; +4911,2; +4914,4; +4934; +4945,4 | b | same | Live Challenge recovery: district where only when scoped |
| functions/shared/liveChallengeClassPoints.mjs | +534,3; +538,3 | b | same | achievement retry: district where only when scoped |
| functions/lib/jobWalkScope.js | +1,35 (added) | b | same | which district a job's walk is scoped to (new) |
| functions/shared/districtTenancy.mjs | +1,446 (added) | b | `districtJobWalksSwitch.test.mjs` | `scopeJobWalks` (off) and its readiness rule |
| functions/lib/districtRequest.js | +1,392 (added) | b | `scopeJobWalks` off | `withEachDistrict` fails a job on an empty district list |
| functions/lib/districtGuard.js | +1,341 (added) | b | installed by nothing | a read that leaves the district field out is counted as notSelected |
| functions/lib/disciplineFormBatch.js | +52,23 | b | `requestDistrictFromAccount` off: `requestDistrict()` is the current district | the conduct form of the request's district (jobs design, decision 4) |
| functions/shared/rosterContract.mjs | +1,257 (added) | c | today's district has no rostering connector | its two messages no longer quote a student's SIS id |
| src/GraphDisplay.jsx | +47,4; +827,15 | a | decision 55 | the phone fix: numbers after every plotted line, on an edge |
| functions/lib/weeklyPathClassroom.js, functions/lib/weeklyPathSync.js | +136; +157,6; +147,3; +160 | d | decision 59 (F12) | a teacher's own earlier grade in Classroom is never overwritten |
| functions/shared/weeklyPathHistory.mjs, functions/lib/weeklyPathHistory.js, functions/mathPathFunctions.js, src/platform/mastery/progressPresentation.js | +112,3; +135; +137,2; +91,2; +1793,8; +161,4 | a | decision 59 (F6); wording awaits the owner's yes | a week whose Classroom grade the teacher changed says so, with no passing mark |
| functions/lib/weeklyPathFreezeInputs.js, functions/lib/weeklyPathHistory.js, functions/shared/weeklyPathHistory.mjs, functions/mathPathFunctions.js | the rest of each file's new hunks (18) | d | decision 59 (F9), latent: no screen sets a Sunday start | a class's weeks keyed by its own week start; the closed-week key (decision 38) on that start |
| functions/lib/pathRouting.js | +247,3 | d | decision 59 (F11) | the route log names the question just answered |
| src/firebaseApp.js | +31,0 | c | nothing imported analytics or read the id | the unused Analytics measurement id removed |

Counts: a 76, b 131, c 376, d 105, e 0 (688 hunks).

Re-based on 2026-12-12 against `main` `15e6927c2` (at `35df0a2b`): 67 hunks, a 9, b 29, c 5, d 24, e 0. 44 kept their box by what they say; 23 are new as seen from `main` (a file #777 added is now a change to it, not a whole new file) and were classified the same way: the guard's notSelected count, `scopeJobWalks` in the tenancy module, the job requires and the conduct form (b); the empty-list failure and the roster messages (c); the class week start in `mathPathFunctions.js` (d, 59); the older graphs' numbers moved (a, 55).

### The rostering lane, re-keyed against `main` (2026-12-12)

The rostering lane's hunks beyond `main`: the stated functions region (the lead's decision of 2026-12-11) and the owner's per-student deletion rule (decision 60: groups 1, 2 and 3, and the random deletion receipt). Each kept the box, the evidence and the words it had before the re-base.

| Files | head lines | Box | Evidence | What |
| --- | --- | --- | --- | --- |
| functions/accountsFunctions.js | +16,6 | d | decision 60 (the owner's deletion rule, groups 1, 2 and 3); `tests/integration/studentDeletion` (8 + 19 + 6 mutations) | lazy requires of the own-work erasure (group 1), the kept records (group 3) and the shared-record scrub (group 2); loaded only by a permanent deletion |
| functions/accountsFunctions.js | +2548 | d | decision 60 (the owner's deletion rule, group 2, as the lead decided on 2026-12-12); `tests/integration/studentDeletion` (19 mutations), `tests/platform/studentSharedRecordScrub.test.mjs` | the Live Challenge footprint notes the player key of the room the student leaves |
| functions/accountsFunctions.js | +2561 | d | decision 60 (the owner's deletion rule, group 2, as the lead decided on 2026-12-12); `tests/integration/studentDeletion` (19 mutations), `tests/platform/studentSharedRecordScrub.test.mjs` | the player key read from the private roster row is kept for the group-2 scrub |
| functions/accountsFunctions.js | +2564 | d | decision 60 (the owner's deletion rule, group 2, as the lead decided on 2026-12-12); `tests/integration/studentDeletion` (19 mutations), `tests/platform/studentSharedRecordScrub.test.mjs` | the footprint transaction returns that player key |
| functions/accountsFunctions.js | +2597,5 | d | decision 60 (the owner's deletion rule, group 2, as the lead decided on 2026-12-12); `tests/integration/studentDeletion` (19 mutations), `tests/platform/studentSharedRecordScrub.test.mjs` | the student's player keys gathered from their match results (the class's copies name them only by key) |
| functions/accountsFunctions.js | +2608 | d | decision 60 (the owner's deletion rule, group 2, as the lead decided on 2026-12-12); `tests/integration/studentDeletion` (19 mutations), `tests/platform/studentSharedRecordScrub.test.mjs` | and from the private round rows, before those rows are scrubbed |
| functions/accountsFunctions.js | +2635 | d | decision 60 (the owner's deletion rule, group 2, as the lead decided on 2026-12-12); `tests/integration/studentDeletion` (19 mutations), `tests/platform/studentSharedRecordScrub.test.mjs` | the footprint returns the rooms and player keys it found |
| functions/accountsFunctions.js | +2667,10 | d | decision 60 (the owner's deletion rule, group 3); `tests/integration/studentDeletion` (6 mutations) | the kept records go too only when the district asks, with a typed confirmation; otherwise refused (group 3) |
| functions/accountsFunctions.js | +2713 | d | decision 60 (the owner's deletion rule, group 2, as the lead decided on 2026-12-12); `tests/integration/studentDeletion` (19 mutations), `tests/platform/studentSharedRecordScrub.test.mjs` | permanentlyDeleteStudent keeps the footprint's rooms and keys for the scrub |
| functions/accountsFunctions.js | +2765,5 | d | the lead's decision of 2026-12-12 (finding 1 of group 2); `tests/integration/studentDeletion`: two worlds, two receipts; no digest of the id kept (2 mutations caught) | the deletion receipt is random, made once per deletion, not a digest of the student id |
| functions/accountsFunctions.js | +2777,16 | d | decision 60 (the owner's deletion rule, groups 1 and 2); `tests/integration/studentDeletion` (8 + 19 mutations) | permanentlyDeleteStudent erases the student's own work inside shared records (group 1) and takes them out of the class's shared records (group 2) |
| functions/accountsFunctions.js | +2830,5 | d | decision 60 (the owner's deletion rule, group 3); `tests/integration/studentDeletion` (6 mutations) | deletes the kept records when asked, else counts them for the receipt (group 3) |
| functions/accountsFunctions.js | +2838 | d | decision 60 (the owner's deletion rule, group 3); `tests/integration/studentDeletion` (6 mutations) | the kept-record counts go in the deletion audit entry |
| functions/accountsFunctions.js | +2846 | d | decision 60 (the owner's deletion rule, group 3); `tests/integration/studentDeletion` (6 mutations) | the kept-record counts go in the deletion receipt returned to the admin |
| functions/index.js | +55,10 | c | `tests/platform/functionsRegion.test.mjs`; `node scripts/functions-manifest.mjs --compare origin/main` identical (every endpoint resolves to us-central1 before and after) | FUNCTIONS_REGION = "us-central1" stated in setGlobalOptions: the region the CLI already gives every function (functionsRegion.test.mjs; manifest compare identical) |
| functions/lib/admin.js | +39,11 | d | decision 60 (the owner's deletion rule, group 1); `tests/integration/studentDeletion` (8 mutations) | six more per-student collections deleted with the student (group 1) |
| functions/lib/studentKeptRecords.js | +1,86 (added) | d | decision 60 (the owner's deletion rule, group 3); `tests/integration/studentDeletion` (6 mutations) | new: finds, counts and (when the district asks) deletes a student's kept records; audit entries become a receipt with no student id |
| functions/lib/studentOwnWorkErasure.js | +1,178 (added) | d | decision 60 (the owner's deletion rule, group 1); `tests/integration/studentDeletion` (8 mutations) | the own-work erasure (new): the student's entries out of checkpoints, syncs, operations, releases, TEAMS targets and ledger (outside ids wait for their first writer, O8) |
| functions/lib/studentSharedRecordScrub.js | +1,302 (added) | d | decision 60 (the owner's deletion rule, group 2, as the lead decided on 2026-12-12); `tests/integration/studentDeletion` (19 mutations), `tests/platform/studentSharedRecordScrub.test.mjs` | new: anonymises the student in Live Challenge tables, grade-export snapshots, TEAMS notices and principal reports (counts kept); removes them from TEAMS sync class records and copies and family-messaging test lists |
| functions/shared/teamsNotices.mjs | +547,3 | c | acts only on a deleted student's placeholder, which only a permanent deletion writes (group 2, decision 60); unit tests in `tests/platform/teamsNotices.test.mjs` (mutations caught) | send again counts a deleted student's placeholder, and is refused when no one else is left |
| functions/shared/teamsNotices.mjs | +552 | c | acts only on a deleted student's placeholder, which only a permanent deletion writes (group 2, decision 60); unit tests in `tests/platform/teamsNotices.test.mjs` (mutations caught) | send again drops the placeholder from the job |
| functions/shared/teamsNotices.mjs | +566 | c | acts only on a deleted student's placeholder, which only a permanent deletion writes (group 2, decision 60); unit tests in `tests/platform/teamsNotices.test.mjs` (mutations caught) | marked sent logs no Parent Contact for a placeholder |
| src/platform/gradeTransfer/gradeTransferHistory.js | +278,3 | c | acts only on a deleted student's placeholder, which only a permanent deletion writes (group 2, decision 60); unit tests in `tests/platform/gradeTransferReexport.test.mjs` (mutations caught) | download again: a placeholder row is not a line in the file |
| src/platform/gradeTransfer/gradeTransferHistory.js | +282 | c | acts only on a deleted student's placeholder, which only a permanent deletion writes (group 2, decision 60); unit tests in `tests/platform/gradeTransferReexport.test.mjs` (mutations caught) | download again: nothing to download when every row is a placeholder |
| src/platform/gradeTransfer/gradeTransferHistory.js | +285,2 | c | acts only on a deleted student's placeholder, which only a permanent deletion writes (group 2, decision 60); unit tests in `tests/platform/gradeTransferReexport.test.mjs` (mutations caught) | download again: placeholder rows left out of rows and withheld |
### The rules-matrix lane: decision 58

At `6b725b3b0` (the lane, with the spine `af5c7881a` merged). 53 new hunks; `npm run ledger:switches` lists each with its box and why. One recorded hunk (`functions/lib/weeklyPathHistory.js` +91,2, F6) was rewritten: the same lines now also pass `gradedAsOf`, and it keeps box a.

| Files | Box | Evidence | What |
| --- | --- | --- | --- |
| `src/TexasStandardsDashboard.jsx` (15), `src/platform/mastery/serverMasteryRecord.js`, `src/platform/mastery/teacherServerMasteryReads.js` | a | decision 58 (C); `serverMasteryRecord.test.mjs`, `studentMasteryProfilesTeacherQueryRules.test.mjs`, the TEKS browser check | the server's combined record beside the assignment evidence, labelled "MathMaster record (My Path, released tests, graded assignment evidence)"; export columns appended, none replaced; read after the first load, rules unchanged |
| `functions/lib/weeklyPathSync.js` (2), `functions/mathPathFunctions.js` (2), `functions/shared/weeklyPathGrade.mjs`, `functions/shared/weeklyPathHistory.mjs` (2), `functions/lib/weeklyPathHistory.js`, `src/platform/mastery/progressPresentation.js`, `src/platform/path/pathStore.js`, `src/platform/path/weeklyPathGoal.js` | a | decision 58 (A); `weeklyPathGradeMoment.test.mjs`, the journey's `weeksAndBoundaries` | a closed week graded as of its first publish, else 07:00 Chicago on the Monday after it. Seen by a student: the past week's grade and "N finished after this week was graded". Seen in Classroom: the grade a hand re-run sends. The teacher's table reads the same, since it shows the open week only |
| the rest of A's hunks in the same files (11) | d | decision 58 (A) | plumbing: the moment passed through, `gradedAsOf` kept on the sync record, imports |
| `functions/lib/pathActiveTime.js`, `functions/shared/pathActiveTime.mjs`, `functions/mathPathFunctions.js` (2), `functions/shared/weeklyPathCompletion.mjs` (3) | b | `PATH_ACTIVE_TIME_SWITCHES.record` off; `pathActiveTime.test.mjs`, the journey's `classWeek` (off: no session holds active time) | active time on a My Path session, bounded: at most 15 minutes an answer, never more than the real time since the last counted answer |
| `src/platform/path/usePathActiveSeconds.js`, `src/components/student/MyMathPathProductionContainer.jsx` (5), `src/services/pathSessionService.js` (2) | c | the server ignores the field with the switch off; nothing is stored or shown | the browser counts active seconds on a Path session and sends them with each answer |
