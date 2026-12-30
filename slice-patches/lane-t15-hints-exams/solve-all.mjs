/*
 * EACH OF THE 166 QUESTIONS, WORKED FROM ITS WORDS ALONE, then compared with its key. Reads files only.
 * The working below is the lane's own: it never reads the generator, its derived values or the worked solution.
 *   node slice-patches/lane-t15-hints-exams/solve-all.mjs
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { generatePathInstanceWithRetries } from '../../functions/shared/pathQuestionGeneration.mjs';
const { isChoiceOnlyPathQuestion } = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const DRAWS = 12;

// Prompt mathematics to a value.
const js = (tex) => {
  let text = tex.replace(/\\left|\\right|\\ /g, '').replace(/−/g, '-').replace(/\\cdot/g, '*');
  const group = (from) => { let depth = 0; for (let i = from; i < text.length; i += 1) { if (text[i] === '{') depth += 1; if (text[i] === '}') { depth -= 1; if (!depth) return i; } } throw new Error(tex); };
  for (let at; (at = text.search(/\\d?frac\{/)) >= 0;) {
    const a = text.indexOf('{', at); const b = group(a); const c = group(b + 1);
    text = `${text.slice(0, at)}((${text.slice(a + 1, b)})/(${text.slice(b + 2, c)}))${text.slice(c + 1)}`;
  }
  for (let at; (at = text.search(/\\sqrt(\[3\])?\{/)) >= 0;) {
    const a = text.indexOf('{', at); const b = group(a);
    text = `${text.slice(0, at)}${text.slice(at).startsWith('\\sqrt[3]') ? 'C' : 'R'}(${text.slice(a + 1, b)})${text.slice(b + 1)}`;
  }
  return text.replace(/\{/g, '(').replace(/\}/g, ')').replace(/\s+/g, '').replace(/\|([^|]+)\|/g, 'U($1)')
    .replace(/(\d|\))(?=[a-zA-Z(])/g, '$1*').replace(/([a-z])(?=[a-z(])/g, '$1*').replace(/\^/g, '**').replace(/(^|[(=+])-(?=[(a-z])/g, '$1-1*');
};
const value = (code, given) => Function(...Object.keys(given), 'R', 'C', 'U', `return ${code}`)(...Object.values(given), Math.sqrt, Math.cbrt, Math.abs);
const same = (a, b) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
const right = (tex) => tex.slice(tex.indexOf('=') + 1); // the rule of "f(x)=..."
const at = (tex, given) => value(js(right(tex)), given);
/** Every whole number that makes the equation true, for each of the x-values tried. */
const roots = (tex, unknown, given = {}, probes = [{}], reach = 1500) => {
  const [l, r] = js(tex).split('='); const found = [];
  for (let n = -reach; n <= reach; n += 1) if (probes.every((probe) => same(value(l, { ...given, ...probe, [unknown]: n }), value(r, { ...given, ...probe, [unknown]: n })))) found.push(n);
  return found;
};
const one = (list) => { if (list.length !== 1) throw new Error(`not one answer: ${list}`); return list[0]; };
const top = (list) => Math.max(...list);
const X = [{ x: 1.5 }, { x: 2.25 }, { x: 3.7 }];
const nums = (text) => (text.replace(/−/g, '-').match(/-?\d+(\.\d+)?/g) || []).map(Number);
const pairs = (text) => [...text.matchAll(/\((-?\d+),(-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const slope = ([a, b], [c, d]) => (d - b) / (c - a);
const most = (test, from = 2000) => { for (let n = from; n >= -2000; n -= 1) if (test(n)) return n; throw new Error('none'); };
const least = (test) => { for (let n = -2000; n <= 2000; n += 1) if (test(n)) return n; throw new Error('none'); };
const truth = (tex, given) => value(js(tex.replace(/\\le(?![a-z])/g, '<=').replace(/\\ge(?![a-z])/g, '>=')), given);
const point = (m, given) => Object.fromEntries(['x', 'y'].map((name, i) => [name, given[i]]));
const residual = (m, q, ask) => { const x = Number(/x=(-?\d+)/.exec(q)[1]); return ask - at(m[0], { x }); };
const next = (values) => { const rows = [values]; while (rows.at(-1).length > 1) rows.push(rows.at(-1).slice(1).map((v, i) => v - rows.at(-1)[i])); return rows.slice(0, 3).reduce((sum, row) => sum + row.at(-1), 0); };
const vertexX = (rule) => { const f = (x) => value(js(rule), { x }); const a = (f(1) + f(-1)) / 2 - f(0); return -(f(1) - f(-1)) / 2 / (2 * a); };
const outs = (m) => m.filter((t) => /^[fP]\(\d\)=-?\d+$/.test(t)).map((t) => Number(right(t)));

// m = the pieces between $ signs, n = the numbers of the whole prompt in order, q = the prompt.
const WORK = {
  'A_10C_4': (m) => one(roots(m[0], 'k', {}, X)), 'A_10C_challenge_2': (m) => one(roots(m[1], 'c', {}, X)),
  'A_10E_3': (m) => one(roots(m[1], 'k', {}, X)), 'A_11B_5': (m) => one(roots(m[1], 'n', {}, X, 60)),
  'A_12A_challenge_1': (m) => pairs(m[0])[0][1], 'A_12B_1': (m) => at(m[0], { x: nums(m[1])[0] }),
  'A_12B_3': (m) => at(m[0], { n: nums(m[2])[0] }), 'A_12B_challenge_1': (m) => one(roots(`${right(m[0])}=${right(m[1])}`, 'k', { x: nums(m[1])[0] })),
  'A_12B_challenge_2': (m) => at(m[0], { x: nums(m[2])[0] }) + at(m[1], { x: nums(m[2])[0] }),
  'A_12B_cubic': (m) => at(m[0], { x: nums(m[1])[0] }), 'A_12B_square': (m) => at(m[0], { x: nums(m[1])[0] }),
  'A_12E_adv_1': (m) => top(roots(m[0], 'x', { A: nums(m[3])[0] })), 'A_12E_adv_4': (m) => top(roots(m[0], 'd', { I: nums(m[1])[0], k: nums(m[2])[0] })),
  'A_12E_adv_5': (m) => top(roots(m[0], 'v', { m: nums(m[1])[0], E: nums(m[2])[0] }).filter((v) => v > 0)),
  'A_12E_adv_challenge_1': (m) => { const [x, y] = pairs(m[1])[0]; return one(roots(m[0], 'h', { x, y }).filter((h) => h < x)); },
  'A_12E_challenge_2': (m) => one(roots(m[0], 'y', { x: nums(m[1])[0] })),
  'A_2B_5': (m) => one(roots(m[1], 'b', point(m, pairs(m[0])[0]))),
  'A_2C_5': (m) => { const [, , x1, , y1] = [0, 0, ...m[1].match(/-?\d+/g).map(Number).slice(0, 1), 0, Number(/g\(x\)&(-?\d+)/.exec(m[1])[1])]; return y1 - one([value(js(right(m[2]).replace('+b', '')), { x: x1 })]); },
  'A_2D_2': (m) => { const [x, y] = pairs(m[2])[0]; return y / x; },
  'A_2E_3': (m) => { const [p, r, s] = m.flatMap(pairs); return s[1] - slope(p, r) * s[0]; },
  'A_2E_8': (m) => { const [p, r, s] = m.flatMap(pairs); return s[0] - s[1] / slope(p, r); },
  'A_2G_3': (m) => slope(...m.flatMap(pairs)), 'A_3A_1': (m) => slope(...m.flatMap(pairs)), 'A_3A_5': (m) => slope(...m.flatMap(pairs)),
  'A_2H_6': (m) => most((y) => truth(m[0], { x: nums(m[3])[0], y })), 'A_2H_8': (m) => least((x) => truth(m[0], { y: nums(m[3])[0], x })),
  'A_3A_challenge_1': (m, n) => { const [B] = nums(js(m[0])); return -n[2] * B; },
  'A_3B_1': (m, n) => (n[2] - n[0]) / (n[3] - n[1]), 'A_3B_challenge_2': (m, n) => Math.abs(n[0] - n[1] / n[2]),
  'A_3B_psda_5': (m, n) => n[1] - n[0], 'A_3B_psda_ch2': (m, n) => n[0] / 10,
  'A_3C_1': (m) => at(m[0], { x: 0 }), 'A_3C_3': (m) => one(roots(`${right(m[0])}=0`, 'x')),
  'A_3D_challenge_1': (m) => { const [x, y] = pairs(m[0])[0]; return one(roots(m[1].replace(/\\le/, '='), 'k', { x, y })); },
  'A_3E_1': (m, n, q) => at(m[1], { x: 0 }) + Number(/upward (\d+)/.exec(q)[1]),
  'A_3E_4': (m) => nums(right(m[1]))[0] * (at(m[2], { x: 1 }) - at(m[2], { x: 0 })),
  'A_3E_challenge_2': (m) => { const [x, y] = m.flatMap(pairs)[0]; return y - at(m[2], { x }); },
  'A_3F_1': (m) => one(roots(`${right(m[0])}=${right(m[1])}`, 'x')), 'A_3G_4': (m) => pairs(m[0])[0][1],
  'A_3G_5': (m) => one(roots(`${right(m[0])}=${right(m[1])}`, 'x')), 'A2_3F_3': (m) => one(roots(`${right(m[0])}=${right(m[1])}`, 'x')),
  'A_4C_4': (m) => nums(m[2])[0] - at(m[0], { x: nums(m[1])[0] }),
  'A_4C_ch3': (m) => at(m[0], { x: nums(m[4])[0], m: one(roots(`${right(m[0])}=${right(m[1])}`, 'm', { x: nums(m[2])[0] })) }),
  'A_5A_1': (m) => one(roots(m[1], 'x')), 'A_5A_2': (m) => one(roots(m[0], 'x')), 'A_5A_4': (m) => one(roots(m[1], 'x')), 'A_5A_challenge_1': (m) => one(roots(m[0], 'x')),
  'A_5A_3': (m, n) => (n[2] - n[0]) / n[1], 'A_5A_challenge_2': (m, n) => (n[2] - n[0]) / (n[1] - n[3]),
  'A_5B_4': (m, n) => least((k) => n[0] + n[1] * k >= n[2]),
  'A_5B_5': (m) => one(roots(m[0].replace('\\le', '='), 'b', { x: nums(m[1])[0] })), 'A_5B_challenge_2': (m, n) => most((k) => n[1] + n[2] * k <= n[0]),
  'A_5C_1': (m) => grid(m[0], m[1])[0], 'A_5C_2': (m) => `(${grid(m[1], m[2]).join(',')})`, 'A_5C_4': (m) => grid(m[0], m[1])[1],
  'A_5C_3': (m, n) => (n[3] - n[2] * n[0]) / (n[1] - n[2]), 'A_5C_challenge_2': (m, n) => n[2] * (n[3] - n[0]) / (n[1] - n[0]),
  'A_6B_challenge_challenge-recover': (m) => { const [x, y] = pairs(m[1])[0]; return one(roots(`${right(m[0])}=${y}`, 'k', { x })); },
  'A_6B_challenge_challenge-standard': (m) => one(roots(`${right(m[0])}=${right(m[1])}`, 'h', {}, X)),
  'A_6B_standard': (m) => (at(m[0], { x: 1 }) - at(m[0], { x: -1 })) / 2,
  'A_6B_vertex-form-leading': (m) => { const [x, y] = pairs(m[1])[0]; return one(roots(m[0], 'a', { x, y })); },
  'A_6C_challenge_challenge-axis': (m, n) => (n[0] + n[1]) / 2, 'A_6C_challenge_challenge-scale': (m, n) => n[2] / (n[0] * n[1]),
  'A_6C_leading': (m) => { const [x, y] = pairs(m[1])[0]; return one(roots(`${right(m[0])}=${y}`, 'a', { x })); },
  'A_6C_standard': (m, n) => -(n[1] + n[2]), 'A_7A_challenge_challenge-feature': (m) => at(m[0], { x: vertexX(right(m[0])) }),
  'A_7A_challenge_challenge-max': (m) => at(m[0], { x: vertexX(right(m[0])) }), 'A_7A_minimum': (m) => at(m[0], { x: vertexX(right(m[0])) }),
  'A_7A_challenge_challenge-vertex': (m) => vertexX(right(m[0])), 'A_7B_challenge': (m, n) => -(n.at(-2) + n.at(-1)),
  'A_7B_product': (m) => { const f = (x) => value(js(m[0]), { x }); const z = [...Array(60).keys()].filter((x) => same(f(x), 0)); return z[0] * z.at(-1); },
  'A_7B_sum': (m) => { const f = (x) => value(js(m[0]), { x }); const z = [...Array(60).keys()].filter((x) => same(f(x), 0)); return z[0] + z.at(-1); },
  'A_7C_challenge': (m) => { const [p, r] = m.flatMap(pairs); return one(roots(m[0], 'p', {}, [{ x: p[0], y: p[1] }, { x: r[0], y: r[1] }])); },
  'A_7C_vertical': (m) => vertexX(right(m[0])), 'A_8A_challenge': (m, n) => top(roots(`w(w+${n[1]})=${n[0]}`, 'w')),
  'A_8A_double': (m) => one(roots(m[0], 'x')), 'A_8A_quadratic-formula': (m) => top(roots(m[0], 'x')), 'A_8A_solve-square': (m) => top(roots(m[0], 'x')),
  'A_8B_4': (m) => nums(m[2])[0] - at(m[0], { x: nums(m[1])[0] }), 'A_9E_4': (m) => nums(m[2])[0] - at(m[0], { x: nums(m[1])[0] }),
  'A_8B_5': (m) => next(outs(m)), 'A_8B_ch2': (m, n) => Math.abs(n[3] - n[1]) - Math.abs(n[2] - n[1]),
  'A_8B_ch3': (m) => at(m[0], { x: nums(m[3])[0], a: one(roots(`${right(m[0])}=${right(m[1])}`, 'a', { x: nums(m[2])[0] })) }),
  'A_9B_decay': (m) => (1 - at(m[0], { t: 1 }) / at(m[0], { t: 0 })) * 100,
  'A_9B_recover-factor': (m) => top(roots(`${right(m[2])}=${right(m[1])}`, 'b', { x: 2 })), 'A_9B_recover-initial': (m) => one(roots(`${right(m[0])}=${right(m[1])}`, 'a', { x: nums(m[1])[0] })),
  'A_9C_factor-from': (m) => nums(right(m[1]))[0] / nums(right(m[0]))[0], 'A_9C_initial': (m) => one(roots(`${right(m[0])}=${right(m[1])}`, 'a', { t: nums(m[1])[0] })),
  'A_9D_point': (m, n) => at(m[1], { x: n[0] }), 'A_9E_5': (m) => { const v = outs(m); return v.at(-1) * v[1] / v[0]; },
  'A_9E_ch2': (m, n) => Math.abs(value(js(m[2]), {}) - n.at(-1)) - Math.abs(value(js(m[1]), {}) - n.at(-1)),
  'A_9E_ch3': (m, n) => { const b = (n[2] / n[0]) ** (1 / (n[3] - n[1])); return Math.round(n[2] * Math.round(b) ** (n[5] - n[3])); },
  'A2_2A_absolute': (m) => top(ends(m[1]).map(Math.abs)), 'A2_2A_cubic': (m) => top(ends(m[1]).map((x) => x ** 3)),
  'A2_2A_reciprocal': (m) => Math.min(...ends(m[1]).map((x) => at(m[0], { x }))),
  'A2_3C_challenge': (m) => one(roots(`${right(m[0])}=${right(m[1])}`, 'x').filter((x) => x !== nums(m[2])[0])),
  'A2_3C_nonzero': (m) => one(roots(`${right(m[0])}=${right(m[1])}`, 'x').filter(Boolean)), 'A2_3C_two': (m) => top(roots(`${right(m[0])}=${right(m[1])}`, 'x')),
  'A2_3F_2': (m) => most((y) => truth(m[1], { y }) && truth(m[2], { y })), 'A2_3F_5': (m) => most((x) => truth(m[2], { x, y: 0 })),
  'A2_3F_challenge_2': (m, n) => most((y) => [m[1], m[2]].every((t) => truth(t, { x: n[0], y }))), 'A2_3F_challenge_3': (m) => grid(m[2].replace('\\le', '='), m[3].replace('\\le', '='))[1],
  'A2_3G_challenge_1': (m) => { const [x, y] = pairs(m[0])[0]; return least((k) => truth(m[1], { x, y, k })); },
  'A2_3G_challenge_2': (m) => { const [a, b] = nums(m[1]); return [...Array(60)].filter((_, i) => i - 30 > a && i - 30 <= b).length; },
  'A2_3G_challenge_3': (m, n) => most((x) => x + n[0] <= n[1] && n[3] * x + n[4] * n[0] <= n[2]),
  'A2_4A_challenge-context': (m) => { const v = outs(m); v.push(next(v)); return next(v); },
  'A2_4A_challenge-predict': (m) => next(m.flatMap(pairs).map(([, y]) => y)), 'A2_4A_challenge-second': (m) => { const [a, b, c] = outs(m); return (c - 2 * b + a) / 2; },
  'A2_4A_leading': (m) => { const [, , [x, y]] = m.flatMap(pairs); return y / value(js(right(m[3]).replace(/^a/, '')), { x }); },
  'A2_4D_minimum': (m) => at(m[0], { x: vertexX(right(m[0])) }), 'A2_4D_recover-horizontal': (m) => one(roots(`${m[0]}=${m[1]}`, 'h', {}, X)), 'A2_4D_recover-vertical': (m) => one(roots(`${m[0]}=${m[1]}`, 'k', {}, X)),
  ...Object.fromEntries(['A2_4F_basic', 'A2_4F_challenge', 'A2_4F_translated', 'A2_6B_1', 'A2_6B_4', 'A2_6B_challenge_3', 'A2_6I_1', 'A2_6I_2', 'A2_6I_challenge_1'].map((id) => [id, (m) => one(roots(m[0], 'x', {}, [{}], 5000))])),
  ...Object.fromEntries(['A2_5D_same', 'A2_5D_scaled'].map((id) => [id, (m) => one(roots(m[0], 'x', {}, [{}], 15))])),
  // Both sides are tiny for negative x, so their logarithms are compared.
  'A2_5D_linear': (m) => { const [l, r] = js(m[0]).split('='); return one([...Array(41).keys()].map((i) => i - 20).filter((x) => same(Math.log(value(l, { x })), Math.log(value(r, { x }))))); },
  'A2_5D_growth': (m) => one(roots(`${right(m[0])}=${right(m[2])}`, 't', {}, [{}], 15)),
  'A2_6E_challenge': (m) => one(roots(m[0], 'k', {}, [{ x: nums(m[1])[0] }, { x: nums(m[2])[0] }])), 'A2_6E_greater': (m) => top(roots(m[0], 'x')), 'A2_6E_measurement': (m) => top(roots(m[1], 'm')),
  'A2_6F_challenge': (m) => least((k) => truth(m[1], { x: nums(m[0])[0], k })), 'A2_6F_greatest': (m) => most((x) => truth(m[0], { x })), 'A2_6F_integer': (m) => [...Array(200)].filter((_, i) => truth(m[1], { x: i - 100 })).length,
  'A2_6F_tolerance': (m, n) => n[0] + n[1], 'A2_6G_point': (m) => at(m[0], { x: nums(m[1])[0] }), 'A2_6G_y-intercept': (m) => at(m[0], { x: 0 }),
  'A2_6I_challenge_2': (m) => one(roots(m[0], 'k', { x: nums(m[1])[0] })), 'A2_6J_challenge_2': (m) => nums(m[1])[0], 'A2_6J_challenge_3': (m) => one(roots(m[0], 'x')),
  'A2_6L_constant': (m, n) => n[0] * n[1], 'A2_6L_evaluate': (m) => at(m[0], { x: nums(m[1])[0] }), 'A2_6L_product': (m) => one(roots(`${right(m[0])}=${right(m[1])}`, 'k', { x: nums(m[1])[0] })),
  'A2_7B_cubic': (m) => one(roots(m[1], 'k', {}, X)), 'A2_7C_challenge': (m) => one(roots(m[1], 'k', {}, X)), 'A2_7C_dividend': (m) => one(roots(m[1], 'k', {}, X)), 'A2_7E_cube': (m) => one(roots(m[0], 'k', {}, X)),
  'A2_7D_challenge': (m) => one(roots(`${right(m[0])}=0`, 'k', { x: -nums(m[1])[0] })), 'A2_7D_parameter': (m) => one(roots(`${right(m[0])}=0`, 'k', { x: -nums(m[1])[0] })),
  'A2_7G_3': (m) => value(js(m[1]), { x: nums(m[2])[0] }), 'A2_8C_1': (m, n) => at(m[0], { t: n.at(-1) }), 'A2_8C_3': (m) => at(m[0], { t: nums(m[1])[0] }),
  'A2_8C_4': (m) => at(m[1], { x: nums(m[2])[0] }) - at(m[0], { x: nums(m[2])[0] }),
  'native_1vd_1': (m, n) => n.reduce((a, b) => a + b) / n.length, 'native_1vd_ch1': (m, n) => (n[0] * n[1] + n[2] * n[3]) / (n[1] + n[3]),
  'native_circles_2': (m, n) => Math.hypot(n[0], n[1]), 'native_circles_ch1': (m) => one(roots(`${m[0]}=2(${m[1]})`, 'x')),
  'native_circles_ch3': (m) => { const f = (x, y) => value(js(m[0]).split('=')[0], { x, y }); const D = (f(1, 0) - f(-1, 0)) / 2; const F = (f(0, 1) - f(0, -1)) / 2; return Math.sqrt(D * D / 4 + F * F / 4 - f(0, 0)); },
  'native_inf_4': (m, n) => n[0] * n[1] / 100, 'native_inf_ch1': (m, n) => (n[3] - n[2]) / 2 - (n[1] - n[0]) / 2,
  'native_linesAnglesTriangles_2': (m) => one(roots(`${m[0]}=${m[1]}`, 'x')), 'native_linesAnglesTriangles_ch1': (m) => one(roots(`${m[0]}+${m[1]}=180`, 'x')),
  'native_prob_ch1': (m, n) => `${n[1] + n[2] - n[3]}/${n[0]}`, 'native_rightTrig_1': (m, n) => Math.hypot(n[0], n[1]),
  // Short leg s: hypotenuse of 45-45-90 is sqrt(s^2+s^2); the longer leg of 30-60-90 is sqrt((2s)^2-s^2).
  'native_rightTrig_2': (m, n, q) => { const s = Number(/length (\d+)/.exec(q)[1]); return Math.sqrt(2 * s * s) / Math.SQRT2; }, 'native_rightTrig_3': (m, n, q) => { const s = Number(/length (\d+)/.exec(q)[1]); return Math.sqrt(4 * s * s - s * s) / Math.sqrt(3); },
  'native_rru_1': (m, n) => n[0] * n[2] / n[1], 'native_rru_3': (m, n) => n[0] * 12, 'native_rru_5': (m, n) => n[0] / n[1],
};
function grid(first, second) { for (let x = -60; x <= 60; x += 1) for (let y = -60; y <= 60; y += 1) if ([first, second].every((t) => { const [l, r] = js(t).split('='); return same(value(l, { x, y }), value(r, { x, y })); })) return [x, y]; throw new Error('no point'); }
function ends(tex) { return tex.split(/\\le\s*x\s*\\le/).map(Number); }

const reduce = (text) => { const m = /^(-?\d+)\/(\d+)$/.exec(text); return m ? Number(m[1]) / Number(m[2]) : Number(text); };
let checked = 0; const wrong = []; const unused = new Set(Object.keys(WORK));
JSON.parse(readFileSync(new URL('../../seed/pathQuestionBank/digitalSAT_pathQuestionBank_seed.json', import.meta.url), 'utf8')).documents.filter((family) => !isChoiceOnlyPathQuestion(family)).forEach((family) => {
  const id = family.id.replace('mm_sat_', '');
  const key = Object.keys(WORK).filter((name) => id === name || (id.startsWith(name) && /[_-]/.test(id[name.length]))).sort((a, b) => b.length - a.length)[0];
  if (!key) { wrong.push(`${id}: no working`); return; }
  unused.delete(key);
  for (let seed = 0; seed < DRAWS; seed += 1) {
    const { question } = generatePathInstanceWithRetries(family, `solve-${seed}`, 4);
    const q = question.prompt; const m = [...q.matchAll(/\$([^$]+)\$/g)].map((hit) => hit[1]);
    let mine; try { mine = WORK[key](m, nums(q), q); } catch (error) { mine = `(${error.message})`; }
    const { expected } = question.responseFields[0]; checked += 1;
    if (!(String(mine) === String(expected) || same(reduce(String(mine)), reduce(String(expected))))) { wrong.push(`${id}: worked ${mine}, key ${expected}: ${q.slice(0, 200)}`); break; }
  }
});
console.log(`${checked} questions worked; ${wrong.length} families to look at${unused.size ? `; unused: ${[...unused]}` : ''}`);
wrong.forEach((line) => console.log(line));
