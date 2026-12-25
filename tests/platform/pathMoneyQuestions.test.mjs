import test from 'node:test';
import assert from 'node:assert/strict';
import { samplePathInstances } from '../../functions/shared/pathQuestionGeneration.mjs';
import { holdAnswers, holdExplained, holdWords, number, numbers, pick, readDocuments, readDrafts, short } from '../helpers/drawnQuestions.mjs';

/*
 * 60 QUESTIONS FOR THE 12 GRADE 6 TO 8 MONEY STANDARDS THAT HAD NONE.
 * Every one is marked inactive, and no bank holds one. Each answer is worked
 * out here from what the STUDENT is sent, and handed to the real grader.
 */
const QUESTIONS = readDrafts('money');
const STANDARDS = ['6.14A', '6.14B', '6.14D', '6.14E', '6.14F', '6.14G', '6.14H', '7.13B', '7.13C', '7.13D', '8.12E', '8.12F'];
const value = (cell) => Number(String(cell).replace(/[,%]/g, ''));
const rows = (q) => q.stimulus.table.rows.map((row) => row.cells);
/** A table's numbers by the name at the start of the row. */
const cells = (q, column = 1) => Object.fromEntries(rows(q).map((row) => [row[0], value(row[column])]));
/** The numbers in the question, with "20,000" read as 20000. */
const said = (q) => numbers(q.prompt.replace(/(\d),(\d{3})/g, '$1$2'));
const sum = (values) => values.reduce((total, next) => total + next, 0);
const percent = (part, whole) => (part * 100) / whole;
const least = (entries) => { const sorted = [...entries].sort((a, b) => a[1] - b[1]); assert.ok(sorted[0][1] < sorted[1][1], 'one is clearly least'); return sorted[0][0]; };
const pair = (q, label, choiceId, numberId, amount) => {
  const choice = pick(q, label, choiceId);
  return { right: { ...choice.right, [numberId]: amount }, wrong: [...choice.wrong.map((entry) => ({ ...entry, [numberId]: amount })), ...[amount + 1, amount - 1, ''].map((other) => ({ ...choice.right, [numberId]: other }))] };
};

/** The right option for every statement of the sorting questions, written out by hand. */
const SORT = {
  '6_14B_which-card': { 'Debit card': [/comes out of your checking account right away/, /take out your own money/, /limited mostly by your own bank balance/], 'Credit card': [/borrow the money and pay it back later/, /owe interest/, /bill comes each month/, /has a credit limit/, /build a credit history/, /adds to what you owe/], 'Both cards': [/without cash/, /stolen/] },
  '6_14D_helps-or-hurts': { 'It helps': [/on time each month/, /only what you can pay back/, /no late payments/, /before each due date/, /small part of your credit limit/, /fix a mistake/], 'It hurts': [/forget a loan payment/, /stop paying a loan/, /debt collector/, /up to the limit on every card/, /only some of your loan payments/] },
  '6_14E_in-the-report': { Yes: [/loans you have now/, /paid your credit card on time/, /name and address/, /sent to a debt collector/, /credit limit on your credit card/, /^A bankruptcy/, /date you opened a credit card/], No: [/in your savings account/, /earn at work/, /bought for lunch/] },
  '6_14F_who-uses-it': { 'A lender': [/^A bank reads it/, /^A card company/, /^A car dealer/, /^A bank uses it/, /^A credit union/], 'A borrower': [/looks for mistakes/, /ask for a lower interest rate/, /someone else took out/, /all the debts still to pay/, /late payments are gone/] },
  '6_14G_which-way-to-pay': { 'Student loan': [/pay it back with interest/, /After college you make payments/], Savings: [/account each month for years before college/, /summer jobs/], Scholarship: [/for your art/, /high grades/, /play a sport well/], Grant: [/family needs help/, /low incomes/], 'Work-study': [/part-time job through your college aid/, /library as part of your aid/] },
  '7_13B_name-the-part': { Income: [/gets a paycheck/, /paid for mowing/], 'Planned savings': [/account for retirement/, /in case the car breaks/, /each month for college/], Taxes: [/government keeps/], 'Fixed expense': [/same amount every month/, /same each month/], 'Variable expense': [/changes from month to month/, /movies in the summer/, /more in some months/] },
  '7_13C_asset-or-liability': { Asset: [/^Money in a savings/, /^A car that you own/, /^The value of a house/, /retirement account/, /^A bicycle/], Liability: [/owe on a credit card/, /^A car loan/, /^A home loan/, /^A student loan/, /borrowed from a friend/] },
  '8_12E_which-method': { Cash: [/lose it, the money is most likely gone/, /card reader is broken/, /what is in your hand/], 'Credit card': [/buy now and pay later/, /build a credit history/, /more than you can pay back/], Check: [/you sign it/, /few days before the money leaves/], 'Debit card': [/leaves your checking account right away/, /At an ATM/] },
  '8_12F_responsible-or-not': { Yes: [/saves part of each paycheck/, /compares prices/, /makes a budget/, /pays every bill before/, /for car repairs/], No: [/only part of the card bill/, /rent money/, /without reading/, /lottery/, /ignores a bill/] },
};
const sorted = (name) => (q) => {
  const fits = Object.entries(SORT[name]).filter(([, tests]) => tests.some((entry) => entry.test(q.prompt)));
  assert.equal(fits.length, 1, q.prompt);
  return pick(q, fits[0][0]);
};
const bank = (q, name) => rows(q).find((row) => row[0] === name).slice(1).map(value);
const stay = (prompt) => (/bankruptcy/.test(prompt) ? 10 : 7);
const net = (all) => all['Savings account'] + all.Car + all.Bicycle - all['Car loan'] - all['Credit card balance'];
const HOURS = 4 * 40;

