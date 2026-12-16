# Lane district-switches: the browser carries its district

From the design `docs/plans/2026-12-10-browser-carries-district-design.md` (sections 3 and 4), built 2026-12-13.

## The switch, and why its hunks are box (b)

- **The switch:** `BROWSER_CARRIES_DISTRICT` in `src/platform/district/browserCarriesDistrict.js`, **off** as shipped. `vite.config.js` defines the constant `globalThis.__BROWSER_CARRIES_DISTRICT__` from it.
- **What each of the 22 writes asks:**
  - a record held in a variable: `ON ? db.withCallerDistrict(record) : record`;
  - a record written out: `{ ...fields, ...(ON ? db.callerDistrictField() : null) }`;
  - an async write waits first: `if (ON) await db.callerDistrictReady();`;
  - the end of a walkthrough, a synchronous write, waits through its own write function: `(ON ? db.callerDistrictReady().then(writeEnd) : writeEnd())`. Off, the build inlines it to today's write.
- **Off is byte for byte today's.** The constant folds and the minifier drops `...null`, so every write is today's record. Not one first-load byte was added (exact gzip, `FIXED_STAMP` build; spine `d5cc55c1f` against this lane):

  | Page | Spine | This lane |
  | --- | --- | --- |
  | signIn | 136,825 | 136,825 |
  | studentHome | 706,964 | 706,964 |
  | teacherHome | 821,804 | 821,804 |

- **How it stays at zero.** The helpers ride on `db`, which every one of the writes already holds. `src/firebase.js` calls `carryCallerDistrict(db, auth, onIdTokenChanged)` only while the switch is on, so no store imports anything new.
- **The tests that hold this:**
  - `tests/platform/browserCarriesDistrict.test.mjs`:
    - the switch is false as shipped;
    - both forms write today's record when off;
    - the 22 sites, the waits, and that nothing else asks the switch;
    - a detector that finds every create or whole save of the 17 collections.
  - `tests/rules/browserCarriesDistrictRules.test.mjs`: the rules matrix.
- **On, what it adds:**
  - `district`, from the signed-in person's own token claim, and nothing when the token has none (never a guess);
  - the async writes, and the end of a walkthrough, wait for the token to be read first.

## The sites: 22 writes, 17 collections, 16 files

| Collection | File | Form | Waits |
| --- | --- | --- | --- |
| assignments | `src/app/teacher/workspaceAssignmentActions.js` (publish batch) | held | yes |
| assignments | `src/app/teacher/workspaceAssignmentActions.js` (`addDoc`) | written | yes |
| modelingLabDefinitions | `src/app/teacher/workspaceAssignmentActions.js` | written | yes |
| walkthroughSessions | `src/App.jsx` (sync on change) | written | **no** |
| walkthroughSessions | `src/App.jsx` (end) | written | yes (its own write function; the lead, 2026-12-13) |
| walkthroughSessions | `src/app/teacher/teacherPreviewNavigation.js` (retired walkthrough) | written | yes |
| presence | `src/App.jsx` (heartbeat) | written | **no** |
| studentResponseCheckpoints | `src/app/student/studentOutbox.js` | written | yes |
| studentWorkspaceDrafts | `src/platform/persistence/workspaceDraftStore.js` | written | yes |
| studentWorkspaceDrafts | `src/platform/recovery/recoveryAnswerDraftStore.js` | written | yes |
| askTeacherQuestions | `src/platform/supports/askTeacherStore.js` | held | yes |
| helpAcknowledgements | `src/platform/supports/askTeacherStore.js` | held | yes |
| liveSpotlightFrames | `src/app/student/useStudentSpotlight.js` | written | **no** |
| liveSpotlightRequests | `src/components/teacher/LiveClassMonitor.jsx` | written | yes |
| teacherPreferences | `src/platform/classroom/teacherTopicStyle.js` | written | **no** |
| parentContactLogs | `src/platform/teacher/parentContactStore.js` (two writes) | held | yes |
| studentSupportEvents | `src/platform/teacher/studentSupportStore.js` | held | yes |
| assignmentAuthoringDrafts | `src/platform/preflight/incompleteAssignmentDraftStore.js` | held | yes |
| assignmentReviewScreenshots | `src/platform/preflight/teacherReviewScreenshotStore.js` | held | yes |
| assignmentQuestionReviews | `src/platform/preflight/assignmentQuestionReviewStore.js` | held | yes |
| pathHistory | `src/platform/path/pathStore.js` | written | yes |

