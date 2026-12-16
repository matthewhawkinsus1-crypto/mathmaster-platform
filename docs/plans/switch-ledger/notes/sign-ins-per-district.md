# Sign-ins under claimRequired, listClasses and Live Challenge per district: why each box

Pull request slice L, cut from the pilot report lane (`claude/lane-report-a-question-design`) and the export lane's notes. Switch: `requestDistrictFromAccount` (with `claimRequired`), off as shipped. The boxes are the spine's, entry for entry (same keys).

## Box b: only with `requestDistrictFromAccount` on

- **KG14, first sign-ins** (the break rehearsal's finding): `functions/lib/districtRequest.js`, `districtGuard.js`, `districtSignIn.js`, `districtStamp.js`, `functions/accountsFunctions.js`, `functions/classroomFunctions.js` and `functions/shared/districtTenancy.mjs`. A teacher's or a Google student's first sign-in (no district, no role yet) waits for its district, settled from its own staff record or roster row before anything is stamped. Off, nothing waits and nothing more is read. Pinned by `tests/platform/signInUnderClaimRequired.test.mjs`.
- **SI1:** `districtStampFor` takes `{ guessCounter }`. Only `recordFailedAttempt` (`functions/lib/auth.js`) passes it, so a first sign-in's wrong code is still counted (unstamped) while it waits. Pinned by `signInUnderClaimRequired.test.mjs` ("SI1").
- **SI2 / SI2b:** in `linkGoogleAccount`, another district's student id is answered exactly as an id not on the roster, and counted as a wrong guess. Off: the same error with the same words, not counted.
- **SI4:** the Google link's alias is written only after the row is proved (class code, no other Google account). A mistyped id leaves no alias.
- **Finding 4a:** `listClasses` lists only the request's district's classes (`functions/lib/districtReads.js`, `loadClasses(db, district)`). Off: every class, as before. Pinned by `tests/platform/listClassesInCallerDistrict.test.mjs`.
- **LC3 to LC5, Live Challenge** (`functions/liveChallengeFunctions.js`, new `functions/lib/districtRead.js`): launching, room control, a dry run and the host's heartbeat refuse a record of another district; the invited roster leaves out another district's rows; another district's invitation is never written over. `inAnotherDistrictFor` refuses nothing while the switch is off. Pinned by `tests/platform/inAnotherDistrict.test.mjs` and `tests/integration/liveChallengeDistricts.test.mjs`.

## Box c and d

- **c:** comments, an import line, and the constant that holds the not-on-the-roster message, which keeps today's words.
- **d:** SI3, no staff record by an email the sign-in has not verified (`accountRecordPathFor` in `districtTenancy.mjs`), and the SI2/SI4 re-cut hunks of `classroomFunctions.js`, which carry the alias move.

## Depends on

- Pull request K (`claude/pr-k-readiness-wiring`): its `districtTenancy.mjs` hunk (`requestIsRunning`, `requestAwaitsDistrict`) and its `districtRequest.js` hunks are under these. This slice is cut on main merged with K.
