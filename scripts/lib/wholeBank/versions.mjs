/*
 * EVERY VERSION A GENERATED QUESTION CAN TAKE.
 *
 * A Path family draws its numbers from closed ranges and keeps the draws its
 * constraints allow (functions/shared/pathQuestionGeneration.mjs). A random
 * sample misses the version one draw in a thousand shows, so this walks the
 * ranges themselves:
 *
 *   - at most `cap` combinations: every one of them;
 *   - more: `cap` of them, half stepped evenly through the whole space (a
 *     stride with no common factor with its size, so each number meets every
 *     value of its own range), half drawn like the generator draws.
 *
 * The rules are compiled to functions for speed. They are the generator's own
 * grammar, and wholeBankChecker.test.mjs holds them equal to its evaluator.
 * Pure and deterministic.
 */
import { createSeededRandom, orderDerivedExpressions } from '../../../functions/shared/pathQuestionGeneration.mjs';

const gcd = (a, b) => { let left = Math.abs(Math.round(a)); let right = Math.abs(Math.round(b)); while (right) [left, right] = [right, left % right]; return left; };

const TOKEN = /\s*(\d*\.?\d+|[A-Za-z_]\w*|<=|>=|==|!=|&&|\|\||[-+*/%^(),<>])/y;
const CALLS = {
  abs: Math.abs, min: Math.min, max: Math.max, round: Math.round, floor: Math.floor, ceil: Math.ceil, sign: Math.sign, sqrt: Math.sqrt, pow: (base, exponent) => base ** exponent, gcd,
};
// A division by zero anywhere refuses the whole draw, as the generator does.
let zero = false;
const JOIN = {
  '+': (l, r) => (s) => l(s) + r(s),
  '-': (l, r) => (s) => l(s) - r(s),
  '*': (l, r) => (s) => l(s) * r(s),
  '^': (l, r) => (s) => l(s) ** r(s),
  '/': (l, r) => (s) => { const a = l(s); const b = r(s); if (b === 0) { zero = true; return 0; } return a / b; },
  '%': (l, r) => (s) => { const a = l(s); const b = r(s); if (b === 0) { zero = true; return 0; } return a % b; },
  '<=': (l, r) => (s) => (l(s) <= r(s) ? 1 : 0),
  '>=': (l, r) => (s) => (l(s) >= r(s) ? 1 : 0),
  '==': (l, r) => (s) => (l(s) === r(s) ? 1 : 0),
  '!=': (l, r) => (s) => (l(s) !== r(s) ? 1 : 0),
  '<': (l, r) => (s) => (l(s) < r(s) ? 1 : 0),
  '>': (l, r) => (s) => (l(s) > r(s) ? 1 : 0),
  // Both sides are always worked out.
  '&&': (l, r) => (s) => { const a = l(s); const b = r(s); return a && b ? 1 : 0; },
  '||': (l, r) => (s) => { const a = l(s); const b = r(s); return a || b ? 1 : 0; },
};

/** One authored rule as a function of the slots array, or null where the generator refuses it. */
export const compileRule = (text, slotOf) => {
  const source = String(text ?? '').trimEnd();
  const tokens = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < source.length) {
    const match = TOKEN.exec(source);
    if (!match) return null;
    tokens.push(match[1]);
  }
  let at = 0;
  let bad = tokens.length === 0;
  let or;
  const eat = (token) => { if (tokens[at] === token) { at += 1; return true; } return false; };
  const refuse = () => { bad = true; return () => 0; };
  const primary = () => {
    const token = tokens[at];
    if (token === undefined) return refuse();
    at += 1;
    if (/^[\d.]/.test(token)) { const value = Number(token); return () => value; }
    if (token === '-') { const inner = primary(); return (s) => -inner(s); }
    if (token === '+') return primary();
    if (token === '(') { const inner = or(); return eat(')') ? inner : refuse(); }
    if (!/^[A-Za-z_]/.test(token)) return refuse();
    if (eat('(')) {
      const args = [];
      if (tokens[at] !== ')') do { args.push(or()); } while (eat(','));
      const call = Object.hasOwn(CALLS, token) ? CALLS[token] : null;
      if (!eat(')') || !call) return refuse();
      const [first, second] = args;
      if (args.length === 1) return (s) => call(first(s));
      if (args.length === 2) return (s) => call(first(s), second(s));
      return (s) => call(...args.map((arg) => arg(s)));
    }
    const slot = slotOf(token);
    return slot === undefined ? refuse() : (s) => s[slot];
  };
  const power = () => { const base = primary(); return eat('^') ? JOIN['^'](base, power()) : base; };
  const chain = (next, signs) => () => {
    let left = next();
    for (;;) {
      const sign = signs.find((entry) => tokens[at] === entry);
      if (!sign) return left;
      at += 1;
      left = JOIN[sign](left, next());
    }
  };
  const sum = chain(chain(power, ['*', '/', '%']), ['+', '-']);
  const comparison = () => {
    const left = sum();
    const sign = ['<=', '>=', '==', '!=', '<', '>'].find((entry) => tokens[at] === entry);
    if (!sign) return left;
    at += 1;
    return JOIN[sign](left, sum());
  };
  or = chain(chain(comparison, ['&&']), ['||']);
  const rule = or();
  if (bad || at !== tokens.length) return null;
  return (row) => { zero = false; const value = rule(row); return zero || !Number.isFinite(value) ? null : value; };
};

