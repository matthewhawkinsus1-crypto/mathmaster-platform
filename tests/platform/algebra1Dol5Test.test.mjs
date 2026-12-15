/*
 * ALGEBRA I · DISTRICT DOL #5 TEST, REGULAR AND HONORS: A PLATFORM TEST.
 *
 *   teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Test.json        the import
 *   teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Test_Honors.json the import
 *   functions/seeds/secureAssessments/algebra1_dol5_test.json          the secure bank
 *   scripts/content/build-algebra1-dol5-test.mjs                       writes all three
 *
 * Each import is a Test Cycle: a 13-question secure Test on the district
 * DOL #5 blueprint, Corrections for a student below 70, and a Retest (the
 * make-up) capped at 70. No review is required. What is held here:
 *
 *   - the committed files are exactly what the builder writes;
 *   - the blueprint, place by place, is the DOL #5 Review's 13 TEKS, and the
 *     policy is the one the teacher asked for, written out as literals;
 *   - EVERY KEY OF EVERY VERSION is worked out here from what that version
 *     shows the student (the prompt, the table, the graph), never read back
 *     from the key, and the secure grader marks it right and marks a wrong
 *     answer wrong;
 *   - no hint or feedback line gives the answer, and every version has a
 *     worked solution and the usual mistake;
 *   - the server's own Test Cycle preflight passes with the families resolved
 *     as a fresh install resolves them (the bundled seed);
 *   - a class gets different Tests with no key in what a student receives;
 *     each place has two parallel families (form A and form B) that share no
 *     version, so a failing student's Corrections and Retest are on the form
 *     they did not see;
 *   - the Honors test is deeper: DOK 3 at places 8, 11 and 13, find the
 *     error, several representations and real-world models.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { all, create } from 'mathjs';
import {
  ANCHOR_PLACES, BANK_PATH, BLUEPRINT_ORDER, HONORS_FILE, OUTPUTS, REGULAR_FILE,
} from '../../scripts/content/build-algebra1-dol5-test.mjs';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { reviewImportForHonors } from '../../scripts/lib/honorsImportReview.mjs';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { gradeMultiAnswerResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import { hintRevealsAnswer, buildPrivateSupport, buildAttemptSupportPayload } from '../../functions/shared/pathSolutionSupport.mjs';
import { buildSecureIssuancePlan, planRequiresLiveGeneration } from '../../functions/shared/testCycleIssuance.mjs';
import { buildPerformanceProfile, buildCorrectionPlan } from '../../functions/shared/testCycleCorrections.mjs';
import { buildRetestBlueprint } from '../../functions/shared/testCycleRetest.mjs';
import { normalizeTestCyclePolicy } from '../../functions/shared/testCyclePolicy.mjs';
import { resolveTestCycleStage } from '../../functions/shared/testCycleStages.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const mathPath = require('../../functions/lib/mathPath.js');
const common = require('../../functions/functionsCommon.js');
const testCycleLib = require('../../functions/lib/testCycle');

const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const IMPORTS = [['regular', REGULAR_FILE], ['Honors', HONORS_FILE]].map(([name, file]) => {
  const text = read(file);
  return { name, file, text, raw: JSON.parse(text) };
});
const [REGULAR, HONORS] = IMPORTS;
const bank = JSON.parse(read(BANK_PATH));
const families = bank.documents;
const byId = new Map(families.map((family) => [family.id, family]));
/** Each place's two parallel families, form A and form B, in blueprint order. */
const formsOf = (entry) => entry.raw.testBlueprint.targets.map((target) => target.familyIds.map((id) => byId.get(id)));
const checkOf = (family) => CHECKS[family.id.replace(/_[ab]$/, '')];

/* ------------------------------------------------- mathematics, done here */