- **The draft stores** also wait inside their held-draft transaction (`transact:`).
- **Never carried, and held by the test:** records under a roster row (for example `grades/{id}/...` in `caseReviewStore` and `supportEvidenceStore`) and the shared settings documents.

## The five synchronous writes: decided (the lead, 2026-12-13)

These five run synchronously and were built without a timing change (no B2).

- **Decided:** presence, walkthrough sync, spotlight frame and teacherPreferences stay as they are: a later write repairs each.
- **Walkthrough end now waits.** No later write repairs it. It cannot run before the first token is read in practice, but that is not left to practice: with the switch on, it waits for the token to be read (`writeEnd`, above). It is one write at the end of a session, and nothing on screen waits for it: the session ends locally at once.

What follows is what was found before the decision.

- **When one goes without the district:** only when it is made in the moment between a sign-in (or a change of user) and the reading of that user's token. That read is local (`getIdTokenResult` decodes the token already held), so the window is short.
- **A refresh is not a window.** The same user's token refreshed (hourly) keeps carrying what was read until the new token is read.
- **Before rules enforcement**, a write without the district is accepted as today.
- **Under enforcement**, a create without it is refused, and so is a whole save that would drop it (`recordInCallerDistrict`, `districtUnchanged`).

| Write | What happens to one sent too early | Retried? |
| --- | --- | --- |
| presence (`App.jsx`, heartbeat) | Refused under enforcement. The failure is swallowed ("a missed heartbeat self-heals on the next one"). | **Yes:** the heartbeat repeats every 20 s (`HEARTBEAT_INTERVAL_MS`), and the next beat carries it. |
| walkthrough sync (`App.jsx`) | Refused under enforcement and logged ("Could not synchronize Walkthrough"). | **Not by itself.** It is rewritten on the next change of the live session. |
| walkthrough end (`App.jsx`) | Refused under enforcement and logged ("Could not end Walkthrough"). The session document stays active until it expires. | **No.** It is one-shot. **Now it waits instead** (decided above). |
| spotlight frame (`useStudentSpotlight.js`) | Refused under enforcement. The student sees "Presentation connection interrupted…". | **Yes:** frames repeat as the student works. |
| teacherPreferences (`teacherTopicStyle.js`) | Refused under enforcement. On the sync path: "Not saved this time; the next sync tries again". On the chooser: returns false, and the browser's own copy stands. | **On the next sync** (opening the Classroom screen). It is a click, in practice long after sign-in. |

## The three key lists (the design's "check for a key list when built")

| Collection | Live rules | Draft rules | Verdict |
| --- | --- | --- | --- |
| studentResponseCheckpoints | No list of allowed keys (`hasOnly`). A deny list, `checkpointCarriesNoGrade` (grade fields refused). `district` is not on it. | The same, plus `recordInCallerDistrict()`. | `district` is accepted. |
| studentWorkspaceDrafts | No allowed-key list. A deny list, `workspaceDraftCarriesNoGrade`. `district` is not on it. | The same, plus `recordInCallerDistrict()`. | `district` is accepted. |
| assignmentQuestionReviews | No key list of either kind. Only `ownerUid` and `assignmentId` are checked. | The same, plus `recordInCallerDistrict()`. | `district` is accepted. |

