// THE RULE (the lanes lead, 24 December 2026): a demo question is written again at a run of six words in common, OR the same
// structure with numbers masked, OR a third of both questions' words together when the question has eight words or more.
// A shorter one, a standard instruction, is judged by the run and the structure only.
// node likeness.mjs <checkout> <questions.json|module.mjs#export>: for each demo question, how alike it is to the stored secure questions.
// PRINTS THREE FIGURES A QUESTION AND NOTHING OF THE STORED SIDE: no text, no number, no id, no file, not which was nearest.
// Both sides: lower case, LaTeX commands and signs kept as marks, every number, and every {{number to be drawn}}, replaced by "#", spaces squeezed.
import fs from 'node:fs'; import path from 'node:path';
// With a third argument, a JSON list of { prompt }, the questions are held against that list and not against the stored ones.
const [tree, given, against] = process.argv.slice(2);
const quiet = (run) => { try { return run(); } catch { console.error('The likeness check could not read its files.'); process.exit(2); } };
const norm = (text) => String(text).toLowerCase().replace(/−/g, '-').replace(/\{\{\s*\w+\s*\}\}/g, '#').replace(/\d+(?:[.,]\d+)*/g, '#').replace(/([^\p{L}#\s'])/gu, ' $1 ').replace(/\s+/g, ' ').trim();
const tokens = (text) => norm(text).split(' ').filter(Boolean);
// Words of the sentence: "a" counts, a letter inside a formula or a LaTeX command does not. A formula is no word, and does not break a run.
const words = (text) => tokens(String(text).replace(/\$[^$]*\$|\\\([\s\S]*?\\\)/g, ' ')).filter((token) => /^\p{L}[\p{L}']*$/u.test(token) && (token.length > 1 || token === 'a'));
const folder = path.join(tree, 'functions/seeds/secureAssessments');
const stored = quiet(() => (against ? [...new Set(JSON.parse(fs.readFileSync(against, 'utf8')).map(({ prompt }) => prompt))] : [...new Set(fs.readdirSync(folder).flatMap((file) => JSON.parse(fs.readFileSync(path.join(folder, file), 'utf8')).documents)
  .flatMap((doc) => [doc.prompt, ...(doc.variants || []).map(({ prompt }) => prompt)]).filter(Boolean))]));
const shapes = new Set(stored.map(norm)); const sides = stored.map((text) => ({ text, words: words(text), set: new Set(words(text)) }));
const longest = (a, b) => { let best = 0; let row = new Array(b.length + 1).fill(0); for (const word of a) { const next = [0]; for (let j = 0; j < b.length; j += 1) { next[j + 1] = word === b[j] ? row[j] + 1 : 0; if (next[j + 1] > best) best = next[j + 1]; } row = next; } return best; };
const [file, name] = given.split('#');
const demo = file.endsWith('.json') ? JSON.parse(fs.readFileSync(file, 'utf8')) : Object.values((await import(path.resolve(file)))[name]);
let again = 0;
console.log('id | words in common, of its own | of both together | longest run of words | same structure, numbers masked');
for (const { id, questionId, prompt } of demo) {
  const own = words(prompt); const set = new Set(own); let share = 0; let both = 0; let run = 0;
  for (const side of sides) { const common = [...set].filter((word) => side.set.has(word)).length; share = Math.max(share, common / (set.size || 1)); both = Math.max(both, common / (new Set([...set, ...side.set]).size || 1)); run = Math.max(run, longest(own, side.words)); }
  const same = shapes.has(norm(prompt)); const over = run >= 6 || same || (own.length >= 8 && both >= 1 / 3); if (over) again += 1;
  console.log(`${id || questionId} | ${(share * 100).toFixed(0)}% | ${(both * 100).toFixed(0)}% | ${run} | ${same ? 'YES' : 'no'}${over ? '   write it again' : ''}`);
}
console.log(`${demo.length} questions, ${again} to write again`);
