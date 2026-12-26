/*
 * THE POLYNOMIAL WORKSHOP, WORKED OUT A SECOND WAY (slice A5, part 9, of docs/plans/2026-12-22-built-in-ai-design.md; used by
 * lessonAnswerCheck.mjs). Adding, subtracting, multiplying, dividing, P(r) and its factor, and factoring x² + bx + c.
 *
 * The workshop has no answer key. It works its answer out from the numbers it holds, and the student reads a sentence. So the
 * mistake to look for is a sentence and a tool that are about two different problems, or a sentence that asks for something the
 * tool has no box for. This works the problem out with its own arithmetic, in exact fractions, and reads the sentence:
 *
 *   workshopProblem   the problem the tool holds: its answer, the student's work, the same work with a mistake, and what a line says of it.
 *
 * Every piece of mathematics in the sentence must be a part of that problem, and every phrase must be on a short list. Shares no
 * code with the marking. Pure.
 */
import { everyNode, fraction, fromText, judge, lettersIn, readMath, saidToBe, wrongEquality } from './lessonBoxes.mjs';

/* ------------------------------------------------- polynomials, exactly: Map { "x:2,y:1" => { n, d } } */

const ZERO = fraction(0n);
const ONE = fraction(1n);
const isZero = ({ n }) => n === 0n;
const plus = (a, b) => fraction(a.n * b.d + b.n * a.d, a.d * b.d);
const times = (a, b) => fraction(a.n * b.n, a.d * b.d);
const over = (a, b) => fraction(a.n * b.d, a.d * b.n);
const minus = (a) => fraction(-a.n, a.d);
const sameNumber = (a, b) => a.n === b.n && a.d === b.d;

const powersIn = (key) => key.split(',').filter(Boolean).map((part) => part.split(':')).map(([name, power]) => [name, Number(power)]);
const keyOf = (powers) => Object.entries(powers).filter(([, power]) => power).sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, power]) => `${name}:${power}`).join(',');
const joinKeys = (one, other) => { const powers = {}; for (const [name, power] of [...powersIn(one), ...powersIn(other)]) powers[name] = (powers[name] || 0) + power; return keyOf(powers); };
const degreeOf = (key) => powersIn(key).reduce((total, [, power]) => total + power, 0);

const polynomialOf = (entries) => {
  const total = new Map();
  for (const [key, value] of entries) total.set(key, plus(total.get(key) || ZERO, value));
  return new Map([...total].filter(([, value]) => !isZero(value)));
};
const add = (one, other) => polynomialOf([...one, ...other]);
const opposite = (one) => new Map([...one].map(([key, value]) => [key, minus(value)]));
const multiply = (one, other) => polynomialOf([...one].flatMap(([a, m]) => [...other].map(([b, n]) => [joinKeys(a, b), times(m, n)])));
const same = (one, other) => one.size === other.size && [...one].every(([key, value]) => other.has(key) && sameNumber(other.get(key), value));

const MOST_TERMS = 200;
const NOT_ONE = Symbol('not a polynomial');
const expand = (node) => {
  const read = {
    number: () => polynomialOf([['', fromText(node.text)]]),
    letter: () => new Map([[`${node.name}:1`, ONE]]),
    minus: () => opposite(expand(node.of)),
    sum: () => node.of.map(expand).reduce(add),
    product: () => node.of.map(expand).reduce(multiply),
    quotient: () => { const below = expand(node.by); if (below.size !== 1 || !below.has('')) throw NOT_ONE; return multiply(expand(node.of), new Map([['', over(ONE, below.get(''))]])); },
    power: () => {
      const { kind, value } = node.to;
      if (kind !== 'number' || !Number.isInteger(value) || value > 12) throw NOT_ONE;
      return Array.from({ length: value }, () => expand(node.of)).reduce(multiply, new Map([['', ONE]]));
    },
  }[node.kind];
  if (!read) throw NOT_ONE;
  const terms = read();
  if (terms.size > MOST_TERMS) throw NOT_ONE;
  return terms;
};
/** { tree, terms }, or null when it is not a polynomial or has two readings. */
const readPolynomial = (source) => {
  const read = readMath(source);
  if (!read) return null;
  try { return { tree: read.tree, terms: expand(read.tree) }; } catch (error) { if (error === NOT_ONE) return null; throw error; }
};
/** Multiplied out, with like terms together: x² + 3x, not x(x + 3) or x² + x + 2x. */
const isWrittenOut = ({ tree, terms }) => {
  const written = (node) => (node.kind === 'sum' ? node.of.reduce((total, one) => total + written(one), 0) : node.kind === 'minus' ? written(node.of) : 1);
  return !everyNode(tree).some((node) => ['product', 'power', 'quotient'].includes(node.kind) && everyNode(node).some(({ kind }) => kind === 'sum')) && written(tree) === Math.max(1, terms.size);
};
const numberIn = (source) => {
  const read = readPolynomial(source);
  return !read || lettersIn(read.tree).length ? null : read.terms.size === 0 ? ZERO : read.terms.size === 1 && read.terms.has('') ? read.terms.get('') : null;
};

/** Highest power first, then the higher power of the earlier letter: x³, x²y, xy², y³. The tool puts its columns in this order. */
const inTurn = (a, b) => {
  if (degreeOf(a) !== degreeOf(b)) return degreeOf(b) - degreeOf(a);
  const [one, other] = [a, b].map((key) => Object.fromEntries(powersIn(key)));
  const name = [...new Set([...Object.keys(one), ...Object.keys(other)])].sort().find((letter) => (one[letter] || 0) !== (other[letter] || 0));
  return name ? (other[name] || 0) - (one[name] || 0) : 0;
};
const ordered = (terms) => [...terms].sort(([a], [b]) => inTurn(a, b));
const typedNumber = ({ n, d }) => (d === 1n ? `${n}` : `${n}/${d}`);
const typedTerm = ([key, { n, d }]) => {
  const letters = powersIn(key).map(([name, power]) => (power === 1 ? name : `${name}^${power}`)).join('');
  if (!letters) return typedNumber({ n, d });
  if (d === 1n && (n === 1n || n === -1n)) return `${n < 0n ? '-' : ''}${letters}`;
  return `${typedNumber({ n, d })}${letters}`;
};
/** As a student types it: "3x^2-2x+3". */
const typed = (terms) => ordered(terms).map(typedTerm).map((term, index) => (index && !term.startsWith('-') ? `+${term}` : term)).join('') || '0';
const SMALL = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** As a teacher reads it: "3x² − 2x + 3". */
const shown = (terms) => typed(terms).replace(/\^(\d+)/g, (_, power) => [...power].map((one) => SMALL[one]).join('')).replace(/(?!^)([-+])/g, ' $1 ').replace(/-/g, '−').replace(/(\d+\/\d+)(?=[a-z])/g, '($1)');