const exact = create(all, { number: 'Fraction' });
const ascii = (text) => String(text).replace(/[−–]/g, '-');
const F = (value) => exact.fraction(typeof value === 'object' ? value : ascii(value));
const same = (left, right) => exact.equal(F(left), F(right));
const numbersIn = (text) => (ascii(text).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
const field = (version, id) => version.responseFields.find((entry) => entry.id === id);
const key = (version, id) => field(version, id).expected;
const setOf = (text) => ascii(text).replace(/[{}]/g, '').split(',').map((entry) => Number(entry.trim()));
const pairOf = (text) => ascii(text).replace(/[()]/g, '').split(',').map((entry) => F(entry.trim()));
const cells = (table) => table.rows.map((row) => row.cells.map((cell) => Number(ascii(cell))));
const panelTable = (version, title) => version.stimulus.panels.find((panel) => panel.title === title).table;

/** a·x + b·y + c = 0 for an equation, read by evaluating its two sides. */
const linearOf = (text) => {
  const [left, right] = ascii(text).replace(/(\d|\))([a-z(])/g, '$1*$2').split('=');
  const side = (expression, x, y) => F(exact.evaluate(expression, { x: F(x), y: F(y) }));
  const gap = (x, y) => exact.subtract(side(left, x, y), side(right, x, y));
  const c = gap(0, 0);
  return { a: exact.subtract(gap(1, 0), c), b: exact.subtract(gap(0, 1), c), c };
};
/** The key names the line y = m·x + b. */
const keyIsLine = (text, m, b) => {
  const { a, b: coefficientY, c } = linearOf(text);
  assert.ok(!exact.equal(coefficientY, 0), `${text} names y`);
  assert.ok(exact.equal(exact.divide(exact.unaryMinus(a), coefficientY), F(m)) && exact.equal(exact.divide(exact.unaryMinus(c), coefficientY), F(b)), `${text} is y = ${m}x + ${b}`);
};
/** The slope and intercept of the line through a stimulus line's two points. */
const lineOfPoints = ({ points: [p, q] }) => {
  const m = exact.divide(exact.subtract(F(q.y), F(p.y)), exact.subtract(F(q.x), F(p.x)));
  return { m, b: exact.subtract(F(p.y), exact.multiply(m, F(p.x))) };
};
const meet = (one, two) => {
  const x = exact.divide(exact.subtract(two.b, one.b), exact.subtract(one.m, two.m));
  return { x, y: exact.add(exact.multiply(one.m, x), one.b) };
};
/** "y = 3x − 4", "y = (2/3)x + 1", "y = −x" as a student reads it. */
const promptLine = (text) => {
  const match = ascii(text).trim().match(/^y = (?:\((-?\d+)\/(\d+)\)|(-?\d*))x(?: ([+-]) (\d+))?$/);
  assert.ok(match, `a line: ${text}`);
  const m = match[1] ? exact.divide(F(match[1]), F(match[2])) : F(match[3] === '' ? 1 : match[3] === '-' ? -1 : match[3]);
  const b = match[4] ? F(`${match[4] === '-' ? '-' : ''}${match[5]}`) : F(0);
  return { m, b };
};
const slopeOfRows = (rows, i, j) => exact.divide(F(rows[j][1] - rows[i][1]), F(rows[j][0] - rows[i][0]));
const lineOfTable = (rows) => {
  const m = slopeOfRows(rows, 0, 1);
  rows.forEach((row, index) => { if (index) assert.ok(exact.equal(slopeOfRows(rows, 0, index), m), 'the table is linear'); });
  return { m, b: exact.subtract(F(rows[0][1]), exact.multiply(m, F(rows[0][0]))) };
};

/**
 * One independent check per family: what its prompt and stimulus say, worked
 * again. Each asserts.
 */
const CHECKS = {
  a1_dol5_t01_domain_range_table(v) {
    const [p, low, high] = numbersIn(v.prompt);
    const rows = cells(v.stimulus.table);
    assert.deepEqual(rows.map((row) => row[0]), Array.from({ length: high - low + 1 }, (_, i) => low + i), 'every number of tickets');
    rows.forEach(([x, y]) => assert.equal(y, p * x));
    assert.deepEqual(setOf(key(v, 'domain')), rows.map((row) => row[0]));
    assert.deepEqual(setOf(key(v, 'range')), rows.map((row) => row[1]));
  },
  a1_dol5_t02_function_from_table(v) {
    const { m, b } = lineOfTable(cells(v.stimulus.table));
    keyIsLine(key(v, 'function'), m, b);
  },
  a1_dol5_t03_system_from_tables(v) {
    for (const [id, title] of [['line1', 'Line 1'], ['line2', 'Line 2']]) {
      const { m, b } = lineOfTable(cells(panelTable(v, title)));
      keyIsLine(key(v, id), m, b);
    }
    assert.ok(!cells(panelTable(v, 'Line 1')).some((row) => row[0] === 0), 'Line 1 has no x = 0 row');
  },
  a1_dol5_t04_write_system(v) {
    const [t1, n1, three, t2, two, n2] = numbersIn(v.prompt);
    assert.deepEqual([three, two], [3, 2]);
    const scaled = ({ a, b, c }) => [a, b, c].map((value) => String(exact.divide(value, a)));
    assert.deepEqual(scaled(linearOf(key(v, 'garcia'))), scaled({ a: F(n1), b: F(3), c: F(-t1) }));
    assert.deepEqual(scaled(linearOf(key(v, 'lee'))), scaled({ a: F(2), b: F(n2), c: F(-t2) }));
  },
  a1_dol5_t05_points_to_graph(v) {
    const line = promptLine(v.prompt.match(/line (y = [^,]+),/)[1]);
    const q = Number(v.prompt.match(/x-coordinate (\d+),/)[1]);
    const at = (x) => exact.add(exact.multiply(line.m, F(x)), line.b);
    const [x0, y0] = pairOf(key(v, 'yIntercept'));
    assert.ok(exact.equal(x0, 0) && exact.equal(y0, line.b));
    for (const [id, x] of [['right', q], ['left', -q]]) {
      const [px, py] = pairOf(key(v, id));
      assert.ok(exact.equal(px, F(x)) && exact.equal(py, at(x)), `${id}: ${key(v, id)}`);
    }
  },
  a1_dol5_t06_intercepts_from_graph(v) {
    const { m, b } = lineOfPoints(v.stimulus.graph.lines[0]);
    assert.ok(same(key(v, 'yIntercept'), b));
    assert.ok(same(key(v, 'xIntercept'), exact.divide(exact.unaryMinus(b), m)));
  },
  a1_dol5_t07_rectangle_perimeter(v) {
    const [k, d, c, perimeter] = numbersIn(v.prompt);
    const x = (perimeter / 2 - c + k * d) / (k + 1);
    assert.ok(Number.isInteger(x));
    assert.equal(Number(key(v, 'ab')), k * (x - d));
    assert.equal(Number(key(v, 'bc')), x + c);
    assert.ok(Number(key(v, 'ab')) > Number(key(v, 'bc')), 'the length is the longer side');
  },
  a1_dol5_t08_distributive_both_sides(v) {
    const [a, b, c, d] = numbersIn(v.prompt);
    const n = Number(key(v, 'n'));
    assert.equal(a * (n - b), c * (n + d));
  },
  a1_dol5_t09_count_and_value(v) {
    const [c, a, n, t] = numbersIn(v.prompt);
    const deluxe = Number(key(v, 'deluxe'));
    assert.equal(c * (n - deluxe) + a * deluxe, t);
    assert.ok(deluxe > 0 && deluxe < n);
  },
  a1_dol5_t10_substitution_fraction(v) {
    const [p, q, zero, k] = numbersIn(v.prompt);
    assert.equal(zero, 0);
    const x = F(key(v, 'x'));
    assert.ok(exact.equal(exact.subtract(exact.multiply(F(p), x), exact.multiply(F(q), exact.add(x, F(k)))), 0));
    assert.match(key(v, 'x'), /^\d+\/\d+$/, 'a fraction, as asked');
  },
  a1_dol5_t11_slope_standard_form(v) {
    const [A, B] = numbersIn(v.prompt).map(Math.abs);
    assert.ok(same(key(v, 'slope'), exact.divide(F(A), F(B))));
  },
  a1_dol5_t12_graphed_system(v) {
    const [one, two] = v.prompt.match(/system of equations (y = .+?) and (y = .+?)\. What/).slice(1).map(promptLine);
    const drawn = v.stimulus.graph.lines.map(lineOfPoints);
    assert.ok(exact.equal(drawn[0].m, one.m) && exact.equal(drawn[0].b, one.b) && exact.equal(drawn[1].m, two.m) && exact.equal(drawn[1].b, two.b), 'the graph is the system');
    const { x, y } = meet(one, two);
    const [kx, ky] = pairOf(key(v, 'solution'));
    assert.ok(exact.equal(kx, x) && exact.equal(ky, y));
  },
  a1_dol5_t13_estimate_crossing(v) {
    const [gymA, gymB] = v.stimulus.graph.lines.map(lineOfPoints);
    assert.ok(Number(gymA.b) > Number(gymB.b) && Number(gymA.m) < Number(gymB.m), 'A: higher joining fee, lower monthly fee');
    const { x, y } = meet(gymA, gymB);
    assert.ok(same(key(v, 'months'), x) && same(key(v, 'dollars'), y));
    assert.equal(field(v, 'months').numericTolerance, 0.5);
    assert.equal(field(v, 'dollars').numericTolerance, 10);
    assert.ok(Number(x) <= 12 && Number(y) <= 400, 'the crossing is on the graph');
  },
  a1h_dol5_t01_domain_range_words(v) {
    const [b, low, high] = numbersIn(v.prompt);
    const xs = Array.from({ length: high - low + 1 }, (_, i) => low + i);
    assert.deepEqual(setOf(key(v, 'domain')), xs);
    assert.deepEqual(setOf(key(v, 'range')), xs.map((x) => b * x));
  },
  a1h_dol5_t02_equation_from_graph(v) {
    const { m, b } = lineOfPoints(v.stimulus.graph.lines[0]);
    keyIsLine(key(v, 'line'), m, b);
    assert.ok(!Number.isInteger(Number(m)), 'a fraction slope');
  },
  a1h_dol5_t03_system_from_tables(v) {
    for (const [id, title] of [['line1', 'Line 1'], ['line2', 'Line 2']]) {
      const rows = cells(panelTable(v, title));
      assert.ok(!rows.some((row) => row[0] === 0), `${title} has no x = 0 row`);
      const { m, b } = lineOfTable(rows);
      keyIsLine(key(v, id), m, b);
    }
  },
  a1h_dol5_t04_write_system_compare(v) {
    const [e, r, t, n, one] = numbersIn(v.prompt);
    assert.equal(one, 1);
    const scaled = ({ a, b, c }) => [a, b, c].map((value) => String(exact.divide(value, b)));
    assert.deepEqual(scaled(linearOf(key(v, 'price'))), scaled({ a: F(r), b: F(-1), c: F(e) }));
    assert.deepEqual(scaled(linearOf(key(v, 'mia'))), scaled({ a: F(n), b: F(1), c: F(-t) }));
  },
  a1h_dol5_t05_standard_form_intercepts(v) {
    const [A, B, C] = numbersIn(v.prompt.match(/line ([^,]+),/)[1].replace(/ ([+−-]) /g, ' $1'));
    const [xi, xy] = pairOf(key(v, 'xIntercept'));
    const [yx, yi] = pairOf(key(v, 'yIntercept'));
    assert.ok(exact.equal(xy, 0) && exact.equal(yx, 0));
    assert.ok(exact.equal(exact.multiply(F(A), xi), F(C)), 'A·x = C at the x-intercept');
    assert.ok(exact.equal(exact.multiply(F(B), yi), F(C)), 'B·y = C at the y-intercept');
    assert.ok(same(key(v, 'slope'), exact.divide(F(-A), F(B))));
  },
  a1h_dol5_t06_intercepts_in_context(v) {
    const { m, b } = lineOfPoints(v.stimulus.graph.lines[0]);
    assert.ok(same(key(v, 'start'), b));
    assert.ok(same(key(v, 'empty'), exact.divide(exact.unaryMinus(b), m)));
    assert.ok(Number(key(v, 'empty')) <= 14 && Number(b) <= 320, 'both intercepts are on the graph');
  },
  a1h_dol5_t07_triangle_perimeter(v) {
    const [a, d, c, two, perimeter] = numbersIn(v.prompt);
    assert.equal(two, 2);
    const x = Number(key(v, 'x'));
    const sides = [a * (x - d), x + c, 2 * x];
    assert.equal(sides[0] + sides[1] + sides[2], perimeter);
    assert.equal(Number(key(v, 'longest')), Math.max(...sides));
    const sorted = [...sides].sort((p, q) => p - q);
    assert.ok(sorted[0] + sorted[1] > sorted[2], 'a real triangle');
  },
  a1h_dol5_t08_find_the_error(v) {
    const [a, b, c, e] = numbersIn(v.prompt);
    const x = Number(key(v, 'x'));
    assert.equal(a * (x + b), c * x - e);
    // The first step whose equation the solution no longer satisfies.
    const steps = v.stimulus.table.rows.map((row) => ascii(row.cells[1]));
    const holds = (equation) => {
      const { a: ax, c: constant } = linearOf(equation);
      return exact.equal(exact.add(exact.multiply(ax, F(x)), constant), 0);
    };
    assert.equal(Number(key(v, 'step')), steps.findIndex((step) => !holds(step)) + 1);
  },
  a1h_dol5_t09_difference_and_value(v) {
    const [s, a, k, t] = numbersIn(v.prompt);
    const adult = Number(key(v, 'adult'));
    assert.equal(s * (adult + k) + a * adult, t);
  },
  a1h_dol5_t10_substitution_fractions(v) {
    const [p, q, r, k] = numbersIn(v.prompt);
    const x = F(key(v, 'x'));
    const y = F(key(v, 'y'));
    assert.ok(exact.equal(exact.add(exact.multiply(F(p), x), exact.multiply(F(q), y)), F(r)));
    assert.ok(exact.equal(y, exact.subtract(x, F(k))));
    assert.match(key(v, 'x'), /^-?\d+\/\d+$/);
    assert.match(key(v, 'y'), /^-?\d+\/\d+$/);
  },
  a1h_dol5_t11_coefficient_from_slope(v) {
    const [B, C, sn, sd] = numbersIn(v.prompt);
    assert.ok(C > 0);
    const k = F(key(v, 'k'));
    assert.ok(exact.equal(exact.divide(exact.unaryMinus(k), F(B)), exact.divide(F(sn), F(sd))));
  },
  a1h_dol5_t12_system_standard_form(v) {
    const [, firstText, standardText] = v.prompt.match(/system (y = .+?) and (.+?) to find/);
    const first = promptLine(firstText);
    const standard = linearOf(standardText);
    const second = { m: exact.divide(exact.unaryMinus(standard.a), standard.b), b: exact.divide(exact.unaryMinus(standard.c), standard.b) };
    assert.ok(same(key(v, 'slope2'), second.m));
    const { x, y } = meet(first, second);
    const [kx, ky] = pairOf(key(v, 'solution'));
    assert.ok(exact.equal(kx, x) && exact.equal(ky, y));
  },
  a1h_dol5_t13_interpret_crossing(v) {
    const [a, b] = v.stimulus.graph.lines.map(lineOfPoints);
    assert.ok(Number(a.b) > Number(b.b) && Number(a.m) < Number(b.m), 'A: higher pickup fee, lower rate');
    const { x, y } = meet(a, b);
    const [kx, ky] = pairOf(key(v, 'meet'));
    assert.ok(exact.equal(kx, x) && exact.equal(ky, y));
    assert.equal(Number(y) % 2, 0, 'the crossing is on a labelled grid line');
    assert.equal(key(v, 'cheaper'), `x>${x}`);
    // A is cheaper exactly past the crossing.
    const cost = (line, miles) => Number(exact.add(exact.multiply(line.m, F(miles)), line.b));
    assert.ok(cost(a, Number(x) + 1) < cost(b, Number(x) + 1) && cost(a, Number(x) - 1) > cost(b, Number(x) - 1));
  },
};

/* ------------------------------------------------------------------ tests */

test('the committed imports and bank are exactly what the builder writes', () => {
  for (const [relative, content] of OUTPUTS()) {
    assert.equal(read(relative), content, `${relative} is stale: run node scripts/content/build-algebra1-dol5-test.mjs`);
  }
});

test('each import is a Test Cycle on the DOL #5 blueprint: Corrections and a capped Retest, no review required', () => {
  const reviewStandards = JSON.parse(read('teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Review.json'))
    .sections.flatMap((section) => section.questions).slice(0, 13).map((question) => question.standard);
  assert.deepEqual(BLUEPRINT_ORDER, reviewStandards, 'place N is review question N’s TEKS');
  for (const { name, raw } of IMPORTS) {
    // The policy the teacher asked for, written out: no required review,
    // Corrections before the Retest, a Retest worth at most 70.
    assert.deepEqual(raw.assessmentPolicy, {
      mode: 'testCycle', passingScore: 70, review: { required: false }, corrections: { requiredForRetest: true }, retest: { maxRecordedGrade: 70 },
    }, name);
    assert.equal(normalizeTestCyclePolicy(raw.assessmentPolicy).review.required, false);
    assert.equal(raw.assignment.gradingPurpose, 'test');
    assert.equal(raw.testBlueprint.calculatorMode, 'graphing');
    const { targets } = raw.testBlueprint;
    assert.equal(targets.length, 13);
    assert.deepEqual(targets.map((target) => target.alignmentKey), BLUEPRINT_ORDER.map((code) => `texas:${code}`), name);
    assert.ok(targets.every((target) => target.questionCount === 1 && target.weight === 1 && target.familyIds.length === 2));
    assert.deepEqual(targets.flatMap((target, index) => (target.anchor ? [index + 1] : [])), [...ANCHOR_PLACES]);
    targets.forEach((target) => {
      const forms = target.familyIds.map((id) => byId.get(id));
      forms.forEach((family, index) => {
        assert.ok(family, `${target.familyIds[index]} is in the bank`);
        assert.ok(family.alignmentKeys.includes(target.alignmentKey) && family.dok === target.dok, target.targetId);
      });
      // Parallel: the same check works both forms, and they share no version.
      assert.equal(checkOf(forms[0]), checkOf(forms[1]));
      const shown = (family) => new Set(family.variants.map((version) => JSON.stringify([version.prompt, version.stimulus])));
      const a = shown(forms[0]);
      assert.equal([...shown(forms[1])].filter((entry) => a.has(entry)).length, 0, `${target.targetId}: the forms share a version`);
    });
    // No review and no secure stage as ordinary content: one optional Warm-Up item.
    assert.deepEqual(raw.sections.map((section) => [section.role, section.questions.length]), [['warmup', 1]]);
    assert.doesNotMatch(raw.assignment.instructions, /review/i, `${name}: nothing tells a student to review first`);
  }
  const named = [...formsOf(REGULAR), ...formsOf(HONORS)].flat();
  assert.equal(new Set(named).size, 52, 'regular and Honors share no family');
  assert.deepEqual(families.map((family) => family.id).sort(), named.map((family) => family.id).sort(), 'the bank holds these 52 and no other');
});

test('a student’s card opens on the Test: with no review required there is no review stage', () => {
  for (const { raw } of IMPORTS) {
    const card = resolveTestCycleStage({ policy: raw.assessmentPolicy, record: {}, reviewProgress: { complete: false, attempted: 0, total: 1, mastery: 0 } });
    assert.equal(card.stage, 'test');
    assert.equal(card.hintsAllowed, false);
  }
  // The check can fail: the same card, with the review required, opens on Review.
  const required = resolveTestCycleStage({ policy: { ...REGULAR.raw.assessmentPolicy, review: { required: true } }, record: {}, reviewProgress: { complete: false, attempted: 0, total: 1, mastery: 0 } });
  assert.equal(required.stage, 'review');
});

test('every family is approved, generative and large enough for a class', () => {
  for (const family of families) {
    assert.equal(family.validated, true);
    assert.equal(family.active, true);
    assert.equal(family.activityRole, 'test');
    assert.equal(family.calculatorPolicy, 'graphing');
    assert.ok(family.variants.length >= 24 && family.variants.length <= 48, `${family.id}: ${family.variants.length}`);
    assert.equal(new Set(family.variants.map((variant) => JSON.stringify([variant.prompt, variant.stimulus]))).size, family.variants.length, `${family.id}: a repeated version`);
    assert.ok(checkOf(family), `${family.id} has an independent check`);
  }
});

test('every key of every version equals what its prompt and stimulus show, worked out here', () => {
  let checked = 0;
  for (const family of families) {
    for (const version of family.variants) {
      try { checkOf(family)(version); } catch (error) { error.message = `${family.id}: ${version.prompt}\n${error.message}`; throw error; }
      checked += 1;
    }
  }
  assert.ok(checked > 2000, `${checked} versions`);
});

/** A wrong answer for one box, of the same kind as the key. */
const wrongFor = (box) => {
  if (box.inputProfile === 'set') return `{${setOf(box.expected).slice(0, -1).join(',')}}`;
  if (box.inputProfile === 'orderedPair') {
    const [x, y] = ascii(box.expected).replace(/[()]/g, '').split(',');
    return x === y ? `(${Number(x) + 1},${y})` : `(${y},${x})`;
  }
  if (box.inputProfile === 'equation') return `${box.expected}+1`;
  if (box.inputProfile === 'inequality') return box.expected.replace('>', '<');
  return String(Number(exact.number(F(box.expected))) + 2 * (box.numericTolerance || 0) + 1);
};

const gradeVersion = async (familyId, version, responses) => {
  const grading = mathPath.privateGradingDefinition({ ...version, id: familyId, questionType: 'response' });
  return (await mathPath.gradeResponse(grading, { responses })).isCorrect;
};

test('the secure grader marks every key right, and a wrong answer in any box wrong', async () => {
  let refused = 0;
  for (const family of families) {
    for (const version of family.variants) {
      const right = Object.fromEntries(version.responseFields.map((box) => [box.id, box.expected]));
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await gradeVersion(family.id, version, right), true, `${family.id}: ${version.prompt} → ${JSON.stringify(right)}`);
      for (const box of version.responseFields) {
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await gradeVersion(family.id, version, { ...right, [box.id]: wrongFor(box) }), false, `${family.id}.${box.id}: "${wrongFor(box)}" for ${box.expected}`);
        refused += 1;
      }
    }
  }
  assert.ok(refused > 3800, `${refused} wrong answers refused`);
});

