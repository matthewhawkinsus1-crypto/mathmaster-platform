/*
 * "Rationalize the denominator and simplify" on the Algebra II Honors unit test.
 *
 * 9/(√3 − 1) is 9(1 + √3)/2 as soon as the conjugate is multiplied through, and
 * that is as finished as (9 + 9√3)/2: no radical below, nothing left to cancel.
 * The secure Test marked it wrong. a2h_pr_rationalize_binomial now lists the
 * factored spellings beside each key that has a denominator (see
 * TAKES_NO_DENOMINATOR for the others). a2h_pr_rationalize_ratio is held here
 * too: over a denominator it only ever has a lone minus, −(3 + √5)/2, which
 * the shared rule already takes.
 *
 * Every version goes through the server's own path: buildIssuePlan, then
 * storableItem, then gradeIssuedItem. What each answer is comes from the numbers
 * in the PROMPT, worked again here, never from the bank's own list.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');
const secureItems = require('../../functions/lib/secureItems.js');

const bank = JSON.parse(fs.readFileSync(new URL('../../functions/seeds/secureAssessments/algebra2_honors_polynomials_radicals_test.json', import.meta.url), 'utf8')).documents;
const familyOf = (id) => bank.find((document) => document.id === id);
const versionsOf = (family) => family.variants.map((variant) => ({ ...family, variants: undefined, ...variant }));

const issue = async (question) => {
  const plan = await mathPath.buildIssuePlan(question);
  assert.equal(plan.issuable, true, `${question.prompt}: ${plan.reason}`);
  return secureItems.storableItem({ ...question, privateGrading: plan.privateGrading, ...(plan.toolPayload || {}) });
};
const isRight = async (item, typed) => (await secureItems.gradeIssuedItem(item, { responses: { answer: typed } })).isCorrect === true;

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const NUMBER = '(-?\\d*)';
const ROOT = '\\\\sqrt\\{(\\d+)\\}';
const coefficient = (text) => (text === '' ? 1 : text === '-' ? -1 : Number(text));

/** The prompt's answer as (p + q√r)/d in lowest terms, d > 0. */
const WORK = {
  a2h_pr_rationalize_binomial(prompt) {
    const sum = new RegExp(`\\\\dfrac\\{(\\d+)\\}\\{(\\d+) \\+ ${ROOT}\\}`).exec(prompt);
    const difference = new RegExp(`\\\\dfrac\\{(\\d+)\\}\\{${ROOT} - (\\d+)\\}`).exec(prompt);
    if (sum) {
      const [c, a, r] = sum.slice(1).map(Number); // c(a − √r)/(a² − r)
      return [c * a, -c, r, a * a - r];
    }
    const [c, r, a] = difference.slice(1).map(Number); // c(√r + a)/(r − a²)
    return [c * a, c, r, r - a * a];
  },
  a2h_pr_rationalize_ratio(prompt) {
    const [, a, sign, r] = new RegExp(`\\\\dfrac\\{(\\d+) ([+-]) ${ROOT}\\}`).exec(prompt);
    const n = Number(a); // (a ± √r)²/(a² − r)
    return [n * n + Number(r), (sign === '+' ? 2 : -2) * n, Number(r), n * n - r];
  },
  a2h_pr_multiply_radicals(prompt) {
    const [, a, b, r, c, sign] = new RegExp(`\\((\\d+) \\+ ${NUMBER}${ROOT}\\)\\((\\d+) ([+-]) \\\\sqrt`).exec(prompt);
    const [A, B, C, s] = [Number(a), coefficient(b), Number(c), sign === '+' ? 1 : -1];
    return [A * C + s * B * r, A * s + B * C, Number(r), 1];
  },
  a2h_pr_square_radical_binomial(prompt) {
    const [, a, m, sign, n] = new RegExp(`\\(${NUMBER}${ROOT} ([+-]) ${ROOT}\\)`).exec(prompt);
    let [out, inside] = [1, m * n];
    for (let f = 2; f * f <= inside; f += 1) while (inside % (f * f) === 0) { inside /= f * f; out *= f; }
    return [coefficient(a) ** 2 * m + Number(n), 2 * coefficient(a) * (sign === '+' ? 1 : -1) * out, inside, 1];
  },
};
const answerTo = (id, prompt) => {
  const [p, q, r, d] = WORK[id](prompt);
  const g = gcd(gcd(p, q), d) * (d < 0 ? -1 : 1);
  return { p: p / g, q: q / g, r, d: d / g };
};

