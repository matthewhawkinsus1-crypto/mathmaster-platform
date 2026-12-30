// Three draws of each three-try SAT family, short: the question, its boxes with their keys, the template's hint and the hint as drawn.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { effectivePathVariants, generatePathInstanceWithRetries, hasPathGenerator } from '../../functions/shared/pathQuestionGeneration.mjs';
const { isChoiceOnlyPathQuestion } = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const [from = 0, to = 999] = process.argv.slice(2).map(Number);
const list = (value) => (Array.isArray(value) ? value : []);
JSON.parse(readFileSync(new URL('../../seed/pathQuestionBank/digitalSAT_pathQuestionBank_seed.json', import.meta.url), 'utf8')).documents
  .filter((family) => !isChoiceOnlyPathQuestion(family)).slice(from, to).forEach((family, index) => {
    const [{ template }] = effectivePathVariants(family);
    console.log(`\n${from + index} ${family.id.replace('mm_sat_', '').replace('_v21', '')} [${template.questionType}]`);
    const draws = hasPathGenerator(template) ? [0, 1, 2].map((seed) => generatePathInstanceWithRetries(template, `own-hint-${seed}`, 4)?.question).filter(Boolean) : [template];
    draws.forEach((question, draw) => {
      const { stimulus, functionSpec, pointTasks, analysisRequests, graph } = question;
      const more = Object.entries({ stimulus, functionSpec, pointTasks, analysisRequests, graph }).filter(([, value]) => value && JSON.stringify(value).length > 2);
      console.log(` ${draw ? '' : 'Q '}${question.prompt.replace(/\n/g, ' ')} => ${list(question.responseFields).map((field) => `[${draw ? '' : field.label}] ${field.expected}${list(field.choices).length ? ` of ${field.choices.map((choice) => `${choice.id}:${choice.label}`).join(' / ')}` : ''}`).join(' ; ')}${more.length ? ` MORE ${JSON.stringify(Object.fromEntries(more)).slice(0, draw ? 150 : 600)}` : ''}`);
    });
    console.log(` HINT ${list(template.supportHints).join(' || ')}`);
    if (list(draws[0].supportHints).join() !== list(template.supportHints).join()) console.log(`  drawn ${draws.map((question) => question.supportHints.join(' || ')).join('  |  ')}`);
  });
