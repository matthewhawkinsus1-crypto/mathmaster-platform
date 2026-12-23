// THE SURVEY OF ANSWER FORMS, step 1 of 3: which boxes, and what is typed.
//
//   node <main checkout>/scripts/lib/answerCheckerSurvey/inventory.mjs <out folder>
//
// Copied beside scripts/lib/answerCheckerSurvey/sources.mjs in a clean checkout
// of main (README.md). Read only: question content from the repository, no
// network. Writes boxes.jsonl (every typed box, its kinds, the forms to type)
// and typing.json (each different text for each different box, once).
import fs from 'node:fs';
import path from 'node:path';
import { pathItems, secureItems } from './sources.mjs';
import { realItems } from '../gradingParityAudit/realItems.mjs';
import { typedBoxesOf } from '../gradingParityAudit/audit.mjs';
import { fieldKind } from '../gradingParityAudit/studentAnswers.mjs';
import { numberOf } from '../gradingParityAudit/mathOracle.mjs';
import { deliveredQuestionForGrading } from '../../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { fieldUnits } from '../../../functions/shared/fieldUnitReading.mjs';
import { normalizeInteractionInputProfile, toolProfileForInputProfile } from '../../../src/platform/interaction/interactionContract.js';
import { lessonBoxOf } from './boxOf.mjs';
import { formsFor } from './forms.mjs';

const out = path.resolve(process.argv[2]);
fs.mkdirSync(out, { recursive: true });
const text = (value) => String(value ?? '').trim();

const boxes = [];
const counted = { questions: new Set(), withTypedBox: new Set() };
const skipped = {};
const add = (row) => {
  counted.withTypedBox.add(row.question);
  const facts = { key: row.key, accepted: row.accepted, kind: row.kind, label: row.label, prompt: row.prompt, units: row.units, single: row.single, first: !row.draw };
  const { kinds, forms } = formsFor(facts, numberOf);
  boxes.push({ ...row, kinds, forms });
};

for (const generator of [pathItems({ draws: 3 }), secureItems({ draws: 3 })]) {
  for (const item of generator) {
    if (!item.question) { skipped.notDrawn = (skipped.notDrawn || 0) + 1; continue; }
    const question = `${item.surface}|${item.course}|${item.family}`;
    counted.questions.add(question);
    const fields = Array.isArray(item.question.responseFields) ? item.question.responseFields : [];
    const typed = fields.filter((field) => normalizeInteractionInputProfile(field.inputProfile) !== 'choice');
    for (const field of typed) {
      const key = text(field.expected ?? field.answer);
      if (!key || /\{\{/.test(key)) continue;
      const profile = normalizeInteractionInputProfile(field.inputProfile) || 'text';
      const box = profile === 'text' ? { plain: true } : { toolProfile: toolProfileForInputProfile(profile), answerFormat: field.answerFormat || field.inputContract?.format || field.notation || field.inputMode || (profile === 'orderedPair' ? 'orderedPair' : profile) };
      add({ surface: item.surface, course: item.course, question, variant: item.variant, draw: item.draw, fieldId: String(field.id), key, accepted: [...(field.accepted || []), ...(field.acceptedAnswers || [])].map(text), kind: profile === 'text' ? 'text' : fieldKind({ ...field, answer: key }), label: text(field.label), prompt: text(item.question.prompt), unit: text(field.unit), units: fieldUnits(field), single: typed.length === 1, box });
    }
  }
}

const { items, failures } = realItems({ seats: 2 });
for (const item of items) {
  const question = `lesson|${item.lesson}|${item.section}/${item.questionId}`;
  counted.questions.add(question);
  if (!item.supported) continue;
  const delivered = deliveredQuestionForGrading(item.question);
  const typed = typedBoxesOf(delivered);
  for (const box of typed) {
    add({ surface: 'lesson', course: item.lesson.split('/')[1] || 'lesson', question, itemId: item.id, fieldId: String(box.id), key: text(box.key), accepted: box.accepted, kind: delivered.type === 'table' ? 'number' : (lessonBoxOf(box.field).plain ? 'text' : fieldKind(box.field)), label: text(box.field.label || box.field.prompt), prompt: text(delivered.prompt || delivered.question), unit: text(box.field.unit), units: fieldUnits(box.field), single: typed.length === 1, box: delivered.type === 'table' ? { plain: true, table: true } : lessonBoxOf(box.field) });
  }
}

const typing = new Map();
for (const row of boxes) {
  if (row.box.plain) continue;
  for (const form of row.forms) typing.set(JSON.stringify([row.box.toolProfile, row.box.answerFormat, form.typed]), 1);
}
fs.writeFileSync(path.join(out, 'boxes.jsonl'), `${boxes.map((row) => JSON.stringify(row)).join('\n')}\n`);
fs.writeFileSync(path.join(out, 'typing.json'), JSON.stringify([...typing.keys()].map((key) => JSON.parse(key))));
const kinds = {};
for (const row of boxes) for (const kind of row.kinds) (kinds[kind] ||= new Set()).add(row.question);
console.log(JSON.stringify({ questions: counted.questions.size, withTypedBox: counted.withTypedBox.size, boxes: boxes.length, answers: boxes.reduce((sum, row) => sum + row.forms.length, 0), toType: typing.size, skipped, lessonFailures: failures.length, questionsByKind: Object.fromEntries(Object.entries(kinds).map(([kind, set]) => [kind, set.size])) }, null, 1));
