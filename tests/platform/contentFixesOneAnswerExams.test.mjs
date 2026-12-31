/*
 * TEST-PREP QUESTIONS WITH ONE RIGHT ANSWER (content review, group 2).
 *
 * Each question below had two right options, a key a rival also met, or a
 * prompt that could be read more than one way. For each one, on 25 draws, the
 * question a student is served is graded by the server's own Path grader: the
 * keyed answer is right and every other option (or, for a typed answer, three
 * others) is wrong. Where an option could tie the key, the mathematics is
 * worked again here, away from the bank's own key.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { generatePathInstanceWithRetries } from '../../functions/shared/pathQuestionGeneration.mjs';
import { issueAsServed } from '../../scripts/lib/pathBankAnswerSweep.mjs';

const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const CHANGED = {
  asvab: [
    'mm_asvab_ar_6_4G_decimal_price_to_total',
    'mm_asvab_ar_6_5C_which_two_match',
    'mm_asvab_ar_6_3B_identify_the_factor',
    'mm_asvab_ar_8_12A_rate_difference_on_one_loan',
    'mm_asvab_ar_8_12A_term_difference_on_one_loan',
    'mm_asvab_ar_8_8B_which_equation_balances',
    'mm_asvab_ar_8_12D_compound_against_a_simple_deposit',
    'mm_asvab_mk_6_8B_rearranging_does_not_change_area',
    'mm_asvab_mk_6_7C_which_pair_is_equivalent',
    'mm_asvab_mk_7_3A_balance_after_weekly_falls',
    'mm_asvab_mk_7_4A_doubling_the_speed',
    'mm_asvab_mk_7_5C_doubling_lengths_and_area',
    'mm_asvab_mk_7_8A_halving_instead_of_thirding',
    'mm_asvab_mk_7_8B_forgetting_the_triangle',
    'mm_asvab_mk_7_8C_area_from_the_near_rectangle',
    'mm_asvab_mk_7_9A_doubling_every_edge',
    'mm_asvab_mk_7_9D_what_the_net_of_a_box_holds',
    'mm_asvab_mk_7_9D_doubling_the_lateral_surface',
    'mm_asvab_mk_8_2B_halving_instead_of_rooting',
    'mm_asvab_mk_8_3B_every_point_moves_the_same_distance',
    'mm_asvab_mk_8_4A_why_the_triangles_agree',
    'mm_asvab_mk_8_4A_steeper_looking_stretch',
    'mm_asvab_mk_8_4B_what_makes_a_relationship_proportional',
    'mm_asvab_mk_8_4B_which_set_of_pairs_is_proportional',
    'mm_asvab_mk_8_4B_straight_does_not_mean_proportional',
    'mm_asvab_mk_8_4C_first_row_read_as_the_intercept',
    'mm_asvab_mk_8_5A_which_pairs_share_one_constant',
    'mm_asvab_mk_8_5E_tripling_adds_three',
    'mm_asvab_mk_8_5F_is_this_situation_proportional',
    'mm_asvab_mk_8_5F_two_straight_graphs',
    'mm_asvab_mk_8_5F_steady_increase_read_as_proportional',
    'mm_asvab_mk_8_5H_doubling_the_amount',
    'mm_asvab_mk_8_6A_circumference_used_as_the_base',
    'mm_asvab_mk_8_6B_what_three_pourings_establish',
    'mm_asvab_mk_8_6B_thirding_the_radius',
    'mm_asvab_mk_8_7B_curved_surface_unrolled',
    'mm_asvab_mk_8_7B_ends_left_out_of_the_total',
    'mm_asvab_mk_8_7D_adding_the_two_moves',
    'mm_asvab_mk_8_8A_inequality_from_a_balance',
    'mm_asvab_mk_8_8A_unknown_collected_too_early',
    'mm_asvab_mk_8_8C_total_mass_on_a_pan',
    'mm_asvab_mk_8_8D_why_the_angles_total_180',
    'mm_asvab_mk_8_9_what_the_crossing_point_means',
    'mm_asvab_mk_8_9_checked_in_one_equation_only',
    'mm_asvab_mk_A_2C_standard_form_from_a_description',
    'mm_asvab_mk_A_2I_system_from_a_count_and_a_total',
    'mm_asvab_mk_A_3F_between_which_rows_the_lines_cross',
    'mm_asvab_mk_A_5C_what_to_multiply_to_eliminate',
    'mm_asvab_mk_A2_6L_inverse_treated_as_direct',
    'mm_asvab_ar_6_4C_total_crew_from_one_side',
    'mm_asvab_ar_6_5A_drawn_length_from_a_budget',
    'mm_asvab_ar_6_4G_bill_with_tip_and_split',
    'mm_asvab_ar_6_4H_material_in_two_units',
    'mm_asvab_ar_6_5B_which_shift_cleared_the_larger_share',
    'mm_asvab_ar_7_13F_list_price_behind_a_till_receipt',
    'mm_asvab_ar_8_12A_monthly_payment_on_a_loan',
    'mm_asvab_ar_A2_6L_hours_after_the_crew_changes',
    'mm_asvab_ar_6_9C_space_left_on_a_shelf',
    'mm_asvab_mk_6_3D_diagnosing_a_double_negative',
    'mm_asvab_mk_6_8C_trapezoid_formula_without_the_halving',
    'mm_asvab_mk_7_11A_dividing_an_inequality_by_a_negative',
    'mm_asvab_mk_8_7D_saving_from_cutting_the_corner',
    'mm_asvab_mk_A_2A_claim_about_a_range_on_a_closed_domain',
    'mm_asvab_mk_A_2C_standard_form_with_a_discount',
    'mm_asvab_mk_A_2I_system_with_a_refund',
    'mm_asvab_mk_A_5A_sound_first_step_on_two_brackets',
    'mm_asvab_mk_A_8A_claim_about_two_distinct_solutions',
    'mm_asvab_mk_A_10E_perimeter_from_a_factored_area',
    'mm_asvab_mk_A2_4F_first_step_on_a_scaled_root',
    'mm_asvab_mk_A2_6E_other_solution_of_an_absolute_value_equation',
    'mm_asvab_mk_A2_7D_claim_about_testing_a_factor',
  ],
  digitalSAT: [
    'mm_sat_A_12E_adv_3_shifted-quadratic-formula_v21',
    'mm_sat_A_12E_challenge_2_solve-parameter-generated_v21',
    'mm_sat_A_2I_4_table_to_system_v21',
    'mm_sat_A_2I_6_irregular_two_tables_v21',
    'mm_sat_A_3A_challenge_3_coordinate-parameter-slope_v21',
    'mm_sat_A_5C_4_substitution_v21',
    'mm_sat_A2_3E_challenge_1_challenge-rental-plan_v21',
    'mm_sat_A2_3G_3_context-possible-combination_v21',
    'mm_sat_A2_6J_challenge_1_hidden-hole_v21',
    'mm_sat_A2_7G_1_variable-radical-square-factor_v21',
    'mm_sat_A2_8C_2_quadratic-maximum-decision_v21',
    'mm_sat_native_areaVolume_ch3_composite-prism-volume_v21',
    'mm_sat_native_prob_ch1_union-overlap_v21',
  ],
  act: [
    'mm_act_ies_rnps_ch3_fraction-decimal-chain_v21',
    'mm_act_ies_simpleequationsinequalities_4_capacity-inequality_v21',
  ],
};
const bank = (name) => new Map(JSON.parse(readFileSync(new URL(`../../seed/pathQuestionBank/${name}_pathQuestionBank_seed.json`, import.meta.url), 'utf8')).documents.map((row) => [row.id, row]));
const BANKS = Object.fromEntries(Object.keys(CHANGED).map((name) => [name, bank(name)]));
const draws = (name, id, count = 25) => Array.from({ length: count }, (unused, index) => {
  const { question, reason } = generatePathInstanceWithRetries(BANKS[name].get(id), `one-answer-${index}`, 4);
  assert.ok(question, `${id} draw ${index}: ${reason}`);
  return question;
});
const labels = (question) => question.choices.map((choice) => choice.label);
const keyLabel = (question) => question.choices.find((choice) => choice.id === question.responseFields[0].expected).label;

for (const [name, ids] of Object.entries(CHANGED)) {
  for (const id of ids) {
    test(`${id}: the key is right and everything else is wrong`, async () => {
      for (const question of draws(name, id)) {
        const [field] = question.responseFields;
        const { stored, served } = await issueAsServed(question);
        const mark = async (value) => (await mathPath.gradePathToolResponse(stored.privateGrading, { responses: { [field.id]: value } })).isCorrect === true;
        assert.doesNotMatch(JSON.stringify([question.prompt, question.choices, question.stimulus, question.solutionReview, question.supportHints]), /\{\{|undefined|NaN|\d\.\d{5,}/, id);
        if (question.choices?.length) {
          assert.equal(new Set(labels(question)).size, question.choices.length, `${id}: four different options`);
          for (const choice of served.choices) assert.equal(await mark(choice.id), choice.label === keyLabel(question), `${id}: ${choice.label}`);
        } else {
          const [top, bottom = 1] = String(field.expected).split('/').map(Number);
          assert.equal(await mark(String(field.expected)), true, `${id}: ${field.expected}`);
          for (const off of [1, -1, 2]) assert.equal(await mark(`${top + off * bottom}/${bottom}`), false, `${id}: ${field.expected} off by ${off}`);
        }
      }
    });
  }
}

const numbers = (text) => String(text).replace(/\\\$/g, '').match(/-?\d+(?:\.\d+)?/g).map(Number);
const proportional = (label) => { const [a, b, c, d] = numbers(label); return a * d === b * c; };

test('exactly one option pair is proportional', () => {
  for (const id of ['mm_asvab_mk_8_4B_which_set_of_pairs_is_proportional', 'mm_asvab_mk_8_5A_which_pairs_share_one_constant']) {
    for (const question of draws('asvab', id, 60)) assert.deepEqual(labels(question).filter(proportional), [keyLabel(question)], id);
  }
});

test('the system in the wrong option is never the two functions in the other order', () => {
  const lines = (label) => [...label.matchAll(/y=(-?\d+)x ([+-]) (\d+)/g)].map(([, m, sign, b]) => `${m}x${sign}${b}`).sort().join(' and ');
  for (const id of ['mm_sat_A_2I_4_table_to_system_v21', 'mm_sat_A_2I_6_irregular_two_tables_v21']) {
    for (const question of draws('digitalSAT', id, 200)) assert.equal(new Set(labels(question).map(lines)).size, 4, id);
  }
});

test('the substitution system is never one line twice', () => {
  for (const { prompt } of draws('digitalSAT', 'mm_sat_A_5C_4_substitution_v21', 200)) {
    const [, slope, across] = prompt.match(/y=(-?\d+)x.*?\$(\d+)x\+y=/);
    assert.notEqual(Number(slope) + Number(across), 0, prompt);
  }
});

test('one radical option equals the root, by value', () => {
  const value = (label, x) => { const [, k, power, m] = label.replace(/\$/g, '').match(/^(\d+)x(\^2)?\\sqrt\{(\d+)\}$/); return k * x ** (power ? 2 : 1) * Math.sqrt(m); };
  for (const question of draws('digitalSAT', 'mm_sat_A2_7G_1_variable-radical-square-factor_v21', 60)) {
    const inside = Number(question.prompt.match(/\\sqrt\{(\d+)x\^2\}/)[1]);
    assert.deepEqual(labels(question).filter((label) => Math.abs(value(label, 3) - Math.sqrt(inside * 9)) < 1e-9), [keyLabel(question)]);
  }
});

test('the numbers drawn make each question true', () => {
  for (const { prompt } of draws('asvab', 'mm_asvab_ar_6_4G_decimal_price_to_total', 100)) assert.match(prompt, /What do \d+ of them/);
  for (const { prompt } of draws('asvab', 'mm_asvab_ar_8_8B_which_equation_balances', 100)) {
    const [feeA, rateA, feeB, rateB] = numbers(prompt);
    assert.ok((feeB - feeA) / (rateA - rateB) > 0, prompt);
  }
  for (const { prompt } of draws('asvab', 'mm_asvab_ar_A2_6L_hours_after_the_crew_changes', 100)) {
    const [people, hours, worked, more] = numbers(prompt);
    assert.equal((people * (hours - worked)) % (people + more), 0, prompt);
  }
});
