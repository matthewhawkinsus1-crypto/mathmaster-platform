# Builder audit lane: record

Writer: the builder lead's audit lane (branch `claude/lane-builder-audit`). Reads other lanes' work and records a verdict. Fixes nothing.

## State

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| `docs/plans/2026-12-19-grades-6-8-tools-and-live-challenge-review.md` on `claude/lane-grades-6-8-review` | `348bc125` | **RETURN** (superseded by the re-audit at the end) | Closed by the second version, apart from my own withdrawn finding. |
| Same page, second version | `c19af95e` | **TAKE WITH CHANGES** | Three small changes under "Changes owed" in the re-audit. |

Evidence is read from `origin/main` as fetched on 2026-12-19. Page line numbers are lines of the page at `348bc125`. Nothing was run except small read-only scripts on the question files.

## What holds

- 27 registered tools: `src/tools/toolCatalog.js` has 27 `label:` entries. Right.
- 8 Live Challenge modes: `functions/shared/liveChallengeModes.mjs` defines Standard, Solver Race, Graph Feature Rush, Inequality Rush, Systems Rush and three Graph the Line modes. Right.
- Question totals 237, 212 and 227 (`seed/pathQuestionBank/grade{6,7,8}_pathQuestionBank_seed.json`). Right.
- 140 content standards (52, 43, 45): `functions/shared/texasMiddleSchoolStandards.mjs` holds 161 rows, 21 of them `process` and 140 `content`. Right.
- All 140 page rows: code present, text matches the repository text (start of the sentence, as the page says "cut short"), question count equals the count of bank questions with `alignmentKeys` `texas:<code>`. I checked every row by script; there are no count or text differences.
- Verdict totals 83 / 45 / 12 and the per-grade totals add up as stated (29/16/7, 29/11/3, 25/18/2). The gap lists add to 45 in-part standards (10+10+6+4+4+3+4+2+2).
- The 12 "not covered" standards have no question in the grade files, and no question text on those subjects exists under another code (keyword search of every prompt for credit, debit, checking, budget, net worth, college and the like found only 6.14C, 8.12B, 8.12C and 8.12G).
- "36 to 42 context questions per grade" (page line 112): 42, 38 and 36 by `representation: context`. Right.
- Files the page names exist: `courseCalculatorRule.mjs`, `courseCalculatorSwitch.js` (`COURSE_CALCULATOR_RULE = true`, line 17), the switch-ledger note, `courseCalculatorRule.test.mjs`, `InequalityNumberLine.jsx`. The "8.2C is the owner's to add" note is at `functions/shared/courseCalculatorRule.mjs:30`.
- The STAAR section: every policy statement about TEA is marked "to be checked" (page lines 306 to 313, 381, 413 to 414), or is the owner's words (line 285). Line 306's "calculator allowed on grade 8, reference chart on grades 6 to 8" is marked. I found no unmarked memory claim about TEA. The standard 8.12B "using an online calculator" is in the repository text (`texasMiddleSchoolStandards.mjs:168`).

## Owed (findings)

### 1. FALSE headline: grade 6 to 8 students do meet registered tools today (page lines 7, 24, 58, 68, 300, 324, 370)

The page says no grade 6, 7 or 8 student can plot, build, or draw on a number line "because every one of the 27 registered tools is listed for Algebra I and Algebra II only", and that no tool is in the grade 6 to 8 question files (line 68).

Evidence against:

- The course list in the catalog is advice, not a gate. The only code that reads `.courses` is `src/platform/contract/authoringContract.js:98` (prints it into the authoring prompt) and `src/dev/MathToolsLab.jsx:137` (shows it in a dev lab). Nothing in `src/tools/toolRegistry.js`, `src/platform/question/drawnQuestionKind.js` or `algebraWorkspaceRoute.js` tests a course. The page said it did not trace this (line 24, line 418); the answer is that it does not gate.
- The grade 6, 7 and 8 bank files hold 22 active questions whose `type` field names a registered tool (the page read `responseFields` and missed this field):
  - grade 6: 5 `intervalNumberLine` (all 6.9B).
  - grade 7: 4 `intervalNumberLine` (7.10B), 3 `stepAlgebra` (7.11A), 2 `functionInvestigation` (7.4A and 7.7, "graph-point").
  - grade 8: 5 `functionInvestigation` (8.4B "plot-proportional", 8.4C "graph-slope", 8.5A "graph-model", 8.5B "graph-line", 8.5I), 1 `relationMapping` (8.5G), 1 `stepAlgebra` (8.8C), 1 `systemsWorkspace` (8.9 "Graph both lines and identify their intersection").
  - Example prompt: `mm_gen_6_6_9B_greater-than` "Graph the solution x > a on the number line." The Path player carries the tool by `pathToolId` (`src/components/student/PathSessionPlayer.jsx:34, 380, 579`).
- Consequence for the rest of the page: the short version, the inventory heading "Courses today", section 3's "if that tool were offered to grade 6 or 7", and the Graphing "reuse for grades 6 to 8: add the grade courses" row (line 324) are all built on a gate that does not exist.

What the page must say instead: which tools already reach which grade through the bank; that the catalog list is advice only; and that opening a tool "to a grade" is a question of authoring and grading, not of a course list.

### 2. Calculator consequence the page missed (page lines 295 to 303)

Three of the tools now reached by grade 6 and 7 questions are not the ones the page calls safe. `functionInvestigation2` has `supportsCalculator: true` (`src/tools/toolCapabilities.js`, the `functionInvestigation2` row) and is in the grade 7 bank (7.4A, 7.7). The page's table lists it nowhere in section 3. The page should say whether the no-calculator rule reaches a calculator that lives inside a tool. I did not trace that; it is owed. `systemsWorkspace` (`supportsCalculator: true`) is in grade 8 only, where the rule does not apply.

### 3. Four coverage rows are contradicted by the questions (page lines 138, 161, 216, 244, 245, 247, 248, 267, 190, 207)

I read the actual questions for 18 standards (12 asked for). Rows that fail:

| Page line | Standard | Page says | Questions say |
|---|---|---|---|
| 161 | 6.9B | "Student cannot draw a solution on a number line [C]" | 5 of 5 questions are `intervalNumberLine`: "Graph the solution x > a on the number line" |
| 216 | 7.10B | Same | 4 of 5 are `intervalNumberLine`: "Solve ... and graph the solution on the number line" |
| 245 | 8.4B | "cannot graph lines" | `mm_gen_8_8_4B_plot-proportional`: "Plot the origin and the point where x = ..., then give the unit rate" (`functionInvestigation`) |
| 267 | 8.9 | "cannot graph lines or find where they cross" | `mm_gen_8_8_9_workspace-intersection`: "Graph y = ... and y = ... and identify their intersection" (`systemsWorkspace`) |
| 247, 248 | 8.5A, 8.5B | "cannot build a table or graph from a situation [B]" | `graph-model` and `graph-line` are graph questions in `functionInvestigation`; graph construction is partly met, table construction is not. |
| 190, 207 | 7.4A, 7.7 | Same | One `graph-point` question each, `functionInvestigation` |

Consequence: gap C ("place on a number line", page line 364) is 4 standards on the page; 6.9B and 7.10B are met in part by a real tool, leaving 6.2C and 8.2B. Gap A is 10 standards but at least 8.4B and 8.9 are partly met. The ranking and "cheapest first step" (lines 328, 373) must be redone.

Rows I checked that hold: 6.10A (5, typed), 6.2D (5, typed), 7.11A, 6.11 (5; "enter its ordered pair" from words, no plotting, so "cannot plot" holds for grade 6), 6.4E and 6.3C (numeric answers only, so "no model to build" holds), 7.6A (counts outcomes, does not build a tree: holds), 8.11A (reads a described scatterplot: holds), 8.10A (holds), 8.2B (numeric/choice: holds), and the four "not covered" rows 6.14A, 6.14G, 7.13C, 8.12F (zero questions: hold).

### 4. How "Covered well" was decided is not a sound rule (page lines 9, 99, 103)

The rule stated is "a typed or choice answer is enough to show the skill". The question counts do not decide it (every standard has 5 or 6 questions, so the count column cannot separate anything). The verdict is the author's reading of the verb, and the verb is applied unevenly:

- "model and solve" is "covered well" for 6.10A (line 163), 7.11A (218), 8.8C (265), but "model" is "in part" for 6.3C, 6.8B, 7.8A and 8.6B. 6.10A's questions are "Solve x + a = b": a typed answer, no model made.
- 8.10D "model the effect on linear and area measurements of dilated shapes" is "covered well" (line 271). Its questions: "A segment of length L is dilated by factor k. Find the image length." That is a computation, not a model.
- 7.12A "compare two groups ... using comparative dot plots or box plots" is "covered well" (line 221). Its questions give the medians or quartiles in words ("Box plot A has median a and B has median b. Which group has the larger center?"); no plot is shown or read.
- 8.5C "contrast bivariate sets of data", 6.4C, 6.4D "give examples" and 6.2E "extend representations": typed or choice answers recognise, they do not "give" or "contrast". Marked "covered well" with no note.
- The page's own warning (the task statement's: "represent", "model", "construct" are not met by a typed answer) is applied in the "in part" rows and dropped in these.

A teacher reading "83 of 140 covered well" would take it as a measure of coverage. It is a count of rows where the author judged a typed answer sufficient. Owed: restate it as "answer type suits the verb" and list the rows whose verb is "model", "compare using", "contrast" and "give examples" for a second look; or drop the headline figure.

### 5. Inventory gaps (page lines 56 to 73, 24)

