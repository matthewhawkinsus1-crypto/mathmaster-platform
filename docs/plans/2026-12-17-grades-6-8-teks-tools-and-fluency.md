# Grades 6 to 8 against the TEKS: tools, the no-calculator rule, and fluency modes

**Design only. No code, no rules, no deploy.** Written 2026-12-17 on `claude/lane-learning-designs`. Every name in the pictures is made up.

**Revised again 2026-12-17 after the third audit's read** (row at `da77068e` on `claude/lane-audit-three`): the fluency standards are marked by a named list, read by all three calculator readers (2.3, item 2: where audit two and audit three differ, both read correct but different code); the rule is keyed to the class the work is given for and reads `source` (item 3); the course rule wins over exam presets (item 4); how each server path knows course and accommodations (2.3); the changed rush functions named, and where the private plan is kept (6); personal-best sprint scoring (5.3); D10 withdrawn, D14 to D16 added.

**Revised 2026-12-17 after audit two's second read** (row at `02a8afa5` on `claude/lane-audit-two`, TAKE WITH CHANGES): every server path that receives a calculator signal is named, and where none exists the rule is said to be browser-only (2.3); the exam resolver and course tests are named; the rule moves to its own module and folds out while off (2.2, 7); the fluency items are re-tagged so the computation guard fires (2.3); the integrity note has a home (2.3); `createLiveChallenge`'s own course refusal and the mode tables a new rush touches are named (5.1, 6); the off switches have a server side (8); six decisions added and the wording check moved to a task (9).

The owner's ask, in three parts:

1. A standard-by-standard table for grades 6 to 8: which tools exist, which are missing, and what rich tools would build the skill.
2. **A rule, not a question:** grades 6 and 7 are no-calculator on STAAR, so no calculator for those students unless accommodated. Design how that is enforced.
3. Live Challenge and Rush for grades 6 to 8: which standards benefit most from fluency drill, and modes with **no multiple choice** (plotting points, graphing, clicking parts of a graph, number lines).

**On the wording of the standards:** this lane cannot browse the web. The table's descriptions are the repository's own copy, `functions/shared/texasMiddleSchoolStandards.mjs`, whose header says it is from 19 TAC §§111.26 to 111.28, TEA Chapter 111, Subchapter B, July 2025 update. They are shortened here. **The owner should check two things against TEA's current text:** that copy itself, and which standards are STAAR readiness and supporting standards, which the repository deliberately does not record and this page does not guess.

## What you are deciding (one page)

1. **The calculator rule is enforced by course.** A class whose course is Grade 6 or Grade 7 gets no calculator on anything: assignments, My Math Path, Live Challenge, practice tests. No teacher setting can widen it. The only way past it is a calculator accommodation on the student's support profile. **Today the opposite happens:** every grade 6 to 8 bank item says `inherit`, so those students get the platform's default basic calculator (section 2.1).
2. **Twenty rich tools (T1 to T20)** would build the grade 6 to 8 skills. Five already exist in Algebra form and need only grade settings. The first three to build are proposed in section 5.
3. **Live Challenge opens to grades 6 to 8,** which today it cannot (every class is treated as Algebra I or II). **Two new kinds of rush, both with no multiple choice:** Placement Rush (number lines, plotting points, clicking the part of a graph or display) and Fluency Sprint (typed answers, no calculator).
4. **Six new server functions**, all for the two new rushes (section 6). Existing ones change through shared modules: those that receive a calculator signal (for the note), and Live Challenge's mode and course paths (section 6 names each).
5. **Off switches:** each is one constant read by both the build and the server, off as shipped (section 8). Decision D1 asks whether the calculator rule should ship on.

## 1. What exists today (read in the code)

- **Grade is stored on the class, not the student:** a class's `course` is one of `grade6`, `grade7`, `grade8`, `algebra1`, `algebra2` (`functions/shared/classModel.mjs` lines 28 to 34), and a student's course comes from their class (`resolveStudentCourseContext`). A student with no class falls back to the older per-period course profile.
- **Grade 6 to 8 content is My Math Path banks only:** `seed/pathQuestionBank/grade6_pathQuestionBank_seed.json` (237 items), `grade7_…` (212) and `grade8_…` (227), from generators in `seed/pathQuestionBank/authoring/prerequisitesGrade67.mjs` and `prerequisitesGrade8a/b/c.mjs`. There are no grade 6 to 8 lessons, calendars or teacher-import sets. About five items per standard, mostly typed-number and choice answers.
- **Twelve content standards have no item at all:** 6.14A, B, D, E, F, G, H; 7.13B, C, D; 8.12E, F (personal finance that is not computation).
- **Interactive tools used by grade 6 to 8 items:** `intervalNumberLine` (6.9B, 7.10B), Step Algebra (7.11A, 8.8C), `functionInvestigation` (7.4A, 7.7, 8.4B, 8.4C, 8.5A, 8.5B, 8.5I), `relationMapping` (8.5G), `systemsWorkspace` (8.9), and ordered-pair boxes (6.6C, 6.11). The tool catalog (`src/tools/toolCatalog.js`) tags every tool Algebra I or II; none for grades 6 to 8. There is no number-line plotting tool for rationals, no data-display builder, no geometry, figure-transformation or probability tool.
- **The calculator** is decided by `resolveCalculatorPolicy` (`src/platform/policies/calculatorPolicy.js` line 246): the assessment context, then the item's setting, then the assignment's `toolPolicy.calculator`, then the platform default, basic (`defaultForQuestion`, line 133). A student accommodation (`calculator`, `calculator-basic`, `calculator-scientific`, `calculator-graphing`, and `calculator-override-computation` for computation items) is applied after that (lines 96 to 129). **There is no rule by course or grade.** The server never checks: the browser hides the button, and `calculatorUsed` is recorded as a signal only (`functions/shared/attemptPolicy.mjs`).
- **Live Challenge** (`functions/liveChallengeFunctions.js`): its modes (`functions/shared/liveChallengeModes.mjs`) are Standard (any bank item, so any response type), Solver Race, Graph Feature Rush, Inequality Rush (number line), Systems Rush, and Graph the Line. Judging is on the server. **Grades 6 to 8 cannot play:** `challengeCourseId` (line 150) turns any course that is not `algebra2` into `algebra1`, and the teacher's screen lists only Algebra I and II classes (`src/components/liveChallenge/LiveChallengeTeacher.jsx` lines 105 and 347). Live Challenge already refuses the *graphing* calculator (`LiveChallengeStudent.jsx` line 184) but still offers the keypad.

## 2. The no-calculator rule for grades 6 and 7

### 2.1 Today

A grade 6 or 7 student opening a bank item gets a basic calculator, because every one of the 676 grade 6 to 8 items says `calculatorPolicy: "inherit"` and the default is basic. That includes the fluency standards themselves (6.3D, 6.3E, 7.3A). In Live Challenge the keypad is offered too.

### 2.2 The rule

