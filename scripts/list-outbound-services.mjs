#!/usr/bin/env node
// List every outside service the program code names. READ-ONLY: it reads the
// checkout and prints; it writes nothing and contacts nothing.
//
//   node scripts/list-outbound-services.mjs            the report, as Markdown
//   node scripts/list-outbound-services.mjs --json     the same, as JSON
//   node scripts/list-outbound-services.mjs --check    exit 1 if any address is unclassified
//
// The catalogue of services and the scanning are in scripts/lib/outboundServices.mjs.
// What data each service receives is written by hand, with file and line, in
// docs/commercial/subprocessors-and-data-flows.md.

import './lib/operatorLoadGuard.mjs';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { declaredSecretNames, programFiles, renderMarkdown, scanRepository } from './lib/outboundServices.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));

const headCommit = () => {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: repoRoot, encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
};

// A district's own systems are recognised from its profile, read through the
// profile module like every other program (tests/platform/districtNameGuard.test.mjs).
const scan = scanRepository(repoRoot, { profiles: { current: resolveDistrictProfile() } });
const backendTexts = Object.fromEntries(
  programFiles(repoRoot, ['functions', 'functions-path-admin'])
    .filter((file) => /\.(?:js|mjs|cjs)$/.test(file))
    .map((file) => [file, readFileSync(join(repoRoot, file), 'utf8')]),
);
const secretNames = declaredSecretNames(backendTexts);

if (args.has('--json')) {
  process.stdout.write(`${JSON.stringify({ commit: headCommit(), ...scan, secretNames }, null, 2)}\n`);
} else {
  process.stdout.write(renderMarkdown(scan, { commit: headCommit(), date: new Date().toISOString().slice(0, 10), secretNames }));
}

if (args.has('--check') && scan.unclassified.length) {
  process.stderr.write(`\n${scan.unclassified.length} outside address(es) are not classified. Add each to SERVICE_CATALOGUE in scripts/lib/outboundServices.mjs and to docs/commercial/subprocessors-and-data-flows.md.\n`);
  process.exitCode = 1;
}
