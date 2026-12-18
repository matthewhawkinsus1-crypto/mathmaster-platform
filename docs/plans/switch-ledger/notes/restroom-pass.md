# Restroom pass lane: why each box

Branch `claude/lane-restroom-pass`. Design: `docs/plans/2026-12-16-restroom-pass-district-design.md`, approved by the owner on 2026-12-17 ("Approve restroom design"). Switch: `restroomPass` (`functions/shared/districtFeatures.mjs`), off for every district, the current one included. On is not enough: the pass also needs `DISTRICT_TENANCY.stampNewWrites` and `claimRequired` on (`restroomPassAvailable`), and both are off.

## Step 1: the switch, the setting, the offer, the pure rules and the neutral record

### Box b: loaded by nothing, behind the switch

- **`functions/shared/restroomPass.mjs`** holds the pass's pure rules:
  - availability, and whether a class has it;
  - the timer, the words and the tiers;
  - retention, and the district counts.

  **`functions/shared/hallPassRecord.mjs`** is the neutral pass record.

  Nothing loads either, outside the tests. No function, trigger, job or screen imports them, and no browser file does: `tests/platform/restroomPassStep1.test.mjs`, "step 1 adds no screen, no function and nothing to a first load", which reads every `import`/`export … from` under `src/` and `functions/`.

### Box c: no behaviour change for today's district

- **The switch.** `districtFeatures.mjs` gains `restroomPass`, off for every district (`restroomPassStep1.test.mjs`, "the switch ships off for every district").
  - It shares a hunk with the pilot report's switch, whose box (c) and reason are kept: "the pilotReport switch, off for every district".
  - `districtFeatureGate.mjs` gains its empty list of functions (`districtFeatureGate.test.mjs`).
- **The setting.**
  - `districtProfile.mjs` gains `settings.restroomPass`, default `null`, and checks it with `restroomPassSettingsProblems` from `restroomPassSettings.mjs`. That module imports nothing, so the profile gains no timer, calendar or words.
  - No district stores the setting, the current one included, and `null` has no problems ("the district's setting: null stores none", "the district profile checks the setting").
  - A setting with the switch off is refused, as the conduct form is without the tracker. No stored profile has either.
- **The offer.** `districtRecord.mjs` gains `FEATURE_OFFERS = { restroomPass: 'core' }` and `entitlementProblems`. A core feature needs no entitlement, so every record that is valid today stays valid ("core now, paid by one word"; `districtRecord.test.mjs` and `districtRecords.test.mjs` unchanged and passing).
- **The browser.** `districtLaterScreens.js` gains `SERVER_ASKED_SWITCHES`. It is a list for the tests, and no screen imports it: the switch is in no browser copy, because the pass's screens will ask the server (design 6.4 and 11, the audit's F7).
  - It shares a hunk with the pilot report's copy, whose box (c) is kept.
  - `CURRENT_DISTRICT_SWITCHES`, in the teacher's first load, is unchanged.

### Tests changed, and why each still holds its behaviour

- **`districtRecord.test.mjs`** pinned the newest feature as `pilotReport`; the newest is now `restroomPass`. The behaviour it holds, "a record written before the newest feature existed stays valid and reads it as off", is now checked for both.
- **`districtLaterScreens.test.mjs`, `districtProfile.test.mjs` and `newTeacherViewDistrict.test.mjs`** held that every switch is in one of two browser copies, and that one left out of the first-load copy is asked by a later screen. A third, explicit category, `SERVER_ASKED_SWITCHES`, is added. Every switch is in exactly one of the three. A switch in it must be in neither copy and must never be asked of a copy. It is refused by the new view's `districtSwitchOn`, as a later-only switch is.
- **Mutation-checked.** Putting `restroomPass` into the later copy as well turns two tests red.
- **`functions/shared/classSchedule.mjs` gains `periodWindow`.** It is `resolvePeriodWindow`, asked by the period's name (`period`) rather than `classPeriod`. The restroom pass's timer is about a class period, not a student's single class. It calls this, so no new file names the single-class field: `singleClassGuard.test.mjs`, "no file outside the list names assignedTeacherEmail or classPeriod", caught the first version. Nothing else calls it, and the window it gives is resolvePeriodWindow's, exactly (`restroomPassStep1.test.mjs`, the timer tests).

## Step 2: the records, functions 1 to 10, the rules and the operator script

### Box b: behind the switch, or code nothing reaches