test('the usual mistakes are marked wrong, and the forms a student may type are right', async () => {
  const grade = async (familyId, typed) => {
    const version = byId.get(`${familyId}_a`).variants[0];
    const right = Object.fromEntries(version.responseFields.map((box) => [box.id, box.expected]));
    return gradeVersion(`${familyId}_a`, version, { ...right, ...typed(right, version) });
  };
  // Swapped intercepts.
  assert.equal(await grade('a1_dol5_t06_intercepts_from_graph', (r) => ({ xIntercept: r.yIntercept, yIntercept: r.xIntercept })), false);
  // The slope of Ax − By = C with its sign lost.
  assert.equal(await grade('a1_dol5_t11_slope_standard_form', (r) => ({ slope: `-${r.slope}` })), false);
  // The regular washes, not the deluxe ones.
  assert.equal(await grade('a1_dol5_t09_count_and_value', (r, v) => ({ deluxe: String(numbersIn(v.prompt)[2] - Number(r.deluxe)) })), false);
  // Step 4, the step that carries Ana’s mistake, is not the mistake.
  assert.equal(await grade('a1h_dol5_t08_find_the_error', () => ({ step: '4' })), false);
  // x < h, or x ≥ h: Company A is cheaper only past the crossing, not at it.
  assert.equal(await grade('a1h_dol5_t13_interpret_crossing', (r) => ({ cheaper: r.cheaper.replace('>', '<') })), false);
  assert.equal(await grade('a1h_dol5_t13_interpret_crossing', (r) => ({ cheaper: r.cheaper.replace('>', '>=') })), false);
  // Right in another form: a set in any order, an equation rearranged, a fraction unreduced, h < x.
  assert.equal(await grade('a1_dol5_t01_domain_range_table', (r) => ({ domain: `{${setOf(r.domain).reverse().join(', ')}}` })), true);
  assert.equal(await grade('a1_dol5_t04_write_system', (r) => ({ garcia: r.garcia.replace(/^(\d+x)\+(3y)/, '$2+$1') })), true);
  assert.equal(await grade('a1_dol5_t10_substitution_fraction', (r) => ({ x: r.x.split('/').map((n) => String(2 * Number(n))).join('/') })), true);
  assert.equal(await grade('a1h_dol5_t13_interpret_crossing', (r) => ({ cheaper: `${r.cheaper.slice(2)} < x` })), true);
  assert.equal(await grade('a1h_dol5_t02_equation_from_graph', (r) => ({ line: r.line.replace(/\((-?\d+)\/(\d+)\)x/, '$1/$2x') })), true);
});

