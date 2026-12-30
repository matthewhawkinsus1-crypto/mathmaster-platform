/*
 * THE HINTS OF THE MY MATH PATH BANKS, COUNTED AND CHECKED. Reads files only.
 *
 *   node slice-patches/lane-t15-hints/check-hints.mjs                 the count, by course
 *   node slice-patches/lane-t15-hints/check-hints.mjs algebra1        the families to look at, with the reason
 *   node slice-patches/lane-t15-hints/check-hints.mjs algebra1 --sheet [family id ...]
 *                                       the auditor's sheet: three drawn versions, the hint, and the key last
 *
 * A "holds its answer" flag is a question for a person: "undo the 6" is flagged when 6 is also the answer.
 */
import { readFileSync } from 'node:fs';
import { effectivePathVariants, generatePathInstanceWithRetries, hasPathGenerator } from '../../functions/shared/pathQuestionGeneration.mjs';
import { hintRevealsAnswer } from '../../functions/shared/pathSolutionSupport.mjs';
import { faultInWords, writingFaults } from '../../scripts/lib/writingStandard.mjs';

const COURSES = ['grade6', 'grade7', 'grade8', 'algebra1', 'algebra2', 'act', 'digitalSAT', 'tsia2', 'asvab'];
const DRAWS = 30;
const [course, ...rest] = process.argv.slice(2);
const list = (value) => (Array.isArray(value) ? value : []);
const plain = (value) => String(value ?? '').replace(/[$\\{}]/g, '').replace(/−/g, '-').trim();
const bank = (name) => JSON.parse(readFileSync(new URL(`../../seed/pathQuestionBank/${name}_pathQuestionBank_seed.json`, import.meta.url), 'utf8')).documents;
const answersOf = (question) => list(question.responseFields).flatMap((field) => {
  const right = [...list(question.choices), ...list(field.choices)].find((choice) => choice.id === field.expected);
  return right ? [right.label] : [field.expected, ...list(field.accepted), ...list(field.acceptedAnswers)];
}).map(plain).filter(Boolean);
const drawsOf = (template, count) => (hasPathGenerator(template)
  ? Array.from({ length: count }, (_, seed) => generatePathInstanceWithRetries(template, `own-hint-${seed}`, 4)?.question).filter(Boolean)
  : [template]);

const read = (name) => {
  const families = bank(name).map((family) => ({ family, templates: effectivePathVariants(family).map((entry) => entry.template) }));
  const holders = new Map();
  const hintsOf = ({ templates }) => [...new Set(templates.flatMap((template) => list(template.supportHints)))];
  families.forEach((entry) => hintsOf(entry).forEach((hint) => holders.set(hint, (holders.get(hint) || 0) + 1)));
  return families.map((entry) => {
    const hints = hintsOf(entry);
    const most = Math.max(0, ...hints.map((hint) => holders.get(hint)));
    const why = [];
    if (entry.templates.some((template) => !list(template.supportHints).length)) why.push(['none', 'a version has no hint']);
    if (most >= 4) why.push(['general', `shared by ${most} families`]);
    else if (most > 1) why.push(['pair', `shared by ${most} families`]);
    hints.forEach((hint) => writingFaults('hint', hint).forEach((fault) => why.push(['long', faultInWords(fault)])));
    let held = null;
    entry.templates.forEach((template) => drawsOf(template, DRAWS).forEach((question) => list(question.supportHints).forEach((hint) => {
      const answer = held ? null : answersOf(question).find((value) => hintRevealsAnswer(plain(hint), [value]));
      if (answer) held = `may hold its answer: "${answer}"`;
    })));
    if (held) why.push(['flag', held]);
    return { id: entry.family.id, templates: entry.templates, hints, why };
  });
};

if (!course) {
  console.log('course | families | no hint | general (4+ share it) | shared by 2 or 3 | too long | flagged | nothing to look at');
  COURSES.forEach((name) => {
    const rows = read(name);
    const has = (kind) => rows.filter((row) => row.why.some(([key]) => key === kind)).length;
    console.log([name, rows.length, has('none'), has('general'), has('pair'), has('long'), has('flag'), rows.filter((row) => !row.why.length).length].join(' | '));
  });
} else if (rest[0] === '--sheet') {
  const wanted = new Set(rest.slice(1));
  read(course).filter((row) => (wanted.size ? wanted.has(row.id) : row.why.length)).forEach((row) => {
    console.log(`\n## ${row.id}\n`);
    row.templates.forEach((template) => drawsOf(template, 3).forEach((question) => {
      console.log(`- **Question.** ${question.prompt}`);
      if (question.stimulus?.table) console.log(`  - Table: ${JSON.stringify(question.stimulus.table)}`);
      list(question.responseFields).forEach((field) => console.log(`  - Box: ${field.label}${[...list(field.choices), ...list(question.choices)].map((choice) => ` / ${choice.label}`).join('')}`));
      console.log(`  - **Hint.** ${list(question.supportHints).join(' || ')}`);
      console.log(`  - Your own answer: ______ (key, read last: ${answersOf(question).join(' ; ')})`);
    }));
  });
} else {
  read(course).filter((row) => row.why.length).forEach((row) => console.log(`${row.id}\n    ${row.hints.join(' || ')}\n    -> ${row.why.map(([, words]) => words).join('; ')}`));
}
