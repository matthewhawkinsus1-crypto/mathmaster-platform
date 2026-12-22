// Read only. Runs answers through the product's own graders (screen and server).
//   echo '{"lesson":"T2_L1_Solving_Systems_by_Graphing","q":"m3t2l1-wu-1","field":"xIntercept","try":["(3,0)","3"]}' | node scratch/review-content-quality/check.mjs
//   {"lesson","q","work":{...}}            a tool's work object, graded by the tool's grader
//   {"lesson","q","all":{"id":"v",...}}    every box at once
//   {"lesson","q","draws":8}               prints 8 family draws (prompt + keys)
// One JSON object per line. "seat": n picks another family draw (default 0).
import { readFileSync } from 'node:fs';
import { lessonFiles } from '../../scripts/lib/gradingParityAudit/realItems.mjs';
import { typedBoxesOf, screenVerdict, serverVerdict } from '../../scripts/lib/gradingParityAudit/audit.mjs';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { gradeServerResponse, gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { serverResponseGradingSupport } from '../../functions/shared/serverGrading/gradingSupport.mjs';
import { resolveFamilyPreviewInstance } from '../../functions/shared/questionFamilyInstance.mjs';
const cache = new Map();
const load = (lesson) => {
  if (!cache.has(lesson)) {
    const f = lessonFiles().find((p) => p.endsWith(`/${lesson}.json`));
    if (!f) throw new Error(`no lesson ${lesson}`);
    cache.set(lesson, parseAssignmentBlueprintText(readFileSync(f, 'utf8')).questions);
  }
  return cache.get(lesson);
};
export const question = (lesson, q, seat = 0) => {
  const a = load(lesson).find((x) => String(x.questionId) === q);
  if (!a) throw new Error(`no question ${q}`);
  return JSON.parse(JSON.stringify(a.questionFamily ? resolveFamilyPreviewInstance(a, { index: seat }).question : a));
};
export const tryField = (qn, id, value, others = null) => {
  const f = qn.answerFields?.find((x) => x.id === id);
  const keyed = Object.fromEntries((qn.answerFields || []).map((x) => [x.id, String(x.answer)]));
  const box = typedBoxesOf(qn).find((b) => b.id === id) || { id, field: f, others: keyed };
  const b = { ...box, others: { ...box.others, ...(others || {}) } };
  const s = screenVerdict(qn, b, value); const v = serverVerdict(qn, s, b);
  return { screen: s.verdict, why: s.why || undefined, server: v.verdict };
};
if (process.argv[1].endsWith('check.mjs')) {
  for (const line of readFileSync(0, 'utf8').split('\n').filter((l) => l.trim())) {
    const r = JSON.parse(line);
    try {
      if (r.draws) {
        for (let i = 0; i < r.draws; i += 1) { const x = question(r.lesson, r.q, i); console.log(JSON.stringify({ seat: i, prompt: x.prompt, keys: x.answerFields?.map((f) => `${f.label} => ${f.answer}`) || Object.fromEntries(Object.entries(x).filter(([k]) => !/hints|solutionReview|scaffold|alignments|guidedNotes|studentActions|section|family|misconc|attemptF/i.test(k))) })); }
        continue;
      }
      const x = question(r.lesson, r.q, r.seat || 0);
      if (r.work) { const t = r.toolId || serverResponseGradingSupport(x).surfaceId || x.type; console.log(r.q, t, JSON.stringify(gradeToolWork({ toolId: t, question: x, work: r.work })).slice(0, 1500)); continue; }
      if (r.all) { console.log(r.q, JSON.stringify(gradeServerResponse({ question: x, response: { kind: 'fields', type: x.type, value: '', fields: Object.entries(r.all).map(([id, value]) => ({ id, value, isComplete: true })) } })).slice(0, 1500)); continue; }
      const f = x.answerFields?.find((y) => y.id === r.field);
      console.log(`${r.q} [${r.field}] key=${JSON.stringify(f?.answer)}`);
      for (const v of r.try) console.log('   ', JSON.stringify(v), JSON.stringify(tryField(x, r.field, v)));
    } catch (e) { console.log(r.q, 'ERROR', e.message); }
  }
}
