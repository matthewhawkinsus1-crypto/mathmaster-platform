// Row T1, the data-only repair tried in memory on every version that has a factored form: `accepted` lists it; nothing else may become right.
import { issue, factoredOut, part, versionsOf, seed } from './secure-test.mjs';
const tex = (t) => t.replace(/sqrt\((\d+)\)/g, '\\sqrt{$1}'); const br = (t) => `\\left(${tex(t)}\\right)`;
const spellings = (f) => (f.over ? [f.inner, f.swapped].flatMap((x) => [`\\frac{${f.front}${br(x)}}{${f.over}}`, `${f.front}\\frac{${br(x)}}{${f.over}}`, `${f.front}\\frac{${tex(x)}}{${f.over}}`, `\\frac{${f.front}}{${f.over}}${br(x)}`]) : [f.inner, f.swapped].map((x) => `${f.front}${br(x)}`));
const flip = (f) => { const neg = (t) => t.replace(/^(?![+-])/, '+').replace(/[+-](?=\d|sqrt)/g, (c) => (c === '+' ? '-' : '+')).replace(/^\+/, ''); return { ...f, front: String(f.front).startsWith('-') ? (f.front === '-' ? '' : f.front.slice(1)) : `-${f.front}`, inner: neg(f.inner), swapped: neg(f.swapped) }; };
for (const id of ['a2h_pr_rationalize_binomial', 'a2h_pr_rationalize_ratio', 'a2h_pr_multiply_radicals', 'a2h_pr_square_radical_binomial']) {
  const doc = seed('algebra2_honors_polynomials_radicals_test.json').find((d) => d.id === id); const n = { versions: 0, withDenominator: 0, before: 0, after: 0, tried: 0, signMoved: 0, signTried: 0, loosened: 0, wrongTried: 0 }; const bad = [];
  for (const q of versionsOf(doc)) { const f = factoredOut(q.responseFields[0].expected); if (!f || (!f.common && !f.front)) continue; n.versions += 1; if (f.over) n.withDenominator += 1; const forms = spellings(f); const item = await issue({ ...q, responseFields: q.responseFields.map((x) => ({ ...x, accepted: forms })) }); const old = await issue(q);
    for (const form of forms) { n.tried += 1; if (await part(q, 'answer', form, old)) n.before += 1; if (await part(q, 'answer', form, item)) n.after += 1; else bad.push(form); }
    for (const form of spellings(flip(f)).slice(0, 2)) { n.signTried += 1; if (await part(q, 'answer', form, item)) n.signMoved += 1; }
    const asked = /\$(.+)\$/.exec(q.prompt)[1].replace(/\\dfrac/g, '\\frac'); const k = String(f.front); const wrong = [asked, `${k}${br(f.inner)}${f.over ? '' : '+1'}`, f.over ? `\\frac{${2 * Number(k === '-' ? -1 : k)}${br(f.inner)}}{${2 * Number(f.over)}}` : `${br(f.inner)}`, f.over ? `\\frac{${k}${br(f.inner)}}{${Number(f.over) + 1}}` : `${2 * Number(k === '-' ? -1 : k)}${br(f.inner)}`, tex(f.inner)];
    for (const form of wrong) { if (await part(q, 'answer', form, old)) continue; n.wrongTried += 1; if (await part(q, 'answer', form, item)) { n.loosened += 1; bad.push(`LOOSENED ${form} (key ${f.key})`); } } }
  console.log(id, JSON.stringify(n), [...new Set(bad)].slice(0, 6).join(' ; '));
}
