# The fields a tool asks its question for

Many tools carry numbers of their own for a field the question leaves out. For
most fields that is right: a missing `h` is 0. For some it is not: a missing
base became 2, and the student was marked on a question nobody wrote.

This table lists every field each tool looked for and did not find, when every
complete question was drawn, graded and reviewed with each of its fields taken
out in turn (`tests/platform/helpers/toolFieldReads.mjs`). It is what the code
asked for, not what someone remembered. The same list is behind the count of
stored questions and behind the refusal (`functions/shared/toolQuestionData.mjs`).

`tests/platform/toolQuestionFields.test.mjs` fails when a tool asks for a field
with no row here, when a row is no longer asked for, and when a row says one
thing and the platform does another. **To add a field to a tool, add its row
and decide which of these it is:**

- **Refused.** The value has no agreed meaning. The import refuses the
  question, and with `refuseToolSamples` on no student is shown it or marked.
- **Refused when …** The same, but only in the case named.
- **Agreed.** Left out, it has one meaning everyone gives it.
- **The tool's pick.** Something to ask about, taken from inside the author's
  own numbers and shown to the student.
- **Another name.** An older or second spelling of a field that has its own row.
- **No default.** The tool has nothing to put there. Its own import check asks
  for the field.
- **Optional**, **Look only**, **Not data**, **Words**. Leaving it out changes no answer.

**All of these are about a field that is left out.** A number that is written
and cannot be read (`"1/2"`, `"abc"`, a typeset `"−3"`) is refused in every
field that is marked or drawn from, an agreed value or not: 0 or 1 would stand
in for a number the author did write. `"0.5"` is read. The Matrix Lab and
synthetic division read `"1/2"` as a fraction, so they keep it. A
family no engine knows (`"parabola"`, `"absoluteValue"`) is refused too. A window or a
step on the axes is not checked: nothing is marked by it.

`none` in the second column means that the tool's code gives no value where it
reads the field. Fields that only deliver a question (`variants`, `workflow`
and the like) are not listed.

## dataModelingLab

| field | default today | what the fix does |
|---|---|---|
| `causationSupported` | none | Agreed: left out, this part is not asked for. |
| `correlationTolerance` | `question.correlationTolerance ?? 0.03` | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `expectedModel` | `forced \|\| question.expectedModel \|\| best?.id \|\| 'linear'` | The tool's pick inside the author's own numbers: the model that fits the points best. |
| `exponentialATolerance` | none | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `exponentialBaseTolerance` | none | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `fitChallengeClicks` | none | Agreed: left out, this part is not asked for. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `interceptStep` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `interceptTolerance` | `question.interceptTolerance ?? plan.intercept.tolerance` | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `modelMetric` | `question.modelMetric \|\| 'rmse'` | Agreed: rmse. |
| `points` | `question?.points \|\| DATA_MODELING_DEFAULT_POINTS` | Refused. |
| `predictionTolerance` | `question.predictionTolerance ?? Math.max(0.5, Math.abs(expectedPrediction) * 0.08)` | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `predictionX` | `questionData.predictionX ?? defaultPredictionX` | The tool's pick inside the author's own numbers, and on the screen: the first whole number past the data. |
| `quadraticATolerance` | none | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `quadraticBTolerance` | none | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `quadraticCTolerance` | none | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `slopeStep` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `slopeTolerance` | `question.slopeTolerance ?? plan.slope.tolerance` | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `squareRootATolerance` | none | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `squareRootHTolerance` | none | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `squareRootKTolerance` | none | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `startingModel` | `questionData.startingModel \|\| {}` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `studentActions` | none | Agreed: left out, this part is not asked for. |
| `xAxisLabel` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `yAxisLabel` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |

## inverseCompositionLab

| field | default today | what the fix does |
|---|---|---|
| `allowInputChange` | none | Agreed: left out, this part is not asked for. |
| `f` | `question.f \|\| DEFAULT_INVERSE_LAB_F` | Refused. |
| `f.a` | `f.a ?? 1` | Refused when the function is a line written with `m` or `slope`; else agreed: 1. |
| `f.b` | none | Not used for the answer: seen only to refuse it, see `f.k`. |
| `f.base` | `spec.base ?? 2` | Refused. |
| `f.domain` | none | Optional: the whole domain. |
| `f.domain.max` | none | Optional: no end on that side. |
| `f.domain.min` | none | Optional: no end on that side. |
| `f.h` | `f.h ?? 0` | Refused when the function is a parabola written with `b` or `c`; else agreed: 0. |
| `f.inverseBranch` | none | Optional: the right branch of a parabola, which the screen names. |
| `f.k` | `f.k ?? 0` | Refused when the function is a line written with `b` or `intercept`, or a parabola with `b` or `c`; else agreed: 0. |
| `f.m` | none | Not used for the answer: seen only to refuse it, see `f.a`. |
| `f.slope` | none | Not used for the answer: seen only to refuse it, see `f.a`. |
| `f.type` | `f.type \|\| 'linear'` | Refused. |
| `g` | `question?.g \|\| DEFAULT_INVERSE_LAB_G` | Refused. |
| `g.a` | `spec.a ?? 1` | Refused when the function is a line written with `m` or `slope`; else agreed: 1. |
| `g.b` | none | Not used for the answer: seen only to refuse it, see `g.k`. |
| `g.base` | `spec.base ?? 2` | Refused. |
| `g.domain` | none | Optional: the whole domain. |
| `g.h` | `spec.h ?? 0` | Refused when the function is a parabola written with `b` or `c`; else agreed: 0. |
| `g.k` | `spec.k ?? 0` | Refused when the function is a line written with `b` or `intercept`, or a parabola with `b` or `c`; else agreed: 0. |
| `g.m` | none | Not used for the answer: seen only to refuse it, see `g.a`. |
| `g.slope` | none | Not used for the answer: seen only to refuse it, see `g.a`. |
| `g.type` | `spec.type \|\| 'linear'` | Refused. |
| `graph` | `questionData.graph \|\| { xMin:-8, xMax:8, yMin:-8, yMax:8 }` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `inverseBranch` | none | Optional: the right branch of a parabola, which the screen names. |
| `x` | `question?.x ?? 2` | The tool's pick inside the author's own numbers, and on the screen: x = 2. |

## systemsWorkspace

