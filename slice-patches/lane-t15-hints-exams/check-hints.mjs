/*
 * THE HINTS OF THE MY MATH PATH BANKS, COUNTED AND CHECKED. Reads files only.
 *
 *   node slice-patches/lane-t15-hints/check-hints.mjs                 the count, by course
 *   node slice-patches/lane-t15-hints/check-hints.mjs algebra1        the families to look at, with the reason
 *   node slice-patches/lane-t15-hints/check-hints.mjs algebra1 --sheet [family id ...]
 *                                       the auditor's sheet: three drawn versions, then the hints, then the keys
 *
 * A "holds its answer" flag is a question for a person: "undo the 6" is flagged when 6 is also the answer.
 * A family marked "one try" is answered only by picking a choice: My Math Path closes it on the first miss, so its
 * hint is seen only where a teacher puts the question in an assignment.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { effectivePathVariants, generatePathInstanceWithRetries, hasPathGenerator } from '../../functions/shared/pathQuestionGeneration.mjs';
import { hintRevealsAnswer } from '../../functions/shared/pathSolutionSupport.mjs';
import { hintAnswerLeak } from '../../src/platform/supports/hints/hintLeakGuard.js';
import { faultInWords, writingFaults } from '../../scripts/lib/writingStandard.mjs';

const { isChoiceOnlyPathQuestion } = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const COURSES = ['grade6', 'grade7', 'grade8', 'algebra1', 'algebra2', 'act', 'digitalSAT', 'tsia2', 'asvab'];
const DRAWS = 30;
const [course, ...rest] = process.argv.slice(2);
const list = (value) => (Array.isArray(value) ? value : []);
const plain = (value) => String(value ?? '').replace(/[$\\{}]/g, '').replace(/−/g, '-').trim();
const bank = (name) => JSON.parse(readFileSync(new URL(`../../seed/pathQuestionBank/${name}_pathQuestionBank_seed.json`, import.meta.url), 'utf8')).documents;
// What a graph asks for: the points to plot and the values to report.
const toolAnswers = (question) => [
  ...list(question.pointTasks).map((task) => task.expected).filter((point) => list(point).length === 2).map(([x, y]) => `(${x}, ${y})`),
  ...list(question.analysisRequests).flatMap((request) => [
    request.kind === 'point' || list(request.expected).length === 2 ? `(${list(request.expected).join(', ')})` : request.expected,
    ...list(request.acceptedAnswers),
  ]).flat(),
];
const answersOf = (question) => [...list(question.responseFields).flatMap((field) => {
  const right = [...list(question.choices), ...list(field.choices)].find((choice) => choice.id === field.expected);
  return right ? [right.label] : [field.expected, ...list(field.accepted), ...list(field.acceptedAnswers)];
}), ...toolAnswers(question)].map(plain).filter(Boolean);
const visible = (question) => [question.prompt, ...list(question.responseFields).map((field) => field?.label)].filter(Boolean).join('\n');
const closed = (value) => plain(value).replace(/\s+/g, '').toLowerCase();
// The bank's own check, the student page's guard (1/2 written 0.5), and the text with its spaces taken out.
const heldAnswer = (hint, question) => answersOf(question).find((value) => (
  hintRevealsAnswer(plain(hint), [value])
  || hintAnswerLeak(hint, { answers: [value], visibleText: visible(question), displayText: visible(question) })
  || (/[^\d.-]/.test(closed(value)) && closed(value).length >= 4 && closed(hint).includes(closed(value)))
));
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
      const answer = held ? null : heldAnswer(hint, question);
      if (answer) held = `may hold its answer: "${answer}"`;
    })));
    if (held) why.push(['flag', held]);
    return { id: entry.family.id, oneTry: isChoiceOnlyPathQuestion(entry.family), templates: entry.templates, hints, why };
  });
};

if (!course) {
  console.log('course | families | one try | no hint | general (4+ share it) | shared by 2 or 3 | too long | flagged | nothing to look at');
  COURSES.forEach((name) => {
    const rows = read(name);
    const has = (kind) => rows.filter((row) => row.why.some(([key]) => key === kind)).length;
    console.log([name, rows.length, rows.filter((row) => row.oneTry).length, has('none'), has('general'), has('pair'), has('long'), has('flag'), rows.filter((row) => !row.why.length).length].join(' | '));
  });
} else if (rest[0] === '--sheet') {
  const wanted = new Set(rest.slice(1));
  const asked = read(course).filter((row) => (wanted.size ? wanted.has(row.id) : row.why.length))
    .flatMap((row) => row.templates.flatMap((template, version) => drawsOf(template, 3).map((question, draw) => ({ name: `${row.id} [${version}] draw ${draw + 1}`, question }))));
  console.log('# 1. The questions. Work each one before you read on.');
  asked.forEach(({ name, question }) => {
    console.log(`\n- **${name}** ${question.prompt}`);
    const { stimulus, functionSpec, pointTasks, analysisRequests, graph } = question;
    Object.entries({ stimulus, functionSpec, pointTasks, analysisRequests, graph }).forEach(([key, value]) => { if (value && JSON.stringify(value).length > 2) console.log(`  - ${key}: ${JSON.stringify(value, (name, inner) => (['expected', 'acceptedAnswers'].includes(name) ? undefined : inner))}`); });
    list(question.responseFields).forEach((field) => console.log(`  - Box: ${field.label}${[...list(field.choices), ...list(question.choices)].map((choice) => ` / ${choice.label}`).join('')}`));
  });
  console.log('\n# 2. The hints.\n');
  asked.forEach(({ name, question }) => console.log(`- **${name}** ${list(question.supportHints).join(' || ')}`));
  console.log('\n# 3. The keys. "graded by its tool" means the question has no typed box.\n');
  asked.forEach(({ name, question }) => console.log(`- **${name}** ${answersOf(question).join(' ; ') || 'graded by its tool'}`));
} else {
  read(course).filter((row) => row.why.length).forEach((row) => console.log(`${row.id}${row.oneTry ? ' (one try)' : ''}\n    ${row.hints.join(' || ')}\n    -> ${row.why.map(([, words]) => words).join('; ')}`));
}
