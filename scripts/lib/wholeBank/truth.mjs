/*
 * WHICH ANSWER IS RIGHT, WORKED FROM THE QUESTION'S OWN WORDS.
 *
 * The server grader compares an answer with the stored key, so it cannot see
 * that the key itself is wrong. These rules read the question a student reads
 * and work the answer again (reader.mjs, no grader code), then compare:
 *
 *   judge(question) -> [{ rule, field, faults: [{ kind, detail }] }]
 *
 * A rule that cannot read a question confidently says nothing, and that
 * question is held by the key record instead (keyRecord.mjs). `coverage` in the
 * report says how many each holds. Pure.
 */
import { compareExpressions, holds, near, numberIn, numbersIn, readMath, splitRelations } from './reader.mjs';
import { segmentsOf } from './texts.mjs';
import { missingLetter, workedAnswer } from './wordRules.mjs';

export const labelOf = (choice) => String(choice?.label ?? choice?.text ?? choice?.value ?? choice ?? '').trim();
export const idOf = (choice, index) => String(choice?.id ?? choice?.value ?? index);
const bare = (label) => { const text = String(label ?? '').trim(); const parts = segmentsOf(text); return parts.length === 1 && parts[0].math ? parts[0].text.trim() : text; };
const mathOf = (text) => segmentsOf(text).filter((piece) => piece.math).map((piece) => piece.text.trim());
const wordsOf = (text) => segmentsOf(text).filter((piece) => !piece.math).map((piece) => piece.text).join(' ');

/** Every answer box as options with a key, or a typed key. */
export const answersOf = (question) => {
  const fields = Array.isArray(question?.responseFields) ? question.responseFields : Array.isArray(question?.answerFields) ? question.answerFields : [];
  return fields.map((field, index) => {
    const own = field.choices?.length ? field.choices : field.options?.length ? field.options : null;
    const options = own || (String(field.inputProfile || field.type || '').toLowerCase() === 'choice' ? question.choices : null);
    const key = field.expected ?? field.answer;
    return {
      id: String(field.id ?? index), field, key,
      options: options?.length ? options.map((choice, at) => ({ id: typeof choice === 'object' ? idOf(choice, at) : String(choice), label: labelOf(choice) })) : null,
    };
  });
};

/* ------------------------------------------------------------------ reading an option */

