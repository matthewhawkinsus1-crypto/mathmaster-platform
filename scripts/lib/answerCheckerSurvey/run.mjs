// THE SURVEY: every typed equation, inequality or expression box and every
// plotted-point or graphed-line answer in the repository, answered with a
// fixed family of student answers, each graded by the REAL grader of the
// surface the question is given on.
//
//   Path, Live Challenge standard rooms, exam simulations, Test Cycle
//        mathPath.buildIssuePlan -> mathPath.gradePathToolResponse
//        (secureItems.gradeItem calls the same two for a Test Cycle item)
//   lessons (assignments)
//        serverResponseGrading.gradeServerResponse, on what the screen sends
//   Solver Race     solverRaceEquivalence.gradeSolverRaceRelation
//   Graph the Line  lineGraphGrading.checkLineAnswer
//
// Pure apart from reading the repository: returns rows; writes nothing.

import mathPath from '../../../functions/lib/mathPath.js';
import { lineFormDecision } from '../../../functions/shared/lineFormPolicy.mjs';
import { graphWorkspaceModelFor } from '../../../functions/shared/toolMath/graphWorkspace/graphWorkspaceModel.mjs';
import { typedEntryNotice } from '../../../functions/shared/typedEntryGuard.mjs';
import { gradeSolverRaceRelation } from '../../../functions/shared/solverRaceEquivalence.mjs';
import { checkLineAnswer } from '../../../functions/shared/lineGraphGrading.mjs';
import { pathItems, secureItems, lessonItems, solverRaceItems, lineGraphItems, PATH_COURSES } from './sources.mjs';
import { typedProbes, promptExpressionProbes, gridNeighbours, nearestGridPoint, keyLetters, splitRelation, numberText } from './probes.mjs';
import { classify, wordsOf } from './classify.mjs';
import * as lessons from './lessons.mjs';

