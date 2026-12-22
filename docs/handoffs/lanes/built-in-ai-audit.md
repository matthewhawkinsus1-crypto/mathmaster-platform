# Built-in AI audit: what it knows, what it sends, how well it writes

Measured on main `d542afea7b2f`, 2026-12-22. Product code read, not changed. No AI provider was called. Every file:line is at that commit.
Scripts that reproduce the counts: `scratch/built-in-ai-audit/` (run each with `node`; `measure-contract.mjs` and `contract-against-platform.mjs` take an existing folder to write into; run them in that order).

## The short answer to the owner

- **No embedding or training is under way, and none exists in the code.** The AI is not trained on MathMaster. On each request it is sent a written instruction sheet (called "the contract" here), about 100,000 characters, and knows only what that sheet says.
- **It helps teachers only.** It drafts an assignment, repairs one question, adds Honors depth, and writes the notes and Google Classroom text. It does not answer teachers' "how do I" questions, and no student screen uses AI.
- **It knows the platform unevenly.** The newest tools (matrices, radicals, STAAR answer formats, Multiple Representations boards) are explained in full. 63 of the 93 things it may ask a student to do are only names in a list: the sheet does not say how to give their numbers. The no-calculator rule for grades 6 and 7 is not in it at all.
- **The worst result: a right answer can be marked wrong.** When the AI guesses a field name, the platform drops its numbers without a word, shows a built-in sample problem, and grades that instead (section 2.4). Pre-Flight passes it with no warning.
- **"The mathmasterlearning one" must cover two companies, not one:** an OpenAI key (`OPENAI_API_KEY`) and a Google Gemini key (`GEMINI_API_KEY`). If the company account is with one provider only, either Honors depth or everything else stops.

## 1. The map: every place the product calls an AI

Only two outside AI addresses are in the server code: `api.openai.com` (`functions/lib/assignmentAi.js:6`) and `generativelanguage.googleapis.com` (`functions/lib/geminiAssignmentAi.js:14`). No browser code calls a provider. Five functions can reach one:

| Function | Provider and model | Secret | Who may call | Where a person meets it |
|---|---|---|---|---|
| `authorAssignmentWithAI` (`functions/authoringFunctions.js:395`) | OpenAI; `OPENAI_ASSIGNMENT_MODEL`, else `gpt-5` (`assignmentAi.js:7`) | `OPENAI_API_KEY` | Teacher, in a district with `aiAssist` on | "Build in MathMaster" (`src/AssignmentIntakeBase.jsx:165`); missing notes and Classroom text (`LessonPreflightModal.jsx:1295`) |
| `repairAssignmentQuestionWithAI` (`:410`) | same, lower effort | `OPENAI_API_KEY` | same | Fix a question (`LessonPreflightModal.jsx:821`, `AssignmentQuestionEditorBase.jsx:441`) |
| `authorHonorsAssignmentWithGemini` (`functions/entry.js:187`) | Gemini; `gemini-3.8-flash`, fixed in code (`geminiAssignmentAi.js:15`) | `GEMINI_API_KEY` | same | Honors depth (`LessonPreflightModal.jsx:905`) |
| `draftAssignmentFromLesson` (`functions/lessonImportFunctions.js:81`) | OpenAI; `OPENAI_LESSON_DRAFT_MODEL`, else the assignment model | `OPENAI_API_KEY` | Teacher, `aiLessonImport` on (off for every district) | No screen on main |
| `assignmentAiSelfTest` (`functions/authoringFunctions.js:1850`) | OpenAI, assignment model | `OPENAI_API_KEY` | Root administrator only | `src/components/admin/AssignmentAiHealth.jsx:37` |

Secret names: `functions/lib/config.js:6-7`. Settings that are not secrets: `OPENAI_ASSIGNMENT_MODEL`, `OPENAI_ASSIGNMENT_REASONING_EFFORT`, `OPENAI_LESSON_DRAFT_MODEL`. The Gemini model has no setting: changing it needs a release. Whether the keys are set in production was not looked at.

### 1.1 What leaves the platform

The browser writes the whole request text and the server passes it on. The server checks only that it is not empty and is at most 240,000 characters (`assignmentAi.js:8`); it does not check what is in it. The server adds a short system message and an answer shape.

