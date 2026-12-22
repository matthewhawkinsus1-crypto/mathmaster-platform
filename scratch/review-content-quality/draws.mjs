// Read only. Every family question, N draws (seats 0..N-1), distinct draws only; and every fixed question once.
import { lessonFiles } from '../../scripts/lib/gradingParityAudit/realItems.mjs';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { resolveFamilyPreviewInstance } from '../../functions/shared/questionFamilyInstance.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const N = Number(process.argv[3] || 24); const out = []; let err = 0;
for (const f of lessonFiles()) {
  const lesson = f.split('/').pop().replace('.json', '');
  for (const a of parseAssignmentBlueprintText(readFileSync(f, 'utf8')).questions) {
    const seen = new Set();
    for (let s = 0; s < (a.questionFamily ? N : 1); s += 1) {
      const r = a.questionFamily ? resolveFamilyPreviewInstance(a, { index: s }) : { question: a };
      if (!r?.question) { err += 1; console.log('ERR', lesson, a.questionId, s, r?.error); continue; }
      const { alignments, sectionTitle, questionWeightBasis, studentActions, familyInstance, ...q } = r.question;
      const k = JSON.stringify([q.prompt, q.answerFields, q.solutionReview, q.hints]);
      if (seen.has(k)) continue; seen.add(k);
      out.push(JSON.stringify({ lesson, id: a.questionId, seat: s, fam: Boolean(a.questionFamily), q }));
    }
  }
}
writeFileSync(process.argv[2], out.join('\n'));
console.log(out.length, 'questions', err, 'errors');
