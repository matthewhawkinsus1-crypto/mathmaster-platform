# Lane: two server guards (build)

Newest first. Branch `claude/lane-server-guards-build`. Read against main `3c11bfcefb1f`. Orders: the integrator's work order of 21:35 UTC on 2026-12-22, items D3 and D4.

## 2026-12-23, 03:55 UTC

- New job from the lanes lead, 03:52 UTC: a design, by message only, for a server check on secure Tests. The design goes to the lanes lead by message. Nothing is built, and no file is touched, until the integrator clears the files.

## 2026-12-22, 23:35 UTC

- account-linking fix: audit TAKE
- Guard 1 is cut, below: **HELD**.

## 2026-12-23: guard 1 is cut. HELD

**Held for** the integrator's word on one file that was not on my list: `functions/functionsCommon.js`, one unused export deleted. A test refuses to leave it there.

The old "Refresh course Path bank" server function always refuses and says to publish the certified release. The button is gone. Both changes and the sentence are the owner's yes, Q233.

| | |
|---|---|
| Patch | `slice-patches/PATH-COURSE-REFRESH-LOCKED.patch` |
| sha256 | `f23939e1f11bf69a32d09d9252e23c74de53807945122f7c8bea5915d4c4c49c` |
| Base | main `44403d0d1fe9` |
| Tree after it | `725393c7207d107546f64687b1fbd3b9ee632137` |
| Server function changed | `refreshBuiltInCoursePathBank` |
| Switch ledger | exit 0 |

**What ran.** Nothing failed in the last run of any of these.

| Check | Main it ran on | Result |
|---|---|---|
| Full platform suite | `06dfdc16382a` | 22,152 tests, 22,150 passed, 2 skipped |
| New lock test, on the emulators | `06dfdc16382a` | passes. Without the patch, on `5f52032a5c5c`, it fails, because the call writes the bank |
| Release emulator suite | `06dfdc16382a` | 4 passed |
| Release tests, callable boundaries, callable isolation | `5f52032a5c5c` | 114, 103 and 5 passed |
| Build and first load | `5f52032a5c5c` | see below |
| Lint, ledger, release manifest, the seven nearest platform files | `44403d0d1fe9` | pass |

The first full run found the unused export; the patch above has the fix. The full suite has not been repeated on `44403d0d1fe9`.

**First load,** names held still, compressed: sign-in 0, student home -18, teacher home -18 bytes. One file there changes: it loses the old call.

**Not run:** a browser on the administrator page. The page was checked by the build, lint and the tests that read its source.

## 2026-12-22: step 1 done, two plans; no product code is written

**State.** The integrator gave its written go-ahead for both, below. Guard 1 is cut on main `870b3d781` in scratch and waits for its full run. Guard 2 waits for the integrator's re-cut of the blank-submit patch. A third piece of work, also cleared, goes ahead of both.

**What ran, all on unchanged main:** `npm run release:path:verify` (the manifest matches the content), `npm run test:path-release` (114 of 114), `pathReleaseV2AdminWiring` (11 of 11), and the lesson sweep below. **Not run:** emulators, browsers, the full suite, first-load measurement. The findings about code are from reading it, except where a run is named.

---

## Guard 1: "Refresh course Path bank"

### What is there

- **Button:** `src/components/teacher/PathCoverageAudit.jsx:558-571`, Administration, My Math Path content coverage, inside the closed "Deprecated: one-shot course refresh" block. It calls `refreshBundledCoursePathBank` (`src/platform/path/pathCoverageService.js`), which calls the server function `refreshBuiltInCoursePathBank`.
- **Server function:** `refreshBuiltInCoursePathBank` in `functions/mathPathFunctions.js`, root administrator only. After this patch it refuses every call and writes nothing.
- **Instructions to correct:** `docs/DEPLOY_FROM_CLOUD_SHELL.md:269` and `scripts/deploy-v5-preproduction.sh:104` still name the old button. They will name the certified release.
- **The real release path shares none of this code.** It is `publishCoursePathReleaseV2` in the separate `functions-path-admin` codebase.

### Plan

1. The server function keeps its name and its administrator check, then always refuses (`failed-precondition`) with the sentence below. The body that writes is deleted, with the clean-up helper only it uses. Keeping the name means a page left open shows the sentence, not "not deployed".
2. No switch. There is no state in which the old behaviour is wanted.
3. **The button goes**, with its block and its browser function. The certified release panel is already directly above it. This is my recommendation over a disabled button, which needs more words and does nothing.
4. The two instructions say to publish the certified release instead.

