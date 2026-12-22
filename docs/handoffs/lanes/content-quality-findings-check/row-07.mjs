// Row 7: "a point of your own that is a solution", through the workspace's own grader (the screen's gradeToolCheck and the server).
import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ROOT, authored, drawn, gradeServerResponse, lesson, lessonNames } from './lib.mjs';
const load = (file) => import(pathToFileURL(path.join(ROOT, file)).href);
const { gradeToolCheck } = await load('src/tools/shared/sharedToolGrading.js');
const grader = (await load('functions/shared/serverGrading/tools/systemsWorkspace.mjs')).default;
const { deliveredQuestionForGrading } = await load('functions/shared/serverGrading/deliveredQuestion.mjs');
const math = await load('functions/shared/toolMath/systemsWorkspace/inequalityBuilderAdapter.mjs');
const grid = []; for (let x = -10; x <= 60; x += 1) for (let y = -10; y <= 60; y += 1) grid.push([x, y]);
const yes = (value) => (value ? 'yes' : 'no');
const found = [];
for (const name of lessonNames()) for (const q of lesson(name)) if (q.allowStudentTestPoint === true || q.toolConfig?.allowStudentTestPoint === true) found.push([name, q.questionId]);
console.log(`questions with a point of the student's own: ${found.length}`);
let bad = 0;
for (const [name, id] of found) {
  const q = drawn(authored(name, id)); const task = math.studentBuildInequalityTask(q); const cons = task.expectedConstraints; const inB = ([x, y]) => x >= task.bounds.xMin && x <= task.bounds.xMax && y >= task.bounds.yMin && y <= task.bounds.yMax;
  const inside = grid.find((p) => inB(p) && math.pointMembership(cons, p).every(Boolean) && math.pointOnBoundaryIndex(cons, p) < 0);
  const outside = grid.find((p) => inB(p) && !math.pointMembership(cons, p).every(Boolean) && math.pointOnBoundaryIndex(cons, p) < 0);
  const line = ({ A, B, C }) => (B === 0 ? [[-C / A, 0], [-C / A, 5]] : [[0, -C / B], [5, (-C - 5 * A) / B]]);
  const build = cons.map((c) => {
    const [[x1, y1], [x2, y2]] = line(c); const shadePoint = grid.find((p) => math.pointMembership([c], p)[0] && math.pointOnBoundaryIndex([c], p) < 0);
    return { method: 'points', x1: String(x1), y1: String(y1), x2: String(x2), y2: String(y2), point1Plotted: true, point2Plotted: true, boundaryAttempts: 1, style: c.relation.includes('=') ? 'solid' : 'dashed', styleAttempts: 1, shadePoint, shadeAttempts: 1, visible: true };
  });
  const answersFor = (p) => { const m = math.pointMembership(cons, p); return { overall: yes(m.every(Boolean)), onBoundary: '', boundaryIncluded: '', perInequality: m.map(yes) }; };
  const base = {
    ...(task.modeling ? { modelingEntries: cons.map((c) => ({ coeffA: String(c.A), coeffB: String(c.B), relation: c.relation, constant: String(-c.C) })), modelingSent: true } : {}),
    ...(task.buildConfig.rewrite ? { rewrite: cons.map((c) => { const r = c.B < 0 ? { '<': '>', '>': '<', '<=': '>=', '>=': '<=' }[c.relation] : c.relation; return { relation: '', graphingForm: { A: c.A / c.B, B: 1, C: c.C / c.B, relation: r } }; }) } : {}),
    build, regionClassification: task.askClassification ? math.classifyFeasibleRegion(cons) : '', vertices: task.askVertices ? math.feasibleRegionVertices(cons).map((v) => ({ x: v.x, y: v.y, includedAnswer: yes(v.included) })) : [],
    ...(task.teacherTestPoint ? { teacherPointResponse: answersFor([task.teacherTestPoint.x, task.teacherTestPoint.y]) } : {}),
  };
  const grade = (work) => {
    const screen = gradeToolCheck(grader, q, work);
    const server = gradeServerResponse({ question: deliveredQuestionForGrading(q), response: screen.toolResponse });
    return `${screen.graded ? (screen.isCorrect ? 'CORRECT' : 'not correct') : screen.reason} score ${screen.score} (${screen.parts.length} parts) | server grader ${server.graded === false ? `ungraded:${server.reason}` : `${server.isCorrect ? 'CORRECT' : 'not correct'} score ${server.score}`}`;
  };
  const cases = [['a real solution', { studentTestPoint: inside, studentPointResponse: answersFor(inside) }, 'CORRECT'], ['a NON-solution, "no" said truthfully', { studentTestPoint: outside, studentPointResponse: answersFor(outside) }, 'CORRECT'], ['no point at all', {}, 'CORRECT'],
    ['a non-solution, called a solution', { studentTestPoint: outside, studentPointResponse: { ...answersFor(outside), overall: 'yes' } }, 'not'], ['a point placed, nothing answered', { studentTestPoint: inside, studentPointResponse: { overall: '', perInequality: cons.map(() => '') } }, 'not']];
  console.log(`\n${name} ${id}: ${q.prompt.slice(-150)}`);
  for (const [label, extra, want] of cases) { const verdict = grade({ ...base, ...extra }); if (!verdict.startsWith(want)) bad += 1; console.log(`   ${label} ${extra.studentTestPoint ? JSON.stringify(extra.studentTestPoint) : ''} -> ${verdict}`); }
}
console.log(`\ncases that did not come out as the finding says: ${bad}`);
