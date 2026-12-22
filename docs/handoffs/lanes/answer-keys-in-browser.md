# Lane: answer keys in the browser

Branch `claude/lane-review-answer-keys-in-browser`, cut from `main` at `32a5b9b` (2026-12-22). A read-only review: this page is the only file the lane adds. No product file, rule, function or test is changed.

**The question.** For each kind of student work: what is the browser sent, is an answer key (or something a key can be worked out from) in it, who decides the grade of record, and what does a student gain by reading it.

**This repository is public, so this page says where a key is and stops there.** Proofs are field names and counts. Two findings are open ways to earn credit; their exact trigger is with the integrator by message and is not written here.

Earlier work this builds on: `docs/handoffs/ANSWER_KEY_SERVER_SIDE_DESIGN.md` (the D10 plan, October), `docs/architecture/SERVER_GRADING_COVERAGE.md`, `docs/handoffs/GRADE_TRUST_BOUNDARY_2026-10-03.md`.

## The short version

1. **Secure Test, Retest, Corrections and practice tests: no key reaches the browser, and the server alone grades.** Held by code and by tests (section 2).
2. **Every ordinary lesson section: the key is in the document the student's browser downloads.** That includes the Exit Ticket (DOL), Quiz and Test-Cycle Review. Nothing of the D10 cut-over is built beyond a shadow copy that no code reads.
3. **"The server has the final say on the grade" is true for most ordinary answers, not all.** Two paths record the browser's own verdict, in every section role. Neither needs the key.
4. **The secure and Path question banks are not in the browser, but they are in this public repository.**

## 1. The table

"Key" means a stored answer: `answerFields[].answer`, `acceptedAnswers`, a correct choice label, `grading.*`, `solutionReview` and the rest of `KEY_FIELDS` in `functions/shared/assignmentKeySplit.mjs`. "Stimulus" means the data that draws the item (a graph's function, a system's equations): the student must see it, and it is not counted as a key.