- **`functions/restroomPassFunctions.js` and `functions/lib/restroomPassStore.js`** (whole new files), loaded by `functions/index.js`.
  - Seven callables are listed under `restroomPass` in `districtFeatureGate.mjs` and refuse before the database while it is off, for every district (`districtFeatureGate.test.mjs`).
  - Everything that starts something also refuses unless `stampNewWrites` and `claimRequired` are on (`restroomPassAvailable`). Both are off, so no pass record can be written anywhere (`restroomPassStep2.test.mjs`, "anything that starts something is refused").
  - The two closing callables (`leaveRestroomPassLine`, `markRestroomPassBack`) and `decideRestroomPass`'s closing actions find no open pass. The nightly job (`tidyRestroomPasses`) finds no record and writes nothing ("the nightly job writes nothing where there is no pass record").
- **`functions/index.js`:** the pass's module is loaded on the line after the pilot report's, so the two lines are one hunk. Its box (b) keeps the pilot report's reason: "three callables behind the pilotReport switch, off for every district".
- **`districtFeatureGate.mjs`:** the switch's list of seven.

### Box c: no behaviour change for today's district

- **`districtFeatureGate.mjs`:** three functions named as not behind the switch, each with why. It is a table the tests read.
- **`functions/lib/admin.js`:** `permanentlyDeleteStudent` also deletes a student's pass records, ticket, weekly count and mark by `studentId` (design 8.3). None exists today, so it deletes nothing more. The deletion suite seeds one of each (`tests/integration/studentDeletion`, `studentDeletionCoverage.test.mjs`).
- **`functions/accountsFunctions.js`, `combineStudentAccounts`** (three hunks, design 8.3):
  - it reads the retired account's open passes and marks;
  - an open pass blocks the merge;
  - marks are copied to the kept account.
  
  With neither, the plan, its key and every write are exactly as before (`withRestroomPass`). The merge's four earlier emulator cases are unchanged and pass. Two new ones prove the copy and the refusal.

### Box a: owner-approved visible change

- **`studentAccountMerge.mjs`:** the merge's dry run shows one more row under "Stays with the retired account" (restroom pass history). Only the platform administrator sees it.
  - It is the owner's yes to the design on 2026-12-17 (owner-decisions.md, "The restroom pass design is approved by the owner"), which names the change to `combineStudentAccounts`.
  - That entry has no decision number. The lead may give it one.
  - `studentAccountMerge.test.mjs` holds the row.

### Not in the ledger's files, and why each holds

- **Rules** (`firestore.rules`, `firestore.rules.district-draft`): eight blocks in one contiguous section before the final match, the same in both files but for the draft's district checks. They grant nothing while no pass record exists, and they take effect only at a rules deploy.
  - The draft's manifest gains 16 lines and loses none.
  - Both isolation tables gain cells only: no existing cell changed, none removed. With enforcement on, no district B cell is allowed.
  - `tests/rules/restroomPassRules.test.mjs` covers the eight blocks, with two mutations checked.
  - The ticket's main-file rule names the student only. The district is the draft's to check, as for every record (`districtIsolationMatrix.test.mjs`, "the district on the sign-in changes nothing").
- **Indexes** (`firestore.indexes.json`): the design's six, plus two the nightly job's date queries need (status by district and `updatedAt`, shares by district and `grantedAt`). They are created only at a deploy.

### Tests changed, and why each still holds its behaviour

Each one gains a line for a new name; none is loosened.
- `districtFeatureGate.test.mjs`:
  - the two student callables join its student list;
  - `restroomPassState` answers students and teachers, so its wrong role is a sign-in with neither role;
  - it answers "not on" without the database until stamping and the claim check are on. With both stood in, it is driven to the database like every other callable.
- `districtRequestCoverage.test.mjs`: the ten names, and the counts 254 and 15.
- `districtRequest.test.mjs`: the module that reads its job's district.
- `districtStamping.test.mjs`: the store's six collections.
- `sharedSettingsStep3.test.mjs`: the bell schedule read, 38 to 39.
- `callableIsolationCoverage.test.mjs` and its cases: the nine callables, each "not yet driven" with why.
- `studentDeletionCoverage.test.mjs`: boards, class settings, shares, and the outbox (nothing writes it yet).
- `districtReadiness.test.mjs`: line 15 added to the pinned list.
- `restroomPassStep1.test.mjs`: the switch's list is step 2's seven, no longer empty. Its scan of who loads the pass now also sees `import()` and `require()`: no browser file, and in the backend only the entry, the pass's functions and its store.
- `operatorToolDefaults.test.mjs`: the operator script, which refuses and opens nothing without flags.
- `tests/integration/breakRehearsal`: production on 19 December holds no pass record, so the fall leaves the pass's seeds out. "No record carries a district" is unchanged. District B's readiness has eight more line-3 rows (the eight collections, each ready): 114 to 122.
- `docs/plans/2026-12-10-rules-permissions-sorted.md`: regenerated, gaining the pass's allows.

## After audit two's read of step 1 (TAKE WITH CHANGES), and the spine's integration I

This section replaces what step 1's notes say about the browser.