/** "5", "x = 5", "$x=5$", "5 cm", "$30^\circ$" -> the number. A second letter or number makes it null. */
export const amountOf = (label) => {
  const text = bare(label).replace(/^\s*[A-Za-z](?:_\{?\w+\}?)?\s*=\s*/, '').replace(/^\\?\$/, '');
  const direct = numberIn(text);
  if (direct !== null) return direct;
  const units = /^(.*?\d[\d.,/]*(?:\\?%|\})?)\s*(?:°|\^\{?\\circ\}?|\\text\{[^}]*\}|(?<=[\s$}])[A-Za-z][A-Za-z .²³/-]*)\.?$/.exec(String(label).replace(/(?<!\\)\$/g, ' ').trim());
  return units && !/^\s*(?:and|or|to|with|x|y|i|π)\b/.test(units[0].slice(units[1].length)) ? numberIn(units[1]) : null;
};
/** The label is one number, not a sum still to be worked out. */
const isPlainNumber = (label) => !/[+*×÷(]|\\(?:cdot|times|div|sqrt)|√|\d\s*[-−]\s*\d|\^(?!\{?\\circ)/.test(bare(label));
const pairOf = (label) => {
  const match = /^\(\s*([^,()]+(?:\([^)]*\))?[^,()]*)\s*,\s*([^,]+)\s*\)$/.exec(bare(label).replace(/\\left|\\right/g, ''));
  if (!match) return null;
  const pair = [numberIn(match[1]), numberIn(match[2])];
  return pair.includes(null) ? null : pair;
};
const equationOf = (text) => {
  const { sides, signs } = splitRelations(text);
  if (signs.length !== 1 || signs[0] !== '=') return null;
  const [left, right] = sides.map(readMath);
  if (!left || !right) return null;
  return { names: [...new Set([...left.names, ...right.names])].sort(), gap: (scope) => left.valueAt(scope) - right.valueAt(scope), size: (scope) => Math.max(1, Math.abs(left.valueAt(scope))) };
};
const solves = (equation, scope) => { const gap = equation.gap(scope); return Number.isFinite(gap) ? Math.abs(gap) <= 1e-7 * equation.size(scope) : false; };
const inequalityOf = (text) => {
  const { sides, signs } = splitRelations(text);
  if (!signs.length || signs.some((sign) => !['<', '>', '<=', '>='].includes(sign))) return null;
  const read = sides.map(readMath);
  if (read.includes(null)) return null;
  const names = [...new Set(read.flatMap((side) => side.names))];
  return { names, numbers: sides.flatMap((side) => [...side.matchAll(/\d+(?:\.\d+)?/g)].map((match) => Number(match[0]))), test: (scope) => signs.every((sign, index) => holds(read[index].valueAt(scope), sign, read[index + 1].valueAt(scope))) };
};
const sameInequality = (left, right) => {
  if (left.names.length !== 1 || left.names.join() !== right.names.join()) return null;
  // The end points themselves are found, so < and <= are told apart.
  const [name] = left.names;
  const points = new Set();
  for (let value = -400; value <= 400; value += 1) points.add(value / 4);
  for (const n of [...right.numbers, ...left.numbers]) for (const sign of [1, -1]) for (const step of [0, 0.01, -0.01]) points.add(sign * n + step);
  for (const a of right.numbers) for (const b of right.numbers) if (b) for (const sign of [1, -1]) points.add((sign * a) / b);
  for (const value of points) if (left.test({ [name]: value }) !== right.test({ [name]: value })) return false;
  return true;
};

/* ------------------------------------------------------------------ the rules */

const PROPERTY = {
  'additive inverse': ([left, right]) => /^\(?-?[\d.a-z/]+\)?\+\(?-?[\d.a-z/]+\)?$/.test(left) && right === '0' && !/(^|\+)\(?0\)?(\+|$)/.test(left),
  'multiplicative inverse': ([left, right]) => right === '1' && /[*/(]|frac/.test(left) && !/\+/.test(left),
  'additive identity': ([left, right]) => /(^|\+)0(\+|$)/.test(left) && left.replace(/(^|\+)0(?=\+|$)/, '').replace(/^\+/, '') === right,
  'multiplicative identity': ([left, right]) => /(^|\*)\(?1\)?(\*|$)/.test(left) && left.replace(/(^|\*)\(?1\)?(?=\*|$)/, '').replace(/^\*/, '') === right,
  'commutative property of addition': ([left, right]) => /\+/.test(left) && left !== right && left.split('+').sort().join() === right.split('+').sort().join() && !/[()]/.test(left.replace(/\(-[\d.a-z]+\)/g, '')),
  'commutative property of multiplication': ([left, right]) => /\*/.test(left) && left !== right && left.split('*').sort().join() === right.split('*').sort().join(),
};
const propertySides = (label) => {
  const { sides, signs } = splitRelations(bare(label));
  if (signs.length !== 1 || signs[0] !== '=') return null;
  return sides.map((side) => side.replace(/\\left|\\right|\s/g, '').replace(/\\(?:cdot|times)|[×·]/g, '*').replace(/−/g, '-').replace(/\)\(/g, ')*('));
};

const FORM = /\b(?:factor(?:ed|s|ing|ization)?|expand(?:ed)?|standard form|slope-intercept|point-slope|vertex form|simplest|simplif\w*|lowest terms|scientific notation|written as|expressed as|in the form|exponential form|radical form|rewrit\w*|first step|next step|set(?:s)? up|shows?|represents?|models?|which expression|which equation)\b/i;
const NEGATED = /\b(?:not|except|incorrect|false|never|cannot|least likely)\b/i;

/** [rightOption...] by one rule, or null. `value` maps an option or a typed key to right / wrong / unread. */
const RULES = [
  ['property named', ({ prompt }) => {
    const text = prompt.replace(/\$/g, '');
    const name = Object.keys(PROPERTY).find((entry) => new RegExp(`\\b${entry}\\b`, 'i').test(text));
    if (!name || !/\bwhich\b/i.test(text) || NEGATED.test(text)) return null;
    return (label) => { const sides = propertySides(label); return sides ? PROPERTY[name](sides) || PROPERTY[name]([...sides].reverse()) : null; };
  }],
  ['true statement', ({ prompt, options }) => {
    const asks = /\bwhich\b[^.?]*\b(?:statement|equation|inequality|comparison|sentence)\b[^.?]*\b(true|correct|false)\b/i.exec(wordsOf(prompt));
    if (!asks || !options) return null;
    const wanted = asks[1].toLowerCase() !== 'false' && !/\bnot\b/i.test(asks[0]);
    return (label) => {
      const { sides, signs } = splitRelations(bare(label));
      if (!signs.length || signs.includes('~')) return null;
      const values = sides.map(numbersIn);
      if (values.some((list) => !list.length)) return null;
      return signs.every((sign, index) => values[index].some((a) => values[index + 1].some((b) => holds(a, sign, b)))) === wanted;
    };
  }],
  ['worked out', ({ prompt, math }) => {
    if (math.length !== 1 || !/^(?:evaluate|compute|calculate|find the value of|what is(?: the value of)?|simplify|find|work out)\s*:?\s*[?.!]*$/i.test(wordsOf(prompt).trim())) return null;
    const values = numbersIn(math[0]);
    if (!values.length) return null;
    return (label) => { const amount = amountOf(label); return amount === null ? null : values.some((value) => near(value, amount) || (/\.\d/.test(label) && Math.abs(value - amount) < 0.5 * 10 ** -(label.match(/\.(\d+)/)[1].length))); };
  }],
  ['function value', ({ prompt, math }) => {
    const words = wordsOf(prompt);
    if (!/\b(?:what is|find|evaluate|value of|compute|calculate)\b/i.test(words) || NEGATED.test(words)) return null;
    const defined = math.map((piece) => /^([A-Za-z])\s*\(\s*([a-z])\s*\)\s*=\s*([^=]+)$/.exec(piece)).filter(Boolean);
    const asked = math.map((piece) => /^([A-Za-z])\s*\(\s*(-?[\d./]+)\s*\)$/.exec(piece)).filter(Boolean);
    if (defined.length !== 1 || asked.length !== 1 || math.length !== 2 || defined[0][1] !== asked[0][1]) return null;
    const rule = readMath(defined[0][3]);
    if (!rule || rule.names.some((name) => name !== defined[0][2])) return null;
    const value = rule.valueAt({ [defined[0][2]]: Number(numberIn(asked[0][2])) });
    if (!Number.isFinite(value)) return null;
    return (label) => { const amount = amountOf(label); return amount === null ? null : near(value, amount) || (/\.\d/.test(label) && Math.abs(value - amount) < 0.5 * 10 ** -(label.match(/\.(\d+)/)[1].length)); };
  }],
  ['solves the equation', ({ prompt, math }) => {
    const words = wordsOf(prompt);
    const equations = math.map(equationOf);
    if (equations.filter(Boolean).length !== 1 || math.length > 2 || NEGATED.test(words)) return null;
    const equation = equations.find(Boolean);
    if (equation.names.length !== 1 || math.some((piece, index) => !equations[index] && piece !== equation.names[0])) return null;
    const [name] = equation.names;
    if (!/^\s*solve\b/i.test(words) && !(/\b(?:what is|find) (?:the )?(?:value|solution)|\bwhat (?:value|number)|\bsolution\b/i.test(words) && words.split(/\s+/).length < 22)) return null;
    if (/\b(?:\d+|expression|sum|product|difference|twice|how (?:many|far)|apart|between|value at|table|greater|smaller|larger|least|positive|negative|extraneous|first|step)\b/i.test(words)) return null;
    // "What is the value at $x = 0$?" sets x; it does not ask for it.
    if (new RegExp(`^\\s*${name}\\s*=\\s*-?[\\d.]+\\s*$`).test(math.find((piece) => piece.includes('=')))) return null;
    return (label, { typed }) => {
      const list = typed && /[,{]/.test(label) ? label.replace(/\\?[{}]|\s/g, '').split(',') : [label];
      const amounts = list.map(amountOf);
      if (amounts.includes(null)) return null;
      return amounts.every((amount) => solves(equation, { [name]: amount }) || (/\.\d/.test(label) && !Number.isInteger(amount) && Math.abs(equation.gap({ [name]: amount })) < 0.02 * equation.size({ [name]: amount })));
    };
  }],
  ['solves the inequality', ({ prompt, math }) => {
    if (math.length !== 1 || !/^\s*(?:solve|which .*solution|what is the solution)/i.test(wordsOf(prompt)) || NEGATED.test(wordsOf(prompt))) return null;
    const asked = inequalityOf(math[0]);
    if (!asked || asked.names.length !== 1 || /[|^]/.test(math[0])) return null;
    return (label) => { const read = inequalityOf(bare(label)); return read ? sameInequality(asked, read) : null; };
  }],
  ['solves the system', ({ prompt, math }) => {
    const words = wordsOf(prompt);
    if (NEGATED.test(words) || !/\b(?:solution|solve|satisf)/i.test(words)) return null;
    const pieces = math.flatMap((piece) => piece.replace(/\\begin\{\w+\}|\\end\{\w+\}|&/g, ' ').split(/\\\\|,\s*(?=[^)]*=)|\\text\{ and \}|\\quad/)).map((piece) => piece.trim()).filter(Boolean);
    const equations = pieces.map(equationOf);
    if (equations.length !== 2 || equations.includes(null) || equations.some((equation) => equation.names.some((name) => !['x', 'y'].includes(name)))) return null;
    if (new Set(equations.flatMap((equation) => equation.names)).size !== 2) return null;
    return (label) => { const pair = pairOf(label); return pair ? equations.every((equation) => solves(equation, { x: pair[0], y: pair[1] })) : null; };
  }],
  ['the largest or the least of the options', ({ prompt, options }) => {
    const asked = /^Which (?:of (?:these|the)(?: \w+){0,4}|expression) (?:is|has) the (least|smallest|lowest|greatest|largest|highest)(?: value)?\s*\?$/i.exec(prompt.trim());
    const amounts = asked && options?.map((option) => amountOf(option.label));
    if (!amounts || amounts.includes(null)) return null;
    const wanted = (/least|smallest|lowest/i.test(asked[1]) ? Math.min : Math.max)(...amounts);
    return (label) => near(amountOf(label), wanted);
  }],
  ['pairs in proportion', ({ prompt, options }) => {
    if (!options || NEGATED.test(prompt) || !/^Which (?:two records share a single constant of proportionality|pair of records could come from a proportional relationship)\s*\?$/i.test(prompt.trim())) return null;
    return (label) => {
      const pairs = String(label).replace(/\\?\$/g, '').split(/\\text\{\s*and\s*\}|\band\b/).map((piece) => pairOf(piece.trim()));
      return pairs.length === 2 && !pairs.includes(null) ? near(pairs[0][1] * pairs[1][0], pairs[1][1] * pairs[0][0]) : null;
    };
  }],
  ['on the graph', ({ prompt, math }) => {
    const words = wordsOf(prompt);
    if (math.length !== 1 || NEGATED.test(words) || !/\bwhich\b.*\b(?:point|ordered pair)\b.*\b(?:on|lies|solution|satisf)/i.test(words)) return null;
    const equation = equationOf(math[0]);
    if (!equation || equation.names.join() !== 'x,y') return null;
    return (label) => { const pair = pairOf(label); return pair ? solves(equation, { x: pair[0], y: pair[1] }) : null; };
  }],
  ['slope through two points', ({ prompt, math }) => {
    const pairs = math.map(pairOf);
    if (math.length !== 2 || pairs.includes(null) || !/\bslope of the line\b/i.test(wordsOf(prompt)) || /perpendicular|parallel|reciprocal/i.test(prompt)) return null;
    if (pairs[0][0] === pairs[1][0]) return null;
    const slope = (pairs[1][1] - pairs[0][1]) / (pairs[1][0] - pairs[0][0]);
    return (label) => { const amount = amountOf(label); return amount === null ? null : near(amount, slope); };
  }],
  ['same expression', ({ prompt, math }) => {
    const words = wordsOf(prompt).trim();
    if (NEGATED.test(words) || math.some((piece) => splitRelations(piece).signs.length) || /undefined|excluded|degree|coefficient|constant|zeros?|roots?\b|how many|remainder/i.test(words)) return null;
    let target = null;
    const [a, b] = math.map((piece) => `(${piece})`);
    if (math.length === 1 && (/\bequivalent to\s*[?.]?\s*$|\b(?:is|are) equal to\s*[?.]?\s*$/i.test(words) || /^(?:which expression is equivalent to|simplify|factor|expand|multiply|rewrite|distribute|divide|factor completely|simplify completely)\b[^.?]{0,24}[:.?]?\s*$/i.test(words))) [target] = math;
    else if (math.length === 2 && words.length < 48) {
      if (/^divide\s+by\s*[.?]?$/i.test(words)) target = `${a}/${b}`;
      else if (/^(?:multiply|find the product of|what is the product of)\s+(?:by|and)\s*[.?]?$/i.test(words)) target = `${a}*${b}`;
      else if (/^subtract\s+from\s*[.?]?$/i.test(words)) target = `${b}-${a}`;
      else if (/^(?:add|find the sum of|what is the sum of)\s+(?:and|to)\s*[.?]?$/i.test(words)) target = `${a}+${b}`;
    }
    if (!target || !readMath(target)) return null;
    return (label) => { const same = compareExpressions(target, bare(label)); return same === 'unknown' ? null : same === 'same'; };
  }],
];

/** A worked answer as a test of an option or a typed key: right, wrong, or null when it cannot be read as one. */
const fits = ({ number, percent, point, line, expression }) => (label) => {
  const text = bare(label);
  if (point) { const pair = pairOf(label); return pair ? near(pair[0], point[0]) && near(pair[1], point[1]) : null; }
  if (line || expression) {
    const { sides, signs } = splitRelations(text);
    if (line) {
      const relation = signs.length === 1 ? equationOf(text) : null;
      if (!relation || relation.names.some((name) => !['x', 'y'].includes(name))) return null;
      return [-3.1, 0.4, 2.7].every((x) => solves(relation, { x, y: line[0] * x + line[1] })) && !solves(relation, { x: 1.3, y: line[0] * 1.3 + line[1] + 5 });
    }
    const same = compareExpressions(expression, signs.length ? sides.at(-1) : text);
    return same === 'unknown' ? null : same === 'same';
  }
  const amount = amountOf(label);
  if (amount === null) return null;
  const close = (wanted) => near(wanted, amount) || (/\.\d/.test(text) && !/%/.test(text) && Math.abs(wanted - amount) <= 0.5 * 10 ** -(text.match(/\.(\d+)/)[1].length) + 1e-9);
  return close(number) || (percent === true && close(number / 100) && /%/.test(text));
};

/** Judge every answer box of a filled question. */
export const judge = (question) => {
  const prompt = String(question?.prompt ?? '');
  const math = mathOf(prompt);
  const answers = answersOf(question);
  const out = [];
  const letter = missingLetter(question);
  if (letter) return [{ rule: 'the letter asked for', field: answers[0]?.id ?? null, faults: [{ kind: 'asks for something it never shows', detail: `it asks for ${letter}, which is nowhere in the question` }] }];
  if (answers.length !== 1) return out;
  const [answer] = answers;
  if (answer.key === undefined || answer.key === null) return out;
  const worked = answers.length === 1 ? workedAnswer(prompt) : null;
  const rules = worked ? [[worked.rule, () => fits(worked.answer)], ...RULES] : RULES;
  for (const [rule, build] of rules) {
    const isRight = build({ prompt, math, options: answer.options });
    if (!isRight) continue;
    if (!answer.options) {
      const verdict = isRight(String(answer.key), { typed: true });
      if (verdict === null) continue;
      return [{ rule, field: answer.id, faults: verdict ? [] : [{ kind: 'wrong key', detail: `the stored key does not fit the question (${rule})` }] }];
    }
    const verdicts = answer.options.map((option) => ({ ...option, right: isRight(option.label, { typed: false }) }));
    const key = verdicts.find((option) => option.id === String(answer.key));
    if (!key || key.right === null) continue;
    const others = verdicts.filter((option) => option !== key && option.right === true);
    const faults = [];
    if (!key.right) faults.push({ kind: 'wrong key', detail: `the marked option does not fit the question (${rule})${others.length ? '; another option does' : '; no option read does'}` });
    // A question about a FORM offers the same value in other forms on purpose.
    else if (others.length && !(rule === 'same expression' && FORM.test(wordsOf(prompt)))) faults.push({ kind: 'two right options', detail: `${others.length + 1} options fit the question (${rule})` });
    return [{ rule, field: answer.id, faults }];
  }
  return out;
};

/* ------------------------------------------------------------------ options against each other */

// "is also 90" and "is 90" say one thing.
const squash = (label) => label.replace(/\balso\b/gi, '').replace(/\\left|\\right|\\[,;! ]|\s|(?<!\\)\$/g, '').replace(/[−–]/g, '-').toLowerCase();
const valueCache = new Map();
const amountCached = (label) => { if (!valueCache.has(label)) { if (valueCache.size > 50000) valueCache.clear(); valueCache.set(label, amountOf(label)); } return valueCache.get(label); };

/** Two options with one label, or an option worth exactly what the marked one is. */
export const twinFaults = (question) => answersOf(question).flatMap((answer) => {
  if (!answer.options) return [];
  const faults = [];
  const seen = new Map();
  for (const option of answer.options) {
    const text = squash(option.label);
    if (seen.has(text)) faults.push({ kind: 'two options alike', field: answer.id, detail: [option.id, seen.get(text)].includes(String(answer.key)) ? 'the marked option is offered twice' : 'two wrong options have the same words' });
    else seen.set(text, option.id);
  }
  const key = answer.options.find((option) => option.id === String(answer.key));
  if (!key) return [...faults, { kind: 'key names no option', field: answer.id, detail: '' }];
  if (faults.length) return faults;
  const value = amountCached(key.label);
  if (value === null || /[<>≤≥]|\\[lg]e/.test(key.label)) return faults;
  // "2 × 3" is a size there, not a product.
  if (/\bdimensions?\b|\bsize\b/i.test(`${question.prompt ?? ''} ${answer.field.label ?? ''}`)) return faults;
  // What is left once the number is taken away: "cm", "square cm", "".
  const unit = (label) => label.replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\[A-Za-z]+|[^A-Za-z%°]/g, '').replace(/^x(?==|$)/, '');
  const twin = answer.options.filter((option) => option !== key && amountCached(option.label) !== null && near(amountCached(option.label), value) && unit(option.label) === unit(key.label));
  if (twin.length) faults.push({ kind: FORM.test(wordsOf(String(question.prompt ?? ''))) ? 'same value, other form' : 'two right options', field: answer.id, detail: 'another option has the value of the marked one' });
  return faults;
});

/** Where the solution ends: the last line must reach the marked answer. */
export const solutionFaults = (question) => {
  const answers = answersOf(question);
  const review = question?.solutionReview;
  if (answers.length !== 1 || !review || typeof review !== 'object') return { reads: false, faults: [] };
  const [answer] = answers;
  const label = answer.options ? answer.options.find((option) => option.id === String(answer.key))?.label : String(answer.key ?? '');
  const value = label ? amountOf(label) : null;
  if (value === null || !isPlainNumber(label)) return { reads: false, faults: [] };
  const summary = String(review.answerSummary ?? '') || String((review.reasoning || []).at(-1) ?? '');
  // A last line that points at a part of the working ("Check the coefficient of π") names no answer.
  if (/\bcoefficient\b/i.test(summary) && !/\d/.test(summary)) return { reads: false, faults: [] };
  const numbers = segmentsOf(summary).flatMap((piece) => (piece.math ? splitRelations(piece.text).sides.flatMap((side) => numbersIn(side.replace(/\\text\{[^}]*\}|\\%|%|\^\\circ/g, ' '))) : []));
  numbers.push(...[...summary.replace(/[−–]/g, '-').replace(/\\?\$|\{,\}/g, '').matchAll(/(?<![\w.])-?\d[\d,]*(?:\.\d+)?(?:\/\d+)?(?:π|\\pi)?/g)].map((match) => numberIn(match[0])));
  const read = numbers.filter((entry) => entry !== null && Number.isFinite(entry));
  // Letters in the last line ("$5+8h$") make it an expression, not a number to compare.
  if (segmentsOf(summary).some((piece) => piece.math && !readMath(piece.text)?.names.every((name) => name === '') && /[a-z]/i.test(piece.text.replace(/\\[a-z]+(?:\{[^}]*\})?/gi, '')) && !/=/.test(piece.text))) return { reads: false, faults: [] };
  if (!read.length) return { reads: false, faults: [] };
  const reached = read.some((entry) => near(entry, value) || near(Math.abs(entry), Math.abs(value)) || near(entry, value * 100) || near(entry * 100, value) || Math.abs(entry - value) < 0.006 * Math.max(1, Math.abs(value) * 0.1));
  const inPi = /in terms of (?:\$?\\pi|π)/i.test(String(question.prompt ?? '')) && read.some((entry) => near(entry / Math.PI, value));
  if (reached || inPi) return { reads: true, faults: [] };
  const other = answer.options?.some((option) => option.id !== String(answer.key) && amountOf(option.label) !== null && read.some((entry) => near(entry, amountOf(option.label))));
  return { reads: true, faults: [{ kind: 'solution reaches another answer', detail: other ? 'its last line gives a wrong option' : 'its last line does not give the marked answer' }] };
};

