/*
 * HOW LONG THE SHORT EXPLANATIONS ARE, AND WHICH ARE TOO LONG
 * (scripts/lib/writingStandard.mjs).
 *
 *   npm run check:writing              each kind: how many, how many too long;
 *                                      then any too-long text not on the list
 *   npm run check:writing -- --shrink  bring the list up to date after a text
 *                                      was shortened (it never lets one grow)
 *
 * Exit 1 when the list and the texts disagree, as the test does.
 */
import './lib/operatorLoadGuard.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { faultInWords } from './lib/writingStandard.mjs';
import { LONG_LIST_FILE, allExplanations, compareWithList, listContents, listedEntries, longExplanations } from './lib/writingStandardSurvey.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const listFile = join(root, LONG_LIST_FILE);
const explanations = allExplanations(root);
const long = longExplanations(explanations);

const row = (name, all, over) => console.log(`${name.padEnd(22)}${String(all).padStart(8)}${String(over).padStart(12)}`);
row('kind, written by', 'shown', 'too long');
const names = [...new Set(explanations.map((entry) => `${entry.kind}, ${entry.from}`))].sort();
for (const name of names) {
  const mine = (entry) => `${entry.kind}, ${entry.from}` === name;
  row(name, explanations.filter(mine).length, new Set(long.filter(mine).map((entry) => entry.key)).size);
}
console.log('("shown" counts every place; "too long" counts each different text once.)');

const contents = readFileSync(listFile, 'utf8');
let listed = listedEntries(contents);
let { fresh, gone } = compareWithList(long, listed);
if (process.argv.includes('--shrink') && gone.length) {
  if (fresh.length) console.log('\nThe list is not changed while a text below is too long.');
  else {
    console.log(`\nBrought up to date: ${gone.length} lines of the list.`);
    writeFileSync(listFile, listContents(long, contents));
    listed = listedEntries(readFileSync(listFile, 'utf8'));
    gone = [];
  }
}
for (const entry of fresh) {
  console.log(`\nTOO LONG  ${entry.file} ${entry.question}, ${entry.kind}: ${entry.faults.map(faultInWords).join('; ')}\n  ${entry.text.replace(/\n/g, '\n  ')}`);
}
if (gone.length) console.log(`\n${gone.length} on the list are shorter now, or gone. Run: npm run check:writing -- --shrink`);
if (fresh.length || gone.length) process.exitCode = 1;
else console.log(`\nEvery text over a limit is on the list (${listed.length} lines).`);