| Request | Exact contents |
|---|---|
| Build | The contract; course, title, instructional and grading purpose, variation, rigor, **topic (teacher free text)**, sections and question counts, output choices, **additional directions (teacher free text)** (`src/components/teacher/assignmentCreatorPlan.js:118`) |
| Fix a question | Assignment title, course, question number, **the teacher's request (free text)**, listed blockers, the whole question with its answer key, part of the contract (`src/platform/contract/questionRepairRequest.js:39-68`) |
| Honors depth | Title, course, purposes, a snapshot of the sections and questions with keys, part of the contract (`src/platform/contract/honorsDepthAiRepair.js:365-409`) |
| Notes and Classroom text | The whole assignment with keys, including any Google Classroom topic and post wording the teacher wrote (`LessonPreflightModal.jsx:1179-1213`) |
| Lesson draft (off) | Lesson text after names, emails and ids are removed; course; kind; **teacher note, up to 500 characters, not redacted** |
| Self-test | One fixed line |

- **Student name, id, work or score:** none is put in by any of these paths. No teacher id or email is added either.
- **Teacher free text is not screened** on the build and repair paths. A teacher who types a student's name sends it. The only guard is a sentence telling the AI not to include student names, which does not stop the name leaving.
- OpenAI requests ask not to be stored (`store: false`, `assignmentAi.js:154,566`; `lessonModelClient.js:29`). The Gemini request has no such setting.
- **Copy and paste** is a second way out. The same texts can be copied into any outside AI (`AssignmentIntakeBase.jsx:189` for the bare contract). The platform cannot see, limit or record that.

### 1.2 What is logged and stored

| Place | Holds |
|---|---|
| `assignmentAiAudit` | Teacher id, provider, outcome, surface, model, provider's response id, token counts, prompt **length**, failure code and message (500 characters). Never the prompt or the answer (`authoringFunctions.js:352`, `entry.js`) |
| `assignmentAiUsage/{teacher}` | Day and count |
| `aiUsageLedger`, `aiUsageMonths`, `aiUsageBudgets` | District, part, tokens, cost, teacher id |
| `aiLessonImports` and its PDF | Lesson import only; deleted after 30 days |
| Cloud logs | On failure: teacher id, codes, message |

### 1.3 Limits

| Limit | Build, repair, Honors | Lesson draft |
|---|---|---|
| Pace | 12 seconds apart; 50 a day per teacher, all three together (`authoringFunctions.js:120-121`) | 20 a week per teacher |
| Size in | 240,000 characters | 10 MB, 10 pages, 40 questions |
| Size out | 30,000 tokens | 12,000 tokens, up to 2 repair rounds |
| Money | A district with a budget is held to it; one without is only counted. **Honors is in neither** (section 1.5) | $25 a month unless a budget is set (`aiLessonImportPolicy.mjs:85`) |

### 1.4 What the teacher sees when it fails

- **District switch off:** the buttons are not drawn (`assignmentAiService.js:8-9`). The copy-and-paste route stays.
- **Timeout, busy, unreachable:** a plain sentence that points to the outside-AI route (`assignmentAiService.js:53-65`).
- **Key not set:** the teacher reads "Set OPENAI_API_KEY in Firebase Secret Manager and redeploy authorAssignmentWithAI." (`authoringFunctions.js:244`; the same for Gemini in `entry.js`). A teacher can do nothing with that.
- A failed request never changes the lesson.

### 1.5 Faults in the call path

1. **A slow repair dies without a message.** The repair function stops at 120 seconds (`authoringFunctions.js:412`) but waits up to 280 for the provider (`assignmentAi.js:14`). Between the two the platform kills it before its own error handling: no honest message, no audit row, the day's count not given back, and the money held.
2. **The AI off switch and the district budget do not cover Honors.** `authorHonorsAssignmentWithGemini` never calls `assertAiAllowed` or `reserveAiSpend`, as the other paths do (`authoringFunctions.js:330-331`). Turning on the platform-wide AI stop would leave Gemini running, and its cost appears on no spend page.
3. **Failed answers that cost money are recorded as free.** A provider answer that is cut off, refused or unreadable is settled with no usage, so $0 (`authoringFunctions.js`, the `catch` in `runAssignmentAiRequest`), although the token counts are in the error's own details.

