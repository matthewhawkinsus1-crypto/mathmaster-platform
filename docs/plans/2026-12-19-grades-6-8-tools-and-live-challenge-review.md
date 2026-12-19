# Grades 6, 7 and 8: what the platform's tools and Live Challenge offer, against the TEKS

Status: second version, 2026-12-19. A review for the owner and the two leads. It is reading and mapping only: nothing is built, and nothing here is built without both leads and the owner. Every recommendation is a proposal. This version answers the audit of the first version (`348bc125`; record at `docs/handoffs/lanes/builder-audit.md` on `claude/lane-builder-audit`, commit `2ad77da5`). The first version's main claim, that no tool reaches grades 6 to 8, was wrong, and this version replaces it.

Third pass (earlier), after the re-audit of `c19af95e` (take with changes): the "no picture" sentence is reworded (eight tool questions do show a graph or a mapping); the rule now says where "describe", "compare" and "give examples" fall, and four rows moved to "in part" (6.4D, 7.6E, 7.10B, 8.6A), so the totals are 67, 61 and 12; the picture option (kind b) now names the files it would touch and marks the grading question "to be checked with the integrator".

Fourth pass, on the builder lead's second-pass brief: every TEKS code and sentence checked against the plain text of 19 TAC chapter 111, subchapter B, July 2025 (one difference found in the repository's TEKS file, section 8); a STAAR-designation column from the owner's readiness list added to the coverage tables, with the gaps re-ranked readiness first (section 4); the owner's answers folded in (section 7); the three 2025 advanced courses mapped (section 5); a first-batch plan added (section 6). The owner's list could not be checked against TEA: the network refused the three TEA links.

**Where the owner's reference files are.** Every path under `docs/reference/teks/` on this page (the TAC text and PDF, the readiness list, the README) is held only on branch `claude/district-platform-phase2`, commit `a32f8a972`. They are not on this branch or on main. To read one: `git show a32f8a972:docs/reference/teks/<file>`.

