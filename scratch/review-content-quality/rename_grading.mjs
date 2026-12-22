// Read only. Of the misnamed fields that pass silently (rename_sweep.mjs), which change what is graded?
// For each tool question below there is one fully RIGHT piece of work. It is graded against the question as written, then
// against the question with one field misnamed. Verdict or list of parts different -> grading changed.
import { readFileSync, readdirSync } from 'node:fs';
import { parseAssignmentBlueprintText, validateAssignmentQuestions } from '../../src/assignmentBlueprint.js';
import { resolveFamilyPreviewInstance } from '../../functions/shared/questionFamilyInstance.mjs';
import { readResponseFormatsQuestion, responseFormatsKeyWork } from '../../functions/shared/toolMath/responseFormats/responseFormatsModel.mjs';
import { resolveComposedWorkflow } from '../../functions/shared/toolMath/workflow/composedWorkflowContract.mjs';
import { resolveGradingSurfaceId } from '../../functions/shared/serverGrading/gradingManifest.mjs';
import { gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
const pts = (l) => l.map(([x, y]) => ({ x, y })); const iv = (i, j, dx, dy, rate) => ({ i, j, dx: String(dx), dy: String(dy), rate: String(rate) });
const RIGHT = {
  'dol3-review-q03': { intervals: [iv(0, 1, 4, 6, 1.5), iv(1, 2, 4, 6, 1.5), iv(2, 3, 4, 6, 1.5)], classification: 'linear', m: '1.5', b: '-1', equation: 'y=1.5x-1' },
  'dol3-review-q05': { intervals: [iv(0, 1, 2, 24, 12), iv(1, 2, 1, 12, 12), iv(2, 3, 3, 36, 12)], classification: 'linear' },
  'dol3-review-q10': { groups: [{ id: 'a', name: 'Causation', rationale: 'One quantity makes the other change.', itemIds: ['gas', 'candle', 'wages'] }, { id: 'b', name: 'Association only', rationale: 'Another reason makes both of them change.', itemIds: ['icecream', 'shoes', 'firefighters'] }] },
  'dol3-review-q11': (q) => { const n = q.points.length; const mx = q.points.reduce((s, p) => s + p.x, 0) / n; const my = q.points.reduce((s, p) => s + p.y, 0) / n; const m = q.points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / q.points.reduce((s, p) => s + (p.x - mx) ** 2, 0); const b = my - m * mx; return { m: String(m), b: String(b), predictionX: '3.5', predictionY: String(m * 3.5 + b), predictionType: 'interpolation' }; },
  'dol3-review-q13': { tableValues: ['-7', '-3', '1', '5', '9', '13'], plottedPoints: [[1, -7], [2, -3], [3, 1], [4, 5], [5, 9], [6, 13]], kindAnswer: 'arithmetic', changeAnswer: '4' },
  'dol5-review-q12': { classification: 'one', x: '1', y: '2', construction: [{ points: pts([[0, -1], [1, 2]]) }, { points: pts([[0, 5], [1, 2]]) }] },
  'dol5-honors-q10': { dimension: 2, method: 'substitution', values: { x: 0.8, y: -1.2 }, verification: { E1: { left: '0', right: '0' }, E2: { left: '-1.2', right: '-1.2' } } },
  'dol5-staar-q05': (q) => responseFormatsKeyWork(readResponseFormatsQuestion(q)),
  'l2-cw-1': { plottedPoints: [[-5, -2], [-4, -1], [-3, 0], [-2, 1], [-1, 2]] },
  'l2-pr-10': { mappedX: '3', mappedY: '7' },
  'm3l3-cw-5': { intervals: [{ min: 0, max: 420, minClosed: true, maxClosed: true }] },
  'm3t2l1-cw-3': { points: [[600, 0], [0, 300]] },
  'm3t2l1-cw-8': { xQuantityId: 'student', xValue: '300', xUnit: 'tickets', yQuantityId: 'adult', yValue: '150', yUnit: 'tickets', openText: '' },
  'dol2r-cw-4': { reflection: 'no', scaleKind: 'unchanged', scaleFactor: '1', horizontalReflection: 'no', horizontalScaleKind: 'stretch', horizontalScaleFactor: '2', horizontalDirection: 'right', horizontalDistance: '4', verticalDirection: 'down', verticalDistance: '1' },
  'dol2r-cw-9': { A: [['1', '1', '1'], ['1', '2', '3'], ['-1', '1', '-1']], B: ['34', '70', '6'], classification: 'one', values: ['6', '20', '8'], usedTechnology: true },
  'dol2r-pr-3': { a: '3', b: '1', h: '1', k: '4' }, 'dol2r-pr-4': { a: '1', b: '2', h: '-3', k: '3' },
  'L3:q_classwork-2_2_5': { x: '4', inverseAnswer: '4' }, 'L4:q_classwork-2_2_5': { x: '5', fogAnswer: '5', gofAnswer: '9' },
  'l3m-wu-2': { defined: 'yes', dimensions: { rows: '3', cols: '2' }, entries: [['726', '241'], ['960', '322'], ['898', '403']], inverses: '' },
  'l3m-cw-1': { dimensions: { rows: '4', cols: '5' }, targets: [{ id: 'a34', row: 3, col: 4 }, { id: 'a45', row: 4, col: 5 }, { id: 'a21', row: 2, col: 1 }] },
  'a2r1-cw-2': { groups: [{ id: 'two', name: 'Two real roots', rationale: 'Even index and a positive number under the root.', itemIds: ['sq49', 'fourth16', 'sixth64'] }, { id: 'one', name: 'Exactly one real root', rationale: 'Odd index, or the number is zero.', itemIds: ['cubeNeg64', 'fifth32', 'fourth0'] }, { id: 'none', name: 'No real roots', rationale: 'Even index and a negative number.', itemIds: ['sqNeg9', 'sixthNeg1'] }] },
  'rf-cw-1': { root: '4', top: ['1', '6', '2'], middle: ['4', '40'], bottom: ['1', '10', '42'], value: '42', quotient: 'x+10' },
  'rf-p-3': { value: '-8', factorChoice: 'no' },
  'sr-cw-1': { isolated: '6', raised: '36', candidates: '38', rows: [{ left: '5', right: '5', decision: 'solution' }], finalAnswer: '38', noRealSolution: false },
  'sr-p-7': { selected: [4] },
  'm3t2l4-cw-6': { build: [{ method: 'points', x1: '0', y1: '-6', x2: '1', y2: '-2', slope: '4', intercept: '-6', constant: '', point1Plotted: true, point2Plotted: true, boundaryAttempts: 1, style: 'dashed', styleAttempts: 1, shadePoint: [0, 5], shadeAttempts: 1, visible: true }], regionClassification: '', teacherPointResponse: { perInequality: ['yes'], overall: 'yes' }, vertices: [] },
  'q_section-2_2_2': { independentId: 'students', dependentId: 'seats' },
  'q_classwork-2_2_3': { analysis: { answers: { domain: '[-3,4)', range: '[-7,7)' } } },
};
// Unfinished or slightly wrong work, for fields that loosen or tighten a rule instead of moving the key.
const rx = (o) => JSON.parse(JSON.stringify(o));
const NEAR = {
  'dol3-review-q03': (w) => ({ ...w, intervals: w.intervals.slice(0, 2) }), 'dol3-review-q05': (w) => ({ ...w, intervals: w.intervals.slice(0, 2) }),
  'dol3-review-q11': (w) => ({ ...w, predictionY: String(Number(w.predictionY) + 4) }), 'a2r1-cw-2': (w) => ({ groups: w.groups.map((g) => ({ ...g, rationale: '' })) }),
  'dol5-honors-q10': (w) => ({ ...w, verification: {} }), 'dol5-staar-q05': (w) => ({ rows: w.rows.map((x, i) => (i ? x : [x[0], w.rows.find((y) => y[1] !== x[1])[1]])) }),
  'm3t2l4-cw-6|studentBuild.boundary': (w) => ({ ...w, build: [{ ...w.build[0], boundaryAttempts: 0, x1: '', y1: '', x2: '', y2: '', point1Plotted: false, point2Plotted: false }] }),
  'm3t2l4-cw-6|studentBuild.lineStyle': (w) => ({ ...w, build: [{ ...w.build[0], style: 'solid' }] }),
  'm3t2l4-cw-6|studentBuild.shading': (w) => ({ ...w, build: [{ ...w.build[0], shadePoint: [5, 0] }] }),
  'm3t2l1-cw-3': () => ({ points: [[200, 200], [400, 100]] }), 'dol3-review-q10': (w) => { const g = rx(w).groups; g.push({ id: 'c', name: 'Other', rationale: 'This one is different from them.', itemIds: [g[0].itemIds.pop()] }); return { groups: g }; },
};
// Where the lesson's own number happens to equal the tool's default, the same field is tried again with another number.
const ALT = {
  'dol3-review-q13|sequence.kind': [(q) => ({ ...q, sequence: { kind: 'geometric', first: 3, ratio: 2 } }), { tableValues: ['3', '6', '12', '24', '48', '96'], plottedPoints: [[1, 3], [2, 6], [3, 12], [4, 24], [5, 48], [6, 96]], kindAnswer: 'geometric', changeAnswer: '2' }],
  'l2-cw-1|function.a': [(q) => ({ ...q, function: { ...q.function, a: 2 } }), { plottedPoints: [[-5, -4], [-4, -2], [-3, 0], [-2, 2], [-1, 4]] }],
  'l2-cw-1|function.k': [(q) => ({ ...q, function: { ...q.function, k: 1 } }), { plottedPoints: [[-5, -1], [-4, 0], [-3, 1], [-2, 2], [-1, 3]] }],
  'dol2r-pr-4|target.a': [(q) => ({ ...q, target: { a: 3, b: 2, h: -3, k: 3 } }), { a: '3', b: '2', h: '-3', k: '3' }],
  'dol2r-cw-4|function.a': [(q) => ({ ...q, function: { ...q.function, a: 3 } }), { reflection: 'no', scaleKind: 'stretch', scaleFactor: '3', horizontalReflection: 'no', horizontalScaleKind: 'stretch', horizontalScaleFactor: '2', horizontalDirection: 'right', horizontalDistance: '4', verticalDirection: 'down', verticalDistance: '1' }],
  'L4:q_classwork-2_2_5|f': [(q) => ({ ...q, f: { family: 'linear', m: 5, b: -10 } }), { x: '5', fogAnswer: '-5', gofAnswer: '11' }],
  'L4:q_classwork-2_2_5|x': [(q) => ({ ...q, x: 7 }), { x: '7', fogAnswer: '9', gofAnswer: '13' }],
  ...Object.fromEntries(['left', 'right', 'matrices.Nov', 'matrices.Dec'].map((k) => [`l3m-wu-2|${k}`, [(q) => ({ ...q, matrices: { Nov: { rows: [[1, 2], [3, 4]] }, Dec: { rows: [[0, 1], [1, 0]] } }, left: 'Dec', right: 'Nov', operation: 'multiply' }), { defined: 'yes', dimensions: { rows: '2', cols: '2' }, entries: [['3', '4'], ['1', '2']], inverses: '' }]])),
  'l3m-cw-1|matrix': [(q) => ({ ...q, matrices: { ...q.matrices, B: { rows: [[1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5]] } }, matrix: 'B' }), (w) => ({ ...w, dimensions: { rows: '5', cols: '5' } })],
  'l3m-cw-1|matrices.A': [(q) => ({ ...q, matrices: { B: { rows: [[1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5]] }, ...q.matrices } }), (w) => w],
  'l3m-cw-1|askDimensions': [(q) => ({ ...q, askDimensions: false }), (w) => ({ targets: w.targets })],
  ...Object.fromEntries(['dol3-review-q03', 'dol3-review-q05'].map((k) => [`${k}|requiredComparisons`, [(q) => ({ ...q, requiredComparisons: 2 }), (w) => ({ ...w, intervals: w.intervals.slice(0, 2) })]])),
  'dol5-honors-q10|requireVerification': [(q) => ({ ...q, requireVerification: false }), (w) => ({ ...w, verification: {} })],
  'm3t2l4-cw-6|studentBuild.rewrite': [(q) => ({ ...q, studentBuild: { ...q.studentBuild, rewrite: true } }), (w) => w, 'loosened'], // no rewrite done
  'm3t2l1-cw-3|constructionPolicy.requiredAnchor': [(q) => ({ ...q, constructionPolicy: { ...q.constructionPolicy, requiredAnchor: 'yIntercept' } }), { points: [[0, 300], [200, 200]] }],
  'm3t2l4-cw-6|reasoning.classifyRegion': [(q) => ({ ...q, reasoning: { ...q.reasoning, classifyRegion: true } }), (w) => ({ ...w, regionClassification: 'unbounded' }), 'parts'],
  'm3t2l4-cw-6|reasoning.vertices': [(q) => ({ ...q, reasoning: { ...q.reasoning, vertices: true } }), (w) => w, 'parts'],
  'm3t2l1-cw-8|responseMode': [(q) => ({ ...q, responseMode: 'guided' }), (w) => ({ ...w, xQuantityId: '', yQuantityId: '' })],
  // An inverse question asks for f^-1 of a value it computes from its own f. The student here inverts the f in the PROMPT.
  'L3:q_classwork-2_2_5|function': [(q) => ({ ...q, function: { family: 'linear', m: 5, b: -10 } }), (w, x) => ({ x: '4', inverseAnswer: String(((x.f ? x.f.a * 4 + x.f.k : 11) + 10) / 5) })],
  'L3:q_classwork-2_2_5|function.m': [(q) => q, (w, x) => ({ x: '4', inverseAnswer: String((x.f.a * 4 + x.f.k - 3) / 2) })],
  'L3:q_classwork-2_2_5|function.b': [(q) => q, (w, x) => ({ x: '4', inverseAnswer: String((x.f.a * 4 + x.f.k - 3) / 2) })],
};
const SILENT = Object.fromEntries(readFileSync(new URL('./data/rename-sweep.out.txt', import.meta.url), 'utf8').split('\n').map((l) => /^(\S+) \((\S+)\) silent: (.*)$/.exec(l)).filter((m) => m && m[3] !== 'none').map((m) => [m[1], { id: m[2], names: m[3].replace(/ \[now [^\]]*\]/g, '').split(', ') }]));
const ROOT = new URL('../../teacher-import-jsons/', import.meta.url); const parse = (raw, courseId) => { const p = parseAssignmentBlueprintText(JSON.stringify({ schemaVersion: 5, assignment: { title: 't', courseId, instructionalPurpose: 'lesson', gradingPurpose: 'classwork' }, sections: [{ role: 'classwork', title: 'C', questions: [raw] }] })); validateAssignmentQuestions(p.questions); const a = p.questions[0]; return a.questionFamily ? resolveFamilyPreviewInstance(a, { index: 0 }).question : a; };
const done = new Set(); for (const d of readdirSync(ROOT)) for (const n of readdirSync(new URL(`${d}/`, ROOT))) if (n.endsWith('.json')) { const j = JSON.parse(readFileSync(new URL(`${d}/${n}`, ROOT), 'utf8')); const all = parseAssignmentBlueprintText(JSON.stringify(j)).questions; let at = -1;
  for (const s of j.sections) for (const raw of s.questions) { at += 1; const id = all[at].questionId; let q; try { q = parse(raw, j.assignment.courseId); } catch { continue; } const k = `${q.type}/${q.mode ?? '-'}`; const S = SILENT[k]; if (!S || done.has(k) || (S.id !== 'undefined' && S.id !== id) || (S.id === 'undefined' && raw.questionId)) continue; done.add(k);
    const w0 = RIGHT[id] ?? RIGHT[`${n.slice(0, 2)}:${id}`]; const work = typeof w0 === 'function' ? w0(q) : w0; const g = (x) => { try { const r = gradeToolWork({ toolId: x.type, question: x, work: work || {} }); return { ok: r.isCorrect, parts: (r.parts || []).map((p) => `${p.id}${p.isCorrect ? '' : '!'}`).join(' '), why: r.reason || '' }; } catch (e) { return { ok: null, parts: '', why: e.message }; } };
    const base = g(q); console.log(`\n## ${k} ${id || '#' + at} ${n.slice(0, 28)} right work ${work ? (base.ok ? 'graded RIGHT' : 'NOT RIGHT: ' + base.parts + ' ' + base.why) : 'none written'}`);
    const key = RIGHT[id] ? id : `${n.slice(0, 2)}:${id}`; const misname = (r, f, h) => { const { [f]: v, ...rest } = r; return h ? { ...rest, [f]: Object.fromEntries(Object.entries(v).map(([a, b]) => [a === h ? `${a}X` : a, b])) } : { ...rest, [`${f}X`]: v }; };
    const grade = (x, w) => { try { const r = gradeToolWork({ toolId: x.type, question: x, work: w }); return { ok: r.isCorrect, score: r.score, parts: (r.parts || []).map((p) => p.id).join(' ') }; } catch (e) { return { ok: null, parts: e.message }; } };
    for (const name of S.names) { const [f, h] = name.split('.'); const x = parse(misname(raw, f, h), j.assignment.courseId); const r = g(x); let verdict; let note = '';
      if (resolveGradingSurfaceId(q) === 'composedWorkflow') { const c = (y) => { const z = resolveComposedWorkflow(y).composed; return [JSON.stringify((z?.workflow || []).map(({ prompt, ...s }) => s)), JSON.stringify(z?.grading ?? null)]; }; const [c0, c1] = [c(q), c(x)]; verdict = c0[1] !== c1[1] ? 'GRADING: answer key changed (keys compared)' : c0[0] !== c1[0] ? 'GRADING: steps or choices changed (steps compared)' : 'SAME'; note = verdict === 'SAME' ? '' : verdict.includes('key') ? `${c0[1].slice(0, 260)} -> ${c1[1].slice(0, 260)}` : `${c0[0].slice(0, 260)} -> ${c1[0].slice(0, 260)}`; }
      else if (!work || !base.ok) { verdict = 'NO WORK'; note = JSON.stringify(q.grading) === JSON.stringify(x.grading) ? 'key unchanged' : `key ${JSON.stringify(q.grading)?.slice(0, 200)} -> ${JSON.stringify(x.grading)?.slice(0, 200)}`; }
      else if (r.ok !== true) verdict = 'GRADING: right answer marked wrong'; else if (r.parts !== base.parts) { verdict = 'GRADING: different parts asked'; note = r.parts; }
      else { const near = NEAR[`${key}|${name}`] || NEAR[key]; const alt = ALT[`${key}|${name}`]; verdict = 'SAME';
        if (near) { const w = near(work); const [p0, p1] = [grade(q, w), grade(x, w)]; if (p0.ok !== p1.ok || p0.score !== p1.score) { verdict = 'GRADING: rule changed'; note = `unfinished or near work: ${p0.ok} ${p0.score} -> ${p1.ok} ${p1.score}`; } }
        if (alt) { const raw2 = alt[0](raw); const [x0, x1] = [parse(raw2, j.assignment.courseId), parse(misname(raw2, f, h), j.assignment.courseId)]; const w = (y) => (typeof alt[1] === 'function' ? alt[1](work, y) : alt[1]); const [p0, p1] = [grade(x0, w(x0)), grade(x1, w(x1))]; note = `with another value: ${p0.ok} -> ${p1.ok}`; if (alt[2] === 'loosened' && !p0.ok && p1.ok) verdict = 'GRADING: rule changed (with another value)'; else if (alt[2] && p0.parts !== p1.parts) { verdict = 'GRADING: different parts asked (with another value)'; note += ` | ${p0.parts} -> ${p1.parts}`; } else if (p0.ok && !p1.ok) verdict = 'GRADING: right answer marked wrong (with another value)'; } }
      console.log(`${name} | ${verdict} | ${note}`); (globalThis.T ??= {})[verdict] = (globalThis.T[verdict] || 0) + 1; } } }
console.log(JSON.stringify(globalThis.T));