- **The setting's check is out of the browser** (the lead's ruling).
  - `districtProfile.mjs` no longer imports `restroomPassSettings.mjs`. It checks the setting's shape (an object, or `null`) and still refuses it while the switch is off.
  - The full check is the district record's (`districtRecord.mjs`, which no browser file imports), and the store's.
  - Every checked-in profile is held to the full check (`restroomPassStep1.test.mjs`).
  - Hunks (c): the profile's shape check and its default; the record's import and check.
- **`SERVER_ASKED_SWITCHES` left `districtLaterScreens.js`** for `tests/platform/helpers/serverAskedSwitches.mjs`. Only tests read it.
  - The browser file and its ledger record are back byte for byte as before step 1, so that hunk is the pilot report's alone again, with its own reason.
  - The pilot report's entry in `districtFeatures.mjs.json` still shares its hunk with the pass: whichever goes to `main` first rewrites its own entry.
- **What the browser carries now:** the whole build was compared with the spine's (fixed stamp, hashes blanked). One later chunk differs, `districtProfile`, by 383 bytes (11,072 to 11,455): the switch's entry in the feature list, the setting's `null` default, the shape check and the "given while off" refusal. No other chunk differs, and no line of the pass's code is in any chunk.
- **`periodWindow`** moved below `resolvePeriodWindow` (the nit). Box (c), as before.
- **Tests added:**
  - `restroomPassCountsOracle.test.mjs`: the 7.4 oracle over generated worlds, and differencing tests for one student, one lone class, one student's emergencies and one hidden week, across blocks and the year;
  - a class with an invalid policy is off (A8).
  - A24 and A8 now turn red. **A25 cannot:** the usual time's student floor is counted over the timed passes themselves, and ten different students means at least ten passes, so lowering the 10-pass floor to 9 changes no answer on any input (an equivalent mutant). The new test of an untimed pass catches the floors counted over the wrong passes instead.
- **The spine's integration I** (`36e4e2940`) merged with no conflict.

## After audit two's read of step 2

- **The ticket's rule** checks the district in `firestore.rules` too, as design section 10 says (the lead's ruling). It is not in the ledger's files; it takes effect only at a rules deploy. `districtIsolationMatrix.test.mjs` names its two cells as reads that check the district before the general enforcement. They are refused for district B, the same sign-in with another district's claim.
- **`functions/lib/restroomPassStore.js`** (box b, as before):
  - class history names a student with the shared `resolveStudentIdentity`;
  - it exports `strictStampFor` for its test.
- **`functions/accountsFunctions.js`** (box c, as before): the merge's two reads name the district. With no pass record anywhere, the plan and its writes are unchanged.
- **`scripts/lib/districtRecordWriter.mjs` and the script:** they refuse a district of the program's own list. Scripts are not in the ledger's files.

## Audit two's X1

- **A district setting that fails its full check makes the pass unavailable,** held by a test (`restroomPassStep2.test.mjs`): nothing starts and nothing is written.
- **Saving a class's settings checks its policy against the district's setting only once the pass is available.** Before, a failing district setting made that call throw an internal error, where every other call refused plainly.
- `functions/lib/restroomPassStore.js` keeps its box (b).

## Step 3: the student's side (off)

- **A new switch row:** `RESTROOM_PASS_MAY_ASK`, false, written inline in `src/components/student/WorkAtAGlance.jsx`. The teacher's copy comes with step 4.
- **Box b:**
  - the starter in `WorkAtAGlance.jsx`, whose only `import()` is inside `if (RESTROOM_PASS_MAY_ASK)`;
  - the five new browser files: the start, the client, the model, the card and the timer. Nothing loads them while the constant is false.
  - The build drops the branch: no chunk of the pass is emitted. The first-load files are identical to step 2's once hashes are blanked. `WorkAtAGlance`'s own later chunk gains 231 bytes (the starter's empty shell).
- **Box c:** `WorkAtAGlance.jsx` draws its row exactly as before, now in a fragment beside the starter, which draws nothing as shipped.
- **Box b, the store:** `restroomPassState`'s student answer gains the times the words need (when class ends, the no-pass minutes, the next school week's first day), the class and the student's own request id (to follow the ticket and the line live), and the server's time. For an unmarked student it also gains the weekly limit, or the passes usable now. A marked student's answer still has exactly the keys of an unmarked student's in a class with no limit (`restroomPassStep2.test.mjs`).
- **Tests:**
  - `restroomPassStep3.test.mjs`: the closure from all three first loads; the constant and its branch; every state's model; four mutations turn it red.
  - `tests/browser/restroomPassStudent.mjs`: 400 checks at 1366×768 and 390×844. Every state's words end with the in-person line; axe finds nothing; every button is reached by Tab and at least 44px tall; nothing scrolls sideways; the timer is a role="timer" that is never announced; and the journeys.
  - The pictures are in `docs/plans/assets/restroom-pass/step3/`.