const CASES = {
  ...Object.fromEntries(Object.keys(SORT).map((name) => [name, sorted(name)])),
  '6_14A_monthly-fee-year': (q) => { const [fee, atm] = bank(q, 'Bank 2'); return number(fee * 12, fee, atm * 12); },
  '6_14A_atm-fees': (q) => { const [fee, atm] = bank(q, 'Bank 1'); const [n] = said(q).slice(-1); return number(fee + n * atm, fee + atm, n * atm); },
  '6_14A_cheaper-account': (q) => { const [n] = said(q); const cost = rows(q).map(([name, fee, atm]) => [name, value(fee) + n * value(atm)]); return pair(q, least(cost), 'bank', 'gap', Math.abs(cost[0][1] - cost[1][1])); },
  '6_14A_fee-waived': (q) => { const [fee, asked, lowest] = said(q); const year = lowest >= asked ? 0 : fee * 12; return number(year, fee, year ? 0 : fee * 12); },
  '6_14A_feature-match': (q) => {
    const [has, times] = said(q);
    const [fee, balance, atm] = rows(q).map((row) => row.slice(1).map(value));
    const month = fee.map((each, index) => [`Bank ${index + 1}`, each + times * atm[index]]);
    const open = month.filter((entry, index) => balance[index] <= has);
    assert.equal(open.length, 2);
    const best = least(open);
    assert.notEqual(least(month), best, 'the cheapest of all asks for more than you have');
    return pair(q, best, 'account', 'fees', Object.fromEntries(month)[best]);
  },
  '6_14B_debit-balance': (q) => { const [had, a, b] = said(q); return number(had - a - b, had - a, a + b); },
  '6_14B_credit-owed': (q) => { const [had, coat] = said(q); return { right: { checking: had, owe: coat }, wrong: [{ checking: had - coat, owe: coat }, { checking: had, owe: 0 }, { checking: had - coat, owe: 0 }, { checking: coat, owe: had }] }; },
  '6_14B_credit-interest': (q) => { const [price, rate] = said(q); return number(price + (price * rate) / 100, price, (price * rate) / 100); },
  '6_14B_which-card-from-balance': (q) => { const [before, paid, after] = said(q); assert.ok(after === before || after === before - paid); return pick(q, after === before ? 'Credit card' : 'Debit card'); },
  '6_14D_lower-interest': (q) => { const [loan, a, b] = said(q); return number((loan * (b - a)) / 100, (loan * a) / 100, (loan * b) / 100, b - a); },
  '6_14D_why-it-matters': (q) => pick(q, /rent a home/.test(q.prompt) ? 'A landlord may check it before saying yes.' : 'A lender is more likely to say yes, and may charge less interest.'),
  '6_14D_on-time-percent': (q) => { const rate = rows(q).map(([name, due, paid]) => [name, percent(value(paid), value(due))]); const [best] = [...rate].sort((a, b) => b[1] - a[1]); assert.notEqual(rate[0][1], rate[1][1]); return pair(q, best[0], 'person', 'percent', best[1]); },
  '6_14D_cost-of-weak-history': (q) => { const [months, a, b] = said(q); return number((b - a) * months, b - a, b * months); },
  '6_14E_late-payment-year': (q) => number(said(q)[0] + 7, said(q)[0], said(q)[0] + 10),
  '6_14E_bankruptcy-year': (q) => number(said(q)[0] + 10, said(q)[0], said(q)[0] + 7),
  '6_14E_years-left': (q) => { const [from, now] = said(q); const left = stay(q.prompt) - (now - from); assert.ok(left > 0); return number(left, now - from, 17 - stay(q.prompt) - (now - from)); },
  '6_14E_off-the-report': (q) => { const [now] = said(q); const old = rows(q).filter(([what, year]) => now - year > stay(what)); assert.equal(old.length, 1); return pick(q, old[0][0].replace(/^An? /, 'The ')); },
  '6_14F_safest-to-lend': (q) => { const best = least(Object.entries(cells(q, 1))); assert.equal(least(Object.entries(cells(q, 2))), best); return pick(q, best); },
  '6_14F_rate-from-report': (q) => { const [paid, due] = said(q); const on = percent(paid, due); const rates = rows(q).map((row) => value(row[1])); assert.deepEqual(rows(q).map((row) => row[0]), ['90% or more', '70% to 89%', 'Less than 70%']); const right = rates[on >= 90 ? 0 : on >= 70 ? 1 : 2]; return number(right, on, ...rates.filter((rate) => rate !== right)); },
  '6_14F_cost-of-a-mistake': (q) => { const [loan, a, b] = said(q); return number((loan * (b - a)) / 100, b - a, (loan * b) / 100); },
  '6_14F_value-to-each': (q) => pick(q, /to the bank\?/.test(q.prompt) ? 'It shows how likely the person is to pay the money back.' : 'It shows what lenders will see, so mistakes can be fixed first.'),
  '6_14G_money-to-repay': (q) => { const { 'Student loan': loan, ...rest } = cells(q); return number(loan, sum(Object.values(rest)), ...Object.values(rest)); },
  '6_14G_gift-money': (q) => { const aid = cells(q); return number(aid.Grant + aid.Scholarship, aid.Grant, aid.Scholarship, sum(Object.values(aid)), sum(Object.values(aid)) - aid['Student loan']); },
  '6_14G_loan-needed': (q) => { const [cost, ...has] = said(q); assert.equal(has.length, 3); return number(cost - sum(has), cost - has[0], sum(has)); },
  '6_14G_work-study-pay': (q) => { const [pay, hours, weeks, needs] = said(q); return number(needs - pay * hours * weeks, pay * hours * weeks, needs - pay * hours); },
  '6_14H_lifetime-income': (q) => { const salary = cells(q, 2)['Welder']; return number(salary * said(q)[0], salary, (salary / 1000) * said(q)[0]); },
  '6_14H_lifetime-difference': (q) => { const salary = cells(q, 2); const more = salary['Paralegal'] - salary['Store clerk']; return number(more * said(q)[0], more, salary['Paralegal'] * said(q)[0]); },
  '6_14H_percent-more': (q) => { const [a, b] = said(q); return number(percent(b - a, a), percent(b, a), b - a); },
  '6_14H_late-start': (q) => { const salary = cells(q, 2); const [years] = said(q); return number(salary.Accountant * (years - 4) - salary['Store clerk'] * years, (salary.Accountant - salary['Store clerk']) * years); },
  '6_14H_training-pays-back': (q) => { const [cost, old, next] = said(q); return number(cost / (next - old), (next - old) / 1000, cost / next); },
  '7_13B_percent-of-budget': (q) => { const all = cells(q); assert.equal(sum(Object.values(all)), said(q)[0]); return number(percent(all.Food, said(q)[0]), all.Food); },
  '7_13B_missing-category': (q) => { const { Fun: hidden, ...rest } = cells(q); assert.ok(Number.isNaN(hidden)); return number(said(q)[0] - sum(Object.values(rest)), sum(Object.values(rest))); },
  '7_13B_savings-percent': (q) => { const all = cells(q); const kept = Object.entries(all).filter(([name]) => /savings/.test(name)).map(([, amount]) => amount); assert.equal(kept.length, 3); return number(percent(sum(kept), said(q)[0]), sum(kept), percent(kept[0], said(q)[0])); },
  '7_13B_income-rises': (q) => { const [rent, before, after] = said(q); return number(percent(rent, after), percent(rent, before)); },
  '7_13C_total-liabilities': (q) => { const all = cells(q); return number(all['Car loan'] + all['Credit card balance'], all['Car loan'], all['Car loan'] + all['Credit card balance'] + all.Car); },
  '7_13C_net-worth': (q) => { const all = cells(q); return number(net(all), sum(Object.values(all)), all['Savings account'] + all.Car + all.Bicycle); },
  '7_13C_missing-debt': (q) => { const all = cells(q); return number(net({ ...all, 'Car loan': 0 }) - said(q)[0], net({ ...all, 'Car loan': 0 }), all['Savings account'] + all.Car + all.Bicycle - said(q)[0]); },
  '7_13C_pay-off-debt': (q) => { const [savings, car, owed] = said(q); assert.ok(savings > owed, 'the savings cover the card'); return number(savings - owed + car, savings + car, savings + car - 2 * owed); },
  '7_13D_monthly-minimum': (q) => { const all = Object.values(cells(q)); assert.equal(all.length, 6); return number(sum(all), sum(all.slice(0, 5)), sum(all) * 12); },
  '7_13D_yearly-minimum': (q) => { const month = sum(Object.values(cells(q))); return number(month * 12, month, month * 52); },
  '7_13D_hourly-wage': (q) => { const [month, hours, weeks] = said(q); assert.equal(weeks, 4); return number(month / (hours * weeks), month / hours, month / weeks); },
  '7_13D_two-cities': (q) => { const [a, , , b, hours] = said(q); assert.equal(hours, HOURS); return number(Math.abs(a - b) / hours, Math.abs(a - b), Math.max(a, b) / hours); },
  '7_13D_is-the-pay-enough': (q) => { const [needs, pay, hours] = said(q); assert.equal(hours, HOURS); const month = pay * hours; assert.notEqual(month, needs); return pair(q, month > needs ? 'Yes, it is more than enough.' : 'No, it is short.', 'enough', 'gap', Math.abs(month - needs)); },
  '8_12E_cost-of-paying-later': (q) => { const [cash, pay, months] = said(q); assert.ok(pay * months > cash); return number(pay * months - cash, pay * months, cash - pay); },
  '8_12E_cash-discount-or-rewards': (q) => { const [off, back, price] = said(q); assert.notEqual(off, back); return pair(q, off > back ? 'Cash' : 'Credit card', 'method', 'gap', (price * Math.abs(off - back)) / 100); },
  '8_12E_overdraft': (q) => { const [had, paid, fee] = said(q); assert.ok(paid > had); return number(had - paid - fee, had - paid, had - paid + fee); },
  '8_12E_good-and-bad': (q) => pick(q, /in cash/.test(q.prompt) ? 'There is no interest. But if you lose it, you may not get it back.' : /by check/.test(q.prompt) ? 'You can mail it to pay a bill. But you have to fill one out each time.' : /debit/.test(q.prompt) ? 'The money leaves your account right away. But it has to be there first.' : 'You can pay later. But you may owe interest.'),
  '8_12F_cost-of-late-payments': (q) => { const [times, fee, interest] = said(q); return number(times * fee + interest, times * fee, fee + interest); },
  '8_12F_emergency-savings': (q) => { const [cost, each, months] = said(q); return number(cost - each * months, each * months, cost - each); },
  '8_12F_save-first-or-borrow': (q) => { const [price, pay, months] = said(q); return number(pay * months - price, pay * months); },
  '8_12F_can-you-afford-it': (q) => { const [income, bills, payment] = said(q); const left = income - bills - payment; assert.notEqual(left, 0); return pair(q, left > 0 ? 'Yes, the income covers it.' : 'No, the income does not cover it.', 'choice', 'left', Math.abs(left)); },
};

