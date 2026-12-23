# Typed numbers in every tool's boxes (row 554's sweep)

Run on #954's join (tree `29a1c4f6fc05`), before any of the marking patches. Method: 916 shared-grading tests were run and every answer a tool grader called right was kept (26,830); then each typed number in it was retyped in each form and marked again. Kinds of box were read from the tool's source. **No product file was changed for this table; rows 554 and 555 are the patches that came of it.**

## Boxes where a student can type the fraction and it is marked wrong

These are plain text boxes, so the page lets the fraction be typed.

| Tool, view, box | 1/2 | 1 1/2 | -1/2 | 0.5 | " 0.5 " | Pasted minus, −0.5 |
|---|---|---|---|---|---|---|
| Polynomial workshop, Division: quotient, remainder | **wrong** | **wrong** | **wrong** | right | right | right |
| Polynomial workshop, area model: expanded coefficients | **wrong** | **wrong** | **wrong** | right | right | right |
| Relation mapping: domain, range | **wrong** | **wrong** | **wrong** | right | right | right |
| Function investigation, Intercepts: x-intercepts, y-intercept | **wrong** | **wrong** | **wrong** | right | right | **wrong** |
| Function operations, quotient: excluded x-values | **wrong** | **wrong** | **wrong** | right | right | **wrong** |

The first two rows are row 554's patch, the other three row 555's.

**The same reader also passes a wrong list.** In relation mapping and function operations (and in the workshop before row 554) a fraction is skipped, not refused. Where only 1 is excluded, "1, 1/2" is marked right. Function investigation refuses the whole list, so it has no such pass.

Relation mapping's typed x- and y-coordinate boxes for plotting a point also read a decimal only (`RelationMapping.jsx`, read from the source, not run).

## Boxes that take no fraction at all

These are the browser's own number boxes. In Chromium a typed slash is dropped, so "2/3" becomes 23. A student whose answer is 2/3 has to round, and a box marked "exact" then has no right entry. See [OWNER-NOTE-NUMBER-BOXES.md](OWNER-NOTE-NUMBER-BOXES.md).

- Transformations: a, b, h, k (identify, match), and the shift, scale and point boxes, whose grader does read fractions.
- Graphing lines, slope and intercept (**exact**: `Number(value) === key`).
- Function investigation: anchor point and asymptotes. Data modeling: all. Inverse and composition: all. Systems: x, y, z and the inequality boxes. Point meaning, and the graph steps of the relationship model.

## Boxes that read every form a student can type there

Sequence explorer, linear table workbench, parabola geometry, matrix lab entries, sign and radical solver, exponential and log bridge, complex plane, representation bridge, and the polynomial workshop's one-number boxes. In the table below "editor fraction" is `\frac{1}{2}`, which only the maths editor writes; a NO there matters only where the box is the maths editor, and those boxes read it.

A pasted minus on a whole number is refused in the exponential and log bridge's logarithm box and the representation bridge's slope and table boxes. The radical workshop and the matrix size boxes ask for whole numbers, so a refused fraction there is right.

## Not covered

A box no test holds a right answer for is not in the table: the systems tool's linear-quadratic and three-plane views, and the points typed in the inequality view.

## The whole table

`ok` read as the same number, `NO` marked wrong, `·` the form does not fit that key.

