// READING AN EXPORT BACK (priorities item 25): is this directory a whole,
// unchanged export of one district?
//
//   verifyDistrictExport(directory) -> { ok, problems, manifest, checked }
//
// It checks, and says every way the directory falls short:
//   - there is a manifest of a kind and schema version this code knows, and
//     its own checksum still matches (it was not edited after the export);
//   - every file the manifest lists is there, with the same bytes (checksum),
//     the same size and the same number of records;
//   - every line is one record, in the collection its file is for, and no
//     record appears twice;
//   - there is no file the manifest does not list;
//   - the totals add up.
//
// It reads files only. It never touches a database. The purge
// (districtPurge.mjs) refuses to start without a clean answer from this.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import {
  DISTRICT_EXPORT_KIND, DISTRICT_EXPORT_SCHEMA_VERSION, EXPORT_COLLECTIONS_DIR, EXPORT_MANIFEST_FILE, OWNERSHIP_MODES,
  collectionPathOf, exportFileFor, manifestChecksum,
} from './districtExport.mjs';

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isCount = (value) => Number.isInteger(value) && value >= 0;

/** Every file under a directory, as paths relative to it with forward slashes, sorted. */
const filesUnder = (directory, prefix = '') => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
  return entry.isDirectory() ? filesUnder(path.join(directory, entry.name), relative) : [relative];
}).sort();

/** The records of one export file: [{ path, id, createTime, updateTime, data }], with each line's text. Throws on a line that is not a record. */
/** A collection path as the export writes it: collection names (letters, digits, _ and -), joined by "/". */
const COLLECTION_NAME = /^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/;

export const readExportFile = (file) => {
  const text = fs.readFileSync(file, 'utf8');
  if (text !== '' && !text.endsWith('\n')) throw new Error('the file does not end with a complete line (it was cut off)');
  return text.split('\n').slice(0, -1).map((line, index) => {
    let record;
    try {
      record = JSON.parse(line);
    } catch {
      throw new Error(`line ${index + 1} is not JSON`);
    }
    if (!isRecord(record) || typeof record.path !== 'string' || typeof record.id !== 'string' || !isRecord(record.data)) throw new Error(`line ${index + 1} is not an exported record`);
    return { ...record, line };
  });
};

export const readExportManifest = (directory) => JSON.parse(fs.readFileSync(path.join(directory, EXPORT_MANIFEST_FILE), 'utf8'));

