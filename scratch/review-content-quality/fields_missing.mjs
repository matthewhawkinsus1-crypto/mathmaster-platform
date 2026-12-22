// Read only. (a) Fields a grader asked for and did not find, by tool and mode. (b) Authored values lost at import.
import { readFileSync, readdirSync } from 'node:fs';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { resolveFamilyPreviewInstance } from '../../functions/shared/questionFamilyInstance.mjs';
import { gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { record } from './fields_read.mjs';
const ROOT = new URL('../../teacher-import-jsons/', import.meta.url); const by = {}; const lost = {}; let authoredN = 0;
const leaves = (v, p = '', out = []) => { if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, Array.isArray(v) ? `${p}[]` : `${p}.${k}`, out); else if (v !== null && v !== '') out.push([p, String(v)]); return out; };
for (const dir of readdirSync(ROOT)) for (const name of readdirSync(new URL(`${dir}/`, ROOT))) { if (!name.endsWith('.json')) continue;
  const text = readFileSync(new URL(`${dir}/${name}`, ROOT), 'utf8'); const parsed = parseAssignmentBlueprintText(text).questions;
  for (const authored of parsed) { const q = JSON.parse(JSON.stringify(authored.questionFamily ? resolveFamilyPreviewInstance(authored, { index: 0 }).question : authored));
    const { proxy, missing } = record(q); try { gradeToolWork({ toolId: q.type, question: proxy, work: {} }); } catch { /* listed by fields_read */ }
    const b = (by[`${q.type}${q.mode ? '/' + q.mode : ''}`] ??= { n: 0, m: {} }); b.n += 1; for (const k of missing) (b.m[k] ??= []).push(q.questionId); }
  const raw = (JSON.parse(text).sections || []).flatMap((s) => s.questions || []);
  if (raw.length !== parsed.length) console.log('COUNT DIFFERS', name, raw.length, parsed.length);
  raw.forEach((r, i) => { authoredN += 1; const q = parsed[i]; if (String(r.prompt).slice(0, 20) !== String(q.prompt).slice(0, 20)) (lost['ORDER'] ??= []).push(`${name}:${i}`);
    const under = new Set(leaves(q).map(([p, v]) => `${p.split('.').pop()}=${v}`)); const any = new Set(leaves(q).map(([, v]) => v));
    for (const [p, v] of leaves(r)) { const k = p.split('.').pop(); if (!under.has(`${k}=${v}`)) (lost[`${p}${any.has(v) ? '  (value is under another name)' : '  (VALUE GONE)'}`] ??= []).push(`${name.slice(0, -5)}:${q.questionId}=${v.slice(0, 40)}`); } }); }
for (const [k, b] of Object.entries(by).sort()) { const m = Object.entries(b.m).filter(([f]) => !['toJSON', 'then', 'constructor'].includes(f)); if (m.length) console.log(k, b.n, '| asked for, absent:', m.map(([f, v]) => `${f}(${v.length})`).join(' ')); }
console.log('\nAUTHORED VALUES NOT FOUND AFTER IMPORT, of', authoredN, 'raw questions'); for (const [p, v] of Object.entries(lost).sort((a, b) => b[1].length - a[1].length)) console.log(p, v.length, v.slice(0, 2).join(' ; '));