The rules matrix test shows the same, by writing to every one of the 17 collections:
- **live rules:** both today's write and the write carrying the caller's district are accepted;
- **draft rules, enforcement off:** both are accepted;
- **draft rules, enforcement on:**
  - accepted: the caller's own district, and for the 8 collections saved whole, a save over a record already in the caller's district;
  - refused: another district's, and a missing district.

## Where this differs from the design: the draft stores

- **The design** (section 4) adds `district` to the rebuilt draft in `functions/shared/workspaceDraftSchema.mjs`, which is shared with the server.
- **Built:** the store adds it after the rebuild, at its `transaction.set`. The shared schema and `src/platform/recovery/recoveryAnswerDrafts.js` are untouched.
- **What it gives:**
  - the rebuild keeps the field, because the field is added on every write while the switch is on;
  - the server's own reading of the schema does not change;
  - off, not one byte changes.
- **Moving it into the schema** would put the field in the server's code too. That is the lead's call.

## Anchors: teacherPreferences and assignmentReviewScreenshots

- **What was accepted.** The browser writes the district, and the rules check it against the claim (`districtKeyIsCallers`; draft rules `recordInCallerDistrict`).
- **The backfill today** stamps every record of a collection with the one district it runs for (`--district`). It uses no per-record anchor.
- **For a second district,** each record's district can be found from the account:
  - **teacherPreferences/{uid}:** the document id is the uid. Then: uid → the Auth account → its email → `teacherDirectory/{email}` → `district`.
  - **assignmentReviewScreenshots:** `ownerUid` → the same path. Its `assignmentId` → `assignments/{id}` → `district` is a second anchor, and the two must agree.
- **The uid → email → `teacherDirectory/{email}` path already exists** in `scripts/lib/districtClaimsBackfill.mjs`, the one district it runs for:
  - it reads each account with `auth.getUser(uid)`;
  - it reads the teacher's record from `teacherDirectory/{email}`;
  - an account whose record cannot be found is left alone, never guessed.
- **The server's record-district wrapper** uses the email → `teacherDirectory` half of it as the assignments anchor (`functions/lib/districtRequest.js`, `staffRecordPath`).
- **A named gap, for the record backfill: no tool stamps from these anchors yet.**
  - **Where it belongs:** the record backfill, `scripts/backfill-district.mjs` with `scripts/lib/districtBackfill.mjs` (built in the phase-2 work, `claude/district-platform-phase2`). It is not the claims backfill: that one stamps tokens, not records.
  - **What it would add:** for teacherPreferences and assignmentReviewScreenshots, the district read per record through the anchors above, in place of the one `--district` typed for the run; a record whose anchor cannot be found, or whose two anchors disagree, left alone and counted, never guessed.
  - **When it is needed:** only once a second district's teachers are in the same database. With one district, the typed `--district` is right for every record.

## The teacherPreferences old-tab drop

`saveTeacherTopicStyle` writes `teacherPreferences/{uid}` whole: the style, the time, and (on) the district.

- **When an old tab drops the field.** An old tab is one built before the release with the switch on and still open after it. It drops the district only when, in that tab:
  - the teacher changes the topic style in the Classroom screen's dropdown (`ClassroomManagerV2.jsx`, `chooseTeacherTopicStyle`); or
  - the first sync saves a style chosen earlier in that browser. That happens only when nothing is saved for the teacher yet, so no stamped record exists to lose its district.
- **How often:** at most once per change of the setting, per teacher still on an old tab.
- **Before enforcement:** the save is accepted and the record loses its district. Line 3 of the readiness report reads NOT READY until it is repaired.
- **Under enforcement:** the save is refused, because it would change the district. Nothing is lost, and the browser's own copy stands.
- **What repairs it:**
  - the teacher's next save from a new tab, which carries the district again;
  - or the backfill of teacherPreferences with `--browser-carries-district` run again (readiness line 3 shows when that is needed).