- Line 24: "every tool says yes [to assessment] except Solution Review". `src/tools/toolCapabilities.js` has three tools with `supportsAssessmentMode: false`: Open Sort Board, Constraint-Based Function Builder and Solution Review. The page then recommends reusing Open Sort Board for Venn sorting (line 377) without saying it cannot be used in an assessment.
- Possible student tools absent from the list 1b, found by file name only (not opened): `src/components/assessment/AssignmentReferenceSheet.jsx`, `src/components/assessment/SatReferenceSheet.jsx`, `src/GraphAnalysis.jsx`, `src/QuestionVisual.jsx`. The page says there is no grade 6 to 8 reference sheet (line 70, 306); `AssignmentReferenceSheet.jsx` needs reading before that is said.
- Live Challenge (lines 8, 79): "cannot start any mode" holds for the screen only (`LiveChallengeTeacher.jsx:347` lists classes whose course is algebra1 or algebra2). The server does not refuse a grade class: `functions/liveChallengeFunctions.js:870` maps any other course to algebra1 (`challengeCourseId`, lines 150 to 154). Say "not offered", not "cannot reach".

### 6. Recommendations: cost and territory (page lines 318 to 397)

Every option is costed small, medium or large. None names the file it needs, and several need files the builder lead may not change without the integrator (`two-leads.md`, "Territories"):

- Any new or changed tool needs a grading row and a server grader. `functions/shared/serverGrading/gradingManifest.mjs` (lines 12 to 17, 37 to 92) fails `tests/platform/serverGradingCoverageGate.test.mjs` if a catalog tool has no row. So these need the integrator's side cut and audited: a Graphing shapes mode (gap 1, line 325), a Linear Table Workbench build mode (gap 3, line 348), a Number Line point mode (gap 5, line 370), a new Models tool (gap 2, line 337), a new Data Displays tool (gap 4, line 360), a spinner and dice tool (gap 9, line 389). "Small to medium: add the grade courses" (line 324) is wrong in a second way: adding courses to the catalog changes advice text only (finding 1) and costs nothing but changes nothing.
- Gap 8 (line 385) says it touches grading. Right, and named. A teacher-scored response also needs teacher-side screens and a record, none costed.
- Live Challenge for grades 6 to 8 (line 397): "carry the real course to the server" is `functions/liveChallengeFunctions.js:150 to 154, 870`; the page costs it "medium". The Standard Challenge's secure grading and the rushes' answer-checking sit under the grading territory; whether the change reaches them is unchecked (the page says so at line 419). Owed: name the files.
- Financial-literacy questions (gap 7): the bank seed files and the `functions/seeds/pathQuestionBank/` copy must stay equal; the page says the copy matches (line 17) but gives no step to keep it so.
- Every option adds a switch; `docs/plans/switch-ledger/on-main/` is in the integrator's territory and no option names its ledger row.
- First-load bytes: none costed (line 422), which the owner's rules require before any build.

### 7. Smaller points

- Line 12 and line 104: "readiness or supporting" is "to be checked" for every row, but the ranking (line 316) still orders gaps; it says so. Fine.
- Line 306 and 11: "Grade 8 is not covered by the rule" is a code fact; fine.
- Line 17: the page did not read the grade 6 to 8 `legacy` and `drafts` files; unchanged by this audit.

## Mislead check (item 6 of the brief)

A teacher reading the short version would:

1. Believe grade 6 to 8 students have no tool at all, when 22 of 676 questions open one (finding 1).
2. Read "83 covered well" as 59 percent coverage (finding 4).
3. Be told students "cannot draw a solution on a number line" for 6.9B and 7.10B, which they do in the Number Line and Intervals tool (finding 3).
4. Assume Live Challenge is blocked for these classes everywhere; it is blocked on one screen (finding 5).

## Verdict

**RETURN.** The inventory counts and the TEKS table are right and need no change. Redo: the "no tools reach grades 6 to 8" claim and everything built on it (findings 1 and 2), the rows in finding 3, the "covered well" rule (finding 4), the inventory points (finding 5), and the territory and cost naming (finding 6). Then re-audit.

---

# Re-audit of `c19af95e` (second version)

Page line numbers below are lines of the page at `c19af95e`. Evidence is `origin/main` as fetched 2026-12-19. The review lane asked for this re-audit by message.

## My own error, withdrawn

Finding 5 in the first record said three tools are not assessment-allowed. That was wrong. I read `src/tools/toolCapabilities.js` with grep and missed that it re-sets `openSortBoard` and `constraintFunctionBuilder` to true after the first object. Evaluating the module with node gives exactly one false, `solutionReview2`, out of 27. The review lane is right.

## First-version findings: closed

1. Tools reach grades 6 to 8: closed. The page now says 22 active questions open a tool (Number Line and Intervals 9, Function Investigation 7, Step by Step 4, Mapping Diagram 1, Systems Workspace 1). I re-ran the count and got 22. The "Tool in a question" column for all 140 rows equals the bank count.
2. Calculator in a tool: closed. The page says Function Investigation's `supportsCalculator` flag does nothing today and raises it as an owner question. Nothing under `src/` or `functions/` reads that flag outside `toolCapabilities.js`.
3. Contradicted rows: closed. Each shows its tool count and is "in part" where the tool is in some questions only.
4. "Covered well" rule: mostly closed (change 2 below). The headline is now "answer type suits the verb" and says it is not a measure of learning.
5. Inventory: closed. The reference sheet, `GraphAnalysis`, `QuestionVisual` and the Live Challenge server fact are stated.
6. Costs and territory: closed. Section 4 names files per option and marks the grading row and server grader as the integrator's. `graphing2` is wired to Path and `linearTableWorkbench` is not (`functions/shared/pathToolIds.mjs`, `pathToolContracts.mjs:790`), as the page says.

## Re-checked and right

- Totals 71 suits, 57 in part, 12 no questions, and the per-grade splits. A script over all 140 rows found every code present, every sentence a prefix of the repository text, and every question count and tool count equal to the bank: zero differences.
- Gap tallies by bracket letter add to the 57 in-part rows (A 5, B 7, C 2, D 3, E 10, F 9, G 2, H 7, K 12).
- No question carries `figure` (0 of 676). 67 carry a table and 1 carries ordered pairs.
- Every TEA statement in the STAAR section is marked "to be checked" or is the owner's words (page lines 312 to 317).

## Changes owed

1. **Page line 19, "No question shows a picture."** Seven Function Investigation questions carry a `graph` and `functionSpec`, and one Mapping Diagram question carries `pairs`, so a student does see a graph or a mapping. What is true is that none uses `figure` and none shows a data plot. Reword it.
2. **Two rows break the page's own rule (rule at lines 153 to 160).**
   - 7.10B (line 282) is "Suits" with the tool in 4 of 5 questions. The fifth is typed, so by the rule it is "in part". 6.9B (5 of 5) is correctly "suits".
   - 6.4C (line 206, "in part") and 6.4D (line 207, "suits") share the verb "give examples". Make them agree.
   - The rule does not say where "describe" falls. 7.5B, 8.6A and 7.6E are "suits" with no note, and so is 7.12C ("compare two populations"). State the side.
   - Each of these can move the 71 and 57 totals on lines 22 and 183.
3. **Kind (b) option, line 388: "the answer stays typed, so no new grader".** The question schema sits under `functions/shared/`, and `pathToolContracts.mjs` calls itself every Path tool's contract and grader. Say whether a new given-material kind touches the integrator's grading files, or mark it "to be checked with the integrator".

None of these changes the direction of a recommendation.

## Verdict on `c19af95e`

**TAKE WITH CHANGES**: changes 1, 2 and 3.

---

# Re-audit of `9340a693` (third version)

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| Same page, third version | `9340a693` | **TAKE** | Nothing |

Checked against `origin/main` and the bank files, 2026-12-19:

- Script over all 140 rows: every code present, every sentence a prefix of the repository text, every question count and tool column equal to the bank. Zero differences.
- Totals 67 suits, 61 in part, 12 no questions. By grade 25/20/7, 23/17/3, 19/24/2. The page's line 191 matches the rows.
- Gap tallies from the bracket letters: A 5, B 7, C 3, D 3, E 10, F 9, G 2, H 8, K 14. They add to 61. The page's section headings agree (K 14, A+B+C 15, F 9, E 10, H 8, D 3, G 2, I 12).
- Change 1: the picture sentence (page line 21) now names the eight tool questions that show a graph or a mapping.
- Change 2: 6.4C and 6.4D both "in part"; 7.10B "in part" (tool in 4 of 5); 7.6E and 8.6A "in part"; the rule (lines 162 to 164) now places "describe", "compare" and "give examples". 7.5B and 7.12C stay "suits" with a stated reason, which the rule allows.
- Change 3: kind (b) (page line 393) names the files and marks the grading question "to be checked with the integrator".


---

# Audit of the student view design check (`597b6f79`)

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| `docs/plans/2026-12-19-student-view-build-design-check.md` on `claude/lane-student-view-build` (base `main` `10052c787`, still the head of `origin/main`) | `597b6f79` | **TAKE WITH CHANGES** | Seven changes (C1 to C7) below. None needs a different design; C1 and C2 are claims on the page that are false as written. |

Page line numbers are lines of the page at `597b6f79`. Evidence is `origin/main` at `10052c787`. Checklist: the design list in `two-leads.md` ("Before any build lane starts").

## 1. The switch

### 1a. "Off is byte for byte `main`": reproduced, but only for one shape of the fold (page lines 18, 84 to 88)

I built `main` at `10052c787` in a scratch worktree (installed with `npm ci`; deleted afterwards, nothing committed), with the stamp fixed as the page says (`VITE_MATHMASTER_GIT_SHA=000000000000`, `VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z`).

