/*
 * THE GRAPHING CALCULATOR'S MATHEMATICS — WHAT A STUDENT TYPED, AND WHAT IT
 * MEANS, WITHOUT EVER RUNNING IT AS CODE.
 *
 * The Digital SAT gives every math question a graphing calculator. A practice
 * test that runs offline cannot embed Desmos, so MathMaster draws its own
 * (src/components/assessment/GraphingCalculatorPanel.jsx, with JSXGraph). This
 * module is everything the panel computes: it reads one line the student
 * typed, decides what kind of line it is, and turns it into a function of x.
 *
 *   y = 2x + 1        a graph (so is `f(x) = …`, and a bare `x^2 - 3`)
 *   x = 4             a vertical line
 *   (3 + 4)/2         a value: = 3.5
 *
 * SAFE BY CONSTRUCTION. mathjs is used for one thing: PARSING the text into a
 * tree (`parse`, from the client's one mathjs instance). Its evaluator is never
 * called. The tree is then checked against a short allowlist — numbers, x, pi,
 * e, + − × ÷ ^, brackets and a dozen named functions — and compiled into plain
 * closures over Math.*. Everything else is refused with a sentence a student
 * can act on: assignment (`a = 5`), function definitions (a `f(x)` on the left
 * is a label for the graph and defines nothing another line can call), arrays,
 * objects, property access, ranges, conditionals, units, strings, factorials,
 * modulo, comparisons and every other mathjs function (`import`, `evaluate`,
 * `createUnit` …). There is no eval, no Function constructor, no scope that
 * one line could write and another read.
 *
 * BOUNDED. A line is at most 120 characters and 100 tree nodes, with brackets
 * at most 24 deep; at most twenty lines; a table at most 25 rows; coordinates and
 * zoom stay within fixed limits. Nothing a student types can make the page do
 * unbounded work.
 *
 * The calculator knows nothing about the question on screen. It is the
 * student's tool, exactly as a handheld calculator is.
 */
import { parse } from '../math/mathjs.js';
import { bracketProblem, calculatorErrorMessage, firstUnreadable } from '../policies/calculatorErrorReasons.js';
import { evaluationText, lettersIn } from './graphingMathText.js';
import { MAX_LETTERS, fitModel } from './graphingCalculatorRegression.js';

export const GRAPHING_LIMITS = Object.freeze({
  maxEntries: 20,
  maxInputLength: 120,
  maxNodes: 100,
  maxDepth: 24,
  maxTableRows: 25,
  // A line of points, (1, 2), (3, 4), holds at most this many; so does a table.
  maxPoints: 20,
  maxCoordinate: 1e6,
  minViewWidth: 1e-3,
  maxViewWidth: 2e6,
});

export const ANGLE_MODES = Object.freeze({ RADIANS: 'radians', DEGREES: 'degrees' });

export const ENTRY_KINDS = Object.freeze({
  EMPTY: 'empty',
  FUNCTION: 'function',
  VERTICAL: 'vertical',
  VALUE: 'value',
  ERROR: 'error',
  // An equation in x alone (2(x + 4) = 3(x + 9)): each side is drawn as a
  // graph of its own, and the sides meet at its solutions (`sides`).
  EQUATION: 'equation',
  // Points to plot: a line typed as (2, 3) or (1, 2), (3, 4), or a table
  // (`points`: [{ x, y }]).
  POINTS: 'points',
  // y < 2x + 1, x ≥ 3: a boundary (a FUNCTION or VERTICAL entry) and the side
  // of it that is shaded.
  INEQUALITY: 'inequality',
  // m = 2: a letter given a number (`name`, `value`). Other lines may use the
  // letter. `adjustable` is true only when the line is a plain number (m = 2,
  // m = -0.5): the panel shows a slider for that one. A letter given anything
  // else (c = 5h + 20, a = 1/2) shows its value instead, so dragging can never
  // overwrite what the student typed.
  SLIDER: 'slider',
});

/** The view a fresh calculator opens on: JSXGraph's [left, top, right, bottom]. */
export const DEFAULT_VIEWPORT = Object.freeze([-10, 10, 10, -10]);

const DEG = Math.PI / 180;

/*
 * The named functions a line may use. `trig: 'in'` reads its argument as an
 * angle and `trig: 'out'` returns one, so Degrees mode converts exactly there.
 * `log` is base 10 and `ln` is natural, as on every school calculator (mathjs's
 * own `log` is natural — another reason its evaluator is not used).
 */
/*
 * tan is undefined where cos is 0 — at 90°, 270°, π/2 … — and Math.tan(π/2)
 * is 1.6×10^16 only because π/2 is not exact in floating point. A handheld
 * says "undefined" there, and so does this.
 */
const tangent = (angle) => {
  const cosine = Math.cos(angle);
  return Math.abs(cosine) < 1e-12 ? NaN : Math.sin(angle) / cosine;
};

const FUNCTIONS = Object.freeze({
  sin: { arity: [1], trig: 'in', apply: Math.sin },
  cos: { arity: [1], trig: 'in', apply: Math.cos },
  tan: { arity: [1], trig: 'in', apply: tangent },
  asin: { arity: [1], trig: 'out', apply: Math.asin },
  acos: { arity: [1], trig: 'out', apply: Math.acos },
  atan: { arity: [1], trig: 'out', apply: Math.atan },
  arcsin: { arity: [1], trig: 'out', apply: Math.asin },
  arccos: { arity: [1], trig: 'out', apply: Math.acos },
  arctan: { arity: [1], trig: 'out', apply: Math.atan },
  sqrt: { arity: [1], apply: Math.sqrt },
  cbrt: { arity: [1], apply: Math.cbrt },
  abs: { arity: [1], apply: Math.abs },
  ln: { arity: [1], apply: Math.log },
  log: { arity: [1, 2], apply: (value, base) => (base === undefined ? Math.log10(value) : Math.log(value) / Math.log(base)) },
  exp: { arity: [1], apply: Math.exp },
  floor: { arity: [1], apply: Math.floor },
  ceil: { arity: [1], apply: Math.ceil },
  round: { arity: [1], apply: Math.round },
});

const CONSTANTS = Object.freeze({ pi: Math.PI, e: Math.E });
const VARIABLE = 'x';

/*
 * WHAT THE OTHER LINES OF THE LIST GIVE A LINE (Desmos-like calculator, phase
 * 5): the letters that have a number (m = 2, shown with a slider) and the
 * functions that have a name (f(x) = x^2 − 4, so that f(3) is 5 and
 * y = f(x) + 2 is a graph). parseCalculatorRows builds it from the list and
 * holds it here while one line is read; a line read on its own
 * (parseGraphEntry with no scope) has none, as before. Still no eval and no
 * scope a line can write: a letter's value is a number the model read from
 * its own line, and a named function is that line's compiled closure.
 */
const NO_SCOPE = Object.freeze({ values: Object.freeze({}), functions: Object.freeze({}) });
let activeScope = NO_SCOPE;
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
// A plain number, with or without a sign: the only line a slider may rewrite.
const PLAIN_NUMBER = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
/** The letters a line may give a number or a name to: any but x, y and e. */
export const isFreeLetter = (name) => /^[a-df-wz]$/.test(String(name));
// A letter's number while a line is compiled: fixed (a slider's), or looked up each time it is used (a letter a
// fit is still finding, `live`). null for a letter with neither.
const letterValue = (name) => {
  if (activeScope.live && has(activeScope.live, name)) {
    const { live } = activeScope;
    return () => live[name];
  }
  if (has(activeScope.values, name)) {
    const value = activeScope.values[name];
    return () => value;
  }
  return null;
};

/*
 * A POWER, AS A SCHOOL CALCULATOR READS IT. (−8)^(1/3) is −2 on a TI and on
 * Desmos, and y = x^(1/3) is drawn on both sides of the axis; JavaScript's
 * ** gives NaN for any negative base with a fractional exponent. So a negative
 * base raised to p/q in lowest terms with q ODD has the real root
 * sign^p · |a|^(p/q): x^(2/3) is never negative, x^(1/3) keeps the sign. An
 * even q (a square root of a negative) stays undefined. The exponent is
 * recognised as p/q for q up to 99 — enough for anything typed by hand.
 */
const ODD_ROOT_LIMIT = 99;
const power = (base, exponent) => {
  const direct = base ** exponent;
  if (!(base < 0) || Number.isInteger(exponent) || !Number.isFinite(exponent)) return direct;
  for (let q = 3; q <= ODD_ROOT_LIMIT; q += 2) {
    const p = Math.round(exponent * q);
    if (Math.abs(exponent * q - p) > 1e-9) continue;
    const magnitude = Math.abs(base) ** exponent;
    return p % 2 === 0 ? magnitude : -magnitude;
  }
  return direct;
};

const OPERATORS = Object.freeze({
  add: (a, b) => (x, y) => a(x, y) + b(x, y),
  subtract: (a, b) => (x, y) => a(x, y) - b(x, y),
  multiply: (a, b) => (x, y) => a(x, y) * b(x, y),
  divide: (a, b) => (x, y) => a(x, y) / b(x, y),
  pow: (a, b) => (x, y) => power(a(x, y), b(x, y)),
});

class EntryError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const refuse = (code, message) => { throw new EntryError(code, message); };

/*
 * THE KEYPAD'S REASONS (TOOL-8, shared since W6-4): a character no key makes,
 * and a bracket left open or closing nothing, say what to change in the same
 * words the keypad calculator uses (calculatorErrorReasons.js). Before, an
 * open bracket read "not finished, or has a symbol out of place", "y = 2x;"
 * read "Use numbers, x, and + − × ÷ ^ with brackets", and "#" — which mathjs
 * reads as the start of a comment — dropped the rest of the line without a
 * word. "%", "!" and "_" have sentences of their own below ("This calculator
 * does not use "%"…", ""x_1" is not something…").
 */
// What to change when a value has no real number (1/0, √−4, log 0, tan 90°).
const UNDEFINED_VALUE = 'That has no number answer. Check for dividing by 0, or a square root or log of a number that is not positive.';
const NAMED_BELOW = new Set(['%', '!', '_']);
const refuseFor = (reason, detail = null) => refuse(reason, calculatorErrorMessage({ reason, detail }, { variable: VARIABLE }));

/*
 * Typing, not mathematics: the characters a phone or a math keyboard produces,
 * spelled the way the parser reads them. Absolute-value bars become abs(…): a
 * bar opens after the start, an operator or an opening bracket, and closes
 * otherwise.
 */