| Tool | View | Box | decimal | 2.0 | .5 | spaces | + | 1/2 | 1 / 2 | editor fraction | 1 1/2 | − | −1/2 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| complexPlaneLab | operations | imaginary | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| complexPlaneLab | operations | real | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| contextInterpretation | builder | xValue | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| contextInterpretation | builder | yValue | ok | ok | · | ok | ok | NO | NO | NO | NO | · | · |
| contextInterpretation | guided | xValue | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| contextInterpretation | guided | yValue | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| dataModelingLab | correlation | r | ok | ok | ok | ok | ok | ok | ok | NO | · | · | · |
| dataModelingLab | exponentialFitPrediction | predictionX | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| dataModelingLab | full | predictionX | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| dataModelingLab | full | predictionY | ok | ok | ok | ok | ok | ok | ok | NO | ok | · | · |
| dataModelingLab | lineFit | predictionY | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| dataModelingLab | linearFitPrediction | predictionX | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| dataModelingLab | linearFitPrediction | predictionY | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| dataModelingLab | prediction | predictionX | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| dataModelingLab | prediction | predictionY | ok | ok | · | ok | ok | ok | ok | NO | ok | · | · |
| dataModelingLab | quadraticFit | a | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| dataModelingLab | quadraticFitPrediction | a | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| dataModelingLab | quadraticFitPrediction | b | ok | ok | ok | ok | ok | NO | NO | NO | · | · | · |
| dataModelingLab | quadraticFitPrediction | predictionX | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| dataModelingLab | quadraticFitPrediction | predictionY | ok | ok | · | ok | ok | ok | ok | NO | ok | · | · |
| dataModelingLab | squareRootFitPrediction | h | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| dataModelingLab | squareRootFitPrediction | k | ok | ok | · | ok | ok | NO | NO | NO | NO | · | · |
| dataModelingLab | squareRootFitPrediction | predictionX | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| dataModelingLab | squareRootFitPrediction | predictionY | ok | ok | · | ok | ok | ok | ok | NO | ok | · | · |
| exponentialLogBridge | composition | forwardAfterInverse | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| exponentialLogBridge | composition | inverseAfterForward | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| exponentialLogBridge | equivalentForms | expAnswer | ok | ok | ok | ok | ok | ok | ok | ok | · | · | · |
| exponentialLogBridge | equivalentForms | logAnswer | · | ok | · | ok | ok | ok | ok | ok | · | NO | ok |
| exponentialLogBridge | inverse | asymptote | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| exponentialLogBridge | inverse | inverseAnswer | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| exponentialLogBridge | solveExponential | exponentAnswer | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| exponentialLogBridge | solveExponential | xAnswer | ok | ok | · | ok | ok | ok | ok | ok | ok | · | · |
| exponentialLogBridge | solveLogarithmic | argumentAnswer | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| exponentialLogBridge | solveLogarithmic | xAnswer | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| functionInvestigation2 | features | anchorX | · | ok | · | ok | ok | NO | NO | NO | · | NO | NO |
| functionInvestigation2 | features | anchorY | · | ok | · | ok | ok | NO | NO | NO | · | NO | NO |
| functionInvestigation2 | features | horizontalAsymptote | · | ok | · | ok | ok | NO | NO | NO | · | NO | NO |
| functionInvestigation2 | features | verticalAsymptote | · | ok | · | ok | ok | NO | NO | NO | · | NO | NO |
| functionInvestigation2 | intercepts | xIntercepts | ok | ok | ok | ok | ok | NO | NO | NO | NO | NO | NO |
| functionInvestigation2 | intercepts | xIntercepts[list] | · | ok | · | ok | ok | NO | NO | NO | · | NO | NO |
| functionInvestigation2 | intercepts | yIntercept | ok | ok | · | ok | ok | NO | NO | NO | NO | NO | NO |
| functionOperationsLab | functionOperations | restrictions | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| functionOperationsLab | functionOperations | restrictions[list] | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| graphing | lineFeatures | intercept | ok | ok | · | ok | ok | NO | NO | NO | NO | NO | NO |
| graphing | lineFeatures | slope | ok | ok | ok | ok | ok | NO | NO | NO | · | NO | NO |
| inverseCompositionLab | composition | fogAnswer | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| inverseCompositionLab | composition | gofAnswer | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| inverseCompositionLab | composition | x | · | ok | · | ok | ok | NO | NO | NO | · | NO | NO |
| inverseCompositionLab | full | fogAnswer | ok | ok | ok | ok | ok | ok | ok | NO | ok | ok | ok |
| inverseCompositionLab | full | gofAnswer | ok | ok | ok | ok | ok | ok | ok | NO | ok | ok | ok |
| inverseCompositionLab | full | inverseAnswer | ok | ok | ok | ok | ok | ok | ok | NO | ok | ok | ok |
| inverseCompositionLab | full | x | ok | ok | ok | ok | ok | NO | NO | NO | · | NO | NO |
| inverseCompositionLab | inverse | inverseAnswer | ok | ok | ok | ok | ok | ok | ok | NO | ok | ok | ok |
| inverseCompositionLab | inverse | x | ok | ok | ok | ok | ok | NO | NO | NO | · | NO | NO |
| inverseCompositionLab | restriction | inverseAnswer | ok | ok | ok | ok | ok | ok | ok | NO | ok | ok | ok |
| inverseCompositionLab | restriction | x | ok | ok | ok | ok | ok | NO | NO | NO | · | NO | NO |
| linearTableWorkbench | constantRate | intervals.dx | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| linearTableWorkbench | constantRate | intervals.dy | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| linearTableWorkbench | constantRate | intervals.rate | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| linearTableWorkbench | deriveEquation | b | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| linearTableWorkbench | deriveEquation | intervals.dx | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| linearTableWorkbench | deriveEquation | intervals.dy | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| linearTableWorkbench | deriveEquation | intervals.rate | ok | ok | ok | ok | ok | ok | ok | NO | · | ok | ok |
| linearTableWorkbench | deriveEquation | m | ok | ok | ok | ok | ok | ok | ok | NO | · | ok | ok |
| linearTableWorkbench | repairValue | intervals.dx | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| linearTableWorkbench | repairValue | intervals.dy | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| linearTableWorkbench | repairValue | intervals.rate | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| linearTableWorkbench | repairValue | repairedValue | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| matrixLab | completeSystem | rows.coefficients | · | ok | · | ok | ok | ok | ok | ok | · | ok | ok |
| matrixLab | completeSystem | rows.constant | · | ok | · | ok | ok | ok | ok | ok | · | ok | ok |
| matrixLab | equation | A | · | ok | · | ok | ok | ok | ok | ok | · | ok | ok |
| matrixLab | equation | B | · | ok | · | ok | ok | ok | ok | ok | · | ok | ok |
| matrixLab | locate | dimensions.cols | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| matrixLab | locate | dimensions.rows | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| matrixLab | locate | targets.col | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| matrixLab | locate | targets.row | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| matrixLab | operate | dimensions.cols | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| matrixLab | operate | dimensions.rows | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| matrixLab | operate | entries | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| matrixLab | solve | A | · | ok | · | ok | ok | ok | ok | ok | · | ok | ok |
| matrixLab | solve | B | · | ok | · | ok | ok | ok | ok | ok | · | ok | ok |
| matrixLab | solve | inverse | ok | ok | · | ok | ok | ok | ok | ok | NO | ok | ok |
| matrixLab | solve | values | ok | ok | · | ok | ok | ok | ok | ok | NO | ok | ok |
| parabolaGeometryLab | equation | coefficient | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| parabolaGeometryLab | equidistance | directrixDistance | ok | ok | · | ok | ok | ok | ok | NO | ok | · | · |
| parabolaGeometryLab | equidistance | focusDistance | ok | ok | · | ok | ok | ok | ok | NO | ok | · | · |
| parabolaGeometryLab | features | directrix | ok | ok | · | ok | · | ok | ok | NO | ok | ok | ok |
| parabolaGeometryLab | features | focusX | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| parabolaGeometryLab | features | focusY | ok | ok | · | ok | ok | ok | ok | NO | ok | ok | ok |
| parabolaGeometryLab | features | latus | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| parabolaGeometryLab | fromGeometry | h | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| parabolaGeometryLab | fromGeometry | k | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| parabolaGeometryLab | fromGeometry | p | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| polynomialWorkshop | division | quotient[list] | · | ok | · | ok | ok | NO | NO | NO | · | ok | NO |
| polynomialWorkshop | division | remainder | · | ok | · | ok | ok | NO | NO | NO | · | ok | NO |
| polynomialWorkshop | factorQuadratic | p | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| polynomialWorkshop | factorQuadratic | q | · | ok | · | ok | · | ok | ok | NO | · | ok | ok |
| polynomialWorkshop | factorZero | value | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| polynomialWorkshop | multiplyArea | cells | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| polynomialWorkshop | multiplyArea | expanded[list] | · | ok | · | ok | ok | NO | NO | NO | · | ok | NO |
| polynomialWorkshop | synthetic | bottom | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| polynomialWorkshop | synthetic | middle | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| polynomialWorkshop | synthetic | root | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| polynomialWorkshop | synthetic | top | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| polynomialWorkshop | synthetic | value | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| radicalWorkshop | simplify | inside | · | NO | · | ok | ok | NO | NO | NO | · | · | · |
| radicalWorkshop | simplify | leftover | · | NO | · | ok | ok | NO | NO | NO | · | · | · |
| radicalWorkshop | simplify | outside | · | NO | · | ok | ok | NO | NO | NO | · | · | · |
| radicalWorkshop | simplify | perfect | · | NO | · | ok | ok | NO | NO | NO | · | · | · |
| radicalWorkshop | toExponent | base | · | NO | · | ok | ok | NO | NO | NO | · | · | · |
| radicalWorkshop | toExponent | coefficient | · | NO | · | ok | ok | NO | NO | NO | · | · | · |
| radicalWorkshop | toExponent | denominator | · | NO | · | ok | NO | NO | NO | NO | · | · | · |
| radicalWorkshop | toExponent | numerator | · | NO | · | ok | NO | NO | NO | NO | · | · | · |
| radicalWorkshop | toRadical | base | · | NO | · | ok | ok | NO | NO | NO | · | · | · |
| radicalWorkshop | toRadical | coefficient | · | NO | · | ok | ok | NO | NO | NO | · | · | · |
| radicalWorkshop | toRadical | index | · | NO | · | ok | NO | NO | NO | NO | · | · | · |
| radicalWorkshop | toRadical | power | · | NO | · | ok | NO | NO | NO | NO | · | · | · |
| regressionCalculator | data | table | ok | ok | ok | ok | ok | NO | NO | NO | NO | · | · |
| relationMapping | default | domainText[list] | ok | ok | ok | ok | ok | NO | NO | NO | · | ok | NO |
| relationMapping | default | fields.value | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| relationMapping | default | rangeText[list] | ok | ok | ok | ok | ok | 4/58 | 4/58 | 4/58 | · | ok | NO |
| relationshipModel | standalone | pointMeaning.xValue | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| relationshipModel | standalone | pointMeaning.yValue | · | ok | · | ok | ok | NO | NO | NO | · | · | · |
| relationshipModel | standalone | xStep | ok | 2/24 | ok | ok | 2/24 | NO | NO | NO | · | · | · |
| relationshipModel | standalone | yStep | ok | ok | · | ok | ok | NO | NO | NO | NO | · | · |
| representationBridge | linear | factoredForm.a | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| representationBridge | linear | factoredForm.c | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| representationBridge | linear | generalForm.b | · | ok | · | ok | · | ok | ok | NO | · | ok | ok |
| representationBridge | linear | generalForm.m | ok | ok | ok | ok | ok | ok | ok | NO | · | · | · |
| representationBridge | linear | studentSlope | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| representationBridge | linear | tableEvidence.dx | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| representationBridge | linear | tableEvidence.dy | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| representationBridge | linear | tableEvidence.rate | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| representationBridge | linearMultipleRepresentations | featureSlope | · | ok | · | ok | ok | ok | ok | ok | · | NO | NO |
| representationBridge | linearMultipleRepresentations | tableRows.x | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| representationBridge | linearMultipleRepresentations | tableRows.y | · | ok | · | ok | ok | ok | ok | ok | · | NO | NO |
| sequenceExplorer | analyze | changeAnswer | ok | ok | ok | ok | ok | ok | ok | NO | · | ok | ok |
| sequenceExplorer | analyze | termAnswer | ok | ok | ok | ok | ok | ok | ok | NO | · | ok | ok |
| sequenceExplorer | compare | difference | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| sequenceExplorer | fullBridge | changeAnswer | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| sequenceExplorer | fullBridge | recursiveFirst | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| sequenceExplorer | fullBridge | tableValues | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| sequenceExplorer | fullBridge | termAnswer | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| sequenceExplorer | missingTerm | termAnswer | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| sequenceExplorer | partialSum | lastTerm | ok | ok | ok | ok | ok | ok | ok | NO | · | · | · |
| sequenceExplorer | partialSum | sumAnswer | ok | ok | · | ok | ok | ok | ok | NO | ok | · | · |
| sequenceExplorer | ruleBridge | recursiveFirst | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| signSolutionAnalyzer | radicalSolve | candidates | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| signSolutionAnalyzer | radicalSolve | candidates[list] | · | ok | · | ok | · | ok | ok | NO | · | ok | ok |
| signSolutionAnalyzer | radicalSolve | finalAnswer | ok | ok | · | ok | ok | ok | ok | NO | ok | ok | ok |
| signSolutionAnalyzer | radicalSolve | isolated | · | ok | · | ok | ok | ok | ok | ok | · | ok | ok |
| signSolutionAnalyzer | radicalSolve | raised | · | ok | · | ok | ok | ok | ok | ok | · | ok | ok |
| signSolutionAnalyzer | radicalSolve | rows.left | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| signSolutionAnalyzer | radicalSolve | rows.right | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| systemsWorkspace | algebraic | verification.E1.left | · | ok | · | ok | ok | ok | ok | ok | · | ok | ok |
| systemsWorkspace | algebraic | verification.E1.right | · | ok | · | ok | ok | ok | ok | ok | · | ok | ok |
| systemsWorkspace | algebraic | verification.E2.left | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| systemsWorkspace | algebraic | verification.E2.right | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| systemsWorkspace | algebraic | verification.E3.left | · | ok | · | ok | ok | ok | ok | ok | · | · | · |
| systemsWorkspace | inequalities | build.constant | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| systemsWorkspace | inequalities | build.intercept | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| systemsWorkspace | inequalities | modelingEntries.coeffA | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| systemsWorkspace | inequalities | modelingEntries.coeffB | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| systemsWorkspace | inequalities | modelingEntries.constant | · | ok | · | ok | ok | ok | ok | NO | · | ok | ok |
| systemsWorkspace | linear | x | ok | ok | · | ok | ok | ok | ok | NO | ok | · | · |
| systemsWorkspace | linear | y | ok | ok | · | ok | ok | ok | ok | NO | ok | · | · |
| systemsWorkspace | matrix | x | ok | ok | · | ok | ok | ok | ok | NO | ok | · | · |
| systemsWorkspace | matrix | y | ok | ok | ok | ok | ok | ok | ok | NO | · | · | · |
| systemsWorkspace | matrix | z | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| systemsWorkspace | matrix3 | x | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| systemsWorkspace | matrix3 | y | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| systemsWorkspace | matrix3 | z | · | ok | · | ok | ok | ok | ok | NO | · | · | · |
| transformationsLab | anchor | anchorX | ok | ok | ok | ok | ok | ok | ok | NO | ok | ok | ok |
| transformationsLab | anchor | anchorY | ok | ok | ok | ok | ok | ok | ok | NO | ok | ok | ok |
| transformationsLab | describe | horizontalDistance | ok | ok | ok | ok | ok | ok | ok | NO | ok | · | · |
| transformationsLab | describe | horizontalScaleFactor | ok | ok | ok | ok | ok | ok | ok | NO | · | · | · |
| transformationsLab | describe | scaleFactor | ok | ok | ok | ok | ok | ok | ok | NO | ok | · | · |
| transformationsLab | describe | verticalDistance | ok | ok | ok | ok | ok | ok | ok | NO | ok | · | · |
| transformationsLab | identify | a | ok | ok | ok | ok | ok | NO | NO | NO | NO | NO | NO |
| transformationsLab | identify | b | ok | ok | ok | ok | ok | NO | NO | NO | · | NO | NO |
| transformationsLab | identify | h | ok | ok | ok | ok | ok | NO | NO | NO | NO | NO | NO |
| transformationsLab | identify | k | ok | ok | ok | ok | ok | NO | NO | NO | NO | NO | NO |
| transformationsLab | match | a | ok | ok | ok | ok | ok | NO | NO | NO | · | NO | NO |
| transformationsLab | match | b | ok | ok | ok | ok | ok | NO | NO | NO | · | NO | NO |
| transformationsLab | match | h | ok | ok | ok | ok | ok | NO | NO | NO | NO | NO | NO |
| transformationsLab | match | k | ok | ok | ok | ok | ok | NO | NO | NO | NO | NO | NO |
| transformationsLab | pointMap | mappedX | ok | ok | ok | ok | ok | ok | ok | NO | ok | ok | ok |
| transformationsLab | pointMap | mappedY | ok | ok | ok | ok | ok | ok | ok | NO | ok | ok | ok |
