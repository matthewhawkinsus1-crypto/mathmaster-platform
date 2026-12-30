/*
 * THE SAT HINTS OF TRACK 15: batch, family (without "mm_sat_" and "_v21"), why the old hint goes, the new hint.
 *
 *   long     over the writing standard
 *   flag     a number in it can equal the answer
 *   shared   another family has the same sentence
 *   last     names every step, or the last one, so only arithmetic is left
 *   answer   tells the student the fact the question is about
 *   untrue   not true for every number that can be drawn, or misleading
 *   weak     does not help with a first move
 *
 *   node slice-patches/lane-t15-hints-exams/sat-hints.mjs <batch>   writes that batch into the drafts and both bank copies, and raises familyVersion by one
 *   node slice-patches/lane-t15-hints-exams/sat-hints.mjs --list    prints every old and new hint (on the base)
 *
 * Letters are plain, with no $ signs: Pre-Flight warns a teacher about a $ in a hint.
 * It stops if a family has moved on from the base's version.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

export const NEW_HINTS = [
  // Batch 1: the 14 flagged families, and the first 26 of the rest.
  [1, 'A_2C_5_table_parameter', 'flag', 'Pick one column of the table. Put its x and its output into the rule.'],
  [1, 'A_2E_8_parallel_x_intercept', 'flag, last', 'Parallel lines have the same slope. Find it first from the two points on line ℓ.'],
  [1, 'A_2H_6_greatest_integer_under_constraint', 'long, last', 'Put in the value of x first. How much of the limit is left for the y term?'],
  [1, 'A_2H_8_minimum_integer_under_constraint', 'long, last', 'Put in the value of y first. How much must the x term still supply?'],
  [1, 'A_3A_challenge_1_parameter-from-slope', 'long, shared, weak', 'Get y alone on one side first. Which part of the equation is the slope then?'],
  [1, 'A_3F_1_intersection-from-two-lines', 'long, last', 'What is the same for both lines at the point where they meet? Write that as an equation.'],
  [1, 'A_5B_5_constant_from_solution_set', 'long', 'The end of the solution set is where the two sides are equal. Put that x in.'],
  [1, 'A_7A_challenge_challenge-feature-from-expanded', 'long, last', 'Find h first. Which h makes the x terms match when you multiply out the square?'],
  [1, 'A_8B_4_quadratic-residual', 'shared', 'What does the model give at this x? Work out the squared part first.'],
  [1, 'A_9E_4_exponential-residual', 'shared', 'What does the model give at this x? Do the power before you multiply.'],
  [1, 'A2_3F_challenge_3_challenge-three-constraint-vertex', 'long, last', 'Which two boundaries are not the axes? Write each one with an equals sign.'],
  [1, 'A2_6I_challenge_1_two-reciprocal-sides', 'shared', 'What can you multiply both sides by to clear both fractions? Keep each bottom in parentheses.'],
  [1, 'A2_8C_3_exponential-forecast', 'shared', 'Put the time in for t. What does the exponent tell you to do first?'],
  [1, 'native_1vd_1_mean-symmetric-data', 'long, last', 'Find the total of the values first. How many values share it equally?'],
  [1, 'A_10C_4_quotient-parameter', 'last', 'The bottom divides both terms on top. What is left of each term after you divide?'],
  [1, 'A_11B_5_combine_rational_exponents', 'answer', 'Both powers have the same base. What happens to the exponents when you multiply?'],
  [1, 'A_12B_square-root-function-value', 'last', 'Put the input in for x. What number is under the root then?'],
  [1, 'A_3B_psda_5_observed-vs-model-rate', 'answer', 'Which number in the question is the model\'s rate? Think about what a slope tells you.'],
  // Batch 2: the next 41.
  [2, 'A_3C_3_zero-function', 'last', 'Write the rule in place of f(x). Then which number would you undo first?'],
  [2, 'A_3E_challenge_2_parameter-pass-through-point', 'untrue', 'Find what f gives at that x first. What change takes it to the y of the point?'],
  [2, 'A_5A_3_context_equation', 'answer', 'Which part of the charge is paid only once? How much is left for the miles?'],
  [2, 'A_5B_4_minimum_context', 'last', 'How much more money does the club need to reach its goal? Start there.'],
  [2, 'A_5B_challenge_2_budget', 'last', 'The sensor must be bought first. How much money is left for probes?'],
  [2, 'A_5C_2_elimination_pair', 'weak', 'Make the number in front of one letter match in both equations. What happens if you subtract?'],
  [2, 'A_6B_standard-coefficient-from-vertex', 'last', 'Write the square as two factors and multiply. What does the number in front do to the result?'],
  [2, 'A_7A_minimum-value', 'answer', 'Part of this rule is a square. What is the smallest value a square can have?'],
  [2, 'A_3G_5_graph-solution-context', 'last', 'What is the same for both models at that week? Write it as an equation in x.'],
  [2, 'A_7B_challenge_challenge-coefficient-from-roots', 'last', 'Write a factor for each zero and multiply them out. Where does b come from?'],
  // Batch 3: the next 43.
  [3, 'A_8A_quadratic-formula-friendly', 'untrue', 'Write the left side as two factors. Which x makes each factor zero?'],
  [3, 'A_9B_decay-percent', 'answer', 'Write the factor as a percent. Does it tell you what is kept or what is lost?'],
  [3, 'A_9B_recover-factor-two-periods', 'last', 'How many times is the start multiplied by b to reach the second value?'],
  [3, 'A_9C_initial-from-later-value', 'last', 'Put in the time and work out the power. Then a is the only unknown.'],
  [3, 'A2_2A_absolute-value-interval-maximum', 'answer', 'Sketch the V on this interval. Where is it highest?'],
  [3, 'A2_3F_2_vertical-slice-maximum', 'answer', 'Look at the symbol beside the upper limit. Can y be equal to that number?'],
  [3, 'A2_3G_challenge_1_challenge-greatest-parameter', 'weak', 'Only one inequality has k in it. What does its left side equal at this point?'],
  [3, 'A2_3G_challenge_2_challenge-count-possible-y', 'untrue', 'List the integers from one limit to the other. Which end is allowed, and which is not?'],
  [3, 'A2_4D_recover-vertical-parameter', 'untrue', 'Multiply out the square. How does its constant compare with the one you were given?'],
  [3, 'A2_5D_linear-exponents-both-sides', 'answer', 'The two bases are the same. What must be true of the exponents?'],
  [3, 'A2_3F_challenge_2_challenge-two-boundary-max', 'untrue', 'Work out both limits at this x. Which one stops y first?'],
  [3, 'A2_5D_same-base-equation', 'untrue', 'Write the right side as a product of the base only. How many factors is that?'],
  [3, 'A2_3F_3_boundary-intersection-x', 'last', 'What is the same for both lines where they cross? Write that with the two rules.'],
  [3, 'A_9B_recover-initial-from-output', 'last', 'Put in the input and its output. What does the power come to?'],
  [3, 'A_9E_5_constant-ratio-model', 'last', 'Compare each output with the one before it. What is it multiplied by?'],
  // Batch 4: the last 42.
  [4, 'A2_6E_greater_solution_basic', 'last', 'The bars mean a distance from a center. Which number is the center here?'],
  [4, 'A2_6F_greatest_value_closed', 'last', 'The bars mean a distance from a center. How far from it can x be?'],
  [4, 'A2_6G_point-from-reciprocal-structure', 'last', 'Put the input in for x. What is the bottom of the fraction then?'],
  [4, 'A2_6I_challenge_2_parameter-from-solution', 'last', 'The solution makes the equation true. Put it in for x and work out the bottom.'],
  [4, 'A2_6L_constant-from-point', 'last', 'Put in the known x and y. What is being done to k?'],
  [4, 'A2_6L_product-structure-parameter', 'answer', 'Choose one input and its own output. Put both of them into the rule.'],
  [4, 'A2_7B_cubic_coefficient_parameter', 'last', 'Which terms on the left side join to make the term with k?'],
  [4, 'A2_7C_challenge_quotient_linear_coefficient', 'last', 'Look for a factor on both the top and the bottom. What is left without it?'],
  [4, 'native_circles_ch1_central-inscribed-algebra', 'answer', 'How does a central angle compare with an inscribed angle on the same arc?'],
  [4, 'native_rightTrig_1_pythagorean-hypotenuse', 'last', 'Which theorem links the sides of a right triangle? Write it with the legs you know.'],
  [4, 'A2_7E_cube_parameter', 'untrue', 'Multiply out the right side. Which part of the left side must match its constant?'],
  [4, 'native_rru_1_ratio-scale', 'last', 'Which ingredient do you know in both the ratio and the mixture? Compare its two numbers.'],
];

const root = new URL('../../', import.meta.url);
const idOf = (name) => `mm_sat_${name}_v21`;
const drafts = readdirSync(new URL('drafts/ccmr-v2.1/digitalSAT/', root), { recursive: true }).filter((name) => name.endsWith('.json')).sort().map((name) => `drafts/ccmr-v2.1/digitalSAT/${name}`);
const BANK = 'seed/pathQuestionBank/digitalSAT_pathQuestionBank_seed.json';
const FILES = [BANK, 'functions/seeds/pathQuestionBank/digitalSAT_pathQuestionBank_seed.json', 'drafts/digitalSAT.v2.1.json', ...drafts];
/** Where the object that holds this place begins and ends. A brace inside a string is not a brace. */
const objectAround = (source, place) => {
  const open = [];
  for (let at = 0; at < source.length; at += 1) {
    const mark = source[at];
    if (mark === '"') { at += 1; while (source[at] !== '"') at += source[at] === '\\' ? 2 : 1; } else if (mark === '{') open.push(at);
    else if (mark === '}') { const start = open.pop(); if (start < place && at > place) return [start, at + 1]; }
  }
  throw new Error('no object there');
};
const escaped = (text) => text.replace(/[^\x20-\x7e]/g, (letter) => `\\u${letter.charCodeAt(0).toString(16).padStart(4, '0')}`);
/** The files are written in several styles, so the change is made in the text of the family's own object. */
const changed = (source, id, was, hint, version) => {
  const place = source.search(new RegExp(`"id":\\s*"${id}"`));
  if (place < 0) return null;
  const [start, end] = objectAround(source, place);
  const part = source.slice(start, end);
  const stamp = new RegExp(`("familyVersion":\\s*)${version}(?=\\D)`, 'g');
  const words = [JSON.stringify(was), escaped(JSON.stringify(was))].find((text) => part.includes(text));
  if (!words || part.split(words).length !== 2 || part.match(stamp)?.length !== 1) throw new Error(`${id} is not as the base has it`);
  return source.slice(0, start) + part.replace(stamp, `$1${version + 1}`).replace(words, () => JSON.stringify(hint)) + source.slice(end);
};

