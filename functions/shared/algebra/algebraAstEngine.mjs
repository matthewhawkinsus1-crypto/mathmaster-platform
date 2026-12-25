import { OperatorNode, ParenthesisNode, evaluate, parse, simplify } from './safeMath.mjs';
import { gcdInteger, makeRational, reducedNumberValue } from './algebraExactRational.mjs';
import { expandTargetProduct, latexToExpression, letterRunsAsProducts } from './latexToExpression.mjs';

const EPSILON = 1e-9;
const nearlyEqual = (left, right) => Math.abs(Number(left) - Number(right)) <= EPSILON;
const cleanNumber = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return number;
  if (nearlyEqual(number, Math.round(number))) return Math.round(number);
  return Number(number.toFixed(10));
};

const nodeComplexity = (expression) => {
  try {
    return parse(String(expression)).filter(() => true).length + String(expression).length / 12;
  } catch {
    return String(expression).length;
  }
};

// Count mathematical AST nodes without letting harmless presentation changes
// (extra parentheses, spacing, implicit-multiplication formatting) masquerade as
// student work. This is deliberately separate from nodeComplexity: complexity is
// still useful for deciding whether a move made algebraic progress, while a
// manual simplification box should appear only when the mathematical structure
// itself actually shrinks.
const mathematicalNodeCount = (expression) => {
  try {
    // ParenthesisNode is presentation/grouping structure, not additional
    // mathematics. MathJS preserves explicit parentheses in the unsimplified
    // operation, so counting them made (d)/(r) look more complex than d/r and
    // incorrectly opened a manual simplification box. Count only meaningful
    // operators, symbols, constants, functions, etc.
    return parse(String(expression))
      .filter((node) => node.type !== 'ParenthesisNode')
      .length;
  } catch {
    return String(expression).replace(/[\s()]/g, '').length;
  }
};

const symbolsIn = (expression) => {
  try {
    return [...new Set(parse(String(expression)).filter((node) => node.isSymbolNode).map((node) => node.name))];
  } catch {
    return [];
  }
};

// Rewriting a line into y = mx + b or y = a(x - c) is a y-objective. Every
// other target form keeps the historical default of isolating x.
const LINE_TARGET_FORMS = ['slopeIntercept', 'factoredLinear'];

/*
 * A GROUP THE TEACHER WROTE BEHIND A MINUS SIGN STAYS ONE TERM (TL22; H-107).
 *
 * The term splitter (splitAdditiveTerms) reads through every bracket in a sum,
 * and must: the engine writes its own operands in brackets — subtracting 3
 * from 2x + 5 stores (2x + 5) - (3) — and the board has to show 2x + 5 - 3.
 * It cannot tell those brackets from one a teacher wrote, so 5 − (x + 2)
 * reached the board as 5 − x − 2: the sign step the item teaches was done
 * for the student. So where an authored equation is read, a sum in brackets
 * behind a minus — 5 − (x + 2), or a leading −(x + 2) — is stored as the unit
 * product the systems engine already writes for a substituted group,
 * 5 − 1 * (x + 2), which every splitter keeps whole (student push Q). It is
 * drawn exactly as written, 5 − (x + 2), and the student removes the brackets
 * with Simplify's sign step.
 *
 * Nothing else changes: the side's value, its LaTeX and its step key
 * (compactStepStateKey) are the authored side's, so a device and the server
 * on either side of a deploy agree on where the work started. A side with no
 * such group is returned exactly as authored. A group behind a plus,
 * 5 + (x + 2), is left alone: removing it changes no sign, and the board
 * already draws it without the brackets.
 */
const isSumNode = (node) => node?.type === 'OperatorNode' && ['add', 'subtract'].includes(node.fn) && node.args?.length === 2;
const authoredGroupedSum = (node) => {
  let current = node;
  while (current?.type === 'ParenthesisNode' && current.content?.type === 'ParenthesisNode') current = current.content;
  return current?.type === 'ParenthesisNode' && isSumNode(current.content) ? current : null;
};
const unitTimes = (unit, group) => new OperatorNode('*', 'multiply', [parse(String(unit)), group]);

export const keepAuthoredGroups = (expression) => {
  const text = String(expression ?? '');
  let root;
  try {
    root = parse(text);
  } catch {
    return text;
  }
  let changed = false;
  // The side's additive chain, as the splitter walks it. `leading`: nothing
  // stands before this term, so a minus here is the side's own first sign.
  const walk = (node, leading) => {
    if (node?.type === 'OperatorNode' && node.fn === 'add' && node.args?.length === 2) {
      return new OperatorNode(node.op, node.fn, [walk(node.args[0], leading), walk(node.args[1], false)], node.implicit);
    }
    if (node?.type === 'OperatorNode' && node.fn === 'subtract' && node.args?.length === 2) {
      const group = authoredGroupedSum(node.args[1]);
      if (group) changed = true;
      return new OperatorNode(node.op, node.fn, [walk(node.args[0], leading), group ? unitTimes(1, group) : walk(node.args[1], false)], node.implicit);
    }
    if (leading && node?.type === 'OperatorNode' && node.fn === 'unaryMinus' && node.args?.length === 1) {
      const group = authoredGroupedSum(node.args[0]);
      if (group) {
        changed = true;
        return unitTimes(-1, group);
      }
    }
    if (node?.type === 'ParenthesisNode' && isSumNode(node.content)) return new ParenthesisNode(walk(node.content, true));
    return node;
  };
  const rewritten = walk(root, true);
  return changed ? rewritten.toString({ parenthesis: 'keep', implicit: 'hide' }) : text;
};

export const parseEquationInput = (question = {}) => {
  const lineTarget = LINE_TARGET_FORMS.includes(question.targetForm) ? question.targetForm : null;
  const objective = {
    kind: question.objective?.kind || question.objectiveKind || lineTarget || 'isolate',
    variable: String(question.objective?.variable || question.solveFor || question.variable || (lineTarget ? 'y' : 'x')),
    // `simplifyRequired` is retained as a presentation/coaching preference for
    // older authored questions. It no longer blocks completion by itself.
    // A question must explicitly opt into STRICT final-form grading with
    // `requireSimplifiedFinalForm: true`. This lets a student keep an
    // equivalent unsimplified opposite side while still demonstrating the
    // actual solving objective: isolate the requested variable.
    simplifyRequired: question.objective?.simplifyRequired ?? question.simplifyRequired ?? true,
    requireSimplifiedFinalForm: question.objective?.requireSimplifiedFinalForm ?? question.requireSimplifiedFinalForm ?? false,
    targetForm: question.objective?.targetForm || question.targetForm || null,
    // Only the linear standard-form target (#341) names several variables.
    // Added only when authored so every other objective keeps its exact shape.
    ...(Array.isArray(question.objective?.variables) ? { variables: question.objective.variables.map(String) } : {}),
  };
  // `equationLatex` is read too, and it has to be. The platform's own authoring
  // catalogue lists it as a stepAlgebra field and its worked example uses it —
  // but nothing ever translated it into what this parser reads, so a question
  // authored exactly as documented reached the student as "This question could
  // not be displayed". It is converted rather than parsed as-is, because
  // `\frac{x}{2}=3` is not an expression until the LaTeX is unwrapped.
  const parts = question.leftExpression && question.rightExpression
    ? [question.leftExpression, question.rightExpression]
    : String(question.equation || question.equationAscii || question.initialEquation || question.equationLatex || '').split('=');
  if (parts.length !== 2) throw new Error('Step-by-step algebra questions require one equation with one equals sign.');
  const [left, right] = expandTargetProduct(parts.map(latexToExpression).join('='), objective.variable).split('=');
  // A sum the teacher bracketed behind a minus stays one term (TL22, above).
  return { left: keepAuthoredGroups(left), right: keepAuthoredGroups(right), variable: objective.variable, objective };
};

const equationSymbolsContext = (equation) => [equation?.left, equation?.right, equation?.variable];

// A saved board can still contain compact products from before they were
// expanded on opening. Read them against the authored formula's factors.
export const readSavedEquationProducts = (equation, pristine) => {
  if (!equation || !pristine) return equation;
  const context = equationSymbolsContext(pristine);
  return {
    ...equation,
    left: letterRunsAsProducts(equation.left, context),
    right: letterRunsAsProducts(equation.right, context),
  };
};

// --- Traditional multiplication notation -------------------------------------
//
// mathjs writes products with \cdot. Mathematics does not: it writes a factor
// against a parenthesis, or two symbols side by side. A student who reads
// `\left(x+1\right)\cdot5` in the workspace and `5(x+1)` everywhere else is
// being taught a notation they will have to unlearn, so every \cdot is
// rewritten here rather than being patched at each call site.
//
// The four shapes, and what each becomes:
//   A · (group)   →  A(group)          juxtaposition
//   (group) · B   →  B(group)          the scalar moves in front
//   2 · x  /  x·y →  2x  /  xy         juxtaposition
//   anything else →  A(B)              parenthesised, never a dot: 2(3), x(1)

const GROUP_OPEN = '\\left(';
const GROUP_CLOSE = '\\right)';

// Walk back from the `\right)` at `endIndex` to its matching `\left(`.
const matchingGroupStart = (text, endIndex) => {
  let depth = 0;
  let index = endIndex;
  while (index >= 0) {
    if (text.startsWith(GROUP_CLOSE, index)) { depth += 1; index -= 1; continue; }
    if (text.startsWith(GROUP_OPEN, index)) {
      depth -= 1;
      if (depth === 0) return index;
    }
    index -= 1;
  }
  return -1;
};

