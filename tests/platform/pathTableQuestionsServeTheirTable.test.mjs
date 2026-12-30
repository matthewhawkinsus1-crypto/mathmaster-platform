// A Path question written with a table reaches the student with that table:
// every heading and every row, filled in. The server passes on one shape only,
// `stimulus.table` { headers, rows }; anything else is dropped without a word.
// Each question here goes the whole way a student's does: stored, drawn,
// issued, and served.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { generatePathInstanceWithRetries } from '../../functions/shared/pathQuestionGeneration.mjs';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');
const { compilePathRecordForStorage } = require('../../functions/lib/pathFirestoreShape.js');

const BANK_DIR = new URL('../../functions/seeds/pathQuestionBank/', import.meta.url);
const banks = readdirSync(BANK_DIR).filter((name) => name.endsWith('_pathQuestionBank_seed.json'));
const documentsOf = (name) => {
  const parsed = JSON.parse(readFileSync(new URL(name, BANK_DIR), 'utf8'));
  return Array.isArray(parsed) ? parsed : parsed.documents;
};
const cells = (row) => (Array.isArray(row) ? row : row?.cells || []).map(String);
/** The table as its author wrote it, in whichever shape. */
const authoredTable = (stimulus) => {
  if (!stimulus) return null;
  const table = stimulus.table || (stimulus.kind === 'table' ? stimulus : null);
  return table && { headers: (table.headers || table.columns || []).map(String), rows: (table.rows || []).map(cells) };
};

/** A course question can hold several versions, each with its own table. */
const versionsOf = (item) => (item.variants?.length ? item.variants.map((variant) => ({ ...item, ...variant, id: item.id, variants: undefined })) : [item]);
const draw = (item, seed) => generatePathInstanceWithRetries(
  compilePathRecordForStorage({ ...item, active: item.active !== false }).document, seed, 4,
).question;

const served = async (item) => {
  const question = draw(item, 'table-0');
  assert.ok(question, `${item.id} draws`);
  const plan = await mathPath.buildIssuePlan(question);
  assert.ok(plan.issuable, `${item.id}: ${plan.reason}`);
  const stored = mathPath.buildSanitizedQuestion(question, { questionInstanceId: 'q', attemptsAllowed: 1, toolPayload: plan.toolPayload });
  return mathPath.buildSanitizedQuestion(stored, { questionInstanceId: 'q', attemptsAllowed: 1, toolPayload: mathPath.storedToolPayload(stored), issued: true });
};