| field | default today | what the fix does |
|---|---|---|
| `allowStudentTestPoint` | `reasoningConfig.testPoint \|\| Boolean(teacherTestPoint) \|\| Boolean(question.allowStudent…` | Agreed: left out, this part is not asked for. |
| `answerFields` | none | Agreed: left out, this part is not asked for. |
| `ask` | none | Agreed: left out, this part is not asked for. |
| `askClassification` | none | Agreed: left out, this part is not asked for. |
| `askEfficiency` | none | Agreed: left out, this part is not asked for. |
| `askVertices` | none | Agreed: left out, this part is not asked for. |
| `equationLabels` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `equations` | none | Refused. |
| `exactSolution` | none | No default: worked out from the equations. |
| `expectedConstraints` | `question.expectedConstraints \|\| question.inequalities \|\| SYSTEMS_WORKSPACE_DEFAULTS.ine…` | Another name for `inequalities` in the building form; one of the two is refused when missing, read with it. |
| `graph` | `questionData.graph?.xMax ?? 8` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graph.xMax` | `bounds.xMax ?? 8` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graph.xMin` | `bounds.xMin ?? -6` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graph.yMax` | `bounds.yMax ?? 10` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graph.yMin` | `bounds.yMin ?? -4` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `inequalities` | `questionData.inequalities \|\| DEFAULT_INEQUALITIES` | Refused. |
| `inequalities[].A` | `finite(input.A) \|\| finite(input.B) \|\| finite(input.C)` | Refused when `B` or `C` is given. |
| `inequalities[].B` | `finite(input.A) \|\| finite(input.B) \|\| finite(input.C)` | Refused when `A` or `C` is given. |
| `inequalities[].C` | `finite(input.A) \|\| finite(input.B) \|\| finite(input.C)` | Refused when `A` or `B` is given. |
| `inequalities[].b` | `input.b ?? 0` | Refused. |
| `inequalities[].m` | `input.m ?? 0` | Refused. |
| `inequalities[].orientation` | none | Optional: the line is read from its numbers. |
| `inequalities[].relation` | `ineq.relation \|\| '>='` | Refused. |
| `inequalities[].x` | none | Refused when `orientation` is vertical. |
| `inequalities[].y` | none | Refused when `orientation` is horizontal. |
| `interaction` | none | Agreed: the lines are drawn and the student reads them. |
| `linearQuadratic` | `questionData.linearQuadratic \|\| DEFAULT_LINEAR_QUADRATIC` | Refused. |
| `linearQuadratic.line` | none | Refused. |
| `linearQuadratic.line.b` | `line.b ?? 0` | Refused. |
| `linearQuadratic.line.label` | `lines.some((line) => line?.label) \|\| functionLabels.some(Boolean) \|\| polylines.some((en…` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `linearQuadratic.line.m` | `line.m ?? 0` | Refused. |
| `linearQuadratic.line.reference` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `linearQuadratic.quadratic` | `config.quadratic.a??1` | Refused. |
| `linearQuadratic.quadratic.a` | `quadratic.a ?? 1` | Refused. |
| `linearQuadratic.quadratic.b` | `quadratic.b ?? 0` | Refused. |
| `linearQuadratic.quadratic.c` | `quadratic.c ?? 0` | Refused. |
| `matrix` | `questionData.matrix \|\| DEFAULT_MATRIX` | Refused. |
| `matrix.a11` | `matrix.a11 ?? 1` | Refused. |
| `matrix.a12` | `matrix.a12 ?? 0` | Refused. |
| `matrix.a13` | none | Refused when another number of the third row or column is given. |
| `matrix.a21` | `matrix.a21 ?? 0` | Refused. |
| `matrix.a22` | `matrix.a22 ?? 1` | Refused. |
| `matrix.a23` | none | Refused when another number of the third row or column is given. |
| `matrix.a31` | none | Refused when another number of the third row or column is given. |
| `matrix.a32` | none | Refused when another number of the third row or column is given. |
| `matrix.a33` | none | Refused when another number of the third row or column is given. |
| `matrix.b1` | `matrix.b1 ?? 0` | Refused. |
| `matrix.b2` | `matrix.b2 ?? 0` | Refused. |
| `matrix.b3` | none | Refused when another number of the third row or column is given. |
| `matrix.rows` | none | Refused. |
| `method` | `question?.method \|\| ''` | Agreed: the student chooses the method. |
| `modeling` | `question.modeling \|\| null` | Agreed: left out, this part is not asked for. |
| `reasoning` | `legacyAllOn \|\| Boolean(question.reasoning?.classifyRegion)` | Agreed: left out, this part is not asked for. |
| `reasoning.boundaryProbe` | none | Agreed: left out, this part is not asked for. |
| `reasoning.classifyRegion` | `legacyAllOn \|\| Boolean(question.reasoning?.classifyRegion)` | Agreed: left out, this part is not asked for. |
| `reasoning.testPoint` | none | Agreed: left out, this part is not asked for. |
| `reasoning.vertices` | none | Agreed: left out, this part is not asked for. |
| `requireVerification` | none | Agreed: left out, this part is asked for. |
| `snapStep` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `sourceConstraints` | `question.sourceConstraints \|\| question.inequalities \|\| SYSTEMS_WORKSPACE_DEFAULTS.inequ…` | Another name for `inequalities`, the words shown for them, read with it. |
| `spatialModel` | `question?.spatialModel?.kind \|\| ''` | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `studentActions` | none | Agreed: left out, this part is not asked for. |
| `studentBuild` | `legacyAllOn \|\| Boolean(question.studentBuild?.shading)` | Agreed: left out, this part is not asked for. |
| `studentBuild.boundary` | `legacyAllOn \|\| Boolean(question.studentBuild?.boundary)` | Agreed: left out, this part is not asked for. |
| `studentBuild.lineStyle` | `legacyAllOn \|\| Boolean(question.studentBuild?.lineStyle)` | Agreed: left out, this part is not asked for. |
| `studentBuild.rewrite` | none | Agreed: left out, this part is not asked for. |
| `studentBuild.shading` | `legacyAllOn \|\| Boolean(question.studentBuild?.shading)` | Agreed: left out, this part is not asked for. |
| `system` | `questionData.system \|\| DEFAULT_SYSTEM` | Refused. |
| `system.b1` | none | Refused. |
| `system.b2` | none | Refused. |
| `system.m1` | none | Refused. |
| `system.m2` | none | Refused. |
| `testPoint` | `question.testPoint \|\| null` | The tool's pick inside the author's own numbers, and on the screen: a point the tool marks on the region. |
| `testPoint.x` | none | Refused. |
| `testPoint.y` | none | Refused. |
| `variables` | none | Worked out from the equations. |
| `workspaceDifficulty` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |

## parabolaGeometryLab

| field | default today | what the fix does |
|---|---|---|
| `directrix` | `questionData.directrix \|\| {kind:'horizontal',value:-1}` | Refused. |
| `directrix.kind` | none | Refused. |
| `directrix.value` | none | Refused. |
| `focus` | `question.focus \|\| [2, 3]` | Refused. |
| `h` | `questionData.h??1` | Refused. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `k` | `questionData.k??0` | Refused. |
| `offset` | `question.offset ?? 4` | The tool's pick inside the author's own numbers, and on the screen: the point 4 to the side of the axis. |
| `orientation` | `question.orientation \|\| 'vertical'` | Agreed: x² = 4py, which opens up or down. |
| `p` | `questionData.p??2` | Refused. |
| `point` | `question.point \|\| P.floats` | The tool's pick inside the author's own numbers, and on the screen: a point on the parabola. |