| Build | Result against `main` |
|---|---|
| `main`, built twice | `diff -r`: identical. The build is deterministic. |
| Fold written **inside** `renderStudentIdentityShell`: a module-level `lazy(import())` under `globalThis.__NEW_STUDENT_VIEW__`, and the existing `return (...)` turned into `const today = (...)` followed by `return globalThis.__NEW_STUDENT_VIEW__ && !preview ? <Suspense ...> : today`; define in `vite.config.js`; switch `false` | **`diff -r`: no difference in any file.** The page's claim is reproduced. |
| Fold written as a **wrapper**: the original function renamed `renderStudentIdentityShellToday` and a new `renderStudentIdentityShell` calling it | **Not identical**: the App chunk and, through the names in the manifest and preload lists, most hashed files differ. |
| Plain imported constant `NEW_STUDENT_VIEW = false`, no define | `StudentFrame-*.js` is emitted as a file of its own. The page's claim (lines 80 to 82) is reproduced. |
| Fold on, switch `true` | The app file grew 201 bytes and 40 bytes gzip -9 (94,726 to 94,766). The page says 206 and 48; close, and both are from a stand-in frame. |

So the proof holds, and it depends on where the fold is written. The page says only "the fold, in `renderStudentIdentityShell`" (page line 245) and never says the function must not be renamed or wrapped. **C1:** state the shape (the fold sits inside the function, at its return, with no new function and no rename) and make the platform test of page line 95 assert it; otherwise a natural implementation loses byte-identity and slice 1a's proof fails for a reason unrelated to the design.

I did not run `budget:exact`, so I cannot confirm the page's "193 first-load files, 690.5 KB" figures; they are not contradicted.

### 1b. Is a build constant the right switch? Does it meet the owner's rule?

