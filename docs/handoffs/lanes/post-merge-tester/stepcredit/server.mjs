const here = process.cwd();
const { verifyStepAlgebraStep } = await import(`${here}/step/functions/shared/serverGrading/stepAlgebraStepVerification.mjs`);
const { emptyQuestionRecord, recordQuestionStep } = await import(`${here}/step/functions/shared/attemptPolicy.mjs`);
const fs = await import('node:fs');
const question = { questionId: 'pm-step', type: 'stepAlgebra', prompt: 'Solve for x.', equation: (process.env.EQ || '2x + 5 = 13'), solveFor: 'x' };
for (const f of (process.argv[2] ? process.argv.slice(2) : ['a.json', 'b.json', 'c.json'])) {
  let record = emptyQuestionRecord(); const out = [];
  for (const s of JSON.parse(fs.readFileSync(f))) {
    if (!s.payload) continue;
    if (!s.payload.stepWork) { out.push('no stepWork: ' + Object.keys(s.payload)); continue; }
    const v = verifyStepAlgebraStep({ question, record, stepWork: s.payload.stepWork });
    if (!v.verified) { out.push('refused ' + v.reason); continue; }
    record = recordQuestionStep({ record, ...v, maximumAttempts: 3 }).record;
    out.push(`screen ${s.credit} server ${record.partialCredit}`);
  }
  console.log(f, out.join(' | '), 'tries', record.attemptCount);
}
