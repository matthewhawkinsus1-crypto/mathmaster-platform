/*
 * THE LEDGER'S RECORDS, ONE FILE PER SOURCE FILE, AND THE ANSWER THEY GIVE.
 *
 * docs/plans/switch-ledger/<source path>.json holds the box of every hunk of
 * that one source file that a branch adds beyond main
 * (functions/mathPathFunctions.js -> docs/plans/switch-ledger/functions/mathPathFunctions.js.json).
 * Each is a JSON array sorted by key, one entry per line, so two lanes that box
 * hunks of different files never touch the same file, and two that box
 * different hunks of the same file touch different lines.
 *
 *   docs/plans/switch-ledger/on-main/   records of pull requests already on main (history; never counted)
 *   docs/plans/switch-ledger/notes/     each lane's prose about its boxes (no lane edits a shared line)
 *
 * A branch's answer (how many hunks in each box, and per file) depends on the
 * branch and its merge base, so it is not kept in any tracked file:
 * `npm run ledger:switches` prints it, and the "Switch ledger" CI job puts it
 * in the job's summary.
 *
 * An entry whose exact line is already in the same record file at the merge
 * base is the base's, not the branch's (splitAtBase): a pull request boxes its
 * own hunks with entries it adds or changes itself.
 *
 * Reading and writing files only: no git (scripts/switch-ledger.mjs does that).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { BOX_NAMES, LEDGER_BOXES } from './switchLedgerHunks.mjs';

export const RECORD_DIR = 'docs/plans/switch-ledger';
export const LEDGER_DOCUMENT = 'docs/plans/2026-12-11-what-changes-with-every-switch-off.md';
/** Folders under RECORD_DIR that are not live records. */
export const NOT_RECORDS = Object.freeze(['on-main', 'notes']);

export const recordPathFor = (sourceFile) => `${RECORD_DIR}/${sourceFile}.json`;

