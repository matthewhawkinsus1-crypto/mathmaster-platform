// What a careful student might type for one key, by kind of answer.
//
//   formsFor({ key, kind, label, prompt, units, single }, numberOf)
//     -> { kinds: [...], forms: [{ kind, form, typed, says }] }
//
// `says` is what the mathematics says of the form, not what the marking does:
//   right      the same answer, finished
//   round      a rounded value of an answer that does not end
//   loose      the same answer in a notation the question may not want
const text = (value) => String(value ?? '').trim();
// A bare $ opens a formula in a prompt; only \$ is the sign.
const MONEY = /\\\$|\bdollars?\b|\bcosts?\b|\bprice\b|\bprofit\b|\brevenue\b|\bearn(?:s|ed|ings)?\b|\bfees?\b|\bsalary\b|\bbalance\b|\btip\b|\bdiscount\b|\bspen[dt]\b|\bpay(?:s|ment)?\b/i;
const PERCENT = /%|\bpercent(?:age)?\b/i;
const withCommas = (digits) => digits.replace(/^(-?)(\d+)/, (_, sign, whole) => sign + whole.replace(/\B(?=(\d{3})+$)/g, ','));
const trimmed = (value, places) => String(Number(value.toFixed(places)));
const fractionOf = (value, limit = 100) => {
  for (let below = 1; below <= limit; below += 1) {
    const above = Math.round(value * below);
    if (Math.abs(above / below - value) < 1e-9) return [above, below];
  }
  return null;
};
const terminates = (below) => { let d = below; for (const p of [2, 5]) while (d % p === 0) d /= p; return d === 1; };
// The last sentence that asks for something: what one lone box answers.
const asked = (prompt) => prompt.split(/(?<=[.?!])\s+/).filter((part) => /\?|^(?:find|what|how|write|calculate|determine|give|enter|solve|round)\b/i.test(part.trim())).pop() || '';

const SIGN = { '<': '<', '>': '>', '<=': '<=', '>=': '>=', '≤': '<=', '≥': '>=' };
const TURN = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
const SHOWN = { '<=': '≤', '>=': '≥' };

