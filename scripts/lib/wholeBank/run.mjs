/*
 * THE WHOLE-BANK CHECK, RUN SIDE BY SIDE.
 *
 *   runWholeBank({ scope, mode }) -> { rows, faults, errors, summary }
 *
 * Every bank is cut into families (or lessons), handed to child
 * processes the largest first (processes, not threads: the operator load guard
 * goes into a child process and cannot go into a thread), and put back in bank order, so a run gives the same report
 * whatever the machine. Reads the repository's own files and nothing else.
 */
import { fork } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PATH_BANKS = ['grade6', 'grade7', 'grade8', 'algebra1', 'algebra2', 'digitalSAT', 'act', 'tsia2', 'asvab'];
const SEEDS = 'functions/seeds/pathQuestionBank';
/** The two secure Tests: their numbers and keys are never written in a report. */
const SECURE = { secureDol2: 'functions/seeds/secureAssessments/algebra1_district_dol2.json', secureAlgebra2Test: 'functions/seeds/secureAssessments/algebra2_honors_polynomials_radicals_test.json' };

/** How hard each mode looks. */
export const MODES = Object.freeze({
  quick: { cap: 120, judged: 40, graded: 1, seats: 1, draws: 4, reach: 20000, drafts: false },
  ci: { cap: 600, judged: 120, graded: 2, seats: 2, draws: 12, reach: 50000 },
  standard: { cap: 4000, judged: 400, graded: 6, seats: 4, draws: 60, reach: 1000000 },
  deep: { cap: 60000, judged: 2000, graded: 24, seats: 12, draws: 400, reach: 20000000 },
});

export const readDocuments = (file) => { const parsed = JSON.parse(readFileSync(path.join(ROOT, file), 'utf8')); return parsed.documents || parsed.questions || (Array.isArray(parsed) ? parsed : []); };

/**
 * The question banks: the seeds that are released, the two secure Tests, and
 * every draft that says something its release does not. A draft whose questions
 * are the released ones, word for word, is checked once, as the release.
 */
