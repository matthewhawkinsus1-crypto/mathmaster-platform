// Rows 1 to 20 of the content-quality review, except row 7 (row-07.mjs) and the unit list of row 12 (row-12-units.mjs).
import { authored, boxes, drawn, keysOf, seats, show, tryBox, verdictText } from './lib.mjs';
const only = process.argv.slice(2).map(Number);
const row = (n, title, run) => { if (only.length && !only.includes(n)) return; console.log(`\n=== ${n}. ${title}`); run(); };
const q = (name, id, seat = 0) => drawn(authored(name, id), seat);
const I = 'T1_L3_Modeling_and_Solving_Linear_Inequalities'; const IH = `${I}_Honors`;
const E = 'T1_L1-2_Properties_of_Integer_Exponents'; const SQ = 'T1_L4_Rewriting_Square_Roots_Honors';
const N1 = 'L1_nth_Roots'; const N2 = 'L2_Operations_with_Radical_Expressions'; const N3 = 'L3_Rational_Exponents';
const R3 = '3_Radical_Expressions'; const R4 = '4_Rational_Exponents'; const RF = '2_Remainder_and_Factor_Theorems';
const DOL2 = 'District_DOL2_Absolute_Value_and_3x3_Systems_Review'; const TG2 = 'Algebra2_Honors_Thanksgiving_Packet';
const SUB = 'T2_L2_Solving_Systems_by_Substitution'; const D5 = 'Algebra1_DOL5_Review'; const TR = 'L2_Vertical_and_Horizontal_Transformations_of_Linear_Functions';
const GS = 'T1_L3_Geometric_Sequences_and_Exponential_Functions';

