// A readable name for a standard, made from its official wording. This is how
// the names under DERIVED in pathSkillLabels.mjs were written; no screen runs
// it, because the wording arrives after the first screen
// (texasStandardFacts.mjs). tests/platform/standardsTextAfterFirstPaint.test.mjs
// holds the two to the same names.

// Verb phrases the TEKS use to open almost every description. Stripping them
// leaves the mathematics, which is the part a student recognises.
const LEADING_VERBS = [
  'determine whether', 'determine possible', 'determine the', 'determine',
  'analyze and compare', 'analyze data to select', 'analyze', 'apply and extend previous understandings of',
  'apply', 'approximate', 'calculate and compare', 'calculate and interpret', 'calculate',
  'compare and contrast', 'compare', 'construct and organize', 'construct',
  'convert between', 'convert', 'create and use', 'create and organize', 'create',
  'describe and analyze', 'describe', 'differentiate between', 'distinguish between',
  'estimate graphically', 'estimate', 'evaluate', 'explain how', 'explain verbally and symbolically',
  'explain', 'extend previous knowledge of', 'find the probabilities of', 'find',
  'formulate and solve', 'formulate', 'generalize that', 'generalize the', 'generalize',
  'generate equivalent', 'generate', 'graph and write', 'graph', 'identify and explain',
  'identify and verify', 'identify examples of', 'identify', 'interpret', 'locate',
  'make predictions and determine solutions using', 'make predictions', 'model and solve',
  'model the relationship between', 'model', 'multiply', 'order a set of', 'order',
  'predict', 'recognize and factor', 'represent solutions for', 'represent', 'rewrite',
  'select and use', 'select', 'simplify', 'simulate', 'solve algebraically', 'solve',
  'transform', 'use a', 'use data from', 'use informal arguments to', 'use models and diagrams to',
  'use models to', 'use previous knowledge of', 'use similar right triangles to develop an understanding that',
  'use', 'write a corresponding', 'write and solve', 'write the equation of', 'write the domain and range of',
  'write formulas for', 'write', 'add, subtract, and multiply', 'add, subtract, multiply, and divide',
  'add and subtract',
];

const CLAUSE_BREAK = /\s*(?:,\s*including\b|,\s*and\s+connect\b|\s+\(|,\s*such as\b|\s+using technology\b|\s+in mathematical and real-world\b|\s+within mathematical and real-world\b|,\s*and\s+determine\b)/i;

const titleCaseFirst = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : text);

/**
 * A readable name for a standard nobody has curated yet.
 *
 * Never returns the code: a code on a student screen is the thing this module
 * exists to remove.
 */
export const deriveStudentLabel = (description, code = '') => {
  let text = String(description || '').trim().replace(/\.$/, '');
  // A standard with no description gets a generic phrase, NOT "Skill A.5A".
  // The `code` parameter is kept because callers pass it, but it is used only
  // to decide that there is nothing to derive from — never rendered. The
  // previous fallback contradicted this function's own contract and was the
  // one code leak that reached the wheel, the modal and the retention banner.
  if (!text) return 'This skill';
  const lower = text.toLowerCase();
  const verb = LEADING_VERBS.find((candidate) => lower.startsWith(`${candidate} `));
  if (verb) text = text.slice(verb.length).trim();
  const [head] = text.split(CLAUSE_BREAK);
  text = (head || text).trim().replace(/[,;:]$/, '');
  const words = text.split(/\s+/);
  if (words.length > 9) text = `${words.slice(0, 9).join(' ')}…`;
  return titleCaseFirst(text) || 'This skill';
};
