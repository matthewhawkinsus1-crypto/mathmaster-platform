/*
 * THE WHOLE-BANK CHECKER, CHECKED (scripts/lib/wholeBank/).
 *
 * The fixture holds twenty questions as they stood when an audit found a fault
 * in each by reading it: a marked answer that is the wrong property, a key
 * broken in one version in seven, two signs in a row where a coefficient is -1,
 * exam questions with two right options, hints that point the wrong way. The
 * checker must find every one by itself. The other tests hold the parts that
 * finding rests on: the walk through the versions, the reader, the grading and
 * the key record.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { effectivePathVariants, evaluateExpression, generatePathInstance } from '../../functions/shared/pathQuestionGeneration.mjs';
import { acceptedRecord, compareRecord, digestOf, publicRow, readingsFor, recordFor, workedRows } from '../../scripts/lib/wholeBank/keyRecord.mjs';
import { alikeByNumbers, checkPathDocument } from '../../scripts/lib/wholeBank/pathRows.mjs';
import { compareExpressions, numbersIn } from '../../scripts/lib/wholeBank/reader.mjs';
import { errorLine, faultKey, faultLine, pathBanks, summarize } from '../../scripts/lib/wholeBank/run.mjs';
import { arithmeticFaults, bracketFaults, exponentFaults, runTogetherFaults, signFaults } from '../../scripts/lib/wholeBank/texts.mjs';
import { judge, solutionFaults, twinFaults } from '../../scripts/lib/wholeBank/truth.mjs';
import { compileRule, versionsOf } from '../../scripts/lib/wholeBank/versions.mjs';
import { missingLetter, workedAnswer } from '../../scripts/lib/wholeBank/wordRules.mjs';

const AUDITED = JSON.parse(fs.readFileSync(new URL('./fixtures/wholeBankAuditedFaults.json', import.meta.url), 'utf8'));
const seed = (bank) => JSON.parse(fs.readFileSync(new URL(`../../functions/seeds/pathQuestionBank/${bank}_pathQuestionBank_seed.json`, import.meta.url), 'utf8')).documents;
const copy = (value) => JSON.parse(JSON.stringify(value));

test('every fault the audit found by reading is found by the checker', async (t) => {
  assert.equal(AUDITED.length, 20);
  for (const { fault, kind, place, bank, document } of AUDITED) {
    await t.test(`${document.id}: ${fault}`, async () => {
      const { faults } = await checkPathDocument(document, { bank, cap: 4000, judged: 4000, graded: 1 });
      assert.ok(faults.some((entry) => entry.kind === kind && (place === '*' || entry.place === place)), `wanted "${kind}" in the ${place}; found ${JSON.stringify(faults.map((entry) => [entry.kind, entry.place]))}`);
    });
  }
});

test('a rule compiled for speed gives what the generator\'s own evaluator gives', () => {
  let compared = 0;
  for (const bank of ['grade7', 'algebra2', 'act', 'asvab']) {
    for (const document of seed(bank).filter((entry, index) => index % 5 === 0)) {
      for (const { template } of effectivePathVariants(document)) {
        const { parameters = {}, derived = {}, constraints = [] } = template.generator || {};
        const names = [...Object.keys(parameters), ...Object.keys(derived)];
        for (const expression of [...Object.values(derived), ...constraints]) {
          const rule = compileRule(expression, (name) => (names.includes(name) ? names.indexOf(name) : undefined));
          for (const round of [-3, 0, 1, 2.5, 7]) {
            const row = names.map((name, index) => round * (index % 3) + index - 2);
            const scope = Object.fromEntries(names.map((name, index) => [name, row[index]]));
            assert.deepEqual(rule(row), evaluateExpression(expression, scope), `${document.id}: ${expression} at ${JSON.stringify(scope)}`);
            compared += 1;
          }
        }
      }
    }
  }
  for (const broken of ['a+', '(a', 'nope(a)', 'a b', 'z+1', '']) assert.equal(compileRule(broken, (name) => (name === 'a' ? 0 : undefined)), null, broken);
  assert.ok(compared > 5000, `${compared} compared`);
});

test('the walk reaches every version the generator can draw, and only those', () => {
  let small = 0;
  for (const document of seed('grade6')) {
    const [{ template }] = effectivePathVariants(document);
    const walk = versionsOf(template, { cap: 2000 });
    if (!walk.every) continue;
    small += 1;
    const known = new Set(walk.scopes.map((scope) => JSON.stringify(scope, Object.keys(scope).sort())));
    for (let draw = 0; draw < 12; draw += 1) {
      const { parameters } = generatePathInstance(template, `walk-${draw}`);
      assert.ok(known.has(JSON.stringify(parameters, Object.keys(parameters).sort())), `${document.id}: ${JSON.stringify(parameters)}`);
    }
  }
  assert.ok(small > 150, `${small} families walked in full`);
});

test('a family too large to walk is spread over its whole range, with no number left blank', () => {
  // Thirteen digits to a dozen: more combinations than a 32-bit number holds, and than a double does.
  for (const count of [9, 13, 30]) {
    const parameters = Object.fromEntries(Array.from({ length: count }, (unused, index) => [`p${index}`, { type: 'int', min: 1, max: 30 }]));
    const { every, scopes, size } = versionsOf({ id: 'large', generator: { parameters, derived: { sum: 'p0+p1' }, constraints: ['p0!=p1'] } }, { cap: 600 });
    assert.equal(every, false);
    assert.ok(size > 2 ** 32 && scopes.length > 590, `${scopes.length} of ${size}`);
    for (const name of Object.keys(parameters)) {
      assert.ok(scopes.every((scope) => Number.isInteger(scope[name]) && scope[name] >= 1 && scope[name] <= 30), `${name} always has its number`);
      assert.equal(new Set(scopes.map((scope) => scope[name])).size, 30, `${name} takes every value of its range`);
    }
  }
});

test('options written alike but for their numbers are compared across the whole range', () => {
  const template = { prompt: 'How many?', choices: [{ id: 'a', label: '${{a}}$' }, { id: 'b', label: '${{b}}$' }, { id: 'c', label: '$-{{b}}$' }], responseFields: [{ id: 'answer', inputProfile: 'choice', expected: 'a' }]  };
  // a and b meet at one pair of numbers in 490,000.
  const { pairs, every } = alikeByNumbers({ ...template, generator: { parameters: { x: { type: 'int', min: 1, max: 700 }, y: { type: 'int', min: 1, max: 700 } }, derived: { a: 'x*700+y', b: '123456' } } }, 1e6);
  assert.equal(every, true);
  assert.deepEqual(pairs.map((pair) => [pair.key, pair.shown, pair.at.x, pair.at.y]), [[true, 1, 176, 256]]);
});

test('signs, brackets and run-together numbers are found, and ordinary writing is left alone', () => {
  for (const bad of ['Solve $x^2--x=0$', '$5x^2+-x^2- 1$', 'f(n)=-2+-n', '$+-(x + 3)$', 'the total is -8+-8=-16']) assert.equal(signFaults(bad).length, 1, bad);
  for (const fine of ['$3-(-5)$', '$10^{-3}$', 'Look again -- the sign matters', '$x=-3$', '$\\pm 4$', 'a 3-4-5 triangle']) assert.deepEqual(signFaults(fine), [], fine);
  for (const bad of ['$(-3x+8)-8x+8)=kx$', '$(-3$', '$\\frac{1}{2$', '$[2, 3$']) assert.equal(bracketFaults(bad).length, 1, bad);
  for (const fine of ['$[2,5)$ or $(3, 4]$', 'a) one, b) two', '$\\{1, 2\\}$', '$f(g(x))$']) assert.deepEqual(bracketFaults(fine), [], fine);
  for (const bad of ['$\\sqrt{16x^10}$', '$10^-3$']) assert.equal(exponentFaults(bad).length, 1, bad);
  for (const fine of ['$x^{10}$', '$x^2$', '$x^(1/3)$', '$10^{-3}$', 'x^10 in plain words']) assert.deepEqual(exponentFaults(fine), [], fine);
  assert.deepEqual(runTogetherFaults('${{a}} \\times {{v}} = {{a}}{{v}}$', { a: 9, v: 5 }), ['95']);
  assert.deepEqual(runTogetherFaults('${{a}}x{{b|signed}}$ and ${{tens}}{{ones}}$', { a: 9, b: 5, tens: 3, ones: 4 }), []);
});

test('a sum that does not hold is found in signs or in words, and a false line printed on purpose is not', () => {
  const wrong = (text) => arithmeticFaults(text).wrong;
  for (const bad of ['The coefficient is 3-5=-1.', '$\\frac{2}{3}\\approx0.76$', '$12$ divided by $4$ is $5$.', '$25\\%$ of $80$ is $21$.', '$9 \\times 5 = 95$', 'so 168^(8/5) ≈ 3637.6', '$4\\pi$, not the $4\\pi$ round the outside']) assert.equal(wrong(bad).length, 1, bad);
  for (const fine of ['so x + 3 = 5', '$\\frac{2}{3}\\approx0.67$', '12 divided by 4 is 3', '1/3 = 0.33 to two places', '$2^26^2=144$', '5 = 8 is false, so there is no solution', 'the 4th root of 16 = 2', '⁵√243 = 3', 'Between 3 and 5 is 4', '(1.05-1)×100 = 5%']) assert.deepEqual(wrong(fine), [], fine);
  assert.equal(arithmeticFaults('1/3 = 0.33').rounded.length, 1, 'a rounded value after "=" is noted, not failed');
});

test('the reader reads what is printed, and nothing it cannot be sure of', () => {
  assert.deepEqual(['3 \\times (-4)', '2^{3}', '√50/√2', '15%', '1,250', '(-8)^{\\frac{2}{3}}'].map((text) => Math.round(numbersIn(text)[0] * 1e6) / 1e6), [-12, 8, 5, 0.15, 1250, 4]);
  for (const unread of ['12 apples', '3 4', 'x+1', '(1, 2)', '']) assert.deepEqual(numbersIn(unread), [], unread);
  assert.equal(compareExpressions('(x+2)(x+3)', 'x^2+5x+6'), 'same');
  assert.equal(compareExpressions('2(x+1)', '2x+1'), 'different');
});

const choice = (prompt, labels, key, extra = {}) => ({ prompt, choices: labels.map((label, index) => ({ id: `o${index}`, label })), responseFields: [{ id: 'answer', inputProfile: 'choice', expected: `o${key}` }], ...extra });
test('the answer is worked from the question, so a wrong key and a second right option show', () => {
  const kinds = (question) => judge(question).flatMap((entry) => entry.faults.map((fault) => fault.kind));
  assert.deepEqual(kinds(choice('Solve $7x + 72 = 11(x - 4)$.', ['$18$', '$44$', '$72$', '$7$'], 0)), ['wrong key']);
  assert.deepEqual(kinds(choice('Solve $7x + 72 = 11(x - 4)$.', ['$29$', '$44$', '$72$', '$7$'], 0)), []);
  assert.deepEqual(kinds(choice('Which statement shows the additive inverse property?', ['$20+(-20)=0$', '$20+0=20$', '$20+x=x+20$'], 0)), []);
  assert.deepEqual(kinds(choice('Which equation is true?', ['$2+3=5$', '$1+4=5$', '$2+2=5$'], 0)), ['two right options']);
  assert.deepEqual(kinds({ prompt: 'Solve $2x + 3 = 11$.', responseFields: [{ id: 'x', inputProfile: 'number', expected: '5' }] }), ['wrong key']);
  assert.equal(twinFaults(choice('How much is left?', ['$\\frac{1}{2}$', '$0.5$', '$2$'], 0))[0]?.kind, 'two right options');
  assert.equal(solutionFaults(choice('How many?', ['$12$', '$15$'], 0, { solutionReview: { answerSummary: 'There are $15$.' } })).faults[0].detail, 'its last line gives a wrong option');
});

test('a wrong key, formula or word planted in a draft and rebuilt does not pass', async () => {
  // As a rebuild leaves it: the bank equals its draft, and the solution, filled
  // from the same formula, agrees with the wrong answer.
  const document = copy(seed('asvab').find((entry) => entry.id === 'mm_asvab_ar_6_4B_scale_prediction'));
  const [{ template }] = effectivePathVariants(document);
  const { rows, faults } = await checkPathDocument(document, { bank: 'asvab', cap: 500, graded: 1 });
  assert.deepEqual(faults, []);
  const record = recordFor([{ bank: 'asvab', documents: [document] }]);
  const worked = workedRows(rows);
  assert.equal(worked.size, 0, 'no rule reads this story, so the record holds it');
  const changedBy = (plant) => {
    const planted = copy(document);
    plant(planted);
    return compareRecord(record, recordFor([{ bank: 'asvab', documents: [planted] }]), worked).changed.length;
  };
  assert.equal(changedBy((entry) => { entry.generator.derived.answer = 'g2+1'; }), 1, 'the formula');
  assert.equal(changedBy((entry) => { entry.generator.derived.m2 = 'g2*mpg+1'; }), 1, 'a number the question is asked with');
  assert.equal(changedBy((entry) => { entry.responseFields[0].expected = 'choice-c'; }), 1, 'the marked option');
  assert.equal(changedBy((entry) => { entry.prompt = entry.prompt.replace('needed to travel', 'left after'); }), 1, 'the words');
  assert.equal(changedBy((entry) => { entry.supportHints = ['Another hint.']; entry.solutionReview.headline = 'Another line.'; entry.choices.reverse(); }), 0, 'a hint, a headline and the order of the options need nobody\'s yes');
  assert.equal(digestOf(template), digestOf(copy(template)));
});

test('the server marks every option, and a key that names none is found', async () => {
  const document = copy(seed('asvab').find((entry) => entry.id === 'mm_asvab_ar_6_4B_scale_prediction'));
  document.responseFields[0].expected = 'Choice-B';
  const { faults, rows } = await checkPathDocument(document, { bank: 'asvab', cap: 50, graded: 1 });
  assert.equal(rows[0].optionsMarked, 4);
  assert.deepEqual(new Set(faults.map((entry) => entry.kind)), new Set(['key names no option', 'no right option']));
});

/** A question with four options, the first marked. */
const asked = (prompt, labels) => ({ prompt, choices: labels.map((label, index) => ({ id: `o${index}`, label })), responseFields: [{ id: 'answer', inputProfile: 'choice', expected: 'o0' }] });
const kinds = (question) => judge(question).flatMap((entry) => entry.faults.map((fault) => fault.kind));

