#!/usr/bin/env node
/*
 * SEAL THE TEACHERS' GOOGLE TOKENS ALREADY STORED (scripts/lib/teacherTokenReseal.mjs).
 *
 * WHAT GOES WRONG IF THIS RUNS TOO EARLY: a sealed record can be read only by
 * a function that has the sealing key. Until SEAL_TEACHER_TOKENS is on in
 * functions/lib/classroom.js, AND that release is live with its key provider,
 * no function has the key. Every record sealed before then fails to read
 * ("no sealing key is available to this function"), so EVERY SEALED TEACHER'S
 * GOOGLE CLASSROOM CONNECTION STOPS: no roster import, no posting, no grade
 * passback, until the release that can unseal them is live. There is no undo
 * in this tool: it never writes a plain token back. So --execute is REFUSED,
 * before anything is opened, while SEAL_TEACHER_TOKENS is false in this
 * checkout (operator tools safety audit, finding 9). And against a live
 * project, --execute is refused before anything opens unless this checkout
 * has nothing uncommitted (git status, no assume-unchanged or skip-worktree
 * marks, and its files make HEAD's tree) AND the deployed functions' own platformBuildInfo
 * names exactly this commit, deployed from a clean tree: a switch that is on
 * only in a working tree, or in a commit whose functions were never deployed
 * (a Hosting-only deploy included), is not a deployment that can unseal (the
 * audit's R9; scripts/lib/deploymentVouches.mjs).
 *
 *   node scripts/seal-teacher-tokens.mjs --project <project-id> --key-id <id>
 *       # DRY RUN: reads teacherIntegrations (googleTokens only) and counts
 *       # what is plain and what is sealed. Writes nothing.
 *
 *   TEACHER_TOKEN_SEALING_KEY=<base64> [TEACHER_TOKEN_SEALING_OLD_KEYS='{"id":"base64"}'] \
 *   node scripts/seal-teacher-tokens.mjs --project <project-id> --confirm-project <project-id> --key-id <id> \
 *        --operator "<your full name>" --out <new-directory> --execute --i-understand-this-rewrites-tokens
 *       # seals every plain record under the key, one transaction each, and
 *       # writes a RECEIPT (who, when, which project and key, the counts; no
 *       # token, no teacher) to <new-directory>/seal-receipt.json: written as
 *       # "pending" before the first write, and completed (or marked failed) after.
 *
 * The key is read from the environment, never from the command line, so it
 * is not kept in the shell's history. The backend (emulator or live) is
 * decided and printed before anything opens (scripts/lib/districtDataCli.mjs).
 * Against the emulators only, SEAL_TEACHER_TOKENS_EMULATOR=on stands the
 * switch in as on, for a demo- project with the Firestore emulator set.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { decideBackend, keepOutputPrivate, machineUser, openDatabase, outputPlaceProblem, readArguments, toolVersion } from './lib/districtDataCli.mjs';
import { deploymentVouches, readCheckout } from './lib/deploymentVouches.mjs';
import { resealTeacherTokens, sealSwitchFromText } from './lib/teacherTokenReseal.mjs';

const SEAL_RECEIPT_FILE = 'seal-receipt.json';
const EMULATOR_SEAL_VARIABLE = 'SEAL_TEACHER_TOKENS_EMULATOR';

const args = readArguments(process.argv.slice(2), {
  flags: ['--execute', '--i-understand-this-rewrites-tokens'],
  values: ['--project', '--confirm-project', '--key-id', '--operator', '--out'],
});
const execute = args.flags.has('--execute');
const project = args.values['--project'] ?? '';
const outDir = args.values['--out'] ?? '';
const problems = [...args.problems];
// Findings 10 and 11: what this writes names students and staff; private, and never inside the repository.
keepOutputPrivate();
if (outputPlaceProblem(args.values['--out'])) problems.push(outputPlaceProblem(args.values['--out']));
if (!project) problems.push('--project <project-id> is needed, typed out.');
if (!args.values['--key-id']) problems.push('--key-id <id> is needed: the id of the key records are sealed under.');
if (execute) {
  if (project && args.values['--confirm-project'] !== project) problems.push('--execute needs --confirm-project <project-id>, the same project typed a second time.');
  if (!args.values['--operator']) problems.push('--execute needs --operator "<your full name>".');
  if (!outDir) problems.push('--execute needs --out <new-directory> for the receipt.');
  else if (fs.existsSync(outDir) && fs.readdirSync(outDir).length) problems.push(`--out ${outDir} is not empty: give a new directory, so no receipt is overwritten.`);
  if (!args.flags.has('--i-understand-this-rewrites-tokens')) problems.push('--execute needs --i-understand-this-rewrites-tokens, typed out.');
  if (!process.env.TEACHER_TOKEN_SEALING_KEY) problems.push('--execute needs the key in TEACHER_TOKEN_SEALING_KEY.');
} else {
  if (args.flags.has('--i-understand-this-rewrites-tokens')) problems.push('--i-understand-this-rewrites-tokens means nothing without --execute.');
  const meaningless = ['--confirm-project', '--operator', '--out'].filter((flag) => Object.hasOwn(args.values, flag));
  if (meaningless.length) problems.push(`${meaningless.join(', ')} mean${meaningless.length === 1 ? 's' : ''} nothing without --execute.`);
}
let oldKeys = {};
try {
  oldKeys = JSON.parse(process.env.TEACHER_TOKEN_SEALING_OLD_KEYS || '{}');
} catch {
  problems.push('TEACHER_TOKEN_SEALING_OLD_KEYS is not JSON: {"key-id":"base64 key"}.');
}
if (problems.length) {
  problems.forEach((problem) => console.error(problem));
  console.error('\nNothing was read or written. See the top of scripts/seal-teacher-tokens.mjs for the two forms of this command.');
  process.exit(2);
}

/**
 * The switch, as this checkout's code has it, READ FROM THE TEXT of functions/lib/classroom.js (as
 * scripts/switch-ledger.mjs reads switches): loading classroom.js would load googleapis, a client that opens a
 * project by itself, into an operator tool. Exactly one line `const SEAL_TEACHER_TOKENS = true;` or `= false;`, or
 * the switch cannot be read and counts as off. Stood in as on only against the emulator with a demo- project.
 */