/* One letter, highest power first: [3, −2, 3]. */
const listOf = (terms, letter, length = 0) => {
  const degree = Math.max(length - 1, 0, ...[...terms.keys()].map(degreeOf));
  return Array.from({ length: degree + 1 }, (_, index) => terms.get(keyOf({ [letter]: degree - index })) || ZERO);
};
const fromList = (values, letter) => polynomialOf(values.map((value, index) => [keyOf({ [letter]: values.length - 1 - index }), value]));
const valueAt = (values, at) => values.reduce((total, value) => plus(times(total, at), value), ZERO);

/** What a question holds as a number, or as the text of one. */
const heldNumber = (value) => (typeof value === 'number' || typeof value === 'string' ? numberIn(String(value)) : null);
const heldList = (values) => {
  if (!Array.isArray(values) || values.length < 2) return null;
  const read = values.map(heldNumber);
  return read.includes(null) || isZero(read[0]) ? null : read;
};

/** Long division, with the line of every round. */
const divide = (top, bottom) => {
  const [n, d] = [top.length - 1, bottom.length - 1];
  const left = [...top];
  const quotient = [];
  const rounds = [];
  for (let at = 0; at <= n - d; at += 1) {
    const factor = over(left[at], bottom[0]);
    quotient.push(factor);
    if (isZero(factor)) continue;
    const product = bottom.map((value) => times(value, factor));
    product.forEach((value, index) => { left[at + index] = plus(left[at + index], minus(value)); });
    rounds.push({ power: n - d - at, factor, product, left: left.slice(at + 1) });
  }
  return { quotient, remainder: left.slice(n - d + 1), rounds };
};

/* ------------------------------------------------- the sentences this knows */

/*
 * In a sentence, ‹whole› is the whole problem, such as (x² + 3) ÷ (x − 1). ‹one› and ‹two› are its two polynomials, in order. ‹rule› is
 * P(x) = its first polynomial, ‹name› is P(x), ‹value› is P(r) and ‹root› is x = r. #12 is a number.
 */
const phrases = (...rows) => rows.map(([source, asks = [], isSo = () => true]) => ({ test: new RegExp(`^(?:${source})$`), asks, isSo }));
const MORE = String.raw`(?: in simplest form| by (?:adding|combining) like terms| step by step)?`;
const TITLES = phrases([String.raw`example [a-z\d]+`], ['example'], ['check your progress'], ['honors'], ['teks review'], ['your turn'], ['try it'], ['show (?:your work|your steps|every step|every round)'], ['let ‹rule›(?: and ‹rule2›)?'], ['if ‹rule›(?: and ‹rule2›)?'], ['for ‹rule›(?: and ‹rule2›)?']);
const WRITE_IT = String.raw`(?:write|give) (?:the |your )?(?:answer|result)(?: in simplest form)?`;
const ADDING = phrases(
  [`(?:simplify|find|add|what is) ‹whole›${MORE}`, ['result']], [`add ‹(?:one› (?:and|to) ‹two|two› (?:and|to) ‹one)›${MORE}`, ['result']], [`find the sum(?: of ‹one› and ‹two›)?${MORE}`, ['result']],
  ['(?:line up|align) (?:the )?like terms(?: vertically)?'], ['add'], ['(?:add|combine) (?:the )?like terms(?: column by column)?'], [WRITE_IT], ['write the sum(?: in simplest form)?'],
);
const SUBTRACTING = phrases(
  [`(?:simplify|find|subtract|what is) ‹whole›${MORE}`, ['result']], [`subtract ‹two› from ‹one›${MORE}`, ['result']], [`find the difference${MORE}`, ['result']],
  ['(?:line up|align) (?:the )?like terms(?: vertically)?'], ['combine (?:the |each column of )?like terms(?: column by column)?'], [WRITE_IT], ['write the (?:result|difference)(?: in simplest form)?'],
  ['write the opposite of every term (?:of the second polynomial|you subtract)(?:,? then add)?'], ['subtracting a polynomial means adding its opposite'],
);
const AREA = '(?: (?:with|using) (?:the|an) area model)?';
const MULTIPLYING = phrases(
  [`(?:simplify|multiply|find|expand|what is) ‹whole›${AREA}`, ['result']], ['use (?:the|an) area model to (?:multiply|find|expand|simplify) ‹whole›', ['result']], [`multiply ‹one› (?:and|by) ‹two›${AREA}`, ['result']], ['find the product(?: of ‹one› and ‹two›)?', ['result']],
  ['fill in every cell(?: of the area model)?'], ['combine (?:the )?like terms'], [WRITE_IT], ['write the product(?: in simplest form)?'], ['multiply polynomials'], ['simplify by using the distributive property'],
);
const AT = '(?:‹two›|‹name›|‹root›)';
const THING = '(?:‹value›|(?:the |its )?(?:quotient|remainder|depressed polynomial(?: \\(the quotient\\))?))';
const THINGS = `${THING}(?:(?:, and|,| and) ${THING})*`;
const dividing = (method) => {
  const how = `(?: (?:with|using|by) ${method})?`;
  return phrases(
    [`(?:simplify|find|divide|what is) ‹whole›${how}`, ['quotient']], [`use ${method} to (?:find|divide|simplify) ‹whole›`, ['quotient']],
    [`divide (?:‹one›|‹rule›|‹name›) by ‹two›${how}`, ['quotient']], [`use ${method} to divide (?:‹one›|‹rule›|‹name›) by ‹two›`, ['quotient']],
    [`(?:find|give|write|state|what is|what are) ${THINGS}(?: of ‹whole›)?`, 'named'], [`use ${method}(?: with ‹two›)? to find ${THINGS}(?: (?:for|of) (?:‹rule›|‹whole›|‹name›))?`, 'named'],
    [`use ${method}`], ['(?:this one|it) has a remainder', [], ({ remainder }) => !isZero(remainder)], ['there is no remainder', [], ({ remainder }) => isZero(remainder)],
    ['(one|two|three|four) powers?(?: of ‹letter›)? (?:is|are) missing', [], ({ gaps }, [, count]) => gaps === ['one', 'two', 'three', 'four'].indexOf(count) + 1], ['(?:a|the) missing power needs a #0|a #0 holds its place', [], ({ gaps }) => gaps > 0], ['there is no ‹gap› term(?: in the dividend)?', [], ({ gaps }) => gaps === 1],
    ['(?:then )?read the bottom row', [], () => method !== 'long division'], ['fill in r and every number of the synthetic division', [], () => method !== 'long division'],
  );
};
const REMAINDER_AND_FACTOR = phrases(
  ['(?:find|evaluate|what is) ‹value›(?: (?:for|if|when) ‹rule›)?(?: (?:with|by|using) (?:synthetic (?:division|substitution)|the remainder theorem))?', ['value']],
  ['(?:decide|determine|tell|say) (?:whether|if) ‹two› is a factor(?: of (?:‹one›|‹rule›|‹name›))?', ['factor']], ['is ‹two› a factor(?: of (?:‹one›|‹rule›|‹name›))?', ['factor']],
  ['show that ‹two› is a factor(?: of (?:‹one›|‹rule›|‹name›))?', ['factor'], ({ remainder }) => isZero(remainder)],
  ['(?:use )?the (?:remainder|factor) theorem'], ['synthetic substitution'],
);
const FACTORING = phrases(
  ['factor ‹one›', ['pair']],
  ['find (?:the )?two numbers (?:that|which) multiply to #(\\S+) and add to #(\\S+)', [], ({ product, sum }, [, a, b]) => same2(product, a) && same2(sum, b)],
  ['find (?:the )?two numbers (?:that|which) add to #(\\S+) and multiply to #(\\S+)', [], ({ product, sum }, [, b, a]) => same2(product, a) && same2(sum, b)],
  ['find (?:the )?two numbers whose product is #(\\S+) and whose sum is #(\\S+)', [], ({ product, sum }, [, a, b]) => same2(product, a) && same2(sum, b)],
);
const same2 = (value, words) => { const read = numberIn(words); return read !== null && sameNumber(value, read); };