const valuesOf = (spec) => {
  const type = String(spec?.type || 'int');
  if (type === 'choice') return Array.isArray(spec.values) && spec.values.length ? spec.values : null;
  const minimum = Number(spec?.min);
  const maximum = Number(spec?.max);
  if (!Number.isFinite(minimum) || !Number.isFinite(maximum) || minimum > maximum) return null;
  const places = Number.isFinite(Number(spec?.places)) ? Number(spec.places) : 2;
  const step = type === 'decimal' ? 10 ** -places : Number(spec?.step) > 0 ? Number(spec.step) : 1;
  const count = Math.floor((maximum - minimum) / step + 1e-9) + 1;
  if (count > 2e6) return null;
  const values = [];
  for (let index = 0; index < count; index += 1) {
    const value = type === 'decimal' ? Number((minimum + step * index).toFixed(places)) : minimum + step * index;
    if (!(Array.isArray(spec.exclude) && spec.exclude.some((entry) => Number(entry) === value))) values.push(value);
  }
  return values.length ? values : null;
};

/**
 * The versions of one variant row.
 * -> { size, every, scopes, tried, reason }: `scopes` are the filled numbers by
 * name, `every` is true when they are all there are.
 */
export const versionsOf = (template, { cap = 10000, keep = Infinity, visit = null } = {}) => {
  const generator = template?.generator;
  const parameters = generator?.parameters || {};
  const names = Object.keys(parameters);
  if (!names.length) return { size: 1, every: true, scopes: [{}], tried: 1, reason: null };
  const plan = orderDerivedExpressions(names, generator.derived || {});
  if (plan.reason) return { size: 0, every: true, scopes: [], tried: 0, reason: plan.reason };
  const lists = names.map((name) => valuesOf(parameters[name]));
  if (lists.some((list) => !list)) return { size: 0, every: true, scopes: [], tried: 0, reason: 'unreadable_parameter' };
  const slots = [...names, ...plan.entries.map(([name]) => name)];
  const slotOf = (name) => { const slot = slots.indexOf(name); return slot < 0 ? undefined : slot; };
  // A word drawn from a list has no number: the generator refuses a rule that reads one.
  const derived = plan.entries.map(([, expression]) => compileRule(expression, slotOf));
  const rules = (Array.isArray(generator.constraints) ? generator.constraints : []).map((expression) => compileRule(expression, slotOf));
  if ([...derived, ...rules].some((rule) => !rule)) return { size: 0, every: true, scopes: [], tried: 0, reason: 'unreadable_rule' };
  const size = lists.reduce((total, list) => total * list.length, 1);
  const every = size <= cap;
  const scopes = [];
  let seen = 0;
  const row = new Array(slots.length);
  const accept = () => {
    for (let index = 0; index < derived.length; index += 1) {
      const value = derived[index](row);
      if (value === null) return;
      row[names.length + index] = value;
    }
    for (const rule of rules) if (rule(row) !== 1) return;
    if (visit) { seen += 1; visit(row); return; }
    scopes.push(Object.fromEntries(slots.map((name, index) => [name, row[index]])));
  };
  const at = (position) => {
    let rest = position;
    for (let index = 0; index < lists.length; index += 1) { row[index] = lists[index][rest % lists[index].length]; rest = Math.floor(rest / lists[index].length); }
  };
  let tried = 0;
  if (every) for (; tried < size && scopes.length < keep; tried += 1) { at(tried); accept(); }
  else {
    // Past 2^52 combinations a position is no longer an exact number: all are drawn.
    const steps = size < 2 ** 52;
    let stride = Math.max(1, Math.floor((size / cap) * 0.618034));
    if (stride % 2 === 0) stride += 1; // not `| 1`, which cuts a large number to 32 bits
    while (steps && gcd(stride, size) !== 1) stride += 2;
    const budget = cap * 8; // draws the rules refuse do not count against the cap
    for (let position = 0; steps && tried < budget && scopes.length + seen < cap / 2; tried += 1) { at(position); accept(); position = (position + stride) % size; }
    const random = createSeededRandom(`whole-bank|${template.id}`);
    for (let draw = 0; draw < budget && scopes.length + seen < cap; draw += 1, tried += 1) {
      for (let index = 0; index < lists.length; index += 1) row[index] = lists[index][Math.floor(random() * lists[index].length)];
      accept();
    }
  }
  return { size, every, scopes, tried, reason: scopes.length || seen ? null : 'constraints_unsatisfiable' };
};

/** The slot each name has in the row `visit` is given: the parameters, then the worked-out values in order. */
export const slotsOf = (template) => {
  const names = Object.keys(template?.generator?.parameters || {});
  return [...names, ...orderDerivedExpressions(names, template?.generator?.derived || {}).entries.map(([name]) => name)];
};