## polynomialWorkshop

| field | default today | what the fix does |
|---|---|---|
| `ask` | none | Agreed: left out, this part is not asked for. |
| `candidateRoot` | `question.candidateRoot ?? DEFAULTS.factorZero.candidateRoot` | Refused. |
| `coefficients` | `question.coefficients \|\| DEFAULTS.factorZero.coefficients` | Refused. |
| `denominatorRoots` | `question.denominatorRoots \|\| DEFAULTS.rationalFeatures.denominatorRoots` | Refused. |
| `dividend` | `question.dividend \|\| DEFAULTS.division.dividend` | Refused. |
| `divisor` | `question.divisor \|\| DEFAULTS.division.divisor` | Refused. |
| `firstPolynomial` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `leadingCoefficient` | `question.leadingCoefficient ?? DEFAULTS.graphConnection.leadingCoefficient` | Agreed: 1. |
| `leftBinomial` | `question.leftBinomial \|\| DEFAULTS.multiplyArea.leftBinomial` | Refused. |
| `leftFactor` | none | Another name for `leftBinomial`, read with it. |
| `numeratorRoots` | `question.numeratorRoots \|\| DEFAULTS.rationalFeatures.numeratorRoots` | Refused. |
| `operation` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `rightBinomial` | `question.rightBinomial \|\| DEFAULTS.multiplyArea.rightBinomial` | Refused. |
| `rightFactor` | none | Another name for `rightBinomial`, read with it. |
| `roots` | `question.roots \|\| DEFAULTS.graphConnection.roots` | Refused. |
| `roots[].multiplicity` | `entry.multiplicity ?? 1` | Agreed: 1. |
| `roots[].root` | `targetRoot ?? roots[0].root` | Refused. |
| `secondPolynomial` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `targetRoot` | none | The tool's pick inside the author's own numbers, and on the screen: the first of the author's zeros. |
| `targetValue` | none | Agreed: left out, this part is not asked for. |

## signSolutionAnalyzer

| field | default today | what the fix does |
|---|---|---|
| `candidates` | `questionData.candidates \|\| [3,-15]` | Refused. |
| `denominatorFactors` | `question.denominatorFactors \|\| DEFAULT_DENOMINATOR` | Refused. |
| `denominatorFactors[].multiplicity` | `factor.multiplicity ?? 1` | Agreed: 1. |
| `denominatorFactors[].root` | none | Refused. |
| `factors` | `question.numeratorFactors \|\| question.factors` | Refused. |
| `factors[].multiplicity` | `factor.multiplicity ?? 1` | Agreed: 1. |
| `factors[].root` | none | Refused. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `numeratorFactors` | `question.numeratorFactors \|\| question.factors` | Another name for `factors`, read with it. |
| `numeratorFactors[].multiplicity` | `factor.multiplicity ?? 1` | Agreed: 1. |
| `numeratorFactors[].root` | none | Refused when the numerator is written as `numeratorFactors`. |
| `radicalEquation` | `question.radicalEquation \|\| DEFAULT_RADICAL` | Refused. |
| `radicalEquation.coefficient` | none | Agreed: 1. |
| `radicalEquation.index` | none | Agreed: a square root. |
| `radicalEquation.notation` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `radicalEquation.outside` | none | Agreed: 0. |
| `radicalEquation.radicand` | `spec.radicand?.m ?? 1` | Refused. |
| `radicalEquation.radicand.b` | `spec.radicand?.b ?? 0` | Refused when `m` is missing as well; else agreed: 0. |
| `radicalEquation.radicand.m` | `spec.radicand?.m ?? 1` | Refused when `b` is missing as well; else agreed: 1. |
| `radicalEquation.rhs` | `spec.rhs?.m ?? 0` | Refused. |
| `radicalEquation.rhs.b` | `spec.rhs?.b ?? 0` | Refused when `m` is missing as well; else agreed: 0. |
| `radicalEquation.rhs.m` | `spec.rhs?.m ?? 0` | Refused when `b` is missing as well; else agreed: 0. |
| `radicalEquation.tolerance` | `spec.tolerance ?? 1e-6` | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `radicalEquation.variable` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `relation` | `question.relation \|\| '>'` | Refused. |

## sequenceExplorer

| field | default today | what the fix does |
|---|---|---|
| `compareN` | `question.compareN ?? 7` | Refused. |
| `displayCount` | `question?.displayCount ?? 5` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `id` | `questionData?.id ?? questionData?.prompt ?? null` | Not data: which question this is. |
| `kind` | `question?.sequence?.kind \|\| question?.kind \|\| 'arithmetic'` | Another name for `sequence.kind`, read with it. |
| `left` | `question?.left?.kind \|\| 'arithmetic'` | Refused. |
| `left.change` | `spec.difference ?? spec.change ?? spec.commonDifference ?? 1` | Another name for `left.difference`, read with it. |
| `left.commonDifference` | `spec.difference ?? spec.change ?? spec.commonDifference ?? 1` | Another name for `left.difference`, read with it. |
| `left.difference` | `spec.difference ?? spec.change ?? spec.commonDifference ?? 1` | Refused. |
| `left.first` | `spec.first ?? 1` | Refused. |
| `left.kind` | `spec.kind \|\| fallbackKind` | Refused when neither it nor `difference` says the kind. |
| `leftLabel` | `question.leftLabel \|\| 'Sequence A'` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `missingIndex` | `question.missingIndex ?? 4` | Refused. |
| `notation` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `plotSnapStep` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `revealCompareTerm` | none | Agreed: left out, this part is not asked for. |
| `revealTargetTerm` | none | Agreed: left out, this part is not asked for. |
| `right` | `question?.right?.kind \|\| 'geometric'` | Refused. |
| `right.change` | `spec.ratio ?? spec.change ?? spec.commonRatio ?? 2` | Another name for `right.ratio`, read with it. |
| `right.commonRatio` | `spec.ratio ?? spec.change ?? spec.commonRatio ?? 2` | Another name for `right.ratio`, read with it. |
| `right.first` | `spec.first ?? 1` | Refused. |
| `right.kind` | `spec.kind \|\| fallbackKind` | Refused when neither it nor `ratio` says the kind. |
| `right.ratio` | `spec.ratio ?? spec.change ?? spec.commonRatio ?? 2` | Refused. |
| `rightLabel` | `question.rightLabel \|\| 'Sequence B'` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `sequence` | `question?.sequence?.kind \|\| question?.kind \|\| 'arithmetic'` | Refused. |
| `sequence.change` | `spec.ratio ?? spec.change ?? spec.commonRatio ?? 2` | Refused. |
| `sequence.commonDifference` | `spec.difference ?? spec.change ?? spec.commonDifference ?? 1` | Another name for `sequence.difference`, read with it. |
| `sequence.commonRatio` | `spec.ratio ?? spec.change ?? spec.commonRatio ?? 2` | Another name for `sequence.ratio`, read with it. |
| `sequence.difference` | `spec.difference ?? spec.change ?? spec.commonDifference ?? 1` | Refused. |
| `sequence.first` | `spec.first ?? 1` | Refused. |
| `sequence.kind` | `question?.sequence?.kind \|\| question?.kind \|\| 'arithmetic'` | Refused. |
| `sequence.ratio` | `spec.ratio ?? spec.change ?? spec.commonRatio ?? 2` | Refused. |
| `studentActions` | none | Agreed: left out, this part is not asked for. |
| `sumN` | `question.sumN ?? 6` | Refused. |
| `targetN` | `question.targetN ?? 8` | Refused. |