test('a question asked in words is worked from its words, and only when every word is understood', () => {
  const crew = 'A team of 5 would finish a job in 14 hours. After 2 hours, 2 more people join. How many more hours does it take?';
  assert.ok(Math.abs(workedAnswer(crew).answer.number - 60 / 7) < 1e-9);
  assert.equal(workedAnswer(`${crew} Round to the nearest hour.`), null);
  assert.equal(workedAnswer('What is the opposite of -9?').answer.number, 9);
  assert.deepEqual(kinds(asked('What is the opposite of -9?', ['$9$', '$-9$', '$0$', '$18$'])), []);
  assert.deepEqual(kinds(asked('What is the opposite of -9?', ['$-9$', '$9$', '$0$', '$18$'])), ['wrong key']);
});

test('the least of the options is found from the options', () => {
  const prompt = 'Which of these negative values is the least?';
  assert.deepEqual(kinds(asked(prompt, ['$-\\frac{303}{4}$', '$-76$', '$-47$', '$-13$'])), ['wrong key']);
  assert.deepEqual(kinds(asked(prompt, ['$-\\frac{305}{4}$', '$-76$', '$-47$', '$-13$'])), []);
});

test('two pairs in proportion the other way round are still in proportion', () => {
  const prompt = 'Which two records share a single constant of proportionality?';
  const pair = (a, b, c, d) => `$(${a}, ${b}) \\text{ and } (${c}, ${d})$`;
  assert.deepEqual(kinds(asked(prompt, [pair(3, 12, 5, 20), pair(12, 3, 20, 5), pair(3, 12, 5, 23), pair(3, 12, 3, 16)])), ['two right options']);
  assert.deepEqual(kinds(asked(prompt, [pair(3, 12, 5, 20), pair(3, 12, 20, 5), pair(3, 12, 5, 23), pair(3, 12, 3, 16)])), []);
});

