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
 *               from these; each lesson compiled as a teacher's import
 *               compiles it, a Question Family slot drawn on two seats), on
 *               its opening board and on finished boards: the variable alone,
 *               each relation symbol, each number the question holds;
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
import { stepAlgebraWorkGrader, equationWorkspaceWork, relationWorkspaceWork } from '../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { resolveFamilyPreviewInstance } from '../functions/shared/questionFamilyInstance.mjs';
import { parseAssignmentBlueprintText } from '../src/assignmentBlueprint.js';
import { generateSolverRaceBoards, RELATION_FAMILIES, issuedScreenQuestion } from '../tests/platform/helpers/solverRaceBoards.mjs';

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

// 2. Every step algebra lesson question, compiled as a teacher's import compiles it.
const lessonFiles = [];
const walk = (directory) => {
  for (const name of fs.readdirSync(directory).sort()) {
    const full = path.join(directory, name);
    if (fs.statSync(full).isDirectory()) walk(full);
    else if (name.endsWith('.json')) lessonFiles.push(full);
  }
};
walk(path.join(repoRoot, 'teacher-import-jsons'));
const items = [];
for (const file of lessonFiles) {
  let questions;
  try {
    ({ questions } = parseAssignmentBlueprintText(fs.readFileSync(file, 'utf8')));
  } catch {
    continue;
  }
  for (const authored of questions) {
    const seats = authored.questionFamily ? [0, 1] : [null];
    for (const seat of seats) {
      const question = seat === null ? authored : resolveFamilyPreviewInstance(authored, { index: seat })?.question;
      if (question) items.push({ id: `${path.relative(repoRoot, file)}#${authored.sectionId || ''}/${authored.questionId || ''}${seat === null ? '' : `@${seat}`}`, question: JSON.parse(JSON.stringify(question)) });
    }
  }
}
let lessonCases = 0;
for (const { id, question } of items) {
  if (!['stepAlgebra', 'algebra'].includes(question.type)) continue;
  const variable = String(question.objective?.variable || question.solveFor || question.variable || 'x');
  const numbers = [...new Set((JSON.stringify([question.answer, question.equation, question.acceptedAnswers]).match(/-?\d+(?:\.\d+)?/g) || []).slice(0, 6))];
  const works = [
    relationWorkspaceWork({ relationState: null }),
    ...numbers.flatMap((value) => [
      equationWorkspaceWork({ equation: { left: variable, right: value } }),
      ...['=', '<', '<=', '>', '>='].map((relationSymbol) => relationWorkspaceWork({ relationState: { connective: null, branches: [{ expressions: [variable, value], relations: [relationSymbol] }] } })),
    ]),
    relationWorkspaceWork({ relationState: { special: 'noSolution', branches: [] } }),
    relationWorkspaceWork({ relationState: { special: 'allReals', branches: [] } }),
  ];
  works.forEach((work, index) => {
    lessonCases += 1;
    put(`lesson|${id}|${index}`, stepAlgebraWorkGrader.grade(question, work));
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