const QUESTION_PARTS = ['prompt', 'choices', 'responseFields', 'generator', 'variants', 'solutionReview', 'supportHints', 'attemptFeedback'];
export const sameQuestion = (left, right) => QUESTION_PARTS.every((part) => JSON.stringify(left[part]) === JSON.stringify(right[part]));
const draftFiles = () => {
  const walk = (directory) => (existsSync(path.join(ROOT, directory)) ? readdirSync(path.join(ROOT, directory), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap((entry) => (entry.isDirectory() ? walk(`${directory}/${entry.name}`) : [`${directory}/${entry.name}`])) : []);
  return [...walk('drafts').filter((file) => !/district-dol2|audit-results/.test(file)), ...walk('seed/pathQuestionBank').filter((file) => !/legacy/.test(file))].filter((file) => file.endsWith('.json') && !/COVERAGE_MANIFEST/.test(file));
};
export const pathBanks = () => {
  const banks = PATH_BANKS.map((bank) => ({ bank, file: `${SEEDS}/${bank}_pathQuestionBank_seed.json`, documents: readDocuments(`${SEEDS}/${bank}_pathQuestionBank_seed.json`) }));
  Object.entries(SECURE).forEach(([bank, file]) => banks.push({ bank, file, documents: readDocuments(file), secret: true }));
  const released = new Map(banks.flatMap((entry) => entry.documents.map((document) => [document.id, document])));
  const drafts = [];
  const seen = new Set();
  for (const file of draftFiles()) {
    let documents;
    try { documents = readDocuments(file); } catch { continue; }
    if (!Array.isArray(documents)) continue;
    for (const document of documents) {
      if (!document?.id || !document.prompt && !document.variants) continue;
      const known = released.get(document.id);
      if (known && sameQuestion(known, document)) continue;
      const text = JSON.stringify(QUESTION_PARTS.map((part) => document[part]));
      if (seen.has(text)) continue;
      seen.add(text);
      drafts.push({ ...document, draftOf: known ? 'changed since release' : 'never released', draftFile: file });
    }
  }
  banks.push({ bank: 'drafts', file: 'drafts/', documents: drafts, draft: true });
  return banks;
};

const jobsFor = async ({ scope, mode, only }) => {
  const settings = MODES[mode];
  const jobs = [];
  if (scope.includes('path')) for (const { bank, documents, secret, draft } of pathBanks()) {
    if ((only && !only.includes(bank)) || (draft && settings.drafts === false)) continue;
    // A draft nobody is served is looked at once over, not searched.
    const options = { bank, secret: Boolean(secret), reach: draft ? 0 : settings.reach, cap: draft ? Math.min(300, settings.cap) : settings.cap, judged: draft ? 60 : settings.judged, graded: secret ? 1 : draft ? 1 : settings.graded };
    documents.filter((document) => document.active !== false).forEach((document) => jobs.push({ kind: 'path', bank, options, document, weight: JSON.stringify(document).length * (secret ? 4 : 1) }));
  }
  if (scope.includes('lessons') || scope.includes('families')) {
    const lessons = await import('./lessonItems.mjs');
    if (scope.includes('lessons') && !only) lessons.lessonSources().forEach((file) => jobs.push({ kind: 'lesson', bank: 'lessons', file, options: { seats: settings.seats }, weight: 60000 }));
    if (scope.includes('families') && !only) lessons.familyKeys().forEach((key) => jobs.push({ kind: 'family', bank: 'families', key, options: { draws: settings.draws }, weight: 40000 }));
  }
  return jobs;
};

const runJobs = (jobs, threads) => new Promise((resolve, reject) => {
  const order = jobs.map((job, index) => index).sort((a, b) => jobs[b].weight - jobs[a].weight || a - b);
  const results = new Array(jobs.length);
  let next = 0;
  let left = jobs.length;
  if (!left) { resolve(results); return; }
  let settled = false;
  const workers = Array.from({ length: Math.min(threads, jobs.length) }, () => fork(fileURLToPath(new URL('./worker.mjs', import.meta.url)), { serialization: 'advanced' }));
  const finish = (settle, value) => { settled = true; workers.forEach((worker) => { if (worker.connected) worker.disconnect(); }); settle(value); };
  const give = (worker) => { if (next < order.length) { const index = order[next]; next += 1; worker.send({ index, job: jobs[index] }); } };
  workers.forEach((worker) => {
    worker.on('error', (error) => { if (!settled) finish(reject, error); });
    worker.on('exit', (code) => { if (!settled) finish(reject, new Error(`a checking process stopped early (exit ${code})`)); });
    worker.on('message', (message) => {
      results[message.index] = message;
      left -= 1;
      if (left) give(worker); else finish(resolve, results);
    });
    give(worker);
  });
});

export const runWholeBank = async ({ scope = ['path', 'lessons', 'families'], mode = 'standard', only = null, threads = Math.max(1, Math.min(8, os.availableParallelism?.() || os.cpus().length)) } = {}) => {
  const started = performance.now();
  const jobs = await jobsFor({ scope, mode, only });
  const results = await runJobs(jobs, threads);
  const rows = [];
  const faults = [];
  const errors = [];
  results.forEach((message, index) => {
    const name = jobs[index].document?.id || jobs[index].file || jobs[index].key;
    if (message.error) errors.push({ bank: jobs[index].bank, id: name, error: message.error });
    else { rows.push(...message.result.rows); faults.push(...message.result.faults.map((fault) => (jobs[index].document?.draftOf ? { ...fault, draft: `${jobs[index].document.draftFile} (${jobs[index].document.draftOf})` } : fault))); }
  });
  return { rows, faults, errors, mode, ms: Math.round(performance.now() - started), threads };
};

/**
 * Worth a reader's look, not a fault: a wrong option equal to the key in a
 * question about its FORM ("Which is in scientific notation?"), a sloppy wrong
 * option, a rounded value after "=". Reported and counted apart; never failed on.
 */
export const NOTES = new Set(['server reads two options as one answer', 'same value, other form', 'rounded, printed with =', 'numbers run together in an option']);
export const isNote = (fault) => NOTES.has(fault.kind);

/** A bank's name in anything printed. The two secure Tests share one: this repository, and so its CI log, is public. */
export const publicBank = (bank) => (SECURE[bank] ? 'secure Tests' : bank);

/**
 * A fault's stable name: what it is and where, never the numbers shown. For a
 * secure Test it says neither which Test nor which question.
 */
export const faultKey = (fault) => (SECURE[fault.bank] ? [publicBank(fault.bank), fault.kind] : [fault.bank, fault.id, fault.variant ?? '-', fault.kind, fault.place]).join(' | ');

/** One line for a fault, fit for a public log. */
export const faultLine = (fault) => (SECURE[fault.bank]
  ? `${faultKey(fault)}  (which question: run it on your own computer with --out report.json)`
  : `${faultKey(fault)}  ${fault.detail}  ${fault.seen ? `"${fault.seen}"` : ''}  (${fault.shown} of ${fault.of} versions)`);
/** The same for a question that could not be checked. */
export const errorLine = (entry) => (SECURE[entry.bank] ? `${publicBank(entry.bank)}: a question could not be checked (run it on your own computer with --out report.json)` : `${entry.bank} ${entry.id}: ${entry.error}`);

export const summarize = ({ rows, faults }) => {
  const banks = {};
  const names = ['versions', 'texts', 'claims', 'optionsMarked', 'typedKeys', 'toolWorks', 'familyKeys', 'judged', 'solutionRead'];
  for (const row of rows) {
    const bank = (banks[publicBank(row.bank)] ??= { questions: new Set(), rows: 0, everyVersion: 0, sampled: 0, answerWorked: 0, ...Object.fromEntries(names.map((name) => [name, 0])), faults: 0, faulty: new Set() });
    bank.questions.add(row.id);
    bank.rows += 1;
    if (row.every) bank.everyVersion += 1; else bank.sampled += 1;
    if (row.judged) bank.answerWorked += 1;
    names.forEach((name) => { bank[name] += row[name] || 0; });
  }
  const kinds = {};
  for (const fault of faults) {
    const name = publicBank(fault.bank);
    (kinds[fault.kind] ??= {})[name] = (kinds[fault.kind][name] || new Set()).add(fault.id);
    if (banks[name]) { banks[name].faults += 1; banks[name].faulty.add(fault.id); }
  }
  return {
    banks: Object.fromEntries(Object.entries(banks).map(([name, bank]) => [name, { ...bank, questions: bank.questions.size, faulty: bank.faulty.size }])),
    kinds: Object.fromEntries(Object.entries(kinds).map(([kind, byBank]) => [kind, Object.fromEntries(Object.entries(byBank).map(([bank, ids]) => [bank, ids.size]))])),
  };
};