**Proof.** A new emulator test signs in for real as the root administrator, calls the function, and asserts the refusal, its sentence, and that no document changed. It must be red on the parent. A teacher and a student are still refused first. The release path: `test:path-release` and `test:path-release:emulator`, plus `release:path:verify`.

### Files

| File | Change |
|---|---|
| `functions/mathPathFunctions.js` | lines 713-751 (refusal in place of the body), 481-500 (helper removed), 50 (unused import) |
| `src/components/teacher/PathCoverageAudit.jsx` | line 3 (import), 210-234 (handler), 558-571 (block) |
| `src/platform/path/pathCoverageService.js` | `refreshBundledCoursePathBank` removed |
| `scripts/deploy-v5-preproduction.sh`, `docs/DEPLOY_FROM_CLOUD_SHELL.md`, `docs/PATH_RELEASE_V2.md` | words only |
| new `tests/integration/callableBoundaries/pathCourseRefreshLocked.test.mjs` | the emulator proof; the existing npm script already picks it up |
| `tests/platform/districtWrappedMathPath.test.mjs` line 110 | the administrator's two "accepted" become "refused", reason beside it |
| `tests/platform/pathReleaseV2AdminWiring`, `pathProductionActivationWiring`, `pathSimulatorAssignmentIndependence`, `sessionPathCoverage`, `v5PreproductionDeployHelper` (`.test.mjs`) | each asserts the old button or function by name; each will assert that it is gone, reason beside it |
| switch-ledger records and a note | as the rules ask |

`functions/shared/rolePolicy.mjs` does not change. The callable isolation list describes this function as "Refreshes the platform's course banks"; those words change in `callableIsolationCases.mjs` line 404 and its expected file. Server function whose behaviour changes: `refreshBuiltInCoursePathBank`. Which functions redeploy will be read from the release plan at the cut. No patch I scanned touches those lines; the blank-submit patch changes one line of `districtWrappedMathPath.test.mjs`.

### Related controls: what each can install without a release (for the owner)

Both are the root administrator's only, and both check every question with the production issuer before writing. This patch changes neither.

| Control on the same page | What it can install |
|---|---|
| "Import a different seed package" (`seedPathQuestionBank`) | Course or custom questions from JSON files the administrator picks. A question whose id is already in the bank is replaced. It deletes nothing, and it refuses Digital SAT, ACT, TSIA2 and ASVAB questions. |
| "Initialize complete built-in bank" (`initializeStarterPathQuestionBank`) | The whole built-in bank packed with the server. Refused unless the bank is empty, or a first installation failed part way. |

**Question for the owner, not yet numbered:** should the import control also refuse a question that belongs to the built-in course content, so that content only ever changes by a release? *I recommend yes, as its own small patch.* The other can stay: it is how a new installation starts.

---

## Guard 2 (Q226): a tool answer from a one-try section

### What is there

