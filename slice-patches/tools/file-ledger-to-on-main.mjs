// node fileledger.mjs <pr> <mergeCommit> <prHead> <prBase> <onMain sha> → writes on-main/pr<N>.json, trims live records, adds hash to the test
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [,, pr, merge, head, base, mainSha, since = '2026-12-20', filedOn = '2026-12-21'] = process.argv;
const git = (c) => execSync(`git ${c}`, { encoding: 'utf8' });
const DIR = 'docs/plans/switch-ledger';
const recordsAt = (rev) => git(`ls-tree -r --name-only ${rev} ${DIR}`).trim().split('\n').filter((f) => f.endsWith('.json') && !f.includes('/on-main/') && !f.includes('/notes/'));
const entriesAt = (rev, f) => { try { return JSON.parse(git(`show ${rev}:${f}`)); } catch { return []; } };
const lineOf = (e) => JSON.stringify(e);
const files = {}; let moved = 0; const left = []; const changedLater = [];
for (const f of recordsAt(merge)) {
  const before = new Set(entriesAt(base, f).map(lineOf));
  const mine = entriesAt(merge, f).filter((e) => !before.has(lineOf(e)));   // what the PR added or changed
  if (!mine.length) continue;
  if (!existsSync(f)) { mine.forEach((e) => changedLater.push(`${f} ${e.key} (record gone)`)); continue; }
  const now = JSON.parse(readFileSync(f, 'utf8'));
  const nowLines = new Set(now.map(lineOf));
  const keep = mine.filter((e) => nowLines.has(lineOf(e)));
  mine.filter((e) => !nowLines.has(lineOf(e))).forEach((e) => changedLater.push(`${f} ${e.key}`));
  if (!keep.length) continue;
  const src = f.replace(`${DIR}/`, '').replace(/\.json$/, '');
  files[src] = keep; moved += keep.length;
  const keepLines = new Set(keep.map(lineOf));
  const rest = now.filter((e) => !keepLines.has(lineOf(e)));
  if (rest.length) { writeFileSync(f, `[\n${rest.map(lineOf).join(',\n')}\n]\n`); left.push(`${f}: ${rest.length} later entries left live`); }
  else unlinkSync(f);
}
if (!moved) { console.log(JSON.stringify({ pr, moved: 0, changedLater })); process.exit(0); }
const sorted = Object.fromEntries(Object.keys(files).sort().map((k) => [k, files[k]]));
const rec = { about: `ON MAIN SINCE ${since}. The box of every hunk pull request #${pr} changed (merged as ${merge.slice(0, 9)}, its head ${head.slice(0, 9)}), against the main it was merged into (${base.slice(0, 9)}): its ${moved} entr${moved === 1 ? 'y' : 'ies'} still in the live record${Object.keys(files).length === 1 ? '' : 's'} on main at ${mainSha.slice(0, 9)}, moved here byte for byte on ${filedOn}. An entry a later pull request changed is in that pull request's file; one it pruned is not kept. Kept for the record; the live records are docs/plans/switch-ledger/<source file>.json, which cover only what is not yet on main.`,
  ledger: 'docs/plans/2026-12-11-what-changes-with-every-switch-off.md', head: head.slice(0, 9), base: base.slice(0, 9), files: sorted };
const out = `${DIR}/on-main/pr${pr}.json`;
writeFileSync(out, `${JSON.stringify(rec, null, 1)}\n`);
const sha = createHash('sha256').update(readFileSync(out)).digest('hex');
const t = 'tests/platform/switchLedger.test.mjs'; let s = readFileSync(t, 'utf8');
const lines = [...s.matchAll(/^  'pr(\d+)\.json': '[0-9a-f]{64}',\n/gm)];
const last = lines[lines.length - 1]; const at = last.index + last[0].length;
s = s.slice(0, at) + `  'pr${pr}.json': '${sha}',\n` + s.slice(at); writeFileSync(t, s);
console.log(JSON.stringify({ pr, moved, files: Object.fromEntries(Object.entries(files).map(([k, v]) => [k, v.length])), left, changedLater, sha }, null, 1));