test('a question that asks for a letter it never shows is found, however the letter is written', () => {
  assert.equal(missingLetter({ prompt: 'A line passes through $(2,-10)$ and has slope -5. What is the value of $k$?' }), 'k');
  for (const prompt of ['The solution of the system kx + 3y = 6 is (1, 1). What is the value of k?', 'If $3k = 12$, what then? What is the value of $k$?', 'Here k is a constant. What is the value of $k$?']) assert.equal(missingLetter({ prompt }), null, prompt);
});

test('accepting keys prints every changed answer in full, and records nothing it did not print', () => {
  const bank = { bank: 'grade6', documents: copy(seed('grade6')) };
  const record = recordFor([bank]);
  const changed = bank.documents.slice(0, 60);
  changed.forEach((document) => { document.prompt = `${document.prompt} ${'Say more. '.repeat(40)}LAST WORD`; });
  const now = recordFor([bank]);
  const unread = compareRecord(record, now).changed;
  assert.ok(unread.length >= 60, `${unread.length} changed`);
  const readings = readingsFor([bank], unread);
  assert.deepEqual(readings.map((entry) => entry.key).sort(), [...unread].sort());
  for (const { key, text } of readings) assert.match(text, /LAST WORD\n {4}-> \S/, key);
  // Shown forty, recorded forty: the others keep the check red.
  const { next, held } = acceptedRecord({ record, now, unread, shown: unread.slice(0, 40) });
  assert.equal(held.length, unread.length - 40);
  assert.deepEqual(compareRecord(next, now).changed.sort(), [...held].sort());
  assert.deepEqual(acceptedRecord({ record, now, unread, shown: unread }).held, []);
  // A new question nobody was shown is not recorded either.
  assert.deepEqual(acceptedRecord({ record: {}, now: { a: '1', b: '2' }, unread: ['a', 'b'], shown: ['a'] }), { next: { a: '1' }, held: ['b'] });
});

