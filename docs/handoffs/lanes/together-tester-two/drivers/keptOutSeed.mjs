// Writes a demo school that holds one stored lesson for each way past Pre-Flight that keptOutOfTests.mjs found. Each is saved only if Pre-Flight says valid.
//   STATE=<school with the new-tools lesson> TREE=<checkout> OUT=<new state> node keptOutSeed.mjs
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
globalThis.__PLANE_SPACE__ = true; globalThis.__NEW_COURSES__ = true;
const TREE = path.resolve(process.env.TREE); const load = (f) => import(pathToFileURL(path.join(TREE, f)).href); const read = (f) => JSON.parse(fs.readFileSync(path.join(TREE, f), 'utf8'));
const { parseAssignmentBlueprintText } = await load('src/assignmentBlueprint.js'); const { buildAssignmentV5PreflightModel } = await load('src/platform/preflight/assignmentV5PreflightModel.js');
const authored = { planes: read('docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json').sections.flatMap((s) => s.questions).find((q) => q.planeSpace), shapes: read('docs/plans/new-courses/teacher-import/Shapes_on_the_Plane.json').sections[0].questions[0] };
const plain = { questionId: 'host', studentActions: ['solveAlgebraically'], equation: '2x + 3 = 11', prompt: 'Solve for x.', standard: 'A.5A', dok: 2 };
const lesson = (q, role) => parseAssignmentBlueprintText(JSON.stringify({ schemaVersion: 5, assignment: { title: 'x', courseId: 'algebra2', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' }, sections: [{ id: 'a', role, title: 'Part one', questions: [structuredClone(q)] }] })).assignmentV5;
const item = (tool) => Object.fromEntries(Object.entries(lesson(authored[tool], 'classwork').sections[0].questions[0]).filter(([k]) => !['id', 'questionId', 'activityRole', 'role', 'sectionId', 'alignments', 'dok'].includes(k)));
const cases = {};
for (const tool of ['planes', 'shapes']) {
  const put = (name, make) => { cases[`${tool}-${name}`] = make(); };
  for (const r of ['dol', 'quiz', 'test']) put(`${r}-section-says-classwork`, () => { const a = lesson(authored[tool], 'classwork'); a.sections[0].role = r; a.sections[0].title = r; return a; });
  put('isdol', () => { const a = lesson(authored[tool], 'classwork'); a.sections[0].questions[0].isDOL = true; return a; });
  put('titled-exit-ticket', () => { const a = lesson(authored[tool], 'classwork'); a.sections[0].title = 'Exit Ticket'; return a; });
  put('purpose-test', () => { const a = lesson(authored[tool], 'classwork'); a.assignment.gradingPurpose = 'test'; a.assignment.instructionalPurpose = 'assessment'; return a; });
  put('version-in-quiz', () => { const a = lesson(plain, 'quiz'); a.sections[0].questions[0].variants = [item(tool)]; return a; });
  put('stage-in-quiz', () => { const a = lesson(plain, 'quiz'); a.sections[0].questions[0].workflow = { stages: [{ id: 's1', ...item(tool) }] }; return a; });
  put('block-in-quiz', () => { const a = lesson(plain, 'quiz'); Object.assign(a.sections[0].questions[0], tool === 'planes' ? { planeSpace: authored.planes.planeSpace } : { planeFigures: item('shapes') }); return a; });
}
cases['control-quiz'] = lesson(plain, 'quiz');
const state = JSON.parse(fs.readFileSync(process.env.STATE, 'utf8')); const slot = state.origins[0].localStorage.find(({ name }) => name.startsWith('mm-teacher-workflow')); const rows = JSON.parse(slot.value); const [, base] = rows.find(([at, row]) => at.startsWith('assignments/') && row.title === 'New Tools Tour');
const saved = [];
for (const [name, a] of Object.entries(cases)) { const model = buildAssignmentV5PreflightModel(a); if (!model.isValid) { console.log('refused, not stored:', name, '|', model.errors[0].slice(0, 90)); continue; } const v5 = model.assignmentV5 || a; rows.push([`assignments/kept-${name}`, { ...structuredClone(base), title: `Kept ${name}`, instructionalPurpose: a.assignment.instructionalPurpose, gradingPurpose: a.assignment.gradingPurpose, sections: v5.sections }]); saved.push(name); }
slot.value = JSON.stringify(rows); fs.writeFileSync(process.env.OUT, JSON.stringify(state)); fs.writeFileSync(`${process.env.OUT}.names.json`, JSON.stringify(saved)); console.log(saved.length, 'stored:', saved.join(', '));