One pure function, `courseCalculatorRule(course)`, **in its own module** (proposed `functions/shared/courseCalculatorRule.mjs`, with a browser re-export under `src/platform/policies/`). Not inside `classModel.mjs`: that file is static from `src/App.jsx` and `TeacherWorkspace.jsx`, so anything added to it would sit on the first load. Only the two calculator resolvers import the new module (section 7):

| Course | Rule |
| --- | --- |
| Grade 6, Grade 7 | **No calculator.** Nothing widens it except a calculator accommodation |
| Grade 8, Algebra I | As today (STAAR allows a calculator) |
| Algebra II | As today |
| Unknown (no class, no course profile) | As today, and the teacher's class list flags the student as "no course" (decision D2) |

The rule is by **course, not age.** A grade 8 student in Algebra I follows Algebra I. A grade 8 student placed in a Grade 7 class follows Grade 7.

### 2.3 Where it is applied

**In the browser (what the student is offered):**

1. **Two resolvers gain the same step,** the course rule, placed **before** any grant of a calculator (an exam preset's included, item 4).
   - `resolveCalculatorPolicy` (`src/platform/policies/calculatorPolicy.js` line 246): assignments, My Math Path, the rich question runtime. Called from the question engine (`src/QuestionEngine.jsx` around line 1336), `PathSessionPlayer.jsx`, `RichQuestionRuntime.jsx` and `CalculatorPanel.jsx`.
   - **`resolveExamCalculatorPolicy`** (`src/platform/policies/examPolicyResolver.js` line 131): secure exams and **course tests**, called from `RichQuestionRuntime.jsx` line 769, `src/platform/assessment/secureExamTools.js` line 87 and the resolver itself at line 195. The first version of this page missed it; without it a grade 7 course test could still offer a calculator. STAAR mode (`StaarShell.jsx`) reads the same answer, so its "Choose a calculator" panel does not appear for grade 6 or 7.
   When the rule says none, the item's and the assignment's settings are ignored, and the result is none, unless the student has a calculator accommodation. Every caller must pass the student's course (`resolveStudentCourseContext`); a test holds that no caller omits it.
2. **The fluency standards are marked by a named list, not by the items.** The two audits read different code here, and both are right:
   - In `resolveCalculatorPolicy` (`calculatorPolicy.js` lines 291 to 337), an item that says `calculatorPolicy: "none"` sets `skillDeclaresNoCalculator`, and an accommodation then needs `calculator-override-computation`. So re-tagging the items `none` *would* work there.
   - But the support record (`supportProfileResolver.js` lines 105 to 117) and the exam resolver (`examPolicyResolver.js` line 195) decide "computation" from `assessedConstruct === 'computation'`, and every item holds its TEKS code in that field (`"7.3A"`). No item says `computation`. So a basic accommodation would still give a calculator on a fluency item in a course test, and the support record would not note the override.
   - **The design:** one named list in the rule's module, `COMPUTATION_FLUENCY_STANDARDS = ['6.3D', '6.3E', '7.3A']` (8.2C if D16 says so), and one function, `isComputationItem(item)`: true when `assessedConstruct` is `computation` or is in the list. All three readers call it: `resolveCalculatorPolicy` (treating such an item as `skillDeclaresNoCalculator`), `resolveExamCalculatorPolicy`'s caller at line 195, and `supportProfileResolver.js`. **No item is re-tagged and the bank is not re-seeded**, so this is not an owner step any more.
3. **Which course: the class the work is given for.** `resolveStudentCourseContext` (`functions/shared/classModel.mjs` line 151) reads only the student's own `classId`, and with no class and no profile it returns `algebra1` with `source: 'unassigned'` (or `'periodFallback'`), not "unknown". And a student may soon be in more than one class (`classIdsOfStudent`, `functions/shared/rosterMembership.mjs` line 22). So the rule is keyed to **the class the work is given for**: an assignment's class, a Live Challenge room's class (`createLiveChallenge` reads it at line 866), a test cycle's class. Only where the work has no class of its own (My Math Path) does it use the student's class from `resolveStudentCourseContext`; where that answer's `source` is `unassigned` or `periodFallback`, the rule does not apply (as today) and the teacher's list flags the student (D2).
4. **Exam presets: the course rule wins.** The rule is placed right after the assessment context, so as first written an exam preset that grants a calculator (an SAT practice test) would still give one to a grade 6 or 7 student. The design now puts the course rule **before** the preset's grant: for a grade 6 or 7 class every exam preset gives none, except through an accommodation. Decision D14 asks whether any preset should win instead.
5. **Live Challenge:** the room's class course is known at creation (`createLiveChallenge`, line 866); for a grade 6 or 7 room no student gets a calculator, unless accommodated.
6. **The teacher sees the rule, not a setting** (picture 1): the assignment's Pre-Flight (`src/components/teacher/LessonPreflightModal.jsx`, the calculator row at lines 1040 to 1043) shows "Calculator: none (grade 7 rule)" with the control disabled and the reason given, and warns when an assignment written for another course asks for a calculator.
7. **The student sees nothing taken away.** There is no button and no message. An accommodated student sees a plain "Calculator" button; only they and their teacher see why (picture 2).

**On the server (what is noticed afterwards).** Software cannot stop a phone on the desk; the server can notice a calculator opened where the rule says none, by an old app or a tampered page. Where each kind of work arrives, and whether it carries a calculator signal today:

| Work | Server function | Carries `calculatorUsed` today? | With the rule on |
| --- | --- | --- | --- |
| Assignments | `ingestStudentSubmissions` (`gradingFunctions.js` line 1054) and `applyWorkspaceDraftRecovery` (3506), through ingestion; **and separately** the bell path, `finalizeStudentResponseCheckpoints` (411), `sweepStudentResponseCheckpoints` (3023) and `expediteCheckpointsOnSectionClose` (508), which grade checkpoints through `functions/shared/responseCheckpointFinalizer.mjs`, not ingestion | Yes, on the attempt record (`functions/shared/attemptPolicy.mjs`) and in the checkpoint (`responseCheckpointSchema.mjs` around line 135) | A note, written in both places |
| My Math Path | `submitPathResponse` (`functions/mathPathFunctions.js` line 3003; stored at line 3152) | Yes | A note |
| Modeling labs | `submitModelingLab` (`mathPathFunctions.js` line 3447; line 3533) | Yes | A note |
| Practice tests and course tests | `saveSecureExamDraft`, `submitSecureExamResponse` (`functions/testCycleFunctions.js` lines 844 and 933; signal kept at line 817), `submitTestCycleCorrectionResponse` (2993) | Yes | A note |
| Live Challenge and every rush | `submitLiveChallengeResponse` (`liveChallengeFunctions.js` line 4011), `submitGraphFeatureRushAttempts` (4499), `submitLineGraphAttempts` (4812), and the new rushes | **No** (no calculator signal in that file) | **Browser-only.** The calculator is simply not shown |

**How the server knows the course and the accommodations at each point:**
- **Assignments** (ingestion, recovery, finalizers): the course of the assignment's class record; the accommodations from the student's support profile on `grades/{studentId}`, as ingestion already reads it for `supportUsage`.
- **My Math Path** (`submitPathResponse`): the student's class through `loadStudentClass` (`functions/mathPathFunctions.js` line 67) and `resolveStudentCourseContext`, reading its `source` (item 3); the accommodations from the authorized set `mathPath.reconcileSupports` already resolves at issue (around line 3136: "the student's profile. Server fact, resolved at issue").
- **Practice and course tests** (the secure callables): the test cycle's class; the accommodations the exam already confirms (`accommodationConfirmed`).
- **Live Challenge:** the room's class (line 866); no calculator signal reaches the server, so no note (the table above).

**Where the note lives:** the existing teacher-only incident collection `studentSupportEvents`, as a new kind, `calculatorRuleNote`, with the item, the work's source and the time. It is already a district's collection (`tests/platform/tenancy/tenancyInventory.mjs` line 185 at this lane's base (the spine), 182 on main), already in the student deletion lists (`functions/lib/admin.js` lines 16 and 111), already written by the server for integrity incidents (`gradingFunctions.js` line 2199), and its rules already refuse students. Written with `districtStampFor`, at most one per student per item per day, and it carries `authorizedTeacherEmails`, because the collection's read rule is `authorizedTeacher()`, so the teacher who may read it is set at its first write. It does not change the grade (decision D3).

**The collection already has readers, and each must treat the new kind on purpose** (the inventory line is 185 at this lane's base (the spine) and 182 on main): the teacher's support log (`src/App.jsx` → `TeacherHome.jsx`, lines 331 and 359) **shows** it as a teacher-only line; the attendance readers (`functions/shared/attendanceDay.mjs`, `functions/shared/teamsAttendance.mjs`) and the per-day read in `functions/gradingFunctions.js` (around line 1251) and in `functions/mathPathFunctions.js` (the reader the third audit cites near line 1719) **ignore** it; `functions/shared/integrityReviewHolds.mjs` **never** turns it into a hold; `functions/shared/integrityOverridePrivacy.mjs` is unaffected (it describes teacher-confirmed incidents). Each reader that is meant to ignore it gets a test with a `calculatorRuleNote` in its input. If any reader turns out to read every kind without a filter, the note moves to its own collection instead, with its own district entry, rules and deletion lists.

### 2.4 The accommodation

The accommodation comes from the student's support profile, whose revisions are immutable and carry who set them and the dates they apply (`grades/{studentId}/supportProfileRevisions`, `src/platform/supports/supportProfileResolver.js`). A 504 or IEP import sets it (`supportProfileImporter.js`). The class settings page lists the accommodated students so the teacher can see who has one.

![Class rule, laptop](assets/2026-12-17-grades-6-8/1-class-calculator-rule-laptop.png)

![Most students, and an accommodated student, laptop](assets/2026-12-17-grades-6-8/2-student-accommodated-laptop.png)

| Class rule (phone) | Accommodated student (phone) |
| --- | --- |
| ![Class rule, phone](assets/2026-12-17-grades-6-8/1-class-calculator-rule-phone.png) | ![Accommodated, phone](assets/2026-12-17-grades-6-8/2-student-accommodated-phone.png) |

## 3. Standard by standard

Read the columns this way. **In the bank today:** the number of My Math Path items and their answer types ("tool" means an interactive tool answers it). **Tool today:** an interactive tool an item already uses. **Rich tool:** what would build the skill, by its number in section 4 (T1 to T20), a rush (R1 to R5, section 5), or an existing tool. "(exists)" means the tool is already in use for that standard.

### Grade 6

| TEKS | What it asks (short) | In the bank today | Tool today | Rich tool that builds the skill |
| --- | --- | --- | --- | --- |
| 6.2A | classify whole numbers, integers, and rational numbers using a visual … | 5 items: choice | — | T2 Set sorter (openSortBoard with nested regions) |
| 6.2B | identify a number, its opposite, and its absolute value | 6 items: choice, number | — | T1 Rational number line (opposite, distance from 0) |
| 6.2C | locate, compare, and order integers and rational numbers using a numbe… | 5 items: choice, number | — | T1 Rational number line (place, compare) |
| 6.2D | order a set of rational numbers arising from mathematical and real-wor… | 5 items: choice, number | — | T1 Rational number line (order cards) |
| 6.2E | extend representations for division to include fraction notation such … | 5 items: choice, expression, number | — | T4 Fraction model (a/b as a ÷ b, sharing) |
| 6.3A | recognize that dividing by a rational number and multiplying by its re… | 6 items: choice, expression, number | — | T4 Fraction model (divide vs multiply by reciprocal) |
| 6.3B | determine, with and without computation, whether a quantity is increas… | 5 items: choice, number | — | T4 Fraction model (scale bar: bigger or smaller) |
| 6.3C | represent integer operations with concrete models and connect the acti… | 5 items: number | — | T3 Integer counters (zero pairs) |
| 6.3D | add, subtract, multiply, and divide integers fluently | 6 items: choice, number | — | R4 Fluency Sprint; T3 for the model |
| 6.3E | multiply and divide positive rational numbers fluently | 5 items: number | — | R4 Fluency Sprint |
| 6.4A | compare two rules verbally, numerically, graphically, and symbolically… | 5 items: choice | — | T9 Coordinate plane, two rules on one grid; T5 table |
| 6.4B | apply qualitative and quantitative reasoning to solve prediction and c… | 5 items: choice, number | — | T5 Ratio table / double number line |
| 6.4C | give examples of ratios as multiplicative comparisons of two quantitie… | 6 items: choice, expression, number | — | T5 Ratio table, tape diagram |
| 6.4D | give examples of rates as the comparison by division of two quantities… | 5 items: choice, expression, number | — | T5 Double number line (rates) |
| 6.4E | represent ratios and percents with concrete models, fractions, and dec… | 5 items: expression, number | — | T6 Percent bar / 10×10 grid |
| 6.4F | represent benchmark fractions and percents such as 1%, 10%, 25%, 33 1/… | 5 items: expression, number | — | T6 Percent bar (benchmarks) |
| 6.4G | generate equivalent forms of fractions, decimals, and percents using r… | 5 items: choice, number | — | T6 Percent bar; R5 equivalent forms |
| 6.4H | convert units within a measurement system, including the use of propor… | 5 items: number | — | T5 Ratio table (units) |
| 6.5A | represent mathematical and real-world problems involving ratios and ra… | 5 items: number | — | T5 Ratio table, scale factor |
| 6.5B | solve real-world problems to find the whole given a part and the perce… | 6 items: choice, number | — | T6 Percent bar (part, whole, percent) |
| 6.5C | use equivalent fractions, decimals, and percents to show equal parts o… | 5 items: choice, expression, number | — | T6 10×10 grid, fraction strip |
| 6.6A | identify independent and dependent quantities from tables and graphs | 6 items: choice | — | T9 Coordinate plane + table, label the axes |
| 6.6B | write an equation that represents the relationship between independent… | 5 items: choice, equation, number | — | Linear table workbench (exists, Algebra I) set for y = kx, y = x + b |
| 6.6C | represent a given situation using verbal descriptions, tables, graphs,… | 5 items: choice, equation, number, ordered pair | ordered-pair box | T9 Coordinate plane: plot from the table |
| 6.7A | generate equivalent numerical expressions using order of operations, i… | 6 items: choice, number | — | T7 Order of operations, step by step (Simplify engine) |
| 6.7B | distinguish between expressions and equations verbally, numerically, a… | 5 items: choice, number | — | Sort (openSortBoard) |
| 6.7C | determine if two expressions are equivalent using concrete models, pic… | 6 items: choice, expression, number | — | T7 Algebra tiles; evaluate both at a value |
| 6.7D | generate equivalent expressions using the properties of operations: in… | 5 items: choice, expression | — | T7 Algebra tiles; property named per step |
| 6.8A | extend previous knowledge of triangles and their properties to include… | 5 items: choice, number | — | T11 Triangle lab (angles sum, longest side) |
| 6.8B | model area formulas for parallelograms, trapezoids, and triangles by d… | 5 items: choice, number | — | T11 Cut and rearrange area |
| 6.8C | write equations that represent problems related to the area of rectang… | 5 items: choice, equation | — | T11 Area lab, write the equation |
| 6.8D | determine solutions for problems involving the area of rectangles, par… | 6 items: choice, number | — | T11 Area lab |
| 6.9A | write one-variable, one-step equations and inequalities to represent c… | 6 items: choice, equation, inequality | — | Step Algebra set-up (one step); "Solve it my way" |
| 6.9B | represent solutions for one-variable, one-step equations and inequalit… | 5 items: tool | intervalNumberLine | (exists); Inequality Rush, opened to grade 6 |
| 6.9C | write corresponding real-world problems given one-variable, one-step e… | 5 items: choice | — | Short written response |
| 6.10A | model and solve one-variable, one-step equations and inequalities that… | 5 items: inequality, number | — | T8 Balance / tape model, then Step Algebra |
| 6.10B | determine if the given value(s) make(s) one-variable, one-step equatio… | 6 items: choice | — | Typed substitution (page 1) to test a value |
| 6.11 | graph points in all four quadrants using ordered pairs of rational num… | 5 items: choice, ordered pair | ordered-pair box | T9 Coordinate plane, plot rational points; R2 |
| 6.12A | represent numeric data graphically, including dot plots, stem-and-leaf… | 5 items: choice, number | — | T10 Data display builder (dot, stem-and-leaf, histogram, box) |
| 6.12B | use the graphical representation of numeric data to describe the cente… | 5 items: choice, number | — | T10 + describe center, spread, shape |
| 6.12C | summarize numeric data with numerical summaries, including the mean an… | 6 items: choice, number | — | T10 mean as balance point; R3 |
| 6.12D | summarize categorical data with numerical and graphical summaries, inc… | 5 items: choice, number | — | T10 bar graph, relative frequency |
| 6.13A | interpret numeric data summarized in dot plots, stem-and-leaf plots, h… | 5 items: choice, number | — | T10 Click the part; R3 |
| 6.13B | distinguish between situations that yield data with and without variab… | 5 items: choice | — | Sort |
| 6.14A | compare the features and costs of a checking account and a debit card … | **none** | — | T18 Finance compare table |
| 6.14B | distinguish between debit cards and credit cards | **none** | — | Sort |
| 6.14C | balance a check register that includes deposits, withdrawals, and tran… | 5 items: number | — | T18 Check register |
| 6.14D | explain why it is important to establish a positive credit history | **none** | — | Short written response |
| 6.14E | describe the information in a credit report and how long it is retaine… | **none** | — | Short written response |
| 6.14F | describe the value of credit reports to borrowers and to lenders | **none** | — | Short written response |
| 6.14G | explain various methods to pay for college, including through savings,… | **none** | — | T18 Pay-for-college planner |
| 6.14H | compare the annual salary of several occupations requiring various lev… | **none** | — | T18 Salary compare table |

### Grade 7

| TEKS | What it asks (short) | In the bank today | Tool today | Rich tool that builds the skill |
| --- | --- | --- | --- | --- |
| 7.2 | extend previous knowledge of sets and subsets using a visual represent… | 5 items: choice | — | T2 Set sorter |
| 7.3A | add, subtract, multiply, and divide rational numbers fluently | 6 items: choice, number | — | R4 Fluency Sprint |
| 7.3B | apply and extend previous understandings of operations to solve proble… | 5 items: number | — | "Solve it my way"; T6 for percent steps |
| 7.4A | represent constant rates of change in mathematical and real-world prob… | 6 items: choice, equation, number, tool | functionInvestigation | (exists) |
| 7.4B | calculate unit rates from rates in mathematical and real-world problem… | 5 items: choice, number | — | T5 Double number line; R3 click the unit rate |
| 7.4C | determine the constant of proportionality (k = y/x) within mathematica… | 6 items: choice, number | — | T5 Ratio table → k; T9 |
| 7.4D | solve problems involving ratios, rates, and percents, including multi-… | 6 items: choice, number | — | T6 Percent bar (multi-step, change) |
| 7.4E | convert between measurement systems, including the use of proportions … | 5 items: choice, number | — | T5 Ratio table (units across systems) |
| 7.5A | generalize the critical attributes of similarity, including ratios wit… | 6 items: choice, number | — | T14 Similar figures on a grid |
| 7.5B | describe π as the ratio of the circumference of a circle to its diamet… | 5 items: choice, number | — | T20 Circle lab (roll the circle) |
| 7.5C | solve mathematical and real-world problems involving similar shape and… | 5 items: choice, number | — | T14 Scale drawing |
| 7.6A | represent sample spaces for simple and compound events using lists and… | 5 items: choice, number | — | T13 Tree diagram / sample space builder |
| 7.6B | select and use different simulations to represent simple and compound … | 5 items: choice | — | T13 Simulator |
| 7.6C | make predictions and determine solutions using experimental data for s… | 5 items: choice, number | — | T13 Simulator (experimental) |
| 7.6D | make predictions and determine solutions using theoretical probability… | 5 items: choice, number | — | T13 Theoretical vs experimental |
| 7.6E | find the probabilities of a simple event and its complement and descri… | 6 items: choice, number | — | T13 Event and complement |
| 7.6F | use data from a random sample to make inferences about a population | 5 items: choice, number | — | T13 Sampling |
| 7.6G | solve problems using data represented in bar graphs, dot plots, and ci… | 5 items: number | — | T10 Bar, dot, circle graphs |
| 7.6H | solve problems using qualitative and quantitative predictions and comp… | 5 items: choice, number | — | T13 |
| 7.6I | determine experimental and theoretical probabilities related to simple… | 5 items: choice, number | — | T13 |
| 7.7 | represent linear relationships using verbal descriptions, tables, grap… | 6 items: choice, equation, number, tool | functionInvestigation | (exists) |
| 7.8A | model the relationship between the volume of a rectangular prism and a… | 5 items: choice, number | — | T12 Solid explorer (pour prism into pyramid) |
| 7.8B | explain verbally and symbolically the relationship between the volume … | 5 items: choice, number | — | T12 |
| 7.8C | use models to determine the approximate formulas for the circumference… | 5 items: choice, number | — | T20 Circle lab |
| 7.9A | solve problems involving the volume of rectangular prisms, triangular … | 5 items: choice, number | — | T12 Solid explorer |
| 7.9B | determine the circumference and area of circles | 6 items: choice, number | — | T20 Circle lab |
| 7.9C | determine the area of composite figures containing combinations of rec… | 5 items: choice, number | — | T11 Composite area |
| 7.9D | solve problems involving the lateral and total surface area of a recta… | 5 items: choice, number | — | T12 Nets |
| 7.10A | write one-variable, two-step equations and inequalities to represent c… | 6 items: choice, equation, inequality | — | Step Algebra set-up (two step) |
| 7.10B | represent solutions for one-variable, two-step equations and inequalit… | 5 items: number, tool | intervalNumberLine | (exists); Inequality Rush, opened to grade 7 |
| 7.10C | write a corresponding real-world problem given a one-variable, two-ste… | 5 items: choice | — | Short written response |
| 7.11A | model and solve one-variable, two-step equations and inequalities | 5 items: inequality, tool | Step Algebra | (exists); T8 balance model first; Solver Race, two-step |
| 7.11B | determine if the given value(s) make(s) one-variable, two-step equatio… | 6 items: choice, number | — | Typed substitution (page 1) |
| 7.11C | write and solve equations using geometry concepts, including the sum o… | 6 items: choice, number | — | T11 Triangle lab + Step Algebra |
| 7.12A | compare two groups of numeric data using comparative dot plots or box … | 5 items: choice, number | — | T10 Comparative dot / box plots; R3 |
| 7.12B | use data from a random sample to make inferences about a population | 5 items: choice, number | — | T13 Sampling |
| 7.12C | compare two populations based on data in random samples from these pop… | 5 items: choice, number | — | T10 + T13 |
| 7.13A | calculate the sales tax for a given purchase and calculate income tax … | 5 items: choice, number | — | T6 Percent bar (tax) |
| 7.13B | identify the components of a personal budget, including income; planne… | **none** | — | T18 Budget builder |
| 7.13C | create and organize a financial assets and liabilities record and cons… | **none** | — | T18 Net worth statement |
| 7.13D | use a family budget estimator to determine the minimum household budge… | **none** | — | T18 Budget estimator |
| 7.13E | calculate and compare simple interest and compound interest earnings | 6 items: choice, number | — | T18 Interest table (simple vs compound) |
| 7.13F | analyze and compare monetary incentives, including sales, rebates, and… | 5 items: choice, number | — | T6 Percent bar (sales, rebates) |

### Grade 8

| TEKS | What it asks (short) | In the bank today | Tool today | Rich tool that builds the skill |
| --- | --- | --- | --- | --- |
| 8.2A | extend previous knowledge of sets and subsets using a visual represent… | 5 items: choice | — | T2 Set sorter (real numbers) |
| 8.2B | approximate the value of an irrational number, including π and square … | 6 items: choice, number | — | T1 Number line: place √n between integers; R1 |
| 8.2C | convert between standard decimal notation and scientific notation | 6 items: choice, number | — | R4 Sprint (scientific notation); K2 technique |
| 8.2D | order a set of real numbers arising from mathematical and real-world c… | 5 items: choice, number | — | T1 Number line (order reals); R1 |
| 8.3A | generalize that the ratio of corresponding sides of similar shapes are… | 5 items: choice, number | — | T14 Dilation on a grid |
| 8.3B | compare and contrast the attributes of a shape and its dilation(s) on … | 5 items: choice, number | — | T14 |
| 8.3C | use an algebraic representation to explain the effect of a given posit… | 6 items: choice, number | — | T14 (rule (kx, ky)) |
| 8.4A | use similar right triangles to develop an understanding that slope, m,… | 6 items: choice, number | — | T17 Slope triangles |
| 8.4B | graph proportional relationships, interpreting the unit rate as the sl… | 5 items: choice, number, tool | functionInvestigation | (exists) |
| 8.4C | use data from a table or graph to determine the rate of change or slop… | 6 items: choice, equation, number, tool | functionInvestigation | (exists); T17; R3 |
| 8.5A | represent linear proportional situations with tables, graphs, and equa… | 5 items: choice, equation, number, tool | functionInvestigation | (exists) |
| 8.5B | represent linear non-proportional situations with tables, graphs, and … | 6 items: choice, equation, number, tool | functionInvestigation | (exists) |
| 8.5C | contrast bivariate sets of data that suggest a linear relationship wit… | 5 items: choice, number | — | T16 Scatterplot (data modeling lab, grade 8 settings) |
| 8.5D | use a trend line that approximates the linear relationship between biv… | 5 items: choice, number | — | T16 Trend line |
| 8.5E | solve problems involving direct variation | 5 items: choice, number | — | T5 Ratio table, k |
| 8.5F | distinguish between proportional and non-proportional situations using… | 6 items: choice, number | — | Sort; T9 |
| 8.5G | identify functions using sets of ordered pairs, tables, mappings, and … | 5 items: choice, tool | relationMapping | (exists) |
| 8.5H | identify examples of proportional and non-proportional functions that … | 5 items: choice, equation, number | — | Sort |
| 8.5I | write an equation in the form y = mx + b to model a linear relationshi… | 6 items: choice, equation, number, tool | functionInvestigation | (exists); Graph the Line rush |
| 8.6A | describe the volume formula V = Bh of a cylinder in terms of its base … | 5 items: choice, number | — | T12 Solid explorer (cylinder) |
| 8.6B | model the relationship between the volume of a cylinder and a cone hav… | 5 items: choice, number | — | T12 (pour cone into cylinder) |
| 8.6C | use models and diagrams to explain the Pythagorean theorem | 5 items: choice, number | — | T15 Pythagorean squares |
| 8.7A | solve problems involving the volume of cylinders, cones, and spheres | 5 items: choice, number | — | T12 |
| 8.7B | use previous knowledge of surface area to make connections to the form… | 5 items: choice, number | — | T12 Nets |
| 8.7C | use the Pythagorean Theorem and its converse to solve problems | 6 items: choice, number | — | T15 |
| 8.7D | determine the distance between two points on a coordinate plane using … | 6 items: choice, number | — | T15 Distance on a grid; R3 |
| 8.8A | write one-variable equations or inequalities with variables on both si… | 5 items: choice, equation, number | — | Step Algebra set-up |
| 8.8B | write a corresponding real-world problem when given a one-variable equ… | 5 items: choice | — | Short written response |
| 8.8C | model and solve one-variable equations with variables on both sides of… | 6 items: choice, number, tool | Step Algebra | (exists) |
| 8.8D | use informal arguments to establish facts about the angle sum and exte… | 5 items: choice, number | — | T11 Triangle lab (exterior angle, transversal) |
| 8.9 | identify and verify the values of x and y that simultaneously satisfy … | 6 items: choice, number, tool | systemsWorkspace | (exists) |
| 8.10A | generalize the properties of orientation and congruence of rotations, … | 5 items: choice, number | — | T14 Transformations of figures on a grid |
| 8.10B | differentiate between transformations that preserve congruence and tho… | 5 items: choice | — | T14 |
| 8.10C | explain the effect of translations, reflections over the x- or y-axis,… | 5 items: choice, number | — | T14 (rules); R2 |
| 8.10D | model the effect on linear and area measurements of dilated two-dimens… | 5 items: choice, number | — | T14 Dilation measurements |
| 8.11A | construct a scatterplot and describe the observed data to address ques… | 5 items: choice, number | — | T16 Scatterplot |
| 8.11B | determine the mean absolute deviation and use this quantity as a measu… | 5 items: choice, number | — | T10 Dot plot with distances (MAD) |
| 8.11C | simulate generating random samples of the same size from a population … | 5 items: choice, number | — | T13 Sampling simulator |
| 8.12A | solve real-world problems comparing how interest rate and loan length … | 5 items: choice, number | — | T18 Loan cost table |
| 8.12B | calculate the total cost of repaying a loan, including credit cards an… | 5 items: choice, number | — | T18 Loan cost table |
| 8.12C | explain how small amounts of money invested regularly, including money… | 5 items: choice, number | — | T18 Savings growth table |
| 8.12D | calculate and compare simple interest and compound interest earnings | 5 items: choice, number | — | T18 Interest table |
| 8.12E | identify and explain the advantages and disadvantages of different pay… | **none** | — | Sort / short written response |
| 8.12F | analyze situations to determine if they represent financially responsi… | **none** | — | Short written response |
| 8.12G | estimate the cost of a two-year and four-year college education, inclu… | 5 items: choice, number | — | T18 College cost planner |

## 4. The rich tools, named once

Five reuse what exists. Fifteen are new. "Built from" names the closest existing code.

| # | Tool | What the student does | Standards | Built from |
| --- | --- | --- | --- | --- |
| T1 | Rational number line | Places fractions, decimals, negatives, absolute values and square roots on a line with a chosen scale; orders cards; shows distance from 0 | 6.2B–D, 8.2B, 8.2D | `src/NumberLine.jsx`, `src/tools/intervalNumberLine` |
| T2 | Set sorter | Drags numbers into nested regions (whole ⊂ integer ⊂ rational ⊂ real) | 6.2A, 7.2, 8.2A | `src/tools/openSortBoard` |
| T3 | Integer counters | Builds integer sums and differences with counters, removes zero pairs | 6.3C, 6.3D | new |
| T4 | Fraction model | Strips and areas: a/b as a ÷ b, dividing by a fraction, scaling up or down | 6.2E, 6.3A, 6.3B | new |
| T5 | Ratio table and double number line | Fills a ratio table or double number line by scaling; reads a unit rate or k | 6.4B–D, 6.4H, 6.5A, 7.4B–E, 8.5E | `src/tools/linearTableWorkbench` |
| T6 | Percent bar and 10×10 grid | Shades a grid or splits a bar to find part, whole or percent, and change | 6.4E–G, 6.5B–C, 7.4D, 7.13A, 7.13F | new |
| T7 | Expression steps | Order of operations by choosing what to compute first; algebra tiles for equivalence and properties | 6.7A, 6.7C, 6.7D | Step Algebra's Simplify engine (`src/platform/algebra/simplify/simplifyEngine.js`) |
| T8 | Balance and tape model | Models a one- or two-step equation, then hands it to Step Algebra | 6.10A, 7.11A | new, then Step Algebra |
| T9 | Coordinate plane | Plots rational points in four quadrants; plots from a table | 6.4A, 6.6A, 6.6C, 6.11, 7.4C, 8.5F | `src/tools/graphing2`, `src/InteractiveGraphWorkspace.jsx` |
| T10 | Data display builder | Builds dot plots, stem-and-leaf plots, histograms, box plots, bar graphs from data; clicks the part asked for | 6.12A–D, 6.13A, 7.6G, 7.12A, 7.12C, 8.11B | new |
| T11 | Geometry lab | Triangle angles and sides; cut and rearrange areas; composite figures; angle facts | 6.8A–D, 7.9C, 7.11C, 8.8D | new |
| T12 | Solid explorer and nets | Unfolds nets; pours a pyramid or cone into a prism or cylinder | 7.8A–B, 7.9A, 7.9D, 8.6A–B, 8.7A–B | new |
| T13 | Probability lab | Builds sample spaces and tree diagrams; runs simulations; compares experimental and theoretical | 7.6A–F, 7.6H–I, 7.12B, 8.11C | new |
| T14 | Figures on a grid | Translates, reflects, rotates and dilates a figure; writes the rule; compares measures | 7.5A, 7.5C, 8.3A–C, 8.10A–D | new (`src/tools/transformations` is for functions, not figures) |
| T15 | Pythagorean lab | Squares on the sides; distance between two points on a grid | 8.6C, 8.7C, 8.7D | new |
| T16 | Scatterplot and trend line | Plots data, places a trend line, predicts | 8.5C, 8.5D, 8.11A | `src/tools/dataModeling` with grade 8 settings |
| T17 | Slope triangles | Draws similar slope triangles on a line; reads rise over run | 8.4A, 8.4C | `src/tools/functionInvestigation2` |
| T18 | Finance tables | Check register, budget, net worth, loan cost, interest growth, college cost | 6.14A, C, G, H; 7.13B–E; 8.12A–D, G | `src/TableGrader.jsx` |
| T19 | Short written response | For the finance and "write a problem" standards that are not computation | 6.9C, 6.14D–F, 7.10C, 8.8B, 8.12E–F | the existing text response, teacher-scored |
| T20 | Circle lab | Rolls a circle to see π; cuts a circle into a near-rectangle for area | 7.5B, 7.8C, 7.9B | new |

Every new tool is a lazy registry tool like the others (`src/tools/toolRegistry.js`), with a shared server grader, a capability fixture and a browser journey (`src/platform/certification/interactiveCapabilityManifest.js`). None of them is a calculator: a tool that computes for the student (a percent bar that writes the percent) only shows the student's own entries, and an item that measures the computation turns the tool's checks off.

## 5. Live Challenge and Rush for grades 6 to 8

### 5.1 Open Live Challenge to grades 6 to 8

Three guards stand in the way today, and all three change:

1. `challengeCourseId` (`liveChallengeFunctions.js` line 150) turns any course but `algebra2` into `algebra1`; it keeps `grade6`, `grade7` and `grade8`.
2. **`createLiveChallenge` refuses a class course itself** (near line 861: only `algebra1` and `algebra2` pass); it accepts the three grades.
3. The teacher's screen lists only Algebra I and II classes (`src/components/liveChallenge/LiveChallengeTeacher.jsx` lines 105, 347 and 353); it lists the three grades, with their labels.

Standard mode then draws from the grade's bank, which exists. The calculator rule (section 2) applies.

### 5.2 Which standards gain most from fluency drill

Drill helps where the skill is a quick, exact act that STAAR assumes, and where speed frees thinking for the multi-step items. It does not help reasoning or modelling standards, which need time.

| Benefit | Standards | Why |
| --- | --- | --- |
| **Highest** | 6.3D, 6.3E, 7.3A (operations with integers and rationals) | Named "fluently" in the standard; no calculator in grades 6 and 7 |
| High | 6.2B–D, 8.2D (opposites, absolute value, ordering) | Quick placement errors cost many later items |
| High | 6.4G, 6.5C (fraction, decimal, percent forms) | Benchmarks used everywhere |
| High | 6.7A (order of operations) | Everything after depends on it |
| High | 6.11 (plotting in four quadrants) | Prerequisite for every graph |
| Medium | 6.10B, 7.11B (does this value make it true?) | Substitution habit |
| Medium | 7.4B, 7.4C, 8.4C (unit rate, k, slope from a graph or table) | Reading the rate fast |
| Medium | 6.12C, 6.13A, 7.12A (mean, median, reading box and dot plots) | Reading displays |
| Medium | 8.2B, 8.2C (approximating roots, scientific notation) | |
| Medium | 8.7C, 8.7D (Pythagorean triples, distance on a grid) | |
| Low | Data collection, probability simulation, finance, writing problems | Need time, not speed |

### 5.3 The modes: no multiple choice

All are new rush families on the existing rush pattern: the server plans each student's items from a private seed, the device gives instant feedback, and the server regenerates and grades (as `submitGraphFeatureRushAttempts` does, `liveChallengeFunctions.js` line 4499).

| Mode | What the student does | Standards |
| --- | --- | --- |
| **R1 Number Line Rush** (Placement Rush) | Places a number on a line, or orders three or four cards on it | 6.2B–D, 8.2B, 8.2D |
| **R2 Quadrant Plot Rush** (Placement Rush) | Plots a given point; or reflects a point across an axis | 6.11, 8.10C |
| **R3 Click the Part** (Placement Rush) | Clicks the median, a quartile, the mode on a display; the y-intercept or a point on a graph; the unit-rate cell in a table | 6.12C, 6.13A, 7.4B, 7.12A, 8.4C, 8.7D |
| **R4 Fluency Sprint** | Types the result of an integer or rational operation, or a number in scientific notation; as many as possible in the time | 6.3D, 6.3E, 7.3A, 8.2C |
| **R5 Equivalent Forms Sprint** (a Fluency Sprint set) | Types the decimal or percent for a fraction, or the reverse | 6.4G, 6.5C |
| Inequality Rush (exists) | Opened to grades 6 and 7 with one- and two-step inequalities | 6.9B, 7.10B |
| Solver Race (exists) | Opened to grades 6 to 8 with one-step, two-step and both-sides families | 6.10A, 7.11A, 8.8C |
| Graph the Line (exists) | Opened to grade 8 | 8.5I, 8.4C |

![Number Line Rush, laptop](assets/2026-12-17-grades-6-8/3-number-line-rush-laptop.png)

![Click the Part, laptop](assets/2026-12-17-grades-6-8/4-click-the-part-laptop.png)

| Number Line Rush (phone) | Click the Part (phone) |
| --- | --- |
| ![Number Line Rush, phone](assets/2026-12-17-grades-6-8/3-number-line-rush-phone.png) | ![Click the Part, phone](assets/2026-12-17-grades-6-8/4-click-the-part-phone.png) |

**Tolerance:** a placement counts when it is within half of the line's smallest tick (or within the clicked part's own outline). Set per item family by the generator, never by the device.

**Fairness:** the accommodation `timeMultiplier` already applies to every round (`liveChallengeFunctions.js` lines 4060 to 4068). Placement modes have a keyboard path: choose the card, then type the value or move along the ticks with arrow keys.

**Scoring:** the rush default (`grandPrix`) for the placement modes. For sprints, **a personal best by default**: each student's score is their improvement on their own previous best in that sprint set (the private personal bests already kept, `functions/shared/liveChallengePersonalBests.mjs`), so the students the sprint is for, the slow ones, can win it. Count correct remains a teacher's choice (decision D5).

## 6. New server functions (named list)

Six, all for the two new rush families, on the pattern **Graph Feature Rush and Graph the Line** have (get a round, submit attempts, a teacher preview). Inequality Rush and Systems Rush have only a preview function of their own; the get-submit-preview trio is the pattern of two of the four, and the one this design follows.

**Where each student's private plan is kept:** as the existing rushes keep theirs, as a server-private seed in the room's private record, `liveChallengePrivate/{roomId}` (`privateFields`, as at `liveChallengeFunctions.js` lines 405 and 459), from which each student's items are regenerated. No new collection: `liveChallengePrivate` and its subcollections are already listed `'district'` (`tests/platform/tenancy/tenancyInventory.mjs` lines 140 to 142 at this lane's base (the spine), 137 to 139 on main), and the room record is stamped at its first write by `createLiveChallenge`.

1. `getPlacementRushRound`: plans the student's placement items for the round from the server-private seed.
2. `submitPlacementRushAttempts`: regenerates the items and grades each placement against the tolerance.
3. `previewPlacementRush`: the teacher's preview while choosing settings.
4. `getFluencySprintRound`: plans a sprint's items.
5. `submitFluencySprintAttempts`: regenerates and grades typed answers.
6. `previewFluencySprint`: the teacher's preview.

**Changed, not new: Live Challenge.** A new mode is not only its three functions. It needs an entry in the shared tables keyed by mode: the mode registry (`functions/shared/liveChallengeModes.mjs`), the planners (`LIVE_CHALLENGE_QUESTION_PLANNERS` line 285, `GENERATED_QUESTION_PLANNERS` line 636), the finish report (`questionSetModeReport`) and the class memory (`liveChallengeClassMemory`). Those tables are reached by:

- `createLiveChallenge` (line 838) and `createChallengeDryRun` (line 1322): also the course changes of 5.1;
- `swapChallengeDryRunRound` (line 1395);
- the finishing path, `runLiveChallengeFinalizationEffects`, reached from `advanceLiveChallenge` (line 3343), `finishLiveChallenge` (3498) and `retryLiveChallengeAchievementJobs` (4961).

Opening Inequality Rush, Solver Race and Graph the Line to grade 6 to 8 families also changes their generators, previews and judging, each named:
- Inequality Rush: `previewInequalityRush` (4626), its planner, and its judging inside `submitLiveChallengeResponse` (4011), since it has no submit of its own.
- Solver Race: its families in `functions/shared/solverRace.mjs` and its judging in `submitLiveChallengeResponse`.
- Graph the Line: `getLineGraphRound` (4772), `submitLineGraphAttempts` (4812), `previewLineGraph` (4932).

I did not check whether each of these gates on course today; slice 3 checks it first. If it is simpler, opening the existing rushes can move to a later page, and slices 2 and 3 open only Standard mode and the two new rushes.

**Changed, not new: the calculator note** (section 2.3's table): `ingestStudentSubmissions`, `applyWorkspaceDraftRecovery`, `finalizeStudentResponseCheckpoints`, `sweepStudentResponseCheckpoints`, `submitPathResponse`, `submitModelingLab`, `saveSecureExamDraft`, `submitSecureExamResponse`, `submitTestCycleCorrectionResponse`: each writes the note through one shared helper beside the rule.

Each new callable is wrapped in `withCallerDistrict`, and every record it writes (the existing `liveChallengeMatchResults`, evidence events and `studentSupportEvents`) already carries its district. No new collection.

## 7. What it costs the first load

- **The rule's module** (`courseCalculatorRule`) is imported only by `calculatorPolicy.js` and `examPolicyResolver.js`, not by `classModel.mjs`. `calculatorPolicy.js` is imported by the question screens and also by `src/platform/contract/authoringContract.js`; I did not measure whether that path reaches the teacher's first load. So the step in each resolver is written inside `if (globalThis.__COURSE_CALCULATOR_RULE__)`, which the build folds: **off, the built files are byte for byte today's**; on, the rule is about ten lines (a few hundred bytes before compression), and `npm run check:first-load` reports the exact change before the switch is turned on.
- **The Pre-Flight line** is in `LessonPreflightModal.jsx`, a teacher dialog, not Home.
- **The rush screens** are new lazy chunks, loaded only when a student joins that rush (as the existing `src/components/liveChallenge/*Rush*` screens are).
- **Each new rich tool** is a lazy registry tool.

## 8. The off switches

Each switch is **one constant read by both sides**: a value in a small shared module (proposed `functions/shared/learningDesignSwitches.mjs`) that the server imports, and that `vite.config.js`'s `define` reads at build time for the browser, the way `__BROWSER_CARRIES_DISTRICT__` gets its value from `src/platform/district/browserCarriesDistrict.js`. A Vite `define` alone does not exist on the server. A test holds the two equal.

1. `COURSE_CALCULATOR_RULE`. Off: both resolvers behave exactly as today, and the server writes no note. Decision D1.
2. `PLACEMENT_RUSH` and `FLUENCY_SPRINT`. Off: the teacher's setup card does not list them, the mode tables have no entry for them, and the six functions refuse.
3. `MIDDLE_SCHOOL_LIVE_CHALLENGE`. Off: the three guards of 5.1 behave as today.

A constant changes every district at the next release that carries it (decision D13).

## 9. What the owner must decide

- **D1. Ship the calculator rule on, or off for a test week first?** It changes what grade 6 and 7 students see today. *Recommended: on in the first release that carries it, with a note to grade 6 and 7 teachers the day before; it is the owner's rule.*
- **D2. A student with no known course:** treat as no calculator, or as today? *Recommended: as today, and flag "no course" to the teacher.*
- **D3. A calculator opened against the rule:** an integrity note only, or also a grade effect? *Recommended: a note only.*
- **D4. The first three tools.** *Recommended: T1 Rational number line, T10 Data display builder, T6 Percent bar: they cover the most standards and the most STAAR items, and T1 and T10 also feed the Placement Rush.*
- **D5. Sprint scoring:** personal best (improvement on one's own best) or count correct? *Recommended: personal best by default; count correct as the teacher's choice. Count correct rewards the already-fast.*
- **D7. Grade 6 to 8 lessons:** banks exist but lessons do not. Is a grade 6 to 8 lesson set wanted, or Path and Live Challenge only? (Out of this page's scope; noted because the tools are only as useful as the items that use them.) Note also that T19, the teacher-scored short written response, covers nine standards: that is real marking for teachers, and the owner should weigh it.
- **D8. Existing grade 6 and 7 assignments set to a calculator.** They change silently when the rule turns on. *Recommended: Pre-Flight lists them for each grade 6 and 7 teacher the week before, and the note to teachers (D1) names them.*
- **D14. Exam presets against the course rule.** As designed the course rule wins: a grade 6 or 7 class gets no calculator even on an SAT-style practice test, except by accommodation. *Recommended: yes, the course rule wins; STAAR for those grades has none.*
- **D15. Which class decides:** the class the work is given for (this design), or always the student's own class? *Recommended: the class the work is given for, with the student's class only for Path.*
- **D16. Which standards count as computation:** 6.3D, 6.3E and 7.3A (this design's list); add 8.2C (scientific notation) or others? *Recommended: the three, as the TEKS says "fluently" there.*
- **D9. Which calculator an accommodated student gets.** The plain `calculator` accommodation gives a scientific calculator today. *Recommended: what the accommodation names; plain `calculator` means basic in grades 6 and 7.*
- **D10. (Withdrawn.)** The first version proposed re-tagging the fluency items and re-seeding the bank. The named list (2.3, item 2) replaces it: no item changes. Whether 8.2C joins the list is D16.
- **D11. Ungraded Path practice:** does the rule apply there too? *Recommended: yes; the habit is the point.*
- **D12. Work already open when the rule turns on:** a live room, a practice test in progress. *Recommended: the rule applies from the next item loaded; an open test keeps the calculator it opened with until it is submitted.*
- **D13. A class whose course is edited** (grade 8 to grade 7, or the reverse), **and every district at once.** *Recommended: the rule follows the class's course as it is now; and one release for every district, since it is the STAAR rule, not a district preference.*

**A task, not a decision:** check the standards' wording and the STAAR readiness list against TEA's current text (this lane could not browse).

## 10. Smallest first slice

1. **The calculator rule** (`courseCalculatorRule` in its own module, the step in both `resolveCalculatorPolicy` and `resolveExamCalculatorPolicy`, every caller passing the course), behind its constant, with tests: grade 6 none; grade 7 none with an assignment saying basic; grade 7 course test none; grade 7 with a basic accommodation gets basic; a grade 7 item whose standard is 7.3A (in `COMPUTATION_FLUENCY_STANDARDS`) with a basic accommodation gets none, and with `calculator-override-computation` gets basic, in both resolvers and in the support record; a grade 7 Path item with `source: 'unassigned'` is unchanged; a grade 7 student's work in an Algebra I class's assignment follows Algebra I; an SAT-preset practice test in a grade 7 class gives none; grade 8 unchanged; Algebra I unchanged; the off build byte for byte today's.
2. `COMPUTATION_FLUENCY_STANDARDS` and `isComputationItem`, read by `resolveCalculatorPolicy`, `examPolicyResolver.js` (line 195) and `supportProfileResolver.js` (lines 105 to 117).
3. The teacher's "Calculator: none (grade 7 rule)" line in Pre-Flight and the class settings.

Slice 1b: the server note (2.3's table) through its one shared helper, in `studentSupportEvents`.

Slice 2: open Live Challenge Standard mode to grades 6 to 8. Slice 3: Number Line Rush (R1) and T1 together, since they share the line.