const absoluteBars = (text) => {
  let out = '';
  let open = 0;
  for (const character of text) {
    if (character !== '|') {
      out += character;
      continue;
    }
    const previous = out.replace(/\s+$/, '').slice(-1);
    if (open === 0 || previous === '' || /[+\-*/^(,=]/.test(previous)) {
      out += 'abs(';
      open += 1;
    } else {
      out += ')';
      open -= 1;
    }
  }
  if (open !== 0) refuse('bars', 'Each | needs a partner: |x − 2| has two bars.');
  return out;
};

// A fraction typed as (top)/(bottom) is one thing, as it is drawn
// (graphingMathText.js): (1)/(2)x is half of x, never 1 over 2x.
export const normalizeEntryText = (raw) => absoluteBars(evaluationText(String(raw ?? ''))
  .replace(/[​-‏‪-‮⁠-⁯﻿]/g, '')
  .replace(/[−–—]/g, '-')
  .replace(/[×·⋅∗]/g, '*')
  .replace(/÷/g, '/')
  .replace(/π/g, 'pi')
  .replace(/²/g, '^2')
  .replace(/³/g, '^3')
  .replace(/√\s*\(/g, 'sqrt(')
  .replace(/√\s*(\d+(?:\.\d+)?|[A-Za-z])/g, 'sqrt($1)')
  .toLowerCase()
  // mathjs reads "0x…" as a hexadecimal number, so y = 0x + 5 (a horizontal
  // line, slope 0) could not be read. A lone 0 before x is zero times x.
  .replace(/(^|[^0-9a-z_.])0(?=x)/g, '$10*')
  .trim());

/**
 * Compile one checked tree node into a function of x (and of y, only where
 * the line is an equation in x and y that is read for y: 2x + 3y = 6).
 */
const compileNode = (node, context, depth) => {
  context.nodes += 1;
  if (context.nodes > GRAPHING_LIMITS.maxNodes) refuse('too-long', 'That line is too long. Split it into shorter lines.');
  if (depth > GRAPHING_LIMITS.maxDepth) refuse('too-deep', 'That line has too many brackets inside brackets.');

  switch (node?.type) {
    case 'ConstantNode': {
      if (typeof node.value !== 'number') refuse('unsupported', 'Use numbers, x, and + − × ÷ ^.');
      if (!Number.isFinite(node.value)) refuse('too-large', 'That number is too large for this calculator.');
      const value = node.value;
      return () => value;
    }
    case 'SymbolNode': {
      const name = node.name;
      if (name === VARIABLE) {
        context.usesX = true;
        return (x) => x;
      }
      if (Object.prototype.hasOwnProperty.call(CONSTANTS, name)) {
        const value = CONSTANTS[name];
        return () => value;
      }
      if (Object.prototype.hasOwnProperty.call(FUNCTIONS, name)) {
        refuse('needs-brackets', `Put brackets after ${name}, like ${name}(x).`);
      }
      if (name === 'y' && context.allowY) {
        context.usesY = true;
        return (x, y) => y;
      }
      if (name === 'y') refuse('use-x', 'Write the right-hand side using x, like y = 2x + 1.');
      // x1 in y1 ~ mx1 + b: the table's x column, which the fitted rule is a function of.
      if (activeScope.dataVariable && name === activeScope.dataVariable) {
        context.usesData = true;
        return (x) => x;
      }
      const valued = letterValue(name);
      if (valued) return valued;
      if (isFreeLetter(name)) refuse('unknown-symbol', `"${name}" has no value yet. Give it one on its own line, like ${name} = 1.`);
      refuse('unknown-symbol', `"${name}" is not something this calculator knows. Use x for the variable and numbers for everything else.`);
      break;
    }
    case 'ParenthesisNode':
      return compileNode(node.content, context, depth + 1);
    case 'OperatorNode': {
      // An operator does not nest brackets: `depth` counts brackets only, and
      // the node count bounds a long chain of + and −.
      const args = Array.isArray(node.args) ? node.args : [];
      if (node.fn === 'unaryMinus' && args.length === 1) {
        const inner = compileNode(args[0], context, depth);
        return (x, y) => -inner(x, y);
      }
      if (node.fn === 'unaryPlus' && args.length === 1) return compileNode(args[0], context, depth);
      // x(x + 1)^2 and a(x − h)^2 are a letter TIMES a power on paper. The parser reads "a(…)" as a call and
      // squares all of it; here the power is taken first, then the letter multiplies it.
      if (node.fn === 'pow' && args.length === 2 && args[0]?.type === 'FunctionNode' && args[0].fn?.type === 'SymbolNode'
        && Array.isArray(args[0].args) && args[0].args.length === 1
        && (args[0].fn.name === VARIABLE || letterValue(args[0].fn.name))) {
        const name = args[0].fn.name;
        const inner = compileNode(args[0].args[0], context, depth + 1);
        const exponent = compileNode(args[1], context, depth);
        if (name === VARIABLE) {
          context.usesX = true;
          return (x, y) => x * power(inner(x, y), exponent(x, y));
        }
        const value = letterValue(name);
        return (x, y) => value() * power(inner(x, y), exponent(x, y));
      }
      const build = Object.prototype.hasOwnProperty.call(OPERATORS, node.fn) ? OPERATORS[node.fn] : null;
      if (!build || args.length !== 2) {
        refuse('unsupported-operator', `This calculator does not use "${node.op}". Use + − × ÷ and ^.`);
      }
      return build(compileNode(args[0], context, depth), compileNode(args[1], context, depth));
    }
    case 'FunctionNode': {
      const name = node.fn?.type === 'SymbolNode' ? node.fn.name : null;
      const args = Array.isArray(node.args) ? node.args : [];
      // x(x + 1) is a product on paper; the parser reads a call.
      if (name === VARIABLE && args.length === 1) {
        context.usesX = true;
        const inner = compileNode(args[0], context, depth + 1);
        return (x, y) => x * inner(x, y);
      }
      // y = asin(x) with a slider for a is a times sin(x), as on paper. Only when a has a number: with no
      // a on the list, asin is still the inverse sine (arcsin always is).
      if (['asin', 'acos', 'atan'].includes(name) && args.length === 1 && letterValue('a')) {
        const value = letterValue('a');
        const trigName = name.slice(1);
        const { apply } = FUNCTIONS[trigName];
        const inner = compileNode(args[0], context, depth + 1);
        return (x, y) => value() * apply(context.degrees ? inner(x, y) * DEG : inner(x, y));
      }
      // a(x − h) with a slider for a is a product too; f(3) with a line f(x) = … is that function at 3.
      if (name && args.length === 1 && letterValue(name)) {
        const value = letterValue(name);
        const inner = compileNode(args[0], context, depth + 1);
        return (x, y) => value() * inner(x, y);
      }
      if (name && args.length === 1 && has(activeScope.functions, name)) {
        const named = activeScope.functions[name];
        const inner = compileNode(args[0], context, depth + 1);
        return (x, y) => named(inner(x, y));
      }
      if (name && isFreeLetter(name) && args.length === 1) refuse('unknown-symbol', `"${name}" has no value yet. Give it one on its own line, like ${name} = 1.`);
      const spec = name && Object.prototype.hasOwnProperty.call(FUNCTIONS, name) ? FUNCTIONS[name] : null;
      if (!spec) {
        refuse('unknown-function', `"${name || 'that'}" is not a function this calculator has. It has sin, cos, tan, sqrt, abs, log, ln and exp.`);
      }
      if (!spec.arity.includes(args.length)) refuse('arity', `${name} takes ${spec.arity.join(' or ')} input${spec.arity.length === 1 && spec.arity[0] === 1 ? '' : 's'}.`);
      const compiled = args.map((arg) => compileNode(arg, context, depth + 1));
      const { apply, trig } = spec;
      if (compiled.length === 2) return (x, y) => apply(compiled[0](x, y), compiled[1](x, y));
      const [inner] = compiled;
      if (trig === 'in') return (x, y) => apply(context.degrees ? inner(x, y) * DEG : inner(x, y));
      if (trig === 'out') return (x, y) => (context.degrees ? apply(inner(x, y)) / DEG : apply(inner(x, y)));
      return (x, y) => apply(inner(x, y));
    }
    case 'AssignmentNode':
    case 'FunctionAssignmentNode':
      refuse('assignment', 'Only y = …, f(x) = … or x = … can be graphed. Letters other than x cannot be given values.');
      break;
    default:
      refuse('unsupported', 'Use numbers, x, and + − × ÷ ^ with brackets.');
  }
  return refuse('unsupported', 'Use numbers, x, and + − × ÷ ^ with brackets.');
};

/** A real, finite number or null — never Infinity, NaN or a complex number. */
const finite = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null);

const splitEquation = (text) => {
  if (/[<>≤≥≠]|!=/.test(text)) refuse('inequality', 'This calculator graphs equations like y = 2x + 1, not inequalities.');
  const parts = text.split('=');
  if (parts.length > 2) refuse('equals', 'Use one = sign.');
  if (parts.length === 1) return { left: null, right: text };
  return { left: parts[0].replace(/\s+/g, ''), right: parts[1] };
};

/*
 * One side of a line, compiled, with the keypad's explanations for the two
 * general refusals. A sentence that already names the problem (the
 * allowlist's "not a function this calculator has", "Put brackets after
 * sin") stands.
 */
const compileSide = (side, context) => {
  let compiled;
  try {
    let tree;
    try {
      tree = parse(side);
    } catch {
      refuse('syntax', 'This line could not be read.'); // explained below
    }
    compiled = compileNode(tree, context, 0);
    context.tree = tree;
  } catch (error) {
    if (!(error instanceof EntryError) || !['syntax', 'unsupported'].includes(error.code)) throw error;
    const unreadable = firstUnreadable(side);
    if (unreadable && !NAMED_BELOW.has(unreadable)) refuseFor('symbol', unreadable);
    if (error.code === 'unsupported') throw error;
    const brackets = bracketProblem(side);
    refuseFor(brackets ? `bracket-${brackets}` : 'syntax');
  }
  // mathjs reads "#" as the start of a comment, so y = 2x # 3 parsed as
  // y = 2x. A line is graphed only when all of it was read.
  if (side.includes('#')) refuseFor('symbol', '#');
  return compiled;
};

/*
 * AN EQUATION, AS A STUDENT TYPES ONE (Desmos-like calculator, phase 1).
 *
 *   2(x + 4) = 3(x + 9)    an equation in x: its two sides are drawn as two
 *                          graphs, and they cross at its solutions — the
 *                          STAAR technique "graph each side and intersect"
 *   2x + 3y = 6            an equation in x and y that can be solved for y
 *   x = 2y + 1             (it is linear in y): drawn as y = (6 − 2x)/3
 *
 * Linear in y is tested, not assumed: at several x the equation's value at
 * y = −1.5, 0, 1 and 2 must lie on one straight line in y. An equation it
 * cannot solve for y (x^2 + y^2 = 25) is refused with a sentence that says
 * how to write it instead. A left side that is a letter other than x or y
 * (a = 5) is refused as before: nothing here gives a letter a value.
 */
const SAMPLE_XS = Object.freeze([-3.7, -1.2, 0.4, 1.9, 5.3]);
// Where an inequality's y coefficient is checked for one sign: near and far, so (x − 6)y < 1, whose coefficient
// turns round at 6, is not shaded on one side as if it never did.
const SIGN_XS = Object.freeze([
  ...SAMPLE_XS,
  ...Array.from({ length: 41 }, (unused, index) => index - 20 + 0.37),
  ...Array.from({ length: 16 }, (unused, index) => 1.37 * 2 ** (index + 4)),
  ...Array.from({ length: 16 }, (unused, index) => -1.37 * 2 ** (index + 4)),
]);

/*
 * HOW y ENTERS A SIDE, READ FROM ITS TREE: 0 (not at all), 1 (linearly), or
 * Infinity (any other way: y², |y − 3|, 1/y, sin y). Proof from the shape of
 * what was typed, never from samples: |y − 3| agrees with a straight line at
 * every sample below its corner (Codex review, #705).
 */
const NOT_LINEAR = Infinity;
const degreeInY = (node) => {
  switch (node?.type) {
    case 'ConstantNode':
      return 0;
    case 'SymbolNode':
      return node.name === 'y' ? 1 : 0;
    case 'ParenthesisNode':
      return degreeInY(node.content);
    case 'OperatorNode': {
      const args = Array.isArray(node.args) ? node.args : [];
      const degrees = args.map(degreeInY);
      if (args.length === 1) return degrees[0]; // unary minus or plus
      const [a, b] = degrees;
      if (node.fn === 'add' || node.fn === 'subtract') return Math.max(a, b);
      if (node.fn === 'multiply') return a + b > 1 ? NOT_LINEAR : a + b;
      if (node.fn === 'divide') return b === 0 ? a : NOT_LINEAR;
      if (node.fn === 'pow') return a === 0 && b === 0 ? 0 : NOT_LINEAR;
      return NOT_LINEAR;
    }
    case 'FunctionNode': {
      const args = Array.isArray(node.args) ? node.args : [];
      const degrees = args.map(degreeInY);
      // x(…) is a product: x times what is inside.
      if (node.fn?.type === 'SymbolNode' && node.fn.name === VARIABLE && args.length === 1) return degrees[0];
      return degrees.every((degree) => degree === 0) ? 0 : NOT_LINEAR;
    }
    default:
      return NOT_LINEAR;
  }
};
const sideText = (original, index) => original.split('=')[index].trim();

const readEquation = (original, left, right, degrees) => {
  const leftContext = { nodes: 0, usesX: false, usesY: false, allowY: true, degrees };
  const rightContext = { nodes: 0, usesX: false, usesY: false, allowY: true, degrees };
  let leftSide;
  try {
    leftSide = compileSide(left, leftContext);
  } catch (error) {
    // a = 5, g = 2: a name on the left is not something this calculator sets.
    // (2x + q = 5 keeps its own sentence about q.)
    if (error instanceof EntryError && /^[a-z]\w*$/.test(left)) {
      refuse('left-side', 'Start with y =, or x = for a vertical line.');
    }
    throw error;
  }
  const rightSide = compileSide(right, rightContext);
  const usesX = leftContext.usesX || rightContext.usesX;
  const usesY = leftContext.usesY || rightContext.usesY;
  if (!usesY) {
    // 5 = 5 or 2 = 3: nothing to graph.
    if (!usesX) refuse('left-side', 'Start with y =, or x = for a vertical line.');
    const side = (compiled, index) => ({
      kind: ENTRY_KINDS.FUNCTION,
      text: sideText(original, index),
      label: 'y',
      evaluate: (x) => {
        const value = finite(Number(x));
        return value === null ? null : finite(compiled(value, 0));
      },
    });
    return { kind: ENTRY_KINDS.EQUATION, text: original, sides: [side(leftSide, 0), side(rightSide, 1)] };
  }
  if (Math.max(degreeInY(leftContext.tree), degreeInY(rightContext.tree)) > 1) {
    refuse('not-linear-in-y', 'This calculator graphs equations it can solve for y, like 2x + 3y = 6. Try writing it as y = … .');
  }
  const g = (x, y) => leftSide(x, y) - rightSide(x, y);
  let solvable = false;
  for (const x of SAMPLE_XS) {
    const [gm, g0, g1, g2] = [-1.5, 0, 1, 2].map((y) => g(x, y));
    if (![gm, g0, g1, g2].every(Number.isFinite)) continue;
    const slope = g1 - g0;
    const size = Math.max(1, Math.abs(gm), Math.abs(g0), Math.abs(g1), Math.abs(g2));
    const straight = Math.abs(g2 - g0 - 2 * slope) <= 1e-9 * size && Math.abs(gm - g0 + 1.5 * slope) <= 1e-9 * size;
    if (!straight) {
      refuse('not-linear-in-y', 'This calculator graphs equations it can solve for y, like 2x + 3y = 6. Try writing it as y = … .');
    }
    if (Math.abs(slope) > 1e-12 * size) solvable = true;
  }
  if (!solvable) refuse('not-linear-in-y', 'This calculator graphs equations it can solve for y, like 2x + 3y = 6. Try writing it as y = … .');
  const evaluate = (x) => {
    const value = finite(Number(x));
    if (value === null) return null;
    const g0 = g(value, 0);
    const g1 = g(value, 1);
    if (!Number.isFinite(g0) || !Number.isFinite(g1)) return null;
    const slope = g1 - g0;
    if (Math.abs(slope) <= 1e-12 * Math.max(1, Math.abs(g0), Math.abs(g1))) return null;
    return finite(-g0 / slope + 0); // + 0: never −0
  };
  return { kind: ENTRY_KINDS.FUNCTION, text: original, label: 'y', evaluate, solvedForY: true };
};

/*
 * POINTS, AS A STUDENT TYPES THEM (Desmos-like calculator, phase 3): (2, 3)
 * is a point, and (1, 2), (3, 4) is two. Each coordinate is a number the way
 * any line reads one: 1/2, −3, 2pi, sqrt(2). null when the line is not
 * written as points (so (3 + 4)/2 is still a calculation).
 */
const pointGroups = (text) => {
  const groups = [];
  let at = 0;
  while (at < text.length) {
    if (text[at] !== '(') return null;
    let depth = 0;
    let end = -1;
    const commas = [];
    for (let i = at; i < text.length; i += 1) {
      if (text[i] === '(') depth += 1;
      else if (text[i] === ')') {
        depth -= 1;
        if (depth === 0) { end = i; break; }
      } else if (text[i] === ',' && depth === 1) commas.push(i);
    }
    if (end < 0 || commas.length !== 1) return null;
    groups.push([text.slice(at + 1, commas[0]), text.slice(commas[0] + 1, end)]);
    at = end + 1;
    if (at < text.length) {
      if (text[at] !== ',') return null;
      at += 1;
      if (at >= text.length) return null;
    }
  }
  return groups.length ? groups : null;
};

const readPoints = (original, text, degrees) => {
  const groups = pointGroups(text.replace(/\s+/g, ''));
  if (!groups) return null;
  if (groups.length > GRAPHING_LIMITS.maxPoints) refuse('too-many-points', `A line holds at most ${GRAPHING_LIMITS.maxPoints} points. Put the rest on another line, or use a table.`);
  const points = groups.map((pair) => {
    const [x, y] = pair.map((side) => {
      if (!side.trim()) refuse('point-number', 'A point needs two numbers, like (2, 3).');
      const context = { nodes: 0, usesX: false, degrees };
      const compiled = compileSide(side, context);
      if (context.usesX) refuse('point-number', 'A point needs two numbers, like (2, 3).');
      const value = finite(compiled(0));
      if (value === null) refuse('undefined', UNDEFINED_VALUE);
      if (Math.abs(value) > GRAPHING_LIMITS.maxCoordinate) refuse('too-large', 'That number is too large for this calculator.');
      return value + 0;
    });
    return { x, y };
  });
  return { kind: ENTRY_KINDS.POINTS, text: original, points };
};

/*
 * RESTRICTIONS (Desmos-like calculator, phase 4): y = 2x + 1 {0 ≤ x ≤ 16} is
 * the line only where x is from 0 to 16, which is how a domain is shown
 * (A.2A) and how a piecewise function is typed, one line for each piece. A
 * restriction is on x or on y, with numbers for its ends: {x > 2},
 * {0 ≤ x ≤ 16}, {y < 5}. Several may follow one line.
 */
const RELATIONS = Object.freeze({
  '<': (a, b) => a < b,
  '≤': (a, b) => a <= b,
  '>': (a, b) => a > b,
  '≥': (a, b) => a >= b,
});
const FLIPPED = Object.freeze({ '<': '>', '≤': '≥', '>': '<', '≥': '≤' });
const RESTRICTION_HELP = 'Write a restriction like {0 ≤ x ≤ 16} or {x > 2}.';

const numberOf = (side, degrees, help) => {
  if (!side.trim()) refuse('restriction', help);
  const context = { nodes: 0, usesX: false, degrees };
  const compiled = compileSide(side, context);
  if (context.usesX) refuse('restriction', help);
  const value = finite(compiled(0));
  if (value === null) refuse('undefined', UNDEFINED_VALUE);
  return value;
};

const readRestriction = (content, degrees) => {
  const parts = content.replace(/\s+/g, '').split(/([<>≤≥])/);
  if (parts.length !== 3 && parts.length !== 5) refuse('restriction', RESTRICTION_HELP);
  const places = parts.map((part, index) => (index % 2 === 0 && (part === 'x' || part === 'y') ? index : -1)).filter((index) => index >= 0);
  if (places.length !== 1) refuse('restriction', RESTRICTION_HELP);
  const at = places[0];
  if (parts.length === 5 && at !== 2) refuse('restriction', RESTRICTION_HELP);
  const tests = [];
  const bounds = [];
  // number relation variable: the variable is on the right of that relation.
  if (at >= 2) {
    const bound = numberOf(parts[at - 2], degrees, RESTRICTION_HELP);
    const holds = RELATIONS[parts[at - 1]];
    tests.push((value) => holds(bound, value));
    bounds.push(bound);
  }
  if (at + 2 < parts.length) {
    const bound = numberOf(parts[at + 2], degrees, RESTRICTION_HELP);
    const holds = RELATIONS[parts[at + 1]];
    tests.push((value) => holds(value, bound));
    bounds.push(bound);
  }
  // The numbers the restriction stops at go with it, so a drawing can look exactly there.
  return { variable: parts[at], test: Object.assign((value) => tests.every((check) => check(value)), { bounds }) };
};

// The line without its restrictions, and the restrictions: { x: test[], y: test[] }.
const takeRestrictions = (text, degrees) => {
  const found = { x: [], y: [] };
  let body = text.trimEnd();
  while (body.endsWith('}')) {
    const open = body.lastIndexOf('{');
    if (open < 0) refuse('restriction', RESTRICTION_HELP);
    const { variable, test } = readRestriction(body.slice(open + 1, -1), degrees);
    found[variable].push(test);
    body = body.slice(0, open).trimEnd();
  }
  if (/[{}]/.test(body)) refuse('restriction', 'Put a restriction at the end of the line, like y = 2x + 1 {x > 0}.');
  return { body, restrictions: found, restricted: found.x.length + found.y.length > 0 };
};

const restrictFunction = (entry, { x, y }) => {
  const base = entry.evaluate;
  return {
    ...entry,
    restricted: true,
    // Where its x restrictions stop: a piece narrower than the gap between two drawn samples is still found.
    edges: [...(entry.edges || []), ...x.flatMap((test) => test.bounds || [])],
    evaluate: (value) => {
      const at = finite(Number(value));
      if (at === null || !x.every((test) => test(at))) return null;
      const result = base(at);
      return result !== null && y.every((test) => test(result)) ? result : null;
    },
  };
};

const applyRestrictions = (entry, restrictions) => {
  if (entry.kind === ENTRY_KINDS.FUNCTION) return restrictFunction(entry, restrictions);
  if (entry.kind === ENTRY_KINDS.EQUATION) return { ...entry, restricted: true, sides: entry.sides.map((side) => restrictFunction(side, restrictions)) };
  if (entry.kind === ENTRY_KINDS.VERTICAL) {
    // A vertical line off its own x restriction draws nothing; a y restriction makes it a piece of line.
    if (!restrictions.x.every((test) => test(entry.x))) return { kind: ENTRY_KINDS.EMPTY, text: entry.text };
    return { ...entry, restricted: true, includes: (value) => restrictions.y.every((test) => test(value)) };
  }
  if (entry.kind === ENTRY_KINDS.INEQUALITY) {
    if (restrictions.y.length) refuse('restriction', 'With an inequality, use a restriction on x, like {x > 0}.');
    if (entry.boundary.kind !== ENTRY_KINDS.FUNCTION) refuse('restriction', 'A restriction goes with y < … or y > … .');
    return { ...entry, restricted: true, boundary: restrictFunction(entry.boundary, restrictions) };
  }
  return refuse('restriction', 'A restriction goes after a line, like y = 2x + 1 {x > 0}.');
};

/*
 * INEQUALITIES (phase 4): y < 2x + 1 is the region below the line y = 2x + 1,
 * drawn with a dashed edge because the line itself is not part of it; ≤ and ≥
 * have a solid edge. x > 3 is the region to the right of a vertical line.
 * 2x + 3y < 6 is read for y like an equation (and the sign turns round when y
 * is divided by a negative number). An inequality in x alone, 2x + 3 < 7, is
 * not shaded: its solution is the answer to a question that asks for it, so
 * the student solves it and types x < 2.
 *
 * @returns {{ kind: 'inequality', relation, strict, side, boundary }}
 *   side: 'below' | 'above' (of a FUNCTION boundary), 'left' | 'right' (of a VERTICAL one)
 */
const readInequality = (original, left, relation, right, degrees) => {
  const lhs = left.replace(/\s+/g, '');
  const rhs = right.replace(/\s+/g, '');
  if (!lhs || !rhs) refuse('empty-side', 'Type something on both sides of the sign.');
  const made = (boundary, rel) => ({
    kind: ENTRY_KINDS.INEQUALITY,
    text: original,
    relation: rel,
    strict: rel === '<' || rel === '>',
    side: boundary.kind === ENTRY_KINDS.VERTICAL ? (rel === '<' || rel === '≤' ? 'left' : 'right') : (rel === '<' || rel === '≤' ? 'below' : 'above'),
    boundary,
  });
  const functionOf = (side) => {
    const context = { nodes: 0, usesX: false, degrees };
    const compiled = compileSide(side, context);
    return {
      kind: ENTRY_KINDS.FUNCTION,
      text: side.trim(),
      label: 'y',
      evaluate: (x) => {
        const value = finite(Number(x));
        return value === null ? null : finite(compiled(value));
      },
    };
  };
  const verticalAt = (side) => {
    const x = numberOf(side, degrees, 'For a region left or right of a line, put a number with x, like x > 3.');
    if (Math.abs(x) > GRAPHING_LIMITS.maxCoordinate) refuse('too-large', 'That number is too large for this calculator.');
    return { kind: ENTRY_KINDS.VERTICAL, text: original, x };
  };
  const usesY = (side) => /(^|[^a-z])y([^a-z]|$)/.test(side);
  if (lhs === 'y' && !usesY(rhs)) return made(functionOf(right), relation);
  if (rhs === 'y' && !usesY(lhs)) return made(functionOf(left), FLIPPED[relation]);
  if (lhs === 'x' && !usesY(rhs)) return made(verticalAt(right), relation);
  if (rhs === 'x' && !usesY(lhs)) return made(verticalAt(left), FLIPPED[relation]);
  // 2x + 3y < 6: read for y. The sign turns round where y's coefficient is negative.
  const leftContext = { nodes: 0, usesX: false, usesY: false, allowY: true, degrees };
  const rightContext = { nodes: 0, usesX: false, usesY: false, allowY: true, degrees };
  const leftSide = compileSide(left, leftContext);
  const rightSide = compileSide(right, rightContext);
  if (!leftContext.usesY && !rightContext.usesY) {
    refuse('inequality-one-variable', 'To shade a region, write it with y, like y < 2x + 1, or with x and a number, like x > 3.');
  }
  const cannot = 'This calculator shades inequalities it can solve for y, like 2x + 3y < 6. Try writing it as y < … .';
  if (Math.max(degreeInY(leftContext.tree), degreeInY(rightContext.tree)) > 1) refuse('not-linear-in-y', cannot);
  const g = (x, y) => leftSide(x, y) - rightSide(x, y);
  const signs = new Set();
  for (const x of SIGN_XS) {
    const g0 = g(x, 0);
    const g1 = g(x, 1);
    if (!Number.isFinite(g0) || !Number.isFinite(g1)) continue;
    const slope = g1 - g0;
    if (Math.abs(slope) > 1e-12 * Math.max(1, Math.abs(g0), Math.abs(g1))) signs.add(Math.sign(slope));
  }
  // y's coefficient must keep one sign: xy < 1 has no one side to shade.
  if (signs.size !== 1) refuse('not-linear-in-y', cannot);
  const boundary = {
    kind: ENTRY_KINDS.FUNCTION,
    text: original,
    label: 'y',
    solvedForY: true,
    evaluate: (x) => {
      const value = finite(Number(x));
      if (value === null) return null;
      const g0 = g(value, 0);
      const g1 = g(value, 1);
      if (!Number.isFinite(g0) || !Number.isFinite(g1)) return null;
      const slope = g1 - g0;
      if (Math.abs(slope) <= 1e-12 * Math.max(1, Math.abs(g0), Math.abs(g1))) return null;
      return finite(-g0 / slope + 0);
    },
  };
  return made(boundary, signs.has(1) ? relation : FLIPPED[relation]);
};

/*
 * A MODEL FITTED TO A TABLE (phase 6): y1 ~ mx1 + b finds the m and b whose
 * line is closest to table 1's points, and draws it. The left side names a
 * table's y column; the right side is a rule in that table's x column with
 * letters to find (letters that already have a number keep it). The
 * arithmetic is graphingCalculatorRegression.js.
 *
 * ONLY WHERE THE HOST ALLOWS IT (`scope.regression`, the calculator policy's
 * key points): a fitted line is the answer to a question that asks for one,
 * so on an exit ticket, a quiz or a test it is not worked out at all.
 *
 * @returns a FUNCTION entry with `fit`: { names, values, r2, r, table }
 */
const FIT_HELP = 'Write it like y1 ~ mx1 + b: a table\'s y, then ~, then a rule in that table\'s x.';
const readRegression = (original, text, degrees) => {
  const sides = text.replace(/\s+/g, '').split('~');
  if (sides.length !== 2) refuse('regression', FIT_HELP);
  const [left, right] = sides;
  const named = /^y(\d{1,2})$/.exec(left);
  if (!named || !right) refuse('regression', FIT_HELP);
  const number = named[1];
  const points = activeScope.tables && has(activeScope.tables, number) ? activeScope.tables[number] : null;
  if (!points) refuse('regression', `There is no table ${number} yet. Add a table and type its points first.`);
  if (activeScope.regression !== true) refuse('regression-withheld', 'A best-fit line is not shown on this kind of work.');
  // (A named function on another line, f in y1 ~ a·f(x1) + b, is that function, not a letter to find.)
  const names = lettersIn(right).filter((name) => isFreeLetter(name) && !has(activeScope.values, name) && !has(activeScope.functions || {}, name));
  if (!names.length) refuse('regression', 'Use a letter to find, like m and b in y1 ~ mx1 + b.');
  if (names.length > MAX_LETTERS) refuse('regression', `Use at most ${MAX_LETTERS} letters to find.`);
  const live = Object.fromEntries(names.map((name) => [name, 1]));
  const outer = activeScope;
  activeScope = { ...outer, live, dataVariable: `x${number}` };
  let compiled;
  const context = { nodes: 0, usesX: false, usesData: false, degrees };
  try {
    compiled = compileSide(right, context);
  } finally {
    activeScope = outer;
  }
  if (context.usesX || !context.usesData) refuse('regression', `Use x${number}, the table's x column, in the rule: y${number} ~ mx${number} + b.`);
  const rule = (x, values) => {
    names.forEach((name, index) => { live[name] = values[index]; });
    return compiled(x);
  };
  const fit = fitModel(rule, names, points);
  if (fit.error) refuse('regression', fit.error);
  names.forEach((name, index) => { live[name] = fit.values[index]; });
  return {
    kind: ENTRY_KINDS.FUNCTION,
    text: original,
    label: 'y',
    evaluate: (x) => {
      const value = finite(Number(x));
      return value === null ? null : finite(compiled(value));
    },
    fit: { names, values: fit.values, r2: fit.r2, r: fit.r, table: Number(number) },
  };
};

// One line without restrictions: points, a fit, an inequality, an equation, a graph, a vertical line or a value.
const readLine = (original, text, degrees) => {
  if (text.includes('~')) return readRegression(original, text, degrees);
  const plotted = readPoints(original, text, degrees);
  if (plotted) return plotted;
  const relations = text.match(/[<>≤≥]/g) || [];
  if (relations.length > 1) refuse('inequality', 'Use one inequality sign on a line. For 0 ≤ x ≤ 16, add it as a restriction: y = 2x + 1 {0 ≤ x ≤ 16}.');
  if (relations.length === 1) {
    if (text.includes('=')) refuse('inequality', 'Use ≤ or ≥ for "or equal to", not = with < or >.');
    const at = text.search(/[<>≤≥]/);
    return readInequality(original, text.slice(0, at), text[at], text.slice(at + 1), degrees);
  }
  const { left, right } = splitEquation(text);
  if (!right.trim()) refuse('empty-side', 'Type something after the = sign.');
  let label = null;
  let vertical = false;
  let equation = false;
  if (left !== null) {
    if (left === 'y') label = 'y';
    else if (/^[a-wz]\(x\)$/.test(left)) label = left; // the graph's name; other lines may call it (parseCalculatorRows)
    else if (left === 'x') vertical = true;
    else if (isFreeLetter(left)) {
      // m = 2: a letter given a number. Only a number: a line cannot give a letter a rule in x.
      // c = 5h + 20 is a number too, once h has one: the panel shows its value, not a slider.
      if (lettersIn(right).includes(left)) refuse('self', `${left} cannot be used to give ${left} its own value.`);
      const context = { nodes: 0, usesX: false, degrees };
      const compiled = compileSide(right, context);
      if (context.usesX) refuse('left-side', `Give ${left} a number, like ${left} = 2. For a graph, start with y =.`);
      const value = finite(compiled(0));
      if (value === null) refuse('undefined', UNDEFINED_VALUE);
      if (Math.abs(value) > GRAPHING_LIMITS.maxCoordinate) refuse('too-large', 'That number is too large for this calculator.');
      return { kind: ENTRY_KINDS.SLIDER, text: original, name: left, value: value + 0, adjustable: PLAIN_NUMBER.test(right.trim()) };
    } else equation = true; // 2x + 3 = 7, 2x + 3y = 6: readEquation
  }
  if (equation) return readEquation(original, left, right, degrees);
  const context = { nodes: 0, usesX: false, degrees };
  let compiled;
  try {
    compiled = compileSide(right, context);
  } catch (error) {
    // x = 2y + 1 is an equation in x and y, read for y like any other.
    if (vertical && error instanceof EntryError && error.code === 'use-x') return readEquation(original, left, right, degrees);
    throw error;
  }
  const evaluate = (x) => {
    const value = finite(Number(x));
    return value === null ? null : finite(compiled(value));
  };

  if (vertical) {
    if (context.usesX) refuse('vertical-with-x', 'For a vertical line, put a number after x =.');
    const x = finite(compiled(0));
    if (x === null) refuse('undefined', UNDEFINED_VALUE);
    if (Math.abs(x) > GRAPHING_LIMITS.maxCoordinate) refuse('too-large', 'That number is too large for this calculator.');
    return { kind: ENTRY_KINDS.VERTICAL, text: original, x };
  }
  if (context.usesX || label) {
    const named = label && label !== 'y' && isFreeLetter(label[0]) ? { defines: label[0] } : null;
    return { kind: ENTRY_KINDS.FUNCTION, text: original, label: label || 'y', evaluate, ...named };
  }
  const value = finite(compiled(0));
  if (value === null) refuse('undefined', UNDEFINED_VALUE);
  return { kind: ENTRY_KINDS.VALUE, text: original, value };
};

/**
 * Read one line.
 *
 * @returns {{ kind, label?, text, evaluate?, value?, x?, error?, code? }}
 *   kind 'function'  evaluate(x) → number|null (null where undefined)
 *   kind 'vertical'  x
 *   kind 'value'     value
 *   kind 'equation'  sides: two FUNCTION entries, the left and right sides
 *   kind 'points'    points: [{ x, y }]
 *   kind 'inequality' boundary (a function or vertical entry), side, strict
 *   kind 'error'     error (a sentence for the student), code
 *   kind 'empty'
 */
export const parseGraphEntry = (raw, { angleMode = ANGLE_MODES.RADIANS, scope = null } = {}) => {
  const original = String(raw ?? '');
  if (!original.trim()) return { kind: ENTRY_KINDS.EMPTY, text: '' };
  const outer = activeScope;
  activeScope = scope || NO_SCOPE;
  try {
    if (original.length > GRAPHING_LIMITS.maxInputLength) refuse('too-long', 'That line is too long. Split it into shorter lines.');
    const degrees = angleMode === ANGLE_MODES.DEGREES;
    // <= and >= are ≤ and ≥ (a pasted line; a typed one already holds the sign).
    const text = normalizeEntryText(original).replace(/<=/g, '≤').replace(/>=/g, '≥');
    const { body, restrictions, restricted } = takeRestrictions(text, degrees);
    if (!body.trim()) refuse('restriction', 'A restriction goes after a line, like y = 2x + 1 {x > 0}.');
    const entry = readLine(original, body, degrees);
    return restricted ? applyRestrictions(entry, restrictions) : entry;
  } catch (error) {
    if (error instanceof EntryError) return { kind: ENTRY_KINDS.ERROR, text: original, error: error.message, code: error.code };
    return { kind: ENTRY_KINDS.ERROR, text: original, error: 'This line could not be read.', code: 'unreadable' };
  } finally {
    activeScope = outer;
  }
};

/**
 * The letter a line gives a number to: "c" for C = 5h + 20 or m = 2, null for y = …, f(x) = …, x = 3, an
 * inequality or a fit. Read from the text alone, so it is known before any line has a value.
 */
export const letterDefinedBy = (raw) => {
  if (raw === null || raw === undefined) return null;
  let text;
  try {
    text = normalizeEntryText(raw).replace(/\s+/g, '');
  } catch {
    return null;
  }
  const match = /^([a-z])=(?!=)/.exec(text);
  if (!match || !isFreeLetter(match[1]) || /[~<>≤≥]/.test(text.replace(/\{[^}]*\}/g, ''))) return null;
  return match[1];
};