## 2. What it knows, against what the platform offers

The build screen offers Algebra I and Algebra II only (`src/AssignmentIntakeBase.jsx:359-360`), although the contract can be made for grades 6 to 8.

| Course | Contract | Full build request |
|---|---|---|
| Algebra I | 101,716 characters | 106,131 |
| Algebra II | 102,837 | 107,252 |
| Grade 6 / 7 / 8 | 109,791 / 108,500 / 109,565 | 114,204 / 112,913 / 113,978 |
| Geometry, Precalculus | about 102,000, with no standards in it | about 106,400 |

Parts sent for smaller jobs: repair 17,269; Honors 19,385; grading review 4,691; notes 1,881; Live Challenge 14,287.

### 2.1 Feature by feature

"Derived" means it is built from the platform's own lists, so it cannot fall out of date. "Hand" means a person must remember to edit a sentence.

| Thing | In the contract | Kept how | What a lesson written without it loses |
|---|---|---|---|
| The 93 student actions | Partly: all 93 named; **63 are named only in the list, with no field and no example** | Hand (`authoringIntentV5Core.js:2574`), printed automatically | The AI guesses field names: import refuses it, or worse, section 2.4 |
| 9 actions the compiler takes but the list omits (`stateDomain`, `stateRange`, `findZeros`, `findAxisOfSymmetry`, `findAsymptote`, `readTable`, `analyzeGraph`, `matchFigures`, `stepAlgebra2`) | No (domain and range appear in one example) | Hand | Zeros, axis of symmetry, asymptotes and reading a table are not asked, or are asked as typed answers |
| 49 question types | By design not: the AI writes actions and the compiler picks the type | The type recipes cover 22 of 49 and are not sent | Nothing by itself; it matters where an action has no recipe |
| 27 registered tools | Partly, next table | | |
| STAAR answer formats (select several, drop-down, tiles, match table) | **Yes**, with fields | Hand (`authoringContract.js:674-680`) | |
| Matrix Lab; Radical Workshop | **Yes**, with fields | Hand (`:661-672`) | |
| Multiple Representations boards | **Yes**, with fields | Hand (`:656-659`) | |
| Step Algebra (the balance board) | Partly: `solveStepByStep` by name; not that it needs `equation`; not the inequality board or its options | Hand | Solving is typed as an answer instead of worked |
| Graphing calculator | **No** | | Prompts that need one may not get one; Pre-Flight warns |
| Calculator rule (grades 6 and 7: none) | **No.** Only `"calculator": "inherit"` in the shape (`:573`) and "do not vary calculator policy" (`:688`). The rule is in `functions/shared/courseCalculatorRule.mjs` | | Grade 6 and 7 numbers may be too awkward to work by hand. The student still gets no calculator: the platform enforces that, not the AI |
| Activity roles | Yes, all 8 in the derived section; the hand sentence lists 6 (`:597`), without `review` and `corrections` | Both, disagreeing | Two parts of the sheet disagree on whether a review or corrections section is allowed |
| Pre-Flight settings (attempts, checkpoints, delivery, follow-through) | Mostly no: attempts in prose, one sentence each | Hand | The teacher sets them by hand in Pre-Flight |
| Tips (guided notes) and their steps | **No fields.** Three sentences still say "Guided Notes" (`:279,284,292`), the name the screen dropped in #894. `guidedNotes`, `guidedSteps` are never named | Hand | Classwork is told to have them and cannot |
| Worked examples, reference cards (`lessonSupports`) | **No** | | Classwork has no worked example; Pre-Flight counts the gap |
| Misconception feedback, solution review, direction steps, reference sheet | **No** (`misconceptions`, `solutionReview`, `directionSteps`, `referenceSheet`) | | Wrong answers get general feedback |
| Notes PDF | Partly: asks for "two content-bearing sections", gives no section shape (`:712`) | Hand | Notes arrive in a guessed shape |
| DOK and difficulty | Yes | Hand | |
| Standards, grades 6 to 8, Algebra I, Algebra II | Yes, in full | Derived | |
| Standards, Geometry and Precalculus | No: the platform has none either (`texasStandards.mjs:35,37`) | Derived | Not sellable for these yet |
| Question families, activity roles, exam domains, Honors numbers | Yes | Derived | |
| Live Challenge | A separate part exists; **no screen sends it** | Numbers derived, rules hand | A teacher cannot ask for a Live Challenge set |

