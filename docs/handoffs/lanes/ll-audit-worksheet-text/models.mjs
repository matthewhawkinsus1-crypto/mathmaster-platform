// node models.mjs <checkout> <outfile>: the three sheets of every built-in lesson, as the teacher's export builds them,
// plus each question as stored after generation. One made-up viewer. Reads files only; opens no browser.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, basename, resolve } from 'node:path';
import { registerHooks } from 'node:module';
const ROOT = resolve(process.argv[2]);
// The questions as resolved for this viewer, before any print code reads them, are caught in memory: no file is written into the checkout.
registerHooks({ load(url, context, next) {
  const r = next(url, context);
  if (!url.endsWith('/teacherAssignmentWorksheetExport.js')) return r;
  const from = String(r.source);
  // The worksheet lane's stack returns the questions from a function of its own.
  if (/^  return \{ runtimeAssignment, printableEntries \};/m.test(from)) return { ...r, source: from.replace(/^  return \{ runtimeAssignment, printableEntries \};/m, '  globalThis.caught = printableEntries;\n  return { runtimeAssignment, printableEntries };') };
  const to = from.replace(/^  return buildAssignmentWorksheetModel\(\{/m, '  globalThis.caught = printableEntries;\n  return buildAssignmentWorksheetModel({');
  if (from === to) throw new Error('models.mjs: the place where the questions are caught has moved');
  return { ...r, source: to };
} });
const { parseAssignmentBlueprintText } = await import(join(ROOT, 'src/assignmentBlueprint.js'));
const { buildTeacherAssignmentWorksheetModel: build } = await import(join(ROOT, 'src/platform/resources/teacherAssignmentWorksheetExport.js'));
// In the product the key's answers come from a worker; here from the same function, called directly.
let keyLines = null; try { keyLines = (await import(join(ROOT, 'src/platform/resources/assignmentAnswerKeyLines.js'))).answerKeyLines; } catch { /* main has none */ }
const answersOf = keyLines ? async (questions) => questions.map(keyLines) : undefined;
const student = { id: 'made-up-viewer', displayName: 'Sample Student', firstName: 'Sample', lastName: 'Student', classPeriod: 'Period 1' };
const files = readdirSync(join(ROOT, 'teacher-import-jsons'), { recursive: true }).filter((f) => f.endsWith('.json')).sort();
const out = [];
for (const f of files) {
  const name = basename(f, '.json');
  const assignment = { id: `audit-${name}`, ...parseAssignmentBlueprintText(readFileSync(join(ROOT, 'teacher-import-jsons', f), 'utf8')).assignmentV5 };
  for (const mode of ['student', 'teacher', 'answerKey']) {
    let model = null; let error = null; globalThis.caught = [];
    try { model = await build({ assignment, student, outputMode: mode }, answersOf); } catch (e) { error = e.message; }
    out.push({ name, mode, file: f, model, error, raw: JSON.parse(JSON.stringify(globalThis.caught)) });
  }
}
writeFileSync(process.argv[3], JSON.stringify(out));
const q = (m) => out.filter((o) => o.mode === m && o.model).flatMap((o) => o.model.sections.flatMap((s) => s.questions)).length;
console.log(files.length, 'lessons;', out.length, 'sheets;', out.filter((o) => o.error).length, 'errors; questions', q('student'), q('teacher'), q('answerKey'));