export const formsFor = ({ key, kind, label = '', prompt = '', units = [], single = false, first = true }, numberOf) => {
  const kinds = [];
  const forms = [];
  const seen = new Set();
  const add = (name, form, typed, says = 'right') => {
    const id = `${name}|${typed}`;
    if (typed === key || seen.has(id)) return;
    seen.add(id);
    forms.push({ kind: name, form, typed, says });
  };
  const start = (name) => { kinds.push(name); };
  forms.push({ kind: 'as keyed', form: 'the key as stored', typed: key, says: 'right' });

  const words = `${label} ${units.join(' ')}`;
  const last = single ? asked(prompt) : '';
  const counts = /\bhow many\b(?!\s+dollars)|\bafter how\b|\bpercent/i.test(`${label} ${last}`);
  const plainNumber = /^[-−]?\$?\d[\d,]*(?:\.\d+)?%?$|^[-−]?\.\d+$|^[-−]?\d+\s*\/\s*\d+$/.test(key);
  const value = plainNumber ? numberOf(key.replace(/[$,%]/g, '').replace('−', '-')) : null;
  const decimal = value !== null && !/\//.test(key);

  if (value !== null && decimal && (MONEY.test(words) || units.includes('dollars') || (last && MONEY.test(last))) && !counts && !PERCENT.test(words) && !(units.length && !units.includes('dollars'))) {
    start('money');
    const n = Math.abs(value);
    const minus = value < 0 ? '-' : '';
    const cents = n.toFixed(2);
    const short = trimmed(n, 6);
    add('money', 'dollar sign', `${minus}$${short}`);
    add('money', 'dollar sign and cents', `${minus}$${cents}`);
    add('money', 'cents, no sign', `${minus}${cents}`);
    add('money', '"dollars" after', `${minus}${short} dollars`);
    add('money', 'dollar sign at the end', `${minus}${short}$`, 'loose');
    if (n >= 1000) {
      add('money', 'comma', `${minus}${withCommas(short)}`);
      add('money', 'dollar sign and comma', `${minus}$${withCommas(short)}`);
    }
  }
  if (value !== null && units.some((unit) => unit !== 'dollars' && unit !== 'percent')) {
    start('number with a unit');
    const unit = units.find((name) => name !== 'dollars' && name !== 'percent');
    add('number with a unit', 'its unit after', `${key} ${unit}`);
    add('number with a unit', 'its unit after, no space', `${key}${unit}`);
  }
  if (value !== null && !units.length && Math.abs(value) >= 1000 && Number.isInteger(value)) {
    start('large number');
    add('large number', 'comma', withCommas(key.replace(/,/g, '')));
    const exponent = Math.floor(Math.log10(Math.abs(value)));
    add('large number', 'scientific notation', `${trimmed(value / 10 ** exponent, 10)}*10^${exponent}`, 'loose');
  }
  if (value !== null && decimal && !units.some((unit) => unit !== 'percent') && !/how many/i.test(words) && (PERCENT.test(words) || (last && /\b(?:what|which|as a|the) percent(?:age)?\b/i.test(last)))) {
    start('percent');
    const n = key.replace('%', '');
    add('percent', 'percent sign', `${n}%`);
    add('percent', 'space, percent sign', `${n} %`);
    add('percent', '"percent" after', `${n} percent`);
    add('percent', 'as a decimal (12% typed 0.12)', trimmed(value / 100, 8), 'loose');
  }
  if (value !== null && !Number.isInteger(value)) {
    const fraction = fractionOf(value);
    if (fraction) {
      const [above, below] = [Math.abs(fraction[0]), fraction[1]];
      const minus = value < 0 ? '-' : '';
      if (above > below) {
        start('mixed number');
        const whole = Math.floor(above / below);
        add('mixed number', 'mixed number, typed with a space', `${minus}${whole} ${above % below}/${below}`);
        add('mixed number', 'improper fraction', `${minus}${above}/${below}`);
        if (terminates(below)) add('mixed number', 'decimal', trimmed(value, 8));
      }
      if (!terminates(below)) {
        start('repeating decimal');
        const n = Math.abs(value);
        const cut = (places) => String(Math.floor(n * 10 ** places) / 10 ** places);
        add('repeating decimal', 'fraction', `${minus}${above}/${below}`);
        add('repeating decimal', 'two places', `${minus}${n.toFixed(2)}`, 'round');
        add('repeating decimal', 'three places', `${minus}${n.toFixed(3)}`, 'round');
        add('repeating decimal', 'four places', `${minus}${n.toFixed(4)}`, 'round');
        const digits = (n - Math.floor(n)).toFixed(12).slice(2);
        if (/^(\d)\1{9}/.test(digits)) {
          add('repeating decimal', 'dots after', `${minus}${cut(3)}...`);
          add('repeating decimal', '"repeating" after', `${minus}${cut(1)} repeating`);
        }
      }
    }
  }
  const power = /^(-?\d+(?:\.\d+)?)\s*(?:\*|·|×|x|\\times|\\cdot)\s*10\^[({]?(-?\d+)[)}]?$/.exec(key);
  if (power || /scientific notation/i.test(words) || (value !== null && last && /scientific notation/i.test(last))) {
    let front = power?.[1];
    let exponent = power ? Number(power[2]) : null;
    if (!power && value) { exponent = Math.floor(Math.log10(Math.abs(value))); front = trimmed(value / 10 ** exponent, 8); }
    if (front) {
      start('scientific notation');
      const e = exponent < 0 ? `(${exponent})` : exponent;
      add('scientific notation', 'star', `${front}*10^${e}`);
      add('scientific notation', 'letter x', `${front}x10^${e}`);
      add('scientific notation', 'letter x with spaces', `${front} x 10^${e}`);
      add('scientific notation', 'E notation', `${front}e${exponent}`, 'loose');
      const whole = Number(`${front}e${exponent}`);
      add('scientific notation', 'ordinary number', whole.toFixed(Math.max(0, -exponent + (front.split('.')[1] || '').length)), 'loose');
    }
  }
  const one = /^([a-zA-Z])\s*(<=|>=|<|>|≤|≥)\s*(-?[\d./]+)$/.exec(key.replace(/−/g, '-'));
  if (one) {
    start('inequality');
    const [, letter, raw, bound] = one;
    const sign = SIGN[raw];
    add('inequality', 'turned round', `${bound}${TURN[sign]}${letter}`);
    add('inequality', 'spaces', `${letter} ${sign} ${bound}`);
    if (SHOWN[sign]) {
      add('inequality', 'one-character sign', `${letter}${SHOWN[sign]}${bound}`);
      add('inequality', 'sign typed "=<" or "=>"', `${letter}${sign === '<=' ? '=<' : '=>'}${bound}`, 'loose');
    }
    const low = sign.startsWith('>');
    const bracket = sign.endsWith('=');
    add('inequality', 'interval', low ? `${bracket ? '[' : '('}${bound},infinity)` : `(-infinity,${bound}${bracket ? ']' : ')'}`, 'loose');
  }
  const two = /^(-?[\d./]+)\s*(<=|<|≤)\s*([a-zA-Z])\s*(<=|<|≤)\s*(-?[\d./]+)$/.exec(key.replace(/−/g, '-'));
  if (two) {
    start('compound inequality');
    const [, a, s1, letter, s2, b] = two;
    const [p, q] = [SIGN[s1], SIGN[s2]];
    add('compound inequality', 'turned round', `${b}${TURN[q]}${letter}${TURN[p]}${a}`);
    add('compound inequality', 'two parts with "and"', `${letter}${TURN[p]}${a} and ${letter}${q}${b}`);
    add('compound inequality', 'interval', `${p === '<=' ? '[' : '('}${a},${b}${q === '<=' ? ']' : ')'}`, 'loose');
  }
  const interval = /^([[(])\s*(-?[\d./]+|-?(?:∞|\\infty|inf(?:inity)?|oo))\s*,\s*(-?[\d./]+|\+?(?:∞|\\infty|inf(?:inity)?|oo))\s*([\])])$/i.exec(key.replace(/−/g, '-'));
  if (interval && kind !== 'orderedPair') {
    start('interval');
    const [, open, a, b, close] = interval;
    const word = (end, name) => end.replace(/∞|\\infty|inf(?:inity)?|oo/i, name);
    const endless = [a, b].some((end) => /∞|inf|oo/i.test(end));
    if (endless) for (const name of ['infinity', 'inf', '∞', 'oo']) add('interval', `"${name}"`, `${open}${word(a, name)},${word(b, name)}${close}`, name === 'oo' ? 'loose' : 'right');
    add('interval', 'space after the comma', `${open}${word(a, 'infinity')}, ${word(b, 'infinity')}${close}`);
    const low = /∞|inf|oo/i.test(a) ? '' : `${a}${open === '[' ? '<=' : '<'}`;
    const high = /∞|inf|oo/i.test(b) ? '' : `${close === ']' ? '<=' : '<'}${b}`;
    if (low || high) add('interval', 'inequality', low && !high ? `x${open === '[' ? '>=' : '>'}${a}` : `${low}x${high}`, 'loose');
  }
  const pair = /^\(\s*([^,()]+?)\s*,\s*([^,()]+?)\s*\)$/.exec(key);
  if (pair && (kind === 'orderedPair' || !interval) && !/∞|inf/i.test(key)) {
    start('coordinates');
    const [, a, b] = pair;
    add('coordinates', 'no space', `(${a},${b})`);
    add('coordinates', 'space after the comma', `(${a}, ${b})`);
    add('coordinates', 'spaces inside', `( ${a} , ${b} )`);
    add('coordinates', 'no brackets', `${a},${b}`, 'loose');
    add('coordinates', 'no brackets, space', `${a}, ${b}`, 'loose');
    add('coordinates', '"x = , y ="', `x=${a}, y=${b}`, 'loose');
  }
  const set = /^\\?\{\s*(.+?)\s*\\?\}$/.exec(key);
  if (set && !/[|:]/.test(set[1])) {
    const parts = set[1].split(',').map(text).filter(Boolean);
    if (parts.length > 1) {
      start('several values');
      add('several values', 'no braces', parts.join(','));
      add('several values', 'no braces, spaces', parts.join(', '));
      add('several values', '"and"', parts.join(' and '));
      add('several values', '"or"', parts.join(' or '));
      add('several values', '"x = or x ="', parts.map((part) => `x=${part}`).join(' or '));
      add('several values', 'other order', `{${[...parts].reverse().join(',')}}`);
    }
  }
  const plain = key.toLowerCase().replace(/[^a-z∅ℝ ]/g, ' ').replace(/\s+/g, ' ').trim();
  if (/^no (?:real )?solutions?$|^(?:the )?empty set$|^∅$|^none$|^no intersection$/.test(plain) || /^(?:∅|\\varnothing|\\emptyset|\{\s*\})$/.test(key)) {
    start('no solution');
    for (const typed of ['no solution', 'No solution', 'no solutions', 'No Solution', 'none', 'no real solutions', 'there is no solution', '∅', '{}', 'DNE']) add('no solution', `"${typed}"`, typed, ['none', 'DNE', 'no real solutions', '{}'].includes(typed) ? 'loose' : 'right');
  }
  if (/^(?:all|every|any) (?:real )?numbers?$|^all reals$|^infinitely many(?: solutions)?$|^infinite(?: solutions)?$|^ℝ$/.test(plain) || /^\(?-?(?:∞|\\infty|inf(?:inity)?)\s*,\s*(?:∞|\\infty|inf(?:inity)?)\)?$/i.test(key)) {
    start('all real numbers');
    for (const typed of ['all real numbers', 'All real numbers', 'all reals', 'all numbers', 'every real number', 'infinitely many solutions', 'infinitely many', 'infinite solutions', 'infinite', 'R', '(-infinity,infinity)']) add('all real numbers', `"${typed}"`, typed, 'loose');
  }
  if (first && key.length <= 60) {
    start('stray ending');
    add('stray ending', 'full stop at the end', `${key}.`);
    add('stray ending', 'space at the end', `${key} `);
    add('stray ending', 'space at the start', ` ${key}`);
  }
  return { kinds, forms };
};