// mathjs writes a symbol it also knows as a unit -- b, h, l, A, N, T -- as
// \mathrm{b}, so a plain [a-zA-Z] test misses exactly the letters school
// formulas are made of, and `b \cdot h` fell through to the parenthesised
// fallback as b(h). A literal equation must read A = bh.
const OPERAND_SOURCE = '\\d+(?:\\.\\d+)?|\\\\mathrm\\{[A-Za-z]+\\}|[a-zA-Z]|\\\\[a-zA-Z]+';
const SIMPLE_OPERAND = new RegExp(`^(?:${OPERAND_SOURCE})$`);
const OPERAND_AT_END = new RegExp(`(${OPERAND_SOURCE})$`);
const OPERAND_AT_START = new RegExp(`^(${OPERAND_SOURCE})`);

// mathjs marks any symbol that shares a name with a unit as upright text.
// Upright is how units are set; a VARIABLE is italic, and A = bh should not be
// rendered as though A were amperes and h were hours.
const unwrapSingleLetterUnits = (latex) => String(latex).replace(/\\mathrm\{([A-Za-z])\}/g, '$1');

const cleanImplicitMultiplicationLatex = (latex) => {
  // A hidden implicit product is joined with a TeX tie, -2~ x, which draws as
  // a space: the balance board read "−2 x" (pass 3, Q-31). A plain space is
  // ignored in math mode, so -2 x draws as -2x, and it still separates the
  // factors for every reader of this LaTeX: latexToExpression reads b h back
  // as b times h (never the symbol bh), and \pi r stays \pi then r.
  let text = unwrapSingleLetterUnits(latex).replace(/\s*~\s*/g, ' ');
  let guard = 40;

  while (text.includes('\\cdot') && guard > 0) {
    guard -= 1;
    const at = text.indexOf('\\cdot');
    const before = text.slice(0, at).replace(/\s+$/, '');
    const after = text.slice(at + '\\cdot'.length).replace(/^\s+/, '');

    // A · (group) — simply juxtapose.
    if (after.startsWith(GROUP_OPEN)) { text = `${before}${after}`; continue; }

    // (group) · B — the scalar belongs in front of the group.
    if (before.endsWith(GROUP_CLOSE)) {
      const groupStart = matchingGroupStart(before, before.length - GROUP_CLOSE.length);
      const operandMatch = after.match(OPERAND_AT_START);
      if (groupStart >= 0 && operandMatch) {
        const prefix = before.slice(0, groupStart);
        const group = before.slice(groupStart);
        // A grouped FRACTION is a coefficient, not a group: (5/2) · x is
        // written (5/2)x, never x(5/2). Moving the letter in front turned
        // -(5/2)x into -x(5/2) in the workspace and the work history.
        // A grouped NUMBER is the same: 4 · 2 · x (the substitution 4(2x))
        // arrives here as 4(2) · x and read 4x(2) on the balance board.
        const inner = group.slice(GROUP_OPEN.length, -GROUP_CLOSE.length).trim();
        if (/^-?(?:\d+(?:\.\d+)?|\\frac\{[^{}]*\}\{[^{}]*\})$/.test(inner) && /^[a-zA-Z\\]/.test(operandMatch[1])) {
          text = `${before}${after}`;
          continue;
        }
        text = `${prefix}${operandMatch[1]}${group}${after.slice(operandMatch[1].length)}`;
        continue;
      }
    }

    // Two simple operands sit side by side, unless the second is a number:
    // `23` is not two times three, and `x1` is not x times one (it reads as
    // "x one", and a factor of 1 left on the board showed as x1 in One
    // Simplify's "Remove 1" part, GR27). Both are parenthesised instead:
    // 2(3), x(1). compactStepStateKey keeps a state drawn x1 before this the
    // same state.
    const leftOperand = before.match(OPERAND_AT_END);
    const rightOperand = after.match(OPERAND_AT_START);

    // A braced construct (a stacked fraction, a power) followed by a letter is
    // written against it: \frac{5}{2}x and x^{2}y, not \frac{5}{2}(x).
    if (before.endsWith('}') && rightOperand && /^(?:[a-zA-Z]|\\mathrm\{[A-Za-z]+\})$/.test(rightOperand[1])) {
      text = `${before}${after}`;
      continue;
    }
    const numberSecond = rightOperand && /^\d/.test(rightOperand[1]);
    if (leftOperand && rightOperand && SIMPLE_OPERAND.test(rightOperand[1]) && !numberSecond) {
      // TeX consumes consecutive letters as one command (`\pir`), so keep
      // a delimiter between a control word and the next letter factor.
      const delimiter = /^\\[a-zA-Z]+$/.test(leftOperand[1]) && /^[a-zA-Z]/.test(after) ? ' ' : '';
      text = `${before}${delimiter}${after}`;
      continue;
    }

    // Anything else becomes a factor against a parenthesis. Never a dot.
    // Wrap only the immediate right operand, never the remaining TeX suffix.
    // Otherwise a product inside a fraction numerator can swallow the
    // denominator braces and render nonsense such as 3(209).
    if (rightOperand) {
      text = `${before}${GROUP_OPEN}${rightOperand[1]}${GROUP_CLOSE}${after.slice(rightOperand[1].length)}`;
      continue;
    }

    // If the lightweight scanner cannot isolate a safe operand, keep the
    // explicit multiplication instead of corrupting the LaTeX structure.
    text = `${before}\\cdot ${after}`;
    break;
  }

  return text;
};

export const simplifyExpression = (expression) => simplify(parse(String(expression))).toString({ parenthesis: 'auto', implicit: 'hide' });
// Student-controlled cleanup. This is intentionally narrower than MathJS's
// general simplify(): clicking Simplify may combine a one-variable linear
// expression, perform arithmetic, or honor a visible cancellation, but it does
// not unexpectedly factor/rearrange an unrelated multi-symbol expression.
const formatStudentLinearExpression = ({ coefficient, constant }, variable) => {
  const pieces = [];
  if (!nearlyEqual(coefficient, 0)) {
    if (nearlyEqual(coefficient, 1)) pieces.push(variable);
    else if (nearlyEqual(coefficient, -1)) pieces.push(`-${variable}`);
    else pieces.push(`${cleanNumber(coefficient)} * ${variable}`);
  }
  if (!nearlyEqual(constant, 0)) {
    if (!pieces.length) pieces.push(String(cleanNumber(constant)));
    else if (constant > 0) pieces.push(`+ ${cleanNumber(constant)}`);
    else pieces.push(`- ${Math.abs(cleanNumber(constant))}`);
  }
  return pieces.join(' ') || '0';
};

export const simplifyStudentExpression = (expression, variable = 'x') => {
  const original = String(expression ?? '').trim();
  if (!original) return original;
  const symbols = symbolsIn(original).filter((name) => !['e', 'pi'].includes(name));
  if (!symbols.length) {
    try { return simplifyExpression(original); } catch { return original; }
  }
  if (symbols.length === 1 && symbols[0] === variable) {
    try { return formatStudentLinearExpression(getLinearForm(original, variable), variable); } catch { /* fall through */ }
  }
  try {
    const structural = structuralCancellation(original);
    if (structural?.pairs?.length && structural.resultExpression !== original) {
      return simplifyStudentExpression(structural.resultExpression, variable);
    }
  } catch {
    // Preserve the student's expression if a safe cleanup cannot be identified.
  }
  return original;
};

// --- Redundant grouping ---------------------------------------------------------
//
// The engine wraps every operand it builds in parentheses so the MathJS text is
// unambiguous: subtracting 5x from 6 is stored as (6) - (5 x), and dividing
// that by 2 as ((6) - (5 x)) / (2). Those wrappers are bookkeeping, not the
// student's mathematics, yet `parenthesis: 'keep'` drew every one of them, so
// the committed y = (6 - 5x)/2 reached the workspace and the work history as
// y = ((6) - (5x))/(2) with a doubled bracket inside the fraction.
//
// Only grouping that provably changes nothing is dropped, and only here, at the
// LaTeX boundary: the stored expression keeps every wrapper, and every grouping
// a student can see a reason for stays — a factor against a group 3(x - 2), a
// product of numbers 3(20/9), a distributed product (-2/3)(x), a negative
// after a minus sign 8 - (-3), a sum after a minus sign 6 - (x + 1).
const isParenthesis = (node) => node?.type === 'ParenthesisNode';
const unwrapGrouping = (node) => {
  let current = node;
  while (isParenthesis(current)) current = current.content;
  return current;
};

// Does the written form of `node` begin with a minus sign?
const leadsWithMinus = (node) => {
  const current = unwrapGrouping(node);
  if (!current) return false;
  if (current.type === 'ConstantNode') return typeof current.value === 'number' && current.value < 0;
  if (current.type === 'OperatorNode' && current.fn === 'unaryMinus') return true;
  if (current.type === 'OperatorNode' && ['multiply', 'divide', 'add', 'subtract'].includes(current.fn) && current.args?.length) {
    return !isParenthesis(current.args[0]) && leadsWithMinus(current.args[0]);
  }
  return false;
};

const isAdditive = (node) => node?.type === 'OperatorNode' && ['add', 'subtract'].includes(node.fn) && node.args?.length === 2;

const groupingIsRedundant = (parent, argIndex, content) => {
  // The whole expression, and each side of a fraction bar, are already grouped.
  if (!parent) return true;
  if (parent.type === 'OperatorNode' && parent.fn === 'divide') return true;
  if (parent.type === 'OperatorNode' && ['add', 'subtract'].includes(parent.fn) && parent.args?.length === 2) {
    // The leading term of a sum is never changed by removing its grouping.
    if (argIndex === 0) return true;
    // A later term keeps grouping that carries a sign or a sum behind a minus.
    if (leadsWithMinus(content)) return false;
    if (isAdditive(content)) return parent.fn === 'add';
    return true;
  }
  if (parent.type === 'OperatorNode' && parent.fn === 'unaryMinus') {
    return !isAdditive(content) && !leadsWithMinus(content);
  }
  return false;
};