- **One try** comes from the section's role: `ACTIVITY_POLICIES[role].attempts === 1` in `functions/shared/activityPolicies.mjs`. Today that is Exit Ticket, Quiz and Test.
- **There is no general "tools allowed in this section" setting.** Two tools carry such a rule, each in its own Pre-Flight file:
  - Plane Space: not in a one-try section (Q226). **Not on main**; it is seven patches on `claude/lane-build-plane-space`.
  - Calculator technique items: never on an exit ticket, quiz or test (the owner's D7). On main, switch off.
  - The Balance lane has asked the owner the same question for its tool. No answer yet.
- **What the server will refuse:** an answer from a tool on the list, in a one-try section, both when a student submits and when saved work is graded at the bell. The first is `buildIngestedAttempt` in `functions/shared/submissionIngestion.mjs`, the second `functions/shared/responseCheckpointFinalizer.mjs`.
- **While a tool's switch is off** its answers are already held for the teacher, with no grade.

### The sweep

Every lesson file in the repository, compiled as a teacher's import is: 79 files, 67 compile, 1,829 questions.

| | Count |
|---|---|
| One-try sections (all are exit tickets) | 52 |
| of those, sections holding a registry tool question | 23 |
| Registry tool questions in them | 35 |
| Other questions in them | 109 |
| **Questions using a tool that is not allowed there** | **0** |

The 35: Systems Workspace 11, Polynomial Workshop 6, Transformations Lab 4, Matrix Lab 4, Sign and Solution Analyzer 4, Relation Mapping 3, Representation Bridge 2, Number Line 1. The 109: 88 answer boxes, 10 Step Algebra, 6 function characteristics, 3 graph analysis, 2 systems. **All 144 go on being accepted exactly as now.**

- Of the 12 files that do not compile, 11 are old samples in retired formats. The twelfth is the calculator technique lesson, which compiles with its switch on: 4 classwork and 6 practice items, none in a one-try section.
- A text search of main finds no other lesson naming either tool. The demo question bank has no one-try question.
- The Plane Space lane's own page puts its two items in classwork and practice.
- **Not swept:** assignments stored in production. I have no access and asked for none.

### Plan

1. **One rule, one file:** new `functions/shared/oneTryToolRule.mjs` lists the tools not given with one try (Plane Space, calculator technique) and reads the number of tries from the role. Any other tool, and a question with no role, is never refused. A tool joins the list only on the owner's word.
2. **On Submit:** `buildIngestedAttempt` returns "not offered here" before anything is graded. The caller writes only the delivery receipt, as the blank-submit patch does. No try, grade, evidence or checkpoint change. A question already finished is untouched, because that check comes first.
3. **At the bell:** the saved work is closed as unsupported, with no attempt.
4. **On screen:** in such a section the question shows the sentence below in place of the tool, so a student does no work that cannot count. The branch exists only in a build with that tool's switch on.
5. **Agreement:** a test runs the rule, both server checks and both Pre-Flight checks over every tool and every role and holds them equal.

**No new switch.** The rule names two tools. One is not on main and the other's switch is off, and off-state answers are already held before the rule is reached. The sweep finds no lesson that would change.

**One condition: this lands before either tool's switch is turned on.** Then every build that can show the tool also has the sentence. Otherwise an open page would fall back to the general line for a refused answer, which says the assignment "is no longer available". That is false here.

**A cost to know.** A refused question still sits in the exit ticket. As I read the scoring, it counts as unanswered, so it lowers the score until the teacher leaves the question out. Pre-Flight is what stops this from arising. Leaving it out of the score automatically would change exit ticket scoring, and I do not propose it.

### Files, in two patches

**2A, server, cut on main after BLANK-SUBMIT-SPENDS-NO-TRY:**

| File | Lines on main `3c11bfcefb1f` |
|---|---|
| new `functions/shared/oneTryToolRule.mjs` | |
| `functions/shared/submissionIngestion.mjs` | one import after 88; about 6 lines after 671 |
| `functions/gradingFunctions.js` | after blank-submit: one condition widened on its new block. Before it: about 20 lines between 892 and 894 |
| `functions/shared/responseCheckpointFinalizer.mjs` | one import; one line after 155 |
| new `tests/platform/oneTryToolRule.test.mjs`, new `tests/integration/oneTryToolRefused.test.mjs` | |
| the CI step that runs the emulator test, if it does not pick it up by itself | under `.github/`, so named here |
| switch-ledger records and a note | |

**2B, screen, cut after PLANE-SPACE-5:** `src/QuestionEngine.jsx` (one switched branch just before the registry tool is drawn, about line 2765), `src/platform/preflight/planeSpacePreflight.js` (reads the shared rule), one browser check. With the switches off the build must be main's byte for byte.

Server functions whose behaviour changes: `ingestStudentSubmissions`, `applyWorkspaceDraftRecovery`, and those that finalize saved work (`finalizeStudentResponseCheckpoints`, `sweepStudentResponseCheckpoints`).

### Other lanes in the same files

| Lane's patch | `submissionIngestion.mjs` | `gradingFunctions.js` | Against mine |
|---|---|---|---|
| Blank submit 2 | 45-54, 684-689 | 891-896 | **Same place** in the second; close in the first |
| Plane Space 1 | 87-93, 669-674 | none | **Same lines** |
| New courses A | 88-93, 669-674 | none | **Same lines**, also against Plane Space |
| Solver support 3A, 3B | 88, 567, 844 to 966 | 175 to 466, 589, 608, 858-867 | Import line; near 862, not the same lines. 3A also edits the finalizer, at 23 and from 383 |
| Answer history B | none | many, nearest 591 and 977 | None |
| Recovery turn-in, cut 1 | none | cleared for it, **not yet delivered** | Not checked: the patch is not on its branch |

**Order I suggest:** blank submit, then 2A, then the rest in any order. The holds at line 671 are separate lines, so whichever lands later keeps both sides.

---

## Questions for the owner (the integrator numbers them)

1. **Remove the old "Refresh course Path bank" button?** Only the root administrator sees it. *I recommend yes.* The release button above it does the job properly.
2. **The words if an old page still calls it:** "This refresh is turned off because it could install questions that were never released. Publish the certified course Path release instead." *I recommend these.*
3. **What a student reads in place of the tool in a one-try section:** "This question can't be answered here. No try was used and nothing was graded. Tell your teacher." *I recommend these.* No current lesson would show it.
4. **Should calculator technique items follow the same server refusal as Plane Space?** You already keep them off exit tickets, quizzes and tests (D7). *I recommend yes.*

## Verdicts and rulings received

- Lanes lead, 21:46 UTC on 2026-12-22, standing instruction: keep polish notes as one table, newest first, made-up data only; fix a row only in this lane's own files; describe the guards in pushed text by what the server refuses. No verdict on the plans yet.
- Lanes lead, 21:48 UTC on 2026-12-22: both plans go on the lead's board for the integrator's go-ahead by file and the owner's four questions. The two related controls go to the integrator as a question; no change by this lane.
- Row 334: moved to another lane before I looked at it on the emulators.
- **Guard 2, three more cases from the integrator** (relayed 00:55 UTC on 2026-12-23), each with its own test: a replacement issued inside a held Recovery; routes that publish without Pre-Flight; a question family added after a lesson was published. Drafted in scratch. The first needs `functions/shared/sectionRecoveryPlan.mjs` cleared as well.
- Correction from the integrator: its repair-route patch touches `functions/authoringFunctions.js` and `functions/shared/serverGrading/serverMarkedSections.mjs` only.
- main is now `5f52032a5c5c`.
- An account-linking check is missing; details with the lanes lead.
- **The integrator's written go-ahead, by file** (its page, "State, 22:05 UTC" on 2026-12-22, relayed by the lanes lead at 22:16 UTC). main is now `870b3d78159b` (tree `64b45191617c`): cut on it.
  - *Account linking:* go ahead in `functions/classroomFunctions.js`, with emulator tests, ahead of everything else. Forward only; nothing stored is looked at or repaired. The lanes lead's audit reads it, then the integrator's audit four, from the patch alone.
  - *Guard 1 (D3):* go ahead with every file listed. The server function keeps its name and refuses with the sentence; the button goes; the two operator documents stop telling anyone to press it. The two related controls are left alone and described here for the owner. The patch is marked "words wait for Q233".
  - *Guard 2 (D4):* go ahead, both tools named. 2A after the blank-submit re-cut (its sha comes from the lanes lead), 2B after PLANE-SPACE-5.
  - *Order:* account linking, then guard 1, then guard 2. One heavy run at a time.
- **Q233, the owner's yes to all four** (about 22:20 UTC on 2026-12-22, on the integrator's decisions page): the old refresh button is removed; both sentences as written; calculator technique items get the same refusal as Plane Space.
- **Guard 2 must read more** (the integrator's page, 22:22 to 22:40 UTC, from its audit eleven). Each gets its own test:
  - a question's `variants`: the rule reads every variant;
  - the role: the rule reads an unknown role word the way the student's screen does, not as Classwork;
  - repairs and content upgrades of a live copy: the check at Submit and at the bell covers them once the first two hold.
  - The integrator's blank-submit lane (Q235) is in `functions/authoringFunctions.js`. A check of mine there goes on the line after its call; the second patch is cut on the first.
- **Q237, the owner's yes** (about 23:24 UTC on 2026-12-22, on the integrator's decisions page): Section Recovery counts as a one-try section for this rule. Drafted in scratch: Recovery never deals such a question. It needs one file cleared, `functions/shared/sectionRecoveryReadiness.mjs`.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| An open question in an assignment, the save line under it, after the server refuses an answer for a reason other than a closed assignment | "This change was not accepted because the assignment is no longer available", though the assignment is open. Found by reading the code, not seen on screen. | yes | student | `src/platform/student/saveStatusModel.js:168`, `src/app/student/assignmentWorkspaceView.jsx:1593` | none; read only |
