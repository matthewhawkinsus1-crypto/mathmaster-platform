#!/usr/bin/env node
/*
 * SEAL THE TEACHERS' GOOGLE TOKENS ALREADY STORED (scripts/lib/teacherTokenReseal.mjs).
 * Only after SEAL_TEACHER_TOKENS is on in functions/lib/classroom.js and that
 * release is live: before then a function that reads tokens has no key, and a
 * sealed record would stop its teacher's Classroom connection.
 *
 *   node scripts/seal-teacher-tokens.mjs --project <project-id> --key-id <id>
 *       # DRY RUN: reads teacherIntegrations (googleTokens only) and counts
 *       # what is plain and what is sealed. Writes nothing.
 *
 *   TEACHER_TOKEN_SEALING_KEY=<base64> [TEACHER_TOKEN_SEALING_OLD_KEYS='{"id":"base64"}'] \
 *   node scripts/seal-teacher-tokens.mjs --project <project-id> --key-id <id> \
 *        --execute --i-understand-this-rewrites-tokens
 *       # seals every plain record under the key, one transaction each.
 *
 * The key is read from the environment, never from the command line, so it
 * is not kept in the shell's history. With FIRESTORE_EMULATOR_HOST set this
 * runs against the emulator.
 */
import { openDatabase, readArguments } from './lib/districtDataCli.mjs';
import { resealTeacherTokens } from './lib/teacherTokenReseal.mjs';

const args = readArguments(process.argv.slice(2), {
  flags: ['--execute', '--i-understand-this-rewrites-tokens'],
  values: ['--project', '--key-id'],
});
const execute = args.flags.has('--execute');
const problems = [...args.problems];
if (!args.values['--project']) problems.push('--project <project-id> is needed, typed out.');
if (!args.values['--key-id']) problems.push('--key-id <id> is needed: the id of the key records are sealed under.');
if (execute && !args.flags.has('--i-understand-this-rewrites-tokens')) problems.push('--execute needs --i-understand-this-rewrites-tokens, typed out.');
if (execute && !process.env.TEACHER_TOKEN_SEALING_KEY) problems.push('--execute needs the key in TEACHER_TOKEN_SEALING_KEY.');
if (!execute && args.flags.has('--i-understand-this-rewrites-tokens')) problems.push('--i-understand-this-rewrites-tokens means nothing without --execute.');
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

try {
  const { db, emulator } = openDatabase(args.values['--project']);
  if (emulator) console.log(`Using the Firestore EMULATOR at ${emulator}, not a real project.`);
  const result = await resealTeacherTokens({
    db, keyId: args.values['--key-id'], key: process.env.TEACHER_TOKEN_SEALING_KEY || '', oldKeys, execute,
  });
  const { counts } = result;
  console.log(`teacherIntegrations: ${counts.plain} plain, ${counts.current} sealed under "${args.values['--key-id']}", ${counts.other} sealed under another key, ${counts.unknown} sealed in a form this cannot open, ${counts.none} with no tokens.`);
  if (!execute) {
    console.log(`\nDRY RUN: would seal ${result.wouldSeal}. Nothing was written.`);
  } else {
    console.log(`\nSealed ${result.sealed}. ${result.changedMeanwhile} changed while this ran and were left as they now are (run again to count them).`);
  }
} catch (error) {
  console.error(`Stopped: ${error.message}`);
  process.exit(1);
}
