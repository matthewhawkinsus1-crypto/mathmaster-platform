/*
 * THE READING SHEET FOR THE ALGEBRA II PATH HINTS. Reads files only.
 *
 *   node slice-patches/lane-t15-hints-algebra-2/sheet.mjs questions [draws] [family id ...]
 *   node slice-patches/lane-t15-hints-algebra-2/sheet.mjs hints     [draws] [family id ...]
 *   node slice-patches/lane-t15-hints-algebra-2/sheet.mjs keys      [draws] [family id ...]
 *
 * Three lists, so a question can be worked before its hint or key is seen. Each line
 * carries the same number in all three. The whole stimulus is printed, a graph's data included.
 */
import { readFileSync } from 'node:fs';
import { effectivePathVariants, generatePathInstanceWithRetries, hasPathGenerator } from '../../functions/shared/pathQuestionGeneration.mjs';

const [part = 'questions', draws = '3', ...wanted] = process.argv.slice(2);
const list = (value) => (Array.isArray(value) ? value : []);
const documents = JSON.parse(readFileSync(new URL('../../seed/pathQuestionBank/algebra2_pathQuestionBank_seed.json', import.meta.url), 'utf8')).documents;
const chosen = wanted.length ? documents.filter((family) => wanted.includes(family.id)) : documents;
chosen.forEach((family) => {
  console.log(`\n## ${family.id}`);
  effectivePathVariants(family).forEach(({ template }, version) => {
    const made = hasPathGenerator(template)
      ? Array.from({ length: Number(draws) }, (_, seed) => generatePathInstanceWithRetries(template, `own-hint-${seed}`, 4)?.question).filter(Boolean)
      : [template];
    made.forEach((question, draw) => {
      const mark = `${version + 1}.${draw + 1}`;
      const fields = list(question.responseFields);
      if (part === 'hints') console.log(`${mark} ${list(question.supportHints).join(' || ') || '(none)'}`);
      else if (part === 'keys') console.log(`${mark} ${fields.map((field) => `${field.label}: ${JSON.stringify(field.expected)}`).join('; ')} | ${question.solutionReview?.answerSummary || ''}`);
      else {
        console.log(`${mark} ${question.prompt}`);
        const { stimulus } = question;
        if (stimulus) console.log(`    shown: ${JSON.stringify(stimulus)}`);
        if (list(question.choices).length) console.log(`    choices: ${list(question.choices).map((choice) => choice.label).join(' / ')}`);
        fields.forEach((field) => console.log(`    box: ${field.label}${field.responseHint ? ` (${field.responseHint})` : ''}${list(field.choices).length ? `: ${list(field.choices).map((choice) => choice.label).join(' / ')}` : ''}`));
      }
    });
  });
});
