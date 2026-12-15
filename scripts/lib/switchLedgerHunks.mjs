/*
 * THE "OFF MEANS OFF" LEDGER, AS DATA.
 *
 * docs/plans/2026-12-11-what-changes-with-every-switch-off.md puts every
 * difference between main and this branch (under functions/ and src/, with
 * the district stamp call and the request wrapper taken out first) in one of
 * five boxes. docs/plans/switch-ledger/<source file>.json holds the box of each of
 * those differences ("hunks"), keyed by what the hunk says, not where it is,
 * so a merge that only moves lines keeps every class. A hunk whose text
 * changed, or a new one, has no class until someone gives it one.
 *
 * Pure: scripts/switch-ledger.mjs reads git and runs the diff.
 */
import { createHash } from 'node:crypto';

/** The five boxes. (e) is "unexplained": the ledger's answer must be none. */
export const LEDGER_BOXES = Object.freeze(['a', 'b', 'c', 'd', 'e']);

export const BOX_NAMES = Object.freeze({
  a: 'owner-approved visible change',
  b: 'behind a switch that is off, or loaded by nothing',
  c: 'no behaviour change for today\'s district',
  d: 'a fix',
  e: 'unexplained',
});

const HUNK_HEADER = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/;

/**
 * The hunks of one file's `git diff --no-index -U0` output, in order. Each
 * has the head position the ledger's appendix gives ("+start" or
 * "+start,count"), its changed lines, and a key: the file and the changed
 * lines, hashed. The same change made twice in one file gets "#2", "#3".
 * A file that is new or removed counts as one hunk, as the ledger counts it.
 */
export const hunksOfDiff = (file, diffText, status = 'M') => {
  const hunks = [];
  let current = null;
  for (const line of diffText.split('\n')) {
    const header = HUNK_HEADER.exec(line);
    if (header) {
      const start = Number(header[3]);
      const count = header[4] === undefined ? 1 : Number(header[4]);
      current = { file, at: count === 1 ? `+${start}` : `+${start},${count}`, start, count, lines: [] };
      hunks.push(current);
    } else if (current && (line.startsWith('+') || line.startsWith('-')) && !line.startsWith('+++') && !line.startsWith('---')) {
      current.lines.push(line);
    } else if (current && line.startsWith('\\')) {
      current.lines.push(line);
    }
  }
  if (status !== 'M' && hunks.length > 1) {
    // Not expected from -U0 on an added or removed file, but the ledger's rule is one hunk.
    const merged = { ...hunks[0], lines: hunks.flatMap((hunk) => hunk.lines) };
    hunks.splice(0, hunks.length, merged);
  }
  if (status !== 'M' && hunks.length === 0) hunks.push({ file, at: '+1', start: 1, count: 0, lines: [] });
  const seen = new Map();
  for (const hunk of hunks) {
    const digest = createHash('sha256').update(`${file}\n${status === 'M' ? '' : `${status}\n`}${hunk.lines.join('\n')}`).digest('hex').slice(0, 16);
    const occurrence = (seen.get(digest) || 0) + 1;
    seen.set(digest, occurrence);
    hunk.key = occurrence === 1 ? digest : `${digest}#${occurrence}`;
    if (status === 'A') hunk.at = `${hunk.at} (added)`;
    if (status === 'D') hunk.at = '(removed)';
  }
  return hunks;
};

/**
 * Compare the hunks found with the classes recorded.
 *   classified:   [{ hunk, entry }] for every hunk with a recorded box;
 *   unclassified: hunks with no entry, or an entry whose box is not a-e;
 *   stale:        recorded entries no hunk matches any more (a change undone
 *                 or rewritten): reported, so the record can be pruned;
 *   counts:       { a..e, total } over the classified hunks;
 *   perFile:      Map file -> { status, a..e } in file order.
 */
export const classifyHunks = (filesAndHunks, record) => {
  const recorded = record?.files || {};
  const classified = [];
  const unclassified = [];
  const used = new Set();
  const counts = Object.fromEntries([...LEDGER_BOXES, 'total'].map((box) => [box, 0]));
  const perFile = new Map();
  for (const { file, status, hunks } of filesAndHunks) {
    const row = Object.fromEntries([['status', status], ...LEDGER_BOXES.map((box) => [box, 0])]);
    perFile.set(file, row);
    const byKey = new Map((recorded[file] || []).map((entry) => [entry.key, entry]));
    for (const hunk of hunks) {
      const entry = byKey.get(hunk.key);
      if (entry) used.add(`${file}\u0000${hunk.key}`);
      if (!entry || !LEDGER_BOXES.includes(entry.box)) {
        unclassified.push(hunk);
        continue;
      }
      classified.push({ hunk, entry });
      counts[entry.box] += 1;
      counts.total += 1;
      row[entry.box] += 1;
    }
  }
  const stale = [];
  for (const [file, entries] of Object.entries(recorded)) {
    for (const entry of entries) if (!used.has(`${file}\u0000${entry.key}`)) stale.push({ file, ...entry });
  }
  return { classified, unclassified, stale, counts, perFile };
};

/** The ledger's "Per file" table, in its format. */
export const perFileTable = (perFile) => {
  const cell = (n) => (n ? String(n) : '');
  const lines = ['| File | Git | (a) | (b) | (c) | (d) | (e) |', '| --- | --- | --- | --- | --- | --- | --- |'];
  for (const file of [...perFile.keys()].sort()) {
    const row = perFile.get(file);
    lines.push(`| \`${file}\` | ${row.status} | ${LEDGER_BOXES.map((box) => cell(row[box])).join(' | ')} |`);
  }
  return lines.join('\n');
};

/** The record with the unclassified hunks added (box null, for a person to fill) and, if asked, the stale ones taken out. */
export const recordWithPending = (record, unclassified, { prune = false, stale = [] } = {}) => {
  const files = {};
  for (const [file, entries] of Object.entries(record?.files || {})) files[file] = entries.map((entry) => ({ ...entry }));
  if (prune) {
    const goneKeys = new Set(stale.map((entry) => `${entry.file}\u0000${entry.key}`));
    for (const [file, entries] of Object.entries(files)) {
      files[file] = entries.filter((entry) => !goneKeys.has(`${file}\u0000${entry.key}`));
      if (!files[file].length) delete files[file];
    }
  }
  for (const hunk of unclassified) {
    const entries = files[hunk.file] || (files[hunk.file] = []);
    if (entries.some((entry) => entry.key === hunk.key)) continue;
    entries.push({ key: hunk.key, at: hunk.at, box: null, what: firstChangedLine(hunk) });
  }
  const sorted = Object.fromEntries(Object.keys(files).sort().map((file) => [file, files[file]]));
  return { ...record, files: sorted };
};

/** The first changed line worth reading, to help whoever classifies the hunk find it. */
export const firstChangedLine = (hunk) => {
  const line = hunk.lines.find((text) => text.slice(1).trim() && !/^[+-]\s*(\/\/|\*|\/\*)/.test(text)) || hunk.lines[0] || '';
  return `NEEDS A BOX: ${line.slice(0, 140)}`;
};