/** Read every line, never more than the panel shows. */
export const parseGraphEntries = (lines = [], options = {}) => (
  (Array.isArray(lines) ? lines : []).slice(0, GRAPHING_LIMITS.maxEntries).map((line) => parseGraphEntry(line, options))
);

/*
 * A TABLE (phase 3): an x column the student types, and a y column that is
 * either typed too (points to plot) or worked out from a rule in x (`formula`:
 * the right side of a line, 2x + 3). Each cell is read as a number the way a
 * line reads one; a row with no number for x, or no y, plots nothing.
 *
 * @param table  { x: string[], y: string[], formula?: string }
 * @returns {{ kind: 'points', points: {x,y}[], rows: {x,y}[], formulaError: string|null, table: true }}
 *   rows: one per table row, x and y each a number or null
 */
export const readTable = (table, options = {}) => {
  const xs = Array.isArray(table?.x) ? table.x : [];
  const ys = Array.isArray(table?.y) ? table.y : [];
  const formula = typeof table?.formula === 'string' && table.formula.trim() ? table.formula : null;
  const rule = formula ? parseGraphEntry(`y=${formula}`, options) : null;
  const ruleOk = rule?.kind === ENTRY_KINDS.FUNCTION;
  const count = Math.min(GRAPHING_LIMITS.maxPoints, Math.max(xs.length, formula ? 0 : ys.length));
  const rows = Array.from({ length: count }, (unused, index) => {
    const x = readNumberEntry(xs[index] ?? '', options); // eslint-disable-line no-use-before-define
    if (formula) return { x, y: x !== null && ruleOk ? rule.evaluate(x) : null };
    return { x, y: readNumberEntry(ys[index] ?? '', options) }; // eslint-disable-line no-use-before-define
  });
  return {
    kind: ENTRY_KINDS.POINTS,
    text: '',
    table: true,
    rows,
    points: rows.filter((row) => row.x !== null && row.y !== null).map(({ x, y }) => ({ x, y })),
    formulaError: formula && !ruleOk ? (rule?.error || 'Use a rule in x, like 2x + 3.') : null,
  };
};

