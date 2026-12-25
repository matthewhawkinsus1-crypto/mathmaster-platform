// The lesson answer check on made-up inequalities and absolute values: my answer in exact fractions against its answer.
const { checkQuestionAnswer: check } = await import(`${process.env.TREE}/functions/shared/lessonAnswerCheck.mjs`);
const N = Number(process.env.N || 1500);
let seed = 11;
const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
const ri = (a, b) => a + rnd(b - a + 1);
const nz = (a, b) => { let v; do v = ri(a, b); while (!v); return v; };
const abs = (a) => (a < 0n ? -a : a);
const gcd = (a, b) => { let [x, y] = [abs(a), abs(b)]; while (y) [x, y] = [y, x % y]; return x || 1n; };
const F = (n, d = 1) => { let [a, b] = [BigInt(n), BigInt(d)]; if (b < 0n) [a, b] = [-a, -b]; const k = gcd(a, b); return [a / k, b / k]; };
const neg = (a) => [-a[0], a[1]];
const add = (a, b) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a, b) => add(a, neg(b));
const div = (a, b) => F(a[0] * b[1], a[1] * b[0]);
const over = (a, b) => a[0] * b[1] > b[0] * a[1];
const show = (a) => (a[1] === 1n ? String(a[0]) : `${a[0]}/${a[1]}`);
const flt = (a) => Number(a[0]) / Number(a[1]);
const sg = (v) => (v < 0 ? `- ${-v}` : `+ ${v}`);
const FLIP = { '<': '>', '<=': '>=', '>': '<', '>=': '<=' };
const SIGN = { '<': '<', '<=': '≤', '>': '>', '>=': '≥' };
const OPS = Object.keys(FLIP);
const op4 = () => OPS[rnd(4)];
const relation = (text, prompt = 'Solve.') => ({ type: 'stepAlgebra', relationWorkspace: true, solveFor: 'x', prompt, equation: text });
const RELATION = relation;
const ray = (end, op) => `x ${SIGN[op]} ${show(end)}`;
const band = (lo, l, hi, h) => `${show(lo)} ${SIGN[l]} x ${SIGN[h]} ${show(hi)}`;
const apart = (lo, op, hi) => `x ${SIGN[FLIP[op]]} ${show(lo)} or x ${SIGN[op]} ${show(hi)}`;
const order = (a, b) => (over(a, b) ? [b, a] : [a, b]);

const KINDS = {
  oneSide() { const [a, b, c, op] = [nz(-19, 19), ri(-30, 30), ri(-30, 30), op4()]; return [`${a}x ${sg(b)} ${op} ${c}`, ray(div(F(c - b), F(a)), a < 0 ? FLIP[op] : op)]; },
  bothSides() { const a = nz(-15, 15); let c; do c = nz(-15, 15); while (a === c); const [b, d, op] = [ri(-30, 30), ri(-30, 30), op4()]; return [`${a}x ${sg(b)} ${op} ${c}x ${sg(d)}`, ray(div(F(d - b), F(a - c)), a - c < 0 ? FLIP[op] : op)]; },
  brackets() { const [a, b, c, d, op] = [nz(-9, 9), ri(2, 13), nz(-12, 12), ri(-30, 30), op4()]; return [`${a}(${b}x ${sg(c)}) ${op} ${d}`, ray(F(d - a * c, a * b), a < 0 ? FLIP[op] : op)]; },
  fractions() { const [p, q, b, c, op] = [nz(-9, 9), ri(2, 13), ri(-9, 9), ri(-9, 9), op4()]; return [`(${p}/${q})x ${sg(b)} ${op} ${c}`, ray(div(F(c - b), F(p, q)), p < 0 ? FLIP[op] : op)]; },
  bigBelow() { const [a, c, op] = [ri(1001, 4999), nz(-999, 999), op4()]; const end = F(c, a); return [`${a}x ${op} ${c}`, ray(end, op), end]; },
  decimals() { const [a, b, c, op] = [nz(-95, 95), ri(-99, 99), ri(-99, 99), op4()]; return [`${a / 10}x ${sg(b / 10)} ${op} ${c / 10}`, ray(div(F(c - b), F(a)), a < 0 ? FLIP[op] : op)]; },
  between() {
    const [a, b] = [nz(-13, 13), ri(-20, 20)]; const l = ri(-30, 29); const h = ri(l + 1, 31); const [o1, o2] = [OPS[rnd(2)], OPS[rnd(2)]];
    const [x, y] = [F(l - b, a), F(h - b, a)];
    return [`${l} ${o1} ${a}x ${sg(b)} ${o2} ${h}`, a > 0 ? band(x, o1, y, o2) : band(y, o2, x, o1)];
  },
  absolute() { const [a, b, c, op] = [nz(-13, 13), ri(-20, 20), ri(1, 25), op4()]; const [x, y] = order(F(-c - b, a), F(c - b, a)); return [`|${a}x ${sg(b)}| ${op} ${c}`, op[0] === '<' ? band(x, op, y, op) : apart(x, op, y)]; },
  absoluteScaled() {
    const [p, a, b, q, r, op] = [ri(2, 7), nz(-9, 9), ri(-20, 20), nz(-12, 12), ri(1, 25), op4()]; const c = F(r, p);
    const [x, y] = order(div(sub(neg(c), F(b)), F(a)), div(sub(c, F(b)), F(a)));
    return [`${p}|${a}x ${sg(b)}| ${sg(q)} ${op} ${r + q}`, op[0] === '<' ? band(x, op, y, op) : apart(x, op, y)];
  },
  absoluteEquation() { const [a, b, c] = [nz(-13, 13), ri(-20, 20), ri(1, 25)]; const [x, y] = order(F(-c - b, a), F(c - b, a)); return [`|${a}x ${sg(b)}| = ${c}`, `x = ${show(x)} or x = ${show(y)}`]; },
};
const plain = (text) => String(text).replaceAll('−', '-');
const count = (into, key) => { into[key] = (into[key] || 0) + 1; };