const EDITOR = { root: (r) => `\\sqrt{${r}}`, group: (text) => `\\left(${text}\\right)` };
const KEYBOARD = { root: (r) => `√${r}`, group: (text) => `(${text})` };
const sum = (p, q, r, write, rootFirst = false) => {
  const root = (lead) => `${q < 0 ? '-' : lead}${Math.abs(q) === 1 ? '' : Math.abs(q)}${write.root(r)}`;
  return rootFirst ? `${root('')}${p < 0 ? '-' : '+'}${Math.abs(p)}` : `${p}${root('+')}`;
};

/** Every way to write k(…)/d that a student would call the same answer. */
const factored = ({ p, q, r, d }, k) => {
  const sign = k < 0 ? '-' : '';
  const size = Math.abs(k) === 1 ? '' : Math.abs(k);
  return [false, true].flatMap((rootFirst) => {
    const [inEditor, onKeyboard] = [EDITOR, KEYBOARD].map((write) => write.group(sum(p / k, q / k, r, write, rootFirst)));
    if (d === 1) return [`${sign}${size}${inEditor}`, `${sign}${size}${onKeyboard}`];
    return [
      `\\frac{${sign}${size}${inEditor}}{${d}}`,
      `${sign}\\frac{${size}${inEditor}}{${d}}`,
      `${sign}\\frac{${size || 1}}{${d}}${inEditor}`,
      `\\frac{${sign}${size || 1}}{${d}}${inEditor}`,
      `${sign}${size}\\frac{${sum(p / k, q / k, r, EDITOR, rootFirst)}}{${d}}`,
      `${sign}${size}${onKeyboard}/${d}`,
      `(${sign}${size}${onKeyboard})/${d}`,
      `${sign}${size || 1}/${d}${onKeyboard}`,
    ];
  });
};
/*
 * "A whole number in front of a bracket is a product still to multiply out"
 * (the owner, 2026-11-19: functions/shared/simplestRadicalFormEquivalence.mjs,
 * lines 51-52). An answer with no denominator, 2(1 + √3), is that product, and
 * so is −(3 + 2√2): the same file says of −(2 + √3) that "the bracket is still
 * to be multiplied out" (lines 725-726).
 */
const TAKES_NO_DENOMINATOR = false;
/** The families whose data lists spellings, and so moved to familyVersion 2. */
const LISTING = ['a2h_pr_rationalize_binomial'];
const EXPECTED = {
  a2h_pr_rationalize_binomial: { over: { versions: 57, spellings: 1824 }, whole: { versions: 21, spellings: 160 } },
  a2h_pr_rationalize_ratio: { over: { versions: 8, spellings: 256 }, whole: { versions: 6, spellings: 24 } },
};
/** The common factor, or null when the answer has nothing to take out. */
const commonFactor = ({ p, q }) => {
  const g = gcd(p, q);
  return g > 1 ? g : p < 0 && q < 0 ? -1 : null;
};

