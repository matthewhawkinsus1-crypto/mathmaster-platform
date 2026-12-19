#!/usr/bin/env node
// The answer-checker survey (docs/plans/2026-12-19-answer-checker-survey.md).
//
//   node scripts/survey-answer-checker.mjs --out <new directory>
//        [--courses grade6,algebra1] [--draws 3] [--seats 2]
//        [--surfaces path,testCycle,lesson,solverRace,graphTheLine] [--limit N]
//
// READ ONLY. It reads question content from this repository and calls the real
// graders in node. It never loads firebase or firebase-admin, never touches
// Firestore or the network, and writes nothing except into --out, which must
// not exist yet (it is created): rows.jsonl (every graded answer), findings.json (the
// unexpected verdicts), questions.json (per question) and counts.json.

import './lib/operatorLoadGuard.mjs';

import fs from 'node:fs';
import path from 'node:path';

import { runSurvey } from './lib/answerCheckerSurvey/run.mjs';
import { PATH_COURSES } from './lib/answerCheckerSurvey/sources.mjs';
import { summarize } from './lib/answerCheckerSurvey/summary.mjs';

const args = process.argv.slice(2);
const option = (name, fallback = null) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] && !args[index + 1].startsWith('--') ? args[index + 1] : fallback;
};

const out = option('out');
if (!out) {
  console.error('usage: node scripts/survey-answer-checker.mjs --out <directory that does not exist yet>');
  process.exit(2);
}
const outDir = path.resolve(out);
if (fs.existsSync(outDir)) {
  console.error(`refusing: ${outDir} already exists (the survey writes only into a new directory)`);
  process.exit(2);
}


const courses = option('courses') ? option('courses').split(',') : PATH_COURSES;
const surfaces = option('surfaces') ? option('surfaces').split(',') : undefined;
const { rows, counts } = await runSurvey({
  courses,
  draws: Number(option('draws', 3)),
  seats: Number(option('seats', 2)),
  limit: option('limit') ? Number(option('limit')) : Infinity,
  ...(surfaces ? { surfaces } : {}),
  log: (line) => console.error(line),
});

fs.mkdirSync(outDir, { recursive: false });
fs.writeFileSync(path.join(outDir, 'rows.jsonl'), rows.map((row) => JSON.stringify(row)).join('\n') + (rows.length ? '\n' : ''));
fs.writeFileSync(path.join(outDir, 'findings.json'), `${JSON.stringify(rows.filter((row) => row.finding), null, 1)}\n`);
fs.writeFileSync(path.join(outDir, 'questions.json'), `${JSON.stringify(summarize(rows), null, 1)}\n`);
fs.writeFileSync(path.join(outDir, 'counts.json'), `${JSON.stringify({ ...counts, rows: rows.length, findings: rows.filter((row) => row.finding).length }, null, 1)}\n`);
console.error(`${rows.length} answers graded, ${rows.filter((row) => row.finding).length} unexpected verdicts; written to ${outDir}`);