## complexPlaneLab

| field | default today | what the fix does |
|---|---|---|
| `exponent` | `question.exponent ?? 3` | Refused. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `operation` | `question.operation \|\| 'multiply'` | Refused. |
| `quadratic` | `question.quadratic?.a ?? 1` | Refused. |
| `quadratic.a` | `source?.a ?? 1` | Refused. |
| `quadratic.b` | `source?.b ?? 2` | Refused. |
| `quadratic.c` | `source?.c ?? 5` | Refused. |
| `quarterTurns` | `question.quarterTurns ?? 1` | Refused. |
| `w` | `question.w \|\| { re: -1, im: 2 }` | Refused. |
| `w.im` | `value.im ?? 0` | Refused. |
| `w.re` | `value.re ?? 0` | Refused. |
| `z` | `question.z \|\| { re: 2, im: 3 }` | Refused. |
| `z.im` | `value.im ?? 0` | Refused. |
| `z.re` | `value.re ?? 0` | Refused. |

## exponentialLogBridge

| field | default today | what the fix does |
|---|---|---|
| `a` | `question.a ?? 1` | Agreed: 1. |
| `base` | `question.base ?? 2` | Refused. |
| `equation` | `question.equation?.m ?? 2` | Refused. |
| `equation.base` | `equation.base ?? question.base ?? 2` | Refused. |
| `equation.c` | `equation.c ?? 1` | Refused. |
| `equation.m` | `equation.m ?? 2` | Refused. |
| `equation.result` | `equation.result ?? 2` | Refused. |
| `equation.rhs` | `equation.rhs ?? 16` | Refused. |
| `exponent` | `question.exponent ?? 3` | Refused. |
| `exponential` | `question.function \|\| question.exponential` | Another name for `function`, read with it. |
| `function` | `question.function \|\| question.exponential` | Refused. |
| `function.a` | `spec.a ?? 1` | Agreed: 1. |
| `function.b` | `spec.base ?? spec.b ?? 2` | Another name for `function.base`, read with it. |
| `function.base` | `spec.base ?? spec.b ?? 2` | Refused. |
| `function.h` | `spec.h ?? 0` | Agreed: 0. |
| `function.k` | `spec.k ?? 0` | Agreed: 0. |
| `function.type` | none | Agreed: exponential, the only family this tool has. |
| `h` | `question.h ?? 0` | Agreed: 0. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `inverseSeedX` | `question.inverseSeedX ?? x + 1` | The tool's pick inside the author's own numbers, and on the screen: one more than x. |
| `k` | `question.k ?? 0` | Agreed: 0. |
| `x` | `question.x ?? 2` | The tool's pick inside the author's own numbers, and on the screen: x = 2 or 1. |
| `y` | `question.y ?? defaultY` | The tool's pick inside the author's own numbers, and on the screen: worked out from x. |

## transformationsLab

| field | default today | what the fix does |
|---|---|---|
| `family` | `source.family \|\| source.function?.type \|\| source.type` | Refused. |
| `function` | `source.function \|\| source.target` | Refused. |
| `function.a` | `spec.a ?? 1` | Refused when the function is a line written with `m` or `slope`; else agreed: 1. |
| `function.b` | `spec.b ?? spec.inputScale ?? 1` | Agreed: 1, no horizontal scale. |
| `function.base` | `spec.base ?? 2` | Refused. |
| `function.h` | `spec.h ?? 0` | Refused when the function is a parabola written with `c`; else agreed: 0. |
| `function.inputScale` | `spec.b ?? spec.inputScale ?? 1` | Another name for `function.b`, read with it. |
| `function.k` | `spec.k ?? 0` | Refused when the function is a line written with `intercept`, or a parabola with `c`; else agreed: 0. |
| `function.type` | `source.family \|\| source.function?.type \|\| source.type` | Refused. |
| `graphBounds` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graphBounds.xMax` | `resolved.graphBounds.xMax ?? 7` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graphBounds.xMin` | `resolved.graphBounds.xMin ?? -7` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `id` | `questionData?.id ?? questionData?.prompt ?? null` | Not data: which question this is. |
| `includeHorizontalScale` | none | Agreed: left out, this part is not asked for. |
| `initial` | `source.initial?.a ?? (blankStart ? '' : 1)` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `initial.a` | `source.initial?.a ?? (blankStart ? '' : 1)` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `initial.b` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `initial.h` | `source.initial?.h ?? (blankStart ? '' : 0)` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `initial.k` | `source.initial?.k ?? (blankStart ? '' : 0)` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `parentPoint` | `source.parentPoint \|\| anchor.parentPoint` | The tool's pick inside the author's own numbers, and on the screen: the parent graph's own anchor. |
| `presentEnlarged` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `showTransformedGraph` | none | Agreed: shown. |
| `snapStep` | `questionData.snapStep \|\| 1` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `sourceLabel` | `questionData.sourceLabel \|\| 'General graph'` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `sourcePoints` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `target` | `source.function \|\| source.target` | Refused. |
| `target.a` | `spec.a ?? 1` | Refused when the target is a line written with `m` or `slope`; else agreed: 1. |
| `target.b` | `spec.b ?? spec.inputScale ?? 1` | Agreed: 1, no horizontal scale. |
| `target.base` | `spec.base ?? 2` | Refused. |
| `target.h` | `spec.h ?? 0` | Refused when the target is a parabola written with `c`; else agreed: 0. |
| `target.inputScale` | `spec.b ?? spec.inputScale ?? 1` | Another name for `target.b`, read with it. |
| `target.k` | `spec.k ?? 0` | Refused when the target is a line written with `intercept`, or a parabola with `c`; else agreed: 0. |
| `target.type` | `source.family \|\| source.function?.type \|\| source.type` | Agreed: the question's `family`. |

## representationMatch

