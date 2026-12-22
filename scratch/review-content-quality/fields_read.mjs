// Read only. Which top-level fields of each tool question does its grader read? (independent of the AI-audit scripts)
// A question is graded through a recording Proxy; an authored field that is never touched is "unread".
import { readFileSync, readdirSync } from 'node:fs';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { resolveFamilyPreviewInstance } from '../../functions/shared/questionFamilyInstance.mjs';
import { gradeServerResponse, gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import '../../functions/shared/formSpecificFieldGrading.mjs';
export const record = (question) => { const read = new Set(); const missing = new Set();
  const proxy = new Proxy(question, { get: (t, k) => { if (typeof k === 'string') { if (k in t) read.add(k); else missing.add(k); } return t[k]; } });
  return { proxy, read, missing }; };
const META = new Set(['prompt','questionId','id','type','toolId','sectionId','hints','supportHints','misconceptions','attemptFeedback','solutionReview','guidedNotes','guidedSteps','referenceInfo','example','scaffold','questionWeight','questionWeightBasis','dok','difficultyBand','standard','standards','primaryStandard','secondaryStandards','alignments','activityRole','calculatorPolicy','directionSteps','translations','referenceSheet','purpose','title','assessedConstruct','taskType','studentActions','questionFamily','familyInstance','lessonSupports','supports','tags','teks','questionFamilyId','capabilities','role','maxAttempts','questionNumber','itemNumber','points','label','showEquation','representation','demandLevel']);
if (process.argv[1].endsWith('fields_read.mjs')) {
  const ROOT = new URL('../../teacher-import-jsons/', import.meta.url); const by = {}; let n = 0;
  for (const dir of readdirSync(ROOT)) for (const name of readdirSync(new URL(`${dir}/`, ROOT))) { if (!name.endsWith('.json')) continue;
    for (const authored of parseAssignmentBlueprintText(readFileSync(new URL(`${dir}/${name}`, ROOT), 'utf8')).questions) {
      const q = JSON.parse(JSON.stringify(authored.questionFamily ? resolveFamilyPreviewInstance(authored, { index: 0 }).question : authored)); n += 1;
      const { proxy, read, missing } = record(q); let r; try { r = gradeToolWork({ toolId: q.type, question: proxy, work: {} }); } catch (e) { r = { threw: e.message }; }
      const own = Object.keys(q).filter((k) => !META.has(k)); const key = `${q.type}${q.mode ? '/' + q.mode : ''}`; const b = (by[key] ??= { n: 0, unread: {}, r: {} }); b.n += 1;
      const s = r?.threw ? 'threw' : r?.reason || (r?.graded === false ? 'ungraded' : 'graded'); b.r[s] = (b.r[s] || 0) + 1;
      for (const k of own) if (!read.has(k)) (b.unread[k] ??= []).push(`${name.slice(0, -5)}:${q.questionId}`);
    } }
  console.log('questions', n); for (const [k, b] of Object.entries(by).sort()) console.log(k, b.n, JSON.stringify(b.r), '| unread:', Object.entries(b.unread).map(([f, v]) => `${f}(${v.length})`).join(' '));
}
