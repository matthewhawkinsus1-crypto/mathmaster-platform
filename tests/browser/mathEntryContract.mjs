// THE MATH-ENTRY CONTRACT, TYPED ON A REAL KEYBOARD INTO REAL MATHLIVE.
//
//   npx vite --port 5199 --strictPort &
//   node tests/browser/mathEntryContract.mjs
//
// Characters typed into a math field build the expression the same characters
// mean as written text — the reading every MathMaster grader applies
// (src/platform/math/typedFractionEntry.js, typedRootEntry.js). PQ-040:
// `y=-2/3x+4` used to become −2/(3x + 4); F-RADICAL-TYPING: `y^4sqrt(x)/x^4`
// became y⁴√(x/x⁴). The unit tests drive the state machines with what MathLive
// reports; this proves the real MathLive 0.110 agrees, through the real
// MathInput and the real calculator, and grades typed radicals — and the
// spellings the graders used to refuse (grader spellings, 2026-11) — with the
// shared grader. Exits non-zero on any mismatch.

import { readFileSync } from 'node:fs';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { gradeMultiAnswerResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import '../../functions/shared/formSpecificFieldGrading.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://localhost:5199';

// [typed, latex MathInput must hold]
const ANSWER_CASES = [
  // PQ-040 and its family: a term after a numeric denominator starts after it.
  ['y=-2/3x+4', 'y=-\\frac23x+4'],
  ['3/4x+2', '\\frac34x+2'],
  ['y<2/3x-1', 'y<\\frac23x-1'],
  ['(1/2,3)', '\\left(\\frac12,3\\right)'],
  ['12/0.5x', '\\frac{12}{0.5}x'],
  ['1/-2x', '\\frac{1}{-2}x'],
  ['y=-2/3x+4/5', 'y=-\\frac23x+\\frac45'],
  // R-11: an opening bracket after a number denominator is a factor —
  // point-slope with a fractional slope, not −1/(2(x − 6)).
  ['y-2=-1/2(x-6)', 'y-2=-\\frac12\\left(x-6\\right)'],
  ['3/4(x+8)', '\\frac34\\left(x+8\\right)'],
  // A denominator the student is building on purpose is untouched.
  ['1/x-2', '\\frac{1}{x-2}'],
  ['1/(2x)', '\\frac{1}{\\left(2x\\right)}'],
  ['1/(x-6)', '\\frac{1}{\\left(x-6\\right)}'],
  ['1/2^3', '\\frac{1}{2^3}'],
  ['a/b+c', '\\frac{a}{b+c}'],
  // Nothing before the slash: the caret is in the numerator, never rewritten.
  ['/2x', '\\frac{2x}{\\placeholder{}}'],
  // A second slash nests rather than leaving an empty fraction.
  ['2/3/4', '\\frac{2}{\\frac34}'],
  // GR33: a space after a whole number, then digits and a slash, is a mixed
  // number: 3 1/2 is 3½, not 31/2. Anything else after the space joins as
  // before, so 12 345 and 3 x are unchanged.
  ['3 1/2', '3\\frac12'],
  ['y=2 3/4', 'y=2\\frac34'],
  ['12 34/5', '12\\frac{34}{5}'],
  ['-3 1/2', '-3\\frac12'],
  ['3 1/2x', '3\\frac12x'],
  ['12 345', '12345'],
  ['3 x', '3x'],
  ['3.5 1/2', '\\frac{3.51}{2}'],
  // F-RADICAL-TYPING (typedRootEntry.js): the walkthrough's three spellings.
  // A space straight after `sqrt` keeps the root open; the `)` that matches
  // the bracket typed after it closes the root, so `/` comes after the root.
  ['x^3 sqrt x', 'x^3\\sqrt{x}'],
  ['y^4sqrt(x)/x^4', '\\frac{y^4\\sqrt{\\left(x\\right)}}{x^4}'],
  ['(y^4 sqrt(x))/(x^4)', '\\frac{\\left(y^4\\sqrt{\\left(x\\right)}\\right)}{\\left(x^4\\right)}'],
  ['sqrt(x)sqrt(y)', '\\sqrt{\\left(x\\right)}\\sqrt{\\left(y\\right)}'],
  ['y=sqrt(x)+1', 'y=\\sqrt{\\left(x\\right)}+1'],
  ['sqrt (x)', '\\sqrt{\\left(x\\right)}'],
  ['cbrt 8', '\\sqrt[3]{8}'],
  // A space inside the root's bracket stays there; brackets inside are
  // counted; a `)` typed in a power first climbs back to the bracket.
  ['sqrt(x +1)/2', '\\frac{\\sqrt{\\left(x+1\\right)}}{2}'],
  ['sqrt((x+1)/2)', '\\sqrt{\\left(\\frac{\\left(x+1\\right)}{2}\\right)}'],
  ['sqrt(x^n)/2', '\\frac{\\sqrt{\\left(x^{n}\\right)}}{2}'],
  ['1/sqrt(2) + 1', '\\frac{1}{\\sqrt{\\left(2\\right)}}+1'],
  ['cbrt(6x^2)/(3x)', '\\frac{\\sqrt[3]{\\left(6x^2\\right)}}{\\left(3x\\right)}'],
  // A key the rule does not follow (Backspace) leaves the field exactly as
  // MathLive builds it: the old behaviour, and never a stray bracket.
  ['sqrt(x+2{Backspace}1)/2', '\\sqrt{\\frac{\\left(x+1\\right)}{2}}'],
  // TYPING SHORTCUTS (classroom faults CF1, platform/math/mathInlineShortcuts.js):
  // a variable typed twice stays two letters, + then - stays two signs, and
  // one Backspace takes back one character. MathLive's xx → × and +- → ± took
  // both characters, and one Backspace removed the symbol and both with it.
  ['2xx', '2xx'],
  ['x+-3', 'x+-3'],
  ['2xx{Backspace}', '2x'],
  ['x+-{Backspace}', 'x+'],
  // The shortcuts the owner kept (2026-12-18). * and pi still turn into the
  // symbol. <=, >= and != are MathLive shortcuts too, but in MathInput they
  // have never fired: typing = leaves every group (leaveAllGroups, below),
  // and MathLive drops its shortcut buffer on any command. So they stay as
  // typed, as on main, and every grader reads <= as ≤ (answerEquivalence.mjs
  // normalizeAnswer). Pinned so that a change to either is seen.
  ['x<=3', 'x<=3'],
  ['x>=3', 'x>=3'],
  ['x!=3', 'x!=3'],
  ['3*4', '3\\cdot4'],
  ['2pi', '2\\pi'],
  // TWO-DIGIT EXPONENTS (typedExponentEntry.js; audits of #702, #714): a run
  // of digits after `^` is the exponent, x¹⁰ and never x¹0, and a bracket
  // typed straight after `^` is the exponent's own: not drawn, and its `)`
  // leaves the power. One digit still leaves at once, so x^2y is x²y.
  ['x^10', 'x^{10}'],
  ['x^(10)', 'x^{10}'],
  ['x^10+1', 'x^{10}+1'],
  ['x^(10)+1', 'x^{10}+1'],
  ['4a^14b^3', '4a^{14}b^3'],
  ['-30c^13', '-30c^{13}'],
  ['2^10x', '2^{10}x'],
  ['x^100', 'x^{100}'],
  ['x^(n+1)+2', 'x^{n+1}+2'],
  ['x^(-4)', 'x^{-4}'],
  ['x^( 10 )', 'x^{10}'],
  ['x^(2(n+1))-1', 'x^{2\\left(n+1\\right)}-1'],
  ['x^(1/2)+x', 'x^{\\frac12}+x'],
  ['(x+1)^(10)', '\\left(x+1\\right)^{10}'],
  ['x^2', 'x^2'],
  ['x^2y', 'x^2y'],
  ['x^-4', 'x^{-4}'],
  ['3x^2+5x', '3x^2+5x'],
  // A key the rule does not follow ends it: the next digit goes after the power.
  ['x^1{ArrowRight}0', 'x^10'],
  // Inside a typed root the root still ends at its own `)` (PR #724 review):
  // sqrt(x^10)/2 is √(x¹⁰)/2, as sqrt(x^2)/2 is √(x²)/2.
  ['sqrt(x^10)/2', '\\frac{\\sqrt{\\left(x^{10}\\right)}}{2}'],
  ['sqrt(x^(10))/2', '\\frac{\\sqrt{\\left(x^{10}\\right)}}{2}'],
  ['y^4sqrt(x^10)/x^4', '\\frac{y^4\\sqrt{\\left(x^{10}\\right)}}{x^4}'],
  ['cbrt(x^12)/3', '\\frac{\\sqrt[3]{\\left(x^{12}\\right)}}{3}'],
  ['1/x^10+1', '\\frac{1}{x^{10}+1}'],
  ['x^10/2', '\\frac{x^{10}}{2}'],
  // A list in brackets keeps what is typed after a space (typedSetEntry.js).
  ['(3, 1/2)', '\\left(3,\\frac12\\right)'],
  ['(x + 1/2)', '\\left(x+\\frac12\\right)'],
  // A space after a finished item still closes a bracket nobody closes.
  ['(1,2 ,(3,4', '\\left(1,2\\right),\\left(3,4\\right)'],
  ['(1, 2 , (3, 4', '\\left(1,2\\right),\\left(3,4\\right)'],
  ['(-3,1 U (2,5', '\\left(-3,1\\right)U\\left(2,5\\right)'],
  // Absolute value bars typed with spaces (audit ten, 2026-12-23): the space
  // after the x left them, and the closing bar opened an empty pair.
  ['y = 2|x - 3| + 4', 'y=2\\left|x-3\\right|+4'],
  ['|T - 37| = 3', '\\left|T-37\\right|=3'],
  ['| x + 1 |', '\\left|x+1\\right|'],
  ['|x- 3|^2', '\\left|x-3\\right|^2'],
  ['|x - 1/2|', '\\left|x-\\frac12\\right|'],
  ['|x - y| - |z + 1|', '\\left|x-y\\right|-\\left|z+1\\right|'],
  ['(| x - 3 |, 1)', '\\left(\\left|x-3\\right|,1\\right)'],
  ['|x + 1| |x - 2|', '\\left|x+1\\right|\\left|x-2\\right|'],
  // One bar more, straight after an item: the space had closed the first pair.
  ['|x + 2|y|', '\\left|x\\right|+2\\left|y\\right|'],
  ['2|x + 3|y| = 6', '2\\left|x\\right|+3\\left|y\\right|=6'],
  ['|x + (2|y|)', '\\left|x\\right|+\\left(2\\left|y\\right|\\right)'],
  // But not after an operator or a power: these are two whole absolute values.
  ['3|x + 1| - 2|y - 4|', '3\\left|x+1\\right|-2\\left|y-4\\right|'],
  ['|x + 1|^2|y|', '\\left|x+1\\right|^2\\left|y\\right|'],
  // Bars left with a space on purpose, and never closed, stay left.
  ['|x +3', '\\left|x\\right|+3'],
  ['|x + |y - 2|', '\\left|x\\right|+\\left|y-2\\right|'],
];

// A set typed the way the box shows it, with spaces and with fractions, powers
// and roots in it, is held as one set and marked right; a set with a wrong
// member stays wrong (polish row 533). [key, typed, latex held, right? or null]
const SET_ANSWERS = [
  ['{3,1/2,-2}', '{3, 1/2, -2}', '\\left\\lbrace3,\\frac12,-2\\right\\rbrace', true],
  ['{3,1/2,-2}', '{3,1/2,-2}', '\\left\\lbrace3,\\frac12,-2\\right\\rbrace', true],
  ['{3,1/2,-2}', '{3, -2, 1/2}', '\\left\\lbrace3,-2,\\frac12\\right\\rbrace', true],
  ['{3,1/2,-2}', '{3,-2,1/2}', '\\left\\lbrace3,-2,\\frac12\\right\\rbrace', true],
  ['{3,1/2,-2}', '{ 3 , 1/2 , -2 }', '\\left\\lbrace3,\\frac12,-2\\right\\rbrace', true],
  ['{3,1/2,-2}', '{3, 1/2, 2}', '\\left\\lbrace3,\\frac12,2\\right\\rbrace', false],
  ['{3,1/2,-2}', '{3, 12, -2}', '\\left\\lbrace3,12,-2\\right\\rbrace', false],
  ['{1/2}', '{1/2}', '\\left\\lbrace\\frac12\\right\\rbrace', true],
  ['{3,-2,1}', '{3, -2, 1}', '\\left\\lbrace3,-2,1\\right\\rbrace', true],
  ['{1,1/x}', '{1, 1/x}', '\\left\\lbrace1,\\frac{1}{x}\\right\\rbrace', true],
  ['{1,sqrt(2)}', '{1, sqrt 2}', '\\left\\lbrace1,\\sqrt2\\right\\rbrace', true],
  // An absolute value in a set, and the bar of a rule, which is not one.
  ['{1,|x+1|}', '{1, |x+1|}', '\\left\\lbrace1,\\left|x+1\\right|\\right\\rbrace', true],
  ['{1,|x+1|}', '{1,|x + 1|}', '\\left\\lbrace1,\\left|x+1\\right|\\right\\rbrace', true],
  ['{2|x|,1}', '{2|x|, 1}', '\\left\\lbrace2\\left|x\\right|,1\\right\\rbrace', true],
  ['{x|x|,2}', '{x |x|, 2}', '\\left\\lbrace x\\left|x\\right|,2\\right\\rbrace', true],
  ['{1,x}', '{x | x > 3|x|}', '\\left\\lbrace x\\,\\middle{\\vert}\\,x>3\\left|x\\right|\\right\\rbrace', false],
  ['{1,x}', '{(x,2)|x>1}', '\\left\\lbrace\\left(x,2\\right)\\,\\middle{\\vert}\\,x>1\\right\\rbrace', false],
  ['{1,x}', '{x | 2|x| > 3}', '\\left\\lbrace x\\,\\middle{\\vert}\\,2\\left|x\\right|>3\\right\\rbrace', false],
  ['{1,x}', '{n | n in Z|}', '\\left\\lbrace n\\,\\middle{\\vert}\\,n\\in Z\\,\\middle{\\vert}\\,\\right\\rbrace', false],
  ['{1,x}', '{x^2|x>1}', '\\left\\lbrace x^2\\,\\middle{\\vert}\\,x>1\\right\\rbrace', false],
  ['{1,x}', '{x+1|x>3}', '\\left\\lbrace x+1\\,\\middle{\\vert}\\,x>3\\right\\rbrace', false],
  ['{1,x}', '{x | |x| > 3}', '\\left\\lbrace x\\,\\middle{\\vert}\\,\\left|x\\right|>3\\right\\rbrace', false],
  // A mixed number in a set is one number (GR33), not 31/2. What the box holds:
  // the set's marking does not read a mixed number yet.
  ['{3 1/2,1}', '{3 1/2, 1}', '\\left\\lbrace3\\frac12,1\\right\\rbrace', null],
  ['{3 1/2,1}', '{1, 3 1/2}', '\\left\\lbrace1,3\\frac12\\right\\rbrace', null],
  // Brackets inside a set, with spaces, and points left open by a space
  // (audit ten, 2026-12-23).
  ['{2(x+1),3}', '{3, 2(x +1)}', '\\left\\lbrace3,2\\left(x+1\\right)\\right\\rbrace', true],
  ['{2(x+1),3}', '{3, 2(x + 1)}', '\\left\\lbrace3,2\\left(x+1\\right)\\right\\rbrace', true],
  ['{(1,2),(3,4)}', '{(1, 2), (3, 4)}', '\\left\\lbrace\\left(1,2\\right),\\left(3,4\\right)\\right\\rbrace', true],
  ['{(1,2),(3,4)}', '{ ( 1 , 2 ) , ( 3 , 4 ) }', '\\left\\lbrace\\left(1,2\\right),\\left(3,4\\right)\\right\\rbrace', true],
  ['{(1,2),(3,4)}', '{(1,2 ,(3,4 }', '\\left\\lbrace\\left(1,2\\right),\\left(3,4\\right)\\right\\rbrace', true],
  ['{(1+sqrt(5))/2,(1-sqrt(5))/2}', '{(1 + sqrt(5))/2, (1 - sqrt(5))/2}', '\\left\\lbrace\\frac{\\left(1+\\sqrt{\\left(5\\right)}\\right)}{2},\\frac{\\left(1-\\sqrt{\\left(5\\right)}\\right)}{2}\\right\\rbrace', true],
];

// An ordered pair types its brackets as characters (no smart fences): the
// root still ends at its own `)`.
const PAIR_CASES = [
  ['(sqrt(2),3)', '(\\sqrt{(2)},3)'],
  ['(cbrt(x^n),1)', '(\\sqrt[3]{(x^{n})},1)'],
];

// What the grader receives (F-RADICAL-TYPING): a radicals answer typed as a
// student types it, read from the real box, graded by the shared grader on the
// radicals lessons' own keys as the teacher import compiles them.
// [lesson file, question, field, typed]
const RADICALS = 'teacher-import-jsons/algebra2-honors-radicals';
const L1 = 'L1_nth_Roots.json';
const L2 = 'L2_Operations_with_Radical_Expressions.json';
const L3 = 'L3_Rational_Exponents.json';
const RADICAL_ANSWERS = [
  [L1, 'a2r1-cw-9', 'root63', '3sqrt(7)'],
  [L1, 'a2r1-cw-12', 'quotient', 'sqrt(3)'],
  [L1, 'a2r1-cw-12', 'product', '24x^3y^4sqrt(6)'],
  [L2, 'a2r2-cw-2', 'first', '5a^2b^4sqrt(b)'],
  // The Check Your Progress after Examples A and B (L2 pacing); its
  // √(16x⁴y¹¹) was a2r2-cw-3's before that item became an extension.
  [L2, 'a2r2-cw-12', 'first', '4x^2y^5 sqrt y'],
  [L2, 'a2r2-cw-12', 'second', '3x^3y^4cbrt(y^2)'],
  [L2, 'a2r2-cw-4', 'denominator', 'x^3 sqrt x'],
  [L2, 'a2r2-cw-4', 'denominator', 'x^3sqrt(x)'],
  [L2, 'a2r2-cw-4', 'multiplier', 'sqrt(x)'],
  [L2, 'a2r2-cw-4', 'simplified', 'y^4sqrt(x)/x^4'],
  [L2, 'a2r2-cw-4', 'simplified', '(y^4 sqrt(x))/(x^4)'],
  [L2, 'a2r2-cw-5', 'simplified', 'cbrt(6x^2)/(3x)'],
  [L2, 'a2r2-cw-6', 'second', '2cbrt(9y)/(3y)'],
  [L2, 'a2r2-cw-7', 'fix', 'cbrt(x)'],
  [L2, 'a2r2-cw-10', 'sum', '6sqrt(3)-6+9sqrt(5)-3sqrt(15)'],
  [L2, 'a2r2-cw-11', 'first', 'sqrt(2)+1'],
  [L2, 'a2r2-cw-11', 'second', '(sqrt(3)-1)/2'],
  [L2, 'a2r2-p-8', 'simplified', '2-sqrt(2)'],
  [L2, 'a2r2-p-12', 'first', '3cbrt(2)'],
  [L3, 'a2r3-cw-8', 'index', 'cbrt(2x^2)'],
  [L3, 'a2r3-p-7', 'radical', 'cbrt(V^2)'],
  [L3, 'a2r3-p-10', 'reduced', 'sqrt(2xy^3)'],
  [L3, 'a2r3-p-10', 'simplified', 'ysqrt(2xy)'],
  // Check Your Progress values that were choices, typed now (F-CYP-AS-CHOICE).
  [L1, 'a2r1-cw-6', 'cypRoot', '4i'],
  [L2, 'a2r2-cw-8', 'second', '24a'],
  [L2, 'a2r2-cw-9', 'cyp', '8sqrt(3)'],
  [L2, 'a2r2-cw-10', 'cyp', '10sqrt(5)-2sqrt(35)+20sqrt(6)-4sqrt(42)'],
  [L3, 'a2r3-cw-8', 'cyp2', 'cbrt(4x)'],
];
const lessonQuestions = new Map();
const radicalQuestion = (file, questionId) => {
  if (!lessonQuestions.has(file)) {
    const text = readFileSync(new URL(`../../${RADICALS}/${file}`, import.meta.url), 'utf8');
    lessonQuestions.set(file, new Map(compileTeacherImport(text).questions.map((question) => [question.questionId, question])));
  }
  return lessonQuestions.get(file).get(questionId);
};

// GRADER SPELLINGS (2026-11): right answers the graders refused when typed a
// plausible way, read from the real box and graded by the shared grader as an
// assignment field keyed so — each with a near miss beside it that stays wrong.
// [key, inputProfile, typed, right?]
const SPELLING_ANSWERS = [
  ['7x^2-3x-6', 'expression', '(7x^2-3x-6)', true],
  ['7x^2-3x-6', 'expression', '(7x^2-3x)-6+1', false],
  ['y=3(x-3)^2+1', 'equation', 'y=(3(x-3)^2+1)', true],
  ['x-(2)', 'expression', '(x-2)', true],
  ['x-(2)', 'expression', '(x+2)', false],
  ['1/x^6', 'expression', '+1/x^6', true],
  ['(x+2)(x+3)', 'expression', '(x+3)(x+2)', true],
  ['(x+2)(x-3)', 'expression', '(x-2)(x+3)', false],
  ['2sqrt(3)+5', 'expression', '5+2sqrt(3)', true],
  ['2sqrt(3)+5', 'expression', '5-2sqrt(3)', false],
  ['x^2+ 0x- 1=0', 'equation', 'x^2-1=0', true],
  ['x^2+ 0x- 1=0', 'equation', 'x^2+1=0', false],
  ['y=-1(x- 3)^2+ 0', 'equation', 'y=-(x-3)^2', true],
  ['y=-1(x- 3)^2+ 0', 'equation', 'y=(x-3)^2', false],
  ['x^2+ 2x- 8=0', 'equation', '2x-8+x^2=0', true],
  ['x^2+ 2x- 8=0', 'equation', '8-2x+x^2=0', false],
  // Two-digit exponents, as the box now holds them (x^{10}): still right, and
  // a wrong exponent still wrong.
  ['x^10', 'expression', 'x^10', true],
  ['x^10', 'expression', 'x^(10)', true],
  ['x^10', 'expression', 'x^(01)', false],
  ['x^10', 'expression', 'x^11', false],
  ['4a^14', 'expression', '4a^14', true],
  ['4a^14', 'expression', '4a^(14)', true],
  ['4a^14', 'expression', '4a^41', false],
  ['x^10+1', 'expression', 'x^(10)+1', true],
  ['x^10+1', 'expression', 'x^(10+1)', false],
];
const spellingQuestion = (key, inputProfile) => ({
  questionId: 'grader-spellings',
  type: 'multiAnswer',
  prompt: 'Write the answer.',
  answerFields: [{ id: 'answer', label: 'Answer', answer: key, inputProfile }],
});

// [typed then Enter, displayed result]
const CALCULATOR_CASES = [
  ['6/3+1', '3'],
  ['1/2+1/4', '0.75'],
  ['8/(2+2)', '2'],
  // The bracket ends the typed fraction, so the screen shows (6/2)(1 + 2), and
  // the calculator computes what it shows (groupBuiltFractions), not 6/(2·3).
  ['6/2(1+2)', '9'],
  ['3/4(8)', '6'],
  // The calculator types powers the same way: 2^10 is 2¹⁰.
  ['2^10', '1024'],
  ['2^(10)', '1024'],
  ['2^10+1', '1025'],
];

const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(error.message));
await page.goto(`${ORIGIN}/tests/browser/mathEntryContract.html`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => document.querySelectorAll('math-field').length >= 2 && customElements.get('math-field'));

