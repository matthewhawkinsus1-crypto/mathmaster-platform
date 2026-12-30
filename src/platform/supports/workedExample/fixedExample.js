/*
 * ONE EXAMPLE FOR EVERY STUDENT, THAT IS NO STUDENT'S QUESTION
 * (NOTES_FIXED_EXAMPLE; docs/plans/2026-12-30-same-numbers-for-watch-it.md).
 *
 *   fixedExampleFor(stored, { questions, sectionRole })
 *     → undefined   not a question answered on the plane: ask workedExampleFor
 *     → null        one of those, and no example is clear: play nothing
 *     → example     as workedExampleFor returns it, the same for every student,
 *                   with `numbers`: what playFixedExample plays it from
 *   playFixedExample(numbers) → that example again, at once, or null
 *
 * Choosing reads every version of the lesson: up to four seconds on a laptop
 * for the largest. So it is chosen once, where the teacher picks it, and its
 * `numbers` (a small plain object) are what a student's device plays.
 *
 * A question whose numbers are drawn for each student has no example of its own
 * to play before the student is known. This draws one from the question as it
 * is stored, so everyone sees the same, and plays it only when:
 *
 *   1. none of its lines is stated in ANY version of ANY question of the
 *      lesson, in any section (lessonLines.js), as a problem or as an answer;
 *   2. the point it ends on is not an answer in any version of any of them;
 *   3. it passes the guard an example a lesson wrote is held to
 *      (authoredExampleGuard.js) against every answer the question itself has
 *      in any version, where its versions can be listed.
 *
 * The axes are not counted as lines of a question (x ≥ 0 stays x ≥ 0).
 * Never for a DOL, a quiz or a test. Nothing is guessed: what cannot be read
 * counts as stated, and then nothing plays.
 *
 * Pure: no React, no I/O, no clock, no random number.
 */
import { canGenerateDistinctVariants } from '../../../../functions/shared/questionVariability.mjs';
import { resolveFamilyPreviewInstance } from '../../../../functions/shared/questionFamilyInstance.mjs';
import { authoredExampleLeak } from './authoredExampleGuard.js';
import { NO_EXAMPLE_SECTION_ROLES, assignmentProblemKeys } from './examplePlayer.js';
import { eachVersion, lessonFacts, lineIsStated, pointIsAnswer } from './lessonLines.js';
import { planeReplayToolOf, planeSiblingFor, replayPlaneExample } from './planeReplay.js';

const list = (value) => (Array.isArray(value) ? value : []);
const lower = (value) => String(value ?? '').trim().toLowerCase();
const EPS = 1e-9;

/* ------------------------------------------------ the numbers it can have */

// Slopes a student can count on the grid, plain ones first; and y-intercepts, far ones too: a lesson's own versions fill the middle.
const WHOLE_SLOPES = Object.freeze([2, 3, 1, 4, 5]);
const PART_SLOPES = Object.freeze([[1, 2], [3, 2], [1, 3], [2, 3], [3, 4], [1, 4], [5, 2], [4, 3], [5, 3], [2, 5], [3, 5]].map(([rise, run]) => rise / run));
const STARTS = Object.freeze([2, -3, 4, -1, 3, -4, 1, -2, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9]);

// The item's kind first (its sign, whole or a fraction), then the same sign, then any.
const slopesAs = (m) => {
  const whole = Number.isInteger(Number(m));
  const sign = Math.sign(Number(m)) || 1;
  const [first, second] = whole ? [WHOLE_SLOPES, PART_SLOPES] : [PART_SLOPES, WHOLE_SLOPES];
  return [...first.map((size) => sign * size), ...second.map((size) => sign * size), ...first.map((size) => -sign * size)];
};

const ofSlope = (m, b) => ({ a: m, b: -1, c: b });
const isAxis = ({ a, b, c }) => Math.abs(c) < EPS && (Math.abs(a) < EPS || Math.abs(b) < EPS);