test('five new questions for each of the 12 standards, all switched off, and no bank holds one', () => {
  assert.deepEqual(QUESTIONS.map(short).sort(), Object.keys(CASES).sort());
  assert.equal(new Set(QUESTIONS.map((question) => question.familyId)).size, 60);
  for (const standard of STANDARDS) {
    const own = QUESTIONS.filter((question) => question.assessedConstruct === standard);
    assert.deepEqual(own.map((question) => [question.dok, question.difficultyBand]), [[1, 1], [1, 2], [2, 2], [2, 3], [2, 4]], standard);
    for (const question of own) assert.deepEqual(question.alignmentKeys, [`texas:${standard}`]);
  }
  for (const question of QUESTIONS) assert.equal(question.active, false, question.id);
  for (const grade of ['6', '7', '8']) {
    for (const bank of ['seed', 'functions/seeds']) {
      const held = new Set(readDocuments(`${bank}/pathQuestionBank/grade${grade}_pathQuestionBank_seed.json`).map((entry) => entry.id));
      for (const question of QUESTIONS) assert.ok(!held.has(question.id), question.id);
    }
  }
});

for (const question of QUESTIONS) {
  const name = short(question);
  test(`${name}: worked out from what the student sees, the right answer is right and the rest are wrong`, async () => {
    const seen = await holdAnswers(question, CASES[name], { on: {}, draws: SORT[name] ? 60 : 30, leastWrong: Math.min(3, question.choices && question.responseFields.length === 1 ? question.choices.length - 1 : 3) });
    if (SORT[name]) assert.deepEqual([...seen].sort(), Object.keys(SORT[name]).sort(), 'every option is right for some statement');
    else assert.ok(seen.size >= (question.choices ? 2 : 5), `${seen.size} different answers`);
  });
  test(`${name}: short plain sentences and true sums`, () => { holdWords(question); });
  test(`${name}: each version's explanation ends in its own answer`, () => { holdExplained(question); });
}

