// The 24 polynomial tools of the two own test lessons: each worked step by step here, with whole-number fractions and no help
// from the tool's mathematics, handed in as the tool hands it in, in several writings; then one step wrong at a time.
const W = process.env.TREE || '/home/user/wt4';
const { realItems } = await import(`${W}/scripts/lib/gradingParityAudit/realItems.mjs`);
const { gradeServerResponse } = await import(`${W}/functions/shared/serverGrading/serverResponseGrading.mjs`);
const { buildToolResponse } = await import(`${W}/functions/shared/serverGrading/toolResponseContract.mjs`);

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fr = (n, d = 1) => { const s = d < 0 ? -1 : 1; const g = gcd(n, d) || 1; return { n: (s * n) / g + 0, d: (s * d) / g }; };
const add = (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
const mul = (a, b) => fr(a.n * b.n, a.d * b.d);
const div = (a, b) => fr(a.n * b.d, a.d * b.n);
const isZero = (a) => a.n === 0;
const showNumber = (a) => (a.d === 1 ? String(a.n) : `${a.n}/${a.d}`);
/** "2a^2-ab+3b^2" as terms: { c, v: { a: 2 } } */
const parse = (text) => [...text.matchAll(/([+-]?)(\d*)((?:[a-z](?:\^\d+)?)*)/g)].filter((m) => m[0]).map((m) => ({
  c: fr((m[1] === '-' ? -1 : 1) * (m[2] === '' ? 1 : Number(m[2]))),
  v: Object.fromEntries([...m[3].matchAll(/([a-z])(?:\^(\d+))?/g)].map((l) => [l[1], l[2] ? Number(l[2]) : 1])),
}));
const kind = (t) => Object.entries(t.v).filter(([, e]) => e).sort().map(([l, e]) => l + e).join('');
const degree = (t) => Object.values(t.v).reduce((s, e) => s + e, 0);
const tidy = (terms) => { const m = new Map(); for (const t of terms) { const k = kind(t); m.set(k, m.has(k) ? { ...t, c: add(m.get(k).c, t.c) } : t); } return [...m.values()].filter((t) => !isZero(t.c)).sort((a, b) => degree(b) - degree(a) || (kind(a) < kind(b) ? -1 : 1)); };
const letters = (v, style) => Object.entries(v).filter(([, e]) => e).map(([l, e]) => (e === 1 ? l : style === 'uni' ? l + SUP[e] : style === 'tex' ? `${l}^{${e}}` : `${l}^${e}`)).join('');
const write = (terms, style = 'plain') => (terms.length ? terms.map((t, i) => {
  const l = letters(t.v, style); const size = fr(Math.abs(t.c.n), t.c.d); const number = showNumber(size);
  return `${t.c.n < 0 ? (style === 'uni' ? '−' : '-') : i ? '+' : ''}${number === '1' && l ? '' : number}${l}`;
}).join('') : '0');
const product = (a, b) => a.flatMap((x) => b.map((y) => ({ c: mul(x.c, y.c), v: Object.fromEntries([...new Set([...Object.keys(x.v), ...Object.keys(y.v)])].map((l) => [l, (x.v[l] || 0) + (y.v[l] || 0)])) })));
const negate = (terms) => terms.map((t) => ({ ...t, c: fr(-t.c.n, t.c.d) }));

/** Each builder gives the student's finished work for one style of writing. */
const BUILD = {
  addSubtract(q, style) {
    const [a, b] = [parse(q.firstPolynomial), parse(q.secondPolynomial)]; const second = q.operation === 'subtract' ? negate(b) : b;
    const columns = tidy([...a, ...b].map((t) => ({ ...t, c: fr(1) }))); const at = (terms, k) => terms.find((t) => kind(t) === k);
    return {
      opposites: columns.map((t) => { const s = at(second, kind(t)); return q.operation === 'subtract' && s ? write([s], style) : ''; }),
      sums: columns.map((t) => write(tidy([at(a, kind(t)), at(second, kind(t))].filter(Boolean)), style)),
      result: write(tidy([...a, ...second]), style),
    };
  },
  multiplyArea(q, style) {
    const [a, b] = [parse(q.leftFactor), parse(q.rightFactor)];
    return { terms: a.flatMap((x) => b.map((y) => write(product([x], [y]), style))), product: write(tidy(product(a, b)), style) };
  },
  longDivision(q, style, all = false) {
    const divisor = parse(q.divisor); let left = tidy(parse(q.dividend)); const work = { terms: [], products: [], differences: [] }; const quotient = [];
    const [letter] = Object.keys(divisor[0].v); const low = degree(divisor[0]); const whole = left;
    const power = (t) => t.v[letter] || 0;
    let from = degree(left[0]);
    while (left.length && degree(left[0]) >= low) {
      const lead = { c: div(left[0].c, divisor[0].c), v: { [letter]: degree(left[0]) - low } };
      const back = product([lead], divisor); quotient.push(lead); from = degree(left[0]);
      left = tidy([...left, ...negate(back)]);
      // One more term of the dividend is brought down each round: the next round needs powers down to (new lead − low).
      const next = left.length ? degree(left[0]) - low : 0;
      const shown = all ? left : left.filter((t) => power(t) >= Math.max(0, Math.min(from - low - 1, next)));
      work.terms.push(write([lead], style)); work.products.push(write(back, style)); work.differences.push(write(shown, style));
    }
    return { ...work, quotient: write(quotient, style), remainder: write(left, style), whole: undefined, _: whole.length };
  },
  syntheticDivision(q, style) {
    const divisor = parse(q.divisor); const [letter] = Object.keys(divisor[0].v); const lead = divisor[0].c; const dividend = parse(q.dividend); const top = Math.max(...dividend.map(degree));
    const r = div(fr(-(divisor[1]?.c.n || 0), divisor[1]?.c.d || 1), lead);
    const row = Array.from({ length: top + 1 }, (_, i) => div(dividend.find((t) => degree(t) === top - i)?.c || fr(0), lead));
    const sums = [row[0]]; const products = []; for (let i = 1; i <= top; i += 1) { products.push(mul(r, sums[i - 1])); sums.push(add(row[i], products[i - 1])); }
    const n = (a) => (style === 'uni' ? showNumber(a).replace('-', '−') : style === 'tex' && a.d > 1 ? showNumber(a) : showNumber(a));
    return {
      r: n(r), coefficients: row.map(n), products: products.map(n), sums: sums.map(n),
      quotient: write(sums.slice(0, -1).map((c, i) => ({ c, v: { [letter]: top - 1 - i } })).filter((t) => !isZero(t.c)), style),
      ...(lead.n === lead.d ? {} : { remainder: n(mul(sums.at(-1), lead)) }),
    };
  },
};
const clean = ({ _, whole, ...work }) => work;
const items = realItems().items.filter((i) => i.lesson.startsWith('tests/fixtures/lessons'));
const tools = items.filter((i) => i.question.type === 'polynomialWorkshop');
const mark = (question, work) => gradeServerResponse({ question, response: buildToolResponse({ question, toolId: 'polynomialWorkshop', contractVersion: 1, work }) });
let pressed = 0; const refused = []; const taken = []; const loose = []; const modes = {};
const boxes = (work) => Object.entries(work).flatMap(([k, v]) => (Array.isArray(v) ? v.map((x, i) => [k, i, x]) : [[k, null, v]])).filter(([, , x]) => x !== '');
const withBox = (work, [k, i], x) => ({ ...work, [k]: i === null ? x : work[k].map((y, j) => (j === i ? x : y)) });
const wrongs = (x) => {
  const out = new Set(['', 'q']); const flip = x.startsWith('-') ? x.slice(1) : `-${x}`; if (x !== '0') out.add(flip);
  const m = /\d+(?!.*\d)/.exec(x); if (m && !/\^$/.test(x.slice(0, m.index))) out.add(`${x.slice(0, m.index)}${Number(m[0]) + 1}${x.slice(m.index + m[0].length)}`);
  out.add(/[a-z]/.test(x) ? `${x}+1` : x.includes('/') ? '0.5001' : String(Number(x) + 1)); return [...out].filter((y) => y !== x);
};
for (const { questionId: id, question: q } of tools) {
  modes[q.mode] = (modes[q.mode] || 0) + 1; const build = BUILD[q.mode];
  const ways = [['plain', build(q, 'plain')], ['superscripts and long minus', build(q, 'uni')], ['typeset', build(q, 'tex')]];
  if (q.mode === 'longDivision') ways.push(['everything brought down', build(q, 'plain', true)]);
  for (const [name, raw] of ways) { pressed += 1; const g = mark(q, clean(raw)); if (!(g.graded && g.isCorrect)) refused.push([id, q.mode, name, (g.parts || []).filter((p) => !p.isCorrect).map((p) => `${p.label}: "${p.response}"`).join('; ') || g.reason, JSON.stringify(clean(raw))]); }
  const base = clean(ways[0][1]);
  for (const box of boxes(base)) for (const x of wrongs(box[2])) {
    pressed += 1; const g = mark(q, withBox(base, box, x)); if (g.graded && g.isCorrect) taken.push([id, box[0], box[1], `right ${box[2]}`, `given ${x}`]);
    else if ((g.parts || []).filter((p) => !p.isCorrect).length > 1) loose.push([id, box[0], box[1], x, g.parts.filter((p) => !p.isCorrect).map((p) => p.id)]);
  }
  // only the last answer, none of the work
  pressed += 1; const bare = Object.fromEntries(Object.entries(base).map(([k, v]) => [k, Array.isArray(v) ? v.map(() => '') : v])); if (mark(q, bare).isCorrect) taken.push([id, 'answer without the work']);
}
console.log('tools', tools.length, modes, 'pressed', pressed);
for (const [name, list] of [['RIGHT WORK REFUSED', refused], ['WRONG WORK TAKEN', taken], ['one wrong box costs more than its own part', loose]]) { console.log(name, list.length); list.slice(0, 14).forEach((x) => console.log('   ', x.join(' | ').slice(0, 420))); }

const { buildFigureMatchResponse } = await import(`${W}/functions/shared/toolMath/workflow/figureMatch.mjs`);
let STEP; const SORT = (match) => buildFigureMatchResponse(STEP, match);
// The two card sorts, by my own reading of each card.
const MINE = {
  'polyops-cw-1': { c1: 'bi', c2: 'none', c3: 'mono', c4: 'tri', c5: 'none', c6: 'mono', c7: 'none', c8: 'bi', c9: 'tri' },
  'polyops-pr-3': { s1: 'sometimes', s2: 'always', s3: 'never', s4: 'always', s5: 'sometimes', s6: 'never', s7: 'always', s8: 'sometimes', s9: 'never' },
};
for (const [id, mine] of Object.entries(MINE)) {
  const { question: q } = items.find((i) => i.questionId === id); const [step] = q.workflow; STEP = step; const cats = step.categories.map((c) => c.id);
  const give = (match) => gradeServerResponse({ question: q, response: buildToolResponse({ question: q, toolId: 'composedWorkflow', contractVersion: 1, work: { responses: { [step.id]: SORT(match) } } }) });
  const right = give(mine); let n = 0; const bad = [];
  for (const card of step.items) { for (const c of cats) if (c !== mine[card.id]) { n += 1; if (give({ ...mine, [card.id]: c }).isCorrect) bad.push([card.id, c]); } const { [card.id]: _, ...missing } = mine; n += 1; if (give(missing).isCorrect) bad.push([card.id, 'left out']); }
  console.log('sort', id, 'cards', step.items.length, 'my sort:', right.graded, right.isCorrect, right.reason || '', '| one card wrong or left out:', n, 'taken', bad.length, JSON.stringify(bad));
}