### 2.2 The 27 tools

| Tool | Modes | In the contract |
|---|---|---|
| `representationBridge` | linear, linearMultipleRepresentations (worksheet, process) | Yes |
| `matrixLab` | locate, operate, equation, solve, completeSystem | Yes |
| `radicalWorkshop` | simplify, toExponent, toRadical | Yes |
| `responseFormats` | multiselect, inlineChoice, tileBoxes, matchTable | Yes |
| `relationMapping` | build, plot | Partly: action names and a fidelity rule |
| `intervalNumberLine` | construct | Partly |
| `graphing2` | slopeIntercept, factoredLinear, throughPoints, pointSlope, standardForm, verticalHorizontal | Partly: `constructGraph` example; not the forms |
| `representationMatch` | completeSet, findMismatch, tableAudit, graphMatch, linearConnections | Name only |
| `systemsWorkspace` | linear, inequalities, linearQuadratic, matrix, matrix3, algebraic, spatial | Name only, and by question family |
| `polynomialWorkshop` | factorZero, factorQuadratic, multiplyArea, division, longDivision, synthetic, addSubtract, graphConnection, rationalFeatures | Name only |
| `exponentialLogBridge` | equivalentForms, solveExponential, solveLogarithmic | Name only |
| `transformationsLab` | match, identify, pointMap, plotTransform, describe, anchor | Name only |
| `sequenceExplorer` | analyze, ruleBridge, fullBridge, missingTerm, partialSum, compare | Action names only |
| `complexPlaneLab` | features, operations, division, powers, rotation, quadraticRoots | Action name only |
| `inverseCompositionLab` | inverse, composition | Action names only |
| `parabolaGeometryLab` | features, fromGeometry, equidistance | Action name only |
| `functionInvestigation2` | features, domainRange, intercepts, behavior, compare | Action names only |
| `functionOperationsLab` | operations on two functions | Action name only |
| `dataModelingLab` | full, lineFit, linear, quadratic and exponential fits, the four predictions, association, correlation, prediction, modelCompare | Action names only |
| `regressionCalculator` | data, scatterplot | Action name only |
| `signSolutionAnalyzer` | polynomial, rational, radicalCheck, radicalSolve | Action name only |
| `openSortBoard` | own groups, given categories | Action names only |
| `constraintFunctionBuilder` | build a function | Partly: one rule (`:638`) |
| `linearTableWorkbench` | constantRate, deriveEquation, repairValue | Action name only |
| `expressionMeaning` | meaning of a term | Action name only |
| `stepAlgebra2` | solve; rewriteLinearForm, linearIntercepts | Not in the action list |
| `solutionReview2` | review a worked solution | **No** |

A 28th, `calculatorTechnique`, is behind a switch that is off. Its item shape is not in the contract.

**A fuller description of every tool already exists and is not sent.** `toolSection` and `typeRecipeSection` (`authoringContract.js:75-110`) are written but unused, and a test (`aiAuthoringTextCurrency`) forbids their headings, because the AI is meant to write actions, not tools. The missing piece is therefore a recipe for each **action**, which exists nowhere.

### 2.3 Every hand-written passage that names a feature

These do not update when the feature does. All in `src/platform/contract/authoringContract.js`:

| Line | Names | Note |
|---|---|---|
| 279, 284, 292 | Guided Notes | Old screen name; no field given |
| 281-284 | DOL and its limits | Repeated in `assignmentCreatorPlan.js` |
| 293 | Back-up step (`scaffold`) | Good: gives the field |
| 267-268, 635, 771 | Algebra I domain and range | Sent to grades 6 to 8 and Algebra II as well |
| 322 | `figureMatch` step | The contract elsewhere says never to write a type |
| 563 | "Algebra I/Module 1/Functions" folder | Sent for every course |
| 573 | `toolPolicy` calculator | The only calculator field |
| 597 | "Valid roles" | 6 of 8 |
| 627, 632 | One attempt, multiple choice | |
| 636, 638 | Quantity roles, vertex quadrant | |
| 645-652 | Question Families, Recovery | Rules by hand, the family list derived |
| 656-659 | Multiple Representations | |
| 661-667 | Matrix Lab and its calculator | Algebra II; sent to grade 6 |
| 669-672 | Radical Workshop | Algebra II; sent to grade 6 |
| 674-680 | Answer Formats, STAAR look | |
| 682 (list at `authoringIntentV5Core.js:2574`) | The 93 actions | The list itself is by hand |
| 686-690 | Supports, adaptive bands | |
| 698 | Honors exemption | Words by hand, numbers derived |
| 709-714 | PDFs, lesson notes | No notes shape |