const unitValue = (node) => {
  let current = node;
  while (isParenthesis(current)) current = current.content;
  if (current?.type === 'ConstantNode') return Number(current.value);
  if (current?.type === 'OperatorNode' && current.fn === 'unaryMinus' && current.args?.length === 1) {
    let inner = current.args[0];
    while (isParenthesis(inner)) inner = inner.content;
    return inner?.type === 'ConstantNode' ? -Number(inner.value) : null;
  }
  return null;
};

const isGroupedSum = (node) => isParenthesis(node)
  && node.content?.type === 'OperatorNode' && ['add', 'subtract'].includes(node.content.fn);

// -1(…) is drawn -(…) only where no sign stands straight before it: after a
// + or a − it would read "+ -(…)" or "- -(…)", and folding that sign would do
// a sign step for the student, so the -1 stays written there.
const signBefore = (parent, argIndex) => Boolean(parent?.type === 'OperatorNode' && (
  parent.fn === 'unaryMinus' || (['add', 'subtract'].includes(parent.fn) && argIndex > 0)
));

const unitFactorGroup = (fn, args, parent = null, argIndex = 0) => {
  if (fn !== 'multiply' || args.length !== 2 || !isGroupedSum(args[1])) return null;
  const unit = unitValue(args[0]);
  if (unit === 1) return args[1];
  if (unit === -1 && !signBefore(parent, argIndex)) return new OperatorNode('-', 'unaryMinus', [args[1]]);
  return null;
};

const unitGroupPresentation = (node) => (
  node?.type === 'OperatorNode' ? unitFactorGroup(node.fn, node.args || []) || node : node
);

const withoutRedundantGrouping = (node, parent = null, argIndex = 0) => {
  if (isParenthesis(node)) {
    // ((x)) is never more grouped than (x).
    let content = node.content;
    while (isParenthesis(content)) content = content.content;
    const cleanedContent = withoutRedundantGrouping(content, node, 0);
    if (groupingIsRedundant(parent, argIndex, cleanedContent)) return cleanedContent;
    return new ParenthesisNode(cleanedContent);
  }
  if (node?.type === 'OperatorNode' && Array.isArray(node.args)) {
    const args = node.args.map((arg, index) => withoutRedundantGrouping(arg, node, index));
    // MathJS always brackets a product under a minus sign, drawing -(5x) as
    // -\left(5x\right). Folding the sign onto the product's leading number or
    // letter, (-5)·x, is the same value and is drawn the way it is written: -5x.
    const [only] = args;
    // A value substituted for an added or subtracted variable is stored as a
    // unit product, 1(-4x + 12) or -1(-4x + 12), so every term splitter keeps
    // the group as one term (student push Q). It is drawn as the group the
    // student substituted into: (-4x + 12), -(-4x + 12). Display only.
    const unitGroup = unitFactorGroup(node.fn, args, parent, argIndex);
    if (unitGroup) return unitGroup;
    if (node.fn === 'unaryMinus' && args.length === 1 && only?.type === 'OperatorNode' && only.fn === 'multiply'
      && ['ConstantNode', 'SymbolNode'].includes(only.args?.[0]?.type)
      && !(only.args[0].type === 'ConstantNode' && Number(only.args[0].value) < 0)) {
      const [leading, ...rest] = only.args;
      return new OperatorNode(only.op, only.fn, [new OperatorNode('-', 'unaryMinus', [leading]), ...rest], only.implicit);
    }
    return new OperatorNode(node.op, node.fn, args, node.implicit);
  }
  return node;
};

const presentationNode = (expression) => {
  const node = parse(String(expression));
  try {
    return withoutRedundantGrouping(node);
  } catch {
    return node;
  }
};

// mathjs writes 236000 as 2.36e+5 and 0.0004 as 4e-4, which TeX draws as
// 2.36(10)^{+5}. Classroom notation writes the number itself; an exponent
// appears only for magnitudes no lesson uses. Presentation only: the engine's
// own expression text, which it re-reads, is unchanged.
const TEX_OPTIONS = Object.freeze({ parenthesis: 'keep', implicit: 'hide', lowerExp: -9, upperExp: 15 });

export const expressionToLatex = (expression) => cleanImplicitMultiplicationLatex(presentationNode(expression).toTex(TEX_OPTIONS));
export const equationToLatex = ({ left, right }) => `${expressionToLatex(left)} = ${expressionToLatex(right)}`;

// --- Presentation-only term splitting ---------------------------------------
// Flattens the top-level +/- chain of an expression into individually
// addressable terms for the interactive term renderer. This never affects
// correctness: callers must keep reading/writing the plain expression
// strings above for grading, undo, and persistence. Any node that isn't part
// of a top-level additive chain (a product, a power, a division, ...) simply
// becomes a single opaque term rather than being decomposed further.
const flattenAdditiveChain = (node, sign, terms) => {
  if (node.type === 'OperatorNode' && node.fn === 'add' && node.args.length === 2) {
    flattenAdditiveChain(node.args[0], sign, terms);
    flattenAdditiveChain(node.args[1], sign, terms);
  } else if (node.type === 'OperatorNode' && node.fn === 'subtract' && node.args.length === 2) {
    flattenAdditiveChain(node.args[0], sign, terms);
    flattenAdditiveChain(node.args[1], -sign, terms);
  } else if (node.type === 'OperatorNode' && node.fn === 'unaryMinus' && node.args.length === 1) {
    flattenAdditiveChain(node.args[0], -sign, terms);
  } else if (node.type === 'ParenthesisNode') {
    flattenAdditiveChain(node.content, sign, terms);
  } else {
    terms.push({ node, sign });
  }
  return terms;
};

// A term's `text` is not only shown: rewrite, like-term and placement code
// rebuild the side by joining term texts and parsing the result again. With
// implicit multiplication hidden, the product 2·(-y) prints as "2 -y", which
// parses back as the SUBTRACTION 2 - y — so a correct rewrite to -2y was
// rejected as "not equivalent", and rewriting any other term on that side
// silently turned (2)(-y) into 2 - y (#341). Keep the familiar hidden form
// whenever it reads back as the same expression; write the multiplication out
// only when it would not.
const withoutParenthesisNodes = (node) => {
  const mapped = node.map((child) => withoutParenthesisNodes(child));
  return mapped.type === 'ParenthesisNode' ? mapped.content : mapped;
};

const groupNegativeFactors = (node) => {
  const mapped = node.map((child) => groupNegativeFactors(child));
  if (mapped.type !== 'OperatorNode' || mapped.fn !== 'multiply') return mapped;
  return new OperatorNode(mapped.op, mapped.fn, mapped.args.map((arg) => (
    arg.type === 'OperatorNode' && arg.fn === 'unaryMinus' ? new ParenthesisNode(arg) : arg
  )), mapped.implicit);
};

const unambiguousTermText = (node) => {
  const shown = { parenthesis: 'auto', implicit: 'show' };
  const readsBackAs = (text) => {
    try {
      return parse(text).toString(shown) === node.toString(shown);
    } catch {
      return false;
    }
  };
  const hidden = node.toString({ parenthesis: 'auto', implicit: 'hide' }).trim();
  if (readsBackAs(hidden)) return hidden;
  // A negative factor keeps its parentheses — 2 (-y), the way it is written
  // by hand. (Not "2 * -y": the display's \cdot cleanup cannot scope a bare
  // unary minus, and would draw 2(-y + …) over the rest of the side.)
  const grouped = groupNegativeFactors(withoutParenthesisNodes(node)).toString({ parenthesis: 'keep', implicit: 'hide' }).trim();
  if (readsBackAs(grouped)) return grouped;
  return node.toString(shown).trim();
};

const withoutParenthesisWrapper = (node) => {
  let current = node;
  while (current?.type === 'ParenthesisNode') current = current.content;
  return current;
};