/*
 * Read every row of the list: a line of text, or a table. Lines are read
 * together (phase 5): a letter given a number on one line (m = 2) is that
 * number on every other, and a function named on one line (f(x) = …) can be
 * called on any other, above or below it. A letter set twice keeps its first
 * value, and the second line says so. A function that calls itself, or two
 * that call each other, has no value (it is not followed for ever).
 *
 * @param options.regression  true where a fitted line may be worked out
 *   (y1 ~ mx1 + b): the calculator policy's key points. Off by default.
 */
const CALL_DEPTH = 12;
// One value may call named functions this many times in all. A line that calls itself several times
// (f(x) = f(x) + f(x)) would otherwise double its work at every level and freeze the page.
const CALL_BUDGET = 200;
export const parseCalculatorRows = (rows = [], options = {}) => {
  const list = (Array.isArray(rows) ? rows : []).slice(0, GRAPHING_LIMITS.maxEntries);
  const lineOf = (row) => (row?.type === 'table' ? null : String(row?.text ?? ''));
  // First: the letters that have a number, each on its own line. The FIRST line that starts "c =" sets c; a
  // later one is told so. A letter may be given other letters' numbers (c = 5h + 20 with h = 1 on any line), so
  // the lines are read again while that gives a letter a number; each letter gets its number once, and a loop
  // (a = b + 1, b = a + 1) never gets one.
  const values = {};
  const setOn = {};
  list.forEach((row, index) => {
    const name = letterDefinedBy(lineOf(row)); // eslint-disable-line no-use-before-define
    if (name && !has(setOn, name)) setOn[name] = index;
  });
  for (let pass = 0, found = true; found && pass <= list.length; pass += 1) {
    found = false;
    Object.entries(setOn).forEach(([name, index]) => {
      if (has(values, name)) return;
      const entry = parseGraphEntry(lineOf(list[index]), { ...options, scope: { values, functions: {} } });
      if (entry.kind === ENTRY_KINDS.SLIDER && entry.name === name) {
        values[name] = entry.value;
        found = true;
      }
    });
  }
  // Then: the functions that have a name. Each is called through a holder filled once its line is read.
  const holders = {};
  const functions = {};
  let depth = 0;
  let calls = 0;
  list.forEach((row) => {
    const match = /^([a-df-wz])\(x\)=/.exec(normalizeEntryText(lineOf(row) ?? '').replace(/\s+/g, ''));
    if (!match || has(values, match[1]) || has(functions, match[1])) return;
    const name = match[1];
    functions[name] = (value) => {
      if (depth === 0) calls = 0;
      calls += 1;
      if (depth >= CALL_DEPTH || calls > CALL_BUDGET || !holders[name]) return NaN;
      depth += 1;
      try {
        const result = holders[name](value);
        return result === null ? NaN : result;
      } finally {
        depth -= 1;
      }
    };
  });
  // Each table's points, by its number (table 1 is x1 and y1), for a fit: y1 ~ mx1 + b (phase 6). Whether a fit
  // is worked out at all is the host's decision (`regression`), off unless it says so.
  const tables = {};
  // (A table whose y column is a rule may call a named function: those lines are read before the tables are.)
  list.forEach((row) => {
    const text = lineOf(row);
    const match = text === null ? null : /^([a-df-wz])\(x\)=/.exec(normalizeEntryText(text).replace(/\s+/g, ''));
    if (!match || !has(functions, match[1]) || holders[match[1]]) return;
    const entry = parseGraphEntry(text, { ...options, scope: { values, functions } });
    if (entry.kind === ENTRY_KINDS.FUNCTION && entry.defines === match[1]) holders[match[1]] = entry.evaluate;
  });
  list.filter((row) => row?.type === 'table').forEach((row, index) => {
    tables[String(index + 1)] = readTable(row, { ...options, scope: { values, functions } }).points;
  });
  const scope = { values, functions, tables, regression: options.regression === true };
  // The named functions are read first, so a line above the one that names a function can use it (f(3)).
  const read = list.map((row) => (row?.type === 'table' ? null : parseGraphEntry(row?.text, { ...options, scope })));
  const fill = (entries) => entries.reduce((filled, entry) => {
    if (entry?.kind !== ENTRY_KINDS.FUNCTION || !entry.defines || !has(functions, entry.defines) || holders[entry.defines]) return filled;
    holders[entry.defines] = entry.evaluate;
    return true;
  }, false);
  fill(read);
  // A line that needs a named function to be read at all (a limit such as {x < f(2)}, or f(3)) is read again now
  // that every function is known; one that names a function itself only on this reading is kept as well.
  const again = () => read.map((entry, index) => (entry === null || entry.kind === ENTRY_KINDS.FUNCTION ? entry : parseGraphEntry(list[index]?.text, { ...options, scope })));
  let settled = again();
  if (fill(settled)) settled = again();
  return list.map((row, index) => {
    if (row?.type === 'table') return readTable(row, { ...options, scope });
    const entry = settled[index];
    const own = letterDefinedBy(lineOf(row)); // eslint-disable-line no-use-before-define
    if (own && has(setOn, own) && setOn[own] !== index && entry.kind !== ENTRY_KINDS.ERROR) {
      const where = setOn[own] + 1;
      return {
        kind: ENTRY_KINDS.ERROR,
        text: entry.text,
        code: 'set-twice',
        error: has(values, own) ? `${own} already has a value on line ${where}.` : `${own} is already set on line ${where}.`,
      };
    }
    return entry;
  });
};

