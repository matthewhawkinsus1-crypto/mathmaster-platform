/*
 * Cuts SV-M-make-room.patch again for the `main` that is checked out. From the repository root, on a clean tree:
 *
 *   node slice-patches/make-room.mjs && git diff --binary > /tmp/SV-M-make-room.patch
 *
 * The student view's patches need the lines round ours, in two lists, as they were when the patches were cut and read. `main` keeps
 * adding lines of its own between them, and in `vite.config.js` right below them. This moves each such line up, above the run, and changes nothing else. It stops if a line
 * of the run is gone or out of order: then the patches need a person.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const LISTS = {
  'docs/plans/2026-12-11-what-changes-with-every-switch-off.md': ['BROWSER_CARRIES_DISTRICT', 'QUERIES_ASK_BY_DISTRICT', 'COURSE_CALCULATOR_RULE', 'NEW_STUDENT_VIEW', 'PASTED_LIST_ROSTERING', 'LATE_PASS_FINISH', 'CALCULATOR_TECHNIQUES'].map((name) => `| \`${name}\` |`),
  'vite.config.js': ['import { BROWSER_CARRIES_DISTRICT,', 'import { COURSE_CALCULATOR_RULE }', 'import { NEW_STUDENT_VIEW }', 'import { CALCULATOR_TECHNIQUES }'],
};
for (const [file, run] of Object.entries(LISTS)) {
  const lines = readFileSync(file, 'utf8').split('\n');
  const at = run.map((start) => {
    const found = lines.flatMap((line, index) => (line.startsWith(start) ? [index] : []));
    if (found.length !== 1) throw new Error(`${file}: ${found.length} lines start with ${start}`);
    return found[0];
  });
  if (at.some((index, place) => place > 0 && index < at[place - 1])) throw new Error(`${file}: the run is out of order`);
  let end = at.at(-1) + 1;
  while (file === 'vite.config.js' && lines[end].startsWith('import ')) end += 1;
  const between = lines.slice(at[0], end);
  const ours = at.map((index) => lines[index]);
  const others = between.filter((line) => !ours.includes(line));
  if (others.some((line) => !(file.endsWith('.md') ? line.startsWith('| `') : line.startsWith('import ')))) throw new Error(`${file}: something other than a list line stands in the run`);
  lines.splice(at[0], between.length, ...others, ...ours);
  writeFileSync(file, lines.join('\n'));
  console.log(`${file}: ${others.length} moved`);
}
