#!/usr/bin/env node
/*
 * Measure the callable isolation baseline in the emulators and compare it
 * with the checked-in table tests/integration/callableIsolation/callableIsolation.expected.json.
 *
 *   npx firebase emulators:exec --only firestore,auth --project demo-callable-isolation \
 *     --config tests/integration/callableIsolation/firebase.json \
 *     "node --import ./tests/integration/support/emulatorTransactions.mjs scripts/generate-callable-isolation.mjs [--write]"
 *
 * Dry by default: prints the summary and every difference (exit 1 if any).
 * --write updates the table, the pinned table of what each refused call
 * touched before refusing (touchedBeforeRefusing.expected.json) and that
 * table's generated part of docs/plans/2026-12-11-touched-before-refusing.md. The emulators only: the harness refuses to load
 * without both emulator hosts and a demo- project id, and refuses every
 * outside call.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
if (args.some((arg) => arg !== '--write')) {
  console.error('The only argument is --write.');
  process.exit(2);
}
await import('../tests/integration/callableIsolation/networkGuard.mjs');
const { CALLABLES } = await import('../tests/integration/callableIsolation/callableIsolationCases.mjs');
const { TABLE_FILE, summarize, summaryLines, tableDifferences, tableOf } = await import('../tests/integration/callableIsolation/callableIsolationTable.mjs');
const { runCallableIsolation } = await import('../tests/integration/callableIsolation/callableIsolationRunner.mjs');
const { TOUCH_DOC } = await import('./lib/touchedBeforeRefusingDoc.mjs');
const {
  TOUCH_FILE, spliceDoc, touchDocSection, touchImprovements, touchRegressions, touchTableOf,
} = await import('../tests/integration/callableIsolation/touchedBeforeRefusing.mjs');

const run = await runCallableIsolation({ cases: CALLABLES, onCallable: (name, ms) => console.error(`  ${name}: ${ms} ms`) });
const measured = tableOf({ measured: run, cases: CALLABLES });
const file = path.join(repoRoot, TABLE_FILE);
const current = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { callables: {} };
const differences = tableDifferences(current, measured);
// What each refused call touched before refusing (touchedBeforeRefusing.mjs), pinned beside the table, and the
// generated part of its doc.
const touches = touchTableOf({ touches: run.touches, callables: measured.callables });
const touchFile = path.join(repoRoot, TOUCH_FILE);
const pinnedTouches = fs.existsSync(touchFile) ? JSON.parse(fs.readFileSync(touchFile, 'utf8')) : { callables: {} };
const worse = touchRegressions(pinnedTouches, touches);
const better = touchImprovements(pinnedTouches, touches);
console.log(summaryLines(summarize(measured)).join('\n'));
if (args.includes('--write')) {
  fs.writeFileSync(file, `${JSON.stringify(measured, null, 2)}\n`);
  fs.writeFileSync(touchFile, `${JSON.stringify(touches, null, 2)}\n`);
  const docFile = path.join(repoRoot, TOUCH_DOC);
  fs.writeFileSync(docFile, spliceDoc(fs.readFileSync(docFile, 'utf8'), touchDocSection(touches)));
  console.log(`\nWrote ${TABLE_FILE} (${differences.length} differences), ${TOUCH_FILE} (${worse.length} worse, ${better.length} better) and ${TOUCH_DOC}.`);
} else if (differences.length || worse.length || better.length) {
  if (differences.length) console.log(`\n${differences.length} differences:\n  ${differences.join('\n  ')}`);
  if (worse.length) console.log(`\nTouched more before refusing (${worse.length}):\n  ${worse.join('\n  ')}`);
  if (better.length) console.log(`\nTouched less before refusing (${better.length}):\n  ${better.join('\n  ')}`);
  process.exit(1);
} else {
  console.log(`\n${TABLE_FILE} and ${TOUCH_FILE} match.`);
}
