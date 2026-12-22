# After Q91 and Q92: the plan before any build

*Design only: nothing here is built. Lane `claude/lane-solver-anywhere-design`, 2026-12-21. The lanes lead's request of 11:07 UTC. The owner's answers, as recorded by the integrator (about 10:10 UTC):*
- *Q91: story questions are admitted, with the warning as written. On the byte cost, neither way is chosen yet; the smaller way's estimate comes first.*
- *Q92: yes to the marker. The district switch stays off until the marker exists.*

## 1. Story questions: the rule change

**The gate that changes is slice 5's item gate**, `solverSupportOfferFor` in `src/platform/algebra/solverSupport/solverSupportEntry.js`. Today, after the resolver says yes, it also requires the question's own prompt to hold an equation that the set-up check marks `ready` or `choose` (`solverSupportItemSetsUp`, reason `itemDoesNotSetUp`).

- **Proposed:** remove that requirement. The resolver's answer alone decides. Nothing replaces it in the gate: a story question has no equation of its own to check, and the student writes one.
- `solverSupportItem.js` remains only if something still needs it. It may go, along with its test.

**What still stops a label-equation or drawn-text item, without that gate.** Every refusal below lives in the resolver (slice 1b), which runs before the item gate and does not depend on it. Each is already tested by calling `solverSupportOffer` directly, with no item gate in the path:

