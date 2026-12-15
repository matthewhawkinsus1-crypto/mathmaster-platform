/*
 * DRAWN QUESTION FIGURES (questionFigure.js, figureSvg.js): a triangle, a
 * rectangle, angles on a line, drawn above a question as a static SVG.
 *
 * What these protect:
 *   - a figure Pre-Flight would refuse (no vertices, a side that is not a
 *     side, a label too long, no screen-reader description) is refused, by
 *     the same chain a teacher's import runs (check-teacher-import.mjs);
 *   - a question without a figure is judged exactly as before;
 *   - a Question Family fills the figure's labels with the student's own
 *     numbers, the same as the prompt;
 *   - labels sit OUTSIDE the shape and clear of every side, vertex letters
 *     too; right angles get a square mark; angles get an arc with their label
 *     inside the angle;
 *   - the SVG is role="img", named by the author's description, and escapes
 *     every authored string;
 *   - the figure prints on worksheets, and the student's first load does not
 *     carry the renderer (QuestionVisual loads it lazily).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  FIGURE_TYPES,
  MAX_FIGURE_LABEL_LENGTH,
  auditQuestionFigures,
  boxTouchesSegment,
  figureLabelRuns,
  layoutQuestionFigure,
  pointInPolygon,
  validateQuestionFigure,
} from '../../src/platform/figures/questionFigure.js';
import { figureSvgMarkup } from '../../src/platform/figures/figureSvg.js';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { generatePathInstance } from '../../functions/shared/pathQuestionGeneration.mjs';
import { printableVisualsFromResolvedQuestion } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { auditWorksheetPrintQuestion } from '../../src/platform/preflight/worksheetPrintPreflight.js';
import { SUPPORTED_WORKSHEET_VISUAL_KINDS } from '../../src/platform/resources/assignmentWorksheetVisuals.js';
import { componentSource, executableSource, region } from './helpers/sourceContract.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const FIXTURE = path.join(root, 'tests/platform/fixtures/questionFiguresSample.json');
const fixtureText = fs.readFileSync(FIXTURE, 'utf8');
const fixture = () => JSON.parse(fixtureText);

const DESCRIPTION = 'A described figure.';
const triangle = (extra = {}) => ({
  type: 'triangle', vertices: ['J', 'K', 'L'], sides: { JK: 'x', KL: '16', JL: '3(x − 2)' }, accessibleDescription: DESCRIPTION, ...extra,
});

// ---------------------------------------------------------------------------
// Schema and validation
// ---------------------------------------------------------------------------

test('a well-formed figure of every type validates', () => {
  const figures = [
    triangle(),
    { type: 'rightTriangle', vertices: ['A', 'B', 'C'], sides: { AB: '6', BC: '8' }, accessibleDescription: DESCRIPTION },
    { type: 'rectangle', vertices: ['A', 'B', 'C', 'D'], sides: { AB: '2x + 5' }, rightAngles: ['A'], accessibleDescription: DESCRIPTION },
    { type: 'square', vertices: ['P', 'Q', 'R', 'S'], ticks: { PQ: 1, QR: 1, RS: 1, SP: 1 }, accessibleDescription: DESCRIPTION },
    { type: 'parallelogram', vertices: ['P', 'Q', 'R', 'S'], parallel: { PQ: 1, SR: 1 }, accessibleDescription: DESCRIPTION },
    { type: 'trapezoid', vertices: ['A', 'B', 'C', 'D'], parallel: { AB: 1, DC: 1 }, accessibleDescription: DESCRIPTION },
    { type: 'polygon', vertices: [{ name: 'A', x: 0, y: 0 }, { name: 'B', x: 4, y: 0 }, { name: 'C', x: 5, y: 3 }, { name: 'D', x: 1, y: 4 }, { name: 'E', x: -1, y: 2 }], accessibleDescription: DESCRIPTION },
    { type: 'anglesOnLine', angles: ['(2x + 10)°', '(3x)°'], accessibleDescription: DESCRIPTION },
    { type: 'verticalAngles', angles: { left: '(3x + 5)°', right: '50°' }, accessibleDescription: DESCRIPTION },
    { type: 'complementaryAngles', angles: ['x°', '(2x)°'], accessibleDescription: DESCRIPTION },
    { type: 'circle', radius: '7 cm', center: 'O', accessibleDescription: DESCRIPTION },
  ];
  assert.deepEqual([...new Set(figures.map((figure) => figure.type))].sort(), [...FIGURE_TYPES].sort());
  figures.forEach((figure) => assert.deepEqual(validateQuestionFigure(figure), [], figure.type));
});

test('a figure with no accessibleDescription is refused', () => {
  const errors = validateQuestionFigure(triangle({ accessibleDescription: '  ' }));
  assert.equal(errors.length, 1);
  assert.match(errors[0], /no accessibleDescription/);
});

test('missing vertices, a wrong vertex count and repeated letters are refused with clear messages', () => {
  assert.match(validateQuestionFigure(triangle({ vertices: undefined })).join(' '), /has no vertices/);
  assert.match(validateQuestionFigure({ ...triangle(), vertices: ['J', 'K'], sides: {} }).join(' '), /triangle with 2 vertices; a triangle has 3/);
  assert.match(validateQuestionFigure({ ...triangle(), vertices: ['J', 'J', 'K'], sides: {} }).join(' '), /names vertex J twice/);
  assert.match(validateQuestionFigure({ ...triangle(), vertices: ['j', 'K', 'L'], sides: {} }).join(' '), /one capital letter/);
});

test('a label for a side or angle that does not exist is refused, naming the real ones', () => {
  const side = validateQuestionFigure(triangle({ sides: { JM: 'x' } }));
  assert.equal(side.length, 1);
  assert.match(side[0], /side "JM", which is not a side of triangle JKL\. Its sides are JK, KL and LJ\./);
  // JL and LJ are the same side; a diagonal of a rectangle is not a side.
  assert.deepEqual(validateQuestionFigure(triangle({ sides: { LJ: 'x' } })), []);
  const diagonal = validateQuestionFigure({ type: 'rectangle', vertices: ['A', 'B', 'C', 'D'], sides: { AC: 'd' }, accessibleDescription: DESCRIPTION });
  assert.match(diagonal.join(' '), /side "AC", which is not a side of rectangle ABCD/);
  assert.match(validateQuestionFigure(triangle({ rightAngles: ['M'] })).join(' '), /right angle at "M", which is not a vertex/);
  assert.match(validateQuestionFigure(triangle({ angles: { Q: '40°' } })).join(' '), /angle at "Q", which is not a vertex/);
  assert.match(validateQuestionFigure(triangle({ ticks: { JQ: 1 } })).join(' '), /ticks names side "JQ"/);
  assert.match(validateQuestionFigure({ type: 'verticalAngles', angles: { upperLeft: '40°' }, accessibleDescription: DESCRIPTION }).join(' '), /the four angles are right, top, left and bottom/);
});

test('labels too long are refused; a placeholder counts as the two digits it becomes', () => {
  const long = 'x'.repeat(MAX_FIGURE_LABEL_LENGTH + 1);
  assert.match(validateQuestionFigure(triangle({ sides: { JK: long } })).join(' '), new RegExp(`is ${MAX_FIGURE_LABEL_LENGTH + 1} characters`));
  assert.deepEqual(validateQuestionFigure(triangle({ sides: { JK: 'x'.repeat(MAX_FIGURE_LABEL_LENGTH) } })), []);
  // "{{k}}(x − {{d}})" is shown as at most "00(x − 00)": 10 characters.
  assert.deepEqual(validateQuestionFigure(triangle({ sides: { JL: '{{k}}(x − {{d}}) + {{someLongName}}' } })), []);
  assert.match(validateQuestionFigure(triangle({ sides: { JK: '' } })).join(' '), /is empty/);
});

test('authored coordinates must be complete, numeric and a real, simple shape', () => {
  const polygon = (vertices) => ({ type: 'polygon', vertices, accessibleDescription: DESCRIPTION });
  assert.match(validateQuestionFigure(polygon([{ name: 'A', x: 0, y: 0 }, 'B', { name: 'C', x: 1, y: 1 }])).join(' '), /coordinates for 2 of its 3 vertices/);
  assert.match(validateQuestionFigure(polygon([{ name: 'A', x: 0, y: 0 }, { name: 'B', x: 1, y: 1 }, { name: 'C', x: 2, y: 2 }])).join(' '), /on one line/);
  assert.match(validateQuestionFigure(polygon([{ name: 'A', x: 0, y: 0 }, { name: 'B', x: 2, y: 2 }, { name: 'C', x: 2, y: 0 }, { name: 'D', x: 0, y: 2 }])).join(' '), /sides AB and CD cross/);
});

test('an unknown type, both a radius and a diameter, and a bad split are refused', () => {
  assert.match(validateQuestionFigure({ type: 'hexagonish', accessibleDescription: DESCRIPTION }).join(' '), /Use one of: triangle/);
  assert.match(validateQuestionFigure({ type: 'circle', radius: 'r', diameter: 'd', accessibleDescription: DESCRIPTION }).join(' '), /both a radius and a diameter/);
  assert.match(validateQuestionFigure({ type: 'anglesOnLine', angles: ['a°', 'b°'], split: [100, 70], accessibleDescription: DESCRIPTION }).join(' '), /add to 180/);
  assert.match(validateQuestionFigure({ type: 'anglesOnLine', angles: ['a°'], accessibleDescription: DESCRIPTION }).join(' '), /2 or 3 angle labels/);
  assert.match(validateQuestionFigure('triangle').join(' '), /must be an object/);
});

// ---------------------------------------------------------------------------
// Pre-Flight, through the teacher's import chain
// ---------------------------------------------------------------------------

test('the sample V5 file passes Pre-Flight, and every figure reaches the compiled question', () => {
  const { model, questions, semantic } = compileTeacherImport(fixtureText);
  assert.deepEqual(model.errors, []);
  assert.deepEqual(semantic.errors, []);
  assert.equal(model.isValid, true);
  const byId = Object.fromEntries(questions.map((question) => [question.questionId, question]));
  assert.equal(byId['figures-q01'].figure.type, 'triangle');
  assert.equal(byId['figures-q02'].figure.type, 'anglesOnLine');
  assert.equal(byId['figures-q03'].figure.type, 'rectangle');
  questions.forEach((question) => assert.equal(question.type, 'multiAnswer'));
});

test('Pre-Flight refuses a bad figure, and says which question and why', () => {
  const broken = fixture();
  const [q1, q2, q3] = broken.sections[0].questions;
  delete q1.figure.accessibleDescription;
  q2.figure.angles = ['(2x + 10)° and some more words'];
  q3.figure.sides = { AB: '2x + 5', BE: 'x' };
  const { model } = compileTeacherImport(JSON.stringify(broken));
  assert.equal(model.isValid, false);
  const text = model.errors.join('\n');
  assert.match(text, /Question 1 \(figures-q01\)'s figure has no accessibleDescription/);
  assert.match(text, /Question 2 \(figures-q02\)'s figure needs "angles"/);
  assert.match(text, /Question 3 \(figures-q03\)'s figure's sides names side "BE", which is not a side of rectangle ABCD/);
  assert.ok(model.diagnostics.some((entry) => entry.source === 'questionFigure' || /figure/.test(JSON.stringify(entry))));
});

test('a figure on a question type that does not draw it is refused, not silently dropped', () => {
  const errors = auditQuestionFigures([{ questionId: 'q9', type: 'stepByStepAlgebra', figure: triangle() }]).errors;
  assert.equal(errors.length, 1);
  assert.match(errors[0], /Question 1 \(q9\) has a figure, but it opens in stepByStepAlgebra, which does not show figures yet/);
  assert.deepEqual(auditQuestionFigures([{ questionId: 'q9', type: 'multiAnswer', figure: triangle() }]).errors, []);
  // A retired question is not judged for delivery.
  assert.deepEqual(auditQuestionFigures([{ type: 'multiAnswer', teacherExcluded: true, figure: {} }]).errors, []);
});

test('no figure means no change: no real lesson gains a figure error, and only an authored figure is compiled', () => {
  const dir = path.join(root, 'teacher-import-jsons');
  const files = fs.readdirSync(dir, { recursive: true }).filter((file) => String(file).endsWith('.json'));
  assert.ok(files.length > 10);
  // The question ids whose authored JSON has a `figure` (the DOL #5 Review's
  // q07 triangle, since the 2026-12-05 audit). Every other question must
  // compile without one: the compiler carries a figure, it never invents one.
  const authoredFigures = (node, found = new Set()) => {
    if (Array.isArray(node)) node.forEach((entry) => authoredFigures(entry, found));
    else if (node && typeof node === 'object') {
      if (node.questionId && Object.prototype.hasOwnProperty.call(node, 'figure')) found.add(node.questionId);
      Object.values(node).forEach((entry) => authoredFigures(entry, found));
    }
    return found;
  };
  let withFigures = 0;
  files.forEach((file) => {
    const text = fs.readFileSync(path.join(dir, file), 'utf8');
    let compiled;
    try { compiled = compileTeacherImport(text); } catch { return; }
    assert.ok(!compiled.model.errors.some((error) => /figure/i.test(error) && /accessibleDescription|not a side|does not show figures/.test(error)), file);
    const authored = authoredFigures(JSON.parse(text));
    compiled.questions.forEach((question) => {
      const has = Object.prototype.hasOwnProperty.call(question, 'figure');
      if (has) withFigures += 1;
      assert.equal(has, authored.has(question.questionId), `${file} ${question.questionId}: a figure only where the author wrote one`);
    });
  });
  // The DOL #5 Review's q07, in the regular and the Honors file, and the DOL #5
  // Test's q07: the regular file's rectangle and the Honors file's triangle.
  assert.equal(withFigures, 4);
});

// ---------------------------------------------------------------------------
// Question Family parameters in labels
// ---------------------------------------------------------------------------

test('a Question Family fills the figure labels with each student\'s own numbers', () => {
  const { questions } = compileTeacherImport(fixtureText);
  const template = questions.find((question) => question.questionId === 'figures-q01');
  assert.ok(template.generator, 'the generator travels with the family question');
  const seen = new Set();
  for (let seed = 0; seed < 12; seed += 1) {
    const { question, parameters, reason } = generatePathInstance(template, `student-${seed}`);
    assert.equal(reason, null);
    const { k, d, c, n } = parameters;
    assert.equal(String(question.figure.sides.KL), String(c));
    assert.equal(question.figure.sides.JL, `${k}(x − ${d})`);
    assert.match(question.prompt, new RegExp(`perimeter of the triangle is ${n}x units`));
    assert.match(question.figure.accessibleDescription, new RegExp(`side KL is labeled ${c},`));
    assert.doesNotMatch(JSON.stringify(question.figure), /\{\{/);
    assert.deepEqual(validateQuestionFigure(question.figure), []);
    // The drawing shows the same numbers.
    const sideTexts = layoutQuestionFigure(question.figure).items.filter((item) => item.role === 'side').map((item) => item.text);
    assert.ok(sideTexts.includes(String(c)));
    assert.ok(sideTexts.includes(`${k}(x − ${d})`));
    seen.add(String(c));
  }
  assert.ok(seen.size > 2, 'different students draw different numbers');
});

// ---------------------------------------------------------------------------
// The drawing
// ---------------------------------------------------------------------------

test('a label is typeset as math: italic single-letter variables, a true minus sign, words upright', () => {
  assert.deepEqual(figureLabelRuns('3(x - 2)'), [{ text: '3(', italic: false }, { text: 'x', italic: true }, { text: ' − 2)', italic: false }]);
  assert.deepEqual(figureLabelRuns('2x + 5'), [{ text: '2', italic: false }, { text: 'x', italic: true }, { text: ' + 5', italic: false }]);
  assert.deepEqual(figureLabelRuns('7 cm'), [{ text: '7 cm', italic: false }]);
  assert.deepEqual(figureLabelRuns('x^2'), [{ text: 'x', italic: true }, { text: '²', italic: false }]);
  assert.deepEqual(figureLabelRuns(16), [{ text: '16', italic: false }]);
});

const segmentsOf = (polygon) => polygon.map((point, index) => [point, polygon[(index + 1) % polygon.length]]);
const POLYGON_CASES = [
  triangle(),
  triangle({ vertices: ['A', 'B', 'C'], sides: { AB: '(4x + 1) cm', BC: 'x', CA: '12' } }),
  { type: 'rightTriangle', vertices: ['A', 'B', 'C'], sides: { AB: '6', BC: '2x − 4', AC: 'x + 9' }, accessibleDescription: DESCRIPTION },
  { type: 'rightTriangle', vertices: ['P', 'Q', 'R'], rightAngles: ['R'], sides: { PQ: '13', QR: '5', RP: 'x' }, accessibleDescription: DESCRIPTION },
  { type: 'rectangle', vertices: ['A', 'B', 'C', 'D'], sides: { AB: '2x + 5', BC: 'x − 1', CD: '2x + 5', DA: 'x − 1' }, ticks: { AB: 1, CD: 1 }, accessibleDescription: DESCRIPTION },
  { type: 'square', vertices: ['A', 'B', 'C', 'D'], sides: { AB: '3x', BC: '15' }, accessibleDescription: DESCRIPTION },
  { type: 'parallelogram', vertices: ['P', 'Q', 'R', 'S'], sides: { PQ: '4x', QR: '12', RS: '3x + 7', SP: '12' }, parallel: { PQ: 1, SR: 1 }, accessibleDescription: DESCRIPTION },
  { type: 'trapezoid', vertices: ['A', 'B', 'C', 'D'], sides: { AB: 'x', BC: '9', CD: '2x − 4', DA: '9' }, parallel: { AB: 1, DC: 1 }, accessibleDescription: DESCRIPTION },
  { type: 'polygon', vertices: ['A', 'B', 'C', 'D', 'E', 'F'], sides: { AB: 'x', CD: 'x + 2', EF: '3(x − 1)' }, accessibleDescription: DESCRIPTION },
  // A concave shape from coordinates: its labels still go outside.
  { type: 'polygon', vertices: [{ name: 'A', x: 0, y: 0 }, { name: 'B', x: 6, y: 0 }, { name: 'C', x: 6, y: 5 }, { name: 'D', x: 3, y: 2 }, { name: 'E', x: 0, y: 5 }], sides: { AB: '10', BC: 'x', CD: '2x', DE: '2x', EA: 'x' }, accessibleDescription: DESCRIPTION },
];

test('side labels and vertex letters sit outside the shape and clear of every side', () => {
  POLYGON_CASES.forEach((figure) => {
    const layout = layoutQuestionFigure(figure);
    const shape = layout.items.find((item) => item.role === 'shape').points;
    const texts = layout.items.filter((item) => item.role === 'side' || item.role === 'vertex');
    assert.equal(texts.filter((item) => item.role === 'side').length, Object.keys(figure.sides).length, figure.type);
    assert.equal(texts.filter((item) => item.role === 'vertex').length, figure.vertices.length, figure.type);
    texts.forEach((item) => {
      assert.equal(pointInPolygon([item.x, item.y], shape), false, `${figure.type} ${item.role} "${item.text}" is outside the shape`);
      segmentsOf(shape).forEach(([a, b]) => {
        assert.equal(boxTouchesSegment(item.box, a, b), false, `${figure.type} ${item.role} "${item.text}" clears every side`);
      });
      // Inside the drawing, so nothing is cut off.
      assert.ok(item.box.left >= 0 && item.box.top >= 0 && item.box.right <= layout.width && item.box.bottom <= layout.height, `${figure.type} "${item.text}" is inside the viewBox`);
    });
  });
});

test('each side label sits beside its own side, at the midpoint', () => {
  const layout = layoutQuestionFigure(triangle());
  const [J, K, L] = layout.items.find((item) => item.role === 'shape').points;
  const midpoints = { JK: [(J[0] + K[0]) / 2, (J[1] + K[1]) / 2], KL: [(K[0] + L[0]) / 2, (K[1] + L[1]) / 2], LJ: [(L[0] + J[0]) / 2, (L[1] + J[1]) / 2] };
  layout.items.filter((item) => item.role === 'side').forEach((item) => {
    const distance = (point) => Math.hypot(point[0] - item.x, point[1] - item.y);
    const nearest = Object.entries(midpoints).sort((a, b) => distance(a[1]) - distance(b[1]))[0][0];
    assert.equal(nearest, item.side, `"${item.text}" is nearest the midpoint of ${item.side}`);
    assert.ok(distance(midpoints[item.side]) < 45);
  });
});

test('a right angle gets a square mark in its corner, along both sides', () => {
  const layout = layoutQuestionFigure({ type: 'rightTriangle', vertices: ['A', 'B', 'C'], accessibleDescription: DESCRIPTION });
  const [A, B, C] = layout.items.find((item) => item.role === 'shape').points;
  const marks = layout.items.filter((item) => item.role === 'rightAngle');
  assert.equal(marks.length, 1, 'the right triangle marks its right angle at B by default');
  const [p1, corner, p2] = marks[0].points;
  const unitTo = (from, to) => { const l = Math.hypot(to[0] - from[0], to[1] - from[1]); return [(to[0] - from[0]) / l, (to[1] - from[1]) / l]; };
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05;
  const toA = unitTo(B, A);
  const toC = unitTo(B, C);
  assert.ok(near(p1, [B[0] + toA[0] * 13, B[1] + toA[1] * 13]), 'the mark starts on side BA');
  assert.ok(near(p2, [B[0] + toC[0] * 13, B[1] + toC[1] * 13]), 'and ends on side BC');
  assert.ok(near(corner, [B[0] + (toA[0] + toC[0]) * 13, B[1] + (toA[1] + toC[1]) * 13]), 'its corner is inside the angle');
  assert.ok(Math.abs(toA[0] * toC[0] + toA[1] * toC[1]) < 1e-9, 'B is drawn as a right angle');
  // Marked elsewhere, the preset turns so that corner is the right angle.
  const turned = layoutQuestionFigure({ type: 'rightTriangle', vertices: ['P', 'Q', 'R'], rightAngles: ['R'], accessibleDescription: DESCRIPTION });
  const [P, , R] = turned.items.find((item) => item.role === 'shape').points;
  const Q = turned.items.find((item) => item.role === 'shape').points[1];
  const u = unitTo(R, P); const v = unitTo(R, Q);
  assert.ok(Math.abs(u[0] * v[0] + u[1] * v[1]) < 1e-9);
});

test('angle arcs are centred on their vertex, and each angle label sits inside its angle', () => {
  const cases = [
    { type: 'triangle', vertices: ['A', 'B', 'C'], angles: { A: '(2x + 10)°', B: '(3x)°', C: '50°' }, accessibleDescription: DESCRIPTION },
    { type: 'anglesOnLine', angles: ['(2x + 10)°', '(3x − 5)°'], accessibleDescription: DESCRIPTION },
    { type: 'anglesOnLine', angles: ['40°', '(2x)°', 'x°'], accessibleDescription: DESCRIPTION },
    { type: 'verticalAngles', angles: { left: '(3x + 5)°', right: '(5x − 15)°', top: 'y°' }, accessibleDescription: DESCRIPTION },
    { type: 'complementaryAngles', angles: ['(x + 20)°', '2x°'], accessibleDescription: DESCRIPTION },
  ];
  cases.forEach((figure) => {
    const layout = layoutQuestionFigure(figure);
    const arcs = layout.items.filter((item) => item.role === 'arc');
    const labels = layout.items.filter((item) => item.role === 'angle');
    const expected = Array.isArray(figure.angles) ? figure.angles.length : Object.keys(figure.angles).length;
    assert.equal(arcs.length, expected, `${figure.type} draws one arc per labelled angle`);
    assert.equal(labels.length, expected);
    arcs.forEach((arc, index) => {
      const [, x1, y1, rx, , , , , x2, y2] = arc.d.match(/M (\S+) (\S+) A (\S+) (\S+) (\S+) (\S+) (\S+) (\S+) (\S+)/).map(Number);
      // The vertex: for ray diagrams the dot; for a polygon the nearest corner.
      const vertex = figure.type === 'triangle'
        ? layout.items.find((item) => item.role === 'shape').points.sort((a, b) => Math.hypot(a[0] - x1, a[1] - y1) - Math.hypot(b[0] - x1, b[1] - y1))[0]
        : [layout.items.find((item) => item.role === 'vertexDot').cx, layout.items.find((item) => item.role === 'vertexDot').cy];
      assert.ok(Math.abs(Math.hypot(x1 - vertex[0], y1 - vertex[1]) - rx) < 0.05, `${figure.type} arc ${index + 1} starts on its circle`);
      assert.ok(Math.abs(Math.hypot(x2 - vertex[0], y2 - vertex[1]) - rx) < 0.05, `${figure.type} arc ${index + 1} ends on its circle`);
      // Its label is inside the same angle: on the arc's side of both rays.
      const label = labels[index];
      const a = [x1 - vertex[0], y1 - vertex[1]];
      const b = [x2 - vertex[0], y2 - vertex[1]];
      const p = [label.x - vertex[0], label.y - vertex[1]];
      const cross = (u, w) => u[0] * w[1] - u[1] * w[0];
      assert.ok(Math.sign(cross(a, p)) === Math.sign(cross(a, b)) && Math.sign(cross(p, b)) === Math.sign(cross(a, b)), `${figure.type} label "${label.text}" is inside its angle`);
    });
  });
});

test('ticks and parallel arrows land on the sides they name', () => {
  const layout = layoutQuestionFigure({ type: 'trapezoid', vertices: ['A', 'B', 'C', 'D'], parallel: { AB: 1, DC: 1 }, ticks: { AD: 2, BC: 2 }, accessibleDescription: DESCRIPTION });
  assert.deepEqual(layout.items.filter((item) => item.role === 'tick').map((item) => item.side).sort(), ['BC', 'BC', 'DA', 'DA']);
  assert.deepEqual(layout.items.filter((item) => item.role === 'parallel').map((item) => item.side).sort(), ['AB', 'CD']);
});

test('the SVG is an image named by the author\'s description, with every authored string escaped', () => {
  const layout = layoutQuestionFigure(triangle({ sides: { JK: '<b>x</b>' }, accessibleDescription: 'Triangle "JKL" & <script>' }));
  const markup = figureSvgMarkup(layout);
  assert.match(markup, /^<svg [^>]*role="img"/);
  assert.match(markup, /aria-label="Triangle &quot;JKL&quot; &amp; &lt;script&gt;"/);
  assert.doesNotMatch(markup, /<script>|<b>/);
  assert.match(markup, /<title>Triangle &quot;JKL&quot; &amp; &lt;script&gt;<\/title>/);
  // Black lines about 1.5 px, in the text colour (currentColor) for the dark theme.
  assert.match(markup, /<polygon [^>]*stroke="currentColor" stroke-width="1.5"/);
  assert.match(markup, /<tspan font-style="italic"[^>]*>x<\/tspan>/);
  assert.match(figureSvgMarkup(layoutQuestionFigure(triangle({ notToScale: true }))), /Not drawn to scale/);
  assert.doesNotMatch(markup, /Not drawn to scale/);
});

test('a figure prints on the worksheet, and the print check accepts it', () => {
  const { questions } = compileTeacherImport(fixtureText);
  const question = { ...questions.find((entry) => entry.questionId === 'figures-q03') };
  const visuals = printableVisualsFromResolvedQuestion(question);
  assert.equal(visuals[0].kind, 'figure');
  assert.ok(SUPPORTED_WORKSHEET_VISUAL_KINDS.includes('figure'));
  assert.deepEqual(auditWorksheetPrintQuestion(question).errors, []);
  // A figure that cannot be drawn is not printed (Pre-Flight refuses it): the
  // print renderer draws only what layoutQuestionFigure can lay out.
  const broken = printableVisualsFromResolvedQuestion({ ...question, figure: { type: 'triangle' } }).find((visual) => visual.kind === 'figure');
  assert.equal(layoutQuestionFigure(broken.figure), null);
  const visualsSource = executableSource(componentSource('src/platform/resources/assignmentWorksheetVisuals.js'));
  assert.match(region(visualsSource, 'const figureVisual = ', 'export const renderWorksheetVisual', 'figureVisual'), /const layout = layoutQuestionFigure\(visual\.figure\);\s*if \(!layout\) return null;/);
});

// ---------------------------------------------------------------------------
// Wiring
// ---------------------------------------------------------------------------

test('the compiler carries `figure` onto every compiled question it copies common fields to', () => {
  const source = executableSource(componentSource('src/platform/contract/authoringIntentV5Core.js'));
  const copyCommon = region(source, 'const copyCommon = (source, target = {}) => {', '  const studentActions = normalizeActions(source);', 'copyCommon');
  assert.match(copyCommon, /'figure'\]\.forEach\(\(key\) => \{\s*if \(source\[key\] != null\) target\[key\] = source\[key\];/);
});

test('the student screen draws the figure through a lazy import, so first load does not grow', () => {
  const visual = executableSource(componentSource('src/QuestionVisual.jsx'));
  assert.match(visual, /const QuestionFigure = lazy\(\(\) => import\('\.\/components\/question\/QuestionFigure\.jsx'\)\);/);
  assert.match(visual, /\{figure && \(\s*<Suspense fallback=\{null\}>\s*<QuestionFigure figure=\{figure\} \/>/);
  // Nothing imports the renderer statically.
  const offenders = [];
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(jsx?|mjs)$/.test(entry.name) && /^\s*import [^;]*QuestionFigure\.jsx/m.test(fs.readFileSync(full, 'utf8'))) offenders.push(full);
  });
  walk(path.join(root, 'src'));
  assert.deepEqual(offenders, []);
  const figure = executableSource(componentSource('src/components/question/QuestionFigure.jsx'));
  assert.match(figure, /role="img"\s+aria-label=\{layout\.description\}/);
  assert.match(figure, /<PublishFigureReading entry=\{\{ kind: 'figure', label: 'Figure', text: layout\.description \}\} \/>/);
});

// Codex review on #710: a concave polygon's notch is a reflex interior angle,
// and long angle labels must not land on one another.
const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

test('a reflex interior angle is drawn the long way round, with its label inside the shape', () => {
  const layout = layoutQuestionFigure({
    type: 'polygon',
    vertices: [{ name: 'A', x: 0, y: 0 }, { name: 'B', x: 6, y: 0 }, { name: 'C', x: 6, y: 5 }, { name: 'D', x: 3, y: 2 }, { name: 'E', x: 0, y: 5 }],
    angles: { D: '270°', A: '90°' },
    accessibleDescription: DESCRIPTION,
  });
  const shape = layout.items.find((item) => item.role === 'shape').points;
  const [reflexArc, convexArc] = layout.items.filter((item) => item.role === 'arc');
  const [reflexLabel, convexLabel] = layout.items.filter((item) => item.role === 'angle');
  assert.equal(reflexLabel.text, '270°');
  assert.match(reflexArc.d, / A 24 24 0 1 [01] /, 'the notch takes the large arc');
  assert.match(convexArc.d, / A 24 24 0 0 [01] /, 'an ordinary corner keeps the small one');
  [reflexLabel, convexLabel].forEach((label) => {
    assert.equal(pointInPolygon([label.x, label.y], shape), true, `"${label.text}" is inside the polygon`);
  });
  // The reflex arc bulges into the shape: its midpoint (opposite the notch's mouth) is inside.
  const D = shape[3];
  const toC = [shape[2][0] - D[0], shape[2][1] - D[1]];
  const toE = [shape[4][0] - D[0], shape[4][1] - D[1]];
  const mouth = [toC[0] / Math.hypot(...toC) + toE[0] / Math.hypot(...toE), toC[1] / Math.hypot(...toC) + toE[1] / Math.hypot(...toE)];
  const away = [-mouth[0] / Math.hypot(...mouth), -mouth[1] / Math.hypot(...mouth)];
  assert.equal(pointInPolygon([D[0] + away[0] * 24, D[1] + away[1] * 24], shape), true);
});

test('angle labels never land on one another, however long', () => {
  const cases = [
    { type: 'triangle', vertices: ['A', 'B', 'C'], angles: { A: '(100x + 100)°', B: '(200x + 200)°', C: '(300x + 300)°' }, accessibleDescription: DESCRIPTION },
    { type: 'triangle', vertices: ['A', 'B', 'C'], angles: { A: '(12x − 15)°', B: '(10x + 14)°', C: '(11x − 7)°' }, accessibleDescription: DESCRIPTION },
    { type: 'anglesOnLine', angles: ['(100x + 100)°', '(200x + 200)°', '(300x + 300)°'], accessibleDescription: DESCRIPTION },
    { type: 'verticalAngles', angles: { left: '(100x + 100)°', top: '(200x + 200)°', right: '(300x + 300)°', bottom: '(400x + 400)°' }, accessibleDescription: DESCRIPTION },
  ];
  cases.forEach((figure) => {
    const labels = layoutQuestionFigure(figure).items.filter((item) => item.role === 'angle');
    for (let i = 0; i < labels.length; i += 1) {
      for (let j = i + 1; j < labels.length; j += 1) {
        assert.equal(overlaps(labels[i].box, labels[j].box), false, `${figure.type}: "${labels[i].text}" and "${labels[j].text}" overlap`);
      }
    }
  });
});

test('an angle label with no room near its own corner is refused, not drawn by the wrong angle', () => {
  const crowded = { type: 'triangle', vertices: ['A', 'B', 'C'], angles: { A: '(100x + 100)°', B: '(200x + 200)°', C: '(300x + 300)°' }, accessibleDescription: DESCRIPTION };
  const errors = auditQuestionFigures([{ questionId: 'q4', type: 'multiAnswer', figure: crowded }]).errors;
  assert.equal(errors.length, 1);
  assert.match(errors[0], /Question 1 \(q4\)'s figure has no room for the angle label "\(300x \+ 300\)°" at C/);
  // STAAR-sized labels fit, in every angle diagram.
  [
    { type: 'triangle', vertices: ['A', 'B', 'C'], angles: { A: '(12x − 15)°', B: '(10x + 14)°', C: '(11x − 7)°' }, accessibleDescription: DESCRIPTION },
    { type: 'rightTriangle', vertices: ['A', 'B', 'C'], angles: { A: '(4x + 2)°', C: '(5x − 20)°' }, accessibleDescription: DESCRIPTION },
    { type: 'anglesOnLine', angles: ['(100x + 100)°', '(200x + 200)°', '(300x + 300)°'], accessibleDescription: DESCRIPTION },
    { type: 'complementaryAngles', angles: ['(x + 20)°', '(12x − 15)°'], accessibleDescription: DESCRIPTION },
  ].forEach((figure) => assert.deepEqual(auditQuestionFigures([{ type: 'multiAnswer', figure }]).errors, [], figure.type));
});

test('a notch\'s vertex letter sits beyond its reflex arc', () => {
  const layout = layoutQuestionFigure({
    type: 'polygon',
    vertices: [{ name: 'A', x: 0, y: 0 }, { name: 'B', x: 6, y: 0 }, { name: 'C', x: 6, y: 5 }, { name: 'D', x: 3, y: 2 }, { name: 'E', x: 0, y: 5 }],
    angles: { D: '270°' },
    accessibleDescription: DESCRIPTION,
  });
  const D = layout.items.find((item) => item.role === 'shape').points[3];
  const letter = layout.items.find((item) => item.role === 'vertex' && item.name === 'D');
  const nearestX = Math.max(letter.box.left, Math.min(D[0], letter.box.right));
  const nearestY = Math.max(letter.box.top, Math.min(D[1], letter.box.bottom));
  assert.ok(Math.hypot(nearestX - D[0], nearestY - D[1]) > 24, 'the letter clears the 24 px arc');
});