test('a grant given for need is never set beside a scholarship, which can be for need too', () => {
  const { variants, choices } = QUESTIONS.find((entry) => short(entry) === '6_14G_which-way-to-pay');
  for (const { prompt, choices: own = choices } of variants) assert.equal(own.some(({ label }) => label === 'Scholarship'), !/family needs help|low incomes/.test(prompt), prompt);
});

test('a missed payment is asked about only when it was paid, since an unpaid debt has a later clock', () => {
  for (const name of ['late-payment-year', 'years-left']) {
    const asked = QUESTIONS.find((entry) => short(entry) === `6_14E_${name}`).variants.map(({ prompt }) => prompt).filter((prompt) => !/bankruptcy/.test(prompt));
    assert.ok(asked.length);
    for (const prompt of asked) assert.match(prompt, /missed.*(then|was) paid/);
  }
});

test('every statement in a sorting question is asked, and has one right option', () => {
  for (const [name, options] of Object.entries(SORT)) {
    const question = QUESTIONS.find((entry) => short(entry) === name);
    const tests = Object.values(options).flat();
    assert.equal(question.variants.length, tests.length, name);
    for (const { prompt } of question.variants) assert.equal(tests.filter((entry) => entry.test(prompt)).length, 1, prompt);
    for (const entry of tests) assert.equal(question.variants.filter(({ prompt }) => entry.test(prompt)).length, 1, `${entry} is asked once`);
  }
});