const failures = [];

// `{Backspace}` in a case is that key pressed; everything else is typed.
const typeInto = async (selector, text) => {
  await page.evaluate((sel) => { document.querySelector(sel).value = ''; }, selector);
  await page.click(selector);
  await page.waitForTimeout(120);
  for (const part of text.split(/(\{[A-Za-z]{2,}\}|\|)/).filter(Boolean)) {
    // A bar is typed with Shift: without it MathLive reads the key as `\`.
    if (part === '|') await page.keyboard.press('Shift+Backslash');
    else if (/^\{[A-Za-z]{2,}\}$/.test(part)) await page.keyboard.press(part.slice(1, -1));
    else await page.keyboard.type(part, { delay: 15 });
  }
  await page.waitForTimeout(80);
};

for (const [typed, expected] of ANSWER_CASES) {
  await typeInto('[data-entry="answer"] math-field', typed);
  const actual = await page.evaluate(() => document.querySelector('[data-entry="answer"] math-field').value);
  const verdict = actual === expected ? 'ok  ' : 'FAIL';
  if (verdict === 'FAIL') failures.push(`answer "${typed}": expected ${expected}, got ${actual}`);
  console.log(`${verdict} answer      ${typed.padEnd(14)} -> ${actual}`);
}

for (const [typed, expected] of PAIR_CASES) {
  await typeInto('[data-entry="pair"] math-field', typed);
  const actual = await page.evaluate(() => document.querySelector('[data-entry="pair"] math-field').value);
  const verdict = actual === expected ? 'ok  ' : 'FAIL';
  if (verdict === 'FAIL') failures.push(`ordered pair "${typed}": expected ${expected}, got ${actual}`);
  console.log(`${verdict} pair        ${typed.padEnd(14)} -> ${actual}`);
}

