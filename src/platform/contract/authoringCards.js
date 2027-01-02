/*
 * ONE CARD FOR EACH THING A STUDENT CAN BE ASKED TO DO (slice A3 of
 * docs/plans/2026-12-22-built-in-ai-design.md).
 *
 * The AI's instructions listed 63 actions by name and said nothing more, so an AI had to guess the fields. A card says
 * what the student does, what the author must supply, and shows one small correct example. authoringContract.js builds
 * the "How to write each action" section from these cards; nobody edits that section by hand.
 *
 *   actions    the studentActions names this card explains. Several share a card only when they take the same fields.
 *   does       what the student does.
 *   supply     what the author must give, and any limit.
 *   example    one question, without its standard, dok and difficultyBand (every question needs those; the section says so).
 *   courses    the courses it suits. Left out: every course.
 *   with       another action these need beside them. The example is built with it, and the card shows it.
 *
 * tests/platform/authoringCards.test.mjs builds every example with the real compiler, once for each action on the card,
 * marks a right and a wrong answer with the real grader, and checks that every number in the example matters.
 *
 * To add an action: add it to a card here, and its student work to tests/platform/fixtures/authoringCardWork.mjs.
 * Pure.
 */
const HIGH_SCHOOL = Object.freeze(['algebra1', 'algebra2']);
const ALGEBRA_2 = Object.freeze(['algebra2']);

/** The switch, on as shipped. Off: the AI gets the instructions without the cards, as they were, letter for letter. */
export const AUTHORING_CARDS = true;

