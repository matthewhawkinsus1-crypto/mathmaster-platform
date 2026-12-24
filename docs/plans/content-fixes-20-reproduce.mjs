// node repro.mjs, run from the root of a plain main checkout. Uses only the product's own modules.
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const root = process.cwd(); const load = (p) => import(pathToFileURL(`${root}/${p}`)); const mathPath = createRequire(`${root}/x.js`)('./functions/lib/mathPath.js');
const { compiledCourseDocuments, issueAsServed } = await load('scripts/lib/pathBankAnswerSweep.mjs'); const g = await load('functions/shared/pathQuestionGeneration.mjs');
const mark = async (stored, id, typed) => (await mathPath.gradePathToolResponse(stored.privateGrading, { responses: { [id]: typed } })).fieldResults.find((r) => r.id === id)?.isCorrect;
for (const id of ['mm_gen_6_6_7C_reverse-factor', 'mm_gen_6_6_7D_factor-gcf']) { const d = compiledCourseDocuments('grade6').documents.find((x) => x.id === id); let wrong = 0, n = 0;
  for (let i = 0; i < 200; i += 1) { const { question } = g.generatePathInstanceWithRetries(d, `repro-${i}`, 4); const { stored } = await issueAsServed(question); const back = question.prompt.match(/\$([^$]*x[^$]*)\$/)[1].replace(/\s/g, ''); const key = question.responseFields[0].expected; n += 1; const verdict = await mark(stored, 'answer', back); if (verdict) wrong += 1;
    if (i < 2) console.log(`${id} v${d.familyVersion} | ${question.prompt} | key ${key} -> ${await mark(stored, 'answer', key)} | typed ${back} -> ${verdict} | typed 1 -> ${await mark(stored, 'answer', '1')}`); } console.log(`   question typed back marked right: ${wrong} of ${n} draws`); }
