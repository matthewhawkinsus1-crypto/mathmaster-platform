/*
 * ARE THE LESSONS THE OWNER TOOK OUT GONE FROM THE MADE-UP SCHOOL? (Q359, and the lanes lead, 24 December 2026)
 *   node lessons-out.mjs <checkout> [built folder]        looks through the preview's school as made on 16 December, and the built preview
 *   node lessons-out.mjs --prints <old checkout>           writes lessons-out-prints.json from the school that still holds them
 * By title, by lesson id, and by the lessons' own sentences under any title. lessons-out-prints.json holds no sentence, only a
 * print of each (a cut sha256), so a test can carry it. `stillThere(school, prints)` is for a test: it must return [].
 */
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { createHash } from 'node:crypto'; import { pathToFileURL } from 'node:url';
const OUT = { Tz8kM2hW6qRj4NcV1sPe: '3×3 Systems: Planes & Elimination', Wd6gY3nK8tQx5HrM2vZa: 'Solving Linear Equations', Ne4pJ9cS1wBf7XmG6uTk: 'Remainder & Factor Theorems', Ga5rT8mK2xWq9ZbN4cHv: 'Properties of Integer Exponents',
  Rz6cH1pB4jWy7MnE9sDt: 'Properties of Integer Exponents, Honors', Pj7nD3vS6yLe1QfX8uRc: 'Geometric Sequences and Exponential Functions', Kb4wM9hZ5tUg2JrC7oYs: 'Factoring Polynomials', Vx2qF6eN8dTi3SaP5kGm: 'Radical Expressions' };
/** No record of a source; with the owner. Reported, and not counted against the school. */
const ASKED = { Hc9sZ2rFq6WnT4yJm8Ue: 'Linear Equations and Functions — STAAR Review' };
/** My Math Path's own records: a skill there may have a lesson's name (allowed by the lead until the owner answers). */
const PATH = /^(weeklyPath|mathPath|pathSession|classWeeklyPath|studentPath)|\/(weeklyPath|pathProgress|mathPath)/;
const squeeze = (text) => text.toLowerCase().replace(/\s+/g, ' ').trim();
const print = (text) => createHash('sha256').update(squeeze(text)).digest('hex').slice(0, 16);
const strings = (value) => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : []);
const sentences = (value) => strings(value).filter((text) => text.length >= 25 && /\s/.test(text));
const lessonsOf = (school) => Object.entries(school).filter(([key]) => /^assignments\/[^/]+$/.test(key)).map(([key, lesson]) => [key.split('/')[1], lesson]);
const questionsOf = (lesson) => (lesson.sections || []).flatMap(({ questions = [] }) => questions);
const kindOf = (key) => key.split('/').filter((_, index) => index % 2 === 0).join('/');