/*
 * ZOOM TO FIT (phase 3): the view that shows every plotted point, with room
 * round them. One point, or points in a line across or up, still get a view
 * with some width and height. null when there is nothing to fit.
 */
export const fitViewport = (points = []) => {
  const list = (Array.isArray(points) ? points : []).filter((point) => Number.isFinite(point?.x) && Number.isFinite(point?.y));
  if (!list.length) return null;
  const range = (values) => {
    const low = Math.min(...values);
    const high = Math.max(...values);
    const span = high - low;
    const pad = span > 0 ? span * 0.15 : Math.max(1, Math.abs(low) * 0.5);
    // Points very close together still get the smallest view there is, round their middle; points at the edge of
    // what the graph can show get a view that stops at that edge.
    const least = GRAPHING_LIMITS.minViewWidth * 1.01;
    const widen = Math.max(0, (least - (span + 2 * pad)) / 2);
    const limit = GRAPHING_LIMITS.maxCoordinate;
    return [Math.max(-limit, low - pad - widen), Math.min(limit, high + pad + widen)];
  };
  const [left, right] = range(list.map((point) => point.x));
  const [bottom, top] = range(list.map((point) => point.y));
  return clampBox([left, top, right, bottom]); // eslint-disable-line no-use-before-define
};

/** y at one x for a graphed line, or null where it is undefined. */
export const evaluateAt = (entry, x) => (entry?.kind === ENTRY_KINDS.FUNCTION ? entry.evaluate(x) : null);