export const ACTION_CARDS = Object.freeze([
  /* ------------------------------------------------------------ graphs */
  {
    actions: ['analyzeDomain', 'analyzeRange', 'analyzeIncreasing', 'analyzeDecreasing', 'analyzeConstant', 'analyzePositive', 'analyzeNegative', 'findXIntercepts'],
    does: 'Reads a displayed graph and states the feature asked for.',
    supply: '`function`. MathMaster draws the graph and works out the answers. Name one action for each feature you ask about.',
    example: { prompt: 'Use the graph of f. State the feature asked for.', function: { family: 'quadratic', a: 1, h: 1, k: -4 } },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['stateDomain', 'stateRange', 'findZeros', 'findAxisOfSymmetry'],
    with: ['readGraph'],
    does: 'Reads a displayed graph one step at a time. MathMaster first asks whether the feature is there, then where it is.',
    supply: '`function`, and the key: `xIntercepts` for `findZeros` (points, or "none"), `axisOfSymmetry` for `findAxisOfSymmetry`. Without the key, the step is not marked. These four work only together with `readGraph`.',
    example: { prompt: 'Use the graph of f.', function: { family: 'quadratic', a: 1, h: 1, k: -4 }, xIntercepts: [[-1, 0], [3, 0]], axisOfSymmetry: 'x = 1' },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['findAsymptote'],
    with: ['readGraph'],
    does: 'Writes the equation of a graph\'s horizontal asymptote.',
    supply: '`function`, exponential, and `asymptote` as an equation. It works only together with `readGraph`.',
    example: { prompt: 'Use the graph of f.', function: { family: 'exponential', a: 3, base: 2, h: 0, k: -4 }, asymptote: 'y = -4' },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['investigateFunction'],
    does: 'Finds the key point of a function from its equation: a vertex, a corner or a starting point.',
    supply: '`function`.',
    example: { prompt: 'Find the vertex of f(x) = −(x + 2)² + 5.', function: { family: 'quadratic', a: -1, h: -2, k: 5 } },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['analyzeTransformations'],
    does: 'Says how a graph was moved and stretched from its parent function, as a, h and k.',
    supply: '`function` with a, h and k.',
    example: { prompt: 'Compare f(x) = 3(x − 4)² + 2 with its parent function. Find a, h and k.', function: { family: 'quadratic', a: 3, h: 4, k: 2 } },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['constructLine'],
    does: 'Plots two points to graph a line.',
    supply: '`line` with m and b.',
    example: { prompt: 'Graph y = 2x − 3.', line: { m: 2, b: -3 } },
  },
  {
    actions: ['compareGraphs'],
    does: 'Compares two or more graphs and chooses an answer for each part.',
    supply: '`graphs`, each with an id, a label and a `functionSpec`; and `fields`, each with an id, a label, type "choice", its options and its answer.',
    example: {
      prompt: 'Compare the two graphs.',
      graphs: [
        { id: 'g1', label: 'Graph 1', functionSpec: { family: 'linear', a: 2, k: 1 } },
        { id: 'g2', label: 'Graph 2', functionSpec: { family: 'linear', a: -1, k: 4 } },
      ],
      fields: [{ id: 'falls', label: 'Which graph falls from left to right?', type: 'choice', options: ['Graph 1', 'Graph 2'], answer: 'Graph 2' }],
    },
  },
  {
    actions: ['matchGraphsToStories'],
    does: 'Matches each story to its graph.',
    supply: '`scenarios` with ids, `graphs` with ids, and `correctMatches` from each scenario id to its graph id.',
    example: {
      prompt: 'Match each story to its graph.',
      scenarios: [{ id: 's1', description: 'A tank holds 1 gallon and gains 2 gallons each minute.' }, { id: 's2', description: 'A candle is 4 inches tall and loses 1 inch each hour.' }],
      graphs: [
        { id: 'g1', label: 'Graph 1', functionSpec: { family: 'linear', a: -1, k: 4 } },
        { id: 'g2', label: 'Graph 2', functionSpec: { family: 'linear', a: 2, k: 1 } },
      ],
      correctMatches: { s1: 'g2', s2: 'g1' },
    },
  },
  {
    actions: ['matchFigures'],
    does: 'Sorts figures into groups. A figure is a graph, an equation or a few words.',
    supply: '`figures`, two or more, each with an id, its `category`, and one of `graph`, `math` (mathematics only) or `text`; and `categories` with ids.',
    example: {
      prompt: 'Sort each line by its slope.',
      figures: [{ id: 'a', math: 'y = 2x + 1', category: 'up' }, { id: 'b', math: 'y = -3x + 2', category: 'down' }],
      categories: [{ id: 'up', label: 'Positive slope' }, { id: 'down', label: 'Negative slope' }],
    },
  },
  {
    actions: ['writeGraphStory'],
    does: 'Writes a story that fits a graph, with its quantities and units. A teacher reads the story.',
    supply: '`function` or `graph`. MathMaster checks that every part is filled in, not whether the story fits.',
    example: { prompt: 'Write a story that this graph could show.', function: { family: 'linear', a: 2, k: 1 } },
  },
  {
    actions: ['interpretPointInContext'],
    does: 'Says what one point on a graph means, with quantities and units.',
    supply: '`scenario`, `quantities` for x and y with a label and a unit, `point`, and `graph`.',
    example: {
      prompt: 'What does the point (3, 11) mean?',
      scenario: 'A taxi ride costs $5 plus $2 for each mile.',
      quantities: { x: { label: 'Miles', unit: 'miles' }, y: { label: 'Cost', unit: 'dollars' } },
      point: [3, 11],
      graph: { xMin: 0, xMax: 10, yMin: 0, yMax: 30, functions: [{ type: 'line', m: 2, b: 5 }] },
    },
  },
  {
    actions: ['configureAxes'],
    does: 'Labels both axes with a quantity and a unit.',
    supply: 'what `identifyQuantities` needs: `scenario`, `quantities` with ids, labels and units, `correctIndependentId` and `correctDependentId`. Use it together with `identifyQuantities`.',
    example: {
      prompt: 'Choose the quantities. Then label the axes.',
      scenario: 'A taxi ride costs $5 plus $2 for each mile.',
      quantities: [{ id: 'miles', label: 'Distance', unit: 'miles' }, { id: 'cost', label: 'Cost', unit: 'dollars' }],
      correctIndependentId: 'miles',
      correctDependentId: 'cost',
    },
    with: ['identifyQuantities'],
  },

  /* ------------------------------------------------- relations and tables */
  {
    actions: ['classifyFunction'],
    does: 'Decides whether a relation is a function, and why.',
    supply: '`pairs`. MathMaster works out the answer from them.',
    example: { prompt: 'Is this relation a function?', pairs: [[1, 4], [2, 6], [2, 9]] },
  },
  {
    actions: ['readTable'],
    does: 'Reads values from a displayed table.',
    supply: '`table` with its values filled in, and `responses` with an answer for each.',
    example: {
      prompt: 'Use the table.',
      table: { columns: [{ key: 'x', label: 'Hours' }, { key: 'y', label: 'Pay ($)' }], rows: [{ x: 1, y: 12 }, { x: 2, y: 24 }, { x: 3, y: 36 }] },
      responses: [{ id: 'pay', label: 'Pay for 2 hours', answer: '24' }],
    },
  },
  {
    actions: ['stateOrderedPair'],
    does: 'Types one ordered pair.',
    supply: '`answer` as [x, y].',
    example: { prompt: 'Name the point 3 left of the origin and 7 up.', answer: [-3, 7] },
  },
  {
    actions: ['proveConstantRate'],
    does: 'Compares rows of a table to show whether the rate of change is constant.',
    supply: '`rows`, at least three, each with x and y.',
    example: { prompt: 'Is the rate of change constant?', rows: [{ x: 0, y: 5 }, { x: 1, y: 8 }, { x: 2, y: 11 }, { x: 3, y: 14 }] },
  },
  {
    actions: ['connectLinearRepresentations'],
    does: 'Writes one line in more than one form, from a table.',
    supply: '`source` with its rows; `context` with the names, units and meanings; `requiredStages`; and `graphBounds`.',
    example: {
      prompt: 'Write the profit as an equation in slope-intercept form and in factored form.',
      source: { kind: 'table', rows: [{ x: 0, y: -12 }, { x: 1, y: -8 }, { x: 2, y: -4 }, { x: 3, y: 0 }] },
      context: {
        inputLabel: 'cups sold', outputLabel: 'profit', inputUnit: 'cups', outputUnit: 'dollars', rateUnit: 'dollars per cup',
        rateMeaning: 'profit for each cup sold', yInterceptMeaning: 'profit before any cup is sold', zeroMeaning: 'cups sold to break even',
      },
      requiredStages: ['generalForm', 'factoredForm'],
      graphBounds: { xMin: -1, xMax: 6, yMin: -14, yMax: 12 },
    },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['connectRepresentations'],
    does: 'Chooses the equation, table and story that describe the same line.',
    supply: '`sets`, two or more, each with an id, equation, table, context and `graphSpec`; and `targetId`, the set to find.',
    example: {
      prompt: 'Choose the equation, table and story that belong together.',
      sets: [
        { id: 'a', equation: 'y=2x+1', table: '(0,1), (1,3), (2,5)', context: 'Starts at 1 and gains 2 each step.', graphSpec: { type: 'linear', a: 2, k: 1 } },
        { id: 'b', equation: 'y=3x-4', table: '(0,-4), (1,-1), (2,2)', context: 'Starts at -4 and gains 3 each step.', graphSpec: { type: 'linear', a: 3, k: -4 } },
      ],
      targetId: 'b',
    },
  },
  {
    actions: ['findRepresentationMismatch'],
    does: 'Finds the one card that does not belong with the others.',
    supply: 'what `connectRepresentations` needs, and `mixedSet`: the set each card comes from. Exactly one card comes from a different set.',
    example: {
      prompt: 'One card does not belong with the others. Which one?',
      sets: [
        { id: 'a', equation: 'y=2x+1', table: '(0,1), (1,3), (2,5)', context: 'Starts at 1 and gains 2 each step.', graphSpec: { type: 'linear', a: 2, k: 1 } },
        { id: 'b', equation: 'y=3x-4', table: '(0,-4), (1,-1), (2,2)', context: 'Starts at -4 and gains 3 each step.', graphSpec: { type: 'linear', a: 3, k: -4 } },
      ],
      targetId: 'a',
      mixedSet: { equationId: 'a', tableId: 'b', contextId: 'a' },
    },
  },
  {
    actions: ['interpretExpressionMeaning'],
    does: 'Matches each part of an expression to its unit, its meaning and its job.',
    supply: '`expressions`, each with an id, expression, unit, contextMeaning and mathRole; and `choiceBanks` that hold every one of those choices.',
    example: {
      prompt: 'A shop\'s profit is 15n − 45 dollars for n shirts. Say what each part means.',
      expressions: [
        { id: 'rate', expression: '15', unit: 'dollars per shirt', contextMeaning: 'price of one shirt', mathRole: 'slope' },
        { id: 'start', expression: '-45', unit: 'dollars', contextMeaning: 'cost before any sale', mathRole: 'y-intercept' },
      ],
      choiceBanks: { units: ['dollars per shirt', 'dollars'], contextMeanings: ['price of one shirt', 'cost before any sale'], mathRoles: ['slope', 'y-intercept'] },
    },
  },
  {
    actions: ['sortIntoCategories'],
    does: 'Sorts cards into groups you name.',
    supply: '`items` with ids, `categories` with ids, and `validSchemes`: which items go in each category.',
    example: {
      prompt: 'Sort the equations.',
      items: [{ id: 'a', label: 'y = 2x' }, { id: 'b', label: 'y = x + 5' }, { id: 'c', label: 'y = x²' }, { id: 'd', label: 'y = 3x² − 1' }],
      categories: [{ id: 'linear', label: 'Linear' }, { id: 'quadratic', label: 'Quadratic' }],
      validSchemes: [{ id: 's', groups: [{ categoryId: 'linear', itemIds: ['a', 'b'] }, { categoryId: 'quadratic', itemIds: ['c', 'd'] }] }],
    },
  },
  {
    actions: ['sortIntoOwnGroups'],
    does: 'Sorts cards into groups of the student\'s own choosing.',
    supply: '`items` with ids, and `validSchemes`: every way of grouping that is right.',
    example: {
      prompt: 'Sort the equations into two groups. Say how you chose.',
      items: [{ id: 'a', label: 'y = 2x' }, { id: 'b', label: 'y = x + 5' }, { id: 'c', label: 'y = x²' }, { id: 'd', label: 'y = 3x² − 1' }],
      validSchemes: [{ id: 'family', label: 'Kind of function', groups: [{ itemIds: ['a', 'b'] }, { itemIds: ['c', 'd'] }] }],
    },
  },

  /* ------------------------------------------- numbers and number lines */
  {
    actions: ['fractionAnswer'],
    does: 'Types a fraction in a fraction box.',
    supply: '`answer` as a fraction.',
    example: { prompt: 'Simplify 18/24.', answer: '3/4' },
  },
  {
    actions: ['chooseNumberLine'],
    does: 'Chooses a point on a number line.',
    supply: '`choices`, the numbers shown, and `answer`, one of them.',
    example: { prompt: 'Which number is 5 more than −3?', choices: [-8, -3, 2, 8], answer: 2 },
  },
  {
    actions: ['writeInterval'],
    does: 'Writes a graphed set in interval notation.',
    supply: '`intervals`, each with min, max, minClosed and maxClosed. Use null for an end that goes on forever.',
    example: { prompt: 'Write −3 < x ≤ 5 in interval notation.', inequalityText: '-3 < x <= 5', intervals: [{ min: -3, max: 5, minClosed: false, maxClosed: true }] },
    courses: ALGEBRA_2,
  },

  /* ------------------------------------------------ equations and systems */
  {
    actions: ['solveLiteral'],
    does: 'Solves a formula for one of its letters.',
    supply: '`equation`, `solveFor` and `answer`.',
    example: { prompt: 'Solve A = lw for w.', equation: 'A = l*w', solveFor: 'w', answer: 'A/l' },
  },
  {
    actions: ['solveSystem'],
    does: 'Solves a system by algebra, and checks the solution.',
    supply: '`equations`, `variables`, and `method`: "substitution" or "elimination".',
    example: { prompt: 'Solve the system by elimination.', equations: ['x + 2y = 8', '3x - 2y = 0'], variables: ['x', 'y'], method: 'elimination' },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['graphSystem'],
    does: 'Finds where two graphed lines meet, or says that they never meet or are the same line.',
    supply: '`system` with m1, b1, m2 and b2.',
    example: { prompt: 'Where do y = 3x − 2 and y = −x + 6 meet?', system: { m1: 3, b1: -2, m2: -1, b2: 6 } },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['solveInequalitySystem'],
    does: 'Tests a point in a system of inequalities, and finds a point that works.',
    supply: '`inequalities`, each with m, b and relation; and `testPoint`.',
    example: { prompt: 'Is (0, 3) a solution? Then give a point that is one.', inequalities: [{ m: 1, b: 2, relation: '>=' }, { m: -2, b: 5, relation: '<' }], testPoint: { x: 0, y: 3 } },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['rowReduce'],
    does: 'Solves a system from its augmented matrix.',
    supply: '`matrix` with a11, a12, b1, a21, a22 and b2.',
    example: { prompt: 'Solve the system that this matrix stands for.', matrix: { a11: 1, a12: 2, b1: 8, a21: 3, a22: -2, b2: 0 } },
    courses: ALGEBRA_2,
  },

  /* -------------------------------------------------------- polynomials */
  {
    actions: ['factorPolynomial'],
    does: 'Factors x² + bx + c.',
    supply: '`coefficients`, highest power first. The first is 1, and it factors over the whole numbers.',
    example: { prompt: 'Factor x² + 7x + 12.', coefficients: [1, 7, 12] },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['multiplyPolynomials'],
    does: 'Multiplies two binomials with an area model.',
    supply: '`leftBinomial` and `rightBinomial`, highest power first.',
    example: { prompt: 'Multiply (2x + 3)(x − 5).', leftBinomial: [2, 3], rightBinomial: [1, -5] },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['addSubtractPolynomials'],
    does: 'Adds or subtracts two polynomials.',
    supply: '`operation` ("add" or "subtract"), `firstPolynomial` and `secondPolynomial`.',
    example: { prompt: 'Subtract (x² − 4x + 9) from (3x² + 2x − 5).', operation: 'subtract', firstPolynomial: '3x^2+2x-5', secondPolynomial: 'x^2-4x+9' },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['dividePolynomial'],
    does: 'Divides a polynomial and states the quotient and the remainder.',
    supply: '`dividend` and `divisor`, coefficients with the highest power first. Write 0 for a missing power.',
    example: { prompt: 'Divide x² + 5x + 7 by x + 2.', dividend: [1, 5, 7], divisor: [1, 2] },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['longDivision'],
    does: 'Divides polynomials by long division, showing each step.',
    supply: '`dividend` and `divisor`, written as polynomials.',
    example: { prompt: 'Use long division: (x² + 5x + 7) ÷ (x + 2).', dividend: 'x^2+5x+7', divisor: 'x+2' },
    courses: HIGH_SCHOOL,
  },

  /* ---------------------------------------------------------- sequences */
  {
    actions: ['analyzeSequence', 'findSequenceTerm'],
    does: 'Says what kind of sequence it is, finds the change, and finds a later term.',
    supply: '`sequence` with kind and first, and difference (arithmetic) or ratio (geometric); and `targetN`, the term to find.',
    example: { prompt: 'For 5, 8, 11, …, name the kind of sequence, its change, and the 10th term.', sequence: { kind: 'arithmetic', first: 5, difference: 3 }, targetN: 10 },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['findMissingTerm'],
    does: 'Finds a term left blank in a sequence.',
    supply: '`sequence`, and `missingIndex`: the place of the blank, counting from 1.',
    example: { prompt: 'Find the missing term: 5, 8, 11, ▢, 17.', sequence: { kind: 'arithmetic', first: 5, difference: 3 }, missingIndex: 4 },
  },
  {
    actions: ['writeExplicit', 'writeRecursive'],
    does: 'Writes a rule for a sequence.',
    supply: '`sequence`. Either name alone asks for both rules, the explicit and the recursive.',
    example: { prompt: 'Write a rule for 4, 11, 18, ….', sequence: { kind: 'arithmetic', first: 4, difference: 7 } },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['buildSequenceTable', 'plotSequence'],
    does: 'Fills in a table of terms, or plots the terms.',
    supply: '`sequence`. Name one action or both.',
    example: { prompt: 'Show the first terms of the sequence that starts at 2 and adds 3.', sequence: { kind: 'arithmetic', first: 2, difference: 3 } },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['compareSequences'],
    does: 'Says which of two sequences is greater at one term, and by how much.',
    supply: '`left` and `right`, each a sequence; and `compareN`, the term to compare.',
    example: { prompt: 'At the 5th term, which sequence is greater, and by how much?', left: { kind: 'arithmetic', first: 5, difference: 6 }, right: { kind: 'geometric', first: 2, ratio: 3 }, compareN: 5 },
    courses: HIGH_SCHOOL,
  },
  {
    actions: ['partialSum'],
    does: 'Adds the first terms of a sequence.',
    supply: '`sequence`, and `sumN`: how many terms.',
    example: { prompt: 'Find the sum of the first 8 terms of 5, 8, 11, ….', sequence: { kind: 'arithmetic', first: 5, difference: 3 }, sumN: 8 },
    courses: ALGEBRA_2,
  },

  /* --------------------------------------------------------------- data */
  {
    actions: ['analyzeData'],
    does: 'Describes the trend in a scatterplot and fits a line.',
    supply: '`data.points`, at least three; and `expectedModel`, the shape that is right: "linear", "quadratic", "exponential" or "squareRoot". Without it Pre-Flight stops the lesson.',
    example: { prompt: 'Describe the trend. Then find the line of best fit.', data: { points: [[1, 5], [2, 9], [3, 12], [4, 17], [5, 20]] }, expectedModel: 'linear' },
    courses: ['grade8', ...HIGH_SCHOOL],
  },
  {
    actions: ['fitDataModel'],
    does: 'Fits a line to data.',
    supply: '`data.points`, at least three.',
    example: { prompt: 'Find the line of best fit.', data: { points: [[1, 5], [2, 9], [3, 12], [4, 17], [5, 20]] } },
    courses: ['grade8', ...HIGH_SCHOOL],
  },
  {
    actions: ['predictFromModel'],
    does: 'Uses a line of best fit to predict a value, and says whether the value is inside the data.',
    supply: '`data.points`, at least three; `data.predictionX`; and `expectedModel`, "linear" for a line. Without it Pre-Flight stops the lesson.',
    example: { prompt: 'Predict y when x = 8. Is x = 8 inside the data?', data: { points: [[1, 3], [2, 4], [3, 8], [4, 9], [5, 15]], predictionX: 8 }, expectedModel: 'linear' },
    courses: ['grade8', ...HIGH_SCHOOL],
  },
  {
    actions: ['calculateCorrelation'],
    does: 'Enters data in a table, runs a regression, and reads r.',
    supply: '`data.points`, at least three.',
    example: { prompt: 'Find r. Then describe the trend.', data: { points: [[1, 9], [2, 7], [3, 6], [4, 2]] } },
    courses: HIGH_SCHOOL,
  },

  /* ---------------------------------------------- Algebra II and Honors */
  {
    actions: ['findInverse'],
    does: 'Finds f at one number, then uses the inverse to get back to that number. It never asks for the rule of the inverse.',
    supply: '`function`. Write a line as ax + k, with `a` and `k` and no `h`.',
    example: { prompt: 'Let f(x) = 3x − 7. Choose x and find f(x). Which input does the inverse give back?', function: { family: 'linear', a: 3, k: -7 } },
    courses: ALGEBRA_2,
  },
  {
    actions: ['composeFunctions'],
    does: 'Finds f(g(x)) and g(f(x)) at one number.',
    supply: '`f` and `g`, and the number `x`. Write a line as ax + k, with `a` and `k` and no `h`.',
    example: { prompt: 'Let f(x) = 2x + 5 and g(x) = 3x − 4. Find f(g(6)) and g(f(6)).', f: { family: 'linear', a: 2, k: 5 }, g: { family: 'linear', a: 3, k: -4 }, x: 6 },
    courses: ALGEBRA_2,
  },
  {
    actions: ['operateOnFunctions'],
    does: 'Adds, subtracts, multiplies, divides or composes two functions, and writes the result as an expression.',
    supply: '`f` and `g`; and `operations`, any of "sum", "difference", "product", "quotient" and "composition".',
    example: { prompt: 'Let f(x) = 2x + 5 and g(x) = 3x − 4. Find f + g and f − g.', f: { family: 'linear', a: 2, h: 0, k: 5 }, g: { family: 'linear', a: 3, h: 0, k: -4 }, operations: ['sum', 'difference'] },
    courses: ALGEBRA_2,
  },
  {
    actions: ['analyzeParabolaGeometry'],
    does: 'Finds the focus, directrix and latus rectum of a parabola.',
    supply: '`parabola` with h, k and p.',
    example: { prompt: 'Find the focus, the directrix and the length of the latus rectum of (x − 2)² = 8(y − 3).', parabola: { h: 2, k: 3, p: 2 } },
    courses: ALGEBRA_2,
  },
  {
    actions: ['solveInequality'],
    does: 'Solves a polynomial inequality with a sign chart.',
    supply: '`factors`, each with a root and a multiplicity; and `relation`.',
    example: { prompt: 'Solve (x + 4)(x − 5) < 0.', factors: [{ root: -4, multiplicity: 1 }, { root: 5, multiplicity: 1 }], relation: '<' },
    courses: ALGEBRA_2,
  },
  {
    actions: ['solveRadicalEquation'],
    does: 'Solves a square-root equation and rejects any false solution.',
    supply: '`radicalEquation` with `radicand` and `rhs`, each as m and b for mx + b.',
    example: { prompt: 'Solve √(2x + 7) = x + 2.', radicalEquation: { radicand: { m: 2, b: 7 }, rhs: { m: 1, b: 2 } } },
    courses: ALGEBRA_2,
  },
  {
    actions: ['complexOperations'],
    does: 'Adds, subtracts or multiplies two complex numbers.',
    supply: '`complex` with z, w and operation ("add", "subtract" or "multiply").',
    example: { prompt: 'Multiply (4 + 5i)(2 − 3i).', complex: { z: { re: 4, im: 5 }, w: { re: 2, im: -3 }, operation: 'multiply' } },
    courses: ALGEBRA_2,
  },
  {
    actions: ['analyzeComplex'],
    does: 'Finds the magnitude and the conjugate of a complex number.',
    supply: '`complex` with z. The magnitude can be a whole number, as 6 + 8i gives 10, or a square root, as 1 + 2i gives √5.',
    example: { prompt: 'Find the magnitude and the conjugate of 6 + 8i.', complex: { z: { re: 6, im: 8 } } },
    courses: ALGEBRA_2,
  },
  {
    actions: ['exponentialLogBridge'],
    does: 'Writes one fact in exponential form and in logarithmic form.',
    supply: '`base` and `exponent`. The exponent can be below 0. Then the answer is a fraction, as 2⁻³ gives 1/8. Keep the value at 1/10 or more.',
    example: { prompt: 'Write 5² = 25 in logarithmic form, and check the exponential form.', base: 5, exponent: 2 },
    courses: ALGEBRA_2,
  },
  {
    actions: ['solveExponential'],
    does: 'Solves base^(mx + c) = rhs.',
    supply: '`equation` as numbers: base, m, c and rhs. Choose numbers that make x a whole number or a fraction, as 8^x = 4 gives 2/3.',
    example: { prompt: 'Solve 3^(x + 2) = 81.', equation: { base: 3, m: 1, c: 2, rhs: 81 } },
    courses: ALGEBRA_2,
  },
  {
    actions: ['solveLogarithmic'],
    does: 'Solves log_base(mx + c) = result.',
    supply: '`equation` as numbers: base, m, c and result. Choose numbers that make x a whole number or a fraction, as log₂(3x + 1) = 3 gives 7/3.',
    example: { prompt: 'Solve log₂(3x + 2) = 5.', equation: { base: 2, m: 3, c: 2, result: 5 } },
    courses: ALGEBRA_2,
  },
  {
    actions: ['modelingLab'],
    does: 'Changes the settings of a model, watches what happens, and writes a conclusion.',
    supply: '`labDefinition` with a scenario and `parameters`, each with an id, label, min, max and step.',
    example: { prompt: 'Change the rate. What happens to the savings?', labDefinition: { scenario: 'Savings grow each year.', parameters: [{ id: 'rate', label: 'Yearly rate (%)', min: 1, max: 9, step: 1 }] } },
    courses: HIGH_SCHOOL,
  },
]);