for (const id of Object.keys(EXPECTED)) {
  test(`${id}: the factored answer is right over a denominator, and ${TAKES_NO_DENOMINATOR ? 'right' : 'still refused'} without one`, async () => {
    const seen = { over: { versions: 0, spellings: 0 }, whole: { versions: 0, spellings: 0 } };
    const misjudged = [];
    for (const question of versionsOf(familyOf(id))) {
      const answer = answerTo(id, question.prompt);
      const k = commonFactor(answer);
      const item = await issue(question);
      assert.equal(await isRight(item, question.responseFields[0].expected), true, `${question.prompt}: the key`);
      if (k === null) {
        assert.equal(question.responseFields[0].accepted, undefined, `${question.prompt}: nothing to factor, nothing listed`);
        continue;
      }
      const kind = answer.d === 1 ? 'whole' : 'over';
      const expected = kind === 'over' || TAKES_NO_DENOMINATOR;
      assert.equal(Boolean(question.responseFields[0].accepted), expected && LISTING.includes(id), `${question.prompt}: listed`);
      seen[kind].versions += 1;
      const spellings = [...factored(answer, k), ...factored(answer, -k)].filter((typed) => !/^(\\left)?\(/.test(typed) || answer.d !== 1);
      for (const typed of spellings) {
        seen[kind].spellings += 1;
        if ((await isRight(item, typed)) !== expected) misjudged.push(`${question.prompt}: ${typed}`);
      }
    }
    assert.deepEqual(misjudged.slice(0, 5), [], `${misjudged.length} answers misjudged`);
    assert.deepEqual(seen, EXPECTED[id]);
  });
}

test('wrong and unfinished answers stay wrong in all four families that multiply radicals out', async () => {
  let tried = 0;
  const accepted = [];
  for (const id of Object.keys(WORK)) {
    for (const question of versionsOf(familyOf(id))) {
      const answer = answerTo(id, question.prompt);
      const k = commonFactor(answer);
      if (k === null) continue;
      const { p, q, r, d } = answer;
      const bracket = (scale = k) => EDITOR.group(sum(p / scale, q / scale, r, EDITOR));
      const over = (top, bottom) => (bottom === 1 ? `${top}` : `\\frac{${top}}{${bottom}}`);
      const front = k === -1 ? '-' : k;
      const wrong = [
        /\$(.+)\$/.exec(question.prompt)[1].replace(/\\dfrac/g, '\\frac'), // the question typed back
        over(bracket(), d), // the factor lost
        over(`${front}${bracket()}`, d + 1), // the wrong denominator
        `${over(`${front}${bracket()}`, d)}+1`,
        over(`${2 * k}${bracket()}`, d), // twice the answer
        over(`${front}${EDITOR.group(sum(p / k, -q / k, r, EDITOR))}`, d), // the sign of the root
      ];
      if (d !== 1) {
        wrong.push(`${front}${bracket()}`); // the denominator lost
        wrong.push(`\\frac{${2 * k}${bracket()}}{${2 * d}}`); // not in lowest terms
        wrong.push(`\\frac{${front === '-' ? -1 : front}}{${d}${bracket()}}`); // the bracket below the line
      }
      // Part of the common factor taken out is not finished.
      for (let part = 2; part < Math.abs(k); part += 1) if (k % part === 0) wrong.push(over(`${part}${bracket(part)}`, d));
      // The two families still waiting for a ruling list nothing: only the multiplied-out form is right there.
      if (!EXPECTED[id]) wrong.push(`${front}${bracket()}`);
      const item = await issue(question);
      for (const typed of wrong) {
        tried += 1;
        if (await isRight(item, typed)) accepted.push(`${id} ${question.prompt}: ${typed}`);
      }
    }
  }
  assert.deepEqual(accepted.slice(0, 5), [], `${accepted.length} wrong answers accepted`);
  assert.equal(tried, 1888);
});

test('an item issued before the change keeps the grading it was issued with', async () => {
  const question = versionsOf(familyOf('a2h_pr_rationalize_binomial')).find((entry) => entry.prompt.includes('\\dfrac{9}{\\sqrt{3} - 1}'));
  const typed = '\\frac{9\\left(1+\\sqrt{3}\\right)}{2}';
  const before = await issue({ ...question, familyVersion: 1, responseFields: question.responseFields.map(({ accepted: _accepted, ...field }) => field) });
  assert.equal(await isRight(before, typed), false);
  assert.equal(await isRight(await issue(question), typed), true);
});

test('only the families whose grading changed moved to version 2, and no student is sent the list', () => {
  const lists = (family) => family.variants.some((variant) => variant.responseFields.some((field) => field.accepted));
  for (const family of bank) {
    // a2h_pr_synthetic_quartic moved for its own reason: choiceBoxKeysAreOptions.test.mjs.
    if (family.id !== 'a2h_pr_synthetic_quartic') assert.equal(family.familyVersion, LISTING.includes(family.id) ? 2 : 1, family.id);
    // a2h_pr_build_polynomial listed another arrangement of its answer before this change.
    if (family.id !== 'a2h_pr_build_polynomial') assert.equal(lists(family), LISTING.includes(family.id), family.id);
  }
  for (const id of Object.keys(EXPECTED)) {
    for (const question of versionsOf(familyOf(id))) {
      const sent = mathPath.buildSanitizedQuestion({ ...question, activityRole: 'test' }, { questionInstanceId: 'one', attemptsAllowed: 1, attemptsUsed: 0 });
      assert.doesNotMatch(JSON.stringify(sent), /"(?:accepted|expected)"/, question.prompt);
    }
  }
});