for (const [file, questionId, fieldId, typed] of RADICAL_ANSWERS) {
  await typeInto('[data-entry="answer"] math-field', typed);
  const held = await page.evaluate(() => document.querySelector('[data-entry="answer"] math-field').value);
  const question = radicalQuestion(file, questionId);
  const field = question?.answerFields?.find((candidate) => candidate.id === fieldId);
  if (!field) {
    failures.push(`radicals ${questionId} ${fieldId}: no such field in ${file}`);
    continue;
  }
  const key = Object.fromEntries(question.answerFields.map((candidate) => [candidate.id, String(candidate.answer)]));
  const right = gradeMultiAnswerResponse(question, { ...key, [fieldId]: held }).parts.find((part) => part.id === fieldId)?.isCorrect === true;
  if (!right) failures.push(`radicals ${questionId} ${fieldId}: "${typed}" for the key ${field.answer} is held as ${held} and graded wrong`);
  console.log(`${right ? 'ok  ' : 'FAIL'} graded      ${typed.padEnd(14)} -> ${held}  (key ${field.answer})`);
}

for (const [key, inputProfile, typed, expected] of SPELLING_ANSWERS) {
  await typeInto('[data-entry="answer"] math-field', typed);
  const held = await page.evaluate(() => document.querySelector('[data-entry="answer"] math-field').value);
  const verdict = gradeMultiAnswerResponse(spellingQuestion(key, inputProfile), { answer: held }).parts[0].isCorrect === true;
  if (verdict !== expected) failures.push(`spelling "${typed}" for the key ${key} is held as ${held} and graded ${verdict ? 'right' : 'wrong'}`);
  console.log(`${verdict === expected ? 'ok  ' : 'FAIL'} spelling    ${typed.padEnd(14)} -> ${held}  (key ${key}: ${verdict ? 'right' : 'wrong'})`);
}

