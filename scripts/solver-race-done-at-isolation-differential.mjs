#!/usr/bin/env node
import './lib/operatorLoadGuard.mjs';
/**
 * SLICE SOLVER-RACE-DONE-AT-ISOLATION: WHAT MUST NOT CHANGE, RUN BEFORE AND AFTER.
 *
 *   node scripts/solver-race-done-at-isolation-differential.mjs --out after.json [--compare before.json] [--seeds 12]
 *
 * Records, in this checkout, three things the slice must leave byte for byte
 * as they are, and with --compare reports every difference from an earlier
 * run (made the same way on main: check main's files out, run with --out):
 *
 *   relation    the relation workspace's whole verdict (gradeRelationWorkspace
 *               through the step algebra work grader, JSON) for every relation
 *               board of the generated Solver Race set, on the question WITHOUT
 *               the slice's two flags, with no candidate checks and with the
 *               checks a careful student records: the flag absent, the grader
 *               answers exactly as before;
 *   lessons     the same grader on every step algebra question in
 *               teacher-import-jsons (assignments, quizzes and tests compile
 *               from these), with the grading parity audit's generated work;
 *   payloads    the public payload (buildPublicToolPayload, JSON) of every
 *               Path bank document and every lesson question: no question but
 *               a Solver Race one carries the two flags, and none changes.
 *
 * Exit 1 when --compare finds any difference, or the two runs covered
 * different cases. Read only: writes only --out.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildPublicToolPayload } from '../functions/shared/pathToolContracts.mjs';
import { stepAlgebraWorkGrader, relationWorkspaceWork } from '../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { generateSolverRaceBoards, RELATION_FAMILIES, issuedScreenQuestion } from '../tests/platform/helpers/solverRaceBoards.mjs';
import { realItems } from './lib/gradingParityAudit/realItems.mjs';
import { toolWorkCasesFor } from './lib/gradingParityAudit/audit.mjs';
import { createRng } from './lib/graderFuzz/prng.mjs';

const argOf = (name, fallback = null) => {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
};
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const seeds = Math.max(1, Number(argOf('--seeds', '12')) || 12);
const out = argOf('--out', null);
const compare = argOf('--compare', null);

const record = {};
const put = (key, value) => { record[key] = JSON.stringify(value ?? null); };
const withoutFlags = (question) => {
  const rest = { ...question };
  delete rest.representSolution;
  delete rest.verifyCandidates;
  return rest;
};

// 1. Solver Race relation boards, the question as issued but without the flags.
const boards = generateSolverRaceBoards({ seeds, prefix: 'done-at-isolation' })
  .filter((board) => RELATION_FAMILIES.includes(board.family));
boards.forEach((board, index) => {
  const question = withoutFlags(issuedScreenQuestion(board.question));
  const key = `relation|${index}|${board.structure}|${board.seed}|${board.label}`;
  put(`${key}|plain`, stepAlgebraWorkGrader.grade(question, relationWorkspaceWork({ relationState: board.relationState })));
  put(`${key}|checked`, stepAlgebraWorkGrader.grade(question, relationWorkspaceWork({ relationState: board.relationState, candidateChecks: board.candidateChecks })));
});

// 2. Every step algebra lesson question, with the parity audit's generated work.
const { items } = realItems({ seats: 2 });
const rng = createRng('solver-race-done-at-isolation/lessons');
let lessonCases = 0;
for (const item of items) {
  if (!['stepAlgebra', 'algebra'].includes(item.surface) && item.question.type !== 'stepAlgebra') continue;
  toolWorkCasesFor(item, rng, 8).forEach((fuzzCase, index) => {
    lessonCases += 1;
    put(`lesson|${item.id}|${index}`, stepAlgebraWorkGrader.grade(fuzzCase.question, fuzzCase.work));
  });
}

// 3. Public payloads of every other source.
const seedDir = path.join(repoRoot, 'seed/pathQuestionBank');
const pathDocuments = fs.readdirSync(seedDir).filter((name) => name.endsWith('_pathQuestionBank_seed.json')).sort()
  .flatMap((name) => {
    const parsed = JSON.parse(fs.readFileSync(path.join(seedDir, name), 'utf8'));
    return (parsed.documents || parsed.items || parsed.questions || []).map((document, index) => ({ id: `${name}#${document.id || index}`, question: document }));
  });
let flagged = 0;
for (const { id, question } of [...pathDocuments, ...items.map((item) => ({ id: item.id, question: item.question }))]) {
  let payload;
  try {
    payload = buildPublicToolPayload(question);
  } catch (error) {
    payload = { threw: String(error?.message || error) };
  }
  if (payload?.tool && ('representSolution' in payload.tool || 'verifyCandidates' in payload.tool)) flagged += 1;
  put(`payload|${id}`, payload);
}

const keys = Object.keys(record);
console.log(`relation verdicts: ${boards.length * 2} (${boards.length} Solver Race relation boards, flags removed, with and without candidate checks)`);
console.log(`lesson verdicts: ${lessonCases} (step algebra questions in teacher-import-jsons, generated work)`);
console.log(`payloads: ${pathDocuments.length} Path bank documents and ${items.length} lesson questions; carrying a Solver Race flag: ${flagged}`);

const problems = [];
if (flagged) problems.push(`${flagged} payloads of other sources carry representSolution or verifyCandidates`);
if (compare) {
  const before = JSON.parse(fs.readFileSync(compare, 'utf8')).record;
  const beforeKeys = Object.keys(before);
  const missing = beforeKeys.filter((key) => !(key in record));
  const added = keys.filter((key) => !(key in before));
  if (missing.length || added.length) problems.push(`the runs covered different cases: ${missing.length} only before, ${added.length} only after`);
  const changed = keys.filter((key) => key in before && before[key] !== record[key]);
  const byKind = {};
  changed.forEach((key) => { byKind[key.split('|')[0]] = (byKind[key.split('|')[0]] || 0) + 1; });
  console.log(`\ncompared with ${compare}: ${keys.length} records, ${changed.length} differ ${JSON.stringify(byKind)}`);
  for (const key of changed.slice(0, 10)) console.log(`  ${key}\n    before ${before[key].slice(0, 300)}\n    after  ${record[key].slice(0, 300)}`);
  if (changed.length) problems.push(`${changed.length} records differ`);
}
console.log(`\nproblems: ${problems.length}`);
problems.forEach((problem) => console.log(`  ${problem}`));
if (out) fs.writeFileSync(out, `${JSON.stringify({ seeds, counts: { relation: boards.length * 2, lessons: lessonCases, payloads: pathDocuments.length + items.length }, record })}\n`);
process.exitCode = problems.length ? 1 : 0;
