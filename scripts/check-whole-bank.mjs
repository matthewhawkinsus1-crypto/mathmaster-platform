#!/usr/bin/env node
/**
 * THE WHOLE-BANK CHECK: every question in the repository, every version of it.
 *
 *   node scripts/check-whole-bank.mjs                     the full check (about two minutes)
 *   node scripts/check-whole-bank.mjs --mode ci           the CI-sized one
 *   node scripts/check-whole-bank.mjs --mode deep         more versions of the largest families
 *   node scripts/check-whole-bank.mjs --bank asvab,act    some banks only
 *   node scripts/check-whole-bank.mjs --out report.json   the findings as data
 *   node scripts/check-whole-bank.mjs --accept-keys       print every changed answer in full, then record them (keyRecord.mjs)
 *   node scripts/check-whole-bank.mjs --accept-keys --secure-read   the same, once the changed secure Test questions were read in their file
 *
 * What it looks for: an option the server marks right beside the key, a key the
 * server refuses, a key that is not the answer to its own question, a hint that
 * points the wrong way, a sum in a solution or hint that does not hold, a
 * doubled sign, an unbalanced bracket. See docs/platform/WHOLE_BANK_CHECK.md.
 *
 * Exit 1 on any fault not in scripts/whole-bank-known-faults.json, on a changed
 * answer nobody has accepted, or when a question could not be checked.
 * Reads the repository's own files. Writes only --out and, with --accept-keys,
 * scripts/whole-bank-key-record.json. It never prints a
 * secure Test's words or numbers, nor which one has a fault.
 */
import './lib/operatorLoadGuard.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { acceptedRecord, compareRecord, publicRow, readingsFor, recordFor, workedRows } from './lib/wholeBank/keyRecord.mjs';
import { MODES, ROOT, errorLine, faultKey, faultLine, isNote, pathBanks, runWholeBank, summarize } from './lib/wholeBank/run.mjs';

if (process.argv.includes('--help')) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].split('\n').slice(2).map((line) => line.replace(/^ \* ?/, '')).join('\n')); process.exit(0); }
const argOf = (name) => { const index = process.argv.indexOf(name); return index >= 0 ? process.argv[index + 1] : null; };
const mode = argOf('--mode') || 'standard';
if (!MODES[mode]) { console.error(`--mode is one of ${Object.keys(MODES).join(', ')}`); process.exit(2); }
const only = argOf('--bank')?.split(',') || null;
const out = argOf('--out');
const accept = process.argv.includes('--accept-keys');
if (accept && process.env.CI) { console.error('--accept-keys says a person read the answers: it does not run in CI.'); process.exit(2); }
if (accept && only) { console.error('--accept-keys writes the whole record: run it without --bank.'); process.exit(2); }

const RECORD = path.join(ROOT, 'scripts/whole-bank-key-record.json');
const KNOWN = path.join(ROOT, 'scripts/whole-bank-known-faults.json');
const readJson = (file, fallback) => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch (error) { if (error.code === 'ENOENT') return fallback; throw error; } };

const run = await runWholeBank({ mode, only });
const summary = summarize(run);
const known = new Map(readJson(KNOWN, { faults: [] }).faults.map((entry) => [entry.fault, entry]));
// Drafts nobody is served are reported, never failed on.
const notes = run.faults.filter(isNote);
const live = run.faults.filter((fault) => fault.bank !== 'drafts' && !isNote(fault));
const fresh = live.filter((fault) => !known.has(faultKey(fault)));
const shown = new Set(live.map(faultKey));
const cleared = only ? [] : [...known.keys()].filter((key) => !shown.has(key));

const banks = pathBanks();
const now = recordFor(banks);
const record = readJson(RECORD, {});
const inScope = (key) => !only || only.includes(key.split('/')[0]);
const difference = compareRecord(record, now, workedRows(run.rows));
const unread = [...difference.changed, ...difference.added].filter(inScope);

