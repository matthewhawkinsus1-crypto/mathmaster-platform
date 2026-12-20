<!-- Made for R5-PRE by reading main e281c2f33 and by script. Sections 0, B, C and D were read by hand; the per-file tables are script output, UNVERIFIED where they say so. In this file "R1" and "R2" name two sets of switches (requestDistrictFromAccount on, and off), NOT releases. Line numbers are main's. -->
# Static sweep: district refusals that run before ordinary refusals or after writes (functions/, commit e281c2f33)

Read-only. Nothing in the worktree was edited, committed or run against a network.

## 0. Read this first

1. **What was read.** Every line number here is of the committed files at `e281c2f33` (a `git archive` copy of that commit), not of any later tree.
2. **Two regimes.** "claimRequired on" behaves differently depending on `requestDistrictFromAccount` (RDFA):
   - **R1 = claimRequired on, RDFA on.** `requestDistrict()` answers the district the wrapper decided (districtTenancy.mjs:466-476). A request has no district when: it is unauthenticated and nothing settled it; or the caller's token has no `district` and their own record (teacherDirectory/{email} for role teacher with a verified email, grades/{studentId} for role student; districtTenancy.mjs:496-503) is missing, names no district, or names an unknown one — the wrapper then runs the handler with `unknownDistrict: true` (districtRequest.js:139-149), and so does it for a signed-in caller with no record path at all, except the two first-sign-in callables, which are "awaiting".
   - **R2 = claimRequired on, RDFA off.** `requestDistrict(auth)` is `callerDistrictId(auth)` (districtTenancy.mjs:467). Then **every `districtStampFor()` called with no auth refuses for every caller, labelled or not**, and so does every trigger and scheduled job that stamps (callerDistrictId(null) → districtTenancy.mjs:277-278). There are 97 such no-argument call sites (section A). `refuseUnissuedDistrict`, `inAnotherDistrictFor`, `listingDistrictFor`, `settle…FromRecord` decide nothing in R2 (districtStamp.js:92, districtRead.js:21, districtReads.js:23, districtRequest.js:247/272). R2 is noted where it changes an answer; the tables are written for R1.
