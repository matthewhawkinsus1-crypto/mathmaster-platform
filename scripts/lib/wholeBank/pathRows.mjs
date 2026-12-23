/*
 * ONE VARIANT ROW OF A PATH OR EXAM FAMILY, EVERY VERSION OF IT.
 *
 * Texts are checked once for each different filling, so a hint that uses one
 * number is read once per value of that number and not once per version. The
 * options are compared with each other in every version. The answer is worked
 * again from the question's words in up to `judged` versions, and the server's
 * own grader marks every option, and every typed key, in `graded` versions:
 * issued, stored and served as mathPath does it (pathBankAnswerSweep.mjs
 * issueAsServed), then marked by gradePathToolResponse.
 */
import { createRequire } from 'node:module';
import { effectivePathVariants, substitutePlaceholders } from '../../../functions/shared/pathQuestionGeneration.mjs';
import { evaluateFunctionSpec, issueAsServed, sweepQuestion } from '../pathBankAnswerSweep.mjs';
import { arithmeticFaults, bracketFaults, exponentFaults, runTogetherFaults, signFaults } from './texts.mjs';
import { FAMILY_TRUTHS, unsignedReading } from './familyTruths.mjs';
import { amountOf, answersOf, hintFaults, inverseFaults, judge, keyWritingFaults, solutionFaults, twinFaults } from './truth.mjs';
import { slotsOf, versionsOf } from './versions.mjs';

const require = createRequire(import.meta.url);
const mathPath = require('../../../functions/lib/mathPath.js');

const leaves = (node, path, out) => {
  if (typeof node === 'string') { if (node.trim()) out.push({ path, text: node }); return out; }
  if (Array.isArray(node)) node.forEach((entry, index) => leaves(entry, `${path}[${index}]`, out));
  else if (node && typeof node === 'object') Object.entries(node).forEach(([key, value]) => { if (!/^(?:id|kind|type|coverageKey|mode|key|error|equivalence)$/.test(key)) leaves(value, `${path}.${key}`, out); });
  return out;
};

/** The texts a student reads, by the place they are read. */
export const textsOf = (template) => {
  const out = [];
  const take = (place, node, arithmetic = false) => leaves(node, place, []).forEach((leaf) => out.push({ place, arithmetic, ...leaf }));
  take('prompt', template.prompt);
  take('prompt', template.stimulus);
  take('prompt', template.context);
  (template.responseFields || []).forEach((field) => {
    take('prompt', field.label);
    take('prompt', field.responseHint);
    if (field.choices?.length) take('option', field.choices.map((choice) => (typeof choice === 'object' ? choice.label ?? choice.text ?? choice.value : choice)));
  });
  take('option', (template.choices || []).map((choice) => (typeof choice === 'object' ? choice.label ?? choice.text ?? choice.value : choice)));
  take('hint', template.supportHints, true);
  take('hint', template.attemptFeedback, true);
  const { commonError, ...review } = template.solutionReview || {};
  take('solution', review, true);
  // A common error prints a mistake on purpose: its signs and brackets are read, not its sums.
  take('solution', commonError);
  return out;
};