const sealSwitch = () => {
  const SEAL_TEACHER_TOKENS = sealSwitchFromText(fs.readFileSync(new URL('../functions/lib/classroom.js', import.meta.url), 'utf8'));
  if (SEAL_TEACHER_TOKENS === null) return { on: false, problem: 'The sealing switch cannot be read: functions/lib/classroom.js must have exactly one line "const SEAL_TEACHER_TOKENS = true;" or "= false;".' };
  const asked = process.env[EMULATOR_SEAL_VARIABLE];
  if (asked === undefined || asked === '') return { on: SEAL_TEACHER_TOKENS === true, problem: null };
  const decision = decideBackend({ project, services: ['firestore'] });
  if (asked !== 'on' || decision.backend !== 'emulator' || decision.problems.length) {
    return { on: false, problem: `${EMULATOR_SEAL_VARIABLE}=on works only against the Firestore emulator with a demo- project. It is never a way to seal a real project's tokens.` };
  }
  return { on: true, problem: null };
};
if (execute) {
  const { on, problem } = sealSwitch();
  if (problem || !on) {
    console.error('REFUSED. Nothing was read or written.');
    console.error(`  - ${problem ?? 'Sealing teachers\' tokens is switched off in this checkout (SEAL_TEACHER_TOKENS in functions/lib/classroom.js). Sealed now, every sealed teacher\'s Google Classroom connection would stop until a release that can unseal them is live. Turn the switch on, release it with its key, and run this from that release.'}`);
    process.exit(1);
  }
}
// R9: against a live project, the DEPLOYMENT must vouch that it is this checkout (whose switch was just read):
// a checkout with the switch on that was never deployed would seal what the deployed functions cannot unseal.
if (execute && decideBackend({ project, services: ['firestore'] }).backend === 'live') {
  // Read from THIS tool's checkout (whose switch was read), wherever it is run from.
  const vouched = await deploymentVouches({ project, ...readCheckout(fileURLToPath(new URL('..', import.meta.url))) });
  if (!vouched.vouches) {
    console.error('REFUSED. Nothing was read or written.');
    console.error(`  - ${vouched.problem}`);
    process.exit(1);
  }
}

const receiptFile = outDir ? path.join(outDir, SEAL_RECEIPT_FILE) : '';
const writeReceipt = (receipt, flag) => fs.writeFileSync(receiptFile, `${JSON.stringify(receipt, null, 2)}\n`, { flag, mode: 0o600 });
let receipt = null;
try {
  const { db } = openDatabase(project);
  if (execute) {
    // The receipt exists, as pending, before the first write: a run cut off halfway still leaves its record.
    fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
    receipt = {
      kind: 'mathmaster-teacher-token-seal-receipt', status: 'pending', project, keyId: args.values['--key-id'], operator: args.values['--operator'],
      machineUser: machineUser(), tool: toolVersion('seal-teacher-tokens'), startedAt: new Date().toISOString(), finishedAt: null, result: null,
    };
    writeReceipt(receipt, 'wx');
  }
  const result = await resealTeacherTokens({
    db, keyId: args.values['--key-id'], key: process.env.TEACHER_TOKEN_SEALING_KEY || '', oldKeys, execute,
  });
  const { counts } = result;
  console.log(`teacherIntegrations: ${counts.plain} plain, ${counts.current} sealed under "${args.values['--key-id']}", ${counts.other} sealed under another key, ${counts.unknown} sealed in a form this cannot open, ${counts.none} with no tokens.`);
  if (!execute) {
    console.log(`\nDRY RUN: would seal ${result.wouldSeal}. Nothing was written.`);
  } else {
    receipt = { ...receipt, status: 'done', finishedAt: new Date().toISOString(), result: { counts, sealed: result.sealed, changedMeanwhile: result.changedMeanwhile } };
    writeReceipt(receipt, 'w');
    console.log(`\nSealed ${result.sealed}. ${result.changedMeanwhile} changed while this ran and were left as they now are (run again to count them).`);
    console.log(`Receipt: ${receiptFile}`);
  }
} catch (error) {
  if (receipt) {
    try {
      writeReceipt({ ...receipt, status: 'failed', finishedAt: new Date().toISOString(), failure: error.message }, 'w');
    } catch {
      console.error(`The receipt ${receiptFile} could not be completed: it still says "pending".`);
    }
    console.error(`Stopped: ${error.message}\nSome records may already be sealed: run the dry run to count them. The receipt says when this stopped.`);
  } else {
    console.error(`Stopped: ${error.message}`);
  }
  process.exit(1);
}
