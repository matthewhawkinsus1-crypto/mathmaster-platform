// Read only. Compiles every lesson as the product does and writes each question to JSON, one file per lesson.
import { realItems } from '../../scripts/lib/gradingParityAudit/realItems.mjs';
import { writeFileSync } from 'node:fs';
const out = process.argv[2];
const r = realItems({ seats: 1 });
const by = {};
for (const i of r.items) (by[i.lesson.split('/').pop().replace('.json', '')] ||= []).push(i);
for (const [k, v] of Object.entries(by)) writeFileSync(`${out}/${k}.json`, JSON.stringify(v, null, 1));
const c = {};
r.items.forEach((i) => { c[i.surface] = (c[i.surface] || 0) + 1; });
console.log(r.items.length, r.failures, r.lessons, c);
