// The harness for the My Math Path banks: draw an item as the server does, issue it, hold it as the Path screen does, grade it as the server does.
import { createRequire } from 'node:module'; import { readFileSync, readdirSync } from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
export const ROOT = path.resolve(process.env.MM_ROOT || process.cwd()); const require = createRequire(path.join(ROOT, 'functions/index.js'));
export const mathPath = require('./lib/mathPath.js'); const generation = await import(pathToFileURL(path.join(ROOT, 'functions/shared/pathQuestionGeneration.mjs')).href);
const { pathEntryProblem } = await import(pathToFileURL(path.join(ROOT, 'src/platform/path/pathResponseEntry.js')).href);
await (await import(pathToFileURL(path.join(ROOT, 'src/platform/interaction/useAnswerFormRules.js')).href)).loadAnswerForms();
const dir = path.join(ROOT, 'functions/seeds/pathQuestionBank'); export const bank = new Map();
for (const file of readdirSync(dir)) { if (!file.endsWith('_seed.json')) continue; const parsed = JSON.parse(readFileSync(path.join(dir, file), 'utf8')); for (const doc of Array.isArray(parsed) ? parsed : parsed.documents || parsed.items || parsed.questions) bank.set(doc.id, { ...doc, __bank: file.replace('_pathQuestionBank_seed.json', '') }); }
export const find = (bankName, name) => { const [std, ...rest] = name.trim().split(' '); const hits = [...bank.values()].filter((d) => d.__bank === bankName && (rest.length ? d.id.includes(`_${std}_`) && d.id.endsWith(rest.join(' ')) : d.id.endsWith(name) || d.id.replace(/_v\d+$/, '').endsWith(name))); const exact = hits.filter((h) => h.id.replace(/^mm_/, '').replace(/_v\d+_/, ' ') === name.trim()); if (exact.length === 1) return exact[0]; if (hits.length !== 1) throw new Error(`${bankName} ${name}: ${hits.length} families ${hits.map((h) => h.id).slice(0, 5)}`); return hits[0]; };
/** Up to `count` different items of a family, each with its issued grading. `variant` keeps one authored variant. */
export const draws = async (doc, count = 60, variant = null) => {
  const out = []; const seen = new Set(); const base = variant === null ? doc : { ...doc, ...doc.variants[variant], variants: undefined };
  for (let k = 0; k < count; k += 1) { const made = (await mathPath.instantiateQuestion(base, `check|${k}`)).question; if (!made) continue; const mark = JSON.stringify([made.prompt, made.responseFields, made.choices]); if (seen.has(mark)) continue; seen.add(mark); const plan = await mathPath.buildIssuePlan(made); if (!plan.issuable) throw new Error(`${doc.id}: ${plan.reason}`); out.push({ q: made, grading: plan.privateGrading, plan }); }
  return out;
};
export const keyOf = (item) => Object.fromEntries((item.grading.fields || []).map((f) => [f.id, String(f.expected)]));
/** The choices as delivered: their ids are made when the item is issued. */
export const choicesOf = (item, id) => { item.public ||= mathPath.buildSanitizedQuestion(item.q, { questionInstanceId: 'check' }); return item.public.responseFields?.find((f) => f.id === id)?.choices || item.public.choices || []; };
export const tool = async (item, raw) => { const r = await mathPath.gradePathToolResponse(item.grading, { raw }); return { ok: r.isCorrect === true, parts: Array.isArray(r.parts) ? Object.fromEntries(r.parts.map((p) => [p.id, p.isCorrect === true])) : r.parts || {}, rejected: r.rejected ? r.reason : null }; };
/** right / wrong / HELD for one box, the others holding their keys. A choice is given by its label. */
export const mark = async (item, id, value) => {
  const field = item.q.responseFields.find((f) => f.id === id); const choice = choicesOf(item, id).find((c) => c.label === value || c.id === value); const sent = choice ? choice.id : value;
  const held = choice ? '' : pathEntryProblem(field, value); const result = await mathPath.gradeResponse(item.grading, { responses: { ...keyOf(item), [id]: sent } });
  return `${held ? 'HELD ' : ''}${result.fieldResults.find((f) => f.id === id)?.isCorrect ? 'right' : 'wrong'}`;
};
export { generation };
