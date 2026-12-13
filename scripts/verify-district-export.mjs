#!/usr/bin/env node
/*
 * Read an export back: is this directory a whole, unchanged export?
 *
 *   node scripts/verify-district-export.mjs <export-directory>
 *
 * Checks the manifest's checksums and counts against the files
 * (scripts/lib/districtExportVerify.mjs). Reads files only: it never touches
 * a database. Exit 0 when the export is whole, 1 when it is not.
 */
import './lib/operatorLoadGuard.mjs';
import { verifyDistrictExport } from './lib/districtExportVerify.mjs';

const directories = process.argv.slice(2);
if (directories.length !== 1 || directories[0].startsWith('--')) {
  console.error('Give one export directory: node scripts/verify-district-export.mjs <export-directory>');
  process.exit(2);
}
const result = verifyDistrictExport(directories[0]);
if (result.manifest) {
  const { manifest } = result;
  console.log(`Export of district "${manifest.district}" from project "${manifest.project}", finished ${manifest.completedAt}.`);
  console.log(`Records matched to the district by: ${manifest.ownership}.`);
  console.log(`Checked ${result.checked.files} files, ${result.checked.documents} records, ${result.checked.bytes} bytes.`);
}
if (!result.ok) {
  console.error('\nTHIS EXPORT DOES NOT VERIFY:');
  result.problems.forEach((problem) => console.error(`  ${problem}`));
  process.exit(1);
}
if (!result.manifest.complete) {
  console.log('\nThe files match the manifest, but the export itself says it is NOT COMPLETE:');
  result.manifest.incompleteBecause.forEach((reason) => console.log(`  ${reason}`));
  process.exit(1);
}
console.log('\nVerified: every file matches the manifest, and the export is complete.');