| Student work | What the browser is sent | Key in it? | Grade of record decided by | What reading it gains |
| --- | --- | --- | --- | --- |
| Warm-Up | `assignments/{id}`, whole document: `sections[].questions[]` with keys, hints, worked solutions. Also kept on disk by the Firestore cache (`persistentLocalCache`, `src/firebase.js`) | **Yes** | Both. The server regrades the raw response (`ingestStudentSubmissions`); exceptions in section 1.2 | The answer on the first of 3 tries. Engagement credit, 5 points |
| Lesson Classwork | Same document | **Yes** | Same | The answer on the first of 3 tries, **and credit** (0.40 of the composite) |
| Practice | Same document; family and variant items are built in the browser from `questionFamily` and `generator` | **Yes** (stored, or computed on the device) | Same; variant pools and adaptive profiles are graded on the device | The answer **and credit** (0.25) |
| Exit Ticket (DOL) | Same document | **Yes** | Same | **The answer and credit**: one try, no feedback, its own gradebook column (0.35) |
| Quiz | Same document | **Yes** | Same | **The answer and credit**: one try |
| Test-Cycle Review | Same document | **Yes** | Server (a device verdict is refused when `assessmentPolicy.review.minimumMastery` is set) | The answer. No points, but the mastery gate opens the Test |
| CCMR and test-prep items placed in a lesson | Same document: the correct option's **label** in `answerFields[].answer` beside `options`, plus `solutionReview` | **Yes** | Server (family pin) | As the section it sits in |
| Recovery (Warm-Up, DOL) | The same document, and a pin; the browser builds each item, answer included (`SectionRecoveryRunner.jsx`) | **Yes** (computed on the device) | Server, from the pin (`advanceSectionRecovery`) | **The answer and credit**, capped: Warm-Up 85, DOL 90 |
| Review My Work, closed-question review | Released by the server only after the close (`loadMyReviewWork`); the on-screen gate for a closed question runs in the browser | The same keys are already in the document | Not graded | Nothing more than the rows above |
| My Math Path, retention checks, diagnostics | One question at a time from `issueNextQuestion`, built by an allow-list (`buildSanitizedQuestion`, `functions/lib/mathPath.js`). `pathQuestionBank` is teacher-only; `pathSessions` is closed to every browser | **No stored key.** Two weaknesses, section 1.3 | Server (`submitPathResponse`) | A hint to the answer on some choice items. Mastery, not a course grade |
| Modeling Lab | `labDefinition` without its `evaluation`; `modelingLabDefinitions` is teacher-only | No | Server marker; held for the teacher without one | Nothing found. One grading doubt, section 5 |
| Live Challenge, standard | `currentQuestion` on the room document, from the same allow-list. `liveChallengePrivate` is closed to browsers; `solutions/{round}` is written in the transaction that closes the round | No | Server (`submitLiveChallengeResponse`) | Nothing. (A linked game counts as the Warm-Up grade, so the server's grading matters here) |
| Solver Race | The same; `expectedFinalRelation` and `solverGrader` are left out | No (the equation only) | Server | Nothing |
| Graph Feature Rush, Inequality Rush, Systems Rush, Graph the Line | Items from `getGraphFeatureRushRound` / `getLineGraphRound` carry `targets`, `answerPress`, `crossing`, `answerChoice`, `reveal`, by design, for instant checking | **Yes** | Server regenerates each item and regrades | The answer. Points and rewards only; these games cannot be linked to a Warm-Up grade |
| Practice tests (SAT, ACT, TSIA2, ASVAB) | `issueSecureExamQuestion`: one item, allow-listed. `examSessions/**` is closed to browsers | No | Server | Nothing. Answers come only from the released review after the finish |
| Secure Test | The same runtime. Keys live in `examSessions/{id}/items`, closed to every browser | No | Server only (`testCycleRecords`) | Nothing from the browser. See section 1.4 |
| Retest | The same, fresh instances | No | Server only | Nothing from the browser |
| Corrections | A parallel item from the same allow-list; `solutionReview` comes back only when that item closes | No | Server; earns no grade, it opens the Retest | Nothing |

### 1.1 The proof of each "yes"

All run locally: Firestore and Auth emulators, the production `firestore.rules` file, the real Cloud Functions hosted as `tests/integration/callableBoundaries/callableHost.mjs` hosts them, made-up people. Nothing touched production. The drivers were scratch files and are not committed.

**The lesson document, read as the assigned student.** Three lessons from `teacher-import-jsons/` (two module lessons and the District DOL 1 review) were compiled by the real intake, stored as assignments of a made-up class, and read with the browser's SDK by a student of that class holding a real student token. Both read-scope switches were **on** (the strictest setting the rules have). Each question was then split with the platform's own `splitQuestion`:

| Section role | Questions | With a stored key | `answerFields[].answer` values | With a correct choice label beside its options | With hints | With a worked solution |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Warm-Up | 10 | 10 | 20 | 2 | 6 | 4 |
| Classwork | 32 | 28 | 48 | 9 | 8 | 3 |
| Practice | 28 | 25 | 43 | 8 | 13 | 3 |
| DOL | 14 | 13 | 15 | 4 | 0 | 1 |
| **All** | **84** | **76** | 126 | 23 | 27 | 11 |

The other 8 questions are stimulus-only. In the same session:

| Read | Switches on | Switch document absent (the rules' default) |
| --- | --- | --- |
| Assigned student opens the lesson | allowed | allowed |
| Assigned student lists their class's lessons | allowed | allowed |
| Assigned student opens `assignmentKeys/{id}` | refused | refused |
| Student of another class opens the lesson by id | refused | **allowed** |
| Student of another class lists every lesson | refused | **allowed** |

So the switches decide *which* lessons an account can read. They never remove a key from a lesson the student is assigned. Whether production has them on cannot be seen from here (`docs/commercial/owner-decisions.md` still asks).

**The rush games and Graph the Line.** The key's presence is the design and is pinned by the platform's own tests: `tests/integration/inequalityRush.test.mjs` and `tests/platform/lineGraphGenerator.test.mjs` ("the device receives what it needs to check an answer at once").

### 1.2 Where the browser's verdict is the grade of record

Sent to the real `ingestStudentSubmissions` by a signed-in made-up student, one lesson with a DOL, Classwork, Practice, Warm-Up and Quiz section, three questions each:

| Submission | Recorded, in all 5 roles | Graded by |
| --- | --- | --- |
| Control: a wrong typed answer, with a record that claims `correct` | wrong (0) | server |
| **A.** The same claim, sent through the one grade-bearing submission path the server does not regrade | **`correct`, 100** | **client** |
| **B.** A `numberLine` question, with a record that claims `correct` | **`correct`, 100** | **client** |

After the run the DOL projection read 67 and the Classwork completion 100, from those claims alone.

- **A is new.** The branch is in `buildIngestedAttempt` (`functions/shared/submissionIngestion.mjs`): `sanitizeClientAttemptRecord` is called with `allowClaimedCorrect` true for a path that should only ever start a fresh version of an expired question. The server does not check the role's `allowReplacement` either. No test covers it.
- **B is known and documented** (`SERVER_GRADING_COVERAGE.md` section 11): `numberLine`, `fraction` drills, questions with a `generator`, `variants[]` or `differentiation.mode: 'auto'`, and an answer box with no `acceptedAnswers`. What is not documented as a risk: nothing keeps these out of a DOL or Quiz. Pre-Flight adds a note, not a warning or a block (`questionGenerationPreflight.js`), and `tests/platform/clientRecordSanitizerBounds.test.mjs` pins the verdict being kept.
- Read in code, not reproduced: a registry-tool question answered in the old unstructured shape also takes the client branch (`legacy-unstructured-response`). My attempt on a typed-answer question was server-graded, as it should be.
- A Step Algebra step without `stepWork` can claim up to 90 and never completes a question, until `settings/serverGrading.requireStepWork` is on (off by default).

A student cannot write the grade document directly: that door is closed and tested (`tests/rules/gradeAuthorityRules.test.mjs`).

### 1.3 My Math Path and practice-test choices (found by reading; counts from a sweep, not rerun by me)

- A choice's runtime id is an unsalted hash of fields that are almost all in the question the student already holds, plus the author's own choice id (`choiceRuntimeId`, `functions/lib/mathPath.js`). Some banks name the correct option in that author id. `publicPathSession` removes one field and passes the rest of the session through.
- Options inside `responseFields[]` keep the order they were written in; only question-level `choices` are shuffled. The sweep counted the key in first place in 393 of 405 Algebra 2 field draws. `tests/platform/pathBankSeed.test.mjs` ("the correct option is not always in the same place") skips these items.
- Live Challenge preserves choice order too; the sweep found the first option correct more often than chance on two-option and three-option items.

These feed mastery, Path progress and game scores, not a course grade.

### 1.4 Outside the browser: the banks are in this repository

The secure-assessment bank (2 files, 45 template documents, each with its variants and `expected` values) and the Path bank seeds are committed here, and production loads the secure bank from those files (`functions/functionsCommon.js`). The repository is public (`"visibility": "public"` from the GitHub API today). A student's browser is sent nothing, but the same answers can be read by anyone. The lesson files under `teacher-import-jsons/` are public in the same way.

## 2. What the tests already pin

Run on this checkout for this review (results in section 6).

| Claim | Test |
| --- | --- |
| No key and no issuance seed in any secure Test payload | `tests/integration/testCycleCertification.test.mjs` "C12", D15, D19 to D21 |
| Deep key scan on Test, Corrections, Retest with rich tools | `tests/integration/testCycleRichToolCertification.test.mjs` |
| Issue, save, finalize and submit return no verdict or key; a held practice test reveals nothing | `tests/integration/secureExamNavigation.test.mjs` |
| Secure review only after finish and release | `tests/platform/secureExamReview.test.mjs`, `secureExamServerNavigation.test.mjs` |
| Path and secure tool payloads carry no key | `tests/platform/pathToolContracts.test.mjs`, `pathSecureExecution.test.mjs`, `secureRichToolMatrix.test.mjs` |
| A Live Challenge choice list carries no correctness; Solver Race leaves its grader out; a dry run carries no answer | `tests/platform/liveChallengeResponseParity.test.mjs`, `solverRace.test.mjs`, `tests/integration/challengeDryRun.test.mjs` |
| Browsers cannot read `examSessions`, `pathSessions`, the banks, `liveChallengePrivate`, `hostRounds` | `tests/rules/securityRules.test.mjs`, `serverOnlyCollectionsRules.test.mjs` |
| A student never reads `assignmentKeys`; the read-scope switches behave | `tests/rules/assignmentKeysRules.test.mjs`, `assignmentPrivacyRules.test.mjs` |
| The split leaves no declared key in the public form; a new key field cannot stay public unnoticed | `tests/platform/assignmentKeySplit.test.mjs`, `assignmentKeySplitCoverageGate.test.mjs` |
| The browser's verdict is ignored where the server can grade | `tests/integration/gradeAuthorityEndToEnd.test.mjs`, `tests/platform/serverGradingCore.test.mjs` |
| A student cannot write grade state; envelopes and drafts refuse key fields | `tests/rules/gradeAuthorityRules.test.mjs`, `tests/platform/envelopeGuardEveryDepth.test.mjs` |
| Recovery is regraded from the pin and capped | `tests/platform/sectionRecovery.test.mjs` |

**Where no test guards a "no", or a test pins a "yes":**

- No test asserts a student's lesson document is free of keys. It is not, and `assignmentKeyExposureReport` measures it instead.
- No test refuses a claimed `correct` on finding A, or keeps device-graded types out of a DOL or Quiz.
- The secure and Live Challenge emulator suites run on `tests/browser/emulator/harnessRules.rules`, which allows everything. Their payload checks are sound (callables use the Admin SDK), but a refused read is proven only by `tests/rules/`.
- No test reads a real standard Live Challenge or Solver Race room document end to end for keys (the sanitizer is tested on its own); no rule checks that an open round's `solutions` document is unreadable (the server's write timing is what protects it).
- No test covers the Path choice-id derivation or field-level choice order.
- No test scans the built `dist` for bank content, and none could notice a public repository.

## 3. The smallest change for each "yes", ranked by harm

| # | What | Smallest change | Cost | What it could break |
| --- | --- | --- | --- | --- |
| 1 | Finding A: a browser verdict recorded in every role | In `buildIngestedAttempt`, a submission on that path which is not the authorized reset records nothing the browser claims (keep the server's record). One file, one test in `tests/platform/` and one case beside `acceptedVerdictIngestion.test.mjs` | First load, offline, feedback speed: none. About 2 files | An honest device sends this only for an expired question, and that case is untouched. Check queued rows from old builds in the emulator first |
| 2 | Finding B: device-graded types in a DOL or Quiz | Two steps. Pre-Flight blocks them in `dol` and `quiz` (today a note). Ingestion holds a client-graded DOL or Quiz record for the teacher (`NEEDS_REVIEW`), as it already does for mastery Review | None for students. 2 to 3 files and tests | Live DOLs that hold such an item stop auto-grading it; count them first with `scripts/report-assignment-key-exposure.mjs` |
| 3 | The banks in a public repository | Owner decision: make the repository private, or move the bank files out and load them from a private place. Treat the present secure items as seen and rotate them before the next secure Test | Build and deploy steps that read the files; no runtime cost | CI and any tool that reads the seeds from the checkout |
| 4 | DOL, Quiz and mastery Review keys in the lesson document | D10 Phase 2 as designed (P1-2, P1-5, P1-6, then P2-1 to P2-9) | First load: slightly smaller. Offline: unchanged (Submit is already queued). Feedback: unchanged, these roles show no verdict. 8 to 10 engineer-days after the rest of Phase 1 | Old tabs, teacher preview and PDFs, which Phase 2 covers. A section with a device-graded item cannot be cut over, which is why change 2 comes first |
| 5 | Recovery builds its answers on the device | Issue Recovery items from the server with the key removed (the Path pattern), or accept it. It is capped credit on a second chance | A callable per item; no offline Recovery | The Recovery runner and its drafts |
| 6 | Classwork, Practice, Warm-Up, CCMR items in lessons | D10 Phase 3: Check becomes a server call | First load: smaller. **Offline: no Check without a connection.** Feedback: a round trip, seconds on a cold start. 15 to 20 engineer-days, 44 tool files through one seam | Instant feedback, which is the point of these sections. The design says to measure first |
| 7 | Path choice ids and field-level choice order | Key the id hash with a per-session secret; make `publicPathSession` an allow-list; shuffle `responseFields[].choices` | None visible. 2 to 3 files and a wider position test | Stored open questions must keep their ids (the `issued` flag already handles a re-send) |
| 8 | Rush games and Graph the Line send their targets | Leave as is while they earn only points. Keep the line-game mastery-evidence switch off, or move checking to the server before turning it on | Server checking would cost the instant tap response these games are built on | n/a |
| 9 | Read scope | Turn on `studentListScoped`, then `studentGetScoped` (`setAssignmentReadScope`), if production has not | None | A student opening work from a class they left; the rules already allow their own graded work |

Changes 1 and 2 are small and close the only two ways to earn credit without doing the work at all. Change 4 is the one the IT director's question is really about.

### 3.1 Change 1: does an honest device ever use that path on a question that is not expired?

Rarely, and harmlessly. The button is offered only on a closed question whose role allows a new problem (`QuestionEngine.jsx`), and `requestReplacementQuestion` (`functions/shared/attemptPolicy.mjs`) returns the record **unchanged** unless its status is `expired`. But `handleRequestNewQuestion` (`src/app/student/gradingControls.js`) queues the action either way. So an honest device can send one for a question that is not expired (a second tap, or a tracker the server has not caught up with), and the record it carries is then only a copy of what earlier submissions already delivered. Keeping the server's own record in that case loses nothing honest. One case to test before building: the server's record is not yet `expired` because the submission before it was held for review; the new version would then not start until that is resolved.

### 3.2 Change 3: the owner's options for the banks

| Option | What it does | Cost | What it leaves |
| --- | --- | --- | --- |
| Make the repository private | Stops new readers at once | Minutes. Public-repository CI minutes and any outside reader of the repository are lost | Every copy, fork and clone made while it was public. History still holds the files |
| Move the banks out of the repository and load them from private storage | The code can stay public | Days: the functions load the files with `require` at start, the deploy packages them, several tests and tools read them from the checkout. A deploy and a cold start then depend on storage | The same copies, and the files remain in git history unless it is rewritten (which this project's rules forbid) |
| New items for the next cycle | The only option that makes what was published useless | Authoring and certification of the secure families; the Path bank is larger | Nothing, for the new items, if one of the first two options is done first |

They are not alternatives. Closing the door (either of the first two) without new items leaves the published items in use; new items without closing the door publishes them again.

### 3.3 Change 9: which switch, and how the owner reads it

One document, `platformFlags/assignmentReadScope`, two fields: `studentListScoped` (a student lists only their class's lessons) and `studentGetScoped` (a student opens only their class's lessons and their own past work). Absent or false means off. The owner can read production's value two ways, neither needing a tool:

- In the app, signed in as the root administrator: the Classes administration screen shows both ("Class-scoped assignment lists are on/off", "Class-scoped opening of an assignment is on/off") and has the buttons that set them (`src/components/admin/ClassesAdmin.jsx`, `setAssignmentReadScope`). The second cannot be turned on while the first is off.
- In the Firebase console: Firestore, collection `platformFlags`, document `assignmentReadScope`. If the document is not there, both are off.

## 4. What can honestly be said to an IT director today

> On secure Tests, Retests, Corrections and practice tests, no answer key is ever sent to a student's device: the server issues each question with the key removed and is the only grader.
> In everyday lessons (Warm-Up, Classwork, Practice, Exit Ticket, Review and Recovery) the lesson file the browser downloads does contain the answers, because the device checks work instantly and keeps working offline; the server re-grades most submitted answers itself, but a student who reads that file can answer correctly, so lesson scores are practice evidence and the secure Test is the measure of record.
> We are moving the keys for Exit Tickets and quizzes to the server first, and can show the design and the tests that hold the secure side.

Two things must be true before saying it: changes 1 and 2 are made (otherwise "the server re-grades" overstates it), and change 3 is decided (otherwise the first sentence is true of the browser and still misleads).

## 5. Noticed on the way, not about keys

- **Modeling Lab.** A sweep reports that publishing rebuilds the private lab definition from a copy whose `evaluation` was already stripped, so the target may be empty and model accuracy may default to full marks. Not verified by me; look at one live `modelingLabDefinitions` document.
- **Recovery's unlock gate** reads `supportUsage`, `solutionViewed` and `attempts` as the browser declares them.
- **One Algebra 2 Path item with a constant key** returns its review at close; a later retention check on it could be answered from memory.

## 6. Method and limits

- `main` at `32a5b9b`. Four read-only sweeps of the code (ordinary lessons; Path and practice tests; live games; secure tests and Recovery), then the claims that matter checked by me: by reading the code, and for every "yes" in sections 1.1 and 1.2 by running it.
- Emulators only, under a `demo-` project id, with the production `firestore.rules` file copied unchanged. Made-up students and teacher. No production read or write. No deploy.
- Guard tests run on this checkout: 6 emulator suites in `tests/integration/` (114 tests), 5 files in `tests/rules/` (123 tests) and 15 files in `tests/platform/` (276 tests) from the table in section 2. All passed.
- Not checked: production flag values, whether deployed rules match this file, whether the `shadowAssignmentKeys` trigger is deployed, how many live graded sections hold a device-graded item, the contents of `responseDetail.partGrades` and `evidenceEvents` (both student-readable), and every tool allow-list in `pathToolContracts.mjs`.
- Counts labelled "sweep" in section 1.3 and the Modeling Lab note are another reader's and were not rerun.
