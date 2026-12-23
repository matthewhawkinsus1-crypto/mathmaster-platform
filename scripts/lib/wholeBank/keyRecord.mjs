/*
 * THE KEYS NO RULE CAN WORK OUT, HELD BY A RECORD.
 *
 * A story, a graph or a choice between sentences cannot be solved from its
 * words by this checker. A wrong key or a wrong formula written into a draft
 * and rebuilt would look exactly like a right one: the bank matches its draft,
 * and the solution, filled from the same formula, agrees with it.
 *
 * So for every such row the record keeps a short digest of what decides the
 * answer: the question's words, each box's key (the marked option's own words
 * for a choice) and every rule those numbers come from. A change to any of
 * them fails the check until someone has looked at the new answer and said so:
 *
 *   node scripts/check-whole-bank.mjs --accept-keys
 *
 * prints each changed question worked in one version, then writes the record.
 * Hints, solutions, wrong options and number ranges are not in the digest:
 * changing those never needs it. Pure.
 */
import { createHash } from 'node:crypto';
import { effectivePathVariants } from '../../../functions/shared/pathQuestionGeneration.mjs';
import { answersOf } from './truth.mjs';

const NAME = /[A-Za-z_]\w*/g;
const BLANK = /\{\{\s*([A-Za-z_]\w*)/g;

export const decidingParts = (template) => {
  const answers = answersOf(template).map((answer) => ({
    id: answer.id,
    key: answer.options ? answer.options.find((option) => option.id === String(answer.key))?.label ?? `no option: ${answer.key}` : answer.key ?? null,
    accepted: [...(answer.field.accepted || []), ...(answer.field.acceptedAnswers || [])],
  }));
  // A tool's answer is the figure and settings it is drawn from.
  const tool = Object.fromEntries(['line', 'point', 'value', 'slope', 'system', 'inequalities', 'inequalityText', 'functionSpec', 'expectedIntervals', 'pairs', 'points', 'pointTasks', 'analysisRequests', 'matrix', 'standard', 'equation', 'answer', 'orientation', 'predictionX', 'testPoint', 'inverseReflection', 'interaction'].filter((name) => template[name] !== undefined).map((name) => [name, template[name]]));
  const shown = { prompt: template.prompt ?? null, stimulus: template.stimulus ?? null, answers, tool };
  const derived = template.generator?.derived || {};
  const wanted = new Set([...JSON.stringify(shown).matchAll(BLANK)].map((match) => match[1]));
  const rules = {};
  for (const name of wanted) {
    if (derived[name] === undefined || rules[name] !== undefined) continue;
    rules[name] = String(derived[name]);
    [...rules[name].matchAll(NAME)].forEach((match) => wanted.add(match[0]));
  }
  return { ...shown, rules: Object.fromEntries(Object.entries(rules).sort(([a], [b]) => (a < b ? -1 : 1))) };
};

export const rowKey = (bank, id, variant) => `${bank}/${id}#${variant ?? '-'}`;
export const digestOf = (template) => createHash('sha256').update(JSON.stringify(decidingParts(template))).digest('hex').slice(0, 16);

/**
 * { row: digest } for every released row. A secure Test's versions are written
 * out one by one, so each of its questions is one line for all of them.
 */
export const recordFor = (banks) => {
  const record = {};
  for (const { bank, documents, draft, secret } of banks) {
    if (draft) continue;
    for (const document of documents) {
      if (document.active === false) continue;
      const rows = effectivePathVariants(document);
      if (secret) record[rowKey(bank, document.id, 'all')] = createHash('sha256').update(rows.map(({ template }) => digestOf(template)).join()).digest('hex').slice(0, 16);
      else for (const { template, variantIndex } of rows) record[rowKey(bank, document.id, variantIndex)] = digestOf(template);
    }
  }
  return record;
};

/** The rows whose answer this run worked out for itself: a change to one of those is judged, not recorded. */
export const workedRows = (rows) => new Set(rows.filter((row) => row.judged).map((row) => rowKey(row.bank, row.id, row.variant)));

/** What differs from the record and nothing worked out: { changed, added }, with { gone }. */
export const compareRecord = (record, now, worked = new Set()) => ({
  changed: Object.keys(now).filter((key) => !worked.has(key) && record[key] !== undefined && record[key] !== now[key]),
  added: Object.keys(now).filter((key) => !worked.has(key) && record[key] === undefined),
  gone: Object.keys(record).filter((key) => now[key] === undefined),
});