test('nothing prints a sign the app cannot draw, and every table fits a phone', () => {
  for (const question of QUESTIONS) {
    for (const { question: drawn } of samplePathInstances(question, 24)) {
      // "$27{,}000$" shows its braces: an amount is written 27,000 outside the math.
      assert.doesNotMatch(JSON.stringify([drawn.prompt, drawn.choices, drawn.stimulus, drawn.solutionReview, drawn.supportHints, drawn.attemptFeedback]), /\{,\}|\d,\d{3}\$|\{\{/, question.id);
      if (!drawn.stimulus) continue;
      const { headers, rows: lines } = drawn.stimulus.table;
      // Letters across, plus the space each column adds: what 390 wide holds.
      const across = headers.reduce((total, header, index) => total + 3 + Math.max(...[header, ...lines.map((line) => line.cells[index])].map((cell) => String(cell).length)), 0);
      assert.ok(across <= 36, `${question.id}: ${across}`);
    }
  }
});

test('a made-up bank, lender, salary or city says that it is made up', () => {
  for (const question of QUESTIONS.filter((entry) => /Bank \d|Basic need|Salary|Interest/.test(JSON.stringify(entry.stimulus)))) assert.match(question.stimulus.note, /made up/, question.id);
});

test('no question needs a fact it does not give, except the two time limits', () => {
  const limits = QUESTIONS.filter((question) => /\b(7|10|seven|ten)\b[^.]*years|years[^.]*\b(seven|ten)\b/.test(question.supportHints.join(' ')));
  assert.deepEqual(limits.map(short).sort(), ['6_14E_bankruptcy-year', '6_14E_late-payment-year', '6_14E_years-left']);
  for (const { question } of samplePathInstances(QUESTIONS.find((entry) => short(entry) === '6_14E_off-the-report'), 20)) assert.match(question.solutionReview.headline, /about seven years.*up to ten/);
});