test('supports teach without telling: no hint or feedback line states a key, and every version is worked', () => {
  for (const family of families) {
    for (const version of family.variants) {
      const keys = version.responseFields.map((box) => box.expected);
      const support = buildPrivateSupport(version);
      assert.equal(support.supportHints.length, version.supportHints.length, `${family.id}: a hint was cut`);
      assert.deepEqual(support.solutionReview.reasoning, version.solutionReview.reasoning, `${family.id}: a worked step was clamped`);
      for (const line of [...version.supportHints, ...version.attemptFeedback]) {
        assert.equal(hintRevealsAnswer(line, keys), false, `${family.id}: "${line}" gives ${keys.join(', ')}`);
      }
      assert.ok(version.solutionReview.commonError && version.solutionReview.reasoning.length >= 2);
      // In Corrections: the second miss earns a hint; the worked solution waits for the close.
      const second = buildAttemptSupportPayload({ support, attemptNumber: 2, attemptsAllowed: 3 });
      assert.equal(second.support.hint, version.supportHints[0]);
      assert.equal(second.solutionReview, null);
      assert.ok(buildAttemptSupportPayload({ support, attemptNumber: 3, attemptsAllowed: 3, questionFinalized: true }).solutionReview.reasoning.length >= 2);
    }
  }
});