/** `ownWords`: the product's own source, as one text: what it says itself (a tool's instruction, a standard's name) is no lesson's. */
export const makePrints = (old, ownWords = '') => {
  const of = (ids) => lessonsOf(old).filter(([id]) => ids.includes(id)).flatMap(([, lesson]) => sentences(questionsOf(lesson)).map(print));
  const others = new Set(lessonsOf(old).filter(([id]) => !(id in OUT) && !(id in ASKED)).flatMap(([, lesson]) => sentences(questionsOf(lesson)).map(print)));
  const bare = (text) => squeeze(text).replace(/\\/g, ''); const product = bare(ownWords);
  lessonsOf(old).filter(([id]) => id in OUT || id in ASKED).flatMap(([, lesson]) => sentences(questionsOf(lesson))).filter((one) => product.includes(bare(one))).forEach((one) => others.add(print(one)));
  const own = (ids) => [...new Set(of(ids))].filter((one) => !others.has(one)).sort(); // what a lesson that stays says too is nobody's
  return { lessons: OUT, asked: ASKED, sentences: own(Object.keys(OUT)), askedSentences: own(Object.keys(ASKED)) };
};
/** Every kind of record that still holds one: `{ kind, titles, ids, sentences }`. A skill's name alone, in My Math Path's records, goes to `skill`. */
export const lookThrough = (school, { lessons, sentences: gone }) => {
  const prints = new Set(gone); const kinds = new Map();
  const at = (kind) => { if (!kinds.has(kind)) kinds.set(kind, { kind, titles: new Set(), ids: new Set(), sentences: 0 }); return kinds.get(kind); };
  Object.entries(school).forEach(([key, data]) => {
    const kind = kindOf(key); const text = `${key} ${JSON.stringify(data)}`; const said = strings(data);
    Object.entries(lessons).forEach(([id, title]) => { if (text.includes(id)) at(kind).ids.add(id); if (said.some((one) => squeeze(one).includes(squeeze(title)))) at(kind).titles.add(title); });
    const count = sentences(data).filter((one) => prints.has(print(one))).length; if (count) at(kind).sentences += count;
  });
  const all = [...kinds.values()]; const nameOnly = ({ kind, ids, sentences: count }) => PATH.test(kind) && !ids.size && !count;
  return { found: all.filter((one) => !nameOnly(one)), skill: all.filter(nameOnly) };
};
export const stillThere = (school, prints) => lookThrough(school, prints).found.map(({ kind, titles, ids, sentences: count }) => `${kind}: ${[...titles].join(' | ') || 'no title'}; ${ids.size} lesson ids; ${count} sentences`);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.env.TZ = 'America/Chicago'; const asked = process.argv.includes('--prints'); const [tree, built] = process.argv.slice(2).filter((one) => !one.startsWith('--')).map((one) => path.resolve(one));
  const { makePreviewSchool } = await import(`${tree}/tests/browser/teacherWorkflow/demoWork/school.mjs`); const { school } = await makePreviewSchool({ now: Date.parse('2026-12-16T17:00:00Z') });
  const file = new URL('./lessons-out-prints.json', import.meta.url);
  if (asked) {
    const read = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((one) => (/node_modules|seeds/.test(one.name) ? [] : one.isDirectory() ? read(`${dir}/${one.name}`) : /\.(m?js|jsx)$/.test(one.name) ? [fs.readFileSync(`${dir}/${one.name}`, 'utf8')] : []));
    const made = makePrints(school, [...read(`${tree}/src`), ...read(`${tree}/functions`),
      // My Math Path's own bank, which a visitor meets in a session and not in a lesson. The likeness check looks at its few shared sentences.
      ...fs.readdirSync(`${tree}/functions/seeds/pathQuestionBank`).filter((one) => one.endsWith('.json')).map((one) => strings(JSON.parse(fs.readFileSync(`${tree}/functions/seeds/pathQuestionBank/${one}`, 'utf8'))).join('\n'))].join('\n')); fs.writeFileSync(file, `${JSON.stringify(made, null, 1)}\n`); console.log(`${Object.keys(made.lessons).length} lessons, ${made.sentences.length} sentences; asked about: ${made.askedSentences.length}`); process.exit(0); }
  const prints = JSON.parse(fs.readFileSync(file, 'utf8')); let bad = 0;
  const say = (where, held) => { const { found, skill } = lookThrough(held, prints); bad += found.length; stillThere(held, prints).forEach((line) => console.log(`FOUND ${where}, ${line}`)); skill.forEach(({ kind, titles }) => console.log(`skill name only, no lesson content: ${where}, ${kind}, ${[...titles].join(' | ')}`));
    const other = lookThrough(held, { lessons: prints.asked, sentences: prints.askedSentences }); [...other.found, ...other.skill].forEach(({ kind, ids, sentences: count }) => console.log(`WITH THE OWNER (STAAR review): ${where}, ${kind}; ${ids.size} lesson ids; ${count} sentences`)); };
  say('made school', school); console.log('lessons now:', lessonsOf(school).map(([, { title }]) => title).join(' | '));
  if (built) {
    const all = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((one) => (one.isDirectory() ? all(`${dir}/${one.name}`) : [`${dir}/${one.name}`]));
    all(built).filter((one) => /\.(js|html|json|gz)$/.test(one)).forEach((one) => {
      if (one.endsWith('.gz')) { const held = JSON.parse(zlib.gunzipSync(fs.readFileSync(one)).toString()); say('built school', held.school || held); return; }
      // The product's own files may name a topic; a lesson's id is the lesson, and in the demo's own files so is its title.
      const text = fs.readFileSync(one, 'utf8'); const name = path.basename(one); const ids = Object.keys(prints.lessons).filter((id) => text.includes(id));
      const titles = /^(demo|fixture)/i.test(name) ? Object.values(prints.lessons).filter((title) => text.includes(title)) : [];
      // What stands between two quotes, with the quoting undone.
      const said = text.replace(/\\"/g, '\u0001').split(/["`]/).filter((part) => part.length >= 25 && part.length < 3000).map((part) => part.replace(/\u0001/g, '"').replace(/\\n/g, ' ').replace(/\\(.)/g, '$1')).filter((part) => prints.sentences.includes(print(part))).length;
      if (ids.length || titles.length || said) { bad += 1; console.log(`FOUND built ${name}: ${titles.join(' | ') || 'no title'}; ${ids.length} lesson ids; ${said} sentences`); }
    });
  }
  console.log(bad ? `${bad} places still hold them` : 'none of the eight is there'); process.exit(bad ? 1 : 0);
}
