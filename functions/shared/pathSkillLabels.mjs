// What a skill is called when a student is looking at it.
//
// The path engine reasons in TEKS codes because that is what the standards
// registry, the mastery wheel and every teacher report are keyed on. A student
// should never have to. "A.5A" is an index entry; "Solving linear equations" is
// a thing you can decide whether you are ready for.
//
// So this file is the one translation layer, and it is deliberately separate
// from `skillGraph.js`: the graph's `shortLabel` is still the code, because
// teacher tooling, the coverage audit and the simulator all need the code, and
// quietly changing what `shortLabel` means would have swapped the label on
// those screens instead.
//
// Two rules:
//
//   1. A curated phrase wins. It is written for a fourteen-year-old, in the
//      vocabulary their teacher actually uses.
//   2. Anything uncurated still gets something readable, derived from the
//      standard's own description (DERIVED, below) rather than falling back to
//      the code. A new standard added to the registry tomorrow should not put
//      "8.3C" on a student's screen.

import { normalizeTeksCode } from './texasStandardFacts.mjs';

export { deriveStudentLabel } from './pathSkillLabelDerivation.mjs';

// --- Curated student-facing names ---------------------------------------------

const CURATED = Object.freeze({
  // Grade 6 — reachable as an Algebra prerequisite
  '6.7A': 'Order of operations',
  '6.7D': 'Equivalent expressions',

  // Grade 7
  '7.2': 'Sets of rational numbers',
  '7.3A': 'Operations with rational numbers',
  '7.3B': 'Problem solving with rational numbers',
  '7.4A': 'Constant rates of change',
  '7.4B': 'Unit rates',
  '7.4C': 'Constant of proportionality',
  '7.4D': 'Ratios, rates and percents',
  '7.4E': 'Converting between measurement systems',
  '7.5A': 'Similar figures',
  '7.5B': 'Circumference and π',
  '7.5C': 'Scale drawings',
  '7.6A': 'Sample spaces',
  '7.6B': 'Probability simulations',
  '7.6C': 'Predictions from experimental data',
  '7.6D': 'Theoretical probability',
  '7.6E': 'Probability of an event and its complement',
  '7.6F': 'Inferences from a random sample',
  '7.6G': 'Reading graphs and data displays',
  '7.6H': 'Comparing results of experiments',
  '7.6I': 'Experimental and theoretical probability',
  '7.7': 'Linear relationships in tables and graphs',
  '7.8A': 'Volume of prisms and pyramids',
  '7.8B': 'Comparing prism and pyramid volume',
  '7.8C': 'Circle formulas',
  '7.9A': 'Volume problems',
  '7.9B': 'Circumference and area of circles',
  '7.9C': 'Area of composite figures',
  '7.9D': 'Surface area from nets',
  '7.10A': 'Writing two-step equations and inequalities',
  '7.10B': 'Inequality solutions on a number line',
  '7.10C': 'Writing a situation for an equation',
  '7.11A': 'Solving two-step equations and inequalities',
  '7.11B': 'Checking solutions',
  '7.11C': 'Equations from angle relationships',
  '7.12A': 'Comparing data sets',
  '7.12B': 'Inferences from a sample',
  '7.12C': 'Comparing two populations',
  '7.13A': 'Sales tax and income tax',
  '7.13B': 'Personal budgets',
  '7.13C': 'Assets, liabilities and net worth',
  '7.13D': 'Budget estimators',
  '7.13E': 'Simple and compound interest',
  '7.13F': 'Comparing monetary incentives',

  // Grade 8
  '8.2A': 'Sets of real numbers',
  '8.2B': 'Approximating irrational numbers',
  '8.2C': 'Scientific notation',
  '8.2D': 'Ordering real numbers',
  '8.3A': 'Similarity and dilations',
  '8.3B': 'A shape and its dilation',
  '8.3C': 'Dilations on the coordinate plane',
  '8.4A': 'Slope from similar triangles',
  '8.4B': 'Graphing proportional relationships',
  '8.4C': 'Rate of change from a table or graph',
  '8.5A': 'Proportional relationships (y = kx)',
  '8.5B': 'Non-proportional relationships (y = mx + b)',
  '8.5C': 'Recognising linear data',
  '8.5D': 'Trend lines and predictions',
  '8.5E': 'Direct variation',
  '8.5F': 'Proportional or not?',
  '8.5G': 'Identifying functions',
  '8.5H': 'Proportional and non-proportional functions',
  '8.5I': 'Writing y = mx + b from a situation',
  '8.6A': 'Volume of a cylinder',
  '8.6B': 'Cylinders and cones',
  '8.6C': 'Explaining the Pythagorean Theorem',
  '8.7A': 'Volume of cylinders, cones and spheres',
  '8.7B': 'Surface area',
  '8.7C': 'Using the Pythagorean Theorem',
  '8.7D': 'Distance on the coordinate plane',
  '8.8A': 'Writing equations with variables on both sides',
  '8.8B': 'Writing a situation for an equation',
  '8.8C': 'Solving equations with variables on both sides',
  '8.8D': 'Angle relationships',
  '8.9': 'Solutions from intersecting lines',
  '8.10A': 'Transformations and congruence',
  '8.10B': 'Which transformations preserve congruence',
  '8.10C': 'Describing transformations algebraically',
  '8.10D': 'Effects of dilation on measurements',
  '8.11A': 'Scatterplots and association',
  '8.11B': 'Mean absolute deviation',
  '8.11C': 'Random samples',
  '8.12A': 'Interest rates and the cost of credit',
  '8.12B': 'Total cost of repaying a loan',
  '8.12C': 'Investing over time',
  '8.12D': 'Simple and compound interest',
  '8.12E': 'Comparing payment methods',
  '8.12F': 'Financially responsible decisions',
  '8.12G': 'Planning for college costs',

  // Algebra I
  'A.2A': 'Domain and range of linear functions',
  'A.2B': 'Writing linear equations from a point and slope',
  'A.2C': 'Writing linear equations from a table or graph',
  'A.2D': 'Direct variation',
  'A.2E': 'Equations of parallel lines',
  'A.2F': 'Equations of perpendicular lines',
  'A.2G': 'Horizontal and vertical lines',
  'A.2H': 'Writing linear inequalities',
  'A.2I': 'Writing systems of linear equations',
  'A.3A': 'Finding slope',
  'A.3B': 'Interpreting rate of change',
  'A.3C': 'Graphing linear functions',
  'A.3D': 'Graphing linear inequalities',
  'A.3E': 'Transformations of linear functions',
  'A.3F': 'Solving systems by graphing',
  'A.3G': 'Estimating solutions of systems',
  'A.3H': 'Graphing systems of inequalities',
  'A.4A': 'Correlation coefficient',
  'A.4B': 'Association and causation',
  'A.4C': 'Linear models from data',
  'A.5A': 'Solving linear equations',
  'A.5B': 'Solving linear inequalities',
  'A.5C': 'Solving systems of equations',
  'A.6A': 'Domain and range of quadratic functions',
  'A.6B': 'Writing quadratics from a vertex',
  'A.6C': 'Writing quadratics from zeros',
  'A.7A': 'Graphing quadratic functions',
  'A.7B': 'Factors and zeros',
  'A.7C': 'Transformations of quadratics',
  'A.8A': 'Solving quadratic equations',
  'A.8B': 'Quadratic models from data',
  'A.9A': 'Domain and range of exponential functions',
  'A.9B': 'Interpreting exponential parameters',
  'A.9C': 'Writing exponential models',
  'A.9D': 'Graphing exponential functions',
  'A.9E': 'Exponential models from data',
  'A.10A': 'Adding and subtracting polynomials',
  'A.10B': 'Multiplying polynomials',
  'A.10C': 'Dividing polynomials',
  'A.10D': 'The distributive property with polynomials',
  'A.10E': 'Factoring trinomials',
  'A.10F': 'Difference of two squares',
  'A.11A': 'Simplifying radicals',
  'A.11B': 'Laws of exponents',
  'A.12A': 'Deciding whether a relation is a function',
  'A.12B': 'Function notation',
  'A.12C': 'Recursive sequences',
  'A.12D': 'Formulas for sequences',
  'A.12E': 'Solving literal equations',

  // Algebra II
  'A2.2A': 'Parent functions and their key features',
  'A2.2B': 'Graphing and writing inverses',
  'A2.2C': 'Functions and their inverses',
  'A2.2D': 'Composition and inverse functions',
  'A2.3A': 'Writing systems of equations',
  'A2.3B': 'Systems in three variables',
  'A2.3C': 'Linear–quadratic systems',
  'A2.3D': 'Reasonableness of system solutions',
  'A2.3E': 'Writing systems of inequalities',
  'A2.3F': 'Solving systems of inequalities',
  'A2.3G': 'Solution sets of inequality systems',
  'A2.4A': 'Quadratics through three points',
  'A2.4B': 'Parabolas from vertex, focus and directrix',
  'A2.4C': 'Transformations of square root functions',
  'A2.4D': 'Standard form to vertex form',
  'A2.4E': 'Quadratic and square root models from data',
  'A2.4F': 'Solving quadratic and square root equations',
  'A2.4G': 'Extraneous solutions',
  'A2.4H': 'Quadratic inequalities',
  'A2.5A': 'Transformations of exponential and logarithmic graphs',
  'A2.5B': 'Exponential and logarithmic models',
  'A2.5C': 'Exponential and logarithmic form',
  'A2.5D': 'Solving exponential and logarithmic equations',
  'A2.5E': 'Reasonableness of logarithmic solutions',
  'A2.6A': 'Transformations of cubic and cube root functions',
  'A2.6B': 'Solving cube root equations',
  'A2.6C': 'Transformations of absolute value functions',
  'A2.6D': 'Writing absolute value equations',
  'A2.6E': 'Solving absolute value equations',
  'A2.6F': 'Solving absolute value inequalities',
  'A2.6G': 'Transformations of reciprocal functions',
  'A2.6H': 'Writing rational equations',
  'A2.6I': 'Solving rational equations',
  'A2.6J': 'Reasonableness of rational solutions',
  'A2.6K': 'Asymptotes, domain and range',
  'A2.6L': 'Inverse variation',
  'A2.7A': 'Complex number arithmetic',
  'A2.7B': 'Polynomial arithmetic',
  'A2.7C': 'Dividing higher-degree polynomials',
  'A2.7D': 'Linear factors of polynomials',
  'A2.7E': 'Factoring higher-degree polynomials',
  'A2.7F': 'Operations with rational expressions',
  'A2.7G': 'Rewriting radical expressions',
  'A2.7H': 'Equations with rational exponents',
  'A2.7I': 'Writing domain and range',
  'A2.8A': 'Choosing the right model',
  'A2.8B': 'Regression models',
  'A2.8C': 'Making decisions from a model',
});

