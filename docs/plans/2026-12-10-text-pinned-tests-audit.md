# Tests that find backend code by its text: an audit

**Date:** 2026-12-10, at the spine's `491931bb0`, with main at `f1d410d13` and the export lane (`claude/lane-district-export-purge`) at `8a8135ec5` (wrapping commits) and `38c13722f` (its head when the table was finished). **Updated 2026-12-11:** the export lane's `0e5034168` (its strip of the wrapper) measured, a column added, and the standing check (`scripts/check-text-pinned-tests.mjs`) added; this branch at the spine's `7192f48ed`.
**For:** the lead, and the lane that changes these tests. This lane changed no test and nothing under `functions/` or `src/`.
**Tool:** `scripts/audit-text-pinned-tests.mjs` (with `scripts/lib/textPinnedTests.mjs` and `scripts/lib/textPinnedInstrument.mjs`). It is a tool for people and is not part of any gate.

## The question

The district request wrapper (`functions/lib/districtRequest.js`) changes a function's text from

```js
exports.x = onCall(async (request) => {
  ...
});
```

to

```js
exports.x = onCall(withCallerDistrict("x", async (request) => {
  ...
}));
```

Many tests find a function in the backend's text and check what is inside it. A test that cuts from `exports.x = onCall(` to the next `\n});` now runs on past the end of `x` into the functions after it. A regular expression that expects `onCall(async (request) =>` no longer matches `x`. Such a test can keep passing while it checks the wrong text or nothing. The question is which tests do this, on which branch, and what fixes them for good.

## Method

1. **List.** `node scripts/audit-text-pinned-tests.mjs list` parses every test under `tests/` with the TypeScript parser. It keeps the tests that read a file under `functions/`, either directly or through the helpers in `tests/platform/helpers/` (`functionsBackendSource`, `functionsDeclaration`, `topLevelDeclaration` and the others), and that locate code in that text. It records how each test locates the code:
   - **cut**: `region`, `slice`, `substring` or `indexOf` between markers.
   - **declaration**: `functionsDeclaration` or `topLevelDeclaration`, which find one declaration with the parser.
   - **whole**: a pattern over the whole file.
   - **count**: `split(...).length` or the number of matches.

   Result on the spine: **306 tests**. Of these, 230 cut, 69 use a declaration, 57 count, and all 306 search whole text somewhere. 161 tests read the backend only through a helper, 79 only directly, and 66 both.

2. **Measure.** `measure --tree <dir>` runs each of the 306 tests inside a checkout with an instrument preloaded (`node --import`). The instrument records every string operation the test makes on backend text: `slice`, `substring`, `indexOf`, `includes`, `split`, and every regular expression, including those reached through `match`, `matchAll`, `replace` and `search`. For each place in the test (file:line:column) it records:
   - the length of the piece cut;
   - its first and last line;
   - how many top-level declarations it holds;
   - how many times each search was found.

   Backend text is recognised by content: the string holds a line of 30 or more characters that also appears in that tree's `functions/`. Emails are removed from the record.

3. **Compare.** `compare <base> <other>` flags, place by place:
   - a piece that became empty;
   - a piece, or a searched text, that now holds more top-level declarations (it ran on into a neighbour);
   - a search that was found and now is not, or is found fewer times;
   - a place that examined backend text in one tree and nothing in the other.

4. **Mutate.** For each flagged test that still passes, remove or move the guarded thing in a wrapped function in a scratch copy, run the one test, and restore the file.

### The trees

| Tree | `functions/` from | Tests from | Wrapped functions |
| --- | --- | --- | --- |
| main | `origin/main` `f1d410d13` | the spine | 0 |
| unwrapped | the spine with `1d73f5991` and `a51f047b9` reverted | the spine | 0 |
| spine | `491931bb0` | the spine | 14 (`platformFunctions.js`, `parentNoticeFunctions.js`) |
| wrapped | the spine plus the export lane's wrapping commits `61eff0e18`, `f72b93276`, `89f564468`, `8a8135ec5`, applied to `functions/` only | the spine | 64 |
| export head | `origin/claude/lane-district-export-purge` `38c13722f` | the same branch | 125 |
| export head 2 | `origin/claude/lane-district-export-purge` `0e5034168` (its helper takes the wrapper out) | the same branch | 125 |

The export lane's branch does not contain the spine (its base is `7c869348a`). Comparing it with the spine therefore mixes wrapping with other changes. The **wrapped** tree holds the export lane's wrapping alone on top of the spine, so a difference between spine and wrapped comes only from wrapping. The **export head** tree is the branch as it is, with its own tests, including the export lane's fixes to some of the tests below.

Many spine tests do not load against main's `functions/` (main lacks modules the spine's tests import). Against the main column, the comparison is therefore made with the **unwrapped** tree, which has main's wrapping (none). Every mutation in the main column of the table was also run on main where the test loads there (rolePolicy).

## Results