- **Item 4, the student's own passes this year (the owner's answer to N10, 2026-12-17), box b:** a "My passes this year" button on the card opens `RestroomPassHistory.jsx`, a sixth browser file and its own chunk, fetched only on the press. It asks `listMyRestroomPasses` (function 5, built in step 2) once. It lists date, period, time out, and pass or emergency, newest first, with no total, no count and no comparison. No new function, no rule and no index: the design's index 3 (`district` + `studentId` + `requestedAt`) was added in step 2. `restroomPassStep3.test.mjs` holds the words and that the list is asked for only on the press; the browser journeys add the list, an empty year and a failed load at both sizes (520 checks).
- **Audit two's read of step 3 (the lead's ruling), box b:** `restroomPassState`'s student answer gains `emergency` (true or false, only with an open pass, from the record's `kind`), so a reload still shows S17. `restroomPassStart.js` fetches the real client lazily unless one is given, which lets a node test pin the hour an "off" answer is kept. The browser journeys gain Escape on the timer and the Emergency pass after a reload (544 checks), and run in CI in their own job (`restroom-pass-student`). Still off as shipped; the build emits no chunk of the pass.

## Step 4: the teacher's side (off)

- **A new switch row:** `RESTROOM_PASS_TEACHER_MAY_ASK`, false, inline in `src/app/teacher/RestroomPassTeacherStarter.jsx`, a small file the connector bridges draw (the bridges keep no state of their own, `appShellSplit.test.mjs`). It is held equal to the student's `RESTROOM_PASS_MAY_ASK` by `restroomPassStep4.test.mjs`, under its own name because the ledger lists each constant once.
- **Box b:**
  - the starter, `RestroomPassTeacherStarter.jsx`, whose only `import()` is inside `if (RESTROOM_PASS_TEACHER_MAY_ASK)`;
  - the new browser files: the strip and its model;
  - the teacher's start and calls added to `restroomPassStart.js` and `restroomPassClient.js`.
  
  Nothing loads them while the constant is false. The bridges are already their own chunk (`lazyScreens.js`), so no first load changes. The build drops the branch: no chunk of the pass is emitted.
- **Box c:** `DistrictConnectorBridges.jsx` now imports and returns the starter, which draws nothing as shipped, where it returned null. It holds no state; the three bridges are unchanged.
- **R-CLOSE, box b:** the teacher's start reads each of the teacher's other classes once (the rules' own list of open passes), keeping an empty result the hour, and the strip follows a class with a student still out only to mark them back. Both sit behind the same constant.
- **Tests:** `restroomPassStep4.test.mjs`; `tests/browser/restroomPassTeacher.mjs` (328 checks); the marks query in `tests/rules/restroomPassRules.test.mjs`.
- **The rules, tightened (the lead's ruling, build step 4):** `restroomPassRequests` read now also needs the sign-in to carry a district equal to the record's, like the ticket rule. Before, the class's teacher's address alone was enough, even signed in to another district or with no district. The teacher's two open-pass queries ask `district ==` the sign-in's own. **It takes effect only when the owner deploys the rules through the release tool**; until then production keeps the old rule, and nothing reads this collection (the pass is off everywhere). `tests/rules/restroomPassRules.test.mjs` pins the seven cases.
- **The other four tightened as well (the lead's ruling):** `restroomPassClassPolicies`, `restroomPassBoards`, `restroomPassStudentStatus` and `restroomPassMarks` reads now need the sign-in's district, equal to the record's. Settings and line records not yet written may still be asked for, by a sign-in with a district. The marks list asks the district; the student's start reads nothing with no district on the sign-in. Every such record is stamped at its first write (pinned). **Effective only when the owner deploys the rules through the release tool.**
- **T4 (the owner's yes of 2026-12-18), box b:** `restroomPassState`'s teacher answer, with the pass on, gains `schoolYear` (`markSchoolYear`, the helper the mark's confirm already used). Off, the answer is exactly today's, and the student's answer is unchanged. The strip's "Still applies?" sits behind `RESTROOM_PASS_TEACHER_MAY_ASK` like the rest of it.
- **T1 to T3 (the owner's word of 2026-12-18, "All four T1 to T4"), box b:** `restroomPassState`'s teacher answer gains `classStates` (the caller's own classes in their own district), `allowed` (the district's pass rules) and `at` (the server's time), when one of the teacher's classes may be turned on. Otherwise, and with the district's pass unavailable, it is exactly today's `{ on: false, classes: [] }`; every district today has the pass unavailable, so no answer changes. The student's answer is unchanged. The class settings form, the quiet strip and the server's clock are in the strip's chunk, behind `RESTROOM_PASS_TEACHER_MAY_ASK`. The form saves through the step 2 function `saveRestroomPassClassPolicy`; no new function, rule or index.
