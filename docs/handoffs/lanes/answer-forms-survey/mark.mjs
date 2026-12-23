// The survey of answer forms, step 3 of 3: the marks.
//
//   node <main checkout>/scripts/lib/answerCheckerSurvey/mark.mjs <out folder>
//
// Every form of every box, as the real box sent it, marked by the real graders:
//   lessons       the screen's grader (with the notes that hold an entry back)
//                 and the server's, gradeServerResponse
//   Path, tests   the server's, mathPath.buildIssuePlan -> gradePathToolResponse;
//                 the screen gives no mark there, it only holds an entry back
//                 (pathEntryProblem)
// Writes marks.jsonl and summary.json. Read only, no network.
import fs from 'node:fs';
import path from 'node:path';
import mathPath from '../../../functions/lib/mathPath.js';
import { pathItems, secureItems } from './sources.mjs';
import { realItems } from '../gradingParityAudit/realItems.mjs';
import { typedBoxesOf, screenVerdict, serverVerdict } from '../gradingParityAudit/audit.mjs';
import { deliveredQuestionForGrading } from '../../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { pathEntryProblem } from '../../../src/platform/path/pathResponseEntry.js';

const out = path.resolve(process.argv[2]);
const boxes = fs.readFileSync(path.join(out, 'boxes.jsonl'), 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line));
const sentBy = new Map(fs.readFileSync(path.join(out, 'typed.jsonl'), 'utf8').split('\n').filter(Boolean).map((line) => { const [a, b, c, sent] = JSON.parse(line); return [JSON.stringify([a, b, c]), sent]; }));
const idOf = (row) => [row.question, row.variant ?? '', row.draw ?? '', row.itemId ?? ''].join('|');
const byItem = new Map();
for (const row of boxes) { const id = idOf(row); if (!byItem.has(id)) byItem.set(id, []); byItem.get(id).push(row); }

const marks = [];
let missing = 0;
const sentFor = (row, typed) => {
  if (row.box.plain) return typed;
  const sent = sentBy.get(JSON.stringify([row.box.toolProfile, row.box.answerFormat, typed]));
  if (sent === undefined) missing += 1;
  return sent;
};
const record = (row, form, sent, mark) => marks.push({ surface: row.surface, course: row.course, question: row.question, field: row.fieldId, box: row.box.plain ? 'plain' : row.box.toolProfile, key: row.key, ...form, sent, ...mark });

for (const generator of [pathItems({ draws: 3 }), secureItems({ draws: 3 })]) {
  for (const item of generator) {
    const rows = byItem.get([`${item.surface}|${item.course}|${item.family}`, item.variant ?? '', item.draw ?? '', ''].join('|'));
    if (!rows) continue;
    const plan = await mathPath.buildIssuePlan(item.question);
    if (!plan?.issuable) { rows.forEach((row) => record(row, { kind: 'not issuable' }, null, { server: 'none' })); continue; }
    const shown = mathPath.buildSanitizedQuestion(item.question, { questionInstanceId: 'q' });
    for (const row of rows) {
      const at = item.question.responseFields.findIndex((field) => String(field.id) === row.fieldId);
      const graded = plan.privateGrading.fields?.[at];
      const field = shown.responseFields?.[at] || {};
      if (!graded) { record(row, { kind: 'no graded field' }, null, { server: 'none' }); continue; }
      for (const form of row.forms) {
        const sent = sentFor(row, form.typed);
        if (sent === undefined) continue;
        const result = await mathPath.gradePathToolResponse(plan.privateGrading, { responses: { [graded.id]: sent } });
        const right = result.fieldResults?.find((entry) => entry.id === graded.id)?.isCorrect === true;
        const held = pathEntryProblem(field, sent);
        record(row, form, sent, { server: right ? 'right' : 'wrong', screen: held ? 'held' : 'sent', note: held || undefined });
      }
    }
  }
}
for (const item of realItems({ seats: 2 }).items) {
  const rows = byItem.get([`lesson|${item.lesson}|${item.section}/${item.questionId}`, '', '', item.id].join('|'));
  if (!rows) continue;
  const question = deliveredQuestionForGrading(item.question);
  const typed = typedBoxesOf(question);
  for (const row of rows) {
    const box = typed.find((entry) => String(entry.id) === row.fieldId);
    for (const form of row.forms) {
      const sent = sentFor(row, form.typed);
      if (sent === undefined) continue;
      const screen = screenVerdict(question, box, sent);
      const server = serverVerdict(question, screen, box);
      record(row, form, sent, { server: server.verdict, screen: screen.verdict === 'refused' ? 'held' : screen.verdict, note: screen.why || undefined });
    }
  }
}
fs.writeFileSync(path.join(out, 'marks.jsonl'), `${marks.map((row) => JSON.stringify(row)).join('\n')}\n`);

const table = {};
for (const row of marks) {
  const id = `${row.kind} | ${row.form} | ${row.says}`;
  const cell = (table[id] ||= { questions: new Set(), boxes: 0, right: 0, wrong: 0, held: 0, differ: 0, rightQ: new Set(), wrongQ: new Set(), heldQ: new Set() });
  cell.questions.add(row.question); cell.boxes += 1;
  const verdict = row.screen === 'held' ? 'held' : row.server === 'right' ? 'right' : 'wrong';
  cell[verdict] += 1; cell[`${verdict}Q`].add(row.question);
  if (row.surface === 'lesson' && (row.screen === 'held' ? row.server === 'right' : row.screen !== row.server)) cell.differ += 1;
}
const summary = Object.fromEntries(Object.entries(table).map(([id, cell]) => [id, Object.fromEntries(Object.entries(cell).map(([name, value]) => [name, value instanceof Set ? value.size : value]))]));
fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(summary, null, 1));
console.log(JSON.stringify({ marks: marks.length, missing }));