for (const [kind, make] of Object.entries(KINDS)) {
  const said = {}; const shown = new Map(); let differs = 0;
  for (let i = 0; i < N; i += 1) {
    const [text, mine, end] = make(); const row = check(RELATION(text)); count(said, row.status);
    if (row.status !== 'checked') { const why = `${row.status}: ${row.reason.slice(0, 110)}`; if (!shown.has(why)) shown.set(why, `${text}   mine ${mine}   its ${row.answer}`); continue; }
    const same = plain(row.answer) === mine || (end && Math.abs(Number(plain(row.answer).split(' ').pop()) - flt(end)) < 1e-11);
    if (!same) { differs += 1; if (differs < 4) shown.set(`ANSWER DIFFERS ${differs}`, `${text}   mine ${mine}   its ${row.answer}`); }
  }
  console.log(kind.padEnd(17), JSON.stringify(said), differs ? `ANSWER DIFFERS ${differs}` : '');
  [...shown].slice(0, 4).forEach(([why, example]) => console.log('     ', why, '\n         ', example));
}

const line = (prompt, intervals) => ({ type: 'intervalNumberLine', ask: ['graph', 'interval', 'inequality'], prompt, intervals });
const good = {}; const bad = {}; const seen = [];
for (let i = 0; i < N; i += 1) {
  const [n, d, op] = [nz(-90, 90), ri(2, 40), op4()]; const end = F(n, d); const value = flt(end);
  const key = (x, o = op) => [o[0] === '>' ? { min: x, max: null, minClosed: o === '>=', maxClosed: false } : { min: null, max: x, minClosed: false, maxClosed: o === '<=' }];
  const words = `Graph x ${SIGN[op]} ${show(end)} on the number line.`;
  const row = check(line(words, key(value))); count(good, row.status);
  if (row.status !== 'checked' && seen.length < 4) seen.push(['GOOD KEY NOT CHECKED', words, row.status, row.answer, row.reason]);
  const wrong = [key(value + 1), key(value, op.length === 2 ? op[0] : `${op}=`), key(value, FLIP[op])];
  for (const places of [2, 4]) { const near = Number(value.toFixed(places)); if (Math.abs(near - value) > 1e-9) wrong.push(key(near)); }
  for (const one of wrong) { const said = check(line(words, one)); count(bad, said.status); if (said.status === 'checked' && seen.length < 9) seen.push(['FALSE KEY CHECKED', words, JSON.stringify(one), said.answer]); }
}
console.log('number line, true keys', JSON.stringify(good), ' false keys', JSON.stringify(bad));
seen.forEach((one) => console.log('     ', one.join('  |  ')));

const other = {}; const taken = [];
for (let i = 0; i < N; i += 1) {
  const [a, b, c, op] = [nz(-19, 19), ri(-30, 30), ri(-30, 30), op4()];
  const words = rnd(2) ? `${a}x ${sg(b)} ${op} ${c + 1}` : `${a}x ${sg(b)} ${op.length === 2 ? op[0] : `${op}=`} ${c}`;
  const row = check(RELATION(`${a}x ${sg(b)} ${op} ${c}`, `Solve $${words.replace('<=', '\\le ').replace('>=', '\\ge ')}$.`)); count(other, row.status);
  if (row.status === 'checked' && taken.length < 4) taken.push(`${a}x ${sg(b)} ${op} ${c}  words ${words}  ${row.answer}`);
}
console.log('words that ask another question', JSON.stringify(other)); taken.forEach((one) => console.log('     CHECKED', one));
