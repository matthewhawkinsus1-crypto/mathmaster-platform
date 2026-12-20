#!/usr/bin/env node
import './lib/operatorLoadGuard.mjs';
/**
 * SOLVER RACE GRADE, BEFORE AND AFTER A CHANGE, ON THE SAME BOARDS.
 *
 *   node scripts/solver-race-grade-differential.mjs [--before <git ref>] [--seeds 12] [--out report.json]
 *
 * Generates the Solver Race board set (tests/platform/helpers/solverRaceBoards.mjs:
 * every structure of the catalogue from `--seeds` room seeds; right, wrong,
 * unfinished and not-an-answer boards per round kind, each with the exact text
 * its workspace sends and its screen verdict), and grades every board twice:
 * with functions/shared/solverRaceEquivalence.mjs as it is at `--before`
 * (default: main 0d9823305, the cut of slice SOLVER-RACE-LATEX) and as it is in
 * this checkout. Only that one file is taken from the ref; every helper it
 * imports is this checkout's, and the run says whether those helpers differ
 * from the ref (if they do, the comparison is not of that file alone).
 *
 * Exit 1 when any verdict changes other than wrong -> right on a board built
 * as right that the screen calls solved and correct, or when the server and
 * the screen disagree after. Read only: writes only --out and one temporary
 * module under the system temp directory.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { generateSolverRaceBoards, serverGrade } from '../tests/platform/helpers/solverRaceBoards.mjs';
import * as after from '../functions/shared/solverRaceEquivalence.mjs';

const argOf = (name, fallback = null) => {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
};
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILE = 'functions/shared/solverRaceEquivalence.mjs';
const before = argOf('--before', '0d98233056b03db7fdeea55a601d1b518bde6fb8');
const seeds = Math.max(1, Number(argOf('--seeds', '12')) || 12);
const out = argOf('--out', null);

const git = (...args) => execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const beforeSource = git('show', `${before}:${FILE}`);
const sharedDir = path.join(repoRoot, path.dirname(FILE));
const helpers = [...beforeSource.matchAll(/from\s+'(\.[^']+)'/g)].map((match) => match[1]);
const rewritten = beforeSource.replace(/from\s+'(\.[^']+)'/g, (_, relative) => `from '${pathToFileURL(path.join(sharedDir, relative)).href}'`);
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'solver-race-before-'));
const tempFile = path.join(tempDir, 'solverRaceEquivalence.before.mjs');
fs.writeFileSync(tempFile, rewritten);
const beforeModule = await import(pathToFileURL(tempFile).href);
fs.rmSync(tempDir, { recursive: true, force: true });

const helperFiles = helpers.map((relative) => path.relative(repoRoot, path.join(sharedDir, relative)));
const helpersChanged = helperFiles.filter((file) => {
  try {
    git('diff', '--quiet', before, '--', file);
    return false;
  } catch {
    return true;
  }
});

const verdict = (module, question, raw) => {
  const actual = raw.finalRelation || raw.finalEquation || '';
  const initial = question.equation ?? question.equationLatex ?? null;
  // A boolean, as the contract makes it: the grader can return null for "no value".
  return Boolean(module.solverRaceRelationChanged(actual, initial) && module.gradeSolverRaceRelation({
    family: question.solverGrader,
    expected: question.expectedFinalRelation,
    variable: String(question.variable || question.objective?.variable || 'x'),
    actual,
  }));
};

const boards = generateSolverRaceBoards({ seeds, prefix: 'differential' });
const table = new Map();
const changes = [];
const problems = [];
for (const board of boards) {
  const was = verdict(beforeModule, board.question, board.raw);
  const now = verdict(after, board.question, board.raw);
  const contract = serverGrade(board.question, board.raw).isCorrect === true;
  if (contract !== now) problems.push({ problem: 'the contract and the grader disagree', board });
  if (now !== board.screen) problems.push({ problem: 'the server and the screen disagree after', board });
  const key = `${board.family}\t${board.cls}`;
  const row = table.get(key) || { family: board.family, cls: board.cls, boards: 0, creditedBefore: 0, creditedAfter: 0, screenCorrect: 0, changed: 0 };
  row.boards += 1;
  row.creditedBefore += was ? 1 : 0;
  row.creditedAfter += now ? 1 : 0;
  row.screenCorrect += board.screen ? 1 : 0;
  if (was !== now) {
    row.changed += 1;
    const change = { family: board.family, cls: board.cls, label: board.label, equation: board.equation, sent: board.sent, before: was, after: now, screen: board.screen };
    changes.push(change);
    if (!(was === false && now === true && board.cls === 'right' && board.screen === true)) {
      problems.push({ problem: 'a verdict changed other than wrong -> right on a right, screen-correct board', board: change });
    }
  }
  table.set(key, row);
}

const rows = [...table.values()].sort((a, b) => `${a.family}${a.cls}`.localeCompare(`${b.family}${b.cls}`));
console.log(`Solver Race grade differential: ${FILE} at ${before.slice(0, 12)} -> this checkout`);
console.log(`helpers it imports (${helperFiles.join(', ')}): ${helpersChanged.length ? `CHANGED since the ref: ${helpersChanged.join(', ')}` : 'unchanged since the ref'}`);
console.log(`${boards.length} boards (${seeds} seeds x ${new Set(boards.map((b) => b.structure)).size} structures)\n`);
console.table(rows);
const byLabel = new Map();
for (const change of changes) byLabel.set(`${change.family} / ${change.label}`, (byLabel.get(`${change.family} / ${change.label}`) || 0) + 1);
console.log(`\n${changes.length} verdicts changed, every one wrong -> right: ${changes.every((c) => !c.before && c.after)}`);
for (const [label, count] of [...byLabel].sort()) console.log(`  ${String(count).padStart(5)}  ${label}`);
for (const change of changes.slice(0, 12)) console.log(`  e.g. ${change.equation}  sent ${JSON.stringify(change.sent)}`);
console.log(`\nproblems: ${problems.length}`);
for (const { problem, board } of problems.slice(0, 20)) console.log(`  ${problem}: ${board.family} ${board.cls} [${board.label}] ${board.equation} sent ${JSON.stringify(board.sent)}`);
if (out) fs.writeFileSync(out, `${JSON.stringify({ before, seeds, boards: boards.length, helpersChanged, rows, changes, problems: problems.map(({ problem, board }) => ({ problem, family: board.family, cls: board.cls, label: board.label, equation: board.equation, sent: board.sent })) }, null, 2)}\n`);
process.exitCode = problems.length || helpersChanged.length ? 1 : 0;
