# Grades 6, 7 and 8: what the platform's tools and Live Challenge offer, against the TEKS

Status: second version, 2026-12-19. A review for the owner and the two leads. It is reading and mapping only: nothing is built, and nothing here is built without both leads and the owner. Every recommendation is a proposal. This version answers the audit of the first version (`348bc125`; record at `docs/handoffs/lanes/builder-audit.md` on `claude/lane-builder-audit`, commit `2ad77da5`). The first version's main claim, that no tool reaches grades 6 to 8, was wrong, and this version replaces it.

Third pass, after the re-audit of `c19af95e` (take with changes): the "no picture" sentence is reworded (eight tool questions do show a graph or a mapping); the rule now says where "describe", "compare" and "give examples" fall, and four rows moved to "in part" (6.4D, 7.6E, 7.10B, 8.6A), so the totals are 67, 61 and 12; the picture option (kind b) now names the files it would touch and marks the grading question "to be checked with the integrator".

## What changed since the first version

| Audit finding | Answer | Where |
|---|---|---|
| 1. "No tool reaches grades 6 to 8" is false | Agreed. The catalog's course list gates nothing. 22 active grade 6 to 8 questions open a registered tool. Reach is now derived question by question, with the script shown | "How I found what a student can open", section 1 |
| 2. Calculator inside a tool (Function Investigation, grade 7) | Moved into the no-calculator section and raised as an owner question. I also checked what the calculator flag does: nothing reads it | Section 3, owner question 2 |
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
- **Cheapest first step:** the platform already has tools wired to Path that grades 6 to 8 barely use (Graphing, Number Line and Intervals, Function Investigation, Data Modeling Lab). More questions that use them, and rewritten questions, need no new tool. New tools are the costly part, and each one needs the integrator's grading work.
- **No calculator in grades 6 and 7.** The rule is built and on. One tool that grade 7 questions open, Function Investigation, carries a calculator flag, so the owner should look at it (question 2).
- **What I could not tell:** which standards STAAR calls readiness and which supporting. The repository does not hold that, so the ranking uses how many standards a gap touches, cost, and what already exists.

## What I read, and how far to trust it

- **TEKS text.** The grade 6, 7 and 8 TEKS are in `functions/shared/texasMiddleSchoolStandards.mjs`. Its header says the text is from TEA's chapter 111 (19 TAC sections 111.26 to 111.28), July 2025 update, and that it holds no readiness or supporting labels. I used its codes and sentences, cut short, and did not compare them with TEA's site, so they are "repository text", not "checked against TEA". The audit compared every row's code, text and question count and found no difference.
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

Look at the verb in the standard (repository text).

- **A "do" verb** (solve, find, calculate, convert, evaluate, identify, determine, order, distinguish, summarize with a mean or median, write an equation or expression): a typed or choice answer is the thing asked. The answer type **suits**.
- **A "make or show" verb** (represent, model, construct, graph, plot, locate, create, give examples, generalize, explain, justify, compare or contrast using something, simulate, use models, devise, write a real-world problem): the student must produce or show it. The answer type suits **only if a question makes the student do that**, in a tool or in a typed answer that is the thing itself. If the questions only compute a number or choose a description, the verdict is **in part**.
- **"Describe"** suits where a question asks for the named property or relationship (the student chooses or types what it is). It is in part where the questions only compute a number from it.
- **"Compare" or "contrast"** suits where the question gives the things and the student says which is larger or how they differ, and the standard names no picture. If the standard names a plot or graph, the picture rule below applies.
- **"Give examples"** is in part where the questions only compute from numbers given, and the student never offers an example of their own.
- **A picture the standard names** (a plot, diagram, tree, net, number line): if the question describes the picture in words and never draws it, **in part**.
- **A tool in some questions only:** **in part**, with the count shown, unless every question makes the student do the thing (6.9B, 5 of 5, suits; 7.10B, 4 of 5, is in part).
- **No question carries the code:** **no questions**.

The count of questions (5 or 6 for every standard) decides nothing. Every verdict is my reading, from the first question or two of each standard, not from a student's use. Where two questions are all I read, the row says "not all read". Readiness and supporting labels are not in the repository; for each standard "readiness or supporting" is **to be checked**.

The letter in brackets names the gap in section 4: [A] draw or move on a plane; [B] build a table or graph from a situation; [C] place on a number line (or build the graph of a solution); [D] sort or classify with a diagram; [E] models and manipulatives; [F] data displays and other pictures, to build or to read; [G] simulate; [H] explain, give your own example, write a story; [I] no questions; [K] the question asks for a number where the standard names a model, equation or comparison.

### Process standards (x.1A to x.1G; the same wording in grades 6, 7 and 8 in the repository text)

They are served by how a student works, not by one tool.

| Process standard (repository text, cut short) | Served today by | Verdict |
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

