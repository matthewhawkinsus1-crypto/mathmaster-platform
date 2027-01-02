#!/usr/bin/env node
/**
 * THE GRADER MASS TEST (tests/platform/helpers/graderMassTest; docs/architecture/GRADER_MASS_TEST.md).
 *
 * Every typed box of every lesson item, every typed field of every My Math
 * Path and CCMR bank and of every secure test, and the tool boxes (Step
 * Algebra, systems, Solver Race, Graph the Line, the single-box kinds), answered in every spelling class a student really
 * types (variants.mjs), through every grader that reads such a box, with each
 * verdict held to an independent reading of the answer.
 *
 *   node tests/platform/helpers/graderMassTest/cli.mjs                       everything, one process
 *   node tests/platform/helpers/graderMassTest/cli.mjs --corpus lessons      one corpus (lessons | banks | secure | stepAlgebra |
 *                                                            systems | solverRace | lineGraph | scalar)
 *   node tests/platform/helpers/graderMassTest/cli.mjs --shard 0/4 --out s0.json
 *                                                            one of four shards (run four side by side)
 *   node tests/platform/helpers/graderMassTest/cli.mjs --merge s0.json s1.json ... --out all.json --markdown findings.md
 *                                                            fold shards into one report
 *   --limit N      only the first N boxes of each corpus (a quick look)
 *   --slow-ms N    what one verdict may take before it is a finding (500)
 *
 * It always exits 0 unless a grader threw or a verdict was slower than
 * --slow-ms: what it finds is a table for people to rule on, cause by cause,
 * not a gate. The gate is tests/platform/graderMassTest.test.mjs, which holds
 * a fixed slice to the causes listed in tests/platform/helpers/graderMassTest/known.json.
 *
 * Read only: it writes only --out and --markdown.
 */
import '../../../../scripts/lib/operatorLoadGuard.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { findingsMarkdown } from './report.mjs';
import { mergeResults, runMassTest } from './run.mjs';

const argOf = (name, fallback = null) => {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
};
const out = argOf('--out');
const markdown = argOf('--markdown');

let result;
if (process.argv.includes('--merge')) {
  const files = [];
  for (let at = process.argv.indexOf('--merge') + 1; at < process.argv.length && !process.argv[at].startsWith('--'); at += 1) files.push(process.argv[at]);
  result = mergeResults(files.map((file) => JSON.parse(readFileSync(file, 'utf8'))));
} else {
  const [index, of] = (argOf('--shard', '0/1')).split('/').map(Number);
  const one = await runMassTest({
    corpora: argOf('--corpus') ? argOf('--corpus').split(',') : undefined,
    shard: { index, of },
    limit: argOf('--limit') ? Number(argOf('--limit')) : Infinity,
    slowMs: Number(argOf('--slow-ms', '500')) || 500,
  });
  result = of === 1 ? mergeResults([one]) : one;
}

const { counts } = result;
console.log(`grader mass test: ${counts.boxes} boxes (${counts.boxesWithVariants} with variants), ${counts.variants} variants, ${counts.graderCalls} verdicts, ${Math.round(result.ms / 1000)} s`);
console.log(`  right ${counts.byExpect.right}, wrong ${counts.byExpect.wrong}, open ${counts.byExpect.open}; dropped as unconfirmed ${counts.dropped}; wrong-box pairs ${counts.wrongBoxPairs}`);
const byType = {};
for (const cause of result.causes) byType[cause.type] = (byType[cause.type] || 0) + cause.count;
console.log(`  findings by type: ${JSON.stringify(byType)} in ${result.causes.length} causes`);
for (const [name, slot] of Object.entries(result.timing)) console.log(`  ${name}: ${slot.calls} calls, mean ${slot.meanMs} ms, slowest ${slot.slowestMs} ms`);
if (out) { writeFileSync(out, `${JSON.stringify(result, null, 1)}\n`); console.log(`wrote ${out}`); }
if (markdown) { writeFileSync(markdown, findingsMarkdown(result)); console.log(`wrote ${markdown}`); }
process.exit(result.slow.length || result.causes.some((cause) => cause.type === 'threw') ? 1 : 0);
