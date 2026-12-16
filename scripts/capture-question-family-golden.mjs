#!/usr/bin/env node
/*
 * Capture the golden snapshot of every registered Question Family version.
 *
 *   node scripts/capture-question-family-golden.mjs            print a summary
 *   node scripts/capture-question-family-golden.mjs --write --note "<what shipped them>"
 *                                                              append new versions
 *   ... --only <id@version>[,<id@version>…]                    only these versions
 *                                                              (each registered and
 *                                                              not yet recorded)
 *
 * The fixture is a RECORD of what shipped, not something to regenerate: it was
 * written from main at 9396a77, before any family gained special cases, and
 * tests/platform/questionFamilyHistoricalPins.test.mjs holds every later build
 * to it. Re-writing it from a newer build would erase exactly the evidence it
 * exists to keep, so --write refuses to overwrite a family version the fixture
 * already records. A NEW family version is added with --write (it appends,
 * and says when and with what it was recorded under `recordedLater`);
 * changing a recorded one is never done here.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { allRegisteredQuestionFamilies } from '../functions/shared/questionFamilyRegistry.mjs';
import { computeQuestionFamilyGoldenSnapshot } from '../tests/platform/helpers/questionFamilyGoldenSnapshot.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const GOLDEN_FIXTURE = path.join(ROOT, 'tests/platform/fixtures/questionFamilyGolden.json');

/** JSON indented to `depth` levels, every deeper value on one line: one pin per line, reviewable in a diff. */
const stringifyToDepth = (value, depth, indent = '') => {
  if (depth <= 0 || value === null || typeof value !== 'object') return JSON.stringify(value);
  const inner = `${indent} `;
  const entries = Array.isArray(value)
    ? value.map((entry) => `${inner}${stringifyToDepth(entry, depth - 1, inner)}`)
    : Object.entries(value).map(([key, entry]) => `${inner}${JSON.stringify(key)}: ${stringifyToDepth(entry, depth - 1, inner)}`);
  if (!entries.length) return Array.isArray(value) ? '[]' : '{}';
  return Array.isArray(value)
    ? `[\n${entries.join(',\n')}\n${indent}]`
    : `{\n${entries.join(',\n')}\n${indent}}`;
};

const existing = fs.existsSync(GOLDEN_FIXTURE) ? JSON.parse(fs.readFileSync(GOLDEN_FIXTURE, 'utf8')) : null;
const recorded = new Set(Object.keys(existing?.families || {}));
// Many family versions shipped after the record was started and were never
// appended; --only records the versions one change ships (a family's frozen
// version and the version that replaces it), not every one of those at once.
const onlyAt = process.argv.indexOf('--only');
const only = onlyAt > 0 ? String(process.argv[onlyAt + 1] || '').split(',').map((key) => key.trim()).filter(Boolean) : null;
const registered = allRegisteredQuestionFamilies().filter((family) => family.scope === 'platform');
if (only) {
  const unknown = only.filter((key) => !registered.some((family) => `${family.id}@${family.version}` === key));
  const already = only.filter((key) => recorded.has(key));
  if (!only.length || unknown.length || already.length) {
    console.error(`--only takes registered, unrecorded versions (id@version, comma-separated)${unknown.length ? `; not registered: ${unknown.join(', ')}` : ''}${already.length ? `; already recorded: ${already.join(', ')}` : ''}.`);
    process.exit(1);
  }
}
const pending = registered.filter((family) => {
  const key = `${family.id}@${family.version}`;
  return !recorded.has(key) && (!only || only.includes(key));
});

if (!pending.length) {
  console.log(`Every registered family version is already recorded in ${path.relative(ROOT, GOLDEN_FIXTURE)}.`);
} else {
  const snapshot = computeQuestionFamilyGoldenSnapshot(pending);
  Object.entries(snapshot).forEach(([key, entry]) => {
    console.log(`${key}: ${entry.sequences['golden|slot-a'].length} sequence entries, capacity ${entry.capacity?.capacity}${entry.capacity?.exact ? '' : ' (estimate)'}`);
  });
  if (process.argv.includes('--write')) {
    const noteAt = process.argv.indexOf('--note');
    const note = noteAt > 0 ? String(process.argv[noteAt + 1] || '').trim() : '';
    if (existing && !note) {
      console.error('Appending to a recorded fixture: pass --note "<the change that ships these versions>".');
      process.exit(1);
    }
    const next = {
      note: 'Recorded output of each Question Family version. Never regenerate a recorded entry: see scripts/capture-question-family-golden.mjs.',
      recordedAt: existing?.recordedAt || { commit: '9396a77', date: '2026-10-04' },
      ...(existing && {
        recordedLater: [
          ...(existing.recordedLater || []),
          { versions: Object.keys(snapshot), date: new Date().toISOString().slice(0, 10), with: note },
        ],
      }),
      families: { ...existing?.families, ...snapshot },
    };
    fs.mkdirSync(path.dirname(GOLDEN_FIXTURE), { recursive: true });
    fs.writeFileSync(GOLDEN_FIXTURE, `${stringifyToDepth(next, 4)}\n`);
    console.log(`Wrote ${pending.length} family version(s) to ${path.relative(ROOT, GOLDEN_FIXTURE)}.`);
  } else {
    console.log('Dry run. Pass --write to record these.');
  }
}