/** Every live record file under RECORD_DIR, as [{ recordPath, sourceFile }], sorted. */
export const listRecordFiles = (repo) => {
  const found = [];
  const walk = (dir) => {
    const absolute = path.join(repo, dir);
    if (!existsSync(absolute)) return;
    for (const entry of readdirSync(absolute, { withFileTypes: true })) {
      const relative = `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        if (dir === RECORD_DIR && NOT_RECORDS.includes(entry.name)) continue;
        walk(relative);
      } else if (entry.name.endsWith('.json')) {
        found.push({ recordPath: relative, sourceFile: relative.slice(RECORD_DIR.length + 1, -'.json'.length) });
      }
    }
  };
  walk(RECORD_DIR);
  return found.sort((x, y) => x.sourceFile.localeCompare(y.sourceFile));
};

/** One record file's text: a JSON array sorted by key, one entry per line, fields in a fixed order. */
export const formatRecordFile = (entries) => {
  const sorted = [...entries].sort((x, y) => (x.key < y.key ? -1 : x.key > y.key ? 1 : 0));
  const line = ({ key, at, box, what }) => JSON.stringify({ key, at, box: box ?? null, what });
  return sorted.length ? `[\n${sorted.map(line).join(',\n')}\n]\n` : '[]\n';
};

/** The live record, as { files: { sourceFile -> entries } }, read from every record file. */
export const readLiveRecord = (repo) => {
  const files = {};
  for (const { recordPath, sourceFile } of listRecordFiles(repo)) {
    const entries = JSON.parse(readFileSync(path.join(repo, recordPath), 'utf8'));
    if (!Array.isArray(entries)) throw new Error(`${recordPath} is not a JSON array of entries.`);
    files[sourceFile] = entries;
  }
  return { files };
};

/** Write the live record: one file per source file with entries; a record file left with none is removed. */
export const writeLiveRecord = (repo, record) => {
  const keep = new Set();
  for (const [sourceFile, entries] of Object.entries(record.files || {})) {
    if (!entries.length) continue;
    const recordPath = recordPathFor(sourceFile);
    keep.add(recordPath);
    mkdirSync(path.dirname(path.join(repo, recordPath)), { recursive: true });
    writeFileSync(path.join(repo, recordPath), formatRecordFile(entries));
  }
  for (const { recordPath } of listRecordFiles(repo)) {
    if (!keep.has(recordPath)) rmSync(path.join(repo, recordPath));
  }
};

/** { a..e, total } and { sourceFile -> { a..e } } over the recorded entries that have a box. */
export const recordCounts = (record) => {
  const totals = Object.fromEntries([...LEDGER_BOXES, 'total'].map((box) => [box, 0]));
  const perFile = new Map();
  for (const sourceFile of Object.keys(record.files || {}).sort()) {
    const row = Object.fromEntries(LEDGER_BOXES.map((box) => [box, 0]));
    for (const entry of record.files[sourceFile]) {
      if (!LEDGER_BOXES.includes(entry.box)) continue;
      row[entry.box] += 1;
      totals[entry.box] += 1;
      totals.total += 1;
    }
    perFile.set(sourceFile, row);
  }
  return { totals, perFile };
};

/** The text of the two parts of the answer, from a record alone: the counts and the per-file table. */
export const generatedBlocks = (record) => {
  const { totals, perFile } = recordCounts(record);
  const files = [...perFile.values()].filter((row) => LEDGER_BOXES.some((box) => row[box])).length;
  const answer = [
    totals.total
      ? `**${totals.total} hunk${totals.total === 1 ? '' : 's'} in ${files} file${files === 1 ? '' : 's'} under \`functions/\` and \`src/\` ${totals.total === 1 ? 'is' : 'are'} not yet on \`main\`, and ${totals.e ? `${totals.e} of them unexplained` : 'none is unexplained'}.**`
      : '**Nothing under `functions/` or `src/` is beyond `main`.**',
    '',
    '| | Hunks |',
    '| --- | --- |',
    ...LEDGER_BOXES.map((box) => (box === 'e' ? `| **(e) ${BOX_NAMES.e}** | **${totals.e}** |` : `| (${box}) ${BOX_NAMES[box]} | ${totals[box]} |`)),
    `| Total, \`functions/\` and \`src/\` | ${totals.total} |`,
  ].join('\n');
  const cell = (n) => (n ? String(n) : '');
  const perFileText = perFile.size
    ? ['| File | (a) | (b) | (c) | (d) | (e) |', '| --- | --- | --- | --- | --- | --- |',
      ...[...perFile].map(([file, row]) => `| \`${file}\` | ${LEDGER_BOXES.map((box) => cell(row[box])).join(' | ')} |`)].join('\n')
    : 'No file has a recorded hunk: nothing under `functions/` or `src/` is beyond `main`.';
  return { answer, 'per-file': perFileText };
};

/** The entry lines of one record file's text, without their commas; null when it is not one entry per line. */
const entryLines = (text) => {
  const lines = text.split('\n');
  if (lines.at(-1) === '') lines.pop();
  if (lines.length === 1 && lines[0] === '[]') return [];
  if (lines.length < 2 || lines[0] !== '[' || lines.at(-1) !== ']') return null;
  return lines.slice(1, -1).map((line, index, all) => (index < all.length - 1 ? (line.endsWith(',') ? line.slice(0, -1) : null) : line));
};

/**
 * Split a branch's records into its own entries and the ones its merge base
 * already holds. headTexts and baseTexts are { sourceFile -> record file text }.
 * An entry is the base's only when its line is byte for byte a line of the same
 * source file's record at the base; an entry the branch changed (its box, its
 * wording, anything) is the branch's own. A record file not written one entry
 * per line is the branch's own whole, so nothing is set aside by a format.
 *   own:       { files: { sourceFile -> entries } }, used to box and to find gone hunks;
 *   inherited: [{ file, key, at, box, what }], the base's, neither used nor gone.
 */
export const splitAtBase = (headTexts, baseTexts) => {
  const own = {};
  const inherited = [];
  for (const sourceFile of Object.keys(headTexts).sort()) {
    const entries = JSON.parse(headTexts[sourceFile]);
    if (!Array.isArray(entries)) throw new Error(`${recordPathFor(sourceFile)} is not a JSON array of entries.`);
    const headLines = entryLines(headTexts[sourceFile]);
    const baseLines = new Set(baseTexts[sourceFile] === undefined ? [] : entryLines(baseTexts[sourceFile]) || []);
    const mine = [];
    entries.forEach((entry, index) => {
      const line = headLines && headLines.length === entries.length ? headLines[index] : null;
      if (line !== null && baseLines.has(line)) inherited.push({ file: sourceFile, ...entry });
      else mine.push(entry);
    });
    if (mine.length) own[sourceFile] = mine;
  }
  return { own: { files: own }, inherited };
};

/** Every live record file's text, as { sourceFile -> text }. */
export const readLiveRecordTexts = (repo) => Object.fromEntries(
  listRecordFiles(repo).map(({ recordPath, sourceFile }) => [sourceFile, readFileSync(path.join(repo, recordPath), 'utf8')]));

/** A record with the base's entries put back, except where the branch now has an entry with the same key. */
export const withInherited = (record, inherited) => {
  const files = {};
  for (const [file, entries] of Object.entries(record.files || {})) files[file] = [...entries];
  for (const { file, ...entry } of inherited) {
    const entries = files[file] || (files[file] = []);
    if (!entries.some((mine) => mine.key === entry.key)) entries.push(entry);
  }
  return { ...record, files };
};
