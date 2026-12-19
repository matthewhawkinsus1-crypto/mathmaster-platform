# Grades 6, 7 and 8: what the platform's tools and Live Challenge offer, against the TEKS

Status: a review for the owner and the two leads, 2026-12-19. It is reading and mapping only. Nothing is built, and nothing here is built without both leads and the owner. Every recommendation below is a proposal.

## The short version, for a teacher

- **Grades 6, 7 and 8 have practice questions, but no tools.** My Math Path holds 237 questions for grade 6, 212 for grade 7 and 227 for grade 8. A student answers each with a typed number, an expression, an equation, an inequality, an ordered pair or a choice. No student in those grades can plot a point, build a table, draw on a number line, build a data display or run a simulation, because every one of the 27 registered tools is listed for Algebra I and Algebra II only.
- **Live Challenge is not open to these grades.** Its teacher screen lists Algebra I and Algebra II classes only, so a grade 6, 7 or 8 class cannot start any of the 8 modes today.
- **Against the standards:** of 140 content standards (52 in grade 6, 43 in grade 7, 45 in grade 8, counted from the repository's TEKS text), 83 are covered well, 45 are covered in part, and 12 are not covered. "Covered well" here means a typed or choice answer is enough to show the skill. "In part" means the standard asks the student to draw, build, model or explain, and the questions cannot take that. "Not covered" means the bank has no question at all (financial literacy, mostly).
- **The biggest gaps** are: drawing and reading on a coordinate plane (10 standards), models and manipulatives such as integer chips, algebra tiles and strip diagrams (10), building a table or equation from a situation (6), and building data displays (4). The first two cheapest wins reuse tools that already exist: the Graphing tool and the Linear Table Workbench.
- **No calculator in grades 6 and 7.** The rule is already built and switched on: a grade 6 or 7 class gets no calculator on anything, except a student with a calculator accommodation. Any tool we open to those grades must be checked against that rule. Grade 8 is not covered by the rule.
- **What I could not tell:** which standards STAAR calls readiness and which supporting. The repository does not hold that, so the ranking below uses how many standards a gap touches and how cheap the fix is, and every readiness claim is marked "to be checked".

## What I read, and how far to trust it

- **TEKS text.** The repository holds the grade 6, 7 and 8 TEKS in `functions/shared/texasMiddleSchoolStandards.mjs`. Its header says the text is from TEA's chapter 111 (19 TAC sections 111.26 to 111.28), July 2025 update. I used its codes and sentences, cut short in the tables. I did not compare that file against TEA's own site, so I call it "repository text", not "checked against TEA". That file deliberately holds no readiness or supporting labels.
- **Questions.** I counted and read the field types of the course question files in `seed/pathQuestionBank/` (grade 6, 7, 8). The copy in `functions/seeds/pathQuestionBank/` has the same counts. I did not read every question. The verdicts below come from the verb in each standard (draw, build, model, explain, solve) set against the answer types the questions take. A spot check of questions could move a few rows.
- **Tools and modes.** I read the tool catalog, registry, capability list and mode list, and the header comments of each tool. I did not open any tool in a browser. The one-line descriptions are written from names and comments, not from using the tool.

## 1. Inventory

### 1a. The 27 registered tools

All 27 are in `src/tools/toolCatalog.js` (courses and names) and `src/tools/toolRegistry.js` (the code that loads each). Each lives in the folder `src/tools/<name>/`. **Switch:** none found. No district switch or setting turns a tool on or off. A tool is reached only when an assignment names it. Each tool has a flag saying whether it may be used in an assessment; every tool says yes except Solution Review. The catalog's course list says "Algebra I", "Algebra II" or "Shared" for every tool, and none says a grade 6, 7 or 8 course. Whether that list blocks a teacher from using a tool in a grade 6 to 8 assignment, or only advises the author, I did not check (see the end).

| Name a student sees | Folder in `src/tools/` | What the student does | Courses today |
|---|---|---|---|
| Graphing | graphing2 | Plots points and lines on a plane; the check follows the form of the equation asked for | Algebra I, II |
| Solving Equations Step by Step | stepAlgebra2 | Solves an equation one step at a time; also finds intercepts of a line step by step | Algebra I, II |
| Linear Table Workbench | linearTableWorkbench | Reads a table, picks two rows, finds the rate of change | Algebra I, II |
| Number Line and Intervals | intervalNumberLine | Builds an interval on a number line with open or closed ends | Algebra I, II |
| Mapping Diagram | relationMapping | Draws arrows from inputs to outputs and plots the points | Algebra I, II |
| Open Sort Board | openSortBoard | Sorts cards into groups the student chooses | Algebra I, II |
| Representation Match | representationMatch | Matches a graph, table, equation and words; audits a table | Algebra I, II |
| Representation Bridge | representationBridge | Moves a relation through staged forms, step by step | Algebra I, II |
| Expression Meaning | expressionMeaning | Chooses what each part of an expression means | Algebra I, II |
| Function Investigation | functionInvestigation2 | Reads features of a function from its graph, with hints that name the move, not the answer | Algebra I, II |
| Constraint-Based Function Builder | constraintFunctionBuilder | Builds a function that meets stated conditions | Algebra I, II |
| Systems Workspace | systemsWorkspace | Solves 2 by 2 and 3 by 3 systems by graph, substitution or elimination | Algebra I, II |
| Data Modeling Lab | dataModeling | Sets a line against data, then runs a regression | Algebra I, II |
| Regression Calculator | regressionCalculator | Types expressions or a table and gets a fitted curve | Algebra I, II |
| Sequence Explorer | sequenceExplorer | Explores sequences; each check is marked by the shared grader | Algebra I, II |
| Transformations Lab | transformations | Moves and stretches a function's graph | Algebra I, II |
| Answer Formats | responseFormats | STAAR's own non-multiple-choice answer types (multiselect, drag and drop, drop-down, match grid) | Algebra I, II |
| Radical Workshop | radicalWorkshop | Simplifies radicals and rational exponents | Algebra I, II |
| Solution Review | solutionReview2 | A read-only review of a finished response | Shared |
| Inverse & Composition Lab | inverseComposition | Finds inverses and compositions of two functions | Algebra II |
| Function Operations Workbench | functionOperations | Adds, subtracts, multiplies, divides and composes functions | Algebra II |
| Parabola Geometry Lab | parabolaGeometry | Works with a parabola's geometry on a plane | Algebra II |
| Polynomial Workshop | polynomialWorkshop | Area models, long division and synthetic division | Algebra II |
| Sign & Solution Analyzer | signSolutionAnalyzer | Builds a sign chart and tests candidate solutions | Algebra II |
| Complex Plane Lab | complexPlane | Plots complex numbers and their arrows | Algebra II |
| Exponential ↔ Log Bridge | exponentialLog | Moves between exponential and log forms on a plane | Algebra II |
| Matrix Lab | matrixLab | Matrix operations and matrix solving of systems | Algebra II |

### 1b. Other student tools outside the registry

These are not in the catalog. Most take no course list in their code; they appear wherever the question or assignment calls for them. Only the content the platform holds decides what a grade 6 to 8 student meets (see the short version).

| Name a student sees | Where it lives | What the student does | Who gets it today / switch |
|---|---|---|---|
| Calculator (keypad: basic, square root, scientific) | `src/components/CalculatorPanel.jsx`; rules in `src/platform/policies/calculatorPolicy.js` | Types and evaluates arithmetic | All courses. **Removed for grade 6 and 7 classes** by the no-calculator rule (switch below), except with an accommodation |
| Graphing calculator | `src/components/calculator/`, plan in `docs/plans/2026-12-05-desmos-like-calculator.md` | Types equations; they graph; reads a table, gray points, zoom | Same as the keypad. Which of its later phases are on main I did not check |
| Scratchpad (shown as Graph/Draw on the STAAR screen) | `src/ScratchpadOverlay.jsx` | Draws and writes on paper or graph paper; several pages | All courses |
| Number Line question | `src/NumberLine.jsx` | Picks one marked number on a line | All courses; not the same as the Number Line and Intervals tool |
| Step-by-step algebra workspace | `src/StepByStepAlgebra.jsx`, `src/MultiRelationAlgebra.jsx` | Solves equations and inequalities in steps | Algebra courses by its route (`algebraWorkspaceRoute.js`) |
| Answer boxes | `src/EquationGrader.jsx`, `FractionGrader.jsx`, `LiteralGrader.jsx`, `OrderedPairGrader.jsx`, `SystemGrader.jsx`, `TableGrader.jsx`, `MultiAnswerGrader.jsx` | Types an equation, fraction, ordered pair, system or table | All courses. These sit in the grading territory, which is not touched here |
| Graph question screens | `src/InteractiveGraphWorkspace.jsx`, `GraphLine.jsx`, `GraphStory.jsx`, `GraphScenarioMatch.jsx`, `GraphComparison.jsx`, `FunctionGraphBuilder.jsx`, `PointMeaningBuilder.jsx`, `ContextInterpretation.jsx`, `RelationshipModel.jsx` | Plots a line, sketches a story, matches graphs to scenarios, explains a point | Authored assignments. None is in the grade 6 to 8 question files |
| Interactive modeling lab | `src/components/labs/InteractiveModelingLabPlayer.jsx` | Moves sliders and records trials | Authored assignments |
| STAAR screen | `src/components/staar/` | A test screen with toolbar, calculator, notepad, references and Graph/Draw | Built for Algebra I; the only reference sheet is Algebra I's (`staarAlgebra1ReferenceSheet.js`) |
| Language tools tray | `src/components/student/supportTools/SupportToolsTray.jsx` | Translation and read-aloud help | Only a student entitled to it |
| Information card | `src/ReferenceInfoCard.jsx` | Reads the facts a question gives | All courses |
| My Math Path player | `src/components/student/PathSessionPlayer.jsx` | Answers one question at a time, with a calculator where the policy allows | Every course, grades 6 to 8 included. **This is what a grade 6 to 8 student works in** |

**Switch found on this path:** one. `COURSE_CALCULATOR_RULE = true` in `src/platform/policies/courseCalculatorSwitch.js`. On, a grade 6 or 7 class gets no calculator. The student's calculator accommodation is a second control, set per student.

### 1c. The 8 Live Challenge modes

Defined in `functions/shared/liveChallengeModes.mjs`; the screens are in `src/components/liveChallenge/`. **Courses:** the teacher screen lists only classes whose course is Algebra I or Algebra II (`LiveChallengeTeacher.jsx`), and the server maps every course that is not Algebra II to Algebra I (`challengeCourseId` in `functions/liveChallengeFunctions.js`). **Switch:** none found beyond that. A grade 6, 7 or 8 class cannot reach any mode today.

| Name a student sees | What the student does | Fit to grades 6 to 8 |
|---|---|---|
| Standard Challenge | Everyone answers the same securely graded question each round | Fits any grade the questions come from. Whether grade 6 to 8 questions can be put into its secure bank was not checked |
| Solver Race | Solves generated equations in the algebra workspace, fastest wins; five families, four difficulty bands | The linear-equation family at its easy bands matches 6.10A, 7.11A and 8.8C. The other families (literal, absolute value, inequality) are Algebra I and II |
| Graph Feature Rush | Finds intercepts, vertex, maximum and minimum on graphs of lines, parabolas, exponentials | Mostly past grades 6 to 8. A lines-only setting could touch 8.4C |
| Inequality Graphing Rush | Graphs inequalities on a number line | Matches 6.9B, 7.10B and the inequality parts of 8.8A |
| Systems of Equations Rush | Finds and graphs solutions of two-line systems | Matches 8.9 |
| Graph the Line: Classic | The class graphs one equation, then sees the line | Matches 8.4B, 8.5A, 8.5B, 8.5I; its forms (slope-intercept, standard, point-slope) go past grade 8 |
| Graph the Line: Sprint | A set of graphs in a row: most right, fewest misses, fastest | Same |
| Graph the Line: Rush | As many graphs as possible before the clock ends | Same |

The rushes draw no calculator, and Live Challenge carries no calculator signal to the server (`docs/plans/switch-ledger/notes/challenge-solver-faults-nocalc.md`). A test (`courseCalculatorRule.test.mjs`) fails by name on the day rooms start carrying a real course, as a reminder to add the rule's Live Challenge tests then.

## 2. Coverage against the student expectations

### How to read the tables

- **Questions** is the number of Path questions in the repository's course file for that standard.
- **Covered well:** a typed or choice answer shows the skill, and the grade 6 and 7 questions need no calculator.
- **In part:** there are questions, but the standard asks for something the answer boxes cannot take. The last column says what.
- **Not covered:** no question exists.
- The bracket letter names the gap in section 4: [A] draw or read on a coordinate plane; [B] build a table or equation from a situation; [C] place on a number line; [D] sort or classify with a diagram; [E] models and manipulatives; [F] build a data display, list or tree; [G] simulate; [H] explain or write in words; [I] no questions; [J] shapes and triangles.
- Every verdict is my reading of the standard's verb against the answer types. None comes from a student's use.
- Readiness and supporting labels are not in the repository. The tables have no readiness column; for each standard, "readiness or supporting" is **to be checked**.

### Process standards (x.1A to x.1G, the same wording in grades 6, 7 and 8 in the repository text)

The repository holds each as a "process" standard (6.1A to 6.1G, 7.1A to 7.1G, 8.1A to 8.1G). They are served by how a student works, not by one tool. There is no tool for any grade 6 to 8 student, so only the question types serve them.

| Process standard (repository text, cut short) | Served today by | Verdict |
|---|---|---|
| A: apply mathematics to problems in everyday life, society and the workplace | The context questions (36 to 42 per grade are tagged "context") | In part: the answer is typed, but the setting is real |
| B: use a problem-solving model (analyze, plan, solve, justify, evaluate) | Nothing structured. Path hints exist; no plan-and-check step | Not covered |
| C: select tools, including real objects, manipulatives, paper and pencil, and technology, and techniques | The scratchpad. A grade 6 or 7 student has no technology to choose, by rule. No manipulatives | In part |
| D: communicate with multiple representations | Questions that show a table, graph or diagram. The student answers in one form | In part |
| E: create and use representations to organize and record ideas | The scratchpad only. No tool builds one | In part |
| F: analyze mathematical relationships | Choice and typed questions | In part |
| G: display, explain and justify with precise language | No question takes a written explanation | Not covered |

Which process standards a tool would serve if it were opened to grades 6 to 8: Graphing and Linear Table Workbench serve D and E (and F); Step by Step serves B (a visible method) and G (shows the student's steps); Open Sort Board serves D and F; Number Line and Intervals serves D. Nothing in the catalog serves C beyond the scratchpad, or G beyond showing steps.

### Grade 6

Covered well: 29. In part: 16. Not covered: 7. (Content standards only: 52.)

| Code | What it asks (repository text, cut short) | Questions | Verdict | What is missing |
|---|---|---|---|---|
| 6.2A | classify whole numbers, integers, and rational numbers using a visual representation such as a Venn… | 5 | In part | No Venn or sorting tool; questions are choice only [D] |
| 6.2B | identify a number, its opposite, and its absolute value. | 6 | Covered well | — |
| 6.2C | locate, compare, and order integers and rational numbers using a number line. | 5 | In part | Student cannot place a point on a line [C] |
| 6.2D | order a set of rational numbers arising from mathematical and real-world contexts. | 5 | Covered well | — |
| 6.2E | extend representations for division to include fraction notation such as a/b represents the same… | 5 | Covered well | — |
| 6.3A | recognize that dividing by a rational number and multiplying by its reciprocal result in equivalent… | 6 | Covered well | Computation by hand; no calculator (fits the rule) |
| 6.3B | determine, with and without computation, whether a quantity is increased or decreased when multiplied… | 5 | Covered well | Computation by hand; no calculator (fits the rule) |
| 6.3C | represent integer operations with concrete models and connect the actions with the models to… | 5 | In part | No integer chips or counters [E] |
| 6.3D | add, subtract, multiply, and divide integers fluently. | 6 | Covered well | Computation by hand; no calculator (fits the rule) |
| 6.3E | multiply and divide positive rational numbers fluently. | 5 | Covered well | Computation by hand; no calculator (fits the rule) |
| 6.4A | compare two rules verbally, numerically, graphically, and symbolically in the form of y = ax or y = x… | 5 | In part | Comparing rules graphically needs a graph to build or read [A] |
| 6.4B | apply qualitative and quantitative reasoning to solve prediction and comparison of real-world… | 5 | Covered well | — |
| 6.4C | give examples of ratios as multiplicative comparisons of two quantities describing the same attribute. | 6 | Covered well | — |
| 6.4D | give examples of rates as the comparison by division of two quantities having different attributes,… | 5 | Covered well | — |
| 6.4E | represent ratios and percents with concrete models, fractions, and decimals. | 5 | In part | No strip diagram, 10 by 10 grid or percent model to build [E] |
| 6.4F | represent benchmark fractions and percents such as 1%, 10%, 25%, 33 1/3%, and multiples of these… | 5 | In part | No strip diagram, 10 by 10 grid or percent model to build [E] |
| 6.4G | generate equivalent forms of fractions, decimals, and percents using real-world problems, including… | 5 | Covered well | — |
| 6.4H | convert units within a measurement system, including the use of proportions and unit rates. | 5 | Covered well | — |
| 6.5A | represent mathematical and real-world problems involving ratios and rates using scale factors,… | 5 | In part | Student cannot build a table or graph from a situation [B] |
| 6.5B | solve real-world problems to find the whole given a part and the percent, to find the part given the… | 6 | Covered well | — |
| 6.5C | use equivalent fractions, decimals, and percents to show equal parts of the same whole. | 5 | Covered well | — |
| 6.6A | identify independent and dependent quantities from tables and graphs. | 6 | Covered well | — |
| 6.6B | write an equation that represents the relationship between independent and dependent quantities from… | 5 | Covered well | — |
| 6.6C | represent a given situation using verbal descriptions, tables, graphs, and equations in the form y =… | 5 | In part | Student cannot build a table or graph from a situation [B] |
| 6.7A | generate equivalent numerical expressions using order of operations, including whole number exponents… | 6 | Covered well | — |
| 6.7B | distinguish between expressions and equations verbally, numerically, and algebraically. | 5 | Covered well | — |
| 6.7C | determine if two expressions are equivalent using concrete models, pictorial models, and algebraic… | 6 | In part | No algebra tiles or area models for showing equivalence [E] |
| 6.7D | generate equivalent expressions using the properties of operations: inverse, identity, commutative,… | 5 | Covered well | — |
| 6.8A | extend previous knowledge of triangles and their properties to include the sum of angles of a… | 5 | In part | No tool to build or test triangles [J] |
| 6.8B | model area formulas for parallelograms, trapezoids, and triangles by decomposing and rearranging… | 5 | In part | No tool to cut and rearrange shapes [E] |
| 6.8C | write equations that represent problems related to the area of rectangles, parallelograms,… | 5 | Covered well | — |
| 6.8D | determine solutions for problems involving the area of rectangles, parallelograms, trapezoids, and… | 6 | Covered well | — |
| 6.9A | write one-variable, one-step equations and inequalities to represent constraints or conditions within… | 6 | Covered well | — |
| 6.9B | represent solutions for one-variable, one-step equations and inequalities on number lines. | 5 | In part | Student cannot draw a solution on a number line [C] |
| 6.9C | write corresponding real-world problems given one-variable, one-step equations or inequalities. | 5 | In part | Writing a problem needs free text [H] |
| 6.10A | model and solve one-variable, one-step equations and inequalities that represent problems, including… | 5 | Covered well | — |
| 6.10B | determine if the given value(s) make(s) one-variable, one-step equations or inequalities true. | 6 | Covered well | — |
| 6.11 | graph points in all four quadrants using ordered pairs of rational numbers. | 5 | In part | Student cannot plot points; the graph tool is not offered to grade 6 [A] |
| 6.12A | represent numeric data graphically, including dot plots, stem-and-leaf plots, histograms, and box plots. | 5 | In part | No place to build dot plots, histograms, box plots or percent bar graphs [F] |
| 6.12B | use the graphical representation of numeric data to describe the center, spread, and shape of the… | 5 | Covered well | — |
| 6.12C | summarize numeric data with numerical summaries, including the mean and median (measures of center)… | 6 | Covered well | — |
| 6.12D | summarize categorical data with numerical and graphical summaries, including the mode, the percent of… | 5 | In part | No place to build dot plots, histograms, box plots or percent bar graphs [F] |
| 6.13A | interpret numeric data summarized in dot plots, stem-and-leaf plots, histograms, and box plots. | 5 | Covered well | — |
| 6.13B | distinguish between situations that yield data with and without variability. | 5 | Covered well | — |
| 6.14A | compare the features and costs of a checking account and a debit card offered by different local… | 0 | Not covered | No questions in the bank for it [I] |
| 6.14B | distinguish between debit cards and credit cards. | 0 | Not covered | No questions in the bank for it [I] |
| 6.14C | balance a check register that includes deposits, withdrawals, and transfers. | 5 | Covered well | — |
| 6.14D | explain why it is important to establish a positive credit history. | 0 | Not covered | No questions in the bank for it [I] |
| 6.14E | describe the information in a credit report and how long it is retained. | 0 | Not covered | No questions in the bank for it [I] |
| 6.14F | describe the value of credit reports to borrowers and to lenders. | 0 | Not covered | No questions in the bank for it [I] |
| 6.14G | explain various methods to pay for college, including through savings, grants, scholarships, student… | 0 | Not covered | No questions in the bank for it [I] |
| 6.14H | compare the annual salary of several occupations requiring various levels of post-secondary education… | 0 | Not covered | No questions in the bank for it [I] |

### Grade 7

Covered well: 29. In part: 11. Not covered: 3. (Content standards only: 43.)

| Code | What it asks (repository text, cut short) | Questions | Verdict | What is missing |
|---|---|---|---|---|
| 7.2 | extend previous knowledge of sets and subsets using a visual representation to describe relationships… | 5 | In part | No Venn or sorting tool [D] |
| 7.3A | add, subtract, multiply, and divide rational numbers fluently. | 6 | Covered well | — |
| 7.3B | apply and extend previous understandings of operations to solve problems using addition, subtraction,… | 5 | Covered well | — |
| 7.4A | represent constant rates of change in mathematical and real-world problems given pictorial, tabular,… | 6 | In part | Student cannot build a table, graph or y = mx + b from a situation [B] |
| 7.4B | calculate unit rates from rates in mathematical and real-world problems. | 5 | Covered well | — |
| 7.4C | determine the constant of proportionality (k = y/x) within mathematical and real-world problems. | 6 | Covered well | — |
| 7.4D | solve problems involving ratios, rates, and percents, including multi-step problems involving percent… | 6 | Covered well | — |
| 7.4E | convert between measurement systems, including the use of proportions and the use of unit rates. | 5 | Covered well | — |
| 7.5A | generalize the critical attributes of similarity, including ratios within and between similar shapes. | 6 | In part | No shape tool for similar figures [J] |
| 7.5B | describe π as the ratio of the circumference of a circle to its diameter. | 5 | Covered well | — |
| 7.5C | solve mathematical and real-world problems involving similar shape and scale drawings. | 5 | Covered well | — |
| 7.6A | represent sample spaces for simple and compound events using lists and tree diagrams. | 5 | In part | Student cannot build a list or tree diagram (3 questions show one) [F] |
| 7.6B | select and use different simulations to represent simple and compound events with and without technology. | 5 | In part | No simulator (spinner, dice, random draw) [G] |
| 7.6C | make predictions and determine solutions using experimental data for simple and compound events. | 5 | Covered well | — |
| 7.6D | make predictions and determine solutions using theoretical probability for simple and compound events. | 5 | Covered well | — |
| 7.6E | find the probabilities of a simple event and its complement and describe the relationship between the… | 6 | Covered well | — |
| 7.6F | use data from a random sample to make inferences about a population. | 5 | Covered well | — |
| 7.6G | solve problems using data represented in bar graphs, dot plots, and circle graphs, including… | 5 | Covered well | — |
| 7.6H | solve problems using qualitative and quantitative predictions and comparisons from simple experiments. | 5 | Covered well | — |
| 7.6I | determine experimental and theoretical probabilities related to simple and compound events using data… | 5 | Covered well | — |
| 7.7 | represent linear relationships using verbal descriptions, tables, graphs, and equations that simplify… | 6 | In part | Student cannot build a table, graph or y = mx + b from a situation [B] |
| 7.8A | model the relationship between the volume of a rectangular prism and a rectangular pyramid having… | 5 | In part | No 3-D solids or circle model [E] |
| 7.8B | explain verbally and symbolically the relationship between the volume of a triangular prism and a… | 5 | In part | No 3-D solids or circle model [E] |
| 7.8C | use models to determine the approximate formulas for the circumference and area of a circle and… | 5 | In part | No 3-D solids or circle model [E] |
| 7.9A | solve problems involving the volume of rectangular prisms, triangular prisms, rectangular pyramids,… | 5 | Covered well | — |
| 7.9B | determine the circumference and area of circles. | 6 | Covered well | — |
| 7.9C | determine the area of composite figures containing combinations of rectangles, squares,… | 5 | Covered well | — |
| 7.9D | solve problems involving the lateral and total surface area of a rectangular prism, rectangular… | 5 | Covered well | — |
| 7.10A | write one-variable, two-step equations and inequalities to represent constraints or conditions within… | 6 | Covered well | — |
| 7.10B | represent solutions for one-variable, two-step equations and inequalities on number lines. | 5 | In part | Student cannot draw a solution on a number line [C] |
| 7.10C | write a corresponding real-world problem given a one-variable, two-step equation or inequality. | 5 | In part | Writing a problem needs free text [H] |
| 7.11A | model and solve one-variable, two-step equations and inequalities. | 5 | Covered well | — |
| 7.11B | determine if the given value(s) make(s) one-variable, two-step equations and inequalities true. | 6 | Covered well | — |
| 7.11C | write and solve equations using geometry concepts, including the sum of the angles in a triangle, and… | 6 | Covered well | — |
| 7.12A | compare two groups of numeric data using comparative dot plots or box plots by comparing their… | 5 | Covered well | — |
| 7.12B | use data from a random sample to make inferences about a population. | 5 | Covered well | — |
| 7.12C | compare two populations based on data in random samples from these populations, including informal… | 5 | Covered well | — |
| 7.13A | calculate the sales tax for a given purchase and calculate income tax for earned wages. | 5 | Covered well | — |
| 7.13B | identify the components of a personal budget, including income; planned savings for college,… | 0 | Not covered | No questions in the bank for it [I] |
| 7.13C | create and organize a financial assets and liabilities record and construct a net worth statement. | 0 | Not covered | No questions in the bank for it [I] |
| 7.13D | use a family budget estimator to determine the minimum household budget and average hourly wage… | 0 | Not covered | No questions in the bank for it [I] |
| 7.13E | calculate and compare simple interest and compound interest earnings. | 6 | Covered well | — |
| 7.13F | analyze and compare monetary incentives, including sales, rebates, and coupons. | 5 | Covered well | — |

### Grade 8

Covered well: 25. In part: 18. Not covered: 2. (Content standards only: 45.)

| Code | What it asks (repository text, cut short) | Questions | Verdict | What is missing |
|---|---|---|---|---|
| 8.2A | extend previous knowledge of sets and subsets using a visual representation to describe relationships… | 5 | In part | No Venn or sorting tool [D] |
| 8.2B | approximate the value of an irrational number, including π and square roots of numbers less than 225,… | 6 | In part | Student cannot place an approximate value on a number line [C] |
| 8.2C | convert between standard decimal notation and scientific notation. | 6 | Covered well | — |
| 8.2D | order a set of real numbers arising from mathematical and real-world contexts. | 5 | Covered well | — |
| 8.3A | generalize that the ratio of corresponding sides of similar shapes are proportional, including a… | 5 | Covered well | — |
| 8.3B | compare and contrast the attributes of a shape and its dilation(s) on a coordinate plane. | 5 | In part | Shapes and transformations cannot be drawn or moved [A] |
| 8.3C | use an algebraic representation to explain the effect of a given positive rational scale factor… | 6 | In part | Shapes and transformations cannot be drawn or moved [A] |
| 8.4A | use similar right triangles to develop an understanding that slope, m, given as the rate comparing… | 6 | In part | Student cannot graph lines or find where they cross [A] |
| 8.4B | graph proportional relationships, interpreting the unit rate as the slope of the line that models the… | 5 | In part | Student cannot graph lines or find where they cross [A] |
| 8.4C | use data from a table or graph to determine the rate of change or slope and y-intercept in… | 6 | Covered well | — |
| 8.5A | represent linear proportional situations with tables, graphs, and equations in the form of y = kx. | 5 | In part | Student cannot build a table or graph from a situation [B] |
| 8.5B | represent linear non-proportional situations with tables, graphs, and equations in the form of y = mx… | 6 | In part | Student cannot build a table or graph from a situation [B] |
| 8.5C | contrast bivariate sets of data that suggest a linear relationship with bivariate sets of data that… | 5 | Covered well | — |
| 8.5D | use a trend line that approximates the linear relationship between bivariate sets of data to make… | 5 | In part | Student cannot draw a trend line; tool for data is Algebra I/II only [A] |
| 8.5E | solve problems involving direct variation. | 5 | Covered well | — |
| 8.5F | distinguish between proportional and non-proportional situations using tables, graphs, and equations… | 6 | Covered well | — |
| 8.5G | identify functions using sets of ordered pairs, tables, mappings, and graphs. | 5 | Covered well | — |
| 8.5H | identify examples of proportional and non-proportional functions that arise from mathematical and… | 5 | Covered well | — |
| 8.5I | write an equation in the form y = mx + b to model a linear relationship between two quantities using… | 6 | Covered well | — |
| 8.6A | describe the volume formula V = Bh of a cylinder in terms of its base area and its height. | 5 | Covered well | — |
| 8.6B | model the relationship between the volume of a cylinder and a cone having both congruent bases and… | 5 | In part | No cylinder and cone or Pythagorean model [E] |
| 8.6C | use models and diagrams to explain the Pythagorean theorem. | 5 | In part | No cylinder and cone or Pythagorean model [E] |
| 8.7A | solve problems involving the volume of cylinders, cones, and spheres. | 5 | Covered well | — |
| 8.7B | use previous knowledge of surface area to make connections to the formulas for lateral and total… | 5 | Covered well | — |
| 8.7C | use the Pythagorean Theorem and its converse to solve problems. | 6 | Covered well | — |
| 8.7D | determine the distance between two points on a coordinate plane using the Pythagorean Theorem. | 6 | Covered well | — |
| 8.8A | write one-variable equations or inequalities with variables on both sides that represent problems… | 5 | Covered well | — |
| 8.8B | write a corresponding real-world problem when given a one-variable equation or inequality with… | 5 | In part | Writing a problem or an informal argument needs free text [H] |
| 8.8C | model and solve one-variable equations with variables on both sides of the equal sign that represent… | 6 | Covered well | — |
| 8.8D | use informal arguments to establish facts about the angle sum and exterior angle of triangles, the… | 5 | In part | Writing a problem or an informal argument needs free text [H] |
| 8.9 | identify and verify the values of x and y that simultaneously satisfy two linear equations in the… | 6 | In part | Student cannot graph lines or find where they cross [A] |
| 8.10A | generalize the properties of orientation and congruence of rotations, reflections, translations, and… | 5 | In part | Shapes and transformations cannot be drawn or moved [A] |
| 8.10B | differentiate between transformations that preserve congruence and those that do not. | 5 | Covered well | — |
| 8.10C | explain the effect of translations, reflections over the x- or y-axis, and rotations limited to 90°,… | 5 | In part | Shapes and transformations cannot be drawn or moved [A] |
| 8.10D | model the effect on linear and area measurements of dilated two-dimensional shapes. | 5 | Covered well | — |
| 8.11A | construct a scatterplot and describe the observed data to address questions of association such as… | 5 | In part | Student cannot construct a scatterplot [F] |
| 8.11B | determine the mean absolute deviation and use this quantity as a measure of the average distance data… | 5 | Covered well | — |
| 8.11C | simulate generating random samples of the same size from a population with known characteristics to… | 5 | In part | No simulator for random samples [G] |
| 8.12A | solve real-world problems comparing how interest rate and loan length affect the cost of credit. | 5 | Covered well | — |
| 8.12B | calculate the total cost of repaying a loan, including credit cards and easy access loans, under… | 5 | Covered well | — |
| 8.12C | explain how small amounts of money invested regularly, including money saved for college and… | 5 | Covered well | — |
| 8.12D | calculate and compare simple interest and compound interest earnings. | 5 | Covered well | — |
| 8.12E | identify and explain the advantages and disadvantages of different payment methods. | 0 | Not covered | No questions in the bank for it [I] |
| 8.12F | analyze situations to determine if they represent financially responsible decisions and identify the… | 0 | Not covered | No questions in the bank for it [I] |
| 8.12G | estimate the cost of a two-year and four-year college education, including family contribution, and… | 5 | Covered well | — |

## 3. State-test conditions that bear on tools

**The owner's words:** "6 and 7 STAAR are no calculator" unless a student has an accommodation.

**What the platform already does with that** (built, on `main`, switched on: `functions/shared/courseCalculatorRule.mjs`, `docs/plans/switch-ledger/notes/challenge-solver-faults-nocalc.md`):

- It is keyed to the class's course, not the student's age. A grade 8 student in an Algebra I class follows Algebra I.
- A grade 6 or 7 class gets no calculator on assignments, My Math Path, practice, course tests and the STAAR screen. No teacher, assignment or question setting turns one on. This reaches practice too, not only test days.
- A student with a calculator accommodation keeps the calculator. On the fluency standards (6.3D, 6.3E, 7.3A) or an item marked computation, the student also needs the computation override. 8.2C is noted in the code as the owner's to add.
- The rule only takes a calculator away. It never gives one.
- It does not touch grade 8, Algebra I and II, a student with no class, teacher previews, or the server. Live Challenge is out of reach of grade 6 and 7 classes today, so nothing is built there.

**What it means for each tool, if that tool were offered to grade 6 or 7:**

| Tool | Under the no-calculator rule |
|---|---|
| Calculator keypad, graphing calculator | Removed by the rule |
| Graphing tool (graphing2) | A student places the points and draws the line. It does not compute anything for the student. It is flagged as not a calculator in the capability list. Likely fine; the owner decides, because it is a "graphing" tool |
| Linear Table Workbench, Number Line and Intervals, Open Sort Board, Mapping Diagram, Representation Match, Expression Meaning | Flagged as not calculators. Likely fine |
| Step by Step Algebra | The student does each step. It does not do arithmetic for them. Likely fine; to be checked that it does not show a computed answer |
| Regression Calculator, Data Modeling Lab (its regression run), Matrix Lab, Systems Workspace (its solve) | These compute for the student. The rule guards the calculator, not these tools. They are not for grades 6 and 7 as built. Not proposed for those grades |
| A new tool | Would have to be checked against this same question before it opens to grade 6 or 7 |

**Grade 8.** The repository does not remove the calculator from grade 8. From memory, TEA allows a calculator (including a graphing calculator) on the grade 8 mathematics test and gives a reference chart on grades 6 to 8; **to be checked against TEA's text**. The repository holds a reference sheet for Algebra I only, none for grades 6 to 8. Standard 8.12B says the student calculates loan costs "using an online calculator", so that standard needs a calculator in practice.

**To be checked, none verifiable from the repository or from this network:**

- Whether the grade 6 and 7 tests are no-calculator by TEA policy, and what accommodation rules apply. I used the owner's statement only.
- What tools TEA's online test gives each grade (ruler, protractor, notepad, reference chart).
- Whether a simulation tool for 7.6B (which says "with and without technology") counts as technology under the rule.

## 4. The gaps, ranked, with options

**How I ranked.** Readiness is unknown (the repository does not hold it), so I ranked by: how many standards the gap touches, how many grades it spans, and how cheap the fix is. If the owner or TEA's text shows a different set of readiness standards, the order can move. "Cost" is in plain words: **small** (a switch or a course list, plus testing), **medium** (extend an existing tool with new modes), **large** (a new tool built from nothing). Every option also needs the design page, the two leads' check and the owner's yes before it is built.

### 1. Draw and read on a coordinate plane [A]: 10 standards, grades 6, 8

Standards: 6.4A, 6.11, 8.3B, 8.3C, 8.4A, 8.4B, 8.5D, 8.9, 8.10A, 8.10C. Process: D, E.

| Option | Cost | Notes |
|---|---|---|
| Reuse Graphing (graphing2) for grades 6 to 8 | Small to medium: add the grade courses, point-plotting for four quadrants (6.11), proportional lines (8.4B). The no-calculator question is answered above | It plots points and lines today |
| Extend it with a shapes mode: place a polygon, translate, reflect, rotate, dilate | Medium | Needed for 8.3B, 8.3C, 8.10A, 8.10C. The Transformations Lab moves function graphs, not shapes (from its name and header; to be checked) |
| New plane tool for grades 6 to 8 | Large | Not recommended: two tools that plot would drift |

**Recommend:** reuse Graphing for 6.11, 8.4B, 8.9, then extend it with a shapes mode. This is the biggest cluster and the cheapest first step. Live Challenge's Graph the Line modes and Systems Rush could then follow (see the Live Challenge part at the end of this section).

### 2. Models and manipulatives [E]: 10 standards, all three grades

Standards: 6.3C, 6.4E, 6.4F, 6.7C, 6.8B, 7.8A, 7.8B, 7.8C, 8.6B, 8.6C. Process: C, D, E.

| Option | Cost | Notes |
|---|---|---|
| Reuse Open Sort Board or Representation Bridge | Does not fit: they sort and convert, they do not model | Not enough on its own |
| One new "Models" tool in stages: integer chips (6.3C), strip diagrams and 10 by 10 grids (6.4E, 6.4F), algebra tiles (6.7C) | Large, but staged: each stage is its own piece | The same drawing code serves all of them |
| Shape and solid models (6.8B, 7.8, 8.6) | Large | Last; they need 3-D drawing |

**Recommend:** start with integer chips and strip diagrams, grade 6 first. They are the most hands-on part of the grade 6 standards, and they fit the no-calculator rule exactly.

### 3. Build a table or equation from a situation [B]: 6 standards

Standards: 6.5A, 6.6C, 7.4A, 7.7, 8.5A, 8.5B. Process: D, E.

| Option | Cost | Notes |
|---|---|---|
| Reuse Linear Table Workbench with Graphing | Small to medium: grade courses, plus a mode where the student fills a table and writes y = kx or y = mx + b from words | Today it reads a table the question gives |
| New tool | Large | Not recommended |

**Recommend:** extend Linear Table Workbench. This and gap 1 together cover the whole "four representations" thread of grades 6 to 8.

### 4. Build data displays [F]: 4 standards, and the largest hole in statistics

Standards: 6.12A, 6.12D, 7.6A, 8.11A (dot plots, histograms, box plots, stem-and-leaf plots, percent bar graphs, lists and tree diagrams, scatterplots). Process: D, E.

| Option | Cost | Notes |
|---|---|---|
| Extend Data Modeling Lab for the scatterplot only (8.11A) | Medium | It already holds data points; it is an Algebra I and II tool with a regression run, which grades 6 and 7 should not get |
| New "Data Displays" tool: dot plot, histogram, box plot, stem-and-leaf, percent bar, tree diagram, scatterplot | Large | Grade 6 has 4 data standards in strand 12 alone. No tool in the catalog builds any of these |

**Recommend:** a new Data Displays tool, with scatterplot first for grade 8. Nothing existing fits grades 6 and 7.

### 5. Place on a number line [C]: 4 standards

Standards: 6.2C, 6.9B, 7.10B, 8.2B.

| Option | Cost | Notes |
|---|---|---|
| Reuse Number Line and Intervals | Small: grade courses, a point mode (not only intervals) | It builds intervals today. The Inequality Graphing Rush already draws solutions on a number line (`InequalityNumberLine.jsx`) |
| Reuse the Number Line question (`NumberLine.jsx`) | Small | It lets the student pick a marked number; it does not place a free one |

**Recommend:** reuse Number Line and Intervals with a point mode.

### 6. Sort and classify with a diagram [D]: 3 standards

Standards: 6.2A, 7.2, 8.2A. **Recommend:** reuse Open Sort Board with a Venn or nested-sets layout. Small to medium.

### 7. No questions at all [I]: 12 standards

Standards: 6.14A, 6.14B, 6.14D to 6.14H, 7.13B, 7.13C, 7.13D, 8.12E, 8.12F. All are financial literacy. These are a content gap, not a tool gap. They are mostly "explain" and "describe" standards, so the questions probably need choice or short typed answers. **Recommend:** write questions, and ask the owner whether they matter for the state test (to be checked: from memory, the grade 6 to 8 tests may not assess these; to be checked against TEA's blueprint).

### 8. Explain or write in words [H]: 4 standards, and process standard G in all three grades

Standards: 6.9C, 7.10C, 8.8B, 8.8D, plus 6.1G, 7.1G, 8.1G. No question in the bank takes a written explanation. **Options:** a short typed explanation scored by a teacher (small to build, adds teacher work); a "choose the best explanation" question (small, weaker); a typed explanation scored by the platform (large, and grading code is not ours to change). **Recommend:** the teacher-scored short response first, after the owner says who scores. It needs both leads, because it touches grading.

### 9. Simulate [G]: 2 standards

Standards: 7.6B, 8.11C. **Recommend:** a small spinner, dice and random-draw tool, grade 7 first. Large to build, low priority: two standards. Check against the no-calculator rule first (7.6B says "with and without technology").

### 10. Shapes and triangles [J]: 2 standards

Standards: 6.8A, 7.5A. **Recommend:** let the shapes mode of gap 1 serve them if it can, before any new tool.

### Live Challenge for grades 6 to 8

Today none. The best fits among the existing modes, if the owner wants Live Challenge for these grades: **Solver Race** (easy linear bands: 6.10A, 7.11A, 8.8C), **Inequality Graphing Rush** (6.9B, 7.10B), **Graph the Line** (8.4B, 8.5), **Systems Rush** (8.9). The work needed: let the teacher screen list grade 6 to 8 classes, carry the real course to the server (today every course not Algebra II becomes Algebra I), add grade-fit presets, and write the rule's Live Challenge tests that the existing test is waiting for. **Cost: medium.** **Recommend:** Solver Race and Inequality Rush first, as they use only easy settings, after gaps 1 and 5 are chosen. Order it behind the tools, because a game with no practice tool in the same grade has little to practise from.

## 5. Questions for the owner

1. Which standards does TEA mark as readiness for grades 6, 7 and 8? The repository does not hold it. If you have the blueprint or can give me the list, the ranking above can be redone by it.
2. Should a "graphing" tool (plots what the student places, computes nothing) be allowed for grades 6 and 7 under "no calculator"? I think yes. It is your call.
3. Should tools that compute for the student (regression, matrix, system solving) stay closed to grades 6 and 7?
4. Grade 8: is a calculator allowed in practice for every grade 8 class, and should the platform offer the graphing calculator there? 8.2C is marked in the code as yours to add to the computation list.
5. Which gap first: draw and read on a plane (gap 1), or models (gap 2)? My recommendation is gap 1, since it reuses a tool that exists.
6. Should Live Challenge open to grades 6 to 8, and in which modes?
7. Financial literacy standards (12 with no questions): write them now, later or never?
8. Written explanations (process G and four standards): who scores them, a teacher or the platform?
9. Are grade 6 to 8 classes live today, with teachers, or only built? If they are not yet used, a tool change costs less, because nobody is mid-year.

## 6. What I did not check

- **TEA's own text.** I used the repository's TEKS text only. I did not compare it against TEA's site, and did not try to reach it. Every readiness, supporting and test-policy statement is "to be checked".
- **STAAR policy.** Calculator rules for grade 8, the reference chart, the online tools by grade, and accommodation rules are from memory or the owner's words only. All are "to be checked against TEA".
- **Every question.** I counted questions and read their answer types. I did not read each question or judge each one's difficulty or quality.
- **Running anything.** I opened no tool or mode in a browser, ran no tests of tools, and ran no whole test suite. The tool descriptions come from names and file comments.
- **What is live.** I read `main`. I did not check what the live site serves or which of the graphing calculator's later phases are merged.
- **Course gating of tools.** Whether the catalog's course list blocks a teacher from using a tool in a grade 6 to 8 assignment, or only advises, I did not trace.
- **The Standard Challenge's secure bank.** Whether it can hold grade 6 to 8 questions and where they come from.
- **Authored assignments.** I found none for grades 6 to 8 under `teacher-import-jsons/` (all are Algebra I or II or a seasonal packet), but did not search teachers' own saved assignments, which are in the database, not the repository.
- **Mobile, Chromebook and accommodation behaviour** of any tool for these grades.
- **First-load cost** of any option. None is built, so none is measured.
- **The older grade 6 to 8 files** (`drafts/grade6.json` and the like, and `seed/pathQuestionBank/legacy/`). I did not read them.