for (const [key, typed, expected, right] of SET_ANSWERS) {
  await typeInto('[data-entry="set"] math-field', typed);
  const held = await page.evaluate(() => document.querySelector('[data-entry="set"] math-field').value);
  const field = { id: 'answer', label: 'Solution set', answer: key, type: 'set', toolProfile: 'set' };
  const verdict = gradeMultiAnswerResponse({ ...spellingQuestion(key, 'set'), answerFields: [field] }, { answer: held }).parts[0].isCorrect === true;
  if (held !== expected || (right !== null && verdict !== right)) failures.push(`set "${typed}" for the key ${key}: held as ${held} (expected ${expected}), graded ${verdict ? 'right' : 'wrong'}`);
  console.log(`${held === expected && (right === null || verdict === right) ? 'ok  ' : 'FAIL'} set         ${typed.padEnd(14)} -> ${held}  (key ${key}: ${verdict ? 'right' : 'wrong'})`);
}

// The on-screen keypad's braces, with a typed fraction before the closing one.
const setBox = page.locator('[data-entry="set"]');
await setBox.getByRole('button', { name: 'Show math tools' }).click();
for (const [open, expected] of [['keypad', '\\lbrace3,\\frac12\\rbrace'], ['typed', '\\left\\lbrace3,\\frac12\\right\\rbrace']]) {
  await typeInto('[data-entry="set"] math-field', open === 'typed' ? '{' : '');
  if (open === 'keypad') await setBox.getByRole('button', { name: 'Insert opening set brace' }).click();
  await page.keyboard.type('3,1/2', { delay: 15 });
  await setBox.getByRole('button', { name: 'Insert closing set brace' }).click();
  const held = await page.evaluate(() => document.querySelector('[data-entry="set"] math-field').value);
  const field = { id: 'answer', label: 'Solution set', answer: '{3,1/2}', type: 'set', toolProfile: 'set' };
  const right = gradeMultiAnswerResponse({ ...spellingQuestion('{3,1/2}', 'set'), answerFields: [field] }, { answer: held }).parts[0].isCorrect === true;
  if (held !== expected || !right) failures.push(`set, ${open} opening brace and keypad closing brace: held as ${held}, graded ${right ? 'right' : 'wrong'}`);
  console.log(`${held === expected && right ? 'ok  ' : 'FAIL'} keypad set  ${open.padEnd(14)} -> ${held}`);
}

