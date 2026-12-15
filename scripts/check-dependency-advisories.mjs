#!/usr/bin/env node
/*
 * The nightly dependency check (.github/workflows/dependency-advisories-nightly.yml).
 *
 *   node scripts/check-dependency-advisories.mjs
 *
 * Runs `npm audit --omit=dev --json` in each root of scripts/lib/dependencyAdvisories.mjs
 * (it reads the lockfile; nothing is installed or changed) and fails when a
 * root has more high or critical advisories than
 * scripts/dependency-advisories-baseline.json records. Exit 0: at or below
 * the record. Exit 1: above it, or a root missing from the record. Exit 2: npm
 * audit could not report (no registry): a night that could not look fails.
 */
import './lib/operatorLoadGuard.mjs';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ADVISORY_ROOTS, compareToBaseline, countsFromAudit } from './lib/dependencyAdvisories.mjs';

const repo = process.cwd();
const baseline = JSON.parse(readFileSync(path.join(repo, 'scripts/dependency-advisories-baseline.json'), 'utf8'));

const measured = {};
for (const root of ADVISORY_ROOTS) {
  // npm audit exits 1 whenever it finds any advisory, so its exit code says nothing here: its report does.
  const run = spawnSync('npm', ['audit', '--omit=dev', '--json'], { cwd: path.join(repo, root), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  try {
    measured[root] = countsFromAudit(JSON.parse(run.stdout || '{}'));
  } catch (error) {
    console.error(`${root}: ${error.message}`);
    if (run.stderr) console.error(run.stderr.trim());
    process.exit(2);
  }
  const counts = measured[root];
  console.log(`${root}: critical ${counts.critical}, high ${counts.high}, moderate ${counts.moderate}, low ${counts.low}`);
}

const result = compareToBaseline(measured, baseline);
for (const { root, severity, now, was } of result.reduced) console.log(`${root}: ${severity} is ${now}, below the record of ${was}. Lower the record in scripts/dependency-advisories-baseline.json.`);
for (const root of result.missing) console.error(`${root} is measured but has no record in scripts/dependency-advisories-baseline.json.`);
for (const root of result.unmeasured) console.error(`${root} is recorded but was not measured.`);
for (const { root, severity, now, was } of result.over) console.error(`${root}: ${now} ${severity} advisories, above the record of ${was}. Run \`npm audit --omit=dev\` in ${root} to see which.`);
if (!result.ok) process.exit(1);
console.log('Dependency advisories: at or below the record.');
