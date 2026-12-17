# What the platform records about a student's work: an inventory

**Date:** 2026-12-17
**Status:** read-only inventory, then proposals. **Nothing here is built.** Each capture proposed in part 3 changes what is written about students, so each is built, opened and merged only on the owner's yes by name, behind a switch that is off.
**Asked for by:** the owner, 2026-12-17, about 17:10 UTC, "recommendations from student data" (`docs/commercial/owner-decisions.md`, the entry of that time on the spine), through the district platform lead. It is the first of two deliverables; the design is `2026-12-17-recommendations-from-student-data.md`.
**Read at:** the product code of `3570fab0` (this lane's base). Every claim below names its file and line there. Claims were gathered by reading the code, then the ones that decide a ranking were checked again by hand (marked **checked**). One is an inference from the code that no test confirms; it is marked **inferred**.
**Reads with:** `docs/plans/2026-12-11-student-deletion-trace.md`, `docs/plans/2026-12-13-deletion-and-purge-state.md`, `docs/commercial/data-map.md`, the tenancy inventory (`tests/platform/tenancy/tenancyInventory.mjs`).

## The short version

**What the owner's recommendations need, and whether the platform has it today:**

| Needed for a recommendation | Assignments | My Math Path | Secure tests | Live Challenge (classic) | Rush and Graph the Line |
| --- | --- | --- | --- | --- | --- |
| Right or wrong, per question | yes | yes | yes | yes | yes, as counts |
| **The student's actual wrong answer** | **latest attempt only**, overwritten on each retry | **final attempt only**, as a description; earlier ones thrown away | final answer only (one attempt) | **never stored** (graded, then dropped) | every attempt, then **deleted after the game**; counts kept |
| **The step where a solve went wrong** | partly: step solver steps kept (last 80), but the wrong equation itself is not; embedded solvers keep no steps | no | no | no (a hash of the final line) | n/a |
| **What mistake a wrong choice represents** | **no**: options carry no misconception tag; codes exist only for some tool questions, and only on one grading path | **no** (never classified) | some codes for some tool items; choice parts never | no | a "which other feature was tapped" diagnosis, kept as counts |
| Attempts | yes | yes | one attempt by design | one per round | yes, as counts |
| Hints | **used or not** (true/false); how many and which stay in the browser | used or not | none (by design) | none | revealed or not |
| Time | one number per question (the largest reading), not per attempt | timestamps only; active time behind an off switch | first open and last save per item | per round, kept | per attempt, deleted |
| TEKS on the question | **optional**; a question without one moves no mastery | **always** | always | first key of the question | **none** (created with no standard) |
| The record carries its district | **no**: stamping is off as shipped (**checked**), and the per-attempt records are subcollections, which the stamp never reaches by design | same | same | same | same |

**The three gaps that matter most for recommendations,** in order:
1. **The first wrong answer is not kept** where it is most useful. On assignments the stored answer is the *latest*, which after retries is usually the right one; "the most common wrong answer" cannot be computed from it. On My Path and Live Challenge it is thrown away. **Data not collected now cannot be recovered later.**
2. **TEKS is optional on assignment questions.** A "TEKS gap" can only be reported for questions that carry one.
3. **Wrong choices mean nothing to the platform.** No multiple-choice option says which mistake it represents, and the misconception registry has no grade 6 to 8 codes.

**Secure tests are the exception:** the final answers are already stored, with TEKS. A test item analysis needs a report, not new capture.

---

## 1. What is recorded today, by mode

### 1.1 Ordinary assignments (warmup, classwork, practice, DOL, quiz, review)

**The path of one answer.** `src/QuestionEngine.jsx:1559` (`onGrade`) → `src/app/student/gradingControls.js` (`handleGradeSubmit` :103 queues an `ordinarySubmission`; `handleStepGrade` :373 queues a `stepSubmission` with `stepWork`) → the device's outbox (`src/platform/performance/durableActionOutbox.js`) → callable **`ingestStudentSubmissions`** (`functions/gradingFunctions.js:1054`) → `ingestOneSubmission` (:576) → `buildIngestedAttempt` (`functions/shared/submissionIngestion.mjs:542-948`), then one transaction writes the records below.

| Record | The answer | Every attempt or overwritten | Other fields | District |
| --- | --- | --- | --- | --- |
| `grades/{student}.gradesByAssignment[a][q]` (or `grades/{student}/responseDetail/{a}` when split, `functions/shared/gradeEntryStorage.mjs:49-59`) | `lastResponseKey` (`submissionIngestion.mjs:782`); `partGrades[].response`, cut to 240 characters (`functions/shared/attemptPolicy.mjs:581`) | **Overwritten each attempt** | status, attemptCount, totalAttempts, partialCredit, `timeSpent` (one number), lastAttemptAt, `supportUsage` (true/false flags), `stepGrades`, `algebraState` (`submissionIngestion.mjs:834-863`) | the grade document is only updated, never stamped |
| `grades/{student}/responseInspectionEvidence/{a}__q{i}` (`functions/shared/responseInspector.mjs:33-40`, **checked**) | the full submitted response, the grading trace (keys removed), the automatic result | **one document per question: overwritten each attempt** (**checked**). Not written for step submissions (`submissionIngestion.mjs:821`) | questionId, variantIndex, totalAttempts, answerKeyFingerprint | subcollection: never stamped |
| `grades/{student}/evidenceEvents/{key}` (`functions/shared/attemptEvidenceEvent.mjs:71-214`) | **no answer** | one per attempt: key = question instance + attempt number (:103-113, **checked**) | score, isCorrect, attemptNumber, partialCredit, misconception codes when found (:190-193), `alignmentKeys`, `questionSnapshot`, `supportUsage`, `occurredAt` | subcollection: never stamped |
| `studentSubmissionReceipts/{student}__{action}` (`gradingFunctions.js:963-978`) | no | one per delivery | disposition, capturedAt, issuedAt | top level: stamped once stamping is on |
| `studentResponseCheckpoints/{id}` (browser write, `src/app/student/studentOutbox.js:124-134`) | the latest draft | replaced on each revision | | only when the browser carries the district, off (`src/platform/district/browserCarriesDistrict.js:44`) |
| `studentWorkspaceDrafts/{student}__{a}` (`src/platform/persistence/workspaceDraftStore.js:15-31`) | tool and solver working state | latest per key; caps 120 entries, 16 KB a value, 400 KB a document (`functions/shared/workspaceDraftSchema.mjs:27-29`); over a cap stays on the device | | same |
| `grades/{student}/attemptSignals` (`src/platform/signals/attemptSignalWriter.js:50`) | no | per event | three kinds of signal, counts and positions only (`attemptSignalFacts.js:381-410`) | subcollection |

**By question:**
- **(a) The actual answer:** latest attempt only, in three places. No server record keeps every attempt's answer. A tool answer over 24,000 characters is stored as empty with `oversize: true` (`functions/shared/serverGrading/toolResponseContract.mjs:39-45, 157-170`).
- **(b) Steps:** only Step Algebra, MultiRelationAlgebra and LinearInterceptsOrchestrator send individual steps. They are kept in `stepGrades[]` (label, accepted, productive, equation before and after; `attemptPolicy.mjs:436-456`), last 80 only (`MAX_STORED_STEP_GRADES`, :19). **A rejected step stores the equation before, not the wrong equation the student wrote** (`functions/shared/serverGrading/stepAlgebraStepVerification.mjs:216-230`). Embedded solvers (systems workspace `src/tools/systemsWorkspace/AlgebraicSystemMode.jsx:431`, linear rewrite `src/tools/stepAlgebra2/RewriteLinearForm.jsx:227`, show-the-step `src/platform/supports/showTheStep/ShowTheStep.jsx:173`) pass `onStepGrade={null}`: no steps recorded.
- **(c) Choices:** the chosen option is stored as the part's response (latest only). **No option carries a misconception tag.** Authors may write `answerFields[].optionRationales` (one line of feedback per option, `src/platform/supports/feedback/oneTryChoice.js:51-62`) and question-level `misconceptions[{match, message}]` (`src/platform/contract/authoringIntentV5Core.js:220-240`); both are shown and not saved. Server classifiers cover some families and tools, none a choice question (`functions/shared/misconceptionClassifiers.mjs:136, 416, 933`). Codes are written only on the server-regraded path (`submissionIngestion.mjs:766-771`), not on the browser-graded path, step submissions, deadline auto-submits (`responseCheckpointFinalizer.mjs`) or the Modeling Lab.
- **(d) Attempts, hints, time:** attempts yes. Hints: **used or not** only; how many were revealed is in the browser (`src/platform/supports/supportUseMemory.js:88`) and which ones were read is in memory (`QuestionEngine.jsx:2205-2217`). Time: one ratcheted `timeSpent` per question (`recordOneQuestionProgress`, `gradingFunctions.js:1006-1047`); the evidence event has none.
- **(e) TEKS:** **optional**, under several accepted names (`functions/shared/questionMetadata.mjs:66-148`). It is even more optional than it looks: the advisory "No primary TEKS" message comes from `getQuestionMetadataIssues` (:214-217), and **nothing outside that file ever calls it** (third audit, checked by `grep`), so no screen shows the advisory at all. Only primary codes are copied into the evidence event (`attemptEvidenceEvent.mjs:100-102`); secondary and prerequisite codes are dropped. A question with no TEKS gives evidence with no key, which moves no mastery (`functions/shared/masteryScoring.mjs:98-100`).
- **(f) District:** none as shipped (**checked**: `stampNewWrites: false`, `functions/shared/districtTenancy.mjs:53`); subcollection records are never stamped by design (`districtTenancy.mjs:384-392`).

**Computed and then dropped (assignments):**
- The **difficulty and depth actually delivered** to the student, and why it was adapted: built in the browser (`gradingControls.js:235-253`), not in the envelope (`functions/shared/submissionEnvelope.mjs:375-407`); the server writes the template's values and `adaptation: null` (`submissionIngestion.mjs:914-927`).
- The **miss diagnosis**, the **rationale of the chosen option** and workflow **stage reasons**: computed on the device for display, never stored (`src/platform/supports/feedback/missDiagnosis.js:28-31`; `QuestionEngine.jsx:1610-1636`; `functions/shared/misconceptionStudentMessages.mjs:14-17` says "never stored").
- **Modeling Lab written answers** (hypothesis, justification, trial history): evaluated, not written; only scores and counts are (`functions/mathPathFunctions.js:3536-3567`, `functions/lib/labEvaluation.js:162-177`), **although the lab tells the student "Written reasoning remains available for teacher review"**. This is a defect in its own right, **confirmed live by the third audit** (row `4cc1e6a2` on `claude/lane-audit-three`) and now handled, as options, by the separate MASTERYSTEP lane.
- **A step overwrites the evidence of an attempt: a fault, confirmed and worse than first written, being fixed separately (MASTERYSTEP).** A step never counts as an attempt (`stepActionCountsAttempt` returns false, `stepAlgebraStepVerification.mjs:150`), the event key is the question instance plus the attempt count, and the write is a full `set` (`gradingFunctions.js:942-949`). The third audit confirmed it (row `4cc1e6a2`) and found it worse: **a step taken before attempt 1 is applied to mastery as attempt 1 with a score of 0, and the real attempt 1 is then never applied** (the mastery trigger runs only when the event is created). A separate lane is fixing it. **What remains for this inventory is its data consequence:** mastery already computed from such events is wrong for those questions, and correcting it needs a repair of existing mastery records (re-applying the real attempts), which that lane's fix must include or name.

### 1.2 My Math Path

One transaction in **`submitPathResponse`** (`functions/mathPathFunctions.js:3003-3407`):

| Record | The answer | Every attempt | Other |
| --- | --- | --- | --- |
| `grades/{student}/evidenceEvents/{…}` (:3266-3317) | **no** | yes | TEKS (`alignmentKeys`), question snapshot (family, type, difficulty, DOK), score, attemptNumber, supportUsage (hint, worked example, scaffold from the server; calculator, teacher help from the browser) |
| `pathSubmissions/{…}` (:3013, :3402) | the final attempt's answer **as a description** inside `recapJson` (`functions/shared/pathSessionRecap.mjs:200-244`), dropped if the recap is too long (:251-267) | yes (the result), but **the raw answer of a non-final attempt is used for grading and feedback (:3071, :3093) and thrown away** | grading, feedback text |
| `pathSessions/{id}` (:3237-3265) | no | | route (last 40), evidence by skill, `activeSeconds` only when its switch is on (off, `functions/lib/pathActiveTime.js:12-14`) |
| `studentMasteryProfiles/{student}` (trigger `updateMyMathPathMasteryFromEvidence`, :3608-3693) | no | **latest per question; at most 60 rows a skill and 1,500 a profile**, older rows folded into sums (`masteryScoring.mjs:56-57, 186-189, 266`) | |

- **Misconceptions: never classified on My Path.** Path items may carry authored `misconceptions[{match, message}]` (`functions/shared/pathSolutionSupport.mjs:72-80`), shown as feedback text only; **no current Path seed has any**. Path choice items are `{id, label}` only: grade 6, 7, 8 and Algebra I have 85, 80, 96 and 5 choice items, none with a rationale or misconception key.
- **TEKS: always** (a missing alignment blocks an item, `functions/shared/pathQuestionQuality.mjs:272`).
- **Time:** timestamps only; no issue time or per-item duration.

### 1.3 Secure tests (Test, Retest, Corrections)

| Record | The answer | Notes |
| --- | --- | --- |
| `examSessions/{id}/items/{instance}` (`issueSecureExamQuestion` :679 writes it at :765; `saveSecureExamDraft` :844 at :891) | latest draft only, overwritten | full issued item with TEKS, family, slot; `issuedAt`, `updatedAt` |
| `examSessions/{id}.responses[instance]` (`functions/lib/secureExamItems.js:366-406`) | **the final answer** (typed fields, tool state) | one attempt by design. Per-part verdicts are dropped; only score, isCorrect and misconception evidence are kept (:390-394). TEKS and slot copied in (:374-387) |
| `grades/{student}/evidenceEvents/{…}` on release (`functions/testCycleFunctions.js:1394-1404`) | no | no misconception evidence; unanswered items skipped |
| `testCycleCorrectionPlans/{record}` (:3049-3051) | **the correction answer is not stored**; a closed question is deleted from the plan (:3043) | student reflections are kept |
| `examIntegrityEvents` (`recordSecureExamIntegrityEvent`, :1021) | | tab switches, blur, copy/paste; three lock the test |

- **Choices:** stored as an opaque choice id, resolvable through the snapshot; **choice parts are never classified** (`functions/shared/correctionMissDiagnosis.mjs:56-57`). Authored per-item `misconceptions` in secure seeds are used for Corrections feedback only (`testCycleFunctions.js:3099-3117`).
- **No class item analysis for secure tests exists.** The Item Analysis tab (`src/TexasStandardsDashboard.jsx:331, 505-520`) reads assignments only. **The data for one is already stored.**

### 1.4 Live Challenge and Rush

- **Classic and Solver Race (`submitLiveChallengeResponse`, `functions/liveChallengeFunctions.js:4011`): the answer is never stored on the server.** It is graded and dropped (:4093, :4188-4215), by design (`src/platform/liveChallenge/challengeOwnAnswers.js:6-9`). The student's own device keeps it for their recap (8 games or 30 days). Solver Race keeps milestone depth and a hash of the final line, privately, then deletes it.
- **Rush (`submitGraphFeatureRushAttempts`, :4499) and Graph the Line (`submitLineGraphAttempts`, :4812):** every attempt is recorded with what was tapped or drawn and a diagnosis, in `liveChallengePrivate/{room}/players/{student}`. **The whole private record is deleted after the game** (:2618-2627, **checked**). What survives: per student, counts by feature, family and tier, and `wrongTaps[asked][tapped]` counts (`functions/shared/liveChallengeResults.mjs:370-460`).
- **Kept for the teacher:** `liveChallengeReports/{room}`, per round answered, missed, accuracy and standard, standards ranked weakest first, per-student accuracy (`liveChallengeReport.mjs:62-140`), shown in `GameReportTable.jsx`.
- **TEKS:** classic rounds keep the question's first key (:1133-1143). **Rush, systems, inequality and line rounds are created with no standard** (:399, 454, 505, 590); Solver Race items have none (`functions/shared/solverRace.mjs:14-24`). So these games move no TEKS evidence (except Graph the Line behind a switch).

### 1.5 Calculators and graphing tools

- **Whether a calculator was opened:** `calculatorUsed` on the attempt (`QuestionEngine.jsx:1364-1366`); it resets when the question remounts (:740, :940).
- **What was typed in the scientific calculator** (`src/components/CalculatorPanel.jsx`): memory only, never stored.
- **Graphing calculator lines:** sessionStorage only, at most 20 lines (`src/components/calculator/graphingLineMemory.js`), never sent.
- **Tools that *are* the question** (graphing, regression, systems, matrix): the final work is the answer (latest), and working state goes to `studentWorkspaceDrafts`.

### 1.6 Kept only in the browser

| What | Where | Sent? |
| --- | --- | --- |
| How many hints were revealed | `src/platform/supports/supportUseMemory.js:88-113` | no (only "used: yes/no") |
| Which hint texts were read | memory (`QuestionEngine.jsx:2205-2217`) | no |
| Every delivered attempt, in full | IndexedDB `mathmaster-student-actions`, store `retired`, **never pruned** (`durableActionOutbox.js:298`) | no |
| Calculator keystrokes; graphing lines | memory; sessionStorage | no |
| The miss diagnosis and option rationale shown | memory | no |
| Live Challenge classic answers | localStorage, 8 games or 30 days (`challengeOwnAnswers.js:25-45`) | no |
| Practice after the due date | memory (`gradingControls.js:155-167`) | no |
| Draft entries over the size caps | localStorage | no |

**Two privacy notes found on the way** (not capture gaps, but the owner should know): sign-out clears neither the drafts, the support-use records, the device outbox (with every attempt, never pruned) nor the database cache (`src/firebase.js:13-18`; `src/auth/authService.js:377-385`). On a shared Chromebook the next user's browser holds the previous student's work. The deletion trace already lists the cache as a gap (`2026-12-11-student-deletion-trace.md`).

### 1.7 Retention today

No student response record expires: `grades` and its subcollections, `studentWorkspaceDrafts`, `studentResponseCheckpoints`, `examSessions`, `examIntegrityEvents`, `liveChallengeReports` are kept until the student is deleted or the district's data is purged after its contract ends (`scripts/lib/districtDataMapNotes.mjs:47`). Firestore expiry is not used (`firestore.indexes.json`, `"ttl": false`). The only scheduled clean-ups are Ask my teacher (one school year), presence, spotlight frames and health counters.

---

## 2. What is missing, ranked by how much it would improve recommendations

| Rank | Gap | Why it matters for recommendations | Lost for good if not captured? |
| --- | --- | --- | --- |
| 1 | **The first wrong answer, and every attempt's answer, on assignments and My Path** | "Most common wrong answer" and "which students made which mistake" need the first try, not the last. | **Yes.** Every day without it is a day of answers gone. |
| 2 | **TEKS on every assignment question** (and secondary and prerequisite codes kept) | Without it, no TEKS gap for that question, and reteach cannot be matched to bank items. | Partly: TEKS can be added to old questions later, and old attempts then rolled up again, *if* the attempt record identifies the question (it does). |
| 3 | **What each wrong choice means** (a misconception code per option), **classification on My Path**, **grade 6 to 8 codes** | Turns "many chose B" into "many added instead of multiplied", which is what a reteach is chosen on. | Codes can be added to options later and applied to stored choices, *if the choice was stored* (rank 1). |
| 4 | **A test item analysis** (secure tests) | The most natural moment for a review; the data already exists. | No: reporting only. |
| 5 | **The step where a solve went wrong**, with the wrong line itself; steps from the embedded solvers | Separates "set up wrong" from "arithmetic slip at the end"; a different reteach. | **Yes.** |
| 6 | **Live Challenge: wrong answers in aggregate; a standard on Rush and Solver Race rounds** | Games are frequent and low-stakes; their wrong answers are a cheap, honest signal. | **Yes**, deleted after each game. |
| 7 | **Hints: how many and which; time per attempt** | Separates "needed two hints" from "got it alone"; time helps spot guessing. Lower value: noisy. | Yes. |
| 8 | **Delivered difficulty and why it was adapted** | Needed to compare like with like. | Yes. |
| 9 | **Modeling Lab written answers** | Needed to keep the promise the screen already makes; small value for recommendations. | Yes. |
| — | **Calculator keystrokes and graphing lines: recommend NOT capturing** | Little value for recommendations, real privacy cost, large volume. "Opened the calculator" is enough. | n/a |

---

## 3. How to add each missing capture (proposals; each behind an off switch)

**Rules that apply to every proposal:**
- **District from the first write.** The stamp never reaches subcollections by design. So every new record proposed here is a **top-level** collection, written only by the server, stamped at its first write (or, if the lead prefers subcollections, carries `district` explicitly; one or the other, decided once). **"Stamped at its first write" is true only once stamping is turned on** (`DISTRICT_TENANCY.stampNewWrites`, off as shipped). Turning on a capture switch before stamping is on would write records with no district, which then need the backfill. So **each capture switch may be turned on only after stamping is on**, and its writer refuses to turn on otherwise.
- **No new function where an existing one can carry it.** Each proposal names the existing function that changes.
- **Registered everywhere a student collection must be** (the tests enforce each): the tenancy inventory (`tests/platform/tenancy/tenancyInventory.mjs`, `tenancyInventory.test.mjs`); the data map notes (`scripts/lib/districtDataMapNotes.mjs`, regenerate `docs/commercial/data-map.md`; `districtDataMap.test.mjs`); per-student deletion (a seed in `tests/integration/studentDeletion/studentDeletionSeed.json` and a place in `STUDENT_QUERY_COLLECTIONS` or `STUDENT_DIRECT_COLLECTIONS` in `functions/lib/admin.js`; `studentDeletionCoverage.test.mjs`, the emulator suite); district export and purge (automatic from the inventory: `districtExport.test.mjs`, `districtPurge.test.mjs`); stamping (`districtStamping.test.mjs`); rules (server-only, with emulator cases).
- **Retention:** each new record says how long it is kept; recommended defaults below, the owner decides.
- **Switch:** one switch per capture, under a platform settings document (not a district feature: capture is how the platform works, and a district that does not want it is served by the deletion and retention paths). Off as shipped; turning one on is the owner's yes. **Its writer is a new root-administrator callable, `setStudentDataCaptureSwitch`** (one capture id, on or off, with an audit entry; refuses to turn on while stamping is off). The capture functions read the settings document once per request.

| # | Capture | Record | Existing function that changes | Size | Retention (recommended) |
| --- | --- | --- | --- | --- | --- |
| C1 | **Every attempt's answer**, assignments | new top-level `studentAnswerHistory/{student}__{assignment}__q{index}`: up to 10 attempts `{attemptNumber, response (≤ 2 KB, normalised), score, misconceptionCodes, chosenOption, occurredAt, hintsRevealed, elapsedSeconds}`; the first attempt always kept, then the latest 9 | **every path that records an answer on an assignment:** `ingestStudentSubmissions` (through `buildIngestedAttempt`); `finalizeStudentResponseCheckpoints` (deadline auto-submits); the bell-time paths `sweepStudentResponseCheckpoints` and `expediteCheckpointsOnSectionClose` (both feed the finalizer through `functions/shared/responseCheckpointFinalizer.mjs`); `applyWorkspaceDraftRecovery` (it goes through ingestion); Recovery and Section Recovery (`advanceSectionRecovery`, `resolveHeldSectionRecovery`, and Recovery Practice); and the teacher's grade overrides (`overrideStudentResponseGrade`, `overrideStudentAssignmentGrade`), which record an override entry beside the attempt, never a changed answer. **The key must include the variant**, `{student}__{assignment}__q{index}__v{variant}`, because a student may answer two variants of one question. | ≤ 22 KB a question; typically 1 to 3 KB | the school year, then reduced to the first attempt only, by a new scheduled function **`reduceStudentAnswerHistory`** (yearly, per district, after the district's year-end date); all deleted with the student or the district |
| C2 | **Every attempt's answer**, My Path | the same collection, keyed by session and question instance | `submitPathResponse` | same | same |
| C3 | **TEKS on every assignment question** | no new record: an authoring rule (Preflight blocks a question with no primary TEKS, with an "I'll add it later" that marks it), and secondary and prerequisite codes copied into the evidence event | no server function for the rule; `ingestStudentSubmissions` for the copy | a few bytes | as the evidence event |
| C4 | **Misconception per wrong option** | authoring: `answerFields[].optionMisconceptions {option: code}` in V5 and in Path seeds; grading stores the code on the evidence event (existing field) and in C1 | `ingestStudentSubmissions`, `submitPathResponse`, `submitSecureExamResponse` / `finalizeSecureExam`; the registry `functions/shared/misconceptionCodes.mjs` gains grade 6 to 8 codes | a code per attempt | as the evidence event |
| C5 | **Classify My Path answers** | evidence event (existing field) | `submitPathResponse` (call the existing `classifyMisconceptions`) | a code | same |
| C6 | **Test item analysis** | none new: a report read from `examSessions` | a new read-only teacher function (in the design's list) | none | n/a |
| C7 | **The wrong step** | `stepGrades[]` gains `equationAttempted` for a rejected step and a `firstWrongStep` index on the evidence event; embedded solvers send steps | `ingestStudentSubmissions` (and a browser change in the three embedded solvers, product code shown to the owner) | ≤ 200 bytes a step | as `stepGrades` |
| C8 | **Live Challenge wrong answers in aggregate** | `liveChallengeReports/{room}` gains, per round, the **top 5 normalised wrong answers with counts, only where at least 3 students gave it**; no per-student answer | the match finalization in `functions/liveChallengeFunctions.js` (writes the report at :2352-2395); `submitLiveChallengeResponse` keeps the normalised answer in the private record until finalization | ≤ 1 KB a round | as the report |
| C9 | **A standard on Rush and Solver Race rounds** | the round's `alignmentKeys` (catalogue change) | room creation in `liveChallengeFunctions.js` (:399, 454, 505, 590) | bytes | as the report |
| C10 | **Hints revealed and time per attempt** | `supportUsage.hintsRevealed` (a count and hint ids) and `elapsedSeconds` on the evidence event and C1 | `ingestStudentSubmissions` (envelope fields), `submitPathResponse` | bytes | as the evidence event |
| C11 | **Delivered difficulty** | the evidence event's `delivered` (difficulty, DOK, reason) | `ingestStudentSubmissions` (add to the envelope, `functions/shared/submissionEnvelope.mjs`) | bytes | same |
| C12 | **Modeling Lab written answers** | `modelingLabSubmissions` gains the written fields (≤ 4 KB) | `submitModelingLab`; **and a teacher view to read them** (in the Response Inspector), since storing them without a reader does not keep the screen's promise. **Or**, if not stored, the student-facing sentence "Written reasoning remains available for teacher review" must change. Either is the MASTERYSTEP lane's option to bring to the owner. | ≤ 4 KB | the school year |
| C13 | **Fault, being fixed separately (MASTERYSTEP):** a step must not replace an attempt's evidence. Kept here only for its **data repair**: mastery records already computed from overwritten events need re-applying (1.1) | none | (that lane) | none | n/a |

**Free text.** C1, C2 and C12 store what a student typed. That is student work the platform already stores for the latest attempt (the inspector) and already deletes with the student; it is not new in kind. It must never go to an outside AI provider (the design's rule), and C8 stores only answers given by at least 3 students, never one student's.

**What the deletion, purge and export paths must then cover:** `studentAnswerHistory` (with a `studentId` field, so it joins `STUDENT_QUERY_COLLECTIONS` in `functions/lib/admin.js`), with a seed in the deletion suite; **combining two accounts** (`combineStudentAccounts`, `functions/accountsFunctions.js:3741`): **recommended, the history moves** to the kept account (its records rewritten to the kept student id), because it is the same student's work and a recommendation that saw only half of it would be wrong. **This differs from today's practice**: mastery profiles and CCMR plans stay with the old account when accounts are combined. So it is stated here as a choice for the owner: move (recommended), or stay as mastery does; **class moves** (`reauthorizeStudentRecords`, `functions/accountsFunctions.js:120`) must update who may read it; **the pre-production reset** (`preproductionResetPreview` and its control, `functions/accountsFunctions.js:2248-2341`) must clear it; the export includes it automatically once it is in the inventory; the new fields on existing records go with those records. The C8 aggregates name no student and are not per-student data, but a count of 3 in a class of 4 can still point at a student, so the design's minimum group size applies when they are shown.

**New server functions these captures need** (named for the owner): `setStudentDataCaptureSwitch` (the switches' writer) and `reduceStudentAnswerHistory` (the yearly reduction). Every other capture changes an existing function, named in the table.

**Order recommended:** C13's fix is with the MASTERYSTEP lane; then C1 and C2 together (the loss is daily), C3, C4 and C5, C6, then the rest. C1 is the one to show the owner first. **None can be turned on before stamping is on.**

---

## 4. Checks this inventory did not run

- No test was run against a real project or the emulator; everything is from reading the code.
- The step overwrite (1.1) is an inference; a lane should write the test that confirms or refutes it.
- Sizes are estimates from the field caps in the code, not measured from production.

## A known fault window in mastery evidence (added by the lead, 2026-12-17)

From 14 September 2026 until the mastery fix is released, a step submission or a replaced question on an ordinary (non-secure) assignment could take the place of the evidence for a student's first answer. Mastery profiles, mastery history and the evidence documents written in that window can be wrong, mostly lower than the student earned. The owner's decision is that this data is not repaired; the fresh-start purge removes it. Any analysis, report or AI feature that reads mastery data from that window must treat it with care or leave it out. The fault and the plan on file are in `docs/plans/2026-12-17-mastery-step-evidence-repair.md`.