const PLACEHOLDER = /\{\{\s*([A-Za-z_]\w*)/g;
const namesIn = (text) => [...new Set([...text.matchAll(PLACEHOLDER)].map((match) => match[1]))];

const markField = async (stored, id, value) => {
  const result = await mathPath.gradePathToolResponse(stored.privateGrading, { responses: { [id]: value } });
  return Boolean(result.fieldResults?.find((entry) => entry.id === String(id))?.isCorrect);
};
/** The server's comparison of two texts as one typed box: does it call `value` the answer `key`? */
const meansTheKey = async (key, value) => {
  const result = await mathPath.gradePathToolResponse({ fields: [{ id: 'a', expected: key, accepted: [], numericTolerance: 1e-6, inputProfile: 'expression' }] }, { responses: { a: value } });
  return Boolean(result.fieldResults?.[0]?.isCorrect);
};
const bareMath = (label) => { const match = /^\$([^$]+)\$$/.exec(label.trim()); return match ? match[1] : /^[-\d.,/%]+$/.test(label.trim()) ? label.trim() : null; };

/** Every option of every choice box, and every typed key, through the server. */
export const markByServer = async (question, counts, fault) => {
  const { plan, stored, served } = await issueAsServed(question);
  if (!plan?.issuable) { fault({ kind: 'cannot be marked', place: 'key', detail: plan?.reason || 'unknown' }); return; }
  if (plan.toolPayload) {
    const found = [];
    const tool = await sweepQuestion(question, { record: (entry) => found.push(entry), context: {} });
    counts.toolWorks += tool.toolWorks;
    counts.toolSkipped += tool.toolSkipped;
    found.filter((entry) => entry.class === 'KEY DEFECT').forEach((entry) => fault({ kind: 'key marked wrong by the server', place: 'key', detail: entry.kind }));
    return;
  }
  for (const answer of answersOf(question)) {
    if (!answer.options) {
      if (answer.key === undefined || answer.key === null) continue;
      counts.typedKeys += 1;
      if (!await markField(stored, answer.id, answer.key)) fault({ kind: 'key marked wrong by the server', place: 'key', field: answer.id, detail: 'the stored key, typed as it is stored' });
      continue;
    }
    const own = served.responseFields?.find((field) => field.id === answer.id)?.choices;
    const options = own?.length ? own : served.choices || [];
    const right = [];
    for (const option of options) {
      counts.optionsMarked += 1;
      if (await markField(stored, answer.id, option.id)) right.push(option);
    }
    if (right.length !== 1) fault({ kind: right.length ? 'two right options' : 'no right option', place: 'option', field: answer.id, detail: `the server marks ${right.length} of ${options.length} right` });
    const key = answer.options.find((option) => option.id === String(answer.key));
    const keyMath = key && bareMath(key.label);
    if (!keyMath || options.length !== answer.options.length) continue;
    for (const option of answer.options) {
      const math = option === key ? null : bareMath(option.label);
      if (!math) continue;
      counts.meaningsCompared += 1;
      if (await meansTheKey(keyMath, math)) fault({ kind: 'server reads two options as one answer', place: 'option', field: answer.id, detail: 'typed, the server would take it for the marked one' });
    }
  }
};

/**
 * Options written alike but for their numbers ("${{a}}$" and "${{b}}$") have the
 * same words exactly when those numbers are equal. That takes only the numbers,
 * so it is asked of every version of a family up to `reach` of them, where the
 * full reading is asked of `cap`. -> the numbers of one version, per pair.
 */
export const alikeByNumbers = (template, reach) => {
  const slots = slotsOf(template);
  const pairs = [];
  for (const answer of answersOf(template)) {
    const read = (answer.options || []).map((option) => {
      const names = [];
      const skeleton = option.label.replace(/\balso\b/gi, '').replace(/\{\{\s*(\w+)\s*(?:\|\s*(\w+)\s*)?\}\}/g, (match, name, filter) => { names.push([slots.indexOf(name), filter === 'abs']); return `{{${filter || ''}}}`; }).replace(/\s/g, '');
      return { id: option.id, skeleton, names };
    });
    read.forEach((left, at) => read.slice(at + 1).forEach((right) => {
      if (left.skeleton === right.skeleton && left.names.length && [...left.names, ...right.names].every(([slot]) => slot >= 0)) pairs.push({ field: answer.id, key: [left.id, right.id].includes(String(answer.key)), left: left.names, right: right.names, shown: 0, at: null });
    }));
  }
  if (!pairs.length) return { pairs: [], every: true };
  const same = (a, b) => a === b || (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-9);
  const { every } = versionsOf(template, { cap: reach,
    visit: (row) => {
      for (const pair of pairs) {
        let alike = true;
        for (let index = 0; alike && index < pair.left.length; index += 1) {
          const [a, absA] = pair.left[index];
          const [b, absB] = pair.right[index];
          alike = same(absA ? Math.abs(row[a]) : row[a], absB ? Math.abs(row[b]) : row[b]);
        }
        if (alike) { pair.shown += 1; pair.at ??= Object.fromEntries(slots.map((name, index) => [name, row[index]])); }
      }
    } });
  return { pairs: pairs.filter((pair) => pair.shown), every };
};

const spread = (list, count) => (list.length <= count ? list : Array.from({ length: count }, (unused, index) => list[Math.floor((index * list.length) / count)]));

/**
 * Check one family.
 * -> { rows, faults }: a row per variant with what was checked, and each fault
 * once per kind and place, with how many versions show it and one of them.
 */
export const checkPathDocument = async (document, { bank, reach = 0, cap = 4000, judged = 400, graded = 6, secret = false } = {}) => {
  const rows = [];
  const faults = [];
  for (const row of effectivePathVariants(document)) {
    const { template } = row;
    const versions = versionsOf(template, { cap });
    const counts = { bank, id: document.id, variant: row.variantIndex, size: versions.size, every: versions.every, versions: versions.scopes.length, texts: 0, claims: 0, judged: 0, rule: null, solutionRead: 0, optionsMarked: 0, typedKeys: 0, meaningsCompared: 0, toolWorks: 0, toolSkipped: 0, graded: 0 };
    rows.push(counts);
    const found = new Map();
    const fault = (scope, { kind, place, field = null, detail = '', seen = '' }) => {
      const key = [kind, place, field, kind === 'arithmetic does not hold' || kind === 'doubled sign' || kind === 'unbalanced bracket' ? detail : ''].join('|');
      const known = found.get(key);
      if (known) { known.shown += 1; return; }
      found.set(key, { bank, id: document.id, variant: row.variantIndex, kind, place, field, detail, seen: secret ? '' : String(seen).slice(0, 160), shown: 1, at: secret ? null : scope });
    };
    if (versions.reason) { fault(null, { kind: 'no version can be made', place: 'numbers', detail: versions.reason }); faults.push(...found.values()); continue; }

    // 1. Every text, once per filling.
    const around = `${template.prompt} ${JSON.stringify(template.solutionReview || '')}`;
    for (const text of textsOf(template)) {
      const names = namesIn(text.text);
      const seen = new Map();
      for (const scope of versions.scopes) {
        const filling = names.length === 1 ? scope[names[0]] : names.map((name) => scope[name]).join('\u0001');
        const known = seen.get(filling);
        if (known !== undefined) { if (known) known.forEach((entry) => fault(scope, entry)); if (!names.length) break; continue; }
        const filled = String(substitutePlaceholders(text.text, scope));
        counts.texts += 1;
        const entries = [
          ...signFaults(filled).slice(0, 1).map((detail) => ({ kind: 'doubled sign', place: text.place, detail: text.path, seen: detail })),
          ...exponentFaults(filled).slice(0, 1).map((detail) => ({ kind: 'exponent printed wrong', place: text.place, detail: text.path, seen: detail })),
          ...bracketFaults(filled).map((detail) => ({ kind: 'unbalanced bracket', place: text.place, detail: text.path, seen: detail })),
        ];
        if (/\{\{\s*[A-Za-z_]\w*\s*(?:\|\s*\w+\s*)?\}\}|\bNaN\b|\[object/.test(filled)) entries.push({ kind: 'blank left in the text', place: text.place, detail: text.path, seen: filled });
        runTogetherFaults(text.text, scope).slice(0, 1).forEach((seenAs) => entries.push({ kind: text.place === 'option' ? 'numbers run together in an option' : 'numbers run together', place: text.place, detail: text.path, seen: `${seenAs} in: ${filled}` }));
        if (text.arithmetic) {
          const sums = arithmeticFaults(filled, { context: around });
          counts.claims += sums.checked;
          sums.wrong.slice(0, 1).forEach((claim) => entries.push({ kind: 'arithmetic does not hold', place: text.place, detail: text.path, seen: claim }));
          sums.rounded.slice(0, 1).forEach((claim) => entries.push({ kind: 'rounded, printed with =', place: text.place, detail: text.path, seen: claim }));
        }
        entries.forEach((entry) => fault(scope, entry));
        seen.set(filling, entries.length ? entries : null);
        if (!names.length) break;
      }
    }

    // An option's internal id shown as if it were words: "correctEquation".
    const ids = new Set(answersOf(template).flatMap((answer) => (answer.options || []).filter((option) => /[A-Za-z]{2}/.test(option.id) && option.id.toLowerCase() !== option.label.replace(/\$/g, '').trim().toLowerCase()).map((option) => option.id)));
    textsOf(template).filter((text) => ['solution', 'hint'].includes(text.place) && ids.has(text.text.trim())).forEach((text) => fault(versions.scopes[0], { kind: 'internal name in the text', place: text.place, detail: text.path, seen: text.text }));

    // 2. The options against each other, in every version.
    const { generator, variants, ...body } = template;
    const small = { prompt: body.prompt, choices: body.choices, responseFields: body.responseFields };
    const hasOptions = answersOf(small).some((answer) => answer.options);
    if (hasOptions) {
      const optionText = JSON.stringify([small.choices, (small.responseFields || []).map((field) => [field.choices, field.expected])]);
      const names = namesIn(optionText);
      const seen = new Map();
      for (const scope of versions.scopes) {
        const filling = names.map((name) => scope[name]).join('\u0001');
        let entries = seen.get(filling);
        if (entries === undefined) {
          entries = twinFaults({ ...substitutePlaceholders({ choices: small.choices, responseFields: small.responseFields }, scope), prompt: small.prompt });
          seen.set(filling, entries.length ? entries : null);
        }
        if (entries) entries.forEach((entry) => fault(scope, { ...entry, place: 'option' }));
      }
      if (!versions.every && reach > cap) {
        const wide = alikeByNumbers(template, reach);
        counts.optionsEvery = wide.every;
        wide.pairs.forEach((pair) => fault(pair.at, { kind: 'two options alike', place: 'option', field: pair.field, detail: pair.key ? 'the marked option is offered twice' : 'two wrong options have the same words' }));
      }
    }

    // 3. The answer, worked again.
    const truth = FAMILY_TRUTHS[document.id];
    for (const scope of spread(versions.scopes, judged)) {
      const question = substitutePlaceholders(body, scope);
      const [verdict] = judge(question);
      if (verdict) { counts.judged += 1; counts.rule = verdict.rule; verdict.faults.forEach((entry) => fault(scope, { ...entry, place: 'key', field: verdict.field, seen: question.prompt })); }
      const inverse = inverseFaults(question, evaluateFunctionSpec);
      if (inverse.reads) { counts.judged += 1; counts.rule = 'inverse undone'; inverse.faults.forEach((entry) => fault(scope, { ...entry, place: 'key', field: 'inverse equation', seen: question.prompt })); }
      const solution = solutionFaults(question);
      if (solution.reads) { counts.solutionRead += 1; solution.faults.forEach((entry) => fault(scope, { ...entry, place: 'solution', seen: question.solutionReview?.answerSummary })); }
      keyWritingFaults(question).forEach((entry) => fault(scope, { ...entry, place: 'key' }));
      hintFaults(question).forEach((entry) => fault(scope, { ...entry, place: 'hint' }));
      for (const answer of answersOf(question)) {
        const key = answer.options?.find((option) => option.id === String(answer.key));
        if (!key) continue;
        // "Which statement is wrong?" marks a false one on purpose.
        const sums = arithmeticFaults(key.label, { falseWanted: /\b(?:wrong|not true|false|incorrect|not correct)\b/i.test(question.prompt || '') && !/what is wrong/i.test(question.prompt || '') });
        counts.claims += sums.checked;
        sums.wrong.slice(0, 1).forEach((claim) => fault(scope, { kind: 'arithmetic does not hold', place: 'option', field: answer.id, detail: 'the marked option', seen: claim }));
        if (truth) {
          const right = truth(scope, answer.options, String(answer.key));
          counts.judged += 1;
          counts.rule = counts.rule || 'worked by hand';
          if (right.length !== 1 || right[0] !== String(answer.key)) fault(scope, { kind: 'two right options', place: 'option', field: answer.id, detail: 'a second sentence is true too' });
        }
        const value = amountOf(key.label);
        if (value !== null && value < 0 && unsignedReading(question.prompt || '', value, answer.options.filter((option) => option !== key).map((option) => amountOf(option.label)))) fault(scope, { kind: 'two right options', place: 'option', field: answer.id, detail: 'the question never says which way is negative' });
      }
    }

    // 4. The server's own marking.
    for (const scope of spread(versions.scopes, graded)) {
      counts.graded += 1;
      await markByServer(substitutePlaceholders(body, scope), counts, (entry) => fault(scope, entry));
    }
    faults.push(...[...found.values()].map((entry) => ({ ...entry, of: ['key', 'hint'].includes(entry.place) && !entry.detail.includes('[') ? Math.min(judged, versions.scopes.length) : versions.scopes.length })));
  }
  return { rows, faults };
};