- **"Behind a switch that is off; nothing changes for the current district":** met as shipped. Off, the build is `main`'s byte for byte (above), the ledger has a row, and `tests/platform/switchLedger.test.mjs` (lines 16 to 18, 43) finds any top-level `const NAME = true|false;` in `src/` and fails until a ledger row exists. A build constant is also this repository's established form: `BROWSER_CARRIES_DISTRICT`, `QUERIES_ASK_BY_DISTRICT` and `COURSE_CALCULATOR_RULE` are all folded by `vite.config.js` `define` (lines 49 to 53).
- **What it does not give:** an exposure control. Turning it on is a build change and a release (the owner runs releases), and it turns the view on for **every student in every district at once**. There is no way to show it to one class, to one school, or to staff first, and no way back for a class that has trouble except the per-device `?classic=1`. A pilot, which the plan itself recommends (page lines 293 and the plan's risk 7), needs a second gate that this build does not have. The page says so in question 1 (page line 293) but leaves the gate to the integrator "before it is turned on", after the build is finished.
- **What a runtime gate would cost, by option:**
  1. *District feature* (`functions/shared/districtFeatures.mjs`, `districtProfileData.mjs`, readiness and record rules): the integrator's files; and the browser's copy in `src/platform/district/districtProfile.js` adds bytes to every teacher's first load (page line 52, which cites that file's own header). Largest cost and the longest wait.
  2. *Class field the teacher sets*, read from the classes App already loads: a write path and a rule (the integrator's `firestore.rules`) and a teacher screen. Medium.
  3. *Device opt-in per student*, as the teacher view has it (`src/platform/teacher/nextView/teacherViewPreference.js`: a `localStorage` key carrying the user id, `on` or absent, no function and no rule): no integrator file, about one `getItem` in the fold, no server. It is what the demo harness already does with `&studentView=new` (page line 68). It lets staff and a named set of Chromebooks see the new view on the real site before any class does. The plan rejected "a student chooses" (page line 228); this option is "a teacher or tech sets the device", not "the student chooses".

**Recommendation to the lead.** Keep the build constant: it is the only form that gives byte-identical-when-off, and the code can then ship to production dark. But do not let the build constant be the only exposure control. Put a runtime read in the same one-place fold, `NEW_STUDENT_VIEW && deviceOptIn(user)` (option 3, no integrator file), so that the constant can be released `true` and the new view still shows to nobody until a device opts in; and ask the integrator now for the district or class gate (option 1 or 2) as a named, separately costed piece that must be on `main` before the owner is asked to turn the view on for a class. Without this, "off" and "on for every student in the state" are the only two states. **C2:** add the device gate to slice 1a, or say plainly in the design that the first turn-on is all students and the owner must be told that.

### 1c. Fold on: two failures the page does not cover (page lines 103, 217, 220)

- **Frame file fails to load.** The page says the shell "keeps drawing today's view" on failure (line 217). `React.lazy` does not do that: the `Suspense` fallback shows only while loading; a rejected import throws to the nearest error boundary above it. The frame's own error boundary (line 220) is inside the file that failed. Unless an outer boundary sits at the fold with today's shell as its fallback, a student on a flaky school network gets whatever boundary `App` has. **C3:** put an error boundary around the lazy frame at the fold, outside it, falling back to `today`; and test it by making the import reject.
- **Remount when the frame arrives.** `studentShellViews.jsx` says its functions are "plain functions that return what App draws: not components, so React sees the same tree in the same place". With the fold on, the fallback is `today` at one tree position and, once the file arrives, `<NewFrame>{today}</NewFrame>` at another, so React unmounts and remounts the screen inside it. A student part-way through typing an answer on the first screen draw loses the draft. The window is short but real. **C4:** state it, and in slice 1b test that the question's state survives the switch from fallback to frame (or load the frame before the first student screen draws).

## 2. "No server function, no record but two device-only settings, none of the integrator's files": disproved in one place, confirmed in the rest

- **Disproved (page lines 22, 211 to 213, 219 to 220).** The frame's error boundary "leaves a note in the device's diagnostics (`clientDiagnostics.js`)". `recordClientDiagnostic` (`src/platform/runtime/clientDiagnostics.js:75`) does three things: writes `mm:client-diagnostics` to `localStorage` (a third device setting), and, when the device is online and the failure is not a chunk-load, hands a detail (kind, source, screen path, message, and for a question boundary `assignmentId` and `questionId`) to `crashReporter`, which calls the server function **`reportClientCrashes`** (`src/platform/runtime/crashReporter.js:47 to 50`, `functions/platformFunctions.js:55`, which stores a platform-health count through `withCallerDistrict`). So the build does call an existing server function and cause a server record, and the page's "called, unchanged" list (line 213) omits it. It is an existing function behind existing limits, and the teacher view does the same; the fix is to name it. **C5:** add `reportClientCrashes` and `mm:client-diagnostics` to the lists in section 6, and say what a frame crash sends (no question ids, since the frame is not a question boundary).
- **Territory (page section 7).** I tried each file against the list in `two-leads.md`. `vite.config.js`, `index.html`, `public/`, `src/app/student/**`, `src/components/student/**`, `docs/plans/switch-ledger/src/**` and the ledger page are not on it; the page says the same. `ciAreas.mjs` already globs `src/**` and `tests/browser/teacherWorkflow/**`, so no area edit is forced. The one `.github/workflows/student-teacher-journeys.yml` step is correctly marked as the integrator's cut (the file exists). The grader components, `QuestionEngine.jsx`, rules and `functions/` are read only. Confirmed.
- **Switch ledger.** Records exist at `docs/plans/switch-ledger/src/app/student/studentShellViews.jsx.json` (71 `src/` records on `main`), so the new records follow a real pattern. Confirmed.

## 3. The page's corrections

- **Restroom pass not on `main`:** confirmed. `git grep -i restroomPass` on `origin/main` finds nothing in `src/` or `functions/`; it is on `claude/district-platform-phase2` (`WorkAtAGlance.jsx:51`, `RESTROOM_PASS_MAY_ASK = false`).
- **#821:** confirmed. `latePassCandidates.js:53 to 57` reads the class policy through `latePassPerAssignment`, and `App.jsx` passes `loadPolicy` (`loadLatePassClassPolicy`).
- **#832:** confirmed. `FinishLatePass` is at `StudentRewardsCenter.jsx:120`, `LatePassCard` at `:165`, drawn with `LATE_PASS_FINISH` (`functions/shared/latePass.mjs:105`, `false`).
- **"Hide grade":** confirmed. `StudentGradeCenter.jsx:563` is `useState(false)`; Home's "Grade so far" (`StudentDashboardView.jsx:236, 415`) has no hide. The claim "hidden once, hidden everywhere is new" is right.
- **#835 / #819:** the provider at `studentShellViews.jsx` (`CourseRuleContext.Provider`, inside the shell) is real, and a fold that wraps the shell's output keeps it, as the page says.

## 4. The four later features' slots (page section 4)

- **Restroom timer, calculator techniques:** each lands once: the starter stays in `WorkAtAGlance.jsx` (lazy on `StudentDashboardView.jsx:41`), the calculator stays at `QuestionEngine.jsx:4208`. Consistent.
- **Answer history:** the page calls #843 "capture only" with a deny-all rule. Confirmed against the pull request (`allow read, write: if false`, two functions `setStudentDataCaptureSwitch` and `reduceStudentAnswerHistory`, neither a read). What the page does not say is that **#843 is still open and not merged** (`claude/pr-answer-history`; `git grep studentAnswerHistory` on `origin/main` finds nothing). **C6:** say so; the slot is for something that has neither a read path nor a design, so slice 3 must not draw an "Earlier tries" place that can only ever be empty without saying it is a placeholder (a student would see an empty heading).
- **Goal setting:** one slot, not approved; as the page says.

## 5. Phones, Chromebooks, accommodations, failures

Concrete: the three screen sizes, the `em` breakpoints, high contrast, large text, no-countdown, reduced motion, keyboard order, landmarks, the full-screen request on the whole page, the managed-Chromebook limit stated as untested. Not concrete, or missing:

- **Accommodations the page leaves out** (`src/studentSupport.js:99 to 125`): `declutter` (`declutter-ui`), `visualChunking`, `disableIdleTimer`, `textToSpeech`, `translationLanguage` (the Language tools tray), `keyboardAccess`, `graphPaper`, `algebraAutoApply`, and `inclusion`, which turns on high contrast, large text, declutter and no-countdown together for every inclusion student. A new frame (rail, chips, live bar, notice row) is exactly the kind of added clutter `declutter` exists to remove, and `QuestionEngine.jsx:1227, 3433, 3457` already branches on it. **C7:** add a sentence per accommodation in the list: either "the frame does nothing differently" with a reason or what it does. Say what an `inclusion` student sees in the frame (every one of the four at once).
- The idle timer and the live Warm-Up bar: not mentioned together with `disableIdleTimer`.
- Failure cases are concrete for an offline student (today's outbox), refused calls and a half-finished write, and weak for the frame itself (1c above).

## 6. Slices

- **Auditable alone:** 1a (fold only), 2a (the move), 2b, 2c, 3, 4 each are. 2a is honestly marked as the one that loses byte-identity (page line 90).
- **Too big for one audit:** 1b holds the rail, top bar, bottom bar, Up place, full screen, More sheet, notice row, `?classic=1`, the error boundary and the layout hook, with nine named tests. Two slices (the frame without full screen and the boundary; then full screen, More and the notice row) would each be readable.
- **Rest on a stand-in, not the real code:** the byte-identity and size numbers (a stand-in frame, page line 303; I reproduced the same with my own, so they say nothing about the real frame's file graph); the 26 test files that name the shell (found by name, none run, page line 307); the three later features, read from the integrator's branch, which can change; the answer history slot, from a design that does not exist.

## Owed

| | Change |
|---|---|
| C1 | State the fold's shape (inside the function, no rename or wrapper) and assert it in the platform test. A wrapper builds different. |
| C2 | Add a runtime gate to slice 1a (device opt-in, no integrator file) or say that the first turn-on is every student; name the integrator's district or class gate as a costed piece to be on `main` before any class is switched on. |
| C3 | An error boundary at the fold, outside the lazy frame, falling back to today's shell; test the rejected import. |
| C4 | Say that the fallback-to-frame switch remounts the screen, and test that a half-typed answer survives. |
| C5 | Name `reportClientCrashes` and the `mm:client-diagnostics` key in section 6. "No server function called" is false as written. |
| C6 | Say #843 is open and unmerged; mark the "Earlier tries" slot as a placeholder that draws nothing until a read exists. |
| C7 | An accommodation row for each of `declutter`, `visualChunking`, `disableIdleTimer`, `textToSpeech`, `translationLanguage`, `keyboardAccess`, `graphPaper` and for `inclusion`. Split slice 1b in two. |

## Verdict

**TAKE WITH CHANGES.** C1 to C7. The switch is sound as a build switch and its off-proof reproduces; it is not a pilot control, and C2 is the choice the lead has to make.

---

# Re-audit of the student view design check (`18743aef`)

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| Same page, second commit | `18743aef` | **TAKE** for slices 1a to 1c | One statement before slice 2b (N1). Nothing blocks the build of 1a. |

Page line numbers are lines of the page at `18743aef`. I read the delta and checked the new claims against `origin/main` (`10052c787`). I did not rebuild this time.

## C1 to C7: closed

- **C1:** the fold shape is fixed (page "The fold's exact shape"): inside `renderStudentIdentityShell`, at its return, no wrapper or rename, one static helper whose own `lazy()` is folded, and a test (`newStudentViewFold.test.mjs`) that reads it with `executableSource` and breaks each rule once. The second trap (an unfolded top-level `lazy()` in the helper) is plausible and fits how I saw the wrapper fail; I did not reproduce it.
- **C2:** the device opt-in is specified (key `mathmaster:newStudentView:<student id>`, the teacher view's pattern, no server or integrator file), and the page now says in plain words that a release with the constant on reaches every student in every district and the district or class gate must be on `main` first.
- **C3:** the boundary sits in `studentFrameSlot.jsx` outside the lazy chrome; a failed load is kind `chunk-load` and sends nothing (`clientDiagnostics.js:103`, as I read it earlier); any other error is reported. Tested by rejecting the import.
- **C4:** the design is sound: today's screen is a child of the slot outside the `Suspense` and the boundary, so only the chrome's place changes. The slice 1a test types half an answer while the file is held back and checks draft and focus.
- **C5:** the new text is accurate. I confirmed `platformHealthDaily` and `platformHealthReporters` are inventoried as `'platform'` (`tests/platform/tenancy/tenancyInventory.mjs:224, 225`), the bucket fields are closed shapes (`functions/shared/crashReport.mjs:187`), and the callable reads the `platformFlags` crash-reporting mode (`functions/lib/platformHealth.js:8, 55`). "Sends nothing unless the owner's flag is on" holds.
- **C6, C7:** answered; 1b is now 1b and 1c.
- **First-load figure:** +725 bytes raw, +297 gzip, same 193 and 232 files, on a stand-in chrome. Well inside the 8,192 allowance (`scripts/first-load-baseline.json`) and the page says it is zero off. Not reproduced here; the earlier figures (mine +201 and +40) bracket the cost of the fold alone.

## One note for slice 2b (N1)

The slot draws today's screen as a child, outside the chrome, "from its first draw" (page section 2, C4), and says "nothing on the page is drawn twice". Slice 2b onward replaces today's Grades screen with a new one. The page does not say how. If the chrome draws the new screen beside today's, today's screen is still mounted (its reads, state and timers run) and is hidden only by CSS; if App's call sites pass the new screen as `content`, that is a fold at each of the 11 student shell calls, which the page rejected (the "considered and rejected" table). Either choice changes the one-place, nothing-twice rules above. Slice 2b's design step must state which, with the same byte-identity and remount tests. This does not hold up 1a to 1c.

## Verdict

**TAKE** for slices 1a, 1b and 1c. N1 is owed before slice 2b is briefed.

---

# Audit of the grades 6 to 8 page, fourth pass (`77755461`)

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| Same page, fourth version (asked for by the review lane's message; the lead's brief for this lane covers re-audits of this page) | `77755461` | **TAKE WITH CHANGES** | N1, N2, N3 below |

Page line numbers are lines of the page at `77755461`. Evidence: `origin/main` (`10052c787`), the bank files, and `docs/reference/teks/` read from `origin/claude/district-platform-phase2` (last change `a32f8a972`).

## What I re-checked and found right

- **Rows, still:** script over all 140 rows: every sentence a prefix of the repository text, every question count and tool column equal to the bank, totals 67 suits, 61 in part, 12 no questions. Zero differences.
- **Readiness column:** I parsed the owner's file (`staar-sst-grades-6-8-readiness-supporting.md`: 129 assessed rows, 42 readiness, 87 supporting; the 11 others are unlisted) and compared every row's designation. All 140 agree. The page's 42 / 87 / 11 is right.
- **Readiness tallies:** 27 readiness rows "suits" and 15 "in part", none with no questions. Of the 15, by gap letter: K 5, F 4, A 3, B 3. The page says exactly that, and the ranking table's readiness column (5, 4, 3, 3) matches. The not-assessed column (E 4, I 3, G 2) also matches my tally.
- **TAC text check:** I normalised the TEKS file's 161 sentences and searched for each in `tac-ch111b-middle-school-2025-07.txt`: all 161 found (case, spacing, hyphen line breaks and a closing "and" or "or" ignored). The one difference the page reports is real: the repository file has `angle- angle` in 8.8D (`functions/shared/texasMiddleSchoolStandards.mjs`, checked by `JSON.stringify` of the match). The page did not edit that file, which is right.
- **8.12D:** the brief said no questions; the bank has 5. The page's correction is right and it asks the owner (question 4).
- **Advanced courses (section 5):** I counted expectations in the TAC text for §111.29 to §111.31 with a rough script: Grade 8 Advanced 56, exactly the page's figure; Grade 6 Advanced 60 and Grade 7 Advanced 59 by letter, plus the single-expectation standards my pattern misses, which fits the page's 61 and 60. `COURSES` in `functions/shared/classModel.mjs` is Grade 6, 7, 8, Algebra I, Algebra II, so "the platform has no advanced course" is right. The "29 grade 8 expectations" and "41 the same" figures come from a text-similarity script the page does not show; I did not reproduce them, and the page calls them a guide.
- **Policy statements:** the advanced courses' tested grades and the SST replacing STAAR are marked "owner's file, not checked against TEA" (page section 8).

## Changes owed

**N1. The reference files are cited from a branch that does not hold them.** The page names `docs/reference/teks/...` as paths in the repository (page lines 35 and 554 onward). They are on `claude/district-platform-phase2` only (last change `a32f8a972`), not on `main` and not on `claude/lane-grades-6-8-review`. A reader on the review branch finds nothing. Say which branch and commit they are on, or note that they arrive with the integrator's next merge.

**N2. The first batch's grade 7 use of Function Investigation is counted two ways, and it runs ahead of the owner's question.** Page section 7 question 1 says "the first batch adds two more grade 7 questions that use it". The batch table (section 6) shows 7.4A with 2 new questions on Function Investigation and 7.7 with 2 more ("Same note"): four, not two. Correct the count. And because the owner has not answered whether Function Investigation is acceptable for grade 7 under "no calculator", hold the 7.4A and 7.7 rows (4 of the 18 new questions) until he does, or say in the table that they wait.

**N3. The "write the equation" rewrites lean on an answer box nobody has tested for this.** Rows 6.10A, 7.11A, 8.8C and 8.3C ask the student to write an equation or rule (11 rewritten questions). The page marks the Graphing and Function Investigation contracts "to be checked with the integrator" (section 6 checks) but not the equation answer box: whether it accepts every equivalent form a student may write for a grade 6 to 8 situation (`x + 5 = 12` and `12 = x + 5`, for example) is grading behaviour (`src/EquationGrader.jsx`, `functions/shared/serverGrading/`), which is the integrator's. Add it to the list of checks before writing.

## Not owed, for the record

The advanced-course and first-batch figures otherwise add up (11 rewritten, 18 new, 29 touched; 4, 3 and 4 standards by grade). The TAC check and the readiness column, the two things the review lane asked to have verified, are right.

## Verdict on `77755461`

**TAKE WITH CHANGES**: N1, N2, N3. None changes a recommendation's direction.

## Addendum on `77755461`: the builder lead's five checks

1. **161 and 140.** 161 is every row in `texasMiddleSchoolStandards.mjs`: 21 process (x.1A to x.1G in each of three grades) and 140 content. The page says so in its "Finding on the TEKS file" section; its earlier "all 161 match" sentence (page line 35) does not give the split. Add "(21 process, 140 content)" there. The script result and the 8.8D stray space are in the section above.
2. **Readiness column:** all 140 rows agree with the owner's file. 42 readiness: 27 suit, 15 in part, none without questions.
3. **8.12D.** The bank has **5** questions for it, in both copies of the grade 8 file (`seed/pathQuestionBank/` and `functions/seeds/pathQuestionBank/`), all active: simple interest, compound for two years, a difference, a reverse rate, and "which method earns more". The 12 standards with no question are 6.14A, 6.14B, 6.14D, 6.14E, 6.14F, 6.14G, 6.14H, 7.13B, 7.13C, 7.13D, 8.12E, 8.12F. By the owner's list, **none is readiness** (9 supporting; 6.14D, 8.12E and 8.12F not assessed). The premise the owner was given, "8.12(D) is readiness with no questions", is half wrong: it is readiness and it has questions. The owner should be told that plainly, since his answer rested on it; the page asks him (section 7, question 4) but does not say what he was told.
4. **Advanced courses.** `COURSES` in `functions/shared/classModel.mjs` holds only Grade 6, 7, 8, Algebra I and II: no advanced ids. I rebuilt the §111.30 expectations from the TAC text and compared each with the 140 content standards at 95 percent word overlap: 26 match a grade 7 standard and **29 match a grade 8 standard**, none a grade 6. The page's 26 and 29 reproduce. My list of the 29 differs from the page's by one: mine includes 8.12F and not 8.5H. The count is the same; the list in the page's table (page section 5) should be rechecked against it.
5. **First batch.** It needs no new tool, no new grader and no integrator file as written: 29 questions in the two grade 6 to 8 question files and one Path release. What it does depend on, and the page says so for the first two: the Graphing and Function Investigation Path contracts accepting the plotted answers (grading code, read not changed), whether Graphing plots four quadrants, and, from N3 above, the equation answer box. It is readiness first: all 11 standards are readiness by the owner's list. Held for the integrator's separate piece: the other readiness gaps (data displays 6.12D, 6.13A, 7.6G, 7.12A, and 8.10C).

---

# Re-audit of `6d1cd03b` (fifth pass, delta since `77755461`)

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| Same page, fifth version | `6d1cd03b` | **TAKE** | One wording fix (M1), not blocking |

- **N1 closed:** the page now says the reference files are held only on `claude/district-platform-phase2` at `a32f8a972` and how to read one.
- **N2 closed:** the 7.4A and 7.7 rows are marked HELD, the count is four (two each), and owner question 1 says so.
- **N3 closed:** the equation answer box is on the integrator's list, with the 11 affected rewrites counted (9 "write the equation or rule" at 6.10A 3, 7.11A 2, 8.8C 2, 8.3C 2, plus 2 expression rewrites at 6.7A), and "nothing is written for those 11" until it is answered.
- **M1 (wording):** the batch total (page line 535) says "25 can start", but the next paragraph holds 11 more for the integrator's answer, so at most 14 can start now, and the 9 plotted-answer questions (6.11, 8.4B, 6.6C) also wait on the Graphing and Function Investigation contract check. Say "25 after the HELD four; 14 before any integrator answer", or give one number with its condition.

---

# Re-audit of `6e36917c` (sixth pass, delta since `6d1cd03b`)

**Verdict: TAKE.** N4 and N5 are closed: 8.12F is in the list of 29 and 8.5H is out (7A.8C is reworded, so 5 reworded, 29 same, as the page says; the 29 sum: real numbers 8.2A to 8.2D 4, 8.3B, 8.3C, 8.5F, 8.6A to 8.6C, 8.7A to 8.7D, 8.8A to 8.8D, 8.10A to 8.10D, 8.11B, 8.11C, 8.12A to 8.12C, 8.12F, 8.12G). The 161 split is shown in both places.

One small contradiction left in the Grade 7 Advanced row (not blocking): it says "Grade 8 questions exist for all 29" and, in the next column, "No question at ... 8.12F". 8.12F has none (checked, 0 questions), so questions exist for 28. M1 (the "25 can start" wording) is unchanged and still open.

---

# Re-audit of `5d779dea` (seventh pass, delta since `6e36917c`)

**Verdict: TAKE.** M1 is closed. The batch total now says only 3 of 29 can start (the new 8.12D questions, typed numbers) and 26 wait: 4 held for the owner (7.4A, 7.7), 9 plotted-answer (6.11 four, 8.4B three, 6.6C two) for the contract check, 13 for the answer-box check (the 11 rewrites plus the 2 new 6.7A questions). 3 + 4 + 9 + 13 = 29, and the groups do not overlap. Still open, not blocking: the Grade 7 Advanced row's "questions exist for all 29" against "no question at 8.12F" (should be 28).

---

# Re-audit of `3d2f3992` (eighth pass, one line)

**Verdict: TAKE, nothing owed.** The Grade 7 Advanced row's 28-of-29 correction is the only change (one line in the page); the audit's last open item is closed.

---

# Re-audit of `0cce0c9e` (ninth pass, delta since `3d2f3992`)

**Verdict: TAKE.** One note (not blocking), N6.

- **The owner's answer is applied consistently.** Function Investigation is out of grade 7 questions in the short version, the batch table, the checks paragraph and owner question 1. The four new 7.4A and 7.7 questions move to Graphing, which is `supportsCalculator: false` (`src/tools/toolCapabilities.js`). The page notes the two existing grade 7 questions that open Function Investigation (`mm_gen_7_7_4A_graph-point`, `mm_gen_7_7_7_graph-point`) need their own decision: right, they are active in the bank today.
- **Counts add up:** 3 can start (8.12D); 13 plotted-answer (6.11 four, 8.4B three, 6.6C two, 7.4A two, 7.7 two); 13 answer-box (11 rewrites plus the 2 new 6.7A); 3 + 13 + 13 = 29.
- **N6 (a fact the page should carry into the plotted-answer check):** the Graphing Path contract grades a **line built from conditions**: standard form, point-slope, two given points, or a vertical or horizontal equation, rebuilt on the server (`functions/shared/pathToolContracts.mjs`, the comment at lines 785 to 789 and the `graphing2` entry, `responseShape: 'graphingConstruction'`). That fits 8.4B (a line through two points), 7.7 (y = mx + b), 7.4A (a line through the origin and a point) and 6.6C (y = kx or y = x + b). It does not obviously fit 6.11 (plot isolated points in four quadrants) or "a table they fill in by hand" (page line 7.4A row). So the four 6.11 questions, and the table half of 7.4A, may need a contract change, which is kind (c) and the integrator's, not kind (a). The page already says the check is open; add this so the check asks the right question.

---

# Audit of `d6862e13` (tenth pass: section 6 rewritten against the integrator's grading check)

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| Grades 6 to 8 page, section 6 | `d6862e13` | **TAKE** | Nothing |
| The integrator's page `docs/plans/2026-12-19-equation-box-and-plotted-answers-grading-check.md` (the lane asked me to check the behaviours it quotes; the page is the integrator's, not mine to verdict) | `e7b68f63c` (same text at the branch head `b2c80c319`) | **Behaviours checked: hold** | Two kinds I did not reproduce, listed below |

## What I reproduced

- **Equation box, 15 cases.** I ran `sameValue` from `functions/shared/answerEquivalence.mjs` on `origin/main` in node (the function the integrator names, called directly, not through `mathPath.js`). Results, all as the integrator's table says: `5+3x=20` and `20=3x+5` accepted for key `3x+5=20`; `x=5`, another letter `3n+5=20`, and a trailing full stop refused; `x=9-4` refused for `x+4=9`; for the expression key `2^3\cdot3`, both `2*2*2*3` and the number `24` accepted; for the inequality key `x+4<9`, the solved `x<5` accepted; `3x+5=2x+9` accepted and `x+5=9` refused; `0.5x` accepted for `\frac{1}{2}x`; `5>x` accepted for `x<5`; `x \lt 5` refused.
- **Plotted answers, read in code.** `functions/shared/pathToolContracts.mjs` sets Function Investigation's point tolerance to `Number(question.numericTolerance ?? 0.28)` (line 1091). `functions/shared/pathGraphingGrading.mjs` builds a line from two points (`pathLineFromPoints`), grades with tolerance 0.12 on the points and slope and twice that (0.24) on the intercept (lines 67 to 72, 74, 85, 107 to 125), and `functions/lib/mathPath.js:746` returns `tool_has_no_gradable_answer` when a question has no gradable payload. So "Graphing grades a line, not isolated points" and the 0.12 / 0.24 / 0.28 figures hold.
- **Existing equation questions:** the grade 6, 7 and 8 banks hold 9, 5 and 8 questions with an `equation` input, as the integrator says.
- **Cited files and lines exist:** `lineFormPolicy.mjs:76`, `linearEquationForm.mjs` form-word list near line 306, `answerEquivalence.mjs:2341`.

## Not reproduced (so still "to be repeated before the question is written", as the page says)

- The `lineForm` decisions (the form-word list turning the any-form reading off, `lineForm: 'any'`), the `equivalence: 'modelEquation'` and `gradingMode` cases, which run through `buildIssuePlan` and `gradePathToolResponse` in `functions/lib/mathPath.js`.
- Function Investigation `pointTasks` behaviour (order, missing and extra points, fractional score), and whether a points-only plot with no `functionSpec` completes in the browser (the integrator marks this "unknown").

## Section 6 against that page

- Each row's status follows the integrator's rule it cites. 6.10A, 7.11A and 8.8C (R1, equations only, inequalities left out under R2), 8.3C as a choice plus a number (R5), 6.7A as a choice (R4), 8.4B, 6.6C, 7.4A and 7.7 on Graphing with `line: { m, b }` (R7), and 8.12D on typed numbers: all consistent with the table above.
- 6.11 is left out, and the reason given (Graphing refuses a question with no line; Function Investigation is calculator-flagged, the owner has ruled only on grade 7, points-only plots are untested on Path, the default tolerance would pass a half-step error) matches the code I read.
- Counts: 11 rewritten + 18 new = 29; 25 writable now (11 rewrites plus 14 new: 6.7A 2, 8.4B 3, 6.6C 2, 7.4A 2, 7.7 2, 8.12D 3); 4 left out (6.11). The page says six of the 25 stay "in part" (6.7A four, 8.3C two): right, since they are choices.
- It does not claim the integrator's page is audited; it says the opposite and asks that each row be repeated. This audit now covers the equation-box rows above and the Graphing and tolerance figures; it does not cover the `lineForm` rows.
- The page says the owner and integrator should decide the existing-question behaviours (another letter, full stop, solved inequality accepted, evaluated number accepted for an expression, 0.28 tolerance). Those are real (I reproduced the first, second and fourth cases) and are correctly left unchanged.

---

# Audit of SV-0 (student view slice 0 patch)

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| `slice-patches/SV-0.patch` and `SV-0-delivery.md` on `claude/lane-student-view-build` | `a533686d` | **TAKE** | Nothing from the lane. The integrator must still see the 32 browser jobs run on GitHub (the lane says so; none is counted as passed). |

What I checked (patch only; I ran no test suite and none of the lane's runs):
- The patch file's sha256 is `1258dc2e...99e8`, as stated.
- It changes one file, `tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`: no product code, no function, no rules file. `git apply --check` passes on `origin/main` `48dc73cc1` and the result passes `node --check`. Main has not changed that file since `fb879ab89`.
- The default device list is still `chromebook,phone` (line 92); the two new phone sizes run only when `DEVICES` names them. So the existing flow and its budgets are unchanged for CI-style runs.
- `phone` was `device === 'phone'` and is now `hasTouch === true`; that only changes the two new sizes, which are touch devices like `phone`.
- The two Grades flows end with an early `return` after closing their own context, so they cannot alter a window of the main flow. The selectors they wait for (`[data-grade-status]`, `[data-teams-grade]`) exist in `StudentGradeCenter.jsx` and `MyTeamsGrade.jsx`.
- Their claims that main's flow stops at the hint step and that CI does not run this driver are the lane's own runs; I did not repeat them. The run results in the delivery note are single runs with no budget.

---

# Audit of G7-NO-FUNCTION-INVESTIGATION (grades 6-8 lane, grade 7 questions 7.4A and 7.7)

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| `slice-patches/G7-NO-FUNCTION-INVESTIGATION.patch` and its `.md` on `claude/lane-grades-6-8-review` | `42faa6b4` (patch head `83e8adac`) | **TAKE WITH ONE NOTE** | Note N1 (not blocking); the Path release steps after deploy fall to whoever deploys |

Checked by me (patch applied in a scratch worktree of `origin/main` `e281c2f33`, removed afterwards; no test suite run):
- sha256 `959f601b...3f322` matches. `git am` applies the four commits cleanly; the resulting tree is `af1af728...`, as the note says.
- Nine files change: the grade 7 draft and the two seed copies (equal to each other), the Path release manifest and its generated copy, three switch ledger records, and one new test. Nothing under `src/` except the generated release id, nothing in a grader, contract, tool or rules file, so no integrator territory.
- In the grade 7 seed, exactly two of 212 questions differ from main: `mm_gen_7_7_4A_graph-point` and `mm_gen_7_7_7_graph-point`. Both are now `graphing2`, mode `slopeIntercept`, `line: {m, b}` from the generator (7.4A: `m = {{r}}`, `b = 0`), `familyVersion` 2, no `functionSpec` or `pointTasks`, `calculatorPolicy` `inherit`, still active, alignment keys unchanged. The line shape and `graphBounds` shape match the one existing Algebra I Graphing question.
- `node scripts/build-course-path-release-v2.mjs --verify` prints "The committed release manifest matches the built-in course content."
- Those are the only Graphing questions in grades 6 to 8, so after this change no active grade 6 or 7 question names a calculator-flagged tool; the new test states that rule. I did not run the test.

Not repeated by me: lint, the ledger, the 203 bank/manifest files, `test:platform` (21,566 tests), and the through-the-server grading samples. These are the lane's runs and the note lists what it did not run (browser, emulator, deploy, first-load check).

N1. The 7.4A window runs y from -10 to 100 and x from -1 to 10, and the lane did not look at it in a browser. At the Graphing tolerance (0.12 slope, 0.24 intercept) a point one step off on a steep line can pass; the note says so. Both are the lane's own flagged risks; the integrator or a reviewer should look at 7.4A on a phone before the release is published.

---

# Audit of SV-1a (student view slice 1a: the switch, the fold, the device opt-in)

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| `slice-patches/SV-1a-on-48dc73cc1.patch` and `SV-1a-delivery.md` on `claude/lane-student-view-build` | `dcec5c94` (patch commit `bc255559`) | **TAKE WITH ONE NOTE** | Note N1 (a wording fix in the switch row and delivery text, not code). The 38 browser jobs not run locally need a run on GitHub. |

Reproduced by me (scratch worktree of `origin/main` `e281c2f33`, patch applied with `git am`, `npm ci`, then deleted):
- The patch file's sha256 is `20dbc653...aebae`, as stated. It applies unchanged on `e281c2f33`, and the tree is `c7c742a24f3b5d70e1feb46ce1e43b5cfa966f4b`, the tree the delivery gives.
- **Switch off: identical.** I built main and then main plus the patch with `VITE_MATHMASTER_GIT_SHA=000000000000 VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z`. `diff -rq` of the two `dist` folders reports no difference at all (same files, same hashes). This is the claim the earlier design check (C1 to C7, N1) turned on, and it holds.
- **Switch on** (the constant set to true in the scratch copy only): the chrome's chunk is emitted (`StudentFrameChrome`, 303 bytes, 261 gzip). The app file grows from 298,243 to 300,251 bytes (gzip 95,125 to 95,955, +830). The lane's figure for `studentHome` is +970 over the whole first load, which is consistent with that file plus the shifted hashes. I did not run `budget:exact`.
- The patch is 16 files: the switch (`false`, `newStudentViewSwitch.js:18`), one `define` line and its import in `vite.config.js`, the fold in `studentShellViews.jsx` (today's shell kept as `today`, one folded return), the slot, boundary and chrome, the device opt-in, three tests, the ledger records. Nothing under `functions/`, no rules file, no grader, no integrator territory.
- Read in code, as described: today's screen is outside the chrome's Suspense and boundary, so it does not remount when the chrome arrives or fails (answers my earlier remount and lazy-failure findings); a failed download keeps the opt-in, a render error clears it; teacher preview is excluded (`!preview`); classic wins over `?studentView=new`; the saved choice is per student on this device in `localStorage`, read in try/catch.

Not repeated by me: lint, ledger, `test:platform`, `test:rules`, `budget:exact`, the 25 browser jobs, the two failures the lane says main has too (`secureExamNavigation backtrackJourney`, `graphFeatureRush` on phone360), and the 20 mutations. These are the lane's runs on Playwright 1.63; CI uses 1.55.

N1. The ledger row and the delivery text say the new view has "no server function, no Firestore record". That is true of what it adds, but the boundary's `componentDidCatch` calls `recordClientDiagnostic` (`studentFrameSlot.js`), and on main that function, for any kind except `chunk-load` and when online, hands the crash to `crashReporter`, which calls the existing `reportClientCrashes` callable (`crashReporter.js:47-50`). So while the switch is on, a chrome render error is sent to the server through that existing path (and written to `mm:client-diagnostics` on the device). I raised this on the design page; it should be said plainly in the switch row so the owner knows before turning the switch on. It does not change the off build.

The lane's stop-until-audit can end for 1a. A pull request is the integrator's.

## SV-1a, note N1 delta (head `5b1cec68`): N1 closed, **TAKE**

I compared the re-cut patch (sha256 `9a90dff9...3e7b`) with the one I audited. It adds a third commit that changes two documents only: the switch row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` and `docs/plans/switch-ledger/notes/student-view-build.md`, which now say a chrome render error goes through `recordClientDiagnostic` to the existing `reportClientCrashes` callable. No file under `src/`, `tests/` or `vite.config.js` differs from the earlier patch (the only difference there is the "2/3" in a commit header). It applies with `git am` on `origin/main` `e281c2f33` and the tree is `346528ad...`, as the lane says. I did not repeat the ledger run. The earlier verdict for the code (off build identical to main) stands. Nothing owed except the 38 browser jobs on GitHub.

---

# Audit of SV-1b's change to `src/App.jsx` (the routes statement), student view lane head `9e8bb31c`

The lead's three attack questions, put to me by the student view lane. This is the one `src/App.jsx` statement and the shell's `frame` prop only; the rest of slice 1b is not audited here.

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| The `routes` statement in `src/App.jsx` and the `frame` prop in `studentShellViews.jsx` | `9e8bb31c4` (main `e281c2f33` merged in) | **TAKE** on the three questions asked | Nothing on these three questions. The rest of 1b is for its delivery audit. |

**1. Does anything of `routes`, `frame` or `.routes` survive in the off bundle? No.** I built `origin/main` `e281c2f33` and the lane head with `VITE_MATHMASTER_GIT_SHA=000000000000 VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z`, switch as shipped (false). `diff -rq` of the two `dist` folders reports no difference; both have 781 files, and the app file has the same name and hash (`App-LJE2jsuS.js`). So the statement, the `routes` object and the `frame` object are all folded away, with the shell's return as well. Control: with the constant set to true in the scratch copy only, the app file does contain `mg.routes={navigateStudent:...,activeTestCycleOrigin:...}` straight after the shell is built, so the build is not simply ignoring the code.

**2. Can a property on the function share state between renders or students? No.** `renderStudentIdentityShell` is an arrow function made inside `createStudentShellViews` (`studentShellViews.jsx:314`), and App calls `createStudentShellViews` in its body on every render (`App.jsx` near 3911), not in a memo or a ref. So each render gets a new function object and a new `.routes`, and one student's routes cannot reach another's. The statement is a plain assignment with no read of an earlier value, so a double render (strict mode) gives the same result.

**3. With the switch on, are stale routes possible? Not that I found.** The statement sits straight after the shell is made (`App.jsx:3929`), before any call of the shell. All five calls of the shell are inside the render's own returns (`App.jsx:4008, 4387, 4559, 4728, 4791`), and none of their results goes through `renderMemo` or `renderFold`, so the frame is built from that render's `routes`. `StudentFrameChrome` reads `frame.routes` in its body and calls `routes.navigateStudent` / `openStudentOriginLevel` from click handlers made in that same draw; that is the same pattern as today's `onNavigate={navigateStudent}`. The teacher preview call (`{ preview: true }`) sets `.routes` but the frame is not drawn there (`!preview`). One residual: a click handler holds the routes of the last committed render, as today's handlers do.

Not done by me: the lane's 20-plus mutation and test runs, `budget:exact`, the browser jobs, and the other 1b files.

---

# Audit of SV-1b (student view slice 1b: the frame), the two attacks the lane asked for first

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| `slice-patches/SV-1b-on-SV-1a-e281c2f33.patch` and `SV-1b-delivery.md` on `claude/lane-student-view-build`, on the two points asked: the `NOT_A_DRAWING` entry and the `App.jsx` statement. The other 1b files and runs are not audited. | `54942d81` | **TAKE** on those two points | Nothing on them. The lane's own "not to be turned on before 1c" and the timer-over-frame check (owed once the pass is on main) stand. |

Reproduced by me (scratch worktree of `origin/main` `e281c2f33`, SV-1a patch then the SV-1b patch applied with `git am`, `npm ci`, then deleted):
- The patch's sha256 is `70fae28d...2adf5d`. The tree after both patches is `1fe90d3a2d8710cd43dee280e557a122e699baff`, as stated.
- **Off build identical:** main and main plus 1a plus 1b, built with `VITE_MATHMASTER_GIT_SHA=000000000000 VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z`, give `dist` folders with no difference under `diff -rq` (781 files). So nothing of the `App.jsx` statement at `:3929`, the routes object or the shell's `frame` prop is in the off bundle. (My earlier audit of the statement itself, at `9e8bb31c`, stands: a new shell function each render, set before any call, none of the five calls memoized.)
- **The `NOT_A_DRAWING` entry** (`forcedColorsStylesheet.test.mjs`, one line, for `StudentFrameParts.jsx` and the marker `className="sv-icon"`):
  - it is keyed by file and marker, and the file has exactly one `<svg>`, `StudentFrameIcon` (`StudentFrameParts.jsx:41`): `fill="none" stroke="currentColor" aria-hidden="true" focusable="false"`. The seven icon bodies (six places, Up, and a star) are `<path>`, `<rect>`, `<circle>` children of that one tag, so nothing else is exempted;
  - the frame's stylesheet has no colour for the icon: the only `.sv-icon` rule is its size (`studentNext.css:45`), and the forced-colours rule the lane removed is gone. In forced colours the icon therefore takes the `color` of its place, which `src/theme/forcedColors.css` sets to HighlightText on the current place (the rule excludes `svg` itself, so the icon inherits) and LinkText on the others. That is why the fix was in the icons and not in the list;
  - I ran the four test files `forcedColorsStylesheet`, `newStudentViewFrameStyles` (holds "an icon has no colour of its own"), `newStudentViewFold` and `newStudentViewFrameRoutes`: 44 tests, 0 fail.

Not repeated by me: the lane's measurements of icon contrast in forced colours (1.1 to 1.53:1 before; 13.76 to 21:1 after, `report.json`), which need Chromium with forced colours on the real harness; the pictures; the byte figures (+1,190 `studentHome`, +1,212 `teacherHome`, +174 `signIn`); `test:platform`, `test:rules`, lint, the 25 browser jobs. All are the lane's runs on Playwright 1.63; CI uses 1.55. A 1.55 run of the forced-colours check on GitHub is the real test of the contrast numbers.

N1. The exemption stays correct only while the icon has no colour of its own; test 6 in `newStudentViewFrameStyles.test.mjs` holds that, and it is a style test, not a measurement. Keep an eye on this when 1c adds the account part's icons (the delivery says that part is drawn only in 1c): each new `<svg>` in the frame needs the same check, and a second `<svg>` in `StudentFrameParts.jsx` with `className="sv-icon"` would be exempted without its own test.

---

# Audit of SV-1b, the whole slice, against the integrator's five attack points (head `54942d81`)

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| `slice-patches/SV-1b-on-SV-1a-e281c2f33.patch` (sha256 `70fae28d...2adf5d`), applied on main `e281c2f33` plus SV-1a | `54942d81` | **TAKE WITH ONE CHANGE** (switch off: nothing; switch on: the phone bottom bar at larger text) | C1 below, before slice 1c, and before the switch row's "not before 1c" is lifted |

Method: scratch worktree of `origin/main` `e281c2f33`, both patches applied with `git am` (tree `1fe90d3a2d8710cd43dee280e557a122e699baff`, as stated), `npm ci`. For the switch-on checks I set the constant to true in the scratch copy only, built the in-memory harness with `tests/browser/teacherWorkflow/vite.production.config.mjs` (it does not define the switch, so I set `globalThis.__NEW_STUDENT_VIEW__` in an init script), and drove it with Playwright 1.63 (CI uses 1.55). Everything is deleted.

**C1 (switch on, found by me, not in the lane's pictures): the phone bottom bar breaks at text sizes of 125% and above.** The bar is a fixed 64px (`--sv-bar: 64px`, `studentNext.css:23`; `.sv-bar { height: calc(var(--sv-bar) + ...) }`, line 131), but its labels and icons scale with the browser's text size (`font-size: calc(11.5 * var(--mm-px))`, line 62, where `--mm-px` follows the root font size).
- Measured on the harness, student on the phone sizes: 360 x 740 and 430 x 932, root font size 100% and 120%: all four places inside the bar. At 125%, 133%, 140%, 150%, 175% and 200%: all four places (Home, Assignments, Grades, My Path) extend outside the bar's box, and "Assignments" is wider than its place (`scrollWidth > clientWidth`). I looked at the picture at 360 x 740, 200%: the four labels overlap ("Home", "Assignments" and "Grades" run into each other) and "My Path" drops below the bottom of the screen; the page's last lines are under the bar. 430 x 932 gives the same measurements.
- Laptop (rail) at 100%, 150%, 200%: the rail grows with the text (85, 128, 171 px wide), all seven items inside it, no sideways scroll. So it is the phone bar only.
- The lane's "all six accommodations" pictures use the 120% large-text setting, which is just under where this starts, and its pictures are at 100% text. A student who uses browser text size of 125% or more on a phone is the case. Fix is the lane's (for example a bar height that follows the text, `min-height` with the labels allowed to wrap, or a smaller bar label scale); it needs a measurement at 150% and 200% on 360 wide in the style test or a browser check.
- Not a switch-off matter and the switch row already says not before 1c; it should say this too.

**Attack point 1: switch false, the build is byte for byte main's, no path changes. Holds.** Main and main plus 1a plus 1b built with `VITE_MATHMASTER_GIT_SHA=000000000000 VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z` give `dist` folders with no difference under `diff -rq` (781 files). Student, teacher and preview paths are the same files.

**Attack point 2: with it on, a teacher's preview and a device not opted in never draw the frame. Holds.**
- Not opted in: switch on in the browser, no link, fresh storage: no frame slot, no rail, no bar, and no `data-student-view` mark on the page.
- Preview: the fold is `globalThis.__NEW_STUDENT_VIEW__ && !preview && studentViewOptedIn(user?.id)` (`studentShellViews.jsx:386`); the one preview call (`App.jsx:4008`) passes `{ preview: true }`. I did not draw a teacher's preview in the browser; this one is code, plus the lane's own test.

**Attack point 3: the identity bar stays the one pinned bar and the top bar is not sticky. Holds.** In the browser the frame's top bar computes `position: static` and the identity bar `position: sticky` at every size and text size I ran. The only sticky frame part is the rail (`position: sticky; top: 0`, 100vh tall, in its own grid column, `studentNext.css:51`), which is the intended rail and is not a second bar in the content column. The bottom bar is `fixed` as a bottom bar (see C1).

**Attack point 4: forced colours and 200 percent text on the icons.** Forced colours: my earlier audit stands (one exempt `<svg>`, no colour of its own in the stylesheet, the lane's measured 13.76 to 21:1; the contrast numbers themselves not repeated by me). 200 percent text: the icons are 22px square and do not scale, which is fine; the failing part at 200% is the phone bar's labels (C1). The rail passes at 200%.

**Attack point 5: the stated costs. Holds.** `npm run budget:exact` on the scratch tree, switch off then on: `signIn` 133.7 KB gzip in 19 files off, 133.9 KB in 19 on; `studentHome` 690.5 KB in 193 off, 691.7 KB in 193 on; `teacherHome` 801.6 KB in 232 off, 802.7 KB in 232 on; "within baseline" both. This agrees with the lane's +174 / +1,190 / +1,212 bytes at KB precision, and no path gains a file. I did not repeat their per-byte tool.

**The lane's one platform failure.** On the clean scratch tree (no emulator debug logs), `node --test tests/platform/deploymentVouches.test.mjs` gives 13 pass, 0 fail, once `functions/` dependencies are installed. That confirms it was a leftover-log artefact of the lane's worktree.

Not repeated by me: the lane's `test:platform`, `test:rules`, lint and ledger runs, the 25 browser jobs, the 20 mutations, the pictures and the forced-colours contrast numbers.

## SV-1b, change C1 delta (head `dab7b1ce`): C1 closed, **TAKE**

Patch sha256 `75919440...2282f8`; on main `e281c2f33` plus SV-1a it gives the tree `b085a8f2cc2e532bd5dbcba52eccb3f5d49caf1d`, as the lane says. The delta (`git diff 54942d81 dab7b1ce`, `src/`): the bar has a `min-height` and wraps, a place in it is at least as wide as its label (`min-width: max-content`), and the chrome writes the bar's measured height to `--sv-bar-height` with a `ResizeObserver` (removed when the bar goes), which the page's bottom padding and scroll padding read.

Reproduced by me (scratch worktree, deleted):
- **Off build identical:** main and main plus 1a plus the new 1b, same fixed build variables, `diff -rq`: no difference, 781 files.
- **C1 closed.** Same method as before (harness, switch set in an init script, root font size set), student on three phone sizes at five text sizes, measuring the bar and the places:
  - Places inside the bar, none overlapping, no place wider than its box, no sideways scroll, in all 15 cases (320 x 640, 360 x 740, 430 x 932 at 100%, 125%, 150%, 200%, 300%).
  - The page's bottom padding equals the bar's measured height at every size (64, 67, 73, 84 or 168, 214, 321 px), and the page's last content ends above the bar after scrolling to the bottom. The 360 x 740 picture at 200% shows two clean rows ("Home", "Assignments", "Grades", then "My Path").
- The five test files that touch this (`newStudentViewFrameStyles`, `newStudentViewFold`, `newStudentViewFrameRoutes`, `studentFrameSlot`, `forcedColorsStylesheet`): 48 tests, 0 fail. I did not run the lane's new browser check (`newStudentViewBarText.mjs`) or the large-text accommodation pictures.

N1 (not a defect). The bar now takes real room at large text on narrow phones: at 200% it is 168 px (23% of the height) on 360 x 740 and 26% on 320 x 640, two rows; at 300% on 320 wide it is three rows and 50% of the screen. At 430 wide it stays one row to 200%. That follows from never overlapping or cutting a label, but it is the cost slice 1c's replacement of today's bottom navigation should weigh.

### SV-1b, change C1 delta: the integrator's five checks (head `dab7b1ce`), all hold, **TAKE**

On a scratch worktree of main `e281c2f33` plus SV-1a plus the re-cut SV-1b (tree `b085a8f2cc2e532bd5dbcba52eccb3f5d49caf1d`, as stated), deleted afterwards; Playwright 1.63, not CI's 1.55.
1. **My own C1 cases, and the large-text accommodation.** Already recorded above for 320, 360 and 430 wide at 100 to 300%. I also ran the lane's own `newStudentViewBarText.mjs` on its dev harness (`newStudentView.vite.config.mjs`, port 5289): 12 of 12 pass: default student on 360 and 430 at 100, 125, 150 and 200%; the large-text accommodation student at 150 and 200% (bar 145 to 168 px, padding equal to the bar). **A focused control is not under the bar:** I focused each of the last four controls on the page (360 x 740 at 100% and 200%); each ended above the bar's top (for example, at 200%, bottom 484 px against the bar's top at 572 px). I did not repeat the focus check at 430 wide (my script failed setting a fractional font size there), and not for the accommodation student.
2. **At 100% nothing moved.** The bar is 64 px and the page's bottom padding 64 px at 360 and 430 wide, as in the cut I audited; one row; the bar's rules at 100% give the same box.
3. **Off build identical** to main (`diff -rq`, 781 files), recorded above.
4. **The `ResizeObserver`** is created in `StudentFrameChrome.js`, which loads only with the switch on and for an opted-in device, and only inside an effect that runs when the phone bar is drawn (`drawsBar`); its cleanup disconnects it and removes `--sv-bar-height` from the root. Read in the code, not run.
5. **The new browser test goes red on the old bar.** With only `studentNext.css` put back to the previously audited version, the same test gives 10 failures out of 12 ("Home" and "Assignments" off the screen and outside the bar, labels outside their place, at 125, 150 and 200% on 360 wide, and 125 to 200% on 430 wide; only the 100% cases pass). It is green again on the fix.

Not repeated by me: the lane's pictures, the CI-font measurement the test's note describes (the test says CI draws a wider font, DejaVu Sans; mine used the container's default), and the lane's other runs.

---

# Audit of SV-1b, the CI step's delta (head `c74a0c40`, code delta `dab7b1ce..578c7e6a`)

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| The re-cut patch (sha256 `d537e49e...a44205`) with a workflow step, two `ciAreas.mjs` lines and the check's own-harness change | `c74a0c40` | **TAKE** | Nothing from the lane. Territory note N1 for the integrator; the first GitHub run on Playwright 1.55 is the real test. |

Reproduced by me (scratch worktree of `origin/main` `e281c2f33`, SV-1a then this patch with `git am`, deleted afterwards):
- sha256 matches; the tree is `6e8f6374bccf5c62b18e175f7f9a2060a99c1af6`, as stated.
- **The delta is only what the lane says.** `git diff dab7b1ce 578c7e6a` outside docs and patches is four files: `.github/workflows/student-runtime-browser-gates.yml` (one step), `scripts/lib/ciAreas.mjs` (three lines: two paths and a comment, under `'student-runtime-browser-gates'`), `tests/browser/newStudentViewBarText.mjs`, and a lane status file. **Nothing under `src/` changed since `dab7b1ce`**, so my earlier audit of the code (off build identical to main, C1 closed) stands.
- **The step sits where it says:** the last step of `pass3-student-screens-2` (the job starts at line 549 and the next job, `pass3-secure-screens`, at 673; the new step is lines 662-666), `if: ${{ !cancelled() }}`, `PLAYWRIGHT_MODULE: playwright`, no other step or timeout touched (the job's 35-minute limit stays).
- **The check runs itself and stops.** It starts the harness with the switch forced on (`vite --config .../newStudentView.vite.config.mjs`, port 5289, its own process group), waits up to 120 s for it, and kills the group on exit and on SIGINT/SIGTERM; it now ends with `process.exit(0)`. I ran it with no server running: 12 of 12 pass, 37 seconds in all, exit 0, and no vite process left behind.
- **With CI's fonts too.** The check notes that CI draws system-ui in DejaVu Sans. With `FONTCONFIG_FILE=tests/browser/support/ciFonts.conf` (which makes system-ui DejaVu Sans in my container) it still passes 12 of 12; at 430 x 932 and 200% the bar is two rows (168 px) with that font. This was the case that would most likely have gone red on GitHub.
- The 317 platform tests that read workflows or `ciAreas` (including `ciDriversInTheirArea`, `ciPlan`, `ciWorkflow`, `ciLongJobSplits`, `ciWorkflowPermissions`): 317 pass, 0 fail. I did not run the whole `test:platform` (the lane reports 21,605 pass, 0 fail on this tree).

N1 (territory, for the integrator to see, not a defect). `.github/` and `scripts/lib/ciAreas.mjs` are integrator territory in the two-leads rules. The delivery says both were done with the lead's leave ("the lead's leave", "as the lead asked"); I cannot see that go-ahead myself, so the integrator should confirm they accept those two files when they open the pull request.

N2 (not a defect). Not run by me: Playwright 1.55, which CI uses; I ran 1.63. The first GitHub run is the real test of the new step.

---

# Audit of SV-1b, the re-cut on main `f3156b0b3` (SV-1a merged as #861), head `cf8b29c9`

| What I hold | Commit | Verdict | Owed |
|---|---|---|---|
| `slice-patches/SV-1b-on-f3156b0b3.patch` (sha256 `46a2c377...5ba2e35`) | `cf8b29c9` | **TAKE** | Nothing |

Reproduced by me (scratch worktree of `origin/main` `f3156b0b3`, patch applied with `git am`, `npm ci` at the root and in `functions/`, deleted afterwards):
- sha256 matches; the tree after `git am` is `1ee16d2160b445534bf901eb6ad90b4d8329dfa8`, as stated.
- **The delta against the patch I passed last (`d537e49e...`, 33 files each, the same file names) is only the three ledger records.** Compared file by file: `StudentFrameChrome.js.json`, `studentFrameSlot.js.json` and `studentShellViews.jsx.json` under `docs/plans/switch-ledger/src/app/student/` differ in content; in the other two files that show as different (`what-changes-with-every-switch-off.md`, `studentFrameSlot.test.mjs`) the only differences are the `index` line and the `base-commit` line of the patch, not the text. No `src/`, `tests/`, `.github/` or `scripts/` line changed.
- **Off build identical:** main `f3156b0b3` and main plus the patch, built with `VITE_MATHMASTER_GIT_SHA=000000000000 VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z`, give `dist` folders with no difference under `diff -rq` (782 files).
- **Ledger:** `npm run ledger:switches` exits 0: "Every hunk has a box, none is unexplained, and none of this branch's recorded hunks is gone."
- `switchLedger`, `newStudentViewFold`, `newStudentViewFrameStyles`, `studentFrameSlot`, `newStudentViewFrameRoutes` and `ciDriversInTheirArea`: 36 tests, 0 fail.

Not repeated by me: the lane's `test:platform` (21,690 pass), lint, both builds, and the browser step on this base. My earlier audits of the 1b code, C1 and the CI step stand, since no line of them changed.
