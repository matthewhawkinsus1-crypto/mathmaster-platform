// One version of the Honors unit test's "Is x + 3 a factor of P(x)?" item, answered completely
// right, as the browser sends it and as the server grades it. Then all versions. Read only.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(path.join(process.cwd(), 'functions/index.js'));
const mathPath = require('./lib/mathPath.js');
const secureItems = require('./lib/secureItems.js');
const gen = await import(pathToFileURL(path.resolve('functions/shared/pathQuestionGeneration.mjs')).href);
const docs = JSON.parse(readFileSync('functions/seeds/secureAssessments/algebra2_honors_polynomials_radicals_test.json', 'utf8')).documents;
let versions = 0; let allRight = 0; const families = new Set(); const scores = new Set();
for (const doc of docs) for (const { template } of gen.effectivePathVariants(doc)) {
  const box = template.responseFields?.find((f) => f.choices?.length);
  if (!box) continue;
  versions += 1; families.add(doc.id);
  const { question } = await mathPath.instantiateQuestion(template, 'one');
  const { privateGrading } = await mathPath.buildIssuePlan(question);
  const shown = mathPath.buildSanitizedQuestion(question, {}).responseFields;
  const responses = Object.fromEntries(privateGrading.fields.map((f) => [f.id, String(f.expected)]));
  responses[box.id] = shown.find((f) => f.id === box.id).choices.find((c) => c.label === box.expected).id;
  const verdict = await secureItems.gradeItem(privateGrading, { responses });
  if (versions === 1) console.log(question.prompt, '\nkey stored:', box.expected, '\nsent:', JSON.stringify(responses), '\nverdict:', JSON.stringify(verdict));
  allRight += verdict.isCorrect ? 1 : 0; scores.add(verdict.score.toFixed(3));
}
console.log(JSON.stringify({ families: [...families], versions, answeredFullyRight: versions, markedRight: allRight, scoresGiven: [...scores] }));
