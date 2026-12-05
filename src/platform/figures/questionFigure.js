/*
 * A QUESTION'S DRAWN FIGURE: a triangle, a rectangle, two angles on a line.
 *
 * An optional `figure` on a V5 question, drawn above the prompt's answer area
 * as a static SVG in the STAAR look: black lines, upright vertex letters
 * outside the shape, side labels at each side's midpoint outside the shape,
 * angle arcs with their labels inside the angle, italic variables and a true
 * minus sign. It is a picture only: nothing about grading reads it.
 *
 * Labels are ordinary question text, so a Question Family fills their
 * {{placeholders}} with the same values as the prompt (the generator
 * substitutes the whole question document), and every student's figure shows
 * that student's numbers. Proportions never follow the numbers: a figure is
 * "not drawn to scale" unless the author says otherwise.
 *
 * This file is pure (no DOM, no React): validateQuestionFigure is what
 * Pre-Flight refuses, and layoutQuestionFigure turns a figure into lines, arcs
 * and positioned text that the screen (QuestionFigure.jsx), the worksheet
 * (assignmentWorksheetVisuals.js) and the tests all draw from.
 *
 * The authoring format, one example per shape, is in
 * docs/authoring/QUESTION_FIGURES.md.
 */

export const POLYGON_FIGURE_TYPES = Object.freeze([
  'triangle', 'rightTriangle', 'rectangle', 'square', 'parallelogram', 'trapezoid', 'polygon',
]);
export const ANGLE_FIGURE_TYPES = Object.freeze(['anglesOnLine', 'verticalAngles', 'complementaryAngles']);
export const FIGURE_TYPES = Object.freeze([...POLYGON_FIGURE_TYPES, ...ANGLE_FIGURE_TYPES, 'circle']);

// The longest label a figure draws, in visible characters (a placeholder
// counts as two: the numbers it is filled with). "3(x − 2) + 15 cm" fits;
// a sentence does not, and belongs in the prompt.
export const MAX_FIGURE_LABEL_LENGTH = 18;
export const MAX_FIGURE_DESCRIPTION_LENGTH = 600;
export const FIGURE_FONT_SIZE = 17;
export const FIGURE_NOTE_FONT_SIZE = 14;
export const FIGURE_STROKE_WIDTH = 1.5;

const VERTEX_COUNTS = Object.freeze({
  triangle: 3, rightTriangle: 3, rectangle: 4, square: 4, parallelogram: 4, trapezoid: 4,
});
const MIN_POLYGON_VERTICES = 3;
const MAX_POLYGON_VERTICES = 8;

// Named presets, in math coordinates (y up). Quadrilaterals start top-left and
// go clockwise (ABCD with AB on top), as textbooks and STAAR letter them.
const PRESETS = Object.freeze({
  triangle: [[2.3, 4.2], [7, 0], [0, 0]],
  // The right angle is at the middle point; see presetPoints.
  rightTriangle: [[0, 4], [0, 0], [6, 0]],
  rectangle: [[0, 4], [7, 4], [7, 0], [0, 0]],
  square: [[0, 4], [4, 4], [4, 0], [0, 0]],
  parallelogram: [[1.8, 4], [8, 4], [6.2, 0], [0, 0]],
  trapezoid: [[1.9, 4], [5.7, 4], [7.6, 0], [0, 0]],
});

const VERTICAL_ANGLE_POSITIONS = Object.freeze(['right', 'top', 'left', 'bottom']);

const isObject = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const finite = (value) => typeof value === 'number' && Number.isFinite(value);
const PLACEHOLDER = /\{\{\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\|\s*[A-Za-z_][A-Za-z0-9_]*)?\s*\}\}/g;

