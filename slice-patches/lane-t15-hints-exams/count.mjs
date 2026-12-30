// How many families of each exam allow three tries in My Math Path, and how many versions they hold. Reads files only.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { effectivePathVariants } from '../../functions/shared/pathQuestionGeneration.mjs';
const { isChoiceOnlyPathQuestion } = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
for (const name of ['digitalSAT', 'act', 'tsia2', 'asvab']) {
  const families = JSON.parse(readFileSync(new URL(`../../seed/pathQuestionBank/${name}_pathQuestionBank_seed.json`, import.meta.url), 'utf8')).documents;
  const three = families.filter((family) => !isChoiceOnlyPathQuestion(family));
  console.log(`${name}: ${families.length} families, ${three.length} allow three tries (${three.reduce((sum, family) => sum + effectivePathVariants(family).length, 0)} versions)`);
  if (process.argv[2] === '--ids') three.forEach((family) => console.log(`  ${family.id}`));
}