/**
 * A number a student typed into a small box (trace x, table start, step),
 * read by the same rules as a line: 2, −3, 1/2, 2pi and sqrt(2) are numbers.
 * An empty box, or anything that is not a single value, is null — never 0.
 */
export const readNumberEntry = (raw, options = {}) => {
  const entry = parseGraphEntry(raw, options);
  return entry.kind === ENTRY_KINDS.VALUE ? entry.value : null;
};

const tidy = (value) => Number(Number(value).toPrecision(12));

/**
 * A table of values: `rows` x-values from `start`, `step` apart. Bounded, and
 * an unusable start or step gives no rows rather than a guess.
 */
export const tableOfValues = (entry, { start = -3, step = 1, rows = 7 } = {}) => {
  if (entry?.kind !== ENTRY_KINDS.FUNCTION) return [];
  // An empty box is not 0 (Number('') and Number(null) both are).
  if (start === null || step === null || String(start).trim() === '' || String(step).trim() === '') return [];
  const first = Number(start);
  const gap = Number(step);
  const count = Math.max(0, Math.min(GRAPHING_LIMITS.maxTableRows, Math.floor(Number(rows) || 0)));
  if (!Number.isFinite(first) || !Number.isFinite(gap) || gap === 0) return [];
  if (Math.abs(first) > GRAPHING_LIMITS.maxCoordinate || Math.abs(gap) > GRAPHING_LIMITS.maxCoordinate) return [];
  return Array.from({ length: count }, (unused, index) => {
    const x = tidy(first + index * gap);
    return { x, y: entry.evaluate(x) };
  });
};

/** A number as the calculator shows it: up to 10 significant digits, a real minus sign. */
export const formatNumber = (value) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'undefined';
  if (value === 0) return '0';
  const magnitude = Math.abs(value);
  const text = magnitude >= 1e10 || magnitude < 1e-6
    ? value.toExponential(5).replace(/\.?0+e/, 'e').replace('e+', ' × 10^').replace('e-', ' × 10^-')
    : String(Number(value.toPrecision(10)));
  return text.replace(/-/g, '−');
};

/*
 * A TAPPED x, AS THE TRACE BOX SHOWS IT (TL18). A tap means an x only to
 * within a pixel, so it is rounded to the decimal place one pixel spans (a
 * view 20 wide on 400 pixels is 0.05 a pixel: two places), and a whole number
 * within a pixel is that whole number. Typed the way a student would type it.
 */
export const tapTraceText = (x, unitsPerPixel) => {
  const value = Number(x);
  const pixel = Number(unitsPerPixel);
  if (!Number.isFinite(value) || !Number.isFinite(pixel) || pixel <= 0) return '';
  const whole = Math.round(value);
  if (Math.abs(value - whole) <= pixel) return String(whole === 0 ? 0 : whole);
  const places = Math.min(10, Math.max(0, Math.ceil(-Math.log10(pixel))));
  const rounded = Number(value.toFixed(places));
  return String(rounded === 0 ? 0 : rounded);
};

/*
 * ZEROS, MINIMUM AND MAXIMUM — WHAT A HANDHELD'S zero / minimum / maximum
 * COMMANDS FIND, FOR THE PART OF THE GRAPH ON SCREEN.
 *
 * Numeric and bounded: the line is sampled at a fixed number of x-values
 * across the view, every sign change is narrowed by bisection, and every
 * turning point by golden-section search. A sign change across a break (1/x
 * at 0, tan x at π/2) is not a zero: the narrowed point must actually be near
 * y = 0. A turning point that touches y = 0 (x² at 0) is also a zero. A
 * "turning point" at a break (1/x² at 0) is refused: its value must be a
 * finite number the calculator can show, and a real turn: the line a sample
 * step away is strictly higher (or lower) on both sides, so the flat top of
 * a step function (floor x) is none. A flat stretch of y = 0 has no single
 * zero; where the line's domain starts or ends inside the view (sqrt x) the
 * edge is a zero if the line is 0 there. Turning values are reported as they
 * are, and "touches 0" means within floating-point error of the line's own
 * size nearby. The ends of the view are not turning points. Each list holds
 * at most a few
 * points; `more` says the view held more (sin x over a wide view).
 *
 * Like everything here it reads only the line the student typed.
 */
export const GRAPH_FEATURE_LIMITS = Object.freeze({ samples: 480, maxPerKind: 8 });

const bisectZero = (f, a, b, fa) => {
  let lo = a;
  let hi = b;
  let flo = fa;
  for (let step = 0; step < 64; step += 1) {
    const mid = (lo + hi) / 2;
    const fm = f(mid);
    if (fm === null) return null;
    if (fm === 0) return mid;
    if (Math.sign(fm) === Math.sign(flo)) { lo = mid; flo = fm; } else hi = mid;
  }
  return (lo + hi) / 2;
};

// Where an undefined stretch meets a defined one between a and b: the
// defined x nearest the undefined side.
const domainEdge = (f, a, b, undefinedAtA) => {
  let lo = a;
  let hi = b;
  for (let step = 0; step < 64; step += 1) {
    const mid = (lo + hi) / 2;
    if ((f(mid) === null) === undefinedAtA) lo = mid; else hi = mid;
  }
  return undefinedAtA ? (f(hi) === null ? null : hi) : (f(lo) === null ? null : lo);
};

const GOLDEN = (Math.sqrt(5) - 1) / 2;
const goldenTurn = (f, a, b, lowest) => {
  const score = (x) => {
    const y = f(x);
    if (y === null) return Number.NaN;
    return lowest ? y : -y;
  };
  let lo = a;
  let hi = b;
  let c = hi - GOLDEN * (hi - lo);
  let d = lo + GOLDEN * (hi - lo);
  let fc = score(c);
  let fd = score(d);
  for (let step = 0; step < 80; step += 1) {
    if (!Number.isFinite(fc) || !Number.isFinite(fd)) return null;
    if (fc < fd) { hi = d; d = c; fd = fc; c = hi - GOLDEN * (hi - lo); fc = score(c); } else { lo = c; c = d; fc = fd; d = lo + GOLDEN * (hi - lo); fd = score(d); }
  }
  return (lo + hi) / 2;
};

// A found x as the calculator reports it: 10 significant digits, and a value
// within a hair of 0 (relative to the view) is 0.
const settle = (value, span) => {
  if (Math.abs(value) < span * 1e-9) return 0;
  return Number(value.toPrecision(10));
};

// The shortest x near `x` (within half a sample step) that is as good: 0
// first, then x to 1, 2 … significant digits. 0 is tried on its own because
// in a zoomed view the search's own error (1e-8) is not small next to the
// view, and toPrecision never turns 1e-8 into 0.
const shortestEquivalent = (x, asGood, gap) => {
  const candidates = [0];
  for (let digits = 1; digits <= 12; digits += 1) candidates.push(Number(x.toPrecision(digits)));
  return candidates.find((candidate) => Math.abs(candidate - x) < gap / 2 && asGood(candidate)) ?? Number(x.toPrecision(12));
};

