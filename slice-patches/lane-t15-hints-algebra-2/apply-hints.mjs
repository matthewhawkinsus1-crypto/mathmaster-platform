/*
 * PUTS THIS LANE'S HINTS INTO THE ALGEBRA II DRAFTS, BANK COPIES AND ONE LESSON FILE.
 * It writes files in this checkout only. Run it again after another change to the bank has
 * gone in: a hint that is already there is left alone, and its family's version is not raised.
 *
 *   node slice-patches/lane-t15-hints-algebra-2/apply-hints.mjs 1|2|3|lesson
 *
 * 1: the first twelve. 2: the other families the program flagged. 3: the ones found by reading.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { FIRST_TWELVE, KEEP, LESSON_FILE, LESSON_HINTS, PATH_HINTS, READ_BY_HAND, SAME } from './hints.mjs';

const at = (path) => new URL(`../../${path}`, import.meta.url);
// The older files write one tolerance as 6e-05; keep it so the change shows hints only.
const write = (path, value, before) => {
  const text = `${JSON.stringify(value, null, 2)}\n`;
  writeFileSync(at(path), before.includes('6e-05') ? text.replaceAll('0.00006,', '6e-05,') : text);
};
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const setHint = (holder, hint) => { if (!same(holder.supportHints, [hint])) { holder.supportHints = [hint]; return true; } return false; };

/** A string is one hint for every version, held by the family. A list is version by version (hints.mjs). */
const place = (hints) => (family) => {
  const wanted = hints[family.id.replace(/^mm_/, '')];
  if (!wanted) return false;
  const versions = family.variants || [];
  let changed = false;
  const inherit = (version) => { if ('supportHints' in version) { delete version.supportHints; changed = true; } };
  if (typeof wanted === 'string') {
    changed = setHint(family, wanted);
    versions.forEach(inherit);
  } else {
    if (wanted.length !== versions.length) throw new Error(`${family.id} has ${versions.length} versions, and ${wanted.length} hints`);
    versions.forEach((version, index) => {
      if (wanted[index] === KEEP) return;
      if (wanted[index] === SAME) inherit(version);
      // The first version shows the family's hint, unless the family has none (the A2.7F families).
      else changed = setHint(index === 0 && !('supportHints' in version) ? family : version, wanted[index]) || changed;
    });
  }
  if (changed) family.familyVersion += 1;
  return changed;
};

const only = (keep) => Object.fromEntries(Object.entries(PATH_HINTS).filter(([id]) => keep(FIRST_TWELVE.includes(id))));
const BATCHES = { 1: only((first) => first), 2: only((first) => !first), 3: READ_BY_HAND };
const batch = process.argv[2];
if (!BATCHES[batch] && batch !== 'lesson') throw new Error('Name the batch: 1, 2, 3 or lesson.');

const paths = [
  ...readdirSync(at('drafts/fidelity-v2/algebra2')).filter((name) => name.endsWith('.json')).map((name) => `drafts/fidelity-v2/algebra2/${name}`),
  'drafts/algebra2.json',
  'seed/pathQuestionBank/algebra2_pathQuestionBank_seed.json',
  'functions/seeds/pathQuestionBank/algebra2_pathQuestionBank_seed.json',
];
if (BATCHES[batch]) paths.forEach((path) => {
  const before = readFileSync(at(path), 'utf8');
  const bank = JSON.parse(before);
  const changed = bank.documents.filter(place(BATCHES[batch])).length;
  if (changed) { write(path, bank, before); console.log(`${path}: ${changed}`); }
});

if (batch === 'lesson') {
  const before = readFileSync(at(LESSON_FILE), 'utf8');
  const lesson = JSON.parse(before);
  LESSON_HINTS.forEach(({ section, question, hint }) => { lesson.sections[section].questions[question].hints = [hint]; });
  write(LESSON_FILE, lesson, before);
}
