#!/usr/bin/env node
/*
 * Write docs/plans/2026-12-10-rules-change-worklist.md: the work list for the
 * rules change (priorities item 12), measured in the Firestore emulator.
 *
 *   npx firebase emulators:exec --only firestore --project demo-isolation-matrix \
 *     "node scripts/rules-change-worklist.mjs [--sorted <file>] [--write]"
 *
 * For every collection path where the isolation matrix's table
 * (tests/rules/districtIsolationMatrix.expected.json) has a district B cell
 * open on a district's records, it lists the allow statements that open it,
 * their kind (from the privacy lane's sort, docs/plans/2026-12-10-rules-permissions-sorted.md,
 * or --sorted <file>), and the smallest change that closes it. "Smallest" is
 * measured, not guessed: the matrix is run with, in memory only,
 *   1. each helper that sees the record it guards given a district
 *      conjunct, alone (how many district B cells each closes);
 *   2. those helpers applied one after another, most cells first;
 *   3. the whole plan: those helpers plus a conjunct on every allow
 *      statement that still leaves a district B cell open.
 * Every run must leave every district A cell as it is; the last must close
 * every district B cell. firestore.rules is read, never written.
 *
 * The emulator only (it refuses without FIRESTORE_EMULATOR_HOST). Dry by
 * default: prints the page. --write writes it.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { TENANCY_COLLECTIONS } from '../tests/platform/tenancy/tenancyInventory.mjs';
import {
  OPERATIONS, OUTCOMES, PERSON_KINDS, buildIsolationMatrix, columnsFor, isOpen, parseTable,
} from '../tests/rules/helpers/districtIsolationMatrix.mjs';
import { runIsolationMatrix } from '../tests/rules/helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from '../tests/rules/helpers/districtIsolationSeeds.mjs';
import {
  DESIGN_HELPERS, RECORD_AWARE_HELPERS, STAND_IN, allowStatements, helpersReached, ruleFunctions, withAllowConjunct, withHelperConjunct,
} from '../tests/rules/helpers/districtRulesWorklist.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = 'docs/plans/2026-12-10-rules-change-worklist.md';
const args = process.argv.slice(2);
const sortedAt = args.indexOf('--sorted');
const sortedFile = sortedAt >= 0 ? args.splice(sortedAt, 2)[1] : path.join(repoRoot, 'docs/plans/2026-12-10-rules-permissions-sorted.md');
if (args.some((arg) => arg !== '--write')) {
  console.error('The arguments are --write and --sorted <file>.');
  process.exit(2);
}
if (!process.env.FIRESTORE_EMULATOR_HOST) {
  console.error('Run this inside the Firestore emulator: FIRESTORE_EMULATOR_HOST is not set.');
  process.exit(2);
}

const rulesText = fs.readFileSync(path.join(repoRoot, 'firestore.rules'), 'utf8');
const table = parseTable(fs.readFileSync(path.join(repoRoot, 'tests/rules/districtIsolationMatrix.expected.json'), 'utf8'));
const DISTRICT_GROUP = (scope) => !['platform', 'districtSettings'].includes(scope);
const B_COLUMNS = ['districtB', 'districtBOther'];

// The privacy lane's sort, by line: { kind, branches }.
const sorted = {};
let sortedNote = 'not found: kinds are left blank';
if (fs.existsSync(sortedFile)) {
  const text = fs.readFileSync(sortedFile, 'utf8');
  for (const [, line, kind, branches] of text.matchAll(/^\| \d+ \| (\d+) \| `[^`]+` \| [^|]+ \| ([A-Z-]+) \| ([^|]+) \|/gm)) sorted[Number(line)] = { kind, branches: branches.trim() };
  const commit = text.match(/at commit `([0-9a-f]+)`/)?.[1];
  sortedNote = `docs/plans/${path.basename(sortedFile)}${commit ? `, generated at commit ${commit}` : ''}, ${Object.keys(sorted).length} statements`;
}

// The paths to work on: a district's, with a district B cell open.
const openB = (cells, kind) => B_COLUMNS.filter((column) => isOpen(cells[kind]?.[column]));
const targets = Object.keys(table.collections).filter((p) => DISTRICT_GROUP(table.scopes[p])
  && OPERATIONS.some((op) => PERSON_KINDS.some((kind) => openB(table.collections[p][op], kind).length))).sort();

const matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
if (matrix.problems.length) {
  console.error(`The matrix cannot be built:\n  ${matrix.problems.join('\n  ')}`);
  process.exit(1);
}
const subset = { ...matrix, notSeeded: [], collections: matrix.collections.filter(({ path: p }) => targets.includes(p)) };

let runs = 0;
const measure = async (label, text) => {
  runs += 1;
  const started = Date.now();
  const measured = await runIsolationMatrix({ matrix: subset, world: WORLD, rulesText: text, projectId: `demo-rules-worklist-${runs}` });
  const closed = [];
  const opened = [];
  const movedA = [];
  for (const p of targets) {
    for (const op of OPERATIONS) {
      for (const kind of PERSON_KINDS) {
        for (const column of columnsFor(kind)) {
          const before = table.collections[p][op][kind][column];
          const after = measured.collections[p][op][kind][column];
          if (before === after) continue;
          const cell = { path: p, op, kind, column };
          if (column === 'districtA') movedA.push({ ...cell, before, after });
          else if (isOpen(before) && after === OUTCOMES.REFUSED) closed.push(cell);
          else opened.push({ ...cell, before, after });
        }
      }
    }
  }
  console.error(`  ${label}: ${closed.length} district B cells closed, ${movedA.length} district A cells moved, ${opened.length} opened (${Math.round((Date.now() - started) / 1000)} s)`);
  return { measured, closed, opened, movedA };
};
const key = ({ path: p, op, kind, column }) => `${p}|${op}|${kind}|${column}`;

const statements = allowStatements(rulesText).filter(({ grants, path: p }) => grants && targets.includes(p));
const functions = ruleFunctions(rulesText);
const reachedBy = (name) => statements.filter(({ condition }) => helpersReached(condition, functions).all.includes(name));
const candidates = Object.keys(RECORD_AWARE_HELPERS).filter((name) => functions[name] && reachedBy(name).length);

console.error(`Measuring ${targets.length} paths, ${candidates.length} helpers that see the record they guard.`);
const alone = {};
for (const name of candidates) alone[name] = await measure(`${name} alone`, withHelperConjunct(rulesText, name));

// One after another, most cells first; a helper that closes nothing more is left out.
const order = candidates.filter((name) => alone[name].closed.length).sort((a, b) => alone[b].closed.length - alone[a].closed.length || a.localeCompare(b));
const steps = [];
let stacked = rulesText;
let closedSoFar = new Set();
for (const name of order) {
  const text = withHelperConjunct(stacked, name);
  const result = await measure(`+ ${name}`, text);
  const now = new Set(result.closed.map(key));
  const added = [...now].filter((cell) => !closedSoFar.has(cell));
  if (!added.length) continue;
  steps.push({ name, added, total: now.size, movedA: result.movedA, opened: result.opened });
  stacked = text;
  closedSoFar = now;
}

// What is still open after the helpers: the allow statements that open it.
const allOpen = [];
for (const p of targets) for (const op of OPERATIONS) for (const kind of PERSON_KINDS) for (const column of openB(table.collections[p][op], kind)) allOpen.push({ path: p, op, kind, column });
const remaining = allOpen.filter((cell) => !closedSoFar.has(key(cell)));
const linesFor = (p, op) => statements.filter((statement) => statement.path === p && statement.ops.includes(op)).map(({ line }) => line);
const remainingLines = [...new Set(remaining.flatMap(({ path: p, op }) => linesFor(p, op)))].sort((a, b) => a - b);
const whole = await measure('the whole plan', withAllowConjunct(stacked, remainingLines));
const wholeClosed = new Set(whole.closed.map(key));
const stillOpen = allOpen.filter((cell) => !wholeClosed.has(key(cell)));

// ---- the page ----
const kinds = (cells) => [...new Set(cells.map(({ kind, column }) => `${kind.replace('rootAdministrator', 'root admin').replace('administrator', 'admin')}${column === 'districtBOther' ? ' (other)' : ''}`))].join(', ');
const stepOf = new Map();
steps.forEach(({ name, added }, index) => added.forEach((cell) => stepOf.set(cell, `${index + 1}. \`${name}\``)));
const lineStep = new Map(remainingLines.map((line) => [line, `rule, line ${line}`]));
const kindOf = (line) => (sorted[line] ? `${sorted[line].kind} (${sorted[line].branches})` : '');
const pathRows = targets.map((p) => {
  const cells = allOpen.filter((cell) => cell.path === p);
  return { path: p, scope: table.scopes[p], count: cells.length, cells };
}).sort((a, b) => b.count - a.count || a.path.localeCompare(b.path));

const lines = [];
const out = (line = '') => lines.push(line);
out('# The rules change, as a work list: what opens each district B cell, and the smallest change that closes it');
out();
out('**Date:** 2026-12-10. **Status:** a plan. Nothing here changes `firestore.rules`; it is what the rules change (priorities item 12, `docs/plans/2026-12-10-district-rules-enforcement-design.md`) will follow.');
out(`**Made by:** \`scripts/rules-change-worklist.mjs\`, in the Firestore emulator, from the isolation matrix's table (\`tests/rules/districtIsolationMatrix.expected.json\`; \`docs/plans/2026-12-10-rules-isolation-today.md\`) and the privacy lane's sort of every permission (${sortedNote}). Generated; regenerate, do not edit.`);
out();
out('## How it was made');
out();
out(`Every district B cell the matrix found open on a district's records (${allOpen.length} cells on ${targets.length} collection paths: the same sign-in carrying district B, and, for a student, a teacher and an administrator, a different person of district B) was traced to the allow statements that open it. The smallest change was then **measured**: the matrix was run ${runs} times against copies of the rules held in memory, each with a district check added in one more place, and every run was checked to leave every district A cell exactly as it is.`);
out();
out(`The check used for measuring is a stand-in, \`${STAND_IN}\`: every record in the matrix is district A's, so there it decides exactly as "the caller's district is the record's district" would. **It is not the check to ship.** Each step below names the real one, written with the design's three helpers:`);
out();
Object.entries(DESIGN_HELPERS).forEach(([name, what]) => out(`- \`${name}()\`: ${what}.`));
out();
out('A district check can be put **inside a helper** only where that helper sees the record it guards (the roster row, the class, the record itself). Helpers that see only the caller (`signedIn`, `teacher`, `rootAdmin`, `ownsStudent`) cannot carry it: those permissions get it **on the rule**.');
out();
out('## The result');
out();
out('| | Cells |');
out('| --- | ---: |');
out(`| District B cells open on a district's records today | ${allOpen.length} |`);
steps.forEach(({ name, added }, index) => out(`| Step ${index + 1}: inside \`${name}\` | ${added.length} |`));
out(`| Step ${steps.length + 1}: on the rule, ${remainingLines.length} allow statements | ${allOpen.length - closedSoFar.size - stillOpen.length} |`);
const ruleCells = allOpen.filter((cell) => !closedSoFar.has(key(cell)) && wholeClosed.has(key(cell)));
const ruleByKind = PERSON_KINDS.map((kind) => [kind, ruleCells.filter((cell) => cell.kind === kind).length]).filter(([, n]) => n);
out(`| ... of them, by who: ${ruleByKind.map(([kind, n]) => `${kind} ${n}`).join(', ')} | |`);
const rootOnlyLines = remainingLines.filter((line) => ruleCells.filter((cell) => linesFor(cell.path, cell.op).includes(line)).every((cell) => cell.kind === 'rootAdministrator'));
out(`| ... allow statements where step ${steps.length + 1} is needed for the root administrator alone | ${rootOnlyLines.length} |`);
out(`| **Still open after the whole plan** | **${stillOpen.length}** |`);
out(`| District A cells moved by any run | ${[...Object.values(alone), ...steps.map(({ movedA }) => ({ movedA })), whole].reduce((sum, { movedA }) => sum + movedA.length, 0)} |`);
out(`| Cells any run opened | ${[...Object.values(alone), whole].reduce((sum, { opened }) => sum + opened.length, 0)} |`);
out();
if (stillOpen.length) {
  out('**Still open after the whole plan** (the plan is incomplete for these):');
  stillOpen.forEach((cell) => out(`- ${cell.path} ${cell.op} by a ${cell.kind} (${cell.column})`));
  out();
}
out('## The steps, in order');
out();
out('Each helper was first measured alone (the cells it closes by itself), then the helpers were applied one after another, most cells first. A helper that closes nothing beyond the ones before it is left out.');
out();
out('| Step | Where | The record that carries the district | Alone | Added in order | Allow statements that reach it |');
out('| ---: | --- | --- | ---: | ---: | ---: |');
steps.forEach(({ name, added }, index) => out(`| ${index + 1} | inside \`${name}\` | ${RECORD_AWARE_HELPERS[name]} | ${alone[name].closed.length} | ${added.length} | ${reachedBy(name).length} |`));
out(`| ${steps.length + 1} | on the rule: \`&& recordInCallerDistrict()\` (or the roster row's district, under grades/{studentId}) | the record itself, or its parent | | ${allOpen.length - closedSoFar.size - stillOpen.length} | ${remainingLines.length} |`);
out();
const unused = candidates.filter((name) => !steps.some((step) => step.name === name));
if (unused.length) out(`Measured and left out (they close nothing the steps before them do not): ${unused.map((name) => `\`${name}\` (alone ${alone[name].closed.length})`).join(', ')}.`);
out();
out(`Step ${steps.length + 1}, the allow statements that need the check on the rule itself: ${remainingLines.map((line) => `${line}`).join(', ')} (\`firestore.rules\` line numbers at this commit). On ${rootOnlyLines.length} of them (${rootOnlyLines.join(', ')}) it is needed only because the root administrator's branch (\`rootAdmin()\`, which sees no record) lets district B's administrator in: how the administrator enters a district (decision Q4, the privacy lane's point 1) decides whether those carry the check on the rule or the administrator's entry carries it.`);
out();
out('## Every path, worst first');
out();
out('For each operation with a district B cell open: who ("(other)" is a different person of district B), the allow statements that open it (line: kind and branches from the privacy lane\'s sort), and the step that closes it.');
out();
for (const row of pathRows) {
  out(`### \`${row.path}\` (${row.count})`);
  out();
  out('| Operation | Open to, from district B | Allow statements | Closed by |');
  out('| --- | --- | --- | --- |');
  for (const op of OPERATIONS) {
    const cells = row.cells.filter((cell) => cell.op === op);
    if (!cells.length) continue;
    const opLines = linesFor(row.path, op);
    const by = [...new Set(cells.map((cell) => stepOf.get(key(cell)) ?? (wholeClosed.has(key(cell)) ? opLines.filter((line) => lineStep.has(line)).map((line) => lineStep.get(line)).join(', ') : 'STILL OPEN')))].join('; ');
    out(`| ${op} | ${kinds(cells)} | ${opLines.map((line) => `${line}${kindOf(line) ? `: ${kindOf(line)}` : ''}`).join('<br>')} | ${by} |`);
  }
  out();
}
const page = `${lines.join('\n')}\n`;
if (args.includes('--write')) {
  fs.writeFileSync(path.join(repoRoot, PAGE), page);
  console.error(`Wrote ${PAGE}.`);
} else {
  process.stdout.write(page);
}
if (stillOpen.length || whole.movedA.length) process.exit(1);
