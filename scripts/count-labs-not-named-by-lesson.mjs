#!/usr/bin/env node
/*
 * COUNT the modeling labs whose lesson and private criteria do not agree. READS ONLY: it changes nothing.
 *
 * A lab is graded only for the lesson that names it (docs/plans/switch-ledger/notes/a-lab-is-graded-for-the-lesson-that-names-it.md).
 * This says, in numbers, how the stored lessons and criteria stand: which lab questions are graded as before, which
 * are refused today already, and how many criteria records no question of their lesson names
 * (scripts/lib/labsNotNamedByLesson.mjs says what is read and how each is counted).
 *
 *   node scripts/count-labs-not-named-by-lesson.mjs --project <project-id> --confirm-project <project-id> [--out <new-directory>]
 *
 * --out writes the ids behind each number to a private file there (0600). Without it, numbers only, and nothing is written.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';

import { decideBackend, keepOutputPrivate, openDatabase, outputPlaceProblem, readArguments } from './lib/districtDataCli.mjs';
import { countLabsAndLessons, countLines } from './lib/labsNotNamedByLesson.mjs';

const OUT_FILE = 'labs-not-named-by-lesson.json';
const args = readArguments(process.argv.slice(2), { flags: [], values: ['--project', '--confirm-project', '--out'] });
const project = args.values['--project'] ?? '';
const out = args.values['--out'];
const problems = [...args.problems];
keepOutputPrivate();
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (project && args.values['--confirm-project'] !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time.');
if (out && outputPlaceProblem(out)) problems.push(outputPlaceProblem(out));
if (out && fs.existsSync(out) && fs.readdirSync(out).length) problems.push('--out is not empty: give a new directory.');
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/count-labs-not-named-by-lesson.mjs.');
  process.exit(2);
}

const decision = decideBackend({ project, services: ['firestore'] });
if (decision.problems.length) {
  decision.problems.forEach((problem) => console.error(problem));
  process.exit(2);
}

try {
  // The opener says which backend it is, before anything is read.
  const { db } = openDatabase(project);
  const found = await countLabsAndLessons({ db });
  console.log('COUNT (read only: no lesson, criteria or student record was changed).');
  countLines(found).forEach((line) => console.log(line));
  if (out) {
    fs.mkdirSync(out, { recursive: true, mode: 0o700 });
    fs.writeFileSync(path.join(out, OUT_FILE), `${JSON.stringify(found, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
    console.log(`The ids behind each number are in ${path.join(out, OUT_FILE)} (private).`);
  }
} catch (error) {
  console.error(`Stopped: ${String(error?.message ?? error).split('\n')[0].slice(0, 300)}`);
  process.exit(1);
}