// The empty box shows its example as it must be typed, braces and all (row 534).
await page.evaluate(() => { document.querySelector('[data-entry="set"] math-field').value = ''; });
await page.waitForTimeout(150);
const shown = await page.evaluate(() => document.querySelector('[data-entry="set"] math-field').shadowRoot.querySelector('.ML__content-placeholder')?.textContent);
if (shown !== '{1, 2, 3}') failures.push(`the empty set box shows "${shown}", not "{1, 2, 3}"`);
console.log(`${shown === '{1, 2, 3}' ? 'ok  ' : 'FAIL'} placeholder ${shown}`);

// The parent receives what the field holds (the value a grader reads).
await typeInto('[data-entry="answer"] math-field', 'y=-2/3x+4');
await page.waitForTimeout(200);
const reported = await page.textContent('[data-entry="reported"]');
if (reported !== 'y=-\\frac23x+4') failures.push(`reported value: expected y=-\\frac23x+4, got ${reported}`);
console.log(`${reported === 'y=-\\frac23x+4' ? 'ok  ' : 'FAIL'} reported    ${reported}`);

for (const [typed, expected] of CALCULATOR_CASES) {
  await typeInto('[data-entry="calculator"] math-field', typed);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(120);
  const actual = await page.evaluate(() => document.querySelector('[data-entry="calculator"] math-field').value);
  const verdict = actual === expected ? 'ok  ' : 'FAIL';
  if (verdict === 'FAIL') failures.push(`calculator "${typed}": expected ${expected}, got ${actual}`);
  console.log(`${verdict} calculator  ${typed.padEnd(14)} = ${actual}`);
}

// CF1: in the calculator too, + then - is two signs, and one Backspace takes
// back one, read from the field before Enter (MathLive made 5±2).
for (const [typed, expected] of [['5+-2', '5+-2'], ['5+-{Backspace}', '5+']]) {
  await typeInto('[data-entry="calculator"] math-field', typed);
  const actual = await page.evaluate(() => document.querySelector('[data-entry="calculator"] math-field').value);
  const verdict = actual === expected ? 'ok  ' : 'FAIL';
  if (verdict === 'FAIL') failures.push(`calculator typing "${typed}": expected ${expected}, got ${actual}`);
  console.log(`${verdict} calculator  ${typed.padEnd(14)} -> ${actual}`);
}

pageErrors.forEach((message) => failures.push(`page error: ${message}`));
await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} math-entry contract failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nmath-entry contract: every case holds.');