const plainWords = (words) => words.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
/** The parts of a sentence, whole or joined by a comma, "and" or "then": [{ phrase, found }], or null when one is not known. */
const known = (list, part) => {
  const words = part.replace(/^(?:and then|and|then|so) /, '').trim();
  if (!words) return [];
  for (const phrase of list) { const found = phrase.test.exec(words); if (found) return [{ phrase, found }]; }
  for (const { index, 0: joint } of words.matchAll(/, and then |, then |, and |, | and then | and | then /g)) {
    const [first, last] = [known(list, words.slice(0, index)), known(list, words.slice(index + joint.length))];
    if (first && last) return [...first, ...last];
  }
  return null;
};

const tidied = (piece) => piece.replace(/\\left|\\right/g, '').replace(/\\cdot(?![a-z])|·/g, '*').replace(/[−–]/g, '-').replace(/\\?[,.;:]\s*$/, '').trim();
/** ‹rule› or ‹rule2› for "P(x) = …", with its name kept in `rules`; null when it is not the tool's; undefined for anything else. */
const ruleOf = (piece, { one, two, joinedBy, letter }, rules) => {
  const [, name, of, rest] = /^([A-Za-z])\s*\(\s*([a-z])\s*\)\s*=\s*(.+)$/.exec(tidied(piece)) || [];
  if (!name) return undefined;
  const its = readPolynomial(rest);
  const terms = its && isWrittenOut(its) ? its.terms : null;
  if (!terms || of !== letter || rules.includes(name)) return null;
  const isSecond = rules.length === 1 && ['+', '-', '*'].includes(joinedBy);
  if (rules.length ? !isSecond || !same(terms, two) : !same(terms, one)) return null;
  rules.push(name);
  return isSecond ? '‹rule2›' : '‹rule›';
};
/** Which part of the problem a piece of mathematics is, or null. */
const nameOf = (piece, problem, rules) => {
  const { one, two, joinedBy, letter, root } = problem;
  const words = tidied(piece);
  const number = numberIn(words);
  if (number) return `#${typedNumber(number)}`;
  const at = /^([A-Za-z])\s*\((.+)\)$/.exec(words);
  if (at && rules.length === 1 && at[1] === rules[0]) {
    if (at[2].trim() === letter) return '‹name›';
    const value = numberIn(at[2]);
    return value && root && sameNumber(value, root) ? '‹value›' : null;
  }
  if (rules.length === 2) {
    const [f, g] = rules;
    const bare = words.replace(/\s+/g, '');
    const [x, by] = [`(${letter})`, joinedBy];
    if ([`(${f}${by}${g})${x}`, `${f}${x}${by}${g}${x}`, ...(by === '*' ? [`(${f}${g})${x}`, `${f}${x}${g}${x}`] : [])].includes(bare)) return '‹whole›';
  }
  const equal = new RegExp(`^${letter || '?'}\\s*=\\s*(.+)$`.replace('^?', '^(?!)')).exec(words);
  if (equal) { const value = numberIn(equal[1]); return value && root && sameNumber(value, root) ? '‹root›' : null; }
  const read = readMath(words);
  if (!read) return null;
  const { tree } = read;
  // Written out, as the tool shows it: (x + 3)(x + 4) is x² + 7x + 12, and "Factor (x + 3)(x + 4)" is no problem at all.
  const is = (node, terms) => { try { const its = expand(node); return same(its, terms) && isWrittenOut({ tree: node, terms: its }); } catch (error) { if (error === NOT_ONE) return false; throw error; } };
  if (joinedBy === '/' && tree.kind === 'quotient' && is(tree.of, one) && is(tree.by, two)) return '‹whole›';
  if (['+', '-'].includes(joinedBy) && tree.kind === 'sum' && tree.of.length === 2) {
    const [first, last] = tree.of;
    if (joinedBy === '-' ? last.kind === 'minus' && is(first, one) && is(last.of, two) : (last.kind !== 'minus' || last.held) && is(first, one) && is(last, two)) return '‹whole›';
  }
  const productOf = (nodes) => (nodes.length === 1 ? nodes[0] : { kind: 'product', of: nodes });
  // 3x(2x² − x + 4) is three factors. They are the tool's two when the first of them make one, and the rest the other.
  if (joinedBy === '*' && tree.kind === 'product' && tree.of.some((_, cut) => cut && is(productOf(tree.of.slice(0, cut)), one) && is(productOf(tree.of.slice(cut)), two))) return '‹whole›';
  if (joinedBy === '*' && tree.kind === 'minus' && tree.of.kind === 'product' && tree.of.of.some((_, cut) => cut && is({ kind: 'minus', of: productOf(tree.of.of.slice(0, cut)) }, one) && is(productOf(tree.of.of.slice(cut)), two))) return '‹whole›';
  if (is(tree, one)) return '‹one›';
  if (two && is(tree, two)) return '‹two›';
  if (words === letter) return '‹letter›';
  const power = [...(readPolynomial(words)?.terms || [])];
  if (problem.gapKeys?.length === 1 && power.length === 1 && power[0][0] === problem.gapKeys[0] && sameNumber(power[0][1], ONE)) return '‹gap›';
  return null;
};

