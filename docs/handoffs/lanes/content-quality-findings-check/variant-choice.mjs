// Not in the review: which variant of a Path family the server issues when no target is given (Live Challenge's four calls, the exam simulation).
import { bank, mathPath } from './lib-path.mjs';
const by = {}; const lowest = { yes: 0, no: 0 };
for (const doc of bank.values()) {
  const variants = doc.variants || []; if (variants.length < 2) continue; const seen = new Set();
  for (let k = 0; k < 40; k += 1) seen.add((await mathPath.instantiateQuestion(doc, `any|${doc.id}|${k}`)).parameters?.__variantIndex);
  const row = by[doc.__bank] ||= { families: 0, alwaysOneVariant: 0 }; row.families += 1;
  if (seen.size === 1) { row.alwaysOneVariant += 1; const level = (v) => Number(v.difficultyBand ?? doc.difficultyBand ?? 3); lowest[level(variants[[...seen][0]]) === Math.min(...variants.map(level)) ? 'yes' : 'no'] += 1; }
}
console.log('families with two or more variants, 40 draws each:', JSON.stringify(by)); console.log('the one variant issued has the lowest difficulty band:', JSON.stringify(lowest));