const additiveTermDescriptor = ({ node, sign }, index) => {
  let effectiveSign = sign < 0 ? -1 : 1;
  let magnitudeText = unambiguousTermText(node);
  // Drawn without the engine's bookkeeping wrappers — a fraction term reads
  // (8 - 2x)/(-4) as a stacked fraction, not with brackets inside the bar.
  let magnitudeLatex = cleanImplicitMultiplicationLatex(
    withoutRedundantGrouping(node).toTex(TEX_OPTIONS),
  ).trim();
  const originalLatex = magnitudeLatex;

  // MathJS can encode a negative coefficient inside an opaque product node
  // instead of as the additive chain's unary-minus sign. Canonicalize that
  // leading sign once, here at the AST/presentation boundary, so every caller
  // receives a true additive sign plus an unsigned magnitude. Transformation
  // code must never have to infer mathematical sign from display text again.
  const textCarriesNegative = /^-\s*/.test(magnitudeText);
  const latexCarriesNegative = /^-\s*/.test(magnitudeLatex);
  if (textCarriesNegative || latexCarriesNegative) {
    effectiveSign *= -1;
    magnitudeText = magnitudeText.replace(/^-\s*/, '');

    // MathJS sometimes prints a negative rational product as
    //   magnitudeText:  "-2 / 3 x"
    //   magnitudeLatex: "\\frac{-2}{3}x"
    // The additive sign has already been extracted above, so merely removing
    // a leading "-" from the LaTeX leaves the numerator negative and renders
    // visually as -(-2/3)x. Re-render the now-positive magnitude text instead
    // so the sign exists in exactly one place: the additive operator.
    try {
      magnitudeLatex = cleanImplicitMultiplicationLatex(
        unitGroupPresentation(parse(magnitudeText)).toTex(TEX_OPTIONS),
      ).trim();
    } catch {
      magnitudeLatex = magnitudeLatex
        .replace(/^-\s*/, '')
        .replace(/^(\\frac\{)\s*-\s*/, '$1');
    }
  }

  const isFirst = index === 0;
  const operator = effectiveSign < 0 ? '-' : '+';
  // Dividing a side by -2 writes (-10) / (-2). The sign canonicalised above
  // came out of that grouped numerator, so the board drew -\frac{10}{-2}: a
  // sign pattern the student never wrote (pass 3, Q-13). A fraction whose
  // numerator is a written group is drawn as it was written. Display only:
  // text, sign and the magnitudes stay canonical for every caller that
  // rebuilds or grades the side.
  const written = withoutParenthesisWrapper(node);
  const writtenFraction = written?.type === 'OperatorNode' && written.fn === 'divide'
    && written.args?.[0]?.type === 'ParenthesisNode' && !originalLatex.startsWith('-');
  const shownSign = writtenFraction ? (sign < 0 ? -1 : 1) : effectiveSign;
  const shownLatex = writtenFraction ? originalLatex : magnitudeLatex;
  return {
    text: isFirst
      ? (effectiveSign < 0 ? '-' : '') + magnitudeText
      : operator + ' ' + magnitudeText,
    latex: isFirst
      ? (shownSign < 0 ? '-' : '') + shownLatex
      : (shownSign < 0 ? '-' : '+') + ' ' + shownLatex,
    sign: effectiveSign,
    magnitudeText,
    magnitudeLatex,
  };
};

export const splitAdditiveTerms = (expression) => {
  try {
    const parts = flattenAdditiveChain(parse(String(expression)), 1, []);
    return parts.map(additiveTermDescriptor);
  } catch {
    return null;
  }
};


// Multiplicative counterpart to splitAdditiveTerms. This is presentation-only
// and exists so the algebra workspace can put cancellation hit targets on the
// ACTUAL numerator/denominator factors rather than re-rendering a duplicate
// equation in a separate cancellation box. A grouped sum such as (x + 2)
// stays one factor; only top-level multiplication/division is flattened.
const flattenMultiplicativeChain = (node, inDenominator, factors) => {
  if (node?.type === 'ParenthesisNode') {
    flattenMultiplicativeChain(node.content, inDenominator, factors);
  } else if (node?.type === 'OperatorNode' && node.fn === 'multiply' && Array.isArray(node.args)) {
    node.args.forEach((arg) => flattenMultiplicativeChain(arg, inDenominator, factors));
  } else if (node?.type === 'OperatorNode' && node.fn === 'divide' && node.args?.length === 2) {
    flattenMultiplicativeChain(node.args[0], inDenominator, factors);
    flattenMultiplicativeChain(node.args[1], !inDenominator, factors);
  } else {
    factors.push({ node, denominator: inDenominator });
  }
  return factors;
};

const multiplicativeFactorDescriptor = ({ node }) => {
  const text = node.toString({ parenthesis: 'auto', implicit: 'hide' });
  let latex = cleanImplicitMultiplicationLatex(node.toTex(TEX_OPTIONS));
  if (node?.type === 'OperatorNode' && ['add', 'subtract'].includes(node.fn)) {
    latex = `\\left(${latex}\\right)`;
  }
  return { text, latex };
};

export const splitMultiplicativeFactors = (expression) => {
  try {
    const factors = flattenMultiplicativeChain(parse(String(expression)), false, []);
    const numerator = factors.filter((factor) => !factor.denominator).map(multiplicativeFactorDescriptor);
    const denominator = factors.filter((factor) => factor.denominator).map(multiplicativeFactorDescriptor);
    return { numerator, denominator };
  } catch {
    return null;
  }
};

// Cancellation is a student action, so detect it from the structure the student
// can actually see rather than from MathJS's fully simplified result. In
// particular, P*r*t + t must NOT suddenly become t(P*r + 1) merely because
// MathJS noticed a common factor. Only factors already separated by top-level
// multiplication/division are eligible to cancel.
const canonicalFactorKey = (text) => {
  try { return simplifyExpression(text); } catch { return String(text).trim(); }
};

const stripUnaryNegativeFactor = (expression) => {
  try {
    let node = parse(String(expression));
    while (node?.type === 'ParenthesisNode') node = node.content;
    if (node?.type === 'OperatorNode' && node.fn === 'unaryMinus' && node.args?.length === 1) {
      return node.args[0].toString({ parenthesis: 'keep', implicit: 'hide' });
    }
  } catch {
    return null;
  }
  return null;
};

const isNegativeOneFactor = (expression) => {
  try {
    if (symbolsIn(expression).length) return false;
    return nearlyEqual(Number(evaluate(String(expression))), -1);
  } catch {
    return false;
  }
};

const structuralCancellation = (expression) => {
  const factors = splitMultiplicativeFactors(expression);
  if (factors?.numerator?.length && factors?.denominator?.length) {
    const usedDenominator = new Set();
    const pairs = [];
    factors.numerator.forEach((numeratorFactor, numeratorIndex) => {
      const numeratorKey = canonicalFactorKey(numeratorFactor.text);
      let denominatorIndex = factors.denominator.findIndex((denominatorFactor, index) => (
        !usedDenominator.has(index) && canonicalFactorKey(denominatorFactor.text) === numeratorKey
      ));

      if (denominatorIndex >= 0) {
        usedDenominator.add(denominatorIndex);
        pairs.push({ numeratorIndex, denominatorIndex, key: numeratorKey, mode: 'factor' });
        return;
      }

      // A visible unary minus is the factor -1 multiplying the whole numerator.
      // Keep the visible factor list unchanged (other algebra workspaces depend
      // on those token indices), but let Step Algebra cancel the sign against a
      // denominator -1. Example: (-x)/(-1) -> x.
      const positiveNumerator = stripUnaryNegativeFactor(numeratorFactor.text);
      if (!positiveNumerator) return;
      denominatorIndex = factors.denominator.findIndex((denominatorFactor, index) => (
        !usedDenominator.has(index) && isNegativeOneFactor(denominatorFactor.text)
      ));
      if (denominatorIndex < 0) return;

      usedDenominator.add(denominatorIndex);
      pairs.push({
        numeratorIndex,
        denominatorIndex,
        key: '-1',
        mode: 'sign',
        positiveNumerator,
      });
    });

    if (pairs.length) {
      const cancelledNumerators = new Set(
        pairs.filter((pair) => pair.mode !== 'sign').map((pair) => pair.numeratorIndex),
      );
      const signReplacements = new Map(
        pairs
          .filter((pair) => pair.mode === 'sign')
          .map((pair) => [pair.numeratorIndex, pair.positiveNumerator]),
      );
      const cancelledDenominators = new Set(pairs.map((pair) => pair.denominatorIndex));
      const remainingNumerator = factors.numerator.flatMap((factor, index) => {
        if (cancelledNumerators.has(index)) return [];
        if (signReplacements.has(index)) {
          return [{ ...factor, text: signReplacements.get(index) }];
        }
        return [factor];
      });
      const remainingDenominator = factors.denominator.filter((_, index) => !cancelledDenominators.has(index));

      const multiply = (items) => {
        if (!items.length) return '1';
        if (items.length === 1) return items[0].text;
        return items.map((item) => `(${item.text})`).join(' * ');
      };
      const numeratorText = multiply(remainingNumerator);
      const denominatorText = multiply(remainingDenominator);
      const resultExpression = remainingDenominator.length
        ? `(${numeratorText}) / (${denominatorText})`
        : numeratorText;

      return {
        kind: 'multiplicative',
        pairs,
        resultExpression,
        numerator: factors.numerator,
        denominator: factors.denominator,
      };
    }
  }

  // Additive inverse pairs are also true cancellation the student can see:
  // 3x + 6 - 6 -> 3x. This is different from factoring P*r*t + t into
  // t(P*r + 1); the terms already appear as opposites before any rewrite.
  const terms = splitAdditiveTerms(expression) || [];
  const used = new Set();
  const additivePairs = [];
  for (let i = 0; i < terms.length; i += 1) {
    if (used.has(i)) continue;
    const leftMagnitude = String(terms[i].text).replace(/^[+-]\s*/, '');
    const leftKey = canonicalFactorKey(leftMagnitude);
    for (let j = i + 1; j < terms.length; j += 1) {
      if (used.has(j) || terms[i].sign === terms[j].sign) continue;
      const rightMagnitude = String(terms[j].text).replace(/^[+-]\s*/, '');
      if (canonicalFactorKey(rightMagnitude) !== leftKey) continue;
      used.add(i);
      used.add(j);
      additivePairs.push({ firstIndex: i, secondIndex: j, key: leftKey });
      break;
    }
  }

  if (additivePairs.length) {
    const remaining = terms.filter((_, index) => !used.has(index));
    let resultExpression = remaining.map((term) => term.text).join(' ').trim() || '0';
    resultExpression = resultExpression.replace(/^\+\s*/, '');
    return {
      kind: 'additive',
      pairs: additivePairs,
      resultExpression,
      terms,
      numerator: factors?.numerator || [],
      denominator: factors?.denominator || [],
    };
  }

  return {
    kind: null,
    pairs: [],
    resultExpression: String(expression),
    numerator: factors?.numerator || [],
    denominator: factors?.denominator || [],
  };
};

const containsSymbols = (expression) => symbolsIn(expression).length > 0;

const evaluateAt = (expression, variable, value) => {
  const node = parse(String(expression));
  const unexpectedSymbols = node.filter((child) => child.isSymbolNode).map((child) => child.name).filter((name) => name !== variable && name !== 'e' && name !== 'pi');
  if (unexpectedSymbols.length) throw new Error(`Unsupported symbol: ${unexpectedSymbols[0]}`);
  const numeric = Number(node.evaluate({ [variable]: value }));
  if (!Number.isFinite(numeric)) throw new Error('Expression is not finite.');
  return numeric;
};

export const getLinearForm = (expression, variable = 'x') => {
  const atZero = evaluateAt(expression, variable, 0);
  const atOne = evaluateAt(expression, variable, 1);
  const atTwo = evaluateAt(expression, variable, 2);
  const coefficient = cleanNumber(atOne - atZero);
  const constant = cleanNumber(atZero);
  if (!nearlyEqual(atTwo, coefficient * 2 + constant)) throw new Error('This equation is not linear in the selected variable.');
  return { coefficient, constant };
};

export const getEquationAnalysis = (equationState) => {
  const variable = equationState.variable || equationState.objective?.variable || 'x';
  try {
    const left = getLinearForm(equationState.left, variable);
    const right = getLinearForm(equationState.right, variable);
    const coefficientDifference = cleanNumber(left.coefficient - right.coefficient);
    const constantDifference = cleanNumber(left.constant - right.constant);
    const hasUniqueSolution = !nearlyEqual(coefficientDifference, 0);
    return { variable, left, right, coefficientDifference, constantDifference, hasUniqueSolution, solution: hasUniqueSolution ? cleanNumber(-constantDifference / coefficientDifference) : null, numericLinear: true };
  } catch {
    return { variable, numericLinear: false, symbols: [...new Set([...symbolsIn(equationState.left), ...symbolsIn(equationState.right)])] };
  }
};

const expressionIsVariable = (expression, variable) => {
  try { return simplifyExpression(expression) === variable; } catch { return false; }
};
const containsVariable = (expression, variable) => symbolsIn(expression).includes(variable);
/*
 * THE LETTER ALONE, AS WRITTEN: w, or w in brackets. A side that only
 * SIMPLIFIES to the letter (3w − 2w, (−3x + 5x)/2) is not the letter alone, so
 * the equation is not finished there: the board said "isolated" over it and it
 * was marked right. The other side is as it was: w = −9 − 16 is finished.
 */
const isVariableAlone = (expression, variable) => {
  try {
    return unwrapExpressionParens(parse(String(expression))).toString() === variable;
  } catch {
    return false;
  }
};
/*
 * −(a/b) and (−a)/b are the same written number, and both are a simplified
 * final form. A student who types −\frac{25}{4} sends −((25)/(4)) — the minus
 * outside the fraction bar — while mathjs prints the simplified value as
 * −25 / 4, with the minus on the numerator. Compared as text, the student's
 * correct, finished −25/4 never matched, so a step that requires simplified
 * final form (the Systems Workspace's back-substitution) stayed open with
 * nothing left to do. Only a minus over a fraction of two whole numbers is
 * moved: −(50/8) still reads −50 / 8 and is still not in lowest terms, and
 * nothing symbolic is rewritten.
 */
const isWholeNumberConstant = (node) => {
  const current = unwrapExpressionParens(node);
  return current?.type === 'ConstantNode'
    && typeof current.value === 'number'
    && Number.isInteger(current.value)
    && current.value >= 0;
};
const minusOnNumerator = (node) => node.transform((current) => {
  if (current?.type !== 'OperatorNode' || current.fn !== 'unaryMinus' || current.args.length !== 1) return current;
  const inner = unwrapExpressionParens(current.args[0]);
  if (inner?.type !== 'OperatorNode' || inner.fn !== 'divide' || inner.args.length !== 2) return current;
  const [numerator, denominator] = inner.args.map(unwrapExpressionParens);
  if (!isWholeNumberConstant(numerator) || !isWholeNumberConstant(denominator)) return current;
  return new OperatorNode('/', 'divide', [new OperatorNode('-', 'unaryMinus', [numerator]), denominator]);
});

export const expressionIsSimplified = (expression) => {
  try {
    const original = minusOnNumerator(parse(String(expression))).toString({ parenthesis: 'auto', implicit: 'hide' });
    return original.replace(/\s+/g, '') === simplifyExpression(expression).replace(/\s+/g, '');
  } catch {
    return false;
  }
};

const unwrapExpressionParens = (node) => {
  let current = node;
  while (current?.type === 'ParenthesisNode') current = current.content;
  return current;
};

const nodeIsNumericExpression = (node) => {
  const current = unwrapExpressionParens(node);
  if (!current) return false;
  const symbols = current
    .filter((child) => child.isSymbolNode)
    .map((child) => child.name)
    .filter((name) => !['e', 'pi'].includes(name));
  if (symbols.length) return false;
  try { return Number.isFinite(Number(current.evaluate({}))); } catch { return false; }
};

const nodeIsSimpleLinearVariableTerm = (node, variable = 'x') => {
  const current = unwrapExpressionParens(node);
  if (!current) return false;
  if (current.type === 'SymbolNode') return current.name === variable;
  if (current.type === 'OperatorNode' && current.fn === 'unaryMinus' && current.args.length === 1) {
    return nodeIsSimpleLinearVariableTerm(current.args[0], variable);
  }
  if (current.type === 'OperatorNode' && current.fn === 'multiply') {
    const variableArgs = current.args.filter((arg) => symbolsIn(arg.toString()).includes(variable));
    if (variableArgs.length !== 1) return false;
    return current.args.every((arg) => (
      symbolsIn(arg.toString()).includes(variable)
        ? nodeIsSimpleLinearVariableTerm(arg, variable)
        : nodeIsNumericExpression(arg)
    ));
  }
  if (current.type === 'OperatorNode' && current.fn === 'divide' && current.args.length === 2) {
    return nodeIsSimpleLinearVariableTerm(current.args[0], variable)
      && nodeIsNumericExpression(current.args[1]);
  }
  return false;
};

// A coefficient WRITTEN in lowest terms on a single variable term: x, -x, 3x,
// (5/2)x, 5x/2, x/2, -(2/3)x, 2.5x. 10x/4 and (6/2)x are equivalent but still
// hold a reduction the student has not made, so they are not finished.
const reducedVariableTermCoefficient = (rawNode, variable) => {
  const node = unwrapExpressionParens(rawNode);
  if (!node) return null;
  if (node.type === 'SymbolNode') return node.name === variable ? makeRational(1, 1) : null;
  if (node.type === 'OperatorNode' && node.fn === 'unaryMinus' && node.args?.length === 1) {
    const inner = reducedVariableTermCoefficient(node.args[0], variable);
    return inner ? makeRational(-inner.n, inner.d) : null;
  }
  if (node.type === 'OperatorNode' && node.fn === 'multiply' && node.args?.length === 2) {
    const [first, second] = node.args.map(unwrapExpressionParens);
    const pairs = [[first, second], [second, first]];
    for (const [numberNode, variableNode] of pairs) {
      if (variableNode?.type === 'SymbolNode' && variableNode.name === variable) {
        const value = reducedNumberValue(numberNode);
        if (value && value.n !== 0) return value;
      }
    }
    return null;
  }
  if (node.type === 'OperatorNode' && node.fn === 'divide' && node.args?.length === 2) {
    const denominator = unwrapExpressionParens(node.args[1]);
    if (denominator?.type !== 'ConstantNode' || !Number.isSafeInteger(denominator.value) || denominator.value <= 1) return null;
    const numerator = reducedVariableTermCoefficient(node.args[0], variable);
    if (!numerator || numerator.d !== 1 || gcdInteger(numerator.n, denominator.value) !== 1) return null;
    return makeRational(numerator.n, denominator.value);
  }
  return null;
};

// Slope-intercept completion is STRUCTURAL, not a string comparison against
// MathJS's preferred ordering. Accept y = mx + b in any ordinary textbook
// ordering while rejecting forms that still require student work, such as
// y = 2(x + 3), y = (-2x + 8)/(-4), or an unreduced y = 6/2 - 5x/2.
export const isSimplifiedSlopeInterceptExpression = (expression, independentVariable = 'x') => {
  try {
    const terms = splitAdditiveTerms(expression);
    if (!Array.isArray(terms) || !terms.length || terms.length > 2) return false;

    let variableTerms = 0;
    let constantTerms = 0;
    for (const term of terms) {
      const symbols = symbolsIn(term.text).filter((name) => !['e', 'pi'].includes(name));
      if (!symbols.length) {
        constantTerms += 1;
        if (constantTerms > 1) return false;
        const value = Number(parse(term.text).evaluate({}));
        if (!Number.isFinite(value)) return false;
        if (terms.length > 1 && nearlyEqual(value, 0)) return false;
        // The constant must be WRITTEN as a single reduced number.
        if (!reducedNumberValue(parse(term.magnitudeText))) return false;
        continue;
      }
      if (symbols.some((name) => name !== independentVariable)) return false;
      variableTerms += 1;
      if (variableTerms > 1) return false;
      // Read the unsigned magnitude: a later term's text carries its operator,
      // and "+ x / 2" parses as a unary plus the structural check never knew,
      // which rejected every finished y = b + mx with a positive slope.
      if (!nodeIsSimpleLinearVariableTerm(parse(term.magnitudeText), independentVariable)) return false;
      const linear = getLinearForm(term.magnitudeText, independentVariable);
      if (!nearlyEqual(linear.constant, 0) || nearlyEqual(linear.coefficient, 0)) return false;
      if (!reducedVariableTermCoefficient(parse(term.magnitudeText), independentVariable)) return false;
    }
    return true;
  } catch {
    return false;
  }
};

/**
 * Factored linear form, structurally: a nonzero number written in lowest terms
 * against a group of the variable plus or minus a number, y = a(x - c):
 * 15(x - 3), -6(x - 2), (1/2)(x + 4). Not finished: 3(5x - 15), 6(-x + 2),
 * 15x - 45, 3(5(x - 3)), (x - 3)/2. Mirrors isSimplifiedSlopeInterceptExpression
 * so both line targets are graded by structure the student built, never by the
 * string MathJS would print.
 */
export const isFactoredLinearExpression = (expression, independentVariable = 'x') => {
  try {
    const node = unwrapExpressionParens(parse(String(expression)));
    if (node?.type !== 'OperatorNode' || node.fn !== 'multiply' || node.args?.length !== 2) return false;
    const [first, second] = node.args;
    return [[first, second], [second, first]].some(([coefficientNode, groupNode]) => {
      const coefficient = reducedNumberValue(coefficientNode);
      if (!coefficient || coefficient.n === 0) return false;
      // A sum can only be a factor of a product when it is grouped, so
      // 15x - 3 never reaches here as a multiply node.
      const group = unwrapExpressionParens(groupNode);
      if (!isAdditive(group)) return false;
      const [variablePart, constantPart] = group.args.map(unwrapExpressionParens);
      if (variablePart?.type !== 'SymbolNode' || variablePart.name !== independentVariable) return false;
      const constant = reducedNumberValue(constantPart);
      return Boolean(constant) && constant.n >= 0;
    });
  } catch {
    return false;
  }
};

// --- Linear standard form (a·y + b·z = c) -----------------------------------
//
// The target a Systems Workspace reduction hands Step Algebra (#341): after
// substituting x = 6 - y - z into 2x - y + 3z = 9, the student distributes,
// simplifies the products, combines like terms and moves the constant until
// the equation reads -3y + z = -3. Nothing here performs any of that. It only
// recognises the finished form, so the workspace can tell when the student
// has got there:
//
//   one side   a sum of single-variable terms, each variable at most once,
//              each coefficient a plain number or reduced fraction, no
//              constant term and no unexpanded group;
//   other side a single number (integer, decimal or reduced fraction).
//
// Orientation and term order are the student's choice: z - 3y = -3 and
// -3 = -3y + z are both finished.
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

const unwrapParenthesis = (node) => {
  let current = node;
  while (current?.type === 'ParenthesisNode') current = current.content;
  return current;
};

const plainNumberValue = (node) => {
  const current = unwrapParenthesis(node);
  if (current?.type === 'ConstantNode' && typeof current.value === 'number') return current.value;
  if (current?.type === 'OperatorNode' && current.fn === 'unaryMinus') {
    const inner = plainNumberValue(current.args[0]);
    return inner == null ? null : -inner;
  }
  if (current?.type === 'OperatorNode' && current.fn === 'divide') {
    const numerator = unwrapParenthesis(current.args[0]);
    const denominator = unwrapParenthesis(current.args[1]);
    if (numerator?.type !== 'ConstantNode' || denominator?.type !== 'ConstantNode') return null;
    const [n, d] = [numerator.value, denominator.value];
    if (!Number.isInteger(n) || !Number.isInteger(d) || d <= 1 || gcd(n, d) !== 1) return null;
    return n / d;
  }
  return null;
};

const flattenTopLevelTerms = (node, sign, terms) => {
  if (node.type === 'OperatorNode' && node.fn === 'add' && node.args.length === 2) {
    flattenTopLevelTerms(node.args[0], sign, terms);
    flattenTopLevelTerms(node.args[1], sign, terms);
  } else if (node.type === 'OperatorNode' && node.fn === 'subtract' && node.args.length === 2) {
    flattenTopLevelTerms(node.args[0], sign, terms);
    flattenTopLevelTerms(node.args[1], -sign, terms);
  } else if (node.type === 'OperatorNode' && node.fn === 'unaryMinus' && node.args.length === 1) {
    flattenTopLevelTerms(node.args[0], -sign, terms);
  } else {
    terms.push(node);
  }
  return terms;
};

const standardFormTermVariable = (node, variables) => {
  const isVariable = (candidate) => candidate?.type === 'SymbolNode' && variables.includes(candidate.name);
  if (isVariable(node)) return node.name;
  if (node?.type === 'OperatorNode' && node.fn === 'multiply' && node.args.length === 2) {
    const [first, second] = node.args;
    if (isVariable(second) && plainNumberValue(first) != null && plainNumberValue(first) !== 0) return second.name;
    if (isVariable(first) && plainNumberValue(second) != null && plainNumberValue(second) !== 0) return first.name;
  }
  if (node?.type === 'OperatorNode' && node.fn === 'divide' && node.args.length === 2) {
    const denominator = plainNumberValue(node.args[1]);
    if (isVariable(node.args[0]) && denominator != null && denominator !== 0 && denominator !== 1) return node.args[0].name;
  }
  return null;
};

export const isLinearStandardFormEquation = (equationState, variables = []) => {
  const names = (variables || []).map(String).filter(Boolean);
  if (!equationState || !names.length) return false;
  const sideIsStandard = (variableSide, constantSide) => {
    try {
      if (plainNumberValue(parse(String(constantSide))) == null) return false;
      const seen = new Set();
      const terms = flattenTopLevelTerms(parse(String(variableSide)), 1, []);
      return terms.length > 0 && terms.every((term) => {
        const name = standardFormTermVariable(term, names);
        if (!name || seen.has(name)) return false;
        seen.add(name);
        return true;
      });
    } catch {
      return false;
    }
  };
  return sideIsStandard(equationState.left, equationState.right) || sideIsStandard(equationState.right, equationState.left);
};

export const isSolvedEquation = (equationState) => {
  const objective = equationState.objective || { kind: 'isolate', variable: equationState.variable || 'x', simplifyRequired: true };
  if (objective.kind === 'linearStandardForm') {
    return isLinearStandardFormEquation(equationState, objective.variables || [objective.variable || equationState.variable || 'x']);
  }
  const variable = objective.variable || equationState.variable || 'x';
  const leftSolved = isVariableAlone(equationState.left, variable) && !containsVariable(equationState.right, variable);
  const rightSolved = isVariableAlone(equationState.right, variable) && !containsVariable(equationState.left, variable);
  // Isolation is the default completion criterion. Cosmetic/arithmetical
  // simplification is optional unless the author explicitly says the final
  // form itself is being assessed. This avoids trapping a student at
  // x = 21 - 6 after they have already solved for x.
  const strictSimplification = objective.requireSimplifiedFinalForm === true;
  const simplificationSatisfied = !strictSimplification || (
    leftSolved
      ? expressionIsSimplified(equationState.right)
      : rightSolved
        ? expressionIsSimplified(equationState.left)
        : false
  );
  if (objective.kind === 'factoredLinear') {
    // The factored form IS the objective, so it is always graded structurally:
    // y isolated on the left and the right side written as a(x - c).
    return leftSolved && isFactoredLinearExpression(equationState.right, 'x');
  }
  if (objective.kind === 'slopeIntercept') {
    // A slope-intercept target is complete when y is isolated and the right
    // side is structurally mx + b. Do not compare the student's ordering to
    // MathJS's canonical string; that rejected correct answers such as
    // -2/3 x + 5 and trapped students after the mathematics was finished.
    return leftSolved
      && variable === 'y'
      && (!strictSimplification || isSimplifiedSlopeInterceptExpression(equationState.right, 'x'));
  }
  return (leftSolved || rightSolved) && simplificationSatisfied;
};

/*
 * WHY AN ISOLATED VARIABLE IS NOT FINISHED YET.
 *
 * A step that requires simplified final form refuses x = −50/8 and
 * x = 5(−5/4) even though x stands alone. Nothing on the board says so on its
 * own: the operation rail just waits ("Choose an operation"), and a student
 * whose work looks finished has no way to tell what is left. This names it —
 * which side, written how, and what kind of simplification it still needs —
 * without computing the answer. Null whenever the equation is solved, the
 * variable is not yet isolated, or the step does not require final form.
 *
 * A side that simplifies to the variable but is not it as written (3w − 2w) is
 * named for every step, final form asked or not: it is what is left to do.
 *
 *   { variable, side, expression, kind: 'notAlone' | 'decimal' | 'unsimplified' }
 */
export const finalFormIssue = (equationState) => {
  const objective = equationState?.objective;
  if (!objective || !['isolate', 'slopeIntercept', 'factoredLinear'].includes(objective.kind || 'isolate')) return null;
  try {
    const variable = objective.variable || equationState.variable || 'x';
    // Only a side that could: simplifying costs, and this is asked of every board.
    const waits = ['left', 'right'].find((side) => {
      const other = side === 'left' ? 'right' : 'left';
      return containsVariable(equationState[side], variable) && !containsVariable(equationState[other], variable)
        && !isVariableAlone(equationState[side], variable) && expressionIsVariable(equationState[side], variable);
    });
    if (waits) return { variable, side: waits, expression: String(equationState[waits]), kind: 'notAlone' };
    if (objective.requireSimplifiedFinalForm !== true || (objective.kind && objective.kind !== 'isolate')) return null;
    if (isSolvedEquation(equationState)) return null;
    const leftSolved = isVariableAlone(equationState.left, variable) && !containsVariable(equationState.right, variable);
    const rightSolved = !leftSolved && isVariableAlone(equationState.right, variable) && !containsVariable(equationState.left, variable);
    if (!leftSolved && !rightSolved) return null;
    const side = leftSolved ? 'right' : 'left';
    const expression = String(equationState[side]);
    const decimal = /\d\.\d|^\s*\.\d|[^\d]\.\d/.test(expression);
    return { variable, side, expression, kind: decimal ? 'decimal' : 'unsimplified' };
  } catch {
    return null;
  }
};

/*
 * A side in a sentence, as the board draws it: a placed move is stored as −(2 w) + (3 w) and drawn −2w + 3w
 * (presentationNode). Brackets are written only where the line would mean something else without them. A fraction bar
 * groups by itself; on one line it cannot: (−3w + 5w)/2. Read back as mathematics, the line is the side.
 */
const lineOf = (rawNode) => {
  const node = isParenthesis(rawNode) ? unwrapExpressionParens(rawNode) : rawNode;
  const bracket = (text, needed) => (needed ? `(${text})` : text);
  const minusFirst = (text) => text.startsWith('-');
  const isSum = (part) => part.type === 'OperatorNode' && ['add', 'subtract'].includes(part.fn);
  if (node.type === 'FunctionNode') return `${node.fn.name}(${node.args.map(lineOf).join(', ')})`;
  if (node.type !== 'OperatorNode') return node.toString({ lowerExp: -9, upperExp: 15 });
  const parts = node.args.map(unwrapExpressionParens);
  const [first, second] = parts.map(lineOf);
  if (node.fn === 'unaryMinus') return `-${bracket(first, !/^[\w.]+$/.test(first))}`;
  if (isSum(node)) return `${first} ${node.op} ${bracket(second, minusFirst(second) || (node.fn === 'subtract' && isSum(parts[1])))}`;
  if (node.fn === 'multiply') {
    const left = bracket(first, isSum(parts[0]));
    // 2w; but 1/2 · w, since 1/2w would read as 1/(2w).
    if (/^-?[\d.]+$/.test(left) && /^[A-Za-z]/.test(second) && parts[1].type === 'SymbolNode') return `${left}${second}`;
    return `${left} · ${bracket(second, isSum(parts[1]) || minusFirst(second))}`;
  }
  const single = (text) => /^\d*(?:\.\d+)?[A-Za-z]?$/.test(text);
  if (node.fn === 'divide') return `${bracket(first, !single(first.replace(/^-/, '')))}/${bracket(second, !/^(?:[\d.]+|[A-Za-z])$/.test(second))}`;
  if (node.fn === 'pow') return `${bracket(first, !/^(?:[\d.]+|[A-Za-z])$/.test(first))}^${bracket(second, !/^(?:[\d.]+|[A-Za-z])$/.test(second))}`;
  return node.toString();
};
const sideInWords = (expression) => lineOf(presentationNode(expression)).replaceAll('-', '−');

/** What the student reads for a finalFormIssue: what is left, never the answer. */
export const finalFormIssueMessage = (issue) => {
  if (!issue) return '';
  let written = issue.expression;
  try {
    written = parse(issue.expression).toString({ parenthesis: 'keep', implicit: 'hide' });
    // Bookkeeping brackets around a bare number go; a grouping that means
    // something, like (−5/4) in 5(−5/4), stays.
    let previous;
    do {
      previous = written;
      written = written.replace(/\(\s*(-?\d+(?:\.\d+)?)\s*\)/g, '$1');
    } while (written !== previous);
    written = written
      .replace(/\s*\/\s*/g, '/')
      // −(50/8) is written −50/8.
      .replace(/-\((\d+(?:\.\d+)?\/\d+(?:\.\d+)?)\)/g, '-$1')
      .replace(/\s*\*\s*/g, ' · ')
      .replace(/-/g, '−');
  } catch {
    // Show it as stored.
  }
  if (issue.kind === 'notAlone') {
    return `${issue.variable} is not alone yet: the ${issue.side} side is ${sideInWords(issue.expression)}. Use Simplify to finish that side.`;
  }
  if (issue.kind === 'decimal') {
    return `${issue.variable} is isolated, but ${written} is a decimal. This step needs simplified final form: use Simplify to write the value as an exact fraction in lowest terms (or an integer).`;
  }
  return symbolsIn(issue.expression).length
    ? `${issue.variable} is isolated, but ${written} is not in simplified final form yet. Use Simplify to combine what is left.`
    : `${issue.variable} is isolated, but ${written} is not in simplified final form yet. Use Simplify to finish the arithmetic and write it as one number in lowest terms.`;
};

// MathLive reports LaTeX. Everything downstream of the operand field speaks
// mathjs, so the conversion happens once, at the boundary, rather than in each
// caller — and a student who types 1/2 by hand and one who builds a stacked
// fraction reach the same expression. The boundary is shared with workflow
// function models (./latexToExpression.mjs).
export { latexToExpression };

export const parseOperationOperand = (rawValue, equation = null) => {
  // Adjacent groups are ordinary multiplication in written algebra:
  // (1/2)(b+c). MathJS is deliberately stricter at this boundary, so make only
  // that unambiguous adjacency explicit rather than globally rewriting names.
  const expressionText = latexToExpression(rawValue).replace(/\)\s*\(/g, ')*(');
  const text = equation ? letterRunsAsProducts(expressionText, equationSymbolsContext(equation)) : expressionText;
  if (!text) throw new Error('Enter a number, variable term, or expression for the operation.');
  if (/[=;\[\]{}]/.test(text)) throw new Error('Enter only the expression being applied, without an equals sign.');
  const node = parse(text);
  // Parsing validates the operand, but do not simplify/factor/reorder what the
  // student typed. The operation composer should preserve the student's
  // mathematical structure just like the main workspace does.
  const expression = node.toString({ parenthesis: 'keep', implicit: 'hide' });
  const symbols = symbolsIn(expression).filter((name) => !['e', 'pi'].includes(name));
  let numericValue = null;
  if (!symbols.length) {
    const value = Number(evaluate(expression));
    if (!Number.isFinite(value)) throw new Error('The operation value must be finite.');
    numericValue = cleanNumber(value);
  }
  return { expression, numericValue, symbols };
};
export const parseNumericOperand = (rawValue) => {
  const parsed = parseOperationOperand(rawValue);
  if (parsed.numericValue === null) throw new Error('A numeric value or fraction is required here.');
  return { value: parsed.numericValue, expression: parsed.expression };
};

const OPERATION_SYMBOLS = { add: '+', subtract: '-', multiply: '*', divide: '/' };
const OPERATION_LABELS = { add: 'Add', subtract: 'Subtract', multiply: 'Multiply by', divide: 'Divide by' };
// Addition/subtraction can be written where the student places it. "under"
// means the handwritten operation was aligned beneath that term; once the
// balanced step becomes an equation, it is inserted immediately after that
// target term. This preserves the student's chosen order instead of forcing
// every operation to the far right.
export const applyAdditiveOperationAtPlacement = (
  expression,
  operation,
  operandExpression,
  placement = null,
) => {
  if (!['add', 'subtract'].includes(operation)) return String(expression);
  const terms = splitAdditiveTerms(expression);
  if (!terms?.length || !placement || typeof placement !== 'object') {
    return `(${expression}) ${OPERATION_SYMBOLS[operation]} (${operandExpression})`;
  }

  const items = terms.map((term) => ({
    sign: term.sign < 0 ? -1 : 1,
    magnitude: term.magnitudeText,
  }));
  const inserted = {
    sign: operation === 'subtract' ? -1 : 1,
    magnitude: String(operandExpression),
  };
  const termIndex = Math.max(0, Math.min(items.length - 1, Number(placement.termIndex) || 0));
  const slot = placement.kind === 'before'
    ? termIndex
    : placement.kind === 'after' || placement.kind === 'under'
      ? termIndex + 1
      : items.length;
  items.splice(Math.max(0, Math.min(items.length, slot)), 0, inserted);

  return items.map((item, index) => {
    const body = `(${item.magnitude})`;
    if (index === 0) return item.sign < 0 ? `-${body}` : body;
    return `${item.sign < 0 ? '-' : '+'} ${body}`;
  }).join(' ');
};

const applyOperationToExpression = (expression, operation, operandExpression, placement = null) => (
  ['add', 'subtract'].includes(operation) && placement && typeof placement === 'object'
    ? applyAdditiveOperationAtPlacement(expression, operation, operandExpression, placement)
    : operation === 'multiply'
      ? `(${operandExpression}) * (${expression})`
      : operation === 'divide'
        ? `(${expression}) / (${operandExpression})`
        : `(${expression}) ${OPERATION_SYMBOLS[operation]} (${operandExpression})`
);

const operationSideLatex = (expression, operation, operandExpression) => {
  const expressionLatex = expressionToLatex(expression);
  const operandLatex = expressionToLatex(operandExpression);
  if (operation === 'multiply') return `${operandLatex}\\left(${expressionLatex}\\right)`;
  if (operation === 'divide') return `\\frac{${expressionLatex}}{${operandLatex}}`;
  return `${expressionLatex} ${operation === 'add' ? '+' : '-'} ${operandLatex}`;
};

const numericProductive = (analysis, operation, operand) => {
  if (!analysis.numericLinear || operand === null) return false;
  const forms = [analysis.left, analysis.right];
  if (operation === 'add' || operation === 'subtract') {
    return forms.some((form) => !nearlyEqual(form.constant, 0) && nearlyEqual(operation === 'add' ? form.constant + operand : form.constant - operand, 0));
  }
  return forms.some((form) => !nearlyEqual(form.coefficient, 0) && nearlyEqual(form.constant, 0) && nearlyEqual(operation === 'multiply' ? form.coefficient * operand : form.coefficient / operand, 1));
};

export const applyBalancedOperation = ({ equationState, operation, operand: rawOperand, placementBySide = {}, useEquationSymbols = true }) => {
  if (!OPERATION_SYMBOLS[operation]) throw new Error('Choose a supported operation.');
  const operand = parseOperationOperand(rawOperand, useEquationSymbols ? equationState : null);
  if ((operation === 'multiply' || operation === 'divide') && operand.numericValue !== null && nearlyEqual(operand.numericValue, 0)) throw new Error('Multiplying or dividing both sides by zero is not allowed.');

  const analysisBefore = getEquationAnalysis(equationState);
  const unsimplified = {
    ...equationState,
    left: applyOperationToExpression(equationState.left, operation, operand.expression, placementBySide?.left),
    right: applyOperationToExpression(equationState.right, operation, operand.expression, placementBySide?.right),
  };
  const simplified = { ...equationState, left: simplifyExpression(unsimplified.left), right: simplifyExpression(unsimplified.right) };
  const analysisAfter = getEquationAnalysis(simplified);
  const cancellationTargets = ['left', 'right'].map((side) => {
    const structural = structuralCancellation(unsimplified[side]);
    const canCancel = structural.pairs.length > 0;

    // MathJS's simplified form is retained strictly as an INTERNAL reference
    // for equivalence, progress, and optional simplification grading. It is not
    // automatically substituted into the student's visible equation because it
    // may factor, distribute, reorder, or combine symbolic terms the student
    // never changed.
    const unsimplifiedNodeCount = mathematicalNodeCount(unsimplified[side]);
    const simplifiedNodeCount = mathematicalNodeCount(simplified[side]);
    const pureArithmetic = !containsSymbols(unsimplified[side]);
    // Routine number arithmetic can be offered as a cleanup step. Generic
    // symbolic rewrites are NOT auto-generated as "simplification" tasks:
    // MathJS may choose to factor P*r*t + t into t(P*r + 1), distribute, or
    // reorder terms. Those are different algebraic choices, not silent cleanup.
    // A strict final-form question may still request symbolic simplification.
    //
    // A LINE target (y = mx + b, y = a(x - c)) is the exception: its written
    // form is graded structurally when the student finishes, and the student
    // reaches it with Split fraction, Cancel factors and Arrange terms. Forcing a
    // typed symbolic simplification after each balanced move made them type the
    // finished right side instead — (8 - 2x)/(-4) had to be retyped as
    // x/2 - 2 before any of those steps could be used.
    const structuralLineTarget = ['slopeIntercept', 'factoredLinear'].includes(equationState.objective?.kind);
    const strictFinalForm = equationState.objective?.requireSimplifiedFinalForm === true && !structuralLineTarget;
    const needsSimplification = !canCancel
      && simplifiedNodeCount < unsimplifiedNodeCount
      && (pureArithmetic || strictFinalForm);

    return {
      side,
      label: side === 'left' ? 'Left side' : 'Right side',
      latex: operationSideLatex(equationState[side], operation, operand.expression),
      unsimplifiedExpression: unsimplified[side],
      simplifiedExpression: simplified[side],
      simplifiedLatex: expressionToLatex(simplified[side]),
      canCancel,
      cancellationPairs: structural.pairs,
      cancellationResultExpression: structural.resultExpression,
      needsSimplification,
      pureArithmetic,
    };
  });
  const simplificationTargets = cancellationTargets.filter((target) => target.needsSimplification);
  const targetBefore = isSolvedEquation(equationState);
  const targetAfter = isSolvedEquation(simplified);
  // Reported so callers can tell PROGRESS (the equation got simpler) apart from
  // EFFICIENCY (the move was the helpful one). A move can be valid, make the
  // equation simpler, and still not be the move a teacher would have chosen.
  const complexityBefore = nodeComplexity(equationState.left) + nodeComplexity(equationState.right);
  const complexityAfter = nodeComplexity(simplified.left) + nodeComplexity(simplified.right);
  const productive = numericProductive(analysisBefore, operation, operand.numericValue) || targetAfter || cancellationTargets.some((target) => target.canCancel);
  const preservesSolution = operand.numericValue === 0 && ['multiply', 'divide'].includes(operation) ? false : true;

  return {
    operation,
    operationLabel: OPERATION_LABELS[operation],
    operand: operand.numericValue,
    operandExpression: operand.expression,
    operandSymbols: operand.symbols,
    assumption: operand.symbols.length && ['multiply', 'divide'].includes(operation) ? `${operand.expression} ≠ 0` : null,
    unsimplified,
    unsimplifiedLatex: {
      left: placementBySide?.left && ['add', 'subtract'].includes(operation)
        ? expressionToLatex(unsimplified.left)
        : operationSideLatex(equationState.left, operation, operand.expression),
      right: placementBySide?.right && ['add', 'subtract'].includes(operation)
        ? expressionToLatex(unsimplified.right)
        : operationSideLatex(equationState.right, operation, operand.expression),
    },
    simplified,
    productive,
    preservesSolution,
    complexityBefore,
    complexityAfter,
    solved: isSolvedEquation(simplified),
    analysisBefore,
    analysisAfter,
    cancellationTargets,
    requiredCancellationSides: cancellationTargets.filter((target) => target.canCancel).map((target) => target.side),
    simplificationTargets,
    improvedObjective: !targetBefore && targetAfter,
  };
};

/**
 * How an operation looks INSIDE the mathematical work, as opposed to on the
 * button that triggers it.
 *
 * The rail may show × and ÷ — they are action icons, and a student reaching for
 * "divide" looks for ÷. But the moment the operation enters the equation it has
 * to be written the way mathematics is written: a factor with parentheses, and
 * a horizontal bar. `3 × (x + 2)` and `15 ÷ 3` are not wrong so much as foreign;
 * no textbook, board or exam writes them that way, and a student who learns the
 * workspace's notation learns something they then have to unlearn.
 *
 * Returned as a descriptor rather than a string because a fraction is not a
 * line of text — the caller stacks it.
 */
export const describeOperationToken = (operation, operandExpression) => {
  const operand = String(operandExpression ?? '').trim() || '?';
  if (operation === 'add') return { kind: 'inline', text: `+ ${operand}`, operand };
  if (operation === 'subtract') return { kind: 'inline', text: `− ${operand}`, operand };
  // A factor sits in front of a parenthesis: 3( ), never 3 × ( ).
  if (operation === 'multiply') return { kind: 'factor', text: `${operand}(\u2009)`, operand };
  // A quotient is a bar with the divisor beneath it, never a ÷ sign.
  if (operation === 'divide') return { kind: 'fraction', text: `\u2015 / ${operand}`, operand };
  return { kind: 'inline', text: operand, operand };
};

export const describeOperation = (operation, operandExpression) => `${OPERATION_LABELS[operation] || operation} ${operandExpression} on both sides`;
// The spoken, semantic name of a one-sided placement: "Subtract 21 placed on
// the left side". The visible chip typesets the operand, so its text content is
// MathLive markup; this is the name assistive technology and tests read.
export const describePlacedOperation = (operation, operandExpression, side) => (
  `${OPERATION_LABELS[operation] || operation} ${String(operandExpression ?? '').trim()} placed on the ${side} side`
);

export const getSuggestedMove = (equationState) => {
  const analysis = getEquationAnalysis(equationState);
  if (!analysis.numericLinear) return null;
  const variableSide = !nearlyEqual(analysis.left.coefficient, 0) ? analysis.left : analysis.right;
  if (!nearlyEqual(variableSide.constant, 0)) return variableSide.constant > 0 ? { operation: 'subtract', operand: variableSide.constant } : { operation: 'add', operand: Math.abs(variableSide.constant) };
  if (!nearlyEqual(variableSide.coefficient, 1)) return { operation: 'divide', operand: variableSide.coefficient };
  return null;
};

export const expressionsEquivalent = (leftExpression, rightExpression, variable = 'x') => {
  try {
    // MathInput may return MathLive/LaTeX (for example \\frac{d}{r}) while
    // the engine stores d/r. Normalize both before symbolic or numeric checks so
    // a visually correct fraction is not rejected merely because of syntax.
    const left = latexToExpression(leftExpression);
    const right = latexToExpression(rightExpression);
    try {
      const difference = simplifyExpression(`(${left}) - (${right})`);
      if (difference === '0') return true;
    } catch {
      // Some harmless equivalent rational forms are not reduced to a literal
      // zero by MathJS. Fall through to deterministic multi-symbol sampling.
    }

    // Do not assume the equation's SOLVE-FOR variable is the only symbol on the
    // side being simplified. In y=mx+b work the side being checked contains x
    // while the objective variable is y; the old fallback therefore rejected a
    // correct 1/2 x - 2 simply because x was "unexpected".
    const symbols = [...new Set([...symbolsIn(left), ...symbolsIn(right)])]
      .filter((name) => !['e', 'pi'].includes(name));
    if (!symbols.length) {
      const leftValue = Number(parse(left).evaluate({}));
      const rightValue = Number(parse(right).evaluate({}));
      return Number.isFinite(leftValue) && Number.isFinite(rightValue) && nearlyEqual(leftValue, rightValue);
    }

    const probes = [-7, -3, -1, 2, 5, 11];
    let validSamples = 0;
    for (let index = 0; index < probes.length; index += 1) {
      const scope = Object.fromEntries(symbols.map((symbol, symbolIndex) => [
        symbol,
        probes[(index + symbolIndex) % probes.length],
      ]));
      let leftValue;
      let rightValue;
      try {
        leftValue = Number(parse(left).evaluate(scope));
        rightValue = Number(parse(right).evaluate(scope));
      } catch {
        continue;
      }
      const leftFinite = Number.isFinite(leftValue);
      const rightFinite = Number.isFinite(rightValue);
      if (leftFinite !== rightFinite) return false;
      if (!leftFinite) continue;
      validSamples += 1;
      if (!nearlyEqual(leftValue, rightValue)) return false;
    }
    return validSamples >= 3;
  } catch { return false; }
};