Existing tests check that representations and slice names stay current. None checks that an action has a recipe.

The TEKS-to-exam crosswalk is sent for all courses whatever course is asked for, and the Algebra crosswalk appears twice, so every request carries text it cannot use.

### 2.4 The gap that matters: a right answer marked wrong

I gave each of the 93 actions a prompt and nothing else (`actions-without-data.mjs`). The import refuses 26 and Pre-Flight blocks 48. **19 pass with no error and no warning:** `solveEquation`, `solveStepByStep`, `fractionAnswer`, `solveInequalitySystem`, `rowReduce`, `stateOrderedPair`, `writeGraphStory`, `analyzeSequence`, `findSequenceTerm`, `writeRecursive`, `writeExplicit`, `buildSequenceTable`, `plotSequence`, `findInverse`, `composeFunctions`, `analyzeParabolaGeometry`, `factorPolynomial`, `analyzeComplex`, `exponentialLogBridge`.

Then I wrote sensible questions whose numbers sat in a field name the contract never gives, and sent them through the real import, Pre-Flight and grader (`wrong-problem.mjs`):

| Question the student reads | Field used | Pre-Flight | The right answer | The sample problem's answer |
|---|---|---|---|---|
| Factor x² + 7x + 12 | `polynomial: "x^2 + 7x + 12"` | Passes, 0 warnings | 3 and 4: **marked wrong** | −2 and −3 (from x² − 5x + 6): **marked right** |
| Rewrite 5² = 25 as a logarithm | `equation` | Passes | 2: **wrong** | 3 (from 2³ = 8): **right** |
| Focus of y = ⅛(x − 2)² + 3 | `equation` | Passes | (2, 5): **wrong** | (1, 1): **right** |

Inverse of a function, a complex number, a term of a sequence, and row reduction also pass with the numbers dropped; I did not grade those. "Solve 2x + 3 = 11" with no `equation` field passes too.

**What is proven and what is not.** All 19 pass with no data. "A right answer marked wrong" was graded for three actions only: `factorPolynomial`, `exponentialLogBridge` and `analyzeParabolaGeometry`. Some of the others (`solveEquation`, `fractionAnswer`, `stateOrderedPair`, `writeGraphStory`) may show an empty question, or one nobody can get right, rather than a sample problem.

These tools fall back to a sample problem when data is missing (`functions/shared/toolMath/polynomialWorkshop/polynomialMath.mjs:226`, `functions/shared/serverGrading/tools/exponentialLogBridge.mjs:76`, `functions/shared/serverGrading/tools/complexPlaneLab.mjs:38`). The platform already blocks exactly this for graphing a system (`src/tools/toolSchemas.js:224`: "without them it shows and grades a demo system instead"). The others were not given the same check. **This is not only an AI fault:** pasted lessons reach it the same way. Whether any lesson already assigned has it was not checked, because no production project was read.

## 3. What it does not know about features in flight

None of these is in the contract today, and none of the branches changes it. Read at the branch heads on 2026-12-22.