test('nothing a student reads has a raw placeholder, a doubled sign, a "1x" or a double space', () => {
  const problems = [];
  for (const family of families) {
    for (const version of family.variants) {
      const text = JSON.stringify([version.prompt, version.stimulus, version.responseFields.map((box) => box.label), version.solutionReview]);
      const found = text.match(/undefined|NaN|\{\{|\+ −|− −|−\s*-|(?:^|[^\d.\w/])1x|−1x|\s{2}/);
      if (found) problems.push(`${family.id}: "${found[0]}" in ${version.prompt}`);
    }
  }
  assert.deepEqual(problems.slice(0, 5), []);
});

test('a graph is described for a screen reader with what is drawn, never with a key it does not show', () => {
  let graphs = 0;
  for (const family of families) {
    for (const version of family.variants.filter((entry) => entry.stimulus?.graph)) {
      const { graph } = version.stimulus;
      assert.equal(graph.readCoordinates, true, family.id);
      assert.ok(graph.accessibleDescription, family.id);
      // Every number the description says is an axis bound, a grid step, or
      // in an equation every student sees in the prompt and the legend.
      const allowed = new Set([graph.xMin, graph.xMax, graph.yMin, graph.yMax, graph.yTickStep, ...numbersIn(version.prompt)]);
      numbersIn(graph.accessibleDescription).forEach((value) => assert.ok(allowed.has(value), `${family.id}: "${value}" in the description`));
      graphs += 1;
    }
  }
  assert.ok(graphs > 500, `${graphs} graphs`);
});

test('the server preflight passes for both, resolving the families as a fresh install does (the bundled seed)', async () => {
  for (const { name, text } of IMPORTS) {
    const assignment = parseAssignmentBlueprintText(text).assignmentV5;
    // eslint-disable-next-line no-await-in-loop
    const shared = await testCycleLib.shared();
    const policy = shared.policy.normalizeTestCyclePolicy(assignment.assessmentPolicy);
    const blueprint = shared.blueprint.normalizeTestBlueprint(assignment.testBlueprint);
    // An empty Firestore: every family must come from functions/seeds/secureAssessments.
    const db = { collection: () => ({ doc: (id) => ({ id }) }), getAll: async (...refs) => refs.map((ref) => ({ id: ref.id, exists: false, data: () => null })) };
    // eslint-disable-next-line no-await-in-loop
    const { families: resolved, result } = await common.runTestCyclePreflight(db, { assignment, policy, blueprint, shared });
    assert.equal(resolved.length, 26, name);
    assert.equal(result.blocked, false, JSON.stringify(result.errors));
    assert.deepEqual(result.errors, [], name);
    assert.deepEqual(result.warnings, [], name);
    // Every check passes but one, and that one says only that there is no review.
    assert.deepEqual(result.checks.filter((check) => !check.passed).map((check) => check.id), ['reviewConfigured'], name);
  }
});

test('the teacher import: valid, its one warning by design, Honors ready, and no secure key in the assignment', () => {
  for (const { name, text, raw } of IMPORTS) {
    const parsed = parseAssignmentBlueprintText(text);
    assert.equal(parsed.assignmentV5.assessmentPolicy.mode, 'testCycle');
    // The one warning says what the policy intends: Corrections come from
    // each student's own misses, not from an authored section.
    assert.deepEqual(parsed.warnings, ["Corrections gate the retest but no corrections section was authored; corrections will be generated entirely from the student's failed evidence."], name);
    assert.doesNotMatch(text, /"expected"\s*:|"variants"\s*:|"supportHints"\s*:|"attemptFeedback"\s*:/, name);
    // The optional Warm-Up item grades its own key, and refuses a wrong one.
    const compiled = compileTeacherImport(text);
    const [warm] = compiled.questions;
    const right = Object.fromEntries(warm.answerFields.map((box) => [box.id, String(box.answer)]));
    assert.equal(gradeMultiAnswerResponse(warm, right).isCorrect, true, name);
    assert.equal(gradeMultiAnswerResponse(warm, { ...right, point: '(-5, 3)' }).isCorrect, false, name);
    assert.ok(raw.sections[0].questions[0].prompt.includes('not graded and is not required'));
  }
  const honors = reviewImportForHonors(compileTeacherImport(HONORS.text).model);
  assert.equal(honors.ready, true, JSON.stringify(honors));
});

test('a class gets varied Tests with no key in what a student receives', async () => {
  const generation = await mathPath.pathGeneration();
  for (const { name, raw } of IMPORTS) {
    const blueprint = raw.testBlueprint;
    const forms = new Set();
    for (let index = 0; index < 35; index += 1) {
      const input = { blueprint, families, assignmentId: `dol5-${name}`, studentId: `student-${index}`, stage: 'test', attempt: 1 };
      const plan = buildSecureIssuancePlan(input);
      assert.equal(plan.entries.length, 13);
      assert.deepEqual(plan, buildSecureIssuancePlan(input), 'issuance is deterministic');
      assert.deepEqual(plan.entries.map((entry) => entry.targetId), blueprint.targets.map((target) => target.targetId), 'one question per place, in order');
      forms.add(plan.entries.map((entry) => {
        const { question } = generation.generatePathInstance(byId.get(entry.familyId), entry.seedKey);
        return JSON.stringify([question.prompt, question.stimulus]);
      }).join('\n'));
    }
    assert.equal(forms.size, 35, `${name}: every student in a class of 35 gets a different Test`);
  }
  for (const family of families) {
    const { question } = generation.generatePathInstance(generation.effectivePathVariants(family)[0].template, 'public-check');
    const publicQuestion = mathPath.buildSanitizedQuestion({ ...question, id: family.id });
    assert.doesNotMatch(JSON.stringify(publicQuestion), /"(?:expected|accepted|variants|generator|privateMath|grading|solutionReview|supportHints|attemptFeedback|misconceptions)"\s*:/, family.id);
  }
});

test('a failing student gets Corrections on what they missed, then a Retest that reuses no Test version', async () => {
  const generation = await mathPath.pathGeneration();
  const shown = (entry) => {
    const { question } = generation.generatePathInstance(byId.get(entry.familyId), entry.seedKey);
    return JSON.stringify([question.prompt, question.stimulus]);
  };
  for (const { name, raw } of IMPORTS) {
    const blueprint = raw.testBlueprint;
    const testPlan = buildSecureIssuancePlan({ blueprint, families, assignmentId: `dol5-${name}`, studentId: 'student-low', stage: 'test', attempt: 1 });
    // Right on the first seven places, wrong on the last six: 54%.
    const responses = testPlan.entries.map((entry, index) => ({
      targetId: entry.targetId, familyId: entry.familyId, questionInstanceId: entry.seedKey, isCorrect: index < 7, score: index < 7 ? 1 : 0,
    }));
    const profile = buildPerformanceProfile({ blueprint, responses });
    assert.equal(profile.overallScore, 54);
    const corrections = buildCorrectionPlan({ blueprint, profile, policy: raw.assessmentPolicy, assignmentId: `dol5-${name}`, studentId: 'student-low' });
    assert.ok(corrections, 'Corrections are due below 70');
    assert.deepEqual(corrections.targets.map((target) => target.targetId).sort(), blueprint.targets.slice(7).map((target) => target.targetId).sort());
    for (const target of corrections.targets) {
      const seen = responses.find((entry) => entry.targetId === target.targetId);
      // Practice on the parallel form of the missed place, never the one the student saw.
      const place = blueprint.targets.find((entry) => entry.targetId === target.targetId);
      assert.deepEqual(target.practiceFamilyIds, place.familyIds.filter((id) => id !== seen.familyId));
      assert.deepEqual(target.forbiddenInstanceIds, [seen.questionInstanceId]);
      assert.equal(target.replaysSecureItem, false);
    }
    assert.equal(corrections.gradeImpact, 'none');
    assert.equal(buildCorrectionPlan({ blueprint, profile: buildPerformanceProfile({ blueprint, responses: responses.map((entry) => ({ ...entry, isCorrect: true, score: 1 })) }), policy: raw.assessmentPolicy }), null, 'no Corrections for a passing Test');

    // The Retest, issued the way functions/testCycleFunctions.js issues it.
    const generated = buildRetestBlueprint({ blueprint, profile, policy: raw.assessmentPolicy });
    assert.ok(generated.audit.targetedQuestionCount > generated.audit.anchorQuestionCount, JSON.stringify(generated.audit));
    assert.ok(generated.audit.anchorQuestionCount >= 1);
    const retestPlan = buildSecureIssuancePlan({
      blueprint: generated.blueprint, families, assignmentId: `dol5-${name}`, studentId: 'student-low', stage: 'retest', attempt: 1,
      avoidFamilyIds: generated.audit.avoidFamilyIds,
      avoidInstanceIds: generated.audit.avoidInstanceIds,
    });
    assert.equal(planRequiresLiveGeneration(retestPlan), false);
    assert.equal(retestPlan.entries.length, generated.audit.questionCount);
    const seenOnTest = new Set(testPlan.entries.map(shown));
    const missedFamilies = new Set(responses.filter((entry) => !entry.isCorrect).map((entry) => entry.familyId));
    const targeted = new Set(generated.audit.targetedTargetIds);
    let retargeted = 0;
    for (const entry of retestPlan.entries) {
      assert.equal(testPlan.entries.some((original) => original.seedKey === entry.seedKey), false, 'no Test version is reused');
      assert.equal(seenOnTest.has(shown(entry)), false, `${entry.targetId}: the Retest shows a new version`);
      const source = generated.blueprint.targets.find((target) => target.targetId === entry.targetId);
      if (targeted.has(source?.sourceTargetId)) {
        assert.equal(missedFamilies.has(entry.familyId), false, `${entry.targetId}: retested on the parallel form`);
        retargeted += 1;
      }
    }
    assert.equal(retargeted, generated.audit.targetedQuestionCount, 'every targeted Retest question was checked');
  }
});

test('the Honors test is deeper at the same places: DOK 3, find the error, representations and models', () => {
  const honors = formsOf(HONORS).map(([formA]) => formA);
  const regular = formsOf(REGULAR).map(([formA]) => formA);
  const honorsBoth = formsOf(HONORS);
  assert.deepEqual(honors.flatMap((family, index) => (family.dok >= 3 ? [index + 1] : [])), [8, 11, 13], 'DOK 3 at places 8, 11 and 13');
  assert.deepEqual(regular.filter((family) => family.dok >= 3), [], 'the regular test has no DOK 3 place');
  // Find the error: Ana's worked steps, and the step to name.
  const every = (place, predicate) => honorsBoth[place - 1].every((family) => family.variants.every(predicate));
  assert.ok(every(8, (version) => /mistake/.test(version.prompt) && version.stimulus.table && field(version, 'step')));
  // Multiple representations: an equation written from a graph, and from tables.
  assert.ok(every(2, (version) => version.stimulus.graph && field(version, 'line').inputProfile === 'equation'));
  assert.ok(every(3, (version) => version.stimulus.panels && field(version, 'line1').inputProfile === 'equation'));
  // Modeling: real situations, read through an equation or a graph, at five places or more.
  assert.deepEqual(honors.flatMap((family, index) => (/\$|dollars|gallons|muffins/.test(family.prompt) ? [index + 1] : [])), [1, 4, 6, 9, 13]);
  // Each Honors place is its own family, at least as hard as the regular one, and harder overall.
  honors.forEach((family, index) => {
    assert.notEqual(family.id, regular[index].id);
    assert.ok(family.difficultyBand >= regular[index].difficultyBand, `place ${index + 1}`);
  });
  assert.ok(honors.reduce((sum, family) => sum + family.difficultyBand, 0) > regular.reduce((sum, family) => sum + family.difficultyBand, 0));
});

test('no Test prompt is a DOL #5 Review prompt', () => {
  const reviewPrompts = new Set(['Algebra1_DOL5_Review.json', 'Algebra1_DOL5_Review_Honors.json']
    .flatMap((file) => JSON.parse(read(`teacher-import-jsons/algebra1-dol5/${file}`)).sections.flatMap((section) => section.questions.map((question) => question.prompt))));
  for (const family of families) {
    for (const version of family.variants) assert.equal(reviewPrompts.has(version.prompt), false, `${family.id}: ${version.prompt}`);
  }
});