| Tree | Tests run | Pass | Fail | Tests whose examined text holds a wrapped function |
| --- | --- | --- | --- | --- |
| unwrapped | 306 | 3815 | 2 (districtRequest, districtRequestCoverage: they expect the spine's 14 wrapped functions) | 0 |
| spine | 306 | 3817 | 0 | 181 |
| wrapped | 306 | 3812 | 5 | 194 |

- From unwrapped to spine, **one** test examines different text: rolePolicy.
- From spine to wrapped, **nine** tests examine different text. Four still pass. Five fail and say why.
- On the export lane's head, which wraps 125 functions, **two more** examine different text and still pass: liveChallengeServerSweep and askTeacherLifecycle.
- The other **297** tests examine the same text, in the same amount, with the same number of finds, in all three trees.

Most of them search a whole file or a declaration found by the parser, and wrapping does not change what those see. One control mutation confirms a test that was not flagged. It removes `await requireTeacher(request)` from the wrapped `voidDisciplineIncident`, and `disciplineCallables.test.mjs` fails in both trees.

### The table

States:
- **sound**: the test examines the code it names, and the mutation is caught.
- **weakened**: it examines more than the code it names, and a removal is still caught.
- **blind**: a mutation of the code it names passes.
- **fails**: the test fails without any mutation and names what it expected.

The "wrapped" column uses the spine's tests. The "export head" column uses the export lane's own tests.

| Test file | What it guards | How it finds the code | main / unwrapped | spine | wrapped | export head `38c13722f` | export head `0e5034168` | Proof |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `tests/platform/rolePolicy.test.mjs` (line 147) | Every callable whose first statement is `requireRootAdmin` is listed in `ADMIN_ONLY_OPERATIONS` | A regular expression over `functionsBackendSource()`: `onCall(` then optional options then `async (request) => { await requireRootAdmin` | sound: finds 29 | **blind** for `managePlatformHealthReporting`: finds 28 | **blind** for `managePlatformHealthReporting` and `assignmentAiSelfTest`: finds 27 | sound: the export lane's regex accepts `withCallerDistrict("<name>", `, and its floor is 29 | sound for both names: the scan reads the backend with the wrapper taken out and finds 29. **But the floor went back from 29 to 8**: removing `requireRootAdmin` from `saveClass` passes rolePolicy (blind); the suite still catches it in `districtWrappedAccounts` | Remove the name from `ADMIN_ONLY_OPERATIONS`. `managePlatformHealthReporting`: main and unwrapped fail (caught), spine and wrapped pass (blind), export head fails (caught). `assignmentAiSelfTest`: main, unwrapped and spine fail, wrapped passes, export head fails |
| `tests/platform/rolePolicy.test.mjs` (same test) | The same, for `setFamilyMessagingMode` and `setTeamsNoticeSwitch` | The same regex | **blind** | **blind** | **blind** | **blind** | **blind** (unchanged; neither name is listed) | Not a wrapping effect: in both, `requireRootAdmin` is the third statement, after `requireTeacher` and `requireDistrictFeature`, so the regex never matches. Neither name is in `ADMIN_ONLY_OPERATIONS` on any tree. The server still checks `requireRootAdmin`, so this is a gap in the list, not in access |
| `tests/platform/rewardsWiring.test.mjs` (line 30) | `redeemPracticePass`, `awardRewardGrant`, `revokeRewardGrant` and `undoPracticePassRedemption` each call the store, turn store errors into callable errors (`translateRewardActionError`) and write nothing themselves | `region(functionsBackendSource(), "exports.<name> = onCall(", "\n});")`, then `includes` and patterns over the piece | sound | sound (rewards are not wrapped on the spine) | **blind**: each piece runs on for 15 or 16 top-level declarations | **blind**: the export lane did not change this line | sound: all three caught | Make the callable rethrow the raw error instead of `translateRewardActionError(error)`. `awardRewardGrant`, `revokeRewardGrant`, `undoPracticePassRedemption`: unwrapped fail (caught), wrapped pass (blind), export head pass (blind) |
| `tests/platform/rewardsWiring.test.mjs` (line 36) | `redeemPracticePass` takes the student from the verified token, never from the request | The same cut | sound | sound | **blind** (15 declarations) | sound: the export lane changed the end marker to `"\n}));"` | sound: caught (the marker is back to `"\n});"`, and the text has no wrapper) | Take `studentId` from `request.data`. Unwrapped and spine fail, wrapped passes, export head fails |
| `tests/platform/rewardsWiring.test.mjs` (line 43) | `getStudentRewards` authorizes the teacher before it reads the student | The same cut | sound | sound | weakened (16 declarations) | sound: the end marker was changed | sound: caught | Remove `await rewardTeacher(request)`. Caught in every tree, because the pattern needs `rewardTeacher(request)` before the store call, and no neighbour supplies it |
| `tests/platform/secureExamPauseClock.test.mjs` (line 129) | `manageAssignmentLifecycle` settles the course-test clock holds in both places: exactly 2 calls to `holdCourseTestClocks(db, ref.id)` | `region(functionsBackendSource(), "exports.manageAssignmentLifecycle = onCall(", "\n});")`, then a count of matches | sound | sound (not wrapped on the spine) | **blind** to a call moved out: the piece runs on for 38 top-level declarations | sound: the end marker was changed | sound: removal and move caught | (1) Remove one call: caught in every tree. (2) Move one call out of `manageAssignmentLifecycle` into a new function after it: unwrapped fails (caught), wrapped passes (blind), export head fails (caught) |
| `tests/platform/testCycleClassSittingsWiring.test.mjs` (line 83) | Deleting an assignment deletes its class sittings, in the delete branch of `manageAssignmentLifecycle`, and reports `removedClassSittings` | `region(…, "exports.manageAssignmentLifecycle = onCall(", "\n});\n")`, then `slice` from `const writes = [];` to the end | sound | sound | **blind** to a line moved out (38 declarations) | sound: the end marker was changed | sound: removal and move caught | (1) Remove `removedClassSittings: sittingRefs.length,`: caught in every tree. (2) Move that line into a new function after `manageAssignmentLifecycle`: unwrapped fails, wrapped passes (blind), export head fails |
| `tests/platform/liveChallengeServerSweep.test.mjs` (line 370) | `setStudentClass`, `assignStudentToTeacher` and `createStudentAccount` each invite the student to their class's game | `region(functionsBackendSource(), "exports.<name> = onCall(", "\n});")`, then `includes` of the invite line | sound | sound | sound (`accountsFunctions.js` is not wrapped in this tree) | **blind** for `createStudentAccount`: the piece runs on for 58 top-level declarations, into `assignStudentToTeacher`, which holds the same line | sound: all three removals caught | Remove `await inviteStudentToClassLiveChallengeSafely(db, studentId);` from `createStudentAccount`: spine fails (caught), export head passes (blind). The same removal from the other two is caught on both |
| `tests/platform/askTeacherLifecycle.test.mjs` (line 49) | The retention job `expireAskTeacherQuestions` is private, uses the 365-day cutoff, limits each pass to 400 and deletes | `region(functionsBackendSource(), "exports.expireAskTeacherQuestions = onSchedule({", "\n});\n")`, then patterns | sound | sound | sound (`mathPathFunctions.js` is not wrapped in this tree) | **blind** to `invoker: "private"`: the piece runs on for 104 top-level declarations, and other scheduled jobs in it are private | sound: both caught | Change `invoker: "private"` to `"public"`: spine fails (caught), export head passes (blind). Removing `batch.delete(entry.ref)` is caught on both |
| `tests/platform/sectionRecoveryPlatformFailure.test.mjs` (line 758) | The section passback trigger asks `recoveryPassbackHold` and skips a held Recovery | `region(classroomSectionEntry.js, "const syncSectionGradeToClassroom = onDocumentWritten(", "\n);\n")`, reading the file directly | sound | sound | **fails**: the end marker is not found | passes: the export lane changed the marker to `"\n));\n"`; reads the file directly, so the strip in (a) does not touch it | passes: it now reads the file through `withoutDistrictWiring`, and the marker is back to `"\n);\n"` | No mutation needed: the test fails on its own |
| `tests/platform/latePassStore.test.mjs` (test 17) | `checkLatePassUse`, `useLatePass` and `undoLatePassUse` are wired to the store, take the student from the token, and require a teacher for undo | An exact regular expression for each `exports.<name> = onCall(...)` line, over `rewardsFunctions.js` read directly | sound | sound | **fails**: the exact line changed | passes: the export lane rewrote the three patterns to include `withCallerDistrict("<name>", ` | passes: unchanged, still the exact wrapped line on the file read directly | Fails on its own |
| `tests/platform/classRewardNoAcademicReach.test.mjs` (line 115) | Only the reward screens, the reward store and a listed set of wiring lines mention class rewards | A regular expression line by line over each backend file, against an allow-list of lines | sound | sound | **fails**: the wrapper adds lines that name class reward callables (`withCallerDistrict("…ClassReward…"`) | passes | passes | Fails on its own and lists the new lines |
| `tests/platform/districtRequest.test.mjs` (line 211) | The wrapper is required only by the modules named in the test | Comments stripped by regular expression, then a search for `require("./lib/districtRequest")` in each module | fails (expects the spine's two modules) | sound | **fails**: five more modules require it | passes: its list was extended | passes | Fails on its own: "wrapping more is the lead's order, one module per commit". Its purpose is to fail when a module is wrapped |
| `tests/platform/districtRequestCoverage.test.mjs` | The list of every deployed function, its kind, and whether it is wrapped | Compares a list built from the source with a list in the test | fails (expects 14 wrapped) | sound | **fails**: the list differs | passes: the list was updated | passes: reads the files as written | Fails on its own, by design |

The two rows for `liveChallengeServerSweep` and `askTeacherLifecycle` concern functions only the export head wraps; they were found by measuring the export head (below).

### What the measurement did not flag

- **The 19 tests that read a wrapped module's file directly** (on the 64-function tree), not through the helper. None of them examines different text, except `latePassStore` and `sectionRecoveryPlatformFailure`, which fail.
  - `classroomSectionEntry.js`: algebraStepCreditAndRuntimeFixes, classroomCheckpointScans, classroomPushPacing, classroomReconcileRuns, classroomSectionFunctionWiring, classroomSectionPassbackReads, classroomStudentCutoff, profileChangeClassroomResend, reducedWorkloadServerParity, sectionRecovery, sectionRecoveryPlatformFailure.
  - `entry.js`: assignmentIntegratedAiWiring, pathAdminCodebaseIsolation.
  - `disciplineFunctions.js`: disciplineActionItems, disciplineCallables.
  - `authoringFunctions.js`: gradeSplitSwitch.
  - `rewardsFunctions.js`: latePassReviewFixes, latePassStore, latePassTeacherControls.
- **Whole-file absence scans** (attemptSignalsNeverGrade, extraAttemptsDecision, referenceCards, the kSteps tests): a pattern over a whole file sees the same code with or without the wrapper.
- **`persistenceV3.test.mjs` line 489**: it searches the import block at the top of a module, which holds one more declaration on the spine (the `require` of the wrapper). It finds the same five names. Not a weakening.
- **`districtStamping.test.mjs`**: an earlier, unaggregated run showed a count change at line 241. The final run shows none.

## The export lane's head

`38c13722f`, with its own tests, wraps 125 functions in eight modules: rewards, authoring, classroom section, accounts, platform, discipline, math path and parent notices. All 306 listed tests pass there: 3810 pass, 0 fail (`sharedSettingsDocs` is not on that branch). Compared with the wrapped tree, it flags:
- the two new rows above (`liveChallengeServerSweep`, `askTeacherLifecycle`), both blind, both confirmed by mutation;
- comment-stripping counts that differ by one or two. The branch does not contain the spine, so its comments differ. These patterns strip comments and guard nothing;
- the tests the export lane changed, whose places moved.

The export lane's changes (re-pinning markers to `"\n}));"`, a regex that accepts the wrapper, a floor of 29 in rolePolicy) make five places sound again. They leave three blind: rewardsWiring line 30 (three callables), liveChallengeServerSweep and askTeacherLifecycle.

## The export lane's strip of the wrapper (`0e5034168`)

The export lane took way (a) below. `functionsBackendSource()` and `functionsDeclaration()` now return the backend with the wrapper taken out (`withoutDistrictRequest`, then the stamp), and `functionsDeclarationAsWritten()` returns the text as written for the wrapper's own tests. Its re-pinned `"\n}));"` markers went back to `"\n});"`, and `sectionRecoveryPlatformFailure` reads its file through `withoutDistrictWiring`. Measured the same way, with the same mutations:

- **The text the tests examine is the text as it was before wrapping.** Compared place by place with the unwrapped tree (0 wrapped), the 306 tests show no difference in any piece, any count of declarations, or any find. The only differences are the two wrapper tests (districtRequest, districtRequestCoverage), which now pass, and `sharedSettingsDocs`, which is not on that branch. Compared with the wrapped tree and with `38c13722f`: no new piece that runs on, and no search that found something and now finds nothing.
- **Every handler survives the strip.** For each of the 121 wrapped functions in the files the helper reads, the handler as written (after the stamp is removed) appears unchanged in the stripped text, and no wrapper text is left. `saveClass`, the case that broke this lane's first prototype (an apostrophe in a comment), reads `exports.saveClass = onCall(async (request) => {` followed by its gate. `functionsDeclaration` returns 258 exported functions, none holding wrapper text. The other 4 wrapped functions are in `classroomSectionEntry.js`, which the helper does not read.
- **Every finding of this audit that was a wrapping effect is closed there.** All 18 mutations from the table are caught: the three reward error translations, the redeem identity, the teacher read, the two rolePolicy names, the clock hold and the sittings count (removed and moved), the three live challenge invites, the retention job's `private` and its delete, and the discipline control. All 306 tests pass (3810).
- **Still standing:**
  1. rolePolicy's old gap. `setFamilyMessagingMode` and `setTeamsNoticeSwitch` are not in `ADMIN_ONLY_OPERATIONS` and are not found by the scan, on every tree.
  2. **New on that head: rolePolicy's floor went back from 29 to 8.** On `38c13722f`, removing `requireRootAdmin` from `saveClass` failed rolePolicy (28 found, floor 29). On `0e5034168` rolePolicy passes it (blind). The suite still catches it, in `districtWrappedAccounts.test.mjs` (the callable harness: "the other twenty-eight callables, wrapped, behave exactly as before"). **Recommendation:** keep the floor at 29, as the other ratchets are kept.
  3. `latePassStore` (test 17) still pins the exact wrapped line on the file read directly. It is sound: an exact line fails when it changes. It is one of the 18 tests that read a wrapped module's file without the strip.
- **Does the strip blind anything new?** Not in this measurement: no test examines less, and every mutation above is caught. The two risks named here are closed on that head. The `"\n}));"` re-pins were removed. The apostrophe case is handled: comments are skipped when the handler argument is found. What the strip cannot do is protect a new cut written the old way against a function that is not wrapped and closes differently (options first, a trigger ending `);`). The standing check below catches that.

## Recommendation: the durable fix

The lead asked about two ways:
- **(a)** `functionsBackendSource()` strips the wrapper the way it strips the district stamp, so text-pinned tests see the code as it was.
- **(b)** Each test is re-anchored to behaviour through the callable harness.

A third way is what the export lane has done so far:
- **(c)** Re-pin each test's marker or pattern to the wrapped form.

The audit adds a fourth:
- **(d)** Find a function by its declaration (`functionsDeclaration(name)` or `topLevelDeclaration(source, name)`, which the helper already has: it starts at `exports.<name> =`, `function <name>(` or `const <name>` at the start of a line and ends at the last closing bracket before the next line that starts at column 0, a layout `functionsDomainModules.test.mjs` checks against the parser) instead of cutting between a start text and an end marker.

**Recommendation (2026-12-10): (d) for every cut of a function between markers, (b) for the three kinds of claim listed at the end of this section, and no (a). Stop (c).**

**Since then (2026-12-11):** the lead accepted (d) with (b). The export lane built (a) on its branch (`0e5034168`). Measured above, (a) as built is sound: every finding that came from wrapping is closed, and it blinds nothing measured. With (a) in place, (d) is still what keeps a new cut honest. The standing check below holds every test to it: a new cut that runs past its declaration fails it.

Evidence:

1. **(d) is sound with and without the wrapper, and with and without (a).** In a scratch copy, rewardsWiring's three cuts were changed to `functionsDeclaration(callable)`, `functionsDeclaration('redeemPracticePass')` and `functionsDeclaration('getStudentRewards')`. The results:
   - The test passes unmutated in the unwrapped and wrapped trees (10 pass, 0 fail).
   - All five reward mutations (three error translations, the redeem identity, the teacher read) are caught in the wrapped tree, with the spine's helper and with the prototype of (a).
   - On the export head, `functionsDeclaration` returns exactly the wrapped function for `manageAssignmentLifecycle`, `awardRewardGrant`, `redeemPracticePass`, `createStudentAccount` and the scheduled `expireAskTeacherQuestions`, each ending at its own `}));`.
   - The 69 tests that already find code by declaration examined the same text in all four trees.
2. **(c) misses places, and breaks again on the next change in shape.** On the export head, (c) left three tests blind (above). A marker re-pinned to `"\n}));"` is right only while the function is wrapped. With (a) in place it is wrong again: with the prototype of (a) on the export head, the export lane's re-pinned versions of rewardsWiring line 36, secureExamPauseClock and testCycleClassSittingsWiring went blind (the redeem, moved-hold and moved-count mutations pass), because no `"\n}));"` ends those functions any more.
3. **(a) works, but it is a text rewriter that must be right for every function.** A prototype was built in scratch only. It replaces `withCallerDistrict(<name>, <handler>)` and its two siblings with `<handler>`, takes the last argument (scheduled jobs pass three), and drops the `require` of the wrapper. On the 64-function tree with the spine's tests:
   - rolePolicy finds 29 again;
   - all eight blind mutations are caught;
   - the four flagged tests pass unmutated.

   On the export head, the first version garbled `saveClass`: an apostrophe in a comment inside a handler was read as the start of a string, and rolePolicy found 28. After the fix (skip comments, as `closingOf` does), all 121 wrapped handlers the helper reads came through unchanged, and the blind mutations on the export head were caught. But (a) still:
   - needs the tests about the wrapper to read the text as written (`functionsBackendSourceAsWritten()`): districtRequest, districtRequestCoverage;
   - does not reach the tests that read a module's file directly (19 on the 64-function tree);
   - conflicts with (c), as above.

   (d) needs none of these.
4. **The places to change for (d)** are the cuts in the table: rewardsWiring (3), secureExamPauseClock (1; its `proctorExamAction` cut at line 126 has the same shape), testCycleClassSittingsWiring (1), liveChallengeServerSweep (2: `calibrateLiveChallengeClock` and the loop), askTeacherLifecycle (1), and sectionRecoveryPlatformFailure (1, a `const` declaration in a file read directly; `topLevelDeclaration(source, name)` finds it: 736 lines, the same as the export lane's cut). To find the rest of this shape before they go blind, run `node scripts/audit-text-pinned-tests.mjs list` and look for `region(` with an `exports.` start: 230 tests cut, and not every cut is of a function.
5. **A guard against the shape coming back:** `region()` in `tests/platform/helpers/sourceContract.mjs` could refuse a piece that starts at `exports.<name> =` and runs past that statement's matching bracket. That is a change to a test helper, so it belongs to the lane that owns those tests.

Which tests only (b) makes sound:
1. **rolePolicy's scan of root-admin callables.** It is blind on every tree, main included, to `setFamilyMessagingMode` and `setTeamsNoticeSwitch`, because in both the gate is the third statement. No pattern over text can tell "this callable refuses everyone but the administrator" from the order of statements. Calling every exported callable through the harness, as a signed-in teacher who is not the administrator, and listing those that refuse, would find both. **One-line recommendation for the owner:** add the two names to `ADMIN_ONLY_OPERATIONS` (they already refuse non-administrators on the server). The lane that owns `functions/shared/rolePolicy.mjs` makes the change.
2. **"Authorizes before it reads" claims proven by text order.** Examples: rewardsWiring line 43 (`getStudentRewards`), and disciplineCallables "checks the teacher before anything else". Text order is run order only while the read is not inside a helper. These are sound today, and (d) keeps them sound. A refactor that moves the read into a helper would make the text claim say nothing. A harness that records the order of authorization and reads proves the claim itself.
3. **Tests about the wrapper itself**: districtRequest, districtRequestCoverage. The export lane has started this with `wrappedFunctionsHarness` and `wrappedFunctionsProof`.

For every other row in the table, (d) is enough.

## The standing check

```sh
node scripts/check-text-pinned-tests.mjs                     # this checkout, against scripts/text-pinned-baseline.json
node scripts/check-text-pinned-tests.mjs --tree <checkout>   # another checkout (its own tests and functions/), same baseline
node scripts/check-text-pinned-tests.mjs --write-baseline    # lower the baseline after fixes; it refuses to raise it
```

It is not part of the required gate. It runs every test under `tests/` that may read backend text. That is a text filter, with no parser: the file names a path under `functions/` or a backend-reading helper outside its import lines. Fixture folders are skipped, and so are `tests/integration`, `tests/rules` and `tests/browser`, which need the emulator or a browser. Here that is 433 files. Each runs with the instrument, and the check exits 1 when it finds something the baseline does not hold:

- **swallow**: a test cut a piece that starts at a top-level declaration (`exports.x =`, `function x(`, `const x =`, at the first column) and holds more than one. The cut ran past the end of `x`. Key: test file and `x`, with no line numbers, so the baseline survives edits.
- **unmatched**: a test searched backend text (`indexOf`, `includes`, a regular expression) for something that names a function the wrapper wraps (`withCallerDistrict("x", …)` and its siblings, read from the tree's `functions/`). It found nothing at every place it searched for it, and the same search does find it in the tree's backend with the wrapper taken out. So the wrapper is what it fails on.
  - The check takes the wrapper out with its own copy of the strip (`withoutWrapper` in `scripts/lib/textPinnedFindings.mjs`), so it does not depend on the helper it checks. On `0e5034168` its text is identical, character for character, to the export lane's `withoutDistrictRequest`.
  - The last condition was added after the first run on `0e5034168`. That run flagged `sectionRecovery.test.mjs`, which searches `exports.syncSectionGradeToClassroom = ` as the first half of an `a || b`. The function is a `const`, so that half is meant to find nothing, wrapped or not.
- **unmeasured**: a test that fails or leaves no record cannot be judged. It always fails the check and is never written into a baseline.

**The baseline may only go down.** `scripts/text-pinned-baseline.json` held 75 findings when it was written (spine `7192f48ed`, 14 wrapped): 74 cuts in `tests/platform` and 1 in `tests/tools` that start at a declaration and hold more than one. Some are by design: a cut from one function to a comment several helpers later. Each is a place where (d) would make the claim exact. There is no unmatched finding on the spine. A run here takes about 8 minutes with 4 processors. Two runs in a row gave the same 75.

**What one tree cannot show.** A search that still finds something, but one fewer than before, looks the same as a sound one. rolePolicy's 28-instead-of-29 on the spine is this kind. The check does not see it; the audit's `compare` of two trees does, and so does a floor in the test itself (rolePolicy's 29). Keep such floors.

**Its own test**: `tests/platform/textPinnedCheck.test.mjs`, on fixtures in `tests/platform/fixtures/textPinnedCheck`. The fixture backend has three functions and a trigger kept in a `const`, two of them wrapped; the trigger has an apostrophe and a comma in a comment inside its handler. The fixture tests are:
- one sound, including an `a || b` search whose first half is meant to find nothing;
- one that cuts the wrapped function at `"\n});"` and runs into the next;
- one that looks for the wrapped function in its unwrapped shape, by pattern and by text, and finds nothing;
- one that fails;
- one that only imports from `functions/`.

The test runs the command on them, with and without a baseline, and checks writing the baseline (allowed down, refused up, refused with a failing test). It also checks the strip on its own. In a scratch copy, 30 mutations each fail it: its rules, its filter, its baseline, the strip (comments, last argument, closing bracket, require), the instrument's declaration start and recorded search, and the command's use of the stripped text.

**Run on the export head `0e5034168` against this baseline:** OK. 432 test files, 129 wrapped names, the same 75 findings, none added, none unmeasured (about 8 minutes). The 75 are the same here (14 wrapped, no strip) and there (125 wrapped, taken out by the helper), so none of them comes from wrapping more functions. They are cuts that run past their declaration in functions that are not wrapped, or that the strip has restored. That run is the release condition the lead named: `node scripts/check-text-pinned-tests.mjs --tree <the export lane's checkout>` from this branch, exit 0.

## Release check on the export lane's `809d61545` (2026-12-11)

This is the condition for the wrapped functions reaching the spine. The export lane reported every finding fixed: (d) applied to 55 cuts in 30 files, and rolePolicy reading each callable's own declaration. I checked it independently, in scratch copies of that commit.

**Verdict: not clean.** The standing check exits 1 with two new findings. No guarded mutation passes behind them. One older blind spot (in the baseline, also on the spine) stands.

| What | Where | Mutation | Result |
| --- | --- | --- | --- |
| New cut past its declaration | `weeklyPathOneCompletionTruth.test.mjs:99` cuts from `loadWeeklyPathClassWeek` to `runWeeklyPathClassroomSync`. The new `closedWeeklyPathWeekKey` now sits between them (2 declarations) | `completionFromPathSession` removed from the loader; the loader's own `status !== "completed"` added | both red |
| New cut past its declaration | `weeklyPathClassroomWiring.test.mjs:16`, `blockAfter(…loadWeeklyPathClassWeek, 4600)` (3 declarations) | `weekDays` not from `weekKey`; absences not per class; `completedAt < weekEnd` removed | all red |
| Older blind spot | `weeklyPathOneCompletionTruth.test.mjs:103` cuts `getMyWeeklyPathCompletions` up to `getTeacherWeeklyPathCompletions`, taking in `setMyCcmrPlan`, which also calls `requireStudent(request)` | `requireStudent(request)` in `getMyWeeklyPathCompletions` replaced by `requireTeacher(request)` | **passes** on the spine and on `809d61545` |

The fix for all three: `functionsDeclaration('loadWeeklyPathClassWeek')` and `functionsDeclaration('getMyWeeklyPathCompletions')`.

**Fixed on that head**, each shown by a mutation that turns a test red:
- **rolePolicy.**
  - `setFamilyMessagingMode` and `setTeamsNoticeSwitch` are listed. Unlisting any of the four names turns rolePolicy red.
  - The floor is 31, plus 200 callables found.
  - Removing `requireRootAdmin` turns rolePolicy alone red for `saveClass`, `setStudentClass`, `managePlatformHealthReporting`, `setTeamsNoticeSwitch` and `setFamilyMessagingMode`.
- **latePassStore test 17**: red for `check: true` changed to `false`, for undo without `rewardTeacher`, and for `runLatePass` taking the student from `request.data`.
- **sectionRecoveryPlatformFailure** (it now reads its file through `withoutDistrictWiring`): red for the hold status renamed and for the hold call removed.
- **The table's 19 mutations**: all red.
- **Eight new mutations in converted tests**, all red:
  - `getMyPathSessionRecap` accepts an empty `sessionId`;
  - `startMyMathPathSession` drops `!replacingOpenCheck`;
  - `setStudentClass` and `setStudentAccountStatus` each erase Class Points at their last line;
  - `listDisciplineIncidents` filters by the caller;
  - the section trigger's hold call is renamed;
  - the Gemini callable loses both `provider: 'gemini'`;
  - the Gemini callable gets a `prompt: prompt` at its last line.

**Nothing weaker from the conversion.** Every piece the two declaration helpers returned, in the 96 test files that call them (830 calls, 440 distinct), parses as exactly one whole statement. The one parse warning is `executableSource` stripping inside the Gemini prompt text, and that piece is still the full statement. Both helpers throw unless exactly one declaration matches. Compared place by place with the never-wrapped tree and with `0e5034168`, the only differences are:
- whole-module searches gaining one declaration (new code);
- `persistenceV3:489` (the import block);
- the two cuts above.

All 310 measured tests pass (3817).

**Outside the condition:**
- `assignmentIntegratedAiWiring` reads a fixed 7,000-character window over a 6,459-character function. It is sound today, but the window runs out if the function grows.
- The four root-admin callables in `functions-path-admin` are not in `ADMIN_ONLY_OPERATIONS`, and no scan covers that codebase. They are not wrapped.

## The second codebase: `functions-path-admin` (2026-12-11)

`functions-path-admin` is deployed on its own. It has four callables: `getCoursePathReleaseStatusV2`, `publishCoursePathReleaseV2`, `resumeCoursePathReleaseV2` and `getCoursePathReleaseJobV2`. Each is gated by `authorization().requireRootAdmin(request)` (`lib/authorization.js`), which calls the shared `rolePolicy.authorizeRootAdmin`. None of the four is wrapped by the district request wrapper. None is in `ADMIN_ONLY_OPERATIONS`, and the rolePolicy scan reads only `functions/`. Measured at this branch, after the spine's `367455860`.

### Which tests read it as text

Measured, not read. A scratch preload logged every read of a file under `functions-path-admin/` that asked for text, leaving out reads by Node's own module loader (which reads source for `require`). It ran on every test that names the folder or imports a helper that walks it.

| Test | Reads | What it does with the text |
| --- | --- | --- |
| `pathAdminCodebaseIsolation.test.mjs` | `index.js`, every `lib/*.js`, `package.json` | Its own requires only; the exported names; **the gate**: splits `index.js` at each `exports.` and looks for `authorization().requireRootAdmin(request)` anywhere in each piece; `authorization.js` calls `rolePolicy.authorizeRootAdmin` |
| `attemptSignalsNeverGrade`, `districtFeatureGate`, `districtScope`, `districtSignInClaims`, `tenancyInventory` | `index.js` and every `lib/*.js`, through whole-tree walks (`helpers/serverCollections.mjs` and their own) | Patterns over each whole file (inventories, absence checks). Unaffected by how a function closes |
| `functionsDeployProvenance.test.mjs` | `package-lock.json`, `deploy-provenance.json` | Data, not code |
| `pathReleaseV2Artifact.test.mjs` | `release/coursePathReleaseV2.manifest.json`, `.gitignore` | Data, not code |

`pathReleaseV2Job` and parts of the two tests above load the modules with `require` and test them by behaviour. That is not text.

### Would a missing gate be caught?

Each mutation ran against the existing suite: the 25 test files that name the folder, its callables or the helpers that walk it, plus rolePolicy (330 tests). The last column is a behaviour prototype written in scratch only, described below.

| # | Mutation in `functions-path-admin` | Existing suite | Behaviour prototype |
| --- | --- | --- | --- |
| P1–P4 | Gate removed from each of the four callables | red (`pathAdminCodebaseIsolation`, the gate test) | red |
| P5 | `getCoursePathReleaseStatusV2`: gate commented out | **passes** (the test reads the file with comments) | red |
| P6 | `getCoursePathReleaseJobV2`: gate called but not awaited (`.catch(() => {})`) | **passes** (the pattern does not ask for `await`) | red |
| P7 | `getCoursePathReleaseJobV2`: gate moved after the job and its chunks are read | **passes** (anywhere in the piece) | red |
| P8 | `publishCoursePathReleaseV2`: gate removed, and a helper that calls it added after the callable, never used | **passes** (the helper is in the same piece of the split) | red |
| P9 | `getCoursePathReleaseStatusV2`: reads the release status before the gate | **passes** | red |
| P10 | `lib/authorization.js` refuses no one (`if (!decision.allowed)` made `if (false)`) | **passes** | red |

The emulator tests under `tests/integration/pathRelease` may catch P10. They cannot run here and are not in the required gate.

**The same kinds in `functions/`**, against the rolePolicy scan as it now stands (each callable's own declaration, comments stripped, `await requireRootAdmin(request)`):
- `saveClass` with its gate commented out: red.
- Not awaited: red.
- **Gate moved after a read: passes**, also with `districtWrappedAccounts` (the export lane's harness). The call is still refused; it reads first. This is the "authorizes before it reads" kind named in the recommendation above. Only a harness that records what is touched before the refusal can see it.

### Proposal (no code under `functions-path-admin`)

1. **One list.** Add the four names to `ADMIN_ONLY_OPERATIONS`. The list is declarative: the negative tests run the shared policy for each name and never call a callable, so the four add four more refusals checked, and nothing else changes. One platform, one list of what only the administrator may do. **One-line recommendation for the owner:** list them; the lane that owns `functions/shared/rolePolicy.mjs` makes the change.
2. **The scan covers both codebases.** rolePolicy's "every root-admin callable is declared administrative" reads, as well as `functions/`, each `exports.<name> = onCall(` of `functions-path-admin/index.js` as its own declaration (`topLevelDeclaration` over `executableSource` of that file). It asks for `await authorization().requireRootAdmin(request)` and for the name in the list. That closes P1–P6 and P8 by text. It does not close P7, P9 or P10.
3. **The gate test becomes behaviour (b).** This is the only way to close P7, P9 and P10. The prototype runs in under a second, with no emulator:
   - It loads `functions-path-admin/index.js` with `lib/releaseService`, `lib/releaseStore` and `firebase-admin/firestore` replaced, in `require.cache`, by recorders that note every property read and call.
   - It runs each callable with `.run(request)` as a signed-out caller, a teacher and a student.
   - It asks for `permission-denied` or `unauthenticated`, and for nothing touched before the refusal.

   It caught all ten mutations above. A finished version should add the administrator's case: the gate lets the administrator through, so a gate that refuses everyone fails it. It should also assert the four exported names against the list. It replaces the split-and-pattern gate test in `pathAdminCodebaseIsolation.test.mjs`; the isolation and exports tests there stay.
4. **The same assertion for `functions/`.** The export lane's harness (`districtWrappedAccounts` and its siblings) already runs each wrapped callable as a non-administrator. Adding "touched nothing before refusing" to it closes the order gap shown by `saveClass` above.

### Done (2026-12-11, on the spine's `e8a51b191`)

The lead assigned proposals 1 to 3 to this lane. Nothing under `functions-path-admin/` changed.

1. The four names are in `ADMIN_ONLY_OPERATIONS` (`functions/shared/rolePolicy.mjs`). The list now holds 36: 32 in `functions/` and 4 in `functions-path-admin`.
2. rolePolicy's scan also reads `functions-path-admin/index.js`. For each `exports.<name> = onCall(` it takes the callable's own declaration (`topLevelDeclaration` over `executableSource`), asks for `await authorization().requireRootAdmin(request)`, and asks for the name in the list. **The floor is 36 across both codebases** (32 found in `functions/`, plus every callable of `functions-path-admin`, at least 4).
3. `pathAdminCodebaseIsolation.test.mjs`'s split-and-pattern gate test is replaced by a behaviour test. It loads the entry with the release engine, its store and the database replaced by recorders, and runs each callable with `.run()`. Five callers must be refused with nothing touched first:
   - signed out (`unauthenticated`);
   - a student;
   - a teacher;
   - an administrator who is not the root administrator;
   - the root administrator's address, unverified (each `permission-denied`).

   The root administrator must get through to the release engine or its store. The four exported names are asserted against the list. The check that the gate is the shared `authorizeRootAdmin` stays.

**Mutations, against the two tests:** each red.
- P1–P4: the gate removed from each callable.
- P5: commented out.
- P6: not awaited.
- P7: after the reads.
- P8: in an unused helper.
- P9: reads before the gate.
- P10: an authorization that refuses no one.
- Two more:
  - an authorization that refuses everyone, the administrator included (the behaviour test);
  - a name taken out of the list (both tests).

The tests pass in a checkout without `vendor/`, as a clean one is.

### The standing check covers it

`scripts/check-text-pinned-tests.mjs` now takes `--backend <dir,…>`, defaulting to `functions,functions-path-admin`:
- It runs every test that names a path under either folder.
- The instrument counts both folders' text as backend (`TEXT_PINNED_BACKEND`); a `vendor/` folder, the copy made at deploy, is skipped.
- Its fixture has a second codebase, read by one fixture test through a fixed window that runs past its first callable. The check flags it with the default and with `--backend functions-path-admin`, and not with `--backend functions`.

**On this branch** (the spine's `367455860`, which holds the export lane's `809d61545`), both codebases: 436 test files, 129 wrapped names, 76 findings.
- 74 are in the baseline.
- One baseline entry is gone, `weeklyPathClassroomWiring`'s cut from `runWeeklyPathClassroomSync`, so the baseline is lowered to 74.
- **Two are new: the two `loadWeeklyPathClassWeek` cuts from the release check, now on the spine.** The check exits 1 here until the export lane's fix for them lands. The baseline is not raised for them.
- `functions-path-admin` adds no finding. Its one test that pieces its source, the gate test, splits rather than cuts, and the check does not judge a piece made by `split`. P8 passes for that reason. Proposal 3 replaces that test.

## A false positive, fixed (2026-12-11)

The export lane found it on its classroom wrap. `persistenceV3.test.mjs:489` checks every function the browser names against the IAM verifier. It searches each file under `src/` for a function's quoted name, `'syncGradeToClassroom'`, and the answer may be no. Once `syncGradeToClassroom` was wrapped, the check called that search "unmatched", for two reasons:
- Several `src/` files are copies of shared backend modules, line for line, so the instrument took their text for backend text by content.
- The quoted name is in the backend (`districtConnectorCatalog.mjs`), so the search would "find it with the wrapper taken out".

I reproduced it in scratch by wrapping `syncGradeToClassroom` by hand on this branch. Two changes:

1. **Where the text came from.** The instrument now notes every string a test reads from a file outside the backend folders: `fs.readFileSync` and `fs/promises` `readFile`, named imports included (`syncBuiltinESMExports`). It never counts such a string as backend text, whatever lines it shares with the backend. With that, the reproduction gives no finding. Content still decides for strings the helpers build, which are read from backend files and then rebuilt.
2. **Absences.** A search the test reads as an absence is meant to find nothing, so it is no longer an unmatched find. The check reads the test file at the search's line and column. It counts as an absence when the search is:
   - negated: `!source.includes(…)`, `!/…/.test(…)`;
   - compared with "not found": `=== -1`, `< 0`, `=== false`, `!== true`;
   - asserted equal to `-1` or `false`: `assert.equal(<search>, false)`, also across lines.

**Fixtures:**
- a browser file (`src/clientCopy.js`) that copies a backend line, searched for a wrapped name it does not hold;
- a test that asserts a wrapped function is not written in its old shape, in two forms (`!source.includes(…)`, `assert.equal(/…/.test(source), false)`);
- the earlier test that searches backend text for the wrapped function in its unwrapped shape, by pattern and by text. It is still flagged, twice.

**Mutations:** eight more, each red:
- browser text judged by content;
- reads never noted;
- named `fs` imports not patched;
- the absence skip removed;
- negation not an absence;
- `, false)` not an absence;
- `=== -1` not an absence;
- a receiver with dots not followed.

That makes 41 of 41 for the check.

**On this branch** (the spine's `7f113f9d6`, which holds the export lane's `8f83223fd`), both codebases: exit 0. 438 test files, 129 wrapped names, 45 findings, none new, none unmeasured. **The baseline is now 45** (`--write-baseline`, which refuses to raise it).

The export lane's own run on that head counted 48 with the earlier instrument. The three not counted now are cuts of browser files that the content rule had taken for backend text:
- `studentJourneyUi:18` (`FieldItem`, `src/components/question/RichQuestionRuntime.jsx`);
- `studentWorkRecovery:720` (`removeIfCurrentTransaction`, `src/platform/performance/durableActionOutbox.js`);
- `testCycleSecureRuntimeUnification:57` (`InstructionalSupport`, `RichQuestionRuntime.jsx`).

They are outside the check's scope, which is backend text.

## How to run the audit again

```sh
node scripts/audit-text-pinned-tests.mjs list > list.json
node scripts/audit-text-pinned-tests.mjs measure --tree <checkout A> --out a.jsonl --jobs 4
node scripts/audit-text-pinned-tests.mjs measure --tree <checkout B> --out b.jsonl --jobs 4
node scripts/audit-text-pinned-tests.mjs compare a.jsonl b.jsonl
```

Each checkout needs its own `node_modules` and `functions/node_modules` (links to this checkout's are enough). A run takes about 20 minutes with four jobs. Give both checkouts the same tests and different `functions/`, so that every difference comes from the backend's text.
