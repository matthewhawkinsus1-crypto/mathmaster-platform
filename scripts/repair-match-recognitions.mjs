#!/usr/bin/env node
/*
 * TAKE DELETED STUDENTS' NAMES OFF FINISHED LIVE CHALLENGE MATCHES, after deletions that left them there
 * (scripts/lib/matchRecognitionRepair.mjs says which names). It rewrites only the recognitions of
 * liveChallengeMatchResults and liveChallengeRooms: the name becomes "A deleted student". There is no undo.
 *
 *   node scripts/repair-match-recognitions.mjs --project <id> --confirm-project <id> --district <id> [--assume-current-district]
 *       # LOOKS ONLY. Counts, and the sha256 of exactly what it would rewrite. Writes nothing.
 *
 *   ... the same ... --execute --plan <sha256> --operator "<your full name>" --out <new-directory>
 *       # rewrites that, only if it is unchanged. In --out: a "started" file (who, when, the plan, the documents)
 *       # written before the first write, a journal line after each match, and at the end a receipt (counts).
 *       # A run that stops says how far it got: look again, and run again with a new --out. A run that was killed
 *       # says nothing: its started file and journal remain (the match in hand may be rewritten and not listed).
 *
 * --assume-current-district also takes matches with no district stamp; refused if another district has a record, or
 * if a match or room is labelled for another district.
 * Safe to run again: a second run finds nothing.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';

import { decideBackend, keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { findNamesLeft, repairNamesLeft, repairSha256, summaryOf } from './lib/matchRecognitionRepair.mjs';

export const RECEIPT_FILE = 'match-recognition-repair-receipt.json';
export const STARTED_FILE = 'match-recognition-repair-started.json';
export const JOURNAL_FILE = 'match-recognition-repair-journal.jsonl';
const NOT_LOOKED_AT = 'Not looked at: the rounds and standings tables of old games. purge-students.mjs --verify counts the rows there that no record ties to a student.';

const args = readArguments(process.argv.slice(2), { flags: ['--execute', '--assume-current-district'], values: ['--project', '--confirm-project', '--district', '--plan', '--operator', '--out'] });
const project = args.values['--project'] ?? '';
const district = args.values['--district'] ?? '';
const out = args.values['--out'];
const execute = args.flags.has('--execute');
const includeUnstamped = args.flags.has('--assume-current-district');
const problems = [...args.problems];
keepOutputPrivate();
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (project && args.values['--confirm-project'] !== project) problems.push('--confirm-project <project-id> is needed: the same project typed a second time.');
if (!district) problems.push('--district <id> is needed, typed out.');
if (execute && !/^[0-9a-f]{64}$/.test(args.values['--plan'] ?? '')) problems.push('--execute needs --plan <sha256>, the one the look printed.');
if (execute && !String(args.values['--operator'] ?? '').trim()) problems.push('--execute needs --operator "<your full name>".');
if (execute && !out) problems.push('--execute needs --out <new-directory> for the receipt.');
if (!execute && ['--plan', '--operator', '--out'].some((flag) => args.values[flag] !== undefined)) problems.push('--plan, --operator and --out mean nothing without --execute.');
if (out && outputPlaceProblem(out)) problems.push(outputPlaceProblem(out));
if (out && fs.existsSync(out) && fs.readdirSync(out).length) problems.push('--out is not empty: give a new directory.');
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/repair-match-recognitions.mjs.');
  process.exit(2);
}

const decision = decideBackend({ project, services: ['firestore'] });
if (decision.problems.length) {
  decision.problems.forEach((problem) => console.error(problem));
  process.exit(2);
}

try {
  console.log(decision.notice);
  const { db } = openDatabase(project);
  if (includeUnstamped) {
    const others = (await db.collection('districts').listDocuments()).map((ref) => ref.id).filter((id) => id !== district);
    if (others.length) throw new Error(`--assume-current-district: ${others.length} other district(s) have records, so an unstamped match may be theirs`);
  }
  const found = await findNamesLeft({ db, district, includeUnstamped });
  if (includeUnstamped && found.labelledElsewhere) throw new Error(`--assume-current-district: ${found.labelledElsewhere} match record(s) are labelled for another district, so an unstamped one may be theirs`);
  const counts = summaryOf(found.documents);
  console.log(`${counts.names} name(s) of deleted students in the recognition lists of ${counts.results} match result(s) and ${counts.rooms} room(s).`);
  if (found.unstamped) console.log(`${found.unstamped} more document(s) hold such a name and have no district stamp: not touched without --assume-current-district.`);
  if (found.unjudged) console.log(`${found.unjudged} document(s) have no result standings to judge by, and may hold such a name: not touched.`);
  if (found.anotherDistrict) console.log(`${found.anotherDistrict} document(s) of another district: not touched.`);
  if (found.stillHere) console.log(`${found.stillHere} name(s) are tied to a student still on the roster: not touched.`);
  console.log(NOT_LOOKED_AT);
  const sha = repairSha256({ project, district, documents: found.documents });
  if (!execute) {
    console.log(found.documents.length
      ? `\nLOOKED ONLY. Nothing was written. To rewrite exactly these, add: --execute --plan ${sha} --operator "<your full name>" --out <new-directory>`
      : '\nLOOKED ONLY. Nothing to rewrite.');
    process.exit(0);
  }
  if (sha !== args.values['--plan']) throw new Error('what would be rewritten now is not what --plan was printed for. Nothing was written. Look again');
  const header = {
    project, district, planSha256: sha, operator: `${args.values['--operator']} (${machineUser() || 'unknown machine user'})`,
    tool: toolVersion('scripts/repair-match-recognitions.mjs'), startedAt: new Date().toISOString(), includedUnstamped: includeUnstamped,
  };
  // THE RECORD COMES FIRST: if it cannot be written, nothing is.
  let journal;
  try {
    fs.mkdirSync(out, { recursive: true, mode: 0o700 });
    fs.writeFileSync(path.join(out, STARTED_FILE), `${JSON.stringify({ kind: 'mathmaster-match-recognition-repair-started', ...header, planned: counts, documents: found.documents.map((entry) => entry.path) }, null, 2)}\n`, { flag: 'wx', mode: 0o600, flush: true });
    journal = fs.openSync(path.join(out, JOURNAL_FILE), 'ax', 0o600);
  } catch (error) {
    throw new Error(`--out cannot be written (${error?.code ?? 'unknown'}). Nothing was written`);
  }
  const done = [];
  let journalled = 0;
  try {
    await repairNamesLeft({
      db, district, includeUnstamped, documents: found.documents,
      onMatch: (entries) => {
        journalled += entries.length;
        fs.writeSync(journal, entries.map((entry) => `${JSON.stringify({ path: entry.path, names: entry.keys.length })}\n`).join(''));
        fs.fsyncSync(journal);
        done.push(...entries);
      },
    });
    fs.closeSync(journal);
    const after = await findNamesLeft({ db, district, includeUnstamped });
    const rewritten = summaryOf(done);
    fs.writeFileSync(path.join(out, RECEIPT_FILE), `${JSON.stringify({
      kind: 'mathmaster-match-recognition-repair-receipt', ...header, completedAt: new Date().toISOString(),
      rewritten, stillThere: summaryOf(after.documents), unjudged: after.unjudged, unstampedLeft: after.unstamped, studentsStillHereLeft: after.stillHere,
    }, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
    console.log(`Rewrote ${rewritten.names} name(s) in the recognition lists of ${rewritten.results} match result(s) and ${rewritten.rooms} room(s). Receipt: ${path.join(out, RECEIPT_FILE)}`);
    console.log(NOT_LOOKED_AT);
    if (after.documents.length) {
      console.error(`NOT DONE: ${after.documents.length} document(s) still hold such a name. Look again and run again.`);
      process.exit(1);
    }
  } catch (error) {
    console.error(`Stopped after ${journalled} of ${found.documents.length} documents were rewritten (those in hand may or may not have been); look again and run again with a new --out. ${String(error?.message ?? error).split('\n')[0].slice(0, 200)}`);
    process.exit(1);
  }
} catch (error) {
  console.error(`Stopped: ${String(error?.message ?? error).split('\n')[0].slice(0, 300)}`);
  process.exit(1);
}