**Correction to the Grade 7 Advanced match (audit's addendum).** The audit is right: 8.12F belongs in the list of 29 grade 8 standards, not 8.5H. 7A.14C and 8.12F read word for word the same (checked against the TAC text; my script scored it 0.76 only because a trailing line of the TAC page was glued onto the end). 7A.8C differs from 8.5H by one word ("relationships" against "functions"), so it is a reworded one, and my script's 0.95 had put it with the same ones. The totals do not move: 29 grade 8 standards, 5 reworded.

## What changed since the first version

| Audit finding | Answer | Where |
|---|---|---|
| 1. "No tool reaches grades 6 to 8" is false | Agreed. The catalog's course list gates nothing. 22 active grade 6 to 8 questions open a registered tool. Reach is now derived question by question, with the script shown | "How I found what a student can open", section 1 |
| 2. Calculator inside a tool (Function Investigation, grade 7) | Moved into the no-calculator section and raised as an owner question. I also checked what the calculator flag does: nothing reads it | Section 3, owner question 1 (section 7) |
| 3. Rows contradicted by the questions (6.9B, 7.10B, 8.4B, 8.9, 8.5A, 8.5B, 7.4A, 7.7) | Redone, with the tool count shown in its own column. Gaps A and C redone, ranking redone | Section 2 and section 4 |
| 4. "Covered well" rule applied unevenly | One rule, written once, applied to every row. "Covered well" is gone from the headline; it now says "the answer type suits the standard's verb" | "The one rule", section 2 |
| 5. Inventory points | Two of three taken. One not taken: I find one tool, not three, that cannot be used in an assessment. The three other files are now in the inventory. Live Challenge is now stated as "not offered on the teacher screen", with the server fact | Section 1; see the note under 1a |
| 6. Costs and territory | Every option now names the files, the grading row, the switch ledger and the first-load check | Section 4 |

## The short version, for a teacher

- **Grade 6 to 8 students work in My Math Path, and a few of its questions open a tool.** Path holds 237 grade 6, 212 grade 7 and 227 grade 8 questions. Of those 676, 22 open a registered tool: Number Line and Intervals (9 questions), Function Investigation (7), Step by Step Algebra (4), Mapping Diagram (1) and Systems Workspace (1). The other 654 take a typed number, expression, equation, inequality, ordered pair or a choice. The catalog's course list (Algebra I, Algebra II) is advice to authors and gates nothing.
- **Few questions show anything but words.** Eight tool questions show a graph or a mapping inside the tool (7 Function Investigation, 1 Mapping Diagram). Every other given material is a table (67 questions) or one list of ordered pairs. No question shows a data plot, a diagram, a tree or a net: about 90 questions are tagged with one of those and describe it in words. The platform can draw a triangle, rectangle or angles on a line in a question (`figure`), and none of the 676 uses it.
- **Live Challenge is not offered to these grades on the teacher screen.** The screen lists Algebra I and Algebra II classes only. The server does not refuse another course; it treats it as Algebra I. That is stated as a fact for the integrator; this page proposes nothing there.
- **Against the standards (140 content standards: 52, 43 and 45):** for 67 the answer type suits what the standard asks; for 61 it suits in part (the standard asks the student to draw, build, model, explain or compare, and the questions only compute or choose); 12 have no question (financial literacy). This is a count of how well answer types suit verbs. It is not a measure of how much of the TEKS a student learns.
- **Biggest gaps:** models and manipulatives (10 standards), questions that ask for a number where the standard names a model, an equation or a description (14), data displays to build or read (9), building a table or graph from a situation (7), and explanations, examples and stories in words (8).
- **Cheapest first step:** the platform already has tools wired to Path that grades 6 to 8 barely use (Graphing, Number Line and Intervals, Function Investigation, Data Modeling Lab). More questions that use them, and rewritten questions, need no new tool. New tools are the costly part, and each one needs the integrator's grading work. The integrator's check of the answer checker (not yet audited) narrows this: of the first batch's 29 questions, 25 can be written now under its authoring rules, and the 4 that plot isolated points (6.11) cannot (section 6).
- **No calculator in grades 6 and 7.** The rule is built and on. One tool that grade 7 questions open, Function Investigation, carries a calculator flag, so the owner has taken it out of grade 7 questions until the tool is checked (section 7, question 1).
- **Readiness first.** By the owner's list (not checked against TEA), 42 of the 140 standards are readiness, 87 supporting and 11 not assessed. 27 readiness standards suit; 15 are in part and none has no questions. The 15 sit in four gaps: a number is asked where the standard names a model or equation (5), data displays (4), drawing and plotting (3) and building a table or graph (3). Rewriting questions comes first, because it is cheap and covers the largest readiness count.
- **A correction to the brief:** the builder lead's note says 8.12(D) has no questions. It has 5. The first batch adds 3 that compare simple and compound interest over several periods, after all five are read.
- **Advanced courses:** none exists as a course in the platform. Grade 7 Advanced is taught 29 grade 8 expectations, which the grade 7 test does not list (section 5).

## What I read, and how far to trust it

- **TEKS text.** The grade 6, 7 and 8 TEKS are in `functions/shared/texasMiddleSchoolStandards.mjs`. I compared every code and sentence in it with the plain text of 19 TAC chapter 111, subchapter B, July 2025, which the owner placed in `docs/reference/teks/` (the README says it is made from the PDF; the PDF is the authority). All 161 (21 process + 140 content) match except one stray space in 8.8D (section 8). The tables quote that text, cut short. The file holds no readiness labels; those come from the owner's list.
- **Questions.** I read the course question files in `seed/pathQuestionBank/` (grade 6, 7, 8). I read the first question or two of every standard in full, and counted fields over all 676. I did not read every question. Where a verdict rests on two questions, the row says so.
- **Tools and modes.** I read the catalog, registry, capability list, Path tool list and mode list, and the header comments of each tool. I ran one read-only script on the capability list (below). I opened no tool in a browser.

## How I found what a student can open

The first version read `responseFields` and missed the `type` field, which names the tool. The question below is the one that settles reach. It reads only the repository's question files and the registry. Run from the repository root:

```python
import json, collections
root = 'seed/pathQuestionBank/'
n = collections.Counter(); by = collections.defaultdict(collections.Counter)
for g in ('grade6', 'grade7', 'grade8'):
    for q in json.load(open(root + g + '_pathQuestionBank_seed.json'))['documents']:
        if not q.get('active', True): continue
        t = q.get('type')                      # names a registered tool, or is absent
        n[(g, t)] += 1
        if t: by[(g, t)][q['assessedConstruct']] += 1
# also: which given material does a question carry?  q.get('stimulus') -> table / orderedPairs
#       and does any question carry q.get('figure')?  -> none of the 676 does
```

Result, counted by that script (active questions):

| Grade | Tool the question opens | Questions | Standards |
|---|---|---|---|
| 6 | Number Line and Intervals (`intervalNumberLine`) | 5 | 6.9B (5 of 5) |
| 7 | Number Line and Intervals | 4 | 7.10B (4 of 5) |
| 7 | Step by Step Algebra (`stepAlgebra`) | 3 | 7.11A (3 of 5) |
| 7 | Function Investigation (`functionInvestigation`) | 2 | 7.4A (1 of 6), 7.7 (1 of 6) |
| 8 | Function Investigation | 5 | 8.4B, 8.4C, 8.5A, 8.5B, 8.5I (1 each) |
| 8 | Mapping Diagram (`relationMapping`) | 1 | 8.5G (1 of 5) |
| 8 | Step by Step Algebra | 1 | 8.8C (1 of 6) |
| 8 | Systems Workspace (`systemsWorkspace`) | 1 | 8.9 (1 of 6) |
| all | none (typed or choice) | 654 | |

The Path player carries the tool by `pathToolId` (`src/components/student/PathSessionPlayer.jsx`). Path has a contract (a server-side way to mark the answer) for 11 tools, listed in `functions/shared/pathToolIds.mjs`: algebra, system, systemsWorkspace, dataModelingLab, regressionCalculator, graphing2, relationMapping, intervalNumberLine, stepAlgebra, functionInvestigation, multiAnswer. Grades 6 to 8 use 5 of them. The catalog's `courses` is read in two places only: the authoring prompt (`src/platform/contract/authoringContract.js:98`) and a developer page (`src/dev/MathToolsLab.jsx:137`). Nothing there gates a tool.

## 1. Inventory

### 1a. The 27 registered tools

All 27 are in `src/tools/toolCatalog.js` (names and course advice) and `src/tools/toolRegistry.js` (the loaders); each lives in `src/tools/<folder>/`. **Switch:** none found. A tool reaches a student when a question or assignment names it. **Assessment:** I evaluated `src/tools/toolCapabilities.js` (the file re-sets four rows at its end, lines 46 to 49) and exactly one tool is flagged as not usable in an assessment: Solution Review. The audit read three, because the first object lists Open Sort Board and Constraint-Based Function Builder as false, and the later lines of the file set both to true; I ask the audit lane to recheck that. **Calculator flag:** 11 tools carry `supportsCalculator: true` (Data Modeling Lab, Regression Calculator, Systems Workspace, Parabola Geometry Lab, Polynomial Workshop, Sequence Explorer, Complex Plane Lab, Exponential ↔ Log Bridge, Transformations Lab, Function Investigation, Matrix Lab). Nothing in `src/` or `functions/` reads that flag, and I found no calculator code inside Function Investigation, Systems Workspace or Graphing (a search for the word returns nothing). So the flag is a declaration; the calculator beside a Path question is the player's own, which the no-calculator rule governs (section 3).

"Used by grades 6 to 8" counts questions from the table above. "Wired to Path" means it has a Path contract.

| Name a student sees | Folder | What the student does (from names and header comments; not run) | Wired to Path | Used by grades 6 to 8 |
|---|---|---|---|---|
| Graphing | graphing2 | Plots points and lines; the check follows the form of the equation asked for | yes | none |
| Solving Equations Step by Step | stepAlgebra2 | Solves an equation one step at a time; finds intercepts step by step | yes (as stepAlgebra) | 4 questions (7.11A, 8.8C) |
| Linear Table Workbench | linearTableWorkbench | Reads a table, picks two rows, finds the rate of change | no | none |
| Number Line and Intervals | intervalNumberLine | Builds an interval on a number line with open or closed ends | yes | 9 questions (6.9B, 7.10B) |
| Mapping Diagram | relationMapping | Draws arrows from inputs to outputs and plots the points | yes | 1 question (8.5G) |
| Open Sort Board | openSortBoard | Sorts cards into groups | no | none |
| Representation Match | representationMatch | Matches graph, table, equation and words; audits a table | no | none |
| Representation Bridge | representationBridge | Moves a relation through staged forms | no | none |
| Expression Meaning | expressionMeaning | Chooses what each part of an expression means | no | none |
| Function Investigation | functionInvestigation2 | Reads and plots on a graph, with hints that name the move, not the answer | yes (as functionInvestigation) | 7 questions (7.4A, 7.7, 8.4B, 8.4C, 8.5A, 8.5B, 8.5I) |
| Constraint-Based Function Builder | constraintFunctionBuilder | Builds a function that meets stated conditions | no | none |
| Systems Workspace | systemsWorkspace | Solves 2 by 2 and 3 by 3 systems by graph, substitution or elimination | yes | 1 question (8.9) |
| Data Modeling Lab | dataModeling | Sets a line against data, then runs a regression | yes | none |
| Regression Calculator | regressionCalculator | Types expressions or a table; gets a fitted curve | yes | none |
| Sequence Explorer | sequenceExplorer | Explores sequences; each check is marked by the shared grader | no | none |
| Transformations Lab | transformations | Moves and stretches a function's graph (shapes: to be checked) | no | none |
| Answer Formats | responseFormats | STAAR's non-multiple-choice answer types | no | none |
| Radical Workshop | radicalWorkshop | Simplifies radicals and rational exponents | no | none |
| Solution Review | solutionReview2 | A read-only review of a finished response | no | none |
| Inverse & Composition Lab | inverseComposition | Inverses and compositions of two functions | no | none |
| Function Operations Workbench | functionOperations | Adds, subtracts, multiplies, divides and composes functions | no | none |
| Parabola Geometry Lab | parabolaGeometry | Works with a parabola's geometry on a plane | no | none |
| Polynomial Workshop | polynomialWorkshop | Area models, long division, synthetic division | no | none |
| Sign & Solution Analyzer | signSolutionAnalyzer | Sign chart; tests candidate solutions | no | none |
| Complex Plane Lab | complexPlane | Plots complex numbers and their arrows | no | none |
| Exponential ↔ Log Bridge | exponentialLog | Moves between exponential and log forms | no | none |
| Matrix Lab | matrixLab | Matrix operations; matrix solving of systems | no | none |

A tool that is not wired to Path can still be opened from an assignment a teacher builds for a grade 6 to 8 class. I found no such assignment in the repository (all `teacher-import-jsons/` folders are Algebra I or II or a seasonal packet), and did not search teachers' saved assignments, which live in the database.

### 1b. Other student tools outside the registry

Most take no course list in their code and appear wherever a question or assignment calls for them.

| Name a student sees | Where it lives | What the student does | Reaches grade 6 to 8 students? |
|---|---|---|---|
| Calculator (keypad: basic, square root, scientific) | `src/components/CalculatorPanel.jsx`; rules `src/platform/policies/calculatorPolicy.js` | Types and evaluates arithmetic | Removed for grade 6 and 7 classes by the rule, except with an accommodation. Grade 8: yes, as the policy decides |
| Graphing calculator | `src/components/calculator/`; plan `docs/plans/2026-12-05-desmos-like-calculator.md` | Types equations, sees them graph; table, gray points, zoom | Same as the keypad. Which later phases are on main: not checked |
| Scratchpad (Graph/Draw on the STAAR screen) | `src/ScratchpadOverlay.jsx` | Draws and writes on paper or graph paper | Yes, all courses |
| Number Line question | `src/NumberLine.jsx` | Picks one marked number on a line | All courses; not the Number Line and Intervals tool |
| Step-by-step algebra workspace | `src/StepByStepAlgebra.jsx`, `src/MultiRelationAlgebra.jsx` | Solves equations and inequalities in steps | Through the Step by Step tool (4 questions) |
| Answer boxes | `src/EquationGrader.jsx`, `FractionGrader.jsx`, `LiteralGrader.jsx`, `OrderedPairGrader.jsx`, `SystemGrader.jsx`, `TableGrader.jsx`, `MultiAnswerGrader.jsx` | Types an equation, fraction, ordered pair, system or table | Yes. Grading territory; not touched here |
| Graph question screens | `src/InteractiveGraphWorkspace.jsx`, `GraphAnalysis.jsx` (the same workspace in analysis mode), `GraphLine.jsx`, `GraphStory.jsx`, `GraphScenarioMatch.jsx`, `GraphComparison.jsx`, `FunctionGraphBuilder.jsx`, `PointMeaningBuilder.jsx`, `ContextInterpretation.jsx`, `RelationshipModel.jsx` | Plots, sketches stories, matches graphs to scenarios, explains a point | Function Investigation uses the graph workspace and its analysis mode. The rest: only through assignments |
| Question picture and table | `src/QuestionVisual.jsx`, `src/components/question/QuestionFigure.jsx`, `src/platform/figures/questionFigure.js` | Shows a table, or a drawn triangle, rectangle or angles on a line | Tables: yes (67 questions). Figures: none of the 676 uses one |
| Path given material | `src/components/student/PathQuestionStimulus.jsx` | Shows a table, ordered pairs, a student's work, a list of expressions | Yes |
| Reference sheet on an assignment | `src/components/assessment/AssignmentReferenceSheet.jsx`, `src/platform/assessment/referenceSheets.js` | Opens a formula sheet beside a question that names one | One sheet is registered, `staarAlgebra1`; none for grades 6 to 8. A question opts in with `referenceSheet`; none of the 676 does |
| Digital SAT reference sheet | `src/components/assessment/SatReferenceSheet.jsx` | The College Board's sheet in SAT practice | Not for these grades |
| STAAR screen | `src/components/staar/` | A test screen with toolbar, calculator, notepad, references, Graph/Draw | Built for Algebra I; its only sheet is Algebra I's |
| Language tools tray | `src/components/student/supportTools/SupportToolsTray.jsx` | Translation and read-aloud help | Only a student entitled to it |
| Interactive modeling lab | `src/components/labs/InteractiveModelingLabPlayer.jsx` | Moves sliders, records trials | Only through assignments |
| Information card | `src/ReferenceInfoCard.jsx` | Reads the facts a question gives | Yes |
| My Math Path player | `src/components/student/PathSessionPlayer.jsx` | Answers one question at a time; calculator where policy allows; opens a tool when the question names one | **Every grade 6 to 8 student works here** |

**Switches found on this path:** `COURSE_CALCULATOR_RULE = true` in `src/platform/policies/courseCalculatorSwitch.js` (grade 6 and 7 classes get no calculator), and a per-student calculator accommodation. Nothing else gates a tool or a mode by course or district.

### 1c. The 8 Live Challenge modes

Defined in `functions/shared/liveChallengeModes.mjs`; screens in `src/components/liveChallenge/`.

**Fact for the integrator (stated, nothing proposed here):** the teacher screen lists only classes whose course is Algebra I or Algebra II (`src/components/liveChallenge/LiveChallengeTeacher.jsx:347`). The server does not refuse another course: `challengeCourseId` (`functions/liveChallengeFunctions.js:150` to `154`, used at lines 853, 870 and 1333) turns any course that is not Algebra II into Algebra I. So these modes are **not offered** to a grade 6 to 8 class, but the server would accept one. The rush presets are keyed by course (`graphFeatureRushConfig.mjs`, `inequalityRush.mjs`: `algebra1`, `algebra2` or no course), and every Solver Race question is tagged Algebra I (`solverRace.mjs`). No switch gates any mode.

| Name a student sees | What the student does | Fit to grades 6 to 8 |
|---|---|---|
| Standard Challenge | Everyone answers the same securely graded question each round | Fits any grade the questions come from. Whether grade 6 to 8 questions can enter its secure bank: not checked |
| Solver Race | Solves generated equations in the algebra workspace; five families, four difficulty bands | The easy linear-equation bands match 6.10A, 7.11A, 8.8C. The other families (literal, absolute value, inequality) are Algebra I and II |
| Graph Feature Rush | Finds intercepts, vertex, maximum and minimum on graphs of lines, parabolas, exponentials | Mostly past grade 8. A lines-only setting could touch 8.4C |
| Inequality Graphing Rush | Graphs inequalities on a number line | Matches 6.9B, 7.10B and the inequality part of 8.8A |
| Systems of Equations Rush | Finds and graphs solutions of two-line systems | Matches 8.9 |
| Graph the Line: Classic | The class graphs one equation, then sees the line | Matches 8.4B, 8.5A, 8.5B, 8.5I; its forms (slope-intercept, standard, point-slope) go past grade 8 |
| Graph the Line: Sprint | A set of graphs in a row: most right, fewest misses, fastest | Same |
| Graph the Line: Rush | As many graphs as possible before the clock ends | Same |

The rushes draw no calculator, and Live Challenge carries no calculator signal to the server (`docs/plans/switch-ledger/notes/challenge-solver-faults-nocalc.md`). A test (`courseCalculatorRule.test.mjs`) fails by name on the day rooms carry a real course, as a reminder to add the rule's Live Challenge tests then.

## 2. Coverage against the student expectations

### The one rule for the verdicts

Look at the verb in the standard (TAC text).

- **A "do" verb** (solve, find, calculate, convert, evaluate, identify, determine, order, distinguish, summarize with a mean or median, write an equation or expression): a typed or choice answer is the thing asked. The answer type **suits**.
- **A "make or show" verb** (represent, model, construct, graph, plot, locate, create, give examples, generalize, explain, justify, compare or contrast using something, simulate, use models, devise, write a real-world problem): the student must produce or show it. The answer type suits **only if a question makes the student do that**, in a tool or in a typed answer that is the thing itself. If the questions only compute a number or choose a description, the verdict is **in part**.
- **"Describe"** suits where a question asks for the named property or relationship (the student chooses or types what it is). It is in part where the questions only compute a number from it.
- **"Compare" or "contrast"** suits where the question gives the things and the student says which is larger or how they differ, and the standard names no picture. If the standard names a plot or graph, the picture rule below applies.
- **"Give examples"** is in part where the questions only compute from numbers given, and the student never offers an example of their own.
- **A picture the standard names** (a plot, diagram, tree, net, number line): if the question describes the picture in words and never draws it, **in part**.
- **A tool in some questions only:** **in part**, with the count shown, unless every question makes the student do the thing (6.9B, 5 of 5, suits; 7.10B, 4 of 5, is in part).
- **No question carries the code:** **no questions**.

The count of questions (5 or 6 for every standard) decides nothing. Every verdict is my reading, from the first question or two of each standard, not from a student's use. Where two questions are all I read, the row says "not all read". The STAAR designation column is the owner's list (`docs/reference/teks/staar-sst-grades-6-8-readiness-supporting.md`): **designation from the owner's list, not checked against TEA**.

The letter in brackets names the gap in section 4: [A] draw or move on a plane; [B] build a table or graph from a situation; [C] place on a number line (or build the graph of a solution); [D] sort or classify with a diagram; [E] models and manipulatives; [F] data displays and other pictures, to build or to read; [G] simulate; [H] explain, give your own example, write a story; [I] no questions; [K] the question asks for a number where the standard names a model, equation or comparison.

### Process standards (x.1A to x.1G; the same wording in grades 6, 7 and 8 in the TAC text)

They are served by how a student works, not by one tool. The owner's list does not designate them: they are not assessed in isolation but built into items in every category.

| Process standard (TAC text, cut short) | Served today by | Verdict |
|---|---|---|
| A: apply mathematics to problems in everyday life, society and the workplace | The context questions (42, 38 and 36 by grade) | In part: the setting is real, the answer is one typed value |
| B: use a problem-solving model (analyze, plan, solve, justify, evaluate) | Nothing structured. Hints exist; no plan-and-check step | No question asks for it |
| C: select tools, including real objects, manipulatives, paper and pencil, technology | The scratchpad. A grade 6 or 7 student has no technology to choose, by rule. A student never chooses among tools; the question names one | In part |
| D: communicate with multiple representations | Tables are shown; 22 questions open a tool that draws or builds one | In part |
| E: create and use representations to organize and record ideas | The scratchpad; the 22 tool questions | In part |
| F: analyze mathematical relationships | Choice and typed questions | In part |
| G: display, explain and justify with precise language | No question takes a written explanation | No question asks for it |

Process standards the tools serve if used: Function Investigation and Graphing serve D and E; Step by Step serves B (a visible method) and G (it shows the student's steps); Number Line and Intervals serves D and E; Open Sort Board (not wired to Path) would serve D and F.


### Coverage by grade

Counted: suits 67, in part 61, no questions 12 (grade 6: 25, 20, 7; grade 7: 23, 17, 3; grade 8: 19, 24, 2). The column "Tool in a question" shows the number of questions that open a tool, from the script above.

#### Grade 6

Suits: 25. In part: 20. No questions: 7. (52 content standards.)

| Code | What it asks (TAC text, cut short) | STAAR designation (owner list) | Questions | Tool in a question | Verdict | What is missing |
|---|---|---|---|---|---|---|
| 6.2A | classify whole numbers, integers, and rational numbers using a visual representation such as a… | Supporting | 5 | — | In part | Nested-set diagram is described in words, never drawn or built [D] |
| 6.2B | identify a number, its opposite, and its absolute value. | Supporting | 6 | — | Suits | — |
| 6.2C | locate, compare, and order integers and rational numbers using a number line. | Supporting | 5 | — | In part | Questions ask which is farther right or the distance; the student never places a number on a line [C] |
| 6.2D | order a set of rational numbers arising from mathematical and real-world contexts. | Readiness | 5 | — | Suits | — |
| 6.2E | extend representations for division to include fraction notation such as a/b represents the same… | Supporting | 5 | — | Suits | — |
| 6.3A | recognize that dividing by a rational number and multiplying by its reciprocal result in… | Supporting | 6 | — | Suits | Computation by hand; fits the no-calculator rule |
| 6.3B | determine, with and without computation, whether a quantity is increased or decreased when… | Supporting | 5 | — | Suits | Computation by hand; fits the no-calculator rule |
| 6.3C | represent integer operations with concrete models and connect the actions with the models to… | Supporting | 5 | — | In part | Numeric answers only; no chips or counters [E] |
| 6.3D | add, subtract, multiply, and divide integers fluently. | Readiness | 6 | — | Suits | Computation by hand; fits the no-calculator rule |
| 6.3E | multiply and divide positive rational numbers fluently. | Readiness | 5 | — | Suits | Computation by hand; fits the no-calculator rule |
| 6.4A | compare two rules verbally, numerically, graphically, and symbolically in the form of y = ax or… | Supporting | 5 | — | In part | Choice questions name the kind of rule; the student does not compare rules in a table or graph [B] |
| 6.4B | apply qualitative and quantitative reasoning to solve prediction and comparison of real-world… | Readiness | 5 | — | Suits | — |
| 6.4C | give examples of ratios as multiplicative comparisons of two quantities describing the same… | Supporting | 6 | — | In part | Student computes a ratio from given numbers; does not give an example of their own [H] |
| 6.4D | give examples of rates as the comparison by division of two quantities having different… | Supporting | 5 | — | In part | Student computes a rate from given numbers; does not give an example of their own [H] |
| 6.4E | represent ratios and percents with concrete models, fractions, and decimals. | Supporting | 5 | — | In part | Typed numbers; no grid, strip diagram or model to build [E] |
| 6.4F | represent benchmark fractions and percents such as 1%, 10%, 25%, 33 1/3%, and multiples of these… | Supporting | 5 | — | In part | Typed numbers; no grid, strip diagram or model to build [E] |
| 6.4G | generate equivalent forms of fractions, decimals, and percents using real-world problems,… | Readiness | 5 | — | Suits | — |
| 6.4H | convert units within a measurement system, including the use of proportions and unit rates. | Readiness | 5 | — | Suits | — |
| 6.5A | represent mathematical and real-world problems involving ratios and rates using scale factors,… | Supporting | 5 | — | In part | Questions give a table or ask for one equation; student does not build the table or graph [B] |
| 6.5B | solve real-world problems to find the whole given a part and the percent, to find the part given… | Readiness | 6 | — | Suits | — |
| 6.5C | use equivalent fractions, decimals, and percents to show equal parts of the same whole. | Supporting | 5 | — | Suits | — |
| 6.6A | identify independent and dependent quantities from tables and graphs. | Supporting | 6 | — | Suits | — |
| 6.6B | write an equation that represents the relationship between independent and dependent quantities… | Supporting | 5 | — | Suits | — |
| 6.6C | represent a given situation using verbal descriptions, tables, graphs, and equations in the form… | Readiness | 5 | — | In part | Questions give a table or ask for one equation; student does not build the table or graph [B] |
| 6.7A | generate equivalent numerical expressions using order of operations, including whole number… | Readiness | 6 | — | In part | The two questions I read evaluate an expression; prime factorization not seen (not all read) [K] |
| 6.7B | distinguish between expressions and equations verbally, numerically, and algebraically. | Supporting | 5 | — | Suits | — |
| 6.7C | determine if two expressions are equivalent using concrete models, pictorial models, and… | Supporting | 6 | — | In part | Algebraic only; no tiles or pictures [E] |
| 6.7D | generate equivalent expressions using the properties of operations: inverse, identity,… | Readiness | 5 | — | Suits | — |
| 6.8A | extend previous knowledge of triangles and their properties to include the sum of angles of a… | Supporting | 5 | — | Suits | — |
| 6.8B | model area formulas for parallelograms, trapezoids, and triangles by decomposing and rearranging… | Supporting | 5 | — | In part | Dimensions of the rearranged shape are given; student does not rearrange [E] |
| 6.8C | write equations that represent problems related to the area of rectangles, parallelograms,… | Supporting | 5 | — | Suits | — |
| 6.8D | determine solutions for problems involving the area of rectangles, parallelograms, trapezoids,… | Readiness | 6 | — | Suits | — |
| 6.9A | write one-variable, one-step equations and inequalities to represent constraints or conditions… | Supporting | 6 | — | Suits | — |
| 6.9B | represent solutions for one-variable, one-step equations and inequalities on number lines. | Supporting | 5 | intervalNumberLine 5 | Suits | Tool: Number Line and Intervals in 5 of 5 questions |
| 6.9C | write corresponding real-world problems given one-variable, one-step equations or inequalities. | Supporting | 5 | — | In part | Student picks a story; does not write one [H] |
| 6.10A | model and solve one-variable, one-step equations and inequalities that represent problems,… | Readiness | 5 | — | In part | Questions solve; none asks the student to write the model [K] |
| 6.10B | determine if the given value(s) make(s) one-variable, one-step equations or inequalities true. | Supporting | 6 | — | Suits | — |
| 6.11 | graph points in all four quadrants using ordered pairs of rational numbers. | Readiness | 5 | — | In part | Student types an ordered pair from words; cannot plot [A] |
| 6.12A | represent numeric data graphically, including dot plots, stem-and-leaf plots, histograms, and… | Supporting | 5 | — | In part | No place to build a dot plot, stem-and-leaf plot, histogram, box plot or percent bar graph [F] |
| 6.12B | use the graphical representation of numeric data to describe the center, spread, and shape of… | Supporting | 5 | — | In part | The plot is described in words, never shown [F] |
| 6.12C | summarize numeric data with numerical summaries, including the mean and median (measures of… | Readiness | 6 | — | Suits | — |
| 6.12D | summarize categorical data with numerical and graphical summaries, including the mode, the… | Readiness | 5 | — | In part | No place to build a dot plot, stem-and-leaf plot, histogram, box plot or percent bar graph [F] |
| 6.13A | interpret numeric data summarized in dot plots, stem-and-leaf plots, histograms, and box plots. | Readiness | 5 | — | In part | The plot is described in words, never shown [F] |
| 6.13B | distinguish between situations that yield data with and without variability. | Supporting | 5 | — | Suits | — |
| 6.14A | compare the features and costs of a checking account and a debit card offered by different local… | Supporting | 0 | — | No questions | — [I] |
| 6.14B | distinguish between debit cards and credit cards. | Supporting | 0 | — | No questions | — [I] |
| 6.14C | balance a check register that includes deposits, withdrawals, and transfers. | Supporting | 5 | — | Suits | — |
| 6.14D | explain why it is important to establish a positive credit history. | Not assessed | 0 | — | No questions | — [I] |
| 6.14E | describe the information in a credit report and how long it is retained. | Supporting | 0 | — | No questions | — [I] |
| 6.14F | describe the value of credit reports to borrowers and to lenders. | Supporting | 0 | — | No questions | — [I] |
| 6.14G | explain various methods to pay for college, including through savings, grants, scholarships,… | Supporting | 0 | — | No questions | — [I] |
| 6.14H | compare the annual salary of several occupations requiring various levels of post-secondary… | Supporting | 0 | — | No questions | — [I] |

#### Grade 7

Suits: 23. In part: 17. No questions: 3. (43 content standards.)

| Code | What it asks (TAC text, cut short) | STAAR designation (owner list) | Questions | Tool in a question | Verdict | What is missing |
|---|---|---|---|---|---|---|
| 7.2 | extend previous knowledge of sets and subsets using a visual representation to describe… | Supporting | 5 | — | In part | Nested-set diagram described in words [D] |
| 7.3A | add, subtract, multiply, and divide rational numbers fluently. | Supporting | 6 | — | Suits | — |
| 7.3B | apply and extend previous understandings of operations to solve problems using addition,… | Readiness | 5 | — | Suits | — |
| 7.4A | represent constant rates of change in mathematical and real-world problems given pictorial,… | Readiness | 6 | functionInvestigation 1 | In part | 1 of 6 questions opens Function Investigation (plot a point); the rest write one equation or read a table; none builds a table [B] |
| 7.4B | calculate unit rates from rates in mathematical and real-world problems. | Supporting | 5 | — | Suits | — |
| 7.4C | determine the constant of proportionality (k = y/x) within mathematical and real-world problems. | Supporting | 6 | — | Suits | — |
| 7.4D | solve problems involving ratios, rates, and percents, including multi-step problems involving… | Readiness | 6 | — | Suits | — |
| 7.4E | convert between measurement systems, including the use of proportions and the use of unit rates. | Supporting | 5 | — | Suits | — |
| 7.5A | generalize the critical attributes of similarity, including ratios within and between similar… | Supporting | 6 | — | In part | Student computes a scale factor; does not generalize the attributes [H] |
| 7.5B | describe π as the ratio of the circumference of a circle to its diameter. | Supporting | 5 | — | Suits | The questions ask which ratio is π, which names the property |
| 7.5C | solve mathematical and real-world problems involving similar shape and scale drawings. | Readiness | 5 | — | Suits | — |
| 7.6A | represent sample spaces for simple and compound events using lists and tree diagrams. | Supporting | 5 | — | In part | Student counts outcomes; does not list them or draw a tree (3 questions are tagged tree, with no tree shown) [F] |
| 7.6B | select and use different simulations to represent simple and compound events with and without… | Not assessed | 5 | — | In part | Student picks which device to use; does not run a simulation [G] |
| 7.6C | make predictions and determine solutions using experimental data for simple and compound events. | Supporting | 5 | — | Suits | — |
| 7.6D | make predictions and determine solutions using theoretical probability for simple and compound… | Supporting | 5 | — | Suits | — |
| 7.6E | find the probabilities of a simple event and its complement and describe the relationship… | Supporting | 6 | — | In part | Questions compute the complement; describing the relationship not seen in the two I read (not all read) [K] |
| 7.6F | use data from a random sample to make inferences about a population. | Not assessed | 5 | — | Suits | — |
| 7.6G | solve problems using data represented in bar graphs, dot plots, and circle graphs, including… | Readiness | 5 | — | In part | The graph or plot is described in words, never shown; 7.12A gives medians in words and asks which is larger [F] |
| 7.6H | solve problems using qualitative and quantitative predictions and comparisons from simple… | Readiness | 5 | — | Suits | — |
| 7.6I | determine experimental and theoretical probabilities related to simple and compound events using… | Readiness | 5 | — | Suits | — |
| 7.7 | represent linear relationships using verbal descriptions, tables, graphs, and equations that… | Readiness | 6 | functionInvestigation 1 | In part | 1 of 6 questions opens Function Investigation (plot a point); the rest write one equation or read a table; none builds a table [B] |
| 7.8A | model the relationship between the volume of a rectangular prism and a rectangular pyramid… | Not assessed | 5 | — | In part | Numbers and formulas; no model to build or explain [E] |
| 7.8B | explain verbally and symbolically the relationship between the volume of a triangular prism and… | Not assessed | 5 | — | In part | Numbers and formulas; no model to build or explain [E] |
| 7.8C | use models to determine the approximate formulas for the circumference and area of a circle and… | Not assessed | 5 | — | In part | Numbers and formulas; no model to build or explain [E] |
| 7.9A | solve problems involving the volume of rectangular prisms, triangular prisms, rectangular… | Readiness | 5 | — | Suits | — |
| 7.9B | determine the circumference and area of circles. | Readiness | 6 | — | Suits | — |
| 7.9C | determine the area of composite figures containing combinations of rectangles, squares,… | Readiness | 5 | — | Suits | — |
| 7.9D | solve problems involving the lateral and total surface area of a rectangular prism, rectangular… | Supporting | 5 | — | Suits | — |
| 7.10A | write one-variable, two-step equations and inequalities to represent constraints or conditions… | Supporting | 6 | — | Suits | — |
| 7.10B | represent solutions for one-variable, two-step equations and inequalities on number lines. | Supporting | 5 | intervalNumberLine 4 | In part | Number Line and Intervals in 4 of 5 questions; the fifth takes a typed number [C] |
| 7.10C | write a corresponding real-world problem given a one-variable, two-step equation or inequality. | Supporting | 5 | — | In part | Student picks a story; does not write one [H] |
| 7.11A | model and solve one-variable, two-step equations and inequalities. | Readiness | 5 | stepAlgebra 3 | In part | 3 of 5 open Step by Step (solve in steps); the model is asked in one question I read (not all read) [K] |
| 7.11B | determine if the given value(s) make(s) one-variable, two-step equations and inequalities true. | Supporting | 6 | — | Suits | — |
| 7.11C | write and solve equations using geometry concepts, including the sum of the angles in a… | Supporting | 6 | — | In part | Student finds the angle; does not write the equation [K] |
| 7.12A | compare two groups of numeric data using comparative dot plots or box plots by comparing their… | Readiness | 5 | — | In part | The graph or plot is described in words, never shown; 7.12A gives medians in words and asks which is larger [F] |
| 7.12B | use data from a random sample to make inferences about a population. | Supporting | 5 | — | Suits | — |
| 7.12C | compare two populations based on data in random samples from these populations, including… | Supporting | 5 | — | Suits | Suits: the question gives two sample values and asks which population is larger; the standard names no picture |
| 7.13A | calculate the sales tax for a given purchase and calculate income tax for earned wages. | Supporting | 5 | — | Suits | — |
| 7.13B | identify the components of a personal budget, including income; planned savings for college,… | Supporting | 0 | — | No questions | — [I] |
| 7.13C | create and organize a financial assets and liabilities record and construct a net worth statement. | Supporting | 0 | — | No questions | — [I] |
| 7.13D | use a family budget estimator to determine the minimum household budget and average hourly wage… | Supporting | 0 | — | No questions | — [I] |
| 7.13E | calculate and compare simple interest and compound interest earnings. | Supporting | 6 | — | In part | The two I read are simple interest only; compound not seen (not all read) [K] |
| 7.13F | analyze and compare monetary incentives, including sales, rebates, and coupons. | Supporting | 5 | — | Suits | — |

#### Grade 8

Suits: 19. In part: 24. No questions: 2. (45 content standards.)

| Code | What it asks (TAC text, cut short) | STAAR designation (owner list) | Questions | Tool in a question | Verdict | What is missing |
|---|---|---|---|---|---|---|
| 8.2A | extend previous knowledge of sets and subsets using a visual representation to describe… | Supporting | 5 | — | In part | Nested-set diagram described in words [D] |
| 8.2B | approximate the value of an irrational number, including π and square roots of numbers less than… | Supporting | 6 | — | In part | Student types an approximate value; does not place it on a line [C] |
| 8.2C | convert between standard decimal notation and scientific notation. | Supporting | 6 | — | Suits | — |
| 8.2D | order a set of real numbers arising from mathematical and real-world contexts. | Readiness | 5 | — | Suits | — |
| 8.3A | generalize that the ratio of corresponding sides of similar shapes are proportional, including a… | Supporting | 5 | — | In part | Student computes a scale factor; does not generalize [K] |
| 8.3B | compare and contrast the attributes of a shape and its dilation(s) on a coordinate plane. | Supporting | 5 | — | In part | Points and shapes are described in words; the student cannot draw or move a shape [A] |
| 8.3C | use an algebraic representation to explain the effect of a given positive rational scale factor… | Readiness | 6 | — | In part | Questions compute a number; the standard asks to explain, develop, generalize, model or devise [K] |
| 8.4A | use similar right triangles to develop an understanding that slope, m, given as the rate… | Supporting | 6 | — | In part | Questions compute a number; the standard asks to explain, develop, generalize, model or devise [K] |
| 8.4B | graph proportional relationships, interpreting the unit rate as the slope of the line that… | Readiness | 5 | functionInvestigation 1 | In part | 1 of 5 opens Function Investigation (plot two points); the rest are typed or choice [A] |
| 8.4C | use data from a table or graph to determine the rate of change or slope and y-intercept in… | Readiness | 6 | functionInvestigation 1 | Suits | — |
| 8.5A | represent linear proportional situations with tables, graphs, and equations in the form of y = kx. | Supporting | 5 | functionInvestigation 1 | In part | 1 of 5 or 6 opens Function Investigation (graph); table building not asked [B] |
| 8.5B | represent linear non-proportional situations with tables, graphs, and equations in the form of y… | Supporting | 6 | functionInvestigation 1 | In part | 1 of 5 or 6 opens Function Investigation (graph); table building not asked [B] |
| 8.5C | contrast bivariate sets of data that suggest a linear relationship with bivariate sets of data… | Supporting | 5 | — | In part | The graph is described in words; student picks a description [F] |
| 8.5D | use a trend line that approximates the linear relationship between bivariate sets of data to… | Readiness | 5 | — | Suits | — |
| 8.5E | solve problems involving direct variation. | Supporting | 5 | — | Suits | — |
| 8.5F | distinguish between proportional and non-proportional situations using tables, graphs, and… | Supporting | 6 | — | Suits | — |
| 8.5G | identify functions using sets of ordered pairs, tables, mappings, and graphs. | Readiness | 5 | relationMapping 1 | Suits | — |
| 8.5H | identify examples of proportional and non-proportional functions that arise from mathematical… | Supporting | 5 | — | Suits | — |
| 8.5I | write an equation in the form y = mx + b to model a linear relationship between two quantities… | Readiness | 6 | functionInvestigation 1 | Suits | — |
| 8.6A | describe the volume formula V = Bh of a cylinder in terms of its base area and its height. | Supporting | 5 | — | In part | Questions compute a volume from the formula; they do not ask the student to describe it [K] |
| 8.6B | model the relationship between the volume of a cylinder and a cone having both congruent bases… | Not assessed | 5 | — | In part | Numbers and relationships; no model or diagram to build or explain [E] |
| 8.6C | use models and diagrams to explain the Pythagorean theorem. | Supporting | 5 | — | In part | Numbers and relationships; no model or diagram to build or explain [E] |
| 8.7A | solve problems involving the volume of cylinders, cones, and spheres. | Readiness | 5 | — | Suits | — |
| 8.7B | use previous knowledge of surface area to make connections to the formulas for lateral and total… | Readiness | 5 | — | Suits | — |
| 8.7C | use the Pythagorean Theorem and its converse to solve problems. | Readiness | 6 | — | Suits | — |
| 8.7D | determine the distance between two points on a coordinate plane using the Pythagorean Theorem. | Supporting | 6 | — | Suits | — |
| 8.8A | write one-variable equations or inequalities with variables on both sides that represent… | Supporting | 5 | — | Suits | — |
| 8.8B | write a corresponding real-world problem when given a one-variable equation or inequality with… | Supporting | 5 | — | In part | Student picks a story; does not write one [H] |
| 8.8C | model and solve one-variable equations with variables on both sides of the equal sign that… | Readiness | 6 | stepAlgebra 1 | In part | 1 of 6 opens Step by Step; most solve; one asks for the model (not all read) [K] |
| 8.8D | use informal arguments to establish facts about the angle sum and exterior angle of triangles,… | Supporting | 5 | — | In part | Student finds an angle or a total; does not argue or explain [H] |
| 8.9 | identify and verify the values of x and y that simultaneously satisfy two linear equations in… | Supporting | 6 | systemsWorkspace 1 | In part | 1 of 6 opens Systems Workspace (graph both lines); the rest are typed or choice [A] |
| 8.10A | generalize the properties of orientation and congruence of rotations, reflections, translations,… | Supporting | 5 | — | In part | Questions compute a number; the standard asks to explain, develop, generalize, model or devise [K] |
| 8.10B | differentiate between transformations that preserve congruence and those that do not. | Supporting | 5 | — | Suits | — |
| 8.10C | explain the effect of translations, reflections over the x- or y-axis, and rotations limited to… | Readiness | 5 | — | In part | Points and shapes are described in words; the student cannot draw or move a shape [A] |
| 8.10D | model the effect on linear and area measurements of dilated two-dimensional shapes. | Supporting | 5 | — | In part | Questions compute a number; the standard asks to explain, develop, generalize, model or devise [K] |
| 8.11A | construct a scatterplot and describe the observed data to address questions of association such… | Supporting | 5 | — | In part | The scatterplot is described in words; student cannot construct one [F] |
| 8.11B | determine the mean absolute deviation and use this quantity as a measure of the average distance… | Supporting | 5 | — | Suits | — |
| 8.11C | simulate generating random samples of the same size from a population with known characteristics… | Not assessed | 5 | — | In part | Student picks a sampling method; does not simulate [G] |
| 8.12A | solve real-world problems comparing how interest rate and loan length affect the cost of credit. | Supporting | 5 | — | Suits | — |
| 8.12B | calculate the total cost of repaying a loan, including credit cards and easy access loans, under… | Not assessed | 5 | — | Suits | — |
| 8.12C | explain how small amounts of money invested regularly, including money saved for college and… | Supporting | 5 | — | In part | Student finds an angle or a total; does not argue or explain [H] |
| 8.12D | calculate and compare simple interest and compound interest earnings. | Readiness | 5 | — | Suits | — |
| 8.12E | identify and explain the advantages and disadvantages of different payment methods. | Not assessed | 0 | — | No questions | — [I] |
| 8.12F | analyze situations to determine if they represent financially responsible decisions and identify… | Not assessed | 0 | — | No questions | — [I] |
| 8.12G | estimate the cost of a two-year and four-year college education, including family contribution,… | Supporting | 5 | — | In part | Questions compute a number; the standard asks to explain, develop, generalize, model or devise [K] |

## 3. State-test conditions that bear on tools

**The owner's words:** "6 and 7 STAAR are no calculator" unless a student has an accommodation.

**What the platform already does** (built, on `main`, switched on: `functions/shared/courseCalculatorRule.mjs`, `docs/plans/switch-ledger/notes/challenge-solver-faults-nocalc.md`):

- It is keyed to the class's course, not the student's age. A grade 8 student in an Algebra I class follows Algebra I.
- A grade 6 or 7 class gets no calculator on assignments, My Math Path, practice, course tests and the STAAR screen. No teacher, assignment or question setting turns one on. This reaches practice, not only test days.
- A student with a calculator accommodation keeps the calculator. On the fluency standards (6.3D, 6.3E, 7.3A) or a question marked computation, the student also needs the computation override. The code notes 8.2C as the owner's to add.
- The rule only takes a calculator away. It never gives one. It does not touch grade 8, Algebra I and II, a student with no class, teacher previews, or the server.

**What it means for each tool a grade 6 or 7 student can open today (3 tools, 9 questions) and for those proposed:**

| Tool | Where grades 6 and 7 meet it | Under the no-calculator rule |
|---|---|---|
| Number Line and Intervals | 6.9B, 7.10B (9 questions) | Flagged as not a calculator. The student builds the interval; nothing is computed for them. Fine |
| Step by Step Algebra | 7.11A (3 questions) | Flagged as not a calculator. The student does each step. To be checked: whether it shows a computed result the student has not worked out |
| Function Investigation | 7.4A, 7.7 (2 questions) | **Carries `supportsCalculator: true`.** Nothing reads that flag and I found no calculator code in the tool, so the flag does nothing today. But it is the one tool grade 7 meets that says it has a calculator, so it is **owner question 1 (section 7)**. To be checked: whether tapping a graph shows coordinates or a table that does the student's arithmetic |
| Graphing (proposed for 8.4B, 6.6C, 7.4A, 7.7) | none today | Flagged as not a calculator. It grades a line through two points; it cannot grade isolated points, so it does not serve 6.11 (section 6) |
| Data Modeling Lab, Regression Calculator, Matrix Lab, Systems Workspace's solve | grade 8 only today (Systems Workspace) | These compute for the student. The rule guards the calculator, not these tools. Not for grades 6 and 7 |
| Any new tool | | Checked against the same question before it opens to grade 6 or 7 |

**Grade 8.** The repository does not remove the calculator from grade 8. From memory, TEA allows a calculator (including a graphing calculator) on the grade 8 mathematics test and gives a reference chart on grades 6 to 8; **to be checked against TEA's text**. The repository holds a reference sheet for Algebra I only, none for grades 6 to 8. Standard 8.12B says the student calculates loan costs "using an online calculator", which no question or tool gives.

**To be checked, none verifiable from the repository or from this network:**

- Whether the grade 6 and 7 tests are no-calculator by TEA policy, and what accommodation rules apply. I used the owner's statement only.
- What tools TEA's online test gives each grade (ruler, protractor, notepad, reference chart).
- Whether a simulation tool for 7.6B (the standard says "with and without technology") counts as technology under the rule.

## 4. The gaps, ranked readiness first, with options

**How I ranked.** By the owner's list (readiness, supporting, not assessed; `docs/reference/teks/staar-sst-grades-6-8-readiness-supporting.md`, **designation from the owner's list, not checked against TEA**: the three TEA links in that file were tried once and the network refused all three, so none could be read). Of the 42 readiness standards, 27 have questions whose answer type suits the verb, 15 are in part, and none has no questions. So every readiness gap is in a standard that has questions that need changing or adding to, not a standard with a blank. The 15 readiness standards in part fall into four gaps. Order: readiness count, then cheaper first among ties; supporting-only gaps follow.

| Rank | Gap (letter) | Readiness | Supporting | Not assessed | Readiness standards | Cheapest honest fix |
|---|---|---|---|---|---|---|
| 1 | A number is asked where the standard names a model, equation or description [K] | 5 | 9 | 0 | 6.7A, 6.10A, 7.11A, 8.3C, 8.8C | Rewrite questions, kind (a) |
| 2 | Data displays, to read and to build [F] | 4 | 5 | 0 | 6.12D, 6.13A, 7.6G, 7.12A | A drawn display as given material, kind (b); not in the first batch |
| 3 | Draw and plot on a plane [A] | 3 | 2 | 0 | 6.11, 8.4B, 8.10C | More questions on Graphing and Function Investigation, kind (a); 8.10C needs shapes (not wired) |
| 4 | Build a table or graph from a situation [B] | 3 | 4 | 0 | 6.6C, 7.4A, 7.7 | Graph questions kind (a); a table to fill needs kind (c) |
| 5 | Models and manipulatives [E] | 0 | 6 | 4 | none | New Models tool, kind (d) |
| 6 | Explain, give an example, write a story [H] | 0 | 8 | 0 | none | Teacher-scored response or choose-the-best |
| 7 | No questions at all [I] | 0 | 9 | 3 | none | Write them, kind (a) |
| 8 | Place on a number line [C] | 0 | 3 | 0 | none | Number Line and Intervals with a point mode |
| 9 | Sort and classify with a diagram [D] | 0 | 3 | 0 | none | Open Sort Board into Path, kind (c) |
| 10 | Simulate [G] | 0 | 0 | 2 | none | New small tool, kind (d) |

Readiness totals by grade: grade 6 has 16 readiness standards, 6 of them in part (6.7A, 6.10A, 6.6C, 6.11, 6.12D, 6.13A); grade 7 has 13, 5 in part (7.4A, 7.7, 7.11A, 7.6G, 7.12A); grade 8 has 13, 4 in part (8.3C, 8.4B, 8.8C, 8.10C). The 11 standards the list calls not assessed (6.14D, 7.6B, 7.6F, 7.8A, 7.8B, 7.8C, 8.6B, 8.11C, 8.12B, 8.12E, 8.12F) sit at the bottom, including most of the models and the simulations.

### What each kind of option costs

| Kind | Files and steps it needs | Plain cost |
|---|---|---|
| **a. Questions only, on a tool already wired to Path** (or no tool) | New or rewritten questions in `seed/pathQuestionBank/grade{6,7,8}_pathQuestionBank_seed.json` **and** the copy in `functions/seeds/pathQuestionBank/` (they are equal today, 237, 212, 227; keeping them equal is a step to add, with whether a test holds it: to be checked). Then a new course Path release (`scripts/build-course-path-release-v2.mjs`, `docs/PATH_RELEASE_V2.md`), which rewrites `src/platform/path/pathReleaseManifest.generated.js`; the release is run by the owner. No new grader: a tool's Path contract builds the private grading from the question (`functions/shared/pathToolContracts.mjs`) | Small to medium: writing and checking questions, one release |
| **b. A new kind of given material** (draw a plot, a tree, a diagram as part of the question) | Client: `src/components/student/PathQuestionStimulus.jsx` and `src/platform/figures/` (the `figure` field already draws a triangle, rectangle and angles on a line). Server side, a new kind has to be accepted by the question checks that sit in `functions/shared/` (for example `pathQuestionQuality.mjs` and `questionRepresentation.mjs`, which already name `orderedPairs`), and the Path compiler. **Whether any of these counts as grading or answer-checking code, and so is the integrator's, is to be checked with the integrator** before the piece is cut. The answer stays a typed value, so I expect no new grader, but I have not shown it. Question content as in (a) | Medium |
| **c. Extend a registered tool with a new mode** | The tool's folder in `src/tools/`; its declaration `functions/shared/serverGrading/declarations/<tool>.mjs` and server grader `functions/shared/serverGrading/tools/<tool>.mjs`; a Path contract row if it is to be used in Path (`pathToolContracts.mjs`, `pathToolIds.mjs`); tests. **The grading row and the server grader are the integrator's territory** (the list in `docs/handoffs/two-leads.md`), so the piece is split: the integrator's side is cut and audited, then stacked | Medium to large |
| **d. A new tool** | Everything in (c), plus a catalog entry, registry loader, capability row, mobile profile, and a row in `functions/shared/serverGrading/gradingManifest.mjs`: `tests/platform/serverGradingCoverageGate.test.mjs` fails until a catalog tool has one. The tool's code is loaded when needed (`toolRegistry.js` loaders), so first-load growth is the registry and catalog lines | Large |

**For every option:** a switch (none is named by any option yet; the design page must name one, and what the product does with it off); switch-ledger records for every hunk under `src/` or `functions/` (`npm run ledger:switches`, files under `docs/plans/switch-ledger/<source file>.json`, a notes file `docs/plans/switch-ledger/notes/<lane>.md`; `on-main/` is the integrator's); and a first-load measure (`npm run check:first-load`; the no-calculator rule's one-line change measured +0.4 KB gzip on the student home, as a scale). None of these is measured here, because nothing is built. No grade 6 to 8 student uses the platform today (the owner's answer), so a question release changes nothing a current student sees; it still goes through the owner's release.

### 1. A number is asked where the standard names a model, equation or description [K]: 14 standards (5 readiness)

6.7A, 6.10A, 7.6E, 7.11A, 7.11C, 7.13E, 8.3A, 8.3C, 8.4A, 8.6A, 8.8C, 8.10A, 8.10D, 8.12G. Readiness: 6.7A, 6.10A, 7.11A, 8.3C, 8.8C. (Five rows say "not all read": 6.7A, 7.6E, 7.11A, 7.13E, 8.8C; a fuller read of the questions could move them.)

| Option | Cost | Notes |
|---|---|---|
| Rewrite or add questions so the student writes the model, equation or comparison, using the equation, expression and inequality answer boxes that exist | Kind (a). No tool, no grader | These boxes already take equations and expressions (6.6B, 6.9A and 8.8A use them) |
| Leave as is | Nothing | The verbs are "model", "explain", "generalize", "devise" |

**Recommend:** rewrite. It is the cheapest large step and touches no tool.

### 2. Data displays, to read and to build [F]: 9 standards (4 readiness)

Read: 6.13A, 7.6G, 7.12A (readiness), 6.12B, 8.5C (supporting); the plot is described in words and never shown. Build: 6.12D (readiness), 6.12A, 7.6A, 8.11A (supporting).

| Option | Cost | Notes |
|---|---|---|
| Draw the plot the question talks about (dot plot, histogram, box plot, bar graph) as given material | Kind (b) | Fixes the reading side for five standards with no new grader, if the integrator confirms the files in kind (b) are not grading code |
| Use **Data Modeling Lab** (wired to Path, grade 8, regression) for 8.11A | Kind (a) | It computes a fitted line, so not for grades 6 and 7 |
| A new Data Displays tool (dot plot, histogram, box plot, stem-and-leaf, percent bar, tree) | Kind (d) | No tool in the catalog builds any of these |

**Recommend:** the drawn display as given material first; the new tool later. Not in the first batch, because kind (b) is still open with the integrator.

### 3. Draw and plot on a plane [A]: 5 standards (3 readiness)

Readiness: 6.11, 8.4B, 8.10C. Supporting: 8.3B, 8.9.

| Option | Cost | Notes |
|---|---|---|
| More questions that open **Graphing** (wired to Path, not calc-flagged, used by no grade 6 to 8 question) for 8.4B, 6.6C, 7.4A and 7.7 (a line through two points) | Kind (a) | The integrator ran the grader: a line is graded; isolated points (6.11) are not (section 6). 6.11 needs Function Investigation's point tasks, a browser check and an owner ruling for grade 6, or a contract change |
| More **Function Investigation** and **Systems Workspace** questions for 8.4B and 8.9 | Kind (a) | Each has 1 question today. Function Investigation carries the calculator flag: owner question 1 (section 7) |
| A tool for shapes and transformations (8.3B, 8.10C) | Kind (c) or (d) | Transformations Lab moves function graphs; shapes: to be checked |

**Recommend:** the question-only part first (8.4B and the line questions; 6.11 waits, section 6); ask the integrator about shapes later.

### 4. Build a table or graph from a situation [B]: 7 standards (3 readiness)

Readiness: 6.6C, 7.4A, 7.7. Supporting: 6.4A, 6.5A, 8.5A, 8.5B.

| Option | Cost | Notes |
|---|---|---|
| Graph questions on Graphing and Function Investigation for 6.6C, 7.4A, 7.7, 8.5A, 8.5B | Kind (a) | Covers the graph part, not the table part |
| A mode where the student fills a table | Kind (c) | **Linear Table Workbench** reads a table today and is not wired to Path; wiring it needs a grading row |

**Recommend:** the graph questions now; ask the integrator what wiring Linear Table Workbench costs.

### 5. Models and manipulatives [E]: 10 standards (0 readiness; 6 supporting, 4 not assessed)

6.3C, 6.4E, 6.4F, 6.7C, 6.8B, 7.8A, 7.8B, 7.8C, 8.6B, 8.6C. Supporting: 6.3C, 6.4E, 6.4F, 6.7C, 6.8B, 8.6C. Not assessed: 7.8A, 7.8B, 7.8C, 8.6B.

| Option | Cost | Notes |
|---|---|---|
| A new Models tool in stages: integer chips (6.3C), strip diagrams and 10 by 10 grids (6.4E, 6.4F), algebra tiles (6.7C), then shapes and solids | Kind (d), staged | Nothing existing fits |
| Questions with a drawn figure | Kind (b) | Shows a model; does not let the student build one |

**Recommend:** because none is readiness, this moves down. If built, start with integer chips and strip diagrams in grade 6.

### 6. Explain, give an example, write a story [H]: 8 standards, all supporting, and process standard G

6.4C, 6.4D, 6.9C, 7.5A, 7.10C, 8.8B, 8.8D, 8.12C. Options: choose-the-best explanation (kind a, weaker); a short typed response scored by a teacher (a new answer type: a grading row and server work for the integrator, a teacher screen and a record; large); a typed response scored by the platform (large; grading code). **Recommend:** the teacher-scored response, as the owner accepted, when it is taken up; it needs both leads.

### 7. No questions at all [I]: 12 standards, none readiness

6.14A, 6.14B, 6.14D to 6.14H, 7.13B, 7.13C, 7.13D, 8.12E, 8.12F. Nine are supporting; three (6.14D, 8.12E, 8.12F) are not assessed. A content gap, kind (a). **The owner's instruction is that 8.12(D) goes in the first batch and the rest of financial literacy is later. 8.12D is not in this group: it has 5 questions (two I read use simple interest and a 2-year compound case), and the owner's list marks it readiness.** See the first-batch plan.

### 8. Place on a number line [C]: 3 standards, all supporting

6.2C, 7.10B (4 of 5 questions already use the tool), 8.2B. **Recommend:** Number Line and Intervals with a point mode; kind (a) if a single point is possible in it (to be checked), otherwise kind (c).

### 9. Sort and classify with a diagram [D]: 3 standards, all supporting

6.2A, 7.2, 8.2A. Open Sort Board is assessment-allowed and fits, but is not wired to Path, so it needs a Path contract and a grader: kind (c), the integrator's side. A choice question is what exists now. **Recommend:** later.

### 10. Simulate [G]: 2 standards, both not assessed

7.6B, 8.11C. A small spinner, dice and random-draw tool: kind (d). **Recommend:** last.

### Live Challenge for grades 6 to 8

Today none (see the fact in 1c). The best fits among the existing modes: **Solver Race** (easy linear bands: 6.10A, 7.11A, 8.8C, all readiness), **Inequality Graphing Rush** (6.9B, 7.10B), **Graph the Line** (8.4B readiness, 8.5), **Systems Rush** (8.9). The pieces that would change: the teacher screen's class filter and the grade-fit presets (`src/` and the preset files in `functions/shared/`), the course the room carries (server side: the integrator's to look at), the Solver Race question tag, and the Live Challenge tests that `courseCalculatorRule.test.mjs` is waiting for. Whether the Standard Challenge's secure bank and the answer-checking of the rushes are touched is not checked; both sit under the grading territory. **Cost:** medium to large, with a switch and a ledger row. **Recommend:** after the first batch, as the owner accepted; a game for a grade whose students have no practice for the same standard has little to practise from.

## 5. The three 2025 advanced courses

In scope per the builder lead. Source: `docs/reference/teks/tac-ch111b-middle-school-2025-07.txt` (§111.29 to §111.31, adopted 2025) and the owner's list. Method: I split each course into its student expectations and compared each, by text, with all 161 on-grade standards (21 process + 140 content) (a text-similarity script; a match of 95 percent or more I call "the same standard"). It is a guide, not a hand-checked crosswalk; TEA publishes a crosswalk (named in the owner's file; not read).

**Which test each sits** (the owner's file, citing TEA's October 2026 assessment FAQ, not checked against it): Grade 6 Advanced takes the grade 6 test; Grade 7 Advanced takes the grade 7 test; Grade 8 Advanced (with Algebra I) takes the Algebra I end-of-course test. They have no assessed curriculum of their own. The platform has no advanced course: `COURSES` in `functions/shared/classModel.mjs` is Grade 6, 7, 8, Algebra I, Algebra II, so an advanced class today would be set up as one of those, and the no-calculator rule follows that choice.

| Course | Student expectations (not counting process) | Same as an on-grade standard of the same grade | Taught a grade earlier (content of the next grade) | Reworded or extended | Where a question exists |
|---|---|---|---|---|---|
| Grade 6 Advanced (§111.29) | 61 | 41 | 9 (grade 7 content: 7.4A, 7.4B, 7.6G, 7.11A, 7.11B, 7.11C, 7.12A, 7.13A, 7.13C) | 11 (for example 6A.2H graphing in four quadrants with coordinate geometry; 6A.3F rational operations; 6A.6C conversion within and between systems; 6A.12C prism volume) | At every matched code except 8: the financial-literacy ones (6.14A, 6.14D to 6.14H, 7.13C, 8.12E) |
| Grade 7 Advanced (§111.30) | 60 | 26 | 29 (grade 8 content: the real numbers, 8.3B, 8.3C, 8.5F, 8.6A to 8.6C, 8.7A to 8.7D, 8.8A to 8.8D, 8.10A to 8.10D, 8.11B, 8.11C, 8.12A to 8.12C, 8.12F, 8.12G) | 5 (7A.7A and 7A.7B two-step inequalities, 7A.8C proportional and non-proportional "relationships" where 8.5H says "functions", 7A.9 linear relationships, 7A.11D pyramid volume) | Grade 8 questions exist for 28 of the 29 (none for 8.12F), and they sit in the grade 8 bank. No question at 7.13B, 7.13D, 8.12F |
| Grade 8 Advanced with Algebra I (§111.31) | 56 (strands 2 to 12) | not compared by this method: it is the Algebra I course | n/a | The text has 56 expectations; MathMaster's Algebra I bank has 49 codes (A.2A to A.12E, written to the earlier numbering). The 7 more fall in strand 3 (11 expectations against 8 in the bank), strand 4 (6 against 3) and strand 12 (6 against 5). Which exact codes are new is for the Algebra I lane to settle | The Algebra I bank (245 questions). Algebra I's readiness list is a separate TEA document the owner's file does not cover |

What it means: a Grade 6 Advanced student sits the grade 6 test but is taught 9 grade 7 expectations that the grade 6 test does not list, and 11 reworded or extended ones; a Grade 7 Advanced student sits the grade 7 test while taught 29 grade 8 expectations, which that test does not list; So for these courses the useful question bank is the one for the next grade, and the readiness marks that count are those of the grade tested. Questions to the owner on these courses are in section 7 (question 5 and 6).

## 6. First-batch plan (a proposal)

Rules for the batch: questions only (kind a); no new tool and nothing that needs grading code; every question uses an answer box or a tool contract that exists; grade 6 and 7 questions are done by hand (no calculator); readiness first. Counts are proposals. Questions written fresh get the existing bank's fields (`alignmentKeys`, `assessedConstruct`, a generator, solution review); the two question-file copies stay equal; one Path release.

**What decides each row: the integrator's grading check.** The integrator ran the real server graders on the equation box and on plotted answers (`docs/plans/2026-12-19-equation-box-and-plotted-answers-grading-check.md`, on branch `claude/district-platform-phase2`, commit `e7b68f63c`). **That page has not been read by an audit lane**, and its own header says the lane that writes a question should repeat the row it relies on. So every grader behaviour quoted below is the integrator's, not mine, and each is "to be repeated before the question is written". Its seven authoring rules, in short:

- **R1** One-variable models: list every acceptable rearrangement in `accepted[]`, name the variable letter in the prompt, say "do not solve". (The box accepts swapped sides, reordered terms, spacing, `3*x` and `3\cdot x`; it refuses a solved or rearranged equation, a multiple, another letter and a trailing full stop.)
- **R2** Inequality models: the solved inequality is also marked right, so a question that must reject it cannot use this box.
- **R3** Two-variable equations: keep form-request words ("form", "standard", "y = mx + b", "factor", "simplif", "rewrit", "solve ... for") out of the prompt and stimulus, or set `lineForm: 'any'`; name x and y.
- **R4** 6.7A: a typed expression box also accepts the evaluated number (`24` for `2^3\cdot3`); use a choice question.
- **R5** 8.3C rules: use an equation or choice field, not an arrow-rule key (only `\to` is accepted).
- **R6** 6.11: Graphing cannot grade isolated points; Function Investigation `pointTasks` can (tolerance 0.28 per coordinate unless tightened), only after a browser check.
- **R7** 8.4B and 6.6C lines: Graphing with `line: { m, b }` (any two points on the line, either order, extras ignored; tolerance 0.12 on slope and 0.24 on intercept), or Function Investigation with `functionSpec`.

Each row says which of three things holds: **writable now** under a rule; **needs a grader or contract change** (the integrator's, left out of the batch); **needs a prompt change** to be fair (the new wording is given).

| Standard | Designation | What | Rewrite | New | Status and why |
|---|---|---|---|---|---|
| 6.10A | Readiness | One-step: write the equation for the situation, then solve (equations only; see R2) | 3 | 0 | **Writable now, R1** (box accepts swapped sides and reordered terms, refuses the solved form `x=5` and another letter). **Prompt change:** "Write an equation for this story using the letter n. Do not solve it." with `accepted[]` holding the other orders. Inequality versions are left out: under R2 the solved inequality is also marked right |
| 6.7A | Readiness | Equivalent expressions with whole-number exponents and prime factorization | 2 | 2 | **Writable now as choice, R4** (a typed expression box would also pass the evaluated number). The verb is "generate", so a choice question only recognises an equivalent expression: these four stay "in part". A typed version needs a stricter expression reading from the integrator, so it is left out. The 6 existing questions are still to be read |
| 7.11A | Readiness | Two-step: write the model, then solve (Step by Step stays for the solve) | 2 | 0 | **Writable now, R1**, equations only (R2). **Prompt change:** name the letter and say "Write the equation. Do not solve it." |
| 8.8C | Readiness | Variables on both sides: write the equation from the situation | 2 | 0 | **Writable now, R1** (swapped sides and reordered terms accepted; `x+5=9` and doubled forms refused, which is right for "write the equation"). **Prompt change:** name the letter, "Do not simplify" |
| 8.3C | Readiness | Dilation: the rule, then apply it | 2 | 0 | **Writable now as choice plus a number, R5** (choose the rule, then give the image point; an arrow-rule typed key accepts only `\to`). Stays "in part": the student picks the rule rather than writes it. Writing it needs a grader change (left out). **Prompt change:** avoid "scale factor" in any equation field (R3) |
| 6.11 | Readiness | Plot points in all four quadrants | 0 | 4 | **Left out. Needs a contract change or a calculator-flagged tool.** See the 6.11 answer below |
| 8.4B | Readiness | Graph a proportional relationship; read the unit rate | 0 | 3 | **Writable now, R7** on Graphing (`line: {m, b}`, any two points on the line) plus a number field for the unit rate. The tolerance (0.12 on slope) lets an off-by-one at the far end of a steep line pass; choose unit rates such as 2 or 1.5 and accept this, or ask the integrator to tighten it. No prompt change |
| 6.6C | Readiness | Graph a situation, y = kx or y = x + b | 0 | 2 | **Writable now, R7** (graph part only; the table part waits). **Prompt change:** do not write "in the form y = kx" in a prompt that also has an equation field (R3: "form" turns the any-form reading off); say "Graph the cost y for x hours" |
| 7.4A | Readiness | Graph a constant rate, including d = rt | 0 | 2 | **Writable now, R7** on Graphing (`line: {m, b}` through the origin, `graphBounds` authored to fit the rates). Graphing is marked `supportsCalculator: false`; the owner took Function Investigation out of grade 7 questions. No prompt change if the question asks only for the graph; an equation field would need R1 and the letters d and t named |
| 7.7 | Readiness | Graph y = mx + b from a situation | 0 | 2 | **Writable now, R7**, with a **prompt change**: the usual wording "write y = mx + b" is on the integrator's form-word list (R3), which would silently refuse `y-2x=3`-type answers. Use "Graph the line for this situation" and, for an equation field, "Write an equation using x and y" with `lineForm: 'any'` set |
| 8.12D | Readiness | Compare simple and compound interest over several periods | 0 | 3 | **Writable now.** Typed numbers, not the equation box, so the rules do not bite. **It has 5 questions today, not none:** read all five, then add three over five years or more; if the owner wants a fresh set, replace the five |
| **Total** | | | **11 rewritten** | **18 new** | 29 touched. **25 can be written now** (11 rewrites, and 14 new: 6.7A two, 8.4B three, 6.6C two, 7.4A two, 7.7 two, 8.12D three); **4 are left out** (6.11 new). Of the 25, six stay "in part" because they are choices (6.7A four, 8.3C two). Prompt wording changes are needed in 9 rewrites and 4 new (the rows above). The 4 grade 7 rows that waited on Function Investigation are now written on Graphing. 4 of the 11 standards are grade 6, 3 grade 7, 4 grade 8 |

**6.11, said plainly.** No existing answer type can grade isolated plotted points for grade 6 without a calculator-flagged tool. Graphing grades a line through two points and refuses a question with no line. Function Investigation's `pointTasks` do grade points, but that tool carries `supportsCalculator: true` (a flag nothing reads, and no calculator code was found in it), the owner has so far only ruled on it for grade 7, a points-only plot has never been run in a browser on Path (every Function Investigation question in the bank carries a curve), and the default 0.28 tolerance would pass a point one half-step off unless `numericTolerance` is set below the snap step. The reverse skill, a typed ordered-pair answer that names the coordinates of a given point, exists but is reading a point, not plotting it, so it does not fit the standard's verb and I do not propose it as the 6.11 question. The four 6.11 questions wait for the owner (is Function Investigation acceptable for grade 6 plotting?), a browser check, and the integrator.

Left out on purpose: 6.11 (above); typed answers for 6.7A and 8.3C (need a grader change); inequality-writing for 6.10A and 7.11A (R2); the data displays (6.12D, 6.13A, 7.6G, 7.12A), which wait on kind (b) with the integrator; 8.10C needs a shapes tool; the table part of 6.6C, 7.4A, 7.7 needs a wired table tool; the rest of financial literacy is later, as the owner said; models, explanations and simulations are supporting or not assessed.

Checks before writing (to be checked with the integrator unless said): repeat the grader row each question relies on, since the integrator's page has not been audited; two behaviours in the answer checker today, a right equation in another letter or with a trailing full stop marked wrong and a model inequality accepting the solved form, bear on the existing questions at these standards and are for the owner and integrator, not changed here; the two existing grade 7 questions that open Function Investigation (7.4A, 7.7) need their own decision; and a read of every existing question at the standards listed, because most verdicts rest on two.

## 7. Questions for the owner

Answered, as relayed by the builder lead (I have not seen the owner's own words):

- *Are grade 6 to 8 classes in use?* No grade 6 to 8 student uses the platform today.
- *Financial literacy?* 8.12(D) goes in the first batch; the rest of that group is later.
- *My recommendations on the other questions* were accepted as written: the graphing tool that only plots is allowed for grades 6 and 7 (old question 3); rewrite and tool questions first (old question 7); a teacher-scored response when explanations are taken up (old question 6); Live Challenge after the first batch (old question 8).
- *Readiness list:* given, in `docs/reference/teks/staar-sst-grades-6-8-readiness-supporting.md`.

Still open:

1. *Answered by the owner (relayed by the builder lead):* Function Investigation is taken out of grade 7 questions until the tool is checked. The two existing grade 7 questions that open it (7.4A, 7.7) therefore need a decision of their own (move them to Graphing, or leave until the check), and the four new questions for those standards are proposed on Graphing instead (section 6).
2. Should tools that compute for the student (regression, matrix, system solving) stay closed to grades 6 and 7?
3. Grade 8: is a calculator allowed in practice for every class, and should the graphing calculator be offered there? 8.2C is marked in the code as the owner's to add to the computation list.
4. The builder lead's note says 8.12(D) has no questions. The bank holds 5 for it. Is the aim to review them and add three, or to replace the five?
5. The advanced courses: should Grade 6 Advanced and Grade 7 Advanced classes be given the next grade's questions in My Math Path (which the tests do not list), or only the questions of the grade they are tested on? And should the platform get course ids for them, so the no-calculator rule is not decided by which on-grade course a class is set up as?
6. Grade 8 Advanced sits the Algebra I test, which allows a calculator on the platform's present rules for Algebra I. Is that right for these students? (STAAR calculator policy: to be checked.)

## 8. What I did not check

- **TEA's documents.** The three TEA links in the owner's file were tried once and the network refused all three (the proxy returned 403), so I did not read TEA's documents and did not try other hosts. Every readiness, supporting and not-assessed mark is "designation from the owner's list, not checked against TEA". The owner's note that the 2014 STAAR documents agree is also unchecked.
- **TEKS wording: checked.** I compared every code and sentence on this page against the plain text of 19 TAC chapter 111, subchapter B, July 2025 (`docs/reference/teks/tac-ch111b-middle-school-2025-07.txt`, which the owner's README says is made from the PDF; the PDF is the authority). Result below, under "Finding on the TEKS file".
- **STAAR policy.** Calculator rules for grade 8 and the Algebra I test, the reference chart, the online tools by grade, accommodation rules, and the owner's note that the advanced courses take the grade tests, are from memory or the owner's file only. All are "to be checked against TEA". The owner's file says the state test is replaced by the Student Success Tool from 2027-28; I did not check that.
- **Every question.** I counted over all 676 and read the first one or two of each standard in full. A standard marked "suits" could hide weaker questions among the rest, and one marked "in part" could have better ones. The batch plan starts with reading them all.
- **Running anything.** I opened no tool or mode in a browser, ran no tool tests, and ran no whole test suite. The tool descriptions are from names and file comments. Whether tapping Function Investigation's graph shows computed values, whether Number Line and Intervals can take a single point, and whether Graphing plots four quadrants are all "to be checked".
- **The advanced-course comparison** is a text-similarity guide, not a crosswalk; TEA's crosswalk was not read.
- **What is live.** I read `main`. I did not check what the live site serves, or which of the graphing calculator's later phases are merged.
- **Teachers' saved assignments** for grade 6 to 8 classes, which are in the database, not the repository. The owner says none is in use.
- **The Standard Challenge's secure bank:** whether it can hold grade 6 to 8 questions.
- **Whether a test holds the two copies of the question files equal,** and whether the switch ledger boxes seed files.
- **Mobile, Chromebook and accommodation behaviour** of any tool for these grades.
- **First-load cost** of any option. None is built, so none is measured.
- **The older grade 6 to 8 files** (`drafts/grade6.json` and the like, and `seed/pathQuestionBank/legacy/`).

### Finding on the TEKS file

`functions/shared/texasMiddleSchoolStandards.mjs` holds 161 rows (21 process, 140 content). Against the TAC plain text: 157 lettered expectations and the 4 single-expectation standards (6.11, 7.2, 7.7, 8.9, which the TAC text prints without a letter) all match in code and sentence, after ignoring case, spacing, line-break hyphens and a closing "and" or "or". **One difference: 8.8D has a stray space in "angle- angle" where the TAC text has "angle-angle".** I did not edit that file. The owner's README says four codes in the readiness list (6.11(A), 7.2(A), 7.7(A), 8.9(A)) are single expectations; they match the file's unlettered codes.