- **What keeps old tabs short-lived:** the stale-build notice (`useBuildFreshness`). It checks on load, whenever the tab is shown again, and every 15 minutes.
- **For support, when an old tab's save is refused under enforcement:**

  > A teacher who changed the Classroom topic style in a tab opened before the update sees no error: that tab keeps showing the new style, but it was not saved, so their other devices keep the earlier one. After they reload (the "MathMaster has been updated" notice asks them to), the tab shows the saved, earlier style again. Choosing the style once more then saves it for every device.

  This describes what the screens already do. It adds no wording a teacher sees.

## Copies of a stored record: Duplicate (the lead, 2026-12-13)

**The bug (the rules lane's finding).** Duplicate (`workspaceAssignmentActions.js`, `handleDuplicateAssignment`) built the copy from `...rest` of the stored source after `stripAssignmentInstanceState`, which keeps `district`. Once sources are stamped (break step F), every copy would carry the source's district. Under the coming rules a district that is not the caller's claim is refused, and today's sign-ins carry none, so Duplicate would have failed for every teacher.

**The fix** drops `district` at the Duplicate site (`district: _district` in its destructure). A copy is a new record:
- switch on: the copy carries the caller's own district (the last field, `db.callerDistrictField()`);
- switch on with no claim, or switch off: it carries none, and the stamp and the backfill label it.

Box (d): today no source is stamped, so every copy is written as before.

**Why not in `stripAssignmentInstanceState`, as first proposed.** That function is shared with the server's content release (`functions/lib/assignmentContentVersion.js:38`, written through `districtStamp` at `functions/authoringFunctions.js`). With stamping on, the stamp refuses a record whose `district` names another district (`functions/shared/districtTenancy.mjs:385-388`). A release of district A's assignment by a district B caller is refused today by that check. Dropping `district` in the shared strip would silently remove that refusal. The browser's site is the one that needed the change.

**Held by `tests/platform/duplicateAssignmentDistrict.test.mjs`.** It runs the real handler, loaded through Vite with Firebase replaced by a recorder (`helpers/recordingFirebase.mjs`) and the real authoring kit, on a real lesson stored with a district:
- off: no district;
- on: the caller's own, never the source's;
- on with no claim: none.

It was red before the fix (off, and on with no claim). Removing the caller's field turns the "on" test red.

**Every other place the browser copies stored data into a create or whole save** (a scan of every `addDoc`, `setDoc` and `.set(` in `src/` whose record spreads another object):

| Site | What it spreads | Verdict |
| --- | --- | --- |
| `App.jsx` walkthrough sync and end | `liveTeachingSession` (local; on resume, read from the same `walkthroughSessions/{sessionId}`) | Same record re-saved: keeps its district, as `districtUnchanged` requires |
| `teacherPreviewNavigation.js:128` | `saved`, read from `walkthroughSessions/{sessionId}` and retired at that id | Same record: keep |
| `workspaceDraftStore.js`, `recoveryAnswerDraftStore.js` | the merge of the stored draft and the patch, at the same id | Same record: keep |
| `workspaceAssignmentActions.js:601` (`modelingLabDefinitions`) | `definition`, rebuilt field by field by `normalizeLabDefinition` | Cannot carry `district` |
| `App.jsx` presence, `studentOutbox.js`, `useStudentSpotlight.js` | payloads the browser builds | Built here: no stored data |
| `attemptSignalWriter.js`, `supportEvidenceStore.js`, `caseReviewStore.js` | records under a roster row (`grades/{id}/…`) | Not among the 17; never carry a district (`noDistrictKey`) |
| **`workspaceAssignmentActions.js:1240` (Duplicate)** | **`rest` of the stored source** | **The one copy into a new record: fixed above** |

## The token listener and the listener guard (the lead, 2026-12-13)

- **The listener** is `watchToken` (Firebase's `onIdTokenChanged`), opened once by `src/firebase.js` beside `db` and `auth`, only while the switch is on. It lives as long as the page, as they do, so nothing closes it.
- **Where the exception is stated:** once, in `tests/platform/listenerLifecycleGuard.test.mjs`, `PAGE_LIFETIME`, with its reason. The entry must still be in use; the same listener in another file, or any other unowned listener, is still flagged (tested).
- **The guard now sees Firebase Auth's listeners** (`onAuthStateChanged`, `onIdTokenChanged`), not only Firestore's and `watch…`/`subscribe…`.
- **AuthProvider.jsx is not on the list.** Its `onAuthStateChanged` is returned from its effect, so React closes it on unmount. The guard checks it like any other listener (tested), rather than excepting it.

## The order the break rehearsal found (KG8)

- **The rehearsal suite** turns the switch on in its own process only. It wires each browser exactly as `src/firebase.js` does.
- **The pins turned:**
  - **KG10:** closed;
  - **KG12 (2):** closed;
  - **KG8:** closed only in step G.
- **Why KG8 closes only in step G.** A token carries the claim only from G 26, so a save at F 23 carries no district. The release order must therefore be:
  1. the browser with the switch on;
  2. the claim on every token;
  3. then the backfill of the nine collections the browser rewrites whole.
- **Where this is recorded:** `docs/plans/2026-12-13-break-rehearsal-findings.md`, "Turned since".

## The role-wide lists ask by district (the lead, 2026-12-13)

- **The switch.** `QUERIES_ASK_BY_DISTRICT`, the second switch in `browserCarriesDistrict.js`, is off as shipped. Its hunks are box (b), as the writes switch's are.
- **The sites.** Seven list queries carry it, each in one form: rows 1-5, 7 and 8 of `docs/plans/2026-12-13-district-queries-plan.md` ("Built" says where each is and how each is held).
- **Off.** Every query is today's, and exact first load is unchanged.
- **On.** Each asks `where('district', '==', the token's claim)`, and only when the token carries one.
- **Not here:**
  - the two composite indexes (rows 7 and 8), which are the lead's call;
  - row 8's fail-safe screens, which are the owner's wording.

## The tool that writes the rules' flag (the lead, 2026-12-14)

The break rehearsal's KG12 (1): the draft rules enforce only while `platformFlags/districtTenancy` says `enforced: true`, and nothing wrote it. Now `scripts/set-district-rules-flag.mjs` (logic in `scripts/lib/districtRulesFlag.mjs`) does, for step 6 of `docs/plans/2026-12-14-january-switch-order.md`. No hunk in `functions/` or `src/`: no new server function, nothing in the first load.
- **Dry run by default.** It reads the document and prints it, what it would write, and a plan fingerprint over both (the update time included).
- **`--execute`** needs `--confirm-project`, `--plan`, `--operator`, `--out` (a new directory) and `--i-understand-this-writes`. It writes with the update time it read as the precondition (`create` when absent), and leaves a 0600 receipt of the document before and after, written as pending before the write.
- **It refuses** unless the JSON readiness report handed in (`district-readiness --json`) is this project's and district's, under 30 minutes old, with lines 1, 3 and 6 READY. It does not work the report out again.
- **`--turn-back --receipt <file>`** restores the recorded before-state exactly (deleted if it was absent), only while the document is still what that run wrote. It needs no report.
- **Held by** `tests/rules/districtRulesFlagTool.test.mjs` (the real tool, the emulator and the draft rules: 172 `get` cells on 65 records, today's with the flag absent, enforced after `--execute`, today's again after `--turn-back`) and `tests/platform/districtRulesFlag.test.mjs` (the precondition of each write, with a recorder). Mutation-checked.
- **Run by** the owner only, on the owner's yes.
- **After the audit (the lead, 2026-12-14).** The flag is one for the whole project, so when more than one district has a record (`districts/<id>`, read again at the write), it needs a report for each, `--readiness` once per district, or it refuses. The district named keeps lines 1, 3 and 6 READY; each other district needs its record valid whatever its status (shown, not refused: refusing to turn enforcement on is the unsafe direction, and an ended district must never block it), line 3 READY, and, only while its record is active, line 6 READY or NOTED only for having no accounts (a district not active cannot have its accounts labelled: the claims tool refuses it and the server does not sign them in, so its counts are shown, not refused). The tool reads these from two facts the readiness report carries beside its lines, `record` and `accounts`, and from a `code` on line 1 and each line 6, never from the lines' words; it refuses a report whose facts and codes disagree. Ids under `districts/` with documents but no record are refused by name. One tool at a time: a record written between the read and the write is not seen. The receipt says what the tool can know: "The flag is set; the rules keep districts apart only if the deployed rules read it." A receipt that says not-written turns nothing back. Step 6 of the January page orders the rules before the flag, warns that releasing the draft rules over a flag already true starts enforcement at that release, and has the operator read line 6's counts of accounts with another district's label or no record first.

## K2: three fixes from the bot review of #791 (the lead, 2026-12-15)

Each was reproduced by the audit on K (`f4414c760`) and on the spine (`a3c0fa87f`). All are behind switches that are off as shipped, or in tools run by hand that default to a dry run: nothing changes as shipped.
- **An assignment's anchors** (`functions/lib/districtRequest.js`, `anchorsOf`).
  - **Before.** The server's anchor was the owner's staff record (`ownerEmail`, else `teacherEmail`). The browser's publish names no owner, so with `requestDistrictFromAccount` on, every published assignment's triggers were refused, stamped or not: `queueReleasedAssessmentGrades`, `expediteCheckpointsOnSectionClose`, `absorbSharedStudentControls` and `shadowAssignmentKeys`.
  - **Now.** It follows the backfill's own rule (decision F1), held in one module that both read: `functions/shared/assignmentAnchors.mjs`. The anchors are the assignment's classes (`classes/{id}` for each of `assignedClassIds`), plus every teacher it names. An email is read as its staff record, and a uid as its Auth account's email's staff record. Every anchor must give the same district. An assignment in no class is refused, whoever it names, as the backfill lists it `noClasses`. An unstamped assignment takes its classes' district, and `absorbSharedStudentControls` stamps it (with `stampNewWrites` on).
  - **Off.** Nothing is read.
  - **What an anchor carries is checked too** (the audit's second note). It goes through `districtProfileOf`, as the record's own value already does. A class or staff record naming no known active district (a console edit, a script, an id in other letters) refuses the trigger, is logged, and nothing is stamped. This holds for grades as well as assignments.
  - **Held by** `tests/platform/districtRequest.test.mjs` and `tests/integration/recordDistrict`.
    - The unit fixture is built from the publish payload's shape, and a test pins that payload's premise: classes, no teacher.
    - The emulator suite runs the real four triggers on the seeded assignment with its owner taken off. Each runs as its classes' district, and the assignment is stamped with it. With its classes in two districts, each trigger is refused.
    - A teacher named by uid is read from Auth itself in the emulator suite, which now runs the Auth emulator too (the audit's take). An enabled account with A's teacher's email runs and is stamped A. A disabled account, an account with no email, and a uid with no account are each refused, and nothing is stamped.
- **A lost answer** (`scripts/lib/districtBackfill.mjs`, `committedDespiteError`). The stamp counts as committed only when the record read again, without `district`, equals the record as read. Otherwise it is `couldNotBeStamped`, listed, and gets no stamp line.
- **A stamped record's anchors** (`scripts/lib/districtBackfillAnchors.mjs`, `judge`). A record that carries a district whose anchors disagree is listed `anchorsDisagree`, with what it carries (the audit's `as-probe-stamped`). One whose anchor is missing is listed `missingAnchor`, with what it carries. Neither is counted `alreadyStamped` again; this includes a `district: null` library assignment, which used to be counted under "null".
- **Residuals.**
  - `assignedClassIds` is a field the browser can write. The rules must keep a teacher to their own district's classes (the F1 position), or a teacher who names no one elsewhere can point an assignment at another district's class.
  - `committedDespiteError` cannot tell its own write apart from another writer that added the same district and nothing else after the read.
  - `requestDistrictFromAccount` (G 26) must not go on before K2 is deployed. This is now a line in `docs/plans/2026-12-14-january-switch-order.md`. Beside it is the F1 gap, in the audit's wording: between G 26 and step 6, no record of a second district is written in any project with real data; step 6 comes before step 8; and a deployment that starts with two districts turns both on in the same step. Step 8 now reads the rules' flag as enforced (readiness line 7, `--expect enforced=true`) before the second district's record is written.
- **Mutation-checked.**
  - The owner-only anchor is put back, the teachers are dropped, or an assignment in no class is accepted for a named teacher: each fails the server's tests. The owner-only anchor also fails the emulator case.
  - A disabled account is treated as active: this fails the Auth case. An account anchor with no email, or no account, is skipped instead of refused: this fails it too, at the no-email check when the disabled check is taken out.
  - The equality check is dropped: this fails the lost-answer test.
  - Either new branch of `judge` is dropped: this fails the probe test.
  - The check of an anchor's district is dropped: this fails the server's test.

## From the real-shape sweep: A1, C1, D2, D6 (the lead, 2026-12-16)

Each item was confirmed by the audit. All are behind switches that are off, or in tools run by hand: nothing changes as shipped.
- **A1** (due before break step G 26): readiness line 14, "anchors: classes, class codes and staff records". It reads line 3's count of `classes`, `classJoinCodes` and `teacherDirectory`.
  - READY when none lacks a district. NOT READY once `requestDistrictFromAccount` is on or expected. Otherwise NOTED.
  - Under that switch, an unstamped class drops out of `listClasses` and refuses its grade triggers. An unstamped class code refuses the join, and an unstamped staff record refuses its teacher.
  - Nothing stamps them but the typed backfill.
  - The scripts only, so no ledger hunk.
  - Held by `tests/platform/districtReadiness.test.mjs`, and by the readiness emulator suite with a class and a staff record in the shapes `saveClass` and `setTeacherAccess` write with stamping off.
- **C1** (before step 8): `anchorsOf` answers `grades/{id}/**`, a record under a student's row such as an evidence event, with that row's classes.
  - Before, it answered only two-segment paths, so with the switch on `updateMyMathPathMasteryFromEvidence` ran as the current district for every student. No writer stamps a record under the row.
  - Off: nothing is read.
  - The two fixtures that seeded a district on the event are rebuilt without it (the record-district suite and `districtWrappedMathPath.test.mjs`). The record-district suite now reads each case's anchors afresh.
- **D2** (before step 8): `scripts/lib/districtRecordWriter.mjs` refuses an ACTIVE second district's record while this checkout has `stampNewWrites` on and `requestDistrictFromAccount` off. With those switches, every server write would be stamped as the current district. A record written as "setup" is not refused. Held by `tests/platform/districtCompleteness.test.mjs`. **Its edge, for the record (the audit):** in that switch combination, with another district's record present, re-writing the current district's own active record is refused too (the refusal does not ask whose record it is). The plan never has that combination: a second record is written only after `requestDistrictFromAccount` is on (step 8 after G 26).
- **D6** (before step 8): line 14 judges it. Step 8 of the January order says `classes` and `teacherDirectory` are backfilled to zero, line 14 READY, before a second district's record.
- **Mutation-checked.** Each of the following fails its tests:
  - line 14 without `teacherDirectory`;
  - line 14 ignoring `--expect`;
  - the C1 branch removed (fails both the unit test and the suite);
  - D2's refusal removed;
  - D2 ignoring the record's status.

## Later

The design's section 2 queries were built behind `QUERIES_ASK_BY_DISTRICT` (above). Still open: confirming `assignmentReadScope.studentListScoped` in production.
