# The break plan, rehearsed: the findings

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**What this is.** Every step of [the fresh-start break plan](2026-12-12-fresh-start-break-plan.md) after the backup (C to G, then January) was run once, in order, in the emulators.
- **The made-up fall:** one district: two teachers, three classes, seven students with work in every kind of student record, answer keys, settings and Classroom links.
- **Each step:** through the real tool or function, dry run first, then the plan's own check, then its way back where the plan names one.

**The suite** is `tests/integration/breakRehearsal/breakRehearsal.test.mjs` (`npm run test:break-rehearsal:emulator`).
- It prints these findings, as **KG1 to KG23**, at the end of every run, from what it measured.
- Each gap is pinned as measured, with its number in the assertion's message, so the suite goes red when a gap is closed and the pin must be turned.
- It was mutation-checked, and each mutation turned it red:
  - the purge ignoring its kept-records option;
  - the resume repeating everyone;
  - the creation-stamp triggers ignoring their switches;
  - the administrator's record read at sign-in (the KG13 fix);
  - the draft rules never enforcing;
  - the undo removing nothing.

  Step D through the tool was checked six more ways, each red, when it pinned KG17 to KG20 as open: four of them closed a gap by hand in the code, only for the check. Those gaps have since closed (the connectors lane's P1, P1b, P1c and KG20 fixes, integration B), their pins are turned, and each turned pin was checked again the other way, each red: the probe back in the plan (KG17), a short list refused at the resume (KG19), a planned student gone from the roster refused as "moved" (KG18), a re-created student not refused (P1c), the readiness report counting the probe (KG20), and --verify's line 4 never failing (KG23).

  With KG1 and KG5 closed on the spine, their pins were turned and checked again the other way: the refusal and the tool's advice in their old words, the receipt counting the last run only, and `asPlanned` short of a student each turned the suite red. KG21 was found turning KG5.

**Step D, twice.** First as the batch case (the purge's library with the rule's batch, one student failing, then `--resume`). Then, on the fall seeded again with the roster's connection probe (`grades/test_connection`, which the app reads past by its id), through the plan's own tool, `scripts/purge-students.mjs`, in its own process:
- its plan;
- a run killed outright (SIGKILL) part-way;
- the same command again, then `--resume`;
- a run with one student failing, then `--resume`.

KG17 to KG20 came from that, and are closed (integration B: the tool now does step D in the plan's own order, one plan of the whole district, a stop or a kill finished by `--resume`; `--verify` is step D's check). KG23 is new. The connectors lane's I2 (2026-12-15) is pinned in the same steps:
  - a plan is refused unless the rule's dry run previewed every student, and its `--out` is left as found;
  - `--execute` refuses a dry-run file in the older shape, or one with a failed entry, even when its sha256 is the one typed;
  - `--verify`'s line 2 names a planned student it could not preview;
  - a run that deleted other than its dry run said (here a record made after the plan) ends `done-with-mismatch`, and a later check of a sibling plan counts only what that run actually deleted.
  - `--verify` takes the ticket's `--dry-run-sha256` (`451da4268`). It always names the dry-run file it checked against, and with the sha typed it refuses a dry-run file changed since the plan, reading nothing.

**The corrected plan text** is proposed as a diff in [2026-12-13-break-plan-corrections.md](2026-12-13-break-plan-corrections.md).

**Not rehearsed.** Steps A and B (Google's managed export and its restore) are console steps. The plan document is unchanged.

**In one line.** The break itself (C to G) works with small corrections. The January steps do not, as built: they need two code changes, a third one designed already but not built (the browser carrying its district), and five steps the plan does not have.

## Turned since: the browser carries its district (lane district-switches, 2026-12-13)

The browser carrying its district is now built, behind its switch `BROWSER_CARRIES_DISTRICT`, **off as shipped** (`src/platform/district/browserCarriesDistrict.js`; the 22 writes, 17 collections, are listed in `tests/platform/browserCarriesDistrict.test.mjs`). The suite turns it **on in its own process only**, and wires every browser it signs in exactly as `src/firebase.js` does. Three pins turned:

- **KG10 closed.** The assignment a teacher creates from the browser is written with the caller's district (G 27).
- **KG12 (2) closed.** With the draft rules enforced, the teacher's browser create and preference save are both written (January, week of 12). KG12 (1), the rules' switch being a document nobody writes, is still open, and so is the session with no claim.
- **KG8 closed, with an order the plan must say.** A save carries the district only from a token that has the claim. At F 23 no token has it yet (G 26 issues it), so the forced backfill is still lost at the teacher's next save. In step G, with the claim, the backfill with `--browser-carries-district` stamps the record and the teacher's next save keeps it. After that, line 3 of the readiness report is READY at G 28 and G 29, and the second district's record (KG15) no longer waits on that preference.

So the order is:
1. Release the browser with the switch on.
2. Put the claim on every token (G 26, then the claims tool).
3. Only then backfill the nine collections the browser rewrites whole.

The tables below are as first measured.

## The three asked for in depth

### KG10 / KG12: the browser's writes carry no district

**Measured.** Nothing in `src/` adds `district` to any write.

**Assignments, while the rules are not enforced (G 27):** a teacher's assignment created in the browser is written without a district. The server's own trigger on every assignment write stamps it a moment later from its owner's staff record, so it ends up stamped:
- the trigger is `absorbSharedStudentControls`, `functions/accountsFunctions.js:1922`;
- it runs under `withRecordDistrict` and stamps through `stampFromAnchor` (`functions/lib/districtRequest.js:388`).

**With the two-district rules enforced (12 January), these are refused:**
- **a browser create:** a teacher's new assignment, and their saved preference. The rule is `recordInCallerDistrict`, `firestore.rules.district-draft:71-78`, which needs the new record's `district` to equal the caller's claim. No trigger can help, because the record is never written.
- **a session with no claim:** refused even its class.

Already-stamped records read as before, to teachers and students.

**Who is affected, in a real week from 12 January:**
- every teacher who makes an assignment, writes a parent-contact log or a support note, or saves a preference;
- every student whose browser saves a draft, a check-in, a help acknowledgement or a step of My Path.

From the code, 17 top-level collections are created or saved whole by the browser:

| Collection | Stamped by the server today? | Anchor a trigger could use |
|---|---|---|
| assignments | yes, by `absorbSharedStudentControls`, after the write | owner's staff record |
| studentResponseCheckpoints, presence, askTeacherQuestions, liveSpotlightFrames | yes, the four creation-stamp triggers (`functions/platformFunctions.js:221-224`), **on create only** | student → class |
| modelingLabDefinitions | no | its assignment's owner |
| walkthroughSessions | no | teacher email or class |
| studentWorkspaceDrafts, helpAcknowledgements, pathHistory, studentSupportEvents, parentContactLogs | no | student → class |
| liveSpotlightRequests | no | class |
| assignmentAuthoringDrafts, assignmentQuestionReviews | no | owner's staff record |
| teacherPreferences, assignmentReviewScreenshots | no | **none in the record** (uid only) |

**Records under a student's roster row** (responseDetail, scratchpads, attemptSignals and five more) need no district of their own. The draft takes their parent's district (`rosterInCallerDistrict`, `:83-88`) and allows a missing one (`newRecordDistrictIsCallers`, `:96-100`). Several of them list their keys exactly, so a helper **must not** add `district` there.

**The shared settings documents must not carry one either** (`noDistrictKey`, `:2463`).

**The options:**

| | What | Cost | Verdict |
|---|---|---|---|
| (a) | More creation-stamp triggers, one per collection above. These are new functions, so they need the owner's yes for the named list. | A function each, plus a read of the anchor per write. Two collections have no anchor. | **Cannot work once the rules are enforced:** a create without a district is refused before any trigger runs. For whole-saved records the next save drops the stamp (rules off) or is refused for changing it (rules on, `districtUnchanged`). Useful only as a safety net. |
| (b) | The browser adds `district` from its own token claim on those writes, behind a switch. The rules check that it equals the claim. | About 17 call sites in 16 files, plus one helper. The draft stores' rebuild (`functions/shared/workspaceDraftSchema.mjs:1116`, `recoveryAnswerDrafts.js:285`) must keep the field. The detector test needs updating. | **What the draft assumes**: its comment at `:128-131` and the enforcement design's points 2 and 6. Already designed and accepted: `docs/plans/2026-12-10-browser-carries-district-design.md` (§3: "Each must write `district: session.district`"). Not built. |
| (c) | The rules accept a create without a district while a named flag is on, and a trigger or the next server touch stamps it later. | A rules branch per collection, plus triggers for the collections no server touches. | Weighed and rejected in the enforcement design (its lenient option C). Not in the draft. It also reopens the window the rules exist to close. |

**First-load cost of (b): zero if placed right.**
- **The claim is already on the session:** `src/auth/AuthProvider.jsx:53` puts `district: claims.district` on it.
- **There is already an accessor nobody calls yet:** `callerDistrict(session)`, at `src/platform/district/districtSettings.js:57`.
- **There is no shared write helper:** every site calls the Firestore SDK directly.
- **Where the helper should live:** `src/platform/district/districtSettings.js`, which is already in both Homes' first load through `App.jsx:357`, or a holder in `src/firebase.js`, which every store imports.
- **Where it must not live:** imported from `AuthProvider.jsx`, which would put it on the sign-in page.
- **Writers already in the first load:** App, askTeacherStore, workspaceDraftStore, pathStore, studentOutbox, useStudentSpotlight, teacherPreviewNavigation. Teacher Home also loads LiveClassMonitor, teacherTopicStyle and studentSupportStore.
- **Writers loaded on demand:** workspaceAssignmentActions, the three preflight stores, parentContactStore and recoveryAnswerDraftStore.
- **How to confirm it:** `npm run build && node scripts/check-first-load-budget.mjs` before and after.

**Recommendation:** (b), as designed, with the creation-stamp triggers kept as a correction and safety net. It must ship, with its switch on and every account carrying the claim, before the rules are enforced.

### KG13 / KG14: sign-in once the claim is required

**Measured (19 January).** Accounts that exist keep working, with one exception, the administrator.
- **Who still gets in:** a returning teacher of the fall (teacher role, no district) is given the claim at sign-in. PIN and Google students already linked are served. A new PIN student's first sign-in is served too.
- **KG13, the root administrator:** refused by `resolveSignedInRole` ("This account is not assigned to a district.") **even after the claims tool has given the account the district**. Their other calls are served, but the app calls `resolveSignedInRole` after every sign-in, so they cannot use the app.
- **KG14, a first sign-in:** refused for a teacher the administrator added in January and for a new student signing in with Google.

**Where it is thrown:**
- **KG14:**
  1. The request wrapper (`withCallerDistrict`, `functions/lib/districtRequest.js:108-151`) looks for the caller's record by the role claim (`accountRecordPathFor`, `functions/shared/districtTenancy.mjs:455-460`). A first sign-in has no role yet, so no record is read.
  2. `accountDistrictId(null)` then throws under `claimRequired` (`:271-272`), and the wrapper marks the request "unknown district".
  3. The handler's first stamp (`functions/accountsFunctions.js:343`, before the role is even decided) refuses it.

  The teacher's staff record, which names the district, is never read. A new Google student never reaches `linkGoogleAccount` (`functions/classroomFunctions.js:290`), which reads the roster row and would issue the claim (`:394`). That call is refused the same way (`:344`).
- **KG13:** `resolveSignedInRole` does not read the root administrator's staff record (`functions/accountsFunctions.js:347-349`). So `signInClaimsFor(nextClaims, null)` calls `accountDistrictId(null)`, which throws under `claimRequired`. The claim already on their token is never consulted (`signInClaims`, `districtTenancy.mjs:296-301`).
- **The PIN path works because** `studentSignIn` is called with no sign-in: the wrapper decides nothing, and the handler settles the district from the roster row (`settleRequestDistrictFromRecord`, `districtRequest.js:220`) before stamping.

**Why the claims tool skips accounts with no role** (`scripts/lib/districtClaimsBackfill.mjs:88`): it finds an account's record by its role (a teacher by email, a student by student id), and "a district is never given by guess". With no role there is no record to read. That is correct: a first sign-in has to be fixed at sign-in, not by the tool.
- **A new teacher:** `setTeacherAccess` (`accountsFunctions.js:2063-2109`) creates no account. It sets claims only if the staff record already holds a uid. A new teacher's account is first created by their first Google sign-in.
- **No blocking sign-in function** (`beforeUserCreated` / `beforeUserSignedIn`) exists anywhere.

**Who is affected, in a real week from 19 January:**
- the administrator, every time;
- every teacher added after the 19th;
- every new student who signs in with Google.

**Fix points** (none made):

| # | Where | What | Risk |
|---|---|---|---|
| 1 | `accountsFunctions.js:347-349` | Read the root administrator's staff record too (KG13). | Low |
| 2 | `districtRequest.js:114-124` | For the two first-sign-in calls only (`resolveSignedInRole`, `linkGoogleAccount`), treat a sign-in with no claim as "no district yet", as `studentSignIn` is treated. | An allow-list in the one wrapper. Note that `settleRequestDistrict` will not override "unknown" (`functions/lib/districtGuard.js:115`), so this is needed for 3 and 4. |
| 3 | `accountsFunctions.js:343` | Settle the district from the staff record (teacher) or `studentDirectory` → roster row (student) before the first stamp. | Low, local; needs 2 |
| 4 | `classroomFunctions.js:344` | Settle from the roster row it reads (`:364`) before stamping, so the claim is issued at `:394`. | Low; needs 2 and 3 |
| 5 | `setTeacherAccess` | Set claims ahead of time on an existing account. | Does not cover new accounts, so not a fix on its own |
| 6 | A blocking sign-in function | Set role and district before the first token. | Highest: an Identity Platform upgrade (a project and billing change), latency on every sign-in, and a third claim writer beside the two the tests hold |

**The design's assumption that missed it:** the callers'-district design (`docs/plans/2026-12-11-callers-district-design.md:405-409`) assumes the staff record decides a sign-in with no label. But the record is found through the role claim, which a first sign-in does not have.

### KG9 / KG16: the settings copy, and KG8 teacherPreferences

**Where the copy belongs.** `scripts/copy-district-settings.mjs` refuses until the district's record is the only one and active, so it goes after step 21.
- **Its check:** readiness line 4 READY ("every settings document the program copies is there and equal to its source").
- **But line 4 stays READY only while every change is written to both copies.** Measured: one change of the family-messaging setting with `dualWriteDistrictSettings` off made line 4 "differs from its source"; with it on, the next change made the copies equal again.

So the order is the settings design's own (`docs/plans/2026-12-10-district-settings-per-district-design.md`, steps 4 then 5):
1. The server writes both copies (`dualWriteDistrictSettings` on, in the release of step 22).
2. Then the copy.
3. Then the check.

That covers the two documents only the server writes. The seven settings teachers save from the browser need the browser's half of step 4, and that needs the browser to carry its district (KG10/KG12). Until then, a teacher's save after the copy makes line 4 NOT READY again.

**teacherPreferences (KG8).** The backfill refuses it: "Only with --browser-carries-district, once the browser carries the district on its saves" (`scripts/lib/districtBackfill.mjs:87-90, 133`).
- Forced with the option, it is stamped, then loses the district at the teacher's next save from the browser (measured, through the deployed rules).
- The browser's save (`src/platform/classroom/teacherTopicStyle.js:47`) writes the style and the time only. The deployed rules already accept the caller's district beside them.

**Its check and order:** line 3 for teacherPreferences, READY only once (b) is live. Run its backfill with `--browser-carries-district` after the browser carries the district, never before.

**Who is affected:** every teacher who has saved a topic style. Line 3 stays NOT READY, and the second district's record is refused (KG15).

## Every finding

| | Step | Measured | Who it affects | Fix and cost |
|---|---|---|---|---|
| KG1 | D 14 | "Run it again" is refused while the journal is there; the same command with `--resume` sends only the unfinished students (`scripts/lib/studentPurge.mjs:223`). | The operator, once | Wording: "with --resume". **Closed** (connectors lane, `19fc092cb`): the refusal and runbook step 4b say it. Through the tool after a kill (KG18) its count of students "not finished" includes the one the rule finished, and `--resume` is then refused. |
| KG2 | D 15 | The purge deletes its journal when done; the receipt file holds counts. One audit entry per student (`student_permanently_deleted`). | The operator | Wording: check the audit log. **Closed** (connectors lane, `19fc092cb`): the tool says so when done, and so does runbook step 4b. |
| KG3 | C 10 / D 15 | Nothing names a student afterwards, except the outside-ids lookup, which the rule does not delete yet (no writer in production). Seen once: the scrub of `districts/{id}/status/*` lists only districts that have a record document (`functions/lib/studentSharedRecordScrub.js:288`). | Nobody in this order | Watch: if the outside-ids writer ships first, the purge must learn it. The status case is **closed** (connectors lane: a collection-group read in `studentSharedRecordScrub.js`, for the audit lane's review). |
| KG4 | C 10 / D 15 | "Teacher content unchanged" is not literal: an assignment's per-student entries and a teacher's discipline reports lose the student's entry. | The operator's check | Wording |
| KG5 | C 10 | After a resume, the receipt counts the resumed run only (1 of 7 here). It has no rewrite counts, and its names differ from the dry run's. | The operator's check | **Closed** (connectors lane, `db7ad96a9`), per plan: the receipt adds up every run of its plan, and its `asPlanned` equals the dry run's totals literally (the batch case, and through the tool for a plan stopped and resumed). Through the tool the district's purge took five plans (KG17 to KG19), so the check is made plan by plan; the plan cut by a kill (KG18) keeps a "pending" receipt. |
| KG6 | D 15 | The readiness report has no "student records" line. Use `backfill-district.mjs --count-all`: 45 student collections, all 0. | The operator's check | Wording, or a readiness line (small) |
| KG7 | F 22 | The four triggers act only with "one district per request" on (`functions/lib/creationStamp.js:79`), so from G 26. | Nobody: no students between F and G | Wording |
| KG8 | F 23/24 | teacherPreferences cannot be stamped and kept (above). | Teachers with a saved style; the second district | (b) |
| KG9 | F 24 | Line 4 needs the settings copy, which the plan does not run. | The operator's check | A step |
| KG10 | G 27 | The browser's creates carry no district. Assignments are stamped by the server's trigger; 12 other collections are not. | Line 3 of the readiness report, from the first save | (b) |
| KG11 | G 28 | The report judges the switches of its own checkout (line 5), so it must run from the released one. Line 6 counts staff without the label. | The operator | Wording, plus the claims-tool step |
| KG12 | 12 January | The rules' switch is a document nobody writes. Enforced, the browser's creates and whole saves are refused, and so is a session without the claim. | Every teacher and student | (b); the claims tool; a step to write the switch. (1) **Closed** by `scripts/set-district-rules-flag.mjs` (the switches lane): it writes the flag only with lines 1, 3 and 6 READY (measured: refused on the 12th of this rehearsal on line 6, accounts without the label, and line 3, records G 30's way back left unstamped; turned on late in January; turned back from its receipt). It cannot see which rules are deployed: release the draft rules first, then the flag. (2) **Closed** with the browser carrying the district. |
| KG13 | 19 January | The administrator cannot sign in. | The administrator | Code: fix point 1. **Closed** (export-purge lane): the administrator signs in under claim required, carrying the district, and after the claims tool. |
| KG14 | 19 January | First sign-ins are refused (new teacher, new Google student). | Every new teacher and Google student | Code: fix points 2 to 4. **Closed** (export-purge lane): a new teacher's first sign-in is settled from their staff record; a new Google student is asked to link, links with the class code, and then signs in as that student in the district. |
| KG15 | late January | Five things (below). | The second district | Several, below. (4) and (5) **closed** (export-purge lane); (1) to (3) open. |
| KG16 | F 24 | The copy goes stale at the next change without dual writes. | Line 4; settings readers once districts read their own copy | Order: dual-write on, then copy. **Closed on the check** (export-purge lane): line 4 is NOTED while dual writes are off and READY only judged as the released code with dual writes on. |
| KG17 | C 8 / D 12 | **Closed** (connectors lane, P1): the plan of the whole district leaves the connection probe out by its id, names the students only, and writes its dry run. | The operator, at the first command of the purge | Closed |
| KG18 | D 14 | **Closed** (connectors lane, P1b): after a kill between the roster delete and the journal write, the same command says "(n-1 of n; 1 more no longer on the roster ...)", and `--resume` finishes: the gone student is answered as already gone (notFound 1) and the receipt is "done", interrupted and resumed once. One plan, one `--out`. | The operator, after a dropped Cloud Shell or a closed laptop | Closed |
| KG19 | D 14 | **Closed** (connectors lane, P1b): a plan by list, stopped by one student failing, is finished by `--resume`. | The operator | Closed |
| KG20 | D 15, F 24, G 28 | **Closed** (connectors lane, KG20 slice 1): the probe is counted apart; "backfill grades" and line 12 are READY (line 12 names it as left out); the backfill never stamps it; G 28's not-ready lines are 5 and 6 only. | The operator's checks at 15, 24 and 29 | Closed |
| KG21 | C 10 | **Closed** by changing the check (connectors lane): step D's check is `--verify --plan <sha>`, which reads the database in four lines (planned students finished or gone; the scope empty and the rule's dry run touching nothing; no document naming a planned id; no collection the plan deletes nothing from has lost a document). Measured right after each plan's run: four PASS for the plans by list and by class; the plan of the rest FAILs line 3 on the outside-ids entry (KG3). The receipt carries what was actually deleted, as information. | The operator's check | Closed |
| KG22 | January, before the 12th | With the browser carrying its district (KG8 closed), a save from a token older than the account's claim still rewrites teacherPreferences without it. Measured: after the backfill, a save from a session opened before G 26 (token not yet refreshed) dropped the district, though the account had the claim. Tokens refresh within the hour; an account that has not signed in since G 26 gets the claim only from the claims tool. | Every teacher with a tab open across the release | Order: the browser's switch, the claims tool, an hour, then the teacherPreferences backfill (in the corrections). |
| KG23 | C 10 | **Closed** (connectors lane, `e76676c17`): checked again after the later plans of the same purge ran, an earlier plan used to FAIL `--verify`'s line 4 (the later plans' deletions read as its loss). `--verify` now subtracts the deletions recorded by the receipts of other plans in the same output folder. Measured with every plan's `--out` in one purge folder: each late check passes and names the receipts it counted; with one receipt moved out of the folder, line 4 FAILs. With the audit's fourth pass (`98fb1a576`): a sibling whose run was cut off counts only what it actually deleted, so a check made then FAILs line 4 (X3); a copied plan folder is counted once (X1); a run refuses a dry-run file that is not the one the plan printed (`--dry-run-sha256`). | The operator who checks every plan again at the end | Closed. The runbook: every plan's `--out` in one folder. |
| KG24 | G 27 | A plain typed answer is graded by the device, never by the server. A literal question as the workspace publishes it keeps its key in `answer` (Preflight refuses `acceptedAnswers`); the server's grader marks a literal only by `acceptedAnswers` (`functions/shared/ordinaryResponseGrading.mjs` hasAnswerKey: "no-answer-key"), so `ingestStudentSubmissions` records the browser's sanitized record (gradedBy client). Found when the rehearsal's assignments became real publishes: the old hand-made question carried `acceptedAnswers`, which no publish writes. A typed answer in a field (multiAnswer) is server-graded. | Every assignment with a plain typed answer, any day (not a district finding) | Code: the literal grader reads `answer` as the key too (small), or Preflight writes `acceptedAnswers` |

**KG15, the second district, in the order met:**
1. Its record is refused while any record lacks a district: three records made during G 30's way back with the switches off (the saved preference no longer: KG8 closed).
2. It is inert until `knownDistrictsFromRecords` is on, which the plan never names.
3. No tool imports a roster (`scripts/report-roster-file.mjs` only reads). The administrator's own tools put the new district's teacher and class in the first district.
4. **Closed** (export-purge lane, by KG14). Its teacher is refused while the server does not know the district, and signs in once it does, with the claim required or not, carrying the new district.

   Its PIN students sign in, carrying the new district.
5. Through the browser, under the enforced rules, the two districts see nothing of each other. `listClasses` gives the new district's teacher its own class only: the two-district rehearsal's finding 4a, **closed** (export-purge lane).

**Fixes for KG15:** the KG14 fix points; a roster import; `listClasses` scoped to the caller's district; and "knownDistrictsFromRecords on" as a step.

## The records the rehearsals seed, as the app writes them (2026-12-16)

Both rehearsals seed every record in the shape its writer gives it (`tests/integration/breakRehearsal/realShapes.mjs`). Either the writer's own code builds it: the teacher's publish (`src/app/teacher/workspaceAssignmentActions.js`, run as written), the key shadow's plan, the class model, the PIN hash, and the catalog, CCMR plan, override, family-contact, Path-bank, evidence and weekly-goal builders. Or it is a copy of a callable's inline literal, pinned in G 27 against what the callable wrote in the emulator: saveClass, createStudentAccount, setTeacherAccess, linkGoogleAccount, the first PIN sign-in, saveClassroomCourseMapping. Records the deletion seed lends the fall are checked against their builders (presence, response checkpoint, Ask Teacher question, workspace draft, weekly goal) and against the grading's own evidence event.

Seeds the app could not have written, now as it writes them:
- an assignment naming its teacher (`teacherEmail`), with `status`, `activityRole`, a nested `assignment` and `publishedAt`: no publish writes any of them (the K2 outage passed because of this);
- answer keys as `{ answers, digest }`: the shadow writes `keysByQuestionId`;
- a typed answer keyed by `acceptedAnswers`, which Preflight refuses (KG24);
- a Geometry class: not a MathMaster course (`normalizeClassInput` refuses it);
- a "Homework pass" class reward: the catalog save refuses any reward that names homework;
- staff records with `displayName`, roster rows without the create's fields and with the seed's period in another period's class, a Google link and a PIN credential missing fields their writers write;
- Classroom mappings keyed by class id (the writer keys them by teacher and course), a roster link of four fields, Path bank items as raw seed items (the import stores the compiler's document);
- `settings/serverGrading { enabled }` (the switches are `splitGradeRecords`, `requireStepWork`), outreach settings and grade trackers with fields nobody writes;
- from the deletion seed: evidence events carrying an authorization context no writer puts on one; a weekly goal the freeze refuses (due date outside its week, fewer sessions than asked with no accepted reason, a slot with no valid standard).

The connection probe (`grades/test_connection`) has no writer; the tools know it by its id alone. `examQuestionBank` has none today (a legacy collection), and its record stays as the data map names it.

## Steps the plan does not have

| Where | The step |
|---|---|
| The release of step 22 | `dualWriteDistrictSettings` on (KG16) |
| F, between 21 and 24 | `node scripts/copy-district-settings.mjs`: dry run, then `--execute` with its fingerprint (KG9) |
| Before 12 January | (b) live, then `node scripts/backfill-district-claims.mjs`: dry run, then `--execute` (KG12, KG11) |
| 12 January | Write `platformFlags/districtTenancy` `{ enforced: true }` (KG12) |
| Late January | `knownDistrictsFromRecords` on; a roster import; a backfill and count again before the second record (KG15) |

## What ran as the plan says

- **The purge:**
  - as the batch case: dry run, then a stop part-way and the resume;
  - through the tool: one plan of the whole district (the probe left out), a re-created student refused, a plan by list with one student failing and resumed, a plan by class killed and resumed, the rest of the district in one run; `--verify` after each;
  - kept records deleted with the typed confirmation;
  - no student record and no student account left.
- **The district's record:** dry run, written, then a second run unchanged.
- **Stamping, and the backfill:** from the printed plan, then its undo (the state returns) and forward again.
- **The sign-in claim and one district per request.**
- **A made-up class:**
  - PIN sign-in, and a Google student linking with the class code;
  - an assignment, answers graded by the server, and a teacher's full credit;
  - the grade pushed to a test Classroom course.
- **The scheduled jobs:** every one, then per district.
- **Each switch off:** the class still working.
- **The second district, late January, after its record and roster** (RL1 to RL4, from the pilot and switches lanes):
  - **RL1:** a whole Live Challenge game in district B through the callables, by B's teacher and B's PIN student: launched, joined, three rounds, finished, the recap. Every top-level record it added or changed carries B; nothing of A's changed.
  - **RL2:** with one district per request on, the administrator signed in for B is refused A's room (the host roster, cancel) and a launch for A's class; A's records unchanged.
  - **RL3:** the overdue-round job, with the step's switches (knownDistrictsFromRecords and scopeJobWalks on): it lists B from its record, and B's own pass closes B's overdue round. Closed by the job lister; not a gap.
  - **RL4:** under the enforced rules, the seven role-wide lists (rows 1 to 5, 7 and 8) are refused with `QUERIES_ASK_BY_DISTRICT` off. With it on, each lists only the caller's district: A's people A's records; B's teacher B's class and nothing of A's. The switch must be on before enforcement.

Nothing was refused in the logs that should not have been.