/** The lines a sibling draws, as a·x + b·y + c = 0. */
export const linesOfSibling = (sibling) => {
  const { line, system, standard, point } = sibling;
  if (line) return [ofSlope(Number(line.m), Number(line.b))];
  if (system) return [ofSlope(Number(system.m1), Number(system.b1)), ofSlope(Number(system.m2), Number(system.b2))];
  if (standard) return [{ a: Number(standard.A), b: Number(standard.B), c: -Number(standard.C) }];
  if (Array.isArray(point)) return [ofSlope(Number(sibling.slope), Number(point[1]) - Number(sibling.slope) * Number(point[0]))];
  if (sibling.value !== undefined) return [sibling.orientation === 'vertical' ? { a: 1, b: 0, c: -Number(sibling.value) } : { a: 0, b: 1, c: -Number(sibling.value) }];
  return list(sibling.expectedConstraints).map((entry) => (entry.orientation === 'vertical' ? { a: 1, b: 0, c: -Number(entry.x) }
    : entry.orientation === 'horizontal' ? { a: 0, b: 1, c: -Number(entry.y) } : ofSlope(Number(entry.m), Number(entry.b))));
};

/** The point a system's lines cross at: the one answer a plane example ends on that is not its line. */
const crossing = ({ system }) => {
  if (!system) return null;
  const x = (system.b2 - system.b1) / (system.m1 - system.m2);
  return [x, system.m1 * x + system.b1];
};

const isWhole = (value) => Math.abs(value - Math.round(value)) < EPS;

// The sibling with other lines: the same kind of problem, drawn by the same tool. `clear` says whether a line is free to use.
function* withOtherLines(sibling, clear) {
  const free = (m) => STARTS.filter((b) => clear(ofSlope(m, b)));
  if (sibling.line) {
    for (const m of slopesAs(sibling.line.m)) for (const b of free(m)) yield { ...sibling, line: { m, b } };
  } else if (sibling.system) {
    const { m1, m2 } = sibling.system;
    for (const one of slopesAs(m1)) for (const b1 of free(one)) for (const two of slopesAs(m2)) {
      if (Math.abs(one - two) < EPS) continue;
      for (const b2 of free(two)) {
        const system = { m1: one, b1, m2: two, b2 };
        const at = crossing({ system });
        if (b1 !== b2 && at.every((value) => isWhole(value) && Math.abs(value) <= 9)) yield { ...sibling, system };
      }
    }
  } else if (sibling.standard) {
    // Whole intercepts on the plane, the signs of the item's first where they can be.
    const signs = [Math.sign(sibling.standard.C / sibling.standard.A), Math.sign(sibling.standard.C / sibling.standard.B)];
    const ends = (sign) => [...STARTS].sort((p, q) => (Math.sign(q) === sign) - (Math.sign(p) === sign));
    for (const across of ends(signs[0])) for (const up of ends(signs[1])) {
      if (Math.abs(across) === Math.abs(up)) continue;
      let [A, B] = [up, across];
      while (B) [A, B] = [B, A % B];
      const lead = Math.sign(up) * Math.abs(A);
      const standard = { A: up / lead, B: across / lead, C: (across * up) / lead };
      if (clear({ a: standard.A, b: standard.B, c: -standard.C })) yield { ...sibling, standard };
    }
  } else if (Array.isArray(sibling.point)) {
    for (const slope of slopesAs(sibling.slope)) for (const x of STARTS.slice(0, 10)) for (const y of STARTS.slice(0, 10)) {
      if (clear(ofSlope(slope, y - slope * x))) yield { ...sibling, slope, point: [x, y] };
    }
  } else if (sibling.value !== undefined) {
    for (const value of STARTS) if (clear(linesOfSibling({ ...sibling, value })[0])) yield { ...sibling, value };
  } else if (sibling.expectedConstraints) {
    const entries = sibling.expectedConstraints;
    const options = entries.map((entry) => {
      if (entry.orientation) {
        const key = entry.orientation === 'vertical' ? 'x' : 'y';
        if (Number(entry[key]) === 0) return [entry];
        return STARTS.filter((value) => Math.sign(value) === Math.sign(entry[key])).map((value) => ({ ...entry, [key]: value }))
          .filter((other) => clear(linesOfSibling({ expectedConstraints: [other] })[0]));
      }
      return slopesAs(entry.m).flatMap((m) => free(m).slice(0, 4).map((b) => withLine(entry, m, b)));
    });
    // Each boundary moves on in turn, so the first few tries are not all the same first line.
    for (let turn = 0; turn < 60 && options.every((each) => each.length); turn += 1) {
      const expectedConstraints = options.map((each, index) => each[(turn * (index + 1) + index * 5) % each.length]);
      const slopes = expectedConstraints.filter((entry) => !entry.orientation).map((entry) => entry.m);
      if (new Set(slopes).size === slopes.length) yield { ...sibling, expectedConstraints, sourceConstraints: expectedConstraints.map(written) };
    }
  }
}
const written = (entry) => (entry.orientation === 'vertical' ? `x ${entry.relation} ${entry.x}` : entry.orientation === 'horizontal' ? `y ${entry.relation} ${entry.y}` : `y ${entry.relation} ${entry.m}x + ${entry.b}`);
// Standard form keeps the sign of its y-term, so its sign turns around where the item's does.
const withLine = (entry, m, b) => {
  if (!entry.source) return { ...entry, m, b };
  let run = 1;
  while (!isWhole(m * run)) run += 1;
  const rise = Math.round(m * run);
  const source = entry.source.B < 0 ? { ...entry.source, A: rise, B: -run, C: -run * b } : { ...entry.source, A: -rise, B: run, C: run * b };
  return { ...entry, m, b, source };
};

