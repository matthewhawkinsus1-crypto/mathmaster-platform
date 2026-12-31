// Every verdict of the real graders on two kinds of answer, one line each, so that two trees (or one tree with the switch
// off and on) can be compared line by line. Read only.
//   TREE=<checkout with node_modules> FORMS=<docs/handoffs/lanes/answer-checker-survey-track16> \
//     node [--import <TREE>/tests/platform/helpers/otherWrittenFormsSwitchOn.mjs] verdicts.mjs <out> [answers a box]
//   listed   the correct forms of the track 16 list, for every typed box of the Path banks, the test banks and the lessons
//   made up  random entries (values near the key's, letters, commas, "or", "and", ±, brackets), the same for every tree
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const TREE = path.resolve(process.env.TREE); const at = (file) => import(pathToFileURL(path.join(TREE, file)).href);
const F = await import(pathToFileURL(path.join(path.resolve(process.env.FORMS), 'forms.mjs')).href);
const [out, each = '12'] = process.argv.slice(2);
const mathPath = (await at('functions/lib/mathPath.js')).default;
const compiler = (await at('functions/lib/pathContentCompiler.js')).default;
const generation = await at('functions/shared/pathQuestionGeneration.mjs');
const { isChoiceAnswerField } = await at('functions/shared/answerUtils.mjs');
const { gradeMultiAnswerResponse } = await at('functions/shared/ordinaryResponseGrading.mjs');
await at('functions/shared/formSpecificFieldGrading.mjs');
const followThrough = await at('functions/shared/followThrough.mjs');
const { realItems } = await at('scripts/lib/gradingParityAudit/realItems.mjs');
const text = (value) => String(value ?? '');
let state = 0; const seed = (s) => { state = 2166136261; for (const c of s) state = Math.imul(state ^ c.charCodeAt(0), 16777619) >>> 0; };
const rnd = (n) => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return Math.floor(state / 4294967296 * n); }; const pick = (list) => list[rnd(list.length)];
const kindOf = (key, field) => { const p = text(field.inputProfile || field.answerFormat || field.type).toLowerCase(); const k = text(key).trim();
  if (/^\\?\{[^|<>=]*\}$/.test(k)) return 'set'; if (p === 'orderedpair') return 'pair'; if (p === 'interval' || /^[[(].*(inf|∞).*[\])]$/i.test(k)) return 'interval'; if (F.readNumber(k) && p !== 'equation') return 'number'; if (/[<>]|\\[lg]e|≤|≥/.test(k)) return 'inequality'; if (/=/.test(k)) return 'equation'; return 'expression'; };
const listed = (key, kind) => (kind === 'set' ? F.setForms(key) : kind === 'pair' ? F.pairForms(key) : kind === 'interval' ? F.intervalForms(key) : kind === 'number' ? F.numberForms(key) : F.relationForms(key, { kind })).map((form) => form.value);
const madeUp = (key, id) => { seed(id + key); const pool = [...new Set(text(key).match(/-?\d+(?:\.\d+)?(?:\/\d+)?|\\frac\{\d+\}\{\d+\}|[a-z](?![a-z(])/g) || ['1'])]; const near = () => { const v = pick(pool); return /^-?\d+$/.test(v) ? String(Number(v) * pick([1, 1, 1, 1, -1]) + pick([0, 0, 0, 0, 1, -1])) : v; };
  const named = (v) => (rnd(3) ? v : `${pick(['x', 'x', 'y', 'n'])}${pick(['=', ' = '])}${v}`); const sep = () => pick([',', ',', ', ', ' or ', '\\text{ or }', '\\lor ', ' and ', ';', ' ']);
  return Array.from({ length: Number(each) }, () => { const n = 1 + rnd(4); let s = ''; for (let i = 0; i < n; i += 1) s += (i ? sep() : '') + (rnd(8) ? '' : pick(['±', '\\pm'])) + named(near()); return pick([s, s, s, s, s, `{${s}}`, `(${s})`, `[${s}]`, `\\left\\{${s}\\right\\}`, `${s}.`, `(${s}`]); }); };
const fd = fs.openSync(out, 'w'); const counts = {};
const line = (surface, id, box, kind, key, how, entry, verdict) => { counts[`${surface} ${how}`] = (counts[`${surface} ${how}`] || 0) + 1; fs.writeSync(fd, `${JSON.stringify([surface, id, box, kind, key, how, entry, verdict])}\n`); };
const dirs = { path: 'functions/seeds/pathQuestionBank', test: 'functions/seeds/secureAssessments' };
for (const [surface, dir] of Object.entries(dirs)) for (const name of fs.readdirSync(path.join(TREE, dir)).filter((n) => n.endsWith('.json')).sort()) {
  const parsed = JSON.parse(fs.readFileSync(path.join(TREE, dir, name), 'utf8')); const records = Array.isArray(parsed) ? parsed : parsed.documents || parsed.items || parsed.questions || [];
  for (const { document } of compiler.compilePathQuestionPackage(records, { defaults: { builtInPathSeed: 'mathmaster-built-in-path-bank' } }).documents) { if (document.active === false) continue;
    for (const row of generation.effectivePathVariants(document)) { const generated = generation.hasPathGenerator(row.template);
      for (let draw = 0; draw < (generated && surface === 'path' ? 3 : 1); draw += 1) { const question = generated ? generation.generatePathInstanceWithRetries(row.template, `answer-forms-${draw}`, 4)?.question : row.template; if (!question?.responseFields?.length) continue;
        const plan = await mathPath.buildIssuePlan(question); if (!plan?.issuable) continue;
        for (const [i, field] of question.responseFields.entries()) { const key = text(field.expected ?? field.answer); if (isChoiceAnswerField(field) || field.inputProfile === 'choice' || field.choices?.length || !key) continue; const g = plan.privateGrading.fields[i]; const kind = kindOf(key, field); const id = `${document.id}#${row.variantIndex ?? 0}#${draw}`;
          for (const [how, entries] of [['listed', listed(key, kind)], ['made up', madeUp(key, id + g.id)]]) for (const entry of entries) { const typed = { responses: { [g.id]: entry } };
            // A Test item is marked as secureItems.js marks it: a set or a point only as it is asked for.
            const r = surface === 'test' && !plan.privateGrading.pathToolId ? await mathPath.gradeResponse(plan.privateGrading, typed, { formAsAsked: true }) : await mathPath.gradePathToolResponse(plan.privateGrading, typed); const f = r.fieldResults.find((e) => e.id === g.id); line(surface, id, g.id, kind, key, how, entry, `${f.isCorrect}/${f.credit}`); } } } } } }
for (const item of realItems({ seats: 2 }).items) { const { question } = item; if (question.type !== 'multiAnswer') continue; for (const field of question.answerFields.filter((f) => f?.id && !isChoiceAnswerField(f) && text(f.answer))) { const key = text(field.answer); const kind = kindOf(key, field);
  for (const [how, entries] of [['listed', listed(key, kind)], ['made up', madeUp(key, item.id + field.id)]]) for (const entry of entries) { const part = gradeMultiAnswerResponse({ ...question, answerFields: [field] }, { [field.id]: entry }, { followThrough }).parts[0]; line('lesson', item.id, field.id, kind, key, how, entry, `${part.isCorrect}/${part.credit}`); } } }
fs.closeSync(fd); console.log(JSON.stringify(counts));