test('nothing printed says which secure Test has a fault, or which question', () => {
  const secret = pathBanks().filter((entry) => entry.secret);
  assert.equal(secret.length, 2);
  for (const { bank, documents } of secret) {
    const id = documents[0].id;
    const fault = { bank, id, variant: 3, kind: 'wrong key', place: 'key', field: 'answer', detail: `the box in ${id}`, seen: '7', shown: 1, of: 2 };
    const printed = [faultKey(fault), faultLine(fault), errorLine({ bank, id, error: `${id} failed` }), JSON.stringify(summarize({ rows: [{ bank, id, every: true }], faults: [fault] }))].join('\n');
    assert.ok(!printed.includes(bank) && !printed.includes(id) && !printed.includes('"7"'), printed);
    for (const key of Object.keys(recordFor([{ bank, documents, secret: true }]))) assert.equal(publicRow(key), 'a secure Test question');
    const [reading] = readingsFor([{ bank, file: 'the file', documents, secret: true }], Object.keys(recordFor([{ bank, documents, secret: true }])).slice(0, 1));
    assert.deepEqual(Object.keys(reading).sort(), ['file', 'key']);
  }
  const committed = fs.readFileSync(new URL('../../scripts/whole-bank-known-faults.json', import.meta.url), 'utf8');
  assert.ok(!/secure/i.test(committed), 'a secure Test is never on the list of known faults');
});

test('no CI step can accept keys: that says a person read them', () => {
  const script = fileURLToPath(new URL('../../scripts/check-whole-bank.mjs', import.meta.url));
  for (const flags of [['--accept-keys'], ['--accept-keys', '--secure-read']]) {
    const ran = spawnSync(process.execPath, [script, '--mode', 'quick', ...flags], { env: { ...process.env, CI: 'true' }, encoding: 'utf8' });
    assert.equal(ran.status, 2, ran.stderr);
    assert.match(ran.stderr, /does not run in CI/);
    assert.equal(ran.stdout, '');
  }
});
