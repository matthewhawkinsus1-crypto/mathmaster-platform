#!/usr/bin/env node
// Build one of the browser extensions for a district, from its profile.
//
//   node scripts/build-district-extension.mjs --extension mathmaster --out /tmp/ext
//   node scripts/build-district-extension.mjs --extension mathmaster --district tx-example --profiles ./profiles.json --out /tmp/ext
//
//   --extension  mathmaster | teams-sync | schoolstatus-messages
//   --district   the district to build for (default: the current district)
//   --profiles   a JSON file of { "<district id>": { ...profile overrides } },
//                for a district that is not checked in yet
//   --out        where to write it. Required, and never inside this
//                repository's extensions/, src/, functions/ or dist/: the
//                checked-in extension sources are not changed by a build.
//
// Built for the current district the files come out byte for byte as they are
// checked in. What is changed for another district, and what stops a build:
// scripts/lib/districtExtension.mjs. Nothing is uploaded or published; this
// writes a folder.

import './lib/operatorLoadGuard.mjs';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveDistrictProfile } from '../functions/shared/districtProfile.mjs';
import { DistrictExtensionError, EXTENSION_NAMES, buildDistrictExtension } from './lib/districtExtension.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROTECTED = ['extensions', 'src', 'functions', 'functions-path-admin', 'dist', 'tests', 'scripts', 'docs', 'public'];

export const parseArgs = (argv) => {
  const options = { extension: null, district: null, profiles: null, out: null };
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    const name = flag.startsWith('--') ? flag.slice(2) : null;
    if (!name || !Object.hasOwn(options, name)) throw new DistrictExtensionError(`Unknown option "${flag}".`);
    const value = argv[index + 1];
    if (value === undefined || value.startsWith('--')) throw new DistrictExtensionError(`--${name} needs a value.`);
    options[name] = value;
    index += 1;
  }
  if (!EXTENSION_NAMES.includes(options.extension)) throw new DistrictExtensionError(`--extension must be one of: ${EXTENSION_NAMES.join(', ')}.`);
  if (!options.out) throw new DistrictExtensionError('--out is required: say where to write the built extension.');
  return options;
};

/** The folder to write to, refused when it is the repository or one of its own source folders. */
export const outputFolder = (out, root = repoRoot) => {
  const resolved = path.resolve(out);
  const relative = path.relative(root, resolved);
  const inside = relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
  if (inside && (relative === '' || PROTECTED.includes(relative.split(path.sep)[0]))) {
    throw new DistrictExtensionError(`--out ${out} is inside this repository's ${relative.split(path.sep)[0] || 'root'}: a build never writes over checked-in files.`);
  }
  return resolved;
};

export const readExtensionFiles = (extension, root = repoRoot) => {
  const base = path.join(root, 'extensions', extension);
  const files = new Map();
  const walk = (folder) => readdirSync(folder, { withFileTypes: true }).forEach((entry) => {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.set(path.relative(base, full).split(path.sep).join('/'), readFileSync(full));
  });
  walk(base);
  return files;
};

export const run = (argv, { root = repoRoot } = {}) => {
  const options = parseArgs(argv);
  const out = outputFolder(options.out, root);
  const reference = resolveDistrictProfile();
  const target = options.profiles
    ? resolveDistrictProfile({ districtId: options.district ?? reference.id, data: JSON.parse(readFileSync(path.resolve(options.profiles), 'utf8')) })
    : resolveDistrictProfile({ districtId: options.district });
  const built = buildDistrictExtension({ extension: options.extension, files: readExtensionFiles(options.extension, root), reference, target });
  built.forEach((bytes, relative) => {
    const destination = path.join(out, relative);
    mkdirSync(path.dirname(destination), { recursive: true });
    writeFileSync(destination, bytes);
  });
  return { out, district: target.id, extension: options.extension, files: [...built.keys()] };
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = run(process.argv.slice(2));
    console.log(`Built the ${result.extension} extension for ${result.district}: ${result.files.length} files in ${result.out}`);
  } catch (error) {
    if (!(error instanceof DistrictExtensionError) && error?.name !== 'DistrictProfileError') throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