| Code | What it asks (repository text, cut short) | Questions | Tool in a question | Verdict | What is missing |
|---|---|---|---|---|---|
| 6.2A | classify whole numbers, integers, and rational numbers using a visual representation such as a… | 5 | — | In part | Nested-set diagram is described in words, never drawn or built [D] |
| 6.2B | identify a number, its opposite, and its absolute value. | 6 | — | Suits | — |
| 6.2C | locate, compare, and order integers and rational numbers using a number line. | 5 | — | In part | Questions ask which is farther right or the distance; the student never places a number on a line [C] |
| 6.2D | order a set of rational numbers arising from mathematical and real-world contexts. | 5 | — | Suits | — |
| 6.2E | extend representations for division to include fraction notation such as a/b represents the same… | 5 | — | Suits | — |
| 6.3A | recognize that dividing by a rational number and multiplying by its reciprocal result in… | 6 | — | Suits | Computation by hand; fits the no-calculator rule |
| 6.3B | determine, with and without computation, whether a quantity is increased or decreased when… | 5 | — | Suits | Computation by hand; fits the no-calculator rule |
| 6.3C | represent integer operations with concrete models and connect the actions with the models to… | 5 | — | In part | Numeric answers only; no chips or counters [E] |
| 6.3D | add, subtract, multiply, and divide integers fluently. | 6 | — | Suits | Computation by hand; fits the no-calculator rule |
| 6.3E | multiply and divide positive rational numbers fluently. | 5 | — | Suits | Computation by hand; fits the no-calculator rule |
| 6.4A | compare two rules verbally, numerically, graphically, and symbolically in the form of y = ax or… | 5 | — | In part | Choice questions name the kind of rule; the student does not compare rules in a table or graph [B] |
| 6.4B | apply qualitative and quantitative reasoning to solve prediction and comparison of real-world… | 5 | — | Suits | — |
| 6.4C | give examples of ratios as multiplicative comparisons of two quantities describing the same… | 6 | — | In part | Student computes a ratio from given numbers; does not give an example of their own [H] |
| 6.4D | give examples of rates as the comparison by division of two quantities having different… | 5 | — | In part | Student computes a rate from given numbers; does not give an example of their own [H] |
| 6.4E | represent ratios and percents with concrete models, fractions, and decimals. | 5 | — | In part | Typed numbers; no grid, strip diagram or model to build [E] |
| 6.4F | represent benchmark fractions and percents such as 1%, 10%, 25%, 33 1/3%, and multiples of these… | 5 | — | In part | Typed numbers; no grid, strip diagram or model to build [E] |
| 6.4G | generate equivalent forms of fractions, decimals, and percents using real-world problems,… | 5 | — | Suits | — |
| 6.4H | convert units within a measurement system, including the use of proportions and unit rates. | 5 | — | Suits | — |
| 6.5A | represent mathematical and real-world problems involving ratios and rates using scale factors,… | 5 | — | In part | Questions give a table or ask for one equation; student does not build the table or graph [B] |
| 6.5B | solve real-world problems to find the whole given a part and the percent, to find the part given… | 6 | — | Suits | — |
| 6.5C | use equivalent fractions, decimals, and percents to show equal parts of the same whole. | 5 | — | Suits | — |
| 6.6A | identify independent and dependent quantities from tables and graphs. | 6 | — | Suits | — |
| 6.6B | write an equation that represents the relationship between independent and dependent quantities… | 5 | — | Suits | — |
| 6.6C | represent a given situation using verbal descriptions, tables, graphs, and equations in the form… | 5 | — | In part | Questions give a table or ask for one equation; student does not build the table or graph [B] |
| 6.7A | generate equivalent numerical expressions using order of operations, including whole number… | 6 | — | In part | The two questions I read evaluate an expression; prime factorization not seen (not all read) [K] |
| 6.7B | distinguish between expressions and equations verbally, numerically, and algebraically. | 5 | — | Suits | — |
| 6.7C | determine if two expressions are equivalent using concrete models, pictorial models, and… | 6 | — | In part | Algebraic only; no tiles or pictures [E] |
| 6.7D | generate equivalent expressions using the properties of operations: inverse, identity,… | 5 | — | Suits | — |
| 6.8A | extend previous knowledge of triangles and their properties to include the sum of angles of a… | 5 | — | Suits | — |
| 6.8B | model area formulas for parallelograms, trapezoids, and triangles by decomposing and rearranging… | 5 | — | In part | Dimensions of the rearranged shape are given; student does not rearrange [E] |
| 6.8C | write equations that represent problems related to the area of rectangles, parallelograms,… | 5 | — | Suits | — |
| 6.8D | determine solutions for problems involving the area of rectangles, parallelograms, trapezoids,… | 6 | — | Suits | — |
| 6.9A | write one-variable, one-step equations and inequalities to represent constraints or conditions… | 6 | — | Suits | — |
| 6.9B | represent solutions for one-variable, one-step equations and inequalities on number lines. | 5 | intervalNumberLine 5 | Suits | Tool: Number Line and Intervals in 5 of 5 questions |
| 6.9C | write corresponding real-world problems given one-variable, one-step equations or inequalities. | 5 | — | In part | Student picks a story; does not write one [H] |
| 6.10A | model and solve one-variable, one-step equations and inequalities that represent problems,… | 5 | — | In part | Questions solve; none asks the student to write the model [K] |
| 6.10B | determine if the given value(s) make(s) one-variable, one-step equations or inequalities true. | 6 | — | Suits | — |
| 6.11 | graph points in all four quadrants using ordered pairs of rational numbers. | 5 | — | In part | Student types an ordered pair from words; cannot plot [A] |
| 6.12A | represent numeric data graphically, including dot plots, stem-and-leaf plots, histograms, and… | 5 | — | In part | No place to build a dot plot, stem-and-leaf plot, histogram, box plot or percent bar graph [F] |
| 6.12B | use the graphical representation of numeric data to describe the center, spread, and shape of… | 5 | — | In part | The plot is described in words, never shown [F] |
| 6.12C | summarize numeric data with numerical summaries, including the mean and median (measures of… | 6 | — | Suits | — |
| 6.12D | summarize categorical data with numerical and graphical summaries, including the mode, the… | 5 | — | In part | No place to build a dot plot, stem-and-leaf plot, histogram, box plot or percent bar graph [F] |
| 6.13A | interpret numeric data summarized in dot plots, stem-and-leaf plots, histograms, and box plots. | 5 | — | In part | The plot is described in words, never shown [F] |
| 6.13B | distinguish between situations that yield data with and without variability. | 5 | — | Suits | — |
| 6.14A | compare the features and costs of a checking account and a debit card offered by different local… | 0 | — | No questions | — [I] |
| 6.14B | distinguish between debit cards and credit cards. | 0 | — | No questions | — [I] |
| 6.14C | balance a check register that includes deposits, withdrawals, and transfers. | 5 | — | Suits | — |
| 6.14D | explain why it is important to establish a positive credit history. | 0 | — | No questions | — [I] |
| 6.14E | describe the information in a credit report and how long it is retained. | 0 | — | No questions | — [I] |
| 6.14F | describe the value of credit reports to borrowers and to lenders. | 0 | — | No questions | — [I] |
| 6.14G | explain various methods to pay for college, including through savings, grants, scholarships,… | 0 | — | No questions | — [I] |
| 6.14H | compare the annual salary of several occupations requiring various levels of post-secondary… | 0 | — | No questions | — [I] |

#### Grade 7

Suits: 23. In part: 17. No questions: 3. (43 content standards.)

| Code | What it asks (repository text, cut short) | Questions | Tool in a question | Verdict | What is missing |
|---|---|---|---|---|---|
| 7.2 | extend previous knowledge of sets and subsets using a visual representation to describe… | 5 | — | In part | Nested-set diagram described in words [D] |
| 7.3A | add, subtract, multiply, and divide rational numbers fluently. | 6 | — | Suits | — |
| 7.3B | apply and extend previous understandings of operations to solve problems using addition,… | 5 | — | Suits | — |
| 7.4A | represent constant rates of change in mathematical and real-world problems given pictorial,… | 6 | functionInvestigation 1 | In part | 1 of 6 questions opens Function Investigation (plot a point); the rest write one equation or read a table; none builds a table [B] |
| 7.4B | calculate unit rates from rates in mathematical and real-world problems. | 5 | — | Suits | — |
| 7.4C | determine the constant of proportionality (k = y/x) within mathematical and real-world problems. | 6 | — | Suits | — |
| 7.4D | solve problems involving ratios, rates, and percents, including multi-step problems involving… | 6 | — | Suits | — |
| 7.4E | convert between measurement systems, including the use of proportions and the use of unit rates. | 5 | — | Suits | — |
| 7.5A | generalize the critical attributes of similarity, including ratios within and between similar… | 6 | — | In part | Student computes a scale factor; does not generalize the attributes [H] |
| 7.5B | describe π as the ratio of the circumference of a circle to its diameter. | 5 | — | Suits | The questions ask which ratio is π, which names the property |
| 7.5C | solve mathematical and real-world problems involving similar shape and scale drawings. | 5 | — | Suits | — |
| 7.6A | represent sample spaces for simple and compound events using lists and tree diagrams. | 5 | — | In part | Student counts outcomes; does not list them or draw a tree (3 questions are tagged tree, with no tree shown) [F] |
| 7.6B | select and use different simulations to represent simple and compound events with and without… | 5 | — | In part | Student picks which device to use; does not run a simulation [G] |
| 7.6C | make predictions and determine solutions using experimental data for simple and compound events. | 5 | — | Suits | — |
| 7.6D | make predictions and determine solutions using theoretical probability for simple and compound… | 5 | — | Suits | — |
| 7.6E | find the probabilities of a simple event and its complement and describe the relationship… | 6 | — | In part | Questions compute the complement; describing the relationship not seen in the two I read (not all read) [K] |
| 7.6F | use data from a random sample to make inferences about a population. | 5 | — | Suits | — |
| 7.6G | solve problems using data represented in bar graphs, dot plots, and circle graphs, including… | 5 | — | In part | The graph or plot is described in words, never shown; 7.12A gives medians in words and asks which is larger [F] |
| 7.6H | solve problems using qualitative and quantitative predictions and comparisons from simple… | 5 | — | Suits | — |
| 7.6I | determine experimental and theoretical probabilities related to simple and compound events using… | 5 | — | Suits | — |
| 7.7 | represent linear relationships using verbal descriptions, tables, graphs, and equations that… | 6 | functionInvestigation 1 | In part | 1 of 6 questions opens Function Investigation (plot a point); the rest write one equation or read a table; none builds a table [B] |
| 7.8A | model the relationship between the volume of a rectangular prism and a rectangular pyramid… | 5 | — | In part | Numbers and formulas; no model to build or explain [E] |
| 7.8B | explain verbally and symbolically the relationship between the volume of a triangular prism and… | 5 | — | In part | Numbers and formulas; no model to build or explain [E] |
| 7.8C | use models to determine the approximate formulas for the circumference and area of a circle and… | 5 | — | In part | Numbers and formulas; no model to build or explain [E] |
| 7.9A | solve problems involving the volume of rectangular prisms, triangular prisms, rectangular… | 5 | — | Suits | — |
| 7.9B | determine the circumference and area of circles. | 6 | — | Suits | — |
| 7.9C | determine the area of composite figures containing combinations of rectangles, squares,… | 5 | — | Suits | — |
| 7.9D | solve problems involving the lateral and total surface area of a rectangular prism, rectangular… | 5 | — | Suits | — |
| 7.10A | write one-variable, two-step equations and inequalities to represent constraints or conditions… | 6 | — | Suits | — |
| 7.10B | represent solutions for one-variable, two-step equations and inequalities on number lines. | 5 | intervalNumberLine 4 | In part | Number Line and Intervals in 4 of 5 questions; the fifth takes a typed number [C] |
| 7.10C | write a corresponding real-world problem given a one-variable, two-step equation or inequality. | 5 | — | In part | Student picks a story; does not write one [H] |
| 7.11A | model and solve one-variable, two-step equations and inequalities. | 5 | stepAlgebra 3 | In part | 3 of 5 open Step by Step (solve in steps); the model is asked in one question I read (not all read) [K] |
| 7.11B | determine if the given value(s) make(s) one-variable, two-step equations and inequalities true. | 6 | — | Suits | — |
| 7.11C | write and solve equations using geometry concepts, including the sum of the angles in a… | 6 | — | In part | Student finds the angle; does not write the equation [K] |
| 7.12A | compare two groups of numeric data using comparative dot plots or box plots by comparing their… | 5 | — | In part | The graph or plot is described in words, never shown; 7.12A gives medians in words and asks which is larger [F] |
| 7.12B | use data from a random sample to make inferences about a population. | 5 | — | Suits | — |
| 7.12C | compare two populations based on data in random samples from these populations, including… | 5 | — | Suits | Suits: the question gives two sample values and asks which population is larger; the standard names no picture |
| 7.13A | calculate the sales tax for a given purchase and calculate income tax for earned wages. | 5 | — | Suits | — |
| 7.13B | identify the components of a personal budget, including income; planned savings for college,… | 0 | — | No questions | — [I] |
| 7.13C | create and organize a financial assets and liabilities record and construct a net worth statement. | 0 | — | No questions | — [I] |
| 7.13D | use a family budget estimator to determine the minimum household budget and average hourly wage… | 0 | — | No questions | — [I] |
| 7.13E | calculate and compare simple interest and compound interest earnings. | 6 | — | In part | The two I read are simple interest only; compound not seen (not all read) [K] |
| 7.13F | analyze and compare monetary incentives, including sales, rebates, and coupons. | 5 | — | Suits | — |

#### Grade 8

Suits: 19. In part: 24. No questions: 2. (45 content standards.)

| Code | What it asks (repository text, cut short) | Questions | Tool in a question | Verdict | What is missing |
|---|---|---|---|---|---|
| 8.2A | extend previous knowledge of sets and subsets using a visual representation to describe… | 5 | — | In part | Nested-set diagram described in words [D] |
| 8.2B | approximate the value of an irrational number, including π and square roots of numbers less than… | 6 | — | In part | Student types an approximate value; does not place it on a line [C] |
| 8.2C | convert between standard decimal notation and scientific notation. | 6 | — | Suits | — |
| 8.2D | order a set of real numbers arising from mathematical and real-world contexts. | 5 | — | Suits | — |
| 8.3A | generalize that the ratio of corresponding sides of similar shapes are proportional, including a… | 5 | — | In part | Student computes a scale factor; does not generalize [K] |
| 8.3B | compare and contrast the attributes of a shape and its dilation(s) on a coordinate plane. | 5 | — | In part | Points and shapes are described in words; the student cannot draw or move a shape [A] |
| 8.3C | use an algebraic representation to explain the effect of a given positive rational scale factor… | 6 | — | In part | Questions compute a number; the standard asks to explain, develop, generalize, model or devise [K] |
| 8.4A | use similar right triangles to develop an understanding that slope, m, given as the rate… | 6 | — | In part | Questions compute a number; the standard asks to explain, develop, generalize, model or devise [K] |
| 8.4B | graph proportional relationships, interpreting the unit rate as the slope of the line that… | 5 | functionInvestigation 1 | In part | 1 of 5 opens Function Investigation (plot two points); the rest are typed or choice [A] |
| 8.4C | use data from a table or graph to determine the rate of change or slope and y-intercept in… | 6 | functionInvestigation 1 | Suits | — |
| 8.5A | represent linear proportional situations with tables, graphs, and equations in the form of y = kx. | 5 | functionInvestigation 1 | In part | 1 of 5 or 6 opens Function Investigation (graph); table building not asked [B] |
| 8.5B | represent linear non-proportional situations with tables, graphs, and equations in the form of y… | 6 | functionInvestigation 1 | In part | 1 of 5 or 6 opens Function Investigation (graph); table building not asked [B] |
| 8.5C | contrast bivariate sets of data that suggest a linear relationship with bivariate sets of data… | 5 | — | In part | The graph is described in words; student picks a description [F] |
| 8.5D | use a trend line that approximates the linear relationship between bivariate sets of data to… | 5 | — | Suits | — |
| 8.5E | solve problems involving direct variation. | 5 | — | Suits | — |
| 8.5F | distinguish between proportional and non-proportional situations using tables, graphs, and… | 6 | — | Suits | — |
| 8.5G | identify functions using sets of ordered pairs, tables, mappings, and graphs. | 5 | relationMapping 1 | Suits | — |
| 8.5H | identify examples of proportional and non-proportional functions that arise from mathematical… | 5 | — | Suits | — |
| 8.5I | write an equation in the form y = mx + b to model a linear relationship between two quantities… | 6 | functionInvestigation 1 | Suits | — |
| 8.6A | describe the volume formula V = Bh of a cylinder in terms of its base area and its height. | 5 | — | In part | Questions compute a volume from the formula; they do not ask the student to describe it [K] |
| 8.6B | model the relationship between the volume of a cylinder and a cone having both congruent bases… | 5 | — | In part | Numbers and relationships; no model or diagram to build or explain [E] |
| 8.6C | use models and diagrams to explain the Pythagorean theorem. | 5 | — | In part | Numbers and relationships; no model or diagram to build or explain [E] |
| 8.7A | solve problems involving the volume of cylinders, cones, and spheres. | 5 | — | Suits | — |
| 8.7B | use previous knowledge of surface area to make connections to the formulas for lateral and total… | 5 | — | Suits | — |
| 8.7C | use the Pythagorean Theorem and its converse to solve problems. | 6 | — | Suits | — |
| 8.7D | determine the distance between two points on a coordinate plane using the Pythagorean Theorem. | 6 | — | Suits | — |
| 8.8A | write one-variable equations or inequalities with variables on both sides that represent… | 5 | — | Suits | — |
| 8.8B | write a corresponding real-world problem when given a one-variable equation or inequality with… | 5 | — | In part | Student picks a story; does not write one [H] |
| 8.8C | model and solve one-variable equations with variables on both sides of the equal sign that… | 6 | stepAlgebra 1 | In part | 1 of 6 opens Step by Step; most solve; one asks for the model (not all read) [K] |
| 8.8D | use informal arguments to establish facts about the angle sum and exterior angle of triangles,… | 5 | — | In part | Student finds an angle or a total; does not argue or explain [H] |
| 8.9 | identify and verify the values of x and y that simultaneously satisfy two linear equations in… | 6 | systemsWorkspace 1 | In part | 1 of 6 opens Systems Workspace (graph both lines); the rest are typed or choice [A] |
| 8.10A | generalize the properties of orientation and congruence of rotations, reflections, translations,… | 5 | — | In part | Questions compute a number; the standard asks to explain, develop, generalize, model or devise [K] |
| 8.10B | differentiate between transformations that preserve congruence and those that do not. | 5 | — | Suits | — |
| 8.10C | explain the effect of translations, reflections over the x- or y-axis, and rotations limited to… | 5 | — | In part | Points and shapes are described in words; the student cannot draw or move a shape [A] |
| 8.10D | model the effect on linear and area measurements of dilated two-dimensional shapes. | 5 | — | In part | Questions compute a number; the standard asks to explain, develop, generalize, model or devise [K] |
| 8.11A | construct a scatterplot and describe the observed data to address questions of association such… | 5 | — | In part | The scatterplot is described in words; student cannot construct one [F] |
| 8.11B | determine the mean absolute deviation and use this quantity as a measure of the average distance… | 5 | — | Suits | — |
| 8.11C | simulate generating random samples of the same size from a population with known characteristics… | 5 | — | In part | Student picks a sampling method; does not simulate [G] |
| 8.12A | solve real-world problems comparing how interest rate and loan length affect the cost of credit. | 5 | — | Suits | — |
| 8.12B | calculate the total cost of repaying a loan, including credit cards and easy access loans, under… | 5 | — | Suits | — |
| 8.12C | explain how small amounts of money invested regularly, including money saved for college and… | 5 | — | In part | Student finds an angle or a total; does not argue or explain [H] |
| 8.12D | calculate and compare simple interest and compound interest earnings. | 5 | — | Suits | — |
| 8.12E | identify and explain the advantages and disadvantages of different payment methods. | 0 | — | No questions | — [I] |
| 8.12F | analyze situations to determine if they represent financially responsible decisions and identify… | 0 | — | No questions | — [I] |
| 8.12G | estimate the cost of a two-year and four-year college education, including family contribution,… | 5 | — | In part | Questions compute a number; the standard asks to explain, develop, generalize, model or devise [K] |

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
| Function Investigation | 7.4A, 7.7 (2 questions) | **Carries `supportsCalculator: true`.** Nothing reads that flag and I found no calculator code in the tool, so the flag does nothing today. But it is the one tool grade 7 meets that says it has a calculator, so it is **owner question 2**. To be checked: whether tapping a graph shows coordinates or a table that does the student's arithmetic |
| Graphing (proposed for 6.11) | none today | Flagged as not a calculator. It draws what the student places |
| Data Modeling Lab, Regression Calculator, Matrix Lab, Systems Workspace's solve | grade 8 only today (Systems Workspace) | These compute for the student. The rule guards the calculator, not these tools. Not for grades 6 and 7 |
| Any new tool | | Checked against the same question before it opens to grade 6 or 7 |

**Grade 8.** The repository does not remove the calculator from grade 8. From memory, TEA allows a calculator (including a graphing calculator) on the grade 8 mathematics test and gives a reference chart on grades 6 to 8; **to be checked against TEA's text**. The repository holds a reference sheet for Algebra I only, none for grades 6 to 8. Standard 8.12B says the student calculates loan costs "using an online calculator", which no question or tool gives.

**To be checked, none verifiable from the repository or from this network:**

- Whether the grade 6 and 7 tests are no-calculator by TEA policy, and what accommodation rules apply. I used the owner's statement only.
- What tools TEA's online test gives each grade (ruler, protractor, notepad, reference chart).
- Whether a simulation tool for 7.6B (the standard says "with and without technology") counts as technology under the rule.

## 4. The gaps, ranked, with options

**How I ranked.** Readiness is not known, so I ranked by the number of standards a gap touches, its cost, and whether something already exists. If TEA's text shows a different readiness set, the order can move.

### What each kind of option costs

| Kind | Files and steps it needs | Plain cost |
|---|---|---|
| **a. Questions only, on a tool already wired to Path** (or no tool) | New or rewritten questions in `seed/pathQuestionBank/grade{6,7,8}_pathQuestionBank_seed.json` **and** the copy in `functions/seeds/pathQuestionBank/` (they are equal today, 237, 212, 227; keeping them equal is a step to add, with whether a test holds it: to be checked). Then a new course Path release (`scripts/build-course-path-release-v2.mjs`, `docs/PATH_RELEASE_V2.md`), which rewrites `src/platform/path/pathReleaseManifest.generated.js`; the release is run by the owner. No new grader: a tool's Path contract builds the private grading from the question (`functions/shared/pathToolContracts.mjs`) | Small to medium: writing and checking questions, one release |
| **b. A new kind of given material** (draw a plot, a tree, a diagram as part of the question) | Client: `src/components/student/PathQuestionStimulus.jsx` and `src/platform/figures/` (the `figure` field already draws a triangle, rectangle and angles on a line). Server side, a new kind has to be accepted by the question checks that sit in `functions/shared/` (for example `pathQuestionQuality.mjs` and `questionRepresentation.mjs`, which already name `orderedPairs`), and the Path compiler. **Whether any of these counts as grading or answer-checking code, and so is the integrator's, is to be checked with the integrator** before the piece is cut. The answer stays a typed value, so I expect no new grader, but I have not shown it. Question content as in (a) | Medium |
| **c. Extend a registered tool with a new mode** | The tool's folder in `src/tools/`; its declaration `functions/shared/serverGrading/declarations/<tool>.mjs` and server grader `functions/shared/serverGrading/tools/<tool>.mjs`; a Path contract row if it is to be used in Path (`pathToolContracts.mjs`, `pathToolIds.mjs`); tests. **The grading row and the server grader are the integrator's territory** (the list in `docs/handoffs/two-leads.md`), so the piece is split: the integrator's side is cut and audited, then stacked | Medium to large |
| **d. A new tool** | Everything in (c), plus a catalog entry, registry loader, capability row, mobile profile, and a row in `functions/shared/serverGrading/gradingManifest.mjs`: `tests/platform/serverGradingCoverageGate.test.mjs` fails until a catalog tool has one. The tool's code is loaded when needed (`toolRegistry.js` loaders), so first-load growth is the registry and catalog lines | Large |

**For every option:** a switch (none is named by any option yet; the design page must name one, and what the product does with it off); switch-ledger records for every hunk under `src/` or `functions/` (`npm run ledger:switches`, files under `docs/plans/switch-ledger/<source file>.json`, a notes file `docs/plans/switch-ledger/notes/<lane>.md`; `on-main/` is the integrator's); and a first-load measure (`npm run check:first-load`; the no-calculator rule's one-line change measured +0.4 KB gzip on the student home, as a scale). None of these is measured here, because nothing is built. Any option that changes what grade 6 to 8 students see is a visible change for the current district and needs the owner's yes; the question-release steps in (a) are the owner's release.

### 1. A number is asked where the standard names a model, equation or description [K]: 14 standards

6.7A, 6.10A, 7.6E, 7.11A, 7.11C, 7.13E, 8.3A, 8.3C, 8.4A, 8.6A, 8.8C, 8.10A, 8.10D, 8.12G. (Five rows say "not all read": 6.7A, 7.6E, 7.11A, 7.13E, 8.8C; a fuller read of the questions could move them.)

| Option | Cost | Notes |
|---|---|---|
| Rewrite or add questions so the student writes the model, equation or comparison, using the equation, expression and inequality answer boxes that exist | Kind (a). No tool, no grader | These boxes already take equations and expressions (6.6B, 6.9A and 8.8A use them) |
| Leave as is | Nothing | The verbs are "model", "explain", "generalize", "devise" |

**Recommend:** rewrite. It is the cheapest large step and touches no tool.

### 2. Draw, plot, place and build with tools already wired to Path [A, B, C]: 15 standards

A: 6.11, 8.3B, 8.4B, 8.9, 8.10C. B: 6.4A, 6.5A, 6.6C, 7.4A, 7.7, 8.5A, 8.5B. C: 6.2C, 7.10B (4 of 5 questions already use the tool), 8.2B.

| Option | Cost | Notes |
|---|---|---|
| More questions that open **Graphing** (wired to Path, not calc-flagged, used by no grade 6 to 8 question) for 6.11 (plot in four quadrants) and 8.4B | Kind (a) | Whether Graphing plots four quadrants and a proportional line: not opened, to be checked |
| More **Function Investigation** and **Systems Workspace** questions for 8.4B, 8.5A, 8.5B, 8.9 | Kind (a) | Each has 1 question today. Function Investigation carries the calculator flag: owner question 2 |
| **Number Line and Intervals** for 6.2C and 8.2B (place a value) | Kind (a) if a single point is possible in it (to be checked: it builds intervals); otherwise kind (c) | |
| A mode where the student fills a table, or a tool for shapes and transformations (8.3B, 8.10C) | Kind (c) or (d) | **Linear Table Workbench** reads a table today and is not wired to Path; wiring it needs a grading row. Transformations Lab moves function graphs; shapes: to be checked |

**Recommend:** first the question-only part (Graphing for 6.11, 8.4B; more Function Investigation and Systems Workspace questions), then ask the integrator what wiring Linear Table Workbench to Path costs.

### 3. Data displays, to read and to build [F]: 9 standards

Read: 6.12B, 6.13A, 7.6G, 7.12A, 8.5C (the plot is described in words and never shown). Build: 6.12A, 6.12D, 7.6A (list or tree), 8.11A (scatterplot).

| Option | Cost | Notes |
|---|---|---|
| Draw the plot the question talks about (dot plot, histogram, box plot, bar graph) as given material | Kind (b) | Fixes the reading side for five standards with no new grader |
| Use **Data Modeling Lab** (wired to Path, grade 8, regression) for 8.11A | Kind (a) | It computes a fitted line, so not for grades 6 and 7 |
| A new Data Displays tool (dot plot, histogram, box plot, stem-and-leaf, percent bar, tree) | Kind (d) | No tool in the catalog builds any of these |

**Recommend:** the drawn display as given material first; the new tool later.

### 4. Models and manipulatives [E]: 10 standards

6.3C, 6.4E, 6.4F, 6.7C, 6.8B, 7.8A, 7.8B, 7.8C, 8.6B, 8.6C.

| Option | Cost | Notes |
|---|---|---|
| A new Models tool in stages: integer chips (6.3C), strip diagrams and 10 by 10 grids (6.4E, 6.4F), algebra tiles (6.7C), then shapes and solids (6.8B, 7.8, 8.6) | Kind (d), staged | Nothing existing fits: Open Sort Board and Representation Bridge sort and convert |
| Questions with a drawn figure | Kind (b) | Shows a model; does not let the student build one |

**Recommend:** start with integer chips and strip diagrams in grade 6. They fit the no-calculator rule exactly.

### 5. Explain, give an example, write a story [H]: 8 standards, and process standard G in all three grades

6.4C, 6.4D, 6.9C, 7.5A, 7.10C, 8.8B, 8.8D, 8.12C.

| Option | Cost | Notes |
|---|---|---|
| "Choose the best explanation or story" questions | Kind (a) | Weaker than writing |
| A short typed response scored by the teacher | A new answer type: a grading row and server work (integrator), a teacher screen and a record. Large | Adds teacher work |
| A typed response scored by the platform | Large; grading code | Not ours to change |

**Recommend:** the teacher-scored response, after the owner says who scores (question 6). It needs both leads.

### 6. Sort and classify with a diagram [D]: 3 standards

6.2A, 7.2, 8.2A. **Open Sort Board** is assessment-allowed (corrected above) and fits, but is not wired to Path, so it needs a Path contract and a grader: kind (c), the integrator's side. A choice question is what exists now. **Recommend:** the Open Sort Board contract, after items 1 to 3.

### 7. No questions at all [I]: 12 standards

6.14A, 6.14B, 6.14D to 6.14H, 7.13B, 7.13C, 7.13D, 8.12E, 8.12F. All are financial literacy, mostly "explain" and "describe". A content gap, kind (a). **Recommend:** write them after asking whether they matter to the state test (to be checked against TEA's blueprint).

### 8. Simulate [G]: 2 standards

7.6B, 8.11C. A small spinner, dice and random-draw tool: kind (d), low priority for two standards. Check against the no-calculator rule first. **Recommend:** later.

### Live Challenge for grades 6 to 8

Today none (see the fact in 1c). The best fits among the existing modes, if the owner wants it: **Solver Race** (easy linear bands: 6.10A, 7.11A, 8.8C), **Inequality Graphing Rush** (6.9B, 7.10B), **Graph the Line** (8.4B, 8.5), **Systems Rush** (8.9). The pieces that would change: the teacher screen's class filter and the grade-fit presets (`src/` and the preset files in `functions/shared/`), the course the room carries (server side: the integrator's to look at), the Solver Race question tag, and the Live Challenge tests that `courseCalculatorRule.test.mjs` is waiting for. Whether the Standard Challenge's secure bank and the answer-checking of the rushes are touched is not checked; both sit under the grading territory. **Cost:** medium to large, with a switch and a ledger row. **Recommend:** after items 1 and 2, because a game for a grade that has no practice tool for the same standard has little to practise from, and only on the owner's say.

## 5. Questions for the owner

1. Which standards does TEA mark as readiness for grades 6, 7 and 8? The repository does not hold it. If you give me the list, the ranking can be redone by it.
2. Function Investigation is in two grade 7 questions (7.4A, 7.7). It carries a calculator flag that does nothing today. Is it acceptable under "no calculator" for grade 7, as it stands, or should it be taken out of grade 7 questions until the tool is checked?
3. Should a graphing tool that only plots what the student places be allowed in grades 6 and 7? I think yes.
4. Should tools that compute for the student (regression, matrix, system solving) stay closed to grades 6 and 7?
5. Grade 8: is a calculator allowed in practice for every class, and should the graphing calculator be offered there? 8.2C is marked in the code as yours to add to the computation list.
6. Written explanations (process G and eight standards): who scores them, a teacher or the platform?
7. Which first: rewriting answer-only questions (gap 1), more tool questions (gap 2), or models (gap 4)? I recommend gaps 1 and 2.
8. Should Live Challenge open to grades 6 to 8, and in which modes?
9. The 12 financial-literacy standards with no questions: write them now, later or never?
10. Are grade 6 to 8 classes in use with students today, or only built? If they are not, a question release is cheaper to schedule.

## 6. What I did not check

- **TEA's own text.** I used the repository's TEKS text only and did not try to reach TEA. Every readiness, supporting and test-policy statement is "to be checked".
- **STAAR policy.** Calculator rules for grade 8, the reference chart, the online tools by grade, and accommodation rules are from memory or the owner's words only. All are "to be checked against TEA".
- **Every question.** I counted over all 676 and read the first one or two of each standard in full. A standard marked "suits" could hide weaker questions among the rest, and one marked "in part" could have better ones.
- **Running anything.** I opened no tool or mode in a browser, ran no tool tests, and ran no whole test suite. The tool descriptions are from names and file comments. Whether tapping Function Investigation's graph shows computed values, whether Number Line and Intervals can take a single point, and whether Graphing plots four quadrants are all "to be checked".
- **What is live.** I read `main`. I did not check what the live site serves, or which of the graphing calculator's later phases are merged.
- **Teachers' saved assignments** for grade 6 to 8 classes, which are in the database, not the repository.
- **The Standard Challenge's secure bank:** whether it can hold grade 6 to 8 questions.
- **Whether a test holds the two copies of the question files equal,** and whether the switch ledger boxes seed files.
- **Mobile, Chromebook and accommodation behaviour** of any tool for these grades.
- **First-load cost** of any option. None is built, so none is measured.
- **The older grade 6 to 8 files** (`drafts/grade6.json` and the like, and `seed/pathQuestionBank/legacy/`).