// --- Names for the rest --------------------------------------------------------

// Every other standard in the registry. Not written by hand: each is what
// deriveStudentLabel (pathSkillLabelDerivation.mjs) makes of the standard's
// official wording. They are listed, not worked out here, so a name is on a
// student's screen from the first paint without that wording. A new standard
// needs its line, or a phrase of its own above; a test says so.
const DERIVED = Object.freeze({
  '6.1A': 'Mathematics to problems arising in everyday life, society, and…',
  '6.1B': 'Problem-solving model that incorporates analyzing given information, formulating a…',
  '6.1C': 'Tools',
  '6.1D': 'Communicate mathematical ideas, reasoning, and their implications using multiple…',
  '6.1E': 'Representations to organize, record, and communicate mathematical ideas',
  '6.1F': 'Mathematical relationships to connect and communicate mathematical ideas',
  '6.1G': 'Display, explain, and justify mathematical ideas and arguments using…',
  '6.2A': 'Classify whole numbers, integers, and rational numbers using a…',
  '6.2B': 'A number, its opposite, and its absolute value',
  '6.2C': 'Locate, compare, and order integers and rational numbers using…',
  '6.2D': 'Rational numbers arising from mathematical and real-world contexts',
  '6.2E': 'Extend representations for division to include fraction notation such…',
  '6.3A': 'Recognize that dividing by a rational number and multiplying…',
  '6.3B': 'Determine, with and without computation, whether a quantity is…',
  '6.3C': 'Integer operations with concrete models and connect the actions…',
  '6.3D': 'Integers fluently',
  '6.3E': 'And divide positive rational numbers fluently',
  '6.4A': 'Two rules verbally, numerically, graphically, and symbolically in the…',
  '6.4B': 'Qualitative and quantitative reasoning to solve prediction and comparison…',
  '6.4C': 'Give examples of ratios as multiplicative comparisons of two…',
  '6.4D': 'Give examples of rates as the comparison by division…',
  '6.4E': 'Ratios and percents with concrete models, fractions, and decimals',
  '6.4F': 'Benchmark fractions and percents such as 1%, 10%, 25%,…',
  '6.4G': 'Forms of fractions, decimals, and percents using real-world problems',
  '6.4H': 'Units within a measurement system',
  '6.5A': 'Mathematical and real-world problems involving ratios and rates using…',
  '6.5B': 'Real-world problems to find the whole given a part…',
  '6.5C': 'Equivalent fractions, decimals, and percents to show equal parts…',
  '6.6A': 'Independent and dependent quantities from tables and graphs',
  '6.6B': 'An equation that represents the relationship between independent and…',
  '6.6C': 'A given situation using verbal descriptions, tables, graphs, and…',
  '6.7B': 'Expressions and equations verbally, numerically, and algebraically',
  '6.7C': 'If two expressions are equivalent using concrete models, pictorial…',
  '6.8A': 'Triangles and their properties to include the sum of…',
  '6.8B': 'Area formulas for parallelograms, trapezoids, and triangles by decomposing…',
  '6.8C': 'Equations that represent problems related to the area of…',
  '6.8D': 'Solutions for problems involving the area of rectangles, parallelograms,…',
  '6.9A': 'One-variable, one-step equations and inequalities to represent constraints or…',
  '6.9B': 'One-variable, one-step equations and inequalities on number lines',
  '6.9C': 'Corresponding real-world problems given one-variable, one-step equations or inequalities',
  '6.10A': 'One-variable, one-step equations and inequalities that represent problems',
  '6.10B': 'If the given value(s) make(s) one-variable, one-step equations or…',
  '6.11': 'Points in all four quadrants using ordered pairs of…',
  '6.12A': 'Numeric data graphically',
  '6.12B': 'The graphical representation of numeric data to describe the…',
  '6.12C': 'Summarize numeric data with numerical summaries',
  '6.12D': 'Summarize categorical data with numerical and graphical summaries',
  '6.13A': 'Numeric data summarized in dot plots, stem-and-leaf plots, histograms,…',
  '6.13B': 'Situations that yield data with and without variability',
  '6.14A': 'The features and costs of a checking account and…',
  '6.14B': 'Debit cards and credit cards',
  '6.14C': 'Balance a check register that includes deposits, withdrawals, and…',
  '6.14D': 'Why it is important to establish a positive credit…',
  '6.14E': 'The information in a credit report and how long…',
  '6.14F': 'The value of credit reports to borrowers and to…',
  '6.14G': 'Various methods to pay for college',
  '6.14H': 'The annual salary of several occupations requiring various levels…',
  '7.1A': 'Mathematics to problems arising in everyday life, society, and…',
  '7.1B': 'Problem-solving model that incorporates analyzing given information, formulating a…',
  '7.1C': 'Tools',
  '7.1D': 'Communicate mathematical ideas, reasoning, and their implications using multiple…',
  '7.1E': 'Representations to organize, record, and communicate mathematical ideas',
  '7.1F': 'Mathematical relationships to connect and communicate mathematical ideas',
  '7.1G': 'Display, explain, and justify mathematical ideas and arguments using…',
  '8.1A': 'Mathematics to problems arising in everyday life, society, and…',
  '8.1B': 'Problem-solving model that incorporates analyzing given information, formulating a…',
  '8.1C': 'Tools',
  '8.1D': 'Communicate mathematical ideas, reasoning, and their implications using multiple…',
  '8.1E': 'Representations to organize, record, and communicate mathematical ideas',
  '8.1F': 'Mathematical relationships to connect and communicate mathematical ideas',
  '8.1G': 'Display, explain, and justify mathematical ideas and arguments using…',
  'A.1A': 'Mathematics to problems arising in everyday life, society, and…',
  'A.1B': 'Problem-solving model to analyze information, plan, solve, justify, and…',
  'A.1C': 'Appropriate tools and techniques',
  'A.1D': 'Communicate mathematical ideas and reasoning using symbols, diagrams, graphs,…',
  'A.1E': 'Representations to organize, record, and communicate mathematical ideas',
  'A.1F': 'Mathematical relationships to connect and communicate mathematical ideas',
  'A.1G': 'Display, explain, and justify mathematical ideas and arguments using…',
  'A2.1A': 'Mathematics to problems arising in everyday life, society, and…',
  'A2.1B': 'Problem-solving model to analyze information, formulate a plan or…',
  'A2.1C': 'Appropriate tools and techniques',
  'A2.1D': 'Communicate mathematical ideas, reasoning, and implications using multiple representations',
  'A2.1E': 'Representations to organize, record, and communicate mathematical ideas',
  'A2.1F': 'Mathematical relationships to connect and communicate mathematical ideas',
  'A2.1G': 'Display, explain, and justify mathematical ideas and arguments using…',
});

/**
 * The student-facing name of a TEKS code.
 *
 * Safe for any input: an unknown code still produces a phrase rather than
 * leaking the identifier.
 */
export const studentLabelForTeks = (code) => {
  const normalized = normalizeTeksCode(code);
  if (!normalized) return 'This skill';
  return CURATED[normalized] || DERIVED[normalized] || 'This skill';
};

/** Whether a code has a hand-written student name (used by content QA). */
export const hasCuratedStudentLabel = (code) => Boolean(CURATED[normalizeTeksCode(code)]);

export const CURATED_STUDENT_LABELS = CURATED;

export default studentLabelForTeks;