row(1, 'two equal options', () => {
  // Every option's value at three x > 0, by arithmetic, not by its text.
  const value = (option, x) => { const m = /^\$(\d*)x(\^2)?\\sqrt\{(\d+)\}\$$/.exec(option); if (!m) throw new Error(option); return Number(m[1] || 1) * (m[2] ? x * x : x) * Math.sqrt(Number(m[3])); };
  let two = 0; let more = 0; const all = seats(authored(N1, 'a2r1-p-14'), 400); let notSimplest = new Set();
  for (const { question } of all) {
    const field = boxes(question)[0]; const near = field.options.filter((option) => [0.7, 1, 2.3].every((x) => Math.abs(value(option, x) - value(field.answer, x)) < 1e-9));
    const verdicts = near.map((option) => `${option} ${verdictText(tryBox(question, field.id, option))}`);
    if (near.length === 2 && verdicts.filter((v) => v.endsWith('wrong')).length === 1) two += 1; else more += 1;
    const m = Number(/sqrt\{(\d+)\}/.exec(field.answer)[1]); if (m % 4 === 0 || m % 9 === 0) notSimplest.add(`${question.prompt.match(/sqrt\{(\d+)/)[1]} -> ${field.answer}`);
    if (question === all[0].question) console.log('  seat 0:', question.prompt, verdicts.join(' | '));
  }
  console.log(`  ${all.length} distinct draws in 400 seats: exactly two equal options, one marked wrong: ${two}; otherwise: ${more}; keys not in simplest form: ${[...notSimplest].join('; ')}`);
});
row(2, 'smallest whole number n', () => {
  const all = seats(authored(SQ, 'm4t1l4h-prh-1'), 100); let wrong = 0;
  for (const { question } of all) { const [a, b] = [tryBox(question, 'n', '0', { value: '0' }), tryBox(question, 'value', '0', { n: '0' })]; if ([a, b].every((r) => !r.held && r.screen === 'wrong' && r.server === 'wrong')) wrong += 1; }
  console.log(`  "0" and "0" marked wrong in ${wrong} of ${all.length} draws`);
  const one = all[0].question; console.log(' ', one.prompt); show('', one, 'n', ['0', keysOf(one).n, '1', String(4 * Number(keysOf(one).n))]);
});
row(3, 'an even root with no condition on x', () => {
  const R = `${R4}_Honors`;
  for (const id of ['reh-p-13', 'reh-dol-1', 'reh-wu-3', 'reh-p-1']) {
    let odd = 0; let even = 0; let ok = 0; let bad = 0; let sample = null; const all = seats(authored(R, id), 200);
    for (const { question } of all) {
      const key = keysOf(question).simplified; const p = /\\left\((\d*)x\^\{\s*(\d+)\s*\}\\right\)\^\{-?\\frac\{\s*(\d+)\s*\}\{\s*(\d+)\s*\}\}/.exec(question.prompt); if (!p) throw new Error(question.prompt);
      const power = Number(p[2]) * Number(p[3]) / Number(p[4]);
      // The value is positive for x < 0 when the root is even; the key x^power is negative there when power is odd.
      if (Number(p[4]) % 2 === 0 && power % 2 === 1) { odd += 1; const bar = key.replace(/x(\^\d+)?/, (m, e) => `|x|${e || ''}`); const r = tryBox(question, 'simplified', bar); if (r.screen === 'right' && r.server === 'right') ok += 1; else bad += 1; sample ||= [question, [key, bar, bar.replace(/\|x\|/, 'abs(x)')]]; } else even += 1;
    }
    console.log(`  ${id}: ${all.length} draws; the key is false for x < 0 in ${odd} (|x| form right ${ok}, wrong ${bad}), true for every x ≠ 0 in ${even}`); if (sample) { console.log('  ', sample[0].prompt); show('', sample[0], 'simplified', sample[1]); }
  }
  const cw = q(R, 'reh-cw-1'); show('', cw, 'second', ['b^3/(8a^6)', '|b|^3/(8a^6)', '|b^3|/(8a^6)']);
});
row(4, 'f(x) = x: two options name the same function', () => {
  show('', q(TR, 'l2-cw-3'), 'tTerms', ['f(x + 3)', 'f(x) + 3', 'f(x − 3)']); show('', q(TR, 'l2-cw-3'), 'wTerms', ['f(x) + 3', 'f(x + 3)']);
  show('', q(TR, 'l2-pr-12'), 'hTerms', ['3f(x) − 2', 'f(3x) − 2']); show('', q(TR, 'l2-pr-12'), 'gTerms', ['f(x − 4) + 1']);
  for (const [id, values] of [['p1kind', ['Right', 'Down']], ['p2kind', ['Vertical stretch', 'Horizontal compression']], ['p4kind', ['Horizontal stretch', 'Vertical compression']], ['p6kind', ['Left', 'Up']]]) show('', q(TR, 'l2-pr-7'), id, values);
});
row(5, 'an unsolved inequality accepted', () => {
  const tries = [[I, 'm3l3-cw-15', 'r1', ['4800-20m>3200', '-20m>-1600', '80>m']], [I, 'm3l3-cw-15', 'r3', ['4800-20m<800']], [I, 'm3l3-cw-8', 'a', ['3.75b+25>=925', '3.75b>=900']], [I, 'm3l3-cw-8', 'b', ['3.75b+25<2050']],
    [I, 'm3l3-dol-2', 'solution', ['6000-16m<3200', '-16m<-2800', '175<m', '6000-16m>3200']], [I, 'm3l3-pr-11', 'fix', ['-3x+4>19', '-3x>15']], [I, 'm3l3-pr-5', 'solution', ['180+20b<=1500']], [I, 'm3l3-pr-6', 'solution', ['80-4t>=20']],
    [IH, 'm3l3h-dol-2', 'solution', ['80-4t>=25']], [IH, 'm3l3h-pr-10', 'three', ['3(x-2)>=6']], [IH, 'm3l3h-pr-11', 'when', ['30+25m<40m']], [IH, 'm3l3h-pr-12', 'sol', ['2(2x+3)+2x<=54']], [IH, 'm3l3h-pr-13', 'fix', ['-(1/2)(4x-6)<2x+9', '-4x<6']],
    [IH, 'm3l3h-pr-14', 'less', ['100-6h<80-4h']], [IH, 'm3l3h-pr-15', 'sol', ['3(x-2)>5x+4']], [IH, 'm3l3h-pr-4', 'solution', ['4800-20m<2500']], [IH, 'm3l3h-pr-5', 'solution', ['175+20b<=1000']], [IH, 'm3l3h-cw-5', 'a', ['3.75b+25>=925']]];
  for (const [name, id, box, values] of tries) show('', q(name, id), box, values);
});
row(6, 'the printed expression accepted', () => {
  show('exit ticket', q(E, 'm4t1l1-dol-3'), 'zero', ['8x^0', '8*1', '8(x^0)', '8']); show('exit ticket', q(E, 'm4t1l1-dol-3'), 'negative', ['6^(-2)', '6^-2', '1/6^2']);
  show('exit ticket', q(`${E}_Honors`, 'm4t1l1h-dol-3'), 'zero', ['5x^0']); show('exit ticket', q(`${E}_Honors`, 'm4t1l1h-dol-3'), 'negative', ['7^(-2)', '1/7^2']);
  const wu = q(SQ, 'm4t1l4h-wu-1'); show('', wu, 'square', ['10^2', '10*10']); show('', wu, 'root', ['√36', 'sqrt(36)']);
  show('', q(N1, 'a2r1-cw-11'), 'radicand', ['8a^2*18a^2', '(8a^2)(18a^2)']); show('', q(N1, 'a2r1-cw-11'), 'coefficients', ['2*4']); show('', q(N1, 'a2r1-p-6'), 'radicand', ['3x*12x']);
  show('', q(N2, 'a2r2-wu-3'), 'binomials', ['(x+8)(x-8)', 'x^2-8x+8x-64']); show('', q(N2, 'a2r2-wu-3'), 'radicals', ['(√13+8)(√13-8)', '13-64']);
  show('', q(N2, 'a2r2-cw-8'), 'radicand', ['100a^2*10a']); show('', q(N2, 'a2r2-p-4'), 'radicand', ['4a^2*2a']);
  const t = q(TG2, 'tgp-u3-7'); show('', t, 'inside', ['2(x^2+1)-3', '2x^2+2-3']); show('', t, 'square', ['(2x-3)^2']); show('', t, 'outside', ['(2x-3)^2+1']);
});
row(8, 'radical against rational-exponent form', () => {
  const tries = [[N3, 'a2r3-dol-2', 'simplified', ['5∜(x^3)/x', '5root(4)(x^3)/x', '(5x^(3/4))/x', '5x^(3/4)/x', '5x^(-1/4)']], [N3, 'a2r3-dol-2', 'positive', ['∜x', 'root(4)(x)']], [N3, 'a2r3-p-5', 'simplified', ['5root(5)(x)/x']],
    [N3, 'a2r3-cw-7', 'product', ['root(7)(y^5)']], [N3, 'a2r3-cw-7', 'reciprocal', ['∛(x^2)']], [N3, 'a2r3-cw-7', 'simplified', ['∛x/x']], [N3, 'a2r3-cw-7', 'cyp2', ['∜y/y']], [N3, 'a2r3-cw-8', 'quotient', ['2^(1/3)']], [N3, 'a2r3-cw-8', 'index', ['(2x^2)^(1/3)']], [N3, 'a2r3-cw-8', 'cyp2', ['(4x)^(1/3)']],
    [N3, 'a2r3-cw-9', 'simplified', ['(y+2√y+1)/(y-1)']], [N3, 'a2r3-cw-9', 'cyp', ['(x-2√x+1)/(x-1)']], [N3, 'a2r3-p-14', 'simplified', ['(2x)^(1/4)', '∜(2x)']], [N3, 'a2r3-p-4', 'simplified', ['root(11)(x^4)']],
    [R4, 're-cw-7', 'quotient', ['2^(1/3)', '∛2']], [R4, 're-cw-7', 'index', ['(2x^2)^(1/3)']], [R4, 're-p-7', 'b', ['(4x)^(1/3)', '∛(4x)']], [R4, 're-cw-6', 'product', ['root(7)(y^5)']], [R4, 're-cw-6', 'negative', ['∛x/x']], [R4, 're-p-6', 'product', ['root(5)(x^3)']], [R4, 're-p-6', 'negative', ['∜y/y']],
    [R4, 're-cw-8', 'conjugate', ['√y+1']], [R4, 're-cw-8', 'simplified', ['(y+2√y+1)/(y-1)', '(√y+1)^2/(y-1)']], [R4, 're-p-8', 'simplified', ['(x-2√x+1)/(x-1)']], [R4, 're-p-11', 'b', ['6^(1/2)', '√6']], [`${R4}_Honors`, 'reh-cw-3', 'q', ['x^(1/6)', 'root(6)(x)']], [`${R4}_Honors`, 'reh-cw-3', 'n', ['x^(1/6)']]];
  for (const [name, id, box, values] of tries) show('', q(name, id), box, values);
});
row(9, 'a factored numerator', () => {
  show('', q(N2, 'a2r2-p-7'), 'simplified', ['7(5-√2)/23', '(35-7√2)/23', '35/23-7√2/23']); show('', q(N2, 'a2r2-dol-3'), 'simplified', ['5(5+√11)/14', '(5(5+√11))/14', '5/14(5+√11)']);
  show('', q(`${R3}_Honors`, 'rxh-p-2'), 'simplified', ['3(6-√10)', '18-3√10']); show('', q(`${R3}_Honors`, 'rxh-dol-2'), 'simplified', ['4(√5+1)', '4+4√5']); show('', q(R3, 'rx-p-10'), 'second', ['5(5√3-6)/39', '(25√3-30)/39']);
});
row(10, 'order inside the bars', () => {
  show('', q(DOL2, 'dol2r-cw-5'), 'eqB', ['|2+x|=5', '|x+2|=5', '|-2-x|=5', '5=|x+2|', '|x-(-2)|=5']); show('', q(DOL2, 'dol2r-cw-5'), 'eqA', ['|-69+c|=1', '|69-c|=1']);
  show('', q(DOL2, 'dol2r-pr-6'), 'equation', ['|1+x|=2', '|x-(-1)|=2', '2=|x+1|']); show('', q(DOL2, 'dol2r-pr-5'), 'equation', ['|-800+w|=5', '|800-w|=5']); show('', q(TG2, 'tgp-u4-5'), 'equation', ['|-37+T|=3', '|37-T|=3']);
});
row(11, 'a thousands comma inside an equation or expression', () => {
  for (const name of [SUB, `${SUB}_Honors`]) { const h = name === SUB ? '' : 'h'; show('', q(name, `m3t2l2${h}-cw-12`), 'fees', ['7x+5y=2,768', '7x+5y=$2,768', '7x+5y=2768']); show('', q(name, `m3t2l2${h}-cw-15`), 'sales', ['2,800x+1,200y=236,000', '2800x+1200y=236,000', '2800x+1200y=236000']); }
  show('', q(DOL2, 'dol2r-wu-4'), 'money', ['15a+6s+5c=1,953']); show('', q(N2, 'a2r2-cw-8'), 'radicand', ['1,000a^3']); show('', q(R3, 'rx-cw-6'), 'product', ['1,000a^3']);
});
row(13, 'the y-intercept as a point', () => {
  const S = 'L3_Slopes_of_Perpendicular_Lines_and_Horizontal_Vertical_Lines'; const G = 'T2_L1_Solving_Systems_by_Graphing'; const W = 'T2_L4_Graphing_Inequalities_in_Two_Variables';
  const list = [[S, 'l3-pr-1', ['b']], [S, 'l3-pr-2', ['b']], [`${S}_Honors`, 'l3-pr-1', ['b']], [`${S}_Honors`, 'l3-pr-2', ['b']], [G, 'm3t2l1-pr-4', ['b1', 'b2']], [G, 'm3t2l1-pr-12', ['b2']], [G, 'm3t2l1-dol-2', ['b1', 'b2']], [`${G}_Honors`, 'm3t2l1h-pr-4', ['b1', 'b2']], [`${G}_Honors`, 'm3t2l1h-dol-2', ['b1', 'b2']],
    [SUB, 'm3t2l2-wu-3', ['b1', 'b2']], [`${SUB}_Honors`, 'm3t2l2h-wu-3', ['b1', 'b2']], [W, 'm3t2l4-cw-12', ['intercept']], [W, 'm3t2l4-cw-14', ['intercept']], [`${W}_Honors`, 'm3t2l4h-cw-12', ['intercept']], [`${W}_Honors`, 'm3t2l4h-cw-14', ['intercept']], [`${W}_Honors`, 'm3t2l4h-p-15', ['intercept']],
    [GS, 'm4t1l3-pr-3', ['intercept']], [`${GS}_Honors`, 'm4t1l3h-pr-3', ['intercept']], ['Algebra1_Thanksgiving_Packet_Honors', 'tg-u5-h1', ['intercept']]];
  for (const [name, id, ids] of list) { const made = q(name, id); for (const box of ids) { const b = keysOf(made)[box]; show(name.endsWith('Honors') ? 'Honors' : '', made, box, [`(0, ${b})`, `y=${b}`]); } }
  show('the other way: a point box', q(G, 'm3t2l1-wu-1'), 'yIntercept', ['7', 'y=7', '(0,7)']);
});
row(14, 'an exact zero straight from the formula', () => {
  show('', q(`${RF}_Honors`, 'rfh-cw-10'), 'big', ['(2+√12)/2', '(2+2√3)/2', '1+√3', '√3+1']); show('', q(`${RF}_Honors`, 'rfh-p-9'), 'big', ['(4+√12)/2', '(4+2√3)/2', '2+√3']); show('', q(`${RF}_Honors`, 'rfh-p-9'), 'small', ['(4-√12)/2']);
});
row(15, 'a factored quotient', () => {
  show('', q(`${RF}_Honors`, 'rfh-cw-4'), 'quotient', ['(2x-1)(x+2)', '(x+2)(2x-1)', '3x+2x^2-2', '2x^2+4x-x-2']); show('', q('6_Unit_Test_Polynomials_Radicals_Honors', 'a2h-prt-review-7'), 'quotient', ['(2x-1)(x+1)', 'x+2x^2-1']);
  show('regular lesson', q(RF, 'rf-cw-8'), 'quotient', ['(x-3)(x+2)']); show('regular lesson', q(RF, 'rf-p-5'), 'quotient', ['(x-3)(x+1)']);
});
row(17, 'a stated form not checked', () => {
  show('', q(`${D5}_Honors`, 'dol5-honors-q30'), 'line', ['y=-1/4x-19/4', '2x+8y=-38', '-x-4y=19', 'x+4y=-19']); show('', q(`${D5}_Honors`, 'dol5-honors-q29'), 'line', ['x+4y=-8', '4y=-x-8', 'y=-x/4-2']);
  for (const d of [D5, `${D5}_Honors`]) { show('', q(d, 'dol5-review-q02'), 'function', ['5x+y=-2', 'f(x)+5x=-2', 'y+2=-5x']); show('', q(d, 'dol5-review-q03'), 'line1', ['4x+y=-2']); show('', q(d, 'dol5-review-q03'), 'line2', ['3x-y=4']); show('', q(d, 'dol5-review-q16'), 'line1', ['x-y=-1']); show('', q(d, 'dol5-review-q16'), 'line2', ['x+y=6']); }
  show('', q(SUB, 'm3t2l2-cw-2'), 'standard', ['125x+105y=3000', '1.25x+1.05y=30', '21y+25x=600']); show('Honors', q(`${SUB}_Honors`, 'm3t2l2h-cw-2'), 'standard', ['125x+105y=3000']);
  const W = 'T2_L4_Graphing_Inequalities_in_Two_Variables_Honors'; show('', q(W, 'm3t2l4h-p-16'), 'slopeIntercept', ['3x-4y>12', '4y<3x-12']); show('', q(W, 'm3t2l4h-p-16'), 'standard', ['y<3/4x-3']);
  show('a lesson that checks the form', q('L3_Slopes_of_Perpendicular_Lines_and_Horizontal_Vertical_Lines', 'l3-pr-1'), 'eq', ['x+2y=10', '2y=-x+10']);
});
row(18, 'a lower bound the context gives', () => { for (const [n, id] of [[I, 'm3l3-cw-8'], [IH, 'm3l3h-cw-5']]) show('', q(n, id), 'b', ['0<=b<540', '0≤b<540', 'b<540', '0<b<540']); show('', q(I, 'm3l3-cw-4'), 'ineq', ['0<=b<=420']); });
row(19, 'the sum in terms of n', () => show('', q('T1_L1_Solving_Linear_Equations_Honors', 'm3l1h-pr-14'), 'sum', ['n+54', '54+n', '3n+6', 'n+(n+2)+(n+4)', '3(n+2)']));
row(20, 'a positive width', () => show('', q(IH, 'm3l3h-pr-12'), 'sol', ['0<x<=8', 'x<=8', '0<=x<=8']));
row(16, 'rounding tolerance', () => {
  // The accepted band is measured on the grader, in steps of a tenth of the place asked for.
  const list = [[GS, 'm4t1l3-cw-5', 'after7', 3, 10 / 128], [`${GS}_Honors`, 'm4t1l3h-cw-5', 'after7', 3, null], [N1, 'a2r1-cw-13', 'diameter', 3, 0.926 * Math.cbrt(3.5) - 0.169], [N1, 'a2r1-cw-13', 'divided', 3, 2.669 / 0.926], [N1, 'a2r1-cw-13', 'energy', 1, (2.669 / 0.926) ** 3], [N1, 'a2r1-cw-14', 'divided', 3, 5 / (2 * Math.PI)], [N1, 'a2r1-cw-14', 'length', 1, 32 * (5 / (2 * Math.PI)) ** 2],
    [N1, 'a2r1-p-9', 'inside', 1, 'V'], [N1, 'a2r1-p-9', 'radius', 1, 'R'], [N1, 'a2r1-p-10', 'cubeRoot', 3, 'C'], [N1, 'a2r1-p-10', 'energy', 1, 'K'], [N1, 'a2r1-dol-3', 'root', 3, 'P'], [N1, 'a2r1-dol-3', 'period', 2, 'T'], [N2, 'a2r2-p-15', 'divided', 3, 2 / 0.46], [N2, 'a2r2-p-15', 'mass', 1, (2 / 0.46) ** 3],
    [N3, 'a2r3-cw-6', 'power', 0, 168 ** 1.6], [N3, 'a2r3-cw-6', 'quotient', 1, 146230 / 168 ** 1.6], [N3, 'a2r3-cw-6', 'mass', 0, 512 - 146230 / 168 ** 1.6], [N3, 'a2r3-cw-6', 'cyp', 0, 512 - 146230 / 80 ** 1.6], [N3, 'a2r3-p-6', 'power', 0, 'B'], [N3, 'a2r3-p-6', 'mass', 0, 'M'], [N3, 'a2r3-p-15', 'value', 2, 'E'],
    ['T2_L5_Systems_of_Linear_Inequalities_Honors', 'm3t2l5h-p-15', 'yCal', 2, 400 / 10.4], ['T2_L5_Systems_of_Linear_Inequalities_Honors', 'm3t2l5h-p-15', 'xMeet', 2, (10.4 * 45 - 400) / 3.5], ['T2_L5_Systems_of_Linear_Inequalities_Honors', 'm3t2l5h-p-15', 'yMeet', 2, 45 - (10.4 * 45 - 400) / 3.5]];
  for (const [name, id, box, places, truth] of list) {
    const made = q(name, id); const nums = (made.prompt.match(/\d+(?:\.\d+)?/g) || []).map(Number); let exact = truth;
    if (truth === 'V' || truth === 'R') { const v = 3 * nums.find((n) => n > 50) / (4 * Math.PI); exact = truth === 'V' ? v : Math.cbrt(v); }
    if (truth === 'C' || truth === 'K') { const d = nums.at(-1); const c = (d + 0.169) / 0.926; exact = truth === 'C' ? c : c ** 3; }
    if (truth === 'P' || truth === 'T') { const l = nums.at(-1); exact = truth === 'P' ? Math.sqrt(l / 32) : 2 * Math.PI * Math.sqrt(l / 32); }
    if (truth === 'B' || truth === 'M') { const b = nums.at(-1); exact = truth === 'B' ? b ** 1.6 : 512 - 146230 / b ** 1.6; }
    if (truth === 'E') exact = 3 ** (2 / 3);
    if (truth === null) { const m = made.prompt.match(/L\(c\) = (\d+)[\s\S]*?after (\d+) cuts to/); exact = m ? Number(m[1]) / 2 ** Number(m[2]) : NaN; }
    const unit = 10 ** -places; const key = Number(keysOf(made)[box]); const right = (value) => { const r = tryBox(made, box, value.toFixed(places)); return r.screen === 'right' && r.server === 'right'; };
    const rounded = Math.round(exact / unit) * unit; const accepted = []; for (let k = -4; k <= 4; k += 1) if (right(rounded + k * unit)) accepted.push((rounded + k * unit).toFixed(places));
    console.log(`  ${name} ${id} ${box}: key ${key}, exact ${exact.toFixed(places + 3)}, rounds to ${rounded.toFixed(places)}; accepted at that place: ${accepted.join(', ')}`);
  }
});
