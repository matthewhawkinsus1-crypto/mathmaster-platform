/*
 * THE ALGEBRA I HINTS OF TRACK 15: family (without "mm_A_"), version, new hint, and why the old one goes.
 *
 *   long   over the writing standard
 *   leak   says the answer, or the reason a box asks for
 *   flag   a digit or words in it can equal the answer, though it was meant another way
 *   weak   does not help with a first move, or does not fit every number drawn
 *
 *   node slice-patches/lane-t15-hints/algebra1-hints.mjs          writes them, and raises familyVersion by one
 *   node slice-patches/lane-t15-hints/algebra1-hints.mjs --list   prints before and after, for the auditor
 *
 *   ... --root <checkout>      does it in another checkout. Use this where the patch clashes: PR-12 adds versions
 *                              to eight of these families
 *
 * It stops if a hint it replaces is no longer the one that was read (algebra1-before-and-after.txt).
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const NEW_HINTS = [
  ['2A_v2_bounded-range', 0, 'long', 'Put each endpoint of the domain into the rule. The two outputs are the ends of the range.'],
  ['2A_v2_table-domain-range', 0, 'long', 'Only the listed points count. Read the x-values for the domain and the y-values for the range.'],
  ['2A_v2_table-domain-range', 1, 'leak', 'Pick an x-value between two of the points. Does the table give an output for it?'],
  ['2A_v2_context-domain-range', 1, 'weak', 'Find the cost for the fewest hours and for the most hours. Those are the ends of the range.'],
  ['2B_v2_two-points-transfer', 1, 'long', 'Slope tells how much y changes when x goes up by one. Which ratio does that?'],
  ['2C_v2_points-to-equation', 0, 'long', 'Read where the line crosses the $y$-axis first. Then count the rise and run to another grid point.'],
  ['2D_v2_reverse-constant-and-prediction', 1, 'leak', 'Divide y by x for each of the three points. Do you get the same number every time?'],
  ['2F_v2_two-point-reference', 1, 'leak', 'Find the reference slope from the two points first. Then multiply it by the slope the student chose.'],
  ['2G_v2_vertical-graph', 0, 'leak', 'Every point on this line has the same x-value. Keep it, and pick two different heights.'],
  ['2G_v2_horizontal-graph', 0, 'leak', 'Every point on this line has the same height. Keep it, and pick two different x-values.'],
  ['2G_v2_vertical-equation-slope', 0, 'leak', 'Compare the two points. Which coordinate stays the same, and what does that make the run?'],
  ['2G_v2_horizontal-equation-slope', 0, 'leak', 'Compare the two points. Which coordinate stays the same, and what does that make the rise?'],
  ['2G_v2_error-vertical-zero-slope', 0, 'long', 'Subtract the y-values, then the x-values. Which change goes on the bottom of the slope?'],
  ['2G_v2_error-vertical-zero-slope', 1, 'long', 'For each line, find the coordinate that stays the same. Then find the rise and the run.'],
  ['2G_v2_error-vertical-zero-slope', 2, 'long', 'Find the top and the bottom of the ratio. Can you divide by that bottom number?'],
  ['2H_v2_boundary-points-shading-to-inequality', 0, 'leak', 'Write the equation of the line first. Is y larger or smaller above it, and can y equal the line?'],
  ['2H_v2_boundary-points-shading-to-inequality', 1, 'long', 'Find the line through the two boundary points first. Is y at the shaded point larger or smaller?'],
  ['2H_v2_table-boundary-to-inequality', 0, 'leak', 'Write the equation of the boundary first. Is y larger or smaller below it, and can y equal the line?'],
  ['2H_v2_error-analysis-symbol-and-boundary', 0, 'leak', 'Look at how the line is drawn. Are the points on it part of the solution?'],
  ['2H_v2_error-analysis-symbol-and-boundary', 1, 'leak', 'Find y on the line at the x-value of the test point. Then look at how the line is drawn.'],
  ['2I_v2_error-analysis-mixed-variables', 1, 'leak', 'Say what x counts. Which price belongs with that count?'],
  ['2I_v2_reverse-build-system-from-solution', 0, 'weak', 'Take one line at a time. Read where it crosses the y-axis, then count its rise and run.'],
  ['3B_v2_table-rate', 1, 'long', 'Use the same two rows for both changes. Then divide the change in y by the change in x.'],
  ['3B_v2_temperature-rate', 0, 'weak', 'Hourly means for one hour. Share the total change equally among the hours, and keep its sign.'],
  ['3C_v2_multi-feature-intercepts', 1, 'long', 'What is y at every point on the x-axis? What is x at every point on the y-axis?'],
  ['3C_v2_error-zero-vs-intercept', 1, 'long', 'Which coordinate is zero where a graph meets the x-axis? Put that into the equation.'],
  ['3D_v2_graph-solid-below', 1, 'leak', 'Count the rise and run from the y-intercept. Can y equal the line, and which side works?'],
  ['3E_v2_vertical-stretch', 1, 'leak', 'Write the rule for g by multiplying every term of f. Then read the slope from it.'],
  ['3E_v2_reflection-slope', 1, 'leak', 'Write the rule for g one change at a time. Check the slope after each change.'],
  ['3E_v2_recover-shift', 1, 'leak', 'Multiply first and write the new rule. Then do the last step, and see what changes.'],
  ['3F_v2_classify-parallel', 0, 'leak', 'Compare the y-intercepts too. Would the two lines ever meet?'],
  ['3F_v2_classify-parallel', 1, 'leak', 'Get y alone in every equation first. Then compare the slopes and the intercepts in each system.'],
  ['3F_v2_recover-intercept', 1, 'leak', 'Put the x-value of the point into both equations. Do both give the y-value of the point?'],
  ['3H_v2_system-solid-overlap', 1, 'leak', 'Both lines are flat. For each one, test a point above it: is the inequality true there?'],
  ['4A_v2_correlation-positive-noisy', 0, 'long', 'Enter every pair and read r. Its sign gives the direction, and its distance from 0 gives the strength.'],
  ['4A_v2_correlation-scattered', 1, 'long', 'Enter all eight pairs. Read the sign of r first, then drop the sign to judge the strength.'],
  ['4A_v2_correlation-error-visual-guess', 0, 'leak', 'Enter every pair and read r before you decide. Is it 0, as the student says?'],
  ['4A_v2_correlation-context-study', 0, 'weak', 'Enter the practice times as x and the measures as y. Then read the sign and size of r.'],
  ['4B_v2_headline-error', 1, 'leak', 'Did the researchers choose who did this? Think of other ways those students may differ from the rest.'],
  ['5A_v2_distribution', 0, 'long', 'Multiply everything inside the parentheses by the number in front. Then undo the constant.'],
  ['5A_v2_distribution', 1, 'long', 'Look at each step on its own. Are the two sides still equal after it?'],
  ['5A_v2_reverse-constant', 1, 'leak', "Multiply out the left side yourself. Then compare each term with the student's line."],
  ['5B_v2_negative-coefficient-number-line', 0, 'leak', 'Undo the constant first. What happens to the symbol when you divide by a negative number?'],
  ['5C_v2_context-system', 1, 'leak', "Check the student's counts twice. Do they give the right number of items, and the right cost?"],
  ['5C_v2_classify-identical', 0, 'leak', 'Graph the first line, then the second. How many points do they share?'],
  ['6A_v2_graph-domain-range', 0, 'leak', 'Can you put any number in for x? Then ask if the vertex is the lowest or the highest point.'],
  ['6A_v2_downward-range-error', 0, 'leak', 'Which way does this parabola open? Is its vertex the highest point or the lowest?'],
  ['6A_v2_translate-inequality-to-range', 1, 'leak', "Does the graph ever reach the vertex's y-value? What does each symbol say about that value?"],
  ['6C_v2_projectile-model-from-roots-point', 1, 'long', "Put the third point's x-value into Student A's model. Do you get that point's height?"],
  ['7A_v2_standard-form-to-graph', 0, 'long', 'Find the axis of symmetry first. Plot the vertex on it, then one point on each side.'],
  ['7A_v2_standard-form-to-graph', 1, 'long', 'Put A and B into the axis formula first. That x-value gives you the vertex.'],
  ['7C_v2_reflection', 1, 'leak', 'Reflect just the vertex first. What happens to its height?'],
  ['8A_v2_error-missing-plus-minus', 0, 'weak', 'Which two numbers have that square? Set the expression in parentheses equal to each one.'],
  ['8B_v2_quadratic-regression-upward', 1, 'leak', 'Enter all five pairs and choose quadratic regression. Write down a, b and c before you predict.'],
  ['9A_v2_growth-graph-domain-range', 0, 'leak', 'The curve gets close to a flat line. Which side of that line is the whole curve on?'],
  ['9A_v2_reflected-range-graph', 1, 'leak', 'Can a power of a positive base ever be negative? Then think what the negative multiplier does.'],
  ['9A_v2_context-restricted-domain', 0, 'long', 'Can time be negative here? Then find when the model stops being used.'],
  ['9C_v2_nonconsecutive-data-model', 1, 'leak', 'Subtract neighboring outputs, then divide them. Which one gives the same number each time?'],
  ['9D_v2_construct-decay', 0, 'long', 'For each x, work out the power first. Multiply by the number in front, then finish the rule.'],
  ['9D_v2_error-asymptote-shift', 0, 'leak', 'As x gets large, the power gets close to 0. What does y get close to then?'],
  ['9E_v2_exponential-regression-growth', 1, 'long', 'Run exponential regression on all four rows. To check b, divide each output by the one before it.'],
  ['9E_v2_exponential-regression-growth', 2, 'weak', 'Enter all seven pairs before you run exponential regression. Write down a and b, then predict.'],
  ['10B_v2_binomial-product', 0, 'long', 'Multiply each term in one factor by each term in the other. Then combine the x-terms.'],
  ['10D_v2_reverse-factor-from-expanded', 3, 'leak', "Multiply the student's answer back out. Which term does not match the original?"],
  ['10F_v2_reverse-conjugates-to-factor', 2, 'leak', 'Multiply out both products, one term at a time. Then compare their x-terms.'],
  ['10F_v2_reverse-conjugates-to-factor', 3, 'leak', "Multiply out the student's square. Does it have a term that the original does not?"],
  ['11B_v2_add-rational-exponents', 2, 'leak', 'The outside exponent says how many times to multiply. Write the power that many times, then combine.'],
  ['11B_v2_add-rational-exponents', 3, 'leak', 'Write out x squared times x cubed. What happens to the exponents when you multiply?'],
  ['12A_v2_error-repeated-output', 0, 'long', 'Picture a vertical line moving across the graph. Does it ever touch two points at once?'],
  ['12A_v2_error-repeated-output', 3, 'long', 'After the swap, look only at the first numbers. Does one appear with two different partners?'],
  ['12A_v2_table-function', 0, 'leak', 'Look down the input column. Does any input repeat with a different output?'],
  ['12A_v2_ordered-pairs-nonfunction', 0, 'leak', 'Look only at the first number in each pair. Does one repeat with a different second number?'],
  ['12C_v2_error-term-number-as-value', 2, 'leak', 'Is the input a position in the sequence, or a value? Is there a term between two positions?'],
  ['12C_v2_error-term-number-as-value', 3, 'leak', 'Which number tells the position of a term, and which tells its value? One depends on the other.'],
  ['12D_v2_nonconsecutive-terms-to-formula', 0, 'long', 'Find the common difference first. Then step back from the first given term to term 1.'],
  ['12D_v2_nonconsecutive-terms-to-formula', 1, 'leak', "Use the student's rule to find the first term. Does it match the one given?"],
  ['12D_v2_nonconsecutive-terms-to-formula', 2, 'leak', 'Count the steps between the two given terms. Share the change in value equally among them.'],
  ['12D_v2_geometric-decay-terms-to-formula', 0, 'leak', 'Divide any term by the one before it. That gives r.'],
  ['12E_v2_temperature-style', 1, 'long', 'The bottom number divides everything on top. Undo that first, on both sides.'],
  ['12E_v2_factor-target-variable', 2, 'leak', "How many X's are on the right side in all? What was added after them?"],
  // These held a digit of a formula (an exponent, a subscript) that can equal the answer, or words of the right choice.
  ['2C_v2_nonconsecutive-points-model', 1, 'flag', 'Write the rule from the two reliable points. Then put in the third x-value and compare the y-values.'],
  ['2F_v2_table-reference-perpendicular', 0, 'flag', "Find the table's slope first. A perpendicular slope is its reciprocal with the opposite sign."],
  ['2F_v2_table-reference-perpendicular', 1, 'flag', 'The slope is given. Flip it over and change its sign, then use the point.'],
  ['3A_v2_error-reciprocal-slope', 0, 'flag', "Slope compares rise to run. Which of the student's two numbers is the rise?"],
  ['3B_v2_table-rate', 0, 'flag', 'Subtract the y-values of two rows, then their x-values. Which change do you divide by?'],
  ['5C_v2_context-system', 2, 'flag', "Put the student's counts into both equations. Does each total match the problem?"],
  ['6B_v2_vertex-point-full-equation', 1, 'flag', 'Put the point into vertex form. When x is one more than h, what is the squared part?'],
  ['6B_v2_error-forgets-square-offset', 1, 'leak', 'Put the extra point into vertex form. What is a multiplied by before you add k?'],
  ['6C_v2_graph-to-factored-equation', 1, 'flag', "Put the extra point's x-value into the student's equation. How does your y compare with the real one?"],
  ['7B_v2_missing-root-from-sum', 1, 'flag', "Add the student's two zeros, then multiply them. Compare each result with the two facts."],
  ['7C_v2_horizontal-shift', 1, 'flag', 'Which x makes the squared part zero? What is y at that x?'],
  ['7C_v2_recover-shift', 1, 'flag', 'The vertex gives h and k. Put the other point into vertex form to find a.'],
  ['9B_v2_recover-start', 2, 'flag', 'Find the value after one period. What part of the start is left, and what part is gone?'],
  ['10A_v2_reverse-missing-polynomial', 1, 'flag', 'Line up the terms with the same power of x. Q has no x-term to add.'],
  ['10D_v2_reverse-factor-from-expanded', 2, 'flag', "Multiply the student's answer back out, one term at a time. Does every term match?"],
  ['12B_v2_evaluate-negative-input', 2, 'flag', 'Work out each side on its own. Does the shift happen before or after you use the rule?'],
  // Graph questions: the number is one of the values to report, or a point to plot.
  ['7A_v2_vertex-form-construct-and-analyze', 0, 'flag', 'The vertex is where the squared part is zero. What does the sign in front tell you?'],
  ['7A_v2_zeros-intercepts-full-attributes', 0, 'flag', 'Put zero in for y to find the zeros. Put zero in for x to find the y-intercept.'],
  ['7A_v2_error-vertex-is-yintercept', 0, 'flag', 'Where does a graph meet the y-axis? Put that x-value into the function.'],
  ['7A_v2_projectile-context-full-features', 0, 'flag', 'Find the time that makes the squared part zero. What is the height at that time?'],
  ['9D_v2_construct-growth', 0, 'flag', 'Work out the power for each x first. Far to the left, what does y get close to?'],
  ['9D_v2_context-growth-graph', 1, 'flag', 'A negative exponent means divide by the base. Do that before you add or subtract the last number.'],
  ['9D_v2_context-decay-graph', 0, 'flag', 'Each period keeps the same part of the amount before it. Multiply by that part each time.'],
  ['12C_v2_plot-discrete-arithmetic', 0, 'leak', 'Each point pairs a term number with its value. How does the value change from term to term?'],
  // Added after the audit's reading of the hints first left alone.
  ['2C_v2_error-analysis-table-equation', 1, 'leak', "Test each student's rule on every row of the table. Which one always gives the right y?"],
  ['8A_v2_solve-square-root-property', 0, 'leak', 'Which two numbers have that square? Set the inside equal to each one.'],
  ['12A_v2_error-repeated-output', 1, 'weak', 'Look for an x-value that is listed twice. Do its two rows have the same y?'],
  ['12B_v2_evaluate-negative-input', 3, 'leak', 'Work out each side by itself. Which one changes the sign before you use the rule?'],
  ['2A_v2_context-domain-range', 3, 'leak', 'What does the tank hold before any time passes? What does each minute do to that amount?'],
  ['2F_v2_error-keeps-same-slope', 1, 'leak', 'Check each candidate on two things: its slope, and the point it must pass through.'],
];

const at = process.argv.indexOf('--root');
const root = at === -1 ? new URL('../../', import.meta.url) : pathToFileURL(`${resolve(process.argv[at + 1])}/`);
const drafts = readdirSync(new URL('drafts/fidelity-v2/algebra1/', root)).filter((name) => name.endsWith('.json')).map((name) => `drafts/fidelity-v2/algebra1/${name}`);
const FILES = ['drafts/algebra1.json', 'seed/pathQuestionBank/algebra1_pathQuestionBank_seed.json', 'functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json', ...drafts];
export const changedFamilies = [...new Set(NEW_HINTS.map(([family]) => `mm_A_${family}`))];
const holder = (family, version) => (version === 0 ? family : family.variants[version]);
// A version with no hint of its own shows its family's.
const hintsNow = (family, version) => holder(family, version).supportHints || family.supportHints;

if (process.argv[1]?.endsWith('algebra1-hints.mjs')) {
  const bankNow = JSON.parse(readFileSync(new URL(FILES[1], root), 'utf8')).documents;
  if (process.argv[2] === '--list') {
    NEW_HINTS.forEach(([name, version, why, hint]) => {
      const family = bankNow.find((entry) => entry.id === `mm_A_${name}`);
      console.log(`${family.id} [${version}] ${why}\n  now ${hintsNow(family, version).join(' || ')}\n  new ${hint}`);
    });
  } else {
    const read = readFileSync(new URL('algebra1-before-and-after.txt', import.meta.url), 'utf8').split('\n').filter((line) => line.startsWith('  now ')).map((line) => line.slice(6));
    NEW_HINTS.forEach(([name, version], index) => {
      const now = hintsNow(bankNow.find((entry) => entry.id === `mm_A_${name}`), version).join(' || ');
      if (now !== read[index]) throw new Error(`mm_A_${name} [${version}] now says "${now}", not what was read`);
    });
    const before = new Map(bankNow.map((family) => [family.id, family.familyVersion]));
    FILES.forEach((file) => {
      const url = new URL(file, root);
      const source = readFileSync(url, 'utf8');
      const bank = JSON.parse(source);
      if (`${JSON.stringify(bank, null, 2)}\n` !== source && JSON.stringify(bank, null, 2) !== source) throw new Error(`${file} is not written the usual way`);
      const touched = new Set();
      NEW_HINTS.forEach(([name, version, , hint]) => {
        const family = bank.documents.find((entry) => entry.id === `mm_A_${name}`);
        if (!family) { if (file.includes('fidelity')) return; throw new Error(`${file} has no ${name}`); }
        if (!holder(family, version)) throw new Error(`${name} has no version ${version}`);
        holder(family, version).supportHints = [hint];
        touched.add(family);
      });
      touched.forEach((family) => {
        if (family.familyVersion !== before.get(family.id)) throw new Error(`${family.id} is at another version in ${file}`);
        family.familyVersion += 1;
      });
      if (touched.size) writeFileSync(url, `${JSON.stringify(bank, null, 2)}${source.endsWith('\n') ? '\n' : ''}`);
    });
    console.log(`${NEW_HINTS.length} hints in ${changedFamilies.length} families`);
  }
}