if (process.argv[1]?.endsWith('sat-hints.mjs')) {
  const [, , asked] = process.argv;
  const now = new Map(JSON.parse(readFileSync(new URL(BANK, root), 'utf8')).documents.map((family) => [family.id, family]));
  if (asked === '--list') {
    NEW_HINTS.forEach(([batch, name, why, hint]) => console.log(`${idOf(name)} (batch ${batch}; ${why})\n  now ${now.get(idOf(name)).supportHints.join(' || ')}\n  new ${hint}`));
  } else {
    const wanted = NEW_HINTS.filter(([batch]) => String(batch) === asked);
    if (!wanted.length) throw new Error('say which batch: 1, 2, 3 or 4');
    const writes = FILES.map((file) => {
      const before = readFileSync(new URL(file, root), 'utf8');
      const expected = JSON.parse(before);
      if (!expected.documents) return [file, before, before];
      const after = wanted.reduce((source, [, name, , hint]) => {
        const family = now.get(idOf(name));
        const next = changed(source, family.id, family.supportHints[0], hint, family.familyVersion);
        if (next === null) { if (file === BANK) throw new Error(`no ${name}`); return source; }
        Object.assign(expected.documents.find((entry) => entry.id === family.id), { supportHints: [hint], familyVersion: family.familyVersion + 1 });
        return next;
      }, before);
      if (JSON.stringify(JSON.parse(after)) !== JSON.stringify(expected)) throw new Error(`${file} would change in some other way`);
      return [file, before, after];
    });
    // The bank is built again from these drafts: a hint missing there would be undone by the next build.
    wanted.forEach(([, name, , hint]) => {
      const holders = writes.filter(([file, , after]) => drafts.includes(file) && JSON.parse(after).documents?.some((entry) => entry.id === idOf(name) && entry.supportHints.join() === hint));
      if (holders.length !== 1) throw new Error(`${name} is in ${holders.length} draft files`);
    });
    writes.filter(([, before, after]) => before !== after).forEach(([file, , after]) => writeFileSync(new URL(file, root), after));
    console.log(`${wanted.length} hints written`);
  }
}