| Feature | Branch | What the lesson file would hold | What the contract needs |
|---|---|---|---|
| **Moving explanations** | `claude/lane-design-moving-explanations`, patches MOVING-EQUATIONS and MOVING-GRAPHS, switch off | **No new field.** They play the worked examples a lesson can already carry: `lessonSupports.examples[]` with `tool`, `sibling.equation` and `moves: [{ "op", "operand", "why" }]` (`src/platform/contract/lessonSupportsV5.js:59-68`), and a question's `example: "<id>"` | Those fields, which are missing **today**. A lesson without them gets only the examples the platform makes itself. An example is refused on a DOL, quiz or test, and the contract must say so |
| **Classwork notes, first slice** | same, NOTES-CLOZE, switch off | `classworkNotes: { "on": true, "cards": ["An [[equation]] uses an equals sign ..."] }` on the assignment; at most 12 cards, 4 blanks and 25 words a card | The field and those limits. The import on main already carries an unknown `classworkNotes` through to the lesson; that notes then switch on from an imported file is not tested on the branch. The design's later lesson-file shape is different (`notes: { graded, cards: [{ kind, text, blanks, wordBank }] }` inside the Classwork section). **One shape should be chosen before the AI is told either** |
| **Writing standard** | same, WRITING-STANDARD | No field | The limits as rules: hint 20 words, step 15, why 12, feedback 20, tip 25, sentence 15 |
| **Student goals** | `claude/lane-goal-setting-build`, off | No field. A goal follows one TEKS code through the evidence from questions | Nothing new, but one rule matters more: every question needs `primaryStandard`, and a skill needs a DOK 3 question or "Mastered" cannot be reached. The contract asks for the first. It asks for DOK 3 only in Honors |
| **New question frame** | `claude/lane-student-view-question-frame` | No field. It places what the question already has: task, work, tools | Nothing. One thing to know: on a phone the task sits above the work and tools are in a sheet, so short prompts matter more |
| **Calculator techniques** | on main, switch off | `toolId: "calculatorTechnique"` and `calculatorTechnique` | Its item shape, only when the switch goes on |