/*
 * A FLAT TURN IS PINNED BY ITS SHAPE, NOT BY ITS VALUE (W5-7's review note,
 * W6-4). Near (x − 2.718)⁶ − 3's minimum every x within about 0.02 of 2.718
 * computes −3 to the last digit, so "the shortest x that is as low" was 2.7 —
 * and zoomed in to [2.6, 2.8] that x was not a turn at all, and the minimum
 * vanished. A turn that rises faster than a parabola's (rise(d) / rise(d/2)
 * of 8 or more, measured where the rise is well above rounding error) is
 * anchored at the middle of its basin instead, between the two points where
 * it has risen by half that much (when a lower level agrees on the middle),
 * and rounding may move x only about as far as rounding error moves those
 * points. A parabola, a cubic's turn or a corner (|x|) returns null and is
 * read as before.
 *
 * @returns {{ center, reach, distance } | null}  distance: how far off the
 *   line has clearly risen, for the "real turn" test
 */
const flatTurn = (f, x, turnValue, tolerance, gap, span, lowest) => {
  const above = (t) => {
    const value = f(t);
    return value === null ? null : (lowest ? value - turnValue : turnValue - value);
  };
  const rise = (d) => {
    const leftRise = above(x - d);
    const rightRise = above(x + d);
    return leftRise === null || rightRise === null ? null : Math.min(leftRise, rightRise);
  };
  const clear = 1000 * tolerance;
  let d = gap;
  let risen = rise(d);
  while (risen !== null && risen <= clear && d * 2 <= span) {
    d *= 2;
    risen = rise(d);
  }
  if (risen === null || !(risen > clear)) return null;
  const half = rise(d / 2);
  if (half === null || !(half > 0)) return null;
  const order = Math.log2(risen / half);
  if (!(order >= 3)) return null;
  // One side of the basin: where the line has risen by `level`.
  const crossing = (outer, level) => {
    let near = x;
    let far = outer;
    for (let step = 0; step < 80; step += 1) {
      const mid = (near + far) / 2;
      const value = above(mid);
      if (value === null) return null;
      if (value > level) far = mid; else near = mid;
    }
    return (near + far) / 2;
  };
  const basin = (level) => {
    const left = crossing(x - d, level);
    const right = crossing(x + d, level);
    if (left === null || right === null) return null;
    const halfWidth = (right - left) / 2;
    // Rounding error in the line's value moves each crossing by about
    // tolerance ÷ slope there; the slope of a rise of order n is n·level/halfWidth.
    return { middle: (left + right) / 2, drift: (tolerance * halfWidth) / (order * level) };
  };
  const high = basin(risen / 2);
  const low = basin(risen / 16);
  if (!high || !low) return null;
  const reach = Math.max(3 * Math.max(high.drift, low.drift), 1e-12 * Math.max(1, Math.abs(x)));
  // A lopsided basin ((x − 1)⁴ + 0.001(x − 1)³) has no middle that is its
  // turn: the two levels' middles disagree. There the search's own x stands,
  // and only how far rounding may move it is capped.
  const symmetric = Math.abs(high.middle - low.middle) <= reach;
  return { center: symmetric ? high.middle : x, reach, distance: d };
};

/*
 * A FLAT TURN READS TO ITS OWN ROUNDING ERROR, NOT THE VIEW'S (TL17).
 *
 * The tolerance above stands in for the size of the line's terms with its
 * typical size on screen, which a flat turn's far walls inflate: (x − 3.14159)⁶
 * − 3 is about 10⁴ across [−10, 10], so its minimum read x = 3.1416 there and
 * 3.142 across [−50, 50]. At the basin's middle a flat turn changes by far
 * less than rounding error over a few millionths, so the spread of the line's
 * values there IS its rounding error, whatever form it was typed in (an
 * expanded sextic's large terms show up in it too). Eight times that spread
 * may only tighten the tolerance, and only when the basin, measured again at
 * that tolerance, still has a middle; otherwise the reading is flatTurn's.
 */
const NOISE_SAMPLES = 16;
const noiseAt = (f, x) => {
  const center = f(x);
  if (center === null) return null;
  const step = 1e-7 * Math.max(1, Math.abs(x));
  let spread = 0;
  for (let k = 1; k <= NOISE_SAMPLES; k += 1) {
    const left = f(x - k * step);
    const right = f(x + k * step);
    if (left === null || right === null) return null;
    spread = Math.max(spread, Math.abs(left - center), Math.abs(right - center));
  }
  return spread;
};

const flatTurnAtItsOwnPrecision = (f, x, turnValue, tolerance, gap, span, lowest) => {
  const flat = flatTurn(f, x, turnValue, tolerance, gap, span, lowest);
  if (!flat) return null;
  const asMeasured = { ...flat, tolerance };
  if (flat.center === x) return asMeasured;
  const noise = noiseAt(f, flat.center);
  const tighter = noise === null ? tolerance : Math.max(8 * noise, 4e-16 * Math.max(1, Math.abs(turnValue)));
  if (!(tighter < tolerance)) return asMeasured;
  const again = flatTurn(f, x, turnValue, tighter, gap, span, lowest);
  if (!again || again.center === x) return asMeasured;
  return { ...again, tolerance: tighter };
};

/**
 * @param entry  a FUNCTION entry from parseGraphEntry
 * @param view   { xMin, xMax } — the x-range on screen
 * @returns {{ zeros: number[], minima: {x,y}[], maxima: {x,y}[],
 *             more: { zeros: boolean, minima: boolean, maxima: boolean } } | null}
 */
export const findGraphFeatures = (entry, { xMin, xMax } = {}) => {
  if (entry?.kind !== ENTRY_KINDS.FUNCTION) return null;
  const left = Number(xMin);
  const right = Number(xMax);
  if (!Number.isFinite(left) || !Number.isFinite(right) || right <= left) return null;
  const limit = GRAPHING_LIMITS.maxCoordinate;
  if (Math.abs(left) > limit || Math.abs(right) > limit) return null;
  const f = (x) => entry.evaluate(x);
  const count = GRAPH_FEATURE_LIMITS.samples;
  const span = right - left;
  const gap = span / count;
  const xs = Array.from({ length: count + 1 }, (unused, index) => left + index * gap);
  const ys = xs.map((x) => f(x));
  const sizes = ys.filter((y) => y !== null).map(Math.abs).sort((a, b) => a - b);
  // The line's typical size on screen (its median |y|).
  const viewScale = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 1;
  // "Is y = 0 here": within floating-point error of the line's size a sample
  // step either side (10000x² + 0.01 does not touch 0; x² does).
  const nearZeroAt = (x, y) => {
    if (y === null) return false;
    if (y === 0) return true;
    const local = Math.max(...[f(x - gap), f(x + gap)].filter((value) => value !== null).map(Math.abs), 0);
    return Math.abs(y) <= local * 1e-10;
  };

  const zeros = [];
  const addZero = (x) => {
    const at = settle(x, span);
    if (!zeros.some((known) => Math.abs(known - at) < gap / 2)) zeros.push(at);
  };
  for (let index = 0; index <= count; index += 1) {
    const y = ys[index];
    // A sample exactly on y = 0 is a zero; a run of them is a flat stretch
    // of y = 0 (y = 0 itself, floor(x) on [0, 1)), which has no single zero.
    if (y === 0) {
      if (ys[index - 1] !== 0 && ys[index + 1] !== 0) addZero(xs[index]);
      continue;
    }
    const next = ys[index + 1];
    if (index === count || next === undefined || next === 0) continue;
    // The edge of the line's domain (sqrt(x − 0.3) starts at 0.3): find it,
    // and it is a zero if the line is 0 there.
    if ((y === null) !== (next === null)) {
      const edge = domainEdge(f, xs[index], xs[index + 1], y === null);
      if (edge !== null) {
        const at = shortestEquivalent(edge, (candidate) => f(candidate) !== null && Math.abs(f(candidate)) <= Math.abs(f(edge)), gap);
        if (nearZeroAt(at, f(at))) addZero(at);
      }
      continue;
    }
    if (y === null || next === null || Math.sign(y) === Math.sign(next)) continue;
    const root = bisectZero(f, xs[index], xs[index + 1], y);
    if (root !== null && nearZeroAt(root, f(root))) addZero(root);
  }

  const turns = (lowest) => {
    const found = [];
    for (let index = 1; index < count; index += 1) {
      const [a, b, c] = [ys[index - 1], ys[index], ys[index + 1]];
      if (a === null || b === null || c === null) continue;
      const isTurn = lowest ? (a > b && b <= c) : (a < b && b >= c);
      if (!isTurn) continue;
      const x = goldenTurn(f, xs[index - 1], xs[index + 1], lowest);
      if (x === null) continue;
      const turnValue = f(x);
      if (turnValue === null || Math.abs(turnValue) > limit) continue;
      // Golden-section search pins x only to about 8 digits (1.000000006 for
      // 1): take the shortest x within the bracket that is as low (or high).
      // "As good": no worse than the search's own point, within the rounding
      // error of evaluating this line. That error follows the size of the
      // line's terms, not of its value: x² + 10x + 24 is −1 at −5 exactly, yet
      // at the search's −5.00000002 it computes 3.6e−15 lower, from terms of 25
      // and 50. The line's typical size on screen stands in for its terms.
      const local = Math.max(...[f(x - gap), f(x + gap)].filter((value) => value !== null).map((value) => Math.abs(value - turnValue)), 0);
      const tolerance = 1e-14 * Math.max(1, Math.abs(turnValue), local, viewScale);
      // A flat turn (a sixth power's) is anchored at its basin's middle and
      // rounded only as far as its shape allows; see flatTurn. Its rounding
      // error is then measured where it turns (TL17), which may only tighten
      // the reading.
      const flat = flatTurnAtItsOwnPrecision(f, x, turnValue, tolerance, gap, span, lowest);
      const near = flat ? flat.tolerance : tolerance;
      const at = shortestEquivalent(flat ? flat.center : x, (candidate) => {
        const value = f(candidate);
        if (value === null) return false;
        return (lowest ? value <= turnValue : value >= turnValue) || Math.abs(value - turnValue) <= near;
      }, flat ? 2 * flat.reach : gap);
      const y = f(at);
      if (y === null) continue;
      // A real turn: a step's gap away on both sides the line is strictly
      // higher (for a minimum) or lower. The flat top of a step, or the edge
      // of a jump, is not one. A flat turn is tested where it has clearly
      // risen: a step away it computes the same value.
      const probe = flat ? Math.max(gap, flat.distance) : gap;
      const before = f(at - probe);
      const after = f(at + probe);
      if (before === null || after === null) continue;
      if (lowest ? !(before > y && after > y) : !(before < y && after < y)) continue;
      if (found.some((known) => Math.abs(known.x - at) < gap / 2)) continue;
      // The turn's own value (a minimum of 0.01 is 0.01); 0 only when it is 0
      // within floating-point error of the line's size nearby, the same test
      // as a touching zero ((x − 1/3)² at 1/3 is 0, not 1.1 × 10^−13).
      const touches = nearZeroAt(at, y);
      found.push({ x: at, y: touches ? 0 : Number(y.toPrecision(10)) });
      if (touches) addZero(at);
    }
    return found;
  };
  const minima = turns(true);
  const maxima = turns(false);
  zeros.sort((a, b) => a - b);
  const cap = GRAPH_FEATURE_LIMITS.maxPerKind;
  return {
    zeros: zeros.slice(0, cap),
    minima: minima.slice(0, cap),
    maxima: maxima.slice(0, cap),
    more: { zeros: zeros.length > cap, minima: minima.length > cap, maxima: maxima.length > cap },
  };
};