| The audit's constructed item | Refused by | Reason |
| --- | --- | --- |
| "Find the mistake in Maya's work" (`stimulus.steps`) | the stimulus rule | `carriesStimulus` |
| "Kai's work: 6x − 4 = 4x + 2, so 2x = 6" as the heading | the drawn-text rule | `drawnTextHoldsEquation` |
| An equation in an answer label ("4(2x − k) = 8x − 12 has … when k =") | the label rule | `labelHoldsEquation` |
| An equation in a placeholder, a graph caption, a candidate graph's label, a figure label | the field-text and drawn-text rules | `labelHoldsEquation` / `drawnTextHoldsEquation` |
| A table, matrices, a math display | the carrier rules | `carriesTable` / `carriesMathDisplay` |
| DOL5 Review q21 (both copies), m3l1h-pr-9, m3l1h-pr-10 | the refused list (and q21's table, pr-9's and pr-10's labels) | `excludedItem` |
| "Which step is wrong?", "Who is correct?", "Lee got x = 5 for 2x + 3 = 13. What should x be?" | **nothing yet: wording only.** These all hold an equation in the prompt, so the item gate never stopped them either. Removing it changes nothing for them. Only the marker (section 3) closes them | — |

So removing the gate admits exactly the questions the resolver admits that have no equation in their prompt.

**The warning, exact words, and where it shows.** No new text. The panel's two sentences come first, before the input, exactly as in the parked slice 5 (`SOLVER_SUPPORT_TEXT`):
1. "If you make a move here, this question counts as done with help. It still earns its points, but it counts less toward mastering this skill and doesn't count toward unlocking Recovery."
2. "The solver checks your moves, not your equation. Check your equation against the question."

After solving, the result line: "Your result: u = 12. Does u = 12 make sense in the question?" It is never judged. The answer box grades as today.

**The new count: 19**, all Algebra I (from the recount on the recut head; instanced by the platform's own generator):
- **The 11 of today:** DOL5 Review q08, q10, q20, q23; the Honors copy's q08, q20, q23; T1 L1 Honors pr-15; T2 L1 Honors pr-16; T2 L2 Honors pr-15, pr-16.
- **The 8 story questions:** DOL5 Review q07 (triangle perimeter), q09 (T-shirts), q13 (locker plans); the same three in the Honors copy; Honors q33 (machine rental); T1 L3 Honors pr-16 (delivery driver).
- pr-9 and pr-10 stay refused by name, so 11 + 8 = 19, matching the resolver's 19 admitted today.

### The 8 story questions, one by one (the lead's ruling of 17:02 UTC)

Read from the built-in lessons on main `d65260fb`, each instanced by the platform's own generator, with what the screen draws beside each.

| Lesson | Section / id | Prompt (shortened) | What the student must write | Drawn with it | Could the drawn thing hand over the equation? |
| --- | --- | --- | --- | --- | --- |
| DOL5 Review | `dol5-review-practice` / q07 | Triangle JKL: JK = x, KL = 10, JL = 2(x − 2); the perimeter is 4x. What are JK and JL? | x + 10 + 2(x − 2) = 4x, then JK and JL from x | **figure**: a triangle with side labels "x", "10", "2(x − 2)" and a spoken description | **No.** The labels are the prompt's own expressions; the equation (the sum equals 4x) is the student's to write. Every string passes the drawn-text rule |
| DOL5 Review | q09 | Youth shirts $12, adult $18; 11 shirts; $168. How many adult? | 12(11 − a) + 18a = 168 (or a two-letter system, solved for one letter) | nothing | — |
| DOL5 Review | q13 | Lockers, plans A and B; "Use the graph to estimate the solution of the system" | Two equations read off the graph (y = 5x + 20, y = 9x), then solved | **graph**: two lines labelled "Plan A" and "Plan B", axis titles and units; no equation as text | **Not as text**, but see the flag below: the item asks for an estimate from the graph |
| DOL5 Review Honors | q07, q09, q13 | as above | as above | as above | as above |
| DOL5 Review Honors | `dol5-honors-review-practice` / q33 | Company A: $14 + $11 an hour; B: $26 + $5 an hour. When are they equal? | 14 + 11h = 26 + 5h | nothing | — |
| T1 L3 Honors (inequalities) | `practice` / pr-16 | A driver earns $15 a shift + $0.20 a mile, t. **The inequality 0.2t + 15 ≤ 30** describes shifts paying at most $30. Greatest number of miles? | **Nothing new: the prompt gives the relation.** Typed as 0.2t + 15 = 30, the solver gives t = 75, the answer | nothing | **Yes, in effect:** see the flag below |

**The lanes lead's rulings on the two findings (22 Dec, 04:49 UTC):**
- **Finding 1, a rule kept:** pr-16 stays refused. The one narrow rule of the old item gate is kept, in the resolver: a question whose prompt holds an inequality is refused (`promptHoldsInequality`). The reason: the prompt holds the relation itself, so typed with "=" the solver returns the answer. **The count is 18, not 19.**
- **Finding 2, RULED BY THE OWNER (Q143, answer (b); relayed by the lanes lead at 05:34 UTC, 22 Dec):** refuse solver support on any question whose prompt asks the student to use a graph it carries. This is the second kept rule, beside the inequality rule; it is written out in "The second kept rule: a graph the prompt asks the student to use" below. **The count is 16.** Plan text only: slice 5 stays parked and nothing is built.

### The second kept rule: a graph the prompt asks the student to use

**The rule (`promptUsesCarriedGraph`), in the resolver beside `promptHoldsInequality`:** a question is refused when BOTH hold.
1. **It carries a graph that draws something.** The stored question has a `graph` with at least one function, point, line or segment.
   - A graph object that is only a window (`xMin`, `xMax`, `yMin`, `yMax`, steps, axis labels) sets up the student's own drawing. It carries nothing to read, so it does not count.
   - On the built-in lessons, 197 questions have a `graph`; 57 of them draw something.
2. **Its prompt directs the student to a graph.** The prompt contains the word "graph" in any form: graph, graphs, graphed or graphing. It is matched as a whole word, case-insensitive, on the prompt text after entities are decoded.

Both are needed:
- **The carried graph alone is too wide.** A drawn figure the prompt never mentions is decoration, and the drawn-text rule already covers what it shows.
- **The wording alone is too wide.** T2 L1 Honors `m3t2l1h-pr-16` ("The graphs of y = 3x − 7 and y = −2x + 8 intersect at the point (a, b). What is the value of a + b?") names graphs but carries none. Its equations are in the prompt, and it stays admitted, as today.

**What it refuses, across all built-in lessons** (1,729 questions in 57 lesson files on the 1b head, instanced by the platform's own generator):
- **44 questions in 22 lessons** meet both conditions.
- **42 of them are already refused** by the existing rules: 26 for `notASolvingStandard`, 16 for `notATypedResponse`.
- **It newly refuses exactly 2:** DOL5 Review `dol5-review-q13` (locker plans, A.3G "use the graph to estimate") and the same question in DOL5 Review Honors. Among today's admitted questions, the carried-graph condition alone would catch the same two; the wording alone would also catch `m3t2l1h-pr-16`.

**The admitted count: 16, all Algebra I.**
- **The 11 of today**, unchanged: the inequality rule and the graph rule refuse none of them.
- **5 story questions:** DOL5 Review q07 and q09; the Honors copy's q07 and q09; Honors q33.
- **Refused by the kept rules:** T1 L3 Honors pr-16 (the inequality rule) and both q13s (the graph rule).
- 19 − 1 − 2 = **16**.
- Today's resolver on the 1b head admits 19, because neither kept rule is built yet. Both land with slice 5's narrowing of `solverSupportItem.js` into the resolver, while slice 5 stays parked.

**Its pins, for when it is built:**
- Both q13s are refused with `promptUsesCarriedGraph`.
- `m3t2l1h-pr-16` stays admitted: it has the word, no graph.
- A question that draws a graph but whose prompt never says "graph" is admitted.
- A question whose graph is only a window, and whose prompt says "graph the line", is not refused by this rule. It is already refused as not a typed response.

**Two findings for the audit and the owner before this is built** (both now ruled; see above):
1. **pr-16 should stay refused.** Slice 5's item gate refused it for a reason the plan did not name: the set-up check refuses an inequality ("The solver here takes an equation with one = sign. It does not take an inequality yet."), and the item gate also refused any prompt whose only relation is an inequality (`solverSupportPanel.test.mjs` line 127, "Solve 3x + 5 < 20."). Removing the gate admits pr-16, whose prompt holds the relation itself; typing it with "=" hands over the answer.
   - **Proposed:** keep one narrow rule from the old gate. A question whose prompt holds an inequality (the same sign test as the drawn-text rule, restricted to < > ≤ ≥ and their look-alikes) is refused, with the reason `promptHoldsInequality`.
   - That makes the count **18**, not 19.
2. **q13 (both copies) is a graph-reading item (A.3G, "use the graph to estimate").** Nothing drawn hands over an equation as text. But the solver lets a student skip the graph: read the intercepts and slopes, write two equations, solve exactly. The task's skill (estimating an intersection from a graph) is then not what the student did. That is the owner's call:
   - keep it (the student still has to read the graph to write the equations); or
   - refuse questions that carry a graph the prompt asks them to use, with a rule or by name.

**What happens to `solverSupportItem.js` and its tests:**
- With the gate removed, `solverSupportItem.js` has no caller. It and its test (`solverSupportPanel.test.mjs`, "the item must set up …", lines 116–128) are deleted, or narrowed to the inequality rule above if that is kept. The narrowed rule would live in the resolver, beside the other structural rules, so it holds for any host.
- `solverSupportSetupCheck.test.mjs`'s importer pin (line 273) loses `solverSupportItem.js`.
- The panel test's "the engine imports none of …" pattern (line 145) drops the name.
- The browser driver's `item=story` case (`tests/browser/solverSupportPanel.mjs` line 161) flips from "no button" to "the button, and the warning first".
- Each change is in the parked slice 5, so nothing changes until it is unparked.

## 2. The smaller always-loaded part

**The aim:** the dynamic entry statically reaches only modules nothing else reaches, so no existing module's set of entries changes and the bundler moves nothing. The measurements showed the splits come only from shared modules that the resolver (slice 1) and the set-up check (slice 2) import themselves. Every one of those is already in QuestionEngine's graph.

**The functions that would take their shared modules as arguments:**
- **Slice 1, `solverSupportPolicy.js`:** its body moves into a core module that exports `createSolverSupportPolicy({ resolveCalculatorPolicy, resolveQuestionRuntimePolicy, QUESTION_RUNTIME_MODES, normalizeActivityRole, COURSES })`. That function returns the same exports as today (`solverSupportOffer`, `v5QuestionRefusal`, `labelHoldsEquation`, the lists and reasons). `solverSupportPolicy.js` keeps its name and exports, imports the four modules, and binds the core.
- **Slice 2, `setupCheck.js`:** the same shape. The core takes `{ latexToExpression, parse, usesRelationWorkspace, typedSideReadable, unreadableSidesMessage }`, and `setupCheck.js` binds it.
- **Slice 5:** the entry imports only the two cores, the panel, the item module (if kept) and `assignmentAiService.js`. QuestionEngine hands the dependencies in, as it already hands in the step board (fix 1).

**Behaviour stays byte-identical.** The same code runs; only where its imports come from changes. The audited tests keep importing `solverSupportPolicy.js` and `setupCheck.js` unchanged and run against the bound modules, so every assertion and every mutation carries over. One new test binds each core with the real modules and checks it against the bound module over the 5,834-case corpus and the resolver's own fixtures. A second pins that the cores import nothing.

**Expected deltas:**
- **First load:** way (D)'s −22 raw, 0 new files.
- **QuestionEngine chunk:** about +2 KB raw (the measured +1,921 for the candidate, the effect and the slot, plus about 0.2 KB of handed-in bindings).
- **The entry chunk**, fetched only when the cheap checks pass: about 18 KB raw, unchanged.

**What could still make the bundler move something:**
- **Export lists, likely:** QuestionEngine would import some bindings it does not import today (for example `resolveQuestionRuntimePolicy`). If a first-load chunk does not export one yet, that chunk grows by its export entry and export letters are renamed, as option (e) showed: `testCyclePreflight` +7 raw.
- **The chunk optimizer:** a new dynamic entry changes its inputs even when no module's set of entries changes. Unlikely, but not proven.
- **React and the JSX runtime:** these are whole vendor chunks that every entry reaches, so they gain the entry as a whole and do not split. That is how the measured runs behaved.

**How sure I am of +0:**
- **Exactly +0 raw on every page: not sure, about even odds.** The export-list growth above is the likely exception.
- **At most about +30 raw and 0 new first-load files: fairly sure, about 80%.**
- I would build it in a scratch tree and measure before cutting anything. If the export growth shows, handing in the very bindings QuestionEngine's chunks already export removes it.
- **The cost of the plan:** slices 1 and 2 (both TAKE) are reopened for a refactor with no change in behaviour, and both go back to the audit.

### Measured (scratch only, 22 Dec, 04:54 UTC; the lead's ruling of 17:02: a number for the owner, not a go)

**How it was built, in a scratch tree only:**
- The parked slice 5 (fix 1 included) was placed on the final stack head `204575e6` (main `d65260fb` + slices 0–4 + 1b). The one conflict, `supportUsage` in `QuestionEngine.jsx` (where #866 adds answer-choice evidence), was joined: #866's object first, then the solver flag.
- `solverSupportPolicy.js` and `setupCheck.js` each became a core with no imports, plus today's module binding the real imports. The audited tests import today's module unchanged; the cores have their shared modules handed in.
- The entry, panel and item import only the cores. QuestionEngine hands in what they need when the entry loads.
- The scratch diff over the parked slice 5 is kept at `slice-patches/wip/SMALLER-ALWAYS-LOADED-PART.SCRATCH-MEASUREMENT-NOT-FOR-AUDIT.diff`. Nothing is cut.

All numbers are byte-exact, raw / gzip, against the stack head's own build.

| Variant | signIn | studentHome | teacherHome | First-load files whose content changes | New first-load files | QuestionEngine chunk (lazy, every question) | Fetched only after the cheap checks pass |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **f: every shared module handed in** | +0 / +2 | **−15** / −15 | **−15** / −29 | App (way D's −22); `testCyclePreflight` +7 (one more export: `QUESTION_RUNTIME_MODES`); export letters renamed in five more | 0 | +2,414 / +803 | entry 21,315 / 8,442; `assignmentAiService` +36 / +12 |
| **g: as f, with `PRACTICE` handed in as `resolveQuestionRuntimePolicy('practice').mode`** | **+0 / −2** | **−22 / −56** | **−22 / −92** | **App only** (way D's −22) | **0** | +2,450 / +812 | the same |

**Plainly: yes.**
- Variant g reaches **raw below 0 on all three pages with 0 new first-load files**, and the only first-load file whose content changes is way D's App (−22).
- Variant f is also raw ≤ 0 everywhere (−15), but `testCyclePreflight` grows by one export because QuestionEngine imports `QUESTION_RUNTIME_MODES`, which no chunk exported before.
- Getting exactly the floor (g) needs that one constant written as the literal `'practice'` in QuestionEngine. That is a duplicated value, small but real.

**Every chunk whose content changes anywhere in the build (variant g):**
- App (way D);
- QuestionEngine;
- `assignmentAiService` (+36, the flag's export);
- `StepByStepAlgebraCore` (+8, one more export);
- export letters renamed with no change in raw size, in AssignmentAiHealth, AssignmentQuestionEditor, MultiRelationAlgebraCore, SystemsWorkspace and LessonPreflightModal, plus AssignmentIntake (−5);
- the new `solverSupportEntry` chunk.

Every other chunk is byte-identical.

**What it costs, measured or not:**
- **Tests.** In the scratch tree, slice 1's and slice 2's behaviour tests pass unchanged against the bound modules. Their importer pins (which file may import the resolver or the set-up check) and two source-text tests fail, as expected: those pins would be rewritten to name the cores. The panel tests that call the entry need it bound first.
- **No browser timing or driver run** was done on the scratch tree.
- **This reopens slices 1 and 2 (both TAKE) and slice 5**, and needs the integrator's page first, as the lead ruled.

## 3. The marker (Q92): slices, in order

The marker is `studentTask: "errorAnalysis"` on a V5 question. The owner's answer took the recommendations, so it is **option B**: unmarked means "not known", and the teacher confirms each question in Pre-Flight.

| # | Slice | What it touches | Integrator territory or a server callable? | Can it be built switched off now? |
| --- | --- | --- | --- | --- |
| M1 | The field in the authoring contract | The V5 question schema and authoring contract; kept through import (`assignmentBlueprint.js`), Pre-Flight review (`preflightV5Review.js`) and canonical storage (`storedAssignmentV5.js`) | **Not traced yet:** whether a server-side schema or callable strips unknown question keys. If one does, it is a server change | Yes: an inert field that nothing reads |
| M2 | The resolver reads it | Slice 1b's resolver: `errorAnalysis` refuses first; under option B, a question also needs the teacher's confirmation (from the assignment's `toolPolicy`) | No: the resolver is loaded by nothing | Yes |
| M3 | The built-in lessons | Mark DOL5 Review q21 (both copies) and every item the tripwire's wording flags. A lesson check requires the marker where the wording matches | No (content and tests) | Yes: data nothing reads |
| M4 | Pre-Flight confirmation list (option B) | Slice 4's setting: when the teacher turns the solver on, list every question where the button would appear, to confirm or untick. Show a warning, never a block, for unmarked questions whose wording looks like error analysis. Store the confirmed ids in `toolPolicy` | Rules if they validate `toolPolicy`'s keys (**to check**). No grading code | Yes: behind slice 4's setting, itself behind the district switch |
| M5 | The lesson builder | `AssignmentQuestionEditor`: one plain question, "Does the student judge or correct work that is shown to them?" | A new screen id in `districtLaterScreens.js` would be integrator territory. Gating it behind slice 4's existing gate avoids that | Yes, if gated |
| M6 | The AI's instructions | `functions/lib/assignmentAi.js`: ask for the field | **Yes: a server callable changes (a deploy)** | The field is inert until M2 reads it. The instruction itself cannot be switched per district without reading district settings in the callable |

**No slice touches grading code or `.github`.** The district switch stays off until M1–M4 are on main; M5 and M6 make marking easier but are not needed for safety under option B.

`sectionTitle` (for example a teacher's section titled "Find the error") is read by nothing today. It belongs with the marker: M4's wording warning should read it too.

### The marker's unknowns, traced (read-only, on main `d65260fb`; the lead's ruling of 17:02 UTC)

**M1: what strips or rejects an unknown question key.** Tested by putting `studentTask: "errorAnalysis"` on DOL5 Review q21 and running each stage.

| Path | Keeps an unknown question key? | Where |
| --- | --- | --- |
| **Import (teacher JSON), and every path through the authoring compiler** | **No: stripped.** `compileOne` builds the question from `copyCommon`, which copies only a named list of keys | `src/platform/contract/authoringIntentV5Core.js:220` (`copyCommon`), the list at `:241`; called from `assignmentBlueprint.js:680` (`compileAuthoringIntentV5`) |
| Import of a MathMaster portable export | Yes: not recompiled | `src/assignmentBlueprint.js:684-686` |
| Schema normalizing (`normalizeAssignmentV5`) | Yes | `src/platform/contract/assignmentSchemaV5.js` |
| Pre-Flight review, canonical storage, stored read-back | Yes (tested: a compiled question carrying the key keeps it through all three) | `preflightV5Review.js`; `storedAssignmentV5.js:304` (`canonicalV5PersistencePatch`) |
| Copy (duplicate an assignment) | Yes: the stored assignment is spread into the copy | `src/app/teacher/workspaceAssignmentActions.js:1214-1243` |
| AI build (`authorAssignmentWithAI`) | The server's response schema lets any key through (`additionalProperties: true`); the result then goes through the compiler, which strips it | `functions/lib/assignmentAi.js:38-63`, then the compiler row above |
| **Question repair (AI or pasted)** | Keeps what the replacement carries. **A replacement that OMITS the key silently unmarks the question**: only `PLATFORM_OWNED_FIELDS` are restored from the live question | `src/platform/preflight/questionRepairImport.js:222` → `src/platform/contract/platformOwnedFields.js:43-55` |
| Lesson import (#862, server-only, no screen yet) | **Rejects** any key the model adds: the draft schema is strict (`additionalProperties: false`), and its rows are not V5 questions yet | `functions/shared/lessonDraft.mjs:31-55` |
| Firestore rules on save | Do not look inside questions | `firestore.rules:2132-2139` |
| Server triggers on an assignment write | Only `shadowAssignmentKeys`, which copies answer keys; it changes nothing in the question | `functions/entry.js:357` |

So M1 is: add `studentTask` to `copyCommon`'s list (`authoringIntentV5Core.js:241`), and make repair keep it. Either add it to the fields a repair restores, or have the repair contract require it (`authoringContract.js` exports `PLATFORM_OWNED_FIELDS`). The lesson import needs a field in its strict schema only when its draft becomes V5 questions.

**M4: does anything constrain `toolPolicy`'s keys?**
- **No.** `firestore.rules` lets a teacher create or update an assignment with any content except `studentOverrides`, the server-owned fields and per-student fields (`firestore.rules:2132-2139`).
- `serverOwnedAssignmentFields()` (`:2042` on) does not name `toolPolicy`. No server validator reads it on save; the AI schema lists `toolPolicy` as a free object (`assignmentAi.js:52`).
- **That is what let slice 4's `toolPolicy.solverSupport` through, and it would let a confirmation list through the same way.** No rules change is needed for M4.

**M6 corrected:**
- The AI's detailed authoring instructions are built **in the browser**, by `buildAuthoringContract` in `src/platform/contract/authoringContract.js` (`:548`), and sent as the prompt. The server's system text only says "Follow the supplied MathMaster contract" (`functions/lib/assignmentAi.js:125-135`).
- So asking the AI for `studentTask` is a **client change** to `authoringContract.js`, **not a server callable change**. The lesson import's own instructions and schema (`functions/shared/lessonDraft.mjs`) are server-side, but they only matter once that draft becomes V5 questions.

**Which slices touch the integrator's list** (rules and indexes, `districtTenancy.mjs` and `district*` files, `functions/shared/serverGrading`, `functions/gradingFunctions.js`, `src/platform/grading`, grader components, `.github`), once traced:
- M1: no (`src/platform/contract/*`, `src/platform/preflight/*`).
- M2: no (the resolver).
- M3: no (lesson content and its checks).
- M4: no (no rules change; slice 4's component and the assignment's `toolPolicy`).
- M5: no, if the builder's question is gated behind the existing `teacher.solverSupport` screen; yes if it needs a new screen id in `districtLaterScreens.js`.
- M6: no (client contract text).
- None changes a server callable, unless the lesson import is included. **None touches grading code or `.github`.**

## 4. The 100 ms budget

**Measured** on a production build of the harness, 390 px, 4× CPU slowdown, median of 9, before fix 1:
- Start → board: **218 ms**.
- A move on the panel's board: **146 ms**, against **161 ms** for the native step solver. So moves are no slower than the native solver, but both are over 100 ms.

**What it would take:**
1. **Start → board, likely reachable:** mount the board hidden as soon as the check says `ready` (while the student is still looking at the Start button). Throw it away if the equation changes, and make Start only reveal it. Most of the 218 ms (React mount of the step board, the mathfield's first upgrade, the first parse and layout) then happens before the press. **Estimate: under 100 ms from Start; not measured.** The cost is that work runs while typing, and any typed change needs a remount.
2. **Seed the board with the set-up check's parse:** this saves the repeat parse of the starting equation. Small: a few milliseconds at most.
3. **Moves, not this lane's to fix:** the panel's 146 ms is the step engine's own per-move cost, already under the native 161 ms. Getting it under 100 ms is engine work shared with the native solver (#854's notes put a played example at about 200 parses). **I'd suggest the budget for moves be "no slower than the native solver"**, and 100 ms kept for Start → board.
4. **Before any of it:** a performance trace of Start → board on the production harness to confirm where the 218 ms goes. The split above is an estimate, not a measurement.

### Traced (22 Dec; the lead's ruling of 17:02: trace first, no build)

**Setup:** a production build of the harness, 390 px, 4× CPU slowdown. It ran the parked slice 5 with fix 1, on the final stack head (scratch tree, nothing cut), with the same press-to-drawn-board timing as the driver.

| What | Median of 7 |
| --- | --- |
| First Start on a page | **203 ms** (was 218 before fix 1) |
| A second Start on the same page (close, set up another equation, Start) | **73 ms** |

**So about 130 ms of the first Start is paid once per page, not per Start.**

A sampled CPU profile of the first Start (the profiler itself inflates the total, to 311 ms median) puts the work at:
- about 300 ms of script, against about 19 ms of layout and 13 ms of style recalculation;
- **about half the script is mathjs's simplify** (the `simplifyRulesParsedOnce` chunk, about 159 ms per Start). Its own header says the default rules' trees are built "on the first simplify, never at import". The rest of that chunk's time is the first simplify calls themselves, before the engine is warm;
- about 94 ms is React's first mount of the board (the bundle holding react-dom, plus `StepByStepAlgebraCore`);
- about 20 ms is `stepAlgebraEquivalence`.

**What it would take (design only):**
- **Do the first-use work before Start.** When the panel opens, or when the check says `ready`, run one warm-up simplify in an idle callback. That builds the rule trees and warms the engine. Better still, mount the board hidden and let Start only reveal it.
- The second-Start measurement says the page can then answer in about **73 ms**, under 100 ms. That is an estimate from that measurement; it has not been built.
- The cost is a moment of work while the student types; a hidden board needs a remount if the equation changes.
- Moves (146 ms, against the native 161 ms) are the step engine's own cost; the proposal that moves be held to "no slower than native" stays a proposal for the lead's board.