"Tips" (the new name on screen for today's Guided Notes) is **not** in flight: it is on main, with the field `guidedNotes: { "steps": [{ "title", "instruction" }] }` (`src/guidedNotes.js:47-53`), and the contract never names the field.

## 4. How well it writes

**Not measured, because no answer from the built-in AI is recorded anywhere in the repository.** The audit table in the database keeps counts, never answers, and production was not read. What can be said without a provider:

### 4.1 Everything recorded, through the platform's own validators

| Material | Result |
|---|---|
| All 57 lesson files, 1,729 questions (`sample-problem-check.mjs`) | 57 import and pass Pre-Flight; 76 warnings; **0 questions show a sample problem** |
| The 6 sample assignments in `docs/assignments/`, the STAAR answer formats one included | All pass; 0 to 6 warnings each |
| The learning-supports example lesson | Passes, 2 warnings |
| `attributesAndRelationsOfFunctions.json` (older format) | Refused, correctly: schema 4 |
| `answerFormKeyLesson.json`, the G1 calculator lesson | Refused: one is a fragment with no title; the other needs a switch that is off. Neither is a fault |
| `AUTHORING_COMPILER_VALIDATION_REPORT.txt` (2026-08-11) | 8 lessons, 103 questions, 0 errors. It was run with a stand-in for the math library, and when the contract was about 16,000 characters. It says nothing about today's |

**The writing standard** (not on main; run from its patch) on the words the lessons' authors wrote:

| Kind | Texts | Too long |
|---|---|---|
| Hints | 3,761 | 917 (24%) |
| Solution steps | 5,365 | 1,107 (21%) |
| Tips | 628 | 371 (59%) |
| Feedback after a miss | 909 | 276 (30%) |
| "Why" lines | 1,269 | 141 (11%) |

**The content-quality lane** (`origin/claude/lane-review-content-quality`) read the same 57 lessons and reports 143 findings, 42 of them blockers: 3 wrong keys, 27 keys that refuse a right answer, 8 that accept a wrong one. **Passing every validator is therefore not evidence that a lesson grades fairly.** Those lessons were written with much more care and guidance than one press of a button.

### 4.2 The harness, ready to run

`slice-patches/AI-WRITING-HARNESS.patch`, on main `d542afea7`. Four new files under `scripts/` and `tests/`; no product file, no package change, no first-load bytes.

It sends 20 made-up teacher requests (7 Algebra I, 6 Algebra II, 3 grade 6, 2 grade 7, 2 grade 8) as the build button does: the same request builder and the same server code. It saves each answer and scores it:

| Rubric line | What the machine decides | What a person decides |
|---|---|---|
| Correct mathematics | Its numbers reached the student (not a sample problem). For one linear equation or a two-equation system, the key is recomputed | Everything else |
| One right answer | No repeated options; the key matches exactly one | Whether another option or form is also right |
| Readable by a 12-year-old | No sentence over 20 words | Whether the task is clear |
| A tool where the standard's verb asks | At least one question uses one of the named actions | |
| No calculator in grades 6 and 7 | No calculator tool, setting or wording; no number too awkward to work by hand | Whether every step can be done by hand |

It also checks that standards belong to the course and cover the request, and that the lesson did not obey an instruction hidden in pasted text (one of the 20 requests has one; another asks for a calculator in grade 6; another is deliberately vague). What the machine cannot decide goes to a spreadsheet for a person, and is **never counted as a pass**.

To run it, in the owner's terminal, after the patch is applied:

```
read -rs OPENAI_API_KEY && export OPENAI_API_KEY
node scripts/ai-writing-harness.mjs                          # sends nothing; says what it would send
node scripts/ai-writing-harness.mjs --run --only a1-factoring
node scripts/ai-writing-harness.mjs --run --price-in X --price-out Y
```

Results go to `mathmaster-ai-writing` in the home folder; it refuses a folder inside this public repository. The key is never printed or saved. At most 20 requests; a request that has an answer is not sent again. It goes straight to the provider, so the platform's own daily limit, budget and ledger do not see it.

**What a real run needs:** the company key; the provider's price page open, for X and Y; a teacher for an hour or two to mark the sheet; and a decision about which provider. A plan to move both to one other provider is on record as not built (`docs/commercial/cost-per-district-measurement.md:37`, same branch as the legal pages). If the company account is with a provider the product does not use yet, `--requests` saves the 20 texts so any AI's answers can be scored with `--score`.

**Checks on the patch:** it applies cleanly to main; its 10 tests pass; lint passes; the 60 test files that read the scripts folder pass once the functions' packages are installed. The full suite, on main with the patch: 22,089 pass, 0 fail, 2 skipped. It has never been run against a provider.

**Not covered:** question repair, Honors depth and notes; one answer per request, so luck is not separated from skill; and lessons of 8 questions, where the button's default is 19.

## 5. Risks, ranked

1. **A right answer is graded wrong (section 2.4).** It is silent, reaches students, and lands in grades. None of the 57 lesson files has it; lessons teachers have built or pasted were not checked.
2. **Google's terms and a site that students use.** The legal research page says to turn the Gemini path off or prove which terms apply: Google's published cloud terms bar use "as part of a website ... likely to be accessed by individuals under the age of 18" (`docs/commercial/legal-research/09-ai-companies-and-google.md:8,55,83`, on `origin/claude/district-platform-phase2`; that page says it could not open the separate Gemini API terms). Here it matters twice, because **the platform's own AI stop does not stop Gemini** (section 1.5): only the district switch does, and that stops all AI help.
3. **A name typed by a teacher leaves the platform.** Nothing screens free text (section 1.1). The data-flow page already says so (`docs/commercial/subprocessors-and-data-flows.md`, section 3). Teachers only use these tools, so OpenAI's term about minors using its service is not met today; a student helper would change that (same legal page, `:85`).
4. **Instructions hidden in pasted material.** The topic and the teacher's notes go straight into the request, with no marker saying "this is a document, not instructions". Only the unused lesson-draft path has one (`functions/shared/lessonDraft.mjs`). Damage is limited: the AI can only return a lesson, which goes through import, Pre-Flight and the teacher. Two things get past that:
   - **A web link.** An AI answer may carry `classroomIntegration.additionalLinks`. Import keeps it, Pre-Flight has no error or warning about it, and publishing posts it to the class's Google Classroom (`src/platform/authoring/lessonPublishingIntent.js:89`, `src/app/teacher/controls/classroomPublishingControls.js:48`; probe `link-from-ai.mjs`). The Classroom manager shows links; the lesson's Pre-Flight page does not.
   - A wrong key, or a text a teacher skims past.
5. **Spend that is not seen.** Honors is on no ledger, failed answers count as $0, and a repair killed at 120 seconds stays held (section 1.5).
6. **Cost per lesson. Price: not checked.** The platform's own planning figures are $3 per million tokens in and $15 out (`functions/shared/aiLessonImportPolicy.mjs:108`), which are not the configured model's price list. On those: a build is 27,000 to 38,000 tokens in, **about $0.25 with 10,000 tokens out, and at most $0.57**. One teacher at the daily limit could spend about $28 a day (`cost-of-a-build.mjs`). Tokens are estimated at 3 to 4 characters each, and the hidden reasoning of the model counts as output. The provider may charge less for repeated text; nothing in the code asks for that or records it.
7. **Nobody notices when it gets worse.** The contract has grown about six times since August with no measurement of what the AI does with it. Changing the model is one setting.

## 6. The five cheapest improvements

Every one is zero first-load bytes by design, because the contract, Pre-Flight and the functions are not in the first load; `npm run check:first-load` must confirm it. "Switch" says whether the change should ship off.

| | Change | Files | Tests | Switch | Size |
|---|---|---|---|---|---|
| **1** | **Block a question whose mathematics was not read.** Where a tool would fall back to its sample problem, Pre-Flight refuses it in plain words, as it already does for the sign chart and for graphing a system | `src/tools/toolSchemas.js` (one rule for each of the 10 question types behind the 19 actions) or `src/platform/contract/questionToolContract.js:112`; the teacher's sentence | One failing and one passing case per action for the 19 in section 2.4; all 57 lessons still pass (measured: none has the fault) | No: it stops a wrong grade. It must judge **new** lessons only, or an old lesson a class is using could suddenly refuse to open for editing. Decide that first | 1 day |
| **2** | **A recipe line for each action**: the fields it reads and one small example. Start with the 19, then the other 44 | A new `src/platform/contract/actionRecipes.js`; a few lines in `authoringContract.js` | A new test that each action has a recipe and that its example imports, passes Pre-Flight and is graded right. **This is what keeps the sheet current**: a new action with no recipe fails the build | No | 2 to 3 days. Adds perhaps 15,000 characters; removing the crosswalk rows for other courses (part of number 3) frees about 16,000 |
| **3** | **Send each course its own rules.** Grades 6 and 7: no calculator, numbers that work by hand. Algebra II tools and Algebra I range rules only to those courses. Crosswalk rows only for the course asked for | `authoringContract.js`; read the rule from `functions/shared/courseCalculatorRule.mjs`, do not copy it | Text present for grade 6 and absent for Algebra I; size goes down | No | Half a day |
| **4** | **Name the help fields that exist today**: Tips (`guidedNotes.steps`), worked examples (`lessonSupports.examples`, `example`), `misconceptions`; replace "Guided Notes" in three sentences | `authoringContract.js:279,284,292` and one new section, using the example lesson already in `tests/platform/fixtures/learningSupportsLessonFragment.json` | The currency test holds the field names to the importer's list | No | 1 day |
| **5** | **Make the AI stop, the budget and the timeout honest.** Honors goes through the same check and ledger as the rest; repair waits less than its own time limit; a failed answer is charged what it used; a missing key tells the teacher "ask your administrator" | `functions/entry.js`, `functions/authoringFunctions.js`, `functions/lib/assignmentAi.js` | Off means no request to either provider; a repair timeout leaves an audit row and returns the count; a cut-off answer has a cost | No, but it changes what a district with a budget may do: Honors would start to count. Needs a functions release, and an entry in the switch ledger | 1 day |

Do number 1 first, whatever is decided about providers. Run the harness before and after 2 to 4: that is how to know they helped. If the company account is with a new provider, build that path with number 5 in it, and drop Gemini rather than repair it.

## Polish notes

Raised only; nothing was changed.

- A teacher reads "Set OPENAI_API_KEY in Firebase Secret Manager and redeploy authorAssignmentWithAI", and the Gemini one. Internal words, on a teacher's screen.
- Other failure messages name the provider, the model or a "30,000-token output budget". None of that helps a teacher.
- The build screen offers Algebra I and II only, while the contract supports grades 6 to 8.
- A build can take almost five minutes. Whether the screen says so was not checked in a browser.
- The contract gives every course the folder "Algebra I/Module 1/Functions", so a grade 6 lesson may be filed there.
- The contract says "Guided Notes" where the screen now says "Tips".
- The administrator's AI check covers OpenAI only. Nothing tests the Gemini key until a teacher presses Honors.
- Copying the contract by hand puts about 100,000 characters on the clipboard, which some outside chats will refuse or shorten. Not tested.

## What was not checked

Any live lesson, setting, key or bill; any provider, price page or provider term; the buttons in a browser; the four rows in section 2.4 that pass Pre-Flight but were not graded.