/* ------------------------------------------------------------------ a key that is written wrong */

const writingFault = (key) => {
  if (/(?<![A-Za-z])\\?(?:sqrt|cbrt)(?!\s*[({[])/i.test(key)) return 'a root sign with no bracket after it';
  if (/[-+]\s*[-+]/.test(key)) return 'two signs in a row';
  if (/NaN|Infinity|\{\{\s*[A-Za-z_]\w*\s*(?:\|\s*\w+\s*)?\}\}|\[object/.test(key)) return 'a blank left in it';
  return null;
};
export const keyWritingFaults = (question) => [
  ...answersOf(question).filter((answer) => !answer.options).map((answer) => [answer.id, answer.key]),
  // The equation the inverse sketch asks for is a key too, kept with the tool's settings.
  ['inverse equation', question?.inverseReflection?.expectedEquation],
].flatMap(([field, key]) => {
  const detail = typeof key === 'string' ? writingFault(key.trim()) : null;
  return detail ? [{ kind: 'broken key', field, detail }] : [];
});

/** An inverse sketch's stored equation, put back into the function: f(f⁻¹(x)) must be x. */
export const inverseFaults = (question, valueOf) => {
  const written = question?.inverseReflection?.expectedEquation;
  const spec = question?.functionSpec;
  if (typeof written !== 'string' || !spec) return { reads: false, faults: [] };
  const inverse = readMath(splitRelations(written).sides.at(-1));
  if (!inverse || inverse.names.some((name) => name !== 'x')) return { reads: false, faults: [] };
  let compared = 0;
  // A square root gives only the numbers on one side of its end point.
  const reached = /root/i.test(String(spec.type)) ? (x) => (Number(spec.a ?? 1) >= 0 ? x >= Number(spec.k ?? 0) : x <= Number(spec.k ?? 0)) : () => true;
  for (let x = -6.3; x < 14; x += 0.7) {
    if (!reached(x)) continue;
    const back = inverse.valueAt({ x });
    if (!Number.isFinite(back)) continue;
    const there = valueOf(spec, back);
    if (!Number.isFinite(there)) continue;
    compared += 1;
    if (Math.abs(there - x) > 1e-6 * Math.max(1, Math.abs(x))) return { reads: true, faults: [{ kind: 'wrong key', detail: 'the stored inverse does not undo the function' }] };
  }
  return { reads: compared > 2, faults: [] };
};

/* ------------------------------------------------------------------ hints that point the wrong way */

const constantSign = (prompt) => {
  // The sign of the number beside the unknown's term: 7x - 4 = 45, y = 3x + b.
  for (const piece of mathOf(prompt).concat(wordsOf(prompt).match(/[^.?]*=[^.?]*/g) || [])) {
    if (!piece.includes('=')) continue;
    // Outside in: 4(x + 3) - 5 has a subtraction to undo first, whatever is in the brackets.
    const match = /\d*\.?\d*[a-z]\s*([-+−])\s*\d/.exec(piece.replace(/\\left|\\right/g, '').replace(/\([^()]*[a-z][^()]*\)/g, 'x'));
    if (match) return match[1] === '+' ? '+' : '-';
  }
  return null;
};
export const hintFaults = (question) => {
  const hints = [question?.supportHints, question?.hints, question?.attemptFeedback].flat(2).filter((hint) => typeof hint === 'string');
  const prompt = String(question?.prompt ?? '');
  const faults = [];
  for (const hint of hints) {
    const undo = /\bundo the (addition|subtraction)\b(?!\s*(?:or|and|\/))/i.exec(hint);
    if (undo) {
      const sign = constantSign(prompt);
      if (sign && (undo[1].toLowerCase() === 'addition') !== (sign === '+')) faults.push({ kind: 'hint points the wrong way', detail: `it says to undo ${undo[1].toLowerCase()}; the question has the other` });
    }
    if (/\bcompare the hundredths\b/i.test(hint)) {
      const numbers = [...prompt.matchAll(/\d+(?:\.\d+)?/g)].map((match) => Number(match[0])).concat(/\\pi|π/.test(prompt) ? [3.14] : []);
      const [a, b] = numbers;
      if (b !== undefined && Math.floor(a * 10 + 1e-9) !== Math.floor(b * 10 + 1e-9)) faults.push({ kind: 'hint points the wrong way', detail: 'the numbers differ before the hundredths place' });
    }
    // "Count down past the ground floor" tells the student where to go; "can carry
    // you past zero" only warns that it may.
    if (/\b(?:count|go|move|keep)\b[^.]*\bpast (?:the )?(?:ground floor|zero)\b/i.test(hint) && !/\b(?:can|may|might|when|if)\b/i.test(hint)) {
      const [answer] = answersOf(question);
      const label = answer?.options ? answer.options.find((option) => option.id === String(answer.key))?.label : answer?.key;
      const value = label === undefined ? null : amountOf(String(label));
      if (value !== null && value > 0) faults.push({ kind: 'hint points the wrong way', detail: 'the answer never goes below zero' });
    }
    const property = /\b(additive|multiplicative)\b|\bback to (0|1)\b/i.exec(hint);
    if (property && /\binverse\b/i.test(`${hint} ${prompt}`) && /\bwhich\b/i.test(prompt)) {
      const [answer] = answersOf(question);
      const label = answer?.options?.find((option) => option.id === String(answer.key))?.label;
      const sides = label ? propertySides(label) : null;
      const says = property[1] ? property[1].toLowerCase() : property[2] === '0' ? 'additive' : 'multiplicative';
      const other = says === 'additive' ? 'multiplicative' : 'additive';
      if (sides && PROPERTY[`${other} inverse`](sides) && !PROPERTY[`${says} inverse`](sides)) faults.push({ kind: 'hint points the wrong way', detail: `it describes the ${says} inverse; the marked option is the ${other} one` });
    }
  }
  return faults;
};