const TYPED_PROFILES = new Set(['equation', 'inequality', 'expression']);
const text = (value) => String(value ?? '');
const short = (value, n = 400) => { const t = text(value).replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n)}…` : t; };

/** A typed field this survey probes: an equation, inequality or expression key. */
export const isTypedMathKey = (key, profile = '') => {
  const k = text(key).trim();
  if (!k || /\{\{/.test(k)) return false;
  const p = text(profile).toLowerCase();
  if (['choice', 'interval', 'set', 'numericset', 'orderedpair', 'text', 'word', 'words'].includes(p)) return false;
  // Words are not a typed equation, whatever the box: "No — the index is odd".
  // A function name (2sqrt(2), log_8), `and`, `or` and a product of letters
  // (2xy) are mathematics; a run of four letters or more is prose.
  if (/[A-Za-z]{4,}|\s[A-Za-z]{2,}\s[A-Za-z]{2,}/.test(k.replace(/\\[A-Za-z]+/g, ' ').replace(/(sqrt|cbrt|abs|log|ln|sin|cos|tan)(?=[_({\d])/g, ' ').replace(/\s(and|or)\s/gi, ' '))) return false;
  if (TYPED_PROFILES.has(p)) return true;
  if (splitRelation(k)) return /[A-Za-z]/.test(k.replace(/\\[A-Za-z]+/g, ''));
  // An unevaluated number (2^3*3) or an expression with a letter.
  const stripped = k.replace(/\\[A-Za-z]+/g, ' ');
  return /[A-Za-z]/.test(stripped) || /\d\s*(\^|\\cdot|\*|\\times)\s*\d/.test(k);
};

const issue = async (question) => {
  const plan = await mathPath.buildIssuePlan(question);
  if (!plan?.issuable) return { plan, stored: null, served: null };
  const stored = { ...mathPath.buildSanitizedQuestion(question, { questionInstanceId: 'qi-survey', attemptsAllowed: 3, toolPayload: plan.toolPayload }), privateGrading: plan.privateGrading };
  const served = mathPath.buildSanitizedQuestion(stored, { questionInstanceId: 'qi-survey', attemptsAllowed: 3, toolPayload: mathPath.storedToolPayload(stored), issued: true });
  return { plan, stored, served };
};

const baseRow = (item) => ({
  surface: item.surface, course: item.course, source: item.source, family: item.family,
  variant: item.variant, draw: item.draw,
});

// --- Path / Test Cycle field items ------------------------------------------------

async function probePathFields(item, stored, rows) {
  const q = item.question;
  const fields = Array.isArray(q.responseFields) ? q.responseFields : [];
  const grading = stored.privateGrading;
  for (const [index, field] of fields.entries()) {
    const key = field.expected ?? field.answer;
    if (!isTypedMathKey(key, field.inputProfile)) continue;
    const graded = grading.fields?.[index];
    const words = wordsOf(q, field);
    const lineForm = lineFormDecision(q, field);
    const letters = keyLetters(key);
    const promptLetters = keyLetters(words.replace(/[A-Za-z]{2,}/g, ' '));
    for (const probe of [...typedProbes(key, { promptLetters }), ...promptExpressionProbes(key, q.prompt)]) {
      // eslint-disable-next-line no-await-in-loop
      const result = await mathPath.gradePathToolResponse(grading, { responses: { [graded.id]: probe.value } });
      const accepted = Boolean(result.fieldResults?.find((entry) => entry.id === graded.id)?.isCorrect);
      const finding = classify({ probe: { ...probe, keyText: text(key) }, accepted, words, lineForm, keyLetter: letters[0], fieldLabel: field.label });
      rows.push({
        ...baseRow(item), kind: 'typed', field: graded.id, profile: field.inputProfile || null,
        key: text(key), accepted: [...(field.accepted || []), ...(field.acceptedAnswers || [])].map(text),
        lineForm: graded.lineForm || null, lineFormReason: lineForm.reason, lineFormRequest: lineForm.request,
        equivalence: graded.equivalence || null,
        probe: probe.kind, value: probe.value, sameMath: probe.sameMath, verdict: accepted ? 'accepted' : 'refused',
        screenNotice: typedEntryNotice(probe.value, {}) || null,
        prompt: short(q.prompt), label: short(field.label, 120),
        finding,
      });
    }
  }
}

// --- Function Investigation points, typed analysis numbers; Graphing lines -----

async function probeFunctionInvestigation(item, stored, served, rows) {
  const q = item.question;
  const definition = stored.privateGrading?.definition || stored.privateGrading;
  const tolerance = Number(q.numericTolerance ?? 0.28);
  let snapStep = null;
  try {
    const publicQuestion = { ...served?.tool, ...served };
    snapStep = Number(graphWorkspaceModelFor(publicQuestion)?.snapStep) || null;
  } catch { snapStep = null; }
  const step = snapStep || 0.5;
  const tasks = (Array.isArray(q.pointTasks) ? q.pointTasks : []).filter((t) => Array.isArray(t?.expected) && t.expected.length === 2);
  const keyPlacements = Object.fromEntries(tasks.map((t, i) => [String(t.id || `point-${i + 1}`), t.expected.map(Number)]));
  const words = wordsOf(q);
  for (const [i, task] of tasks.entries()) {
    const id = String(task.id || `point-${i + 1}`);
    const key = task.expected.map(Number);
    const xLocked = Number.isFinite(Number(task.x));
    const candidates = [{ kind: 'key', value: key, sameMath: true }];
    const nearest = nearestGridPoint(key, step);
    const offGrid = nearest[0] !== key[0] || nearest[1] !== key[1];
    // A key off the grid: the student places the nearest grid point.
    if (offGrid) candidates.push({ kind: 'nearest-grid-point', value: nearest, sameMath: true });
    for (const n of gridNeighbours(key, step)) {
      if (xLocked && n[0] !== key[0]) continue;
      // Equally near the key as the nearest grid point: not a wrong answer.
      const distance = Math.max(Math.abs(n[0] - key[0]), Math.abs(n[1] - key[1]));
      const nearestDistance = Math.max(Math.abs(nearest[0] - key[0]), Math.abs(nearest[1] - key[1]));
      if (distance <= nearestDistance + 1e-9) continue;
      candidates.push({ kind: 'grid-neighbour', value: n, sameMath: false });
    }
    for (const c of candidates) {
      // eslint-disable-next-line no-await-in-loop
      const result = await mathPath.gradePathToolResponse(stored.privateGrading, { raw: { placements: { ...keyPlacements, [id]: c.value } } });
      const accepted = Boolean(result.parts?.find((p) => p.id === id)?.isCorrect);
      const unexpected = accepted !== c.sameMath;
      rows.push({
        ...baseRow(item), kind: 'point', field: id, key: JSON.stringify(key), probe: c.kind, value: JSON.stringify(c.value), sameMath: c.sameMath,
        verdict: accepted ? 'accepted' : 'refused', tolerance, snapStep: step, xLocked,
        prompt: short(q.prompt), label: short(task.label, 120),
        finding: unexpected ? (c.sameMath
          ? { behaviour: c.kind === 'key' && offGrid ? 'B8' : 'B9', klass: c.kind === 'key' && offGrid ? 'teacher' : 'probable fault', because: c.kind === 'key' ? (offGrid ? `the key ${JSON.stringify(key)} is not on the ${step} grid` : 'the key point is refused') : `the nearest placeable point ${JSON.stringify(c.value)} to the key is refused` }
          : { behaviour: 'B8', klass: 'teacher', because: `a neighbouring grid point (${step} away) is accepted: tolerance ${tolerance} >= the snap step (one snap step may be a defensible plotting tolerance on this graph)` }) : null,
      });
    }
  }
  // Typed numbers in the analysis parts: compared with the same tolerance.
  const analysis = (Array.isArray(definition?.analysis) ? definition.analysis : []);
  for (const part of analysis) {
    if (['point', 'inversePoint'].includes(part.kind)) continue;
    const key = part.accepted?.length ? part.accepted[0] : part.expected?.[0];
    const value = Number(key);
    if (!Number.isFinite(value) || text(key).trim() === '') continue;
    for (const c of [{ kind: 'key', value: text(key), sameMath: true }, { kind: 'typed-number-off-by-0.25', value: numberText(value + 0.25), sameMath: false }, { kind: 'typed-number-off-by-0.25', value: numberText(value - 0.25), sameMath: false }]) {
      // eslint-disable-next-line no-await-in-loop
      const result = await mathPath.gradePathToolResponse(stored.privateGrading, { raw: { placements: keyPlacements, answers: { [part.id]: c.value } } });
      const accepted = Boolean(result.parts?.find((p) => p.id === part.id)?.isCorrect);
      rows.push({
        ...baseRow(item), kind: 'analysis-number', field: part.id, key: text(key), probe: c.kind, value: c.value, sameMath: c.sameMath,
        verdict: accepted ? 'accepted' : 'refused', tolerance, prompt: short(q.prompt), label: short(part.id, 120),
        finding: accepted !== c.sameMath ? { behaviour: c.sameMath ? 'B9' : 'B8', klass: 'probable fault', because: c.sameMath ? 'the typed key is refused' : `a typed number ${c.value} is accepted for ${key}: typed answers share the plotting tolerance ${tolerance} (low impact: a student must type a number 0.25 off)` } : null,
      });
    }
  }
  return words;
}

async function probeGraphing(item, stored, served, rows) {
  const q = item.question;
  const definition = stored.privateGrading?.definition || {};
  const target = definition.target;
  if (!target) return;
  const bounds = q.graphBounds || { xMin: -7, xMax: 7, yMin: -7, yMax: 7 };
  const notWhole = target.kind === 'slopeIntercept' && (!Number.isInteger(target.m) || !Number.isInteger(target.b));
  const step = Number(q.snapStep) > 0 ? Number(q.snapStep) : (notWhole ? 0.5 : 1);
  const grid = [];
  for (let x = Math.ceil(bounds.xMin / step) * step; x <= bounds.xMax + 1e-9; x += step) {
    for (let y = Math.ceil(bounds.yMin / step) * step; y <= bounds.yMax + 1e-9; y += step) grid.push([Number(x.toFixed(6)), Number(y.toFixed(6))]);
  }
  // The key's slope is stored rounded to 8 places (-1.66666667 for -5/3), so
  // a point on the line reads up to about 1e-7 off it.
  const onLine = (p) => (target.kind === 'vertical' ? Math.abs(p[0] - target.x) < 1e-6 : Math.abs(p[1] - (target.m * p[0] + target.b)) < 1e-6);
  const keyPoints = grid.filter(onLine);
  let wrongAccepted = 0; let rightRefused = 0; let pairs = 0; let example = null; let refusedExample = null;
  for (const first of keyPoints) {
    for (const second of grid) {
      if (first[0] === second[0] && first[1] === second[1]) continue;
      const right = onLine(second);
      pairs += 1;
      // eslint-disable-next-line no-await-in-loop
      const result = await mathPath.gradePathToolResponse(stored.privateGrading, { raw: { points: [first, second] } });
      const accepted = result.isCorrect === true;
      if (accepted && !right) { wrongAccepted += 1; if (!example) example = [first, second]; }
      if (!accepted && right) { rightRefused += 1; if (!refusedExample) refusedExample = [first, second]; }
    }
  }
  rows.push({
    ...baseRow(item), kind: 'line', field: 'line', key: JSON.stringify(target), probe: 'all grid pairs with one key point', value: `${pairs} pairs`,
    sameMath: null, verdict: `${wrongAccepted} wrong accepted, ${rightRefused} right refused`, snapStep: step, tolerance: definition.tolerance,
    prompt: short(q.prompt),
    example: example ? JSON.stringify(example) : (refusedExample ? JSON.stringify(refusedExample) : null),
    finding: wrongAccepted ? { behaviour: 'B8', klass: 'probable fault', because: `${wrongAccepted} of ${pairs} placeable point pairs that are NOT on the line are accepted, e.g. ${JSON.stringify(example)}` }
      : rightRefused ? { behaviour: 'B9', klass: 'probable fault', because: `${rightRefused} pairs on the line refused, e.g. ${JSON.stringify(refusedExample)}` } : null,
  });
}

// --- Lessons ---------------------------------------------------------------------

async function probeLesson(item, rows, tools) {
  const { typedBoxesOf, screenVerdict, serverVerdict } = tools;
  const question = tools.deliveredQuestionForGrading(item.question);
  for (const box of typedBoxesOf(question)) {
    const profile = box.field.inputProfile || box.field.type || box.field.inputMode || '';
    if (!isTypedMathKey(box.key, profile)) continue;
    const words = wordsOf(question, box.field);
    const lineForm = lineFormDecision({ ...question, prompt: text(question.prompt) }, box.field);
    const letters = keyLetters(box.key);
    for (const probe of [...typedProbes(box.key, { promptLetters: keyLetters(words.replace(/[A-Za-z]{2,}/g, ' ')) }), ...promptExpressionProbes(box.key, question.prompt || question.question || question.stem)]) {
      let screen; let server;
      try {
        screen = screenVerdict(question, box, probe.value);
        server = serverVerdict(question, screen, box);
      } catch (error) {
        rows.push({ ...baseRow(item), kind: 'typed', field: box.id, key: box.key, probe: probe.kind, value: probe.value, verdict: `error: ${error.message}`, finding: null });
        continue;
      }
      const accepted = server.verdict === 'right';
      rows.push({
        ...baseRow(item), kind: 'typed', field: box.id, profile, key: box.key, accepted: box.accepted,
        lineFormReason: lineForm.reason, lineFormRequest: lineForm.request,
        probe: probe.kind, value: probe.value, sameMath: probe.sameMath, verdict: accepted ? 'accepted' : 'refused',
        screen: screen.verdict, screenWhy: screen.why || null,
        prompt: short(question.prompt || question.question || question.stem), label: short(box.field.label || box.field.prompt, 120),
        finding: classify({ probe: { ...probe, keyText: box.key }, accepted, words, lineForm, keyLetter: letters[0], fieldLabel: box.field.label || box.field.prompt }),
      });
    }
  }
}

// --- Live Challenge generated rounds ---------------------------------------------

async function probeSolverRace(items, rows) {
  for (const item of items) {
    const q = item.question;
    const key = text(q.expectedFinalRelation);
    const variable = q.solveFor || q.variable || 'x';
    const relation = splitRelation(key.replace(/\s+/g, ''));
    // The final relation is written by the workspace (MultiRelationAlgebraCore
    // relationStateToText), not typed: a full stop or a LaTeX symbol cannot
    // reach this grader, so only the key and its sides swapped are sent.
    const probes = [{ kind: 'key', value: key, sameMath: true }];
    if (relation && !/OR|AND/i.test(key)) {
      const FLIP = { '=': '=', '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
      probes.push({ kind: 'sides-swapped', value: `${relation.right} ${FLIP[relation.op]} ${relation.left}`, sameMath: true });
    }
    for (const probe of probes) {
      let accepted;
      try { accepted = gradeSolverRaceRelation({ family: q.challengeFamily, expected: key, variable, actual: probe.value }) === true; } catch { accepted = false; }
      rows.push({
        ...baseRow(item), kind: 'solverRace', field: 'finalRelation', key, probe: probe.kind, value: probe.value, sameMath: true,
        verdict: accepted ? 'accepted' : 'refused', prompt: `${q.prompt} ${q.equation}`,
        finding: accepted ? null : (probe.kind === 'trailing-full-stop' ? { behaviour: 'B2', klass: 'probable fault', because: 'a full stop after the solved relation' }
          : probe.kind === 'key' ? { behaviour: 'B9', klass: 'probable fault', because: 'the key is refused' }
            : { behaviour: 'B9', klass: 'teacher', because: `${probe.kind} refused (the race asks for the variable isolated; the owner set "solved form only" on 17 Dec)` }),
      });
    }
  }
}

async function probeLineGraph(items, rows) {
  for (const item of items) {
    const q = item.question;
    if (q.itemType !== 'graph') continue;
    const view = q.view || {};
    const xs = []; const ys = [];
    for (let x = Math.ceil(view.xMin ?? -8); x <= (view.xMax ?? 8); x += 1) xs.push(x);
    for (let y = Math.ceil(view.yMin ?? -8); y <= (view.yMax ?? 8); y += 1) ys.push(y);
    const grid = xs.flatMap((x) => ys.map((y) => ({ x, y })));
    const line = q.line; // { a, b, c }: a x + b y = c
    const on = (p) => Math.abs(line.a * p.x + line.b * p.y - line.c) < 1e-9;
    const keyPoints = grid.filter(on);
    let wrongAccepted = 0; let rightRefused = 0; let pairs = 0;
    for (const first of keyPoints) {
      for (const second of grid) {
        if (first.x === second.x && first.y === second.y) continue;
        pairs += 1;
        const verdict = checkLineAnswer({ question: q, points: [first, second] }).verdict;
        const accepted = verdict === 'correct';
        if (accepted && !on(second)) wrongAccepted += 1;
        if (!accepted && on(second)) rightRefused += 1;
      }
    }
    rows.push({
      ...baseRow(item), kind: 'line', field: 'line', key: JSON.stringify(line), probe: 'all grid pairs with one key point', value: `${pairs} pairs`, sameMath: null,
      verdict: `${wrongAccepted} wrong accepted, ${rightRefused} right refused`, prompt: short(q.prompt || q.equationLatex || ''),
      finding: wrongAccepted ? { behaviour: 'B8', klass: 'probable fault', because: `${wrongAccepted} wrong pairs accepted` } : rightRefused ? { behaviour: 'B9', klass: 'probable fault', because: `${rightRefused} right pairs refused` } : null,
    });
  }
}

// --- The run -----------------------------------------------------------------------

export const runSurvey = async ({ courses = PATH_COURSES, draws = 3, seats = 2, surfaces = ['path', 'testCycle', 'lesson', 'solverRace', 'graphTheLine'], limit = Infinity, log = () => {} } = {}) => {
  const rows = [];
  const counts = { items: 0, issued: 0, notIssued: 0, generationFailures: 0, probedItems: 0, bySurface: {} };
  const bump = (surface, key) => { counts.bySurface[surface] = counts.bySurface[surface] || { items: 0, probedItems: 0, notIssued: 0 }; counts.bySurface[surface][key] += 1; };
  const handleBankItem = async (item) => {
    counts.items += 1; bump(item.surface, 'items');
    if (!item.question) { counts.generationFailures += 1; return; }
    const { plan, stored, served } = await issue(item.question);
    if (!plan.issuable) { counts.notIssued += 1; bump(item.surface, 'notIssued'); return; }
    counts.issued += 1;
    const before = rows.length;
    const toolId = stored.privateGrading?.pathToolId || null;
    if (!toolId) await probePathFields(item, stored, rows);
    else if (toolId === 'functionInvestigation') await probeFunctionInvestigation(item, stored, served, rows);
    else if (toolId === 'graphing2') await probeGraphing(item, stored, served, rows);
    if (rows.length > before) { counts.probedItems += 1; bump(item.surface, 'probedItems'); }
  };
  let seen = 0;
  if (surfaces.includes('path')) {
    for (const item of pathItems({ courses, draws })) { if (seen++ >= limit) break; await handleBankItem(item); }
    log(`path: ${counts.items} items`);
  }
  if (surfaces.includes('testCycle')) {
    for (const item of secureItems({ draws })) { if (seen++ >= limit) break; await handleBankItem(item); }
    log('test cycle done');
  }
  if (surfaces.includes('lesson')) {
    const tools = lessons;
    const { items, failures } = await lessonItems({ seats });
    counts.lessonParseFailures = failures.length;
    for (const item of items) {
      if (seen++ >= limit) break;
      counts.items += 1; bump('lesson', 'items');
      const before = rows.length;
      await probeLesson(item, rows, tools);
      if (rows.length > before) { counts.probedItems += 1; bump('lesson', 'probedItems'); }
    }
    log('lessons done');
  }
  if (surfaces.includes('solverRace')) {
    const items = (await solverRaceItems({ draws })).slice(0, Math.max(0, limit - seen));
    seen += items.length;
    counts.bySurface['liveChallenge:solverRace'] = { items: items.length, probedItems: items.length, notIssued: 0 };
    await probeSolverRace(items, rows);
  }
  if (surfaces.includes('graphTheLine')) {
    const items = (await lineGraphItems({ draws: 2 })).slice(0, Math.max(0, limit - seen));
    counts.bySurface['liveChallenge:graphTheLine'] = { items: items.length, probedItems: items.filter((i) => i.question.itemType === 'graph').length, notIssued: 0 };
    await probeLineGraph(items, rows);
  }
  return { rows, counts };
};
