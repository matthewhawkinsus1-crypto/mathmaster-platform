// Row 12: a unit typed after the right number. (a) every box of the review's list U; (b) my own scan of every number box; (c) data-only trials.
import { readFileSync } from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ROOT, authored, boxes, drawn, everyBox, lessonNames, patched, tryBox, verdictText } from './lib.mjs';
const { fieldUnits, unitNamed } = await import(pathToFileURL(path.join(ROOT, 'functions/shared/fieldUnits.mjs')).href);
const report = process.env.MM_REVIEW; // the review's own report, for list U
const full = (short) => ({ DOL5: 'Algebra1_DOL5_Review', 'DOL5-H': 'Algebra1_DOL5_Review_Honors' }[short] || lessonNames().find((name) => name === short));
const number = (value) => Number(String(value).replace(/,/g, ''));
if (report) {
  const lines = readFileSync(report, 'utf8').split('\n').filter((line) => /^- \*\*(Label shows|The label)/.test(line)); let total = 0; const tally = {}; const odd = [];
  for (const line of lines) {
    const body = line.replace(/^- \*\*.*?\*\*.*?\(\d+ boxes\)\. /, '').replace(/\.$/, '');
    for (const group of body.split('; ')) {
      const [, short, rest] = /^([^:]+): (.*)$/.exec(group);
      for (const [, id, list] of rest.matchAll(/([\w-]+) \(([^)]*)\)/g)) {
        const question = drawn(authored(full(short), id)); const used = new Set();
        for (const entry of list.split(', ')) {
          const [, value, unit] = /^(\S+) (.*)$/.exec(entry); const field = boxes(question).find((box) => !used.has(box.id) && number(box.answer) === number(value)); total += 1;
          if (!field) { odd.push(`${short} ${id} "${entry}": no box keyed ${value}`); continue; }
          used.add(field.id); const r = tryBox(question, field.id, `${value} ${unit}`); const bare = tryBox(question, field.id, value); const v = `${verdictText(r)} / bare number ${verdictText(bare)}`;
          tally[v] = (tally[v] || 0) + 1; if (v !== 'wrong / bare number right') odd.push(`${short} ${id} ${field.id} "${entry}" -> ${v}`);
        }
      }
    }
  }
  console.log(`(a) list U: ${total} boxes`, JSON.stringify(tally)); odd.forEach((entry) => console.log('   ', entry));
}
// (b) A number box whose label or prompt names a unit: the unit is taken from the label first, then from the "how many <things>" of either.
const words = 'dollars|hours|minutes|months|weeks|days|years|seconds|feet|inches|miles|centimeters|meters|pounds|gallons|units|tickets|boxes|shirts|points|calories|items|prints|joules|people|students|degrees|percent';
const unitIn = (text) => { const t = String(text || ''); const m = new RegExp(`(?:in|how many|number of|nearest(?: whole)?|the)\\s+(${words})\\b`, 'i').exec(t) || new RegExp(`\\((${words})\\b`, 'i').exec(t) || (/\(\$\)|\(in \$\)/.test(t) ? [0, 'dollars'] : null); return m ? m[1].toLowerCase() : null; };
const bySource = { label: {}, }; const why = {}; const wrong = []; const right = [];
for (const { name, question, field } of everyBox()) {
  if (field.options?.length || !/^-?\$?[\d,]*\.?\d+$/.test(String(field.answer))) continue;
  const unit = unitIn(field.label); if (!unit) continue;
  const r = tryBox(question, field.id, `${field.answer} ${unit}`); const v = verdictText(r); bySource.label[v] = (bySource.label[v] || 0) + 1;
  if (v === 'wrong') { const reason = !unitNamed(unit) ? `the unit word "${unit}" is not in the module's list` : fieldUnits(field).length ? 'the label shows another unit' : /\(\$\)/.test(field.label) ? '"($)" is not read as dollars' : /\?\s*$/.test(field.label) && new RegExp(`in ${unit}\\?`, 'i').test(field.label) ? 'the label ends "in <unit>?" (question mark)' : 'the unit is inside the label\'s sentence'; why[reason] = (why[reason] || 0) + 1; wrong.push(`${name} ${question.questionId} ${field.id} "${field.answer} ${unit}" — ${field.label}`); } else right.push(1);
}
console.log('(b) my scan of number boxes whose LABEL names a unit:', JSON.stringify(bySource.label)); Object.entries(why).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log(`    ${v}: ${k}`));
if (process.env.MM_LIST) wrong.forEach((entry) => console.log('    ', entry));
console.log('(c) data only, on one box each');
for (const [name, id, value, unit, patch] of [['T2_L5_Systems_of_Linear_Inequalities', 'm3t2l5-cw-2', 375, 'dollars', { unit: 'dollars' }], ['L1_nth_Roots', 'a2r1-cw-13', 23.9, 'joules', { unit: 'joules' }], ['L1_nth_Roots', 'a2r1-cw-13', 23.9, 'joules', { units: ['joules'] }], ['T1_L3_Modeling_and_Solving_Linear_Inequalities', 'm3l3-cw-3', 420, 'boxes', { unit: 'boxes' }], ['T1_L3_Modeling_and_Solving_Linear_Inequalities', 'm3l3-cw-3', 420, 'boxes', { units: ['boxes'] }], ['T2_L2_Solving_Systems_by_Substitution', 'm3t2l2-cw-7', 10.5, 'dollars', { unit: 'dollars' }]]) {
  const field = boxes(drawn(authored(name, id))).find((box) => number(box.answer) === value); const question = patched(name, id, field.id, patch); const kept = boxes(question).find((box) => box.id === field.id); const key = Object.keys(patch)[0];
  console.log(`    ${id} ${field.id} ${JSON.stringify(patch)} (kept by the importer: ${JSON.stringify(kept[key])}): "${value} ${unit}" -> ${verdictText(tryBox(question, field.id, `${value} ${unit}`))}; "${value} hours" -> ${verdictText(tryBox(question, field.id, `${value} hours`))}; "${value}" -> ${verdictText(tryBox(question, field.id, String(value)))}`);
}