export const verifyDistrictExport = (directory) => {
  const problems = [];
  const say = (message) => problems.push(message);
  const checked = { files: 0, documents: 0, bytes: 0 };
  if (!directory || !fs.existsSync(directory) || !fs.statSync(directory).isDirectory()) return { ok: false, problems: [`"${directory}" is not a directory.`], manifest: null, checked };
  if (!fs.existsSync(path.join(directory, EXPORT_MANIFEST_FILE))) {
    return { ok: false, problems: [`There is no ${EXPORT_MANIFEST_FILE}. The manifest is written last, so this export did not finish (or this is not an export).`], manifest: null, checked };
  }
  let manifest;
  try {
    manifest = readExportManifest(directory);
  } catch (error) {
    return { ok: false, problems: [`${EXPORT_MANIFEST_FILE} cannot be read: ${error.message}`], manifest: null, checked };
  }
  if (!isRecord(manifest) || manifest.kind !== DISTRICT_EXPORT_KIND) return { ok: false, problems: [`${EXPORT_MANIFEST_FILE} is not a district export's manifest.`], manifest: null, checked };
  if (manifest.schemaVersion !== DISTRICT_EXPORT_SCHEMA_VERSION) {
    return { ok: false, problems: [`The export is schema version ${manifest.schemaVersion}; this code reads version ${DISTRICT_EXPORT_SCHEMA_VERSION}.`], manifest, checked };
  }
  if (manifest.manifestSha256 !== manifestChecksum(manifest)) say('The manifest was changed after the export: its own checksum no longer matches.');
  if (typeof manifest.district !== 'string' || manifest.district === '') say('The manifest does not name a district.');
  if (typeof manifest.project !== 'string' || manifest.project === '') say('The manifest does not name the project it was exported from.');
  if (!Object.values(OWNERSHIP_MODES).includes(manifest.ownership)) say('The manifest does not say how records were matched to the district.');
  if ((manifest.ownership === OWNERSHIP_MODES.ASSUMED_SINGLE_DISTRICT) !== (manifest.assumeSingleDistrict === true)) say('The manifest contradicts itself about whether one district was assumed.');
  if (typeof manifest.complete !== 'boolean') say('The manifest does not say whether the export is complete.');
  if (!Array.isArray(manifest.collections) || !Array.isArray(manifest.skipped) || !isRecord(manifest.totals)) {
    say('The manifest has no list of collections, no list of what was skipped, or no totals.');
    return { ok: false, problems, manifest, checked };
  }

  const listed = new Set();
  manifest.collections.forEach((entry) => {
    const name = isRecord(entry) && typeof entry.collection === 'string' ? entry.collection : '';
    if (!name || !isCount(entry.documents) || !isCount(entry.bytes) || typeof entry.sha256 !== 'string') {
      say(`A collection entry of the manifest is malformed: ${JSON.stringify(entry)}.`);
      return;
    }
    // A collection name, segment by segment, never a way out of the export's directory (operator tools safety audit, finding 13).
    if (!COLLECTION_NAME.test(name)) {
      say(`"${name}" is not a collection name the export writes: nothing is read from it.`);
      return;
    }
    if (entry.file !== exportFileFor(name)) say(`${name}: the manifest names the file "${entry.file}", which is not where that collection is written.`);
    if (listed.has(name)) say(`${name}: listed twice in the manifest.`);
    listed.add(name);
    const file = path.join(directory, exportFileFor(name));
    if (!fs.existsSync(file)) {
      say(`${name}: the file ${exportFileFor(name)} is missing.`);
      return;
    }
    const bytes = fs.readFileSync(file);
    checked.files += 1;
    checked.bytes += bytes.length;
    if (bytes.length !== entry.bytes) say(`${name}: the file is ${bytes.length} bytes; the manifest says ${entry.bytes}.`);
    if (createHash('sha256').update(bytes).digest('hex') !== entry.sha256) say(`${name}: the file's checksum does not match the manifest. The file was changed or damaged.`);
    let records;
    try {
      records = readExportFile(file);
    } catch (error) {
      say(`${name}: ${error.message}.`);
      return;
    }
    checked.documents += records.length;
    if (records.length !== entry.documents) say(`${name}: the file holds ${records.length} record(s); the manifest says ${entry.documents}.`);
    const seen = new Set();
    records.forEach((record) => {
      if (collectionPathOf(record.path) !== name || record.path.split('/').length % 2 !== 0) say(`${name}: the record "${record.path}" does not belong in this file.`);
      if (record.path.split('/').at(-1) !== record.id) say(`${name}: the record "${record.path}" has the id "${record.id}".`);
      if (seen.has(record.path)) say(`${name}: the record "${record.path}" appears twice.`);
      seen.add(record.path);
    });
  });

  const collectionsDirectory = path.join(directory, EXPORT_COLLECTIONS_DIR);
  const expectedFiles = new Set([...listed].map(exportFileFor));
  const present = fs.existsSync(collectionsDirectory) ? filesUnder(collectionsDirectory, EXPORT_COLLECTIONS_DIR) : [];
  present.filter((file) => !expectedFiles.has(file)).forEach((file) => say(`${file}: a file the manifest does not list.`));

  const sum = (field) => manifest.collections.reduce((total, entry) => total + (isCount(entry?.[field]) ? entry[field] : 0), 0);
  if (manifest.totals.collections !== manifest.collections.length || manifest.totals.documents !== sum('documents') || manifest.totals.bytes !== sum('bytes')) {
    say('The manifest\'s totals do not add up to its collections.');
  }
  return { ok: problems.length === 0, problems, manifest, checked };
};
