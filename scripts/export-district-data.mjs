#!/usr/bin/env node
/*
 * Export every record of ONE district to files (priorities item 25).
 *
 *   node scripts/export-district-data.mjs --district <id> --assume-single-district
 *       # DRY RUN: prints what would be read and what would be left out. Reads nothing.
 *
 *   node scripts/export-district-data.mjs --district <id> --assume-single-district \
 *        --execute --project <project-id> --out <new-directory> [--operator "<your name>"]
 *       # reads the database (never writes to it) and writes the export
 *
 * WITHOUT --execute NOTHING IS READ OR WRITTEN. --execute needs --project and
 * --out typed out: neither has a default. The directory must be new or empty.
 *
 * --assume-single-district: no record says which district it belongs to yet,
 * so until the backfill this says "every record of a district's collection is
 * this district's". It is only accepted for the current district, and the
 * manifest records that it was assumed. Without it, only records whose
 * `district` field names the district are taken.
 *
 * Afterwards: node scripts/verify-district-export.mjs <directory>
 * What the files are and what they do not hold: docs/commercial/data-export-and-deletion.md
 */
import './lib/operatorLoadGuard.mjs';
import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { expectedWithoutDistrictLines, exportDistrictData } from './lib/districtExport.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--execute', '--assume-single-district'],
  values: ['--district', '--project', '--out', '--operator'],
});
const execute = args.flags.has('--execute');
const district = args.values['--district'] ?? '';
const project = args.values['--project'] ?? '';
const outDir = args.values['--out'] ?? '';
const problems = [...args.problems];
// Findings 10 and 11: what this writes names students and staff; private, and never inside the repository.
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
if (!district) problems.push('--district <id> is needed, typed out: the export is of ONE district.');
if (execute && !project) problems.push('--execute needs --project <project-id>, typed out.');
if (execute && !outDir) problems.push('--execute needs --out <new-directory>, typed out.');
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/export-district-data.mjs for the two forms of this command.');
  process.exit(2);
}

try {
  const opened = execute ? openDatabase(project) : { db: null, emulator: '' };
  const result = await exportDistrictData({
    db: opened.db, district, project, outDir, execute,
    assumeSingleDistrict: args.flags.has('--assume-single-district'),
    currentDistrictId: resolveDistrictProfile().id,
    operator: [args.values['--operator'], machineUser()].filter(Boolean).join(' / '),
    tool: toolVersion('scripts/export-district-data.mjs'),
    backend: execute ? (opened.emulator ? 'emulator' : 'live') : null,
  });
  if (!result.executed) {
    const { plan } = result;
    console.log(`DRY RUN. Export of district "${plan.district}".\n`);
    console.log(`How records are matched to the district: ${plan.ownership}.`);
    console.log(`  ${plan.ownershipNote}\n`);
    console.log(`Would read ${plan.collectionsToRead} top-level collections (${plan.collectionPathsToRead} collection paths with their known subcollections):`);
    plan.read.forEach((entry) => console.log(`  ${entry.collection}${entry.documents ? ` [only: ${entry.documents.join(', ')}]` : ''}${entry.subcollections.length ? `  (+ ${entry.subcollections.map((name) => name.split('/').slice(1).join('/')).join(', ')})` : ''}`));
    console.log(`\nWould NOT read ${plan.skipped.length} (the platform's own):`);
    plan.skipped.forEach((entry) => console.log(`  ${entry.collection}${entry.document ? `/${entry.document}` : ''}: ${entry.detail || entry.reason}`));
    console.log('\nNot in any export of this kind:');
    plan.notCovered.forEach((entry) => console.log(`  ${entry.what}`));
    console.log('\nDry run: nothing was read or written. Add --execute --project <project-id> --out <new-directory> to export.');
  } else {
    const { manifest } = result;
    console.log(`Exported district "${manifest.district}" from project "${manifest.project}" to ${outDir}`);
    console.log(`  ${manifest.totals.documents} records in ${manifest.totals.collections} collection files, ${manifest.totals.bytes} bytes.`);
    manifest.warnings.forEach((warning) => console.log(`  Note: ${warning}`));
    expectedWithoutDistrictLines(manifest).forEach((line) => console.log(`  Not this district's, and not against completeness: ${line}`));
    if (!manifest.complete) {
      console.error('\nTHIS EXPORT IS NOT COMPLETE:');
      manifest.incompleteBecause.forEach((reason) => console.error(`  ${reason}`));
      console.error('The files that were written are good, but they cannot be called all of the district\'s data, and a purge will refuse this export.');
      process.exit(1);
    }
    console.log(`\nComplete. Check it with: node scripts/verify-district-export.mjs ${outDir}`);
  }
} catch (error) {
  console.error(`Stopped: ${error.message}`);
  process.exit(1);
}
