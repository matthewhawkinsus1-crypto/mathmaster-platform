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
 * --write updates the table. The emulators only: the harness refuses to load
 * without both emulator hosts and a demo- project id, and refuses every
 * outside call.
 */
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

const measured = tableOf({ measured: await runCallableIsolation({ cases: CALLABLES, onCallable: (name, ms) => console.error(`  ${name}: ${ms} ms`) }), cases: CALLABLES });
const file = path.join(repoRoot, TABLE_FILE);
const current = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { callables: {} };
const differences = tableDifferences(current, measured);
console.log(summaryLines(summarize(measured)).join('\n'));
if (args.includes('--write')) {
  fs.writeFileSync(file, `${JSON.stringify(measured, null, 2)}\n`);
  console.log(`\nWrote ${TABLE_FILE} (${differences.length} differences).`);
} else if (differences.length) {
  console.log(`\n${differences.length} differences:\n  ${differences.join('\n  ')}`);
  process.exit(1);
} else {
  console.log(`\n${TABLE_FILE} matches.`);
}