| field | default today | what the fix does |
|---|---|---|
| `cardKinds` | none | Agreed: every kind the sets have. |
| `correctionAnswerId` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `correctionOptions` | `question.correctionOptions \|\| []` | Agreed: left out, this part is not asked for. |
| `correctionOptions[].id` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `correctionOptions[].label` | `correction.label ?? correction.text ?? correction.value` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `correctionOptions[].text` | `correction.label ?? correction.text ?? correction.value` | Another name for `correctionOptions[].label`, read with it. |
| `correctionOptions[].value` | `correction.label ?? correction.text ?? correction.value` | Another name for `correctionOptions[].label`, read with it. |
| `function` | `question?.function \|\| { type: 'quadratic', a: 1, h: 0, k: 0 }` | Refused. |
| `function.a` | `rawSpec?.a ?? 1` | Refused when the function is a line written with `m` or `slope`; else agreed: 1. |
| `function.base` | `rawSpec?.base ?? 2` | Refused. |
| `function.h` | `rawSpec?.h ?? 0` | Refused when the function is a parabola written with `b` or `c`; else agreed: 0. |
| `function.k` | `rawSpec?.k ?? 0` | Refused when the function is a line written with `b` or `intercept`, or a parabola with `b` or `c`; else agreed: 0. |
| `function.type` | `rawSpec?.type \|\| 'linear'` | Refused. |
| `graphBounds` | `question.graphBounds \|\| DEFAULT_LINEAR_GRAPH_BOUNDS` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `groupNoun` | `question.groupNoun \|\| ''` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `mismatchSetId` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `mixedSet` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `rows` | none | Refused. |
| `sets` | none | Refused. |
| `sets[].context` | `set?.context \|\| ''` | No default: the card shows a dash. |
| `sets[].equation` | `target?.equation \|\| '—'` | No default: the card shows a dash. |
| `sets[].factoredLinear` | none | Optional: that card is left out of the deck. |
| `sets[].graphSpec` | `item.graphSpec \|\| {}` | Refused. |
| `sets[].graphSpec.a` | `spec.a ?? 1` | Refused when the graph is a line written with `m` or `slope`; else agreed: 1. |
| `sets[].graphSpec.base` | `spec.base ?? 2` | Refused when the graph is an exponential or a logarithm. |
| `sets[].graphSpec.h` | `spec.h ?? 0` | Refused when the graph is a parabola written with `b` or `c`; else agreed: 0. |
| `sets[].graphSpec.k` | `spec.k ?? 0` | Refused when the graph is a line written with `b` or `intercept`, or a parabola with `b` or `c`; else agreed: 0. |
| `sets[].graphSpec.type` | `spec.type \|\| 'linear'` | Refused. |
| `sets[].id` | `question?.targetId \|\| sets[0]?.id` | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `sets[].label` | `set?.label \|\| ''` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `sets[].point` | none | Optional: that card is left out of the deck. |
| `sets[].pointSlope` | none | Optional: that card is left out of the deck. |
| `sets[].slope` | none | Optional: that card is left out of the deck. |
| `sets[].slopeIntercept` | none | Optional: that card is left out of the deck. |
| `sets[].standard` | none | Optional: that card is left out of the deck. |
| `sets[].table` | `target?.table \|\| '—'` | No default: the card shows a dash. |
| `sets[].xIntercept` | none | Optional: that card is left out of the deck. |
| `sets[].yIntercept` | none | Optional: that card is left out of the deck. |
| `targetId` | `question?.targetId \|\| sets[0]?.id` | The tool's pick inside the author's own numbers, and on the screen: the first of the author's sets. |
| `task` | none | Agreed: group the cards. |
| `tolerance` | `question.tolerance ?? 0.01` | Agreed: how close counts as right, worked out from the numbers or fixed. |

## functionInvestigation2

| field | default today | what the fix does |
|---|---|---|
| `function` | none | Refused. |
| `function.a` | none | Refused. |
| `function.base` | `spec.base ?? 2` | Refused. |
| `function.h` | none | Refused. |
| `function.k` | none | Refused. |
| `function.type` | none | Refused. |
| `graphBounds` | `questionData.graphBounds \|\| { xMin: -7, xMax: 9, yMin: -9, yMax: 9 }` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `left` | `question.left \|\| { type: 'linear', a: 1, h: 0, k: 0 }` | Refused. |
| `left.a` | `spec.a ?? 1` | Refused when the function is a line written with `m` or `slope`; else agreed: 1. |
| `left.base` | `spec.base ?? 2` | Refused. |
| `left.h` | `spec.h ?? 0` | Refused when the function is a parabola written with `b` or `c`; else agreed: 0. |
| `left.k` | `spec.k ?? 0` | Refused when the function is a line written with `b` or `intercept`, or a parabola with `b` or `c`; else agreed: 0. |
| `left.type` | `question.left \|\| { type: 'linear', a: 1, h: 0, k: 0 }` | Refused. |
| `right` | `question.right \|\| { type: 'quadratic', a: 1, h: 0, k: 0 }` | Refused. |
| `right.a` | `spec.a ?? 1` | Refused when the function is a line written with `m` or `slope`; else agreed: 1. |
| `right.base` | `spec.base ?? 2` | Refused when the function is an exponential or a logarithm. |
| `right.h` | `spec.h ?? 0` | Refused when the function is a parabola written with `b` or `c`; else agreed: 0. |
| `right.k` | `spec.k ?? 0` | Refused when the function is a line written with `b` or `intercept`, or a parabola with `b` or `c`; else agreed: 0. |
| `right.type` | `question.right \|\| { type: 'quadratic', a: 1, h: 0, k: 0 }` | Refused. |
| `x` | `question.x ?? 2` | Refused. |

## graphing2