export const NOT_THE_TOOLS = 'the tool does not work on';
/** null when the words ask for this problem and nothing more; or why a person must read them. */
const wordsProblem = (prompt, problem) => {
  const words = String(prompt ?? '');
  if (!words.includes('$') || words.split('$').length % 2 === 0) return 'MathMaster could not find the mathematics in its words.';
  const pieces = words.split('$');
  // "Find P(3) for P(x) = x³ − 4x": what P is may come after its name, so the rules are read first.
  const rules = [];
  const ruleAt = new Map(pieces.map((piece, index) => [index, index % 2 ? ruleOf(piece, problem, rules) : undefined]));
  const named = [];
  let read = '';
  for (const [index, piece] of pieces.entries()) {
    if (index % 2) {
      const name = ruleAt.get(index) === undefined ? nameOf(piece, problem, rules) : ruleAt.get(index);
      if (!name) return `Its words show ${piece.trim()}, and MathMaster could not match that to the problem in the tool.`;
      named.push(name);
      read += ` ${name} `;
    } else if (/[‹›#=+*/^\\]|\d\s*[-−]|\d[a-z]/i.test(piece)) return 'Some of the mathematics in its words is not marked as mathematics.';
    else read += piece.replace(/\b\d+(?![\d.]*\d)/g, (number) => `#${number}`);
  }
  // A title may be numbered: "Example 2", "(Exercise 3)". Not the mathematics.
  const text = plainWords(read).replace(/ ?\((?:exercise|example) #\d+\)/g, '').replace(/\bexample #(\d+)/g, 'example $1').replace(/ ([.,;:!?])/g, '$1').replace(/(^|[.!?] )\( ?([^()]*?)\.? ?\)(?=\.?(?: |$))/g, '$1$2');
  const asked = new Set();
  for (const part of text.split(/[.;:!?](?=\s|$)|[—–]/).map((one) => one.trim()).filter(Boolean)) {
    const found = known([...problem.phrases, ...TITLES], part);
    if (!found) return READ_THEM;
    for (const { phrase, found: match } of found) {
      if (!phrase.isSo(problem, match)) return `Its words say "${match[0].replace(/‹(one|two)›/g, (_, which) => shown(problem[which])).replace(/[‹›#]/g, '')}", and that does not fit the problem in the tool.`;
      const asks = phrase.asks === 'named' ? [...(/‹value›/.test(match[0]) ? ['value'] : []), ...(/quotient|depressed/.test(match[0]) ? ['quotient'] : []), ...(/remainder/.test(match[0]) ? ['remainder'] : [])] : phrase.asks;
      asks.forEach((ask) => asked.add(ask));
    }
  }
  if (!asked.size) return READ_THEM;
  const missing = [...asked].find((ask) => !problem.asks.includes(ask));
  if (missing) return `Its words ask for the ${missing}, and the tool has no box for it.`;
  const has = (...names) => names.some((name) => named.includes(name));
  if (!has('‹whole›') && !(has('‹one›', '‹rule›') && (!problem.two || has('‹two›', '‹rule2›', '‹value›', '‹root›')))) return 'Its words do not show the whole problem.';
  return null;
};
const READ_THEM = 'Its words may ask for something more, so please read them.';

/* ------------------------------------------------- what a line says */

/** The longest polynomial a line starts with. */
const atStart = (words) => { for (const end of [...words.matchAll(/(?=[\s,;:.!?→)]|$)/g)].map(({ index }) => index).reverse()) { const read = end ? readPolynomial(words.slice(0, end)) : null; if (read) return read; } return null; };
const factorClaims = (words) => [...words.matchAll(/([A-Za-z])\s*([-+])\s*(\d+(?:\/\d+)?)\s+is\s+(not\s+)?a factor\b/g)]
  .filter(({ index }) => !/\b(?:if|whether|when|that|then|unless)\s*$/i.test(words.slice(0, index)) && !/^\s*(?:exactly|only|if|when)\b/.test(words.slice(index).replace(/^.*?a factor/, '')))
  .map(([, letter, sign, size, not]) => ({ letter, root: (sign === '-' ? (one) => one : minus)(numberIn(size)), says: !not }));

/** The problem a line works, when it names one of its own: "(x² + 6x + 8) ÷ (x + 2)", or "P(x) = x³ − 4x". */
const problemInLine = (words) => {
  const quotient = /(?<![A-Za-z])(\([^()]+\))\s*(?:÷|\\div)\s*(\([^()]+\))/.exec(words);
  if (quotient) {
    const [one, two] = quotient.slice(1).map((part) => readPolynomial(part)?.terms);
    const [letter] = two ? [...new Set([...two.keys()].flatMap(powersIn).map(([name]) => name))] : [];
    return one && letter && [...one.keys(), ...two.keys()].every((key) => powersIn(key).every(([name]) => name === letter)) ? { ofItsOwn: true, letter, one: listOf(one, letter), two: listOf(two, letter) } : { ofItsOwn: true };
  }
  const rule = /\b[A-Za-z]\(([a-z])\)\s*=\s*(.*)$/.exec(words);
  const one = rule ? atStart(rule[2])?.terms : null;
  return rule ? { ofItsOwn: true, letter: rule[1], one: one && [...one.keys()].every((key) => powersIn(key).every(([name]) => name === rule[1])) ? listOf(one, rule[1]) : null } : null;
};
/** What a line of work says that is not so, or null. `problem` is what the question itself divides. */
const wrongInDivision = (line, problem) => {
  const slip = wrongEquality(line);
  if (slip) return slip;
  const words = line.replace(/\$/g, '').replace(/−/g, '-');
  const its = problemInLine(words) || problem;
  if (!its.one) return null;
  const { letter, one } = its;
  for (const [said, , at, rest] of words.matchAll(/\b([PfghpQq])\(\s*(-?\d+(?:\/\d+)?)\s*\)\s*=\s*([^.;,→]*)/g)) {
    const value = valueAt(one, numberIn(at));
    if (rest.split('=').map((side) => numberIn(side)).some((side) => side && !sameNumber(side, value))) return said.trim();
  }
  for (const claim of factorClaims(words)) if (claim.letter === letter && isZero(valueAt(one, claim.root)) !== claim.says) return `${letter} ${claim.root.n < 0n ? '+' : '−'} ${typedNumber(claim.root).replace('-', '')} is ${claim.says ? '' : 'not '}a factor`;
  if (!its.two) return null;
  const { quotient, remainder } = divide(one, its.two);
  const [top, left] = [quotient, remainder].map((values) => fromList(values, letter));
  // "Quotient x + 5" says it with no word between.
  const bare = [...words.matchAll(/\b(quotient|remainder)\s+(?!a\s+[a-z]{2})(?=[-\d(]|[a-z](?![a-z]))/gi)].flatMap(({ index, 0: opening, 1: thing }) => { const read = atStart(words.slice(index + opening.length)); return read ? [{ thing: thing.toLowerCase(), read, words: `${opening.trim()} ${shown(read.terms)}` }] : []; });
  const claims = [...bare, ...saidToBe(words, 'quotient|remainder|answer|result').map((claim) => ({ ...claim, read: readPolynomial(claim.said) }))];
  const isSo = { quotient: (terms) => same(terms, top), remainder: (terms) => same(terms, left) };
  // "The answer is …" may name either. What is not a polynomial, such as x + 5 + 1/(x + 2), is left to a person.
  const wrong = claims.find(({ thing, read }) => !read || !(isSo[thing] ? isSo[thing](read.terms) : isSo.quotient(read.terms) || isSo.remainder(read.terms)));
  return wrong ? wrong.words : null;
};
const wrongInResult = (line, { result }) => {
  const slip = wrongEquality(line);
  if (slip) return slip;
  const wrong = saidToBe(line, 'answer|result|sum|difference|product|total').find(({ said }) => { const read = readPolynomial(said); return !read || !same(read.terms, result); });
  return wrong ? wrong.words : null;
};
const wrongInFactors = (line, { pair, one }) => {
  const slip = wrongEquality(line);
  if (slip) return slip;
  const found = /\b(?:numbers|pair|factors)(?: (?:you|we) (?:need|want|are looking for)| here)?(?:\s*[:=]| is| are| (?:will|should|must) be)\s+([-−]?\d+) and ([-−]?\d+)/i.exec(line.replace(/\$/g, ''));
  if (found && !samePair(found.slice(1).map(numberIn), pair)) return found[0];
  const wrong = saidToBe(line, 'answer|result|factored form').find(({ said }) => { const read = readPolynomial(said); return !read || !same(read.terms, one); });
  return wrong ? wrong.words : null;
};
const samePair = (one, other) => [one, [...one].reverse()].some((order) => order.every((value, index) => value && sameNumber(value, other[index])));

const worst = (verdicts) => ['different', null, 'same'].find((one) => verdicts.includes(one));
const verdictOf = (yes) => (yes ? 'same' : 'different');
/** An answer that names what it gives: "Quotient x + 5, remainder 0", "P(1) = 6, so x − 1 is not a factor". */
const compareDivision = (problem) => (stated) => {
  if (typeof stated !== 'string') return null;
  const { letter, one, two, quotient, remainderTerms, root, gives } = problem;
  const words = stated.replace(/\$/g, '').replace(/−/g, '-').trim().replace(/\.$/, '');
  const clause = (part) => {
    const [, name, rest] = /^(?:the )?(quotient|remainder)(?: is|:| =)?\s+(.+)$/i.exec(part) || [];
    if (name) { const read = readPolynomial(rest); return read ? verdictOf(same(read.terms, name.toLowerCase() === 'quotient' ? quotient : remainderTerms)) : null; }
    const at = /^[A-Za-z]\(([^()]+)\)\s*=\s*(\S+)$/.exec(part);
    if (at) { const [where, value] = at.slice(1).map((side) => numberIn(side)); return root && where && value && sameNumber(where, root) ? verdictOf(sameNumber(value, problem.remainder)) : null; }
    const [claim] = / is (?:not )?a factor(?: of [A-Za-z]\([a-z]\))?$/.test(part) ? factorClaims(part) : [];
    if (claim) return claim.letter === letter && root && sameNumber(claim.root, root) ? verdictOf(isZero(problem.remainder) === claim.says) : null;
    if (!gives.includes('quotient')) return null;
    // One line for both: x + 3 + 2/(x − 1). Or the quotient alone, when nothing is left over.
    const whole = readMath(part);
    if (whole && !readPolynomial(part)) { const said = judge(readMath(`(${typed(fromList(one, letter)).replace(/(\d+\/\d+)(?=[a-z])/g, '($1)')})/(${typed(two).replace(/(\d+\/\d+)(?=[a-z])/g, '($1)')})`) || whole, whole); return said === 'same' || said === 'different' ? said : null; }
    const read = readPolynomial(part);
    return read && !remainderTerms.size && isWrittenOut(read) ? verdictOf(same(read.terms, quotient)) : null;
  };
  return worst(words.split(/\s*[;,]\s*(?:and |so )?|\s+(?:and|so)\s+(?=(?:the )?(?:quotient|remainder)\b|[a-z] [-+])/i).filter(Boolean).map(clause)) ?? null;
};

/* ------------------------------------------------- the problem in the tool */

const oneLetterOf = (...polynomials) => {
  const names = [...new Set(polynomials.flatMap((terms) => [...terms.keys()]).flatMap(powersIn).map(([name]) => name))];
  return names.length === 1 ? names[0] : null;
};
/** A polynomial the question holds as text. It is drawn in the order written, so it must be written out. */
const held = (source) => { const read = typeof source === 'string' ? readPolynomial(source) : null; return read && read.terms.size && isWrittenOut(read) ? read : null; };
/** Its terms in the order the student sees them. */
const inOrder = ({ tree }) => (tree.kind === 'sum' ? tree.of : [tree]).map(expand);

const compareResult = ({ result }) => (stated) => {
  const read = typeof stated === 'string' ? readPolynomial(stated.replace(/^\s*\(?[a-z]\s*(?:[-+−·*]\s*[a-z]\s*)?\)?\s*\([a-z]\)\s*=/, '')) : null;
  return !read ? null : !same(read.terms, result) ? 'different' : isWrittenOut(read) ? 'same' : null;
};
const oneMore = (terms) => add(terms, new Map([['', ONE]]));

const addOrSubtract = ({ operation, firstPolynomial, secondPolynomial }) => {
  const [one, two] = [held(firstPolynomial), held(secondPolynomial)];
  if (!one || !two || !['add', 'subtract'].includes(operation)) return null;
  const second = operation === 'subtract' ? opposite(two.terms) : two.terms;
  const result = add(one.terms, second);
  // One column for each kind of term, highest power first.
  const columns = ordered(new Map([...one.terms, ...two.terms])).map(([key]) => key);
  const work = (sums, answer, opposites = second) => ({
    ...(operation === 'subtract' ? { opposites: columns.map((key) => (two.terms.has(key) ? typedTerm([key, opposites.get(key)]) : '')) } : {}),
    sums: columns.map((key) => (sums.has(key) ? typedTerm([key, sums.get(key)]) : '0')), result: typed(answer),
  });
  const slipped = polynomialOf([...result, [columns[0], ONE]]);
  const unsigned = add(one.terms, two.terms);
  return {
    one: one.terms, two: two.terms, joinedBy: operation === 'add' ? '+' : '-', letter: oneLetterOf(one.terms, two.terms), result, asks: ['result'], phrases: operation === 'add' ? ADDING : SUBTRACTING,
    answer: shown(result), right: work(result, result),
    wrong: [work(result, slipped), work(slipped, result), work(result, oneMore(result)), ...(operation === 'subtract' ? [work(unsigned, unsigned, two.terms), work(result, result, two.terms)] : [])],
    compare: compareResult({ result }), wrongIn: (line) => wrongInResult(line, { result }),
  };
};

const areaModel = (question) => {
  const written = question.leftFactor !== undefined || question.rightFactor !== undefined;
  const lists = written ? [] : [heldList(question.leftBinomial), heldList(question.rightBinomial)];
  if (!written && lists.some((list) => list?.length !== 2)) return null;
  const [one, two] = written ? [held(question.leftFactor), held(question.rightFactor)] : lists.map((list) => ({ terms: fromList(list, 'x') }));
  if (!one || !two) return null;
  const result = multiply(one.terms, two.terms);
  const cells = written ? inOrder(one).flatMap((row) => inOrder(two).map((column) => multiply(row, column))) : lists[0].flatMap((row) => lists[1].map((column) => times(row, column)));
  const texts = cells.map(written ? typed : typedNumber);
  const work = (some, product) => (written ? { terms: some, product: typed(product) } : { cells: some, expanded: listOf(product, 'x').map(typedNumber).join(', ') });
  return {
    one: one.terms, two: two.terms, joinedBy: '*', letter: oneLetterOf(one.terms, two.terms), result, asks: ['result'], phrases: MULTIPLYING,
    answer: shown(result), right: work(texts, result),
    wrong: [work(texts, oneMore(result)), ...texts.map((_, at) => work(texts.map((text, index) => (index !== at ? text : written ? typed(oneMore(cells[at])) : typedNumber(plus(cells[at], ONE)))), result)), work(texts, opposite(result))],
    compare: compareResult({ result }), wrongIn: (line) => wrongInResult(line, { result }),
  };
};

/** What every kind of division and P(r) share. `one` and `two` are lists of numbers, highest power first. */
const dividedBy = (one, two, letter) => {
  const { quotient, remainder, rounds } = divide(one, two);
  const [terms, by, quotientTerms, remainderTerms] = [one, two, quotient, remainder].map((list) => fromList(list, letter));
  const gapKeys = one.map((value, index) => (isZero(value) ? keyOf({ [letter]: one.length - 1 - index }) : null)).filter((key) => key);
  const root = two.length === 2 ? minus(over(two[1], two[0])) : null;
  const facts = { letter, one, two: by, quotient: quotientTerms, remainderTerms, remainder: remainder.length === 1 ? remainder[0] : remainder.find((value) => !isZero(value)) || ZERO, root, gives: ['quotient'] };
  return {
    lists: { one, two, quotient, remainder, rounds }, facts,
    shared: { one: terms, two: by, joinedBy: '/', letter, root, remainder: facts.remainder, gaps: one.filter(isZero).length, gapKeys, wrongIn: (line) => wrongInDivision(line, { letter, one, two }) },
  };
};
const divisionText = ({ quotient, remainderTerms }) => `quotient ${shown(quotient)}, remainder ${shown(remainderTerms)}`;
const heldPair = ({ dividend, divisor }) => {
  const [one, two] = [held(dividend), held(divisor)];
  const letter = one && two && oneLetterOf(one.terms, two.terms);
  if (!letter || !oneLetterOf(two.terms)) return null;
  const [top, bottom] = [listOf(one.terms, letter), listOf(two.terms, letter)];
  return top.length < bottom.length ? null : dividedBy(top, bottom, letter);
};
const changed = (values, at = 0) => values.map((value, index) => (index === at ? plus(value, ONE) : value));

const longDivision = (question) => {
  const read = heldPair(question);
  if (!read) return null;
  const { lists: { quotient, remainder, rounds }, facts, shared } = read;
  const { letter } = facts;
  const right = {
    terms: rounds.map(({ power, factor }) => typedTerm([keyOf({ [letter]: power }), factor])),
    // Each line keeps its powers: 2x² + 0x.
    products: rounds.map(({ power, product }) => typed(polynomialOf(product.map((value, index) => [keyOf({ [letter]: power + product.length - 1 - index }), value])))),
    differences: rounds.map(({ left }) => typed(fromList(left, letter))),
    quotient: typed(facts.quotient), remainder: typed(facts.remainderTerms),
  };
  return {
    ...shared, asks: ['quotient', 'remainder'], phrases: dividing('long division'), answer: divisionText(facts), compare: compareDivision(facts), right,
    wrong: [
      { ...right, quotient: typed(fromList(changed(quotient, quotient.length - 1), letter)) }, { ...right, remainder: typed(fromList(changed(remainder, remainder.length - 1), letter)) },
      ...['terms', 'products', 'differences'].map((row) => ({ ...right, [row]: [`${right[row][0]}+1`, ...right[row].slice(1)] })),
    ],
  };
};

/** The table for x − r: the numbers brought down, multiplied and added. */
const tableOf = (top, root) => {
  const [bottom, middle] = [[top[0]], []];
  top.slice(1).forEach((value, index) => { middle.push(times(bottom[index], root)); bottom.push(plus(value, middle[index])); });
  return { middle, bottom };
};
const syntheticDivision = (question) => {
  const read = heldPair(question);
  if (!read || read.lists.two.length !== 2) return null;
  const { lists: { one, two }, facts, shared } = read;
  // 2y − 1 is divided through by 2 first.
  const [first] = two;
  const top = one.map((value) => over(value, first));
  const { middle, bottom } = tableOf(top, facts.root);
  const texts = (values) => values.map(typedNumber);
  const right = { r: typedNumber(facts.root), coefficients: texts(top), products: texts(middle), sums: texts(bottom), quotient: typed(facts.quotient), ...(sameNumber(first, ONE) ? {} : { remainder: typedNumber(facts.remainder) }) };
  return {
    ...shared, asks: ['quotient', 'remainder'], phrases: dividing('synthetic division'), answer: divisionText(facts), compare: compareDivision(facts), right,
    wrong: [
      { ...right, quotient: typed(oneMore(facts.quotient)) }, { ...right, r: typedNumber(plus(facts.root, ONE)) }, { ...right, coefficients: texts(changed(top)) }, { ...right, products: texts(changed(middle)) },
      { ...right, sums: texts(changed(bottom, bottom.length - 1)) }, ...(right.remainder === undefined ? [] : [{ ...right, remainder: typedNumber(plus(facts.remainder, ONE)) }]),
    ],
  };
};

const divisionByLists = ({ dividend, divisor }) => {
  const [one, two] = [heldList(dividend), heldList(divisor)];
  if (!one || !two || one.length < two.length) return null;
  const { lists: { quotient, remainder }, facts, shared } = dividedBy(one, two, 'x');
  // The two list boxes skip a fraction: 3/2 is marked wrong, and 1.5 right.
  const hasFraction = [...quotient, ...remainder].some(({ d }) => d !== 1n);
  const work = (top, left) => ({ quotient: top.map(typedNumber).join(', '), remainder: listOf(fromList(left, 'x'), 'x').map(typedNumber).join(', ') });
  return {
    ...shared, asks: ['quotient', 'remainder'], phrases: dividing('long division'), answer: divisionText(facts), compare: compareDivision(facts), right: work(quotient, remainder), caution: hasFraction ? 'The answer has a fraction in it. This tool marks 3/2 wrong and 1.5 right, so please choose other numbers or another tool.' : null,
    wrong: [work(changed(quotient, quotient.length - 1), remainder), work(quotient, changed(remainder, remainder.length - 1))],
  };
};

const yesOrNo = (yes) => (yes ? 'yes' : 'no');
const syntheticTable = (question) => {
  const one = heldList(question.dividend);
  const named = question.candidateRoot !== undefined && question.candidateRoot !== null && question.candidateRoot !== '';
  const candidate = named ? heldNumber(question.candidateRoot) : null;
  const divisor = question.divisor === undefined ? null : heldList(question.divisor);
  if (!one || (named && !candidate) || (question.divisor !== undefined && divisor?.length !== 2)) return null;
  // The tool goes by the candidate root and leaves out the divisor. Two that do not agree are two problems.
  if (named && divisor && !(sameNumber(divisor[0], ONE) && sameNumber(minus(divisor[1]), candidate))) return null;
  const two = named ? [ONE, minus(candidate)] : divisor;
  if (!two) return null;
  const KINDS = ['value', 'quotient', 'factor'];
  if (question.ask !== undefined && (!Array.isArray(question.ask) || !question.ask.length || question.ask.some((ask) => !KINDS.includes(ask)))) return null;
  const asks = question.ask || KINDS;
  const { facts, shared } = dividedBy(one, two, 'x');
  const { middle, bottom } = tableOf(one, facts.root);
  const texts = (values) => values.map(typedNumber);
  const isFactor = isZero(facts.remainder);
  const right = {
    root: typedNumber(facts.root), top: texts(one), middle: texts(middle), bottom: texts(bottom),
    ...(asks.includes('value') ? { value: typedNumber(facts.remainder) } : {}), ...(asks.includes('quotient') ? { quotient: typed(facts.quotient) } : {}), ...(asks.includes('factor') ? { factorChoice: yesOrNo(isFactor) } : {}),
  };
  const says = [
    ...(asks.includes('value') ? [`P(${typedNumber(facts.root).replace('-', '−')}) = ${shown(facts.remainderTerms)}`] : []), ...(asks.includes('quotient') ? [`quotient ${shown(facts.quotient)}`] : []),
    ...(asks.includes('factor') ? [`${shown(facts.two)} is ${isFactor ? '' : 'not '}a factor`] : []),
  ];
  return {
    // The last number of the bottom row is the remainder, so the student gives it whatever else is asked.
    ...shared, asks: [...asks, 'remainder'], phrases: [...dividing('synthetic (?:division|substitution)'), ...REMAINDER_AND_FACTOR], answer: says.join('; '), compare: compareDivision({ ...facts, gives: asks }), right,
    wrong: [
      { ...right, root: typedNumber(plus(facts.root, ONE)) }, { ...right, top: texts(changed(one)) }, { ...right, middle: texts(changed(middle)) }, { ...right, bottom: texts(changed(bottom, bottom.length - 1)) },
      ...(asks.includes('value') ? [{ ...right, value: typedNumber(plus(facts.remainder, ONE)) }] : []), ...(asks.includes('quotient') ? [{ ...right, quotient: typed(oneMore(facts.quotient)) }] : []),
      ...(asks.includes('factor') ? [{ ...right, factorChoice: yesOrNo(!isFactor) }] : []),
    ],
  };
};

const valueAndFactor = (question) => {
  const [one, root] = [heldList(question.coefficients), heldNumber(question.candidateRoot)];
  if (!one || !root) return null;
  const { facts, shared } = dividedBy(one, [ONE, minus(root)], 'x');
  const isFactor = isZero(facts.remainder);
  const right = { value: typedNumber(facts.remainder), factorChoice: yesOrNo(isFactor) };
  return {
    ...shared, asks: ['value', 'factor'], phrases: REMAINDER_AND_FACTOR, answer: `P(${typedNumber(root).replace('-', '−')}) = ${shown(facts.remainderTerms)}; ${shown(facts.two)} is ${isFactor ? '' : 'not '}a factor`,
    compare: compareDivision({ ...facts, gives: [] }), right, wrong: [{ ...right, value: typedNumber(plus(facts.remainder, ONE)) }, { ...right, factorChoice: yesOrNo(!isFactor) }],
  };
};

const NO_PAIR = 'No two whole numbers multiply to the last number and add to the middle one, so no student can answer it.';
const factorPair = (question) => {
  const list = heldList(question.coefficients);
  if (list?.length !== 3 || !sameNumber(list[0], ONE) || list.some(({ d }) => d !== 1n)) return null;
  const [, { n: sum }, { n: product }] = list;
  // p and q are the two ends of s ± √(s² − 4c), halved.
  const under = sum * sum - 4n * product;
  if (under > 10n ** 12n || under < -(10n ** 12n)) return null;
  const side = under < 0n ? null : BigInt(Math.round(Math.sqrt(Number(under))));
  const one = fromList(list, 'x');
  if (side === null || side * side !== under) return { one, noAnswer: NO_PAIR };
  const pair = [(sum - side) / 2n, (sum + side) / 2n].map((value) => fraction(value));
  const work = (values) => ({ p: typedNumber(values[0]), q: typedNumber(values[1]) });
  const factors = pair.map((value) => fromList([ONE, value], 'x'));
  return {
    one, letter: 'x', sum: list[1], product: list[2], asks: ['pair'], phrases: FACTORING, answer: [...factors].reverse().map((factor) => `(${shown(factor)})`).join(''), right: work(pair),
    wrong: [work(changed(pair)), work(pair.map(minus)), ...(sameNumber(pair[0], pair[1]) ? [] : [work([pair[0], pair[0]])])].filter((_, index) => index !== 1 || !samePair(pair.map(minus), pair)),
    compare: (stated) => {
      if (typeof stated !== 'string') return null;
      const numbers = /^\s*([-−]?\d+)\s*(?:,|and)\s*([-−]?\d+)\s*$/.exec(stated);
      if (numbers) return verdictOf(samePair(numbers.slice(1).map(numberIn), pair));
      const read = readPolynomial(stated);
      if (!read) return null;
      if (!same(read.terms, one)) return 'different';
      const parts = read.tree.kind === 'product' ? read.tree.of : read.tree.kind === 'power' && read.tree.to.value === 2 ? [read.tree.of, read.tree.of] : [];
      return parts.length === 2 && parts.every((part) => lettersIn(part).length) ? 'same' : null;
    },
    wrongIn: (line) => wrongInFactors(line, { pair, one }),
  };
};

const MODES = { addSubtract: addOrSubtract, multiplyArea: areaModel, longDivision, syntheticDivision, division: divisionByLists, synthetic: syntheticTable, factorZero: valueAndFactor, factorQuadratic: factorPair };
/** The parts of a question the workshop reads. */
export const WORKSHOP_FIELDS = ['operation', 'firstPolynomial', 'secondPolynomial', 'leftFactor', 'rightFactor', 'leftBinomial', 'rightBinomial', 'dividend', 'divisor', 'coefficients', 'candidateRoot'];
/** The problem in the tool, worked out; or null when this does not read it. `wordsProblem(prompt)` says why a person must read the words, or null. */
export const workshopProblem = (question) => {
  const problem = Object.hasOwn(MODES, question.mode) ? MODES[question.mode](question) : null;
  return problem && { ...problem, wordsProblem: (prompt) => wordsProblem(prompt, problem) };
};
