# Tests that find backend code by its text: an audit

**Date:** 2026-12-10, at the spine's `491931bb0`, with main at `f1d410d13` and the export lane (`claude/lane-district-export-purge`) at `8a8135ec5` (wrapping commits) and `38c13722f` (its head when the table was finished).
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

| Test file | What it guards | How it finds the code | main / unwrapped | spine | wrapped | export head | Proof |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `tests/platform/rolePolicy.test.mjs` (line 147) | Every callable whose first statement is `requireRootAdmin` is listed in `ADMIN_ONLY_OPERATIONS` | A regular expression over `functionsBackendSource()`: `onCall(` then optional options then `async (request) => { await requireRootAdmin` | sound: finds 29 | **blind** for `managePlatformHealthReporting`: finds 28 | **blind** for `managePlatformHealthReporting` and `assignmentAiSelfTest`: finds 27 | sound: the export lane's regex accepts `withCallerDistrict("<name>", `, and its floor is 29 | Remove the name from `ADMIN_ONLY_OPERATIONS`. `managePlatformHealthReporting`: main and unwrapped fail (caught), spine and wrapped pass (blind), export head fails (caught). `assignmentAiSelfTest`: main, unwrapped and spine fail, wrapped passes, export head fails |
| `tests/platform/rolePolicy.test.mjs` (same test) | The same, for `setFamilyMessagingMode` and `setTeamsNoticeSwitch` | The same regex | **blind** | **blind** | **blind** | **blind** | Not a wrapping effect: in both, `requireRootAdmin` is the third statement, after `requireTeacher` and `requireDistrictFeature`, so the regex never matches. Neither name is in `ADMIN_ONLY_OPERATIONS` on any tree. The server still checks `requireRootAdmin`, so this is a gap in the list, not in access |
| `tests/platform/rewardsWiring.test.mjs` (line 30) | `redeemPracticePass`, `awardRewardGrant`, `revokeRewardGrant` and `undoPracticePassRedemption` each call the store, turn store errors into callable errors (`translateRewardActionError`) and write nothing themselves | `region(functionsBackendSource(), "exports.<name> = onCall(", "\n});")`, then `includes` and patterns over the piece | sound | sound (rewards are not wrapped on the spine) | **blind**: each piece runs on for 15 or 16 top-level declarations | **blind**: the export lane did not change this line | Make the callable rethrow the raw error instead of `translateRewardActionError(error)`. `awardRewardGrant`, `revokeRewardGrant`, `undoPracticePassRedemption`: unwrapped fail (caught), wrapped pass (blind), export head pass (blind) |
| `tests/platform/rewardsWiring.test.mjs` (line 36) | `redeemPracticePass` takes the student from the verified token, never from the request | The same cut | sound | sound | **blind** (15 declarations) | sound: the export lane changed the end marker to `"\n}));"` | Take `studentId` from `request.data`. Unwrapped and spine fail, wrapped passes, export head fails |
| `tests/platform/rewardsWiring.test.mjs` (line 43) | `getStudentRewards` authorizes the teacher before it reads the student | The same cut | sound | sound | weakened (16 declarations) | sound: the end marker was changed | Remove `await rewardTeacher(request)`. Caught in every tree, because the pattern needs `rewardTeacher(request)` before the store call, and no neighbour supplies it |
| `tests/platform/secureExamPauseClock.test.mjs` (line 129) | `manageAssignmentLifecycle` settles the course-test clock holds in both places: exactly 2 calls to `holdCourseTestClocks(db, ref.id)` | `region(functionsBackendSource(), "exports.manageAssignmentLifecycle = onCall(", "\n});")`, then a count of matches | sound | sound (not wrapped on the spine) | **blind** to a call moved out: the piece runs on for 38 top-level declarations | sound: the end marker was changed | (1) Remove one call: caught in every tree. (2) Move one call out of `manageAssignmentLifecycle` into a new function after it: unwrapped fails (caught), wrapped passes (blind), export head fails (caught) |
| `tests/platform/testCycleClassSittingsWiring.test.mjs` (line 83) | Deleting an assignment deletes its class sittings, in the delete branch of `manageAssignmentLifecycle`, and reports `removedClassSittings` | `region(…, "exports.manageAssignmentLifecycle = onCall(", "\n});\n")`, then `slice` from `const writes = [];` to the end | sound | sound | **blind** to a line moved out (38 declarations) | sound: the end marker was changed | (1) Remove `removedClassSittings: sittingRefs.length,`: caught in every tree. (2) Move that line into a new function after `manageAssignmentLifecycle`: unwrapped fails, wrapped passes (blind), export head fails |
| `tests/platform/liveChallengeServerSweep.test.mjs` (line 370) | `setStudentClass`, `assignStudentToTeacher` and `createStudentAccount` each invite the student to their class's game | `region(functionsBackendSource(), "exports.<name> = onCall(", "\n});")`, then `includes` of the invite line | sound | sound | sound (`accountsFunctions.js` is not wrapped in this tree) | **blind** for `createStudentAccount`: the piece runs on for 58 top-level declarations, into `assignStudentToTeacher`, which holds the same line | Remove `await inviteStudentToClassLiveChallengeSafely(db, studentId);` from `createStudentAccount`: spine fails (caught), export head passes (blind). The same removal from the other two is caught on both |
| `tests/platform/askTeacherLifecycle.test.mjs` (line 49) | The retention job `expireAskTeacherQuestions` is private, uses the 365-day cutoff, limits each pass to 400 and deletes | `region(functionsBackendSource(), "exports.expireAskTeacherQuestions = onSchedule({", "\n});\n")`, then patterns | sound | sound | sound (`mathPathFunctions.js` is not wrapped in this tree) | **blind** to `invoker: "private"`: the piece runs on for 104 top-level declarations, and other scheduled jobs in it are private | Change `invoker: "private"` to `"public"`: spine fails (caught), export head passes (blind). Removing `batch.delete(entry.ref)` is caught on both |
| `tests/platform/sectionRecoveryPlatformFailure.test.mjs` (line 758) | The section passback trigger asks `recoveryPassbackHold` and skips a held Recovery | `region(classroomSectionEntry.js, "const syncSectionGradeToClassroom = onDocumentWritten(", "\n);\n")`, reading the file directly | sound | sound | **fails**: the end marker is not found | passes: the export lane changed the marker to `"\n));\n"`; reads the file directly, so the strip in (a) does not touch it | No mutation needed: the test fails on its own |
| `tests/platform/latePassStore.test.mjs` (test 17) | `checkLatePassUse`, `useLatePass` and `undoLatePassUse` are wired to the store, take the student from the token, and require a teacher for undo | An exact regular expression for each `exports.<name> = onCall(...)` line, over `rewardsFunctions.js` read directly | sound | sound | passes: the export lane rewrote the three patterns to include `withCallerDistrict("<name>", ` | Fails on its own |
| `tests/platform/classRewardNoAcademicReach.test.mjs` (line 115) | Only the reward screens, the reward store and a listed set of wiring lines mention class rewards | A regular expression line by line over each backend file, against an allow-list of lines | sound | sound | **fails**: the wrapper adds lines that name class reward callables (`withCallerDistrict("…ClassReward…"`) | passes | Fails on its own and lists the new lines |
| `tests/platform/districtRequest.test.mjs` (line 211) | The wrapper is required only by the modules named in the test | Comments stripped by regular expression, then a search for `require("./lib/districtRequest")` in each module | fails (expects the spine's two modules) | sound | **fails**: five more modules require it | passes: its list was extended | Fails on its own: "wrapping more is the lead's order, one module per commit". Its purpose is to fail when a module is wrapped |
| `tests/platform/districtRequestCoverage.test.mjs` | The list of every deployed function, its kind, and whether it is wrapped | Compares a list built from the source with a list in the test | fails (expects 14 wrapped) | sound | **fails**: the list differs | passes: the list was updated | Fails on its own, by design |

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

## Recommendation: the durable fix

The lead asked about two ways:
- **(a)** `functionsBackendSource()` strips the wrapper the way it strips the district stamp, so text-pinned tests see the code as it was.
- **(b)** Each test is re-anchored to behaviour through the callable harness.

A third way is what the export lane has done so far:
- **(c)** Re-pin each test's marker or pattern to the wrapped form.

The audit adds a fourth:
- **(d)** Find a function by its declaration (`functionsDeclaration(name)` or `topLevelDeclaration(source, name)`, which the helper already has: it starts at `exports.<name> =`, `function <name>(` or `const <name>` at the start of a line and ends at the last closing bracket before the next line that starts at column 0, a layout `functionsDomainModules.test.mjs` checks against the parser) instead of cutting between a start text and an end marker.

**Recommendation: (d) for every cut of a function between markers, (b) for the three kinds of claim listed at the end of this section, and no (a). Stop (c).**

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

## How to run it again

```sh
node scripts/audit-text-pinned-tests.mjs list > list.json
node scripts/audit-text-pinned-tests.mjs measure --tree <checkout A> --out a.jsonl --jobs 4
node scripts/audit-text-pinned-tests.mjs measure --tree <checkout B> --out b.jsonl --jobs 4
node scripts/audit-text-pinned-tests.mjs compare a.jsonl b.jsonl
```

Each checkout needs its own `node_modules` and `functions/node_modules` (links to this checkout's are enough). A run takes about 20 minutes with four jobs. Give both checkouts the same tests and different `functions/`, so that every difference comes from the backend's text.
