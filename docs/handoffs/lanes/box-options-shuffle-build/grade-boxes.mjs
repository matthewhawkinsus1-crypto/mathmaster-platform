// Issues every box that has its own options, sends EACH option back as the browser does (its
// runtime id), and grades it with the server's grader. Prints right/wrong per place. Read only.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const require = createRequire(path.join(ROOT, 'functions/index.js'));
const mathPath = require('./lib/mathPath.js');
const gen = await import(pathToFileURL(path.join(ROOT, 'functions/shared/pathQuestionGeneration.mjs')).href);
const DRAWS = Number(process.argv.find((a) => a.startsWith('--draws='))?.split('=')[1] ?? 6);
let boxes = 0; let issued = 0; let sent = 0; const odd = []; const place = {}; const mixed = []; const tool = new Set();
for (const dir of ['functions/seeds/pathQuestionBank', 'functions/seeds/secureAssessments']) for (const file of readdirSync(path.join(ROOT, dir)).sort()) {
  const parsed = JSON.parse(readFileSync(path.join(ROOT, dir, file), 'utf8'));
  const list = Array.isArray(parsed) ? parsed : parsed.documents || parsed.items || parsed.questions || [];
  for (const doc of list.filter((d) => d?.id)) {
    const rows = gen.hasPathVariants(doc) ? gen.effectivePathVariants(doc) : [{ template: doc, variantIndex: null }];
    for (const row of rows) {
      const own = (row.template.responseFields || []).filter((f) => f?.choices?.length);
      if (!own.length) continue;
      const seen = new Map(own.map((f) => [f.id, new Set()]));
      for (let d = 0; d < DRAWS; d += 1) {
        const { question } = await mathPath.instantiateQuestion(row.template, `count|${d}`);
        const plan = await mathPath.buildIssuePlan(question);
        if (plan.toolPayload) { own.forEach((f) => tool.add(`${doc.id} v${row.variantIndex} ${f.id}`)); own.forEach((f) => seen.get(f.id).add('not shown: the question is a tool')); continue; }
        const shown = mathPath.buildSanitizedQuestion(question, { questionInstanceId: 'q' });
        for (const f of own) {
          const field = shown.responseFields.find((x) => x.id === f.id);
          const verdicts = [];
          for (const c of field.choices) {
            sent += 1;
            const result = await mathPath.gradePathToolResponse(plan.privateGrading, { responses: { [f.id]: c.id } });
            verdicts.push(result.fieldResults?.find((x) => x.id === f.id)?.isCorrect === true);
          }
          const right = verdicts.flatMap((v, i) => (v ? [i] : []));
          seen.get(f.id).add(right.join('+') || 'none'); issued += 1;
          if (right.length !== 1) odd.push(`${doc.id} v${row.variantIndex} ${f.id}: ${right.length} options accepted; key ${JSON.stringify(f.expected)} options ${field.choices.map((c) => c.label).join(' | ')}`);
        }
      }
      for (const [id, s] of seen) { boxes += 1; const k = [...s].sort().join('/'); place[k] = (place[k] || 0) + 1; if (s.size > 1) mixed.push(`${doc.id} v${row.variantIndex} ${id}: ${k}`); }
    }
  }
}
console.log(JSON.stringify({ boxes, issued, sent, placeOfAcceptedOption: place, notExactlyOneAccepted: odd.length, boxesWhosePlaceVaries: mixed.length }, null, 1));
console.log([...new Set(odd)].slice(0, 12).join('\n'));