test('every question written with a table, in every Path bank, is served with all of it', async (t) => {
  const failures = [];
  let checked = 0;
  for (const name of banks) {
    for (const item of documentsOf(name)) {
      if (item.active === false) continue;
      for (const version of versionsOf(item)) {
        const written = authoredTable(version.stimulus);
        if (!written) continue;
        checked += 1;
        // eslint-disable-next-line no-await-in-loop
        const table = (await served(version)).stimulus?.table;
        const shown = { headers: table?.headers || [], rows: (table?.rows || []).map(cells) };
        const sizes = ({ headers, rows }) => [headers.length, ...rows.map((row) => row.length)].join();
        if (!written.rows.length || sizes(shown) !== sizes(written)) failures.push(`${item.id}: written ${sizes(written)}, served ${sizes(shown)}`);
        else if (/\{\{|undefined|NaN/.test(JSON.stringify(shown))) failures.push(`${item.id}: a blank left in ${JSON.stringify(shown)}`);
      }
    }
  }
  t.diagnostic(`${checked} tables in ${banks.length} banks`);
  assert.ok(checked >= 200, `only ${checked} tables checked`);
  assert.deepEqual(failures, []);
});

/**
 * The row of the table that holds the right choice, when one column lists every
 * choice; null when no column does. "Row $3$" names the row headed "$3$".
 */
const rowOfTheKey = (question) => {
  const field = question.responseFields?.[0];
  const choices = field?.choices?.length ? field.choices : question.choices || [];
  const table = authoredTable(question.stimulus);
  if (!table || choices.length < 2) return null;
  const plain = (text) => String(text).replace(/[$\s]+/g, ' ').trim();
  const names = (choice, cell) => plain(choice.label) === plain(cell) || plain(choice.label).replace(/^\w+ /, '') === plain(cell);
  const key = choices.find((choice) => choice.id === field.expected);
  for (let column = 0; key && column < Math.max(...table.rows.map((row) => row.length)); column += 1) {
    const list = table.rows.map((row) => row[column] ?? '');
    if (choices.every((choice) => list.some((cell) => cell && names(choice, cell)))) return list.findIndex((cell) => cell && names(key, cell));
  }
  return null;
};

// A table's rows stay in the order they were written, so in these questions the
// right choice has a place of its own. The place differs from question to
// question: across the ASVAB ones every row is right equally often.
const ASVAB_WITH_A_PLACE = [
  'mm_asvab_mk_6_7D_row_that_misuses_a_property',
  'mm_asvab_mk_7_2_row_that_sorts_a_value_wrongly',
  'mm_asvab_mk_7_3A_which_calculation_lands_highest',
  'mm_asvab_mk_7_5B_row_that_measures_from_the_radius',
  'mm_asvab_mk_8_2C_largest_of_four_readings',
  'mm_asvab_mk_8_3B_row_that_scales_the_wrong_quantity',
  'mm_asvab_mk_8_4A_triangle_that_cannot_sit_on_the_line',
  'mm_asvab_mk_8_7C_gate_that_cannot_take_its_brace',
  'mm_asvab_mk_A_10D_shared_factor_across_two_brackets',
  'mm_asvab_mk_A_10F_expression_that_is_not_a_difference_of_squares',
  'mm_asvab_mk_A_12E_rearrangement_that_keeps_the_constant_inside',
  'mm_asvab_mk_A_2C_equation_that_is_the_same_line',
];

test('no table points at the right choice: a new question with a fixed place turns this red, and no row is a safe guess', () => {
  const fixed = new Map();
  for (const name of banks) {
    for (const item of documentsOf(name)) {
      if (item.active === false) continue;
      // Versions together: having the right choice in different rows is how a
      // question with fixed choices moves it. A version whose table does not
      // list the choices says nothing about the others, so it is left out.
      const versions = versionsOf(item).filter((version) => authoredTable(version.stimulus));
      const rows = new Set(versions
        .map((version) => Array.from({ length: 24 }, (unused, seat) => rowOfTheKey(draw(version, `row-${seat}`))))
        .filter((places) => !places.includes(null)).flat());
      if (rows.size === 1) fixed.set(item.id, [...rows][0]);
    }
  }
  assert.deepEqual([...fixed.keys()].sort(), ASVAB_WITH_A_PLACE);
  const places = ASVAB_WITH_A_PLACE.map((id) => fixed.get(id));
  assert.deepEqual([0, 1, 2, 3].map((row) => places.filter((place) => place === row).length), [3, 3, 3, 3], 'questions per row');
});

test('the lines cross in each gap of the table, and the marked gap is the one they cross in', () => {
  const item = documentsOf('asvab_pathQuestionBank_seed.json').find((entry) => entry.id === 'mm_asvab_mk_A_3F_between_which_rows_the_lines_cross');
  const gaps = { 0: 0, 1: 0, 2: 0 };
  for (let seat = 0; seat < 300; seat += 1) {
    const question = draw(item, `cross-${seat}`);
    const rows = authoredTable(question.stimulus).rows.map((row) => row.map(Number));
    const crossings = [0, 1, 2].filter((at) => rows[at][1] > rows[at][2] && rows[at + 1][1] < rows[at + 1][2]);
    assert.equal(crossings.length, 1);
    const [at] = crossings;
    const key = question.choices.find((choice) => choice.id === question.responseFields[0].expected);
    assert.deepEqual(key.label.match(/\d+/g).map(Number), [rows[at][0], rows[at + 1][0]]);
    assert.equal(new Set(question.choices.map((choice) => choice.label)).size, 4);
    gaps[at] += 1;
  }
  assert.ok(Math.min(...Object.values(gaps)) >= 60, JSON.stringify(gaps));
});

test('grade 6 unit rates and the grade 7 candidate table: every row is right about as often, and the marked one is right', () => {
  const RIGHT = {
    'mm_gen_6_6_4B_compare-unit-rates': (row, question) => Number(row[2]) / Number(row[1])
      === Math.min(...authoredTable(question.stimulus).rows.map((entry) => Number(entry[2]) / Number(entry[1]))),
    'mm_gen_7_7_11B_candidate-table': (row, question) => {
      const [, m, b, rhs] = /^Use the candidate table for \$(\d+)x([+-] \d+)?=(-?\d+)\$\. Which candidate makes the equation true\?$/.exec(question.prompt);
      return Number(m) * Number(row[0]) + Number((b || '0').replace(' ', '')) === Number(rhs);
    },
  };
  for (const [id, isRight] of Object.entries(RIGHT)) {
    const item = banks.flatMap(documentsOf).find((entry) => entry.id === id);
    const places = new Map();
    for (let seat = 0; seat < 300; seat += 1) {
      const question = draw(item, `place-${seat}`);
      const { rows } = authoredTable(question.stimulus);
      const right = rows.flatMap((row, at) => (isRight(row, question) ? [at] : []));
      assert.deepEqual(right, [rowOfTheKey(question)], `${id}: ${question.prompt} ${JSON.stringify(rows)}`);
      places.set(right[0], (places.get(right[0]) || 0) + 1);
      assert.ok(question.solutionReview.answerSummary.includes(rows[right[0]][0]), 'the solution names it');
    }
    const size = authoredTable(draw(item, 'place-0').stimulus).rows.length;
    assert.ok(places.size === size && Math.min(...places.values()) >= 240 / size, `${id}: ${JSON.stringify([...places])}`);
  }
});