/*
 * WHERE TWO LINES MEET — A HANDHELD'S intersect COMMAND, FOR THE PART OF THE
 * GRAPH ON SCREEN (TL18; the rest of #383 R3).
 *
 * Two lines of x meet where their difference is 0, so this is the zero search
 * above run on f − g: the same sampling, narrowing and "near 0" test, and the
 * same cap. A crossing's y is the lines' value at the narrowed x, before that
 * x is rounded for display. A vertical line x = a meets a line of x once, at
 * (a, f(a)), when a is on screen and f is defined there.
 *
 * Lines that are the same (2(x + 1) and 2x + 2) differ only by rounding error,
 * which would read as dozens of crossings; a difference that small is 0, and
 * `together` says whether the lines lie on top of each other on all of the
 * screen ('all'), on a stretch of it ('part': abs(x) and x), or nowhere
 * (false). Lines on top of each other have no single crossing there.
 *
 * @returns {{ points: {x,y}[], more: boolean, together: 'all' | 'part' | false } | null}
 *   null when either entry is not a line (a calculation, an error, empty)
 */
export const findIntersections = (first, second, { xMin, xMax, yMin, yMax } = {}) => {
  const left = Number(xMin);
  const right = Number(xMax);
  if (!Number.isFinite(left) || !Number.isFinite(right) || right <= left) return null;
  const lineKinds = [ENTRY_KINDS.FUNCTION, ENTRY_KINDS.VERTICAL];
  if (!lineKinds.includes(first?.kind) || !lineKinds.includes(second?.kind)) return null;
  const span = right - left;
  const height = Number(yMax) - Number(yMin);
  const ySpan = Number.isFinite(height) && height > 0 ? height : span;
  const none = { points: [], more: false, together: false };

  if (first.kind === ENTRY_KINDS.VERTICAL && second.kind === ENTRY_KINDS.VERTICAL) {
    return first.x === second.x ? { ...none, together: 'all' } : none;
  }
  if (first.kind === ENTRY_KINDS.VERTICAL || second.kind === ENTRY_KINDS.VERTICAL) {
    const [vertical, line] = first.kind === ENTRY_KINDS.VERTICAL ? [first, second] : [second, first];
    const y = vertical.x >= left && vertical.x <= right ? line.evaluate(vertical.x) : null;
    return y === null ? none : { ...none, points: [{ x: vertical.x, y: settle(y, ySpan) }] };
  }

  const f = (x) => first.evaluate(x);
  const difference = (x) => {
    const a = f(x);
    const b = second.evaluate(x);
    if (a === null || b === null) return null;
    const gap = a - b;
    return Math.abs(gap) <= 1e-12 * Math.max(1, Math.abs(a), Math.abs(b)) ? 0 : gap;
  };
  const found = findGraphFeatures({ kind: ENTRY_KINDS.FUNCTION, evaluate: difference }, { xMin: left, xMax: right });
  if (!found) return null;

  const count = GRAPH_FEATURE_LIMITS.samples;
  const gap = span / count;
  const samples = Array.from({ length: count + 1 }, (unused, index) => difference(left + index * gap));
  const defined = samples.filter((value) => value !== null);
  const onTop = samples.some((value, index) => value === 0 && samples[index + 1] === 0);
  const together = defined.length && defined.every((value) => value === 0) ? 'all' : (onTop ? 'part' : false);

  // The crossing before rounding: narrowed again inside half a sample step,
  // so y is not off by the rounding of x (slope × 5 × 10^-11).
  const unrounded = (x) => {
    const a = x - gap / 2;
    const b = x + gap / 2;
    const da = difference(a);
    const db = difference(b);
    if (da === null || db === null || da === 0 || db === 0 || Math.sign(da) === Math.sign(db)) return x;
    return bisectZero(difference, a, b, da) ?? x;
  };
  const points = found.zeros
    .map((x) => ({ x, y: f(unrounded(x)) }))
    .filter(({ y }) => y !== null)
    .map(({ x, y }) => ({ x, y: settle(y, ySpan) }));
  return { points, more: found.more.zeros, together };
};

const clampBox = ([left, top, right, bottom]) => {
  const limit = GRAPHING_LIMITS.maxCoordinate;
  const width = right - left;
  const height = top - bottom;
  if (![left, top, right, bottom].every(Number.isFinite) || width <= 0 || height <= 0) return [...DEFAULT_VIEWPORT];
  if (width < GRAPHING_LIMITS.minViewWidth || height < GRAPHING_LIMITS.minViewWidth) return null;
  if (width > GRAPHING_LIMITS.maxViewWidth || height > GRAPHING_LIMITS.maxViewWidth) return null;
  if (Math.abs(left) > limit || Math.abs(right) > limit || Math.abs(top) > limit || Math.abs(bottom) > limit) return null;
  return [left, top, right, bottom];
};

/**
 * Zoom about the middle of the view. factor < 1 zooms in. A zoom past the
 * limits leaves the view as it was.
 */
export const zoomViewport = (box, factor) => {
  const scale = Number(factor);
  if (!Number.isFinite(scale) || scale <= 0) return [...box];
  const [left, top, right, bottom] = box;
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  const halfWidth = ((right - left) / 2) * scale;
  const halfHeight = ((top - bottom) / 2) * scale;
  return clampBox([cx - halfWidth, cy + halfHeight, cx + halfWidth, cy - halfHeight]) || [...box];
};

/** Move the view by a fraction of its own width (dx) and height (dy). */
export const panViewport = (box, dx = 0, dy = 0) => {
  const [left, top, right, bottom] = box;
  const shiftX = (right - left) * (Number(dx) || 0);
  const shiftY = (top - bottom) * (Number(dy) || 0);
  return clampBox([left + shiftX, top + shiftY, right + shiftX, bottom + shiftY]) || [...box];
};

/*
 * THE WINDOW, AS A STUDENT TYPES IT (Desmos-like calculator, phase 1): four
 * numbers, x from xMin to xMax and y from yMin to yMax. A window the
 * calculator cannot show says why, in a sentence, and changes nothing.
 *
 * @returns {{ box: number[] } | { error: string }}
 */
export const viewportFromWindow = ({ xMin, xMax, yMin, yMax } = {}) => {
  const values = [xMin, xMax, yMin, yMax].map((value) => (typeof value === 'number' ? value : null));
  if (values.some((value) => value === null || !Number.isFinite(value))) return { error: 'Type a number in each box.' };
  const [left, right, bottom, top] = values;
  if (!(left < right)) return { error: 'The smallest x must be less than the largest x.' };
  if (!(bottom < top)) return { error: 'The smallest y must be less than the largest y.' };
  const box = clampBox([left, top, right, bottom]);
  if (!box) return { error: 'That window is too large or too small for this calculator.' };
  return { box };
};

/*
 * THE VIEW A FRESH CALCULATOR OPENS ON, FOR THE SHAPE OF ITS GRAPH (phase 2).
 * x runs from −10 to 10 and one unit is as tall as it is wide, as on the
 * test-day calculator: a graph twice as tall as it is wide shows y from −20
 * to 20. Without a size (not measured yet) it is the square DEFAULT_VIEWPORT.
 */
export const homeViewport = ({ width, height } = {}) => {
  const w = Number(width);
  const h = Number(height);
  if (!(w > 0) || !(h > 0)) return [...DEFAULT_VIEWPORT];
  const half = Number((10 * (h / w)).toPrecision(6));
  return [-10, half, 10, -half];
};

/** Are two views the same, to within a thousandth of their size? */
export const sameViewport = (a, b) => {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== 4 || b.length !== 4) return false;
  const size = Math.max(Math.abs(a[2] - a[0]), Math.abs(a[1] - a[3]), 1e-9);
  return a.every((value, index) => Math.abs(value - b[index]) <= size * 1e-3);
};

/*
 * The graph changed size (the list was hidden, the panel resized): x keeps
 * its range, and y keeps its middle and its scale against x, so a circle
 * stays a circle and a line keeps its steepness on screen.
 */
export const resizeViewport = (box, before, after) => {
  const [left, top, right, bottom] = box;
  const sizes = [before?.width, before?.height, after?.width, after?.height].map(Number);
  if (!sizes.every((value) => value > 0)) return [...box];
  const [w0, h0, w1, h1] = sizes;
  const perPixelX = (right - left) / w0;
  const perPixelY = (top - bottom) / h0;
  const half = ((perPixelY / perPixelX) * ((right - left) / w1) * h1) / 2;
  const middle = (top + bottom) / 2;
  return clampBox([left, middle + half, right, middle - half]) || [...box];
};

/** A round step near `raw`: 1, 2 or 5 times a power of ten. */
export const niceStep = (raw) => {
  const value = Math.abs(Number(raw));
  if (!Number.isFinite(value) || value === 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const scaled = value / power;
  const round = scaled < 1.5 ? 1 : scaled < 3.5 ? 2 : scaled < 7.5 ? 5 : 10;
  return Number((round * power).toPrecision(12));
};

/**
 * The next x a trace moves to with an arrow key: the next multiple of a round
 * step (a twentieth of the view; a tenth of that for a fine step), so a
 * student lands on whole numbers and reads exact values.
 */
export const traceStepX = (x, direction, box, { fine = false } = {}) => {
  const [left, , right] = box;
  const step = niceStep((right - left) / 20) / (fine ? 10 : 1);
  const from = Number.isFinite(Number(x)) ? Number(x) : (left + right) / 2;
  const snapped = direction > 0 ? Math.floor(from / step + 1e-9) * step + step : Math.ceil(from / step - 1e-9) * step - step;
  const next = Math.min(right, Math.max(left, snapped));
  return Number(next.toPrecision(12)) + 0;
};

export default parseGraphEntry;
