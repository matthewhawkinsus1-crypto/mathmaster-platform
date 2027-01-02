/*
 * THE BANK QUESTIONS THE GRADER MASS TEST ANSWERS: EVERY ROW, AS ISSUED.
 *
 *   bankQuestions({ draws })  every active document of every My Math Path and
 *                             CCMR bank (functions/seeds/pathQuestionBank),
 *                             every variant row of it, drawn by the
 *                             production generator on `draws` fixed seeds
 *   secureQuestions()         every variant row of every secure assessment
 *                             (functions/seeds/secureAssessments)
 *
 * The fuzz harness's corpus draws one variant of each family; this walks
 * every row. Deterministic: files sorted, fixed seeds. Read only.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { effectivePathVariants, generatePathInstanceWithRetries, hasPathGenerator } from '../../../../functions/shared/pathQuestionGeneration.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const require = createRequire(import.meta.url);
const { compilePathRecordForStorage } = require('../../../../functions/lib/pathFirestoreShape.js');

const documentsOf = (file) => {
  const parsed = JSON.parse(readFileSync(file, 'utf8'));
  return Array.isArray(parsed) ? parsed : (parsed.documents || parsed.items || parsed.questions || []);
};

const rowsOf = (item) => {
  let document = item;
  try { document = compilePathRecordForStorage({ ...item, active: true }).document || item; } catch { /* graded as authored */ }
  let rows;
  try { rows = effectivePathVariants(document); } catch { rows = null; }
  return rows?.length ? rows.map((row, index) => ({ template: row.template || row, index: row.variantIndex ?? index })) : [{ template: document, index: 0 }];
};

const issued = (template, seed) => {
  if (!hasPathGenerator(template)) return template;
  try { return generatePathInstanceWithRetries(template, seed, 4)?.question || null; } catch { return null; }
};

export function* bankQuestions({ draws = 1 } = {}) {
  const directory = path.join(ROOT, 'functions/seeds/pathQuestionBank');
  for (const file of readdirSync(directory).filter((name) => name.endsWith('_pathQuestionBank_seed.json')).sort()) {
    const bank = file.replace('_pathQuestionBank_seed.json', '');
    for (const item of documentsOf(path.join(directory, file))) {
      if (item.active === false) continue;
      for (const { template, index } of rowsOf(item)) {
        for (let draw = 0; draw < draws; draw += 1) {
          const question = issued(template, `grader-mass-test-${draw}`);
          if (question) yield { source: `${bank}:${item.id}#${index}${draws > 1 ? `~${draw}` : ''}`, question };
        }
      }
    }
  }
}

export function* secureQuestions() {
  const directory = path.join(ROOT, 'functions/seeds/secureAssessments');
  for (const file of readdirSync(directory).filter((name) => name.endsWith('.json')).sort()) {
    const name = file.replace('.json', '');
    for (const item of documentsOf(path.join(directory, file))) {
      if (item.active === false) continue;
      for (const { template, index } of rowsOf(item)) {
        const question = issued(template, 'grader-mass-test-0');
        if (question) yield { source: `secure:${name}:${item.id}#${index}`, question };
      }
    }
  }
}