console.log(`Whole-bank check (${mode}): ${run.rows.length} question rows, ${Math.round(run.ms / 1000)} s in ${run.threads} processes`);
for (const [name, bank] of Object.entries(summary.banks)) {
  console.log(`  ${name.padEnd(19)} ${String(bank.questions).padStart(5)} questions  ${String(bank.versions).padStart(8)} versions (${bank.everyVersion} rows in full, ${bank.sampled} sampled)  ${String(bank.optionsMarked).padStart(6)} options and ${String(bank.typedKeys + bank.toolWorks + bank.familyKeys).padStart(5)} keys marked  ${String(bank.claims).padStart(7)} sums  ${bank.faulty} with a fault`);
}
console.log(`Faults: ${live.length} (${live.length - fresh.length} known, ${fresh.length} new). In drafts nobody is served: ${run.faults.filter((fault) => fault.bank === 'drafts' && !isNote(fault)).length}. Notes: ${notes.length}.`);
for (const [kind, byBank] of Object.entries(summary.kinds)) console.log(`  ${kind}: ${Object.entries(byBank).map(([bank, count]) => `${bank} ${count}`).join(', ')}`);
for (const fault of [...new Map(fresh.map((entry) => [`${faultKey(entry)}${entry.detail}`, entry])).values()].slice(0, 60)) console.log(`NEW  ${faultLine(fault)}`);
if (cleared.length) console.log(`${cleared.length} known faults did not show in this run. If a fix has landed, take them off the list:\n${cleared.slice(0, 40).map((key) => `  ${key}`).join('\n')}`);
run.errors.slice(0, 10).forEach((entry) => console.log(`COULD NOT CHECK  ${errorLine(entry)}`));

const readings = readingsFor(banks, unread);
const listed = accept ? readings : readings.slice(0, 40);
if (unread.length) {
  console.log(`\n${unread.length} questions whose answer no rule can work out are new or changed since the record. Read each answer:`);
  for (const { key, text, file } of listed) console.log(file ? `  ${publicRow(key)}${process.env.CI ? '' : `: open ${file} and read it`}` : `  ${key}\n    ${text}`);
  if (listed.length < unread.length) console.log(`  ... and ${unread.length - listed.length} more. --accept-keys prints them all.`);
}
// A changed answer a rule worked out needs no reader to pass, but it is recorded too, so it is printed too.
if (accept) {
  const every = compareRecord(record, now);
  const worked = readingsFor(banks, [...every.changed, ...every.added].filter((key) => !unread.includes(key)));
  if (worked.length) console.log(`\n${worked.length} more changed, and a rule worked each answer out and found it right:`);
  for (const { key, text } of worked) if (text) console.log(`  ${key}\n    ${text}`);
}
let unaccepted = unread.length;
if (accept && (fresh.some((fault) => fault.place === 'key') || run.errors.length)) console.log('\nThe record is not written while a key is wrong or a question could not be checked.');
else if (accept) {
  // Only what was printed above, and a secure Test's questions only when somebody says they read them.
  const shown = listed.filter((reading) => !reading.file || process.argv.includes('--secure-read')).map((reading) => reading.key);
  const { next, held } = acceptedRecord({ record, now, unread, shown });
  unaccepted = held.length;
  writeFileSync(RECORD, `${JSON.stringify(Object.fromEntries(Object.entries(next).sort(([a], [b]) => (a < b ? -1 : 1))), null, 0).replace(/,"/g, ',\n"').replace(/^\{/, '{\n').replace(/\}$/, '\n}')}\n`);
  console.log(`\nRecord written: ${Object.keys(next).length} rows. ${shown.length} answers read and recorded; ${difference.gone.length} rows gone.`);
  if (held.length) console.log(`${held.length} secure Test questions changed and are NOT recorded: they are never printed. Open each file named above, read them, then run this again with --secure-read.`);
}
if (out) writeFileSync(out, `${JSON.stringify({ mode, summary, faults: run.faults, errors: run.errors }, null, 1)}\n`);
process.exit(fresh.length || run.errors.length || unaccepted ? 1 : 0);