// A vertex name: one capital letter, optionally followed by digits or primes
// (A, B1, C′). Side names are two of them written together: "JK".
const VERTEX_NAME = /^[A-Z][0-9]*[′']?$/;
const VERTEX_NAME_IN_SIDE = /[A-Z][0-9]*[′']?/g;

const listText = (items) => {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
};

/** What a label will show, for its length: each placeholder counts as two characters. */
export const visibleLabelLength = (label) => clean(String(label ?? '').replace(PLACEHOLDER, '00')).length;

const labelText = (value) => (typeof value === 'number' ? String(value) : clean(value));

// ---------------------------------------------------------------------------
// Label text → runs: italic single-letter variables, a true minus sign.
// ---------------------------------------------------------------------------

const SUPERSCRIPTS = Object.freeze({ 2: '²', 3: '³' });

/**
 * A label as text runs, the way a math label is typeset: a single letter is a
 * variable (italic), a word ("cm", "units") stays upright, every hyphen is a
 * minus sign (−) and x^2 is x². Placeholders are left as written (Pre-Flight
 * draws a template with them).
 */
export const figureLabelRuns = (value) => {
  const text = labelText(value)
    .replace(/\^\s*([23])/g, (match, digit) => SUPERSCRIPTS[digit])
    .replace(/(\{\{[^}]*\}\})|-/g, (match, placeholder) => placeholder || '−');
  const runs = [];
  const push = (part, italic) => {
    if (!part) return;
    const last = runs[runs.length - 1];
    if (last && last.italic === italic) last.text += part;
    else runs.push({ text: part, italic });
  };
  const tokens = text.match(/\{\{[^}]*\}\}|[A-Za-z]+|[^A-Za-z{]+|\{/g) || [];
  tokens.forEach((token) => push(token, /^[A-Za-z]$/.test(token)));
  return runs;
};

const runsText = (runs) => runs.map((run) => run.text).join('');

// Width of a run of text in ems: close enough to keep labels clear of lines.
const charWidth = (char, italic) => {
  if (/[A-Z]/.test(char)) return 0.68;
  if (/[a-z]/.test(char)) return italic ? 0.52 : 0.55;
  if (/[0-9]/.test(char)) return 0.56;
  if (/[()[\]]/.test(char)) return 0.34;
  if (char === ' ') return 0.28;
  if (/[−+=×·]/.test(char)) return 0.6;
  if (/[°′'²³]/.test(char)) return 0.36;
  if (/[.,]/.test(char)) return 0.28;
  return 0.6;
};

export const estimateTextWidth = (runs, fontSize = FIGURE_FONT_SIZE) => runs
  .reduce((sum, run) => sum + [...run.text].reduce((width, char) => width + charWidth(char, run.italic), 0), 0) * fontSize;

// ---------------------------------------------------------------------------
// Reading the authored figure
// ---------------------------------------------------------------------------

const vertexName = (entry) => (isObject(entry) ? clean(entry.name) : clean(entry));

const sideNames = (key) => {
  const text = clean(key).replace(/[\s\-–—]/g, '');
  const names = text.match(VERTEX_NAME_IN_SIDE) || [];
  return names.join('') === text ? names : null;
};

// A side key ("JK" or "KJ") → the index of that side (side i joins vertex i
// and vertex i + 1), or -1. `reversed` says the key names it backwards.
const sideIndexFor = (key, names) => {
  const pair = sideNames(key);
  if (!pair || pair.length !== 2) return { index: -1, reversed: false };
  const [first, second] = pair.map((name) => names.indexOf(name));
  if (first < 0 || second < 0) return { index: -1, reversed: false };
  const n = names.length;
  if ((first + 1) % n === second) return { index: first, reversed: false };
  if ((second + 1) % n === first) return { index: second, reversed: true };
  return { index: -1, reversed: false };
};

const sideNameAt = (names, index) => `${names[index]}${names[(index + 1) % names.length]}`;

// Proper crossing of segments ab and cd (shared endpoints do not count).
const segmentsCross = (a, b, c, d) => {
  const orient = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return orient(a, b, c) * orient(a, b, d) < 0 && orient(c, d, a) * orient(c, d, b) < 0;
};

const signedArea = (points) => points.reduce((sum, point, index) => {
  const next = points[(index + 1) % points.length];
  return sum + (point[0] * next[1] - next[0] * point[1]);
}, 0) / 2;

const regularPolygon = (count) => Array.from({ length: count }, (unused, index) => {
  const angle = Math.PI / 2 - (2 * Math.PI * index) / count;
  return [3 * Math.cos(angle), 3 * Math.sin(angle)];
});

// The preset's points for these names. A right triangle puts its right angle
// at the vertex the author marks (rightAngles[0]), or at the middle letter.
const presetPoints = (type, names, figure) => {
  if (type === 'polygon') return regularPolygon(names.length);
  const preset = PRESETS[type];
  if (type !== 'rightTriangle') return preset;
  const marked = Array.isArray(figure.rightAngles) ? names.indexOf(clean(figure.rightAngles[0])) : -1;
  const right = marked >= 0 ? marked : 1;
  // Keep the letters in order around the triangle: names[right] → the corner.
  return names.map((unused, index) => preset[(index - right + 1 + 3) % 3]);
};

const labelProblems = (where, value) => {
  if (value == null || (typeof value !== 'string' && typeof value !== 'number')) return [`${where} must be text, such as "x" or "3(x − 2)".`];
  if (!labelText(value)) return [`${where} is empty. Delete it, or write the label.`];
  const length = visibleLabelLength(value);
  if (length > MAX_FIGURE_LABEL_LENGTH) {
    return [`${where} "${labelText(value)}" is ${length} characters; a figure label can have at most ${MAX_FIGURE_LABEL_LENGTH}. Put longer words in the prompt.`];
  }
  return [];
};

/**
 * Everything wrong with an authored figure, as sentences a teacher can act
 * on. Empty when it can be drawn. `label` names the question ("Question 7").
 */
export const validateQuestionFigure = (figure, { label = 'This question' } = {}) => {
  const errors = [];
  const at = `${label}'s figure`;
  if (!isObject(figure)) return [`${at} must be an object such as { "type": "triangle", … }.`];
  const type = clean(figure.type);
  if (!FIGURE_TYPES.includes(type)) {
    return [`${at} has type "${type || '(none)'}". Use one of: ${FIGURE_TYPES.join(', ')}.`];
  }
  const description = clean(figure.accessibleDescription);
  if (!description) {
    errors.push(`${at} has no accessibleDescription. Write one or two sentences a screen reader can say instead of the picture, such as "Triangle JKL. Side JK is labeled x, side KL is labeled 16 and side JL is labeled 3(x − 2)."`);
  } else if (description.length > MAX_FIGURE_DESCRIPTION_LENGTH) {
    errors.push(`${at}'s accessibleDescription is ${description.length} characters; keep it under ${MAX_FIGURE_DESCRIPTION_LENGTH}.`);
  }
  if (figure.notToScale != null && typeof figure.notToScale !== 'boolean') {
    errors.push(`${at}'s notToScale must be true or false.`);
  }

  if (POLYGON_FIGURE_TYPES.includes(type)) errors.push(...polygonProblems(figure, type, at));
  else if (type === 'anglesOnLine' || type === 'complementaryAngles') errors.push(...rayAngleProblems(figure, type, at));
  else if (type === 'verticalAngles') errors.push(...verticalAngleProblems(figure, at));
  else if (type === 'circle') errors.push(...circleProblems(figure, at));
  return errors;
};

const polygonProblems = (figure, type, at) => {
  const errors = [];
  const vertices = figure.vertices;
  if (!Array.isArray(vertices) || !vertices.length) {
    const count = VERTEX_COUNTS[type];
    return [`${at} has no vertices. List the vertex letters in order around the shape, such as ${JSON.stringify(['J', 'K', 'L', 'M'].slice(0, count || 3))}.`];
  }
  const names = vertices.map(vertexName);
  const expected = VERTEX_COUNTS[type];
  if (expected && names.length !== expected) {
    errors.push(`${at} is a ${type} with ${names.length} vertices; a ${type} has ${expected}.`);
  }
  if (!expected && (names.length < MIN_POLYGON_VERTICES || names.length > MAX_POLYGON_VERTICES)) {
    errors.push(`${at} is a polygon with ${names.length} vertices; draw ${MIN_POLYGON_VERTICES} to ${MAX_POLYGON_VERTICES}.`);
  }
  names.forEach((name, index) => {
    if (!VERTEX_NAME.test(name)) errors.push(`${at}'s vertex ${index + 1} is named "${name}". Name a vertex with one capital letter, optionally followed by a number or a prime (A, B1, C′).`);
  });
  const duplicates = names.filter((name, index) => name && names.indexOf(name) !== index);
  if (duplicates.length) errors.push(`${at} names vertex ${listText([...new Set(duplicates)])} twice. Each vertex needs its own letter.`);
  if (errors.length) return errors;

  const withPoints = vertices.filter((entry) => isObject(entry) && (entry.x != null || entry.y != null));
  if (withPoints.length && withPoints.length !== vertices.length) {
    errors.push(`${at} gives coordinates for ${withPoints.length} of its ${vertices.length} vertices. Give every vertex an x and a y, or none (MathMaster then draws a ${type === 'polygon' ? 'regular polygon' : type}).`);
  } else if (withPoints.length) {
    const points = vertices.map((entry) => [entry.x, entry.y]);
    const bad = vertices.filter((entry) => !finite(entry.x) || !finite(entry.y)).map((entry) => vertexName(entry));
    if (bad.length) errors.push(`${at}'s vertex ${listText(bad)} needs numeric x and y coordinates.`);
    else {
      const n = points.length;
      for (let i = 0; i < n; i += 1) {
        for (let j = i + 2; j < n; j += 1) {
          if (i === 0 && j === n - 1) continue;
          if (segmentsCross(points[i], points[(i + 1) % n], points[j], points[(j + 1) % n])) {
            errors.push(`${at}'s sides ${sideNameAt(names, i)} and ${sideNameAt(names, j)} cross. List the vertices in order around the shape.`);
            return errors;
          }
        }
      }
      if (Math.abs(signedArea(points)) < 1e-9) errors.push(`${at}'s vertices lie on one line, so there is no shape to draw.`);
    }
  }

  const allSides = names.map((unused, index) => sideNameAt(names, index));
  const shapeName = `${type === 'polygon' ? 'polygon' : type.replace(/([A-Z])/g, ' $1').toLowerCase()} ${names.join('')}`;
  const checkSideKeys = (field, describe) => {
    const value = figure[field];
    if (value == null) return;
    if (!isObject(value)) { errors.push(`${at}'s ${field} must be an object keyed by side, such as { "${allSides[0]}": ${describe} }.`); return; }
    Object.entries(value).forEach(([key, entry]) => {
      if (sideIndexFor(key, names).index < 0) {
        errors.push(`${at}'s ${field} names side "${key}", which is not a side of ${shapeName}. Its sides are ${listText(allSides)}.`);
        return;
      }
      if (field === 'sides') errors.push(...labelProblems(`${at}'s label for side ${key}`, entry));
      else if (!Number.isInteger(entry) || entry < 1 || entry > 3) errors.push(`${at}'s ${field} for side ${key} must be 1, 2 or 3 (the number of marks; sides with the same number match).`);
    });
  };
  checkSideKeys('sides', '"x"');
  checkSideKeys('ticks', '1');
  checkSideKeys('parallel', '1');

  if (figure.rightAngles != null) {
    if (!Array.isArray(figure.rightAngles)) errors.push(`${at}'s rightAngles must be a list of vertex letters, such as ["${names[1]}"].`);
    else figure.rightAngles.forEach((name) => {
      if (!names.includes(clean(name))) errors.push(`${at} marks a right angle at "${clean(name)}", which is not a vertex of ${shapeName}. Its vertices are ${listText(names)}.`);
    });
  }
  if (figure.angles != null) {
    if (!isObject(figure.angles)) errors.push(`${at}'s angles must be an object keyed by vertex, such as { "${names[0]}": "(2x + 10)°" }.`);
    else Object.entries(figure.angles).forEach(([key, value]) => {
      if (!names.includes(clean(key))) errors.push(`${at} labels an angle at "${key}", which is not a vertex of ${shapeName}. Its vertices are ${listText(names)}.`);
      else errors.push(...labelProblems(`${at}'s label for angle ${key}`, value));
    });
  }
  return errors;
};

const rayLabelProblems = (figure, at, count) => {
  const errors = [];
  if (figure.vertexLabel != null && !VERTEX_NAME.test(clean(figure.vertexLabel))) errors.push(`${at}'s vertexLabel must be one capital letter, such as "B".`);
  if (figure.rayLabels != null) {
    if (!Array.isArray(figure.rayLabels) || figure.rayLabels.length !== count) {
      errors.push(`${at}'s rayLabels must list ${count} letters, one for the end of each ray.`);
    } else figure.rayLabels.forEach((name) => {
      if (!VERTEX_NAME.test(clean(name))) errors.push(`${at}'s ray label "${clean(name)}" must be one capital letter.`);
    });
  }
  return errors;
};

const rayAngleProblems = (figure, type, at) => {
  const errors = [];
  const angles = figure.angles;
  const [min, max] = type === 'anglesOnLine' ? [2, 3] : [2, 2];
  if (!Array.isArray(angles) || angles.length < min || angles.length > max) {
    return [`${at} needs "angles": a list of ${min === max ? min : `${min} or ${max}`} angle labels, such as ["(2x + 10)°", "(3x)°"].`];
  }
  angles.forEach((value, index) => errors.push(...labelProblems(`${at}'s angle ${index + 1} label`, value)));
  const total = type === 'anglesOnLine' ? 180 : 90;
  if (figure.split != null) {
    const split = figure.split;
    const ok = Array.isArray(split) && split.length === angles.length && split.every((value) => finite(value) && value >= 10)
      && Math.abs(split.reduce((sum, value) => sum + value, 0) - total) < 1e-6;
    if (!ok) errors.push(`${at}'s split must list ${angles.length} drawn sizes in degrees, each at least 10, that add to ${total}. It only sets how the picture looks.`);
  }
  errors.push(...rayLabelProblems(figure, at, angles.length + 1));
  return errors;
};

const verticalAngleProblems = (figure, at) => {
  const errors = [];
  if (!isObject(figure.angles) || !Object.keys(figure.angles).length) {
    return [`${at} needs "angles": an object with a label for one or more of ${listText(VERTICAL_ANGLE_POSITIONS)}, such as { "left": "(3x + 5)°", "right": "50°" }.`];
  }
  Object.entries(figure.angles).forEach(([key, value]) => {
    if (!VERTICAL_ANGLE_POSITIONS.includes(key)) errors.push(`${at} labels the angle "${key}"; the four angles are ${listText(VERTICAL_ANGLE_POSITIONS)}.`);
    else errors.push(...labelProblems(`${at}'s ${key} angle label`, value));
  });
  if (figure.crossing != null && (!finite(figure.crossing) || figure.crossing < 30 || figure.crossing > 150)) {
    errors.push(`${at}'s crossing must be a drawn size from 30 to 150 degrees (the left and right angles).`);
  }
  errors.push(...rayLabelProblems(figure, at, 4));
  return errors;
};

const circleProblems = (figure, at) => {
  const errors = [];
  if (figure.radius != null && figure.diameter != null) errors.push(`${at} labels both a radius and a diameter. Label one.`);
  if (figure.radius != null) errors.push(...labelProblems(`${at}'s radius label`, figure.radius));
  if (figure.diameter != null) errors.push(...labelProblems(`${at}'s diameter label`, figure.diameter));
  if (figure.center != null && !VERTEX_NAME.test(clean(figure.center))) errors.push(`${at}'s center must be one capital letter, such as "O".`);
  return errors;
};

/*
 * The compiled question types whose screen draws a figure: the answer-box
 * graders that show QuestionVisual (QuestionEngine.jsx's switch). A rich tool
 * (Step Algebra, a workflow, a graphing tool) draws its own screen and would
 * drop the figure without a word, so Pre-Flight refuses a figure there rather
 * than let a teacher believe students see it.
 */
export const FIGURE_QUESTION_TYPES = Object.freeze(['multiAnswer', 'numberLine', 'fraction', 'system', 'table', 'orderedPair']);

/*
 * Angle labels the layout could not place well: one that had to land on
 * another label, or nearer another corner than its own, would mark the wrong
 * angle for a student. Judged on the drawing, so after validation passes.
 * A placeholder is measured as written ("{{k}}"), a little wider than the two
 * digits it becomes, so a template that passes leaves room for its numbers.
 */
const crowdedLabelProblems = (figure, label) => {
  const layout = layoutQuestionFigure(figure);
  if (!layout) return [];
  return layout.items
    .filter((item) => item.kind === 'text' && item.crowded)
    .map((item) => `${label}'s figure has no room for the angle label "${item.text}"${item.vertex ? ` at ${item.vertex}` : ''}: it would sit on another label or nearer another angle. Shorten it, or give the vertices coordinates that make that angle wider.`);
};

/** Every question's figure problems, for Pre-Flight: [] when none has one. */
export const auditQuestionFigures = (questions = [], { deliveredOnly = true } = {}) => {
  const errors = [];
  (Array.isArray(questions) ? questions : []).forEach((question, index) => {
    if (!isObject(question) || !Object.prototype.hasOwnProperty.call(question, 'figure')) return;
    if (deliveredOnly && question.teacherExcluded === true) return;
    const id = clean(question.questionId);
    const label = `Question ${index + 1}${id ? ` (${id})` : ''}`;
    const problems = validateQuestionFigure(question.figure, { label });
    errors.push(...problems);
    if (!problems.length) errors.push(...crowdedLabelProblems(question.figure, label));
    const type = clean(question.type);
    if (type && !FIGURE_QUESTION_TYPES.includes(type)) {
      errors.push(`${label} has a figure, but it opens in ${type}, which does not show figures yet, so students would not see it. Ask for typed answers ("studentActions": ["multipleResponses"] with "responses") or choices, or remove the figure.`);
    }
  });
  return { errors };
};

/** The figure a question shows, or null: never one Pre-Flight would refuse. */
export const questionFigureOf = (question) => {
  const figure = question?.figure;
  if (!isObject(figure)) return null;
  return validateQuestionFigure(figure).length ? null : figure;
};

// ---------------------------------------------------------------------------
// Layout: shapes and text in SVG pixels (y down), at natural size.
// ---------------------------------------------------------------------------

const DRAW_WIDTH = 300;
const DRAW_HEIGHT = 190;
const LABEL_GAP = 7;
const PADDING = 6;
const ARC_RADIUS = 24;
const RIGHT_MARK = 13;
const TICK_HALF = 7;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const scale = (a, k) => [a[0] * k, a[1] * k];
const length = (a) => Math.hypot(a[0], a[1]);
const unit = (a) => { const l = length(a); return l > 1e-12 ? [a[0] / l, a[1] / l] : [0, 0]; };
const round = (value) => Math.round(value * 100) / 100;
const fromAngle = (degrees) => [Math.cos((degrees * Math.PI) / 180), -Math.sin((degrees * Math.PI) / 180)];

const textItem = (role, runs, center, fontSize = FIGURE_FONT_SIZE, extra = {}) => {
  const width = estimateTextWidth(runs, fontSize);
  const height = fontSize * 1.05;
  return {
    kind: 'text',
    role,
    runs,
    text: runsText(runs),
    x: center[0],
    y: center[1],
    fontSize,
    box: { left: center[0] - width / 2, right: center[0] + width / 2, top: center[1] - height / 2, bottom: center[1] + height / 2 },
    ...extra,
  };
};

// How far a box's center must sit from a line, along `direction`, to clear it by `gap`.
const clearance = (runs, direction, fontSize = FIGURE_FONT_SIZE) => {
  const width = estimateTextWidth(runs, fontSize);
  const height = fontSize * 1.05;
  return Math.abs(direction[0]) * (width / 2) + Math.abs(direction[1]) * (height / 2);
};

// A label inside an angle at `vertex` between two ray directions: on the
// bisector, far enough out that its box clears both rays.
// The nearest point on the bisector, beyond the arc, where every corner of
// the label's box is inside the angle by a small margin.
const ANGLE_MARGIN = 5;
const boxesOverlap = (a, b, gap = 2) => a.left < b.right + gap && b.left < a.right + gap && a.top < b.bottom + gap && b.top < a.bottom + gap;
/*
 * `reflex`: the angle is the larger turn from u1 to u2 (a concave polygon's
 * interior angle at a notch), so the label goes on the far side of both rays.
 * `avoid`: text already placed (another angle's label): the label moves on
 * along its bisector until it clears them. `within`: the shape the label
 * should stay inside where it can (a polygon's interior angles).
 */
const angleLabel = (role, runs, vertex, u1, u2, radius, { reflex = false, avoid = [], within = null } = {}) => {
  const bisector = scale(unit(add(u1, u2)), reflex ? -1 : 1);
  const width = estimateTextWidth(runs);
  const height = FIGURE_FONT_SIZE * 1.05;
  // Signed distance of a point from each ray's line, positive on the smaller angle's side.
  const inside = (point) => {
    const p = sub(point, vertex);
    const s1 = Math.sign(u1[0] * u2[1] - u1[1] * u2[0]);
    const d1 = s1 * (u1[0] * p[1] - u1[1] * p[0]);
    const d2 = -s1 * (u2[0] * p[1] - u2[1] * p[0]);
    // The reflex angle is everything outside the smaller one.
    return reflex ? Math.max(-d1, -d2) : Math.min(d1, d2);
  };
  const corners = (center) => [[-1, -1], [1, -1], [1, 1], [-1, 1]]
    .map(([sx, sy]) => [center[0] + (sx * width) / 2, center[1] + (sy * height) / 2]);
  const fits = (center) => corners(center).every((corner) => inside(corner) >= ANGLE_MARGIN);
  const clear = (center) => {
    const item = textItem(role, runs, center);
    return avoid.every((other) => !boxesOverlap(item.box, other.box));
  };
  const insideShape = (center) => !within || corners(center).every((corner) => pointInPolygon(corner, within));
  const start = radius + 3 + clearance(runs, bisector);
  const at = (along) => add(vertex, scale(bisector, along));
  // The nearest place that meets every test; failing that, drop the shape, then the others' labels.
  const tests = [
    (center) => fits(center) && clear(center) && insideShape(center),
    (center) => fits(center) && clear(center),
    (center) => fits(center),
  ];
  // `distance`: how far from its vertex the label had to go; `crowded`: no
  // place near the vertex met every test (auditQuestionFigures refuses it).
  for (const [index, test] of tests.entries()) {
    for (let along = start; along < 260; along += 1) {
      if (test(at(along))) {
        return textItem(role, runs, at(along), FIGURE_FONT_SIZE, { distance: along, crowded: index > 0 && !(index === 1 && !within) });
      }
    }
  }
  return textItem(role, runs, at(start), FIGURE_FONT_SIZE, { distance: start, crowded: true });
};

// An arc from direction u1 to u2 at `radius` round `vertex`: the smaller
// turn, or with `reflex` the larger one.
const arcPath = (vertex, u1, u2, radius, { reflex = false } = {}) => {
  const start = add(vertex, scale(u1, radius));
  const end = add(vertex, scale(u2, radius));
  const cross = u1[0] * u2[1] - u1[1] * u2[0];
  const sweep = (cross > 0) !== reflex ? 1 : 0;
  return { kind: 'path', role: 'arc', d: `M ${round(start[0])} ${round(start[1])} A ${radius} ${radius} 0 ${reflex ? 1 : 0} ${sweep} ${round(end[0])} ${round(end[1])}` };
};

const rightAngleMark = (vertex, u1, u2, size = RIGHT_MARK) => {
  const a = add(vertex, scale(u1, size));
  const b = add(a, scale(u2, size));
  const c = add(vertex, scale(u2, size));
  return { kind: 'polyline', role: 'rightAngle', points: [a, b, c] };
};

const vertexItem = (name, point, direction) => {
  const runs = [{ text: name, italic: false }];
  return textItem('vertex', runs, add(point, scale(direction, LABEL_GAP - 1 + clearance(runs, direction))), FIGURE_FONT_SIZE, { name });
};

// Fit math-coordinate points (y up) into the drawing box, in pixels (y down).
const fitPoints = (points, maxWidth = DRAW_WIDTH, maxHeight = DRAW_HEIGHT) => {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minX = Math.min(...xs); const maxX = Math.max(...xs);
  const minY = Math.min(...ys); const maxY = Math.max(...ys);
  const k = Math.min(maxWidth / Math.max(maxX - minX, 1e-9), maxHeight / Math.max(maxY - minY, 1e-9));
  return points.map(([x, y]) => [(x - minX) * k, (maxY - y) * k]);
};

const layoutPolygon = (figure) => {
  const type = clean(figure.type);
  const names = figure.vertices.map(vertexName);
  const authored = figure.vertices.every((entry) => isObject(entry) && finite(entry.x) && finite(entry.y));
  const mathPoints = authored ? figure.vertices.map((entry) => [entry.x, entry.y]) : presetPoints(type, names, figure);
  const points = fitPoints(mathPoints);
  const n = points.length;
  // Pixel space is y-down, so a clockwise-on-screen polygon has a positive area here.
  const orientation = Math.sign(signedArea(points)) || 1;
  // The outward normal of side i (from vertex i to vertex i + 1).
  const outward = (index) => {
    const d = unit(sub(points[(index + 1) % n], points[index]));
    return orientation > 0 ? [d[1], -d[0]] : [-d[1], d[0]];
  };
  const items = [{ kind: 'polygon', role: 'shape', points }];

  const rightAngles = new Set(Array.isArray(figure.rightAngles) ? figure.rightAngles.map(clean) : []);
  if (type === 'rightTriangle' && !rightAngles.size) rightAngles.add(names[1]);
  const neighbourDirections = (index) => [
    unit(sub(points[(index + n - 1) % n], points[index])),
    unit(sub(points[(index + 1) % n], points[index])),
  ];
  rightAngles.forEach((name) => {
    const index = names.indexOf(name);
    const [u1, u2] = neighbourDirections(index);
    items.push(rightAngleMark(points[index], u1, u2));
  });

  // A corner that turns the other way from the polygon is a notch: its
  // interior angle is reflex, drawn the long way round.
  const isReflex = (index) => {
    const [u1, u2] = neighbourDirections(index);
    return Math.sign(u1[0] * u2[1] - u1[1] * u2[0]) === orientation;
  };
  const angles = isObject(figure.angles) ? figure.angles : {};
  const placedAngleLabels = [];
  Object.entries(angles).forEach(([name, value]) => {
    const index = names.indexOf(clean(name));
    const [u1, u2] = neighbourDirections(index);
    const reflex = isReflex(index);
    if (!rightAngles.has(names[index])) items.push(arcPath(points[index], u1, u2, ARC_RADIUS, { reflex }));
    const placed = angleLabel('angle', figureLabelRuns(value), points[index], u1, u2, ARC_RADIUS, { reflex, avoid: placedAngleLabels, within: points });
    // A label that had to travel nearer another corner than its own reads as
    // that corner's angle: crowded too.
    const own = Math.hypot(placed.x - points[index][0], placed.y - points[index][1]);
    const nearerOther = points.some((point, other) => other !== index && Math.hypot(placed.x - point[0], placed.y - point[1]) < own);
    const label = { ...placed, vertex: names[index], crowded: placed.crowded || nearerOther };
    placedAngleLabels.push(label);
    items.push(label);
  });

  // Marks on a side: ticks (congruent sides) and arrowheads (parallel sides).
  const sideMarks = new Map();
  const markSide = (field, key, count) => {
    const { index, reversed } = sideIndexFor(key, names);
    if (!sideMarks.has(index)) sideMarks.set(index, {});
    sideMarks.get(index)[field] = { count, reversed };
  };
  Object.entries(isObject(figure.ticks) ? figure.ticks : {}).forEach(([key, count]) => markSide('ticks', key, count));
  Object.entries(isObject(figure.parallel) ? figure.parallel : {}).forEach(([key, count]) => markSide('parallel', key, count));
  sideMarks.forEach((marks, index) => {
    const a = points[index];
    const b = points[(index + 1) % n];
    const along = unit(sub(b, a));
    const normal = outward(index);
    const mid = scale(add(a, b), 0.5);
    // With both, the arrows sit a little before the ticks.
    const tickCenter = marks.parallel ? add(mid, scale(along, 9)) : mid;
    const arrowCenter = marks.ticks ? add(mid, scale(along, -12)) : mid;
    if (marks.ticks) {
      const count = marks.ticks.count;
      for (let k = 0; k < count; k += 1) {
        const c = add(tickCenter, scale(along, (k - (count - 1) / 2) * 5));
        items.push({ kind: 'line', role: 'tick', side: sideNameAt(names, index), x1: c[0] + normal[0] * TICK_HALF, y1: c[1] + normal[1] * TICK_HALF, x2: c[0] - normal[0] * TICK_HALF, y2: c[1] - normal[1] * TICK_HALF });
      }
    }
    if (marks.parallel) {
      const count = marks.parallel.count;
      const direction = marks.parallel.reversed ? scale(along, -1) : along;
      for (let k = 0; k < count; k += 1) {
        const tip = add(arrowCenter, scale(direction, (k - (count - 1) / 2) * 6 + 4));
        const back = sub(tip, scale(direction, 7));
        items.push({ kind: 'polyline', role: 'parallel', side: sideNameAt(names, index), points: [add(back, scale(normal, 5)), tip, sub(back, scale(normal, 5))] });
      }
    }
  });

  Object.entries(isObject(figure.sides) ? figure.sides : {}).forEach(([key, value]) => {
    const { index } = sideIndexFor(key, names);
    const a = points[index];
    const b = points[(index + 1) % n];
    const normal = outward(index);
    const runs = figureLabelRuns(value);
    const markRoom = sideMarks.has(index) ? TICK_HALF - 2 : 0;
    const mid = scale(add(a, b), 0.5);
    items.push(textItem('side', runs, add(mid, scale(normal, LABEL_GAP + markRoom + clearance(runs, normal))), FIGURE_FONT_SIZE, { side: sideNameAt(names, index) }));
  });

  names.forEach((name, index) => {
    const [u1, u2] = neighbourDirections(index);
    let direction = unit(scale(add(u1, u2), -1));
    if (length(add(u1, u2)) < 1e-6) direction = outward(index);
    // A reflex corner: its bisector points inward, so flip it outward.
    const turn = u1[0] * u2[1] - u1[1] * u2[0];
    if (Math.sign(turn) === orientation) direction = scale(direction, -1);
    // A notch with a labelled angle has its arc drawn almost all the way
    // round: the letter goes beyond it.
    const arcRoom = Math.sign(turn) === orientation && angles[name] != null && !rightAngles.has(name) ? ARC_RADIUS : 0;
    items.push(vertexItem(name, add(points[index], scale(direction, arcRoom)), direction));
  });
  return items;
};

// Rays from one vertex at given screen angles (degrees, counterclockwise from
// the right), with angle labels between consecutive rays.
const layoutRays = (figure, rayAngles, labelled, { rightAngle = false } = {}) => {
  const vertex = [0, 0];
  const RAY = 150;
  const items = [];
  const directions = rayAngles.map(fromAngle);
  directions.forEach((direction) => {
    const end = scale(direction, RAY);
    items.push({ kind: 'line', role: 'ray', x1: vertex[0], y1: vertex[1], x2: end[0], y2: end[1] });
    items.push({ kind: 'arrow', role: 'rayEnd', at: end, direction });
  });
  if (rightAngle) items.push(rightAngleMark(vertex, directions[0], directions[directions.length - 1], 11));
  const placedAngleLabels = [];
  labelled.forEach(({ from, to, label, role }) => {
    const u1 = directions[from];
    const u2 = directions[to];
    const radius = rightAngle ? ARC_RADIUS + 8 : ARC_RADIUS;
    items.push(arcPath(vertex, u1, u2, radius));
    const placed = angleLabel(role || 'angle', figureLabelRuns(label), vertex, u1, u2, radius, { avoid: placedAngleLabels });
    placedAngleLabels.push(placed);
    items.push(placed);
  });
  items.push({ kind: 'dot', role: 'vertexDot', cx: 0, cy: 0, r: 2.6 });
  if (figure.vertexLabel != null) {
    // Below the vertex, where no labelled angle sits in these diagrams.
    items.push(vertexItem(clean(figure.vertexLabel), vertex, [0, 1]));
  }
  if (Array.isArray(figure.rayLabels)) {
    figure.rayLabels.forEach((name, index) => {
      const direction = directions[index];
      const end = scale(direction, RAY);
      const side = [direction[1], -direction[0]];
      items.push(vertexItem(clean(name), add(end, scale(side, 2)), unit(add(direction, scale(side, 0.9)))));
    });
  }
  return items;
};

const layoutAnglesOnLine = (figure) => {
  const count = figure.angles.length;
  const split = Array.isArray(figure.split) ? figure.split : (count === 2 ? [118, 62] : [62, 58, 60]);
  // Angle 1 sits on the left, as the labels read left to right.
  const sizes = [...split].reverse();
  const rays = [0];
  sizes.forEach((size) => rays.push(rays[rays.length - 1] + size));
  const labels = [...figure.angles].reverse();
  const rayLabels = Array.isArray(figure.rayLabels) ? [...figure.rayLabels].reverse() : null;
  return layoutRays({ ...figure, rayLabels }, rays, labels.map((label, index) => ({ from: index, to: index + 1, label })));
};

const layoutComplementary = (figure) => {
  const split = Array.isArray(figure.split) ? figure.split : [52, 38];
  // Angle 1 is the upper one.
  const rays = [0, split[1], 90];
  const rayLabels = Array.isArray(figure.rayLabels) ? [...figure.rayLabels].reverse() : null;
  return layoutRays({ ...figure, rayLabels }, rays, [
    { from: 1, to: 2, label: figure.angles[0] },
    { from: 0, to: 1, label: figure.angles[1] },
  ], { rightAngle: true });
};

const layoutVerticalAngles = (figure) => {
  const crossing = finite(figure.crossing) ? figure.crossing : 60;
  const h = crossing / 2;
  const rays = [h, 180 - h, 180 + h, 360 - h];
  const between = { top: [0, 1], left: [1, 2], bottom: [2, 3], right: [3, 0] };
  const labelled = Object.entries(figure.angles).map(([position, label]) => ({ from: between[position][0], to: between[position][1], label }));
  const items = layoutRays({ ...figure, vertexLabel: null }, rays, labelled);
  if (figure.vertexLabel != null) {
    // No angle below is guaranteed free here: tuck the letter just right of the crossing, in the right angle's mouth when it is unlabelled.
    const free = ['bottom', 'right', 'top', 'left'].find((position) => figure.angles[position] == null) || 'bottom';
    const [from, to] = between[free];
    const direction = unit(add(fromAngle(rays[from]), fromAngle(rays[to])));
    items.push(vertexItem(clean(figure.vertexLabel), [0, 0], direction));
  }
  return items;
};

const layoutCircle = (figure) => {
  const r = 85;
  const items = [{ kind: 'circle', role: 'shape', cx: 0, cy: 0, r }];
  items.push({ kind: 'dot', role: 'centerDot', cx: 0, cy: 0, r: 2.6 });
  let labelDirection = [0, 1];
  if (figure.diameter != null) {
    items.push({ kind: 'line', role: 'diameter', x1: -r, y1: 0, x2: r, y2: 0 });
    const runs = figureLabelRuns(figure.diameter);
    items.push(textItem('measure', runs, [r * 0.45, -(LABEL_GAP + clearance(runs, [0, 1]))]));
  } else if (figure.radius != null) {
    const direction = fromAngle(28);
    const end = scale(direction, r);
    items.push({ kind: 'line', role: 'radius', x1: 0, y1: 0, x2: end[0], y2: end[1] });
    const normal = [direction[1], -direction[0]];
    const runs = figureLabelRuns(figure.radius);
    items.push(textItem('measure', runs, add(scale(end, 0.5), scale(normal, LABEL_GAP + clearance(runs, normal)))));
    labelDirection = [-0.6, 0.8];
  }
  if (figure.center != null) items.push(vertexItem(clean(figure.center), [0, 0], unit(labelDirection)));
  return items;
};

const pointsOf = (item) => {
  if (item.kind === 'polygon' || item.kind === 'polyline') return item.points;
  if (item.kind === 'line') return [[item.x1, item.y1], [item.x2, item.y2]];
  if (item.kind === 'circle' || item.kind === 'dot') return [[item.cx - item.r, item.cy - item.r], [item.cx + item.r, item.cy + item.r]];
  if (item.kind === 'arrow') return [item.at];
  if (item.kind === 'text') return [[item.box.left, item.box.top], [item.box.right, item.box.bottom]];
  return [];
};

const shiftItem = (item, dx, dy) => {
  const p = ([x, y]) => [round(x + dx), round(y + dy)];
  if (item.kind === 'polygon' || item.kind === 'polyline') return { ...item, points: item.points.map(p) };
  if (item.kind === 'line') return { ...item, x1: round(item.x1 + dx), y1: round(item.y1 + dy), x2: round(item.x2 + dx), y2: round(item.y2 + dy) };
  if (item.kind === 'circle' || item.kind === 'dot') return { ...item, cx: round(item.cx + dx), cy: round(item.cy + dy) };
  if (item.kind === 'arrow') return { ...item, at: p(item.at) };
  if (item.kind === 'path') {
    // Only absolute M/A commands are produced above: shift their end points.
    const d = item.d.replace(/M (\S+) (\S+) A (\S+) (\S+) (\S+) (\S+) (\S+) (\S+) (\S+)/, (m, x1, y1, rx, ry, rot, large, sweep, x2, y2) => (
      `M ${round(Number(x1) + dx)} ${round(Number(y1) + dy)} A ${rx} ${ry} ${rot} ${large} ${sweep} ${round(Number(x2) + dx)} ${round(Number(y2) + dy)}`
    ));
    return { ...item, d };
  }
  if (item.kind === 'text') {
    return {
      ...item,
      x: round(item.x + dx),
      y: round(item.y + dy),
      box: { left: round(item.box.left + dx), right: round(item.box.right + dx), top: round(item.box.top + dy), bottom: round(item.box.bottom + dy) },
    };
  }
  return item;
};

/**
 * The figure as drawable items in a box that starts at 0,0, at natural size
 * (1 unit = 1 CSS pixel; labels at FIGURE_FONT_SIZE). Null for a figure
 * validateQuestionFigure refuses.
 *
 *   { width, height, items, description, notToScale }
 *   item kinds: polygon, polyline, line, path (arcs), circle, dot, arrow
 *   (a ray's arrowhead), text ({ role, runs, x, y, fontSize, box })
 */
export const layoutQuestionFigure = (figure) => {
  if (!isObject(figure) || validateQuestionFigure(figure).length) return null;
  const type = clean(figure.type);
  let items;
  if (POLYGON_FIGURE_TYPES.includes(type)) items = layoutPolygon(figure);
  else if (type === 'anglesOnLine') items = layoutAnglesOnLine(figure);
  else if (type === 'complementaryAngles') items = layoutComplementary(figure);
  else if (type === 'verticalAngles') items = layoutVerticalAngles(figure);
  else items = layoutCircle(figure);

  const all = items.flatMap(pointsOf);
  let left = Math.min(...all.map((p) => p[0])) - PADDING;
  let right = Math.max(...all.map((p) => p[0])) + PADDING;
  const top = Math.min(...all.map((p) => p[1])) - PADDING;
  let bottom = Math.max(...all.map((p) => p[1])) + PADDING;
  const notToScale = figure.notToScale === true;
  if (notToScale) {
    const runs = [{ text: 'Not drawn to scale', italic: false }];
    const noteWidth = estimateTextWidth(runs, FIGURE_NOTE_FONT_SIZE);
    if (noteWidth + 2 * PADDING > right - left) {
      const grow = (noteWidth + 2 * PADDING - (right - left)) / 2;
      left -= grow; right += grow;
    }
    items.push(textItem('note', runs, [(left + right) / 2, bottom + 8 + FIGURE_NOTE_FONT_SIZE / 2], FIGURE_NOTE_FONT_SIZE));
    bottom += 8 + FIGURE_NOTE_FONT_SIZE + 4;
  }
  return {
    type,
    width: Math.ceil(right - left),
    height: Math.ceil(bottom - top),
    items: items.map((item) => shiftItem(item, -left, -top)),
    description: clean(figure.accessibleDescription),
    notToScale,
  };
};

// ---------------------------------------------------------------------------
// Geometry helpers the tests use to check placement.
// ---------------------------------------------------------------------------

export const pointInPolygon = (point, polygon) => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if ((yi > point[1]) !== (yj > point[1]) && point[0] < ((xj - xi) * (point[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

/** Whether a text box touches a segment (box corners on both sides of it, within its span). */
export const boxTouchesSegment = (box, a, b) => {
  const corners = [[box.left, box.top], [box.right, box.top], [box.right, box.bottom], [box.left, box.bottom]];
  const edges = corners.map((corner, index) => [corner, corners[(index + 1) % 4]]);
  if (pointInPolygon(a, corners) || pointInPolygon(b, corners)) return true;
  return edges.some(([c, d]) => segmentsCross(a, b, c, d));
};
