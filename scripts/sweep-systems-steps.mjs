#!/usr/bin/env node
/*
 * Drive every substitution and elimination item in teacher-import-jsons —
 * and the versions its Question Family slots generate — through every step,
 * with right answers, headlessly (scripts/lib/systemsStepSweep.mjs). Lists
 * every route that cannot reach Verify or Submit.
 *
 *   node scripts/sweep-systems-steps.mjs [--seats 40] [--json]
 *
 * Read only. Exit code 1 on any finding. The pull-request suite runs a fixed
 * slice of it (tests/platform/systemsStepSweep.test.mjs).
 */
import './lib/operatorLoadGuard.mjs';
import { runSystemsStepSweep } from './lib/systemsStepSweep.mjs';

const args = process.argv.slice(2);
const seatsAt = args.indexOf('--seats');
const seats = seatsAt >= 0 ? Math.max(1, Number(args[seatsAt + 1]) || 1) : 40;
const asJson = args.includes('--json');

if (import.meta.url === `file://${process.argv[1]}`) {
  const report = runSystemsStepSweep({ seats });
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`${report.items} algebraic systems items (${seats} seat(s) per family slot), ${report.routes} routes, ${report.skipped.length} without a back-substitution.`);
    for (const result of report.stuck) {
      console.log(`\n${result.id}\n  ${result.equations.join('  ;  ')} (${result.method})`);
      for (const finding of result.findings) console.log(`  - [${finding.route}] ${finding.step}: ${finding.equation}  ->  ${finding.written ?? ''}  (${finding.shape ?? ''}) ${finding.reason}`);
    }
    console.log(`\n${report.stuck.length} item(s) with a route that cannot reach Verify or Submit.`);
  }
  if (report.stuck.length) process.exitCode = 1;
}