3. **How the tables were made.** Sections A, E, F, G are produced by a script over the committed files (lexical line order inside each top-level handler; helpers resolved by name through functions/*.js, functions/lib/*.js, functions/shared/*.mjs). Handlers marked ✔ and everything in sections B, C, D were read by hand. Everything else is **UNVERIFIED by reading**: branch structure, refusals thrown inside helpers after the pivot, writes made inside helpers that are not themselves district-tainted, and handlers that catch the refusal and answer something else (two such were found by hand: `ingestStudentSubmissions`, `oauthCallback`; a third inside `finishAccountMerge`; there may be more).
   Known roughness of the script's output: a handler's end line in E is the line before the next top-level definition (it includes the comment block that follows the handler, e.g. studentSignIn is shown as 449-598, its code ends at 589); a refusal's text in G is the first string literal on the `throw` line or the four lines after it, so a computed message shows as ⟨code⟩ and a throw directly followed by another may show its neighbour's words (e.g. accountsFunctions.js:540 is the lockout, `authLib.describeLockout(...)`, not the "do not match" text); `throw error` re-throws are listed as refusals; the "writes" column also catches `FieldValue.delete()` field removals inside an update.
4. `districtStampFor` refuses **when awaited, not when the stamp is used** (districtStamp.js:60-67), also with `stampNewWrites` off; lazily only for a request "awaiting its district" (districtStamp.js:50-59).

## B. The pre-sign-in and first-sign-in handlers (hand-read)

These are the handlers where "no district" is the ordinary state of an ordinary user, i.e. the same shape as the known fault.

### B1. studentSignIn — functions/accountsFunctions.js:449-589 (onCall, withCallerDistrict; no auth check at all: unauthenticated is the normal caller)

| order | file:line | what | refuses for no district? |
|---|---|---|---|
| before | 458 | `throw translateAuthError(error)` (bad student ID shape) | — |
| district | 465-468 | `if (await requestDistrictFromAccountOn()) { … if (roster.exists) await settleRequestDistrictFromRecord(roster); }` | R1: yes for an ID WITH a roster row that names no district (accountDistrictId, districtTenancy.mjs:299) or an unknown one; an ID with NO roster row settles nothing and is not refused here |
| before | 473 | resource-exhausted: `authLib.describeLockout(...)` "Too many incorrect PINs. Try again in N minute(s), or ask your teacher to reset it." | — |
| **district** | **483** | `const stamp = await districtStampFor(request.auth);` | **yes, R1 and R2, for every ID with no roster record** (request district null, not unknown, not awaiting → callerDistrictId(null), districtTenancy.mjs:473-475, 277-278) |
| after | 489-495 | failed-precondition "Your teacher reset your PIN. Enter your class code and choose a new one." / "First time here? Enter your class code and choose a PIN." (`reason: needs-setup`) | pre-empted |
| after | 504 | `throw translateAuthError(error)` (class code / PIN shape: e.g. "That PIN is too easy to guess. Pick a different one.") | pre-empted |
| after | 509-510 | `recordFailedAttempt` then permission-denied "That class code is not valid. Ask your teacher for the current one." | pre-empted (and see B1-Q3) |
| after | 513 | resolveJoinCodeMembership → functionsCommon.js:679 permission-denied "That class code is no longer active. Ask your teacher for the current one." | pre-empted |
| after | 521-524 | failed-precondition "That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before first sign-in." | pre-empted |
| after | 527-528 | `recordFailedAttempt` then permission-denied "That class code does not match the class assigned to this student ID." | (only reachable with a roster row) |
| write | 530 | `credentialRef.set(stamp(...))` — the only use of the stamp | |
| after | 538-545 | `recordFailedAttempt`; resource-exhausted lockout; permission-denied "That student ID and PIN do not match. N attempt(s) left before a short lockout." | pre-empted |
| after | 548-549 | `clearThrottle`; `resolveCanonicalStudentId` | see Q3 |
| after | 557-560 | failed-precondition "That student ID is not on the MathMaster roster. Ask your teacher to add the official district student ID before signing in." | pre-empted |
| after | 563 | permission-denied "This MathMaster account is deactivated. Ask your teacher or campus administrator to reactivate it." | (roster row exists) |
| after | 573, 579, 582 | assignClaims / mintSignInToken | CLAIM class, roster row exists |

Writes before line 483: none (465-477 are reads; checkThrottle reads).

**Q3. Besides line 483, what else can refuse for no district on the paths of an ID with no roster record?** (R1; the same in R2 unless said)

- `checkThrottle` — **no**. functions/lib/auth.js:164-172: `const snapshot = await db.collection(THROTTLE_COLLECTION).doc(key).get();` … reads only.
- `recordFailedAttempt` — **yes**. functions/lib/auth.js:174-176: `async function recordFailedAttempt(db, key, now = Date.now()) { const ref = …; const stamp = await districtStampFor(null, { guessCounter: true });` and functions/lib/districtStamp.js:43-46 (committed): `if (guessCounter) { const stamp = await districtStampFor(auth); return (place, record, options) => (tenancy.requestAwaitsDistrict() ? record : stamp(place, record, options)); }`. The inner `districtStampFor(null)` is the eager branch for this request (it is not "awaiting": only resolveSignedInRole and linkGoogleAccount ever are, districtRequest.js:124-128), so it throws at auth.js:176 **before the transaction that counts the guess**. Call sites in studentSignIn: 509 (wrong class code → would pre-empt "That class code is not valid…" at 510 and leave the guess uncounted), 527 (needs a roster row: not this path), 538 (wrong PIN for an ID that has a credential but no roster row → would pre-empt the lockout/"do not match" words at 540-545, uncounted). At the commit these are unreachable for a no-roster ID only because 483 refuses first.
- `clearThrottle` — **no**. auth.js:200-202: `await db.collection(THROTTLE_COLLECTION).doc(key).delete().catch(() => {});`
- `lookupJoinCode` — **no**. functionsCommon.js:698-705: one `.get()`, returns null or the data.
- `resolveJoinCodeMembership` — **no district call**; its own refusal only (functionsCommon.js:672-683: `throw new HttpsError("permission-denied", "That class code is no longer active. Ask your teacher for the current one.")`).
- `resolveCanonicalStudentId` (called at 549) — **yes**. accountsFunctions.js:311-323: when the key has no alias, `const stamp = await districtStampFor();` (line 320) then `aliasRef.set(stamp(aliasRef, {...}))`. Path: an ID that has a credential (PIN set) and the right PIN but no roster row and no alias reaches 549 and is refused at 320, **before** the "…not on the MathMaster roster. Ask your teacher to add the official district student ID before signing in." refusal at 557-560. `clearThrottle` (548, a delete) has already run. With an alias present, 315 returns before the stamp.
- `assignClaims` / `mintSignInToken` (573, 579, 582) — only reached after the refusal at 557-560 (roster row exists), so not on a no-roster path. They refuse "not assigned to a district" only with `issueDistrictClaim` on and a roster row that names no district (functionsCommon.js:595-604 → districtClaims.js:25-35 → districtTenancy.mjs:329-335 → 299).
- `readStudentRosterPresence` / `readCanonicalStudentId` (466) — reads (accountsFunctions.js:302-309).

### B2. linkGoogleAccount — functions/classroomFunctions.js:292-441 (onCall, withCallerDistrict; gate 293-295 unauthenticated "Sign in first."; first-sign-in callable)

Before any district-capable call: 294, 299-302 ("This account has no verified email address…"), 314 (shape), 322 (lockout).

| file:line | district-capable call | when it refuses | ordinary refusals after it (pre-empted) |
|---|---|---|---|
| 325 (inside `refuseAndCount`, used at 331, 360, 368, 383, 399, 415) | `authLib.recordFailedAttempt` → auth.js:176 guessCounter stamp | R1: not while the request is awaiting (first sign-in: counted unstamped). **Refuses** for a signed-in caller who is not awaiting and has no district (token already has role teacher/student but no `district`, own record names none → `unknownDistrict`). R2: refuses for every caller with no label (nobody is awaiting in R2). | the refusal it was counting: 331 "That class code is not valid…", 360/368 "That student ID is not on the MathMaster roster yet…", 383-386 "…already linked to a different Google account…", 399 "That class code does not match…", 415 "That student ID belongs to a different Google account…"; the guess is not counted |
| 421 | `settleFirstSignInFromRecord(record)` | R1, awaiting: roster row names no district (claimRequired) or an unknown one; inactive district | 430 already-exists "This Google account is already linked to a different student ID. Ask your teacher to unlink it." |
| 422 | `districtStampFor(request.auth)` | R1: not awaiting and no district. R2: every caller with no label | 430 (same) |
| 437 | `assignClaims` | CLAIM class | — |

Ordinary refusals that stay ahead of 421/422: 331, 353→functionsCommon.js:679, 360, 362, 368, 383 (when RDFA off: 389), 393-396, 399, 404, 415. Writes before 421: the guess counter (325) only. Writes after 422 and before the refusal at 430: 423 alias `set` (that order exists today too).

### B3. resolveSignedInRole — functions/accountsFunctions.js:331-440 (onCall, withCallerDistrict; gate 332-333; first-sign-in callable)

Before any district call: 333 unauthenticated "Sign in first."; 344 failed-precondition STUDENT_NOT_ON_ROSTER_MESSAGE; 346 permission-denied "This MathMaster account is deactivated…" (a token with role student returns at 347 and never asks for a district).

| file:line | call | when it refuses | what it pre-empts |
|---|---|---|---|
| 358 | `assignClaims(uid, platformAdminClaims(), null)` | CLAIM class; behind issueRoleClaims | — |
| 363 | `districtStampFor(request.auth, { storedDecides: true })` → inner `districtStampFor(auth)` (districtStamp.js:30-31) | R1: lazy while awaiting (no role and no district on the token, or a teacher token with an unverified email). **Eager refusal** for a caller whose token has role teacher, a verified email, no `district`, and whose staff record is missing or names no district (`unknownDistrict`). R2: every caller whose token has no `district`, i.e. every first sign-in. | 384 permission-denied "That record belongs to another district."; 423 "This MathMaster account is deactivated…"; and the ordinary non-refusal answers `{ role: null, needsLink: true, email }` (420, 439) and the teacher answer (409) |
| 379 / 425 | `settleFirstSignInFromRecord(staffRecord / record)` | R1 awaiting: the record names no district or an unknown one (379 with `staffRecord` null for a bootstrap/root address whose staff record does not exist yet) | 384 (379 only). 423 is checked before 425 |
| 380, 397, 426, 432 | signInClaimsFor / assignClaims | CLAIM class | |

Writes before 363: 358 only (claims of a platform administrator address, then returns at 359).

### B4. oauthCallback — functions/classroomFunctions.js:459-519 (onRequest, withRequestBeforeSignIn: district null, no sign-in)

Ordinary answers before any district call: 468 400 "Missing code or state."; 474 and 487 400 "Invalid or expired OAuth state."
**Write before the first district call: 480-485 transaction deletes `oauthStates/{state}` (483)** — the state is single-use and is spent.
- 496 `settleRequestDistrictFromRecord(stateData)` (R1): a state record that names no district (claimRequired) or an unknown one → caught at 497-500 and answered `403` with the refusal's message. The state is already deleted.
- 513 `classroomLib().saveTeacherTokens(...)` → functions/lib/classroom.js:177 `districtStampFor()` (R2: always; R1: only if 496 settled nothing, which with claimRequired on it cannot without refusing). It is inside the `try` of 503; the refusal is caught at 515-517 and answered as a redirect `?classroomError=token_exchange_failed` (logged "OAuth token exchange failed"). By then the code has been exchanged with Google (504).

### B5. Other handlers with no sign-in

`getAssignmentByLaunchId` (classroomFunctions.js:2924-2941), `platformBuildInfo` (platformFunctions.js:35-41), `resolveLaunchToken` (classroomFunctions.js:2905-2922), `resolveClassroomSectionLaunchToken` (classroomSectionEntry.js:640-655): no district-capable call in them (read by hand).

## C. The three questions

**(1) Does withCallerDistrict itself refuse an authenticated caller with no district?** No — only when the handler asks. functions/lib/districtRequest.js:139-150: `} else if (request?.auth) { try { const accountRecord = await accountRecordFor(loaded, request.auth); district = loaded.decideRequestDistrict(request.auth, { accountRecord }); } catch { district = null; unknownDistrict = true; } }` — the DistrictTenancyError that claimRequired raises (districtTenancy.mjs:278 via callerDistrictId, or :299 via accountDistrictId, both reached from decideRequestDistrict :484-489) is swallowed and the handler is run at :169 `runWithDistrictRequest({ district, name, unknownDistrict, awaitingDistrict }, () => handler.call(this, request, ...rest))`. The header says so (:16-23 "IT NEVER REFUSES ANYONE"). The only refusal the wrapper makes before the handler is the inactive-district one behind `refuseInactiveDistrict` (:153-155), which needs a district or a label to look up and so never fires for a caller with neither. After the handler, :161-166/:174 only re-shape a raw DistrictTenancyError (shared stores' `districtStamper()`) into an HttpsError. The refusal then comes from whatever the handler awaits: `requestDistrict` → districtTenancy.mjs:470 (`unknownDistrict`), :472 (awaiting), or :475 → :278 (no sign-in, nothing settled). `withRequestBeforeSignIn` (districtHttpRequest.js:28-33) and `withRecordDistrict`/`withEachDistrict` never refuse for "no district" either (a trigger with RDFA on returns undefined, logged, for an unknown or unanchored record: districtRequest.js:583-612).

**(2) Which callables can run with request.auth absent?**
- No sign-in check anywhere in the handler or its delegate (read by hand): `studentSignIn` (accountsFunctions.js:449), `getAssignmentByLaunchId` (classroomFunctions.js:2924), `platformBuildInfo` (platformFunctions.js:35); and the three onRequest endpoints `oauthCallback` (classroomFunctions.js:459), `resolveLaunchToken` (classroomFunctions.js:2905), `resolveClassroomSectionLaunchToken` (classroomSectionEntry.js:640). Of these only `studentSignIn` and `oauthCallback` reach a district-capable call.
- Every other onCall handler (244 of the 247) has a sign-in check lexically in the handler or in the helper it delegates to (script: a `requireTeacher`/`requireStudent`/`requireRootAdmin`-reaching call or a `HttpsError("unauthenticated"…)`), and in every one that reaches a district call the check comes at or before the first district-capable call. Hand-checked delegates where the script could not see the order: `commitFullAssignmentRepair`/`createAssignmentContentVersion` (fullAssignmentRepair.js:32-36 at authoringFunctions.js:356/1556, before the stamp at 365/1571), `reviewRetroactiveAccommodation` (retroactiveAccommodation.js:110-112 before :122), `reportClientCrashes` (platformHealth.js:68), `requireOwnedChallenge`/`requireOwnedDryRun` (liveChallengeFunctions.js:819/1310 before 831/1320), `myTeamsGradesContext` (gradingFunctions.js:4626-4628 before 4629), `runLatePass` (rewardsFunctions.js:553), `loadMyReviewWork`/`recordClosedPractice` (gradingFunctions.js:1777/1783), `saveTeamsSyncMakeupRule` (gradingFunctions.js:4362 before 4364), growthRewards.js:489 before :501, classRewardStore.js:422/432, platformEntry.js:99 (asks the feature gate only for a teacher token). The remaining handlers' checks are **UNVERIFIED by reading** beyond the script (e.g. a check that sits inside a branch would be missed).
- The role helpers themselves need no district: `requireTeacher` (functionsCommon.js:489-497), `requireStudent` (576-585), `requireRootAdmin` (548-574), `requireClassTeacher` (1354-1365), `assertTeacherMayManageAssignment` (185-213), `assignmentForTeacherCall` (934-941) read only the token and Firestore. `requireDistrictFeature` (517-529) is the exception: it is `assertDistrictFeatureOn` → `requestDistrict(auth)` (districtFeatureGate.mjs:134) and refuses a caller with no district (ALWAYS class). It is called on the line after `requireTeacher` in the Classroom, discipline, family-message, Teams and parent-notice callables, so there it is the pivot and comes before every validation refusal of the handler.

**(3)** is answered in B1 above.

## D. Handlers that WRITE before their first district call (hand-read)

For a caller the role check passes but who has no district (R1), or — where said — for every caller (R2). "Lasting" = stays after the refusal.

| handler | file:line of each write before the first district call | first district call | what is left behind; lasting / visible? |
|---|---|---|---|
| **setStudentAccountStatus** (accountsFunctions.js:2065-2195, gate requireRootAdmin 2066; ordinary refusals before: 2073 ID shape, 2079 not-found "That student account is not present in MathMaster.") | 2135 `getAuth().updateUser(uid, { disabled: !active })` for each linked Google account; 2149 the same for the account found by address; 2159 `revokeRefreshTokens(uid)` (deactivating); 2176 `revokeRefreshTokens("student:<key>")` (deactivating) | 2183 `districtStampFor(request.auth)`; then 2191 `writeAdminAudit` (functionsCommon.js:661 `districtStampFor()`) | **Lasting and visible.** The Google sign-in accounts are disabled/enabled and sessions ended in Firebase Auth, but the roster row's `status`/`deactivatedAt` (2185-2189) is not written and no audit line exists; the caller is answered permission-denied. Each Auth step swallows its own errors, so nothing stops before 2183. No ordinary refusal follows 2183. (2124-2125 reads `currentDistrictRequest()?.district` and reports "this request's district is not known" as a not-changed reason; it does not refuse.) |
| **resetPreproductionTestData** (accountsFunctions.js:2460-2547, gate requireRootAdmin 2461; ordinary refusals before: 2476 "Pre-production reset has been permanently locked…", 2483 "…requires the exact confirmation…") | 2496 `revokeRefreshTokens` and 2498 `deleteUser` for every student Auth account; 2513 `db.recursiveDelete(gradeDoc.ref)` for every roster row but `test_connection`; 2521 `clearPreproductionCollection` for every collection of PREPRODUCTION_RESET_COLLECTIONS; 2530 `recursiveDeleteQuery` of every class's point announcements | 2534 `writeAdminAudit` (functionsCommon.js:661 `districtStampFor()`) — the only district call | **Lasting and visible: everything is already deleted**; only the audit line ("preproduction_test_data_reset", aggregate counts) is missing, and the caller gets permission-denied instead of the counts. In R2 this happens for every caller. A dry run returns at 2466-2473 before any of it. |
| **permanentlyDeleteStudent** (accountsFunctions.js:3153-3210, gate requireRootAdmin 3154; ordinary refusals before: 3163 shape, 3166 "The connection-test record is not a student account.", 3171-3174 and 3181-3184 confirmations) | via 3188 `runPermanentDeletions` → 3088 `beginPermanentDeletion` (2874): 2890 `rosterRef.update({ deletion mark, receipt })`; 2901 `deleteStudentClassPointsFootprint` (deletes; body not read line by line: UNVERIFIED which documents); 2904 `cleanupStudentLiveChallengeAchievements` (shared/liveChallengeClassPoints.mjs:568, updates/deletes achievement jobs: UNVERIFIED which); 2918 `rosterRef.update({ scrub targets })`; then inside `deleteStudentLiveChallengeFootprint` (2739): 2754-2777 a transaction deleting the student's invite, room roster row, player summary, player and diagnostics documents; 2786 every `rewardGrants` document of the student; 2797 every played room's `playerSummaries/{studentId}` | 2815 `districtStampFor()` (accountsFunctions.js, in deleteStudentLiveChallengeFootprint); later ones: 2832, 2316 (removeStudentFromAssignmentDocuments, after `assignmentDoc.ref.update` at 2306), 3021 writeAdminAudit | **Lasting and visible.** The roster row carries the deletion mark and receipt, class points, live-challenge membership, reward grants and summaries are gone; the sign-in accounts (2968-2970), assignments, the student's own records, the audit entry and the roster row are not reached. The refusal is collected at 3089-3091 and rethrown at 3189 (the caller sees the district refusal). "Every stage is safe to run again", but a rerun by the same caller stops at the same line. A dry run (3200 `recordInsteadOfWriting`) writes nothing but is refused the same way instead of answering its counts. A student who is not found (3082, 3190 not-found "That student account is not present in MathMaster.") meets no district call: that refusal is unchanged. |
| setClassStatus, `action: "delete"` (accountsFunctions.js:1229-1260, gate requireRootAdmin; before: 1235, 1239, 1245-1248) | 1250 `ref.delete()` (the class) | 1251 `writeAdminAudit` (functionsCommon.js:661) | Lasting: the class is deleted with no "class_deleted" audit line; caller gets permission-denied. The archive/restore branch stamps first (1256) and writes after. |
| setTeacherAccess (accountsFunctions.js:2198-2246, gate requireRootAdmin; before: 2206, 2211) | granting: 2220 `updateUser(uid, { disabled: false })`, 2222 `assignClaims(... role: "teacher")`; revoking: 2226 `updateUser(uid, { disabled: true })`, 2227 `assignClaims(uid, {})`, 2228 `revokeRefreshTokens(uid)` | 2231 `districtStampFor(request.auth)`; 2240 writeAdminAudit | Lasting: the teacher's Auth account and claims are changed; the staff record's `active` (2233-2239) and the audit line are not written. |
| setAssignmentRepairerAccess (accountsFunctions.js:2249-2269, gate requireRootAdmin; before: 2253, 2254, 2257) | 2262 `assignClaims(... assignmentRepairer: enabled)`, 2263 `revokeRefreshTokens(uid)` | 2265 `districtStampFor(request.auth)`; 2267 writeAdminAudit | Lasting: the claim is changed and sessions ended; the staff record's `assignmentRepairer` and the audit line are not written. |
| combineStudentAccounts, resuming a merge already committed (accountsFunctions.js:3879-3883 → `finishAccountMerge` 3791-3851; gate requireRootAdmin 3854; before: 3864, 3866, 3868, 3873) | 3799 `updateUser(uid, { disabled: true })`, 3801 and 3814 `revokeRefreshTokens` | 3822 `reauthorizeStudentRecords` (stamp at 128) and 3834 `copyAnswerHistoryToKeptAccount` — both inside try/catch that turns the refusal into a line of `failures`; then 3848 `districtStampFor()`, which throws | Lasting (Auth), and the `afterCommit` record (3849) is not written. The first-commit path stamps at 3919 before its transaction, so it writes nothing first. |
| oauthCallback | classroomFunctions.js:483 (the state is deleted) | 496 / 513 | see B4; the refusal is answered as 403 text (496) or as `classroomError=token_exchange_failed` (513) |
| ingestStudentSubmissions (gradingFunctions.js:1081-…, gate requireStudent 1082; before: 1087, 1089) | 1117 `recordOneQuestionProgress` for each progress envelope (writes: UNVERIFIED which) | 1147 `ingestOneSubmission` → gradingFunctions.js:608 `districtStampFor()` | The refusal is **caught at 1148** and answered per submission as a RETRYABLE receipt with reason `ingestion-error:This account is not assigned to a district.`; the callable itself succeeds. Progress envelopes earlier in the batch are already written. |
| updateTestCycleAudience (testCycleFunctions.js:4954-5126, gates assignmentForTeacherCall 4956, assertTeacherMayManageAssignment 4957; before: 4960, 4965 and others not read) | 5045 `assignmentSnapshot.ref.update({ assignedClassIds: arrayUnion… , audienceHistory … })` | 5056 `mutateTestCycleRecord` → testCycleFunctions.js:1781 `districtStampFor()` | The refusal is caught at 5073-5077 and reported per student as "A server error stopped this student being added…"; the class additions of 5045 stay. |
| manageAssignmentLifecycle (authoringFunctions.js:1971-2098, gates 1973, 1975) | 1987 / 1999 `ref.update({ archived… })` / `({ unpublished… })`; delete branch: 2082 `batch.commit()` of the session/record deletes | R1: none of these — 1977 `refuseUnissuedDistrict(request.auth)` refuses first. **R2 only**: 1994 / 2006 `holdCourseTestClocks` → 1951 `districtStampFor()`, and 2085 `districtStampFor()` | R2: the assignment is archived/unpublished (or its test records deleted) and the caller is refused; every caller. In R1, 1977 sits before the ordinary refusals 2009, 2015, 2019, 2026, 2033 (it pre-empts them for a no-district caller). |
| managePlatformHealthReporting (platformFunctions.js:60-69, gate requireRootAdmin 61) | lib/platformHealth.js:217 the flag `set` | R1: 63 `refuseUnissuedDistrict` first. R2 only: platformHealth.js:220 `audit(...)` → writeAdminAudit | R2: the mode is changed with no audit line (platformHealth.js `manage` 207-226 read only around 217-220: otherwise UNVERIFIED). |
| migrateStudentAssignmentOverrides (accountsFunctions.js:1684-1736) | — | 1687 `refuseUnissuedDistrict` right after 1685 requireRootAdmin, before 1697, 1700, 1711 | R1: nothing written first. R2: 1715 `runOverrideMigration` (shared store `districtStamper()`) and 1726 writeAdminAudit: UNVERIFIED what is written before the store's stamp. |

Not a case (checked): `unlinkStudentAccount` (accountsFunctions.js:674 deletes the link, 676 `assignClaims(uid, {})`: empty claims are never refused, districtTenancy.mjs:331, and the error is swallowed); `teacherTestCycleAction` (testCycleFunctions.js:3299 `mutateTestCycleRecord` stamps at 1781 before its transaction; the writes at 3336/3353 are inside it); the first-commit path of `combineStudentAccounts`. Triggers and scheduled jobs always have a district in R1 (districtRequest.js:575, 713/725), so their writes-before-stamp orderings (e.g. liveChallengeFunctions.js sweepLiveChallengeRoom 3223/3226 before 3236; classroomFunctions.js publishOneCourse 1599) matter only in R2, where every pass refuses at its first no-argument stamp: not enumerated.

**Limit of this section:** writes were found by pattern (Firestore `set/update/create/delete/add/commit`, `recursiveDelete`, Auth `updateUser/deleteUser/createUser/revokeRefreshTokens`, claims) plus a by-name pass for helpers that write. A write made by a library call with another shape, before the pivot of a handler not listed here, would be missed: UNVERIFIED for all rows of section E without ✔.

## A. Files examined and call-site counts (commit e281c2f33)

Counts are non-comment lines containing a call `name(`; the `require`/definition lines are excluded. `stampFor()` = calls with no argument (no caller handed in).

| file | lines | handlers (onCall/onRequest/onSchedule/onDocument*) | districtStampFor( | of which `districtStampFor()` | refuseUnissuedDistrict( | inAnotherDistrictFor( / listingDistrictFor( | districtStamper( | requestDistrict( | districtFeatureEnabled/requireDistrictFeature( |
|---|---|---|---|---|---|---|---|---|---|
| functions/accountsFunctions.js | 4071 | 31 | 30 | 9 | 1 | 1 |  |  |  |
| functions/authoringFunctions.js | 2098 | 13 | 11 | 4 | 1 |  |  |  | 1 |
| functions/classroomFunctions.js | 4310 | 31 | 14 | 4 |  |  |  |  | 23 |
| functions/classroomSectionEntry.js | 1577 | 5 | 4 | 4 |  |  |  |  | 3 |
| functions/classroomSectionForceEntry.js | 414 |  | 1 | 1 |  |  |  |  |  |
| functions/disciplineFunctions.js | 600 | 15 | 3 |  |  |  |  |  | 14 |
| functions/entry.js | 383 | 4 | 2 |  |  |  |  |  | 1 |
| functions/functionsCommon.js | 1484 |  | 1 | 1 |  |  |  |  | 3 |
| functions/gradingFunctions.js | 5032 | 44 | 22 | 3 |  |  |  |  | 9 |
| functions/index.js | 83 |  |  |  |  |  |  |  |  |
| functions/liveChallengeFunctions.js | 5070 | 29 | 25 | 12 |  | 5 |  |  |  |
| functions/mathPathFunctions.js | 3689 | 30 | 18 | 9 |  |  |  |  | 4 |
| functions/parentNoticeFunctions.js | 249 | 7 |  |  |  |  |  |  | 7 |
| functions/platformEntry.js | 146 | 2 |  |  |  |  |  |  | 1 |
| functions/platformFunctions.js | 298 | 10 | 2 | 1 | 1 |  |  |  |  |
| functions/rewardsFunctions.js | 703 | 19 | 2 |  |  |  |  |  |  |
| functions/testCycleFunctions.js | 5966 | 34 | 26 | 13 |  | 2 |  |  | 2 |
| functions/lib/assignmentKeyShadow.js | 198 |  | 1 | 1 |  |  |  |  |  |
| functions/lib/auth.js | 236 |  | 1 |  |  |  |  |  |  |
| functions/lib/classRewardStore.js | 507 |  | 4 | 4 |  |  |  |  |  |
| functions/lib/classroom.js | 726 |  | 3 | 3 |  |  |  |  |  |
| functions/lib/classroomPushQueue.js | 429 |  | 5 | 5 |  |  |  |  |  |
| functions/lib/classroomReconcileRuns.js | 210 |  | 1 | 1 |  |  |  |  |  |
| functions/lib/classroomStudentCheckpoints.js | 113 |  | 1 | 1 |  |  |  |  |  |
| functions/lib/disciplineFormBatch.js | 262 |  | 1 | 1 |  |  |  | 1 |  |
| functions/lib/districtRead.js | 37 |  |  |  |  |  |  | 1 |  |
| functions/lib/districtReads.js | 33 |  |  |  |  |  |  | 1 |  |
| functions/lib/districtStamp.js | 102 |  | 2 |  |  |  | 2 | 1 |  |
| functions/lib/familyMessageOutbox.js | 585 |  | 5 | 5 |  |  |  |  |  |
| functions/lib/familyOutreach.js | 360 |  | 2 | 2 |  |  |  | 1 | 1 |
| functions/lib/growthRewards.js | 525 |  | 4 | 3 |  |  |  |  |  |
| functions/lib/jobWalkScope.js | 42 |  |  |  |  |  |  | 1 |  |
| functions/lib/outsideIdStore.js | 224 |  | 1 |  |  |  |  |  |  |
| functions/lib/retroactiveAccommodation.js | 235 |  | 1 |  |  |  |  |  |  |
| functions/lib/reviewMyWork.js | 788 |  | 1 | 1 |  |  |  |  |  |
| functions/lib/schoolStore.js | 165 |  | 1 |  |  |  |  |  |  |
| functions/lib/sharedSettings.js | 77 |  |  |  |  |  |  | 1 |  |
| functions/lib/studentAnswerHistoryStore.js | 364 |  | 4 | 4 |  |  |  |  |  |
| functions/lib/teamsNoticeOutbox.js | 474 |  | 5 | 5 |  |  |  |  |  |
| functions/shared/districtFeatureGate.mjs | 160 |  |  |  |  |  |  | 1 | 1 |
| functions/shared/districtTenancy.mjs | 512 |  |  |  |  |  |  | 1 |  |
| functions/shared/latePassBonus.mjs | 283 |  |  |  |  |  | 1 |  |  |
| functions/shared/latePassStore.mjs | 1225 |  |  |  |  |  | 5 |  |  |
| functions/shared/liveChallengeClassPoints.mjs | 612 |  |  |  |  |  | 4 |  |  |
| functions/shared/rewardActionStore.mjs | 854 |  |  |  |  |  | 4 |  |  |
| functions/shared/rewardGrantStore.mjs | 78 |  |  |  |  |  | 1 |  |  |
| functions/shared/studentAssignmentOverrideStore.mjs | 777 |  |  |  |  |  | 4 |  |  |

Every other file under functions/lib and functions/shared has zero of all of these (grep over all `.js`/`.mjs`, node_modules excluded).

## E. Per-file tables: every handler that reaches a district-capable call

Legend. **class** of a call: `ALWAYS` = refuses a request with no district whenever claimRequired is on (districtStampFor, districtStamper in shared stores, district feature gate, discipline form, or a helper reaching one); `RDFA` = decides only with requestDistrictFromAccount also on (refuseUnissuedDistrict, inAnotherDistrictFor, listingDistrictFor, settle…FromRecord); `CLAIM` = only with issueDistrictClaim on (signInClaimsFor/assignClaims/mintSignInToken, non-empty claims); `GUESS` = recordFailedAttempt (guessCounter stamp); `SCOPE` = jobWalkDistrict (only with scopeJobWalks on). `(h)` = the call is a helper that reaches the district call inside it (see section F for where inside). "pivot" = the first ALWAYS call (else the first call of any class). Order is **lexical line order inside the handler**, produced by a script over the committed files; rows marked ✔ were also read by hand, all others are **UNVERIFIED by reading** (branches, closures defined before use, and refusals thrown inside helpers called after the pivot are not resolved). Refusal texts for the "after" column are in section G.


### functions/accountsFunctions.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
| ✔ | resolveSignedInRole (331-448) | onCall / withCallerDistrict | 333 unauthenticated | 358 assignClaims(h) CLAIM; 363 districtStampFor ALWAYS; 379 settleFirstSignInFromRecord RDFA; 380 signInClaimsFor CLAIM; 397 assignClaims(h) CLAIM; 425 settleFirstSignInFromRecord RDFA; 426 signInClaimsFor CLAIM; 432 assignClaims(h) CLAIM | 333, 344, 346 | — | 2: 384, 423 |
| ✔ | studentSignIn (449-598) | onCall / withCallerDistrict | **none (unauthenticated can reach it)** | 468 settleRequestDistrictFromRecord RDFA; 483 districtStampFor ALWAYS; 509 recordFailedAttempt(h) GUESS; 527 recordFailedAttempt(h) GUESS; 538 recordFailedAttempt(h) GUESS; 549 resolveCanonicalStudentId(h) ALWAYS; 573 assignClaims(h) CLAIM; 579 assignClaims(h) CLAIM; 582 mintSignInToken(h) CLAIM | 458, 473 | — | 10: 489, 504, 510, 521, 528, 540, 542, 557, 563, 575 |
|  | resetStudentPasscode (624-653) | onCall / withCallerDistrict | 625 requireTeacher | 635 districtStampFor ALWAYS | 632 | — | 0 |
| ✔ | unlinkStudentAccount (654-690) | onCall / withCallerDistrict | 655 requireTeacher | 676 assignClaims(h) CLAIM | 662 | 674 | 0 |
|  | issueClassJoinCode (691-757) | onCall / withCallerDistrict | 692 requireTeacher | 741 districtStampFor ALWAYS | 702, 716, 720, 721, 723 | — | 0 |
|  | createStudentAccount (868-1075) | onCall / withCallerDistrict | 869 requireRootAdmin | 998 districtStampFor ALWAYS; 1061 inviteStudentToClassLiveChallengeSafely(h) ALWAYS | 877, 880, 883, 911, 922, 925, 928, 931, 945, 948, 961, 981 | — | 2: 1046, 1055 |
|  | assignStudentToTeacher (1076-1131) | onCall / withCallerDistrict | 1077 requireRootAdmin | 1101 districtStampFor ALWAYS; 1111 districtStampFor ALWAYS; 1120 writeAdminAudit(h) ALWAYS; 1121 inviteStudentToClassLiveChallengeSafely(h) ALWAYS | 1083, 1087, 1094, 1097 | — | 0 |
|  | listClasses (1132-1144) | onCall / withCallerDistrict | 1133 requireTeacher | 1137 listingDistrictFor RDFA | — | — | 0 |
|  | saveClass (1145-1228) | onCall / withCallerDistrict | 1146 requireRootAdmin | 1171 districtStampFor ALWAYS; 1210 reauthorizeStudentRecords(h) ALWAYS; 1215 writeAdminAudit(h) ALWAYS; 1218 inviteStudentsToClassLiveChallengeSafely(h) ALWAYS | 1153, 1160, 1166 | — | 0 |
| ✔ | setClassStatus (1229-1268) | onCall / withCallerDistrict | 1230 requireRootAdmin | 1251 writeAdminAudit(h) ALWAYS; 1256 districtStampFor ALWAYS; 1258 writeAdminAudit(h) ALWAYS | 1235, 1239, 1245 | 1250 | 0 |
|  | migrateClassesFromPeriods (1269-1348) | onCall / withCallerDistrict | 1270 requireRootAdmin | 1295 districtStampFor ALWAYS; 1327 writeAdminAudit(h) ALWAYS; 1331 inviteStudentsToClassLiveChallengeSafely(h) ALWAYS | — | — | 0 |
|  | backfillRecordAuthorization (1349-1444) | onCall / withCallerDistrict | 1350 requireRootAdmin | 1359 districtStampFor ALWAYS; 1425 writeAdminAudit(h) ALWAYS | — | — | 0 |
|  | migrateAssignmentPrivacy (1445-1559) | onCall / withCallerDistrict | 1446 requireRootAdmin | 1468 districtStampFor ALWAYS; 1542 writeAdminAudit(h) ALWAYS | — | — | 0 |
|  | setAssignmentReadScope (1560-1627) | onCall / withCallerDistrict | 1561 requireRootAdmin | 1567 districtStampFor ALWAYS | — | — | 1: 1585 |
|  | setStudentAssignmentControls (1657-1683) | onCall / withCallerDistrict | 1658 requireTeacher | 1663 applyStudentControlsChange(h) ALWAYS | 1660 | — | 1: 1673 |
|  | migrateStudentAssignmentOverrides (1684-1736) | onCall / withCallerDistrict | 1685 requireRootAdmin | 1687 refuseUnissuedDistrict RDFA; 1715 runOverrideMigration(h) ALWAYS; 1726 writeAdminAudit(h) ALWAYS | 1697, 1700, 1711 | — | 1: 1733 |
|  | setAssignmentOverrideStorage (1807-1970) | onCall / withCallerDistrict | 1808 requireRootAdmin | 1834 districtStampFor ALWAYS; 1840 writeAdminAudit(h) ALWAYS; 1870 writeAdminAudit(h) ALWAYS; 1890 writeAdminAudit(h) ALWAYS; 1926 writeAdminAudit(h) ALWAYS; 1956 writeAdminAudit(h) ALWAYS | — | — | 6: 1841, 1845, 1850, 1894, 1904, 1960 |
|  | absorbSharedStudentControls (1971-1998) | onDocumentWritten / withRecordDistrict | n/a (no caller) | 1977 absorbSharedStudentControls(h) ALWAYS | — | — | 0 |
|  | setStudentClass (1999-2064) | onCall / withCallerDistrict | 2000 requireRootAdmin | 2026 districtStampFor ALWAYS; 2037 reauthorizeStudentRecords(h) ALWAYS; 2039 writeAdminAudit(h) ALWAYS; 2048 inviteStudentToClassLiveChallengeSafely(h) ALWAYS | 2007, 2012, 2018, 2021 | — | 0 |
| ✔ | setStudentAccountStatus (2065-2197) | onCall / withCallerDistrict | 2066 requireRootAdmin | 2183 districtStampFor ALWAYS; 2191 writeAdminAudit(h) ALWAYS | 2073, 2079 | 2135, 2149, 2159, 2176 | 0 |
| ✔ | setTeacherAccess (2198-2248) | onCall / withCallerDistrict | 2199 requireRootAdmin | 2222 assignClaims(h) CLAIM; 2227 assignClaims(h) CLAIM; 2231 districtStampFor ALWAYS; 2240 writeAdminAudit(h) ALWAYS | 2206, 2211 | 2220, 2226, 2228 | 0 |
| ✔ | setAssignmentRepairerAccess (2249-2270) | onCall / withCallerDistrict | 2250 requireRootAdmin | 2262 assignClaims(h) CLAIM; 2265 districtStampFor ALWAYS; 2267 writeAdminAudit(h) ALWAYS | 2253, 2254, 2257 | 2263 | 0 |
| ✔ | resetPreproductionTestData (2460-2554) | onCall / withCallerDistrict | 2461 requireRootAdmin | 2534 writeAdminAudit(h) ALWAYS | 2476, 2483, 2501 | 2496, 2498, 2513, 2530 | 0 |
|  | lockPreproductionResetForProduction (2555-2620) | onCall / withCallerDistrict | 2556 requireRootAdmin | 2576 districtStampFor ALWAYS; 2585 writeAdminAudit(h) ALWAYS | 2560 | — | 0 |
| ✔ | permanentlyDeleteStudent (3153-3243) | onCall / withCallerDistrict | 3154 requireRootAdmin | 3188 runPermanentDeletions(h) ALWAYS | 3163, 3166, 3171, 3181 | — | 2: 3189, 3190 |
|  | setStudentSisId (3407-3493) | onCall / withCallerDistrict | 3408 requireTeacher | 3425 districtStampFor ALWAYS | 3413, 3416 | — | 3: 3429, 3443, 3458 |
|  | setStudentName (3494-3598) | onCall / withCallerDistrict | 3495 requireTeacher | 3508 districtStampFor ALWAYS | 3500 | — | 3: 3512, 3523, 3529 |
| ✔ | combineStudentAccounts (3853-4071) | onCall / withCallerDistrict | 3854 requireRootAdmin | 3882 finishAccountMerge(h) ALWAYS; 3919 districtStampFor ALWAYS; 4055 finishAccountMerge(h) ALWAYS | 3864, 3866, 3868, 3873 | — | 5: 3923, 3926, 3945, 4046, 4048 |

No district-capable call found in (lexically, including known helpers): listClassJoinCodes, listSignInAccess, listAdminAuditLog.

### functions/authoringFunctions.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
|  | authorAssignmentWithAI (324-338) | onCall / withCallerDistrict | 328 runAssignmentAiRequest | 328 runAssignmentAiRequest(h) ALWAYS | — | — | 0 |
|  | repairAssignmentQuestionWithAI (339-353) | onCall / withCallerDistrict | 343 runAssignmentAiRequest | 343 runAssignmentAiRequest(h) ALWAYS | — | — | 0 |
| ✔ | commitFullAssignmentRepair (354-427) | onCall / withCallerDistrict | **none (unauthenticated can reach it)** | 365 districtStampFor ALWAYS | 357, 361 | — | 3: 370, 423, 424 |
|  | commitAssignmentContentUpgrade (677-973) | onCall / withCallerDistrict | 680 requireTeacher, 698 requireContentUpgradeOwner | 703 districtStampFor ALWAYS | 692, 696 | — | 10: 712, 735, 742, 750, 761, 770, 786, 814, 949, 950 |
|  | commitRecoveryContentUpgrade (1071-1199) | onCall / withCallerDistrict | 1074 requireTeacher, 1082 requireRecoveryUpgradeAuthority | 1090 districtStampFor ALWAYS | 1079 | — | 4: 1110, 1131, 1164, 1170 |
|  | commitTeacherQuestionRepair (1304-1552) | onCall / withCallerDistrict | 1307 requireTeacher, 1329 requireTeacherQuestionRepairAuthority | 1335 districtStampFor ALWAYS | 1315, 1318, 1321, 1326 | — | 7: 1342, 1347, 1371, 1402, 1415, 1541, 1542 |
| ✔ | createAssignmentContentVersion (1553-1756) | onCall / withCallerDistrict | **none (unauthenticated can reach it)** | 1571 districtStampFor ALWAYS | 1558, 1564 | — | 5: 1577, 1586, 1617, 1746, 1747 |
| ✔ | manageAssignmentLifecycle (1971-2098) | onCall / withCallerDistrict | 1973 assignmentForTeacherCall, 1975 assertTeacherMayManageAssignmentLifecycle | 1977 refuseUnissuedDistrict RDFA; 1994 holdCourseTestClocks(h) ALWAYS; 2006 holdCourseTestClocks(h) ALWAYS; 2085 districtStampFor ALWAYS | — | 1987 | 5: 2009, 2015, 2019, 2026, 2033 |

No district-capable call found in (lexically, including known helpers): previewAssignmentContentUpgrade, previewRecoveryContentUpgrade, previewTeacherQuestionRepair, assignmentAiSelfTest, getAssignmentEvidenceSummary.

### functions/classroomFunctions.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
| ✔ | linkGoogleAccount (292-444) | onCall / withCallerDistrict | 294 unauthenticated | 325 recordFailedAttempt(h) GUESS; 421 settleFirstSignInFromRecord RDFA; 422 districtStampFor ALWAYS; 437 assignClaims(h) CLAIM | 294, 299, 314, 322, 331, 360, 362, 368, 383, 393, 399, 404, 415 | 325 | 1: 430 |
|  | getGoogleAuthUrl (445-458) | onCall / withCallerDistrict | 446 requireTeacher | 447 requireDistrictFeature(h) ALWAYS; 450 districtStampFor ALWAYS | — | — | 0 |
| ✔ | oauthCallback (459-520) | onRequest / withRequestBeforeSignIn | **none (unauthenticated can reach it)** | 496 settleRequestDistrictFromRecord RDFA; 513 saveTeacherTokens(h) ALWAYS | 468, 474, 487, 498, 499 | 483 | 0 |
|  | getClassroomConnectionStatus (521-529) | onCall / withCallerDistrict | 524 requireTeacher | 525 requireDistrictFeature(h) ALWAYS; 526 getConnectionHealth(h) ALWAYS | — | — | 0 |
|  | getGoogleClassroomDiagnostics (530-615) | onCall / withCallerDistrict | 533 requireTeacher | 534 requireDistrictFeature(h) ALWAYS | — | — | 0 |
|  | listGoogleCourses (616-622) | onCall / withCallerDistrict | 617 requireTeacher | 618 requireDistrictFeature(h) ALWAYS; 619 getClassroomClient(h) ALWAYS | — | — | 0 |
|  | listClassroomStudents (623-631) | onCall / withCallerDistrict | 624 requireTeacher | 625 requireDistrictFeature(h) ALWAYS; 628 getClassroomClient(h) ALWAYS | — | — | 1: 627 |
|  | listClassroomCourseMappings (719-746) | onCall / withCallerDistrict | 720 requireTeacher | 721 requireDistrictFeature(h) ALWAYS | — | — | 1: 736 |
|  | saveClassroomCourseMapping (747-789) | onCall / withCallerDistrict | 748 requireTeacher | 749 requireDistrictFeature(h) ALWAYS; 771 districtStampFor ALWAYS | — | — | 3: 753, 759, 764 |
|  | listClassroomRosterLinks (790-834) | onCall / withCallerDistrict | 791 requireTeacher | 792 requireDistrictFeature(h) ALWAYS | — | — | 1: 794 |
|  | linkStudentToClassroom (852-920) | onCall / withCallerDistrict | 853 requireTeacher | 854 requireDistrictFeature(h) ALWAYS; 882 districtStampFor ALWAYS | — | — | 2: 857, 867 |
|  | linkClassroomRosterBatch (921-1081) | onCall / withCallerDistrict | 922 requireTeacher | 923 requireDistrictFeature(h) ALWAYS; 1021 districtStampFor ALWAYS | — | — | 6: 928, 934, 940, 947, 958, 961 |
|  | ensureClassroomTopics (1082-1138) | onCall / withCallerDistrict | 1085 requireTeacher | 1086 requireDistrictFeature(h) ALWAYS; 1101 getClassroomClient(h) ALWAYS | — | — | 2: 1092, 1097 |
|  | storeLessonNotesPdf (1139-1266) | onCall / withCallerDistrict | 1142 requireTeacher | 1143 requireDistrictFeature(h) ALWAYS; 1214 getConnectionHealth(h) ALWAYS; 1216 getDriveClient(h) ALWAYS | — | — | 6: 1146, 1148, 1153, 1159, 1166, 1169 |
|  | publishClassroomMaterial (1267-1371) | onCall / withCallerDistrict | 1270 requireTeacher | 1271 requireDistrictFeature(h) ALWAYS; 1286 getClassroomClient(h) ALWAYS; 1296 districtStampFor ALWAYS | — | — | 2: 1276, 1282 |
|  | publishAssignmentToClassroom (1921-1938) | onCall / withCallerDistrict | 1924 publishAssignmentBatch | 1924 publishAssignmentBatch(h) ALWAYS | — | — | 1: 1927 |
|  | repairClassroomAssignmentPublications (2002-2355) | onCall / withCallerDistrict | 2005 requireTeacher | 2006 requireDistrictFeature(h) ALWAYS; 2113 getClassroomClient(h) ALWAYS; 2127 districtStampFor ALWAYS; 2239 publishOneCourse(h) ALWAYS; 2298 queueRepostedAssignmentGrades(h) ALWAYS | — | — | 3: 2012, 2018, 2023 |
|  | forceRepublishAssignmentToClassrooms (2356-2635) | onCall / withCallerDistrict | 2359 requireTeacher | 2392 getClassroomClient(h) ALWAYS; 2422 districtStampFor ALWAYS; 2572 queueRepostedAssignmentGrades(h) ALWAYS | 2366, 2369, 2372, 2381, 2386 | — | 0 |
|  | inspectClassroomPublication (2636-2739) | onCall / withCallerDistrict | 2639 requireTeacher | 2640 requireDistrictFeature(h) ALWAYS; 2665 getClassroomClient(h) ALWAYS | — | — | 1: 2644 |
|  | removeAssignmentClassroomPackage (2740-2877) | onCall / withCallerDistrict | 2743 requireTeacher | 2744 requireDistrictFeature(h) ALWAYS; 2764 getClassroomClient(h) ALWAYS; 2767 districtStampFor ALWAYS | — | — | 1: 2747 |
|  | listPublishedAssignments (2889-2904) | onCall / withCallerDistrict | 2890 requireTeacher | 2891 requireDistrictFeature(h) ALWAYS | — | — | 0 |
|  | listClassroomGradeSyncs (2960-3007) | onCall / withCallerDistrict | 2961 requireTeacher | 2962 requireDistrictFeature(h) ALWAYS | — | — | 0 |
|  | retryClassroomGradeSync (3008-3066) | onCall / withCallerDistrict | 3009 requireTeacher | 3010 requireDistrictFeature(h) ALWAYS; 3053 enqueueClassroomPushes(h) ALWAYS | — | — | 5: 3013, 3022, 3034, 3040, 3049 |
|  | retryAllClassroomGradeSyncs (3067-3123) | onCall / withCallerDistrict | 3068 requireTeacher | 3069 requireDistrictFeature(h) ALWAYS; 3114 enqueueClassroomPushes(h) ALWAYS | — | — | 0 |
|  | syncGradeToClassroom (3124-3996) | onDocumentWritten / withRecordDistrict | n/a (no caller) | 3381 recordDeferredStudentCheckpoint(h) ALWAYS; 3406 writeGradeSyncAudit(h) ALWAYS; 3461 recordDeferredStudentCheckpoint(h) ALWAYS; 3513 writeGradeSyncAudit(h) ALWAYS; 3542 writeGradeSyncAudit(h) ALWAYS; 3645 writeGradeSyncAudit(h) ALWAYS; 3673 getClassroomClient(h) ALWAYS; 3677 writeGradeSyncAudit(h) ALWAYS; 3719 writeGradeSyncAudit(h) ALWAYS … +6 | — | — | 1: 3833 |
|  | queueReleasedAssessmentGrades (3997-4028) | onDocumentWritten / withRecordDistrict | n/a (no caller) | 4019 enqueueClassroomPushes(h) ALWAYS | — | — | 0 |
|  | queueClassroomGradeCheckpoints (4086-4310) | onSchedule / withEachDistrict | n/a (no caller) | 4090 districtFeatureEnabled ALWAYS; 4112 jobWalkDistrict SCOPE; 4174 districtStampFor ALWAYS; 4193 enqueueClassroomPushes(h) ALWAYS; 4211 queueClassroomGradeSignalForAudience(h) ALWAYS; 4239 queueClassroomGradeSignalForAudience(h) ALWAYS; 4268 queueClassroomGradeSignalForAudience(h) ALWAYS | — | — | 0 |

No district-capable call found in (lexically, including known helpers): publishAssignmentToClassrooms, updateAssignmentClassroomPublications, resolveLaunchToken, getAssignmentByLaunchId.

### functions/classroomSectionEntry.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
|  | reconcileClassroomSectionGrades (433-501) | onCall / withCallerDistrict | 434 requireTeacher | 435 requireDistrictFeature(h) ALWAYS; 477 queueGradeSignalForAssignmentAudience(h) ALWAYS; 484 startReconcileRun(h) ALWAYS | — | — | 3: 437, 441, 456 |
|  | syncSectionGradeToClassroom (674-1410) | onDocumentWritten / withRecordDistrict | n/a (no caller) | 887 writeGradeSyncAudit(h) ALWAYS; 914 writeGradeSyncAudit(h) ALWAYS; 951 recordDeferredStudentCheckpoint(h) ALWAYS; 978 writeGradeSyncAudit(h) ALWAYS; 1001 recordDeferredStudentCheckpoint(h) ALWAYS; 1081 writeGradeSyncAudit(h) ALWAYS; 1109 getClassroomClient(h) ALWAYS; 1113 writeGradeSyncAudit(h) ALWAYS; 1140 writeGradeSyncAudit(h) ALWAYS … +5 | — | — | 1: 1233 |
|  | queueClassroomSectionGradeCheckpoints (1411-1555) | onSchedule / withEachDistrict | n/a (no caller) | 1418 districtFeatureEnabled ALWAYS; 1429 jobWalkDistrict SCOPE; 1464 districtStampFor ALWAYS; 1490 enqueueClassroomPushes(h) ALWAYS; 1526 queueGradeSignalForAssignmentAudience(h) ALWAYS | — | — | 0 |
|  | drainClassroomPushQueue (1556-1577) | onSchedule / withEachDistrict | n/a (no caller) | 1561 districtFeatureEnabled ALWAYS; 1563 drainClassroomPushQueue(h) ALWAYS; 1563 jobWalkDistrict SCOPE | — | — | 0 |

No district-capable call found in (lexically, including known helpers): resolveClassroomSectionLaunchToken.

### functions/disciplineFunctions.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
|  | recordDisciplineIncident (115-165) | onCall / withCallerDistrict | 116 requireTeacher | 117 requireDistrictFeature(h) ALWAYS; 154 districtDisciplineForm ALWAYS; 156 districtStampFor ALWAYS | — | — | 4: 122, 125, 130, 134 |
|  | voidDisciplineIncident (166-198) | onCall / withCallerDistrict | 167 requireTeacher | 168 requireDistrictFeature(h) ALWAYS | — | — | 2: 181, 184 |
|  | setDisciplineIncidentDetail (199-211) | onCall / withCallerDistrict | 200 requireTeacher | 201 requireDistrictFeature(h) ALWAYS | — | — | 0 |
|  | listDisciplineIncidents (213-274) | onCall / withCallerDistrict | 214 requireTeacher | 215 requireDistrictFeature(h) ALWAYS; 241 districtDisciplineForm ALWAYS | — | — | 3: 220, 223, 230 |
|  | getDisciplineSettings (329-350) | onCall / withCallerDistrict | 330 requireTeacher | 331 requireDistrictFeature(h) ALWAYS | — | — | 0 |
|  | recordPrincipalReportSent (351-370) | onCall / withCallerDistrict | 352 requireTeacher | 353 requireDistrictFeature(h) ALWAYS; 362 districtStampFor ALWAYS | — | — | 1: 358 |
|  | saveDisciplineSettings (371-389) | onCall / withCallerDistrict | 372 requireTeacher | 373 requireDistrictFeature(h) ALWAYS; 384 districtStampFor ALWAYS | — | — | 1: 377 |
|  | submitDisciplineFormsNow (390-411) | onCall / withCallerDistrict | 391 requireTeacher | 392 requireDistrictFeature(h) ALWAYS; 399 submitDisciplineForms(h) ALWAYS | — | — | 1: 397 |
|  | resolveDisciplineFormState (412-443) | onCall / withCallerDistrict | 413 requireTeacher | 414 requireDistrictFeature(h) ALWAYS | — | — | 2: 417, 419 |
|  | submitDisciplineFormsOnSchedule (444-464) | onSchedule / withEachDistrict | n/a (no caller) | 449 districtFeatureEnabled ALWAYS; 450 submitDisciplineForms(h) ALWAYS; 450 jobWalkDistrict SCOPE | — | — | 0 |
|  | queueFamilyMessages (480-510) | onCall / withCallerDistrict | 481 requireTeacher | 482 requireDistrictFeature(h) ALWAYS; 493 queueFamilyMessages(h) ALWAYS | — | — | 2: 486, 489 |
|  | resolveFamilyMessage (511-524) | onCall / withCallerDistrict | 512 requireTeacher | 513 requireDistrictFeature(h) ALWAYS; 519 resolveFamilyMessage(h) ALWAYS | — | — | 2: 516, 518 |
|  | familyMessageOutbox (539-585) | onCall / withCallerDistrict | 540 requireTeacher | 541 requireDistrictFeature(h) ALWAYS; 563 reportFamilyMessage(h) ALWAYS | — | — | 4: 544, 552, 556, 578 |
|  | setFamilyMessagingMode (586-600) | onCall / withCallerDistrict | 587 requireTeacher | 588 requireDistrictFeature(h) ALWAYS; 591 saveMessagingSettings(h) ALWAYS | — | — | 0 |

No district-capable call found in (lexically, including known helpers): loadStudentConductEvidence.

### functions/entry.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
|  | configureLiveChallengeExperience (80-186) | onCall / withCallerDistrict | 83 ownedRoom | 93 districtStampFor ALWAYS | 88 | — | 0 |
|  | authorHonorsAssignmentWithGemini (187-357) | onCall / withCallerDistrict | 203 unauthenticated | 208 requireDistrictFeature(h) ALWAYS; 220 districtStampFor ALWAYS | 203, 205 | — | 5: 212, 214, 233, 237, 334 |
|  | shadowAssignmentKeys (361-383) | onDocumentWritten / withRecordDistrict | n/a (no caller) | 365 shadowAssignmentKeysOnWrite(h) ALWAYS | — | — | 0 |

No district-capable call found in (lexically, including known helpers): getLiveChallengeExperience.

### functions/gradingFunctions.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
|  | reviewRetroactiveAccommodation (108-133) | onCall / withCallerDistrict | **none (unauthenticated can reach it)** | 110 createRetroactiveAccommodationService(h) ALWAYS | — | — | 0 |
|  | finalizeStudentResponseCheckpoints (422-499) | onSchedule / withEachDistrict | n/a (no caller) | 435 jobWalkDistrict SCOPE; 472 finalizeOneResponseCheckpoint(h) ALWAYS | — | — | 0 |
| ✔ | ingestStudentSubmissions (1081-1191) | onCall / withCallerDistrict | 1082 requireStudent | 1147 ingestOneSubmission(h) ALWAYS | 1087, 1089 | — | 0 |
|  | advanceSectionRecovery (1240-1430) | onCall / withCallerDistrict | 1241 requireStudent | 1294 districtStampFor ALWAYS; 1398 recordRecoveryAttempts(h) ALWAYS | 1246, 1250, 1265 | — | 7: 1307, 1308, 1314, 1317, 1401, 1403, 1406 |
|  | resolveHeldSectionRecovery (1431-1629) | onCall / withCallerDistrict | 1432 requireTeacher | 1464 districtStampFor ALWAYS; 1619 recordAssignmentOverride(h) ALWAYS | 1440, 1442, 1449 | — | 10: 1475, 1483, 1487, 1495, 1498, 1541, 1559, 1622, 1624, 1627 |
|  | loadMyReviewWork (1776-1781) | onCall / withCallerDistrict | **none (unauthenticated can reach it)** | 1776 loadMyReviewWorkHandler(h) ALWAYS | — | — | 0 |
|  | recordClosedPractice (1782-1784) | onCall / withCallerDistrict | **none (unauthenticated can reach it)** | 1782 recordClosedPracticeHandler(h) ALWAYS | — | — | 0 |
|  | overrideStudentResponseGrade (1919-2193) | onCall / withCallerDistrict | 1920 requireTeacher | 1944 districtStampFor ALWAYS; 2185 recordAssignmentOverride(h) ALWAYS | 1929 | — | 9: 1955, 1966, 1974, 1983, 1991, 1996, 2044, 2053, 2071 |
|  | overrideStudentAssignmentGrade (2194-2358) | onCall / withCallerDistrict | 2195 requireTeacher | 2237 districtStampFor ALWAYS; 2327 recordAssignmentOverride(h) ALWAYS | 2210, 2215, 2218, 2222, 2228 | — | 6: 2243, 2248, 2252, 2272, 2275, 2281 |
|  | applyStudentAttendanceExtension (2359-2547) | onCall / withCallerDistrict | 2360 requireTeacher | 2438 districtStampFor ALWAYS | 2362, 2381, 2408, 2425 | — | 2: 2458, 2472 |
|  | reportStudentDeviceQueue (2582-2805) | onCall / withCallerDistrict | 2583 requireStudent | 2644 districtStampFor ALWAYS | 2585 | — | 0 |
|  | resolveStudentPersistenceHold (2895-3064) | onCall / withCallerDistrict | 2909 requireClassTeacher | 2999 districtStampFor ALWAYS; 3016 writeAdminAudit(h) ALWAYS | 2901, 2904, 2916, 2921, 2923, 2926, 2931, 2947, 2974, 2991 | — | 0 |
|  | sweepStudentResponseCheckpoints (3089-3204) | onCall / withCallerDistrict | 3093 requireClassTeacher | 3149 finalizeOneResponseCheckpoint(h) ALWAYS | 3092 | — | 0 |
|  | applyWorkspaceDraftRecovery (3572-3761) | onCall / withCallerDistrict | 3583 requireClassTeacher | 3727 ingestOneSubmission(h) ALWAYS | 3579, 3581, 3596, 3599, 3602, 3717 | — | 0 |
|  | persistGradeTransferSnapshot (3834-3916) | onCall / withCallerDistrict | 3835 requireTeacher | 3897 districtStampFor ALWAYS | 3840, 3844, 3847, 3854, 3862, 3871 | — | 1: 3908 |
|  | setTeamsSyncSections (3976-4045) | onCall / withCallerDistrict | 3977 requireTeacher | 3979 teamsSyncServer(h) ALWAYS; 3989 districtStampFor ALWAYS | — | — | 1: 3995 |
|  | publishTeamsSyncTargets (4176-4192) | onCall / withCallerDistrict | 4177 requireTeacher | 4179 teamsSyncServer(h) ALWAYS; 4181 writeTeamsSyncTargets(h) ALWAYS | — | — | 0 |
|  | publishTeamsSyncTargetsOnSchedule (4193-4222) | onSchedule / withEachDistrict | n/a (no caller) | 4198 districtFeatureEnabled ALWAYS; 4203 jobWalkDistrict SCOPE; 4207 writeTeamsSyncTargets(h) ALWAYS | — | — | 0 |
|  | getTeamsSyncMirror (4261-4314) | onCall / withCallerDistrict | 4262 requireTeacher | 4264 teamsSyncServer(h) ALWAYS | — | — | 0 |
|  | setTeamsSyncSelection (4315-4360) | onCall / withCallerDistrict | 4316 requireTeacher | 4318 teamsSyncServer(h) ALWAYS; 4321 districtStampFor ALWAYS | — | — | 2: 4332, 4345 |
|  | setTeamsSyncMakeupRule (4402-4407) | onCall / withCallerDistrict | 4402 saveTeamsSyncMakeupRule | 4402 saveTeamsSyncMakeupRule(h) ALWAYS | — | — | 0 |
|  | setTeamsSyncMakeup (4408-4418) | onCall / withCallerDistrict | 4410 saveTeamsSyncMakeupRule | 4410 saveTeamsSyncMakeupRule(h) ALWAYS | — | — | 0 |
|  | setTeamsSyncRoute (4419-4451) | onCall / withCallerDistrict | 4420 requireTeacher | 4422 teamsSyncServer(h) ALWAYS; 4426 districtStampFor ALWAYS | — | — | 1: 4429 |
|  | setTeamsSyncCategory (4452-4483) | onCall / withCallerDistrict | 4453 requireTeacher | 4455 teamsSyncServer(h) ALWAYS; 4459 districtStampFor ALWAYS | — | — | 1: 4462 |
|  | setTeamsSyncPracticePass (4484-4510) | onCall / withCallerDistrict | 4485 requireTeacher | 4487 teamsSyncServer(h) ALWAYS; 4498 districtStampFor ALWAYS | — | — | 2: 4493, 4494 |
|  | teamsSyncStep (4511-4597) | onCall / withCallerDistrict | 4512 requireTeacher | 4514 teamsSyncServer(h) ALWAYS; 4520 districtStampFor ALWAYS | — | — | 1: 4558 |
|  | getMyTeamsGrades (4638-4647) | onCall / withCallerDistrict | 4639 myTeamsGradesContext | 4639 myTeamsGradesContext(h) ALWAYS | — | — | 0 |
|  | requestMyTeamsSend (4687-4702) | onCall / withCallerDistrict | 4688 myTeamsGradesContext | 4688 myTeamsGradesContext(h) ALWAYS | — | — | 1: 4690 |
|  | getClassTeamsOutlook (4709-4726) | onCall / withCallerDistrict | 4710 requireTeacher | 4711 requireDistrictFeature(h) ALWAYS; 4716 myTeamsGradesModulesLoaded(h) ALWAYS | — | — | 0 |
|  | getStudentTeamsGrades (4727-4759) | onCall / withCallerDistrict | 4728 requireTeacher | 4729 requireDistrictFeature(h) ALWAYS; 4734 myTeamsGradesModulesLoaded(h) ALWAYS | — | — | 1: 4740 |
|  | familyOutreach (4772-4860) | onCall / withCallerDistrict | 4773 requireTeacher | 4781 openOutreach(h) ALWAYS; 4791 saveOutreachSettings(h) ALWAYS; 4800 requireDistrictFeature(h) ALWAYS; 4814 myTeamsGradesModulesLoaded(h) ALWAYS; 4820 draftOutreach(h) ALWAYS; 4837 sendOutreachTexts(h) ALWAYS; 4845 logOutreachEmail(h) ALWAYS | 4776 | — | 3: 4796, 4805, 4810 |
|  | postTeamsReportCards (4861-4900) | onCall / withCallerDistrict | 4862 requireTeacher | 4863 requireDistrictFeature(h) ALWAYS; 4866 myTeamsGradesModulesLoaded(h) ALWAYS; 4887 districtStampFor ALWAYS | — | — | 4: 4871, 4874, 4879, 4883 |
|  | setTeamsLongGameNotices (4901-4917) | onCall / withCallerDistrict | 4902 requireTeacher | 4903 requireDistrictFeature(h) ALWAYS; 4907 districtStampFor ALWAYS | — | — | 1: 4906 |
|  | setTeamsSyncRemoval (4918-4969) | onCall / withCallerDistrict | 4919 requireTeacher | 4921 teamsSyncServer(h) ALWAYS; 4924 districtStampFor ALWAYS | — | — | 0 |
|  | setTeamsSyncMatches (4970-4996) | onCall / withCallerDistrict | 4971 requireTeacher | 4973 teamsSyncServer(h) ALWAYS; 4976 districtStampFor ALWAYS | — | — | 1: 4979 |
|  | getTeamsSyncState (4997-5032) | onCall / withCallerDistrict | 4998 requireTeacher | 5000 teamsSyncServer(h) ALWAYS | — | — | 0 |

No district-capable call found in (lexically, including known helpers): expediteCheckpointsOnSectionClose, inspectStudentResponse, loadMyExtensionReasons, loadStudentCaseEvidence, reconcileAssignmentActivityProjection, getStudentPersistenceRecoveryReport, listGradeTransferState, confirmGradeTransferUploaded.

### functions/liveChallengeFunctions.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
|  | createLiveChallenge (842-1265) | onCall / withCallerDistrict | 843 requireTeacher | 858 inAnotherDistrictFor RDFA; 973 recoverTeacherActiveChallenge(h) ALWAYS; 982 inAnotherDistrictFor RDFA; 1057 districtStampFor ALWAYS; 1190 retireUnusedChallengeRoom(h) ALWAYS; 1252 retireUnusedChallengeRoom(h) ALWAYS | 845, 856, 859, 863, 864, 866, 872, 884, 891, 901, 914, 917, 945, 946, 957, 958 | — | 7: 975, 987, 1000, 1013, 1015, 1191, 1254 |
|  | createChallengeDryRun (1326-1398) | onCall / withCallerDistrict | 1327 requireTeacher | 1370 districtStampFor ALWAYS | 1329, 1344, 1357, 1359 | — | 0 |
|  | swapChallengeDryRunRound (1399-1428) | onCall / withCallerDistrict | 1403 requireOwnedDryRun | 1403 requireOwnedDryRun(h) RDFA; 1418 districtStampFor ALWAYS | 1402, 1406 | — | 0 |
|  | gradeChallengeDryRunResponse (1429-1479) | onCall / withCallerDistrict | 1433 requireOwnedDryRun | 1433 requireOwnedDryRun(h) RDFA | 1432 | — | 5: 1436, 1442, 1444, 1446, 1448 |
|  | discardChallengeDryRun (1480-1513) | onCall / withCallerDistrict | 1482 requireOwnedDryRun | 1482 requireOwnedDryRun(h) RDFA | — | — | 0 |
|  | joinLiveChallenge (2768-2890) | onCall / withCallerDistrict | 2769 requireStudent | 2780 districtStampFor ALWAYS | 2773 | — | 4: 2786, 2787, 2790, 2793 |
|  | calibrateLiveChallengeClock (2920-2984) | onCall / withCallerDistrict | 2922 requireStudent, 2923 requireTeacher | 2926 recordLiveChallengeHostHeard(h) RDFA; 2927 districtStampFor ALWAYS | — | — | 0 |
|  | getLiveChallengeHostRoster (2985-3029) | onCall / withCallerDistrict | 2989 requireOwnedChallenge | 2989 requireOwnedChallenge(h) RDFA | 2987 | — | 0 |
|  | startLiveChallenge (3030-3094) | onCall / withCallerDistrict | 3037 requireOwnedChallenge | 3037 requireOwnedChallenge(h) RDFA; 3051 districtStampFor ALWAYS; 3077 updateLiveChallengeInvitesForRoom(h) ALWAYS | 3032, 3041, 3043, 3046 | — | 3: 3059, 3060, 3066 |
|  | closeLiveChallengeRound (3095-3110) | onCall / withCallerDistrict | 3099 requireOwnedChallenge | 3099 requireOwnedChallenge(h) RDFA; 3100 closeLiveChallengeRoundForRoom(h) ALWAYS | 3097 | — | 0 |
|  | closeOverdueLiveChallengeRounds (3325-3346) | onSchedule / withEachDistrict | n/a (no caller) | 3338 sweepOverdueLiveChallengeRooms(h) ALWAYS; 3341 jobWalkDistrict SCOPE | — | — | 0 |
|  | advanceLiveChallenge (3347-3501) | onCall / withCallerDistrict | 3354 requireOwnedChallenge | 3354 requireOwnedChallenge(h) RDFA; 3383 districtStampFor ALWAYS; 3493 runLiveChallengeFinalizationEffects(h) ALWAYS | 3349, 3364 | — | 3: 3391, 3411, 3490 |
|  | finishLiveChallenge (3502-3512) | onCall / withCallerDistrict | 3507 requireOwnedChallenge | 3507 requireOwnedChallenge(h) RDFA; 3508 finalizeLiveChallengeMatch(h) ALWAYS | 3504 | — | 0 |
|  | cancelLiveChallenge (3513-3548) | onCall / withCallerDistrict | 3518 requireOwnedChallenge | 3518 requireOwnedChallenge(h) RDFA; 3519 finalizeLiveChallengeMatch(h) ALWAYS | 3515 | — | 0 |
|  | publishLiveChallengeStandings (3607-3620) | onCall / withCallerDistrict | 3611 requireOwnedChallenge | 3611 requireOwnedChallenge(h) RDFA; 3612 publishLiveStandingsSnapshot(h) ALWAYS | 3609 | — | 0 |
|  | ensureLiveChallengeFinalStandings (3644-3705) | onCall / withCallerDistrict | 3651 requireOwnedChallenge | 3651 requireOwnedChallenge(h) RDFA; 3676 districtStampFor ALWAYS | 3646, 3655, 3660 | — | 0 |
|  | reportLiveChallengeProgress (3729-3897) | onCall / withCallerDistrict | 3730 requireStudent | 3833 districtStampFor ALWAYS | 3737, 3747, 3749, 3772 | — | 0 |
|  | updateLiveChallengePacing (3969-3993) | onCall / withCallerDistrict | 3974 requireOwnedChallenge | 3974 requireOwnedChallenge(h) RDFA; 3981 districtStampFor ALWAYS | 3971 | — | 0 |
|  | submitLiveChallengeResponse (4015-4387) | onCall / withCallerDistrict | 4017 requireStudent | 4106 districtStampFor ALWAYS | 4036, 4046, 4047, 4051, 4063, 4072, 4073, 4083, 4090, 4094, 4096, 4098 | — | 6: 4111, 4120, 4131, 4132, 4134, 4136 |
|  | submitGraphFeatureRushAttempts (4503-4609) | onCall / withCallerDistrict | 4505 requireStudent | 4529 districtStampFor ALWAYS | 4513, 4522, 4526 | — | 4: 4536, 4542, 4546, 4547 |
|  | submitLineGraphAttempts (4816-4935) | onCall / withCallerDistrict | 4818 requireStudent | 4845 districtStampFor ALWAYS | 4826, 4838, 4843 | — | 4: 4852, 4858, 4861, 4862 |
|  | retryLiveChallengeAchievementJobs (4965-5070) | onSchedule / withEachDistrict | n/a (no caller) | 4978 jobWalkDistrict SCOPE; 4990 runLiveChallengeFinalizationEffects(h) ALWAYS; 5000 retryPendingLiveChallengeAchievementJobs(h) ALWAYS; 5017 districtStampFor ALWAYS; 5047 processLiveChallengeClassPoints(h) ALWAYS | — | — | 0 |

No district-capable call found in (lexically, including known helpers): getLiveChallengeMatchRecap, getGraphFeatureRushRound, previewGraphFeatureRush, previewInequalityRush, previewSystemsRush, getLineGraphRound, previewLineGraph.

### functions/mathPathFunctions.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
|  | seedPathQuestionBank (377-402) | onCall / withCallerDistrict | 378 requireRootAdmin | 400 processPathSeedImport(h) ALWAYS | 382, 383, 394 | — | 0 |
|  | initializeStarterPathQuestionBank (577-681) | onCall / withCallerDistrict | 578 requireRootAdmin | 622 processPathSeedImport(h) ALWAYS; 643 districtStampFor ALWAYS; 653 processPathSeedImport(h) ALWAYS; 658 rebuildStoredPathCoverage(h) ALWAYS | 596, 607 | — | 2: 632, 655 |
|  | refreshBuiltInCoursePathBank (682-721) | onCall / withCallerDistrict | 683 requireRootAdmin | 698 processPathSeedImport(h) ALWAYS; 702 processPathSeedImport(h) ALWAYS; 707 rebuildStoredPathCoverage(h) ALWAYS; 708 writeAdminAudit(h) ALWAYS | 690 | — | 1: 704 |
|  | refreshReleasedAsvabPathBank (722-817) | onCall / withCallerDistrict | 723 requireRootAdmin | 739 processPathSeedImport(h) ALWAYS; 769 districtStampFor ALWAYS; 776 processPathSeedImport(h) ALWAYS; 795 writeAdminAudit(h) ALWAYS | 730 | — | 3: 750, 757, 778 |
|  | refreshReleasedCcmrPathBanks (818-949) | onCall / withCallerDistrict | 819 requireRootAdmin | 846 processPathSeedImport(h) ALWAYS; 881 districtStampFor ALWAYS; 891 processPathSeedImport(h) ALWAYS; 918 writeAdminAudit(h) ALWAYS | 826, 838 | — | 3: 857, 870, 893 |
|  | withdrawQuestionFromPathBank (950-1017) | onCall / withCallerDistrict | 951 requireRootAdmin | 999 districtStampFor ALWAYS; 1003 writeAdminAudit(h) ALWAYS; 1008 rebuildStoredPathCoverage(h) ALWAYS | 954, 958, 962, 992 | — | 0 |
|  | rebuildPathCoverage (1018-1030) | onCall / withCallerDistrict | 1019 requireRootAdmin | 1023 rebuildStoredPathCoverage(h) ALWAYS | — | — | 0 |
|  | resolveWeeklyPathGoalSnapshot (1329-1366) | onCall / withCallerDistrict | 1330 requireStudent | 1349 districtStampFor ALWAYS | 1333, 1335 | — | 0 |
|  | setMyCcmrPlan (1460-1491) | onCall / withCallerDistrict | 1461 requireStudent | 1471 districtStampFor ALWAYS | 1464, 1467 | — | 0 |
|  | getWeeklyPathClassroomSync (1612-1629) | onCall / withCallerDistrict | 1616 requireTeacher | 1617 requireDistrictFeature(h) ALWAYS | 1614 | — | 0 |
|  | setWeeklyPathClassroomSync (1630-1663) | onCall / withCallerDistrict | 1634 requireTeacher | 1635 requireDistrictFeature(h) ALWAYS; 1643 districtStampFor ALWAYS | 1632 | — | 0 |
|  | runWeeklyPathClassroomSyncNow (1846-1880) | onCall / withCallerDistrict | 1854 requireTeacher | 1855 requireDistrictFeature(h) ALWAYS; 1868 runWeeklyPathClassroomSync(h) ALWAYS | 1852 | — | 2: 1859, 1866 |
|  | expireAskTeacherQuestions (1881-1916) | onSchedule / withEachDistrict | n/a (no caller) | 1892 jobWalkDistrict SCOPE | — | — | 0 |
|  | publishWeeklyPathGrades (1917-1971) | onSchedule / withEachDistrict | n/a (no caller) | 1925 districtFeatureEnabled ALWAYS; 1928 jobWalkDistrict SCOPE; 1948 runWeeklyPathClassroomSync(h) ALWAYS | — | — | 0 |
|  | setStudentPathIntervention (1972-2063) | onCall / withCallerDistrict | 1973 requireTeacher | 1991 districtStampFor ALWAYS | 1976, 1981, 1986 | — | 4: 2007, 2012, 2017, 2025 |
|  | startMyMathPathSession (2064-2472) | onCall / withCallerDistrict | 2065 requireStudent | 2090 loadCcmrProgress(h) ALWAYS; 2152 loadCcmrProgress(h) ALWAYS; 2256 rebuildStoredPathCoverage(h) ALWAYS; 2324 districtStampFor ALWAYS | 2067, 2078 | — | 12: 2110, 2125, 2142, 2258, 2298, 2363, 2366, 2369, 2373, 2375, 2386, 2393 |
|  | issueNextQuestion (2473-2952) | onCall / withCallerDistrict | 2474 requireStudent | 2489 districtStampFor ALWAYS | 2476, 2480, 2482 | — | 8: 2507, 2514, 2540, 2549, 2648, 2655, 2842, 2924 |
|  | submitPathResponse (2953-3385) | onCall / withCallerDistrict | 2954 requireStudent | 3001 districtStampFor ALWAYS; 3373 recordPathAttempt(h) ALWAYS | 2958, 2959 | — | 5: 3016, 3018, 3020, 3030, 3032 |
|  | submitModelingLab (3416-3553) | onCall / withCallerDistrict | 3417 requireStudent | 3442 districtStampFor ALWAYS | 3422, 3424, 3426, 3428, 3430 | — | 6: 3460, 3463, 3466, 3471, 3474, 3489 |
|  | updateMyMathPathMasteryFromEvidence (3554-3640) | onDocumentCreated / withRecordDistrict | n/a (no caller) | 3584 districtStampFor ALWAYS | — | — | 0 |
|  | hydrateAssignmentCcmr (3641-3689) | onCall / withCallerDistrict | 3645 requireTeacher | 3660 districtStampFor ALWAYS | 3648, 3651 | — | 1: 3686 |

No district-capable call found in (lexically, including known helpers): getPathRuntimeStatus, promoteQuestionToPathBank, diagnosePathSkill, getMyMathPathSkillProgress, getStudentWeeklyPathGoalSnapshot, getMyWeeklyPathHistory, getMyWeeklyPathCompletions, getTeacherWeeklyPathCompletions, getMyPathSessionRecap.

### functions/parentNoticeFunctions.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
|  | prepareTeamsNotices (77-93) | onCall / withCallerDistrict | 78 requireTeacher | 79 requireDistrictFeature(h) ALWAYS | — | — | 0 |
|  | saveTeamsNoticeDefault (94-113) | onCall / withCallerDistrict | 95 requireTeacher | 96 requireDistrictFeature(h) ALWAYS; 99 saveTeamsNoticeDefault(h) ALWAYS | — | — | 1: 98 |
|  | queueTeamsNotices (114-141) | onCall / withCallerDistrict | 115 requireTeacher | 116 requireDistrictFeature(h) ALWAYS; 123 queueTeamsNotices(h) ALWAYS | — | — | 0 |
|  | listTeamsNotices (142-151) | onCall / withCallerDistrict | 143 requireTeacher | 144 requireDistrictFeature(h) ALWAYS | — | — | 1: 146 |
|  | resolveTeamsNotice (152-168) | onCall / withCallerDistrict | 153 requireTeacher | 154 requireDistrictFeature(h) ALWAYS; 159 resolveTeamsNotice(h) ALWAYS | — | — | 2: 156, 158 |
|  | teamsNoticeOutbox (183-235) | onCall / withCallerDistrict | 184 requireTeacher | 185 requireDistrictFeature(h) ALWAYS; 205 reportTeamsNotice(h) ALWAYS | — | — | 4: 188, 193, 197, 227 |
|  | setTeamsNoticeSwitch (236-249) | onCall / withCallerDistrict | 237 requireTeacher | 238 requireDistrictFeature(h) ALWAYS; 240 setTeamsNoticeSwitch(h) ALWAYS | — | — | 0 |

### functions/platformEntry.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
|  | publishAssignmentToClassrooms (102-127) | onCall / withCallerDistrict | **none (unauthenticated can reach it)** | 105 refuseTeacherWithoutLms(h) ALWAYS; 121 publishAssignmentSectionsHandler(h) ALWAYS | — | — | 0 |
|  | forceRepublishAssignmentToClassrooms (128-146) | onCall / withCallerDistrict | **none (unauthenticated can reach it)** | 131 refuseTeacherWithoutLms(h) ALWAYS; 140 forceRepublishAssignmentSectionsHandler(h) ALWAYS | — | — | 0 |

### functions/platformFunctions.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
| ✔ | managePlatformHealthReporting (60-79) | onCall / withCallerDistrict | 61 requireRootAdmin | 63 refuseUnissuedDistrict RDFA; 67 writeAdminAudit(h) ALWAYS | — | — | 0 |
|  | setStudentDataCaptureSwitch (80-128) | onCall / withCallerDistrict | 81 requireRootAdmin | 90 districtStampFor ALWAYS; 109 writeAdminAudit(h) ALWAYS; 116 writeAdminAudit(h) ALWAYS | — | — | 2: 111, 113 |
|  | reduceStudentAnswerHistory (129-144) | onSchedule / withEachDistrict | n/a (no caller) | 135 jobWalkDistrict SCOPE; 136 reduceEndedAnswerHistory(h) ALWAYS | — | — | 0 |
|  | archiveStudentPresenceSession (212-226) | onDocumentDeleted / withRecordDistrict | n/a (no caller) | 214 archiveStudentPresenceSnapshot(h) ALWAYS | — | — | 0 |
|  | expireStaleStudentPresence (227-268) | onSchedule / withEachDistrict | n/a (no caller) | 237 jobWalkDistrict SCOPE | — | — | 0 |
|  | deleteExpiredStudentSpotlightFrames (269-292) | onSchedule / withEachDistrict | n/a (no caller) | 273 jobWalkDistrict SCOPE | — | — | 0 |

No district-capable call found in (lexically, including known helpers): platformBuildInfo, reportClientCrashes, prunePlatformHealth, stampCreatedAskTeacherQuestion.

### functions/rewardsFunctions.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
|  | awardClassPoints (59-210) | onCall / withCallerDistrict | 60 requireTeacher | 90 districtStampFor ALWAYS | 63, 74 | — | 3: 109, 119, 161 |
|  | reverseClassPointAward (211-358) | onCall / withCallerDistrict | 212 requireTeacher | 237 districtStampFor ALWAYS | 215, 226 | — | 6: 241, 265, 272, 285, 289, 310 |
|  | redeemPracticePass (401-419) | onCall / withCallerDistrict | 402 requireStudent | 406 redeemPracticePass(h) ALWAYS | — | — | 1: 408 |
|  | checkPracticePassUse (420-437) | onCall / withCallerDistrict | 421 requireStudent | 425 redeemPracticePass(h) ALWAYS | — | — | 1: 427 |
|  | awardRewardGrant (468-488) | onCall / withCallerDistrict | 469 rewardTeacher | 473 awardRewardGrant(h) ALWAYS | — | — | 1: 484 |
|  | revokeRewardGrant (489-503) | onCall / withCallerDistrict | 490 rewardTeacher | 493 revokeRewardGrant(h) ALWAYS | — | — | 1: 499 |
|  | undoPracticePassRedemption (504-525) | onCall / withCallerDistrict | 505 rewardTeacher | 508 undoPracticePassRedemption(h) ALWAYS | — | — | 1: 514 |
|  | checkLatePassUse (572-574) | onCall / withCallerDistrict | 572 runLatePass | 572 runLatePass(h) ALWAYS | — | — | 0 |
|  | useLatePass (575-585) | onCall / withCallerDistrict | 575 runLatePass | 575 runLatePass(h) ALWAYS | — | — | 0 |
|  | finishLatePass (586-597) | onCall / withCallerDistrict | 588 runFinishLatePass | 588 runFinishLatePass(h) ALWAYS | — | — | 0 |
|  | undoLatePassUse (598-618) | onCall / withCallerDistrict | 599 rewardTeacher | 602 undoLatePassUse(h) ALWAYS | — | — | 1: 608 |
|  | allowLatePassAfterSolutions (619-639) | onCall / withCallerDistrict | 620 rewardTeacher | 624 allowLatePassAfterSolutions(h) ALWAYS | — | — | 1: 631 |
|  | setLatePassClassPolicy (640-660) | onCall / withCallerDistrict | 641 rewardTeacher | 645 setLatePassClassPolicy(h) ALWAYS | — | — | 1: 656 |
|  | syncStudentGrowthRewards (682-685) | onCall / withCallerDistrict | 682 syncStudentGrowthRewardsHandler | 682 syncStudentGrowthRewardsHandler(h) ALWAYS | — | — | 0 |
|  | saveClassRewardCatalog (686-686) | onCall / withCallerDistrict | 686 saveClassRewardCatalogHandler | 686 saveClassRewardCatalogHandler(h) ALWAYS | — | — | 0 |
|  | redeemClassReward (687-687) | onCall / withCallerDistrict | 687 redeemClassRewardHandler | 687 redeemClassRewardHandler(h) ALWAYS | — | — | 0 |
|  | resolveClassRewardRequest (688-689) | onCall / withCallerDistrict | 688 resolveClassRewardRequestHandler | 688 resolveClassRewardRequestHandler(h) ALWAYS | — | — | 0 |
|  | getStudentRewards (690-703) | onCall / withCallerDistrict | 691 rewardTeacher | 694 loadStudentRewardsForTeacher(h) ALWAYS | — | — | 1: 700 |

No district-capable call found in (lexically, including known helpers): getLatePassClassSummary.

### functions/testCycleFunctions.js

| ✔ | handler (lines) | trigger / wrapper | caller gate at or before first district call | all district-capable calls, in order (line name class) | ordinary refusals BEFORE pivot (lines) | writes BEFORE pivot (lines) | ordinary refusals AFTER pivot (count: lines) |
|---|---|---|---|---|---|---|---|
|  | createSecureExamSession (170-247) | onCall / withCallerDistrict | 171 requireTeacher | 242 districtStampFor ALWAYS | 175, 176, 179, 205 | — | 0 |
|  | startSecureExamSession (248-326) | onCall / withCallerDistrict | 249 requireStudent | 272 districtStampFor ALWAYS; 320 recordClassTestSitting(h) ALWAYS; 322 syncTestCycleSessionState(h) ALWAYS | 269 | — | 1: 278 |
|  | releaseTestCycleAnswers (579-603) | onCall / withCallerDistrict | 581 assignmentForTeacherCall, 582 assertTeacherMayManageAssignment | 595 districtStampFor ALWAYS | 589 | — | 0 |
|  | issueSecureExamQuestion (683-797) | onCall / withCallerDistrict | 684 requireStudent | 715 districtStampFor ALWAYS | — | — | 1: 739 |
|  | saveSecureExamDraft (848-912) | onCall / withCallerDistrict | 849 requireStudent | 868 districtStampFor ALWAYS; 901 syncTestCycleSessionState(h) ALWAYS | 852, 855 | — | 0 |
|  | submitSecureExamResponse (937-1024) | onCall / withCallerDistrict | 941 requireStudent | 950 districtStampFor ALWAYS; 1014 syncTestCycleSessionState(h) ALWAYS; 1016 autoReleaseSecureSession(h) ALWAYS | 945 | — | 2: 958, 976 |
|  | recordSecureExamIntegrityEvent (1025-1066) | onCall / withCallerDistrict | 1026 requireStudent | 1037 districtStampFor ALWAYS | 1030, 1032 | — | 1: 1042 |
|  | finalizeSecureExam (1077-1159) | onCall / withCallerDistrict | 1081 requireStudent | 1097 districtStampFor ALWAYS; 1130 syncTestCycleSessionState(h) ALWAYS; 1131 autoReleaseSecureSession(h) ALWAYS | 1094 | — | 3: 1120, 1121, 1122 |
|  | finalizeAbandonedSecureExams (1291-1301) | onSchedule / withEachDistrict | n/a (no caller) | 1298 finalizeAbandonedSecureExamBatch(h) ALWAYS; 1298 jobWalkDistrict SCOPE | — | — | 0 |
|  | proctorExamAction (1422-1505) | onCall / withCallerDistrict | 1427 requireTeacher | 1453 districtStampFor ALWAYS; 1499 applyTestCycleFeedbackRelease(h) ALWAYS; 1500 syncTestCycleSessionState(h) ALWAYS; 1502 autoReleaseSecureSession(h) ALWAYS | 1430, 1436, 1447 | — | 5: 1456, 1460, 1473, 1476, 1479 |
|  | assignTestCycleSessions (2305-2453) | onCall / withCallerDistrict | 2307 assignmentForTeacherCall, 2308 assertTeacherMayManageAssignment | 2424 openTestSessionForStudent(h) ALWAYS | 2316, 2332, 2339, 2342, 2354, 2383, 2394, 2401 | — | 0 |
|  | getStudentTestCycle (2569-2744) | onCall / withCallerDistrict | 2570 requireStudent | 2624 ensureMissedTestRetestSession(h) ALWAYS | 2590 | — | 0 |
|  | issueTestCycleCorrectionQuestion (2860-2996) | onCall / withCallerDistrict | 2861 requireStudent | 2956 districtStampFor ALWAYS | 2863, 2876, 2878, 2880, 2881, 2955 | — | 0 |
|  | submitTestCycleCorrectionResponse (2997-3166) | onCall / withCallerDistrict | 2998 requireStudent | 3029 districtStampFor ALWAYS; 3065 mutateTestCycleRecord(h) ALWAYS; 3095 ensureRetestSession(h) ALWAYS | 3001, 3010, 3011, 3014, 3023 | — | 1: 3038 |
|  | teacherTestCycleAction (3276-3432) | onCall / withCallerDistrict | 3278 assignmentForTeacherCall, 3279 assertTeacherMayManageAssignment | 3299 mutateTestCycleRecord(h) ALWAYS; 3307 districtStampFor ALWAYS; 3401 ensureRetestSession(h) ALWAYS; 3407 ensureMissedTestRetestIfDue(h) ALWAYS | 3284, 3287 | — | 0 |
|  | listTeacherTestCycleRecords (3717-3942) | onCall / withCallerDistrict | 3719 assignmentForTeacherCall, 3720 assertTeacherMayManageAssignment | 3888 itemAnalysisOffered(h) ALWAYS | — | — | 0 |
|  | releaseTestCycleResults (4455-4503) | onCall / withCallerDistrict | 4457 assignmentForTeacherCall, 4458 assertTeacherMayManageAssignment | 4472 districtStampFor ALWAYS; 4486 applyTestCycleFeedbackRelease(h) ALWAYS | — | — | 1: 4480 |
| ✔ | updateTestCycleAudience (4954-5126) | onCall / withCallerDistrict | 4956 assignmentForTeacherCall, 4957 assertTeacherMayManageAssignment | 5056 mutateTestCycleRecord(h) ALWAYS | 4960, 4965, 5012 | 5045 | 0 |
|  | updateTestCycleAvailability (5129-5413) | onCall / withCallerDistrict | 5131 assignmentForTeacherCall, 5132 assertTeacherMayManageAssignment | 5177 mutateTestCycleRecord(h) ALWAYS | 5135, 5145, 5150, 5156, 5157, 5158, 5163, 5164, 5176 | — | 15: 5219, 5220, 5223, 5230, 5241, 5254, 5255, 5307, 5328, 5334, 5337, 5346, 5373, 5382, 5388 |
|  | adjustTestCycleGrade (5414-5504) | onCall / withCallerDistrict | 5416 assignmentForTeacherCall, 5417 assertTeacherMayManageAssignment | 5427 mutateTestCycleRecord(h) ALWAYS; 5465 mutateTestCycleRecord(h) ALWAYS | — | — | 5: 5442, 5448, 5453, 5459, 5461 |
|  | setTestCycleReducedItems (5505-5644) | onCall / withCallerDistrict | 5507 assignmentForTeacherCall, 5508 assertTeacherMayManageAssignment | 5530 mutateTestCycleRecord(h) ALWAYS | 5515, 5521, 5525 | — | 2: 5557, 5578 |
|  | runTestCycleBulkAction (5763-5865) | onCall / withCallerDistrict | 5765 assignmentForTeacherCall, 5766 assertTeacherMayManageAssignment | 5789 districtStampFor ALWAYS; 5840 runTestCycleBulkStep(h) ALWAYS | 5771, 5773, 5777, 5780 | — | 3: 5796, 5812, 5830 |
|  | getTestItemAnalysis (5899-5966) | onCall / withCallerDistrict | 5900 requireTeacher | 5901 requireDistrictFeature(h) ALWAYS; 5912 inAnotherDistrictFor RDFA; 5917 listingDistrictFor RDFA | — | — | 7: 5903, 5904, 5907, 5909, 5914, 5926, 5929 |

No district-capable call found in (lexically, including known helpers): listStudentSecureExamSessions, getStudentSecureExamReview, listProctorExamSessions, preflightTestCycleAssignment, preflightTestCycleCandidate, getTeacherTestCyclePlans, updateTestCyclePolicy, previewTestCycleSecureItems, gradeTestCyclePreviewItem, attachTestCycleContract, getTestCycleOperation.

## F. Helpers that reach a district call (where inside the helper it happens)

Same lexical, script-produced reading; UNVERIFIED by hand unless named in sections B–D. "own writes/refusals before" are lines inside the helper that precede its first district-capable call.

| helper | file:lines | class | first district-capable call inside (line name) | own refusals before it (lines) | own writes before it (lines) |
|---|---|---|---|---|---|
| reauthorizeStudentRecords | functions/accountsFunctions.js:121-262 | ALWAYS | 128 districtStampFor | — | — |
| resolveCanonicalStudentId | functions/accountsFunctions.js:311-330 | ALWAYS | 320 districtStampFor | — | — |
| removeStudentFromAssignmentDocuments | functions/accountsFunctions.js:2292-2325 | ALWAYS | 2316 districtStampFor | — | 2301, 2306 |
| deleteStudentLiveChallengeFootprint | functions/accountsFunctions.js:2739-2861 | ALWAYS | 2815 districtStampFor | — | 2766, 2767, 2769, 2770, 2775, 2786, 2797 |
| beginPermanentDeletion | functions/accountsFunctions.js:2874-2990 | ALWAYS | 2920 deleteStudentLiveChallengeFootprint | — | 2890, 2918 |
| finishPermanentDeletion | functions/accountsFunctions.js:2991-3073 | ALWAYS | 3021 writeAdminAudit | — | 2997, 3002 |
| runPermanentDeletions | functions/accountsFunctions.js:3074-3152 | ALWAYS | 3088 beginPermanentDeletion | — | — |
| inviteStudentToClassLiveChallenge | functions/accountsFunctions.js:3246-3338 | ALWAYS | 3266 districtStampFor | — | — |
| inviteStudentToClassLiveChallengeSafely | functions/accountsFunctions.js:3339-3352 | ALWAYS | 3341 inviteStudentToClassLiveChallenge | — | — |
| inviteStudentsToClassLiveChallengeSafely | functions/accountsFunctions.js:3369-3406 | ALWAYS | 3375 inviteStudentToClassLiveChallengeSafely | — | — |
| finishAccountMerge | functions/accountsFunctions.js:3791-3852 | ALWAYS | 3822 reauthorizeStudentRecords | — | 3799, 3801, 3814 |
| reserveAssignmentAiUsage | functions/authoringFunctions.js:105-144 | ALWAYS | 109 districtStampFor | — | — |
| refundAssignmentAiUsage | functions/authoringFunctions.js:152-179 | ALWAYS | 154 districtStampFor | — | — |
| recordAssignmentAiFailure | functions/authoringFunctions.js:180-198 | ALWAYS | 181 districtStampFor | — | — |
| runAssignmentAiRequest | functions/authoringFunctions.js:248-323 | ALWAYS | 257 requireDistrictFeature | — | — |
| holdCourseTestClocks | functions/authoringFunctions.js:1947-1970 | ALWAYS | 1951 districtStampFor | — | — |
| claimPublication | functions/classroomFunctions.js:1394-1426 | ALWAYS | 1396 districtStampFor | — | — |
| finishPublication | functions/classroomFunctions.js:1427-1445 | ALWAYS | 1429 districtStampFor | — | — |
| publishOneCourse | functions/classroomFunctions.js:1462-1631 | ALWAYS | 1499 claimPublication | — | — |
| publishAssignmentBatch | functions/classroomFunctions.js:1632-1764 | ALWAYS | 1634 requireDistrictFeature | — | — |
| updateAssignmentClassroomPublications | functions/classroomFunctions.js:1781-1912 | ALWAYS | 1783 requireDistrictFeature | — | — |
| queueRepostedAssignmentGrades | functions/classroomFunctions.js:1948-2001 | ALWAYS | 1983 enqueueClassroomPushes | — | — |
| writeGradeSyncAudit | functions/classroomFunctions.js:2945-2959 | ALWAYS | 2947 districtStampFor | — | — |
| queueClassroomGradeSignalForAudience | functions/classroomFunctions.js:4051-4085 | ALWAYS | 4072 enqueueClassroomPushesWithState | — | — |
| claimSectionPublication | functions/classroomSectionEntry.js:169-195 | ALWAYS | 171 districtStampFor | — | — |
| finishSectionPublication | functions/classroomSectionEntry.js:196-210 | ALWAYS | 198 districtStampFor | — | — |
| publishOneSection | functions/classroomSectionEntry.js:222-382 | ALWAYS | 266 claimSectionPublication | — | — |
| queueGradeSignalForAssignmentAudience | functions/classroomSectionEntry.js:383-432 | ALWAYS | 429 enqueueClassroomPushesWithState | — | — |
| publishAssignmentSectionsHandler | functions/classroomSectionEntry.js:502-639 | ALWAYS | 543 getClassroomClient | 506, 510, 517, 519, 527, 530, 537 | — |
| forceOneSection | functions/classroomSectionForceEntry.js:121-274 | ALWAYS | 172 districtStampFor | — | — |
| forceRepublishAssignmentSectionsHandler | functions/classroomSectionForceEntry.js:275-414 | ALWAYS | 318 getClassroomClient | 280, 284, 291, 293, 301, 304, 312 | — |
| requireDistrictFeature | functions/functionsCommon.js:517-529 | ALWAYS | 518 requireDistrictFeature | — | — |
| assignClaims | functions/functionsCommon.js:595-601 | CLAIM | 596 signInClaimsFor | — | — |
| mintSignInToken | functions/functionsCommon.js:602-609 | CLAIM | 603 signInClaimsFor | — | — |
| writeAdminAudit | functions/functionsCommon.js:660-671 | ALWAYS | 661 districtStampFor | — | — |
| finalizeOneResponseCheckpoint | functions/gradingFunctions.js:178-421 | ALWAYS | 199 districtStampFor | — | — |
| ingestOneSubmission | functions/gradingFunctions.js:592-1032 | ALWAYS | 608 districtStampFor | — | — |
| reviewMyWorkLatePassCheck | functions/gradingFunctions.js:1785-1805 | ALWAYS | 1788 spendLatePass | — | — |
| teamsSyncServer | functions/gradingFunctions.js:3953-3958 | ALWAYS | 3954 requireDistrictFeature | — | — |
| writeTeamsSyncTargets | functions/gradingFunctions.js:4046-4175 | ALWAYS | 4131 districtStampFor | — | — |
| saveTeamsSyncMakeupRule | functions/gradingFunctions.js:4361-4401 | ALWAYS | 4364 teamsSyncServer | — | — |
| myTeamsGradesModulesLoaded | functions/gradingFunctions.js:4606-4624 | ALWAYS | 4607 requireDistrictFeature | — | — |
| myTeamsGradesContext | functions/gradingFunctions.js:4625-4637 | ALWAYS | 4629 requireDistrictFeature | 4626, 4628 | — |
| updateLiveChallengeInvitesByRoom | functions/liveChallengeFunctions.js:710-715 | ALWAYS | 713 updateLiveChallengeInvitesForRoom | — | — |
| recoverTeacherActiveChallenge | functions/liveChallengeFunctions.js:725-792 | ALWAYS | 727 districtStampFor | — | — |
| retireUnusedChallengeRoom | functions/liveChallengeFunctions.js:793-817 | ALWAYS | 794 districtStampFor | — | — |
| requireOwnedChallenge | functions/liveChallengeFunctions.js:818-837 | RDFA | 831 inAnotherDistrictFor | 821, 824, 827 | — |
| requireOwnedDryRun | functions/liveChallengeFunctions.js:1309-1325 | RDFA | 1320 inAnotherDistrictFor | 1312, 1315, 1318 | — |
| updateLiveChallengeInvitesForRoom | functions/liveChallengeFunctions.js:2251-2277 | ALWAYS | 2253 districtStampFor | — | — |
| writeClassMemoryFromResult | functions/liveChallengeFunctions.js:2338-2355 | ALWAYS | 2348 districtStampFor | — | — |
| writeLiveChallengeReportFromResult | functions/liveChallengeFunctions.js:2356-2406 | ALWAYS | 2392 districtStampFor | — | — |
| writeWarmupCreditFromResult | functions/liveChallengeFunctions.js:2432-2486 | ALWAYS | 2445 districtStampFor | — | — |
| writeChallengeEvidenceFromResult | functions/liveChallengeFunctions.js:2500-2552 | ALWAYS | 2537 districtStampFor | — | — |
| deliverLiveChallengeRewardsFromResult | functions/liveChallengeFunctions.js:2553-2574 | ALWAYS | 2559 processLiveChallengeMatchRewards | — | — |
| runLiveChallengeFinalizationEffects | functions/liveChallengeFunctions.js:2585-2670 | ALWAYS | 2594 writeLiveChallengeReportFromResult | — | — |
| finalizeLiveChallengeMatch | functions/liveChallengeFunctions.js:2671-2767 | ALWAYS | 2678 districtStampFor | — | — |
| recordLiveChallengeHostHeard | functions/liveChallengeFunctions.js:2892-2919 | RDFA | 2905 inAnotherDistrictFor | — | — |
| closeLiveChallengeRoundForRoom | functions/liveChallengeFunctions.js:3111-3203 | ALWAYS | 3117 districtStampFor | — | — |
| sweepLiveChallengeRoom | functions/liveChallengeFunctions.js:3204-3289 | ALWAYS | 3236 closeLiveChallengeRoundForRoom | — | 3223, 3226 |
| sweepOverdueLiveChallengeRooms | functions/liveChallengeFunctions.js:3294-3324 | ALWAYS | 3316 sweepLiveChallengeRoom | — | — |
| publishLiveStandingsSnapshot | functions/liveChallengeFunctions.js:3558-3606 | ALWAYS | 3585 districtStampFor | — | — |
| processPathSeedImport | functions/mathPathFunctions.js:262-376 | ALWAYS | 328 districtStampFor | — | — |
| rebuildStoredPathCoverage | functions/mathPathFunctions.js:504-544 | ALWAYS | 520 districtStampFor | 507 | — |
| loadCcmrProgress | functions/mathPathFunctions.js:1150-1198 | ALWAYS | 1194 districtStampFor | — | — |
| runWeeklyPathClassroomSync | functions/mathPathFunctions.js:1760-1845 | ALWAYS | 1780 getClassroomClient | 1772 | — |
| refuseTeacherWithoutLms | functions/platformEntry.js:98-101 | ALWAYS | 99 requireDistrictFeature | — | — |
| archiveStudentPresenceSnapshot | functions/platformFunctions.js:157-211 | ALWAYS | 185 districtStampFor | — | — |
| runLatePass | functions/rewardsFunctions.js:552-571 | ALWAYS | 559 spendLatePass | 555 | — |
| autoReleaseSecureSession | functions/testCycleFunctions.js:913-936 | ALWAYS | 917 districtStampFor | — | — |
| settleAutoFinalizedSecureSession | functions/testCycleFunctions.js:1160-1171 | ALWAYS | 1161 syncTestCycleSessionState | — | — |
| autoFinalizeSecureSession | functions/testCycleFunctions.js:1172-1219 | ALWAYS | 1186 districtStampFor | — | — |
| autoFinalizeSecureSessionSafely | functions/testCycleFunctions.js:1220-1241 | ALWAYS | 1221 districtStampFor | — | — |
| finalizeAbandonedSecureExamBatch | functions/testCycleFunctions.js:1242-1290 | ALWAYS | 1254 autoFinalizeSecureSessionSafely | — | — |
| recordClassTestSitting | functions/testCycleFunctions.js:1628-1645 | ALWAYS | 1629 districtStampFor | — | — |
| mutateTestCycleRecord | functions/testCycleFunctions.js:1778-1800 | ALWAYS | 1781 districtStampFor | — | — |
| openTestSessionForStudent | functions/testCycleFunctions.js:2101-2201 | ALWAYS | 2115 districtStampFor | 2113 | — |
| ensureMissedTestRetestSession | functions/testCycleFunctions.js:2202-2290 | ALWAYS | 2212 districtStampFor | — | — |
| ensureMissedTestRetestIfDue | functions/testCycleFunctions.js:2291-2304 | ALWAYS | 2301 ensureMissedTestRetestSession | — | — |
| ensureRetestSession | functions/testCycleFunctions.js:3167-3275 | ALWAYS | 3219 districtStampFor | — | — |
| itemAnalysisOffered | functions/testCycleFunctions.js:3708-3716 | ALWAYS | 3711 districtFeatureEnabled | — | — |
| applyTestCycleFeedbackRelease | functions/testCycleFunctions.js:4113-4268 | ALWAYS | 4141 mutateTestCycleRecord | — | — |
| syncTestCycleSessionState | functions/testCycleFunctions.js:4269-4394 | ALWAYS | 4294 districtStampFor | — | — |
| runTestCycleBulkStep | functions/testCycleFunctions.js:5645-5713 | ALWAYS | 5675 mutateTestCycleRecord | — | — |
| syncAssignmentKeys | functions/lib/assignmentKeyShadow.js:152-175 | ALWAYS | 156 districtStampFor | — | — |
| shadowAssignmentKeysOnWrite | functions/lib/assignmentKeyShadow.js:176-198 | ALWAYS | 185 syncAssignmentKeys | — | — |
| recordFailedAttempt | functions/lib/auth.js:174-199 | GUESS | 176 districtStampFor | — | — |
| saveClassRewardCatalog | functions/lib/classRewardStore.js:105-142 | ALWAYS | 117 districtStampFor | 113 | — |
| redeemClassReward | functions/lib/classRewardStore.js:143-277 | ALWAYS | 159 districtStampFor | 153 | — |
| resolveClassRewardRequest | functions/lib/classRewardStore.js:278-370 | ALWAYS | 291 districtStampFor | 286 | — |
| reauthorizeClassRewardRequests | functions/lib/classRewardStore.js:371-401 | ALWAYS | 379 districtStampFor | — | — |
| saveClassRewardCatalogHandler | functions/lib/classRewardStore.js:442-456 | ALWAYS | 445 saveClassRewardCatalog | — | — |
| redeemClassRewardHandler | functions/lib/classRewardStore.js:457-478 | ALWAYS | 466 redeemClassReward | 463 | — |
| resolveClassRewardRequestHandler | functions/lib/classRewardStore.js:479-507 | ALWAYS | 482 resolveClassRewardRequest | — | — |
| saveTeacherTokens | functions/lib/classroom.js:165-191 | ALWAYS | 177 districtStampFor | — | — |
| migrateLegacyTokensToTeacher | functions/lib/classroom.js:192-231 | ALWAYS | 195 districtStampFor | — | — |
| getStoredTokens | functions/lib/classroom.js:232-239 | ALWAYS | 237 migrateLegacyTokensToTeacher | — | — |
| markConnectionProblem | functions/lib/classroom.js:240-258 | ALWAYS | 242 districtStampFor | — | — |
| isConnected | functions/lib/classroom.js:273-277 | ALWAYS | 274 getStoredTokens | — | — |
| getClassroomClient | functions/lib/classroom.js:278-294 | ALWAYS | 279 getStoredTokens | — | — |
| getDriveClient | functions/lib/classroom.js:295-309 | ALWAYS | 296 getStoredTokens | — | — |
| getConnectionHealth | functions/lib/classroom.js:310-350 | ALWAYS | 311 getStoredTokens | — | — |
| enqueueClassroomPushes | functions/lib/classroomPushQueue.js:94-119 | ALWAYS | 106 districtStampFor | — | — |
| enqueueClassroomPushesWithState | functions/lib/classroomPushQueue.js:131-158 | ALWAYS | 133 districtStampFor | — | — |
| requeueClassroomPushAfterQuota | functions/lib/classroomPushQueue.js:159-195 | ALWAYS | 173 districtStampFor | — | — |
| acquireDrainLease | functions/lib/classroomPushQueue.js:285-298 | ALWAYS | 287 districtStampFor | — | — |
| returnDrainLease | functions/lib/classroomPushQueue.js:299-307 | ALWAYS | 300 districtStampFor | — | — |
| drainClassroomPushQueue | functions/lib/classroomPushQueue.js:311-321 | ALWAYS | 313 acquireDrainLease | — | — |
| startReconcileRun | functions/lib/classroomReconcileRuns.js:102-121 | ALWAYS | 103 districtStampFor | — | — |
| recordDeferredStudentCheckpoint | functions/lib/classroomStudentCheckpoints.js:72-87 | ALWAYS | 75 districtStampFor | — | — |
| submitDisciplineForms | functions/lib/disciplineFormBatch.js:142-262 | ALWAYS | 149 districtDisciplineForm | — | — |
| saveMessagingSettings | functions/lib/familyMessageOutbox.js:98-104 | ALWAYS | 100 districtStampFor | — | — |
| queueFamilyMessages | functions/lib/familyMessageOutbox.js:119-218 | ALWAYS | 120 districtStampFor | — | — |
| queueOutreachFamilyMessages | functions/lib/familyMessageOutbox.js:219-316 | ALWAYS | 220 districtStampFor | — | — |
| reportFamilyMessage | functions/lib/familyMessageOutbox.js:406-421 | ALWAYS | 407 districtStampFor | — | — |
| resolveFamilyMessage | functions/lib/familyMessageOutbox.js:434-478 | ALWAYS | 435 districtStampFor | — | — |
| districtProfile | functions/lib/familyOutreach.js:98-107 | ALWAYS | 101 requestDistrict | — | — |
| saveOutreachSettings | functions/lib/familyOutreach.js:114-127 | ALWAYS | 117 districtStampFor | — | — |
| openOutreach | functions/lib/familyOutreach.js:150-168 | ALWAYS | 154 districtProfile | — | — |
| draftOutreach | functions/lib/familyOutreach.js:185-261 | ALWAYS | 187 districtProfile | — | — |
| sendOutreachTexts | functions/lib/familyOutreach.js:275-312 | ALWAYS | 277 districtProfile | — | — |
| logOutreachEmail | functions/lib/familyOutreach.js:319-360 | ALWAYS | 321 districtProfile | — | — |
| deliverGrowthPoints | functions/lib/growthRewards.js:115-179 | ALWAYS | 120 districtStampFor | — | — |
| deliverGrowthBadge | functions/lib/growthRewards.js:180-221 | ALWAYS | 184 districtStampFor | — | — |
| deliverOne | functions/lib/growthRewards.js:222-230 | ALWAYS | 223 deliverGrowthPoints | — | — |
| deliverGrowthAward | functions/lib/growthRewards.js:231-235 | ALWAYS | 232 deliverOne | — | — |
| loadMastery | functions/lib/growthRewards.js:362-399 | ALWAYS | 367 districtStampFor | — | — |
| syncStudentGrowthRewards | functions/lib/growthRewards.js:419-487 | ALWAYS | 436 loadMastery | — | — |
| syncStudentGrowthRewardsHandler | functions/lib/growthRewards.js:488-525 | ALWAYS | 501 districtStampFor | 489, 492, 497 | — |
| returnFinishedLatePass | functions/lib/latePassFinishReturn.js:59-88 | ALWAYS | 64 enqueueClassroomPushes | — | — |
| runFinishLatePass | functions/lib/latePassFinishReturn.js:89-114 | ALWAYS | 99 finishLatePass | 91, 95 | — |
| linkOutsideId | functions/lib/outsideIdStore.js:160-224 | ALWAYS | 176 districtStampFor | 161, 165, 168, 170 | — |
| createRetroactiveAccommodationService | functions/lib/retroactiveAccommodation.js:107-235 | ALWAYS | 122 districtStampFor | 108 | — |
| recordSolutionsOpened | functions/lib/reviewMyWork.js:582-616 | ALWAYS | 588 districtStampFor | — | — |
| recordClosedPracticeHandler | functions/lib/reviewMyWork.js:617-637 | ALWAYS | 633 recordSolutionsOpened | 619, 621, 626, 627, 631 | — |
| loadMyReviewWorkHandler | functions/lib/reviewMyWork.js:638-788 | ALWAYS | 763 recordSolutionsOpened | 640, 644, 656, 657, 664, 667, 670, 678, 695, 699, 704 | — |
| createSchool | functions/lib/schoolStore.js:110-165 | ALWAYS | 122 districtStampFor | 111, 119, 120 | — |
| serverContext | functions/lib/sharedSettings.js:33-44 | SETTINGS | 38 requestDistrict | — | — |
| recordAnswerAttempt | functions/lib/studentAnswerHistoryStore.js:89-118 | ALWAYS | 96 districtStampFor | — | — |
| recordAssignmentAttempt | functions/lib/studentAnswerHistoryStore.js:119-135 | ALWAYS | 126 recordAnswerAttempt | — | — |
| recordRecoveryAttempts | functions/lib/studentAnswerHistoryStore.js:136-157 | ALWAYS | 145 recordAnswerAttempt | — | — |
| recordPathAttempt | functions/lib/studentAnswerHistoryStore.js:158-175 | ALWAYS | 165 recordAnswerAttempt | — | — |
| recordAnswerOverride | functions/lib/studentAnswerHistoryStore.js:176-202 | ALWAYS | 181 districtStampFor | — | — |
| recordAssignmentOverride | functions/lib/studentAnswerHistoryStore.js:203-238 | ALWAYS | 212 recordAnswerOverride | — | — |
| copyAnswerHistoryToKeptAccount | functions/lib/studentAnswerHistoryStore.js:239-276 | ALWAYS | 244 districtStampFor | — | — |
| reduceEndedAnswerHistory | functions/lib/studentAnswerHistoryStore.js:277-364 | ALWAYS | 282 districtStampFor | — | — |
| setTeamsNoticeSwitch | functions/lib/teamsNoticeOutbox.js:96-107 | ALWAYS | 98 districtStampFor | — | — |
| saveTeamsNoticeDefault | functions/lib/teamsNoticeOutbox.js:210-225 | ALWAYS | 211 districtStampFor | — | — |
| queueTeamsNotices | functions/lib/teamsNoticeOutbox.js:226-284 | ALWAYS | 227 districtStampFor | — | — |
| reportTeamsNotice | functions/lib/teamsNoticeOutbox.js:373-388 | ALWAYS | 374 districtStampFor | — | — |
| resolveTeamsNotice | functions/lib/teamsNoticeOutbox.js:406-436 | ALWAYS | 407 districtStampFor | — | — |
| payLatePassBonus | functions/shared/latePassBonus.mjs:177-238 | ALWAYS | 181 districtStamper | — | — |
| runLatePassBonus | functions/shared/latePassBonus.mjs:251-283 | ALWAYS | 274 payLatePassBonus | — | — |
| spendLatePass | functions/shared/latePassStore.mjs:443-622 | ALWAYS | 463 districtStamper | 455 | — |
| undoLatePassUse | functions/shared/latePassStore.mjs:694-791 | ALWAYS | 707 districtStamper | — | — |
| finishLatePass | functions/shared/latePassStore.mjs:792-877 | ALWAYS | 804 districtStamper | — | — |
| setLatePassClassPolicy | functions/shared/latePassStore.mjs:928-983 | ALWAYS | 950 districtStamper | — | — |
| allowLatePassAfterSolutions | functions/shared/latePassStore.mjs:1120-1192 | ALWAYS | 1137 districtStamper | — | — |
| stageLiveChallengeRewards | functions/shared/liveChallengeClassPoints.mjs:277-314 | ALWAYS | 286 districtStamper | — | — |
| deliverClassPointsAward | functions/shared/liveChallengeClassPoints.mjs:330-390 | ALWAYS | 335 districtStamper | — | — |
| deliverGrantAward | functions/shared/liveChallengeClassPoints.mjs:391-441 | ALWAYS | 395 districtStamper | — | — |
| executeLiveChallengeAchievementAwards | functions/shared/liveChallengeClassPoints.mjs:442-509 | ALWAYS | 455 deliverGrantAward | — | — |
| processLiveChallengeMatchRewards | functions/shared/liveChallengeClassPoints.mjs:510-527 | ALWAYS | 511 stageLiveChallengeRewards | — | — |
| processLiveChallengeClassPoints | functions/shared/liveChallengeClassPoints.mjs:528-538 | ALWAYS | 531 processLiveChallengeMatchRewards | — | — |
| retryPendingLiveChallengeAchievementJobs | functions/shared/liveChallengeClassPoints.mjs:539-567 | ALWAYS | 554 executeLiveChallengeAchievementAwards | — | — |
| redeemPracticePass | functions/shared/rewardActionStore.mjs:184-502 | ALWAYS | 222 districtStamper | 202 | — |
| undoPracticePassRedemption | functions/shared/rewardActionStore.mjs:503-623 | ALWAYS | 517 districtStamper | — | — |
| awardRewardGrant | functions/shared/rewardActionStore.mjs:624-706 | ALWAYS | 659 districtStamper | — | — |
| revokeRewardGrant | functions/shared/rewardActionStore.mjs:707-747 | ALWAYS | 721 districtStamper | — | — |
| loadStudentRewardsForTeacher | functions/shared/rewardActionStore.mjs:766-854 | ALWAYS | 812 persistExpiredGrants | — | — |
| transitionRewardGrant | functions/shared/rewardGrantStore.mjs:27-42 | ALWAYS | 31 districtStamper | — | — |
| persistExpiredGrants | functions/shared/rewardGrantStore.mjs:60-78 | ALWAYS | 65 transitionRewardGrant | — | — |
| applyStudentControlsChange | functions/shared/studentAssignmentOverrideStore.mjs:142-268 | ALWAYS | 172 districtStamper | — | — |
| absorbAssignment | functions/shared/studentAssignmentOverrideStore.mjs:279-297 | ALWAYS | 292 absorbChunk | — | — |
| absorbChunk | functions/shared/studentAssignmentOverrideStore.mjs:298-391 | ALWAYS | 345 districtStamper | — | — |
| stripAssignment | functions/shared/studentAssignmentOverrideStore.mjs:402-452 | ALWAYS | 432 districtStamper | — | — |
| runOverrideMigration | functions/shared/studentAssignmentOverrideStore.mjs:589-728 | ALWAYS | 633 absorbAssignment | — | — |
| absorbSharedStudentControls | functions/shared/studentAssignmentOverrideStore.mjs:743-777 | ALWAYS | 747 absorbAssignment | — | — |

## G. Texts of the ordinary refusals after the pivot, per handler

`line code: text` (first literal of the throw, cut at 110 characters; ⟨…⟩ = no literal on the line, the code is shown instead). Lexical; includes refusals inside transactions and nested closures of the handler; excludes refusals thrown inside helpers.


**resolveSignedInRole** (functions/accountsFunctions.js, pivot line 363 districtStampFor)
- 384 permission-denied: That record belongs to another district.
- 423 permission-denied: This MathMaster account is deactivated. Ask your teacher or campus administrator to reactivate it.

**studentSignIn** (functions/accountsFunctions.js, pivot line 483 districtStampFor)
- 489 failed-precondition: Your teacher reset your PIN. Enter your class code and choose a new one.
- 504 ⟨translateAuthError(error); }  const joinCode = await lookupJ⟩
- 510 permission-denied: That class code is not valid. Ask your teacher for the current one.
- 521 failed-precondition: That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before f
- 528 permission-denied: That class code does not match the class assigned to this student ID.
- 540 resource-exhausted: That student ID and PIN do not match. ${result.attemptsRemaining} attempt${result.attemptsRemaining === 1 ? 
- 542 permission-denied: That student ID and PIN do not match. ${result.attemptsRemaining} attempt${result.attemptsRemaining === 1 ? 
- 557 failed-precondition: That student ID is not on the MathMaster roster. Ask your teacher to add the official district student ID befo
- 563 permission-denied: This MathMaster account is deactivated. Ask your teacher or campus administrator to reactivate it.
- 575 ⟨error; // No displayName: the student ID is not a name, and ⟩

**createStudentAccount** (functions/accountsFunctions.js, pivot line 998 districtStampFor)
- 1046 already-exists: createStudentAccount atomic write failed
- 1055 internal: The student account could not be created. The server logged the exact cause so it can be diagnosed without gue

**setAssignmentReadScope** (functions/accountsFunctions.js, pivot line 1567 districtStampFor)
- 1585 failed-precondition: Turn on class-scoped assignment lists first: limiting who opens an assignment protects nothing while every ass

**setStudentAssignmentControls** (functions/accountsFunctions.js, pivot line 1663 applyStudentControlsChange)
- 1673 ⟨translateStudentControlsError(error); } }));  /**⟩

**migrateStudentAssignmentOverrides** (functions/accountsFunctions.js, pivot line 1715 runOverrideMigration)
- 1733 ⟨translateStudentControlsError(error); } }));  let overrideRe⟩

**setAssignmentOverrideStorage** (functions/accountsFunctions.js, pivot line 1834 districtStampFor)
- 1841 failed-precondition: Hosting still serves a build that does not read students' private records (${evidence.gitSha \|\| 
- 1845 invalid-argument: MathMaster could not read the live build (${evidence.reason}). Confirm that this release's Hosting is deployed
- 1850 failed-precondition: The shared copy is already retired.
- 1894 ⟨new HttpsError(refusal.code, refusal.message, { gates: gateS⟩
- 1904 failed-precondition: The retirement gate changed while retiring. Check the status and try again.
- 1960 invalid-argument: Unknown action. Use status, confirmClientCutover, retire or mirror.

**permanentlyDeleteStudent** (functions/accountsFunctions.js, pivot line 3188 runPermanentDeletions)
- 3189 not-found: That student account is not present in MathMaster.
- 3190 not-found: That student account is not present in MathMaster.

**setStudentSisId** (functions/accountsFunctions.js, pivot line 3425 districtStampFor)
- 3429 not-found: That student is not on the MathMaster roster.
- 3443 permission-denied: Only this student's teacher of record can change the student's district ID.
- 3458 already-exists: ⟨new HttpsError("already-exists", conflict.message);  const c⟩

**setStudentName** (functions/accountsFunctions.js, pivot line 3508 districtStampFor)
- 3512 not-found: That student is not on the MathMaster roster.
- 3523 permission-denied: Only this student's teacher of record can change the student's name.
- 3529 invalid-argument: ⟨new HttpsError("invalid-argument", validatedName.error); con⟩

**combineStudentAccounts** (functions/accountsFunctions.js, pivot line 3882 finishAccountMerge)
- 3923 failed-precondition: ${plan.blocking.join(
- 3926 failed-precondition: The two accounts changed since the dry run (for example, the student did more work), so this is not the plan t
- 3945 failed-precondition: This merge would write ${writeCount} documents (${Math.round(writeBytes / 1024)} KB), more than one safe step 
- 4046 internal: combineStudentAccounts commit failed
- 4048 internal: The two accounts could not be combined, and nothing was changed. The server logged the exact cause.

**commitFullAssignmentRepair** (functions/authoringFunctions.js, pivot line 365 districtStampFor)
- 370 not-found: That Library assignment no longer exists.
- 423 failed-precondition: The full assignment repair was refused.
- 424 failed-precondition: The full assignment repair was refused.

**commitAssignmentContentUpgrade** (functions/authoringFunctions.js, pivot line 703 districtStampFor)
- 712 not-found: The assigned copy or target content release no longer exists.
- 735 failed-precondition: This assignment or its target release changed after preview. Preview the upgrade again.
- 742 failed-precondition: The selected target is no longer the current unassigned Library release.
- 750 failed-precondition: The content upgrade plan changed after preview. Nothing was changed; preview it again.
- 761 failed-precondition: Choose Retire only or Retire + replacement for fundamental correction 
- 770 failed-precondition: This assignment is no longer assigned to a class.
- 786 permission-denied: Class ownership changed after preview. Only the current teacher of record may upgrade this live assignment.
- 814 resource-exhausted: This assignment has more than 450 saved student records. Use the server migration path in smaller cohorts inst
- 949 failed-precondition: MathMaster refused the live content upgrade.
- 950 failed-precondition: MathMaster refused the live content upgrade.

**commitRecoveryContentUpgrade** (functions/authoringFunctions.js, pivot line 1090 districtStampFor)
- 1110 permission-denied: Class ownership changed after preview. Only the current teacher of record may approve this Recovery upgrade.
- 1131 failed-precondition: This assignment changed after the preview, so nothing was changed. Preview the Recovery upgrade again.
- 1164 Recovery V2 commit failed
- 1170 failed-precondition: MathMaster refused the Recovery upgrade. Nothing was changed.

**commitTeacherQuestionRepair** (functions/authoringFunctions.js, pivot line 1335 districtStampFor)
- 1342 not-found: That assignment no longer exists.
- 1347 failed-precondition: This assignment changed after preview. Nothing was changed; preview the repair again.
- 1371 permission-denied: Class ownership changed after preview. Only the current teacher of record may apply this repair.
- 1402 resource-exhausted: This assignment has more than 450 saved student records. Use the server migration path in smaller cohorts inst
- 1415 failed-precondition: This repair plan changed after preview. Nothing was changed; preview it again.
- 1541 failed-precondition: MathMaster refused this question repair.
- 1542 failed-precondition: MathMaster refused this question repair.

**createAssignmentContentVersion** (functions/authoringFunctions.js, pivot line 1571 districtStampFor)
- 1577 not-found: That assignment no longer exists.
- 1586 failed-precondition: Select at least one approved assignment repair before creating a corrected content release.
- 1617 failed-precondition: This assignment is Content V${sourceVersion}, but a newer family release already exists. Create the next corre
- 1746 failed-precondition: MathMaster could not create the corrected content release.
- 1747 failed-precondition: MathMaster could not create the corrected content release.

**manageAssignmentLifecycle** (functions/authoringFunctions.js, pivot line 1994 holdCourseTestClocks)
- 2009 invalid-argument: Choose archive, unarchive, unpublish, publish or delete.
- 2015 failed-precondition: Type the assignment's exact title to confirm deletion.
- 2019 failed-precondition: This assessment has more secure sessions than can be checked for student work in one pass. Archive it instead:
- 2026 failed-precondition: ${summary.studentsWithWork} student${summary.studentsWithWork === 1 ? 
- 2033 failed-precondition: This assignment is posted to Google Classroom. Deleting it here does not remove the Classroom post; confirm th

**linkGoogleAccount** (functions/classroomFunctions.js, pivot line 422 districtStampFor)
- 430 already-exists: This Google account is already linked to a different student ID. Ask your teacher to unlink it.

**listClassroomStudents** (functions/classroomFunctions.js, pivot line 625 requireDistrictFeature)
- 627 invalid-argument: courseId is required.

**listClassroomCourseMappings** (functions/classroomFunctions.js, pivot line 721 requireDistrictFeature)
- 736 internal: MathMaster could not load your saved Google Classroom mappings.

**saveClassroomCourseMapping** (functions/classroomFunctions.js, pivot line 749 requireDistrictFeature)
- 753 invalid-argument: courseId and classId are required.
- 759 not-found: That MathMaster class does not exist.
- 764 permission-denied: Only the class's teacher of record or the root administrator can map this class to Google Classroom.

**listClassroomRosterLinks** (functions/classroomFunctions.js, pivot line 792 requireDistrictFeature)
- 794 invalid-argument: courseId is required.

**linkStudentToClassroom** (functions/classroomFunctions.js, pivot line 854 requireDistrictFeature)
- 857 invalid-argument: courseId, studentId, and googleUserId are required.
- 867 failed-precondition: Map this Google Classroom course to a MathMaster class before linking students.

**linkClassroomRosterBatch** (functions/classroomFunctions.js, pivot line 923 requireDistrictFeature)
- 928 invalid-argument: courseId, classId and at least one roster link are required.
- 934 invalid-argument: Link at most 200 students at a time.
- 940 failed-precondition: This Google Classroom course is not mapped to that MathMaster class.
- 947 not-found: The mapped MathMaster class no longer exists.
- 958 not-found: MathMaster student ${studentId} does not exist.
- 961 failed-precondition: MathMaster student ${studentId} is not enrolled in the mapped class.

**ensureClassroomTopics** (functions/classroomFunctions.js, pivot line 1086 requireDistrictFeature)
- 1092 invalid-argument: Select at least one course and one topic.
- 1097 invalid-argument: Choose at most ${CLASSROOM_MAX_COURSES_PER_CALL} courses and ${CLASSROOM_MAX_TOPICS_PER_CALL} topics at once.

**storeLessonNotesPdf** (functions/classroomFunctions.js, pivot line 1143 requireDistrictFeature)
- 1146 invalid-argument: assignmentId is required.
- 1148 invalid-argument: The generated PDF content is missing.
- 1153 invalid-argument: The generated notes PDF is too large. Keep it to one or two pages.
- 1159 not-found: Assignment not found.
- 1166 invalid-argument: The generated PDF could not be decoded.
- 1169 invalid-argument: The generated notes attachment is not a valid small PDF.

**publishClassroomMaterial** (functions/classroomFunctions.js, pivot line 1271 requireDistrictFeature)
- 1276 invalid-argument: title, courseIds and at least one material link are required.
- 1282 invalid-argument: Choose at most ${CLASSROOM_MAX_COURSES_PER_CALL} courses at once.

**publishAssignmentToClassroom** (functions/classroomFunctions.js, pivot line 1924 publishAssignmentBatch)
- 1927 internal: Failed to publish assignment to Google Classroom.

**repairClassroomAssignmentPublications** (functions/classroomFunctions.js, pivot line 2006 requireDistrictFeature)
- 2012 invalid-argument: assignmentId is required.
- 2018 not-found: Assignment not found.
- 2023 failed-precondition: This MathMaster assignment is not currently assigned to a class.

**inspectClassroomPublication** (functions/classroomFunctions.js, pivot line 2640 requireDistrictFeature)
- 2644 invalid-argument: assignmentId is required.

**removeAssignmentClassroomPackage** (functions/classroomFunctions.js, pivot line 2744 requireDistrictFeature)
- 2747 invalid-argument: assignmentId is required.

**retryClassroomGradeSync** (functions/classroomFunctions.js, pivot line 3010 requireDistrictFeature)
- 3013 invalid-argument: publicationId, studentId and assignmentId are required.
- 3022 not-found: Classroom publication not found.
- 3034 permission-denied: That Classroom publication belongs to another teacher.
- 3040 invalid-argument: That Classroom publication does not belong to the requested assignment.
- 3049 not-found: Student grade record not found.

**syncGradeToClassroom** (functions/classroomFunctions.js, pivot line 3381 recordDeferredStudentCheckpoint)
- 3833 ⟨returnError; notReturned.refused += 1; } } }⟩

**reconcileClassroomSectionGrades** (functions/classroomSectionEntry.js, pivot line 435 requireDistrictFeature)
- 437 invalid-argument: assignmentId is required.
- 441 not-found: Assignment not found.
- 456 failed-precondition: This assignment has no published section grade columns owned by this teacher.

**syncSectionGradeToClassroom** (functions/classroomSectionEntry.js, pivot line 887 writeGradeSyncAudit)
- 1233 ⟨error; notReturned.refused += 1; } } }⟩

**recordDisciplineIncident** (functions/disciplineFunctions.js, pivot line 117 requireDistrictFeature)
- 122 invalid-argument: studentId is required.
- 125 invalid-argument: A tap id is required.
- 130 invalid-argument: Only a tardy is recorded from TEAMS.
- 134 permission-denied: That student is not on this class's roster.

**voidDisciplineIncident** (functions/disciplineFunctions.js, pivot line 168 requireDistrictFeature)
- 181 invalid-argument: Only a tardy recorded from TEAMS is undone from TEAMS.
- 184 failed-precondition: This violation is being sent to the district form right now. Try again in a minute.

**listDisciplineIncidents** (functions/disciplineFunctions.js, pivot line 215 requireDistrictFeature)
- 220 invalid-argument: Choose a date range.
- 223 invalid-argument: Choose a range of 120 days or fewer.
- 230 permission-denied: A teacher account is required.

**recordPrincipalReportSent** (functions/disciplineFunctions.js, pivot line 353 requireDistrictFeature)
- 358 invalid-argument: The report lists no students.

**saveDisciplineSettings** (functions/disciplineFunctions.js, pivot line 373 requireDistrictFeature)
- 377 invalid-argument: Enter the principal's email address.

**submitDisciplineFormsNow** (functions/disciplineFunctions.js, pivot line 392 requireDistrictFeature)
- 397 invalid-argument: Choose a date.

**resolveDisciplineFormState** (functions/disciplineFunctions.js, pivot line 414 requireDistrictFeature)
- 417 invalid-argument: Choose resubmit or mark as submitted.
- 419 invalid-argument: Choose the violations.

**queueFamilyMessages** (functions/disciplineFunctions.js, pivot line 482 requireDistrictFeature)
- 486 permission-denied: Only the class's teacher of record can send its family messages: they go out from that teacher's SchoolStatus.
- 489 invalid-argument: Choose a date.

**resolveFamilyMessage** (functions/disciplineFunctions.js, pivot line 513 requireDistrictFeature)
- 516 invalid-argument: Choose cancel, requeue or markSent.
- 518 permission-denied: A teacher account is required.

**familyMessageOutbox** (functions/disciplineFunctions.js, pivot line 541 requireDistrictFeature)
- 544 permission-denied: A teacher account is required.
- 552 invalid-argument: The extension must name itself (runnerId).
- 556 invalid-argument: attemptId is required.
- 578 invalid-argument: Choose status, claim, start, report or release.

**authorHonorsAssignmentWithGemini** (functions/entry.js, pivot line 208 requireDistrictFeature)
- 212 invalid-argument: ⟨new HttpsError('invalid-argument', 'Finish the Honors-depth ⟩
- 214 invalid-argument: ⟨new HttpsError('invalid-argument', 'This Gemini endpoint acc⟩
- 233 resource-exhausted: This teacher account reached MathMaster's daily AI assignment-build limit. Use the copy/paste AI workflow or t
- 237 resource-exhausted: This teacher account reached MathMaster's daily AI assignment-build limit. Use the copy/paste AI workflow or t
- 334 ⟨translated; } }));  // --- Answer keys in shadow (D10 Phase ⟩

**advanceSectionRecovery** (functions/gradingFunctions.js, pivot line 1294 districtStampFor)
- 1307 not-found: That assignment is no longer available.
- 1308 failed-precondition: Your class record is not ready yet.
- 1314 failed-precondition: Secure assessments use their own retest process.
- 1317 permission-denied: This assignment is not assigned to your class.
- 1401 failed-precondition: RecoveryTransitionError
- 1403 failed-precondition: Section recovery action failed
- 1406 internal: Recovery could not be updated. Your work is still saved; try again.

**resolveHeldSectionRecovery** (functions/gradingFunctions.js, pivot line 1464 districtStampFor)
- 1475 not-found: The student or assignment was not found.
- 1483 permission-denied: Only this student's teacher of record may resolve this Recovery.
- 1487 permission-denied: This assignment is not assigned to the student's current class.
- 1495 failed-precondition: This Recovery is not waiting for a teacher.
- 1498 failed-precondition: A replacement question is already waiting for this student, or there is nothing left to replace.
- 1541 failed-precondition: This student's final submission date has passed, so they could not answer a replacement question. Extend their
- 1559 failed-precondition: MathMaster cannot make a replacement for this question until the question itself is fixed. Fix it in the assig
- 1622 failed-precondition: RecoveryTransitionError
- 1624 failed-precondition: Held Recovery resolution failed
- 1627 internal: The Recovery could not be updated. Nothing was changed; try again.

**overrideStudentResponseGrade** (functions/gradingFunctions.js, pivot line 1944 districtStampFor)
- 1955 not-found: The student or assignment was not found.
- 1966 permission-denied: Only this student's teacher of record may change this grade.
- 1974 failed-precondition: Secure Test Cycle results use the dedicated assessment correction workflow.
- 1983 permission-denied: This assignment is not assigned to the student's current class.
- 1991 not-found: The question was not found.
- 1996 failed-precondition: There is no submitted attempt to correct.
- 2044 ⟨new Error(replay.reason); // It raises the score the student⟩
- 2053 ⟨new Error(corrected.reason); score = corrected.score; } corr⟩
- 2071 invalid-argument: ⟨new HttpsError("invalid-argument", error.message); }  if (co⟩

**overrideStudentAssignmentGrade** (functions/gradingFunctions.js, pivot line 2237 districtStampFor)
- 2243 not-found: The student or assignment was not found.
- 2248 permission-denied: Only this student's teacher of record may change this assignment grade.
- 2252 permission-denied: This assignment is not assigned to the student's current class.
- 2272 invalid-argument: Choose a section that contains graded questions.
- 2275 already-exists: This section already has an integrity consequence.
- 2281 failed-precondition: No section integrity consequence is active.

**applyStudentAttendanceExtension** (functions/gradingFunctions.js, pivot line 2438 districtStampFor)
- 2458 ./shared/sectionDeadline.mjs
- 2472 ⟨new HttpsError(validity.reason, validity.message);  const la⟩

**persistGradeTransferSnapshot** (functions/gradingFunctions.js, pivot line 3897 districtStampFor)
- 3908 already-exists: Transfer id already belongs to a different immutable snapshot.

**setTeamsSyncSections** (functions/gradingFunctions.js, pivot line 3979 teamsSyncServer)
- 3995 failed-precondition: Publish fewer lesson sections before linking another TEAMS section.

**setTeamsSyncSelection** (functions/gradingFunctions.js, pivot line 4318 teamsSyncServer)
- 4332 failed-precondition: Link this class to its TEAMS section first.
- 4345 failed-precondition: Link this class to its TEAMS section first.

**setTeamsSyncRoute** (functions/gradingFunctions.js, pivot line 4422 teamsSyncServer)
- 4429 failed-precondition: Link this class to its TEAMS section first.

**setTeamsSyncCategory** (functions/gradingFunctions.js, pivot line 4455 teamsSyncServer)
- 4462 failed-precondition: Link this class to its TEAMS section first.

**setTeamsSyncPracticePass** (functions/gradingFunctions.js, pivot line 4487 teamsSyncServer)
- 4493 invalid-argument: teamsSyncClasses
- 4494 teamsSyncClasses

**teamsSyncStep** (functions/gradingFunctions.js, pivot line 4514 teamsSyncServer)
- 4558 resource-exhausted: Too many lesson sections changed in one step. Publish fewer at once.

**requestMyTeamsSend** (functions/gradingFunctions.js, pivot line 4688 myTeamsGradesContext)
- 4690 failed-precondition: TEAMS send requested by a student

**getStudentTeamsGrades** (functions/gradingFunctions.js, pivot line 4729 requireDistrictFeature)
- 4740 permission-denied: That student is not in this class.

**familyOutreach** (functions/gradingFunctions.js, pivot line 4781 openOutreach)
- 4796 invalid-argument: Choose open, messages, saveSettings, draft, sendTexts or logEmail.
- 4805 invalid-argument: Choose a class.
- 4810 permission-denied: Only the class's teacher of record can message its families.

**postTeamsReportCards** (functions/gradingFunctions.js, pivot line 4863 requireDistrictFeature)
- 4871 invalid-argument: Send one to three TEAMS sections' report cards.
- 4874 failed-precondition: TEAMS section ${sectionRef} is not linked to this class.
- 4879 invalid-argument: The report card for ${sectionRef} is too large.
- 4883 invalid-argument: The report card for ${sectionRef} is too large.

**setTeamsLongGameNotices** (functions/gradingFunctions.js, pivot line 4903 requireDistrictFeature)
- 4906 invalid-argument: Say on (true) or off (false).

**setTeamsSyncMatches** (functions/gradingFunctions.js, pivot line 4973 teamsSyncServer)
- 4979 failed-precondition: Link this class to its TEAMS section first.

**createLiveChallenge** (functions/liveChallengeFunctions.js, pivot line 973 recoverTeacherActiveChallenge)
- 975 failed-precondition: Finish or cancel your current Live Challenge before creating another one.
- 987 failed-precondition: No students assigned to you were found in ${className \|\| classPeriod}.
- 1000 permission-denied: A student on this roster has a Live Challenge invitation of another district.
- 1013 failed-precondition: ⟨new HttpsError("failed-precondition", timingShortfall); if (⟩
- 1015 failed-precondition: The secure ${courseId === 
- 1191 failed-precondition: Finish or cancel your current Live Challenge before creating another one.
- 1254 ⟨error; }  return { roomId: roomRef.id,⟩

**gradeChallengeDryRunResponse** (functions/liveChallengeFunctions.js, pivot line 1433 requireOwnedDryRun)
- 1436 invalid-argument: That round is not part of this dry run.
- 1442 failed-precondition: That question is no longer in the secure bank.
- 1444 failed-precondition: That question could not be regenerated.
- 1446 failed-precondition: That question can no longer be securely graded.
- 1448 failed-precondition: The response could not be graded.

**joinLiveChallenge** (functions/liveChallengeFunctions.js, pivot line 2780 districtStampFor)
- 2786 permission-denied: This Live Challenge was not assigned to you.
- 2787 not-found: That Live Challenge is no longer available.
- 2790 failed-precondition: That Live Challenge is no longer accepting players.
- 2793 failed-precondition: Your Live Challenge player record is incomplete.

**startLiveChallenge** (functions/liveChallengeFunctions.js, pivot line 3051 districtStampFor)
- 3059 not-found: That Live Challenge no longer exists.
- 3060 not-found: The private challenge state is missing.
- 3066 ⟨lifecycleHttpsError(plan); return { opened: applyLiveChallen⟩

**advanceLiveChallenge** (functions/liveChallengeFunctions.js, pivot line 3383 districtStampFor)
- 3391 not-found: That Live Challenge no longer exists.
- 3411 not-found: The private challenge state is missing.
- 3490 liveChallenge.finalization.effects.failed

**submitLiveChallengeResponse** (functions/liveChallengeFunctions.js, pivot line 4106 districtStampFor)
- 4111 not-found: That Live Challenge ended before the response could be saved.
- 4120 failed-precondition: ⟨new HttpsError("failed-precondition", latestPlan.message); c⟩
- 4131 failed-precondition: Join the Live Challenge before answering.
- 4132 failed-precondition: Join the Live Challenge before answering.
- 4134 already-exists: You already answered this round.
- 4136 failed-precondition: Your Live Challenge player record is incomplete.

**submitGraphFeatureRushAttempts** (functions/liveChallengeFunctions.js, pivot line 4529 districtStampFor)
- 4536 not-found: That Live Challenge ended before your taps could be saved.
- 4542 failed-precondition: ⟨new HttpsError("failed-precondition", plan.message, { lifecy⟩
- 4546 failed-precondition: Join the Live Challenge before playing.
- 4547 failed-precondition: Join the Live Challenge before playing.

**submitLineGraphAttempts** (functions/liveChallengeFunctions.js, pivot line 4845 districtStampFor)
- 4852 not-found: That Live Challenge ended before your answers could be saved.
- 4858 failed-precondition: Join the Live Challenge before playing.
- 4861 failed-precondition: Join the Live Challenge before playing.
- 4862 failed-precondition: Join the Live Challenge before playing.

**initializeStarterPathQuestionBank** (functions/mathPathFunctions.js, pivot line 622 processPathSeedImport)
- 632 failed-precondition: The starter package must contain release metadata for ACT, Digital SAT, and TSIA2 before installation.
- 655 failed-precondition: The starter Path bank failed its write-time validation; tracked assessment issuance remains held.

**refreshBuiltInCoursePathBank** (functions/mathPathFunctions.js, pivot line 698 processPathSeedImport)
- 704 failed-precondition: The built-in course Path bank failed its write-time validation.

**refreshReleasedAsvabPathBank** (functions/mathPathFunctions.js, pivot line 739 processPathSeedImport)
- 750 failed-precondition: Another assessment-bank update is already in progress. Finish or recover that operation before refreshing ASVA
- 757 failed-precondition: The held ASVAB refresh targets a different release. Redeploy the matching release before retrying.
- 778 failed-precondition: The ASVAB Path bank failed its write-time validation; assessment issuance remains held.

**refreshReleasedCcmrPathBanks** (functions/mathPathFunctions.js, pivot line 846 processPathSeedImport)
- 857 failed-precondition: Another assessment-bank update is already in progress. Finish or recover that operation before starting the co
- 870 failed-precondition: The held CCMR refresh targets a different pending content release. Redeploy the matching release package or re
- 893 failed-precondition: The coordinated CCMR bank failed its write-time validation; assessment issuance remains held.

**runWeeklyPathClassroomSyncNow** (functions/mathPathFunctions.js, pivot line 1855 requireDistrictFeature)
- 1859 invalid-argument: weekKey must be YYYY-MM-DD.
- 1866 failed-precondition: Weekly Path grades are published only for the week that has just closed. Preview any week; publish this one on

**setStudentPathIntervention** (functions/mathPathFunctions.js, pivot line 1991 districtStampFor)
- 2007 invalid-argument: Choose a valid TEKS before recommending Path practice.
- 2012 invalid-argument: That TEKS is not a loaded MathMaster Path skill.
- 2017 failed-precondition: Live Path recommendations must stay on the student's current course TEKS. Use Weekly Path/Path controls for a 
- 2025 failed-precondition: MathMaster does not have enough published secure Path content for ${displayCode} yet.

**startMyMathPathSession** (functions/mathPathFunctions.js, pivot line 2090 loadCcmrProgress)
- 2110 invalid-argument: weekKey and weeklySlotKey are both required for an assigned weekly session.
- 2125 ⟨new HttpsError(authorization.code, authorization.message, { ⟩
- 2142 failed-precondition: ⟨new HttpsError("failed-precondition", weeklyKind.message, { ⟩
- 2258 failed-precondition: no-path-coverage
- 2298 failed-precondition: ${assessmentFramework} practice for ${mathPath.displayAlignmentKey(targetAlignmentKey)} is not published yet.
- 2363 failed-precondition: Finish the active session for this TEKS before starting a different check.
- 2366 failed-precondition: Finish the active session before changing assessment format.
- 2369 failed-precondition: Finish the active session before changing between regular practice and Challenge.
- 2373 aborted: The assessment content release changed while this session was being resumed.
- 2375 aborted: The assessment content release changed while this session was being resumed.
- 2386 ⟨assessmentReleaseUpdateError(assessmentFramework); }  // A N⟩
- 2393 failed-precondition: This check is not due yet. It will be back on your Path when it is.

**issueNextQuestion** (functions/mathPathFunctions.js, pivot line 2489 districtStampFor)
- 2507 ⟨assessmentReleaseUpdateError(session.assessmentFramework); }⟩
- 2514 not-found: That My Math Path session is not available.
- 2540 failed-precondition: This My Math Path session is already complete.
- 2549 aborted: This assessment session changed while its content release was being checked. Start it again to continue.
- 2648 failed-precondition: Practice for ${activeDisplayCode} is not published yet, so this session has returned to ${targetDisplayCode}. 
- 2655 failed-precondition: No active secure question family is published for ${session.target.alignmentKey}.${skipped}
- 2842 failed-precondition: Published practice for ${activeDisplayCode} needs repair before another question can be prepared. Your complet
- 2924 failed-precondition: This session changed before the question could be issued.

**submitPathResponse** (functions/mathPathFunctions.js, pivot line 3001 districtStampFor)
- 3016 not-found: That My Math Path session is not available.
- 3018 failed-precondition: There is no open question to submit.
- 3020 failed-precondition: That question is no longer the active question.
- 3030 failed-precondition: This question cannot be graded on the server, so it cannot be scored.
- 3032 invalid-argument: That response was not in the shape this question expects.

**submitModelingLab** (functions/mathPathFunctions.js, pivot line 3442 districtStampFor)
- 3460 not-found: That modeling lab is not available.
- 3463 failed-precondition: The modeling lab is not attached to this assignment.
- 3466 permission-denied: This modeling lab is not assigned to your MathMaster class.
- 3471 failed-precondition: This modeling lab is closed.
- 3474 resource-exhausted: This modeling lab allows ${MODELING_LAB_MAX_ATTEMPTS} attempts.
- 3489 invalid-argument: Modeling lab submission could not be evaluated: ${error.message}

**hydrateAssignmentCcmr** (functions/mathPathFunctions.js, pivot line 3660 districtStampFor)
- 3686 internal: MathMaster could not prepare audited CCMR Practice for this assignment.

**saveTeamsNoticeDefault** (functions/parentNoticeFunctions.js, pivot line 96 requireDistrictFeature)
- 98 permission-denied: A teacher account is required.

**listTeamsNotices** (functions/parentNoticeFunctions.js, pivot line 144 requireDistrictFeature)
- 146 permission-denied: A teacher account is required.

**resolveTeamsNotice** (functions/parentNoticeFunctions.js, pivot line 154 requireDistrictFeature)
- 156 invalid-argument: Choose cancel, requeue or markSent.
- 158 permission-denied: A teacher account is required.

**teamsNoticeOutbox** (functions/parentNoticeFunctions.js, pivot line 185 requireDistrictFeature)
- 188 permission-denied: A teacher account is required.
- 193 invalid-argument: The extension must name itself (runnerId).
- 197 invalid-argument: attemptId is required.
- 227 invalid-argument: Choose status, claim, start, report or release.

**setStudentDataCaptureSwitch** (functions/platformFunctions.js, pivot line 90 districtStampFor)
- 111 ⟨new HttpsError(error.code, error.message); } throw error; } ⟩
- 113 student_data_capture_switch_changed

**awardClassPoints** (functions/rewardsFunctions.js, pivot line 90 districtStampFor)
- 109 ⟨new HttpsError(decision.reason, decision.message);  // Idemp⟩
- 119 failed-precondition: This requestId was already used for a different Class Points award.
- 161 ⟨translateClassPointsError(error); } nextAccount = { ...nextA⟩

**reverseClassPointAward** (functions/rewardsFunctions.js, pivot line 237 districtStampFor)
- 241 not-found: That Class Points award was not found.
- 265 ⟨new HttpsError(decision.reason, decision.message);  // A rev⟩
- 272 failed-precondition: Only a teacher award can be reversed.
- 285 failed-precondition: This award has already been reversed.
- 289 failed-precondition: There is no Class Points account to reverse against.
- 310 ⟨translateClassPointsError(error); } nextAccount = { ...nextA⟩

**redeemPracticePass** (functions/rewardsFunctions.js, pivot line 406 redeemPracticePass)
- 408 ⟨translateRewardActionError(error); } }));  /**⟩

**checkPracticePassUse** (functions/rewardsFunctions.js, pivot line 425 redeemPracticePass)
- 427 ⟨translateRewardActionError(error); } }));  // --------------⟩

**awardRewardGrant** (functions/rewardsFunctions.js, pivot line 473 awardRewardGrant)
- 484 ⟨translateRewardActionError(error); } }));  /** A teacher tak⟩

**revokeRewardGrant** (functions/rewardsFunctions.js, pivot line 493 revokeRewardGrant)
- 499 ⟨translateRewardActionError(error); } }));  /** A teacher und⟩

**undoPracticePassRedemption** (functions/rewardsFunctions.js, pivot line 508 undoPracticePassRedemption)
- 514 ⟨translateRewardActionError(error); } }));  // --------------⟩

**undoLatePassUse** (functions/rewardsFunctions.js, pivot line 602 undoLatePassUse)
- 608 ⟨translateLatePassError(error); } }));  /**⟩

**allowLatePassAfterSolutions** (functions/rewardsFunctions.js, pivot line 624 allowLatePassAfterSolutions)
- 631 ⟨translateLatePassError(error); } }));  /**⟩

**setLatePassClassPolicy** (functions/rewardsFunctions.js, pivot line 645 setLatePassClassPolicy)
- 656 ⟨translateLatePassError(error); } }));  /** The gradebook's c⟩

**getStudentRewards** (functions/rewardsFunctions.js, pivot line 694 loadStudentRewardsForTeacher)
- 700 ⟨translateRewardActionError(error); } }));⟩

**startSecureExamSession** (functions/testCycleFunctions.js, pivot line 272 districtStampFor)
- 278 failed-precondition: This exam cannot be started.

**issueSecureExamQuestion** (functions/testCycleFunctions.js, pivot line 715 districtStampFor)
- 739 aborted: The test changed while this question was opening. Try again.

**submitSecureExamResponse** (functions/testCycleFunctions.js, pivot line 950 districtStampFor)
- 958 not-found: That secure exam session is not available.
- 976 invalid-argument: This answer is not complete yet. Finish your work in the tool, then record it.

**recordSecureExamIntegrityEvent** (functions/testCycleFunctions.js, pivot line 1037 districtStampFor)
- 1042 failed-precondition: This exam is already submitted.

**finalizeSecureExam** (functions/testCycleFunctions.js, pivot line 1097 districtStampFor)
- 1120 failed-precondition: Start the exam before submitting it.
- 1121 failed-precondition: The server-side exam deadline has not been reached.
- 1122 failed-precondition: A locked exam must be resolved by the proctor.

**proctorExamAction** (functions/testCycleFunctions.js, pivot line 1453 districtStampFor)
- 1456 not-found: Exam session not found.
- 1460 failed-precondition: This submitted exam cannot be changed except to release feedback.
- 1473 failed-precondition: Only a locked exam can be unlocked. A student starts their own exam.
- 1476 failed-precondition: Only an exam in progress can be paused.
- 1479 failed-precondition: This exam is untimed; there is no time limit to extend.

**submitTestCycleCorrectionResponse** (functions/testCycleFunctions.js, pivot line 3029 districtStampFor)
- 3038 failed-precondition: That correction question is no longer active.

**releaseTestCycleResults** (functions/testCycleFunctions.js, pivot line 4472 districtStampFor)
- 4480 not-found: Exam session not found.

**updateTestCycleAvailability** (functions/testCycleFunctions.js, pivot line 5177 mutateTestCycleRecord)
- 5219 invalid-argument: Choose the Test day.
- 5220 invalid-argument: That day has already passed.
- 5223 failed-precondition: This class has no period, so the bell schedule cannot say when it meets. Set the class's period, or reopen the
- 5230 failed-precondition: ${classPeriod} does not meet on ${sched.formatSchoolDate(dateKey, timeZone)} according to the bell schedule.${
- 5241 failed-precondition: ${classPeriod} already met today (${sched.formatSchoolRange(day.opensAt, day.closesAt, timeZone)}), so that cl
- 5254 invalid-argument: Choose the first Test day.
- 5255 invalid-argument: That day has already passed.
- 5307 failed-precondition: No class was moved. ${notes.join(
- 5328 failed-precondition: Only a Test day the bell schedule no longer gives times for can be counted from its sitting.
- 5334 failed-precondition: Nobody started the Test in this class period on ${sched.formatSchoolDate(window.dateKey, timeZone)}, so there 
- 5337 failed-precondition: That class period has not ended yet.
- 5346 invalid-argument: The new closing time has already passed.
- 5373 invalid-argument: The closing time has already passed.
- 5382 invalid-argument: Choose a supported Test window change.
- 5388 not-found: That assignment was not found.

**adjustTestCycleGrade** (functions/testCycleFunctions.js, pivot line 5427 mutateTestCycleRecord)
- 5442 invalid-argument: Choose where the grade comes from: the Review score, the actual Retest score, or a grade you enter.
- 5448 failed-precondition: This assessment has no Review questions to take a score from.
- 5453 failed-precondition: This student has no released Retest score yet. Release the Retest first.
- 5459 invalid-argument: Enter a grade from 0 to 100.
- 5461 invalid-argument: Add a short note saying why you are setting this grade.

**setTestCycleReducedItems** (functions/testCycleFunctions.js, pivot line 5530 mutateTestCycleRecord)
- 5557 failed-precondition: ⟨new HttpsError("failed-precondition", lock.reason, { reason:⟩
- 5578 failed-precondition: This student's Test could not be planned from the approved question families. Check the secure preflight, then

**runTestCycleBulkAction** (functions/testCycleFunctions.js, pivot line 5789 districtStampFor)
- 5796 aborted: That operation changed while it was starting. Try again.
- 5812 failed-precondition: That operation id was already used for a different action. Start a new one.
- 5830 failed-precondition: This Test Cycle cannot be assigned securely: ${preflight.errors[0]}

**getTestItemAnalysis** (functions/testCycleFunctions.js, pivot line 5901 requireDistrictFeature)
- 5903 permission-denied: A verified teacher email is required.
- 5904 permission-denied: Item analysis is for the teacher of record of the classes that took the Test.
- 5907 invalid-argument: Choose the test or the retest.
- 5909 invalid-argument: A valid classId is required.
- 5914 not-found: That assignment was not found.
- 5926 permission-denied: Only the teacher of record for that class can see its item analysis.
- 5929 permission-denied: Only the teacher of record for a class that took this Test can see its item analysis.
