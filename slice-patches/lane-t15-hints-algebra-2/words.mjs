/* NUMBER WORDS IN A HINT THAT MATCH AN ANSWER ("two" where a key is 2), FOR A PERSON TO READ.  node .../words.mjs [family id ...] */
import { readFileSync } from 'node:fs';
import { effectivePathVariants, generatePathInstanceWithRetries } from '../../functions/shared/pathQuestionGeneration.mjs';
import { PATH_HINTS } from './hints.mjs';
const WORDS = { zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', half: '0.5', ten: '10' };
const wanted = process.argv.slice(2);
const ids = wanted.length ? wanted : Object.keys(PATH_HINTS).map((id) => `mm_${id}`);
JSON.parse(readFileSync(new URL('../../seed/pathQuestionBank/algebra2_pathQuestionBank_seed.json', import.meta.url), 'utf8')).documents.filter(({ id }) => ids.includes(id)).forEach((family) => {
  const seen = new Set();
  effectivePathVariants(family).forEach(({ template }) => Array.from({ length: 30 }, (_, seed) => generatePathInstanceWithRetries(template, `own-hint-${seed}`, 4)?.question ?? template).forEach((question) => {
    const keys = (question.responseFields || []).map((field) => [field.label, String(field.expected).replace(/\s/g, '')]);
    (question.supportHints || []).forEach((hint) => hint.toLowerCase().match(/[a-z]+/g).filter((word) => WORDS[word]).forEach((word) => {
      keys.filter(([, key]) => key === WORDS[word]).forEach(([label]) => seen.add(`"${word}" and the box "${label}" | ${hint}`));
    }));
  }));
  if (seen.size) console.log(family.id, [...seen].join('\n    '));
});
