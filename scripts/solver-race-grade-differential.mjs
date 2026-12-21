#!/usr/bin/env node
import './lib/operatorLoadGuard.mjs';
/**
 * SOLVER RACE GRADE, BEFORE AND AFTER A CHANGE, ON THE SAME BOARDS.
 *
 *   node scripts/solver-race-grade-differential.mjs --out after.json [--seeds 12]
 *   node scripts/solver-race-grade-differential.mjs --out after.json --compare before.json
 *
 * Generates the Solver Race board set (tests/platform/helpers/solverRaceBoards.mjs:
 * every structure of the catalogue from `--seeds` room seeds; right, wrong,
 * unfinished and not-an-answer boards per round kind, each with the exact text
 * its workspace sends and its screen verdict) and grades every board with the
 * server's Solver Race grade as this checkout has it (the stepAlgebra
 * contract, functions/shared/solverRaceEquivalence.mjs). `--out` saves every
 * verdict; `--compare` reads an earlier run's file and reports each verdict
 * that changed. A run for "before" is made the same way on the code before the
 * change, e.g. for slice SOLVER-RACE-LATEX:
 *
 *   git checkout 0d9823305 -- functions/shared/solverRaceEquivalence.mjs
 *   node scripts/solver-race-grade-differential.mjs --out before.json
 *   git checkout HEAD -- functions/shared/solverRaceEquivalence.mjs
 *   node scripts/solver-race-grade-differential.mjs --out after.json --compare before.json
 *
 * Exit 1 when the server and the screen disagree on any board, or (with
 * --compare) when the two runs graded different boards or any verdict changed
 * other than wrong -> right on a board built as right that the screen calls
 * solved and correct. Read only: writes only --out.
 */
import fs from 'node:fs';

import { generateSolverRaceBoards, serverGrade } from '../tests/platform/helpers/solverRaceBoards.mjs';

const argOf = (name, fallback = null) => {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
};
const seeds = Math.max(1, Number(argOf('--seeds', '12')) || 12);
const out = argOf('--out', null);
const compare = argOf('--compare', null);

const boards = generateSolverRaceBoards({ seeds, prefix: 'differential' });
const graded = boards.map((board, index) => {
  const result = serverGrade(board.question, board.raw);
  return {
    id: `${index}|${board.structure}|${board.seed}|${board.cls}|${board.label}`,
    family: board.family,
    cls: board.cls,
    label: board.label,
    equation: board.equation,
    sent: board.sent,
    screen: board.screen,
    server: result.isCorrect === true,
    score: Number(result.score ?? (result.isCorrect ? 1 : 0)),
  };
});

const problems = [];
const table = new Map();
for (const board of graded) {
  if (board.server !== board.screen) problems.push(`the server and the screen disagree: ${board.family} ${board.cls} [${board.label}] ${board.equation} sent ${JSON.stringify(board.sent)} (screen ${board.screen}, server ${board.server})`);
  const key = `${board.family}\t${board.cls}`;
  const row = table.get(key) || { family: board.family, cls: board.cls, boards: 0, screenCorrect: 0, credited: 0 };
  row.boards += 1;
  row.screenCorrect += board.screen ? 1 : 0;
  row.credited += board.server ? 1 : 0;
  table.set(key, row);
}
const rows = [...table.values()].sort((a, b) => `${a.family}${a.cls}`.localeCompare(`${b.family}${b.cls}`));

console.log(`Solver Race grade: ${graded.length} boards (${seeds} seeds x ${new Set(boards.map((b) => b.structure)).size} structures)`);
let changes = [];
if (compare) {
  const before = JSON.parse(fs.readFileSync(compare, 'utf8'));
  const earlier = new Map(before.verdicts.map((board) => [board.id, board]));
  if (before.verdicts.length !== graded.length || graded.some((board) => !earlier.has(board.id) || earlier.get(board.id).sent !== board.sent)) {
    problems.push(`the two runs graded different boards (${before.verdicts.length} and ${graded.length}): compare runs of the same board set`);
  }
  changes = graded
    .filter((board) => earlier.has(board.id) && earlier.get(board.id).server !== board.server)
    .map((board) => ({ ...board, before: earlier.get(board.id).server, scoreBefore: earlier.get(board.id).score }));
  for (const row of rows) {
    row.creditedBefore = before.verdicts.filter((board) => board.family === row.family && board.cls === row.cls && board.server).length;
    row.changed = changes.filter((board) => board.family === row.family && board.cls === row.cls).length;
  }
  for (const change of changes) {
    if (!(change.before === false && change.server === true && change.cls === 'right' && change.screen === true)) {
      problems.push(`a verdict changed other than wrong -> right on a right, screen-correct board: ${change.family} ${change.cls} [${change.label}] ${change.equation} sent ${JSON.stringify(change.sent)}`);
    }
  }
}
console.table(rows);
if (compare) {
  const byLabel = new Map();
  for (const change of changes) byLabel.set(`${change.family} / ${change.label}`, (byLabel.get(`${change.family} / ${change.label}`) || 0) + 1);
  console.log(`\n${changes.length} verdicts changed; every one wrong -> right: ${changes.every((c) => !c.before && c.server)}`);
  for (const [label, count] of [...byLabel].sort()) console.log(`  ${String(count).padStart(5)}  ${label}`);
  for (const change of changes.slice(0, 8)) console.log(`  e.g. ${change.equation}  sent ${JSON.stringify(change.sent)}  score ${change.scoreBefore} -> ${change.score}`);
}
console.log(`\nproblems: ${problems.length}`);
for (const problem of problems.slice(0, 20)) console.log(`  ${problem}`);
if (out) fs.writeFileSync(out, `${JSON.stringify({ seeds, boards: graded.length, rows, changes: changes.length, problems, verdicts: graded })}\n`);
process.exitCode = problems.length ? 1 : 0;
