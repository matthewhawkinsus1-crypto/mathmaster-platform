// The slips typed key by key into the product's own math editor (tests/browser/answerRoundTrip.html), then graded as sent.
//   npx vite --port 5199 --strictPort &   (in MM_ROOT)     `~` is the right-arrow key.
import { authored, boxes, drawn, keysOf, tryBox, verdictText } from './lib.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const I = 'T1_L3_Modeling_and_Solving_Linear_Inequalities'; const S = 'T2_L2_Solving_Systems_by_Substitution'; const RF = '2_Remainder_and_Factor_Theorems_Honors'; const N1 = 'L1_nth_Roots'; const N2 = 'L2_Operations_with_Radical_Expressions'; const D2 = 'District_DOL2_Absolute_Value_and_3x3_Systems_Review';
const tries = [
  [5, I, 'm3l3-dol-2', 'solution', ['m>175', '6000-16m<3200']], [5, I, 'm3l3-pr-11', 'fix', ['-3x+4>19']], [5, I, 'm3l3-pr-5', 'solution', ['180+20b<=1500']],
  [6, 'T1_L1-2_Properties_of_Integer_Exponents', 'm4t1l1-dol-3', 'zero', ['8x^0']], [6, 'T1_L4_Rewriting_Square_Roots_Honors', 'm4t1l4h-wu-1', 'square', ['10^2']], [6, N2, 'a2r2-wu-3', 'binomials', ['(x+8)(x-8)']], [6, N1, 'a2r1-cw-11', 'radicand', ['8a^2~*18a^2']],
  [8, '4_Rational_Exponents', 're-p-11', 'b', ['6^1/2', '6^(1/2)', 'sqrt6']], [8, 'L3_Rational_Exponents', 'a2r3-cw-9', 'simplified', ['(y+2sqrty~+1)/(y-1)']], [9, N2, 'a2r2-dol-3', 'simplified', ['(5(5+sqrt11~))/14', '(25+5sqrt11~)/14']],
  [10, D2, 'dol2r-cw-5', 'eqB', ['|x+2|~=5', '|2+x|~=5']], [11, S, 'm3t2l2-cw-12', 'fees', ['7x+5y=2768', '7x+5y=2,768']], [12, 'T2_L5_Systems_of_Linear_Inequalities', 'm3t2l5-cw-2', 'm2', ['375', '375 dollars', '$375']], [12, 'Algebra1_DOL5_Review', 'dol5-review-q13', null, ['KEY months']],
  [13, 'T2_L1_Solving_Systems_by_Graphing', 'm3t2l1-pr-4', 'b1', ['(0,-5)', '-5']], [14, RF, 'rfh-cw-10', 'big', ['(2+sqrt12~)/2', '1+sqrt3']], [15, RF, 'rfh-cw-4', 'quotient', ['(2x-1)(x+2)']], [17, 'Algebra1_DOL5_Review', 'dol5-review-q02', 'function', ['5x+y=-2']], [18, I, 'm3l3-cw-8', 'b', ['0<=b<540']], [20, `${I}_Honors`, 'm3l3h-pr-12', 'sol', ['0<x<=8']],
];
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
await page.goto(`${process.env.AUDIT_ORIGIN || 'http://localhost:5199'}/tests/browser/answerRoundTrip.html`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => typeof window.__mmSetProfile === 'function');
for (const [row, name, id, boxId, values] of tries) {
  const question = drawn(authored(name, id)); const field = boxId ? boxes(question).find((box) => box.id === boxId) : boxes(question).find((box) => box.inputProfile === 'number');
  for (const wanted of values) {
    const value = wanted.replace('KEY', keysOf(question)[field.id]);
    await page.evaluate((profile) => { window.__mmSetProfile(profile); }, field.inputProfile || 'expression');
    await page.evaluate(() => window.__mmReset()); await page.waitForTimeout(150);
    await page.click('math-field'); 
    for (const ch of value) { if (ch === '~') await page.keyboard.press('ArrowRight'); else if (ch === '|') await page.keyboard.press('Shift+Backslash'); else await page.keyboard.type(ch, { delay: 15 }); }
    await page.waitForTimeout(150);
    const sent = await page.evaluate(() => window.__mmValue());
    console.log(`${row} | ${id} ${field.id} | typed ${value} | sent ${sent} | ${sent ? verdictText(tryBox(question, field.id, sent)) : 'NOTHING SENT'}`);
  }
}
await browser.close();