/* ------------------------------------------------------------ the example */

/** The question as one student would have it, to read its kind from; itself where its numbers do not vary. */
const oneVersion = (stored) => {
  if (!canGenerateDistinctVariants(stored)) return stored;
  const { question } = resolveFamilyPreviewInstance(stored, { index: 0 });
  return question ? { ...question, activityRole: stored.activityRole } : null;
};

// A number on its own ("−2", "x = −2") is part of an answer read off the plane, never the whole of one: thousands of
// versions have every small number between them. Points, lines and inequalities are whole answers.
const PART_OF_AN_ANSWER = /^\s*(?:[a-z]\s*=\s*)?[-−+]?[\d./]+\s*$/i;

/** The question with every whole answer any of its versions has: what the example may not state. */
const withEveryAnswer = (stored, version) => {
  if (version === stored) return stored;
  const answers = new Set();
  const keep = (answer) => { const text = String(answer ?? '').trim(); if (text && !PART_OF_AN_ANSWER.test(text)) answers.add(text); };
  const listed = eachVersion(stored, (each, own) => { own.forEach(keep); list(each.answerFields).forEach((field) => keep(field?.answer)); });
  return listed ? { type: version.type, prompt: version.prompt, acceptedAnswers: [...answers] } : version;
};

/** The example a set of numbers plays, or null where the tool cannot play them. */
export const playFixedExample = (numbers) => {
  try {
    const replay = replayPlaneExample(numbers);
    if (!replay.ok) return null;
    // As the player's own: it fades after its first move.
    return { source: 'family', format: 'replay', tool: replay.tool, prompt: replay.prompt, steps: replay.steps, answer: replay.answer, handOverAfter: Math.min(1, replay.fadeLimit), fadeLimit: replay.fadeLimit, numbers };
  } catch {
    return null;
  }
};

const NATURAL_TRIES = 24;
// Each is played on its tool to be tried: enough to pass a run of refusals, few enough to give up in good time.
const MOST_PLAYED = 80;

export const fixedExampleFor = (stored, { questions = [], sectionRole = null } = {}) => {
  try {
    const version = stored && typeof stored === 'object' ? oneVersion(stored) : null;
    if (!version || !planeReplayToolOf(version)) return undefined;
    if ([sectionRole, stored.activityRole].some((role) => NO_EXAMPLE_SECTION_ROLES.includes(lower(role)))) return null;
    const inLesson = questions.some((question) => question === stored || (stored.questionId && question?.questionId === stored.questionId));
    const facts = lessonFacts(inLesson ? questions : [...questions, stored]);
    if (facts.unknown) return null;
    const items = assignmentProblemKeys(questions);
    const item = withEveryAnswer(stored, version);
    const clear = (line) => isAxis(line) || !lineIsStated(facts, line);
    let played = 0;
    const playable = (sibling) => {
      if (!linesOfSibling(sibling).every(clear)) return null;
      const at = crossing(sibling);
      if (at && pointIsAnswer(facts, at)) return null;
      played += 1;
      const example = playFixedExample(sibling);
      if (!example || items.has(lower(example.prompt).replace(/[\s$]+/g, ''))) return null;
      return authoredExampleLeak(item, example) ? null : example;
    };
    let first = null;
    // The sibling the player draws, where it is clear as it is.
    for (let seed = 7; seed < 7 + NATURAL_TRIES; seed += 1) {
      const sibling = planeSiblingFor(version, { seed });
      if (!sibling) break;
      first ||= sibling;
      const example = playable(sibling);
      if (example) return example;
    }
    if (!first) return null;
    for (const sibling of withOtherLines(first, clear)) {
      if (played > MOST_PLAYED) break;
      const example = playable(sibling);
      if (example) return example;
    }
    return null;
  } catch {
    return null;
  }
};