| field | default today | what the fix does |
|---|---|---|
| `constructionPolicy` | `question.constructionPolicy \|\| {}` | Agreed: the line is marked, however it was drawn. |
| `factored` | none | Refused. |
| `factored.a` | none | Refused. |
| `factored.c` | none | Refused. |
| `givenPoints` | `questionData.givenPoints \|\| []` | Refused. |
| `graphBounds` | `question.graphBounds \|\| TOOL_BOUNDS` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graphBounds.equalUnits` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graphBounds.xMax` | `{ ...GRAPHING2_DEFAULT_BOUNDS, ...(bounds \|\| {}) }` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graphBounds.xMin` | `{ ...GRAPHING2_DEFAULT_BOUNDS, ...(bounds \|\| {}) }` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graphBounds.yMax` | `{ ...GRAPHING2_DEFAULT_BOUNDS, ...(bounds \|\| {}) }` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graphBounds.yMin` | `{ ...GRAPHING2_DEFAULT_BOUNDS, ...(bounds \|\| {}) }` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `id` | `questionData?.id ?? questionData?.prompt ?? null` | Not data: which question this is. |
| `line` | none | Refused. |
| `line.b` | none | Refused. |
| `line.m` | none | Refused. |
| `line.x` | none | Optional: the line is vertical when it is given. |
| `lineReadout` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `orientation` | none | Refused. |
| `point` | `question.point \|\| [0, 0]` | Refused. |
| `presentEnlarged` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `referenceLine` | none | Agreed: left out, this part is not asked for. |
| `slope` | none | Refused. |
| `snapStep` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `standard` | none | Refused. |
| `standard.A` | none | Refused. |
| `standard.B` | none | Refused. |
| `standard.C` | none | Refused. |
| `tolerance` | `question?.tolerance ?? DEFAULT_CONSTRUCTION_TOLERANCE` | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `value` | none | Refused. |

## stepAlgebra2

| field | default today | what the fix does |
|---|---|---|
| `equation` | `question.equation \|\| LEGACY_SOLVER_DEFAULT_EQUATION` | Refused. |
| `equation.a` | none | Refused. |
| `equation.b` | none | Refused. |
| `equation.c` | none | Refused. |
| `equationAscii` | none | Another name for `equation`, read with it. |
| `equationLatex` | none | Another name for `equation`, read with it. |
| `equationText` | none | Another name for `equation`, read with it. |
| `feedbackTiming` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `initialEquation` | none | Another name for `equation`, read with it. |
| `leftExpression` | none | Another name for `equation`, read with it. |
| `mode` | none | Agreed: solve the equation. |
| `rightExpression` | none | Another name for `equation`, read with it. |
| `standard` | none | Another name for `equation`, for a line, read with it. |
| `standard.A` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `standard.B` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `standard.C` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `targetForm` | `questionData.targetForm \|\| 'slopeIntercept'` | Agreed: slope-intercept form, which the screen asks for. |
| `workspaceDifficulty` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |

## regressionCalculator

| field | default today | what the fix does |
|---|---|---|
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `points` | `question.sourceData \|\| question.points` | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `requireInterpretation` | none | Agreed: left out, this part is asked for. |
| `sourceData` | `question.sourceData \|\| question.points` | Another name for `points`, read with it. |
| `sourceGraphBounds` | `questionData.sourceGraphBounds \|\| boundsFor(source)` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `sourceMode` | none | Agreed: left out, this part is not asked for. |

## functionOperationsLab

| field | default today | what the fix does |
|---|---|---|
| `composeOrder` | none | Agreed: f(g(x)), which the screen writes. |
| `f` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `f.a` | `spec.a ?? spec.m ?? 1` | Agreed: 1. |
| `f.b` | `spec.k ?? spec.b ?? 0` | Another name for `f.k`, read with it. |
| `f.coefficients` | none | Another name for `a`, `h` and `k`, read with it. |
| `f.family` | `spec.type \|\| spec.family \|\| ''` | Another name for `f.type`, read with it. |
| `f.h` | `spec.h ?? 0` | Agreed: 0. |
| `f.k` | `spec.k ?? spec.b ?? 0` | Agreed: 0. |
| `f.m` | `spec.a ?? spec.m ?? 1` | Another name for `f.a`, read with it. |
| `f.type` | `spec.type \|\| spec.family \|\| ''` | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `g` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `g.a` | `spec.a ?? spec.m ?? 1` | Agreed: 1. |
| `g.b` | `spec.k ?? spec.b ?? 0` | Another name for `g.k`, read with it. |
| `g.coefficients` | none | Another name for `a`, `h` and `k`, read with it. |
| `g.family` | `spec.type \|\| spec.family \|\| ''` | Another name for `g.type`, read with it. |
| `g.h` | `spec.h ?? 0` | Agreed: 0. |
| `g.k` | `spec.k ?? spec.b ?? 0` | Agreed: 0. |
| `g.m` | `spec.a ?? spec.m ?? 1` | Another name for `g.a`, read with it. |
| `g.type` | `spec.type \|\| spec.family \|\| ''` | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `operations` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `restrictions` | none | Agreed: left out, this part is not asked for. |

## solutionReview2

| field | default today | what the fix does |
|---|---|---|
| `attemptFeedback` | none | Words to read. This tool marks nothing. |
| `familyId` | none | Words to read. This tool marks nothing. |
| `familyInstance` | `text(question?.familyInstance?.familyId) \|\| text(question?.questionFamily?.id) \|\| text(…` | Words to read. This tool marks nothing. |
| `misconceptions` | none | Words to read. This tool marks nothing. |
| `mode` | none | Words to read. This tool marks nothing. |
| `solutionReview` | none | Words to read. This tool marks nothing. |
| `solutionSteps` | `reviewData.steps \|\| questionData.solutionSteps \|\| [ 'Identify what the question is actu…` | Words to read. This tool marks nothing. |
| `supportHints` | none | Words to read. This tool marks nothing. |

## intervalNumberLine

| field | default today | what the fix does |
|---|---|---|
| `ask` | none | Agreed: left out, this part is not asked for. |
| `autoViewport` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `inequalityText` | none | No default: the words above the number line. |
| `intervals` | none | No default. With none, the grader refuses to mark (no-answer-key). |
| `intervals[].from` | `raw.min ?? raw.from ?? raw.lower` | Another name for `min`, read with it. |
| `intervals[].lower` | `raw.min ?? raw.from ?? raw.lower` | Another name for `min`, read with it. |
| `intervals[].max` | `raw.max ?? raw.to ?? raw.upper` | Optional: no end on that side. |
| `intervals[].maxClosed` | none | Agreed: an open end; the count lists it to look at. |
| `intervals[].min` | `raw.min ?? raw.from ?? raw.lower` | Optional: no end on that side. |
| `intervals[].minClosed` | none | Agreed: an open end; the count lists it to look at. |
| `intervals[].to` | `raw.max ?? raw.to ?? raw.upper` | Another name for `max`, read with it. |
| `intervals[].upper` | `raw.max ?? raw.to ?? raw.upper` | Another name for `max`, read with it. |
| `max` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `min` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `mode` | `mode \|\| question?.mode` | Agreed: the number line. |
| `presentEnlarged` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `snapStep` | `questionData.snapStep ?? questionData.step` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `step` | `questionData.snapStep ?? questionData.step` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `variable` | `question.variable \|\| 'x'` | Look only: a label, a window, a step or a color. Nothing is marked by it. |

## relationMapping

| field | default today | what the fix does |
|---|---|---|
| `answerFields` | none | Agreed: left out, this part is not asked for. |
| `ask` | none | Agreed: left out, this part is not asked for. |
| `domainLabel` | `questionData.domainLabel \|\| 'Domain (x)'` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `pairs` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `pairs[].x` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `pairs[].y` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `plotEntryMode` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `rangeLabel` | `questionData.rangeLabel \|\| 'Range (y)'` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `showGivenRelation` | none | Agreed: shown. |

## openSortBoard

| field | default today | what the fix does |
|---|---|---|
| `hints` | `questionData.hints \|\| (controlled ? [ 'Use the category definitions as tests. A card sh…` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `items` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `items[].graphSpec` | none | Optional: a card may be words, points, a table or a graph. |
| `items[].id` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `items[].label` | `text(item?.label) \|\| text(item?.id) \|\| text(fallbackId)` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `items[].points` | none | Optional: a card may be words, points, a table or a graph. |
| `items[].table` | none | Optional: a card may be words, points, a table or a graph. |
| `items[].text` | none | Optional: a card may be words, points, a table or a graph. |
| `maxGroups` | `question?.maxGroups \|\| 5` | Agreed: 5. |
| `minGroups` | `question?.minGroups \|\| 2` | Agreed: 2. |
| `mode` | none | Agreed: the open sort. |
| `rationaleMinLength` | `question?.rationaleMinLength ?? 12` | Agreed: 12 characters. |
| `requireGroupNames` | none | Agreed: left out, this part is asked for. |
| `requireRationale` | none | Agreed: left out, this part is asked for. |
| `validSchemes` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `validSchemes[].groups` | `scheme.groups \|\| []` | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `validSchemes[].groups[].itemIds` | `group.itemIds \|\| []` | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `validSchemes[].groups[].items` | `group?.itemIds \|\| group?.items \|\| []` | Another name for `itemIds`, read with it. |
| `validSchemes[].groups[].label` | `group.label \|\| 'Group'` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `validSchemes[].label` | `scheme.label \|\| `Valid sort ${index + 1}`` | Look only: a label, a window, a step or a color. Nothing is marked by it. |

## constraintFunctionBuilder

| field | default today | what the fix does |
|---|---|---|
| `allowedFamilies` | `question?.allowedFamilies \|\| BUILDER_FAMILIES` | Agreed: every family the tool has. |
| `authoredPrompt` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `constraints` | `question.constraints \|\| []` | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `constraints[].id` | `constraint.id \|\| kind` | Not data: which one this is. |
| `constraints[].kind` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `constraints[].label` | `constraint.label \|\| ({ family: 'Function family', continuity: 'Continuous or discrete',…` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `constraints[].value` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `graph` | `questionData.graph \|\| { xMin: -8, xMax: 8, yMin: -8, yMax: 8 }` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graph.xMax` | `bounds.xMax ?? 8` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graph.xMin` | `bounds.xMin ?? -8` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graph.yMax` | `bounds.yMax ?? 8` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graph.yMin` | `bounds.yMin ?? -8` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `hints` | `questionData.hints \|\| DEFAULT_HINTS` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `initialModel` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |

## linearTableWorkbench

| field | default today | what the fix does |
|---|---|---|
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `requiredComparisons` | `Number(question.requiredComparisons) \|\| 3` | Agreed: 3. |
| `rows` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `rows[].x` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `rows[].y` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `xAxisLabel` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `yAxisLabel` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |

## expressionMeaning

| field | default today | what the fix does |
|---|---|---|
| `choiceBanks` | none | The tool's pick: the choices are the author's own answers. |
| `choiceBanks.contextMeanings` | none | The tool's pick: the choices are the author's own answers. |
| `choiceBanks.mathRoles` | none | The tool's pick: the choices are the author's own answers. |
| `choiceBanks.units` | none | The tool's pick: the choices are the author's own answers. |
| `expressions` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `expressions[].contextMeaning` | none | Agreed: left out, this part is not asked for. |
| `expressions[].expression` | `expr?.expression \|\| expr?.id` | Another name for `id`, read with it. |
| `expressions[].id` | `assignments[expr.id] \|\| {}` | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `expressions[].mathRole` | none | Agreed: left out, this part is not asked for. |
| `expressions[].unit` | none | Agreed: left out, this part is not asked for. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `mode` | `mode \|\| question?.mode` | Agreed: every meaning asked for. |

## representationBridge

| field | default today | what the fix does |
|---|---|---|
| `context` | `question.context \|\| {}` | Agreed: left out, this part is not asked for. |
| `context.inputLabel` | none | Agreed: left out, this part is not asked for. |
| `context.inputUnit` | none | Agreed: left out, this part is not asked for. |
| `context.outputLabel` | none | Agreed: left out, this part is not asked for. |
| `context.outputUnit` | none | Agreed: left out, this part is not asked for. |
| `context.rateMeaning` | none | Agreed: left out, this part is not asked for. |
| `context.rateUnit` | none | Agreed: left out, this part is not asked for. |
| `context.yInterceptMeaning` | none | Agreed: left out, this part is not asked for. |
| `context.zeroMeaning` | none | Agreed: left out, this part is not asked for. |
| `domain` | `question.domain \|\| context.domain` | Agreed: left out, this part is not asked for. |
| `feedbackTiming` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graphBounds` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graphBounds.xMax` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graphBounds.xMin` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graphBounds.yMax` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `graphBounds.yMin` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `interactionMode` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `process` | none | Agreed: left out, this part is not asked for. |
| `requiredCards` | none | Agreed: every card. |
| `requiredComparisons` | `Number(question.requiredComparisons) \|\| 3` | Agreed: 3. |
| `requiredStages` | none | Agreed: every stage. |
| `snapStep` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `source` | `question.source \|\| {}` | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `source.b` | `canonicalFacts.canonicalLine?.b ?? source.b` | Another name for `source.rows`: the line is worked out from the table, read with it. |
| `source.context` | `source?.context \|\| question.context \|\| null` | Another name for `context`, read with it. |
| `source.equation` | none | Another name for `source.rows`: the line is worked out from the table, read with it. |
| `source.kind` | `GIVEN_CARD_BY_KIND[question.source?.kind] \|\| null` | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `source.m` | `canonicalFacts.canonicalLine?.m ?? source.m` | Another name for `source.rows`: the line is worked out from the table, read with it. |
| `source.point` | `canonicalFacts.sourcePoint \|\| readSourcePoints(source.point != null ? [source.point] : …` | Another name for `source.rows`: the line is worked out from the table, read with it. |
| `source.points` | `readSourcePoints(source.points) \|\| []` | Another name for `source.rows`, read with it. |
| `source.rows` | `readSourceTableRows(source.rows) \|\| []` | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `source.rows[].x` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `source.rows[].y` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `tolerance` | `question.tolerance ?? 0.12` | Agreed: how close counts as right, worked out from the numbers or fixed. |
| `xAxisLabel` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `yAxisLabel` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |

## matrixLab

| field | default today | what the fix does |
|---|---|---|
| `askDefined` | none | Agreed: left out, this part is asked for. |
| `askDimensions` | none | Agreed: left out, this part is asked for. |
| `askInverse` | none | Agreed: left out, this part is not asked for. |
| `buildEquation` | none | Agreed: asked for when there is a system. |
| `decisionWeight` | none | Agreed: an equal share of the score. |
| `equations` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `fillResult` | none | Agreed: left out, this part is asked for. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `judgeInverse` | none | Agreed: left out, this part is not asked for. |
| `justifySingular` | none | Agreed: left out, this part is not asked for. |
| `left` | none | The tool's pick inside the author's own numbers, and on the screen: the first matrix the author named; the count lists it to look at. |
| `matrices` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `matrices.A.caption` | `text(source.caption).trim() \|\| null` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `matrices.A.colLabels` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `matrices.A.colTitle` | `text(source.colTitle).trim() \|\| null` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `matrices.A.rowLabels` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `matrices.A.rowTitle` | `text(source.rowTitle).trim() \|\| null` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `matrices.A.rows` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `matrices.B.caption` | `text(source.caption).trim() \|\| null` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `matrices.B.colLabels` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `matrices.B.colTitle` | `text(source.colTitle).trim() \|\| null` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `matrices.B.rowLabels` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `matrices.B.rowTitle` | `text(source.rowTitle).trim() \|\| null` | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `matrices.B.rows` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `matrix` | none | The tool's pick inside the author's own numbers, and on the screen: the first matrix the author named. |
| `operation` | none | Agreed: a product, which the screen writes as A · B; the count lists it to look at. |
| `resultName` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `right` | none | The tool's pick inside the author's own numbers, and on the screen: the second matrix the author named; the count lists it to look at. |
| `showEquations` | none | Agreed: shown. |
| `showExpansion` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `startFrom` | none | Optional: the student starts from an empty equation. |
| `targets` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `targets[].classification` | none | Agreed: left out, this part is not asked for. |
| `targets[].col` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `targets[].description` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `targets[].id` | `text(target?.id).trim() \|\| `target-${index + 1}`` | Not data: which one this is. |
| `targets[].kind` | none | Agreed: an entry. |
| `targets[].label` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `targets[].row` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `technology` | none | Agreed: the mode's own calculator buttons. |
| `technology.operations` | none | Agreed: the mode's own calculator buttons. |
| `variableMeanings` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `variables` | none | Worked out from the equations. |

## radicalWorkshop

| field | default today | what the fix does |
|---|---|---|
| `assumePositive` | none | Agreed: left out, this part is not asked for. |
| `base` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `coefficient` | none | Agreed: 1. |
| `denominator` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `factorStep` | none | Agreed: left out, this part is not asked for. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `index` | none | Agreed: a square root; the count lists it to look at. |
| `numerator` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `power` | none | Agreed: 1; the count lists it to look at. |
| `powerPlacement` | none | Agreed: inside the radical. |
| `radical` | none | Another name for `index`, `base` and `power`, read with it. |
| `radicalForm` | none | Another name for `index`, `base` and `power`, read with it. |
| `radicand` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `rationalExponent` | none | Another name for `numerator` and `denominator`, read with it. |
| `reduceExponent` | none | Agreed: left out, this part is not asked for. |

## responseFormats

| field | default today | what the fix does |
|---|---|---|
| `acceptedPlacements` | none | Another name for `boxes[].correctTile`, read with it. |
| `boxes` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `boxes[].correctTile` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `boxes[].correctTiles` | none | Another name for `boxes[].correctTile`, read with it. |
| `boxes[].id` | `clean(source.id) \|\| String(index + 1)` | Not data: which one this is. |
| `boxes[].label` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `columns` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `correctChoices` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `dropdowns` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `dropdowns[].correctOption` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `dropdowns[].id` | `clean(source.id) \|\| String(index + 1)` | Not data: which one this is. |
| `dropdowns[].label` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `dropdowns[].options` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `hints` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `lines` | none | Another name for `sentence`, read with it. |
| `options` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `partialCredit` | none | Agreed: all or nothing. |
| `presentation` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `questionInstanceId` | `questionData?.questionInstanceId \|\| questionData?.questionId \|\| questionData?.id \|\| que…` | Not data: which question this is. |
| `reuseTiles` | none | Agreed: each tile is used once. |
| `rowHeader` | none | Look only: a label, a window, a step or a color. Nothing is marked by it. |
| `rows` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `rows[].correctColumn` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `rows[].id` | `clean(source.id) \|\| `r${index + 1}`` | Not data: which one this is. |
| `rows[].label` | `source.label ?? source.text ?? ''` | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `rows[].text` | `source.label ?? source.text ?? ''` | Another name for `rows[].label`, read with it. |
| `selectCount` | none | Agreed: the number of right answers. |
| `sentence` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |
| `sentences` | none | Another name for `sentence`, read with it. |
| `shuffleOptions` | none | Agreed: left out, this part is not asked for. |
| `template` | none | Another name for `sentence`, read with it. |
| `tiles` | none | No default. Its own import check asks for it, and with nothing there no answer can be right. |

## graph.functions[] (a picture beside any question)

| field | default today | what the fix does |
|---|---|---|
| `a` | `spec.a ?? 1` | Agreed: 1. |
| `b` | `spec.b ?? 0` | Agreed: 0. |
| `base` | `spec.base ?? 2` | Refused when the function is an exponential or a logarithm. |
| `c` | `spec.c ?? 0` | Agreed: 0. |
| `domain` | `spec.domain \|\| spec.restrictedDomain \|\| {}` | Optional: the whole domain. |
| `h` | `spec.h ?? 0` | Agreed: 0. |
| `k` | `spec.k ?? 0` | Agreed: 0. |
| `kind` | `spec.type \|\| spec.kind \|\| 'line'` | Another name for `type`, read with it. |
| `m` | `spec?.m ?? 1` | Refused when the line has `a`, `slope`, `h` or `k` instead; else agreed: 1. |
| `restrictedDomain` | `spec.domain \|\| spec.restrictedDomain \|\| {}` | Another name for `domain`, read with it. |
| `type` | `spec.type \|\| spec.kind \|\| 'line'` | Refused when there is no `kind`, `m` or `b` either; else agreed: a line. |

## graph questions (functionGraph, graphAnalysis, functionInvestigation, graphStory)

| field | default today | what the fix does |
|---|---|---|
| `functionSpec` | none | No default: nothing is drawn, and no answer can be right. Pre-Flight asks for a drawing (semanticValidation.js). |
| `functionSpec.a` | `spec.a ?? 1` | Refused when a line is written with `slope`; else agreed: 1. |
| `functionSpec.b` | `spec.base ?? spec.b ?? 2` | Another name for `functionSpec.k` for a line, or `functionSpec.base`, read with it. |
| `functionSpec.base` | `spec.base ?? spec.b ?? 2` | Refused when the function is an exponential or a logarithm, and `b` is not given either. |
| `functionSpec.domain` | `spec.domain \|\| spec.restrictedDomain \|\| {}` | Optional: the whole domain. |
| `functionSpec.expression` | none | Refused when the type is `expression`: nothing would be drawn. |
| `functionSpec.h` | `spec.h ?? 0` | Refused when a parabola is written with `b` or `c`; else agreed: 0. |
| `functionSpec.k` | `spec.k ?? 0` | Refused when a line is written with `intercept`, or a parabola with `b` or `c`; else agreed: 0. |
| `functionSpec.m` | `spec.m ?? spec.a ?? 1` | Another name for `functionSpec.a`, for a line, read with it. |
| `functionSpec.restrictedDomain` | `spec.domain \|\| spec.restrictedDomain \|\| {}` | Another name for `functionSpec.domain`, read with it. |
| `functionSpec.type` | none | Refused when nothing says the family: nothing would be drawn. |
| `functionSpec.variable` | none | Agreed: x. |
