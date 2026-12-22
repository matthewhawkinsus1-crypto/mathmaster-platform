// Issues every box that has its OWN options (My Math Path banks and secure tests) through the
// server's own draw, and reports where the right option sits. Read only.
//   node docs/handoffs/lanes/box-options-shuffle-build/count-boxes.mjs [--draws=6] [--list] [--json=FILE]
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const require = createRequire(path.join(ROOT, 'functions/index.js'));
const mathPath = require('./lib/mathPath.js');
const gen = await import(pathToFileURL(path.join(ROOT, 'functions/shared/pathQuestionGeneration.mjs')).href);
const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const DRAWS = Number(arg('draws', 6));

const docs = [];
for (const dir of ['functions/seeds/pathQuestionBank', 'functions/seeds/secureAssessments']) {
  for (const file of readdirSync(path.join(ROOT, dir)).sort()) {
    const parsed = JSON.parse(readFileSync(path.join(ROOT, dir, file), 'utf8'));
    const list = Array.isArray(parsed) ? parsed : parsed.documents || parsed.items || parsed.questions;
    if (Array.isArray(list)) for (const doc of list) if (doc?.id) docs.push({ file: file.replace('_pathQuestionBank_seed.json', '').replace('.json', ''), doc });
  }
}
const idOf = (c, i) => (c && typeof c === 'object' ? String(c.id || c.value || `choice-${i + 1}`) : String(c));
const labelOf = (c) => (c && typeof c === 'object' ? String(c.label ?? c.text ?? c.value ?? '') : String(c));

const boxes = [];
let versions = 0;
for (const { file, doc } of docs) {
  const rows = gen.hasPathVariants(doc) ? gen.effectivePathVariants(doc) : [{ template: doc, variantIndex: null }];
  for (const row of rows) {
    versions += 1;
    const own = (row.template.responseFields || []).filter((f) => Array.isArray(f?.choices) && f.choices.length);
    if (!own.length) continue;
    const seen = new Map(own.map((f) => [f.id, { places: [], labels: [], accepted: 0 }]));
    for (let d = 0; d < DRAWS; d += 1) {
      // eslint-disable-next-line no-await-in-loop
      const { question, reason } = await mathPath.instantiateQuestion(row.template, `count|${d}`);
      if (!question) throw new Error(`${doc.id}: ${reason}`);
      for (const f of question.responseFields.filter((x) => seen.has(x.id))) {
        const s = seen.get(f.id);
        const key = String(f.expected ?? f.answer);
        s.places.push(f.choices.findIndex((c, i) => idOf(c, i) === key));
        s.labels.push(f.choices.map(labelOf));
      }
    }
    for (const f of own) {
      const s = seen.get(f.id);
      boxes.push({
        bank: file, id: doc.id, version: row.variantIndex, box: f.id, label: f.label || '', profile: f.inputProfile || '',
        generated: Boolean(row.template.generator?.parameters), prompt: row.template.prompt,
        sharedToo: (row.template.choices || []).length, options: s.labels[0], raw: f.choices, key: f.expected ?? f.answer, places: [...new Set(s.places)], accepted: [...(f.accepted || []), ...(f.acceptedAnswers || [])],
        varies: new Set(s.labels.map((l) => JSON.stringify([...l].sort()))).size > 1,
      });
    }
  }
}
const tally = (list, f) => Object.fromEntries([...list.reduce((m, x) => m.set(f(x), (m.get(f(x)) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]));
console.log(`families ${docs.length}, versions ${versions}, draws each ${DRAWS}`);
console.log('boxes with their own options:', boxes.length);
console.log('  right option in the same place in every draw:', boxes.filter((b) => b.places.length === 1).length);
console.log('  that place is the first:', boxes.filter((b) => b.places.length === 1 && b.places[0] === 0).length);
console.log('  by place:', JSON.stringify(tally(boxes, (b) => b.places.join('/'))));
console.log('  by bank:', JSON.stringify(tally(boxes, (b) => b.bank)));
console.log('  by input profile:', JSON.stringify(tally(boxes, (b) => b.profile)));
console.log('  by number of options:', JSON.stringify(tally(boxes, (b) => b.options.length)));
console.log('  drawn / authored:', JSON.stringify(tally(boxes, (b) => (b.generated ? 'drawn' : 'authored, no generator'))));
console.log('  options without an id of their own:', boxes.filter((b) => b.raw.some((c) => c && typeof c === 'object' && !(c.id || c.value))).length);
if (process.argv.includes('--list')) boxes.forEach((b) => console.log([b.bank, b.id, b.version ?? '-', b.box, b.places.join('/'), b.options.join(' | ')].join('\t')));
if (arg('json')) writeFileSync(arg('json'), JSON.stringify(boxes));
